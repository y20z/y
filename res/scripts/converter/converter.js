"use strict";

const fs = require("node:fs");
const path = require("node:path");
const net = require("node:net");

// 配置模块：统一管理仓库目录、平台目录和允许处理的文件类型。
function Config() {
  // 子模块：定义输入目录与输出目录，转换结果不会回流到 source。
  const platforms = {
    loon: { source: "loon/source", output: "loon/converted" },
    quanx: { source: "quanx/source", output: "quanx/converted" }
  };

  // 子模块：根据命令行方向确定源平台和目标平台。
  function getDirection(value) {
    if (value === "loon-to-quanx") return { source: "loon", target: "quanx" };
    if (value === "quanx-to-loon") return { source: "quanx", target: "loon" };
    throw new Error("转换方向必须是 loon-to-quanx 或 quanx-to-loon");
  }

  return {
    root: path.resolve(__dirname, "../.."),
    platforms,
    extensions: new Set([".js", ".txt", ".conf", ".lcf", ".list"]),
    report: path.join(__dirname, "report.md"),
    getDirection
  };
}

// 文件模块：负责扫描 source、读取文件，以及安全写入 converted。
function Files() {
  // 子模块：递归扫描目录，只返回支持的普通文件。
  function scan(dir, extensions) {
    if (!fs.existsSync(dir)) return [];

    return fs.readdirSync(dir, { withFileTypes: true }).flatMap(item => {
      const file = path.join(dir, item.name);
      if (item.isDirectory()) return scan(file, extensions);
      return item.isFile() && extensions.has(path.extname(item.name).toLowerCase())
        ? [file]
        : [];
    });
  }

  // 子模块：读取 UTF-8 文本，不修改源文件。
  function read(file) {
    return fs.readFileSync(file, "utf8");
  }

  // 子模块：先写入临时文件，再原子替换目标文件，避免失败时留下半个文件。
  function write(file, content) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const temp = file + ".tmp-" + process.pid;
    try {
      fs.writeFileSync(temp, content, "utf8");
      fs.renameSync(temp, file);
    } catch (error) {
      if (fs.existsSync(temp)) fs.unlinkSync(temp);
      throw error;
    }
  }

  return { scan, read, write };
}

// 解析模块：识别区块、解析带引号字段，并保留每一行的原始内容。
function Parser() {
  // 子模块：识别空行和配置注释，不把注释误判为可执行配置。
  function isComment(line) {
    const value = line.trim();
    return !value || value.startsWith("#") || value.startsWith(";") || value.startsWith("//");
  }

  // 子模块：解析逗号分隔字段，支持双引号字段和双引号转义。
  function splitFields(line) {
    const fields = [];
    let value = "";
    let quoted = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];

      if (char === '"') {
        if (quoted && line[i + 1] === '"') {
          value += '"';
          i++;
        } else {
          quoted = !quoted;
        }
      } else if (char === "," && !quoted) {
        fields.push(value.trim());
        value = "";
      } else {
        value += char;
      }
    }

    if (quoted) return null;
    fields.push(value.trim());
    return fields;
  }

  // 子模块：序列化字段，只有包含逗号或双引号时才添加引号。
  function joinFields(fields) {
    return fields.map(value => {
      const text = String(value);
      return /[",\s]/.test(text)
        ? '"' + text.replace(/"/g, '""') + '"'
        : text;
    }).join(", ");
  }

  // 子模块：解析规则行，保留规则类型、参数和策略字段。
  function parseRule(line) {
    const fields = splitFields(line);
    return fields && fields.length >= 2 && fields[0] ? fields : null;
  }

  // 子模块：记录区块、行号和原始文本，供适配器精确定位问题。
  function parse(content) {
    const bom = content.startsWith("\uFEFF");
    const source = bom ? content.slice(1) : content;
    const newline = source.includes("\r\n") ? "\r\n" : "\n";
    const lines = source.replace(/\r\n/g, "\n").split("\n");
    let section = null;

    return {
      newline,
      bom,
      lines: lines.map((raw, index) => {
        const match = raw.match(/^\s*\[([^\]]+)\]\s*$/);
        if (match) section = match[1];
        return {
          raw,
          section,
          lineNumber: index + 1,
          kind: match ? "section" : isComment(raw) ? "comment" : "entry",
          header: Boolean(match)
        };
      })
    };
  }

  return { isComment, splitFields, joinFields, parseRule, parse };
}

