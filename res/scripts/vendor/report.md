生成时间：2026-12-31 18:24:29（北京时间 UTC+8）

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
-☑️ 资源解析器 ©𝐒𝐡𝐚𝐰𝐧  ⟦2026-12-30 18:40⟧
+☑️ 资源解析器 ©𝐒𝐡𝐚𝐰𝐧  ⟦2026-12-31 17:06⟧
 ----------------------------------------------------------
 🛠 发现 𝐁𝐔𝐆 请反馈: https://t.me/ShawnKOP_Parser_Bot
 ⛳️ 关注 🆃🅶 相关频道: https://t.me/QuanX_API
@@ -106,7 +106,8 @@
   ❖ cnt=1 高于 ntf。节点显示完整保留列表，重写和分流附规则类型预览
   ❖ dbg=1 或 type=X 在已有横幅上补充输入格式
 ⦿ sfilter/srename 通过资源链接或路径的 #参数 设置，脚本须为每个输入节点返回一项结果
-⦿ 类型参数 type=domain-set/rule/module/list/nodes
+⦿ 重写资源 build 991+ 若重定向后相对脚本路径变化，可用 script-base=https%3A%2F%2Fcdn.example.com%2Fm%2F 固定脚本目录
+⦿ 类型参数 type=domain-set/rule/module/loon/list/nodes
   ❖ 当解析器未能正确识别类型时, 可尝试使用此参数强制指定
 ⦿ 隐藏参数 hide=0, 禁用筛除的分流/重写，默认方式为删除
 ⦿ profile=111 , URL-Scheme 添加 QuanX 类型配置中远程资源
