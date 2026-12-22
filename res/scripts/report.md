生成时间：2026-12-22 17:37:38（北京时间 UTC+8）

## 统计

目录 23 · 资源 930 · 插件 198 · 脚本 526 · 其他 206
新增 0 · 更新 2 · 删除 0 · 无变化 928
下载失败 0 · 写入失败 0 · 格式化失败 0 · 上游空文件 0

## 异常

无

## 更新

- 原始 res/source/ZenmoFeiShi/js/pingme.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,13 +1,14 @@
-//2026/12/17  15:55
+//2026/12/22  13:26
 /*
 @Name：PingMe 每日签到与视频奖励
 @Author：TG@ZenMoFiShi
+@Version：1.0.1
 [rewrite_local]
-^https:\/\/api\.pingmeapp\.net\/app\/(queryBalanceAndBonus|getProfile|getInviteCode|queryInviteInfo) url script-request-header https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/pingme.js
-^https:\/\/api\.pingmeapp\.net\/app\/getInviteCode url script-response-body https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/pingme.js
+^https:\/\/api\.pingmeapp\.net\/app\/(queryBalanceAndBonus|getProfile|getInviteCode|queryInviteInfo) url script-request-header https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/pingme.js?v=1.0.1
+^https:\/\/api\.pingmeapp\.net\/app\/getInviteCode url script-response-body https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/pingme.js?v=1.0.1
 
 [task_local]
-25 8 * * * https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/pingme.js, tag=PingMe签到与5次视频, require-devices=18784FD7C73A, enabled=true
+25 8 * * * https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/pingme.js?v=1.0.1, tag=PingMe签到与5次视频, require-devices=18784FD7C73A, enabled=true
 
 [MITM]
 hostname = api.pingmeapp.net
@@ -144,10 +145,25 @@
 function pmError(err) {
   return (err && (err.error || err.message)) || String(err || '未知错误');
 }
+function pmUserPolicy() {
+  try {
+    const env = (typeof $environment !== 'undefined' && $environment.variables) || {};
+    const value = env.policy || $prefs.valueForKey('pingme_qx_policy') || '';
+    return String(value || '').trim();
+  } catch (_) { return ''; }
+}
+function pmPolicyLabel(account) {
+  if (account && account.policy === 'direct') return '直连';
+  const policy = pmUserPolicy();
+  return policy ? `策略 ${policy}` : '默认路由';
+}
 function pmRequest(account, path, extra) {
   const p = pmSigned(account, extra);
   const query = Object.keys(p).map(k => `${encodeURIComponent(k)}=${encodeURIComponent(p[k])}`).join('&');
-  return $task.fetch({ url: PM_HOST + path + '?' + query, method: 'GET', headers: pmHeaders(account), opts: { policy: account.policy || '𝑷𝒓𝒐𝒙𝒚', hints: false, redirection: true } }).then(resp => {
+  const opts = { hints: false, redirection: true };
+  const policy = account.policy === 'direct' ? 'direct' : pmUserPolicy();
+  if (policy) opts.policy = policy;
+  return $task.fetch({ url: PM_HOST + path + '?' + query, method: 'GET', headers: pmHeaders(account), opts }).then(resp => {
     let obj;
     try { obj = JSON.parse(resp.body || '{}'); } catch (_) { throw new Error(`HTTP ${resp.statusCode}，响应不是 JSON`); }
     if (resp.statusCode !== 200) throw new Error(`HTTP ${resp.statusCode}`);
@@ -174,28 +190,21 @@
 }
 
 async function pmBalance(id, account, store) {
-  if (account.policy) return pmRequest(account, 'queryBalanceAndBonus');
-  let result;
   try {
-    result = await pmRequest(account, 'queryBalanceAndBonus');
-    account.policy = '𝑷𝒓𝒐𝒙𝒚';
+    return await pmRequest(account, 'queryBalanceAndBonus');
   } catch (e) {
-    if (e.code !== 100008) throw e;
+    if (e.code !== 100008 || account.policy === 'direct') throw e;
     account.policy = 'direct';
-    const result = await pmRequest(account, 'queryBalanceAndBonus');
     store[id].policy = 'direct';
     pmSave(store);
-    return result;
+    return pmRequest(account, 'queryBalanceAndBonus');
   }
-  store[id].policy = account.policy;
-  pmSave(store);
-  return result;
 }
 async function pmExecute(id, account, store) {
   const label = account.label || id;
   const messages = [];
   const before = await pmBalance(id, account, store);
-  messages.push(`出口：${account.policy === 'direct' ? '直连' : '代理'}`);
+  messages.push(`出口：${pmPolicyLabel(account)}`);
   messages.push(`余额：${before.balance} Coins`);
   if (before.isallowcheckin) {
     try {
@@ -239,7 +248,12 @@
   for (let i = 0; i < ids.length; i++) {
     const account = store[ids[i]];
     try { output.push(await pmExecute(ids[i], account, store)); }
-    catch (e) { output.push(`${account.label || ids[i]}\n失败：${pmError(e)}\n请冷启动 App 并重新进入「我的」页更新 CK`); }
+    catch (e) {
+      const reason = e && e.code
+        ? `请求失败（retcode ${e.code}）：${pmError(e)}`
+        : `网络请求失败：${pmError(e)}（检查 QX 运行状态与节点/策略，非 CK 失效）`;
+      output.push(`${account.label || ids[i]}\n出口：${pmPolicyLabel(account)}\n${reason}`);
+    }
     if (i + 1 < ids.length) await pmSleep(3000);
   }
   pmNotify(`执行完成（${ids.length} 个账号）`, output.join('\n——————\n'));
@@ -266,10 +280,13 @@
     });
     const store = pmLoad();
     const id = pmAccountId(raw);
-    const isNew = !store[id];
-    store[id] = { raw, headers, ua, label: pmDecode(raw.email), updatedAt: Date.now() };
+    const old = store[id];
+    const account = { raw, headers, ua, label: pmDecode(raw.email), updatedAt: Date.now() };
+    if (old && old.policy) account.policy = old.policy;
+    store[id] = account;
     pmSave(store);
-    pmNotify(isNew ? '新版 CK 已获取' : '新版 CK 已更新', `${store[id].label}\n账号数：${Object.keys(store).length}\n原始请求头：已保存`);
+    if (!old) pmNotify('CK 已获取', `${account.label}\n账号数：${Object.keys(store).length}`);
+    else console.log(`[PingMe] CK 已静默更新：${account.label}`);
   } catch (e) { pmNotify('CK 获取失败', pmError(e)); }
   $done({});
 } else {

```
</details>
- 处理 res/parsed/ZenmoFeiShi/js/pingme.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,13 +1,14 @@
-//2026/12/17  15:55
+//2026/12/22  13:26
 /*
 @Name：PingMe 每日签到与视频奖励
 @Author：TG@ZenMoFiShi
+@Version：1.0.1
 [rewrite_local]
-^https:\/\/api\.pingmeapp\.net\/app\/(queryBalanceAndBonus|getProfile|getInviteCode|queryInviteInfo) url script-request-header https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/pingme.js
-^https:\/\/api\.pingmeapp\.net\/app\/getInviteCode url script-response-body https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/pingme.js
+^https:\/\/api\.pingmeapp\.net\/app\/(queryBalanceAndBonus|getProfile|getInviteCode|queryInviteInfo) url script-request-header https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/pingme.js?v=1.0.1
+^https:\/\/api\.pingmeapp\.net\/app\/getInviteCode url script-response-body https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/pingme.js?v=1.0.1
 
 [task_local]
-25 8 * * * https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/pingme.js, tag=PingMe签到与5次视频, require-devices=18784FD7C73A, enabled=true
+25 8 * * * https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/pingme.js?v=1.0.1, tag=PingMe签到与5次视频, require-devices=18784FD7C73A, enabled=true
 
 [MITM]
 hostname = api.pingmeapp.net
@@ -272,19 +273,38 @@
   return (err && (err.error || err.message)) || String(err || '未知错误');
 }
 
+function pmUserPolicy() {
+  try {
+    const env = (typeof $environment !== 'undefined' && $environment
+      .variables) || {};
+    const value = env.policy || $prefs.valueForKey('pingme_qx_policy') || '';
+    return String(value || '').trim();
+  } catch (_) {
+    return '';
+  }
+}
+
+function pmPolicyLabel(account) {
+  if (account && account.policy === 'direct') return '直连';
+  const policy = pmUserPolicy();
+  return policy ? `策略 ${policy}` : '默认路由';
+}
+
 function pmRequest(account, path, extra) {
   const p = pmSigned(account, extra);
   const query = Object.keys(p).map(k =>
     `${encodeURIComponent(k)}=${encodeURIComponent(p[k])}`).join('&');
+  const opts = {
+    hints: false,
+    redirection: true
+  };
+  const policy = account.policy === 'direct' ? 'direct' : pmUserPolicy();
+  if (policy) opts.policy = policy;
   return $task.fetch({
     url: PM_HOST + path + '?' + query,
     method: 'GET',
     headers: pmHeaders(account),
-    opts: {
-      policy: account.policy || '𝑷𝒓𝒐𝒙𝒚',
-      hints: false,
-      redirection: true
-    }
+    opts
   }).then(resp => {
     let obj;
     try {
@@ -335,28 +355,21 @@
 }
 
 async function pmBalance(id, account, store) {
-  if (account.policy) return pmRequest(account, 'queryBalanceAndBonus');
-  let result;
   try {
-    result = await pmRequest(account, 'queryBalanceAndBonus');
-    account.policy = '𝑷𝒓𝒐𝒙𝒚';
+    return await pmRequest(account, 'queryBalanceAndBonus');
   } catch (e) {
-    if (e.code !== 100008) throw e;
+    if (e.code !== 100008 || account.policy === 'direct') throw e;
     account.policy = 'direct';
-    const result = await pmRequest(account, 'queryBalanceAndBonus');
     store[id].policy = 'direct';
     pmSave(store);
-    return result;
+    return pmRequest(account, 'queryBalanceAndBonus');
   }
-  store[id].policy = account.policy;
-  pmSave(store);
-  return result;
 }
 async function pmExecute(id, account, store) {
   const label = account.label || id;
   const messages = [];
   const before = await pmBalance(id, account, store);
-  messages.push(`出口：${account.policy === 'direct' ? '直连' : '代理'}`);
+  messages.push(`出口：${pmPolicyLabel(account)}`);
   messages.push(`余额：${before.balance} Coins`);
   if (before.isallowcheckin) {
     try {
@@ -416,8 +429,11 @@
     try {
       output.push(await pmExecute(ids[i], account, store));
     } catch (e) {
+      const reason = e && e.code ?
+        `请求失败（retcode ${e.code}）：${pmError(e)}` :
+        `网络请求失败：${pmError(e)}（检查 QX 运行状态与节点/策略，非 CK 失效）`;
       output.push(
-        `${account.label || ids[i]}\n失败：${pmError(e)}\n请冷启动 App 并重新进入「我的」页更新 CK`
+        `${account.label || ids[i]}\n出口：${pmPolicyLabel(account)}\n${reason}`
         );
     }
     if (i + 1 < ids.length) await pmSleep(3000);
@@ -449,17 +465,20 @@
     });
     const store = pmLoad();
     const id = pmAccountId(raw);
-    const isNew = !store[id];
-    store[id] = {
+    const old = store[id];
+    const account = {
       raw,
       headers,
       ua,
       label: pmDecode(raw.email),
       updatedAt: Date.now()
     };
+    if (old && old.policy) account.policy = old.policy;
+    store[id] = account;
     pmSave(store);
-    pmNotify(isNew ? '新版 CK 已获取' : '新版 CK 已更新',
-      `${store[id].label}\n账号数：${Object.keys(store).length}\n原始请求头：已保存`);
+    if (!old) pmNotify('CK 已获取',
+      `${account.label}\n账号数：${Object.keys(store).length}`);
+    else console.log(`[PingMe] CK 已静默更新：${account.label}`);
   } catch (e) {
     pmNotify('CK 获取失败', pmError(e));
   }

```
</details>
- 原始 res/source/ZenmoFeiShi/js/wetalk.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,13 +1,14 @@
-//2026/12/17  15:55
+//2026/12/22  13:26
 /*
 @Name：WeTalk 每日签到与视频奖励
 @Author：TG@ZenMoFiShi
+@Version：1.0.1
 [rewrite_local]
-^https:\/\/api\.wetalkapp\.com\/app\/(queryBalanceAndBonus|getProfile|getInviteCode|queryInviteInfo) url script-request-header https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/wetalk.js
-^https:\/\/api\.wetalkapp\.com\/app\/getInviteCode url script-response-body https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/wetalk.js
+^https:\/\/api\.wetalkapp\.com\/app\/(queryBalanceAndBonus|getProfile|getInviteCode|queryInviteInfo) url script-request-header https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/wetalk.js?v=1.0.1
+^https:\/\/api\.wetalkapp\.com\/app\/getInviteCode url script-response-body https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/wetalk.js?v=1.0.1
 
 [task_local]
-55 8 * * * https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/wetalk.js, tag=WeTalk签到与5次视频, require-devices=18784FD7C73A, enabled=true
+55 8 * * * https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/wetalk.js?v=1.0.1, tag=WeTalk签到与5次视频, require-devices=18784FD7C73A, enabled=true
 
 [MITM]
 hostname = api.wetalkapp.com
@@ -144,10 +145,25 @@
 function wtError(err) {
   return (err && (err.error || err.message)) || String(err || '未知错误');
 }
+function wtUserPolicy() {
+  try {
+    const env = (typeof $environment !== 'undefined' && $environment.variables) || {};
+    const value = env.policy || $prefs.valueForKey('wetalk_qx_policy') || '';
+    return String(value || '').trim();
+  } catch (_) { return ''; }
+}
+function wtPolicyLabel(account) {
+  if (account && account.policy === 'direct') return '直连';
+  const policy = wtUserPolicy();
+  return policy ? `策略 ${policy}` : '默认路由';
+}
 function wtRequest(account, path, extra) {
   const p = wtSigned(account, extra);
   const query = Object.keys(p).map(k => `${encodeURIComponent(k)}=${encodeURIComponent(p[k])}`).join('&');
-  return $task.fetch({ url: WT_HOST + path + '?' + query, method: 'GET', headers: wtHeaders(account), opts: { policy: account.policy || '𝑷𝒓𝒐𝒙𝒚', hints: false, redirection: true } }).then(resp => {
+  const opts = { hints: false, redirection: true };
+  const policy = account.policy === 'direct' ? 'direct' : wtUserPolicy();
+  if (policy) opts.policy = policy;
+  return $task.fetch({ url: WT_HOST + path + '?' + query, method: 'GET', headers: wtHeaders(account), opts }).then(resp => {
     let obj;
     try { obj = JSON.parse(resp.body || '{}'); } catch (_) { throw new Error(`HTTP ${resp.statusCode}，响应不是 JSON`); }
     if (resp.statusCode !== 200) throw new Error(`HTTP ${resp.statusCode}`);
@@ -174,28 +190,21 @@
 }
 
 async function wtBalance(id, account, store) {
-  if (account.policy) return wtRequest(account, 'queryBalanceAndBonus');
-  let result;
   try {
-    result = await wtRequest(account, 'queryBalanceAndBonus');
-    account.policy = '𝑷𝒓𝒐𝒙𝒚';
+    return await wtRequest(account, 'queryBalanceAndBonus');
   } catch (e) {
-    if (e.code !== 100008) throw e;
+    if (e.code !== 100008 || account.policy === 'direct') throw e;
     account.policy = 'direct';
-    const result = await wtRequest(account, 'queryBalanceAndBonus');
     store[id].policy = 'direct';
     wtSave(store);
-    return result;
+    return wtRequest(account, 'queryBalanceAndBonus');
   }
-  store[id].policy = account.policy;
-  wtSave(store);
-  return result;
 }
 async function wtExecute(id, account, store) {
   const label = account.label || id;
   const messages = [];
   const before = await wtBalance(id, account, store);
-  messages.push(`出口：${account.policy === 'direct' ? '直连' : '代理'}`);
+  messages.push(`出口：${wtPolicyLabel(account)}`);
   messages.push(`余额：${before.balance} Coins`);
   if (before.isallowcheckin) {
     try {
@@ -239,7 +248,12 @@
   for (let i = 0; i < ids.length; i++) {
     const account = store[ids[i]];
     try { output.push(await wtExecute(ids[i], account, store)); }
-    catch (e) { output.push(`${account.label || ids[i]}\n失败：${wtError(e)}\n请冷启动 App 并重新进入「我的」页更新 CK`); }
+    catch (e) {
+      const reason = e && e.code
+        ? `请求失败（retcode ${e.code}）：${wtError(e)}`
+        : `网络请求失败：${wtError(e)}（检查 QX 运行状态与节点/策略，非 CK 失效）`;
+      output.push(`${account.label || ids[i]}\n出口：${wtPolicyLabel(account)}\n${reason}`);
+    }
     if (i + 1 < ids.length) await wtSleep(3000);
   }
   wtNotify(`执行完成（${ids.length} 个账号）`, output.join('\n——————\n'));
@@ -266,10 +280,13 @@
     });
     const store = wtLoad();
     const id = wtAccountId(raw);
-    const isNew = !store[id];
-    store[id] = { raw, headers, ua, label: wtDecode(raw.email), updatedAt: Date.now() };
+    const old = store[id];
+    const account = { raw, headers, ua, label: wtDecode(raw.email), updatedAt: Date.now() };
+    if (old && old.policy) account.policy = old.policy;
+    store[id] = account;
     wtSave(store);
-    wtNotify(isNew ? '新版 CK 已获取' : '新版 CK 已更新', `${store[id].label}\n账号数：${Object.keys(store).length}\n原始请求头：已保存`);
+    if (!old) wtNotify('CK 已获取', `${account.label}\n账号数：${Object.keys(store).length}`);
+    else console.log(`[WeTalk] CK 已静默更新：${account.label}`);
   } catch (e) { wtNotify('CK 获取失败', wtError(e)); }
   $done({});
 } else {

```
</details>
- 处理 res/parsed/ZenmoFeiShi/js/wetalk.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,13 +1,14 @@
-//2026/12/17  15:55
+//2026/12/22  13:26
 /*
 @Name：WeTalk 每日签到与视频奖励
 @Author：TG@ZenMoFiShi
+@Version：1.0.1
 [rewrite_local]
-^https:\/\/api\.wetalkapp\.com\/app\/(queryBalanceAndBonus|getProfile|getInviteCode|queryInviteInfo) url script-request-header https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/wetalk.js
-^https:\/\/api\.wetalkapp\.com\/app\/getInviteCode url script-response-body https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/wetalk.js
+^https:\/\/api\.wetalkapp\.com\/app\/(queryBalanceAndBonus|getProfile|getInviteCode|queryInviteInfo) url script-request-header https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/wetalk.js?v=1.0.1
+^https:\/\/api\.wetalkapp\.com\/app\/getInviteCode url script-response-body https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/wetalk.js?v=1.0.1
 
 [task_local]
-55 8 * * * https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/wetalk.js, tag=WeTalk签到与5次视频, require-devices=18784FD7C73A, enabled=true
+55 8 * * * https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/wetalk.js?v=1.0.1, tag=WeTalk签到与5次视频, require-devices=18784FD7C73A, enabled=true
 
 [MITM]
 hostname = api.wetalkapp.com
@@ -272,19 +273,38 @@
   return (err && (err.error || err.message)) || String(err || '未知错误');
 }
 
+function wtUserPolicy() {
+  try {
+    const env = (typeof $environment !== 'undefined' && $environment
+      .variables) || {};
+    const value = env.policy || $prefs.valueForKey('wetalk_qx_policy') || '';
+    return String(value || '').trim();
+  } catch (_) {
+    return '';
+  }
+}
+
+function wtPolicyLabel(account) {
+  if (account && account.policy === 'direct') return '直连';
+  const policy = wtUserPolicy();
+  return policy ? `策略 ${policy}` : '默认路由';
+}
+
 function wtRequest(account, path, extra) {
   const p = wtSigned(account, extra);
   const query = Object.keys(p).map(k =>
     `${encodeURIComponent(k)}=${encodeURIComponent(p[k])}`).join('&');
+  const opts = {
+    hints: false,
+    redirection: true
+  };
+  const policy = account.policy === 'direct' ? 'direct' : wtUserPolicy();
+  if (policy) opts.policy = policy;
   return $task.fetch({
     url: WT_HOST + path + '?' + query,
     method: 'GET',
     headers: wtHeaders(account),
-    opts: {
-      policy: account.policy || '𝑷𝒓𝒐𝒙𝒚',
-      hints: false,
-      redirection: true
-    }
+    opts
   }).then(resp => {
     let obj;
     try {
@@ -335,28 +355,21 @@
 }
 
 async function wtBalance(id, account, store) {
-  if (account.policy) return wtRequest(account, 'queryBalanceAndBonus');
-  let result;
   try {
-    result = await wtRequest(account, 'queryBalanceAndBonus');
-    account.policy = '𝑷𝒓𝒐𝒙𝒚';
+    return await wtRequest(account, 'queryBalanceAndBonus');
   } catch (e) {
-    if (e.code !== 100008) throw e;
+    if (e.code !== 100008 || account.policy === 'direct') throw e;
     account.policy = 'direct';
-    const result = await wtRequest(account, 'queryBalanceAndBonus');
     store[id].policy = 'direct';
     wtSave(store);
-    return result;
+    return wtRequest(account, 'queryBalanceAndBonus');
   }
-  store[id].policy = account.policy;
-  wtSave(store);
-  return result;
 }
 async function wtExecute(id, account, store) {
   const label = account.label || id;
   const messages = [];
   const before = await wtBalance(id, account, store);
-  messages.push(`出口：${account.policy === 'direct' ? '直连' : '代理'}`);
+  messages.push(`出口：${wtPolicyLabel(account)}`);
   messages.push(`余额：${before.balance} Coins`);
   if (before.isallowcheckin) {
     try {
@@ -416,8 +429,11 @@
     try {
       output.push(await wtExecute(ids[i], account, store));
     } catch (e) {
+      const reason = e && e.code ?
+        `请求失败（retcode ${e.code}）：${wtError(e)}` :
+        `网络请求失败：${wtError(e)}（检查 QX 运行状态与节点/策略，非 CK 失效）`;
       output.push(
-        `${account.label || ids[i]}\n失败：${wtError(e)}\n请冷启动 App 并重新进入「我的」页更新 CK`
+        `${account.label || ids[i]}\n出口：${wtPolicyLabel(account)}\n${reason}`
         );
     }
     if (i + 1 < ids.length) await wtSleep(3000);
@@ -449,17 +465,20 @@
     });
     const store = wtLoad();
     const id = wtAccountId(raw);
-    const isNew = !store[id];
-    store[id] = {
+    const old = store[id];
+    const account = {
       raw,
       headers,
       ua,
       label: wtDecode(raw.email),
       updatedAt: Date.now()
     };
+    if (old && old.policy) account.policy = old.policy;
+    store[id] = account;
     wtSave(store);
-    wtNotify(isNew ? '新版 CK 已获取' : '新版 CK 已更新',
-      `${store[id].label}\n账号数：${Object.keys(store).length}\n原始请求头：已保存`);
+    if (!old) wtNotify('CK 已获取',
+      `${account.label}\n账号数：${Object.keys(store).length}`);
+    else console.log(`[WeTalk] CK 已静默更新：${account.label}`);
   } catch (e) {
     wtNotify('CK 获取失败', wtError(e));
   }

```
</details>
