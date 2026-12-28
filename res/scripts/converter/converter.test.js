"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const {
  Parser,
  Rewrite,
  Host,
  MitM,
  RemoteRule,
  RemoteProxy,
  ProxyGroup,
  Script,
  Plugin,
  Loon,
  QuanX
} = require("./converter");

// 测试辅助模块：创建两端适配器和警告收集器，避免测试之间共享状态。
function setup() {
  const parser = Parser();
  const warnings = [];
  const report = { warn: message => warnings.push(message) };
  const rewrite = Rewrite();
  const host = Host(parser);
  const mitm = MitM(parser);
  const remoteRule = RemoteRule(parser);
  const remoteProxy = RemoteProxy(parser);
  const proxyGroup = ProxyGroup(parser);
  const script = Script();
  const plugin = Plugin();

  return {
    parser,
    warnings,
    report,
    loon: Loon(parser, rewrite, script, plugin, mitm, host, remoteRule, remoteProxy, proxyGroup),
    quanx: QuanX(parser, rewrite, script, mitm, host, remoteRule, remoteProxy, proxyGroup)
  };
}

// 解析器测试：验证引号字段、BOM 和换行格式能够被识别。
test("Parser preserves BOM, CRLF and quoted fields", () => {
  const { parser } = setup();
  const doc = parser.parse("\uFEFF[Rule]\r\nDOMAIN-SUFFIX,example.com,\"My Policy\"");

  assert.equal(doc.bom, true);
  assert.equal(doc.newline, "\r\n");
  assert.deepEqual(parser.splitFields('DOMAIN-SUFFIX,example.com,"My Policy"'), [
    "DOMAIN-SUFFIX",
    "example.com",
    "My Policy"
  ]);
});

// 规则测试：验证两端规则类型和 FINAL 的双向转换。
test("Loon rules convert to Quantumult X", () => {
  const { parser, loon, report } = setup();
  const result = loon.convert(parser.parse("[Rule]\nDOMAIN-SUFFIX,example.com,DIRECT\nFINAL,PROXY"), report);

  assert.match(result.content, /\[filter_local\]/);
  assert.match(result.content, /host-suffix, example\.com, direct/);
  assert.match(result.content, /final, PROXY/);
  assert.equal(result.converted, 2);
});

test("Quantumult X rules convert to Loon and preserve BOM", () => {
  const { parser, quanx, report } = setup();
  const result = quanx.convert(parser.parse("\uFEFF[filter_local]\nhost,example.com,direct\nfinal,PROXY"), report);

  assert.ok(result.content.startsWith("\uFEFF"));
  assert.match(result.content, /\[Rule\]/);
  assert.match(result.content, /DOMAIN, example\.com, DIRECT/);
  assert.match(result.content, /FINAL, PROXY/);
  assert.equal(result.converted, 2);
});

// Rewrite 测试：只转换已确认等价的旧版拒绝和重定向写法。
test("Rewrite converts supported reject and redirect syntax", () => {
  const { parser, loon, report } = setup();
  const result = loon.convert(parser.parse("[Rewrite]\n^https://example\\.com reject-200"), report);

  assert.match(result.content, /url reject-200/);
  assert.equal(result.converted, 1);
});

test("Rewrite preserves unverified reject behavior", () => {
  const { parser, loon, report, warnings } = setup();
  const result = loon.convert(parser.parse("[Rewrite]\n^https://example\\.com reject"), report);

  assert.match(result.content, /example\\.com reject$/);
  assert.equal(result.converted, 0);
  assert.ok(warnings.some(message => message.includes("行为不同")));
});

// Host 测试：只转换精确域名到单个 IP 的映射。
test("Host converts IPv4 and IPv6 static mappings", () => {
  const { parser, loon, report } = setup();
  const result = loon.convert(parser.parse("[Host]\na.example = 1.1.1.1\nb.example = 2001:db8::1"), report);

  assert.match(result.content, /address = \/a\.example\/1\.1\.1\.1/);
  assert.match(result.content, /address = \/b\.example\/\[2001:db8::1\]/);
  assert.equal(result.converted, 2);
});