// Rewrite 模块：只转换旧版中语义明确对应的拒绝和重定向写法。
function Rewrite() {
  // 子模块：转换单条 Rewrite；不支持的语法返回 null，由调用方保留原文并报告。
  function convertLine(item, source, report) {
    const value = item.raw.trim();
    if (!value || value.startsWith("#") || value.startsWith(";") || value.startsWith("//")) return item.raw;

    if (source === "loon" && item.section?.toLowerCase() === "rewrite") {
      let match = value.match(/^(\S+)\s+(reject-(?:200|img|dict|array))$/i);
      if (match) return match[1] + " url " + match[2].toLowerCase();

      match = value.match(/^(\S+)\s+(302|307)\s+(\S+)$/i);
      if (match) return match[1] + " url " + match[2] + " " + match[3];

      if (/^\S+\s+reject$/i.test(value)) {
        report.warn("第 " + item.lineNumber + " 行：Loon reject 与 Quantumult X reject 的连接处理行为不同，已保留原文。");
      } else {
        report.warn("第 " + item.lineNumber + " 行：Loon Rewrite 不是已验证的拒绝或重定向语法，已保留原文。");
      }
      return item.raw;
    }

    if (source === "quanx" && item.section?.toLowerCase() === "rewrite_local") {
      let match = value.match(/^(\S+)\s+url\s+(reject-(?:200|img|dict|array))$/i);
      if (match) return match[1] + " " + match[2].toLowerCase();

      match = value.match(/^(\S+)\s+url\s+(302|307)\s+(\S+)$/i);
      if (match) return match[1] + " " + match[2] + " " + match[3];

      if (/^\S+\s+url\s+reject$/i.test(value)) {
        report.warn("第 " + item.lineNumber + " 行：Quantumult X reject 与 Loon reject 的连接处理行为不同，已保留原文。");
      } else {
        report.warn("第 " + item.lineNumber + " 行：Quantumult X Rewrite 不是已验证的拒绝或重定向语法，已保留原文。");
      }
      return item.raw;
    }

    return null;
  }

  return { convertLine };
}

// Host 模块：转换单域名到单个固定 IP 的映射，不处理别名和 DNS 上游设置。
function Host(parser) {
  // 子模块：校验域名和 IP，避免把别名、通配符或多地址列表误写成静态映射。
  function convertLine(item, source, report) {
    const section = item.section?.toLowerCase();
    const expected = source === "loon" ? "host" : "dns";
    if (section !== expected) return null;

    const value = item.raw.trim();
    const unchanged = { content: item.raw, converted: false };
    if (!value || value.startsWith("#") || value.startsWith(";") || value.startsWith("//")) return unchanged;

    if (source === "loon") {
      const match = value.match(/^([^\s=]+)\s*=\s*(.*?)\s*$/);
      if (!match) {
        report.warn("第 " + item.lineNumber + " 行：Loon Host 项目不是已识别的静态映射，已保留原文。");
        return unchanged;
      }

      const values = parser.splitFields(match[2]);
      if (!values || values.length !== 1 || /[*?]/.test(match[1]) || net.isIP(values[0]) === 0) {
        report.warn("第 " + item.lineNumber + " 行：仅支持精确域名到单个 IP 的 Host 映射，已保留原文。");
        return unchanged;
      }

      const address = net.isIP(values[0]) === 6 ? "[" + values[0] + "]" : values[0];
      return { content: "address = /" + match[1] + "/" + address, converted: true };
    }

    const match = value.match(/^address\s*=\s*\/([^/]+)\/(\[[^\]]+\]|[^/\s]+)$/i);
    if (!match) {
      report.warn("第 " + item.lineNumber + " 行：Quantumult X DNS 项目不是已识别的静态 address 映射，已保留原文。");
      return unchanged;
    }

    const address = match[2].replace(/^\[|\]$/g, "");
    if (/[*?]/.test(match[1]) || net.isIP(address) === 0) {
      report.warn("第 " + item.lineNumber + " 行：仅支持精确域名到单个 IP 的 DNS address 映射，已保留原文。");
      return unchanged;
    }

    return { content: match[1] + " = " + address, converted: true };
  }

  return { convertLine };
}

