// 文件说明
// 1. 功能目标
//  分页获取 GreatFire API 返回的域名数据，校验、标准化并转换为统一 DOMAIN-SUFFIX 规则。
// 2. 数据来源
//  从配置提供的 GreatFire API 地址读取分页 JSON，提取 items[].registrable 字段。
// 3. 处理流程
//  检查分页总数、处理请求重试、过滤非法域名，并将国际化域名转换为 ASCII/Punycode。
// 4. 转换示例
//  主流程转换示例：example.com -> DOMAIN-SUFFIX,example.com
//  国际化域名转换示例：例子.测试 -> xn--fsqu00a.xn--0zwm56d
// 5. 输出格式
//  ParseGreatFire 返回标准化域名集合；ParseGreatFireRules 将其转换为统一 DOMAIN-SUFFIX 规则。

package main

import (
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"os"
	"path/filepath"
	"sort"
	"strconv"
	"strings"
	"sync"
	"time"

	"golang.org/x/net/idna"
)

const greatFireMaxPageBytes int64 = 16 << 20

// ------ GreatFire 解析模块 ------
// ParseGreatFire 遍历 GreatFire 全部分页，检查分页总数一致性并汇总域名。
func ParseGreatFire(apiURL string, validSourceURL func(string) bool) (map[string]struct{}, error) {
	return parseGreatFire(apiURL, validSourceURL, nil)
}