test("Host preserves aliases and multiple addresses", () => {
  const { parser, loon, report, warnings } = setup();
  const source = "[Host]\na.example = b.example\nb.example = 1.1.1.1,2.2.2.2";
  const result = loon.convert(parser.parse(source), report);

  assert.match(result.content, /a\.example = b\.example/);
  assert.match(result.content, /1\.1\.1\.1,2\.2\.2\.2/);
  assert.equal(result.converted, 0);
  assert.equal(warnings.length, 2);
});

// MitM 测试：迁移正向 hostname 列表，排除项和证书参数保持原样。
test("MitM converts positive hostname lists", () => {
  const { parser, loon, report } = setup();
  const result = loon.convert(parser.parse("[Mitm]\nhostname = a.example,b.example"), report);

  assert.match(result.content, /\[mitm\]/);
  assert.match(result.content, /hostname = a\.example, b\.example/);
  assert.equal(result.converted, 1);
});

test("MitM preserves exclusions and certificate options", () => {
  const { parser, loon, report, warnings } = setup();
  const result = loon.convert(parser.parse("[Mitm]\nhostname = a.example,-b.example\nskip-server-cert-verify = false"), report);

  assert.match(result.content, /-b\.example/);
  assert.match(result.content, /skip-server-cert-verify = false/);
  assert.equal(result.converted, 0);
  assert.equal(warnings.length, 2);
});

// 远程资源测试：分别验证远程规则和远程节点订阅的安全映射边界。
test("Remote Rule maps tag and enabled only", () => {
  const { parser, loon, report } = setup();
  const result = loon.convert(parser.parse("[Remote Rule]\nhttps://example.com/rules.list,tag=Rules,enabled=true"), report);

  assert.match(result.content, /\[filter_remote\]/);
  assert.match(result.content, /https:\/\/example\.com\/rules\.list, tag=Rules, enabled=true/);
  assert.equal(result.converted, 1);
});

test("Remote Rule quotes tag values containing spaces in both directions", () => {
  const a = setup();
  const loonResult = a.loon.convert(a.parser.parse('[Remote Rule]\nhttps://example.com/rules.list,tag="My Rules",enabled=true'), a.report);

  assert.match(loonResult.content, /tag="My Rules", enabled=true/);
  assert.equal(loonResult.converted, 1);

  const b = setup();
  const quanxResult = b.quanx.convert(b.parser.parse('[filter_remote]\nhttps://example.com/rules.list,tag="My Rules",enabled=true'), b.report);

  assert.match(quanxResult.content, /tag="My Rules", enabled=true/);
  assert.equal(quanxResult.converted, 1);
});

test("Remote Rule preserves policy and force-policy", () => {
  const { parser, quanx, report, warnings } = setup();
  const result = quanx.convert(parser.parse("[filter_remote]\nhttps://example.com/rules.list,tag=Rules,force-policy=direct"), report);

  assert.match(result.content, /force-policy=direct/);
  assert.equal(result.converted, 0);
  assert.ok(warnings.some(message => message.includes("策略覆盖语义不同")));
});

test("Remote Proxy converts Loon subscription to Quantumult X", () => {
  const { parser, loon, report } = setup();
  const result = loon.convert(parser.parse("[Remote Proxy]\nSubs = https://example.com/sub.txt,enabled=false"), report);

  assert.match(result.content, /\[server_remote\]/);
  assert.match(result.content, /https:\/\/example\.com\/sub\.txt, tag=Subs, enabled=false/);
  assert.equal(result.converted, 1);
});

test("Remote Proxy converts Quantumult X subscription to Loon", () => {
  const { parser, quanx, report } = setup();
  const result = quanx.convert(parser.parse("[server_remote]\nhttps://example.com/sub.txt, tag=Subs, enabled=true"), report);

  assert.match(result.content, /\[Remote Proxy\]/);
  assert.match(result.content, /Subs = https:\/\/example\.com\/sub\.txt, enabled=true/);
  assert.equal(result.converted, 1);
});

test("Remote Proxy preserves unsupported subscription options", () => {
  const { parser, loon, report, warnings } = setup();
  const result = loon.convert(parser.parse("[Remote Proxy]\nSubs = https://example.com/sub.txt,udp=default"), report);

  assert.match(result.content, /udp=default/);
  assert.equal(result.converted, 0);
  assert.ok(warnings.some(message => message.includes("未确认等价")));
});

