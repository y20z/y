生成时间：2027-01-02 08:52:59（北京时间 UTC+8）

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
-☑️ 资源解析器 ©𝐒𝐡𝐚𝐰𝐧  ⟦2027-01-01 08:04⟧
+☑️ 资源解析器 ©𝐒𝐡𝐚𝐰𝐧  ⟦2027-01-01 22:25⟧
 ----------------------------------------------------------
 🛠 发现 𝐁𝐔𝐆 请反馈: https://t.me/ShawnKOP_Parser_Bot
 ⛳️ 关注 🆃🅶 相关频道: https://t.me/QuanX_API
@@ -32,6 +32,8 @@
 ⦿ in, out, regex, regout 分别为 保留、删除、正则保留、正则删除 节点;
 ⦿ node-region=HK、node-protocol=hy2, 按地区或协议保留节点，可与关键词筛选组合;
 ⦿ build 993+ 节点和分流面板可编辑作者在文件头声明的 #!arg switch、text、select，说明用同名 #!arg info;
+⦿ #!arg title 可选显示标题，#!arg labels 按原选项顺序指定显示名。不改变参数名或实际取值;
+⦿ 分流支持 #!arguments、[Argument] 和 Stash arguments-version: 1 的策略字段引用;
   ❖ in/out 仅对节点名匹配生效, 多参数(逻辑"或")用 "+", 逻辑"与"用 "." 表示;
   ❖ regex/regout 对节点的完整信息进行匹配(类型、端口、加密等);
   ❖ 示范: "in=香港.0\.2倍率+台湾&out=BGP&regex=iplc"
@@ -95,7 +97,7 @@
 ⦿ cdn=1, 将 github 脚本的地址转换成免翻墙 fastly.jsdelivr.net/gh
 ⦿ fcr=1/2/3, 为分流规则添加 force-cellular/multi-interface/multi-interface-balance 参数，强制移动数据/混合数据/负载均衡
 ⦿ via=接口, 为分流规则添加 via-interface 参数, 0 表示 via-interface=%TUN%
-⦿ relay=目标策略名, 批量将节点订阅转换为ip/host规则，用于实现代理链
+⦿ relay=中转策略名, 将落地订阅作为分流添加，按服务器地址生成去重的 host、ip-cidr、ip6-cidr 规则。目标网站分流另设 via=0
 
 3⃣️ 其他参数
 ⦿ build 921+ 的远程 HTTP(S) 资源可用 UA=1，以 Shadowrocket 的 User-Agent 重拉一次
@@ -281,7 +283,7 @@
     return list.concat(text.slice(start).trim());
   }
   // v2 三个入口会被单独提取。声明只在这里读取，主流程也用同一份默认值。
-  function _moduleItems(content, argInfo) {
+  function _moduleItems(content, argInfo, stashRules) {
     var items = [], seen = Object.create(null);
     content = content.replace(/^\uFEFF/, "");
     function scalar(value) {
@@ -364,7 +366,7 @@
         return /^\{.*\}$/.test(entry) ? mapping(entry) : choice(scalar(entry));
       }) : [];
     }