// parseGreatFire 分页请求 GreatFire API，校验响应并收集标准化域名。
func parseGreatFire(apiURL string, validSourceURL func(string) bool, capture func(int) io.WriteCloser) (map[string]struct{}, error) {
	const greatFirePageSize = 200
	const greatFireMaxRetryDelay = 30 * time.Second
	type greatFirePage struct {
		Total int `json:"total"`
		Items []struct {
			Registrable string `json:"registrable"`
		} `json:"items"`
	}
	// 校验并标准化 GreatFire 返回的域名，过滤不支持的字符。
	normalizeGreatFireDomain := func(value string) string {
		domain := strings.TrimSpace(value)
		if domain == "" || strings.ContainsAny(domain, "/*_") {
			return ""
		}
		domain = strings.TrimSuffix(domain, ".")
		ascii, err := idna.Lookup.ToASCII(domain)
		if err != nil {
			return ""
		}
		ascii = strings.ToLower(ascii)
		if len(ascii) == 0 || len(ascii) > 253 {
			return ""
		}
		labels := strings.Split(ascii, ".")
		for _, label := range labels {
			if label == "" || len(label) > 63 {
				return ""
			}
			for i, r := range label {
				if !(r >= 'a' && r <= 'z' || r >= '0' && r <= '9' || r == '-' && i > 0 && i < len(label)-1) {
					return ""
				}
			}
		}
		last := labels[len(labels)-1]
		allDigits := true
		for _, r := range last {
			if r < '0' || r > '9' {
				allDigits = false
				break
			}
		}
		if allDigits {
			return ""
		}
		return ascii
	}
	// 根据响应头和重试次数计算下一次请求前的等待时间。
	greatFireRetryDelay := func(resp *http.Response, attempt int) time.Duration {
		if resp != nil {
			value := strings.TrimSpace(resp.Header.Get("Retry-After"))
			if seconds, err := strconv.ParseFloat(value, 64); err == nil && seconds >= 0 {
				if seconds >= greatFireMaxRetryDelay.Seconds() {
					return greatFireMaxRetryDelay
				}
				return time.Duration(seconds * float64(time.Second))
			}
			if target, err := http.ParseTime(value); err == nil {
				if delay := time.Until(target); delay > 0 {
					if delay > greatFireMaxRetryDelay {
						return greatFireMaxRetryDelay
					}
					return delay
				}
				return 0
			}
		}
		delay := time.Second << attempt
		if delay > 8*time.Second {
			return 8 * time.Second
		}
		return delay
	}
	// 等待重试间隔，同时允许整体任务及时取消。
	waitGreatFire := func(ctx context.Context, delay time.Duration) error {
		timer := time.NewTimer(delay)
		defer timer.Stop()
		select {
		case <-timer.C:
			return nil
		case <-ctx.Done():
			return ctx.Err()
		}
	}
	// 解码 HTTP 200 响应：通过受限读取器防止异常响应耗尽内存，并可选地保存原始快照。解码失败可重试。
	decodePage := func(resp *http.Response, offset int) (greatFirePage, error) {
		var data greatFirePage
		limited := &io.LimitedReader{R: resp.Body, N: greatFireMaxPageBytes + 1}
		var reader io.Reader = limited
		var snapshot io.WriteCloser
		if capture != nil {
			snapshot = capture(offset)
			if snapshot != nil {
				reader = io.TeeReader(limited, snapshot)
			}
		}
		decoder := json.NewDecoder(reader)
		err := decoder.Decode(&data)
		if err == nil {
			var extra any
			if decodeErr := decoder.Decode(&extra); decodeErr != io.EOF {
				if decodeErr == nil {
					err = fmt.Errorf("unexpected data after JSON response")
				} else {
					err = decodeErr
				}
			}
		}
		if err == nil && limited.N == 0 {
			err = fmt.Errorf("GreatFire API page exceeds 16 MiB limit")
		}
		if snapshot != nil {
			if closeErr := snapshot.Close(); err == nil && closeErr != nil {
				err = closeErr
			}
		}
		if closeErr := resp.Body.Close(); err == nil && closeErr != nil {
			err = closeErr
		}
		return data, err
	}

	// 校验已解码的分页数据并标准化域名。校验失败属于响应内容错误，不重试。
	validatePage := func(data greatFirePage, offset int) (int, []string, error) {
		if data.Total < 0 || data.Items == nil {
			return 0, nil, fmt.Errorf("invalid API response at offset %d: total=%d", offset, data.Total)
		}
		if offset > 0 && offset >= data.Total {
			return 0, nil, fmt.Errorf("offset %d is outside total %d", offset, data.Total)
		}
		expected := data.Total - offset
		if expected > greatFirePageSize {
			expected = greatFirePageSize
		}
		if len(data.Items) != expected {
			return 0, nil, fmt.Errorf("incomplete API page at offset %d: got %d, expected %d", offset, len(data.Items), expected)
		}
		domains := make([]string, 0, len(data.Items))
		for _, item := range data.Items {
			if domain := normalizeGreatFireDomain(item.Registrable); domain != "" {
				domains = append(domains, domain)
			}
		}
		return data.Total, domains, nil
	}

	// 请求指定分页，校验响应并提取该页域名。对临时网络错误、HTTP 429、5xx 与解码失败重试。
	fetchGreatFirePage := func(ctx context.Context, apiURL string, offset int, client *http.Client) (int, []string, error) {
		u, err := url.Parse(apiURL)
		if err != nil {
			return 0, nil, err
		}
		q := u.Query()
		q.Set("status", "blocked")
		q.Set("limit", strconv.Itoa(greatFirePageSize))
		q.Set("offset", strconv.Itoa(offset))
		u.RawQuery = q.Encode()
		var lastErr error
		for attempt := 0; attempt <= 3; attempt++ {
			delay := time.Second << attempt
			req, err := http.NewRequestWithContext(ctx, http.MethodGet, u.String(), nil)
			if err != nil {
				return 0, nil, err
			}
			req.Header.Set("Accept", "application/json")
			req.Header.Set("User-Agent", "Mozilla/5.0")
			resp, err := client.Do(req)
			switch {
			case err != nil:
				lastErr = err
			case resp.StatusCode == http.StatusOK:
				if resp.ContentLength > greatFireMaxPageBytes {
					resp.Body.Close()
					return 0, nil, fmt.Errorf("GreatFire API page exceeds 16 MiB limit")
				}
				data, err := decodePage(resp, offset)
				if err == nil {
					return validatePage(data, offset)
				}
				lastErr = err
			default:
				resp.Body.Close()
				lastErr = fmt.Errorf("HTTP %d", resp.StatusCode)
				if resp.StatusCode != http.StatusTooManyRequests && resp.StatusCode < http.StatusInternalServerError {
					return 0, nil, lastErr
				}
				delay = greatFireRetryDelay(resp, attempt)
			}
			if attempt < 3 {
				if err := waitGreatFire(ctx, delay); err != nil {
					return 0, nil, err
				}
			}
		}
		return 0, nil, fmt.Errorf("greatFire request failed at offset %d: %w", offset, lastErr)
	}
	// 校验 API 地址后建立受限客户端，所有分页请求共享超时和重定向策略。
	apiURL = strings.TrimSpace(apiURL)
	parsed, err := url.Parse(apiURL)
	if err != nil || validSourceURL == nil || !validSourceURL(apiURL) {
		return nil, fmt.Errorf("invalid GreatFire HTTPS API URL: %q", apiURL)
	}
	client := &http.Client{
		Timeout: 15 * time.Second,
		CheckRedirect: func(req *http.Request, via []*http.Request) error {
			if !validSourceURL(req.URL.String()) ||
				parsed.Scheme == "https" && req.URL.Scheme != "https" {
				return fmt.Errorf("refusing unsafe GreatFire redirect")
			}
			if len(via) >= 5 {
				return fmt.Errorf("too many GreatFire redirects")
			}
			return nil
		},
	}
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Minute)
	defer cancel()
	// 先获取第一页确定总记录数；只有存在后续页时才启动并发请求。
	total, first, err := fetchGreatFirePage(ctx, apiURL, 0, client)
	if err != nil {
		return nil, err
	}
	domains := make(map[string]struct{}, len(first))
	for _, domain := range first {
		domains[domain] = struct{}{}
	}
	if total <= greatFirePageSize {
		return domains, nil
	}
	type result struct {
		total   int
		domains []string
		err     error
	}
	// 限制并发 worker 数量，避免大量分页请求同时占用连接和内存。
	pageCount := (total - 1) / greatFirePageSize
	workerCount := min(10, pageCount)
	offsets := make(chan int)
	results := make(chan result, workerCount)
	var wg sync.WaitGroup
	for range workerCount {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for offset := range offsets {
				if ctx.Err() != nil {
					return
				}
				pageTotal, pageDomains, pageErr := fetchGreatFirePage(ctx, apiURL, offset, client)
				select {
				case results <- result{pageTotal, pageDomains, pageErr}:
				case <-ctx.Done():
					return
				}
			}
		}()
	}
	go func() {
		defer close(offsets)
		for page := 1; page <= pageCount; page++ {
			offset := page * greatFirePageSize
			select {
			case offsets <- offset:
			case <-ctx.Done():
				return
			}
		}
	}()
	go func() {
		wg.Wait()
		close(results)
	}()
	var firstErr error
	// 任一分页失败或总数发生变化即取消剩余请求，避免生成不完整数据集。
	for item := range results {
		if item.err != nil {
			if firstErr == nil {
				firstErr = item.err
				cancel()
			}
			continue
		}
		if item.total != total {
			if firstErr == nil {
				firstErr = fmt.Errorf("greatFire total changed during pagination")
				cancel()
			}
			continue
		}
		for _, domain := range item.domains {
			domains[domain] = struct{}{}
		}
	}
	// 只有全部分页成功且总数一致时才返回汇总域名集合。
	if firstErr != nil {
		return nil, firstErr
	}
	if err := ctx.Err(); err != nil {
		return nil, err
	}
	return domains, nil
}