test("Remote Proxy quotes labels with spaces and rejects unsupported QX options", () => {
  const a = setup();
  const loonResult = a.loon.convert(a.parser.parse('[Remote Proxy]\nMy Subs = https://example.com/sub.txt'), a.report);

  assert.match(loonResult.content, /tag="My Subs"/);

  const b = setup();
  const qxResult = b.quanx.convert(b.parser.parse("[server_remote]\nhttps://example.com/sub.txt,tag=Subs,update-interval=86400"), b.report);

  assert.match(qxResult.content, /update-interval=86400/);
  assert.equal(qxResult.converted, 0);
  assert.ok(b.warnings.some(message => message.includes("未确认等价")));
});

// 策略组测试：只转换语义对应的手动选择组，自动策略及额外参数保持原样。
test("Proxy Group converts Loon select to Quantumult X static", () => {
  const { parser, loon, report } = setup();
  const result = loon.convert(parser.parse("[Proxy Group]\nPROXY = select, DIRECT, Node-A, Node-B"), report);

  assert.match(result.content, /\[policy\]/);
  assert.match(result.content, /static = PROXY, DIRECT, Node-A, Node-B/);
  assert.equal(result.converted, 1);
});

test("Proxy Group converts Quantumult X static to Loon select", () => {
  const { parser, quanx, report } = setup();
  const result = quanx.convert(parser.parse("[policy]\nstatic = PROXY, DIRECT, Node-A, Node-B"), report);

  assert.match(result.content, /\[Proxy Group\]/);
  assert.match(result.content, /PROXY = select, DIRECT, Node-A, Node-B/);
  assert.equal(result.converted, 1);
});

test("Proxy Group preserves automatic strategies", () => {
  const { parser, loon, report, warnings } = setup();
  const result = loon.convert(parser.parse("[Proxy Group]\nAUTO = url-test, Node-A, Node-B, url=http://example.com"), report);

  assert.match(result.content, /url-test, Node-A, Node-B/);
  assert.equal(result.converted, 0);
  assert.ok(warnings.some(message => message.includes("select 与 static")));
});

test("Proxy Group preserves unsupported options", () => {
  const { parser, quanx, report, warnings } = setup();
  const result = quanx.convert(parser.parse("[policy]\nstatic = PROXY, Node-A, img-url=https://example.com/icon.png"), report);

  assert.match(result.content, /img-url=https:\/\/example.com\/icon.png/);
  assert.equal(result.converted, 0);
  assert.ok(warnings.some(message => message.includes("未确认等价")));
});

// 脚本与插件测试：只识别边界并报告，不把不同运行时强行互换。
test("Remote Script and rewrite_remote remain separate resources", () => {
  const a = setup();
  const loonResult = a.loon.convert(a.parser.parse("[Remote Script]\nhttps://example.com/scripts.list,tag=Scripts"), a.report);

  assert.match(loonResult.content, /\[Remote Script\]/);
  assert.ok(a.warnings.some(message => message.includes("脚本订阅")));

  const b = setup();
  const quanxResult = b.quanx.convert(b.parser.parse("[rewrite_remote]\nhttps://example.com/rewrite.conf,tag=Rewrite"), b.report);

  assert.match(quanxResult.content, /\[rewrite_remote\]/);
  assert.ok(b.warnings.some(message => message.includes("远程重写")));
});

test("Script declarations and plugin arguments are retained with warnings", () => {
  const { parser, loon, report, warnings } = setup();
  const result = loon.convert(parser.parse("#!name = Example\n[Argument]\nKEY=switch,true\n[Script]\nJob = type=cron,script-path=job.js"), report);

  assert.match(result.content, /#!name = Example/);
  assert.match(result.content, /KEY=switch,true/);
  assert.match(result.content, /Job = type=cron/);
  assert.ok(warnings.some(message => message.includes("插件元数据")));
  assert.ok(warnings.some(message => message.includes("Argument")));
  assert.ok(warnings.some(message => message.includes("Script 声明")));
});
