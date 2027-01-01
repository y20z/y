生成时间：2027-01-01 08:53:28（北京时间 UTC+8）

## 统计

目录 22 · 资源 369 · 插件 86 · 脚本 187 · 其他 96
新增 0 · 更新 1 · 删除 0 · 无变化 368
下载失败 0 · 写入失败 0 · 格式化失败 0 · 上游空文件 0

## 异常

无

## 更新

- 原始 res/source/KOP-XIAO/js/resource-parser.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,5 +1,5 @@
 /** 
-☑️ 资源解析器 ©𝐒𝐡𝐚𝐰𝐧  ⟦2026-12-31 17:06⟧
+☑️ 资源解析器 ©𝐒𝐡𝐚𝐰𝐧  ⟦2027-01-01 08:04⟧
 ----------------------------------------------------------
 🛠 发现 𝐁𝐔𝐆 请反馈: https://t.me/ShawnKOP_Parser_Bot
 ⛳️ 关注 🆃🅶 相关频道: https://t.me/QuanX_API
@@ -30,6 +30,8 @@
   ❖ csha/psha, tls-cert-sha256 以及 tls-pubkey-sha256 参数
   ❖ alpn, 标准 TLS 节点（含 WSS）的 ALPN，填写 h2、http/1.1 或有效的十六进制
 ⦿ in, out, regex, regout 分别为 保留、删除、正则保留、正则删除 节点;
+⦿ node-region=HK、node-protocol=hy2, 按地区或协议保留节点，可与关键词筛选组合;
+⦿ build 993+ 节点和分流面板可编辑作者在文件头声明的 #!arg switch、text、select，说明用同名 #!arg info;
   ❖ in/out 仅对节点名匹配生效, 多参数(逻辑"或")用 "+", 逻辑"与"用 "." 表示;
   ❖ regex/regout 对节点的完整信息进行匹配(类型、端口、加密等);
   ❖ 示范: "in=香港.0\.2倍率+台湾&out=BGP&regex=iplc"
@@ -52,7 +54,7 @@
   ❖ sort=IEPL<IPLC<BGP , 靠后排序
 ⦿ info=1, 开启通知提示机场 ✈️ 流量信息(如有提供);
   ❖ SIP008 订阅的已用和剩余流量可随解析结果回传，也可用 info=1 查看
-⦿ flow=2022-06-02:1000:54, 到期日:总流量:已用量（GB）。无流量响应头时自动读取信息节点，无需填写。
+⦿ flow=2022-06-02:1000:54, 到期日:总流量:已用量（GB）。无流量响应头时，自动从订阅提示中读取流量和到期日。
 ⦿ 占位符，可用于 rename/replace 等操作
   ❖ $type0～$type8 用于插入节点类型标签，支持 HY2 和 MIERU。$type 与 $type8 同义
     ∎ rename=@|$type2
@@ -102,6 +104,7 @@
   ❖ 面板「UA 替换」可选 Shadowrocket、Surge iOS、Stash、Loon iOS、Mihomo 或 Clash Verge Rev
 ⦿ 通知参数 ntf=0/1，每次刷新最多显示一条解析结果
   ❖ 𝘀𝗲𝗿𝘃𝗲𝗿/𝗿𝗲𝘄𝗿𝗶𝘁𝗲/𝗳𝗶𝗹𝘁𝗲𝗿 默认提示跳过及异常。ntf=0 仅关键提醒，ntf=1 显示结果汇总
+  ❖ 节点订阅设置 ntf=0 后，已导入节点时静默跳过不支持的协议，全部导入失败仍提醒
   ❖ 未导入条目按原因归组，每组最多显示三条原始 URI 或规则
   ❖ cnt=1 高于 ntf。节点显示完整保留列表，重写和分流附规则类型预览
   ❖ dbg=1 或 type=X 在已有横幅上补充输入格式
@@ -130,6 +133,138 @@
 $parser.hashSchema = function () {
   // 原生入口不带参数。uiToHash 只需完整字段定义，保存时不必重新扫描节点或分流。
   var saving = arguments[0] === "save";
+  var previewHash = arguments[0] === "preview" ? arguments[1] || "" : null;
+  if (arguments[0] === "helpers") return {FlowExpiry, FlowTagFields, flow, HostsBlockRows, NodeHostname, IsIPv4, IsBareIPv6, regionFlag, regionCode, protocolNames, sourceArguments, argumentValues};
+  function HostsBlockRows(text) {
+    if (!/^[ \t]*(?:0\.0\.0\.0|127\.0\.0\.1|::)[ \t]+\S/m.test(text)) return
+    var result = [], mapped = new Set()
+    for (var line of text.split("\n")) {
+      var body = line.split("#", 1)[0].trim()
+      if (!body || body.startsWith(";")) continue
+      var [address, ...names] = body.split(/\s+/)
+      if (!names.length || !(IsIPv4(address) || address.includes(":") && IsBareIPv6(address))) return
+      if (!["0.0.0.0","127.0.0.1","::"].includes(address)) {
+        for (var name of names) mapped.add(name.toLowerCase())
+        continue
+      }
+      for (var name of names) {
+        if (!name.includes(".") || /(?:^|\.)localhost\.?$|^localhost\.localdomain\.?$/i.test(name) ||
+            !NodeHostname(name) || IsIPv4(name)) continue
+        result.push(name)
+      }
+    }
+    if (result.length) return result.filter(name => !mapped.has(name.toLowerCase())).map(name => "host," + name + ",reject")
+  }
+
+  function IsBareIPv6(host) {
+    var tail = host.slice(host.lastIndexOf(":") + 1)
+    if (tail.includes(".")) {
+      var octets = tail.split(".")
+      if (octets.length != 4 || octets.some(octet => !/^(?:0|[1-9]\d{0,2})$/.test(octet) || Number(octet) > 255)) {
+        return false
+      }
+      host = host.slice(0, -tail.length) + "0:0"
+    }
+    var halves = host.split("::")
+    if (halves.length > 2) return false
+    var groups = halves.filter(Boolean).flatMap(half => half.split(":"))
+    return groups.every(group => /^[0-9a-f]{1,4}$/i.test(group)) &&
+      (halves.length == 2 ? groups.length < 8 : groups.length == 8)
+  }
+
+  function NodeHostname(value) {
+    return typeof value == "string" && /^(?=.{1,254}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)*[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.?$/i.test(value)
+  }
+
+  function IsIPv4(host) {
+    var octets = host.split(".")
+    return octets.length == 4 && octets.every(octet => /^(?:0|[1-9]\d{0,2})$/.test(octet) && Number(octet) <= 255)
+  }
+
+  function protocolNames() {
+    return {ss:"SS", shadowsocks:"SS", ssr:"SSR", shadowsocksr:"SSR", trojan:"Trojan",
+      vmess:"VMess", vless:"VLESS", hysteria2:"Hy2", hy2:"Hy2", anytls:"AnyTLS", any:"AnyTLS",
+      http:"HTTP", https:"HTTPS", socks:"SOCKS5", socks5:"SOCKS5", ssocks:"SOCKS5", "socks5-tls":"SOCKS5",
+      mieru:"mieru", mierus:"mieru", tuic:"TUIC", hysteria:"Hy1", wg:"WireGuard", wireguard:"WireGuard", tailscale:"Tailscale"};
+  }
+  var flags;
+  function regionFlag(name) {
+    var tag = name.trim().replace(/^[^\p{L}\p{N}]+/u, "");
+    if (!flags) flags = {"香港":"🇭🇰",HK:"🇭🇰","台湾":"🇹🇼","台灣":"🇹🇼",TW:"🇹🇼","日本":"🇯🇵",JP:"🇯🇵",
+      "韩国":"🇰🇷","韓國":"🇰🇷",KR:"🇰🇷","新加坡":"🇸🇬",SG:"🇸🇬","美国":"🇺🇸","美國":"🇺🇸",US:"🇺🇸",
+      "英国":"🇬🇧","英國":"🇬🇧",UK:"🇬🇧",GB:"🇬🇧","德国":"🇩🇪","德國":"🇩🇪",DE:"🇩🇪","法国":"🇫🇷","法國":"🇫🇷",
+      FR:"🇫🇷","加拿大":"🇨🇦",CA:"🇨🇦","澳大利亚":"🇦🇺","澳洲":"🇦🇺",AU:"🇦🇺","澳门":"🇲🇴","澳門":"🇲🇴",MO:"🇲🇴"};
+    var flag = /[\u{1f1e6}-\u{1f1ff}]{2}/u.exec(name);
+    var region = /^(香港|台湾|台灣|日本|韩国|韓國|新加坡|美国|美國|英国|英國|德国|德國|法国|法國|加拿大|澳大利亚|澳洲|澳门|澳門|HK|TW|JP|SG|KR|US|UK|GB|DE|FR|CA|AU|MO)(?![a-z])/i.exec(tag);
+    return flag ? flag[0] : region ? flags[region[1].toUpperCase()] : "";
+  }
+  function regionCode(flag) {
+    return Array.from(flag, c => String.fromCharCode(c.codePointAt(0)-0x1f1e6+65)).join("");
+  }
+
+  function FlowExpiry(value) {
+    var date = new Date(value + "T00:00:00Z")
+    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) == value ? date.getTime() / 1000 : NaN
+  }
+
+  function FlowTagFields(tag) {
+    if (!tag || tag.length > 256) return
+    var parts = tag.split(/[|｜;；]/)
+    var fields = []
+    for (var part of parts) {
+      var text = part.trim().replace(/^[^\p{L}\p{N}]+/u, "")
+      var date = /^(?:到期(?:时间|時間|日期)?|[过過]期(?:时间|時間|日期)|有效期至|套餐到期|订阅到期|訂閱到期|expires?(?:\s+(?:on|at|date))?|expiry(?:\s+date)?)\s*[:：]?\s*(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:[ T](\d\d?):(\d\d)(?::(\d\d))?)?$/i.exec(text)
+      if (date) {
+        var day = [date[1],date[2].padStart(2,"0"),date[3].padStart(2,"0")].join("-")
+        var expiry = FlowExpiry(day)
+        if (!Number.isFinite(expiry)) return
+        if (date[4]) {
+          if (+date[4] > 23 || +date[5] > 59 || +date[6] > 59) return
+          expiry = new Date(+date[1], +date[2]-1, +date[3], +date[4], +date[5], +(date[6] || 0)).getTime() / 1000
+        }
+        fields.push(["expiry",expiry,day])
+        continue
+      }
+      var capacity = /^(剩[余餘]流量|流量剩[余餘]|已用流量|流量已用|[总總]流量|套餐流量|流量[总總]量|(?:remaining|used|total)\s+(?:traffic|data|bandwidth)|(?:traffic|data|bandwidth)\s+(?:left|remaining|used))\s*[:：]?\s*(\d+(?:\.\d+)?)\s*([KMGT]i?B|B)(?:\s*\/\s*(\d+(?:\.\d+)?)\s*([KMGT]i?B|B))?$/i.exec(text)
+      if (!capacity) return
+      var key = /已用|used/i.test(capacity[1]) ? "used" : /剩|remaining|left/i.test(capacity[1]) ? "remaining" : "total"
+      if (key == "total" && capacity[4]) return
+      fields.push([key,FlowBytes(capacity[2],capacity[3])])
+      if (capacity[4]) fields.push(["total",FlowBytes(capacity[4],capacity[5])])
+    }
+    return fields
+  }
+
+  function FlowBytes(value, unit) {
+    return Math.round(Number(value) * 1024 ** "BKMGT".indexOf(unit[0].toUpperCase()))
+  }
+
+  function flow() {
+    var values = {}, conflict = false
+    function add(key, value) {
+      if (!Number.isSafeInteger(value) || value < 0) { conflict = true; return }
+      if (key in values && values[key] != value) conflict = true
+      values[key] = value
+    }
+    function read(tag) {
+      var fields = FlowTagFields(tag)
+      if (!fields) return false
+      for (var [key,value,day] of fields) {
+        add(key,value)
+        if (day) values.day = day
+      }
+      return true
+    }
+    function result() {
+      var {used, remaining, total, expiry} = values
+      if (conflict || remaining > total || used > total ||
+          (used !== undefined && remaining !== undefined && total !== undefined &&
+           Math.abs(used + remaining - total) > 1)) return null
+      return values
+    }
+    return {read, result}
+  }
+
   // 在同一层的逗号处分隔，保留引号和内嵌数组或对象。
   function fields(text) {
     var list = [], start = 0, quote = "", depth = 0;
@@ -146,7 +281,7 @@
     return list.concat(text.slice(start).trim());
   }
   // v2 三个入口会被单独提取。声明只在这里读取，主流程也用同一份默认值。
-  function _moduleItems(content) {
+  function _moduleItems(content, argInfo) {
     var items = [], seen = Object.create(null);
     content = content.replace(/^\uFEFF/, "");
     function scalar(value) {
@@ -298,9 +433,14 @@
     lines.forEach(function (line) {
       line = line.trim();
       if (/^\[.+\]/.test(line)) loon = /^\[\s*argument\s*\]/i.test(line);
-      var arg = /^#!arg\s+(switch|text|select|number|integer|url)\s+([^\s=]+)\s*=\s*(.*)$/i.exec(line);
+      var arg = /^#!arg\s+(switch|text|select|number|integer|url|info)\s+([^\s=]+)\s*=\s*(.*)$/i.exec(line);
       if (arg) {
         var type = arg[1].toLowerCase();
+        if (type === "info") {
+          // 说明可写在同名参数之前或之后，取首条非空说明，不创建参数。
+          if (arg[3] && !argInfo.has(arg[2])) argInfo.set(arg[2], arg[3]);
+          return;
+        }
         var values = type === "select" ? arg[3].split(/\s*\|\s*/).filter(Boolean) : [arg[3]];
         add("qx", arg[2], { type: type, default: values[0], options: values.map(choice) });
         return;
@@ -334,6 +474,121 @@
   }
 
 