// MitM 模块：仅迁移双方均支持的正向 hostname 列表，不改写证书和校验设置。
function MitM(parser) {
  // 子模块：转换 hostname 列表；排除规则及其他参数暂时保留并报告。
  function convertLine(item, source, report) {
    if (item.section?.toLowerCase() !== "mitm") return null;
    const value = item.raw.trim();
    const unchanged = { content: item.raw, converted: false };
    if (!value || value.startsWith("#") || value.startsWith(";") || value.startsWith("//")) return unchanged;

    const match = value.match(/^hostname\s*=\s*(.*?)\s*$/i);
    if (!match) {
      report.warn("第 " + item.lineNumber + " 行：MitM 参数没有已确认的等价映射，已保留原文。");
      return unchanged;
    }

    if (!match[1]) return unchanged;
    const hosts = parser.splitFields(match[1]);
    if (!hosts || hosts.some(host => !host || host.startsWith("-"))) {
      report.warn("第 " + item.lineNumber + " 行：hostname 包含无法确认兼容性的排除项或字段，已保留原文。");
      return unchanged;
    }

    return { content: "hostname = " + parser.joinFields(hosts), converted: true };
  }

  return { convertLine };
}

// Remote Rule 模块：转换两端远程规则资源中已确认对应的字段。
function RemoteRule(parser) {
  // 子模块：仅接受 HTTP(S) 资源地址和双方共有的策略、标签、启用字段。
  function convertLine(item, source, report) {
    const section = item.section?.toLowerCase();
    const expected = source === "loon" ? "remote rule" : "filter_remote";
    if (section !== expected) return null;

    const value = item.raw.trim();
    const unchanged = { content: item.raw, converted: false };
    if (!value || value.startsWith("#") || value.startsWith(";") || value.startsWith("//")) return unchanged;

    const fields = parser.splitFields(value);
    if (!fields || !/^https?:\/\//i.test(fields[0])) {
      report.warn("第 " + item.lineNumber + " 行：远程规则不是可确认的 HTTP(S) 资源地址，已保留原文。");
      return unchanged;
    }

    const mapped = [fields[0]];
    const seen = new Set();
    for (const field of fields.slice(1)) {
      const index = field.indexOf("=");
      if (index < 1) {
        report.warn("第 " + item.lineNumber + " 行：远程规则包含无法识别的参数，已保留原文。");
        return unchanged;
      }

      const key = field.slice(0, index).trim().toLowerCase();
      const val = field.slice(index + 1).trim();
      if (!["policy", "force-policy", "tag", "enabled"].includes(key) || seen.has(key) || !val) {
        report.warn("第 " + item.lineNumber + " 行：远程规则参数 " + key + " 未确认等价或存在重复，已保留原文。");
        return unchanged;
      }
      seen.add(key);

      // policy 与 force-policy 的控制语义不同，不能仅按字段名称互换。
      if (key === "policy" || key === "force-policy") {
        report.warn("第 " + item.lineNumber + " 行：policy 与 force-policy 的策略覆盖语义不同，已保留原文。");
        return unchanged;
      }
      if (key === "enabled" && !/^(true|false)$/i.test(val)) {
        report.warn("第 " + item.lineNumber + " 行：enabled 必须为 true 或 false，已保留原文。");
        return unchanged;
      }

      mapped.push(key + "=" + parser.joinFields([val]));
    }

    return { content: mapped.join(", "), converted: true };
  }

  return { convertLine };
}

