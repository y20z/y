生成时间：2026-12-24 13:00:16（北京时间 UTC+8）

## 统计

目录 24 · 资源 963 · 插件 202 · 脚本 542 · 其他 219
新增 0 · 更新 2 · 删除 0 · 无变化 961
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
-☑️ 资源解析器 ©𝐒𝐡𝐚𝐰𝐧  ⟦2026-12-24 08:16⟧
+☑️ 资源解析器 ©𝐒𝐡𝐚𝐰𝐧  ⟦2026-12-24 10:27⟧
 ----------------------------------------------------------
 🛠 发现 𝐁𝐔𝐆 请反馈: https://t.me/ShawnKOP_Parser_Bot
 ⛳️ 关注 🆃🅶 相关频道: https://t.me/QuanX_API
@@ -830,7 +830,7 @@
   return sni || host
 }
 
-function VLESSWebSocketTLS(sni, host, verification, override, source) {
+function ShareWebSocketTLS(sni, host, verification, override, source, protocol) {
   sni = TLSHostValue(sni)
   host = TLSHostValue(host)
   if (!sni || !host || sni.toLowerCase() == host.toLowerCase()) return {host: sni || host, verification}
@@ -843,7 +843,7 @@
         sni.includes(".") && NodeHostname(sni)) {
       verification = TLSCertDomainValue(sni) || verification
     }
-    source.tlsAdjustment ??= {protocol: "vless",
+    source.tlsAdjustment ??= {protocol,
       reason: "已按来源 WebSocket Host 导入，Quantumult X 同时用该域名发起 TLS 握手"}
   }
   return {host, verification}
@@ -2131,7 +2131,7 @@
     var RewriteK = [" url 302", " url 307", " url reject", " url script", " url req", " url res", " url echo", " url-and-header 302", " url-and-header 307", " url-and-header reject", " url-and-header script", " url-and-header req", " url-and-header res", " url-and-header echo", " url jsonjq", " url-and-header jsonjq"] // quantumult X 类型 rewrite
     var JsonJQK = [" response-body-json-jq ", " request-body-json-jq ", " response-body-json-del ", " response-body-json-replace ", " http-response-jq ", " http-request-jq "] // 需要转换成 QuanX jsonjq 的 rewrite
     // 新协议 URI 与旧节点共用订阅入口，逐条检查 build。
-    var SubK2 = ["ss://", "vmess://", "ssr://", "trojan://", "ssd://", "\nhttps://", "\nhttp://","socks://","ssocks://","vless://","anytls://","hysteria://","wireguard://","wg://","tuic://","hysteria2://","hy2://","mieru://","mierus://"];
+    var SubK2 = ["ss://", "vmess://", "ssr://", "trojan://", "ssd://", "\nhttps://", "\nhttp://","socks://","ssocks://","socks5://","socks5-tls://","vless://","anytls://","hysteria://","wireguard://","wg://","tuic://","hysteria2://","hy2://","mieru://","mierus://"];
     var ModuleK = ["[Script]", "[Rule]", "[URL Rewrite]", "[Body Rewrite]", "[Map Local]", "\nhttp-r", "script-path"]
     var QXProfile = ["[filter_local]","[filter_remote]","[server_local]","[server_remote]"]
     var html = "DOCTYPE html"
@@ -2144,6 +2144,7 @@
     const ProfileCheck = (item) => subs.indexOf(item) != -1; //是否为quanx配置文件
     var subsn = subs.split("\n")
     function hasRewriteAction() {
+      if (typeQ == "rewrite" && subsn.some(row => NativeRewriteSpacing(row) != row)) return true
       if (!RewriteK.some(RewriteCheck)) return false
       return !nodeTarget || subsn.some(row => !NodeNameHasRewriteToken(row) && RewriteK.some(token => row.includes(token)))
     }
@@ -3780,6 +3781,8 @@
 }
 
 function Rule_Policy(content, report, raw = content, exactDomain = false) {
+  if (/^(?:match|(?:domain|host|ip6?|url)_|\{#)/i.test(content)) content = RuleNoteMap(content, row => row.replace(/^(match|(?:domain|host|ip6?|url)_[a-z0-9]+)(?=\s*,)/i,
+    kind => /^match$/i.test(kind) ? "final" : kind.replace("_", "-")))
   var final = /^final\s*,/i.test(RuleNoteBody(content))
   if (final && report.missingCondition) {
     report.failures.push({rule: raw, reason: "前置条件未导入，未保留后续兜底策略", compatibility: true})
@@ -3962,6 +3965,12 @@
         var row = record ? "" : list0[i].trim()
         if (!record && (row.length <= 3 || /^[;\/#\[]/.test(row))) continue
         var uri = /^([a-z][\w+.-]*):\/\//i.exec(row)
+        if (uri) {
+          var scheme = uri[1].toLowerCase()
+          if (scheme == "socks5") scheme = "socks"
+          if (scheme == "socks5-tls") scheme = "ssocks"
+          if (scheme != uri[1]) list0[i] = row = scheme + row.slice(uri[1].length)
+        }
         if (!uri && !record && IsTailscaleProxy(row)) {
           hasTailscale = true
           continue
@@ -3987,7 +3996,6 @@
         }
         if (record || !row.includes(" url ") || NodeNameHasRewriteToken(row)) {
             var type = record ? "vmess" : list0[i].split("://")[0].trim()
-            if (/^vless$/i.test(type)) type = "vless"
             var sourceType = record ? "vmess" : uri ? uri[1] : (list0[i].match(/^[^=]+=\s*([a-z][\w-]*)\s*,/i) || [])[1] || list0[i].split("=")[0].trim()
             var skippedBefore = PNS
             var listi = record ? "" : list0[i].replace(/ /g, "")
@@ -4021,7 +4029,7 @@
                     node = SSR2QX(list0[i], Pudp, Ptfo)
                     node = tag0 ? URI_TAG(node, tag0) : node
                 } else if (type == "ss") {
-                    node = SS2QX(list0[i], Pudp, Ptfo, source)
+                    node = SS2QX(row, Pudp, Ptfo, source)
                     if (node && tag0) node = URI_TAG(node, tag0)
                 } else if (type == "ssd") {
                     node = SSD2QX(list0[i], Pudp, Ptfo)
@@ -4307,10 +4315,12 @@
       [user, secret].some(value => value && (!LegacyNodeValue(value) || /tag\s*=/i.test(value)))) {
     NodeInvalid("分享节点名称或认证字段无法安全表示")
   }
+  var network = NodeTransport(options.obfs || options.network || options.type)
+  var secureWS = !socks && network == "wss"
   var requiredTLS = protocol == "ssocks" || protocol == "trojan"
   var security = (options.security || "").toLowerCase()
   if (security && !/^(?:none|tls|reality)$/.test(security)) NodeInvalid("分享节点的安全层无法等价转换")
-  var tls = NodeBool(options.tls, requiredTLS || security == "tls" || security == "reality" || !!options.pbk)
+  var tls = secureWS || NodeBool(options.tls, requiredTLS || security == "tls" || security == "reality" || !!options.pbk)
   if (requiredTLS && !tls) NodeInvalid("节点协议与关闭 TLS 的参数冲突")
   var sni = tls ? TLSHostValue(options.peer || options.sni) : ""
   if (sni.toLowerCase() == "off") NodeInvalid("当前目标格式无法保留禁用 SNI 的设置")
@@ -4339,19 +4349,14 @@
       fields.push("method=none")
     }
     fields.push("password=" + secret)
-    var network = (options.obfs || options.network || options.type || "tcp").toLowerCase()
-    var ws = network == "websocket" || network == "ws"
+    var ws = secureWS || network == "ws"
     var http = network == "http"
     if (!ws && !http && !/^(?:tcp|raw|none)$/.test(network) || http && (tls || protocol == "trojan")) {
       return NodeTransportSkip(protocol, network, source)
     }
     var wsHost = options.obfsparam || options.wshost || options.host
     if (wsHost && wsHost.startsWith("{")) {
-      var headers = JSON.parse(wsHost)
-      if (!headers || Object.keys(headers).some(key => key.toLowerCase() != "host")) {
-        NodeInvalid("无法等价保留 WebSocket 的附加请求头")
-      }
-      wsHost = headers.Host ?? headers.host
+      wsHost = ClashTransportHost(JSON.parse(wsHost), "WebSocket")
     }
     if (options.pbk !== undefined || options.sid !== undefined || security == "reality") {
       reality = ClashReality({type: protocol, tls, server: host, servername: sni, sni, network: ws ? "ws" : "tcp",
@@ -4367,8 +4372,8 @@
     if (ws || http) {
       fields.push("obfs=" + (http ? "http" : tls ? "wss" : "ws"))
       var obfsHost
-      if (tls && protocol == "vless" && !reality && !options.pcs && !options.pinsha256) {
-        var wss = VLESSWebSocketTLS(sni, wsHost, node.uri ? TLSFromURI(node.uri) : node.verification, Pcert0, source)
+      if (tls && !reality && !options.pcs && !options.pinsha256) {
+        var wss = ShareWebSocketTLS(sni, wsHost, node.uri ? TLSFromURI(node.uri) : node.verification, Pcert0, source, protocol)
         obfsHost = wss.host
         verification = wss.verification
       } else {
@@ -4402,8 +4407,7 @@
 
 // v2rayN JSON 与 URI 使用同一个节点转换。
 function V2QX(record, Ptfo, Pcert0, PTls13, source) {
-  if (typeof record?.id != "string" || !LegacyNodeValue(record.id) ||
-      source.format == "v2rayN JSON" && !/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(record.id)) {
+  if (typeof record?.id != "string" || !LegacyNodeValue(record.id)) {
     NodeInvalid("v2rayN VMess 节点字段或 UUID 无效")
   }
   var host = NodeHost(record.add)
@@ -4416,12 +4420,12 @@
   if (["host", "path"].some(key => record[key] != null && record[key] !== "" && !NodeSafeValue(record[key]))) {
     NodeInvalid("v2rayN VMess Host 或路径无法安全表示")
   }
-  var cipher = record.scy ?? ""
+  var cipher = String(record.scy ?? "").trim().toLowerCase()
   if (cipher === "" || cipher === "auto") cipher = "aes-128-gcm"
   if (!["none", "aes-128-gcm", "chacha20-poly1305", "chacha20-ietf-poly1305"].includes(cipher)) {
     NodeInvalid("v2rayN VMess 加密方式无法等价转换")
   }
-  var obfs = Fobfs(record, Pcert0, PTls13)
+  var obfs = Fobfs(record, Pcert0, PTls13, source)
   if (obfs == "NOT-SUPPORTTED") return NodeTransportSkip("vmess", record.net, source)
   var fields = ["vmess=" + host + ":" + port, "method=" + cipher, "password=" + record.id]
   if (obfs) fields.push(obfs)
@@ -4430,27 +4434,32 @@
 }
 
 // Vmess obfs 参数
-function Fobfs(jsonl, Pcert0, PTls13) {
+function Fobfs(jsonl, Pcert0, PTls13, source) {
   var obfsi = [];
   var cert = Pcert0;
-  var tls = jsonl.tls == "tls"
-  var network = jsonl.net === "raw" ? "tcp" : jsonl.net || "tcp"
-  if (jsonl.tls && jsonl.tls != "none" && !tls) NodeInvalid("v2rayN VMess 安全层无法等价转换")
-  if (tls && jsonl.type == "http" && (network == "tcp" || network == "none")) {
+  var network = NodeTransport(jsonl.net)
+  var headerType = String(jsonl.type ?? "").trim().toLowerCase()
+  var security = String(jsonl.tls ?? "").trim().toLowerCase()
+  if (!/^(?:tls|none|true|false|1|0|yes|no|on|off)?$/.test(security)) NodeInvalid("v2rayN VMess 安全层无法等价转换")
+  var tls = network == "wss" || /^(?:tls|true|1|yes|on)$/.test(security)
+  if (network == "wss") network = "ws"
+  if (tls && headerType == "http" && (network == "tcp" || network == "none")) {
     NodeInvalid("当前目标格式无法同时保留 VMess HTTP 混淆和 TLS")
   }
   if (tls && jsonl.pcs) NodeInvalid("v2rayN 证书链指纹无法等价转换为 Quantumult X 叶证书指纹")
-  tcert = TLSCertParam(cert, TLSFromSkipVerify(jsonl.allowInsecure ?? jsonl.insecure, tls ? jsonl.vcn : undefined));
+  var verification = TLSFromSkipVerify(jsonl.allowInsecure ?? jsonl.insecure, tls ? jsonl.vcn : undefined)
+  var sni = tls && jsonl.sni ? TLSHostValue(jsonl.sni) : ""
+  var wss = tls && network == "ws" ? ShareWebSocketTLS(sni, jsonl.host, verification, cert, source, "vmess") : null
+  var tcert = TLSCertParam(cert, wss ? wss.verification : verification)
   var alpn = tls ? TLSALPNList(jsonl.alpn) : ""
   if (alpn) tcert += ", tls-alpn=" + alpn
-  var sni = tls && jsonl.sni ? TLSHostValue(jsonl.sni) : ""
   if (sni && (!NodeHostname(sni) || sni.toLowerCase() == "off")) NodeInvalid("v2rayN VMess SNI 无效或无法等价转换")
   tls13 = PTls13 == 1 ? "tls13=true" : "tls13=false"
   if (network == "ws" && tls) {
     obfs0 = "obfs=wss, " + tcert + ", " + tls13 + ", ";
     uri0 = jsonl.path && jsonl.path != "" ? "obfs-uri=" + jsonl.path : "obfs-uri=/";
     uri0 = uri0.indexOf("uri=/")!=-1 ? uri0:uri0.replace("uri=","uri=/")
-    var wsHost = sni ? TLSWebSocketHost(sni, jsonl.host) : jsonl.host
+    var wsHost = wss.host
     host0 = wsHost ? "obfs-host=" + wsHost + ", " : "";
     obfsi.push(obfs0 + host0 + uri0)
     return obfsi.join(", ")
@@ -4469,7 +4478,7 @@
     host0 = handshakeHost ? ", obfs-host=" + handshakeHost : "";
     obfsi.push(obfs0 + host0)
     return obfsi.join(", ")
-  } else if ((network == "tcp" || network == "none") && jsonl.type == "http"){
+  } else if ((network == "tcp" || network == "none") && headerType == "http"){
     obfs0 = "obfs=http";
     uri0 = jsonl.path && jsonl.path != "" ? "obfs-uri=" + jsonl.path : "obfs-uri=/";
     uri0 = uri0.indexOf("uri=/")!=-1 ? uri0:uri0.replace("uri=","uri=/")
@@ -4478,7 +4487,7 @@
     return obfsi.join(", ")
   } else if (network != "tcp" && network != "none"){ // 过滤掉 h2/http 等类型
     return "NOT-SUPPORTTED"
-  } else if (jsonl.type != undefined && jsonl.type != "none" && jsonl.type != "" && jsonl.type != "vmess") {
+  } else if (headerType && headerType != "none" && headerType != "vmess") {
     return "NOT-SUPPORTTED"
   } else {return ""}
 }
@@ -4901,11 +4910,18 @@
   throw {nodeReason: reason}
 }
 
+// 仅归一传输标记，不改认证、路径和名称。WSS 始终保留 TLS。
+function NodeTransport(value) {
+  var name = String(value ?? "").trim().toLowerCase()
+  if (name == "websocket") return "ws"
+  return !name || name == "raw" || name == "none" ? "tcp" : name
+}
+
 function NodeBool(value, fallback) {
-  if (value === undefined) return fallback
   if (typeof value == "string") value = value.trim()
-  if (value === true || value === 1 || typeof value == "string" && /^(?:1|true)$/i.test(value)) return true
-  if (value === false || value === 0 || typeof value == "string" && /^(?:0|false)$/i.test(value)) return false
+  if (value == null || value === "") return fallback
+  if (value === true || value === 1 || typeof value == "string" && /^(?:1|true|yes|on)$/i.test(value)) return true
+  if (value === false || value === 0 || typeof value == "string" && /^(?:0|false|no|off)$/i.test(value)) return false
   NodeInvalid("布尔参数无效")
 }
 
@@ -5428,10 +5444,20 @@
     (vless && (options.remarks || options.remark || options.tag)) || " [" + protocol + "]" + address
   name = name.replace(/[\r\n\u0085\u2028\u2029]/g, " ").replace(/,/g, "，")
   var security = (options.security || "").toLowerCase()
-  var network = (options.type || options.network || "tcp").toLowerCase()
-  var ws = network == "ws" || network == "websocket"
+  var network = NodeTransport(options.type || options.network ||
+    (/^(?:ws|wss|websocket)$/i.test(options.obfs) ? options.obfs : "tcp"))
+  if (network == "wss") {
+    network = "ws"
+    if (security != "reality") security = "tls"
+  }
+  var ws = network == "ws"
+  if (ws) {
+    options.host ||= options.wshost || options.obfsparam || options["obfs-host"]
+    if (options.host?.startsWith("{")) options.host = ClashTransportHost(JSON.parse(options.host), "WebSocket")
+    options.path ||= options.wspath || options["obfs-uri"]
+  }
   var http = network == "http"
-  var tls = !vless || security == "tls" || security == "reality" || /^(?:1|true)$/i.test(options.tls)
+  var tls = !vless || security == "tls" || security == "reality" || /^(?:1|true|yes|on|tls)$/i.test(options.tls)
   var plugin = protocol == "trojan" && /^obfs-local(?:;|$)/i.test(options.plugin || "")
   if (plugin) {
     var pluginOptions = Object.create(null)
@@ -5463,9 +5489,9 @@
   if (ws || http) {
     fields.push("obfs=" + (http ? "http" : tls ? "wss" : "ws"))
     var wsHost = TLSHostValue(options.host) || sni
-    if (vless && tls) {
-      if (security == "tls" && options.pbk === undefined && options.sid === undefined && !options.pcs && !options.pinsha256) {
-        var wss = VLESSWebSocketTLS(sni, options.host, verification, Pcert0, source)
+    if (tls) {
+      if (security != "reality" && options.pbk === undefined && options.sid === undefined && !options.pcs && !options.pinsha256) {
+        var wss = ShareWebSocketTLS(sni, options.host, verification, Pcert0, source, protocol)
         wsHost = wss.host
         verification = wss.verification
       } else wsHost = TLSWebSocketHost(sni, options.host)
@@ -5484,15 +5510,11 @@
   return fields.filter(Boolean).join(", ")
 }
 
-function joinx(total,item) {
-  return total+":"+item
-}
-
 //SS 类型 URI 转换 quanx 格式
 function SS2QX(subs, Pudp, Ptfo, source) {
   var nssr = []
-  var cnt = subs.split("ss://")[1]
-  QX=""
+  var cnt = subs.slice(5)
+  var type, ip, pwdmtd, mtd, pwd, obfs, obfshost, tag, pudp, ptfo
   var query = /^[^?#]*\?([^#]*)/.exec(cnt)?.[1]
   var v2rayOptions
   if (query) {
@@ -5509,82 +5531,78 @@
       }
     }
   }
-  // 计数排除服务器 IPv6 地址中的冒号，避免误拒双密码的 SS 2022 链接。
-  var ipv6Endpoint = /^[^@?#]+@\[([a-f\d:.]+)\]:\d{1,5}(?=[/?#]|\s*$)/i.exec(cnt)
-  var ipv6Colons = ipv6Endpoint && IsBareIPv6(ipv6Endpoint[1]) ? ipv6Endpoint[1].split(":").length - 1 : 0
-  if (cnt.split(":").length - ipv6Colons <= 10) {
-    type = "shadowsocks=";
-    let cntt = cnt.split("#")[0]// 
-    //console.log(cntt)
-    if (cntt.indexOf("@") != -1 && cntt.indexOf(":") != -1) { 
-      ip = cnt.split("@")[1].split("#")[0].split("/")[0].split("?")[0];
-      if(cntt.indexOf("%")==-1 || cntt.split("@")[0].indexOf(":")==-1){ // 2026-05-18 :(%3D)|(\=)
-        pwdmtd = Base64.decode(cnt.split("@")[0].replace(/-/g, "+").replace(/_/g, "/").replace(/(%3D)|(\=)/g,"")).split("\u0000")[0].split(":")
-      } else {
-        pwdmtd = decodeURIComponent(cnt.split("@")[0]).split(":")
-      }
-    } else if (cntt.indexOf("?")==-1) { // 后部 b64 encode 类型
-      var cnt0 = Base64.decode(cnt.split("#")[0].replace(/-/g, "+").replace(/_/g, "/").split("\u0000")[0]);
-      ip = cnt0.split("@")[1].split("#")[0].split("/")[0];
-      pwdmtd = cnt0.split("@")[0].split(":")
-    } else if (cntt.indexOf("?") !=-1) { // 火箭类型？
-      var cnt0 = Base64.decode(cnt.split("#")[0].split("?")[0].replace(/-/g, "+").replace(/_/g, "/").split("\u0000")[0]);
-      var cnt1 = Base64.decode(cnt.split("#")[0].split("?")[1].split("=")[1].replace(/-/g, "+").replace(/_/g, "/").split("\u0000")[0]);
-      ip = cnt0.split("@")[1].split("#")[0].split("/")[0];
-      pwdmtd = cnt0.split("@")[0].split(":")
-    } 
-    mtd = "method=" + pwdmtd[0];
-    pwdmtd.splice(0,1) 
-    pwd = "password=" + pwdmtd.reduce(joinx);
-    if (v2rayOptions) {
-      var options = Object.create(null)
-      for (var part of v2rayOptions.filter(Boolean)) {
-        var property = /^([a-z][\w-]*)(?:=(.*))?$/i.exec(part.trim())
-        if (!property || property[1].toLowerCase() in options) NodeInvalid("v2ray 插件参数无效或重复")
-        var key = property[1].toLowerCase()
-        options[key] = property[2] ?? (key == "tls" ? "1" : "")
-      }
-      if (options.mode && !/^(?:ws|websocket)$/i.test(options.mode)) {
-        return NodeTransportSkip("ss", options.mode, source)
-      }
-      var tls = NodeBool(options.tls, false)
-      obfs = tls ? ", obfs=wss" : ", obfs=ws"
-      var host = TLSHostValue(options.host)
-      obfshost = host ? ", obfs-host=" + host : ""
-      if (options.path) obfs += ", " + SharePathField(options.path)
-      if (tls) {
-        var cert = TLSCertDomainValue(Pcert0) || TLSFromURI(subs)
-        if (cert) obfs += ", tls-verification=" + cert
-      }
-    } else if (cntt.indexOf("v2ray-plugin")==-1 && cntt.indexOf("plugin=v2ray")==-1) { //Shadowrocket style v2-plugin
-      obfs = cnt.split("obfs%3D")[1] != null ? ", obfs=" + cnt.split("obfs%3D")[1].split("%3B")[0].split("#")[0] : "";
-      obfshost = cnt.split("obfs-host%3D")[1] != null ? ", obfs-host=" + decodeURIComponent(cnt.split("obfs-host%3D")[1].split("&")[0].split("#")[0]) : "";
-    } else if (cnt1 != undefined){
-      cnt1 = JSON.parse(cnt1)
-      obfs= cnt1.tls? ", obfs=wss" : ", obfs=ws"
-      obfshost = cnt1.host? ", obfs-host="+cnt1.host+", "+TLSCertParam(Pcert0, TLSFromURI(subs)) : ""
-      if (cnt1.path) obfs += ", " + SharePathField(cnt1.path)
-    } else if (cntt.indexOf("v2ray-plugin")!=-1){
-      cnt1 = decodeURIComponent(cntt.split("v2ray-plugin")[1])
-      obfs= cnt1.indexOf("tls")!=-1? ", obfs=wss" : ", obfs=ws"
-      obfshost = cnt1.indexOf("host=")!=-1? ", obfs-host="+cnt1.split("host=")[1].split(";")[0].split("#")[0].trim() : ""
-      obfshost = obfshost != "obfs-host="? obfshost : ""
-      //$notify("CNTT","",cnt1+obfs+obfshost)
-    } else if (cntt.indexOf("plugin=v2ray")!=-1) {
-      cnt1 = decodeURIComponent(cntt.split("plugin=v2ray")[1])
-      obfs= cnt1.indexOf("tls")!=-1? ", obfs=wss" : ", obfs=ws"
-      obfshost = cnt1.indexOf("host=")!=-1? ", obfs-host="+cnt1.split("host=")[1].split(";")[0].split("#")[0].trim() : ""
-      obfshost = obfshost != "obfs-host="? obfshost : ""
-      //$notify("CNTT","",cnt1+obfs+obfshost)
-
-    }
-    tag = decodeURIComponent(cnt.split("#")[1])!="undefined"? "tag=" + decodeURIComponent(cnt.split("#")[1]) : "tag=" + ip
-    pudp = Pudp == 1 ? "udp-relay=true" : "udp-relay=false";
-    ptfo = Ptfo == 1 ? "fast-open=true" : "fast-open=false";
-    nssr.push(type + ip, pwd, mtd + obfs + obfshost, pudp, ptfo, tag)
-    QX = nssr.join(", ")
-  }
-  return QX;
+  // 单独读取认证段。密码、IPv6、插件参数和名称都可能包含冒号。
+  type = "shadowsocks=";
+  let cntt = cnt.split("#")[0]
+  var address = cntt.split("?", 1)[0]
+  var at = address.lastIndexOf("@")
+  if (at >= 0) {
+    ip = address.slice(at + 1).split("/")[0]
+    var auth = address.slice(0, at)
+    auth = getValue(() => decodeURIComponent(auth), auth)
+    if (!auth.includes(":")) auth = Base64.decode(auth.replace(/-/g, "+").replace(/_/g, "/").replace(/=/g, "")).split("\u0000")[0]
+    pwdmtd = auth.split(":")
+  } else if (cntt.indexOf("?")==-1) { // 后部 b64 encode 类型
+    var cnt0 = Base64.decode(cnt.split("#")[0].replace(/-/g, "+").replace(/_/g, "/").split("\u0000")[0]);
+    ip = cnt0.split("@")[1].split("#")[0].split("/")[0];
+    pwdmtd = cnt0.split("@")[0].split(":")
+  } else if (cntt.indexOf("?") !=-1) { // 火箭类型？
+    var cnt0 = Base64.decode(cnt.split("#")[0].split("?")[0].replace(/-/g, "+").replace(/_/g, "/").split("\u0000")[0]);
+    var cnt1 = Base64.decode(cnt.split("#")[0].split("?")[1].split("=")[1].replace(/-/g, "+").replace(/_/g, "/").split("\u0000")[0]);
+    ip = cnt0.split("@")[1].split("#")[0].split("/")[0];
+    pwdmtd = cnt0.split("@")[0].split(":")
+  }
+  if (!LegacyNodeValue(ip) || !LegacyNodeValue(pwdmtd[0]) || !LegacyNodeValue(pwdmtd.slice(1).join(":"))) NodeInvalid("SS 地址或认证字段无效")
+  mtd = "method=" + pwdmtd[0];
+  pwd = "password=" + pwdmtd.slice(1).join(":");
+  if (v2rayOptions) {
+    var options = Object.create(null)
+    for (var part of v2rayOptions.filter(Boolean)) {
+      var property = /^([a-z][\w-]*)(?:=(.*))?$/i.exec(part.trim())
+      if (!property || property[1].toLowerCase() in options) NodeInvalid("v2ray 插件参数无效或重复")
+      var key = property[1].toLowerCase()
+      options[key] = property[2] ?? (key == "tls" ? "1" : "")
+    }
+    if (options.mode && !/^(?:wss?|websocket)$/i.test(options.mode)) {
+      return NodeTransportSkip("ss", options.mode, source)
+    }
+    var tls = /^wss$/i.test(options.mode) || NodeBool(options.tls, false)
+    obfs = tls ? ", obfs=wss" : ", obfs=ws"
+    var host = TLSHostValue(options.host)
+    obfshost = host ? ", obfs-host=" + host : ""
+    if (options.path) obfs += ", " + SharePathField(options.path)
+    if (tls) {
+      var cert = TLSCertDomainValue(Pcert0) || TLSFromURI(subs)
+      if (cert) obfs += ", tls-verification=" + cert
+    }
+  } else if (cntt.indexOf("v2ray-plugin")==-1 && cntt.indexOf("plugin=v2ray")==-1) { //Shadowrocket style v2-plugin
+    obfs = cnt.split("obfs%3D")[1] != null ? ", obfs=" + cnt.split("obfs%3D")[1].split("%3B")[0].split("#")[0] : "";
+    obfshost = cnt.split("obfs-host%3D")[1] != null ? ", obfs-host=" + decodeURIComponent(cnt.split("obfs-host%3D")[1].split("&")[0].split("#")[0]) : "";
+  } else if (cnt1 != undefined){
+    cnt1 = JSON.parse(cnt1)
+    obfs= cnt1.tls? ", obfs=wss" : ", obfs=ws"
+    obfshost = cnt1.host? ", obfs-host="+cnt1.host+", "+TLSCertParam(Pcert0, TLSFromURI(subs)) : ""
+    if (cnt1.path) obfs += ", " + SharePathField(cnt1.path)
+  } else if (cntt.indexOf("v2ray-plugin")!=-1){
+    cnt1 = decodeURIComponent(cntt.split("v2ray-plugin")[1])
+    obfs= cnt1.indexOf("tls")!=-1? ", obfs=wss" : ", obfs=ws"
+    obfshost = cnt1.indexOf("host=")!=-1? ", obfs-host="+cnt1.split("host=")[1].split(";")[0].split("#")[0].trim() : ""
+    obfshost = obfshost != "obfs-host="? obfshost : ""
+    //$notify("CNTT","",cnt1+obfs+obfshost)
+  } else if (cntt.indexOf("plugin=v2ray")!=-1) {
+    cnt1 = decodeURIComponent(cntt.split("plugin=v2ray")[1])
+    obfs= cnt1.indexOf("tls")!=-1? ", obfs=wss" : ", obfs=ws"
+    obfshost = cnt1.indexOf("host=")!=-1? ", obfs-host="+cnt1.split("host=")[1].split(";")[0].split("#")[0].trim() : ""
+    obfshost = obfshost != "obfs-host="? obfshost : ""
+    //$notify("CNTT","",cnt1+obfs+obfshost)
+
+  }
+  var label = cnt.slice(cnt.indexOf("#") + 1)
+  tag = "tag=" + (cnt.includes("#") ? getValue(() => decodeURIComponent(label), label).replace(/[\r\n\u2028\u2029]/g, " ") : ip)
+  pudp = Pudp == 1 ? "udp-relay=true" : "udp-relay=false";
+  ptfo = Ptfo == 1 ? "fast-open=true" : "fast-open=false";
+  nssr.push(type + ip, pwd, mtd + obfs + obfshost, pudp, ptfo, tag)
+  return nssr.join(", ")
 }
 
 
@@ -5873,6 +5891,11 @@
 }
 
 // ⟦2026-11-02 18:07⟧ reject/跳转重写转换排除已识别的分流，避免把末尾策略误转为 url reject。
+function NativeRewriteSpacing(row) {
+  return row.replace(/^(\S+)[ \t]+(url(?:-and-header)?)[ \t]+(reject(?:-[a-z0-9-]+)?|30[27]|(?:script-)?(?:request|response)-(?:header|body)|echo-response)(?=\s|$)/i,
+    (_, pattern, separator, action) => pattern + " " + separator.toLowerCase() + " " + action.toLowerCase())
+}
+
 function isQuanXRewrite(content, report) {
   var cnt = content
   var cnt0=[]
@@ -5885,7 +5908,7 @@
       var originalRewrite = cnt[i].replace(/\r$/, "")
       var cnti = originalRewrite.trim()
       var noteParts = RuleNoteSplit(cnti)
-      cnti = noteParts.body
+      cnti = NativeRewriteSpacing(noteParts.body)
       if (!noteParts.note && /^\{#/.test(cnti)) { continue } // 未闭合说明不作为重写正文透传。
       if (!cnti || /^(?:#|;|\/\/)/.test(cnti)) { continue }
       // ⟦2026-09-16 16:36 +08⟧ 注释内的配置区段仅在该注释中有效，不延续到脚本正文。
@@ -6631,8 +6654,11 @@
   for (var part of parts) {
     if (!part) continue
     var pair = /^([a-z][\w-]*)\s*[:=]\s*(.*)$/i.exec(part)
-    if (!pair || pair[1].toLowerCase() in options) NodeInvalid(format + " 参数无效或重复")
-    options[pair[1].toLowerCase()] = LoonUnquote(pair[2], format)
+    if (!pair) NodeInvalid(format + " 参数无效或重复")
+    var key = pair[1].toLowerCase()
+    var value = LoonUnquote(pair[2], format)
+    if (options[key] && value && options[key] !== value) NodeInvalid(format + " 参数无效或重复")
+    if (value || !(key in options)) options[key] = value
   }
   return options
 }
@@ -6834,7 +6860,8 @@
     if (sni) fields.push("tls-host=" + sni)
   } else {
     var tls = NodeBool(options["over-tls"], type == "trojan" || type == "anytls")
-    var network = (options.transport || (NodeBool(options.ws, false) ? "ws" : "tcp")).toLowerCase()
+    var network = NodeTransport(options.transport || (NodeBool(options.ws, false) ? "ws" : "tcp"))
+    if (network == "wss") { network = "ws"; tls = true }
     if (network == "http" && type == "trojan") network = "ws"
     if (!["tcp", "ws", "http"].includes(network) || type == "anytls" && network != "tcp") {
       return NodeTransportSkip(type, network, source)
@@ -6847,17 +6874,17 @@
     var obfs = network == "ws" ? tls ? "wss" : "ws" : network == "http" ? "http" : ""
     if (!obfs && tls) fields.push(type == "vmess" || type == "vless" ? "obfs=over-tls" : "over-tls=true")
     if (obfs) fields.push("obfs=" + obfs)
-    var sni = LoonTLSFields(options, tls, host, LoonSNI(options), fields)
     var legacyHost = (options["ws-headers"] ?? "").match(/^Host:\s*([^,]+)$/i)?.[1]
-    if (options["ws-headers"] && (!legacyHost || options.host && options.host != legacyHost)) {
-      NodeInvalid("无法等价保留 Loon WebSocket 请求头")
-    }
     var wsHost = options.host || legacyHost
+    var sni = LoonSNI(options)
+    if (obfs == "wss" && !options["public-key"] && !options["tls-cert-sha256"] && !options["tls-pubkey-sha256"]) {
+      var wss = ShareWebSocketTLS(sni, wsHost, LoonVerification(options), Pcert0, source, type)
+      sni = wss.host
+      if (wss.verification && !/^(true|false)$/.test(wss.verification)) options["server-cert-verify-name"] = wss.verification
+    }
+    sni = LoonTLSFields(options, tls, host, sni, fields)
     var overHost = obfs == "wss" ? TLSWebSocketHost(sni, wsHost) : TLSHostValue(sni || wsHost)
     if (overHost) fields.push((obfs || type == "vmess" || type == "vless" ? "obfs-host=" : "tls-host=") + overHost)
-    if (options.path && options["ws-path"] && options.path != options["ws-path"]) {
-      NodeInvalid("Loon 传输路径设置冲突")
-    }
     var path = options.path || options["ws-path"]
     if (path && obfs) fields.push("obfs-uri=" + LoonSafeOption(path))
     if (type == "vmess") {
@@ -6920,6 +6947,12 @@
   if (type == "ss") {
     var plugin = node.plugin
     var options = node["plugin-opts"]
+    if (typeof plugin == "string") plugin = plugin.trim().toLowerCase()
+    if (options && typeof options.mode == "string") {
+      var mode = options.mode.trim().toLowerCase()
+      if (mode == "wss") options.tls = true
+      options.mode = /^(ws|wss)$/.test(mode) ? "websocket" : mode
+    }
     if (plugin || options) {
       var modes = !plugin || /^(?:obfs|simple-obfs|obfs-local)$/.test(plugin) ? ["http", "tls"] : []
       if (!plugin || plugin == "v2ray-plugin") modes.push("websocket")
@@ -6938,7 +6971,11 @@
     NodeInvalid("无法等价保留 Clash VLESS 的 Encryption 设置")
   }
   if (type == "vmess" || type == "trojan" || type == "vless") {
-    var network = node.network || "tcp"
+    var network = NodeTransport(node.network)
+    if (network == "wss") { network = "ws"; node.tls = true }
+    node.network = network
+    if (type == "trojan") node.sni ||= node.servername
+    else node.servername ||= node.sni
     var supported = type == "vmess" ? ["tcp", "ws", "http"] : ["tcp", "ws"]
     if (!supported.includes(network)) return NodeTransportSkip(type, network, source)
     if (network == "http" && node.tls) {
@@ -6948,6 +6985,16 @@
     if (network == "ws" && wsOptions && NodeBool(wsOptions["v2ray-http-upgrade"], false)) {
       return NodeTransportSkip(type, "httpupgrade", source)
     }
+    if (network == "ws" && (node.tls || type == "trojan") && !node["reality-opts"]) {
+      var key = type == "trojan" ? "sni" : "servername"
+      var host = ClashTransportHost(wsOptions?.headers, "WebSocket") || ClashTransportHost(node["ws-headers"], "WebSocket")
+      if (host && node[key] && host != node[key]) {
+        var verification = TLSFromSkipVerify(node["skip-cert-verify"], node["name-cert-verify"])
+        var wss = ShareWebSocketTLS(node[key], host, verification, Pcert0, source, type)
+        node[key] = wss.host
+        if (wss.verification != verification) node["name-cert-verify"] = wss.verification
+      }
+    }
   }
   return true
 }
@@ -7063,7 +7110,7 @@
 
 function OutboundEndpoint(record, peer, user, xray) {
   if (!peer || !user || typeof user != "object" || Array.isArray(user)) NodeInvalid("出站用户字段无效")
-  var protocol = xray ? record.protocol : record.type
+  var protocol = (xray ? record.protocol : record.type).trim().toLowerCase()
   var type = protocol == "shadowsocks" ? "ss" : protocol == "socks" ? "socks5" : protocol
   if (!["ss", "vmess", "vless", "trojan", "anytls", "http", "socks5", "hysteria2"].includes(type)) {
     NodeInvalid(unsupportedProtocolMessage)
@@ -7075,14 +7122,16 @@
   if (type == "vless" && !(version >= 821)) NodeInvalid("需要 Quantumult X build 821+")
   if (type == "socks5" && record.version && !/^5$/.test(record.version)) NodeInvalid("仅支持 SOCKS5")
   var stream = xray ? record.streamSettings || {} : {}
-  var security = stream.security || "none"
+  var security = String(stream.security || "none").trim().toLowerCase()
   if (typeof stream != "object" || Array.isArray(stream) ||
       [record.transport, record.tls].some(value => value != null && (typeof value != "object" || Array.isArray(value))))
     NodeInvalid("出站传输或 TLS 字段无效")
   var reality = xray ? security == "reality" && stream.realitySettings : record.tls?.reality?.enabled && record.tls.reality
   var tls = xray ? reality || stream.tlsSettings || {} : record.tls || {}
   var implicit = ["trojan", "anytls", "hysteria2"].includes(type)
-  var enabled = xray ? security != "none" || implicit && stream.security == null : NodeBool(tls.enabled, implicit)
+  var network = NodeTransport(xray ? stream.network : record.transport?.type)
+  var enabled = network == "wss" || (xray ? security != "none" || implicit && stream.security == null : NodeBool(tls.enabled, implicit))
+  if (network == "wss") network = "ws"
   if (typeof tls != "object" || Array.isArray(tls) || (implicit || reality) && !enabled || !["none","tls","reality"].includes(security) ||
       security == "reality" && !reality || reality && !["vless","vmess","trojan"].includes(type) ||
       enabled && type == "ss" || tls.disable_sni || tls.ech?.enabled || tls.certificate?.length || tls.certificate_path ||
@@ -7091,8 +7140,6 @@
       tls.pinnedPeerCertificateSha256?.length || tls.certificates?.length || tls.verifyPeerCertByName) {
     NodeInvalid("无法等价保留出站 TLS 或证书设置")
   }
-  var network = xray ? stream.network || "tcp" : record.transport?.type || "tcp"
-  if (network == "raw") network = "tcp"
   if (network != "tcp" && (network != "ws" || !["vmess", "vless", "trojan"].includes(type))) {
     NodeInvalid("当前目标格式无法保留出站传输方式")
   }
@@ -7117,9 +7164,7 @@
     var ws = xray ? stream.wsSettings || {} : record.transport
     var headers = ws.headers ?? {}
     if (ws.host) {
-      var existing = headers.Host || headers.host
-      if (existing && existing != ws.host) NodeInvalid("WebSocket Host 设置冲突")
-      if (!existing) headers = {...headers, Host: ws.host}
+      headers = {...headers, Host: ws.host}
     }
     node["ws-opts"] = {path: ws.path, headers, "max-early-data": ws.max_early_data}
   }
@@ -7168,7 +7213,8 @@
   for (var record of records) {
     var xray = typeof record?.protocol == "string"
     var type = xray ? record.protocol : record?.type
-    if (typeof type == "string" && type.toLowerCase() == "tailscale") {
+    if (typeof type == "string") type = type.trim().toLowerCase()
+    if (type == "tailscale") {
       hasTailscale = true
       continue
     }
@@ -7245,6 +7291,12 @@
     try {
       var node = bb[i]
       typecc = node && node.type
+      if (typeof typecc == "string") {
+        typecc = typecc.trim().toLowerCase()
+        if (typecc == "shadowsocks") typecc = "ss"
+        if (typecc == "shadowsocksr") typecc = "ssr"
+        if (typecc != node.type) node = {...node, type: typecc}
+      }
       if (typeof typecc == "string" && /^(?:https?|socks5(?:-tls)?)$/i.test(typecc)) {
         var encrypted = /^(?:https|socks5-tls)$/i.test(typecc)
         typecc = /^http/i.test(typecc) ? "http" : "socks5"
@@ -7404,22 +7456,19 @@
   if (typeof headers != "object" || Array.isArray(headers)) NodeInvalid("Clash " + network + " 请求头无效")
   var keys = Object.keys(headers)
   if (!keys.length) return ""
-  if (keys.length != 1 || keys[0].toLowerCase() != "host") {
-    NodeInvalid("无法等价保留 Clash " + network + " 的自定义请求头")
-  }
-  var value = headers[keys[0]]
-  if (network == "HTTP" && Array.isArray(value) && value.length == 1) value = value[0]
+  var key = keys.includes("Host") ? "Host" : keys.find(key => key.toLowerCase() == "host")
+  if (network == "HTTP" && (!key || keys.length != 1)) NodeInvalid("无法等价保留 Clash HTTP 的自定义请求头")
+  if (!key) return ""
+  var value = headers[key]
+  if (Array.isArray(value) && value.length == 1) value = value[0]
   return TLSHostValue(value)
 }
 
 function ClashWebSocket(node) {
   var options = node["ws-opts"] ?? {}
   if (typeof options != "object" || Array.isArray(options)) NodeInvalid("Clash WebSocket 参数无效")
-  if (options["max-early-data"] != null && !/^(?:0)?$/.test(String(options["max-early-data"]))) {
-    NodeInvalid("无法等价保留 Clash WebSocket Early Data")
-  }
-  var host = ClashTransportHost(options.headers, "WebSocket")
-  var legacyHost = ClashTransportHost(node["ws-headers"], "WebSocket")
+  // 优先现行配置，旧字段只补缺。附加请求头与 Early Data 不阻断普通 WebSocket。
+  var host = ClashTransportHost(options.headers, "WebSocket") || ClashTransportHost(node["ws-headers"], "WebSocket")
   function normalizePath(value) {
     if (!value) return value
     if (!NodeSafeValue(value) || /\s/.test(value)) NodeInvalid("Clash WebSocket 路径无法安全表示")
@@ -7428,13 +7477,7 @@
     if (absolute) value = absolute[1]
     return value.startsWith("/") ? value : "/" + value
   }
-  var path = normalizePath(options.path)
-  var legacyPath = normalizePath(node["ws-path"])
-  if (host && legacyHost && host.toLowerCase() != legacyHost.toLowerCase() ||
-      path && legacyPath && path != legacyPath) {
-    NodeInvalid("Clash WebSocket 的现行与旧式设置冲突")
-  }
-  return {host: host || legacyHost, path: path || legacyPath}
+  return {host, path: normalizePath(options.path || node["ws-path"])}
 }
 
 function ClashHTTPTransport(node) {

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
-☑️ 资源解析器 ©𝐒𝐡𝐚𝐰𝐧  ⟦2026-12-24 08:16⟧
+☑️ 资源解析器 ©𝐒𝐡𝐚𝐰𝐧  ⟦2026-12-24 10:27⟧
 ----------------------------------------------------------
 🛠 发现 𝐁𝐔𝐆 请反馈: https://t.me/ShawnKOP_Parser_Bot
 ⛳️ 关注 🆃🅶 相关频道: https://t.me/QuanX_API
@@ -1257,7 +1257,8 @@
   return sni || host
 }
 
-function VLESSWebSocketTLS(sni, host, verification, override, source) {
+function ShareWebSocketTLS(sni, host, verification, override, source,
+protocol) {
   sni = TLSHostValue(sni)
   host = TLSHostValue(host)
   if (!sni || !host || sni.toLowerCase() == host.toLowerCase()) return {
@@ -1278,7 +1279,7 @@
       verification = TLSCertDomainValue(sni) || verification
     }
     source.tlsAdjustment ??= {
-      protocol: "vless",
+      protocol,
       reason: "已按来源 WebSocket Host 导入，Quantumult X 同时用该域名发起 TLS 握手"
     }
   }
@@ -3035,9 +3036,9 @@
   ] // 需要转换成 QuanX jsonjq 的 rewrite
   // 新协议 URI 与旧节点共用订阅入口，逐条检查 build。
   var SubK2 = ["ss://", "vmess://", "ssr://", "trojan://", "ssd://",
-    "\nhttps://", "\nhttp://", "socks://", "ssocks://", "vless://",
-    "anytls://", "hysteria://", "wireguard://", "wg://", "tuic://",
-    "hysteria2://", "hy2://", "mieru://", "mierus://"
+    "\nhttps://", "\nhttp://", "socks://", "ssocks://", "socks5://",
+    "socks5-tls://", "vless://", "anytls://", "hysteria://", "wireguard://",
+    "wg://", "tuic://", "hysteria2://", "hy2://", "mieru://", "mierus://"
   ];
   var ModuleK = ["[Script]", "[Rule]", "[URL Rewrite]", "[Body Rewrite]",
     "[Map Local]", "\nhttp-r", "script-path"
@@ -3059,6 +3060,8 @@
   var subsn = subs.split("\n")
 
   function hasRewriteAction() {
+    if (typeQ == "rewrite" && subsn.some(row => NativeRewriteSpacing(row) !=
+        row)) return true
     if (!RewriteK.some(RewriteCheck)) return false
     return !nodeTarget || subsn.some(row => !NodeNameHasRewriteToken(row) &&
       RewriteK.some(token => row.includes(token)))
@@ -5080,6 +5083,10 @@
 }
 
 function Rule_Policy(content, report, raw = content, exactDomain = false) {
+  if (/^(?:match|(?:domain|host|ip6?|url)_|\{#)/i.test(content)) content =
+    RuleNoteMap(content, row => row.replace(
+      /^(match|(?:domain|host|ip6?|url)_[a-z0-9]+)(?=\s*,)/i,
+      kind => /^match$/i.test(kind) ? "final" : kind.replace("_", "-")))
   var final = /^final\s*,/i.test(RuleNoteBody(content))
   if (final && report.missingCondition) {
     report.failures.push({
@@ -5321,6 +5328,12 @@
     var row = record ? "" : list0[i].trim()
     if (!record && (row.length <= 3 || /^[;\/#\[]/.test(row))) continue
     var uri = /^([a-z][\w+.-]*):\/\//i.exec(row)
+    if (uri) {
+      var scheme = uri[1].toLowerCase()
+      if (scheme == "socks5") scheme = "socks"
+      if (scheme == "socks5-tls") scheme = "ssocks"
+      if (scheme != uri[1]) list0[i] = row = scheme + row.slice(uri[1].length)
+    }
     if (!uri && !record && IsTailscaleProxy(row)) {
       hasTailscale = true
       continue
@@ -5353,7 +5366,6 @@
     }
     if (record || !row.includes(" url ") || NodeNameHasRewriteToken(row)) {
       var type = record ? "vmess" : list0[i].split("://")[0].trim()
-      if (/^vless$/i.test(type)) type = "vless"
       var sourceType = record ? "vmess" : uri ? uri[1] : (list0[i].match(
           /^[^=]+=\s*([a-z][\w-]*)\s*,/i) || [])[1] || list0[i].split("=")[0]
         .trim()
@@ -5392,7 +5404,7 @@
           node = SSR2QX(list0[i], Pudp, Ptfo)
           node = tag0 ? URI_TAG(node, tag0) : node
         } else if (type == "ss") {
-          node = SS2QX(list0[i], Pudp, Ptfo, source)
+          node = SS2QX(row, Pudp, Ptfo, source)
           if (node && tag0) node = URI_TAG(node, tag0)
         } else if (type == "ssd") {
           node = SSD2QX(list0[i], Pudp, Ptfo)
@@ -5775,12 +5787,14 @@
       value => value && (!LegacyNodeValue(value) || /tag\s*=/i.test(value)))) {
     NodeInvalid("分享节点名称或认证字段无法安全表示")
   }
+  var network = NodeTransport(options.obfs || options.network || options.type)
+  var secureWS = !socks && network == "wss"
   var requiredTLS = protocol == "ssocks" || protocol == "trojan"
   var security = (options.security || "").toLowerCase()
   if (security && !/^(?:none|tls|reality)$/.test(security)) NodeInvalid(
     "分享节点的安全层无法等价转换")
-  var tls = NodeBool(options.tls, requiredTLS || security == "tls" ||
-    security == "reality" || !!options.pbk)
+  var tls = secureWS || NodeBool(options.tls, requiredTLS || security ==
+    "tls" || security == "reality" || !!options.pbk)
   if (requiredTLS && !tls) NodeInvalid("节点协议与关闭 TLS 的参数冲突")
   var sni = tls ? TLSHostValue(options.peer || options.sni) : ""
   if (sni.toLowerCase() == "off") NodeInvalid("当前目标格式无法保留禁用 SNI 的设置")
@@ -5812,9 +5826,7 @@
       fields.push("method=none")
     }
     fields.push("password=" + secret)
-    var network = (options.obfs || options.network || options.type || "tcp")
-      .toLowerCase()
-    var ws = network == "websocket" || network == "ws"
+    var ws = secureWS || network == "ws"
     var http = network == "http"
     if (!ws && !http && !/^(?:tcp|raw|none)$/.test(network) || http && (tls ||
         protocol == "trojan")) {
@@ -5822,12 +5834,7 @@
     }
     var wsHost = options.obfsparam || options.wshost || options.host
     if (wsHost && wsHost.startsWith("{")) {
-      var headers = JSON.parse(wsHost)
-      if (!headers || Object.keys(headers).some(key => key.toLowerCase() !=
-          "host")) {
-        NodeInvalid("无法等价保留 WebSocket 的附加请求头")
-      }
-      wsHost = headers.Host ?? headers.host
+      wsHost = ClashTransportHost(JSON.parse(wsHost), "WebSocket")
     }
     if (options.pbk !== undefined || options.sid !== undefined || security ==
       "reality") {
@@ -5856,10 +5863,9 @@
     if (ws || http) {
       fields.push("obfs=" + (http ? "http" : tls ? "wss" : "ws"))
       var obfsHost
-      if (tls && protocol == "vless" && !reality && !options.pcs && !options
-        .pinsha256) {
-        var wss = VLESSWebSocketTLS(sni, wsHost, node.uri ? TLSFromURI(node
-          .uri) : node.verification, Pcert0, source)
+      if (tls && !reality && !options.pcs && !options.pinsha256) {
+        var wss = ShareWebSocketTLS(sni, wsHost, node.uri ? TLSFromURI(node
+          .uri) : node.verification, Pcert0, source, protocol)
         obfsHost = wss.host
         verification = wss.verification
       } else {
@@ -5895,9 +5901,7 @@
 
 // v2rayN JSON 与 URI 使用同一个节点转换。
 function V2QX(record, Ptfo, Pcert0, PTls13, source) {
-  if (typeof record?.id != "string" || !LegacyNodeValue(record.id) ||
-    source.format == "v2rayN JSON" && !
-    /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(record.id)) {
+  if (typeof record?.id != "string" || !LegacyNodeValue(record.id)) {
     NodeInvalid("v2rayN VMess 节点字段或 UUID 无效")
   }
   var host = NodeHost(record.add)
@@ -5912,13 +5916,13 @@
       !NodeSafeValue(record[key]))) {
     NodeInvalid("v2rayN VMess Host 或路径无法安全表示")
   }
-  var cipher = record.scy ?? ""
+  var cipher = String(record.scy ?? "").trim().toLowerCase()
   if (cipher === "" || cipher === "auto") cipher = "aes-128-gcm"
   if (!["none", "aes-128-gcm", "chacha20-poly1305", "chacha20-ietf-poly1305"]
     .includes(cipher)) {
     NodeInvalid("v2rayN VMess 加密方式无法等价转换")
   }
-  var obfs = Fobfs(record, Pcert0, PTls13)
+  var obfs = Fobfs(record, Pcert0, PTls13, source)
   if (obfs == "NOT-SUPPORTTED") return NodeTransportSkip("vmess", record.net,
     source)
   var fields = ["vmess=" + host + ":" + port, "method=" + cipher, "password=" +
@@ -5931,22 +5935,28 @@
 }
 
 // Vmess obfs 参数
-function Fobfs(jsonl, Pcert0, PTls13) {
+function Fobfs(jsonl, Pcert0, PTls13, source) {
   var obfsi = [];
   var cert = Pcert0;
-  var tls = jsonl.tls == "tls"
-  var network = jsonl.net === "raw" ? "tcp" : jsonl.net || "tcp"
-  if (jsonl.tls && jsonl.tls != "none" && !tls) NodeInvalid(
-    "v2rayN VMess 安全层无法等价转换")
-  if (tls && jsonl.type == "http" && (network == "tcp" || network == "none")) {
+  var network = NodeTransport(jsonl.net)
+  var headerType = String(jsonl.type ?? "").trim().toLowerCase()
+  var security = String(jsonl.tls ?? "").trim().toLowerCase()
+  if (!/^(?:tls|none|true|false|1|0|yes|no|on|off)?$/.test(security))
+    NodeInvalid("v2rayN VMess 安全层无法等价转换")
+  var tls = network == "wss" || /^(?:tls|true|1|yes|on)$/.test(security)
+  if (network == "wss") network = "ws"
+  if (tls && headerType == "http" && (network == "tcp" || network == "none")) {
     NodeInvalid("当前目标格式无法同时保留 VMess HTTP 混淆和 TLS")
   }
   if (tls && jsonl.pcs) NodeInvalid("v2rayN 证书链指纹无法等价转换为 Quantumult X 叶证书指纹")
-  tcert = TLSCertParam(cert, TLSFromSkipVerify(jsonl.allowInsecure ?? jsonl
-    .insecure, tls ? jsonl.vcn : undefined));
+  var verification = TLSFromSkipVerify(jsonl.allowInsecure ?? jsonl.insecure,
+    tls ? jsonl.vcn : undefined)
+  var sni = tls && jsonl.sni ? TLSHostValue(jsonl.sni) : ""
+  var wss = tls && network == "ws" ? ShareWebSocketTLS(sni, jsonl.host,
+    verification, cert, source, "vmess") : null
+  var tcert = TLSCertParam(cert, wss ? wss.verification : verification)
   var alpn = tls ? TLSALPNList(jsonl.alpn) : ""
   if (alpn) tcert += ", tls-alpn=" + alpn
-  var sni = tls && jsonl.sni ? TLSHostValue(jsonl.sni) : ""
   if (sni && (!NodeHostname(sni) || sni.toLowerCase() == "off")) NodeInvalid(
     "v2rayN VMess SNI 无效或无法等价转换")
   tls13 = PTls13 == 1 ? "tls13=true" : "tls13=false"
@@ -5955,7 +5965,7 @@
     uri0 = jsonl.path && jsonl.path != "" ? "obfs-uri=" + jsonl.path :
       "obfs-uri=/";
     uri0 = uri0.indexOf("uri=/") != -1 ? uri0 : uri0.replace("uri=", "uri=/")
-    var wsHost = sni ? TLSWebSocketHost(sni, jsonl.host) : jsonl.host
+    var wsHost = wss.host
     host0 = wsHost ? "obfs-host=" + wsHost + ", " : "";
     obfsi.push(obfs0 + host0 + uri0)
     return obfsi.join(", ")
@@ -5977,7 +5987,7 @@
     host0 = handshakeHost ? ", obfs-host=" + handshakeHost : "";
     obfsi.push(obfs0 + host0)
     return obfsi.join(", ")
-  } else if ((network == "tcp" || network == "none") && jsonl.type == "http") {
+  } else if ((network == "tcp" || network == "none") && headerType == "http") {
     obfs0 = "obfs=http";
     uri0 = jsonl.path && jsonl.path != "" ? "obfs-uri=" + jsonl.path :
       "obfs-uri=/";
@@ -5988,8 +5998,7 @@
     return obfsi.join(", ")
   } else if (network != "tcp" && network != "none") { // 过滤掉 h2/http 等类型
     return "NOT-SUPPORTTED"
-  } else if (jsonl.type != undefined && jsonl.type != "none" && jsonl.type !=
-    "" && jsonl.type != "vmess") {
+  } else if (headerType && headerType != "none" && headerType != "vmess") {
     return "NOT-SUPPORTTED"
   } else {
     return ""
@@ -6531,13 +6540,20 @@
   }
 }
 
+// 仅归一传输标记，不改认证、路径和名称。WSS 始终保留 TLS。
+function NodeTransport(value) {
+  var name = String(value ?? "").trim().toLowerCase()
+  if (name == "websocket") return "ws"
+  return !name || name == "raw" || name == "none" ? "tcp" : name
+}
+
 function NodeBool(value, fallback) {
-  if (value === undefined) return fallback
   if (typeof value == "string") value = value.trim()
+  if (value == null || value === "") return fallback
   if (value === true || value === 1 || typeof value == "string" &&
-    /^(?:1|true)$/i.test(value)) return true
+    /^(?:1|true|yes|on)$/i.test(value)) return true
   if (value === false || value === 0 || typeof value == "string" &&
-    /^(?:0|false)$/i.test(value)) return false
+    /^(?:0|false|no|off)$/i.test(value)) return false
   NodeInvalid("布尔参数无效")
 }
 
@@ -7277,11 +7293,22 @@
     protocol + "]" + address
   name = name.replace(/[\r\n\u0085\u2028\u2029]/g, " ").replace(/,/g, "，")
   var security = (options.security || "").toLowerCase()
-  var network = (options.type || options.network || "tcp").toLowerCase()
-  var ws = network == "ws" || network == "websocket"
+  var network = NodeTransport(options.type || options.network ||
+    (/^(?:ws|wss|websocket)$/i.test(options.obfs) ? options.obfs : "tcp"))
+  if (network == "wss") {
+    network = "ws"
+    if (security != "reality") security = "tls"
+  }
+  var ws = network == "ws"
+  if (ws) {
+    options.host ||= options.wshost || options.obfsparam || options["obfs-host"]
+    if (options.host?.startsWith("{")) options.host = ClashTransportHost(JSON
+      .parse(options.host), "WebSocket")
+    options.path ||= options.wspath || options["obfs-uri"]
+  }
   var http = network == "http"
   var tls = !vless || security == "tls" || security == "reality" ||
-    /^(?:1|true)$/i.test(options.tls)
+    /^(?:1|true|yes|on|tls)$/i.test(options.tls)
   var plugin = protocol == "trojan" && /^obfs-local(?:;|$)/i.test(options
     .plugin || "")
   if (plugin) {
@@ -7318,11 +7345,11 @@
   if (ws || http) {
     fields.push("obfs=" + (http ? "http" : tls ? "wss" : "ws"))
     var wsHost = TLSHostValue(options.host) || sni
-    if (vless && tls) {
-      if (security == "tls" && options.pbk === undefined && options.sid ===
+    if (tls) {
+      if (security != "reality" && options.pbk === undefined && options.sid ===
         undefined && !options.pcs && !options.pinsha256) {
-        var wss = VLESSWebSocketTLS(sni, options.host, verification, Pcert0,
-          source)
+        var wss = ShareWebSocketTLS(sni, options.host, verification, Pcert0,
+          source, protocol)
         wsHost = wss.host
         verification = wss.verification
       } else wsHost = TLSWebSocketHost(sni, options.host)
@@ -7343,15 +7370,11 @@
   return fields.filter(Boolean).join(", ")
 }
 
-function joinx(total, item) {
-  return total + ":" + item
-}
-
 //SS 类型 URI 转换 quanx 格式
 function SS2QX(subs, Pudp, Ptfo, source) {
   var nssr = []
-  var cnt = subs.split("ss://")[1]
-  QX = ""
+  var cnt = subs.slice(5)
+  var type, ip, pwdmtd, mtd, pwd, obfs, obfshost, tag, pudp, ptfo
   var query = /^[^?#]*\?([^#]*)/.exec(cnt)?.[1]
   var v2rayOptions
   if (query) {
@@ -7372,98 +7395,92 @@
       }
     }
   }
-  // 计数排除服务器 IPv6 地址中的冒号，避免误拒双密码的 SS 2022 链接。
-  var ipv6Endpoint = /^[^@?#]+@\[([a-f\d:.]+)\]:\d{1,5}(?=[/?#]|\s*$)/i.exec(
-    cnt)
-  var ipv6Colons = ipv6Endpoint && IsBareIPv6(ipv6Endpoint[1]) ? ipv6Endpoint[1]
-    .split(":").length - 1 : 0
-  if (cnt.split(":").length - ipv6Colons <= 10) {
-    type = "shadowsocks=";
-    let cntt = cnt.split("#")[0] // 
-    //console.log(cntt)
-    if (cntt.indexOf("@") != -1 && cntt.indexOf(":") != -1) {
-      ip = cnt.split("@")[1].split("#")[0].split("/")[0].split("?")[0];
-      if (cntt.indexOf("%") == -1 || cntt.split("@")[0].indexOf(":") == -
-        1) { // 2026-05-18 :(%3D)|(\=)
-        pwdmtd = Base64.decode(cnt.split("@")[0].replace(/-/g, "+").replace(
-          /_/g, "/").replace(/(%3D)|(\=)/g, "")).split("\u0000")[0].split(":")
-      } else {
-        pwdmtd = decodeURIComponent(cnt.split("@")[0]).split(":")
-      }
-    } else if (cntt.indexOf("?") == -1) { // 后部 b64 encode 类型
-      var cnt0 = Base64.decode(cnt.split("#")[0].replace(/-/g, "+").replace(
-        /_/g, "/").split("\u0000")[0]);
-      ip = cnt0.split("@")[1].split("#")[0].split("/")[0];
-      pwdmtd = cnt0.split("@")[0].split(":")
-    } else if (cntt.indexOf("?") != -1) { // 火箭类型？
-      var cnt0 = Base64.decode(cnt.split("#")[0].split("?")[0].replace(/-/g,
-        "+").replace(/_/g, "/").split("\u0000")[0]);
-      var cnt1 = Base64.decode(cnt.split("#")[0].split("?")[1].split("=")[1]
-        .replace(/-/g, "+").replace(/_/g, "/").split("\u0000")[0]);
-      ip = cnt0.split("@")[1].split("#")[0].split("/")[0];
-      pwdmtd = cnt0.split("@")[0].split(":")
-    }
-    mtd = "method=" + pwdmtd[0];
-    pwdmtd.splice(0, 1)
-    pwd = "password=" + pwdmtd.reduce(joinx);
-    if (v2rayOptions) {
-      var options = Object.create(null)
-      for (var part of v2rayOptions.filter(Boolean)) {
-        var property = /^([a-z][\w-]*)(?:=(.*))?$/i.exec(part.trim())
-        if (!property || property[1].toLowerCase() in options) NodeInvalid(
-          "v2ray 插件参数无效或重复")
-        var key = property[1].toLowerCase()
-        options[key] = property[2] ?? (key == "tls" ? "1" : "")
-      }
-      if (options.mode && !/^(?:ws|websocket)$/i.test(options.mode)) {
-        return NodeTransportSkip("ss", options.mode, source)
-      }
-      var tls = NodeBool(options.tls, false)
-      obfs = tls ? ", obfs=wss" : ", obfs=ws"
-      var host = TLSHostValue(options.host)
-      obfshost = host ? ", obfs-host=" + host : ""
-      if (options.path) obfs += ", " + SharePathField(options.path)
-      if (tls) {
-        var cert = TLSCertDomainValue(Pcert0) || TLSFromURI(subs)
-        if (cert) obfs += ", tls-verification=" + cert
-      }
-    } else if (cntt.indexOf("v2ray-plugin") == -1 && cntt.indexOf(
-        "plugin=v2ray") == -1) { //Shadowrocket style v2-plugin
-      obfs = cnt.split("obfs%3D")[1] != null ? ", obfs=" + cnt.split("obfs%3D")[
-        1].split("%3B")[0].split("#")[0] : "";
-      obfshost = cnt.split("obfs-host%3D")[1] != null ? ", obfs-host=" +
-        decodeURIComponent(cnt.split("obfs-host%3D")[1].split("&")[0].split(
-          "#")[0]) : "";
-    } else if (cnt1 != undefined) {
-      cnt1 = JSON.parse(cnt1)
-      obfs = cnt1.tls ? ", obfs=wss" : ", obfs=ws"
-      obfshost = cnt1.host ? ", obfs-host=" + cnt1.host + ", " + TLSCertParam(
-        Pcert0, TLSFromURI(subs)) : ""
-      if (cnt1.path) obfs += ", " + SharePathField(cnt1.path)
-    } else if (cntt.indexOf("v2ray-plugin") != -1) {
-      cnt1 = decodeURIComponent(cntt.split("v2ray-plugin")[1])
-      obfs = cnt1.indexOf("tls") != -1 ? ", obfs=wss" : ", obfs=ws"
-      obfshost = cnt1.indexOf("host=") != -1 ? ", obfs-host=" + cnt1.split(
-        "host=")[1].split(";")[0].split("#")[0].trim() : ""
-      obfshost = obfshost != "obfs-host=" ? obfshost : ""
-      //$notify("CNTT","",cnt1+obfs+obfshost)
-    } else if (cntt.indexOf("plugin=v2ray") != -1) {
-      cnt1 = decodeURIComponent(cntt.split("plugin=v2ray")[1])
-      obfs = cnt1.indexOf("tls") != -1 ? ", obfs=wss" : ", obfs=ws"
-      obfshost = cnt1.indexOf("host=") != -1 ? ", obfs-host=" + cnt1.split(
-        "host=")[1].split(";")[0].split("#")[0].trim() : ""
-      obfshost = obfshost != "obfs-host=" ? obfshost : ""
-      //$notify("CNTT","",cnt1+obfs+obfshost)
-
-    }
-    tag = decodeURIComponent(cnt.split("#")[1]) != "undefined" ? "tag=" +
-      decodeURIComponent(cnt.split("#")[1]) : "tag=" + ip
-    pudp = Pudp == 1 ? "udp-relay=true" : "udp-relay=false";
-    ptfo = Ptfo == 1 ? "fast-open=true" : "fast-open=false";
-    nssr.push(type + ip, pwd, mtd + obfs + obfshost, pudp, ptfo, tag)
-    QX = nssr.join(", ")
-  }
-  return QX;
+  // 单独读取认证段。密码、IPv6、插件参数和名称都可能包含冒号。
+  type = "shadowsocks=";
+  let cntt = cnt.split("#")[0]
+  var address = cntt.split("?", 1)[0]
+  var at = address.lastIndexOf("@")
+  if (at >= 0) {
+    ip = address.slice(at + 1).split("/")[0]
+    var auth = address.slice(0, at)
+    auth = getValue(() => decodeURIComponent(auth), auth)
+    if (!auth.includes(":")) auth = Base64.decode(auth.replace(/-/g, "+")
+      .replace(/_/g, "/").replace(/=/g, "")).split("\u0000")[0]
+    pwdmtd = auth.split(":")
+  } else if (cntt.indexOf("?") == -1) { // 后部 b64 encode 类型
+    var cnt0 = Base64.decode(cnt.split("#")[0].replace(/-/g, "+").replace(/_/g,
+      "/").split("\u0000")[0]);
+    ip = cnt0.split("@")[1].split("#")[0].split("/")[0];
+    pwdmtd = cnt0.split("@")[0].split(":")
+  } else if (cntt.indexOf("?") != -1) { // 火箭类型？
+    var cnt0 = Base64.decode(cnt.split("#")[0].split("?")[0].replace(/-/g, "+")
+      .replace(/_/g, "/").split("\u0000")[0]);
+    var cnt1 = Base64.decode(cnt.split("#")[0].split("?")[1].split("=")[1]
+      .replace(/-/g, "+").replace(/_/g, "/").split("\u0000")[0]);
+    ip = cnt0.split("@")[1].split("#")[0].split("/")[0];
+    pwdmtd = cnt0.split("@")[0].split(":")
+  }
+  if (!LegacyNodeValue(ip) || !LegacyNodeValue(pwdmtd[0]) || !LegacyNodeValue(
+      pwdmtd.slice(1).join(":"))) NodeInvalid("SS 地址或认证字段无效")
+  mtd = "method=" + pwdmtd[0];
+  pwd = "password=" + pwdmtd.slice(1).join(":");
+  if (v2rayOptions) {
+    var options = Object.create(null)
+    for (var part of v2rayOptions.filter(Boolean)) {
+      var property = /^([a-z][\w-]*)(?:=(.*))?$/i.exec(part.trim())
+      if (!property || property[1].toLowerCase() in options) NodeInvalid(
+        "v2ray 插件参数无效或重复")
+      var key = property[1].toLowerCase()
+      options[key] = property[2] ?? (key == "tls" ? "1" : "")
+    }
+    if (options.mode && !/^(?:wss?|websocket)$/i.test(options.mode)) {
+      return NodeTransportSkip("ss", options.mode, source)
+    }
+    var tls = /^wss$/i.test(options.mode) || NodeBool(options.tls, false)
+    obfs = tls ? ", obfs=wss" : ", obfs=ws"
+    var host = TLSHostValue(options.host)
+    obfshost = host ? ", obfs-host=" + host : ""
+    if (options.path) obfs += ", " + SharePathField(options.path)
+    if (tls) {
+      var cert = TLSCertDomainValue(Pcert0) || TLSFromURI(subs)
+      if (cert) obfs += ", tls-verification=" + cert
+    }
+  } else if (cntt.indexOf("v2ray-plugin") == -1 && cntt.indexOf(
+    "plugin=v2ray") == -1) { //Shadowrocket style v2-plugin
+    obfs = cnt.split("obfs%3D")[1] != null ? ", obfs=" + cnt.split("obfs%3D")[1]
+      .split("%3B")[0].split("#")[0] : "";
+    obfshost = cnt.split("obfs-host%3D")[1] != null ? ", obfs-host=" +
+      decodeURIComponent(cnt.split("obfs-host%3D")[1].split("&")[0].split("#")[
+        0]) : "";
+  } else if (cnt1 != undefined) {
+    cnt1 = JSON.parse(cnt1)
+    obfs = cnt1.tls ? ", obfs=wss" : ", obfs=ws"
+    obfshost = cnt1.host ? ", obfs-host=" + cnt1.host + ", " + TLSCertParam(
+      Pcert0, TLSFromURI(subs)) : ""
+    if (cnt1.path) obfs += ", " + SharePathField(cnt1.path)
+  } else if (cntt.indexOf("v2ray-plugin") != -1) {
+    cnt1 = decodeURIComponent(cntt.split("v2ray-plugin")[1])
+    obfs = cnt1.indexOf("tls") != -1 ? ", obfs=wss" : ", obfs=ws"
+    obfshost = cnt1.indexOf("host=") != -1 ? ", obfs-host=" + cnt1.split(
+      "host=")[1].split(";")[0].split("#")[0].trim() : ""
+    obfshost = obfshost != "obfs-host=" ? obfshost : ""
+    //$notify("CNTT","",cnt1+obfs+obfshost)
+  } else if (cntt.indexOf("plugin=v2ray") != -1) {
+    cnt1 = decodeURIComponent(cntt.split("plugin=v2ray")[1])
+    obfs = cnt1.indexOf("tls") != -1 ? ", obfs=wss" : ", obfs=ws"
+    obfshost = cnt1.indexOf("host=") != -1 ? ", obfs-host=" + cnt1.split(
+      "host=")[1].split(";")[0].split("#")[0].trim() : ""
+    obfshost = obfshost != "obfs-host=" ? obfshost : ""
+    //$notify("CNTT","",cnt1+obfs+obfshost)
+
+  }
+  var label = cnt.slice(cnt.indexOf("#") + 1)
+  tag = "tag=" + (cnt.includes("#") ? getValue(() => decodeURIComponent(label),
+    label).replace(/[\r\n\u2028\u2029]/g, " ") : ip)
+  pudp = Pudp == 1 ? "udp-relay=true" : "udp-relay=false";
+  ptfo = Ptfo == 1 ? "fast-open=true" : "fast-open=false";
+  nssr.push(type + ip, pwd, mtd + obfs + obfshost, pudp, ptfo, tag)
+  return nssr.join(", ")
 }
 
 
@@ -7816,6 +7833,13 @@
 }
 
 // ⟦2026-11-02 18:07⟧ reject/跳转重写转换排除已识别的分流，避免把末尾策略误转为 url reject。
+function NativeRewriteSpacing(row) {
+  return row.replace(
+    /^(\S+)[ \t]+(url(?:-and-header)?)[ \t]+(reject(?:-[a-z0-9-]+)?|30[27]|(?:script-)?(?:request|response)-(?:header|body)|echo-response)(?=\s|$)/i,
+    (_, pattern, separator, action) => pattern + " " + separator
+  .toLowerCase() + " " + action.toLowerCase())
+}
+
 function isQuanXRewrite(content, report) {
   var cnt = content
   var cnt0 = []
@@ -7830,7 +7854,7 @@
       var originalRewrite = cnt[i].replace(/\r$/, "")
       var cnti = originalRewrite.trim()
       var noteParts = RuleNoteSplit(cnti)
-      cnti = noteParts.body
+      cnti = NativeRewriteSpacing(noteParts.body)
       if (!noteParts.note && /^\{#/.test(cnti)) {
         continue
       } // 未闭合说明不作为重写正文透传。
@@ -8783,9 +8807,12 @@
   for (var part of parts) {
     if (!part) continue
     var pair = /^([a-z][\w-]*)\s*[:=]\s*(.*)$/i.exec(part)
-    if (!pair || pair[1].toLowerCase() in options) NodeInvalid(format +
+    if (!pair) NodeInvalid(format + " 参数无效或重复")
+    var key = pair[1].toLowerCase()
+    var value = LoonUnquote(pair[2], format)
+    if (options[key] && value && options[key] !== value) NodeInvalid(format +
       " 参数无效或重复")
-    options[pair[1].toLowerCase()] = LoonUnquote(pair[2], format)
+    if (value || !(key in options)) options[key] = value
   }
   return options
 }
@@ -9052,8 +9079,12 @@
   } else {
     var tls = NodeBool(options["over-tls"], type == "trojan" || type ==
       "anytls")
-    var network = (options.transport || (NodeBool(options.ws, false) ? "ws" :
-      "tcp")).toLowerCase()
+    var network = NodeTransport(options.transport || (NodeBool(options.ws,
+      false) ? "ws" : "tcp"))
+    if (network == "wss") {
+      network = "ws";
+      tls = true
+    }
     if (network == "http" && type == "trojan") network = "ws"
     if (!["tcp", "ws", "http"].includes(network) || type == "anytls" &&
       network != "tcp") {
@@ -9071,22 +9102,23 @@
     if (!obfs && tls) fields.push(type == "vmess" || type == "vless" ?
       "obfs=over-tls" : "over-tls=true")
     if (obfs) fields.push("obfs=" + obfs)
-    var sni = LoonTLSFields(options, tls, host, LoonSNI(options), fields)
     var legacyHost = (options["ws-headers"] ?? "").match(/^Host:\s*([^,]+)$/i)
       ?.[1]
-    if (options["ws-headers"] && (!legacyHost || options.host && options.host !=
-        legacyHost)) {
-      NodeInvalid("无法等价保留 Loon WebSocket 请求头")
-    }
     var wsHost = options.host || legacyHost
+    var sni = LoonSNI(options)
+    if (obfs == "wss" && !options["public-key"] && !options[
+      "tls-cert-sha256"] && !options["tls-pubkey-sha256"]) {
+      var wss = ShareWebSocketTLS(sni, wsHost, LoonVerification(options),
+        Pcert0, source, type)
+      sni = wss.host
+      if (wss.verification && !/^(true|false)$/.test(wss.verification)) options[
+        "server-cert-verify-name"] = wss.verification
+    }
+    sni = LoonTLSFields(options, tls, host, sni, fields)
     var overHost = obfs == "wss" ? TLSWebSocketHost(sni, wsHost) : TLSHostValue(
       sni || wsHost)
     if (overHost) fields.push((obfs || type == "vmess" || type == "vless" ?
       "obfs-host=" : "tls-host=") + overHost)
-    if (options.path && options["ws-path"] && options.path != options[
-      "ws-path"]) {
-      NodeInvalid("Loon 传输路径设置冲突")
-    }
     var path = options.path || options["ws-path"]
     if (path && obfs) fields.push("obfs-uri=" + LoonSafeOption(path))
     if (type == "vmess") {
@@ -9158,6 +9190,12 @@
   if (type == "ss") {
     var plugin = node.plugin
     var options = node["plugin-opts"]
+    if (typeof plugin == "string") plugin = plugin.trim().toLowerCase()
+    if (options && typeof options.mode == "string") {
+      var mode = options.mode.trim().toLowerCase()
+      if (mode == "wss") options.tls = true
+      options.mode = /^(ws|wss)$/.test(mode) ? "websocket" : mode
+    }
     if (plugin || options) {
       var modes = !plugin || /^(?:obfs|simple-obfs|obfs-local)$/.test(plugin) ?
         ["http", "tls"] : []
@@ -9179,7 +9217,14 @@
     NodeInvalid("无法等价保留 Clash VLESS 的 Encryption 设置")
   }
   if (type == "vmess" || type == "trojan" || type == "vless") {
-    var network = node.network || "tcp"
+    var network = NodeTransport(node.network)
+    if (network == "wss") {
+      network = "ws";
+      node.tls = true
+    }
+    node.network = network
+    if (type == "trojan") node.sni ||= node.servername
+    else node.servername ||= node.sni
     var supported = type == "vmess" ? ["tcp", "ws", "http"] : ["tcp", "ws"]
     if (!supported.includes(network)) return NodeTransportSkip(type, network,
       source)
@@ -9191,6 +9236,21 @@
         "v2ray-http-upgrade"], false)) {
       return NodeTransportSkip(type, "httpupgrade", source)
     }
+    if (network == "ws" && (node.tls || type == "trojan") && !node[
+        "reality-opts"]) {
+      var key = type == "trojan" ? "sni" : "servername"
+      var host = ClashTransportHost(wsOptions?.headers, "WebSocket") ||
+        ClashTransportHost(node["ws-headers"], "WebSocket")
+      if (host && node[key] && host != node[key]) {
+        var verification = TLSFromSkipVerify(node["skip-cert-verify"], node[
+          "name-cert-verify"])
+        var wss = ShareWebSocketTLS(node[key], host, verification, Pcert0,
+          source, type)
+        node[key] = wss.host
+        if (wss.verification != verification) node["name-cert-verify"] = wss
+          .verification
+      }
+    }
   }
   return true
 }
@@ -9337,7 +9397,7 @@
 function OutboundEndpoint(record, peer, user, xray) {
   if (!peer || !user || typeof user != "object" || Array.isArray(user))
     NodeInvalid("出站用户字段无效")
-  var protocol = xray ? record.protocol : record.type
+  var protocol = (xray ? record.protocol : record.type).trim().toLowerCase()
   var type = protocol == "shadowsocks" ? "ss" : protocol == "socks" ? "socks5" :
     protocol
   if (!["ss", "vmess", "vless", "trojan", "anytls", "http", "socks5",
@@ -9356,7 +9416,7 @@
   if (type == "socks5" && record.version && !/^5$/.test(record.version))
     NodeInvalid("仅支持 SOCKS5")
   var stream = xray ? record.streamSettings || {} : {}
-  var security = stream.security || "none"
+  var security = String(stream.security || "none").trim().toLowerCase()
   if (typeof stream != "object" || Array.isArray(stream) || [record.transport,
       record.tls
     ].some(value => value != null && (typeof value != "object" || Array.isArray(
@@ -9366,8 +9426,10 @@
     .tls?.reality?.enabled && record.tls.reality
   var tls = xray ? reality || stream.tlsSettings || {} : record.tls || {}
   var implicit = ["trojan", "anytls", "hysteria2"].includes(type)
-  var enabled = xray ? security != "none" || implicit && stream.security ==
-    null : NodeBool(tls.enabled, implicit)
+  var network = NodeTransport(xray ? stream.network : record.transport?.type)
+  var enabled = network == "wss" || (xray ? security != "none" || implicit &&
+    stream.security == null : NodeBool(tls.enabled, implicit))
+  if (network == "wss") network = "ws"
   if (typeof tls != "object" || Array.isArray(tls) || (implicit || reality) && !
     enabled || !["none", "tls", "reality"].includes(security) ||
     security == "reality" && !reality || reality && !["vless", "vmess",
@@ -9382,8 +9444,6 @@
     .verifyPeerCertByName) {
     NodeInvalid("无法等价保留出站 TLS 或证书设置")
   }
-  var network = xray ? stream.network || "tcp" : record.transport?.type || "tcp"
-  if (network == "raw") network = "tcp"
   if (network != "tcp" && (network != "ws" || !["vmess", "vless", "trojan"]
       .includes(type))) {
     NodeInvalid("当前目标格式无法保留出站传输方式")
@@ -9418,9 +9478,7 @@
     var ws = xray ? stream.wsSettings || {} : record.transport
     var headers = ws.headers ?? {}
     if (ws.host) {
-      var existing = headers.Host || headers.host
-      if (existing && existing != ws.host) NodeInvalid("WebSocket Host 设置冲突")
-      if (!existing) headers = {
+      headers = {
         ...headers,
         Host: ws.host
       }
@@ -9484,7 +9542,8 @@
   for (var record of records) {
     var xray = typeof record?.protocol == "string"
     var type = xray ? record.protocol : record?.type
-    if (typeof type == "string" && type.toLowerCase() == "tailscale") {
+    if (typeof type == "string") type = type.trim().toLowerCase()
+    if (type == "tailscale") {
       hasTailscale = true
       continue
     }
@@ -9587,6 +9646,15 @@
     try {
       var node = bb[i]
       typecc = node && node.type
+      if (typeof typecc == "string") {
+        typecc = typecc.trim().toLowerCase()
+        if (typecc == "shadowsocks") typecc = "ss"
+        if (typecc == "shadowsocksr") typecc = "ssr"
+        if (typecc != node.type) node = {
+          ...node,
+          type: typecc
+        }
+      }
       if (typeof typecc == "string" && /^(?:https?|socks5(?:-tls)?)$/i.test(
           typecc)) {
         var encrypted = /^(?:https|socks5-tls)$/i.test(typecc)
@@ -9771,12 +9839,13 @@
     "Clash " + network + " 请求头无效")
   var keys = Object.keys(headers)
   if (!keys.length) return ""
-  if (keys.length != 1 || keys[0].toLowerCase() != "host") {
-    NodeInvalid("无法等价保留 Clash " + network + " 的自定义请求头")
-  }
-  var value = headers[keys[0]]
-  if (network == "HTTP" && Array.isArray(value) && value.length == 1) value =
-    value[0]
+  var key = keys.includes("Host") ? "Host" : keys.find(key => key
+  .toLowerCase() == "host")
+  if (network == "HTTP" && (!key || keys.length != 1)) NodeInvalid(
+    "无法等价保留 Clash HTTP 的自定义请求头")
+  if (!key) return ""
+  var value = headers[key]
+  if (Array.isArray(value) && value.length == 1) value = value[0]
   return TLSHostValue(value)
 }
 
@@ -9784,12 +9853,9 @@
   var options = node["ws-opts"] ?? {}
   if (typeof options != "object" || Array.isArray(options)) NodeInvalid(
     "Clash WebSocket 参数无效")
-  if (options["max-early-data"] != null && !/^(?:0)?$/.test(String(options[
-      "max-early-data"]))) {
-    NodeInvalid("无法等价保留 Clash WebSocket Early Data")
-  }
-  var host = ClashTransportHost(options.headers, "WebSocket")
-  var legacyHost = ClashTransportHost(node["ws-headers"], "WebSocket")
+  // 优先现行配置，旧字段只补缺。附加请求头与 Early Data 不阻断普通 WebSocket。
+  var host = ClashTransportHost(options.headers, "WebSocket") ||
+    ClashTransportHost(node["ws-headers"], "WebSocket")
 
   function normalizePath(value) {
     if (!value) return value
@@ -9800,15 +9866,9 @@
     if (absolute) value = absolute[1]
     return value.startsWith("/") ? value : "/" + value
   }
-  var path = normalizePath(options.path)
-  var legacyPath = normalizePath(node["ws-path"])
-  if (host && legacyHost && host.toLowerCase() != legacyHost.toLowerCase() ||
-    path && legacyPath && path != legacyPath) {
-    NodeInvalid("Clash WebSocket 的现行与旧式设置冲突")
-  }
   return {
-    host: host || legacyHost,
-    path: path || legacyPath
+    host,
+    path: normalizePath(options.path || node["ws-path"])
   }
 }
 

```
</details>
- 原始 res/source/RuCu6/config/caiyun.lpx · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -2,7 +2,7 @@
 #!desc=只是为了看个天气而已。app版本 ≤ 7.20.2
 #!author=RuCu6[https://github.com/RuCu6]
 #!icon=https://rucu6.pages.dev/Icons/app/caiyun.png
-#!date=2026-08-30 10:10
+#!date=2026-12-24 10:08
 #!loon_version=3.5.1(978)
 
 [Rule]
@@ -11,14 +11,12 @@
 DOMAIN, gather.colorfulclouds.net, REJECT
 
 [Rewrite]
-request if ${url} ~= /^https:\/\/biz\.cyapi\.cn\/(p\/v1\/entries|p\/v1\/trial_card\/info|v2\/product)/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/starplucker\.cyapi\.cn\/v3\/(config\/cypage\/\w+\/conditions|notification\/message_center|operation\/homefeatures)/i then reject_dict(200)
 
 [Script]
-request if ${url} ~= /^https:\/\/wrapper\.cyapi\.cn\/v1\/(nafp\/origin_images|satellite)\?/i then script("https://rucu6.pages.dev/Scripts/break/caiyun.js") with tag="彩云会员"
+# request if ${url} ~= /^https:\/\/wrapper\.cyapi\.cn\/v1\/(nafp\/origin_images|satellite)\?/i then script("https://rucu6.pages.dev/Scripts/break/caiyun.js") with tag="彩云会员"
 response if ${url} ~= /^https:\/\/api\.caiyunapp\.com\/v1\/activity\?/i then script("https://rucu6.pages.dev/Scripts/break/caiyun.js") with tag="底部菜单栏", requires_body=true
-response if ${url} ~= /^https:\/\/biz\.cyapi\.cn\/(api\/v1\/user_detail|p\/v1\/vip_info|v2\/user)/i then script("https://rucu6.pages.dev/Scripts/break/caiyun.js") with tag="我的页面", requires_body=true
 response if ${url} ~= /^https:\/\/wrapper\.cyapi\.cn\/v1\/activity\?/i then script("https://rucu6.pages.dev/Scripts/break/caiyun.js") with tag="活动推广", requires_body=true
 
 [MITM]
-hostname=api.caiyunapp.com, *.cyapi.cn
+hostname=api.caiyunapp.com, starplucker.cyapi.cn, wrapper.cyapi.cn

```
</details>
- 处理 res/parsed/RuCu6/config/caiyun.lpx · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -2,7 +2,7 @@
 #!desc=只是为了看个天气而已。app版本 ≤ 7.20.2
 #!author=RuCu6[https://github.com/RuCu6]
 #!icon=https://rucu6.pages.dev/Icons/app/caiyun.png
-#!date=2026-08-30 10:10
+#!date=2026-12-24 10:08
 #!loon_version=3.5.1(978)
 
 [Rule]
@@ -11,14 +11,12 @@
 DOMAIN, gather.colorfulclouds.net, REJECT
 
 [Rewrite]
-request if ${url} ~= /^https:\/\/biz\.cyapi\.cn\/(p\/v1\/entries|p\/v1\/trial_card\/info|v2\/product)/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/starplucker\.cyapi\.cn\/v3\/(config\/cypage\/\w+\/conditions|notification\/message_center|operation\/homefeatures)/i then reject_dict(200)
 
 [Script]
-request if ${url} ~= /^https:\/\/wrapper\.cyapi\.cn\/v1\/(nafp\/origin_images|satellite)\?/i then script("https://rucu6.pages.dev/Scripts/break/caiyun.js") with tag="彩云会员"
+# request if ${url} ~= /^https:\/\/wrapper\.cyapi\.cn\/v1\/(nafp\/origin_images|satellite)\?/i then script("https://rucu6.pages.dev/Scripts/break/caiyun.js") with tag="彩云会员"
 response if ${url} ~= /^https:\/\/api\.caiyunapp\.com\/v1\/activity\?/i then script("https://rucu6.pages.dev/Scripts/break/caiyun.js") with tag="底部菜单栏", requires_body=true
-response if ${url} ~= /^https:\/\/biz\.cyapi\.cn\/(api\/v1\/user_detail|p\/v1\/vip_info|v2\/user)/i then script("https://rucu6.pages.dev/Scripts/break/caiyun.js") with tag="我的页面", requires_body=true
 response if ${url} ~= /^https:\/\/wrapper\.cyapi\.cn\/v1\/activity\?/i then script("https://rucu6.pages.dev/Scripts/break/caiyun.js") with tag="活动推广", requires_body=true
 
 [MITM]
-hostname=api.caiyunapp.com, *.cyapi.cn
+hostname=api.caiyunapp.com, starplucker.cyapi.cn, wrapper.cyapi.cn

```
</details>
