"use strict";

const fs = require("node:fs");
const path = require("node:path");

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
    extensions: new Set([".js", ".txt"]),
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

// 解析模块：按行保留原始文本和区块信息，为平台转换提供统一输入。
function Parser() {
  // 子模块：识别注释与空行，避免将说明文字当作配置指令。
  function isComment(line) {
    const value = line.trim();
    return !value || value.startsWith("#") || value.startsWith(";");
  }

  // 子模块：判断当前区块是否承载本地规则。
  function isRuleSection(section) {
    return !section || ["rule", "filter_local"].includes(section.toLowerCase());
  }

  // 子模块：解析规则行的逗号分隔字段；不识别带引号的复杂 CSV 语法。
  function parseRule(line) {
    const fields = line.split(",").map(value => value.trim());
    return fields.length >= 3 && fields[0] ? fields : null;
  }

  // 子模块：拆分配置行并记录所属区块，原始行内容始终保留。
  function parse(content) {
    const newline = content.includes("\r\n") ? "\r\n" : "\n";
    const lines = content.replace(/\r\n/g, "\n").split("\n");
    let section = null;

    return {
      newline,
      lines: lines.map(raw => {
        const match = raw.match(/^\s*\[([^\]]+)\]\s*$/);
        const item = { raw, section, header: Boolean(match) };
        if (match) {
          section = match[1];
          item.section = section;
        }
        return item;
      })
    };
  }

  return { isComment, isRuleSection, parseRule, parse };
}

// Loon 适配器：识别 Loon 规则格式，并生成 Quantumult X 可识别的规则写法。
function Loon(parser) {
  // 子模块：映射双方语义明确对应的规则类型。
  const ruleTypes = {
    "DOMAIN": "host",
    "DOMAIN-SUFFIX": "host-suffix",
    "DOMAIN-KEYWORD": "host-keyword",
    "IP-CIDR": "ip-cidr",
    "IP-CIDR6": "ip6-cidr",
    "GEOIP": "geoip",
    "USER-AGENT": "user-agent"
  };

  // 子模块：转换规则类型和常见策略名称，其他字段保持原样。
  function convertRule(fields, report) {
    const type = ruleTypes[fields[0].toUpperCase()];
    if (!type) return null;

    fields[0] = type;
    const action = fields[2].toUpperCase();
    if (["DIRECT", "PROXY", "REJECT"].includes(action)) {
      fields[2] = action.toLowerCase();
    } else {
      report.warn("未确认的 Loon 策略名称：" + fields[2]);
    }
    return fields.join(", ");
  }

  // 子模块：逐行转换规则；无法确认兼容性的内容保留并写入警告。
  function convert(document, report) {
    let converted = 0;
    const lines = document.lines.map(item => {
      if (item.header && item.raw.trim().toLowerCase() === "[rule]") {
        return "[filter_local]";
      }

      if (parser.isComment(item.raw) || !parser.isRuleSection(item.section)) {
        if (!item.header && item.raw.trim()) {
          report.warn("未转换的 Loon 区块内容：" + item.raw.trim());
        }
        return item.raw;
      }

      const fields = parser.parseRule(item.raw);
      if (!fields) return item.raw;

      const result = convertRule(fields, report);
      if (!result) {
        report.warn("不支持或无法确认对应关系的 Loon 规则：" + item.raw.trim());
        return item.raw;
      }

      converted++;
      return result;
    });

    return { content: lines.join(document.newline), converted };
  }

  return { convert };
}

// Quantumult X 适配器：识别 Quantumult X 本地规则格式，并生成 Loon 规则写法。
function QuanX(parser) {
  // 子模块：映射双方语义明确对应的规则类型。
  const ruleTypes = {
    "HOST": "DOMAIN",
    "HOST-SUFFIX": "DOMAIN-SUFFIX",
    "HOST-KEYWORD": "DOMAIN-KEYWORD",
    "IP-CIDR": "IP-CIDR",
    "IP6-CIDR": "IP-CIDR6",
    "GEOIP": "GEOIP",
    "USER-AGENT": "USER-AGENT"
  };

  // 子模块：转换规则类型和常见策略名称，其他字段保持原样。
  function convertRule(fields, report) {
    const type = ruleTypes[fields[0].toUpperCase()];
    if (!type) return null;

    fields[0] = type;
    const action = fields[2].toLowerCase();
    if (["direct", "proxy", "reject"].includes(action)) {
      fields[2] = action.toUpperCase();
    } else {
      report.warn("未确认的 Quantumult X 策略名称：" + fields[2]);
    }
    return fields.join(", ");
  }

  // 子模块：逐行转换规则；无法确认兼容性的内容保留并写入警告。
  function convert(document, report) {
    let converted = 0;
    const lines = document.lines.map(item => {
      if (item.header && item.raw.trim().toLowerCase() === "[filter_local]") {
        return "[Rule]";
      }

      if (parser.isComment(item.raw) || !parser.isRuleSection(item.section)) {
        if (!item.header && item.raw.trim()) {
          report.warn("未转换的 Quantumult X 区块内容：" + item.raw.trim());
        }
        return item.raw;
      }

      const fields = parser.parseRule(item.raw);
      if (!fields) return item.raw;

      const result = convertRule(fields, report);
      if (!result) {
        report.warn("不支持或无法确认对应关系的 Quantumult X 规则：" + item.raw.trim());
        return item.raw;
      }

      converted++;
      return result;
    });

    return { content: lines.join(document.newline), converted };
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
      lines.push("- 成功转换规则：" + item.converted);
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
  const loon = Loon(parser);
  const quanx = QuanX(parser);
  const converter = Converter(parser, loon, quanx);

  // 子模块：逐个处理输入文件，单个文件失败不会中断整批转换。
  function process(file, direction) {
    const sourceDir = path.join(config.root, config.platforms[direction.source].source);
    const targetDir = path.join(config.root, config.platforms[direction.target].output);
    const relative = path.relative(sourceDir, file);
    const output = path.join(targetDir, relative);
    const warnings = [];

    try {
      if (path.extname(file).toLowerCase() === ".js") {
        report.add(relative, "skipped", 0, ["JavaScript 脚本转换尚未实现，源文件未修改。"], "");
        return;
      }

      const result = converter.run(files.read(file), direction, {
        warn: message => warnings.push(message)
      });

      if (!result.converted) {
        report.add(relative, "skipped", 0, warnings.concat("没有发现可转换的规则。"), "");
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
      console.error("输入目录没有可转换的 .js 或 .txt 文件：" + sourceDir);
      process.exitCode = 1;
      return;
    }

    for (const file of list) process(file, direction);

    const hasErrors = report.write(config.report);
    console.log("转换完成：共处理 " + list.length + " 个文件。");
    console.log("报告：" + path.relative(config.root, config.report));
    if (hasErrors) process.exitCode = 1;
  }

  run();
}

main();