// Remote Proxy 模块：只迁移双方共有的订阅 URL、标签和启用状态。
function RemoteProxy(parser) {
  // 子模块：限制为 HTTP(S) 订阅，并拒绝任何未确认等价的订阅参数。
  function convertLine(item, source, report) {
    const section = item.section?.toLowerCase();
    const expected = source === "loon" ? "remote proxy" : "server_remote";
    if (section !== expected) return null;

    const value = item.raw.trim();
    const unchanged = { content: item.raw, converted: false };
    if (!value || value.startsWith("#") || value.startsWith(";") || value.startsWith("//")) return unchanged;

    let url;
    let tag;
    let options;
    if (source === "loon") {
      const match = value.match(/^(.+?)\s*=\s*(https?:\/\/[^,\s]+)(.*)$/i);
      if (!match) {
        report.warn("第 " + item.lineNumber + " 行：Loon Remote Proxy 不是已识别的名称与 HTTP(S) 订阅格式，已保留原文。");
        return unchanged;
      }
      tag = match[1].trim();
      url = match[2];
      options = match[3].trim();
      if (!tag || /[,=\r\n]/.test(tag)) {
        report.warn("第 " + item.lineNumber + " 行：Loon Remote Proxy 名称为空或包含不支持的分隔符，已保留原文。");
        return unchanged;
      }
      if (options.startsWith(",")) options = options.slice(1).trim();
    } else {
      const fields = parser.splitFields(value);
      if (!fields || !/^https?:\/\//i.test(fields[0])) {
        report.warn("第 " + item.lineNumber + " 行：QX server_remote 不是 HTTP(S) 订阅 URL，已保留原文。");
        return unchanged;
      }
      url = fields[0];
      options = "";
    }

    let enabled = null;
    if (options) {
      const fields = parser.splitFields(options);
      if (!fields) {
        report.warn("第 " + item.lineNumber + " 行：远程节点订阅参数无法解析，已保留原文。");
        return unchanged;
      }
      for (const field of fields) {
        const index = field.indexOf("=");
        if (index < 1 || field.slice(0, index).trim().toLowerCase() !== "enabled" || enabled !== null) {
          report.warn("第 " + item.lineNumber + " 行：远程节点订阅包含未确认等价的参数，已保留原文。");
          return unchanged;
        }
        enabled = field.slice(index + 1).trim().toLowerCase();
        if (!["true", "false"].includes(enabled)) {
          report.warn("第 " + item.lineNumber + " 行：远程节点 enabled 仅支持 true 或 false，已保留原文。");
          return unchanged;
        }
      }
    }

    if (source === "quanx") {
      const fields = parser.splitFields(value);
      const params = fields.slice(1);
      let foundTag = false;
      let foundEnabled = false;
      for (const field of params) {
        const index = field.indexOf("=");
        const key = index < 1 ? "" : field.slice(0, index).trim().toLowerCase();
        const val = index < 1 ? "" : field.slice(index + 1).trim();
        if (key === "tag" && !foundTag && val) {
          tag = val;
          foundTag = true;
        } else if (key === "enabled" && !foundEnabled && /^(true|false)$/i.test(val)) {
          enabled = val.toLowerCase();
          foundEnabled = true;
        } else {
          report.warn("第 " + item.lineNumber + " 行：QX server_remote 包含未确认等价或重复的参数，已保留原文。");
          return unchanged;
        }
      }
      if (!foundTag || /[,=\r\n]/.test(tag)) {
        report.warn("第 " + item.lineNumber + " 行：QX server_remote 的 tag 缺失或包含不支持的分隔符，已保留原文。");
        return unchanged;
      }
    }

    const result = source === "loon"
      ? [url, "tag=" + parser.joinFields([tag]), ...(enabled ? ["enabled=" + enabled] : [])]
      : [tag + " = " + url, ...(enabled ? ["enabled=" + enabled] : [])];
    return {
      content: result.join(", "),
      converted: true
    };
  }

  return { convertLine };
}

// Proxy Group 模块：仅转换 Loon select 与 QX static 两种手动选择策略组。
function ProxyGroup(parser) {
  // 子模块：交换策略组名称和类型的位置；带额外参数或其他策略类型时保留原文。
  function convertLine(item, source, report) {
    const section = item.section?.toLowerCase();
    const expected = source === "loon" ? "proxy group" : "policy";
    if (section !== expected) return null;

    const value = item.raw.trim();
    const unchanged = { content: item.raw, converted: false };
    if (!value || value.startsWith("#") || value.startsWith(";") || value.startsWith("//")) return unchanged;

    const match = value.match(/^(.+?)\s*=\s*(.+)$/);
    if (!match) {
      report.warn("第 " + item.lineNumber + " 行：策略组不是已识别的名称与定义格式，已保留原文。");
      return unchanged;
    }

    const fields = parser.splitFields(match[2]);
    const type = source === "loon" ? fields?.[0] : match[1].trim();
    const name = source === "loon" ? match[1].trim() : fields?.[0];
    const expectedType = source === "loon" ? "select" : "static";
    if (!name || /[,=\r\n]/.test(name) || !fields || fields.length < 2 || type.toLowerCase() !== expectedType) {
      report.warn("第 " + item.lineNumber + " 行：仅支持无额外选项的 select 与 static 手动选择策略组，已保留原文。");
      return unchanged;
    }

    if (fields.slice(1).some(field => !field || field.includes("="))) {
      report.warn("第 " + item.lineNumber + " 行：策略组包含空成员或未确认等价的参数，已保留原文。");
      return unchanged;
    }

    const content = source === "loon"
      ? "static = " + parser.joinFields([name, ...fields.slice(1)])
      : name + " = " + parser.joinFields(["select", ...fields.slice(1)]);
    return { content, converted: true };
  }

  return { convertLine };
}