-    if (content.includes("arguments:") && /^http:/m.test(content)) {
+    if (content.includes("arguments:") && (stashRules || /^http:/m.test(content))) {
       var inline = /^arguments:[ \t]*\{(.*)\}[ \t]*(?:#.*)?\r?$/m.exec(content);
       if (inline) {
         fields(inline[1]).forEach(function (pair) {
@@ -415,7 +417,7 @@
       if (pair) descriptions[pair[1]] = pair[2];
     });
     // 大部分模块只有几行声明，不为每条重写创建子串或逐条执行字段解析。
-    var loon = false;
+    var loon = false, titles = new Map(), labels = new Map();
     lines = [];
     for (var at = content.indexOf("#!"); at >= 0; at = content.indexOf("#!", at + 2)) {
       if (content.slice(at, at + 5).toLowerCase() !== "#!arg") continue;
@@ -433,12 +435,13 @@
     lines.forEach(function (line) {
       line = line.trim();
       if (/^\[.+\]/.test(line)) loon = /^\[\s*argument\s*\]/i.test(line);
-      var arg = /^#!arg\s+(switch|text|select|number|integer|url|info)\s+([^\s=]+)\s*=\s*(.*)$/i.exec(line);
+      var arg = /^#!arg\s+(switch|text|select|number|integer|url|info|title|labels)\s+([^\s=]+)\s*=\s*(.*)$/i.exec(line);
       if (arg) {
         var type = arg[1].toLowerCase();
-        if (type === "info") {
-          // 说明可写在同名参数之前或之后，取首条非空说明，不创建参数。
-          if (arg[3] && !argInfo.has(arg[2])) argInfo.set(arg[2], arg[3]);
+        if (type === "info" || type === "title" || type === "labels") {
+          // 可选展示信息不占参数名。先后顺序不限，同名取首条非空内容。
+          var target = type === "info" ? argInfo : type === "title" ? titles : labels;
+          if (arg[3] && !target.has(arg[2])) target.set(arg[2], arg[3]);
           return;
         }
         var values = type === "select" ? arg[3].split(/\s*\|\s*/).filter(Boolean) : [arg[3]];
@@ -468,6 +471,20 @@
         add("loon", plugin[1], spec);
       }
     });
+    // 单独声明显示名，保留旧资源中冒号、等号等字符的原义。
+    if (!titles.size && !labels.size) return items;
+    for (var item of items) {
+      var binding = item.binding, key = binding.name;
+      if (titles.has(key)) {
+        item.label = titles.get(key);
+        binding.customTitle = true;
+      }
+      if (item.type !== "select" || !labels.has(key)) continue;
+      var names = labels.get(key).split("|").map(s => s.trim());
+      if (names.length !== item.options.length || names.includes("") || new Set(names).size !== names.length) continue;
+      for (var i = 0; i < names.length; i++) item.options[i].label = names[i];
+      binding.customLabels = true;
+    }
     return items;
 
     function choice(value) { return { label: value, value: value }; }
@@ -501,38 +518,111 @@
         else throw new Error(error)
       }
       if (item.type == "switch") value = /^(true|1|yes|on)$/i.test(value) ? "true" : "false"
-      args[name] = { source, value, numeric, toggle: item.type == "switch", error, explicit: raw !== undefined, label: item.label }
+      args[name] = { name, source, value, defaultValue: item.value, numeric, toggle: item.type == "switch", error, explicit: raw !== undefined, label: item.label }
     }
 
     return args
   }
 
-  // 节点和分流仅处理文件头明确声明的 #!arg。限制作用位置，绝不对全文进行模板替换。
-  function sourceArguments(text, server, link, preview) {
-    if (!text.includes("{{{") || !/#!arg[ \t]/i.test(text.slice(0,16384))) return;
+  // 三类资源共用声明、校验和参数保存。节点与分流只在明确的字段位置展开。
+  function hasSourceArgs(text, server) {
+    var head = text.slice(0,16384).replace(/^\uFEFF/,"");
+    return /#!arg(?:[ \t]|uments[ \t]*=)|^[ \t]*\[[ \t]*argument[ \t]*\]/im.test(head) ||
+      !server && /^arguments-version:[ \t]*1[ \t]*(?:#.*)?$/m.test(head);
+  }
+  function sourceArguments(text, server, link, preview, forcePolicy) {
+    if (!(text.includes("{{{") || text.includes("${")) || !hasSourceArgs(text,server)) return;
+    var header = text.slice(0,16384).replace(/^\uFEFF/,"");
+    if (text.length > 16384 && text[16384] !== "\n") header = header.slice(0,Math.max(0,header.lastIndexOf("\n")));
+    var stash = !server && /^arguments-version:[ \t]*1[ \t]*(?:#.*)?$/m.test(header) && /^arguments:/m.test(header);
     var declarations = [], hints = new Map();
-    var header = text.slice(0,16384);
-    if (text.length > header.length && text[header.length] !== "\n") header = header.slice(0,Math.max(0,header.lastIndexOf("\n")));
-    for (var line of header.split("\n")) {
-      if (!/^\s*(?:[#;]|\/\/|$)/.test(line)) break;
-      if (/^\s*#!arg[ \t]+(?:switch|select|text|info)\s+/i.test(line) && line.length <= 1024) declarations.push(line);
+    if (!stash) {
+      var inHeader = true, inArgs = false;
+      for (var line of header.split("\n")) {
+        if (inHeader && /^\s*(?:[#;]|\/\/|$)/.test(line)) {
+          if (/^\s*#!arg(?:[ \t]+(?:switch|select|text|info|title|labels)\s+|uments(?:-desc)?[ \t]*=)/i.test(line) &&
+              line.length <= 4096) declarations.push(line);
+          continue;
+        }
+        inHeader = false;
+        if (/^\s*\[/.test(line)) {
+          inArgs = /^\s*\[\s*argument\s*\]\s*(?:[#;]|\/\/|$)/i.test(line);
+          if (inArgs) declarations.push("[Argument]");
+        } else if (inArgs && !/^\s*(?:[#;]|\/\/)/.test(line) && line.length <= 4096) declarations.push(line);
+      }
+      if (!declarations.length) return;
     }
-    if (!declarations.length) return;
-    var items = _moduleItems(declarations.join("\n"), hints);
+    var items = _moduleItems(stash ? header : declarations.join("\n"),hints,stash);
+    if (!items.length) return;
     var args = argumentValues(items,link,true);
+    var surgeRules = !server && !stash && items.some(it => it.binding.source === "surge");
     var section = "", disabled = 0, enabled = 0, error = "", used = new Set();
     var budget = Math.max(1048576, text.length * 2);
-    var output = text.replace(/^[^\r\n]*\{\{\{[^\r\n]*$|^[ \t]*\[[\w -]+\][ \t]*$/gm, function (line) {
-      var heading = /^\s*\[([\w -]+)\]\s*$/.exec(line);
-      if (heading) { section = heading[1].trim().toLowerCase(); return line; }
-      if (section && !(server ? /^(server_local|proxy)$/ : /^(rule|rules|filter_local)$/).test(section)) return line;
+    // 只接受与声明来源匹配的引用。Loon 的运行时变量和 Stash 的其它配置段保持原样。
+    function lookup(token) {
+      var triple = token.startsWith("{{{");
+      var key = triple ? token.slice(3,-3) : token.slice(stash ? "${args.".length : 2,-1);
+      var arg = args[key];
+      if (!arg) return;
+      if (triple) return arg.source === "qx" || arg.source === "surge" ? arg : undefined;
+      if (stash) return token.startsWith("${args.") && arg.source === "stash" ? arg : undefined;
+      if (arg.source === "loon") return arg;
+    }
+    var rows = stash ? /^(?:[\w-]+[ \t]*:|[ \t]*-[ \t]+[^\r\n]*\$\{args\.)[^\r\n]*/gm :
+      /^(?:[^\r\n]*(?:\{\{\{|\$\{)[^\r\n]*|[ \t]*\[[\w -]+\][ \t]*(?:(?:[#;]|\/\/)[^\r\n]*)?)/gm;
+    var output = text.replace(rows, expandRow);
+    function expandRow(line) {
+      if (stash) {
+        var area = /^([\w-]+)[ \t]*:/.exec(line);
+        if (area) {
+          section = area[1];
+          // 行内数组只处理带引号的规则标量。未识别的 YAML 仍按原文交给分流转换器。
+          var list = section === "rules" && line.includes("${args.") && /^rules[ \t]*:\s*\[(.*)\](\s*(?:#.*)?)$/.exec(line);
+          if (!list) return line;
+          var values = fields(list[1]);
+          if (!values.every(v => /^(?:"(?:\\.|[^"\\])*"|'(?:''|[^'])*')$/.test(v))) return line;
+          var expanded = values.map(v => expandRow("- " + v)).filter(Boolean).map(v => v.slice(2));
+          return "rules: [" + expanded.join(", ") + "]" + list[2];
+        }
+        if (section !== "rules") return line;
+      } else {
+        var heading = /^\s*\[([\w -]+)\]/.exec(line);
+        if (heading) { section = heading[1].trim().toLowerCase(); return line; }
+        if (section && !(server ? /^(server_local|proxy)$/ : /^(rule|rules|filter|filter_local)$/).test(section)) return line;
+      }
       var row = line.trim();
       if (!row || /^(?:[#;]|\/\/)/.test(row)) return line;
-      var gate = /^\{\{\{([^{}\s]+)\}\}\}\s*/.exec(row);
+      var prefix = "";
+      if (!server) {
+        var lead = stash ? /^[ \t]*-[ \t]+['"]?/.exec(line) : /^\{#.*?#\}\s*/.exec(row);
+        if (lead) {
+          prefix = lead[0];
+          row = (stash ? line : row).slice(prefix.length);
+        }
+      }
+      // Surge 可把整个类型字段写成参数，例如 RULE-SET，或用 # 注释掉这一条。
+      // 预览禁用行时按声明的类型读取，保证再次编辑时仍能回填同一条规则的参数。
+      var off = false;
+      var gate = /^(\{\{\{[^{}]+\}\}\}|\$\{[^{}\s]+\})\s*/.exec(row);
       if (gate) {
-        var toggle = args[gate[1]];
-        if (!toggle?.toggle) return line;
-        row = row.slice(gate[0].length);
+        var toggle = lookup(gate[1]);
+        var rest = row.slice(gate[0].length);
+        if (surgeRules && toggle?.source === "surge" && !toggle.toggle &&
+            (rest.startsWith(",") || /^[a-z][\w-]*\s*,/i.test(rest))) {
+          used.add(toggle.name);
+          off = toggle.value.trim() === "#";
+          if (off && !preview) { disabled++; return ""; }
+          var kind = (off ? toggle.defaultValue : toggle.value).trim();
+          // 有的来源在已有类型前只放空串或 #。禁用时仍允许在面板编辑策略。
+          if (off && kind === "#") kind = "";
+          if (toggle.error || (rest.startsWith(",") ? !off && !/^[a-z][\w-]{0,63}$/i.test(kind) : kind !== "")) return line;
+          row = kind + rest;
+          gate = null;
+        } else {
+          if (!toggle?.toggle) return line;
+          row = rest;
+          off = toggle.value === "false";
+        }
       }
       var start = -1, end = row.length, uri = false, policy = false;
       if (server) {
@@ -543,28 +633,50 @@
           if (tag && !row.slice(tag.index+tag[0].length).includes(",")) start = tag.index+tag[0].length;
         } else if (!gate || !/^(?:ssr?|vmess|vless|trojan|hysteria2|hy2|anytls|any|mierus?|https?|socks5?|ssocks):\/\/\S+/i.test(row)) return line;
       } else {
-        var rule = /^(?:(?:host|domain)(?:-keyword|-suffix|-wildcard)?|ip-cidr6?|ip6-cidr|geoip|ip-asn|user-agent)\s*,[^,"']+,\s*|^(?:final|match)\s*,\s*/i.exec(row);
+        var rule = /^(?:(?:host|domain)(?:[-_](?:keyword|suffix|wildcard|regex))?|ip[-_]cidr6?|ip6[-_]cidr|geoip|ip[-_]asn|user[-_]agent|rule-set|url[-_]regex)\s*,(?:[^,"']+|"[^"]*"\s*|'[^']*'\s*)(?:,\s*|$)|^(?:final|match)\s*,\s*/i.exec(row);
+        if (!rule && /^(?:OR|AND|NOT)\s*,/i.test(row)) rule = /^(?:OR|AND|NOT)\s*,\s*\(\s*(?:\([^()]+\)\s*,\s*)*\([^()]+\)\s*\)\s*(?:,\s*|$)/i.exec(row);
+        if (!rule && surgeRules && off && preview && row[0] === ",") rule = /^,[^,]+,\s*/.exec(row);
         if (rule) {
-          var slot = /^(\{\{\{[^{}\s]+\}\}\})(?=\s*(?:,|$))/.exec(row.slice(rule[0].length));
-          if (slot) { start = rule[0].length; end = start + slot[1].length; policy = true; }
+          var head = rule[0];
+          if (surgeRules && head.includes("{{{")) {
+            // 只在已识别的分流匹配字段内展开，不替换说明、脚本和其他配置段。
+            var logical = /^(?:OR|AND|NOT)\s*,/i.test(head);
+            head = head.replace(/\{\{\{[^{}]+\}\}\}/g, function (token) {
+              var arg = lookup(token);
+              if (arg?.source !== "surge") return token;
+              used.add(arg.name);
+              var value = arg.value;
+              if (arg.error || !value.trim() || value.length > 4096 || /[,;{}#"']|(?:^|\s)\/\//.test(value) ||
+                  logical && /[()]/.test(value) || /\s/.test(value) && !/^user[-_]agent\s*,/i.test(head)) return token;
+              budget -= Math.max(0,value.length - token.length);
+              if (budget < 0) { error ||= "参数展开内容过长"; return token; }
+              return value;
+            });
+            row = head + row.slice(rule[0].length);
+          }
+          var slot = /^(["']?)(\{\{\{[^{}]+\}\}\}|\$\{[^{}\s]+\})\1(?=\s*(?:,|$|[#;]|\/\/|['"]\s*(?:#|$)))/.exec(row.slice(head.length));
+          if (slot) {
+            start = head.length + slot[1].length;
+            end = start + slot[2].length;
+            policy = true;
+          }
         } else if (!gate || !/^(?:(?:host|domain)(?:-keyword|-suffix|-wildcard)?|ip-cidr6?|ip6-cidr|geoip|ip-asn)\s*,/i.test(row)) return line;
       }
-      var off = false;
       if (gate) {
-        used.add(gate[1]);
+        used.add(toggle.name);
         if (toggle.error) error ||= toggle.error;
-        off = toggle.value === "false";
       }
-      if (start >= 0 && row.includes("{{{",start)) {
+      if (start >= 0) {
         var field = row.slice(start,end), size = 0;
-        var changed = field.replace(/\{\{\{([^{}\s]+)\}\}\}/g, function (token, key) {
-          var arg = args[key];
+        var changed = field.replace(/\{\{\{[^{}]+\}\}\}|\$\{[^{}\s]+\}/g, function (token) {
+          var arg = lookup(token);
           if (!arg || arg.toggle) return token;
-          used.add(key);
+          used.add(arg.name);
           var value = arg.value;
           if (arg.error || value.length > 256 || /[,;{}]|node_(?:type|emoji|tag|index)_prefix/i.test(value) ||
-              policy && (!value.trim() || /[#="'\\]|:\/\//.test(value))) {
-            if (!off) error ||= arg.error || "请检查「"+arg.label+"」的填写内容";
+              policy && (!value.trim() || /[#="'\\]|(?:^|\s|:)\/\//.test(value) || stash && /:\s/.test(value))) {
+            // 无默认策略的声明可以由用户补填，单行缺值交给规则转换器，避免拖累其它条目。
+            if (!off && (!policy || arg.explicit && !forcePolicy)) error ||= arg.error || "请检查「"+arg.label+"」的填写内容";
             return token;
           }
           if (uri) value = encodeURIComponent(value);
@@ -577,16 +689,30 @@
       }
       if (off) disabled++;
       else enabled++;
-      return off && !preview ? "" : row;
-    });
+      return off && !preview ? "" : prefix + row;
+    }
     if (!used.size) return;
     items = items.filter(it => used.has(it.binding.name));
     for (var item of items) {
       var desc = hints.get(item.binding.name);
       if (desc) item.description = desc;
     }
-    return {items,output,disabled,error,empty:!preview && disabled && !enabled &&
-      !output.split("\n").some(row => !/^\s*(?:[#;]|\/\/|\[[\w -]+\]\s*$|$)/.test(row))};
+    var empty = !preview && disabled > 0 && !enabled;
+    if (empty) {
+      var area = "";
+      for (var line of output.split("\n")) {
+        var title = stash ? /^([\w-]+)[ \t]*:/.exec(line) : /^\s*\[([\w -]+)\]/.exec(line);
+        if (title) {
+          area = title[1].trim().toLowerCase();
+          if (stash && area === "rules" && !/^rules\s*:\s*(?:\[\s*\]\s*)?(?:#.*)?$/.test(line)) empty = false;
+        } else if ((stash ? area === "rules" : surgeRules ? !area || /^(rule|rules|filter|filter_local)$/i.test(area) : area !== "argument") &&
+            !/^\s*(?:[#;]|\/\/|$)/.test(line)) {
+          empty = false;
+          break;
+        }
+      }
+    }
+    return {items,output,disabled,error,empty};
   }
 
   // 992+ 只整理面板副本。原声明仍按作者顺序供正文替换和校验使用。
@@ -598,11 +724,11 @@
       Object.defineProperty(item, "binding", { value: original.binding });
       var title = item.label.trim();
       // 只使用标题中的明确前缀，不靠相邻参数猜归属，也不拆普通英文键名或网址。
-      var prefix = (original.binding.spec.title || /[\u3400-\u9fff]/.test(title)) &&
+      var prefix = !original.binding.customTitle && (original.binding.spec.title || /[\u3400-\u9fff]/.test(title)) &&
         /^([^-－–—|｜:：\[\]【】\/]{1,24})[-－–—|｜:：]\s*([^\s\/-].*)$/.exec(title);
       var name = prefix && prefix[1].trim(), label = name ? prefix[2] : title;
       if (item.description && item.description.trim() === title) delete item.description;
-      if (item.type === "select") formatChoices(item, label);
+      if (item.type === "select" && !original.binding.customLabels) formatChoices(item, label);
       var app = item.type === "switch" && name && label === "脚本开关";
       if (app) apps.add(name);
       else if (name) counts.set(name, (counts.get(name) || 0) + 1);
@@ -702,7 +828,7 @@
     if (build < 993 || !Number.isFinite(build) || !text || typeof text !== "string" ||
         (resourceType !== "server" && resourceType !== "filter") || text.length > 1048576) return schema;
     try {
-      if (saving && !/#!arg[ \t]/i.test(text.slice(0,16384))) return schema;
+      if (saving && !hasSourceArgs(text, server)) return schema;
       // App 按 UTF-8 大小限制原文。离线模拟或旧缓存也遵守相同上限。
       if (text.length > 349525 && /[^\x00-\x7f]/.test(text)) {
         var bytes = text.length;
@@ -713,15 +839,20 @@
           if (bytes > 1048576) return schema;
         }
       }
-      var own = sourceArguments(text,server,link,true);
+      var current = previewHash === null ? link : link.split("#",1)[0] + "#" + previewHash;
+      // relay 的输入是节点订阅。面板保存时也按节点语法读取开关及名称参数。
+      var params = current.includes("#") ? current.slice(current.indexOf("#")) :
+        !/^https?:\/\//i.test(current) ? /^[^\n]*/.exec(text)[0].trim() : "";
+      var relaySource = !server && params.startsWith("#") && /[#&]relay=[^&]+/.test(params);
+      var own = sourceArguments(text,server || relaySource,current,true);
       if (own) {
         schema.version = 2;
-        schema.sections.unshift({type:"group",title:server ? "🧩 订阅设置" : "🧩 分流设置",items:own.items});
+        schema.sections.unshift({type:"group",title:server || relaySource ? "🧩 订阅设置" : "🧩 分流设置",items:own.items});
         Object.defineProperty(schema,"bindings",{value:own.items});
         Object.defineProperty(schema,"moduleGroupCount",{value:1});
         text = own.output;
       }
-      if (saving) return schema;
+      if (saving || (relaySource && own)) return schema;
       var data = _inspectSource(text, server);
       if (own) { data.disabled = own.disabled; data.preview = null; }
       if (!data.total && !data.header && !data.hints.size) return schema;
@@ -1490,7 +1621,7 @@
       if (argInfo.size) {
         for (var group of moduleGroups) for (var control of group.items) {
           var binding = control.binding;
-          if (binding.source === "qx" && argInfo.has(binding.name)) control.description = argInfo.get(binding.name);
+          if (argInfo.has(binding.name)) control.description = argInfo.get(binding.name);
         }
       }
       var schema = { version: 2, sections: moduleGroups.concat(sections) };
@@ -2275,8 +2406,12 @@
 var typeQ = $resource.type ? String($resource.type).toLowerCase() : "unsupported"
 const forceLoonRewrite = typeQ == "rewrite" && typeU == "loon"
 if (forceLoonRewrite) typeU = "module"
-var moduleBase, loonBody
-var PRelay = DecodeParameter(resourceParams.get("relay") ?? "")
+var moduleBase, loonBody, loonScriptArgs
+var relayPolicy = DecodeParameter(resourceParams.get("relay") ?? "")
+var PRelay = relayPolicy.trim()
+if (resourceParams.has("relay") && (!PRelay || !ValidPolicy(relayPolicy))) {
+  assignmentError ||= "relay 参数无效，请填写中转策略或节点名，不能含逗号或控制字符。"
+}
 var PUOT = version >= 665 ? resourceParams.get("uot") ?? "" : ""
 var PcheckU = DecodeParameter(resourceParams.get("checkurl") ?? "")
 typeQ = PRelay != "" ? "server" : typeQ
@@ -2756,7 +2891,7 @@
 var rocketLink = rocketSubscription && /^shadowrocket:\/\/add\/(sub:\/\/[^?#\s]+)(?:\?([^#\r\n]*))?(?:#([^\r\n]*))?$/i.exec(content0.trim())
 var subscriptionURL = SubscriptionURL(rocketLink ? rocketLink[1] : content0)
 const autoRetryEligible = remoteResource && version >= 921 && !inRetry && typeQ === "server" &&
-  !PRelay && PProfile == 0 && Pdst !== "filter" && Pdst !== "rewrite" &&
+  PProfile == 0 && Pdst !== "filter" && Pdst !== "rewrite" &&
   !resourceParams.get("UA") && !retryUserAgent
 var autoRetryAgent = ""
 
@@ -2789,6 +2924,7 @@
   moduleIssues = RuleFailureLog()
   var args = sourceTools.argumentValues(schema.bindings || [], para)
   if (stash) return StashModuleRewrites(text, args)
+  loonScriptArgs = args
   var section = ""
   var expanded = text.split("\n").map(line => {
     var row = line.trim()
@@ -2858,7 +2994,12 @@
   var then = /\s+then\s+/i.exec(row)
   if (!then && !/^http-(?:request|response)\b/i.test(row)) return row
   var start = then ? then.index + then[0].length : 0
-  var action = row.slice(start).replace(/("(?:\\.|[^"\\])*")|\$\{([^{}]+)\}/g, (token, literal, key) => {
+  // script 的对象参数要按名字取值。保留引用到脚本转换时，避免变成 {true, true}。
+  var body = row.slice(start)
+  var tokens = /^script\s*\(/.test(body)
+    ? /("(?:\\.|[^"\\])*"|`[^`]*`|\{(?:\$\{[^{}]+\}|[^{}])*\})|\$\{([^{}]+)\}/g
+    : /("(?:\\.|[^"\\])*")|\$\{([^{}]+)\}/g
+  var action = body.replace(tokens, (token, literal, key) => {
     if (literal) return token
     var arg = args[key]
     if (arg?.source != "loon") return token
@@ -2973,8 +3114,8 @@
       try { content0 = ApplyModuleArguments(content0.replace(/^\uFEFF/, "")) }
       catch (err) { return FailResource("模块参数无效。" + err.message) }
     }
-    if ((typeQ === "server" || typeQ === "filter") && !PRelay && content0.includes("{{{")) {
-      var own = sourceTools.sourceArguments(content0,typeQ === "server",para,false)
+    if ((typeQ === "server" || typeQ === "filter") && (content0.includes("{{{") || content0.includes("${"))) {
+      var own = sourceTools.sourceArguments(content0,typeQ === "server",para,false,!!Ppolicy)
       if (own) {
         if (own.error) return FailResource("资源参数无效。" + own.error)
         if (own.empty) return ""
@@ -3400,7 +3541,7 @@
     var converted = nodes.length
     if (hasTailscale && !converted && !PNS && !nodeIssues.length && !clashProviderEntries.size &&
         !loonRemote?.count && !loonRemote?.skipped) return TailscaleSetup()
-    var infoOnly = (autoRetryEligible || inRetry && !PRelay && remoteResource && version >= 921) &&
+    var infoOnly = (autoRetryEligible || inRetry && remoteResource && version >= 921) &&
       converted && !hasTailscale && !clashProviderEntries.size && !loonRemote?.count &&
       !loonRemote?.skipped && nodes.every(IsSubscriptionInfoNode)
     if (infoOnly && RequestNodeUARetry(body)) return ""
@@ -3439,6 +3580,11 @@
       var scriptMask = FilterScript(nodes, Psfilter)
       if (scriptMask) nodes = filterNodes((_, index) => scriptMask[index])
     }
+    // 保留节点订阅中的提示行，但不给提示地址生成中转规则。筛空和纯提示分开处理。
+    if (PRelay && nodes.length) {
+      nodes = filterNodes(node => !IsSubscriptionInfoNode(node))
+      if (!nodes.length) return FailInput("仅有订阅提示，未生成代理链规则", "请检查订阅内容或节点筛选条件。")
+    }
     nodeCounts.filtered = converted - nodes.length
     var adjustmentGroups = new Map()
     var relayRules = []
@@ -3488,7 +3634,7 @@
         }
       }
     }
-    NotifyNodeResult(nodes.length, {failed: !!failure, filteredOut: allFiltered,
+    NotifyNodeResult(PRelay ? relayRules.length : nodes.length, {failed: !!failure, filteredOut: allFiltered,
       nodeContent, infoOnly: infoOnly && inRetry, adjustments: [...adjustmentGroups.values()]})
     return failure ? FailResource(failure) : output
   }
@@ -3617,6 +3763,7 @@
   if (PNS) counts.push((relay ? "未生成 " : "未导入 ") + PNS + " 条")
   if (nodeCounts.filtered) counts.push("筛除 " + nodeCounts.filtered + " 条")
   if (nodeCounts.duplicates) counts.push("去重 " + nodeCounts.duplicates + " 条")
+  if (nodeCounts.relayDuplicates) counts.push("合并重复地址 " + nodeCounts.relayDuplicates + " 条")
   if (adjusted > hostAdjusted) counts.push("校验调整 " + (adjusted - hostAdjusted) + " 条")
   if (hostAdjusted) counts.push("连接调整 " + hostAdjusted + " 条")
 
@@ -4077,6 +4224,7 @@
   if (Psort0 && Psort0 != "0") entries = QXSort(entries, Psort0, useIndex)
 
   var nodes = [], rules = []
+  var relayKeys = PRelay ? new Set() : null
   var names = new Set()
   var nextSuffix = new Map()
   for (var entry of entries) {
@@ -4106,7 +4254,11 @@
     if (PRelay) {
       var rule = NodeRelayRule(finalRow, PRelay)
       if (!rule) continue
-      rules.push(rule)
+      // 只合并规则。节点仍参与编号、重名处理及 cnt 明细。
+      if (!relayKeys.has(rule.key)) {
+        relayKeys.add(rule.key)
+        rules.push(rule.text)
+      }
     }
     if (duplicate) {
       nextSuffix.set(key, next)
@@ -4117,6 +4269,7 @@
     var adjustment = source?.tlsAdjustment
     if (adjustment) RecordNodeReason(adjustments, adjustment.protocol, adjustment.reason, false, source)
   }
+  if (PRelay) nodeCounts.relayDuplicates = nodes.length - rules.length
   return {nodes, rules}
 }
 
@@ -4256,15 +4409,31 @@
   return cnt0
 }
 
+// 输入已由 NodeHost 验证。展开 IPv6 仅用于比较，输出保留首个地址写法。
+function RelayIPv6Key(ip) {
+  var expanded = ip.replace(/\d+\.\d+\.\d+\.\d+$/, tail => {
+    var octets = tail.split(".").map(Number)
+    return (octets[0] * 256 + octets[1]).toString(16) + ":" + (octets[2] * 256 + octets[3]).toString(16)
+  })
+  var [left, right] = expanded.split("::")
+  var head = left ? left.split(":") : []
+  var tail = right ? right.split(":") : []
+  return head.concat(Array(8 - head.length - tail.length).fill("0"), tail).map(group => parseInt(group, 16)).join(":")
+}
+
 function NodeRelayRule(node, policy) {
   var endpoint = /^([a-z][\w-]*)\s*=\s*([^,\s]+):(\d+)\s*(?=,|$)/i.exec(node)
   try {
     if (!endpoint) NodeInvalid("代理链节点缺少有效服务器地址或端口")
     var address = NodeHost(endpoint[2])
     NodePort(endpoint[3])
-    if (address.startsWith("[")) return "ip6-cidr," + address.slice(1, -1) + "/128," + policy
-    if (IsIPv4(address)) return "ip-cidr," + address + "/32," + policy
-    return "host-suffix," + address + "," + policy
+    if (address.startsWith("[")) {
+      var ip = address.slice(1, -1)
+      return {key: RelayIPv6Key(ip), text: "ip6-cidr," + ip + "/128," + policy}
+    }
+    address = address.toLowerCase().replace(/\.$/, "")
+    var match = IsIPv4(address) ? "ip-cidr," + address + "/32" : "host," + address
+    return {key: address, text: match + "," + policy}
   } catch (err) {
     return NodeSkip(endpoint ? endpoint[1] : node.split("=")[0], err.nodeReason || "代理链节点地址无效", false, {format: "QuanX 结果", raw: node})
   }
@@ -4919,7 +5088,41 @@
   return /^(?:max[-_]size|timeout|binary(?:[-_]body)?[-_]mode)$/.test(key)
 }
 
-function LoonScriptRewrite(phase, pattern, url, options) {
+// 仅将 script 明确引用的参数写入脚本 URL 的片段，不改变下载地址或查询串。
+function LoonScriptURL(url, argument, named) {
+  if (!argument) return url
+  var values = new Map()
+  function decode(s) {
+    try { return decodeURIComponent(s) } catch (_) { return s }
+  }
+  if (named) {
+    for (var field of argument.slice(1, -1).split(",")) {
+      var key = field.trim().replace(/^\$\{([^{}]+)\}$/, "$1")
+      var arg = loonScriptArgs?.[key]
+      if (arg?.source !== "loon") NodeInvalid("Loon 脚本引用了未声明的插件参数")
+      values.set(key, arg.value)
+    }
+  } else {
+    // 字符串形式的键值对可直接读取。其它文本作为单个 argument 保留。
+    var pairs = argument.split("&")
+    if (pairs.every(pair => /^[^\s=&?#{}"'/:]+=/u.test(pair))) {
+      for (var pair of pairs) {
+        var pos = pair.indexOf("=")
+        values.set(decode(pair.slice(0, pos)), decode(pair.slice(pos + 1)))
+      }
+    } else values.set("argument", argument)
+  }
+  var hash = url.indexOf("#")
+  var parts = []
+  if (hash >= 0) {
+    parts = url.slice(hash + 1).split("&").filter(pair => pair && !values.has(decode(pair.split("=", 1)[0])))
+    url = url.slice(0, hash)
+  }
+  for (var [name, value] of values) parts.push(encodeURIComponent(name) + "=" + encodeURIComponent(value))
+  return url + "#" + parts.join("&")
+}
+
+function LoonScriptRewrite(phase, pattern, url, options, argument, named) {
   var enabled = NodeBool(options.enable ?? options.enabled, true)
   if (!enabled && !moduleIssues && !preserveDisabled) return ""
   if (Object.keys(options).some(key => !IgnoreScriptRuntimeOption(key) &&
@@ -4927,7 +5130,8 @@
     NodeInvalid("无法等价保留 Loon 脚本参数或运行选项")
   }
   var stage = NodeBool(options["requires-body"] ?? options.requires_body, false) ? "body" : "header"
-  return pattern + (enabled ? " url " : " -url ") + "script-" + phase + "-" + stage + " " + LoonRewriteURL(ModuleScriptURL(url))
+  var path = LoonRewriteURL(ModuleScriptURL(url))
+  return pattern + (enabled ? " url " : " -url ") + "script-" + phase + "-" + stage + " " + LoonScriptURL(path, argument, named)
 }
 
 function LoonRewrite2QX(row, kind) {
@@ -4943,16 +5147,22 @@
     var match = /^http-(request|response)\s+("[^"]+"|'[^']+'|\S+)\s+(.+)$/i.exec(row)
     if (!match) NodeInvalid("Loon 脚本缺少 URL 匹配条件")
     var options = ReadLoonOptions(SplitLoonFields(match[3]))
-    return LoonScriptRewrite(match[1].toLowerCase(), LoonRewritePattern(match[2], true), options["script-path"], options)
+    var argument = options.argument
+    delete options.argument
+    return LoonScriptRewrite(match[1].toLowerCase(), LoonRewritePattern(match[2], true), options["script-path"], options,
+      argument, /^\{\s*[\w.-]+(?:\s*,\s*[\w.-]+)*\s*\}$/.test(argument))
   }
   if (kind != "modern") NodeInvalid("无法等价转换此 Loon 重写或脚本动作")
   var match = /^(request|response)\s+if\s+\$\{url\}\s*~=\s*\/((?:\\.|[^/\\])+)\/(i?)\s+then\s+(.+)$/i.exec(row)
   if (!match) NodeInvalid("无法等价保留 Loon 的复合匹配条件或插件变量")
   var phase = match[1].toLowerCase()
   var pattern = LoonRewritePattern(match[2], !!match[3])
-  var script = /^script\(("(?:\\.|[^"\\])*")\)(?:\s+with\s+(.+))?$/.exec(match[4])
+  var script = /^script\s*\(\s*("(?:\\.|[^"\\])*")\s*(?:,\s*(\{(?:\$\{[^{}]+\}|[^{}])*\}|"(?:\\.|[^"\\])*"|`[^`]*`)\s*)?\)(?:\s+with\s+(.+))?$/.exec(match[4])
   if (script) {
-    return LoonScriptRewrite(phase, pattern, LoonUnquote(script[1]), ReadLoonOptions(SplitLoonFields(script[2] ?? "")))
+    var argument = script[2]
+    var named = argument?.startsWith("{")
+    if (argument && !named) argument = argument.startsWith("`") ? argument.slice(1, -1) : LoonUnquote(argument)
+    return LoonScriptRewrite(phase, pattern, LoonUnquote(script[1]), ReadLoonOptions(SplitLoonFields(script[3] ?? "")), argument, named)
   }
   var action = /^([a-z][\w.]*)\((.*)\)$/.exec(match[4])
   if (!action) NodeInvalid("无法等价保留 Loon 的多动作、脚本参数或插件变量")
@@ -5541,7 +5751,7 @@
       var url = fields && fields.length == 3 ? UnquoteRuleField(fields[1]) : ""
       var policy = fields && fields.length == 3 ? Ppolicy || UnquoteRuleField(fields[2]) : ""
       var entry = ResourceRemoteEntry(url, "规则集-" + (entries.length + 1))
-      if (!entry || !policy || !ValidPolicy(policy) || /["'\\]/.test(policy) || urls.has(url)) {
+      if (!entry || /\{\{\{[^{}]+\}\}\}/.test(url) || !policy || !ValidPolicy(policy) || UnresolvedRulePolicy(policy) || /["'\\]/.test(policy) || urls.has(url)) {
         reason = "RULE-SET 地址或策略无法安全保留，或引用重复，请按原顺序手动添加"
         break
       }
@@ -5606,6 +5816,11 @@
   return field.replace(/^(["'])([\s\S]*)\1$/, "$2")
 }
 
+// 缺省策略未填写时保留其它可用规则，不把占位符写进分流或远程 RULE-SET。
+function UnresolvedRulePolicy(value) {
+  return !Ppolicy && /^(?:\{\{\{[^{}]+\}\}\}|\$\{[^{}]+\})$/.test(value)
+}
+
 function NormalizeRulePolicy(policy) {
   return /^(?:reject-tinygif|reject-drop)$/i.test(policy) ? "reject" : policy
 }
@@ -5688,9 +5903,11 @@
   var urlRegex = /^url-regex$/i.test(kind)
   var domainRegex = /^domain-regex$/i.test(kind)
   if (kind.toLowerCase() == "final") {
+    if (UnresolvedRulePolicy(match)) return skip("请为分流填写策略参数")
     if (fields.length != 2 || !match || match.includes(",")) return skip("FINAL 规则需要一个有效策略")
     return RuleNoteJoin(parts.note, kind + ", " + (Ppolicy || NormalizeRulePolicy(match)))
   }
+  if (/\{\{\{[^{}]+\}\}\}/.test(match)) return skip("分流匹配字段含未解析的参数")
   if (!urlRegex && !/^(?:domain(?:-suffix|-keyword|-wildcard|-regex)?|host(?:-suffix|-keyword|-wildcard)?|ip-cidr6?|ip6-cidr|ip-asn|geoip|user-agent)$/i.test(kind)) {
     return skip("当前解析器没有此分流类型的可靠转换", true)
   }
@@ -5700,6 +5917,7 @@
   var policy = tail.length ? UnquoteRuleField(tail[0]) : IsLoonPlugin() ? "DIRECT" :
     urlRegex && flag == 2 ? "REJECT" : "Shawn"
   var options = tail.slice(1)
+  if (UnresolvedRulePolicy(policy)) return skip("请为分流填写策略参数")
   if (!match || !policy) return skip("分流缺少匹配内容或有效策略")
   if ((!urlRegex && !domainRegex && match.includes(",")) || policy.includes(",")) return skip("含逗号的分流字段无法安全转换", true)
   if (domainRegex && /^\^?(?:[a-z0-9_-]|\\\.|\.\*?)+\$?$/i.test(match)) {
@@ -6637,7 +6855,7 @@
     if (TailRuleSet(rule, report)) { rows.push(null); continue }
     var fields = SplitRuleFields(rule)
     var provider = fields && Object.prototype.hasOwnProperty.call(providers, fields[1]) && providers[fields[1]]
-    if (!fields || !fields[2] || !ValidPolicy(fields[2]) || fields.slice(3).some(key => !/^no[-_]resolve$/i.test(key))) {
+    if (!fields || !fields[2] || !ValidPolicy(fields[2]) || UnresolvedRulePolicy(fields[2]) || fields.slice(3).some(key => !/^no[-_]resolve$/i.test(key))) {
       skip(rule, "RULE-SET 含无法保留的附加条件")
       continue
     }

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
-☑️ 资源解析器 ©𝐒𝐡𝐚𝐰𝐧  ⟦2027-01-01 08:04⟧
+☑️ 资源解析器 ©𝐒𝐡𝐚𝐰𝐧  ⟦2027-01-01 22:25⟧
 ----------------------------------------------------------
 🛠 发现 𝐁𝐔𝐆 请反馈: https://t.me/ShawnKOP_Parser_Bot
 ⛳️ 关注 🆃🅶 相关频道: https://t.me/QuanX_API
@@ -32,6 +32,8 @@
 ⦿ in, out, regex, regout 分别为 保留、删除、正则保留、正则删除 节点;
 ⦿ node-region=HK、node-protocol=hy2, 按地区或协议保留节点，可与关键词筛选组合;
 ⦿ build 993+ 节点和分流面板可编辑作者在文件头声明的 #!arg switch、text、select，说明用同名 #!arg info;
+⦿ #!arg title 可选显示标题，#!arg labels 按原选项顺序指定显示名。不改变参数名或实际取值;
+⦿ 分流支持 #!arguments、[Argument] 和 Stash arguments-version: 1 的策略字段引用;
   ❖ in/out 仅对节点名匹配生效, 多参数(逻辑"或")用 "+", 逻辑"与"用 "." 表示;
   ❖ regex/regout 对节点的完整信息进行匹配(类型、端口、加密等);
   ❖ 示范: "in=香港.0\.2倍率+台湾&out=BGP&regex=iplc"
@@ -95,7 +97,7 @@
 ⦿ cdn=1, 将 github 脚本的地址转换成免翻墙 fastly.jsdelivr.net/gh
 ⦿ fcr=1/2/3, 为分流规则添加 force-cellular/multi-interface/multi-interface-balance 参数，强制移动数据/混合数据/负载均衡
 ⦿ via=接口, 为分流规则添加 via-interface 参数, 0 表示 via-interface=%TUN%
-⦿ relay=目标策略名, 批量将节点订阅转换为ip/host规则，用于实现代理链
+⦿ relay=中转策略名, 将落地订阅作为分流添加，按服务器地址生成去重的 host、ip-cidr、ip6-cidr 规则。目标网站分流另设 via=0
 
 3⃣️ 其他参数
 ⦿ build 921+ 的远程 HTTP(S) 资源可用 UA=1，以 Shadowrocket 的 User-Agent 重拉一次
@@ -393,7 +395,7 @@
     return list.concat(text.slice(start).trim());
   }
   // v2 三个入口会被单独提取。声明只在这里读取，主流程也用同一份默认值。
-  function _moduleItems(content, argInfo) {
+  function _moduleItems(content, argInfo, stashRules) {
     var items = [],
       seen = Object.create(null);
     content = content.replace(/^\uFEFF/, "");
@@ -535,7 +537,8 @@
           entry));
       }) : [];
     }
-    if (content.includes("arguments:") && /^http:/m.test(content)) {
+    if (content.includes("arguments:") && (stashRules || /^http:/m.test(
+        content))) {
       var inline = /^arguments:[ \t]*\{(.*)\}[ \t]*(?:#.*)?\r?$/m.exec(
         content);
       if (inline) {
@@ -607,7 +610,9 @@
       if (pair) descriptions[pair[1]] = pair[2];
     });
     // 大部分模块只有几行声明，不为每条重写创建子串或逐条执行字段解析。
-    var loon = false;
+    var loon = false,
+      titles = new Map(),
+      labels = new Map();
     lines = [];
     for (var at = content.indexOf("#!"); at >= 0; at = content.indexOf("#!",
         at + 2)) {
@@ -629,13 +634,15 @@
       line = line.trim();
       if (/^\[.+\]/.test(line)) loon = /^\[\s*argument\s*\]/i.test(line);
       var arg =
-        /^#!arg\s+(switch|text|select|number|integer|url|info)\s+([^\s=]+)\s*=\s*(.*)$/i
+        /^#!arg\s+(switch|text|select|number|integer|url|info|title|labels)\s+([^\s=]+)\s*=\s*(.*)$/i
         .exec(line);
       if (arg) {
         var type = arg[1].toLowerCase();
-        if (type === "info") {
-          // 说明可写在同名参数之前或之后，取首条非空说明，不创建参数。
-          if (arg[3] && !argInfo.has(arg[2])) argInfo.set(arg[2], arg[3]);
+        if (type === "info" || type === "title" || type === "labels") {
+          // 可选展示信息不占参数名。先后顺序不限，同名取首条非空内容。
+          var target = type === "info" ? argInfo : type === "title" ?
+            titles : labels;
+          if (arg[3] && !target.has(arg[2])) target.set(arg[2], arg[3]);
           return;
         }
         var values = type === "select" ? arg[3].split(/\s*\|\s*/).filter(
@@ -684,6 +691,22 @@
         add("loon", plugin[1], spec);
       }
     });
+    // 单独声明显示名，保留旧资源中冒号、等号等字符的原义。
+    if (!titles.size && !labels.size) return items;
+    for (var item of items) {
+      var binding = item.binding,
+        key = binding.name;
+      if (titles.has(key)) {
+        item.label = titles.get(key);
+        binding.customTitle = true;
+      }
+      if (item.type !== "select" || !labels.has(key)) continue;
+      var names = labels.get(key).split("|").map(s => s.trim());
+      if (names.length !== item.options.length || names.includes("") ||
+        new Set(names).size !== names.length) continue;
+      for (var i = 0; i < names.length; i++) item.options[i].label = names[i];
+      binding.customLabels = true;
+    }
     return items;
 
     function choice(value) {
@@ -737,8 +760,10 @@
       if (item.type == "switch") value = /^(true|1|yes|on)$/i.test(value) ?
         "true" : "false"
       args[name] = {
+        name,
         source,
         value,
+        defaultValue: item.value,
         numeric,
         toggle: item.type == "switch",
         error,
@@ -750,105 +775,223 @@
     return args
   }
 
-  // 节点和分流仅处理文件头明确声明的 #!arg。限制作用位置，绝不对全文进行模板替换。
-  function sourceArguments(text, server, link, preview) {
-    if (!text.includes("{{{") || !/#!arg[ \t]/i.test(text.slice(0, 16384)))
-      return;
+  // 三类资源共用声明、校验和参数保存。节点与分流只在明确的字段位置展开。
+  function hasSourceArgs(text, server) {
+    var head = text.slice(0, 16384).replace(/^\uFEFF/, "");
+    return /#!arg(?:[ \t]|uments[ \t]*=)|^[ \t]*\[[ \t]*argument[ \t]*\]/im
+      .test(head) ||
+      !server && /^arguments-version:[ \t]*1[ \t]*(?:#.*)?$/m.test(head);
+  }
+
+  function sourceArguments(text, server, link, preview, forcePolicy) {
+    if (!(text.includes("{{{") || text.includes("${")) || !hasSourceArgs(text,
+        server)) return;
+    var header = text.slice(0, 16384).replace(/^\uFEFF/, "");
+    if (text.length > 16384 && text[16384] !== "\n") header = header.slice(0,
+      Math.max(0, header.lastIndexOf("\n")));
+    var stash = !server && /^arguments-version:[ \t]*1[ \t]*(?:#.*)?$/m.test(
+      header) && /^arguments:/m.test(header);
     var declarations = [],
       hints = new Map();
-    var header = text.slice(0, 16384);
-    if (text.length > header.length && text[header.length] !== "\n") header =
-      header.slice(0, Math.max(0, header.lastIndexOf("\n")));
-    for (var line of header.split("\n")) {
-      if (!/^\s*(?:[#;]|\/\/|$)/.test(line)) break;
-      if (/^\s*#!arg[ \t]+(?:switch|select|text|info)\s+/i.test(line) && line
-        .length <= 1024) declarations.push(line);
-    }
-    if (!declarations.length) return;
-    var items = _moduleItems(declarations.join("\n"), hints);
+    if (!stash) {
+      var inHeader = true,
+        inArgs = false;
+      for (var line of header.split("\n")) {
+        if (inHeader && /^\s*(?:[#;]|\/\/|$)/.test(line)) {
+          if (
+            /^\s*#!arg(?:[ \t]+(?:switch|select|text|info|title|labels)\s+|uments(?:-desc)?[ \t]*=)/i
+            .test(line) &&
+            line.length <= 4096) declarations.push(line);
+          continue;
+        }
+        inHeader = false;
+        if (/^\s*\[/.test(line)) {
+          inArgs = /^\s*\[\s*argument\s*\]\s*(?:[#;]|\/\/|$)/i.test(line);
+          if (inArgs) declarations.push("[Argument]");
+        } else if (inArgs && !/^\s*(?:[#;]|\/\/)/.test(line) && line.length <=
+          4096) declarations.push(line);
+      }
+      if (!declarations.length) return;
+    }
+    var items = _moduleItems(stash ? header : declarations.join("\n"), hints,
+      stash);
+    if (!items.length) return;
     var args = argumentValues(items, link, true);
+    var surgeRules = !server && !stash && items.some(it => it.binding
+      .source === "surge");
     var section = "",
       disabled = 0,
       enabled = 0,
       error = "",
       used = new Set();
     var budget = Math.max(1048576, text.length * 2);
-    var output = text.replace(
-      /^[^\r\n]*\{\{\{[^\r\n]*$|^[ \t]*\[[\w -]+\][ \t]*$/gm,
-      function(line) {
-        var heading = /^\s*\[([\w -]+)\]\s*$/.exec(line);
+    // 只接受与声明来源匹配的引用。Loon 的运行时变量和 Stash 的其它配置段保持原样。
+    function lookup(token) {
+      var triple = token.startsWith("{{{");
+      var key = triple ? token.slice(3, -3) : token.slice(stash ? "${args."
+        .length : 2, -1);
+      var arg = args[key];
+      if (!arg) return;
+      if (triple) return arg.source === "qx" || arg.source === "surge" ? arg :
+        undefined;
+      if (stash) return token.startsWith("${args.") && arg.source ===
+        "stash" ? arg : undefined;
+      if (arg.source === "loon") return arg;
+    }
+    var rows = stash ?
+      /^(?:[\w-]+[ \t]*:|[ \t]*-[ \t]+[^\r\n]*\$\{args\.)[^\r\n]*/gm :
+      /^(?:[^\r\n]*(?:\{\{\{|\$\{)[^\r\n]*|[ \t]*\[[\w -]+\][ \t]*(?:(?:[#;]|\/\/)[^\r\n]*)?)/gm;
+    var output = text.replace(rows, expandRow);
+
+    function expandRow(line) {
+      if (stash) {
+        var area = /^([\w-]+)[ \t]*:/.exec(line);
+        if (area) {
+          section = area[1];
+          // 行内数组只处理带引号的规则标量。未识别的 YAML 仍按原文交给分流转换器。
+          var list = section === "rules" && line.includes("${args.") &&
+            /^rules[ \t]*:\s*\[(.*)\](\s*(?:#.*)?)$/.exec(line);
+          if (!list) return line;
+          var values = fields(list[1]);
+          if (!values.every(v => /^(?:"(?:\\.|[^"\\])*"|'(?:''|[^'])*')$/
+              .test(v))) return line;
+          var expanded = values.map(v => expandRow("- " + v)).filter(Boolean)
+            .map(v => v.slice(2));
+          return "rules: [" + expanded.join(", ") + "]" + list[2];
+        }
+        if (section !== "rules") return line;
+      } else {
+        var heading = /^\s*\[([\w -]+)\]/.exec(line);
         if (heading) {
           section = heading[1].trim().toLowerCase();
           return line;
         }
         if (section && !(server ? /^(server_local|proxy)$/ :
-            /^(rule|rules|filter_local)$/).test(section)) return line;
-        var row = line.trim();
-        if (!row || /^(?:[#;]|\/\/)/.test(row)) return line;
-        var gate = /^\{\{\{([^{}\s]+)\}\}\}\s*/.exec(row);
-        if (gate) {
-          var toggle = args[gate[1]];
-          if (!toggle?.toggle) return line;
-          row = row.slice(gate[0].length);
-        }
-        var start = -1,
-          end = row.length,
-          uri = false,
-          policy = false;
-        if (server) {
-          var match =
-            /^(?:ssr?|vmess|vless|trojan|hysteria2|hy2|anytls|any|mierus?|https?|socks5?|ssocks):\/\/[^#\s]+#/i
-            .exec(row);
-          if (match) {
-            start = match[0].length;
-            uri = true;
-          } else if (
-            /^(?:shadowsocks|vmess|vless|trojan|hysteria2|anytls|mieru|http|socks5)\s*=/i
-            .test(row)) {
-            var tag = /,\s*tag\s*=\s*/i.exec(row);
-            if (tag && !row.slice(tag.index + tag[0].length).includes(","))
-              start = tag.index + tag[0].length;
-          } else if (!gate || !
-            /^(?:ssr?|vmess|vless|trojan|hysteria2|hy2|anytls|any|mierus?|https?|socks5?|ssocks):\/\/\S+/i
-            .test(row)) return line;
+            /^(rule|rules|filter|filter_local)$/).test(section)) return line;
+      }
+      var row = line.trim();
+      if (!row || /^(?:[#;]|\/\/)/.test(row)) return line;
+      var prefix = "";
+      if (!server) {
+        var lead = stash ? /^[ \t]*-[ \t]+['"]?/.exec(line) : /^\{#.*?#\}\s*/
+          .exec(row);
+        if (lead) {
+          prefix = lead[0];
+          row = (stash ? line : row).slice(prefix.length);
+        }
+      }
+      // Surge 可把整个类型字段写成参数，例如 RULE-SET，或用 # 注释掉这一条。
+      // 预览禁用行时按声明的类型读取，保证再次编辑时仍能回填同一条规则的参数。
+      var off = false;
+      var gate = /^(\{\{\{[^{}]+\}\}\}|\$\{[^{}\s]+\})\s*/.exec(row);
+      if (gate) {
+        var toggle = lookup(gate[1]);
+        var rest = row.slice(gate[0].length);
+        if (surgeRules && toggle?.source === "surge" && !toggle.toggle &&
+          (rest.startsWith(",") || /^[a-z][\w-]*\s*,/i.test(rest))) {
+          used.add(toggle.name);
+          off = toggle.value.trim() === "#";
+          if (off && !preview) {
+            disabled++;
+            return "";
+          }
+          var kind = (off ? toggle.defaultValue : toggle.value).trim();
+          // 有的来源在已有类型前只放空串或 #。禁用时仍允许在面板编辑策略。
+          if (off && kind === "#") kind = "";
+          if (toggle.error || (rest.startsWith(",") ? !off && !
+              /^[a-z][\w-]{0,63}$/i.test(kind) : kind !== "")) return line;
+          row = kind + rest;
+          gate = null;
         } else {
-          var rule =
-            /^(?:(?:host|domain)(?:-keyword|-suffix|-wildcard)?|ip-cidr6?|ip6-cidr|geoip|ip-asn|user-agent)\s*,[^,"']+,\s*|^(?:final|match)\s*,\s*/i
-            .exec(row);
-          if (rule) {
-            var slot = /^(\{\{\{[^{}\s]+\}\}\})(?=\s*(?:,|$))/.exec(row
-              .slice(rule[0].length));
-            if (slot) {
-              start = rule[0].length;
-              end = start + slot[1].length;
-              policy = true;
-            }
-          } else if (!gate || !
-            /^(?:(?:host|domain)(?:-keyword|-suffix|-wildcard)?|ip-cidr6?|ip6-cidr|geoip|ip-asn)\s*,/i
-            .test(row)) return line;
-        }
-        var off = false;
-        if (gate) {
-          used.add(gate[1]);
-          if (toggle.error) error ||= toggle.error;
+          if (!toggle?.toggle) return line;
+          row = rest;
           off = toggle.value === "false";
         }
-        if (start >= 0 && row.includes("{{{", start)) {
-          var field = row.slice(start, end),
-            size = 0;
-          var changed = field.replace(/\{\{\{([^{}\s]+)\}\}\}/g, function(
-            token, key) {
-            var arg = args[key];
+      }
+      var start = -1,
+        end = row.length,
+        uri = false,
+        policy = false;
+      if (server) {
+        var match =
+          /^(?:ssr?|vmess|vless|trojan|hysteria2|hy2|anytls|any|mierus?|https?|socks5?|ssocks):\/\/[^#\s]+#/i
+          .exec(row);
+        if (match) {
+          start = match[0].length;
+          uri = true;
+        } else if (
+          /^(?:shadowsocks|vmess|vless|trojan|hysteria2|anytls|mieru|http|socks5)\s*=/i
+          .test(row)) {
+          var tag = /,\s*tag\s*=\s*/i.exec(row);
+          if (tag && !row.slice(tag.index + tag[0].length).includes(","))
+            start = tag.index + tag[0].length;
+        } else if (!gate || !
+          /^(?:ssr?|vmess|vless|trojan|hysteria2|hy2|anytls|any|mierus?|https?|socks5?|ssocks):\/\/\S+/i
+          .test(row)) return line;
+      } else {
+        var rule =
+          /^(?:(?:host|domain)(?:[-_](?:keyword|suffix|wildcard|regex))?|ip[-_]cidr6?|ip6[-_]cidr|geoip|ip[-_]asn|user[-_]agent|rule-set|url[-_]regex)\s*,(?:[^,"']+|"[^"]*"\s*|'[^']*'\s*)(?:,\s*|$)|^(?:final|match)\s*,\s*/i
+          .exec(row);
+        if (!rule && /^(?:OR|AND|NOT)\s*,/i.test(row)) rule =
+          /^(?:OR|AND|NOT)\s*,\s*\(\s*(?:\([^()]+\)\s*,\s*)*\([^()]+\)\s*\)\s*(?:,\s*|$)/i
+          .exec(row);
+        if (!rule && surgeRules && off && preview && row[0] === ",") rule =
+          /^,[^,]+,\s*/.exec(row);
+        if (rule) {
+          var head = rule[0];
+          if (surgeRules && head.includes("{{{")) {
+            // 只在已识别的分流匹配字段内展开，不替换说明、脚本和其他配置段。
+            var logical = /^(?:OR|AND|NOT)\s*,/i.test(head);
+            head = head.replace(/\{\{\{[^{}]+\}\}\}/g, function(token) {
+              var arg = lookup(token);
+              if (arg?.source !== "surge") return token;
+              used.add(arg.name);
+              var value = arg.value;
+              if (arg.error || !value.trim() || value.length > 4096 ||
+                /[,;{}#"']|(?:^|\s)\/\//.test(value) ||
+                logical && /[()]/.test(value) || /\s/.test(value) && !
+                /^user[-_]agent\s*,/i.test(head)) return token;
+              budget -= Math.max(0, value.length - token.length);
+              if (budget < 0) {
+                error ||= "参数展开内容过长";
+                return token;
+              }
+              return value;
+            });
+            row = head + row.slice(rule[0].length);
+          }
+          var slot =
+            /^(["']?)(\{\{\{[^{}]+\}\}\}|\$\{[^{}\s]+\})\1(?=\s*(?:,|$|[#;]|\/\/|['"]\s*(?:#|$)))/
+            .exec(row.slice(head.length));
+          if (slot) {
+            start = head.length + slot[1].length;
+            end = start + slot[2].length;
+            policy = true;
+          }
+        } else if (!gate || !
+          /^(?:(?:host|domain)(?:-keyword|-suffix|-wildcard)?|ip-cidr6?|ip6-cidr|geoip|ip-asn)\s*,/i
+          .test(row)) return line;
+      }
+      if (gate) {
+        used.add(toggle.name);
+        if (toggle.error) error ||= toggle.error;
+      }
+      if (start >= 0) {
+        var field = row.slice(start, end),
+          size = 0;
+        var changed = field.replace(/\{\{\{[^{}]+\}\}\}|\$\{[^{}\s]+\}/g,
+          function(token) {
+            var arg = lookup(token);
             if (!arg || arg.toggle) return token;
-            used.add(key);
+            used.add(arg.name);
             var value = arg.value;
             if (arg.error || value.length > 256 ||
-              /[,;{}]|node_(?:type|emoji|tag|index)_prefix/i.test(
-              value) ||
-              policy && (!value.trim() || /[#="'\\]|:\/\//.test(value))
-              ) {
-              if (!off) error ||= arg.error || "请检查「" + arg.label +
-                "」的填写内容";
+              /[,;{}]|node_(?:type|emoji|tag|index)_prefix/i.test(value) ||
+              policy && (!value.trim() || /[#="'\\]|(?:^|\s|:)\/\//.test(
+                value) || stash && /:\s/.test(value))) {
+              // 无默认策略的声明可以由用户补填，单行缺值交给规则转换器，避免拖累其它条目。
+              if (!off && (!policy || arg.explicit && !forcePolicy))
+                error ||= arg.error || "请检查「" + arg.label + "」的填写内容";
               return token;
             }
             if (uri) value = encodeURIComponent(value);
@@ -860,26 +1003,43 @@
             }
             return value;
           });
-          row = row.slice(0, start) + changed + row.slice(end);
-        }
-        if (off) disabled++;
-        else enabled++;
-        return off && !preview ? "" : row;
-      });
+        row = row.slice(0, start) + changed + row.slice(end);
+      }
+      if (off) disabled++;
+      else enabled++;
+      return off && !preview ? "" : prefix + row;
+    }
     if (!used.size) return;
     items = items.filter(it => used.has(it.binding.name));
     for (var item of items) {
       var desc = hints.get(item.binding.name);
       if (desc) item.description = desc;
     }
+    var empty = !preview && disabled > 0 && !enabled;
+    if (empty) {
+      var area = "";
+      for (var line of output.split("\n")) {
+        var title = stash ? /^([\w-]+)[ \t]*:/.exec(line) :
+          /^\s*\[([\w -]+)\]/.exec(line);
+        if (title) {
+          area = title[1].trim().toLowerCase();
+          if (stash && area === "rules" && !
+            /^rules\s*:\s*(?:\[\s*\]\s*)?(?:#.*)?$/.test(line)) empty = false;
+        } else if ((stash ? area === "rules" : surgeRules ? !area ||
+            /^(rule|rules|filter|filter_local)$/i.test(area) : area !==
+            "argument") &&
+          !/^\s*(?:[#;]|\/\/|$)/.test(line)) {
+          empty = false;
+          break;
+        }
+      }
+    }
     return {
       items,
       output,
       disabled,
       error,
-      empty: !preview && disabled && !enabled &&
-        !output.split("\n").some(row => !/^\s*(?:[#;]|\/\/|\[[\w -]+\]\s*$|$)/
-          .test(row))
+      empty
     };
   }
 
@@ -898,15 +1058,16 @@
       });
       var title = item.label.trim();
       // 只使用标题中的明确前缀，不靠相邻参数猜归属，也不拆普通英文键名或网址。
-      var prefix = (original.binding.spec.title || /[\u3400-\u9fff]/.test(
-          title)) &&
+      var prefix = !original.binding.customTitle && (original.binding.spec
+          .title || /[\u3400-\u9fff]/.test(title)) &&
         /^([^-－–—|｜:：\[\]【】\/]{1,24})[-－–—|｜:：]\s*([^\s\/-].*)$/.exec(
           title);
       var name = prefix && prefix[1].trim(),
         label = name ? prefix[2] : title;
       if (item.description && item.description.trim() === title)
         delete item.description;
-      if (item.type === "select") formatChoices(item, label);
+      if (item.type === "select" && !original.binding.customLabels)
+        formatChoices(item, label);
       var app = item.type === "switch" && name && label === "脚本开关";
       if (app) apps.add(name);
       else if (name) counts.set(name, (counts.get(name) || 0) + 1);
@@ -1092,7 +1253,7 @@
       (resourceType !== "server" && resourceType !== "filter") || text
       .length > 1048576) return schema;
     try {
-      if (saving && !/#!arg[ \t]/i.test(text.slice(0, 16384))) return schema;
+      if (saving && !hasSourceArgs(text, server)) return schema;
       // App 按 UTF-8 大小限制原文。离线模拟或旧缓存也遵守相同上限。
       if (text.length > 349525 && /[^\x00-\x7f]/.test(text)) {
         var bytes = text.length;
@@ -1103,12 +1264,20 @@
           if (bytes > 1048576) return schema;
         }
       }
-      var own = sourceArguments(text, server, link, true);
+      var current = previewHash === null ? link : link.split("#", 1)[0] +
+        "#" + previewHash;
+      // relay 的输入是节点订阅。面板保存时也按节点语法读取开关及名称参数。
+      var params = current.includes("#") ? current.slice(current.indexOf(
+        "#")) :
+        !/^https?:\/\//i.test(current) ? /^[^\n]*/.exec(text)[0].trim() : "";
+      var relaySource = !server && params.startsWith("#") && /[#&]relay=[^&]+/
+        .test(params);
+      var own = sourceArguments(text, server || relaySource, current, true);
       if (own) {
         schema.version = 2;
         schema.sections.unshift({
           type: "group",
-          title: server ? "🧩 订阅设置" : "🧩 分流设置",
+          title: server || relaySource ? "🧩 订阅设置" : "🧩 分流设置",
           items: own.items
         });
         Object.defineProperty(schema, "bindings", {
@@ -1119,7 +1288,7 @@
         });
         text = own.output;
       }
-      if (saving) return schema;
+      if (saving || (relaySource && own)) return schema;
       var data = _inspectSource(text, server);
       if (own) {
         data.disabled = own.disabled;
@@ -2521,8 +2690,8 @@
         for (var group of moduleGroups)
           for (var control of group.items) {
             var binding = control.binding;
-            if (binding.source === "qx" && argInfo.has(binding.name)) control
-              .description = argInfo.get(binding.name);
+            if (argInfo.has(binding.name)) control.description = argInfo.get(
+              binding.name);
           }
       }
       var schema = {
@@ -3629,8 +3798,12 @@
   "unsupported"
 const forceLoonRewrite = typeQ == "rewrite" && typeU == "loon"
 if (forceLoonRewrite) typeU = "module"
-var moduleBase, loonBody
-var PRelay = DecodeParameter(resourceParams.get("relay") ?? "")
+var moduleBase, loonBody, loonScriptArgs
+var relayPolicy = DecodeParameter(resourceParams.get("relay") ?? "")
+var PRelay = relayPolicy.trim()
+if (resourceParams.has("relay") && (!PRelay || !ValidPolicy(relayPolicy))) {
+  assignmentError ||= "relay 参数无效，请填写中转策略或节点名，不能含逗号或控制字符。"
+}
 var PUOT = version >= 665 ? resourceParams.get("uot") ?? "" : ""
 var PcheckU = DecodeParameter(resourceParams.get("checkurl") ?? "")
 typeQ = PRelay != "" ? "server" : typeQ
@@ -4277,7 +4450,7 @@
 var subscriptionURL = SubscriptionURL(rocketLink ? rocketLink[1] : content0)
 const autoRetryEligible = remoteResource && version >= 921 && !inRetry &&
   typeQ === "server" &&
-  !PRelay && PProfile == 0 && Pdst !== "filter" && Pdst !== "rewrite" &&
+  PProfile == 0 && Pdst !== "filter" && Pdst !== "rewrite" &&
   !resourceParams.get("UA") && !retryUserAgent
 var autoRetryAgent = ""
 
@@ -4333,6 +4506,7 @@
   moduleIssues = RuleFailureLog()
   var args = sourceTools.argumentValues(schema.bindings || [], para)
   if (stash) return StashModuleRewrites(text, args)
+  loonScriptArgs = args
   var section = ""
   var expanded = text.split("\n").map(line => {
     var row = line.trim()
@@ -4432,8 +4606,12 @@
   var then = /\s+then\s+/i.exec(row)
   if (!then && !/^http-(?:request|response)\b/i.test(row)) return row
   var start = then ? then.index + then[0].length : 0
-  var action = row.slice(start).replace(/("(?:\\.|[^"\\])*")|\$\{([^{}]+)\}/g, (
-    token, literal, key) => {
+  // script 的对象参数要按名字取值。保留引用到脚本转换时，避免变成 {true, true}。
+  var body = row.slice(start)
+  var tokens = /^script\s*\(/.test(body) ?
+    /("(?:\\.|[^"\\])*"|`[^`]*`|\{(?:\$\{[^{}]+\}|[^{}])*\})|\$\{([^{}]+)\}/g :
+    /("(?:\\.|[^"\\])*")|\$\{([^{}]+)\}/g
+  var action = body.replace(tokens, (token, literal, key) => {
     if (literal) return token
     var arg = args[key]
     if (arg?.source != "loon") return token
@@ -4590,10 +4768,10 @@
         return FailResource("模块参数无效。" + err.message)
       }
     }
-    if ((typeQ === "server" || typeQ === "filter") && !PRelay && content0
-      .includes("{{{")) {
+    if ((typeQ === "server" || typeQ === "filter") && (content0.includes(
+        "{{{") || content0.includes("${"))) {
       var own = sourceTools.sourceArguments(content0, typeQ === "server", para,
-        false)
+        false, !!Ppolicy)
       if (own) {
         if (own.error) return FailResource("资源参数无效。" + own.error)
         if (own.empty) return ""
@@ -5149,8 +5327,8 @@
     if (hasTailscale && !converted && !PNS && !nodeIssues.length && !
       clashProviderEntries.size &&
       !loonRemote?.count && !loonRemote?.skipped) return TailscaleSetup()
-    var infoOnly = (autoRetryEligible || inRetry && !PRelay && remoteResource &&
-        version >= 921) &&
+    var infoOnly = (autoRetryEligible || inRetry && remoteResource && version >=
+        921) &&
       converted && !hasTailscale && !clashProviderEntries.size && !loonRemote
       ?.count &&
       !loonRemote?.skipped && nodes.every(IsSubscriptionInfoNode)
@@ -5202,6 +5380,11 @@
       var scriptMask = FilterScript(nodes, Psfilter)
       if (scriptMask) nodes = filterNodes((_, index) => scriptMask[index])
     }
+    // 保留节点订阅中的提示行，但不给提示地址生成中转规则。筛空和纯提示分开处理。
+    if (PRelay && nodes.length) {
+      nodes = filterNodes(node => !IsSubscriptionInfoNode(node))
+      if (!nodes.length) return FailInput("仅有订阅提示，未生成代理链规则", "请检查订阅内容或节点筛选条件。")
+    }
     nodeCounts.filtered = converted - nodes.length
     var adjustmentGroups = new Map()
     var relayRules = []
@@ -5256,7 +5439,7 @@
         }
       }
     }
-    NotifyNodeResult(nodes.length, {
+    NotifyNodeResult(PRelay ? relayRules.length : nodes.length, {
       failed: !!failure,
       filteredOut: allFiltered,
       nodeContent,
@@ -5427,6 +5610,8 @@
   if (PNS) counts.push((relay ? "未生成 " : "未导入 ") + PNS + " 条")
   if (nodeCounts.filtered) counts.push("筛除 " + nodeCounts.filtered + " 条")
   if (nodeCounts.duplicates) counts.push("去重 " + nodeCounts.duplicates + " 条")
+  if (nodeCounts.relayDuplicates) counts.push("合并重复地址 " + nodeCounts
+    .relayDuplicates + " 条")
   if (adjusted > hostAdjusted) counts.push("校验调整 " + (adjusted - hostAdjusted) +
     " 条")
   if (hostAdjusted) counts.push("连接调整 " + hostAdjusted + " 条")
@@ -6078,6 +6263,7 @@
 
   var nodes = [],
     rules = []
+  var relayKeys = PRelay ? new Set() : null
   var names = new Set()
   var nextSuffix = new Map()
   for (var entry of entries) {
@@ -6113,7 +6299,11 @@
     if (PRelay) {
       var rule = NodeRelayRule(finalRow, PRelay)
       if (!rule) continue
-      rules.push(rule)
+      // 只合并规则。节点仍参与编号、重名处理及 cnt 明细。
+      if (!relayKeys.has(rule.key)) {
+        relayKeys.add(rule.key)
+        rules.push(rule.text)
+      }
     }
     if (duplicate) {
       nextSuffix.set(key, next)
@@ -6125,6 +6315,7 @@
     if (adjustment) RecordNodeReason(adjustments, adjustment.protocol,
       adjustment.reason, false, source)
   }
+  if (PRelay) nodeCounts.relayDuplicates = nodes.length - rules.length
   return {
     nodes,
     rules
@@ -6278,16 +6469,40 @@
   return cnt0
 }
 
+// 输入已由 NodeHost 验证。展开 IPv6 仅用于比较，输出保留首个地址写法。
+function RelayIPv6Key(ip) {
+  var expanded = ip.replace(/\d+\.\d+\.\d+\.\d+$/, tail => {
+    var octets = tail.split(".").map(Number)
+    return (octets[0] * 256 + octets[1]).toString(16) + ":" + (octets[2] *
+      256 + octets[3]).toString(16)
+  })
+  var [left, right] = expanded.split("::")
+  var head = left ? left.split(":") : []
+  var tail = right ? right.split(":") : []
+  return head.concat(Array(8 - head.length - tail.length).fill("0"), tail).map(
+    group => parseInt(group, 16)).join(":")
+}
+
 function NodeRelayRule(node, policy) {
   var endpoint = /^([a-z][\w-]*)\s*=\s*([^,\s]+):(\d+)\s*(?=,|$)/i.exec(node)
   try {
     if (!endpoint) NodeInvalid("代理链节点缺少有效服务器地址或端口")
     var address = NodeHost(endpoint[2])
     NodePort(endpoint[3])
-    if (address.startsWith("[")) return "ip6-cidr," + address.slice(1, -1) +
-      "/128," + policy
-    if (IsIPv4(address)) return "ip-cidr," + address + "/32," + policy
-    return "host-suffix," + address + "," + policy
+    if (address.startsWith("[")) {
+      var ip = address.slice(1, -1)
+      return {
+        key: RelayIPv6Key(ip),
+        text: "ip6-cidr," + ip + "/128," + policy
+      }
+    }
+    address = address.toLowerCase().replace(/\.$/, "")
+    var match = IsIPv4(address) ? "ip-cidr," + address + "/32" : "host," +
+      address
+    return {
+      key: address,
+      text: match + "," + policy
+    }
   } catch (err) {
     return NodeSkip(endpoint ? endpoint[1] : node.split("=")[0], err
       .nodeReason || "代理链节点地址无效", false, {
@@ -7086,7 +7301,48 @@
   return /^(?:max[-_]size|timeout|binary(?:[-_]body)?[-_]mode)$/.test(key)
 }
 
-function LoonScriptRewrite(phase, pattern, url, options) {
+// 仅将 script 明确引用的参数写入脚本 URL 的片段，不改变下载地址或查询串。
+function LoonScriptURL(url, argument, named) {
+  if (!argument) return url
+  var values = new Map()
+
+  function decode(s) {
+    try {
+      return decodeURIComponent(s)
+    } catch (_) {
+      return s
+    }
+  }
+  if (named) {
+    for (var field of argument.slice(1, -1).split(",")) {
+      var key = field.trim().replace(/^\$\{([^{}]+)\}$/, "$1")
+      var arg = loonScriptArgs?.[key]
+      if (arg?.source !== "loon") NodeInvalid("Loon 脚本引用了未声明的插件参数")
+      values.set(key, arg.value)
+    }
+  } else {
+    // 字符串形式的键值对可直接读取。其它文本作为单个 argument 保留。
+    var pairs = argument.split("&")
+    if (pairs.every(pair => /^[^\s=&?#{}"'/:]+=/u.test(pair))) {
+      for (var pair of pairs) {
+        var pos = pair.indexOf("=")
+        values.set(decode(pair.slice(0, pos)), decode(pair.slice(pos + 1)))
+      }
+    } else values.set("argument", argument)
+  }
+  var hash = url.indexOf("#")
+  var parts = []
+  if (hash >= 0) {
+    parts = url.slice(hash + 1).split("&").filter(pair => pair && !values.has(
+      decode(pair.split("=", 1)[0])))
+    url = url.slice(0, hash)
+  }
+  for (var [name, value] of values) parts.push(encodeURIComponent(name) + "=" +
+    encodeURIComponent(value))
+  return url + "#" + parts.join("&")
+}
+
+function LoonScriptRewrite(phase, pattern, url, options, argument, named) {
   var enabled = NodeBool(options.enable ?? options.enabled, true)
   if (!enabled && !moduleIssues && !preserveDisabled) return ""
   if (Object.keys(options).some(key => !IgnoreScriptRuntimeOption(key) &&
@@ -7096,8 +7352,9 @@
   }
   var stage = NodeBool(options["requires-body"] ?? options.requires_body,
     false) ? "body" : "header"
+  var path = LoonRewriteURL(ModuleScriptURL(url))
   return pattern + (enabled ? " url " : " -url ") + "script-" + phase + "-" +
-    stage + " " + LoonRewriteURL(ModuleScriptURL(url))
+    stage + " " + LoonScriptURL(path, argument, named)
 }
 
 function LoonRewrite2QX(row, kind) {
@@ -7116,8 +7373,11 @@
       .exec(row)
     if (!match) NodeInvalid("Loon 脚本缺少 URL 匹配条件")
     var options = ReadLoonOptions(SplitLoonFields(match[3]))
+    var argument = options.argument
+    delete options.argument
     return LoonScriptRewrite(match[1].toLowerCase(), LoonRewritePattern(match[
-      2], true), options["script-path"], options)
+        2], true), options["script-path"], options,
+      argument, /^\{\s*[\w.-]+(?:\s*,\s*[\w.-]+)*\s*\}$/.test(argument))
   }
   if (kind != "modern") NodeInvalid("无法等价转换此 Loon 重写或脚本动作")
   var match =
@@ -7126,11 +7386,16 @@
   if (!match) NodeInvalid("无法等价保留 Loon 的复合匹配条件或插件变量")
   var phase = match[1].toLowerCase()
   var pattern = LoonRewritePattern(match[2], !!match[3])
-  var script = /^script\(("(?:\\.|[^"\\])*")\)(?:\s+with\s+(.+))?$/.exec(match[
-    4])
+  var script =
+    /^script\s*\(\s*("(?:\\.|[^"\\])*")\s*(?:,\s*(\{(?:\$\{[^{}]+\}|[^{}])*\}|"(?:\\.|[^"\\])*"|`[^`]*`)\s*)?\)(?:\s+with\s+(.+))?$/
+    .exec(match[4])
   if (script) {
+    var argument = script[2]
+    var named = argument?.startsWith("{")
+    if (argument && !named) argument = argument.startsWith("`") ? argument
+      .slice(1, -1) : LoonUnquote(argument)
     return LoonScriptRewrite(phase, pattern, LoonUnquote(script[1]),
-      ReadLoonOptions(SplitLoonFields(script[2] ?? "")))
+      ReadLoonOptions(SplitLoonFields(script[3] ?? "")), argument, named)
   }
   var action = /^([a-z][\w.]*)\((.*)\)$/.exec(match[4])
   if (!action) NodeInvalid("无法等价保留 Loon 的多动作、脚本参数或插件变量")
@@ -7862,7 +8127,8 @@
       var policy = fields && fields.length == 3 ? Ppolicy || UnquoteRuleField(
         fields[2]) : ""
       var entry = ResourceRemoteEntry(url, "规则集-" + (entries.length + 1))
-      if (!entry || !policy || !ValidPolicy(policy) || /["'\\]/.test(policy) ||
+      if (!entry || /\{\{\{[^{}]+\}\}\}/.test(url) || !policy || !ValidPolicy(
+          policy) || UnresolvedRulePolicy(policy) || /["'\\]/.test(policy) ||
         urls.has(url)) {
         reason = "RULE-SET 地址或策略无法安全保留，或引用重复，请按原顺序手动添加"
         break
@@ -7942,6 +8208,11 @@
   return field.replace(/^(["'])([\s\S]*)\1$/, "$2")
 }
 
+// 缺省策略未填写时保留其它可用规则，不把占位符写进分流或远程 RULE-SET。
+function UnresolvedRulePolicy(value) {
+  return !Ppolicy && /^(?:\{\{\{[^{}]+\}\}\}|\$\{[^{}]+\})$/.test(value)
+}
+
 function NormalizeRulePolicy(policy) {
   return /^(?:reject-tinygif|reject-drop)$/i.test(policy) ? "reject" : policy
 }
@@ -8051,11 +8322,13 @@
   var urlRegex = /^url-regex$/i.test(kind)
   var domainRegex = /^domain-regex$/i.test(kind)
   if (kind.toLowerCase() == "final") {
+    if (UnresolvedRulePolicy(match)) return skip("请为分流填写策略参数")
     if (fields.length != 2 || !match || match.includes(",")) return skip(
       "FINAL 规则需要一个有效策略")
     return RuleNoteJoin(parts.note, kind + ", " + (Ppolicy ||
       NormalizeRulePolicy(match)))
   }
+  if (/\{\{\{[^{}]+\}\}\}/.test(match)) return skip("分流匹配字段含未解析的参数")
   if (!urlRegex && !
     /^(?:domain(?:-suffix|-keyword|-wildcard|-regex)?|host(?:-suffix|-keyword|-wildcard)?|ip-cidr6?|ip6-cidr|ip-asn|geoip|user-agent)$/i
     .test(kind)) {
@@ -8070,6 +8343,7 @@
     "DIRECT" :
     urlRegex && flag == 2 ? "REJECT" : "Shawn"
   var options = tail.slice(1)
+  if (UnresolvedRulePolicy(policy)) return skip("请为分流填写策略参数")
   if (!match || !policy) return skip("分流缺少匹配内容或有效策略")
   if ((!urlRegex && !domainRegex && match.includes(",")) || policy.includes(
     ",")) return skip("含逗号的分流字段无法安全转换", true)
@@ -9274,8 +9548,9 @@
     var fields = SplitRuleFields(rule)
     var provider = fields && Object.prototype.hasOwnProperty.call(providers,
       fields[1]) && providers[fields[1]]
-    if (!fields || !fields[2] || !ValidPolicy(fields[2]) || fields.slice(3)
-      .some(key => !/^no[-_]resolve$/i.test(key))) {
+    if (!fields || !fields[2] || !ValidPolicy(fields[2]) ||
+      UnresolvedRulePolicy(fields[2]) || fields.slice(3).some(key => !
+        /^no[-_]resolve$/i.test(key))) {
       skip(rule, "RULE-SET 含无法保留的附加条件")
       continue
     }

```
</details>
