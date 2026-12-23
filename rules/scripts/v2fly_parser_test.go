package main

import (
	"bytes"
	"os"
	"path/filepath"
	"reflect"
	"strings"
	"testing"
)

// 验证 V2Fly 规则格式转换。
func TestV2FlyRuleFormatting(t *testing.T) {
	entries := []v2flyRule{
		{kind: "domain", value: "example.com"},
		{kind: "full", value: "www.other.com"},
		{kind: "regexp", value: `^ads\.`},
		{kind: "domain", value: "excluded.example", attrs: []string{"cn"}},
		{kind: "keyword", value: "google"},
	}
	got, skipped, err := formatV2FlyRulesWithExcludedAttrs("TEST", entries, map[string]bool{"cn": true})
	if err != nil {
		t.Fatalf("formatV2FlyRulesWithExcludedAttrs() error = %v", err)
	}
	want := []string{
		"DOMAIN,www.other.com",
		"DOMAIN-KEYWORD,google",
		"DOMAIN-SUFFIX,example.com",
	}
	if !reflect.DeepEqual(got, want) {
		t.Fatalf("formatted rules = %#v, want %#v", got, want)
	}
	if skipped != 1 {
		t.Fatalf("skipped regexp count = %d, want 1", skipped)
	}
}

// 验证 V2Fly 列表解析。
func TestParseV2FlyList(t *testing.T) {
	path := filepath.Join(t.TempDir(), "TEST")
	content := "domain:example.com @cn @cn\nfull:www.other.com &COMMON\ninclude:COMMON @cn @-ads\n"
	if err := os.WriteFile(path, []byte(content), 0600); err != nil {
		t.Fatal(err)
	}

	got, err := parseV2FlyList(path)
	if err != nil {
		t.Fatalf("parseV2FlyList() error = %v", err)
	}
	if got.name != "TEST" || len(got.entries) != 2 || len(got.includes) != 1 {
		t.Fatalf("unexpected parsed list: %#v", got)
	}
	if !reflect.DeepEqual(got.entries[0].attrs, []string{"cn"}) {
		t.Fatalf("attributes were not normalized and deduplicated: %#v", got.entries[0].attrs)
	}
	if !reflect.DeepEqual(got.entries[1].affiliations, []string{"COMMON"}) {
		t.Fatalf("unexpected affiliations: %#v", got.entries[1].affiliations)
	}
	if got.includes[0].name != "COMMON" ||
		!reflect.DeepEqual(got.includes[0].mustAttrs, []string{"cn"}) ||
		!reflect.DeepEqual(got.includes[0].banAttrs, []string{"ads"}) {
		t.Fatalf("unexpected include: %#v", got.includes[0])
	}
}

// 验证列表引用展开及属性过滤。
func TestResolveV2FlyListIncludesAndFiltersAttrs(t *testing.T) {
	lists := map[string]*v2flyList{
		"COMMON": {
			name: "COMMON",
			entries: []v2flyRule{
				{kind: "domain", value: "cn.example", attrs: []string{"cn"}},
				{kind: "domain", value: "ads.example", attrs: []string{"ads"}},
				{kind: "domain", value: "global.example"},
			},
		},
		"TEST": {
			name: "TEST",
			includes: []v2flyInclude{
				{name: "COMMON", mustAttrs: []string{"cn"}, banAttrs: []string{"ads"}},
			},
		},
	}
	got, err := resolveV2FlyList("TEST", lists, make(map[string]uint8))
	if err != nil {
		t.Fatalf("resolveV2FlyList() error = %v", err)
	}
	if len(got) != 1 || got[0].value != "cn.example" {
		t.Fatalf("unexpected included entries: %#v", got)
	}
}

// 验证检测 V2Fly 列表引用循环。
func TestResolveV2FlyListDetectsCycle(t *testing.T) {
	lists := map[string]*v2flyList{
		"A": {name: "A", includes: []v2flyInclude{{name: "B"}}},
		"B": {name: "B", includes: []v2flyInclude{{name: "A"}}},
	}
	if _, err := resolveV2FlyList("A", lists, make(map[string]uint8)); err == nil {
		t.Fatal("expected cyclic include to fail")
	}
}