// Script 模块：识别脚本声明；脚本触发条件和运行时 API 不等价时不强制转换.
function Script() {
  // 子模块：定位两端脚本声明，明确报告未转换的行。
  function inspectLine(item, source, report) {
    const section = item.section?.toLowerCase();
    const value = item.raw.trim();
    if (!value || value.startsWith("#") || value.startsWith(";") || value.startsWith("//")) return false;

    if (source === "loon" && section === "script") {
      report.warn("第 " + item.lineNumber + " 行：Loon Script 声明暂不自动迁移；触发条件、参数和运行时 API 需单独核对，已保留原文。");
      return true;
    }

    if (source === "quanx" && section === "task_local") {
      report.warn("第 " + item.lineNumber + " 行：Quantumult X task_local 任务与 Loon Script 触发模型未确认等价，已保留原文。");
      return true;
    }

    if (source === "quanx" && section === "rewrite_local" && /\bscript-(?:request|response|echo)/i.test(value)) {
      report.warn("第 " + item.lineNumber + " 行：Quantumult X 脚本重写声明暂不自动迁移；脚本类型和运行时 API 需单独核对，已保留原文。");
      return true;
    }

    return false;
  }

  return { inspectLine };
}

// Plugin 模块：识别 Loon 插件专属元数据和参数，不将其伪装成目标平台配置。
function Plugin() {
  // 子模块：保留插件信息，并报告目标平台没有对应交互参数机制的内容。
  function inspectLine(item, source, report) {
    const value = item.raw.trim();
    if (source !== "loon") return false;

    if (value.startsWith("#!")) {
      report.warn("第 " + item.lineNumber + " 行：Loon 插件元数据没有 Quantumult X 等价字段，已保留为注释。");
      return true;
    }

    if (item.section?.toLowerCase() === "argument" && value) {
      report.warn("第 " + item.lineNumber + " 行：Loon Argument 用户参数没有 Quantumult X 插件面板等价机制，已保留原文。");
      return true;
    }

    return false;
  }

  return { inspectLine };
}

