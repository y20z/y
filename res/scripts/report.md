生成时间：2026-12-25 09:13:52（北京时间 UTC+8）

## 统计

目录 24 · 资源 963 · 插件 202 · 脚本 542 · 其他 219
新增 0 · 更新 11 · 删除 0 · 无变化 952
下载失败 0 · 写入失败 0 · 格式化失败 0 · 上游空文件 0

## 异常

无

## 更新

- 原始 res/source/IBL3ND/js/fx-rate.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,415 +1,292 @@
 /** 汇率看板
- * 样式：WIDGET_STYLE=glass（默认透明）| classic（经典纯色）
+ * 模块设置可选国家地区货币（全世界 166 种，填货币代码逗号分隔，如 USD,EUR,GBP）
+ * 基准货币默认 CNY，金额默认 100（显示 100 外币 = 多少基准货币）
 */
 
-function getStyleMode(ctx) {
-  const v = String((ctx.env && ctx.env.WIDGET_STYLE) || 'glass').trim().toLowerCase();
-  return v === 'classic' ? 'classic' : 'glass';
+const NAMES = {
+  USD: "美元", EUR: "欧元", GBP: "英镑", AUD: "澳大利亚元", CAD: "加拿大元",
+  CHF: "瑞士法郎", AED: "阿联酋迪拉姆", MYR: "马来西亚林吉特", CNY: "人民币",
+  HKD: "港币", JPY: "日元", KRW: "韩元", THB: "泰铢", SGD: "新加坡元",
+  NZD: "新西兰元", TWD: "新台币", MOP: "澳门元", PHP: "菲律宾比索",
+  IDR: "印度尼西亚卢比", VND: "越南盾", INR: "印度卢比", RUB: "俄罗斯卢布",
+  TRY: "土耳其里拉", BRL: "巴西雷亚尔", MXN: "墨西哥比索", ZAR: "南非兰特",
+  PLN: "波兰兹罗提", SEK: "瑞典克朗", NOK: "挪威克朗", DKK: "丹麦克朗",
+  CZK: "捷克克朗", HUF: "匈牙利福林", ILS: "以色列谢克尔", SAR: "沙特里亚尔",
+  QAR: "卡塔尔里亚尔", KWD: "科威特第纳尔", BHD: "巴林第纳尔", OMR: "阿曼里亚尔",
+  EGP: "埃及镑", NGN: "尼日利亚奈拉", KES: "肯尼亚先令", MAD: "摩洛哥迪拉姆",
+  ARS: "阿根廷比索", CLP: "智利比索", COP: "哥伦比亚比索", PEN: "秘鲁索尔",
+  UAH: "乌克兰格里夫纳", RON: "罗马尼亚列伊", BGN: "保加利亚列弗", HRK: "克罗地亚库纳",
+  ISK: "冰岛克朗", PKR: "巴基斯坦卢比", BDT: "孟加拉塔卡", LKR: "斯里兰卡卢比",
+  NPR: "尼泊尔卢比", MMK: "缅甸缅元", KHR: "柬埔寨瑞尔", LAK: "老挝基普",
+  BND: "文莱元", FJD: "斐济元", PGK: "巴布亚新几内亚基那", UYU: "乌拉圭比索",
+  PYG: "巴拉圭瓜拉尼", BOB: "玻利维亚诺", GTQ: "危地马拉格查尔", DOP: "多米尼加比索",
+  JMD: "牙买加元", TTD: "特立尼达和多巴哥元", BBD: "巴巴多斯元", BSD: "巴哈马元",
+  XAF: "中非法郎", XOF: "西非法郎", XPF: "太平洋法郎", XCD: "东加勒比元",
+  GHS: "加纳塞地", ZMW: "赞比亚克瓦查", UGX: "乌干达先令", TZS: "坦桑尼亚先令",
+  AOA: "安哥拉宽扎", MZN: "莫桑比克梅蒂卡尔", ETB: "埃塞俄比亚比尔", DZD: "阿尔及利亚第纳尔",
+  TND: "突尼斯第纳尔", LYD: "利比亚第纳尔", IQD: "伊拉克第纳尔", IRR: "伊朗里亚尔",
+  JOD: "约旦第纳尔", LBP: "黎巴嫩镑", SYP: "叙利亚镑", YER: "也门里亚尔",
+  AFN: "阿富汗尼", KZT: "哈萨克斯坦坚戈", UZS: "乌兹别克斯坦索姆", AZN: "阿塞拜疆马纳特",
+  GEL: "格鲁吉亚拉里", AMD: "亚美尼亚德拉姆", BYN: "白俄罗斯卢布", MDL: "摩尔多瓦列伊",
+  RSD: "塞尔维亚第纳尔", MKD: "北马其顿第纳尔", ALL: "阿尔巴尼亚列克", BAM: "波黑可兑换马克",
+  MNT: "蒙古图格里克", BTN: "不丹努扎姆", MVR: "马尔代夫拉菲亚", SCR: "塞舌尔卢比",
+  MUR: "毛里求斯卢比", BWP: "博茨瓦纳普拉", NAD: "纳米比亚元", SZL: "斯威士兰里兰吉尼",
+  LSL: "莱索托洛蒂", MWK: "马拉维克瓦查", RWF: "卢旺达法郎", BIF: "布隆迪法郎",
+  DJF: "吉布提法郎", ERN: "厄立特里亚纳克法", SOS: "索马里先令", SDG: "苏丹镑",
+  SSP: "南苏丹镑", CDF: "刚果法郎", GMD: "冈比亚达拉西", GNF: "几内亚法郎",
+  LRD: "利比里亚元", SLL: "塞拉利昂利昂", MRU: "毛里塔尼亚乌吉亚", CVE: "佛得角埃斯库多",
+  STN: "圣多美多布拉", KMF: "科摩罗法郎", MGA: "马达加斯加阿里亚里", TOP: "汤加潘加",
+  WST: "萨摩亚塔拉", VUV: "瓦努阿图瓦图", SBD: "所罗门群岛元", SRD: "苏里南元",
+  GYD: "圭亚那元", BZD: "伯利兹元", HNL: "洪都拉斯伦皮拉", NIO: "尼加拉瓜科多巴",
+  CRC: "哥斯达黎加科朗", PAB: "巴拿马巴波亚", CUP: "古巴比索", HTG: "海地古德",
+  AWG: "阿鲁巴弗罗林", ANG: "荷属安的列斯盾", FKP: "福克兰群岛镑", GIP: "直布罗陀镑",
+  SHP: "圣赫勒拿镑", KGS: "吉尔吉斯斯坦索姆", TJS: "塔吉克斯坦索莫尼", TMT: "土库曼斯坦马纳特",
+  KPW: "朝鲜元", GGP: "根西镑", IMP: "马恩岛镑", JEP: "泽西镑",
+};
+
+const FLAG_FILES = { USD: "United_States", EUR: "European_Union", GBP: "United_Kingdom", AUD: "Australia", CAD: "Canada", CHF: "Switzerland", AED: "United_Arab_Emirates", MYR: "Malasya", CNY: "China", HKD: "Hong_Kong", JPY: "Japan", KRW: "South_Korea", THB: "Thailand", SGD: "Singapore", NZD: "New_Zealand", TWD: "Taiwan", MOP: "Macao", PHP: "Philippines", IDR: "Indonesia", VND: "Vietnam", INR: "India", RUB: "Russia", TRY: "Turkey", BRL: "Brazil", MXN: "Mexico", ZAR: "South_Africa", PLN: "Republic_Of_Poland", SEK: "Sweden", NOK: "Norway", DKK: "Denmark", CZK: "Czech_Republic", HUF: "Hungary", ILS: "Israel", SAR: "Saudi_Arabia", QAR: "Qatar", KWD: "Kuwait", BHD: "Bahrain", OMR: "Oman", EGP: "Egypt", NGN: "Nigeria", KES: "Kenya", MAD: "Morocco", ARS: "Argentina", CLP: "Chile", COP: "Colombia", PEN: "Peru", UAH: "Ukraine", RON: "Romania", BGN: "Bulgaria", ISK: "Iceland", PKR: "Pakistan", BDT: "Bangladesh", LKR: "Sri_Lanka", NPR: "Nepal", MMK: "Myanmar", KHR: "Cambodia", LAK: "Laos", BND: "Brunei", FJD: "Fiji", PGK: "Papua_New_Guinea", UYU: "Uruguay", PYG: "Paraguay", BOB: "Bolivia", GTQ: "Guatemala", DOP: "Dominican_Republic", JMD: "Jamaica", TTD: "Trinidad_And_Tobago", BSD: "Bahamas", GHS: "Ghana", ZMW: "Zambia", UGX: "Uganda", TZS: "Tanzania", AOA: "Angola", MZN: "Mozambique", ETB: "Ethiopia", DZD: "Algeria", TND: "Tunisia", LYD: "Libya", IQD: "Iraq", IRR: "Iran", JOD: "Jordan", LBP: "Lebanon", SYP: "Syria", YER: "Yemen", AFN: "Afghanistan", KZT: "Kazakhstan", UZS: "Uzbekistn", AZN: "Azerbaijan", GEL: "Georgia", AMD: "Armenia", BYN: "Belarus", MDL: "Moldova", RSD: "Serbia", MKD: "Republic_Of_Macedonia", ALL: "Albania", BAM: "Bosnia_And_Herzegovina", MNT: "Mongolia", BTN: "Bhutan", MVR: "Maldives", SCR: "Seychelles", MUR: "Mauritius", BWP: "Botswana", NAD: "Namibia", SZL: "Swaziland", MWK: "Malawi", RWF: "Rwanda", BIF: "Burundi", DJF: "Djibouti", SOS: "Somalia", SDG: "Sudan", SSP: "South_Sudan", CDF: "Democratic_Republic_Of_Congo", GMD: "Gambia", GNF: "Guinea", LRD: "Liberia", CVE: "Cape_Verde", KMF: "Comoros", MGA: "Madagascar", TOP: "Tonga", WST: "Samoa", VUV: "Vanuatu", SBD: "Solomon_Islands", SRD: "Suriname", GYD: "Guyana", BZD: "Belize", HNL: "Honduras", NIO: "Nicaragua", CRC: "Costa_Rica", PAB: "Panama", CUP: "Cuba", HTG: "Haiti", AWG: "Aruba", FKP: "Falkland_Islands", GIP: "Gibraltar", KGS: "Kyrgyzstan", TJS: "Tajikistan", TMT: "Turkmenistan", KPW: "North_Korea", IMP: "Isle_Of_Man", JEP: "Jersey" };
+const FLAG_PACK = "https://raw.githubusercontent.com/IBL3ND/module/refs/heads/main/FX_Flags.json";
+
+const FLAG_SPECIAL = { EUR: "🇪🇺", XAF: "🌍", XOF: "🌍", XPF: "🌏", XCD: "🌎", GGP: "🇬🇬", IMP: "🇮🇲", JEP: "🇯🇪" };
+
+function flagOf(code) {
+  if (FLAG_SPECIAL[code]) return FLAG_SPECIAL[code];
+  const cc = code.slice(0, 2);
+  if (!/^[A-Z]{2}$/.test(cc)) return "💱";
+  return String.fromCodePoint(0x1F1E6 + cc.charCodeAt(0) - 65, 0x1F1E6 + cc.charCodeAt(1) - 65);
 }
 
-function getColors(isGlass) {
-  return {
-    bg: isGlass
-      ? { light: "rgba(255,255,255,0.25)", dark: "rgba(0,0,0,0.25)" }
-      : { light: "#FFFFFF", dark: "#2C2C2E" },
-    title: isGlass
-      ? { light: "#1A1A1A", dark: "#FFFFFF" }
-      : { light: "#000000", dark: "#FFFFFF" },
-    label: isGlass
-      ? { light: "#1A1A1A", dark: "#FFFFFF" }
-      : { light: "#1C1C1E", dark: "#EBEBF5CC" },
-    value: isGlass
-      ? { light: "#1A1A1A", dark: "#FFFFFF" }
-      : { light: "#BF5900", dark: "#FFD60A" },
-    secondary: isGlass
-      ? { light: "rgba(0,0,0,0.6)", dark: "rgba(255,255,255,0.7)" }
-      : { light: "#86868B", dark: "#636366" },
+export default async function (ctx) {
+  const safeCtx = ctx || {};
+  const env = safeCtx.env || {};
+  const base = String(env.BASE || "CNY").trim().toUpperCase() || "CNY";
+  const amount = parseFloat(env.AMOUNT) > 0 ? parseFloat(env.AMOUNT) : 100;
+  const codes = String(env.CURRENCIES || "USD,EUR,GBP,AUD,CAD,CHF,AED,MYR")
+    .toUpperCase().split(/[\s,，、;；]+/).filter(Boolean);
+  const family = safeCtx.widgetFamily || "systemMedium";
+  const isSmall = family === "systemSmall";
+  const isLarge = family === "systemLarge" || family === "systemExtraLarge";
+  const maxCount = isSmall ? 4 : isLarge ? 12 : 8;
+  const list = codes.slice(0, maxCount);
+
+  const COLORS = {
+    bg: { light: "#FFFFFF", dark: "#1C1C1E" },
+    title: { light: "#1A1A1A", dark: "#FFFFFF" },
+    secondary: { light: "#8E8E93", dark: "#98989F" },
+    pillBg: { light: "#34C75926", dark: "#30D15833" },
+    pillText: { light: "#34A853", dark: "#7FCB9B" },
     error: { light: "#FF3B30", dark: "#FF453A" },
-    divider: isGlass
-      ? { light: "rgba(0,0,0,0.1)", dark: "rgba(255,255,255,0.2)" }
-      : { light: "#00000010", dark: "#FFFFFF18" },
   };
-}
 
-export default async function (ctx) {
-  const isGlass = getStyleMode(ctx) === 'glass';
-  const COLORS = getColors(isGlass);
-  const family = ctx.widgetFamily;
-
-  const allCurrencies = [
-    { code: "USD", label: "USD",        unit: 1,    flag: "🇺🇸" },
-    { code: "EUR", label: "EUR",        unit: 1,    flag: "🇪🇺" },
-    { code: "GBP", label: "GBP",        unit: 1,    flag: "🇬🇧" },
-    { code: "HKD", label: "HKD",        unit: 1,    flag: "🇭🇰" },
-    { code: "JPY", label: "JPY(100)",   unit: 100,  flag: "🇯🇵" },
-    { code: "KRW", label: "KRW(1000)",  unit: 1000, flag: "🇰🇷" },
-    { code: "THB", label: "THB",        unit: 1,    flag: "🇹🇭" },
-  ];
+  const bgGradient = {
+    type: "linear",
+    colors: [
+      { light: "#FFFFFF00", dark: "#2C2C2E00" },
+      { light: "#FFFFFF00", dark: "#2C2C2E00" },
+    ],
+    stops: [0, 1],
+    startPoint: { x: 0, y: 0 },
+    endPoint: { x: 0, y: 1 },
+  };
 
-  // 磨砂玻璃底：直接赋值
   function widgetWithBg(extra) {
-    const w = Object.assign({ type: "widget", backgroundColor: COLORS.bg }, extra);
-    return w;
+    return Object.assign({ type: "widget", backgroundGradient: bgGradient }, extra);
   }
 
-  // 📱 弹性适配参数（仅内部计算，不影响视觉布局）
-  const adapt = {
-    // 根据机型宽度动态计算比例（单位：pt）
-    getFlexRatio: (baseFlex, minWidth = 320, maxWidth = 430) => {
-      const screen = ctx.widgetFamily === "systemSmall" ? 320 : (ctx.widgetFamily === "systemMedium" ? 375 : 430);
-      const ratio = (screen - minWidth) / (maxWidth - minWidth);
-      return baseFlex * (0.9 + ratio * 0.2); // 浮动范围 0.9~1.1 倍
-    },
-    // 动态字体缩放系数
-    getMinScale: () => ctx.widgetFamily === "systemSmall" ? 0.75 : 0.8,
-  };
-
-  function errorWidget(msg) {
+  let rates = null;
+  let updateText = "";
+  let dateText = "";
+  let dataDate = null;
+  try {
+    try {
+      const resp = await safeCtx.http.get("https://api.coinbase.com/v2/exchange-rates?currency=" + base, { timeout: 8000 });
+      const data = await resp.json();
+      const r = data && data.data && data.data.rates;
+      if (!r || !list.some((c) => c === base || r[c])) throw new Error("Coinbase 异常");
+      rates = {};
+      Object.keys(r).forEach((k) => { rates[k] = parseFloat(r[k]); });
+      dataDate = new Date();
+    } catch (e1) {
+      const resp = await safeCtx.http.get("https://open.er-api.com/v6/latest/" + base, { timeout: 8000 });
+      const data = await resp.json();
+      if (data.result !== "success" || !data.rates) throw new Error("API 异常");
+      rates = data.rates;
+      dataDate = data.time_last_update_utc ? new Date(data.time_last_update_utc) : new Date();
+    }
+    const d = dataDate;
+    const parts = new Intl.DateTimeFormat("zh-CN", {
+      month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit",
+      hour12: false, timeZone: "Asia/Shanghai",
+    }).formatToParts(d);
+    const get = (t) => (parts.find((p) => p.type === t) || {}).value || "";
+    updateText = "更新于 " + get("month") + "-" + get("day");
+    dateText = get("month") + "-" + get("day");
+  } catch (e) {
     return widgetWithBg({
       padding: 14,
-      gap: 6,
+      gap: 2,
       children: [
-        { type: "text", text: "加载失败", font: { size: "headline", weight: "bold" }, textColor: COLORS.error },
-        { type: "text", text: msg, font: { size: "caption1" }, textColor: COLORS.secondary, maxLines: 2 },
+        { type: "text", text: "汇率加载失败", font: { size: "headline", weight: "bold" }, textColor: COLORS.error },
+        { type: "text", text: String((e && e.message) || "网络请求失败"), font: { size: "caption1" }, textColor: COLORS.secondary, maxLines: 2 },
       ],
     });
   }
 
-  // ① 先读上次快照和时间戳
-  let prevSnapshot = {};
-  let prevTimestamp = "";
-  try {
-    prevSnapshot  = ctx.storage.getJSON("rate_snapshot") || {};
-    prevTimestamp = ctx.storage.get("rate_timestamp")   || "";
-  } catch {}
-
-  // ② 请求今日数据
-  let rates, updateTime, updateTimestamp;
-  try {
-    const resp = await ctx.http.get("https://open.er-api.com/v6/latest/CNY", { timeout: 8000 });
-    const data = await resp.json();
-    if (data.result !== "success") throw new Error("API 异常");
-    rates = data.rates;
-    updateTimestamp = String(data.time_last_update_unix || Date.now());
-    if (data.time_last_update_utc) {
-      const d = new Date(data.time_last_update_utc);
-      updateTime = d.toLocaleTimeString("zh-CN", {
-        hour: "2-digit", minute: "2-digit", timeZone: "Asia/Shanghai",
-      });
-    }
-  } catch (e) {
-    return errorWidget(e.message || "网络请求失败");
-  }
-
-  function getRate(code, unit) {
+  function valueOf(code) {
+    if (code === base) return amount;
     const r = rates[code];
     if (!r) return null;
-    const val = unit / r;
-    return val >= 1 ? val.toFixed(2) : val.toFixed(4);
+    return amount / r;
   }
 
-  // ③ 计算当前快照
-  const currentSnapshot = {};
-  allCurrencies.forEach((c) => {
-    const r = getRate(c.code, c.unit);
-    if (r) currentSnapshot[c.code] = r;
-  });
-
-  // ④ 时间戳变化时才更新快照
-  try {
-    if (updateTimestamp && updateTimestamp !== prevTimestamp) {
-      ctx.storage.setJSON("rate_snapshot", currentSnapshot);
-      ctx.storage.set("rate_timestamp", updateTimestamp);
-    }
-  } catch {}
-
-  // ⑤ 趋势计算
-  function getTrend(code) {
-    const cur  = parseFloat(currentSnapshot[code]);
-    const prev = parseFloat(prevSnapshot[code]);
-    if (isNaN(cur) || isNaN(prev)) return "flat";
-    if (cur > prev + 0.00001) return "up";
-    if (cur < prev - 0.00001) return "down";
-    return "flat";
+  function fmt(v) {
+    if (v === null || !isFinite(v)) return "--";
+    if (v >= 100) return v.toFixed(2);
+    if (v >= 1) return v.toFixed(3);
+    return v.toFixed(4);
   }
 
-  function trendIcon(trend) {
-    if (trend === "up")   return "▲";
-    if (trend === "down") return "▼";
-    return "";
-  }
-  
-  function trendColor(trend) {
-    if (trend === "up")   return { light: "#34C759", dark: "#30D158" };
-    if (trend === "down") return { light: "#FF3B30", dark: "#FF6B35" };
-    return { light: "#86868B", dark: "#636366" };
-  }
 
-  // 分隔线颜色适配
-  const hDivider = { type: "stack", height: 1, backgroundColor: COLORS.divider };
-  const vDivider = { type: "stack", width: 1, backgroundColor: COLORS.divider };
-
-  // ── Small ────────────────────────────────────────────────
-  if (family === "systemSmall") {
-    const rows = allCurrencies.map((c) => {
-      const rate  = getRate(c.code, c.unit);
-      const trend = getTrend(c.code);
-      const flexBase = adapt.getFlexRatio(1); // 动态 flex 系数
-      
-      return {
-        type: "stack",
-        direction: "row",
-        alignItems: "center",
-        flex: 1,  // ✅ 弹性占宽
-        gap: 2,   // ✅ 小间距适配小屏
-        children: [
-          // 🚩 国旗：固定最小宽度 + 弹性
-          { 
-            type: "text", 
-            text: c.flag, 
-            font: { size: "caption1" }, 
-            width: 22,
-            minScale: adapt.getMinScale(),
-          },
-          // 🏷️ 标签：弹性拉伸 + 自动省略
-          {
-            type: "text",
-            text: c.label,
-            font: { size: "caption1", weight: "medium" },
-            textColor: COLORS.label,
-            flex: flexBase * 1.2,  // ✅ 动态 flex 比例
-            maxLines: 1,
-            minScale: adapt.getMinScale(),
-            truncationMode: "tail",  // ✅ 超长自动省略
-          },
-          // 💰 数值：右对齐 + 弹性 + 自动缩放
-          {
-            type: "text",
-            text: rate ? `¥${rate}` : "--",
-            font: { size: "caption1", weight: "semibold" },
-            textColor: COLORS.value,
-            flex: flexBase,
-            textAlign: "right",
-            maxLines: 1,
-            minScale: adapt.getMinScale() * 0.95,
-            truncationMode: "tail",
-          },
-          // 📈 趋势：条件渲染 + 固定宽度
-          ...(trend !== "flat" ? [
-            { type: "spacer", length: 2 },
-            {
-              type: "text",
-              text: trendIcon(trend),
-              font: { size: 8 },
-              textColor: trendColor(trend),
-              width: 10,
-              minScale: adapt.getMinScale(),
-            },
-          ] : []),
-        ],
-      };
-    });
-
-    return widgetWithBg({
-      padding: [12, 14, 10, 14],
-      gap: 0,
-      refreshAfter: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
+  if (family.startsWith("accessory")) {
+    const SUB = { light: "#FFFFFFB3", dark: "#FFFFFFB3" };
+    const refresh = new Date(Date.now() + 30 * 60 * 1000).toISOString();
+    const c1 = list[0];
+    if (family === "accessoryInline") {
+      return { type: "widget", refreshAfter: refresh, children: [
+        { type: "text", text: c1 + " " + fmt(valueOf(c1)) + " " + base, font: { size: "caption1", weight: "medium" }, maxLines: 1, minScale: 0.5 },
+      ] };
+    }
+    if (family === "accessoryCircular") {
+      return { type: "widget", padding: 2, refreshAfter: refresh, children: [
+        { type: "spacer" },
+        { type: "text", text: c1, font: { size: "caption2", weight: "medium" }, textColor: SUB, textAlign: "center", maxLines: 1 },
+        { type: "text", text: fmt(valueOf(c1)), font: { size: "headline", weight: "bold" }, textAlign: "center", maxLines: 1, minScale: 0.5 },
+        { type: "text", text: base, font: { size: "caption2" }, textColor: SUB, textAlign: "center", maxLines: 1 },
+        { type: "spacer" },
+      ] };
+    }
+    const line = (code) => ({
+      type: "stack", direction: "row", alignItems: "center", gap: 4,
       children: [
-        {
-          type: "stack",
-          direction: "row",
-          alignItems: "center",
-          gap: 5,
-          children: [
-            { type: "image", src: "sf-symbol:banknote.fill", color: { light: "#BF5900", dark: "#FF9F0A" }, width: 14, height: 14 },
-            { 
-              type: "text", 
-              text: "汇率 (CNY)", 
-              font: { size: "subheadline", weight: "bold" }, 
-              textColor: COLORS.title,
-              flex: 1,  // ✅ 标题弹性占宽
-              maxLines: 1,
-              minScale: 0.85,
-            },
-          ],
-        },
-        { type: "spacer", length: 4 },
-        { 
-          type: "stack", 
-          direction: "column", 
-          flex: 1,  // ✅ 列表区域弹性填充
-          gap: 0, 
-          children: rows,
-          justifyContent: "spaceBetween",  // ✅ 均匀分布行高
-        },
-        {
-          type: "text",
-          text: updateTime ? `更新于 ${updateTime}` : "获取中...",
-          font: { size: "caption2" },
-          textColor: COLORS.secondary,
-          maxLines: 1,
-          minScale: 0.9,
-          textAlign: "right",  // ✅ 时间右对齐
-        },
+        { type: "text", text: code, font: { size: "caption2", weight: "medium" }, textColor: SUB, maxLines: 1 },
+        { type: "spacer" },
+        { type: "text", text: fmt(valueOf(code)), font: { size: "caption1", weight: "bold" }, maxLines: 1, minScale: 0.6 },
       ],
     });
+    return { type: "widget", padding: [2, 4, 2, 4], gap: 2, refreshAfter: refresh,
+      children: list.slice(0, 3).map(line) };
+  }
+
+  const flagSrc = {};
+  const missing = [];
+  list.forEach((code) => {
+    if (!FLAG_FILES[code]) return;
+    const cached = safeCtx.storage && safeCtx.storage.get("flag_" + code);
+    if (cached) flagSrc[code] = cached;
+    else missing.push(code);
+  });
+  if (missing.length) {
+    try {
+      const resp = await safeCtx.http.get(FLAG_PACK, { timeout: 15000 });
+      const pack = await resp.json();
+      missing.forEach((code) => {
+        if (pack[code]) {
+          flagSrc[code] = pack[code];
+          if (safeCtx.storage) safeCtx.storage.set("flag_" + code, pack[code]);
+        }
+      });
+    } catch (e) {}
   }
 
-  // ── Medium / Large ───────────────────────────────────────
-  const mainCurrency = { code: "USD", label: "美元", unit: 1, flag: "🇺🇸" };
-  const gridCurrencies = [
-    { code: "HKD", label: "HKD", unit: 1,   flag: "🇭🇰" },
-    { code: "EUR", label: "EUR", unit: 1,   flag: "🇪🇺" },
-    { code: "JPY", label: "JPY", unit: 1,   flag: "🇯🇵" },
-    { code: "GBP", label: "GBP", unit: 1,   flag: "🇬🇧" },
-    { code: "KRW", label: "KRW", unit: 100, flag: "🇰🇷" },
-    { code: "THB", label: "THB", unit: 1,   flag: "🇹🇭" },
-  ];
-
-  const mainRate  = getRate(mainCurrency.code, mainCurrency.unit);
-  const mainTrend = getTrend(mainCurrency.code);
-
-  function makeCell(c) {
-    const rate  = getRate(c.code, c.unit);
-    const trend = getTrend(c.code);
-    const unitLabel = c.unit > 1 ? `${c.flag} ${c.unit} ${c.label}` : `${c.flag} 1 ${c.label}`;
-    const flexBase = adapt.getFlexRatio(1);
-    
+  function cell(code) {
+    const name = NAMES[code] || code;
     return {
       type: "stack",
       direction: "row",
       alignItems: "center",
-      flex: 1,  // ✅ 单元格弹性占宽
-      gap: 0,
+      flex: 1,
+      gap: 2,
       children: [
+        flagSrc[code]
+          ? { type: "image", src: flagSrc[code], width: isSmall ? 30 : 34, height: isSmall ? 30 : 34 }
+          : { type: "text", text: flagOf(code), font: { size: isSmall ? 22 : 24 }, width: isSmall ? 30 : 34, maxLines: 1 },
         {
-          type: "text",
-          text: unitLabel,
-          font: { size: "footnote", weight: "regular" },
-          textColor: COLORS.label,
-          flex: flexBase * 5,  // ✅ 动态 flex 比例（保持原 5:1:4）
-          maxLines: 1,
-          minScale: adapt.getMinScale(),
-          truncationMode: "tail",
+          type: "stack",
+          direction: "column",
+          alignItems: "start",
+          width: isSmall ? 62 : 60,
+          gap: 1,
+          children: [
+            { type: "stack", direction: "row", children: [
+              { type: "text", text: name, font: { size: isSmall ? 14 : 15, weight: "semibold" }, textColor: COLORS.title, maxLines: 1, minScale: 0.55 },
+              { type: "spacer" },
+            ] },
+            { type: "stack", direction: "row", children: [
+              { type: "text", text: amount + " " + code, font: { size: 11 }, textColor: COLORS.secondary, maxLines: 1, minScale: 0.7 },
+              { type: "spacer" },
+            ] },
+          ],
         },
         {
           type: "text",
-          text: "=",
-          font: { size: "footnote" },
-          textColor: COLORS.secondary,
-          flex: flexBase,
-          textAlign: "center",
+          text: fmt(valueOf(code)),
+          font: { size: isSmall ? 19 : 20, weight: "bold" },
+          textColor: COLORS.title,
+          flex: 1,
           maxLines: 1,
-          minScale: adapt.getMinScale(),
-        },
-        {
-          type: "stack",
-          direction: "row",
-          alignItems: "center",
-          flex: flexBase * 4,
-          gap: 2,
-          justifyContent: "flexEnd",  // ✅ 数值区域右对齐
-          children: [
-            { type: "spacer" },
-            {
-              type: "text",
-              text: rate ? `¥${rate}` : "--",
-              font: { size: "footnote", weight: "semibold" },
-              textColor: COLORS.value,
-              maxLines: 1,
-              minScale: adapt.getMinScale() * 0.9,
-              textAlign: "right",
-              truncationMode: "tail",
-            },
-            ...(trend !== "flat" ? [{
-              type: "text",
-              text: trendIcon(trend),
-              font: { size: "caption2" },
-              textColor: trendColor(trend),
-              minScale: adapt.getMinScale(),
-            }] : []),
-          ],
+          minScale: 0.6,
+          textAlign: "right",
         },
       ],
     };
   }
 
-  const gridRows = [];
-  for (let i = 0; i < gridCurrencies.length; i += 2) {
-    if (i > 0) gridRows.push(hDivider);
-    gridRows.push({
-      type: "stack",
-      direction: "row",
-      alignItems: "center",
-      flex: 1,  // ✅ 整行弹性
-      gap: 0,
-      children: [
-        { type: "stack", flex: 1, children: [makeCell(gridCurrencies[i])] },
-        { type: "spacer", length: 6 },
-        vDivider,
-        { type: "spacer", length: 6 },
-        { type: "stack", flex: 1, children: [makeCell(gridCurrencies[i + 1])] },
-      ],
-    });
+  const rows = [];
+  if (isSmall) {
+    list.forEach((code) => rows.push(cell(code)));
+  } else {
+    for (let i = 0; i < list.length; i += 2) {
+      const pair = [cell(list[i])];
+      if (list[i + 1]) pair.push(cell(list[i + 1]));
+      else pair.push({ type: "stack", flex: 1, children: [] });
+      rows.push({ type: "stack", direction: "row", alignItems: "center", flex: 1, gap: 12, children: pair });
+    }
   }
 
   return widgetWithBg({
-    padding: [10, 14, 10, 14],
-    gap: 6,
-    refreshAfter: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
+    padding: isSmall ? [12, 14, 12, 14] : [12, 14, 12, 14],
+    gap: isSmall ? 8 : 6,
+    refreshAfter: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
     children: [
       {
-        type: "text",
-        text: "汇率看板（人民币 / 单位）",
-        font: { size: "caption2" },
-        textColor: COLORS.secondary,
-        maxLines: 1,
-        minScale: 0.9,
-      },
-      {
         type: "stack",
         direction: "row",
         alignItems: "center",
-        gap: 6,
         children: [
-          { type: "text", text: mainCurrency.flag, font: { size: "title3" }, minScale: 0.85 },
           {
-            type: "text",
-            text: `国际${mainCurrency.label} ¥${mainRate || "--"}`,
-            font: { size: "title3", weight: "bold" },
-            textColor: COLORS.title,
-            flex: 1,  // ✅ 主汇率文字弹性占宽
-            maxLines: 1,
-            minScale: 0.7,
-            truncationMode: "tail",
+            type: "stack",
+            direction: "row",
+            backgroundColor: COLORS.pillBg,
+            borderRadius: 999,
+            padding: [3, 10, 3, 10],
+            children: [
+              { type: "text", text: isSmall ? dateText : updateText, font: { size: 12 }, textColor: COLORS.pillText, maxLines: 1 },
+            ],
           },
-          ...(mainTrend !== "flat" ? [{
-            type: "text",
-            text: trendIcon(mainTrend),
-            font: { size: "caption2" },
-            textColor: trendColor(mainTrend),
-            minScale: 0.9,
-          }] : []),
+          { type: "spacer" },
           {
-            type: "date",
-            date: new Date().toISOString(),
-            format: "time",
-            font: { size: "caption1" },
-            textColor: COLORS.secondary,
-            minScale: 0.9,
+            type: "stack",
+            direction: "row",
+            backgroundColor: COLORS.pillBg,
+            borderRadius: 999,
+            padding: [3, 10, 3, 10],
+            children: [
+              { type: "text", text: base, font: { size: 12, weight: "bold" }, textColor: COLORS.pillText, maxLines: 1 },
+            ],
           },
         ],
       },
-      hDivider,
-      {
-        type: "stack",
-        direction: "column",
-        flex: 1,  // ✅ 网格区域弹性填充剩余高度
-        gap: 0,
-        justifyContent: "spaceBetween",  // ✅ 均匀分布行高
-        children: gridRows,
-      },
+      { type: "stack", direction: "column", flex: 1, gap: isSmall ? 8 : 4, children: rows },
     ],
   });
 }
-

```
</details>
- 处理 res/parsed/IBL3ND/js/fx-rate.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,154 +1,447 @@
 /** 汇率看板
- * 样式：WIDGET_STYLE=glass（默认透明）| classic（经典纯色）
+ * 模块设置可选国家地区货币（全世界 166 种，填货币代码逗号分隔，如 USD,EUR,GBP）
+ * 基准货币默认 CNY，金额默认 100（显示 100 外币 = 多少基准货币）
  */
 
-function getStyleMode(ctx) {
-  const v = String((ctx.env && ctx.env.WIDGET_STYLE) || 'glass').trim()
-    .toLowerCase();
-  return v === 'classic' ? 'classic' : 'glass';
+const NAMES = {
+  USD: "美元",
+  EUR: "欧元",
+  GBP: "英镑",
+  AUD: "澳大利亚元",
+  CAD: "加拿大元",
+  CHF: "瑞士法郎",
+  AED: "阿联酋迪拉姆",
+  MYR: "马来西亚林吉特",
+  CNY: "人民币",
+  HKD: "港币",
+  JPY: "日元",
+  KRW: "韩元",
+  THB: "泰铢",
+  SGD: "新加坡元",
+  NZD: "新西兰元",
+  TWD: "新台币",
+  MOP: "澳门元",
+  PHP: "菲律宾比索",
+  IDR: "印度尼西亚卢比",
+  VND: "越南盾",
+  INR: "印度卢比",
+  RUB: "俄罗斯卢布",
+  TRY: "土耳其里拉",
+  BRL: "巴西雷亚尔",
+  MXN: "墨西哥比索",
+  ZAR: "南非兰特",
+  PLN: "波兰兹罗提",
+  SEK: "瑞典克朗",
+  NOK: "挪威克朗",
+  DKK: "丹麦克朗",
+  CZK: "捷克克朗",
+  HUF: "匈牙利福林",
+  ILS: "以色列谢克尔",
+  SAR: "沙特里亚尔",
+  QAR: "卡塔尔里亚尔",
+  KWD: "科威特第纳尔",
+  BHD: "巴林第纳尔",
+  OMR: "阿曼里亚尔",
+  EGP: "埃及镑",
+  NGN: "尼日利亚奈拉",
+  KES: "肯尼亚先令",
+  MAD: "摩洛哥迪拉姆",
+  ARS: "阿根廷比索",
+  CLP: "智利比索",
+  COP: "哥伦比亚比索",
+  PEN: "秘鲁索尔",
+  UAH: "乌克兰格里夫纳",
+  RON: "罗马尼亚列伊",
+  BGN: "保加利亚列弗",
+  HRK: "克罗地亚库纳",
+  ISK: "冰岛克朗",
+  PKR: "巴基斯坦卢比",
+  BDT: "孟加拉塔卡",
+  LKR: "斯里兰卡卢比",
+  NPR: "尼泊尔卢比",
+  MMK: "缅甸缅元",
+  KHR: "柬埔寨瑞尔",
+  LAK: "老挝基普",
+  BND: "文莱元",
+  FJD: "斐济元",
+  PGK: "巴布亚新几内亚基那",
+  UYU: "乌拉圭比索",
+  PYG: "巴拉圭瓜拉尼",
+  BOB: "玻利维亚诺",
+  GTQ: "危地马拉格查尔",
+  DOP: "多米尼加比索",
+  JMD: "牙买加元",
+  TTD: "特立尼达和多巴哥元",
+  BBD: "巴巴多斯元",
+  BSD: "巴哈马元",
+  XAF: "中非法郎",
+  XOF: "西非法郎",
+  XPF: "太平洋法郎",
+  XCD: "东加勒比元",
+  GHS: "加纳塞地",
+  ZMW: "赞比亚克瓦查",
+  UGX: "乌干达先令",
+  TZS: "坦桑尼亚先令",
+  AOA: "安哥拉宽扎",
+  MZN: "莫桑比克梅蒂卡尔",
+  ETB: "埃塞俄比亚比尔",
+  DZD: "阿尔及利亚第纳尔",
+  TND: "突尼斯第纳尔",
+  LYD: "利比亚第纳尔",
+  IQD: "伊拉克第纳尔",
+  IRR: "伊朗里亚尔",
+  JOD: "约旦第纳尔",
+  LBP: "黎巴嫩镑",
+  SYP: "叙利亚镑",
+  YER: "也门里亚尔",
+  AFN: "阿富汗尼",
+  KZT: "哈萨克斯坦坚戈",
+  UZS: "乌兹别克斯坦索姆",
+  AZN: "阿塞拜疆马纳特",
+  GEL: "格鲁吉亚拉里",
+  AMD: "亚美尼亚德拉姆",
+  BYN: "白俄罗斯卢布",
+  MDL: "摩尔多瓦列伊",
+  RSD: "塞尔维亚第纳尔",
+  MKD: "北马其顿第纳尔",
+  ALL: "阿尔巴尼亚列克",
+  BAM: "波黑可兑换马克",
+  MNT: "蒙古图格里克",
+  BTN: "不丹努扎姆",
+  MVR: "马尔代夫拉菲亚",
+  SCR: "塞舌尔卢比",
+  MUR: "毛里求斯卢比",
+  BWP: "博茨瓦纳普拉",
+  NAD: "纳米比亚元",
+  SZL: "斯威士兰里兰吉尼",
+  LSL: "莱索托洛蒂",
+  MWK: "马拉维克瓦查",
+  RWF: "卢旺达法郎",
+  BIF: "布隆迪法郎",
+  DJF: "吉布提法郎",
+  ERN: "厄立特里亚纳克法",
+  SOS: "索马里先令",
+  SDG: "苏丹镑",
+  SSP: "南苏丹镑",
+  CDF: "刚果法郎",
+  GMD: "冈比亚达拉西",
+  GNF: "几内亚法郎",
+  LRD: "利比里亚元",
+  SLL: "塞拉利昂利昂",
+  MRU: "毛里塔尼亚乌吉亚",
+  CVE: "佛得角埃斯库多",
+  STN: "圣多美多布拉",
+  KMF: "科摩罗法郎",
+  MGA: "马达加斯加阿里亚里",
+  TOP: "汤加潘加",
+  WST: "萨摩亚塔拉",
+  VUV: "瓦努阿图瓦图",
+  SBD: "所罗门群岛元",
+  SRD: "苏里南元",
+  GYD: "圭亚那元",
+  BZD: "伯利兹元",
+  HNL: "洪都拉斯伦皮拉",
+  NIO: "尼加拉瓜科多巴",
+  CRC: "哥斯达黎加科朗",
+  PAB: "巴拿马巴波亚",
+  CUP: "古巴比索",
+  HTG: "海地古德",
+  AWG: "阿鲁巴弗罗林",
+  ANG: "荷属安的列斯盾",
+  FKP: "福克兰群岛镑",
+  GIP: "直布罗陀镑",
+  SHP: "圣赫勒拿镑",
+  KGS: "吉尔吉斯斯坦索姆",
+  TJS: "塔吉克斯坦索莫尼",
+  TMT: "土库曼斯坦马纳特",
+  KPW: "朝鲜元",
+  GGP: "根西镑",
+  IMP: "马恩岛镑",
+  JEP: "泽西镑",
+};
+
+const FLAG_FILES = {
+  USD: "United_States",
+  EUR: "European_Union",
+  GBP: "United_Kingdom",
+  AUD: "Australia",
+  CAD: "Canada",
+  CHF: "Switzerland",
+  AED: "United_Arab_Emirates",
+  MYR: "Malasya",
+  CNY: "China",
+  HKD: "Hong_Kong",
+  JPY: "Japan",
+  KRW: "South_Korea",
+  THB: "Thailand",
+  SGD: "Singapore",
+  NZD: "New_Zealand",
+  TWD: "Taiwan",
+  MOP: "Macao",
+  PHP: "Philippines",
+  IDR: "Indonesia",
+  VND: "Vietnam",
+  INR: "India",
+  RUB: "Russia",
+  TRY: "Turkey",
+  BRL: "Brazil",
+  MXN: "Mexico",
+  ZAR: "South_Africa",
+  PLN: "Republic_Of_Poland",
+  SEK: "Sweden",
+  NOK: "Norway",
+  DKK: "Denmark",
+  CZK: "Czech_Republic",
+  HUF: "Hungary",
+  ILS: "Israel",
+  SAR: "Saudi_Arabia",
+  QAR: "Qatar",
+  KWD: "Kuwait",
+  BHD: "Bahrain",
+  OMR: "Oman",
+  EGP: "Egypt",
+  NGN: "Nigeria",
+  KES: "Kenya",
+  MAD: "Morocco",
+  ARS: "Argentina",
+  CLP: "Chile",
+  COP: "Colombia",
+  PEN: "Peru",
+  UAH: "Ukraine",
+  RON: "Romania",
+  BGN: "Bulgaria",
+  ISK: "Iceland",
+  PKR: "Pakistan",
+  BDT: "Bangladesh",
+  LKR: "Sri_Lanka",
+  NPR: "Nepal",
+  MMK: "Myanmar",
+  KHR: "Cambodia",
+  LAK: "Laos",
+  BND: "Brunei",
+  FJD: "Fiji",
+  PGK: "Papua_New_Guinea",
+  UYU: "Uruguay",
+  PYG: "Paraguay",
+  BOB: "Bolivia",
+  GTQ: "Guatemala",
+  DOP: "Dominican_Republic",
+  JMD: "Jamaica",
+  TTD: "Trinidad_And_Tobago",
+  BSD: "Bahamas",
+  GHS: "Ghana",
+  ZMW: "Zambia",
+  UGX: "Uganda",
+  TZS: "Tanzania",
+  AOA: "Angola",
+  MZN: "Mozambique",
+  ETB: "Ethiopia",
+  DZD: "Algeria",
+  TND: "Tunisia",
+  LYD: "Libya",
+  IQD: "Iraq",
+  IRR: "Iran",
+  JOD: "Jordan",
+  LBP: "Lebanon",
+  SYP: "Syria",
+  YER: "Yemen",
+  AFN: "Afghanistan",
+  KZT: "Kazakhstan",
+  UZS: "Uzbekistn",
+  AZN: "Azerbaijan",
+  GEL: "Georgia",
+  AMD: "Armenia",
+  BYN: "Belarus",
+  MDL: "Moldova",
+  RSD: "Serbia",
+  MKD: "Republic_Of_Macedonia",
+  ALL: "Albania",
+  BAM: "Bosnia_And_Herzegovina",
+  MNT: "Mongolia",
+  BTN: "Bhutan",
+  MVR: "Maldives",
+  SCR: "Seychelles",
+  MUR: "Mauritius",
+  BWP: "Botswana",
+  NAD: "Namibia",
+  SZL: "Swaziland",
+  MWK: "Malawi",
+  RWF: "Rwanda",
+  BIF: "Burundi",
+  DJF: "Djibouti",
+  SOS: "Somalia",
+  SDG: "Sudan",
+  SSP: "South_Sudan",
+  CDF: "Democratic_Republic_Of_Congo",
+  GMD: "Gambia",
+  GNF: "Guinea",
+  LRD: "Liberia",
+  CVE: "Cape_Verde",
+  KMF: "Comoros",
+  MGA: "Madagascar",
+  TOP: "Tonga",
+  WST: "Samoa",
+  VUV: "Vanuatu",
+  SBD: "Solomon_Islands",
+  SRD: "Suriname",
+  GYD: "Guyana",
+  BZD: "Belize",
+  HNL: "Honduras",
+  NIO: "Nicaragua",
+  CRC: "Costa_Rica",
+  PAB: "Panama",
+  CUP: "Cuba",
+  HTG: "Haiti",
+  AWG: "Aruba",
+  FKP: "Falkland_Islands",
+  GIP: "Gibraltar",
+  KGS: "Kyrgyzstan",
+  TJS: "Tajikistan",
+  TMT: "Turkmenistan",
+  KPW: "North_Korea",
+  IMP: "Isle_Of_Man",
+  JEP: "Jersey"
+};
+const FLAG_PACK =
+  "https://raw.githubusercontent.com/IBL3ND/module/refs/heads/main/FX_Flags.json";
+
+const FLAG_SPECIAL = {
+  EUR: "🇪🇺",
+  XAF: "🌍",
+  XOF: "🌍",
+  XPF: "🌏",
+  XCD: "🌎",
+  GGP: "🇬🇬",
+  IMP: "🇮🇲",
+  JEP: "🇯🇪"
+};
+
+function flagOf(code) {
+  if (FLAG_SPECIAL[code]) return FLAG_SPECIAL[code];
+  const cc = code.slice(0, 2);
+  if (!/^[A-Z]{2}$/.test(cc)) return "💱";
+  return String.fromCodePoint(0x1F1E6 + cc.charCodeAt(0) - 65, 0x1F1E6 + cc
+    .charCodeAt(1) - 65);
 }
 
-function getColors(isGlass) {
-  return {
-    bg: isGlass ?
-      {
-        light: "rgba(255,255,255,0.25)",
-        dark: "rgba(0,0,0,0.25)"
-      } :
-      {
-        light: "#FFFFFF",
-        dark: "#2C2C2E"
-      },
-    title: isGlass ?
-      {
-        light: "#1A1A1A",
-        dark: "#FFFFFF"
-      } :
-      {
-        light: "#000000",
-        dark: "#FFFFFF"
-      },
-    label: isGlass ?
-      {
-        light: "#1A1A1A",
-        dark: "#FFFFFF"
-      } :
-      {
-        light: "#1C1C1E",
-        dark: "#EBEBF5CC"
-      },
-    value: isGlass ?
-      {
-        light: "#1A1A1A",
-        dark: "#FFFFFF"
-      } :
-      {
-        light: "#BF5900",
-        dark: "#FFD60A"
-      },
-    secondary: isGlass ?
-      {
-        light: "rgba(0,0,0,0.6)",
-        dark: "rgba(255,255,255,0.7)"
-      } :
-      {
-        light: "#86868B",
-        dark: "#636366"
-      },
+export default async function(ctx) {
+  const safeCtx = ctx || {};
+  const env = safeCtx.env || {};
+  const base = String(env.BASE || "CNY").trim().toUpperCase() || "CNY";
+  const amount = parseFloat(env.AMOUNT) > 0 ? parseFloat(env.AMOUNT) : 100;
+  const codes = String(env.CURRENCIES || "USD,EUR,GBP,AUD,CAD,CHF,AED,MYR")
+    .toUpperCase().split(/[\s,，、;；]+/).filter(Boolean);
+  const family = safeCtx.widgetFamily || "systemMedium";
+  const isSmall = family === "systemSmall";
+  const isLarge = family === "systemLarge" || family === "systemExtraLarge";
+  const maxCount = isSmall ? 4 : isLarge ? 12 : 8;
+  const list = codes.slice(0, maxCount);
+
+  const COLORS = {
+    bg: {
+      light: "#FFFFFF",
+      dark: "#1C1C1E"
+    },
+    title: {
+      light: "#1A1A1A",
+      dark: "#FFFFFF"
+    },
+    secondary: {
+      light: "#8E8E93",
+      dark: "#98989F"
+    },
+    pillBg: {
+      light: "#34C75926",
+      dark: "#30D15833"
+    },
+    pillText: {
+      light: "#34A853",
+      dark: "#7FCB9B"
+    },
     error: {
       light: "#FF3B30",
       dark: "#FF453A"
     },
-    divider: isGlass ?
-      {
-        light: "rgba(0,0,0,0.1)",
-        dark: "rgba(255,255,255,0.2)"
-      } :
-      {
-        light: "#00000010",
-        dark: "#FFFFFF18"
-      },
   };
-}
 
-export default async function(ctx) {
-  const isGlass = getStyleMode(ctx) === 'glass';
-  const COLORS = getColors(isGlass);
-  const family = ctx.widgetFamily;
-
-  const allCurrencies = [{
-      code: "USD",
-      label: "USD",
-      unit: 1,
-      flag: "🇺🇸"
-    },
-    {
-      code: "EUR",
-      label: "EUR",
-      unit: 1,
-      flag: "🇪🇺"
-    },
-    {
-      code: "GBP",
-      label: "GBP",
-      unit: 1,
-      flag: "🇬🇧"
-    },
-    {
-      code: "HKD",
-      label: "HKD",
-      unit: 1,
-      flag: "🇭🇰"
-    },
-    {
-      code: "JPY",
-      label: "JPY(100)",
-      unit: 100,
-      flag: "🇯🇵"
-    },
-    {
-      code: "KRW",
-      label: "KRW(1000)",
-      unit: 1000,
-      flag: "🇰🇷"
-    },
-    {
-      code: "THB",
-      label: "THB",
-      unit: 1,
-      flag: "🇹🇭"
+  const bgGradient = {
+    type: "linear",
+    colors: [{
+        light: "#FFFFFF00",
+        dark: "#2C2C2E00"
+      },
+      {
+        light: "#FFFFFF00",
+        dark: "#2C2C2E00"
+      },
+    ],
+    stops: [0, 1],
+    startPoint: {
+      x: 0,
+      y: 0
+    },
+    endPoint: {
+      x: 0,
+      y: 1
     },
-  ];
+  };
 
-  // 磨砂玻璃底：直接赋值
   function widgetWithBg(extra) {
-    const w = Object.assign({
+    return Object.assign({
       type: "widget",
-      backgroundColor: COLORS.bg
+      backgroundGradient: bgGradient
     }, extra);
-    return w;
   }
 
-  // 📱 弹性适配参数（仅内部计算，不影响视觉布局）
-  const adapt = {
-    // 根据机型宽度动态计算比例（单位：pt）
-    getFlexRatio: (baseFlex, minWidth = 320, maxWidth = 430) => {
-      const screen = ctx.widgetFamily === "systemSmall" ? 320 : (ctx
-        .widgetFamily === "systemMedium" ? 375 : 430);
-      const ratio = (screen - minWidth) / (maxWidth - minWidth);
-      return baseFlex * (0.9 + ratio * 0.2); // 浮动范围 0.9~1.1 倍
-    },
-    // 动态字体缩放系数
-    getMinScale: () => ctx.widgetFamily === "systemSmall" ? 0.75 : 0.8,
-  };
-
-  function errorWidget(msg) {
+  let rates = null;
+  let updateText = "";
+  let dateText = "";
+  let dataDate = null;
+  try {
+    try {
+      const resp = await safeCtx.http.get(
+        "https://api.coinbase.com/v2/exchange-rates?currency=" + base, {
+          timeout: 8000
+        });
+      const data = await resp.json();
+      const r = data && data.data && data.data.rates;
+      if (!r || !list.some((c) => c === base || r[c])) throw new Error(
+        "Coinbase 异常");
+      rates = {};
+      Object.keys(r).forEach((k) => {
+        rates[k] = parseFloat(r[k]);
+      });
+      dataDate = new Date();
+    } catch (e1) {
+      const resp = await safeCtx.http.get(
+        "https://open.er-api.com/v6/latest/" + base, {
+          timeout: 8000
+        });
+      const data = await resp.json();
+      if (data.result !== "success" || !data.rates) throw new Error("API 异常");
+      rates = data.rates;
+      dataDate = data.time_last_update_utc ? new Date(data
+        .time_last_update_utc) : new Date();
+    }
+    const d = dataDate;
+    const parts = new Intl.DateTimeFormat("zh-CN", {
+      month: "2-digit",
+      day: "2-digit",
+      hour: "2-digit",
+      minute: "2-digit",
+      hour12: false,
+      timeZone: "Asia/Shanghai",
+    }).formatToParts(d);
+    const get = (t) => (parts.find((p) => p.type === t) || {}).value || "";
+    updateText = "更新于 " + get("month") + "-" + get("day");
+    dateText = get("month") + "-" + get("day");
+  } catch (e) {
     return widgetWithBg({
       padding: 14,
-      gap: 6,
+      gap: 2,
       children: [{
           type: "text",
-          text: "加载失败",
+          text: "汇率加载失败",
           font: {
             size: "headline",
             weight: "bold"
@@ -157,7 +450,7 @@
         },
         {
           type: "text",
-          text: msg,
+          text: String((e && e.message) || "网络请求失败"),
           font: {
             size: "caption1"
           },
@@ -168,459 +461,315 @@
     });
   }
 
-  // ① 先读上次快照和时间戳
-  let prevSnapshot = {};
-  let prevTimestamp = "";
-  try {
-    prevSnapshot = ctx.storage.getJSON("rate_snapshot") || {};
-    prevTimestamp = ctx.storage.get("rate_timestamp") || "";
-  } catch {}
-
-  // ② 请求今日数据
-  let rates, updateTime, updateTimestamp;
-  try {
-    const resp = await ctx.http.get("https://open.er-api.com/v6/latest/CNY", {
-      timeout: 8000
-    });
-    const data = await resp.json();
-    if (data.result !== "success") throw new Error("API 异常");
-    rates = data.rates;
-    updateTimestamp = String(data.time_last_update_unix || Date.now());
-    if (data.time_last_update_utc) {
-      const d = new Date(data.time_last_update_utc);
-      updateTime = d.toLocaleTimeString("zh-CN", {
-        hour: "2-digit",
-        minute: "2-digit",
-        timeZone: "Asia/Shanghai",
-      });
-    }
-  } catch (e) {
-    return errorWidget(e.message || "网络请求失败");
-  }
-
-  function getRate(code, unit) {
+  function valueOf(code) {
+    if (code === base) return amount;
     const r = rates[code];
     if (!r) return null;
-    const val = unit / r;
-    return val >= 1 ? val.toFixed(2) : val.toFixed(4);
+    return amount / r;
   }
 
-  // ③ 计算当前快照
-  const currentSnapshot = {};
-  allCurrencies.forEach((c) => {
-    const r = getRate(c.code, c.unit);
-    if (r) currentSnapshot[c.code] = r;
-  });
-
-  // ④ 时间戳变化时才更新快照
-  try {
-    if (updateTimestamp && updateTimestamp !== prevTimestamp) {
-      ctx.storage.setJSON("rate_snapshot", currentSnapshot);
-      ctx.storage.set("rate_timestamp", updateTimestamp);
-    }
-  } catch {}
-
-  // ⑤ 趋势计算
-  function getTrend(code) {
-    const cur = parseFloat(currentSnapshot[code]);
-    const prev = parseFloat(prevSnapshot[code]);
-    if (isNaN(cur) || isNaN(prev)) return "flat";
-    if (cur > prev + 0.00001) return "up";
-    if (cur < prev - 0.00001) return "down";
-    return "flat";
+  function fmt(v) {
+    if (v === null || !isFinite(v)) return "--";
+    if (v >= 100) return v.toFixed(2);
+    if (v >= 1) return v.toFixed(3);
+    return v.toFixed(4);
   }
 
-  function trendIcon(trend) {
-    if (trend === "up") return "▲";
-    if (trend === "down") return "▼";
-    return "";
-  }
 
-  function trendColor(trend) {
-    if (trend === "up") return {
-      light: "#34C759",
-      dark: "#30D158"
-    };
-    if (trend === "down") return {
-      light: "#FF3B30",
-      dark: "#FF6B35"
-    };
-    return {
-      light: "#86868B",
-      dark: "#636366"
+  if (family.startsWith("accessory")) {
+    const SUB = {
+      light: "#FFFFFFB3",
+      dark: "#FFFFFFB3"
     };
-  }
-
-  // 分隔线颜色适配
-  const hDivider = {
-    type: "stack",
-    height: 1,
-    backgroundColor: COLORS.divider
-  };
-  const vDivider = {
-    type: "stack",
-    width: 1,
-    backgroundColor: COLORS.divider
-  };
-
-  // ── Small ────────────────────────────────────────────────
-  if (family === "systemSmall") {
-    const rows = allCurrencies.map((c) => {
-      const rate = getRate(c.code, c.unit);
-      const trend = getTrend(c.code);
-      const flexBase = adapt.getFlexRatio(1); // 动态 flex 系数
-
+    const refresh = new Date(Date.now() + 30 * 60 * 1000).toISOString();
+    const c1 = list[0];
+    if (family === "accessoryInline") {
       return {
-        type: "stack",
-        direction: "row",
-        alignItems: "center",
-        flex: 1, // ✅ 弹性占宽
-        gap: 2, // ✅ 小间距适配小屏
-        children: [
-          // 🚩 国旗：固定最小宽度 + 弹性
+        type: "widget",
+        refreshAfter: refresh,
+        children: [{
+          type: "text",
+          text: c1 + " " + fmt(valueOf(c1)) + " " + base,
+          font: {
+            size: "caption1",
+            weight: "medium"
+          },
+          maxLines: 1,
+          minScale: 0.5
+        }, ]
+      };
+    }
+    if (family === "accessoryCircular") {
+      return {
+        type: "widget",
+        padding: 2,
+        refreshAfter: refresh,
+        children: [{
+            type: "spacer"
+          },
           {
             type: "text",
-            text: c.flag,
+            text: c1,
             font: {
-              size: "caption1"
+              size: "caption2",
+              weight: "medium"
             },
-            width: 22,
-            minScale: adapt.getMinScale(),
+            textColor: SUB,
+            textAlign: "center",
+            maxLines: 1
           },
-          // 🏷️ 标签：弹性拉伸 + 自动省略
           {
             type: "text",
-            text: c.label,
+            text: fmt(valueOf(c1)),
             font: {
-              size: "caption1",
-              weight: "medium"
+              size: "headline",
+              weight: "bold"
             },
-            textColor: COLORS.label,
-            flex: flexBase * 1.2, // ✅ 动态 flex 比例
+            textAlign: "center",
             maxLines: 1,
-            minScale: adapt.getMinScale(),
-            truncationMode: "tail", // ✅ 超长自动省略
+            minScale: 0.5
           },
-          // 💰 数值：右对齐 + 弹性 + 自动缩放
           {
             type: "text",
-            text: rate ? `¥${rate}` : "--",
+            text: base,
             font: {
-              size: "caption1",
-              weight: "semibold"
+              size: "caption2"
             },
-            textColor: COLORS.value,
-            flex: flexBase,
-            textAlign: "right",
-            maxLines: 1,
-            minScale: adapt.getMinScale() * 0.95,
-            truncationMode: "tail",
+            textColor: SUB,
+            textAlign: "center",
+            maxLines: 1
           },
-          // 📈 趋势：条件渲染 + 固定宽度
-          ...(trend !== "flat" ? [{
-              type: "spacer",
-              length: 2
-            },
-            {
-              type: "text",
-              text: trendIcon(trend),
-              font: {
-                size: 8
-              },
-              textColor: trendColor(trend),
-              width: 10,
-              minScale: adapt.getMinScale(),
-            },
-          ] : []),
-        ],
+          {
+            type: "spacer"
+          },
+        ]
       };
-    });
-
-    return widgetWithBg({
-      padding: [12, 14, 10, 14],
-      gap: 0,
-      refreshAfter: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
+    }
+    const line = (code) => ({
+      type: "stack",
+      direction: "row",
+      alignItems: "center",
+      gap: 4,
       children: [{
-          type: "stack",
-          direction: "row",
-          alignItems: "center",
-          gap: 5,
-          children: [{
-              type: "image",
-              src: "sf-symbol:banknote.fill",
-              color: {
-                light: "#BF5900",
-                dark: "#FF9F0A"
-              },
-              width: 14,
-              height: 14
-            },
-            {
-              type: "text",
-              text: "汇率 (CNY)",
-              font: {
-                size: "subheadline",
-                weight: "bold"
-              },
-              textColor: COLORS.title,
-              flex: 1, // ✅ 标题弹性占宽
-              maxLines: 1,
-              minScale: 0.85,
-            },
-          ],
-        },
-        {
-          type: "spacer",
-          length: 4
+          type: "text",
+          text: code,
+          font: {
+            size: "caption2",
+            weight: "medium"
+          },
+          textColor: SUB,
+          maxLines: 1
         },
         {
-          type: "stack",
-          direction: "column",
-          flex: 1, // ✅ 列表区域弹性填充
-          gap: 0,
-          children: rows,
-          justifyContent: "spaceBetween", // ✅ 均匀分布行高
+          type: "spacer"
         },
         {
           type: "text",
-          text: updateTime ? `更新于 ${updateTime}` : "获取中...",
+          text: fmt(valueOf(code)),
           font: {
-            size: "caption2"
+            size: "caption1",
+            weight: "bold"
           },
-          textColor: COLORS.secondary,
           maxLines: 1,
-          minScale: 0.9,
-          textAlign: "right", // ✅ 时间右对齐
+          minScale: 0.6
         },
       ],
     });
+    return {
+      type: "widget",
+      padding: [2, 4, 2, 4],
+      gap: 2,
+      refreshAfter: refresh,
+      children: list.slice(0, 3).map(line)
+    };
   }
 
-  // ── Medium / Large ───────────────────────────────────────
-  const mainCurrency = {
-    code: "USD",
-    label: "美元",
-    unit: 1,
-    flag: "🇺🇸"
-  };
-  const gridCurrencies = [{
-      code: "HKD",
-      label: "HKD",
-      unit: 1,
-      flag: "🇭🇰"
-    },
-    {
-      code: "EUR",
-      label: "EUR",
-      unit: 1,
-      flag: "🇪🇺"
-    },
-    {
-      code: "JPY",
-      label: "JPY",
-      unit: 1,
-      flag: "🇯🇵"
-    },
-    {
-      code: "GBP",
-      label: "GBP",
-      unit: 1,
-      flag: "🇬🇧"
-    },
-    {
-      code: "KRW",
-      label: "KRW",
-      unit: 100,
-      flag: "🇰🇷"
-    },
-    {
-      code: "THB",
-      label: "THB",
-      unit: 1,
-      flag: "🇹🇭"
-    },
-  ];
-
-  const mainRate = getRate(mainCurrency.code, mainCurrency.unit);
-  const mainTrend = getTrend(mainCurrency.code);
-
-  function makeCell(c) {
-    const rate = getRate(c.code, c.unit);
-    const trend = getTrend(c.code);
-    const unitLabel = c.unit > 1 ? `${c.flag} ${c.unit} ${c.label}` :
-      `${c.flag} 1 ${c.label}`;
-    const flexBase = adapt.getFlexRatio(1);
+  const flagSrc = {};
+  const missing = [];
+  list.forEach((code) => {
+    if (!FLAG_FILES[code]) return;
+    const cached = safeCtx.storage && safeCtx.storage.get("flag_" + code);
+    if (cached) flagSrc[code] = cached;
+    else missing.push(code);
+  });
+  if (missing.length) {
+    try {
+      const resp = await safeCtx.http.get(FLAG_PACK, {
+        timeout: 15000
+      });
+      const pack = await resp.json();
+      missing.forEach((code) => {
+        if (pack[code]) {
+          flagSrc[code] = pack[code];
+          if (safeCtx.storage) safeCtx.storage.set("flag_" + code, pack[
+            code]);
+        }
+      });
+    } catch (e) {}
+  }
 
+  function cell(code) {
+    const name = NAMES[code] || code;
     return {
       type: "stack",
       direction: "row",
       alignItems: "center",
-      flex: 1, // ✅ 单元格弹性占宽
-      gap: 0,
-      children: [{
-          type: "text",
-          text: unitLabel,
-          font: {
-            size: "footnote",
-            weight: "regular"
-          },
-          textColor: COLORS.label,
-          flex: flexBase * 5, // ✅ 动态 flex 比例（保持原 5:1:4）
-          maxLines: 1,
-          minScale: adapt.getMinScale(),
-          truncationMode: "tail",
-        },
+      flex: 1,
+      gap: 2,
+      children: [
+        flagSrc[code] ?
+        {
+          type: "image",
+          src: flagSrc[code],
+          width: isSmall ? 30 : 34,
+          height: isSmall ? 30 : 34
+        } :
         {
           type: "text",
-          text: "=",
+          text: flagOf(code),
           font: {
-            size: "footnote"
+            size: isSmall ? 22 : 24
           },
-          textColor: COLORS.secondary,
-          flex: flexBase,
-          textAlign: "center",
-          maxLines: 1,
-          minScale: adapt.getMinScale(),
+          width: isSmall ? 30 : 34,
+          maxLines: 1
         },
         {
           type: "stack",
-          direction: "row",
-          alignItems: "center",
-          flex: flexBase * 4,
-          gap: 2,
-          justifyContent: "flexEnd", // ✅ 数值区域右对齐
+          direction: "column",
+          alignItems: "start",
+          width: isSmall ? 62 : 60,
+          gap: 1,
           children: [{
-              type: "spacer"
+              type: "stack",
+              direction: "row",
+              children: [{
+                  type: "text",
+                  text: name,
+                  font: {
+                    size: isSmall ? 14 : 15,
+                    weight: "semibold"
+                  },
+                  textColor: COLORS.title,
+                  maxLines: 1,
+                  minScale: 0.55
+                },
+                {
+                  type: "spacer"
+                },
+              ]
             },
             {
-              type: "text",
-              text: rate ? `¥${rate}` : "--",
-              font: {
-                size: "footnote",
-                weight: "semibold"
-              },
-              textColor: COLORS.value,
-              maxLines: 1,
-              minScale: adapt.getMinScale() * 0.9,
-              textAlign: "right",
-              truncationMode: "tail",
+              type: "stack",
+              direction: "row",
+              children: [{
+                  type: "text",
+                  text: amount + " " + code,
+                  font: {
+                    size: 11
+                  },
+                  textColor: COLORS.secondary,
+                  maxLines: 1,
+                  minScale: 0.7
+                },
+                {
+                  type: "spacer"
+                },
+              ]
             },
-            ...(trend !== "flat" ? [{
-              type: "text",
-              text: trendIcon(trend),
-              font: {
-                size: "caption2"
-              },
-              textColor: trendColor(trend),
-              minScale: adapt.getMinScale(),
-            }] : []),
           ],
         },
-      ],
-    };
-  }
-
-  const gridRows = [];
-  for (let i = 0; i < gridCurrencies.length; i += 2) {
-    if (i > 0) gridRows.push(hDivider);
-    gridRows.push({
-      type: "stack",
-      direction: "row",
-      alignItems: "center",
-      flex: 1, // ✅ 整行弹性
-      gap: 0,
-      children: [{
-          type: "stack",
-          flex: 1,
-          children: [makeCell(gridCurrencies[i])]
-        },
         {
-          type: "spacer",
-          length: 6
-        },
-        vDivider,
-        {
-          type: "spacer",
-          length: 6
-        },
-        {
-          type: "stack",
+          type: "text",
+          text: fmt(valueOf(code)),
+          font: {
+            size: isSmall ? 19 : 20,
+            weight: "bold"
+          },
+          textColor: COLORS.title,
           flex: 1,
-          children: [makeCell(gridCurrencies[i + 1])]
+          maxLines: 1,
+          minScale: 0.6,
+          textAlign: "right",
         },
       ],
-    });
+    };
+  }
+
+  const rows = [];
+  if (isSmall) {
+    list.forEach((code) => rows.push(cell(code)));
+  } else {
+    for (let i = 0; i < list.length; i += 2) {
+      const pair = [cell(list[i])];
+      if (list[i + 1]) pair.push(cell(list[i + 1]));
+      else pair.push({
+        type: "stack",
+        flex: 1,
+        children: []
+      });
+      rows.push({
+        type: "stack",
+        direction: "row",
+        alignItems: "center",
+        flex: 1,
+        gap: 12,
+        children: pair
+      });
+    }
   }
 
   return widgetWithBg({
-    padding: [10, 14, 10, 14],
-    gap: 6,
-    refreshAfter: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
+    padding: isSmall ? [12, 14, 12, 14] : [12, 14, 12, 14],
+    gap: isSmall ? 8 : 6,
+    refreshAfter: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
     children: [{
-        type: "text",
-        text: "汇率看板（人民币 / 单位）",
-        font: {
-          size: "caption2"
-        },
-        textColor: COLORS.secondary,
-        maxLines: 1,
-        minScale: 0.9,
-      },
-      {
         type: "stack",
         direction: "row",
         alignItems: "center",
-        gap: 6,
         children: [{
-            type: "text",
-            text: mainCurrency.flag,
-            font: {
-              size: "title3"
-            },
-            minScale: 0.85
+            type: "stack",
+            direction: "row",
+            backgroundColor: COLORS.pillBg,
+            borderRadius: 999,
+            padding: [3, 10, 3, 10],
+            children: [{
+              type: "text",
+              text: isSmall ? dateText : updateText,
+              font: {
+                size: 12
+              },
+              textColor: COLORS.pillText,
+              maxLines: 1
+            }, ],
           },
           {
-            type: "text",
-            text: `国际${mainCurrency.label} ¥${mainRate || "--"}`,
-            font: {
-              size: "title3",
-              weight: "bold"
-            },
-            textColor: COLORS.title,
-            flex: 1, // ✅ 主汇率文字弹性占宽
-            maxLines: 1,
-            minScale: 0.7,
-            truncationMode: "tail",
+            type: "spacer"
           },
-          ...(mainTrend !== "flat" ? [{
-            type: "text",
-            text: trendIcon(mainTrend),
-            font: {
-              size: "caption2"
-            },
-            textColor: trendColor(mainTrend),
-            minScale: 0.9,
-          }] : []),
           {
-            type: "date",
-            date: new Date().toISOString(),
-            format: "time",
-            font: {
-              size: "caption1"
-            },
-            textColor: COLORS.secondary,
-            minScale: 0.9,
+            type: "stack",
+            direction: "row",
+            backgroundColor: COLORS.pillBg,
+            borderRadius: 999,
+            padding: [3, 10, 3, 10],
+            children: [{
+              type: "text",
+              text: base,
+              font: {
+                size: 12,
+                weight: "bold"
+              },
+              textColor: COLORS.pillText,
+              maxLines: 1
+            }, ],
           },
         ],
       },
-      hDivider,
       {
         type: "stack",
         direction: "column",
-        flex: 1, // ✅ 网格区域弹性填充剩余高度
-        gap: 0,
-        justifyContent: "spaceBetween", // ✅ 均匀分布行高
-        children: gridRows,
+        flex: 1,
+        gap: isSmall ? 8 : 4,
+        children: rows
       },
     ],
   });

```
</details>
- 原始 res/source/ZenmoFeiShi/config/hlwxx_remove_ads.snippet · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,14 +1,14 @@
 #!name = 黑料不打烊净化
 #!author = TG@ZenMoFiShi
-#!update = 2026-12-22
-#!desc = heiliao.com 2026-12 改版适配：关闭 SSP 广告层与广告 SDK，清空 PGX 信息流/详情页/悬浮轮播广告，关闭底部弹窗与首页广告弹窗，隐藏「添加到主屏幕」横幅，清空播放器前后贴与暂停广告，屏蔽统计与广告埋点
+#!update = 2026-12-24
+#!desc = heiliao.com 2026-12 改版适配：关闭 SSP 广告层与广告 SDK，清空 PGX 信息流/详情页/悬浮轮播广告，关闭底部弹窗与首页广告弹窗，隐藏「添加到主屏幕」横幅，清空播放器前后贴与暂停广告，关闭双旦悬浮/弹窗，去除底部FAQ与官方入口文案及文章页官网入口推荐块，屏蔽统计与广告埋点
 
-^https?:\/\/(?:www\.)?(?:heiliao|hlwxx|hlwj\d*|hlcx\d*)\.com\/(?:api\/ssp\/config|html\/pgx-feed\.json|html\/popup-feed\.json|index\/popup_gate)(?:\?.*)?$ url request-header (\r\n)Accept-Encoding:.+(\r\n) request-header $1Accept-Encoding: identity$2
-^https?:\/\/(?:www\.)?(?:heiliao|hlwxx|hlwj\d*|hlcx\d*)\.com\/(?:api\/ssp\/config|html\/pgx-feed\.json|html\/popup-feed\.json|index\/popup_gate)(?:\?.*)?$ url script-response-body https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/hlwxx_remove_ads.js?v=2.1.0
+^https?:\/\/(?:www\.)?(?:heiliao|hlwxx|hlwj\d*|hlcx\d*)\.com\/(?:api\/ssp\/config|api\/shuangdan\/config|html\/pgx-feed\.json|html\/popup-feed\.json|index\/popup_gate)(?:\?.*)?$ url request-header (\r\n)Accept-Encoding:.+(\r\n) request-header $1Accept-Encoding: identity$2
+^https?:\/\/(?:www\.)?(?:heiliao|hlwxx|hlwj\d*|hlcx\d*)\.com\/(?:api\/ssp\/config|api\/shuangdan\/config|html\/pgx-feed\.json|html\/popup-feed\.json|index\/popup_gate)(?:\?.*)?$ url script-response-body https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/hlwxx_remove_ads.js?v=2.2.0
 ^https?:\/\/(?:www\.)?(?:heiliao|hlwxx|hlwj\d*|hlcx\d*)\.com\/(?!static\/|favicon|api\/|index\/|uploads\/|html\/pgx-feed|html\/popup-feed) url request-header (\r\n)Accept-Encoding:.+(\r\n) request-header $1Accept-Encoding: identity$2
-^https?:\/\/(?:www\.)?(?:heiliao|hlwxx|hlwj\d*|hlcx\d*)\.com\/(?!static\/|favicon|api\/|index\/|uploads\/|html\/pgx-feed|html\/popup-feed) url script-response-body https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/hlwxx_remove_ads.js?v=2.1.0
+^https?:\/\/(?:www\.)?(?:heiliao|hlwxx|hlwj\d*|hlcx\d*)\.com\/(?!static\/|favicon|api\/|index\/|uploads\/|html\/pgx-feed|html\/popup-feed) url script-response-body https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/hlwxx_remove_ads.js?v=2.2.0
 ^https?:\/\/(?:www\.)?97baoliao\.com\/(?!usr\/|storage\/|api\/|favicon\.ico) url request-header (\r\n)Accept-Encoding:.+(\r\n) request-header $1Accept-Encoding: identity$2
-^https?:\/\/(?:www\.)?97baoliao\.com\/(?!usr\/|storage\/|api\/|favicon\.ico) url script-response-body https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/hlwxx_remove_ads.js?v=2.1.0
+^https?:\/\/(?:www\.)?97baoliao\.com\/(?!usr\/|storage\/|api\/|favicon\.ico) url script-response-body https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/hlwxx_remove_ads.js?v=2.2.0
 ^https?:\/\/(?:www\.)?97baoliao\.com\/storage\/static\/popup-feed\.json(?:\?.*)?$ url reject-dict
 ^https?:\/\/(?:www\.)?97baoliao\.com\/usr\/plugins\/AiSuite\/assets\/js\/adfloat\.js(?:\?.*)?$ url reject
 ^https?:\/\/(?:www\.)?97baoliao\.com\/usr\/themes\/Mirages\/js\/7\.10\.0\/bottom_ad_poll\.js(?:\?.*)?$ url reject

```
</details>
- 处理 res/parsed/ZenmoFeiShi/config/hlwxx_remove_ads.snippet · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,14 +1,14 @@
 #!name = 黑料不打烊净化
 #!author = TG@ZenMoFiShi
-#!update = 2026-12-22
-#!desc = heiliao.com 2026-12 改版适配：关闭 SSP 广告层与广告 SDK，清空 PGX 信息流/详情页/悬浮轮播广告，关闭底部弹窗与首页广告弹窗，隐藏「添加到主屏幕」横幅，清空播放器前后贴与暂停广告，屏蔽统计与广告埋点
+#!update = 2026-12-24
+#!desc = heiliao.com 2026-12 改版适配：关闭 SSP 广告层与广告 SDK，清空 PGX 信息流/详情页/悬浮轮播广告，关闭底部弹窗与首页广告弹窗，隐藏「添加到主屏幕」横幅，清空播放器前后贴与暂停广告，关闭双旦悬浮/弹窗，去除底部FAQ与官方入口文案及文章页官网入口推荐块，屏蔽统计与广告埋点
 
-^https?:\/\/(?:www\.)?(?:heiliao|hlwxx|hlwj\d*|hlcx\d*)\.com\/(?:api\/ssp\/config|html\/pgx-feed\.json|html\/popup-feed\.json|index\/popup_gate)(?:\?.*)?$ url request-header (\r\n)Accept-Encoding:.+(\r\n) request-header $1Accept-Encoding: identity$2
-^https?:\/\/(?:www\.)?(?:heiliao|hlwxx|hlwj\d*|hlcx\d*)\.com\/(?:api\/ssp\/config|html\/pgx-feed\.json|html\/popup-feed\.json|index\/popup_gate)(?:\?.*)?$ url script-response-body https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/hlwxx_remove_ads.js?v=2.1.0
+^https?:\/\/(?:www\.)?(?:heiliao|hlwxx|hlwj\d*|hlcx\d*)\.com\/(?:api\/ssp\/config|api\/shuangdan\/config|html\/pgx-feed\.json|html\/popup-feed\.json|index\/popup_gate)(?:\?.*)?$ url request-header (\r\n)Accept-Encoding:.+(\r\n) request-header $1Accept-Encoding: identity$2
+^https?:\/\/(?:www\.)?(?:heiliao|hlwxx|hlwj\d*|hlcx\d*)\.com\/(?:api\/ssp\/config|api\/shuangdan\/config|html\/pgx-feed\.json|html\/popup-feed\.json|index\/popup_gate)(?:\?.*)?$ url script-response-body https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/hlwxx_remove_ads.js?v=2.2.0
 ^https?:\/\/(?:www\.)?(?:heiliao|hlwxx|hlwj\d*|hlcx\d*)\.com\/(?!static\/|favicon|api\/|index\/|uploads\/|html\/pgx-feed|html\/popup-feed) url request-header (\r\n)Accept-Encoding:.+(\r\n) request-header $1Accept-Encoding: identity$2
-^https?:\/\/(?:www\.)?(?:heiliao|hlwxx|hlwj\d*|hlcx\d*)\.com\/(?!static\/|favicon|api\/|index\/|uploads\/|html\/pgx-feed|html\/popup-feed) url script-response-body https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/hlwxx_remove_ads.js?v=2.1.0
+^https?:\/\/(?:www\.)?(?:heiliao|hlwxx|hlwj\d*|hlcx\d*)\.com\/(?!static\/|favicon|api\/|index\/|uploads\/|html\/pgx-feed|html\/popup-feed) url script-response-body https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/hlwxx_remove_ads.js?v=2.2.0
 ^https?:\/\/(?:www\.)?97baoliao\.com\/(?!usr\/|storage\/|api\/|favicon\.ico) url request-header (\r\n)Accept-Encoding:.+(\r\n) request-header $1Accept-Encoding: identity$2
-^https?:\/\/(?:www\.)?97baoliao\.com\/(?!usr\/|storage\/|api\/|favicon\.ico) url script-response-body https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/hlwxx_remove_ads.js?v=2.1.0
+^https?:\/\/(?:www\.)?97baoliao\.com\/(?!usr\/|storage\/|api\/|favicon\.ico) url script-response-body https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/hlwxx_remove_ads.js?v=2.2.0
 ^https?:\/\/(?:www\.)?97baoliao\.com\/storage\/static\/popup-feed\.json(?:\?.*)?$ url reject-dict
 ^https?:\/\/(?:www\.)?97baoliao\.com\/usr\/plugins\/AiSuite\/assets\/js\/adfloat\.js(?:\?.*)?$ url reject
 ^https?:\/\/(?:www\.)?97baoliao\.com\/usr\/themes\/Mirages\/js\/7\.10\.0\/bottom_ad_poll\.js(?:\?.*)?$ url reject

```
</details>
- 原始 res/source/ZenmoFeiShi/js/forward-rank.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,28 +1,28 @@
-WidgetMetadata = {
+var WidgetMetadata = {
   id: "https://t.me/Nzmgs?rev=20260726b",
   title: "聚合实时榜单",
-  description: "聚合各平台实时榜单数据",
+  description: "Rex 实时榜单，原榜之后可继续浏览 TMDB 同类推荐",
   author: "TG@ZenMoFiShi",
   site: "https://t.me/Nzmgs",
-  version: "1.4.4",
+  version: "1.5.0",
   requiredVersion: "0.0.1",
   modules: [
-    { title: "Netflix新片榜", description: "实时获取 Netflix 新片榜真实内容", requiresWebView: false, functionName: "getNetflixNew", cacheDuration: 120, params: [] },
-    { title: "Disney+新片榜", description: "实时获取 Disney+ 新片榜真实内容", requiresWebView: false, functionName: "getDisneyNew", cacheDuration: 120, params: [] },
-    { title: "Apple TV+新片榜", description: "实时获取 Apple TV+ 新片榜真实内容", requiresWebView: false, functionName: "getAppleTvNew", cacheDuration: 120, params: [] },
-    { title: "HBOmax新片榜", description: "实时获取 HBOmax 新片榜真实内容", requiresWebView: false, functionName: "getHboNew", cacheDuration: 120, params: [] },
-    { title: "prime video新片榜", description: "实时获取 prime video 新片榜真实内容", requiresWebView: false, functionName: "getPrimeVideoNew", cacheDuration: 120, params: [] },
-    { title: "本周国剧排行榜", description: "实时获取本周国剧排行榜真实内容", requiresWebView: false, functionName: "getWeeklyDomesticDrama", cacheDuration: 120, params: [] },
-    { title: "本周美剧排行榜", description: "实时获取本周美剧排行榜真实内容", requiresWebView: false, functionName: "getWeeklyUSDrama", cacheDuration: 120, params: [] },
-    { title: "本周动漫排行榜", description: "实时获取本周动漫排行榜真实内容", requiresWebView: false, functionName: "getWeeklyAnime", cacheDuration: 120, params: [] },
-    { title: "本周电影排行榜", description: "实时获取本周电影排行榜真实内容", requiresWebView: false, functionName: "getWeeklyMovie", cacheDuration: 120, params: [] },
-    { title: "本周韩剧排行榜", description: "实时获取本周韩剧排行榜真实内容", requiresWebView: false, functionName: "getWeeklyKDrama", cacheDuration: 120, params: [] },
-    { title: "本周英剧排行榜", description: "实时获取本周英剧排行榜真实内容", requiresWebView: false, functionName: "getWeeklyUKDrama", cacheDuration: 120, params: [] },
-    { title: "本周日剧排行榜", description: "实时获取本周日剧排行榜真实内容", requiresWebView: false, functionName: "getWeeklyJDrama", cacheDuration: 120, params: [] },
-    { title: "本周泰剧排行榜", description: "实时获取本周泰剧排行榜真实内容", requiresWebView: false, functionName: "getWeeklyThaiDrama", cacheDuration: 120, params: [] },
-    { title: "本周综艺排行榜", description: "实时获取本周综艺排行榜真实内容", requiresWebView: false, functionName: "getWeeklyVariety", cacheDuration: 120, params: [] },
-    { title: "本周纪录片排行榜", description: "实时获取本周纪录片排行榜真实内容", requiresWebView: false, functionName: "getWeeklyDocumentary", cacheDuration: 120, params: [] },
-    { id: "loadResource", title: "瓜子影视播放源", description: "返回瓜子影视播放源", functionName: "loadResource", type: "stream", cacheDuration: 0, params: [] }
+    { id: "66c622dcedc8fc45e9e9135ea4ac2c23", title: "Netflix新片榜", functionName: "getNetflixNew", cacheDuration: 120, params: [{ name: "page", title: "页码", type: "page" }] },
+    { id: "a3ae172612b9654a3a712477a92dabd4", title: "Disney+新片榜", functionName: "getDisneyNew", cacheDuration: 120, params: [{ name: "page", title: "页码", type: "page" }] },
+    { id: "28a2fc3559278d63c04159fbc5a5795a", title: "Apple TV+新片榜", functionName: "getAppleTvNew", cacheDuration: 120, params: [{ name: "page", title: "页码", type: "page" }] },
+    { id: "bc148b12fb3165a3786a3dc0a99f0a7f", title: "HBOmax新片榜", functionName: "getHboNew", cacheDuration: 120, params: [{ name: "page", title: "页码", type: "page" }] },
+    { id: "5905bd308ec3cb3e934be3c77ff37fbe", title: "prime video新片榜", functionName: "getPrimeVideoNew", cacheDuration: 120, params: [{ name: "page", title: "页码", type: "page" }] },
+    { id: "d9de4e0f8c339ae7afea862e0de7a065", title: "本周国剧排行榜", functionName: "getWeeklyDomesticDrama", cacheDuration: 120, params: [{ name: "page", title: "页码", type: "page" }] },
+    { id: "66388cbdf9752be6c0364bbeceed0b76", title: "本周美剧排行榜", functionName: "getWeeklyUSDrama", cacheDuration: 120, params: [{ name: "page", title: "页码", type: "page" }] },
+    { id: "7b5c2fc563b3a1ff3fe789466d6103bc", title: "本周动漫排行榜", functionName: "getWeeklyAnime", cacheDuration: 120, params: [{ name: "page", title: "页码", type: "page" }] },
+    { id: "899fe145e105967dd48f18f31cb5929f", title: "本周电影排行榜", functionName: "getWeeklyMovie", cacheDuration: 120, params: [{ name: "page", title: "页码", type: "page" }] },
+    { id: "a6c140d5925176576e1222b0bd26d329", title: "本周韩剧排行榜", functionName: "getWeeklyKDrama", cacheDuration: 120, params: [{ name: "page", title: "页码", type: "page" }] },
+    { id: "a8e86f172ca0a6679814334b952a619e", title: "本周英剧排行榜", functionName: "getWeeklyUKDrama", cacheDuration: 120, params: [{ name: "page", title: "页码", type: "page" }] },
+    { id: "6d49f5f43eaabd32ab0fa3d7fdcbaac8", title: "本周日剧排行榜", functionName: "getWeeklyJDrama", cacheDuration: 120, params: [{ name: "page", title: "页码", type: "page" }] },
+    { id: "e81188f43dd861adf711e62e95758579", title: "本周泰剧排行榜", functionName: "getWeeklyThaiDrama", cacheDuration: 120, params: [{ name: "page", title: "页码", type: "page" }] },
+    { id: "25ab4a68178e3073eed98a6d57a037c1", title: "本周综艺排行榜", functionName: "getWeeklyVariety", cacheDuration: 120, params: [{ name: "page", title: "页码", type: "page" }] },
+    { id: "2cefe75edb67934275530d12898e9d2c", title: "本周纪录片排行榜", functionName: "getWeeklyDocumentary", cacheDuration: 120, params: [{ name: "page", title: "页码", type: "page" }] },
+    { id: "loadResource", title: "瓜子影视播放源", functionName: "loadResource", type: "stream", cacheDuration: 0, params: [] }
   ]
 };
 
@@ -894,27 +894,190 @@
   return out;
 }
 
-async function getRankByCateId(cateId, expectedTitle) {
-  const data = await privatePost("/App/NewDiscover/getList", { cateId, page: 1, pageSize: 10 });
-  if (data.name !== expectedTitle) throw new Error(`标题与接口内容不一致：期望 ${expectedTitle}，实际 ${data.name}`);
-  return await mapRankItems(data);
-}
-
-async function getNetflixNew() { return getRankByCateId(2, "Netflix新片榜"); }
-async function getDisneyNew() { return getRankByCateId(3, "Disney+新片榜"); }
-async function getAppleTvNew() { return getRankByCateId(5, "Apple TV+新片榜"); }
-async function getHboNew() { return getRankByCateId(4, "HBOmax新片榜"); }
-async function getPrimeVideoNew() { return getRankByCateId(6, "prime video新片榜"); }
-async function getWeeklyDomesticDrama() { return getRankByCateId(15, "本周国剧排行榜"); }
-async function getWeeklyUSDrama() { return getRankByCateId(8, "本周美剧排行榜"); }
-async function getWeeklyAnime() { return getRankByCateId(12, "本周动漫排行榜"); }
-async function getWeeklyMovie() { return getRankByCateId(148, "本周电影排行榜"); }
-async function getWeeklyKDrama() { return getRankByCateId(10, "本周韩剧排行榜"); }
-async function getWeeklyUKDrama() { return getRankByCateId(9, "本周英剧排行榜"); }
-async function getWeeklyJDrama() { return getRankByCateId(11, "本周日剧排行榜"); }
-async function getWeeklyThaiDrama() { return getRankByCateId(149, "本周泰剧排行榜"); }
-async function getWeeklyVariety() { return getRankByCateId(171, "本周综艺排行榜"); }
-async function getWeeklyDocumentary() { return getRankByCateId(172, "本周纪录片排行榜"); }
+const RANK_BATCH = 20;
+const RANK_DAY = 86400000;
+
+function rankSources(cateId) {
+  const provider = { 2: 8, 3: 337, 4: 1899, 5: 350, 6: 9 }[cateId];
+  const country = { 15: "CN", 8: "US", 9: "GB", 10: "KR", 11: "JP", 149: "TH" }[cateId];
+  if (provider) {
+    const filters = { with_watch_providers: String(provider), watch_region: "US", with_watch_monetization_types: "flatrate" };
+    return { tv: filters, movie: filters };
+  }
+  if (country) return { tv: { with_origin_country: country, without_genres: "16,99,10762,10763,10764,10767" } };
+  if (cateId === 12) return { tv: { with_genres: "16" } };
+  if (cateId === 148) return { movie: {} };
+  if (cateId === 171) return { tv: { with_genres: "10764|10767" } };
+  if (cateId === 172) return { tv: { with_genres: "99" }, movie: { with_genres: "99" } };
+  throw new Error("未知榜单：" + cateId);
+}
+
+function rankDate(day) {
+  return new Date(day * RANK_DAY).toISOString().slice(0, 10);
+}
+
+function rankWindow(cateId, end, first) {
+  const days = cateId === 148 ? 28 : (first ? 90 : 365);
+  return { start: end - days + 1, end, page: 1 };
+}
+
+async function discoverRank(cateId, type, filters, cursor) {
+  let { start, end, page } = cursor;
+  const field = type === "tv" ? "first_air_date" : "primary_release_date";
+  for (;;) {
+    const params = Object.assign({ language: "zh-CN", sort_by: "popularity.desc", include_adult: false, page }, filters);
+    params[field + ".lte"] = rankDate(end);
+    if (start != null) params[field + ".gte"] = rankDate(start);
+    const data = await Widget.tmdb.get("discover/" + type, { params });
+    if (!data || !Array.isArray(data.results) || (data.page && Number(data.page) !== page)) throw new Error("TMDB 推荐页异常");
+    const pages = Number(data.total_pages);
+    if (page === 1 && pages > 500 && start !== end) {
+      start = start == null ? end - 364 : Math.ceil((start + end) / 2);
+      continue;
+    }
+    if (page === 1 && !data.results.length && start != null) {
+      end = start - 1;
+      start = null;
+      continue;
+    }
+    const more = data.results.length > 0 && (Number.isFinite(pages) ? page < pages : data.results.length >= RANK_BATCH);
+    const next = more ? { start, end, page: page + 1 } : start == null ? null : rankWindow(cateId, start - 1, false);
+    return { type, next, rows: data.results };
+  }
+}
+
+function rankIdentity(type, id) {
+  return type === "movie" ? -Number(id) : Number(id);
+}
+
+function rankName(type, title, date) {
+  const text = stripQualityTag(String(title || "").trim());
+  const year = type === "movie" && date !== "1970-01-01" ? String(date || "").slice(0, 4) : "";
+  return type + ":" + normalizeTitle(type === "tv" ? stripCardSeason(text) : text) + ":" + year;
+}
+
+function rankSuggestion(row, type, seen, ranked) {
+  if (!row || !Number.isSafeInteger(Number(row.id)) || Number(row.id) <= 0) return null;
+  const id = Number(row.id);
+  const key = rankIdentity(type, id);
+  const title = String(row.title || row.name || row.original_title || row.original_name || "").trim();
+  const releaseDate = row.first_air_date || row.release_date || "";
+  if (!title || seen.has(key) || ranked.has(rankName(type, title, releaseDate))) return null;
+  if (type === "movie" && ranked.has(rankName(type, title, ""))) return null;
+  seen.add(key);
+  return {
+    type: "tmdb", mediaType: type, id, title, releaseDate,
+    subtitle: "同类推荐 · TMDB", posterPath: row.poster_path || row.backdrop_path || "", backdropPath: row.backdrop_path || "",
+    description: row.overview || "", rating: Number(row.vote_average) || 0
+  };
+}
+
+async function readRankBatch(cateId, expectedTitle, page) {
+  const data = await privatePost("/App/NewDiscover/getList", { cateId, page, pageSize: RANK_BATCH });
+  if (!data || data.name !== expectedTitle || !Array.isArray(data.list)) throw new Error("榜单内容不匹配：" + expectedTitle);
+  if (data.page != null && Number(data.page) !== page) throw new Error("榜单页码不匹配");
+  const width = Number(data.page_size) || RANK_BATCH;
+  const more = data.list.length > 0 && (data.total != null ? (page - 1) * width + data.list.length < Number(data.total) : data.list.length >= width);
+  const rows = data.list.filter(item => item && item.title);
+  const cards = [];
+  for (let i = 0; i < rows.length; i += 4) {
+    const group = await Promise.all(rows.slice(i, i + 4).map(item => mapRankItems({ list: [item] })));
+    for (const batch of group) cards.push(...batch);
+  }
+  return { cards, next: more ? page + 1 : 0 };
+}
+
+async function takeRankPage(cateId, title, sources, cursor, seen, ranked, first) {
+  const cards = [];
+  if (cursor.rank) {
+    try {
+      const part = await readRankBatch(cateId, title, cursor.rank);
+      cursor.rank = part.next;
+      for (const item of part.cards) {
+        ranked.add(rankName(item.mediaType, item.title, item.releaseDate));
+        if (item.type === "tmdb") seen.add(rankIdentity(item.mediaType, item.id));
+        cards.push(item);
+      }
+    } catch (e) {
+      if (!first) throw e;
+      console.log("[Rex] " + title + "原榜暂不可用，改用同类推荐");
+      cursor.rank = 0;
+    }
+    if (cursor.rank || cards.length >= RANK_BATCH) return cards;
+  }
+  const visited = new Set();
+  for (;;) {
+    const types = Object.keys(sources).filter(type => cursor[type]);
+    if (!types.length) return cards;
+    const parts = await Promise.all(types.map(async type => {
+      try { return await discoverRank(cateId, type, sources[type], cursor[type]); }
+      catch (e) { console.log("[Rex] " + title + "的 " + type + " 推荐暂不可用"); return null; }
+    }));
+    const ready = parts.filter(Boolean);
+    for (const part of ready) {
+      const fingerprint = part.type + ":" + part.rows.map(row => row && row.id).join(",");
+      cursor[part.type] = visited.has(fingerprint) ? null : part.next;
+      visited.add(fingerprint);
+    }
+    const count = Math.max(0, ...ready.map(part => part.rows.length));
+    for (let i = 0; i < count; i++) {
+      for (const part of ready) {
+        const item = rankSuggestion(part.rows[i], part.type, seen, ranked);
+        if (item) cards.push(item);
+      }
+    }
+    if (ready.length !== parts.length) {
+      if (cards.length) return cards;
+      throw new Error(title + "推荐暂时加载失败，请重试");
+    }
+    if (cards.length && (!first || cards.length >= RANK_BATCH)) return cards;
+  }
+}
+
+async function getRankByCateId(cateId, expectedTitle, params) {
+  const input = Number(params && params.page);
+  const page = Number.isSafeInteger(input) && input > 0 ? input : 1;
+  const key = "gxf.rex.rank.v1." + cateId;
+  const sources = rankSources(cateId);
+  let state = page > 1 ? parseJSON(storageGet(key), null) : null;
+  if (!state || !Array.isArray(state.pages) || !state.pages.length) {
+    const today = Math.floor((Date.now() + 8 * 3600000) / RANK_DAY);
+    const start = { rank: 1, ids: 0, names: 0 };
+    for (const type of Object.keys(sources)) start[type] = rankWindow(cateId, today, true);
+    state = { pages: [start], ids: [], names: [] };
+  }
+  const from = Math.min(page, state.pages.length);
+  const cursor = Object.assign({}, state.pages[from - 1]);
+  const seen = new Set(state.ids.slice(0, cursor.ids));
+  const ranked = new Set(state.names.slice(0, cursor.names));
+  state.pages.length = from;
+  let cards;
+  for (let n = from; n <= page; n++) {
+    cards = await takeRankPage(cateId, expectedTitle, sources, cursor, seen, ranked, n === 1);
+    if (!cards.length) break;
+    state.pages.push(Object.assign({}, cursor, { ids: seen.size, names: ranked.size }));
+  }
+  state.ids = Array.from(seen);
+  state.names = Array.from(ranked);
+  storageSet(key, JSON.stringify(state));
+  return cards;
+}
+
+async function getNetflixNew(params) { return getRankByCateId(2, "Netflix新片榜", params); }
+async function getDisneyNew(params) { return getRankByCateId(3, "Disney+新片榜", params); }
+async function getAppleTvNew(params) { return getRankByCateId(5, "Apple TV+新片榜", params); }
+async function getHboNew(params) { return getRankByCateId(4, "HBOmax新片榜", params); }
+async function getPrimeVideoNew(params) { return getRankByCateId(6, "prime video新片榜", params); }
+async function getWeeklyDomesticDrama(params) { return getRankByCateId(15, "本周国剧排行榜", params); }
+async function getWeeklyUSDrama(params) { return getRankByCateId(8, "本周美剧排行榜", params); }
+async function getWeeklyAnime(params) { return getRankByCateId(12, "本周动漫排行榜", params); }
+async function getWeeklyMovie(params) { return getRankByCateId(148, "本周电影排行榜", params); }
+async function getWeeklyKDrama(params) { return getRankByCateId(10, "本周韩剧排行榜", params); }
+async function getWeeklyUKDrama(params) { return getRankByCateId(9, "本周英剧排行榜", params); }
+async function getWeeklyJDrama(params) { return getRankByCateId(11, "本周日剧排行榜", params); }
+async function getWeeklyThaiDrama(params) { return getRankByCateId(149, "本周泰剧排行榜", params); }
+async function getWeeklyVariety(params) { return getRankByCateId(171, "本周综艺排行榜", params); }
+async function getWeeklyDocumentary(params) { return getRankByCateId(172, "本周纪录片排行榜", params); }
 
 function cleanText(text) {
   return String(text || "")

```
</details>
- 处理 res/parsed/ZenmoFeiShi/js/forward-rank.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,135 +1,179 @@
-WidgetMetadata = {
+var WidgetMetadata = {
   id: "https://t.me/Nzmgs?rev=20260726b",
   title: "聚合实时榜单",
-  description: "聚合各平台实时榜单数据",
+  description: "Rex 实时榜单，原榜之后可继续浏览 TMDB 同类推荐",
   author: "TG@ZenMoFiShi",
   site: "https://t.me/Nzmgs",
-  version: "1.4.4",
+  version: "1.5.0",
   requiredVersion: "0.0.1",
   modules: [{
+      id: "66c622dcedc8fc45e9e9135ea4ac2c23",
       title: "Netflix新片榜",
-      description: "实时获取 Netflix 新片榜真实内容",
-      requiresWebView: false,
       functionName: "getNetflixNew",
       cacheDuration: 120,
-      params: []
+      params: [{
+        name: "page",
+        title: "页码",
+        type: "page"
+      }]
     },
     {
+      id: "a3ae172612b9654a3a712477a92dabd4",
       title: "Disney+新片榜",
-      description: "实时获取 Disney+ 新片榜真实内容",
-      requiresWebView: false,
       functionName: "getDisneyNew",
       cacheDuration: 120,
-      params: []
+      params: [{
+        name: "page",
+        title: "页码",
+        type: "page"
+      }]
     },
     {
+      id: "28a2fc3559278d63c04159fbc5a5795a",
       title: "Apple TV+新片榜",
-      description: "实时获取 Apple TV+ 新片榜真实内容",
-      requiresWebView: false,
       functionName: "getAppleTvNew",
       cacheDuration: 120,
-      params: []
+      params: [{
+        name: "page",
+        title: "页码",
+        type: "page"
+      }]
     },
     {
+      id: "bc148b12fb3165a3786a3dc0a99f0a7f",
       title: "HBOmax新片榜",
-      description: "实时获取 HBOmax 新片榜真实内容",
-      requiresWebView: false,
       functionName: "getHboNew",
       cacheDuration: 120,
-      params: []
+      params: [{
+        name: "page",
+        title: "页码",
+        type: "page"
+      }]
     },
     {
+      id: "5905bd308ec3cb3e934be3c77ff37fbe",
       title: "prime video新片榜",
-      description: "实时获取 prime video 新片榜真实内容",
-      requiresWebView: false,
       functionName: "getPrimeVideoNew",
       cacheDuration: 120,
-      params: []
+      params: [{
+        name: "page",
+        title: "页码",
+        type: "page"
+      }]
     },
     {
+      id: "d9de4e0f8c339ae7afea862e0de7a065",
       title: "本周国剧排行榜",
-      description: "实时获取本周国剧排行榜真实内容",
-      requiresWebView: false,
       functionName: "getWeeklyDomesticDrama",
       cacheDuration: 120,
-      params: []
+      params: [{
+        name: "page",
+        title: "页码",
+        type: "page"
+      }]
     },
     {
+      id: "66388cbdf9752be6c0364bbeceed0b76",
       title: "本周美剧排行榜",
-      description: "实时获取本周美剧排行榜真实内容",
-      requiresWebView: false,
       functionName: "getWeeklyUSDrama",
       cacheDuration: 120,
-      params: []
+      params: [{
+        name: "page",
+        title: "页码",
+        type: "page"
+      }]
     },
     {
+      id: "7b5c2fc563b3a1ff3fe789466d6103bc",
       title: "本周动漫排行榜",
-      description: "实时获取本周动漫排行榜真实内容",
-      requiresWebView: false,
       functionName: "getWeeklyAnime",
       cacheDuration: 120,
-      params: []
+      params: [{
+        name: "page",
+        title: "页码",
+        type: "page"
+      }]
     },
     {
+      id: "899fe145e105967dd48f18f31cb5929f",
       title: "本周电影排行榜",
-      description: "实时获取本周电影排行榜真实内容",
-      requiresWebView: false,
       functionName: "getWeeklyMovie",
       cacheDuration: 120,
-      params: []
+      params: [{
+        name: "page",
+        title: "页码",
+        type: "page"
+      }]
     },
     {
+      id: "a6c140d5925176576e1222b0bd26d329",
       title: "本周韩剧排行榜",
-      description: "实时获取本周韩剧排行榜真实内容",
-      requiresWebView: false,
       functionName: "getWeeklyKDrama",
       cacheDuration: 120,
-      params: []
+      params: [{
+        name: "page",
+        title: "页码",
+        type: "page"
+      }]
     },
     {
+      id: "a8e86f172ca0a6679814334b952a619e",
       title: "本周英剧排行榜",
-      description: "实时获取本周英剧排行榜真实内容",
-      requiresWebView: false,
       functionName: "getWeeklyUKDrama",
       cacheDuration: 120,
-      params: []
+      params: [{
+        name: "page",
+        title: "页码",
+        type: "page"
+      }]
     },
     {
+      id: "6d49f5f43eaabd32ab0fa3d7fdcbaac8",
       title: "本周日剧排行榜",
-      description: "实时获取本周日剧排行榜真实内容",
-      requiresWebView: false,
       functionName: "getWeeklyJDrama",
       cacheDuration: 120,
-      params: []
+      params: [{
+        name: "page",
+        title: "页码",
+        type: "page"
+      }]
     },
     {
+      id: "e81188f43dd861adf711e62e95758579",
       title: "本周泰剧排行榜",
-      description: "实时获取本周泰剧排行榜真实内容",
-      requiresWebView: false,
       functionName: "getWeeklyThaiDrama",
       cacheDuration: 120,
-      params: []
+      params: [{
+        name: "page",
+        title: "页码",
+        type: "page"
+      }]
     },
     {
+      id: "25ab4a68178e3073eed98a6d57a037c1",
       title: "本周综艺排行榜",
-      description: "实时获取本周综艺排行榜真实内容",
-      requiresWebView: false,
       functionName: "getWeeklyVariety",
       cacheDuration: 120,
-      params: []
+      params: [{
+        name: "page",
+        title: "页码",
+        type: "page"
+      }]
     },
     {
+      id: "2cefe75edb67934275530d12898e9d2c",
       title: "本周纪录片排行榜",
-      description: "实时获取本周纪录片排行榜真实内容",
-      requiresWebView: false,
       functionName: "getWeeklyDocumentary",
       cacheDuration: 120,
-      params: []
+      params: [{
+        name: "page",
+        title: "页码",
+        type: "page"
+      }]
     },
     {
       id: "loadResource",
       title: "瓜子影视播放源",
-      description: "返回瓜子影视播放源",
       functionName: "loadResource",
       type: "stream",
       cacheDuration: 0,
@@ -1226,61 +1270,333 @@
   return out;
 }
 
-async function getRankByCateId(cateId, expectedTitle) {
+const RANK_BATCH = 20;
+const RANK_DAY = 86400000;
+
+function rankSources(cateId) {
+  const provider = {
+    2: 8,
+    3: 337,
+    4: 1899,
+    5: 350,
+    6: 9
+  } [cateId];
+  const country = {
+    15: "CN",
+    8: "US",
+    9: "GB",
+    10: "KR",
+    11: "JP",
+    149: "TH"
+  } [cateId];
+  if (provider) {
+    const filters = {
+      with_watch_providers: String(provider),
+      watch_region: "US",
+      with_watch_monetization_types: "flatrate"
+    };
+    return {
+      tv: filters,
+      movie: filters
+    };
+  }
+  if (country) return {
+    tv: {
+      with_origin_country: country,
+      without_genres: "16,99,10762,10763,10764,10767"
+    }
+  };
+  if (cateId === 12) return {
+    tv: {
+      with_genres: "16"
+    }
+  };
+  if (cateId === 148) return {
+    movie: {}
+  };
+  if (cateId === 171) return {
+    tv: {
+      with_genres: "10764|10767"
+    }
+  };
+  if (cateId === 172) return {
+    tv: {
+      with_genres: "99"
+    },
+    movie: {
+      with_genres: "99"
+    }
+  };
+  throw new Error("未知榜单：" + cateId);
+}
+
+function rankDate(day) {
+  return new Date(day * RANK_DAY).toISOString().slice(0, 10);
+}
+
+function rankWindow(cateId, end, first) {
+  const days = cateId === 148 ? 28 : (first ? 90 : 365);
+  return {
+    start: end - days + 1,
+    end,
+    page: 1
+  };
+}
+
+async function discoverRank(cateId, type, filters, cursor) {
+  let {
+    start,
+    end,
+    page
+  } = cursor;
+  const field = type === "tv" ? "first_air_date" : "primary_release_date";
+  for (;;) {
+    const params = Object.assign({
+      language: "zh-CN",
+      sort_by: "popularity.desc",
+      include_adult: false,
+      page
+    }, filters);
+    params[field + ".lte"] = rankDate(end);
+    if (start != null) params[field + ".gte"] = rankDate(start);
+    const data = await Widget.tmdb.get("discover/" + type, {
+      params
+    });
+    if (!data || !Array.isArray(data.results) || (data.page && Number(data
+        .page) !== page)) throw new Error("TMDB 推荐页异常");
+    const pages = Number(data.total_pages);
+    if (page === 1 && pages > 500 && start !== end) {
+      start = start == null ? end - 364 : Math.ceil((start + end) / 2);
+      continue;
+    }
+    if (page === 1 && !data.results.length && start != null) {
+      end = start - 1;
+      start = null;
+      continue;
+    }
+    const more = data.results.length > 0 && (Number.isFinite(pages) ? page <
+      pages : data.results.length >= RANK_BATCH);
+    const next = more ? {
+      start,
+      end,
+      page: page + 1
+    } : start == null ? null : rankWindow(cateId, start - 1, false);
+    return {
+      type,
+      next,
+      rows: data.results
+    };
+  }
+}
+
+function rankIdentity(type, id) {
+  return type === "movie" ? -Number(id) : Number(id);
+}
+
+function rankName(type, title, date) {
+  const text = stripQualityTag(String(title || "").trim());
+  const year = type === "movie" && date !== "1970-01-01" ? String(date || "")
+    .slice(0, 4) : "";
+  return type + ":" + normalizeTitle(type === "tv" ? stripCardSeason(text) :
+    text) + ":" + year;
+}
+
+function rankSuggestion(row, type, seen, ranked) {
+  if (!row || !Number.isSafeInteger(Number(row.id)) || Number(row.id) <= 0)
+    return null;
+  const id = Number(row.id);
+  const key = rankIdentity(type, id);
+  const title = String(row.title || row.name || row.original_title || row
+    .original_name || "").trim();
+  const releaseDate = row.first_air_date || row.release_date || "";
+  if (!title || seen.has(key) || ranked.has(rankName(type, title, releaseDate)))
+    return null;
+  if (type === "movie" && ranked.has(rankName(type, title, ""))) return null;
+  seen.add(key);
+  return {
+    type: "tmdb",
+    mediaType: type,
+    id,
+    title,
+    releaseDate,
+    subtitle: "同类推荐 · TMDB",
+    posterPath: row.poster_path || row.backdrop_path || "",
+    backdropPath: row.backdrop_path || "",
+    description: row.overview || "",
+    rating: Number(row.vote_average) || 0
+  };
+}
+
+async function readRankBatch(cateId, expectedTitle, page) {
   const data = await privatePost("/App/NewDiscover/getList", {
     cateId,
-    page: 1,
-    pageSize: 10
+    page,
+    pageSize: RANK_BATCH
   });
-  if (data.name !== expectedTitle) throw new Error(
-    `标题与接口内容不一致：期望 ${expectedTitle}，实际 ${data.name}`);
-  return await mapRankItems(data);
+  if (!data || data.name !== expectedTitle || !Array.isArray(data.list))
+  throw new Error("榜单内容不匹配：" + expectedTitle);
+  if (data.page != null && Number(data.page) !== page) throw new Error(
+    "榜单页码不匹配");
+  const width = Number(data.page_size) || RANK_BATCH;
+  const more = data.list.length > 0 && (data.total != null ? (page - 1) *
+    width + data.list.length < Number(data.total) : data.list.length >=
+    width);
+  const rows = data.list.filter(item => item && item.title);
+  const cards = [];
+  for (let i = 0; i < rows.length; i += 4) {
+    const group = await Promise.all(rows.slice(i, i + 4).map(item =>
+      mapRankItems({
+        list: [item]
+      })));
+    for (const batch of group) cards.push(...batch);
+  }
+  return {
+    cards,
+    next: more ? page + 1 : 0
+  };
+}
+
+async function takeRankPage(cateId, title, sources, cursor, seen, ranked,
+first) {
+  const cards = [];
+  if (cursor.rank) {
+    try {
+      const part = await readRankBatch(cateId, title, cursor.rank);
+      cursor.rank = part.next;
+      for (const item of part.cards) {
+        ranked.add(rankName(item.mediaType, item.title, item.releaseDate));
+        if (item.type === "tmdb") seen.add(rankIdentity(item.mediaType, item
+          .id));
+        cards.push(item);
+      }
+    } catch (e) {
+      if (!first) throw e;
+      console.log("[Rex] " + title + "原榜暂不可用，改用同类推荐");
+      cursor.rank = 0;
+    }
+    if (cursor.rank || cards.length >= RANK_BATCH) return cards;
+  }
+  const visited = new Set();
+  for (;;) {
+    const types = Object.keys(sources).filter(type => cursor[type]);
+    if (!types.length) return cards;
+    const parts = await Promise.all(types.map(async type => {
+      try {
+        return await discoverRank(cateId, type, sources[type], cursor[
+          type]);
+      } catch (e) {
+        console.log("[Rex] " + title + "的 " + type + " 推荐暂不可用");
+        return null;
+      }
+    }));
+    const ready = parts.filter(Boolean);
+    for (const part of ready) {
+      const fingerprint = part.type + ":" + part.rows.map(row => row && row
+        .id).join(",");
+      cursor[part.type] = visited.has(fingerprint) ? null : part.next;
+      visited.add(fingerprint);
+    }
+    const count = Math.max(0, ...ready.map(part => part.rows.length));
+    for (let i = 0; i < count; i++) {
+      for (const part of ready) {
+        const item = rankSuggestion(part.rows[i], part.type, seen, ranked);
+        if (item) cards.push(item);
+      }
+    }
+    if (ready.length !== parts.length) {
+      if (cards.length) return cards;
+      throw new Error(title + "推荐暂时加载失败，请重试");
+    }
+    if (cards.length && (!first || cards.length >= RANK_BATCH)) return cards;
+  }
+}
+
+async function getRankByCateId(cateId, expectedTitle, params) {
+  const input = Number(params && params.page);
+  const page = Number.isSafeInteger(input) && input > 0 ? input : 1;
+  const key = "gxf.rex.rank.v1." + cateId;
+  const sources = rankSources(cateId);
+  let state = page > 1 ? parseJSON(storageGet(key), null) : null;
+  if (!state || !Array.isArray(state.pages) || !state.pages.length) {
+    const today = Math.floor((Date.now() + 8 * 3600000) / RANK_DAY);
+    const start = {
+      rank: 1,
+      ids: 0,
+      names: 0
+    };
+    for (const type of Object.keys(sources)) start[type] = rankWindow(cateId,
+      today, true);
+    state = {
+      pages: [start],
+      ids: [],
+      names: []
+    };
+  }
+  const from = Math.min(page, state.pages.length);
+  const cursor = Object.assign({}, state.pages[from - 1]);
+  const seen = new Set(state.ids.slice(0, cursor.ids));
+  const ranked = new Set(state.names.slice(0, cursor.names));
+  state.pages.length = from;
+  let cards;
+  for (let n = from; n <= page; n++) {
+    cards = await takeRankPage(cateId, expectedTitle, sources, cursor, seen,
+      ranked, n === 1);
+    if (!cards.length) break;
+    state.pages.push(Object.assign({}, cursor, {
+      ids: seen.size,
+      names: ranked.size
+    }));
+  }
+  state.ids = Array.from(seen);
+  state.names = Array.from(ranked);
+  storageSet(key, JSON.stringify(state));
+  return cards;
 }
 
-async function getNetflixNew() {
-  return getRankByCateId(2, "Netflix新片榜");
+async function getNetflixNew(params) {
+  return getRankByCateId(2, "Netflix新片榜", params);
 }
-async function getDisneyNew() {
-  return getRankByCateId(3, "Disney+新片榜");
+async function getDisneyNew(params) {
+  return getRankByCateId(3, "Disney+新片榜", params);
 }
-async function getAppleTvNew() {
-  return getRankByCateId(5, "Apple TV+新片榜");
+async function getAppleTvNew(params) {
+  return getRankByCateId(5, "Apple TV+新片榜", params);
 }
-async function getHboNew() {
-  return getRankByCateId(4, "HBOmax新片榜");
+async function getHboNew(params) {
+  return getRankByCateId(4, "HBOmax新片榜", params);
 }
-async function getPrimeVideoNew() {
-  return getRankByCateId(6, "prime video新片榜");
+async function getPrimeVideoNew(params) {
+  return getRankByCateId(6, "prime video新片榜", params);
 }
-async function getWeeklyDomesticDrama() {
-  return getRankByCateId(15, "本周国剧排行榜");
+async function getWeeklyDomesticDrama(params) {
+  return getRankByCateId(15, "本周国剧排行榜", params);
 }
-async function getWeeklyUSDrama() {
-  return getRankByCateId(8, "本周美剧排行榜");
+async function getWeeklyUSDrama(params) {
+  return getRankByCateId(8, "本周美剧排行榜", params);
 }
-async function getWeeklyAnime() {
-  return getRankByCateId(12, "本周动漫排行榜");
+async function getWeeklyAnime(params) {
+  return getRankByCateId(12, "本周动漫排行榜", params);
 }
-async function getWeeklyMovie() {
-  return getRankByCateId(148, "本周电影排行榜");
+async function getWeeklyMovie(params) {
+  return getRankByCateId(148, "本周电影排行榜", params);
 }
-async function getWeeklyKDrama() {
-  return getRankByCateId(10, "本周韩剧排行榜");
+async function getWeeklyKDrama(params) {
+  return getRankByCateId(10, "本周韩剧排行榜", params);
 }
-async function getWeeklyUKDrama() {
-  return getRankByCateId(9, "本周英剧排行榜");
+async function getWeeklyUKDrama(params) {
+  return getRankByCateId(9, "本周英剧排行榜", params);
 }
-async function getWeeklyJDrama() {
-  return getRankByCateId(11, "本周日剧排行榜");
+async function getWeeklyJDrama(params) {
+  return getRankByCateId(11, "本周日剧排行榜", params);
 }
-async function getWeeklyThaiDrama() {
-  return getRankByCateId(149, "本周泰剧排行榜");
+async function getWeeklyThaiDrama(params) {
+  return getRankByCateId(149, "本周泰剧排行榜", params);
 }
-async function getWeeklyVariety() {
-  return getRankByCateId(171, "本周综艺排行榜");
+async function getWeeklyVariety(params) {
+  return getRankByCateId(171, "本周综艺排行榜", params);
 }
-async function getWeeklyDocumentary() {
-  return getRankByCateId(172, "本周纪录片排行榜");
+async function getWeeklyDocumentary(params) {
+  return getRankByCateId(172, "本周纪录片排行榜", params);
 }
 
 function cleanText(text) {

```
</details>
- 原始 res/source/ZenmoFeiShi/js/hlwxx.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -3,9 +3,10 @@
  * 适配 2026-12 改版：SSP 广告层（api/ssp/config）+ PGX 广告位（html/pgx-feed.json）
  * + 底部弹窗广告（html/popup-feed.json）+ 首页广告弹窗（index/popup_gate）
  * + 播放器前贴/后贴（pre_ads/post_ads）与暂停广告（pause_ads）
+ * + 双旦活动悬浮/弹窗（/api/shuangdan/config、.sd-float、.sd-entry）、底部 FAQ 与官方入口文案、详情页官方公告入口块
  * @Author：TG@ZenMoFiShi
- * @Version：2.1.0
- * @Update：2026-12-22
+ * @Version：2.2.0
+ * @Update：2026-12-24
  */
 
 (function () {
@@ -59,6 +60,22 @@
     return;
   }
 
+  // 4b) 双旦活动开关：on=false 后 live.js 走 markOff（不给 html 加 sd-on、改为 sd-off），
+  //     站点自身 CSS（html:not(.sd-on)）会隐藏 #sd-entry-float 与 #sd-entry-popup，common.js 也不会自动弹窗。
+  if (/\/api\/shuangdan\/config(?:[?#]|$)/.test(url)) {
+    var sdOut = '{"status":1,"data":{"on":false}}';
+    try {
+      var sdCfg = JSON.parse(body);
+      if (sdCfg && typeof sdCfg === 'object') {
+        if (!sdCfg.data || typeof sdCfg.data !== 'object') sdCfg.data = {};
+        sdCfg.data.on = false;
+        sdOut = JSON.stringify(sdCfg);
+      }
+    } catch (e) {}
+    reply({ body: sdOut });
+    return;
+  }
+
   // 5) 其它非 HTML 响应、非目标站点放行
   var host = '';
   try { host = url.split('//')[1].split('/')[0].toLowerCase(); } catch (e) {}
@@ -71,6 +88,31 @@
     return;
   }
 
+  // 按标签配对切除整块元素（支持内部有嵌套同名标签，例如 .sd-entry 弹窗里还有多层 div）
+  function cutTagBlocks(html, openRe, tag) {
+    var re = new RegExp(openRe.source, 'gi');
+    var pair = new RegExp('<\\/?' + tag + '\\b[^>]*>', 'gi');
+    var out = '', last = 0, m, guard = 0;
+    while ((m = re.exec(html)) !== null && guard++ < 60) {
+      pair.lastIndex = m.index;
+      var depth = 0, end = -1, dm;
+      while ((dm = pair.exec(html)) !== null) {
+        if (/\/>$/.test(dm[0])) continue;
+        if (dm[0].charAt(1) === '/') {
+          depth--;
+          if (depth === 0) { end = pair.lastIndex; break; }
+        } else {
+          depth++;
+        }
+      }
+      if (end < 0) break;
+      out += html.slice(last, m.index);
+      last = end;
+      re.lastIndex = end;
+    }
+    return out + html.slice(last);
+  }
+
   try {
     // 清掉旧版（qx97）与本版（qxhl）上一次的注入，保证重复改写幂等
     body = body.replace(/<style[^>]*id=["']qx97-adblock["'][^>]*>[\s\S]*?<\/style>/gi, '');
@@ -104,6 +146,32 @@
       return head + kept.join(',') + tail;
     });
 
+    // 1) 底部无用信息：首页「关于黑料网的常见问题」.home-faq 与底部「官方入口」文案块 .footer-desc
+    body = cutTagBlocks(body, /<section\b[^>]*class=["'][^"']*\bhome-faq\b[^"']*["'][^>]*>/, 'section');
+    body = cutTagBlocks(body, /<div\b[^>]*class=["'][^"']*\bfooter-desc\b[^"']*["'][^>]*>/, 'div');
+
+    // 2) 右下角双旦活动悬浮图标与配套弹窗（HTML 先删整块，Vue 编译模板里就不再有它，common.js 也就不会给它加 fixbody）
+    body = cutTagBlocks(body, /<div\b[^>]*class=["'][^"']*\bsd-float\b[^"']*["'][^>]*>/, 'div');
+    body = cutTagBlocks(body, /<div\b[^>]*id=["']sd-entry-popup["'][^>]*>/, 'div');
+    body = cutTagBlocks(body, /<div\b[^>]*id=["']sd-open-app["'][^>]*>/, 'div');
+
+    // 3) 文章页入口/官方公告推荐信息：大「官方公告」blockquote、APP 下载/分享按钮条
+    body = cutTagBlocks(body, /<blockquote\b[^>]*class=["'][^"']*\bdetail-blockquote\b[^"']*["'][^>]*>/, 'blockquote');
+    body = cutTagBlocks(body, /<div\b[^>]*class=["'][^"']*\bdetail-promo-actions\b[^"']*["'][^>]*>/, 'div');
+
+    // 4) 正文开头无 class 的「官网入口」引用块（黑料网最新入口 / 海外主站 / APP / 商务合作），只删命中特征文字的块
+    body = body.replace(/<blockquote\b[^>]*>[\s\S]*?<\/blockquote>/gi, function (blk) {
+      if (/黑料网最新入口|黑料网海外主站/.test(blk)) return '';
+      return blk;
+    });
+    // 5) 正文里写死的 APP 下载推广小段
+    body = body.replace(/<p\b[^>]*>[\s\S]*?<\/p>/gi, function (p) {
+      var plain = p.replace(/<[^>]+>/g, '').replace(/\s+/g, '');
+      if (plain === '官方App下载地址') return '';
+      if (plain.indexOf('视频播放缓冲慢') === 0 && plain.indexOf('下载黑料网APP') !== -1) return '';
+      return p;
+    });
+
     var css = '<style id="qxhl-adblock">'
       // SSP 广告位（16 个信息流横幅 + 底部横幅，兜底 legacy 内容也一并隐藏）
       + '.ssp-placement,.ssp-placement--banner,[data-ssp-slot-key],'
@@ -114,7 +182,9 @@
       // 底部弹窗广告与旧版残留
       + '.bottom-ads,.bottom-banner,.ads_video,.ads_image,.addbox,.add-to-desktop-overlay,#adFloat,.adspop,.xqbj-component-adfloat,'
       + '.horizontal-banner,.article-ads-btn,.article-bottom-apps,.ads-title,'
-      + 'article.no-mask,article.post-card-ads,.post-card-ads,.message-ad-item'
+      + 'article.no-mask,article.post-card-ads,.post-card-ads,.message-ad-item,'
+      // 底部 FAQ/官方入口文案、双旦悬浮与弹窗、详情页官方公告与推广按钮条
+      + '.home-faq,.footer-desc,.sd-float,.sd-entry,#sd-entry-float,#sd-entry-popup,#sd-open-app,.detail-blockquote,.detail-promo-actions'
       + '{display:none!important;width:0!important;height:0!important;max-height:0!important;'
       + 'min-height:0!important;overflow:hidden!important;opacity:0!important;pointer-events:none!important}'
       + '</style>';
@@ -122,7 +192,11 @@
     var js = '<script id="qxhl-adblock-js">'
       + '!function(){'
       // 动态创建、且不在 Vue 容器里的广告节点（底部弹窗等）直接摘掉；Vue 容器内的广告位只用 CSS 隐藏，避免破坏渲染
-      + 'function qxhlKill(){try{var n=document.querySelectorAll(".bottom-ads,.bottom-banner,[data-ad_type],[data-ad-type]");for(var i=0;i<n.length;i++){var e=n[i];if(e&&e.parentNode)e.parentNode.removeChild(e)}}catch(e){}}'
+      + 'function qxhlKill(){try{var n=document.querySelectorAll(".bottom-ads,.bottom-banner,[data-ad_type],[data-ad-type],#sd-entry-float,.sd-float,#sd-entry-popup,#sd-open-app");for(var i=0;i<n.length;i++){var e=n[i];if(e&&e.parentNode)e.parentNode.removeChild(e)}'
+      + 'try{localStorage.setItem("hlw_sd_entry_popup_closed_at",String(Date.now()))}catch(e){}'
+      + 'var bq=document.querySelectorAll(".editormd-preview > blockquote");for(var j=0;j<bq.length;j++){if(/黑料网最新入口|黑料网海外主站/.test(bq[j].textContent||"")&&bq[j].parentNode)bq[j].parentNode.removeChild(bq[j])}'
+      + 'var ps=document.querySelectorAll(".editormd-preview > p");for(var k=0;k<ps.length;k++){var tx=(ps[k].textContent||"").replace(/\\s+/g,"");if(tx==="官方App下载地址"){var sib=ps[k].previousElementSibling;if(sib&&sib.tagName==="P"&&(sib.textContent||"").indexOf("下载黑料网APP")!==-1&&sib.parentNode)sib.parentNode.removeChild(sib);if(ps[k].parentNode)ps[k].parentNode.removeChild(ps[k])}}'
+      + '}catch(e){}}'
       + 'try{window.dataLayer=window.dataLayer||[];window.tjDataLayer=window.tjDataLayer||[];window.gtag=function(){};window.ym=function(){};window.tjtag=function(){}}catch(e){}'
       + 'if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",qxhlKill);else qxhlKill();'
       + 'setTimeout(qxhlKill,1000);setTimeout(qxhlKill,3000);setTimeout(qxhlKill,8000)'

```
</details>
- 处理 res/parsed/ZenmoFeiShi/js/hlwxx.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -3,9 +3,10 @@
  * 适配 2026-12 改版：SSP 广告层（api/ssp/config）+ PGX 广告位（html/pgx-feed.json）
  * + 底部弹窗广告（html/popup-feed.json）+ 首页广告弹窗（index/popup_gate）
  * + 播放器前贴/后贴（pre_ads/post_ads）与暂停广告（pause_ads）
+ * + 双旦活动悬浮/弹窗（/api/shuangdan/config、.sd-float、.sd-entry）、底部 FAQ 与官方入口文案、详情页官方公告入口块
  * @Author：TG@ZenMoFiShi
- * @Version：2.1.0
- * @Update：2026-12-22
+ * @Version：2.2.0
+ * @Update：2026-12-24
  */
 
 (function() {
@@ -78,6 +79,24 @@
     return;
   }
 
+  // 4b) 双旦活动开关：on=false 后 live.js 走 markOff（不给 html 加 sd-on、改为 sd-off），
+  //     站点自身 CSS（html:not(.sd-on)）会隐藏 #sd-entry-float 与 #sd-entry-popup，common.js 也不会自动弹窗。
+  if (/\/api\/shuangdan\/config(?:[?#]|$)/.test(url)) {
+    var sdOut = '{"status":1,"data":{"on":false}}';
+    try {
+      var sdCfg = JSON.parse(body);
+      if (sdCfg && typeof sdCfg === 'object') {
+        if (!sdCfg.data || typeof sdCfg.data !== 'object') sdCfg.data = {};
+        sdCfg.data.on = false;
+        sdOut = JSON.stringify(sdCfg);
+      }
+    } catch (e) {}
+    reply({
+      body: sdOut
+    });
+    return;
+  }
+
   // 5) 其它非 HTML 响应、非目标站点放行
   var host = '';
   try {
@@ -92,6 +111,38 @@
     return;
   }
 
+  // 按标签配对切除整块元素（支持内部有嵌套同名标签，例如 .sd-entry 弹窗里还有多层 div）
+  function cutTagBlocks(html, openRe, tag) {
+    var re = new RegExp(openRe.source, 'gi');
+    var pair = new RegExp('<\\/?' + tag + '\\b[^>]*>', 'gi');
+    var out = '',
+      last = 0,
+      m, guard = 0;
+    while ((m = re.exec(html)) !== null && guard++ < 60) {
+      pair.lastIndex = m.index;
+      var depth = 0,
+        end = -1,
+        dm;
+      while ((dm = pair.exec(html)) !== null) {
+        if (/\/>$/.test(dm[0])) continue;
+        if (dm[0].charAt(1) === '/') {
+          depth--;
+          if (depth === 0) {
+            end = pair.lastIndex;
+            break;
+          }
+        } else {
+          depth++;
+        }
+      }
+      if (end < 0) break;
+      out += html.slice(last, m.index);
+      last = end;
+      re.lastIndex = end;
+    }
+    return out + html.slice(last);
+  }
+
   try {
     // 清掉旧版（qx97）与本版（qxhl）上一次的注入，保证重复改写幂等
     body = body.replace(
@@ -144,6 +195,44 @@
         return head + kept.join(',') + tail;
       });
 
+    // 1) 底部无用信息：首页「关于黑料网的常见问题」.home-faq 与底部「官方入口」文案块 .footer-desc
+    body = cutTagBlocks(body,
+      /<section\b[^>]*class=["'][^"']*\bhome-faq\b[^"']*["'][^>]*>/,
+      'section');
+    body = cutTagBlocks(body,
+      /<div\b[^>]*class=["'][^"']*\bfooter-desc\b[^"']*["'][^>]*>/, 'div');
+
+    // 2) 右下角双旦活动悬浮图标与配套弹窗（HTML 先删整块，Vue 编译模板里就不再有它，common.js 也就不会给它加 fixbody）
+    body = cutTagBlocks(body,
+      /<div\b[^>]*class=["'][^"']*\bsd-float\b[^"']*["'][^>]*>/, 'div');
+    body = cutTagBlocks(body, /<div\b[^>]*id=["']sd-entry-popup["'][^>]*>/,
+      'div');
+    body = cutTagBlocks(body, /<div\b[^>]*id=["']sd-open-app["'][^>]*>/,
+      'div');
+
+    // 3) 文章页入口/官方公告推荐信息：大「官方公告」blockquote、APP 下载/分享按钮条
+    body = cutTagBlocks(body,
+      /<blockquote\b[^>]*class=["'][^"']*\bdetail-blockquote\b[^"']*["'][^>]*>/,
+      'blockquote');
+    body = cutTagBlocks(body,
+      /<div\b[^>]*class=["'][^"']*\bdetail-promo-actions\b[^"']*["'][^>]*>/,
+      'div');
+
+    // 4) 正文开头无 class 的「官网入口」引用块（黑料网最新入口 / 海外主站 / APP / 商务合作），只删命中特征文字的块
+    body = body.replace(/<blockquote\b[^>]*>[\s\S]*?<\/blockquote>/gi,
+      function(blk) {
+        if (/黑料网最新入口|黑料网海外主站/.test(blk)) return '';
+        return blk;
+      });
+    // 5) 正文里写死的 APP 下载推广小段
+    body = body.replace(/<p\b[^>]*>[\s\S]*?<\/p>/gi, function(p) {
+      var plain = p.replace(/<[^>]+>/g, '').replace(/\s+/g, '');
+      if (plain === '官方App下载地址') return '';
+      if (plain.indexOf('视频播放缓冲慢') === 0 && plain.indexOf('下载黑料网APP') !==
+        -1) return '';
+      return p;
+    });
+
     var css = '<style id="qxhl-adblock">'
       // SSP 广告位（16 个信息流横幅 + 底部横幅，兜底 legacy 内容也一并隐藏）
       +
@@ -158,7 +247,10 @@
       +
       '.bottom-ads,.bottom-banner,.ads_video,.ads_image,.addbox,.add-to-desktop-overlay,#adFloat,.adspop,.xqbj-component-adfloat,' +
       '.horizontal-banner,.article-ads-btn,.article-bottom-apps,.ads-title,' +
-      'article.no-mask,article.post-card-ads,.post-card-ads,.message-ad-item' +
+      'article.no-mask,article.post-card-ads,.post-card-ads,.message-ad-item,'
+      // 底部 FAQ/官方入口文案、双旦悬浮与弹窗、详情页官方公告与推广按钮条
+      +
+      '.home-faq,.footer-desc,.sd-float,.sd-entry,#sd-entry-float,#sd-entry-popup,#sd-open-app,.detail-blockquote,.detail-promo-actions' +
       '{display:none!important;width:0!important;height:0!important;max-height:0!important;' +
       'min-height:0!important;overflow:hidden!important;opacity:0!important;pointer-events:none!important}' +
       '</style>';
@@ -167,7 +259,11 @@
       '!function(){'
       // 动态创建、且不在 Vue 容器里的广告节点（底部弹窗等）直接摘掉；Vue 容器内的广告位只用 CSS 隐藏，避免破坏渲染
       +
-      'function qxhlKill(){try{var n=document.querySelectorAll(".bottom-ads,.bottom-banner,[data-ad_type],[data-ad-type]");for(var i=0;i<n.length;i++){var e=n[i];if(e&&e.parentNode)e.parentNode.removeChild(e)}}catch(e){}}' +
+      'function qxhlKill(){try{var n=document.querySelectorAll(".bottom-ads,.bottom-banner,[data-ad_type],[data-ad-type],#sd-entry-float,.sd-float,#sd-entry-popup,#sd-open-app");for(var i=0;i<n.length;i++){var e=n[i];if(e&&e.parentNode)e.parentNode.removeChild(e)}' +
+      'try{localStorage.setItem("hlw_sd_entry_popup_closed_at",String(Date.now()))}catch(e){}' +
+      'var bq=document.querySelectorAll(".editormd-preview > blockquote");for(var j=0;j<bq.length;j++){if(/黑料网最新入口|黑料网海外主站/.test(bq[j].textContent||"")&&bq[j].parentNode)bq[j].parentNode.removeChild(bq[j])}' +
+      'var ps=document.querySelectorAll(".editormd-preview > p");for(var k=0;k<ps.length;k++){var tx=(ps[k].textContent||"").replace(/\\s+/g,"");if(tx==="官方App下载地址"){var sib=ps[k].previousElementSibling;if(sib&&sib.tagName==="P"&&(sib.textContent||"").indexOf("下载黑料网APP")!==-1&&sib.parentNode)sib.parentNode.removeChild(sib);if(ps[k].parentNode)ps[k].parentNode.removeChild(ps[k])}}' +
+      '}catch(e){}}' +
       'try{window.dataLayer=window.dataLayer||[];window.tjDataLayer=window.tjDataLayer||[];window.gtag=function(){};window.ym=function(){};window.tjtag=function(){}}catch(e){}' +
       'if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",qxhlKill);else qxhlKill();' +
       'setTimeout(qxhlKill,1000);setTimeout(qxhlKill,3000);setTimeout(qxhlKill,8000)' +

```
</details>
- 原始 res/source/kokoryh/config/bilibili.lpx · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -19,7 +19,7 @@
 bsbHost=input,"bsb.prts.cc",tag=空降助手域名
 bsbPolicy=input,"DIRECT",tag=空降助手策略,desc=默认直连，建议配置为代理策略
 optimizeCdn=switch,false,tag=优化CDN
-cdnHost=select,"upos-sz-mirrorcos.bilivideo.com","upos-sz-mirrorali.bilivideo.com","upos-sz-mirrorcosov.bilivideo.com","upos-sz-mirroraliov.bilivideo.com",tag=自定义CDN,desc=cos: 腾讯云；ali: 阿里云；cosov: 腾讯云海外；aliov: 阿里云海外
+cdnHost=select,"upos-sz-mirrorcos.bilivideo.com","upos-sz-mirrorcosb.bilivideo.com","upos-sz-mirrorcoso1.bilivideo.com","upos-sz-mirrorali.bilivideo.com","upos-sz-mirroralib.bilivideo.com","upos-sz-mirroralio1.bilivideo.com","upos-sz-mirrorcosov.bilivideo.com","upos-sz-mirroraliov.bilivideo.com",tag=自定义CDN,desc=cos: 腾讯云；ali: 阿里云；cosov: 腾讯云海外；aliov: 阿里云海外
 logLevel=select,"error","warn","info","debug","off",tag=日志等级
 
 [Rule]

```
</details>
- 处理 res/parsed/kokoryh/config/bilibili.lpx · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -19,7 +19,7 @@
 bsbHost=input,"bsb.prts.cc",tag=空降助手域名
 bsbPolicy=input,"DIRECT",tag=空降助手策略,desc=默认直连，建议配置为代理策略
 optimizeCdn=switch,false,tag=优化CDN
-cdnHost=select,"upos-sz-mirrorcos.bilivideo.com","upos-sz-mirrorali.bilivideo.com","upos-sz-mirrorcosov.bilivideo.com","upos-sz-mirroraliov.bilivideo.com",tag=自定义CDN,desc=cos: 腾讯云；ali: 阿里云；cosov: 腾讯云海外；aliov: 阿里云海外
+cdnHost=select,"upos-sz-mirrorcos.bilivideo.com","upos-sz-mirrorcosb.bilivideo.com","upos-sz-mirrorcoso1.bilivideo.com","upos-sz-mirrorali.bilivideo.com","upos-sz-mirroralib.bilivideo.com","upos-sz-mirroralio1.bilivideo.com","upos-sz-mirrorcosov.bilivideo.com","upos-sz-mirroraliov.bilivideo.com",tag=自定义CDN,desc=cos: 腾讯云；ali: 阿里云；cosov: 腾讯云海外；aliov: 阿里云海外
 logLevel=select,"error","warn","info","debug","off",tag=日志等级
 
 [Rule]

```
</details>
- 原始 res/source/kokoryh/config/bilibili.sgmodule · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -2,7 +2,7 @@
 #!desc=拜托，没有广告的哔哩哔哩真的超酷的
 #!category=Enhancement
 #!arguments=动态最常访问:auto,屏蔽热搜:^,创作中心:0,过滤置顶评论广告:1,优化评论区加载:bilibili.request,空降助手:bilibili.airborne,空降助手域名:bsb.prts.cc,空降助手策略:DIRECT,优化CDN:bilibili.cdn,自定义CDN:upos-sz-mirrorcos.bilivideo.com,屏蔽P2P:DEST-PORT,日志等级:4
-#!arguments-desc=动态最常访问\n- auto: 仅当列表中存在直播状态时显示\n- show: 显示\n- hide: 隐藏\n\n屏蔽热搜: 默认开启，配置为"#"时关闭\n\n创作中心\n- 0: 隐藏\n- 1: 显示\n\n过滤置顶评论广告\n- 0: 关闭\n- 1: 开启\n\n优化评论区加载: 默认开启，配置为"#"时关闭\n\n空降助手: 默认开启，配置为"#"时关闭\n空降助手策略: 默认直连，建议配置为代理策略\n\n优化CDN: 默认开启，配置为"#"时关闭\nupos-sz-mirrorcos.bilivideo.com (腾讯云)\nupos-sz-mirrorali.bilivideo.com (阿里云)\nupos-sz-mirrorcosov.bilivideo.com (腾讯云海外)\nupos-sz-mirroraliov.bilivideo.com (阿里云海外)\n\n屏蔽P2P: 默认开启，配置为"#"时关闭\n\n日志等级\n- 1: DEBUG\n- 2: INFO\n- 3: WARN\n- 4: ERROR\n- 5: OFF
+#!arguments-desc=动态最常访问\n- auto: 仅当列表中存在直播状态时显示\n- show: 显示\n- hide: 隐藏\n\n屏蔽热搜: 默认开启，配置为"#"时关闭\n\n创作中心\n- 0: 隐藏\n- 1: 显示\n\n过滤置顶评论广告\n- 0: 关闭\n- 1: 开启\n\n优化评论区加载: 默认开启，配置为"#"时关闭\n\n空降助手: 默认开启，配置为"#"时关闭\n空降助手策略: 默认直连，建议配置为代理策略\n\n优化CDN: 默认开启，配置为"#"时关闭\nupos-sz-mirrorcos.bilivideo.com (腾讯云)\nupos-sz-mirrorcosb.bilivideo.com (腾讯云)\nupos-sz-mirrorcoso1.bilivideo.com (腾讯云)\nupos-sz-mirrorali.bilivideo.com (阿里云)\nupos-sz-mirroralib.bilivideo.com (阿里云)\nupos-sz-mirroralio1.bilivideo.com (阿里云)\nupos-sz-mirrorcosov.bilivideo.com (腾讯云海外)\nupos-sz-mirroraliov.bilivideo.com (阿里云海外)\n\n屏蔽P2P: 默认开启，配置为"#"时关闭\n\n日志等级\n- 1: DEBUG\n- 2: INFO\n- 3: WARN\n- 4: ERROR\n- 5: OFF
 
 [Rule]
 DOMAIN,dns.google,REJECT,pre-matching,extended-matching

```
</details>
- 处理 res/parsed/kokoryh/config/bilibili.sgmodule · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -2,7 +2,7 @@
 #!desc=拜托，没有广告的哔哩哔哩真的超酷的
 #!category=Enhancement
 #!arguments=动态最常访问:auto,屏蔽热搜:^,创作中心:0,过滤置顶评论广告:1,优化评论区加载:bilibili.request,空降助手:bilibili.airborne,空降助手域名:bsb.prts.cc,空降助手策略:DIRECT,优化CDN:bilibili.cdn,自定义CDN:upos-sz-mirrorcos.bilivideo.com,屏蔽P2P:DEST-PORT,日志等级:4
-#!arguments-desc=动态最常访问\n- auto: 仅当列表中存在直播状态时显示\n- show: 显示\n- hide: 隐藏\n\n屏蔽热搜: 默认开启，配置为"#"时关闭\n\n创作中心\n- 0: 隐藏\n- 1: 显示\n\n过滤置顶评论广告\n- 0: 关闭\n- 1: 开启\n\n优化评论区加载: 默认开启，配置为"#"时关闭\n\n空降助手: 默认开启，配置为"#"时关闭\n空降助手策略: 默认直连，建议配置为代理策略\n\n优化CDN: 默认开启，配置为"#"时关闭\nupos-sz-mirrorcos.bilivideo.com (腾讯云)\nupos-sz-mirrorali.bilivideo.com (阿里云)\nupos-sz-mirrorcosov.bilivideo.com (腾讯云海外)\nupos-sz-mirroraliov.bilivideo.com (阿里云海外)\n\n屏蔽P2P: 默认开启，配置为"#"时关闭\n\n日志等级\n- 1: DEBUG\n- 2: INFO\n- 3: WARN\n- 4: ERROR\n- 5: OFF
+#!arguments-desc=动态最常访问\n- auto: 仅当列表中存在直播状态时显示\n- show: 显示\n- hide: 隐藏\n\n屏蔽热搜: 默认开启，配置为"#"时关闭\n\n创作中心\n- 0: 隐藏\n- 1: 显示\n\n过滤置顶评论广告\n- 0: 关闭\n- 1: 开启\n\n优化评论区加载: 默认开启，配置为"#"时关闭\n\n空降助手: 默认开启，配置为"#"时关闭\n空降助手策略: 默认直连，建议配置为代理策略\n\n优化CDN: 默认开启，配置为"#"时关闭\nupos-sz-mirrorcos.bilivideo.com (腾讯云)\nupos-sz-mirrorcosb.bilivideo.com (腾讯云)\nupos-sz-mirrorcoso1.bilivideo.com (腾讯云)\nupos-sz-mirrorali.bilivideo.com (阿里云)\nupos-sz-mirroralib.bilivideo.com (阿里云)\nupos-sz-mirroralio1.bilivideo.com (阿里云)\nupos-sz-mirrorcosov.bilivideo.com (腾讯云海外)\nupos-sz-mirroraliov.bilivideo.com (阿里云海外)\n\n屏蔽P2P: 默认开启，配置为"#"时关闭\n\n日志等级\n- 1: DEBUG\n- 2: INFO\n- 3: WARN\n- 4: ERROR\n- 5: OFF
 
 [Rule]
 DOMAIN,dns.google,REJECT,pre-matching,extended-matching

```
</details>
- 原始 res/source/nekosayax/js/egern.proto.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -77,10 +77,43 @@
             if(url.includes("309751")){
                 const pbListResIdlObj = PbListResIdl.fromBinary(binaryBody,{readUnknownField: true});
                 let isModify = false;
-                if(pbListResIdlObj.data?.firstFloor?.novelRecomCard){
-                    pbListResIdlObj.data.firstFloor.novelRecomCard = null;
+                const stripPostAd = (post) => {
+                    let changed = false;
+                    if(post.outerItem){ post.outerItem = null; changed = true; }
+                    if(post.novelRecomCard){ post.novelRecomCard = null; changed = true; }
+                    const unknownFields = post[Symbol.for('protobuf-ts/unknown')];
+                    if(unknownFields?.some(f => f.no === 55)){
+                        post[Symbol.for('protobuf-ts/unknown')] = unknownFields.filter(f => f.no !== 55);
+                        changed = true;
+                    }
+                    return changed;
+                };
+                if(pbListResIdlObj.data?.firstFloor && stripPostAd(pbListResIdlObj.data.firstFloor)){
                     isModify = true;
                 }
+                const dataUnknown = pbListResIdlObj.data?.[Symbol.for('protobuf-ts/unknown')];
+                if(dataUnknown?.length){
+                    for(const field of dataUnknown){
+                        if(field.no === 7){
+                            let offset = 0;
+                            while(field.data[offset] & 0x80) offset++;
+                            offset++;
+                            const post = Post.fromBinary(field.data.subarray(offset),{readUnknownField: true});
+                            if(stripPostAd(post)){
+                                const postBinary = Post.toBinary(post);
+                                const prefix = [];
+                                let length = postBinary.length;
+                                while(length > 0x7f){ prefix.push((length & 0x7f) | 0x80); length >>= 7; }
+                                prefix.push(length);
+                                const merged = new Uint8Array(prefix.length + postBinary.length);
+                                merged.set(prefix);
+                                merged.set(postBinary, prefix.length);
+                                field.data = merged;
+                                isModify = true;
+                            }
+                        }
+                    }
+                }
                 if(isModify){
                     body = PbListResIdl.toBinary(pbListResIdlObj);
                 } else {

```
</details>
- 处理 res/parsed/nekosayax/js/egern.proto.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -3259,10 +3259,58 @@
           readUnknownField: true
         });
         let isModify = false;
-        if (pbListResIdlObj.data?.firstFloor?.novelRecomCard) {
-          pbListResIdlObj.data.firstFloor.novelRecomCard = null;
+        const stripPostAd = (post) => {
+          let changed = false;
+          if (post.outerItem) {
+            post.outerItem = null;
+            changed = true;
+          }
+          if (post.novelRecomCard) {
+            post.novelRecomCard = null;
+            changed = true;
+          }
+          const unknownFields = post[Symbol.for('protobuf-ts/unknown')];
+          if (unknownFields?.some(f => f.no === 55)) {
+            post[Symbol.for('protobuf-ts/unknown')] = unknownFields.filter(
+              f => f.no !== 55);
+            changed = true;
+          }
+          return changed;
+        };
+        if (pbListResIdlObj.data?.firstFloor && stripPostAd(pbListResIdlObj
+            .data.firstFloor)) {
           isModify = true;
         }
+        const dataUnknown = pbListResIdlObj.data?.[Symbol.for(
+          'protobuf-ts/unknown')];
+        if (dataUnknown?.length) {
+          for (const field of dataUnknown) {
+            if (field.no === 7) {
+              let offset = 0;
+              while (field.data[offset] & 0x80) offset++;
+              offset++;
+              const post = Post.fromBinary(field.data.subarray(offset), {
+                readUnknownField: true
+              });
+              if (stripPostAd(post)) {
+                const postBinary = Post.toBinary(post);
+                const prefix = [];
+                let length = postBinary.length;
+                while (length > 0x7f) {
+                  prefix.push((length & 0x7f) | 0x80);
+                  length >>= 7;
+                }
+                prefix.push(length);
+                const merged = new Uint8Array(prefix.length + postBinary
+                  .length);
+                merged.set(prefix);
+                merged.set(postBinary, prefix.length);
+                field.data = merged;
+                isModify = true;
+              }
+            }
+          }
+        }
         if (isModify) {
           body = PbListResIdl.toBinary(pbListResIdlObj);
         } else {

```
</details>
- 原始 res/source/nekosayax/js/loon.proto.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -80,10 +80,43 @@
             if(url.includes("309751")){
                 const pbListResIdlObj = PbListResIdl.fromBinary(binaryBody,{readUnknownField: true});
                 let isModify = false;
-                if(pbListResIdlObj.data?.firstFloor?.novelRecomCard){
-                    pbListResIdlObj.data.firstFloor.novelRecomCard = null;
+                const stripPostAd = (post) => {
+                    let changed = false;
+                    if(post.outerItem){ post.outerItem = null; changed = true; }
+                    if(post.novelRecomCard){ post.novelRecomCard = null; changed = true; }
+                    const unknownFields = post[Symbol.for('protobuf-ts/unknown')];
+                    if(unknownFields?.some(f => f.no === 55)){
+                        post[Symbol.for('protobuf-ts/unknown')] = unknownFields.filter(f => f.no !== 55);
+                        changed = true;
+                    }
+                    return changed;
+                };
+                if(pbListResIdlObj.data?.firstFloor && stripPostAd(pbListResIdlObj.data.firstFloor)){
                     isModify = true;
                 }
+                const dataUnknown = pbListResIdlObj.data?.[Symbol.for('protobuf-ts/unknown')];
+                if(dataUnknown?.length){
+                    for(const field of dataUnknown){
+                        if(field.no === 7){
+                            let offset = 0;
+                            while(field.data[offset] & 0x80) offset++;
+                            offset++;
+                            const post = Post.fromBinary(field.data.subarray(offset),{readUnknownField: true});
+                            if(stripPostAd(post)){
+                                const postBinary = Post.toBinary(post);
+                                const prefix = [];
+                                let length = postBinary.length;
+                                while(length > 0x7f){ prefix.push((length & 0x7f) | 0x80); length >>= 7; }
+                                prefix.push(length);
+                                const merged = new Uint8Array(prefix.length + postBinary.length);
+                                merged.set(prefix);
+                                merged.set(postBinary, prefix.length);
+                                field.data = merged;
+                                isModify = true;
+                            }
+                        }
+                    }
+                }
                 if(isModify){
                     body = PbListResIdl.toBinary(pbListResIdlObj);
                 } else {

```
</details>
- 处理 res/parsed/nekosayax/js/loon.proto.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -3260,10 +3260,58 @@
           readUnknownField: true
         });
         let isModify = false;
-        if (pbListResIdlObj.data?.firstFloor?.novelRecomCard) {
-          pbListResIdlObj.data.firstFloor.novelRecomCard = null;
+        const stripPostAd = (post) => {
+          let changed = false;
+          if (post.outerItem) {
+            post.outerItem = null;
+            changed = true;
+          }
+          if (post.novelRecomCard) {
+            post.novelRecomCard = null;
+            changed = true;
+          }
+          const unknownFields = post[Symbol.for('protobuf-ts/unknown')];
+          if (unknownFields?.some(f => f.no === 55)) {
+            post[Symbol.for('protobuf-ts/unknown')] = unknownFields.filter(
+              f => f.no !== 55);
+            changed = true;
+          }
+          return changed;
+        };
+        if (pbListResIdlObj.data?.firstFloor && stripPostAd(pbListResIdlObj.data
+            .firstFloor)) {
           isModify = true;
         }
+        const dataUnknown = pbListResIdlObj.data?.[Symbol.for(
+          'protobuf-ts/unknown')];
+        if (dataUnknown?.length) {
+          for (const field of dataUnknown) {
+            if (field.no === 7) {
+              let offset = 0;
+              while (field.data[offset] & 0x80) offset++;
+              offset++;
+              const post = Post.fromBinary(field.data.subarray(offset), {
+                readUnknownField: true
+              });
+              if (stripPostAd(post)) {
+                const postBinary = Post.toBinary(post);
+                const prefix = [];
+                let length = postBinary.length;
+                while (length > 0x7f) {
+                  prefix.push((length & 0x7f) | 0x80);
+                  length >>= 7;
+                }
+                prefix.push(length);
+                const merged = new Uint8Array(prefix.length + postBinary
+                .length);
+                merged.set(prefix);
+                merged.set(postBinary, prefix.length);
+                field.data = merged;
+                isModify = true;
+              }
+            }
+          }
+        }
         if (isModify) {
           body = PbListResIdl.toBinary(pbListResIdlObj);
         } else {

```
</details>
- 原始 res/source/nekosayax/js/qx.proto.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -76,10 +76,43 @@
             if(url.includes("309751")){
                 const pbListResIdlObj = PbListResIdl.fromBinary(binaryBody,{readUnknownField: true});
                 let isModify = false;
-                if(pbListResIdlObj.data?.firstFloor?.novelRecomCard){
-                    pbListResIdlObj.data.firstFloor.novelRecomCard = null;
+                const stripPostAd = (post) => {
+                    let changed = false;
+                    if(post.outerItem){ post.outerItem = null; changed = true; }
+                    if(post.novelRecomCard){ post.novelRecomCard = null; changed = true; }
+                    const unknownFields = post[Symbol.for('protobuf-ts/unknown')];
+                    if(unknownFields?.some(f => f.no === 55)){
+                        post[Symbol.for('protobuf-ts/unknown')] = unknownFields.filter(f => f.no !== 55);
+                        changed = true;
+                    }
+                    return changed;
+                };
+                if(pbListResIdlObj.data?.firstFloor && stripPostAd(pbListResIdlObj.data.firstFloor)){
                     isModify = true;
                 }
+                const dataUnknown = pbListResIdlObj.data?.[Symbol.for('protobuf-ts/unknown')];
+                if(dataUnknown?.length){
+                    for(const field of dataUnknown){
+                        if(field.no === 7){
+                            let offset = 0;
+                            while(field.data[offset] & 0x80) offset++;
+                            offset++;
+                            const post = Post.fromBinary(field.data.subarray(offset),{readUnknownField: true});
+                            if(stripPostAd(post)){
+                                const postBinary = Post.toBinary(post);
+                                const prefix = [];
+                                let length = postBinary.length;
+                                while(length > 0x7f){ prefix.push((length & 0x7f) | 0x80); length >>= 7; }
+                                prefix.push(length);
+                                const merged = new Uint8Array(prefix.length + postBinary.length);
+                                merged.set(prefix);
+                                merged.set(postBinary, prefix.length);
+                                field.data = merged;
+                                isModify = true;
+                            }
+                        }
+                    }
+                }
                 if(isModify){
                     body = PbListResIdl.toBinary(pbListResIdlObj);
                 } else {

```
</details>
- 处理 res/parsed/nekosayax/js/qx.proto.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -3258,10 +3258,58 @@
           readUnknownField: true
         });
         let isModify = false;
-        if (pbListResIdlObj.data?.firstFloor?.novelRecomCard) {
-          pbListResIdlObj.data.firstFloor.novelRecomCard = null;
+        const stripPostAd = (post) => {
+          let changed = false;
+          if (post.outerItem) {
+            post.outerItem = null;
+            changed = true;
+          }
+          if (post.novelRecomCard) {
+            post.novelRecomCard = null;
+            changed = true;
+          }
+          const unknownFields = post[Symbol.for('protobuf-ts/unknown')];
+          if (unknownFields?.some(f => f.no === 55)) {
+            post[Symbol.for('protobuf-ts/unknown')] = unknownFields.filter(
+              f => f.no !== 55);
+            changed = true;
+          }
+          return changed;
+        };
+        if (pbListResIdlObj.data?.firstFloor && stripPostAd(pbListResIdlObj.data
+            .firstFloor)) {
           isModify = true;
         }
+        const dataUnknown = pbListResIdlObj.data?.[Symbol.for(
+          'protobuf-ts/unknown')];
+        if (dataUnknown?.length) {
+          for (const field of dataUnknown) {
+            if (field.no === 7) {
+              let offset = 0;
+              while (field.data[offset] & 0x80) offset++;
+              offset++;
+              const post = Post.fromBinary(field.data.subarray(offset), {
+                readUnknownField: true
+              });
+              if (stripPostAd(post)) {
+                const postBinary = Post.toBinary(post);
+                const prefix = [];
+                let length = postBinary.length;
+                while (length > 0x7f) {
+                  prefix.push((length & 0x7f) | 0x80);
+                  length >>= 7;
+                }
+                prefix.push(length);
+                const merged = new Uint8Array(prefix.length + postBinary
+                .length);
+                merged.set(prefix);
+                merged.set(postBinary, prefix.length);
+                field.data = merged;
+                isModify = true;
+              }
+            }
+          }
+        }
         if (isModify) {
           body = PbListResIdl.toBinary(pbListResIdlObj);
         } else {

```
</details>
- 原始 res/source/nekosayax/js/surge.proto.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -77,10 +77,43 @@
             if(url.includes("309751")){
                 const pbListResIdlObj = PbListResIdl.fromBinary(binaryBody,{readUnknownField: true});
                 let isModify = false;
-                if(pbListResIdlObj.data?.firstFloor?.novelRecomCard){
-                    pbListResIdlObj.data.firstFloor.novelRecomCard = null;
+                const stripPostAd = (post) => {
+                    let changed = false;
+                    if(post.outerItem){ post.outerItem = null; changed = true; }
+                    if(post.novelRecomCard){ post.novelRecomCard = null; changed = true; }
+                    const unknownFields = post[Symbol.for('protobuf-ts/unknown')];
+                    if(unknownFields?.some(f => f.no === 55)){
+                        post[Symbol.for('protobuf-ts/unknown')] = unknownFields.filter(f => f.no !== 55);
+                        changed = true;
+                    }
+                    return changed;
+                };
+                if(pbListResIdlObj.data?.firstFloor && stripPostAd(pbListResIdlObj.data.firstFloor)){
                     isModify = true;
                 }
+                const dataUnknown = pbListResIdlObj.data?.[Symbol.for('protobuf-ts/unknown')];
+                if(dataUnknown?.length){
+                    for(const field of dataUnknown){
+                        if(field.no === 7){
+                            let offset = 0;
+                            while(field.data[offset] & 0x80) offset++;
+                            offset++;
+                            const post = Post.fromBinary(field.data.subarray(offset),{readUnknownField: true});
+                            if(stripPostAd(post)){
+                                const postBinary = Post.toBinary(post);
+                                const prefix = [];
+                                let length = postBinary.length;
+                                while(length > 0x7f){ prefix.push((length & 0x7f) | 0x80); length >>= 7; }
+                                prefix.push(length);
+                                const merged = new Uint8Array(prefix.length + postBinary.length);
+                                merged.set(prefix);
+                                merged.set(postBinary, prefix.length);
+                                field.data = merged;
+                                isModify = true;
+                            }
+                        }
+                    }
+                }
                 if(isModify){
                     body = PbListResIdl.toBinary(pbListResIdlObj);
                 } else {

```
</details>
- 处理 res/parsed/nekosayax/js/surge.proto.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -3263,10 +3263,58 @@
           readUnknownField: true
         });
         let isModify = false;
-        if (pbListResIdlObj.data?.firstFloor?.novelRecomCard) {
-          pbListResIdlObj.data.firstFloor.novelRecomCard = null;
+        const stripPostAd = (post) => {
+          let changed = false;
+          if (post.outerItem) {
+            post.outerItem = null;
+            changed = true;
+          }
+          if (post.novelRecomCard) {
+            post.novelRecomCard = null;
+            changed = true;
+          }
+          const unknownFields = post[Symbol.for('protobuf-ts/unknown')];
+          if (unknownFields?.some(f => f.no === 55)) {
+            post[Symbol.for('protobuf-ts/unknown')] = unknownFields.filter(
+              f => f.no !== 55);
+            changed = true;
+          }
+          return changed;
+        };
+        if (pbListResIdlObj.data?.firstFloor && stripPostAd(pbListResIdlObj.data
+            .firstFloor)) {
           isModify = true;
         }
+        const dataUnknown = pbListResIdlObj.data?.[Symbol.for(
+          'protobuf-ts/unknown')];
+        if (dataUnknown?.length) {
+          for (const field of dataUnknown) {
+            if (field.no === 7) {
+              let offset = 0;
+              while (field.data[offset] & 0x80) offset++;
+              offset++;
+              const post = Post.fromBinary(field.data.subarray(offset), {
+                readUnknownField: true
+              });
+              if (stripPostAd(post)) {
+                const postBinary = Post.toBinary(post);
+                const prefix = [];
+                let length = postBinary.length;
+                while (length > 0x7f) {
+                  prefix.push((length & 0x7f) | 0x80);
+                  length >>= 7;
+                }
+                prefix.push(length);
+                const merged = new Uint8Array(prefix.length + postBinary
+                .length);
+                merged.set(prefix);
+                merged.set(postBinary, prefix.length);
+                field.data = merged;
+                isModify = true;
+              }
+            }
+          }
+        }
         if (isModify) {
           body = PbListResIdl.toBinary(pbListResIdlObj);
         } else {

```
</details>
- 原始 res/source/xingjiu29/config/zhihu.plugin · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -3,7 +3,7 @@
 #!author = 杏九
 #!homepage = https://t.me/XinG9102
 #!tag = 去广告
-#!icon = https://is1-ssl.mzstatic.com/image/thumb/Purple221/v4/07/14/06/0714065f-9380-dc39-6978-f8f12e9b6c63/AppIcon-0-0-1x_U007emarketing-0-7-0-sRGB-85-220.png/512x512bb.jpg
+#!icon = https://raw.githubusercontent.com/xingjiu29/Zhihu/main/Zhihu.png
 #!loon_version = 3.5.3(1014)
 
 [Argument]

```
</details>
- 处理 res/parsed/xingjiu29/config/zhihu.plugin · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -3,7 +3,7 @@
 #!author = 杏九
 #!homepage = https://t.me/XinG9102
 #!tag = 去广告
-#!icon = https://is1-ssl.mzstatic.com/image/thumb/Purple221/v4/07/14/06/0714065f-9380-dc39-6978-f8f12e9b6c63/AppIcon-0-0-1x_U007emarketing-0-7-0-sRGB-85-220.png/512x512bb.jpg
+#!icon = https://raw.githubusercontent.com/xingjiu29/Zhihu/main/Zhihu.png
 #!loon_version = 3.5.3(1014)
 
 [Argument]

```
</details>