@@ -127,9 +128,27 @@
 
 // 解析器参数按需添加，模块参数带来源声明的默认值。
 $parser.hashSchema = function () {
+  // 原生入口不带参数。uiToHash 只需完整字段定义，保存时不必重新扫描节点或分流。
+  var saving = arguments[0] === "save";
+  // 在同一层的逗号处分隔，保留引号和内嵌数组或对象。
+  function fields(text) {
+    var list = [], start = 0, quote = "", depth = 0;
+    for (var i = 0; i < text.length; i++) {
+      var c = text[i];
+      if (quote) {
+        if (c === "\\") i++;
+        else if (c === quote) quote = "";
+      } else if (c === '"' || c === "'") quote = c;
+      else if (c === "[" || c === "{") depth++;
+      else if (c === "]" || c === "}") depth = Math.max(0, depth - 1);
+      else if (!depth && c === ",") { list.push(text.slice(start, i).trim()); start = i + 1; }
+    }
+    return list.concat(text.slice(start).trim());
+  }
   // v2 三个入口会被单独提取。声明只在这里读取，主流程也用同一份默认值。
   function _moduleItems(content) {
     var items = [], seen = Object.create(null);
+    content = content.replace(/^\uFEFF/, "");
     function scalar(value) {
       var s = value.trim();
       if (/^".*"$/.test(s)) {
@@ -137,23 +156,14 @@
       }
       return /^'.*'$/.test(s) ? s.slice(1, -1).replace(/''/g, "'") : s;
     }
-    function fields(text) {
-      var list = [], start = 0, quote = "";
-      for (var i = 0; i < text.length; i++) {
-        var c = text[i];
-        if (quote) {
-          if (c === "\\") i++;
-          else if (c === quote) quote = "";
-        } else if (c === '"' || c === "'") quote = c;
-        else if (c === ",") { list.push(text.slice(start, i).trim()); start = i + 1; }
-      }
-      return list.concat(text.slice(start).trim());
-    }
     function add(source, name, spec) {
       if (!name || seen[name] || /[{}\x00-\x1f]/.test(name)) return;
       var key;
       try { key = "arg." + encodeURIComponent(name); } catch (e) { return; }
-      var type = spec.type === "input" ? "text" : spec.type;
+      var type = String(spec.type || "").trim().toLowerCase();
+      if (/^(number|integer|url)$/.test(type)) { spec["value-type"] = type; type = "text"; }
+      if (type === "input") type = "text";
+      var numeric = /^(number|integer)$/i.test(spec["value-type"]);
       var item = { type: type, key: key, label: spec.title || name, value: spec.default || "" };
       if (spec.description) item.description = spec.description;
       if (type === "switch") {
@@ -165,50 +175,130 @@
         item.options = spec.options.filter(function (option) { return option.value !== undefined; })
           .map(function (option) { return { label: option.label || option.value, value: option.value }; });
         if (!item.options.length) return;
-        if (source === "stash" && spec.default === undefined) {
+        if (!item.options.some(function (option) { return option.value === item.value; })) {
+          item.value = source === "stash" ? "" : item.options[0].value;
+        }
+        if (!item.value && !item.options.some(function (option) { return option.value === ""; })) {
           item.options = [{ label: "请选择", value: "" }].concat(item.options);
         }
       } else if (type !== "text") return;
-      // 绑定规则仅供 JS 主流程读取，不写入原生控件 JSON。
-      Object.defineProperty(item, "binding", { value: { source: source, name: name, spec: spec } });
+      var hints = [];
+      if (type === "text") {
+        if (numeric) item.keyboard = "numeric";
+        else if (/^url$/i.test(spec["value-type"]) || /^https?:\/\//i.test(item.value)) item.keyboard = "url";
+      }
+      if (source === "stash") {
+        if (/^(true|yes|1)$/i.test(spec.required)) hints.push("必填");
+        var min = spec[numeric ? "minimum" : "min-length"], max = spec[numeric ? "maximum" : "max-length"];
+        var limit = min != null && max != null ? min + "–" + max : min != null ? "至少 " + min : max != null ? "至多 " + max : "";
+        if (limit) hints.push((numeric ? "范围 " : "长度 ") + limit + (numeric ? "" : " 字符"));
+      }
+      if (hints.length) item.description = [item.description, hints.join(" · ")].filter(Boolean).join("\n");
+      // 绑定信息仅供脚本使用，不写入原生控件 JSON。
+      // 同一校验同时供旧链接回填及实际保存使用。
+      function validate(value) {
+        if (/[\x00-\x1f\x7f\u0085\u2028\u2029]/.test(value)) return item.label + " 只能填写单行内容";
+        if (type === "switch" && !/^(true|false|1|0|yes|no|on|off)$/i.test(value)) return item.label + " 需要开关值";
+        if (type === "select" && !item.options.some(function (option) { return option.value === value; })) return "请重新选择「" + item.label + "」";
+        if (numeric && value && (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(value) || !Number.isFinite(+value) ||
+            /^integer$/i.test(spec["value-type"]) && !Number.isSafeInteger(+value))) return item.label + " 的数字无效";
+        if (source !== "stash") return "";
+        if (/^(true|yes|1)$/i.test(spec.required) && !value.trim()) return "请填写「" + item.label + "」";
+        var size = numeric ? Number(value) : Array.from(value).length;
+        if (value && (size < Number(spec[numeric ? "minimum" : "min-length"]) ||
+            size > Number(spec[numeric ? "maximum" : "max-length"]))) return item.label + " 超出允许范围";
+        return "";
+      }
+      Object.defineProperty(item, "binding", { value: { source: source, name: name, spec: spec, numeric: numeric, validate: validate } });
       seen[name] = true;
       items.push(item);
     }
 
-    var lines = content.split(/\r?\n/);
-    // 面板没有全局 YAML()。只读取 Stash v1 的块式声明，正文留给原有 YAML 解析器。
-    if (/^arguments-version:[ \t]*1[ \t]*(?:#.*)?\r?$/m.test(content)) {
-      var indent = 0, spec, option, name, inside = false;
+    var lines;
+    // 面板没有全局 YAML()。只读参数声明，正文留给主流程的 YAML 解析器。
+    function mapping(value) {
+      var result = Object.create(null);
+      fields(value.slice(1, -1)).forEach(function (field) {
+        var pair = /^([\w-]+)\s*:\s*(.*)$/.exec(field);
+        if (pair) result[pair[1]] = pair[1] === "options" ? choices(pair[2]) : scalar(pair[2]);
+      });
+      return result;
+    }
+    function choices(value) {
+      return /^\[.*\]$/.test(value) ? fields(value.slice(1, -1)).filter(Boolean).map(function (entry) {
+        return /^\{.*\}$/.test(entry) ? mapping(entry) : choice(scalar(entry));
+      }) : [];
+    }
+    if (content.includes("arguments:") && /^http:/m.test(content)) {
+      var inline = /^arguments:[ \t]*\{(.*)\}[ \t]*(?:#.*)?\r?$/m.exec(content);
+      if (inline) {
+        fields(inline[1]).forEach(function (pair) {
+          var entry = /^([\w.-]+)\s*:\s*(\{.*\})$/.exec(pair);
+          if (entry) add("stash", entry[1], mapping(entry[2]));
+        });
+        return items;
+      }
+    }
+    if (content.includes("arguments") && (/^arguments-version:[ \t]*["']?1["']?[ \t]*(?:#.*)?\r?$/m.test(content) ||
+        /^arguments:[ \t]*(?:#.*)?\r?$/m.test(content) && /^http:[ \t]*(?:#.*)?\r?$/m.test(content))) {
+      var indent = 0, spec, option, name;
+      var start = /^arguments:[ \t]*(?:#.*)?\r?$/m.exec(content);
+      if (!start) return items;
+      var rest = content.slice(start.index + start[0].length);
+      var stop = /^[^ \t\r\n#]/m.exec(rest);
+      lines = (stop ? rest.slice(0, stop.index) : rest).split(/\r?\n/);
       for (var line of lines) {
         if (/^(?:\s*#|\s*$)/.test(line)) continue;
-        if (/^arguments:\s*(?:#.*)?$/.test(line)) { inside = true; continue; }
-        if (!inside) continue;
-        if (/^\S/.test(line)) break;
-        var field = /^( +)(-\s+)?([a-zA-Z][\w-]*)\s*:\s*(.*)$/.exec(line);
+        var inlineOption = /^( +)-\s*(\{.*\})\s*(?:#.*)?$/.exec(line);
+        if (spec && inlineOption) { spec.options.push(mapping(inlineOption[2])); option = null; continue; }
+        var field = /^( +)(-\s+)?([\w.-]+)\s*:\s*(.*)$/.exec(line);
         if (!field) continue;
         if (!indent) indent = field[1].length;
         var prop = field[3], value = scalar(field[4].replace(/("(?:\\.|[^"\\])*"|'(?:''|[^'])*')|\s+#.*$/g, function (_, s) { return s || ""; }));
         if (field[1].length === indent) {
           if (spec) add("stash", name, spec);
           name = prop;
-          spec = Object.create(null);
-          spec.options = [];
+          spec = /^\{.*\}$/.test(value) ? mapping(value) : Object.create(null);
+          if (!Array.isArray(spec.options)) spec.options = [];
           option = null;
         } else if (field[2] || option && field[1].length > option.depth) {
           if (field[2]) { option = { depth: field[1].length }; spec.options.push(option); }
           if (prop === "label" || prop === "value") option[prop] = value;
-        } else if (prop !== "options") spec[prop] = value;
+        } else {
+          option = null;
+          spec[prop] = prop === "options" ? choices(value) : value;
+        }
       }
       if (spec) add("stash", name, spec);
       return items;
     }
 
-    var desc = /^[ \t]*#!arguments-desc[ \t]*=[ \t]*(.*)$/im.exec(content);
+    var desc = /#!arguments-desc/i.test(content.slice(0, 16384)) && /^[ \t]*#!arguments-desc[ \t]*=[ \t]*(.*)$/im.exec(content);
+    var descriptions = Object.create(null);
+    if (desc) desc[1].split(/\\n/).forEach(function (entry) {
+      var pair = /^\s*([^:：\s]+)\s*[:：]\s*(.+)$/.exec(entry);
+      if (pair) descriptions[pair[1]] = pair[2];
+    });
+    // 大部分模块只有几行声明，不为每条重写创建子串或逐条执行字段解析。
     var loon = false;
+    lines = [];
+    for (var at = content.indexOf("#!"); at >= 0; at = content.indexOf("#!", at + 2)) {
+      if (content.slice(at, at + 5).toLowerCase() !== "#!arg") continue;
+      var left = at;
+      while (left && /[ \t\uFEFF]/.test(content[left - 1])) left--;
+      if (left && !/[\r\n]/.test(content[left - 1])) continue;
+      var end = content.indexOf("\n", at);
+      lines.push(content.slice(at, end < 0 ? content.length : end));
+      if (end < 0) break;
+      at = end - 2;
+    }
+    if (content.includes("[") && /\[\s*argument\s*\]/i.test(content)) {
+      lines = content.match(/^[ \t]*(?:#!arg[^\r\n]*|\[[^\r\n]*\]|[^\s=;#]+[ \t]*=[ \t]*(?:input|select|switch|number|integer|url)\b[^\r\n]*)/gim) || [];
+    }
     lines.forEach(function (line) {
       line = line.trim();
       if (/^\[.+\]/.test(line)) loon = /^\[\s*argument\s*\]/i.test(line);
-      var arg = /^#!arg\s+(switch|text|select)\s+([^\s=]+)\s*=\s*(.*)$/i.exec(line);
+      var arg = /^#!arg\s+(switch|text|select|number|integer|url)\s+([^\s=]+)\s*=\s*(.*)$/i.exec(line);
       if (arg) {
         var type = arg[1].toLowerCase();
         var values = type === "select" ? arg[3].split(/\s*\|\s*/).filter(Boolean) : [arg[3]];
@@ -222,11 +312,11 @@
           var name = (split < 0 ? pair : pair.slice(0, split)).trim();
           var value = split < 0 ? "" : scalar(pair.slice(split + 1));
           add("surge", name, { type: /^(true|false)$/i.test(value) ? "switch" : "text", default: value,
-            description: !i && desc ? desc[1].replace(/\\n/g, "\n") : "" });
+            description: descriptions[name] || (!i && desc ? desc[1].replace(/\\n/g, "\n") : "") });
         });
         return;
       }
-      var plugin = loon && /^([^\s=;#]+)\s*=\s*(input|select|switch)\s*(?:,(.*))?$/i.exec(line);
+      var plugin = loon && /^([^\s=;#]+)\s*=\s*(input|select|switch|number|integer|url)\s*(?:,(.*))?$/i.exec(line);
       if (plugin) {
         var spec = { type: plugin[2].toLowerCase(), options: [] };
         fields(plugin[3] || "").forEach(function (entry) {
@@ -244,6 +334,417 @@
   }
 
 
+  // 992+ 只整理面板副本。原声明仍按作者顺序供正文替换和校验使用。
+  function _moduleGroups(items) {
+    var switches = [], groups = new Map(), rest = [], sections = [];
+    var counts = new Map(), apps = new Set();
+    var entries = items.map(function (original) {
+      var item = Object.assign({}, original);
+      Object.defineProperty(item, "binding", { value: original.binding });
+      var title = item.label.trim();
+      // 只使用标题中的明确前缀，不靠相邻参数猜归属，也不拆普通英文键名或网址。
+      var prefix = (original.binding.spec.title || /[\u3400-\u9fff]/.test(title)) &&
+        /^([^-－–—|｜:：\[\]【】\/]{1,24})[-－–—|｜:：]\s*([^\s\/-].*)$/.exec(title);
+      var name = prefix && prefix[1].trim(), label = name ? prefix[2] : title;
+      if (item.description && item.description.trim() === title) delete item.description;
+      if (item.type === "select") formatChoices(item, label);
+      var app = item.type === "switch" && name && label === "脚本开关";
+      if (app) apps.add(name);
+      else if (name) counts.set(name, (counts.get(name) || 0) + 1);
+      return { item, name, label, app };
+    });
+    for (var entry of entries) {
+      var { item, name, label, app } = entry;
+      if (app && (apps.size > 1 || counts.has(name))) {
+        item.label = name;
+        switches.push(item);
+      } else if (!app && name && (apps.has(name) || counts.get(name) > 1 ||
+                 apps.size > 1 && /[\u3400-\u9fff]/.test(name))) {
+        if (!groups.has(name)) groups.set(name, []);
+        item.label = label;
+        groups.get(name).push(item);
+      } else rest.push(item);
+    }
+    function group(title, rows) {
+      if (rows.length) sections.push({ type: "group", title: title, items: rows });
+    }
+    group("🧩 应用开关", switches);
+    groups.forEach(function (rows, name) { group("⚙️ " + name, rows); });
+    group("🧩 模块设置", rest);
+    return sections;
+
+    function formatChoices(item, label) {
+      var options = item.options;
+      // 作者自定义的选项文字优先。0/1 也可能是次数或档位，必须有明确的开关语义。
+      if (options.some(function (o) { return o.label !== o.value; })) return;
+      var values = options.map(function (o) { return o.value.toLowerCase(); });
+      if (values.length === 2 && values.includes("0") && values.includes("1")) {
+        var hint = /^(?:设置为|设为)\s*([01])\s*(?:则|时)\s*(.+?)\s*[。.]?$/.exec(item.description || "");
+        var exact = hint && (hint[2] === label || hint[2] === item.label);
+        if (!exact && !(label === "脚本开关" && !item.description)) return;
+        item.type = "switch";
+        item.onValue = exact ? hint[1] : "1";
+        item.offValue = item.onValue === "1" ? "0" : "1";
+        item.value = item.value === item.onValue;
+        delete item.options;
+        if (exact) delete item.description;
+        return;
+      }
+      var labels;
+      if (values.includes("show") && values.includes("hide")) labels = {show:"显示", hide:"隐藏", auto:"自动"};
+      else if (values.includes("on") && values.includes("off")) labels = {on:"开启", off:"关闭", auto:"自动"};
+      else if (/日志(?:等级|级别)|log[ _-]?level/i.test(label)) {
+        labels = {error:"错误", warn:"警告", warning:"警告", info:"信息", debug:"调试", trace:"跟踪",
+          off:"关闭", none:"无", verbose:"详细", fatal:"致命错误", silent:"静默", default:"默认"};
+      }
+      if (!labels || !values.every(function (v) { return Object.prototype.hasOwnProperty.call(labels, v); })) return;
+      var translated = values.map(function (v) { return labels[v]; });
+      if (new Set(translated).size !== values.length) return;
+      item.options = options.map(function (o, i) { return { label: translated[i], value: o.value }; });
+    }
+  }
+
+  // 993+ 的节点、分流面板只看上一次原文。三个入口独立执行，不调用转换器或运行用户脚本。
+  function _sourceSchema(schema) {
+    var text = resource.content;
+    if (saving || build < 993 || !Number.isFinite(build) || !text || typeof text !== "string" ||
+        (resourceType !== "server" && resourceType !== "filter") || text.length > 1048576) return schema;
+    try {
+      // App 按 UTF-8 大小限制原文。离线模拟或旧缓存也遵守相同上限。
+      if (text.length > 349525 && /[^\x00-\x7f]/.test(text)) {
+        var bytes = text.length;
+        for (var i = 0; i < text.length; i++) {
+          var c = text.charCodeAt(i);
+          if (c < 128) continue;
+          bytes += c < 2048 || c >= 0xd800 && c <= 0xdfff ? 1 : 2;
+          if (bytes > 1048576) return schema;
+        }
+      }
+      var server = resourceType === "server";
+      var data = _inspectSource(text, server);
+      if (!data.total && !data.header && !data.hints.size) return schema;
+      var hidden = new Set(), link = String(resource.link || "");
+      var localParams = !/^https?:\/\//i.test(link) && !link.includes("#") && /^\s*#[ \t]*[a-z][\w-]*=/i.test(text);
+      if (data.total && !data.partial && !localParams) {
+        if (server) {
+          if (!data.counts.has("VMess")) hidden.add("aead");
+          if (!data.counts.has("SS") && !data.counts.has("SSR")) hidden.add("uot");
+          if (data.plain) { hidden.add("cert"); hidden.add("alpn"); }
+        } else {
+          // 纯域名也可按域名做 pset 映射。relay 只用于以节点订阅生成分流的场景。
+          hidden.add("relay");
+        }
+      }
+      if (link.includes("#")) {
+        for (var pair of link.slice(link.indexOf("#") + 1).split("&")) {
+          var key = pair.split("=", 1)[0].trim();
+          hidden.delete(key === "tls-verification" ? "cert" : key);
+        }
+      }
+      // 仅精简「添加参数」。旧链接、正在编辑的值和保存逻辑始终使用完整定义。
+      Object.defineProperty(schema, "sourceInfo", { value: data });
+      if (hidden.size) {
+        Object.defineProperty(schema, "fullSections", { value: schema.sections });
+        schema.sections = schema.sections.map(function (group) {
+          return Object.assign({}, group, {items: group.items.filter(it => !hidden.has(it.key))});
+        }).filter(group => group.items.length);
+      }
+    } catch (e) { /* 无法识别时保留原面板 */ }
+    return schema;
+  }
+
+  function _inspectSource(text, server) {
+    var data = {total:0, counts:new Map(), regions:new Map(), policies:new Map(), info:0, flow:{},
+      plain:true, partial:false, preview:[], header:"", format:"", hints:new Set()};
+    var formats = new Set(), wrapped = false, limit = 30000;
+    function count(map, key) { map.set(key, (map.get(key) || 0) + 1); }
+    function unquote(s) { return s.trim().replace(/^(["'])(.*)\1$/, "$2"); }
+    function displayName(raw) {
+      try { return decodeURIComponent(raw); } catch (e) { return ""; }
+    }
+    // 面板没有 Buffer、atob 或解析主流程的 Base64Code。
+    var lookup;
+    function decode(input) {
+      var s = input.replace(/\s/g,"").replace(/-/g,"+").replace(/_/g,"/").replace(/={1,2}$/,"");
+      if (!s || s.length % 4 === 1 || /[^a-z0-9+/]/i.test(s)) return "";
+      if (!lookup) {
+        lookup = new Uint8Array(128);
+        var alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
+        for (var j = 0; j < 64; j++) lookup[alphabet.charCodeAt(j)] = j;
+      }
+      var decoded = new Uint8Array(Math.floor(s.length * 3 / 4)), n = 0, bits = 0, value = 0;
+      for (var i = 0; i < s.length; i++) {
+        value = (value << 6) | lookup[s.charCodeAt(i)];
+        bits += 6;
+        if (bits >= 8) { bits -= 8; decoded[n++] = value >> bits; }
+      }
+      var bytes = "";
+      for (var p = 0; p < n; p += 4096) bytes += String.fromCharCode.apply(null,decoded.subarray(p,p+4096));
+      return displayName(bytes.replace(/[%\x80-\xff]/g, c => "%" + c.charCodeAt(0).toString(16)));
+    }
+    var protocols = {ss:"SS", shadowsocks:"SS", ssr:"SSR", shadowsocksr:"SSR", trojan:"Trojan",
+      vmess:"VMess", vless:"VLESS", hysteria2:"Hy2", hy2:"Hy2", anytls:"AnyTLS", any:"AnyTLS",
+      http:"HTTP", https:"HTTPS", socks:"SOCKS5", socks5:"SOCKS5", ssocks:"SOCKS5", "socks5-tls":"SOCKS5",
+      mieru:"mieru", mierus:"mieru", tuic:"TUIC", hysteria:"Hy1", wg:"WireGuard", wireguard:"WireGuard", tailscale:"Tailscale"};
+    var flags = {"香港":"🇭🇰",HK:"🇭🇰","台湾":"🇹🇼","台灣":"🇹🇼",TW:"🇹🇼","日本":"🇯🇵",JP:"🇯🇵",
+      "韩国":"🇰🇷","韓國":"🇰🇷",KR:"🇰🇷","新加坡":"🇸🇬",SG:"🇸🇬","美国":"🇺🇸","美國":"🇺🇸",US:"🇺🇸",
+      "英国":"🇬🇧","英國":"🇬🇧",UK:"🇬🇧",GB:"🇬🇧","德国":"🇩🇪","德國":"🇩🇪",DE:"🇩🇪","法国":"🇫🇷","法國":"🇫🇷",
+      FR:"🇫🇷","加拿大":"🇨🇦",CA:"🇨🇦","澳大利亚":"🇦🇺","澳洲":"🇦🇺",AU:"🇦🇺","澳门":"🇲🇴","澳門":"🇲🇴",MO:"🇲🇴"};
+    function node(kind, name, source, plain) {
+      var key = typeof kind === "string" ? kind.toLowerCase() : "";
+      if (!Object.prototype.hasOwnProperty.call(protocols,key)) { data.partial = true; return; }
+      var label = protocols[key];
+      if (["TUIC","Hy1","WireGuard","Tailscale"].includes(label)) {
+        data.hints.add(label); data.partial = true;
+        if (label === "Tailscale") return;
+      }
+      count(data.counts,label);
+      formats.add(source);
+      data.total++;
+      if (!plain || !["SS","SSR","HTTP","SOCKS5"].includes(label)) data.plain = false;
+      if (typeof name !== "string" || !name || name.length > 512) { data.preview = null; return; }
+      if (data.preview) data.preview.push(name);
+      var tag = name.trim().replace(/^[^\p{L}\p{N}]+/u, "");
+      if (/^(?:剩[余餘]流量|流量剩[余餘]|已用流量|[总總]流量|到期|套餐到期|订阅到期|訂閱到期|有效期至|重置|距[离離]下次重置|expires?\b|remaining traffic|(?:官网|官網|电报群|TG群|Telegram)\s*[:：|])/i.test(tag)) {
+        data.info++;
+        var capacity = /(?:剩[余餘]流量|流量剩[余餘]|remaining traffic)\s*[:：]?\s*(\d+(?:\.\d+)?\s*(?:[KMGT]i?)?B)\b/i.exec(tag);
+        var date = /(?:到期(?:时间|時間|日期)?|有效期至|expires?(?: on)?)\s*[:：]?\s*(\d{4}[-/.]\d{1,2}[-/.]\d{1,2})/i.exec(tag);
+        for (var [field, hit] of [["remaining",capacity],["expiry",date]]) {
+          if (hit) data.flow[field] = data.flow[field] === undefined || data.flow[field] === hit[1] ? hit[1] : null;
+        }
+        return;
+      }
+      var flag = /[\u{1f1e6}-\u{1f1ff}]{2}/u.exec(name);
+      var region = /^(香港|台湾|台灣|日本|韩国|韓國|新加坡|美国|美國|英国|英國|德国|德國|法国|法國|加拿大|澳大利亚|澳洲|澳门|澳門|HK|TW|JP|SG|KR|US|UK|GB|DE|FR|CA|AU|MO)(?![a-z])/i.exec(tag);
+      if (flag || region) count(data.regions,flag ? flag[0] : flags[region[1].toUpperCase()]);
+    }
+    function nodeLine(line) {
+      var uri = /^([\w-]+):\/\/(\S.*)$/.exec(line);
+      if (uri) {
+        var kind = uri[1].toLowerCase(), body = uri[2], pos = body.indexOf("#");
+        if (/^https?$/.test(kind) && !/^(?:[^/?#]*@)?(?:\[[^\]]+\]|[^:/?#]+):\d+(?:[?#]|\/?(?:[?#]|$))/.test(body)) {
+          data.partial = true; return;
+        }
+        var name = pos < 0 ? "" : displayName(body.slice(pos + 1));
+        if (kind === "mierus" && !name) {
+          var profile = /[?&]profile=([^&]+)/.exec(body);
+          if (profile) name = displayName(profile[1]);
+        } else if (kind === "vmess" && !name) {
+          try { name = JSON.parse(decode(body.split("?",1)[0])).ps; } catch (e) {}
+        } else if (kind === "ssr" && !name) {
+          var remark = /[?&]remarks=([^&]+)/.exec(decode(body));
+          if (remark) name = decode(remark[1]);
+        }
+        node(kind, name, "URI", /^(ss|ssr|http|socks5?)$/.test(kind) && !/[?]/.test(body));
+        return;
+      }
+      var pair = /^([^=]+)=([^,]+),/.exec(line);
+      if (!pair) { data.partial = true; return; }
+      var tag = /,\s*tag\s*=\s*(.+)$/i.exec(line);
+      var noTLS = !/tls|obfs|plugin|security|reality/i.test(line.replace(/,\s*over-tls\s*=\s*false\b/i,""));
+      if (tag || /:\d+\s*$/.test(pair[2])) {
+        var type = pair[1].trim();
+        if (/^shadowsocks$/i.test(type) && /,\s*ssr-protocol\s*=/i.test(line)) type = "ssr";
+        if (/^http$/i.test(type) && /,\s*over-tls\s*=\s*true/i.test(line)) type = "https";
+        node(type, tag && tag[1], "Quantumult X", noTLS);
+      } else node(pair[2].trim(), unquote(pair[1]), "代理配置", noTLS);
+    }
+    function rule(kind, policy, match) {
+      count(data.counts,kind);
+      data.total++;
+      if (policy) {
+        if (typeof policy !== "string" || policy.length > 40 || /[=:@/?#%\\\x00-\x1f]|[a-z0-9_-]{28,}|tskey-|token|password|bearer/i.test(policy)) {
+          policy = "自定义";
+        }
+        if (/^(?:direct|reject|proxy|reject-drop|reject-tinygif)$/i.test(policy)) policy = policy.toUpperCase();
+        if (data.policies.size < 12 || data.policies.has(policy)) count(data.policies,policy);
+        else data.many = true;
+      }
+      if (!match || match.length > 512) data.preview = null;
+      if (data.preview) data.preview.push(match);
+    }
+    function ruleLine(row) {
+      if (row.length > 8192) { data.partial = true; return; }
+      var s = unquote(row.replace(/^\{#.*?#\}\s*/, "").replace(/^-\s+/,"").replace(/\s+#.*$/,""));
+      if (!s) return;
+      var comma = s.indexOf(",");
+      if (comma < 0) {
+        if (/^(?:\d{1,3}\.){3}\d{1,3}(?:\/\d+)?$|^[a-f0-9]*:[a-f0-9:]+(?:\/\d+)?$/i.test(s)) rule("IP","",s);
+        else if (/^(?:\+?\.)?[\p{L}\p{N}*?_.-]+\.[\p{L}\p{N}_-]+\.?$/u.test(s)) rule("域名","",s);
+        else data.partial = true;
+        return;
+      }
+      var key = s.slice(0,comma).trim().replace(/_/g,"-").toLowerCase();
+      var fields = s.split(",",4), policy = unquote(fields[2] || "");
+      var modifier = /^(?:no-resolve|pre-matching|extend(?:ed)?-matchi(?:n)?g)$/i;
+      if (modifier.test(policy.replace(/_/g,"-"))) {
+        policy = unquote(fields[3] || "");
+        if (modifier.test(policy.replace(/_/g,"-"))) policy = "";
+      }
+      if (/^via-interface=/i.test(policy)) policy = "";
+      if (fields.length > 3 || /\s+#/.test(row)) data.preview = null;
+      var match = unquote(fields[1]);
+      formats.add(/^host(?:-|$)/.test(key) ? "Quantumult X" : "规则列表");
+      if (/^(?:host|domain)(?:-suffix|-keyword|-wildcard)?$/.test(key)) rule("域名",policy,match);
+      else if (/^(?:ip-cidr6?|ip6-cidr|geoip|ip-asn)$/.test(key)) rule("IP",policy,match);
+      else if (/^(?:match|final)$/.test(key)) rule("兜底", match);
+      else if (/^(?:process-name|process-path|user-agent|rule-set|url-regex|domain-regex|and|or|not|src-port|dest-port|dst-port|src-ip-cidr)$/.test(key)) {
+        rule("其他", /^(?:and|or|not|url-regex|domain-regex)$/.test(key) ? "" : policy);
+        data.hints.add(key.toUpperCase());
+      } else data.partial = true;
+    }
+    // 只读取规则集自身的短文本字段，不枚举或展示规则正文中的任意键值。
+    function metadata(key, value) {
+      if (!/^(?:name|title|author|date|updated?|updated[_-]?at|last[_-]?update[dr]?|version|desc|description|homepage|homepage-url|repo|repository)$/i.test(key) ||
+          typeof value !== "string" || value.length > 512 || /[\r\n]/.test(value) || data.header.length >= 16384) return;
+      data.header += "\n# " + key + ": " + value;
+    }
+    function jsonSource(obj) {
+      if (!obj || typeof obj !== "object") return false;
+      if (server) {
+        var list = Array.isArray(obj) ? obj : obj.proxies || obj.servers || obj.outbounds;
+        if (!list && obj.ps && obj.add) list = [obj];
+        if (!Array.isArray(list)) return false;
+        if (obj["proxy-providers"]) data.partial = true;
+        for (var entry of list) {
+          if (typeof entry === "string") { nodeLine(entry); continue; }
+          if (!entry || typeof entry !== "object") { data.partial = true; continue; }
+          var kind = entry.type || entry.protocol || (entry.add && entry.id ? "vmess" : entry.method ? "ss" : "");
+          if (obj.outbounds && /^(direct|freedom|reject|block|blackhole|dns|selector|urltest)$/i.test(kind)) continue;
+          node(kind,entry.name || entry.ps || entry.remarks || entry.tag, obj.proxies ? "Clash / Stash" :
+            entry.ps && entry.add ? "VMess JSON" : obj.servers && entry.method ? "SIP008" : "JSON", false);
+        }
+      } else {
+        var list = Array.isArray(obj) ? obj : obj.payload || obj.rules;
+        if (!Array.isArray(list)) return false;
+        data.format = "JSON";
+        if (!Array.isArray(obj)) {
+          for (var key of Object.keys(obj)) metadata(key,obj[key]);
+        }
+        for (var entry of list) {
+          if (typeof entry === "string") { ruleLine(entry); continue; }
+          if (!entry || (!Array.isArray(entry.ip) && !Array.isArray(entry.domain))) { data.partial = true; continue; }
+          data.format = "v2rayN";
+          if (entry.enabled === false || /^(?:2|dns)$/i.test(entry.ruleType)) continue;
+          for (var field of ["domain","ip"]) if (Array.isArray(entry[field])) {
+            for (var term of entry[field]) {
+              if (typeof term !== "string" || !term || term.startsWith("#")) continue;
+              rule(field === "ip" ? "IP" : "域名",entry.outboundTag || "");
+            }
+          }
+          if (entry.process?.length) data.hints.add("进程条件");
+        }
+      }
+      return true;
+    }
+    // 仅提取代理列表顶层的 name / type，不把网络选项中的 type 当作协议。
+    function yamlProxy(line) {
+      var item = {};
+      if (line.length > 8192 || !line.includes("}")) { data.partial = true; return; }
+      for (var field of fields(line.slice(line.indexOf("{") + 1, line.lastIndexOf("}")))) {
+        var part = /^["']?(name|type)["']?\s*:\s*(.+)$/.exec(field);
+        if (part) item[part[1]] = unquote(part[2]);
+      }
+      node(item.type,item.name,"Clash / Stash",false);
+    }
+    function yamlNodes(lines) {
+      var open = false, indent, current, propertyIndent;
+      function flush() {
+        if (current) node(current.type,current.name,"Clash / Stash",false);
+        current = null;
+      }
+      for (var line of lines) {
+        if (!line.trim() || /^\s*#/.test(line)) continue;
+        if (/^proxy-providers\s*:/i.test(line)) data.partial = true;
+        if (/^proxies\s*:/i.test(line)) {
+          flush();
+          var inline = /^proxies\s*:\s*\[(.*)\]\s*(?:#.*)?$/i.exec(line);
+          open = !inline;
+          if (inline) {
+            for (var record of fields(inline[1])) if (record) yamlProxy(record);
+          } else if (!/^proxies\s*:\s*(?:#.*)?$/i.test(line)) data.partial = true;
+          continue;
+        }
+        if (!open) continue;
+        if (/^[^\s-]/.test(line)) { flush(); open = false; continue; }
+        var start = /^(\s*)-\s+/.exec(line);
+        if (start && (indent == null || start[1].length <= indent)) {
+          flush();
+          indent = start[1].length;
+          propertyIndent = start[0].length;
+          current = {};
+          line = line.slice(propertyIndent);
+        } else if (!current || line.search(/\S/) !== propertyIndent) continue;
+        if (line.length > 8192) { data.partial = true; continue; }
+        if (/^\s*\{/.test(line)) {
+          yamlProxy(line);
+          current = null;
+        } else {
+          var part = /^\s*(name|type)\s*:\s*(.+?)\s*$/.exec(line);
+          if (part) current[part[1]] = unquote(part[2].replace(/\s+#.*$/,""));
+        }
+      }
+      flush();
+    }
+
+    text = text.trim();
+    if (server && text.length >= 12 && !/[.:,#]/.test(text)) {
+      var decoded = decode(text);
+      if (decoded) { text = decoded.trim(); wrapped = true; }
+    }
+    if (!text) return data;
+    var first = 0;
+    while (first < text.length && first < 16384) {
+      var end = text.indexOf("\n",first);
+      var head = text.slice(first, end < 0 ? text.length : end).trim();
+      if (head && !/^(?:#|;|\/\/)/.test(head)) break;
+      first = end < 0 ? text.length : end + 1;
+    }
+    if (!server && first <= 16384) data.header = text.slice(0,first);
+    text = text.slice(first).trim();
+    if (/^(?:\{(?!#)|\[\s*["{\]])/.test(text)) {
+      try { if (jsonSource(JSON.parse(text))) return finish(); } catch (e) { data.partial = true; }
+    }
+    var lines = text.split(/\r?\n/,limit + 1);
+    if (lines.length > limit) { lines.pop(); data.limited = limit; data.partial = true; }
+    if (server && /^proxies\s*:/im.test(text)) yamlNodes(lines);
+    else {
+      var area = "", yaml = !server && /^(?:payload|rules):/mi.test(text);
+      if (yaml) data.format = "Clash / Stash";
+      for (var raw of lines) {
+        var line = raw.trim();
+        if (!line || /^(?:#|;|\/\/)/.test(line)) continue;
+        var section = /^\[([\w -]+)\]$/.exec(line);
+        if (section) { area = section[1].trim().toLowerCase(); continue; }
+        if (yaml && !/^(?:payload|rules):/i.test(raw) && /^[a-z][\w-]*:/i.test(raw)) {
+          var pair = /^([a-z][\w-]*):\s*(.*)$/i.exec(raw);
+          if (pair) metadata(pair[1],unquote(pair[2]));
+          area = "other";
+          continue;
+        }
+        var inline = yaml && /^(?:payload|rules):\s*\[(.*)\]\s*(?:#.*)?$/i.exec(raw);
+        if (inline) {
+          for (var record of fields(inline[1])) if (record) ruleLine(record);
+          area = "other";
+          continue;
+        }
+        if (yaml && /^(payload|rules):\s*(?:#.*)?$/i.test(raw)) { area = "rules"; continue; }
+        if (area && !(server ? /^(proxy|server_local)$/ : /^(rule|rules|filter_local)$/).test(area)) continue;
+        if (line.length > 8192) { data.partial = true; continue; }
+        if (server) nodeLine(line);
+        else ruleLine(line);
+      }
+    }
+    return finish();
+    function finish() {
+      var format = data.format || (formats.size === 1 ? formats.values().next().value :
+        server ? "混合订阅" : formats.size ? "规则列表" :
+        data.counts.size > 1 ? "域名与 IP" : data.counts.has("IP") ? "IP 列表" : "域名列表");
+      data.format = (wrapped ? "Base64 · " : "") + format;
+      return data;
+    }
+  }
+
   function _overrideOptions() {
     return [
       { label: "沿用来源", value: "" },
@@ -303,8 +804,6 @@
   }
 
   function _userAgentItems() {
-    var build = typeof $environment !== "undefined" && $environment ?
-      Number(String($environment.version || "").split("build")[1]) : NaN;
     var link = resource.link;
     if ((build > 0 && build < 921) ||
         (typeof link === "string" && link && !/^https?:\/\//i.test(link))) return [];
@@ -319,7 +818,11 @@
     ];
     return [{
       type: "select", key: "UA", label: "UA 替换",
-      description: (automatic ? "默认先用 Quantumult X。节点订阅无法导入且符合条件时自动换 UA 重取一次。" : "") +
+      description: grouped ? (automatic ? "默认先用 Quantumult X，订阅无法识别时可自动换 UA 重试一次。" +
+        (build >= 993 ? "更改后保存资源会重新下载。" : "") :
+        "UA=1 使用 Shadowrocket。自定义填 user-agent。" + (resourceType === "rewrite" ? "保存后需手动更新资源才会重新下载。" :
+          resourceType === "filter" && build >= 993 ? "更改后保存资源会重新下载。已停用的分流等启用后再更新。" : "")) :
+        (automatic ? "默认先用 Quantumult X。节点订阅无法导入且符合条件时自动换 UA 重取一次。" : "") +
         "build 921+ 的远程 HTTP(S) 资源可用所选 UA 重取一次。Shadowrocket 对应 UA=1，自定义使用 user-agent。",
       options: [
         { label: automatic ? "自动重试（默认）" : "Quantumult X 默认", value: "" },
@@ -339,10 +842,11 @@
         { type: "tags", key: "in", label: "保留规则",
           description: "用 in 保留正文命中任一关键词的规则。", placeholder: "weibo" },
         { type: "tags", key: "out", label: "排除规则",
-          description: "用 out 排除正文命中任一关键词的规则。", placeholder: "ad.example.com" },
-        { type: "select", key: "hide", label: "筛除处理",
-          description: (rewrite ? "hide=0 将关键词筛除的规则保留为禁用。" :
-            "同时使用 in 和 out 时，hide=0 仅将 out 命中的规则保留为禁用。") + "正则筛除直接移除。",
+          description: "用 out 排除正文命中任一关键词的规则。" + (grouped ? "与 in 同时命中时，排除优先。" : ""), placeholder: "ad.example.com" },
+        { type: "select", key: "hide", label: "筛除处理", value: "1",
+          description: grouped && rewrite ? "hide=0 将关键词筛除的规则保留为禁用。全部筛空时，可禁用的规则仍会保留为关闭状态。" :
+            (rewrite ? "hide=0 将关键词筛除的规则保留为禁用。build 991+ 若全部筛空，可禁用的重写会保留为关闭状态。" :
+            "同时使用 in 和 out 时，hide=0 仅将 out 命中的规则保留为禁用。正则筛除直接移除。"),
           options: [
             { label: "移除（默认）", value: "1" },
             { label: "保留为禁用", value: "0" }
@@ -359,8 +863,11 @@
   var replaceHelp = "填写 正则@替换文本。多项用 + 连接。正则中的 @ 写作 %40，替换文本中的 + 写作 %2B。";
   var resource = typeof $resource === "undefined" || !$resource ? {} : $resource;
   var resourceType = String(resource.type || "").toLowerCase();
+  var build = typeof $environment === "object" && $environment ?
+    Number(String($environment.version || "").split("build")[1]) : NaN;
+  var grouped = build >= 992;
   if (resourceType === "server" || resourceType === "uri") {
-    return {
+    return _sourceSchema({
       version: 1,
       sections: [
         { type: "group", title: "🔎 节点筛选",
@@ -369,11 +876,11 @@
               description: "用 in 按节点名匹配，命中任一标签即可保留。同一标签内用 . 连接时须同时命中，字面点写作 \\.",
               placeholder: "香港.IPLC" },
             { type: "tags", key: "out", label: "排除节点",
-              description: "用 out 按节点名排除，关键词写法同 in。", placeholder: "BGP.试用" },
+              description: grouped ? "用 out 排除命中的节点。与 in 同时命中时，排除优先。" : "用 out 按节点名排除，关键词写法同 in。", placeholder: "BGP.试用" },
             { type: "text", key: "regex", label: "正则保留",
-              description: "用 regex 匹配整条配置，保留命中的节点。", placeholder: "香港|IPLC" },
+              description: grouped ? "用 regex 匹配整条配置，在改名和排序前保留命中的节点。" : "用 regex 匹配整条配置，保留命中的节点。", placeholder: "香港|IPLC" },
             { type: "text", key: "regout", label: "正则排除",
-              description: "用 regout 匹配整条配置，排除命中的节点。", placeholder: "试用|到期" }
+              description: grouped ? "用 regout 匹配整条配置，在改名和排序前排除命中的节点。" : "用 regout 匹配整条配置，排除命中的节点。", placeholder: "试用|到期" }
           ] },
         { type: "group", title: "🏷️ 命名排序",
           items: [
@@ -406,7 +913,7 @@
             { type: "select", key: "aead", label: "VMess AEAD",
               description: "用 aead 调整 VMess AEAD，留空沿用来源。", options: _overrideOptions() },
             { type: "text", key: "cert", label: "证书校验",
-              description: "cert 填 1 开启，-1 关闭。build 938+ 可填独立于握手 SNI 的校验域名。",
+              description: grouped ? "cert 优先于来源设置。填 1 开启、-1 关闭，或指定独立的校验域名。" : "cert 填 1 开启，-1 关闭。build 938+ 可填独立于握手 SNI 的校验域名。",
               placeholder: "1 / -1 / cert.example.com" },
             { type: "text", key: "host", label: "主机名",
               description: "用 host 替换 TLS 或混淆主机名。协议支持时，末尾加 ☠️ 可补写缺失字段。",
@@ -442,7 +949,7 @@
               placeholder: "Example@Sample" }
           ]) }
       ]
-    };
+    });
   }
 
   var isFilter = resourceType === "filter";
@@ -455,7 +962,7 @@
             description: "用 policy 统一策略。留空沿用原策略，来源无策略时用 Shawn。",
             placeholder: "Proxy" },
           { type: "text", key: "pset", label: "策略映射",
-            description: "pset 在 policy 之后生效。填 正则@策略，多项用 + 连接。正则中的 @ 写作 %40，策略名中的 + 写作 %2B。",
+            description: grouped ? "先应用 policy，再用 pset 映射。填 正则@策略，多项用 + 连接。字面 @ 和 + 分别写 %40 和 %2B。" : "pset 在 policy 之后生效。填 正则@策略，多项用 + 连接。正则中的 @ 写作 %40，策略名中的 + 写作 %2B。",
             placeholder: "weibo@Proxy" }
         ] },
       { type: "group", title: "🔗 网络路由",
@@ -506,7 +1013,7 @@
   if (isFilter) {
     typeOptions.push({ label: "分流规则", value: "rule" }, { label: "域名集合", value: "domain-set" });
   } else {
-    typeOptions.push({ label: "Surge 模块", value: "module" });
+    typeOptions.push({ label: "Surge 模块", value: "module" }, { label: "Loon 插件", value: "loon" });
   }
   var conversion = [
     { type: "select", key: "type", label: "来源格式", description: formatHelp, options: typeOptions },
@@ -523,16 +1030,55 @@
       description: "用 replace 对规则正文做正则替换，保留行首说明。" + replaceHelp,
       placeholder: "example@sample" });
   }
+  if (resourceType === "rewrite" && /^https?:\/\//i.test(resource.link || "") &&
+      build >= 991 &&
+      (/[#&]script-base=/.test(resource.link) || String(resource.content || "").includes("./") && /(?:script-path\s*=|script\(|\burl:)\s*["']?\.\.?\//i.test(resource.content || ""))) {
+    conversion.push({ type: "text", key: "script-base", label: "相对脚本目录", keyboard: "url",
+      description: "用 script-base 固定 ./ 和 ../ 的起点。仅当资源有跳转且保存后脚本路径变化时填写可信目录。",
+      placeholder: "https://cdn.example.com/module/" });
+  }
   sections.push({ type: "group", title: "⚙️ 高级设置", items: conversion.concat(_userAgentItems()) });
   if (resourceType === "rewrite" && typeof resource.content === "string" && resource.content &&
-      /(?:^[ \t]*#!arg(?:uments\s*=|\s)|^[ \t]*\[\s*argument\s*\]|^arguments-version:)/im.test(resource.content)) {
+      (resource.content.includes("#!") || resource.content.includes("[") && /\[\s*argument\s*\]/i.test(resource.content) ||
+       resource.content.includes("arguments:") || resource.content.includes("arguments-version:"))) {
     var items = _moduleItems(resource.content);
     if (items.length) {
-      sections.unshift({ type: "group", title: "🧩 模块设置", items: items });
-      return { version: 2, sections: sections };
+      // 只隐藏所有引用都能确定与本次转换无关的参数。未知或混合用途保留。
+      var unused = Object.create(null), active = Object.create(null);
+      var stash = items[0].binding.source === "stash";
+      var area = "";
+      if (stash || items.some(function (item) { return item.binding.source === "surge"; })) {
+        var lines = stash ? resource.content.match(/^(?:[\w-]+:.*|[^\r\n]*\$\{args\..*)$/gm) :
+          resource.content.match(/^.*\{\{\{.*$/gm);
+        if (!lines) lines = [];
+        for (var row of lines) {
+          if (/^\s*(?:[#;]|\/\/)/.test(row)) continue;
+          if (stash) {
+            var section = /^([\w-]+):/.exec(row);
+            if (section) area = section[1];
+          }
+          if (!row.includes(stash ? "${args." : "{{{")) continue;
+          var blocked = stash ? /^(dns|proxies|proxy-groups|rules|rule-providers|proxy-providers)$/.test(area) :
+            /^\s*\S+\s+\S+\s+header(?:\s+(?:#|;|\/\/).*)?\s*$/i.test(row);
+          var refs = stash ? /\$\{args\.([\w.-]+)\}/g : /\{\{\{([^{}]+)\}\}\}/g;
+          var match;
+          while ((match = refs.exec(row))) (blocked ? unused : active)[match[1]] = true;
+        }
+      }
+      var editable = items.filter(function (item) {
+        var name = item.binding.name;
+        item.binding.hidden = !!unused[name] && !active[name];
+        return !item.binding.hidden;
+      });
+      var moduleGroups = grouped ? _moduleGroups(editable) :
+        editable.length ? [{ type: "group", title: "🧩 模块设置", items: editable }] : [];
+      var schema = { version: 2, sections: moduleGroups.concat(sections) };
+      Object.defineProperty(schema, "bindings", { value: items });
+      Object.defineProperty(schema, "moduleGroupCount", { value: moduleGroups.length });
+      return schema;
     }
   }
-  return {version: 1, sections: sections};
+  return _sourceSchema({version: 1, sections: sections});
 };
 
 // hashToUI：回填已声明的字段，保留未识别参数的原文。
@@ -540,16 +1086,18 @@
   hash = hash || "";
 
   var schema = $parser.hashSchema();
+  var definitions = schema.fullSections || schema.sections;
   var allItems = Object.create(null);
-  schema.sections.forEach(function (g) {
+  definitions.forEach(function (g) {
     g.items.forEach(function (it) { allItems[it.key] = it; });
   });
 
   var pairs = hash.split("&");
   var values = Object.create(null);
   var unknown = [];
+  var repairs = Object.create(null);
   var customUserAgent;
-  var decodedTextKeys = ["checkurl", "regex", "regout", "policy", "relay"];
+  var decodedTextKeys = ["script-base", "checkurl", "regex", "regout", "policy", "relay"];
 
   pairs.forEach(function (p) {
     if (!p) return;
@@ -579,11 +1127,13 @@
     if (k.startsWith("arg.")) {
       try {
         var value = decodeURIComponent(raw);
-        if (meta.type === "switch" && !/^(true|false|1|0)$/i.test(value)) throw new Error();
-        values[k] = meta.type === "switch" ? /^(true|1)$/i.test(value) : value;
+        if (meta.binding.validate(value)) throw new Error();
+        values[k] = meta.type !== "switch" ? value :
+          meta.onValue === "true" ? /^(true|1|yes|on)$/i.test(value) : value === meta.onValue;
       } catch (err) {
-        values[k] = undefined;
-        unknown.push(p);
+        // 已知参数的错误值必须能被默认值覆盖，不能在 __unknown 中再次带回来。
+        values[k] = meta.value;
+        repairs[k] = (meta.type !== "switch" && meta.binding.validate(String(meta.value))) || "原值已失效，保存后采用当前选择。";
       }
       return;
     }
@@ -627,7 +1177,7 @@
 
   var sections = [];
 
-  schema.sections.forEach(function (g) {
+  definitions.forEach(function (g) {
     var items = [];
     g.items.forEach(function (it) {
       if (it.key.startsWith("arg.") && !(it.key in values)) values[it.key] = it.value;
@@ -635,6 +1185,7 @@
 
       var clone = JSON.parse(JSON.stringify(it));
       clone.value = values[it.key];
+      if (repairs[it.key]) clone.description = [clone.description, repairs[it.key]].filter(Boolean).join("\n");
       if (it.type === "select") {
         if (it.key === "udp" || it.key === "tfo") {
           var number = Number(clone.value);
@@ -669,41 +1220,307 @@
     }
   });
 
-  // info 只属于回填面板，无 key，不进入添加页或链接。仅读取顶层模块声明。
+  // build 991+ 的只读行仅在主页显示，不参与参数保存。
   var resource = typeof $resource === "object" && $resource;
   var build = typeof $environment === "object" && $environment ?
     Number(String($environment.version || "").split("build")[1]) : 0;
   var panelVersion = schema.version;
-  if (resource && resource.type === "rewrite" && resource.content && build >= 991) {
-    var meta = Object.create(null);
-    var stash = /^arguments-version:[ \t]*1\b/m.test(resource.content);
-    var header = String(resource.content).slice(0, 16384).replace(/^\uFEFF/, "");
+  if (resource && build >= 991) {
+    var rewrite = resource.type === "rewrite", server = resource.type === "server";
+    var info = [];
+    var controls = sections.reduce(function (n, g) { return n + g.items.length; }, 0);
+    var moduleGroups = schema.moduleGroupCount || 0;
+    var moduleCount = sections.slice(0, moduleGroups).reduce(function (n, g) { return n + g.items.length; }, 0);
+    var active = controls - moduleCount;
+    if (rewrite && resource.content) moduleInfo(String(resource.content));
+    if (schema.sourceInfo) {
+      try { info = sourceInfo(schema.sourceInfo); } catch (e) { info = []; }
+    } else if (build >= 993 && (server || resource.type === "filter") && !resource.content) {
+      // 尚未更新和超过 1 MB 时客户端都传空串，不能据此判定下载失败。
+      info.push({ type: "info", label: server ? "暂无订阅原文" : "暂无分流原文",
+        description: "请更新" + (server ? "节点订阅" : "分流资源") + "后重新打开此页。原文超过 1 MB 时无法显示概览。" });
+    }
+    // 992 起说明跟随各自控件，主页与添加页复用同一份分组和说明。
+    if (build < 992) {
+      var tips = [], origin = host(resource.link);
+      if (values.in?.length && values.out?.length) tips.push("同时命中保留和排除时，排除优先。");
+      if (values.regex || values.regout) tips.push("正则匹配" + (server ? "整条节点配置，先筛选再改名和排序。" : rewrite ? "规则正文和主机名。" : "规则正文。"));
+      if (server && values.cert) tips.push("证书校验以这里的设置为准。");
+      if (values.cnt && values.ntf !== undefined) tips.push("明细优先于通知设置，关闭明细后恢复原选项。");
+      if (rewrite && values.UA) tips.push("保存时沿用缓存。手动更新资源后才会使用新 UA 下载。");
+      if (values.policy && values.pset) tips.push("先统一策略，再应用策略映射。");
+      if (active && (tips.length || active >= 3)) {
+        var tag = clean(resource.tag || "", 36);
+        if (/[\/?#@=]|%[a-f0-9]{2}|[a-z0-9_-]{28,}/i.test(tag)) tag = "";
+        var identity = [tag, origin].filter(Boolean).join(" · ");
+        info.push({type: "info", label: "解析器设置", value: active + " 项",
+          description: [identity].concat(tips).filter(Boolean).join("\n")});
+      }
+    }
+    if (info.length) {
+      var title = rewrite ? "📦 模块信息" : build < 993 ? "📋 设置说明" :
+        server ? "📦 订阅概览" : "📦 规则集概览";
+      sections.splice(moduleGroups, 0, { type: "group", title: title, items: info });
+      panelVersion = 2;
+    }
+  }
+
+  function host(url) {
+    var match = /^https?:\/\/([a-z0-9._-]+)(?::\d+)?(?:[\/?#]|$)/i.exec(url);
+    return match && match[1].length <= 96 ? match[1] : "";
+  }
+  function clean(value, max) {
+    var text = String(value).replace(/\\n|[\x00-\x1f\x7f\u0085\u2028\u2029\u202a-\u202e\u2066-\u2069]/g, " ").trim();
+    if (/(?:token|password|secret|authorization|api[-_]?key)\s*[:=]|tskey-|bearer\s/i.test(text)) return "";
+    text = text.replace(/https?:\/\/[^\s\]）)]+/gi, function (url) { return host(url); });
+    var chars = Array.from(text);
+    return chars.length > max ? chars.slice(0, max - 1).join("") + "…" : text;
+  }
+  // 仅使用作者明确声明的页面。避免把订阅、下载地址和访问参数变成面板链接。
+  function pageLink(text) {
+    if (build < 992 || !text) return "";
+    var page = text.split(/[?#]/, 1)[0];
+    if (page.length > 256 || !/^https?:\/\/(?:[a-z0-9-]+\.)+[a-z]{2,}(?::\d{1,5})?(?:\/[a-z0-9._~+\/-]*)?$/i.test(page) ||
+        /\/(?:sub|subscribe|subscription|token|auth|private|secret|password)(?:\/|$)|\/[a-z0-9_-]{28,}|\/\.{1,2}(?:\/|$)|\.$/i.test(page)) return "";
+    return page;
+  }
+  function sourceInfo(data) {
+    var rows = [];
+    function add(label, value, description) {
+      var item = {type:"info", label:label};
+      if (value) item.value = value;
+      if (description) item.description = description;
+      rows.push(item);
+    }
+    function distribution(map, max) {
+      var parts = Array.from(map).sort((a,b) => b[1] - a[1]);
+      return parts.slice(0,max).map(pair => pair[0] + " " + pair[1]).join(" · ") +
+        (parts.length > max ? " 等" : "");
+    }
+    if (data.header) {
+      var meta = Object.create(null);
+      for (var line of data.header.split(/\r?\n/)) {
+        var field = /^\s*(?:#!?|;|\/\/)\s*@?([\w\u3400-\u9fff-]+)\s*[:：=]\s*(.+)$/.exec(line);
+        if (!field) continue;
+        var key = field[1].toLowerCase(), raw = field[2].trim();
+        if (/^(?:homepage|homepage-url|repo|repository|主页|项目主页)$/.test(key)) {
+          meta.page ||= pageLink(raw);
+          continue;
+        }
+        if (/^(?:author|作者)$/.test(key)) {
+          var profile = /\[(https?:\/\/[^\]]+)\]/i.exec(raw);
+          if (profile) { meta.profile = pageLink(profile[1]); raw = raw.replace(profile[0],""); }
+        }
+        if (/(?:\w+:\/\/|[\w-]{28,}|%[0-9a-f]{2}|[?&][^ ]+=|[\w.-]+:[^ ]+@)/i.test(raw)) continue;
+        var value = clean(raw,80);
+        if (/^(?:name|title|名称|规则名称)$/.test(key)) meta.name ||= value;
+        if (/^(?:author|作者)$/.test(key)) meta.author ||= value;
+        if (/^(?:version|版本)$/.test(key)) meta.version ||= value;
+        if (/^(?:date|updated?|updated[_-]?at|last[_-]?update[dr]?|更新时间|更新日期|更新)$/.test(key)) meta.date ||= value;
+        if (/^(?:desc|description|说明|简介)$/.test(key)) meta.desc ||= value;
+      }
+      if (meta.name || meta.desc) add(meta.name ? "名称" : "说明", meta.name, meta.desc !== meta.name && meta.desc);
+      if (meta.author) add("作者",meta.author,meta.profile);
+      if (meta.version) add("版本",meta.version);
+      if (meta.date) add("更新",meta.date);
+      if (meta.page && meta.page !== meta.profile) add("主页","",meta.page);
+    }
+    if (!data.total && !data.hints.size) return rows;
+    var notes = [];
+    if (data.total) notes.push(distribution(data.counts,7));
+    if (data.limited) notes.push("仅统计前 " + data.limited + " 行可识别的条目。");
+    else if (data.partial) notes.push("仅列出可识别的原文条目。");
+    if (data.hints.size) notes.push((server ? "需单独处理 " : "含特殊规则 ") + Array.from(data.hints).join("、"));
+    if (data.info) notes.push("其中 " + data.info + " 条名称含订阅信息。");
+    if (data.total) add(server ? "原始节点" : "原始规则", (data.partial ? "已识别 " : "") + data.total + " 条",
+      [data.format].concat(notes).join("\n"));
+    else if (notes.length) add("原文概览","",notes.join("\n"));
+    if (server) {
+      if (data.regions.size) add("名称中的地区","",distribution(data.regions,6));
+      var flow = data.flow;
+      if (flow.remaining || flow.expiry) add("节点标注","",
+        [flow.remaining && "剩余 " + flow.remaining, flow.expiry && "到期 " + flow.expiry].filter(Boolean).join(" · "));
+      if (allItems.UA) {
+        var opt = allItems.UA.options.find(o => o.value === (values.UA || ""));
+        var ua = opt ? opt.label : values.UA === "UA=0" ? "仅 Quantumult X" : "自定义";
+        add("UA 设置", ua, data.info === data.total && data.total ? "原文仅识别到信息类名称，可核对订阅或尝试切换 UA。" : "");
+      }
+    } else if (data.policies.size) {
+      var policy = distribution(data.policies,5) + (data.many ? " …" : "");
+      if (values.policy) {
+        var same = !data.many && data.policies.size === 1 && !data.policies.has("自定义") &&
+          data.policies.has(values.policy.trim());
+        policy += same ? "\n统一策略与原策略一致。" : "\n已设置统一策略，将覆盖原策略。";
+      }
+      if (values.pset) policy += "\n另有策略映射，按匹配结果调整。";
+      add("原始策略","",policy);
+    }
+    // 原文里能复现的关键词筛选才预估。正则作用于转换后的整行，面板不执行正则或脚本。
+    var include = values.in || [], exclude = values.out || [];
+    var combined = include.concat(exclude);
+    if (!combined.length && !values.regex && !values.regout) return rows;
+    var exact = data.total && data.preview && !data.partial && !data.hints.size &&
+      !values.regex && !values.regout && !values.relay && !values.replace &&
+      !/(?:^|&)\s*(?:sfilter|srename|regex|regout|profile|dst|delreg|replace)\s*=[^&]/.test(hash) &&
+      !unknown.some(p => /^\s*(?:in|out)=/.test(p)) && combined.length <= 32 &&
+      combined.every(s => s.length <= 128 && !/\$(?:type|emoji|tag|index)/.test(s));
+    if (!server && exact) {
+      var other = "domain,domain-suffix,domain-keyword,domain-wildcard,host,host-suffix,host-keyword,host-wildcard,ip-cidr6,ip6-cidr,geoip,ip-asn,no-resolve,Shawn,DIRECT," +
+        Array.from(data.policies.keys()).join(",") + "," + (values.policy || "");
+      if (data.many || data.policies.has("自定义") || combined.some(t => /[,\s+*?]/.test(t) || other.toUpperCase().includes(t.toUpperCase()))) exact = false;
+    }
+    if (!exact) {
+      add("筛选说明","","当前条件需结合转换结果，未估算保留数量。");
+      return rows;
+    }
+    function keywords(list) {
+      if (!server) return s => list.some(word => s.includes(word));
+      var groups = list.map(s => s.toUpperCase().replace(/\\\./g,"\0").split(".").map(w => w.replace(/\0/g,".")));
+      return s => groups.some(g => g.every(word => s.includes(word)));
+    }
+    var keep = keywords(include), drop = keywords(exclude), filtered = 0;
+    for (var raw of data.preview) {
+      var match = server ? raw.toUpperCase() : raw;
+      if ((include.length && !keep(match)) || (exclude.length && drop(match))) filtered++;
+    }
+    add(server ? "预计保留" : "预计启用", (data.total - filtered) + " 条",
+      "按上次原文和已保存的关键词筛除 " + filtered + " 条。保存并重新打开后更新。");
+    return rows;
+  }
+
+  function moduleInfo(content) {
+    var meta = Object.create(null), links = Object.create(null);
+    var header = content.slice(0, 16384).replace(/^\uFEFF/, "");
+    if (build >= 992 && content.length > 16384 && content[16384] !== "\n") {
+      header = header.slice(0, Math.max(0, header.lastIndexOf("\n")));
+    }
+    var stash = /^(?:arguments-version|http):/m.test(header) && /^(?:arguments-version:|[ \t]+(?:url-rewrite|body-rewrite|script):)/m.test(header);
     for (var line of header.split(/\r?\n/)) {
-      var pair = /^[ \t]*#!(name|author|version|desc|description)[ \t]*=[ \t]*(.+)$/i.exec(line);
-      if (!pair && stash) pair = /^(name|author|version|desc|description):[ \t]*(.+)$/i.exec(line);
+      var pair = /^[ \t]*(?:#!|#|;|\/\/)[ \t]*@?([\w-]+)[ \t]*(?:=|:|：|\s)[ \t]*(.+)$/i.exec(line);
+      if (!pair && stash) pair = /^([\w-]+):[ \t]*(.+)$/.exec(line);
       if (!pair) {
         if (!stash && !/^\s*(?:[#;]|\/\/|$)/.test(line)) break;
         continue;
       }
       var key = pair[1].toLowerCase();
-      var text = pair[2].trim().replace(/^(["'])(.*)\1$/, "$2")
-        .replace(/\\n|[\x00-\x1f\x7f\u0085\u2028\u2029\u202a-\u202e\u2066-\u2069]/g, " ").trim();
+      if (!/^(name|author|version|desc|description|date|updated|category|homepage|support|requirement)$/.test(key)) continue;
+      var text = pair[2].trim().replace(/^(["'])(.*)\1$/, "$2");
+      if (key === "homepage" || key === "support") {
+        if (!meta[key]) links[key] = pageLink(text);
+        text = host(text);
+      } else if (build >= 992 && key === "author" && !meta.author) {
+        var profile = /\[(https?:\/\/[^\]]+)\]/i.exec(text);
+        links.author = profile && pageLink(profile[1]);
+      }
+      if (key === "author") text = text.replace(/\[https?:\/\/[^\]]+\]/ig, "");
+      text = clean(text, /^(desc|description)$/.test(key) ? 160 : 60);
       if (text && !/^[|>][-+]?$/.test(text) && !meta[key]) meta[key] = text;
     }
-    var info = [];
     var intro = meta.desc || meta.description;
     for (var [key, label] of [["name", "名称"], ["author", "作者"], ["version", "版本"]]) {
-      if (meta[key]) info.push({ type: "info", label: label, value: meta[key] });
+      if (!meta[key]) continue;
+      var entry = { type: "info", label: label, value: meta[key] };
+      if (key === "author" && links.author) entry.description = links.author;
+      info.push(entry);
     }
     if (intro && intro !== meta.name) {
-      var summary = Array.from(intro);
       if (!info.length) info.push({ type: "info", label: "说明" });
-      info[0].description = summary.length > 160 ? summary.slice(0, 159).join("") + "…" : intro;
+      info[0].description = [intro, info[0].description].filter(Boolean).join("\n");
     }
-    if (info.length) {
-      var afterSettings = sections.length && sections[0].items[0].key.startsWith("arg.") ? 1 : 0;
-      sections.splice(afterSettings, 0, { type: "group", title: "📦 模块信息", items: info });
-      panelVersion = 2;
+    var updated = meta.updated || meta.date;
+    if (updated) info.push({type: "info", label: "更新", value: updated});
+    var notes = [];
+    if (meta.category) notes.push("分类 " + meta.category);
+    if (meta.requirement) notes.push("来源要求 " + meta.requirement);
+    for (var [field, title] of [["homepage", "主页"], ["support", "支持"]]) {
+      if (links[field]) {
+        if ((meta.author && links[field] === links.author) || (field === "support" && links.support === links.homepage)) continue;
+        info.push({type: "info", label: title, description: links[field]});
+      } else if (meta[field] && !(field === "support" && meta.support === meta.homepage)) {
+        notes.push(title + " " + meta[field]);
+      }
+    }
+    var relative = !!allItems["script-base"];
+    if (!info.length && !notes.length && !controls && !relative && !schema.bindings &&
+        !/\b(?:echo-response|RULE-SET)\b/i.test(header)) return;
+
+    // 统计作者原文，不运行转换器、不读取脚本。大文件只扫描完整的前段行。
+    var limit = 65536, partial = content.length > limit;
+    var sample = partial ? content.slice(0, Math.max(0, content.lastIndexOf("\n", limit))) : content;
+    var urls = 0, scripts = 0, filters = 0, mitm = 0, disabled = 0, transparent = 0, rulesets = 0;
+    var bodies = false, rejects = false, echo = false, section = "", yaml = "", block = false;
+    var domains = [], seen = Object.create(null);
+    var format = stash ? "Stash" : "";
+    var source = schema.bindings?.[0]?.binding.source;
+    if (source) format = {qx:"Quantumult X", surge:"Surge", loon:"Loon", stash:"Stash"}[source];
+    if (!format && /\.(lpx|plugin)(?:[?#]|$)/i.test(resource.link)) format = "Loon";
+    if (!format && /\.sgmodule(?:[?#]|$)/i.test(resource.link)) format = "Surge";
+    for (var raw of sample.split("\n")) {
+      var row = raw.trim();
+      // 常见原生拦截及跳转行无需再检查插件段落、脚本和主机名语法。
+      var simple = !block && row[0] === "^" && /^\S+\s+url\s+(reject(?:-[\w-]+)?|30[27])(?:\s|$)/i.exec(row);
+      if (simple) { urls++; if (simple[1].length > 3) rejects = true; continue; }
+      if (!row || /^(#|;|\/\/)/.test(row)) continue;
+      if (block || row.startsWith("/*")) { block = !row.includes("*/"); continue; }
+      if (row[0] === "[") { section = row.toLowerCase(); continue; }
+      if (section === "[argument]") continue;
+      if (stash) {
+        var prop = /^(\s*)([\w-]+):/.exec(raw);
+        if (prop && (!prop[1] || /^(url-rewrite|body-rewrite|mitm|script)$/.test(prop[2]))) yaml = prop[2];
+        if (yaml === "script-providers" && prop?.[2] === "url") recordDomain(row);
+        if (!/^-\s/.test(row)) continue;
+        if (yaml === "mitm") { mitm++; continue; }
+        if (yaml === "script") { scripts++; continue; }
+        if (yaml !== "url-rewrite" && yaml !== "body-rewrite") continue;
+      }
+      row = row.replace(/^\{#.*?#\}\s*/, "");
+      if (/^hostname\s*=/i.test(row)) {
+        mitm += row.slice(row.indexOf("=") + 1).replace(/%[a-z]+%/ig, "").split(",").filter(function (v) {return v.trim();}).length;
+        continue;
+      }
+      if (/^rule-set\s*,/i.test(row)) { rulesets++; continue; }
+      if (/^(?:domain|host|ip(?:6)?|geoip|user-agent|process-name|and|or|not|final|match)(?:-[\w-]+)?\s*,/i.test(row)) { filters++; continue; }
+      if (/\s-url\s/i.test(row) || /\benabled?\s*=\s*false\b/i.test(row)) disabled++;
+      var script = /(?:\bscript-path\s*=|\bthen\s+script\(|\s+script-(?:request|response|echo)-\S+\s+)/i.exec(row);
+      if (script) {
+        scripts++;
+        recordDomain(row.slice(script.index));
+      } else if (stash || /^(?:request|response)\s+if\s+|\s(?:-?url|url-and-header)\s|\s(?:30[27]|reject(?:-[\w-]+)?|header)$/i.test(row) ||
+          /^\[(?:url rewrite|rewrite|body rewrite|map local)\]$/.test(section)) {
+        urls++;
+        if (/^\S+\s+\S+\s+header(?:\s+(?:#|;|\/\/).*)?$/i.test(row)) transparent++;
+      } else continue;
+      if (!format && /^(?:request|response)\s+if\s+/i.test(row)) format = "Loon";
+      if (/\breject(?:\b|_)/i.test(row)) rejects = true;
+      if (section === "[body rewrite]" || yaml === "body-rewrite" || /(?:-body\b|\bjson\.|requires[-_]body\s*=\s*true)/i.test(row)) bodies = true;
+      // 完整写法的第一个 echo-response 后面是响应头，第二个后面才是正文位置。
+      var echoRef = /\surl(?:-and-header)?\s+echo-response\s+(?:\S.*?\s+echo-response(?:\s+|$))?(.*)$/i.exec(row);
+      if (echoRef) {
+        var bodyRef = echoRef[1].trim().replace(/^(['"])(.*)\1$/, "$2");
+        if (bodyRef && !/^(?:[a-z][a-z0-9+.-]*:|\/\/|[<{\[])/i.test(bodyRef)) echo = true;
+      }
+    }
+    function recordDomain(text) {
+      var url = /https?:\/\/[^\s"',)]+/i.exec(text), domain = url && host(url[0]);
+      if (domain && !seen[domain] && domains.length < 3) { seen[domain] = true; domains.push(domain); }
+    }
+    var stats = [];
+    if (urls) stats.push("重写 " + urls);
+    if (scripts) stats.push("脚本 " + scripts);
+    if (mitm) stats.push("MITM 主机 " + mitm);
+    if (filters) stats.push("分流 " + filters);
+    if (disabled) stats.push("原文禁用 " + disabled);
+    if (stats.length) notes.unshift(stats.join(" · "));
+    var features = [rejects && "请求拦截", bodies && "正文处理", moduleCount && moduleCount + " 项模块参数"].filter(Boolean);
+    if (features.length) notes.push(features.join(" · "));
+    if (domains.length) notes.push("脚本来源 " + domains.join("、"));
+    if (transparent) notes.push(transparent + " 条透明 URL 改写无法等价转换，已略过。");
+    if (echo) notes.push("请确认 echo-response 引用的本地响应文件已就位。");
+    if (rulesets) notes.push("含 " + rulesets + " 条规则集引用，请核对是否已单独添加。");
+    if (relative && !values["script-base"]) notes.push("相对脚本地址可能受重定向影响。保存后可刷新资源或指定脚本目录。");
+    if (partial) notes.push("仅统计原文前段，不代表导入数量。");
+    if (notes.length && (partial || urls !== 1 || moduleCount || scripts || mitm || filters || transparent || echo || rulesets || relative || (meta.homepage && !links.homepage) || meta.category || meta.requirement || (meta.support && !links.support))) {
+      info.push({type: "info", label: partial ? "原文概览（节选）" : "原文概览", value: format || "重写资源", description: notes.join("\n")});
     }
   }
 
@@ -717,16 +1534,25 @@
 
 // uiToHash：按字段语法写入 fragment，透传未识别参数。
 $parser.uiToHash = function (values) {
-  var schema = $parser.hashSchema();
+  var schema = $parser.hashSchema("save");
   var allItems = Object.create(null);
-  schema.sections.forEach(function (g) {
+  (schema.fullSections || schema.sections).forEach(function (g) {
     g.items.forEach(function (it) { allItems[it.key] = it; });
   });
 
   var parts = [];
-  var decodedTextKeys = ["checkurl", "regex", "regout", "policy", "relay", "user-agent"];
+  var decodedTextKeys = ["script-base", "checkurl", "regex", "regout", "policy", "relay", "user-agent"];
 
-  Object.keys(values).forEach(function (k) {
+  // 面板可能按应用重排。保存时按声明顺序写回模块参数，其他字段保持原位。
+  var keys = Object.keys(values);
+  if (schema.moduleGroupCount > 1) {
+    var declared = schema.bindings.filter(function (it) {
+      return allItems[it.key] && Object.prototype.hasOwnProperty.call(values, it.key);
+    });
+    var pos = 0;
+    keys = keys.map(function (key) { return key.startsWith("arg.") && allItems[key] ? declared[pos++].key : key; });
+  }
+  keys.forEach(function (k) {
     if (k === "__unknown") return;
     var v = values[k];
     if (v == null) return;
@@ -738,7 +1564,10 @@
     var serialized;
 
     if (meta && k.startsWith("arg.")) {
-      if (v !== meta.value) parts.push(k + "=" + encodeURIComponent(String(v)));
+      if (v !== meta.value) {
+        if (meta.type === "switch" && typeof v === "boolean") v = v ? meta.onValue : meta.offValue;
+        parts.push(k + "=" + encodeURIComponent(String(v)));
+      }
       return;
     }
     if (meta && meta.type === "switch") {
@@ -753,6 +1582,8 @@
       if (decodedTextKeys.includes(k)) serialized = encodeURIComponent(serialized);
     }
 
+    // cert= 兼容原有证书参数的逐值回写，显式关闭仍保留 0 或 -1。
+    if (meta && (serialized === "" && k !== "cert" || k === "hide" && serialized === "1")) return;
     // 复合字段按原语法处理，保留 + 和 @ 等分隔符。
     parts.push(k + "=" + serialized.replace(/&/g, "%26"));
   });
@@ -780,7 +1611,7 @@
 // 991+ 仅实际下载提供这两项；链接参数始终读原始 link。
 const responseHeaders = version >= 991 && $resource.headers || {}
 const responseURL = version >= 991 && typeof $resource.url == "string" ? $resource.url : ""
-let subinfo = $resource.info || responseHeaders["subscription-userinfo"]
+let subinfo = $resource.info
 var invalidParameter = false
 
 function DecodeParameter(value) {
@@ -802,7 +1633,7 @@
 
 
 // 文件路径的 hash 从 build 951 起可用；旧式本地首行参数必须以 #key= 开头，不能读取说明块中的 #。
-var firstResourceLine = content0.split("\n")[0].trim();
+var firstResourceLine = /^[^\n]*/.exec(content0)[0].trim();
 const remoteResource = /^https?:\/\//i.test(link0)
 var useLinkParameters = remoteResource || (version >= 951 && link0.includes("#"))
 var para = useLinkParameters ? link0 :
@@ -925,6 +1756,9 @@
 var Pcsha256 = version >= 646 ? resourceParams.get("csha") ?? "" : ""
 var Ppsha256 = version >= 646 ? resourceParams.get("psha") ?? "" : ""
 var typeQ = $resource.type ? String($resource.type).toLowerCase() : "unsupported"
+const forceLoonRewrite = typeQ == "rewrite" && typeU == "loon"
+if (forceLoonRewrite) typeU = "module"
+var moduleBase, loonBody
 var PRelay = DecodeParameter(resourceParams.get("relay") ?? "")
 var PUOT = version >= 665 ? resourceParams.get("uot") ?? "" : ""
 var PcheckU = DecodeParameter(resourceParams.get("checkurl") ?? "")
@@ -1398,6 +2232,8 @@
 var flag = 1
 var resourceError = ""
 var moduleIssues = null
+var disabledWithoutOutput = 0
+const preserveDisabled = version >= 991 && typeQ == "rewrite"
 var rocketSubscription = nodeTarget && /^shadowrocket:\/\/add\/sub:\/\//i.test(content0.trim())
 var rocketLink = rocketSubscription && /^shadowrocket:\/\/add\/(sub:\/\/[^?#\s]+)(?:\?([^#\r\n]*))?(?:#([^\r\n]*))?$/i.exec(content0.trim())
 var subscriptionURL = SubscriptionURL(rocketLink ? rocketLink[1] : content0)
@@ -1429,7 +2265,9 @@
 // 在格式识别前展开模块声明。面板与主流程共享声明，正文按来源单次替换，不执行模板代码。
 function ApplyModuleArguments(text) {
   var schema = $parser.hashSchema()
-  if (schema.version !== 2) return text
+  var stash = /^http:[ \t]*(?:#.*)?\r?$/m.test(text) && /^[ \t]+(?:url-rewrite|body-rewrite|script):/m.test(text) ||
+    /^http:[ \t]*\{[^\r\n]*\b(?:url-rewrite|body-rewrite|script)\s*:/m.test(text)
+  if (schema.version !== 2 && !stash) return text
   moduleIssues = RuleFailureLog()
   // 参数名区分大小写，原始文本不参与节点改名宏（$type、$index 等）的预处理。
   var overrides = new Map()
@@ -1443,35 +2281,24 @@
     }
   }
   var args = Object.create(null)
-  for (var item of schema.sections[0].items) {
-    var {name, source, spec} = item.binding
+  for (var item of schema.bindings || []) {
+    var {name, source, numeric, validate} = item.binding
     var raw = overrides.get(name)
-    var value = String(item.value)
+    var value = String(item.value), error = ""
     if (raw !== undefined) {
       try { value = decodeURIComponent(raw) }
-      catch (err) { throw new Error(item.label + " 的参数编码无效") }
-    }
-    if (/[\x00-\x1f\x7f\u0085\u2028\u2029]/.test(value)) throw new Error(item.label + " 只能填写单行内容")
-    if (item.type == "switch") {
-      if (!/^(true|false|1|0)$/i.test(value)) throw new Error(item.label + " 需要开关值")
-      value = /^(true|1)$/i.test(value) ? "true" : "false"
+      catch (err) { error = item.label + " 的参数编码无效" }
     }
-    if (item.type == "select" && !item.options.some(option => option.value === value)) {
-      throw new Error("请重新选择「" + item.label + "」")
+    error = error || validate(value)
+    if (error && source != "stash") {
+      if (item.binding.hidden) value = String(item.value)
+      else throw new Error(error)
     }
-    var numeric = /^(number|integer)$/i.test(spec["value-type"])
-    if (numeric && value && (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(value) || !Number.isFinite(+value) ||
-        spec["value-type"] == "integer" && !Number.isSafeInteger(+value))) throw new Error(item.label + " 的数字无效")
-    if (source == "stash") {
-      var size = numeric ? Number(value) : Array.from(value).length
-      if (spec.required == "true" && !value.trim()) throw new Error("请填写「" + item.label + "」")
-      if (value && (size < Number(spec[numeric ? "minimum" : "min-length"]) ||
-          size > Number(spec[numeric ? "maximum" : "max-length"]))) throw new Error(item.label + " 超出允许范围")
-    }
-    args[name] = { source, value, numeric, toggle: item.type == "switch" }
+    if (item.type == "switch") value = /^(true|1|yes|on)$/i.test(value) ? "true" : "false"
+    args[name] = { source, value, numeric, toggle: item.type == "switch", error, explicit: raw !== undefined }
   }
 
-  if (schema.sections[0].items[0].binding.source == "stash") return StashModuleRewrites(text, args)
+  if (stash) return StashModuleRewrites(text, args)
   var section = ""
   var expanded = text.split("\n").map(line => {
     var row = line.trim()
@@ -1483,27 +2310,39 @@
       row = LoonArgumentRow(row, args)
     }
     if (!row.includes("{{{")) return row === line.trim() ? line : row
-    var disabled = false, missing = false
-    var replaced = row.replace(/\{\{\{([^{}\r\n]+)\}\}\}/g, (token, key) => {
+    var disabled = false, missing = false, emptyMatch = false
+    var replaced = row.replace(/\{\{\{([^{}\r\n]+)\}\}\}/g, (token, key, offset) => {
       var arg = args[key]
       if (!arg || arg.source == "loon") { missing = true; return token }
       if (arg.toggle && arg.source == "qx") {
         if (arg.value == "false") disabled = true
         return ""
       }
+      // 不允许把缺失的匹配值展开为更宽的拦截；空的行首注释开关可以照常移除。
+      if (!arg.value) {
+        var prefix = RuleNoteBody(row.slice(0, offset)).trimStart()
+        if (prefix && !/\s/.test(prefix) || /(?:^|,)\s*pattern\s*=\s*[^,]*$/i.test(prefix) ||
+            !prefix && !/^\^/.test(row.slice(offset + token.length).trimStart())) emptyMatch = true
+      }
       return arg.value
     }).trim()
+    if (emptyMatch && !disabled) {
+      moduleIssues.push({rule: line, reason: "请填写匹配条件中的空参数", compatibility: true})
+      return ""
+    }
     if (missing) {
-      moduleIssues.push({rule: line, reason: "引用了未声明的模块参数"})
+      moduleIssues.push({rule: line, reason: "引用了未声明的模块参数", compatibility: true})
       return ""
     }
     if (!disabled) return replaced
     // 官方示例用行首开关控制整条规则。关闭后保留原生禁用行，使全部关闭仍可保存。
-    return RuleNoteMap(replaced, body => /^\S+\s+url\s+/i.test(body) ?
-      body.replace(/\s+url\s+/i, " -url ") : "")
+    if (emptyMatch) { disabledWithoutOutput++; return "" }
+    var off = DisabledRewrite(replaced)
+    if (!off) disabledWithoutOutput++
+    return off
   }).join("\n")
-  if (moduleIssues.length && expanded.split("\n").every(row => IsRuleMetadata(row) || /^\[.*\]$/.test(row.trim()))) {
-    throw new Error("引用了未声明的模块参数")
+  if ((moduleIssues.length || disabledWithoutOutput) && expanded.split("\n").every(row => IsRuleMetadata(row) || /^\[.*\]$/.test(row.trim()))) {
+    throw new Error(moduleIssues.groups[0]?.reason || "已全部关闭，无法保留带条件的禁用规则。请至少开启一条重写。")
   }
   return expanded
 }
@@ -1512,20 +2351,19 @@
 function LoonArgumentRow(row, args) {
   if (!row.includes("${")) return row
   var disabled = false
-  row = row.replace(/^((?:request|response)\s+if\s+)\$\{([\w.-]+)\}(?:\s*==\s*(true|false))?\s*&&\s*/i,
-    (all, prefix, key, expected) => {
-      var arg = args[key]
-      if (arg?.source != "loon" || !arg.toggle) return all
-      disabled = arg.value !== (expected || "true").toLowerCase()
-      return prefix
-    })
-  row = row.replace(/^((?:request|response)\s+if\s+\$\{url\}\s*~=\s*\/(?:\\.|[^/\\])+\/i?)\s*&&\s*\$\{([\w.-]+)\}(?:\s*==\s*(true|false))?(?=\s+then\s)/i,
-    (all, prefix, key, expected) => {
-      var arg = args[key]
-      if (arg?.source != "loon" || !arg.toggle) return all
-      disabled ||= arg.value !== (expected || "true").toLowerCase()
-      return prefix
-    })
+  // 只剥离简单的 && 开关，保留 URL、请求头、或条件和未声明变量。
+  var before
+  do {
+    before = row
+    row = row.replace(/^((?:request|response)\s+if\s+)(!)?\$\{([\w.-]+)\}(?:\s*==\s*(true|false))?\s*&&\s*/i, gate)
+    row = row.replace(/^((?:request|response)\s+if\s+\$\{url\}\s*~=\s*\/(?:\\.|[^/\\])+\/i?)\s*&&\s*(!)?\$\{([\w.-]+)\}(?:\s*==\s*(true|false))?(?=\s+(?:then\s|&&))/i, gate)
+  } while (row.length < before.length && !row.includes("||"))
+  function gate(all, prefix, negate, key, expected) {
+    var arg = args[key]
+    if (arg?.source != "loon" || !arg.toggle || row.includes("||")) return all
+    if ((arg.value === (expected || "true").toLowerCase()) === !!negate) disabled = true
+    return prefix
+  }
   // 不触碰匹配表达式中的 url、请求头等运行时变量。
   var then = /\s+then\s+/i.exec(row)
   if (!then && !/^http-(?:request|response)\b/i.test(row)) return row
@@ -1541,27 +2379,48 @@
   row = row.slice(0, start) + action
   if (!disabled) return row
   try { return LoonRewrite2QX(row, "modern").replace(" url ", " -url ") }
-  catch (err) { return "" }
+  catch (err) { disabledWithoutOutput++; return "" }
 }
 
 // 先解析 YAML，再替换标量，参数里的冒号、#、逗号不会生成额外字段。
 function StashModuleRewrites(text, args) {
-  var config = new YAML().parse(text)
+  var config
+  try { config = new YAML().parse(text) }
+  catch (err) {
+    // 无关段落损坏时单独读取 http 和它依赖的脚本提供者。
+    var blocks = text.split(/^(?=[^ \t\r\n#])/m).filter(block => /^(?:http|script-providers):/.test(block))
+    config = new YAML().parse(blocks.join("\n"))
+  }
   var http = config?.http
   if (!http || typeof http != "object") return text
-  function expand(s) {
-    return s.replace(/(\$?)\$\{args\.([\w-]+)\}/g, (token, escape, key) => {
+  function expand(s, match = false) {
+    return s.replace(/(\$?)\$\{args\.([\w.-]+)\}/g, (token, escape, key, offset) => {
       if (escape) return token.slice(1)
-      if (!args[key]) throw new Error("未声明模块参数「" + key + "」")
-      return args[key].value
+      var arg = args[key]
+      if (!arg) throw new Error("未声明模块参数「" + key + "」")
+      if (arg.error) {
+        var failure = new Error(arg.error)
+        failure.explicit = arg.explicit
+        throw failure
+      }
+      if (!arg.value && (match === true || match === "rule" && !/\s/.test(s.slice(0, offset).trimStart()))) {
+        throw new Error("请填写匹配条件中的「" + key + "」")
+      }
+      return arg.value
     })
   }
+  function skip(rule, err) {
+    // 修改已参与转换的参数时指出无效输入，来源中其它缺项只影响引用它的条目。
+    if (err.explicit && cachedRewrite) throw err
+    moduleIssues.push({rule, reason: err.message, compatibility: true})
+  }
   var rows = []
   for (var key of ["url-rewrite", "body-rewrite"]) {
     if (!Array.isArray(http[key])) continue
     for (var rule of http[key]) {
       if (typeof rule != "string" || /[\r\n]/.test(rule)) continue
-      var row = expand(rule).trim()
+      try { var row = expand(rule, "rule").trim() }
+      catch (err) { skip(rule, err); continue }
       if (key == "body-rewrite") row = row.replace(/^(\S+)\s+(request|response)-jq\s+/, "$1 $2-body-json-jq ")
       rows.push(row)
     }
@@ -1570,14 +2429,16 @@
   if (Array.isArray(http.script)) {
     for (var script of http.script) {
       if (!script || typeof script != "object") continue
-      var provider = config["script-providers"]?.[expand(String(script.name ?? ""))]
-      var url = ModuleScriptURL(expand(String(provider?.url ?? "")))
-      var pattern = expand(String(script.match ?? ""))
-      var phase = expand(String(script.type ?? ""))
-      var body = expand(String(script["require-body"] ?? "false"))
+      try {
+        var provider = config["script-providers"]?.[expand(String(script.name ?? ""), true)]
+        var url = ModuleScriptURL(expand(String(provider?.url ?? ""), true))
+        var pattern = expand(String(script.match ?? ""), true)
+        var phase = expand(String(script.type ?? "")).toLowerCase()
+        var body = expand(String(script["require-body"] ?? "false")).toLowerCase()
+      } catch (err) { skip(String(script.match || script.name || ""), err); continue }
       if (!/^https?:\/\/[^\s<>"']+$/i.test(url) || !/^\S+$/.test(pattern) ||
           !/^(request|response)$/.test(phase) || !/^(true|false)$/.test(body) ||
-          Object.keys(script).some(key => !/^(name|type|match|require-body|timeout|max-size|binary-mode)$/.test(key))) {
+          Object.keys(script).some(key => !IgnoreScriptRuntimeOption(key) && !/^(name|type|match|require-body)$/.test(key))) {
         moduleIssues.push({rule: pattern, reason: "Stash 脚本地址、匹配条件或运行参数无法完整转换"})
         continue
       }
@@ -1589,7 +2450,12 @@
     return text
   }
   if (Array.isArray(http.mitm)) {
-    var hosts = http.mitm.filter(host => typeof host == "string" && !/[\r\n]/.test(host)).map(expand)
+    var hosts = []
+    for (var host of http.mitm) {
+      if (typeof host != "string" || /[\r\n]/.test(host)) continue
+      try { hosts.push(expand(host, true)) }
+      catch (err) { skip(host, err) }
+    }
     if (hosts.length) rows.push("hostname = " + hosts.join(", "))
   }
   return "[URL Rewrite]\n" + rows.join("\n")
@@ -1597,7 +2463,7 @@
 
 
 function Parser() {
-  if (nodeTarget && subinfo) {
+  if (nodeTarget && (subinfo || responseHeaders["subscription-userinfo"])) {
     headerFlow = SubFlow()
     if (Pinfo) nodeFlow = headerFlow
   }
@@ -1613,8 +2479,8 @@
     if (/^https?:\/\/(?:www\.)?github\.com\//i.test(link0) && IsHTML(content0)) {
       content0 = ToRaw(content0)
     }
-    if (typeQ == "rewrite" && /(?:#!arg|\[\s*argument\s*\]|^arguments-version:)/im.test(content0)) {
-      try { content0 = ApplyModuleArguments(content0) }
+    if (typeQ == "rewrite" && /(?:#!arg|\[\s*argument\s*\]|^\uFEFF?(?:arguments-version|http):)/im.test(content0)) {
+      try { content0 = ApplyModuleArguments(content0.replace(/^\uFEFF/, "")) }
       catch (err) { return FailResource("模块参数无效。" + err.message) }
     }
     var loonLink = /^(?:https?:\/\/(?:www\.)?nsloon\.com\/openloon\/|loon:\/\/)import\?(plugin|nodelist|rules|sub)=(.+)$/i.exec(link0)
@@ -1970,6 +2836,10 @@
     ruleReport.duplicates = total.length - unique.length
     if (Pcdn) unique = CarryRuleChanges(unique, CDN(unique), ruleReport)
     ruleReport.warnings = RetainedRuleChanges(unique, ruleReport)
+    if (preserveDisabled && (disabledWithoutOutput || ruleReport.noDisabledForm) &&
+        !unique.some(row => !/^hostname\s*=/i.test(RuleNoteBody(row)))) {
+      return FailResource("没有可保留的重写，带条件的规则无法直接禁用。请至少保留一条重写。")
+    }
     total = unique.join("\n")
   } else if (type0 == "Rule") {
     flag = 3
@@ -2268,15 +3138,24 @@
 
 // 响应头信息只读取数值和日期，缺失或无效字段不影响节点解析。
 function SubFlow() {
-  if (typeof subinfo != "string") return ""
-  var values = Object.create(null)
-  var info = subinfo.replace(/^\s*subscription-userinfo\s*:\s*/i, "")
-  for (var part of info.split(/[;,]/)) {
-    var field = /^\s*(upload|download|total|expire)\s*=\s*(.*?)\s*$/i.exec(part)
-    if (field) {
+  function fields(source) {
+    var data = Object.create(null)
+    if (typeof source != "string") return data
+    for (var part of source.replace(/^\s*subscription-userinfo\s*:\s*/i, "").split(/[;,]/)) {
+      var field = /^\s*(upload|download|total|expire)\s*=\s*(.*?)\s*$/i.exec(part)
+      if (!field) continue
       var key = field[1].toLowerCase()
       var value = /^\d+$/.test(field[2]) ? Number(field[2]) : NaN
-      values[key] = Number.isSafeInteger(value) && (!(key in values) || values[key] == value) ? value : NaN
+      data[key] = Number.isSafeInteger(value) && (!(key in data) || data[key] == value) ? value : NaN
+    }
+    return data
+  }
+  var values = fields(subinfo)
+  var fallback = fields(responseHeaders["subscription-userinfo"])
+  for (var key of ["upload", "download", "total", "expire"]) {
+    if (!Number.isFinite(values[key]) || key == "total" && values[key] === 0 ||
+        key == "expire" && !Number.isFinite(new Date(values[key] * 1000).getTime())) {
+      if (Number.isFinite(fallback[key])) values[key] = fallback[key]
     }
   }
   return FlowSummary(values.total, (values.upload === undefined ? 0 : values.upload) + values.download, values.expire)
@@ -2523,7 +3402,7 @@
     const ProfileCheck = (item) => subs.indexOf(item) != -1; //是否为quanx配置文件
     var subsn = subs.split("\n")
     function hasRewriteAction() {
-      if (moduleIssues && /[ \t]-url[ \t]/.test(subs)) return true
+      if ((moduleIssues || preserveDisabled) && /[ \t]-url[ \t]/i.test(subs)) return true
       if (typeQ == "rewrite" && (rewriteProfileSection.test(subs) ||
           subsn.some(row => /\bscript[-_]path\s*=/i.test(row) || NativeRewriteSpacing(row) != row || /^["']?\^?https?/i.test(row.trim()) && ShortReject(row)))) return true
       if (!RewriteK.some(RewriteCheck)) return false
@@ -3485,6 +4364,12 @@
 }
 
 function IsLoonPlugin() {
+  if (forceLoonRewrite) return true
+  // 下载时的文件名在缓存重解析中不可见。只将明确的插件标记当作依据。
+  if (typeQ == "rewrite") {
+    if (loonBody === undefined) loonBody = /^[ \t\uFEFF]*(?:\[\s*argument\s*\]|#!raw-url\s*=\s*https?:\/\/[^\s?#]+\.(?:lpx|plugin)(?:[?#]|\s|$)|(?:request|response)\s+if\s+.*\$\{url\}\s*~=)/im.test($resource.content)
+    if (loonBody) return true
+  }
   if (/\.(?:lpx|plugin)(?:[?#]|$)/i.test(link0)) return true
   if (typeQ != "rewrite" || !remoteResource || /\.(?:sgmodule|snippet|module)$/i.test(link0.split(/[?#]/)[0])) return false
   return /\.(?:lpx|plugin)$/i.test(responseURL.split(/[?#]/)[0]) || /\.(?:lpx|plugin)$/i.test(ResponseFilename())
@@ -3513,9 +4398,33 @@
 }
 
 // 仅外部模块中明确写成 ./ 或 ../ 的脚本地址按远程路径补全。原生脚本及裸文件名仍走本地。
+function ModuleScriptBase() {
+  // 固定目录只读用户设置。仅在没有最终下载地址时参考同源的 raw-url。
+  var manual = resourceParams.get("script-base")
+  var safe = /^(https?:\/\/(?:\[[a-f\d:]+\]|[a-z0-9._-]+)(?::\d+)?)(\/[^?#\\\s,<>"']*)?$/i
+  if (manual && typeQ == "rewrite") {
+    var dir
+    try { dir = decodeURIComponent(manual).trim() } catch (_) {}
+    if (!dir || !safe.test(dir) || /[\x00-\x1f\x7f]/.test(dir)) NodeInvalid("请检查 script-base，需填写完整的 HTTP(S) 目录地址")
+    return dir.endsWith("/") ? dir : dir + "/"
+  }
+  // 真实下载的最终位置优先，避免同名声明把可用的 CDN 地址改回跳转入口。
+  if (responseURL) return responseURL
+  var link = safe.exec(link0.split(/[?#]/)[0])
+  var lines = String($resource.content || "").slice(0, 16384).split(/\r?\n/)
+  for (var line of lines) {
+    if (!/^\s*(?:[#;]|\/\/|$)/.test(line)) break
+    var hint = /^\s*#!raw-url\s*=\s*(\S+)\s*$/i.exec(line)
+    var canonical = hint && safe.exec(hint[1])
+    if (link && canonical && canonical[2] && canonical[1].toLowerCase() == link[1].toLowerCase()) return canonical[0]
+  }
+  return link0
+}
+
 function ModuleScriptURL(path) {
   if (!remoteResource || !(version >= 991) || !/^\.\.?\//.test(path) || /[\s\x00-\x1f\x7f<>"\\]/.test(path)) return path
-  var base = /^(https?:\/\/[^/?#@\\\s]+)(\/[^?#\\\s]*)?(?:[?#]|$)/i.exec(responseURL || link0)
+  if (moduleBase === undefined) moduleBase = ModuleScriptBase()
+  var base = /^(https?:\/\/[^/?#@\\\s]+)(\/[^?#\\\s]*)?(?:[?#]|$)/i.exec(moduleBase)
   if (!base || /[,<>"]/.test(base[0])) return path
   var parts = (base[2] || "/").split("/")
   parts.pop()
@@ -3543,7 +4452,7 @@
 
 function LoonScriptRewrite(phase, pattern, url, options) {
   var enabled = NodeBool(options.enable ?? options.enabled, true)
-  if (!enabled && !moduleIssues) return ""
+  if (!enabled && !moduleIssues && !preserveDisabled) return ""
   if (Object.keys(options).some(key => !IgnoreScriptRuntimeOption(key) &&
       !/^(?:enable|enabled|tag|img[-_]url|script-path|requires[-_]body|debug)$/.test(key)) || NodeBool(options.debug, false)) {
     NodeInvalid("无法等价保留 Loon 脚本参数或运行选项")
@@ -3709,7 +4618,7 @@
     if (!phase || !pattern || !path || /[\s\x00-\x1f\x7f]|^["']|["']$/.test(pattern) ||
         /[\s\x00-\x1f\x7f<>"']/.test(path)) NodeInvalid("Surge 脚本缺少可用的 URL 正则或脚本地址")
     var enabled = NodeBool(options.enabled ?? options.enable, true)
-    if (!enabled && !moduleIssues) return []
+    if (!enabled && !moduleIssues && !preserveDisabled) return []
     var body = NodeBool(options["requires-body"], false)
     var converted = RuleNoteJoin(note, pattern + " url script-" + phase + "-" + (body ? "body" : "header") + " " + path)
     if (!enabled) return [RuleNoteMap(converted, body => body.replace(" url ", " -url "))]
@@ -3777,6 +4686,14 @@
 }
 
 //Rewrite过滤，使用+连接多个关键词(逻辑"或"):in 为保留，out 为排除
+function DisabledRewrite(row) {
+  // 只转换原生 url 分隔符。url-and-header 无已确认的禁用语法，绝不能丢掉请求头条件。
+  return RuleNoteMap(row, body => {
+    var action = /^(\S+)[ \t]+-?url[ \t]+(\S+.*)$/i.exec(body)
+    return action ? action[1] + " -url " + action[2] : ""
+  })
+}
+
 function Rewrite_Filter(subs, Pin, Pout, report) {
     var Nlist = [];
     var noteK = ["//", "#", ";"];
@@ -3786,7 +4703,7 @@
     for (var i = 0; i < subs.length; i++) {
         var noteParts = RuleNoteSplit(subs[i].trim());
         subi = noteParts.body;
-        if (moduleIssues && /^\S+\s+-url\s+\S+/.test(subi)) {
+        if ((moduleIssues || preserveDisabled) && /^\S+\s+-url\s+\S+/.test(subi)) {
             Nlist.push(subs[i])
             continue
         }
@@ -3801,7 +4718,10 @@
                 var inflag = Rcheck(subi, Pin);
                 var outflag = Rcheck(subi, Pout);
                 if (outflag == 1 || inflag == 0) {
-                    dwrite.push(RuleNoteJoin(noteParts.note, /^[a-z][\w-]*\s*,/i.test(subi) ? "-" + subi : subi.replace(" url "," - ").replace(" url-and-header "," - "))); // 混合分流也需禁用，hide=0 不能恢复为有效规则
+                    // 混合分流沿用独立禁用语法；带请求头条件的条目不能简化成短 reject。
+                    var mixed = /^[a-z][\w-]*\s*,/i.test(subi)
+                    if (preserveDisabled && !mixed) dwrite.push(DisabledRewrite(subs[i]))
+                    else dwrite.push(RuleNoteJoin(noteParts.note, mixed ? "-" + subi : subi.replace(" url "," - ").replace(" url-and-header "," - ")))
                 } else if (outflag == 0 && inflag != 0) { //out 未命中 && in 未排除
                     Nlist.push(RuleNoteJoin(noteParts.note, subi));
                 } else if (outflag == 2 && inflag != 0) { //无 out 参数 && in 未排除
@@ -3812,11 +4732,28 @@
     }
 
     var beforeRegex = Nlist.length
-    Nlist = FilterRuleRegex(Nlist)
+    var filtered = FilterRuleRegex(Nlist)
+    if (preserveDisabled && (dwrite.length || filtered.length < beforeRegex) &&
+        !filtered.some(row => /\s-?url(?:-and-header)?\s/i.test(RuleNoteBody(row)))) {
+      // 正常筛选仍删除。仅在重写将被全部删空时，按原顺序保留可禁用的规则。
+      var disabled = subs.map(DisabledRewrite).filter(Boolean)
+      if (disabled.length) report.disabledFallback = disabled
+      else if (!filtered.length && subs.some(row => /\surl-and-header\s/i.test(row))) report.noDisabledForm = true
+    }
+    Nlist = filtered
     report.filtered += dwrite.length + beforeRegex - Nlist.length
     var hostname = MergeRewriteHostnames(hostnameRows, report)
     if (hostname) Nlist.push(hostname)
-    return Phide == 1 ? Nlist : [...dwrite, ...Nlist]
+    if (report.disabledFallback) {
+      if (Phide != 1) Nlist = dwrite.filter(row => /^-[a-z][\w-]*\s*,/i.test(RuleNoteBody(row))).concat(Nlist)
+      return report.disabledFallback.concat(Nlist)
+    }
+    if (Phide == 1) return Nlist
+    if (preserveDisabled) {
+      dwrite = dwrite.filter(Boolean)
+      report.filtered -= dwrite.filter(row => /^\S+\s+-url\s+/.test(RuleNoteBody(row))).length
+    }
+    return [...dwrite, ...Nlist]
 }
 
 // 只回退到最后一个星号，不将外部通配符拼成多段贪婪正则。
@@ -6274,6 +7211,7 @@
   if (filter) return filter[1].toUpperCase()
   var jq = /(?:^|\s)(http-(?:request|response)-jq|(?:request|response)-body-json-(?:jq|del|replace))(?=\s|$)/i.exec(body)
   if (jq) return jq[1].toLowerCase()
+  if (/^\S+\s+-url\s+/.test(body)) return "禁用" + noticeSeparator + RuleNoticeLabel(body.replace(/\s+-url\s+/, " url "))
   var rewrite = /\s(?:url(?:-and-header)?|-)\s+(302|307|reject(?:-200|-dict|-array|-img)?|echo-response|script-(?:echo-response|(?:request|response)-(?:header|body))|(?:request|response)-(?:body|header)|jsonjq-(?:request|response)-body)(?=\s|$)/i.exec(body)
   if (rewrite) return rewrite[1].toLowerCase()
   if (/\bscript-path\s*=/i.test(body)) return "Surge Script"
@@ -6282,7 +7220,7 @@
 
 function NotifyRuleResult(kind, rows, report, emptyList) {
   var hostnameCount = 0
-  var kept = 0
+  var kept = 0, disabled = kind == "重写" ? disabledWithoutOutput : 0
   var preview = []
   var nonEmptyRows = 0
   for (var i = 0; i < rows.length; i++) {
@@ -6294,14 +7232,14 @@
     }
     if (/^hostname\s*=/.test(body)) {
       hostnameCount += body.slice(body.indexOf("=") + 1).split(",").filter(host => host.trim()).length
-    } else if (moduleIssues && /^\S+\s+-url\s+/.test(body)) {
-      report.filtered++
+    } else if ((moduleIssues || preserveDisabled) && /^\S+\s+-url\s+/.test(body)) {
+      disabled++
     } else if (!/^-|^\S+\s+-\s+/.test(body)) {
       kept++
     }
   }
 
-  var hasOutput = kept > 0 || hostnameCount > 0
+  var hasOutput = kept > 0 || hostnameCount > 0 || disabled > 0
   var filteredOut = !hasOutput && (report.filtered > 0 || report.hostnameFiltered > 0)
   var hasResult = hasOutput || emptyList || filteredOut
   var showPreview = preview.length > 0
@@ -6326,8 +7264,10 @@
   if (!ShouldNotifyResult(hasResult, skipped, critical, showPreview || (Pcnt && filteredOut))) return
 
   var skipInTitle = hasOutput && skipped > 0
-  var counts = ["保留 " + kept + " 条"]
-  if (report.filtered) counts.push("筛除 " + report.filtered + " 条")
+  var counts = [(disabled ? "启用 " : "保留 ") + kept + " 条"]
+  if (disabled) counts.push("禁用 " + disabled + " 条")
+  var removed = Math.max(0, report.filtered - (report.disabledFallback?.length || 0))
+  if (removed) counts.push("筛除 " + removed + " 条")
   if (skipped && !skipInTitle) counts.push("跳过 " + skipped + " 条")
   if (compatibleCount) counts.push("兼容跳过 " + compatibleCount + " 条")
   if (changed) counts.push("行为变化 " + changed + " 条")
@@ -6422,6 +7362,9 @@
       var cnti = originalRewrite.trim()
       var noteParts = RuleNoteSplit(cnti)
       cnti = NativeRewriteSpacing(RuleAlias(noteParts.body))
+      if (preserveDisabled && /^\S+\s+-url\s+/i.test(cnti)) {
+        cnti = cnti.replace(/^(\S+)\s+-url\s+(\S+)/i, (_, pattern, action) => pattern + " -url " + action.toLowerCase())
+      }
       if (!noteParts.note && /^\{#/.test(cnti)) { continue } // 未闭合说明不作为重写正文透传。
       if (!cnti || /^(?:#|;|\/\/)/.test(cnti)) { continue }
       // ⟦2026-09-16 16:36 +08⟧ 注释内的配置区段仅在该注释中有效，不延续到脚本正文。
@@ -6437,7 +7380,7 @@
         continue
       }
       if (surgeProfile && !rewriteProfileSection.test(section)) continue
-      if (moduleIssues && /^\S+\s+-url\s+\S+/.test(cnti)) {
+      if ((moduleIssues || preserveDisabled) && /^\S+\s+-url\s+\S+/.test(cnti)) {
         cnt0.push(RuleNoteJoin(noteParts.note, cnti))
         continue
       }
@@ -6494,7 +7437,8 @@
       if (redirect) {
         if (redirect.action == "header" || /\s/.test(redirect.pattern)) {
           failures.push({rule: originalRewrite, reason: redirect.action == "header" ?
-            "HEADER 无法等价转换为 Quantumult X 的请求重写" : "重定向正则包含无法表示的空白", critical: true})
+            "HEADER 无法等价转换为 Quantumult X 的请求重写" : "重定向正则包含无法表示的空白",
+            compatibility: version >= 991 && redirect.action == "header", critical: true})
         } else {
           cnt0.push(RuleNoteJoin(noteParts.note, redirect.pattern + " url " + redirect.action + " " + redirect.target))
         }
@@ -6590,13 +7534,21 @@
       }
       if (cnti!="" && cnti.trim()[0]!="[" && !/^RULE-SET\s*,/i.test(cnti) && !/cronexp\=|type\=cron/.test(cnti.replace(/ /g,""))) { //&& !RuleK.some(RuleCheck)
         if (!(/\;$/.test(cnti))) { // 某些特殊情形 let url = xxx;
-        // 原生/转换后的 echo-response 也排除内联 JSON、HTML、远程 URL 和空文件名，保留本地文件引用。
+        // build 291 起，Quantumult X 可自行下载和缓存 HTTP(S) 正文。保留原始响应头及地址。
         var echo = cnti.match(/\surl(?:-and-header)?\s+echo-response\s+\S[\s\S]*?\s+echo-response(?:\s+([\s\S]*))?$/i)
-        var echoBody = echo ? (echo[1] || "").trim().replace(/^(['"])([\s\S]*)\1$/, "$2") : ""
-        if (echo && (!echoBody || /^(?:\{[\s\S]*\}|\[[\s\S]*\]|<[\s\S]*>)$|^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(echoBody))) {
-          var echoReason = !echoBody ? "echo-response 缺少本地正文文件名" : /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(echoBody) ? "echo-response 需要本机 Data 目录中的正文文件，不能直接引用 URL/URI" : "echo-response 不接受内联正文，需要本机 Data 目录中的正文文件"
-          failures.push({rule: originalRewrite, reason: echoReason, critical: !!echoBody})
-          continue
+        if (echo) {
+          var echoBody = (echo[1] || "").trim().replace(/^(['"])([\s\S]*)\1$/, "$2")
+          var echoReason = ""
+          if (!echoBody) echoReason = "echo-response 缺少正文文件名或 HTTP(S) 地址"
+          else if (/^(?!https?:\/\/)(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(echoBody)) {
+            echoReason = "echo-response 的正文需要是本机 Data 目录中的文件或 HTTP(S) 地址"
+          } else if (/^(?:\{[\s\S]*\}|\[[\s\S]*\]|<[\s\S]*>)$/.test(echoBody)) {
+            echoReason = "echo-response 不接受内联正文，请使用本机 Data 文件或 HTTP(S) 地址"
+          }
+          if (echoReason) {
+            failures.push({rule: originalRewrite, reason: echoReason, critical: !!echoBody})
+            continue
+          }
         }
         cnt0.push(RuleNoteJoin(noteParts.note, RewritePatternQuoteFix(cnti))) // 说明仅在正文通过检查后回附
         //$notify(cnti,"已经写入")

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
-☑️ 资源解析器 ©𝐒𝐡𝐚𝐰𝐧  ⟦2026-12-30 18:40⟧
+☑️ 资源解析器 ©𝐒𝐡𝐚𝐰𝐧  ⟦2026-12-31 17:06⟧
 ----------------------------------------------------------
 🛠 发现 𝐁𝐔𝐆 请反馈: https://t.me/ShawnKOP_Parser_Bot
 ⛳️ 关注 🆃🅶 相关频道: https://t.me/QuanX_API
@@ -106,7 +106,8 @@
   ❖ cnt=1 高于 ntf。节点显示完整保留列表，重写和分流附规则类型预览
   ❖ dbg=1 或 type=X 在已有横幅上补充输入格式
 ⦿ sfilter/srename 通过资源链接或路径的 #参数 设置，脚本须为每个输入节点返回一项结果
-⦿ 类型参数 type=domain-set/rule/module/list/nodes
+⦿ 重写资源 build 991+ 若重定向后相对脚本路径变化，可用 script-base=https%3A%2F%2Fcdn.example.com%2Fm%2F 固定脚本目录
+⦿ 类型参数 type=domain-set/rule/module/loon/list/nodes
   ❖ 当解析器未能正确识别类型时, 可尝试使用此参数强制指定
 ⦿ 隐藏参数 hide=0, 禁用筛除的分流/重写，默认方式为删除
 ⦿ profile=111 , URL-Scheme 添加 QuanX 类型配置中远程资源
@@ -127,10 +128,34 @@
 
 // 解析器参数按需添加，模块参数带来源声明的默认值。
 $parser.hashSchema = function() {
+  // 原生入口不带参数。uiToHash 只需完整字段定义，保存时不必重新扫描节点或分流。
+  var saving = arguments[0] === "save";
+  // 在同一层的逗号处分隔，保留引号和内嵌数组或对象。
+  function fields(text) {
+    var list = [],
+      start = 0,
+      quote = "",
+      depth = 0;
+    for (var i = 0; i < text.length; i++) {
+      var c = text[i];
+      if (quote) {
+        if (c === "\\") i++;
+        else if (c === quote) quote = "";
+      } else if (c === '"' || c === "'") quote = c;
+      else if (c === "[" || c === "{") depth++;
+      else if (c === "]" || c === "}") depth = Math.max(0, depth - 1);
+      else if (!depth && c === ",") {
+        list.push(text.slice(start, i).trim());
+        start = i + 1;
+      }
+    }
+    return list.concat(text.slice(start).trim());
+  }
   // v2 三个入口会被单独提取。声明只在这里读取，主流程也用同一份默认值。
   function _moduleItems(content) {
     var items = [],
       seen = Object.create(null);
+    content = content.replace(/^\uFEFF/, "");
 
     function scalar(value) {
       var s = value.trim();
@@ -144,24 +169,6 @@
       return /^'.*'$/.test(s) ? s.slice(1, -1).replace(/''/g, "'") : s;
     }
 
-    function fields(text) {
-      var list = [],
-        start = 0,
-        quote = "";
-      for (var i = 0; i < text.length; i++) {
-        var c = text[i];
-        if (quote) {
-          if (c === "\\") i++;
-          else if (c === quote) quote = "";
-        } else if (c === '"' || c === "'") quote = c;
-        else if (c === ",") {
-          list.push(text.slice(start, i).trim());
-          start = i + 1;
-        }
-      }
-      return list.concat(text.slice(start).trim());
-    }
-
     function add(source, name, spec) {
       if (!name || seen[name] || /[{}\x00-\x1f]/.test(name)) return;
       var key;
@@ -170,7 +177,13 @@
       } catch (e) {
         return;
       }
-      var type = spec.type === "input" ? "text" : spec.type;
+      var type = String(spec.type || "").trim().toLowerCase();
+      if (/^(number|integer|url)$/.test(type)) {
+        spec["value-type"] = type;
+        type = "text";
+      }
+      if (type === "input") type = "text";
+      var numeric = /^(number|integer)$/i.test(spec["value-type"]);
       var item = {
         type: type,
         key: key,
@@ -194,39 +207,125 @@
             };
           });
         if (!item.options.length) return;
-        if (source === "stash" && spec.default === undefined) {
+        if (!item.options.some(function(option) {
+            return option.value === item.value;
+          })) {
+          item.value = source === "stash" ? "" : item.options[0].value;
+        }
+        if (!item.value && !item.options.some(function(option) {
+            return option.value === "";
+          })) {
           item.options = [{
             label: "请选择",
             value: ""
           }].concat(item.options);
         }
       } else if (type !== "text") return;
-      // 绑定规则仅供 JS 主流程读取，不写入原生控件 JSON。
+      var hints = [];
+      if (type === "text") {
+        if (numeric) item.keyboard = "numeric";
+        else if (/^url$/i.test(spec["value-type"]) || /^https?:\/\//i.test(
+            item.value)) item.keyboard = "url";
+      }
+      if (source === "stash") {
+        if (/^(true|yes|1)$/i.test(spec.required)) hints.push("必填");
+        var min = spec[numeric ? "minimum" : "min-length"],
+          max = spec[numeric ? "maximum" : "max-length"];
+        var limit = min != null && max != null ? min + "–" + max : min !=
+          null ? "至少 " + min : max != null ? "至多 " + max : "";
+        if (limit) hints.push((numeric ? "范围 " : "长度 ") + limit + (numeric ?
+          "" : " 字符"));
+      }
+      if (hints.length) item.description = [item.description, hints.join(
+        " · ")].filter(Boolean).join("\n");
+      // 绑定信息仅供脚本使用，不写入原生控件 JSON。
+      // 同一校验同时供旧链接回填及实际保存使用。
+      function validate(value) {
+        if (/[\x00-\x1f\x7f\u0085\u2028\u2029]/.test(value)) return item
+          .label + " 只能填写单行内容";
+        if (type === "switch" && !/^(true|false|1|0|yes|no|on|off)$/i.test(
+            value)) return item.label + " 需要开关值";
+        if (type === "select" && !item.options.some(function(option) {
+            return option.value === value;
+          })) return "请重新选择「" + item.label + "」";
+        if (numeric && value && (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i
+            .test(value) || !Number.isFinite(+value) ||
+            /^integer$/i.test(spec["value-type"]) && !Number.isSafeInteger(+
+              value))) return item.label + " 的数字无效";
+        if (source !== "stash") return "";
+        if (/^(true|yes|1)$/i.test(spec.required) && !value.trim())
+        return "请填写「" + item.label + "」";
+        var size = numeric ? Number(value) : Array.from(value).length;
+        if (value && (size < Number(spec[numeric ? "minimum" :
+            "min-length"]) ||
+            size > Number(spec[numeric ? "maximum" : "max-length"])))
+        return item.label + " 超出允许范围";
+        return "";
+      }
       Object.defineProperty(item, "binding", {
         value: {
           source: source,
           name: name,
-          spec: spec
+          spec: spec,
+          numeric: numeric,
+          validate: validate
         }
       });
       seen[name] = true;
       items.push(item);
     }
 
-    var lines = content.split(/\r?\n/);
-    // 面板没有全局 YAML()。只读取 Stash v1 的块式声明，正文留给原有 YAML 解析器。
-    if (/^arguments-version:[ \t]*1[ \t]*(?:#.*)?\r?$/m.test(content)) {
+    var lines;
+    // 面板没有全局 YAML()。只读参数声明，正文留给主流程的 YAML 解析器。
+    function mapping(value) {
+      var result = Object.create(null);
+      fields(value.slice(1, -1)).forEach(function(field) {
+        var pair = /^([\w-]+)\s*:\s*(.*)$/.exec(field);
+        if (pair) result[pair[1]] = pair[1] === "options" ? choices(pair[
+          2]) : scalar(pair[2]);
+      });
+      return result;
+    }
+
+    function choices(value) {
+      return /^\[.*\]$/.test(value) ? fields(value.slice(1, -1)).filter(
+        Boolean).map(function(entry) {
+        return /^\{.*\}$/.test(entry) ? mapping(entry) : choice(scalar(
+          entry));
+      }) : [];
+    }
+    if (content.includes("arguments:") && /^http:/m.test(content)) {
+      var inline = /^arguments:[ \t]*\{(.*)\}[ \t]*(?:#.*)?\r?$/m.exec(
+        content);
+      if (inline) {
+        fields(inline[1]).forEach(function(pair) {
+          var entry = /^([\w.-]+)\s*:\s*(\{.*\})$/.exec(pair);
+          if (entry) add("stash", entry[1], mapping(entry[2]));
+        });
+        return items;
+      }
+    }
+    if (content.includes("arguments") && (
+        /^arguments-version:[ \t]*["']?1["']?[ \t]*(?:#.*)?\r?$/m.test(
+          content) ||
+        /^arguments:[ \t]*(?:#.*)?\r?$/m.test(content) &&
+        /^http:[ \t]*(?:#.*)?\r?$/m.test(content))) {
       var indent = 0,
-        spec, option, name, inside = false;
+        spec, option, name;
+      var start = /^arguments:[ \t]*(?:#.*)?\r?$/m.exec(content);
+      if (!start) return items;
+      var rest = content.slice(start.index + start[0].length);
+      var stop = /^[^ \t\r\n#]/m.exec(rest);
+      lines = (stop ? rest.slice(0, stop.index) : rest).split(/\r?\n/);
       for (var line of lines) {
         if (/^(?:\s*#|\s*$)/.test(line)) continue;
-        if (/^arguments:\s*(?:#.*)?$/.test(line)) {
-          inside = true;
+        var inlineOption = /^( +)-\s*(\{.*\})\s*(?:#.*)?$/.exec(line);
+        if (spec && inlineOption) {
+          spec.options.push(mapping(inlineOption[2]));
+          option = null;
           continue;
         }
-        if (!inside) continue;
-        if (/^\S/.test(line)) break;
-        var field = /^( +)(-\s+)?([a-zA-Z][\w-]*)\s*:\s*(.*)$/.exec(line);
+        var field = /^( +)(-\s+)?([\w.-]+)\s*:\s*(.*)$/.exec(line);
         if (!field) continue;
         if (!indent) indent = field[1].length;
         var prop = field[3],
@@ -238,8 +337,9 @@
         if (field[1].length === indent) {
           if (spec) add("stash", name, spec);
           name = prop;
-          spec = Object.create(null);
-          spec.options = [];
+          spec = /^\{.*\}$/.test(value) ? mapping(value) : Object.create(
+          null);
+          if (!Array.isArray(spec.options)) spec.options = [];
           option = null;
         } else if (field[2] || option && field[1].length > option.depth) {
           if (field[2]) {
@@ -249,18 +349,46 @@
             spec.options.push(option);
           }
           if (prop === "label" || prop === "value") option[prop] = value;
-        } else if (prop !== "options") spec[prop] = value;
+        } else {
+          option = null;
+          spec[prop] = prop === "options" ? choices(value) : value;
+        }
       }
       if (spec) add("stash", name, spec);
       return items;
     }
 
-    var desc = /^[ \t]*#!arguments-desc[ \t]*=[ \t]*(.*)$/im.exec(content);
+    var desc = /#!arguments-desc/i.test(content.slice(0, 16384)) &&
+      /^[ \t]*#!arguments-desc[ \t]*=[ \t]*(.*)$/im.exec(content);
+    var descriptions = Object.create(null);
+    if (desc) desc[1].split(/\\n/).forEach(function(entry) {
+      var pair = /^\s*([^:：\s]+)\s*[:：]\s*(.+)$/.exec(entry);
+      if (pair) descriptions[pair[1]] = pair[2];
+    });
+    // 大部分模块只有几行声明，不为每条重写创建子串或逐条执行字段解析。
     var loon = false;
+    lines = [];
+    for (var at = content.indexOf("#!"); at >= 0; at = content.indexOf("#!",
+        at + 2)) {
+      if (content.slice(at, at + 5).toLowerCase() !== "#!arg") continue;
+      var left = at;
+      while (left && /[ \t\uFEFF]/.test(content[left - 1])) left--;
+      if (left && !/[\r\n]/.test(content[left - 1])) continue;
+      var end = content.indexOf("\n", at);
+      lines.push(content.slice(at, end < 0 ? content.length : end));
+      if (end < 0) break;
+      at = end - 2;
+    }
+    if (content.includes("[") && /\[\s*argument\s*\]/i.test(content)) {
+      lines = content.match(
+        /^[ \t]*(?:#!arg[^\r\n]*|\[[^\r\n]*\]|[^\s=;#]+[ \t]*=[ \t]*(?:input|select|switch|number|integer|url)\b[^\r\n]*)/gim
+        ) || [];
+    }
     lines.forEach(function(line) {
       line = line.trim();
       if (/^\[.+\]/.test(line)) loon = /^\[\s*argument\s*\]/i.test(line);
-      var arg = /^#!arg\s+(switch|text|select)\s+([^\s=]+)\s*=\s*(.*)$/i
+      var arg =
+        /^#!arg\s+(switch|text|select|number|integer|url)\s+([^\s=]+)\s*=\s*(.*)$/i
         .exec(line);
       if (arg) {
         var type = arg[1].toLowerCase();
@@ -283,15 +411,15 @@
             type: /^(true|false)$/i.test(value) ? "switch" :
               "text",
             default: value,
-            description: !i && desc ? desc[1].replace(/\\n/g,
-              "\n") : ""
+            description: descriptions[name] || (!i && desc ? desc[
+              1].replace(/\\n/g, "\n") : "")
           });
         });
         return;
       }
       var plugin = loon &&
-        /^([^\s=;#]+)\s*=\s*(input|select|switch)\s*(?:,(.*))?$/i.exec(
-          line);
+        /^([^\s=;#]+)\s*=\s*(input|select|switch|number|integer|url)\s*(?:,(.*))?$/i
+        .exec(line);
       if (plugin) {
         var spec = {
           type: plugin[2].toLowerCase(),
@@ -321,6 +449,711 @@
   }
 
 
+  // 992+ 只整理面板副本。原声明仍按作者顺序供正文替换和校验使用。
+  function _moduleGroups(items) {
+    var switches = [],
+      groups = new Map(),
+      rest = [],
+      sections = [];
+    var counts = new Map(),
+      apps = new Set();
+    var entries = items.map(function(original) {
+      var item = Object.assign({}, original);
+      Object.defineProperty(item, "binding", {
+        value: original.binding
+      });
+      var title = item.label.trim();
+      // 只使用标题中的明确前缀，不靠相邻参数猜归属，也不拆普通英文键名或网址。
+      var prefix = (original.binding.spec.title || /[\u3400-\u9fff]/.test(
+          title)) &&
+        /^([^-－–—|｜:：\[\]【】\/]{1,24})[-－–—|｜:：]\s*([^\s\/-].*)$/.exec(
+          title);
+      var name = prefix && prefix[1].trim(),
+        label = name ? prefix[2] : title;
+      if (item.description && item.description.trim() === title)
+        delete item.description;
+      if (item.type === "select") formatChoices(item, label);
+      var app = item.type === "switch" && name && label === "脚本开关";
+      if (app) apps.add(name);
+      else if (name) counts.set(name, (counts.get(name) || 0) + 1);
+      return {
+        item,
+        name,
+        label,
+        app
+      };
+    });
+    for (var entry of entries) {
+      var {
+        item,
+        name,
+        label,
+        app
+      } = entry;
+      if (app && (apps.size > 1 || counts.has(name))) {
+        item.label = name;
+        switches.push(item);
+      } else if (!app && name && (apps.has(name) || counts.get(name) > 1 ||
+          apps.size > 1 && /[\u3400-\u9fff]/.test(name))) {
+        if (!groups.has(name)) groups.set(name, []);
+        item.label = label;
+        groups.get(name).push(item);
+      } else rest.push(item);
+    }
+
+    function group(title, rows) {
+      if (rows.length) sections.push({
+        type: "group",
+        title: title,
+        items: rows
+      });
+    }
+    group("🧩 应用开关", switches);
+    groups.forEach(function(rows, name) {
+      group("⚙️ " + name, rows);
+    });
+    group("🧩 模块设置", rest);
+    return sections;
+
+    function formatChoices(item, label) {
+      var options = item.options;
+      // 作者自定义的选项文字优先。0/1 也可能是次数或档位，必须有明确的开关语义。
+      if (options.some(function(o) {
+          return o.label !== o.value;
+        })) return;
+      var values = options.map(function(o) {
+        return o.value.toLowerCase();
+      });
+      if (values.length === 2 && values.includes("0") && values.includes(
+        "1")) {
+        var hint = /^(?:设置为|设为)\s*([01])\s*(?:则|时)\s*(.+?)\s*[。.]?$/.exec(item
+          .description || "");
+        var exact = hint && (hint[2] === label || hint[2] === item.label);
+        if (!exact && !(label === "脚本开关" && !item.description)) return;
+        item.type = "switch";
+        item.onValue = exact ? hint[1] : "1";
+        item.offValue = item.onValue === "1" ? "0" : "1";
+        item.value = item.value === item.onValue;
+        delete item.options;
+        if (exact) delete item.description;
+        return;
+      }
+      var labels;
+      if (values.includes("show") && values.includes("hide")) labels = {
+        show: "显示",
+        hide: "隐藏",
+        auto: "自动"
+      };
+      else if (values.includes("on") && values.includes("off")) labels = {
+        on: "开启",
+        off: "关闭",
+        auto: "自动"
+      };
+      else if (/日志(?:等级|级别)|log[ _-]?level/i.test(label)) {
+        labels = {
+          error: "错误",
+          warn: "警告",
+          warning: "警告",
+          info: "信息",
+          debug: "调试",
+          trace: "跟踪",
+          off: "关闭",
+          none: "无",
+          verbose: "详细",
+          fatal: "致命错误",
+          silent: "静默",
+          default: "默认"
+        };
+      }
+      if (!labels || !values.every(function(v) {
+          return Object.prototype.hasOwnProperty.call(labels, v);
+        })) return;
+      var translated = values.map(function(v) {
+        return labels[v];
+      });
+      if (new Set(translated).size !== values.length) return;
+      item.options = options.map(function(o, i) {
+        return {
+          label: translated[i],
+          value: o.value
+        };
+      });
+    }
+  }
+
+  // 993+ 的节点、分流面板只看上一次原文。三个入口独立执行，不调用转换器或运行用户脚本。
+  function _sourceSchema(schema) {
+    var text = resource.content;
+    if (saving || build < 993 || !Number.isFinite(build) || !text ||
+      typeof text !== "string" ||
+      (resourceType !== "server" && resourceType !== "filter") || text
+      .length > 1048576) return schema;
+    try {
+      // App 按 UTF-8 大小限制原文。离线模拟或旧缓存也遵守相同上限。
+      if (text.length > 349525 && /[^\x00-\x7f]/.test(text)) {
+        var bytes = text.length;
+        for (var i = 0; i < text.length; i++) {
+          var c = text.charCodeAt(i);
+          if (c < 128) continue;
+          bytes += c < 2048 || c >= 0xd800 && c <= 0xdfff ? 1 : 2;
+          if (bytes > 1048576) return schema;
+        }
+      }
+      var server = resourceType === "server";
+      var data = _inspectSource(text, server);
+      if (!data.total && !data.header && !data.hints.size) return schema;
+      var hidden = new Set(),
+        link = String(resource.link || "");
+      var localParams = !/^https?:\/\//i.test(link) && !link.includes("#") &&
+        /^\s*#[ \t]*[a-z][\w-]*=/i.test(text);
+      if (data.total && !data.partial && !localParams) {
+        if (server) {
+          if (!data.counts.has("VMess")) hidden.add("aead");
+          if (!data.counts.has("SS") && !data.counts.has("SSR")) hidden.add(
+            "uot");
+          if (data.plain) {
+            hidden.add("cert");
+            hidden.add("alpn");
+          }
+        } else {
+          // 纯域名也可按域名做 pset 映射。relay 只用于以节点订阅生成分流的场景。
+          hidden.add("relay");
+        }
+      }
+      if (link.includes("#")) {
+        for (var pair of link.slice(link.indexOf("#") + 1).split("&")) {
+          var key = pair.split("=", 1)[0].trim();
+          hidden.delete(key === "tls-verification" ? "cert" : key);
+        }
+      }
+      // 仅精简「添加参数」。旧链接、正在编辑的值和保存逻辑始终使用完整定义。
+      Object.defineProperty(schema, "sourceInfo", {
+        value: data
+      });
+      if (hidden.size) {
+        Object.defineProperty(schema, "fullSections", {
+          value: schema.sections
+        });
+        schema.sections = schema.sections.map(function(group) {
+          return Object.assign({}, group, {
+            items: group.items.filter(it => !hidden.has(it.key))
+          });
+        }).filter(group => group.items.length);
+      }
+    } catch (e) {
+      /* 无法识别时保留原面板 */ }
+    return schema;
+  }
+
+  function _inspectSource(text, server) {
+    var data = {
+      total: 0,
+      counts: new Map(),
+      regions: new Map(),
+      policies: new Map(),
+      info: 0,
+      flow: {},
+      plain: true,
+      partial: false,
+      preview: [],
+      header: "",
+      format: "",
+      hints: new Set()
+    };
+    var formats = new Set(),
+      wrapped = false,
+      limit = 30000;
+
+    function count(map, key) {
+      map.set(key, (map.get(key) || 0) + 1);
+    }
+
+    function unquote(s) {
+      return s.trim().replace(/^(["'])(.*)\1$/, "$2");
+    }
+
+    function displayName(raw) {
+      try {
+        return decodeURIComponent(raw);
+      } catch (e) {
+        return "";
+      }
+    }
+    // 面板没有 Buffer、atob 或解析主流程的 Base64Code。
+    var lookup;
+
+    function decode(input) {
+      var s = input.replace(/\s/g, "").replace(/-/g, "+").replace(/_/g, "/")
+        .replace(/={1,2}$/, "");
+      if (!s || s.length % 4 === 1 || /[^a-z0-9+/]/i.test(s)) return "";
+      if (!lookup) {
+        lookup = new Uint8Array(128);
+        var alphabet =
+          "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
+        for (var j = 0; j < 64; j++) lookup[alphabet.charCodeAt(j)] = j;
+      }
+      var decoded = new Uint8Array(Math.floor(s.length * 3 / 4)),
+        n = 0,
+        bits = 0,
+        value = 0;
+      for (var i = 0; i < s.length; i++) {
+        value = (value << 6) | lookup[s.charCodeAt(i)];
+        bits += 6;
+        if (bits >= 8) {
+          bits -= 8;
+          decoded[n++] = value >> bits;
+        }
+      }
+      var bytes = "";
+      for (var p = 0; p < n; p += 4096) bytes += String.fromCharCode.apply(
+        null, decoded.subarray(p, p + 4096));
+      return displayName(bytes.replace(/[%\x80-\xff]/g, c => "%" + c
+        .charCodeAt(0).toString(16)));
+    }
+    var protocols = {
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
+    var flags = {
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
+
+    function node(kind, name, source, plain) {
+      var key = typeof kind === "string" ? kind.toLowerCase() : "";
+      if (!Object.prototype.hasOwnProperty.call(protocols, key)) {
+        data.partial = true;
+        return;
+      }
+      var label = protocols[key];
+      if (["TUIC", "Hy1", "WireGuard", "Tailscale"].includes(label)) {
+        data.hints.add(label);
+        data.partial = true;
+        if (label === "Tailscale") return;
+      }
+      count(data.counts, label);
+      formats.add(source);
+      data.total++;
+      if (!plain || !["SS", "SSR", "HTTP", "SOCKS5"].includes(label)) data
+        .plain = false;
+      if (typeof name !== "string" || !name || name.length > 512) {
+        data.preview = null;
+        return;
+      }
+      if (data.preview) data.preview.push(name);
+      var tag = name.trim().replace(/^[^\p{L}\p{N}]+/u, "");
+      if (
+        /^(?:剩[余餘]流量|流量剩[余餘]|已用流量|[总總]流量|到期|套餐到期|订阅到期|訂閱到期|有效期至|重置|距[离離]下次重置|expires?\b|remaining traffic|(?:官网|官網|电报群|TG群|Telegram)\s*[:：|])/i
+        .test(tag)) {
+        data.info++;
+        var capacity =
+          /(?:剩[余餘]流量|流量剩[余餘]|remaining traffic)\s*[:：]?\s*(\d+(?:\.\d+)?\s*(?:[KMGT]i?)?B)\b/i
+          .exec(tag);
+        var date =
+          /(?:到期(?:时间|時間|日期)?|有效期至|expires?(?: on)?)\s*[:：]?\s*(\d{4}[-/.]\d{1,2}[-/.]\d{1,2})/i
+          .exec(tag);
+        for (var [field, hit] of [
+            ["remaining", capacity],
+            ["expiry", date]
+          ]) {
+          if (hit) data.flow[field] = data.flow[field] === undefined || data
+            .flow[field] === hit[1] ? hit[1] : null;
+        }
+        return;
+      }
+      var flag = /[\u{1f1e6}-\u{1f1ff}]{2}/u.exec(name);
+      var region =
+        /^(香港|台湾|台灣|日本|韩国|韓國|新加坡|美国|美國|英国|英國|德国|德國|法国|法國|加拿大|澳大利亚|澳洲|澳门|澳門|HK|TW|JP|SG|KR|US|UK|GB|DE|FR|CA|AU|MO)(?![a-z])/i
+        .exec(tag);
+      if (flag || region) count(data.regions, flag ? flag[0] : flags[region[1]
+        .toUpperCase()]);
+    }
+
+    function nodeLine(line) {
+      var uri = /^([\w-]+):\/\/(\S.*)$/.exec(line);
+      if (uri) {
+        var kind = uri[1].toLowerCase(),
+          body = uri[2],
+          pos = body.indexOf("#");
+        if (/^https?$/.test(kind) && !
+          /^(?:[^/?#]*@)?(?:\[[^\]]+\]|[^:/?#]+):\d+(?:[?#]|\/?(?:[?#]|$))/
+          .test(body)) {
+          data.partial = true;
+          return;
+        }
+        var name = pos < 0 ? "" : displayName(body.slice(pos + 1));
+        if (kind === "mierus" && !name) {
+          var profile = /[?&]profile=([^&]+)/.exec(body);
+          if (profile) name = displayName(profile[1]);
+        } else if (kind === "vmess" && !name) {
+          try {
+            name = JSON.parse(decode(body.split("?", 1)[0])).ps;
+          } catch (e) {}
+        } else if (kind === "ssr" && !name) {
+          var remark = /[?&]remarks=([^&]+)/.exec(decode(body));
+          if (remark) name = decode(remark[1]);
+        }
+        node(kind, name, "URI", /^(ss|ssr|http|socks5?)$/.test(kind) && !/[?]/
+          .test(body));
+        return;
+      }
+      var pair = /^([^=]+)=([^,]+),/.exec(line);
+      if (!pair) {
+        data.partial = true;
+        return;
+      }
+      var tag = /,\s*tag\s*=\s*(.+)$/i.exec(line);
+      var noTLS = !/tls|obfs|plugin|security|reality/i.test(line.replace(
+        /,\s*over-tls\s*=\s*false\b/i, ""));
+      if (tag || /:\d+\s*$/.test(pair[2])) {
+        var type = pair[1].trim();
+        if (/^shadowsocks$/i.test(type) && /,\s*ssr-protocol\s*=/i.test(line))
+          type = "ssr";
+        if (/^http$/i.test(type) && /,\s*over-tls\s*=\s*true/i.test(line))
+          type = "https";
+        node(type, tag && tag[1], "Quantumult X", noTLS);
+      } else node(pair[2].trim(), unquote(pair[1]), "代理配置", noTLS);
+    }
+
+    function rule(kind, policy, match) {
+      count(data.counts, kind);
+      data.total++;
+      if (policy) {
+        if (typeof policy !== "string" || policy.length > 40 ||
+          /[=:@/?#%\\\x00-\x1f]|[a-z0-9_-]{28,}|tskey-|token|password|bearer/i
+          .test(policy)) {
+          policy = "自定义";
+        }
+        if (/^(?:direct|reject|proxy|reject-drop|reject-tinygif)$/i.test(
+            policy)) policy = policy.toUpperCase();
+        if (data.policies.size < 12 || data.policies.has(policy)) count(data
+          .policies, policy);
+        else data.many = true;
+      }
+      if (!match || match.length > 512) data.preview = null;
+      if (data.preview) data.preview.push(match);
+    }
+
+    function ruleLine(row) {
+      if (row.length > 8192) {
+        data.partial = true;
+        return;
+      }
+      var s = unquote(row.replace(/^\{#.*?#\}\s*/, "").replace(/^-\s+/, "")
+        .replace(/\s+#.*$/, ""));
+      if (!s) return;
+      var comma = s.indexOf(",");
+      if (comma < 0) {
+        if (
+          /^(?:\d{1,3}\.){3}\d{1,3}(?:\/\d+)?$|^[a-f0-9]*:[a-f0-9:]+(?:\/\d+)?$/i
+          .test(s)) rule("IP", "", s);
+        else if (/^(?:\+?\.)?[\p{L}\p{N}*?_.-]+\.[\p{L}\p{N}_-]+\.?$/u.test(
+          s)) rule("域名", "", s);
+        else data.partial = true;
+        return;
+      }
+      var key = s.slice(0, comma).trim().replace(/_/g, "-").toLowerCase();
+      var fields = s.split(",", 4),
+        policy = unquote(fields[2] || "");
+      var modifier =
+        /^(?:no-resolve|pre-matching|extend(?:ed)?-matchi(?:n)?g)$/i;
+      if (modifier.test(policy.replace(/_/g, "-"))) {
+        policy = unquote(fields[3] || "");
+        if (modifier.test(policy.replace(/_/g, "-"))) policy = "";
+      }
+      if (/^via-interface=/i.test(policy)) policy = "";
+      if (fields.length > 3 || /\s+#/.test(row)) data.preview = null;
+      var match = unquote(fields[1]);
+      formats.add(/^host(?:-|$)/.test(key) ? "Quantumult X" : "规则列表");
+      if (/^(?:host|domain)(?:-suffix|-keyword|-wildcard)?$/.test(key)) rule(
+        "域名", policy, match);
+      else if (/^(?:ip-cidr6?|ip6-cidr|geoip|ip-asn)$/.test(key)) rule("IP",
+        policy, match);
+      else if (/^(?:match|final)$/.test(key)) rule("兜底", match);
+      else if (
+        /^(?:process-name|process-path|user-agent|rule-set|url-regex|domain-regex|and|or|not|src-port|dest-port|dst-port|src-ip-cidr)$/
+        .test(key)) {
+        rule("其他", /^(?:and|or|not|url-regex|domain-regex)$/.test(key) ? "" :
+          policy);
+        data.hints.add(key.toUpperCase());
+      } else data.partial = true;
+    }
+    // 只读取规则集自身的短文本字段，不枚举或展示规则正文中的任意键值。
+    function metadata(key, value) {
+      if (!
+        /^(?:name|title|author|date|updated?|updated[_-]?at|last[_-]?update[dr]?|version|desc|description|homepage|homepage-url|repo|repository)$/i
+        .test(key) ||
+        typeof value !== "string" || value.length > 512 || /[\r\n]/.test(
+          value) || data.header.length >= 16384) return;
+      data.header += "\n# " + key + ": " + value;
+    }
+
+    function jsonSource(obj) {
+      if (!obj || typeof obj !== "object") return false;
+      if (server) {
+        var list = Array.isArray(obj) ? obj : obj.proxies || obj.servers ||
+          obj.outbounds;
+        if (!list && obj.ps && obj.add) list = [obj];
+        if (!Array.isArray(list)) return false;
+        if (obj["proxy-providers"]) data.partial = true;
+        for (var entry of list) {
+          if (typeof entry === "string") {
+            nodeLine(entry);
+            continue;
+          }
+          if (!entry || typeof entry !== "object") {
+            data.partial = true;
+            continue;
+          }
+          var kind = entry.type || entry.protocol || (entry.add && entry.id ?
+            "vmess" : entry.method ? "ss" : "");
+          if (obj.outbounds &&
+            /^(direct|freedom|reject|block|blackhole|dns|selector|urltest)$/i
+            .test(kind)) continue;
+          node(kind, entry.name || entry.ps || entry.remarks || entry.tag, obj
+            .proxies ? "Clash / Stash" :
+            entry.ps && entry.add ? "VMess JSON" : obj.servers && entry
+            .method ? "SIP008" : "JSON", false);
+        }
+      } else {
+        var list = Array.isArray(obj) ? obj : obj.payload || obj.rules;
+        if (!Array.isArray(list)) return false;
+        data.format = "JSON";
+        if (!Array.isArray(obj)) {
+          for (var key of Object.keys(obj)) metadata(key, obj[key]);
+        }
+        for (var entry of list) {
+          if (typeof entry === "string") {
+            ruleLine(entry);
+            continue;
+          }
+          if (!entry || (!Array.isArray(entry.ip) && !Array.isArray(entry
+              .domain))) {
+            data.partial = true;
+            continue;
+          }
+          data.format = "v2rayN";
+          if (entry.enabled === false || /^(?:2|dns)$/i.test(entry.ruleType))
+            continue;
+          for (var field of ["domain", "ip"])
+            if (Array.isArray(entry[field])) {
+              for (var term of entry[field]) {
+                if (typeof term !== "string" || !term || term.startsWith("#"))
+                  continue;
+                rule(field === "ip" ? "IP" : "域名", entry.outboundTag || "");
+              }
+            }
+          if (entry.process?.length) data.hints.add("进程条件");
+        }
+      }
+      return true;
+    }
+    // 仅提取代理列表顶层的 name / type，不把网络选项中的 type 当作协议。
+    function yamlProxy(line) {
+      var item = {};
+      if (line.length > 8192 || !line.includes("}")) {
+        data.partial = true;
+        return;
+      }
+      for (var field of fields(line.slice(line.indexOf("{") + 1, line
+          .lastIndexOf("}")))) {
+        var part = /^["']?(name|type)["']?\s*:\s*(.+)$/.exec(field);
+        if (part) item[part[1]] = unquote(part[2]);
+      }
+      node(item.type, item.name, "Clash / Stash", false);
+    }
+
+    function yamlNodes(lines) {
+      var open = false,
+        indent, current, propertyIndent;
+
+      function flush() {
+        if (current) node(current.type, current.name, "Clash / Stash", false);
+        current = null;
+      }
+      for (var line of lines) {
+        if (!line.trim() || /^\s*#/.test(line)) continue;
+        if (/^proxy-providers\s*:/i.test(line)) data.partial = true;
+        if (/^proxies\s*:/i.test(line)) {
+          flush();
+          var inline = /^proxies\s*:\s*\[(.*)\]\s*(?:#.*)?$/i.exec(line);
+          open = !inline;
+          if (inline) {
+            for (var record of fields(inline[1]))
+              if (record) yamlProxy(record);
+          } else if (!/^proxies\s*:\s*(?:#.*)?$/i.test(line)) data.partial =
+            true;
+          continue;
+        }
+        if (!open) continue;
+        if (/^[^\s-]/.test(line)) {
+          flush();
+          open = false;
+          continue;
+        }
+        var start = /^(\s*)-\s+/.exec(line);
+        if (start && (indent == null || start[1].length <= indent)) {
+          flush();
+          indent = start[1].length;
+          propertyIndent = start[0].length;
+          current = {};
+          line = line.slice(propertyIndent);
+        } else if (!current || line.search(/\S/) !== propertyIndent) continue;
+        if (line.length > 8192) {
+          data.partial = true;
+          continue;
+        }
+        if (/^\s*\{/.test(line)) {
+          yamlProxy(line);
+          current = null;
+        } else {
+          var part = /^\s*(name|type)\s*:\s*(.+?)\s*$/.exec(line);
+          if (part) current[part[1]] = unquote(part[2].replace(/\s+#.*$/,
+          ""));
+        }
+      }
+      flush();
+    }
+
+    text = text.trim();
+    if (server && text.length >= 12 && !/[.:,#]/.test(text)) {
+      var decoded = decode(text);
+      if (decoded) {
+        text = decoded.trim();
+        wrapped = true;
+      }
+    }
+    if (!text) return data;
+    var first = 0;
+    while (first < text.length && first < 16384) {
+      var end = text.indexOf("\n", first);
+      var head = text.slice(first, end < 0 ? text.length : end).trim();
+      if (head && !/^(?:#|;|\/\/)/.test(head)) break;
+      first = end < 0 ? text.length : end + 1;
+    }
+    if (!server && first <= 16384) data.header = text.slice(0, first);
+    text = text.slice(first).trim();
+    if (/^(?:\{(?!#)|\[\s*["{\]])/.test(text)) {
+      try {
+        if (jsonSource(JSON.parse(text))) return finish();
+      } catch (e) {
+        data.partial = true;
+      }
+    }
+    var lines = text.split(/\r?\n/, limit + 1);
+    if (lines.length > limit) {
+      lines.pop();
+      data.limited = limit;
+      data.partial = true;
+    }
+    if (server && /^proxies\s*:/im.test(text)) yamlNodes(lines);
+    else {
+      var area = "",
+        yaml = !server && /^(?:payload|rules):/mi.test(text);
+      if (yaml) data.format = "Clash / Stash";
+      for (var raw of lines) {
+        var line = raw.trim();
+        if (!line || /^(?:#|;|\/\/)/.test(line)) continue;
+        var section = /^\[([\w -]+)\]$/.exec(line);
+        if (section) {
+          area = section[1].trim().toLowerCase();
+          continue;
+        }
+        if (yaml && !/^(?:payload|rules):/i.test(raw) && /^[a-z][\w-]*:/i
+          .test(raw)) {
+          var pair = /^([a-z][\w-]*):\s*(.*)$/i.exec(raw);
+          if (pair) metadata(pair[1], unquote(pair[2]));
+          area = "other";
+          continue;
+        }
+        var inline = yaml && /^(?:payload|rules):\s*\[(.*)\]\s*(?:#.*)?$/i
+          .exec(raw);
+        if (inline) {
+          for (var record of fields(inline[1]))
+            if (record) ruleLine(record);
+          area = "other";
+          continue;
+        }
+        if (yaml && /^(payload|rules):\s*(?:#.*)?$/i.test(raw)) {
+          area = "rules";
+          continue;
+        }
+        if (area && !(server ? /^(proxy|server_local)$/ :
+            /^(rule|rules|filter_local)$/).test(area)) continue;
+        if (line.length > 8192) {
+          data.partial = true;
+          continue;
+        }
+        if (server) nodeLine(line);
+        else ruleLine(line);
+      }
+    }
+    return finish();
+
+    function finish() {
+      var format = data.format || (formats.size === 1 ? formats.values()
+        .next().value :
+        server ? "混合订阅" : formats.size ? "规则列表" :
+        data.counts.size > 1 ? "域名与 IP" : data.counts.has("IP") ? "IP 列表" :
+        "域名列表");
+      data.format = (wrapped ? "Base64 · " : "") + format;
+      return data;
+    }
+  }
+
   function _overrideOptions() {
     return [{
         label: "沿用来源",
@@ -470,8 +1303,6 @@
   }
 
   function _userAgentItems() {
-    var build = typeof $environment !== "undefined" && $environment ?
-      Number(String($environment.version || "").split("build")[1]) : NaN;
     var link = resource.link;
     if ((build > 0 && build < 921) ||
       (typeof link === "string" && link && !/^https?:\/\//i.test(link)))
@@ -503,7 +1334,13 @@
       type: "select",
       key: "UA",
       label: "UA 替换",
-      description: (automatic ?
+      description: grouped ? (automatic ?
+          "默认先用 Quantumult X，订阅无法识别时可自动换 UA 重试一次。" +
+          (build >= 993 ? "更改后保存资源会重新下载。" : "") :
+          "UA=1 使用 Shadowrocket。自定义填 user-agent。" + (resourceType ===
+            "rewrite" ? "保存后需手动更新资源才会重新下载。" :
+            resourceType === "filter" && build >= 993 ?
+            "更改后保存资源会重新下载。已停用的分流等启用后再更新。" : "")) : (automatic ?
           "默认先用 Quantumult X。节点订阅无法导入且符合条件时自动换 UA 重取一次。" : "") +
         "build 921+ 的远程 HTTP(S) 资源可用所选 UA 重取一次。Shadowrocket 对应 UA=1，自定义使用 user-agent。",
       options: [{
@@ -539,15 +1376,19 @@
           type: "tags",
           key: "out",
           label: "排除规则",
-          description: "用 out 排除正文命中任一关键词的规则。",
+          description: "用 out 排除正文命中任一关键词的规则。" + (grouped ?
+            "与 in 同时命中时，排除优先。" : ""),
           placeholder: "ad.example.com"
         },
         {
           type: "select",
           key: "hide",
           label: "筛除处理",
-          description: (rewrite ? "hide=0 将关键词筛除的规则保留为禁用。" :
-            "同时使用 in 和 out 时，hide=0 仅将 out 命中的规则保留为禁用。") + "正则筛除直接移除。",
+          value: "1",
+          description: grouped && rewrite ?
+            "hide=0 将关键词筛除的规则保留为禁用。全部筛空时，可禁用的规则仍会保留为关闭状态。" : (rewrite ?
+              "hide=0 将关键词筛除的规则保留为禁用。build 991+ 若全部筛空，可禁用的重写会保留为关闭状态。" :
+              "同时使用 in 和 out 时，hide=0 仅将 out 命中的规则保留为禁用。正则筛除直接移除。"),
           options: [{
               label: "移除（默认）",
               value: "1"
@@ -581,8 +1422,11 @@
   var resource = typeof $resource === "undefined" || !$resource ? {} :
     $resource;
   var resourceType = String(resource.type || "").toLowerCase();
+  var build = typeof $environment === "object" && $environment ?
+    Number(String($environment.version || "").split("build")[1]) : NaN;
+  var grouped = build >= 992;
   if (resourceType === "server" || resourceType === "uri") {
-    return {
+    return _sourceSchema({
       version: 1,
       sections: [{
           type: "group",
@@ -598,21 +1442,27 @@
               type: "tags",
               key: "out",
               label: "排除节点",
-              description: "用 out 按节点名排除，关键词写法同 in。",
+              description: grouped ?
+                "用 out 排除命中的节点。与 in 同时命中时，排除优先。" :
+                "用 out 按节点名排除，关键词写法同 in。",
               placeholder: "BGP.试用"
             },
             {
               type: "text",
               key: "regex",
               label: "正则保留",
-              description: "用 regex 匹配整条配置，保留命中的节点。",
+              description: grouped ?
+                "用 regex 匹配整条配置，在改名和排序前保留命中的节点。" :
+                "用 regex 匹配整条配置，保留命中的节点。",
               placeholder: "香港|IPLC"
             },
             {
               type: "text",
               key: "regout",
               label: "正则排除",
-              description: "用 regout 匹配整条配置，排除命中的节点。",
+              description: grouped ?
+                "用 regout 匹配整条配置，在改名和排序前排除命中的节点。" :
+                "用 regout 匹配整条配置，排除命中的节点。",
               placeholder: "试用|到期"
             }
           ]
@@ -700,7 +1550,9 @@
               type: "text",
               key: "cert",
               label: "证书校验",
-              description: "cert 填 1 开启，-1 关闭。build 938+ 可填独立于握手 SNI 的校验域名。",
+              description: grouped ?
+                "cert 优先于来源设置。填 1 开启、-1 关闭，或指定独立的校验域名。" :
+                "cert 填 1 开启，-1 关闭。build 938+ 可填独立于握手 SNI 的校验域名。",
               placeholder: "1 / -1 / cert.example.com"
             },
             {
@@ -783,7 +1635,7 @@
           ])
         }
       ]
-    };
+    });
   }
 
   var isFilter = resourceType === "filter";
@@ -803,7 +1655,9 @@
           type: "text",
           key: "pset",
           label: "策略映射",
-          description: "pset 在 policy 之后生效。填 正则@策略，多项用 + 连接。正则中的 @ 写作 %40，策略名中的 + 写作 %2B。",
+          description: grouped ?
+            "先应用 policy，再用 pset 映射。填 正则@策略，多项用 + 连接。字面 @ 和 + 分别写 %40 和 %2B。" :
+            "pset 在 policy 之后生效。填 正则@策略，多项用 + 连接。正则中的 @ 写作 %40，策略名中的 + 写作 %2B。",
           placeholder: "weibo@Proxy"
         }
       ]
@@ -911,6 +1765,9 @@
     typeOptions.push({
       label: "Surge 模块",
       value: "module"
+    }, {
+      label: "Loon 插件",
+      value: "loon"
     });
   }
   var conversion = [{
@@ -949,6 +1806,21 @@
       placeholder: "example@sample"
     });
   }
+  if (resourceType === "rewrite" && /^https?:\/\//i.test(resource.link ||
+    "") &&
+    build >= 991 &&
+    (/[#&]script-base=/.test(resource.link) || String(resource.content || "")
+      .includes("./") && /(?:script-path\s*=|script\(|\burl:)\s*["']?\.\.?\//i
+      .test(resource.content || ""))) {
+    conversion.push({
+      type: "text",
+      key: "script-base",
+      label: "相对脚本目录",
+      keyboard: "url",
+      description: "用 script-base 固定 ./ 和 ../ 的起点。仅当资源有跳转且保存后脚本路径变化时填写可信目录。",
+      placeholder: "https://cdn.example.com/module/"
+    });
+  }
   sections.push({
     type: "group",
     title: "⚙️ 高级设置",
@@ -956,25 +1828,70 @@
   });
   if (resourceType === "rewrite" && typeof resource.content === "string" &&
     resource.content &&
-    /(?:^[ \t]*#!arg(?:uments\s*=|\s)|^[ \t]*\[\s*argument\s*\]|^arguments-version:)/im
-    .test(resource.content)) {
+    (resource.content.includes("#!") || resource.content.includes("[") &&
+      /\[\s*argument\s*\]/i.test(resource.content) ||
+      resource.content.includes("arguments:") || resource.content.includes(
+        "arguments-version:"))) {
     var items = _moduleItems(resource.content);
     if (items.length) {
-      sections.unshift({
-        type: "group",
-        title: "🧩 模块设置",
-        items: items
+      // 只隐藏所有引用都能确定与本次转换无关的参数。未知或混合用途保留。
+      var unused = Object.create(null),
+        active = Object.create(null);
+      var stash = items[0].binding.source === "stash";
+      var area = "";
+      if (stash || items.some(function(item) {
+          return item.binding.source === "surge";
+        })) {
+        var lines = stash ? resource.content.match(
+            /^(?:[\w-]+:.*|[^\r\n]*\$\{args\..*)$/gm) :
+          resource.content.match(/^.*\{\{\{.*$/gm);
+        if (!lines) lines = [];
+        for (var row of lines) {
+          if (/^\s*(?:[#;]|\/\/)/.test(row)) continue;
+          if (stash) {
+            var section = /^([\w-]+):/.exec(row);
+            if (section) area = section[1];
+          }
+          if (!row.includes(stash ? "${args." : "{{{")) continue;
+          var blocked = stash ?
+            /^(dns|proxies|proxy-groups|rules|rule-providers|proxy-providers)$/
+            .test(area) :
+            /^\s*\S+\s+\S+\s+header(?:\s+(?:#|;|\/\/).*)?\s*$/i.test(row);
+          var refs = stash ? /\$\{args\.([\w.-]+)\}/g :
+            /\{\{\{([^{}]+)\}\}\}/g;
+          var match;
+          while ((match = refs.exec(row)))(blocked ? unused : active)[match[
+            1]] = true;
+        }
+      }
+      var editable = items.filter(function(item) {
+        var name = item.binding.name;
+        item.binding.hidden = !!unused[name] && !active[name];
+        return !item.binding.hidden;
       });
-      return {
+      var moduleGroups = grouped ? _moduleGroups(editable) :
+        editable.length ? [{
+          type: "group",
+          title: "🧩 模块设置",
+          items: editable
+        }] : [];
+      var schema = {
         version: 2,
-        sections: sections
+        sections: moduleGroups.concat(sections)
       };
+      Object.defineProperty(schema, "bindings", {
+        value: items
+      });
+      Object.defineProperty(schema, "moduleGroupCount", {
+        value: moduleGroups.length
+      });
+      return schema;
     }
   }
-  return {
+  return _sourceSchema({
     version: 1,
     sections: sections
-  };
+  });
 };
 
 // hashToUI：回填已声明的字段，保留未识别参数的原文。
@@ -982,8 +1899,9 @@
   hash = hash || "";
 
   var schema = $parser.hashSchema();
+  var definitions = schema.fullSections || schema.sections;
   var allItems = Object.create(null);
-  schema.sections.forEach(function(g) {
+  definitions.forEach(function(g) {
     g.items.forEach(function(it) {
       allItems[it.key] = it;
     });
@@ -992,8 +1910,11 @@
   var pairs = hash.split("&");
   var values = Object.create(null);
   var unknown = [];
+  var repairs = Object.create(null);
   var customUserAgent;
-  var decodedTextKeys = ["checkurl", "regex", "regout", "policy", "relay"];
+  var decodedTextKeys = ["script-base", "checkurl", "regex", "regout",
+    "policy", "relay"
+  ];
 
   pairs.forEach(function(p) {
     if (!p) return;
@@ -1026,13 +1947,15 @@
     if (k.startsWith("arg.")) {
       try {
         var value = decodeURIComponent(raw);
-        if (meta.type === "switch" && !/^(true|false|1|0)$/i.test(value))
-          throw new Error();
-        values[k] = meta.type === "switch" ? /^(true|1)$/i.test(value) :
-          value;
+        if (meta.binding.validate(value)) throw new Error();
+        values[k] = meta.type !== "switch" ? value :
+          meta.onValue === "true" ? /^(true|1|yes|on)$/i.test(value) :
+          value === meta.onValue;
       } catch (err) {
-        values[k] = undefined;
-        unknown.push(p);
+        // 已知参数的错误值必须能被默认值覆盖，不能在 __unknown 中再次带回来。
+        values[k] = meta.value;
+        repairs[k] = (meta.type !== "switch" && meta.binding.validate(
+          String(meta.value))) || "原值已失效，保存后采用当前选择。";
       }
       return;
     }
@@ -1082,7 +2005,7 @@
 
   var sections = [];
 
-  schema.sections.forEach(function(g) {
+  definitions.forEach(function(g) {
     var items = [];
     g.items.forEach(function(it) {
       if (it.key.startsWith("arg.") && !(it.key in values)) values[it
@@ -1091,6 +2014,9 @@
 
       var clone = JSON.parse(JSON.stringify(it));
       clone.value = values[it.key];
+      if (repairs[it.key]) clone.description = [clone.description,
+        repairs[it.key]
+      ].filter(Boolean).join("\n");
       if (it.type === "select") {
         if (it.key === "udp" || it.key === "tfo") {
           var number = Number(clone.value);
@@ -1135,65 +2061,497 @@
     }
   });
 
-  // info 只属于回填面板，无 key，不进入添加页或链接。仅读取顶层模块声明。
+  // build 991+ 的只读行仅在主页显示，不参与参数保存。
   var resource = typeof $resource === "object" && $resource;
   var build = typeof $environment === "object" && $environment ?
     Number(String($environment.version || "").split("build")[1]) : 0;
   var panelVersion = schema.version;
-  if (resource && resource.type === "rewrite" && resource.content && build >=
-    991) {
-    var meta = Object.create(null);
-    var stash = /^arguments-version:[ \t]*1\b/m.test(resource.content);
-    var header = String(resource.content).slice(0, 16384).replace(/^\uFEFF/,
-      "");
+  if (resource && build >= 991) {
+    var rewrite = resource.type === "rewrite",
+      server = resource.type === "server";
+    var info = [];
+    var controls = sections.reduce(function(n, g) {
+      return n + g.items.length;
+    }, 0);
+    var moduleGroups = schema.moduleGroupCount || 0;
+    var moduleCount = sections.slice(0, moduleGroups).reduce(function(n, g) {
+      return n + g.items.length;
+    }, 0);
+    var active = controls - moduleCount;
+    if (rewrite && resource.content) moduleInfo(String(resource.content));
+    if (schema.sourceInfo) {
+      try {
+        info = sourceInfo(schema.sourceInfo);
+      } catch (e) {
+        info = [];
+      }
+    } else if (build >= 993 && (server || resource.type === "filter") && !
+      resource.content) {
+      // 尚未更新和超过 1 MB 时客户端都传空串，不能据此判定下载失败。
+      info.push({
+        type: "info",
+        label: server ? "暂无订阅原文" : "暂无分流原文",
+        description: "请更新" + (server ? "节点订阅" : "分流资源") +
+          "后重新打开此页。原文超过 1 MB 时无法显示概览。"
+      });
+    }
+    // 992 起说明跟随各自控件，主页与添加页复用同一份分组和说明。
+    if (build < 992) {
+      var tips = [],
+        origin = host(resource.link);
+      if (values.in?.length && values.out?.length) tips.push(
+        "同时命中保留和排除时，排除优先。");
+      if (values.regex || values.regout) tips.push("正则匹配" + (server ?
+        "整条节点配置，先筛选再改名和排序。" : rewrite ? "规则正文和主机名。" : "规则正文。"));
+      if (server && values.cert) tips.push("证书校验以这里的设置为准。");
+      if (values.cnt && values.ntf !== undefined) tips.push(
+        "明细优先于通知设置，关闭明细后恢复原选项。");
+      if (rewrite && values.UA) tips.push("保存时沿用缓存。手动更新资源后才会使用新 UA 下载。");
+      if (values.policy && values.pset) tips.push("先统一策略，再应用策略映射。");
+      if (active && (tips.length || active >= 3)) {
+        var tag = clean(resource.tag || "", 36);
+        if (/[\/?#@=]|%[a-f0-9]{2}|[a-z0-9_-]{28,}/i.test(tag)) tag = "";
+        var identity = [tag, origin].filter(Boolean).join(" · ");
+        info.push({
+          type: "info",
+          label: "解析器设置",
+          value: active + " 项",
+          description: [identity].concat(tips).filter(Boolean).join("\n")
+        });
+      }
+    }
+    if (info.length) {
+      var title = rewrite ? "📦 模块信息" : build < 993 ? "📋 设置说明" :
+        server ? "📦 订阅概览" : "📦 规则集概览";
+      sections.splice(moduleGroups, 0, {
+        type: "group",
+        title: title,
+        items: info
+      });
+      panelVersion = 2;
+    }
+  }
+
+  function host(url) {
+    var match = /^https?:\/\/([a-z0-9._-]+)(?::\d+)?(?:[\/?#]|$)/i.exec(url);
+    return match && match[1].length <= 96 ? match[1] : "";
+  }
+
+  function clean(value, max) {
+    var text = String(value).replace(
+      /\\n|[\x00-\x1f\x7f\u0085\u2028\u2029\u202a-\u202e\u2066-\u2069]/g,
+      " ").trim();
+    if (
+      /(?:token|password|secret|authorization|api[-_]?key)\s*[:=]|tskey-|bearer\s/i
+      .test(text)) return "";
+    text = text.replace(/https?:\/\/[^\s\]）)]+/gi, function(url) {
+      return host(url);
+    });
+    var chars = Array.from(text);
+    return chars.length > max ? chars.slice(0, max - 1).join("") + "…" : text;
+  }
+  // 仅使用作者明确声明的页面。避免把订阅、下载地址和访问参数变成面板链接。
+  function pageLink(text) {
+    if (build < 992 || !text) return "";
+    var page = text.split(/[?#]/, 1)[0];
+    if (page.length > 256 || !
+      /^https?:\/\/(?:[a-z0-9-]+\.)+[a-z]{2,}(?::\d{1,5})?(?:\/[a-z0-9._~+\/-]*)?$/i
+      .test(page) ||
+      /\/(?:sub|subscribe|subscription|token|auth|private|secret|password)(?:\/|$)|\/[a-z0-9_-]{28,}|\/\.{1,2}(?:\/|$)|\.$/i
+      .test(page)) return "";
+    return page;
+  }
+
+  function sourceInfo(data) {
+    var rows = [];
+
+    function add(label, value, description) {
+      var item = {
+        type: "info",
+        label: label
+      };
+      if (value) item.value = value;
+      if (description) item.description = description;
+      rows.push(item);
+    }
+
+    function distribution(map, max) {
+      var parts = Array.from(map).sort((a, b) => b[1] - a[1]);
+      return parts.slice(0, max).map(pair => pair[0] + " " + pair[1]).join(
+          " · ") +
+        (parts.length > max ? " 等" : "");
+    }
+    if (data.header) {
+      var meta = Object.create(null);
+      for (var line of data.header.split(/\r?\n/)) {
+        var field =
+          /^\s*(?:#!?|;|\/\/)\s*@?([\w\u3400-\u9fff-]+)\s*[:：=]\s*(.+)$/.exec(
+            line);
+        if (!field) continue;
+        var key = field[1].toLowerCase(),
+          raw = field[2].trim();
+        if (/^(?:homepage|homepage-url|repo|repository|主页|项目主页)$/.test(key)) {
+          meta.page ||= pageLink(raw);
+          continue;
+        }
+        if (/^(?:author|作者)$/.test(key)) {
+          var profile = /\[(https?:\/\/[^\]]+)\]/i.exec(raw);
+          if (profile) {
+            meta.profile = pageLink(profile[1]);
+            raw = raw.replace(profile[0], "");
+          }
+        }
+        if (/(?:\w+:\/\/|[\w-]{28,}|%[0-9a-f]{2}|[?&][^ ]+=|[\w.-]+:[^ ]+@)/i
+          .test(raw)) continue;
+        var value = clean(raw, 80);
+        if (/^(?:name|title|名称|规则名称)$/.test(key)) meta.name ||= value;
+        if (/^(?:author|作者)$/.test(key)) meta.author ||= value;
+        if (/^(?:version|版本)$/.test(key)) meta.version ||= value;
+        if (
+          /^(?:date|updated?|updated[_-]?at|last[_-]?update[dr]?|更新时间|更新日期|更新)$/
+          .test(key)) meta.date ||= value;
+        if (/^(?:desc|description|说明|简介)$/.test(key)) meta.desc ||= value;
+      }
+      if (meta.name || meta.desc) add(meta.name ? "名称" : "说明", meta.name, meta
+        .desc !== meta.name && meta.desc);
+      if (meta.author) add("作者", meta.author, meta.profile);
+      if (meta.version) add("版本", meta.version);
+      if (meta.date) add("更新", meta.date);
+      if (meta.page && meta.page !== meta.profile) add("主页", "", meta.page);
+    }
+    if (!data.total && !data.hints.size) return rows;
+    var notes = [];
+    if (data.total) notes.push(distribution(data.counts, 7));
+    if (data.limited) notes.push("仅统计前 " + data.limited + " 行可识别的条目。");
+    else if (data.partial) notes.push("仅列出可识别的原文条目。");
+    if (data.hints.size) notes.push((server ? "需单独处理 " : "含特殊规则 ") + Array
+      .from(data.hints).join("、"));
+    if (data.info) notes.push("其中 " + data.info + " 条名称含订阅信息。");
+    if (data.total) add(server ? "原始节点" : "原始规则", (data.partial ? "已识别 " :
+      "") + data.total + " 条",
+      [data.format].concat(notes).join("\n"));
+    else if (notes.length) add("原文概览", "", notes.join("\n"));
+    if (server) {
+      if (data.regions.size) add("名称中的地区", "", distribution(data.regions, 6));
+      var flow = data.flow;
+      if (flow.remaining || flow.expiry) add("节点标注", "",
+        [flow.remaining && "剩余 " + flow.remaining, flow.expiry && "到期 " +
+          flow.expiry
+        ].filter(Boolean).join(" · "));
+      if (allItems.UA) {
+        var opt = allItems.UA.options.find(o => o.value === (values.UA ||
+        ""));
+        var ua = opt ? opt.label : values.UA === "UA=0" ? "仅 Quantumult X" :
+          "自定义";
+        add("UA 设置", ua, data.info === data.total && data.total ?
+          "原文仅识别到信息类名称，可核对订阅或尝试切换 UA。" : "");
+      }
+    } else if (data.policies.size) {
+      var policy = distribution(data.policies, 5) + (data.many ? " …" : "");
+      if (values.policy) {
+        var same = !data.many && data.policies.size === 1 && !data.policies
+          .has("自定义") &&
+          data.policies.has(values.policy.trim());
+        policy += same ? "\n统一策略与原策略一致。" : "\n已设置统一策略，将覆盖原策略。";
+      }
+      if (values.pset) policy += "\n另有策略映射，按匹配结果调整。";
+      add("原始策略", "", policy);
+    }
+    // 原文里能复现的关键词筛选才预估。正则作用于转换后的整行，面板不执行正则或脚本。
+    var include = values.in || [],
+      exclude = values.out || [];
+    var combined = include.concat(exclude);
+    if (!combined.length && !values.regex && !values.regout) return rows;
+    var exact = data.total && data.preview && !data.partial && !data.hints
+      .size &&
+      !values.regex && !values.regout && !values.relay && !values.replace &&
+      !
+      /(?:^|&)\s*(?:sfilter|srename|regex|regout|profile|dst|delreg|replace)\s*=[^&]/
+      .test(hash) &&
+      !unknown.some(p => /^\s*(?:in|out)=/.test(p)) && combined.length <=
+      32 &&
+      combined.every(s => s.length <= 128 && !/\$(?:type|emoji|tag|index)/
+        .test(s));
+    if (!server && exact) {
+      var other =
+        "domain,domain-suffix,domain-keyword,domain-wildcard,host,host-suffix,host-keyword,host-wildcard,ip-cidr6,ip6-cidr,geoip,ip-asn,no-resolve,Shawn,DIRECT," +
+        Array.from(data.policies.keys()).join(",") + "," + (values.policy ||
+          "");
+      if (data.many || data.policies.has("自定义") || combined.some(t =>
+          /[,\s+*?]/.test(t) || other.toUpperCase().includes(t.toUpperCase())
+          )) exact = false;
+    }
+    if (!exact) {
+      add("筛选说明", "", "当前条件需结合转换结果，未估算保留数量。");
+      return rows;
+    }
+
+    function keywords(list) {
+      if (!server) return s => list.some(word => s.includes(word));
+      var groups = list.map(s => s.toUpperCase().replace(/\\\./g, "\0").split(
+        ".").map(w => w.replace(/\0/g, ".")));
+      return s => groups.some(g => g.every(word => s.includes(word)));
+    }
+    var keep = keywords(include),
+      drop = keywords(exclude),
+      filtered = 0;
+    for (var raw of data.preview) {
+      var match = server ? raw.toUpperCase() : raw;
+      if ((include.length && !keep(match)) || (exclude.length && drop(match)))
+        filtered++;
+    }
+    add(server ? "预计保留" : "预计启用", (data.total - filtered) + " 条",
+      "按上次原文和已保存的关键词筛除 " + filtered + " 条。保存并重新打开后更新。");
+    return rows;
+  }
+
+  function moduleInfo(content) {
+    var meta = Object.create(null),
+      links = Object.create(null);
+    var header = content.slice(0, 16384).replace(/^\uFEFF/, "");
+    if (build >= 992 && content.length > 16384 && content[16384] !== "\n") {
+      header = header.slice(0, Math.max(0, header.lastIndexOf("\n")));
+    }
+    var stash = /^(?:arguments-version|http):/m.test(header) &&
+      /^(?:arguments-version:|[ \t]+(?:url-rewrite|body-rewrite|script):)/m
+      .test(header);
     for (var line of header.split(/\r?\n/)) {
       var pair =
-        /^[ \t]*#!(name|author|version|desc|description)[ \t]*=[ \t]*(.+)$/i
+        /^[ \t]*(?:#!|#|;|\/\/)[ \t]*@?([\w-]+)[ \t]*(?:=|:|：|\s)[ \t]*(.+)$/i
         .exec(line);
-      if (!pair && stash) pair =
-        /^(name|author|version|desc|description):[ \t]*(.+)$/i.exec(line);
+      if (!pair && stash) pair = /^([\w-]+):[ \t]*(.+)$/.exec(line);
       if (!pair) {
         if (!stash && !/^\s*(?:[#;]|\/\/|$)/.test(line)) break;
         continue;
       }
       var key = pair[1].toLowerCase();
-      var text = pair[2].trim().replace(/^(["'])(.*)\1$/, "$2")
-        .replace(
-          /\\n|[\x00-\x1f\x7f\u0085\u2028\u2029\u202a-\u202e\u2066-\u2069]/g,
-          " ").trim();
+      if (!
+        /^(name|author|version|desc|description|date|updated|category|homepage|support|requirement)$/
+        .test(key)) continue;
+      var text = pair[2].trim().replace(/^(["'])(.*)\1$/, "$2");
+      if (key === "homepage" || key === "support") {
+        if (!meta[key]) links[key] = pageLink(text);
+        text = host(text);
+      } else if (build >= 992 && key === "author" && !meta.author) {
+        var profile = /\[(https?:\/\/[^\]]+)\]/i.exec(text);
+        links.author = profile && pageLink(profile[1]);
+      }
+      if (key === "author") text = text.replace(/\[https?:\/\/[^\]]+\]/ig,
+      "");
+      text = clean(text, /^(desc|description)$/.test(key) ? 160 : 60);
       if (text && !/^[|>][-+]?$/.test(text) && !meta[key]) meta[key] = text;
     }
-    var info = [];
     var intro = meta.desc || meta.description;
     for (var [key, label] of [
         ["name", "名称"],
         ["author", "作者"],
         ["version", "版本"]
       ]) {
-      if (meta[key]) info.push({
+      if (!meta[key]) continue;
+      var entry = {
         type: "info",
         label: label,
         value: meta[key]
-      });
+      };
+      if (key === "author" && links.author) entry.description = links.author;
+      info.push(entry);
     }
     if (intro && intro !== meta.name) {
-      var summary = Array.from(intro);
       if (!info.length) info.push({
         type: "info",
         label: "说明"
       });
-      info[0].description = summary.length > 160 ? summary.slice(0, 159).join(
-        "") + "…" : intro;
+      info[0].description = [intro, info[0].description].filter(Boolean).join(
+        "\n");
     }
-    if (info.length) {
-      var afterSettings = sections.length && sections[0].items[0].key
-        .startsWith("arg.") ? 1 : 0;
-      sections.splice(afterSettings, 0, {
-        type: "group",
-        title: "📦 模块信息",
-        items: info
+    var updated = meta.updated || meta.date;
+    if (updated) info.push({
+      type: "info",
+      label: "更新",
+      value: updated
+    });
+    var notes = [];
+    if (meta.category) notes.push("分类 " + meta.category);
+    if (meta.requirement) notes.push("来源要求 " + meta.requirement);
+    for (var [field, title] of [
+        ["homepage", "主页"],
+        ["support", "支持"]
+      ]) {
+      if (links[field]) {
+        if ((meta.author && links[field] === links.author) || (field ===
+            "support" && links.support === links.homepage)) continue;
+        info.push({
+          type: "info",
+          label: title,
+          description: links[field]
+        });
+      } else if (meta[field] && !(field === "support" && meta.support === meta
+          .homepage)) {
+        notes.push(title + " " + meta[field]);
+      }
+    }
+    var relative = !!allItems["script-base"];
+    if (!info.length && !notes.length && !controls && !relative && !schema
+      .bindings &&
+      !/\b(?:echo-response|RULE-SET)\b/i.test(header)) return;
+
+    // 统计作者原文，不运行转换器、不读取脚本。大文件只扫描完整的前段行。
+    var limit = 65536,
+      partial = content.length > limit;
+    var sample = partial ? content.slice(0, Math.max(0, content.lastIndexOf(
+      "\n", limit))) : content;
+    var urls = 0,
+      scripts = 0,
+      filters = 0,
+      mitm = 0,
+      disabled = 0,
+      transparent = 0,
+      rulesets = 0;
+    var bodies = false,
+      rejects = false,
+      echo = false,
+      section = "",
+      yaml = "",
+      block = false;
+    var domains = [],
+      seen = Object.create(null);
+    var format = stash ? "Stash" : "";
+    var source = schema.bindings?.[0]?.binding.source;
+    if (source) format = {
+      qx: "Quantumult X",
+      surge: "Surge",
+      loon: "Loon",
+      stash: "Stash"
+    } [source];
+    if (!format && /\.(lpx|plugin)(?:[?#]|$)/i.test(resource.link)) format =
+      "Loon";
+    if (!format && /\.sgmodule(?:[?#]|$)/i.test(resource.link)) format =
+      "Surge";
+    for (var raw of sample.split("\n")) {
+      var row = raw.trim();
+      // 常见原生拦截及跳转行无需再检查插件段落、脚本和主机名语法。
+      var simple = !block && row[0] === "^" &&
+        /^\S+\s+url\s+(reject(?:-[\w-]+)?|30[27])(?:\s|$)/i.exec(row);
+      if (simple) {
+        urls++;
+        if (simple[1].length > 3) rejects = true;
+        continue;
+      }
+      if (!row || /^(#|;|\/\/)/.test(row)) continue;
+      if (block || row.startsWith("/*")) {
+        block = !row.includes("*/");
+        continue;
+      }
+      if (row[0] === "[") {
+        section = row.toLowerCase();
+        continue;
+      }
+      if (section === "[argument]") continue;
+      if (stash) {
+        var prop = /^(\s*)([\w-]+):/.exec(raw);
+        if (prop && (!prop[1] || /^(url-rewrite|body-rewrite|mitm|script)$/
+            .test(prop[2]))) yaml = prop[2];
+        if (yaml === "script-providers" && prop?.[2] === "url") recordDomain(
+          row);
+        if (!/^-\s/.test(row)) continue;
+        if (yaml === "mitm") {
+          mitm++;
+          continue;
+        }
+        if (yaml === "script") {
+          scripts++;
+          continue;
+        }
+        if (yaml !== "url-rewrite" && yaml !== "body-rewrite") continue;
+      }
+      row = row.replace(/^\{#.*?#\}\s*/, "");
+      if (/^hostname\s*=/i.test(row)) {
+        mitm += row.slice(row.indexOf("=") + 1).replace(/%[a-z]+%/ig, "")
+          .split(",").filter(function(v) {
+            return v.trim();
+          }).length;
+        continue;
+      }
+      if (/^rule-set\s*,/i.test(row)) {
+        rulesets++;
+        continue;
+      }
+      if (
+        /^(?:domain|host|ip(?:6)?|geoip|user-agent|process-name|and|or|not|final|match)(?:-[\w-]+)?\s*,/i
+        .test(row)) {
+        filters++;
+        continue;
+      }
+      if (/\s-url\s/i.test(row) || /\benabled?\s*=\s*false\b/i.test(row))
+        disabled++;
+      var script =
+        /(?:\bscript-path\s*=|\bthen\s+script\(|\s+script-(?:request|response|echo)-\S+\s+)/i
+        .exec(row);
+      if (script) {
+        scripts++;
+        recordDomain(row.slice(script.index));
+      } else if (stash ||
+        /^(?:request|response)\s+if\s+|\s(?:-?url|url-and-header)\s|\s(?:30[27]|reject(?:-[\w-]+)?|header)$/i
+        .test(row) ||
+        /^\[(?:url rewrite|rewrite|body rewrite|map local)\]$/.test(section)
+        ) {
+        urls++;
+        if (/^\S+\s+\S+\s+header(?:\s+(?:#|;|\/\/).*)?$/i.test(row))
+          transparent++;
+      } else continue;
+      if (!format && /^(?:request|response)\s+if\s+/i.test(row)) format =
+        "Loon";
+      if (/\breject(?:\b|_)/i.test(row)) rejects = true;
+      if (section === "[body rewrite]" || yaml === "body-rewrite" ||
+        /(?:-body\b|\bjson\.|requires[-_]body\s*=\s*true)/i.test(row))
+        bodies = true;
+      // 完整写法的第一个 echo-response 后面是响应头，第二个后面才是正文位置。
+      var echoRef =
+        /\surl(?:-and-header)?\s+echo-response\s+(?:\S.*?\s+echo-response(?:\s+|$))?(.*)$/i
+        .exec(row);
+      if (echoRef) {
+        var bodyRef = echoRef[1].trim().replace(/^(['"])(.*)\1$/, "$2");
+        if (bodyRef && !/^(?:[a-z][a-z0-9+.-]*:|\/\/|[<{\[])/i.test(bodyRef))
+          echo = true;
+      }
+    }
+
+    function recordDomain(text) {
+      var url = /https?:\/\/[^\s"',)]+/i.exec(text),
+        domain = url && host(url[0]);
+      if (domain && !seen[domain] && domains.length < 3) {
+        seen[domain] = true;
+        domains.push(domain);
+      }
+    }
+    var stats = [];
+    if (urls) stats.push("重写 " + urls);
+    if (scripts) stats.push("脚本 " + scripts);
+    if (mitm) stats.push("MITM 主机 " + mitm);
+    if (filters) stats.push("分流 " + filters);
+    if (disabled) stats.push("原文禁用 " + disabled);
+    if (stats.length) notes.unshift(stats.join(" · "));
+    var features = [rejects && "请求拦截", bodies && "正文处理", moduleCount &&
+      moduleCount + " 项模块参数"
+    ].filter(Boolean);
+    if (features.length) notes.push(features.join(" · "));
+    if (domains.length) notes.push("脚本来源 " + domains.join("、"));
+    if (transparent) notes.push(transparent + " 条透明 URL 改写无法等价转换，已略过。");
+    if (echo) notes.push("请确认 echo-response 引用的本地响应文件已就位。");
+    if (rulesets) notes.push("含 " + rulesets + " 条规则集引用，请核对是否已单独添加。");
+    if (relative && !values["script-base"]) notes.push(
+      "相对脚本地址可能受重定向影响。保存后可刷新资源或指定脚本目录。");
+    if (partial) notes.push("仅统计原文前段，不代表导入数量。");
+    if (notes.length && (partial || urls !== 1 || moduleCount || scripts ||
+        mitm || filters || transparent || echo || rulesets || relative || (
+          meta.homepage && !links.homepage) || meta.category || meta
+        .requirement || (meta.support && !links.support))) {
+      info.push({
+        type: "info",
+        label: partial ? "原文概览（节选）" : "原文概览",
+        value: format || "重写资源",
+        description: notes.join("\n")
       });
-      panelVersion = 2;
     }
   }
 
@@ -1207,20 +2565,33 @@
 
 // uiToHash：按字段语法写入 fragment，透传未识别参数。
 $parser.uiToHash = function(values) {
-  var schema = $parser.hashSchema();
+  var schema = $parser.hashSchema("save");
   var allItems = Object.create(null);
-  schema.sections.forEach(function(g) {
+  (schema.fullSections || schema.sections).forEach(function(g) {
     g.items.forEach(function(it) {
       allItems[it.key] = it;
     });
   });
 
   var parts = [];
-  var decodedTextKeys = ["checkurl", "regex", "regout", "policy", "relay",
-    "user-agent"
+  var decodedTextKeys = ["script-base", "checkurl", "regex", "regout",
+    "policy", "relay", "user-agent"
   ];
 
-  Object.keys(values).forEach(function(k) {
+  // 面板可能按应用重排。保存时按声明顺序写回模块参数，其他字段保持原位。
+  var keys = Object.keys(values);
+  if (schema.moduleGroupCount > 1) {
+    var declared = schema.bindings.filter(function(it) {
+      return allItems[it.key] && Object.prototype.hasOwnProperty.call(
+        values, it.key);
+    });
+    var pos = 0;
+    keys = keys.map(function(key) {
+      return key.startsWith("arg.") && allItems[key] ? declared[pos++]
+        .key : key;
+    });
+  }
+  keys.forEach(function(k) {
     if (k === "__unknown") return;
     var v = values[k];
     if (v == null) return;
@@ -1233,8 +2604,11 @@
     var serialized;
 
     if (meta && k.startsWith("arg.")) {
-      if (v !== meta.value) parts.push(k + "=" + encodeURIComponent(
-        String(v)));
+      if (v !== meta.value) {
+        if (meta.type === "switch" && typeof v === "boolean") v = v ? meta
+          .onValue : meta.offValue;
+        parts.push(k + "=" + encodeURIComponent(String(v)));
+      }
       return;
     }
     if (meta && meta.type === "switch") {
@@ -1251,6 +2625,9 @@
         serialized);
     }
 
+    // cert= 兼容原有证书参数的逐值回写，显式关闭仍保留 0 或 -1。
+    if (meta && (serialized === "" && k !== "cert" || k === "hide" &&
+        serialized === "1")) return;
     // 复合字段按原语法处理，保留 + 和 @ 等分隔符。
     parts.push(k + "=" + serialized.replace(/&/g, "%26"));
   });
@@ -1282,7 +2659,7 @@
 const responseHeaders = version >= 991 && $resource.headers || {}
 const responseURL = version >= 991 && typeof $resource.url == "string" ?
   $resource.url : ""
-let subinfo = $resource.info || responseHeaders["subscription-userinfo"]
+let subinfo = $resource.info
 var invalidParameter = false
 
 function DecodeParameter(value) {
@@ -1305,7 +2682,7 @@
 
 
 // 文件路径的 hash 从 build 951 起可用；旧式本地首行参数必须以 #key= 开头，不能读取说明块中的 #。
-var firstResourceLine = content0.split("\n")[0].trim();
+var firstResourceLine = /^[^\n]*/.exec(content0)[0].trim();
 const remoteResource = /^https?:\/\//i.test(link0)
 var useLinkParameters = remoteResource || (version >= 951 && link0.includes(
   "#"))
@@ -1454,6 +2831,9 @@
 var Ppsha256 = version >= 646 ? resourceParams.get("psha") ?? "" : ""
 var typeQ = $resource.type ? String($resource.type).toLowerCase() :
   "unsupported"
+const forceLoonRewrite = typeQ == "rewrite" && typeU == "loon"
+if (forceLoonRewrite) typeU = "module"
+var moduleBase, loonBody
 var PRelay = DecodeParameter(resourceParams.get("relay") ?? "")
 var PUOT = version >= 665 ? resourceParams.get("uot") ?? "" : ""
 var PcheckU = DecodeParameter(resourceParams.get("checkurl") ?? "")
@@ -2090,6 +3470,8 @@
 var flag = 1
 var resourceError = ""
 var moduleIssues = null
+var disabledWithoutOutput = 0
+const preserveDisabled = version >= 991 && typeQ == "rewrite"
 var rocketSubscription = nodeTarget && /^shadowrocket:\/\/add\/sub:\/\//i.test(
   content0.trim())
 var rocketLink = rocketSubscription &&
@@ -2146,7 +3528,11 @@
 // 在格式识别前展开模块声明。面板与主流程共享声明，正文按来源单次替换，不执行模板代码。
 function ApplyModuleArguments(text) {
   var schema = $parser.hashSchema()
-  if (schema.version !== 2) return text
+  var stash = /^http:[ \t]*(?:#.*)?\r?$/m.test(text) &&
+    /^[ \t]+(?:url-rewrite|body-rewrite|script):/m.test(text) ||
+    /^http:[ \t]*\{[^\r\n]*\b(?:url-rewrite|body-rewrite|script)\s*:/m.test(
+      text)
+  if (schema.version !== 2 && !stash) return text
   moduleIssues = RuleFailureLog()
   // 参数名区分大小写，原始文本不参与节点改名宏（$type、$index 等）的预处理。
   var overrides = new Map()
@@ -2164,55 +3550,41 @@
     }
   }
   var args = Object.create(null)
-  for (var item of schema.sections[0].items) {
+  for (var item of schema.bindings || []) {
     var {
       name,
       source,
-      spec
+      numeric,
+      validate
     } = item.binding
     var raw = overrides.get(name)
-    var value = String(item.value)
+    var value = String(item.value),
+      error = ""
     if (raw !== undefined) {
       try {
         value = decodeURIComponent(raw)
       } catch (err) {
-        throw new Error(item.label + " 的参数编码无效")
+        error = item.label + " 的参数编码无效"
       }
     }
-    if (/[\x00-\x1f\x7f\u0085\u2028\u2029]/.test(value)) throw new Error(item
-      .label + " 只能填写单行内容")
-    if (item.type == "switch") {
-      if (!/^(true|false|1|0)$/i.test(value)) throw new Error(item.label +
-        " 需要开关值")
-      value = /^(true|1)$/i.test(value) ? "true" : "false"
-    }
-    if (item.type == "select" && !item.options.some(option => option.value ===
-        value)) {
-      throw new Error("请重新选择「" + item.label + "」")
-    }
-    var numeric = /^(number|integer)$/i.test(spec["value-type"])
-    if (numeric && value && (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(
-          value) || !Number.isFinite(+value) ||
-        spec["value-type"] == "integer" && !Number.isSafeInteger(+value)))
-    throw new Error(item.label + " 的数字无效")
-    if (source == "stash") {
-      var size = numeric ? Number(value) : Array.from(value).length
-      if (spec.required == "true" && !value.trim()) throw new Error("请填写「" +
-        item.label + "」")
-      if (value && (size < Number(spec[numeric ? "minimum" : "min-length"]) ||
-          size > Number(spec[numeric ? "maximum" : "max-length"])))
-      throw new Error(item.label + " 超出允许范围")
+    error = error || validate(value)
+    if (error && source != "stash") {
+      if (item.binding.hidden) value = String(item.value)
+      else throw new Error(error)
     }
+    if (item.type == "switch") value = /^(true|1|yes|on)$/i.test(value) ?
+      "true" : "false"
     args[name] = {
       source,
       value,
       numeric,
-      toggle: item.type == "switch"
+      toggle: item.type == "switch",
+      error,
+      explicit: raw !== undefined
     }
   }
 
-  if (schema.sections[0].items[0].binding.source == "stash")
-  return StashModuleRewrites(text, args)
+  if (stash) return StashModuleRewrites(text, args)
   var section = ""
   var expanded = text.split("\n").map(line => {
     var row = line.trim()
@@ -2228,9 +3600,10 @@
     }
     if (!row.includes("{{{")) return row === line.trim() ? line : row
     var disabled = false,
-      missing = false
-    var replaced = row.replace(/\{\{\{([^{}\r\n]+)\}\}\}/g, (token,
-    key) => {
+      missing = false,
+      emptyMatch = false
+    var replaced = row.replace(/\{\{\{([^{}\r\n]+)\}\}\}/g, (token, key,
+      offset) => {
       var arg = args[key]
       if (!arg || arg.source == "loon") {
         missing = true;
@@ -2240,23 +3613,46 @@
         if (arg.value == "false") disabled = true
         return ""
       }
+      // 不允许把缺失的匹配值展开为更宽的拦截；空的行首注释开关可以照常移除。
+      if (!arg.value) {
+        var prefix = RuleNoteBody(row.slice(0, offset)).trimStart()
+        if (prefix && !/\s/.test(prefix) ||
+          /(?:^|,)\s*pattern\s*=\s*[^,]*$/i.test(prefix) ||
+          !prefix && !/^\^/.test(row.slice(offset + token.length)
+            .trimStart())) emptyMatch = true
+      }
       return arg.value
     }).trim()
+    if (emptyMatch && !disabled) {
+      moduleIssues.push({
+        rule: line,
+        reason: "请填写匹配条件中的空参数",
+        compatibility: true
+      })
+      return ""
+    }
     if (missing) {
       moduleIssues.push({
         rule: line,
-        reason: "引用了未声明的模块参数"
+        reason: "引用了未声明的模块参数",
+        compatibility: true
       })
       return ""
     }
     if (!disabled) return replaced
     // 官方示例用行首开关控制整条规则。关闭后保留原生禁用行，使全部关闭仍可保存。
-    return RuleNoteMap(replaced, body => /^\S+\s+url\s+/i.test(body) ?
-      body.replace(/\s+url\s+/i, " -url ") : "")
+    if (emptyMatch) {
+      disabledWithoutOutput++;
+      return ""
+    }
+    var off = DisabledRewrite(replaced)
+    if (!off) disabledWithoutOutput++
+    return off
   }).join("\n")
-  if (moduleIssues.length && expanded.split("\n").every(row => IsRuleMetadata(
-      row) || /^\[.*\]$/.test(row.trim()))) {
-    throw new Error("引用了未声明的模块参数")
+  if ((moduleIssues.length || disabledWithoutOutput) && expanded.split("\n")
+    .every(row => IsRuleMetadata(row) || /^\[.*\]$/.test(row.trim()))) {
+    throw new Error(moduleIssues.groups[0]?.reason ||
+      "已全部关闭，无法保留带条件的禁用规则。请至少开启一条重写。")
   }
   return expanded
 }
@@ -2265,22 +3661,25 @@
 function LoonArgumentRow(row, args) {
   if (!row.includes("${")) return row
   var disabled = false
-  row = row.replace(
-    /^((?:request|response)\s+if\s+)\$\{([\w.-]+)\}(?:\s*==\s*(true|false))?\s*&&\s*/i,
-    (all, prefix, key, expected) => {
-      var arg = args[key]
-      if (arg?.source != "loon" || !arg.toggle) return all
-      disabled = arg.value !== (expected || "true").toLowerCase()
-      return prefix
-    })
-  row = row.replace(
-    /^((?:request|response)\s+if\s+\$\{url\}\s*~=\s*\/(?:\\.|[^/\\])+\/i?)\s*&&\s*\$\{([\w.-]+)\}(?:\s*==\s*(true|false))?(?=\s+then\s)/i,
-    (all, prefix, key, expected) => {
-      var arg = args[key]
-      if (arg?.source != "loon" || !arg.toggle) return all
-      disabled ||= arg.value !== (expected || "true").toLowerCase()
-      return prefix
-    })
+  // 只剥离简单的 && 开关，保留 URL、请求头、或条件和未声明变量。
+  var before
+  do {
+    before = row
+    row = row.replace(
+      /^((?:request|response)\s+if\s+)(!)?\$\{([\w.-]+)\}(?:\s*==\s*(true|false))?\s*&&\s*/i,
+      gate)
+    row = row.replace(
+      /^((?:request|response)\s+if\s+\$\{url\}\s*~=\s*\/(?:\\.|[^/\\])+\/i?)\s*&&\s*(!)?\$\{([\w.-]+)\}(?:\s*==\s*(true|false))?(?=\s+(?:then\s|&&))/i,
+      gate)
+  } while (row.length < before.length && !row.includes("||"))
+
+  function gate(all, prefix, negate, key, expected) {
+    var arg = args[key]
+    if (arg?.source != "loon" || !arg.toggle || row.includes("||")) return all
+    if ((arg.value === (expected || "true").toLowerCase()) === !!negate)
+      disabled = true
+    return prefix
+  }
   // 不触碰匹配表达式中的 url、请求头等运行时变量。
   var then = /\s+then\s+/i.exec(row)
   if (!then && !/^http-(?:request|response)\b/i.test(row)) return row
@@ -2299,21 +3698,51 @@
   try {
     return LoonRewrite2QX(row, "modern").replace(" url ", " -url ")
   } catch (err) {
+    disabledWithoutOutput++;
     return ""
   }
 }
 
 // 先解析 YAML，再替换标量，参数里的冒号、#、逗号不会生成额外字段。
 function StashModuleRewrites(text, args) {
-  var config = new YAML().parse(text)
+  var config
+  try {
+    config = new YAML().parse(text)
+  } catch (err) {
+    // 无关段落损坏时单独读取 http 和它依赖的脚本提供者。
+    var blocks = text.split(/^(?=[^ \t\r\n#])/m).filter(block =>
+      /^(?:http|script-providers):/.test(block))
+    config = new YAML().parse(blocks.join("\n"))
+  }
   var http = config?.http
   if (!http || typeof http != "object") return text
 
-  function expand(s) {
-    return s.replace(/(\$?)\$\{args\.([\w-]+)\}/g, (token, escape, key) => {
-      if (escape) return token.slice(1)
-      if (!args[key]) throw new Error("未声明模块参数「" + key + "」")
-      return args[key].value
+  function expand(s, match = false) {
+    return s.replace(/(\$?)\$\{args\.([\w.-]+)\}/g, (token, escape, key,
+      offset) => {
+        if (escape) return token.slice(1)
+        var arg = args[key]
+        if (!arg) throw new Error("未声明模块参数「" + key + "」")
+        if (arg.error) {
+          var failure = new Error(arg.error)
+          failure.explicit = arg.explicit
+          throw failure
+        }
+        if (!arg.value && (match === true || match === "rule" && !/\s/.test(s
+            .slice(0, offset).trimStart()))) {
+          throw new Error("请填写匹配条件中的「" + key + "」")
+        }
+        return arg.value
+      })
+  }
+
+  function skip(rule, err) {
+    // 修改已参与转换的参数时指出无效输入，来源中其它缺项只影响引用它的条目。
+    if (err.explicit && cachedRewrite) throw err
+    moduleIssues.push({
+      rule,
+      reason: err.message,
+      compatibility: true
     })
   }
   var rows = []
@@ -2321,7 +3750,12 @@
     if (!Array.isArray(http[key])) continue
     for (var rule of http[key]) {
       if (typeof rule != "string" || /[\r\n]/.test(rule)) continue
-      var row = expand(rule).trim()
+      try {
+        var row = expand(rule, "rule").trim()
+      } catch (err) {
+        skip(rule, err);
+        continue
+      }
       if (key == "body-rewrite") row = row.replace(
         /^(\S+)\s+(request|response)-jq\s+/, "$1 $2-body-json-jq ")
       rows.push(row)
@@ -2331,17 +3765,22 @@
   if (Array.isArray(http.script)) {
     for (var script of http.script) {
       if (!script || typeof script != "object") continue
-      var provider = config["script-providers"]?.[expand(String(script.name ??
-        ""))]
-      var url = ModuleScriptURL(expand(String(provider?.url ?? "")))
-      var pattern = expand(String(script.match ?? ""))
-      var phase = expand(String(script.type ?? ""))
-      var body = expand(String(script["require-body"] ?? "false"))
+      try {
+        var provider = config["script-providers"]?.[expand(String(script.name ??
+          ""), true)]
+        var url = ModuleScriptURL(expand(String(provider?.url ?? ""), true))
+        var pattern = expand(String(script.match ?? ""), true)
+        var phase = expand(String(script.type ?? "")).toLowerCase()
+        var body = expand(String(script["require-body"] ?? "false"))
+          .toLowerCase()
+      } catch (err) {
+        skip(String(script.match || script.name || ""), err);
+        continue
+      }
       if (!/^https?:\/\/[^\s<>"']+$/i.test(url) || !/^\S+$/.test(pattern) ||
         !/^(request|response)$/.test(phase) || !/^(true|false)$/.test(body) ||
-        Object.keys(script).some(key => !
-          /^(name|type|match|require-body|timeout|max-size|binary-mode)$/.test(
-            key))) {
+        Object.keys(script).some(key => !IgnoreScriptRuntimeOption(key) && !
+          /^(name|type|match|require-body)$/.test(key))) {
         moduleIssues.push({
           rule: pattern,
           reason: "Stash 脚本地址、匹配条件或运行参数无法完整转换"
@@ -2357,8 +3796,15 @@
     return text
   }
   if (Array.isArray(http.mitm)) {
-    var hosts = http.mitm.filter(host => typeof host == "string" && !/[\r\n]/
-      .test(host)).map(expand)
+    var hosts = []
+    for (var host of http.mitm) {
+      if (typeof host != "string" || /[\r\n]/.test(host)) continue
+      try {
+        hosts.push(expand(host, true))
+      } catch (err) {
+        skip(host, err)
+      }
+    }
     if (hosts.length) rows.push("hostname = " + hosts.join(", "))
   }
   return "[URL Rewrite]\n" + rows.join("\n")
@@ -2366,7 +3812,7 @@
 
 
 function Parser() {
-  if (nodeTarget && subinfo) {
+  if (nodeTarget && (subinfo || responseHeaders["subscription-userinfo"])) {
     headerFlow = SubFlow()
     if (Pinfo) nodeFlow = headerFlow
   }
@@ -2388,9 +3834,10 @@
       content0 = ToRaw(content0)
     }
     if (typeQ == "rewrite" &&
-      /(?:#!arg|\[\s*argument\s*\]|^arguments-version:)/im.test(content0)) {
+      /(?:#!arg|\[\s*argument\s*\]|^\uFEFF?(?:arguments-version|http):)/im.test(
+        content0)) {
       try {
-        content0 = ApplyModuleArguments(content0)
+        content0 = ApplyModuleArguments(content0.replace(/^\uFEFF/, ""))
       } catch (err) {
         return FailResource("模块参数无效。" + err.message)
       }
@@ -2865,6 +4312,11 @@
     ruleReport.duplicates = total.length - unique.length
     if (Pcdn) unique = CarryRuleChanges(unique, CDN(unique), ruleReport)
     ruleReport.warnings = RetainedRuleChanges(unique, ruleReport)
+    if (preserveDisabled && (disabledWithoutOutput || ruleReport
+      .noDisabledForm) &&
+      !unique.some(row => !/^hostname\s*=/i.test(RuleNoteBody(row)))) {
+      return FailResource("没有可保留的重写，带条件的规则无法直接禁用。请至少保留一条重写。")
+    }
     total = unique.join("\n")
   } else if (type0 == "Rule") {
     flag = 3
@@ -3238,16 +4690,28 @@
 
 // 响应头信息只读取数值和日期，缺失或无效字段不影响节点解析。
 function SubFlow() {
-  if (typeof subinfo != "string") return ""
-  var values = Object.create(null)
-  var info = subinfo.replace(/^\s*subscription-userinfo\s*:\s*/i, "")
-  for (var part of info.split(/[;,]/)) {
-    var field = /^\s*(upload|download|total|expire)\s*=\s*(.*?)\s*$/i.exec(part)
-    if (field) {
+  function fields(source) {
+    var data = Object.create(null)
+    if (typeof source != "string") return data
+    for (var part of source.replace(/^\s*subscription-userinfo\s*:\s*/i, "")
+        .split(/[;,]/)) {
+      var field = /^\s*(upload|download|total|expire)\s*=\s*(.*?)\s*$/i.exec(
+        part)
+      if (!field) continue
       var key = field[1].toLowerCase()
       var value = /^\d+$/.test(field[2]) ? Number(field[2]) : NaN
-      values[key] = Number.isSafeInteger(value) && (!(key in values) || values[
-        key] == value) ? value : NaN
+      data[key] = Number.isSafeInteger(value) && (!(key in data) || data[key] ==
+        value) ? value : NaN
+    }
+    return data
+  }
+  var values = fields(subinfo)
+  var fallback = fields(responseHeaders["subscription-userinfo"])
+  for (var key of ["upload", "download", "total", "expire"]) {
+    if (!Number.isFinite(values[key]) || key == "total" && values[key] === 0 ||
+      key == "expire" && !Number.isFinite(new Date(values[key] * 1000)
+      .getTime())) {
+      if (Number.isFinite(fallback[key])) values[key] = fallback[key]
     }
   }
   return FlowSummary(values.total, (values.upload === undefined ? 0 : values
@@ -3612,7 +5076,8 @@
   var subsn = subs.split("\n")
 
   function hasRewriteAction() {
-    if (moduleIssues && /[ \t]-url[ \t]/.test(subs)) return true
+    if ((moduleIssues || preserveDisabled) && /[ \t]-url[ \t]/i.test(subs))
+      return true
     if (typeQ == "rewrite" && (rewriteProfileSection.test(subs) ||
         subsn.some(row => /\bscript[-_]path\s*=/i.test(row) ||
           NativeRewriteSpacing(row) != row || /^["']?\^?https?/i.test(row
@@ -4796,6 +6261,14 @@
 }
 
 function IsLoonPlugin() {
+  if (forceLoonRewrite) return true
+  // 下载时的文件名在缓存重解析中不可见。只将明确的插件标记当作依据。
+  if (typeQ == "rewrite") {
+    if (loonBody === undefined) loonBody =
+      /^[ \t\uFEFF]*(?:\[\s*argument\s*\]|#!raw-url\s*=\s*https?:\/\/[^\s?#]+\.(?:lpx|plugin)(?:[?#]|\s|$)|(?:request|response)\s+if\s+.*\$\{url\}\s*~=)/im
+      .test($resource.content)
+    if (loonBody) return true
+  }
   if (/\.(?:lpx|plugin)(?:[?#]|$)/i.test(link0)) return true
   if (typeQ != "rewrite" || !remoteResource || /\.(?:sgmodule|snippet|module)$/i
     .test(link0.split(/[?#]/)[0])) return false
@@ -4832,11 +6305,40 @@
 }
 
 // 仅外部模块中明确写成 ./ 或 ../ 的脚本地址按远程路径补全。原生脚本及裸文件名仍走本地。
+function ModuleScriptBase() {
+  // 固定目录只读用户设置。仅在没有最终下载地址时参考同源的 raw-url。
+  var manual = resourceParams.get("script-base")
+  var safe =
+    /^(https?:\/\/(?:\[[a-f\d:]+\]|[a-z0-9._-]+)(?::\d+)?)(\/[^?#\\\s,<>"']*)?$/i
+  if (manual && typeQ == "rewrite") {
+    var dir
+    try {
+      dir = decodeURIComponent(manual).trim()
+    } catch (_) {}
+    if (!dir || !safe.test(dir) || /[\x00-\x1f\x7f]/.test(dir)) NodeInvalid(
+      "请检查 script-base，需填写完整的 HTTP(S) 目录地址")
+    return dir.endsWith("/") ? dir : dir + "/"
+  }
+  // 真实下载的最终位置优先，避免同名声明把可用的 CDN 地址改回跳转入口。
+  if (responseURL) return responseURL
+  var link = safe.exec(link0.split(/[?#]/)[0])
+  var lines = String($resource.content || "").slice(0, 16384).split(/\r?\n/)
+  for (var line of lines) {
+    if (!/^\s*(?:[#;]|\/\/|$)/.test(line)) break
+    var hint = /^\s*#!raw-url\s*=\s*(\S+)\s*$/i.exec(line)
+    var canonical = hint && safe.exec(hint[1])
+    if (link && canonical && canonical[2] && canonical[1].toLowerCase() == link[
+        1].toLowerCase()) return canonical[0]
+  }
+  return link0
+}
+
 function ModuleScriptURL(path) {
   if (!remoteResource || !(version >= 991) || !/^\.\.?\//.test(path) ||
     /[\s\x00-\x1f\x7f<>"\\]/.test(path)) return path
+  if (moduleBase === undefined) moduleBase = ModuleScriptBase()
   var base = /^(https?:\/\/[^/?#@\\\s]+)(\/[^?#\\\s]*)?(?:[?#]|$)/i.exec(
-    responseURL || link0)
+    moduleBase)
   if (!base || /[,<>"]/.test(base[0])) return path
   var parts = (base[2] || "/").split("/")
   parts.pop()
@@ -4865,7 +6367,7 @@
 
 function LoonScriptRewrite(phase, pattern, url, options) {
   var enabled = NodeBool(options.enable ?? options.enabled, true)
-  if (!enabled && !moduleIssues) return ""
+  if (!enabled && !moduleIssues && !preserveDisabled) return ""
   if (Object.keys(options).some(key => !IgnoreScriptRuntimeOption(key) &&
       !/^(?:enable|enabled|tag|img[-_]url|script-path|requires[-_]body|debug)$/
       .test(key)) || NodeBool(options.debug, false)) {
@@ -5080,7 +6582,7 @@
       /[\s\x00-\x1f\x7f<>"']/.test(path)) NodeInvalid(
       "Surge 脚本缺少可用的 URL 正则或脚本地址")
     var enabled = NodeBool(options.enabled ?? options.enable, true)
-    if (!enabled && !moduleIssues) return []
+    if (!enabled && !moduleIssues && !preserveDisabled) return []
     var body = NodeBool(options["requires-body"], false)
     var converted = RuleNoteJoin(note, pattern + " url script-" + phase + "-" +
       (body ? "body" : "header") + " " + path)
@@ -5172,6 +6674,14 @@
 }
 
 //Rewrite过滤，使用+连接多个关键词(逻辑"或"):in 为保留，out 为排除
+function DisabledRewrite(row) {
+  // 只转换原生 url 分隔符。url-and-header 无已确认的禁用语法，绝不能丢掉请求头条件。
+  return RuleNoteMap(row, body => {
+    var action = /^(\S+)[ \t]+-?url[ \t]+(\S+.*)$/i.exec(body)
+    return action ? action[1] + " -url " + action[2] : ""
+  })
+}
+
 function Rewrite_Filter(subs, Pin, Pout, report) {
   var Nlist = [];
   var noteK = ["//", "#", ";"];
@@ -5181,7 +6691,7 @@
   for (var i = 0; i < subs.length; i++) {
     var noteParts = RuleNoteSplit(subs[i].trim());
     subi = noteParts.body;
-    if (moduleIssues && /^\S+\s+-url\s+\S+/.test(subi)) {
+    if ((moduleIssues || preserveDisabled) && /^\S+\s+-url\s+\S+/.test(subi)) {
       Nlist.push(subs[i])
       continue
     }
@@ -5198,9 +6708,12 @@
         var inflag = Rcheck(subi, Pin);
         var outflag = Rcheck(subi, Pout);
         if (outflag == 1 || inflag == 0) {
-          dwrite.push(RuleNoteJoin(noteParts.note, /^[a-z][\w-]*\s*,/i.test(
-            subi) ? "-" + subi : subi.replace(" url ", " - ").replace(
-            " url-and-header ", " - "))); // 混合分流也需禁用，hide=0 不能恢复为有效规则
+          // 混合分流沿用独立禁用语法；带请求头条件的条目不能简化成短 reject。
+          var mixed = /^[a-z][\w-]*\s*,/i.test(subi)
+          if (preserveDisabled && !mixed) dwrite.push(DisabledRewrite(subs[i]))
+          else dwrite.push(RuleNoteJoin(noteParts.note, mixed ? "-" + subi :
+              subi.replace(" url ", " - ").replace(" url-and-header ", " - ")
+              ))
         } else if (outflag == 0 && inflag != 0) { //out 未命中 && in 未排除
           Nlist.push(RuleNoteJoin(noteParts.note, subi));
         } else if (outflag == 2 && inflag != 0) { //无 out 参数 && in 未排除
@@ -5211,11 +6724,32 @@
   }
 
   var beforeRegex = Nlist.length
-  Nlist = FilterRuleRegex(Nlist)
+  var filtered = FilterRuleRegex(Nlist)
+  if (preserveDisabled && (dwrite.length || filtered.length < beforeRegex) &&
+    !filtered.some(row => /\s-?url(?:-and-header)?\s/i.test(RuleNoteBody(row)))
+    ) {
+    // 正常筛选仍删除。仅在重写将被全部删空时，按原顺序保留可禁用的规则。
+    var disabled = subs.map(DisabledRewrite).filter(Boolean)
+    if (disabled.length) report.disabledFallback = disabled
+    else if (!filtered.length && subs.some(row => /\surl-and-header\s/i.test(
+        row))) report.noDisabledForm = true
+  }
+  Nlist = filtered
   report.filtered += dwrite.length + beforeRegex - Nlist.length
   var hostname = MergeRewriteHostnames(hostnameRows, report)
   if (hostname) Nlist.push(hostname)
-  return Phide == 1 ? Nlist : [...dwrite, ...Nlist]
+  if (report.disabledFallback) {
+    if (Phide != 1) Nlist = dwrite.filter(row => /^-[a-z][\w-]*\s*,/i.test(
+      RuleNoteBody(row))).concat(Nlist)
+    return report.disabledFallback.concat(Nlist)
+  }
+  if (Phide == 1) return Nlist
+  if (preserveDisabled) {
+    dwrite = dwrite.filter(Boolean)
+    report.filtered -= dwrite.filter(row => /^\S+\s+-url\s+/.test(RuleNoteBody(
+      row))).length
+  }
+  return [...dwrite, ...Nlist]
 }
 
 // 只回退到最后一个星号，不将外部通配符拼成多段贪婪正则。
@@ -8395,6 +9929,8 @@
     /(?:^|\s)(http-(?:request|response)-jq|(?:request|response)-body-json-(?:jq|del|replace))(?=\s|$)/i
     .exec(body)
   if (jq) return jq[1].toLowerCase()
+  if (/^\S+\s+-url\s+/.test(body)) return "禁用" + noticeSeparator +
+    RuleNoticeLabel(body.replace(/\s+-url\s+/, " url "))
   var rewrite =
     /\s(?:url(?:-and-header)?|-)\s+(302|307|reject(?:-200|-dict|-array|-img)?|echo-response|script-(?:echo-response|(?:request|response)-(?:header|body))|(?:request|response)-(?:body|header)|jsonjq-(?:request|response)-body)(?=\s|$)/i
     .exec(body)
@@ -8405,7 +9941,8 @@
 
 function NotifyRuleResult(kind, rows, report, emptyList) {
   var hostnameCount = 0
-  var kept = 0
+  var kept = 0,
+    disabled = kind == "重写" ? disabledWithoutOutput : 0
   var preview = []
   var nonEmptyRows = 0
   for (var i = 0; i < rows.length; i++) {
@@ -8419,14 +9956,15 @@
     if (/^hostname\s*=/.test(body)) {
       hostnameCount += body.slice(body.indexOf("=") + 1).split(",").filter(
         host => host.trim()).length
-    } else if (moduleIssues && /^\S+\s+-url\s+/.test(body)) {
-      report.filtered++
+    } else if ((moduleIssues || preserveDisabled) && /^\S+\s+-url\s+/.test(
+      body)) {
+      disabled++
     } else if (!/^-|^\S+\s+-\s+/.test(body)) {
       kept++
     }
   }
 
-  var hasOutput = kept > 0 || hostnameCount > 0
+  var hasOutput = kept > 0 || hostnameCount > 0 || disabled > 0
   var filteredOut = !hasOutput && (report.filtered > 0 || report
     .hostnameFiltered > 0)
   var hasResult = hasOutput || emptyList || filteredOut
@@ -8459,8 +9997,11 @@
       filteredOut))) return
 
   var skipInTitle = hasOutput && skipped > 0
-  var counts = ["保留 " + kept + " 条"]
-  if (report.filtered) counts.push("筛除 " + report.filtered + " 条")
+  var counts = [(disabled ? "启用 " : "保留 ") + kept + " 条"]
+  if (disabled) counts.push("禁用 " + disabled + " 条")
+  var removed = Math.max(0, report.filtered - (report.disabledFallback
+    ?.length || 0))
+  if (removed) counts.push("筛除 " + removed + " 条")
   if (skipped && !skipInTitle) counts.push("跳过 " + skipped + " 条")
   if (compatibleCount) counts.push("兼容跳过 " + compatibleCount + " 条")
   if (changed) counts.push("行为变化 " + changed + " 条")
@@ -8587,6 +10128,10 @@
       var cnti = originalRewrite.trim()
       var noteParts = RuleNoteSplit(cnti)
       cnti = NativeRewriteSpacing(RuleAlias(noteParts.body))
+      if (preserveDisabled && /^\S+\s+-url\s+/i.test(cnti)) {
+        cnti = cnti.replace(/^(\S+)\s+-url\s+(\S+)/i, (_, pattern, action) =>
+          pattern + " -url " + action.toLowerCase())
+      }
       if (!noteParts.note && /^\{#/.test(cnti)) {
         continue
       } // 未闭合说明不作为重写正文透传。
@@ -8613,7 +10158,8 @@
         continue
       }
       if (surgeProfile && !rewriteProfileSection.test(section)) continue
-      if (moduleIssues && /^\S+\s+-url\s+\S+/.test(cnti)) {
+      if ((moduleIssues || preserveDisabled) && /^\S+\s+-url\s+\S+/.test(
+        cnti)) {
         cnt0.push(RuleNoteJoin(noteParts.note, cnti))
         continue
       }
@@ -8695,6 +10241,7 @@
             rule: originalRewrite,
             reason: redirect.action == "header" ?
               "HEADER 无法等价转换为 Quantumult X 的请求重写" : "重定向正则包含无法表示的空白",
+            compatibility: version >= 991 && redirect.action == "header",
             critical: true
           })
         } else {
@@ -8849,25 +10396,30 @@
         !/cronexp\=|type\=cron/.test(cnti.replace(/ /g, ""))
         ) { //&& !RuleK.some(RuleCheck)
         if (!(/\;$/.test(cnti))) { // 某些特殊情形 let url = xxx;
-          // 原生/转换后的 echo-response 也排除内联 JSON、HTML、远程 URL 和空文件名，保留本地文件引用。
+          // build 291 起，Quantumult X 可自行下载和缓存 HTTP(S) 正文。保留原始响应头及地址。
           var echo = cnti.match(
             /\surl(?:-and-header)?\s+echo-response\s+\S[\s\S]*?\s+echo-response(?:\s+([\s\S]*))?$/i
             )
-          var echoBody = echo ? (echo[1] || "").trim().replace(
-            /^(['"])([\s\S]*)\1$/, "$2") : ""
-          if (echo && (!echoBody ||
-              /^(?:\{[\s\S]*\}|\[[\s\S]*\]|<[\s\S]*>)$|^(?:[a-z][a-z0-9+.-]*:|\/\/)/i
-              .test(echoBody))) {
-            var echoReason = !echoBody ? "echo-response 缺少本地正文文件名" :
-              /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(echoBody) ?
-              "echo-response 需要本机 Data 目录中的正文文件，不能直接引用 URL/URI" :
-              "echo-response 不接受内联正文，需要本机 Data 目录中的正文文件"
-            failures.push({
-              rule: originalRewrite,
-              reason: echoReason,
-              critical: !!echoBody
-            })
-            continue
+          if (echo) {
+            var echoBody = (echo[1] || "").trim().replace(/^(['"])([\s\S]*)\1$/,
+              "$2")
+            var echoReason = ""
+            if (!echoBody) echoReason = "echo-response 缺少正文文件名或 HTTP(S) 地址"
+            else if (/^(?!https?:\/\/)(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(
+                echoBody)) {
+              echoReason = "echo-response 的正文需要是本机 Data 目录中的文件或 HTTP(S) 地址"
+            } else if (/^(?:\{[\s\S]*\}|\[[\s\S]*\]|<[\s\S]*>)$/.test(
+              echoBody)) {
+              echoReason = "echo-response 不接受内联正文，请使用本机 Data 文件或 HTTP(S) 地址"
+            }
+            if (echoReason) {
+              failures.push({
+                rule: originalRewrite,
+                reason: echoReason,
+                critical: !!echoBody
+              })
+              continue
+            }
           }
           cnt0.push(RuleNoteJoin(noteParts.note, RewritePatternQuoteFix(
             cnti))) // 说明仅在正文通过检查后回附

```
</details>