// Loon 适配器：仅转换双方规则语义明确对应的类型和选项。
function Loon(parser, rewrite, script, plugin, mitm, host, remoteRule, remoteProxy, proxyGroup) {
  // 子模块：建立已核对的 Loon 到 Quantumult X 规则类型映射。
  const ruleTypes = {
    "DOMAIN": "host",
    "DOMAIN-SUFFIX": "host-suffix",
    "DOMAIN-KEYWORD": "host-keyword",
    "DOMAIN-WILDCARD": "host-wildcard",
    "IP-CIDR": "ip-cidr",
    "IP-CIDR6": "ip6-cidr",
    "GEOIP": "geoip",
    "IP-ASN": "ip-asn",
    "USER-AGENT": "user-agent"
  };

  // 子模块：仅转换已确认等价的规则；未知策略名称按自定义策略原样保留。
  function convertRule(fields) {
    const originalType = fields[0].toUpperCase();
    const type = ruleTypes[originalType];
    if (!type) return null;

    if (originalType === "USER-AGENT" && fields.length < 3) return null;
    if (fields.length < 3) return null;

    if (fields.length > 3) return null;

    if (fields[2].toLowerCase() === "reject") return null;

    fields[0] = type;
    if (["direct", "proxy"].includes(fields[2].toLowerCase())) {
      fields[2] = fields[2].toLowerCase();
    }
    return parser.joinFields(fields);
  }

  // 子模块：处理 FINAL 和普通规则，无法转换的行保持原文并附带行号。
  function convert(document, report) {
    let converted = 0;
    const warnedSections = new Set();
    const lines = document.lines.map(item => {
      if (item.header) {
        const section = item.raw.trim().toLowerCase();
        if (section === "[rule]") return "[filter_local]";
        if (section === "[rewrite]") return "[rewrite_local]";
        if (section === "[mitm]") return "[mitm]";
        if (section === "[host]") return "[dns]";
        if (section === "[remote rule]") return "[filter_remote]";
        if (section === "[remote proxy]") return "[server_remote]";
        if (section === "[proxy group]") return "[policy]";
        return item.raw;
      }

      if (plugin.inspectLine(item, "loon", report)) return item.raw;
      if (script.inspectLine(item, "loon", report)) return item.raw;
      if (parser.isComment(item.raw)) return item.raw;
      const hostLine = host.convertLine(item, "loon", report);
      if (hostLine !== null) {
        if (hostLine.converted) converted++;
        return hostLine.content;
      }
      const mitmLine = mitm.convertLine(item, "loon", report);
      if (mitmLine !== null) {
        if (mitmLine.converted) converted++;
        return mitmLine.content;
      }
      const proxyLine = remoteProxy.convertLine(item, "loon", report);
      if (proxyLine !== null) {
        if (proxyLine.converted) converted++;
        return proxyLine.content;
      }
      const groupLine = proxyGroup.convertLine(item, "loon", report);
      if (groupLine !== null) {
        if (groupLine.converted) converted++;
        return groupLine.content;
      }
      const remoteLine = remoteRule.convertLine(item, "loon", report);
      if (remoteLine !== null) {
        if (remoteLine.converted) converted++;
        return remoteLine.content;
      }
      const rewriteLine = rewrite.convertLine(item, "loon", report);
      if (rewriteLine !== null) {
        if (rewriteLine !== item.raw) converted++;
        return rewriteLine;
      }
      if (item.section?.toLowerCase() === "remote script") {
        report.warn("第 " + item.lineNumber + " 行：Loon Remote Script 是脚本订阅，不等价于 QX rewrite_remote，已保留原文。");
        return item.raw;
      }
      if (item.section && item.section.toLowerCase() !== "rule") {
        const key = item.section.toLowerCase();
        if (!warnedSections.has(key)) {
          report.warn("区块 [" + item.section + "] 尚未实现转换，内容保持原样（起始行 " + item.lineNumber + "）。");
          warnedSections.add(key);
        }
        return item.raw;
      }

      const fields = parser.parseRule(item.raw);
      if (!fields) {
        report.warn("第 " + item.lineNumber + " 行：无法解析规则字段，已保留原文。");
        return item.raw;
      }

      if (fields[0].toUpperCase() === "FINAL" && fields.length === 2) {
        if (fields[1].toLowerCase() === "reject") {
          report.warn("第 " + item.lineNumber + " 行：FINAL 使用 REJECT 时两端行为未确认等价，已保留原文。");
          return item.raw;
        }
        converted++;
        return parser.joinFields(["final", fields[1]]);
      }

      const result = convertRule(fields);
      if (!result) {
        const reason = fields[2]?.toLowerCase() === "reject"
          ? "REJECT 策略在两端的连接处理行为不同"
          : fields.length > 3
            ? "包含目标平台不支持或语义未确认的规则选项"
            : "规则类型或策略没有已确认的等价写法";
        report.warn("第 " + item.lineNumber + " 行：" + reason + "，已保留原文：" + item.raw.trim());
        return item.raw;
      }

      converted++;
      return result;
    });

    return { content: (document.bom ? "\uFEFF" : "") + lines.join(document.newline), converted };
  }

  return { convert };
}

