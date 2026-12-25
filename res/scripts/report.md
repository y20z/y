生成时间：2026-12-26 06:11:55（北京时间 UTC+8）

## 统计

目录 24 · 资源 975 · 插件 206 · 脚本 548 · 其他 221
新增 2 · 更新 12 · 删除 12 · 无变化 949
下载失败 0 · 写入失败 0 · 格式化失败 0 · 上游空文件 0

## 异常

无

## 更新

- 原始 res/source/Hey-sayiwanna/js/AmapPure.v6.js · 删除成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,279 +0,0 @@
-/*
- * Hey高德地图！v5（适配高德地图 17.06.0）
- *
- * 脚本 v6（模块仍是 v5，没真机确认前不升）：有的账号首页会多一排「设置家 / 设置单位」，是多收了一张出行预测卡，只留常去地点那张。
- * v5：修首页偶尔闪一下「探索本地」（美食 / 酒店 / 景点… 六个格子 +「网络不畅，请稍后重试」）。
- *   原因：从别的页面回到首页时，App 会单独刷新一次首页（ajx_refresh_type=2_4、back_home_qs=1），
- *   服务器有时只回一句 code 60001、没有任何卡片；我们又去掉了信息流，首页下面就空了，
- *   App 把空出来的地方换成自带的「探索本地」兜底画面，等下一次整页刷新（约 4 秒后）才消失。
- *   现在：每次正常的首页数据处理完存一份，碰到这种空的 60001 回应，就把上一份原样回给 App，首页保持不变。
- * v4：对照树先生（GitHub ishowshu/qx 的 amap-new.snippet）补漏：
- *   - 首页地图上的「足迹·探寻曾经留下的回忆」弹窗、推荐地点 / 个性推荐气泡、资产卡（main-page-aiqs 的 mapBizList）；
- *   - 首页顶部通知横幅里的投放广告（main-page-assets 里编号带 LBA 的消息，如「出行记录已生成！点击查看」），
- *     系统消息、路况、事故报警等照常；
- *   - 打车页弹窗、底部横幅、附近景点推荐（content_info 的 popup / banner / c3DiversionCard）；
- *   - 订单详情、搜索、导航路线页的几个纯推广接口在模块里本地回空（见模块 Map Local）。
- * v3：启动提速只改了订阅文件里的规则（见模块 [Rule]），脚本和 v2 相同（v3 未单独推送，并入 v4）。
- * v2：打车页「会员专属里程活动」（vip_exchange：每日签到得里程、限时秒杀、里程兑换）也去掉，只留 V6 尊享会员卡。
- * Surge / Egern / Loon / Quantumult X 通用
- *
- * 只处理下面几个接口，其余请求原样放行。导航、路线、搜索、打车下单、公交、定位、离线地图、探索页一律不碰。
- *
- * 1. 首页（ai.amap.com/v1/ai_rec/home_qs，推送流 text/event-stream，一条事件 = 首页一张卡）
- *    留：功能图标下面的「设置家 / 设置单位 / 常去地点」（NestCard）、导航接续卡（QSLocalCardContainer）。
- *    去：「帮我叫一辆空气清新的车」打车卡（C2TaxiBizContainer）、天气和「打车惊喜优惠券」双列卡、
- *        扫街榜 / 城市动态信息流（WaterfallContainer：double_feed / content_center_feed）；
- *        并去掉「下一页」标记，往下滑不再加载信息流。
- *    功能图标那几排在另一个接口（scene/recommend），不动。
- *
- * 2. 打车页
- *    promotion-web/resource/home：banner 只留 vip（V6 尊享会员），
- *      去掉 union（活动专区）、coupon（直减套餐）、ad（顺风车出行有礼等轮播横幅）、vip_exchange（会员专属里程活动，v2）。
- *    promotion-web/resource：「省钱套餐超值购」券包弹窗（popup_list）清空。
- *    boss/car/order/content_info：顶部「7.80 元购 4 张 5 元直减券」横条（skin）、下单前弹窗、权益卡置空；
- *      两排功能图标（金刚位 kingTool*）、安全提示、协议链接不动。
- *
- * 0. 开屏广告：splash_screen 固定回「没有开屏」（Surge 用 Map Local，Loon / QX 由本脚本在请求阶段回应）。
- *
- * 3. 我的页（shield/dsp/profile/index/nodefaasv3 的 cardList）
- *    去：达人任务（MineMemberRecommendTaskCard）、好友动态（UserCircleCard）、啾啾环游记等活动卡
- *       （PopularActivitiesCard）、最底下信息流（ContentCenterFeedCard），以及排序在达人任务之后的所有卡。
- *    留：足迹、编辑资料、语音包 / 我的车、订单 · 收藏 · 待评价 · 钱包卡券这一排。
- */
-const IS_QX = typeof $task !== "undefined";
-
-// ---------- 1. 首页推送流 ----------
-const DROP_CARD = { C2TaxiBizContainer: 1, WaterfallContainer: 1 };
-const DROP_SUB = { c2_default: 1, double_feed: 1, content_center_feed: 1 };
-
-function homeStream(text) {
-  const blocks = text.split("\n\n");
-  let changed = false;
-  const kept = [];
-  let seenSpot = false;
-  for (const blk of blocks) {
-    const lines = blk.split("\n");
-    const di = lines.findIndex((l) => l.startsWith("data: "));
-    if (di < 0) { kept.push(blk); continue; }
-    let ev;
-    try { ev = JSON.parse(lines[di].slice(6)); } catch (_) { kept.push(blk); continue; }
-    if (!ev || typeof ev !== "object") { kept.push(blk); continue; }
-    if (isFeedCard(ev.component)) { changed = true; continue; }
-    // v6：有的账号会多收一张「去 xx · 42 公里 · 导航」的出行预测卡（也叫 NestCard），在 17.06 上会画成第二排「设置家 / 设置单位」，
-    //     看着像重叠。只留带常去地点（freqSpot）的那一张，而且只留一张。
-    const nest = nestKind(ev.component);
-    if (nest === "other" || (nest === "spot" && seenSpot)) { changed = true; continue; }
-    if (nest === "spot") seenSpot = true;
-    if ("next_page_num" in ev) {
-      delete ev.next_page_num;
-      lines[di] = "data: " + JSON.stringify(ev);
-      kept.push(lines.join("\n"));
-      changed = true;
-      continue;
-    }
-    kept.push(blk);
-  }
-  return changed ? kept.join("\n\n") : null;
-}
-
-// v5：回首页时偶尔拿到只有 code 60001、没有卡片的空回应 → 用上一份正常首页顶上
-const HOME_CACHE_KEY = "HeyAmap_home_qs_last";
-const HOME_CACHE_MAX_AGE = 12 * 3600 * 1000;
-function storeRead(k) {
-  try { return IS_QX ? $prefs.valueForKey(k) : $persistentStore.read(k); } catch (_) { return null; }
-}
-function storeWrite(v, k) {
-  try { return IS_QX ? $prefs.setValueForKey(v, k) : $persistentStore.write(v, k); } catch (_) { return false; }
-}
-function homeHasCards(text) {
-  return /"card_id"\s*:\s*"(?:NestCard|QSLocalCardContainer)"/.test(text) || /"NestCard"/.test(text);
-}
-function homeIsEmptyError(text) {
-  return /"code"\s*:\s*"60001"/.test(text) && !homeHasCards(text) && text.length < 20000;
-}
-function homeRemember(text) {
-  if (!homeHasCards(text)) return;
-  storeWrite(JSON.stringify({ t: Date.now(), body: text }), HOME_CACHE_KEY);
-}
-function homeReplay() {
-  const raw = storeRead(HOME_CACHE_KEY);
-  if (!raw) return null;
-  try {
-    const o = JSON.parse(raw);
-    if (!o || typeof o.body !== "string" || !o.t || Date.now() - o.t > HOME_CACHE_MAX_AGE) return null;
-    return o.body;
-  } catch (_) { return null; }
-}
-
-function nestKind(comp) {
-  const mods = comp && comp.data && comp.data.data && comp.data.data.modules;
-  if (!mods || typeof mods !== "object") return null;
-  let nest = null;
-  for (const k in mods) {
-    const m = mods[k];
-    if (!m || m.card_id !== "NestCard") continue;
-    nest = /"freqSpot"|"scrollButton"/.test(JSON.stringify(m)) ? "spot" : "other";
-    if (nest === "spot") return nest;
-  }
-  return nest;
-}
-
-function isFeedCard(comp) {
-  if (!comp || typeof comp !== "object") return false;
-  const d = comp.data;
-  if (!d || typeof d !== "object") return false;
-  if (DROP_SUB[d.sub_type] || DROP_SUB[d.module_type] || d.module_type === "qs_feeds") return true;
-  const mods = d.data && d.data.modules;
-  if (mods && typeof mods === "object") {
-    for (const k in mods) {
-      const m = mods[k];
-      if (m && DROP_CARD[m.card_id]) return true;
-    }
-  }
-  return false;
-}
-
-// ---------- 2. 打车页 ----------
-const TAXI_KEEP_BANNER = { vip: 1 };
-
-function taxiHome(j) {
-  const b = j.data && j.data.banner && j.data.banner.data;
-  if (!b || !Array.isArray(b.banner)) return false;
-  const before = b.banner.length;
-  b.banner = b.banner.filter((x) => x && TAXI_KEEP_BANNER[x.banner_type]);
-  let changed = b.banner.length !== before;
-  const cf = b.config;
-  if (cf && typeof cf === "object") {
-    for (const k of ["first", "second", "third"]) {
-      if (!Array.isArray(cf[k])) continue;
-      const v = cf[k].filter((t) => TAXI_KEEP_BANNER[t]);
-      if (v.length !== cf[k].length) { cf[k] = v; changed = true; }
-    }
-  }
-  return changed;
-}
-
-function taxiPopup(j) {
-  const p = j.data && j.data.popup;
-  if (!p || typeof p !== "object") return false;
-  let changed = false;
-  if (Array.isArray(p.popup_list) && p.popup_list.length) { p.popup_list = []; changed = true; }
-  if (Array.isArray(p.dataList)) {
-    for (const it of p.dataList) {
-      const pr = it && it.protocol;
-      if (pr && Array.isArray(pr.popup_list) && pr.popup_list.length) { pr.popup_list = []; changed = true; }
-    }
-  }
-  return changed;
-}
-
-function taxiContent(j) {
-  const L = j.data && j.data.lubanData;
-  if (!L || typeof L !== "object") return false;
-  let changed = false;
-  for (const k of ["skin", "beforeOrderPopup", "benefitsCard"]) {
-    if (k in L && L[k] != null) { L[k] = null; changed = true; }
-  }
-  // v4：打车页弹窗、底部横幅
-  for (const k of ["popup", "banner"]) {
-    const x = L[k];
-    if (x && Array.isArray(x.dataList) && x.dataList.length) { x.dataList = []; changed = true; }
-  }
-  // v4：附近景点推荐
-  const M = j.data.matrixData;
-  const c3 = M && M.c3DiversionCard;
-  if (c3 && Array.isArray(c3.dataList) && c3.dataList.length) { c3.dataList = []; changed = true; }
-  return changed;
-}
-
-// ---------- 4. 首页地图图层和顶部通知（v4） ----------
-const MAP_BIZ_DROP = { FootPrintNewCityDialog: 1, PoiRecommendVirtualCard: 1, PersonalRecommendVirtualCard: 1, UserAssetsVirtualCard: 1 };
-
-function homeMapBiz(j) {
-  const d = j.data;
-  if (!d || !Array.isArray(d.mapBizList)) return false;
-  const v = d.mapBizList.filter((x) => !(x && MAP_BIZ_DROP[x.dataKey]));
-  if (v.length === d.mapBizList.length) return false;
-  d.mapBizList = v;
-  return true;
-}
-
-function homeNotice(j) {
-  const p = j.data && j.data.pull3;
-  if (!p || !Array.isArray(p.msgs)) return false;
-  const v = p.msgs.filter((m) => !(m && (/:LBA:/.test(String(m.id || "")) || String(m.is_ad) === "1")));
-  if (v.length === p.msgs.length) return false;
-  p.msgs = v;
-  return true;
-}
-
-// ---------- 3. 我的页 ----------
-const MINE_DROP = /^(?:MineMemberRecommendTaskCard|UserCircleCard|PopularActivitiesCard|ContentCenterFeedCard)/;
-
-function minePage(j) {
-  const list = j.data && j.data.cardList;
-  if (!Array.isArray(list)) return false;
-  // 达人任务的排序值：比它还靠后的卡一律去掉（以后服务器新加的活动卡也一样）
-  let cut = null;
-  for (const c of list) {
-    if (c && /^MineMemberRecommendTaskCard/.test(c.dataType || c.dataKey || "") && typeof c.weight === "number") {
-      cut = cut === null ? c.weight : Math.max(cut, c.weight);
-    }
-  }
-  const v = list.filter((c) => {
-    if (!c) return false;
-    const t = String(c.dataType || "") + " " + String(c.dataKey || "");
-    if (MINE_DROP.test(c.dataType || "") || MINE_DROP.test(c.dataKey || "")) return false;
-    if (cut !== null && typeof c.weight === "number" && c.weight <= cut) return false;
-    return !!t;
-  });
-  if (v.length === list.length) return false;
-  j.data.cardList = v;
-  return true;
-}
-
-// ---------- 入口 ----------
-const SPLASH_NONE = '{"result":"false","code":"7","message":"Not found.","version":"1.0","data":{}}';
-
-(() => {
-  const pass = () => (IS_QX ? $done({}) : $done());
-  // 开屏广告（Loon / QX 请求阶段本地回应；Surge 用模块里的 Map Local，内容一样）：固定回「没有开屏」，和没投放时服务器回的一模一样
-  if (typeof $response === "undefined" || !$response) {
-    const u = ($request && $request.url) || "";
-    if (!/\/ws\/valueadded\/alimama\/splash_screen/.test(u)) return pass();
-    const headers = { "Content-Type": "application/json" };
-    return IS_QX
-      ? $done({ status: "HTTP/1.1 200 OK", headers, body: SPLASH_NONE })
-      : $done({ response: { status: 200, headers, body: SPLASH_NONE } });
-  }
-  const url = ($request && $request.url) || "";
-  const body = $response.body;
-  if (typeof body !== "string" || !body) return pass();
-
-  try {
-    if (/\/v1\/ai_rec\/home_qs(?:\?|$)/.test(url)) {
-      if (homeIsEmptyError(body)) {
-        const last = homeReplay();
-        return last ? $done({ body: last }) : pass();
-      }
-      const out = homeStream(body);
-      homeRemember(out === null ? body : out);
-      return out === null ? pass() : $done({ body: out });
-    }
-
-    let j;
-    try { j = JSON.parse(body); } catch (_) { return pass(); }
-    if (!j || typeof j !== "object") return pass();
-
-    let changed = false;
-    if (/\/ws\/promotion-web\/resource\/home(?:\?|$)/.test(url)) changed = taxiHome(j);
-    else if (/\/ws\/promotion-web\/resource(?:\?|$)/.test(url)) changed = taxiPopup(j);
-    else if (/\/ws\/boss\/car\/order\/content_info(?:\?|$)/.test(url)) changed = taxiContent(j);
-    else if (/\/ws\/shield\/dsp\/profile\/index\/nodefaasv3(?:\?|$)/.test(url)) changed = minePage(j);
-    else if (/\/ws\/faas\/amap-navigation\/main-page-aiqs(?:\?|$)/.test(url)) changed = homeMapBiz(j);
-    else if (/\/ws\/faas\/amap-navigation\/main-page-assets(?:\?|$)/.test(url)) changed = homeNotice(j);
-    return changed ? $done({ body: JSON.stringify(j) }) : pass();
-  } catch (_) {
-    return pass();
-  }
-})();

```
</details>
- 处理 res/parsed/Hey-sayiwanna/js/AmapPure.v6.js · 删除成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,386 +0,0 @@
-/*
- * Hey高德地图！v5（适配高德地图 17.06.0）
- *
- * 脚本 v6（模块仍是 v5，没真机确认前不升）：有的账号首页会多一排「设置家 / 设置单位」，是多收了一张出行预测卡，只留常去地点那张。
- * v5：修首页偶尔闪一下「探索本地」（美食 / 酒店 / 景点… 六个格子 +「网络不畅，请稍后重试」）。
- *   原因：从别的页面回到首页时，App 会单独刷新一次首页（ajx_refresh_type=2_4、back_home_qs=1），
- *   服务器有时只回一句 code 60001、没有任何卡片；我们又去掉了信息流，首页下面就空了，
- *   App 把空出来的地方换成自带的「探索本地」兜底画面，等下一次整页刷新（约 4 秒后）才消失。
- *   现在：每次正常的首页数据处理完存一份，碰到这种空的 60001 回应，就把上一份原样回给 App，首页保持不变。
- * v4：对照树先生（GitHub ishowshu/qx 的 amap-new.snippet）补漏：
- *   - 首页地图上的「足迹·探寻曾经留下的回忆」弹窗、推荐地点 / 个性推荐气泡、资产卡（main-page-aiqs 的 mapBizList）；
- *   - 首页顶部通知横幅里的投放广告（main-page-assets 里编号带 LBA 的消息，如「出行记录已生成！点击查看」），
- *     系统消息、路况、事故报警等照常；
- *   - 打车页弹窗、底部横幅、附近景点推荐（content_info 的 popup / banner / c3DiversionCard）；
- *   - 订单详情、搜索、导航路线页的几个纯推广接口在模块里本地回空（见模块 Map Local）。
- * v3：启动提速只改了订阅文件里的规则（见模块 [Rule]），脚本和 v2 相同（v3 未单独推送，并入 v4）。
- * v2：打车页「会员专属里程活动」（vip_exchange：每日签到得里程、限时秒杀、里程兑换）也去掉，只留 V6 尊享会员卡。
- * Surge / Egern / Loon / Quantumult X 通用
- *
- * 只处理下面几个接口，其余请求原样放行。导航、路线、搜索、打车下单、公交、定位、离线地图、探索页一律不碰。
- *
- * 1. 首页（ai.amap.com/v1/ai_rec/home_qs，推送流 text/event-stream，一条事件 = 首页一张卡）
- *    留：功能图标下面的「设置家 / 设置单位 / 常去地点」（NestCard）、导航接续卡（QSLocalCardContainer）。
- *    去：「帮我叫一辆空气清新的车」打车卡（C2TaxiBizContainer）、天气和「打车惊喜优惠券」双列卡、
- *        扫街榜 / 城市动态信息流（WaterfallContainer：double_feed / content_center_feed）；
- *        并去掉「下一页」标记，往下滑不再加载信息流。
- *    功能图标那几排在另一个接口（scene/recommend），不动。
- *
- * 2. 打车页
- *    promotion-web/resource/home：banner 只留 vip（V6 尊享会员），
- *      去掉 union（活动专区）、coupon（直减套餐）、ad（顺风车出行有礼等轮播横幅）、vip_exchange（会员专属里程活动，v2）。
- *    promotion-web/resource：「省钱套餐超值购」券包弹窗（popup_list）清空。
- *    boss/car/order/content_info：顶部「7.80 元购 4 张 5 元直减券」横条（skin）、下单前弹窗、权益卡置空；
- *      两排功能图标（金刚位 kingTool*）、安全提示、协议链接不动。
- *
- * 0. 开屏广告：splash_screen 固定回「没有开屏」（Surge 用 Map Local，Loon / QX 由本脚本在请求阶段回应）。
- *
- * 3. 我的页（shield/dsp/profile/index/nodefaasv3 的 cardList）
- *    去：达人任务（MineMemberRecommendTaskCard）、好友动态（UserCircleCard）、啾啾环游记等活动卡
- *       （PopularActivitiesCard）、最底下信息流（ContentCenterFeedCard），以及排序在达人任务之后的所有卡。
- *    留：足迹、编辑资料、语音包 / 我的车、订单 · 收藏 · 待评价 · 钱包卡券这一排。
- */
-const IS_QX = typeof $task !== "undefined";
-
-// ---------- 1. 首页推送流 ----------
-const DROP_CARD = {
-  C2TaxiBizContainer: 1,
-  WaterfallContainer: 1
-};
-const DROP_SUB = {
-  c2_default: 1,
-  double_feed: 1,
-  content_center_feed: 1
-};
-
-function homeStream(text) {
-  const blocks = text.split("\n\n");
-  let changed = false;
-  const kept = [];
-  let seenSpot = false;
-  for (const blk of blocks) {
-    const lines = blk.split("\n");
-    const di = lines.findIndex((l) => l.startsWith("data: "));
-    if (di < 0) {
-      kept.push(blk);
-      continue;
-    }
-    let ev;
-    try {
-      ev = JSON.parse(lines[di].slice(6));
-    } catch (_) {
-      kept.push(blk);
-      continue;
-    }
-    if (!ev || typeof ev !== "object") {
-      kept.push(blk);
-      continue;
-    }
-    if (isFeedCard(ev.component)) {
-      changed = true;
-      continue;
-    }
-    // v6：有的账号会多收一张「去 xx · 42 公里 · 导航」的出行预测卡（也叫 NestCard），在 17.06 上会画成第二排「设置家 / 设置单位」，
-    //     看着像重叠。只留带常去地点（freqSpot）的那一张，而且只留一张。
-    const nest = nestKind(ev.component);
-    if (nest === "other" || (nest === "spot" && seenSpot)) {
-      changed = true;
-      continue;
-    }
-    if (nest === "spot") seenSpot = true;
-    if ("next_page_num" in ev) {
-      delete ev.next_page_num;
-      lines[di] = "data: " + JSON.stringify(ev);
-      kept.push(lines.join("\n"));
-      changed = true;
-      continue;
-    }
-    kept.push(blk);
-  }
-  return changed ? kept.join("\n\n") : null;
-}
-
-// v5：回首页时偶尔拿到只有 code 60001、没有卡片的空回应 → 用上一份正常首页顶上
-const HOME_CACHE_KEY = "HeyAmap_home_qs_last";
-const HOME_CACHE_MAX_AGE = 12 * 3600 * 1000;
-
-function storeRead(k) {
-  try {
-    return IS_QX ? $prefs.valueForKey(k) : $persistentStore.read(k);
-  } catch (_) {
-    return null;
-  }
-}
-
-function storeWrite(v, k) {
-  try {
-    return IS_QX ? $prefs.setValueForKey(v, k) : $persistentStore.write(v, k);
-  } catch (_) {
-    return false;
-  }
-}
-
-function homeHasCards(text) {
-  return /"card_id"\s*:\s*"(?:NestCard|QSLocalCardContainer)"/.test(text) ||
-    /"NestCard"/.test(text);
-}
-
-function homeIsEmptyError(text) {
-  return /"code"\s*:\s*"60001"/.test(text) && !homeHasCards(text) && text
-    .length < 20000;
-}
-
-function homeRemember(text) {
-  if (!homeHasCards(text)) return;
-  storeWrite(JSON.stringify({
-    t: Date.now(),
-    body: text
-  }), HOME_CACHE_KEY);
-}
-
-function homeReplay() {
-  const raw = storeRead(HOME_CACHE_KEY);
-  if (!raw) return null;
-  try {
-    const o = JSON.parse(raw);
-    if (!o || typeof o.body !== "string" || !o.t || Date.now() - o.t >
-      HOME_CACHE_MAX_AGE) return null;
-    return o.body;
-  } catch (_) {
-    return null;
-  }
-}
-
-function nestKind(comp) {
-  const mods = comp && comp.data && comp.data.data && comp.data.data.modules;
-  if (!mods || typeof mods !== "object") return null;
-  let nest = null;
-  for (const k in mods) {
-    const m = mods[k];
-    if (!m || m.card_id !== "NestCard") continue;
-    nest = /"freqSpot"|"scrollButton"/.test(JSON.stringify(m)) ? "spot" :
-      "other";
-    if (nest === "spot") return nest;
-  }
-  return nest;
-}
-
-function isFeedCard(comp) {
-  if (!comp || typeof comp !== "object") return false;
-  const d = comp.data;
-  if (!d || typeof d !== "object") return false;
-  if (DROP_SUB[d.sub_type] || DROP_SUB[d.module_type] || d.module_type ===
-    "qs_feeds") return true;
-  const mods = d.data && d.data.modules;
-  if (mods && typeof mods === "object") {
-    for (const k in mods) {
-      const m = mods[k];
-      if (m && DROP_CARD[m.card_id]) return true;
-    }
-  }
-  return false;
-}
-
-// ---------- 2. 打车页 ----------
-const TAXI_KEEP_BANNER = {
-  vip: 1
-};
-
-function taxiHome(j) {
-  const b = j.data && j.data.banner && j.data.banner.data;
-  if (!b || !Array.isArray(b.banner)) return false;
-  const before = b.banner.length;
-  b.banner = b.banner.filter((x) => x && TAXI_KEEP_BANNER[x.banner_type]);
-  let changed = b.banner.length !== before;
-  const cf = b.config;
-  if (cf && typeof cf === "object") {
-    for (const k of ["first", "second", "third"]) {
-      if (!Array.isArray(cf[k])) continue;
-      const v = cf[k].filter((t) => TAXI_KEEP_BANNER[t]);
-      if (v.length !== cf[k].length) {
-        cf[k] = v;
-        changed = true;
-      }
-    }
-  }
-  return changed;
-}
-
-function taxiPopup(j) {
-  const p = j.data && j.data.popup;
-  if (!p || typeof p !== "object") return false;
-  let changed = false;
-  if (Array.isArray(p.popup_list) && p.popup_list.length) {
-    p.popup_list = [];
-    changed = true;
-  }
-  if (Array.isArray(p.dataList)) {
-    for (const it of p.dataList) {
-      const pr = it && it.protocol;
-      if (pr && Array.isArray(pr.popup_list) && pr.popup_list.length) {
-        pr.popup_list = [];
-        changed = true;
-      }
-    }
-  }
-  return changed;
-}
-
-function taxiContent(j) {
-  const L = j.data && j.data.lubanData;
-  if (!L || typeof L !== "object") return false;
-  let changed = false;
-  for (const k of ["skin", "beforeOrderPopup", "benefitsCard"]) {
-    if (k in L && L[k] != null) {
-      L[k] = null;
-      changed = true;
-    }
-  }
-  // v4：打车页弹窗、底部横幅
-  for (const k of ["popup", "banner"]) {
-    const x = L[k];
-    if (x && Array.isArray(x.dataList) && x.dataList.length) {
-      x.dataList = [];
-      changed = true;
-    }
-  }
-  // v4：附近景点推荐
-  const M = j.data.matrixData;
-  const c3 = M && M.c3DiversionCard;
-  if (c3 && Array.isArray(c3.dataList) && c3.dataList.length) {
-    c3.dataList = [];
-    changed = true;
-  }
-  return changed;
-}
-
-// ---------- 4. 首页地图图层和顶部通知（v4） ----------
-const MAP_BIZ_DROP = {
-  FootPrintNewCityDialog: 1,
-  PoiRecommendVirtualCard: 1,
-  PersonalRecommendVirtualCard: 1,
-  UserAssetsVirtualCard: 1
-};
-
-function homeMapBiz(j) {
-  const d = j.data;
-  if (!d || !Array.isArray(d.mapBizList)) return false;
-  const v = d.mapBizList.filter((x) => !(x && MAP_BIZ_DROP[x.dataKey]));
-  if (v.length === d.mapBizList.length) return false;
-  d.mapBizList = v;
-  return true;
-}
-
-function homeNotice(j) {
-  const p = j.data && j.data.pull3;
-  if (!p || !Array.isArray(p.msgs)) return false;
-  const v = p.msgs.filter((m) => !(m && (/:LBA:/.test(String(m.id || "")) ||
-    String(m.is_ad) === "1")));
-  if (v.length === p.msgs.length) return false;
-  p.msgs = v;
-  return true;
-}
-
-// ---------- 3. 我的页 ----------
-const MINE_DROP =
-  /^(?:MineMemberRecommendTaskCard|UserCircleCard|PopularActivitiesCard|ContentCenterFeedCard)/;
-
-function minePage(j) {
-  const list = j.data && j.data.cardList;
-  if (!Array.isArray(list)) return false;
-  // 达人任务的排序值：比它还靠后的卡一律去掉（以后服务器新加的活动卡也一样）
-  let cut = null;
-  for (const c of list) {
-    if (c && /^MineMemberRecommendTaskCard/.test(c.dataType || c.dataKey ||
-      "") && typeof c.weight === "number") {
-      cut = cut === null ? c.weight : Math.max(cut, c.weight);
-    }
-  }
-  const v = list.filter((c) => {
-    if (!c) return false;
-    const t = String(c.dataType || "") + " " + String(c.dataKey || "");
-    if (MINE_DROP.test(c.dataType || "") || MINE_DROP.test(c.dataKey || ""))
-      return false;
-    if (cut !== null && typeof c.weight === "number" && c.weight <= cut)
-      return false;
-    return !!t;
-  });
-  if (v.length === list.length) return false;
-  j.data.cardList = v;
-  return true;
-}
-
-// ---------- 入口 ----------
-const SPLASH_NONE =
-  '{"result":"false","code":"7","message":"Not found.","version":"1.0","data":{}}';
-
-(() => {
-  const pass = () => (IS_QX ? $done({}) : $done());
-  // 开屏广告（Loon / QX 请求阶段本地回应；Surge 用模块里的 Map Local，内容一样）：固定回「没有开屏」，和没投放时服务器回的一模一样
-  if (typeof $response === "undefined" || !$response) {
-    const u = ($request && $request.url) || "";
-    if (!/\/ws\/valueadded\/alimama\/splash_screen/.test(u)) return pass();
-    const headers = {
-      "Content-Type": "application/json"
-    };
-    return IS_QX ?
-      $done({
-        status: "HTTP/1.1 200 OK",
-        headers,
-        body: SPLASH_NONE
-      }) :
-      $done({
-        response: {
-          status: 200,
-          headers,
-          body: SPLASH_NONE
-        }
-      });
-  }
-  const url = ($request && $request.url) || "";
-  const body = $response.body;
-  if (typeof body !== "string" || !body) return pass();
-
-  try {
-    if (/\/v1\/ai_rec\/home_qs(?:\?|$)/.test(url)) {
-      if (homeIsEmptyError(body)) {
-        const last = homeReplay();
-        return last ? $done({
-          body: last
-        }) : pass();
-      }
-      const out = homeStream(body);
-      homeRemember(out === null ? body : out);
-      return out === null ? pass() : $done({
-        body: out
-      });
-    }
-
-    let j;
-    try {
-      j = JSON.parse(body);
-    } catch (_) {
-      return pass();
-    }
-    if (!j || typeof j !== "object") return pass();
-
-    let changed = false;
-    if (/\/ws\/promotion-web\/resource\/home(?:\?|$)/.test(url)) changed =
-      taxiHome(j);
-    else if (/\/ws\/promotion-web\/resource(?:\?|$)/.test(url)) changed =
-      taxiPopup(j);
-    else if (/\/ws\/boss\/car\/order\/content_info(?:\?|$)/.test(url))
-      changed = taxiContent(j);
-    else if (/\/ws\/shield\/dsp\/profile\/index\/nodefaasv3(?:\?|$)/.test(
-      url)) changed = minePage(j);
-    else if (/\/ws\/faas\/amap-navigation\/main-page-aiqs(?:\?|$)/.test(url))
-      changed = homeMapBiz(j);
-    else if (/\/ws\/faas\/amap-navigation\/main-page-assets(?:\?|$)/.test(
-      url)) changed = homeNotice(j);
-    return changed ? $done({
-      body: JSON.stringify(j)
-    }) : pass();
-  } catch (_) {
-    return pass();
-  }
-})();

```
</details>
- 原始 res/source/Hey-sayiwanna/js/AmapPure.v7.js · 新增成功
- 处理 res/parsed/Hey-sayiwanna/js/AmapPure.v7.js · 新增成功
- 原始 res/source/Hey-sayiwanna/js/XianyuPure.v5.js · 删除成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,122 +0,0 @@
-(()=>{var re=Object.defineProperty;var Y=s=>{throw TypeError(s)};var oe=(s,e,a)=>e in s?re(s,e,{enumerable:!0,configurable:!0,writable:!0,value:a}):s[e]=a;var h=(s,e,a)=>oe(s,typeof e!="symbol"?e+"":e,a),U=(s,e,a)=>e.has(s)||Y("Cannot "+a);var u=(s,e,a)=>(U(s,e,"read from private field"),a?a.call(s):e.get(s)),v=(s,e,a)=>e.has(s)?Y("Cannot add the same private member more than once"):e instanceof WeakSet?e.add(s):e.set(s,a),I=(s,e,a,i)=>(U(s,e,"write to private field"),i?i.call(s,a):e.set(s,a),a),k=(s,e,a)=>(U(s,e,"access private method"),a);var w=(function(){let e=a=>a in globalThis;switch(!0){case e("$task"):return"Quantumult X";case e("$loon"):return"Loon";case e("$rocket"):return"Shadowrocket";case e("Egern"):return"Egern";case!!globalThis.$environment?.["surge-version"]:return"Surge";case!!globalThis.$environment?.["stash-version"]:return"Stash";case e("Cloudflare"):return"Worker";case!!globalThis.process?.versions?.node:return"Node.js";default:return}})();var T,E,B,g,c=class c{static error(...e){if(!(u(c,g)<1)){switch(w){case"Surge":case"Loon":case"Stash":case"Egern":case"Shadowrocket":case"Quantumult X":default:e=e.map(a=>`\u274C ${a}`);break;case"Worker":case"Node.js":e=e.map(a=>`\u274C ${a?.stack??a}`);break}c.log(...e)}}static info(...e){u(c,g)<3||(e=e.map(a=>`\u2139\uFE0F ${a}`),c.log(...e))}static get logLevel(){switch(u(c,g)){case 0:return"OFF";case 1:return"ERROR";case 2:return"WARN";case 3:default:return"INFO";case 4:return"DEBUG";case 5:return"ALL"}}static set logLevel(e){switch(typeof e){case"string":e=e.toLowerCase();break;case"number":break;default:e="warn";break}switch(e){case 0:case"off":I(c,g,0);break;case 1:case"error":I(c,g,1);break;case 2:case"warn":case"warning":default:I(c,g,2);break;case 3:case"info":I(c,g,3);break;case 4:case"debug":I(c,g,4);break;case 5:case"all":I(c,g,5);break}}static warn(...e){u(c,g)<2||(e=e.map(a=>`\u26A0\uFE0F ${a}`),c.log(...e))}};T=new WeakMap,E=new WeakMap,B=new WeakMap,g=new WeakMap,v(c,T,new Map([])),v(c,E,[]),v(c,B,new Map([])),h(c,"clear",()=>{}),h(c,"count",(e="default")=>{switch(u(c,T).has(e)){case!0:u(c,T).set(e,u(c,T).get(e)+1);break;case!1:u(c,T).set(e,0);break}c.log(`${e}: ${u(c,T).get(e)}`)}),h(c,"countReset",(e="default")=>{switch(u(c,T).has(e)){case!0:u(c,T).set(e,0),c.log(`${e}: ${u(c,T).get(e)}`);break;case!1:c.warn(`Counter "${e}" doesn\u2019t exist`);break}}),h(c,"debug",(...e)=>{u(c,g)<4||(e=e.map(a=>`\u{1F171}\uFE0F ${a}`),c.log(...e))}),h(c,"exception",(...e)=>c.error(...e)),h(c,"group",e=>u(c,E).unshift(e)),h(c,"groupEnd",()=>u(c,E).shift()),v(c,g,3),h(c,"log",(...e)=>{u(c,g)!==0&&(e=e.flatMap(a=>{switch(typeof a){case"object":return[JSON.stringify(a)];case"bigint":case"number":case"boolean":return[a.toString()];case"string":return a.split(/\r?\n/u);default:return[a]}}),u(c,E).forEach(a=>{e=e.map(i=>`  ${i}`),e.unshift(`\u25BC ${a}:`)}),e=["",...e],console.log(e.join(`
-`)))}),h(c,"time",(e="default")=>u(c,B).set(e,Date.now())),h(c,"timeEnd",(e="default")=>u(c,B).delete(e)),h(c,"timeLog",(e="default")=>{let a=u(c,B).get(e);a?c.log(`${e}: ${Date.now()-a}ms`):c.warn(`Timer "${e}" doesn\u2019t exist`)});var p=c;var R,N,x=class x{static escape(e){let a={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};return e.replace(/[&<>"']/g,i=>a[i])}static get(e={},a="",i=void 0){Array.isArray(a)||(a=x.toPath(a));let t=a.reduce((n,r)=>Object(n)[r],e);return t===void 0?i:t}static merge(e,...a){var i,t;if(e==null)return e;for(let n of a)if(n!=null)for(let r of Object.keys(n)){let o=n[r],d=e[r];switch(!0){case(k(i=x,R,N).call(i,o)&&k(t=x,R,N).call(t,d)):e[r]=x.merge(d,o);break;case(o instanceof Map&&d instanceof Map):if(o.size>0)for(let[f,y]of o)d.set(f,y);break;case(o instanceof Set&&d instanceof Set):if(o.size>0)for(let f of o)d.add(f);break;case(o instanceof Map&&o.size===0&&d!==void 0):case(o instanceof Set&&o.size===0&&d!==void 0):break;case o!==void 0:e[r]=o;break}}return e}static omit(e={},a=[]){return Array.isArray(a)||(a=[a.toString()]),a.forEach(i=>x.unset(e,i)),e}static pick(e={},a=[]){Array.isArray(a)||(a=[a.toString()]);let i=Object.entries(e).filter(([t,n])=>a.includes(t));return Object.fromEntries(i)}static set(e,a,i){return Array.isArray(a)||(a=x.toPath(a)),a.slice(0,-1).reduce((t,n,r)=>Object(t[n])===t[n]?t[n]:t[n]=/^\d+$/.test(a[r+1])?[]:{},e)[a[a.length-1]]=i,e}static toPath(e){return e.replace(/\[(\d+)\]/g,".$1").split(".").filter(Boolean)}static unescape(e){let a={"&amp;":"&","&lt;":"<","&gt;":">","&quot;":'"',"&#39;":"'"};return e.replace(/&amp;|&lt;|&gt;|&quot;|&#39;/g,i=>a[i])}static update(e,a,i){return x.set(e,a,i(x.get(e,a)))}static unset(e={},a=""){return Array.isArray(a)||(a=x.toPath(a)),a.reduce((t,n,r)=>r===a.length-1?(delete t[n],!0):Object(t)[n],e)}};R=new WeakSet,N=function(e){if(e===null||typeof e!="object")return!1;let a=Object.getPrototypeOf(e);return a===null||a===Object.prototype},v(x,R);var b=x;var m,F,G,V,j,q,S=class S{static parse(e){let a={};switch(typeof e){case"string":{let i=e.replace(/^\?/,"");if(!i)break;let t=Object.fromEntries(i.split("&").filter(Boolean).map(n=>{var f,y;let[r="",o=""]=n.split("=",2);return[k(f=S,m,q).call(f,r).replace(/\[([^\[\]]+)\]/g,".$1"),k(y=S,m,q).call(y,o).replace(/\"/g,"")]}));Object.keys(t).forEach(n=>b.set(a,n,t[n]));break}case"object":{if(e!==null){let i={};Object.keys(e).forEach(t=>b.set(i,t,e[t])),a=i}break}case"undefined":a={};break}return a}static stringify(e={}){if(!e||typeof e!="object")return"";let a=[];return Object.keys(e).forEach(i=>{var t;return k(t=S,m,F).call(t,e,i,a)}),a.length===0?"":a.map(([i,t])=>{var n,r,o;return`${k(r=S,m,j).call(r,k(n=S,m,G).call(n,i))}=${k(o=S,m,j).call(o,t)}`}).join("&")}};m=new WeakSet,F=function(e,a,i){var n;let t=b.get(e,a);if(t!==void 0){if(t===null){i.push([a,""]);return}if(Array.isArray(t)){t.forEach((r,o)=>{var d;r!==void 0&&k(d=S,m,F).call(d,e,`${a}[${o}]`,i)});return}if(k(n=S,m,V).call(n,t)){Object.keys(t).forEach(r=>{var o;return k(o=S,m,F).call(o,e,`${a}.${r}`,i)});return}i.push([a,String(t)])}},G=function(e){let[a,...i]=b.toPath(e);return i.reduce((t,n)=>/^\d+$/.test(n)?`${t}[${n}]`:`${t}.${n}`,a)},V=function(e){if(e===null||typeof e!="object"||Array.isArray(e))return!1;let a=Object.getPrototypeOf(e);return a===null||a===Object.prototype},j=function(e){return encodeURIComponent(e)},q=function(e){return decodeURIComponent(e.replace(/\+/g," "))},v(S,m);var z=S;p.debug("\u2611\uFE0F $argument"),globalThis.$argument=z.parse(globalThis.$argument),globalThis.$argument.LogLevel&&(p.logLevel=globalThis.$argument.LogLevel),p.debug("\u2705 $argument",`$argument: ${JSON.stringify(globalThis.$argument)}`);var X={100:"Continue",101:"Switching Protocols",102:"Processing",103:"Early Hints",200:"OK",201:"Created",202:"Accepted",203:"Non-Authoritative Information",204:"No Content",205:"Reset Content",206:"Partial Content",207:"Multi-Status",208:"Already Reported",226:"IM Used",300:"Multiple Choices",301:"Moved Permanently",302:"Found",304:"Not Modified",307:"Temporary Redirect",308:"Permanent Redirect",400:"Bad Request",401:"Unauthorized",402:"Payment Required",403:"Forbidden",404:"Not Found",405:"Method Not Allowed",406:"Not Acceptable",407:"Proxy Authentication Required",408:"Request Timeout",409:"Conflict",410:"Gone",411:"Length Required",412:"Precondition Failed",413:"Content Too Large",414:"URI Too Long",415:"Unsupported Media Type",416:"Range Not Satisfiable",417:"Expectation Failed",418:"I'm a teapot",421:"Misdirected Request",422:"Unprocessable Entity",423:"Locked",424:"Failed Dependency",425:"Too Early",426:"Upgrade Required",428:"Precondition Required",429:"Too Many Requests",431:"Request Header Fields Too Large",451:"Unavailable For Legal Reasons",500:"Internal Server Error",501:"Not Implemented",502:"Bad Gateway",503:"Service Unavailable",504:"Gateway Timeout",505:"HTTP Version Not Supported",506:"Variant Also Negotiates",507:"Insufficient Storage",508:"Loop Detected",510:"Not Extended",511:"Network Authentication Required"};function $(s={}){switch(w){case"Surge":s.policy&&b.set(s,"headers.X-Surge-Policy",s.policy),p.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!",`\u{1F55B} ${new Date().getTime()/1e3-$script.startTime} \u79D2`),$done(s);break;case"Loon":s.policy&&(s.node=s.policy),p.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!",`\u{1F55B} ${(new Date-$script.startTime)/1e3} \u79D2`),$done(s);break;case"Stash":s.policy&&b.set(s,"headers.X-Stash-Selected-Proxy",encodeURI(s.policy)),p.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!",`\u{1F55B} ${(new Date-$script.startTime)/1e3} \u79D2`),$done(s);break;case"Egern":p.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!"),$done(s);break;case"Shadowrocket":p.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!"),$done(s);break;case"Quantumult X":switch(s.policy&&b.set(s,"opts.policy",s.policy),s=b.pick(s,["status","url","headers","body","bodyBytes"]),typeof s.status){case"number":s.status=`HTTP/1.1 ${s.status} ${X[s.status]}`;break;case"string":case"undefined":break;default:throw new TypeError(`${Function.name}: \u53C2\u6570\u7C7B\u578B\u9519\u8BEF, status \u5FC5\u987B\u4E3A\u6570\u5B57\u6216\u5B57\u7B26\u4E32`)}s.body instanceof ArrayBuffer?(s.bodyBytes=s.body,s.body=void 0):ArrayBuffer.isView(s.body)?(s.bodyBytes=s.body.buffer.slice(s.body.byteOffset,s.body.byteLength+s.body.byteOffset),s.body=void 0):s.body&&(s.bodyBytes=void 0),p.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!"),$done(s);break;case"Worker":p.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!");break;case"Node.js":p.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!"),process.exit(1);break;default:p.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!");break}}var O,l=class l{static getItem(e,a=null){let i=a;switch(e.startsWith("@")){case!0:{let{key:t,path:n}=e.match(u(l,O))?.groups;e=t;let r=l.getItem(e,{});typeof r!="object"&&(r={}),i=b.get(r,n);try{i=JSON.parse(i)}catch{}break}default:switch(w){case"Surge":case"Loon":case"Stash":case"Egern":case"Shadowrocket":i=$persistentStore.read(e);break;case"Quantumult X":i=$prefs.valueForKey(e);break;case"Worker":l.data=l.data??{},i=l.data[e];break;case"Node.js":l.data=l.nodeBackend.load(l.dataFile),i=l.data?.[e];break;default:i=l.data?.[e]||null;break}try{i=JSON.parse(i)}catch{}break}return i??a}static setItem(e=new String,a=new String){let i=!1;switch(typeof a==="object"?a=JSON.stringify(a):a=String(a),e.startsWith("@")){case!0:{let{key:t,path:n}=e.match(u(l,O))?.groups;e=t;let r=l.getItem(e,{});typeof r!="object"&&(r={}),b.set(r,n,a),i=l.setItem(e,r);break}default:switch(w){case"Surge":case"Loon":case"Stash":case"Egern":case"Shadowrocket":i=$persistentStore.write(a,e);break;case"Quantumult X":i=$prefs.setValueForKey(a,e);break;case"Worker":l.data=l.data??{},l.data[e]=a,i=!0;break;case"Node.js":l.data=l.nodeBackend.load(l.dataFile),l.data[e]=a,l.nodeBackend.write(l.dataFile,l.data),i=!0;break;default:i=l.data?.[e]||null;break}break}return i}static removeItem(e){let a=!1;switch(e.startsWith("@")){case!0:{let{key:i,path:t}=e.match(u(l,O))?.groups;e=i;let n=l.getItem(e);typeof n!="object"&&(n={}),b.unset(n,t),a=l.setItem(e,n);break}default:switch(w){case"Surge":a=$persistentStore.write(null,e);break;case"Loon":case"Stash":case"Egern":case"Shadowrocket":a=!1;break;case"Quantumult X":a=$prefs.removeValueForKey(e);break;case"Worker":l.data=l.data??{},delete l.data[e],a=!0;break;case"Node.js":l.data=l.nodeBackend.load(l.dataFile),delete l.data[e],l.nodeBackend.write(l.dataFile,l.data),a=!0;break;default:a=!1;break}break}return a}static clear(){let e=!1;switch(w){case"Surge":case"Loon":case"Stash":case"Egern":case"Shadowrocket":e=!1;break;case"Quantumult X":e=$prefs.removeAllValues();break;case"Worker":l.data={},e=!0;break;case"Node.js":l.data=l.nodeBackend.load(l.dataFile),l.data={},l.nodeBackend.write(l.dataFile,l.data),e=!0;break;default:e=!1;break}return e}};O=new WeakMap,h(l,"data",null),h(l,"dataFile","box.dat"),h(l,"nodeBackend",null),v(l,O,/^@(?<key>[^.]+)(?:\.(?<path>.*))?$/);var M=l;var W=globalThis.$argument??{};function H(s,e,a){w==="Quantumult X"?$({status:s,headers:e,body:a}):$({response:{status:s,headers:e,body:a}})}p.logLevel="WARN";var ee="HeyXianyu_v3_Config",te=["\u5173\u6CE8","\u63A8\u8350"],ae=["\u65B0\u53D1","\u627E\u670D\u52A1","\u4EF7\u683C\u6307\u6570","\u6570\u7801","\u73A9\u8F66","\u624B\u673A","\u6237\u5916","\u7A7F\u642D","\u6BCD\u5A74","\u5BA0\u690D","\u6280\u80FD\u670D\u52A1","\u4F01\u4E1A\u7528\u54C1","\u5BB6\u7535","\u5305\u8868\u914D\u9970","\u56FE\u4E66\u5F71\u97F3","\u7F8E\u5986\u4E2A\u62A4","\u5BB6\u5177","\u5BB6\u5C45\u65E5\u7528","\u65F6\u5C1A\u9996\u9970","\u6587\u73A9","\u79DF\u623F","\u5BB6\u88C5","\u5DE5\u827A\u793C\u54C1","\u519C\u7528\u7269\u54C1","\u98DF\u54C1"];function P(s,e){if(s==null||s==="")return e;if(typeof s=="boolean")return s;let a=String(s).trim().toLowerCase();return a==="0"||a==="false"||a==="off"||a==="no"?!1:a==="1"||a==="true"||a==="on"||a==="yes"?!0:e}function ne(s){if(Array.isArray(s))return s.map(a=>String(a).trim()).filter(Boolean);if(s==null)return["\u5173\u6CE8","\u63A8\u8350","\u65B0\u53D1"];let e=String(s).trim();return!e||e==="\u5168\u90E8"||e.toLowerCase()==="all"||e==="*"?te.concat(ae):e.split(/[,，、;；|/+\s]+/).map(a=>a.trim()).filter(Boolean)}function ce(){let s=typeof W=="object"&&W?W:{},e=P(s.clean_top_bar??s.\u53BB\u9876\u90E8\u591A\u4F59\u680F\u76EE,!0),a={show_market:!e,show_circle:!e,show_recycle:!e,home_tabs:ne(s.home_tabs??s.\u9996\u9875\u4FDD\u7559\u6807\u7B7E??"\u5173\u6CE8/\u63A8\u8350/\u65B0\u53D1"),home_kk:P(s.home_kk??s.\u53BB\u9996\u9875\u91D1\u521A\u533A,!0),clean_search:P(s.clean_search??s.\u7CBE\u7B80\u641C\u7D22\u9875,!0),clean_detail_rec:P(s.clean_detail_rec??s.\u53BB\u8BE6\u60C5\u9875\u540C\u7C7B\u63A8\u8350,!1),clean_my:P(s.clean_my??s.\u7CBE\u7B80\u6211\u7684\u9875\u9762,!0),clean_pub:P(s.clean_pub??s.\u7CBE\u7B80\u53D1\u5E03\u9762\u677F,!0)};try{let i=M.getItem(ee);if(i&&typeof i=="object")return Object.assign(a,i);if(typeof i=="string"&&i.trim().startsWith("{"))return Object.assign(a,JSON.parse(i))}catch{}return a}function D(s){let e=s&&s.showInfo;return!e||typeof e!="object"?"":String(e.title||e.text||e.name||"").trim()}function J(s){if(!s||typeof s!="object")return!1;let e=s.template&&s.template.name?String(s.template.name):"";if(/advertise|_ad_|ad_card/i.test(e))return!0;let a=String(s.bizType||s.cardType||s.data&&(s.data.bizType||s.data.cardType)||"");return a==="AD"||a==="ad"}function Z(s,e){if(!Array.isArray(s)||s.length===0)return s;let a=s.filter(t=>{if(!t)return!1;let n=String(t.bizCode||""),r=D(t);return n==="main"||String(t.circleId)==="100"||r==="\u9996\u9875"?!0:n==="market"||r==="\u96C6\u5E02"?!!e.show_market:n==="IDLE_CIRCLE"||r==="\u5708\u5B50"?!!e.show_circle:n==="recycle"||r==="\u56DE\u6536"?!!e.show_recycle:!1}),i=a.length>0?a:[s[0]];for(let t of i)t&&t.showInfo&&typeof t.showInfo=="object"&&(t.showInfo.showDot="false",t.showInfo.rightTagImage&&typeof t.showInfo.rightTagImage=="object"&&(t.showInfo.rightTagImage={lightUrl:"",selectUrl:"",url:""}));return!i.some(t=>String(t.tabSelected)==="true")&&i[0]&&(i[0].tabSelected="true"),i}function _(s,e){if(!Array.isArray(s)||s.length===0)return s;let a=new Set(Array.isArray(e)?e:[]),i=new Set(te);for(let r of a)i.add(r);let t=s.filter(r=>{if(!r)return!1;let o=D(r),d=String(r.bizCode||"");return i.has(o)||i.has(d)||d==="home"});if(t.length===0){let r=s.find(o=>o&&(o.bizCode==="home"||D(o)==="\u63A8\u8350"));t=r?[r]:[s[0]]}if(!t.some(r=>String(r.tabSelected)==="true")&&t[0]){let r=t.find(o=>o.bizCode==="home"||D(o)==="\u63A8\u8350")||t[0];for(let o of t)o.tabSelected=o===r?"true":"false"}return t}function le(s){let e=JSON.stringify(s).replace(/</g,"\\u003c");return`<!DOCTYPE html>
-<html lang="zh-CN">
-<head>
-<meta charset="utf-8">
-<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
-<title>\u53BB\u5E7F\u544A\u8BBE\u7F6E</title>
-<style>
-:root{--bg:#f5f5f7;--card:#fff;--text:#1c1c1e;--sub:#8e8e93;--line:#ececee;--accent:#ffda44;--accent-t:#1c1c1e;--on:#34c759}
-@media(prefers-color-scheme:dark){:root{--bg:#000;--card:#1c1c1e;--text:#f2f2f7;--sub:#98989d;--line:#2c2c2e;--accent:#ffda44;--accent-t:#111;--on:#30d158}}
-*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
-html,body{margin:0;padding:0;background:var(--bg);color:var(--text);font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text",sans-serif;font-size:15px}
-.wrap{padding:calc(12px + env(safe-area-inset-top)) 14px calc(92px + env(safe-area-inset-bottom))}
-.subbar{display:flex;align-items:center;justify-content:space-between;margin:0 4px 12px;font-size:12px;color:var(--sub)}
-.ver{background:var(--card);color:var(--sub);padding:3px 9px;border-radius:99px;font-weight:600}
-.sec{font-size:13px;color:var(--sub);margin:16px 6px 8px;display:flex;justify-content:space-between;align-items:center;gap:8px}
-.card{background:var(--card);border-radius:14px;overflow:hidden}
-.row{display:flex;align-items:center;justify-content:space-between;padding:13px 15px;border-bottom:1px solid var(--line)}
-.row:last-child{border-bottom:none}
-.row .t{font-weight:500}.row .d{font-size:12px;color:var(--sub);margin-top:2px}
-.sw{position:relative;width:48px;height:28px;flex:0 0 48px}
-.sw input{opacity:0;width:0;height:0}
-.sl{position:absolute;inset:0;background:#d1d1d6;border-radius:28px;transition:.2s;cursor:pointer}
-.sl:before{content:"";position:absolute;width:24px;height:24px;left:2px;top:2px;background:#fff;border-radius:50%;transition:.2s;box-shadow:0 1px 3px rgba(0,0,0,.2)}
-input:checked+.sl{background:var(--on)}
-input:checked+.sl:before{transform:translateX(20px)}
-.chips{display:flex;flex-wrap:wrap;gap:8px;padding:14px}
-.chip{padding:7px 13px;border-radius:99px;font-size:13px;background:var(--bg);color:var(--text);border:1px solid var(--line);cursor:pointer;user-select:none}
-.chip.on{background:var(--accent);color:var(--accent-t);border-color:var(--accent);font-weight:600}
-.mini-btns{display:flex;gap:8px;flex-shrink:0}
-.mini{border:none;background:var(--card);color:var(--text);font-size:12px;padding:4px 10px;border-radius:8px;cursor:pointer}
-.bar{position:fixed;left:0;right:0;bottom:0;padding:12px 14px calc(12px + env(safe-area-inset-bottom));background:var(--card);border-top:1px solid var(--line);display:flex;gap:10px;z-index:20}
-.btn{flex:1;height:44px;border:none;border-radius:12px;font-size:15px;font-weight:600;cursor:pointer}
-.btn.save{background:var(--accent);color:var(--accent-t)}
-.btn.rst{flex:0 0 96px;background:var(--bg);color:var(--text)}
-.toast{position:fixed;left:50%;top:45%;transform:translate(-50%,-50%);background:rgba(0,0,0,.82);color:#fff;padding:11px 18px;border-radius:12px;font-size:14px;display:none;z-index:99;text-align:center;max-width:82%}
-</style>
-</head>
-<body>
-<div class="wrap">
-<div class="subbar"><span>\u4FDD\u5B58\u540E\u5212\u6389\u95F2\u9C7C\u540E\u53F0\u91CD\u5F00\u5373\u53EF\u751F\u6548</span><span class="ver">Hey\u95F2\u9C7C\uFF01v5</span></div>
-
-<div class="sec"><span>\u9996\u9875\u9876\u680F\u4FDD\u7559\u680F\u76EE\uFF08\u300C\u9996\u9875\u300D\u9ED8\u8BA4\u5FC5\u7559\uFF09</span></div>
-<div class="card">
-  <label class="row"><div><div class="t">\u663E\u793A\u300C\u96C6\u5E02\u300D</div><div class="d">\u9876\u680F\u7B2C\u4E8C\u4E2A\u680F\u76EE\uFF08\u5E26\u7EA2\u5305\u89D2\u6807\uFF09</div></div><span class="sw"><input type="checkbox" id="show_market"><span class="sl"></span></span></label>
-  <label class="row"><div><div class="t">\u663E\u793A\u300C\u5708\u5B50\u300D</div><div class="d">\u9876\u680F\u7B2C\u4E09\u4E2A\u680F\u76EE</div></div><span class="sw"><input type="checkbox" id="show_circle"><span class="sl"></span></span></label>
-  <label class="row"><div><div class="t">\u663E\u793A\u300C\u56DE\u6536\u300D</div><div class="d">\u9876\u680F\u7B2C\u56DB\u4E2A\u680F\u76EE</div></div><span class="sw"><input type="checkbox" id="show_recycle"><span class="sl"></span></span></label>
-</div>
-
-<div class="sec">
-  <span>\u9996\u9875\u989D\u5916\u6807\u7B7E\uFF08\u300C\u5173\u6CE8 / \u63A8\u8350\u300D\u56FA\u5B9A\u5FC5\u7559\uFF09</span>
-  <div class="mini-btns">
-    <button class="mini" id="btnNoneTabs">\u5168\u4E0D\u9009</button>
-    <button class="mini" id="btnAllTabs">\u5168\u9009</button>
-  </div>
-</div>
-<div class="card"><div class="chips" id="tabChips"></div></div>
-
-<div class="sec"><span>\u51C0\u5316\u5F00\u5173</span></div>
-<div class="card">
-  <label class="row"><div><div class="t">\u53BB\u9996\u9875\u91D1\u521A\u533A</div><div class="d">\u9690\u85CF\u9996\u9875\u9876\u90E8\u5927\u56FE\u6807\u63A8\u5E7F\u533A</div></div><span class="sw"><input type="checkbox" id="home_kk"><span class="sl"></span></span></label>
-  <label class="row"><div><div class="t">\u7CBE\u7B80\u641C\u7D22\u9875\uFF08\u542B\u53BB AI\uFF09</div><div class="d">\u53BB\u9664\u641C\u7D22\u70ED\u8BCD\u3001\u70ED\u699C\u3001\u641C\u7D22\u53D1\u73B0\u53CA\u7ED3\u679C\u9875 AI \u6807\u7B7E</div></div><span class="sw"><input type="checkbox" id="clean_search"><span class="sl"></span></span></label>
-  <label class="row"><div><div class="t">\u53BB\u8BE6\u60C5\u9875\u5E95\u90E8\u540C\u7C7B\u63A8\u8350</div><div class="d">\u9690\u85CF\u5546\u54C1\u8BE6\u60C5\u9875\u5E95\u90E8\u300C\u731C\u4F60\u559C\u6B22 / \u901B\u4E86\u53C8\u901B\u300D\uFF08\u9ED8\u8BA4\u5173\uFF09</div></div><span class="sw"><input type="checkbox" id="clean_detail_rec"><span class="sl"></span></span></label>
-  <label class="row"><div><div class="t">\u7CBE\u7B80\u6211\u7684\u9875\u9762</div><div class="d">\u53BB\u9664\u731C\u4F60\u559C\u6B22\u3001\u56DE\u6536\u63A8\u5E7F\u4E0E\u95F2\u9C7C\u5E01\u5361\u7247\uFF08\u4FDD\u7559\u9876\u90E8\uFF09</div></div><span class="sw"><input type="checkbox" id="clean_my"><span class="sl"></span></span></label>
-  <label class="row"><div><div class="t">\u7CBE\u7B80\u53D1\u5E03\u9762\u677F</div><div class="d">\u9690\u85CF\u56DE\u6536\u3001\u5E9F\u54C1\u3001\u79DF\u623F\u3001\u626B\u7801\u5356\u4E66\u7B49\u975E\u4E8C\u624B\u5165\u53E3</div></div><span class="sw"><input type="checkbox" id="clean_pub"><span class="sl"></span></span></label>
-</div>
-</div>
-
-<div class="bar">
-  <button class="btn rst" id="btnReset">\u6062\u590D\u9ED8\u8BA4</button>
-  <button class="btn save" id="btnSave">\u4FDD\u5B58\u8BBE\u7F6E</button>
-</div>
-<div class="toast" id="toast"></div>
-
-<script>
-const OPT_TABS = ${JSON.stringify(ae)};
-const OPT_SET = new Set(OPT_TABS);
-let cfg = ${e};
-const boolKeys = ["show_market","show_circle","show_recycle","home_kk","clean_search","clean_detail_rec","clean_my","clean_pub"];
-let selectedTabs = new Set((Array.isArray(cfg.home_tabs) ? cfg.home_tabs : ["\u65B0\u53D1"]).filter(t => OPT_SET.has(t)));
-
-function showToast(msg){
-  const el=document.getElementById("toast");
-  el.textContent=msg;el.style.display="block";
-  clearTimeout(window._tt);
-  window._tt=setTimeout(()=>{el.style.display="none";},2200);
-}
-function render(){
-  for(const k of boolKeys){const el=document.getElementById(k);if(el)el.checked=!!cfg[k];}
-  const box=document.getElementById("tabChips");
-  box.innerHTML="";
-  for(const name of OPT_TABS){
-    const d=document.createElement("div");
-    d.className="chip"+(selectedTabs.has(name)?" on":"");
-    d.textContent=name;
-    d.onclick=()=>{
-      if(selectedTabs.has(name)) selectedTabs.delete(name);
-      else selectedTabs.add(name);
-      render();
-    };
-    box.appendChild(d);
-  }
-}
-document.getElementById("btnNoneTabs").onclick=()=>{selectedTabs=new Set();render();};
-document.getElementById("btnAllTabs").onclick=()=>{selectedTabs=new Set(OPT_TABS);render();};
-document.getElementById("btnReset").onclick=()=>{
-  cfg={show_market:false,show_circle:false,show_recycle:false,home_tabs:["\u5173\u6CE8","\u63A8\u8350","\u65B0\u53D1"],home_kk:true,clean_search:true,clean_detail_rec:false,clean_my:true,clean_pub:true};
-  selectedTabs=new Set(["\u65B0\u53D1"]);render();showToast("\u5DF2\u6062\u590D\u9ED8\u8BA4\uFF0C\u8BF7\u70B9\u4FDD\u5B58");
-};
-document.getElementById("btnSave").onclick=async()=>{
-  const out={home_tabs:["\u5173\u6CE8","\u63A8\u8350"].concat(OPT_TABS.filter(t=>selectedTabs.has(t)))};
-  for(const k of boolKeys){out[k]=!!document.getElementById(k).checked;}
-  try{
-    const r=await fetch("https://h5.m.goofish.com/hey-xianyu-settings/api/save",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(out)});
-    if(r.ok) showToast("\u5DF2\u4FDD\u5B58\uFF01\u5212\u6389\u95F2\u9C7C\u540E\u53F0\u91CD\u5F00\u5373\u53EF\u751F\u6548");
-    else showToast("\u4FDD\u5B58\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u6A21\u5757\u662F\u5426\u542F\u7528");
-  }catch(e){showToast("\u4FDD\u5B58\u5931\u8D25\uFF1A"+e);}
-};
-render();
-<\/script>
-</body>
-</html>`}(()=>{let s=typeof $request<"u"&&$request&&$request.url?$request.url:"",e=typeof $response<"u"&&$response!==null&&typeof $response.body<"u",a=ce();if(!e){if(s.includes("h5.m.goofish.com/hey-xianyu-settings/api/save")){try{let r=$request&&$request.body?String($request.body):"{}",o=JSON.parse(r);M.setItem(ee,o),H(200,{"Content-Type":"application/json;charset=utf-8"},JSON.stringify({ok:!0}))}catch(r){H(400,{"Content-Type":"application/json;charset=utf-8"},JSON.stringify({ok:!1,error:String(r)}))}return}if(s.includes("h5.m.goofish.com/hey-xianyu-settings")){H(200,{"Content-Type":"text/html;charset=utf-8","Cache-Control":"no-store"},le(a));return}$({});return}if(!$response.body){$({});return}let i;try{i=JSON.parse($response.body)}catch{$({});return}if(!i||typeof i!="object"||!i.data||typeof i.data!="object"){$({});return}let t=i.data,n=!1;if(s.includes("mtop.taobao.idlecommerce.splash.ads")||s.includes("mtop.taobao.idlecommerce.splash.async.ads"))t.adMap={},Array.isArray(t.dspList)&&(t.dspList=[]),t.spaceIdMap&&(t.spaceIdMap={}),t.realTimeAd&&delete t.realTimeAd,t.config&&typeof t.config=="object"&&(t.config.shake&&(t.config.shake={}),t.config.swipe&&(t.config.swipe={})),typeof t.hotStartInterval<"u"&&(t.hotStartInterval=86400),n=!0;else if(s.includes("mtop.taobao.idlehome.home.circle.list")){if(Array.isArray(t.headList)&&(t.headList=Z(t.headList,a),n=!0),t.next&&Array.isArray(t.next.headList)&&(t.next.headList=Z(t.next.headList,a),n=!0),Array.isArray(t.circleList)){t.circleList=_(t.circleList,a.home_tabs);let r=t.circleList.find(o=>String(o.tabSelected)==="true")||t.circleList[0];r&&r.circleId!==void 0&&(t.selectedCircleId=String(r.circleId)),n=!0}t.next&&Array.isArray(t.next.circleList)&&(t.next.circleList=_(t.next.circleList,a.home_tabs),n=!0)}else if(s.includes("mtop.taobao.idle.user.strategy.list"))Array.isArray(t.strategies)&&t.strategies.length>0&&(t.strategies=[],n=!0);else if(s.includes("mtop.taobao.idle.user.strategy.get"))t.strategy&&typeof t.strategy=="object"&&Object.keys(t.strategy).length>0&&(t.strategy={},n=!0);else if(s.includes("mtop.taobao.idlehome.home.nextfresh")){if(Array.isArray(t.sections)){let r=t.sections.length;t.sections=t.sections.filter(o=>!J(o)),t.sections.length!==r&&(n=!0)}a.home_kk&&(Array.isArray(t.homeTopList)&&t.homeTopList.length>0&&(t.homeTopList=[],n=!0),t.widgetReturnDO&&(delete t.widgetReturnDO,n=!0))}else if(s.includes("mtop.taobao.idle.local.home/")){if(Array.isArray(t.sections)){let r=t.sections.length;t.sections=t.sections.filter(o=>!J(o)),t.sections.length!==r&&(n=!0)}}else if(s.includes("mtop.idle.user.page.my.adapter")){let r={clickParam:{arg1:"Entry",args:{id:"999",needExp:"false"}},targetUrl:"https://h5.m.goofish.com/hey-xianyu-settings",exContent:{icon:"https://gw.alicdn.com/imgextra/i1/O1CN013u2pVl1RBwHUDoJIf_!!6000000002074-2-tps-66-66.png",id:999,title:"\u53BB\u5E7F\u544A\u8BBE\u7F6E"}};if(a.clean_my&&Array.isArray(t.ability)&&t.ability.includes("feeds")&&(t.ability=t.ability.filter(o=>o!=="feeds"),n=!0),t.container&&Array.isArray(t.container.sections)){let o=new Set(["\u95F2\u9C7C\u5C0F\u6CD5\u5EAD","\u5B89\u5168\u4E2D\u5FC3","\u95F2\u9C7C\u516C\u7EA6","\u5BA2\u670D\u4E2D\u5FC3","\u5E2E\u52A9\u4E0E\u5BA2\u670D"]),d=[];for(let f of t.container.sections){if(!f||typeof f!="object")continue;let y=f.template&&f.template.name?String(f.template.name):"";if(y==="my_fy26_user_info"||y==="my_fy26_trade"){d.push(f);continue}if(!(a.clean_my&&y==="my_fy26_recycle")&&!(a.clean_my&&!y&&f.item&&(f.item.card||f.item.coin))){if(y==="my_fy26_tools"){let A=f.item?.tool?.exContent?.tools;if(Array.isArray(A)){let L=[];for(let C of A){let se=Array.isArray(C)?C:[C];for(let K of se){let ie=String(K?.exContent?.title||"");(!a.clean_my||o.has(ie))&&L.push(K)}}let Q=L.findIndex(C=>String(C?.exContent?.title||"")==="\u95F2\u9C7C\u5C0F\u6CD5\u5EAD");Q>=0?L.splice(Q+1,0,r):L.push(r),f.item.tool.exContent.tools=[L],d.push(f),n=!0;continue}}d.push(f)}}t.container.sections=d,n=!0}}else if(s.includes("mtop.taobao.idle.item.buy.feeds")){if(a.clean_my)t.sections=[],t.nextPage=!1,t.feedsCount=0,n=!0;else if(Array.isArray(t.sections)){let r=t.sections.length;t.sections=t.sections.filter(o=>J(o)?!1:String(o.data&&o.data.bizType||o.bizType||"")!=="resell"),t.sections.length!==r&&(n=!0)}}else if(s.includes("mtop.taobao.idle.awesome.detail.unit")){let r=t.flowData?.floating?.components;if(Array.isArray(r)){let o=[];for(let d of r){if(d&&d.data&&Array.isArray(d.data.bizItems)){let f=d.data.bizItems.length;if(d.data.bizItems=d.data.bizItems.filter(y=>{let A=String(y?.biz||"");return A!=="buyer_assistant"&&!/ai|agent|assistant/i.test(A)}),d.data.bizItems.length!==f&&(n=!0),d.data.bizItems.length===0)continue}o.push(d)}o.length!==r.length&&(t.flowData.floating.components=o,n=!0)}if(a.clean_detail_rec&&Array.isArray(t.flowData?.body?.sections)){let o=t.flowData.body.sections,d=[];for(let f of o){if(!f||!Array.isArray(f.components)||f.components.length===0){d.push(f);continue}let y=f.components.length,A=f.components.filter(L=>!/recommend/i.test(String(L?.render||"")));if(A.length!==y){if(n=!0,A.length===0)continue;f.components=A}d.push(f)}d.length!==o.length&&(t.flowData.body.sections=d,n=!0)}}else if(a.clean_search&&s.includes("mtop.taobao.idlemtopsearch.search/")){if(Array.isArray(t.tabList)){let r=t.tabList.length;t.tabList=t.tabList.filter(o=>!(!o||o.extra&&(o.extra.aiSeekQuerySessionKey||o.extra.aiSeekVersion)||/(?:^|_)AI(?:$|_)|AI_SEEK/i.test(String(o.searchTabType||""))||/AI/i.test(String(o.showName||"")))),t.tabList.length!==r&&(n=!0)}if(Array.isArray(t.resultList)){let r=t.resultList.length;t.resultList=t.resultList.filter(o=>{let d=String(o?.data?.template?.name||"");return!/advertise|_ad_|ai_seek|ai_card/i.test(d)}),t.resultList.length!==r&&(n=!0)}}else if(a.clean_search&&s.includes("mtop.taobao.idlemtopsearch.search.shade"))Array.isArray(t.singleShadeWords)&&(t.singleShadeWords=[]),t.multiWordsForMarquee="false",t.addActivatePage="false",typeof t.aiSeekSearchBoxVersion<"u"&&(t.aiSeekSearchBoxVersion=""),n=!0;else if(a.clean_search&&s.includes("mtop.taobao.idlemtopsearch.item.search.activate"))t.cardList=[],n=!0;else if(a.clean_search&&s.includes("mtop.taobao.idlemtopsearch.search.activate.tablist"))t.tabList=[],n=!0;else if(a.clean_search&&s.includes("mtop.taobao.idlemtopsearch.search.activate.trendlist"))t.resultList=[],n=!0;else if(a.clean_search&&s.includes("mtop.taobao.idlemtopsearch.search.discover"))t.resultList=[],t.hasNext=!1,n=!0;else if(s.includes("mtop.taobao.idle.ai.apps.buyer.agent.gray"))t.enabled="false",n=!0;else if(s.includes("mtop.taobao.idle.ai.apps.abtest.buyer.assistant.hit.check")){if(t.enableBuyerProfile="false",t.enablePop="false",t.enableSellerProfile="false",t.entryVisibility&&typeof t.entryVisibility=="object")for(let r of Object.keys(t.entryVisibility))t.entryVisibility[r]="false";n=!0}else if(s.includes("mtop.taobao.idlemessage.super.top.session.query"))t.sessionIds=[],t.aggregation="false",n=!0;else if(s.includes("mtop.taobao.idlemessage.session.sync")){if(Array.isArray(t.sessions)&&t.sessions.length>0){let r=t.sessions.length;t.sessions=t.sessions.filter(o=>{if(!o||!o.session)return!0;let d=String(o.session.sessionType||""),f=String(o.session.userInfo?.nick||"");return!(d==="25"||/闲鱼精选|帮买小助手|小闲鱼|AI助手|AI帮买/.test(f))}),t.sessions.length!==r&&(n=!0)}}else if(s.includes("mtop.taobao.idlemessage.profile.notice.list"))Array.isArray(t.result)&&(t.result=t.result.filter(r=>!r||r.type==="HELPER"||r.type==="REPLY"?!1:(Array.isArray(r.noticeList)&&(r.noticeList=r.noticeList.filter(o=>o&&o.key!=="ACT"&&o.key!=="BUY"&&o.key!=="SMART")),!0)),n=!0);else if(a.clean_pub&&s.includes("mtop.taobao.idle.publish.button.list")&&Array.isArray(t.publishButtonList)){let r=t.publishButtonList.length;t.publishButtonList=t.publishButtonList.filter(o=>o?!/回收|废品|免费送|租房|扫码卖书|质检/.test(String(o.title||"")+String(o.subTitle||"")):!1),t.publishButtonList.length!==r&&(n=!0)}$(n?{body:JSON.stringify(i)}:{})})();})();

```
</details>
- 处理 res/parsed/Hey-sayiwanna/js/XianyuPure.v5.js · 删除成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,1170 +0,0 @@
-(() => {
-  var re = Object.defineProperty;
-  var Y = s => {
-    throw TypeError(s)
-  };
-  var oe = (s, e, a) => e in s ? re(s, e, {
-    enumerable: !0,
-    configurable: !0,
-    writable: !0,
-    value: a
-  }) : s[e] = a;
-  var h = (s, e, a) => oe(s, typeof e != "symbol" ? e + "" : e, a),
-    U = (s, e, a) => e.has(s) || Y("Cannot " + a);
-  var u = (s, e, a) => (U(s, e, "read from private field"), a ? a.call(s) : e
-      .get(s)),
-    v = (s, e, a) => e.has(s) ? Y(
-      "Cannot add the same private member more than once") :
-    e instanceof WeakSet ? e.add(s) : e.set(s, a),
-    I = (s, e, a, i) => (U(s, e, "write to private field"), i ? i.call(s, a) :
-      e.set(s, a), a),
-    k = (s, e, a) => (U(s, e, "access private method"), a);
-  var w = (function() {
-    let e = a => a in globalThis;
-    switch (!0) {
-      case e("$task"):
-        return "Quantumult X";
-      case e("$loon"):
-        return "Loon";
-      case e("$rocket"):
-        return "Shadowrocket";
-      case e("Egern"):
-        return "Egern";
-      case !!globalThis.$environment?.["surge-version"]:
-        return "Surge";
-      case !!globalThis.$environment?.["stash-version"]:
-        return "Stash";
-      case e("Cloudflare"):
-        return "Worker";
-      case !!globalThis.process?.versions?.node:
-        return "Node.js";
-      default:
-        return
-    }
-  })();
-  var T, E, B, g, c = class c {
-    static error(...e) {
-      if (!(u(c, g) < 1)) {
-        switch (w) {
-          case "Surge":
-          case "Loon":
-          case "Stash":
-          case "Egern":
-          case "Shadowrocket":
-          case "Quantumult X":
-          default:
-            e = e.map(a => `\u274C ${a}`);
-            break;
-          case "Worker":
-          case "Node.js":
-            e = e.map(a => `\u274C ${a?.stack??a}`);
-            break
-        }
-        c.log(...e)
-      }
-    }
-    static info(...e) {
-      u(c, g) < 3 || (e = e.map(a => `\u2139\uFE0F ${a}`), c.log(...e))
-    }
-    static get logLevel() {
-      switch (u(c, g)) {
-        case 0:
-          return "OFF";
-        case 1:
-          return "ERROR";
-        case 2:
-          return "WARN";
-        case 3:
-        default:
-          return "INFO";
-        case 4:
-          return "DEBUG";
-        case 5:
-          return "ALL"
-      }
-    }
-    static set logLevel(e) {
-      switch (typeof e) {
-        case "string":
-          e = e.toLowerCase();
-          break;
-        case "number":
-          break;
-        default:
-          e = "warn";
-          break
-      }
-      switch (e) {
-        case 0:
-        case "off":
-          I(c, g, 0);
-          break;
-        case 1:
-        case "error":
-          I(c, g, 1);
-          break;
-        case 2:
-        case "warn":
-        case "warning":
-        default:
-          I(c, g, 2);
-          break;
-        case 3:
-        case "info":
-          I(c, g, 3);
-          break;
-        case 4:
-        case "debug":
-          I(c, g, 4);
-          break;
-        case 5:
-        case "all":
-          I(c, g, 5);
-          break
-      }
-    }
-    static warn(...e) {
-      u(c, g) < 2 || (e = e.map(a => `\u26A0\uFE0F ${a}`), c.log(...e))
-    }
-  };
-  T = new WeakMap, E = new WeakMap, B = new WeakMap, g = new WeakMap, v(c, T,
-      new Map([])), v(c, E, []), v(c, B, new Map([])), h(c, "clear",
-  () => {}), h(c, "count", (e = "default") => {
-      switch (u(c, T).has(e)) {
-        case !0:
-          u(c, T).set(e, u(c, T).get(e) + 1);
-          break;
-        case !1:
-          u(c, T).set(e, 0);
-          break
-      }
-      c.log(`${e}: ${u(c,T).get(e)}`)
-    }), h(c, "countReset", (e = "default") => {
-      switch (u(c, T).has(e)) {
-        case !0:
-          u(c, T).set(e, 0), c.log(`${e}: ${u(c,T).get(e)}`);
-          break;
-        case !1:
-          c.warn(`Counter "${e}" doesn\u2019t exist`);
-          break
-      }
-    }), h(c, "debug", (...e) => {
-      u(c, g) < 4 || (e = e.map(a => `\u{1F171}\uFE0F ${a}`), c.log(...e))
-    }), h(c, "exception", (...e) => c.error(...e)), h(c, "group", e => u(c, E)
-      .unshift(e)), h(c, "groupEnd", () => u(c, E).shift()), v(c, g, 3), h(c,
-      "log", (...e) => {
-        u(c, g) !== 0 && (e = e.flatMap(a => {
-          switch (typeof a) {
-            case "object":
-              return [JSON.stringify(a)];
-            case "bigint":
-            case "number":
-            case "boolean":
-              return [a.toString()];
-            case "string":
-              return a.split(/\r?\n/u);
-            default:
-              return [a]
-          }
-        }), u(c, E).forEach(a => {
-          e = e.map(i => `  ${i}`), e.unshift(`\u25BC ${a}:`)
-        }), e = ["", ...e], console.log(e.join(`
-`)))
-      }), h(c, "time", (e = "default") => u(c, B).set(e, Date.now())), h(c,
-      "timeEnd", (e = "default") => u(c, B).delete(e)), h(c, "timeLog", (e =
-      "default") => {
-      let a = u(c, B).get(e);
-      a ? c.log(`${e}: ${Date.now()-a}ms`) : c.warn(
-        `Timer "${e}" doesn\u2019t exist`)
-    });
-  var p = c;
-  var R, N, x = class x {
-    static escape(e) {
-      let a = {
-        "&": "&amp;",
-        "<": "&lt;",
-        ">": "&gt;",
-        '"': "&quot;",
-        "'": "&#39;"
-      };
-      return e.replace(/[&<>"']/g, i => a[i])
-    }
-    static get(e = {}, a = "", i = void 0) {
-      Array.isArray(a) || (a = x.toPath(a));
-      let t = a.reduce((n, r) => Object(n)[r], e);
-      return t === void 0 ? i : t
-    }
-    static merge(e, ...a) {
-      var i, t;
-      if (e == null) return e;
-      for (let n of a)
-        if (n != null)
-          for (let r of Object.keys(n)) {
-            let o = n[r],
-              d = e[r];
-            switch (!0) {
-              case (k(i = x, R, N).call(i, o) && k(t = x, R, N).call(t,
-                d)):
-                e[r] = x.merge(d, o);
-                break;
-              case (o instanceof Map && d instanceof Map):
-                if (o.size > 0)
-                  for (let [f, y] of o) d.set(f, y);
-                break;
-              case (o instanceof Set && d instanceof Set):
-                if (o.size > 0)
-                  for (let f of o) d.add(f);
-                break;
-              case (o instanceof Map && o.size === 0 && d !== void 0):
-              case (o instanceof Set && o.size === 0 && d !== void 0):
-                break;
-              case o !== void 0:
-                e[r] = o;
-                break
-            }
-          }
-      return e
-    }
-    static omit(e = {}, a = []) {
-      return Array.isArray(a) || (a = [a.toString()]), a.forEach(i => x
-        .unset(e, i)), e
-    }
-    static pick(e = {}, a = []) {
-      Array.isArray(a) || (a = [a.toString()]);
-      let i = Object.entries(e).filter(([t, n]) => a.includes(t));
-      return Object.fromEntries(i)
-    }
-    static set(e, a, i) {
-      return Array.isArray(a) || (a = x.toPath(a)), a.slice(0, -1).reduce(
-        (t, n, r) => Object(t[n]) === t[n] ? t[n] : t[n] = /^\d+$/.test(
-          a[r + 1]) ? [] : {}, e)[a[a.length - 1]] = i, e
-    }
-    static toPath(e) {
-      return e.replace(/\[(\d+)\]/g, ".$1").split(".").filter(Boolean)
-    }
-    static unescape(e) {
-      let a = {
-        "&amp;": "&",
-        "&lt;": "<",
-        "&gt;": ">",
-        "&quot;": '"',
-        "&#39;": "'"
-      };
-      return e.replace(/&amp;|&lt;|&gt;|&quot;|&#39;/g, i => a[i])
-    }
-    static update(e, a, i) {
-      return x.set(e, a, i(x.get(e, a)))
-    }
-    static unset(e = {}, a = "") {
-      return Array.isArray(a) || (a = x.toPath(a)), a.reduce((t, n, r) =>
-        r === a.length - 1 ? (delete t[n], !0) : Object(t)[n], e)
-    }
-  };
-  R = new WeakSet, N = function(e) {
-    if (e === null || typeof e != "object") return !1;
-    let a = Object.getPrototypeOf(e);
-    return a === null || a === Object.prototype
-  }, v(x, R);
-  var b = x;
-  var m, F, G, V, j, q, S = class S {
-    static parse(e) {
-      let a = {};
-      switch (typeof e) {
-        case "string": {
-          let i = e.replace(/^\?/, "");
-          if (!i) break;
-          let t = Object.fromEntries(i.split("&").filter(Boolean).map(
-          n => {
-            var f, y;
-            let [r = "", o = ""] = n.split("=", 2);
-            return [k(f = S, m, q).call(f, r).replace(
-              /\[([^\[\]]+)\]/g, ".$1"), k(y = S, m, q).call(y,
-              o).replace(/\"/g, "")]
-          }));
-          Object.keys(t).forEach(n => b.set(a, n, t[n]));
-          break
-        }
-        case "object": {
-          if (e !== null) {
-            let i = {};
-            Object.keys(e).forEach(t => b.set(i, t, e[t])), a = i
-          }
-          break
-        }
-        case "undefined":
-          a = {};
-          break
-      }
-      return a
-    }
-    static stringify(e = {}) {
-      if (!e || typeof e != "object") return "";
-      let a = [];
-      return Object.keys(e).forEach(i => {
-        var t;
-        return k(t = S, m, F).call(t, e, i, a)
-      }), a.length === 0 ? "" : a.map(([i, t]) => {
-        var n, r, o;
-        return `${k(r=S,m,j).call(r,k(n=S,m,G).call(n,i))}=${k(o=S,m,j).call(o,t)}`
-      }).join("&")
-    }
-  };
-  m = new WeakSet, F = function(e, a, i) {
-    var n;
-    let t = b.get(e, a);
-    if (t !== void 0) {
-      if (t === null) {
-        i.push([a, ""]);
-        return
-      }
-      if (Array.isArray(t)) {
-        t.forEach((r, o) => {
-          var d;
-          r !== void 0 && k(d = S, m, F).call(d, e, `${a}[${o}]`, i)
-        });
-        return
-      }
-      if (k(n = S, m, V).call(n, t)) {
-        Object.keys(t).forEach(r => {
-          var o;
-          return k(o = S, m, F).call(o, e, `${a}.${r}`, i)
-        });
-        return
-      }
-      i.push([a, String(t)])
-    }
-  }, G = function(e) {
-    let [a, ...i] = b.toPath(e);
-    return i.reduce((t, n) => /^\d+$/.test(n) ? `${t}[${n}]` : `${t}.${n}`,
-      a)
-  }, V = function(e) {
-    if (e === null || typeof e != "object" || Array.isArray(e)) return !1;
-    let a = Object.getPrototypeOf(e);
-    return a === null || a === Object.prototype
-  }, j = function(e) {
-    return encodeURIComponent(e)
-  }, q = function(e) {
-    return decodeURIComponent(e.replace(/\+/g, " "))
-  }, v(S, m);
-  var z = S;
-  p.debug("\u2611\uFE0F $argument"), globalThis.$argument = z.parse(globalThis
-    .$argument), globalThis.$argument.LogLevel && (p.logLevel = globalThis
-    .$argument.LogLevel), p.debug("\u2705 $argument",
-    `$argument: ${JSON.stringify(globalThis.$argument)}`);
-  var X = {
-    100: "Continue",
-    101: "Switching Protocols",
-    102: "Processing",
-    103: "Early Hints",
-    200: "OK",
-    201: "Created",
-    202: "Accepted",
-    203: "Non-Authoritative Information",
-    204: "No Content",
-    205: "Reset Content",
-    206: "Partial Content",
-    207: "Multi-Status",
-    208: "Already Reported",
-    226: "IM Used",
-    300: "Multiple Choices",
-    301: "Moved Permanently",
-    302: "Found",
-    304: "Not Modified",
-    307: "Temporary Redirect",
-    308: "Permanent Redirect",
-    400: "Bad Request",
-    401: "Unauthorized",
-    402: "Payment Required",
-    403: "Forbidden",
-    404: "Not Found",
-    405: "Method Not Allowed",
-    406: "Not Acceptable",
-    407: "Proxy Authentication Required",
-    408: "Request Timeout",
-    409: "Conflict",
-    410: "Gone",
-    411: "Length Required",
-    412: "Precondition Failed",
-    413: "Content Too Large",
-    414: "URI Too Long",
-    415: "Unsupported Media Type",
-    416: "Range Not Satisfiable",
-    417: "Expectation Failed",
-    418: "I'm a teapot",
-    421: "Misdirected Request",
-    422: "Unprocessable Entity",
-    423: "Locked",
-    424: "Failed Dependency",
-    425: "Too Early",
-    426: "Upgrade Required",
-    428: "Precondition Required",
-    429: "Too Many Requests",
-    431: "Request Header Fields Too Large",
-    451: "Unavailable For Legal Reasons",
-    500: "Internal Server Error",
-    501: "Not Implemented",
-    502: "Bad Gateway",
-    503: "Service Unavailable",
-    504: "Gateway Timeout",
-    505: "HTTP Version Not Supported",
-    506: "Variant Also Negotiates",
-    507: "Insufficient Storage",
-    508: "Loop Detected",
-    510: "Not Extended",
-    511: "Network Authentication Required"
-  };
-
-  function $(s = {}) {
-    switch (w) {
-      case "Surge":
-        s.policy && b.set(s, "headers.X-Surge-Policy", s.policy), p.log(
-            "\u{1F6A9} \u6267\u884C\u7ED3\u675F!",
-            `\u{1F55B} ${new Date().getTime()/1e3-$script.startTime} \u79D2`),
-          $done(s);
-        break;
-      case "Loon":
-        s.policy && (s.node = s.policy), p.log(
-          "\u{1F6A9} \u6267\u884C\u7ED3\u675F!",
-          `\u{1F55B} ${(new Date-$script.startTime)/1e3} \u79D2`), $done(s);
-        break;
-      case "Stash":
-        s.policy && b.set(s, "headers.X-Stash-Selected-Proxy", encodeURI(s
-          .policy)), p.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!",
-          `\u{1F55B} ${(new Date-$script.startTime)/1e3} \u79D2`), $done(s);
-        break;
-      case "Egern":
-        p.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!"), $done(s);
-        break;
-      case "Shadowrocket":
-        p.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!"), $done(s);
-        break;
-      case "Quantumult X":
-        switch (s.policy && b.set(s, "opts.policy", s.policy), s = b.pick(s, [
-            "status", "url", "headers", "body", "bodyBytes"
-          ]), typeof s.status) {
-          case "number":
-            s.status = `HTTP/1.1 ${s.status} ${X[s.status]}`;
-            break;
-          case "string":
-          case "undefined":
-            break;
-          default:
-            throw new TypeError(
-              `${Function.name}: \u53C2\u6570\u7C7B\u578B\u9519\u8BEF, status \u5FC5\u987B\u4E3A\u6570\u5B57\u6216\u5B57\u7B26\u4E32`
-              )
-        }
-        s.body instanceof ArrayBuffer ? (s.bodyBytes = s.body, s.body =
-          void 0) : ArrayBuffer.isView(s.body) ? (s.bodyBytes = s.body
-          .buffer.slice(s.body.byteOffset, s.body.byteLength + s.body
-            .byteOffset), s.body = void 0) : s.body && (s.bodyBytes =
-          void 0), p.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!"), $done(s);
-        break;
-      case "Worker":
-        p.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!");
-        break;
-      case "Node.js":
-        p.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!"), process.exit(1);
-        break;
-      default:
-        p.log("\u{1F6A9} \u6267\u884C\u7ED3\u675F!");
-        break
-    }
-  }
-  var O, l = class l {
-    static getItem(e, a = null) {
-      let i = a;
-      switch (e.startsWith("@")) {
-        case !0: {
-          let {
-            key: t,
-            path: n
-          } = e.match(u(l, O))?.groups;
-          e = t;
-          let r = l.getItem(e, {});
-          typeof r != "object" && (r = {}), i = b.get(r, n);
-          try {
-            i = JSON.parse(i)
-          } catch {}
-          break
-        }
-        default:
-          switch (w) {
-            case "Surge":
-            case "Loon":
-            case "Stash":
-            case "Egern":
-            case "Shadowrocket":
-              i = $persistentStore.read(e);
-              break;
-            case "Quantumult X":
-              i = $prefs.valueForKey(e);
-              break;
-            case "Worker":
-              l.data = l.data ?? {}, i = l.data[e];
-              break;
-            case "Node.js":
-              l.data = l.nodeBackend.load(l.dataFile), i = l.data?.[e];
-              break;
-            default:
-              i = l.data?.[e] || null;
-              break
-          }
-          try {
-            i = JSON.parse(i)
-          } catch {}
-          break
-      }
-      return i ?? a
-    }
-    static setItem(e = new String, a = new String) {
-      let i = !1;
-      switch (typeof a === "object" ? a = JSON.stringify(a) : a = String(
-          a), e.startsWith("@")) {
-        case !0: {
-          let {
-            key: t,
-            path: n
-          } = e.match(u(l, O))?.groups;
-          e = t;
-          let r = l.getItem(e, {});
-          typeof r != "object" && (r = {}), b.set(r, n, a), i = l.setItem(
-            e, r);
-          break
-        }
-        default:
-          switch (w) {
-            case "Surge":
-            case "Loon":
-            case "Stash":
-            case "Egern":
-            case "Shadowrocket":
-              i = $persistentStore.write(a, e);
-              break;
-            case "Quantumult X":
-              i = $prefs.setValueForKey(a, e);
-              break;
-            case "Worker":
-              l.data = l.data ?? {}, l.data[e] = a, i = !0;
-              break;
-            case "Node.js":
-              l.data = l.nodeBackend.load(l.dataFile), l.data[e] = a, l
-                .nodeBackend.write(l.dataFile, l.data), i = !0;
-              break;
-            default:
-              i = l.data?.[e] || null;
-              break
-          }
-          break
-      }
-      return i
-    }
-    static removeItem(e) {
-      let a = !1;
-      switch (e.startsWith("@")) {
-        case !0: {
-          let {
-            key: i,
-            path: t
-          } = e.match(u(l, O))?.groups;
-          e = i;
-          let n = l.getItem(e);
-          typeof n != "object" && (n = {}), b.unset(n, t), a = l.setItem(
-            e, n);
-          break
-        }
-        default:
-          switch (w) {
-            case "Surge":
-              a = $persistentStore.write(null, e);
-              break;
-            case "Loon":
-            case "Stash":
-            case "Egern":
-            case "Shadowrocket":
-              a = !1;
-              break;
-            case "Quantumult X":
-              a = $prefs.removeValueForKey(e);
-              break;
-            case "Worker":
-              l.data = l.data ?? {}, delete l.data[e], a = !0;
-              break;
-            case "Node.js":
-              l.data = l.nodeBackend.load(l.dataFile), delete l.data[e], l
-                .nodeBackend.write(l.dataFile, l.data), a = !0;
-              break;
-            default:
-              a = !1;
-              break
-          }
-          break
-      }
-      return a
-    }
-    static clear() {
-      let e = !1;
-      switch (w) {
-        case "Surge":
-        case "Loon":
-        case "Stash":
-        case "Egern":
-        case "Shadowrocket":
-          e = !1;
-          break;
-        case "Quantumult X":
-          e = $prefs.removeAllValues();
-          break;
-        case "Worker":
-          l.data = {}, e = !0;
-          break;
-        case "Node.js":
-          l.data = l.nodeBackend.load(l.dataFile), l.data = {}, l
-            .nodeBackend.write(l.dataFile, l.data), e = !0;
-          break;
-        default:
-          e = !1;
-          break
-      }
-      return e
-    }
-  };
-  O = new WeakMap, h(l, "data", null), h(l, "dataFile", "box.dat"), h(l,
-    "nodeBackend", null), v(l, O, /^@(?<key>[^.]+)(?:\.(?<path>.*))?$/);
-  var M = l;
-  var W = globalThis.$argument ?? {};
-
-  function H(s, e, a) {
-    w === "Quantumult X" ? $({
-      status: s,
-      headers: e,
-      body: a
-    }) : $({
-      response: {
-        status: s,
-        headers: e,
-        body: a
-      }
-    })
-  }
-  p.logLevel = "WARN";
-  var ee = "HeyXianyu_v3_Config",
-    te = ["\u5173\u6CE8", "\u63A8\u8350"],
-    ae = ["\u65B0\u53D1", "\u627E\u670D\u52A1", "\u4EF7\u683C\u6307\u6570",
-      "\u6570\u7801", "\u73A9\u8F66", "\u624B\u673A", "\u6237\u5916",
-      "\u7A7F\u642D", "\u6BCD\u5A74", "\u5BA0\u690D",
-      "\u6280\u80FD\u670D\u52A1", "\u4F01\u4E1A\u7528\u54C1", "\u5BB6\u7535",
-      "\u5305\u8868\u914D\u9970", "\u56FE\u4E66\u5F71\u97F3",
-      "\u7F8E\u5986\u4E2A\u62A4", "\u5BB6\u5177", "\u5BB6\u5C45\u65E5\u7528",
-      "\u65F6\u5C1A\u9996\u9970", "\u6587\u73A9", "\u79DF\u623F",
-      "\u5BB6\u88C5", "\u5DE5\u827A\u793C\u54C1", "\u519C\u7528\u7269\u54C1",
-      "\u98DF\u54C1"
-    ];
-
-  function P(s, e) {
-    if (s == null || s === "") return e;
-    if (typeof s == "boolean") return s;
-    let a = String(s).trim().toLowerCase();
-    return a === "0" || a === "false" || a === "off" || a === "no" ? !1 :
-      a === "1" || a === "true" || a === "on" || a === "yes" ? !0 : e
-  }
-
-  function ne(s) {
-    if (Array.isArray(s)) return s.map(a => String(a).trim()).filter(Boolean);
-    if (s == null) return ["\u5173\u6CE8", "\u63A8\u8350", "\u65B0\u53D1"];
-    let e = String(s).trim();
-    return !e || e === "\u5168\u90E8" || e.toLowerCase() === "all" || e ===
-      "*" ? te.concat(ae) : e.split(/[,，、;；|/+\s]+/).map(a => a.trim())
-      .filter(Boolean)
-  }
-
-  function ce() {
-    let s = typeof W == "object" && W ? W : {},
-      e = P(s.clean_top_bar ?? s.\u53BB\u9876\u90E8\u591A\u4F59\u680F\u76EE, !
-        0),
-      a = {
-        show_market: !e,
-        show_circle: !e,
-        show_recycle: !e,
-        home_tabs: ne(s.home_tabs ?? s.\u9996\u9875\u4FDD\u7559\u6807\u7B7E ??
-          "\u5173\u6CE8/\u63A8\u8350/\u65B0\u53D1"),
-        home_kk: P(s.home_kk ?? s.\u53BB\u9996\u9875\u91D1\u521A\u533A, !0),
-        clean_search: P(s.clean_search ?? s.\u7CBE\u7B80\u641C\u7D22\u9875, !
-          0),
-        clean_detail_rec: P(s.clean_detail_rec ?? s
-          .\u53BB\u8BE6\u60C5\u9875\u540C\u7C7B\u63A8\u8350, !1),
-        clean_my: P(s.clean_my ?? s.\u7CBE\u7B80\u6211\u7684\u9875\u9762, !0),
-        clean_pub: P(s.clean_pub ?? s.\u7CBE\u7B80\u53D1\u5E03\u9762\u677F, !
-          0)
-      };
-    try {
-      let i = M.getItem(ee);
-      if (i && typeof i == "object") return Object.assign(a, i);
-      if (typeof i == "string" && i.trim().startsWith("{")) return Object
-        .assign(a, JSON.parse(i))
-    } catch {}
-    return a
-  }
-
-  function D(s) {
-    let e = s && s.showInfo;
-    return !e || typeof e != "object" ? "" : String(e.title || e.text || e
-      .name || "").trim()
-  }
-
-  function J(s) {
-    if (!s || typeof s != "object") return !1;
-    let e = s.template && s.template.name ? String(s.template.name) : "";
-    if (/advertise|_ad_|ad_card/i.test(e)) return !0;
-    let a = String(s.bizType || s.cardType || s.data && (s.data.bizType || s
-      .data.cardType) || "");
-    return a === "AD" || a === "ad"
-  }
-
-  function Z(s, e) {
-    if (!Array.isArray(s) || s.length === 0) return s;
-    let a = s.filter(t => {
-        if (!t) return !1;
-        let n = String(t.bizCode || ""),
-          r = D(t);
-        return n === "main" || String(t.circleId) === "100" || r ===
-          "\u9996\u9875" ? !0 : n === "market" || r === "\u96C6\u5E02" ? !!e
-          .show_market : n === "IDLE_CIRCLE" || r === "\u5708\u5B50" ? !!e
-          .show_circle : n === "recycle" || r === "\u56DE\u6536" ? !!e
-          .show_recycle : !1
-      }),
-      i = a.length > 0 ? a : [s[0]];
-    for (let t of i) t && t.showInfo && typeof t.showInfo == "object" && (t
-      .showInfo.showDot = "false", t.showInfo.rightTagImage && typeof t
-      .showInfo.rightTagImage == "object" && (t.showInfo.rightTagImage = {
-        lightUrl: "",
-        selectUrl: "",
-        url: ""
-      }));
-    return !i.some(t => String(t.tabSelected) === "true") && i[0] && (i[0]
-      .tabSelected = "true"), i
-  }
-
-  function _(s, e) {
-    if (!Array.isArray(s) || s.length === 0) return s;
-    let a = new Set(Array.isArray(e) ? e : []),
-      i = new Set(te);
-    for (let r of a) i.add(r);
-    let t = s.filter(r => {
-      if (!r) return !1;
-      let o = D(r),
-        d = String(r.bizCode || "");
-      return i.has(o) || i.has(d) || d === "home"
-    });
-    if (t.length === 0) {
-      let r = s.find(o => o && (o.bizCode === "home" || D(o) ===
-        "\u63A8\u8350"));
-      t = r ? [r] : [s[0]]
-    }
-    if (!t.some(r => String(r.tabSelected) === "true") && t[0]) {
-      let r = t.find(o => o.bizCode === "home" || D(o) === "\u63A8\u8350") ||
-        t[0];
-      for (let o of t) o.tabSelected = o === r ? "true" : "false"
-    }
-    return t
-  }
-
-  function le(s) {
-    let e = JSON.stringify(s).replace(/</g, "\\u003c");
-    return `<!DOCTYPE html>
-<html lang="zh-CN">
-<head>
-<meta charset="utf-8">
-<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
-<title>\u53BB\u5E7F\u544A\u8BBE\u7F6E</title>
-<style>
-:root{--bg:#f5f5f7;--card:#fff;--text:#1c1c1e;--sub:#8e8e93;--line:#ececee;--accent:#ffda44;--accent-t:#1c1c1e;--on:#34c759}
-@media(prefers-color-scheme:dark){:root{--bg:#000;--card:#1c1c1e;--text:#f2f2f7;--sub:#98989d;--line:#2c2c2e;--accent:#ffda44;--accent-t:#111;--on:#30d158}}
-*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
-html,body{margin:0;padding:0;background:var(--bg);color:var(--text);font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text",sans-serif;font-size:15px}
-.wrap{padding:calc(12px + env(safe-area-inset-top)) 14px calc(92px + env(safe-area-inset-bottom))}
-.subbar{display:flex;align-items:center;justify-content:space-between;margin:0 4px 12px;font-size:12px;color:var(--sub)}
-.ver{background:var(--card);color:var(--sub);padding:3px 9px;border-radius:99px;font-weight:600}
-.sec{font-size:13px;color:var(--sub);margin:16px 6px 8px;display:flex;justify-content:space-between;align-items:center;gap:8px}
-.card{background:var(--card);border-radius:14px;overflow:hidden}
-.row{display:flex;align-items:center;justify-content:space-between;padding:13px 15px;border-bottom:1px solid var(--line)}
-.row:last-child{border-bottom:none}
-.row .t{font-weight:500}.row .d{font-size:12px;color:var(--sub);margin-top:2px}
-.sw{position:relative;width:48px;height:28px;flex:0 0 48px}
-.sw input{opacity:0;width:0;height:0}
-.sl{position:absolute;inset:0;background:#d1d1d6;border-radius:28px;transition:.2s;cursor:pointer}
-.sl:before{content:"";position:absolute;width:24px;height:24px;left:2px;top:2px;background:#fff;border-radius:50%;transition:.2s;box-shadow:0 1px 3px rgba(0,0,0,.2)}
-input:checked+.sl{background:var(--on)}
-input:checked+.sl:before{transform:translateX(20px)}
-.chips{display:flex;flex-wrap:wrap;gap:8px;padding:14px}
-.chip{padding:7px 13px;border-radius:99px;font-size:13px;background:var(--bg);color:var(--text);border:1px solid var(--line);cursor:pointer;user-select:none}
-.chip.on{background:var(--accent);color:var(--accent-t);border-color:var(--accent);font-weight:600}
-.mini-btns{display:flex;gap:8px;flex-shrink:0}
-.mini{border:none;background:var(--card);color:var(--text);font-size:12px;padding:4px 10px;border-radius:8px;cursor:pointer}
-.bar{position:fixed;left:0;right:0;bottom:0;padding:12px 14px calc(12px + env(safe-area-inset-bottom));background:var(--card);border-top:1px solid var(--line);display:flex;gap:10px;z-index:20}
-.btn{flex:1;height:44px;border:none;border-radius:12px;font-size:15px;font-weight:600;cursor:pointer}
-.btn.save{background:var(--accent);color:var(--accent-t)}
-.btn.rst{flex:0 0 96px;background:var(--bg);color:var(--text)}
-.toast{position:fixed;left:50%;top:45%;transform:translate(-50%,-50%);background:rgba(0,0,0,.82);color:#fff;padding:11px 18px;border-radius:12px;font-size:14px;display:none;z-index:99;text-align:center;max-width:82%}
-</style>
-</head>
-<body>
-<div class="wrap">
-<div class="subbar"><span>\u4FDD\u5B58\u540E\u5212\u6389\u95F2\u9C7C\u540E\u53F0\u91CD\u5F00\u5373\u53EF\u751F\u6548</span><span class="ver">Hey\u95F2\u9C7C\uFF01v5</span></div>
-
-<div class="sec"><span>\u9996\u9875\u9876\u680F\u4FDD\u7559\u680F\u76EE\uFF08\u300C\u9996\u9875\u300D\u9ED8\u8BA4\u5FC5\u7559\uFF09</span></div>
-<div class="card">
-  <label class="row"><div><div class="t">\u663E\u793A\u300C\u96C6\u5E02\u300D</div><div class="d">\u9876\u680F\u7B2C\u4E8C\u4E2A\u680F\u76EE\uFF08\u5E26\u7EA2\u5305\u89D2\u6807\uFF09</div></div><span class="sw"><input type="checkbox" id="show_market"><span class="sl"></span></span></label>
-  <label class="row"><div><div class="t">\u663E\u793A\u300C\u5708\u5B50\u300D</div><div class="d">\u9876\u680F\u7B2C\u4E09\u4E2A\u680F\u76EE</div></div><span class="sw"><input type="checkbox" id="show_circle"><span class="sl"></span></span></label>
-  <label class="row"><div><div class="t">\u663E\u793A\u300C\u56DE\u6536\u300D</div><div class="d">\u9876\u680F\u7B2C\u56DB\u4E2A\u680F\u76EE</div></div><span class="sw"><input type="checkbox" id="show_recycle"><span class="sl"></span></span></label>
-</div>
-
-<div class="sec">
-  <span>\u9996\u9875\u989D\u5916\u6807\u7B7E\uFF08\u300C\u5173\u6CE8 / \u63A8\u8350\u300D\u56FA\u5B9A\u5FC5\u7559\uFF09</span>
-  <div class="mini-btns">
-    <button class="mini" id="btnNoneTabs">\u5168\u4E0D\u9009</button>
-    <button class="mini" id="btnAllTabs">\u5168\u9009</button>
-  </div>
-</div>
-<div class="card"><div class="chips" id="tabChips"></div></div>
-
-<div class="sec"><span>\u51C0\u5316\u5F00\u5173</span></div>
-<div class="card">
-  <label class="row"><div><div class="t">\u53BB\u9996\u9875\u91D1\u521A\u533A</div><div class="d">\u9690\u85CF\u9996\u9875\u9876\u90E8\u5927\u56FE\u6807\u63A8\u5E7F\u533A</div></div><span class="sw"><input type="checkbox" id="home_kk"><span class="sl"></span></span></label>
-  <label class="row"><div><div class="t">\u7CBE\u7B80\u641C\u7D22\u9875\uFF08\u542B\u53BB AI\uFF09</div><div class="d">\u53BB\u9664\u641C\u7D22\u70ED\u8BCD\u3001\u70ED\u699C\u3001\u641C\u7D22\u53D1\u73B0\u53CA\u7ED3\u679C\u9875 AI \u6807\u7B7E</div></div><span class="sw"><input type="checkbox" id="clean_search"><span class="sl"></span></span></label>
-  <label class="row"><div><div class="t">\u53BB\u8BE6\u60C5\u9875\u5E95\u90E8\u540C\u7C7B\u63A8\u8350</div><div class="d">\u9690\u85CF\u5546\u54C1\u8BE6\u60C5\u9875\u5E95\u90E8\u300C\u731C\u4F60\u559C\u6B22 / \u901B\u4E86\u53C8\u901B\u300D\uFF08\u9ED8\u8BA4\u5173\uFF09</div></div><span class="sw"><input type="checkbox" id="clean_detail_rec"><span class="sl"></span></span></label>
-  <label class="row"><div><div class="t">\u7CBE\u7B80\u6211\u7684\u9875\u9762</div><div class="d">\u53BB\u9664\u731C\u4F60\u559C\u6B22\u3001\u56DE\u6536\u63A8\u5E7F\u4E0E\u95F2\u9C7C\u5E01\u5361\u7247\uFF08\u4FDD\u7559\u9876\u90E8\uFF09</div></div><span class="sw"><input type="checkbox" id="clean_my"><span class="sl"></span></span></label>
-  <label class="row"><div><div class="t">\u7CBE\u7B80\u53D1\u5E03\u9762\u677F</div><div class="d">\u9690\u85CF\u56DE\u6536\u3001\u5E9F\u54C1\u3001\u79DF\u623F\u3001\u626B\u7801\u5356\u4E66\u7B49\u975E\u4E8C\u624B\u5165\u53E3</div></div><span class="sw"><input type="checkbox" id="clean_pub"><span class="sl"></span></span></label>
-</div>
-</div>
-
-<div class="bar">
-  <button class="btn rst" id="btnReset">\u6062\u590D\u9ED8\u8BA4</button>
-  <button class="btn save" id="btnSave">\u4FDD\u5B58\u8BBE\u7F6E</button>
-</div>
-<div class="toast" id="toast"></div>
-
-<script>
-const OPT_TABS = ${JSON.stringify(ae)};
-const OPT_SET = new Set(OPT_TABS);
-let cfg = ${e};
-const boolKeys = ["show_market","show_circle","show_recycle","home_kk","clean_search","clean_detail_rec","clean_my","clean_pub"];
-let selectedTabs = new Set((Array.isArray(cfg.home_tabs) ? cfg.home_tabs : ["\u65B0\u53D1"]).filter(t => OPT_SET.has(t)));
-
-function showToast(msg){
-  const el=document.getElementById("toast");
-  el.textContent=msg;el.style.display="block";
-  clearTimeout(window._tt);
-  window._tt=setTimeout(()=>{el.style.display="none";},2200);
-}
-function render(){
-  for(const k of boolKeys){const el=document.getElementById(k);if(el)el.checked=!!cfg[k];}
-  const box=document.getElementById("tabChips");
-  box.innerHTML="";
-  for(const name of OPT_TABS){
-    const d=document.createElement("div");
-    d.className="chip"+(selectedTabs.has(name)?" on":"");
-    d.textContent=name;
-    d.onclick=()=>{
-      if(selectedTabs.has(name)) selectedTabs.delete(name);
-      else selectedTabs.add(name);
-      render();
-    };
-    box.appendChild(d);
-  }
-}
-document.getElementById("btnNoneTabs").onclick=()=>{selectedTabs=new Set();render();};
-document.getElementById("btnAllTabs").onclick=()=>{selectedTabs=new Set(OPT_TABS);render();};
-document.getElementById("btnReset").onclick=()=>{
-  cfg={show_market:false,show_circle:false,show_recycle:false,home_tabs:["\u5173\u6CE8","\u63A8\u8350","\u65B0\u53D1"],home_kk:true,clean_search:true,clean_detail_rec:false,clean_my:true,clean_pub:true};
-  selectedTabs=new Set(["\u65B0\u53D1"]);render();showToast("\u5DF2\u6062\u590D\u9ED8\u8BA4\uFF0C\u8BF7\u70B9\u4FDD\u5B58");
-};
-document.getElementById("btnSave").onclick=async()=>{
-  const out={home_tabs:["\u5173\u6CE8","\u63A8\u8350"].concat(OPT_TABS.filter(t=>selectedTabs.has(t)))};
-  for(const k of boolKeys){out[k]=!!document.getElementById(k).checked;}
-  try{
-    const r=await fetch("https://h5.m.goofish.com/hey-xianyu-settings/api/save",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(out)});
-    if(r.ok) showToast("\u5DF2\u4FDD\u5B58\uFF01\u5212\u6389\u95F2\u9C7C\u540E\u53F0\u91CD\u5F00\u5373\u53EF\u751F\u6548");
-    else showToast("\u4FDD\u5B58\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u6A21\u5757\u662F\u5426\u542F\u7528");
-  }catch(e){showToast("\u4FDD\u5B58\u5931\u8D25\uFF1A"+e);}
-};
-render();
-<\/script>
-</body>
-</html>`
-  }(() => {
-    let s = typeof $request < "u" && $request && $request.url ? $request
-      .url : "",
-      e = typeof $response < "u" && $response !== null && typeof $response
-      .body < "u",
-      a = ce();
-    if (!e) {
-      if (s.includes("h5.m.goofish.com/hey-xianyu-settings/api/save")) {
-        try {
-          let r = $request && $request.body ? String($request.body) : "{}",
-            o = JSON.parse(r);
-          M.setItem(ee, o), H(200, {
-            "Content-Type": "application/json;charset=utf-8"
-          }, JSON.stringify({
-            ok: !0
-          }))
-        } catch (r) {
-          H(400, {
-            "Content-Type": "application/json;charset=utf-8"
-          }, JSON.stringify({
-            ok: !1,
-            error: String(r)
-          }))
-        }
-        return
-      }
-      if (s.includes("h5.m.goofish.com/hey-xianyu-settings")) {
-        H(200, {
-          "Content-Type": "text/html;charset=utf-8",
-          "Cache-Control": "no-store"
-        }, le(a));
-        return
-      }
-      $({});
-      return
-    }
-    if (!$response.body) {
-      $({});
-      return
-    }
-    let i;
-    try {
-      i = JSON.parse($response.body)
-    } catch {
-      $({});
-      return
-    }
-    if (!i || typeof i != "object" || !i.data || typeof i.data !=
-      "object") {
-      $({});
-      return
-    }
-    let t = i.data,
-      n = !1;
-    if (s.includes("mtop.taobao.idlecommerce.splash.ads") || s.includes(
-        "mtop.taobao.idlecommerce.splash.async.ads")) t.adMap = {}, Array
-      .isArray(t.dspList) && (t.dspList = []), t.spaceIdMap && (t
-        .spaceIdMap = {}), t.realTimeAd && delete t.realTimeAd, t.config &&
-      typeof t.config == "object" && (t.config.shake && (t.config
-        .shake = {}), t.config.swipe && (t.config.swipe = {})), typeof t
-      .hotStartInterval < "u" && (t.hotStartInterval = 86400), n = !0;
-    else if (s.includes("mtop.taobao.idlehome.home.circle.list")) {
-      if (Array.isArray(t.headList) && (t.headList = Z(t.headList, a), n = !
-          0), t.next && Array.isArray(t.next.headList) && (t.next.headList =
-          Z(t.next.headList, a), n = !0), Array.isArray(t.circleList)) {
-        t.circleList = _(t.circleList, a.home_tabs);
-        let r = t.circleList.find(o => String(o.tabSelected) === "true") ||
-          t.circleList[0];
-        r && r.circleId !== void 0 && (t.selectedCircleId = String(r
-          .circleId)), n = !0
-      }
-      t.next && Array.isArray(t.next.circleList) && (t.next.circleList = _(t
-        .next.circleList, a.home_tabs), n = !0)
-    } else if (s.includes("mtop.taobao.idle.user.strategy.list")) Array
-      .isArray(t.strategies) && t.strategies.length > 0 && (t
-      .strategies = [], n = !0);
-    else if (s.includes("mtop.taobao.idle.user.strategy.get")) t.strategy &&
-      typeof t.strategy == "object" && Object.keys(t.strategy).length > 0 &&
-      (t.strategy = {}, n = !0);
-    else if (s.includes("mtop.taobao.idlehome.home.nextfresh")) {
-      if (Array.isArray(t.sections)) {
-        let r = t.sections.length;
-        t.sections = t.sections.filter(o => !J(o)), t.sections.length !==
-          r && (n = !0)
-      }
-      a.home_kk && (Array.isArray(t.homeTopList) && t.homeTopList.length >
-        0 && (t.homeTopList = [], n = !0), t.widgetReturnDO && (delete t
-          .widgetReturnDO, n = !0))
-    } else if (s.includes("mtop.taobao.idle.local.home/")) {
-      if (Array.isArray(t.sections)) {
-        let r = t.sections.length;
-        t.sections = t.sections.filter(o => !J(o)), t.sections.length !==
-          r && (n = !0)
-      }
-    } else if (s.includes("mtop.idle.user.page.my.adapter")) {
-      let r = {
-        clickParam: {
-          arg1: "Entry",
-          args: {
-            id: "999",
-            needExp: "false"
-          }
-        },
-        targetUrl: "https://h5.m.goofish.com/hey-xianyu-settings",
-        exContent: {
-          icon: "https://gw.alicdn.com/imgextra/i1/O1CN013u2pVl1RBwHUDoJIf_!!6000000002074-2-tps-66-66.png",
-          id: 999,
-          title: "\u53BB\u5E7F\u544A\u8BBE\u7F6E"
-        }
-      };
-      if (a.clean_my && Array.isArray(t.ability) && t.ability.includes(
-          "feeds") && (t.ability = t.ability.filter(o => o !== "feeds"),
-          n = !0), t.container && Array.isArray(t.container.sections)) {
-        let o = new Set(["\u95F2\u9C7C\u5C0F\u6CD5\u5EAD",
-            "\u5B89\u5168\u4E2D\u5FC3", "\u95F2\u9C7C\u516C\u7EA6",
-            "\u5BA2\u670D\u4E2D\u5FC3", "\u5E2E\u52A9\u4E0E\u5BA2\u670D"
-          ]),
-          d = [];
-        for (let f of t.container.sections) {
-          if (!f || typeof f != "object") continue;
-          let y = f.template && f.template.name ? String(f.template.name) :
-            "";
-          if (y === "my_fy26_user_info" || y === "my_fy26_trade") {
-            d.push(f);
-            continue
-          }
-          if (!(a.clean_my && y === "my_fy26_recycle") && !(a.clean_my && !
-              y && f.item && (f.item.card || f.item.coin))) {
-            if (y === "my_fy26_tools") {
-              let A = f.item?.tool?.exContent?.tools;
-              if (Array.isArray(A)) {
-                let L = [];
-                for (let C of A) {
-                  let se = Array.isArray(C) ? C : [C];
-                  for (let K of se) {
-                    let ie = String(K?.exContent?.title || "");
-                    (!a.clean_my || o.has(ie)) && L.push(K)
-                  }
-                }
-                let Q = L.findIndex(C => String(C?.exContent?.title ||
-                  "") === "\u95F2\u9C7C\u5C0F\u6CD5\u5EAD");
-                Q >= 0 ? L.splice(Q + 1, 0, r) : L.push(r), f.item.tool
-                  .exContent.tools = [L], d.push(f), n = !0;
-                continue
-              }
-            }
-            d.push(f)
-          }
-        }
-        t.container.sections = d, n = !0
-      }
-    } else if (s.includes("mtop.taobao.idle.item.buy.feeds")) {
-      if (a.clean_my) t.sections = [], t.nextPage = !1, t.feedsCount = 0,
-        n = !0;
-      else if (Array.isArray(t.sections)) {
-        let r = t.sections.length;
-        t.sections = t.sections.filter(o => J(o) ? !1 : String(o.data && o
-            .data.bizType || o.bizType || "") !== "resell"), t.sections
-          .length !== r && (n = !0)
-      }
-    } else if (s.includes("mtop.taobao.idle.awesome.detail.unit")) {
-      let r = t.flowData?.floating?.components;
-      if (Array.isArray(r)) {
-        let o = [];
-        for (let d of r) {
-          if (d && d.data && Array.isArray(d.data.bizItems)) {
-            let f = d.data.bizItems.length;
-            if (d.data.bizItems = d.data.bizItems.filter(y => {
-                let A = String(y?.biz || "");
-                return A !== "buyer_assistant" && !/ai|agent|assistant/i
-                  .test(A)
-              }), d.data.bizItems.length !== f && (n = !0), d.data.bizItems
-              .length === 0) continue
-          }
-          o.push(d)
-        }
-        o.length !== r.length && (t.flowData.floating.components = o, n = !
-          0)
-      }
-      if (a.clean_detail_rec && Array.isArray(t.flowData?.body?.sections)) {
-        let o = t.flowData.body.sections,
-          d = [];
-        for (let f of o) {
-          if (!f || !Array.isArray(f.components) || f.components.length ===
-            0) {
-            d.push(f);
-            continue
-          }
-          let y = f.components.length,
-            A = f.components.filter(L => !/recommend/i.test(String(L
-              ?.render || "")));
-          if (A.length !== y) {
-            if (n = !0, A.length === 0) continue;
-            f.components = A
-          }
-          d.push(f)
-        }
-        d.length !== o.length && (t.flowData.body.sections = d, n = !0)
-      }
-    } else if (a.clean_search && s.includes(
-        "mtop.taobao.idlemtopsearch.search/")) {
-      if (Array.isArray(t.tabList)) {
-        let r = t.tabList.length;
-        t.tabList = t.tabList.filter(o => !(!o || o.extra && (o.extra
-              .aiSeekQuerySessionKey || o.extra.aiSeekVersion) ||
-            /(?:^|_)AI(?:$|_)|AI_SEEK/i.test(String(o.searchTabType ||
-              "")) || /AI/i.test(String(o.showName || "")))), t.tabList
-          .length !== r && (n = !0)
-      }
-      if (Array.isArray(t.resultList)) {
-        let r = t.resultList.length;
-        t.resultList = t.resultList.filter(o => {
-          let d = String(o?.data?.template?.name || "");
-          return !/advertise|_ad_|ai_seek|ai_card/i.test(d)
-        }), t.resultList.length !== r && (n = !0)
-      }
-    } else if (a.clean_search && s.includes(
-        "mtop.taobao.idlemtopsearch.search.shade")) Array.isArray(t
-        .singleShadeWords) && (t.singleShadeWords = []), t
-      .multiWordsForMarquee = "false", t.addActivatePage = "false", typeof t
-      .aiSeekSearchBoxVersion < "u" && (t.aiSeekSearchBoxVersion = ""),
-      n = !0;
-    else if (a.clean_search && s.includes(
-        "mtop.taobao.idlemtopsearch.item.search.activate")) t.cardList = [],
-      n = !0;
-    else if (a.clean_search && s.includes(
-        "mtop.taobao.idlemtopsearch.search.activate.tablist")) t
-    .tabList = [], n = !0;
-    else if (a.clean_search && s.includes(
-        "mtop.taobao.idlemtopsearch.search.activate.trendlist")) t
-      .resultList = [], n = !0;
-    else if (a.clean_search && s.includes(
-        "mtop.taobao.idlemtopsearch.search.discover")) t.resultList = [], t
-      .hasNext = !1, n = !0;
-    else if (s.includes("mtop.taobao.idle.ai.apps.buyer.agent.gray")) t
-      .enabled = "false", n = !0;
-    else if (s.includes(
-        "mtop.taobao.idle.ai.apps.abtest.buyer.assistant.hit.check")) {
-      if (t.enableBuyerProfile = "false", t.enablePop = "false", t
-        .enableSellerProfile = "false", t.entryVisibility && typeof t
-        .entryVisibility == "object")
-        for (let r of Object.keys(t.entryVisibility)) t.entryVisibility[r] =
-          "false";
-      n = !0
-    } else if (s.includes(
-      "mtop.taobao.idlemessage.super.top.session.query")) t.sessionIds = [],
-      t.aggregation = "false", n = !0;
-    else if (s.includes("mtop.taobao.idlemessage.session.sync")) {
-      if (Array.isArray(t.sessions) && t.sessions.length > 0) {
-        let r = t.sessions.length;
-        t.sessions = t.sessions.filter(o => {
-          if (!o || !o.session) return !0;
-          let d = String(o.session.sessionType || ""),
-            f = String(o.session.userInfo?.nick || "");
-          return !(d === "25" || /闲鱼精选|帮买小助手|小闲鱼|AI助手|AI帮买/.test(f))
-        }), t.sessions.length !== r && (n = !0)
-      }
-    } else if (s.includes("mtop.taobao.idlemessage.profile.notice.list"))
-      Array.isArray(t.result) && (t.result = t.result.filter(r => !r || r
-          .type === "HELPER" || r.type === "REPLY" ? !1 : (Array.isArray(r
-            .noticeList) && (r.noticeList = r.noticeList.filter(o => o &&
-            o.key !== "ACT" && o.key !== "BUY" && o.key !== "SMART")), !0)),
-        n = !0);
-    else if (a.clean_pub && s.includes(
-        "mtop.taobao.idle.publish.button.list") && Array.isArray(t
-        .publishButtonList)) {
-      let r = t.publishButtonList.length;
-      t.publishButtonList = t.publishButtonList.filter(o => o ? !
-        /回收|废品|免费送|租房|扫码卖书|质检/.test(String(o.title || "") + String(o
-          .subTitle || "")) : !1), t.publishButtonList.length !== r && (
-        n = !0)
-    }
-    $(n ? {
-      body: JSON.stringify(i)
-    } : {})
-  })();
-})();

```
</details>
- 原始 res/source/Hey-sayiwanna/js/XianyuPure.v8.js · 新增成功
- 处理 res/parsed/Hey-sayiwanna/js/XianyuPure.v8.js · 新增成功
- 原始 res/source/MaYIHEI/config/cmcc.lpx · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -13,8 +13,8 @@
 request if ${url} ~= /^https:\/\/client\.app\.coc\.10086\.cn\/biz-orange\/[LD]N\/uam(onekey|randcode)login\/autoLogin/i then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/cmcc/cmcc.js") with tag="中国移动 Cookie", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/cmcc.png", requires_body=true
 request if ${url} ~= /^https:\/\/clientaccess\.10086\.cn\/biz-orange\/BN\/scoreQueryService\/getScoreQuery/i then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/cmcc/cmcc.js") with tag="中国移动 Cookie", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/cmcc.png", requires_body=true
 request if ${url} ~= /^https:\/\/h5\.bj\.10086\.cn\/ActSignIn2023\/doPrize/i then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/cmcc/cmcc.js") with tag="中国移动 Cookie", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/cmcc.png"
-cron "20 8 * * *" then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/cmcc/cmcc.js", {${debug}}) with tag="中国移动签到", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/cmcc.png", timeout=60
-request if ${url} ~= /^http:\/\/1\.1\.1\.1\/checkin\/cmcc(\?|$)/i then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/cmcc/cmcc.js", {${debug}}) with tag="小组件 · 中国移动", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/paperclip-widget.png", timeout=60
+cron "20 8 * * *" then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/cmcc/cmcc.js", {${debug}}) with tag="中国移动签到", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/cmcc.png", timeout=300
+request if ${url} ~= /^http:\/\/1\.1\.1\.1\/checkin\/cmcc(\?|$)/i then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/cmcc/cmcc.js", {${debug}}) with tag="小组件 · 中国移动", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/paperclip-widget.png", timeout=300
 
 [MITM]
 hostname = client.app.coc.10086.cn, clientaccess.10086.cn, h5.bj.10086.cn

```
</details>
- 处理 res/parsed/MaYIHEI/config/cmcc.lpx · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -13,8 +13,8 @@
 request if ${url} ~= /^https:\/\/client\.app\.coc\.10086\.cn\/biz-orange\/[LD]N\/uam(onekey|randcode)login\/autoLogin/i then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/cmcc/cmcc.js") with tag="中国移动 Cookie", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/cmcc.png", requires_body=true
 request if ${url} ~= /^https:\/\/clientaccess\.10086\.cn\/biz-orange\/BN\/scoreQueryService\/getScoreQuery/i then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/cmcc/cmcc.js") with tag="中国移动 Cookie", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/cmcc.png", requires_body=true
 request if ${url} ~= /^https:\/\/h5\.bj\.10086\.cn\/ActSignIn2023\/doPrize/i then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/cmcc/cmcc.js") with tag="中国移动 Cookie", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/cmcc.png"
-cron "20 8 * * *" then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/cmcc/cmcc.js", {${debug}}) with tag="中国移动签到", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/cmcc.png", timeout=60
-request if ${url} ~= /^http:\/\/1\.1\.1\.1\/checkin\/cmcc(\?|$)/i then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/cmcc/cmcc.js", {${debug}}) with tag="小组件 · 中国移动", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/paperclip-widget.png", timeout=60
+cron "20 8 * * *" then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/cmcc/cmcc.js", {${debug}}) with tag="中国移动签到", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/cmcc.png", timeout=300
+request if ${url} ~= /^http:\/\/1\.1\.1\.1\/checkin\/cmcc(\?|$)/i then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/cmcc/cmcc.js", {${debug}}) with tag="小组件 · 中国移动", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/paperclip-widget.png", timeout=300
 
 [MITM]
 hostname = client.app.coc.10086.cn, clientaccess.10086.cn, h5.bj.10086.cn

```
</details>
- 原始 res/source/MaYIHEI/config/paperclip-checkin.lpx · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -103,7 +103,7 @@
 cron "5 9 * * *" then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/youpin/youpin.js", {${merge}}) with tag="小米有品签到", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/youpin.png", enable=${youpin}
 cron "37 8 * * *" then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/newmixc/newmixc.js", {${merge}}) with tag="一点万象签到", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/newmixc.png", enable=${newmixc}
 cron "55 8 * * *" then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/miniprogram/youzan/youzan.js", {${merge}}) with tag="影视飓风签到", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/youzan.png", enable=${youzan}
-cron "20 8 * * *" then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/cmcc/cmcc.js", {${merge}}) with tag="中国移动签到", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/cmcc.png", timeout=60, enable=${cmcc}
+cron "20 8 * * *" then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/cmcc/cmcc.js", {${merge}}) with tag="中国移动签到", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/cmcc.png", timeout=300, enable=${cmcc}
 cron "33 8 * * *" then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/dreame/dreame.js", {${merge}}) with tag="追觅签到", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/dreame.png", enable=${dreame}
 
 # ===== 以下只给桌面小组件用，不用小组件可以忽略 =====
@@ -142,5 +142,5 @@
 request if ${url} ~= /^http:\/\/1\.1\.1\.1\/checkin\/youpin(\?|$)/i then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/youpin/youpin.js", {${merge}}) with tag="小组件 · 小米有品", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/paperclip-widget.png", timeout=60, enable=${youpin}
 request if ${url} ~= /^http:\/\/1\.1\.1\.1\/checkin\/newmixc(\?|$)/i then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/newmixc/newmixc.js", {${merge}}) with tag="小组件 · 一点万象", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/paperclip-widget.png", timeout=60, enable=${newmixc}
 request if ${url} ~= /^http:\/\/1\.1\.1\.1\/checkin\/youzan(\?|$)/i then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/miniprogram/youzan/youzan.js", {${merge}}) with tag="小组件 · 影视飓风", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/paperclip-widget.png", timeout=60, enable=${youzan}
-request if ${url} ~= /^http:\/\/1\.1\.1\.1\/checkin\/cmcc(\?|$)/i then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/cmcc/cmcc.js", {${merge}}) with tag="小组件 · 中国移动", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/paperclip-widget.png", timeout=60, enable=${cmcc}
+request if ${url} ~= /^http:\/\/1\.1\.1\.1\/checkin\/cmcc(\?|$)/i then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/cmcc/cmcc.js", {${merge}}) with tag="小组件 · 中国移动", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/paperclip-widget.png", timeout=300, enable=${cmcc}
 request if ${url} ~= /^http:\/\/1\.1\.1\.1\/checkin\/dreame(\?|$)/i then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/dreame/dreame.js", {${merge}}) with tag="小组件 · 追觅", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/paperclip-widget.png", timeout=60, enable=${dreame}

```
</details>
- 处理 res/parsed/MaYIHEI/config/paperclip-checkin.lpx · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -103,7 +103,7 @@
 cron "5 9 * * *" then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/youpin/youpin.js", {${merge}}) with tag="小米有品签到", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/youpin.png", enable=${youpin}
 cron "37 8 * * *" then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/newmixc/newmixc.js", {${merge}}) with tag="一点万象签到", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/newmixc.png", enable=${newmixc}
 cron "55 8 * * *" then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/miniprogram/youzan/youzan.js", {${merge}}) with tag="影视飓风签到", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/youzan.png", enable=${youzan}
-cron "20 8 * * *" then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/cmcc/cmcc.js", {${merge}}) with tag="中国移动签到", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/cmcc.png", timeout=60, enable=${cmcc}
+cron "20 8 * * *" then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/cmcc/cmcc.js", {${merge}}) with tag="中国移动签到", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/cmcc.png", timeout=300, enable=${cmcc}
 cron "33 8 * * *" then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/dreame/dreame.js", {${merge}}) with tag="追觅签到", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/dreame.png", enable=${dreame}
 
 # ===== 以下只给桌面小组件用，不用小组件可以忽略 =====
@@ -142,5 +142,5 @@
 request if ${url} ~= /^http:\/\/1\.1\.1\.1\/checkin\/youpin(\?|$)/i then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/youpin/youpin.js", {${merge}}) with tag="小组件 · 小米有品", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/paperclip-widget.png", timeout=60, enable=${youpin}
 request if ${url} ~= /^http:\/\/1\.1\.1\.1\/checkin\/newmixc(\?|$)/i then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/newmixc/newmixc.js", {${merge}}) with tag="小组件 · 一点万象", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/paperclip-widget.png", timeout=60, enable=${newmixc}
 request if ${url} ~= /^http:\/\/1\.1\.1\.1\/checkin\/youzan(\?|$)/i then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/miniprogram/youzan/youzan.js", {${merge}}) with tag="小组件 · 影视飓风", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/paperclip-widget.png", timeout=60, enable=${youzan}
-request if ${url} ~= /^http:\/\/1\.1\.1\.1\/checkin\/cmcc(\?|$)/i then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/cmcc/cmcc.js", {${merge}}) with tag="小组件 · 中国移动", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/paperclip-widget.png", timeout=60, enable=${cmcc}
+request if ${url} ~= /^http:\/\/1\.1\.1\.1\/checkin\/cmcc(\?|$)/i then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/cmcc/cmcc.js", {${merge}}) with tag="小组件 · 中国移动", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/paperclip-widget.png", timeout=300, enable=${cmcc}
 request if ${url} ~= /^http:\/\/1\.1\.1\.1\/checkin\/dreame(\?|$)/i then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/dreame/dreame.js", {${merge}}) with tag="小组件 · 追觅", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/paperclip-widget.png", timeout=60, enable=${dreame}

```
</details>
- 原始 res/source/MaYIHEI/js/cmcc.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -25,7 +25,7 @@
  * 中国移动 Cookie = type=http-request,pattern=^https:\/\/client\.app\.coc\.10086\.cn\/biz-orange\/[LD]N\/uam(onekey|randcode)login\/autoLogin,requires-body=true,max-size=0,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/cmcc/cmcc.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/cmcc.png
  * 中国移动 Cookie 2 = type=http-request,pattern=^https:\/\/clientaccess\.10086\.cn\/biz-orange\/BN\/scoreQueryService\/getScoreQuery,requires-body=true,max-size=0,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/cmcc/cmcc.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/cmcc.png
  * 中国移动 Cookie 3 = type=http-request,pattern=^https:\/\/h5\.bj\.10086\.cn\/ActSignIn2023\/doPrize,requires-body=false,max-size=0,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/cmcc/cmcc.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/cmcc.png
- * 中国移动签到 = type=cron,cronexp=20 8 * * *,timeout=60,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/cmcc/cmcc.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/cmcc.png
+ * 中国移动签到 = type=cron,cronexp=20 8 * * *,timeout=300,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/cmcc/cmcc.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/cmcc.png
  *
  * ===== Quantumult X =====
  * [MITM]
@@ -42,7 +42,7 @@
  *   script:
  *     - name: 中国移动签到
  *       cron: '20 8 * * *'
- *       timeout: 60
+ *       timeout: 300
  * http:
  *   mitm:
  *     - "client.app.coc.10086.cn"

```
</details>
- 处理 res/parsed/MaYIHEI/js/cmcc.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -25,7 +25,7 @@
  * 中国移动 Cookie = type=http-request,pattern=^https:\/\/client\.app\.coc\.10086\.cn\/biz-orange\/[LD]N\/uam(onekey|randcode)login\/autoLogin,requires-body=true,max-size=0,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/cmcc/cmcc.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/cmcc.png
  * 中国移动 Cookie 2 = type=http-request,pattern=^https:\/\/clientaccess\.10086\.cn\/biz-orange\/BN\/scoreQueryService\/getScoreQuery,requires-body=true,max-size=0,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/cmcc/cmcc.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/cmcc.png
  * 中国移动 Cookie 3 = type=http-request,pattern=^https:\/\/h5\.bj\.10086\.cn\/ActSignIn2023\/doPrize,requires-body=false,max-size=0,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/cmcc/cmcc.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/cmcc.png
- * 中国移动签到 = type=cron,cronexp=20 8 * * *,timeout=60,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/cmcc/cmcc.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/cmcc.png
+ * 中国移动签到 = type=cron,cronexp=20 8 * * *,timeout=300,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/cmcc/cmcc.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/cmcc.png
  *
  * ===== Quantumult X =====
  * [MITM]
@@ -42,7 +42,7 @@
  *   script:
  *     - name: 中国移动签到
  *       cron: '20 8 * * *'
- *       timeout: 60
+ *       timeout: 300
  * http:
  *   mitm:
  *     - "client.app.coc.10086.cn"

```
</details>
- 原始 res/source/MaYIHEI/js/nodeseek.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -6,7 +6,7 @@
  *
  * @Author: MaYIHEI <https://github.com/MaYIHEI/paperclip>
  * @Channel: Telegram 频道 https://t.me/mayihei
- * @Updated: 2026-12-11
+ * @Updated: 2026-12-25
  *
  * ===== Loon =====
  * [MITM]
@@ -77,7 +77,7 @@
 const CHECKIN_RUN = typeof $request !== "undefined" && /^http:\/\/1\.1\.1\.1\/checkin\//.test($request.url);
 if (CHECKIN_RUN) { const end = $.done.bind($); $.done = () => end({ response: { status: 200, headers: { "Content-Type": "application/json; charset=utf-8" }, body: $.getdata("nodeseek_status") || "{}" } }); }
 
-const SCRIPT_VERSION = "2026-12-11.r2";
+const SCRIPT_VERSION = "2026-12-25.r1";
 $.log("[INFO] 脚本版本 " + SCRIPT_VERSION);
 
 const UA_FALLBACK = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1";
@@ -104,6 +104,8 @@
             "Sec-Fetch-Dest": "empty",
         },
         body: "",
+        // Loon 的 $httpClient 默认走 HTTP/1.1,浏览器是 HTTP/2;Loon Build 715+ 可指定 h2,其他客户端不传
+        ...($.isLoon() ? { alpn: "h2" } : {}),
     }, (err, resp, data) => {
         const status = resp && resp.status;
         const h = (resp && resp.headers) || {};
@@ -116,8 +118,8 @@
         let res;
         try { res = JSON.parse(data); } catch (_) {
             const cf = /Just a moment|challenge-platform/.test(data || "");
-            saveStatus(cf ? "cookie" : "fail", cf ? "被 Cloudflare 拦截" : "响应异常 " + status);
-            $.msg("NodeSeek", cf ? "❌ 被 Cloudflare 拦截" : "❌ 响应异常", cf ? "用浏览器打开 nodeseek.com 刷新 Cookie 后重试" : "status=" + status);
+            saveStatus("fail", cf ? "被 Cloudflare 验证拦截" : "响应异常 " + status);
+            $.msg("NodeSeek", cf ? "❌ 被 Cloudflare 验证拦截" : "❌ 响应异常", cf ? "请求在到达 NodeSeek 之前被 Cloudflare 拦下,和 Cookie 无关,重新抓取没有用" : "status=" + status);
             return $.done();
         }
         const msg = res.message || "";

```
</details>
- 处理 res/parsed/MaYIHEI/js/nodeseek.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -6,7 +6,7 @@
  *
  * @Author: MaYIHEI <https://github.com/MaYIHEI/paperclip>
  * @Channel: Telegram 频道 https://t.me/mayihei
- * @Updated: 2026-12-11
+ * @Updated: 2026-12-25
  *
  * ===== Loon =====
  * [MITM]
@@ -112,7 +112,7 @@
   });
 }
 
-const SCRIPT_VERSION = "2026-12-11.r2";
+const SCRIPT_VERSION = "2026-12-25.r1";
 $.log("[INFO] 脚本版本 " + SCRIPT_VERSION);
 
 const UA_FALLBACK =
@@ -140,6 +140,10 @@
       "Sec-Fetch-Dest": "empty",
     },
     body: "",
+    // Loon 的 $httpClient 默认走 HTTP/1.1,浏览器是 HTTP/2;Loon Build 715+ 可指定 h2,其他客户端不传
+    ...($.isLoon() ? {
+      alpn: "h2"
+    } : {}),
   }, (err, resp, data) => {
     const status = resp && resp.status;
     const h = (resp && resp.headers) || {};
@@ -155,10 +159,10 @@
       res = JSON.parse(data);
     } catch (_) {
       const cf = /Just a moment|challenge-platform/.test(data || "");
-      saveStatus(cf ? "cookie" : "fail", cf ? "被 Cloudflare 拦截" : "响应异常 " +
-        status);
-      $.msg("NodeSeek", cf ? "❌ 被 Cloudflare 拦截" : "❌ 响应异常", cf ?
-        "用浏览器打开 nodeseek.com 刷新 Cookie 后重试" : "status=" + status);
+      saveStatus("fail", cf ? "被 Cloudflare 验证拦截" : "响应异常 " + status);
+      $.msg("NodeSeek", cf ? "❌ 被 Cloudflare 验证拦截" : "❌ 响应异常", cf ?
+        "请求在到达 NodeSeek 之前被 Cloudflare 拦下,和 Cookie 无关,重新抓取没有用" :
+        "status=" + status);
       return $.done();
     }
     const msg = res.message || "";

```
</details>
- 原始 res/source/MaYIHEI/js/wps.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -6,7 +6,7 @@
  *
  * @Author: MaYIHEI <https://github.com/MaYIHEI/paperclip>
  * @Channel: Telegram 频道 https://t.me/mayihei
- * @Updated: 2026-12-11
+ * @Updated: 2026-12-25
  *
  * ===== Loon =====
  * [MITM]
@@ -70,7 +70,7 @@
     };
 }
 
-const SCRIPT_VERSION = "2026-12-11.r3"; // 改一次 +1,确认拉到最新版
+const SCRIPT_VERSION = "2026-12-25.r1"; // 改一次 +1,确认拉到最新版
 $.log(`[INFO] 脚本版本 ${SCRIPT_VERSION}`);
 
 const CK_KEY = "wps_sid"; // 旧版单账号 / BoxJS 手填:下次运行时并入账号列表后清空
@@ -327,7 +327,7 @@
 
         // aesKey = 22 位随机 + 10 位 unix 秒;extra = AES(明文);token = RSA(aesKey)
         const aesKey = genAesKey();
-        const plain = JSON.stringify({ user_id: uid, platform: 32 }); // 32 = iPhone(平台位码,公开常量)
+        const plain = JSON.stringify({ user_id: Number(uid), platform: 32 }); // user_id 必须是数字(列表里存的是字符串);32 = iPhone(平台位码,公开常量)
         const extra = aesEncrypt(plain, aesKey, aesKey.substr(0, 16));
         const token = rsaEncryptB64(aesKey, pubKeyB64);
 

```
</details>
- 处理 res/parsed/MaYIHEI/js/wps.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -6,7 +6,7 @@
  *
  * @Author: MaYIHEI <https://github.com/MaYIHEI/paperclip>
  * @Channel: Telegram 频道 https://t.me/mayihei
- * @Updated: 2026-12-11
+ * @Updated: 2026-12-25
  *
  * ===== Loon =====
  * [MITM]
@@ -93,7 +93,7 @@
   };
 }
 
-const SCRIPT_VERSION = "2026-12-11.r3"; // 改一次 +1,确认拉到最新版
+const SCRIPT_VERSION = "2026-12-25.r1"; // 改一次 +1,确认拉到最新版
 $.log(`[INFO] 脚本版本 ${SCRIPT_VERSION}`);
 
 const CK_KEY = "wps_sid"; // 旧版单账号 / BoxJS 手填:下次运行时并入账号列表后清空
@@ -443,9 +443,9 @@
     // aesKey = 22 位随机 + 10 位 unix 秒;extra = AES(明文);token = RSA(aesKey)
     const aesKey = genAesKey();
     const plain = JSON.stringify({
-      user_id: uid,
+      user_id: Number(uid),
       platform: 32
-    }); // 32 = iPhone(平台位码,公开常量)
+    }); // user_id 必须是数字(列表里存的是字符串);32 = iPhone(平台位码,公开常量)
     const extra = aesEncrypt(plain, aesKey, aesKey.substr(0, 16));
     const token = rsaEncryptB64(aesKey, pubKeyB64);
 

```
</details>
- 原始 res/source/RuCu6/config/bilibili.lpx · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -2,7 +2,7 @@
 #!desc=没有广告的哔哩哔哩更值得干杯。
 #!author=RuCu6[https://github.com/RuCu6], kokoryh[https://github.com/kokoryh], 可莉🅥[https://gitlab.com/lodepuly/vpn_tool]
 #!icon=https://rucu6.pages.dev/Icons/app/bilibili.png
-#!date=2026-12-23 03:24
+#!date=2026-12-26 02:20
 #!loon_version=3.5.1(978)
 
 [Argument]
@@ -12,7 +12,7 @@
 purifyComment=switch, true, false, tag=过滤「评论区」置顶广告, desc=true:开启 false:关闭
 bsbHost=input, "bsb.prts.cc", tag=配置「空降助手」域名, desc=脚本拉取空降片段的域名
 bsbPolicy=input, "Bypass", tag=配置「空降助手」策略, desc=拉取空降片段走的策略组，DIRECT 为直连
-cdnHost=select, "upos-sz-mirrorcos.bilivideo.com", "upos-sz-mirrorali.bilivideo.com", "upos-sz-mirrorcosov.bilivideo.com", "upos-sz-mirroraliov.bilivideo.com", tag=配置「自定义CDN」, desc=cos:腾讯云 ali:阿里云 cosov:腾讯云海外 aliov:阿里云海外
+cdnHost=select, "upos-sz-mirrorcos.bilivideo.com", "upos-sz-mirrorcosb.bilivideo.com", "upos-sz-mirrorcoso1.bilivideo.com", "upos-sz-mirrorali.bilivideo.com", "upos-sz-mirroralib.bilivideo.com", "upos-sz-mirroralio1.bilivideo.com", "upos-sz-mirrorcosov.bilivideo.com", "upos-sz-mirroraliov.bilivideo.com", tag=配置「自定义CDN」, desc=cos:腾讯云；ali:阿里云；cosov:腾讯云海外；aliov:阿里云海外
 displayUpList=select, "show", "hide", "auto", tag=配置「最常访问」, desc=show:始终显示 hide:始终隐藏 auto:仅当列表中存在直播状态时显示
 logLevel=select, "error", "warn", "info", "debug", "off", tag=配置「日志等级」, desc=日志等级
 

```
</details>
- 处理 res/parsed/RuCu6/config/bilibili.lpx · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -2,7 +2,7 @@
 #!desc=没有广告的哔哩哔哩更值得干杯。
 #!author=RuCu6[https://github.com/RuCu6], kokoryh[https://github.com/kokoryh], 可莉🅥[https://gitlab.com/lodepuly/vpn_tool]
 #!icon=https://rucu6.pages.dev/Icons/app/bilibili.png
-#!date=2026-12-23 03:24
+#!date=2026-12-26 02:20
 #!loon_version=3.5.1(978)
 
 [Argument]
@@ -12,7 +12,7 @@
 purifyComment=switch, true, false, tag=过滤「评论区」置顶广告, desc=true:开启 false:关闭
 bsbHost=input, "bsb.prts.cc", tag=配置「空降助手」域名, desc=脚本拉取空降片段的域名
 bsbPolicy=input, "Bypass", tag=配置「空降助手」策略, desc=拉取空降片段走的策略组，DIRECT 为直连
-cdnHost=select, "upos-sz-mirrorcos.bilivideo.com", "upos-sz-mirrorali.bilivideo.com", "upos-sz-mirrorcosov.bilivideo.com", "upos-sz-mirroraliov.bilivideo.com", tag=配置「自定义CDN」, desc=cos:腾讯云 ali:阿里云 cosov:腾讯云海外 aliov:阿里云海外
+cdnHost=select, "upos-sz-mirrorcos.bilivideo.com", "upos-sz-mirrorcosb.bilivideo.com", "upos-sz-mirrorcoso1.bilivideo.com", "upos-sz-mirrorali.bilivideo.com", "upos-sz-mirroralib.bilivideo.com", "upos-sz-mirroralio1.bilivideo.com", "upos-sz-mirrorcosov.bilivideo.com", "upos-sz-mirroraliov.bilivideo.com", tag=配置「自定义CDN」, desc=cos:腾讯云；ali:阿里云；cosov:腾讯云海外；aliov:阿里云海外
 displayUpList=select, "show", "hide", "auto", tag=配置「最常访问」, desc=show:始终显示 hide:始终隐藏 auto:仅当列表中存在直播状态时显示
 logLevel=select, "error", "warn", "info", "debug", "off", tag=配置「日志等级」, desc=日志等级
 

```
</details>
- 原始 res/source/RuCu6/config/myblockads.lpx · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -2,7 +2,7 @@
 #!desc=Walalala 自用去广告大合集。
 #!author=RuCu6[https://github.com/RuCu6]
 #!icon=https://rucu6.pages.dev/Icons/app/walalala.png
-#!date=2026-12-23 03:29
+#!date=2026-12-25 10:41
 #!loon_version=3.5.1(978)
 
 [Rule]
@@ -67,7 +67,7 @@
 DOMAIN, a.bolinkpay.com, REJECT
 DOMAIN, tsad.bolink.club, REJECT
 DOMAIN-SUFFIX, zzspider.com, REJECT
-URL-REGEX, "^https:\/\/[^\/]+\.bolinkpay\.com\/(unionapi\/ad\/(getadcommon|getZfdNewAd|pushZfbNewResult)|capp\/api\/information\/(getAnXinAd|clickad)|capp\/coupon\/getPasswd3)(\?|$)", REJECT
+URL-REGEX, "^https:\/\/[^\/]+\.bolinkpay\.com\/(unionapi\/ad\/(getadcommon|getPagePassWord|getZfdNewAd|pushZfbNewResult)|capp\/api\/information\/(getAnXinAd|clickad)|capp\/coupon\/getPasswd3)(\?|$)", REJECT
 
 # ======= C ======= #
 # 昌原云充

```
</details>
- 处理 res/parsed/RuCu6/config/myblockads.lpx · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -2,7 +2,7 @@
 #!desc=Walalala 自用去广告大合集。
 #!author=RuCu6[https://github.com/RuCu6]
 #!icon=https://rucu6.pages.dev/Icons/app/walalala.png
-#!date=2026-12-23 03:29
+#!date=2026-12-25 10:41
 #!loon_version=3.5.1(978)
 
 [Rule]
@@ -67,7 +67,7 @@
 DOMAIN, a.bolinkpay.com, REJECT
 DOMAIN, tsad.bolink.club, REJECT
 DOMAIN-SUFFIX, zzspider.com, REJECT
-URL-REGEX, "^https:\/\/[^\/]+\.bolinkpay\.com\/(unionapi\/ad\/(getadcommon|getZfdNewAd|pushZfbNewResult)|capp\/api\/information\/(getAnXinAd|clickad)|capp\/coupon\/getPasswd3)(\?|$)", REJECT
+URL-REGEX, "^https:\/\/[^\/]+\.bolinkpay\.com\/(unionapi\/ad\/(getadcommon|getPagePassWord|getZfdNewAd|pushZfbNewResult)|capp\/api\/information\/(getAnXinAd|clickad)|capp\/coupon\/getPasswd3)(\?|$)", REJECT
 
 # ======= C ======= #
 # 昌原云充

```
</details>
- 原始 res/source/RuCu6/js/bilibili.json.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,4 +1,4 @@
-// 2026-12-03 20:41
+// 2026-12-26 02:09
 
 const url = $request.url;
 let optimizeCdn = false;
@@ -266,7 +266,15 @@
   const MIRROR_REGEX = /^https?:\/\/(?:upos-\w+-(?!302)[^/]+|(?:upos|proxy)-tf-[^/]+)\.(?:bilivideo|akamaized)\.(?:com|net)\/upgcxcode/;
   const MCDN_REGEX = /^https?:\/\/(?:(?:\d{1,3}\.){3}\d{1,3}|[^/]+\.mcdn\.bilivideo\.(?:cn|com|net))(?::\d{1,5})?\/v\d\/resource/;
   const MIRROR_HOST_TO_REWRITE_REGEX = /^upos-\w+-mirror(?!cos|ali)/;
-  const PRIORITY = { MIRROR: 1, PCDN: 2, OS: 3, MCDN: 4, UNKNOWN: 5 };
+  const KNOWN_MIRROR_HOSTS = [
+    "upos-sz-mirrorcos.bilivideo.com",
+    "upos-sz-mirrorcosb.bilivideo.com",
+    "upos-sz-mirrorcoso1.bilivideo.com",
+    "upos-sz-mirrorali.bilivideo.com",
+    "upos-sz-mirroralib.bilivideo.com",
+    "upos-sz-mirroralio1.bilivideo.com"
+  ];
+  const PRIORITY = { MIRROR: 1, PCDN: 2, OS: 3, MCDN: 4, MCDN_IMMUTABLE: 5, UNKNOWN: 6 };
   function classify(u) {
     if (u.pathname.startsWith("/upgcxcode/")) {
       const os = u.searchParams.get("os") || "";
@@ -275,7 +283,7 @@
       return "PCDN";
     }
     if (MCDN_REGEX.test(u.href)) return "MCDN";
-    if (P2P_HOST_SUFFIXES.some((suffix) => u.hostname.endsWith(suffix)) && u.pathname.startsWith("/v1/resource/")) return "MCDN";
+    if (P2P_HOST_SUFFIXES.some((suffix) => u.hostname.endsWith(suffix)) && u.pathname.startsWith("/v1/resource/")) return "MCDN_IMMUTABLE";
     return "UNKNOWN";
   }
   function rewrite(u, type) {
@@ -295,14 +303,35 @@
   function optimizeResource(resource) {
     const isSnake = "base_url" in resource;
     const urls = isSnake ? [resource.base_url, ...(resource.backup_url || [])] : [resource.baseUrl, ...(resource.backupUrl || [])];
+    const presentHosts = [target];
+    let reference = null;
+    let spareMirrorHosts = null;
     const sorted = urls
       .map((original) => {
         const u = new URL(original);
         const type = classify(u);
-        return { url: rewrite(u, type), priority: PRIORITY[type] };
+        if (type === "MIRROR" || type === "PCDN") {
+          presentHosts.push(u.hostname);
+          reference = u;
+        }
+        return { url: rewrite(u, type), type, priority: PRIORITY[type] };
       })
       .sort((a, b) => a.priority - b.priority)
-      .map(({ url }) => url);
+      .map(({ url, type }) => {
+        // mcdn 链接不可直接改 host, 用已知 mirror 域名套在参考链接上替换 (上游 357f381)
+        if (type === "MCDN_IMMUTABLE" && reference) {
+          spareMirrorHosts ??= KNOWN_MIRROR_HOSTS.filter((host) => !presentHosts.includes(host));
+          const host = spareMirrorHosts.pop();
+          if (host) {
+            const next = new URL(reference.href);
+            next.protocol = "http:";
+            next.port = "";
+            next.host = host;
+            return next.href;
+          }
+        }
+        return url;
+      });
     if (isSnake) {
       resource.base_url = sorted[0];
       resource.backup_url = sorted.slice(1);

```
</details>
- 处理 res/parsed/RuCu6/js/bilibili.json.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,4 +1,4 @@
-// 2026-12-03 20:41
+// 2026-12-26 02:09
 
 const url = $request.url;
 let optimizeCdn = false;
@@ -279,12 +279,21 @@
   const MCDN_REGEX =
     /^https?:\/\/(?:(?:\d{1,3}\.){3}\d{1,3}|[^/]+\.mcdn\.bilivideo\.(?:cn|com|net))(?::\d{1,5})?\/v\d\/resource/;
   const MIRROR_HOST_TO_REWRITE_REGEX = /^upos-\w+-mirror(?!cos|ali)/;
+  const KNOWN_MIRROR_HOSTS = [
+    "upos-sz-mirrorcos.bilivideo.com",
+    "upos-sz-mirrorcosb.bilivideo.com",
+    "upos-sz-mirrorcoso1.bilivideo.com",
+    "upos-sz-mirrorali.bilivideo.com",
+    "upos-sz-mirroralib.bilivideo.com",
+    "upos-sz-mirroralio1.bilivideo.com"
+  ];
   const PRIORITY = {
     MIRROR: 1,
     PCDN: 2,
     OS: 3,
     MCDN: 4,
-    UNKNOWN: 5
+    MCDN_IMMUTABLE: 5,
+    UNKNOWN: 6
   };
 
   function classify(u) {
@@ -297,7 +306,7 @@
     }
     if (MCDN_REGEX.test(u.href)) return "MCDN";
     if (P2P_HOST_SUFFIXES.some((suffix) => u.hostname.endsWith(suffix)) && u
-      .pathname.startsWith("/v1/resource/")) return "MCDN";
+      .pathname.startsWith("/v1/resource/")) return "MCDN_IMMUTABLE";
     return "UNKNOWN";
   }
 
@@ -321,19 +330,43 @@
     const isSnake = "base_url" in resource;
     const urls = isSnake ? [resource.base_url, ...(resource.backup_url || [])] :
       [resource.baseUrl, ...(resource.backupUrl || [])];
+    const presentHosts = [target];
+    let reference = null;
+    let spareMirrorHosts = null;
     const sorted = urls
       .map((original) => {
         const u = new URL(original);
         const type = classify(u);
+        if (type === "MIRROR" || type === "PCDN") {
+          presentHosts.push(u.hostname);
+          reference = u;
+        }
         return {
           url: rewrite(u, type),
+          type,
           priority: PRIORITY[type]
         };
       })
       .sort((a, b) => a.priority - b.priority)
       .map(({
-        url
-      }) => url);
+        url,
+        type
+      }) => {
+        // mcdn 链接不可直接改 host, 用已知 mirror 域名套在参考链接上替换 (上游 357f381)
+        if (type === "MCDN_IMMUTABLE" && reference) {
+          spareMirrorHosts ??= KNOWN_MIRROR_HOSTS.filter((host) => !
+            presentHosts.includes(host));
+          const host = spareMirrorHosts.pop();
+          if (host) {
+            const next = new URL(reference.href);
+            next.protocol = "http:";
+            next.port = "";
+            next.host = host;
+            return next.href;
+          }
+        }
+        return url;
+      });
     if (isSnake) {
       resource.base_url = sorted[0];
       resource.backup_url = sorted.slice(1);

```
</details>
- 原始 res/source/ZenmoFeiShi/config/Yt-zh.snippet · 删除成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,6 +0,0 @@
-#!author=@ZenmoFeiShi
-#!name=YouTube 强制简体中文字幕
-^https://www\.youtube\.com/api/timedtext\?.*_ytzhsub=1 url script-request-header https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/yt-sub-clean.js
-^https://www\.youtube\.com/api/timedtext\? url script-response-body https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/yt-zh-sub.js
-
-hostname = www.youtube.com
\ No newline at end of file

```
</details>
- 处理 res/parsed/ZenmoFeiShi/config/Yt-zh.snippet · 删除成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,6 +0,0 @@
-#!author=@ZenmoFeiShi
-#!name=YouTube 强制简体中文字幕
-^https://www\.youtube\.com/api/timedtext\?.*_ytzhsub=1 url script-request-header https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/yt-sub-clean.js
-^https://www\.youtube\.com/api/timedtext\? url script-response-body https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/yt-zh-sub.js
-
-hostname = www.youtube.com
\ No newline at end of file

```
</details>
- 原始 res/source/ZenmoFeiShi/js/yt-sub-clean.js · 删除成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,6 +0,0 @@
-
-
-var headers = Object.assign({}, $request.headers);
-delete headers['Cookie'];
-delete headers['cookie'];
-$done({ headers: headers });

```
</details>
- 处理 res/parsed/ZenmoFeiShi/js/yt-sub-clean.js · 删除成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,6 +0,0 @@
-var headers = Object.assign({}, $request.headers);
-delete headers['Cookie'];
-delete headers['cookie'];
-$done({
-  headers: headers
-});

```
</details>
- 原始 res/source/ZenmoFeiShi/js/yt-zh-sub.js · 删除成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,49 +0,0 @@
-
-const TAG = '[YT-ZH-Sub]';
-
-(function() {
-    var url = $request.url;
-
-    if (/[?&]tlang=zh/.test(url) || /[?&]lang=zh/.test(url)) {
-        console.log(TAG + ' already zh, skip');
-        $done({});
-        return;
-    }
-
-    var zhUrl = url + '&tlang=zh-Hans&_ytzhsub=1';
-
-    var headers = {};
-    if ($request.headers) {
-        var keys = Object.keys($request.headers);
-        for (var i = 0; i < keys.length; i++) {
-            var k = keys[i];
-            if (k.toLowerCase() !== 'host') {
-                headers[k] = $request.headers[k];
-            }
-        }
-    }
-    delete headers['Cookie'];
-    delete headers['cookie'];
-
-    console.log(TAG + ' fetching zh: ' + zhUrl.substring(0, 120));
-
-    $task.fetch({
-        url: zhUrl,
-        method: 'GET',
-        headers: headers
-    }).then(function(resp) {
-        var status = resp.statusCode || resp.status || 0;
-        console.log(TAG + ' fetch status=' + status + ' bodyLen=' + (resp.body ? resp.body.length : 0));
-
-        if (status === 200 && resp.body && resp.body.length > 100) {
-            console.log(TAG + ' replaced with zh subtitle');
-            $done({ body: resp.body });
-        } else {
-            console.log(TAG + ' fetch failed, keep original');
-            $done({});
-        }
-    }, function(err) {
-        console.log(TAG + ' fetch error: ' + (err.error || err));
-        $done({});
-    });
-})();

```
</details>
- 处理 res/parsed/ZenmoFeiShi/js/yt-zh-sub.js · 删除成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,51 +0,0 @@
-const TAG = '[YT-ZH-Sub]';
-
-(function() {
-  var url = $request.url;
-
-  if (/[?&]tlang=zh/.test(url) || /[?&]lang=zh/.test(url)) {
-    console.log(TAG + ' already zh, skip');
-    $done({});
-    return;
-  }
-
-  var zhUrl = url + '&tlang=zh-Hans&_ytzhsub=1';
-
-  var headers = {};
-  if ($request.headers) {
-    var keys = Object.keys($request.headers);
-    for (var i = 0; i < keys.length; i++) {
-      var k = keys[i];
-      if (k.toLowerCase() !== 'host') {
-        headers[k] = $request.headers[k];
-      }
-    }
-  }
-  delete headers['Cookie'];
-  delete headers['cookie'];
-
-  console.log(TAG + ' fetching zh: ' + zhUrl.substring(0, 120));
-
-  $task.fetch({
-    url: zhUrl,
-    method: 'GET',
-    headers: headers
-  }).then(function(resp) {
-    var status = resp.statusCode || resp.status || 0;
-    console.log(TAG + ' fetch status=' + status + ' bodyLen=' + (resp
-      .body ? resp.body.length : 0));
-
-    if (status === 200 && resp.body && resp.body.length > 100) {
-      console.log(TAG + ' replaced with zh subtitle');
-      $done({
-        body: resp.body
-      });
-    } else {
-      console.log(TAG + ' fetch failed, keep original');
-      $done({});
-    }
-  }, function(err) {
-    console.log(TAG + ' fetch error: ' + (err.error || err));
-    $done({});
-  });
-})();

```
</details>
- 原始 res/source/fmz200/config/XWebAds.plugin · 删除成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,17 +0,0 @@
-#!name=X(Twitter)网页版去广告
-#!desc=移除网页版 X (Twitter) 广告。
-#!author=奶思[https://github.com/fmz200]
-#!icon=https://raw.githubusercontent.com/fmz200/wool_scripts/main/icons/apps/X.png
-#!tag=奶思的模块
-#!homepage=https://github.com/fmz200/wool_scripts
-#!raw-url=https://github.com/fmz200/wool_scripts/raw/main/Loon/plugin/XWebAds.plugin
-#!tg-channel=https://t.me/inaisi
-#!tag=去广告, X, 奶思
-#!system=iOS, iPadOS
-#!date=2026-04-26 09:30:00
-
-[Script]
-http-response ^https?:\/\/x\.com\/i\/api\/graphql\/[^\/]+\/(HomeTimeline|HomeLatestTimeline|TweetDetail) script-path=https://raw.githubusercontent.com/fmz200/wool_scripts/main/Scripts/X/X_ads.js, requires-body=true, tag=X网页版去广告
-
-[MITM]
-hostname = x.com
\ No newline at end of file

```
</details>
- 处理 res/parsed/fmz200/config/XWebAds.plugin · 删除成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,17 +0,0 @@
-#!name=X(Twitter)网页版去广告
-#!desc=移除网页版 X (Twitter) 广告。
-#!author=奶思[https://github.com/fmz200]
-#!icon=https://raw.githubusercontent.com/fmz200/wool_scripts/main/icons/apps/X.png
-#!tag=奶思的模块
-#!homepage=https://github.com/fmz200/wool_scripts
-#!raw-url=https://github.com/fmz200/wool_scripts/raw/main/Loon/plugin/XWebAds.plugin
-#!tg-channel=https://t.me/inaisi
-#!tag=去广告, X, 奶思
-#!system=iOS, iPadOS
-#!date=2026-04-26 09:30:00
-
-[Script]
-http-response ^https?:\/\/x\.com\/i\/api\/graphql\/[^\/]+\/(HomeTimeline|HomeLatestTimeline|TweetDetail) script-path=https://raw.githubusercontent.com/fmz200/wool_scripts/main/Scripts/X/X_ads.js, requires-body=true, tag=X网页版去广告
-
-[MITM]
-hostname = x.com
\ No newline at end of file

```
</details>
- 原始 res/source/fmz200/config/weibo.plugin · 删除成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,142 +0,0 @@
-#!name=微博去广告&净化
-#!desc=去除常见的广告和部分多余的模块
-#!author=奶思[https://github.com/fmz200]
-#!homepage=https://github.com/fmz200/wool_scripts
-#!icon=https://raw.githubusercontent.com/fmz200/wool_scripts/main/icons/apps/Weibo-00.png
-#!raw-url=https://github.com/fmz200/wool_scripts/raw/main/Loon/plugin/weibo.plugin
-#!tg-channel=https://t.me/inaisi
-#!category=奶思的模块
-#!tag = 去广告, 微博, fmz200
-#!system = iOS, iPadOS
-#!system_version = 
-#!loon_version = 
-#!date=2025-12-16 21:33:23
-#############################################
-# > "reject"        策略返回 HTTP 状态码 404,不附带任何额外内容
-# > "reject-200"    策略返回 HTTP 状态码 200,不附带任何额外内容
-# > "reject-img"    策略返回 HTTP 状态码 200,同时附带 1px gif
-# > "reject-dict"   策略返回 HTTP 状态码 200,同时附带一个空的 JSON 对象
-# > "reject-array"  策略返回 HTTP 状态码 200,同时附带一个空的 JSON 数组
-# > "reject-drop"   拒绝并丢弃请求，且不会返回任何响应。
-#############################################
-
-[Argument]
-MainTabFilter = switch,true,false,tag = 顶部 Tab 过滤,desc = 顶部 Tab 过滤
-
-[Rule]
-# 收集用户信息，上传用户日志的请求
-URL-REGEX, ^https?:\/\/api\.weibo\.cn\/2\/(push\/active|client\/addlog_batch|ad\/preload), REJECT-DROP
-URL-REGEX, ^https?:\/\/api-cloudim\.api\.weibo\.com\/v1\/log\/, REJECT-DROP
-
-# 微博开屏广告
-DOMAIN-SUFFIX, biz.weibo.com, REJECT
-DOMAIN, bootpreload.uve.weibo.com, REJECT
-# 其他广告
-DOMAIN-SUFFIX, fastimage.uve.weibo.com, REJECT
-DOMAIN-SUFFIX, adimg.vue.weibo.com, REJECT
-DOMAIN-SUFFIX, zymo.mps.weibo.com, REJECT
-DOMAIN-SUFFIX, weibomingzi.com, REJECT
-DOMAIN-SUFFIX, sdkapp.uve.weibo.com, REJECT
-DOMAIN-SUFFIX, promote.biz.weibo.cn, REJECT
-DOMAIN-SUFFIX, gw5.push.mcp.weibo.cn, REJECT
-DOMAIN-SUFFIX, gw6.push.mcp.weibo.cn, REJECT
-DOMAIN-SUFFIX, game.weibo.cn, REJECT
-DOMAIN-SUFFIX, adimg.uve.weibo.com, REJECT
-DOMAIN-SUFFIX, game.weibo.com, REJECT
-DOMAIN-SUFFIX, ads.viber.com, REJECT
-DOMAIN-SUFFIX, ads-d.viber.com, REJECT
-DOMAIN-SUFFIX, ads.aws.viber.com, REJECT
-DOMAIN-SUFFIX, alitui.weibo.com, REJECT
-DOMAIN-SUFFIX, dp.im.weibo.cn, REJECT
-DOMAIN-SUFFIX, biz.weibo.com.cn, REJECT
-DOMAIN-SUFFIX, click.uve.weibo.com, REJECT
-DOMAIN-SUFFIX, wax.weibo.com, REJECT
-DOMAIN-SUFFIX, wbapp.uve.weibo.com, REJECT
-DOMAIN-SUFFIX, widget.weibo.com, REJECT
-DOMAIN-SUFFIX, dsp.edm.weibo.cn, REJECT
-DOMAIN-SUFFIX, alitui.weibo.com.cn, REJECT
-DOMAIN-SUFFIX, tui.weibo.com, REJECT
-DOMAIN-SUFFIX, wax.weibo.com.cn, REJECT
-DOMAIN-SUFFIX, ad.weibo.com, REJECT
-# 屏蔽信息收集
-DOMAIN, datacollection.uve.weibo.com, REJECT
-DOMAIN, adpinpai.video.weibocdn.com, REJECT
-
-[Rewrite]
-# 热门视频 | 热推荐
-^https?:\/\/api\.weibo\.c(n|om)\/\d\/(cardlist\?v_f=\d|ad\/weibointl\?) reject-dict
-^https?:\/\/weibointl\.api\.weibo\.c(n|om)\/portal\.php\?a=hot_search_users reject-dict
-# 微博轻享版热搜词
-^https?:\/\/weibointl\.api\.weibo\.cn\/portal\.php\?a=get_searching_info reject-dict
-# 微博轻享版banner广告
-^https?:\/\/weibointl\.api\.weibo\.cn\/portal\.php\?a=trends& response-body-json-jq 'del(.data.banner)'
-# 私信中绿洲的擦边诱导推广
-^https?:\/\/weibointl\.api\.weibo\.c(n|om)\/portal\.php\?a=treehole&auth= reject-dict
-# 屏蔽首页左上角每日的弹窗tips
-^https?:\/\/m?api\.weibo\.c(n|om)\/\d/push\/daily reject-dict
-# 超话按钮的提示
-^https?:\/\/m?api\.weibo\.c(n|om)\/2\/!\/huati\/(discovery_home_bottom_getdotinfo|mobile_discovery_searchchange)\? reject-dict
-# 开屏广告
-^https?:\/\/bootrealtime\.uve\.weibo\.com\/v\d\/ad\/realtime reject-dict
-^https?:\/\/bootpreload\.uve\.weibo\.com\/v\d\/ad\/preload reject-dict
-^https?:\/\/sdkapp\.uve\.weibo\.com\/interface\/sdk\/(get-lbs-cell-info\.php|sdkconfig\.php) REJECT
-# 微博长文章推广
-^https:\/\/card\.weibo\.com\/article\/m\/aj\/(reward|uvead)\? reject-dict
-^https:\/\/weibo\.com\/ttarticle\/x\/m\/aj\/(reward|uvead)\? reject-dict
-# 微博
-^https?:\/\/m?api\.weibo\.c(n|om)\/2\/!\/huati\/discovery_home_bottom_channels reject-dict
-^https?:\/\/m?api\.weibo\.c(n|om)\/2\/!\/chaohua\/discovery\/home_bottom\/switch reject-dict
-^https?:\/\/m?api\.weibo\.c(n|om)\/2\/!\/was\/finder\/searchbarchange\? reject-dict
-^https?:\/\/m?api\.weibo\.c(n|om)\/2\/logservice\/service\? reject
-^https?:\/\/m?api\.weibo\.c(n|om)\/2\/push\/info\? reject
-# 搜索页面净化
-^https?:\/\/m?api\.weibo\.c(n|om)\/2\/cardlist\? response-body-json-jq 'del(.items[] | select(.category == "group"))'
-
-[Script]
-# 微博移除发现页广告
-http-response ^https?:\/\/m?api\.weibo\.c(n|om)\/2\/search\/(finder|container_timeline|container_discover)\? script-path=https://raw.githubusercontent.com/fmz200/wool_scripts/main/Scripts/weibo/weibo_ads.js, requires-body=true, timeout=60, tag=微博移除发现页广告
-
-# 微博热搜页面广告
-http-response ^https?:\/\/m?api\.weibo\.c(n|om)\/2\/(page|flowpage)\? script-path=https://raw.githubusercontent.com/fmz200/wool_scripts/main/Scripts/weibo/weibo_ads.js, requires-body=true, timeout=60, tag=微博热搜页面广告
-
-# 微博话题页面广告
-http-response ^https?:\/\/m?api\.weibo\.c(n|om)\/2\/searchall\? script-path=https://raw.githubusercontent.com/fmz200/wool_scripts/main/Scripts/weibo/weibo_ads.js, requires-body=true, timeout=60, tag=微博话题页面广告
-
-# 微博超话页面广告
-http-response ^https?:\/\/m?api\.weibo\.c(n|om)\/2\/statuses\/container_timeline_topicpage\? script-path=https://raw.githubusercontent.com/fmz200/wool_scripts/main/Scripts/weibo/weibo_ads.js, requires-body=true, timeout=60, tag=微博超话页面广告
-
-# 微博超话tab页净化
-http-response ^https?:\/\/m?api\.weibo\.c(n|om)\/2\/statuses\/container_timeline_topic\? script-path=https://raw.githubusercontent.com/fmz200/wool_scripts/main/Scripts/weibo/weibo_ads.js, requires-body=true, timeout=60, tag=微博超话tab页净化
-
-# 微博详情页面广告
-http-response ^https?:\/\/m?api\.weibo\.c(n|om)\/2\/statuses\/extend\? script-path=https://raw.githubusercontent.com/fmz200/wool_scripts/main/Scripts/weibo/weibo_ads.js, requires-body=true, timeout=60, tag=微博详情页面广告
-http-response ^https?:\/\/m?api\.weibo\.c(n|om)\/2\/statuses\/container_detail\? script-path=https://raw.githubusercontent.com/fmz200/wool_scripts/main/Scripts/weibo/weibo_ads.js, requires-body=true, timeout=60, tag=微博详情页面广告
-
-# 微博最顶部的tab页分组
-http-response ^https?:\/\/m?api\.weibo\.c(n|om)\/2\/groups\/allgroups\/v2 script-path=https://raw.githubusercontent.com/fmz200/wool_scripts/main/Scripts/weibo/weibo_ads.js, requires-body=true, timeout=60, tag=微博最顶部的tab页分组, enable={MainTabFilter}
-
-# 微博评论区广告
-http-response ^https?:\/\/m?api\.weibo\.c(n|om)\/2\/comments\/mix_comments\? script-path=https://raw.githubusercontent.com/fmz200/wool_scripts/main/Scripts/weibo/weibo_ads.js, requires-body=true, timeout=60, tag=微博评论区广告
-http-response ^https?:\/\/m?api\.weibo\.c(n|om)\/2\/statuses\/(container_detail_comment|container_detail_mix)\? script-path=https://raw.githubusercontent.com/fmz200/wool_scripts/main/Scripts/weibo/weibo_ads.js, requires-body=true, timeout=60, tag=微博评论区广告
-
-# 微博转发区广告
-http-response ^https?:\/\/m?api\.weibo\.c(n|om)\/2\/statuses\/container_detail_forward\? script-path=https://raw.githubusercontent.com/fmz200/wool_scripts/main/Scripts/weibo/weibo_ads.js, requires-body=true, timeout=60, tag=微博转发区广告
-http-response ^https?:\/\/m?api\.weibo\.c(n|om)\/2\/statuses\/repost_timeline\? script-path=https://raw.githubusercontent.com/fmz200/wool_scripts/main/Scripts/weibo/weibo_main.js, requires-body=true, timeout=60, tag=微博转发区广告
-
-# 微博去广告以及去除各部分推广模块 - cherish
-http-response ^https?:\/\/m?api\.weibo\.c(n|om)/2/(cardlist|searchall|page|messageflow|statuses/(unread_)?friends(/|_)timeline|groups/timeline|statuses/(container_timeline|container_timeline_hot|unread_hot_timeline|extend|video_mixtimeline)|profile/(me|container_timeline)|video/(community_tab|remind_info|tiny_stream_video_list)|checkin/show|(\!/)?live/media_homelist|comments/build_comments|container/get_item) script-path=https://raw.githubusercontent.com/fmz200/wool_scripts/main/Scripts/weibo/weibo_main.js, requires-body=true, timeout=60, tag=微博去广告以及去除各部分推广模块
-http-response ^https?:\/\/(sdk|wb)app\.uve\.weibo\.com(/interface/sdk/sdkad.php|/wbapplua/wbpullad.lua) script-path=https://raw.githubusercontent.com/zmqcherish/proxy-script/main/weibo_launch.js, requires-body=true, timeout=60, tag=微博去广告以及去除各部分推广模块
-
-# 自定义tab皮肤
-http-response ^https?:\/\/m?api\.weibo\.c(n|om)\/2\/!\/client\/light_skin script-path=https://raw.githubusercontent.com/zmqcherish/proxy-script/main/weibo_main.js, requires-body=true, timeout=60, tag=自定义tab皮肤
-
-# 非会员设置tab皮肤 - cherish
-http-response ^https?:\/\/new\.vip\.weibo\.c(n|om)\/littleskin\/preview script-path=https://raw.githubusercontent.com/zmqcherish/proxy-script/main/weibo_main.js, requires-body=true, timeout=60, tag=非会员设置tab皮肤
-
-# 解锁微博会员APP图标
-http-response ^https?:\/\/new\.vip\.weibo\.c(n|om)\/aj\/appicon\/list script-path=https://github.com/fmz200/wool_scripts/raw/main/Scripts/weibo/weibo_vip.js, requires-body=true, timeout=60, tag=解锁微博会员APP图标
-
-
-[MITM]
-# hostname = api.weibo.cn, mapi.weibo.com, *.uve.weibo.com, new.vip.weibo.cn, *api.weibo.cn, sdkapp.uve.weibo.com
-hostname = *.weibo.cn, *.weibo.com, weibo.com

```
</details>
- 处理 res/parsed/fmz200/config/weibo.plugin · 删除成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,142 +0,0 @@
-#!name=微博去广告&净化
-#!desc=去除常见的广告和部分多余的模块
-#!author=奶思[https://github.com/fmz200]
-#!homepage=https://github.com/fmz200/wool_scripts
-#!icon=https://raw.githubusercontent.com/fmz200/wool_scripts/main/icons/apps/Weibo-00.png
-#!raw-url=https://github.com/fmz200/wool_scripts/raw/main/Loon/plugin/weibo.plugin
-#!tg-channel=https://t.me/inaisi
-#!category=奶思的模块
-#!tag = 去广告, 微博, fmz200
-#!system = iOS, iPadOS
-#!system_version = 
-#!loon_version = 
-#!date=2025-12-16 21:33:23
-#############################################
-# > "reject"        策略返回 HTTP 状态码 404,不附带任何额外内容
-# > "reject-200"    策略返回 HTTP 状态码 200,不附带任何额外内容
-# > "reject-img"    策略返回 HTTP 状态码 200,同时附带 1px gif
-# > "reject-dict"   策略返回 HTTP 状态码 200,同时附带一个空的 JSON 对象
-# > "reject-array"  策略返回 HTTP 状态码 200,同时附带一个空的 JSON 数组
-# > "reject-drop"   拒绝并丢弃请求，且不会返回任何响应。
-#############################################
-
-[Argument]
-MainTabFilter = switch,true,false,tag = 顶部 Tab 过滤,desc = 顶部 Tab 过滤
-
-[Rule]
-# 收集用户信息，上传用户日志的请求
-URL-REGEX, ^https?:\/\/api\.weibo\.cn\/2\/(push\/active|client\/addlog_batch|ad\/preload), REJECT-DROP
-URL-REGEX, ^https?:\/\/api-cloudim\.api\.weibo\.com\/v1\/log\/, REJECT-DROP
-
-# 微博开屏广告
-DOMAIN-SUFFIX, biz.weibo.com, REJECT
-DOMAIN, bootpreload.uve.weibo.com, REJECT
-# 其他广告
-DOMAIN-SUFFIX, fastimage.uve.weibo.com, REJECT
-DOMAIN-SUFFIX, adimg.vue.weibo.com, REJECT
-DOMAIN-SUFFIX, zymo.mps.weibo.com, REJECT
-DOMAIN-SUFFIX, weibomingzi.com, REJECT
-DOMAIN-SUFFIX, sdkapp.uve.weibo.com, REJECT
-DOMAIN-SUFFIX, promote.biz.weibo.cn, REJECT
-DOMAIN-SUFFIX, gw5.push.mcp.weibo.cn, REJECT
-DOMAIN-SUFFIX, gw6.push.mcp.weibo.cn, REJECT
-DOMAIN-SUFFIX, game.weibo.cn, REJECT
-DOMAIN-SUFFIX, adimg.uve.weibo.com, REJECT
-DOMAIN-SUFFIX, game.weibo.com, REJECT
-DOMAIN-SUFFIX, ads.viber.com, REJECT
-DOMAIN-SUFFIX, ads-d.viber.com, REJECT
-DOMAIN-SUFFIX, ads.aws.viber.com, REJECT
-DOMAIN-SUFFIX, alitui.weibo.com, REJECT
-DOMAIN-SUFFIX, dp.im.weibo.cn, REJECT
-DOMAIN-SUFFIX, biz.weibo.com.cn, REJECT
-DOMAIN-SUFFIX, click.uve.weibo.com, REJECT
-DOMAIN-SUFFIX, wax.weibo.com, REJECT
-DOMAIN-SUFFIX, wbapp.uve.weibo.com, REJECT
-DOMAIN-SUFFIX, widget.weibo.com, REJECT
-DOMAIN-SUFFIX, dsp.edm.weibo.cn, REJECT
-DOMAIN-SUFFIX, alitui.weibo.com.cn, REJECT
-DOMAIN-SUFFIX, tui.weibo.com, REJECT
-DOMAIN-SUFFIX, wax.weibo.com.cn, REJECT
-DOMAIN-SUFFIX, ad.weibo.com, REJECT
-# 屏蔽信息收集
-DOMAIN, datacollection.uve.weibo.com, REJECT
-DOMAIN, adpinpai.video.weibocdn.com, REJECT
-
-[Rewrite]
-# 热门视频 | 热推荐
-^https?:\/\/api\.weibo\.c(n|om)\/\d\/(cardlist\?v_f=\d|ad\/weibointl\?) reject-dict
-^https?:\/\/weibointl\.api\.weibo\.c(n|om)\/portal\.php\?a=hot_search_users reject-dict
-# 微博轻享版热搜词
-^https?:\/\/weibointl\.api\.weibo\.cn\/portal\.php\?a=get_searching_info reject-dict
-# 微博轻享版banner广告
-^https?:\/\/weibointl\.api\.weibo\.cn\/portal\.php\?a=trends& response-body-json-jq 'del(.data.banner)'
-# 私信中绿洲的擦边诱导推广
-^https?:\/\/weibointl\.api\.weibo\.c(n|om)\/portal\.php\?a=treehole&auth= reject-dict
-# 屏蔽首页左上角每日的弹窗tips
-^https?:\/\/m?api\.weibo\.c(n|om)\/\d/push\/daily reject-dict
-# 超话按钮的提示
-^https?:\/\/m?api\.weibo\.c(n|om)\/2\/!\/huati\/(discovery_home_bottom_getdotinfo|mobile_discovery_searchchange)\? reject-dict
-# 开屏广告
-^https?:\/\/bootrealtime\.uve\.weibo\.com\/v\d\/ad\/realtime reject-dict
-^https?:\/\/bootpreload\.uve\.weibo\.com\/v\d\/ad\/preload reject-dict
-^https?:\/\/sdkapp\.uve\.weibo\.com\/interface\/sdk\/(get-lbs-cell-info\.php|sdkconfig\.php) REJECT
-# 微博长文章推广
-^https:\/\/card\.weibo\.com\/article\/m\/aj\/(reward|uvead)\? reject-dict
-^https:\/\/weibo\.com\/ttarticle\/x\/m\/aj\/(reward|uvead)\? reject-dict
-# 微博
-^https?:\/\/m?api\.weibo\.c(n|om)\/2\/!\/huati\/discovery_home_bottom_channels reject-dict
-^https?:\/\/m?api\.weibo\.c(n|om)\/2\/!\/chaohua\/discovery\/home_bottom\/switch reject-dict
-^https?:\/\/m?api\.weibo\.c(n|om)\/2\/!\/was\/finder\/searchbarchange\? reject-dict
-^https?:\/\/m?api\.weibo\.c(n|om)\/2\/logservice\/service\? reject
-^https?:\/\/m?api\.weibo\.c(n|om)\/2\/push\/info\? reject
-# 搜索页面净化
-^https?:\/\/m?api\.weibo\.c(n|om)\/2\/cardlist\? response-body-json-jq 'del(.items[] | select(.category == "group"))'
-
-[Script]
-# 微博移除发现页广告
-http-response ^https?:\/\/m?api\.weibo\.c(n|om)\/2\/search\/(finder|container_timeline|container_discover)\? script-path=https://raw.githubusercontent.com/fmz200/wool_scripts/main/Scripts/weibo/weibo_ads.js, requires-body=true, timeout=60, tag=微博移除发现页广告
-
-# 微博热搜页面广告
-http-response ^https?:\/\/m?api\.weibo\.c(n|om)\/2\/(page|flowpage)\? script-path=https://raw.githubusercontent.com/fmz200/wool_scripts/main/Scripts/weibo/weibo_ads.js, requires-body=true, timeout=60, tag=微博热搜页面广告
-
-# 微博话题页面广告
-http-response ^https?:\/\/m?api\.weibo\.c(n|om)\/2\/searchall\? script-path=https://raw.githubusercontent.com/fmz200/wool_scripts/main/Scripts/weibo/weibo_ads.js, requires-body=true, timeout=60, tag=微博话题页面广告
-
-# 微博超话页面广告
-http-response ^https?:\/\/m?api\.weibo\.c(n|om)\/2\/statuses\/container_timeline_topicpage\? script-path=https://raw.githubusercontent.com/fmz200/wool_scripts/main/Scripts/weibo/weibo_ads.js, requires-body=true, timeout=60, tag=微博超话页面广告
-
-# 微博超话tab页净化
-http-response ^https?:\/\/m?api\.weibo\.c(n|om)\/2\/statuses\/container_timeline_topic\? script-path=https://raw.githubusercontent.com/fmz200/wool_scripts/main/Scripts/weibo/weibo_ads.js, requires-body=true, timeout=60, tag=微博超话tab页净化
-
-# 微博详情页面广告
-http-response ^https?:\/\/m?api\.weibo\.c(n|om)\/2\/statuses\/extend\? script-path=https://raw.githubusercontent.com/fmz200/wool_scripts/main/Scripts/weibo/weibo_ads.js, requires-body=true, timeout=60, tag=微博详情页面广告
-http-response ^https?:\/\/m?api\.weibo\.c(n|om)\/2\/statuses\/container_detail\? script-path=https://raw.githubusercontent.com/fmz200/wool_scripts/main/Scripts/weibo/weibo_ads.js, requires-body=true, timeout=60, tag=微博详情页面广告
-
-# 微博最顶部的tab页分组
-http-response ^https?:\/\/m?api\.weibo\.c(n|om)\/2\/groups\/allgroups\/v2 script-path=https://raw.githubusercontent.com/fmz200/wool_scripts/main/Scripts/weibo/weibo_ads.js, requires-body=true, timeout=60, tag=微博最顶部的tab页分组, enable={MainTabFilter}
-
-# 微博评论区广告
-http-response ^https?:\/\/m?api\.weibo\.c(n|om)\/2\/comments\/mix_comments\? script-path=https://raw.githubusercontent.com/fmz200/wool_scripts/main/Scripts/weibo/weibo_ads.js, requires-body=true, timeout=60, tag=微博评论区广告
-http-response ^https?:\/\/m?api\.weibo\.c(n|om)\/2\/statuses\/(container_detail_comment|container_detail_mix)\? script-path=https://raw.githubusercontent.com/fmz200/wool_scripts/main/Scripts/weibo/weibo_ads.js, requires-body=true, timeout=60, tag=微博评论区广告
-
-# 微博转发区广告
-http-response ^https?:\/\/m?api\.weibo\.c(n|om)\/2\/statuses\/container_detail_forward\? script-path=https://raw.githubusercontent.com/fmz200/wool_scripts/main/Scripts/weibo/weibo_ads.js, requires-body=true, timeout=60, tag=微博转发区广告
-http-response ^https?:\/\/m?api\.weibo\.c(n|om)\/2\/statuses\/repost_timeline\? script-path=https://raw.githubusercontent.com/fmz200/wool_scripts/main/Scripts/weibo/weibo_main.js, requires-body=true, timeout=60, tag=微博转发区广告
-
-# 微博去广告以及去除各部分推广模块 - cherish
-http-response ^https?:\/\/m?api\.weibo\.c(n|om)/2/(cardlist|searchall|page|messageflow|statuses/(unread_)?friends(/|_)timeline|groups/timeline|statuses/(container_timeline|container_timeline_hot|unread_hot_timeline|extend|video_mixtimeline)|profile/(me|container_timeline)|video/(community_tab|remind_info|tiny_stream_video_list)|checkin/show|(\!/)?live/media_homelist|comments/build_comments|container/get_item) script-path=https://raw.githubusercontent.com/fmz200/wool_scripts/main/Scripts/weibo/weibo_main.js, requires-body=true, timeout=60, tag=微博去广告以及去除各部分推广模块
-http-response ^https?:\/\/(sdk|wb)app\.uve\.weibo\.com(/interface/sdk/sdkad.php|/wbapplua/wbpullad.lua) script-path=https://raw.githubusercontent.com/zmqcherish/proxy-script/main/weibo_launch.js, requires-body=true, timeout=60, tag=微博去广告以及去除各部分推广模块
-
-# 自定义tab皮肤
-http-response ^https?:\/\/m?api\.weibo\.c(n|om)\/2\/!\/client\/light_skin script-path=https://raw.githubusercontent.com/zmqcherish/proxy-script/main/weibo_main.js, requires-body=true, timeout=60, tag=自定义tab皮肤
-
-# 非会员设置tab皮肤 - cherish
-http-response ^https?:\/\/new\.vip\.weibo\.c(n|om)\/littleskin\/preview script-path=https://raw.githubusercontent.com/zmqcherish/proxy-script/main/weibo_main.js, requires-body=true, timeout=60, tag=非会员设置tab皮肤
-
-# 解锁微博会员APP图标
-http-response ^https?:\/\/new\.vip\.weibo\.c(n|om)\/aj\/appicon\/list script-path=https://github.com/fmz200/wool_scripts/raw/main/Scripts/weibo/weibo_vip.js, requires-body=true, timeout=60, tag=解锁微博会员APP图标
-
-
-[MITM]
-# hostname = api.weibo.cn, mapi.weibo.com, *.uve.weibo.com, new.vip.weibo.cn, *api.weibo.cn, sdkapp.uve.weibo.com
-hostname = *.weibo.cn, *.weibo.com, weibo.com

```
</details>
- 原始 res/source/kelee/config/amap.lpx · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,7 +1,7 @@
 #!name=高德地图去广告
 #!desc=移除开屏广告、首页推荐、搜索推荐、打车广告、地点推荐及广告，精简我的页面。
 #!openUrl=https://apps.apple.com/app/id461703208
-#!author=可莉🅥[https://github.com/luestr/ProxyResource/blob/main/README.md]
+#!author=可莉🅥[http://10.0.0.5:3100/isous/ProxyResource/src/branch/main/README.md]
 #!tag=去广告
 #!system=
 #!system_version=
@@ -11,48 +11,68 @@
 #!date=2026-10-20 12:06:08
 
 [Rewrite]
+# 开屏广告
 request if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/valueadded\/alimama\/splash_screen\?/i then reject_dict(200)
 
+# 配置文件
 response if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/shield\/frogserver\/aocs\/updatable\/1\?/i then response.json.delete(["data.adStatementConfig", "data.adCustomerRetainArchitecture", "data.adImEntryConfig", "data.adVenueConfig", "data.adPerfSwitch", "data.EndNaviC3AdCard", "data.infoCpcReport", "data.hotsaleConfig", "data.marketing_resource_config", "data.coupon_risk_asac", "data.commonCouponSceneLog", "data.sug_coupon_opt", "data.giftEntryConfig", "data.splashscreen", "data.SplashScreenControl", "data.splashview_config", "data.feedback_banner", "data.TrainOrderBanner", "data.nearby_business_popup", "data.shortcut_popup_frequency", "data.tel_retention_popup", "data.hotel_activity", "data.taxi_activity", "data.hotel_privilege", "data.sportsActivityConfig", "data.activity_qingke_contry_control", "data.920bestwishes", "data.custom_consultdata.widget_guide", "data.free_ride", "data.homepage_resource_config", "data.home_message_guide", "data.hotel_tipsicon", "data.sur_bar", "data.nearby_map_entry_guide", "data.comment_info", "data.small_biz_index", "data.small_biz_fun", "data.setpagesearch", "data.wallet"])
 
 response if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/shield\/frogserver\/aocs\/updatable\/1\?/i then response.json.jq_file("https://kelee.one/Resource/JQLang/Amap/updatable.jq")
 
+# 我的页面
 response if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/shield\/dsp\/profile\/index\/nodefaasv3\?/i then response.json.jq("del(.data.tipData, .data.wallet) | .data.cardList |= map(select(.dataKey == \"MineNewFootprintCard\" or .dataKey == \"MineNewBEntranceCardV4\")) | (.data.cardList[] | select(.dataKey == \"MineNewBEntranceCardV4\") | .content.entranceList_1) |= map(select(.id == 7 or .id == 8 or .id == 10 or .id == 17)) | (.data.cardList[] | select(.dataKey == \"MineNewBEntranceCardV4\") | .content.entranceList_2) |= map(select(.id == 32 or .id == 4 or .id == 9 or .id == 16 or .id == 14))")
 
+# 首页 - 工具栏
 response if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/shield\/scene\/recommend\?/i then response.json.delete("$.data.shadingWords")
 response if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/shield\/scene\/recommend\?/i then response.json.jq(".data.toolsRecommend.data.default |= map(select(.id == 102 or .id == 103 or .id == 106 or .id == 151))")
 
+# 首页 - 工具栏 - 工具列表
 response if ${url} ~= /^https:\/\/sns\.amap\.com\/ws\/opc\/tools\/list\?/i then response.json.jq("(if (type == \"object\") and ((.data | type) == \"object\") and ((.data.category | type) == \"array\") then (.data.category[] | select(type == \"object\") | .tools | select(type == \"array\") | .[] | select(type == \"object\")) |= del(.tips) else . end) | (if (type == \"object\") and ((.data | type) == \"object\") and ((.data.category | type) == \"array\") then (.data.category[] | select(type == \"object\") | .tools | select(type == \"array\")) |= map(select(if type == \"object\" then (((.id | type) == \"string\" and .id == \"547\") or ((.id | type) == \"number\" and .id == 547)) | not else true end)) else . end)")
 
+# 首页 - 文字通知横幅、左上角运营位
 request if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/faas\/amap-navigation\/main-page-assets\?/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/faas\/amap-navigation\/main-page-aiqs\?/i then reject_dict(200)
 
+# 首页 - SSE数据流
 request if ${url} ~= /^https:\/\/ai\.amap\.com\/v1\/ai_rec\/home_qs\?/i then reject_dict(200)
 
+# 搜索 - 工具栏 - 红点
 response if ${url} ~= /^https:\/\/info\.amap\.com\/ws\/c3frontend\/af-search\/search\?/i then response.json.jq("if (try (.data.modules.quickLink.data.list | type) catch null) == \"array\" then .data.modules.quickLink.data.list |= map(if type == \"object\" and (.badge | type) == \"object\" and (.badge | has(\"text\")) then .badge.text = \"\" else . end) else . end")
 
+# 打车 - 广告
 request if ${url} ~= /^https:\/\/m5-zb\.amap\.com\/ws\/promotion-web\/resource(\/home)?\?/i then reject_dict(200)
 
+# 打车 - 横幅广告、工具箱气泡、弹窗
 response if ${url} ~= /^https:\/\/m5-zb\.amap\.com\/ws\/boss\/car\/order\/content_info\?/i then response.json.delete(["data.lubanData.skin", "data.lubanData.kingToolBoxBubble", "data.lubanData.popup"])
 
+# 打车 - 工具箱内容保留
 response if ${url} ~= /^https:\/\/m5-zb\.amap\.com\/ws\/boss\/car\/order\/content_info\?/i then response.json.jq("def on_path($p; $t; f): if (try (getpath($p) | type == $t) catch false) then getpath($p) |= f else . end; (on_path([\"data\",\"lubanData\",\"kingToolSort\",\"dataList\"]; \"array\"; map(if type == \"object\" then (if ((try (.biz | type) catch null) == \"object\" and (.biz | has(\"kingToolIdList\"))) then (.biz.kingToolIdList |= (if type == \"array\" then map(select(IN(\"dache_toolbox_GDIntercity\",\"dache_toolbox_hitch\",\"dache_toolbox_chauffeur\",\"dache_toolbox_quality\",\"dache_toolbox_charterCar\"))) else . end)) else . end) else . end))) | on_path([\"data\",\"lubanData\",\"kingToolBox\",\"dataList\"]; \"array\"; map(select(if type == \"object\" then ((try (.biz | type) catch null) == \"object\" and (try (.biz.id | IN(\"dache_toolbox_GDIntercity\",\"dache_toolbox_hitch\",\"dache_toolbox_chauffeur\",\"dache_toolbox_quality\",\"dache_toolbox_charterCar\")) catch false)) else false end)))")
 
+# 打车 - 顺风车 - 顺风车乘客添加桌面banner配置
 response if ${url} ~= /^https:\/\/m5-zb\.amap\.com\/ws\/amap\/hitch\/passenger\/content_info\?/i then response.json.delete("data.lubanData.banner")
 
+# 导航 - 目的地推荐
 request if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/info_bff\/rankingCard\?/i then reject_dict(200)
 
+# 消息
 response if ${url} ~= /^https:\/\/center\.amap\.com\/ws\/amc\/server\/conv\/raise_list\?/i then response.json.jq("def on_path($p; $t; f): if (try (getpath($p) | type == $t) catch false) then getpath($p) |= f else . end; on_path([\"data\",\"dataList\"]; \"array\"; map(select(if type == \"object\" then (has(\"categoryId\") or ((.data | type) == \"object\" and .data.id == \"M_100007\")) else false end)))")
 
+# 搜索 - 填充词
 response if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/shield\/scene\/recommend\?/i then response.json.jq("(if (try (.data.shadingWords.data.regions.content | type == \"array\") catch false) then .data.shadingWords.data.regions.content |= map(select(IN(\"quickLink\",\"history\",\"searchFind\"))) else . end) | (if (try (.data.shadingWords.data.modules | type == \"object\") catch false) then .data.shadingWords.data.modules |= with_entries(select(.key == \"searchFind\")) else . end)")
 
+# 搜索 - 输入推荐
 response if ${url} ~= /^https:\/\/info\.amap\.com\/ws\/shield\/search_business\/process\/middleLayer\/sug\?/i then response.json.jq(".tip_list |= map(select(.tip.task_tag == \"common_content_general\" or .tip.task_tag == \"sp\"))")
 
+# 地点 - 评价 - 红点、评价标题
 response if ${url} ~= /^https:\/\/info\.amap\.com\/ws\/shield\/search\/poi\/detail\?/i then response.json.delete(["data.modules.combineReviews.data.write_comment.btnRightTag", "data.modules.combineReviews.data.write_comment.title"])
 
+# 地点 - POI兴趣点推荐
 response if ${url} ~= /^https:\/\/info\.amap\.com\/ws\/shield\/search\/poi\/detail\?/i then response.json.jq_file("https://kelee.one/Resource/JQLang/Amap/search_poi_detail.jq")
 
+# 地点 - 附近搜索
 response if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/smartui\/near_recommend\?/i then response.json.delete("data.operation_activity")
 
+# 地点 - 搜索广告
 request if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/shield\/search_business\/process\/marketingOperationStructured\?/i then reject_dict(200)
 
 [MitM]

```
</details>
- 处理 res/parsed/kelee/config/amap.lpx · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,7 +1,7 @@
 #!name=高德地图去广告
 #!desc=移除开屏广告、首页推荐、搜索推荐、打车广告、地点推荐及广告，精简我的页面。
 #!openUrl=https://apps.apple.com/app/id461703208
-#!author=可莉🅥[https://github.com/luestr/ProxyResource/blob/main/README.md]
+#!author=可莉🅥[http://10.0.0.5:3100/isous/ProxyResource/src/branch/main/README.md]
 #!tag=去广告
 #!system=
 #!system_version=
@@ -11,48 +11,68 @@
 #!date=2026-10-20 12:06:08
 
 [Rewrite]
+# 开屏广告
 request if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/valueadded\/alimama\/splash_screen\?/i then reject_dict(200)
 
+# 配置文件
 response if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/shield\/frogserver\/aocs\/updatable\/1\?/i then response.json.delete(["data.adStatementConfig", "data.adCustomerRetainArchitecture", "data.adImEntryConfig", "data.adVenueConfig", "data.adPerfSwitch", "data.EndNaviC3AdCard", "data.infoCpcReport", "data.hotsaleConfig", "data.marketing_resource_config", "data.coupon_risk_asac", "data.commonCouponSceneLog", "data.sug_coupon_opt", "data.giftEntryConfig", "data.splashscreen", "data.SplashScreenControl", "data.splashview_config", "data.feedback_banner", "data.TrainOrderBanner", "data.nearby_business_popup", "data.shortcut_popup_frequency", "data.tel_retention_popup", "data.hotel_activity", "data.taxi_activity", "data.hotel_privilege", "data.sportsActivityConfig", "data.activity_qingke_contry_control", "data.920bestwishes", "data.custom_consultdata.widget_guide", "data.free_ride", "data.homepage_resource_config", "data.home_message_guide", "data.hotel_tipsicon", "data.sur_bar", "data.nearby_map_entry_guide", "data.comment_info", "data.small_biz_index", "data.small_biz_fun", "data.setpagesearch", "data.wallet"])
 
 response if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/shield\/frogserver\/aocs\/updatable\/1\?/i then response.json.jq_file("https://kelee.one/Resource/JQLang/Amap/updatable.jq")
 
+# 我的页面
 response if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/shield\/dsp\/profile\/index\/nodefaasv3\?/i then response.json.jq("del(.data.tipData, .data.wallet) | .data.cardList |= map(select(.dataKey == \"MineNewFootprintCard\" or .dataKey == \"MineNewBEntranceCardV4\")) | (.data.cardList[] | select(.dataKey == \"MineNewBEntranceCardV4\") | .content.entranceList_1) |= map(select(.id == 7 or .id == 8 or .id == 10 or .id == 17)) | (.data.cardList[] | select(.dataKey == \"MineNewBEntranceCardV4\") | .content.entranceList_2) |= map(select(.id == 32 or .id == 4 or .id == 9 or .id == 16 or .id == 14))")
 
+# 首页 - 工具栏
 response if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/shield\/scene\/recommend\?/i then response.json.delete("$.data.shadingWords")
 response if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/shield\/scene\/recommend\?/i then response.json.jq(".data.toolsRecommend.data.default |= map(select(.id == 102 or .id == 103 or .id == 106 or .id == 151))")
 
+# 首页 - 工具栏 - 工具列表
 response if ${url} ~= /^https:\/\/sns\.amap\.com\/ws\/opc\/tools\/list\?/i then response.json.jq("(if (type == \"object\") and ((.data | type) == \"object\") and ((.data.category | type) == \"array\") then (.data.category[] | select(type == \"object\") | .tools | select(type == \"array\") | .[] | select(type == \"object\")) |= del(.tips) else . end) | (if (type == \"object\") and ((.data | type) == \"object\") and ((.data.category | type) == \"array\") then (.data.category[] | select(type == \"object\") | .tools | select(type == \"array\")) |= map(select(if type == \"object\" then (((.id | type) == \"string\" and .id == \"547\") or ((.id | type) == \"number\" and .id == 547)) | not else true end)) else . end)")
 
+# 首页 - 文字通知横幅、左上角运营位
 request if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/faas\/amap-navigation\/main-page-assets\?/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/faas\/amap-navigation\/main-page-aiqs\?/i then reject_dict(200)
 
+# 首页 - SSE数据流
 request if ${url} ~= /^https:\/\/ai\.amap\.com\/v1\/ai_rec\/home_qs\?/i then reject_dict(200)
 
+# 搜索 - 工具栏 - 红点
 response if ${url} ~= /^https:\/\/info\.amap\.com\/ws\/c3frontend\/af-search\/search\?/i then response.json.jq("if (try (.data.modules.quickLink.data.list | type) catch null) == \"array\" then .data.modules.quickLink.data.list |= map(if type == \"object\" and (.badge | type) == \"object\" and (.badge | has(\"text\")) then .badge.text = \"\" else . end) else . end")
 
+# 打车 - 广告
 request if ${url} ~= /^https:\/\/m5-zb\.amap\.com\/ws\/promotion-web\/resource(\/home)?\?/i then reject_dict(200)
 
+# 打车 - 横幅广告、工具箱气泡、弹窗
 response if ${url} ~= /^https:\/\/m5-zb\.amap\.com\/ws\/boss\/car\/order\/content_info\?/i then response.json.delete(["data.lubanData.skin", "data.lubanData.kingToolBoxBubble", "data.lubanData.popup"])
 
+# 打车 - 工具箱内容保留
 response if ${url} ~= /^https:\/\/m5-zb\.amap\.com\/ws\/boss\/car\/order\/content_info\?/i then response.json.jq("def on_path($p; $t; f): if (try (getpath($p) | type == $t) catch false) then getpath($p) |= f else . end; (on_path([\"data\",\"lubanData\",\"kingToolSort\",\"dataList\"]; \"array\"; map(if type == \"object\" then (if ((try (.biz | type) catch null) == \"object\" and (.biz | has(\"kingToolIdList\"))) then (.biz.kingToolIdList |= (if type == \"array\" then map(select(IN(\"dache_toolbox_GDIntercity\",\"dache_toolbox_hitch\",\"dache_toolbox_chauffeur\",\"dache_toolbox_quality\",\"dache_toolbox_charterCar\"))) else . end)) else . end) else . end))) | on_path([\"data\",\"lubanData\",\"kingToolBox\",\"dataList\"]; \"array\"; map(select(if type == \"object\" then ((try (.biz | type) catch null) == \"object\" and (try (.biz.id | IN(\"dache_toolbox_GDIntercity\",\"dache_toolbox_hitch\",\"dache_toolbox_chauffeur\",\"dache_toolbox_quality\",\"dache_toolbox_charterCar\")) catch false)) else false end)))")
 
+# 打车 - 顺风车 - 顺风车乘客添加桌面banner配置
 response if ${url} ~= /^https:\/\/m5-zb\.amap\.com\/ws\/amap\/hitch\/passenger\/content_info\?/i then response.json.delete("data.lubanData.banner")
 
+# 导航 - 目的地推荐
 request if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/info_bff\/rankingCard\?/i then reject_dict(200)
 
+# 消息
 response if ${url} ~= /^https:\/\/center\.amap\.com\/ws\/amc\/server\/conv\/raise_list\?/i then response.json.jq("def on_path($p; $t; f): if (try (getpath($p) | type == $t) catch false) then getpath($p) |= f else . end; on_path([\"data\",\"dataList\"]; \"array\"; map(select(if type == \"object\" then (has(\"categoryId\") or ((.data | type) == \"object\" and .data.id == \"M_100007\")) else false end)))")
 
+# 搜索 - 填充词
 response if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/shield\/scene\/recommend\?/i then response.json.jq("(if (try (.data.shadingWords.data.regions.content | type == \"array\") catch false) then .data.shadingWords.data.regions.content |= map(select(IN(\"quickLink\",\"history\",\"searchFind\"))) else . end) | (if (try (.data.shadingWords.data.modules | type == \"object\") catch false) then .data.shadingWords.data.modules |= with_entries(select(.key == \"searchFind\")) else . end)")
 
+# 搜索 - 输入推荐
 response if ${url} ~= /^https:\/\/info\.amap\.com\/ws\/shield\/search_business\/process\/middleLayer\/sug\?/i then response.json.jq(".tip_list |= map(select(.tip.task_tag == \"common_content_general\" or .tip.task_tag == \"sp\"))")
 
+# 地点 - 评价 - 红点、评价标题
 response if ${url} ~= /^https:\/\/info\.amap\.com\/ws\/shield\/search\/poi\/detail\?/i then response.json.delete(["data.modules.combineReviews.data.write_comment.btnRightTag", "data.modules.combineReviews.data.write_comment.title"])
 
+# 地点 - POI兴趣点推荐
 response if ${url} ~= /^https:\/\/info\.amap\.com\/ws\/shield\/search\/poi\/detail\?/i then response.json.jq_file("https://kelee.one/Resource/JQLang/Amap/search_poi_detail.jq")
 
+# 地点 - 附近搜索
 response if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/smartui\/near_recommend\?/i then response.json.delete("data.operation_activity")
 
+# 地点 - 搜索广告
 request if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/shield\/search_business\/process\/marketingOperationStructured\?/i then reject_dict(200)
 
 [MitM]

```
</details>
- 原始 res/source/kokoryh/js/bilibili.protobuf.request.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,2 +1,2 @@
-// Built at: 2026/12/10 22:43:08
-var G=n=>async(e,t)=>{let i=r=>async()=>{let o=r===n.length?t:n[r];if(o)return await o(e,i(r+1))};return i(0)()};function de(n){return n instanceof Uint8Array}function pt(n){return typeof n!="object"||n===null?String(n):n instanceof Error?`${n.toString()} ${JSON.stringify({stack:n.stack})}`:Array.isArray(n)?JSON.stringify(n):typeof n.toString=="function"&&n.toString!==Object.prototype.toString?n.toString():JSON.stringify(n)}function F(n){return $utils.ungzip(n)}var mt=(o=>(o[o.DEBUG=1]="DEBUG",o[o.INFO=2]="INFO",o[o.WARN=3]="WARN",o[o.ERROR=4]="ERROR",o[o.OFF=5]="OFF",o))(mt||{}),B=class{static level=4;static setLevel(e){this.level=Number(e)||mt[e.toUpperCase()]||4}static log(...e){console.log(e.map(t=>pt(t)).join(" "))}static debug(...e){this.level>1||this.log("[DEBUG]",...e)}static info(...e){this.level>2||this.log("[INFO]",...e)}static warn(...e){this.level>3||this.log("[WARN]",...e)}static error(...e){this.level>4||this.log("[ERROR]",...e)}};var S=class extends Error{constructor(t,i=`Process exited with code ${t}`){super(i);this.code=t}code;name="Exit";toString(){return`[${this.name}] ${this.message}`}},H=class extends Error{name="Abort"};function K(n=0){throw new S(n)}var L=class{static createInstance(){if(typeof $loon<"u")return new ue;if(typeof $task<"u")throw new Error("QuantumultX is not supported");return new z}request;response;state={};argument={};#e;get url(){return this.#e||(this.#e=new URL(this.request.url)),this.#e}get path(){return this.url.pathname}get method(){return this.request.method}constructor(){this.request=this.createRequest(typeof $request<"u"?$request:null),this.response=this.createResponse(typeof $response<"u"?$response:null)}getJSON(e){let t=this.getVal(e);return t?JSON.parse(t):null}setJSON(e,t){this.setVal(e,JSON.stringify(t))}exit(){$done({})}onerror(e){if(e instanceof H){this.state.type="abort";return}if(this.state.type="exit",e instanceof S){e.code!==0&&B.error(e.toString());return}B.error(e,this.toString())}end(){let e=this.state.type;e==="response"?this.done(this.response):e==="fakeResponse"?this.done({response:this.response}):e==="request"?this.done(this.request):e==="abort"?this.abort():this.exit()}toString(){let{method:e,url:t}=this.request,{status:i,body:r}=this.response;return JSON.stringify({method:e,url:t,status:i,body:r})}},z=class extends L{createRequest(e){return Object.create(e,{bodyBytes:{get(){return this.body},set(t){this.body=t}}})}createResponse(e){return Object.create(e,{bodyBytes:{get(){return this.body},set(t){this.body=t}}})}setupArgument(e){if(Object.assign(this.argument,e),typeof $argument=="string")try{Object.assign(this.argument,JSON.parse($argument))}catch(t){B.log(t)}}getVal(e){return $persistentStore.read(e)}setVal(e,t){$persistentStore.write(t,e)}fetch(e){let{method:t,body:i,timeout:r=5,...o}=e;return new Promise((l,a)=>{$httpClient[t.toLowerCase()]({...o,body:i,"binary-mode":de(i),timeout:r},(s,d,f)=>{if(s)return a(s);l(this.createResponse({...d,body:f}))})})}notify(e="",t="",i="",r={}){let{openUrl:o,clipboard:l,mediaUrl:a,dismiss:s,sound:d=!0}=r,f={url:o,text:l,"media-url":a,"auto-dismiss":s,sound:d};o?f.action="open-url":l&&(f.action="clipboard"),$notification.post(e,t,i,f)}done(e){$done({...e})}abort(){$done({abort:!0})}},ue=class extends z{createResponse(e){return Object.create(e,{bodyBytes:{get(){return this.body},set(t){this.body=t}},trailers:{get(){return this.h2_trailers},set(t){this.h2_trailers=t}}})}setupArgument(e){super.setupArgument(e),typeof $argument=="object"&&Object.assign(this.argument,$argument)}fetch(e){return e.timeout=(e.timeout??5)*1e3,e.alpn="h2",e.policy&&(e.node=e.policy),super.fetch(e)}notify(e="",t="",i="",r={}){let{openUrl:o,mediaUrl:l,clipboard:a,delay:s}=r,d={openUrl:o,mediaUrl:l,clipboard:a};$notification.post(e,t,i,d,s)}abort(){$done()}};var X=class{middleware=[];use(e){return this.middleware.push(e),this}run(){let e=L.createInstance();G(this.middleware)(e).catch(t=>e.onerror(t)).finally(()=>e.end())}};var ht=(n,e)=>e().then(()=>{n.state.type="fakeResponse"});var v=async(n,e)=>{let t=n.response.bodyBytes;n.response.bodyBytes=t[0]?F(t.subarray(5)):t.subarray(5),await e(),t=n.response.bodyBytes;let i=t.length,r=new Uint8Array(5+i);r[0]=0,r[1]=i>>>24,r[2]=i>>>16&255,r[3]=i>>>8&255,r[4]=i&255,r.set(t,5),n.response.bodyBytes=r};var yt=(n,e)=>(t,i)=>(t.setupArgument(n),e?.switchKeys&&e.switchKeys.forEach(r=>{t.argument[r]=!!(t.argument[r]&&t.argument[r]!=="#")}),B.setLevel(String(t.argument.logLevel)),B.debug("[Argument]",t.argument),i());var bt=yt({displayUpList:"show",purifyComment:!0,bsb:!0,bsbHost:"bsb.prts.cc",bsbPolicy:"DIRECT",optimizeCdn:!1,cdnHost:""},{switchKeys:["bsb","optimizeCdn"]}),J=(n,e)=>{n.state.biliVariant="universal",n.state.biliVersion=0,n.state.isDanmakuAirborneEffective=!1;let i=(n.request.headers["user-agent"]||"").match(/bili-(?<variant>[^/]+)\/(?<version>\d+)/);return i?.groups&&(n.state.biliVariant=i.groups.variant,n.state.biliVersion=Number(i.groups.version)),n.state.biliVersion<917e5&&(n.state.isDanmakuAirborneEffective=!0),e()};var W=class{path;methods;stack;constructor(e,t,i){this.path=e,this.methods=t,this.stack=i}};var Xt=(n,e)=>e.path===n.path,gt=(n,e)=>e.request.url.endsWith(n.path);var Y=class{stack=[];matchPath;constructor(e={}){this.matchPath=e.matchPath||Xt}use(...e){return this.register("",[],e)}get(e,...t){return this.register(e,["GET"],t)}post(e,...t){return this.register(e,["POST"],t)}routes(){return(e,t)=>{let i=this.match(e);if(!i.route)return t();e.state.route=!0;let r=i.pathAndMethod.flatMap(o=>o.stack);return G(r)(e,t)}}notFound(){return(e,t)=>t().then(()=>{if(!e.state.route)throw new Error("Unexpected request")})}match(e){let t={path:[],pathAndMethod:[],route:!1};for(let i of this.stack)(i.path===""||this.matchPath(i,e))&&(t.path.push(i),(i.methods.length===0||i.methods.includes(e.method))&&(t.pathAndMethod.push(i),i.methods.length>0&&(t.route=!0)));return t}register(e,t,i){if(Array.isArray(e))for(let r of e)this.stack.push(new W(r,t,i));else this.stack.push(new W(e,t,i));return this}};var p;(function(n){n.symbol=Symbol.for("protobuf-ts/unknown"),n.onRead=(t,i,r,o,l)=>{(e(i)?i[n.symbol]:i[n.symbol]=[]).push({no:r,wireType:o,data:l})},n.onWrite=(t,i,r)=>{for(let{no:o,wireType:l,data:a}of n.list(i))r.tag(o,l).raw(a)},n.list=(t,i)=>{if(e(t)){let r=t[n.symbol];return i?r.filter(o=>o.no==i):r}return[]},n.last=(t,i)=>n.list(t,i).slice(-1)[0];let e=t=>t&&Array.isArray(t[n.symbol])})(p||(p={}));var u;(function(n){n[n.Varint=0]="Varint",n[n.Bit64=1]="Bit64",n[n.LengthDelimited=2]="LengthDelimited",n[n.StartGroup=3]="StartGroup",n[n.EndGroup=4]="EndGroup",n[n.Bit32=5]="Bit32"})(u||(u={}));function wt(){let n=0,e=0;for(let i=0;i<28;i+=7){let r=this.buf[this.pos++];if(n|=(r&127)<<i,(r&128)==0)return this.assertBounds(),[n,e]}let t=this.buf[this.pos++];if(n|=(t&15)<<28,e=(t&112)>>4,(t&128)==0)return this.assertBounds(),[n,e];for(let i=3;i<=31;i+=7){let r=this.buf[this.pos++];if(e|=(r&127)<<i,(r&128)==0)return this.assertBounds(),[n,e]}throw new Error("invalid varint")}function Q(n,e,t){for(let o=0;o<28;o=o+7){let l=n>>>o,a=!(!(l>>>7)&&e==0),s=(a?l|128:l)&255;if(t.push(s),!a)return}let i=n>>>28&15|(e&7)<<4,r=e>>3!=0;if(t.push((r?i|128:i)&255),!!r){for(let o=3;o<31;o=o+7){let l=e>>>o,a=!!(l>>>7),s=(a?l|128:l)&255;if(t.push(s),!a)return}t.push(e>>>31&1)}}var Z=65536*65536;function ce(n){let e=n[0]=="-";e&&(n=n.slice(1));let t=1e6,i=0,r=0;function o(l,a){let s=Number(n.slice(l,a));r*=t,i=i*t+s,i>=Z&&(r=r+(i/Z|0),i=i%Z)}return o(-24,-18),o(-18,-12),o(-12,-6),o(-6),[e,i,r]}function ee(n,e){if(e>>>0<=2097151)return""+(Z*e+(n>>>0));let t=n&16777215,i=(n>>>24|e<<8)>>>0&16777215,r=e>>16&65535,o=t+i*6777216+r*6710656,l=i+r*8147497,a=r*2,s=1e7;o>=s&&(l+=Math.floor(o/s),o%=s),l>=s&&(a+=Math.floor(l/s),l%=s);function d(f,b){let y=f?String(f):"";return b?"0000000".slice(y.length)+y:y}return d(a,0)+d(l,a)+d(o,1)}function fe(n,e){if(n>=0){for(;n>127;)e.push(n&127|128),n=n>>>7;e.push(n)}else{for(let t=0;t<9;t++)e.push(n&127|128),n=n>>7;e.push(1)}}function Rt(){let n=this.buf[this.pos++],e=n&127;if((n&128)==0)return this.assertBounds(),e;if(n=this.buf[this.pos++],e|=(n&127)<<7,(n&128)==0)return this.assertBounds(),e;if(n=this.buf[this.pos++],e|=(n&127)<<14,(n&128)==0)return this.assertBounds(),e;if(n=this.buf[this.pos++],e|=(n&127)<<21,(n&128)==0)return this.assertBounds(),e;n=this.buf[this.pos++],e|=(n&15)<<28;for(let t=5;(n&128)!==0&&t<10;t++)n=this.buf[this.pos++];if((n&128)!=0)throw new Error("invalid varint");return this.assertBounds(),e>>>0}var g;function Jt(){let n=new DataView(new ArrayBuffer(8));g=globalThis.BigInt!==void 0&&typeof n.getBigInt64=="function"&&typeof n.getBigUint64=="function"&&typeof n.setBigInt64=="function"&&typeof n.setBigUint64=="function"?{MIN:BigInt("-9223372036854775808"),MAX:BigInt("9223372036854775807"),UMIN:BigInt("0"),UMAX:BigInt("18446744073709551615"),C:BigInt,V:n}:void 0}Jt();function Bt(n){if(!n)throw new Error("BigInt unavailable, see https://github.com/timostamm/protobuf-ts/blob/v1.0.8/MANUAL.md#bigint-support")}var kt=/^-?[0-9]+$/,ne=4294967296,te=2147483648,ie=class{constructor(e,t){this.lo=e|0,this.hi=t|0}isZero(){return this.lo==0&&this.hi==0}toNumber(){let e=this.hi*ne+(this.lo>>>0);if(!Number.isSafeInteger(e))throw new Error("cannot convert to safe number");return e}},x=class n extends ie{static from(e){if(g)switch(typeof e){case"string":if(e=="0")return this.ZERO;if(e=="")throw new Error("string is no integer");e=g.C(e);case"number":if(e===0)return this.ZERO;e=g.C(e);case"bigint":if(!e)return this.ZERO;if(e<g.UMIN)throw new Error("signed value for ulong");if(e>g.UMAX)throw new Error("ulong too large");return g.V.setBigUint64(0,e,!0),new n(g.V.getInt32(0,!0),g.V.getInt32(4,!0))}else switch(typeof e){case"string":if(e=="0")return this.ZERO;if(e=e.trim(),!kt.test(e))throw new Error("string is no integer");let[t,i,r]=ce(e);if(t)throw new Error("signed value for ulong");return new n(i,r);case"number":if(e==0)return this.ZERO;if(!Number.isSafeInteger(e))throw new Error("number is no integer");if(e<0)throw new Error("signed value for ulong");return new n(e,e/ne)}throw new Error("unknown value "+typeof e)}toString(){return g?this.toBigInt().toString():ee(this.lo,this.hi)}toBigInt(){return Bt(g),g.V.setInt32(0,this.lo,!0),g.V.setInt32(4,this.hi,!0),g.V.getBigUint64(0,!0)}};x.ZERO=new x(0,0);var k=class n extends ie{static from(e){if(g)switch(typeof e){case"string":if(e=="0")return this.ZERO;if(e=="")throw new Error("string is no integer");e=g.C(e);case"number":if(e===0)return this.ZERO;e=g.C(e);case"bigint":if(!e)return this.ZERO;if(e<g.MIN)throw new Error("signed long too small");if(e>g.MAX)throw new Error("signed long too large");return g.V.setBigInt64(0,e,!0),new n(g.V.getInt32(0,!0),g.V.getInt32(4,!0))}else switch(typeof e){case"string":if(e=="0")return this.ZERO;if(e=e.trim(),!kt.test(e))throw new Error("string is no integer");let[t,i,r]=ce(e);if(t){if(r>te||r==te&&i!=0)throw new Error("signed long too small")}else if(r>=te)throw new Error("signed long too large");let o=new n(i,r);return t?o.negate():o;case"number":if(e==0)return this.ZERO;if(!Number.isSafeInteger(e))throw new Error("number is no integer");return e>0?new n(e,e/ne):new n(-e,-e/ne).negate()}throw new Error("unknown value "+typeof e)}isNegative(){return(this.hi&te)!==0}negate(){let e=~this.hi,t=this.lo;return t?t=~t+1:e+=1,new n(t,e)}toString(){if(g)return this.toBigInt().toString();if(this.isNegative()){let e=this.negate();return"-"+ee(e.lo,e.hi)}return ee(this.lo,this.hi)}toBigInt(){return Bt(g),g.V.setInt32(0,this.lo,!0),g.V.setInt32(4,this.hi,!0),g.V.getBigInt64(0,!0)}};k.ZERO=new k(0,0);var It={readUnknownField:!0,readerFactory:n=>new pe(n)};function xt(n){return n?Object.assign(Object.assign({},It),n):It}var pe=class{constructor(e,t){this.varint64=wt,this.uint32=Rt,this.buf=e,this.len=e.length,this.pos=0,this.view=new DataView(e.buffer,e.byteOffset,e.byteLength),this.textDecoder=t??new TextDecoder("utf-8",{fatal:!0,ignoreBOM:!0})}tag(){let e=this.uint32(),t=e>>>3,i=e&7;if(t<=0||i<0||i>5)throw new Error("illegal tag: field no "+t+" wire type "+i);return[t,i]}skip(e){let t=this.pos;switch(e){case u.Varint:for(;this.buf[this.pos++]&128;);break;case u.Bit64:this.pos+=4;case u.Bit32:this.pos+=4;break;case u.LengthDelimited:let i=this.uint32();this.pos+=i;break;case u.StartGroup:let r;for(;(r=this.tag()[1])!==u.EndGroup;)this.skip(r);break;default:throw new Error("cant skip wire type "+e)}return this.assertBounds(),this.buf.subarray(t,this.pos)}assertBounds(){if(this.pos>this.len)throw new RangeError("premature EOF")}int32(){return this.uint32()|0}sint32(){let e=this.uint32();return e>>>1^-(e&1)}int64(){return new k(...this.varint64())}uint64(){return new x(...this.varint64())}sint64(){let[e,t]=this.varint64(),i=-(e&1);return e=(e>>>1|(t&1)<<31)^i,t=t>>>1^i,new k(e,t)}bool(){let[e,t]=this.varint64();return e!==0||t!==0}fixed32(){return this.view.getUint32((this.pos+=4)-4,!0)}sfixed32(){return this.view.getInt32((this.pos+=4)-4,!0)}fixed64(){return new x(this.sfixed32(),this.sfixed32())}sfixed64(){return new k(this.sfixed32(),this.sfixed32())}float(){return this.view.getFloat32((this.pos+=4)-4,!0)}double(){return this.view.getFloat64((this.pos+=8)-8,!0)}bytes(){let e=this.uint32(),t=this.pos;return this.pos+=e,this.assertBounds(),this.buf.subarray(t,t+e)}string(){return this.textDecoder.decode(this.bytes())}};function V(n,e){if(!n)throw new Error(e)}var Yt=34028234663852886e22,Zt=-34028234663852886e22,Qt=4294967295,en=2147483647,tn=-2147483648;function re(n){if(typeof n!="number")throw new Error("invalid int 32: "+typeof n);if(!Number.isInteger(n)||n>en||n<tn)throw new Error("invalid int 32: "+n)}function me(n){if(typeof n!="number")throw new Error("invalid uint 32: "+typeof n);if(!Number.isInteger(n)||n>Qt||n<0)throw new Error("invalid uint 32: "+n)}function Tt(n){if(typeof n!="number")throw new Error("invalid float 32: "+typeof n);if(Number.isFinite(n)&&(n>Yt||n<Zt))throw new Error("invalid float 32: "+n)}var Nt={writeUnknownFields:!0,writerFactory:()=>new he};function Ot(n){return n?Object.assign(Object.assign({},Nt),n):Nt}var he=class{constructor(e){this.stack=[],this.textEncoder=e??new TextEncoder,this.chunks=[],this.buf=[]}finish(){this.chunks.push(new Uint8Array(this.buf));let e=0;for(let r=0;r<this.chunks.length;r++)e+=this.chunks[r].length;let t=new Uint8Array(e),i=0;for(let r=0;r<this.chunks.length;r++)t.set(this.chunks[r],i),i+=this.chunks[r].length;return this.chunks=[],t}fork(){return this.stack.push({chunks:this.chunks,buf:this.buf}),this.chunks=[],this.buf=[],this}join(){let e=this.finish(),t=this.stack.pop();if(!t)throw new Error("invalid state, fork stack empty");return this.chunks=t.chunks,this.buf=t.buf,this.uint32(e.byteLength),this.raw(e)}tag(e,t){return this.uint32((e<<3|t)>>>0)}raw(e){return this.buf.length&&(this.chunks.push(new Uint8Array(this.buf)),this.buf=[]),this.chunks.push(e),this}uint32(e){for(me(e);e>127;)this.buf.push(e&127|128),e=e>>>7;return this.buf.push(e),this}int32(e){return re(e),fe(e,this.buf),this}bool(e){return this.buf.push(e?1:0),this}bytes(e){return this.uint32(e.byteLength),this.raw(e)}string(e){let t=this.textEncoder.encode(e);return this.uint32(t.byteLength),this.raw(t)}float(e){Tt(e);let t=new Uint8Array(4);return new DataView(t.buffer).setFloat32(0,e,!0),this.raw(t)}double(e){let t=new Uint8Array(8);return new DataView(t.buffer).setFloat64(0,e,!0),this.raw(t)}fixed32(e){me(e);let t=new Uint8Array(4);return new DataView(t.buffer).setUint32(0,e,!0),this.raw(t)}sfixed32(e){re(e);let t=new Uint8Array(4);return new DataView(t.buffer).setInt32(0,e,!0),this.raw(t)}sint32(e){return re(e),e=(e<<1^e>>31)>>>0,fe(e,this.buf),this}sfixed64(e){let t=new Uint8Array(8),i=new DataView(t.buffer),r=k.from(e);return i.setInt32(0,r.lo,!0),i.setInt32(4,r.hi,!0),this.raw(t)}fixed64(e){let t=new Uint8Array(8),i=new DataView(t.buffer),r=x.from(e);return i.setInt32(0,r.lo,!0),i.setInt32(4,r.hi,!0),this.raw(t)}int64(e){let t=k.from(e);return Q(t.lo,t.hi,this.buf),this}sint64(e){let t=k.from(e),i=t.hi>>31,r=t.lo<<1^i,o=(t.hi<<1|t.lo>>>31)^i;return Q(r,o,this.buf),this}uint64(e){let t=x.from(e);return Q(t.lo,t.hi,this.buf),this}};var oe=Symbol.for("protobuf-ts/message-type");function ye(n){let e=!1,t=[];for(let i=0;i<n.length;i++){let r=n.charAt(i);r=="_"?e=!0:/\d/.test(r)?(t.push(r),e=!0):e?(t.push(r.toUpperCase()),e=!1):i==0?t.push(r.toLowerCase()):t.push(r)}return t.join("")}var c;(function(n){n[n.DOUBLE=1]="DOUBLE",n[n.FLOAT=2]="FLOAT",n[n.INT64=3]="INT64",n[n.UINT64=4]="UINT64",n[n.INT32=5]="INT32",n[n.FIXED64=6]="FIXED64",n[n.FIXED32=7]="FIXED32",n[n.BOOL=8]="BOOL",n[n.STRING=9]="STRING",n[n.BYTES=12]="BYTES",n[n.UINT32=13]="UINT32",n[n.SFIXED32=15]="SFIXED32",n[n.SFIXED64=16]="SFIXED64",n[n.SINT32=17]="SINT32",n[n.SINT64=18]="SINT64"})(c||(c={}));var P;(function(n){n[n.BIGINT=0]="BIGINT",n[n.STRING=1]="STRING",n[n.NUMBER=2]="NUMBER"})(P||(P={}));var _;(function(n){n[n.NO=0]="NO",n[n.PACKED=1]="PACKED",n[n.UNPACKED=2]="UNPACKED"})(_||(_={}));function Pt(n){var e,t,i,r;return n.localName=(e=n.localName)!==null&&e!==void 0?e:ye(n.name),n.jsonName=(t=n.jsonName)!==null&&t!==void 0?t:ye(n.name),n.repeat=(i=n.repeat)!==null&&i!==void 0?i:_.NO,n.opt=(r=n.opt)!==null&&r!==void 0?r:n.repeat||n.oneof?!1:n.kind=="message",n}function E(n,e){switch(e){case P.BIGINT:return n.toBigInt();case P.NUMBER:return n.toNumber();default:return n.toString()}}function j(n,e=P.STRING){switch(n){case c.BOOL:return!1;case c.UINT64:case c.FIXED64:return E(x.ZERO,e);case c.INT64:case c.SFIXED64:case c.SINT64:return E(k.ZERO,e);case c.DOUBLE:case c.FLOAT:return 0;case c.BYTES:return new Uint8Array(0);case c.STRING:return"";default:return 0}}var se=class{constructor(e){this.info=e}prepare(){var e;if(!this.fieldNoToField){let t=(e=this.info.fields)!==null&&e!==void 0?e:[];this.fieldNoToField=new Map(t.map(i=>[i.no,i]))}}read(e,t,i,r){this.prepare();let o=r===void 0?e.len:e.pos+r;for(;e.pos<o;){let[l,a]=e.tag(),s=this.fieldNoToField.get(l);if(!s){let y=i.readUnknownField;if(y=="throw")throw new Error(`Unknown field ${l} (wire type ${a}) for ${this.info.typeName}`);let A=e.skip(a);y!==!1&&(y===!0?p.onRead:y)(this.info.typeName,t,l,a,A);continue}let d=t,f=s.repeat,b=s.localName;switch(s.oneof&&(d=d[s.oneof],d.oneofKind!==b&&(d=t[s.oneof]={oneofKind:b})),s.kind){case"scalar":case"enum":let y=s.kind=="enum"?c.INT32:s.T,A=s.kind=="scalar"?s.L:void 0;if(f){let I=d[b];if(a==u.LengthDelimited&&y!=c.STRING&&y!=c.BYTES){let T=e.uint32()+e.pos;for(;e.pos<T;)I.push(this.scalar(e,y,A))}else I.push(this.scalar(e,y,A))}else d[b]=this.scalar(e,y,A);break;case"message":if(f){let I=d[b],T=s.T().internalBinaryRead(e,e.uint32(),i);I.push(T)}else d[b]=s.T().internalBinaryRead(e,e.uint32(),i,d[b]);break;case"map":let[m,w]=this.mapEntry(s,e,i);d[b][m]=w;break}}}mapEntry(e,t,i){let r=t.uint32(),o=t.pos+r,l,a;for(;t.pos<o;){let[s,d]=t.tag();switch(s){case 1:e.K==c.BOOL?l=t.bool().toString():l=this.scalar(t,e.K,P.STRING);break;case 2:switch(e.V.kind){case"scalar":a=this.scalar(t,e.V.T,e.V.L);break;case"enum":a=t.int32();break;case"message":a=e.V.T().internalBinaryRead(t,t.uint32(),i);break}break;default:throw new Error(`Unknown field ${s} (wire type ${d}) in map entry for ${this.info.typeName}#${e.name}`)}}if(l===void 0){let s=j(e.K);l=e.K==c.BOOL?s.toString():s}if(a===void 0)switch(e.V.kind){case"scalar":a=j(e.V.T,e.V.L);break;case"enum":a=0;break;case"message":a=e.V.T().create();break}return[l,a]}scalar(e,t,i){switch(t){case c.INT32:return e.int32();case c.STRING:return e.string();case c.BOOL:return e.bool();case c.DOUBLE:return e.double();case c.FLOAT:return e.float();case c.INT64:return E(e.int64(),i);case c.UINT64:return E(e.uint64(),i);case c.FIXED64:return E(e.fixed64(),i);case c.FIXED32:return e.fixed32();case c.BYTES:return e.bytes();case c.UINT32:return e.uint32();case c.SFIXED32:return e.sfixed32();case c.SFIXED64:return E(e.sfixed64(),i);case c.SINT32:return e.sint32();case c.SINT64:return E(e.sint64(),i)}}};var ae=class{constructor(e){this.info=e}prepare(){if(!this.fields){let e=this.info.fields?this.info.fields.concat():[];this.fields=e.sort((t,i)=>t.no-i.no)}}write(e,t,i){this.prepare();for(let o of this.fields){let l,a,s=o.repeat,d=o.localName;if(o.oneof){let f=e[o.oneof];if(f.oneofKind!==d)continue;l=f[d],a=!0}else l=e[d],a=!1;switch(o.kind){case"scalar":case"enum":let f=o.kind=="enum"?c.INT32:o.T;if(s)if(V(Array.isArray(l)),s==_.PACKED)this.packed(t,f,o.no,l);else for(let b of l)this.scalar(t,f,o.no,b,!0);else l===void 0?V(o.opt):this.scalar(t,f,o.no,l,a||o.opt);break;case"message":if(s){V(Array.isArray(l));for(let b of l)this.message(t,i,o.T(),o.no,b)}else this.message(t,i,o.T(),o.no,l);break;case"map":V(typeof l=="object"&&l!==null);for(let[b,y]of Object.entries(l))this.mapEntry(t,i,o,b,y);break}}let r=i.writeUnknownFields;r!==!1&&(r===!0?p.onWrite:r)(this.info.typeName,e,t)}mapEntry(e,t,i,r,o){e.tag(i.no,u.LengthDelimited),e.fork();let l=r;switch(i.K){case c.INT32:case c.FIXED32:case c.UINT32:case c.SFIXED32:case c.SINT32:l=Number.parseInt(r);break;case c.BOOL:V(r=="true"||r=="false"),l=r=="true";break}switch(this.scalar(e,i.K,1,l,!0),i.V.kind){case"scalar":this.scalar(e,i.V.T,2,o,!0);break;case"enum":this.scalar(e,c.INT32,2,o,!0);break;case"message":this.message(e,t,i.V.T(),2,o);break}e.join()}message(e,t,i,r,o){o!==void 0&&(i.internalBinaryWrite(o,e.tag(r,u.LengthDelimited).fork(),t),e.join())}scalar(e,t,i,r,o){let[l,a,s]=this.scalarInfo(t,r);(!s||o)&&(e.tag(i,l),e[a](r))}packed(e,t,i,r){if(!r.length)return;V(t!==c.BYTES&&t!==c.STRING),e.tag(i,u.LengthDelimited),e.fork();let[,o]=this.scalarInfo(t);for(let l=0;l<r.length;l++)e[o](r[l]);e.join()}scalarInfo(e,t){let i=u.Varint,r,o=t===void 0,l=t===0;switch(e){case c.INT32:r="int32";break;case c.STRING:l=o||!t.length,i=u.LengthDelimited,r="string";break;case c.BOOL:l=t===!1,r="bool";break;case c.UINT32:r="uint32";break;case c.DOUBLE:i=u.Bit64,r="double";break;case c.FLOAT:i=u.Bit32,r="float";break;case c.INT64:l=o||k.from(t).isZero(),r="int64";break;case c.UINT64:l=o||x.from(t).isZero(),r="uint64";break;case c.FIXED64:l=o||x.from(t).isZero(),i=u.Bit64,r="fixed64";break;case c.BYTES:l=o||!t.byteLength,i=u.LengthDelimited,r="bytes";break;case c.FIXED32:i=u.Bit32,r="fixed32";break;case c.SFIXED32:i=u.Bit32,r="sfixed32";break;case c.SFIXED64:l=o||k.from(t).isZero(),i=u.Bit64,r="sfixed64";break;case c.SINT32:r="sint32";break;case c.SINT64:l=o||k.from(t).isZero(),r="sint64";break}return[i,r,o||l]}};function Et(n){let e=n.messagePrototype?Object.create(n.messagePrototype):Object.defineProperty({},oe,{value:n});for(let t of n.fields){let i=t.localName;if(!t.opt)if(t.oneof)e[t.oneof]={oneofKind:void 0};else if(t.repeat)e[i]=[];else switch(t.kind){case"scalar":e[i]=j(t.T,t.L);break;case"enum":e[i]=0;break;case"map":e[i]={};break}}return e}function R(n,e,t){let i,r=t,o;for(let l of n.fields){let a=l.localName;if(l.oneof){let s=r[l.oneof];if(s?.oneofKind==null)continue;if(i=s[a],o=e[l.oneof],o.oneofKind=s.oneofKind,i==null){delete o[a];continue}}else if(i=r[a],o=e,i==null)continue;switch(l.repeat&&(o[a].length=i.length),l.kind){case"scalar":case"enum":if(l.repeat)for(let d=0;d<i.length;d++)o[a][d]=i[d];else o[a]=i;break;case"message":let s=l.T();if(l.repeat)for(let d=0;d<i.length;d++)o[a][d]=s.create(i[d]);else o[a]===void 0?o[a]=s.create(i):s.mergePartial(o[a],i);break;case"map":switch(l.V.kind){case"scalar":case"enum":Object.assign(o[a],i);break;case"message":let d=l.V.T();for(let f of Object.keys(i))o[a][f]=d.create(i[f]);break}break}}}var Ut=Object.getOwnPropertyDescriptors(Object.getPrototypeOf({})),nn=Ut[oe]={},h=class{constructor(e,t,i){this.defaultCheckDepth=16,this.typeName=e,this.fields=t.map(Pt),this.options=i??{},nn.value=this,this.messagePrototype=Object.create(null,Ut),this.refBinReader=new se(this),this.refBinWriter=new ae(this)}create(e){let t=Et(this);return e!==void 0&&R(this,t,e),t}fromBinary(e,t){let i=xt(t);return this.internalBinaryRead(i.readerFactory(e),e.byteLength,i)}toBinary(e,t){let i=Ot(t);return this.internalBinaryWrite(e,i.writerFactory(),i).finish()}internalBinaryWrite(e,t,i){return this.refBinWriter.write(e,t,i),t}internalBinaryRead(e,t,i,r){let o=r??this.create();return this.refBinReader.read(e,o,i,t),o}};var Mt=(t=>(t[t.TAB_NONE=0]="TAB_NONE",t[t.TAB_INTRODUCTION=1]="TAB_INTRODUCTION",t))(Mt||{}),$e=(s=>(s[s.UNKNOWN=0]="UNKNOWN",s[s.UGC_HEADLINE=3]="UGC_HEADLINE",s[s.ACTIVITY=18]="ACTIVITY",s[s.RELATED_RECOMMEND=28]="RELATED_RECOMMEND",s[s.PAY_BAR=29]="PAY_BAR",s[s.SPECIALTAG=37]="SPECIALTAG",s[s.MERCHANDISE=55]="MERCHANDISE",s[s.VIDEO_MENTIONS=63]="VIDEO_MENTIONS",s))($e||{}),Ge=(a=>(a[a.CARD_TYPE_UNKNOWN=0]="CARD_TYPE_UNKNOWN",a[a.AV=1]="AV",a[a.GAME=4]="GAME",a[a.CM_TYPE=5]="CM_TYPE",a[a.LIVE=6]="LIVE",a[a.AI_RECOMMEND=7]="AI_RECOMMEND",a[a.COURSE=11]="COURSE",a))(Ge||{}),Pe=class extends h{constructor(){super("bilibili.app.viewunite.v1.ViewReply",[{no:3,name:"req_user",kind:"message",T:()=>be},{no:5,name:"tab",kind:"message",T:()=>ge},{no:7,name:"cm",kind:"scalar",opt:!0,T:12}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return e!==void 0&&R(this,t,e),t}internalBinaryRead(e,t,i,r){let o=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,s]=e.tag();switch(a){case 3:o.reqUser=be.internalBinaryRead(e,e.uint32(),i,o.reqUser);break;case 5:o.tab=ge.internalBinaryRead(e,e.uint32(),i,o.tab);break;case 7:o.cm=e.bytes();break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${s}) for ${this.typeName}`);let f=e.skip(s);d!==!1&&(d===!0?p.onRead:d)(this.typeName,o,a,s,f)}}return o}internalBinaryWrite(e,t,i){e.reqUser&&be.internalBinaryWrite(e.reqUser,t.tag(3,u.LengthDelimited).fork(),i).join(),e.tab&&ge.internalBinaryWrite(e.tab,t.tag(5,u.LengthDelimited).fork(),i).join(),e.cm!==void 0&&t.tag(7,u.LengthDelimited).bytes(e.cm);let r=i.writeUnknownFields;return r!==!1&&(r==!0?p.onWrite:r)(this.typeName,e,t),t}},He=new Pe,Ee=class extends h{constructor(){super("bilibili.app.viewunite.v1.ReqUser",[{no:7,name:"elec_plus_btn",kind:"scalar",opt:!0,T:12}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return e!==void 0&&R(this,t,e),t}internalBinaryRead(e,t,i,r){let o=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,s]=e.tag();switch(a){case 7:o.elecPlusBtn=e.bytes();break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${s}) for ${this.typeName}`);let f=e.skip(s);d!==!1&&(d===!0?p.onRead:d)(this.typeName,o,a,s,f)}}return o}internalBinaryWrite(e,t,i){e.elecPlusBtn!==void 0&&t.tag(7,u.LengthDelimited).bytes(e.elecPlusBtn);let r=i.writeUnknownFields;return r!==!1&&(r==!0?p.onWrite:r)(this.typeName,e,t),t}},be=new Ee,Ue=class extends h{constructor(){super("bilibili.app.viewunite.v1.Tab",[{no:1,name:"tab_module",kind:"message",repeat:2,T:()=>we}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return t.tabModule=[],e!==void 0&&R(this,t,e),t}internalBinaryRead(e,t,i,r){let o=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,s]=e.tag();switch(a){case 1:o.tabModule.push(we.internalBinaryRead(e,e.uint32(),i));break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${s}) for ${this.typeName}`);let f=e.skip(s);d!==!1&&(d===!0?p.onRead:d)(this.typeName,o,a,s,f)}}return o}internalBinaryWrite(e,t,i){for(let o=0;o<e.tabModule.length;o++)we.internalBinaryWrite(e.tabModule[o],t.tag(1,u.LengthDelimited).fork(),i).join();let r=i.writeUnknownFields;return r!==!1&&(r==!0?p.onWrite:r)(this.typeName,e,t),t}},ge=new Ue,Me=class extends h{constructor(){super("bilibili.app.viewunite.v1.TabModule",[{no:1,name:"tab_type",kind:"enum",T:()=>["bilibili.app.viewunite.v1.TabType",Mt]},{no:2,name:"introduction",kind:"message",oneof:"tab",T:()=>Re}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return t.tabType=0,t.tab={oneofKind:void 0},e!==void 0&&R(this,t,e),t}internalBinaryRead(e,t,i,r){let o=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,s]=e.tag();switch(a){case 1:o.tabType=e.int32();break;case 2:o.tab={oneofKind:"introduction",introduction:Re.internalBinaryRead(e,e.uint32(),i,o.tab.introduction)};break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${s}) for ${this.typeName}`);let f=e.skip(s);d!==!1&&(d===!0?p.onRead:d)(this.typeName,o,a,s,f)}}return o}internalBinaryWrite(e,t,i){e.tabType!==0&&t.tag(1,u.Varint).int32(e.tabType),e.tab.oneofKind==="introduction"&&Re.internalBinaryWrite(e.tab.introduction,t.tag(2,u.LengthDelimited).fork(),i).join();let r=i.writeUnknownFields;return r!==!1&&(r==!0?p.onWrite:r)(this.typeName,e,t),t}},we=new Me,Ae=class extends h{constructor(){super("bilibili.app.viewunite.v1.IntroductionTab",[{no:2,name:"modules",kind:"message",repeat:2,T:()=>Be}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return t.modules=[],e!==void 0&&R(this,t,e),t}internalBinaryRead(e,t,i,r){let o=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,s]=e.tag();switch(a){case 2:o.modules.push(Be.internalBinaryRead(e,e.uint32(),i));break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${s}) for ${this.typeName}`);let f=e.skip(s);d!==!1&&(d===!0?p.onRead:d)(this.typeName,o,a,s,f)}}return o}internalBinaryWrite(e,t,i){for(let o=0;o<e.modules.length;o++)Be.internalBinaryWrite(e.modules[o],t.tag(2,u.LengthDelimited).fork(),i).join();let r=i.writeUnknownFields;return r!==!1&&(r==!0?p.onWrite:r)(this.typeName,e,t),t}},Re=new Ae,De=class extends h{constructor(){super("bilibili.app.viewunite.v1.Module",[{no:1,name:"type",kind:"enum",T:()=>["bilibili.app.viewunite.v1.ModuleType",$e]},{no:5,name:"head_line",kind:"message",oneof:"data",T:()=>ke},{no:22,name:"relates",kind:"message",oneof:"data",T:()=>Ie}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return t.type=0,t.data={oneofKind:void 0},e!==void 0&&R(this,t,e),t}internalBinaryRead(e,t,i,r){let o=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,s]=e.tag();switch(a){case 1:o.type=e.int32();break;case 5:o.data={oneofKind:"headLine",headLine:ke.internalBinaryRead(e,e.uint32(),i,o.data.headLine)};break;case 22:o.data={oneofKind:"relates",relates:Ie.internalBinaryRead(e,e.uint32(),i,o.data.relates)};break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${s}) for ${this.typeName}`);let f=e.skip(s);d!==!1&&(d===!0?p.onRead:d)(this.typeName,o,a,s,f)}}return o}internalBinaryWrite(e,t,i){e.type!==0&&t.tag(1,u.Varint).int32(e.type),e.data.oneofKind==="headLine"&&ke.internalBinaryWrite(e.data.headLine,t.tag(5,u.LengthDelimited).fork(),i).join(),e.data.oneofKind==="relates"&&Ie.internalBinaryWrite(e.data.relates,t.tag(22,u.LengthDelimited).fork(),i).join();let r=i.writeUnknownFields;return r!==!1&&(r==!0?p.onWrite:r)(this.typeName,e,t),t}},Be=new De,Ve=class extends h{constructor(){super("bilibili.app.viewunite.v1.Headline",[{no:1,name:"label",kind:"scalar",opt:!0,T:12}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return e!==void 0&&R(this,t,e),t}internalBinaryRead(e,t,i,r){let o=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,s]=e.tag();switch(a){case 1:o.label=e.bytes();break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${s}) for ${this.typeName}`);let f=e.skip(s);d!==!1&&(d===!0?p.onRead:d)(this.typeName,o,a,s,f)}}return o}internalBinaryWrite(e,t,i){e.label!==void 0&&t.tag(1,u.LengthDelimited).bytes(e.label);let r=i.writeUnknownFields;return r!==!1&&(r==!0?p.onWrite:r)(this.typeName,e,t),t}},ke=new Ve,ve=class extends h{constructor(){super("bilibili.app.viewunite.v1.Relates",[{no:1,name:"cards",kind:"message",repeat:2,T:()=>xe}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return t.cards=[],e!==void 0&&R(this,t,e),t}internalBinaryRead(e,t,i,r){let o=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,s]=e.tag();switch(a){case 1:o.cards.push(xe.internalBinaryRead(e,e.uint32(),i));break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${s}) for ${this.typeName}`);let f=e.skip(s);d!==!1&&(d===!0?p.onRead:d)(this.typeName,o,a,s,f)}}return o}internalBinaryWrite(e,t,i){for(let o=0;o<e.cards.length;o++)xe.internalBinaryWrite(e.cards[o],t.tag(1,u.LengthDelimited).fork(),i).join();let r=i.writeUnknownFields;return r!==!1&&(r==!0?p.onWrite:r)(this.typeName,e,t),t}},Ie=new ve,Ce=class extends h{constructor(){super("bilibili.app.viewunite.v1.RelateCard",[{no:1,name:"relate_card_type",kind:"enum",T:()=>["bilibili.app.viewunite.v1.RelateCardType",Ge]},{no:11,name:"cm_stock",kind:"scalar",T:12},{no:12,name:"basic_info",kind:"message",T:()=>Te}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return t.relateCardType=0,t.cmStock=new Uint8Array(0),e!==void 0&&R(this,t,e),t}internalBinaryRead(e,t,i,r){let o=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,s]=e.tag();switch(a){case 1:o.relateCardType=e.int32();break;case 11:o.cmStock=e.bytes();break;case 12:o.basicInfo=Te.internalBinaryRead(e,e.uint32(),i,o.basicInfo);break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${s}) for ${this.typeName}`);let f=e.skip(s);d!==!1&&(d===!0?p.onRead:d)(this.typeName,o,a,s,f)}}return o}internalBinaryWrite(e,t,i){e.relateCardType!==0&&t.tag(1,u.Varint).int32(e.relateCardType),e.cmStock.length&&t.tag(11,u.LengthDelimited).bytes(e.cmStock),e.basicInfo&&Te.internalBinaryWrite(e.basicInfo,t.tag(12,u.LengthDelimited).fork(),i).join();let r=i.writeUnknownFields;return r!==!1&&(r==!0?p.onWrite:r)(this.typeName,e,t),t}},xe=new Ce,Fe=class extends h{constructor(){super("bilibili.app.viewunite.v1.CardBasicInfo",[{no:4,name:"uri",kind:"scalar",T:9},{no:6,name:"unique_id",kind:"scalar",T:9}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return t.uri="",t.uniqueId="",e!==void 0&&R(this,t,e),t}internalBinaryRead(e,t,i,r){let o=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,s]=e.tag();switch(a){case 4:o.uri=e.string();break;case 6:o.uniqueId=e.string();break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${s}) for ${this.typeName}`);let f=e.skip(s);d!==!1&&(d===!0?p.onRead:d)(this.typeName,o,a,s,f)}}return o}internalBinaryWrite(e,t,i){e.uri!==""&&t.tag(4,u.LengthDelimited).string(e.uri),e.uniqueId!==""&&t.tag(6,u.LengthDelimited).string(e.uniqueId);let r=i.writeUnknownFields;return r!==!1&&(r==!0?p.onWrite:r)(this.typeName,e,t),t}},Te=new Fe;var Se=class extends h{constructor(){super("bilibili.app.viewunite.v1.ViewProgressReq",[{no:1,name:"aid",kind:"scalar",T:3,L:0},{no:2,name:"cid",kind:"scalar",T:3,L:0}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return t.aid=0n,t.cid=0n,e!==void 0&&R(this,t,e),t}internalBinaryRead(e,t,i,r){let o=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,s]=e.tag();switch(a){case 1:o.aid=e.int64().toBigInt();break;case 2:o.cid=e.int64().toBigInt();break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${s}) for ${this.typeName}`);let f=e.skip(s);d!==!1&&(d===!0?p.onRead:d)(this.typeName,o,a,s,f)}}return o}internalBinaryWrite(e,t,i){e.aid!==0n&&t.tag(1,u.Varint).int64(e.aid),e.cid!==0n&&t.tag(2,u.Varint).int64(e.cid);let r=i.writeUnknownFields;return r!==!1&&(r==!0?p.onWrite:r)(this.typeName,e,t),t}},At=new Se,Le=class extends h{constructor(){super("bilibili.app.viewunite.v1.ViewProgressReply",[{no:1,name:"video_guide",kind:"message",T:()=>Ne},{no:2,name:"chronos",kind:"message",T:()=>$},{no:4,name:"dm",kind:"scalar",opt:!0,T:12}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return e!==void 0&&R(this,t,e),t}internalBinaryRead(e,t,i,r){let o=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,s]=e.tag();switch(a){case 1:o.videoGuide=Ne.internalBinaryRead(e,e.uint32(),i,o.videoGuide);break;case 2:o.chronos=$.internalBinaryRead(e,e.uint32(),i,o.chronos);break;case 4:o.dm=e.bytes();break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${s}) for ${this.typeName}`);let f=e.skip(s);d!==!1&&(d===!0?p.onRead:d)(this.typeName,o,a,s,f)}}return o}internalBinaryWrite(e,t,i){e.videoGuide&&Ne.internalBinaryWrite(e.videoGuide,t.tag(1,u.LengthDelimited).fork(),i).join(),e.chronos&&$.internalBinaryWrite(e.chronos,t.tag(2,u.LengthDelimited).fork(),i).join(),e.dm!==void 0&&t.tag(4,u.LengthDelimited).bytes(e.dm);let r=i.writeUnknownFields;return r!==!1&&(r==!0?p.onWrite:r)(this.typeName,e,t),t}},Ke=new Le,We=class extends h{constructor(){super("bilibili.app.viewunite.v1.VideoGuide",[{no:2,name:"video_point",kind:"message",T:()=>Oe}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return e!==void 0&&R(this,t,e),t}internalBinaryRead(e,t,i,r){let o=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,s]=e.tag();switch(a){case 2:o.videoPoint=Oe.internalBinaryRead(e,e.uint32(),i,o.videoPoint);break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${s}) for ${this.typeName}`);let f=e.skip(s);d!==!1&&(d===!0?p.onRead:d)(this.typeName,o,a,s,f)}}return o}internalBinaryWrite(e,t,i){e.videoPoint&&Oe.internalBinaryWrite(e.videoPoint,t.tag(2,u.LengthDelimited).fork(),i).join();let r=i.writeUnknownFields;return r!==!1&&(r==!0?p.onWrite:r)(this.typeName,e,t),t}},Ne=new We,_e=class extends h{constructor(){super("bilibili.app.viewunite.v1.VideoViewPoint",[{no:1,name:"points",kind:"message",repeat:2,T:()=>q},{no:3,name:"point_permanent",kind:"scalar",T:8}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return t.points=[],t.pointPermanent=!1,e!==void 0&&R(this,t,e),t}internalBinaryRead(e,t,i,r){let o=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,s]=e.tag();switch(a){case 1:o.points.push(q.internalBinaryRead(e,e.uint32(),i));break;case 3:o.pointPermanent=e.bool();break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${s}) for ${this.typeName}`);let f=e.skip(s);d!==!1&&(d===!0?p.onRead:d)(this.typeName,o,a,s,f)}}return o}internalBinaryWrite(e,t,i){for(let o=0;o<e.points.length;o++)q.internalBinaryWrite(e.points[o],t.tag(1,u.LengthDelimited).fork(),i).join();e.pointPermanent!==!1&&t.tag(3,u.Varint).bool(e.pointPermanent);let r=i.writeUnknownFields;return r!==!1&&(r==!0?p.onWrite:r)(this.typeName,e,t),t}},Oe=new _e,je=class extends h{constructor(){super("bilibili.app.viewunite.v1.VideoPoint",[{no:1,name:"type",kind:"scalar",T:5},{no:2,name:"from",kind:"scalar",T:3,L:0},{no:3,name:"to",kind:"scalar",T:3,L:0},{no:4,name:"content",kind:"scalar",T:9},{no:5,name:"cover",kind:"scalar",T:9}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return t.type=0,t.from=0n,t.to=0n,t.content="",t.cover="",e!==void 0&&R(this,t,e),t}internalBinaryRead(e,t,i,r){let o=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,s]=e.tag();switch(a){case 1:o.type=e.int32();break;case 2:o.from=e.int64().toBigInt();break;case 3:o.to=e.int64().toBigInt();break;case 4:o.content=e.string();break;case 5:o.cover=e.string();break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${s}) for ${this.typeName}`);let f=e.skip(s);d!==!1&&(d===!0?p.onRead:d)(this.typeName,o,a,s,f)}}return o}internalBinaryWrite(e,t,i){e.type!==0&&t.tag(1,u.Varint).int32(e.type),e.from!==0n&&t.tag(2,u.Varint).int64(e.from),e.to!==0n&&t.tag(3,u.Varint).int64(e.to),e.content!==""&&t.tag(4,u.LengthDelimited).string(e.content),e.cover!==""&&t.tag(5,u.LengthDelimited).string(e.cover);let r=i.writeUnknownFields;return r!==!1&&(r==!0?p.onWrite:r)(this.typeName,e,t),t}},q=new je,qe=class extends h{constructor(){super("bilibili.app.viewunite.v1.Chronos",[{no:1,name:"md5",kind:"scalar",T:9},{no:2,name:"file",kind:"scalar",T:9},{no:3,name:"sign",kind:"scalar",opt:!0,T:9}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return t.md5="",t.file="",e!==void 0&&R(this,t,e),t}internalBinaryRead(e,t,i,r){let o=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,s]=e.tag();switch(a){case 1:o.md5=e.string();break;case 2:o.file=e.string();break;case 3:o.sign=e.string();break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${s}) for ${this.typeName}`);let f=e.skip(s);d!==!1&&(d===!0?p.onRead:d)(this.typeName,o,a,s,f)}}return o}internalBinaryWrite(e,t,i){e.md5!==""&&t.tag(1,u.LengthDelimited).string(e.md5),e.file!==""&&t.tag(2,u.LengthDelimited).string(e.file),e.sign!==void 0&&t.tag(3,u.LengthDelimited).string(e.sign);let r=i.writeUnknownFields;return r!==!1&&(r==!0?p.onWrite:r)(this.typeName,e,t),t}},$=new qe;var ze=class extends h{constructor(){super("bilibili.app.view.v1.ViewProgressReply",[{no:1,name:"video_guide",kind:"scalar",opt:!0,T:12},{no:2,name:"chronos",kind:"message",T:()=>$},{no:4,name:"points",kind:"message",repeat:2,T:()=>q},{no:6,name:"point_permanent",kind:"scalar",T:8}])}},Xe=new ze;var Qe=(t=>(t[t.NONE_TYPE=0]="NONE_TYPE",t[t.VIP_GRADUAL_COLOR=60001]="VIP_GRADUAL_COLOR",t))(Qe||{});var Je=class extends h{constructor(){super("bilibili.community.service.dm.v1.DmSegMobileReq",[{no:1,name:"pid",kind:"scalar",T:3,L:0},{no:2,name:"oid",kind:"scalar",T:3,L:0},{no:3,name:"type",kind:"scalar",T:5},{no:4,name:"segment_index",kind:"scalar",T:3,L:0},{no:6,name:"ps",kind:"scalar",T:3,L:0},{no:7,name:"pe",kind:"scalar",T:3,L:0}])}},Dt=new Je,Ye=class extends h{constructor(){super("bilibili.community.service.dm.v1.DmSegMobileReply",[{no:1,name:"elems",kind:"message",repeat:2,T:()=>rn}])}},et=new Ye,Ze=class extends h{constructor(){super("bilibili.community.service.dm.v1.DanmakuElem",[{no:1,name:"id",kind:"scalar",T:3,L:0},{no:2,name:"progress",kind:"scalar",T:5},{no:3,name:"mode",kind:"scalar",T:5},{no:4,name:"fontsize",kind:"scalar",T:5},{no:5,name:"color",kind:"scalar",T:5},{no:6,name:"mid_hash",kind:"scalar",T:9},{no:7,name:"content",kind:"scalar",T:9},{no:8,name:"ctime",kind:"scalar",T:3,L:0},{no:9,name:"weight",kind:"scalar",T:5},{no:10,name:"action",kind:"scalar",T:9},{no:11,name:"pool",kind:"scalar",T:5},{no:12,name:"id_str",kind:"scalar",T:9},{no:13,name:"attr",kind:"scalar",T:5},{no:22,name:"animation",kind:"scalar",T:9},{no:23,name:"extra",kind:"scalar",T:9},{no:24,name:"colorful",kind:"enum",T:()=>["bilibili.community.service.dm.v1.DmColorfulType",Qe]},{no:25,name:"type",kind:"scalar",T:5},{no:26,name:"oid",kind:"scalar",T:3,L:0},{no:27,name:"dm_from",kind:"scalar",T:5}])}},rn=new Ze;var st=(s=>(s[s.UNKNOWN=0]="UNKNOWN",s[s.OGV_GRADE=1]="OGV_GRADE",s[s.UP_PROTECTION=2]="UP_PROTECTION",s[s.CM=3]="CM",s[s.UP_SELECTION=4]="UP_SELECTION",s[s.OPERATION=5]="OPERATION",s[s.VOTE=6]="VOTE",s[s.ESPORTS_GRADE=7]="ESPORTS_GRADE",s))(st||{}),tt=class extends h{constructor(){super("bilibili.main.community.reply.v1.MainListReply",[{no:11,name:"cm",kind:"scalar",opt:!0,T:12},{no:14,name:"top_replies",kind:"message",repeat:2,T:()=>on},{no:27,name:"mixed_cards",kind:"scalar",repeat:2,T:12},{no:28,name:"subject_top_cards",kind:"message",repeat:2,T:()=>ln}])}},at=new tt,nt=class extends h{constructor(){super("bilibili.main.community.reply.v1.ReplyInfo",[{no:12,name:"content",kind:"message",T:()=>sn}])}},on=new nt,it=class extends h{constructor(){super("bilibili.main.community.reply.v1.Content",[{no:1,name:"message",kind:"scalar",T:9},{no:5,name:"urls",kind:"map",K:9,V:{kind:"message",T:()=>an}}])}},sn=new it,rt=class extends h{constructor(){super("bilibili.main.community.reply.v1.Url",[{no:1,name:"title",kind:"scalar",T:9},{no:5,name:"app_name",kind:"scalar",T:9},{no:6,name:"app_package_name",kind:"scalar",T:9}])}},an=new rt,ot=class extends h{constructor(){super("bilibili.main.community.reply.v1.SubjectTopCard",[{no:1,name:"type",kind:"enum",T:()=>["bilibili.main.community.reply.v1.Type",st]}])}},ln=new ot;function Vt(n,e,t){return n.fetch({method:"get",url:`https://${n.argument.bsbHost}/api/skipSegments?videoID=${e}&cid=${t||""}&category=sponsor`,headers:{"accept-encoding":"gzip, deflate, br",origin:"https://github.com/kokoryh/Sparkle/blob/master/release/surge/module/bilibili.sgmodule","x-ext-version":"1.0.0"},timeout:3,policy:n.argument.bsbPolicy})}function lt(n){let e=23442827791579n,t=1n<<51n,i=58n,r="FcwAPNKTMug3GV5Lj7EJnHpWsx4tb8haYeviqBz6rkCy12mUSDQX9RdoZf",o=["B","V","1","0","0","0","0","0","0","0","0","0"],l=o.length-1,a=(t|BigInt(n))^e;for(;a>0;)o[l]=r[Number(a%BigInt(i))],a=a/i,l-=1;return[o[3],o[9]]=[o[9],o[3]],[o[4],o[7]]=[o[7],o[4]],o.join("")}function Ct(n,e){let t=JSON.parse(n);if(t.length===0)return{segments:[],videoDuration:0};let i=Math.floor(t[0].videoDuration)||0,r=t.filter(l=>l.actionType==="skip").map(l=>e?[Math.floor(l.segment[0]),Math.ceil(l.segment[1])]:l.segment);if(r.length<=1)return{segments:r,videoDuration:i};r.sort((l,a)=>l[0]-a[0]);let o=[r[0]];for(let l=1;l<r.length;l++){let a=r[l],s=o[o.length-1];a[0]<=s[1]?s[1]=Math.max(s[1],a[1]):o.push(a)}return{segments:o.filter(l=>l[1]-l[0]>=5),videoDuration:i}}function dt(n,e,t){let i=[];dn(n)||(n=[]);let r=0,o=0,l=0;for(;o<n.length||l<e.length;){if(l<e.length&&r>=e[l][0]){let[a,s]=e[l];if(r>=s){l++;continue}i.push({type:2,from:BigInt(Math.max(r,a)),to:BigInt(s),content:"\u5E7F\u544A",cover:""}),r=s,l++;continue}if(o<n.length){let a=n[o],s=Number(a.to);if(r>=s){o++;continue}if(l<e.length&&e[l][0]<s){let d=e[l][0];d>r&&(i.push({...a,from:BigInt(r),to:BigInt(d)}),r=d)}else i.push({...a,from:BigInt(r),to:BigInt(s)}),r=s,o++}else{let a=e[l][0];r<a&&(i.push({type:2,from:BigInt(r),to:BigInt(a),content:"\u6B63\u7247",cover:""}),r=a)}}return n.length===0&&r<t&&i.push({type:2,from:BigInt(r),to:BigInt(t),content:"\u6B63\u7247",cover:""}),i}function dn(n){if(n.length===0)return!0;if(n[0].from!==0n)return!1;for(let e=1;e<n.length;e++)if(n[e-1].to!==n[e].from)return!1;return!0}var vt;function Ft(n,e){return vt??=un(),vt.optimizeMediaUri(n,e||"upos-sz-mirrorcos.bilivideo.com")}function un(){let n=["upos-sz-mirror14b.bilivideo.com"],e=[".mountaintoys.cn"],t=["mcdn","302ppio","bcache"],i=/^https?:\/\/(?:upos-\w+-(?!302)[^/]+|(?:upos|proxy)-tf-[^/]+)\.(?:bilivideo|akamaized)\.(?:com|net)\/upgcxcode/,r=/^https?:\/\/(?:(?:\d{1,3}\.){3}\d{1,3}|[^/]+\.mcdn\.bilivideo\.(?:cn|com|net))(?::\d{1,5})?\/v\d\/resource/,o=/^upos-\w+-mirror(?!cos|ali)/,l={MIRROR:1,PCDN:2,OS:3,MCDN:4,UNKNOWN:5};function a(m){let w=m.hostname,I=m.pathname,T=m.href;if(I.startsWith("/upgcxcode/")){let O=m.searchParams.get("os")||"";return n.includes(w)||t.includes(O)?"PCDN":i.test(T)?w.includes("mirror")?"MIRROR":"OS":"PCDN"}return r.test(T)?"MCDN":e.some(O=>w.endsWith(O))&&I.startsWith("/v1/resource/")?(B.info(`[Bilibili] Forcing proxy for CDN url: ${m}`),"MCDN"):(B.info(`[Bilibili] Unknown CDN type, url: ${m}`),"UNKNOWN")}function s(m,w){return m.protocol="http:",m.port="",m.host=w,m.href}function d(m){let w=new URL("http://proxy-tf-all-ws.bilivideo.com/");return w.searchParams.set("url",m.href),w.href}function f(m,w,I){return w==="PCDN"||w==="MIRROR"&&o.test(m.hostname)?s(m,I):w==="MCDN"?d(m):m.href}function b(m,w){let I="base_url"in m,T=I?[m.base_url,...m.backup_url]:[m.baseUrl,...m.backupUrl],[O,...C]=T.map(U=>{let D=new URL(U),N=a(D);return{url:f(D,N,w),priority:l[N]}}).sort((U,D)=>U.priority-D.priority).map(({url:U})=>U);I?(m.base_url=O,m.backup_url=C):(m.baseUrl=O,m.backupUrl=C)}function y(m){let w=m.searchParams.get("player_preload");if(!w)return null;try{return JSON.parse(w)}catch{return null}}function A(m,w){if(!m?.startsWith("bilibili:"))return m;let I=new URL(m),T=y(I);if(!T?.dash)return m;let{video:O,audio:C,dolby:U,solution:D}=T.dash;return Array.isArray(O)&&O.forEach(N=>b(N,w)),Array.isArray(C)&&C.forEach(N=>b(N,w)),Array.isArray(U?.audio)&&U.audio.forEach(N=>b(N,w)),D&&Object.values(D).forEach(N=>{Array.isArray(N?.video)&&N.video.forEach(Ht=>b(Ht,w))}),I.searchParams.set("player_preload",JSON.stringify(T)),I.href}return{optimizeMediaUri:A,optimizeMediaResource:b}}var St=(n,e)=>{let t=He.fromBinary(n.response.bodyBytes);return t.cm=void 0,t.reqUser&&(t.reqUser.elecPlusBtn=void 0),t.tab?.tabModule.forEach(i=>{i.tab.oneofKind==="introduction"&&(i.tab.introduction.modules=cn(i.tab.introduction.modules,n.argument.optimizeCdn,n.argument.cdnHost))}),n.response.bodyBytes=He.toBinary(t),e()};function cn(n,e,t){let i=[18,29,37,55,63];return n.filter(r=>i.includes(r.type)?!1:(r.type===3&&r.data.oneofKind==="headLine"?r.data.headLine.label=void 0:r.type===28&&r.data.oneofKind==="relates"&&(r.data.relates.cards=fn(r.data.relates.cards,e,t)),!0))}function fn(n,e,t){let i=[4,5,6,7,11];return n.filter(r=>i.includes(r.relateCardType)||r.cmStock.length||r.basicInfo?.uniqueId?!1:(e&&r.basicInfo&&(r.basicInfo.uri=Ft(r.basicInfo.uri,t)),!0))}var ut=async(n,e)=>{if(n.state.isDanmakuAirborneEffective)return await le(n,1),e();let t=n.request.bodyBytes,i=t[0]?F(t.subarray(5)):t.subarray(5),r=At.fromBinary(i),{aid:o,cid:l}=r,a=lt(o);return await Promise.all([le(n,1),$t(n,a,l)]),e()},Lt=(n,e)=>{let t=Ke.fromBinary(n.response.bodyBytes);return t.dm=void 0,n.argument.bsb&&(n.state.isDanmakuAirborneEffective&&t.chronos&&Gt(t.chronos,n.state.biliVariant),n.state.segments&&n.state.videoDuration&&(t.videoGuide||(t.videoGuide={}),t.videoGuide.videoPoint||(t.videoGuide.videoPoint={points:[],pointPermanent:!0}),t.videoGuide.videoPoint.points=dt(t.videoGuide.videoPoint.points,n.state.segments,n.state.videoDuration),t.videoGuide.videoPoint.pointPermanent=!0)),n.response.bodyBytes=Ke.toBinary(t),e()};var Wt=(n,e)=>{let t=Xe.fromBinary(n.response.bodyBytes);return t.videoGuide=void 0,n.argument.bsb&&(n.state.isDanmakuAirborneEffective&&t.chronos&&Gt(t.chronos,n.state.biliVariant),n.state.segments&&n.state.videoDuration&&(t.points=dt(t.points,n.state.segments,n.state.videoDuration),t.pointPermanent=!0)),n.response.bodyBytes=Xe.toBinary(t),e()};var _t=async(n,e)=>{n.state.isDanmakuAirborneEffective||K();let t=n.request.bodyBytes,i=t[0]?F(t.subarray(5)):t.subarray(5),r=Dt.fromBinary(i);r.type!==1&&K();let{pid:o,oid:l}=r,a=lt(o);if(await Promise.all([le(n,1),$t(n,a,l)]),n.state.segments)return e()},jt=(n,e)=>{let t=et.fromBinary(n.response.bodyBytes);return n.state.segments&&t.elems.push(...pn(n.state.segments)),n.response.bodyBytes=et.toBinary(t),e()};function pn(n){return n.map((t,i)=>{let r=BigInt(i+1),o=Math.floor(t[0]*1e3)+2e3,l=Math.floor(t[1]*1e3);return{id:r,progress:o,mode:5,fontsize:50,color:16777215,midHash:"1948dd5d",content:"\u7A7A\u6307\u90E8\u5DF2\u5C31\u4F4D",ctime:1735660800n,weight:11,action:`airborne:${l}`,pool:0,idStr:String(r),attr:1310724,animation:"",extra:"",colorful:0,type:1,oid:212364987n,dmFrom:1}})}var qt=(n,e)=>{let t=at.fromBinary(n.response.bodyBytes);t.cm=void 0,t.mixedCards.length=0;let i=[3,5];if(t.subjectTopCards=t.subjectTopCards.filter(r=>!i.includes(r.type)),n.argument.purifyComment){let r=/https:\/\/b23\.tv\/(?:cm|mall)/,o=/淘宝|某宝|天猫|京东|狗东|拼多多|饿了么|美团|转转|妙界|神气小鹿/;t.topReplies=t.topReplies.filter(l=>{let a=l.content?.urls||{},s=l.content?.message||"";return!Object.keys(a).some(d=>r.test(d))&&!r.test(s)&&!o.test(s)})}return n.response.bodyBytes=at.toBinary(t),e()};var ct=async(n,e)=>(await le(n),e());async function le(n,e=2){let{method:t,url:i,headers:r,bodyBytes:o}=n.request,l=new URL(i),a=["grpc.biliapi.net","app.bilibili.com"],s=a.indexOf(l.hostname),d=Math.min(s+e,a.length);for(let f=s;f<d;f++){l.hostname=a[f];let b={method:t,url:l.toString(),headers:r,body:o,timeout:3};try{let y=await n.fetch(b);if(y.status===200&&y.bodyBytes){n.response.headers=y.headers,n.response.bodyBytes=y.bodyBytes,n.response.trailers=y.trailers;return}B.info("[Bilibili] Invalid response",{method:b.method,url:b.url,status:y.status,headers:y.headers,body:y.bodyBytes})}catch(y){B.info("[Bilibili]",y,{method:b.method,url:b.url})}}B.error("[Bilibili] All hosts failed",{method:n.method,url:n.request.url}),K(1)}async function $t(n,e,t){try{let{status:i,body:r}=await Vt(n,e,t);if(B.debug("[SponsorBlock]",{videoId:e,status:i,body:r}),i!==200||!r||r==="[]")return;let{segments:o,videoDuration:l}=Ct(r,!n.state.isDanmakuAirborneEffective);o.length&&(n.state.segments=o,n.state.videoDuration=l)}catch(i){B.info("[SponsorBlock]",i)}}function Gt(n,e){let t={universal:"d13207cab74487d06c6383c92f80f355",hd2:"e5a968f1a5055bbe5c12e67b100a6dcb",inter:"8c3feda2e92bf60e8a7aeade1a231586",ff79681ff70ee124279e642e9bf03e07:"d13207cab74487d06c6383c92f80f355","45b564f5ba1fdd3746406937059addd8":"e5a968f1a5055bbe5c12e67b100a6dcb","325e7073ffc6fb5263682fecdcd1058f":"932002070dc1b51241198a074d2279fc","3a14beddd23328eaddfe9f0eb048d713":"8c3feda2e92bf60e8a7aeade1a231586"},i=t[n.md5];i||(i=t[e]||t.universal,B.debug(`MD5 mismatch detected. Received: ${n.md5}; File: ${n.file}.`,"Please update the app or script to the latest version.","If you are already using the latest version, please contact the author for adjustments.")),n.md5=i,n.file=`https://raw.githubusercontent.com/kokoryh/chronos/refs/heads/master/${i}.zip`,n.sign=void 0}var M=new Y({matchPath:gt});M.post("viewunite.v1.View/ViewProgress",J,ut,v,Lt);M.post("view.v1.View/ViewProgress",J,ut,v,Wt);M.post("v1.DM/DmSegMobile",J,_t,v,jt);M.post("viewunite.v1.View/View",ct,v,St);M.post("v1.Reply/MainList",ct,v,qt);var ft=new X;ft.use(ht).use(bt).use(M.routes()).use(M.notFound());ft.run();
+// Built at: 2026/12/25 20:07:29
+var X=n=>async(e,t)=>{let i=r=>async()=>{let o=r===n.length?t:n[r];if(o)return await o(e,i(r+1))};return i(0)()};function me(n){return n instanceof Uint8Array}function gt(n){return typeof n!="object"||n===null?String(n):n instanceof Error?`${n.toString()} ${JSON.stringify({stack:n.stack})}`:Array.isArray(n)?JSON.stringify(n):typeof n.toString=="function"&&n.toString!==Object.prototype.toString?n.toString():JSON.stringify(n)}function L(n){return $utils.ungzip(n)}var wt=(o=>(o[o.DEBUG=1]="DEBUG",o[o.INFO=2]="INFO",o[o.WARN=3]="WARN",o[o.ERROR=4]="ERROR",o[o.OFF=5]="OFF",o))(wt||{}),B=class{static level=4;static setLevel(e){this.level=Number(e)||wt[e.toUpperCase()]||4}static log(...e){console.log(e.map(t=>gt(t)).join(" "))}static debug(...e){this.level>1||this.log("[DEBUG]",...e)}static info(...e){this.level>2||this.log("[INFO]",...e)}static warn(...e){this.level>3||this.log("[WARN]",...e)}static error(...e){this.level>4||this.log("[ERROR]",...e)}};var W=class extends Error{constructor(t,i=`Process exited with code ${t}`){super(i);this.code=t}code;name="Exit";toString(){return`[${this.name}] ${this.message}`}},J=class extends Error{name="Abort"};function Y(n=0){throw new W(n)}var _=class{static createInstance(){if(typeof $loon<"u")return new he;if(typeof $task<"u")throw new Error("QuantumultX is not supported");return new Z}request;response;state={};argument={};#e;get url(){return this.#e||(this.#e=new URL(this.request.url)),this.#e}get path(){return this.url.pathname}get method(){return this.request.method}constructor(){this.request=this.createRequest(typeof $request<"u"?$request:null),this.response=this.createResponse(typeof $response<"u"?$response:null)}getJSON(e){let t=this.getVal(e);return t?JSON.parse(t):null}setJSON(e,t){this.setVal(e,JSON.stringify(t))}exit(){$done({})}onerror(e){if(e instanceof J){this.state.type="abort";return}if(this.state.type="exit",e instanceof W){e.code!==0&&B.error(e.toString());return}B.error(e,this.toString())}end(){let e=this.state.type;e==="response"?this.done(this.response):e==="fakeResponse"?this.done({response:this.response}):e==="request"?this.done(this.request):e==="abort"?this.abort():this.exit()}toString(){let{method:e,url:t}=this.request,{status:i,body:r}=this.response;return JSON.stringify({method:e,url:t,status:i,body:r})}},Z=class extends _{createRequest(e){return Object.create(e,{bodyBytes:{get(){return this.body},set(t){this.body=t}}})}createResponse(e){return Object.create(e,{bodyBytes:{get(){return this.body},set(t){this.body=t}}})}setupArgument(e){if(Object.assign(this.argument,e),typeof $argument=="string")try{Object.assign(this.argument,JSON.parse($argument))}catch(t){B.log(t)}}getVal(e){return $persistentStore.read(e)}setVal(e,t){$persistentStore.write(t,e)}fetch(e){let{method:t,body:i,timeout:r=5,...o}=e;return new Promise((l,a)=>{$httpClient[t.toLowerCase()]({...o,body:i,"binary-mode":me(i),timeout:r},(s,d,f)=>{if(s)return a(s);l(this.createResponse({...d,body:f}))})})}notify(e="",t="",i="",r={}){let{openUrl:o,clipboard:l,mediaUrl:a,dismiss:s,sound:d=!0}=r,f={url:o,text:l,"media-url":a,"auto-dismiss":s,sound:d};o?f.action="open-url":l&&(f.action="clipboard"),$notification.post(e,t,i,f)}done(e){$done({...e})}abort(){$done({abort:!0})}},he=class extends Z{createResponse(e){return Object.create(e,{bodyBytes:{get(){return this.body},set(t){this.body=t}},trailers:{get(){return this.h2_trailers},set(t){this.h2_trailers=t}}})}setupArgument(e){super.setupArgument(e),typeof $argument=="object"&&Object.assign(this.argument,$argument)}fetch(e){return e.timeout=(e.timeout??5)*1e3,e.alpn="h2",e.policy&&(e.node=e.policy),super.fetch(e)}notify(e="",t="",i="",r={}){let{openUrl:o,mediaUrl:l,clipboard:a,delay:s}=r,d={openUrl:o,mediaUrl:l,clipboard:a};$notification.post(e,t,i,d,s)}abort(){$done()}};var Q=class{middleware=[];use(e){return this.middleware.push(e),this}run(){let e=_.createInstance();X(this.middleware)(e).catch(t=>e.onerror(t)).finally(()=>e.end())}};var Rt=(n,e)=>e().then(()=>{n.state.type="fakeResponse"});var C=async(n,e)=>{let t=n.response.bodyBytes;n.response.bodyBytes=t[0]?L(t.subarray(5)):t.subarray(5),await e(),t=n.response.bodyBytes;let i=t.length,r=new Uint8Array(5+i);r[0]=0,r[1]=i>>>24,r[2]=i>>>16&255,r[3]=i>>>8&255,r[4]=i&255,r.set(t,5),n.response.bodyBytes=r};var Bt=(n,e)=>(t,i)=>(t.setupArgument(n),e?.switchKeys&&e.switchKeys.forEach(r=>{t.argument[r]=!!(t.argument[r]&&t.argument[r]!=="#")}),B.setLevel(String(t.argument.logLevel)),B.debug("[Argument]",t.argument),i());var kt=Bt({displayUpList:"show",purifyComment:!0,bsb:!0,bsbHost:"bsb.prts.cc",bsbPolicy:"DIRECT",optimizeCdn:!1,cdnHost:""},{switchKeys:["bsb","optimizeCdn"]}),ee=(n,e)=>{n.state.biliVariant="universal",n.state.biliVersion=0,n.state.isDanmakuAirborneEffective=!1;let i=(n.request.headers["user-agent"]||"").match(/bili-(?<variant>[^/]+)\/(?<version>\d+)/);return i?.groups&&(n.state.biliVariant=i.groups.variant,n.state.biliVersion=Number(i.groups.version)),n.state.biliVersion<917e5&&(n.state.isDanmakuAirborneEffective=!0),e()};var j=class{path;methods;stack;constructor(e,t,i){this.path=e,this.methods=t,this.stack=i}};var en=(n,e)=>e.path===n.path,It=(n,e)=>e.request.url.endsWith(n.path);var te=class{stack=[];matchPath;constructor(e={}){this.matchPath=e.matchPath||en}use(...e){return this.register("",[],e)}get(e,...t){return this.register(e,["GET"],t)}post(e,...t){return this.register(e,["POST"],t)}routes(){return(e,t)=>{let i=this.match(e);if(!i.route)return t();e.state.route=!0;let r=i.pathAndMethod.flatMap(o=>o.stack);return X(r)(e,t)}}notFound(){return(e,t)=>t().then(()=>{if(!e.state.route)throw new Error("Unexpected request")})}match(e){let t={path:[],pathAndMethod:[],route:!1};for(let i of this.stack)(i.path===""||this.matchPath(i,e))&&(t.path.push(i),(i.methods.length===0||i.methods.includes(e.method))&&(t.pathAndMethod.push(i),i.methods.length>0&&(t.route=!0)));return t}register(e,t,i){if(Array.isArray(e))for(let r of e)this.stack.push(new j(r,t,i));else this.stack.push(new j(e,t,i));return this}};var p;(function(n){n.symbol=Symbol.for("protobuf-ts/unknown"),n.onRead=(t,i,r,o,l)=>{(e(i)?i[n.symbol]:i[n.symbol]=[]).push({no:r,wireType:o,data:l})},n.onWrite=(t,i,r)=>{for(let{no:o,wireType:l,data:a}of n.list(i))r.tag(o,l).raw(a)},n.list=(t,i)=>{if(e(t)){let r=t[n.symbol];return i?r.filter(o=>o.no==i):r}return[]},n.last=(t,i)=>n.list(t,i).slice(-1)[0];let e=t=>t&&Array.isArray(t[n.symbol])})(p||(p={}));var u;(function(n){n[n.Varint=0]="Varint",n[n.Bit64=1]="Bit64",n[n.LengthDelimited=2]="LengthDelimited",n[n.StartGroup=3]="StartGroup",n[n.EndGroup=4]="EndGroup",n[n.Bit32=5]="Bit32"})(u||(u={}));function xt(){let n=0,e=0;for(let i=0;i<28;i+=7){let r=this.buf[this.pos++];if(n|=(r&127)<<i,(r&128)==0)return this.assertBounds(),[n,e]}let t=this.buf[this.pos++];if(n|=(t&15)<<28,e=(t&112)>>4,(t&128)==0)return this.assertBounds(),[n,e];for(let i=3;i<=31;i+=7){let r=this.buf[this.pos++];if(e|=(r&127)<<i,(r&128)==0)return this.assertBounds(),[n,e]}throw new Error("invalid varint")}function ie(n,e,t){for(let o=0;o<28;o=o+7){let l=n>>>o,a=!(!(l>>>7)&&e==0),s=(a?l|128:l)&255;if(t.push(s),!a)return}let i=n>>>28&15|(e&7)<<4,r=e>>3!=0;if(t.push((r?i|128:i)&255),!!r){for(let o=3;o<31;o=o+7){let l=e>>>o,a=!!(l>>>7),s=(a?l|128:l)&255;if(t.push(s),!a)return}t.push(e>>>31&1)}}var ne=65536*65536;function ye(n){let e=n[0]=="-";e&&(n=n.slice(1));let t=1e6,i=0,r=0;function o(l,a){let s=Number(n.slice(l,a));r*=t,i=i*t+s,i>=ne&&(r=r+(i/ne|0),i=i%ne)}return o(-24,-18),o(-18,-12),o(-12,-6),o(-6),[e,i,r]}function re(n,e){if(e>>>0<=2097151)return""+(ne*e+(n>>>0));let t=n&16777215,i=(n>>>24|e<<8)>>>0&16777215,r=e>>16&65535,o=t+i*6777216+r*6710656,l=i+r*8147497,a=r*2,s=1e7;o>=s&&(l+=Math.floor(o/s),o%=s),l>=s&&(a+=Math.floor(l/s),l%=s);function d(f,w){let h=f?String(f):"";return w?"0000000".slice(h.length)+h:h}return d(a,0)+d(l,a)+d(o,1)}function be(n,e){if(n>=0){for(;n>127;)e.push(n&127|128),n=n>>>7;e.push(n)}else{for(let t=0;t<9;t++)e.push(n&127|128),n=n>>7;e.push(1)}}function Tt(){let n=this.buf[this.pos++],e=n&127;if((n&128)==0)return this.assertBounds(),e;if(n=this.buf[this.pos++],e|=(n&127)<<7,(n&128)==0)return this.assertBounds(),e;if(n=this.buf[this.pos++],e|=(n&127)<<14,(n&128)==0)return this.assertBounds(),e;if(n=this.buf[this.pos++],e|=(n&127)<<21,(n&128)==0)return this.assertBounds(),e;n=this.buf[this.pos++],e|=(n&15)<<28;for(let t=5;(n&128)!==0&&t<10;t++)n=this.buf[this.pos++];if((n&128)!=0)throw new Error("invalid varint");return this.assertBounds(),e>>>0}var g;function tn(){let n=new DataView(new ArrayBuffer(8));g=globalThis.BigInt!==void 0&&typeof n.getBigInt64=="function"&&typeof n.getBigUint64=="function"&&typeof n.setBigInt64=="function"&&typeof n.setBigUint64=="function"?{MIN:BigInt("-9223372036854775808"),MAX:BigInt("9223372036854775807"),UMIN:BigInt("0"),UMAX:BigInt("18446744073709551615"),C:BigInt,V:n}:void 0}tn();function Nt(n){if(!n)throw new Error("BigInt unavailable, see https://github.com/timostamm/protobuf-ts/blob/v1.0.8/MANUAL.md#bigint-support")}var Ot=/^-?[0-9]+$/,se=4294967296,oe=2147483648,ae=class{constructor(e,t){this.lo=e|0,this.hi=t|0}isZero(){return this.lo==0&&this.hi==0}toNumber(){let e=this.hi*se+(this.lo>>>0);if(!Number.isSafeInteger(e))throw new Error("cannot convert to safe number");return e}},x=class n extends ae{static from(e){if(g)switch(typeof e){case"string":if(e=="0")return this.ZERO;if(e=="")throw new Error("string is no integer");e=g.C(e);case"number":if(e===0)return this.ZERO;e=g.C(e);case"bigint":if(!e)return this.ZERO;if(e<g.UMIN)throw new Error("signed value for ulong");if(e>g.UMAX)throw new Error("ulong too large");return g.V.setBigUint64(0,e,!0),new n(g.V.getInt32(0,!0),g.V.getInt32(4,!0))}else switch(typeof e){case"string":if(e=="0")return this.ZERO;if(e=e.trim(),!Ot.test(e))throw new Error("string is no integer");let[t,i,r]=ye(e);if(t)throw new Error("signed value for ulong");return new n(i,r);case"number":if(e==0)return this.ZERO;if(!Number.isSafeInteger(e))throw new Error("number is no integer");if(e<0)throw new Error("signed value for ulong");return new n(e,e/se)}throw new Error("unknown value "+typeof e)}toString(){return g?this.toBigInt().toString():re(this.lo,this.hi)}toBigInt(){return Nt(g),g.V.setInt32(0,this.lo,!0),g.V.setInt32(4,this.hi,!0),g.V.getBigUint64(0,!0)}};x.ZERO=new x(0,0);var k=class n extends ae{static from(e){if(g)switch(typeof e){case"string":if(e=="0")return this.ZERO;if(e=="")throw new Error("string is no integer");e=g.C(e);case"number":if(e===0)return this.ZERO;e=g.C(e);case"bigint":if(!e)return this.ZERO;if(e<g.MIN)throw new Error("signed long too small");if(e>g.MAX)throw new Error("signed long too large");return g.V.setBigInt64(0,e,!0),new n(g.V.getInt32(0,!0),g.V.getInt32(4,!0))}else switch(typeof e){case"string":if(e=="0")return this.ZERO;if(e=e.trim(),!Ot.test(e))throw new Error("string is no integer");let[t,i,r]=ye(e);if(t){if(r>oe||r==oe&&i!=0)throw new Error("signed long too small")}else if(r>=oe)throw new Error("signed long too large");let o=new n(i,r);return t?o.negate():o;case"number":if(e==0)return this.ZERO;if(!Number.isSafeInteger(e))throw new Error("number is no integer");return e>0?new n(e,e/se):new n(-e,-e/se).negate()}throw new Error("unknown value "+typeof e)}isNegative(){return(this.hi&oe)!==0}negate(){let e=~this.hi,t=this.lo;return t?t=~t+1:e+=1,new n(t,e)}toString(){if(g)return this.toBigInt().toString();if(this.isNegative()){let e=this.negate();return"-"+re(e.lo,e.hi)}return re(this.lo,this.hi)}toBigInt(){return Nt(g),g.V.setInt32(0,this.lo,!0),g.V.setInt32(4,this.hi,!0),g.V.getBigInt64(0,!0)}};k.ZERO=new k(0,0);var Pt={readUnknownField:!0,readerFactory:n=>new ge(n)};function Et(n){return n?Object.assign(Object.assign({},Pt),n):Pt}var ge=class{constructor(e,t){this.varint64=xt,this.uint32=Tt,this.buf=e,this.len=e.length,this.pos=0,this.view=new DataView(e.buffer,e.byteOffset,e.byteLength),this.textDecoder=t??new TextDecoder("utf-8",{fatal:!0,ignoreBOM:!0})}tag(){let e=this.uint32(),t=e>>>3,i=e&7;if(t<=0||i<0||i>5)throw new Error("illegal tag: field no "+t+" wire type "+i);return[t,i]}skip(e){let t=this.pos;switch(e){case u.Varint:for(;this.buf[this.pos++]&128;);break;case u.Bit64:this.pos+=4;case u.Bit32:this.pos+=4;break;case u.LengthDelimited:let i=this.uint32();this.pos+=i;break;case u.StartGroup:let r;for(;(r=this.tag()[1])!==u.EndGroup;)this.skip(r);break;default:throw new Error("cant skip wire type "+e)}return this.assertBounds(),this.buf.subarray(t,this.pos)}assertBounds(){if(this.pos>this.len)throw new RangeError("premature EOF")}int32(){return this.uint32()|0}sint32(){let e=this.uint32();return e>>>1^-(e&1)}int64(){return new k(...this.varint64())}uint64(){return new x(...this.varint64())}sint64(){let[e,t]=this.varint64(),i=-(e&1);return e=(e>>>1|(t&1)<<31)^i,t=t>>>1^i,new k(e,t)}bool(){let[e,t]=this.varint64();return e!==0||t!==0}fixed32(){return this.view.getUint32((this.pos+=4)-4,!0)}sfixed32(){return this.view.getInt32((this.pos+=4)-4,!0)}fixed64(){return new x(this.sfixed32(),this.sfixed32())}sfixed64(){return new k(this.sfixed32(),this.sfixed32())}float(){return this.view.getFloat32((this.pos+=4)-4,!0)}double(){return this.view.getFloat64((this.pos+=8)-8,!0)}bytes(){let e=this.uint32(),t=this.pos;return this.pos+=e,this.assertBounds(),this.buf.subarray(t,t+e)}string(){return this.textDecoder.decode(this.bytes())}};function v(n,e){if(!n)throw new Error(e)}var nn=34028234663852886e22,rn=-34028234663852886e22,on=4294967295,sn=2147483647,an=-2147483648;function le(n){if(typeof n!="number")throw new Error("invalid int 32: "+typeof n);if(!Number.isInteger(n)||n>sn||n<an)throw new Error("invalid int 32: "+n)}function we(n){if(typeof n!="number")throw new Error("invalid uint 32: "+typeof n);if(!Number.isInteger(n)||n>on||n<0)throw new Error("invalid uint 32: "+n)}function Mt(n){if(typeof n!="number")throw new Error("invalid float 32: "+typeof n);if(Number.isFinite(n)&&(n>nn||n<rn))throw new Error("invalid float 32: "+n)}var Ut={writeUnknownFields:!0,writerFactory:()=>new Re};function At(n){return n?Object.assign(Object.assign({},Ut),n):Ut}var Re=class{constructor(e){this.stack=[],this.textEncoder=e??new TextEncoder,this.chunks=[],this.buf=[]}finish(){this.chunks.push(new Uint8Array(this.buf));let e=0;for(let r=0;r<this.chunks.length;r++)e+=this.chunks[r].length;let t=new Uint8Array(e),i=0;for(let r=0;r<this.chunks.length;r++)t.set(this.chunks[r],i),i+=this.chunks[r].length;return this.chunks=[],t}fork(){return this.stack.push({chunks:this.chunks,buf:this.buf}),this.chunks=[],this.buf=[],this}join(){let e=this.finish(),t=this.stack.pop();if(!t)throw new Error("invalid state, fork stack empty");return this.chunks=t.chunks,this.buf=t.buf,this.uint32(e.byteLength),this.raw(e)}tag(e,t){return this.uint32((e<<3|t)>>>0)}raw(e){return this.buf.length&&(this.chunks.push(new Uint8Array(this.buf)),this.buf=[]),this.chunks.push(e),this}uint32(e){for(we(e);e>127;)this.buf.push(e&127|128),e=e>>>7;return this.buf.push(e),this}int32(e){return le(e),be(e,this.buf),this}bool(e){return this.buf.push(e?1:0),this}bytes(e){return this.uint32(e.byteLength),this.raw(e)}string(e){let t=this.textEncoder.encode(e);return this.uint32(t.byteLength),this.raw(t)}float(e){Mt(e);let t=new Uint8Array(4);return new DataView(t.buffer).setFloat32(0,e,!0),this.raw(t)}double(e){let t=new Uint8Array(8);return new DataView(t.buffer).setFloat64(0,e,!0),this.raw(t)}fixed32(e){we(e);let t=new Uint8Array(4);return new DataView(t.buffer).setUint32(0,e,!0),this.raw(t)}sfixed32(e){le(e);let t=new Uint8Array(4);return new DataView(t.buffer).setInt32(0,e,!0),this.raw(t)}sint32(e){return le(e),e=(e<<1^e>>31)>>>0,be(e,this.buf),this}sfixed64(e){let t=new Uint8Array(8),i=new DataView(t.buffer),r=k.from(e);return i.setInt32(0,r.lo,!0),i.setInt32(4,r.hi,!0),this.raw(t)}fixed64(e){let t=new Uint8Array(8),i=new DataView(t.buffer),r=x.from(e);return i.setInt32(0,r.lo,!0),i.setInt32(4,r.hi,!0),this.raw(t)}int64(e){let t=k.from(e);return ie(t.lo,t.hi,this.buf),this}sint64(e){let t=k.from(e),i=t.hi>>31,r=t.lo<<1^i,o=(t.hi<<1|t.lo>>>31)^i;return ie(r,o,this.buf),this}uint64(e){let t=x.from(e);return ie(t.lo,t.hi,this.buf),this}};var de=Symbol.for("protobuf-ts/message-type");function Be(n){let e=!1,t=[];for(let i=0;i<n.length;i++){let r=n.charAt(i);r=="_"?e=!0:/\d/.test(r)?(t.push(r),e=!0):e?(t.push(r.toUpperCase()),e=!1):i==0?t.push(r.toLowerCase()):t.push(r)}return t.join("")}var c;(function(n){n[n.DOUBLE=1]="DOUBLE",n[n.FLOAT=2]="FLOAT",n[n.INT64=3]="INT64",n[n.UINT64=4]="UINT64",n[n.INT32=5]="INT32",n[n.FIXED64=6]="FIXED64",n[n.FIXED32=7]="FIXED32",n[n.BOOL=8]="BOOL",n[n.STRING=9]="STRING",n[n.BYTES=12]="BYTES",n[n.UINT32=13]="UINT32",n[n.SFIXED32=15]="SFIXED32",n[n.SFIXED64=16]="SFIXED64",n[n.SINT32=17]="SINT32",n[n.SINT64=18]="SINT64"})(c||(c={}));var O;(function(n){n[n.BIGINT=0]="BIGINT",n[n.STRING=1]="STRING",n[n.NUMBER=2]="NUMBER"})(O||(O={}));var q;(function(n){n[n.NO=0]="NO",n[n.PACKED=1]="PACKED",n[n.UNPACKED=2]="UNPACKED"})(q||(q={}));function Dt(n){var e,t,i,r;return n.localName=(e=n.localName)!==null&&e!==void 0?e:Be(n.name),n.jsonName=(t=n.jsonName)!==null&&t!==void 0?t:Be(n.name),n.repeat=(i=n.repeat)!==null&&i!==void 0?i:q.NO,n.opt=(r=n.opt)!==null&&r!==void 0?r:n.repeat||n.oneof?!1:n.kind=="message",n}function P(n,e){switch(e){case O.BIGINT:return n.toBigInt();case O.NUMBER:return n.toNumber();default:return n.toString()}}function $(n,e=O.STRING){switch(n){case c.BOOL:return!1;case c.UINT64:case c.FIXED64:return P(x.ZERO,e);case c.INT64:case c.SFIXED64:case c.SINT64:return P(k.ZERO,e);case c.DOUBLE:case c.FLOAT:return 0;case c.BYTES:return new Uint8Array(0);case c.STRING:return"";default:return 0}}var ue=class{constructor(e){this.info=e}prepare(){var e;if(!this.fieldNoToField){let t=(e=this.info.fields)!==null&&e!==void 0?e:[];this.fieldNoToField=new Map(t.map(i=>[i.no,i]))}}read(e,t,i,r){this.prepare();let o=r===void 0?e.len:e.pos+r;for(;e.pos<o;){let[l,a]=e.tag(),s=this.fieldNoToField.get(l);if(!s){let h=i.readUnknownField;if(h=="throw")throw new Error(`Unknown field ${l} (wire type ${a}) for ${this.info.typeName}`);let D=e.skip(a);h!==!1&&(h===!0?p.onRead:h)(this.info.typeName,t,l,a,D);continue}let d=t,f=s.repeat,w=s.localName;switch(s.oneof&&(d=d[s.oneof],d.oneofKind!==w&&(d=t[s.oneof]={oneofKind:w})),s.kind){case"scalar":case"enum":let h=s.kind=="enum"?c.INT32:s.T,D=s.kind=="scalar"?s.L:void 0;if(f){let b=d[w];if(a==u.LengthDelimited&&h!=c.STRING&&h!=c.BYTES){let I=e.uint32()+e.pos;for(;e.pos<I;)b.push(this.scalar(e,h,D))}else b.push(this.scalar(e,h,D))}else d[w]=this.scalar(e,h,D);break;case"message":if(f){let b=d[w],I=s.T().internalBinaryRead(e,e.uint32(),i);b.push(I)}else d[w]=s.T().internalBinaryRead(e,e.uint32(),i,d[w]);break;case"map":let[pe,m]=this.mapEntry(s,e,i);d[w][pe]=m;break}}}mapEntry(e,t,i){let r=t.uint32(),o=t.pos+r,l,a;for(;t.pos<o;){let[s,d]=t.tag();switch(s){case 1:e.K==c.BOOL?l=t.bool().toString():l=this.scalar(t,e.K,O.STRING);break;case 2:switch(e.V.kind){case"scalar":a=this.scalar(t,e.V.T,e.V.L);break;case"enum":a=t.int32();break;case"message":a=e.V.T().internalBinaryRead(t,t.uint32(),i);break}break;default:throw new Error(`Unknown field ${s} (wire type ${d}) in map entry for ${this.info.typeName}#${e.name}`)}}if(l===void 0){let s=$(e.K);l=e.K==c.BOOL?s.toString():s}if(a===void 0)switch(e.V.kind){case"scalar":a=$(e.V.T,e.V.L);break;case"enum":a=0;break;case"message":a=e.V.T().create();break}return[l,a]}scalar(e,t,i){switch(t){case c.INT32:return e.int32();case c.STRING:return e.string();case c.BOOL:return e.bool();case c.DOUBLE:return e.double();case c.FLOAT:return e.float();case c.INT64:return P(e.int64(),i);case c.UINT64:return P(e.uint64(),i);case c.FIXED64:return P(e.fixed64(),i);case c.FIXED32:return e.fixed32();case c.BYTES:return e.bytes();case c.UINT32:return e.uint32();case c.SFIXED32:return e.sfixed32();case c.SFIXED64:return P(e.sfixed64(),i);case c.SINT32:return e.sint32();case c.SINT64:return P(e.sint64(),i)}}};var ce=class{constructor(e){this.info=e}prepare(){if(!this.fields){let e=this.info.fields?this.info.fields.concat():[];this.fields=e.sort((t,i)=>t.no-i.no)}}write(e,t,i){this.prepare();for(let o of this.fields){let l,a,s=o.repeat,d=o.localName;if(o.oneof){let f=e[o.oneof];if(f.oneofKind!==d)continue;l=f[d],a=!0}else l=e[d],a=!1;switch(o.kind){case"scalar":case"enum":let f=o.kind=="enum"?c.INT32:o.T;if(s)if(v(Array.isArray(l)),s==q.PACKED)this.packed(t,f,o.no,l);else for(let w of l)this.scalar(t,f,o.no,w,!0);else l===void 0?v(o.opt):this.scalar(t,f,o.no,l,a||o.opt);break;case"message":if(s){v(Array.isArray(l));for(let w of l)this.message(t,i,o.T(),o.no,w)}else this.message(t,i,o.T(),o.no,l);break;case"map":v(typeof l=="object"&&l!==null);for(let[w,h]of Object.entries(l))this.mapEntry(t,i,o,w,h);break}}let r=i.writeUnknownFields;r!==!1&&(r===!0?p.onWrite:r)(this.info.typeName,e,t)}mapEntry(e,t,i,r,o){e.tag(i.no,u.LengthDelimited),e.fork();let l=r;switch(i.K){case c.INT32:case c.FIXED32:case c.UINT32:case c.SFIXED32:case c.SINT32:l=Number.parseInt(r);break;case c.BOOL:v(r=="true"||r=="false"),l=r=="true";break}switch(this.scalar(e,i.K,1,l,!0),i.V.kind){case"scalar":this.scalar(e,i.V.T,2,o,!0);break;case"enum":this.scalar(e,c.INT32,2,o,!0);break;case"message":this.message(e,t,i.V.T(),2,o);break}e.join()}message(e,t,i,r,o){o!==void 0&&(i.internalBinaryWrite(o,e.tag(r,u.LengthDelimited).fork(),t),e.join())}scalar(e,t,i,r,o){let[l,a,s]=this.scalarInfo(t,r);(!s||o)&&(e.tag(i,l),e[a](r))}packed(e,t,i,r){if(!r.length)return;v(t!==c.BYTES&&t!==c.STRING),e.tag(i,u.LengthDelimited),e.fork();let[,o]=this.scalarInfo(t);for(let l=0;l<r.length;l++)e[o](r[l]);e.join()}scalarInfo(e,t){let i=u.Varint,r,o=t===void 0,l=t===0;switch(e){case c.INT32:r="int32";break;case c.STRING:l=o||!t.length,i=u.LengthDelimited,r="string";break;case c.BOOL:l=t===!1,r="bool";break;case c.UINT32:r="uint32";break;case c.DOUBLE:i=u.Bit64,r="double";break;case c.FLOAT:i=u.Bit32,r="float";break;case c.INT64:l=o||k.from(t).isZero(),r="int64";break;case c.UINT64:l=o||x.from(t).isZero(),r="uint64";break;case c.FIXED64:l=o||x.from(t).isZero(),i=u.Bit64,r="fixed64";break;case c.BYTES:l=o||!t.byteLength,i=u.LengthDelimited,r="bytes";break;case c.FIXED32:i=u.Bit32,r="fixed32";break;case c.SFIXED32:i=u.Bit32,r="sfixed32";break;case c.SFIXED64:l=o||k.from(t).isZero(),i=u.Bit64,r="sfixed64";break;case c.SINT32:r="sint32";break;case c.SINT64:l=o||k.from(t).isZero(),r="sint64";break}return[i,r,o||l]}};function vt(n){let e=n.messagePrototype?Object.create(n.messagePrototype):Object.defineProperty({},de,{value:n});for(let t of n.fields){let i=t.localName;if(!t.opt)if(t.oneof)e[t.oneof]={oneofKind:void 0};else if(t.repeat)e[i]=[];else switch(t.kind){case"scalar":e[i]=$(t.T,t.L);break;case"enum":e[i]=0;break;case"map":e[i]={};break}}return e}function R(n,e,t){let i,r=t,o;for(let l of n.fields){let a=l.localName;if(l.oneof){let s=r[l.oneof];if(s?.oneofKind==null)continue;if(i=s[a],o=e[l.oneof],o.oneofKind=s.oneofKind,i==null){delete o[a];continue}}else if(i=r[a],o=e,i==null)continue;switch(l.repeat&&(o[a].length=i.length),l.kind){case"scalar":case"enum":if(l.repeat)for(let d=0;d<i.length;d++)o[a][d]=i[d];else o[a]=i;break;case"message":let s=l.T();if(l.repeat)for(let d=0;d<i.length;d++)o[a][d]=s.create(i[d]);else o[a]===void 0?o[a]=s.create(i):s.mergePartial(o[a],i);break;case"map":switch(l.V.kind){case"scalar":case"enum":Object.assign(o[a],i);break;case"message":let d=l.V.T();for(let f of Object.keys(i))o[a][f]=d.create(i[f]);break}break}}}var Vt=Object.getOwnPropertyDescriptors(Object.getPrototypeOf({})),ln=Vt[de]={},y=class{constructor(e,t,i){this.defaultCheckDepth=16,this.typeName=e,this.fields=t.map(Dt),this.options=i??{},ln.value=this,this.messagePrototype=Object.create(null,Vt),this.refBinReader=new ue(this),this.refBinWriter=new ce(this)}create(e){let t=vt(this);return e!==void 0&&R(this,t,e),t}fromBinary(e,t){let i=Et(t);return this.internalBinaryRead(i.readerFactory(e),e.byteLength,i)}toBinary(e,t){let i=At(t);return this.internalBinaryWrite(e,i.writerFactory(),i).finish()}internalBinaryWrite(e,t,i){return this.refBinWriter.write(e,t,i),t}internalBinaryRead(e,t,i,r){let o=r??this.create();return this.refBinReader.read(e,o,i,t),o}};var Ct=(t=>(t[t.TAB_NONE=0]="TAB_NONE",t[t.TAB_INTRODUCTION=1]="TAB_INTRODUCTION",t))(Ct||{}),Xe=(s=>(s[s.UNKNOWN=0]="UNKNOWN",s[s.UGC_HEADLINE=3]="UGC_HEADLINE",s[s.ACTIVITY=18]="ACTIVITY",s[s.RELATED_RECOMMEND=28]="RELATED_RECOMMEND",s[s.PAY_BAR=29]="PAY_BAR",s[s.SPECIALTAG=37]="SPECIALTAG",s[s.MERCHANDISE=55]="MERCHANDISE",s[s.VIDEO_MENTIONS=63]="VIDEO_MENTIONS",s))(Xe||{}),Je=(a=>(a[a.CARD_TYPE_UNKNOWN=0]="CARD_TYPE_UNKNOWN",a[a.AV=1]="AV",a[a.GAME=4]="GAME",a[a.CM_TYPE=5]="CM_TYPE",a[a.LIVE=6]="LIVE",a[a.AI_RECOMMEND=7]="AI_RECOMMEND",a[a.COURSE=11]="COURSE",a))(Je||{}),De=class extends y{constructor(){super("bilibili.app.viewunite.v1.ViewReply",[{no:3,name:"req_user",kind:"message",T:()=>ke},{no:5,name:"tab",kind:"message",T:()=>Ie},{no:7,name:"cm",kind:"scalar",opt:!0,T:12}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return e!==void 0&&R(this,t,e),t}internalBinaryRead(e,t,i,r){let o=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,s]=e.tag();switch(a){case 3:o.reqUser=ke.internalBinaryRead(e,e.uint32(),i,o.reqUser);break;case 5:o.tab=Ie.internalBinaryRead(e,e.uint32(),i,o.tab);break;case 7:o.cm=e.bytes();break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${s}) for ${this.typeName}`);let f=e.skip(s);d!==!1&&(d===!0?p.onRead:d)(this.typeName,o,a,s,f)}}return o}internalBinaryWrite(e,t,i){e.reqUser&&ke.internalBinaryWrite(e.reqUser,t.tag(3,u.LengthDelimited).fork(),i).join(),e.tab&&Ie.internalBinaryWrite(e.tab,t.tag(5,u.LengthDelimited).fork(),i).join(),e.cm!==void 0&&t.tag(7,u.LengthDelimited).bytes(e.cm);let r=i.writeUnknownFields;return r!==!1&&(r==!0?p.onWrite:r)(this.typeName,e,t),t}},Ye=new De,ve=class extends y{constructor(){super("bilibili.app.viewunite.v1.ReqUser",[{no:7,name:"elec_plus_btn",kind:"scalar",opt:!0,T:12}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return e!==void 0&&R(this,t,e),t}internalBinaryRead(e,t,i,r){let o=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,s]=e.tag();switch(a){case 7:o.elecPlusBtn=e.bytes();break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${s}) for ${this.typeName}`);let f=e.skip(s);d!==!1&&(d===!0?p.onRead:d)(this.typeName,o,a,s,f)}}return o}internalBinaryWrite(e,t,i){e.elecPlusBtn!==void 0&&t.tag(7,u.LengthDelimited).bytes(e.elecPlusBtn);let r=i.writeUnknownFields;return r!==!1&&(r==!0?p.onWrite:r)(this.typeName,e,t),t}},ke=new ve,Ve=class extends y{constructor(){super("bilibili.app.viewunite.v1.Tab",[{no:1,name:"tab_module",kind:"message",repeat:2,T:()=>xe}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return t.tabModule=[],e!==void 0&&R(this,t,e),t}internalBinaryRead(e,t,i,r){let o=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,s]=e.tag();switch(a){case 1:o.tabModule.push(xe.internalBinaryRead(e,e.uint32(),i));break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${s}) for ${this.typeName}`);let f=e.skip(s);d!==!1&&(d===!0?p.onRead:d)(this.typeName,o,a,s,f)}}return o}internalBinaryWrite(e,t,i){for(let o=0;o<e.tabModule.length;o++)xe.internalBinaryWrite(e.tabModule[o],t.tag(1,u.LengthDelimited).fork(),i).join();let r=i.writeUnknownFields;return r!==!1&&(r==!0?p.onWrite:r)(this.typeName,e,t),t}},Ie=new Ve,Ce=class extends y{constructor(){super("bilibili.app.viewunite.v1.TabModule",[{no:1,name:"tab_type",kind:"enum",T:()=>["bilibili.app.viewunite.v1.TabType",Ct]},{no:2,name:"introduction",kind:"message",oneof:"tab",T:()=>Te}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return t.tabType=0,t.tab={oneofKind:void 0},e!==void 0&&R(this,t,e),t}internalBinaryRead(e,t,i,r){let o=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,s]=e.tag();switch(a){case 1:o.tabType=e.int32();break;case 2:o.tab={oneofKind:"introduction",introduction:Te.internalBinaryRead(e,e.uint32(),i,o.tab.introduction)};break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${s}) for ${this.typeName}`);let f=e.skip(s);d!==!1&&(d===!0?p.onRead:d)(this.typeName,o,a,s,f)}}return o}internalBinaryWrite(e,t,i){e.tabType!==0&&t.tag(1,u.Varint).int32(e.tabType),e.tab.oneofKind==="introduction"&&Te.internalBinaryWrite(e.tab.introduction,t.tag(2,u.LengthDelimited).fork(),i).join();let r=i.writeUnknownFields;return r!==!1&&(r==!0?p.onWrite:r)(this.typeName,e,t),t}},xe=new Ce,Fe=class extends y{constructor(){super("bilibili.app.viewunite.v1.IntroductionTab",[{no:2,name:"modules",kind:"message",repeat:2,T:()=>Ne}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return t.modules=[],e!==void 0&&R(this,t,e),t}internalBinaryRead(e,t,i,r){let o=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,s]=e.tag();switch(a){case 2:o.modules.push(Ne.internalBinaryRead(e,e.uint32(),i));break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${s}) for ${this.typeName}`);let f=e.skip(s);d!==!1&&(d===!0?p.onRead:d)(this.typeName,o,a,s,f)}}return o}internalBinaryWrite(e,t,i){for(let o=0;o<e.modules.length;o++)Ne.internalBinaryWrite(e.modules[o],t.tag(2,u.LengthDelimited).fork(),i).join();let r=i.writeUnknownFields;return r!==!1&&(r==!0?p.onWrite:r)(this.typeName,e,t),t}},Te=new Fe,Se=class extends y{constructor(){super("bilibili.app.viewunite.v1.Module",[{no:1,name:"type",kind:"enum",T:()=>["bilibili.app.viewunite.v1.ModuleType",Xe]},{no:5,name:"head_line",kind:"message",oneof:"data",T:()=>Oe},{no:22,name:"relates",kind:"message",oneof:"data",T:()=>Pe}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return t.type=0,t.data={oneofKind:void 0},e!==void 0&&R(this,t,e),t}internalBinaryRead(e,t,i,r){let o=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,s]=e.tag();switch(a){case 1:o.type=e.int32();break;case 5:o.data={oneofKind:"headLine",headLine:Oe.internalBinaryRead(e,e.uint32(),i,o.data.headLine)};break;case 22:o.data={oneofKind:"relates",relates:Pe.internalBinaryRead(e,e.uint32(),i,o.data.relates)};break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${s}) for ${this.typeName}`);let f=e.skip(s);d!==!1&&(d===!0?p.onRead:d)(this.typeName,o,a,s,f)}}return o}internalBinaryWrite(e,t,i){e.type!==0&&t.tag(1,u.Varint).int32(e.type),e.data.oneofKind==="headLine"&&Oe.internalBinaryWrite(e.data.headLine,t.tag(5,u.LengthDelimited).fork(),i).join(),e.data.oneofKind==="relates"&&Pe.internalBinaryWrite(e.data.relates,t.tag(22,u.LengthDelimited).fork(),i).join();let r=i.writeUnknownFields;return r!==!1&&(r==!0?p.onWrite:r)(this.typeName,e,t),t}},Ne=new Se,Le=class extends y{constructor(){super("bilibili.app.viewunite.v1.Headline",[{no:1,name:"label",kind:"scalar",opt:!0,T:12}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return e!==void 0&&R(this,t,e),t}internalBinaryRead(e,t,i,r){let o=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,s]=e.tag();switch(a){case 1:o.label=e.bytes();break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${s}) for ${this.typeName}`);let f=e.skip(s);d!==!1&&(d===!0?p.onRead:d)(this.typeName,o,a,s,f)}}return o}internalBinaryWrite(e,t,i){e.label!==void 0&&t.tag(1,u.LengthDelimited).bytes(e.label);let r=i.writeUnknownFields;return r!==!1&&(r==!0?p.onWrite:r)(this.typeName,e,t),t}},Oe=new Le,We=class extends y{constructor(){super("bilibili.app.viewunite.v1.Relates",[{no:1,name:"cards",kind:"message",repeat:2,T:()=>Ee}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return t.cards=[],e!==void 0&&R(this,t,e),t}internalBinaryRead(e,t,i,r){let o=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,s]=e.tag();switch(a){case 1:o.cards.push(Ee.internalBinaryRead(e,e.uint32(),i));break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${s}) for ${this.typeName}`);let f=e.skip(s);d!==!1&&(d===!0?p.onRead:d)(this.typeName,o,a,s,f)}}return o}internalBinaryWrite(e,t,i){for(let o=0;o<e.cards.length;o++)Ee.internalBinaryWrite(e.cards[o],t.tag(1,u.LengthDelimited).fork(),i).join();let r=i.writeUnknownFields;return r!==!1&&(r==!0?p.onWrite:r)(this.typeName,e,t),t}},Pe=new We,_e=class extends y{constructor(){super("bilibili.app.viewunite.v1.RelateCard",[{no:1,name:"relate_card_type",kind:"enum",T:()=>["bilibili.app.viewunite.v1.RelateCardType",Je]},{no:11,name:"cm_stock",kind:"scalar",T:12},{no:12,name:"basic_info",kind:"message",T:()=>Me}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return t.relateCardType=0,t.cmStock=new Uint8Array(0),e!==void 0&&R(this,t,e),t}internalBinaryRead(e,t,i,r){let o=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,s]=e.tag();switch(a){case 1:o.relateCardType=e.int32();break;case 11:o.cmStock=e.bytes();break;case 12:o.basicInfo=Me.internalBinaryRead(e,e.uint32(),i,o.basicInfo);break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${s}) for ${this.typeName}`);let f=e.skip(s);d!==!1&&(d===!0?p.onRead:d)(this.typeName,o,a,s,f)}}return o}internalBinaryWrite(e,t,i){e.relateCardType!==0&&t.tag(1,u.Varint).int32(e.relateCardType),e.cmStock.length&&t.tag(11,u.LengthDelimited).bytes(e.cmStock),e.basicInfo&&Me.internalBinaryWrite(e.basicInfo,t.tag(12,u.LengthDelimited).fork(),i).join();let r=i.writeUnknownFields;return r!==!1&&(r==!0?p.onWrite:r)(this.typeName,e,t),t}},Ee=new _e,je=class extends y{constructor(){super("bilibili.app.viewunite.v1.CardBasicInfo",[{no:4,name:"uri",kind:"scalar",T:9},{no:6,name:"unique_id",kind:"scalar",T:9}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return t.uri="",t.uniqueId="",e!==void 0&&R(this,t,e),t}internalBinaryRead(e,t,i,r){let o=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,s]=e.tag();switch(a){case 4:o.uri=e.string();break;case 6:o.uniqueId=e.string();break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${s}) for ${this.typeName}`);let f=e.skip(s);d!==!1&&(d===!0?p.onRead:d)(this.typeName,o,a,s,f)}}return o}internalBinaryWrite(e,t,i){e.uri!==""&&t.tag(4,u.LengthDelimited).string(e.uri),e.uniqueId!==""&&t.tag(6,u.LengthDelimited).string(e.uniqueId);let r=i.writeUnknownFields;return r!==!1&&(r==!0?p.onWrite:r)(this.typeName,e,t),t}},Me=new je;var qe=class extends y{constructor(){super("bilibili.app.viewunite.v1.ViewProgressReq",[{no:1,name:"aid",kind:"scalar",T:3,L:0},{no:2,name:"cid",kind:"scalar",T:3,L:0}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return t.aid=0n,t.cid=0n,e!==void 0&&R(this,t,e),t}internalBinaryRead(e,t,i,r){let o=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,s]=e.tag();switch(a){case 1:o.aid=e.int64().toBigInt();break;case 2:o.cid=e.int64().toBigInt();break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${s}) for ${this.typeName}`);let f=e.skip(s);d!==!1&&(d===!0?p.onRead:d)(this.typeName,o,a,s,f)}}return o}internalBinaryWrite(e,t,i){e.aid!==0n&&t.tag(1,u.Varint).int64(e.aid),e.cid!==0n&&t.tag(2,u.Varint).int64(e.cid);let r=i.writeUnknownFields;return r!==!1&&(r==!0?p.onWrite:r)(this.typeName,e,t),t}},Ft=new qe,$e=class extends y{constructor(){super("bilibili.app.viewunite.v1.ViewProgressReply",[{no:1,name:"video_guide",kind:"message",T:()=>Ue},{no:2,name:"chronos",kind:"message",T:()=>H},{no:4,name:"dm",kind:"scalar",opt:!0,T:12}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return e!==void 0&&R(this,t,e),t}internalBinaryRead(e,t,i,r){let o=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,s]=e.tag();switch(a){case 1:o.videoGuide=Ue.internalBinaryRead(e,e.uint32(),i,o.videoGuide);break;case 2:o.chronos=H.internalBinaryRead(e,e.uint32(),i,o.chronos);break;case 4:o.dm=e.bytes();break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${s}) for ${this.typeName}`);let f=e.skip(s);d!==!1&&(d===!0?p.onRead:d)(this.typeName,o,a,s,f)}}return o}internalBinaryWrite(e,t,i){e.videoGuide&&Ue.internalBinaryWrite(e.videoGuide,t.tag(1,u.LengthDelimited).fork(),i).join(),e.chronos&&H.internalBinaryWrite(e.chronos,t.tag(2,u.LengthDelimited).fork(),i).join(),e.dm!==void 0&&t.tag(4,u.LengthDelimited).bytes(e.dm);let r=i.writeUnknownFields;return r!==!1&&(r==!0?p.onWrite:r)(this.typeName,e,t),t}},Ze=new $e,Ge=class extends y{constructor(){super("bilibili.app.viewunite.v1.VideoGuide",[{no:2,name:"video_point",kind:"message",T:()=>Ae}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return e!==void 0&&R(this,t,e),t}internalBinaryRead(e,t,i,r){let o=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,s]=e.tag();switch(a){case 2:o.videoPoint=Ae.internalBinaryRead(e,e.uint32(),i,o.videoPoint);break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${s}) for ${this.typeName}`);let f=e.skip(s);d!==!1&&(d===!0?p.onRead:d)(this.typeName,o,a,s,f)}}return o}internalBinaryWrite(e,t,i){e.videoPoint&&Ae.internalBinaryWrite(e.videoPoint,t.tag(2,u.LengthDelimited).fork(),i).join();let r=i.writeUnknownFields;return r!==!1&&(r==!0?p.onWrite:r)(this.typeName,e,t),t}},Ue=new Ge,He=class extends y{constructor(){super("bilibili.app.viewunite.v1.VideoViewPoint",[{no:1,name:"points",kind:"message",repeat:2,T:()=>G},{no:3,name:"point_permanent",kind:"scalar",T:8}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return t.points=[],t.pointPermanent=!1,e!==void 0&&R(this,t,e),t}internalBinaryRead(e,t,i,r){let o=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,s]=e.tag();switch(a){case 1:o.points.push(G.internalBinaryRead(e,e.uint32(),i));break;case 3:o.pointPermanent=e.bool();break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${s}) for ${this.typeName}`);let f=e.skip(s);d!==!1&&(d===!0?p.onRead:d)(this.typeName,o,a,s,f)}}return o}internalBinaryWrite(e,t,i){for(let o=0;o<e.points.length;o++)G.internalBinaryWrite(e.points[o],t.tag(1,u.LengthDelimited).fork(),i).join();e.pointPermanent!==!1&&t.tag(3,u.Varint).bool(e.pointPermanent);let r=i.writeUnknownFields;return r!==!1&&(r==!0?p.onWrite:r)(this.typeName,e,t),t}},Ae=new He,Ke=class extends y{constructor(){super("bilibili.app.viewunite.v1.VideoPoint",[{no:1,name:"type",kind:"scalar",T:5},{no:2,name:"from",kind:"scalar",T:3,L:0},{no:3,name:"to",kind:"scalar",T:3,L:0},{no:4,name:"content",kind:"scalar",T:9},{no:5,name:"cover",kind:"scalar",T:9}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return t.type=0,t.from=0n,t.to=0n,t.content="",t.cover="",e!==void 0&&R(this,t,e),t}internalBinaryRead(e,t,i,r){let o=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,s]=e.tag();switch(a){case 1:o.type=e.int32();break;case 2:o.from=e.int64().toBigInt();break;case 3:o.to=e.int64().toBigInt();break;case 4:o.content=e.string();break;case 5:o.cover=e.string();break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${s}) for ${this.typeName}`);let f=e.skip(s);d!==!1&&(d===!0?p.onRead:d)(this.typeName,o,a,s,f)}}return o}internalBinaryWrite(e,t,i){e.type!==0&&t.tag(1,u.Varint).int32(e.type),e.from!==0n&&t.tag(2,u.Varint).int64(e.from),e.to!==0n&&t.tag(3,u.Varint).int64(e.to),e.content!==""&&t.tag(4,u.LengthDelimited).string(e.content),e.cover!==""&&t.tag(5,u.LengthDelimited).string(e.cover);let r=i.writeUnknownFields;return r!==!1&&(r==!0?p.onWrite:r)(this.typeName,e,t),t}},G=new Ke,ze=class extends y{constructor(){super("bilibili.app.viewunite.v1.Chronos",[{no:1,name:"md5",kind:"scalar",T:9},{no:2,name:"file",kind:"scalar",T:9},{no:3,name:"sign",kind:"scalar",opt:!0,T:9}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return t.md5="",t.file="",e!==void 0&&R(this,t,e),t}internalBinaryRead(e,t,i,r){let o=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,s]=e.tag();switch(a){case 1:o.md5=e.string();break;case 2:o.file=e.string();break;case 3:o.sign=e.string();break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${s}) for ${this.typeName}`);let f=e.skip(s);d!==!1&&(d===!0?p.onRead:d)(this.typeName,o,a,s,f)}}return o}internalBinaryWrite(e,t,i){e.md5!==""&&t.tag(1,u.LengthDelimited).string(e.md5),e.file!==""&&t.tag(2,u.LengthDelimited).string(e.file),e.sign!==void 0&&t.tag(3,u.LengthDelimited).string(e.sign);let r=i.writeUnknownFields;return r!==!1&&(r==!0?p.onWrite:r)(this.typeName,e,t),t}},H=new ze;var Qe=class extends y{constructor(){super("bilibili.app.view.v1.ViewProgressReply",[{no:1,name:"video_guide",kind:"scalar",opt:!0,T:12},{no:2,name:"chronos",kind:"message",T:()=>H},{no:4,name:"points",kind:"message",repeat:2,T:()=>G},{no:6,name:"point_permanent",kind:"scalar",T:8}])}},et=new Qe;var rt=(t=>(t[t.NONE_TYPE=0]="NONE_TYPE",t[t.VIP_GRADUAL_COLOR=60001]="VIP_GRADUAL_COLOR",t))(rt||{});var tt=class extends y{constructor(){super("bilibili.community.service.dm.v1.DmSegMobileReq",[{no:1,name:"pid",kind:"scalar",T:3,L:0},{no:2,name:"oid",kind:"scalar",T:3,L:0},{no:3,name:"type",kind:"scalar",T:5},{no:4,name:"segment_index",kind:"scalar",T:3,L:0},{no:6,name:"ps",kind:"scalar",T:3,L:0},{no:7,name:"pe",kind:"scalar",T:3,L:0}])}},St=new tt,nt=class extends y{constructor(){super("bilibili.community.service.dm.v1.DmSegMobileReply",[{no:1,name:"elems",kind:"message",repeat:2,T:()=>dn}])}},ot=new nt,it=class extends y{constructor(){super("bilibili.community.service.dm.v1.DanmakuElem",[{no:1,name:"id",kind:"scalar",T:3,L:0},{no:2,name:"progress",kind:"scalar",T:5},{no:3,name:"mode",kind:"scalar",T:5},{no:4,name:"fontsize",kind:"scalar",T:5},{no:5,name:"color",kind:"scalar",T:5},{no:6,name:"mid_hash",kind:"scalar",T:9},{no:7,name:"content",kind:"scalar",T:9},{no:8,name:"ctime",kind:"scalar",T:3,L:0},{no:9,name:"weight",kind:"scalar",T:5},{no:10,name:"action",kind:"scalar",T:9},{no:11,name:"pool",kind:"scalar",T:5},{no:12,name:"id_str",kind:"scalar",T:9},{no:13,name:"attr",kind:"scalar",T:5},{no:22,name:"animation",kind:"scalar",T:9},{no:23,name:"extra",kind:"scalar",T:9},{no:24,name:"colorful",kind:"enum",T:()=>["bilibili.community.service.dm.v1.DmColorfulType",rt]},{no:25,name:"type",kind:"scalar",T:5},{no:26,name:"oid",kind:"scalar",T:3,L:0},{no:27,name:"dm_from",kind:"scalar",T:5}])}},dn=new it;var ct=(s=>(s[s.UNKNOWN=0]="UNKNOWN",s[s.OGV_GRADE=1]="OGV_GRADE",s[s.UP_PROTECTION=2]="UP_PROTECTION",s[s.CM=3]="CM",s[s.UP_SELECTION=4]="UP_SELECTION",s[s.OPERATION=5]="OPERATION",s[s.VOTE=6]="VOTE",s[s.ESPORTS_GRADE=7]="ESPORTS_GRADE",s))(ct||{}),st=class extends y{constructor(){super("bilibili.main.community.reply.v1.MainListReply",[{no:11,name:"cm",kind:"scalar",opt:!0,T:12},{no:14,name:"top_replies",kind:"message",repeat:2,T:()=>un},{no:27,name:"mixed_cards",kind:"scalar",repeat:2,T:12},{no:28,name:"subject_top_cards",kind:"message",repeat:2,T:()=>pn}])}},ft=new st,at=class extends y{constructor(){super("bilibili.main.community.reply.v1.ReplyInfo",[{no:12,name:"content",kind:"message",T:()=>cn}])}},un=new at,lt=class extends y{constructor(){super("bilibili.main.community.reply.v1.Content",[{no:1,name:"message",kind:"scalar",T:9},{no:5,name:"urls",kind:"map",K:9,V:{kind:"message",T:()=>fn}}])}},cn=new lt,dt=class extends y{constructor(){super("bilibili.main.community.reply.v1.Url",[{no:1,name:"title",kind:"scalar",T:9},{no:5,name:"app_name",kind:"scalar",T:9},{no:6,name:"app_package_name",kind:"scalar",T:9}])}},fn=new dt,ut=class extends y{constructor(){super("bilibili.main.community.reply.v1.SubjectTopCard",[{no:1,name:"type",kind:"enum",T:()=>["bilibili.main.community.reply.v1.Type",ct]}])}},pn=new ut;function Lt(n,e,t){return n.fetch({method:"get",url:`https://${n.argument.bsbHost}/api/skipSegments?videoID=${e}&cid=${t||""}&category=sponsor`,headers:{"accept-encoding":"gzip, deflate, br",origin:"https://github.com/kokoryh/Sparkle/blob/master/release/surge/module/bilibili.sgmodule","x-ext-version":"1.0.0"},timeout:3,policy:n.argument.bsbPolicy})}function pt(n){let e=23442827791579n,t=1n<<51n,i=58n,r="FcwAPNKTMug3GV5Lj7EJnHpWsx4tb8haYeviqBz6rkCy12mUSDQX9RdoZf",o=["B","V","1","0","0","0","0","0","0","0","0","0"],l=o.length-1,a=(t|BigInt(n))^e;for(;a>0;)o[l]=r[Number(a%BigInt(i))],a=a/i,l-=1;return[o[3],o[9]]=[o[9],o[3]],[o[4],o[7]]=[o[7],o[4]],o.join("")}function _t(n,e){let t=JSON.parse(n);if(t.length===0)return{segments:[],videoDuration:0};let i=Math.floor(t[0].videoDuration)||0,r=t.filter(l=>l.actionType==="skip").map(l=>e?[Math.floor(l.segment[0]),Math.ceil(l.segment[1])]:l.segment);if(r.length<=1)return{segments:r,videoDuration:i};r.sort((l,a)=>l[0]-a[0]);let o=[r[0]];for(let l=1;l<r.length;l++){let a=r[l],s=o[o.length-1];a[0]<=s[1]?s[1]=Math.max(s[1],a[1]):o.push(a)}return{segments:o.filter(l=>l[1]-l[0]>=5),videoDuration:i}}function mt(n,e,t){let i=[];mn(n)||(n=[]);let r=0,o=0,l=0;for(;o<n.length||l<e.length;){if(l<e.length&&r>=e[l][0]){let[a,s]=e[l];if(r>=s){l++;continue}i.push({type:2,from:BigInt(Math.max(r,a)),to:BigInt(s),content:"\u5E7F\u544A",cover:""}),r=s,l++;continue}if(o<n.length){let a=n[o],s=Number(a.to);if(r>=s){o++;continue}if(l<e.length&&e[l][0]<s){let d=e[l][0];d>r&&(i.push({...a,from:BigInt(r),to:BigInt(d)}),r=d)}else i.push({...a,from:BigInt(r),to:BigInt(s)}),r=s,o++}else{let a=e[l][0];r<a&&(i.push({type:2,from:BigInt(r),to:BigInt(a),content:"\u6B63\u7247",cover:""}),r=a)}}return n.length===0&&r<t&&i.push({type:2,from:BigInt(r),to:BigInt(t),content:"\u6B63\u7247",cover:""}),i}function mn(n){if(n.length===0)return!0;if(n[0].from!==0n)return!1;for(let e=1;e<n.length;e++)if(n[e-1].to!==n[e].from)return!1;return!0}var Wt;function jt(n,e){return Wt??=hn(),Wt.optimizeMediaUri(n,e||"upos-sz-mirrorcos.bilivideo.com")}function hn(){let n=["upos-sz-mirrorcos.bilivideo.com","upos-sz-mirrorcosb.bilivideo.com","upos-sz-mirrorcoso1.bilivideo.com","upos-sz-mirrorali.bilivideo.com","upos-sz-mirroralib.bilivideo.com","upos-sz-mirroralio1.bilivideo.com"],e=["upos-sz-mirror14b.bilivideo.com"],t=[".mountaintoys.cn"],i=["mcdn","302ppio","bcache"],r=/^https?:\/\/(?:upos-\w+-(?!302)[^/]+|(?:upos|proxy)-tf-[^/]+)\.(?:bilivideo|akamaized)\.(?:com|net)\/upgcxcode/,o=/^https?:\/\/(?:(?:\d{1,3}\.){3}\d{1,3}|[^/]+\.mcdn\.bilivideo\.(?:cn|com|net))(?::\d{1,5})?\/v\d\/resource/,l=/^upos-\w+-mirror(?!cos|ali)/,a={MIRROR:1,PCDN:2,OS:3,MCDN:4,MCDN_IMMUTABLE:5,UNKNOWN:6};function s(m){let b=m.hostname,I=m.pathname,E=m.href;if(I.startsWith("/upgcxcode/")){let N=m.searchParams.get("os")||"";return e.includes(b)||i.includes(N)?"PCDN":r.test(E)?b.includes("mirror")?"MIRROR":"OS":"PCDN"}return o.test(E)?"MCDN":t.some(N=>b.endsWith(N))&&I.startsWith("/v1/resource/")?"MCDN_IMMUTABLE":(B.info(`[Bilibili] Unknown CDN type, url: ${m}`),"UNKNOWN")}function d(m,b){return m.protocol="http:",m.port="",m.host=b,m.href}function f(m){let b=new URL("http://proxy-tf-all-ws.bilivideo.com/");return b.searchParams.set("url",m.href),b.href}function w(m,b,I){return b==="PCDN"||b==="MIRROR"&&l.test(m.hostname)?d(m,I):b==="MCDN"?f(m):m.href}function h(m,b){let I="base_url"in m,E=I?[m.base_url,...m.backup_url]:[m.baseUrl,...m.backupUrl],N=[b],F,V,K=E.map(S=>{let M=new URL(S),U=s(M);return(U==="MIRROR"||U==="PCDN")&&(N.push(M.hostname),V=M),{url:w(M,U,b),type:U,priority:a[U]}}).sort((S,M)=>S.priority-M.priority),[T,...z]=K.map(({url:S,type:M})=>{if(M==="MCDN_IMMUTABLE"){F??=n.filter(Yt=>!N.includes(Yt));let U=F.pop();if(V&&U)return d(V,U)}return S});I?(m.base_url=T,m.backup_url=z):(m.baseUrl=T,m.backupUrl=z)}function D(m){let b=m.searchParams.get("player_preload");if(!b)return null;try{return JSON.parse(b)}catch{return null}}function pe(m,b){if(!m?.startsWith("bilibili:"))return m;let I=new URL(m),E=D(I);if(!E?.dash)return m;let{video:N,audio:F,dolby:V,solution:K}=E.dash;return Array.isArray(N)&&N.forEach(T=>h(T,b)),Array.isArray(F)&&F.forEach(T=>h(T,b)),Array.isArray(V?.audio)&&V.audio.forEach(T=>h(T,b)),K&&Object.values(K).forEach(T=>{Array.isArray(T?.video)&&T.video.forEach(z=>h(z,b))}),I.searchParams.set("player_preload",JSON.stringify(E)),I.href}return{optimizeMediaUri:pe,optimizeMediaResource:h}}var qt=(n,e)=>{let t=Ye.fromBinary(n.response.bodyBytes);return t.cm=void 0,t.reqUser&&(t.reqUser.elecPlusBtn=void 0),t.tab?.tabModule.forEach(i=>{i.tab.oneofKind==="introduction"&&(i.tab.introduction.modules=yn(i.tab.introduction.modules,n.argument.optimizeCdn,n.argument.cdnHost))}),n.response.bodyBytes=Ye.toBinary(t),e()};function yn(n,e,t){let i=[18,29,37,55,63];return n.filter(r=>i.includes(r.type)?!1:(r.type===3&&r.data.oneofKind==="headLine"?r.data.headLine.label=void 0:r.type===28&&r.data.oneofKind==="relates"&&(r.data.relates.cards=bn(r.data.relates.cards,e,t)),!0))}function bn(n,e,t){let i=[4,5,6,7,11];return n.filter(r=>i.includes(r.relateCardType)||r.cmStock.length||r.basicInfo?.uniqueId?!1:(e&&r.basicInfo&&(r.basicInfo.uri=jt(r.basicInfo.uri,t)),!0))}var ht=async(n,e)=>{if(n.state.isDanmakuAirborneEffective)return await fe(n,1),e();let t=n.request.bodyBytes,i=t[0]?L(t.subarray(5)):t.subarray(5),r=Ft.fromBinary(i),{aid:o,cid:l}=r,a=pt(o);return await Promise.all([fe(n,1),Xt(n,a,l)]),e()},$t=(n,e)=>{let t=Ze.fromBinary(n.response.bodyBytes);return t.dm=void 0,n.argument.bsb&&(n.state.isDanmakuAirborneEffective&&t.chronos&&Jt(t.chronos,n.state.biliVariant),n.state.segments&&n.state.videoDuration&&(t.videoGuide||(t.videoGuide={}),t.videoGuide.videoPoint||(t.videoGuide.videoPoint={points:[],pointPermanent:!0}),t.videoGuide.videoPoint.points=mt(t.videoGuide.videoPoint.points,n.state.segments,n.state.videoDuration),t.videoGuide.videoPoint.pointPermanent=!0)),n.response.bodyBytes=Ze.toBinary(t),e()};var Gt=(n,e)=>{let t=et.fromBinary(n.response.bodyBytes);return t.videoGuide=void 0,n.argument.bsb&&(n.state.isDanmakuAirborneEffective&&t.chronos&&Jt(t.chronos,n.state.biliVariant),n.state.segments&&n.state.videoDuration&&(t.points=mt(t.points,n.state.segments,n.state.videoDuration),t.pointPermanent=!0)),n.response.bodyBytes=et.toBinary(t),e()};var Ht=async(n,e)=>{n.state.isDanmakuAirborneEffective||Y();let t=n.request.bodyBytes,i=t[0]?L(t.subarray(5)):t.subarray(5),r=St.fromBinary(i);r.type!==1&&Y();let{pid:o,oid:l}=r,a=pt(o);if(await Promise.all([fe(n,1),Xt(n,a,l)]),n.state.segments)return e()},Kt=(n,e)=>{let t=ot.fromBinary(n.response.bodyBytes);return n.state.segments&&t.elems.push(...gn(n.state.segments)),n.response.bodyBytes=ot.toBinary(t),e()};function gn(n){return n.map((t,i)=>{let r=BigInt(i+1),o=Math.floor(t[0]*1e3)+2e3,l=Math.floor(t[1]*1e3);return{id:r,progress:o,mode:5,fontsize:50,color:16777215,midHash:"1948dd5d",content:"\u7A7A\u6307\u90E8\u5DF2\u5C31\u4F4D",ctime:1735660800n,weight:11,action:`airborne:${l}`,pool:0,idStr:String(r),attr:1310724,animation:"",extra:"",colorful:0,type:1,oid:212364987n,dmFrom:1}})}var zt=(n,e)=>{let t=ft.fromBinary(n.response.bodyBytes);t.cm=void 0,t.mixedCards.length=0;let i=[3,5];if(t.subjectTopCards=t.subjectTopCards.filter(r=>!i.includes(r.type)),n.argument.purifyComment){let r=/https:\/\/b23\.tv\/(?:cm|mall)/,o=/淘宝|某宝|天猫|京东|狗东|拼多多|饿了么|美团|转转|妙界|神气小鹿/;t.topReplies=t.topReplies.filter(l=>{let a=l.content?.urls||{},s=l.content?.message||"";return!Object.keys(a).some(d=>r.test(d))&&!r.test(s)&&!o.test(s)})}return n.response.bodyBytes=ft.toBinary(t),e()};var yt=async(n,e)=>(await fe(n),e());async function fe(n,e=2){let{method:t,url:i,headers:r,bodyBytes:o}=n.request,l=new URL(i),a=["grpc.biliapi.net","app.bilibili.com"],s=a.indexOf(l.hostname),d=Math.min(s+e,a.length);for(let f=s;f<d;f++){l.hostname=a[f];let w={method:t,url:l.toString(),headers:r,body:o,timeout:3};try{let h=await n.fetch(w);if(h.status===200&&h.bodyBytes){n.response.headers=h.headers,n.response.bodyBytes=h.bodyBytes,n.response.trailers=h.trailers;return}B.info("[Bilibili] Invalid response",{method:w.method,url:w.url,status:h.status,headers:h.headers,body:h.bodyBytes})}catch(h){B.info("[Bilibili]",h,{method:w.method,url:w.url})}}B.error("[Bilibili] All hosts failed",{method:n.method,url:n.request.url}),Y(1)}async function Xt(n,e,t){try{let{status:i,body:r}=await Lt(n,e,t);if(B.debug("[SponsorBlock]",{videoId:e,status:i,body:r}),i!==200||!r||r==="[]")return;let{segments:o,videoDuration:l}=_t(r,!n.state.isDanmakuAirborneEffective);o.length&&(n.state.segments=o,n.state.videoDuration=l)}catch(i){B.info("[SponsorBlock]",i)}}function Jt(n,e){let t={universal:"d13207cab74487d06c6383c92f80f355",hd2:"e5a968f1a5055bbe5c12e67b100a6dcb",inter:"8c3feda2e92bf60e8a7aeade1a231586",ff79681ff70ee124279e642e9bf03e07:"d13207cab74487d06c6383c92f80f355","45b564f5ba1fdd3746406937059addd8":"e5a968f1a5055bbe5c12e67b100a6dcb","325e7073ffc6fb5263682fecdcd1058f":"932002070dc1b51241198a074d2279fc","3a14beddd23328eaddfe9f0eb048d713":"8c3feda2e92bf60e8a7aeade1a231586"},i=t[n.md5];i||(i=t[e]||t.universal,B.debug(`MD5 mismatch detected. Received: ${n.md5}; File: ${n.file}.`,"Please update the app or script to the latest version.","If you are already using the latest version, please contact the author for adjustments.")),n.md5=i,n.file=`https://raw.githubusercontent.com/kokoryh/chronos/refs/heads/master/${i}.zip`,n.sign=void 0}var A=new te({matchPath:It});A.post("viewunite.v1.View/ViewProgress",ee,ht,C,$t);A.post("view.v1.View/ViewProgress",ee,ht,C,Gt);A.post("v1.DM/DmSegMobile",ee,Ht,C,Kt);A.post("viewunite.v1.View/View",yt,C,qt);A.post("v1.Reply/MainList",yt,C,zt);var bt=new Q;bt.use(Rt).use(kt).use(A.routes()).use(A.notFound());bt.run();

```
</details>
- 处理 res/parsed/kokoryh/js/bilibili.protobuf.request.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,5 +1,5 @@
-// Built at: 2026/12/10 22:43:08
-var G = n => async (e, t) => {
+// Built at: 2026/12/25 20:07:29
+var X = n => async (e, t) => {
   let i = r => async () => {
     let o = r === n.length ? t : n[r];
     if (o) return await o(e, i(r + 1))
@@ -7,29 +7,29 @@
   return i(0)()
 };
 
-function de(n) {
+function me(n) {
   return n instanceof Uint8Array
 }
 
-function pt(n) {
+function gt(n) {
   return typeof n != "object" || n === null ? String(n) : n instanceof Error ?
     `${n.toString()} ${JSON.stringify({stack:n.stack})}` : Array.isArray(n) ?
     JSON.stringify(n) : typeof n.toString == "function" && n.toString !== Object
     .prototype.toString ? n.toString() : JSON.stringify(n)
 }
 
-function F(n) {
+function L(n) {
   return $utils.ungzip(n)
 }
-var mt = (o => (o[o.DEBUG = 1] = "DEBUG", o[o.INFO = 2] = "INFO", o[o.WARN =
-    3] = "WARN", o[o.ERROR = 4] = "ERROR", o[o.OFF = 5] = "OFF", o))(mt || {}),
+var wt = (o => (o[o.DEBUG = 1] = "DEBUG", o[o.INFO = 2] = "INFO", o[o.WARN =
+    3] = "WARN", o[o.ERROR = 4] = "ERROR", o[o.OFF = 5] = "OFF", o))(wt || {}),
   B = class {
     static level = 4;
     static setLevel(e) {
-      this.level = Number(e) || mt[e.toUpperCase()] || 4
+      this.level = Number(e) || wt[e.toUpperCase()] || 4
     }
     static log(...e) {
-      console.log(e.map(t => pt(t)).join(" "))
+      console.log(e.map(t => gt(t)).join(" "))
     }
     static debug(...e) {
       this.level > 1 || this.log("[DEBUG]", ...e)
@@ -44,7 +44,7 @@
       this.level > 4 || this.log("[ERROR]", ...e)
     }
   };
-var S = class extends Error {
+var W = class extends Error {
     constructor(t, i = `Process exited with code ${t}`) {
       super(i);
       this.code = t
@@ -55,18 +55,18 @@
       return `[${this.name}] ${this.message}`
     }
   },
-  H = class extends Error {
+  J = class extends Error {
     name = "Abort"
   };
 
-function K(n = 0) {
-  throw new S(n)
+function Y(n = 0) {
+  throw new W(n)
 }
-var L = class {
+var _ = class {
     static createInstance() {
-      if (typeof $loon < "u") return new ue;
+      if (typeof $loon < "u") return new he;
       if (typeof $task < "u") throw new Error("QuantumultX is not supported");
-      return new z
+      return new Z
     }
     request;
     response;
@@ -98,11 +98,11 @@
       $done({})
     }
     onerror(e) {
-      if (e instanceof H) {
+      if (e instanceof J) {
         this.state.type = "abort";
         return
       }
-      if (this.state.type = "exit", e instanceof S) {
+      if (this.state.type = "exit", e instanceof W) {
         e.code !== 0 && B.error(e.toString());
         return
       }
@@ -132,7 +132,7 @@
       })
     }
   },
-  z = class extends L {
+  Z = class extends _ {
     createRequest(e) {
       return Object.create(e, {
         bodyBytes: {
@@ -181,7 +181,7 @@
         $httpClient[t.toLowerCase()]({
           ...o,
           body: i,
-          "binary-mode": de(i),
+          "binary-mode": me(i),
           timeout: r
         }, (s, d, f) => {
           if (s) return a(s);
@@ -220,7 +220,7 @@
       })
     }
   },
-  ue = class extends z {
+  he = class extends Z {
     createResponse(e) {
       return Object.create(e, {
         bodyBytes: {
@@ -266,34 +266,34 @@
       $done()
     }
   };
-var X = class {
+var Q = class {
   middleware = [];
   use(e) {
     return this.middleware.push(e), this
   }
   run() {
-    let e = L.createInstance();
-    G(this.middleware)(e).catch(t => e.onerror(t)).finally(() => e.end())
+    let e = _.createInstance();
+    X(this.middleware)(e).catch(t => e.onerror(t)).finally(() => e.end())
   }
 };
-var ht = (n, e) => e().then(() => {
+var Rt = (n, e) => e().then(() => {
   n.state.type = "fakeResponse"
 });
-var v = async (n, e) => {
+var C = async (n, e) => {
   let t = n.response.bodyBytes;
-  n.response.bodyBytes = t[0] ? F(t.subarray(5)) : t.subarray(5), await e(),
+  n.response.bodyBytes = t[0] ? L(t.subarray(5)) : t.subarray(5), await e(),
     t = n.response.bodyBytes;
   let i = t.length,
     r = new Uint8Array(5 + i);
   r[0] = 0, r[1] = i >>> 24, r[2] = i >>> 16 & 255, r[3] = i >>> 8 & 255, r[
     4] = i & 255, r.set(t, 5), n.response.bodyBytes = r
 };
-var yt = (n, e) => (t, i) => (t.setupArgument(n), e?.switchKeys && e.switchKeys
+var Bt = (n, e) => (t, i) => (t.setupArgument(n), e?.switchKeys && e.switchKeys
   .forEach(r => {
     t.argument[r] = !!(t.argument[r] && t.argument[r] !== "#")
   }), B.setLevel(String(t.argument.logLevel)), B.debug("[Argument]", t
     .argument), i());
-var bt = yt({
+var kt = Bt({
     displayUpList: "show",
     purifyComment: !0,
     bsb: !0,
@@ -304,7 +304,7 @@
   }, {
     switchKeys: ["bsb", "optimizeCdn"]
   }),
-  J = (n, e) => {
+  ee = (n, e) => {
     n.state.biliVariant = "universal", n.state.biliVersion = 0, n.state
       .isDanmakuAirborneEffective = !1;
     let i = (n.request.headers["user-agent"] || "").match(
@@ -313,7 +313,7 @@
         .biliVersion = Number(i.groups.version)), n.state.biliVersion < 917e5 &&
       (n.state.isDanmakuAirborneEffective = !0), e()
   };
-var W = class {
+var j = class {
   path;
   methods;
   stack;
@@ -321,13 +321,13 @@
     this.path = e, this.methods = t, this.stack = i
   }
 };
-var Xt = (n, e) => e.path === n.path,
-  gt = (n, e) => e.request.url.endsWith(n.path);
-var Y = class {
+var en = (n, e) => e.path === n.path,
+  It = (n, e) => e.request.url.endsWith(n.path);
+var te = class {
   stack = [];
   matchPath;
   constructor(e = {}) {
-    this.matchPath = e.matchPath || Xt
+    this.matchPath = e.matchPath || en
   }
   use(...e) {
     return this.register("", [], e)
@@ -344,7 +344,7 @@
       if (!i.route) return t();
       e.state.route = !0;
       let r = i.pathAndMethod.flatMap(o => o.stack);
-      return G(r)(e, t)
+      return X(r)(e, t)
     }
   }
   notFound() {
@@ -366,8 +366,8 @@
   }
   register(e, t, i) {
     if (Array.isArray(e))
-      for (let r of e) this.stack.push(new W(r, t, i));
-    else this.stack.push(new W(e, t, i));
+      for (let r of e) this.stack.push(new j(r, t, i));
+    else this.stack.push(new j(e, t, i));
     return this
   }
 };
@@ -403,7 +403,7 @@
     .EndGroup = 4] = "EndGroup", n[n.Bit32 = 5] = "Bit32"
 })(u || (u = {}));
 
-function wt() {
+function xt() {
   let n = 0,
     e = 0;
   for (let i = 0; i < 28; i += 7) {
@@ -420,7 +420,7 @@
   throw new Error("invalid varint")
 }
 
-function Q(n, e, t) {
+function ie(n, e, t) {
   for (let o = 0; o < 28; o = o + 7) {
     let l = n >>> o,
       a = !(!(l >>> 7) && e == 0),
@@ -439,9 +439,9 @@
     t.push(e >>> 31 & 1)
   }
 }
-var Z = 65536 * 65536;
+var ne = 65536 * 65536;
 
-function ce(n) {
+function ye(n) {
   let e = n[0] == "-";
   e && (n = n.slice(1));
   let t = 1e6,
@@ -450,13 +450,13 @@
 
   function o(l, a) {
     let s = Number(n.slice(l, a));
-    r *= t, i = i * t + s, i >= Z && (r = r + (i / Z | 0), i = i % Z)
+    r *= t, i = i * t + s, i >= ne && (r = r + (i / ne | 0), i = i % ne)
   }
   return o(-24, -18), o(-18, -12), o(-12, -6), o(-6), [e, i, r]
 }
 
-function ee(n, e) {
-  if (e >>> 0 <= 2097151) return "" + (Z * e + (n >>> 0));
+function re(n, e) {
+  if (e >>> 0 <= 2097151) return "" + (ne * e + (n >>> 0));
   let t = n & 16777215,
     i = (n >>> 24 | e << 8) >>> 0 & 16777215,
     r = e >> 16 & 65535,
@@ -467,14 +467,14 @@
   o >= s && (l += Math.floor(o / s), o %= s), l >= s && (a += Math.floor(l / s),
     l %= s);
 
-  function d(f, b) {
-    let y = f ? String(f) : "";
-    return b ? "0000000".slice(y.length) + y : y
+  function d(f, w) {
+    let h = f ? String(f) : "";
+    return w ? "0000000".slice(h.length) + h : h
   }
   return d(a, 0) + d(l, a) + d(o, 1)
 }
 
-function fe(n, e) {
+function be(n, e) {
   if (n >= 0) {
     for (; n > 127;) e.push(n & 127 | 128), n = n >>> 7;
     e.push(n)
@@ -484,7 +484,7 @@
   }
 }
 
-function Rt() {
+function Tt() {
   let n = this.buf[this.pos++],
     e = n & 127;
   if ((n & 128) == 0) return this.assertBounds(), e;
@@ -502,7 +502,7 @@
 }
 var g;
 
-function Jt() {
+function tn() {
   let n = new DataView(new ArrayBuffer(8));
   g = globalThis.BigInt !== void 0 && typeof n.getBigInt64 == "function" &&
     typeof n.getBigUint64 == "function" && typeof n.setBigInt64 == "function" &&
@@ -515,17 +515,17 @@
       V: n
     } : void 0
 }
-Jt();
+tn();
 
-function Bt(n) {
+function Nt(n) {
   if (!n) throw new Error(
     "BigInt unavailable, see https://github.com/timostamm/protobuf-ts/blob/v1.0.8/MANUAL.md#bigint-support"
     )
 }
-var kt = /^-?[0-9]+$/,
-  ne = 4294967296,
-  te = 2147483648,
-  ie = class {
+var Ot = /^-?[0-9]+$/,
+  se = 4294967296,
+  oe = 2147483648,
+  ae = class {
     constructor(e, t) {
       this.lo = e | 0, this.hi = t | 0
     }
@@ -533,13 +533,13 @@
       return this.lo == 0 && this.hi == 0
     }
     toNumber() {
-      let e = this.hi * ne + (this.lo >>> 0);
+      let e = this.hi * se + (this.lo >>> 0);
       if (!Number.isSafeInteger(e)) throw new Error(
         "cannot convert to safe number");
       return e
     }
   },
-  x = class n extends ie {
+  x = class n extends ae {
     static from(e) {
       if (g) switch (typeof e) {
         case "string":
@@ -558,9 +558,9 @@
       } else switch (typeof e) {
         case "string":
           if (e == "0") return this.ZERO;
-          if (e = e.trim(), !kt.test(e)) throw new Error(
+          if (e = e.trim(), !Ot.test(e)) throw new Error(
             "string is no integer");
-          let [t, i, r] = ce(e);
+          let [t, i, r] = ye(e);
           if (t) throw new Error("signed value for ulong");
           return new n(i, r);
         case "number":
@@ -568,20 +568,20 @@
           if (!Number.isSafeInteger(e)) throw new Error(
             "number is no integer");
           if (e < 0) throw new Error("signed value for ulong");
-          return new n(e, e / ne)
+          return new n(e, e / se)
       }
       throw new Error("unknown value " + typeof e)
     }
     toString() {
-      return g ? this.toBigInt().toString() : ee(this.lo, this.hi)
+      return g ? this.toBigInt().toString() : re(this.lo, this.hi)
     }
     toBigInt() {
-      return Bt(g), g.V.setInt32(0, this.lo, !0), g.V.setInt32(4, this.hi, !
+      return Nt(g), g.V.setInt32(0, this.lo, !0), g.V.setInt32(4, this.hi, !
         0), g.V.getBigUint64(0, !0)
     }
   };
 x.ZERO = new x(0, 0);
-var k = class n extends ie {
+var k = class n extends ae {
   static from(e) {
     if (g) switch (typeof e) {
       case "string":
@@ -600,25 +600,25 @@
     } else switch (typeof e) {
       case "string":
         if (e == "0") return this.ZERO;
-        if (e = e.trim(), !kt.test(e)) throw new Error(
+        if (e = e.trim(), !Ot.test(e)) throw new Error(
           "string is no integer");
-        let [t, i, r] = ce(e);
+        let [t, i, r] = ye(e);
         if (t) {
-          if (r > te || r == te && i != 0) throw new Error(
+          if (r > oe || r == oe && i != 0) throw new Error(
             "signed long too small")
-        } else if (r >= te) throw new Error("signed long too large");
+        } else if (r >= oe) throw new Error("signed long too large");
         let o = new n(i, r);
         return t ? o.negate() : o;
       case "number":
         if (e == 0) return this.ZERO;
         if (!Number.isSafeInteger(e)) throw new Error(
           "number is no integer");
-        return e > 0 ? new n(e, e / ne) : new n(-e, -e / ne).negate()
+        return e > 0 ? new n(e, e / se) : new n(-e, -e / se).negate()
     }
     throw new Error("unknown value " + typeof e)
   }
   isNegative() {
-    return (this.hi & te) !== 0
+    return (this.hi & oe) !== 0
   }
   negate() {
     let e = ~this.hi,
@@ -629,27 +629,27 @@
     if (g) return this.toBigInt().toString();
     if (this.isNegative()) {
       let e = this.negate();
-      return "-" + ee(e.lo, e.hi)
+      return "-" + re(e.lo, e.hi)
     }
-    return ee(this.lo, this.hi)
+    return re(this.lo, this.hi)
   }
   toBigInt() {
-    return Bt(g), g.V.setInt32(0, this.lo, !0), g.V.setInt32(4, this.hi, !
+    return Nt(g), g.V.setInt32(0, this.lo, !0), g.V.setInt32(4, this.hi, !
       0), g.V.getBigInt64(0, !0)
   }
 };
 k.ZERO = new k(0, 0);
-var It = {
+var Pt = {
   readUnknownField: !0,
-  readerFactory: n => new pe(n)
+  readerFactory: n => new ge(n)
 };
 
-function xt(n) {
-  return n ? Object.assign(Object.assign({}, It), n) : It
+function Et(n) {
+  return n ? Object.assign(Object.assign({}, Pt), n) : Pt
 }
-var pe = class {
+var ge = class {
   constructor(e, t) {
-    this.varint64 = wt, this.uint32 = Rt, this.buf = e, this.len = e.length,
+    this.varint64 = xt, this.uint32 = Tt, this.buf = e, this.len = e.length,
       this.pos = 0, this.view = new DataView(e.buffer, e.byteOffset, e
         .byteLength), this.textDecoder = t ?? new TextDecoder("utf-8", {
         fatal: !0,
@@ -741,41 +741,41 @@
   }
 };
 
-function V(n, e) {
+function v(n, e) {
   if (!n) throw new Error(e)
 }
-var Yt = 34028234663852886e22,
-  Zt = -34028234663852886e22,
-  Qt = 4294967295,
-  en = 2147483647,
-  tn = -2147483648;
+var nn = 34028234663852886e22,
+  rn = -34028234663852886e22,
+  on = 4294967295,
+  sn = 2147483647,
+  an = -2147483648;
 
-function re(n) {
+function le(n) {
   if (typeof n != "number") throw new Error("invalid int 32: " + typeof n);
-  if (!Number.isInteger(n) || n > en || n < tn) throw new Error(
+  if (!Number.isInteger(n) || n > sn || n < an) throw new Error(
     "invalid int 32: " + n)
 }
 
-function me(n) {
+function we(n) {
   if (typeof n != "number") throw new Error("invalid uint 32: " + typeof n);
-  if (!Number.isInteger(n) || n > Qt || n < 0) throw new Error(
+  if (!Number.isInteger(n) || n > on || n < 0) throw new Error(
     "invalid uint 32: " + n)
 }
 
-function Tt(n) {
+function Mt(n) {
   if (typeof n != "number") throw new Error("invalid float 32: " + typeof n);
-  if (Number.isFinite(n) && (n > Yt || n < Zt)) throw new Error(
+  if (Number.isFinite(n) && (n > nn || n < rn)) throw new Error(
     "invalid float 32: " + n)
 }
-var Nt = {
+var Ut = {
   writeUnknownFields: !0,
-  writerFactory: () => new he
+  writerFactory: () => new Re
 };
 
-function Ot(n) {
-  return n ? Object.assign(Object.assign({}, Nt), n) : Nt
+function At(n) {
+  return n ? Object.assign(Object.assign({}, Ut), n) : Ut
 }
-var he = class {
+var Re = class {
   constructor(e) {
     this.stack = [], this.textEncoder = e ?? new TextEncoder, this
       .chunks = [], this.buf = []
@@ -811,11 +811,11 @@
       this.buf = []), this.chunks.push(e), this
   }
   uint32(e) {
-    for (me(e); e > 127;) this.buf.push(e & 127 | 128), e = e >>> 7;
+    for (we(e); e > 127;) this.buf.push(e & 127 | 128), e = e >>> 7;
     return this.buf.push(e), this
   }
   int32(e) {
-    return re(e), fe(e, this.buf), this
+    return le(e), be(e, this.buf), this
   }
   bool(e) {
     return this.buf.push(e ? 1 : 0), this
@@ -828,7 +828,7 @@
     return this.uint32(t.byteLength), this.raw(t)
   }
   float(e) {
-    Tt(e);
+    Mt(e);
     let t = new Uint8Array(4);
     return new DataView(t.buffer).setFloat32(0, e, !0), this.raw(t)
   }
@@ -837,17 +837,17 @@
     return new DataView(t.buffer).setFloat64(0, e, !0), this.raw(t)
   }
   fixed32(e) {
-    me(e);
+    we(e);
     let t = new Uint8Array(4);
     return new DataView(t.buffer).setUint32(0, e, !0), this.raw(t)
   }
   sfixed32(e) {
-    re(e);
+    le(e);
     let t = new Uint8Array(4);
     return new DataView(t.buffer).setInt32(0, e, !0), this.raw(t)
   }
   sint32(e) {
-    return re(e), e = (e << 1 ^ e >> 31) >>> 0, fe(e, this.buf), this
+    return le(e), e = (e << 1 ^ e >> 31) >>> 0, be(e, this.buf), this
   }
   sfixed64(e) {
     let t = new Uint8Array(8),
@@ -863,23 +863,23 @@
   }
   int64(e) {
     let t = k.from(e);
-    return Q(t.lo, t.hi, this.buf), this
+    return ie(t.lo, t.hi, this.buf), this
   }
   sint64(e) {
     let t = k.from(e),
       i = t.hi >> 31,
       r = t.lo << 1 ^ i,
       o = (t.hi << 1 | t.lo >>> 31) ^ i;
-    return Q(r, o, this.buf), this
+    return ie(r, o, this.buf), this
   }
   uint64(e) {
     let t = x.from(e);
-    return Q(t.lo, t.hi, this.buf), this
+    return ie(t.lo, t.hi, this.buf), this
   }
 };
-var oe = Symbol.for("protobuf-ts/message-type");
+var de = Symbol.for("protobuf-ts/message-type");
 
-function ye(n) {
+function Be(n) {
   let e = !1,
     t = [];
   for (let i = 0; i < n.length; i++) {
@@ -899,48 +899,48 @@
       .SFIXED64 = 16] = "SFIXED64", n[n.SINT32 = 17] = "SINT32", n[n.SINT64 =
       18] = "SINT64"
 })(c || (c = {}));
-var P;
+var O;
 (function(n) {
   n[n.BIGINT = 0] = "BIGINT", n[n.STRING = 1] = "STRING", n[n.NUMBER = 2] =
     "NUMBER"
-})(P || (P = {}));
-var _;
+})(O || (O = {}));
+var q;
 (function(n) {
   n[n.NO = 0] = "NO", n[n.PACKED = 1] = "PACKED", n[n.UNPACKED = 2] =
     "UNPACKED"
-})(_ || (_ = {}));
+})(q || (q = {}));
 
-function Pt(n) {
+function Dt(n) {
   var e, t, i, r;
-  return n.localName = (e = n.localName) !== null && e !== void 0 ? e : ye(n
-      .name), n.jsonName = (t = n.jsonName) !== null && t !== void 0 ? t : ye(n
-      .name), n.repeat = (i = n.repeat) !== null && i !== void 0 ? i : _.NO, n
+  return n.localName = (e = n.localName) !== null && e !== void 0 ? e : Be(n
+      .name), n.jsonName = (t = n.jsonName) !== null && t !== void 0 ? t : Be(n
+      .name), n.repeat = (i = n.repeat) !== null && i !== void 0 ? i : q.NO, n
     .opt = (r = n.opt) !== null && r !== void 0 ? r : n.repeat || n.oneof ? !1 :
     n.kind == "message", n
 }
 
-function E(n, e) {
+function P(n, e) {
   switch (e) {
-    case P.BIGINT:
+    case O.BIGINT:
       return n.toBigInt();
-    case P.NUMBER:
+    case O.NUMBER:
       return n.toNumber();
     default:
       return n.toString()
   }
 }
 
-function j(n, e = P.STRING) {
+function $(n, e = O.STRING) {
   switch (n) {
     case c.BOOL:
       return !1;
     case c.UINT64:
     case c.FIXED64:
-      return E(x.ZERO, e);
+      return P(x.ZERO, e);
     case c.INT64:
     case c.SFIXED64:
     case c.SINT64:
-      return E(k.ZERO, e);
+      return P(k.ZERO, e);
     case c.DOUBLE:
     case c.FLOAT:
       return 0;
@@ -952,7 +952,7 @@
       return 0
   }
 }
-var se = class {
+var ue = class {
   constructor(e) {
     this.info = e
   }
@@ -969,44 +969,44 @@
     for (; e.pos < o;) {
       let [l, a] = e.tag(), s = this.fieldNoToField.get(l);
       if (!s) {
-        let y = i.readUnknownField;
-        if (y == "throw") throw new Error(
+        let h = i.readUnknownField;
+        if (h == "throw") throw new Error(
           `Unknown field ${l} (wire type ${a}) for ${this.info.typeName}`
           );
-        let A = e.skip(a);
-        y !== !1 && (y === !0 ? p.onRead : y)(this.info.typeName, t, l, a,
-          A);
+        let D = e.skip(a);
+        h !== !1 && (h === !0 ? p.onRead : h)(this.info.typeName, t, l, a,
+          D);
         continue
       }
       let d = t,
         f = s.repeat,
-        b = s.localName;
-      switch (s.oneof && (d = d[s.oneof], d.oneofKind !== b && (d = t[s
+        w = s.localName;
+      switch (s.oneof && (d = d[s.oneof], d.oneofKind !== w && (d = t[s
           .oneof] = {
-          oneofKind: b
+          oneofKind: w
         })), s.kind) {
         case "scalar":
         case "enum":
-          let y = s.kind == "enum" ? c.INT32 : s.T,
-            A = s.kind == "scalar" ? s.L : void 0;
+          let h = s.kind == "enum" ? c.INT32 : s.T,
+            D = s.kind == "scalar" ? s.L : void 0;
           if (f) {
-            let I = d[b];
-            if (a == u.LengthDelimited && y != c.STRING && y != c.BYTES) {
-              let T = e.uint32() + e.pos;
-              for (; e.pos < T;) I.push(this.scalar(e, y, A))
-            } else I.push(this.scalar(e, y, A))
-          } else d[b] = this.scalar(e, y, A);
+            let b = d[w];
+            if (a == u.LengthDelimited && h != c.STRING && h != c.BYTES) {
+              let I = e.uint32() + e.pos;
+              for (; e.pos < I;) b.push(this.scalar(e, h, D))
+            } else b.push(this.scalar(e, h, D))
+          } else d[w] = this.scalar(e, h, D);
           break;
         case "message":
           if (f) {
-            let I = d[b],
-              T = s.T().internalBinaryRead(e, e.uint32(), i);
-            I.push(T)
-          } else d[b] = s.T().internalBinaryRead(e, e.uint32(), i, d[b]);
+            let b = d[w],
+              I = s.T().internalBinaryRead(e, e.uint32(), i);
+            b.push(I)
+          } else d[w] = s.T().internalBinaryRead(e, e.uint32(), i, d[w]);
           break;
         case "map":
-          let [m, w] = this.mapEntry(s, e, i);
-          d[b][m] = w;
+          let [pe, m] = this.mapEntry(s, e, i);
+          d[w][pe] = m;
           break
       }
     }
@@ -1020,7 +1020,7 @@
       switch (s) {
         case 1:
           e.K == c.BOOL ? l = t.bool().toString() : l = this.scalar(t, e.K,
-            P.STRING);
+            O.STRING);
           break;
         case 2:
           switch (e.V.kind) {
@@ -1042,12 +1042,12 @@
       }
     }
     if (l === void 0) {
-      let s = j(e.K);
+      let s = $(e.K);
       l = e.K == c.BOOL ? s.toString() : s
     }
     if (a === void 0) switch (e.V.kind) {
       case "scalar":
-        a = j(e.V.T, e.V.L);
+        a = $(e.V.T, e.V.L);
         break;
       case "enum":
         a = 0;
@@ -1071,11 +1071,11 @@
       case c.FLOAT:
         return e.float();
       case c.INT64:
-        return E(e.int64(), i);
+        return P(e.int64(), i);
       case c.UINT64:
-        return E(e.uint64(), i);
+        return P(e.uint64(), i);
       case c.FIXED64:
-        return E(e.fixed64(), i);
+        return P(e.fixed64(), i);
       case c.FIXED32:
         return e.fixed32();
       case c.BYTES:
@@ -1085,15 +1085,15 @@
       case c.SFIXED32:
         return e.sfixed32();
       case c.SFIXED64:
-        return E(e.sfixed64(), i);
+        return P(e.sfixed64(), i);
       case c.SINT32:
         return e.sint32();
       case c.SINT64:
-        return E(e.sint64(), i)
+        return P(e.sint64(), i)
     }
   }
 };
-var ae = class {
+var ce = class {
   constructor(e) {
     this.info = e
   }
@@ -1118,23 +1118,23 @@
         case "enum":
           let f = o.kind == "enum" ? c.INT32 : o.T;
           if (s)
-            if (V(Array.isArray(l)), s == _.PACKED) this.packed(t, f, o.no,
+            if (v(Array.isArray(l)), s == q.PACKED) this.packed(t, f, o.no,
               l);
             else
-              for (let b of l) this.scalar(t, f, o.no, b, !0);
-          else l === void 0 ? V(o.opt) : this.scalar(t, f, o.no, l, a || o
+              for (let w of l) this.scalar(t, f, o.no, w, !0);
+          else l === void 0 ? v(o.opt) : this.scalar(t, f, o.no, l, a || o
             .opt);
           break;
         case "message":
           if (s) {
-            V(Array.isArray(l));
-            for (let b of l) this.message(t, i, o.T(), o.no, b)
+            v(Array.isArray(l));
+            for (let w of l) this.message(t, i, o.T(), o.no, w)
           } else this.message(t, i, o.T(), o.no, l);
           break;
         case "map":
-          V(typeof l == "object" && l !== null);
-          for (let [b, y] of Object.entries(l)) this.mapEntry(t, i, o, b,
-          y);
+          v(typeof l == "object" && l !== null);
+          for (let [w, h] of Object.entries(l)) this.mapEntry(t, i, o, w,
+          h);
           break
       }
     }
@@ -1153,7 +1153,7 @@
         l = Number.parseInt(r);
         break;
       case c.BOOL:
-        V(r == "true" || r == "false"), l = r == "true";
+        v(r == "true" || r == "false"), l = r == "true";
         break
     }
     switch (this.scalar(e, i.K, 1, l, !0), i.V.kind) {
@@ -1179,7 +1179,7 @@
   }
   packed(e, t, i, r) {
     if (!r.length) return;
-    V(t !== c.BYTES && t !== c.STRING), e.tag(i, u.LengthDelimited), e
+    v(t !== c.BYTES && t !== c.STRING), e.tag(i, u.LengthDelimited), e
     .fork();
     let [, o] = this.scalarInfo(t);
     for (let l = 0; l < r.length; l++) e[o](r[l]);
@@ -1240,9 +1240,9 @@
   }
 };
 
-function Et(n) {
+function vt(n) {
   let e = n.messagePrototype ? Object.create(n.messagePrototype) : Object
-    .defineProperty({}, oe, {
+    .defineProperty({}, de, {
       value: n
     });
   for (let t of n.fields) {
@@ -1254,7 +1254,7 @@
       else if (t.repeat) e[i] = [];
     else switch (t.kind) {
       case "scalar":
-        e[i] = j(t.T, t.L);
+        e[i] = $(t.T, t.L);
         break;
       case "enum":
         e[i] = 0;
@@ -1308,25 +1308,25 @@
     }
   }
 }
-var Ut = Object.getOwnPropertyDescriptors(Object.getPrototypeOf({})),
-  nn = Ut[oe] = {},
-  h = class {
+var Vt = Object.getOwnPropertyDescriptors(Object.getPrototypeOf({})),
+  ln = Vt[de] = {},
+  y = class {
     constructor(e, t, i) {
-      this.defaultCheckDepth = 16, this.typeName = e, this.fields = t.map(Pt),
-        this.options = i ?? {}, nn.value = this, this.messagePrototype =
-        Object.create(null, Ut), this.refBinReader = new se(this), this
-        .refBinWriter = new ae(this)
+      this.defaultCheckDepth = 16, this.typeName = e, this.fields = t.map(Dt),
+        this.options = i ?? {}, ln.value = this, this.messagePrototype =
+        Object.create(null, Vt), this.refBinReader = new ue(this), this
+        .refBinWriter = new ce(this)
     }
     create(e) {
-      let t = Et(this);
+      let t = vt(this);
       return e !== void 0 && R(this, t, e), t
     }
     fromBinary(e, t) {
-      let i = xt(t);
+      let i = Et(t);
       return this.internalBinaryRead(i.readerFactory(e), e.byteLength, i)
     }
     toBinary(e, t) {
-      let i = Ot(t);
+      let i = At(t);
       return this.internalBinaryWrite(e, i.writerFactory(), i).finish()
     }
     internalBinaryWrite(e, t, i) {
@@ -1337,29 +1337,29 @@
       return this.refBinReader.read(e, o, i, t), o
     }
   };
-var Mt = (t => (t[t.TAB_NONE = 0] = "TAB_NONE", t[t.TAB_INTRODUCTION = 1] =
-    "TAB_INTRODUCTION", t))(Mt || {}),
-  $e = (s => (s[s.UNKNOWN = 0] = "UNKNOWN", s[s.UGC_HEADLINE = 3] =
+var Ct = (t => (t[t.TAB_NONE = 0] = "TAB_NONE", t[t.TAB_INTRODUCTION = 1] =
+    "TAB_INTRODUCTION", t))(Ct || {}),
+  Xe = (s => (s[s.UNKNOWN = 0] = "UNKNOWN", s[s.UGC_HEADLINE = 3] =
     "UGC_HEADLINE", s[s.ACTIVITY = 18] = "ACTIVITY", s[s.RELATED_RECOMMEND =
       28] = "RELATED_RECOMMEND", s[s.PAY_BAR = 29] = "PAY_BAR", s[s
       .SPECIALTAG = 37] = "SPECIALTAG", s[s.MERCHANDISE = 55] = "MERCHANDISE",
-    s[s.VIDEO_MENTIONS = 63] = "VIDEO_MENTIONS", s))($e || {}),
-  Ge = (a => (a[a.CARD_TYPE_UNKNOWN = 0] = "CARD_TYPE_UNKNOWN", a[a.AV = 1] =
+    s[s.VIDEO_MENTIONS = 63] = "VIDEO_MENTIONS", s))(Xe || {}),
+  Je = (a => (a[a.CARD_TYPE_UNKNOWN = 0] = "CARD_TYPE_UNKNOWN", a[a.AV = 1] =
     "AV", a[a.GAME = 4] = "GAME", a[a.CM_TYPE = 5] = "CM_TYPE", a[a.LIVE =
     6] = "LIVE", a[a.AI_RECOMMEND = 7] = "AI_RECOMMEND", a[a.COURSE = 11] =
-    "COURSE", a))(Ge || {}),
-  Pe = class extends h {
+    "COURSE", a))(Je || {}),
+  De = class extends y {
     constructor() {
       super("bilibili.app.viewunite.v1.ViewReply", [{
         no: 3,
         name: "req_user",
         kind: "message",
-        T: () => be
+        T: () => ke
       }, {
         no: 5,
         name: "tab",
         kind: "message",
-        T: () => ge
+        T: () => Ie
       }, {
         no: 7,
         name: "cm",
@@ -1379,10 +1379,10 @@
         let [a, s] = e.tag();
         switch (a) {
           case 3:
-            o.reqUser = be.internalBinaryRead(e, e.uint32(), i, o.reqUser);
+            o.reqUser = ke.internalBinaryRead(e, e.uint32(), i, o.reqUser);
             break;
           case 5:
-            o.tab = ge.internalBinaryRead(e, e.uint32(), i, o.tab);
+            o.tab = Ie.internalBinaryRead(e, e.uint32(), i, o.tab);
             break;
           case 7:
             o.cm = e.bytes();
@@ -1398,16 +1398,16 @@
       return o
     }
     internalBinaryWrite(e, t, i) {
-      e.reqUser && be.internalBinaryWrite(e.reqUser, t.tag(3, u
-          .LengthDelimited).fork(), i).join(), e.tab && ge
+      e.reqUser && ke.internalBinaryWrite(e.reqUser, t.tag(3, u
+          .LengthDelimited).fork(), i).join(), e.tab && Ie
         .internalBinaryWrite(e.tab, t.tag(5, u.LengthDelimited).fork(), i)
         .join(), e.cm !== void 0 && t.tag(7, u.LengthDelimited).bytes(e.cm);
       let r = i.writeUnknownFields;
       return r !== !1 && (r == !0 ? p.onWrite : r)(this.typeName, e, t), t
     }
   },
-  He = new Pe,
-  Ee = class extends h {
+  Ye = new De,
+  ve = class extends y {
     constructor() {
       super("bilibili.app.viewunite.v1.ReqUser", [{
         no: 7,
@@ -1447,15 +1447,15 @@
       return r !== !1 && (r == !0 ? p.onWrite : r)(this.typeName, e, t), t
     }
   },
-  be = new Ee,
-  Ue = class extends h {
+  ke = new ve,
+  Ve = class extends y {
     constructor() {
       super("bilibili.app.viewunite.v1.Tab", [{
         no: 1,
         name: "tab_module",
         kind: "message",
         repeat: 2,
-        T: () => we
+        T: () => xe
       }])
     }
     create(e) {
@@ -1469,7 +1469,7 @@
         let [a, s] = e.tag();
         switch (a) {
           case 1:
-            o.tabModule.push(we.internalBinaryRead(e, e.uint32(), i));
+            o.tabModule.push(xe.internalBinaryRead(e, e.uint32(), i));
             break;
           default:
             let d = i.readUnknownField;
@@ -1482,26 +1482,26 @@
       return o
     }
     internalBinaryWrite(e, t, i) {
-      for (let o = 0; o < e.tabModule.length; o++) we.internalBinaryWrite(e
+      for (let o = 0; o < e.tabModule.length; o++) xe.internalBinaryWrite(e
         .tabModule[o], t.tag(1, u.LengthDelimited).fork(), i).join();
       let r = i.writeUnknownFields;
       return r !== !1 && (r == !0 ? p.onWrite : r)(this.typeName, e, t), t
     }
   },
-  ge = new Ue,
-  Me = class extends h {
+  Ie = new Ve,
+  Ce = class extends y {
     constructor() {
       super("bilibili.app.viewunite.v1.TabModule", [{
         no: 1,
         name: "tab_type",
         kind: "enum",
-        T: () => ["bilibili.app.viewunite.v1.TabType", Mt]
+        T: () => ["bilibili.app.viewunite.v1.TabType", Ct]
       }, {
         no: 2,
         name: "introduction",
         kind: "message",
         oneof: "tab",
-        T: () => Re
+        T: () => Te
       }])
     }
     create(e) {
@@ -1522,7 +1522,7 @@
           case 2:
             o.tab = {
               oneofKind: "introduction",
-              introduction: Re.internalBinaryRead(e, e.uint32(), i, o.tab
+              introduction: Te.internalBinaryRead(e, e.uint32(), i, o.tab
                 .introduction)
             };
             break;
@@ -1538,21 +1538,21 @@
     }
     internalBinaryWrite(e, t, i) {
       e.tabType !== 0 && t.tag(1, u.Varint).int32(e.tabType), e.tab
-        .oneofKind === "introduction" && Re.internalBinaryWrite(e.tab
+        .oneofKind === "introduction" && Te.internalBinaryWrite(e.tab
           .introduction, t.tag(2, u.LengthDelimited).fork(), i).join();
       let r = i.writeUnknownFields;
       return r !== !1 && (r == !0 ? p.onWrite : r)(this.typeName, e, t), t
     }
   },
-  we = new Me,
-  Ae = class extends h {
+  xe = new Ce,
+  Fe = class extends y {
     constructor() {
       super("bilibili.app.viewunite.v1.IntroductionTab", [{
         no: 2,
         name: "modules",
         kind: "message",
         repeat: 2,
-        T: () => Be
+        T: () => Ne
       }])
     }
     create(e) {
@@ -1566,7 +1566,7 @@
         let [a, s] = e.tag();
         switch (a) {
           case 2:
-            o.modules.push(Be.internalBinaryRead(e, e.uint32(), i));
+            o.modules.push(Ne.internalBinaryRead(e, e.uint32(), i));
             break;
           default:
             let d = i.readUnknownField;
@@ -1579,32 +1579,32 @@
       return o
     }
     internalBinaryWrite(e, t, i) {
-      for (let o = 0; o < e.modules.length; o++) Be.internalBinaryWrite(e
+      for (let o = 0; o < e.modules.length; o++) Ne.internalBinaryWrite(e
         .modules[o], t.tag(2, u.LengthDelimited).fork(), i).join();
       let r = i.writeUnknownFields;
       return r !== !1 && (r == !0 ? p.onWrite : r)(this.typeName, e, t), t
     }
   },
-  Re = new Ae,
-  De = class extends h {
+  Te = new Fe,
+  Se = class extends y {
     constructor() {
       super("bilibili.app.viewunite.v1.Module", [{
         no: 1,
         name: "type",
         kind: "enum",
-        T: () => ["bilibili.app.viewunite.v1.ModuleType", $e]
+        T: () => ["bilibili.app.viewunite.v1.ModuleType", Xe]
       }, {
         no: 5,
         name: "head_line",
         kind: "message",
         oneof: "data",
-        T: () => ke
+        T: () => Oe
       }, {
         no: 22,
         name: "relates",
         kind: "message",
         oneof: "data",
-        T: () => Ie
+        T: () => Pe
       }])
     }
     create(e) {
@@ -1625,14 +1625,14 @@
           case 5:
             o.data = {
               oneofKind: "headLine",
-              headLine: ke.internalBinaryRead(e, e.uint32(), i, o.data
+              headLine: Oe.internalBinaryRead(e, e.uint32(), i, o.data
                 .headLine)
             };
             break;
           case 22:
             o.data = {
               oneofKind: "relates",
-              relates: Ie.internalBinaryRead(e, e.uint32(), i, o.data
+              relates: Pe.internalBinaryRead(e, e.uint32(), i, o.data
                 .relates)
             };
             break;
@@ -1648,16 +1648,16 @@
     }
     internalBinaryWrite(e, t, i) {
       e.type !== 0 && t.tag(1, u.Varint).int32(e.type), e.data.oneofKind ===
-        "headLine" && ke.internalBinaryWrite(e.data.headLine, t.tag(5, u
+        "headLine" && Oe.internalBinaryWrite(e.data.headLine, t.tag(5, u
           .LengthDelimited).fork(), i).join(), e.data.oneofKind ===
-        "relates" && Ie.internalBinaryWrite(e.data.relates, t.tag(22, u
+        "relates" && Pe.internalBinaryWrite(e.data.relates, t.tag(22, u
           .LengthDelimited).fork(), i).join();
       let r = i.writeUnknownFields;
       return r !== !1 && (r == !0 ? p.onWrite : r)(this.typeName, e, t), t
     }
   },
-  Be = new De,
-  Ve = class extends h {
+  Ne = new Se,
+  Le = class extends y {
     constructor() {
       super("bilibili.app.viewunite.v1.Headline", [{
         no: 1,
@@ -1696,15 +1696,15 @@
       return r !== !1 && (r == !0 ? p.onWrite : r)(this.typeName, e, t), t
     }
   },
-  ke = new Ve,
-  ve = class extends h {
+  Oe = new Le,
+  We = class extends y {
     constructor() {
       super("bilibili.app.viewunite.v1.Relates", [{
         no: 1,
         name: "cards",
         kind: "message",
         repeat: 2,
-        T: () => xe
+        T: () => Ee
       }])
     }
     create(e) {
@@ -1718,7 +1718,7 @@
         let [a, s] = e.tag();
         switch (a) {
           case 1:
-            o.cards.push(xe.internalBinaryRead(e, e.uint32(), i));
+            o.cards.push(Ee.internalBinaryRead(e, e.uint32(), i));
             break;
           default:
             let d = i.readUnknownField;
@@ -1731,20 +1731,20 @@
       return o
     }
     internalBinaryWrite(e, t, i) {
-      for (let o = 0; o < e.cards.length; o++) xe.internalBinaryWrite(e.cards[
+      for (let o = 0; o < e.cards.length; o++) Ee.internalBinaryWrite(e.cards[
         o], t.tag(1, u.LengthDelimited).fork(), i).join();
       let r = i.writeUnknownFields;
       return r !== !1 && (r == !0 ? p.onWrite : r)(this.typeName, e, t), t
     }
   },
-  Ie = new ve,
-  Ce = class extends h {
+  Pe = new We,
+  _e = class extends y {
     constructor() {
       super("bilibili.app.viewunite.v1.RelateCard", [{
         no: 1,
         name: "relate_card_type",
         kind: "enum",
-        T: () => ["bilibili.app.viewunite.v1.RelateCardType", Ge]
+        T: () => ["bilibili.app.viewunite.v1.RelateCardType", Je]
       }, {
         no: 11,
         name: "cm_stock",
@@ -1754,7 +1754,7 @@
         no: 12,
         name: "basic_info",
         kind: "message",
-        T: () => Te
+        T: () => Me
       }])
     }
     create(e) {
@@ -1775,7 +1775,7 @@
             o.cmStock = e.bytes();
             break;
           case 12:
-            o.basicInfo = Te.internalBinaryRead(e, e.uint32(), i, o
+            o.basicInfo = Me.internalBinaryRead(e, e.uint32(), i, o
             .basicInfo);
             break;
           default:
@@ -1791,14 +1791,14 @@
     internalBinaryWrite(e, t, i) {
       e.relateCardType !== 0 && t.tag(1, u.Varint).int32(e.relateCardType), e
         .cmStock.length && t.tag(11, u.LengthDelimited).bytes(e.cmStock), e
-        .basicInfo && Te.internalBinaryWrite(e.basicInfo, t.tag(12, u
+        .basicInfo && Me.internalBinaryWrite(e.basicInfo, t.tag(12, u
           .LengthDelimited).fork(), i).join();
       let r = i.writeUnknownFields;
       return r !== !1 && (r == !0 ? p.onWrite : r)(this.typeName, e, t), t
     }
   },
-  xe = new Ce,
-  Fe = class extends h {
+  Ee = new _e,
+  je = class extends y {
     constructor() {
       super("bilibili.app.viewunite.v1.CardBasicInfo", [{
         no: 4,
@@ -1845,8 +1845,8 @@
       return r !== !1 && (r == !0 ? p.onWrite : r)(this.typeName, e, t), t
     }
   },
-  Te = new Fe;
-var Se = class extends h {
+  Me = new je;
+var qe = class extends y {
     constructor() {
       super("bilibili.app.viewunite.v1.ViewProgressReq", [{
         no: 1,
@@ -1895,19 +1895,19 @@
       return r !== !1 && (r == !0 ? p.onWrite : r)(this.typeName, e, t), t
     }
   },
-  At = new Se,
-  Le = class extends h {
+  Ft = new qe,
+  $e = class extends y {
     constructor() {
       super("bilibili.app.viewunite.v1.ViewProgressReply", [{
         no: 1,
         name: "video_guide",
         kind: "message",
-        T: () => Ne
+        T: () => Ue
       }, {
         no: 2,
         name: "chronos",
         kind: "message",
-        T: () => $
+        T: () => H
       }, {
         no: 4,
         name: "dm",
@@ -1927,11 +1927,11 @@
         let [a, s] = e.tag();
         switch (a) {
           case 1:
-            o.videoGuide = Ne.internalBinaryRead(e, e.uint32(), i, o
+            o.videoGuide = Ue.internalBinaryRead(e, e.uint32(), i, o
               .videoGuide);
             break;
           case 2:
-            o.chronos = $.internalBinaryRead(e, e.uint32(), i, o.chronos);
+            o.chronos = H.internalBinaryRead(e, e.uint32(), i, o.chronos);
             break;
           case 4:
             o.dm = e.bytes();
@@ -1947,22 +1947,22 @@
       return o
     }
     internalBinaryWrite(e, t, i) {
-      e.videoGuide && Ne.internalBinaryWrite(e.videoGuide, t.tag(1, u
-          .LengthDelimited).fork(), i).join(), e.chronos && $
+      e.videoGuide && Ue.internalBinaryWrite(e.videoGuide, t.tag(1, u
+          .LengthDelimited).fork(), i).join(), e.chronos && H
         .internalBinaryWrite(e.chronos, t.tag(2, u.LengthDelimited).fork(), i)
         .join(), e.dm !== void 0 && t.tag(4, u.LengthDelimited).bytes(e.dm);
       let r = i.writeUnknownFields;
       return r !== !1 && (r == !0 ? p.onWrite : r)(this.typeName, e, t), t
     }
   },
-  Ke = new Le,
-  We = class extends h {
+  Ze = new $e,
+  Ge = class extends y {
     constructor() {
       super("bilibili.app.viewunite.v1.VideoGuide", [{
         no: 2,
         name: "video_point",
         kind: "message",
-        T: () => Oe
+        T: () => Ae
       }])
     }
     create(e) {
@@ -1976,7 +1976,7 @@
         let [a, s] = e.tag();
         switch (a) {
           case 2:
-            o.videoPoint = Oe.internalBinaryRead(e, e.uint32(), i, o
+            o.videoPoint = Ae.internalBinaryRead(e, e.uint32(), i, o
               .videoPoint);
             break;
           default:
@@ -1990,21 +1990,21 @@
       return o
     }
     internalBinaryWrite(e, t, i) {
-      e.videoPoint && Oe.internalBinaryWrite(e.videoPoint, t.tag(2, u
+      e.videoPoint && Ae.internalBinaryWrite(e.videoPoint, t.tag(2, u
         .LengthDelimited).fork(), i).join();
       let r = i.writeUnknownFields;
       return r !== !1 && (r == !0 ? p.onWrite : r)(this.typeName, e, t), t
     }
   },
-  Ne = new We,
-  _e = class extends h {
+  Ue = new Ge,
+  He = class extends y {
     constructor() {
       super("bilibili.app.viewunite.v1.VideoViewPoint", [{
         no: 1,
         name: "points",
         kind: "message",
         repeat: 2,
-        T: () => q
+        T: () => G
       }, {
         no: 3,
         name: "point_permanent",
@@ -2024,7 +2024,7 @@
         let [a, s] = e.tag();
         switch (a) {
           case 1:
-            o.points.push(q.internalBinaryRead(e, e.uint32(), i));
+            o.points.push(G.internalBinaryRead(e, e.uint32(), i));
             break;
           case 3:
             o.pointPermanent = e.bool();
@@ -2040,15 +2040,15 @@
       return o
     }
     internalBinaryWrite(e, t, i) {
-      for (let o = 0; o < e.points.length; o++) q.internalBinaryWrite(e
+      for (let o = 0; o < e.points.length; o++) G.internalBinaryWrite(e
         .points[o], t.tag(1, u.LengthDelimited).fork(), i).join();
       e.pointPermanent !== !1 && t.tag(3, u.Varint).bool(e.pointPermanent);
       let r = i.writeUnknownFields;
       return r !== !1 && (r == !0 ? p.onWrite : r)(this.typeName, e, t), t
     }
   },
-  Oe = new _e,
-  je = class extends h {
+  Ae = new He,
+  Ke = class extends y {
     constructor() {
       super("bilibili.app.viewunite.v1.VideoPoint", [{
         no: 1,
@@ -2125,8 +2125,8 @@
       return r !== !1 && (r == !0 ? p.onWrite : r)(this.typeName, e, t), t
     }
   },
-  q = new je,
-  qe = class extends h {
+  G = new Ke,
+  ze = class extends y {
     constructor() {
       super("bilibili.app.viewunite.v1.Chronos", [{
         no: 1,
@@ -2183,8 +2183,8 @@
       return r !== !1 && (r == !0 ? p.onWrite : r)(this.typeName, e, t), t
     }
   },
-  $ = new qe;
-var ze = class extends h {
+  H = new ze;
+var Qe = class extends y {
     constructor() {
       super("bilibili.app.view.v1.ViewProgressReply", [{
         no: 1,
@@ -2196,13 +2196,13 @@
         no: 2,
         name: "chronos",
         kind: "message",
-        T: () => $
+        T: () => H
       }, {
         no: 4,
         name: "points",
         kind: "message",
         repeat: 2,
-        T: () => q
+        T: () => G
       }, {
         no: 6,
         name: "point_permanent",
@@ -2211,10 +2211,10 @@
       }])
     }
   },
-  Xe = new ze;
-var Qe = (t => (t[t.NONE_TYPE = 0] = "NONE_TYPE", t[t.VIP_GRADUAL_COLOR =
-  60001] = "VIP_GRADUAL_COLOR", t))(Qe || {});
-var Je = class extends h {
+  et = new Qe;
+var rt = (t => (t[t.NONE_TYPE = 0] = "NONE_TYPE", t[t.VIP_GRADUAL_COLOR =
+  60001] = "VIP_GRADUAL_COLOR", t))(rt || {});
+var tt = class extends y {
     constructor() {
       super("bilibili.community.service.dm.v1.DmSegMobileReq", [{
         no: 1,
@@ -2254,20 +2254,20 @@
       }])
     }
   },
-  Dt = new Je,
-  Ye = class extends h {
+  St = new tt,
+  nt = class extends y {
     constructor() {
       super("bilibili.community.service.dm.v1.DmSegMobileReply", [{
         no: 1,
         name: "elems",
         kind: "message",
         repeat: 2,
-        T: () => rn
+        T: () => dn
       }])
     }
   },
-  et = new Ye,
-  Ze = class extends h {
+  ot = new nt,
+  it = class extends y {
     constructor() {
       super("bilibili.community.service.dm.v1.DanmakuElem", [{
         no: 1,
@@ -2350,7 +2350,7 @@
         no: 24,
         name: "colorful",
         kind: "enum",
-        T: () => ["bilibili.community.service.dm.v1.DmColorfulType", Qe]
+        T: () => ["bilibili.community.service.dm.v1.DmColorfulType", rt]
       }, {
         no: 25,
         name: "type",
@@ -2370,13 +2370,13 @@
       }])
     }
   },
-  rn = new Ze;
-var st = (s => (s[s.UNKNOWN = 0] = "UNKNOWN", s[s.OGV_GRADE = 1] = "OGV_GRADE",
+  dn = new it;
+var ct = (s => (s[s.UNKNOWN = 0] = "UNKNOWN", s[s.OGV_GRADE = 1] = "OGV_GRADE",
     s[s.UP_PROTECTION = 2] = "UP_PROTECTION", s[s.CM = 3] = "CM", s[s
       .UP_SELECTION = 4] = "UP_SELECTION", s[s.OPERATION = 5] = "OPERATION",
-    s[s.VOTE = 6] = "VOTE", s[s.ESPORTS_GRADE = 7] = "ESPORTS_GRADE", s))(st ||
+    s[s.VOTE = 6] = "VOTE", s[s.ESPORTS_GRADE = 7] = "ESPORTS_GRADE", s))(ct ||
   {}),
-  tt = class extends h {
+  st = class extends y {
     constructor() {
       super("bilibili.main.community.reply.v1.MainListReply", [{
         no: 11,
@@ -2389,7 +2389,7 @@
         name: "top_replies",
         kind: "message",
         repeat: 2,
-        T: () => on
+        T: () => un
       }, {
         no: 27,
         name: "mixed_cards",
@@ -2401,23 +2401,23 @@
         name: "subject_top_cards",
         kind: "message",
         repeat: 2,
-        T: () => ln
+        T: () => pn
       }])
     }
   },
-  at = new tt,
-  nt = class extends h {
+  ft = new st,
+  at = class extends y {
     constructor() {
       super("bilibili.main.community.reply.v1.ReplyInfo", [{
         no: 12,
         name: "content",
         kind: "message",
-        T: () => sn
+        T: () => cn
       }])
     }
   },
-  on = new nt,
-  it = class extends h {
+  un = new at,
+  lt = class extends y {
     constructor() {
       super("bilibili.main.community.reply.v1.Content", [{
         no: 1,
@@ -2431,13 +2431,13 @@
         K: 9,
         V: {
           kind: "message",
-          T: () => an
+          T: () => fn
         }
       }])
     }
   },
-  sn = new it,
-  rt = class extends h {
+  cn = new lt,
+  dt = class extends y {
     constructor() {
       super("bilibili.main.community.reply.v1.Url", [{
         no: 1,
@@ -2457,20 +2457,20 @@
       }])
     }
   },
-  an = new rt,
-  ot = class extends h {
+  fn = new dt,
+  ut = class extends y {
     constructor() {
       super("bilibili.main.community.reply.v1.SubjectTopCard", [{
         no: 1,
         name: "type",
         kind: "enum",
-        T: () => ["bilibili.main.community.reply.v1.Type", st]
+        T: () => ["bilibili.main.community.reply.v1.Type", ct]
       }])
     }
   },
-  ln = new ot;
+  pn = new ut;
 
-function Vt(n, e, t) {
+function Lt(n, e, t) {
   return n.fetch({
     method: "get",
     url: `https://${n.argument.bsbHost}/api/skipSegments?videoID=${e}&cid=${t||""}&category=sponsor`,
@@ -2484,7 +2484,7 @@
   })
 }
 
-function lt(n) {
+function pt(n) {
   let e = 23442827791579n,
     t = 1n << 51n,
     i = 58n,
@@ -2496,7 +2496,7 @@
   return [o[3], o[9]] = [o[9], o[3]], [o[4], o[7]] = [o[7], o[4]], o.join("")
 }
 
-function Ct(n, e) {
+function _t(n, e) {
   let t = JSON.parse(n);
   if (t.length === 0) return {
     segments: [],
@@ -2522,9 +2522,9 @@
   }
 }
 
-function dt(n, e, t) {
+function mt(n, e, t) {
   let i = [];
-  dn(n) || (n = []);
+  mn(n) || (n = []);
   let r = 0,
     o = 0,
     l = 0;
@@ -2583,190 +2583,207 @@
   }), i
 }
 
-function dn(n) {
+function mn(n) {
   if (n.length === 0) return !0;
   if (n[0].from !== 0n) return !1;
   for (let e = 1; e < n.length; e++)
     if (n[e - 1].to !== n[e].from) return !1;
   return !0
 }
-var vt;
+var Wt;
 
-function Ft(n, e) {
-  return vt ??= un(), vt.optimizeMediaUri(n, e ||
+function jt(n, e) {
+  return Wt ??= hn(), Wt.optimizeMediaUri(n, e ||
     "upos-sz-mirrorcos.bilivideo.com")
 }
 
-function un() {
-  let n = ["upos-sz-mirror14b.bilivideo.com"],
-    e = [".mountaintoys.cn"],
-    t = ["mcdn", "302ppio", "bcache"],
-    i =
-    /^https?:\/\/(?:upos-\w+-(?!302)[^/]+|(?:upos|proxy)-tf-[^/]+)\.(?:bilivideo|akamaized)\.(?:com|net)\/upgcxcode/,
+function hn() {
+  let n = ["upos-sz-mirrorcos.bilivideo.com",
+      "upos-sz-mirrorcosb.bilivideo.com", "upos-sz-mirrorcoso1.bilivideo.com",
+      "upos-sz-mirrorali.bilivideo.com", "upos-sz-mirroralib.bilivideo.com",
+      "upos-sz-mirroralio1.bilivideo.com"
+    ],
+    e = ["upos-sz-mirror14b.bilivideo.com"],
+    t = [".mountaintoys.cn"],
+    i = ["mcdn", "302ppio", "bcache"],
     r =
+    /^https?:\/\/(?:upos-\w+-(?!302)[^/]+|(?:upos|proxy)-tf-[^/]+)\.(?:bilivideo|akamaized)\.(?:com|net)\/upgcxcode/,
+    o =
     /^https?:\/\/(?:(?:\d{1,3}\.){3}\d{1,3}|[^/]+\.mcdn\.bilivideo\.(?:cn|com|net))(?::\d{1,5})?\/v\d\/resource/,
-    o = /^upos-\w+-mirror(?!cos|ali)/,
-    l = {
+    l = /^upos-\w+-mirror(?!cos|ali)/,
+    a = {
       MIRROR: 1,
       PCDN: 2,
       OS: 3,
       MCDN: 4,
-      UNKNOWN: 5
+      MCDN_IMMUTABLE: 5,
+      UNKNOWN: 6
     };
 
-  function a(m) {
-    let w = m.hostname,
+  function s(m) {
+    let b = m.hostname,
       I = m.pathname,
-      T = m.href;
+      E = m.href;
     if (I.startsWith("/upgcxcode/")) {
-      let O = m.searchParams.get("os") || "";
-      return n.includes(w) || t.includes(O) ? "PCDN" : i.test(T) ? w.includes(
+      let N = m.searchParams.get("os") || "";
+      return e.includes(b) || i.includes(N) ? "PCDN" : r.test(E) ? b.includes(
         "mirror") ? "MIRROR" : "OS" : "PCDN"
     }
-    return r.test(T) ? "MCDN" : e.some(O => w.endsWith(O)) && I.startsWith(
-      "/v1/resource/") ? (B.info(
-      `[Bilibili] Forcing proxy for CDN url: ${m}`), "MCDN") : (B.info(
+    return o.test(E) ? "MCDN" : t.some(N => b.endsWith(N)) && I.startsWith(
+      "/v1/resource/") ? "MCDN_IMMUTABLE" : (B.info(
       `[Bilibili] Unknown CDN type, url: ${m}`), "UNKNOWN")
   }
 
-  function s(m, w) {
-    return m.protocol = "http:", m.port = "", m.host = w, m.href
+  function d(m, b) {
+    return m.protocol = "http:", m.port = "", m.host = b, m.href
   }
 
-  function d(m) {
-    let w = new URL("http://proxy-tf-all-ws.bilivideo.com/");
-    return w.searchParams.set("url", m.href), w.href
+  function f(m) {
+    let b = new URL("http://proxy-tf-all-ws.bilivideo.com/");
+    return b.searchParams.set("url", m.href), b.href
   }
 
-  function f(m, w, I) {
-    return w === "PCDN" || w === "MIRROR" && o.test(m.hostname) ? s(m, I) :
-      w === "MCDN" ? d(m) : m.href
+  function w(m, b, I) {
+    return b === "PCDN" || b === "MIRROR" && l.test(m.hostname) ? d(m, I) :
+      b === "MCDN" ? f(m) : m.href
   }
 
-  function b(m, w) {
+  function h(m, b) {
     let I = "base_url" in m,
-      T = I ? [m.base_url, ...m.backup_url] : [m.baseUrl, ...m.backupUrl],
-      [O, ...C] = T.map(U => {
-        let D = new URL(U),
-          N = a(D);
-        return {
-          url: f(D, N, w),
-          priority: l[N]
-        }
-      }).sort((U, D) => U.priority - D.priority).map(({
-        url: U
-      }) => U);
-    I ? (m.base_url = O, m.backup_url = C) : (m.baseUrl = O, m.backupUrl = C)
-  }
-
-  function y(m) {
-    let w = m.searchParams.get("player_preload");
-    if (!w) return null;
+      E = I ? [m.base_url, ...m.backup_url] : [m.baseUrl, ...m.backupUrl],
+      N = [b],
+      F, V, K = E.map(S => {
+        let M = new URL(S),
+          U = s(M);
+        return (U === "MIRROR" || U === "PCDN") && (N.push(M.hostname), V =
+          M), {
+            url: w(M, U, b),
+            type: U,
+            priority: a[U]
+          }
+      }).sort((S, M) => S.priority - M.priority),
+      [T, ...z] = K.map(({
+        url: S,
+        type: M
+      }) => {
+        if (M === "MCDN_IMMUTABLE") {
+          F ??= n.filter(Yt => !N.includes(Yt));
+          let U = F.pop();
+          if (V && U) return d(V, U)
+        }
+        return S
+      });
+    I ? (m.base_url = T, m.backup_url = z) : (m.baseUrl = T, m.backupUrl = z)
+  }
+
+  function D(m) {
+    let b = m.searchParams.get("player_preload");
+    if (!b) return null;
     try {
-      return JSON.parse(w)
+      return JSON.parse(b)
     } catch {
       return null
     }
   }
 
-  function A(m, w) {
+  function pe(m, b) {
     if (!m?.startsWith("bilibili:")) return m;
     let I = new URL(m),
-      T = y(I);
-    if (!T?.dash) return m;
+      E = D(I);
+    if (!E?.dash) return m;
     let {
-      video: O,
-      audio: C,
-      dolby: U,
-      solution: D
-    } = T.dash;
-    return Array.isArray(O) && O.forEach(N => b(N, w)), Array.isArray(C) && C
-      .forEach(N => b(N, w)), Array.isArray(U?.audio) && U.audio.forEach(N => b(
-        N, w)), D && Object.values(D).forEach(N => {
-        Array.isArray(N?.video) && N.video.forEach(Ht => b(Ht, w))
-      }), I.searchParams.set("player_preload", JSON.stringify(T)), I.href
+      video: N,
+      audio: F,
+      dolby: V,
+      solution: K
+    } = E.dash;
+    return Array.isArray(N) && N.forEach(T => h(T, b)), Array.isArray(F) && F
+      .forEach(T => h(T, b)), Array.isArray(V?.audio) && V.audio.forEach(T => h(
+        T, b)), K && Object.values(K).forEach(T => {
+        Array.isArray(T?.video) && T.video.forEach(z => h(z, b))
+      }), I.searchParams.set("player_preload", JSON.stringify(E)), I.href
   }
   return {
-    optimizeMediaUri: A,
-    optimizeMediaResource: b
+    optimizeMediaUri: pe,
+    optimizeMediaResource: h
   }
 }
-var St = (n, e) => {
-  let t = He.fromBinary(n.response.bodyBytes);
+var qt = (n, e) => {
+  let t = Ye.fromBinary(n.response.bodyBytes);
   return t.cm = void 0, t.reqUser && (t.reqUser.elecPlusBtn = void 0), t.tab
     ?.tabModule.forEach(i => {
       i.tab.oneofKind === "introduction" && (i.tab.introduction.modules =
-        cn(i.tab.introduction.modules, n.argument.optimizeCdn, n.argument
+        yn(i.tab.introduction.modules, n.argument.optimizeCdn, n.argument
           .cdnHost))
-    }), n.response.bodyBytes = He.toBinary(t), e()
+    }), n.response.bodyBytes = Ye.toBinary(t), e()
 };
 
-function cn(n, e, t) {
+function yn(n, e, t) {
   let i = [18, 29, 37, 55, 63];
   return n.filter(r => i.includes(r.type) ? !1 : (r.type === 3 && r.data
     .oneofKind === "headLine" ? r.data.headLine.label = void 0 : r.type ===
-    28 && r.data.oneofKind === "relates" && (r.data.relates.cards = fn(r
+    28 && r.data.oneofKind === "relates" && (r.data.relates.cards = bn(r
       .data.relates.cards, e, t)), !0))
 }
 
-function fn(n, e, t) {
+function bn(n, e, t) {
   let i = [4, 5, 6, 7, 11];
   return n.filter(r => i.includes(r.relateCardType) || r.cmStock.length || r
-    .basicInfo?.uniqueId ? !1 : (e && r.basicInfo && (r.basicInfo.uri = Ft(r
+    .basicInfo?.uniqueId ? !1 : (e && r.basicInfo && (r.basicInfo.uri = jt(r
       .basicInfo.uri, t)), !0))
 }
-var ut = async (n, e) => {
-  if (n.state.isDanmakuAirborneEffective) return await le(n, 1), e();
+var ht = async (n, e) => {
+  if (n.state.isDanmakuAirborneEffective) return await fe(n, 1), e();
   let t = n.request.bodyBytes,
-    i = t[0] ? F(t.subarray(5)) : t.subarray(5),
-    r = At.fromBinary(i),
+    i = t[0] ? L(t.subarray(5)) : t.subarray(5),
+    r = Ft.fromBinary(i),
     {
       aid: o,
       cid: l
     } = r,
-    a = lt(o);
-  return await Promise.all([le(n, 1), $t(n, a, l)]), e()
-}, Lt = (n, e) => {
-  let t = Ke.fromBinary(n.response.bodyBytes);
+    a = pt(o);
+  return await Promise.all([fe(n, 1), Xt(n, a, l)]), e()
+}, $t = (n, e) => {
+  let t = Ze.fromBinary(n.response.bodyBytes);
   return t.dm = void 0, n.argument.bsb && (n.state
-      .isDanmakuAirborneEffective && t.chronos && Gt(t.chronos, n.state
+      .isDanmakuAirborneEffective && t.chronos && Jt(t.chronos, n.state
         .biliVariant), n.state.segments && n.state.videoDuration && (t
         .videoGuide || (t.videoGuide = {}), t.videoGuide.videoPoint || (t
           .videoGuide.videoPoint = {
             points: [],
             pointPermanent: !0
-          }), t.videoGuide.videoPoint.points = dt(t.videoGuide.videoPoint
+          }), t.videoGuide.videoPoint.points = mt(t.videoGuide.videoPoint
           .points, n.state.segments, n.state.videoDuration), t.videoGuide
-        .videoPoint.pointPermanent = !0)), n.response.bodyBytes = Ke
+        .videoPoint.pointPermanent = !0)), n.response.bodyBytes = Ze
     .toBinary(t), e()
 };
-var Wt = (n, e) => {
-  let t = Xe.fromBinary(n.response.bodyBytes);
+var Gt = (n, e) => {
+  let t = et.fromBinary(n.response.bodyBytes);
   return t.videoGuide = void 0, n.argument.bsb && (n.state
-    .isDanmakuAirborneEffective && t.chronos && Gt(t.chronos, n.state
+    .isDanmakuAirborneEffective && t.chronos && Jt(t.chronos, n.state
       .biliVariant), n.state.segments && n.state.videoDuration && (t
-      .points = dt(t.points, n.state.segments, n.state.videoDuration), t
-      .pointPermanent = !0)), n.response.bodyBytes = Xe.toBinary(t), e()
+      .points = mt(t.points, n.state.segments, n.state.videoDuration), t
+      .pointPermanent = !0)), n.response.bodyBytes = et.toBinary(t), e()
 };
-var _t = async (n, e) => {
-  n.state.isDanmakuAirborneEffective || K();
+var Ht = async (n, e) => {
+  n.state.isDanmakuAirborneEffective || Y();
   let t = n.request.bodyBytes,
-    i = t[0] ? F(t.subarray(5)) : t.subarray(5),
-    r = Dt.fromBinary(i);
-  r.type !== 1 && K();
+    i = t[0] ? L(t.subarray(5)) : t.subarray(5),
+    r = St.fromBinary(i);
+  r.type !== 1 && Y();
   let {
     pid: o,
     oid: l
-  } = r, a = lt(o);
-  if (await Promise.all([le(n, 1), $t(n, a, l)]), n.state.segments)
+  } = r, a = pt(o);
+  if (await Promise.all([fe(n, 1), Xt(n, a, l)]), n.state.segments)
   return e()
-}, jt = (n, e) => {
-  let t = et.fromBinary(n.response.bodyBytes);
-  return n.state.segments && t.elems.push(...pn(n.state.segments)), n
-    .response.bodyBytes = et.toBinary(t), e()
+}, Kt = (n, e) => {
+  let t = ot.fromBinary(n.response.bodyBytes);
+  return n.state.segments && t.elems.push(...gn(n.state.segments)), n
+    .response.bodyBytes = ot.toBinary(t), e()
 };
 
-function pn(n) {
+function gn(n) {
   return n.map((t, i) => {
     let r = BigInt(i + 1),
       o = Math.floor(t[0] * 1e3) + 2e3,
@@ -2794,8 +2811,8 @@
     }
   })
 }
-var qt = (n, e) => {
-  let t = at.fromBinary(n.response.bodyBytes);
+var zt = (n, e) => {
+  let t = ft.fromBinary(n.response.bodyBytes);
   t.cm = void 0, t.mixedCards.length = 0;
   let i = [3, 5];
   if (t.subjectTopCards = t.subjectTopCards.filter(r => !i.includes(r.type)),
@@ -2809,10 +2826,10 @@
         .test(s)
     })
   }
-  return n.response.bodyBytes = at.toBinary(t), e()
+  return n.response.bodyBytes = ft.toBinary(t), e()
 };
-var ct = async (n, e) => (await le(n), e());
-async function le(n, e = 2) {
+var yt = async (n, e) => (await fe(n), e());
+async function fe(n, e = 2) {
   let {
     method: t,
     url: i,
@@ -2822,7 +2839,7 @@
     s = a.indexOf(l.hostname), d = Math.min(s + e, a.length);
   for (let f = s; f < d; f++) {
     l.hostname = a[f];
-    let b = {
+    let w = {
       method: t,
       url: l.toString(),
       headers: r,
@@ -2830,37 +2847,37 @@
       timeout: 3
     };
     try {
-      let y = await n.fetch(b);
-      if (y.status === 200 && y.bodyBytes) {
-        n.response.headers = y.headers, n.response.bodyBytes = y.bodyBytes, n
-          .response.trailers = y.trailers;
+      let h = await n.fetch(w);
+      if (h.status === 200 && h.bodyBytes) {
+        n.response.headers = h.headers, n.response.bodyBytes = h.bodyBytes, n
+          .response.trailers = h.trailers;
         return
       }
       B.info("[Bilibili] Invalid response", {
-        method: b.method,
-        url: b.url,
-        status: y.status,
-        headers: y.headers,
-        body: y.bodyBytes
+        method: w.method,
+        url: w.url,
+        status: h.status,
+        headers: h.headers,
+        body: h.bodyBytes
       })
-    } catch (y) {
-      B.info("[Bilibili]", y, {
-        method: b.method,
-        url: b.url
+    } catch (h) {
+      B.info("[Bilibili]", h, {
+        method: w.method,
+        url: w.url
       })
     }
   }
   B.error("[Bilibili] All hosts failed", {
     method: n.method,
     url: n.request.url
-  }), K(1)
+  }), Y(1)
 }
-async function $t(n, e, t) {
+async function Xt(n, e, t) {
   try {
     let {
       status: i,
       body: r
-    } = await Vt(n, e, t);
+    } = await Lt(n, e, t);
     if (B.debug("[SponsorBlock]", {
         videoId: e,
         status: i,
@@ -2869,14 +2886,14 @@
     let {
       segments: o,
       videoDuration: l
-    } = Ct(r, !n.state.isDanmakuAirborneEffective);
+    } = _t(r, !n.state.isDanmakuAirborneEffective);
     o.length && (n.state.segments = o, n.state.videoDuration = l)
   } catch (i) {
     B.info("[SponsorBlock]", i)
   }
 }
 
-function Gt(n, e) {
+function Jt(n, e) {
   let t = {
       universal: "d13207cab74487d06c6383c92f80f355",
       hd2: "e5a968f1a5055bbe5c12e67b100a6dcb",
@@ -2895,14 +2912,14 @@
     `https://raw.githubusercontent.com/kokoryh/chronos/refs/heads/master/${i}.zip`,
     n.sign = void 0
 }
-var M = new Y({
-  matchPath: gt
+var A = new te({
+  matchPath: It
 });
-M.post("viewunite.v1.View/ViewProgress", J, ut, v, Lt);
-M.post("view.v1.View/ViewProgress", J, ut, v, Wt);
-M.post("v1.DM/DmSegMobile", J, _t, v, jt);
-M.post("viewunite.v1.View/View", ct, v, St);
-M.post("v1.Reply/MainList", ct, v, qt);
-var ft = new X;
-ft.use(ht).use(bt).use(M.routes()).use(M.notFound());
-ft.run();
+A.post("viewunite.v1.View/ViewProgress", ee, ht, C, $t);
+A.post("view.v1.View/ViewProgress", ee, ht, C, Gt);
+A.post("v1.DM/DmSegMobile", ee, Ht, C, Kt);
+A.post("viewunite.v1.View/View", yt, C, qt);
+A.post("v1.Reply/MainList", yt, C, zt);
+var bt = new Q;
+bt.use(Rt).use(kt).use(A.routes()).use(A.notFound());
+bt.run();

```
</details>
- 原始 res/source/kokoryh/js/bilibili.protobuf.response.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,2 +1,2 @@
-// Built at: 2026/12/10 22:23:41
-var X=n=>async(e,t)=>{let i=r=>async()=>{let s=r===n.length?t:n[r];if(s)return await s(e,i(r+1))};return i(0)()};function fe(n){return n instanceof Uint8Array}function vn(n){return typeof n!="object"||n===null?String(n):n instanceof Error?`${n.toString()} ${JSON.stringify({stack:n.stack})}`:Array.isArray(n)?JSON.stringify(n):typeof n.toString=="function"&&n.toString!==Object.prototype.toString?n.toString():JSON.stringify(n)}function An(){let n="";return typeof $environment<"u"&&$environment["device-model"]?n=$environment["device-model"]:typeof $loon<"u"&&(n=$loon),n}function he(n){return $utils.ungzip(n)}var Un=(s=>(s[s.DEBUG=1]="DEBUG",s[s.INFO=2]="INFO",s[s.WARN=3]="WARN",s[s.ERROR=4]="ERROR",s[s.OFF=5]="OFF",s))(Un||{}),P=class{static level=4;static setLevel(e){this.level=Number(e)||Un[e.toUpperCase()]||4}static log(...e){console.log(e.map(t=>vn(t)).join(" "))}static debug(...e){this.level>1||this.log("[DEBUG]",...e)}static info(...e){this.level>2||this.log("[INFO]",...e)}static warn(...e){this.level>3||this.log("[WARN]",...e)}static error(...e){this.level>4||this.log("[ERROR]",...e)}};var z=class extends Error{constructor(t,i=`Process exited with code ${t}`){super(i);this.code=t}code;name="Exit";toString(){return`[${this.name}] ${this.message}`}},Y=class extends Error{name="Abort"};var F=class{static createInstance(){if(typeof $loon<"u")return new ye;if(typeof $task<"u")throw new Error("QuantumultX is not supported");return new $}request;response;state={};argument={};#e;get url(){return this.#e||(this.#e=new URL(this.request.url)),this.#e}get path(){return this.url.pathname}get method(){return this.request.method}constructor(){this.request=this.createRequest(typeof $request<"u"?$request:null),this.response=this.createResponse(typeof $response<"u"?$response:null)}getJSON(e){let t=this.getVal(e);return t?JSON.parse(t):null}setJSON(e,t){this.setVal(e,JSON.stringify(t))}exit(){$done({})}onerror(e){if(e instanceof Y){this.state.type="abort";return}if(this.state.type="exit",e instanceof z){e.code!==0&&P.error(e.toString());return}P.error(e,this.toString())}end(){let e=this.state.type;e==="response"?this.done(this.response):e==="fakeResponse"?this.done({response:this.response}):e==="request"?this.done(this.request):e==="abort"?this.abort():this.exit()}toString(){let{method:e,url:t}=this.request,{status:i,body:r}=this.response;return JSON.stringify({method:e,url:t,status:i,body:r})}},$=class extends F{createRequest(e){return Object.create(e,{bodyBytes:{get(){return this.body},set(t){this.body=t}}})}createResponse(e){return Object.create(e,{bodyBytes:{get(){return this.body},set(t){this.body=t}}})}setupArgument(e){if(Object.assign(this.argument,e),typeof $argument=="string")try{Object.assign(this.argument,JSON.parse($argument))}catch(t){P.log(t)}}getVal(e){return $persistentStore.read(e)}setVal(e,t){$persistentStore.write(t,e)}fetch(e){let{method:t,body:i,timeout:r=5,...s}=e;return new Promise((l,a)=>{$httpClient[t.toLowerCase()]({...s,body:i,"binary-mode":fe(i),timeout:r},(o,d,m)=>{if(o)return a(o);l(this.createResponse({...d,body:m}))})})}notify(e="",t="",i="",r={}){let{openUrl:s,clipboard:l,mediaUrl:a,dismiss:o,sound:d=!0}=r,m={url:s,text:l,"media-url":a,"auto-dismiss":o,sound:d};s?m.action="open-url":l&&(m.action="clipboard"),$notification.post(e,t,i,m)}done(e){$done({...e})}abort(){$done({abort:!0})}},ye=class extends ${createResponse(e){return Object.create(e,{bodyBytes:{get(){return this.body},set(t){this.body=t}},trailers:{get(){return this.h2_trailers},set(t){this.h2_trailers=t}}})}setupArgument(e){super.setupArgument(e),typeof $argument=="object"&&Object.assign(this.argument,$argument)}fetch(e){return e.timeout=(e.timeout??5)*1e3,e.alpn="h2",e.policy&&(e.node=e.policy),super.fetch(e)}notify(e="",t="",i="",r={}){let{openUrl:s,mediaUrl:l,clipboard:a,delay:o}=r,d={openUrl:s,mediaUrl:l,clipboard:a};$notification.post(e,t,i,d,o)}abort(){$done()}};var J=class{middleware=[];use(e){return this.middleware.push(e),this}run(){let e=F.createInstance();X(this.middleware)(e).catch(t=>e.onerror(t)).finally(()=>e.end())}};var Nn=(n,e)=>e().then(()=>{n.state.type="response"});var Dn=async(n,e)=>{let t=n.response.bodyBytes;n.response.bodyBytes=t[0]?he(t.subarray(5)):t.subarray(5),await e(),t=n.response.bodyBytes;let i=t.length,r=new Uint8Array(5+i);r[0]=0,r[1]=i>>>24,r[2]=i>>>16&255,r[3]=i>>>8&255,r[4]=i&255,r.set(t,5),n.response.bodyBytes=r};var En=(n,e)=>(t,i)=>(t.setupArgument(n),e?.switchKeys&&e.switchKeys.forEach(r=>{t.argument[r]=!!(t.argument[r]&&t.argument[r]!=="#")}),P.setLevel(String(t.argument.logLevel)),P.debug("[Argument]",t.argument),i());var On=En({displayUpList:"show",purifyComment:!0,bsb:!0,bsbHost:"bsb.prts.cc",bsbPolicy:"DIRECT",optimizeCdn:!1,cdnHost:""},{switchKeys:["bsb","optimizeCdn"]}),be=(n,e)=>{n.state.biliVariant="universal",n.state.biliVersion=0,n.state.isDanmakuAirborneEffective=!1;let i=(n.request.headers["user-agent"]||"").match(/bili-(?<variant>[^/]+)\/(?<version>\d+)/);return i?.groups&&(n.state.biliVariant=i.groups.variant,n.state.biliVersion=Number(i.groups.version)),n.state.biliVersion<917e5&&(n.state.isDanmakuAirborneEffective=!0),e()};var W=class{path;methods;stack;constructor(e,t,i){this.path=e,this.methods=t,this.stack=i}};var Ei=(n,e)=>e.path===n.path,Mn=(n,e)=>e.request.url.endsWith(n.path);var Z=class{stack=[];matchPath;constructor(e={}){this.matchPath=e.matchPath||Ei}use(...e){return this.register("",[],e)}get(e,...t){return this.register(e,["GET"],t)}post(e,...t){return this.register(e,["POST"],t)}routes(){return(e,t)=>{let i=this.match(e);if(!i.route)return t();e.state.route=!0;let r=i.pathAndMethod.flatMap(s=>s.stack);return X(r)(e,t)}}notFound(){return(e,t)=>t().then(()=>{if(!e.state.route)throw new Error("Unexpected request")})}match(e){let t={path:[],pathAndMethod:[],route:!1};for(let i of this.stack)(i.path===""||this.matchPath(i,e))&&(t.path.push(i),(i.methods.length===0||i.methods.includes(e.method))&&(t.pathAndMethod.push(i),i.methods.length>0&&(t.route=!0)));return t}register(e,t,i){if(Array.isArray(e))for(let r of e)this.stack.push(new W(r,t,i));else this.stack.push(new W(e,t,i));return this}};var f;(function(n){n.symbol=Symbol.for("protobuf-ts/unknown"),n.onRead=(t,i,r,s,l)=>{(e(i)?i[n.symbol]:i[n.symbol]=[]).push({no:r,wireType:s,data:l})},n.onWrite=(t,i,r)=>{for(let{no:s,wireType:l,data:a}of n.list(i))r.tag(s,l).raw(a)},n.list=(t,i)=>{if(e(t)){let r=t[n.symbol];return i?r.filter(s=>s.no==i):r}return[]},n.last=(t,i)=>n.list(t,i).slice(-1)[0];let e=t=>t&&Array.isArray(t[n.symbol])})(f||(f={}));var u;(function(n){n[n.Varint=0]="Varint",n[n.Bit64=1]="Bit64",n[n.LengthDelimited=2]="LengthDelimited",n[n.StartGroup=3]="StartGroup",n[n.EndGroup=4]="EndGroup",n[n.Bit32=5]="Bit32"})(u||(u={}));function Cn(){let n=0,e=0;for(let i=0;i<28;i+=7){let r=this.buf[this.pos++];if(n|=(r&127)<<i,(r&128)==0)return this.assertBounds(),[n,e]}let t=this.buf[this.pos++];if(n|=(t&15)<<28,e=(t&112)>>4,(t&128)==0)return this.assertBounds(),[n,e];for(let i=3;i<=31;i+=7){let r=this.buf[this.pos++];if(e|=(r&127)<<i,(r&128)==0)return this.assertBounds(),[n,e]}throw new Error("invalid varint")}function ee(n,e,t){for(let s=0;s<28;s=s+7){let l=n>>>s,a=!(!(l>>>7)&&e==0),o=(a?l|128:l)&255;if(t.push(o),!a)return}let i=n>>>28&15|(e&7)<<4,r=e>>3!=0;if(t.push((r?i|128:i)&255),!!r){for(let s=3;s<31;s=s+7){let l=e>>>s,a=!!(l>>>7),o=(a?l|128:l)&255;if(t.push(o),!a)return}t.push(e>>>31&1)}}var Q=65536*65536;function ge(n){let e=n[0]=="-";e&&(n=n.slice(1));let t=1e6,i=0,r=0;function s(l,a){let o=Number(n.slice(l,a));r*=t,i=i*t+o,i>=Q&&(r=r+(i/Q|0),i=i%Q)}return s(-24,-18),s(-18,-12),s(-12,-6),s(-6),[e,i,r]}function te(n,e){if(e>>>0<=2097151)return""+(Q*e+(n>>>0));let t=n&16777215,i=(n>>>24|e<<8)>>>0&16777215,r=e>>16&65535,s=t+i*6777216+r*6710656,l=i+r*8147497,a=r*2,o=1e7;s>=o&&(l+=Math.floor(s/o),s%=o),l>=o&&(a+=Math.floor(l/o),l%=o);function d(m,g){let k=m?String(m):"";return g?"0000000".slice(k.length)+k:k}return d(a,0)+d(l,a)+d(s,1)}function we(n,e){if(n>=0){for(;n>127;)e.push(n&127|128),n=n>>>7;e.push(n)}else{for(let t=0;t<9;t++)e.push(n&127|128),n=n>>7;e.push(1)}}function Sn(){let n=this.buf[this.pos++],e=n&127;if((n&128)==0)return this.assertBounds(),e;if(n=this.buf[this.pos++],e|=(n&127)<<7,(n&128)==0)return this.assertBounds(),e;if(n=this.buf[this.pos++],e|=(n&127)<<14,(n&128)==0)return this.assertBounds(),e;if(n=this.buf[this.pos++],e|=(n&127)<<21,(n&128)==0)return this.assertBounds(),e;n=this.buf[this.pos++],e|=(n&15)<<28;for(let t=5;(n&128)!==0&&t<10;t++)n=this.buf[this.pos++];if((n&128)!=0)throw new Error("invalid varint");return this.assertBounds(),e>>>0}var y;function Oi(){let n=new DataView(new ArrayBuffer(8));y=globalThis.BigInt!==void 0&&typeof n.getBigInt64=="function"&&typeof n.getBigUint64=="function"&&typeof n.setBigInt64=="function"&&typeof n.setBigUint64=="function"?{MIN:BigInt("-9223372036854775808"),MAX:BigInt("9223372036854775807"),UMIN:BigInt("0"),UMAX:BigInt("18446744073709551615"),C:BigInt,V:n}:void 0}Oi();function Ln(n){if(!n)throw new Error("BigInt unavailable, see https://github.com/timostamm/protobuf-ts/blob/v1.0.8/MANUAL.md#bigint-support")}var _n=/^-?[0-9]+$/,ie=4294967296,ne=2147483648,re=class{constructor(e,t){this.lo=e|0,this.hi=t|0}isZero(){return this.lo==0&&this.hi==0}toNumber(){let e=this.hi*ie+(this.lo>>>0);if(!Number.isSafeInteger(e))throw new Error("cannot convert to safe number");return e}},B=class n extends re{static from(e){if(y)switch(typeof e){case"string":if(e=="0")return this.ZERO;if(e=="")throw new Error("string is no integer");e=y.C(e);case"number":if(e===0)return this.ZERO;e=y.C(e);case"bigint":if(!e)return this.ZERO;if(e<y.UMIN)throw new Error("signed value for ulong");if(e>y.UMAX)throw new Error("ulong too large");return y.V.setBigUint64(0,e,!0),new n(y.V.getInt32(0,!0),y.V.getInt32(4,!0))}else switch(typeof e){case"string":if(e=="0")return this.ZERO;if(e=e.trim(),!_n.test(e))throw new Error("string is no integer");let[t,i,r]=ge(e);if(t)throw new Error("signed value for ulong");return new n(i,r);case"number":if(e==0)return this.ZERO;if(!Number.isSafeInteger(e))throw new Error("number is no integer");if(e<0)throw new Error("signed value for ulong");return new n(e,e/ie)}throw new Error("unknown value "+typeof e)}toString(){return y?this.toBigInt().toString():te(this.lo,this.hi)}toBigInt(){return Ln(y),y.V.setInt32(0,this.lo,!0),y.V.setInt32(4,this.hi,!0),y.V.getBigUint64(0,!0)}};B.ZERO=new B(0,0);var x=class n extends re{static from(e){if(y)switch(typeof e){case"string":if(e=="0")return this.ZERO;if(e=="")throw new Error("string is no integer");e=y.C(e);case"number":if(e===0)return this.ZERO;e=y.C(e);case"bigint":if(!e)return this.ZERO;if(e<y.MIN)throw new Error("signed long too small");if(e>y.MAX)throw new Error("signed long too large");return y.V.setBigInt64(0,e,!0),new n(y.V.getInt32(0,!0),y.V.getInt32(4,!0))}else switch(typeof e){case"string":if(e=="0")return this.ZERO;if(e=e.trim(),!_n.test(e))throw new Error("string is no integer");let[t,i,r]=ge(e);if(t){if(r>ne||r==ne&&i!=0)throw new Error("signed long too small")}else if(r>=ne)throw new Error("signed long too large");let s=new n(i,r);return t?s.negate():s;case"number":if(e==0)return this.ZERO;if(!Number.isSafeInteger(e))throw new Error("number is no integer");return e>0?new n(e,e/ie):new n(-e,-e/ie).negate()}throw new Error("unknown value "+typeof e)}isNegative(){return(this.hi&ne)!==0}negate(){let e=~this.hi,t=this.lo;return t?t=~t+1:e+=1,new n(t,e)}toString(){if(y)return this.toBigInt().toString();if(this.isNegative()){let e=this.negate();return"-"+te(e.lo,e.hi)}return te(this.lo,this.hi)}toBigInt(){return Ln(y),y.V.setInt32(0,this.lo,!0),y.V.setInt32(4,this.hi,!0),y.V.getBigInt64(0,!0)}};x.ZERO=new x(0,0);var Fn={readUnknownField:!0,readerFactory:n=>new Re(n)};function Wn(n){return n?Object.assign(Object.assign({},Fn),n):Fn}var Re=class{constructor(e,t){this.varint64=Cn,this.uint32=Sn,this.buf=e,this.len=e.length,this.pos=0,this.view=new DataView(e.buffer,e.byteOffset,e.byteLength),this.textDecoder=t??new TextDecoder("utf-8",{fatal:!0,ignoreBOM:!0})}tag(){let e=this.uint32(),t=e>>>3,i=e&7;if(t<=0||i<0||i>5)throw new Error("illegal tag: field no "+t+" wire type "+i);return[t,i]}skip(e){let t=this.pos;switch(e){case u.Varint:for(;this.buf[this.pos++]&128;);break;case u.Bit64:this.pos+=4;case u.Bit32:this.pos+=4;break;case u.LengthDelimited:let i=this.uint32();this.pos+=i;break;case u.StartGroup:let r;for(;(r=this.tag()[1])!==u.EndGroup;)this.skip(r);break;default:throw new Error("cant skip wire type "+e)}return this.assertBounds(),this.buf.subarray(t,this.pos)}assertBounds(){if(this.pos>this.len)throw new RangeError("premature EOF")}int32(){return this.uint32()|0}sint32(){let e=this.uint32();return e>>>1^-(e&1)}int64(){return new x(...this.varint64())}uint64(){return new B(...this.varint64())}sint64(){let[e,t]=this.varint64(),i=-(e&1);return e=(e>>>1|(t&1)<<31)^i,t=t>>>1^i,new x(e,t)}bool(){let[e,t]=this.varint64();return e!==0||t!==0}fixed32(){return this.view.getUint32((this.pos+=4)-4,!0)}sfixed32(){return this.view.getInt32((this.pos+=4)-4,!0)}fixed64(){return new B(this.sfixed32(),this.sfixed32())}sfixed64(){return new x(this.sfixed32(),this.sfixed32())}float(){return this.view.getFloat32((this.pos+=4)-4,!0)}double(){return this.view.getFloat64((this.pos+=8)-8,!0)}bytes(){let e=this.uint32(),t=this.pos;return this.pos+=e,this.assertBounds(),this.buf.subarray(t,t+e)}string(){return this.textDecoder.decode(this.bytes())}};function M(n,e){if(!n)throw new Error(e)}var Mi=34028234663852886e22,Ci=-34028234663852886e22,Si=4294967295,Li=2147483647,_i=-2147483648;function se(n){if(typeof n!="number")throw new Error("invalid int 32: "+typeof n);if(!Number.isInteger(n)||n>Li||n<_i)throw new Error("invalid int 32: "+n)}function ke(n){if(typeof n!="number")throw new Error("invalid uint 32: "+typeof n);if(!Number.isInteger(n)||n>Si||n<0)throw new Error("invalid uint 32: "+n)}function jn(n){if(typeof n!="number")throw new Error("invalid float 32: "+typeof n);if(Number.isFinite(n)&&(n>Mi||n<Ci))throw new Error("invalid float 32: "+n)}var qn={writeUnknownFields:!0,writerFactory:()=>new xe};function Kn(n){return n?Object.assign(Object.assign({},qn),n):qn}var xe=class{constructor(e){this.stack=[],this.textEncoder=e??new TextEncoder,this.chunks=[],this.buf=[]}finish(){this.chunks.push(new Uint8Array(this.buf));let e=0;for(let r=0;r<this.chunks.length;r++)e+=this.chunks[r].length;let t=new Uint8Array(e),i=0;for(let r=0;r<this.chunks.length;r++)t.set(this.chunks[r],i),i+=this.chunks[r].length;return this.chunks=[],t}fork(){return this.stack.push({chunks:this.chunks,buf:this.buf}),this.chunks=[],this.buf=[],this}join(){let e=this.finish(),t=this.stack.pop();if(!t)throw new Error("invalid state, fork stack empty");return this.chunks=t.chunks,this.buf=t.buf,this.uint32(e.byteLength),this.raw(e)}tag(e,t){return this.uint32((e<<3|t)>>>0)}raw(e){return this.buf.length&&(this.chunks.push(new Uint8Array(this.buf)),this.buf=[]),this.chunks.push(e),this}uint32(e){for(ke(e);e>127;)this.buf.push(e&127|128),e=e>>>7;return this.buf.push(e),this}int32(e){return se(e),we(e,this.buf),this}bool(e){return this.buf.push(e?1:0),this}bytes(e){return this.uint32(e.byteLength),this.raw(e)}string(e){let t=this.textEncoder.encode(e);return this.uint32(t.byteLength),this.raw(t)}float(e){jn(e);let t=new Uint8Array(4);return new DataView(t.buffer).setFloat32(0,e,!0),this.raw(t)}double(e){let t=new Uint8Array(8);return new DataView(t.buffer).setFloat64(0,e,!0),this.raw(t)}fixed32(e){ke(e);let t=new Uint8Array(4);return new DataView(t.buffer).setUint32(0,e,!0),this.raw(t)}sfixed32(e){se(e);let t=new Uint8Array(4);return new DataView(t.buffer).setInt32(0,e,!0),this.raw(t)}sint32(e){return se(e),e=(e<<1^e>>31)>>>0,we(e,this.buf),this}sfixed64(e){let t=new Uint8Array(8),i=new DataView(t.buffer),r=x.from(e);return i.setInt32(0,r.lo,!0),i.setInt32(4,r.hi,!0),this.raw(t)}fixed64(e){let t=new Uint8Array(8),i=new DataView(t.buffer),r=B.from(e);return i.setInt32(0,r.lo,!0),i.setInt32(4,r.hi,!0),this.raw(t)}int64(e){let t=x.from(e);return ee(t.lo,t.hi,this.buf),this}sint64(e){let t=x.from(e),i=t.hi>>31,r=t.lo<<1^i,s=(t.hi<<1|t.lo>>>31)^i;return ee(r,s,this.buf),this}uint64(e){let t=B.from(e);return ee(t.lo,t.hi,this.buf),this}};var oe=Symbol.for("protobuf-ts/message-type");function Ie(n){let e=!1,t=[];for(let i=0;i<n.length;i++){let r=n.charAt(i);r=="_"?e=!0:/\d/.test(r)?(t.push(r),e=!0):e?(t.push(r.toUpperCase()),e=!1):i==0?t.push(r.toLowerCase()):t.push(r)}return t.join("")}var p;(function(n){n[n.DOUBLE=1]="DOUBLE",n[n.FLOAT=2]="FLOAT",n[n.INT64=3]="INT64",n[n.UINT64=4]="UINT64",n[n.INT32=5]="INT32",n[n.FIXED64=6]="FIXED64",n[n.FIXED32=7]="FIXED32",n[n.BOOL=8]="BOOL",n[n.STRING=9]="STRING",n[n.BYTES=12]="BYTES",n[n.UINT32=13]="UINT32",n[n.SFIXED32=15]="SFIXED32",n[n.SFIXED64=16]="SFIXED64",n[n.SINT32=17]="SINT32",n[n.SINT64=18]="SINT64"})(p||(p={}));var A;(function(n){n[n.BIGINT=0]="BIGINT",n[n.STRING=1]="STRING",n[n.NUMBER=2]="NUMBER"})(A||(A={}));var j;(function(n){n[n.NO=0]="NO",n[n.PACKED=1]="PACKED",n[n.UNPACKED=2]="UNPACKED"})(j||(j={}));function Gn(n){var e,t,i,r;return n.localName=(e=n.localName)!==null&&e!==void 0?e:Ie(n.name),n.jsonName=(t=n.jsonName)!==null&&t!==void 0?t:Ie(n.name),n.repeat=(i=n.repeat)!==null&&i!==void 0?i:j.NO,n.opt=(r=n.opt)!==null&&r!==void 0?r:n.repeat||n.oneof?!1:n.kind=="message",n}function U(n,e){switch(e){case A.BIGINT:return n.toBigInt();case A.NUMBER:return n.toNumber();default:return n.toString()}}function q(n,e=A.STRING){switch(n){case p.BOOL:return!1;case p.UINT64:case p.FIXED64:return U(B.ZERO,e);case p.INT64:case p.SFIXED64:case p.SINT64:return U(x.ZERO,e);case p.DOUBLE:case p.FLOAT:return 0;case p.BYTES:return new Uint8Array(0);case p.STRING:return"";default:return 0}}var ae=class{constructor(e){this.info=e}prepare(){var e;if(!this.fieldNoToField){let t=(e=this.info.fields)!==null&&e!==void 0?e:[];this.fieldNoToField=new Map(t.map(i=>[i.no,i]))}}read(e,t,i,r){this.prepare();let s=r===void 0?e.len:e.pos+r;for(;e.pos<s;){let[l,a]=e.tag(),o=this.fieldNoToField.get(l);if(!o){let k=i.readUnknownField;if(k=="throw")throw new Error(`Unknown field ${l} (wire type ${a}) for ${this.info.typeName}`);let E=e.skip(a);k!==!1&&(k===!0?f.onRead:k)(this.info.typeName,t,l,a,E);continue}let d=t,m=o.repeat,g=o.localName;switch(o.oneof&&(d=d[o.oneof],d.oneofKind!==g&&(d=t[o.oneof]={oneofKind:g})),o.kind){case"scalar":case"enum":let k=o.kind=="enum"?p.INT32:o.T,E=o.kind=="scalar"?o.L:void 0;if(m){let I=d[g];if(a==u.LengthDelimited&&k!=p.STRING&&k!=p.BYTES){let V=e.uint32()+e.pos;for(;e.pos<V;)I.push(this.scalar(e,k,E))}else I.push(this.scalar(e,k,E))}else d[g]=this.scalar(e,k,E);break;case"message":if(m){let I=d[g],V=o.T().internalBinaryRead(e,e.uint32(),i);I.push(V)}else d[g]=o.T().internalBinaryRead(e,e.uint32(),i,d[g]);break;case"map":let[h,b]=this.mapEntry(o,e,i);d[g][h]=b;break}}}mapEntry(e,t,i){let r=t.uint32(),s=t.pos+r,l,a;for(;t.pos<s;){let[o,d]=t.tag();switch(o){case 1:e.K==p.BOOL?l=t.bool().toString():l=this.scalar(t,e.K,A.STRING);break;case 2:switch(e.V.kind){case"scalar":a=this.scalar(t,e.V.T,e.V.L);break;case"enum":a=t.int32();break;case"message":a=e.V.T().internalBinaryRead(t,t.uint32(),i);break}break;default:throw new Error(`Unknown field ${o} (wire type ${d}) in map entry for ${this.info.typeName}#${e.name}`)}}if(l===void 0){let o=q(e.K);l=e.K==p.BOOL?o.toString():o}if(a===void 0)switch(e.V.kind){case"scalar":a=q(e.V.T,e.V.L);break;case"enum":a=0;break;case"message":a=e.V.T().create();break}return[l,a]}scalar(e,t,i){switch(t){case p.INT32:return e.int32();case p.STRING:return e.string();case p.BOOL:return e.bool();case p.DOUBLE:return e.double();case p.FLOAT:return e.float();case p.INT64:return U(e.int64(),i);case p.UINT64:return U(e.uint64(),i);case p.FIXED64:return U(e.fixed64(),i);case p.FIXED32:return e.fixed32();case p.BYTES:return e.bytes();case p.UINT32:return e.uint32();case p.SFIXED32:return e.sfixed32();case p.SFIXED64:return U(e.sfixed64(),i);case p.SINT32:return e.sint32();case p.SINT64:return U(e.sint64(),i)}}};var le=class{constructor(e){this.info=e}prepare(){if(!this.fields){let e=this.info.fields?this.info.fields.concat():[];this.fields=e.sort((t,i)=>t.no-i.no)}}write(e,t,i){this.prepare();for(let s of this.fields){let l,a,o=s.repeat,d=s.localName;if(s.oneof){let m=e[s.oneof];if(m.oneofKind!==d)continue;l=m[d],a=!0}else l=e[d],a=!1;switch(s.kind){case"scalar":case"enum":let m=s.kind=="enum"?p.INT32:s.T;if(o)if(M(Array.isArray(l)),o==j.PACKED)this.packed(t,m,s.no,l);else for(let g of l)this.scalar(t,m,s.no,g,!0);else l===void 0?M(s.opt):this.scalar(t,m,s.no,l,a||s.opt);break;case"message":if(o){M(Array.isArray(l));for(let g of l)this.message(t,i,s.T(),s.no,g)}else this.message(t,i,s.T(),s.no,l);break;case"map":M(typeof l=="object"&&l!==null);for(let[g,k]of Object.entries(l))this.mapEntry(t,i,s,g,k);break}}let r=i.writeUnknownFields;r!==!1&&(r===!0?f.onWrite:r)(this.info.typeName,e,t)}mapEntry(e,t,i,r,s){e.tag(i.no,u.LengthDelimited),e.fork();let l=r;switch(i.K){case p.INT32:case p.FIXED32:case p.UINT32:case p.SFIXED32:case p.SINT32:l=Number.parseInt(r);break;case p.BOOL:M(r=="true"||r=="false"),l=r=="true";break}switch(this.scalar(e,i.K,1,l,!0),i.V.kind){case"scalar":this.scalar(e,i.V.T,2,s,!0);break;case"enum":this.scalar(e,p.INT32,2,s,!0);break;case"message":this.message(e,t,i.V.T(),2,s);break}e.join()}message(e,t,i,r,s){s!==void 0&&(i.internalBinaryWrite(s,e.tag(r,u.LengthDelimited).fork(),t),e.join())}scalar(e,t,i,r,s){let[l,a,o]=this.scalarInfo(t,r);(!o||s)&&(e.tag(i,l),e[a](r))}packed(e,t,i,r){if(!r.length)return;M(t!==p.BYTES&&t!==p.STRING),e.tag(i,u.LengthDelimited),e.fork();let[,s]=this.scalarInfo(t);for(let l=0;l<r.length;l++)e[s](r[l]);e.join()}scalarInfo(e,t){let i=u.Varint,r,s=t===void 0,l=t===0;switch(e){case p.INT32:r="int32";break;case p.STRING:l=s||!t.length,i=u.LengthDelimited,r="string";break;case p.BOOL:l=t===!1,r="bool";break;case p.UINT32:r="uint32";break;case p.DOUBLE:i=u.Bit64,r="double";break;case p.FLOAT:i=u.Bit32,r="float";break;case p.INT64:l=s||x.from(t).isZero(),r="int64";break;case p.UINT64:l=s||B.from(t).isZero(),r="uint64";break;case p.FIXED64:l=s||B.from(t).isZero(),i=u.Bit64,r="fixed64";break;case p.BYTES:l=s||!t.byteLength,i=u.LengthDelimited,r="bytes";break;case p.FIXED32:i=u.Bit32,r="fixed32";break;case p.SFIXED32:i=u.Bit32,r="sfixed32";break;case p.SFIXED64:l=s||x.from(t).isZero(),i=u.Bit64,r="sfixed64";break;case p.SINT32:r="sint32";break;case p.SINT64:l=s||x.from(t).isZero(),r="sint64";break}return[i,r,s||l]}};function Hn(n){let e=n.messagePrototype?Object.create(n.messagePrototype):Object.defineProperty({},oe,{value:n});for(let t of n.fields){let i=t.localName;if(!t.opt)if(t.oneof)e[t.oneof]={oneofKind:void 0};else if(t.repeat)e[i]=[];else switch(t.kind){case"scalar":e[i]=q(t.T,t.L);break;case"enum":e[i]=0;break;case"map":e[i]={};break}}return e}function w(n,e,t){let i,r=t,s;for(let l of n.fields){let a=l.localName;if(l.oneof){let o=r[l.oneof];if(o?.oneofKind==null)continue;if(i=o[a],s=e[l.oneof],s.oneofKind=o.oneofKind,i==null){delete s[a];continue}}else if(i=r[a],s=e,i==null)continue;switch(l.repeat&&(s[a].length=i.length),l.kind){case"scalar":case"enum":if(l.repeat)for(let d=0;d<i.length;d++)s[a][d]=i[d];else s[a]=i;break;case"message":let o=l.T();if(l.repeat)for(let d=0;d<i.length;d++)s[a][d]=o.create(i[d]);else s[a]===void 0?s[a]=o.create(i):o.mergePartial(s[a],i);break;case"map":switch(l.V.kind){case"scalar":case"enum":Object.assign(s[a],i);break;case"message":let d=l.V.T();for(let m of Object.keys(i))s[a][m]=d.create(i[m]);break}break}}}var Xn=Object.getOwnPropertyDescriptors(Object.getPrototypeOf({})),Fi=Xn[oe]={},c=class{constructor(e,t,i){this.defaultCheckDepth=16,this.typeName=e,this.fields=t.map(Gn),this.options=i??{},Fi.value=this,this.messagePrototype=Object.create(null,Xn),this.refBinReader=new ae(this),this.refBinWriter=new le(this)}create(e){let t=Hn(this);return e!==void 0&&w(this,t,e),t}fromBinary(e,t){let i=Wn(t);return this.internalBinaryRead(i.readerFactory(e),e.byteLength,i)}toBinary(e,t){let i=Kn(t);return this.internalBinaryWrite(e,i.writerFactory(),i).finish()}internalBinaryWrite(e,t,i){return this.refBinWriter.write(e,t,i),t}internalBinaryRead(e,t,i,r){let s=r??this.create();return this.refBinReader.read(e,s,i,t),s}};var Be=class extends c{constructor(){super("bilibili.playershared.VodInfo",[{no:5,name:"stream_list",kind:"message",repeat:2,T:()=>de},{no:6,name:"dash_audio",kind:"message",repeat:2,T:()=>K},{no:7,name:"dolby",kind:"message",T:()=>Le},{no:9,name:"loss_less_item",kind:"message",T:()=>_e},{no:14,name:"solution",kind:"map",K:9,V:{kind:"message",T:()=>Ki}}])}},zn=new Be,Pe=class extends c{constructor(){super("bilibili.playershared.Stream",[{no:2,name:"dash_video",kind:"message",oneof:"content",T:()=>Yn},{no:3,name:"segment_video",kind:"message",oneof:"content",T:()=>Wi},{no:4,name:"multi_dash_video",kind:"message",oneof:"content",T:()=>qi}])}},de=new Pe;var Ve=class extends c{constructor(){super("bilibili.playershared.DashVideo",[{no:1,name:"base_url",kind:"scalar",T:9},{no:2,name:"backup_url",kind:"scalar",repeat:2,T:9}])}},Yn=new Ve,Te=class extends c{constructor(){super("bilibili.playershared.SegmentVideo",[{no:1,name:"segment",kind:"message",repeat:2,T:()=>ji}])}},Wi=new Te,ve=class extends c{constructor(){super("bilibili.playershared.ResponseUrl",[{no:4,name:"base_url",kind:"scalar",T:9},{no:5,name:"backup_url",kind:"scalar",repeat:2,T:9}])}},ji=new ve,Ae=class extends c{constructor(){super("bilibili.playershared.MultiDashVideo",[{no:1,name:"dash_videos",kind:"message",repeat:2,T:()=>Yn}])}},qi=new Ae,Ue=class extends c{constructor(){super("bilibili.playershared.DashItem",[{no:2,name:"base_url",kind:"scalar",T:9},{no:3,name:"backup_url",kind:"scalar",repeat:2,T:9}])}},K=new Ue,Ne=class extends c{constructor(){super("bilibili.playershared.DolbyItem",[{no:2,name:"audio",kind:"message",repeat:2,T:()=>K}])}},Le=new Ne,De=class extends c{constructor(){super("bilibili.playershared.LossLessItem",[{no:1,name:"is_lossless_audio",kind:"scalar",T:8},{no:2,name:"audio",kind:"message",T:()=>K},{no:3,name:"need_vip",kind:"scalar",T:8}])}},_e=new De,Ee=class extends c{constructor(){super("bilibili.playershared.StreamSolution",[{no:1,name:"stream_list",kind:"message",repeat:2,T:()=>de}])}},Ki=new Ee,Oe=class extends c{constructor(){super("bilibili.playershared.PlayArcConf",[{no:1,name:"arc_confs",kind:"map",K:5,V:{kind:"message",T:()=>ce}}])}},$n=new Oe,Me=class extends c{constructor(){super("bilibili.playershared.ArcConf",[{no:1,name:"is_support",kind:"scalar",T:8},{no:2,name:"disabled",kind:"scalar",T:8},{no:3,name:"extra_content",kind:"message",T:()=>Gi},{no:4,name:"unsupport_scene",kind:"scalar",repeat:2,T:12}])}},ce=new Me,Ce=class extends c{constructor(){super("bilibili.playershared.ExtraContent",[{no:1,name:"disable_reason",kind:"scalar",T:9},{no:2,name:"disable_code",kind:"scalar",T:3,L:0}])}},Gi=new Ce;var Se=class extends c{constructor(){super("bilibili.playershared.ViewInfo",[{no:2,name:"prompt_bar",kind:"scalar",opt:!0,T:12}])}},Jn=new Se;var Fe=class extends c{constructor(){super("bilibili.app.playerunite.v1.PlayViewUniteReply",[{no:1,name:"vod_info",kind:"message",T:()=>zn},{no:2,name:"play_arc_conf",kind:"message",T:()=>$n},{no:9,name:"view_info",kind:"message",T:()=>Jn}])}},We=new Fe;var je=class extends c{constructor(){super("bilibili.app.playurl.v1.PlayViewReply",[{no:1,name:"video_info",kind:"message",T:()=>Hi},{no:5,name:"play_arc",kind:"message",T:()=>Xi}])}},Ge=new je,qe=class extends c{constructor(){super("bilibili.app.playurl.v1.VideoInfo",[{no:5,name:"stream_list",kind:"message",repeat:2,T:()=>de},{no:6,name:"dash_audio",kind:"message",repeat:2,T:()=>K},{no:7,name:"dolby",kind:"message",T:()=>Le},{no:9,name:"loss_less_item",kind:"message",T:()=>_e}])}},Hi=new qe,Ke=class extends c{constructor(){super("bilibili.app.playurl.v1.PlayArcConf",[{no:1,name:"background_play_conf",kind:"message",T:()=>ce},{no:3,name:"cast_conf",kind:"message",T:()=>ce}])}},Xi=new Ke;var He=class extends c{constructor(){super("bilibili.pgc.gateway.player.v2.PlayViewReply",[{no:5,name:"view_info",kind:"message",T:()=>zi},{no:6,name:"play_ext_conf",kind:"message",T:()=>Yi}])}},$e=new He,Xe=class extends c{constructor(){super("bilibili.pgc.gateway.player.v2.ViewInfo",[{no:8,name:"try_watch_prompt_bar",kind:"scalar",opt:!0,T:12}])}},zi=new Xe,ze=class extends c{constructor(){super("bilibili.pgc.gateway.player.v2.PlayAbilityExtConf",[{no:1,name:"allow_close_subtitle",kind:"scalar",T:8},{no:3,name:"cast_tips",kind:"message",T:()=>$i}])}},Yi=new ze,Ye=class extends c{constructor(){super("bilibili.pgc.gateway.player.v2.CastTips",[{no:1,name:"code",kind:"scalar",T:5},{no:2,name:"message",kind:"scalar",T:9}])}},$i=new Ye;var Zn=(t=>(t[t.TAB_NONE=0]="TAB_NONE",t[t.TAB_INTRODUCTION=1]="TAB_INTRODUCTION",t))(Zn||{}),Pt=(o=>(o[o.UNKNOWN=0]="UNKNOWN",o[o.UGC_HEADLINE=3]="UGC_HEADLINE",o[o.ACTIVITY=18]="ACTIVITY",o[o.RELATED_RECOMMEND=28]="RELATED_RECOMMEND",o[o.PAY_BAR=29]="PAY_BAR",o[o.SPECIALTAG=37]="SPECIALTAG",o[o.MERCHANDISE=55]="MERCHANDISE",o[o.VIDEO_MENTIONS=63]="VIDEO_MENTIONS",o))(Pt||{}),Vt=(a=>(a[a.CARD_TYPE_UNKNOWN=0]="CARD_TYPE_UNKNOWN",a[a.AV=1]="AV",a[a.GAME=4]="GAME",a[a.CM_TYPE=5]="CM_TYPE",a[a.LIVE=6]="LIVE",a[a.AI_RECOMMEND=7]="AI_RECOMMEND",a[a.COURSE=11]="COURSE",a))(Vt||{}),at=class extends c{constructor(){super("bilibili.app.viewunite.v1.ViewReply",[{no:3,name:"req_user",kind:"message",T:()=>Je},{no:5,name:"tab",kind:"message",T:()=>Ze},{no:7,name:"cm",kind:"scalar",opt:!0,T:12}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return e!==void 0&&w(this,t,e),t}internalBinaryRead(e,t,i,r){let s=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,o]=e.tag();switch(a){case 3:s.reqUser=Je.internalBinaryRead(e,e.uint32(),i,s.reqUser);break;case 5:s.tab=Ze.internalBinaryRead(e,e.uint32(),i,s.tab);break;case 7:s.cm=e.bytes();break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${o}) for ${this.typeName}`);let m=e.skip(o);d!==!1&&(d===!0?f.onRead:d)(this.typeName,s,a,o,m)}}return s}internalBinaryWrite(e,t,i){e.reqUser&&Je.internalBinaryWrite(e.reqUser,t.tag(3,u.LengthDelimited).fork(),i).join(),e.tab&&Ze.internalBinaryWrite(e.tab,t.tag(5,u.LengthDelimited).fork(),i).join(),e.cm!==void 0&&t.tag(7,u.LengthDelimited).bytes(e.cm);let r=i.writeUnknownFields;return r!==!1&&(r==!0?f.onWrite:r)(this.typeName,e,t),t}},Tt=new at,lt=class extends c{constructor(){super("bilibili.app.viewunite.v1.ReqUser",[{no:7,name:"elec_plus_btn",kind:"scalar",opt:!0,T:12}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return e!==void 0&&w(this,t,e),t}internalBinaryRead(e,t,i,r){let s=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,o]=e.tag();switch(a){case 7:s.elecPlusBtn=e.bytes();break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${o}) for ${this.typeName}`);let m=e.skip(o);d!==!1&&(d===!0?f.onRead:d)(this.typeName,s,a,o,m)}}return s}internalBinaryWrite(e,t,i){e.elecPlusBtn!==void 0&&t.tag(7,u.LengthDelimited).bytes(e.elecPlusBtn);let r=i.writeUnknownFields;return r!==!1&&(r==!0?f.onWrite:r)(this.typeName,e,t),t}},Je=new lt,dt=class extends c{constructor(){super("bilibili.app.viewunite.v1.Tab",[{no:1,name:"tab_module",kind:"message",repeat:2,T:()=>Qe}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return t.tabModule=[],e!==void 0&&w(this,t,e),t}internalBinaryRead(e,t,i,r){let s=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,o]=e.tag();switch(a){case 1:s.tabModule.push(Qe.internalBinaryRead(e,e.uint32(),i));break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${o}) for ${this.typeName}`);let m=e.skip(o);d!==!1&&(d===!0?f.onRead:d)(this.typeName,s,a,o,m)}}return s}internalBinaryWrite(e,t,i){for(let s=0;s<e.tabModule.length;s++)Qe.internalBinaryWrite(e.tabModule[s],t.tag(1,u.LengthDelimited).fork(),i).join();let r=i.writeUnknownFields;return r!==!1&&(r==!0?f.onWrite:r)(this.typeName,e,t),t}},Ze=new dt,ct=class extends c{constructor(){super("bilibili.app.viewunite.v1.TabModule",[{no:1,name:"tab_type",kind:"enum",T:()=>["bilibili.app.viewunite.v1.TabType",Zn]},{no:2,name:"introduction",kind:"message",oneof:"tab",T:()=>et}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return t.tabType=0,t.tab={oneofKind:void 0},e!==void 0&&w(this,t,e),t}internalBinaryRead(e,t,i,r){let s=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,o]=e.tag();switch(a){case 1:s.tabType=e.int32();break;case 2:s.tab={oneofKind:"introduction",introduction:et.internalBinaryRead(e,e.uint32(),i,s.tab.introduction)};break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${o}) for ${this.typeName}`);let m=e.skip(o);d!==!1&&(d===!0?f.onRead:d)(this.typeName,s,a,o,m)}}return s}internalBinaryWrite(e,t,i){e.tabType!==0&&t.tag(1,u.Varint).int32(e.tabType),e.tab.oneofKind==="introduction"&&et.internalBinaryWrite(e.tab.introduction,t.tag(2,u.LengthDelimited).fork(),i).join();let r=i.writeUnknownFields;return r!==!1&&(r==!0?f.onWrite:r)(this.typeName,e,t),t}},Qe=new ct,ut=class extends c{constructor(){super("bilibili.app.viewunite.v1.IntroductionTab",[{no:2,name:"modules",kind:"message",repeat:2,T:()=>S}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return t.modules=[],e!==void 0&&w(this,t,e),t}internalBinaryRead(e,t,i,r){let s=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,o]=e.tag();switch(a){case 2:s.modules.push(S.internalBinaryRead(e,e.uint32(),i));break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${o}) for ${this.typeName}`);let m=e.skip(o);d!==!1&&(d===!0?f.onRead:d)(this.typeName,s,a,o,m)}}return s}internalBinaryWrite(e,t,i){for(let s=0;s<e.modules.length;s++)S.internalBinaryWrite(e.modules[s],t.tag(2,u.LengthDelimited).fork(),i).join();let r=i.writeUnknownFields;return r!==!1&&(r==!0?f.onWrite:r)(this.typeName,e,t),t}},et=new ut,pt=class extends c{constructor(){super("bilibili.app.viewunite.v1.Module",[{no:1,name:"type",kind:"enum",T:()=>["bilibili.app.viewunite.v1.ModuleType",Pt]},{no:5,name:"head_line",kind:"message",oneof:"data",T:()=>tt},{no:22,name:"relates",kind:"message",oneof:"data",T:()=>nt}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return t.type=0,t.data={oneofKind:void 0},e!==void 0&&w(this,t,e),t}internalBinaryRead(e,t,i,r){let s=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,o]=e.tag();switch(a){case 1:s.type=e.int32();break;case 5:s.data={oneofKind:"headLine",headLine:tt.internalBinaryRead(e,e.uint32(),i,s.data.headLine)};break;case 22:s.data={oneofKind:"relates",relates:nt.internalBinaryRead(e,e.uint32(),i,s.data.relates)};break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${o}) for ${this.typeName}`);let m=e.skip(o);d!==!1&&(d===!0?f.onRead:d)(this.typeName,s,a,o,m)}}return s}internalBinaryWrite(e,t,i){e.type!==0&&t.tag(1,u.Varint).int32(e.type),e.data.oneofKind==="headLine"&&tt.internalBinaryWrite(e.data.headLine,t.tag(5,u.LengthDelimited).fork(),i).join(),e.data.oneofKind==="relates"&&nt.internalBinaryWrite(e.data.relates,t.tag(22,u.LengthDelimited).fork(),i).join();let r=i.writeUnknownFields;return r!==!1&&(r==!0?f.onWrite:r)(this.typeName,e,t),t}},S=new pt,mt=class extends c{constructor(){super("bilibili.app.viewunite.v1.Headline",[{no:1,name:"label",kind:"scalar",opt:!0,T:12}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return e!==void 0&&w(this,t,e),t}internalBinaryRead(e,t,i,r){let s=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,o]=e.tag();switch(a){case 1:s.label=e.bytes();break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${o}) for ${this.typeName}`);let m=e.skip(o);d!==!1&&(d===!0?f.onRead:d)(this.typeName,s,a,o,m)}}return s}internalBinaryWrite(e,t,i){e.label!==void 0&&t.tag(1,u.LengthDelimited).bytes(e.label);let r=i.writeUnknownFields;return r!==!1&&(r==!0?f.onWrite:r)(this.typeName,e,t),t}},tt=new mt,ft=class extends c{constructor(){super("bilibili.app.viewunite.v1.Relates",[{no:1,name:"cards",kind:"message",repeat:2,T:()=>L}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return t.cards=[],e!==void 0&&w(this,t,e),t}internalBinaryRead(e,t,i,r){let s=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,o]=e.tag();switch(a){case 1:s.cards.push(L.internalBinaryRead(e,e.uint32(),i));break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${o}) for ${this.typeName}`);let m=e.skip(o);d!==!1&&(d===!0?f.onRead:d)(this.typeName,s,a,o,m)}}return s}internalBinaryWrite(e,t,i){for(let s=0;s<e.cards.length;s++)L.internalBinaryWrite(e.cards[s],t.tag(1,u.LengthDelimited).fork(),i).join();let r=i.writeUnknownFields;return r!==!1&&(r==!0?f.onWrite:r)(this.typeName,e,t),t}},nt=new ft,ht=class extends c{constructor(){super("bilibili.app.viewunite.v1.RelateCard",[{no:1,name:"relate_card_type",kind:"enum",T:()=>["bilibili.app.viewunite.v1.RelateCardType",Vt]},{no:11,name:"cm_stock",kind:"scalar",T:12},{no:12,name:"basic_info",kind:"message",T:()=>it}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return t.relateCardType=0,t.cmStock=new Uint8Array(0),e!==void 0&&w(this,t,e),t}internalBinaryRead(e,t,i,r){let s=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,o]=e.tag();switch(a){case 1:s.relateCardType=e.int32();break;case 11:s.cmStock=e.bytes();break;case 12:s.basicInfo=it.internalBinaryRead(e,e.uint32(),i,s.basicInfo);break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${o}) for ${this.typeName}`);let m=e.skip(o);d!==!1&&(d===!0?f.onRead:d)(this.typeName,s,a,o,m)}}return s}internalBinaryWrite(e,t,i){e.relateCardType!==0&&t.tag(1,u.Varint).int32(e.relateCardType),e.cmStock.length&&t.tag(11,u.LengthDelimited).bytes(e.cmStock),e.basicInfo&&it.internalBinaryWrite(e.basicInfo,t.tag(12,u.LengthDelimited).fork(),i).join();let r=i.writeUnknownFields;return r!==!1&&(r==!0?f.onWrite:r)(this.typeName,e,t),t}},L=new ht,yt=class extends c{constructor(){super("bilibili.app.viewunite.v1.CardBasicInfo",[{no:4,name:"uri",kind:"scalar",T:9},{no:6,name:"unique_id",kind:"scalar",T:9}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return t.uri="",t.uniqueId="",e!==void 0&&w(this,t,e),t}internalBinaryRead(e,t,i,r){let s=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,o]=e.tag();switch(a){case 4:s.uri=e.string();break;case 6:s.uniqueId=e.string();break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${o}) for ${this.typeName}`);let m=e.skip(o);d!==!1&&(d===!0?f.onRead:d)(this.typeName,s,a,o,m)}}return s}internalBinaryWrite(e,t,i){e.uri!==""&&t.tag(4,u.LengthDelimited).string(e.uri),e.uniqueId!==""&&t.tag(6,u.LengthDelimited).string(e.uniqueId);let r=i.writeUnknownFields;return r!==!1&&(r==!0?f.onWrite:r)(this.typeName,e,t),t}},it=new yt,bt=class extends c{constructor(){super("bilibili.app.viewunite.v1.AIRelateAsyncReply",[{no:1,name:"cm",kind:"scalar",opt:!0,T:12},{no:2,name:"module",kind:"message",T:()=>rt}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return e!==void 0&&w(this,t,e),t}internalBinaryRead(e,t,i,r){let s=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,o]=e.tag();switch(a){case 1:s.cm=e.bytes();break;case 2:s.module=rt.internalBinaryRead(e,e.uint32(),i,s.module);break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${o}) for ${this.typeName}`);let m=e.skip(o);d!==!1&&(d===!0?f.onRead:d)(this.typeName,s,a,o,m)}}return s}internalBinaryWrite(e,t,i){e.cm!==void 0&&t.tag(1,u.LengthDelimited).bytes(e.cm),e.module&&rt.internalBinaryWrite(e.module,t.tag(2,u.LengthDelimited).fork(),i).join();let r=i.writeUnknownFields;return r!==!1&&(r==!0?f.onWrite:r)(this.typeName,e,t),t}},vt=new bt,gt=class extends c{constructor(){super("bilibili.app.viewunite.v1.AsyncModule",[{no:1,name:"modules",kind:"message",repeat:2,T:()=>S}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return t.modules=[],e!==void 0&&w(this,t,e),t}internalBinaryRead(e,t,i,r){let s=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,o]=e.tag();switch(a){case 1:s.modules.push(S.internalBinaryRead(e,e.uint32(),i));break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${o}) for ${this.typeName}`);let m=e.skip(o);d!==!1&&(d===!0?f.onRead:d)(this.typeName,s,a,o,m)}}return s}internalBinaryWrite(e,t,i){for(let s=0;s<e.modules.length;s++)S.internalBinaryWrite(e.modules[s],t.tag(1,u.LengthDelimited).fork(),i).join();let r=i.writeUnknownFields;return r!==!1&&(r==!0?f.onWrite:r)(this.typeName,e,t),t}},rt=new gt,wt=class extends c{constructor(){super("bilibili.app.viewunite.v1.RelatesFeedReply",[{no:1,name:"relates",kind:"message",repeat:2,T:()=>L}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return t.relates=[],e!==void 0&&w(this,t,e),t}internalBinaryRead(e,t,i,r){let s=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,o]=e.tag();switch(a){case 1:s.relates.push(L.internalBinaryRead(e,e.uint32(),i));break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${o}) for ${this.typeName}`);let m=e.skip(o);d!==!1&&(d===!0?f.onRead:d)(this.typeName,s,a,o,m)}}return s}internalBinaryWrite(e,t,i){for(let s=0;s<e.relates.length;s++)L.internalBinaryWrite(e.relates[s],t.tag(1,u.LengthDelimited).fork(),i).join();let r=i.writeUnknownFields;return r!==!1&&(r==!0?f.onWrite:r)(this.typeName,e,t),t}},At=new wt;var Rt=class extends c{constructor(){super("bilibili.app.viewunite.v1.ViewProgressReply",[{no:1,name:"video_guide",kind:"message",T:()=>st},{no:2,name:"chronos",kind:"message",T:()=>H},{no:4,name:"dm",kind:"scalar",opt:!0,T:12}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return e!==void 0&&w(this,t,e),t}internalBinaryRead(e,t,i,r){let s=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,o]=e.tag();switch(a){case 1:s.videoGuide=st.internalBinaryRead(e,e.uint32(),i,s.videoGuide);break;case 2:s.chronos=H.internalBinaryRead(e,e.uint32(),i,s.chronos);break;case 4:s.dm=e.bytes();break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${o}) for ${this.typeName}`);let m=e.skip(o);d!==!1&&(d===!0?f.onRead:d)(this.typeName,s,a,o,m)}}return s}internalBinaryWrite(e,t,i){e.videoGuide&&st.internalBinaryWrite(e.videoGuide,t.tag(1,u.LengthDelimited).fork(),i).join(),e.chronos&&H.internalBinaryWrite(e.chronos,t.tag(2,u.LengthDelimited).fork(),i).join(),e.dm!==void 0&&t.tag(4,u.LengthDelimited).bytes(e.dm);let r=i.writeUnknownFields;return r!==!1&&(r==!0?f.onWrite:r)(this.typeName,e,t),t}},Ut=new Rt,kt=class extends c{constructor(){super("bilibili.app.viewunite.v1.VideoGuide",[{no:2,name:"video_point",kind:"message",T:()=>ot}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return e!==void 0&&w(this,t,e),t}internalBinaryRead(e,t,i,r){let s=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,o]=e.tag();switch(a){case 2:s.videoPoint=ot.internalBinaryRead(e,e.uint32(),i,s.videoPoint);break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${o}) for ${this.typeName}`);let m=e.skip(o);d!==!1&&(d===!0?f.onRead:d)(this.typeName,s,a,o,m)}}return s}internalBinaryWrite(e,t,i){e.videoPoint&&ot.internalBinaryWrite(e.videoPoint,t.tag(2,u.LengthDelimited).fork(),i).join();let r=i.writeUnknownFields;return r!==!1&&(r==!0?f.onWrite:r)(this.typeName,e,t),t}},st=new kt,xt=class extends c{constructor(){super("bilibili.app.viewunite.v1.VideoViewPoint",[{no:1,name:"points",kind:"message",repeat:2,T:()=>G},{no:3,name:"point_permanent",kind:"scalar",T:8}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return t.points=[],t.pointPermanent=!1,e!==void 0&&w(this,t,e),t}internalBinaryRead(e,t,i,r){let s=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,o]=e.tag();switch(a){case 1:s.points.push(G.internalBinaryRead(e,e.uint32(),i));break;case 3:s.pointPermanent=e.bool();break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${o}) for ${this.typeName}`);let m=e.skip(o);d!==!1&&(d===!0?f.onRead:d)(this.typeName,s,a,o,m)}}return s}internalBinaryWrite(e,t,i){for(let s=0;s<e.points.length;s++)G.internalBinaryWrite(e.points[s],t.tag(1,u.LengthDelimited).fork(),i).join();e.pointPermanent!==!1&&t.tag(3,u.Varint).bool(e.pointPermanent);let r=i.writeUnknownFields;return r!==!1&&(r==!0?f.onWrite:r)(this.typeName,e,t),t}},ot=new xt,It=class extends c{constructor(){super("bilibili.app.viewunite.v1.VideoPoint",[{no:1,name:"type",kind:"scalar",T:5},{no:2,name:"from",kind:"scalar",T:3,L:0},{no:3,name:"to",kind:"scalar",T:3,L:0},{no:4,name:"content",kind:"scalar",T:9},{no:5,name:"cover",kind:"scalar",T:9}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return t.type=0,t.from=0n,t.to=0n,t.content="",t.cover="",e!==void 0&&w(this,t,e),t}internalBinaryRead(e,t,i,r){let s=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,o]=e.tag();switch(a){case 1:s.type=e.int32();break;case 2:s.from=e.int64().toBigInt();break;case 3:s.to=e.int64().toBigInt();break;case 4:s.content=e.string();break;case 5:s.cover=e.string();break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${o}) for ${this.typeName}`);let m=e.skip(o);d!==!1&&(d===!0?f.onRead:d)(this.typeName,s,a,o,m)}}return s}internalBinaryWrite(e,t,i){e.type!==0&&t.tag(1,u.Varint).int32(e.type),e.from!==0n&&t.tag(2,u.Varint).int64(e.from),e.to!==0n&&t.tag(3,u.Varint).int64(e.to),e.content!==""&&t.tag(4,u.LengthDelimited).string(e.content),e.cover!==""&&t.tag(5,u.LengthDelimited).string(e.cover);let r=i.writeUnknownFields;return r!==!1&&(r==!0?f.onWrite:r)(this.typeName,e,t),t}},G=new It,Bt=class extends c{constructor(){super("bilibili.app.viewunite.v1.Chronos",[{no:1,name:"md5",kind:"scalar",T:9},{no:2,name:"file",kind:"scalar",T:9},{no:3,name:"sign",kind:"scalar",opt:!0,T:9}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return t.md5="",t.file="",e!==void 0&&w(this,t,e),t}internalBinaryRead(e,t,i,r){let s=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,o]=e.tag();switch(a){case 1:s.md5=e.string();break;case 2:s.file=e.string();break;case 3:s.sign=e.string();break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${o}) for ${this.typeName}`);let m=e.skip(o);d!==!1&&(d===!0?f.onRead:d)(this.typeName,s,a,o,m)}}return s}internalBinaryWrite(e,t,i){e.md5!==""&&t.tag(1,u.LengthDelimited).string(e.md5),e.file!==""&&t.tag(2,u.LengthDelimited).string(e.file),e.sign!==void 0&&t.tag(3,u.LengthDelimited).string(e.sign);let r=i.writeUnknownFields;return r!==!1&&(r==!0?f.onWrite:r)(this.typeName,e,t),t}},H=new Bt;var Nt=class extends c{constructor(){super("bilibili.app.view.v1.ViewReply",[{no:4,name:"req_user",kind:"message",T:()=>Ji},{no:10,name:"relates",kind:"message",repeat:2,T:()=>Qn},{no:23,name:"label",kind:"scalar",opt:!0,T:12},{no:30,name:"cms",kind:"scalar",repeat:2,T:12},{no:31,name:"cm_config",kind:"scalar",opt:!0,T:12},{no:41,name:"cm_ipad",kind:"scalar",opt:!0,T:12},{no:50,name:"special_cell_new",kind:"scalar",repeat:2,T:12}])}},Ct=new Nt,Dt=class extends c{constructor(){super("bilibili.app.view.v1.ReqUser",[{no:9,name:"elec_plus_btn",kind:"scalar",opt:!0,T:12}])}},Ji=new Dt,Et=class extends c{constructor(){super("bilibili.app.view.v1.Relate",[{no:9,name:"uri",kind:"scalar",T:9},{no:28,name:"cm",kind:"scalar",T:12}])}},Qn=new Et,Ot=class extends c{constructor(){super("bilibili.app.view.v1.RelatesFeedReply",[{no:1,name:"list",kind:"message",repeat:2,T:()=>Qn}])}},St=new Ot;var Mt=class extends c{constructor(){super("bilibili.app.view.v1.ViewProgressReply",[{no:1,name:"video_guide",kind:"scalar",opt:!0,T:12},{no:2,name:"chronos",kind:"message",T:()=>H},{no:4,name:"points",kind:"message",repeat:2,T:()=>G},{no:6,name:"point_permanent",kind:"scalar",T:8}])}},Lt=new Mt;var Qt=(s=>(s[s.DYN_NONE=0]="DYN_NONE",s[s.AV=2]="AV",s[s.AD=15]="AD",s[s.LIVE_RCMD=18]="LIVE_RCMD",s[s.UGC_SEASON=20]="UGC_SEASON",s))(Qt||{}),ti=(t=>(t[t.MODULE_NONE=0]="MODULE_NONE",t[t.MODULE_DYNAMIC=4]="MODULE_DYNAMIC",t))(ti||{}),ni=(t=>(t[t.MDL_DYN_ARCHIVE=0]="MDL_DYN_ARCHIVE",t[t.MDL_DYN_UGC_SEASON=14]="MDL_DYN_UGC_SEASON",t))(ni||{}),_t=class extends c{constructor(){super("bilibili.app.dynamic.v2.DynAllReply",[{no:1,name:"dynamic_list",kind:"message",T:()=>Zi},{no:2,name:"up_list",kind:"message",T:()=>rr},{no:3,name:"topic_list",kind:"scalar",opt:!0,T:12}])}},en=new _t,Ft=class extends c{constructor(){super("bilibili.app.dynamic.v2.DynamicList",[{no:1,name:"list",kind:"message",repeat:2,T:()=>ue}])}},Zi=new Ft,Wt=class extends c{constructor(){super("bilibili.app.dynamic.v2.DynamicItem",[{no:1,name:"card_type",kind:"enum",T:()=>["bilibili.app.dynamic.v2.DynamicType",Qt]},{no:3,name:"modules",kind:"message",repeat:2,T:()=>Qi},{no:4,name:"extend",kind:"message",T:()=>ir}])}},ue=new Wt,jt=class extends c{constructor(){super("bilibili.app.dynamic.v2.Module",[{no:1,name:"module_type",kind:"enum",T:()=>["bilibili.app.dynamic.v2.DynModuleType",ti]},{no:5,name:"module_dynamic",kind:"message",oneof:"moduleItem",T:()=>er}])}},Qi=new jt,qt=class extends c{constructor(){super("bilibili.app.dynamic.v2.ModuleDynamic",[{no:1,name:"type",kind:"enum",T:()=>["bilibili.app.dynamic.v2.ModuleDynamicType",ni]},{no:2,name:"dyn_archive",kind:"message",oneof:"moduleItem",T:()=>tr},{no:16,name:"dyn_ugc_season",kind:"message",oneof:"moduleItem",T:()=>nr}])}},er=new qt,Kt=class extends c{constructor(){super("bilibili.app.dynamic.v2.MdlDynArchive",[{no:3,name:"uri",kind:"scalar",T:9}])}},tr=new Kt,Gt=class extends c{constructor(){super("bilibili.app.dynamic.v2.MdlDynUGCSeason",[{no:3,name:"uri",kind:"scalar",T:9}])}},nr=new Gt,Ht=class extends c{constructor(){super("bilibili.app.dynamic.v2.Extend",[{no:15,name:"card_url",kind:"scalar",T:9}])}},ir=new Ht,Xt=class extends c{constructor(){super("bilibili.app.dynamic.v2.CardVideoUpList",[{no:2,name:"list",kind:"message",repeat:2,T:()=>ei},{no:4,name:"show_live_num",kind:"scalar",T:5},{no:10,name:"list_second",kind:"message",repeat:2,T:()=>ei}])}},rr=new Xt,zt=class extends c{constructor(){super("bilibili.app.dynamic.v2.UpListItem",[{no:11,name:"separator",kind:"scalar",T:8}])}},ei=new zt,Yt=class extends c{constructor(){super("bilibili.app.dynamic.v2.DynAllPersonalReply",[{no:1,name:"list",kind:"message",repeat:2,T:()=>ue}])}},tn=new Yt,$t=class extends c{constructor(){super("bilibili.app.dynamic.v2.DynVideoReply",[{no:1,name:"dynamic_list",kind:"message",T:()=>sr}])}},nn=new $t,Jt=class extends c{constructor(){super("bilibili.app.dynamic.v2.CardVideoDynList",[{no:1,name:"list",kind:"message",repeat:2,T:()=>ue}])}},sr=new Jt,Zt=class extends c{constructor(){super("bilibili.app.dynamic.v2.DynVideoPersonalReply",[{no:1,name:"list",kind:"message",repeat:2,T:()=>ue}])}},rn=new Zt;var sn=class extends c{constructor(){super("bilibili.app.card.v1.Card",[{no:1,name:"small_cover_v5",kind:"message",oneof:"item",T:()=>or},{no:10,name:"rcmd_one_item",kind:"scalar",oneof:"item",T:12},{no:11,name:"small_cover_v5_ad",kind:"scalar",oneof:"item",T:12},{no:12,name:"topic_list",kind:"scalar",oneof:"item",T:12}])}},ii=new sn,on=class extends c{constructor(){super("bilibili.app.card.v1.SmallCoverV5",[{no:1,name:"base",kind:"message",T:()=>ar}])}},or=new on,an=class extends c{constructor(){super("bilibili.app.card.v1.Base",[{no:7,name:"uri",kind:"scalar",T:9},{no:12,name:"ad_info",kind:"scalar",T:12},{no:14,name:"from_type",kind:"scalar",T:9}])}},ar=new an;var ln=class extends c{constructor(){super("bilibili.app.show.popular.v1.PopularReply",[{no:1,name:"items",kind:"message",repeat:2,T:()=>ii}])}},dn=new ln;var cn=class extends c{constructor(){super("bilibili.community.service.dm.v1.DmViewReply",[{no:18,name:"activity_meta",kind:"scalar",repeat:2,T:9},{no:22,name:"command",kind:"message",T:()=>lr},{no:25,name:"qoe",kind:"scalar",opt:!0,T:12}])}},pn=new cn,un=class extends c{constructor(){super("bilibili.community.service.dm.v1.Command",[{no:1,name:"command_dms",kind:"scalar",repeat:2,T:12}])}},lr=new un;var gn=(o=>(o[o.UNKNOWN=0]="UNKNOWN",o[o.OGV_GRADE=1]="OGV_GRADE",o[o.UP_PROTECTION=2]="UP_PROTECTION",o[o.CM=3]="CM",o[o.UP_SELECTION=4]="UP_SELECTION",o[o.OPERATION=5]="OPERATION",o[o.VOTE=6]="VOTE",o[o.ESPORTS_GRADE=7]="ESPORTS_GRADE",o))(gn||{}),mn=class extends c{constructor(){super("bilibili.main.community.reply.v1.MainListReply",[{no:11,name:"cm",kind:"scalar",opt:!0,T:12},{no:14,name:"top_replies",kind:"message",repeat:2,T:()=>dr},{no:27,name:"mixed_cards",kind:"scalar",repeat:2,T:12},{no:28,name:"subject_top_cards",kind:"message",repeat:2,T:()=>pr}])}},wn=new mn,fn=class extends c{constructor(){super("bilibili.main.community.reply.v1.ReplyInfo",[{no:12,name:"content",kind:"message",T:()=>cr}])}},dr=new fn,hn=class extends c{constructor(){super("bilibili.main.community.reply.v1.Content",[{no:1,name:"message",kind:"scalar",T:9},{no:5,name:"urls",kind:"map",K:9,V:{kind:"message",T:()=>ur}}])}},cr=new hn,yn=class extends c{constructor(){super("bilibili.main.community.reply.v1.Url",[{no:1,name:"title",kind:"scalar",T:9},{no:5,name:"app_name",kind:"scalar",T:9},{no:6,name:"app_package_name",kind:"scalar",T:9}])}},ur=new yn,bn=class extends c{constructor(){super("bilibili.main.community.reply.v1.SubjectTopCard",[{no:1,name:"type",kind:"enum",T:()=>["bilibili.main.community.reply.v1.Type",gn]}])}},pr=new bn;var Rn=class extends c{constructor(){super("bilibili.polymer.app.search.v1.SearchAllResponse",[{no:4,name:"item",kind:"message",repeat:2,T:()=>mr}])}},xn=new Rn,kn=class extends c{constructor(){super("bilibili.polymer.app.search.v1.Item",[{no:1,name:"uri",kind:"scalar",T:9},{no:4,name:"linktype",kind:"scalar",T:9}])}},mr=new kn;var In=class extends c{constructor(){super("bilibili.app.interface.v1.CursorV2Reply",[{no:1,name:"items",kind:"message",repeat:2,T:()=>fr}])}},Pn=new In,Bn=class extends c{constructor(){super("bilibili.app.interface.v1.CursorItem",[{no:7,name:"uri",kind:"scalar",T:9}])}},fr=new Bn;function Vn(n,e,t){let i=[];hr(n)||(n=[]);let r=0,s=0,l=0;for(;s<n.length||l<e.length;){if(l<e.length&&r>=e[l][0]){let[a,o]=e[l];if(r>=o){l++;continue}i.push({type:2,from:BigInt(Math.max(r,a)),to:BigInt(o),content:"\u5E7F\u544A",cover:""}),r=o,l++;continue}if(s<n.length){let a=n[s],o=Number(a.to);if(r>=o){s++;continue}if(l<e.length&&e[l][0]<o){let d=e[l][0];d>r&&(i.push({...a,from:BigInt(r),to:BigInt(d)}),r=d)}else i.push({...a,from:BigInt(r),to:BigInt(o)}),r=o,s++}else{let a=e[l][0];r<a&&(i.push({type:2,from:BigInt(r),to:BigInt(a),content:"\u6B63\u7247",cover:""}),r=a)}}return n.length===0&&r<t&&i.push({type:2,from:BigInt(r),to:BigInt(t),content:"\u6B63\u7247",cover:""}),i}function hr(n){if(n.length===0)return!0;if(n[0].from!==0n)return!1;for(let e=1;e<n.length;e++)if(n[e-1].to!==n[e].from)return!1;return!0}var pe;function N(n,e){return pe??=ri(),pe.optimizeMediaUri(n,e||"upos-sz-mirrorcos.bilivideo.com")}function C(n,e){pe??=ri(),pe.optimizeMediaResource(n,e||"upos-sz-mirrorcos.bilivideo.com")}function ri(){let n=["upos-sz-mirror14b.bilivideo.com"],e=[".mountaintoys.cn"],t=["mcdn","302ppio","bcache"],i=/^https?:\/\/(?:upos-\w+-(?!302)[^/]+|(?:upos|proxy)-tf-[^/]+)\.(?:bilivideo|akamaized)\.(?:com|net)\/upgcxcode/,r=/^https?:\/\/(?:(?:\d{1,3}\.){3}\d{1,3}|[^/]+\.mcdn\.bilivideo\.(?:cn|com|net))(?::\d{1,5})?\/v\d\/resource/,s=/^upos-\w+-mirror(?!cos|ali)/,l={MIRROR:1,PCDN:2,OS:3,MCDN:4,UNKNOWN:5};function a(h){let b=h.hostname,I=h.pathname,V=h.href;if(I.startsWith("/upgcxcode/")){let v=h.searchParams.get("os")||"";return n.includes(b)||t.includes(v)?"PCDN":i.test(V)?b.includes("mirror")?"MIRROR":"OS":"PCDN"}return r.test(V)?"MCDN":e.some(v=>b.endsWith(v))&&I.startsWith("/v1/resource/")?(P.info(`[Bilibili] Forcing proxy for CDN url: ${h}`),"MCDN"):(P.info(`[Bilibili] Unknown CDN type, url: ${h}`),"UNKNOWN")}function o(h,b){return h.protocol="http:",h.port="",h.host=b,h.href}function d(h){let b=new URL("http://proxy-tf-all-ws.bilivideo.com/");return b.searchParams.set("url",h.href),b.href}function m(h,b,I){return b==="PCDN"||b==="MIRROR"&&s.test(h.hostname)?o(h,I):b==="MCDN"?d(h):h.href}function g(h,b){let I="base_url"in h,V=I?[h.base_url,...h.backup_url]:[h.baseUrl,...h.backupUrl],[v,..._]=V.map(D=>{let O=new URL(D),T=a(O);return{url:m(O,T,b),priority:l[T]}}).sort((D,O)=>D.priority-O.priority).map(({url:D})=>D);I?(h.base_url=v,h.backup_url=_):(h.baseUrl=v,h.backupUrl=_)}function k(h){let b=h.searchParams.get("player_preload");if(!b)return null;try{return JSON.parse(b)}catch{return null}}function E(h,b){if(!h?.startsWith("bilibili:"))return h;let I=new URL(h),V=k(I);if(!V?.dash)return h;let{video:v,audio:_,dolby:D,solution:O}=V.dash;return Array.isArray(v)&&v.forEach(T=>g(T,b)),Array.isArray(_)&&_.forEach(T=>g(T,b)),Array.isArray(D?.audio)&&D.audio.forEach(T=>g(T,b)),O&&Object.values(O).forEach(T=>{Array.isArray(T?.video)&&T.video.forEach(Ui=>g(Ui,b))}),I.searchParams.set("player_preload",JSON.stringify(V)),I.href}return{optimizeMediaUri:E,optimizeMediaResource:g}}var oi=(n,e)=>{let t=We.fromBinary(n.response.bodyBytes);return t.viewInfo&&(t.viewInfo.promptBar=void 0),t.playArcConf?.arcConfs&&Object.values(t.playArcConf.arcConfs).forEach(i=>{i.isSupport&&i.disabled&&(i.disabled=!1,i.extraContent=void 0,i.unsupportScene.length=0)}),n.argument.optimizeCdn&&t.vodInfo&&li(t.vodInfo,n.argument.cdnHost),n.response.bodyBytes=We.toBinary(t),e()},ai=(n,e)=>{let t=Ge.fromBinary(n.response.bodyBytes),{backgroundPlayConf:i,castConf:r}=t.playArc||{};return[i,r].forEach(s=>{s&&(!s.isSupport||s.disabled)&&(s.isSupport=!0,s.disabled=!1,s.extraContent=void 0,s.unsupportScene.length=0)}),n.argument.optimizeCdn&&t.videoInfo&&li(t.videoInfo,n.argument.cdnHost),n.response.bodyBytes=Ge.toBinary(t),e()};function li(n,e){n.dashAudio.forEach(t=>C(t,e)),si(n.streamList,e),n.dolby&&n.dolby.audio.forEach(t=>C(t,e)),n.lossLessItem?.audio&&C(n.lossLessItem.audio,e),"solution"in n&&Object.values(n.solution).forEach(t=>{si(t.streamList,e)})}function si(n,e){n.forEach(t=>{t.content.oneofKind==="dashVideo"&&C(t.content.dashVideo,e),t.content.oneofKind==="segmentVideo"&&t.content.segmentVideo.segment.forEach(i=>C(i,e)),t.content.oneofKind==="multiDashVideo"&&t.content.multiDashVideo.dashVideos.forEach(i=>C(i,e))})}var di=(n,e)=>{let t=$e.fromBinary(n.response.bodyBytes);return t.viewInfo&&(t.viewInfo.tryWatchPromptBar=void 0),t.playExtConf?.castTips&&(t.playExtConf.castTips={code:0,message:""}),n.response.bodyBytes=$e.toBinary(t),e()},ci=(n,e)=>{let t=Tt.fromBinary(n.response.bodyBytes);return t.cm=void 0,t.reqUser&&(t.reqUser.elecPlusBtn=void 0),t.tab?.tabModule.forEach(i=>{i.tab.oneofKind==="introduction"&&(i.tab.introduction.modules=mi(i.tab.introduction.modules,n.argument.optimizeCdn,n.argument.cdnHost))}),n.response.bodyBytes=Tt.toBinary(t),e()},ui=(n,e)=>{let t=vt.fromBinary(n.response.bodyBytes);return t.cm=void 0,t.module&&(t.module.modules=mi(t.module.modules,n.argument.optimizeCdn,n.argument.cdnHost)),n.response.bodyBytes=vt.toBinary(t),e()},pi=(n,e)=>{let t=At.fromBinary(n.response.bodyBytes);return t.relates=fi(t.relates,n.argument.optimizeCdn,n.argument.cdnHost),n.response.bodyBytes=At.toBinary(t),e()};function mi(n,e,t){let i=[18,29,37,55,63];return n.filter(r=>i.includes(r.type)?!1:(r.type===3&&r.data.oneofKind==="headLine"?r.data.headLine.label=void 0:r.type===28&&r.data.oneofKind==="relates"&&(r.data.relates.cards=fi(r.data.relates.cards,e,t)),!0))}function fi(n,e,t){let i=[4,5,6,7,11];return n.filter(r=>i.includes(r.relateCardType)||r.cmStock.length||r.basicInfo?.uniqueId?!1:(e&&r.basicInfo&&(r.basicInfo.uri=N(r.basicInfo.uri,t)),!0))}var hi=(n,e)=>{let t=Ut.fromBinary(n.response.bodyBytes);return t.dm=void 0,n.argument.bsb&&(n.state.isDanmakuAirborneEffective&&t.chronos&&Ai(t.chronos,n.state.biliVariant),n.state.segments&&n.state.videoDuration&&(t.videoGuide||(t.videoGuide={}),t.videoGuide.videoPoint||(t.videoGuide.videoPoint={points:[],pointPermanent:!0}),t.videoGuide.videoPoint.points=Vn(t.videoGuide.videoPoint.points,n.state.segments,n.state.videoDuration),t.videoGuide.videoPoint.pointPermanent=!0)),n.response.bodyBytes=Ut.toBinary(t),e()},yi=(n,e)=>{let t=Ct.fromBinary(n.response.bodyBytes);return t.label=void 0,t.cmIpad=void 0,t.cmConfig=void 0,t.reqUser&&(t.reqUser.elecPlusBtn=void 0),t.cms.length=0,t.specialCellNew.length=0,t.relates=gi(t.relates,n.argument.optimizeCdn,n.argument.cdnHost),n.response.bodyBytes=Ct.toBinary(t),e()},bi=(n,e)=>{let t=St.fromBinary(n.response.bodyBytes);return t.list=gi(t.list,n.argument.optimizeCdn,n.argument.cdnHost),n.response.bodyBytes=St.toBinary(t),e()};function gi(n,e,t){return n.filter(i=>i.cm.length?!1:(e&&(i.uri=N(i.uri,t)),!0))}var wi=(n,e)=>{let t=Lt.fromBinary(n.response.bodyBytes);return t.videoGuide=void 0,n.argument.bsb&&(n.state.isDanmakuAirborneEffective&&t.chronos&&Ai(t.chronos,n.state.biliVariant),n.state.segments&&n.state.videoDuration&&(t.points=Vn(t.points,n.state.segments,n.state.videoDuration),t.pointPermanent=!0)),n.response.bodyBytes=Lt.toBinary(t),e()},Ri=(n,e)=>{let t=pn.fromBinary(n.response.bodyBytes);return t.qoe=void 0,t.activityMeta.length=0,t.command?.commandDms.length&&(t.command.commandDms.length=0),n.response.bodyBytes=pn.toBinary(t),e()};var ki=(n,e)=>{let t=wn.fromBinary(n.response.bodyBytes);t.cm=void 0,t.mixedCards.length=0;let i=[3,5];if(t.subjectTopCards=t.subjectTopCards.filter(r=>!i.includes(r.type)),n.argument.purifyComment){let r=/https:\/\/b23\.tv\/(?:cm|mall)/,s=/淘宝|某宝|天猫|京东|狗东|拼多多|饿了么|美团|转转|妙界|神气小鹿/;t.topReplies=t.topReplies.filter(l=>{let a=l.content?.urls||{},o=l.content?.message||"";return!Object.keys(a).some(d=>r.test(d))&&!r.test(o)&&!s.test(o)})}return n.response.bodyBytes=wn.toBinary(t),e()},xi=(n,e)=>{let{displayUpList:t,optimizeCdn:i,cdnHost:r}=n.argument,s=en.fromBinary(n.response.bodyBytes);return s.topicList=void 0,s.dynamicList&&(s.dynamicList.list=me(s.dynamicList.list,i,r)),yr(s,t),n.response.bodyBytes=en.toBinary(s),e()};function yr(n,e){if(e==="show"||An().startsWith("iPad"))return;if(e==="hide"||!n.upList?.showLiveNum){n.upList=void 0;return}let{list:t,listSecond:i}=n.upList,r=i[i.length-1];r&&(r.separator=!0,n.upList.list=[...i,...t],i.length=0)}var Ii=(n,e)=>{let t=tn.fromBinary(n.response.bodyBytes);return t.list=me(t.list,!0,n.argument.cdnHost),n.response.bodyBytes=tn.toBinary(t),e()},Bi=(n,e)=>{let t=nn.fromBinary(n.response.bodyBytes);return t.dynamicList&&(t.dynamicList.list=me(t.dynamicList.list,!0,n.argument.cdnHost)),n.response.bodyBytes=nn.toBinary(t),e()},Pi=(n,e)=>{let t=rn.fromBinary(n.response.bodyBytes);return t.list=me(t.list,!0,n.argument.cdnHost),n.response.bodyBytes=rn.toBinary(t),e()};function me(n,e,t){let i=[15,18];return n.filter(r=>{if(i.includes(r.cardType))return!1;if(e&&(r.cardType===2||r.cardType===20)){let s;r.modules.forEach(l=>{l.moduleItem.oneofKind==="moduleDynamic"&&(l.moduleItem.moduleDynamic.moduleItem.oneofKind==="dynArchive"?(s=N(l.moduleItem.moduleDynamic.moduleItem.dynArchive.uri,t),l.moduleItem.moduleDynamic.moduleItem.dynArchive.uri=s):l.moduleItem.moduleDynamic.moduleItem.oneofKind==="dynUgcSeason"&&(s=N(l.moduleItem.moduleDynamic.moduleItem.dynUgcSeason.uri,t),l.moduleItem.moduleDynamic.moduleItem.dynUgcSeason.uri=s))}),r.extend&&(r.extend.cardUrl=s||N(r.extend.cardUrl,t))}return!0})}var Vi=(n,e)=>{let{optimizeCdn:t,cdnHost:i}=n.argument,r=dn.fromBinary(n.response.bodyBytes),s=["rcmdOneItem","smallCoverV5Ad","topicList"];return r.items=r.items.filter(l=>{if(s.includes(l.item.oneofKind))return!1;if(l.item.oneofKind==="smallCoverV5"){let a=l.item.smallCoverV5;if(!a.base||a.base.fromType!=="recommend"||a.base.adInfo.length)return!1;t&&(a.base.uri=N(a.base.uri,i))}return!0}),n.response.bodyBytes=dn.toBinary(r),e()},Ti=(n,e)=>{let{optimizeCdn:t,cdnHost:i}=n.argument,r=xn.fromBinary(n.response.bodyBytes),s=/_ad_?/;return r.item=r.item.filter(l=>s.test(l.linktype)?!1:(t&&(l.uri=N(l.uri,i)),!0)),n.response.bodyBytes=xn.toBinary(r),e()},vi=(n,e)=>{let{cdnHost:t}=n.argument,i=Pn.fromBinary(n.response.bodyBytes);return i.items.forEach(r=>{r.uri=N(r.uri,t)}),n.response.bodyBytes=Pn.toBinary(i),e()};function Ai(n,e){let t={universal:"d13207cab74487d06c6383c92f80f355",hd2:"e5a968f1a5055bbe5c12e67b100a6dcb",inter:"8c3feda2e92bf60e8a7aeade1a231586",ff79681ff70ee124279e642e9bf03e07:"d13207cab74487d06c6383c92f80f355","45b564f5ba1fdd3746406937059addd8":"e5a968f1a5055bbe5c12e67b100a6dcb","325e7073ffc6fb5263682fecdcd1058f":"932002070dc1b51241198a074d2279fc","3a14beddd23328eaddfe9f0eb048d713":"8c3feda2e92bf60e8a7aeade1a231586"},i=t[n.md5];i||(i=t[e]||t.universal,P.debug(`MD5 mismatch detected. Received: ${n.md5}; File: ${n.file}.`,"Please update the app or script to the latest version.","If you are already using the latest version, please contact the author for adjustments.")),n.md5=i,n.file=`https://raw.githubusercontent.com/kokoryh/chronos/refs/heads/master/${i}.zip`,n.sign=void 0}var R=new Z({matchPath:Mn});R.post("playerunite.v1.Player/PlayViewUnite",oi);R.post("playurl.v1.PlayURL/PlayView",ai);R.post("player.v2.PlayURL/PlayView",di);R.post("viewunite.v1.View/View",ci);R.post("viewunite.v1.View/AIRelateAsync",ui);R.post("viewunite.v1.View/RelatesFeed",pi);R.post("viewunite.v1.View/ViewProgress",be,hi);R.post("view.v1.View/View",yi);R.post("view.v1.View/RelatesFeed",bi);R.post("view.v1.View/ViewProgress",be,wi);R.post("v1.DM/DmView",Ri);R.post("v1.Reply/MainList",ki);R.post("v2.Dynamic/DynAll",xi);R.post("v2.Dynamic/DynAllPersonal",Ii);R.post("v2.Dynamic/DynVideo",Bi);R.post("v2.Dynamic/DynVideoPersonal",Pi);R.post("v1.Popular/Index",Vi);R.post("v1.Search/SearchAll",Ti);R.post("v1.History/CursorV2",vi);var Tn=new J;Tn.use(Nn).use(On).use(Dn).use(R.routes()).use(R.notFound());Tn.run();
+// Built at: 2026/12/25 20:07:29
+var $=n=>async(e,t)=>{let i=r=>async()=>{let s=r===n.length?t:n[r];if(s)return await s(e,i(r+1))};return i(0)()};function we(n){return n instanceof Uint8Array}function En(n){return typeof n!="object"||n===null?String(n):n instanceof Error?`${n.toString()} ${JSON.stringify({stack:n.stack})}`:Array.isArray(n)?JSON.stringify(n):typeof n.toString=="function"&&n.toString!==Object.prototype.toString?n.toString():JSON.stringify(n)}function Mn(){let n="";return typeof $environment<"u"&&$environment["device-model"]?n=$environment["device-model"]:typeof $loon<"u"&&(n=$loon),n}function Re(n){return $utils.ungzip(n)}var On=(s=>(s[s.DEBUG=1]="DEBUG",s[s.INFO=2]="INFO",s[s.WARN=3]="WARN",s[s.ERROR=4]="ERROR",s[s.OFF=5]="OFF",s))(On||{}),T=class{static level=4;static setLevel(e){this.level=Number(e)||On[e.toUpperCase()]||4}static log(...e){console.log(e.map(t=>En(t)).join(" "))}static debug(...e){this.level>1||this.log("[DEBUG]",...e)}static info(...e){this.level>2||this.log("[INFO]",...e)}static warn(...e){this.level>3||this.log("[WARN]",...e)}static error(...e){this.level>4||this.log("[ERROR]",...e)}};var Z=class extends Error{constructor(t,i=`Process exited with code ${t}`){super(i);this.code=t}code;name="Exit";toString(){return`[${this.name}] ${this.message}`}},Q=class extends Error{name="Abort"};var j=class{static createInstance(){if(typeof $loon<"u")return new ke;if(typeof $task<"u")throw new Error("QuantumultX is not supported");return new ee}request;response;state={};argument={};#e;get url(){return this.#e||(this.#e=new URL(this.request.url)),this.#e}get path(){return this.url.pathname}get method(){return this.request.method}constructor(){this.request=this.createRequest(typeof $request<"u"?$request:null),this.response=this.createResponse(typeof $response<"u"?$response:null)}getJSON(e){let t=this.getVal(e);return t?JSON.parse(t):null}setJSON(e,t){this.setVal(e,JSON.stringify(t))}exit(){$done({})}onerror(e){if(e instanceof Q){this.state.type="abort";return}if(this.state.type="exit",e instanceof Z){e.code!==0&&T.error(e.toString());return}T.error(e,this.toString())}end(){let e=this.state.type;e==="response"?this.done(this.response):e==="fakeResponse"?this.done({response:this.response}):e==="request"?this.done(this.request):e==="abort"?this.abort():this.exit()}toString(){let{method:e,url:t}=this.request,{status:i,body:r}=this.response;return JSON.stringify({method:e,url:t,status:i,body:r})}},ee=class extends j{createRequest(e){return Object.create(e,{bodyBytes:{get(){return this.body},set(t){this.body=t}}})}createResponse(e){return Object.create(e,{bodyBytes:{get(){return this.body},set(t){this.body=t}}})}setupArgument(e){if(Object.assign(this.argument,e),typeof $argument=="string")try{Object.assign(this.argument,JSON.parse($argument))}catch(t){T.log(t)}}getVal(e){return $persistentStore.read(e)}setVal(e,t){$persistentStore.write(t,e)}fetch(e){let{method:t,body:i,timeout:r=5,...s}=e;return new Promise((l,a)=>{$httpClient[t.toLowerCase()]({...s,body:i,"binary-mode":we(i),timeout:r},(o,d,m)=>{if(o)return a(o);l(this.createResponse({...d,body:m}))})})}notify(e="",t="",i="",r={}){let{openUrl:s,clipboard:l,mediaUrl:a,dismiss:o,sound:d=!0}=r,m={url:s,text:l,"media-url":a,"auto-dismiss":o,sound:d};s?m.action="open-url":l&&(m.action="clipboard"),$notification.post(e,t,i,m)}done(e){$done({...e})}abort(){$done({abort:!0})}},ke=class extends ee{createResponse(e){return Object.create(e,{bodyBytes:{get(){return this.body},set(t){this.body=t}},trailers:{get(){return this.h2_trailers},set(t){this.h2_trailers=t}}})}setupArgument(e){super.setupArgument(e),typeof $argument=="object"&&Object.assign(this.argument,$argument)}fetch(e){return e.timeout=(e.timeout??5)*1e3,e.alpn="h2",e.policy&&(e.node=e.policy),super.fetch(e)}notify(e="",t="",i="",r={}){let{openUrl:s,mediaUrl:l,clipboard:a,delay:o}=r,d={openUrl:s,mediaUrl:l,clipboard:a};$notification.post(e,t,i,d,o)}abort(){$done()}};var te=class{middleware=[];use(e){return this.middleware.push(e),this}run(){let e=j.createInstance();$(this.middleware)(e).catch(t=>e.onerror(t)).finally(()=>e.end())}};var Cn=(n,e)=>e().then(()=>{n.state.type="response"});var Ln=async(n,e)=>{let t=n.response.bodyBytes;n.response.bodyBytes=t[0]?Re(t.subarray(5)):t.subarray(5),await e(),t=n.response.bodyBytes;let i=t.length,r=new Uint8Array(5+i);r[0]=0,r[1]=i>>>24,r[2]=i>>>16&255,r[3]=i>>>8&255,r[4]=i&255,r.set(t,5),n.response.bodyBytes=r};var Sn=(n,e)=>(t,i)=>(t.setupArgument(n),e?.switchKeys&&e.switchKeys.forEach(r=>{t.argument[r]=!!(t.argument[r]&&t.argument[r]!=="#")}),T.setLevel(String(t.argument.logLevel)),T.debug("[Argument]",t.argument),i());var _n=Sn({displayUpList:"show",purifyComment:!0,bsb:!0,bsbHost:"bsb.prts.cc",bsbPolicy:"DIRECT",optimizeCdn:!1,cdnHost:""},{switchKeys:["bsb","optimizeCdn"]}),xe=(n,e)=>{n.state.biliVariant="universal",n.state.biliVersion=0,n.state.isDanmakuAirborneEffective=!1;let i=(n.request.headers["user-agent"]||"").match(/bili-(?<variant>[^/]+)\/(?<version>\d+)/);return i?.groups&&(n.state.biliVariant=i.groups.variant,n.state.biliVersion=Number(i.groups.version)),n.state.biliVersion<917e5&&(n.state.isDanmakuAirborneEffective=!0),e()};var q=class{path;methods;stack;constructor(e,t,i){this.path=e,this.methods=t,this.stack=i}};var Si=(n,e)=>e.path===n.path,Fn=(n,e)=>e.request.url.endsWith(n.path);var ne=class{stack=[];matchPath;constructor(e={}){this.matchPath=e.matchPath||Si}use(...e){return this.register("",[],e)}get(e,...t){return this.register(e,["GET"],t)}post(e,...t){return this.register(e,["POST"],t)}routes(){return(e,t)=>{let i=this.match(e);if(!i.route)return t();e.state.route=!0;let r=i.pathAndMethod.flatMap(s=>s.stack);return $(r)(e,t)}}notFound(){return(e,t)=>t().then(()=>{if(!e.state.route)throw new Error("Unexpected request")})}match(e){let t={path:[],pathAndMethod:[],route:!1};for(let i of this.stack)(i.path===""||this.matchPath(i,e))&&(t.path.push(i),(i.methods.length===0||i.methods.includes(e.method))&&(t.pathAndMethod.push(i),i.methods.length>0&&(t.route=!0)));return t}register(e,t,i){if(Array.isArray(e))for(let r of e)this.stack.push(new q(r,t,i));else this.stack.push(new q(e,t,i));return this}};var f;(function(n){n.symbol=Symbol.for("protobuf-ts/unknown"),n.onRead=(t,i,r,s,l)=>{(e(i)?i[n.symbol]:i[n.symbol]=[]).push({no:r,wireType:s,data:l})},n.onWrite=(t,i,r)=>{for(let{no:s,wireType:l,data:a}of n.list(i))r.tag(s,l).raw(a)},n.list=(t,i)=>{if(e(t)){let r=t[n.symbol];return i?r.filter(s=>s.no==i):r}return[]},n.last=(t,i)=>n.list(t,i).slice(-1)[0];let e=t=>t&&Array.isArray(t[n.symbol])})(f||(f={}));var u;(function(n){n[n.Varint=0]="Varint",n[n.Bit64=1]="Bit64",n[n.LengthDelimited=2]="LengthDelimited",n[n.StartGroup=3]="StartGroup",n[n.EndGroup=4]="EndGroup",n[n.Bit32=5]="Bit32"})(u||(u={}));function Wn(){let n=0,e=0;for(let i=0;i<28;i+=7){let r=this.buf[this.pos++];if(n|=(r&127)<<i,(r&128)==0)return this.assertBounds(),[n,e]}let t=this.buf[this.pos++];if(n|=(t&15)<<28,e=(t&112)>>4,(t&128)==0)return this.assertBounds(),[n,e];for(let i=3;i<=31;i+=7){let r=this.buf[this.pos++];if(e|=(r&127)<<i,(r&128)==0)return this.assertBounds(),[n,e]}throw new Error("invalid varint")}function re(n,e,t){for(let s=0;s<28;s=s+7){let l=n>>>s,a=!(!(l>>>7)&&e==0),o=(a?l|128:l)&255;if(t.push(o),!a)return}let i=n>>>28&15|(e&7)<<4,r=e>>3!=0;if(t.push((r?i|128:i)&255),!!r){for(let s=3;s<31;s=s+7){let l=e>>>s,a=!!(l>>>7),o=(a?l|128:l)&255;if(t.push(o),!a)return}t.push(e>>>31&1)}}var ie=65536*65536;function Ie(n){let e=n[0]=="-";e&&(n=n.slice(1));let t=1e6,i=0,r=0;function s(l,a){let o=Number(n.slice(l,a));r*=t,i=i*t+o,i>=ie&&(r=r+(i/ie|0),i=i%ie)}return s(-24,-18),s(-18,-12),s(-12,-6),s(-6),[e,i,r]}function se(n,e){if(e>>>0<=2097151)return""+(ie*e+(n>>>0));let t=n&16777215,i=(n>>>24|e<<8)>>>0&16777215,r=e>>16&65535,s=t+i*6777216+r*6710656,l=i+r*8147497,a=r*2,o=1e7;s>=o&&(l+=Math.floor(s/o),s%=o),l>=o&&(a+=Math.floor(l/o),l%=o);function d(m,k){let g=m?String(m):"";return k?"0000000".slice(g.length)+g:g}return d(a,0)+d(l,a)+d(s,1)}function Be(n,e){if(n>=0){for(;n>127;)e.push(n&127|128),n=n>>>7;e.push(n)}else{for(let t=0;t<9;t++)e.push(n&127|128),n=n>>7;e.push(1)}}function jn(){let n=this.buf[this.pos++],e=n&127;if((n&128)==0)return this.assertBounds(),e;if(n=this.buf[this.pos++],e|=(n&127)<<7,(n&128)==0)return this.assertBounds(),e;if(n=this.buf[this.pos++],e|=(n&127)<<14,(n&128)==0)return this.assertBounds(),e;if(n=this.buf[this.pos++],e|=(n&127)<<21,(n&128)==0)return this.assertBounds(),e;n=this.buf[this.pos++],e|=(n&15)<<28;for(let t=5;(n&128)!==0&&t<10;t++)n=this.buf[this.pos++];if((n&128)!=0)throw new Error("invalid varint");return this.assertBounds(),e>>>0}var b;function _i(){let n=new DataView(new ArrayBuffer(8));b=globalThis.BigInt!==void 0&&typeof n.getBigInt64=="function"&&typeof n.getBigUint64=="function"&&typeof n.setBigInt64=="function"&&typeof n.setBigUint64=="function"?{MIN:BigInt("-9223372036854775808"),MAX:BigInt("9223372036854775807"),UMIN:BigInt("0"),UMAX:BigInt("18446744073709551615"),C:BigInt,V:n}:void 0}_i();function qn(n){if(!n)throw new Error("BigInt unavailable, see https://github.com/timostamm/protobuf-ts/blob/v1.0.8/MANUAL.md#bigint-support")}var Kn=/^-?[0-9]+$/,ae=4294967296,oe=2147483648,le=class{constructor(e,t){this.lo=e|0,this.hi=t|0}isZero(){return this.lo==0&&this.hi==0}toNumber(){let e=this.hi*ae+(this.lo>>>0);if(!Number.isSafeInteger(e))throw new Error("cannot convert to safe number");return e}},B=class n extends le{static from(e){if(b)switch(typeof e){case"string":if(e=="0")return this.ZERO;if(e=="")throw new Error("string is no integer");e=b.C(e);case"number":if(e===0)return this.ZERO;e=b.C(e);case"bigint":if(!e)return this.ZERO;if(e<b.UMIN)throw new Error("signed value for ulong");if(e>b.UMAX)throw new Error("ulong too large");return b.V.setBigUint64(0,e,!0),new n(b.V.getInt32(0,!0),b.V.getInt32(4,!0))}else switch(typeof e){case"string":if(e=="0")return this.ZERO;if(e=e.trim(),!Kn.test(e))throw new Error("string is no integer");let[t,i,r]=Ie(e);if(t)throw new Error("signed value for ulong");return new n(i,r);case"number":if(e==0)return this.ZERO;if(!Number.isSafeInteger(e))throw new Error("number is no integer");if(e<0)throw new Error("signed value for ulong");return new n(e,e/ae)}throw new Error("unknown value "+typeof e)}toString(){return b?this.toBigInt().toString():se(this.lo,this.hi)}toBigInt(){return qn(b),b.V.setInt32(0,this.lo,!0),b.V.setInt32(4,this.hi,!0),b.V.getBigUint64(0,!0)}};B.ZERO=new B(0,0);var x=class n extends le{static from(e){if(b)switch(typeof e){case"string":if(e=="0")return this.ZERO;if(e=="")throw new Error("string is no integer");e=b.C(e);case"number":if(e===0)return this.ZERO;e=b.C(e);case"bigint":if(!e)return this.ZERO;if(e<b.MIN)throw new Error("signed long too small");if(e>b.MAX)throw new Error("signed long too large");return b.V.setBigInt64(0,e,!0),new n(b.V.getInt32(0,!0),b.V.getInt32(4,!0))}else switch(typeof e){case"string":if(e=="0")return this.ZERO;if(e=e.trim(),!Kn.test(e))throw new Error("string is no integer");let[t,i,r]=Ie(e);if(t){if(r>oe||r==oe&&i!=0)throw new Error("signed long too small")}else if(r>=oe)throw new Error("signed long too large");let s=new n(i,r);return t?s.negate():s;case"number":if(e==0)return this.ZERO;if(!Number.isSafeInteger(e))throw new Error("number is no integer");return e>0?new n(e,e/ae):new n(-e,-e/ae).negate()}throw new Error("unknown value "+typeof e)}isNegative(){return(this.hi&oe)!==0}negate(){let e=~this.hi,t=this.lo;return t?t=~t+1:e+=1,new n(t,e)}toString(){if(b)return this.toBigInt().toString();if(this.isNegative()){let e=this.negate();return"-"+se(e.lo,e.hi)}return se(this.lo,this.hi)}toBigInt(){return qn(b),b.V.setInt32(0,this.lo,!0),b.V.setInt32(4,this.hi,!0),b.V.getBigInt64(0,!0)}};x.ZERO=new x(0,0);var Gn={readUnknownField:!0,readerFactory:n=>new Te(n)};function Hn(n){return n?Object.assign(Object.assign({},Gn),n):Gn}var Te=class{constructor(e,t){this.varint64=Wn,this.uint32=jn,this.buf=e,this.len=e.length,this.pos=0,this.view=new DataView(e.buffer,e.byteOffset,e.byteLength),this.textDecoder=t??new TextDecoder("utf-8",{fatal:!0,ignoreBOM:!0})}tag(){let e=this.uint32(),t=e>>>3,i=e&7;if(t<=0||i<0||i>5)throw new Error("illegal tag: field no "+t+" wire type "+i);return[t,i]}skip(e){let t=this.pos;switch(e){case u.Varint:for(;this.buf[this.pos++]&128;);break;case u.Bit64:this.pos+=4;case u.Bit32:this.pos+=4;break;case u.LengthDelimited:let i=this.uint32();this.pos+=i;break;case u.StartGroup:let r;for(;(r=this.tag()[1])!==u.EndGroup;)this.skip(r);break;default:throw new Error("cant skip wire type "+e)}return this.assertBounds(),this.buf.subarray(t,this.pos)}assertBounds(){if(this.pos>this.len)throw new RangeError("premature EOF")}int32(){return this.uint32()|0}sint32(){let e=this.uint32();return e>>>1^-(e&1)}int64(){return new x(...this.varint64())}uint64(){return new B(...this.varint64())}sint64(){let[e,t]=this.varint64(),i=-(e&1);return e=(e>>>1|(t&1)<<31)^i,t=t>>>1^i,new x(e,t)}bool(){let[e,t]=this.varint64();return e!==0||t!==0}fixed32(){return this.view.getUint32((this.pos+=4)-4,!0)}sfixed32(){return this.view.getInt32((this.pos+=4)-4,!0)}fixed64(){return new B(this.sfixed32(),this.sfixed32())}sfixed64(){return new x(this.sfixed32(),this.sfixed32())}float(){return this.view.getFloat32((this.pos+=4)-4,!0)}double(){return this.view.getFloat64((this.pos+=8)-8,!0)}bytes(){let e=this.uint32(),t=this.pos;return this.pos+=e,this.assertBounds(),this.buf.subarray(t,t+e)}string(){return this.textDecoder.decode(this.bytes())}};function O(n,e){if(!n)throw new Error(e)}var Fi=34028234663852886e22,Wi=-34028234663852886e22,ji=4294967295,qi=2147483647,Ki=-2147483648;function de(n){if(typeof n!="number")throw new Error("invalid int 32: "+typeof n);if(!Number.isInteger(n)||n>qi||n<Ki)throw new Error("invalid int 32: "+n)}function Pe(n){if(typeof n!="number")throw new Error("invalid uint 32: "+typeof n);if(!Number.isInteger(n)||n>ji||n<0)throw new Error("invalid uint 32: "+n)}function zn(n){if(typeof n!="number")throw new Error("invalid float 32: "+typeof n);if(Number.isFinite(n)&&(n>Fi||n<Wi))throw new Error("invalid float 32: "+n)}var Xn={writeUnknownFields:!0,writerFactory:()=>new Ve};function Yn(n){return n?Object.assign(Object.assign({},Xn),n):Xn}var Ve=class{constructor(e){this.stack=[],this.textEncoder=e??new TextEncoder,this.chunks=[],this.buf=[]}finish(){this.chunks.push(new Uint8Array(this.buf));let e=0;for(let r=0;r<this.chunks.length;r++)e+=this.chunks[r].length;let t=new Uint8Array(e),i=0;for(let r=0;r<this.chunks.length;r++)t.set(this.chunks[r],i),i+=this.chunks[r].length;return this.chunks=[],t}fork(){return this.stack.push({chunks:this.chunks,buf:this.buf}),this.chunks=[],this.buf=[],this}join(){let e=this.finish(),t=this.stack.pop();if(!t)throw new Error("invalid state, fork stack empty");return this.chunks=t.chunks,this.buf=t.buf,this.uint32(e.byteLength),this.raw(e)}tag(e,t){return this.uint32((e<<3|t)>>>0)}raw(e){return this.buf.length&&(this.chunks.push(new Uint8Array(this.buf)),this.buf=[]),this.chunks.push(e),this}uint32(e){for(Pe(e);e>127;)this.buf.push(e&127|128),e=e>>>7;return this.buf.push(e),this}int32(e){return de(e),Be(e,this.buf),this}bool(e){return this.buf.push(e?1:0),this}bytes(e){return this.uint32(e.byteLength),this.raw(e)}string(e){let t=this.textEncoder.encode(e);return this.uint32(t.byteLength),this.raw(t)}float(e){zn(e);let t=new Uint8Array(4);return new DataView(t.buffer).setFloat32(0,e,!0),this.raw(t)}double(e){let t=new Uint8Array(8);return new DataView(t.buffer).setFloat64(0,e,!0),this.raw(t)}fixed32(e){Pe(e);let t=new Uint8Array(4);return new DataView(t.buffer).setUint32(0,e,!0),this.raw(t)}sfixed32(e){de(e);let t=new Uint8Array(4);return new DataView(t.buffer).setInt32(0,e,!0),this.raw(t)}sint32(e){return de(e),e=(e<<1^e>>31)>>>0,Be(e,this.buf),this}sfixed64(e){let t=new Uint8Array(8),i=new DataView(t.buffer),r=x.from(e);return i.setInt32(0,r.lo,!0),i.setInt32(4,r.hi,!0),this.raw(t)}fixed64(e){let t=new Uint8Array(8),i=new DataView(t.buffer),r=B.from(e);return i.setInt32(0,r.lo,!0),i.setInt32(4,r.hi,!0),this.raw(t)}int64(e){let t=x.from(e);return re(t.lo,t.hi,this.buf),this}sint64(e){let t=x.from(e),i=t.hi>>31,r=t.lo<<1^i,s=(t.hi<<1|t.lo>>>31)^i;return re(r,s,this.buf),this}uint64(e){let t=B.from(e);return re(t.lo,t.hi,this.buf),this}};var ce=Symbol.for("protobuf-ts/message-type");function ve(n){let e=!1,t=[];for(let i=0;i<n.length;i++){let r=n.charAt(i);r=="_"?e=!0:/\d/.test(r)?(t.push(r),e=!0):e?(t.push(r.toUpperCase()),e=!1):i==0?t.push(r.toLowerCase()):t.push(r)}return t.join("")}var p;(function(n){n[n.DOUBLE=1]="DOUBLE",n[n.FLOAT=2]="FLOAT",n[n.INT64=3]="INT64",n[n.UINT64=4]="UINT64",n[n.INT32=5]="INT32",n[n.FIXED64=6]="FIXED64",n[n.FIXED32=7]="FIXED32",n[n.BOOL=8]="BOOL",n[n.STRING=9]="STRING",n[n.BYTES=12]="BYTES",n[n.UINT32=13]="UINT32",n[n.SFIXED32=15]="SFIXED32",n[n.SFIXED64=16]="SFIXED64",n[n.SINT32=17]="SINT32",n[n.SINT64=18]="SINT64"})(p||(p={}));var v;(function(n){n[n.BIGINT=0]="BIGINT",n[n.STRING=1]="STRING",n[n.NUMBER=2]="NUMBER"})(v||(v={}));var K;(function(n){n[n.NO=0]="NO",n[n.PACKED=1]="PACKED",n[n.UNPACKED=2]="UNPACKED"})(K||(K={}));function Jn(n){var e,t,i,r;return n.localName=(e=n.localName)!==null&&e!==void 0?e:ve(n.name),n.jsonName=(t=n.jsonName)!==null&&t!==void 0?t:ve(n.name),n.repeat=(i=n.repeat)!==null&&i!==void 0?i:K.NO,n.opt=(r=n.opt)!==null&&r!==void 0?r:n.repeat||n.oneof?!1:n.kind=="message",n}function A(n,e){switch(e){case v.BIGINT:return n.toBigInt();case v.NUMBER:return n.toNumber();default:return n.toString()}}function G(n,e=v.STRING){switch(n){case p.BOOL:return!1;case p.UINT64:case p.FIXED64:return A(B.ZERO,e);case p.INT64:case p.SFIXED64:case p.SINT64:return A(x.ZERO,e);case p.DOUBLE:case p.FLOAT:return 0;case p.BYTES:return new Uint8Array(0);case p.STRING:return"";default:return 0}}var ue=class{constructor(e){this.info=e}prepare(){var e;if(!this.fieldNoToField){let t=(e=this.info.fields)!==null&&e!==void 0?e:[];this.fieldNoToField=new Map(t.map(i=>[i.no,i]))}}read(e,t,i,r){this.prepare();let s=r===void 0?e.len:e.pos+r;for(;e.pos<s;){let[l,a]=e.tag(),o=this.fieldNoToField.get(l);if(!o){let g=i.readUnknownField;if(g=="throw")throw new Error(`Unknown field ${l} (wire type ${a}) for ${this.info.typeName}`);let M=e.skip(a);g!==!1&&(g===!0?f.onRead:g)(this.info.typeName,t,l,a,M);continue}let d=t,m=o.repeat,k=o.localName;switch(o.oneof&&(d=d[o.oneof],d.oneofKind!==k&&(d=t[o.oneof]={oneofKind:k})),o.kind){case"scalar":case"enum":let g=o.kind=="enum"?p.INT32:o.T,M=o.kind=="scalar"?o.L:void 0;if(m){let y=d[k];if(a==u.LengthDelimited&&g!=p.STRING&&g!=p.BYTES){let I=e.uint32()+e.pos;for(;e.pos<I;)y.push(this.scalar(e,g,M))}else y.push(this.scalar(e,g,M))}else d[k]=this.scalar(e,g,M);break;case"message":if(m){let y=d[k],I=o.T().internalBinaryRead(e,e.uint32(),i);y.push(I)}else d[k]=o.T().internalBinaryRead(e,e.uint32(),i,d[k]);break;case"map":let[ge,h]=this.mapEntry(o,e,i);d[k][ge]=h;break}}}mapEntry(e,t,i){let r=t.uint32(),s=t.pos+r,l,a;for(;t.pos<s;){let[o,d]=t.tag();switch(o){case 1:e.K==p.BOOL?l=t.bool().toString():l=this.scalar(t,e.K,v.STRING);break;case 2:switch(e.V.kind){case"scalar":a=this.scalar(t,e.V.T,e.V.L);break;case"enum":a=t.int32();break;case"message":a=e.V.T().internalBinaryRead(t,t.uint32(),i);break}break;default:throw new Error(`Unknown field ${o} (wire type ${d}) in map entry for ${this.info.typeName}#${e.name}`)}}if(l===void 0){let o=G(e.K);l=e.K==p.BOOL?o.toString():o}if(a===void 0)switch(e.V.kind){case"scalar":a=G(e.V.T,e.V.L);break;case"enum":a=0;break;case"message":a=e.V.T().create();break}return[l,a]}scalar(e,t,i){switch(t){case p.INT32:return e.int32();case p.STRING:return e.string();case p.BOOL:return e.bool();case p.DOUBLE:return e.double();case p.FLOAT:return e.float();case p.INT64:return A(e.int64(),i);case p.UINT64:return A(e.uint64(),i);case p.FIXED64:return A(e.fixed64(),i);case p.FIXED32:return e.fixed32();case p.BYTES:return e.bytes();case p.UINT32:return e.uint32();case p.SFIXED32:return e.sfixed32();case p.SFIXED64:return A(e.sfixed64(),i);case p.SINT32:return e.sint32();case p.SINT64:return A(e.sint64(),i)}}};var pe=class{constructor(e){this.info=e}prepare(){if(!this.fields){let e=this.info.fields?this.info.fields.concat():[];this.fields=e.sort((t,i)=>t.no-i.no)}}write(e,t,i){this.prepare();for(let s of this.fields){let l,a,o=s.repeat,d=s.localName;if(s.oneof){let m=e[s.oneof];if(m.oneofKind!==d)continue;l=m[d],a=!0}else l=e[d],a=!1;switch(s.kind){case"scalar":case"enum":let m=s.kind=="enum"?p.INT32:s.T;if(o)if(O(Array.isArray(l)),o==K.PACKED)this.packed(t,m,s.no,l);else for(let k of l)this.scalar(t,m,s.no,k,!0);else l===void 0?O(s.opt):this.scalar(t,m,s.no,l,a||s.opt);break;case"message":if(o){O(Array.isArray(l));for(let k of l)this.message(t,i,s.T(),s.no,k)}else this.message(t,i,s.T(),s.no,l);break;case"map":O(typeof l=="object"&&l!==null);for(let[k,g]of Object.entries(l))this.mapEntry(t,i,s,k,g);break}}let r=i.writeUnknownFields;r!==!1&&(r===!0?f.onWrite:r)(this.info.typeName,e,t)}mapEntry(e,t,i,r,s){e.tag(i.no,u.LengthDelimited),e.fork();let l=r;switch(i.K){case p.INT32:case p.FIXED32:case p.UINT32:case p.SFIXED32:case p.SINT32:l=Number.parseInt(r);break;case p.BOOL:O(r=="true"||r=="false"),l=r=="true";break}switch(this.scalar(e,i.K,1,l,!0),i.V.kind){case"scalar":this.scalar(e,i.V.T,2,s,!0);break;case"enum":this.scalar(e,p.INT32,2,s,!0);break;case"message":this.message(e,t,i.V.T(),2,s);break}e.join()}message(e,t,i,r,s){s!==void 0&&(i.internalBinaryWrite(s,e.tag(r,u.LengthDelimited).fork(),t),e.join())}scalar(e,t,i,r,s){let[l,a,o]=this.scalarInfo(t,r);(!o||s)&&(e.tag(i,l),e[a](r))}packed(e,t,i,r){if(!r.length)return;O(t!==p.BYTES&&t!==p.STRING),e.tag(i,u.LengthDelimited),e.fork();let[,s]=this.scalarInfo(t);for(let l=0;l<r.length;l++)e[s](r[l]);e.join()}scalarInfo(e,t){let i=u.Varint,r,s=t===void 0,l=t===0;switch(e){case p.INT32:r="int32";break;case p.STRING:l=s||!t.length,i=u.LengthDelimited,r="string";break;case p.BOOL:l=t===!1,r="bool";break;case p.UINT32:r="uint32";break;case p.DOUBLE:i=u.Bit64,r="double";break;case p.FLOAT:i=u.Bit32,r="float";break;case p.INT64:l=s||x.from(t).isZero(),r="int64";break;case p.UINT64:l=s||B.from(t).isZero(),r="uint64";break;case p.FIXED64:l=s||B.from(t).isZero(),i=u.Bit64,r="fixed64";break;case p.BYTES:l=s||!t.byteLength,i=u.LengthDelimited,r="bytes";break;case p.FIXED32:i=u.Bit32,r="fixed32";break;case p.SFIXED32:i=u.Bit32,r="sfixed32";break;case p.SFIXED64:l=s||x.from(t).isZero(),i=u.Bit64,r="sfixed64";break;case p.SINT32:r="sint32";break;case p.SINT64:l=s||x.from(t).isZero(),r="sint64";break}return[i,r,s||l]}};function $n(n){let e=n.messagePrototype?Object.create(n.messagePrototype):Object.defineProperty({},ce,{value:n});for(let t of n.fields){let i=t.localName;if(!t.opt)if(t.oneof)e[t.oneof]={oneofKind:void 0};else if(t.repeat)e[i]=[];else switch(t.kind){case"scalar":e[i]=G(t.T,t.L);break;case"enum":e[i]=0;break;case"map":e[i]={};break}}return e}function w(n,e,t){let i,r=t,s;for(let l of n.fields){let a=l.localName;if(l.oneof){let o=r[l.oneof];if(o?.oneofKind==null)continue;if(i=o[a],s=e[l.oneof],s.oneofKind=o.oneofKind,i==null){delete s[a];continue}}else if(i=r[a],s=e,i==null)continue;switch(l.repeat&&(s[a].length=i.length),l.kind){case"scalar":case"enum":if(l.repeat)for(let d=0;d<i.length;d++)s[a][d]=i[d];else s[a]=i;break;case"message":let o=l.T();if(l.repeat)for(let d=0;d<i.length;d++)s[a][d]=o.create(i[d]);else s[a]===void 0?s[a]=o.create(i):o.mergePartial(s[a],i);break;case"map":switch(l.V.kind){case"scalar":case"enum":Object.assign(s[a],i);break;case"message":let d=l.V.T();for(let m of Object.keys(i))s[a][m]=d.create(i[m]);break}break}}}var Zn=Object.getOwnPropertyDescriptors(Object.getPrototypeOf({})),Gi=Zn[ce]={},c=class{constructor(e,t,i){this.defaultCheckDepth=16,this.typeName=e,this.fields=t.map(Jn),this.options=i??{},Gi.value=this,this.messagePrototype=Object.create(null,Zn),this.refBinReader=new ue(this),this.refBinWriter=new pe(this)}create(e){let t=$n(this);return e!==void 0&&w(this,t,e),t}fromBinary(e,t){let i=Hn(t);return this.internalBinaryRead(i.readerFactory(e),e.byteLength,i)}toBinary(e,t){let i=Yn(t);return this.internalBinaryWrite(e,i.writerFactory(),i).finish()}internalBinaryWrite(e,t,i){return this.refBinWriter.write(e,t,i),t}internalBinaryRead(e,t,i,r){let s=r??this.create();return this.refBinReader.read(e,s,i,t),s}};var Ae=class extends c{constructor(){super("bilibili.playershared.VodInfo",[{no:5,name:"stream_list",kind:"message",repeat:2,T:()=>me},{no:6,name:"dash_audio",kind:"message",repeat:2,T:()=>H},{no:7,name:"dolby",kind:"message",T:()=>qe},{no:9,name:"loss_less_item",kind:"message",T:()=>Ke},{no:14,name:"solution",kind:"map",K:9,V:{kind:"message",T:()=>Yi}}])}},Qn=new Ae,Ue=class extends c{constructor(){super("bilibili.playershared.Stream",[{no:2,name:"dash_video",kind:"message",oneof:"content",T:()=>ei},{no:3,name:"segment_video",kind:"message",oneof:"content",T:()=>Hi},{no:4,name:"multi_dash_video",kind:"message",oneof:"content",T:()=>Xi}])}},me=new Ue;var Ne=class extends c{constructor(){super("bilibili.playershared.DashVideo",[{no:1,name:"base_url",kind:"scalar",T:9},{no:2,name:"backup_url",kind:"scalar",repeat:2,T:9}])}},ei=new Ne,De=class extends c{constructor(){super("bilibili.playershared.SegmentVideo",[{no:1,name:"segment",kind:"message",repeat:2,T:()=>zi}])}},Hi=new De,Ee=class extends c{constructor(){super("bilibili.playershared.ResponseUrl",[{no:4,name:"base_url",kind:"scalar",T:9},{no:5,name:"backup_url",kind:"scalar",repeat:2,T:9}])}},zi=new Ee,Me=class extends c{constructor(){super("bilibili.playershared.MultiDashVideo",[{no:1,name:"dash_videos",kind:"message",repeat:2,T:()=>ei}])}},Xi=new Me,Oe=class extends c{constructor(){super("bilibili.playershared.DashItem",[{no:2,name:"base_url",kind:"scalar",T:9},{no:3,name:"backup_url",kind:"scalar",repeat:2,T:9}])}},H=new Oe,Ce=class extends c{constructor(){super("bilibili.playershared.DolbyItem",[{no:2,name:"audio",kind:"message",repeat:2,T:()=>H}])}},qe=new Ce,Le=class extends c{constructor(){super("bilibili.playershared.LossLessItem",[{no:1,name:"is_lossless_audio",kind:"scalar",T:8},{no:2,name:"audio",kind:"message",T:()=>H},{no:3,name:"need_vip",kind:"scalar",T:8}])}},Ke=new Le,Se=class extends c{constructor(){super("bilibili.playershared.StreamSolution",[{no:1,name:"stream_list",kind:"message",repeat:2,T:()=>me}])}},Yi=new Se,_e=class extends c{constructor(){super("bilibili.playershared.PlayArcConf",[{no:1,name:"arc_confs",kind:"map",K:5,V:{kind:"message",T:()=>fe}}])}},ti=new _e,Fe=class extends c{constructor(){super("bilibili.playershared.ArcConf",[{no:1,name:"is_support",kind:"scalar",T:8},{no:2,name:"disabled",kind:"scalar",T:8},{no:3,name:"extra_content",kind:"message",T:()=>Ji},{no:4,name:"unsupport_scene",kind:"scalar",repeat:2,T:12}])}},fe=new Fe,We=class extends c{constructor(){super("bilibili.playershared.ExtraContent",[{no:1,name:"disable_reason",kind:"scalar",T:9},{no:2,name:"disable_code",kind:"scalar",T:3,L:0}])}},Ji=new We;var je=class extends c{constructor(){super("bilibili.playershared.ViewInfo",[{no:2,name:"prompt_bar",kind:"scalar",opt:!0,T:12}])}},ni=new je;var Ge=class extends c{constructor(){super("bilibili.app.playerunite.v1.PlayViewUniteReply",[{no:1,name:"vod_info",kind:"message",T:()=>Qn},{no:2,name:"play_arc_conf",kind:"message",T:()=>ti},{no:9,name:"view_info",kind:"message",T:()=>ni}])}},He=new Ge;var ze=class extends c{constructor(){super("bilibili.app.playurl.v1.PlayViewReply",[{no:1,name:"video_info",kind:"message",T:()=>$i},{no:5,name:"play_arc",kind:"message",T:()=>Zi}])}},Je=new ze,Xe=class extends c{constructor(){super("bilibili.app.playurl.v1.VideoInfo",[{no:5,name:"stream_list",kind:"message",repeat:2,T:()=>me},{no:6,name:"dash_audio",kind:"message",repeat:2,T:()=>H},{no:7,name:"dolby",kind:"message",T:()=>qe},{no:9,name:"loss_less_item",kind:"message",T:()=>Ke}])}},$i=new Xe,Ye=class extends c{constructor(){super("bilibili.app.playurl.v1.PlayArcConf",[{no:1,name:"background_play_conf",kind:"message",T:()=>fe},{no:3,name:"cast_conf",kind:"message",T:()=>fe}])}},Zi=new Ye;var $e=class extends c{constructor(){super("bilibili.pgc.gateway.player.v2.PlayViewReply",[{no:5,name:"view_info",kind:"message",T:()=>Qi},{no:6,name:"play_ext_conf",kind:"message",T:()=>er}])}},tt=new $e,Ze=class extends c{constructor(){super("bilibili.pgc.gateway.player.v2.ViewInfo",[{no:8,name:"try_watch_prompt_bar",kind:"scalar",opt:!0,T:12}])}},Qi=new Ze,Qe=class extends c{constructor(){super("bilibili.pgc.gateway.player.v2.PlayAbilityExtConf",[{no:1,name:"allow_close_subtitle",kind:"scalar",T:8},{no:3,name:"cast_tips",kind:"message",T:()=>tr}])}},er=new Qe,et=class extends c{constructor(){super("bilibili.pgc.gateway.player.v2.CastTips",[{no:1,name:"code",kind:"scalar",T:5},{no:2,name:"message",kind:"scalar",T:9}])}},tr=new et;var ii=(t=>(t[t.TAB_NONE=0]="TAB_NONE",t[t.TAB_INTRODUCTION=1]="TAB_INTRODUCTION",t))(ii||{}),Ut=(o=>(o[o.UNKNOWN=0]="UNKNOWN",o[o.UGC_HEADLINE=3]="UGC_HEADLINE",o[o.ACTIVITY=18]="ACTIVITY",o[o.RELATED_RECOMMEND=28]="RELATED_RECOMMEND",o[o.PAY_BAR=29]="PAY_BAR",o[o.SPECIALTAG=37]="SPECIALTAG",o[o.MERCHANDISE=55]="MERCHANDISE",o[o.VIDEO_MENTIONS=63]="VIDEO_MENTIONS",o))(Ut||{}),Nt=(a=>(a[a.CARD_TYPE_UNKNOWN=0]="CARD_TYPE_UNKNOWN",a[a.AV=1]="AV",a[a.GAME=4]="GAME",a[a.CM_TYPE=5]="CM_TYPE",a[a.LIVE=6]="LIVE",a[a.AI_RECOMMEND=7]="AI_RECOMMEND",a[a.COURSE=11]="COURSE",a))(Nt||{}),pt=class extends c{constructor(){super("bilibili.app.viewunite.v1.ViewReply",[{no:3,name:"req_user",kind:"message",T:()=>nt},{no:5,name:"tab",kind:"message",T:()=>it},{no:7,name:"cm",kind:"scalar",opt:!0,T:12}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return e!==void 0&&w(this,t,e),t}internalBinaryRead(e,t,i,r){let s=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,o]=e.tag();switch(a){case 3:s.reqUser=nt.internalBinaryRead(e,e.uint32(),i,s.reqUser);break;case 5:s.tab=it.internalBinaryRead(e,e.uint32(),i,s.tab);break;case 7:s.cm=e.bytes();break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${o}) for ${this.typeName}`);let m=e.skip(o);d!==!1&&(d===!0?f.onRead:d)(this.typeName,s,a,o,m)}}return s}internalBinaryWrite(e,t,i){e.reqUser&&nt.internalBinaryWrite(e.reqUser,t.tag(3,u.LengthDelimited).fork(),i).join(),e.tab&&it.internalBinaryWrite(e.tab,t.tag(5,u.LengthDelimited).fork(),i).join(),e.cm!==void 0&&t.tag(7,u.LengthDelimited).bytes(e.cm);let r=i.writeUnknownFields;return r!==!1&&(r==!0?f.onWrite:r)(this.typeName,e,t),t}},Dt=new pt,mt=class extends c{constructor(){super("bilibili.app.viewunite.v1.ReqUser",[{no:7,name:"elec_plus_btn",kind:"scalar",opt:!0,T:12}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return e!==void 0&&w(this,t,e),t}internalBinaryRead(e,t,i,r){let s=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,o]=e.tag();switch(a){case 7:s.elecPlusBtn=e.bytes();break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${o}) for ${this.typeName}`);let m=e.skip(o);d!==!1&&(d===!0?f.onRead:d)(this.typeName,s,a,o,m)}}return s}internalBinaryWrite(e,t,i){e.elecPlusBtn!==void 0&&t.tag(7,u.LengthDelimited).bytes(e.elecPlusBtn);let r=i.writeUnknownFields;return r!==!1&&(r==!0?f.onWrite:r)(this.typeName,e,t),t}},nt=new mt,ft=class extends c{constructor(){super("bilibili.app.viewunite.v1.Tab",[{no:1,name:"tab_module",kind:"message",repeat:2,T:()=>rt}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return t.tabModule=[],e!==void 0&&w(this,t,e),t}internalBinaryRead(e,t,i,r){let s=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,o]=e.tag();switch(a){case 1:s.tabModule.push(rt.internalBinaryRead(e,e.uint32(),i));break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${o}) for ${this.typeName}`);let m=e.skip(o);d!==!1&&(d===!0?f.onRead:d)(this.typeName,s,a,o,m)}}return s}internalBinaryWrite(e,t,i){for(let s=0;s<e.tabModule.length;s++)rt.internalBinaryWrite(e.tabModule[s],t.tag(1,u.LengthDelimited).fork(),i).join();let r=i.writeUnknownFields;return r!==!1&&(r==!0?f.onWrite:r)(this.typeName,e,t),t}},it=new ft,ht=class extends c{constructor(){super("bilibili.app.viewunite.v1.TabModule",[{no:1,name:"tab_type",kind:"enum",T:()=>["bilibili.app.viewunite.v1.TabType",ii]},{no:2,name:"introduction",kind:"message",oneof:"tab",T:()=>st}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return t.tabType=0,t.tab={oneofKind:void 0},e!==void 0&&w(this,t,e),t}internalBinaryRead(e,t,i,r){let s=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,o]=e.tag();switch(a){case 1:s.tabType=e.int32();break;case 2:s.tab={oneofKind:"introduction",introduction:st.internalBinaryRead(e,e.uint32(),i,s.tab.introduction)};break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${o}) for ${this.typeName}`);let m=e.skip(o);d!==!1&&(d===!0?f.onRead:d)(this.typeName,s,a,o,m)}}return s}internalBinaryWrite(e,t,i){e.tabType!==0&&t.tag(1,u.Varint).int32(e.tabType),e.tab.oneofKind==="introduction"&&st.internalBinaryWrite(e.tab.introduction,t.tag(2,u.LengthDelimited).fork(),i).join();let r=i.writeUnknownFields;return r!==!1&&(r==!0?f.onWrite:r)(this.typeName,e,t),t}},rt=new ht,yt=class extends c{constructor(){super("bilibili.app.viewunite.v1.IntroductionTab",[{no:2,name:"modules",kind:"message",repeat:2,T:()=>S}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return t.modules=[],e!==void 0&&w(this,t,e),t}internalBinaryRead(e,t,i,r){let s=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,o]=e.tag();switch(a){case 2:s.modules.push(S.internalBinaryRead(e,e.uint32(),i));break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${o}) for ${this.typeName}`);let m=e.skip(o);d!==!1&&(d===!0?f.onRead:d)(this.typeName,s,a,o,m)}}return s}internalBinaryWrite(e,t,i){for(let s=0;s<e.modules.length;s++)S.internalBinaryWrite(e.modules[s],t.tag(2,u.LengthDelimited).fork(),i).join();let r=i.writeUnknownFields;return r!==!1&&(r==!0?f.onWrite:r)(this.typeName,e,t),t}},st=new yt,bt=class extends c{constructor(){super("bilibili.app.viewunite.v1.Module",[{no:1,name:"type",kind:"enum",T:()=>["bilibili.app.viewunite.v1.ModuleType",Ut]},{no:5,name:"head_line",kind:"message",oneof:"data",T:()=>ot},{no:22,name:"relates",kind:"message",oneof:"data",T:()=>at}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return t.type=0,t.data={oneofKind:void 0},e!==void 0&&w(this,t,e),t}internalBinaryRead(e,t,i,r){let s=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,o]=e.tag();switch(a){case 1:s.type=e.int32();break;case 5:s.data={oneofKind:"headLine",headLine:ot.internalBinaryRead(e,e.uint32(),i,s.data.headLine)};break;case 22:s.data={oneofKind:"relates",relates:at.internalBinaryRead(e,e.uint32(),i,s.data.relates)};break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${o}) for ${this.typeName}`);let m=e.skip(o);d!==!1&&(d===!0?f.onRead:d)(this.typeName,s,a,o,m)}}return s}internalBinaryWrite(e,t,i){e.type!==0&&t.tag(1,u.Varint).int32(e.type),e.data.oneofKind==="headLine"&&ot.internalBinaryWrite(e.data.headLine,t.tag(5,u.LengthDelimited).fork(),i).join(),e.data.oneofKind==="relates"&&at.internalBinaryWrite(e.data.relates,t.tag(22,u.LengthDelimited).fork(),i).join();let r=i.writeUnknownFields;return r!==!1&&(r==!0?f.onWrite:r)(this.typeName,e,t),t}},S=new bt,gt=class extends c{constructor(){super("bilibili.app.viewunite.v1.Headline",[{no:1,name:"label",kind:"scalar",opt:!0,T:12}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return e!==void 0&&w(this,t,e),t}internalBinaryRead(e,t,i,r){let s=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,o]=e.tag();switch(a){case 1:s.label=e.bytes();break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${o}) for ${this.typeName}`);let m=e.skip(o);d!==!1&&(d===!0?f.onRead:d)(this.typeName,s,a,o,m)}}return s}internalBinaryWrite(e,t,i){e.label!==void 0&&t.tag(1,u.LengthDelimited).bytes(e.label);let r=i.writeUnknownFields;return r!==!1&&(r==!0?f.onWrite:r)(this.typeName,e,t),t}},ot=new gt,wt=class extends c{constructor(){super("bilibili.app.viewunite.v1.Relates",[{no:1,name:"cards",kind:"message",repeat:2,T:()=>_}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return t.cards=[],e!==void 0&&w(this,t,e),t}internalBinaryRead(e,t,i,r){let s=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,o]=e.tag();switch(a){case 1:s.cards.push(_.internalBinaryRead(e,e.uint32(),i));break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${o}) for ${this.typeName}`);let m=e.skip(o);d!==!1&&(d===!0?f.onRead:d)(this.typeName,s,a,o,m)}}return s}internalBinaryWrite(e,t,i){for(let s=0;s<e.cards.length;s++)_.internalBinaryWrite(e.cards[s],t.tag(1,u.LengthDelimited).fork(),i).join();let r=i.writeUnknownFields;return r!==!1&&(r==!0?f.onWrite:r)(this.typeName,e,t),t}},at=new wt,Rt=class extends c{constructor(){super("bilibili.app.viewunite.v1.RelateCard",[{no:1,name:"relate_card_type",kind:"enum",T:()=>["bilibili.app.viewunite.v1.RelateCardType",Nt]},{no:11,name:"cm_stock",kind:"scalar",T:12},{no:12,name:"basic_info",kind:"message",T:()=>lt}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return t.relateCardType=0,t.cmStock=new Uint8Array(0),e!==void 0&&w(this,t,e),t}internalBinaryRead(e,t,i,r){let s=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,o]=e.tag();switch(a){case 1:s.relateCardType=e.int32();break;case 11:s.cmStock=e.bytes();break;case 12:s.basicInfo=lt.internalBinaryRead(e,e.uint32(),i,s.basicInfo);break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${o}) for ${this.typeName}`);let m=e.skip(o);d!==!1&&(d===!0?f.onRead:d)(this.typeName,s,a,o,m)}}return s}internalBinaryWrite(e,t,i){e.relateCardType!==0&&t.tag(1,u.Varint).int32(e.relateCardType),e.cmStock.length&&t.tag(11,u.LengthDelimited).bytes(e.cmStock),e.basicInfo&&lt.internalBinaryWrite(e.basicInfo,t.tag(12,u.LengthDelimited).fork(),i).join();let r=i.writeUnknownFields;return r!==!1&&(r==!0?f.onWrite:r)(this.typeName,e,t),t}},_=new Rt,kt=class extends c{constructor(){super("bilibili.app.viewunite.v1.CardBasicInfo",[{no:4,name:"uri",kind:"scalar",T:9},{no:6,name:"unique_id",kind:"scalar",T:9}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return t.uri="",t.uniqueId="",e!==void 0&&w(this,t,e),t}internalBinaryRead(e,t,i,r){let s=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,o]=e.tag();switch(a){case 4:s.uri=e.string();break;case 6:s.uniqueId=e.string();break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${o}) for ${this.typeName}`);let m=e.skip(o);d!==!1&&(d===!0?f.onRead:d)(this.typeName,s,a,o,m)}}return s}internalBinaryWrite(e,t,i){e.uri!==""&&t.tag(4,u.LengthDelimited).string(e.uri),e.uniqueId!==""&&t.tag(6,u.LengthDelimited).string(e.uniqueId);let r=i.writeUnknownFields;return r!==!1&&(r==!0?f.onWrite:r)(this.typeName,e,t),t}},lt=new kt,xt=class extends c{constructor(){super("bilibili.app.viewunite.v1.AIRelateAsyncReply",[{no:1,name:"cm",kind:"scalar",opt:!0,T:12},{no:2,name:"module",kind:"message",T:()=>dt}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return e!==void 0&&w(this,t,e),t}internalBinaryRead(e,t,i,r){let s=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,o]=e.tag();switch(a){case 1:s.cm=e.bytes();break;case 2:s.module=dt.internalBinaryRead(e,e.uint32(),i,s.module);break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${o}) for ${this.typeName}`);let m=e.skip(o);d!==!1&&(d===!0?f.onRead:d)(this.typeName,s,a,o,m)}}return s}internalBinaryWrite(e,t,i){e.cm!==void 0&&t.tag(1,u.LengthDelimited).bytes(e.cm),e.module&&dt.internalBinaryWrite(e.module,t.tag(2,u.LengthDelimited).fork(),i).join();let r=i.writeUnknownFields;return r!==!1&&(r==!0?f.onWrite:r)(this.typeName,e,t),t}},Et=new xt,It=class extends c{constructor(){super("bilibili.app.viewunite.v1.AsyncModule",[{no:1,name:"modules",kind:"message",repeat:2,T:()=>S}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return t.modules=[],e!==void 0&&w(this,t,e),t}internalBinaryRead(e,t,i,r){let s=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,o]=e.tag();switch(a){case 1:s.modules.push(S.internalBinaryRead(e,e.uint32(),i));break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${o}) for ${this.typeName}`);let m=e.skip(o);d!==!1&&(d===!0?f.onRead:d)(this.typeName,s,a,o,m)}}return s}internalBinaryWrite(e,t,i){for(let s=0;s<e.modules.length;s++)S.internalBinaryWrite(e.modules[s],t.tag(1,u.LengthDelimited).fork(),i).join();let r=i.writeUnknownFields;return r!==!1&&(r==!0?f.onWrite:r)(this.typeName,e,t),t}},dt=new It,Bt=class extends c{constructor(){super("bilibili.app.viewunite.v1.RelatesFeedReply",[{no:1,name:"relates",kind:"message",repeat:2,T:()=>_}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return t.relates=[],e!==void 0&&w(this,t,e),t}internalBinaryRead(e,t,i,r){let s=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,o]=e.tag();switch(a){case 1:s.relates.push(_.internalBinaryRead(e,e.uint32(),i));break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${o}) for ${this.typeName}`);let m=e.skip(o);d!==!1&&(d===!0?f.onRead:d)(this.typeName,s,a,o,m)}}return s}internalBinaryWrite(e,t,i){for(let s=0;s<e.relates.length;s++)_.internalBinaryWrite(e.relates[s],t.tag(1,u.LengthDelimited).fork(),i).join();let r=i.writeUnknownFields;return r!==!1&&(r==!0?f.onWrite:r)(this.typeName,e,t),t}},Mt=new Bt;var Tt=class extends c{constructor(){super("bilibili.app.viewunite.v1.ViewProgressReply",[{no:1,name:"video_guide",kind:"message",T:()=>ct},{no:2,name:"chronos",kind:"message",T:()=>X},{no:4,name:"dm",kind:"scalar",opt:!0,T:12}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return e!==void 0&&w(this,t,e),t}internalBinaryRead(e,t,i,r){let s=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,o]=e.tag();switch(a){case 1:s.videoGuide=ct.internalBinaryRead(e,e.uint32(),i,s.videoGuide);break;case 2:s.chronos=X.internalBinaryRead(e,e.uint32(),i,s.chronos);break;case 4:s.dm=e.bytes();break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${o}) for ${this.typeName}`);let m=e.skip(o);d!==!1&&(d===!0?f.onRead:d)(this.typeName,s,a,o,m)}}return s}internalBinaryWrite(e,t,i){e.videoGuide&&ct.internalBinaryWrite(e.videoGuide,t.tag(1,u.LengthDelimited).fork(),i).join(),e.chronos&&X.internalBinaryWrite(e.chronos,t.tag(2,u.LengthDelimited).fork(),i).join(),e.dm!==void 0&&t.tag(4,u.LengthDelimited).bytes(e.dm);let r=i.writeUnknownFields;return r!==!1&&(r==!0?f.onWrite:r)(this.typeName,e,t),t}},Ot=new Tt,Pt=class extends c{constructor(){super("bilibili.app.viewunite.v1.VideoGuide",[{no:2,name:"video_point",kind:"message",T:()=>ut}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return e!==void 0&&w(this,t,e),t}internalBinaryRead(e,t,i,r){let s=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,o]=e.tag();switch(a){case 2:s.videoPoint=ut.internalBinaryRead(e,e.uint32(),i,s.videoPoint);break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${o}) for ${this.typeName}`);let m=e.skip(o);d!==!1&&(d===!0?f.onRead:d)(this.typeName,s,a,o,m)}}return s}internalBinaryWrite(e,t,i){e.videoPoint&&ut.internalBinaryWrite(e.videoPoint,t.tag(2,u.LengthDelimited).fork(),i).join();let r=i.writeUnknownFields;return r!==!1&&(r==!0?f.onWrite:r)(this.typeName,e,t),t}},ct=new Pt,Vt=class extends c{constructor(){super("bilibili.app.viewunite.v1.VideoViewPoint",[{no:1,name:"points",kind:"message",repeat:2,T:()=>z},{no:3,name:"point_permanent",kind:"scalar",T:8}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return t.points=[],t.pointPermanent=!1,e!==void 0&&w(this,t,e),t}internalBinaryRead(e,t,i,r){let s=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,o]=e.tag();switch(a){case 1:s.points.push(z.internalBinaryRead(e,e.uint32(),i));break;case 3:s.pointPermanent=e.bool();break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${o}) for ${this.typeName}`);let m=e.skip(o);d!==!1&&(d===!0?f.onRead:d)(this.typeName,s,a,o,m)}}return s}internalBinaryWrite(e,t,i){for(let s=0;s<e.points.length;s++)z.internalBinaryWrite(e.points[s],t.tag(1,u.LengthDelimited).fork(),i).join();e.pointPermanent!==!1&&t.tag(3,u.Varint).bool(e.pointPermanent);let r=i.writeUnknownFields;return r!==!1&&(r==!0?f.onWrite:r)(this.typeName,e,t),t}},ut=new Vt,vt=class extends c{constructor(){super("bilibili.app.viewunite.v1.VideoPoint",[{no:1,name:"type",kind:"scalar",T:5},{no:2,name:"from",kind:"scalar",T:3,L:0},{no:3,name:"to",kind:"scalar",T:3,L:0},{no:4,name:"content",kind:"scalar",T:9},{no:5,name:"cover",kind:"scalar",T:9}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return t.type=0,t.from=0n,t.to=0n,t.content="",t.cover="",e!==void 0&&w(this,t,e),t}internalBinaryRead(e,t,i,r){let s=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,o]=e.tag();switch(a){case 1:s.type=e.int32();break;case 2:s.from=e.int64().toBigInt();break;case 3:s.to=e.int64().toBigInt();break;case 4:s.content=e.string();break;case 5:s.cover=e.string();break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${o}) for ${this.typeName}`);let m=e.skip(o);d!==!1&&(d===!0?f.onRead:d)(this.typeName,s,a,o,m)}}return s}internalBinaryWrite(e,t,i){e.type!==0&&t.tag(1,u.Varint).int32(e.type),e.from!==0n&&t.tag(2,u.Varint).int64(e.from),e.to!==0n&&t.tag(3,u.Varint).int64(e.to),e.content!==""&&t.tag(4,u.LengthDelimited).string(e.content),e.cover!==""&&t.tag(5,u.LengthDelimited).string(e.cover);let r=i.writeUnknownFields;return r!==!1&&(r==!0?f.onWrite:r)(this.typeName,e,t),t}},z=new vt,At=class extends c{constructor(){super("bilibili.app.viewunite.v1.Chronos",[{no:1,name:"md5",kind:"scalar",T:9},{no:2,name:"file",kind:"scalar",T:9},{no:3,name:"sign",kind:"scalar",opt:!0,T:9}])}create(e){let t=globalThis.Object.create(this.messagePrototype);return t.md5="",t.file="",e!==void 0&&w(this,t,e),t}internalBinaryRead(e,t,i,r){let s=r??this.create(),l=e.pos+t;for(;e.pos<l;){let[a,o]=e.tag();switch(a){case 1:s.md5=e.string();break;case 2:s.file=e.string();break;case 3:s.sign=e.string();break;default:let d=i.readUnknownField;if(d==="throw")throw new globalThis.Error(`Unknown field ${a} (wire type ${o}) for ${this.typeName}`);let m=e.skip(o);d!==!1&&(d===!0?f.onRead:d)(this.typeName,s,a,o,m)}}return s}internalBinaryWrite(e,t,i){e.md5!==""&&t.tag(1,u.LengthDelimited).string(e.md5),e.file!==""&&t.tag(2,u.LengthDelimited).string(e.file),e.sign!==void 0&&t.tag(3,u.LengthDelimited).string(e.sign);let r=i.writeUnknownFields;return r!==!1&&(r==!0?f.onWrite:r)(this.typeName,e,t),t}},X=new At;var Ct=class extends c{constructor(){super("bilibili.app.view.v1.ViewReply",[{no:4,name:"req_user",kind:"message",T:()=>nr},{no:10,name:"relates",kind:"message",repeat:2,T:()=>ri},{no:23,name:"label",kind:"scalar",opt:!0,T:12},{no:30,name:"cms",kind:"scalar",repeat:2,T:12},{no:31,name:"cm_config",kind:"scalar",opt:!0,T:12},{no:41,name:"cm_ipad",kind:"scalar",opt:!0,T:12},{no:50,name:"special_cell_new",kind:"scalar",repeat:2,T:12}])}},Wt=new Ct,Lt=class extends c{constructor(){super("bilibili.app.view.v1.ReqUser",[{no:9,name:"elec_plus_btn",kind:"scalar",opt:!0,T:12}])}},nr=new Lt,St=class extends c{constructor(){super("bilibili.app.view.v1.Relate",[{no:9,name:"uri",kind:"scalar",T:9},{no:28,name:"cm",kind:"scalar",T:12}])}},ri=new St,_t=class extends c{constructor(){super("bilibili.app.view.v1.RelatesFeedReply",[{no:1,name:"list",kind:"message",repeat:2,T:()=>ri}])}},jt=new _t;var Ft=class extends c{constructor(){super("bilibili.app.view.v1.ViewProgressReply",[{no:1,name:"video_guide",kind:"scalar",opt:!0,T:12},{no:2,name:"chronos",kind:"message",T:()=>X},{no:4,name:"points",kind:"message",repeat:2,T:()=>z},{no:6,name:"point_permanent",kind:"scalar",T:8}])}},qt=new Ft;var sn=(s=>(s[s.DYN_NONE=0]="DYN_NONE",s[s.AV=2]="AV",s[s.AD=15]="AD",s[s.LIVE_RCMD=18]="LIVE_RCMD",s[s.UGC_SEASON=20]="UGC_SEASON",s))(sn||{}),oi=(t=>(t[t.MODULE_NONE=0]="MODULE_NONE",t[t.MODULE_DYNAMIC=4]="MODULE_DYNAMIC",t))(oi||{}),ai=(t=>(t[t.MDL_DYN_ARCHIVE=0]="MDL_DYN_ARCHIVE",t[t.MDL_DYN_UGC_SEASON=14]="MDL_DYN_UGC_SEASON",t))(ai||{}),Kt=class extends c{constructor(){super("bilibili.app.dynamic.v2.DynAllReply",[{no:1,name:"dynamic_list",kind:"message",T:()=>ir},{no:2,name:"up_list",kind:"message",T:()=>dr},{no:3,name:"topic_list",kind:"scalar",opt:!0,T:12}])}},on=new Kt,Gt=class extends c{constructor(){super("bilibili.app.dynamic.v2.DynamicList",[{no:1,name:"list",kind:"message",repeat:2,T:()=>he}])}},ir=new Gt,Ht=class extends c{constructor(){super("bilibili.app.dynamic.v2.DynamicItem",[{no:1,name:"card_type",kind:"enum",T:()=>["bilibili.app.dynamic.v2.DynamicType",sn]},{no:3,name:"modules",kind:"message",repeat:2,T:()=>rr},{no:4,name:"extend",kind:"message",T:()=>lr}])}},he=new Ht,zt=class extends c{constructor(){super("bilibili.app.dynamic.v2.Module",[{no:1,name:"module_type",kind:"enum",T:()=>["bilibili.app.dynamic.v2.DynModuleType",oi]},{no:5,name:"module_dynamic",kind:"message",oneof:"moduleItem",T:()=>sr}])}},rr=new zt,Xt=class extends c{constructor(){super("bilibili.app.dynamic.v2.ModuleDynamic",[{no:1,name:"type",kind:"enum",T:()=>["bilibili.app.dynamic.v2.ModuleDynamicType",ai]},{no:2,name:"dyn_archive",kind:"message",oneof:"moduleItem",T:()=>or},{no:16,name:"dyn_ugc_season",kind:"message",oneof:"moduleItem",T:()=>ar}])}},sr=new Xt,Yt=class extends c{constructor(){super("bilibili.app.dynamic.v2.MdlDynArchive",[{no:3,name:"uri",kind:"scalar",T:9}])}},or=new Yt,Jt=class extends c{constructor(){super("bilibili.app.dynamic.v2.MdlDynUGCSeason",[{no:3,name:"uri",kind:"scalar",T:9}])}},ar=new Jt,$t=class extends c{constructor(){super("bilibili.app.dynamic.v2.Extend",[{no:15,name:"card_url",kind:"scalar",T:9}])}},lr=new $t,Zt=class extends c{constructor(){super("bilibili.app.dynamic.v2.CardVideoUpList",[{no:2,name:"list",kind:"message",repeat:2,T:()=>si},{no:4,name:"show_live_num",kind:"scalar",T:5},{no:10,name:"list_second",kind:"message",repeat:2,T:()=>si}])}},dr=new Zt,Qt=class extends c{constructor(){super("bilibili.app.dynamic.v2.UpListItem",[{no:11,name:"separator",kind:"scalar",T:8}])}},si=new Qt,en=class extends c{constructor(){super("bilibili.app.dynamic.v2.DynAllPersonalReply",[{no:1,name:"list",kind:"message",repeat:2,T:()=>he}])}},an=new en,tn=class extends c{constructor(){super("bilibili.app.dynamic.v2.DynVideoReply",[{no:1,name:"dynamic_list",kind:"message",T:()=>cr}])}},ln=new tn,nn=class extends c{constructor(){super("bilibili.app.dynamic.v2.CardVideoDynList",[{no:1,name:"list",kind:"message",repeat:2,T:()=>he}])}},cr=new nn,rn=class extends c{constructor(){super("bilibili.app.dynamic.v2.DynVideoPersonalReply",[{no:1,name:"list",kind:"message",repeat:2,T:()=>he}])}},dn=new rn;var cn=class extends c{constructor(){super("bilibili.app.card.v1.Card",[{no:1,name:"small_cover_v5",kind:"message",oneof:"item",T:()=>ur},{no:10,name:"rcmd_one_item",kind:"scalar",oneof:"item",T:12},{no:11,name:"small_cover_v5_ad",kind:"scalar",oneof:"item",T:12},{no:12,name:"topic_list",kind:"scalar",oneof:"item",T:12}])}},li=new cn,un=class extends c{constructor(){super("bilibili.app.card.v1.SmallCoverV5",[{no:1,name:"base",kind:"message",T:()=>pr}])}},ur=new un,pn=class extends c{constructor(){super("bilibili.app.card.v1.Base",[{no:7,name:"uri",kind:"scalar",T:9},{no:12,name:"ad_info",kind:"scalar",T:12},{no:14,name:"from_type",kind:"scalar",T:9}])}},pr=new pn;var mn=class extends c{constructor(){super("bilibili.app.show.popular.v1.PopularReply",[{no:1,name:"items",kind:"message",repeat:2,T:()=>li}])}},fn=new mn;var hn=class extends c{constructor(){super("bilibili.community.service.dm.v1.DmViewReply",[{no:18,name:"activity_meta",kind:"scalar",repeat:2,T:9},{no:22,name:"command",kind:"message",T:()=>mr},{no:25,name:"qoe",kind:"scalar",opt:!0,T:12}])}},bn=new hn,yn=class extends c{constructor(){super("bilibili.community.service.dm.v1.Command",[{no:1,name:"command_dms",kind:"scalar",repeat:2,T:12}])}},mr=new yn;var In=(o=>(o[o.UNKNOWN=0]="UNKNOWN",o[o.OGV_GRADE=1]="OGV_GRADE",o[o.UP_PROTECTION=2]="UP_PROTECTION",o[o.CM=3]="CM",o[o.UP_SELECTION=4]="UP_SELECTION",o[o.OPERATION=5]="OPERATION",o[o.VOTE=6]="VOTE",o[o.ESPORTS_GRADE=7]="ESPORTS_GRADE",o))(In||{}),gn=class extends c{constructor(){super("bilibili.main.community.reply.v1.MainListReply",[{no:11,name:"cm",kind:"scalar",opt:!0,T:12},{no:14,name:"top_replies",kind:"message",repeat:2,T:()=>fr},{no:27,name:"mixed_cards",kind:"scalar",repeat:2,T:12},{no:28,name:"subject_top_cards",kind:"message",repeat:2,T:()=>br}])}},Bn=new gn,wn=class extends c{constructor(){super("bilibili.main.community.reply.v1.ReplyInfo",[{no:12,name:"content",kind:"message",T:()=>hr}])}},fr=new wn,Rn=class extends c{constructor(){super("bilibili.main.community.reply.v1.Content",[{no:1,name:"message",kind:"scalar",T:9},{no:5,name:"urls",kind:"map",K:9,V:{kind:"message",T:()=>yr}}])}},hr=new Rn,kn=class extends c{constructor(){super("bilibili.main.community.reply.v1.Url",[{no:1,name:"title",kind:"scalar",T:9},{no:5,name:"app_name",kind:"scalar",T:9},{no:6,name:"app_package_name",kind:"scalar",T:9}])}},yr=new kn,xn=class extends c{constructor(){super("bilibili.main.community.reply.v1.SubjectTopCard",[{no:1,name:"type",kind:"enum",T:()=>["bilibili.main.community.reply.v1.Type",In]}])}},br=new xn;var Tn=class extends c{constructor(){super("bilibili.polymer.app.search.v1.SearchAllResponse",[{no:4,name:"item",kind:"message",repeat:2,T:()=>gr}])}},Vn=new Tn,Pn=class extends c{constructor(){super("bilibili.polymer.app.search.v1.Item",[{no:1,name:"uri",kind:"scalar",T:9},{no:4,name:"linktype",kind:"scalar",T:9}])}},gr=new Pn;var vn=class extends c{constructor(){super("bilibili.app.interface.v1.CursorV2Reply",[{no:1,name:"items",kind:"message",repeat:2,T:()=>wr}])}},Un=new vn,An=class extends c{constructor(){super("bilibili.app.interface.v1.CursorItem",[{no:7,name:"uri",kind:"scalar",T:9}])}},wr=new An;function Nn(n,e,t){let i=[];Rr(n)||(n=[]);let r=0,s=0,l=0;for(;s<n.length||l<e.length;){if(l<e.length&&r>=e[l][0]){let[a,o]=e[l];if(r>=o){l++;continue}i.push({type:2,from:BigInt(Math.max(r,a)),to:BigInt(o),content:"\u5E7F\u544A",cover:""}),r=o,l++;continue}if(s<n.length){let a=n[s],o=Number(a.to);if(r>=o){s++;continue}if(l<e.length&&e[l][0]<o){let d=e[l][0];d>r&&(i.push({...a,from:BigInt(r),to:BigInt(d)}),r=d)}else i.push({...a,from:BigInt(r),to:BigInt(o)}),r=o,s++}else{let a=e[l][0];r<a&&(i.push({type:2,from:BigInt(r),to:BigInt(a),content:"\u6B63\u7247",cover:""}),r=a)}}return n.length===0&&r<t&&i.push({type:2,from:BigInt(r),to:BigInt(t),content:"\u6B63\u7247",cover:""}),i}function Rr(n){if(n.length===0)return!0;if(n[0].from!==0n)return!1;for(let e=1;e<n.length;e++)if(n[e-1].to!==n[e].from)return!1;return!0}var ye;function U(n,e){return ye??=di(),ye.optimizeMediaUri(n,e||"upos-sz-mirrorcos.bilivideo.com")}function C(n,e){ye??=di(),ye.optimizeMediaResource(n,e||"upos-sz-mirrorcos.bilivideo.com")}function di(){let n=["upos-sz-mirrorcos.bilivideo.com","upos-sz-mirrorcosb.bilivideo.com","upos-sz-mirrorcoso1.bilivideo.com","upos-sz-mirrorali.bilivideo.com","upos-sz-mirroralib.bilivideo.com","upos-sz-mirroralio1.bilivideo.com"],e=["upos-sz-mirror14b.bilivideo.com"],t=[".mountaintoys.cn"],i=["mcdn","302ppio","bcache"],r=/^https?:\/\/(?:upos-\w+-(?!302)[^/]+|(?:upos|proxy)-tf-[^/]+)\.(?:bilivideo|akamaized)\.(?:com|net)\/upgcxcode/,s=/^https?:\/\/(?:(?:\d{1,3}\.){3}\d{1,3}|[^/]+\.mcdn\.bilivideo\.(?:cn|com|net))(?::\d{1,5})?\/v\d\/resource/,l=/^upos-\w+-mirror(?!cos|ali)/,a={MIRROR:1,PCDN:2,OS:3,MCDN:4,MCDN_IMMUTABLE:5,UNKNOWN:6};function o(h){let y=h.hostname,I=h.pathname,N=h.href;if(I.startsWith("/upgcxcode/")){let V=h.searchParams.get("os")||"";return e.includes(y)||i.includes(V)?"PCDN":r.test(N)?y.includes("mirror")?"MIRROR":"OS":"PCDN"}return s.test(N)?"MCDN":t.some(V=>y.endsWith(V))&&I.startsWith("/v1/resource/")?"MCDN_IMMUTABLE":(T.info(`[Bilibili] Unknown CDN type, url: ${h}`),"UNKNOWN")}function d(h,y){return h.protocol="http:",h.port="",h.host=y,h.href}function m(h){let y=new URL("http://proxy-tf-all-ws.bilivideo.com/");return y.searchParams.set("url",h.href),y.href}function k(h,y,I){return y==="PCDN"||y==="MIRROR"&&l.test(h.hostname)?d(h,I):y==="MCDN"?m(h):h.href}function g(h,y){let I="base_url"in h,N=I?[h.base_url,...h.backup_url]:[h.baseUrl,...h.backupUrl],V=[y],F,L,Y=N.map(W=>{let D=new URL(W),E=o(D);return(E==="MIRROR"||E==="PCDN")&&(V.push(D.hostname),L=D),{url:k(D,E,y),type:E,priority:a[E]}}).sort((W,D)=>W.priority-D.priority),[P,...J]=Y.map(({url:W,type:D})=>{if(D==="MCDN_IMMUTABLE"){F??=n.filter(Oi=>!V.includes(Oi));let E=F.pop();if(L&&E)return d(L,E)}return W});I?(h.base_url=P,h.backup_url=J):(h.baseUrl=P,h.backupUrl=J)}function M(h){let y=h.searchParams.get("player_preload");if(!y)return null;try{return JSON.parse(y)}catch{return null}}function ge(h,y){if(!h?.startsWith("bilibili:"))return h;let I=new URL(h),N=M(I);if(!N?.dash)return h;let{video:V,audio:F,dolby:L,solution:Y}=N.dash;return Array.isArray(V)&&V.forEach(P=>g(P,y)),Array.isArray(F)&&F.forEach(P=>g(P,y)),Array.isArray(L?.audio)&&L.audio.forEach(P=>g(P,y)),Y&&Object.values(Y).forEach(P=>{Array.isArray(P?.video)&&P.video.forEach(J=>g(J,y))}),I.searchParams.set("player_preload",JSON.stringify(N)),I.href}return{optimizeMediaUri:ge,optimizeMediaResource:g}}var ui=(n,e)=>{let t=He.fromBinary(n.response.bodyBytes);return t.viewInfo&&(t.viewInfo.promptBar=void 0),t.playArcConf?.arcConfs&&Object.values(t.playArcConf.arcConfs).forEach(i=>{i.isSupport&&i.disabled&&(i.disabled=!1,i.extraContent=void 0,i.unsupportScene.length=0)}),n.argument.optimizeCdn&&t.vodInfo&&mi(t.vodInfo,n.argument.cdnHost),n.response.bodyBytes=He.toBinary(t),e()},pi=(n,e)=>{let t=Je.fromBinary(n.response.bodyBytes),{backgroundPlayConf:i,castConf:r}=t.playArc||{};return[i,r].forEach(s=>{s&&(!s.isSupport||s.disabled)&&(s.isSupport=!0,s.disabled=!1,s.extraContent=void 0,s.unsupportScene.length=0)}),n.argument.optimizeCdn&&t.videoInfo&&mi(t.videoInfo,n.argument.cdnHost),n.response.bodyBytes=Je.toBinary(t),e()};function mi(n,e){n.dashAudio.forEach(t=>C(t,e)),ci(n.streamList,e),n.dolby&&n.dolby.audio.forEach(t=>C(t,e)),n.lossLessItem?.audio&&C(n.lossLessItem.audio,e),"solution"in n&&Object.values(n.solution).forEach(t=>{ci(t.streamList,e)})}function ci(n,e){n.forEach(t=>{t.content.oneofKind==="dashVideo"&&C(t.content.dashVideo,e),t.content.oneofKind==="segmentVideo"&&t.content.segmentVideo.segment.forEach(i=>C(i,e)),t.content.oneofKind==="multiDashVideo"&&t.content.multiDashVideo.dashVideos.forEach(i=>C(i,e))})}var fi=(n,e)=>{let t=tt.fromBinary(n.response.bodyBytes);return t.viewInfo&&(t.viewInfo.tryWatchPromptBar=void 0),t.playExtConf?.castTips&&(t.playExtConf.castTips={code:0,message:""}),n.response.bodyBytes=tt.toBinary(t),e()},hi=(n,e)=>{let t=Dt.fromBinary(n.response.bodyBytes);return t.cm=void 0,t.reqUser&&(t.reqUser.elecPlusBtn=void 0),t.tab?.tabModule.forEach(i=>{i.tab.oneofKind==="introduction"&&(i.tab.introduction.modules=gi(i.tab.introduction.modules,n.argument.optimizeCdn,n.argument.cdnHost))}),n.response.bodyBytes=Dt.toBinary(t),e()},yi=(n,e)=>{let t=Et.fromBinary(n.response.bodyBytes);return t.cm=void 0,t.module&&(t.module.modules=gi(t.module.modules,n.argument.optimizeCdn,n.argument.cdnHost)),n.response.bodyBytes=Et.toBinary(t),e()},bi=(n,e)=>{let t=Mt.fromBinary(n.response.bodyBytes);return t.relates=wi(t.relates,n.argument.optimizeCdn,n.argument.cdnHost),n.response.bodyBytes=Mt.toBinary(t),e()};function gi(n,e,t){let i=[18,29,37,55,63];return n.filter(r=>i.includes(r.type)?!1:(r.type===3&&r.data.oneofKind==="headLine"?r.data.headLine.label=void 0:r.type===28&&r.data.oneofKind==="relates"&&(r.data.relates.cards=wi(r.data.relates.cards,e,t)),!0))}function wi(n,e,t){let i=[4,5,6,7,11];return n.filter(r=>i.includes(r.relateCardType)||r.cmStock.length||r.basicInfo?.uniqueId?!1:(e&&r.basicInfo&&(r.basicInfo.uri=U(r.basicInfo.uri,t)),!0))}var Ri=(n,e)=>{let t=Ot.fromBinary(n.response.bodyBytes);return t.dm=void 0,n.argument.bsb&&(n.state.isDanmakuAirborneEffective&&t.chronos&&Mi(t.chronos,n.state.biliVariant),n.state.segments&&n.state.videoDuration&&(t.videoGuide||(t.videoGuide={}),t.videoGuide.videoPoint||(t.videoGuide.videoPoint={points:[],pointPermanent:!0}),t.videoGuide.videoPoint.points=Nn(t.videoGuide.videoPoint.points,n.state.segments,n.state.videoDuration),t.videoGuide.videoPoint.pointPermanent=!0)),n.response.bodyBytes=Ot.toBinary(t),e()},ki=(n,e)=>{let t=Wt.fromBinary(n.response.bodyBytes);return t.label=void 0,t.cmIpad=void 0,t.cmConfig=void 0,t.reqUser&&(t.reqUser.elecPlusBtn=void 0),t.cms.length=0,t.specialCellNew.length=0,t.relates=Ii(t.relates,n.argument.optimizeCdn,n.argument.cdnHost),n.response.bodyBytes=Wt.toBinary(t),e()},xi=(n,e)=>{let t=jt.fromBinary(n.response.bodyBytes);return t.list=Ii(t.list,n.argument.optimizeCdn,n.argument.cdnHost),n.response.bodyBytes=jt.toBinary(t),e()};function Ii(n,e,t){return n.filter(i=>i.cm.length?!1:(e&&(i.uri=U(i.uri,t)),!0))}var Bi=(n,e)=>{let t=qt.fromBinary(n.response.bodyBytes);return t.videoGuide=void 0,n.argument.bsb&&(n.state.isDanmakuAirborneEffective&&t.chronos&&Mi(t.chronos,n.state.biliVariant),n.state.segments&&n.state.videoDuration&&(t.points=Nn(t.points,n.state.segments,n.state.videoDuration),t.pointPermanent=!0)),n.response.bodyBytes=qt.toBinary(t),e()},Ti=(n,e)=>{let t=bn.fromBinary(n.response.bodyBytes);return t.qoe=void 0,t.activityMeta.length=0,t.command?.commandDms.length&&(t.command.commandDms.length=0),n.response.bodyBytes=bn.toBinary(t),e()};var Pi=(n,e)=>{let t=Bn.fromBinary(n.response.bodyBytes);t.cm=void 0,t.mixedCards.length=0;let i=[3,5];if(t.subjectTopCards=t.subjectTopCards.filter(r=>!i.includes(r.type)),n.argument.purifyComment){let r=/https:\/\/b23\.tv\/(?:cm|mall)/,s=/淘宝|某宝|天猫|京东|狗东|拼多多|饿了么|美团|转转|妙界|神气小鹿/;t.topReplies=t.topReplies.filter(l=>{let a=l.content?.urls||{},o=l.content?.message||"";return!Object.keys(a).some(d=>r.test(d))&&!r.test(o)&&!s.test(o)})}return n.response.bodyBytes=Bn.toBinary(t),e()},Vi=(n,e)=>{let{displayUpList:t,optimizeCdn:i,cdnHost:r}=n.argument,s=on.fromBinary(n.response.bodyBytes);return s.topicList=void 0,s.dynamicList&&(s.dynamicList.list=be(s.dynamicList.list,i,r)),kr(s,t),n.response.bodyBytes=on.toBinary(s),e()};function kr(n,e){if(e==="show"||Mn().startsWith("iPad"))return;if(e==="hide"||!n.upList?.showLiveNum){n.upList=void 0;return}let{list:t,listSecond:i}=n.upList,r=i[i.length-1];r&&(r.separator=!0,n.upList.list=[...i,...t],i.length=0)}var vi=(n,e)=>{let t=an.fromBinary(n.response.bodyBytes);return t.list=be(t.list,!0,n.argument.cdnHost),n.response.bodyBytes=an.toBinary(t),e()},Ai=(n,e)=>{let t=ln.fromBinary(n.response.bodyBytes);return t.dynamicList&&(t.dynamicList.list=be(t.dynamicList.list,!0,n.argument.cdnHost)),n.response.bodyBytes=ln.toBinary(t),e()},Ui=(n,e)=>{let t=dn.fromBinary(n.response.bodyBytes);return t.list=be(t.list,!0,n.argument.cdnHost),n.response.bodyBytes=dn.toBinary(t),e()};function be(n,e,t){let i=[15,18];return n.filter(r=>{if(i.includes(r.cardType))return!1;if(e&&(r.cardType===2||r.cardType===20)){let s;r.modules.forEach(l=>{l.moduleItem.oneofKind==="moduleDynamic"&&(l.moduleItem.moduleDynamic.moduleItem.oneofKind==="dynArchive"?(s=U(l.moduleItem.moduleDynamic.moduleItem.dynArchive.uri,t),l.moduleItem.moduleDynamic.moduleItem.dynArchive.uri=s):l.moduleItem.moduleDynamic.moduleItem.oneofKind==="dynUgcSeason"&&(s=U(l.moduleItem.moduleDynamic.moduleItem.dynUgcSeason.uri,t),l.moduleItem.moduleDynamic.moduleItem.dynUgcSeason.uri=s))}),r.extend&&(r.extend.cardUrl=s||U(r.extend.cardUrl,t))}return!0})}var Ni=(n,e)=>{let{optimizeCdn:t,cdnHost:i}=n.argument,r=fn.fromBinary(n.response.bodyBytes),s=["rcmdOneItem","smallCoverV5Ad","topicList"];return r.items=r.items.filter(l=>{if(s.includes(l.item.oneofKind))return!1;if(l.item.oneofKind==="smallCoverV5"){let a=l.item.smallCoverV5;if(!a.base||a.base.fromType!=="recommend"||a.base.adInfo.length)return!1;t&&(a.base.uri=U(a.base.uri,i))}return!0}),n.response.bodyBytes=fn.toBinary(r),e()},Di=(n,e)=>{let{optimizeCdn:t,cdnHost:i}=n.argument,r=Vn.fromBinary(n.response.bodyBytes),s=/_ad_?/;return r.item=r.item.filter(l=>s.test(l.linktype)?!1:(t&&(l.uri=U(l.uri,i)),!0)),n.response.bodyBytes=Vn.toBinary(r),e()},Ei=(n,e)=>{let{cdnHost:t}=n.argument,i=Un.fromBinary(n.response.bodyBytes);return i.items.forEach(r=>{r.uri=U(r.uri,t)}),n.response.bodyBytes=Un.toBinary(i),e()};function Mi(n,e){let t={universal:"d13207cab74487d06c6383c92f80f355",hd2:"e5a968f1a5055bbe5c12e67b100a6dcb",inter:"8c3feda2e92bf60e8a7aeade1a231586",ff79681ff70ee124279e642e9bf03e07:"d13207cab74487d06c6383c92f80f355","45b564f5ba1fdd3746406937059addd8":"e5a968f1a5055bbe5c12e67b100a6dcb","325e7073ffc6fb5263682fecdcd1058f":"932002070dc1b51241198a074d2279fc","3a14beddd23328eaddfe9f0eb048d713":"8c3feda2e92bf60e8a7aeade1a231586"},i=t[n.md5];i||(i=t[e]||t.universal,T.debug(`MD5 mismatch detected. Received: ${n.md5}; File: ${n.file}.`,"Please update the app or script to the latest version.","If you are already using the latest version, please contact the author for adjustments.")),n.md5=i,n.file=`https://raw.githubusercontent.com/kokoryh/chronos/refs/heads/master/${i}.zip`,n.sign=void 0}var R=new ne({matchPath:Fn});R.post("playerunite.v1.Player/PlayViewUnite",ui);R.post("playurl.v1.PlayURL/PlayView",pi);R.post("player.v2.PlayURL/PlayView",fi);R.post("viewunite.v1.View/View",hi);R.post("viewunite.v1.View/AIRelateAsync",yi);R.post("viewunite.v1.View/RelatesFeed",bi);R.post("viewunite.v1.View/ViewProgress",xe,Ri);R.post("view.v1.View/View",ki);R.post("view.v1.View/RelatesFeed",xi);R.post("view.v1.View/ViewProgress",xe,Bi);R.post("v1.DM/DmView",Ti);R.post("v1.Reply/MainList",Pi);R.post("v2.Dynamic/DynAll",Vi);R.post("v2.Dynamic/DynAllPersonal",vi);R.post("v2.Dynamic/DynVideo",Ai);R.post("v2.Dynamic/DynVideoPersonal",Ui);R.post("v1.Popular/Index",Ni);R.post("v1.Search/SearchAll",Di);R.post("v1.History/CursorV2",Ei);var Dn=new te;Dn.use(Cn).use(_n).use(Ln).use(R.routes()).use(R.notFound());Dn.run();

```
</details>
- 处理 res/parsed/kokoryh/js/bilibili.protobuf.response.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,5 +1,5 @@
-// Built at: 2026/12/10 22:23:41
-var X = n => async (e, t) => {
+// Built at: 2026/12/25 20:07:29
+var $ = n => async (e, t) => {
   let i = r => async () => {
     let s = r === n.length ? t : n[r];
     if (s) return await s(e, i(r + 1))
@@ -7,35 +7,35 @@
   return i(0)()
 };
 
-function fe(n) {
+function we(n) {
   return n instanceof Uint8Array
 }
 
-function vn(n) {
+function En(n) {
   return typeof n != "object" || n === null ? String(n) : n instanceof Error ?
     `${n.toString()} ${JSON.stringify({stack:n.stack})}` : Array.isArray(n) ?
     JSON.stringify(n) : typeof n.toString == "function" && n.toString !== Object
     .prototype.toString ? n.toString() : JSON.stringify(n)
 }
 
-function An() {
+function Mn() {
   let n = "";
   return typeof $environment < "u" && $environment["device-model"] ? n =
     $environment["device-model"] : typeof $loon < "u" && (n = $loon), n
 }
 
-function he(n) {
+function Re(n) {
   return $utils.ungzip(n)
 }
-var Un = (s => (s[s.DEBUG = 1] = "DEBUG", s[s.INFO = 2] = "INFO", s[s.WARN =
-    3] = "WARN", s[s.ERROR = 4] = "ERROR", s[s.OFF = 5] = "OFF", s))(Un || {}),
-  P = class {
+var On = (s => (s[s.DEBUG = 1] = "DEBUG", s[s.INFO = 2] = "INFO", s[s.WARN =
+    3] = "WARN", s[s.ERROR = 4] = "ERROR", s[s.OFF = 5] = "OFF", s))(On || {}),
+  T = class {
     static level = 4;
     static setLevel(e) {
-      this.level = Number(e) || Un[e.toUpperCase()] || 4
+      this.level = Number(e) || On[e.toUpperCase()] || 4
     }
     static log(...e) {
-      console.log(e.map(t => vn(t)).join(" "))
+      console.log(e.map(t => En(t)).join(" "))
     }
     static debug(...e) {
       this.level > 1 || this.log("[DEBUG]", ...e)
@@ -50,7 +50,7 @@
       this.level > 4 || this.log("[ERROR]", ...e)
     }
   };
-var z = class extends Error {
+var Z = class extends Error {
     constructor(t, i = `Process exited with code ${t}`) {
       super(i);
       this.code = t
@@ -61,14 +61,14 @@
       return `[${this.name}] ${this.message}`
     }
   },
-  Y = class extends Error {
+  Q = class extends Error {
     name = "Abort"
   };
-var F = class {
+var j = class {
     static createInstance() {
-      if (typeof $loon < "u") return new ye;
+      if (typeof $loon < "u") return new ke;
       if (typeof $task < "u") throw new Error("QuantumultX is not supported");
-      return new $
+      return new ee
     }
     request;
     response;
@@ -100,15 +100,15 @@
       $done({})
     }
     onerror(e) {
-      if (e instanceof Y) {
+      if (e instanceof Q) {
         this.state.type = "abort";
         return
       }
-      if (this.state.type = "exit", e instanceof z) {
-        e.code !== 0 && P.error(e.toString());
+      if (this.state.type = "exit", e instanceof Z) {
+        e.code !== 0 && T.error(e.toString());
         return
       }
-      P.error(e, this.toString())
+      T.error(e, this.toString())
     }
     end() {
       let e = this.state.type;
@@ -134,7 +134,7 @@
       })
     }
   },
-  $ = class extends F {
+  ee = class extends j {
     createRequest(e) {
       return Object.create(e, {
         bodyBytes: {
@@ -163,7 +163,7 @@
       if (Object.assign(this.argument, e), typeof $argument == "string") try {
         Object.assign(this.argument, JSON.parse($argument))
       } catch (t) {
-        P.log(t)
+        T.log(t)
       }
     }
     getVal(e) {
@@ -183,7 +183,7 @@
         $httpClient[t.toLowerCase()]({
           ...s,
           body: i,
-          "binary-mode": fe(i),
+          "binary-mode": we(i),
           timeout: r
         }, (o, d, m) => {
           if (o) return a(o);
@@ -222,7 +222,7 @@
       })
     }
   },
-  ye = class extends $ {
+  ke = class extends ee {
     createResponse(e) {
       return Object.create(e, {
         bodyBytes: {
@@ -268,34 +268,34 @@
       $done()
     }
   };
-var J = class {
+var te = class {
   middleware = [];
   use(e) {
     return this.middleware.push(e), this
   }
   run() {
-    let e = F.createInstance();
-    X(this.middleware)(e).catch(t => e.onerror(t)).finally(() => e.end())
+    let e = j.createInstance();
+    $(this.middleware)(e).catch(t => e.onerror(t)).finally(() => e.end())
   }
 };
-var Nn = (n, e) => e().then(() => {
+var Cn = (n, e) => e().then(() => {
   n.state.type = "response"
 });
-var Dn = async (n, e) => {
+var Ln = async (n, e) => {
   let t = n.response.bodyBytes;
-  n.response.bodyBytes = t[0] ? he(t.subarray(5)) : t.subarray(5),
+  n.response.bodyBytes = t[0] ? Re(t.subarray(5)) : t.subarray(5),
   await e(), t = n.response.bodyBytes;
   let i = t.length,
     r = new Uint8Array(5 + i);
   r[0] = 0, r[1] = i >>> 24, r[2] = i >>> 16 & 255, r[3] = i >>> 8 & 255, r[
     4] = i & 255, r.set(t, 5), n.response.bodyBytes = r
 };
-var En = (n, e) => (t, i) => (t.setupArgument(n), e?.switchKeys && e.switchKeys
+var Sn = (n, e) => (t, i) => (t.setupArgument(n), e?.switchKeys && e.switchKeys
   .forEach(r => {
     t.argument[r] = !!(t.argument[r] && t.argument[r] !== "#")
-  }), P.setLevel(String(t.argument.logLevel)), P.debug("[Argument]", t
+  }), T.setLevel(String(t.argument.logLevel)), T.debug("[Argument]", t
     .argument), i());
-var On = En({
+var _n = Sn({
     displayUpList: "show",
     purifyComment: !0,
     bsb: !0,
@@ -306,7 +306,7 @@
   }, {
     switchKeys: ["bsb", "optimizeCdn"]
   }),
-  be = (n, e) => {
+  xe = (n, e) => {
     n.state.biliVariant = "universal", n.state.biliVersion = 0, n.state
       .isDanmakuAirborneEffective = !1;
     let i = (n.request.headers["user-agent"] || "").match(
@@ -315,7 +315,7 @@
         .biliVersion = Number(i.groups.version)), n.state.biliVersion < 917e5 &&
       (n.state.isDanmakuAirborneEffective = !0), e()
   };
-var W = class {
+var q = class {
   path;
   methods;
   stack;
@@ -323,13 +323,13 @@
     this.path = e, this.methods = t, this.stack = i
   }
 };
-var Ei = (n, e) => e.path === n.path,
-  Mn = (n, e) => e.request.url.endsWith(n.path);
-var Z = class {
+var Si = (n, e) => e.path === n.path,
+  Fn = (n, e) => e.request.url.endsWith(n.path);
+var ne = class {
   stack = [];
   matchPath;
   constructor(e = {}) {
-    this.matchPath = e.matchPath || Ei
+    this.matchPath = e.matchPath || Si
   }
   use(...e) {
     return this.register("", [], e)
@@ -346,7 +346,7 @@
       if (!i.route) return t();
       e.state.route = !0;
       let r = i.pathAndMethod.flatMap(s => s.stack);
-      return X(r)(e, t)
+      return $(r)(e, t)
     }
   }
   notFound() {
@@ -368,8 +368,8 @@
   }
   register(e, t, i) {
     if (Array.isArray(e))
-      for (let r of e) this.stack.push(new W(r, t, i));
-    else this.stack.push(new W(e, t, i));
+      for (let r of e) this.stack.push(new q(r, t, i));
+    else this.stack.push(new q(e, t, i));
     return this
   }
 };
@@ -405,7 +405,7 @@
     .EndGroup = 4] = "EndGroup", n[n.Bit32 = 5] = "Bit32"
 })(u || (u = {}));
 
-function Cn() {
+function Wn() {
   let n = 0,
     e = 0;
   for (let i = 0; i < 28; i += 7) {
@@ -422,7 +422,7 @@
   throw new Error("invalid varint")
 }
 
-function ee(n, e, t) {
+function re(n, e, t) {
   for (let s = 0; s < 28; s = s + 7) {
     let l = n >>> s,
       a = !(!(l >>> 7) && e == 0),
@@ -441,9 +441,9 @@
     t.push(e >>> 31 & 1)
   }
 }
-var Q = 65536 * 65536;
+var ie = 65536 * 65536;
 
-function ge(n) {
+function Ie(n) {
   let e = n[0] == "-";
   e && (n = n.slice(1));
   let t = 1e6,
@@ -452,13 +452,13 @@
 
   function s(l, a) {
     let o = Number(n.slice(l, a));
-    r *= t, i = i * t + o, i >= Q && (r = r + (i / Q | 0), i = i % Q)
+    r *= t, i = i * t + o, i >= ie && (r = r + (i / ie | 0), i = i % ie)
   }
   return s(-24, -18), s(-18, -12), s(-12, -6), s(-6), [e, i, r]
 }
 
-function te(n, e) {
-  if (e >>> 0 <= 2097151) return "" + (Q * e + (n >>> 0));
+function se(n, e) {
+  if (e >>> 0 <= 2097151) return "" + (ie * e + (n >>> 0));
   let t = n & 16777215,
     i = (n >>> 24 | e << 8) >>> 0 & 16777215,
     r = e >> 16 & 65535,
@@ -469,14 +469,14 @@
   s >= o && (l += Math.floor(s / o), s %= o), l >= o && (a += Math.floor(l / o),
     l %= o);
 
-  function d(m, g) {
-    let k = m ? String(m) : "";
-    return g ? "0000000".slice(k.length) + k : k
+  function d(m, k) {
+    let g = m ? String(m) : "";
+    return k ? "0000000".slice(g.length) + g : g
   }
   return d(a, 0) + d(l, a) + d(s, 1)
 }
 
-function we(n, e) {
+function Be(n, e) {
   if (n >= 0) {
     for (; n > 127;) e.push(n & 127 | 128), n = n >>> 7;
     e.push(n)
@@ -486,7 +486,7 @@
   }
 }
 
-function Sn() {
+function jn() {
   let n = this.buf[this.pos++],
     e = n & 127;
   if ((n & 128) == 0) return this.assertBounds(), e;
@@ -502,11 +502,11 @@
   if ((n & 128) != 0) throw new Error("invalid varint");
   return this.assertBounds(), e >>> 0
 }
-var y;
+var b;
 
-function Oi() {
+function _i() {
   let n = new DataView(new ArrayBuffer(8));
-  y = globalThis.BigInt !== void 0 && typeof n.getBigInt64 == "function" &&
+  b = globalThis.BigInt !== void 0 && typeof n.getBigInt64 == "function" &&
     typeof n.getBigUint64 == "function" && typeof n.setBigInt64 == "function" &&
     typeof n.setBigUint64 == "function" ? {
       MIN: BigInt("-9223372036854775808"),
@@ -517,17 +517,17 @@
       V: n
     } : void 0
 }
-Oi();
+_i();
 
-function Ln(n) {
+function qn(n) {
   if (!n) throw new Error(
     "BigInt unavailable, see https://github.com/timostamm/protobuf-ts/blob/v1.0.8/MANUAL.md#bigint-support"
     )
 }
-var _n = /^-?[0-9]+$/,
-  ie = 4294967296,
-  ne = 2147483648,
-  re = class {
+var Kn = /^-?[0-9]+$/,
+  ae = 4294967296,
+  oe = 2147483648,
+  le = class {
     constructor(e, t) {
       this.lo = e | 0, this.hi = t | 0
     }
@@ -535,34 +535,34 @@
       return this.lo == 0 && this.hi == 0
     }
     toNumber() {
-      let e = this.hi * ie + (this.lo >>> 0);
+      let e = this.hi * ae + (this.lo >>> 0);
       if (!Number.isSafeInteger(e)) throw new Error(
         "cannot convert to safe number");
       return e
     }
   },
-  B = class n extends re {
+  B = class n extends le {
     static from(e) {
-      if (y) switch (typeof e) {
+      if (b) switch (typeof e) {
         case "string":
           if (e == "0") return this.ZERO;
           if (e == "") throw new Error("string is no integer");
-          e = y.C(e);
+          e = b.C(e);
         case "number":
           if (e === 0) return this.ZERO;
-          e = y.C(e);
+          e = b.C(e);
         case "bigint":
           if (!e) return this.ZERO;
-          if (e < y.UMIN) throw new Error("signed value for ulong");
-          if (e > y.UMAX) throw new Error("ulong too large");
-          return y.V.setBigUint64(0, e, !0), new n(y.V.getInt32(0, !0), y.V
+          if (e < b.UMIN) throw new Error("signed value for ulong");
+          if (e > b.UMAX) throw new Error("ulong too large");
+          return b.V.setBigUint64(0, e, !0), new n(b.V.getInt32(0, !0), b.V
             .getInt32(4, !0))
       } else switch (typeof e) {
         case "string":
           if (e == "0") return this.ZERO;
-          if (e = e.trim(), !_n.test(e)) throw new Error(
+          if (e = e.trim(), !Kn.test(e)) throw new Error(
             "string is no integer");
-          let [t, i, r] = ge(e);
+          let [t, i, r] = Ie(e);
           if (t) throw new Error("signed value for ulong");
           return new n(i, r);
         case "number":
@@ -570,57 +570,57 @@
           if (!Number.isSafeInteger(e)) throw new Error(
             "number is no integer");
           if (e < 0) throw new Error("signed value for ulong");
-          return new n(e, e / ie)
+          return new n(e, e / ae)
       }
       throw new Error("unknown value " + typeof e)
     }
     toString() {
-      return y ? this.toBigInt().toString() : te(this.lo, this.hi)
+      return b ? this.toBigInt().toString() : se(this.lo, this.hi)
     }
     toBigInt() {
-      return Ln(y), y.V.setInt32(0, this.lo, !0), y.V.setInt32(4, this.hi, !
-        0), y.V.getBigUint64(0, !0)
+      return qn(b), b.V.setInt32(0, this.lo, !0), b.V.setInt32(4, this.hi, !
+        0), b.V.getBigUint64(0, !0)
     }
   };
 B.ZERO = new B(0, 0);
-var x = class n extends re {
+var x = class n extends le {
   static from(e) {
-    if (y) switch (typeof e) {
+    if (b) switch (typeof e) {
       case "string":
         if (e == "0") return this.ZERO;
         if (e == "") throw new Error("string is no integer");
-        e = y.C(e);
+        e = b.C(e);
       case "number":
         if (e === 0) return this.ZERO;
-        e = y.C(e);
+        e = b.C(e);
       case "bigint":
         if (!e) return this.ZERO;
-        if (e < y.MIN) throw new Error("signed long too small");
-        if (e > y.MAX) throw new Error("signed long too large");
-        return y.V.setBigInt64(0, e, !0), new n(y.V.getInt32(0, !0), y.V
+        if (e < b.MIN) throw new Error("signed long too small");
+        if (e > b.MAX) throw new Error("signed long too large");
+        return b.V.setBigInt64(0, e, !0), new n(b.V.getInt32(0, !0), b.V
           .getInt32(4, !0))
     } else switch (typeof e) {
       case "string":
         if (e == "0") return this.ZERO;
-        if (e = e.trim(), !_n.test(e)) throw new Error(
+        if (e = e.trim(), !Kn.test(e)) throw new Error(
           "string is no integer");
-        let [t, i, r] = ge(e);
+        let [t, i, r] = Ie(e);
         if (t) {
-          if (r > ne || r == ne && i != 0) throw new Error(
+          if (r > oe || r == oe && i != 0) throw new Error(
             "signed long too small")
-        } else if (r >= ne) throw new Error("signed long too large");
+        } else if (r >= oe) throw new Error("signed long too large");
         let s = new n(i, r);
         return t ? s.negate() : s;
       case "number":
         if (e == 0) return this.ZERO;
         if (!Number.isSafeInteger(e)) throw new Error(
           "number is no integer");
-        return e > 0 ? new n(e, e / ie) : new n(-e, -e / ie).negate()
+        return e > 0 ? new n(e, e / ae) : new n(-e, -e / ae).negate()
     }
     throw new Error("unknown value " + typeof e)
   }
   isNegative() {
-    return (this.hi & ne) !== 0
+    return (this.hi & oe) !== 0
   }
   negate() {
     let e = ~this.hi,
@@ -628,30 +628,30 @@
     return t ? t = ~t + 1 : e += 1, new n(t, e)
   }
   toString() {
-    if (y) return this.toBigInt().toString();
+    if (b) return this.toBigInt().toString();
     if (this.isNegative()) {
       let e = this.negate();
-      return "-" + te(e.lo, e.hi)
+      return "-" + se(e.lo, e.hi)
     }
-    return te(this.lo, this.hi)
+    return se(this.lo, this.hi)
   }
   toBigInt() {
-    return Ln(y), y.V.setInt32(0, this.lo, !0), y.V.setInt32(4, this.hi, !
-      0), y.V.getBigInt64(0, !0)
+    return qn(b), b.V.setInt32(0, this.lo, !0), b.V.setInt32(4, this.hi, !
+      0), b.V.getBigInt64(0, !0)
   }
 };
 x.ZERO = new x(0, 0);
-var Fn = {
+var Gn = {
   readUnknownField: !0,
-  readerFactory: n => new Re(n)
+  readerFactory: n => new Te(n)
 };
 
-function Wn(n) {
-  return n ? Object.assign(Object.assign({}, Fn), n) : Fn
+function Hn(n) {
+  return n ? Object.assign(Object.assign({}, Gn), n) : Gn
 }
-var Re = class {
+var Te = class {
   constructor(e, t) {
-    this.varint64 = Cn, this.uint32 = Sn, this.buf = e, this.len = e.length,
+    this.varint64 = Wn, this.uint32 = jn, this.buf = e, this.len = e.length,
       this.pos = 0, this.view = new DataView(e.buffer, e.byteOffset, e
         .byteLength), this.textDecoder = t ?? new TextDecoder("utf-8", {
         fatal: !0,
@@ -743,41 +743,41 @@
   }
 };
 
-function M(n, e) {
+function O(n, e) {
   if (!n) throw new Error(e)
 }
-var Mi = 34028234663852886e22,
-  Ci = -34028234663852886e22,
-  Si = 4294967295,
-  Li = 2147483647,
-  _i = -2147483648;
+var Fi = 34028234663852886e22,
+  Wi = -34028234663852886e22,
+  ji = 4294967295,
+  qi = 2147483647,
+  Ki = -2147483648;
 
-function se(n) {
+function de(n) {
   if (typeof n != "number") throw new Error("invalid int 32: " + typeof n);
-  if (!Number.isInteger(n) || n > Li || n < _i) throw new Error(
+  if (!Number.isInteger(n) || n > qi || n < Ki) throw new Error(
     "invalid int 32: " + n)
 }
 
-function ke(n) {
+function Pe(n) {
   if (typeof n != "number") throw new Error("invalid uint 32: " + typeof n);
-  if (!Number.isInteger(n) || n > Si || n < 0) throw new Error(
+  if (!Number.isInteger(n) || n > ji || n < 0) throw new Error(
     "invalid uint 32: " + n)
 }
 
-function jn(n) {
+function zn(n) {
   if (typeof n != "number") throw new Error("invalid float 32: " + typeof n);
-  if (Number.isFinite(n) && (n > Mi || n < Ci)) throw new Error(
+  if (Number.isFinite(n) && (n > Fi || n < Wi)) throw new Error(
     "invalid float 32: " + n)
 }
-var qn = {
+var Xn = {
   writeUnknownFields: !0,
-  writerFactory: () => new xe
+  writerFactory: () => new Ve
 };
 
-function Kn(n) {
-  return n ? Object.assign(Object.assign({}, qn), n) : qn
+function Yn(n) {
+  return n ? Object.assign(Object.assign({}, Xn), n) : Xn
 }
-var xe = class {
+var Ve = class {
   constructor(e) {
     this.stack = [], this.textEncoder = e ?? new TextEncoder, this
       .chunks = [], this.buf = []
@@ -813,11 +813,11 @@
       this.buf = []), this.chunks.push(e), this
   }
   uint32(e) {
-    for (ke(e); e > 127;) this.buf.push(e & 127 | 128), e = e >>> 7;
+    for (Pe(e); e > 127;) this.buf.push(e & 127 | 128), e = e >>> 7;
     return this.buf.push(e), this
   }
   int32(e) {
-    return se(e), we(e, this.buf), this
+    return de(e), Be(e, this.buf), this
   }
   bool(e) {
     return this.buf.push(e ? 1 : 0), this
@@ -830,7 +830,7 @@
     return this.uint32(t.byteLength), this.raw(t)
   }
   float(e) {
-    jn(e);
+    zn(e);
     let t = new Uint8Array(4);
     return new DataView(t.buffer).setFloat32(0, e, !0), this.raw(t)
   }
@@ -839,17 +839,17 @@
     return new DataView(t.buffer).setFloat64(0, e, !0), this.raw(t)
   }
   fixed32(e) {
-    ke(e);
+    Pe(e);
     let t = new Uint8Array(4);
     return new DataView(t.buffer).setUint32(0, e, !0), this.raw(t)
   }
   sfixed32(e) {
-    se(e);
+    de(e);
     let t = new Uint8Array(4);
     return new DataView(t.buffer).setInt32(0, e, !0), this.raw(t)
   }
   sint32(e) {
-    return se(e), e = (e << 1 ^ e >> 31) >>> 0, we(e, this.buf), this
+    return de(e), e = (e << 1 ^ e >> 31) >>> 0, Be(e, this.buf), this
   }
   sfixed64(e) {
     let t = new Uint8Array(8),
@@ -865,23 +865,23 @@
   }
   int64(e) {
     let t = x.from(e);
-    return ee(t.lo, t.hi, this.buf), this
+    return re(t.lo, t.hi, this.buf), this
   }
   sint64(e) {
     let t = x.from(e),
       i = t.hi >> 31,
       r = t.lo << 1 ^ i,
       s = (t.hi << 1 | t.lo >>> 31) ^ i;
-    return ee(r, s, this.buf), this
+    return re(r, s, this.buf), this
   }
   uint64(e) {
     let t = B.from(e);
-    return ee(t.lo, t.hi, this.buf), this
+    return re(t.lo, t.hi, this.buf), this
   }
 };
-var oe = Symbol.for("protobuf-ts/message-type");
+var ce = Symbol.for("protobuf-ts/message-type");
 
-function Ie(n) {
+function ve(n) {
   let e = !1,
     t = [];
   for (let i = 0; i < n.length; i++) {
@@ -901,48 +901,48 @@
       .SFIXED64 = 16] = "SFIXED64", n[n.SINT32 = 17] = "SINT32", n[n.SINT64 =
       18] = "SINT64"
 })(p || (p = {}));
-var A;
+var v;
 (function(n) {
   n[n.BIGINT = 0] = "BIGINT", n[n.STRING = 1] = "STRING", n[n.NUMBER = 2] =
     "NUMBER"
-})(A || (A = {}));
-var j;
+})(v || (v = {}));
+var K;
 (function(n) {
   n[n.NO = 0] = "NO", n[n.PACKED = 1] = "PACKED", n[n.UNPACKED = 2] =
     "UNPACKED"
-})(j || (j = {}));
+})(K || (K = {}));
 
-function Gn(n) {
+function Jn(n) {
   var e, t, i, r;
-  return n.localName = (e = n.localName) !== null && e !== void 0 ? e : Ie(n
-      .name), n.jsonName = (t = n.jsonName) !== null && t !== void 0 ? t : Ie(n
-      .name), n.repeat = (i = n.repeat) !== null && i !== void 0 ? i : j.NO, n
+  return n.localName = (e = n.localName) !== null && e !== void 0 ? e : ve(n
+      .name), n.jsonName = (t = n.jsonName) !== null && t !== void 0 ? t : ve(n
+      .name), n.repeat = (i = n.repeat) !== null && i !== void 0 ? i : K.NO, n
     .opt = (r = n.opt) !== null && r !== void 0 ? r : n.repeat || n.oneof ? !1 :
     n.kind == "message", n
 }
 
-function U(n, e) {
+function A(n, e) {
   switch (e) {
-    case A.BIGINT:
+    case v.BIGINT:
       return n.toBigInt();
-    case A.NUMBER:
+    case v.NUMBER:
       return n.toNumber();
     default:
       return n.toString()
   }
 }
 
-function q(n, e = A.STRING) {
+function G(n, e = v.STRING) {
   switch (n) {
     case p.BOOL:
       return !1;
     case p.UINT64:
     case p.FIXED64:
-      return U(B.ZERO, e);
+      return A(B.ZERO, e);
     case p.INT64:
     case p.SFIXED64:
     case p.SINT64:
-      return U(x.ZERO, e);
+      return A(x.ZERO, e);
     case p.DOUBLE:
     case p.FLOAT:
       return 0;
@@ -954,7 +954,7 @@
       return 0
   }
 }
-var ae = class {
+var ue = class {
   constructor(e) {
     this.info = e
   }
@@ -971,44 +971,44 @@
     for (; e.pos < s;) {
       let [l, a] = e.tag(), o = this.fieldNoToField.get(l);
       if (!o) {
-        let k = i.readUnknownField;
-        if (k == "throw") throw new Error(
+        let g = i.readUnknownField;
+        if (g == "throw") throw new Error(
           `Unknown field ${l} (wire type ${a}) for ${this.info.typeName}`
           );
-        let E = e.skip(a);
-        k !== !1 && (k === !0 ? f.onRead : k)(this.info.typeName, t, l, a,
-          E);
+        let M = e.skip(a);
+        g !== !1 && (g === !0 ? f.onRead : g)(this.info.typeName, t, l, a,
+          M);
         continue
       }
       let d = t,
         m = o.repeat,
-        g = o.localName;
-      switch (o.oneof && (d = d[o.oneof], d.oneofKind !== g && (d = t[o
+        k = o.localName;
+      switch (o.oneof && (d = d[o.oneof], d.oneofKind !== k && (d = t[o
           .oneof] = {
-          oneofKind: g
+          oneofKind: k
         })), o.kind) {
         case "scalar":
         case "enum":
-          let k = o.kind == "enum" ? p.INT32 : o.T,
-            E = o.kind == "scalar" ? o.L : void 0;
+          let g = o.kind == "enum" ? p.INT32 : o.T,
+            M = o.kind == "scalar" ? o.L : void 0;
           if (m) {
-            let I = d[g];
-            if (a == u.LengthDelimited && k != p.STRING && k != p.BYTES) {
-              let V = e.uint32() + e.pos;
-              for (; e.pos < V;) I.push(this.scalar(e, k, E))
-            } else I.push(this.scalar(e, k, E))
-          } else d[g] = this.scalar(e, k, E);
+            let y = d[k];
+            if (a == u.LengthDelimited && g != p.STRING && g != p.BYTES) {
+              let I = e.uint32() + e.pos;
+              for (; e.pos < I;) y.push(this.scalar(e, g, M))
+            } else y.push(this.scalar(e, g, M))
+          } else d[k] = this.scalar(e, g, M);
           break;
         case "message":
           if (m) {
-            let I = d[g],
-              V = o.T().internalBinaryRead(e, e.uint32(), i);
-            I.push(V)
-          } else d[g] = o.T().internalBinaryRead(e, e.uint32(), i, d[g]);
+            let y = d[k],
+              I = o.T().internalBinaryRead(e, e.uint32(), i);
+            y.push(I)
+          } else d[k] = o.T().internalBinaryRead(e, e.uint32(), i, d[k]);
           break;
         case "map":
-          let [h, b] = this.mapEntry(o, e, i);
-          d[g][h] = b;
+          let [ge, h] = this.mapEntry(o, e, i);
+          d[k][ge] = h;
           break
       }
     }
@@ -1022,7 +1022,7 @@
       switch (o) {
         case 1:
           e.K == p.BOOL ? l = t.bool().toString() : l = this.scalar(t, e.K,
-            A.STRING);
+            v.STRING);
           break;
         case 2:
           switch (e.V.kind) {
@@ -1044,12 +1044,12 @@
       }
     }
     if (l === void 0) {
-      let o = q(e.K);
+      let o = G(e.K);
       l = e.K == p.BOOL ? o.toString() : o
     }
     if (a === void 0) switch (e.V.kind) {
       case "scalar":
-        a = q(e.V.T, e.V.L);
+        a = G(e.V.T, e.V.L);
         break;
       case "enum":
         a = 0;
@@ -1073,11 +1073,11 @@
       case p.FLOAT:
         return e.float();
       case p.INT64:
-        return U(e.int64(), i);
+        return A(e.int64(), i);
       case p.UINT64:
-        return U(e.uint64(), i);
+        return A(e.uint64(), i);
       case p.FIXED64:
-        return U(e.fixed64(), i);
+        return A(e.fixed64(), i);
       case p.FIXED32:
         return e.fixed32();
       case p.BYTES:
@@ -1087,15 +1087,15 @@
       case p.SFIXED32:
         return e.sfixed32();
       case p.SFIXED64:
-        return U(e.sfixed64(), i);
+        return A(e.sfixed64(), i);
       case p.SINT32:
         return e.sint32();
       case p.SINT64:
-        return U(e.sint64(), i)
+        return A(e.sint64(), i)
     }
   }
 };
-var le = class {
+var pe = class {
   constructor(e) {
     this.info = e
   }
@@ -1120,23 +1120,23 @@
         case "enum":
           let m = s.kind == "enum" ? p.INT32 : s.T;
           if (o)
-            if (M(Array.isArray(l)), o == j.PACKED) this.packed(t, m, s.no,
+            if (O(Array.isArray(l)), o == K.PACKED) this.packed(t, m, s.no,
               l);
             else
-              for (let g of l) this.scalar(t, m, s.no, g, !0);
-          else l === void 0 ? M(s.opt) : this.scalar(t, m, s.no, l, a || s
+              for (let k of l) this.scalar(t, m, s.no, k, !0);
+          else l === void 0 ? O(s.opt) : this.scalar(t, m, s.no, l, a || s
             .opt);
           break;
         case "message":
           if (o) {
-            M(Array.isArray(l));
-            for (let g of l) this.message(t, i, s.T(), s.no, g)
+            O(Array.isArray(l));
+            for (let k of l) this.message(t, i, s.T(), s.no, k)
           } else this.message(t, i, s.T(), s.no, l);
           break;
         case "map":
-          M(typeof l == "object" && l !== null);
-          for (let [g, k] of Object.entries(l)) this.mapEntry(t, i, s, g,
-          k);
+          O(typeof l == "object" && l !== null);
+          for (let [k, g] of Object.entries(l)) this.mapEntry(t, i, s, k,
+          g);
           break
       }
     }
@@ -1155,7 +1155,7 @@
         l = Number.parseInt(r);
         break;
       case p.BOOL:
-        M(r == "true" || r == "false"), l = r == "true";
+        O(r == "true" || r == "false"), l = r == "true";
         break
     }
     switch (this.scalar(e, i.K, 1, l, !0), i.V.kind) {
@@ -1181,7 +1181,7 @@
   }
   packed(e, t, i, r) {
     if (!r.length) return;
-    M(t !== p.BYTES && t !== p.STRING), e.tag(i, u.LengthDelimited), e
+    O(t !== p.BYTES && t !== p.STRING), e.tag(i, u.LengthDelimited), e
     .fork();
     let [, s] = this.scalarInfo(t);
     for (let l = 0; l < r.length; l++) e[s](r[l]);
@@ -1242,9 +1242,9 @@
   }
 };
 
-function Hn(n) {
+function $n(n) {
   let e = n.messagePrototype ? Object.create(n.messagePrototype) : Object
-    .defineProperty({}, oe, {
+    .defineProperty({}, ce, {
       value: n
     });
   for (let t of n.fields) {
@@ -1256,7 +1256,7 @@
       else if (t.repeat) e[i] = [];
     else switch (t.kind) {
       case "scalar":
-        e[i] = q(t.T, t.L);
+        e[i] = G(t.T, t.L);
         break;
       case "enum":
         e[i] = 0;
@@ -1310,25 +1310,25 @@
     }
   }
 }
-var Xn = Object.getOwnPropertyDescriptors(Object.getPrototypeOf({})),
-  Fi = Xn[oe] = {},
+var Zn = Object.getOwnPropertyDescriptors(Object.getPrototypeOf({})),
+  Gi = Zn[ce] = {},
   c = class {
     constructor(e, t, i) {
-      this.defaultCheckDepth = 16, this.typeName = e, this.fields = t.map(Gn),
-        this.options = i ?? {}, Fi.value = this, this.messagePrototype =
-        Object.create(null, Xn), this.refBinReader = new ae(this), this
-        .refBinWriter = new le(this)
+      this.defaultCheckDepth = 16, this.typeName = e, this.fields = t.map(Jn),
+        this.options = i ?? {}, Gi.value = this, this.messagePrototype =
+        Object.create(null, Zn), this.refBinReader = new ue(this), this
+        .refBinWriter = new pe(this)
     }
     create(e) {
-      let t = Hn(this);
+      let t = $n(this);
       return e !== void 0 && w(this, t, e), t
     }
     fromBinary(e, t) {
-      let i = Wn(t);
+      let i = Hn(t);
       return this.internalBinaryRead(i.readerFactory(e), e.byteLength, i)
     }
     toBinary(e, t) {
-      let i = Kn(t);
+      let i = Yn(t);
       return this.internalBinaryWrite(e, i.writerFactory(), i).finish()
     }
     internalBinaryWrite(e, t, i) {
@@ -1339,30 +1339,30 @@
       return this.refBinReader.read(e, s, i, t), s
     }
   };
-var Be = class extends c {
+var Ae = class extends c {
     constructor() {
       super("bilibili.playershared.VodInfo", [{
         no: 5,
         name: "stream_list",
         kind: "message",
         repeat: 2,
-        T: () => de
+        T: () => me
       }, {
         no: 6,
         name: "dash_audio",
         kind: "message",
         repeat: 2,
-        T: () => K
+        T: () => H
       }, {
         no: 7,
         name: "dolby",
         kind: "message",
-        T: () => Le
+        T: () => qe
       }, {
         no: 9,
         name: "loss_less_item",
         kind: "message",
-        T: () => _e
+        T: () => Ke
       }, {
         no: 14,
         name: "solution",
@@ -1370,37 +1370,37 @@
         K: 9,
         V: {
           kind: "message",
-          T: () => Ki
+          T: () => Yi
         }
       }])
     }
   },
-  zn = new Be,
-  Pe = class extends c {
+  Qn = new Ae,
+  Ue = class extends c {
     constructor() {
       super("bilibili.playershared.Stream", [{
         no: 2,
         name: "dash_video",
         kind: "message",
         oneof: "content",
-        T: () => Yn
+        T: () => ei
       }, {
         no: 3,
         name: "segment_video",
         kind: "message",
         oneof: "content",
-        T: () => Wi
+        T: () => Hi
       }, {
         no: 4,
         name: "multi_dash_video",
         kind: "message",
         oneof: "content",
-        T: () => qi
+        T: () => Xi
       }])
     }
   },
-  de = new Pe;
-var Ve = class extends c {
+  me = new Ue;
+var Ne = class extends c {
     constructor() {
       super("bilibili.playershared.DashVideo", [{
         no: 1,
@@ -1416,20 +1416,20 @@
       }])
     }
   },
-  Yn = new Ve,
-  Te = class extends c {
+  ei = new Ne,
+  De = class extends c {
     constructor() {
       super("bilibili.playershared.SegmentVideo", [{
         no: 1,
         name: "segment",
         kind: "message",
         repeat: 2,
-        T: () => ji
+        T: () => zi
       }])
     }
   },
-  Wi = new Te,
-  ve = class extends c {
+  Hi = new De,
+  Ee = class extends c {
     constructor() {
       super("bilibili.playershared.ResponseUrl", [{
         no: 4,
@@ -1445,20 +1445,20 @@
       }])
     }
   },
-  ji = new ve,
-  Ae = class extends c {
+  zi = new Ee,
+  Me = class extends c {
     constructor() {
       super("bilibili.playershared.MultiDashVideo", [{
         no: 1,
         name: "dash_videos",
         kind: "message",
         repeat: 2,
-        T: () => Yn
+        T: () => ei
       }])
     }
   },
-  qi = new Ae,
-  Ue = class extends c {
+  Xi = new Me,
+  Oe = class extends c {
     constructor() {
       super("bilibili.playershared.DashItem", [{
         no: 2,
@@ -1474,20 +1474,20 @@
       }])
     }
   },
-  K = new Ue,
-  Ne = class extends c {
+  H = new Oe,
+  Ce = class extends c {
     constructor() {
       super("bilibili.playershared.DolbyItem", [{
         no: 2,
         name: "audio",
         kind: "message",
         repeat: 2,
-        T: () => K
+        T: () => H
       }])
     }
   },
-  Le = new Ne,
-  De = class extends c {
+  qe = new Ce,
+  Le = class extends c {
     constructor() {
       super("bilibili.playershared.LossLessItem", [{
         no: 1,
@@ -1498,7 +1498,7 @@
         no: 2,
         name: "audio",
         kind: "message",
-        T: () => K
+        T: () => H
       }, {
         no: 3,
         name: "need_vip",
@@ -1507,20 +1507,20 @@
       }])
     }
   },
-  _e = new De,
-  Ee = class extends c {
+  Ke = new Le,
+  Se = class extends c {
     constructor() {
       super("bilibili.playershared.StreamSolution", [{
         no: 1,
         name: "stream_list",
         kind: "message",
         repeat: 2,
-        T: () => de
+        T: () => me
       }])
     }
   },
-  Ki = new Ee,
-  Oe = class extends c {
+  Yi = new Se,
+  _e = class extends c {
     constructor() {
       super("bilibili.playershared.PlayArcConf", [{
         no: 1,
@@ -1529,13 +1529,13 @@
         K: 5,
         V: {
           kind: "message",
-          T: () => ce
+          T: () => fe
         }
       }])
     }
   },
-  $n = new Oe,
-  Me = class extends c {
+  ti = new _e,
+  Fe = class extends c {
     constructor() {
       super("bilibili.playershared.ArcConf", [{
         no: 1,
@@ -1551,7 +1551,7 @@
         no: 3,
         name: "extra_content",
         kind: "message",
-        T: () => Gi
+        T: () => Ji
       }, {
         no: 4,
         name: "unsupport_scene",
@@ -1561,8 +1561,8 @@
       }])
     }
   },
-  ce = new Me,
-  Ce = class extends c {
+  fe = new Fe,
+  We = class extends c {
     constructor() {
       super("bilibili.playershared.ExtraContent", [{
         no: 1,
@@ -1578,8 +1578,8 @@
       }])
     }
   },
-  Gi = new Ce;
-var Se = class extends c {
+  Ji = new We;
+var je = class extends c {
     constructor() {
       super("bilibili.playershared.ViewInfo", [{
         no: 2,
@@ -1590,105 +1590,105 @@
       }])
     }
   },
-  Jn = new Se;
-var Fe = class extends c {
+  ni = new je;
+var Ge = class extends c {
     constructor() {
       super("bilibili.app.playerunite.v1.PlayViewUniteReply", [{
         no: 1,
         name: "vod_info",
         kind: "message",
-        T: () => zn
+        T: () => Qn
       }, {
         no: 2,
         name: "play_arc_conf",
         kind: "message",
-        T: () => $n
+        T: () => ti
       }, {
         no: 9,
         name: "view_info",
         kind: "message",
-        T: () => Jn
+        T: () => ni
       }])
     }
   },
-  We = new Fe;
-var je = class extends c {
+  He = new Ge;
+var ze = class extends c {
     constructor() {
       super("bilibili.app.playurl.v1.PlayViewReply", [{
         no: 1,
         name: "video_info",
         kind: "message",
-        T: () => Hi
+        T: () => $i
       }, {
         no: 5,
         name: "play_arc",
         kind: "message",
-        T: () => Xi
+        T: () => Zi
       }])
     }
   },
-  Ge = new je,
-  qe = class extends c {
+  Je = new ze,
+  Xe = class extends c {
     constructor() {
       super("bilibili.app.playurl.v1.VideoInfo", [{
         no: 5,
         name: "stream_list",
         kind: "message",
         repeat: 2,
-        T: () => de
+        T: () => me
       }, {
         no: 6,
         name: "dash_audio",
         kind: "message",
         repeat: 2,
-        T: () => K
+        T: () => H
       }, {
         no: 7,
         name: "dolby",
         kind: "message",
-        T: () => Le
+        T: () => qe
       }, {
         no: 9,
         name: "loss_less_item",
         kind: "message",
-        T: () => _e
+        T: () => Ke
       }])
     }
   },
-  Hi = new qe,
-  Ke = class extends c {
+  $i = new Xe,
+  Ye = class extends c {
     constructor() {
       super("bilibili.app.playurl.v1.PlayArcConf", [{
         no: 1,
         name: "background_play_conf",
         kind: "message",
-        T: () => ce
+        T: () => fe
       }, {
         no: 3,
         name: "cast_conf",
         kind: "message",
-        T: () => ce
+        T: () => fe
       }])
     }
   },
-  Xi = new Ke;
-var He = class extends c {
+  Zi = new Ye;
+var $e = class extends c {
     constructor() {
       super("bilibili.pgc.gateway.player.v2.PlayViewReply", [{
         no: 5,
         name: "view_info",
         kind: "message",
-        T: () => zi
+        T: () => Qi
       }, {
         no: 6,
         name: "play_ext_conf",
         kind: "message",
-        T: () => Yi
+        T: () => er
       }])
     }
   },
-  $e = new He,
-  Xe = class extends c {
+  tt = new $e,
+  Ze = class extends c {
     constructor() {
       super("bilibili.pgc.gateway.player.v2.ViewInfo", [{
         no: 8,
@@ -1699,8 +1699,8 @@
       }])
     }
   },
-  zi = new Xe,
-  ze = class extends c {
+  Qi = new Ze,
+  Qe = class extends c {
     constructor() {
       super("bilibili.pgc.gateway.player.v2.PlayAbilityExtConf", [{
         no: 1,
@@ -1711,12 +1711,12 @@
         no: 3,
         name: "cast_tips",
         kind: "message",
-        T: () => $i
+        T: () => tr
       }])
     }
   },
-  Yi = new ze,
-  Ye = class extends c {
+  er = new Qe,
+  et = class extends c {
     constructor() {
       super("bilibili.pgc.gateway.player.v2.CastTips", [{
         no: 1,
@@ -1731,30 +1731,30 @@
       }])
     }
   },
-  $i = new Ye;
-var Zn = (t => (t[t.TAB_NONE = 0] = "TAB_NONE", t[t.TAB_INTRODUCTION = 1] =
-    "TAB_INTRODUCTION", t))(Zn || {}),
-  Pt = (o => (o[o.UNKNOWN = 0] = "UNKNOWN", o[o.UGC_HEADLINE = 3] =
+  tr = new et;
+var ii = (t => (t[t.TAB_NONE = 0] = "TAB_NONE", t[t.TAB_INTRODUCTION = 1] =
+    "TAB_INTRODUCTION", t))(ii || {}),
+  Ut = (o => (o[o.UNKNOWN = 0] = "UNKNOWN", o[o.UGC_HEADLINE = 3] =
     "UGC_HEADLINE", o[o.ACTIVITY = 18] = "ACTIVITY", o[o.RELATED_RECOMMEND =
       28] = "RELATED_RECOMMEND", o[o.PAY_BAR = 29] = "PAY_BAR", o[o
       .SPECIALTAG = 37] = "SPECIALTAG", o[o.MERCHANDISE = 55] = "MERCHANDISE",
-    o[o.VIDEO_MENTIONS = 63] = "VIDEO_MENTIONS", o))(Pt || {}),
-  Vt = (a => (a[a.CARD_TYPE_UNKNOWN = 0] = "CARD_TYPE_UNKNOWN", a[a.AV = 1] =
+    o[o.VIDEO_MENTIONS = 63] = "VIDEO_MENTIONS", o))(Ut || {}),
+  Nt = (a => (a[a.CARD_TYPE_UNKNOWN = 0] = "CARD_TYPE_UNKNOWN", a[a.AV = 1] =
     "AV", a[a.GAME = 4] = "GAME", a[a.CM_TYPE = 5] = "CM_TYPE", a[a.LIVE =
     6] = "LIVE", a[a.AI_RECOMMEND = 7] = "AI_RECOMMEND", a[a.COURSE = 11] =
-    "COURSE", a))(Vt || {}),
-  at = class extends c {
+    "COURSE", a))(Nt || {}),
+  pt = class extends c {
     constructor() {
       super("bilibili.app.viewunite.v1.ViewReply", [{
         no: 3,
         name: "req_user",
         kind: "message",
-        T: () => Je
+        T: () => nt
       }, {
         no: 5,
         name: "tab",
         kind: "message",
-        T: () => Ze
+        T: () => it
       }, {
         no: 7,
         name: "cm",
@@ -1774,10 +1774,10 @@
         let [a, o] = e.tag();
         switch (a) {
           case 3:
-            s.reqUser = Je.internalBinaryRead(e, e.uint32(), i, s.reqUser);
+            s.reqUser = nt.internalBinaryRead(e, e.uint32(), i, s.reqUser);
             break;
           case 5:
-            s.tab = Ze.internalBinaryRead(e, e.uint32(), i, s.tab);
+            s.tab = it.internalBinaryRead(e, e.uint32(), i, s.tab);
             break;
           case 7:
             s.cm = e.bytes();
@@ -1793,16 +1793,16 @@
       return s
     }
     internalBinaryWrite(e, t, i) {
-      e.reqUser && Je.internalBinaryWrite(e.reqUser, t.tag(3, u
-          .LengthDelimited).fork(), i).join(), e.tab && Ze
+      e.reqUser && nt.internalBinaryWrite(e.reqUser, t.tag(3, u
+          .LengthDelimited).fork(), i).join(), e.tab && it
         .internalBinaryWrite(e.tab, t.tag(5, u.LengthDelimited).fork(), i)
         .join(), e.cm !== void 0 && t.tag(7, u.LengthDelimited).bytes(e.cm);
       let r = i.writeUnknownFields;
       return r !== !1 && (r == !0 ? f.onWrite : r)(this.typeName, e, t), t
     }
   },
-  Tt = new at,
-  lt = class extends c {
+  Dt = new pt,
+  mt = class extends c {
     constructor() {
       super("bilibili.app.viewunite.v1.ReqUser", [{
         no: 7,
@@ -1842,15 +1842,15 @@
       return r !== !1 && (r == !0 ? f.onWrite : r)(this.typeName, e, t), t
     }
   },
-  Je = new lt,
-  dt = class extends c {
+  nt = new mt,
+  ft = class extends c {
     constructor() {
       super("bilibili.app.viewunite.v1.Tab", [{
         no: 1,
         name: "tab_module",
         kind: "message",
         repeat: 2,
-        T: () => Qe
+        T: () => rt
       }])
     }
     create(e) {
@@ -1864,7 +1864,7 @@
         let [a, o] = e.tag();
         switch (a) {
           case 1:
-            s.tabModule.push(Qe.internalBinaryRead(e, e.uint32(), i));
+            s.tabModule.push(rt.internalBinaryRead(e, e.uint32(), i));
             break;
           default:
             let d = i.readUnknownField;
@@ -1877,26 +1877,26 @@
       return s
     }
     internalBinaryWrite(e, t, i) {
-      for (let s = 0; s < e.tabModule.length; s++) Qe.internalBinaryWrite(e
+      for (let s = 0; s < e.tabModule.length; s++) rt.internalBinaryWrite(e
         .tabModule[s], t.tag(1, u.LengthDelimited).fork(), i).join();
       let r = i.writeUnknownFields;
       return r !== !1 && (r == !0 ? f.onWrite : r)(this.typeName, e, t), t
     }
   },
-  Ze = new dt,
-  ct = class extends c {
+  it = new ft,
+  ht = class extends c {
     constructor() {
       super("bilibili.app.viewunite.v1.TabModule", [{
         no: 1,
         name: "tab_type",
         kind: "enum",
-        T: () => ["bilibili.app.viewunite.v1.TabType", Zn]
+        T: () => ["bilibili.app.viewunite.v1.TabType", ii]
       }, {
         no: 2,
         name: "introduction",
         kind: "message",
         oneof: "tab",
-        T: () => et
+        T: () => st
       }])
     }
     create(e) {
@@ -1917,7 +1917,7 @@
           case 2:
             s.tab = {
               oneofKind: "introduction",
-              introduction: et.internalBinaryRead(e, e.uint32(), i, s.tab
+              introduction: st.internalBinaryRead(e, e.uint32(), i, s.tab
                 .introduction)
             };
             break;
@@ -1933,14 +1933,14 @@
     }
     internalBinaryWrite(e, t, i) {
       e.tabType !== 0 && t.tag(1, u.Varint).int32(e.tabType), e.tab
-        .oneofKind === "introduction" && et.internalBinaryWrite(e.tab
+        .oneofKind === "introduction" && st.internalBinaryWrite(e.tab
           .introduction, t.tag(2, u.LengthDelimited).fork(), i).join();
       let r = i.writeUnknownFields;
       return r !== !1 && (r == !0 ? f.onWrite : r)(this.typeName, e, t), t
     }
   },
-  Qe = new ct,
-  ut = class extends c {
+  rt = new ht,
+  yt = class extends c {
     constructor() {
       super("bilibili.app.viewunite.v1.IntroductionTab", [{
         no: 2,
@@ -1980,26 +1980,26 @@
       return r !== !1 && (r == !0 ? f.onWrite : r)(this.typeName, e, t), t
     }
   },
-  et = new ut,
-  pt = class extends c {
+  st = new yt,
+  bt = class extends c {
     constructor() {
       super("bilibili.app.viewunite.v1.Module", [{
         no: 1,
         name: "type",
         kind: "enum",
-        T: () => ["bilibili.app.viewunite.v1.ModuleType", Pt]
+        T: () => ["bilibili.app.viewunite.v1.ModuleType", Ut]
       }, {
         no: 5,
         name: "head_line",
         kind: "message",
         oneof: "data",
-        T: () => tt
+        T: () => ot
       }, {
         no: 22,
         name: "relates",
         kind: "message",
         oneof: "data",
-        T: () => nt
+        T: () => at
       }])
     }
     create(e) {
@@ -2020,14 +2020,14 @@
           case 5:
             s.data = {
               oneofKind: "headLine",
-              headLine: tt.internalBinaryRead(e, e.uint32(), i, s.data
+              headLine: ot.internalBinaryRead(e, e.uint32(), i, s.data
                 .headLine)
             };
             break;
           case 22:
             s.data = {
               oneofKind: "relates",
-              relates: nt.internalBinaryRead(e, e.uint32(), i, s.data
+              relates: at.internalBinaryRead(e, e.uint32(), i, s.data
                 .relates)
             };
             break;
@@ -2043,16 +2043,16 @@
     }
     internalBinaryWrite(e, t, i) {
       e.type !== 0 && t.tag(1, u.Varint).int32(e.type), e.data.oneofKind ===
-        "headLine" && tt.internalBinaryWrite(e.data.headLine, t.tag(5, u
+        "headLine" && ot.internalBinaryWrite(e.data.headLine, t.tag(5, u
           .LengthDelimited).fork(), i).join(), e.data.oneofKind ===
-        "relates" && nt.internalBinaryWrite(e.data.relates, t.tag(22, u
+        "relates" && at.internalBinaryWrite(e.data.relates, t.tag(22, u
           .LengthDelimited).fork(), i).join();
       let r = i.writeUnknownFields;
       return r !== !1 && (r == !0 ? f.onWrite : r)(this.typeName, e, t), t
     }
   },
-  S = new pt,
-  mt = class extends c {
+  S = new bt,
+  gt = class extends c {
     constructor() {
       super("bilibili.app.viewunite.v1.Headline", [{
         no: 1,
@@ -2091,15 +2091,15 @@
       return r !== !1 && (r == !0 ? f.onWrite : r)(this.typeName, e, t), t
     }
   },
-  tt = new mt,
-  ft = class extends c {
+  ot = new gt,
+  wt = class extends c {
     constructor() {
       super("bilibili.app.viewunite.v1.Relates", [{
         no: 1,
         name: "cards",
         kind: "message",
         repeat: 2,
-        T: () => L
+        T: () => _
       }])
     }
     create(e) {
@@ -2113,7 +2113,7 @@
         let [a, o] = e.tag();
         switch (a) {
           case 1:
-            s.cards.push(L.internalBinaryRead(e, e.uint32(), i));
+            s.cards.push(_.internalBinaryRead(e, e.uint32(), i));
             break;
           default:
             let d = i.readUnknownField;
@@ -2126,20 +2126,20 @@
       return s
     }
     internalBinaryWrite(e, t, i) {
-      for (let s = 0; s < e.cards.length; s++) L.internalBinaryWrite(e.cards[
+      for (let s = 0; s < e.cards.length; s++) _.internalBinaryWrite(e.cards[
         s], t.tag(1, u.LengthDelimited).fork(), i).join();
       let r = i.writeUnknownFields;
       return r !== !1 && (r == !0 ? f.onWrite : r)(this.typeName, e, t), t
     }
   },
-  nt = new ft,
-  ht = class extends c {
+  at = new wt,
+  Rt = class extends c {
     constructor() {
       super("bilibili.app.viewunite.v1.RelateCard", [{
         no: 1,
         name: "relate_card_type",
         kind: "enum",
-        T: () => ["bilibili.app.viewunite.v1.RelateCardType", Vt]
+        T: () => ["bilibili.app.viewunite.v1.RelateCardType", Nt]
       }, {
         no: 11,
         name: "cm_stock",
@@ -2149,7 +2149,7 @@
         no: 12,
         name: "basic_info",
         kind: "message",
-        T: () => it
+        T: () => lt
       }])
     }
     create(e) {
@@ -2170,7 +2170,7 @@
             s.cmStock = e.bytes();
             break;
           case 12:
-            s.basicInfo = it.internalBinaryRead(e, e.uint32(), i, s
+            s.basicInfo = lt.internalBinaryRead(e, e.uint32(), i, s
             .basicInfo);
             break;
           default:
@@ -2186,14 +2186,14 @@
     internalBinaryWrite(e, t, i) {
       e.relateCardType !== 0 && t.tag(1, u.Varint).int32(e.relateCardType), e
         .cmStock.length && t.tag(11, u.LengthDelimited).bytes(e.cmStock), e
-        .basicInfo && it.internalBinaryWrite(e.basicInfo, t.tag(12, u
+        .basicInfo && lt.internalBinaryWrite(e.basicInfo, t.tag(12, u
           .LengthDelimited).fork(), i).join();
       let r = i.writeUnknownFields;
       return r !== !1 && (r == !0 ? f.onWrite : r)(this.typeName, e, t), t
     }
   },
-  L = new ht,
-  yt = class extends c {
+  _ = new Rt,
+  kt = class extends c {
     constructor() {
       super("bilibili.app.viewunite.v1.CardBasicInfo", [{
         no: 4,
@@ -2240,8 +2240,8 @@
       return r !== !1 && (r == !0 ? f.onWrite : r)(this.typeName, e, t), t
     }
   },
-  it = new yt,
-  bt = class extends c {
+  lt = new kt,
+  xt = class extends c {
     constructor() {
       super("bilibili.app.viewunite.v1.AIRelateAsyncReply", [{
         no: 1,
@@ -2253,7 +2253,7 @@
         no: 2,
         name: "module",
         kind: "message",
-        T: () => rt
+        T: () => dt
       }])
     }
     create(e) {
@@ -2270,7 +2270,7 @@
             s.cm = e.bytes();
             break;
           case 2:
-            s.module = rt.internalBinaryRead(e, e.uint32(), i, s.module);
+            s.module = dt.internalBinaryRead(e, e.uint32(), i, s.module);
             break;
           default:
             let d = i.readUnknownField;
@@ -2284,14 +2284,14 @@
     }
     internalBinaryWrite(e, t, i) {
       e.cm !== void 0 && t.tag(1, u.LengthDelimited).bytes(e.cm), e.module &&
-        rt.internalBinaryWrite(e.module, t.tag(2, u.LengthDelimited).fork(),
+        dt.internalBinaryWrite(e.module, t.tag(2, u.LengthDelimited).fork(),
           i).join();
       let r = i.writeUnknownFields;
       return r !== !1 && (r == !0 ? f.onWrite : r)(this.typeName, e, t), t
     }
   },
-  vt = new bt,
-  gt = class extends c {
+  Et = new xt,
+  It = class extends c {
     constructor() {
       super("bilibili.app.viewunite.v1.AsyncModule", [{
         no: 1,
@@ -2331,15 +2331,15 @@
       return r !== !1 && (r == !0 ? f.onWrite : r)(this.typeName, e, t), t
     }
   },
-  rt = new gt,
-  wt = class extends c {
+  dt = new It,
+  Bt = class extends c {
     constructor() {
       super("bilibili.app.viewunite.v1.RelatesFeedReply", [{
         no: 1,
         name: "relates",
         kind: "message",
         repeat: 2,
-        T: () => L
+        T: () => _
       }])
     }
     create(e) {
@@ -2353,7 +2353,7 @@
         let [a, o] = e.tag();
         switch (a) {
           case 1:
-            s.relates.push(L.internalBinaryRead(e, e.uint32(), i));
+            s.relates.push(_.internalBinaryRead(e, e.uint32(), i));
             break;
           default:
             let d = i.readUnknownField;
@@ -2366,25 +2366,25 @@
       return s
     }
     internalBinaryWrite(e, t, i) {
-      for (let s = 0; s < e.relates.length; s++) L.internalBinaryWrite(e
+      for (let s = 0; s < e.relates.length; s++) _.internalBinaryWrite(e
         .relates[s], t.tag(1, u.LengthDelimited).fork(), i).join();
       let r = i.writeUnknownFields;
       return r !== !1 && (r == !0 ? f.onWrite : r)(this.typeName, e, t), t
     }
   },
-  At = new wt;
-var Rt = class extends c {
+  Mt = new Bt;
+var Tt = class extends c {
     constructor() {
       super("bilibili.app.viewunite.v1.ViewProgressReply", [{
         no: 1,
         name: "video_guide",
         kind: "message",
-        T: () => st
+        T: () => ct
       }, {
         no: 2,
         name: "chronos",
         kind: "message",
-        T: () => H
+        T: () => X
       }, {
         no: 4,
         name: "dm",
@@ -2404,11 +2404,11 @@
         let [a, o] = e.tag();
         switch (a) {
           case 1:
-            s.videoGuide = st.internalBinaryRead(e, e.uint32(), i, s
+            s.videoGuide = ct.internalBinaryRead(e, e.uint32(), i, s
               .videoGuide);
             break;
           case 2:
-            s.chronos = H.internalBinaryRead(e, e.uint32(), i, s.chronos);
+            s.chronos = X.internalBinaryRead(e, e.uint32(), i, s.chronos);
             break;
           case 4:
             s.dm = e.bytes();
@@ -2424,22 +2424,22 @@
       return s
     }
     internalBinaryWrite(e, t, i) {
-      e.videoGuide && st.internalBinaryWrite(e.videoGuide, t.tag(1, u
-          .LengthDelimited).fork(), i).join(), e.chronos && H
+      e.videoGuide && ct.internalBinaryWrite(e.videoGuide, t.tag(1, u
+          .LengthDelimited).fork(), i).join(), e.chronos && X
         .internalBinaryWrite(e.chronos, t.tag(2, u.LengthDelimited).fork(), i)
         .join(), e.dm !== void 0 && t.tag(4, u.LengthDelimited).bytes(e.dm);
       let r = i.writeUnknownFields;
       return r !== !1 && (r == !0 ? f.onWrite : r)(this.typeName, e, t), t
     }
   },
-  Ut = new Rt,
-  kt = class extends c {
+  Ot = new Tt,
+  Pt = class extends c {
     constructor() {
       super("bilibili.app.viewunite.v1.VideoGuide", [{
         no: 2,
         name: "video_point",
         kind: "message",
-        T: () => ot
+        T: () => ut
       }])
     }
     create(e) {
@@ -2453,7 +2453,7 @@
         let [a, o] = e.tag();
         switch (a) {
           case 2:
-            s.videoPoint = ot.internalBinaryRead(e, e.uint32(), i, s
+            s.videoPoint = ut.internalBinaryRead(e, e.uint32(), i, s
               .videoPoint);
             break;
           default:
@@ -2467,21 +2467,21 @@
       return s
     }
     internalBinaryWrite(e, t, i) {
-      e.videoPoint && ot.internalBinaryWrite(e.videoPoint, t.tag(2, u
+      e.videoPoint && ut.internalBinaryWrite(e.videoPoint, t.tag(2, u
         .LengthDelimited).fork(), i).join();
       let r = i.writeUnknownFields;
       return r !== !1 && (r == !0 ? f.onWrite : r)(this.typeName, e, t), t
     }
   },
-  st = new kt,
-  xt = class extends c {
+  ct = new Pt,
+  Vt = class extends c {
     constructor() {
       super("bilibili.app.viewunite.v1.VideoViewPoint", [{
         no: 1,
         name: "points",
         kind: "message",
         repeat: 2,
-        T: () => G
+        T: () => z
       }, {
         no: 3,
         name: "point_permanent",
@@ -2501,7 +2501,7 @@
         let [a, o] = e.tag();
         switch (a) {
           case 1:
-            s.points.push(G.internalBinaryRead(e, e.uint32(), i));
+            s.points.push(z.internalBinaryRead(e, e.uint32(), i));
             break;
           case 3:
             s.pointPermanent = e.bool();
@@ -2517,15 +2517,15 @@
       return s
     }
     internalBinaryWrite(e, t, i) {
-      for (let s = 0; s < e.points.length; s++) G.internalBinaryWrite(e
+      for (let s = 0; s < e.points.length; s++) z.internalBinaryWrite(e
         .points[s], t.tag(1, u.LengthDelimited).fork(), i).join();
       e.pointPermanent !== !1 && t.tag(3, u.Varint).bool(e.pointPermanent);
       let r = i.writeUnknownFields;
       return r !== !1 && (r == !0 ? f.onWrite : r)(this.typeName, e, t), t
     }
   },
-  ot = new xt,
-  It = class extends c {
+  ut = new Vt,
+  vt = class extends c {
     constructor() {
       super("bilibili.app.viewunite.v1.VideoPoint", [{
         no: 1,
@@ -2602,8 +2602,8 @@
       return r !== !1 && (r == !0 ? f.onWrite : r)(this.typeName, e, t), t
     }
   },
-  G = new It,
-  Bt = class extends c {
+  z = new vt,
+  At = class extends c {
     constructor() {
       super("bilibili.app.viewunite.v1.Chronos", [{
         no: 1,
@@ -2660,20 +2660,20 @@
       return r !== !1 && (r == !0 ? f.onWrite : r)(this.typeName, e, t), t
     }
   },
-  H = new Bt;
-var Nt = class extends c {
+  X = new At;
+var Ct = class extends c {
     constructor() {
       super("bilibili.app.view.v1.ViewReply", [{
         no: 4,
         name: "req_user",
         kind: "message",
-        T: () => Ji
+        T: () => nr
       }, {
         no: 10,
         name: "relates",
         kind: "message",
         repeat: 2,
-        T: () => Qn
+        T: () => ri
       }, {
         no: 23,
         name: "label",
@@ -2707,8 +2707,8 @@
       }])
     }
   },
-  Ct = new Nt,
-  Dt = class extends c {
+  Wt = new Ct,
+  Lt = class extends c {
     constructor() {
       super("bilibili.app.view.v1.ReqUser", [{
         no: 9,
@@ -2719,8 +2719,8 @@
       }])
     }
   },
-  Ji = new Dt,
-  Et = class extends c {
+  nr = new Lt,
+  St = class extends c {
     constructor() {
       super("bilibili.app.view.v1.Relate", [{
         no: 9,
@@ -2735,20 +2735,20 @@
       }])
     }
   },
-  Qn = new Et,
-  Ot = class extends c {
+  ri = new St,
+  _t = class extends c {
     constructor() {
       super("bilibili.app.view.v1.RelatesFeedReply", [{
         no: 1,
         name: "list",
         kind: "message",
         repeat: 2,
-        T: () => Qn
+        T: () => ri
       }])
     }
   },
-  St = new Ot;
-var Mt = class extends c {
+  jt = new _t;
+var Ft = class extends c {
     constructor() {
       super("bilibili.app.view.v1.ViewProgressReply", [{
         no: 1,
@@ -2760,13 +2760,13 @@
         no: 2,
         name: "chronos",
         kind: "message",
-        T: () => H
+        T: () => X
       }, {
         no: 4,
         name: "points",
         kind: "message",
         repeat: 2,
-        T: () => G
+        T: () => z
       }, {
         no: 6,
         name: "point_permanent",
@@ -2775,26 +2775,26 @@
       }])
     }
   },
-  Lt = new Mt;
-var Qt = (s => (s[s.DYN_NONE = 0] = "DYN_NONE", s[s.AV = 2] = "AV", s[s.AD =
+  qt = new Ft;
+var sn = (s => (s[s.DYN_NONE = 0] = "DYN_NONE", s[s.AV = 2] = "AV", s[s.AD =
     15] = "AD", s[s.LIVE_RCMD = 18] = "LIVE_RCMD", s[s.UGC_SEASON = 20] =
-    "UGC_SEASON", s))(Qt || {}),
-  ti = (t => (t[t.MODULE_NONE = 0] = "MODULE_NONE", t[t.MODULE_DYNAMIC = 4] =
-    "MODULE_DYNAMIC", t))(ti || {}),
-  ni = (t => (t[t.MDL_DYN_ARCHIVE = 0] = "MDL_DYN_ARCHIVE", t[t
-    .MDL_DYN_UGC_SEASON = 14] = "MDL_DYN_UGC_SEASON", t))(ni || {}),
-  _t = class extends c {
+    "UGC_SEASON", s))(sn || {}),
+  oi = (t => (t[t.MODULE_NONE = 0] = "MODULE_NONE", t[t.MODULE_DYNAMIC = 4] =
+    "MODULE_DYNAMIC", t))(oi || {}),
+  ai = (t => (t[t.MDL_DYN_ARCHIVE = 0] = "MDL_DYN_ARCHIVE", t[t
+    .MDL_DYN_UGC_SEASON = 14] = "MDL_DYN_UGC_SEASON", t))(ai || {}),
+  Kt = class extends c {
     constructor() {
       super("bilibili.app.dynamic.v2.DynAllReply", [{
         no: 1,
         name: "dynamic_list",
         kind: "message",
-        T: () => Zi
+        T: () => ir
       }, {
         no: 2,
         name: "up_list",
         kind: "message",
-        T: () => rr
+        T: () => dr
       }, {
         no: 3,
         name: "topic_list",
@@ -2804,82 +2804,82 @@
       }])
     }
   },
-  en = new _t,
-  Ft = class extends c {
+  on = new Kt,
+  Gt = class extends c {
     constructor() {
       super("bilibili.app.dynamic.v2.DynamicList", [{
         no: 1,
         name: "list",
         kind: "message",
         repeat: 2,
-        T: () => ue
+        T: () => he
       }])
     }
   },
-  Zi = new Ft,
-  Wt = class extends c {
+  ir = new Gt,
+  Ht = class extends c {
     constructor() {
       super("bilibili.app.dynamic.v2.DynamicItem", [{
         no: 1,
         name: "card_type",
         kind: "enum",
-        T: () => ["bilibili.app.dynamic.v2.DynamicType", Qt]
+        T: () => ["bilibili.app.dynamic.v2.DynamicType", sn]
       }, {
         no: 3,
         name: "modules",
         kind: "message",
         repeat: 2,
-        T: () => Qi
+        T: () => rr
       }, {
         no: 4,
         name: "extend",
         kind: "message",
-        T: () => ir
+        T: () => lr
       }])
     }
   },
-  ue = new Wt,
-  jt = class extends c {
+  he = new Ht,
+  zt = class extends c {
     constructor() {
       super("bilibili.app.dynamic.v2.Module", [{
         no: 1,
         name: "module_type",
         kind: "enum",
-        T: () => ["bilibili.app.dynamic.v2.DynModuleType", ti]
+        T: () => ["bilibili.app.dynamic.v2.DynModuleType", oi]
       }, {
         no: 5,
         name: "module_dynamic",
         kind: "message",
         oneof: "moduleItem",
-        T: () => er
+        T: () => sr
       }])
     }
   },
-  Qi = new jt,
-  qt = class extends c {
+  rr = new zt,
+  Xt = class extends c {
     constructor() {
       super("bilibili.app.dynamic.v2.ModuleDynamic", [{
         no: 1,
         name: "type",
         kind: "enum",
-        T: () => ["bilibili.app.dynamic.v2.ModuleDynamicType", ni]
+        T: () => ["bilibili.app.dynamic.v2.ModuleDynamicType", ai]
       }, {
         no: 2,
         name: "dyn_archive",
         kind: "message",
         oneof: "moduleItem",
-        T: () => tr
+        T: () => or
       }, {
         no: 16,
         name: "dyn_ugc_season",
         kind: "message",
         oneof: "moduleItem",
-        T: () => nr
+        T: () => ar
       }])
     }
   },
-  er = new qt,
-  Kt = class extends c {
+  sr = new Xt,
+  Yt = class extends c {
     constructor() {
       super("bilibili.app.dynamic.v2.MdlDynArchive", [{
         no: 3,
@@ -2889,8 +2889,8 @@
       }])
     }
   },
-  tr = new Kt,
-  Gt = class extends c {
+  or = new Yt,
+  Jt = class extends c {
     constructor() {
       super("bilibili.app.dynamic.v2.MdlDynUGCSeason", [{
         no: 3,
@@ -2900,8 +2900,8 @@
       }])
     }
   },
-  nr = new Gt,
-  Ht = class extends c {
+  ar = new Jt,
+  $t = class extends c {
     constructor() {
       super("bilibili.app.dynamic.v2.Extend", [{
         no: 15,
@@ -2911,15 +2911,15 @@
       }])
     }
   },
-  ir = new Ht,
-  Xt = class extends c {
+  lr = new $t,
+  Zt = class extends c {
     constructor() {
       super("bilibili.app.dynamic.v2.CardVideoUpList", [{
         no: 2,
         name: "list",
         kind: "message",
         repeat: 2,
-        T: () => ei
+        T: () => si
       }, {
         no: 4,
         name: "show_live_num",
@@ -2930,12 +2930,12 @@
         name: "list_second",
         kind: "message",
         repeat: 2,
-        T: () => ei
+        T: () => si
       }])
     }
   },
-  rr = new Xt,
-  zt = class extends c {
+  dr = new Zt,
+  Qt = class extends c {
     constructor() {
       super("bilibili.app.dynamic.v2.UpListItem", [{
         no: 11,
@@ -2945,62 +2945,62 @@
       }])
     }
   },
-  ei = new zt,
-  Yt = class extends c {
+  si = new Qt,
+  en = class extends c {
     constructor() {
       super("bilibili.app.dynamic.v2.DynAllPersonalReply", [{
         no: 1,
         name: "list",
         kind: "message",
         repeat: 2,
-        T: () => ue
+        T: () => he
       }])
     }
   },
-  tn = new Yt,
-  $t = class extends c {
+  an = new en,
+  tn = class extends c {
     constructor() {
       super("bilibili.app.dynamic.v2.DynVideoReply", [{
         no: 1,
         name: "dynamic_list",
         kind: "message",
-        T: () => sr
+        T: () => cr
       }])
     }
   },
-  nn = new $t,
-  Jt = class extends c {
+  ln = new tn,
+  nn = class extends c {
     constructor() {
       super("bilibili.app.dynamic.v2.CardVideoDynList", [{
         no: 1,
         name: "list",
         kind: "message",
         repeat: 2,
-        T: () => ue
+        T: () => he
       }])
     }
   },
-  sr = new Jt,
-  Zt = class extends c {
+  cr = new nn,
+  rn = class extends c {
     constructor() {
       super("bilibili.app.dynamic.v2.DynVideoPersonalReply", [{
         no: 1,
         name: "list",
         kind: "message",
         repeat: 2,
-        T: () => ue
+        T: () => he
       }])
     }
   },
-  rn = new Zt;
-var sn = class extends c {
+  dn = new rn;
+var cn = class extends c {
     constructor() {
       super("bilibili.app.card.v1.Card", [{
         no: 1,
         name: "small_cover_v5",
         kind: "message",
         oneof: "item",
-        T: () => or
+        T: () => ur
       }, {
         no: 10,
         name: "rcmd_one_item",
@@ -3022,19 +3022,19 @@
       }])
     }
   },
-  ii = new sn,
-  on = class extends c {
+  li = new cn,
+  un = class extends c {
     constructor() {
       super("bilibili.app.card.v1.SmallCoverV5", [{
         no: 1,
         name: "base",
         kind: "message",
-        T: () => ar
+        T: () => pr
       }])
     }
   },
-  or = new on,
-  an = class extends c {
+  ur = new un,
+  pn = class extends c {
     constructor() {
       super("bilibili.app.card.v1.Base", [{
         no: 7,
@@ -3054,20 +3054,20 @@
       }])
     }
   },
-  ar = new an;
-var ln = class extends c {
+  pr = new pn;
+var mn = class extends c {
     constructor() {
       super("bilibili.app.show.popular.v1.PopularReply", [{
         no: 1,
         name: "items",
         kind: "message",
         repeat: 2,
-        T: () => ii
+        T: () => li
       }])
     }
   },
-  dn = new ln;
-var cn = class extends c {
+  fn = new mn;
+var hn = class extends c {
     constructor() {
       super("bilibili.community.service.dm.v1.DmViewReply", [{
         no: 18,
@@ -3079,7 +3079,7 @@
         no: 22,
         name: "command",
         kind: "message",
-        T: () => lr
+        T: () => mr
       }, {
         no: 25,
         name: "qoe",
@@ -3089,8 +3089,8 @@
       }])
     }
   },
-  pn = new cn,
-  un = class extends c {
+  bn = new hn,
+  yn = class extends c {
     constructor() {
       super("bilibili.community.service.dm.v1.Command", [{
         no: 1,
@@ -3101,13 +3101,13 @@
       }])
     }
   },
-  lr = new un;
-var gn = (o => (o[o.UNKNOWN = 0] = "UNKNOWN", o[o.OGV_GRADE = 1] = "OGV_GRADE",
+  mr = new yn;
+var In = (o => (o[o.UNKNOWN = 0] = "UNKNOWN", o[o.OGV_GRADE = 1] = "OGV_GRADE",
     o[o.UP_PROTECTION = 2] = "UP_PROTECTION", o[o.CM = 3] = "CM", o[o
       .UP_SELECTION = 4] = "UP_SELECTION", o[o.OPERATION = 5] = "OPERATION",
-    o[o.VOTE = 6] = "VOTE", o[o.ESPORTS_GRADE = 7] = "ESPORTS_GRADE", o))(gn ||
+    o[o.VOTE = 6] = "VOTE", o[o.ESPORTS_GRADE = 7] = "ESPORTS_GRADE", o))(In ||
   {}),
-  mn = class extends c {
+  gn = class extends c {
     constructor() {
       super("bilibili.main.community.reply.v1.MainListReply", [{
         no: 11,
@@ -3120,7 +3120,7 @@
         name: "top_replies",
         kind: "message",
         repeat: 2,
-        T: () => dr
+        T: () => fr
       }, {
         no: 27,
         name: "mixed_cards",
@@ -3132,23 +3132,23 @@
         name: "subject_top_cards",
         kind: "message",
         repeat: 2,
-        T: () => pr
+        T: () => br
       }])
     }
   },
-  wn = new mn,
-  fn = class extends c {
+  Bn = new gn,
+  wn = class extends c {
     constructor() {
       super("bilibili.main.community.reply.v1.ReplyInfo", [{
         no: 12,
         name: "content",
         kind: "message",
-        T: () => cr
+        T: () => hr
       }])
     }
   },
-  dr = new fn,
-  hn = class extends c {
+  fr = new wn,
+  Rn = class extends c {
     constructor() {
       super("bilibili.main.community.reply.v1.Content", [{
         no: 1,
@@ -3162,13 +3162,13 @@
         K: 9,
         V: {
           kind: "message",
-          T: () => ur
+          T: () => yr
         }
       }])
     }
   },
-  cr = new hn,
-  yn = class extends c {
+  hr = new Rn,
+  kn = class extends c {
     constructor() {
       super("bilibili.main.community.reply.v1.Url", [{
         no: 1,
@@ -3188,31 +3188,31 @@
       }])
     }
   },
-  ur = new yn,
-  bn = class extends c {
+  yr = new kn,
+  xn = class extends c {
     constructor() {
       super("bilibili.main.community.reply.v1.SubjectTopCard", [{
         no: 1,
         name: "type",
         kind: "enum",
-        T: () => ["bilibili.main.community.reply.v1.Type", gn]
+        T: () => ["bilibili.main.community.reply.v1.Type", In]
       }])
     }
   },
-  pr = new bn;
-var Rn = class extends c {
+  br = new xn;
+var Tn = class extends c {
     constructor() {
       super("bilibili.polymer.app.search.v1.SearchAllResponse", [{
         no: 4,
         name: "item",
         kind: "message",
         repeat: 2,
-        T: () => mr
+        T: () => gr
       }])
     }
   },
-  xn = new Rn,
-  kn = class extends c {
+  Vn = new Tn,
+  Pn = class extends c {
     constructor() {
       super("bilibili.polymer.app.search.v1.Item", [{
         no: 1,
@@ -3227,20 +3227,20 @@
       }])
     }
   },
-  mr = new kn;
-var In = class extends c {
+  gr = new Pn;
+var vn = class extends c {
     constructor() {
       super("bilibili.app.interface.v1.CursorV2Reply", [{
         no: 1,
         name: "items",
         kind: "message",
         repeat: 2,
-        T: () => fr
+        T: () => wr
       }])
     }
   },
-  Pn = new In,
-  Bn = class extends c {
+  Un = new vn,
+  An = class extends c {
     constructor() {
       super("bilibili.app.interface.v1.CursorItem", [{
         no: 7,
@@ -3250,11 +3250,11 @@
       }])
     }
   },
-  fr = new Bn;
+  wr = new An;
 
-function Vn(n, e, t) {
+function Nn(n, e, t) {
   let i = [];
-  hr(n) || (n = []);
+  Rr(n) || (n = []);
   let r = 0,
     s = 0,
     l = 0;
@@ -3313,130 +3313,147 @@
   }), i
 }
 
-function hr(n) {
+function Rr(n) {
   if (n.length === 0) return !0;
   if (n[0].from !== 0n) return !1;
   for (let e = 1; e < n.length; e++)
     if (n[e - 1].to !== n[e].from) return !1;
   return !0
 }
-var pe;
+var ye;
 
-function N(n, e) {
-  return pe ??= ri(), pe.optimizeMediaUri(n, e ||
+function U(n, e) {
+  return ye ??= di(), ye.optimizeMediaUri(n, e ||
     "upos-sz-mirrorcos.bilivideo.com")
 }
 
 function C(n, e) {
-  pe ??= ri(), pe.optimizeMediaResource(n, e ||
+  ye ??= di(), ye.optimizeMediaResource(n, e ||
     "upos-sz-mirrorcos.bilivideo.com")
 }
 
-function ri() {
-  let n = ["upos-sz-mirror14b.bilivideo.com"],
-    e = [".mountaintoys.cn"],
-    t = ["mcdn", "302ppio", "bcache"],
-    i =
-    /^https?:\/\/(?:upos-\w+-(?!302)[^/]+|(?:upos|proxy)-tf-[^/]+)\.(?:bilivideo|akamaized)\.(?:com|net)\/upgcxcode/,
+function di() {
+  let n = ["upos-sz-mirrorcos.bilivideo.com",
+      "upos-sz-mirrorcosb.bilivideo.com", "upos-sz-mirrorcoso1.bilivideo.com",
+      "upos-sz-mirrorali.bilivideo.com", "upos-sz-mirroralib.bilivideo.com",
+      "upos-sz-mirroralio1.bilivideo.com"
+    ],
+    e = ["upos-sz-mirror14b.bilivideo.com"],
+    t = [".mountaintoys.cn"],
+    i = ["mcdn", "302ppio", "bcache"],
     r =
+    /^https?:\/\/(?:upos-\w+-(?!302)[^/]+|(?:upos|proxy)-tf-[^/]+)\.(?:bilivideo|akamaized)\.(?:com|net)\/upgcxcode/,
+    s =
     /^https?:\/\/(?:(?:\d{1,3}\.){3}\d{1,3}|[^/]+\.mcdn\.bilivideo\.(?:cn|com|net))(?::\d{1,5})?\/v\d\/resource/,
-    s = /^upos-\w+-mirror(?!cos|ali)/,
-    l = {
+    l = /^upos-\w+-mirror(?!cos|ali)/,
+    a = {
       MIRROR: 1,
       PCDN: 2,
       OS: 3,
       MCDN: 4,
-      UNKNOWN: 5
+      MCDN_IMMUTABLE: 5,
+      UNKNOWN: 6
     };
 
-  function a(h) {
-    let b = h.hostname,
+  function o(h) {
+    let y = h.hostname,
       I = h.pathname,
-      V = h.href;
+      N = h.href;
     if (I.startsWith("/upgcxcode/")) {
-      let v = h.searchParams.get("os") || "";
-      return n.includes(b) || t.includes(v) ? "PCDN" : i.test(V) ? b.includes(
+      let V = h.searchParams.get("os") || "";
+      return e.includes(y) || i.includes(V) ? "PCDN" : r.test(N) ? y.includes(
         "mirror") ? "MIRROR" : "OS" : "PCDN"
     }
-    return r.test(V) ? "MCDN" : e.some(v => b.endsWith(v)) && I.startsWith(
-      "/v1/resource/") ? (P.info(
-      `[Bilibili] Forcing proxy for CDN url: ${h}`), "MCDN") : (P.info(
+    return s.test(N) ? "MCDN" : t.some(V => y.endsWith(V)) && I.startsWith(
+      "/v1/resource/") ? "MCDN_IMMUTABLE" : (T.info(
       `[Bilibili] Unknown CDN type, url: ${h}`), "UNKNOWN")
   }
 
-  function o(h, b) {
-    return h.protocol = "http:", h.port = "", h.host = b, h.href
+  function d(h, y) {
+    return h.protocol = "http:", h.port = "", h.host = y, h.href
   }
 
-  function d(h) {
-    let b = new URL("http://proxy-tf-all-ws.bilivideo.com/");
-    return b.searchParams.set("url", h.href), b.href
+  function m(h) {
+    let y = new URL("http://proxy-tf-all-ws.bilivideo.com/");
+    return y.searchParams.set("url", h.href), y.href
   }
 
-  function m(h, b, I) {
-    return b === "PCDN" || b === "MIRROR" && s.test(h.hostname) ? o(h, I) :
-      b === "MCDN" ? d(h) : h.href
+  function k(h, y, I) {
+    return y === "PCDN" || y === "MIRROR" && l.test(h.hostname) ? d(h, I) :
+      y === "MCDN" ? m(h) : h.href
   }
 
-  function g(h, b) {
+  function g(h, y) {
     let I = "base_url" in h,
-      V = I ? [h.base_url, ...h.backup_url] : [h.baseUrl, ...h.backupUrl],
-      [v, ..._] = V.map(D => {
-        let O = new URL(D),
-          T = a(O);
-        return {
-          url: m(O, T, b),
-          priority: l[T]
-        }
-      }).sort((D, O) => D.priority - O.priority).map(({
-        url: D
-      }) => D);
-    I ? (h.base_url = v, h.backup_url = _) : (h.baseUrl = v, h.backupUrl = _)
-  }
-
-  function k(h) {
-    let b = h.searchParams.get("player_preload");
-    if (!b) return null;
+      N = I ? [h.base_url, ...h.backup_url] : [h.baseUrl, ...h.backupUrl],
+      V = [y],
+      F, L, Y = N.map(W => {
+        let D = new URL(W),
+          E = o(D);
+        return (E === "MIRROR" || E === "PCDN") && (V.push(D.hostname), L =
+          D), {
+            url: k(D, E, y),
+            type: E,
+            priority: a[E]
+          }
+      }).sort((W, D) => W.priority - D.priority),
+      [P, ...J] = Y.map(({
+        url: W,
+        type: D
+      }) => {
+        if (D === "MCDN_IMMUTABLE") {
+          F ??= n.filter(Oi => !V.includes(Oi));
+          let E = F.pop();
+          if (L && E) return d(L, E)
+        }
+        return W
+      });
+    I ? (h.base_url = P, h.backup_url = J) : (h.baseUrl = P, h.backupUrl = J)
+  }
+
+  function M(h) {
+    let y = h.searchParams.get("player_preload");
+    if (!y) return null;
     try {
-      return JSON.parse(b)
+      return JSON.parse(y)
     } catch {
       return null
     }
   }
 
-  function E(h, b) {
+  function ge(h, y) {
     if (!h?.startsWith("bilibili:")) return h;
     let I = new URL(h),
-      V = k(I);
-    if (!V?.dash) return h;
+      N = M(I);
+    if (!N?.dash) return h;
     let {
-      video: v,
-      audio: _,
-      dolby: D,
-      solution: O
-    } = V.dash;
-    return Array.isArray(v) && v.forEach(T => g(T, b)), Array.isArray(_) && _
-      .forEach(T => g(T, b)), Array.isArray(D?.audio) && D.audio.forEach(T => g(
-        T, b)), O && Object.values(O).forEach(T => {
-        Array.isArray(T?.video) && T.video.forEach(Ui => g(Ui, b))
-      }), I.searchParams.set("player_preload", JSON.stringify(V)), I.href
+      video: V,
+      audio: F,
+      dolby: L,
+      solution: Y
+    } = N.dash;
+    return Array.isArray(V) && V.forEach(P => g(P, y)), Array.isArray(F) && F
+      .forEach(P => g(P, y)), Array.isArray(L?.audio) && L.audio.forEach(P => g(
+        P, y)), Y && Object.values(Y).forEach(P => {
+        Array.isArray(P?.video) && P.video.forEach(J => g(J, y))
+      }), I.searchParams.set("player_preload", JSON.stringify(N)), I.href
   }
   return {
-    optimizeMediaUri: E,
+    optimizeMediaUri: ge,
     optimizeMediaResource: g
   }
 }
-var oi = (n, e) => {
-    let t = We.fromBinary(n.response.bodyBytes);
+var ui = (n, e) => {
+    let t = He.fromBinary(n.response.bodyBytes);
     return t.viewInfo && (t.viewInfo.promptBar = void 0), t.playArcConf
       ?.arcConfs && Object.values(t.playArcConf.arcConfs).forEach(i => {
         i.isSupport && i.disabled && (i.disabled = !1, i.extraContent =
           void 0, i.unsupportScene.length = 0)
-      }), n.argument.optimizeCdn && t.vodInfo && li(t.vodInfo, n.argument
-        .cdnHost), n.response.bodyBytes = We.toBinary(t), e()
+      }), n.argument.optimizeCdn && t.vodInfo && mi(t.vodInfo, n.argument
+        .cdnHost), n.response.bodyBytes = He.toBinary(t), e()
   },
-  ai = (n, e) => {
-    let t = Ge.fromBinary(n.response.bodyBytes),
+  pi = (n, e) => {
+    let t = Je.fromBinary(n.response.bodyBytes),
       {
         backgroundPlayConf: i,
         castConf: r
@@ -3444,19 +3461,19 @@
     return [i, r].forEach(s => {
       s && (!s.isSupport || s.disabled) && (s.isSupport = !0, s.disabled = !
         1, s.extraContent = void 0, s.unsupportScene.length = 0)
-    }), n.argument.optimizeCdn && t.videoInfo && li(t.videoInfo, n.argument
-      .cdnHost), n.response.bodyBytes = Ge.toBinary(t), e()
+    }), n.argument.optimizeCdn && t.videoInfo && mi(t.videoInfo, n.argument
+      .cdnHost), n.response.bodyBytes = Je.toBinary(t), e()
   };
 
-function li(n, e) {
-  n.dashAudio.forEach(t => C(t, e)), si(n.streamList, e), n.dolby && n.dolby
+function mi(n, e) {
+  n.dashAudio.forEach(t => C(t, e)), ci(n.streamList, e), n.dolby && n.dolby
     .audio.forEach(t => C(t, e)), n.lossLessItem?.audio && C(n.lossLessItem
       .audio, e), "solution" in n && Object.values(n.solution).forEach(t => {
-      si(t.streamList, e)
+      ci(t.streamList, e)
     })
 }
 
-function si(n, e) {
+function ci(n, e) {
   n.forEach(t => {
     t.content.oneofKind === "dashVideo" && C(t.content.dashVideo, e), t
       .content.oneofKind === "segmentVideo" && t.content.segmentVideo
@@ -3465,96 +3482,96 @@
         C(i, e))
   })
 }
-var di = (n, e) => {
-    let t = $e.fromBinary(n.response.bodyBytes);
+var fi = (n, e) => {
+    let t = tt.fromBinary(n.response.bodyBytes);
     return t.viewInfo && (t.viewInfo.tryWatchPromptBar = void 0), t.playExtConf
       ?.castTips && (t.playExtConf.castTips = {
         code: 0,
         message: ""
-      }), n.response.bodyBytes = $e.toBinary(t), e()
+      }), n.response.bodyBytes = tt.toBinary(t), e()
   },
-  ci = (n, e) => {
-    let t = Tt.fromBinary(n.response.bodyBytes);
+  hi = (n, e) => {
+    let t = Dt.fromBinary(n.response.bodyBytes);
     return t.cm = void 0, t.reqUser && (t.reqUser.elecPlusBtn = void 0), t.tab
       ?.tabModule.forEach(i => {
         i.tab.oneofKind === "introduction" && (i.tab.introduction.modules =
-          mi(i.tab.introduction.modules, n.argument.optimizeCdn, n.argument
+          gi(i.tab.introduction.modules, n.argument.optimizeCdn, n.argument
             .cdnHost))
-      }), n.response.bodyBytes = Tt.toBinary(t), e()
+      }), n.response.bodyBytes = Dt.toBinary(t), e()
   },
-  ui = (n, e) => {
-    let t = vt.fromBinary(n.response.bodyBytes);
-    return t.cm = void 0, t.module && (t.module.modules = mi(t.module.modules, n
-        .argument.optimizeCdn, n.argument.cdnHost)), n.response.bodyBytes = vt
+  yi = (n, e) => {
+    let t = Et.fromBinary(n.response.bodyBytes);
+    return t.cm = void 0, t.module && (t.module.modules = gi(t.module.modules, n
+        .argument.optimizeCdn, n.argument.cdnHost)), n.response.bodyBytes = Et
       .toBinary(t), e()
   },
-  pi = (n, e) => {
-    let t = At.fromBinary(n.response.bodyBytes);
-    return t.relates = fi(t.relates, n.argument.optimizeCdn, n.argument
-      .cdnHost), n.response.bodyBytes = At.toBinary(t), e()
+  bi = (n, e) => {
+    let t = Mt.fromBinary(n.response.bodyBytes);
+    return t.relates = wi(t.relates, n.argument.optimizeCdn, n.argument
+      .cdnHost), n.response.bodyBytes = Mt.toBinary(t), e()
   };
 
-function mi(n, e, t) {
+function gi(n, e, t) {
   let i = [18, 29, 37, 55, 63];
   return n.filter(r => i.includes(r.type) ? !1 : (r.type === 3 && r.data
     .oneofKind === "headLine" ? r.data.headLine.label = void 0 : r.type ===
-    28 && r.data.oneofKind === "relates" && (r.data.relates.cards = fi(r
+    28 && r.data.oneofKind === "relates" && (r.data.relates.cards = wi(r
       .data.relates.cards, e, t)), !0))
 }
 
-function fi(n, e, t) {
+function wi(n, e, t) {
   let i = [4, 5, 6, 7, 11];
   return n.filter(r => i.includes(r.relateCardType) || r.cmStock.length || r
-    .basicInfo?.uniqueId ? !1 : (e && r.basicInfo && (r.basicInfo.uri = N(r
+    .basicInfo?.uniqueId ? !1 : (e && r.basicInfo && (r.basicInfo.uri = U(r
       .basicInfo.uri, t)), !0))
 }
-var hi = (n, e) => {
-    let t = Ut.fromBinary(n.response.bodyBytes);
+var Ri = (n, e) => {
+    let t = Ot.fromBinary(n.response.bodyBytes);
     return t.dm = void 0, n.argument.bsb && (n.state
-      .isDanmakuAirborneEffective && t.chronos && Ai(t.chronos, n.state
+      .isDanmakuAirborneEffective && t.chronos && Mi(t.chronos, n.state
         .biliVariant), n.state.segments && n.state.videoDuration && (t
         .videoGuide || (t.videoGuide = {}), t.videoGuide.videoPoint || (t
           .videoGuide.videoPoint = {
             points: [],
             pointPermanent: !0
-          }), t.videoGuide.videoPoint.points = Vn(t.videoGuide.videoPoint
+          }), t.videoGuide.videoPoint.points = Nn(t.videoGuide.videoPoint
           .points, n.state.segments, n.state.videoDuration), t.videoGuide
-        .videoPoint.pointPermanent = !0)), n.response.bodyBytes = Ut.toBinary(
+        .videoPoint.pointPermanent = !0)), n.response.bodyBytes = Ot.toBinary(
       t), e()
   },
-  yi = (n, e) => {
-    let t = Ct.fromBinary(n.response.bodyBytes);
+  ki = (n, e) => {
+    let t = Wt.fromBinary(n.response.bodyBytes);
     return t.label = void 0, t.cmIpad = void 0, t.cmConfig = void 0, t
       .reqUser && (t.reqUser.elecPlusBtn = void 0), t.cms.length = 0, t
-      .specialCellNew.length = 0, t.relates = gi(t.relates, n.argument
-        .optimizeCdn, n.argument.cdnHost), n.response.bodyBytes = Ct.toBinary(
+      .specialCellNew.length = 0, t.relates = Ii(t.relates, n.argument
+        .optimizeCdn, n.argument.cdnHost), n.response.bodyBytes = Wt.toBinary(
       t), e()
   },
-  bi = (n, e) => {
-    let t = St.fromBinary(n.response.bodyBytes);
-    return t.list = gi(t.list, n.argument.optimizeCdn, n.argument.cdnHost), n
-      .response.bodyBytes = St.toBinary(t), e()
+  xi = (n, e) => {
+    let t = jt.fromBinary(n.response.bodyBytes);
+    return t.list = Ii(t.list, n.argument.optimizeCdn, n.argument.cdnHost), n
+      .response.bodyBytes = jt.toBinary(t), e()
   };
 
-function gi(n, e, t) {
-  return n.filter(i => i.cm.length ? !1 : (e && (i.uri = N(i.uri, t)), !0))
+function Ii(n, e, t) {
+  return n.filter(i => i.cm.length ? !1 : (e && (i.uri = U(i.uri, t)), !0))
 }
-var wi = (n, e) => {
-    let t = Lt.fromBinary(n.response.bodyBytes);
+var Bi = (n, e) => {
+    let t = qt.fromBinary(n.response.bodyBytes);
     return t.videoGuide = void 0, n.argument.bsb && (n.state
-      .isDanmakuAirborneEffective && t.chronos && Ai(t.chronos, n.state
+      .isDanmakuAirborneEffective && t.chronos && Mi(t.chronos, n.state
         .biliVariant), n.state.segments && n.state.videoDuration && (t
-        .points = Vn(t.points, n.state.segments, n.state.videoDuration), t
-        .pointPermanent = !0)), n.response.bodyBytes = Lt.toBinary(t), e()
+        .points = Nn(t.points, n.state.segments, n.state.videoDuration), t
+        .pointPermanent = !0)), n.response.bodyBytes = qt.toBinary(t), e()
   },
-  Ri = (n, e) => {
-    let t = pn.fromBinary(n.response.bodyBytes);
+  Ti = (n, e) => {
+    let t = bn.fromBinary(n.response.bodyBytes);
     return t.qoe = void 0, t.activityMeta.length = 0, t.command?.commandDms
-      .length && (t.command.commandDms.length = 0), n.response.bodyBytes = pn
+      .length && (t.command.commandDms.length = 0), n.response.bodyBytes = bn
       .toBinary(t), e()
   };
-var ki = (n, e) => {
-    let t = wn.fromBinary(n.response.bodyBytes);
+var Pi = (n, e) => {
+    let t = Bn.fromBinary(n.response.bodyBytes);
     t.cm = void 0, t.mixedCards.length = 0;
     let i = [3, 5];
     if (t.subjectTopCards = t.subjectTopCards.filter(r => !i.includes(r.type)),
@@ -3568,21 +3585,21 @@
           .test(o)
       })
     }
-    return n.response.bodyBytes = wn.toBinary(t), e()
+    return n.response.bodyBytes = Bn.toBinary(t), e()
   },
-  xi = (n, e) => {
+  Vi = (n, e) => {
     let {
       displayUpList: t,
       optimizeCdn: i,
       cdnHost: r
-    } = n.argument, s = en.fromBinary(n.response.bodyBytes);
-    return s.topicList = void 0, s.dynamicList && (s.dynamicList.list = me(s
-      .dynamicList.list, i, r)), yr(s, t), n.response.bodyBytes = en.toBinary(
+    } = n.argument, s = on.fromBinary(n.response.bodyBytes);
+    return s.topicList = void 0, s.dynamicList && (s.dynamicList.list = be(s
+      .dynamicList.list, i, r)), kr(s, t), n.response.bodyBytes = on.toBinary(
       s), e()
   };
 
-function yr(n, e) {
-  if (e === "show" || An().startsWith("iPad")) return;
+function kr(n, e) {
+  if (e === "show" || Mn().startsWith("iPad")) return;
   if (e === "hide" || !n.upList?.showLiveNum) {
     n.upList = void 0;
     return
@@ -3593,23 +3610,23 @@
   } = n.upList, r = i[i.length - 1];
   r && (r.separator = !0, n.upList.list = [...i, ...t], i.length = 0)
 }
-var Ii = (n, e) => {
-    let t = tn.fromBinary(n.response.bodyBytes);
-    return t.list = me(t.list, !0, n.argument.cdnHost), n.response.bodyBytes =
-      tn.toBinary(t), e()
-  },
-  Bi = (n, e) => {
-    let t = nn.fromBinary(n.response.bodyBytes);
-    return t.dynamicList && (t.dynamicList.list = me(t.dynamicList.list, !0, n
-      .argument.cdnHost)), n.response.bodyBytes = nn.toBinary(t), e()
-  },
-  Pi = (n, e) => {
-    let t = rn.fromBinary(n.response.bodyBytes);
-    return t.list = me(t.list, !0, n.argument.cdnHost), n.response.bodyBytes =
-      rn.toBinary(t), e()
+var vi = (n, e) => {
+    let t = an.fromBinary(n.response.bodyBytes);
+    return t.list = be(t.list, !0, n.argument.cdnHost), n.response.bodyBytes =
+      an.toBinary(t), e()
+  },
+  Ai = (n, e) => {
+    let t = ln.fromBinary(n.response.bodyBytes);
+    return t.dynamicList && (t.dynamicList.list = be(t.dynamicList.list, !0, n
+      .argument.cdnHost)), n.response.bodyBytes = ln.toBinary(t), e()
+  },
+  Ui = (n, e) => {
+    let t = dn.fromBinary(n.response.bodyBytes);
+    return t.list = be(t.list, !0, n.argument.cdnHost), n.response.bodyBytes =
+      dn.toBinary(t), e()
   };
 
-function me(n, e, t) {
+function be(n, e, t) {
   let i = [15, 18];
   return n.filter(r => {
     if (i.includes(r.cardType)) return !1;
@@ -3618,22 +3635,22 @@
       r.modules.forEach(l => {
         l.moduleItem.oneofKind === "moduleDynamic" && (l.moduleItem
           .moduleDynamic.moduleItem.oneofKind === "dynArchive" ? (s =
-            N(l.moduleItem.moduleDynamic.moduleItem.dynArchive.uri,
+            U(l.moduleItem.moduleDynamic.moduleItem.dynArchive.uri,
             t), l.moduleItem.moduleDynamic.moduleItem.dynArchive.uri =
             s) : l.moduleItem.moduleDynamic.moduleItem.oneofKind ===
-          "dynUgcSeason" && (s = N(l.moduleItem.moduleDynamic
+          "dynUgcSeason" && (s = U(l.moduleItem.moduleDynamic
               .moduleItem.dynUgcSeason.uri, t), l.moduleItem
             .moduleDynamic.moduleItem.dynUgcSeason.uri = s))
-      }), r.extend && (r.extend.cardUrl = s || N(r.extend.cardUrl, t))
+      }), r.extend && (r.extend.cardUrl = s || U(r.extend.cardUrl, t))
     }
     return !0
   })
 }
-var Vi = (n, e) => {
+var Ni = (n, e) => {
     let {
       optimizeCdn: t,
       cdnHost: i
-    } = n.argument, r = dn.fromBinary(n.response.bodyBytes), s = ["rcmdOneItem",
+    } = n.argument, r = fn.fromBinary(n.response.bodyBytes), s = ["rcmdOneItem",
       "smallCoverV5Ad", "topicList"
     ];
     return r.items = r.items.filter(l => {
@@ -3642,29 +3659,29 @@
         let a = l.item.smallCoverV5;
         if (!a.base || a.base.fromType !== "recommend" || a.base.adInfo
           .length) return !1;
-        t && (a.base.uri = N(a.base.uri, i))
+        t && (a.base.uri = U(a.base.uri, i))
       }
       return !0
-    }), n.response.bodyBytes = dn.toBinary(r), e()
+    }), n.response.bodyBytes = fn.toBinary(r), e()
   },
-  Ti = (n, e) => {
+  Di = (n, e) => {
     let {
       optimizeCdn: t,
       cdnHost: i
-    } = n.argument, r = xn.fromBinary(n.response.bodyBytes), s = /_ad_?/;
+    } = n.argument, r = Vn.fromBinary(n.response.bodyBytes), s = /_ad_?/;
     return r.item = r.item.filter(l => s.test(l.linktype) ? !1 : (t && (l.uri =
-      N(l.uri, i)), !0)), n.response.bodyBytes = xn.toBinary(r), e()
+      U(l.uri, i)), !0)), n.response.bodyBytes = Vn.toBinary(r), e()
   },
-  vi = (n, e) => {
+  Ei = (n, e) => {
     let {
       cdnHost: t
-    } = n.argument, i = Pn.fromBinary(n.response.bodyBytes);
+    } = n.argument, i = Un.fromBinary(n.response.bodyBytes);
     return i.items.forEach(r => {
-      r.uri = N(r.uri, t)
-    }), n.response.bodyBytes = Pn.toBinary(i), e()
+      r.uri = U(r.uri, t)
+    }), n.response.bodyBytes = Un.toBinary(i), e()
   };
 
-function Ai(n, e) {
+function Mi(n, e) {
   let t = {
       universal: "d13207cab74487d06c6383c92f80f355",
       hd2: "e5a968f1a5055bbe5c12e67b100a6dcb",
@@ -3675,7 +3692,7 @@
       "3a14beddd23328eaddfe9f0eb048d713": "8c3feda2e92bf60e8a7aeade1a231586"
     },
     i = t[n.md5];
-  i || (i = t[e] || t.universal, P.debug(
+  i || (i = t[e] || t.universal, T.debug(
       `MD5 mismatch detected. Received: ${n.md5}; File: ${n.file}.`,
       "Please update the app or script to the latest version.",
       "If you are already using the latest version, please contact the author for adjustments."
@@ -3683,28 +3700,28 @@
     `https://raw.githubusercontent.com/kokoryh/chronos/refs/heads/master/${i}.zip`,
     n.sign = void 0
 }
-var R = new Z({
-  matchPath: Mn
+var R = new ne({
+  matchPath: Fn
 });
-R.post("playerunite.v1.Player/PlayViewUnite", oi);
-R.post("playurl.v1.PlayURL/PlayView", ai);
-R.post("player.v2.PlayURL/PlayView", di);
-R.post("viewunite.v1.View/View", ci);
-R.post("viewunite.v1.View/AIRelateAsync", ui);
-R.post("viewunite.v1.View/RelatesFeed", pi);
-R.post("viewunite.v1.View/ViewProgress", be, hi);
-R.post("view.v1.View/View", yi);
-R.post("view.v1.View/RelatesFeed", bi);
-R.post("view.v1.View/ViewProgress", be, wi);
-R.post("v1.DM/DmView", Ri);
-R.post("v1.Reply/MainList", ki);
-R.post("v2.Dynamic/DynAll", xi);
-R.post("v2.Dynamic/DynAllPersonal", Ii);
-R.post("v2.Dynamic/DynVideo", Bi);
-R.post("v2.Dynamic/DynVideoPersonal", Pi);
-R.post("v1.Popular/Index", Vi);
-R.post("v1.Search/SearchAll", Ti);
-R.post("v1.History/CursorV2", vi);
-var Tn = new J;
-Tn.use(Nn).use(On).use(Dn).use(R.routes()).use(R.notFound());
-Tn.run();
+R.post("playerunite.v1.Player/PlayViewUnite", ui);
+R.post("playurl.v1.PlayURL/PlayView", pi);
+R.post("player.v2.PlayURL/PlayView", fi);
+R.post("viewunite.v1.View/View", hi);
+R.post("viewunite.v1.View/AIRelateAsync", yi);
+R.post("viewunite.v1.View/RelatesFeed", bi);
+R.post("viewunite.v1.View/ViewProgress", xe, Ri);
+R.post("view.v1.View/View", ki);
+R.post("view.v1.View/RelatesFeed", xi);
+R.post("view.v1.View/ViewProgress", xe, Bi);
+R.post("v1.DM/DmView", Ti);
+R.post("v1.Reply/MainList", Pi);
+R.post("v2.Dynamic/DynAll", Vi);
+R.post("v2.Dynamic/DynAllPersonal", vi);
+R.post("v2.Dynamic/DynVideo", Ai);
+R.post("v2.Dynamic/DynVideoPersonal", Ui);
+R.post("v1.Popular/Index", Ni);
+R.post("v1.Search/SearchAll", Di);
+R.post("v1.History/CursorV2", Ei);
+var Dn = new te;
+Dn.use(Cn).use(_n).use(Ln).use(R.routes()).use(R.notFound());
+Dn.run();

```
</details>
- 原始 res/source/kokoryh/js/sparkle.bilibili.json.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,2 +1,2 @@
-// Built at: 2026/12/19 19:38:46
-var we=Object.defineProperty;var O=(t,e,i)=>()=>{if(i)throw i[0];try{return t&&(e=t(t=0)),e}catch(r){throw i=[r],r}};var I=(t,e)=>{for(var i in e)we(t,i,{get:e[i],enumerable:!0})};var K={};I(K,{default:()=>Oe});var Oe,G=O(()=>{"use strict";Oe={live:"\u76F4\u64AD",for_you:"\u63A8\u8350",trending:"\u70ED\u95E8",bangumi:"\u756A\u5267",film:"\u5F71\u89C6",messages:"\u6D88\u606F",home:"\u9996\u9875",categories:"\u5206\u533A",following:"\u52A8\u6001",me:"\u6211\u7684",downloads:"\u79BB\u7EBF\u7F13\u5B58",history:"\u5386\u53F2\u8BB0\u5F55",my_favorites:"\u6211\u7684\u6536\u85CF",watch_later:"\u7A0D\u540E\u518D\u770B",creator_hub:"\u521B\u4F5C\u4E2D\u5FC3",data_center:"\u6570\u636E\u4E2D\u5FC3",host_center:"\u4E3B\u64AD\u4E2D\u5FC3",live_data:"\u76F4\u64AD\u6570\u636E",upload:"\u53D1\u5E03",recommended_services:"\u63A8\u8350\u670D\u52A1",customization:"\u4E2A\u6027\u88C5\u626E",mall:"\u4F1A\u5458\u8D2D",my_wallet:"\u6211\u7684\u94B1\u5305",live_studio:"\u6211\u7684\u76F4\u64AD",more_services:"\u66F4\u591A\u670D\u52A1",help_center:"\u8054\u7CFB\u5BA2\u670D",settings:"\u8BBE\u7F6E"}});var Q={};I(Q,{default:()=>Ie});var Ie,Y=O(()=>{"use strict";Ie={live:"\u76F4\u64AD",for_you:"\u63A8\u85A6",trending:"\u71B1\u9580",bangumi:"\u756A\u5287",film:"\u5F71\u8996",messages:"\u8A0A\u606F",home:"\u9996\u9801",categories:"\u5206\u5340",following:"\u95DC\u6CE8",me:"\u6211\u7684",downloads:"\u96E2\u7DDA\u5FEB\u53D6",history:"\u6B77\u53F2\u8A18\u9304",my_favorites:"\u6211\u7684\u6536\u85CF",watch_later:"\u7A0D\u5F8C\u518D\u770B",creator_hub:"\u5275\u4F5C\u4E2D\u5FC3",data_center:"\u8CC7\u6599\u4E2D\u5FC3",host_center:"\u4E3B\u64AD\u4E2D\u5FC3",live_data:"\u76F4\u64AD\u8CC7\u6599",upload:"\u767C\u4F48",recommended_services:"\u6211\u7684\u670D\u52D9",customization:"\u500B\u6027\u88DD\u626E",mall:"\u6703\u54E1\u8CFC",my_wallet:"\u6211\u7684\u9322\u5305",live_studio:"\u6211\u7684\u76F4\u64AD",more_services:"\u66F4\u591A\u670D\u52D9",help_center:"\u806F\u7D61\u5BA2\u670D",settings:"\u8A2D\u5B9A"}});var Z={};I(Z,{default:()=>Se});var Se,ee=O(()=>{"use strict";Se={live:"Live",for_you:"For You",trending:"Trending",bangumi:"Anime",film:"Film & TV",messages:"Messages",home:"Home",categories:"Categories",following:"Following",me:"Me",downloads:"Downloads",my_favorites:"My Favorites",history:"History",watch_later:"Watch Later",creator_hub:"Creator Hub",data_center:"Data Center",host_center:"Host Center",live_data:"Live Data",upload:"Upload",recommended_services:"Recommended Services",customization:"Customization",mall:"Mall",my_wallet:"My Wallet",live_studio:"Live Studio",more_services:"More Services",help_center:"Help Center",settings:"Settings"}});var te={};I(te,{default:()=>Ce});var Ce,ie=O(()=>{"use strict";Ce={live:"\u30E9\u30A4\u30D6",for_you:"\u304A\u3059\u3059\u3081",trending:"\u6025\u4E0A\u6607",bangumi:"\u30A2\u30CB\u30E1",film:"\u6620\u753B\u30FB\u30C9\u30E9\u30DE",messages:"\u30E1\u30C3\u30BB\u30FC\u30B8",home:"\u30DB\u30FC\u30E0",categories:"\u30AB\u30C6\u30B4\u30EA",following:"\u30D5\u30A9\u30ED\u30FC",me:"\u30DE\u30A4\u30DA\u30FC\u30B8",downloads:"\u30AA\u30D5\u30E9\u30A4\u30F3\u4FDD\u5B58",history:"\u5C65\u6B74",my_favorites:"\u304A\u6C17\u306B\u5165\u308A",watch_later:"\u5F8C\u3067\u898B\u308B",creator_hub:"\u30AF\u30EA\u30A8\u30A4\u30BF\u30FC\u30BB\u30F3\u30BF\u30FC",data_center:"\u30C7\u30FC\u30BF\u30BB\u30F3\u30BF\u30FC",host_center:"\u914D\u4FE1\u8005\u30BB\u30F3\u30BF\u30FC",live_data:"\u30E9\u30A4\u30D6\u30C7\u30FC\u30BF",upload:"\u6295\u7A3F",recommended_services:"\u30DE\u30A4\u30B5\u30FC\u30D3\u30B9",customization:"\u30AB\u30B9\u30BF\u30DE\u30A4\u30BA",mall:"\u30E2\u30FC\u30EB",my_wallet:"\u30A6\u30A9\u30EC\u30C3\u30C8",live_studio:"\u914D\u4FE1\u30B9\u30BF\u30B8\u30AA",more_services:"\u305D\u306E\u4ED6\u306E\u30B5\u30FC\u30D3\u30B9",help_center:"\u30D8\u30EB\u30D7\u30BB\u30F3\u30BF\u30FC",settings:"\u8A2D\u5B9A"}});var S=t=>async(e,i)=>{let r=o=>async()=>{let s=o===t.length?i:t[o];if(s)return await s(e,r(o+1))};return r(0)()};function k(t){return t instanceof Uint8Array}function z(t){return typeof t!="object"||t===null?String(t):t instanceof Error?`${t.toString()} ${JSON.stringify({stack:t.stack})}`:Array.isArray(t)?JSON.stringify(t):typeof t.toString=="function"&&t.toString!==Object.prototype.toString?t.toString():JSON.stringify(t)}function j(){let t="";return typeof $environment<"u"&&$environment["device-model"]?t=$environment["device-model"]:typeof $loon<"u"&&(t=$loon),t}var q=(s=>(s[s.DEBUG=1]="DEBUG",s[s.INFO=2]="INFO",s[s.WARN=3]="WARN",s[s.ERROR=4]="ERROR",s[s.OFF=5]="OFF",s))(q||{}),d=class{static level=4;static setLevel(e){this.level=Number(e)||q[e.toUpperCase()]||4}static log(...e){console.log(e.map(i=>z(i)).join(" "))}static debug(...e){this.level>1||this.log("[DEBUG]",...e)}static info(...e){this.level>2||this.log("[INFO]",...e)}static warn(...e){this.level>3||this.log("[WARN]",...e)}static error(...e){this.level>4||this.log("[ERROR]",...e)}};var w=class extends Error{constructor(i,r=`Process exited with code ${i}`){super(r);this.code=i}code;name="Exit";toString(){return`[${this.name}] ${this.message}`}},C=class extends Error{name="Abort"};function V(t=0){throw new w(t)}var A=class{static createInstance(){if(typeof $loon<"u")return new E;if(typeof $task<"u")throw new Error("QuantumultX is not supported");return new P}request;response;state={};argument={};#e;get url(){return this.#e||(this.#e=new URL(this.request.url)),this.#e}get path(){return this.url.pathname}get method(){return this.request.method}constructor(){this.request=this.createRequest(typeof $request<"u"?$request:null),this.response=this.createResponse(typeof $response<"u"?$response:null)}getJSON(e){let i=this.getVal(e);return i?JSON.parse(i):null}setJSON(e,i){this.setVal(e,JSON.stringify(i))}exit(){$done({})}onerror(e){if(e instanceof C){this.state.type="abort";return}if(this.state.type="exit",e instanceof w){e.code!==0&&d.error(e.toString());return}d.error(e,this.toString())}end(){let e=this.state.type;e==="response"?this.done(this.response):e==="fakeResponse"?this.done({response:this.response}):e==="request"?this.done(this.request):e==="abort"?this.abort():this.exit()}toString(){let{method:e,url:i}=this.request,{status:r,body:o}=this.response;return JSON.stringify({method:e,url:i,status:r,body:o})}},P=class extends A{createRequest(e){return Object.create(e,{bodyBytes:{get(){return this.body},set(i){this.body=i}}})}createResponse(e){return Object.create(e,{bodyBytes:{get(){return this.body},set(i){this.body=i}}})}setupArgument(e){if(Object.assign(this.argument,e),typeof $argument=="string")try{Object.assign(this.argument,JSON.parse($argument))}catch(i){d.log(i)}}getVal(e){return $persistentStore.read(e)}setVal(e,i){$persistentStore.write(i,e)}fetch(e){let{method:i,body:r,timeout:o=5,...s}=e;return new Promise((a,g)=>{$httpClient[i.toLowerCase()]({...s,body:r,"binary-mode":k(r),timeout:o},(m,_,y)=>{if(m)return g(m);a(this.createResponse({..._,body:y}))})})}notify(e="",i="",r="",o={}){let{openUrl:s,clipboard:a,mediaUrl:g,dismiss:m,sound:_=!0}=o,y={url:s,text:a,"media-url":g,"auto-dismiss":m,sound:_};s?y.action="open-url":a&&(y.action="clipboard"),$notification.post(e,i,r,y)}done(e){$done({...e})}abort(){$done({abort:!0})}},E=class extends P{createResponse(e){return Object.create(e,{bodyBytes:{get(){return this.body},set(i){this.body=i}},trailers:{get(){return this.h2_trailers},set(i){this.h2_trailers=i}}})}setupArgument(e){super.setupArgument(e),typeof $argument=="object"&&Object.assign(this.argument,$argument)}fetch(e){return e.timeout=(e.timeout??5)*1e3,e.alpn="h2",e.policy&&(e.node=e.policy),super.fetch(e)}notify(e="",i="",r="",o={}){let{openUrl:s,mediaUrl:a,clipboard:g,delay:m}=o,_={openUrl:s,mediaUrl:a,clipboard:g};$notification.post(e,i,r,_,m)}abort(){$done()}};var U=class{middleware=[];use(e){return this.middleware.push(e),this}run(){let e=A.createInstance();S(this.middleware)(e).catch(i=>e.onerror(i)).finally(()=>e.end())}};var J=(t,e)=>e().then(()=>{t.state.type="response"});var W=async(t,e)=>{t.state.message=JSON.parse(t.response.body),await e(),t.response.body=JSON.stringify(t.state.message)};var X=(t,e)=>(i,r)=>(i.setupArgument(t),e?.switchKeys&&e.switchKeys.forEach(o=>{i.argument[o]=!!(i.argument[o]&&i.argument[o]!=="#")}),d.setLevel(String(i.argument.logLevel)),d.debug("[Argument]",i.argument),r());function re(t){let e={"zh-Hans_CN":()=>Promise.resolve().then(()=>(G(),K)),"zh-Hant_HK":()=>Promise.resolve().then(()=>(Y(),Q)),en:()=>Promise.resolve().then(()=>(ee(),Z)),ja:()=>Promise.resolve().then(()=>(ie(),te))};return(e[t]||e["zh-Hans_CN"])().then(i=>i.default)}var D=X({showCreatorHub:!1,optimizeCdn:!1,cdnHost:""},{switchKeys:["optimizeCdn"]}),F=async(t,e)=>{let i=t.url.searchParams.get("s_locale")||"";return t.state.i18n=await re(i),e()},oe=(t,e)=>(t.response.headers["bili-status-code"]!=="0"&&V(),e());var M=class{path;methods;stack;constructor(e,i,r){this.path=e,this.methods=i,this.stack=r}};var Pe=(t,e)=>e.path===t.path;var ne=(t,e)=>e.path.endsWith(t.path),N=class{stack=[];matchPath;constructor(e={}){this.matchPath=e.matchPath||Pe}use(...e){return this.register("",[],e)}get(e,...i){return this.register(e,["GET"],i)}post(e,...i){return this.register(e,["POST"],i)}routes(){return(e,i)=>{let r=this.match(e);if(!r.route)return i();e.state.route=!0;let o=r.pathAndMethod.flatMap(s=>s.stack);return S(o)(e,i)}}notFound(){return(e,i)=>i().then(()=>{if(!e.state.route)throw new Error("Unexpected request")})}match(e){let i={path:[],pathAndMethod:[],route:!1};for(let r of this.stack)(r.path===""||this.matchPath(r,e))&&(i.path.push(r),(r.methods.length===0||r.methods.includes(e.method))&&(i.pathAndMethod.push(r),r.methods.length>0&&(i.route=!0)));return i}register(e,i,r){if(Array.isArray(e))for(let o of e)this.stack.push(new M(o,i,r));else this.stack.push(new M(e,i,r));return this}};var se;function L(t,e){return se??=Ue(),se.optimizeMediaUri(t,e||"upos-sz-mirrorcos.bilivideo.com")}function Ue(){let t=["upos-sz-mirror14b.bilivideo.com"],e=[".mountaintoys.cn"],i=["mcdn","302ppio","bcache"],r=/^https?:\/\/(?:upos-\w+-(?!302)[^/]+|(?:upos|proxy)-tf-[^/]+)\.(?:bilivideo|akamaized)\.(?:com|net)\/upgcxcode/,o=/^https?:\/\/(?:(?:\d{1,3}\.){3}\d{1,3}|[^/]+\.mcdn\.bilivideo\.(?:cn|com|net))(?::\d{1,5})?\/v\d\/resource/,s=/^upos-\w+-mirror(?!cos|ali)/,a={MIRROR:1,PCDN:2,OS:3,MCDN:4,UNKNOWN:5};function g(n){let c=n.hostname,u=n.pathname,h=n.href;if(u.startsWith("/upgcxcode/")){let f=n.searchParams.get("os")||"";return t.includes(c)||i.includes(f)?"PCDN":r.test(h)?c.includes("mirror")?"MIRROR":"OS":"PCDN"}return o.test(h)?"MCDN":e.some(f=>c.endsWith(f))&&u.startsWith("/v1/resource/")?(d.info(`[Bilibili] Forcing proxy for CDN url: ${n}`),"MCDN"):(d.info(`[Bilibili] Unknown CDN type, url: ${n}`),"UNKNOWN")}function m(n,c){return n.protocol="http:",n.port="",n.host=c,n.href}function _(n){let c=new URL("http://proxy-tf-all-ws.bilivideo.com/");return c.searchParams.set("url",n.href),c.href}function y(n,c,u){return c==="PCDN"||c==="MIRROR"&&s.test(n.hostname)?m(n,u):c==="MCDN"?_(n):n.href}function x(n,c){let u="base_url"in n,h=u?[n.base_url,...n.backup_url]:[n.baseUrl,...n.backupUrl],[f,...R]=h.map(b=>{let v=new URL(b),p=g(v);return{url:y(v,p,c),priority:a[p]}}).sort((b,v)=>b.priority-v.priority).map(({url:b})=>b);u?(n.base_url=f,n.backup_url=R):(n.baseUrl=f,n.backupUrl=R)}function ve(n){let c=n.searchParams.get("player_preload");if(!c)return null;try{return JSON.parse(c)}catch{return null}}function xe(n,c){if(!n?.startsWith("bilibili:"))return n;let u=new URL(n),h=ve(u);if(!h?.dash)return n;let{video:f,audio:R,dolby:b,solution:v}=h.dash;return Array.isArray(f)&&f.forEach(p=>x(p,c)),Array.isArray(R)&&R.forEach(p=>x(p,c)),Array.isArray(b?.audio)&&b.audio.forEach(p=>x(p,c)),v&&Object.values(v).forEach(p=>{Array.isArray(p?.video)&&p.video.forEach(Re=>x(Re,c))}),u.searchParams.set("player_preload",JSON.stringify(h)),u.href}return{optimizeMediaUri:xe,optimizeMediaResource:x}}var ae=t=>({tab:[{pos:1,id:731,name:t.live,tab_id:"\u76F4\u64ADtab",uri:"bilibili://live/home"},{pos:2,id:477,name:t.for_you,tab_id:"\u63A8\u8350tab",uri:"bilibili://pegasus/promo",default_selected:1},{pos:3,id:478,name:t.trending,tab_id:"\u70ED\u95E8tab",uri:"bilibili://pegasus/hottopic"},{pos:4,id:3502,name:t.bangumi,tab_id:"bangumi",uri:"bilibili://pgc/bangumi_v2"},{pos:5,id:3503,name:t.film,tab_id:"film",uri:"bilibili://pgc/cinema_v2"}],top:[{pos:1,id:176,name:t.messages,tab_id:"\u6D88\u606FTop",uri:"bilibili://link/im_home",icon:"http://i0.hdslb.com/bfs/archive/d43047538e72c9ed8fd8e4e34415fbe3a4f632cb.png"}],bottom:[{pos:1,id:177,name:t.home,tab_id:"home",uri:"bilibili://main/home/",icon:"http://i0.hdslb.com/bfs/archive/63d7ee88d471786c1af45af86e8cb7f607edf91b.png",icon_selected:"http://i0.hdslb.com/bfs/archive/e5106aa688dc729e7f0eafcbb80317feb54a43bd.png"},{pos:2,id:179,name:t.following,tab_id:"dynamic",uri:"bilibili://following/home/",icon:"http://i0.hdslb.com/bfs/archive/86dfbe5fa32f11a8588b9ae0fccb77d3c27cedf6.png",icon_selected:"http://i0.hdslb.com/bfs/archive/25b658e1f6b6da57eecba328556101dbdcb4b53f.png"},{pos:5,id:181,name:t.me,tab_id:"\u6211\u7684Bottom",uri:"bilibili://user_center/",icon:"http://i0.hdslb.com/bfs/archive/4b0b2c49ffeb4f0c2e6a4cceebeef0aab1c53fe1.png",icon_selected:"http://i0.hdslb.com/bfs/archive/a54a8009116cb896e64ef14dcf50e5cade401e00.png"}]}),ce=t=>({tab:[{pos:1,id:4175,name:t.live,tab_id:"\u76F4\u64ADtab",uri:"bilibili://live/home"},{pos:2,id:4176,name:t.for_you,tab_id:"\u63A8\u8350tab",uri:"bilibili://pegasus/promo",default_selected:1},{pos:3,id:4177,name:t.trending,tab_id:"hottopic",uri:"bilibili://pegasus/hottopic"},{pos:4,id:4178,name:t.bangumi,tab_id:"bangumi",uri:"bilibili://pgc/home"},{pos:5,id:4179,name:t.film,tab_id:"bilibili://pgc/cinema-tab",uri:"bilibili://pgc/cinema"}],bottom:[{pos:1,id:4180,name:t.home,tab_id:"home",uri:"bilibili://main/home/",icon:"http://i0.hdslb.com/bfs/archive/1ab5459ccb18c7a996315327257375be3da19886.png",icon_selected:"http://i0.hdslb.com/bfs/archive/d6a45f06684562dd9cb6914007658c0cdb17bbff.png"},{pos:2,id:4181,name:t.categories,tab_id:"region",uri:"bilibili://pegasus/channel/",icon:"http://i0.hdslb.com/bfs/archive/b4f621f268c1f9eda501805135f132aa9498b0ba.png",icon_selected:"http://i0.hdslb.com/bfs/archive/94539249e59621214f7dc1226cf38a2b8fe4c64f.png"},{pos:3,id:4182,name:t.following,tab_id:"dynamic",uri:"bilibili://following/home/",icon:"http://i0.hdslb.com/bfs/archive/0f15d5f5be25af29eec6f002561d5000a77cc914.png",icon_selected:"http://i0.hdslb.com/bfs/archive/1d37925562cd3e7d2e5f0868f966b5b9a8b86cde.png"},{pos:4,id:4183,name:t.me,tab_id:"\u6211\u7684Bottom",uri:"bilibili://ipad_user_center/",icon:"http://i0.hdslb.com/bfs/archive/4b0b2c49ffeb4f0c2e6a4cceebeef0aab1c53fe1.png",icon_selected:"http://i0.hdslb.com/bfs/archive/a54a8009116cb896e64ef14dcf50e5cade401e00.png"}]}),de=t=>({sections_v2:[{items:[{id:396,title:t.downloads,uri:"bilibili://user_center/download",icon:"http://i0.hdslb.com/bfs/archive/5fc84565ab73e716d20cd2f65e0e1de9495d56f8.png",common_op_item:{}},{id:397,title:t.history,uri:"bilibili://user_center/history",icon:"http://i0.hdslb.com/bfs/archive/8385323c6acde52e9cd52514ae13c8b9481c1a16.png",common_op_item:{}},{id:3072,title:t.my_favorites,uri:"bilibili://user_center/favourite?version=2",icon:"http://i0.hdslb.com/bfs/archive/d79b19d983067a1b91614e830a7100c05204a821.png",common_op_item:{}},{id:2830,title:t.watch_later,uri:"bilibili://user_center/watch_later_v2",icon:"http://i0.hdslb.com/bfs/archive/63bb768caa02a68cb566a838f6f2415f0d1d02d6.png",need_login:1,common_op_item:{}}],style:1,button:{}},{title:t.recommended_services,items:[{id:402,title:t.customization,uri:"https://www.bilibili.com/h5/mall/home?navhide=1&f_source=shop&from=myservice",icon:"http://i0.hdslb.com/bfs/archive/0bcad10661b50f583969b5a188c12e5f0731628c.png",common_op_item:{}},{id:622,title:t.mall,uri:"bilibili://mall/home",icon:"http://i0.hdslb.com/bfs/archive/19c794f01def1a267b894be84427d6a8f67081a9.png",common_op_item:{}},{id:404,title:t.my_wallet,uri:"bilibili://bilipay/mine_wallet",icon:"http://i0.hdslb.com/bfs/archive/f416634e361824e74a855332b6ff14e2e7c2e082.png",common_op_item:{}},{id:406,title:t.live_studio,uri:"bilibili://user_center/live_center",icon:"http://i0.hdslb.com/bfs/archive/1db5791746a0112890b77a0236baf263d71ecb27.png",common_op_item:{}}],style:1,button:{}},{title:t.more_services,items:[{id:407,title:t.help_center,uri:"bilibili://user_center/feedback",icon:"http://i0.hdslb.com/bfs/archive/7ca840cf1d887a45ee1ef441ab57845bf26ef5fa.png",common_op_item:{}},{id:410,title:t.settings,uri:"bilibili://user_center/setting",icon:"http://i0.hdslb.com/bfs/archive/e932404f2ee62e075a772920019e9fbdb4b5656a.png",common_op_item:{}}],style:2,button:{}}],ipad_sections:[{id:747,title:"\u79BB\u7EBF\u7F13\u5B58",uri:"bilibili://user_center/download",icon:"http://i0.hdslb.com/bfs/feed-admin/9bd72251f7366c491cfe78818d453455473a9678.png",mng_resource:{icon_id:0,icon:""}},{id:748,title:"\u5386\u53F2\u8BB0\u5F55",uri:"bilibili://user_center/history",icon:"http://i0.hdslb.com/bfs/feed-admin/83862e10685f34e16a10cfe1f89dbd7b2884d272.png",mng_resource:{icon_id:0,icon:""}},{id:749,title:"\u6211\u7684\u6536\u85CF",uri:"bilibili://user_center/favourite",icon:"http://i0.hdslb.com/bfs/feed-admin/6ae7eff6af627590fc4ed80c905e9e0a6f0e8188.png",mng_resource:{icon_id:0,icon:""}},{id:750,title:"\u7A0D\u540E\u518D\u770B",uri:"bilibili://user_center/watch_later",icon:"http://i0.hdslb.com/bfs/feed-admin/928ba9f559b02129e51993efc8afe95014edec94.png",mng_resource:{icon_id:0,icon:""}}],ipad_upper_sections:[{id:752,title:"\u521B\u4F5C\u9996\u9875",uri:"/uper/homevc",icon:"http://i0.hdslb.com/bfs/feed-admin/d20dfed3b403c895506b1c92ecd5874abb700c01.png",mng_resource:{icon_id:0,icon:""}}],ipad_recommend_sections:[{id:755,title:"\u6211\u7684\u5173\u6CE8",uri:"bilibili://user_center/myfollows",icon:"http://i0.hdslb.com/bfs/feed-admin/fdd7f676030c6996d36763a078442a210fc5a8c0.png",mng_resource:{icon_id:0,icon:""}},{id:756,title:"\u6211\u7684\u6D88\u606F",uri:"bilibili://link/im_home",icon:"http://i0.hdslb.com/bfs/feed-admin/e1471740130a08a48b02a4ab29ed9d5f2281e3bf.png",mng_resource:{icon_id:0,icon:""}}],ipad_more_sections:[{id:763,title:"\u6211\u7684\u5BA2\u670D",uri:"bilibili://user_center/feedback",icon:"http://i0.hdslb.com/bfs/feed-admin/7801a6180fb67cf5f8ee05a66a4668e49fb38788.png",mng_resource:{icon_id:0,icon:""}},{id:764,title:"\u8BBE\u7F6E",uri:"bilibili://user_center/setting",icon:"http://i0.hdslb.com/bfs/feed-admin/34e8faea00b3dd78977266b58d77398b0ac9410b.png",mng_resource:{icon_id:0,icon:""}}]}),le=t=>({title:t.creator_hub,items:[{id:171,title:t.creator_hub,uri:"bilibili://uper/homevc",icon:"http://i0.hdslb.com/bfs/archive/d3aad2d07538d2d43805f1fa14a412d7a45cc861.png",need_login:1,global_red_dot:0,display:1,is_up_anchor:!0},{id:533,title:t.data_center,uri:"https://member.bilibili.com/york/data-center?navhide=1&from=profile",icon:"http://i0.hdslb.com/bfs/feed-admin/367204ba56004b1a78211ba27eefbf5b4cc53a35.png",need_login:1,global_red_dot:0,display:1},{id:707,title:t.host_center,uri:"https://live.bilibili.com/p/html/live-app-anchor-center/index.html?is_live_webview=1#/",icon:"http://i0.hdslb.com/bfs/feed-admin/48e17ccd0ce0cfc9c7826422d5e47ce98f064c2a.png",need_login:1,display:1},{id:2647,title:t.live_data,uri:"https://live.bilibili.com/p/html/live-app-data/index.html?source_tag=0&foreground=pink&is_live_webview=1&hybrid_set_header=2#/",icon:"https://i0.hdslb.com/bfs/legacy/0566b128c51d85b7ec545f318e1fd437d172dfea.png",display:1}],style:1,button:{text:t.upload,url:"bilibili://uper/user_center/archive_selection",icon:"http://i0.hdslb.com/bfs/archive/205f47675eaaca7912111e0e9b1ac94cb985901f.png",style:1},type:1,up_title:t.creator_hub});function B(){let t=De();return{status:1,type:2,vip_pay_type:0,due_date:90052704e5,tv_vip_status:1,tv_vip_pay_type:0,tv_due_date:90052704e5,role:15,theme_type:0,nickname_color:"#FB7299",avatar_subscript:1,avatar_subscript_url:"",avatar_icon:{icon_resource:{}},label:{path:"",text:"\u767E\u5E74\u5927\u4F1A\u5458",label_theme:"hundred_annual_vip",text_color:"#FFFFFF",bg_style:1,bg_color:"#FB7299",border_color:"",use_img_label:!0,image:t,img_label_uri_hans:"",img_label_uri_hant:"",img_label_uri_hans_static:t,img_label_uri_hant_static:t}}}function De(){let t=new Date,e=t.getMonth()+1,i=t.getDate();return`${e}/${i}`==="6/1"?"https://i0.hdslb.com/bfs/bangumi/kt/d2d09af98bd5aaead93493df9a20a73b474672f7.png":"https://i0.hdslb.com/bfs/vip/52f60c8bdae8d4440edbb96dad72916022adf126.png"}var ue=(t,e)=>{let{data:i}=t.state.message,r=j().startsWith("iPad");return T(i,r?ce(t.state.i18n):ae(t.state.i18n)),e()},pe=(t,e)=>{let{data:i}=t.state.message;return T(i,{account:void 0,event_list:void 0,preload:void 0,show:void 0,max_time:0,min_interval:31536e3,pull_interval:31536e3}),Array.isArray(i.list)&&T(i.list,{duration:0,begin_time:2524579200,end_time:2524665599,enable_pre_download:!1}),e()},fe=(t,e)=>{let{optimizeCdn:i,cdnHost:r}=t.argument,{data:o}=t.state.message;if(Array.isArray(o.items)){let s=["small_cover_v2","large_cover_single_v9","large_cover_v1"];o.items=o.items.filter(a=>a.banner_item||a.ad_info||a.card_goto!=="av"||!s.includes(a.card_type)?!1:(i&&(a.uri=L(a.uri,r)),!0))}return e()},me=(t,e)=>{let{optimizeCdn:i,cdnHost:r}=t.argument,{data:o}=t.state.message;if(Array.isArray(o.items)){let s=["vertical_ad_av","vertical_ad_live","vertical_ad_picture"];o.items=o.items.filter(a=>a.ad_info||!a.card_goto||s.includes(a.card_goto)?!1:(i&&(a.uri=L(a.uri,r)),a.story_cart_icon=void 0,a.free_flow_toast=void 0,a.image_infos=void 0,a.course_info=void 0,a.game_info=void 0,!0),[])}return e()},he=(t,e)=>{let{showCreatorHub:i}=t.argument,{data:r}=t.state.message,{i18n:o}=t.state;return T(r,de(o)),i&&r.sections_v2&&r.sections_v2.splice(1,0,le(o)),r.vip=B(),r.vip_type=2,r.answer=void 0,r.live_tip=void 0,r.vip_section=void 0,r.vip_section_v2=void 0,r.modular_vip_section=void 0,e()},be=(t,e)=>{let{data:i}=t.state.message;return i.vip=B(),e()},ge=(t,e)=>{let{data:i}=t.state.message;if(Array.isArray(i.card_list)){let r=["banner_v2","activity_card_v1"];i.card_list=i.card_list.filter(o=>!r.includes(o.card_type))}return e()},_e=(t,e)=>{let{data:i}=t.state.message;if(i.big_card_info=null,i.show_reserve_status=!1,i.reserve_info&&(i.reserve_info.show_reserve_status=!1),i.shopping_info&&(i.shopping_info.is_show=0),i.activity_banner_info&&H(i.activity_banner_info),i.function_card&&H(i.function_card),i.new_tab_info){let r=i.new_tab_info;if(Array.isArray(r.outer_list)&&(r.outer_list=r.outer_list.filter(o=>o.biz_id!==33)),Array.isArray(r.candidate_list)&&Array.isArray(r.v2_outer_list)){let o=[33,36,162,186];r.candidate_list=r.candidate_list.filter(s=>!o.includes(s.biz_id)),r.v2_outer_list.forEach(s=>{s.indices=s.indices.filter(a=>!o.includes(a))})}}return i.room_info.short_id===255&&(i.room_info.background_render_type=0,i.room_info.app_background="https://i0.hdslb.com/bfs/new_dyn/2dd8a4aa9fde3587b1a716957a07337013999324.png"),e()},ye=(t,e)=>{let{data:i}=t.state.message;return i.play_together_info=void 0,i.play_together_info_v2=void 0,i.function_card&&H(i.function_card),e()};function T(t,e){let i=Object.keys(e);for(let r of Array.isArray(t)?t:[t])for(let o of i)Object.hasOwn(r,o)&&(r[o]=e[o])}function H(t){Object.keys(t).forEach(e=>t[e]=null)}var l=new N({matchPath:ne});l.get("/show/tab/v2",F,ue);l.get(["/splash/list","/splash/show","/splash/event/list2"],pe);l.get("/feed/index",D,fe);l.get("/feed/index/story",D,me);l.get(["/account/mine","/account/mine/ipad"],D,F,he);l.get("/account/myinfo",be);l.get("/index/feed",ge);l.get("/index/getInfoByRoom",_e);l.get("/index/getInfoByUser",ye);var $=new U;$.use(J).use(oe).use(W).use(l.routes()).use(l.notFound());$.run();
+// Built at: 2026/12/25 20:07:29
+var Ce=Object.defineProperty;var P=(t,e,i)=>()=>{if(i)throw i[0];try{return t&&(e=t(t=0)),e}catch(r){throw i=[r],r}};var U=(t,e)=>{for(var i in e)Ce(t,i,{get:e[i],enumerable:!0})};var Z={};U(Z,{default:()=>Ue});var Ue,ee=P(()=>{"use strict";Ue={live:"\u76F4\u64AD",for_you:"\u63A8\u8350",trending:"\u70ED\u95E8",bangumi:"\u756A\u5267",film:"\u5F71\u89C6",messages:"\u6D88\u606F",home:"\u9996\u9875",categories:"\u5206\u533A",following:"\u52A8\u6001",me:"\u6211\u7684",downloads:"\u79BB\u7EBF\u7F13\u5B58",history:"\u5386\u53F2\u8BB0\u5F55",my_favorites:"\u6211\u7684\u6536\u85CF",watch_later:"\u7A0D\u540E\u518D\u770B",creator_hub:"\u521B\u4F5C\u4E2D\u5FC3",data_center:"\u6570\u636E\u4E2D\u5FC3",host_center:"\u4E3B\u64AD\u4E2D\u5FC3",live_data:"\u76F4\u64AD\u6570\u636E",upload:"\u53D1\u5E03",recommended_services:"\u63A8\u8350\u670D\u52A1",customization:"\u4E2A\u6027\u88C5\u626E",mall:"\u4F1A\u5458\u8D2D",my_wallet:"\u6211\u7684\u94B1\u5305",live_studio:"\u6211\u7684\u76F4\u64AD",more_services:"\u66F4\u591A\u670D\u52A1",help_center:"\u8054\u7CFB\u5BA2\u670D",settings:"\u8BBE\u7F6E"}});var te={};U(te,{default:()=>Te});var Te,ie=P(()=>{"use strict";Te={live:"\u76F4\u64AD",for_you:"\u63A8\u85A6",trending:"\u71B1\u9580",bangumi:"\u756A\u5287",film:"\u5F71\u8996",messages:"\u8A0A\u606F",home:"\u9996\u9801",categories:"\u5206\u5340",following:"\u95DC\u6CE8",me:"\u6211\u7684",downloads:"\u96E2\u7DDA\u5FEB\u53D6",history:"\u6B77\u53F2\u8A18\u9304",my_favorites:"\u6211\u7684\u6536\u85CF",watch_later:"\u7A0D\u5F8C\u518D\u770B",creator_hub:"\u5275\u4F5C\u4E2D\u5FC3",data_center:"\u8CC7\u6599\u4E2D\u5FC3",host_center:"\u4E3B\u64AD\u4E2D\u5FC3",live_data:"\u76F4\u64AD\u8CC7\u6599",upload:"\u767C\u4F48",recommended_services:"\u6211\u7684\u670D\u52D9",customization:"\u500B\u6027\u88DD\u626E",mall:"\u6703\u54E1\u8CFC",my_wallet:"\u6211\u7684\u9322\u5305",live_studio:"\u6211\u7684\u76F4\u64AD",more_services:"\u66F4\u591A\u670D\u52D9",help_center:"\u806F\u7D61\u5BA2\u670D",settings:"\u8A2D\u5B9A"}});var re={};U(re,{default:()=>De});var De,oe=P(()=>{"use strict";De={live:"Live",for_you:"For You",trending:"Trending",bangumi:"Anime",film:"Film & TV",messages:"Messages",home:"Home",categories:"Categories",following:"Following",me:"Me",downloads:"Downloads",my_favorites:"My Favorites",history:"History",watch_later:"Watch Later",creator_hub:"Creator Hub",data_center:"Data Center",host_center:"Host Center",live_data:"Live Data",upload:"Upload",recommended_services:"Recommended Services",customization:"Customization",mall:"Mall",my_wallet:"My Wallet",live_studio:"Live Studio",more_services:"More Services",help_center:"Help Center",settings:"Settings"}});var ne={};U(ne,{default:()=>Ne});var Ne,se=P(()=>{"use strict";Ne={live:"\u30E9\u30A4\u30D6",for_you:"\u304A\u3059\u3059\u3081",trending:"\u6025\u4E0A\u6607",bangumi:"\u30A2\u30CB\u30E1",film:"\u6620\u753B\u30FB\u30C9\u30E9\u30DE",messages:"\u30E1\u30C3\u30BB\u30FC\u30B8",home:"\u30DB\u30FC\u30E0",categories:"\u30AB\u30C6\u30B4\u30EA",following:"\u30D5\u30A9\u30ED\u30FC",me:"\u30DE\u30A4\u30DA\u30FC\u30B8",downloads:"\u30AA\u30D5\u30E9\u30A4\u30F3\u4FDD\u5B58",history:"\u5C65\u6B74",my_favorites:"\u304A\u6C17\u306B\u5165\u308A",watch_later:"\u5F8C\u3067\u898B\u308B",creator_hub:"\u30AF\u30EA\u30A8\u30A4\u30BF\u30FC\u30BB\u30F3\u30BF\u30FC",data_center:"\u30C7\u30FC\u30BF\u30BB\u30F3\u30BF\u30FC",host_center:"\u914D\u4FE1\u8005\u30BB\u30F3\u30BF\u30FC",live_data:"\u30E9\u30A4\u30D6\u30C7\u30FC\u30BF",upload:"\u6295\u7A3F",recommended_services:"\u30DE\u30A4\u30B5\u30FC\u30D3\u30B9",customization:"\u30AB\u30B9\u30BF\u30DE\u30A4\u30BA",mall:"\u30E2\u30FC\u30EB",my_wallet:"\u30A6\u30A9\u30EC\u30C3\u30C8",live_studio:"\u914D\u4FE1\u30B9\u30BF\u30B8\u30AA",more_services:"\u305D\u306E\u4ED6\u306E\u30B5\u30FC\u30D3\u30B9",help_center:"\u30D8\u30EB\u30D7\u30BB\u30F3\u30BF\u30FC",settings:"\u8A2D\u5B9A"}});var T=t=>async(e,i)=>{let r=o=>async()=>{let s=o===t.length?i:t[o];if(s)return await s(e,r(o+1))};return r(0)()};function H(t){return t instanceof Uint8Array}function J(t){return typeof t!="object"||t===null?String(t):t instanceof Error?`${t.toString()} ${JSON.stringify({stack:t.stack})}`:Array.isArray(t)?JSON.stringify(t):typeof t.toString=="function"&&t.toString!==Object.prototype.toString?t.toString():JSON.stringify(t)}function W(){let t="";return typeof $environment<"u"&&$environment["device-model"]?t=$environment["device-model"]:typeof $loon<"u"&&(t=$loon),t}var X=(s=>(s[s.DEBUG=1]="DEBUG",s[s.INFO=2]="INFO",s[s.WARN=3]="WARN",s[s.ERROR=4]="ERROR",s[s.OFF=5]="OFF",s))(X||{}),p=class{static level=4;static setLevel(e){this.level=Number(e)||X[e.toUpperCase()]||4}static log(...e){console.log(e.map(i=>J(i)).join(" "))}static debug(...e){this.level>1||this.log("[DEBUG]",...e)}static info(...e){this.level>2||this.log("[INFO]",...e)}static warn(...e){this.level>3||this.log("[WARN]",...e)}static error(...e){this.level>4||this.log("[ERROR]",...e)}};var A=class extends Error{constructor(i,r=`Process exited with code ${i}`){super(r);this.code=i}code;name="Exit";toString(){return`[${this.name}] ${this.message}`}},D=class extends Error{name="Abort"};function K(t=0){throw new A(t)}var I=class{static createInstance(){if(typeof $loon<"u")return new F;if(typeof $task<"u")throw new Error("QuantumultX is not supported");return new N}request;response;state={};argument={};#e;get url(){return this.#e||(this.#e=new URL(this.request.url)),this.#e}get path(){return this.url.pathname}get method(){return this.request.method}constructor(){this.request=this.createRequest(typeof $request<"u"?$request:null),this.response=this.createResponse(typeof $response<"u"?$response:null)}getJSON(e){let i=this.getVal(e);return i?JSON.parse(i):null}setJSON(e,i){this.setVal(e,JSON.stringify(i))}exit(){$done({})}onerror(e){if(e instanceof D){this.state.type="abort";return}if(this.state.type="exit",e instanceof A){e.code!==0&&p.error(e.toString());return}p.error(e,this.toString())}end(){let e=this.state.type;e==="response"?this.done(this.response):e==="fakeResponse"?this.done({response:this.response}):e==="request"?this.done(this.request):e==="abort"?this.abort():this.exit()}toString(){let{method:e,url:i}=this.request,{status:r,body:o}=this.response;return JSON.stringify({method:e,url:i,status:r,body:o})}},N=class extends I{createRequest(e){return Object.create(e,{bodyBytes:{get(){return this.body},set(i){this.body=i}}})}createResponse(e){return Object.create(e,{bodyBytes:{get(){return this.body},set(i){this.body=i}}})}setupArgument(e){if(Object.assign(this.argument,e),typeof $argument=="string")try{Object.assign(this.argument,JSON.parse($argument))}catch(i){p.log(i)}}getVal(e){return $persistentStore.read(e)}setVal(e,i){$persistentStore.write(i,e)}fetch(e){let{method:i,body:r,timeout:o=5,...s}=e;return new Promise((a,y)=>{$httpClient[i.toLowerCase()]({...s,body:r,"binary-mode":H(r),timeout:o},(m,b,v)=>{if(m)return y(m);a(this.createResponse({...b,body:v}))})})}notify(e="",i="",r="",o={}){let{openUrl:s,clipboard:a,mediaUrl:y,dismiss:m,sound:b=!0}=o,v={url:s,text:a,"media-url":y,"auto-dismiss":m,sound:b};s?v.action="open-url":a&&(v.action="clipboard"),$notification.post(e,i,r,v)}done(e){$done({...e})}abort(){$done({abort:!0})}},F=class extends N{createResponse(e){return Object.create(e,{bodyBytes:{get(){return this.body},set(i){this.body=i}},trailers:{get(){return this.h2_trailers},set(i){this.h2_trailers=i}}})}setupArgument(e){super.setupArgument(e),typeof $argument=="object"&&Object.assign(this.argument,$argument)}fetch(e){return e.timeout=(e.timeout??5)*1e3,e.alpn="h2",e.policy&&(e.node=e.policy),super.fetch(e)}notify(e="",i="",r="",o={}){let{openUrl:s,mediaUrl:a,clipboard:y,delay:m}=o,b={openUrl:s,mediaUrl:a,clipboard:y};$notification.post(e,i,r,b,m)}abort(){$done()}};var k=class{middleware=[];use(e){return this.middleware.push(e),this}run(){let e=I.createInstance();T(this.middleware)(e).catch(i=>e.onerror(i)).finally(()=>e.end())}};var G=(t,e)=>e().then(()=>{t.state.type="response"});var Q=async(t,e)=>{t.state.message=JSON.parse(t.response.body),await e(),t.response.body=JSON.stringify(t.state.message)};var Y=(t,e)=>(i,r)=>(i.setupArgument(t),e?.switchKeys&&e.switchKeys.forEach(o=>{i.argument[o]=!!(i.argument[o]&&i.argument[o]!=="#")}),p.setLevel(String(i.argument.logLevel)),p.debug("[Argument]",i.argument),r());function ae(t){let e={"zh-Hans_CN":()=>Promise.resolve().then(()=>(ee(),Z)),"zh-Hant_HK":()=>Promise.resolve().then(()=>(ie(),te)),en:()=>Promise.resolve().then(()=>(oe(),re)),ja:()=>Promise.resolve().then(()=>(se(),ne))};return(e[t]||e["zh-Hans_CN"])().then(i=>i.default)}var E=Y({showCreatorHub:!1,optimizeCdn:!1,cdnHost:""},{switchKeys:["optimizeCdn"]}),z=async(t,e)=>{let i=t.url.searchParams.get("s_locale")||"";return t.state.i18n=await ae(i),e()},ce=(t,e)=>(t.response.headers["bili-status-code"]!=="0"&&K(),e());var O=class{path;methods;stack;constructor(e,i,r){this.path=e,this.methods=i,this.stack=r}};var ke=(t,e)=>e.path===t.path;var de=(t,e)=>e.path.endsWith(t.path),L=class{stack=[];matchPath;constructor(e={}){this.matchPath=e.matchPath||ke}use(...e){return this.register("",[],e)}get(e,...i){return this.register(e,["GET"],i)}post(e,...i){return this.register(e,["POST"],i)}routes(){return(e,i)=>{let r=this.match(e);if(!r.route)return i();e.state.route=!0;let o=r.pathAndMethod.flatMap(s=>s.stack);return T(o)(e,i)}}notFound(){return(e,i)=>i().then(()=>{if(!e.state.route)throw new Error("Unexpected request")})}match(e){let i={path:[],pathAndMethod:[],route:!1};for(let r of this.stack)(r.path===""||this.matchPath(r,e))&&(i.path.push(r),(r.methods.length===0||r.methods.includes(e.method))&&(i.pathAndMethod.push(r),r.methods.length>0&&(i.route=!0)));return i}register(e,i,r){if(Array.isArray(e))for(let o of e)this.stack.push(new O(o,i,r));else this.stack.push(new O(e,i,r));return this}};var le;function $(t,e){return le??=Ee(),le.optimizeMediaUri(t,e||"upos-sz-mirrorcos.bilivideo.com")}function Ee(){let t=["upos-sz-mirrorcos.bilivideo.com","upos-sz-mirrorcosb.bilivideo.com","upos-sz-mirrorcoso1.bilivideo.com","upos-sz-mirrorali.bilivideo.com","upos-sz-mirroralib.bilivideo.com","upos-sz-mirroralio1.bilivideo.com"],e=["upos-sz-mirror14b.bilivideo.com"],i=[".mountaintoys.cn"],r=["mcdn","302ppio","bcache"],o=/^https?:\/\/(?:upos-\w+-(?!302)[^/]+|(?:upos|proxy)-tf-[^/]+)\.(?:bilivideo|akamaized)\.(?:com|net)\/upgcxcode/,s=/^https?:\/\/(?:(?:\d{1,3}\.){3}\d{1,3}|[^/]+\.mcdn\.bilivideo\.(?:cn|com|net))(?::\d{1,5})?\/v\d\/resource/,a=/^upos-\w+-mirror(?!cos|ali)/,y={MIRROR:1,PCDN:2,OS:3,MCDN:4,MCDN_IMMUTABLE:5,UNKNOWN:6};function m(n){let c=n.hostname,l=n.pathname,h=n.href;if(l.startsWith("/upgcxcode/")){let f=n.searchParams.get("os")||"";return e.includes(c)||r.includes(f)?"PCDN":o.test(h)?c.includes("mirror")?"MIRROR":"OS":"PCDN"}return s.test(h)?"MCDN":i.some(f=>c.endsWith(f))&&l.startsWith("/v1/resource/")?"MCDN_IMMUTABLE":(p.info(`[Bilibili] Unknown CDN type, url: ${n}`),"UNKNOWN")}function b(n,c){return n.protocol="http:",n.port="",n.host=c,n.href}function v(n){let c=new URL("http://proxy-tf-all-ws.bilivideo.com/");return c.searchParams.set("url",n.href),c.href}function Me(n,c,l){return c==="PCDN"||c==="MIRROR"&&a.test(n.hostname)?b(n,l):c==="MCDN"?v(n):n.href}function x(n,c){let l="base_url"in n,h=l?[n.base_url,...n.backup_url]:[n.baseUrl,...n.backupUrl],f=[c],w,R,C=h.map(M=>{let g=new URL(M),_=m(g);return(_==="MIRROR"||_==="PCDN")&&(f.push(g.hostname),R=g),{url:Me(g,_,c),type:_,priority:y[_]}}).sort((M,g)=>M.priority-g.priority),[u,...S]=C.map(({url:M,type:g})=>{if(g==="MCDN_IMMUTABLE"){w??=t.filter(Oe=>!f.includes(Oe));let _=w.pop();if(R&&_)return b(R,_)}return M});l?(n.base_url=u,n.backup_url=S):(n.baseUrl=u,n.backupUrl=S)}function Ae(n){let c=n.searchParams.get("player_preload");if(!c)return null;try{return JSON.parse(c)}catch{return null}}function Ie(n,c){if(!n?.startsWith("bilibili:"))return n;let l=new URL(n),h=Ae(l);if(!h?.dash)return n;let{video:f,audio:w,dolby:R,solution:C}=h.dash;return Array.isArray(f)&&f.forEach(u=>x(u,c)),Array.isArray(w)&&w.forEach(u=>x(u,c)),Array.isArray(R?.audio)&&R.audio.forEach(u=>x(u,c)),C&&Object.values(C).forEach(u=>{Array.isArray(u?.video)&&u.video.forEach(S=>x(S,c))}),l.searchParams.set("player_preload",JSON.stringify(h)),l.href}return{optimizeMediaUri:Ie,optimizeMediaResource:x}}var ue=t=>({tab:[{pos:1,id:731,name:t.live,tab_id:"\u76F4\u64ADtab",uri:"bilibili://live/home"},{pos:2,id:477,name:t.for_you,tab_id:"\u63A8\u8350tab",uri:"bilibili://pegasus/promo",default_selected:1},{pos:3,id:478,name:t.trending,tab_id:"\u70ED\u95E8tab",uri:"bilibili://pegasus/hottopic"},{pos:4,id:3502,name:t.bangumi,tab_id:"bangumi",uri:"bilibili://pgc/bangumi_v2"},{pos:5,id:3503,name:t.film,tab_id:"film",uri:"bilibili://pgc/cinema_v2"}],top:[{pos:1,id:176,name:t.messages,tab_id:"\u6D88\u606FTop",uri:"bilibili://link/im_home",icon:"http://i0.hdslb.com/bfs/archive/d43047538e72c9ed8fd8e4e34415fbe3a4f632cb.png"}],bottom:[{pos:1,id:177,name:t.home,tab_id:"home",uri:"bilibili://main/home/",icon:"http://i0.hdslb.com/bfs/archive/63d7ee88d471786c1af45af86e8cb7f607edf91b.png",icon_selected:"http://i0.hdslb.com/bfs/archive/e5106aa688dc729e7f0eafcbb80317feb54a43bd.png"},{pos:2,id:179,name:t.following,tab_id:"dynamic",uri:"bilibili://following/home/",icon:"http://i0.hdslb.com/bfs/archive/86dfbe5fa32f11a8588b9ae0fccb77d3c27cedf6.png",icon_selected:"http://i0.hdslb.com/bfs/archive/25b658e1f6b6da57eecba328556101dbdcb4b53f.png"},{pos:5,id:181,name:t.me,tab_id:"\u6211\u7684Bottom",uri:"bilibili://user_center/",icon:"http://i0.hdslb.com/bfs/archive/4b0b2c49ffeb4f0c2e6a4cceebeef0aab1c53fe1.png",icon_selected:"http://i0.hdslb.com/bfs/archive/a54a8009116cb896e64ef14dcf50e5cade401e00.png"}]}),pe=t=>({tab:[{pos:1,id:4175,name:t.live,tab_id:"\u76F4\u64ADtab",uri:"bilibili://live/home"},{pos:2,id:4176,name:t.for_you,tab_id:"\u63A8\u8350tab",uri:"bilibili://pegasus/promo",default_selected:1},{pos:3,id:4177,name:t.trending,tab_id:"hottopic",uri:"bilibili://pegasus/hottopic"},{pos:4,id:4178,name:t.bangumi,tab_id:"bangumi",uri:"bilibili://pgc/home"},{pos:5,id:4179,name:t.film,tab_id:"bilibili://pgc/cinema-tab",uri:"bilibili://pgc/cinema"}],bottom:[{pos:1,id:4180,name:t.home,tab_id:"home",uri:"bilibili://main/home/",icon:"http://i0.hdslb.com/bfs/archive/1ab5459ccb18c7a996315327257375be3da19886.png",icon_selected:"http://i0.hdslb.com/bfs/archive/d6a45f06684562dd9cb6914007658c0cdb17bbff.png"},{pos:2,id:4181,name:t.categories,tab_id:"region",uri:"bilibili://pegasus/channel/",icon:"http://i0.hdslb.com/bfs/archive/b4f621f268c1f9eda501805135f132aa9498b0ba.png",icon_selected:"http://i0.hdslb.com/bfs/archive/94539249e59621214f7dc1226cf38a2b8fe4c64f.png"},{pos:3,id:4182,name:t.following,tab_id:"dynamic",uri:"bilibili://following/home/",icon:"http://i0.hdslb.com/bfs/archive/0f15d5f5be25af29eec6f002561d5000a77cc914.png",icon_selected:"http://i0.hdslb.com/bfs/archive/1d37925562cd3e7d2e5f0868f966b5b9a8b86cde.png"},{pos:4,id:4183,name:t.me,tab_id:"\u6211\u7684Bottom",uri:"bilibili://ipad_user_center/",icon:"http://i0.hdslb.com/bfs/archive/4b0b2c49ffeb4f0c2e6a4cceebeef0aab1c53fe1.png",icon_selected:"http://i0.hdslb.com/bfs/archive/a54a8009116cb896e64ef14dcf50e5cade401e00.png"}]}),fe=t=>({sections_v2:[{items:[{id:396,title:t.downloads,uri:"bilibili://user_center/download",icon:"http://i0.hdslb.com/bfs/archive/5fc84565ab73e716d20cd2f65e0e1de9495d56f8.png",common_op_item:{}},{id:397,title:t.history,uri:"bilibili://user_center/history",icon:"http://i0.hdslb.com/bfs/archive/8385323c6acde52e9cd52514ae13c8b9481c1a16.png",common_op_item:{}},{id:3072,title:t.my_favorites,uri:"bilibili://user_center/favourite?version=2",icon:"http://i0.hdslb.com/bfs/archive/d79b19d983067a1b91614e830a7100c05204a821.png",common_op_item:{}},{id:2830,title:t.watch_later,uri:"bilibili://user_center/watch_later_v2",icon:"http://i0.hdslb.com/bfs/archive/63bb768caa02a68cb566a838f6f2415f0d1d02d6.png",need_login:1,common_op_item:{}}],style:1,button:{}},{title:t.recommended_services,items:[{id:402,title:t.customization,uri:"https://www.bilibili.com/h5/mall/home?navhide=1&f_source=shop&from=myservice",icon:"http://i0.hdslb.com/bfs/archive/0bcad10661b50f583969b5a188c12e5f0731628c.png",common_op_item:{}},{id:622,title:t.mall,uri:"bilibili://mall/home",icon:"http://i0.hdslb.com/bfs/archive/19c794f01def1a267b894be84427d6a8f67081a9.png",common_op_item:{}},{id:404,title:t.my_wallet,uri:"bilibili://bilipay/mine_wallet",icon:"http://i0.hdslb.com/bfs/archive/f416634e361824e74a855332b6ff14e2e7c2e082.png",common_op_item:{}},{id:406,title:t.live_studio,uri:"bilibili://user_center/live_center",icon:"http://i0.hdslb.com/bfs/archive/1db5791746a0112890b77a0236baf263d71ecb27.png",common_op_item:{}}],style:1,button:{}},{title:t.more_services,items:[{id:407,title:t.help_center,uri:"bilibili://user_center/feedback",icon:"http://i0.hdslb.com/bfs/archive/7ca840cf1d887a45ee1ef441ab57845bf26ef5fa.png",common_op_item:{}},{id:410,title:t.settings,uri:"bilibili://user_center/setting",icon:"http://i0.hdslb.com/bfs/archive/e932404f2ee62e075a772920019e9fbdb4b5656a.png",common_op_item:{}}],style:2,button:{}}],ipad_sections:[{id:747,title:"\u79BB\u7EBF\u7F13\u5B58",uri:"bilibili://user_center/download",icon:"http://i0.hdslb.com/bfs/feed-admin/9bd72251f7366c491cfe78818d453455473a9678.png",mng_resource:{icon_id:0,icon:""}},{id:748,title:"\u5386\u53F2\u8BB0\u5F55",uri:"bilibili://user_center/history",icon:"http://i0.hdslb.com/bfs/feed-admin/83862e10685f34e16a10cfe1f89dbd7b2884d272.png",mng_resource:{icon_id:0,icon:""}},{id:749,title:"\u6211\u7684\u6536\u85CF",uri:"bilibili://user_center/favourite",icon:"http://i0.hdslb.com/bfs/feed-admin/6ae7eff6af627590fc4ed80c905e9e0a6f0e8188.png",mng_resource:{icon_id:0,icon:""}},{id:750,title:"\u7A0D\u540E\u518D\u770B",uri:"bilibili://user_center/watch_later",icon:"http://i0.hdslb.com/bfs/feed-admin/928ba9f559b02129e51993efc8afe95014edec94.png",mng_resource:{icon_id:0,icon:""}}],ipad_upper_sections:[{id:752,title:"\u521B\u4F5C\u9996\u9875",uri:"/uper/homevc",icon:"http://i0.hdslb.com/bfs/feed-admin/d20dfed3b403c895506b1c92ecd5874abb700c01.png",mng_resource:{icon_id:0,icon:""}}],ipad_recommend_sections:[{id:755,title:"\u6211\u7684\u5173\u6CE8",uri:"bilibili://user_center/myfollows",icon:"http://i0.hdslb.com/bfs/feed-admin/fdd7f676030c6996d36763a078442a210fc5a8c0.png",mng_resource:{icon_id:0,icon:""}},{id:756,title:"\u6211\u7684\u6D88\u606F",uri:"bilibili://link/im_home",icon:"http://i0.hdslb.com/bfs/feed-admin/e1471740130a08a48b02a4ab29ed9d5f2281e3bf.png",mng_resource:{icon_id:0,icon:""}}],ipad_more_sections:[{id:763,title:"\u6211\u7684\u5BA2\u670D",uri:"bilibili://user_center/feedback",icon:"http://i0.hdslb.com/bfs/feed-admin/7801a6180fb67cf5f8ee05a66a4668e49fb38788.png",mng_resource:{icon_id:0,icon:""}},{id:764,title:"\u8BBE\u7F6E",uri:"bilibili://user_center/setting",icon:"http://i0.hdslb.com/bfs/feed-admin/34e8faea00b3dd78977266b58d77398b0ac9410b.png",mng_resource:{icon_id:0,icon:""}}]}),me=t=>({title:t.creator_hub,items:[{id:171,title:t.creator_hub,uri:"bilibili://uper/homevc",icon:"http://i0.hdslb.com/bfs/archive/d3aad2d07538d2d43805f1fa14a412d7a45cc861.png",need_login:1,global_red_dot:0,display:1,is_up_anchor:!0},{id:533,title:t.data_center,uri:"https://member.bilibili.com/york/data-center?navhide=1&from=profile",icon:"http://i0.hdslb.com/bfs/feed-admin/367204ba56004b1a78211ba27eefbf5b4cc53a35.png",need_login:1,global_red_dot:0,display:1},{id:707,title:t.host_center,uri:"https://live.bilibili.com/p/html/live-app-anchor-center/index.html?is_live_webview=1#/",icon:"http://i0.hdslb.com/bfs/feed-admin/48e17ccd0ce0cfc9c7826422d5e47ce98f064c2a.png",need_login:1,display:1},{id:2647,title:t.live_data,uri:"https://live.bilibili.com/p/html/live-app-data/index.html?source_tag=0&foreground=pink&is_live_webview=1&hybrid_set_header=2#/",icon:"https://i0.hdslb.com/bfs/legacy/0566b128c51d85b7ec545f318e1fd437d172dfea.png",display:1}],style:1,button:{text:t.upload,url:"bilibili://uper/user_center/archive_selection",icon:"http://i0.hdslb.com/bfs/archive/205f47675eaaca7912111e0e9b1ac94cb985901f.png",style:1},type:1,up_title:t.creator_hub});function j(){let t=Le();return{status:1,type:2,vip_pay_type:0,due_date:90052704e5,tv_vip_status:1,tv_vip_pay_type:0,tv_due_date:90052704e5,role:15,theme_type:0,nickname_color:"#FB7299",avatar_subscript:1,avatar_subscript_url:"",avatar_icon:{icon_resource:{}},label:{path:"",text:"\u767E\u5E74\u5927\u4F1A\u5458",label_theme:"hundred_annual_vip",text_color:"#FFFFFF",bg_style:1,bg_color:"#FB7299",border_color:"",use_img_label:!0,image:t,img_label_uri_hans:"",img_label_uri_hant:"",img_label_uri_hans_static:t,img_label_uri_hant_static:t}}}function Le(){let t=new Date,e=t.getMonth()+1,i=t.getDate();return`${e}/${i}`==="6/1"?"https://i0.hdslb.com/bfs/bangumi/kt/d2d09af98bd5aaead93493df9a20a73b474672f7.png":"https://i0.hdslb.com/bfs/vip/52f60c8bdae8d4440edbb96dad72916022adf126.png"}var be=(t,e)=>{let{data:i}=t.state.message,r=W().startsWith("iPad");return B(i,r?pe(t.state.i18n):ue(t.state.i18n)),e()},he=(t,e)=>{let{data:i}=t.state.message;return B(i,{account:void 0,event_list:void 0,preload:void 0,show:void 0,max_time:0,min_interval:31536e3,pull_interval:31536e3}),Array.isArray(i.list)&&B(i.list,{duration:0,begin_time:2524579200,end_time:2524665599,enable_pre_download:!1}),e()},ge=(t,e)=>{let{optimizeCdn:i,cdnHost:r}=t.argument,{data:o}=t.state.message;if(Array.isArray(o.items)){let s=["small_cover_v2","large_cover_single_v9","large_cover_v1"];o.items=o.items.filter(a=>a.banner_item||a.ad_info||a.card_goto!=="av"||!s.includes(a.card_type)?!1:(i&&(a.uri=$(a.uri,r)),!0))}return e()},_e=(t,e)=>{let{optimizeCdn:i,cdnHost:r}=t.argument,{data:o}=t.state.message;if(Array.isArray(o.items)){let s=["vertical_ad_av","vertical_ad_live","vertical_ad_picture"];o.items=o.items.filter(a=>a.ad_info||!a.card_goto||s.includes(a.card_goto)?!1:(i&&(a.uri=$(a.uri,r)),a.story_cart_icon=void 0,a.free_flow_toast=void 0,a.image_infos=void 0,a.course_info=void 0,a.game_info=void 0,!0),[])}return e()},ye=(t,e)=>{let{showCreatorHub:i}=t.argument,{data:r}=t.state.message,{i18n:o}=t.state;return B(r,fe(o)),i&&r.sections_v2&&r.sections_v2.splice(1,0,me(o)),r.vip=j(),r.vip_type=2,r.answer=void 0,r.live_tip=void 0,r.vip_section=void 0,r.vip_section_v2=void 0,r.modular_vip_section=void 0,e()},ve=(t,e)=>{let{data:i}=t.state.message;return i.vip=j(),e()},Re=(t,e)=>{let{data:i}=t.state.message;if(Array.isArray(i.card_list)){let r=["banner_v2","activity_card_v1"];i.card_list=i.card_list.filter(o=>!r.includes(o.card_type))}return e()},xe=(t,e)=>{let{data:i}=t.state.message;if(i.big_card_info=null,i.show_reserve_status=!1,i.reserve_info&&(i.reserve_info.show_reserve_status=!1),i.shopping_info&&(i.shopping_info.is_show=0),i.activity_banner_info&&q(i.activity_banner_info),i.function_card&&q(i.function_card),i.new_tab_info){let r=i.new_tab_info;if(Array.isArray(r.outer_list)&&(r.outer_list=r.outer_list.filter(o=>o.biz_id!==33)),Array.isArray(r.candidate_list)&&Array.isArray(r.v2_outer_list)){let o=[33,36,162,186];r.candidate_list=r.candidate_list.filter(s=>!o.includes(s.biz_id)),r.v2_outer_list.forEach(s=>{s.indices=s.indices.filter(a=>!o.includes(a))})}}return i.room_info.short_id===255&&(i.room_info.background_render_type=0,i.room_info.app_background="https://i0.hdslb.com/bfs/new_dyn/2dd8a4aa9fde3587b1a716957a07337013999324.png"),e()},we=(t,e)=>{let{data:i}=t.state.message;return i.play_together_info=void 0,i.play_together_info_v2=void 0,i.function_card&&q(i.function_card),e()};function B(t,e){let i=Object.keys(e);for(let r of Array.isArray(t)?t:[t])for(let o of i)Object.hasOwn(r,o)&&(r[o]=e[o])}function q(t){Object.keys(t).forEach(e=>t[e]=null)}var d=new L({matchPath:de});d.get("/show/tab/v2",z,be);d.get(["/splash/list","/splash/show","/splash/event/list2"],he);d.get("/feed/index",E,ge);d.get("/feed/index/story",E,_e);d.get(["/account/mine","/account/mine/ipad"],E,z,ye);d.get("/account/myinfo",ve);d.get("/index/feed",Re);d.get("/index/getInfoByRoom",xe);d.get("/index/getInfoByUser",we);var V=new k;V.use(G).use(ce).use(Q).use(d.routes()).use(d.notFound());V.run();

```
</details>
- 处理 res/parsed/kokoryh/js/sparkle.bilibili.json.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,6 +1,6 @@
-// Built at: 2026/12/19 19:38:46
-var we = Object.defineProperty;
-var O = (t, e, i) => () => {
+// Built at: 2026/12/25 20:07:29
+var Ce = Object.defineProperty;
+var P = (t, e, i) => () => {
   if (i) throw i[0];
   try {
     return t && (e = t(t = 0)), e
@@ -8,19 +8,19 @@
     throw i = [r], r
   }
 };
-var I = (t, e) => {
-  for (var i in e) we(t, i, {
+var U = (t, e) => {
+  for (var i in e) Ce(t, i, {
     get: e[i],
     enumerable: !0
   })
 };
-var K = {};
-I(K, {
-  default: () => Oe
+var Z = {};
+U(Z, {
+  default: () => Ue
 });
-var Oe, G = O(() => {
+var Ue, ee = P(() => {
   "use strict";
-  Oe = {
+  Ue = {
     live: "\u76F4\u64AD",
     for_you: "\u63A8\u8350",
     trending: "\u70ED\u95E8",
@@ -50,13 +50,13 @@
     settings: "\u8BBE\u7F6E"
   }
 });
-var Q = {};
-I(Q, {
-  default: () => Ie
+var te = {};
+U(te, {
+  default: () => Te
 });
-var Ie, Y = O(() => {
+var Te, ie = P(() => {
   "use strict";
-  Ie = {
+  Te = {
     live: "\u76F4\u64AD",
     for_you: "\u63A8\u85A6",
     trending: "\u71B1\u9580",
@@ -86,13 +86,13 @@
     settings: "\u8A2D\u5B9A"
   }
 });
-var Z = {};
-I(Z, {
-  default: () => Se
+var re = {};
+U(re, {
+  default: () => De
 });
-var Se, ee = O(() => {
+var De, oe = P(() => {
   "use strict";
-  Se = {
+  De = {
     live: "Live",
     for_you: "For You",
     trending: "Trending",
@@ -122,13 +122,13 @@
     settings: "Settings"
   }
 });
-var te = {};
-I(te, {
-  default: () => Ce
+var ne = {};
+U(ne, {
+  default: () => Ne
 });
-var Ce, ie = O(() => {
+var Ne, se = P(() => {
   "use strict";
-  Ce = {
+  Ne = {
     live: "\u30E9\u30A4\u30D6",
     for_you: "\u304A\u3059\u3059\u3081",
     trending: "\u6025\u4E0A\u6607",
@@ -158,7 +158,7 @@
     settings: "\u8A2D\u5B9A"
   }
 });
-var S = t => async (e, i) => {
+var T = t => async (e, i) => {
   let r = o => async () => {
     let s = o === t.length ? i : t[o];
     if (s) return await s(e, r(o + 1))
@@ -166,31 +166,31 @@
   return r(0)()
 };
 
-function k(t) {
+function H(t) {
   return t instanceof Uint8Array
 }
 
-function z(t) {
+function J(t) {
   return typeof t != "object" || t === null ? String(t) : t instanceof Error ?
     `${t.toString()} ${JSON.stringify({stack:t.stack})}` : Array.isArray(t) ?
     JSON.stringify(t) : typeof t.toString == "function" && t.toString !== Object
     .prototype.toString ? t.toString() : JSON.stringify(t)
 }
 
-function j() {
+function W() {
   let t = "";
   return typeof $environment < "u" && $environment["device-model"] ? t =
     $environment["device-model"] : typeof $loon < "u" && (t = $loon), t
 }
-var q = (s => (s[s.DEBUG = 1] = "DEBUG", s[s.INFO = 2] = "INFO", s[s.WARN = 3] =
-    "WARN", s[s.ERROR = 4] = "ERROR", s[s.OFF = 5] = "OFF", s))(q || {}),
-  d = class {
+var X = (s => (s[s.DEBUG = 1] = "DEBUG", s[s.INFO = 2] = "INFO", s[s.WARN = 3] =
+    "WARN", s[s.ERROR = 4] = "ERROR", s[s.OFF = 5] = "OFF", s))(X || {}),
+  p = class {
     static level = 4;
     static setLevel(e) {
-      this.level = Number(e) || q[e.toUpperCase()] || 4
+      this.level = Number(e) || X[e.toUpperCase()] || 4
     }
     static log(...e) {
-      console.log(e.map(i => z(i)).join(" "))
+      console.log(e.map(i => J(i)).join(" "))
     }
     static debug(...e) {
       this.level > 1 || this.log("[DEBUG]", ...e)
@@ -205,7 +205,7 @@
       this.level > 4 || this.log("[ERROR]", ...e)
     }
   };
-var w = class extends Error {
+var A = class extends Error {
     constructor(i, r = `Process exited with code ${i}`) {
       super(r);
       this.code = i
@@ -216,18 +216,18 @@
       return `[${this.name}] ${this.message}`
     }
   },
-  C = class extends Error {
+  D = class extends Error {
     name = "Abort"
   };
 
-function V(t = 0) {
-  throw new w(t)
+function K(t = 0) {
+  throw new A(t)
 }
-var A = class {
+var I = class {
     static createInstance() {
-      if (typeof $loon < "u") return new E;
+      if (typeof $loon < "u") return new F;
       if (typeof $task < "u") throw new Error("QuantumultX is not supported");
-      return new P
+      return new N
     }
     request;
     response;
@@ -259,15 +259,15 @@
       $done({})
     }
     onerror(e) {
-      if (e instanceof C) {
+      if (e instanceof D) {
         this.state.type = "abort";
         return
       }
-      if (this.state.type = "exit", e instanceof w) {
-        e.code !== 0 && d.error(e.toString());
+      if (this.state.type = "exit", e instanceof A) {
+        e.code !== 0 && p.error(e.toString());
         return
       }
-      d.error(e, this.toString())
+      p.error(e, this.toString())
     }
     end() {
       let e = this.state.type;
@@ -293,7 +293,7 @@
       })
     }
   },
-  P = class extends A {
+  N = class extends I {
     createRequest(e) {
       return Object.create(e, {
         bodyBytes: {
@@ -322,7 +322,7 @@
       if (Object.assign(this.argument, e), typeof $argument == "string") try {
         Object.assign(this.argument, JSON.parse($argument))
       } catch (i) {
-        d.log(i)
+        p.log(i)
       }
     }
     getVal(e) {
@@ -338,17 +338,17 @@
         timeout: o = 5,
         ...s
       } = e;
-      return new Promise((a, g) => {
+      return new Promise((a, y) => {
         $httpClient[i.toLowerCase()]({
           ...s,
           body: r,
-          "binary-mode": k(r),
+          "binary-mode": H(r),
           timeout: o
-        }, (m, _, y) => {
-          if (m) return g(m);
+        }, (m, b, v) => {
+          if (m) return y(m);
           a(this.createResponse({
-            ..._,
-            body: y
+            ...b,
+            body: v
           }))
         })
       })
@@ -357,18 +357,18 @@
       let {
         openUrl: s,
         clipboard: a,
-        mediaUrl: g,
+        mediaUrl: y,
         dismiss: m,
-        sound: _ = !0
-      } = o, y = {
+        sound: b = !0
+      } = o, v = {
         url: s,
         text: a,
-        "media-url": g,
+        "media-url": y,
         "auto-dismiss": m,
-        sound: _
+        sound: b
       };
-      s ? y.action = "open-url" : a && (y.action = "clipboard"), $notification
-        .post(e, i, r, y)
+      s ? v.action = "open-url" : a && (v.action = "clipboard"), $notification
+        .post(e, i, r, v)
     }
     done(e) {
       $done({
@@ -381,7 +381,7 @@
       })
     }
   },
-  E = class extends P {
+  F = class extends N {
     createResponse(e) {
       return Object.create(e, {
         bodyBytes: {
@@ -414,64 +414,64 @@
       let {
         openUrl: s,
         mediaUrl: a,
-        clipboard: g,
+        clipboard: y,
         delay: m
-      } = o, _ = {
+      } = o, b = {
         openUrl: s,
         mediaUrl: a,
-        clipboard: g
+        clipboard: y
       };
-      $notification.post(e, i, r, _, m)
+      $notification.post(e, i, r, b, m)
     }
     abort() {
       $done()
     }
   };
-var U = class {
+var k = class {
   middleware = [];
   use(e) {
     return this.middleware.push(e), this
   }
   run() {
-    let e = A.createInstance();
-    S(this.middleware)(e).catch(i => e.onerror(i)).finally(() => e.end())
+    let e = I.createInstance();
+    T(this.middleware)(e).catch(i => e.onerror(i)).finally(() => e.end())
   }
 };
-var J = (t, e) => e().then(() => {
+var G = (t, e) => e().then(() => {
   t.state.type = "response"
 });
-var W = async (t, e) => {
+var Q = async (t, e) => {
   t.state.message = JSON.parse(t.response.body), await e(), t.response
     .body = JSON.stringify(t.state.message)
 };
-var X = (t, e) => (i, r) => (i.setupArgument(t), e?.switchKeys && e.switchKeys
+var Y = (t, e) => (i, r) => (i.setupArgument(t), e?.switchKeys && e.switchKeys
   .forEach(o => {
     i.argument[o] = !!(i.argument[o] && i.argument[o] !== "#")
-  }), d.setLevel(String(i.argument.logLevel)), d.debug("[Argument]", i
+  }), p.setLevel(String(i.argument.logLevel)), p.debug("[Argument]", i
     .argument), r());
 
-function re(t) {
+function ae(t) {
   let e = {
-    "zh-Hans_CN": () => Promise.resolve().then(() => (G(), K)),
-    "zh-Hant_HK": () => Promise.resolve().then(() => (Y(), Q)),
-    en: () => Promise.resolve().then(() => (ee(), Z)),
-    ja: () => Promise.resolve().then(() => (ie(), te))
+    "zh-Hans_CN": () => Promise.resolve().then(() => (ee(), Z)),
+    "zh-Hant_HK": () => Promise.resolve().then(() => (ie(), te)),
+    en: () => Promise.resolve().then(() => (oe(), re)),
+    ja: () => Promise.resolve().then(() => (se(), ne))
   };
   return (e[t] || e["zh-Hans_CN"])().then(i => i.default)
 }
-var D = X({
+var E = Y({
     showCreatorHub: !1,
     optimizeCdn: !1,
     cdnHost: ""
   }, {
     switchKeys: ["optimizeCdn"]
   }),
-  F = async (t, e) => {
+  z = async (t, e) => {
     let i = t.url.searchParams.get("s_locale") || "";
-    return t.state.i18n = await re(i), e()
-  }, oe = (t, e) => (t.response.headers["bili-status-code"] !== "0" && V(),
+    return t.state.i18n = await ae(i), e()
+  }, ce = (t, e) => (t.response.headers["bili-status-code"] !== "0" && K(),
   e());
-var M = class {
+var O = class {
   path;
   methods;
   stack;
@@ -479,13 +479,13 @@
     this.path = e, this.methods = i, this.stack = r
   }
 };
-var Pe = (t, e) => e.path === t.path;
-var ne = (t, e) => e.path.endsWith(t.path),
-  N = class {
+var ke = (t, e) => e.path === t.path;
+var de = (t, e) => e.path.endsWith(t.path),
+  L = class {
     stack = [];
     matchPath;
     constructor(e = {}) {
-      this.matchPath = e.matchPath || Pe
+      this.matchPath = e.matchPath || ke
     }
     use(...e) {
       return this.register("", [], e)
@@ -502,7 +502,7 @@
         if (!r.route) return i();
         e.state.route = !0;
         let o = r.pathAndMethod.flatMap(s => s.stack);
-        return S(o)(e, i)
+        return T(o)(e, i)
       }
     }
     notFound() {
@@ -524,81 +524,98 @@
     }
     register(e, i, r) {
       if (Array.isArray(e))
-        for (let o of e) this.stack.push(new M(o, i, r));
-      else this.stack.push(new M(e, i, r));
+        for (let o of e) this.stack.push(new O(o, i, r));
+      else this.stack.push(new O(e, i, r));
       return this
     }
   };
-var se;
+var le;
 
-function L(t, e) {
-  return se ??= Ue(), se.optimizeMediaUri(t, e ||
+function $(t, e) {
+  return le ??= Ee(), le.optimizeMediaUri(t, e ||
     "upos-sz-mirrorcos.bilivideo.com")
 }
 
-function Ue() {
-  let t = ["upos-sz-mirror14b.bilivideo.com"],
-    e = [".mountaintoys.cn"],
-    i = ["mcdn", "302ppio", "bcache"],
-    r =
-    /^https?:\/\/(?:upos-\w+-(?!302)[^/]+|(?:upos|proxy)-tf-[^/]+)\.(?:bilivideo|akamaized)\.(?:com|net)\/upgcxcode/,
+function Ee() {
+  let t = ["upos-sz-mirrorcos.bilivideo.com",
+      "upos-sz-mirrorcosb.bilivideo.com", "upos-sz-mirrorcoso1.bilivideo.com",
+      "upos-sz-mirrorali.bilivideo.com", "upos-sz-mirroralib.bilivideo.com",
+      "upos-sz-mirroralio1.bilivideo.com"
+    ],
+    e = ["upos-sz-mirror14b.bilivideo.com"],
+    i = [".mountaintoys.cn"],
+    r = ["mcdn", "302ppio", "bcache"],
     o =
+    /^https?:\/\/(?:upos-\w+-(?!302)[^/]+|(?:upos|proxy)-tf-[^/]+)\.(?:bilivideo|akamaized)\.(?:com|net)\/upgcxcode/,
+    s =
     /^https?:\/\/(?:(?:\d{1,3}\.){3}\d{1,3}|[^/]+\.mcdn\.bilivideo\.(?:cn|com|net))(?::\d{1,5})?\/v\d\/resource/,
-    s = /^upos-\w+-mirror(?!cos|ali)/,
-    a = {
+    a = /^upos-\w+-mirror(?!cos|ali)/,
+    y = {
       MIRROR: 1,
       PCDN: 2,
       OS: 3,
       MCDN: 4,
-      UNKNOWN: 5
+      MCDN_IMMUTABLE: 5,
+      UNKNOWN: 6
     };
 
-  function g(n) {
+  function m(n) {
     let c = n.hostname,
-      u = n.pathname,
+      l = n.pathname,
       h = n.href;
-    if (u.startsWith("/upgcxcode/")) {
+    if (l.startsWith("/upgcxcode/")) {
       let f = n.searchParams.get("os") || "";
-      return t.includes(c) || i.includes(f) ? "PCDN" : r.test(h) ? c.includes(
+      return e.includes(c) || r.includes(f) ? "PCDN" : o.test(h) ? c.includes(
         "mirror") ? "MIRROR" : "OS" : "PCDN"
     }
-    return o.test(h) ? "MCDN" : e.some(f => c.endsWith(f)) && u.startsWith(
-      "/v1/resource/") ? (d.info(
-      `[Bilibili] Forcing proxy for CDN url: ${n}`), "MCDN") : (d.info(
+    return s.test(h) ? "MCDN" : i.some(f => c.endsWith(f)) && l.startsWith(
+      "/v1/resource/") ? "MCDN_IMMUTABLE" : (p.info(
       `[Bilibili] Unknown CDN type, url: ${n}`), "UNKNOWN")
   }
 
-  function m(n, c) {
+  function b(n, c) {
     return n.protocol = "http:", n.port = "", n.host = c, n.href
   }
 
-  function _(n) {
+  function v(n) {
     let c = new URL("http://proxy-tf-all-ws.bilivideo.com/");
     return c.searchParams.set("url", n.href), c.href
   }
 
-  function y(n, c, u) {
-    return c === "PCDN" || c === "MIRROR" && s.test(n.hostname) ? m(n, u) :
-      c === "MCDN" ? _(n) : n.href
+  function Me(n, c, l) {
+    return c === "PCDN" || c === "MIRROR" && a.test(n.hostname) ? b(n, l) :
+      c === "MCDN" ? v(n) : n.href
   }
 
   function x(n, c) {
-    let u = "base_url" in n,
-      h = u ? [n.base_url, ...n.backup_url] : [n.baseUrl, ...n.backupUrl],
-      [f, ...R] = h.map(b => {
-        let v = new URL(b),
-          p = g(v);
-        return {
-          url: y(v, p, c),
-          priority: a[p]
+    let l = "base_url" in n,
+      h = l ? [n.base_url, ...n.backup_url] : [n.baseUrl, ...n.backupUrl],
+      f = [c],
+      w, R, C = h.map(M => {
+        let g = new URL(M),
+          _ = m(g);
+        return (_ === "MIRROR" || _ === "PCDN") && (f.push(g.hostname), R =
+          g), {
+            url: Me(g, _, c),
+            type: _,
+            priority: y[_]
+          }
+      }).sort((M, g) => M.priority - g.priority),
+      [u, ...S] = C.map(({
+        url: M,
+        type: g
+      }) => {
+        if (g === "MCDN_IMMUTABLE") {
+          w ??= t.filter(Oe => !f.includes(Oe));
+          let _ = w.pop();
+          if (R && _) return b(R, _)
         }
-      }).sort((b, v) => b.priority - v.priority).map(({
-        url: b
-      }) => b);
-    u ? (n.base_url = f, n.backup_url = R) : (n.baseUrl = f, n.backupUrl = R)
+        return M
+      });
+    l ? (n.base_url = u, n.backup_url = S) : (n.baseUrl = u, n.backupUrl = S)
   }
 
-  function ve(n) {
+  function Ae(n) {
     let c = n.searchParams.get("player_preload");
     if (!c) return null;
     try {
@@ -608,29 +625,29 @@
     }
   }
 
-  function xe(n, c) {
+  function Ie(n, c) {
     if (!n?.startsWith("bilibili:")) return n;
-    let u = new URL(n),
-      h = ve(u);
+    let l = new URL(n),
+      h = Ae(l);
     if (!h?.dash) return n;
     let {
       video: f,
-      audio: R,
-      dolby: b,
-      solution: v
+      audio: w,
+      dolby: R,
+      solution: C
     } = h.dash;
-    return Array.isArray(f) && f.forEach(p => x(p, c)), Array.isArray(R) && R
-      .forEach(p => x(p, c)), Array.isArray(b?.audio) && b.audio.forEach(p => x(
-        p, c)), v && Object.values(v).forEach(p => {
-        Array.isArray(p?.video) && p.video.forEach(Re => x(Re, c))
-      }), u.searchParams.set("player_preload", JSON.stringify(h)), u.href
+    return Array.isArray(f) && f.forEach(u => x(u, c)), Array.isArray(w) && w
+      .forEach(u => x(u, c)), Array.isArray(R?.audio) && R.audio.forEach(u => x(
+        u, c)), C && Object.values(C).forEach(u => {
+        Array.isArray(u?.video) && u.video.forEach(S => x(S, c))
+      }), l.searchParams.set("player_preload", JSON.stringify(h)), l.href
   }
   return {
-    optimizeMediaUri: xe,
+    optimizeMediaUri: Ie,
     optimizeMediaResource: x
   }
 }
-var ae = t => ({
+var ue = t => ({
     tab: [{
       pos: 1,
       id: 731,
@@ -697,7 +714,7 @@
       icon_selected: "http://i0.hdslb.com/bfs/archive/a54a8009116cb896e64ef14dcf50e5cade401e00.png"
     }]
   }),
-  ce = t => ({
+  pe = t => ({
     tab: [{
       pos: 1,
       id: 4175,
@@ -764,7 +781,7 @@
       icon_selected: "http://i0.hdslb.com/bfs/archive/a54a8009116cb896e64ef14dcf50e5cade401e00.png"
     }]
   }),
-  de = t => ({
+  fe = t => ({
     sections_v2: [{
       items: [{
         id: 396,
@@ -927,7 +944,7 @@
       }
     }]
   }),
-  le = t => ({
+  me = t => ({
     title: t.creator_hub,
     items: [{
       id: 171,
@@ -971,8 +988,8 @@
     up_title: t.creator_hub
   });
 
-function B() {
-  let t = De();
+function j() {
+  let t = Le();
   return {
     status: 1,
     type: 2,
@@ -1007,7 +1024,7 @@
   }
 }
 
-function De() {
+function Le() {
   let t = new Date,
     e = t.getMonth() + 1,
     i = t.getDate();
@@ -1015,17 +1032,17 @@
     "https://i0.hdslb.com/bfs/bangumi/kt/d2d09af98bd5aaead93493df9a20a73b474672f7.png" :
     "https://i0.hdslb.com/bfs/vip/52f60c8bdae8d4440edbb96dad72916022adf126.png"
 }
-var ue = (t, e) => {
+var be = (t, e) => {
     let {
       data: i
-    } = t.state.message, r = j().startsWith("iPad");
-    return T(i, r ? ce(t.state.i18n) : ae(t.state.i18n)), e()
+    } = t.state.message, r = W().startsWith("iPad");
+    return B(i, r ? pe(t.state.i18n) : ue(t.state.i18n)), e()
   },
-  pe = (t, e) => {
+  he = (t, e) => {
     let {
       data: i
     } = t.state.message;
-    return T(i, {
+    return B(i, {
       account: void 0,
       event_list: void 0,
       preload: void 0,
@@ -1033,14 +1050,14 @@
       max_time: 0,
       min_interval: 31536e3,
       pull_interval: 31536e3
-    }), Array.isArray(i.list) && T(i.list, {
+    }), Array.isArray(i.list) && B(i.list, {
       duration: 0,
       begin_time: 2524579200,
       end_time: 2524665599,
       enable_pre_download: !1
     }), e()
   },
-  fe = (t, e) => {
+  ge = (t, e) => {
     let {
       optimizeCdn: i,
       cdnHost: r
@@ -1051,11 +1068,11 @@
       let s = ["small_cover_v2", "large_cover_single_v9", "large_cover_v1"];
       o.items = o.items.filter(a => a.banner_item || a.ad_info || a
         .card_goto !== "av" || !s.includes(a.card_type) ? !1 : (i && (a.uri =
-          L(a.uri, r)), !0))
+          $(a.uri, r)), !0))
     }
     return e()
   },
-  me = (t, e) => {
+  _e = (t, e) => {
     let {
       optimizeCdn: i,
       cdnHost: r
@@ -1065,13 +1082,13 @@
     if (Array.isArray(o.items)) {
       let s = ["vertical_ad_av", "vertical_ad_live", "vertical_ad_picture"];
       o.items = o.items.filter(a => a.ad_info || !a.card_goto || s.includes(a
-        .card_goto) ? !1 : (i && (a.uri = L(a.uri, r)), a.story_cart_icon =
+        .card_goto) ? !1 : (i && (a.uri = $(a.uri, r)), a.story_cart_icon =
         void 0, a.free_flow_toast = void 0, a.image_infos = void 0, a
         .course_info = void 0, a.game_info = void 0, !0), [])
     }
     return e()
   },
-  he = (t, e) => {
+  ye = (t, e) => {
     let {
       showCreatorHub: i
     } = t.argument, {
@@ -1079,18 +1096,18 @@
     } = t.state.message, {
       i18n: o
     } = t.state;
-    return T(r, de(o)), i && r.sections_v2 && r.sections_v2.splice(1, 0, le(o)),
-      r.vip = B(), r.vip_type = 2, r.answer = void 0, r.live_tip = void 0, r
+    return B(r, fe(o)), i && r.sections_v2 && r.sections_v2.splice(1, 0, me(o)),
+      r.vip = j(), r.vip_type = 2, r.answer = void 0, r.live_tip = void 0, r
       .vip_section = void 0, r.vip_section_v2 = void 0, r.modular_vip_section =
       void 0, e()
   },
-  be = (t, e) => {
+  ve = (t, e) => {
     let {
       data: i
     } = t.state.message;
-    return i.vip = B(), e()
+    return i.vip = j(), e()
   },
-  ge = (t, e) => {
+  Re = (t, e) => {
     let {
       data: i
     } = t.state.message;
@@ -1100,14 +1117,14 @@
     }
     return e()
   },
-  _e = (t, e) => {
+  xe = (t, e) => {
     let {
       data: i
     } = t.state.message;
     if (i.big_card_info = null, i.show_reserve_status = !1, i.reserve_info && (i
         .reserve_info.show_reserve_status = !1), i.shopping_info && (i
-        .shopping_info.is_show = 0), i.activity_banner_info && H(i
-        .activity_banner_info), i.function_card && H(i.function_card), i
+        .shopping_info.is_show = 0), i.activity_banner_info && q(i
+        .activity_banner_info), i.function_card && q(i.function_card), i
       .new_tab_info) {
       let r = i.new_tab_info;
       if (Array.isArray(r.outer_list) && (r.outer_list = r.outer_list.filter(
@@ -1125,35 +1142,35 @@
       "https://i0.hdslb.com/bfs/new_dyn/2dd8a4aa9fde3587b1a716957a07337013999324.png"
       ), e()
   },
-  ye = (t, e) => {
+  we = (t, e) => {
     let {
       data: i
     } = t.state.message;
     return i.play_together_info = void 0, i.play_together_info_v2 = void 0, i
-      .function_card && H(i.function_card), e()
+      .function_card && q(i.function_card), e()
   };
 
-function T(t, e) {
+function B(t, e) {
   let i = Object.keys(e);
   for (let r of Array.isArray(t) ? t : [t])
     for (let o of i) Object.hasOwn(r, o) && (r[o] = e[o])
 }
 
-function H(t) {
+function q(t) {
   Object.keys(t).forEach(e => t[e] = null)
 }
-var l = new N({
-  matchPath: ne
+var d = new L({
+  matchPath: de
 });
-l.get("/show/tab/v2", F, ue);
-l.get(["/splash/list", "/splash/show", "/splash/event/list2"], pe);
-l.get("/feed/index", D, fe);
-l.get("/feed/index/story", D, me);
-l.get(["/account/mine", "/account/mine/ipad"], D, F, he);
-l.get("/account/myinfo", be);
-l.get("/index/feed", ge);
-l.get("/index/getInfoByRoom", _e);
-l.get("/index/getInfoByUser", ye);
-var $ = new U;
-$.use(J).use(oe).use(W).use(l.routes()).use(l.notFound());
-$.run();
+d.get("/show/tab/v2", z, be);
+d.get(["/splash/list", "/splash/show", "/splash/event/list2"], he);
+d.get("/feed/index", E, ge);
+d.get("/feed/index/story", E, _e);
+d.get(["/account/mine", "/account/mine/ipad"], E, z, ye);
+d.get("/account/myinfo", ve);
+d.get("/index/feed", Re);
+d.get("/index/getInfoByRoom", xe);
+d.get("/index/getInfoByUser", we);
+var V = new k;
+V.use(G).use(ce).use(Q).use(d.routes()).use(d.notFound());
+V.run();

```
</details>