// 验证分类清理问题的输出顺序稳定。
func TestParseV2FlyCategoriesCleanupIssuesAreDeterministic(t *testing.T) {
	root := t.TempDir()
	sourceDir := filepath.Join(root, "source")
	parsedDir := filepath.Join(root, "parsed")
	if err := os.MkdirAll(sourceDir, 0755); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(sourceDir, "cn"), []byte("domain:example.com\n"), 0644); err != nil {
		t.Fatal(err)
	}
	for _, name := range []string{"a.txt", "b.txt"} {
		dir := filepath.Join(parsedDir, name)
		if err := os.MkdirAll(dir, 0755); err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(filepath.Join(dir, "keep"), nil, 0644); err != nil {
			t.Fatal(err)
		}
	}
	previous := v2flyManifest{ParsedFiles: map[string]string{"b.txt": "b", "a.txt": "a"}}
	_, report := parseV2FlyCategories(sourceDir, parsedDir, previous)
	if len(report.Issues) != 2 {
		t.Fatalf("issues = %#v, want two cleanup failures", report.Issues)
	}
	if report.Issues[0].Name != "a.txt" || report.Issues[1].Name != "b.txt" {
		t.Fatalf("cleanup issues are not sorted: %#v", report.Issues)
	}
}

// 验证 V2Fly 条目规范化。
func TestPolishV2FlyEntries(t *testing.T) {
	entries := []v2flyRule{
		{kind: "domain", value: "example.com"},
		{kind: "domain", value: "sub.example.com"},
		{kind: "full", value: "www.example.com"},
		{kind: "keyword", value: "google"},
	}
	got := polishV2FlyEntries(entries)
	if len(got) != 2 {
		t.Fatalf("expected redundant child domains to be removed, got %#v", got)
	}
	for _, item := range got {
		if item.value == "sub.example.com" || item.value == "www.example.com" {
			t.Fatalf("redundant child rule was retained: %#v", item)
		}
	}
}

// 验证 V2Fly 域名去重不会跨属性删除规则。
func TestPolishV2FlyEntriesKeepsDifferentAttrs(t *testing.T) {
	entries := []v2flyRule{
		{kind: "domain", value: "example.com", attrs: []string{"cn"}},
		{kind: "domain", value: "sub.example.com"},
		{kind: "domain", value: "cn.example.com", attrs: []string{"cn"}},
		{kind: "domain", value: "ads.example.com", attrs: []string{"ads"}},
		{kind: "full", value: "mail.example.com", attrs: []string{"ads"}},
		{kind: "full", value: "www.example.com", attrs: []string{"cn"}},
		{kind: "domain", value: "plain.example.net"},
		{kind: "full", value: "mail.plain.example.net", attrs: []string{"cn"}},
		{kind: "full", value: "www.plain.example.net"},
	}
	got := polishV2FlyEntries(entries)
	if len(got) != 6 {
		t.Fatalf("entries = %#v, want six rules retained", got)
	}
	kept := make(map[string]bool, len(got))
	for _, item := range got {
		kept[v2flyRuleKey(item)] = true
	}
	for _, key := range []string{
		"domain\x00example.com\x00cn",
		"domain\x00sub.example.com\x00",
		"domain\x00ads.example.com\x00ads",
		"full\x00mail.example.com\x00ads",
		"domain\x00plain.example.net\x00",
		"full\x00mail.plain.example.net\x00cn",
	} {
		if !kept[key] {
			t.Errorf("expected rule to be retained: %q", key)
		}
	}
	for _, key := range []string{
		"domain\x00cn.example.com\x00cn",
		"full\x00www.example.com\x00cn",
		"full\x00www.plain.example.net\x00",
	} {
		if kept[key] {
			t.Errorf("same-attribute or unqualified child should be removed: %q", key)
		}
	}
}

// 验证 Reader 入口与文件入口解析结果一致。
func TestParseV2FlyListFromMatchesFileParser(t *testing.T) {
	path := filepath.Join(t.TempDir(), "TEST")
	content := []byte("domain:example.com @cn @cn\nfull:www.other.com &COMMON\ninclude:COMMON @cn @-ads\n")
	if err := os.WriteFile(path, content, 0600); err != nil {
		t.Fatal(err)
	}
	want, err := parseV2FlyList(path)
	if err != nil {
		t.Fatalf("parseV2FlyList() error = %v", err)
	}
	got, err := parseV2FlyListFrom(path, bytes.NewReader(content))
	if err != nil {
		t.Fatalf("parseV2FlyListFrom() error = %v", err)
	}
	if !reflect.DeepEqual(got, want) {
		t.Fatalf("Reader parser = %#v, file parser = %#v", got, want)
	}
}