+  function argumentValues(items, para, defer = false) {
+    // 参数名区分大小写，原始文本不参与节点改名宏（$type、$index 等）的预处理。
+    var overrides = new Map()
+    if (para.includes("#")) {
+      for (var pair of para.slice(para.indexOf("#") + 1).split("&")) {
+        var pos = pair.indexOf("=")
+        if (pos <= 4 || !pair.startsWith("arg.")) continue
+        var key
+        try { key = decodeURIComponent(pair.slice(4, pos)) } catch (err) { continue }
+        if (!overrides.has(key)) overrides.set(key, pair.slice(pos + 1))
+      }
+    }
+    var args = Object.create(null)
+    for (var item of items) {
+      var {name, source, numeric, validate} = item.binding
+      var raw = overrides.get(name)
+      var value = String(item.value), error = ""
+      if (raw !== undefined) {
+        try { value = decodeURIComponent(raw) }
+        catch (err) { error = item.label + " 的参数编码无效" }
+      }
+      error = error || validate(value)
+      if (error && source != "stash" && !defer) {
+        if (item.binding.hidden) value = String(item.value)
+        else throw new Error(error)
+      }
+      if (item.type == "switch") value = /^(true|1|yes|on)$/i.test(value) ? "true" : "false"
+      args[name] = { source, value, numeric, toggle: item.type == "switch", error, explicit: raw !== undefined, label: item.label }
+    }
+
+    return args
+  }
+
+  // 节点和分流仅处理文件头明确声明的 #!arg。限制作用位置，绝不对全文进行模板替换。
+  function sourceArguments(text, server, link, preview) {
+    if (!text.includes("{{{") || !/#!arg[ \t]/i.test(text.slice(0,16384))) return;
+    var declarations = [], hints = new Map();
+    var header = text.slice(0,16384);
+    if (text.length > header.length && text[header.length] !== "\n") header = header.slice(0,Math.max(0,header.lastIndexOf("\n")));
+    for (var line of header.split("\n")) {
+      if (!/^\s*(?:[#;]|\/\/|$)/.test(line)) break;
+      if (/^\s*#!arg[ \t]+(?:switch|select|text|info)\s+/i.test(line) && line.length <= 1024) declarations.push(line);
+    }
+    if (!declarations.length) return;
+    var items = _moduleItems(declarations.join("\n"), hints);
+    var args = argumentValues(items,link,true);
+    var section = "", disabled = 0, enabled = 0, error = "", used = new Set();
+    var budget = Math.max(1048576, text.length * 2);
+    var output = text.replace(/^[^\r\n]*\{\{\{[^\r\n]*$|^[ \t]*\[[\w -]+\][ \t]*$/gm, function (line) {
+      var heading = /^\s*\[([\w -]+)\]\s*$/.exec(line);
+      if (heading) { section = heading[1].trim().toLowerCase(); return line; }
+      if (section && !(server ? /^(server_local|proxy)$/ : /^(rule|rules|filter_local)$/).test(section)) return line;
+      var row = line.trim();
+      if (!row || /^(?:[#;]|\/\/)/.test(row)) return line;
+      var gate = /^\{\{\{([^{}\s]+)\}\}\}\s*/.exec(row);
+      if (gate) {
+        var toggle = args[gate[1]];
+        if (!toggle?.toggle) return line;
+        row = row.slice(gate[0].length);
+      }
+      var start = -1, end = row.length, uri = false, policy = false;
+      if (server) {
+        var match = /^(?:ssr?|vmess|vless|trojan|hysteria2|hy2|anytls|any|mierus?|https?|socks5?|ssocks):\/\/[^#\s]+#/i.exec(row);
+        if (match) { start = match[0].length; uri = true; }
+        else if (/^(?:shadowsocks|vmess|vless|trojan|hysteria2|anytls|mieru|http|socks5)\s*=/i.test(row)) {
+          var tag = /,\s*tag\s*=\s*/i.exec(row);
+          if (tag && !row.slice(tag.index+tag[0].length).includes(",")) start = tag.index+tag[0].length;
+        } else if (!gate || !/^(?:ssr?|vmess|vless|trojan|hysteria2|hy2|anytls|any|mierus?|https?|socks5?|ssocks):\/\/\S+/i.test(row)) return line;
+      } else {
+        var rule = /^(?:(?:host|domain)(?:-keyword|-suffix|-wildcard)?|ip-cidr6?|ip6-cidr|geoip|ip-asn|user-agent)\s*,[^,"']+,\s*|^(?:final|match)\s*,\s*/i.exec(row);
+        if (rule) {
+          var slot = /^(\{\{\{[^{}\s]+\}\}\})(?=\s*(?:,|$))/.exec(row.slice(rule[0].length));
+          if (slot) { start = rule[0].length; end = start + slot[1].length; policy = true; }
+        } else if (!gate || !/^(?:(?:host|domain)(?:-keyword|-suffix|-wildcard)?|ip-cidr6?|ip6-cidr|geoip|ip-asn)\s*,/i.test(row)) return line;
+      }
+      var off = false;
+      if (gate) {
+        used.add(gate[1]);
+        if (toggle.error) error ||= toggle.error;
+        off = toggle.value === "false";
+      }
+      if (start >= 0 && row.includes("{{{",start)) {
+        var field = row.slice(start,end), size = 0;
+        var changed = field.replace(/\{\{\{([^{}\s]+)\}\}\}/g, function (token, key) {
+          var arg = args[key];
+          if (!arg || arg.toggle) return token;
+          used.add(key);
+          var value = arg.value;
+          if (arg.error || value.length > 256 || /[,;{}]|node_(?:type|emoji|tag|index)_prefix/i.test(value) ||
+              policy && (!value.trim() || /[#="'\\]|:\/\//.test(value))) {
+            if (!off) error ||= arg.error || "请检查「"+arg.label+"」的填写内容";
+            return token;
+          }
+          if (uri) value = encodeURIComponent(value);
+          size += value.length;
+          budget -= Math.max(0,value.length - token.length);
+          if (size > 4096 || budget < 0) { error ||= "参数展开内容过长"; return token; }
+          return value;
+        });
+        row = row.slice(0,start) + changed + row.slice(end);
+      }
+      if (off) disabled++;
+      else enabled++;
+      return off && !preview ? "" : row;
+    });
+    if (!used.size) return;
+    items = items.filter(it => used.has(it.binding.name));
+    for (var item of items) {
+      var desc = hints.get(item.binding.name);
+      if (desc) item.description = desc;
+    }
+    return {items,output,disabled,error,empty:!preview && disabled && !enabled &&
+      !output.split("\n").some(row => !/^\s*(?:[#;]|\/\/|\[[\w -]+\]\s*$|$)/.test(row))};
+  }
+
   // 992+ 只整理面板副本。原声明仍按作者顺序供正文替换和校验使用。
   function _moduleGroups(items) {
     var switches = [], groups = new Map(), rest = [], sections = [];
@@ -406,10 +661,48 @@
 
   // 993+ 的节点、分流面板只看上一次原文。三个入口独立执行，不调用转换器或运行用户脚本。
   function _sourceSchema(schema) {
+    function addSelectors(data) {
+      var quick = [];
+      if (server) {
+        var order = map => Array.from(map).sort((a,b) => b[1]-a[1]);
+        var regions = order(data.regions).slice(0,64).map(([flag,n]) => {
+          var value = regionCode(flag);
+          return {label:flag+" "+value+" ｜ "+n+" 条",value};
+        });
+        var kinds = order(data.counts).filter(([label]) => !data.hints.has(label))
+          .map(([label,n]) => ({label:label+" ｜ "+n+" 条",value:label.toLowerCase()}));
+        if (regions.length > 1 || /[#&]node-region=[A-Z]{2}(?:&|$)/.test(fragment)) quick.push(selector("node-region","保留地区","按原节点名称中的旗帜或地区简称筛选，和其他筛选同时生效。",regions));
+        if (kinds.length > 1 || /[#&]node-protocol=[a-z0-9-]{1,16}(?:&|$)/.test(fragment)) quick.push(selector("node-protocol","保留协议","按转换后的节点协议筛选，在改名和编号前执行。",kinds));
+      } else {
+        var policies = Array.from(data.originalPolicies);
+        if (policies.length > 1 && !/[#&]policy=/.test(link)) {
+          quick.push(selector("pick-policy","选用已有策略","保存为统一策略 policy。手填的统一策略优先。",policies.map(value => ({label:value,value}))));
+        }
+      }
+      if (quick.length) {
+        var group = schema.sections.find(g => g.title === "⚡️ 快捷选择");
+        if (group) group.items = quick;
+        else schema.sections.push({type:"group",title:"⚡️ 快捷选择",items:quick});
+      }
+    }
+
     var text = resource.content;
-    if (saving || build < 993 || !Number.isFinite(build) || !text || typeof text !== "string" ||
+    var link = String(resource.link || "");
+    var fragment = link.includes("#") ? link.slice(link.indexOf("#")) : "";
+    var server = resourceType === "server";
+    if (server && build >= 993 && (/[#&]del=1(?:&|$)/.test(fragment) ||
+        !/^https?:\/\//i.test(link) && !link.includes("#") && typeof text === "string" && /[#&]del=1(?:&|$)/.test(/^[^\n]*/.exec(text)[0].trim()))) {
+      schema.sections[0].items.push({type:"switch",key:"del",label:"删除重名节点",onValue:"1",offValue:"",
+        description:"用 del=1 按最终名称去重，同名仅保留第一条。"});
+    }
+    if (server && build >= 993 && !saving && /[#&]node-(?:region|protocol)=/.test(fragment)) {
+      // 原文缺失、超限或协议消失后，已有筛选仍可在主页撤销。
+      addSelectors({regions:new Map(),counts:new Map(),hints:new Set()});
+    }
+    if (build < 993 || !Number.isFinite(build) || !text || typeof text !== "string" ||
         (resourceType !== "server" && resourceType !== "filter") || text.length > 1048576) return schema;
     try {
+      if (saving && !/#!arg[ \t]/i.test(text.slice(0,16384))) return schema;
       // App 按 UTF-8 大小限制原文。离线模拟或旧缓存也遵守相同上限。
       if (text.length > 349525 && /[^\x00-\x7f]/.test(text)) {
         var bytes = text.length;
@@ -420,10 +713,19 @@
           if (bytes > 1048576) return schema;
         }
       }
-      var server = resourceType === "server";
+      var own = sourceArguments(text,server,link,true);
+      if (own) {
+        schema.version = 2;
+        schema.sections.unshift({type:"group",title:server ? "🧩 订阅设置" : "🧩 分流设置",items:own.items});
+        Object.defineProperty(schema,"bindings",{value:own.items});
+        Object.defineProperty(schema,"moduleGroupCount",{value:1});
+        text = own.output;
+      }
+      if (saving) return schema;
       var data = _inspectSource(text, server);
+      if (own) { data.disabled = own.disabled; data.preview = null; }
       if (!data.total && !data.header && !data.hints.size) return schema;
-      var hidden = new Set(), link = String(resource.link || "");
+      var hidden = new Set();
       var localParams = !/^https?:\/\//i.test(link) && !link.includes("#") && /^\s*#[ \t]*[a-z][\w-]*=/i.test(text);
       if (data.total && !data.partial && !localParams) {
         if (server) {
@@ -441,6 +743,7 @@
           hidden.delete(key === "tls-verification" ? "cert" : key);
         }
       }
+      addSelectors(data);
       // 仅精简「添加参数」。旧链接、正在编辑的值和保存逻辑始终使用完整定义。
       Object.defineProperty(schema, "sourceInfo", { value: data });
       if (hidden.size) {
@@ -455,8 +758,14 @@
 
   function _inspectSource(text, server) {
     var data = {total:0, counts:new Map(), regions:new Map(), policies:new Map(), info:0, flow:{},
-      plain:true, partial:false, preview:[], header:"", format:"", hints:new Set()};
+      plain:true, partial:false, originalPolicies:new Set(), preview:[], header:"", format:"", otherPolicies:0, hints:new Set()};
     var formats = new Set(), wrapped = false, limit = 30000;
+    var plan = server && flow();
+    // 只有回填时才统计去重。添加页和无关键词的主页不建立逐行索引。
+    var hasKeywords = previewHash !== null && (/(?:^|&)\s*(?:in|out)=/.test(previewHash) ||
+      !previewHash && !/^https?:\/\//i.test(resource.link || "") && /^\s*#\w+=/.test(text));
+    if (!hasKeywords) data.preview = null;
+    var ruleKeys = !server && hasKeywords ? new Set() : null;
     function count(map, key) { map.set(key, (map.get(key) || 0) + 1); }
     function unquote(s) { return s.trim().replace(/^(["'])(.*)\1$/, "$2"); }
     function displayName(raw) {
@@ -482,14 +791,7 @@
       for (var p = 0; p < n; p += 4096) bytes += String.fromCharCode.apply(null,decoded.subarray(p,p+4096));
       return displayName(bytes.replace(/[%\x80-\xff]/g, c => "%" + c.charCodeAt(0).toString(16)));
     }
-    var protocols = {ss:"SS", shadowsocks:"SS", ssr:"SSR", shadowsocksr:"SSR", trojan:"Trojan",
-      vmess:"VMess", vless:"VLESS", hysteria2:"Hy2", hy2:"Hy2", anytls:"AnyTLS", any:"AnyTLS",
-      http:"HTTP", https:"HTTPS", socks:"SOCKS5", socks5:"SOCKS5", ssocks:"SOCKS5", "socks5-tls":"SOCKS5",
-      mieru:"mieru", mierus:"mieru", tuic:"TUIC", hysteria:"Hy1", wg:"WireGuard", wireguard:"WireGuard", tailscale:"Tailscale"};
-    var flags = {"香港":"🇭🇰",HK:"🇭🇰","台湾":"🇹🇼","台灣":"🇹🇼",TW:"🇹🇼","日本":"🇯🇵",JP:"🇯🇵",
-      "韩国":"🇰🇷","韓國":"🇰🇷",KR:"🇰🇷","新加坡":"🇸🇬",SG:"🇸🇬","美国":"🇺🇸","美國":"🇺🇸",US:"🇺🇸",
-      "英国":"🇬🇧","英國":"🇬🇧",UK:"🇬🇧",GB:"🇬🇧","德国":"🇩🇪","德國":"🇩🇪",DE:"🇩🇪","法国":"🇫🇷","法國":"🇫🇷",
-      FR:"🇫🇷","加拿大":"🇨🇦",CA:"🇨🇦","澳大利亚":"🇦🇺","澳洲":"🇦🇺",AU:"🇦🇺","澳门":"🇲🇴","澳門":"🇲🇴",MO:"🇲🇴"};
+    var protocols = protocolNames();
     function node(kind, name, source, plain) {
       var key = typeof kind === "string" ? kind.toLowerCase() : "";
       if (!Object.prototype.hasOwnProperty.call(protocols,key)) { data.partial = true; return; }
@@ -505,20 +807,16 @@
       if (typeof name !== "string" || !name || name.length > 512) { data.preview = null; return; }
       if (data.preview) data.preview.push(name);
       var tag = name.trim().replace(/^[^\p{L}\p{N}]+/u, "");
-      if (/^(?:剩[余餘]流量|流量剩[余餘]|已用流量|[总總]流量|到期|套餐到期|订阅到期|訂閱到期|有效期至|重置|距[离離]下次重置|expires?\b|remaining traffic|(?:官网|官網|电报群|TG群|Telegram)\s*[:：|])/i.test(tag)) {
+      if (/流量|剩[余餘]|[到过過]期|有效期|traffic|bandwidth|data|expir/i.test(tag) && plan.read(name) ||
+          /^(?:剩[余餘]流量|流量剩[余餘]|已用流量|[总總]流量|到期|套餐到期|订阅到期|訂閱到期|有效期至|重置|距[离離]下次重置|expires?\b|remaining traffic|(?:官网|官網|电报群|TG群|Telegram)\s*[:：|])/i.test(tag)) {
         data.info++;
-        var capacity = /(?:剩[余餘]流量|流量剩[余餘]|remaining traffic)\s*[:：]?\s*(\d+(?:\.\d+)?\s*(?:[KMGT]i?)?B)\b/i.exec(tag);
-        var date = /(?:到期(?:时间|時間|日期)?|有效期至|expires?(?: on)?)\s*[:：]?\s*(\d{4}[-/.]\d{1,2}[-/.]\d{1,2})/i.exec(tag);
-        for (var [field, hit] of [["remaining",capacity],["expiry",date]]) {
-          if (hit) data.flow[field] = data.flow[field] === undefined || data.flow[field] === hit[1] ? hit[1] : null;
-        }
         return;
       }
-      var flag = /[\u{1f1e6}-\u{1f1ff}]{2}/u.exec(name);
-      var region = /^(香港|台湾|台灣|日本|韩国|韓國|新加坡|美国|美國|英国|英國|德国|德國|法国|法國|加拿大|澳大利亚|澳洲|澳门|澳門|HK|TW|JP|SG|KR|US|UK|GB|DE|FR|CA|AU|MO)(?![a-z])/i.exec(tag);
-      if (flag || region) count(data.regions,flag ? flag[0] : flags[region[1].toUpperCase()]);
+      var flag = regionFlag(name);
+      if (flag) count(data.regions,flag);
     }
     function nodeLine(line) {
+      if (hasKeywords && /[?&](?:type|network|transport)=(?:grpc|h2|httpupgrade|xhttp|splithttp|kcp|quic)(?:[&#]|$)/i.test(line)) data.uncertain = true;
       var uri = /^([\w-]+):\/\/(\S.*)$/.exec(line);
       if (uri) {
         var kind = uri[1].toLowerCase(), body = uri[2], pos = body.indexOf("#");
@@ -530,7 +828,11 @@
           var profile = /[?&]profile=([^&]+)/.exec(body);
           if (profile) name = displayName(profile[1]);
         } else if (kind === "vmess" && !name) {
-          try { name = JSON.parse(decode(body.split("?",1)[0])).ps; } catch (e) {}
+          try {
+            var record = JSON.parse(decode(body.split("?",1)[0]));
+            name = record.ps;
+            if (/^(?:grpc|h2|kcp|quic|httpupgrade|xhttp)$/i.test(record.net)) data.uncertain = true;
+          } catch (e) {}
         } else if (kind === "ssr" && !name) {
           var remark = /[?&]remarks=([^&]+)/.exec(decode(body));
           if (remark) name = decode(remark[1]);
@@ -556,9 +858,10 @@
         if (typeof policy !== "string" || policy.length > 40 || /[=:@/?#%\\\x00-\x1f]|[a-z0-9_-]{28,}|tskey-|token|password|bearer/i.test(policy)) {
           policy = "自定义";
         }
+        if (data.originalPolicies.size < 12 && policy !== "自定义" && !/[,{}$&\x7f]|^reject-(?:drop|tinygif)$/i.test(policy)) data.originalPolicies.add(policy);
         if (/^(?:direct|reject|proxy|reject-drop|reject-tinygif)$/i.test(policy)) policy = policy.toUpperCase();
         if (data.policies.size < 12 || data.policies.has(policy)) count(data.policies,policy);
-        else data.many = true;
+        else data.otherPolicies++;
       }
       if (!match || match.length > 512) data.preview = null;
       if (data.preview) data.preview.push(match);
@@ -567,6 +870,12 @@
       if (row.length > 8192) { data.partial = true; return; }
       var s = unquote(row.replace(/^\{#.*?#\}\s*/, "").replace(/^-\s+/,"").replace(/\s+#.*$/,""));
       if (!s) return;
+      if (ruleKeys && data.preview) {
+        if (ruleKeys.has(row)) {
+          if (!data.duplicates) data.duplicates = new Set();
+          data.duplicates.add(data.total);
+        } else ruleKeys.add(row);
+      }
       var comma = s.indexOf(",");
       if (comma < 0) {
         if (/^(?:\d{1,3}\.){3}\d{1,3}(?:\/\d+)?$|^[a-f0-9]*:[a-f0-9:]+(?:\/\d+)?$/i.test(s)) rule("IP","",s);
@@ -603,15 +912,24 @@
       if (!obj || typeof obj !== "object") return false;
       if (server) {
         var list = Array.isArray(obj) ? obj : obj.proxies || obj.servers || obj.outbounds;
+        if (!Array.isArray(obj)) for (var k of Object.keys(obj)) metadata(k,obj[k]);
         if (!list && obj.ps && obj.add) list = [obj];
+        if (obj["proxy-providers"] && typeof obj["proxy-providers"] === "object") {
+          list = Array.isArray(list) ? list.slice() : [];
+          for (var provider of Object.values(obj["proxy-providers"])) {
+            if (provider?.type === "inline" && Array.isArray(provider.payload)) {
+              for (var item of provider.payload) list.push(item);
+            } else data.partial = true;
+          }
+        }
         if (!Array.isArray(list)) return false;
-        if (obj["proxy-providers"]) data.partial = true;
         for (var entry of list) {
           if (typeof entry === "string") { nodeLine(entry); continue; }
           if (!entry || typeof entry !== "object") { data.partial = true; continue; }
           var kind = entry.type || entry.protocol || (entry.add && entry.id ? "vmess" : entry.method ? "ss" : "");
           if (obj.outbounds && /^(direct|freedom|reject|block|blackhole|dns|selector|urltest)$/i.test(kind)) continue;
-          node(kind,entry.name || entry.ps || entry.remarks || entry.tag, obj.proxies ? "Clash / Stash" :
+          if (/(?:grpc|xhttp|quic|kcp|httpupgrade)/i.test(entry.network || entry.streamSettings?.network || "")) data.uncertain = true;
+          node(kind,entry.name || entry.ps || entry.remarks || entry.tag, obj.proxies || obj["proxy-providers"] ? "Clash / Stash" :
             entry.ps && entry.add ? "VMess JSON" : obj.servers && entry.method ? "SIP008" : "JSON", false);
         }
       } else {
@@ -647,7 +965,53 @@
       }
       node(item.type,item.name,"Clash / Stash",false);
     }
+    // 把明确声明为 inline 的 payload 交给同一个列表扫描器。忽略远程 URL 和嵌套选项。
     function yamlNodes(lines) {
+      if (!/^proxy-providers\s*:/im.test(text) && !/^(?:title|name|description|updated|author|homepage|version):/im.test(text)) return yamlList(lines);
+      var inside = false, level = 0, prop = 0, inline = false, payload = [], collecting = false;
+      function finishProvider() {
+        if (inline && payload.length) yamlList(payload);
+        else if (level) data.partial = true;
+        payload = []; prop = 0; inline = collecting = false;
+      }
+      for (var line of lines) {
+        if (!line || /^\s*#/.test(line)) continue;
+        if (/^\S/.test(line)) {
+          if (inside) finishProvider();
+          level = 0;
+          inside = /^proxy-providers\s*:/i.test(line);
+          var meta = /^([a-z][\w-]*):\s*(.+)$/i.exec(line);
+          if (meta && meta[2].length < 512) metadata(meta[1],unquote(meta[2]));
+          continue;
+        }
+        if (!inside) continue;
+        var depth = line.search(/\S/);
+        if (depth < 0) continue;
+        if (!level || depth <= level) {
+          if (level) finishProvider();
+          level = depth;
+          var compact = /^\s*[^:]+:\s*\{(.+)\}\s*(?:#.*)?$/.exec(line);
+          if (compact) for (var field of fields(compact[1])) {
+            if (/^["']?type["']?\s*:\s*["']?inline["']?$/i.test(field)) inline = true;
+            var list = /^["']?payload["']?\s*:\s*(\[.*\])$/i.exec(field);
+            if (list) payload.push("proxies: " + list[1]);
+          }
+          continue;
+        }
+        if (!prop) prop = depth;
+        if (collecting && (depth > prop || depth === prop && /^\s*-/.test(line))) { payload.push(line); continue; }
+        if (depth !== prop) continue;
+        collecting = false;
+        if (/^\s*type:\s*["']?inline["']?\s*(?:#.*)?$/i.test(line)) inline = true;
+        if (/^\s*payload\s*:/i.test(line)) {
+          payload.push(line.trimStart().replace(/^payload/i,"proxies"));
+          collecting = true;
+        }
+      }
+      if (inside) finishProvider();
+      yamlList(lines);
+    }
+    function yamlList(lines) {
       var open = false, indent, current, propertyIndent;
       function flush() {
         if (current) node(current.type,current.name,"Clash / Stash",false);
@@ -655,10 +1019,10 @@
       }
       for (var line of lines) {
         if (!line.trim() || /^\s*#/.test(line)) continue;
-        if (/^proxy-providers\s*:/i.test(line)) data.partial = true;
         if (/^proxies\s*:/i.test(line)) {
           flush();
           var inline = /^proxies\s*:\s*\[(.*)\]\s*(?:#.*)?$/i.exec(line);
+          indent = undefined;
           open = !inline;
           if (inline) {
             for (var record of fields(inline[1])) if (record) yamlProxy(record);
@@ -666,6 +1030,7 @@
           continue;
         }
         if (!open) continue;
+        if (hasKeywords && /\bnetwork\s*:\s*["']?(?:grpc|h2|httpupgrade|xhttp|kcp|quic)\b/i.test(line)) data.uncertain = true;
         if (/^[^\s-]/.test(line)) { flush(); open = false; continue; }
         var start = /^(\s*)-\s+/.exec(line);
         if (start && (indent == null || start[1].length <= indent)) {
@@ -700,14 +1065,26 @@
       if (head && !/^(?:#|;|\/\/)/.test(head)) break;
       first = end < 0 ? text.length : end + 1;
     }
-    if (!server && first <= 16384) data.header = text.slice(0,first);
+    if (first <= 16384) data.header = text.slice(0,first);
     text = text.slice(first).trim();
+    if (server && first && text.length >= 12 && !/[.:,#]/.test(text)) {
+      var decoded = decode(text);
+      if (decoded) { text = decoded.trim(); wrapped = true; }
+    }
     if (/^(?:\{(?!#)|\[\s*["{\]])/.test(text)) {
       try { if (jsonSource(JSON.parse(text))) return finish(); } catch (e) { data.partial = true; }
     }
     var lines = text.split(/\r?\n/,limit + 1);
     if (lines.length > limit) { lines.pop(); data.limited = limit; data.partial = true; }
-    if (server && /^proxies\s*:/im.test(text)) yamlNodes(lines);
+    if (!server && !data.limited && /^(?:0\.0\.0\.0|127\.0\.0\.1|::)[ \t]/m.test(text)) {
+      var hosts = HostsBlockRows(text);
+      if (hosts) {
+        for (var row of hosts) ruleLine(row);
+        data.format = "Hosts";
+        return finish();
+      }
+    }
+    if (server && /^(?:proxies|proxy-providers)\s*:/im.test(text)) yamlNodes(lines);
     else {
       var area = "", yaml = !server && /^(?:payload|rules):/mi.test(text);
       if (yaml) data.format = "Clash / Stash";
@@ -737,14 +1114,33 @@
     }
     return finish();
     function finish() {
-      var format = data.format || (formats.size === 1 ? formats.values().next().value :
-        server ? "混合订阅" : formats.size ? "规则列表" :
-        data.counts.size > 1 ? "域名与 IP" : data.counts.has("IP") ? "IP 列表" : "域名列表");
-      data.format = (wrapped ? "Base64 · " : "") + format;
+      var values = plan && plan.result();
+      if (values) {
+        var left = values.remaining;
+        if (left === undefined && values.used !== undefined && values.total !== undefined) left = values.total - values.used;
+        if (left !== undefined) {
+          var unit = 0;
+          while (left >= 1024 && unit < 4) { left /= 1024; unit++; }
+          data.flow.remaining = Number(left.toFixed(2)) + ["B","KB","MB","GB","TB"][unit];
+        }
+        data.flow.expiry = values.day;
+      }
+      var format = data.format || (formats.size === 1 ? formats.values().next().value : "");
+      if (format === "规则列表" || format === "代理配置" || format === "URI") format = "";
+      data.format = [wrapped && "Base64", format].filter(Boolean).join(" / ");
       return data;
     }
   }
 
+  function selector(key,label,description,options) {
+    var current = String(resource.link || "").split("#").slice(1).join("#").split("&").find(p => p.startsWith(key+"="));
+    if (current && key.startsWith("node-")) {
+      var value = current.slice(key.length+1);
+      if (value && /^[a-z0-9-]{1,16}$/i.test(value) && !options.some(o => o.value === value))
+        options.push({label:value+"（当前未识别）",value});
+    }
+    return {type:"select",key,label,description,value:"",options:[{label:key.startsWith("node-")?"全部":"不更改",value:""}].concat(options)};
+  }
   function _overrideOptions() {
     return [
       { label: "沿用来源", value: "" },
@@ -931,7 +1327,7 @@
               description: "用 info 显示有效流量数据，可并入解析通知。",
               onValue: "1", offValue: "" },
             { type: "text", key: "flow", label: "手填流量",
-              description: "无流量响应头时自动读取信息节点。flow 可填到期日或 到期日:总量:已用量（GB）。",
+              description: "无流量响应头时，自动从订阅提示中读取流量和到期日。flow 可填到期日或 到期日:总量:已用量（GB）。",
               placeholder: "2027-06-30:1000:54" }
           ]) },
         { type: "group", title: "⚙️ 高级设置",
@@ -1038,10 +1434,28 @@
       placeholder: "https://cdn.example.com/module/" });
   }
   sections.push({ type: "group", title: "⚙️ 高级设置", items: conversion.concat(_userAgentItems()) });
+  // 快捷选择只生成已有的 inhn 参数。排除项、变量及含凭据的地址不进入选项。
+  if (!saving && resourceType === "rewrite" && build >= 993 && typeof resource.content === "string" && !/[#&]inhn=/.test(resource.link || "")) {
+    var hosts = new Set(), sample = resource.content.slice(0,65537);
+    for (var row of sample.split("\n").slice(0,sample.length > 65536 ? -1 : undefined)) {
+      var declared = /^\s*hostname\s*=\s*(?:%[a-z]+%\s*)?(.+)$/i.exec(row);
+      if (!declared || declared[1].length > 8192) continue;
+      for (var text of declared[1].split(",")) {
+        var host = text.trim().replace(/:\d+$/,"");
+        if (/^(?!-)[a-z0-9_.*?-]{1,128}\.[a-z0-9_-]+$/i.test(host) && !/[a-z0-9_-]{28,}/i.test(host)) hosts.add(host);
+        if (hosts.size >= 32) break;
+      }
+      if (hosts.size >= 32) break;
+    }
+    if (hosts.size > 1) sections.push({type:"group",title:"⚡️ 快捷选择",items:[
+      selector("pick-host","选用主机名","保存为保留主机名 inhn，按关键词匹配。手填主机名优先。",Array.from(hosts,value => ({label:value,value})))
+    ]});
+  }
   if (resourceType === "rewrite" && typeof resource.content === "string" && resource.content &&
       (resource.content.includes("#!") || resource.content.includes("[") && /\[\s*argument\s*\]/i.test(resource.content) ||
        resource.content.includes("arguments:") || resource.content.includes("arguments-version:"))) {
-    var items = _moduleItems(resource.content);
+    var argInfo = new Map();
+    var items = _moduleItems(resource.content, argInfo);
     if (items.length) {
       // 只隐藏所有引用都能确定与本次转换无关的参数。未知或混合用途保留。
       var unused = Object.create(null), active = Object.create(null);
@@ -1072,6 +1486,13 @@
       });
       var moduleGroups = grouped ? _moduleGroups(editable) :
         editable.length ? [{ type: "group", title: "🧩 模块设置", items: editable }] : [];
+      // 分组和控件类型确定后再附加说明，避免说明文字影响 0/1 选项的显示方式。
+      if (argInfo.size) {
+        for (var group of moduleGroups) for (var control of group.items) {
+          var binding = control.binding;
+          if (binding.source === "qx" && argInfo.has(binding.name)) control.description = argInfo.get(binding.name);
+        }
+      }
       var schema = { version: 2, sections: moduleGroups.concat(sections) };
       Object.defineProperty(schema, "bindings", { value: items });
       Object.defineProperty(schema, "moduleGroupCount", { value: moduleGroups.length });
@@ -1085,13 +1506,35 @@
 $parser.hashToUI = function (hash) {
   hash = hash || "";
 
-  var schema = $parser.hashSchema();
+  var schema = arguments[1] || $parser.hashSchema("preview",hash);
   var definitions = schema.fullSections || schema.sections;
   var allItems = Object.create(null);
   definitions.forEach(function (g) {
     g.items.forEach(function (it) { allItems[it.key] = it; });
   });
 
+  // 本地首行只回填能安全迁移的普通字段。不可把文件正文中的脚本、凭据或未知项提升为路径参数。
+  var local = typeof $resource === "object" && $resource;
+  var inherited = false, omitted = false;
+  if (!hash && local && local.link && !/^(?:https?):\/\//i.test(local.link) && !local.link.includes("#") &&
+      typeof local.content === "string" && local.content && typeof $environment === "object" && $environment &&
+      Number(String($environment.version || "").split("build")[1]) >= (local.type === "rewrite" ? 991 : 993)) {
+    var first = /^[^\n]*/.exec(local.content)[0].trim();
+    if (/^#[ \t]*[a-z][\w-]*=/i.test(first)) {
+      inherited = true;
+      hash = first.slice(1).split("&").filter(function (part) {
+        var eq = part.indexOf("="), key = part.slice(0,eq).trim();
+        if (eq > 0 && allItems[key] && /^(?:in|out|inhn|outhn|regex|regout|policy|pset|hide|del|ntf|cnt|info|emoji|sort|type|dst)$/.test(key)) {
+          try {
+            var value = decodeURIComponent(part.slice(eq + 1));
+            if (value.length <= 512 && !/[\x00-\x1f\x7f\u2028\u2029]|:\/\/|(?:token|secret|password|auth|key)\s*[:=]|[a-z0-9_-]{28,}/i.test(value)) return true;
+          } catch (e) {}
+        }
+        if (part) omitted = true;
+        return false;
+      }).join("&");
+    }
+  }
   var pairs = hash.split("&");
   var values = Object.create(null);
   var unknown = [];
@@ -1103,6 +1546,7 @@
     if (!p) return;
     var eq = p.indexOf("=");
     var k = eq < 1 ? "" : p.substring(0, eq).trim();
+    if (k === "pick-policy" || k === "pick-host") { unknown.push(p); return; }
     if (k.startsWith("arg.") && !allItems[k]) {
       try { k = "arg." + encodeURIComponent(decodeURIComponent(k.slice(4))); } catch (err) {}
     }
@@ -1157,6 +1601,9 @@
     }
   });
 
+  if (inherited && unknown.length) { omitted = true; unknown.length = 0; }
+  if (arguments[1]) return inherited ? values : null;
+
   // 单选项携带对应的 UA 参数，保留旧链接中预设与自定义值的组合。
   if (values.UA !== undefined) {
     var defaultUA = values.UA === "0" &&
@@ -1257,8 +1704,10 @@
           description: [identity].concat(tips).filter(Boolean).join("\n")});
       }
     }
+    if (inherited) info.push({type:"info", label:"文件首行参数", description: omitted ?
+      "修改后以路径参数为准。首行中未显示的选项不会复制到路径。" : "修改后，以上设置随路径保存，优先于文件首行。"});
     if (info.length) {
-      var title = rewrite ? "📦 模块信息" : build < 993 ? "📋 设置说明" :
+      var title = rewrite ? "📦 模块概览" : build < 993 ? "📋 设置说明" :
         server ? "📦 订阅概览" : "📦 规则集概览";
       sections.splice(moduleGroups, 0, { type: "group", title: title, items: info });
       panelVersion = 2;
@@ -1284,6 +1733,25 @@
         /\/(?:sub|subscribe|subscription|token|auth|private|secret|password)(?:\/|$)|\/[a-z0-9_-]{28,}|\/\.{1,2}(?:\/|$)|\.$/i.test(page)) return "";
     return page;
   }
+  function stat(label, count, unit) {
+    return count ? label + " " + count + " " + (unit || "条") : "";
+  }
+  // 普通统计短项每行最多三项。地区分布交给系统换行。
+  function statLines(parts) {
+    var items = parts.filter(Boolean), lines = [];
+    for (var start = 0; start < items.length;) {
+      var end = start, width = 0;
+      while (end < items.length && end - start < 3) {
+        var size = items[end].replace(/[\u{1f1e6}-\u{1f1ff}]{2}/gu, "xxx").replace(/[^\x00-\x7f]/g, "xx").length;
+        if (end > start && width + 4 + size > 40) break;
+        width += size + (end > start ? 4 : 0);
+        end++;
+      }
+      lines.push(items.slice(start, end).join(" ｜ "));
+      start = end;
+    }
+    return lines.join("\n");
+  }
   function sourceInfo(data) {
     var rows = [];
     function add(label, value, description) {
@@ -1292,10 +1760,15 @@
       if (description) item.description = description;
       rows.push(item);
     }
-    function distribution(map, max) {
-      var parts = Array.from(map).sort((a,b) => b[1] - a[1]);
-      return parts.slice(0,max).map(pair => pair[0] + " " + pair[1]).join(" · ") +
-        (parts.length > max ? " 等" : "");
+    function sortedCounts(map) {
+      return Array.from(map).sort((a,b) => b[1] - a[1]);
+    }
+    function distribution(map, unsupported) {
+      return sortedCounts(map).map(([label, n]) => stat(label, n) + (unsupported?.has(label) ? " ❌" : ""));
+    }
+    function regionText(map) {
+      // 国旗、数量和分隔线用窄不换行空格连接，允许在分隔线后换行。
+      return sortedCounts(map).map(([flag,n]) => flag + "\u202f" + n + "\u202f条").join("\u202f|\u2009");
     }
     if (data.header) {
       var meta = Object.create(null);
@@ -1327,37 +1800,47 @@
     }
     if (!data.total && !data.hints.size) return rows;
     var notes = [];
-    if (data.total) notes.push(distribution(data.counts,7));
+    if (data.total) {
+      notes.push(statLines(distribution(data.counts, server ? data.hints : null)));
+    }
+    if (data.disabled) notes.push("按上次保存的开关停用 " + data.disabled + " 条。");
     if (data.limited) notes.push("仅统计前 " + data.limited + " 行可识别的条目。");
-    else if (data.partial) notes.push("仅列出可识别的原文条目。");
-    if (data.hints.size) notes.push((server ? "需单独处理 " : "含特殊规则 ") + Array.from(data.hints).join("、"));
-    if (data.info) notes.push("其中 " + data.info + " 条名称含订阅信息。");
-    if (data.total) add(server ? "原始节点" : "原始规则", (data.partial ? "已识别 " : "") + data.total + " 条",
-      [data.format].concat(notes).join("\n"));
-    else if (notes.length) add("原文概览","",notes.join("\n"));
+    else if (data.partial && !(server && data.hints.size)) notes.push("仅统计已识别的条目。");
+    if (!server && data.hints.size) notes.push("含特殊规则 " + Array.from(data.hints).join("、"));
+    if (server && data.hints.has("Tailscale")) notes.push("Tailscale 请在 VPN 设置中启用。");
+    if (data.total) {
+      var total = (data.partial ? "已识别 " : "") + data.total + " 条";
+      if (server && data.info) total += "（含 " + data.info + " 条订阅提示）";
+      add(server ? "原始节点" : "原始规则", total, notes.join("\n"));
+    } else if (notes.length) add("识别说明","",notes.join("\n"));
     if (server) {
-      if (data.regions.size) add("名称中的地区","",distribution(data.regions,6));
+      if (data.regions.size) add("地区分布","",regionText(data.regions));
       var flow = data.flow;
-      if (flow.remaining || flow.expiry) add("节点标注","",
-        [flow.remaining && "剩余 " + flow.remaining, flow.expiry && "到期 " + flow.expiry].filter(Boolean).join(" · "));
+      if (flow.remaining || flow.expiry) add("套餐信息","订阅原文",
+        statLines([flow.remaining && "🛜 " + flow.remaining, flow.expiry && "⌛️ " + flow.expiry]));
       if (allItems.UA) {
         var opt = allItems.UA.options.find(o => o.value === (values.UA || ""));
         var ua = opt ? opt.label : values.UA === "UA=0" ? "仅 Quantumult X" : "自定义";
-        add("UA 设置", ua, data.info === data.total && data.total ? "原文仅识别到信息类名称，可核对订阅或尝试切换 UA。" : "");
+        add("UA 设置", ua, data.info === data.total && data.total ? "仅识别到订阅提示，请检查订阅或尝试切换 UA。" : "");
       }
     } else if (data.policies.size) {
-      var policy = distribution(data.policies,5) + (data.many ? " …" : "");
+      var policy = statLines(distribution(data.policies).concat(stat("其他策略", data.otherPolicies)));
       if (values.policy) {
-        var same = !data.many && data.policies.size === 1 && !data.policies.has("自定义") &&
+        var same = !data.otherPolicies && data.policies.size === 1 && !data.policies.has("自定义") &&
           data.policies.has(values.policy.trim());
         policy += same ? "\n统一策略与原策略一致。" : "\n已设置统一策略，将覆盖原策略。";
       }
       if (values.pset) policy += "\n另有策略映射，按匹配结果调整。";
-      add("原始策略","",policy);
+      add("策略分布","",policy);
     }
+    if (data.total && data.format) add("资源格式", data.format);
     // 原文里能复现的关键词筛选才预估。正则作用于转换后的整行，面板不执行正则或脚本。
     var include = values.in || [], exclude = values.out || [];
     var combined = include.concat(exclude);
+    if (values["node-region"] || values["node-protocol"]) {
+      add("筛选说明","","地区和协议按转换后的节点筛选，保存后查看实际结果。");
+      return rows;
+    }
     if (!combined.length && !values.regex && !values.regout) return rows;
     var exact = data.total && data.preview && !data.partial && !data.hints.size &&
       !values.regex && !values.regout && !values.relay && !values.replace &&
@@ -1367,7 +1850,7 @@
     if (!server && exact) {
       var other = "domain,domain-suffix,domain-keyword,domain-wildcard,host,host-suffix,host-keyword,host-wildcard,ip-cidr6,ip6-cidr,geoip,ip-asn,no-resolve,Shawn,DIRECT," +
         Array.from(data.policies.keys()).join(",") + "," + (values.policy || "");
-      if (data.many || data.policies.has("自定义") || combined.some(t => /[,\s+*?]/.test(t) || other.toUpperCase().includes(t.toUpperCase()))) exact = false;
+      if (data.otherPolicies || data.policies.has("自定义") || combined.some(t => /[,\s+*?]/.test(t) || other.toUpperCase().includes(t.toUpperCase()))) exact = false;
     }
     if (!exact) {
       add("筛选说明","","当前条件需结合转换结果，未估算保留数量。");
@@ -1379,12 +1862,24 @@
       return s => groups.some(g => g.every(word => s.includes(word)));
     }
     var keep = keywords(include), drop = keywords(exclude), filtered = 0;
-    for (var raw of data.preview) {
-      var match = server ? raw.toUpperCase() : raw;
+    var deleteDuplicates = server && (values.del === true || /(?:^|&)\s*del=1(?:&|$)/.test(hash));
+    var dedup = deleteDuplicates && !/(?:^|&)(?:emoji|rename|rrname|cap|ptn|npt|suffix)=/.test(hash);
+    var names = dedup && new Set(), repeated = 0;
+    var uncertain = data.uncertain || deleteDuplicates && !dedup;
+    for (var i = 0; i < data.preview.length; i++) {
+      var raw = data.preview[i], match = server ? raw.toUpperCase() : raw;
       if ((include.length && !keep(match)) || (exclude.length && drop(match))) filtered++;
+      else if (!uncertain) {
+        if (names) {
+          var key = raw.trim();
+          if (names.has(key)) repeated++;
+          else names.add(key);
+        } else if (data.duplicates?.has(i)) repeated++;
+      }
     }
-    add(server ? "预计保留" : "预计启用", (data.total - filtered) + " 条",
-      "按上次原文和已保存的关键词筛除 " + filtered + " 条。保存并重新打开后更新。");
+    var detail = [stat("关键词筛除",filtered),stat("重复",repeated)].filter(Boolean).join(" ｜ ");
+    add(uncertain ? "关键词命中" : server ? "预计保留" : "预计启用", (data.total - filtered - repeated) + " 条",
+      (detail ? detail + "。" : "") + (uncertain ? "仅按原文统计，实际导入以转换结果为准。" : "按上次原文预估，保存后重开面板更新。"));
     return rows;
   }
 
@@ -1441,25 +1936,29 @@
       }
     }
     var relative = !!allItems["script-base"];
-    if (!info.length && !notes.length && !controls && !relative && !schema.bindings &&
+    if (build < 993 && !info.length && !notes.length && !controls && !relative && !schema.bindings &&
         !/\b(?:echo-response|RULE-SET)\b/i.test(header)) return;
 
     // 统计作者原文，不运行转换器、不读取脚本。大文件只扫描完整的前段行。
     var limit = 65536, partial = content.length > limit;
     var sample = partial ? content.slice(0, Math.max(0, content.lastIndexOf("\n", limit))) : content;
     var urls = 0, scripts = 0, filters = 0, mitm = 0, disabled = 0, transparent = 0, rulesets = 0;
-    var bodies = false, rejects = false, echo = false, section = "", yaml = "", block = false;
+    var echo = false, section = "", yaml = "", block = false;
     var domains = [], seen = Object.create(null);
     var format = stash ? "Stash" : "";
     var source = schema.bindings?.[0]?.binding.source;
     if (source) format = {qx:"Quantumult X", surge:"Surge", loon:"Loon", stash:"Stash"}[source];
-    if (!format && /\.(lpx|plugin)(?:[?#]|$)/i.test(resource.link)) format = "Loon";
+    if (values.type === "loon" || values.type === "module") format = values.type === "loon" ? "Loon" : "Surge";
+    if (!format && (/\.(lpx|plugin)$/i.test(String(resource.link || "").split(/[?#]/,1)[0]) ||
+        /^[ \t]*#!(?:raw-url|plugin-url)\s*=\s*https?:\/\/[^\s?#]+\.(?:lpx|plugin)(?:[?#]|\s|$)/im.test(header))) format = "Loon";
     if (!format && /\.sgmodule(?:[?#]|$)/i.test(resource.link)) format = "Surge";
     for (var raw of sample.split("\n")) {
       var row = raw.trim();
       // 常见原生拦截及跳转行无需再检查插件段落、脚本和主机名语法。
-      var simple = !block && row[0] === "^" && /^\S+\s+url\s+(reject(?:-[\w-]+)?|30[27])(?:\s|$)/i.exec(row);
-      if (simple) { urls++; if (simple[1].length > 3) rejects = true; continue; }
+      if (!block && row[0] === "^" && /^\S+\s+url\s+(?:reject(?:-[\w-]+)?|30[27])(?:\s|$)/i.test(row)) {
+        urls++;
+        continue;
+      }
       if (!row || /^(#|;|\/\/)/.test(row)) continue;
       if (block || row.startsWith("/*")) { block = !row.includes("*/"); continue; }
       if (row[0] === "[") { section = row.toLowerCase(); continue; }
@@ -1491,8 +1990,6 @@
         if (/^\S+\s+\S+\s+header(?:\s+(?:#|;|\/\/).*)?$/i.test(row)) transparent++;
       } else continue;
       if (!format && /^(?:request|response)\s+if\s+/i.test(row)) format = "Loon";
-      if (/\breject(?:\b|_)/i.test(row)) rejects = true;
-      if (section === "[body rewrite]" || yaml === "body-rewrite" || /(?:-body\b|\bjson\.|requires[-_]body\s*=\s*true)/i.test(row)) bodies = true;
       // 完整写法的第一个 echo-response 后面是响应头，第二个后面才是正文位置。
       var echoRef = /\surl(?:-and-header)?\s+echo-response\s+(?:\S.*?\s+echo-response(?:\s+|$))?(.*)$/i.exec(row);
       if (echoRef) {
@@ -1504,23 +2001,26 @@
       var url = /https?:\/\/[^\s"',)]+/i.exec(text), domain = url && host(url[0]);
       if (domain && !seen[domain] && domains.length < 3) { seen[domain] = true; domains.push(domain); }
     }
-    var stats = [];
-    if (urls) stats.push("重写 " + urls);
-    if (scripts) stats.push("脚本 " + scripts);
-    if (mitm) stats.push("MITM 主机 " + mitm);
-    if (filters) stats.push("分流 " + filters);
-    if (disabled) stats.push("原文禁用 " + disabled);
-    if (stats.length) notes.unshift(stats.join(" · "));
-    var features = [rejects && "请求拦截", bodies && "正文处理", moduleCount && moduleCount + " 项模块参数"].filter(Boolean);
-    if (features.length) notes.push(features.join(" · "));
+    var stats = statLines([stat("重写", urls), stat("脚本", scripts, "项"), stat("分流", filters),
+      stat("主机", mitm, "个"), stat("参数", moduleCount, "项"), stat("禁用", disabled)]);
+    if (stats) notes.unshift(stats);
     if (domains.length) notes.push("脚本来源 " + domains.join("、"));
-    if (transparent) notes.push(transparent + " 条透明 URL 改写无法等价转换，已略过。");
+    if (transparent) notes.push("透明 URL 改写 " + transparent + " 条无法等价转换，已略过。");
     if (echo) notes.push("请确认 echo-response 引用的本地响应文件已就位。");
-    if (rulesets) notes.push("含 " + rulesets + " 条规则集引用，请核对是否已单独添加。");
+    if (rulesets) notes.push("规则集引用 " + rulesets + " 条，请核对是否已单独添加。");
     if (relative && !values["script-base"]) notes.push("相对脚本地址可能受重定向影响。保存后可刷新资源或指定脚本目录。");
-    if (partial) notes.push("仅统计原文前段，不代表导入数量。");
-    if (notes.length && (partial || urls !== 1 || moduleCount || scripts || mitm || filters || transparent || echo || rulesets || relative || (meta.homepage && !links.homepage) || meta.category || meta.requirement || (meta.support && !links.support))) {
-      info.push({type: "info", label: partial ? "原文概览（节选）" : "原文概览", value: format || "重写资源", description: notes.join("\n")});
+    if (partial) notes.push("仅统计文件开头的规则，实际导入数量可能不同。");
+    if (build >= 993 && !values.type && !format && /^\[url rewrite\]\s*$/im.test(header) &&
+        /^\S+\s+reject(?:-200|-img|-dict|-array)?\s*$/im.test(header) && !/\.(?:sgmodule|module|snippet)(?:[?#]|$)/i.test(resource.link)) {
+      notes.push("若原文件为 Loon 插件，可在「来源格式」选定，避免仅改参数时丢失匹配方式。");
+    }
+    if (notes.length && (build >= 993 || partial || urls !== 1 || moduleCount || scripts || mitm || filters || transparent || echo || rulesets || relative || (meta.homepage && !links.homepage) || meta.category || meta.requirement || (meta.support && !links.support))) {
+      // 主机、参数不属于规则，禁用项已包含在各类规则中。
+      var total = urls + scripts + filters;
+      var summary = {type: "info", label: total ? "原始规则" : "模块说明", description: notes.join("\n")};
+      if (total) summary.value = (partial ? "已识别 " : "") + total + " 条";
+      info.push(summary);
+      if (format) info.push({type: "info", label: "资源格式", value: format});
     }
   }
 
@@ -1540,6 +2040,13 @@
     g.items.forEach(function (it) { allItems[it.key] = it; });
   });
 
+  // 未修改时不把首行固化进路径。用户主动清空最后一项时，保留显式的空覆盖。
+  var localValues = typeof $resource === "object" && $resource && $resource.link &&
+    !/^(?:https?):\/\//i.test($resource.link) && !$resource.link.includes("#") && $resource.content ?
+    $parser.hashToUI("", schema) : null;
+  if (localValues && !values.__unknown &&
+      Object.keys(localValues).every(k => JSON.stringify(localValues[k]) === JSON.stringify(values[k])) &&
+      Object.keys(values).every(k => k === "__unknown" || k in localValues || k.startsWith("arg.") && allItems[k]?.value === values[k])) return "";
   var parts = [];
   var decodedTextKeys = ["script-base", "checkurl", "regex", "regout", "policy", "relay", "user-agent"];
 
@@ -1556,6 +2063,11 @@
     if (k === "__unknown") return;
     var v = values[k];
     if (v == null) return;
+    if (k === "pick-policy" || k === "pick-host") {
+      var target = k === "pick-policy" ? "policy" : "inhn";
+      if (v && allItems[target] && !values[target]?.length) parts.push(target + "=" + encodeURIComponent(v));
+      return;
+    }
     if (k === "UA") {
       if (/^(?:UA=[^&]*(?:&user-agent=[^&]*)?|user-agent=[^&]*)$/.test(v)) parts.push(v);
       return;
@@ -1578,7 +2090,7 @@
     } else {
       serialized = String(v);
       if (k === "policy" && !serialized.trim()) return;
-      if (serialized === "" && ["udp", "tfo", "aead", "user-agent"].includes(k)) return;
+      if (serialized === "" && ["udp", "tfo", "aead", "user-agent", "node-region", "node-protocol"].includes(k)) return;
       if (decodedTextKeys.includes(k)) serialized = encodeURIComponent(serialized);
     }
 
@@ -1589,6 +2101,7 @@
   });
 
   if (typeof values.__unknown === "string" && values.__unknown) parts.push(values.__unknown);
+  if (localValues && !parts.length && Object.keys(localValues).length) return "local=0";
   return parts.join("&").replace(/[, \r\n]/g, encodeURIComponent);
 };
 
@@ -1600,6 +2113,10 @@
 
 
 //
+// 面板入口独立执行。两条路径都取同一套纯函数，不在主流程里加载面板或扫描原文。
+const sourceTools = $parser.hashSchema("helpers")
+const {FlowExpiry, FlowTagFields, HostsBlockRows, NodeHostname, IsIPv4, IsBareIPv6} = sourceTools
+
 let version = typeof $environment != "undefined" && $environment ? Number(String($environment.version || "").split("build")[1]) : 0
 
 const UA_Retry= "Shadowrocket/3218 CFNetwork/3860.600.12 Darwin/25.5.0 iPhone18,1"
@@ -1921,6 +2438,7 @@
 const nodeCounts = {filtered: 0, duplicates: 0, renamed: 0, unnamed: 0, emptyList: false}
 const noticeSeparator = " | "
 const unsupportedProtocolMessage = "Quantumult X 版本暂未支持此协议"
+const unsupportedLoonProtocolMessage = "无法等价转换此 Loon 节点协议"
 var nodeFlow = "", headerFlow = ""
 
 function ProfileSelection() {
@@ -2269,35 +2787,7 @@
     /^http:[ \t]*\{[^\r\n]*\b(?:url-rewrite|body-rewrite|script)\s*:/m.test(text)
   if (schema.version !== 2 && !stash) return text
   moduleIssues = RuleFailureLog()
-  // 参数名区分大小写，原始文本不参与节点改名宏（$type、$index 等）的预处理。
-  var overrides = new Map()
-  if (para.includes("#")) {
-    for (var pair of para.slice(para.indexOf("#") + 1).split("&")) {
-      var pos = pair.indexOf("=")
-      if (pos <= 4 || !pair.startsWith("arg.")) continue
-      var key
-      try { key = decodeURIComponent(pair.slice(4, pos)) } catch (err) { continue }
-      if (!overrides.has(key)) overrides.set(key, pair.slice(pos + 1))
-    }
-  }
-  var args = Object.create(null)
-  for (var item of schema.bindings || []) {
-    var {name, source, numeric, validate} = item.binding
-    var raw = overrides.get(name)
-    var value = String(item.value), error = ""
-    if (raw !== undefined) {
-      try { value = decodeURIComponent(raw) }
-      catch (err) { error = item.label + " 的参数编码无效" }
-    }
-    error = error || validate(value)
-    if (error && source != "stash") {
-      if (item.binding.hidden) value = String(item.value)
-      else throw new Error(error)
-    }
-    if (item.type == "switch") value = /^(true|1|yes|on)$/i.test(value) ? "true" : "false"
-    args[name] = { source, value, numeric, toggle: item.type == "switch", error, explicit: raw !== undefined }
-  }
-
+  var args = sourceTools.argumentValues(schema.bindings || [], para)
   if (stash) return StashModuleRewrites(text, args)
   var section = ""
   var expanded = text.split("\n").map(line => {
@@ -2483,6 +2973,14 @@
       try { content0 = ApplyModuleArguments(content0.replace(/^\uFEFF/, "")) }
       catch (err) { return FailResource("模块参数无效。" + err.message) }
     }
+    if ((typeQ === "server" || typeQ === "filter") && !PRelay && content0.includes("{{{")) {
+      var own = sourceTools.sourceArguments(content0,typeQ === "server",para,false)
+      if (own) {
+        if (own.error) return FailResource("资源参数无效。" + own.error)
+        if (own.empty) return ""
+        content0 = own.output
+      }
+    }
     var loonLink = /^(?:https?:\/\/(?:www\.)?nsloon\.com\/openloon\/|loon:\/\/)import\?(plugin|nodelist|rules|sub)=(.+)$/i.exec(link0)
     if (loonLink) {
       var url = /^https?%3a/i.test(loonLink[2]) ? DecodeParameter(loonLink[2]) : loonLink[2]
@@ -2914,12 +3412,24 @@
     if (Pinfo && !nodeFlow && reported !== null) nodeFlow = manualFlowSummary || FlowCheck(nodes)
     if (!hasTailscale && !converted && !PNS && !nodeCounts.emptyList && !clashProviderEntries.size && !loonRemote?.count &&
         RequestNodeUARetry(body)) return ""
-    if (nodes.length && (Pin0 || Pout0 || Preg || Pregout)) {
+    var region = resourceParams.get("node-region"), protocol = resourceParams.get("node-protocol");
+    if (region && !/^[A-Z]{2}$/.test(region)) region = "";
+    if (protocol && !/^(ss|ssr|trojan|vmess|vless|hy2|anytls|http|https|socks5|mieru)$/.test(protocol)) protocol = "";
+    if (nodes.length && (Pin0 || Pout0 || Preg || Pregout || region || protocol)) {
+      var labels = protocol && sourceTools.protocolNames();
       var includeName = CompileNodeKeywords(Pin0)
       var excludeName = CompileNodeKeywords(Pout0)
       nodes = filterNodes(node => {
-        if (includeName || excludeName) {
-          var name = NodeTagParts(node)[1].toUpperCase()
+        if (protocol) {
+          var kind = node.split("=",1)[0].trim().toLowerCase()
+          if (kind == "shadowsocks" && /,\s*ssr-protocol\s*=/i.test(node)) kind = "ssr"
+          if (kind == "http" && /,\s*over-tls\s*=\s*true/i.test(node)) kind = "https"
+          if (labels[kind]?.toLowerCase() !== protocol) return false
+        }
+        if (includeName || excludeName || region) {
+          var tag = NodeTagParts(node)[1]
+          if (region && sourceTools.regionCode(sourceTools.regionFlag(tag)) !== region) return false
+          var name = tag.toUpperCase()
           if (includeName && !includeName(name) || excludeName && excludeName(name)) return false
         }
         return (!Preg || Preg.test(node)) && (!Pregout || !Pregout.test(node))
@@ -3068,6 +3578,10 @@
 function NotifyNodeResult(kept, {failed = false, filteredOut = false, nextStep = "", nodeContent = "",
     adjustments = [], infoOnly = false, relay = !!PRelay} = {}) {
   var reasons = Array.from(nodeSkipped.values())
+  // 只在已有可用结果时静默协议跳过。保留实际跳过总数，避免这类详情占用其他错误的显示位置。
+  if (Pntf0 === 0 && !Pcnt && kept > 0 && !failed && !infoOnly && reasons.length) {
+    reasons = reasons.filter(item => item.reason !== unsupportedProtocolMessage && item.reason !== unsupportedLoonProtocolMessage)
+  }
   var showSummary = Pntf0 == 1
   var showDetails = showSummary || Pcnt
   if (!showDetails) adjustments = []
@@ -3119,7 +3633,8 @@
   details.push(...LoonRemoteDetails(action))
 
   var limit = noticeDetailLimit - Number(!!nodeFlow)
-  details.push(...NoticeFailureDetails(reasons.concat(adjustments), PNS + adjusted, limit - details.length))
+  var detailCount = reasons.reduce((sum, item) => sum + item.count, adjusted)
+  details.push(...NoticeFailureDetails(reasons.concat(adjustments), detailCount, limit - details.length))
   details.push(...issues.slice(0, limit - details.length))
   if (showSummary) {
     if (nodeCounts.unnamed) details.push("补全 " + nodeCounts.unnamed + " 个空节点名。")
@@ -3161,11 +3676,6 @@
   return FlowSummary(values.total, (values.upload === undefined ? 0 : values.upload) + values.download, values.expire)
 }
 
-function FlowExpiry(value) {
-  var date = new Date(value + "T00:00:00Z")
-  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) == value ? date.getTime() / 1000 : NaN
-}
-
 function FlowSummary(total, used, expires, details = []) {
   if (Number.isFinite(total) && Number.isFinite(used) && total > 0 && used >= 0) {
     var gb = 1024 ** 3
@@ -3184,55 +3694,13 @@
 
 // 从流量信息节点的名称中仅提取可识别的容量和日期。
 function NodeFlowInfo(nodes) {
-  var values = {}, conflict = false
-  function add(key, value) {
-    if (!Number.isSafeInteger(value) || value < 0) { conflict = true; return }
-    if (key in values && values[key] != value) conflict = true
-    values[key] = value
-  }
+  var flow = sourceTools.flow()
   for (var row of nodes) {
     if (!/流量|剩[余餘]|[到过過]期|有效期|traffic|bandwidth|data|expir/i.test(row)) continue
-    var tag = NodeTagParts(row)[1]
-    var fields = FlowTagFields(tag)
-    if (fields) for (var [key,value] of fields) add(key,value)
-  }
-  var {used, remaining, total, expiry} = values
-  if (conflict || remaining > total || used > total ||
-      (used !== undefined && remaining !== undefined && total !== undefined &&
-       Math.abs(used + remaining - total) > 1)) return null
-  return FlowInfo(used, remaining, total, expiry)
-}
-
-function FlowTagFields(tag) {
-  if (!tag || tag.length > 256) return
-  var parts = tag.split(/[|｜;；]/)
-  var fields = []
-  for (var part of parts) {
-    var text = part.trim().replace(/^[^\p{L}\p{N}]+/u, "")
-    var date = /^(?:到期(?:时间|時間|日期)?|[过過]期(?:时间|時間|日期)|有效期至|套餐到期|订阅到期|訂閱到期|expires?(?:\s+(?:on|at|date))?|expiry(?:\s+date)?)\s*[:：]?\s*(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:[ T](\d\d?):(\d\d)(?::(\d\d))?)?$/i.exec(text)
-    if (date) {
-      var day = [date[1],date[2].padStart(2,"0"),date[3].padStart(2,"0")].join("-")
-      var expiry = FlowExpiry(day)
-      if (!Number.isFinite(expiry)) return
-      if (date[4]) {
-        if (+date[4] > 23 || +date[5] > 59 || +date[6] > 59) return
-        expiry = new Date(+date[1], +date[2]-1, +date[3], +date[4], +date[5], +(date[6] || 0)).getTime() / 1000
-      }
-      fields.push(["expiry",expiry])
-      continue
-    }
-    var capacity = /^(剩[余餘]流量|流量剩[余餘]|已用流量|流量已用|[总總]流量|套餐流量|流量[总總]量|(?:remaining|used|total)\s+(?:traffic|data|bandwidth)|(?:traffic|data|bandwidth)\s+(?:left|remaining|used))\s*[:：]?\s*(\d+(?:\.\d+)?)\s*([KMGT]i?B|B)(?:\s*\/\s*(\d+(?:\.\d+)?)\s*([KMGT]i?B|B))?$/i.exec(text)
-    if (!capacity) return
-    var key = /已用|used/i.test(capacity[1]) ? "used" : /剩|remaining|left/i.test(capacity[1]) ? "remaining" : "total"
-    if (key == "total" && capacity[4]) return
-    fields.push([key,FlowBytes(capacity[2],capacity[3])])
-    if (capacity[4]) fields.push(["total",FlowBytes(capacity[4],capacity[5])])
+    flow.read(NodeTagParts(row)[1])
   }
-  return fields
-}
-
-function FlowBytes(value, unit) {
-  return Math.round(Number(value) * 1024 ** "BKMGT".indexOf(unit[0].toUpperCase()))
+  var values = flow.result()
+  return values && FlowInfo(values.used, values.remaining, values.total, values.expiry)
 }
 
 function FlowCheck(nodes) {
@@ -4365,12 +4833,13 @@
 
 function IsLoonPlugin() {
   if (forceLoonRewrite) return true
+  if (typeQ === "rewrite" && resourceParams.get("type") === "module") return false
   // 下载时的文件名在缓存重解析中不可见。只将明确的插件标记当作依据。
   if (typeQ == "rewrite") {
-    if (loonBody === undefined) loonBody = /^[ \t\uFEFF]*(?:\[\s*argument\s*\]|#!raw-url\s*=\s*https?:\/\/[^\s?#]+\.(?:lpx|plugin)(?:[?#]|\s|$)|(?:request|response)\s+if\s+.*\$\{url\}\s*~=)/im.test($resource.content)
+    if (loonBody === undefined) loonBody = /^[ \t\uFEFF]*(?:\[\s*argument\s*\]|#!(?:raw-url|plugin-url)\s*=\s*https?:\/\/[^\s?#]+\.(?:lpx|plugin)(?:[?#]|\s|$)|(?:request|response)\s+if\s+.*\$\{url\}\s*~=)/im.test($resource.content)
     if (loonBody) return true
   }
-  if (/\.(?:lpx|plugin)(?:[?#]|$)/i.test(link0)) return true
+  if (/\.(?:lpx|plugin)$/i.test(link0.split(/[?#]/,1)[0])) return true
   if (typeQ != "rewrite" || !remoteResource || /\.(?:sgmodule|snippet|module)$/i.test(link0.split(/[?#]/)[0])) return false
   return /\.(?:lpx|plugin)$/i.test(responseURL.split(/[?#]/)[0]) || /\.(?:lpx|plugin)$/i.test(ResponseFilename())
 }
@@ -4415,7 +4884,7 @@
   for (var line of lines) {
     if (!/^\s*(?:[#;]|\/\/|$)/.test(line)) break
     var hint = /^\s*#!raw-url\s*=\s*(\S+)\s*$/i.exec(line)
-    var canonical = hint && safe.exec(hint[1])
+    var canonical = hint && safe.exec(hint[1].split(/[?#]/,1)[0])
     if (link && canonical && canonical[2] && canonical[1].toLowerCase() == link[1].toLowerCase()) return canonical[0]
   }
   return link0
@@ -6214,27 +6683,6 @@
   return rows
 }
 
-function HostsBlockRows(text) {
-  if (!/^[ \t]*(?:0\.0\.0\.0|127\.0\.0\.1|::)[ \t]+\S/m.test(text)) return
-  var result = [], mapped = new Set()
-  for (var line of text.split("\n")) {
-    var body = line.split("#", 1)[0].trim()
-    if (!body || body.startsWith(";")) continue
-    var [address, ...names] = body.split(/\s+/)
-    if (!names.length || !(IsIPv4(address) || address.includes(":") && IsBareIPv6(address))) return
-    if (!["0.0.0.0","127.0.0.1","::"].includes(address)) {
-      for (var name of names) mapped.add(name.toLowerCase())
-      continue
-    }
-    for (var name of names) {
-      if (!name.includes(".") || /(?:^|\.)localhost\.?$|^localhost\.localdomain\.?$/i.test(name) ||
-          !NodeHostname(name) || IsIPv4(name)) continue
-      result.push(name)
-    }
-  }
-  if (result.length) return result.filter(name => !mapped.has(name.toLowerCase())).map(name => "host," + name + ",reject")
-}
-
 function FlowMapKeys(text) {
   var tokens = /"(?:\\[\s\S]|[^"\\])*"|'(?:''|[^'])*'|[\[\]{},]|[a-z][\w-]*(?=\s*:)/gi
   var separator = /\s*:\s*/y
@@ -6518,22 +6966,6 @@
     ports: options["server-ports"]?.replace(/:/g, "-"), interval: options["hop-interval"], down: options["download-bandwidth"]}
 }
 
-function IsBareIPv6(host) {
-  var tail = host.slice(host.lastIndexOf(":") + 1)
-  if (tail.includes(".")) {
-    var octets = tail.split(".")
-    if (octets.length != 4 || octets.some(octet => !/^(?:0|[1-9]\d{0,2})$/.test(octet) || Number(octet) > 255)) {
-      return false
-    }
-    host = host.slice(0, -tail.length) + "0:0"
-  }
-  var halves = host.split("::")
-  if (halves.length > 2) return false
-  var groups = halves.filter(Boolean).flatMap(half => half.split(":"))
-  return groups.every(group => /^[0-9a-f]{1,4}$/i.test(group)) &&
-    (halves.length == 2 ? groups.length < 8 : groups.length == 8)
-}
-
 function HY2QuanX(line) {
   // 原生节点允许不加方括号的 IPv6，最后一个冒号后的数字为端口。
   var m = line.match(/^hysteria2\s*=\s*([^,\s]+):(\d+)\s*,\s*(.*)$/i)
@@ -6560,15 +6992,6 @@
   if ((typeof value != "number" && typeof value != "string") || !/^\d{1,5}$/.test(value) || Number(value) < 1 || Number(value) > 65535) NodeInvalid("端口超出有效范围")
   return Number(value)
 }
-function NodeHostname(value) {
-  return typeof value == "string" && /^(?=.{1,254}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)*[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.?$/i.test(value)
-}
-
-function IsIPv4(host) {
-  var octets = host.split(".")
-  return octets.length == 4 && octets.every(octet => /^(?:0|[1-9]\d{0,2})$/.test(octet) && Number(octet) <= 255)
-}
-
 function NodeHost(host) {
   if (NodeHostname(host) && (!/^\d+(?:\.\d+){3}$/.test(host) || IsIPv4(host))) return host
   var bare = typeof host == "string" ? host.replace(/^\[([^\]]+)\]$/, "$1") : ""
@@ -8299,7 +8722,7 @@
 function Loon2QX(line, source) {
   var protocol = /^[^=]+=\s*([\w-]+)/.exec(line)?.[1].toLowerCase()
   if (["wireguard", "snell", "custom"].includes(protocol)) {
-    return NodeSkip(protocol, "无法等价转换此 Loon 节点协议", true, source)
+    return NodeSkip(protocol, unsupportedLoonProtocolMessage, true, source)
   }
   var {type, name, host, port, auth, options} = ReadLoonNode(line)
   if (type == "anytls" && !(version >= 914)) return NodeSkip(type, "需要 Quantumult X build 914+", true, source)

```
</details>
- 处理 res/parsed/KOP-XIAO/js/resource-parser.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,5 +1,5 @@
 /** 
-☑️ 资源解析器 ©𝐒𝐡𝐚𝐰𝐧  ⟦2026-12-31 17:06⟧
+☑️ 资源解析器 ©𝐒𝐡𝐚𝐰𝐧  ⟦2027-01-01 08:04⟧
 ----------------------------------------------------------
 🛠 发现 𝐁𝐔𝐆 请反馈: https://t.me/ShawnKOP_Parser_Bot
 ⛳️ 关注 🆃🅶 相关频道: https://t.me/QuanX_API
@@ -30,6 +30,8 @@
   ❖ csha/psha, tls-cert-sha256 以及 tls-pubkey-sha256 参数
   ❖ alpn, 标准 TLS 节点（含 WSS）的 ALPN，填写 h2、http/1.1 或有效的十六进制
 ⦿ in, out, regex, regout 分别为 保留、删除、正则保留、正则删除 节点;
+⦿ node-region=HK、node-protocol=hy2, 按地区或协议保留节点，可与关键词筛选组合;
+⦿ build 993+ 节点和分流面板可编辑作者在文件头声明的 #!arg switch、text、select，说明用同名 #!arg info;
   ❖ in/out 仅对节点名匹配生效, 多参数(逻辑"或")用 "+", 逻辑"与"用 "." 表示;
   ❖ regex/regout 对节点的完整信息进行匹配(类型、端口、加密等);
   ❖ 示范: "in=香港.0\.2倍率+台湾&out=BGP&regex=iplc"
@@ -52,7 +54,7 @@
   ❖ sort=IEPL<IPLC<BGP , 靠后排序
 ⦿ info=1, 开启通知提示机场 ✈️ 流量信息(如有提供);
   ❖ SIP008 订阅的已用和剩余流量可随解析结果回传，也可用 info=1 查看
-⦿ flow=2022-06-02:1000:54, 到期日:总流量:已用量（GB）。无流量响应头时自动读取信息节点，无需填写。
+⦿ flow=2022-06-02:1000:54, 到期日:总流量:已用量（GB）。无流量响应头时，自动从订阅提示中读取流量和到期日。
 ⦿ 占位符，可用于 rename/replace 等操作
   ❖ $type0～$type8 用于插入节点类型标签，支持 HY2 和 MIERU。$type 与 $type8 同义
     ∎ rename=@|$type2
@@ -102,6 +104,7 @@
   ❖ 面板「UA 替换」可选 Shadowrocket、Surge iOS、Stash、Loon iOS、Mihomo 或 Clash Verge Rev
 ⦿ 通知参数 ntf=0/1，每次刷新最多显示一条解析结果
   ❖ 𝘀𝗲𝗿𝘃𝗲𝗿/𝗿𝗲𝘄𝗿𝗶𝘁𝗲/𝗳𝗶𝗹𝘁𝗲𝗿 默认提示跳过及异常。ntf=0 仅关键提醒，ntf=1 显示结果汇总
+  ❖ 节点订阅设置 ntf=0 后，已导入节点时静默跳过不支持的协议，全部导入失败仍提醒
   ❖ 未导入条目按原因归组，每组最多显示三条原始 URI 或规则
   ❖ cnt=1 高于 ntf。节点显示完整保留列表，重写和分流附规则类型预览
   ❖ dbg=1 或 type=X 在已有横幅上补充输入格式
@@ -130,6 +133,244 @@
 $parser.hashSchema = function() {
   // 原生入口不带参数。uiToHash 只需完整字段定义，保存时不必重新扫描节点或分流。
   var saving = arguments[0] === "save";
+  var previewHash = arguments[0] === "preview" ? arguments[1] || "" : null;
+  if (arguments[0] === "helpers") return {
+    FlowExpiry,
+    FlowTagFields,
+    flow,
+    HostsBlockRows,
+    NodeHostname,
+    IsIPv4,
+    IsBareIPv6,
+    regionFlag,
+    regionCode,
+    protocolNames,
+    sourceArguments,
+    argumentValues
+  };
+
+  function HostsBlockRows(text) {
+    if (!/^[ \t]*(?:0\.0\.0\.0|127\.0\.0\.1|::)[ \t]+\S/m.test(text)) return
+    var result = [],
+      mapped = new Set()
+    for (var line of text.split("\n")) {
+      var body = line.split("#", 1)[0].trim()
+      if (!body || body.startsWith(";")) continue
+      var [address, ...names] = body.split(/\s+/)
+      if (!names.length || !(IsIPv4(address) || address.includes(":") &&
+          IsBareIPv6(address))) return
+      if (!["0.0.0.0", "127.0.0.1", "::"].includes(address)) {
+        for (var name of names) mapped.add(name.toLowerCase())
+        continue
+      }
+      for (var name of names) {
+        if (!name.includes(".") ||
+          /(?:^|\.)localhost\.?$|^localhost\.localdomain\.?$/i.test(name) ||
+          !NodeHostname(name) || IsIPv4(name)) continue
+        result.push(name)
+      }
+    }
+    if (result.length) return result.filter(name => !mapped.has(name
+      .toLowerCase())).map(name => "host," + name + ",reject")
+  }
+
+  function IsBareIPv6(host) {
+    var tail = host.slice(host.lastIndexOf(":") + 1)
+    if (tail.includes(".")) {
+      var octets = tail.split(".")
+      if (octets.length != 4 || octets.some(octet => !/^(?:0|[1-9]\d{0,2})$/
+          .test(octet) || Number(octet) > 255)) {
+        return false
+      }
+      host = host.slice(0, -tail.length) + "0:0"
+    }
+    var halves = host.split("::")
+    if (halves.length > 2) return false
+    var groups = halves.filter(Boolean).flatMap(half => half.split(":"))
+    return groups.every(group => /^[0-9a-f]{1,4}$/i.test(group)) &&
+      (halves.length == 2 ? groups.length < 8 : groups.length == 8)
+  }
+
+  function NodeHostname(value) {
+    return typeof value == "string" &&
+      /^(?=.{1,254}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)*[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.?$/i
+      .test(value)
+  }
+
+  function IsIPv4(host) {
+    var octets = host.split(".")
+    return octets.length == 4 && octets.every(octet => /^(?:0|[1-9]\d{0,2})$/
+      .test(octet) && Number(octet) <= 255)
+  }
+
+  function protocolNames() {
+    return {
+      ss: "SS",
+      shadowsocks: "SS",
+      ssr: "SSR",
+      shadowsocksr: "SSR",
+      trojan: "Trojan",
+      vmess: "VMess",
+      vless: "VLESS",
+      hysteria2: "Hy2",
+      hy2: "Hy2",
+      anytls: "AnyTLS",
+      any: "AnyTLS",
+      http: "HTTP",
+      https: "HTTPS",
+      socks: "SOCKS5",
+      socks5: "SOCKS5",
+      ssocks: "SOCKS5",
+      "socks5-tls": "SOCKS5",
+      mieru: "mieru",
+      mierus: "mieru",
+      tuic: "TUIC",
+      hysteria: "Hy1",
+      wg: "WireGuard",
+      wireguard: "WireGuard",
+      tailscale: "Tailscale"
+    };
+  }
+  var flags;
+
+  function regionFlag(name) {
+    var tag = name.trim().replace(/^[^\p{L}\p{N}]+/u, "");
+    if (!flags) flags = {
+      "香港": "🇭🇰",
+      HK: "🇭🇰",
+      "台湾": "🇹🇼",
+      "台灣": "🇹🇼",
+      TW: "🇹🇼",
+      "日本": "🇯🇵",
+      JP: "🇯🇵",
+      "韩国": "🇰🇷",
+      "韓國": "🇰🇷",
+      KR: "🇰🇷",
+      "新加坡": "🇸🇬",
+      SG: "🇸🇬",
+      "美国": "🇺🇸",
+      "美國": "🇺🇸",
+      US: "🇺🇸",
+      "英国": "🇬🇧",
+      "英國": "🇬🇧",
+      UK: "🇬🇧",
+      GB: "🇬🇧",
+      "德国": "🇩🇪",
+      "德國": "🇩🇪",
+      DE: "🇩🇪",
+      "法国": "🇫🇷",
+      "法國": "🇫🇷",
+      FR: "🇫🇷",
+      "加拿大": "🇨🇦",
+      CA: "🇨🇦",
+      "澳大利亚": "🇦🇺",
+      "澳洲": "🇦🇺",
+      AU: "🇦🇺",
+      "澳门": "🇲🇴",
+      "澳門": "🇲🇴",
+      MO: "🇲🇴"
+    };
+    var flag = /[\u{1f1e6}-\u{1f1ff}]{2}/u.exec(name);
+    var region =
+      /^(香港|台湾|台灣|日本|韩国|韓國|新加坡|美国|美國|英国|英國|德国|德國|法国|法國|加拿大|澳大利亚|澳洲|澳门|澳門|HK|TW|JP|SG|KR|US|UK|GB|DE|FR|CA|AU|MO)(?![a-z])/i
+      .exec(tag);
+    return flag ? flag[0] : region ? flags[region[1].toUpperCase()] : "";
+  }
+
+  function regionCode(flag) {
+    return Array.from(flag, c => String.fromCharCode(c.codePointAt(0) -
+      0x1f1e6 + 65)).join("");
+  }
+
+  function FlowExpiry(value) {
+    var date = new Date(value + "T00:00:00Z")
+    return Number.isFinite(date.getTime()) && date.toISOString().slice(0,
+      10) == value ? date.getTime() / 1000 : NaN
+  }
+
+  function FlowTagFields(tag) {
+    if (!tag || tag.length > 256) return
+    var parts = tag.split(/[|｜;；]/)
+    var fields = []
+    for (var part of parts) {
+      var text = part.trim().replace(/^[^\p{L}\p{N}]+/u, "")
+      var date =
+        /^(?:到期(?:时间|時間|日期)?|[过過]期(?:时间|時間|日期)|有效期至|套餐到期|订阅到期|訂閱到期|expires?(?:\s+(?:on|at|date))?|expiry(?:\s+date)?)\s*[:：]?\s*(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:[ T](\d\d?):(\d\d)(?::(\d\d))?)?$/i
+        .exec(text)
+      if (date) {
+        var day = [date[1], date[2].padStart(2, "0"), date[3].padStart(2,
+          "0")].join("-")
+        var expiry = FlowExpiry(day)
+        if (!Number.isFinite(expiry)) return
+        if (date[4]) {
+          if (+date[4] > 23 || +date[5] > 59 || +date[6] > 59) return
+          expiry = new Date(+date[1], +date[2] - 1, +date[3], +date[4], +date[
+            5], +(date[6] || 0)).getTime() / 1000
+        }
+        fields.push(["expiry", expiry, day])
+        continue
+      }
+      var capacity =
+        /^(剩[余餘]流量|流量剩[余餘]|已用流量|流量已用|[总總]流量|套餐流量|流量[总總]量|(?:remaining|used|total)\s+(?:traffic|data|bandwidth)|(?:traffic|data|bandwidth)\s+(?:left|remaining|used))\s*[:：]?\s*(\d+(?:\.\d+)?)\s*([KMGT]i?B|B)(?:\s*\/\s*(\d+(?:\.\d+)?)\s*([KMGT]i?B|B))?$/i
+        .exec(text)
+      if (!capacity) return
+      var key = /已用|used/i.test(capacity[1]) ? "used" : /剩|remaining|left/i
+        .test(capacity[1]) ? "remaining" : "total"
+      if (key == "total" && capacity[4]) return
+      fields.push([key, FlowBytes(capacity[2], capacity[3])])
+      if (capacity[4]) fields.push(["total", FlowBytes(capacity[4], capacity[
+        5])])
+    }
+    return fields
+  }
+
+  function FlowBytes(value, unit) {
+    return Math.round(Number(value) * 1024 ** "BKMGT".indexOf(unit[0]
+      .toUpperCase()))
+  }
+
+  function flow() {
+    var values = {},
+      conflict = false
+
+    function add(key, value) {
+      if (!Number.isSafeInteger(value) || value < 0) {
+        conflict = true;
+        return
+      }
+      if (key in values && values[key] != value) conflict = true
+      values[key] = value
+    }
+
+    function read(tag) {
+      var fields = FlowTagFields(tag)
+      if (!fields) return false
+      for (var [key, value, day] of fields) {
+        add(key, value)
+        if (day) values.day = day
+      }
+      return true
+    }
+
+    function result() {
+      var {
+        used,
+        remaining,
+        total,
+        expiry
+      } = values
+      if (conflict || remaining > total || used > total ||
+        (used !== undefined && remaining !== undefined && total !==
+          undefined &&
+          Math.abs(used + remaining - total) > 1)) return null
+      return values
+    }
+    return {
+      read,
+      result
+    }
+  }
+
   // 在同一层的逗号处分隔，保留引号和内嵌数组或对象。
   function fields(text) {
     var list = [],
@@ -152,7 +393,7 @@
     return list.concat(text.slice(start).trim());
   }
   // v2 三个入口会被单独提取。声明只在这里读取，主流程也用同一份默认值。
-  function _moduleItems(content) {
+  function _moduleItems(content, argInfo) {
     var items = [],
       seen = Object.create(null);
     content = content.replace(/^\uFEFF/, "");
@@ -388,10 +629,15 @@
       line = line.trim();
       if (/^\[.+\]/.test(line)) loon = /^\[\s*argument\s*\]/i.test(line);
       var arg =
-        /^#!arg\s+(switch|text|select|number|integer|url)\s+([^\s=]+)\s*=\s*(.*)$/i
+        /^#!arg\s+(switch|text|select|number|integer|url|info)\s+([^\s=]+)\s*=\s*(.*)$/i
         .exec(line);
       if (arg) {
         var type = arg[1].toLowerCase();
+        if (type === "info") {
+          // 说明可写在同名参数之前或之后，取首条非空说明，不创建参数。
+          if (arg[3] && !argInfo.has(arg[2])) argInfo.set(arg[2], arg[3]);
+          return;
+        }
         var values = type === "select" ? arg[3].split(/\s*\|\s*/).filter(
           Boolean) : [arg[3]];
         add("qx", arg[2], {
@@ -449,6 +695,194 @@
   }
 
 
+  function argumentValues(items, para, defer = false) {
+    // 参数名区分大小写，原始文本不参与节点改名宏（$type、$index 等）的预处理。
+    var overrides = new Map()
+    if (para.includes("#")) {
+      for (var pair of para.slice(para.indexOf("#") + 1).split("&")) {
+        var pos = pair.indexOf("=")
+        if (pos <= 4 || !pair.startsWith("arg.")) continue
+        var key
+        try {
+          key = decodeURIComponent(pair.slice(4, pos))
+        } catch (err) {
+          continue
+        }
+        if (!overrides.has(key)) overrides.set(key, pair.slice(pos + 1))
+      }
+    }
+    var args = Object.create(null)
+    for (var item of items) {
+      var {
+        name,
+        source,
+        numeric,
+        validate
+      } = item.binding
+      var raw = overrides.get(name)
+      var value = String(item.value),
+        error = ""
+      if (raw !== undefined) {
+        try {
+          value = decodeURIComponent(raw)
+        } catch (err) {
+          error = item.label + " 的参数编码无效"
+        }
+      }
+      error = error || validate(value)
+      if (error && source != "stash" && !defer) {
+        if (item.binding.hidden) value = String(item.value)
+        else throw new Error(error)
+      }
+      if (item.type == "switch") value = /^(true|1|yes|on)$/i.test(value) ?
+        "true" : "false"
+      args[name] = {
+        source,
+        value,
+        numeric,
+        toggle: item.type == "switch",
+        error,
+        explicit: raw !== undefined,
+        label: item.label
+      }
+    }
+
+    return args
+  }
+
+  // 节点和分流仅处理文件头明确声明的 #!arg。限制作用位置，绝不对全文进行模板替换。
+  function sourceArguments(text, server, link, preview) {
+    if (!text.includes("{{{") || !/#!arg[ \t]/i.test(text.slice(0, 16384)))
+      return;
+    var declarations = [],
+      hints = new Map();
+    var header = text.slice(0, 16384);
+    if (text.length > header.length && text[header.length] !== "\n") header =
+      header.slice(0, Math.max(0, header.lastIndexOf("\n")));
+    for (var line of header.split("\n")) {
+      if (!/^\s*(?:[#;]|\/\/|$)/.test(line)) break;
+      if (/^\s*#!arg[ \t]+(?:switch|select|text|info)\s+/i.test(line) && line
+        .length <= 1024) declarations.push(line);
+    }
+    if (!declarations.length) return;
+    var items = _moduleItems(declarations.join("\n"), hints);
+    var args = argumentValues(items, link, true);
+    var section = "",
+      disabled = 0,
+      enabled = 0,
+      error = "",
+      used = new Set();
+    var budget = Math.max(1048576, text.length * 2);
+    var output = text.replace(
+      /^[^\r\n]*\{\{\{[^\r\n]*$|^[ \t]*\[[\w -]+\][ \t]*$/gm,
+      function(line) {
+        var heading = /^\s*\[([\w -]+)\]\s*$/.exec(line);
+        if (heading) {
+          section = heading[1].trim().toLowerCase();
+          return line;
+        }
+        if (section && !(server ? /^(server_local|proxy)$/ :
+            /^(rule|rules|filter_local)$/).test(section)) return line;
+        var row = line.trim();
+        if (!row || /^(?:[#;]|\/\/)/.test(row)) return line;
+        var gate = /^\{\{\{([^{}\s]+)\}\}\}\s*/.exec(row);
+        if (gate) {
+          var toggle = args[gate[1]];
+          if (!toggle?.toggle) return line;
+          row = row.slice(gate[0].length);
+        }
+        var start = -1,
+          end = row.length,
+          uri = false,
+          policy = false;
+        if (server) {
+          var match =
+            /^(?:ssr?|vmess|vless|trojan|hysteria2|hy2|anytls|any|mierus?|https?|socks5?|ssocks):\/\/[^#\s]+#/i
+            .exec(row);
+          if (match) {
+            start = match[0].length;
+            uri = true;
+          } else if (
+            /^(?:shadowsocks|vmess|vless|trojan|hysteria2|anytls|mieru|http|socks5)\s*=/i
+            .test(row)) {
+            var tag = /,\s*tag\s*=\s*/i.exec(row);
+            if (tag && !row.slice(tag.index + tag[0].length).includes(","))
+              start = tag.index + tag[0].length;
+          } else if (!gate || !
+            /^(?:ssr?|vmess|vless|trojan|hysteria2|hy2|anytls|any|mierus?|https?|socks5?|ssocks):\/\/\S+/i
+            .test(row)) return line;
+        } else {
+          var rule =
+            /^(?:(?:host|domain)(?:-keyword|-suffix|-wildcard)?|ip-cidr6?|ip6-cidr|geoip|ip-asn|user-agent)\s*,[^,"']+,\s*|^(?:final|match)\s*,\s*/i
+            .exec(row);
+          if (rule) {
+            var slot = /^(\{\{\{[^{}\s]+\}\}\})(?=\s*(?:,|$))/.exec(row
+              .slice(rule[0].length));
+            if (slot) {
+              start = rule[0].length;
+              end = start + slot[1].length;
+              policy = true;
+            }
+          } else if (!gate || !
+            /^(?:(?:host|domain)(?:-keyword|-suffix|-wildcard)?|ip-cidr6?|ip6-cidr|geoip|ip-asn)\s*,/i
+            .test(row)) return line;
+        }
+        var off = false;
+        if (gate) {
+          used.add(gate[1]);
+          if (toggle.error) error ||= toggle.error;
+          off = toggle.value === "false";
+        }
+        if (start >= 0 && row.includes("{{{", start)) {
+          var field = row.slice(start, end),
+            size = 0;
+          var changed = field.replace(/\{\{\{([^{}\s]+)\}\}\}/g, function(
+            token, key) {
+            var arg = args[key];
+            if (!arg || arg.toggle) return token;
+            used.add(key);
+            var value = arg.value;
+            if (arg.error || value.length > 256 ||
+              /[,;{}]|node_(?:type|emoji|tag|index)_prefix/i.test(
+              value) ||
+              policy && (!value.trim() || /[#="'\\]|:\/\//.test(value))
+              ) {
+              if (!off) error ||= arg.error || "请检查「" + arg.label +
+                "」的填写内容";
+              return token;
+            }
+            if (uri) value = encodeURIComponent(value);
+            size += value.length;
+            budget -= Math.max(0, value.length - token.length);
+            if (size > 4096 || budget < 0) {
+              error ||= "参数展开内容过长";
+              return token;
+            }
+            return value;
+          });
+          row = row.slice(0, start) + changed + row.slice(end);
+        }
+        if (off) disabled++;
+        else enabled++;
+        return off && !preview ? "" : row;
+      });
+    if (!used.size) return;
+    items = items.filter(it => used.has(it.binding.name));
+    for (var item of items) {
+      var desc = hints.get(item.binding.name);
+      if (desc) item.description = desc;
+    }
+    return {
+      items,
+      output,
+      disabled,
+      error,
+      empty: !preview && disabled && !enabled &&
+        !output.split("\n").some(row => !/^\s*(?:[#;]|\/\/|\[[\w -]+\]\s*$|$)/
+          .test(row))
+    };
+  }
+
   // 992+ 只整理面板副本。原声明仍按作者顺序供正文替换和校验使用。
   function _moduleGroups(items) {
     var switches = [],
@@ -583,12 +1017,82 @@
 
   // 993+ 的节点、分流面板只看上一次原文。三个入口独立执行，不调用转换器或运行用户脚本。
   function _sourceSchema(schema) {
+    function addSelectors(data) {
+      var quick = [];
+      if (server) {
+        var order = map => Array.from(map).sort((a, b) => b[1] - a[1]);
+        var regions = order(data.regions).slice(0, 64).map(([flag, n]) => {
+          var value = regionCode(flag);
+          return {
+            label: flag + " " + value + " ｜ " + n + " 条",
+            value
+          };
+        });
+        var kinds = order(data.counts).filter(([label]) => !data.hints.has(
+            label))
+          .map(([label, n]) => ({
+            label: label + " ｜ " + n + " 条",
+            value: label.toLowerCase()
+          }));
+        if (regions.length > 1 || /[#&]node-region=[A-Z]{2}(?:&|$)/.test(
+            fragment)) quick.push(selector("node-region", "保留地区",
+          "按原节点名称中的旗帜或地区简称筛选，和其他筛选同时生效。", regions));
+        if (kinds.length > 1 || /[#&]node-protocol=[a-z0-9-]{1,16}(?:&|$)/
+          .test(fragment)) quick.push(selector("node-protocol", "保留协议",
+          "按转换后的节点协议筛选，在改名和编号前执行。", kinds));
+      } else {
+        var policies = Array.from(data.originalPolicies);
+        if (policies.length > 1 && !/[#&]policy=/.test(link)) {
+          quick.push(selector("pick-policy", "选用已有策略",
+            "保存为统一策略 policy。手填的统一策略优先。", policies.map(value => ({
+              label: value,
+              value
+            }))));
+        }
+      }
+      if (quick.length) {
+        var group = schema.sections.find(g => g.title === "⚡️ 快捷选择");
+        if (group) group.items = quick;
+        else schema.sections.push({
+          type: "group",
+          title: "⚡️ 快捷选择",
+          items: quick
+        });
+      }
+    }
+
     var text = resource.content;
-    if (saving || build < 993 || !Number.isFinite(build) || !text ||
-      typeof text !== "string" ||
+    var link = String(resource.link || "");
+    var fragment = link.includes("#") ? link.slice(link.indexOf("#")) : "";
+    var server = resourceType === "server";
+    if (server && build >= 993 && (/[#&]del=1(?:&|$)/.test(fragment) ||
+        !/^https?:\/\//i.test(link) && !link.includes("#") && typeof text ===
+        "string" && /[#&]del=1(?:&|$)/.test(/^[^\n]*/.exec(text)[0].trim())
+        )) {
+      schema.sections[0].items.push({
+        type: "switch",
+        key: "del",
+        label: "删除重名节点",
+        onValue: "1",
+        offValue: "",
+        description: "用 del=1 按最终名称去重，同名仅保留第一条。"
+      });
+    }
+    if (server && build >= 993 && !saving && /[#&]node-(?:region|protocol)=/
+      .test(fragment)) {
+      // 原文缺失、超限或协议消失后，已有筛选仍可在主页撤销。
+      addSelectors({
+        regions: new Map(),
+        counts: new Map(),
+        hints: new Set()
+      });
+    }
+    if (build < 993 || !Number.isFinite(build) || !text || typeof text !==
+      "string" ||
       (resourceType !== "server" && resourceType !== "filter") || text
       .length > 1048576) return schema;
     try {
+      if (saving && !/#!arg[ \t]/i.test(text.slice(0, 16384))) return schema;
       // App 按 UTF-8 大小限制原文。离线模拟或旧缓存也遵守相同上限。
       if (text.length > 349525 && /[^\x00-\x7f]/.test(text)) {
         var bytes = text.length;
@@ -599,11 +1103,30 @@
           if (bytes > 1048576) return schema;
         }
       }
-      var server = resourceType === "server";
+      var own = sourceArguments(text, server, link, true);
+      if (own) {
+        schema.version = 2;
+        schema.sections.unshift({
+          type: "group",
+          title: server ? "🧩 订阅设置" : "🧩 分流设置",
+          items: own.items
+        });
+        Object.defineProperty(schema, "bindings", {
+          value: own.items
+        });
+        Object.defineProperty(schema, "moduleGroupCount", {
+          value: 1
+        });
+        text = own.output;
+      }
+      if (saving) return schema;
       var data = _inspectSource(text, server);
+      if (own) {
+        data.disabled = own.disabled;
+        data.preview = null;
+      }
       if (!data.total && !data.header && !data.hints.size) return schema;
-      var hidden = new Set(),
-        link = String(resource.link || "");
+      var hidden = new Set();
       var localParams = !/^https?:\/\//i.test(link) && !link.includes("#") &&
         /^\s*#[ \t]*[a-z][\w-]*=/i.test(text);
       if (data.total && !data.partial && !localParams) {
@@ -626,6 +1149,7 @@
           hidden.delete(key === "tls-verification" ? "cert" : key);
         }
       }
+      addSelectors(data);
       // 仅精简「添加参数」。旧链接、正在编辑的值和保存逻辑始终使用完整定义。
       Object.defineProperty(schema, "sourceInfo", {
         value: data
@@ -655,14 +1179,24 @@
       flow: {},
       plain: true,
       partial: false,
+      originalPolicies: new Set(),
       preview: [],
       header: "",
       format: "",
+      otherPolicies: 0,
       hints: new Set()
     };
     var formats = new Set(),
       wrapped = false,
       limit = 30000;
+    var plan = server && flow();
+    // 只有回填时才统计去重。添加页和无关键词的主页不建立逐行索引。
+    var hasKeywords = previewHash !== null && (/(?:^|&)\s*(?:in|out)=/.test(
+        previewHash) ||
+      !previewHash && !/^https?:\/\//i.test(resource.link || "") &&
+      /^\s*#\w+=/.test(text));
+    if (!hasKeywords) data.preview = null;
+    var ruleKeys = !server && hasKeywords ? new Set() : null;
 
     function count(map, key) {
       map.set(key, (map.get(key) || 0) + 1);
@@ -710,67 +1244,7 @@
       return displayName(bytes.replace(/[%\x80-\xff]/g, c => "%" + c
         .charCodeAt(0).toString(16)));
     }
-    var protocols = {
-      ss: "SS",
-      shadowsocks: "SS",
-      ssr: "SSR",
-      shadowsocksr: "SSR",
-      trojan: "Trojan",
-      vmess: "VMess",
-      vless: "VLESS",
-      hysteria2: "Hy2",
-      hy2: "Hy2",
-      anytls: "AnyTLS",
-      any: "AnyTLS",
-      http: "HTTP",
-      https: "HTTPS",
-      socks: "SOCKS5",
-      socks5: "SOCKS5",
-      ssocks: "SOCKS5",
-      "socks5-tls": "SOCKS5",
-      mieru: "mieru",
-      mierus: "mieru",
-      tuic: "TUIC",
-      hysteria: "Hy1",
-      wg: "WireGuard",
-      wireguard: "WireGuard",
-      tailscale: "Tailscale"
-    };
-    var flags = {
-      "香港": "🇭🇰",
-      HK: "🇭🇰",
-      "台湾": "🇹🇼",
-      "台灣": "🇹🇼",
-      TW: "🇹🇼",
-      "日本": "🇯🇵",
-      JP: "🇯🇵",
-      "韩国": "🇰🇷",
-      "韓國": "🇰🇷",
-      KR: "🇰🇷",
-      "新加坡": "🇸🇬",
-      SG: "🇸🇬",
-      "美国": "🇺🇸",
-      "美國": "🇺🇸",
-      US: "🇺🇸",
-      "英国": "🇬🇧",
-      "英國": "🇬🇧",
-      UK: "🇬🇧",
-      GB: "🇬🇧",
-      "德国": "🇩🇪",
-      "德國": "🇩🇪",
-      DE: "🇩🇪",
-      "法国": "🇫🇷",
-      "法國": "🇫🇷",
-      FR: "🇫🇷",
-      "加拿大": "🇨🇦",
-      CA: "🇨🇦",
-      "澳大利亚": "🇦🇺",
-      "澳洲": "🇦🇺",
-      AU: "🇦🇺",
-      "澳门": "🇲🇴",
-      "澳門": "🇲🇴",
-      MO: "🇲🇴"
-    };
+    var protocols = protocolNames();
 
     function node(kind, name, source, plain) {
       var key = typeof kind === "string" ? kind.toLowerCase() : "";
@@ -795,34 +1269,21 @@
       }
       if (data.preview) data.preview.push(name);
       var tag = name.trim().replace(/^[^\p{L}\p{N}]+/u, "");
-      if (
+      if (/流量|剩[余餘]|[到过過]期|有效期|traffic|bandwidth|data|expir/i.test(tag) &&
+        plan.read(name) ||
         /^(?:剩[余餘]流量|流量剩[余餘]|已用流量|[总總]流量|到期|套餐到期|订阅到期|訂閱到期|有效期至|重置|距[离離]下次重置|expires?\b|remaining traffic|(?:官网|官網|电报群|TG群|Telegram)\s*[:：|])/i
         .test(tag)) {
         data.info++;
-        var capacity =
-          /(?:剩[余餘]流量|流量剩[余餘]|remaining traffic)\s*[:：]?\s*(\d+(?:\.\d+)?\s*(?:[KMGT]i?)?B)\b/i
-          .exec(tag);
-        var date =
-          /(?:到期(?:时间|時間|日期)?|有效期至|expires?(?: on)?)\s*[:：]?\s*(\d{4}[-/.]\d{1,2}[-/.]\d{1,2})/i
-          .exec(tag);
-        for (var [field, hit] of [
-            ["remaining", capacity],
-            ["expiry", date]
-          ]) {
-          if (hit) data.flow[field] = data.flow[field] === undefined || data
-            .flow[field] === hit[1] ? hit[1] : null;
-        }
         return;
       }
-      var flag = /[\u{1f1e6}-\u{1f1ff}]{2}/u.exec(name);
-      var region =
-        /^(香港|台湾|台灣|日本|韩国|韓國|新加坡|美国|美國|英国|英國|德国|德國|法国|法國|加拿大|澳大利亚|澳洲|澳门|澳門|HK|TW|JP|SG|KR|US|UK|GB|DE|FR|CA|AU|MO)(?![a-z])/i
-        .exec(tag);
-      if (flag || region) count(data.regions, flag ? flag[0] : flags[region[1]
-        .toUpperCase()]);
+      var flag = regionFlag(name);
+      if (flag) count(data.regions, flag);
     }
 
     function nodeLine(line) {
+      if (hasKeywords &&
+        /[?&](?:type|network|transport)=(?:grpc|h2|httpupgrade|xhttp|splithttp|kcp|quic)(?:[&#]|$)/i
+        .test(line)) data.uncertain = true;
       var uri = /^([\w-]+):\/\/(\S.*)$/.exec(line);
       if (uri) {
         var kind = uri[1].toLowerCase(),
@@ -840,7 +1301,10 @@
           if (profile) name = displayName(profile[1]);
         } else if (kind === "vmess" && !name) {
           try {
-            name = JSON.parse(decode(body.split("?", 1)[0])).ps;
+            var record = JSON.parse(decode(body.split("?", 1)[0]));
+            name = record.ps;
+            if (/^(?:grpc|h2|kcp|quic|httpupgrade|xhttp)$/i.test(record.net))
+              data.uncertain = true;
           } catch (e) {}
         } else if (kind === "ssr" && !name) {
           var remark = /[?&]remarks=([^&]+)/.exec(decode(body));
@@ -877,11 +1341,14 @@
           .test(policy)) {
           policy = "自定义";
         }
+        if (data.originalPolicies.size < 12 && policy !== "自定义" && !
+          /[,{}$&\x7f]|^reject-(?:drop|tinygif)$/i.test(policy)) data
+          .originalPolicies.add(policy);
         if (/^(?:direct|reject|proxy|reject-drop|reject-tinygif)$/i.test(
             policy)) policy = policy.toUpperCase();
         if (data.policies.size < 12 || data.policies.has(policy)) count(data
           .policies, policy);
-        else data.many = true;
+        else data.otherPolicies++;
       }
       if (!match || match.length > 512) data.preview = null;
       if (data.preview) data.preview.push(match);
@@ -895,6 +1362,12 @@
       var s = unquote(row.replace(/^\{#.*?#\}\s*/, "").replace(/^-\s+/, "")
         .replace(/\s+#.*$/, ""));
       if (!s) return;
+      if (ruleKeys && data.preview) {
+        if (ruleKeys.has(row)) {
+          if (!data.duplicates) data.duplicates = new Set();
+          data.duplicates.add(data.total);
+        } else ruleKeys.add(row);
+      }
       var comma = s.indexOf(",");
       if (comma < 0) {
         if (
@@ -946,9 +1419,20 @@
       if (server) {
         var list = Array.isArray(obj) ? obj : obj.proxies || obj.servers ||
           obj.outbounds;
+        if (!Array.isArray(obj))
+          for (var k of Object.keys(obj)) metadata(k, obj[k]);
         if (!list && obj.ps && obj.add) list = [obj];
+        if (obj["proxy-providers"] && typeof obj["proxy-providers"] ===
+          "object") {
+          list = Array.isArray(list) ? list.slice() : [];
+          for (var provider of Object.values(obj["proxy-providers"])) {
+            if (provider?.type === "inline" && Array.isArray(provider
+              .payload)) {
+              for (var item of provider.payload) list.push(item);
+            } else data.partial = true;
+          }
+        }
         if (!Array.isArray(list)) return false;
-        if (obj["proxy-providers"]) data.partial = true;
         for (var entry of list) {
           if (typeof entry === "string") {
             nodeLine(entry);
@@ -963,8 +1447,10 @@
           if (obj.outbounds &&
             /^(direct|freedom|reject|block|blackhole|dns|selector|urltest)$/i
             .test(kind)) continue;
+          if (/(?:grpc|xhttp|quic|kcp|httpupgrade)/i.test(entry.network ||
+              entry.streamSettings?.network || "")) data.uncertain = true;
           node(kind, entry.name || entry.ps || entry.remarks || entry.tag, obj
-            .proxies ? "Clash / Stash" :
+            .proxies || obj["proxy-providers"] ? "Clash / Stash" :
             entry.ps && entry.add ? "VMess JSON" : obj.servers && entry
             .method ? "SIP008" : "JSON", false);
         }
@@ -1015,8 +1501,72 @@
       }
       node(item.type, item.name, "Clash / Stash", false);
     }
-
+    // 把明确声明为 inline 的 payload 交给同一个列表扫描器。忽略远程 URL 和嵌套选项。
     function yamlNodes(lines) {
+      if (!/^proxy-providers\s*:/im.test(text) && !
+        /^(?:title|name|description|updated|author|homepage|version):/im.test(
+          text)) return yamlList(lines);
+      var inside = false,
+        level = 0,
+        prop = 0,
+        inline = false,
+        payload = [],
+        collecting = false;
+
+      function finishProvider() {
+        if (inline && payload.length) yamlList(payload);
+        else if (level) data.partial = true;
+        payload = [];
+        prop = 0;
+        inline = collecting = false;
+      }
+      for (var line of lines) {
+        if (!line || /^\s*#/.test(line)) continue;
+        if (/^\S/.test(line)) {
+          if (inside) finishProvider();
+          level = 0;
+          inside = /^proxy-providers\s*:/i.test(line);
+          var meta = /^([a-z][\w-]*):\s*(.+)$/i.exec(line);
+          if (meta && meta[2].length < 512) metadata(meta[1], unquote(meta[
+            2]));
+          continue;
+        }
+        if (!inside) continue;
+        var depth = line.search(/\S/);
+        if (depth < 0) continue;
+        if (!level || depth <= level) {
+          if (level) finishProvider();
+          level = depth;
+          var compact = /^\s*[^:]+:\s*\{(.+)\}\s*(?:#.*)?$/.exec(line);
+          if (compact)
+            for (var field of fields(compact[1])) {
+              if (/^["']?type["']?\s*:\s*["']?inline["']?$/i.test(field))
+                inline = true;
+              var list = /^["']?payload["']?\s*:\s*(\[.*\])$/i.exec(field);
+              if (list) payload.push("proxies: " + list[1]);
+            }
+          continue;
+        }
+        if (!prop) prop = depth;
+        if (collecting && (depth > prop || depth === prop && /^\s*-/.test(
+            line))) {
+          payload.push(line);
+          continue;
+        }
+        if (depth !== prop) continue;
+        collecting = false;
+        if (/^\s*type:\s*["']?inline["']?\s*(?:#.*)?$/i.test(line)) inline =
+          true;
+        if (/^\s*payload\s*:/i.test(line)) {
+          payload.push(line.trimStart().replace(/^payload/i, "proxies"));
+          collecting = true;
+        }
+      }
+      if (inside) finishProvider();
+      yamlList(lines);
+    }
+
+    function yamlList(lines) {
       var open = false,
         indent, current, propertyIndent;
 
@@ -1026,10 +1576,10 @@
       }
       for (var line of lines) {
         if (!line.trim() || /^\s*#/.test(line)) continue;
-        if (/^proxy-providers\s*:/i.test(line)) data.partial = true;
         if (/^proxies\s*:/i.test(line)) {
           flush();
           var inline = /^proxies\s*:\s*\[(.*)\]\s*(?:#.*)?$/i.exec(line);
+          indent = undefined;
           open = !inline;
           if (inline) {
             for (var record of fields(inline[1]))
@@ -1039,6 +1589,9 @@
           continue;
         }
         if (!open) continue;
+        if (hasKeywords &&
+          /\bnetwork\s*:\s*["']?(?:grpc|h2|httpupgrade|xhttp|kcp|quic)\b/i
+          .test(line)) data.uncertain = true;
         if (/^[^\s-]/.test(line)) {
           flush();
           open = false;
@@ -1084,8 +1637,15 @@
       if (head && !/^(?:#|;|\/\/)/.test(head)) break;
       first = end < 0 ? text.length : end + 1;
     }
-    if (!server && first <= 16384) data.header = text.slice(0, first);
+    if (first <= 16384) data.header = text.slice(0, first);
     text = text.slice(first).trim();
+    if (server && first && text.length >= 12 && !/[.:,#]/.test(text)) {
+      var decoded = decode(text);
+      if (decoded) {
+        text = decoded.trim();
+        wrapped = true;
+      }
+    }
     if (/^(?:\{(?!#)|\[\s*["{\]])/.test(text)) {
       try {
         if (jsonSource(JSON.parse(text))) return finish();
@@ -1099,7 +1659,17 @@
       data.limited = limit;
       data.partial = true;
     }
-    if (server && /^proxies\s*:/im.test(text)) yamlNodes(lines);
+    if (!server && !data.limited && /^(?:0\.0\.0\.0|127\.0\.0\.1|::)[ \t]/m
+      .test(text)) {
+      var hosts = HostsBlockRows(text);
+      if (hosts) {
+        for (var row of hosts) ruleLine(row);
+        data.format = "Hosts";
+        return finish();
+      }
+    }
+    if (server && /^(?:proxies|proxy-providers)\s*:/im.test(text)) yamlNodes(
+      lines);
     else {
       var area = "",
         yaml = !server && /^(?:payload|rules):/mi.test(text);
@@ -1144,16 +1714,57 @@
     return finish();
 
     function finish() {
+      var values = plan && plan.result();
+      if (values) {
+        var left = values.remaining;
+        if (left === undefined && values.used !== undefined && values
+          .total !== undefined) left = values.total - values.used;
+        if (left !== undefined) {
+          var unit = 0;
+          while (left >= 1024 && unit < 4) {
+            left /= 1024;
+            unit++;
+          }
+          data.flow.remaining = Number(left.toFixed(2)) + ["B", "KB", "MB",
+            "GB", "TB"
+          ][unit];
+        }
+        data.flow.expiry = values.day;
+      }
       var format = data.format || (formats.size === 1 ? formats.values()
-        .next().value :
-        server ? "混合订阅" : formats.size ? "规则列表" :
-        data.counts.size > 1 ? "域名与 IP" : data.counts.has("IP") ? "IP 列表" :
-        "域名列表");
-      data.format = (wrapped ? "Base64 · " : "") + format;
+      .next().value : "");
+      if (format === "规则列表" || format === "代理配置" || format === "URI") format =
+        "";
+      data.format = [wrapped && "Base64", format].filter(Boolean).join(" / ");
       return data;
     }
   }
 
+  function selector(key, label, description, options) {
+    var current = String(resource.link || "").split("#").slice(1).join("#")
+      .split("&").find(p => p.startsWith(key + "="));
+    if (current && key.startsWith("node-")) {
+      var value = current.slice(key.length + 1);
+      if (value && /^[a-z0-9-]{1,16}$/i.test(value) && !options.some(o => o
+          .value === value))
+        options.push({
+          label: value + "（当前未识别）",
+          value
+        });
+    }
+    return {
+      type: "select",
+      key,
+      label,
+      description,
+      value: "",
+      options: [{
+        label: key.startsWith("node-") ? "全部" : "不更改",
+        value: ""
+      }].concat(options)
+    };
+  }
+
   function _overrideOptions() {
     return [{
         label: "沿用来源",
@@ -1594,7 +2205,7 @@
               type: "text",
               key: "flow",
               label: "手填流量",
-              description: "无流量响应头时自动读取信息节点。flow 可填到期日或 到期日:总量:已用量（GB）。",
+              description: "无流量响应头时，自动从订阅提示中读取流量和到期日。flow 可填到期日或 到期日:总量:已用量（GB）。",
               placeholder: "2027-06-30:1000:54"
             }
           ])
@@ -1826,13 +2437,43 @@
     title: "⚙️ 高级设置",
     items: conversion.concat(_userAgentItems())
   });
+  // 快捷选择只生成已有的 inhn 参数。排除项、变量及含凭据的地址不进入选项。
+  if (!saving && resourceType === "rewrite" && build >= 993 && typeof resource
+    .content === "string" && !/[#&]inhn=/.test(resource.link || "")) {
+    var hosts = new Set(),
+      sample = resource.content.slice(0, 65537);
+    for (var row of sample.split("\n").slice(0, sample.length > 65536 ? -1 :
+        undefined)) {
+      var declared = /^\s*hostname\s*=\s*(?:%[a-z]+%\s*)?(.+)$/i.exec(row);
+      if (!declared || declared[1].length > 8192) continue;
+      for (var text of declared[1].split(",")) {
+        var host = text.trim().replace(/:\d+$/, "");
+        if (/^(?!-)[a-z0-9_.*?-]{1,128}\.[a-z0-9_-]+$/i.test(host) && !
+          /[a-z0-9_-]{28,}/i.test(host)) hosts.add(host);
+        if (hosts.size >= 32) break;
+      }
+      if (hosts.size >= 32) break;
+    }
+    if (hosts.size > 1) sections.push({
+      type: "group",
+      title: "⚡️ 快捷选择",
+      items: [
+        selector("pick-host", "选用主机名", "保存为保留主机名 inhn，按关键词匹配。手填主机名优先。",
+          Array.from(hosts, value => ({
+            label: value,
+            value
+          })))
+      ]
+    });
+  }
   if (resourceType === "rewrite" && typeof resource.content === "string" &&
     resource.content &&
     (resource.content.includes("#!") || resource.content.includes("[") &&
       /\[\s*argument\s*\]/i.test(resource.content) ||
       resource.content.includes("arguments:") || resource.content.includes(
         "arguments-version:"))) {
-    var items = _moduleItems(resource.content);
+    var argInfo = new Map();
+    var items = _moduleItems(resource.content, argInfo);
     if (items.length) {
       // 只隐藏所有引用都能确定与本次转换无关的参数。未知或混合用途保留。
       var unused = Object.create(null),
@@ -1875,6 +2516,15 @@
           title: "🧩 模块设置",
           items: editable
         }] : [];
+      // 分组和控件类型确定后再附加说明，避免说明文字影响 0/1 选项的显示方式。
+      if (argInfo.size) {
+        for (var group of moduleGroups)
+          for (var control of group.items) {
+            var binding = control.binding;
+            if (binding.source === "qx" && argInfo.has(binding.name)) control
+              .description = argInfo.get(binding.name);
+          }
+      }
       var schema = {
         version: 2,
         sections: moduleGroups.concat(sections)
@@ -1898,7 +2548,7 @@
 $parser.hashToUI = function(hash) {
   hash = hash || "";
 
-  var schema = $parser.hashSchema();
+  var schema = arguments[1] || $parser.hashSchema("preview", hash);
   var definitions = schema.fullSections || schema.sections;
   var allItems = Object.create(null);
   definitions.forEach(function(g) {
@@ -1907,6 +2557,37 @@
     });
   });
 
+  // 本地首行只回填能安全迁移的普通字段。不可把文件正文中的脚本、凭据或未知项提升为路径参数。
+  var local = typeof $resource === "object" && $resource;
+  var inherited = false,
+    omitted = false;
+  if (!hash && local && local.link && !/^(?:https?):\/\//i.test(local.link) &&
+    !local.link.includes("#") &&
+    typeof local.content === "string" && local.content &&
+    typeof $environment === "object" && $environment &&
+    Number(String($environment.version || "").split("build")[1]) >= (local
+      .type === "rewrite" ? 991 : 993)) {
+    var first = /^[^\n]*/.exec(local.content)[0].trim();
+    if (/^#[ \t]*[a-z][\w-]*=/i.test(first)) {
+      inherited = true;
+      hash = first.slice(1).split("&").filter(function(part) {
+        var eq = part.indexOf("="),
+          key = part.slice(0, eq).trim();
+        if (eq > 0 && allItems[key] &&
+          /^(?:in|out|inhn|outhn|regex|regout|policy|pset|hide|del|ntf|cnt|info|emoji|sort|type|dst)$/
+          .test(key)) {
+          try {
+            var value = decodeURIComponent(part.slice(eq + 1));
+            if (value.length <= 512 && !
+              /[\x00-\x1f\x7f\u2028\u2029]|:\/\/|(?:token|secret|password|auth|key)\s*[:=]|[a-z0-9_-]{28,}/i
+              .test(value)) return true;
+          } catch (e) {}
+        }
+        if (part) omitted = true;
+        return false;
+      }).join("&");
+    }
+  }
   var pairs = hash.split("&");
   var values = Object.create(null);
   var unknown = [];
@@ -1920,6 +2601,10 @@
     if (!p) return;
     var eq = p.indexOf("=");
     var k = eq < 1 ? "" : p.substring(0, eq).trim();
+    if (k === "pick-policy" || k === "pick-host") {
+      unknown.push(p);
+      return;
+    }
     if (k.startsWith("arg.") && !allItems[k]) {
       try {
         k = "arg." + encodeURIComponent(decodeURIComponent(k.slice(4)));
@@ -1981,6 +2666,12 @@
     }
   });
 
+  if (inherited && unknown.length) {
+    omitted = true;
+    unknown.length = 0;
+  }
+  if (arguments[1]) return inherited ? values : null;
+
   // 单选项携带对应的 UA 参数，保留旧链接中预设与自定义值的组合。
   if (values.UA !== undefined) {
     var defaultUA = values.UA === "0" &&
@@ -2120,8 +2811,14 @@
         });
       }
     }
+    if (inherited) info.push({
+      type: "info",
+      label: "文件首行参数",
+      description: omitted ?
+        "修改后以路径参数为准。首行中未显示的选项不会复制到路径。" : "修改后，以上设置随路径保存，优先于文件首行。"
+    });
     if (info.length) {
-      var title = rewrite ? "📦 模块信息" : build < 993 ? "📋 设置说明" :
+      var title = rewrite ? "📦 模块概览" : build < 993 ? "📋 设置说明" :
         server ? "📦 订阅概览" : "📦 规则集概览";
       sections.splice(moduleGroups, 0, {
         type: "group",
@@ -2162,6 +2859,29 @@
     return page;
   }
 
+  function stat(label, count, unit) {
+    return count ? label + " " + count + " " + (unit || "条") : "";
+  }
+  // 普通统计短项每行最多三项。地区分布交给系统换行。
+  function statLines(parts) {
+    var items = parts.filter(Boolean),
+      lines = [];
+    for (var start = 0; start < items.length;) {
+      var end = start,
+        width = 0;
+      while (end < items.length && end - start < 3) {
+        var size = items[end].replace(/[\u{1f1e6}-\u{1f1ff}]{2}/gu, "xxx")
+          .replace(/[^\x00-\x7f]/g, "xx").length;
+        if (end > start && width + 4 + size > 40) break;
+        width += size + (end > start ? 4 : 0);
+        end++;
+      }
+      lines.push(items.slice(start, end).join(" ｜ "));
+      start = end;
+    }
+    return lines.join("\n");
+  }
+
   function sourceInfo(data) {
     var rows = [];
 
@@ -2175,11 +2895,19 @@
       rows.push(item);
     }
 
-    function distribution(map, max) {
-      var parts = Array.from(map).sort((a, b) => b[1] - a[1]);
-      return parts.slice(0, max).map(pair => pair[0] + " " + pair[1]).join(
-          " · ") +
-        (parts.length > max ? " 等" : "");
+    function sortedCounts(map) {
+      return Array.from(map).sort((a, b) => b[1] - a[1]);
+    }
+
+    function distribution(map, unsupported) {
+      return sortedCounts(map).map(([label, n]) => stat(label, n) + (
+        unsupported?.has(label) ? " ❌" : ""));
+    }
+
+    function regionText(map) {
+      // 国旗、数量和分隔线用窄不换行空格连接，允许在分隔线后换行。
+      return sortedCounts(map).map(([flag, n]) => flag + "\u202f" + n +
+        "\u202f条").join("\u202f|\u2009");
     }
     if (data.header) {
       var meta = Object.create(null);
@@ -2221,46 +2949,59 @@
     }
     if (!data.total && !data.hints.size) return rows;
     var notes = [];
-    if (data.total) notes.push(distribution(data.counts, 7));
+    if (data.total) {
+      notes.push(statLines(distribution(data.counts, server ? data.hints :
+        null)));
+    }
+    if (data.disabled) notes.push("按上次保存的开关停用 " + data.disabled + " 条。");
     if (data.limited) notes.push("仅统计前 " + data.limited + " 行可识别的条目。");
-    else if (data.partial) notes.push("仅列出可识别的原文条目。");
-    if (data.hints.size) notes.push((server ? "需单独处理 " : "含特殊规则 ") + Array
-      .from(data.hints).join("、"));
-    if (data.info) notes.push("其中 " + data.info + " 条名称含订阅信息。");
-    if (data.total) add(server ? "原始节点" : "原始规则", (data.partial ? "已识别 " :
-      "") + data.total + " 条",
-      [data.format].concat(notes).join("\n"));
-    else if (notes.length) add("原文概览", "", notes.join("\n"));
+    else if (data.partial && !(server && data.hints.size)) notes.push(
+      "仅统计已识别的条目。");
+    if (!server && data.hints.size) notes.push("含特殊规则 " + Array.from(data
+      .hints).join("、"));
+    if (server && data.hints.has("Tailscale")) notes.push(
+      "Tailscale 请在 VPN 设置中启用。");
+    if (data.total) {
+      var total = (data.partial ? "已识别 " : "") + data.total + " 条";
+      if (server && data.info) total += "（含 " + data.info + " 条订阅提示）";
+      add(server ? "原始节点" : "原始规则", total, notes.join("\n"));
+    } else if (notes.length) add("识别说明", "", notes.join("\n"));
     if (server) {
-      if (data.regions.size) add("名称中的地区", "", distribution(data.regions, 6));
+      if (data.regions.size) add("地区分布", "", regionText(data.regions));
       var flow = data.flow;
-      if (flow.remaining || flow.expiry) add("节点标注", "",
-        [flow.remaining && "剩余 " + flow.remaining, flow.expiry && "到期 " +
-          flow.expiry
-        ].filter(Boolean).join(" · "));
+      if (flow.remaining || flow.expiry) add("套餐信息", "订阅原文",
+        statLines([flow.remaining && "🛜 " + flow.remaining, flow.expiry &&
+          "⌛️ " + flow.expiry
+        ]));
       if (allItems.UA) {
         var opt = allItems.UA.options.find(o => o.value === (values.UA ||
         ""));
         var ua = opt ? opt.label : values.UA === "UA=0" ? "仅 Quantumult X" :
           "自定义";
         add("UA 设置", ua, data.info === data.total && data.total ?
-          "原文仅识别到信息类名称，可核对订阅或尝试切换 UA。" : "");
+          "仅识别到订阅提示，请检查订阅或尝试切换 UA。" : "");
       }
     } else if (data.policies.size) {
-      var policy = distribution(data.policies, 5) + (data.many ? " …" : "");
+      var policy = statLines(distribution(data.policies).concat(stat("其他策略",
+        data.otherPolicies)));
       if (values.policy) {
-        var same = !data.many && data.policies.size === 1 && !data.policies
-          .has("自定义") &&
+        var same = !data.otherPolicies && data.policies.size === 1 && !data
+          .policies.has("自定义") &&
           data.policies.has(values.policy.trim());
         policy += same ? "\n统一策略与原策略一致。" : "\n已设置统一策略，将覆盖原策略。";
       }
       if (values.pset) policy += "\n另有策略映射，按匹配结果调整。";
-      add("原始策略", "", policy);
+      add("策略分布", "", policy);
     }
+    if (data.total && data.format) add("资源格式", data.format);
     // 原文里能复现的关键词筛选才预估。正则作用于转换后的整行，面板不执行正则或脚本。
     var include = values.in || [],
       exclude = values.out || [];
     var combined = include.concat(exclude);
+    if (values["node-region"] || values["node-protocol"]) {
+      add("筛选说明", "", "地区和协议按转换后的节点筛选，保存后查看实际结果。");
+      return rows;
+    }
     if (!combined.length && !values.regex && !values.regout) return rows;
     var exact = data.total && data.preview && !data.partial && !data.hints
       .size &&
@@ -2277,7 +3018,7 @@
         "domain,domain-suffix,domain-keyword,domain-wildcard,host,host-suffix,host-keyword,host-wildcard,ip-cidr6,ip6-cidr,geoip,ip-asn,no-resolve,Shawn,DIRECT," +
         Array.from(data.policies.keys()).join(",") + "," + (values.policy ||
           "");
-      if (data.many || data.policies.has("自定义") || combined.some(t =>
+      if (data.otherPolicies || data.policies.has("自定义") || combined.some(t =>
           /[,\s+*?]/.test(t) || other.toUpperCase().includes(t.toUpperCase())
           )) exact = false;
     }
@@ -2295,13 +3036,32 @@
     var keep = keywords(include),
       drop = keywords(exclude),
       filtered = 0;
-    for (var raw of data.preview) {
-      var match = server ? raw.toUpperCase() : raw;
+    var deleteDuplicates = server && (values.del === true ||
+      /(?:^|&)\s*del=1(?:&|$)/.test(hash));
+    var dedup = deleteDuplicates && !
+      /(?:^|&)(?:emoji|rename|rrname|cap|ptn|npt|suffix)=/.test(hash);
+    var names = dedup && new Set(),
+      repeated = 0;
+    var uncertain = data.uncertain || deleteDuplicates && !dedup;
+    for (var i = 0; i < data.preview.length; i++) {
+      var raw = data.preview[i],
+        match = server ? raw.toUpperCase() : raw;
       if ((include.length && !keep(match)) || (exclude.length && drop(match)))
         filtered++;
+      else if (!uncertain) {
+        if (names) {
+          var key = raw.trim();
+          if (names.has(key)) repeated++;
+          else names.add(key);
+        } else if (data.duplicates?.has(i)) repeated++;
+      }
     }
-    add(server ? "预计保留" : "预计启用", (data.total - filtered) + " 条",
-      "按上次原文和已保存的关键词筛除 " + filtered + " 条。保存并重新打开后更新。");
+    var detail = [stat("关键词筛除", filtered), stat("重复", repeated)].filter(
+      Boolean).join(" ｜ ");
+    add(uncertain ? "关键词命中" : server ? "预计保留" : "预计启用", (data.total -
+        filtered - repeated) + " 条",
+      (detail ? detail + "。" : "") + (uncertain ? "仅按原文统计，实际导入以转换结果为准。" :
+        "按上次原文预估，保存后重开面板更新。"));
     return rows;
   }
 
@@ -2391,8 +3151,8 @@
       }
     }
     var relative = !!allItems["script-base"];
-    if (!info.length && !notes.length && !controls && !relative && !schema
-      .bindings &&
+    if (build < 993 && !info.length && !notes.length && !controls && !
+      relative && !schema.bindings &&
       !/\b(?:echo-response|RULE-SET)\b/i.test(header)) return;
 
     // 统计作者原文，不运行转换器、不读取脚本。大文件只扫描完整的前段行。
@@ -2407,9 +3167,7 @@
       disabled = 0,
       transparent = 0,
       rulesets = 0;
-    var bodies = false,
-      rejects = false,
-      echo = false,
+    var echo = false,
       section = "",
       yaml = "",
       block = false;
@@ -2423,18 +3181,20 @@
       loon: "Loon",
       stash: "Stash"
     } [source];
-    if (!format && /\.(lpx|plugin)(?:[?#]|$)/i.test(resource.link)) format =
-      "Loon";
+    if (values.type === "loon" || values.type === "module") format = values
+      .type === "loon" ? "Loon" : "Surge";
+    if (!format && (/\.(lpx|plugin)$/i.test(String(resource.link || "").split(
+          /[?#]/, 1)[0]) ||
+        /^[ \t]*#!(?:raw-url|plugin-url)\s*=\s*https?:\/\/[^\s?#]+\.(?:lpx|plugin)(?:[?#]|\s|$)/im
+        .test(header))) format = "Loon";
     if (!format && /\.sgmodule(?:[?#]|$)/i.test(resource.link)) format =
       "Surge";
     for (var raw of sample.split("\n")) {
       var row = raw.trim();
       // 常见原生拦截及跳转行无需再检查插件段落、脚本和主机名语法。
-      var simple = !block && row[0] === "^" &&
-        /^\S+\s+url\s+(reject(?:-[\w-]+)?|30[27])(?:\s|$)/i.exec(row);
-      if (simple) {
+      if (!block && row[0] === "^" &&
+        /^\S+\s+url\s+(?:reject(?:-[\w-]+)?|30[27])(?:\s|$)/i.test(row)) {
         urls++;
-        if (simple[1].length > 3) rejects = true;
         continue;
       }
       if (!row || /^(#|;|\/\/)/.test(row)) continue;
@@ -2501,10 +3261,6 @@
       } else continue;
       if (!format && /^(?:request|response)\s+if\s+/i.test(row)) format =
         "Loon";
-      if (/\breject(?:\b|_)/i.test(row)) rejects = true;
-      if (section === "[body rewrite]" || yaml === "body-rewrite" ||
-        /(?:-body\b|\bjson\.|requires[-_]body\s*=\s*true)/i.test(row))
-        bodies = true;
       // 完整写法的第一个 echo-response 后面是响应头，第二个后面才是正文位置。
       var echoRef =
         /\surl(?:-and-header)?\s+echo-response\s+(?:\S.*?\s+echo-response(?:\s+|$))?(.*)$/i
@@ -2524,33 +3280,42 @@
         domains.push(domain);
       }
     }
-    var stats = [];
-    if (urls) stats.push("重写 " + urls);
-    if (scripts) stats.push("脚本 " + scripts);
-    if (mitm) stats.push("MITM 主机 " + mitm);
-    if (filters) stats.push("分流 " + filters);
-    if (disabled) stats.push("原文禁用 " + disabled);
-    if (stats.length) notes.unshift(stats.join(" · "));
-    var features = [rejects && "请求拦截", bodies && "正文处理", moduleCount &&
-      moduleCount + " 项模块参数"
-    ].filter(Boolean);
-    if (features.length) notes.push(features.join(" · "));
+    var stats = statLines([stat("重写", urls), stat("脚本", scripts, "项"), stat(
+        "分流", filters),
+      stat("主机", mitm, "个"), stat("参数", moduleCount, "项"), stat("禁用",
+        disabled)
+    ]);
+    if (stats) notes.unshift(stats);
     if (domains.length) notes.push("脚本来源 " + domains.join("、"));
-    if (transparent) notes.push(transparent + " 条透明 URL 改写无法等价转换，已略过。");
+    if (transparent) notes.push("透明 URL 改写 " + transparent + " 条无法等价转换，已略过。");
     if (echo) notes.push("请确认 echo-response 引用的本地响应文件已就位。");
-    if (rulesets) notes.push("含 " + rulesets + " 条规则集引用，请核对是否已单独添加。");
+    if (rulesets) notes.push("规则集引用 " + rulesets + " 条，请核对是否已单独添加。");
     if (relative && !values["script-base"]) notes.push(
       "相对脚本地址可能受重定向影响。保存后可刷新资源或指定脚本目录。");
-    if (partial) notes.push("仅统计原文前段，不代表导入数量。");
-    if (notes.length && (partial || urls !== 1 || moduleCount || scripts ||
-        mitm || filters || transparent || echo || rulesets || relative || (
-          meta.homepage && !links.homepage) || meta.category || meta
-        .requirement || (meta.support && !links.support))) {
-      info.push({
+    if (partial) notes.push("仅统计文件开头的规则，实际导入数量可能不同。");
+    if (build >= 993 && !values.type && !format && /^\[url rewrite\]\s*$/im
+      .test(header) &&
+      /^\S+\s+reject(?:-200|-img|-dict|-array)?\s*$/im.test(header) && !
+      /\.(?:sgmodule|module|snippet)(?:[?#]|$)/i.test(resource.link)) {
+      notes.push("若原文件为 Loon 插件，可在「来源格式」选定，避免仅改参数时丢失匹配方式。");
+    }
+    if (notes.length && (build >= 993 || partial || urls !== 1 ||
+        moduleCount || scripts || mitm || filters || transparent || echo ||
+        rulesets || relative || (meta.homepage && !links.homepage) || meta
+        .category || meta.requirement || (meta.support && !links.support))) {
+      // 主机、参数不属于规则，禁用项已包含在各类规则中。
+      var total = urls + scripts + filters;
+      var summary = {
         type: "info",
-        label: partial ? "原文概览（节选）" : "原文概览",
-        value: format || "重写资源",
+        label: total ? "原始规则" : "模块说明",
         description: notes.join("\n")
+      };
+      if (total) summary.value = (partial ? "已识别 " : "") + total + " 条";
+      info.push(summary);
+      if (format) info.push({
+        type: "info",
+        label: "资源格式",
+        value: format
       });
     }
   }
@@ -2573,6 +3338,17 @@
     });
   });
 
+  // 未修改时不把首行固化进路径。用户主动清空最后一项时，保留显式的空覆盖。
+  var localValues = typeof $resource === "object" && $resource && $resource
+    .link &&
+    !/^(?:https?):\/\//i.test($resource.link) && !$resource.link.includes(
+    "#") && $resource.content ?
+    $parser.hashToUI("", schema) : null;
+  if (localValues && !values.__unknown &&
+    Object.keys(localValues).every(k => JSON.stringify(localValues[k]) ===
+      JSON.stringify(values[k])) &&
+    Object.keys(values).every(k => k === "__unknown" || k in localValues || k
+      .startsWith("arg.") && allItems[k]?.value === values[k])) return "";
   var parts = [];
   var decodedTextKeys = ["script-base", "checkurl", "regex", "regout",
     "policy", "relay", "user-agent"
@@ -2595,6 +3371,12 @@
     if (k === "__unknown") return;
     var v = values[k];
     if (v == null) return;
+    if (k === "pick-policy" || k === "pick-host") {
+      var target = k === "pick-policy" ? "policy" : "inhn";
+      if (v && allItems[target] && !values[target]?.length) parts.push(
+        target + "=" + encodeURIComponent(v));
+      return;
+    }
     if (k === "UA") {
       if (/^(?:UA=[^&]*(?:&user-agent=[^&]*)?|user-agent=[^&]*)$/.test(v))
         parts.push(v);
@@ -2619,8 +3401,9 @@
     } else {
       serialized = String(v);
       if (k === "policy" && !serialized.trim()) return;
-      if (serialized === "" && ["udp", "tfo", "aead", "user-agent"]
-        .includes(k)) return;
+      if (serialized === "" && ["udp", "tfo", "aead", "user-agent",
+          "node-region", "node-protocol"
+        ].includes(k)) return;
       if (decodedTextKeys.includes(k)) serialized = encodeURIComponent(
         serialized);
     }
@@ -2634,6 +3417,8 @@
 
   if (typeof values.__unknown === "string" && values.__unknown) parts.push(
     values.__unknown);
+  if (localValues && !parts.length && Object.keys(localValues).length)
+  return "local=0";
   return parts.join("&").replace(/[, \r\n]/g, encodeURIComponent);
 };
 
@@ -2645,6 +3430,17 @@
 
 
 //
+// 面板入口独立执行。两条路径都取同一套纯函数，不在主流程里加载面板或扫描原文。
+const sourceTools = $parser.hashSchema("helpers")
+const {
+  FlowExpiry,
+  FlowTagFields,
+  HostsBlockRows,
+  NodeHostname,
+  IsIPv4,
+  IsBareIPv6
+} = sourceTools
+
 let version = typeof $environment != "undefined" && $environment ? Number(
   String($environment.version || "").split("build")[1]) : 0
 
@@ -3051,6 +3847,7 @@
 }
 const noticeSeparator = " | "
 const unsupportedProtocolMessage = "Quantumult X 版本暂未支持此协议"
+const unsupportedLoonProtocolMessage = "无法等价转换此 Loon 节点协议"
 var nodeFlow = "",
   headerFlow = ""
 
@@ -3534,56 +4331,7 @@
       text)
   if (schema.version !== 2 && !stash) return text
   moduleIssues = RuleFailureLog()
-  // 参数名区分大小写，原始文本不参与节点改名宏（$type、$index 等）的预处理。
-  var overrides = new Map()
-  if (para.includes("#")) {
-    for (var pair of para.slice(para.indexOf("#") + 1).split("&")) {
-      var pos = pair.indexOf("=")
-      if (pos <= 4 || !pair.startsWith("arg.")) continue
-      var key
-      try {
-        key = decodeURIComponent(pair.slice(4, pos))
-      } catch (err) {
-        continue
-      }
-      if (!overrides.has(key)) overrides.set(key, pair.slice(pos + 1))
-    }
-  }
-  var args = Object.create(null)
-  for (var item of schema.bindings || []) {
-    var {
-      name,
-      source,
-      numeric,
-      validate
-    } = item.binding
-    var raw = overrides.get(name)
-    var value = String(item.value),
-      error = ""
-    if (raw !== undefined) {
-      try {
-        value = decodeURIComponent(raw)
-      } catch (err) {
-        error = item.label + " 的参数编码无效"
-      }
-    }
-    error = error || validate(value)
-    if (error && source != "stash") {
-      if (item.binding.hidden) value = String(item.value)
-      else throw new Error(error)
-    }
-    if (item.type == "switch") value = /^(true|1|yes|on)$/i.test(value) ?
-      "true" : "false"
-    args[name] = {
-      source,
-      value,
-      numeric,
-      toggle: item.type == "switch",
-      error,
-      explicit: raw !== undefined
-    }
-  }
-
+  var args = sourceTools.argumentValues(schema.bindings || [], para)
   if (stash) return StashModuleRewrites(text, args)
   var section = ""
   var expanded = text.split("\n").map(line => {
@@ -3842,6 +4590,16 @@
         return FailResource("模块参数无效。" + err.message)
       }
     }
+    if ((typeQ === "server" || typeQ === "filter") && !PRelay && content0
+      .includes("{{{")) {
+      var own = sourceTools.sourceArguments(content0, typeQ === "server", para,
+        false)
+      if (own) {
+        if (own.error) return FailResource("资源参数无效。" + own.error)
+        if (own.empty) return ""
+        content0 = own.output
+      }
+    }
     var loonLink =
       /^(?:https?:\/\/(?:www\.)?nsloon\.com\/openloon\/|loon:\/\/)import\?(plugin|nodelist|rules|sub)=(.+)$/i
       .exec(link0)
@@ -4408,12 +5166,31 @@
     if (!hasTailscale && !converted && !PNS && !nodeCounts.emptyList && !
       clashProviderEntries.size && !loonRemote?.count &&
       RequestNodeUARetry(body)) return ""
-    if (nodes.length && (Pin0 || Pout0 || Preg || Pregout)) {
+    var region = resourceParams.get("node-region"),
+      protocol = resourceParams.get("node-protocol");
+    if (region && !/^[A-Z]{2}$/.test(region)) region = "";
+    if (protocol && !
+      /^(ss|ssr|trojan|vmess|vless|hy2|anytls|http|https|socks5|mieru)$/.test(
+        protocol)) protocol = "";
+    if (nodes.length && (Pin0 || Pout0 || Preg || Pregout || region ||
+      protocol)) {
+      var labels = protocol && sourceTools.protocolNames();
       var includeName = CompileNodeKeywords(Pin0)
       var excludeName = CompileNodeKeywords(Pout0)
       nodes = filterNodes(node => {
-        if (includeName || excludeName) {
-          var name = NodeTagParts(node)[1].toUpperCase()
+        if (protocol) {
+          var kind = node.split("=", 1)[0].trim().toLowerCase()
+          if (kind == "shadowsocks" && /,\s*ssr-protocol\s*=/i.test(node))
+            kind = "ssr"
+          if (kind == "http" && /,\s*over-tls\s*=\s*true/i.test(node))
+            kind = "https"
+          if (labels[kind]?.toLowerCase() !== protocol) return false
+        }
+        if (includeName || excludeName || region) {
+          var tag = NodeTagParts(node)[1]
+          if (region && sourceTools.regionCode(sourceTools.regionFlag(
+            tag)) !== region) return false
+          var name = tag.toUpperCase()
           if (includeName && !includeName(name) || excludeName &&
             excludeName(name)) return false
         }
@@ -4602,6 +5379,13 @@
   relay = !!PRelay
 } = {}) {
   var reasons = Array.from(nodeSkipped.values())
+  // 只在已有可用结果时静默协议跳过。保留实际跳过总数，避免这类详情占用其他错误的显示位置。
+  if (Pntf0 === 0 && !Pcnt && kept > 0 && !failed && !infoOnly && reasons
+    .length) {
+    reasons = reasons.filter(item => item.reason !==
+      unsupportedProtocolMessage && item.reason !==
+      unsupportedLoonProtocolMessage)
+  }
   var showSummary = Pntf0 == 1
   var showDetails = showSummary || Pcnt
   if (!showDetails) adjustments = []
@@ -4662,8 +5446,9 @@
   details.push(...LoonRemoteDetails(action))
 
   var limit = noticeDetailLimit - Number(!!nodeFlow)
-  details.push(...NoticeFailureDetails(reasons.concat(adjustments), PNS +
-    adjusted, limit - details.length))
+  var detailCount = reasons.reduce((sum, item) => sum + item.count, adjusted)
+  details.push(...NoticeFailureDetails(reasons.concat(adjustments), detailCount,
+    limit - details.length))
   details.push(...issues.slice(0, limit - details.length))
   if (showSummary) {
     if (nodeCounts.unnamed) details.push("补全 " + nodeCounts.unnamed + " 个空节点名。")
@@ -4718,12 +5503,6 @@
     .upload) + values.download, values.expire)
 }
 
-function FlowExpiry(value) {
-  var date = new Date(value + "T00:00:00Z")
-  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) ==
-    value ? date.getTime() / 1000 : NaN
-}
-
 function FlowSummary(total, used, expires, details = []) {
   if (Number.isFinite(total) && Number.isFinite(used) && total > 0 && used >=
     0) {
@@ -4745,74 +5524,14 @@
 
 // 从流量信息节点的名称中仅提取可识别的容量和日期。
 function NodeFlowInfo(nodes) {
-  var values = {},
-    conflict = false
-
-  function add(key, value) {
-    if (!Number.isSafeInteger(value) || value < 0) {
-      conflict = true;
-      return
-    }
-    if (key in values && values[key] != value) conflict = true
-    values[key] = value
-  }
+  var flow = sourceTools.flow()
   for (var row of nodes) {
     if (!/流量|剩[余餘]|[到过過]期|有效期|traffic|bandwidth|data|expir/i.test(row)) continue
-    var tag = NodeTagParts(row)[1]
-    var fields = FlowTagFields(tag)
-    if (fields)
-      for (var [key, value] of fields) add(key, value)
-  }
-  var {
-    used,
-    remaining,
-    total,
-    expiry
-  } = values
-  if (conflict || remaining > total || used > total ||
-    (used !== undefined && remaining !== undefined && total !== undefined &&
-      Math.abs(used + remaining - total) > 1)) return null
-  return FlowInfo(used, remaining, total, expiry)
-}
-
-function FlowTagFields(tag) {
-  if (!tag || tag.length > 256) return
-  var parts = tag.split(/[|｜;；]/)
-  var fields = []
-  for (var part of parts) {
-    var text = part.trim().replace(/^[^\p{L}\p{N}]+/u, "")
-    var date =
-      /^(?:到期(?:时间|時間|日期)?|[过過]期(?:时间|時間|日期)|有效期至|套餐到期|订阅到期|訂閱到期|expires?(?:\s+(?:on|at|date))?|expiry(?:\s+date)?)\s*[:：]?\s*(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:[ T](\d\d?):(\d\d)(?::(\d\d))?)?$/i
-      .exec(text)
-    if (date) {
-      var day = [date[1], date[2].padStart(2, "0"), date[3].padStart(2, "0")]
-        .join("-")
-      var expiry = FlowExpiry(day)
-      if (!Number.isFinite(expiry)) return
-      if (date[4]) {
-        if (+date[4] > 23 || +date[5] > 59 || +date[6] > 59) return
-        expiry = new Date(+date[1], +date[2] - 1, +date[3], +date[4], +date[5],
-          +(date[6] || 0)).getTime() / 1000
-      }
-      fields.push(["expiry", expiry])
-      continue
-    }
-    var capacity =
-      /^(剩[余餘]流量|流量剩[余餘]|已用流量|流量已用|[总總]流量|套餐流量|流量[总總]量|(?:remaining|used|total)\s+(?:traffic|data|bandwidth)|(?:traffic|data|bandwidth)\s+(?:left|remaining|used))\s*[:：]?\s*(\d+(?:\.\d+)?)\s*([KMGT]i?B|B)(?:\s*\/\s*(\d+(?:\.\d+)?)\s*([KMGT]i?B|B))?$/i
-      .exec(text)
-    if (!capacity) return
-    var key = /已用|used/i.test(capacity[1]) ? "used" : /剩|remaining|left/i.test(
-      capacity[1]) ? "remaining" : "total"
-    if (key == "total" && capacity[4]) return
-    fields.push([key, FlowBytes(capacity[2], capacity[3])])
-    if (capacity[4]) fields.push(["total", FlowBytes(capacity[4], capacity[5])])
+    flow.read(NodeTagParts(row)[1])
   }
-  return fields
-}
-
-function FlowBytes(value, unit) {
-  return Math.round(Number(value) * 1024 ** "BKMGT".indexOf(unit[0]
-  .toUpperCase()))
+  var values = flow.result()
+  return values && FlowInfo(values.used, values.remaining, values.total, values
+    .expiry)
 }
 
 function FlowCheck(nodes) {
@@ -6262,14 +6981,16 @@
 
 function IsLoonPlugin() {
   if (forceLoonRewrite) return true
+  if (typeQ === "rewrite" && resourceParams.get("type") === "module")
+  return false
   // 下载时的文件名在缓存重解析中不可见。只将明确的插件标记当作依据。
   if (typeQ == "rewrite") {
     if (loonBody === undefined) loonBody =
-      /^[ \t\uFEFF]*(?:\[\s*argument\s*\]|#!raw-url\s*=\s*https?:\/\/[^\s?#]+\.(?:lpx|plugin)(?:[?#]|\s|$)|(?:request|response)\s+if\s+.*\$\{url\}\s*~=)/im
+      /^[ \t\uFEFF]*(?:\[\s*argument\s*\]|#!(?:raw-url|plugin-url)\s*=\s*https?:\/\/[^\s?#]+\.(?:lpx|plugin)(?:[?#]|\s|$)|(?:request|response)\s+if\s+.*\$\{url\}\s*~=)/im
       .test($resource.content)
     if (loonBody) return true
   }
-  if (/\.(?:lpx|plugin)(?:[?#]|$)/i.test(link0)) return true
+  if (/\.(?:lpx|plugin)$/i.test(link0.split(/[?#]/, 1)[0])) return true
   if (typeQ != "rewrite" || !remoteResource || /\.(?:sgmodule|snippet|module)$/i
     .test(link0.split(/[?#]/)[0])) return false
   return /\.(?:lpx|plugin)$/i.test(responseURL.split(/[?#]/)[0]) ||
@@ -6326,7 +7047,7 @@
   for (var line of lines) {
     if (!/^\s*(?:[#;]|\/\/|$)/.test(line)) break
     var hint = /^\s*#!raw-url\s*=\s*(\S+)\s*$/i.exec(line)
-    var canonical = hint && safe.exec(hint[1])
+    var canonical = hint && safe.exec(hint[1].split(/[?#]/, 1)[0])
     if (link && canonical && canonical[2] && canonical[1].toLowerCase() == link[
         1].toLowerCase()) return canonical[0]
   }
@@ -8620,31 +9341,6 @@
   return rows
 }
 
-function HostsBlockRows(text) {
-  if (!/^[ \t]*(?:0\.0\.0\.0|127\.0\.0\.1|::)[ \t]+\S/m.test(text)) return
-  var result = [],
-    mapped = new Set()
-  for (var line of text.split("\n")) {
-    var body = line.split("#", 1)[0].trim()
-    if (!body || body.startsWith(";")) continue
-    var [address, ...names] = body.split(/\s+/)
-    if (!names.length || !(IsIPv4(address) || address.includes(":") &&
-        IsBareIPv6(address))) return
-    if (!["0.0.0.0", "127.0.0.1", "::"].includes(address)) {
-      for (var name of names) mapped.add(name.toLowerCase())
-      continue
-    }
-    for (var name of names) {
-      if (!name.includes(".") ||
-        /(?:^|\.)localhost\.?$|^localhost\.localdomain\.?$/i.test(name) ||
-        !NodeHostname(name) || IsIPv4(name)) continue
-      result.push(name)
-    }
-  }
-  if (result.length) return result.filter(name => !mapped.has(name
-  .toLowerCase())).map(name => "host," + name + ",reject")
-}
-
 function FlowMapKeys(text) {
   var tokens =
     /"(?:\\[\s\S]|[^"\\])*"|'(?:''|[^'])*'|[\[\]{},]|[a-z][\w-]*(?=\s*:)/gi
@@ -9032,23 +9728,6 @@
   }
 }
 
-function IsBareIPv6(host) {
-  var tail = host.slice(host.lastIndexOf(":") + 1)
-  if (tail.includes(".")) {
-    var octets = tail.split(".")
-    if (octets.length != 4 || octets.some(octet => !/^(?:0|[1-9]\d{0,2})$/.test(
-        octet) || Number(octet) > 255)) {
-      return false
-    }
-    host = host.slice(0, -tail.length) + "0:0"
-  }
-  var halves = host.split("::")
-  if (halves.length > 2) return false
-  var groups = halves.filter(Boolean).flatMap(half => half.split(":"))
-  return groups.every(group => /^[0-9a-f]{1,4}$/i.test(group)) &&
-    (halves.length == 2 ? groups.length < 8 : groups.length == 8)
-}
-
 function HY2QuanX(line) {
   // 原生节点允许不加方括号的 IPv6，最后一个冒号后的数字为端口。
   var m = line.match(/^hysteria2\s*=\s*([^,\s]+):(\d+)\s*,\s*(.*)$/i)
@@ -9094,18 +9773,6 @@
   return Number(value)
 }
 
-function NodeHostname(value) {
-  return typeof value == "string" &&
-    /^(?=.{1,254}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)*[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.?$/i
-    .test(value)
-}
-
-function IsIPv4(host) {
-  var octets = host.split(".")
-  return octets.length == 4 && octets.every(octet => /^(?:0|[1-9]\d{0,2})$/
-    .test(octet) && Number(octet) <= 255)
-}
-
 function NodeHost(host) {
   if (NodeHostname(host) && (!/^\d+(?:\.\d+){3}$/.test(host) || IsIPv4(host)))
     return host
@@ -11325,7 +11992,7 @@
 function Loon2QX(line, source) {
   var protocol = /^[^=]+=\s*([\w-]+)/.exec(line)?.[1].toLowerCase()
   if (["wireguard", "snell", "custom"].includes(protocol)) {
-    return NodeSkip(protocol, "无法等价转换此 Loon 节点协议", true, source)
+    return NodeSkip(protocol, unsupportedLoonProtocolMessage, true, source)
   }
   var {
     type,

```
</details>