// ------ GreatFire 规则转换模块 ------
// 将域名集合转换为统一 DOMAIN-SUFFIX 规则。
func greatFireRules(domains map[string]struct{}) []string {
	rules := make([]string, 0, len(domains))
	for domain := range domains {
		rules = append(rules, "DOMAIN-SUFFIX,"+domain)
	}
	sort.Strings(rules)
	return rules
}

// ParseGreatFireRules 获取 GreatFire 数据并转换为统一规则格式。
func ParseGreatFireRules(apiURL string, validSourceURL func(string) bool) ([]string, error) {
	domains, err := ParseGreatFire(apiURL, validSourceURL)
	if err != nil {
		return nil, err
	}
	return greatFireRules(domains), nil
}

// ------ 独立原始数据输出模块 ------
// 独立管理 GreatFire 原始分页快照和解析结果，不参与主规则处理。
func parseGreatFireSource(source sourceData, root string, validSourceURL func(string) bool) (parsedSource, error) {
	base := filepath.Join(root, "rules", "data", "greatfire")
	snapshotErr := os.MkdirAll(base, 0755)
	var tempDir string
	if snapshotErr == nil {
		tempDir, snapshotErr = os.MkdirTemp(base, ".source-*")
	}
	if tempDir != "" {
		defer os.RemoveAll(tempDir)
	}

	var rawMu sync.Mutex
	domains, err := parseGreatFire(source.Config.Args.URI, validSourceURL, func(offset int) io.WriteCloser {
		if tempDir == "" {
			return nil
		}
		rawMu.Lock()
		defer rawMu.Unlock()
		if snapshotErr != nil {
			return nil
		}
		file, err := os.Create(filepath.Join(tempDir, fmt.Sprintf("%06d.json", offset)))
		if err != nil {
			snapshotErr = err
			return nil
		}
		return &greatFireCaptureWriter{
			file: file,
			onError: func(err error) {
				rawMu.Lock()
				if snapshotErr == nil {
					snapshotErr = err
				}
				rawMu.Unlock()
			},
		}
	})
	if err != nil {
		if snapshotErr != nil {
			writeLog(fmt.Sprintf("GreatFire 原始数据快照失败：%v；规则处理继续。", snapshotErr))
		}
		return parsedSource{}, err
	}

	rules := greatFireRules(domains)
	if snapshotErr != nil {
		writeLog(fmt.Sprintf("GreatFire 原始数据独立输出失败：%v；规则处理继续。", snapshotErr))
		return parsedSource{Rules: rules}, nil
	}
	if err := writeGreatFireOutputs(base, tempDir, rules); err != nil {
		writeLog(fmt.Sprintf("GreatFire 原始数据独立输出失败：%v；规则处理继续。", err))
	}
	return parsedSource{Rules: rules}, nil
}