// Quantumult X 适配器：仅转换双方规则语义明确对应的类型和选项。
function QuanX(parser, rewrite, script, mitm, host, remoteRule, remoteProxy, proxyGroup) {
  // 子模块：建立已核对的 Quantumult X 到 Loon 规则类型映射。
  const ruleTypes = {
    "HOST": "DOMAIN",
    "HOST-SUFFIX": "DOMAIN-SUFFIX",
    "HOST-KEYWORD": "DOMAIN-KEYWORD",
    "HOST-WILDCARD": "DOMAIN-WILDCARD",
    "IP-CIDR": "IP-CIDR",
    "IP6-CIDR": "IP-CIDR6",
    "GEOIP": "GEOIP",
    "IP-ASN": "IP-ASN",
    "USER-AGENT": "USER-AGENT"
  };

  // 子模块：保留自定义策略名称，只规范化 Loon 内置策略。
  function convertRule(fields) {
    const originalType = fields[0].toUpperCase();
    const type = ruleTypes[originalType];
    if (!type || fields.length < 3) return null;

    if (fields.length > 3) return null;

    if (fields[2].toLowerCase() === "reject") return null;

    fields[0] = type;
    if (["direct", "proxy"].includes(fields[2].toLowerCase())) {
      fields[2] = fields[2].toUpperCase();
    }
    return parser.joinFields(fields);
  }

  // 子模块：处理 final 和普通规则；未支持区块不参与转换。
  function convert(document, report) {
    let converted = 0;
    const warnedSections = new Set();
    const lines = document.lines.map(item => {
      if (item.header) {
        const section = item.raw.trim().toLowerCase();
        if (section === "[filter_local]") return "[Rule]";
        if (section === "[rewrite_local]") return "[Rewrite]";
        if (section === "[mitm]") return "[Mitm]";
        if (section === "[dns]") return "[Host]";
        if (section === "[filter_remote]") return "[Remote Rule]";
        if (section === "[server_remote]") return "[Remote Proxy]";
        if (section === "[policy]") return "[Proxy Group]";
        return item.raw;
      }

      if (parser.isComment(item.raw)) return item.raw;
      if (script.inspectLine(item, "quanx", report)) return item.raw;
      const hostLine = host.convertLine(item, "quanx", report);
      if (hostLine !== null) {
        if (hostLine.converted) converted++;
        return hostLine.content;
      }
      const mitmLine = mitm.convertLine(item, "quanx", report);
      if (mitmLine !== null) {
        if (mitmLine.converted) converted++;
        return mitmLine.content;
      }
      const proxyLine = remoteProxy.convertLine(item, "quanx", report);
      if (proxyLine !== null) {
        if (proxyLine.converted) converted++;
        return proxyLine.content;
      }
      const groupLine = proxyGroup.convertLine(item, "quanx", report);
      if (groupLine !== null) {
        if (groupLine.converted) converted++;
        return groupLine.content;
      }
      const remoteLine = remoteRule.convertLine(item, "quanx", report);
      if (remoteLine !== null) {
        if (remoteLine.converted) converted++;
        return remoteLine.content;
      }
      const rewriteLine = rewrite.convertLine(item, "quanx", report);
      if (rewriteLine !== null) {
        if (rewriteLine !== item.raw) converted++;
        return rewriteLine;
      }
      if (item.section?.toLowerCase() === "rewrite_remote") {
        report.warn("第 " + item.lineNumber + " 行：QX rewrite_remote 是远程重写资源，Loon 没有可确认等价的独立区块，已保留原文。");
        return item.raw;
      }
      if (item.section && item.section.toLowerCase() !== "filter_local") {
        const key = item.section.toLowerCase();
        if (!warnedSections.has(key)) {
          report.warn("区块 [" + item.section + "] 尚未实现转换，内容保持原样（起始行 " + item.lineNumber + "）。");
          warnedSections.add(key);
        }
        return item.raw;
      }

      const fields = parser.parseRule(item.raw);
      if (!fields) {
        report.warn("第 " + item.lineNumber + " 行：无法解析规则字段，已保留原文。");
        return item.raw;
      }

      if (fields[0].toLowerCase() === "final" && fields.length === 2) {
        if (fields[1].toLowerCase() === "reject") {
          report.warn("第 " + item.lineNumber + " 行：final 使用 reject 时两端行为未确认等价，已保留原文。");
          return item.raw;
        }
        converted++;
        return parser.joinFields(["FINAL", fields[1]]);
      }

      const originalType = fields[0].toUpperCase();
      const result = convertRule(fields);
      if (!result) {
        const reason = fields[2]?.toLowerCase() === "reject"
          ? "reject 策略在两端的连接处理行为不同"
          : fields.length > 3
            ? "包含目标平台不支持或语义未确认的规则选项"
            : "规则类型或策略没有已确认的等价写法";
        report.warn("第 " + item.lineNumber + " 行：" + reason + "，已保留原文：" + item.raw.trim());
        return item.raw;
      }

      if (originalType === "HOST-WILDCARD") {
        report.warn("第 " + item.lineNumber + " 行：DOMAIN-WILDCARD 需要 Loon build 1008 或更高版本。");
      }
      converted++;
      return result;
    });

    return { content: (document.bom ? "\uFEFF" : "") + lines.join(document.newline), converted };
  }

  return { convert };
}

// 转换模块：根据方向调用源平台适配器，汇总转换结果。
function Converter(parser, loon, quanx) {
  // 子模块：执行一次转换并统一返回内容、转换数量和警告。
  function run(content, direction, report) {
    const document = parser.parse(content);
    const adapter = direction.source === "loon" ? loon : quanx;
    return adapter.convert(document, report);
  }

  return { run };
}