// writeGreatFireOutputs 检查输出路径，写入解析结果，并用新快照替换 source 目录。任一步失败即返回错误。
func writeGreatFireOutputs(base, tempDir string, rules []string) error {
	sourceDir := filepath.Join(base, "source")
	parsedDir := filepath.Join(base, "parsed")
	if err := os.MkdirAll(parsedDir, 0755); err != nil {
		return err
	}
	for _, dir := range []string{sourceDir, parsedDir} {
		info, err := os.Lstat(dir)
		if os.IsNotExist(err) {
			continue
		}
		if err != nil {
			return err
		}
		if !info.IsDir() || info.Mode()&os.ModeSymlink != 0 {
			return fmt.Errorf("GreatFire output path is not a directory: %s", dir)
		}
	}
	if err := writeAtomicFile(filepath.Join(parsedDir, "greatfire.txt"), []byte(strings.Join(rules, "\n")+"\n")); err != nil {
		return err
	}
	return swapSourceDir(tempDir, sourceDir, filepath.Join(base, ".source-backup"))
}

// swapSourceDir 用新的快照目录替换 source；若替换失败，恢复原有目录。
func swapSourceDir(tempDir, sourceDir, backupDir string) error {
	info, err := os.Lstat(backupDir)
	if err == nil {
		if !info.IsDir() || info.Mode()&os.ModeSymlink != 0 {
			return fmt.Errorf("GreatFire backup path is not a directory: %s", backupDir)
		}
		if err := os.RemoveAll(backupDir); err != nil {
			return err
		}
	} else if !os.IsNotExist(err) {
		return err
	}
	hadSource := false
	if _, err := os.Lstat(sourceDir); err == nil {
		if err := os.Rename(sourceDir, backupDir); err != nil {
			return err
		}
		hadSource = true
	} else if !os.IsNotExist(err) {
		return err
	}
	if err := os.Rename(tempDir, sourceDir); err != nil {
		if hadSource {
			_ = os.Rename(backupDir, sourceDir)
		}
		return err
	}
	if hadSource {
		return os.RemoveAll(backupDir)
	}
	return nil
}

// 快照写入失败时记录错误，但不影响 JSON 解析。
type greatFireCaptureWriter struct {
	file    *os.File
	onError func(error)
	failed  bool
}

// 将分页响应写入快照文件；写入失败只记录错误，不中断 JSON 解析。
func (w *greatFireCaptureWriter) Write(data []byte) (int, error) {
	if w.failed {
		return len(data), nil
	}
	n, err := w.file.Write(data)
	if err == nil && n != len(data) {
		err = io.ErrShortWrite
	}
	if err != nil {
		w.failed = true
		w.onError(err)
		return len(data), nil
	}
	return n, nil
}

// 关闭快照文件；关闭失败只记录错误，不影响 JSON 解析结果。
func (w *greatFireCaptureWriter) Close() error {
	if err := w.file.Close(); err != nil {
		w.onError(err)
	}
	return nil
}