// 报告模块：汇总每个文件的转换结果和无法等价转换的内容。
function Report() {
  const records = [];

  // 子模块：记录单个文件的状态、转换数量和警告。
  function add(file, status, converted, warnings, output) {
    records.push({ file, status, converted, warnings, output });
  }

  // 子模块：生成 Markdown 报告，保留每个文件的具体问题。
  function write(file) {
    const success = records.filter(item => item.status === "success").length;
    const partial = records.filter(item => item.status === "partial").length;
    const skipped = records.filter(item => item.status === "skipped").length;
    const failed = records.filter(item => item.status === "error").length;
    const lines = [
      "# 转换报告",
      "",
      "- 文件总数：" + records.length,
      "- 成功：" + success,
      "- 部分转换：" + partial,
      "- 跳过：" + skipped,
      "- 失败：" + failed,
      "",
      "## 处理明细",
      ""
    ];

    for (const item of records) {
      lines.push("### " + item.status + " · " + item.file);
      lines.push("- 成功转换条目：" + item.converted);
      if (item.output) lines.push("- 输出文件：" + item.output);
      if (item.warnings.length) {
        lines.push("- 警告：");
        for (const warning of item.warnings) lines.push("  - " + warning);
      }
      lines.push("");
    }

    fs.writeFileSync(file, lines.join("\n") + "\n", "utf8");
    return failed > 0;
  }

  return { add, write };
}

// 主程序：读取工作流方向，只扫描对应 source，并将结果写入另一平台 converted。
function main() {
  const config = Config();
  const files = Files();
  const parser = Parser();
  const report = Report();
  const rewrite = Rewrite();
  const remoteRule = RemoteRule(parser);
  const remoteProxy = RemoteProxy(parser);
  const proxyGroup = ProxyGroup(parser);
  const script = Script();
  const plugin = Plugin();
  const mitm = MitM(parser);
  const host = Host(parser);
  const loon = Loon(parser, rewrite, script, plugin, mitm, host, remoteRule, remoteProxy, proxyGroup);
  const quanx = QuanX(parser, rewrite, script, mitm, host, remoteRule, remoteProxy, proxyGroup);
  const converter = Converter(parser, loon, quanx);

  // 子模块：逐个处理输入文件，单个文件失败不会中断整批转换。
  function processFile(file, direction) {
    const sourceDir = path.join(config.root, config.platforms[direction.source].source);
    const targetDir = path.join(config.root, config.platforms[direction.target].output);
    const relative = path.relative(sourceDir, file);
    const output = path.join(targetDir, relative);
    const warnings = [];

    try {
      if (path.extname(file).toLowerCase() === ".js") {
        files.write(output, files.read(file));
        report.add(
          relative,
          "partial",
          0,
          ["JavaScript 正文已原样复制，未转换运行时 API；请确认目标平台的脚本接口兼容性。"],
          path.relative(config.root, output)
        );
        return;
      }

      const result = converter.run(files.read(file), direction, {
        warn: message => warnings.push(message)
      });

      if (!result.converted && !warnings.length) {
        report.add(relative, "skipped", 0, ["没有发现可转换的内容。"], "");
        return;
      }

      files.write(output, result.content);
      report.add(
        relative,
        warnings.length ? "partial" : "success",
        result.converted,
        warnings,
        path.relative(config.root, output)
      );
    } catch (error) {
      report.add(relative, "error", 0, [error.message], "");
    }
  }

  // 子模块：校验方向、扫描文件、执行批量转换并输出报告。
  function run() {
    let direction;
    try {
      direction = config.getDirection(process.argv[2]);
    } catch (error) {
      console.error(error.message);
      console.error("用法：node converter.js loon-to-quanx|quanx-to-loon");
      process.exitCode = 1;
      return;
    }

    const sourceDir = path.join(config.root, config.platforms[direction.source].source);
    const list = files.scan(sourceDir, config.extensions);

    if (!list.length) {
      report.write(config.report);
      console.log("输入目录暂无可转换文件：" + sourceDir);
      return;
    }

    for (const file of list) processFile(file, direction);

    const hasErrors = report.write(config.report);
    console.log("转换完成：共处理 " + list.length + " 个文件。");
    console.log("报告：" + path.relative(config.root, config.report));
    if (hasErrors) process.exitCode = 1;
  }

  run();
}

// 导出模块供 node:test 使用；直接执行文件时才启动批量转换。
module.exports = { Config, Files, Parser, Rewrite, Host, MitM, RemoteRule, RemoteProxy, ProxyGroup, Script, Plugin, Loon, QuanX, Converter, Report, main };

if (require.main === module) main();
