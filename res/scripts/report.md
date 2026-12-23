生成时间：2026-12-23 09:12:59（北京时间 UTC+8）

## 统计

目录 23 · 资源 955 · 插件 199 · 脚本 537 · 其他 219
新增 25 · 更新 18 · 删除 0 · 无变化 912
下载失败 0 · 写入失败 0 · 格式化失败 0 · 上游空文件 0

## 异常

无

## 更新

- 原始 res/source/IBL3ND/js/lottery-widget.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -147,10 +147,12 @@
     minScale: opts.minScale || 0.6
   });
 
+  const isSmall = ctx.widgetFamily === 'systemSmall';
   const totalBalls = data?.openCodeArr?.length || 0;
-  const ballSize = totalBalls > 7 ? 36 : 40;
-  const ballGap = totalBalls > 7 ? 6 : 8;
-  const fontSize = totalBalls > 7 ? 15 : 17;
+  // 小尺寸内宽约 142pt：球改 30pt 两行排（每行最多 4 个），3 个球时放大到 36pt 一行
+  const ballSize = isSmall ? (totalBalls <= 3 ? 36 : 30) : (totalBalls > 7 ? 36 : 40);
+  const ballGap = isSmall ? 6 : (totalBalls > 7 ? 6 : 8);
+  const fontSize = isSmall ? (totalBalls <= 3 ? 16 : 14) : (totalBalls > 7 ? 15 : 17);
 
   // 球配色（照抄节日倒计时胶囊配方）：低 alpha 底 + 同色系深浅自适应文字，不用白字
   const getBallColors = (color) => {
@@ -200,24 +202,27 @@
     gap: 6,
     children: [
       text(`〔${data?.lotteryName || displayName}〕`, {
-        size: 16,
+        size: isSmall ? 13 : 16,
         weight: 'semibold',
         color: C.title
       }),
       text(`第${issueNum}期`, {
-        size: 16,
+        size: isSmall ? 13 : 16,
         weight: 'medium',
         color: C.text
       }),
-      { type: 'spacer' },
-      text(data?.dateStr || '', {
-        size: 14,
-        color: C.date
-      }),
-      text(data?.weekDay || '', {
-        size: 14,
-        color: C.date
-      })
+      // 小尺寸放不下日期，只留名称和期号
+      ...(isSmall ? [] : [
+        { type: 'spacer' },
+        text(data?.dateStr || '', {
+          size: 14,
+          color: C.date
+        }),
+        text(data?.weekDay || '', {
+          size: 14,
+          color: C.date
+        })
+      ])
     ]
   };
 
@@ -242,6 +247,24 @@
     children: balls
   };
 
+  // 小尺寸球分行：每行最多 4 个（3 个球时一行），行间 6pt
+  const ballsRows = (() => {
+    if (!isSmall) return [ballsRow];
+    const perRow = balls.length <= 3 ? balls.length : 4;
+    const rows = [];
+    for (let i = 0; i < balls.length; i += perRow) {
+      rows.push({
+        type: 'stack',
+        direction: 'row',
+        alignItems: 'center',
+        justifyContent: 'center',
+        gap: ballGap,
+        children: balls.slice(i, i + perRow)
+      });
+    }
+    return rows;
+  })();
+
   const bottomRow = {
     type: 'stack',
     direction: 'row',
@@ -305,15 +328,29 @@
     ...extra,
   });
 
-  if (ctx.widgetFamily === 'systemSmall') {
+  if (isSmall) {
+    const hasData = data && data.openCodeArr && data.openCodeArr.length > 0;
     return buildWidget({
-      padding: 14,
-      gap: 8,
-      children: [
+      padding: 12,
+      gap: 6,
+      children: hasData ? [
         header,
-        { type: 'spacer', length: 6 },
-        data && data.openCodeArr ? ballsRow : content
-      ]
+        { type: 'spacer', flex: 1 },
+        ...ballsRows.flatMap((row, i) => i === 0 ? [row] : [{ type: 'spacer', length: 6 }, row]),
+        { type: 'spacer', flex: 1 },
+        {
+          type: 'stack',
+          direction: 'row',
+          alignItems: 'center',
+          gap: 4,
+          children: [
+            text('奖池', { size: 11, color: C.sub }),
+            text(data?.poolText || '0', { size: 12, color: C.pool, weight: 'semibold' }),
+            { type: 'spacer' },
+            text(data?.officeTime ? `${data.officeTime}开奖` : '', { size: 11, color: C.sub })
+          ]
+        }
+      ] : [header, content]
     });
   }
 

```
</details>
- 处理 res/parsed/IBL3ND/js/lottery-widget.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -239,10 +239,14 @@
     minScale: opts.minScale || 0.6
   });
 
+  const isSmall = ctx.widgetFamily === 'systemSmall';
   const totalBalls = data?.openCodeArr?.length || 0;
-  const ballSize = totalBalls > 7 ? 36 : 40;
-  const ballGap = totalBalls > 7 ? 6 : 8;
-  const fontSize = totalBalls > 7 ? 15 : 17;
+  // 小尺寸内宽约 142pt：球改 30pt 两行排（每行最多 4 个），3 个球时放大到 36pt 一行
+  const ballSize = isSmall ? (totalBalls <= 3 ? 36 : 30) : (totalBalls > 7 ?
+    36 : 40);
+  const ballGap = isSmall ? 6 : (totalBalls > 7 ? 6 : 8);
+  const fontSize = isSmall ? (totalBalls <= 3 ? 16 : 14) : (totalBalls > 7 ?
+    15 : 17);
 
   // 球配色（照抄节日倒计时胶囊配方）：低 alpha 底 + 同色系深浅自适应文字，不用白字
   const getBallColors = (color) => {
@@ -313,26 +317,28 @@
     gap: 6,
     children: [
       text(`〔${data?.lotteryName || displayName}〕`, {
-        size: 16,
+        size: isSmall ? 13 : 16,
         weight: 'semibold',
         color: C.title
       }),
       text(`第${issueNum}期`, {
-        size: 16,
+        size: isSmall ? 13 : 16,
         weight: 'medium',
         color: C.text
       }),
-      {
-        type: 'spacer'
-      },
-      text(data?.dateStr || '', {
-        size: 14,
-        color: C.date
-      }),
-      text(data?.weekDay || '', {
-        size: 14,
-        color: C.date
-      })
+      // 小尺寸放不下日期，只留名称和期号
+      ...(isSmall ? [] : [{
+          type: 'spacer'
+        },
+        text(data?.dateStr || '', {
+          size: 14,
+          color: C.date
+        }),
+        text(data?.weekDay || '', {
+          size: 14,
+          color: C.date
+        })
+      ])
     ]
   };
 
@@ -357,6 +363,24 @@
     children: balls
   };
 
+  // 小尺寸球分行：每行最多 4 个（3 个球时一行），行间 6pt
+  const ballsRows = (() => {
+    if (!isSmall) return [ballsRow];
+    const perRow = balls.length <= 3 ? balls.length : 4;
+    const rows = [];
+    for (let i = 0; i < balls.length; i += perRow) {
+      rows.push({
+        type: 'stack',
+        direction: 'row',
+        alignItems: 'center',
+        justifyContent: 'center',
+        gap: ballGap,
+        children: balls.slice(i, i + perRow)
+      });
+    }
+    return rows;
+  })();
+
   const bottomRow = {
     type: 'stack',
     direction: 'row',
@@ -440,18 +464,50 @@
     ...extra,
   });
 
-  if (ctx.widgetFamily === 'systemSmall') {
+  if (isSmall) {
+    const hasData = data && data.openCodeArr && data.openCodeArr.length > 0;
     return buildWidget({
-      padding: 14,
-      gap: 8,
-      children: [
+      padding: 12,
+      gap: 6,
+      children: hasData ? [
         header,
         {
           type: 'spacer',
+          flex: 1
+        },
+        ...ballsRows.flatMap((row, i) => i === 0 ? [row] : [{
+          type: 'spacer',
           length: 6
+        }, row]),
+        {
+          type: 'spacer',
+          flex: 1
         },
-        data && data.openCodeArr ? ballsRow : content
-      ]
+        {
+          type: 'stack',
+          direction: 'row',
+          alignItems: 'center',
+          gap: 4,
+          children: [
+            text('奖池', {
+              size: 11,
+              color: C.sub
+            }),
+            text(data?.poolText || '0', {
+              size: 12,
+              color: C.pool,
+              weight: 'semibold'
+            }),
+            {
+              type: 'spacer'
+            },
+            text(data?.officeTime ? `${data.officeTime}开奖` : '', {
+              size: 11,
+              color: C.sub
+            })
+          ]
+        }
+      ] : [header, content]
     });
   }
 

```
</details>
- 原始 res/source/IBL3ND/js/sub-widget.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -33,6 +33,7 @@
  * - 大尺寸 (systemLarge)：自动显示 5 条
  * - 最多支持 5 个机场 中小尺寸展示受限 大尺寸显示五个 需要显示多条 可以在组件页面右上角 重新添加组件就可以了 祝您使用愉快！
  * - 加了缓存机制 如果数据存在且距离上次请求未超过 1 小时，则直接返回缓存结果，不再发起网络请求，避免风控 导致机场主拉黑
+ * - 今日/本月已用：本地记录每日用量快照推算（首次安装从 0 开始统计，之后逐日准确；本月按重置日算周期，没填重置日按自然月）
  */
 
 export default async function (ctx) {
@@ -162,7 +163,7 @@
  if (cache) {
   try {
    const parsed = JSON.parse(cache);
-   if (Date.now() - parsed.time < CACHE_TIME) {
+   if (Date.now() - parsed.time < CACHE_TIME && parsed.data.todayUsed !== undefined) {
   return {
     ...parsed.data,
     name: slot.name,
@@ -188,6 +189,7 @@
       const totalBytes = info.total || 0;
       const percent = totalBytes > 0 ? (used / totalBytes) * 100 : 0;
 
+      const hist = await updateHistory(ctx, slot, used);
       const result = {
         error: null,
         used,
@@ -195,6 +197,9 @@
         percent,
         expire: info.expire || null,
         remainDays: slot.resetDay ? getRemainingDays(slot.resetDay) : null,
+        todayUsed: hist.todayUsed,
+        monthUsed: hist.monthUsed,
+        points: hist.points,
       };
 
       await ctx.storage.set(cacheKey, JSON.stringify({
@@ -217,7 +222,7 @@
 }
 
 function buildCard(result, colors, ctx, isMediumThree) {
- const { name, error, used, totalBytes, percent, expire, remainDays } = result;
+ const { name, error, used, totalBytes, percent, expire, remainDays, todayUsed, monthUsed, points } = result;
 
  let statusColor = colors.accentGreen;
  if (error) statusColor = colors.accentRed;
@@ -282,6 +287,13 @@
     children: [
      { type: "image", src: "sf-symbol:circle.fill", width: 6, height: 6, color: statusColor },
      { type: "text", text: name, font: { size: "caption2", weight: "semibold" }, textColor: colors.textPrimary, flex: 1 },
+     ...(ctx.widgetFamily === "systemSmall" ? [] : [
+       { type: "spacer" },
+       ...(todayUsed > 0 ? [{ type: "text", text: `今日 ${formatBytes(todayUsed)}`, font: { size: "caption2", weight: "medium" }, textColor: colors.textTertiary }] : []),
+       { type: "spacer" },
+       ...(monthUsed > 0 ? [{ type: "text", text: `本月 ${formatBytes(monthUsed)}`, font: { size: "caption2", weight: "medium" }, textColor: colors.textTertiary }] : []),
+       { type: "spacer" },
+     ]),
      { type: "text", text: `${Math.round(progressPercent)}%`, font: { size: "caption2", weight: "bold" }, textColor: statusColor },
     ],
    },
@@ -314,6 +326,72 @@
  };
 }
 
+function dayKey(d) {
+ return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
+}
+
+async function updateHistory(ctx, slot, used) {
+ const key = `sub_hist_${slot.url}`;
+ let hist = { snaps: {}, points: [] };
+ try {
+  const raw = await ctx.storage.get(key);
+  if (raw) hist = JSON.parse(raw);
+ } catch {}
+ if (!hist.snaps) hist.snaps = {};
+ if (!Array.isArray(hist.points)) hist.points = [];
+
+ const now = new Date();
+ const today = dayKey(now);
+ if (!hist.snaps[today]) hist.snaps[today] = { first: used, last: used };
+ else hist.snaps[today].last = used;
+
+ hist.points.push(used);
+ if (hist.points.length > 48) hist.points = hist.points.slice(-48);
+
+ const cutoff = dayKey(new Date(now.getTime() - 62 * 86400000));
+ for (const k of Object.keys(hist.snaps)) if (k < cutoff) delete hist.snaps[k];
+
+ const yesterday = dayKey(new Date(now.getTime() - 86400000));
+ const todayBase = hist.snaps[yesterday] ? hist.snaps[yesterday].last : hist.snaps[today].first;
+ const todayUsed = used >= todayBase ? used - todayBase : used;
+
+ let cycleStart;
+ if (slot.resetDay) {
+  const maxDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
+  const safeDay = Math.min(slot.resetDay, maxDay);
+  cycleStart = now.getDate() >= safeDay
+   ? dayKey(new Date(now.getFullYear(), now.getMonth(), safeDay))
+   : dayKey(new Date(now.getFullYear(), now.getMonth() - 1, Math.min(slot.resetDay, new Date(now.getFullYear(), now.getMonth(), 0).getDate())));
+ } else {
+  cycleStart = dayKey(new Date(now.getFullYear(), now.getMonth(), 1));
+ }
+ const days = Object.keys(hist.snaps).sort();
+ let monthBase = null;
+ for (const k of days) {
+  if (k < cycleStart) monthBase = hist.snaps[k].last;
+  else if (monthBase === null) monthBase = hist.snaps[k].first;
+ }
+ if (monthBase === null) monthBase = used;
+ const monthUsed = used >= monthBase ? used - monthBase : used;
+
+ try { await ctx.storage.set(key, JSON.stringify(hist)); } catch {}
+ return { todayUsed, monthUsed, points: hist.points };
+}
+
+function sparkline(points) {
+ const pts = Array.isArray(points) && points.length ? points : [0, 0];
+ const w = 120, h = 14, pad = 2;
+ const min = Math.min(...pts), max = Math.max(...pts);
+ const range = max - min || 1;
+ const coords = pts.map((v, i) => {
+  const x = pts.length === 1 ? w / 2 : pad + (i * (w - pad * 2)) / (pts.length - 1);
+  const y = h - pad - ((v - min) / range) * (h - pad * 2);
+  return `${x.toFixed(1)},${y.toFixed(1)}`;
+ }).join(" ");
+ const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'><polyline points='${coords}' fill='none' stroke='%23FF3B30' stroke-width='1.5' stroke-linejoin='round' stroke-linecap='round'/></svg>`;
+ return `data:image/svg+xml;utf8,${svg}`;
+}
+
 const UA_LIST = [
  { "User-Agent": "Quantumult%20X/1.5.2" },
  { "User-Agent": "clash-verge-rev/2.3.1", Accept: "application/x-yaml,text/plain,*/*" },

```
</details>
- 处理 res/parsed/IBL3ND/js/sub-widget.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -33,6 +33,7 @@
  * - 大尺寸 (systemLarge)：自动显示 5 条
  * - 最多支持 5 个机场 中小尺寸展示受限 大尺寸显示五个 需要显示多条 可以在组件页面右上角 重新添加组件就可以了 祝您使用愉快！
  * - 加了缓存机制 如果数据存在且距离上次请求未超过 1 小时，则直接返回缓存结果，不再发起网络请求，避免风控 导致机场主拉黑
+ * - 今日/本月已用：本地记录每日用量快照推算（首次安装从 0 开始统计，之后逐日准确；本月按重置日算周期，没填重置日按自然月）
  */
 
 export default async function(ctx) {
@@ -241,7 +242,8 @@
   if (cache) {
     try {
       const parsed = JSON.parse(cache);
-      if (Date.now() - parsed.time < CACHE_TIME) {
+      if (Date.now() - parsed.time < CACHE_TIME && parsed.data.todayUsed !==
+        undefined) {
         return {
           ...parsed.data,
           name: slot.name,
@@ -269,6 +271,7 @@
             const totalBytes = info.total || 0;
             const percent = totalBytes > 0 ? (used / totalBytes) * 100 : 0;
 
+            const hist = await updateHistory(ctx, slot, used);
             const result = {
               error: null,
               used,
@@ -277,6 +280,9 @@
               expire: info.expire || null,
               remainDays: slot.resetDay ? getRemainingDays(slot.resetDay) :
                 null,
+              todayUsed: hist.todayUsed,
+              monthUsed: hist.monthUsed,
+              points: hist.points,
             };
 
             await ctx.storage.set(cacheKey, JSON.stringify({
@@ -315,7 +321,10 @@
     totalBytes,
     percent,
     expire,
-    remainDays
+    remainDays,
+    todayUsed,
+    monthUsed,
+    points
   } = result;
 
   let statusColor = colors.accentGreen;
@@ -423,6 +432,34 @@
             textColor: colors.textPrimary,
             flex: 1
           },
+          ...(ctx.widgetFamily === "systemSmall" ? [] : [{
+              type: "spacer"
+            },
+            ...(todayUsed > 0 ? [{
+              type: "text",
+              text: `今日 ${formatBytes(todayUsed)}`,
+              font: {
+                size: "caption2",
+                weight: "medium"
+              },
+              textColor: colors.textTertiary
+            }] : []),
+            {
+              type: "spacer"
+            },
+            ...(monthUsed > 0 ? [{
+              type: "text",
+              text: `本月 ${formatBytes(monthUsed)}`,
+              font: {
+                size: "caption2",
+                weight: "medium"
+              },
+              textColor: colors.textTertiary
+            }] : []),
+            {
+              type: "spacer"
+            },
+          ]),
           {
             type: "text",
             text: `${Math.round(progressPercent)}%`,
@@ -503,6 +540,94 @@
   };
 }
 
+function dayKey(d) {
+  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
+}
+
+async function updateHistory(ctx, slot, used) {
+  const key = `sub_hist_${slot.url}`;
+  let hist = {
+    snaps: {},
+    points: []
+  };
+  try {
+    const raw = await ctx.storage.get(key);
+    if (raw) hist = JSON.parse(raw);
+  } catch {}
+  if (!hist.snaps) hist.snaps = {};
+  if (!Array.isArray(hist.points)) hist.points = [];
+
+  const now = new Date();
+  const today = dayKey(now);
+  if (!hist.snaps[today]) hist.snaps[today] = {
+    first: used,
+    last: used
+  };
+  else hist.snaps[today].last = used;
+
+  hist.points.push(used);
+  if (hist.points.length > 48) hist.points = hist.points.slice(-48);
+
+  const cutoff = dayKey(new Date(now.getTime() - 62 * 86400000));
+  for (const k of Object.keys(hist.snaps))
+    if (k < cutoff) delete hist.snaps[k];
+
+  const yesterday = dayKey(new Date(now.getTime() - 86400000));
+  const todayBase = hist.snaps[yesterday] ? hist.snaps[yesterday].last : hist
+    .snaps[today].first;
+  const todayUsed = used >= todayBase ? used - todayBase : used;
+
+  let cycleStart;
+  if (slot.resetDay) {
+    const maxDay = new Date(now.getFullYear(), now.getMonth() + 1, 0)
+    .getDate();
+    const safeDay = Math.min(slot.resetDay, maxDay);
+    cycleStart = now.getDate() >= safeDay ?
+      dayKey(new Date(now.getFullYear(), now.getMonth(), safeDay)) :
+      dayKey(new Date(now.getFullYear(), now.getMonth() - 1, Math.min(slot
+        .resetDay, new Date(now.getFullYear(), now.getMonth(), 0)
+        .getDate())));
+  } else {
+    cycleStart = dayKey(new Date(now.getFullYear(), now.getMonth(), 1));
+  }
+  const days = Object.keys(hist.snaps).sort();
+  let monthBase = null;
+  for (const k of days) {
+    if (k < cycleStart) monthBase = hist.snaps[k].last;
+    else if (monthBase === null) monthBase = hist.snaps[k].first;
+  }
+  if (monthBase === null) monthBase = used;
+  const monthUsed = used >= monthBase ? used - monthBase : used;
+
+  try {
+    await ctx.storage.set(key, JSON.stringify(hist));
+  } catch {}
+  return {
+    todayUsed,
+    monthUsed,
+    points: hist.points
+  };
+}
+
+function sparkline(points) {
+  const pts = Array.isArray(points) && points.length ? points : [0, 0];
+  const w = 120,
+    h = 14,
+    pad = 2;
+  const min = Math.min(...pts),
+    max = Math.max(...pts);
+  const range = max - min || 1;
+  const coords = pts.map((v, i) => {
+    const x = pts.length === 1 ? w / 2 : pad + (i * (w - pad * 2)) / (pts
+      .length - 1);
+    const y = h - pad - ((v - min) / range) * (h - pad * 2);
+    return `${x.toFixed(1)},${y.toFixed(1)}`;
+  }).join(" ");
+  const svg =
+    `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'><polyline points='${coords}' fill='none' stroke='%23FF3B30' stroke-width='1.5' stroke-linejoin='round' stroke-linecap='round'/></svg>`;
+  return `data:image/svg+xml;utf8,${svg}`;
+}
+
 const UA_LIST = [{
     "User-Agent": "Quantumult%20X/1.5.2"
   },

```
</details>
- 原始 res/source/MaYIHEI/config/loon-panel.lpx · 新增成功
- 处理 res/parsed/MaYIHEI/config/loon-panel.lpx · 新增成功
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
-#!date=2026-12-17 10:42
+#!date=2026-12-23 03:24
 #!loon_version=3.5.1(978)
 
 [Argument]
@@ -18,9 +18,9 @@
 
 [Rule]
 # P2P端口
-DEST-PORT,4480,REJECT-NO-DROP
-DEST-PORT,4483,REJECT-NO-DROP
-DEST-PORT,9102,REJECT-NO-DROP
+DEST-PORT, 4480, REJECT-NO-DROP
+DEST-PORT, 4483, REJECT-NO-DROP
+DEST-PORT, 9102, REJECT-NO-DROP
 
 # 禁用STUN & P2P
 AND, ((DOMAIN-SUFFIX, chat.bilibili.com), (OR, ((DOMAIN-KEYWORD, stun), (DOMAIN-KEYWORD, tracker), (DOMAIN-KEYWORD, p2p)))), REJECT
@@ -38,8 +38,8 @@
 DOMAIN, dns.google, REJECT
 
 # 开屏广告
-URL-REGEX, "^http:\/\/upos-sz-static\.bilivideo\.com\/ssaxcode\/\w{2}\/\w{2}\/\w{32}-1-SPLASH", REJECT-VIDEO-NO-DROP
 URL-REGEX, "^http:\/\/[\d\.]+:8000\/v1\/resource\/\w{32}-1-SPLASH", REJECT-VIDEO-NO-DROP
+URL-REGEX, "^http:\/\/upos-sz-static\.bilivideo\.com\/ssaxcode\/\w{2}\/\w{2}\/\w{32}-1-SPLASH", REJECT-VIDEO-NO-DROP
 
 [Rewrite]
 # 哔哩哔哩漫画 广告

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
-#!date=2026-12-17 10:42
+#!date=2026-12-23 03:24
 #!loon_version=3.5.1(978)
 
 [Argument]
@@ -18,9 +18,9 @@
 
 [Rule]
 # P2P端口
-DEST-PORT,4480,REJECT-NO-DROP
-DEST-PORT,4483,REJECT-NO-DROP
-DEST-PORT,9102,REJECT-NO-DROP
+DEST-PORT, 4480, REJECT-NO-DROP
+DEST-PORT, 4483, REJECT-NO-DROP
+DEST-PORT, 9102, REJECT-NO-DROP
 
 # 禁用STUN & P2P
 AND, ((DOMAIN-SUFFIX, chat.bilibili.com), (OR, ((DOMAIN-KEYWORD, stun), (DOMAIN-KEYWORD, tracker), (DOMAIN-KEYWORD, p2p)))), REJECT
@@ -38,8 +38,8 @@
 DOMAIN, dns.google, REJECT
 
 # 开屏广告
-URL-REGEX, "^http:\/\/upos-sz-static\.bilivideo\.com\/ssaxcode\/\w{2}\/\w{2}\/\w{32}-1-SPLASH", REJECT-VIDEO-NO-DROP
 URL-REGEX, "^http:\/\/[\d\.]+:8000\/v1\/resource\/\w{32}-1-SPLASH", REJECT-VIDEO-NO-DROP
+URL-REGEX, "^http:\/\/upos-sz-static\.bilivideo\.com\/ssaxcode\/\w{2}\/\w{2}\/\w{32}-1-SPLASH", REJECT-VIDEO-NO-DROP
 
 [Rewrite]
 # 哔哩哔哩漫画 广告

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
-#!date=2026-12-19 15:57
+#!date=2026-12-23 03:29
 #!loon_version=3.5.1(978)
 
 [Rule]
@@ -12,22 +12,16 @@
 
 # ======= A ======= #
 # 阿里巴巴
-AND, ((URL-REGEX, "^http:\/\/.+\/amdc\/mobileDispatch"), (USER-AGENT, "Alibaba*")), REJECT
-DOMAIN-SUFFIX, ut.taobao.com, REJECT
 DOMAIN, dns.alidns.com, REJECT
 DOMAIN, ems.youku.com, REJECT
 DOMAIN, hudong.alicdn.com, REJECT
 DOMAIN, ossgw.alicdn.com, REJECT
+DOMAIN-SUFFIX, ut.taobao.com, REJECT
 IP-CIDR, 203.107.1.1/24, REJECT, no-resolve
+AND, ((URL-REGEX, "^http:\/\/.+\/amdc\/mobileDispatch"), (USER-AGENT, "Alibaba*")), REJECT
 
 # Apple
 DOMAIN, ca.iadsdk.apple.com, DIRECT
-DOMAIN-SUFFIX, ads.internal.unity3d.com, REJECT
-DOMAIN-SUFFIX, ads.prd.ie.internal.unity3d.com, REJECT
-DOMAIN-SUFFIX, advp.apple.com, REJECT
-DOMAIN-SUFFIX, iad-apple.com, REJECT
-DOMAIN-SUFFIX, iadsdk.apple.com, REJECT
-DOMAIN-SUFFIX, unityads.unity3d.com, REJECT
 DOMAIN, advertising.apple.com, REJECT
 DOMAIN, api-adservices.apple.com, REJECT
 DOMAIN, apple.comscoreresearch.com, REJECT
@@ -39,19 +33,25 @@
 DOMAIN, iadworkbench.apple.com, REJECT
 DOMAIN, launch.apple.com, REJECT
 DOMAIN, qwapi.apple.com, REJECT
+DOMAIN-SUFFIX, ads.internal.unity3d.com, REJECT
+DOMAIN-SUFFIX, ads.prd.ie.internal.unity3d.com, REJECT
+DOMAIN-SUFFIX, advp.apple.com, REJECT
+DOMAIN-SUFFIX, iad-apple.com, REJECT
+DOMAIN-SUFFIX, iadsdk.apple.com, REJECT
+DOMAIN-SUFFIX, unityads.unity3d.com, REJECT
 
 # ======= B ======= #
 # 百度
-DOMAIN-SUFFIX, duapps.com, REJECT
-DOMAIN-SUFFIX, cpro.baidu.com, REJECT
-DOMAIN-SUFFIX, pos.baidu.com, REJECT
 DOMAIN, afd.baidu.com, REJECT
 DOMAIN, als.baidu.com, REJECT
 DOMAIN, duclick.baidu.com, REJECT
-DOMAIN, mobads.baidu.com, REJECT
 DOMAIN, mobads-logs.baidu.com, REJECT
+DOMAIN, mobads.baidu.com, REJECT
 DOMAIN, nadvideo2.baidu.com, REJECT
 DOMAIN, nsclick.baidu.com, REJECT
+DOMAIN-SUFFIX, cpro.baidu.com, REJECT
+DOMAIN-SUFFIX, duapps.com, REJECT
+DOMAIN-SUFFIX, pos.baidu.com, REJECT
 
 # 百度地图
 DOMAIN, afdconf.baidu.com, REJECT
@@ -63,10 +63,10 @@
 AND, ((DOMAIN-SUFFIX, pan.baidu.com), (PROTOCOL, TCP)), REJECT
 
 # 泊链停车缴费
-DOMAIN-SUFFIX, zzspider.com, REJECT
+DOMAIN, a.bolink.club, REJECT
 DOMAIN, a.bolinkpay.com, REJECT
 DOMAIN, tsad.bolink.club, REJECT
-DOMAIN, a.bolink.club, REJECT
+DOMAIN-SUFFIX, zzspider.com, REJECT
 URL-REGEX, "^https:\/\/[^\/]+\.bolinkpay\.com\/(unionapi\/ad\/(getadcommon|getZfdNewAd|pushZfbNewResult)|capp\/api\/information\/(getAnXinAd|clickad)|capp\/coupon\/getPasswd3)(\?|$)", REJECT
 
 # ======= C ======= #
@@ -96,42 +96,10 @@
 
 # ======= G ======= #
 # 工商银行
-DOMAIN-SUFFIX, mall.icbc.com.cn, REJECT
 DOMAIN, pageviewp.icbc.com.cn, REJECT
+DOMAIN-SUFFIX, mall.icbc.com.cn, REJECT
 
 # 广告联盟
-AND, ((DOMAIN-KEYWORD, -misc-), (DOMAIN-SUFFIX, zijieapi.com)), REJECT
-AND, ((DOMAIN-KEYWORD, adx-), (DOMAIN-SUFFIX, statisticslinks.com)), REJECT
-AND, ((DOMAIN-KEYWORD, mssdk), (DOMAIN-SUFFIX, zijieapi.com)), REJECT
-DOMAIN-KEYWORD, -ad-sign.byteimg.com, REJECT
-DOMAIN-KEYWORD, -ad., REJECT
-DOMAIN-KEYWORD, -ads-, REJECT
-DOMAIN-KEYWORD, ads.g.doubleclick, REJECT
-DOMAIN-KEYWORD, adservice, REJECT
-DOMAIN-KEYWORD, asiad.byteactivity, REJECT
-DOMAIN-KEYWORD, open.douyin.com, REJECT
-DOMAIN-KEYWORD, pangolin-dsp-toutiao, REJECT
-DOMAIN-KEYWORD, pangolin-sdk-toutiao, REJECT
-DOMAIN-KEYWORD, pangolin.snssdk.com, REJECT
-DOMAIN-KEYWORD, pglstatp-toutiao, REJECT
-DOMAIN-SUFFIX, adintl.cn, REJECT
-DOMAIN-SUFFIX, ads.linkedin.com, REJECT
-DOMAIN-SUFFIX, ads.vungle.com, REJECT
-DOMAIN-SUFFIX, adukwai.com, REJECT
-DOMAIN-SUFFIX, adx.hubcloud.com.cn, REJECT
-DOMAIN-SUFFIX, anythinktech.com, REJECT
-DOMAIN-SUFFIX, applovin.com, REJECT
-DOMAIN-SUFFIX, applvn.com, REJECT
-DOMAIN-SUFFIX, appsflyer.com, REJECT
-DOMAIN-SUFFIX, appsflyersdk.com, REJECT
-DOMAIN-SUFFIX, googleadsserving.cn, REJECT
-DOMAIN-SUFFIX, googlesyndication.com, REJECT
-DOMAIN-SUFFIX, googletagservices.com, REJECT
-DOMAIN-SUFFIX, kuaishouzt.com, REJECT
-DOMAIN-SUFFIX, mdt.qq.com, REJECT
-DOMAIN-SUFFIX, miaozhen.com, REJECT
-DOMAIN-SUFFIX, ubixioe.com, REJECT
-DOMAIN-SUFFIX, v.smtcdns.com, REJECT
 DOMAIN, ad.toutiao.com, REJECT
 DOMAIN, ad.zijieapi.com, REJECT
 DOMAIN, adapi.izuiyou.com, REJECT
@@ -166,6 +134,38 @@
 DOMAIN, open.e.kuaishou.com, REJECT
 DOMAIN, open.kuaishou.com, REJECT
 DOMAIN, pagead2.googlesyndication-cn.com, REJECT
+DOMAIN-SUFFIX, adintl.cn, REJECT
+DOMAIN-SUFFIX, ads.linkedin.com, REJECT
+DOMAIN-SUFFIX, ads.vungle.com, REJECT
+DOMAIN-SUFFIX, adukwai.com, REJECT
+DOMAIN-SUFFIX, adx.hubcloud.com.cn, REJECT
+DOMAIN-SUFFIX, anythinktech.com, REJECT
+DOMAIN-SUFFIX, applovin.com, REJECT
+DOMAIN-SUFFIX, applvn.com, REJECT
+DOMAIN-SUFFIX, appsflyer.com, REJECT
+DOMAIN-SUFFIX, appsflyersdk.com, REJECT
+DOMAIN-SUFFIX, googleadsserving.cn, REJECT
+DOMAIN-SUFFIX, googlesyndication.com, REJECT
+DOMAIN-SUFFIX, googletagservices.com, REJECT
+DOMAIN-SUFFIX, kuaishouzt.com, REJECT
+DOMAIN-SUFFIX, mdt.qq.com, REJECT
+DOMAIN-SUFFIX, miaozhen.com, REJECT
+DOMAIN-SUFFIX, ubixioe.com, REJECT
+DOMAIN-SUFFIX, v.smtcdns.com, REJECT
+DOMAIN-KEYWORD, -ad-sign.byteimg.com, REJECT
+DOMAIN-KEYWORD, -ad., REJECT
+DOMAIN-KEYWORD, -ads-, REJECT
+DOMAIN-KEYWORD, ads.g.doubleclick, REJECT
+DOMAIN-KEYWORD, adservice, REJECT
+DOMAIN-KEYWORD, asiad.byteactivity, REJECT
+DOMAIN-KEYWORD, open.douyin.com, REJECT
+DOMAIN-KEYWORD, pangolin-dsp-toutiao, REJECT
+DOMAIN-KEYWORD, pangolin-sdk-toutiao, REJECT
+DOMAIN-KEYWORD, pangolin.snssdk.com, REJECT
+DOMAIN-KEYWORD, pglstatp-toutiao, REJECT
+AND, ((DOMAIN-KEYWORD, -misc-), (DOMAIN-SUFFIX, zijieapi.com)), REJECT
+AND, ((DOMAIN-KEYWORD, adx-), (DOMAIN-SUFFIX, statisticslinks.com)), REJECT
+AND, ((DOMAIN-KEYWORD, mssdk), (DOMAIN-SUFFIX, zijieapi.com)), REJECT
 #DOMAIN, s3.pstatp.com, REJECT
 DOMAIN, s3a.pstatp.com, REJECT
 DOMAIN, sdk.e.qq.com, REJECT
@@ -191,10 +191,10 @@
 DOMAIN, scs.kakamobi.cn, REJECT
 
 # 极简排班
-DOMAIN-SUFFIX, admobile.top, REJECT
-DOMAIN-SUFFIX, tianmu.mobi, REJECT
 DOMAIN, st.appsad.cn, REJECT
 DOMAIN, tracking.adx.xlqeai.com, REJECT
+DOMAIN-SUFFIX, admobile.top, REJECT
+DOMAIN-SUFFIX, tianmu.mobi, REJECT
 
 # 建设银行
 DOMAIN-KEYWORD, adv.ccb.com, REJECT
@@ -255,27 +255,27 @@
 DOMAIN-SUFFIX, shuzilm.cn, REJECT
 
 # Speedtest
-DOMAIN-KEYWORD, -adsystem.com, REJECT
 DOMAIN, ads.pubmatic.com, REJECT
 DOMAIN, id.hadron.ad.gt, REJECT
+DOMAIN-KEYWORD, -adsystem.com, REJECT
 
 # ======= T ======= #
 # 特来电
 DOMAIN, target.ads.jihuoniao.com, REJECT
 
 # 腾讯
-DOMAIN-KEYWORD, trace.qq.com, REJECT
-DOMAIN-KEYWORD, trace.video.qq.com, REJECT
-DOMAIN-SUFFIX, e.qq.com, REJECT
-DOMAIN-SUFFIX, gdt.qq.com, REJECT
-DOMAIN-SUFFIX, gdtimg.com, REJECT
-DOMAIN-SUFFIX, l.qq.com, REJECT
-DOMAIN-SUFFIX, ugdtimg.com, REJECT
 DOMAIN, ad.tencentvideo.com, REJECT
 DOMAIN, adsmind.apdcdn.tc.qq.com, REJECT
 DOMAIN, adsmind.tc.qq.com, REJECT
 DOMAIN, adstats.tencentvideo.com, REJECT
 DOMAIN, huatuocode.huatuo.qq.com, REJECT
+DOMAIN-SUFFIX, e.qq.com, REJECT
+DOMAIN-SUFFIX, gdt.qq.com, REJECT
+DOMAIN-SUFFIX, gdtimg.com, REJECT
+DOMAIN-SUFFIX, l.qq.com, REJECT
+DOMAIN-SUFFIX, ugdtimg.com, REJECT
+DOMAIN-KEYWORD, trace.qq.com, REJECT
+DOMAIN-KEYWORD, trace.video.qq.com, REJECT
 #DOMAIN, info4.video.qq.com, REJECT
 DOMAIN, info6.video.qq.com, REJECT
 DOMAIN, ios.bugly.qq.com, REJECT
@@ -322,9 +322,9 @@
 DOMAIN-SUFFIX, wkanx.com, REJECT
 
 # 微信
-DOMAIN-SUFFIX, wxs.qq.com, REJECT
 DOMAIN, badjs.weixinbridge.com, REJECT
 DOMAIN, dns.weixin.qq.com.cn, REJECT
+DOMAIN-SUFFIX, wxs.qq.com, REJECT
 
 # ======= X ======= #
 # 迅雷 解除版权限制
@@ -334,9 +334,9 @@
 
 # ======= Y ======= #
 # 移花宫
-DOMAIN-SUFFIX, vsdrwee.com, REJECT
 DOMAIN, carlinaframh.com, REJECT
 DOMAIN, tong.8888888888.bid, REJECT
+DOMAIN-SUFFIX, vsdrwee.com, REJECT
 AND, ((OR, ((DOMAIN-KEYWORD, kc.), (DOMAIN-KEYWORD, kcc.), (DOMAIN-KEYWORD, kg.))), (DEST-PORT, 8008)), REJECT
 
 # 云闪付 开屏广告
@@ -362,7 +362,7 @@
 request if ${url} ~= /^https:\/\/acs\.m\.taobao\.com\/gw\/mtop\.trip\.activity\.querytmsresources/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/guide-acs\.m\.taobao\.com\/gw\/mtop\.cainiao\.adx\.flyad\.getad/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/guide-acs\.m\.taobao\.com\/gw\/mtop\.relationrecommend\.pailitaorecommend\.recommend/i then reject_dict(200)
-request if ${url} ~= /^https:\/\/guide-acs\.m\.taobao\.com\/gw\/mtop\.taobao\.(?:volvo\.secondfloor\.getconfig|shot\.resources\.load|wireless\.home\.(newface|splash)\.awesome\.get)/i then reject_dict(200)
+request if ${url} ~= /^https:\/\/guide-acs\.m\.taobao\.com\/gw\/mtop\.taobao\.(?:volvo\.secondfloor\.getconfig|wireless\.home\.splash\.awesome\.get)/i then reject_dict(200)
 
 # 阿里云盘 //*api.alipan.com, member.alipan.com
 request if ${url} ~= /^https:\/\/api\.alipan\.com\/adrive\/v1\/file\/getTopFolders/i then reject_dict(200)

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
-#!date=2026-12-19 15:57
+#!date=2026-12-23 03:29
 #!loon_version=3.5.1(978)
 
 [Rule]
@@ -12,22 +12,16 @@
 
 # ======= A ======= #
 # 阿里巴巴
-AND, ((URL-REGEX, "^http:\/\/.+\/amdc\/mobileDispatch"), (USER-AGENT, "Alibaba*")), REJECT
-DOMAIN-SUFFIX, ut.taobao.com, REJECT
 DOMAIN, dns.alidns.com, REJECT
 DOMAIN, ems.youku.com, REJECT
 DOMAIN, hudong.alicdn.com, REJECT
 DOMAIN, ossgw.alicdn.com, REJECT
+DOMAIN-SUFFIX, ut.taobao.com, REJECT
 IP-CIDR, 203.107.1.1/24, REJECT, no-resolve
+AND, ((URL-REGEX, "^http:\/\/.+\/amdc\/mobileDispatch"), (USER-AGENT, "Alibaba*")), REJECT
 
 # Apple
 DOMAIN, ca.iadsdk.apple.com, DIRECT
-DOMAIN-SUFFIX, ads.internal.unity3d.com, REJECT
-DOMAIN-SUFFIX, ads.prd.ie.internal.unity3d.com, REJECT
-DOMAIN-SUFFIX, advp.apple.com, REJECT
-DOMAIN-SUFFIX, iad-apple.com, REJECT
-DOMAIN-SUFFIX, iadsdk.apple.com, REJECT
-DOMAIN-SUFFIX, unityads.unity3d.com, REJECT
 DOMAIN, advertising.apple.com, REJECT
 DOMAIN, api-adservices.apple.com, REJECT
 DOMAIN, apple.comscoreresearch.com, REJECT
@@ -39,19 +33,25 @@
 DOMAIN, iadworkbench.apple.com, REJECT
 DOMAIN, launch.apple.com, REJECT
 DOMAIN, qwapi.apple.com, REJECT
+DOMAIN-SUFFIX, ads.internal.unity3d.com, REJECT
+DOMAIN-SUFFIX, ads.prd.ie.internal.unity3d.com, REJECT
+DOMAIN-SUFFIX, advp.apple.com, REJECT
+DOMAIN-SUFFIX, iad-apple.com, REJECT
+DOMAIN-SUFFIX, iadsdk.apple.com, REJECT
+DOMAIN-SUFFIX, unityads.unity3d.com, REJECT
 
 # ======= B ======= #
 # 百度
-DOMAIN-SUFFIX, duapps.com, REJECT
-DOMAIN-SUFFIX, cpro.baidu.com, REJECT
-DOMAIN-SUFFIX, pos.baidu.com, REJECT
 DOMAIN, afd.baidu.com, REJECT
 DOMAIN, als.baidu.com, REJECT
 DOMAIN, duclick.baidu.com, REJECT
-DOMAIN, mobads.baidu.com, REJECT
 DOMAIN, mobads-logs.baidu.com, REJECT
+DOMAIN, mobads.baidu.com, REJECT
 DOMAIN, nadvideo2.baidu.com, REJECT
 DOMAIN, nsclick.baidu.com, REJECT
+DOMAIN-SUFFIX, cpro.baidu.com, REJECT
+DOMAIN-SUFFIX, duapps.com, REJECT
+DOMAIN-SUFFIX, pos.baidu.com, REJECT
 
 # 百度地图
 DOMAIN, afdconf.baidu.com, REJECT
@@ -63,10 +63,10 @@
 AND, ((DOMAIN-SUFFIX, pan.baidu.com), (PROTOCOL, TCP)), REJECT
 
 # 泊链停车缴费
-DOMAIN-SUFFIX, zzspider.com, REJECT
+DOMAIN, a.bolink.club, REJECT
 DOMAIN, a.bolinkpay.com, REJECT
 DOMAIN, tsad.bolink.club, REJECT
-DOMAIN, a.bolink.club, REJECT
+DOMAIN-SUFFIX, zzspider.com, REJECT
 URL-REGEX, "^https:\/\/[^\/]+\.bolinkpay\.com\/(unionapi\/ad\/(getadcommon|getZfdNewAd|pushZfbNewResult)|capp\/api\/information\/(getAnXinAd|clickad)|capp\/coupon\/getPasswd3)(\?|$)", REJECT
 
 # ======= C ======= #
@@ -96,42 +96,10 @@
 
 # ======= G ======= #
 # 工商银行
-DOMAIN-SUFFIX, mall.icbc.com.cn, REJECT
 DOMAIN, pageviewp.icbc.com.cn, REJECT
+DOMAIN-SUFFIX, mall.icbc.com.cn, REJECT
 
 # 广告联盟
-AND, ((DOMAIN-KEYWORD, -misc-), (DOMAIN-SUFFIX, zijieapi.com)), REJECT
-AND, ((DOMAIN-KEYWORD, adx-), (DOMAIN-SUFFIX, statisticslinks.com)), REJECT
-AND, ((DOMAIN-KEYWORD, mssdk), (DOMAIN-SUFFIX, zijieapi.com)), REJECT
-DOMAIN-KEYWORD, -ad-sign.byteimg.com, REJECT
-DOMAIN-KEYWORD, -ad., REJECT
-DOMAIN-KEYWORD, -ads-, REJECT
-DOMAIN-KEYWORD, ads.g.doubleclick, REJECT
-DOMAIN-KEYWORD, adservice, REJECT
-DOMAIN-KEYWORD, asiad.byteactivity, REJECT
-DOMAIN-KEYWORD, open.douyin.com, REJECT
-DOMAIN-KEYWORD, pangolin-dsp-toutiao, REJECT
-DOMAIN-KEYWORD, pangolin-sdk-toutiao, REJECT
-DOMAIN-KEYWORD, pangolin.snssdk.com, REJECT
-DOMAIN-KEYWORD, pglstatp-toutiao, REJECT
-DOMAIN-SUFFIX, adintl.cn, REJECT
-DOMAIN-SUFFIX, ads.linkedin.com, REJECT
-DOMAIN-SUFFIX, ads.vungle.com, REJECT
-DOMAIN-SUFFIX, adukwai.com, REJECT
-DOMAIN-SUFFIX, adx.hubcloud.com.cn, REJECT
-DOMAIN-SUFFIX, anythinktech.com, REJECT
-DOMAIN-SUFFIX, applovin.com, REJECT
-DOMAIN-SUFFIX, applvn.com, REJECT
-DOMAIN-SUFFIX, appsflyer.com, REJECT
-DOMAIN-SUFFIX, appsflyersdk.com, REJECT
-DOMAIN-SUFFIX, googleadsserving.cn, REJECT
-DOMAIN-SUFFIX, googlesyndication.com, REJECT
-DOMAIN-SUFFIX, googletagservices.com, REJECT
-DOMAIN-SUFFIX, kuaishouzt.com, REJECT
-DOMAIN-SUFFIX, mdt.qq.com, REJECT
-DOMAIN-SUFFIX, miaozhen.com, REJECT
-DOMAIN-SUFFIX, ubixioe.com, REJECT
-DOMAIN-SUFFIX, v.smtcdns.com, REJECT
 DOMAIN, ad.toutiao.com, REJECT
 DOMAIN, ad.zijieapi.com, REJECT
 DOMAIN, adapi.izuiyou.com, REJECT
@@ -166,6 +134,38 @@
 DOMAIN, open.e.kuaishou.com, REJECT
 DOMAIN, open.kuaishou.com, REJECT
 DOMAIN, pagead2.googlesyndication-cn.com, REJECT
+DOMAIN-SUFFIX, adintl.cn, REJECT
+DOMAIN-SUFFIX, ads.linkedin.com, REJECT
+DOMAIN-SUFFIX, ads.vungle.com, REJECT
+DOMAIN-SUFFIX, adukwai.com, REJECT
+DOMAIN-SUFFIX, adx.hubcloud.com.cn, REJECT
+DOMAIN-SUFFIX, anythinktech.com, REJECT
+DOMAIN-SUFFIX, applovin.com, REJECT
+DOMAIN-SUFFIX, applvn.com, REJECT
+DOMAIN-SUFFIX, appsflyer.com, REJECT
+DOMAIN-SUFFIX, appsflyersdk.com, REJECT
+DOMAIN-SUFFIX, googleadsserving.cn, REJECT
+DOMAIN-SUFFIX, googlesyndication.com, REJECT
+DOMAIN-SUFFIX, googletagservices.com, REJECT
+DOMAIN-SUFFIX, kuaishouzt.com, REJECT
+DOMAIN-SUFFIX, mdt.qq.com, REJECT
+DOMAIN-SUFFIX, miaozhen.com, REJECT
+DOMAIN-SUFFIX, ubixioe.com, REJECT
+DOMAIN-SUFFIX, v.smtcdns.com, REJECT
+DOMAIN-KEYWORD, -ad-sign.byteimg.com, REJECT
+DOMAIN-KEYWORD, -ad., REJECT
+DOMAIN-KEYWORD, -ads-, REJECT
+DOMAIN-KEYWORD, ads.g.doubleclick, REJECT
+DOMAIN-KEYWORD, adservice, REJECT
+DOMAIN-KEYWORD, asiad.byteactivity, REJECT
+DOMAIN-KEYWORD, open.douyin.com, REJECT
+DOMAIN-KEYWORD, pangolin-dsp-toutiao, REJECT
+DOMAIN-KEYWORD, pangolin-sdk-toutiao, REJECT
+DOMAIN-KEYWORD, pangolin.snssdk.com, REJECT
+DOMAIN-KEYWORD, pglstatp-toutiao, REJECT
+AND, ((DOMAIN-KEYWORD, -misc-), (DOMAIN-SUFFIX, zijieapi.com)), REJECT
+AND, ((DOMAIN-KEYWORD, adx-), (DOMAIN-SUFFIX, statisticslinks.com)), REJECT
+AND, ((DOMAIN-KEYWORD, mssdk), (DOMAIN-SUFFIX, zijieapi.com)), REJECT
 #DOMAIN, s3.pstatp.com, REJECT
 DOMAIN, s3a.pstatp.com, REJECT
 DOMAIN, sdk.e.qq.com, REJECT
@@ -191,10 +191,10 @@
 DOMAIN, scs.kakamobi.cn, REJECT
 
 # 极简排班
-DOMAIN-SUFFIX, admobile.top, REJECT
-DOMAIN-SUFFIX, tianmu.mobi, REJECT
 DOMAIN, st.appsad.cn, REJECT
 DOMAIN, tracking.adx.xlqeai.com, REJECT
+DOMAIN-SUFFIX, admobile.top, REJECT
+DOMAIN-SUFFIX, tianmu.mobi, REJECT
 
 # 建设银行
 DOMAIN-KEYWORD, adv.ccb.com, REJECT
@@ -255,27 +255,27 @@
 DOMAIN-SUFFIX, shuzilm.cn, REJECT
 
 # Speedtest
-DOMAIN-KEYWORD, -adsystem.com, REJECT
 DOMAIN, ads.pubmatic.com, REJECT
 DOMAIN, id.hadron.ad.gt, REJECT
+DOMAIN-KEYWORD, -adsystem.com, REJECT
 
 # ======= T ======= #
 # 特来电
 DOMAIN, target.ads.jihuoniao.com, REJECT
 
 # 腾讯
-DOMAIN-KEYWORD, trace.qq.com, REJECT
-DOMAIN-KEYWORD, trace.video.qq.com, REJECT
-DOMAIN-SUFFIX, e.qq.com, REJECT
-DOMAIN-SUFFIX, gdt.qq.com, REJECT
-DOMAIN-SUFFIX, gdtimg.com, REJECT
-DOMAIN-SUFFIX, l.qq.com, REJECT
-DOMAIN-SUFFIX, ugdtimg.com, REJECT
 DOMAIN, ad.tencentvideo.com, REJECT
 DOMAIN, adsmind.apdcdn.tc.qq.com, REJECT
 DOMAIN, adsmind.tc.qq.com, REJECT
 DOMAIN, adstats.tencentvideo.com, REJECT
 DOMAIN, huatuocode.huatuo.qq.com, REJECT
+DOMAIN-SUFFIX, e.qq.com, REJECT
+DOMAIN-SUFFIX, gdt.qq.com, REJECT
+DOMAIN-SUFFIX, gdtimg.com, REJECT
+DOMAIN-SUFFIX, l.qq.com, REJECT
+DOMAIN-SUFFIX, ugdtimg.com, REJECT
+DOMAIN-KEYWORD, trace.qq.com, REJECT
+DOMAIN-KEYWORD, trace.video.qq.com, REJECT
 #DOMAIN, info4.video.qq.com, REJECT
 DOMAIN, info6.video.qq.com, REJECT
 DOMAIN, ios.bugly.qq.com, REJECT
@@ -322,9 +322,9 @@
 DOMAIN-SUFFIX, wkanx.com, REJECT
 
 # 微信
-DOMAIN-SUFFIX, wxs.qq.com, REJECT
 DOMAIN, badjs.weixinbridge.com, REJECT
 DOMAIN, dns.weixin.qq.com.cn, REJECT
+DOMAIN-SUFFIX, wxs.qq.com, REJECT
 
 # ======= X ======= #
 # 迅雷 解除版权限制
@@ -334,9 +334,9 @@
 
 # ======= Y ======= #
 # 移花宫
-DOMAIN-SUFFIX, vsdrwee.com, REJECT
 DOMAIN, carlinaframh.com, REJECT
 DOMAIN, tong.8888888888.bid, REJECT
+DOMAIN-SUFFIX, vsdrwee.com, REJECT
 AND, ((OR, ((DOMAIN-KEYWORD, kc.), (DOMAIN-KEYWORD, kcc.), (DOMAIN-KEYWORD, kg.))), (DEST-PORT, 8008)), REJECT
 
 # 云闪付 开屏广告
@@ -362,7 +362,7 @@
 request if ${url} ~= /^https:\/\/acs\.m\.taobao\.com\/gw\/mtop\.trip\.activity\.querytmsresources/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/guide-acs\.m\.taobao\.com\/gw\/mtop\.cainiao\.adx\.flyad\.getad/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/guide-acs\.m\.taobao\.com\/gw\/mtop\.relationrecommend\.pailitaorecommend\.recommend/i then reject_dict(200)
-request if ${url} ~= /^https:\/\/guide-acs\.m\.taobao\.com\/gw\/mtop\.taobao\.(?:volvo\.secondfloor\.getconfig|shot\.resources\.load|wireless\.home\.(newface|splash)\.awesome\.get)/i then reject_dict(200)
+request if ${url} ~= /^https:\/\/guide-acs\.m\.taobao\.com\/gw\/mtop\.taobao\.(?:volvo\.secondfloor\.getconfig|wireless\.home\.splash\.awesome\.get)/i then reject_dict(200)
 
 # 阿里云盘 //*api.alipan.com, member.alipan.com
 request if ${url} ~= /^https:\/\/api\.alipan\.com\/adrive\/v1\/file\/getTopFolders/i then reject_dict(200)

```
</details>
- 原始 res/source/RuCu6/config/weibo.lpx · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -2,7 +2,7 @@
 #!desc=随时随地刷纯粹的信息流。
 #!author=RuCu6[https://github.com/RuCu6], zmqcherish[https://github.com/zmqcherish]
 #!icon=https://rucu6.pages.dev/Icons/app/weibo.png
-#!date=2026-08-30 10:10
+#!date=2026-12-23 03:24
 #!loon_version=3.5.1(978)
 
 [Rule]
@@ -11,15 +11,15 @@
 
 # 请求拦截
 # 微博开屏广告
-DOMAIN-SUFFIX, alitui.weibo.com, REJECT
-DOMAIN-SUFFIX, beacon.sina.com.cn, REJECT
-DOMAIN-SUFFIX, biz.weibo.com, REJECT
 DOMAIN, dns.weibo.cn, REJECT
 DOMAIN, huodong.weibo.cn, REJECT
 DOMAIN, sax.sina.com.cn, REJECT
 DOMAIN, saxn.sina.com.cn, REJECT
 DOMAIN, saxs.sina.com.cn, REJECT
 DOMAIN, u1.img.mobile.sina.cn, REJECT
+DOMAIN-SUFFIX, alitui.weibo.com, REJECT
+DOMAIN-SUFFIX, beacon.sina.com.cn, REJECT
+DOMAIN-SUFFIX, biz.weibo.com, REJECT
 
 [Rewrite]
 # 发现页,热门微博信息流,搜索列表,热搜提醒,猜你想搜,视频流红包

```
</details>
- 处理 res/parsed/RuCu6/config/weibo.lpx · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -2,7 +2,7 @@
 #!desc=随时随地刷纯粹的信息流。
 #!author=RuCu6[https://github.com/RuCu6], zmqcherish[https://github.com/zmqcherish]
 #!icon=https://rucu6.pages.dev/Icons/app/weibo.png
-#!date=2026-08-30 10:10
+#!date=2026-12-23 03:24
 #!loon_version=3.5.1(978)
 
 [Rule]
@@ -11,15 +11,15 @@
 
 # 请求拦截
 # 微博开屏广告
-DOMAIN-SUFFIX, alitui.weibo.com, REJECT
-DOMAIN-SUFFIX, beacon.sina.com.cn, REJECT
-DOMAIN-SUFFIX, biz.weibo.com, REJECT
 DOMAIN, dns.weibo.cn, REJECT
 DOMAIN, huodong.weibo.cn, REJECT
 DOMAIN, sax.sina.com.cn, REJECT
 DOMAIN, saxn.sina.com.cn, REJECT
 DOMAIN, saxs.sina.com.cn, REJECT
 DOMAIN, u1.img.mobile.sina.cn, REJECT
+DOMAIN-SUFFIX, alitui.weibo.com, REJECT
+DOMAIN-SUFFIX, beacon.sina.com.cn, REJECT
+DOMAIN-SUFFIX, biz.weibo.com, REJECT
 
 [Rewrite]
 # 发现页,热门微博信息流,搜索列表,热搜提醒,猜你想搜,视频流红包

```
</details>
- 原始 res/source/RuCu6/config/xiaohongshu.lpx · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -2,15 +2,15 @@
 #!desc=集美们都在这里当女菩萨。
 #!author=RuCu6[https://github.com/RuCu6], fmz200[https://github.com/fmz200]
 #!icon=https://rucu6.pages.dev/Icons/app/xiaohongshu.png
-#!date=2026-12-19 15:43
+#!date=2026-12-23 03:24
 #!loon_version=3.5.1(978)
 
 [Rule]
-AND, ((DOMAIN-SUFFIX, xiaohongshu.com), (PROTOCOL, UDP)), REJECT
 DOMAIN, ads-img-qc.xhscdn.com, REJECT
 DOMAIN, ads-video-al.xhscdn.com, REJECT
 DOMAIN, ads-video-qc.xhscdn.com, REJECT
 DOMAIN, t-ads.xiaohongshu.com, REJECT
+AND, ((DOMAIN-SUFFIX, xiaohongshu.com), (PROTOCOL, UDP)), REJECT
 
 [Rewrite]
 # 惊喜弹窗

```
</details>
- 处理 res/parsed/RuCu6/config/xiaohongshu.lpx · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -2,15 +2,15 @@
 #!desc=集美们都在这里当女菩萨。
 #!author=RuCu6[https://github.com/RuCu6], fmz200[https://github.com/fmz200]
 #!icon=https://rucu6.pages.dev/Icons/app/xiaohongshu.png
-#!date=2026-12-19 15:43
+#!date=2026-12-23 03:24
 #!loon_version=3.5.1(978)
 
 [Rule]
-AND, ((DOMAIN-SUFFIX, xiaohongshu.com), (PROTOCOL, UDP)), REJECT
 DOMAIN, ads-img-qc.xhscdn.com, REJECT
 DOMAIN, ads-video-al.xhscdn.com, REJECT
 DOMAIN, ads-video-qc.xhscdn.com, REJECT
 DOMAIN, t-ads.xiaohongshu.com, REJECT
+AND, ((DOMAIN-SUFFIX, xiaohongshu.com), (PROTOCOL, UDP)), REJECT
 
 [Rewrite]
 # 惊喜弹窗

```
</details>
- 原始 res/source/ZenmoFeiShi/config/Youtube.snippet · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,7 +1,7 @@
 #!name = YouTube 自动增强
 #!author = TG@ZenMoFiShi
-#!update = 2026-12-16
-#!desc = 去广告、自动最高画质、Shorts 与首页推荐过滤、原生简体字幕与独立翻译
+#!update = 2026-12-23
+#!desc = 去广告、自动最高画质、Shorts 与首页推荐过滤、原生简体字幕与双通道翻译（百度优先 / GLM 后台补全）
 ^https?:\/\/[\w-]+\.googlevideo\.com\/(?!dclk_video_ads).+?&ctier=L(&.+?),ctier,(.+) url 302 https://$1$2$3
 ^https?:\/\/[\w-]+\.googlevideo\.com\/(?!(dclk_video_ads|videoplayback\?|initplayback(?:\?|$))).+[?&]oad(?:=|&|$) url reject-200
 ^https?:\/\/(www|s)\.youtube\.com\/api\/stats\/ads url reject-200
@@ -12,8 +12,8 @@
 ^https?:\/\/youtubei\.googleapis\.com\/youtubei\/v1\/player(?:\?.*)?$ url script-request-body https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/yt-auto-request.js
 ^https?:\/\/[\w-]+\.googlevideo\.com\/initplayback(?:\?.*)?$ url script-request-body https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/yt-auto-request.js
 ^https?:\/\/[\w-]+\.googlevideo\.com\/videoplayback(?:\?.*)?$ url script-request-body https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/yt-auto-request.js
-^https?:\/\/youtubei\.googleapis\.com\/youtubei\/v1\/(navigation\/resolve_url|browse|next|player|search|reel\/reel_watch_sequence|guide|account\/get_setting|offline\/get_download_action|get_watch|config|log_event)(?:\?.*)?$ url script-response-body https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/yt-auto-response.js
-^https?:\/\/[\w-]+\.googlevideo\.com\/initplayback(?:\?.*)?$ url script-response-body https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/yt-auto-response.js
-^https?:\/\/(?:(?:www|m)\.)?youtube\.com\/api\/timedtext\?(?:.*&)?ytqx_translate=zh-Hans(?:&|$) url script-response-body https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/yt-auto-response.js
+^https?:\/\/youtubei\.googleapis\.com\/youtubei\/v1\/(navigation\/resolve_url|browse|next|player|search|reel\/reel_watch_sequence|guide|account\/get_setting|offline\/get_download_action|get_watch|config|log_event)(?:\?.*)?$ url script-response-body https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/yt-auto-response.js?v=1.2.0
+^https?:\/\/[\w-]+\.googlevideo\.com\/initplayback(?:\?.*)?$ url script-response-body https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/yt-auto-response.js?v=1.2.0
+^https?:\/\/(?:(?:www|m)\.)?youtube\.com\/api\/timedtext\?(?:.*&)?ytqx_translate=zh-Hans(?:&|$) url script-response-body https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/yt-auto-response.js?v=1.2.0
 
 hostname = *.googlevideo.com, www.youtube.com, m.youtube.com, s.youtube.com, youtubei.googleapis.com

```
</details>
- 处理 res/parsed/ZenmoFeiShi/config/Youtube.snippet · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,7 +1,7 @@
 #!name = YouTube 自动增强
 #!author = TG@ZenMoFiShi
-#!update = 2026-12-16
-#!desc = 去广告、自动最高画质、Shorts 与首页推荐过滤、原生简体字幕与独立翻译
+#!update = 2026-12-23
+#!desc = 去广告、自动最高画质、Shorts 与首页推荐过滤、原生简体字幕与双通道翻译（百度优先 / GLM 后台补全）
 ^https?:\/\/[\w-]+\.googlevideo\.com\/(?!dclk_video_ads).+?&ctier=L(&.+?),ctier,(.+) url 302 https://$1$2$3
 ^https?:\/\/[\w-]+\.googlevideo\.com\/(?!(dclk_video_ads|videoplayback\?|initplayback(?:\?|$))).+[?&]oad(?:=|&|$) url reject-200
 ^https?:\/\/(www|s)\.youtube\.com\/api\/stats\/ads url reject-200
@@ -12,8 +12,8 @@
 ^https?:\/\/youtubei\.googleapis\.com\/youtubei\/v1\/player(?:\?.*)?$ url script-request-body https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/yt-auto-request.js
 ^https?:\/\/[\w-]+\.googlevideo\.com\/initplayback(?:\?.*)?$ url script-request-body https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/yt-auto-request.js
 ^https?:\/\/[\w-]+\.googlevideo\.com\/videoplayback(?:\?.*)?$ url script-request-body https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/yt-auto-request.js
-^https?:\/\/youtubei\.googleapis\.com\/youtubei\/v1\/(navigation\/resolve_url|browse|next|player|search|reel\/reel_watch_sequence|guide|account\/get_setting|offline\/get_download_action|get_watch|config|log_event)(?:\?.*)?$ url script-response-body https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/yt-auto-response.js
-^https?:\/\/[\w-]+\.googlevideo\.com\/initplayback(?:\?.*)?$ url script-response-body https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/yt-auto-response.js
-^https?:\/\/(?:(?:www|m)\.)?youtube\.com\/api\/timedtext\?(?:.*&)?ytqx_translate=zh-Hans(?:&|$) url script-response-body https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/yt-auto-response.js
+^https?:\/\/youtubei\.googleapis\.com\/youtubei\/v1\/(navigation\/resolve_url|browse|next|player|search|reel\/reel_watch_sequence|guide|account\/get_setting|offline\/get_download_action|get_watch|config|log_event)(?:\?.*)?$ url script-response-body https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/yt-auto-response.js?v=1.2.0
+^https?:\/\/[\w-]+\.googlevideo\.com\/initplayback(?:\?.*)?$ url script-response-body https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/yt-auto-response.js?v=1.2.0
+^https?:\/\/(?:(?:www|m)\.)?youtube\.com\/api\/timedtext\?(?:.*&)?ytqx_translate=zh-Hans(?:&|$) url script-response-body https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/yt-auto-response.js?v=1.2.0
 
 hostname = *.googlevideo.com, www.youtube.com, m.youtube.com, s.youtube.com, youtubei.googleapis.com

```
</details>
- 原始 res/source/ZenmoFeiShi/config/cmcc-sign.snippet · 新增成功
- 处理 res/parsed/ZenmoFeiShi/config/cmcc-sign.snippet · 新增成功
- 原始 res/source/ZenmoFeiShi/config/guoquan.snippet · 新增成功
- 处理 res/parsed/ZenmoFeiShi/config/guoquan.snippet · 新增成功
- 原始 res/source/ZenmoFeiShi/config/hlwxx_remove_ads.snippet · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,13 +1,19 @@
 #!name = 黑料不打烊净化
-#!author = 怎么肥事
-#!update = 2026-10-02
-^https?:\/\/(?:www\.)?(?:heiliao|hlwxx|hlcx\d*)\.com\/(?!static\/|favicon|api\/|index\/statistics|uploads\/) url request-header (\r\n)Accept-Encoding:.+(\r\n) request-header $1Accept-Encoding: identity$2
-^https?:\/\/(?:www\.)?(?:heiliao|hlwxx|hlcx\d*)\.com\/(?!static\/|favicon|api\/|index\/statistics|uploads\/) url script-response-body https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/hlwxx_remove_ads.js
+#!author = TG@ZenMoFiShi
+#!update = 2026-12-22
+#!desc = heiliao.com 2026-12 改版适配：关闭 SSP 广告层与广告 SDK，清空 PGX 信息流/详情页/悬浮轮播广告，关闭底部弹窗与首页广告弹窗，隐藏「添加到主屏幕」横幅，清空播放器前后贴与暂停广告，屏蔽统计与广告埋点
+
+^https?:\/\/(?:www\.)?(?:heiliao|hlwxx|hlwj\d*|hlcx\d*)\.com\/(?:api\/ssp\/config|html\/pgx-feed\.json|html\/popup-feed\.json|index\/popup_gate)(?:\?.*)?$ url request-header (\r\n)Accept-Encoding:.+(\r\n) request-header $1Accept-Encoding: identity$2
+^https?:\/\/(?:www\.)?(?:heiliao|hlwxx|hlwj\d*|hlcx\d*)\.com\/(?:api\/ssp\/config|html\/pgx-feed\.json|html\/popup-feed\.json|index\/popup_gate)(?:\?.*)?$ url script-response-body https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/hlwxx_remove_ads.js?v=2.1.0
+^https?:\/\/(?:www\.)?(?:heiliao|hlwxx|hlwj\d*|hlcx\d*)\.com\/(?!static\/|favicon|api\/|index\/|uploads\/|html\/pgx-feed|html\/popup-feed) url request-header (\r\n)Accept-Encoding:.+(\r\n) request-header $1Accept-Encoding: identity$2
+^https?:\/\/(?:www\.)?(?:heiliao|hlwxx|hlwj\d*|hlcx\d*)\.com\/(?!static\/|favicon|api\/|index\/|uploads\/|html\/pgx-feed|html\/popup-feed) url script-response-body https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/hlwxx_remove_ads.js?v=2.1.0
 ^https?:\/\/(?:www\.)?97baoliao\.com\/(?!usr\/|storage\/|api\/|favicon\.ico) url request-header (\r\n)Accept-Encoding:.+(\r\n) request-header $1Accept-Encoding: identity$2
-^https?:\/\/(?:www\.)?97baoliao\.com\/(?!usr\/|storage\/|api\/|favicon\.ico) url script-response-body https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/hlwxx_remove_ads.js
+^https?:\/\/(?:www\.)?97baoliao\.com\/(?!usr\/|storage\/|api\/|favicon\.ico) url script-response-body https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/hlwxx_remove_ads.js?v=2.1.0
 ^https?:\/\/(?:www\.)?97baoliao\.com\/storage\/static\/popup-feed\.json(?:\?.*)?$ url reject-dict
 ^https?:\/\/(?:www\.)?97baoliao\.com\/usr\/plugins\/AiSuite\/assets\/js\/adfloat\.js(?:\?.*)?$ url reject
 ^https?:\/\/(?:www\.)?97baoliao\.com\/usr\/themes\/Mirages\/js\/7\.10\.0\/bottom_ad_poll\.js(?:\?.*)?$ url reject
+^https?:\/\/api-ad\d+\.adsdk\d+\.cc url reject-dict
+^https?:\/\/api-dc2?-prod-\d+\.cyou\/api\/eventTracking url reject-dict
 ^https?:\/\/stats\.kwvprfcr\.xyz url reject
 ^https?:\/\/mc\.yandex\.ru url reject
 ^https?:\/\/api1\.cghhqca\.cc\/api\/eventTracking url reject-dict
@@ -17,4 +23,4 @@
 ^https?:\/\/(?:www\.)?googletagmanager\.com\/(?:gtag\/js|gtm\.js)(?:\?.*)?$ url reject
 ^https?:\/\/(?:www\.)?google-analytics\.com\/ url reject
 
-hostname = *heiliao*, *hlwxx*, *hlcx*, *97baoliao*, stats.kwvprfcr.xyz, mc.yandex.ru, api1.cghhqca.cc, api.shuifeng.cc, ads.zyudkkup.com, static.cloudflareinsights.com, *.googletagmanager.com, *.google-analytics.com
\ No newline at end of file
+hostname = *heiliao*, *hlwxx*, *hlwj*, *hlcx*, *97baoliao*, *.adsdk2.cc, *.adsdk3.cc, *.adsdk4.cc, api-dc-prod-001.cyou, api-dc-prod-002.cyou, api-dc2-prod-01.cyou, api-dc2-prod-02.cyou, stats.kwvprfcr.xyz, mc.yandex.ru, api1.cghhqca.cc, api.shuifeng.cc, ads.zyudkkup.com, static.cloudflareinsights.com, *.googletagmanager.com, *.google-analytics.com

```
</details>
- 处理 res/parsed/ZenmoFeiShi/config/hlwxx_remove_ads.snippet · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,13 +1,19 @@
 #!name = 黑料不打烊净化
-#!author = 怎么肥事
-#!update = 2026-10-02
-^https?:\/\/(?:www\.)?(?:heiliao|hlwxx|hlcx\d*)\.com\/(?!static\/|favicon|api\/|index\/statistics|uploads\/) url request-header (\r\n)Accept-Encoding:.+(\r\n) request-header $1Accept-Encoding: identity$2
-^https?:\/\/(?:www\.)?(?:heiliao|hlwxx|hlcx\d*)\.com\/(?!static\/|favicon|api\/|index\/statistics|uploads\/) url script-response-body https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/hlwxx_remove_ads.js
+#!author = TG@ZenMoFiShi
+#!update = 2026-12-22
+#!desc = heiliao.com 2026-12 改版适配：关闭 SSP 广告层与广告 SDK，清空 PGX 信息流/详情页/悬浮轮播广告，关闭底部弹窗与首页广告弹窗，隐藏「添加到主屏幕」横幅，清空播放器前后贴与暂停广告，屏蔽统计与广告埋点
+
+^https?:\/\/(?:www\.)?(?:heiliao|hlwxx|hlwj\d*|hlcx\d*)\.com\/(?:api\/ssp\/config|html\/pgx-feed\.json|html\/popup-feed\.json|index\/popup_gate)(?:\?.*)?$ url request-header (\r\n)Accept-Encoding:.+(\r\n) request-header $1Accept-Encoding: identity$2
+^https?:\/\/(?:www\.)?(?:heiliao|hlwxx|hlwj\d*|hlcx\d*)\.com\/(?:api\/ssp\/config|html\/pgx-feed\.json|html\/popup-feed\.json|index\/popup_gate)(?:\?.*)?$ url script-response-body https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/hlwxx_remove_ads.js?v=2.1.0
+^https?:\/\/(?:www\.)?(?:heiliao|hlwxx|hlwj\d*|hlcx\d*)\.com\/(?!static\/|favicon|api\/|index\/|uploads\/|html\/pgx-feed|html\/popup-feed) url request-header (\r\n)Accept-Encoding:.+(\r\n) request-header $1Accept-Encoding: identity$2
+^https?:\/\/(?:www\.)?(?:heiliao|hlwxx|hlwj\d*|hlcx\d*)\.com\/(?!static\/|favicon|api\/|index\/|uploads\/|html\/pgx-feed|html\/popup-feed) url script-response-body https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/hlwxx_remove_ads.js?v=2.1.0
 ^https?:\/\/(?:www\.)?97baoliao\.com\/(?!usr\/|storage\/|api\/|favicon\.ico) url request-header (\r\n)Accept-Encoding:.+(\r\n) request-header $1Accept-Encoding: identity$2
-^https?:\/\/(?:www\.)?97baoliao\.com\/(?!usr\/|storage\/|api\/|favicon\.ico) url script-response-body https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/hlwxx_remove_ads.js
+^https?:\/\/(?:www\.)?97baoliao\.com\/(?!usr\/|storage\/|api\/|favicon\.ico) url script-response-body https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/hlwxx_remove_ads.js?v=2.1.0
 ^https?:\/\/(?:www\.)?97baoliao\.com\/storage\/static\/popup-feed\.json(?:\?.*)?$ url reject-dict
 ^https?:\/\/(?:www\.)?97baoliao\.com\/usr\/plugins\/AiSuite\/assets\/js\/adfloat\.js(?:\?.*)?$ url reject
 ^https?:\/\/(?:www\.)?97baoliao\.com\/usr\/themes\/Mirages\/js\/7\.10\.0\/bottom_ad_poll\.js(?:\?.*)?$ url reject
+^https?:\/\/api-ad\d+\.adsdk\d+\.cc url reject-dict
+^https?:\/\/api-dc2?-prod-\d+\.cyou\/api\/eventTracking url reject-dict
 ^https?:\/\/stats\.kwvprfcr\.xyz url reject
 ^https?:\/\/mc\.yandex\.ru url reject
 ^https?:\/\/api1\.cghhqca\.cc\/api\/eventTracking url reject-dict
@@ -17,4 +23,4 @@
 ^https?:\/\/(?:www\.)?googletagmanager\.com\/(?:gtag\/js|gtm\.js)(?:\?.*)?$ url reject
 ^https?:\/\/(?:www\.)?google-analytics\.com\/ url reject
 
-hostname = *heiliao*, *hlwxx*, *hlcx*, *97baoliao*, stats.kwvprfcr.xyz, mc.yandex.ru, api1.cghhqca.cc, api.shuifeng.cc, ads.zyudkkup.com, static.cloudflareinsights.com, *.googletagmanager.com, *.google-analytics.com
\ No newline at end of file
+hostname = *heiliao*, *hlwxx*, *hlwj*, *hlcx*, *97baoliao*, *.adsdk2.cc, *.adsdk3.cc, *.adsdk4.cc, api-dc-prod-001.cyou, api-dc-prod-002.cyou, api-dc2-prod-01.cyou, api-dc2-prod-02.cyou, stats.kwvprfcr.xyz, mc.yandex.ru, api1.cghhqca.cc, api.shuifeng.cc, ads.zyudkkup.com, static.cloudflareinsights.com, *.googletagmanager.com, *.google-analytics.com

```
</details>
- 原始 res/source/ZenmoFeiShi/config/hongze.snippet · 新增成功
- 处理 res/parsed/ZenmoFeiShi/config/hongze.snippet · 新增成功
- 原始 res/source/ZenmoFeiShi/config/laichong.snippet · 新增成功
- 处理 res/parsed/ZenmoFeiShi/config/laichong.snippet · 新增成功
- 原始 res/source/ZenmoFeiShi/config/laoniangjiu.snippet · 新增成功
- 处理 res/parsed/ZenmoFeiShi/config/laoniangjiu.snippet · 新增成功
- 原始 res/source/ZenmoFeiShi/config/midea.snippet · 新增成功
- 处理 res/parsed/ZenmoFeiShi/config/midea.snippet · 新增成功
- 原始 res/source/ZenmoFeiShi/config/nio.snippet · 新增成功
- 处理 res/parsed/ZenmoFeiShi/config/nio.snippet · 新增成功
- 原始 res/source/ZenmoFeiShi/config/pdddk.snippet · 新增成功
- 处理 res/parsed/ZenmoFeiShi/config/pdddk.snippet · 新增成功
- 原始 res/source/ZenmoFeiShi/config/t3cx.snippet · 新增成功
- 处理 res/parsed/ZenmoFeiShi/config/t3cx.snippet · 新增成功
- 原始 res/source/ZenmoFeiShi/config/wxnwhchd.snippet · 新增成功
- 处理 res/parsed/ZenmoFeiShi/config/wxnwhchd.snippet · 新增成功
- 原始 res/source/ZenmoFeiShi/config/wytc.snippet · 新增成功
- 处理 res/parsed/ZenmoFeiShi/config/wytc.snippet · 新增成功
- 原始 res/source/ZenmoFeiShi/config/xxcd.snippet · 新增成功
- 处理 res/parsed/ZenmoFeiShi/config/xxcd.snippet · 新增成功
- 原始 res/source/ZenmoFeiShi/config/ymxk.snippet · 新增成功
- 处理 res/parsed/ZenmoFeiShi/config/ymxk.snippet · 新增成功
- 原始 res/source/ZenmoFeiShi/js/cmcc-sign.js · 新增成功
- 处理 res/parsed/ZenmoFeiShi/js/cmcc-sign.js · 新增成功
- 原始 res/source/ZenmoFeiShi/js/gqsh.js · 新增成功
- 处理 res/parsed/ZenmoFeiShi/js/gqsh.js · 新增成功
- 原始 res/source/ZenmoFeiShi/js/hlwxx.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,78 +1,141 @@
-var qx97_body = $response.body;
+/*
+ * 黑料不打烊净化（heiliao.com / hlwxx / hlcx / hlwj / 97baoliao）
+ * 适配 2026-12 改版：SSP 广告层（api/ssp/config）+ PGX 广告位（html/pgx-feed.json）
+ * + 底部弹窗广告（html/popup-feed.json）+ 首页广告弹窗（index/popup_gate）
+ * + 播放器前贴/后贴（pre_ads/post_ads）与暂停广告（pause_ads）
+ * @Author：TG@ZenMoFiShi
+ * @Version：2.1.0
+ * @Update：2026-12-22
+ */
+
+(function () {
+  var url = '';
+  try { url = $request && $request.url ? String($request.url) : ''; } catch (e) {}
+  var body = '';
+  try { body = $response && typeof $response.body === 'string' ? $response.body : ''; } catch (e) {}
+
+  function reply(payload) { $done(payload || {}); }
+
+  // 1) SSP 广告配置：直接关闭。运行时看到 enabled=false 就不再加载 web-sdk / ad-sdk，
+  //    也不会向 api-adX.adsdkX.cc 与 api-dc*-prod-*.cyou 发广告与埋点请求。
+  if (/\/api\/ssp\/config(?:[?#]|$)/.test(url)) {
+    var out = '{"code":200,"message":"ok","data":{"enabled":false,"reason":"adblock"}}';
+    try {
+      var cfg = JSON.parse(body);
+      if (cfg && typeof cfg === 'object') {
+        if (cfg.data && typeof cfg.data === 'object') {
+          cfg.data.enabled = false;
+          cfg.data.reason = 'adblock';
+          delete cfg.data.encryptedConfig;
+          delete cfg.data.appKey;
+          delete cfg.data.appId;
+          delete cfg.data.cdnDomain;
+        } else {
+          cfg.data = { enabled: false, reason: 'adblock' };
+        }
+        out = JSON.stringify(cfg);
+      }
+    } catch (e) {}
+    reply({ body: out });
+    return;
+  }
+
+  // 2) PGX 广告池：置空后所有 .pgx-slot / .pgx-card（首页信息流、悬浮轮播、详情页标签、
+  //    弹窗九宫格）都拿到空列表，渲染器会自行收起并关掉空弹窗。
+  if (/\/html\/pgx-feed\.json(?:[?#]|$)/.test(url)) {
+    reply({ body: '{"version":"adblock","data":{}}' });
+    return;
+  }
+
+  // 3) 底部弹窗广告源（IM 会话页整点弹的那种）：enabled=false 后调度器不再排期。
+  if (/\/html\/popup-feed\.json(?:[?#]|$)/.test(url)) {
+    reply({ body: '{"enabled":false,"version":"adblock","generated_at":0,"position":"im_bottom_popup","interval":0,"display_interval":0,"display_align":"clock","schedule":{"mode":"interval","interval_minutes":0,"interval_seconds":0,"align":"clock","display_window_seconds":1},"ads":[]}' });
+    return;
+  }
+
+  // 4) 首页广告弹窗开关：固定 allow=false（服务端按 IP 20 分钟放行一次）。
+  if (/\/index\/popup_gate(?:[?#]|$)/.test(url)) {
+    reply({ body: '{"code":0,"data":{"allow":false},"msg":"ok"}' });
+    return;
+  }
+
+  // 5) 其它非 HTML 响应、非目标站点放行
+  var host = '';
+  try { host = url.split('//')[1].split('/')[0].toLowerCase(); } catch (e) {}
+  if (!host || !/(heiliao|hlwxx|hlwj|hlcx|97baoliao)/.test(host)) {
+    reply({});
+    return;
+  }
+  if (!body || !/(?:<!doctype\s+html|<html[\s>])/i.test(body)) {
+    reply({});
+    return;
+  }
 
-if (!qx97_body || !/(?:<!doctype|<html)/i.test(qx97_body)) {
-  $done({});
-} else {
   try {
-    var qx97_clear_player_ads = function (match, prefix, quote, raw) {
+    // 清掉旧版（qx97）与本版（qxhl）上一次的注入，保证重复改写幂等
+    body = body.replace(/<style[^>]*id=["']qx97-adblock["'][^>]*>[\s\S]*?<\/style>/gi, '');
+    body = body.replace(/<script[^>]*id=["']qx97-adblock-js["'][^>]*>[\s\S]*?<\/script>/gi, '');
+    body = body.replace(/<style[^>]*id=["']qxhl-adblock["'][^>]*>[\s\S]*?<\/style>/gi, '');
+    body = body.replace(/<script[^>]*id=["']qxhl-adblock-js["'][^>]*>[\s\S]*?<\/script>/gi, '');
+
+    // 播放器内嵌 config='{...}'：清空前贴/后贴/暂停广告，保留线路、预览图等正常字段
+    body = body.replace(/(\sconfig\s*=\s*)(['"])([\s\S]*?)\2/gi, function (match, prefix, quote, raw) {
       try {
         var cfg = JSON.parse(raw);
+        if (!cfg || typeof cfg !== 'object') return match;
         var changed = false;
-        if (cfg && Array.isArray(cfg.pre_ads)) {
-          cfg.pre_ads = [];
-          changed = true;
-        }
-        if (cfg && Array.isArray(cfg.post_ads)) {
-          cfg.post_ads = [];
-          changed = true;
-        }
-        if (cfg && (Object.prototype.hasOwnProperty.call(cfg, 'ads_jump_time') || changed)) {
-          cfg.ads_jump_time = -1;
-          changed = true;
+        var keys = ['pre_ads', 'post_ads', 'pause_ads'];
+        for (var i = 0; i < keys.length; i++) {
+          var k = keys[i];
+          if (Array.isArray(cfg[k]) && cfg[k].length) { cfg[k] = []; changed = true; }
         }
+        if (cfg.ssp_ads && typeof cfg.ssp_ads === 'object') { cfg.ssp_ads = null; changed = true; }
         return changed ? prefix + quote + JSON.stringify(cfg) + quote : match;
-      } catch (e) {
-        return match;
-      }
-    };
+      } catch (e) { return match; }
+    });
 
-    qx97_body = qx97_body.replace(/(\bdata-config\s*=\s*)(['"])([\s\S]*?)\2/gi, qx97_clear_player_ads);
+    // SSP 播放器插槽（btnads_26）会让播放器走 SSP 前贴分支；SSP 已关闭时该分支不会回调，去掉此槽位回落到无广告的直接播放
+    body = body.replace(/(window\.__SSP_SLOTS__\s*=\s*\{)([^}]*)(\})/g, function (match, head, inner, tail) {
+      if (!/btnads_26/.test(inner)) return match;
+      var parts = inner.split(','), kept = [];
+      for (var i = 0; i < parts.length; i++) {
+        if (!/btnads_26/.test(parts[i]) && parts[i].replace(/\s/g, '')) kept.push(parts[i]);
+      }
+      return head + kept.join(',') + tail;
+    });
 
-    var qx97_css = '<style id="qx97-adblock">'
-      + '.adspop,.xqbj-component-adfloat,#adFloat,.horizontal-banner,.article-ads-btn,.article-bottom-apps,.ads-title,article.no-mask,article.post-card-ads,.post-card-ads,.bottom-ads,.message-ad-item,'
-      + 'script[src*="adfloat.js"],script[src*="bottom_ad_poll"],script[src*="googletagmanager"],script[src*="google-analytics"],'
-      + 'iframe[src*="yandex"],iframe[src*="googletagmanager"],iframe[src*="google-analytics"]'
-      + '{display:none!important;width:0!important;height:0!important;max-height:0!important;min-height:0!important;overflow:hidden!important;opacity:0!important;pointer-events:none!important}'
+    var css = '<style id="qxhl-adblock">'
+      // SSP 广告位（16 个信息流横幅 + 底部横幅，兜底 legacy 内容也一并隐藏）
+      + '.ssp-placement,.ssp-placement--banner,[data-ssp-slot-key],'
+      // 首页弹窗广告壳
+      + '.component-advertises,'
+      // PGX 广告位、广告卡片、软件推荐、悬浮轮播
+      + '.pgx-slot,.pgx-card,.ad-image-box,.recommend-software-title,.recommend-software-list,.slider-banners,'
+      // 底部弹窗广告与旧版残留
+      + '.bottom-ads,.bottom-banner,.ads_video,.ads_image,.addbox,.add-to-desktop-overlay,#adFloat,.adspop,.xqbj-component-adfloat,'
+      + '.horizontal-banner,.article-ads-btn,.article-bottom-apps,.ads-title,'
+      + 'article.no-mask,article.post-card-ads,.post-card-ads,.message-ad-item'
+      + '{display:none!important;width:0!important;height:0!important;max-height:0!important;'
+      + 'min-height:0!important;overflow:hidden!important;opacity:0!important;pointer-events:none!important}'
       + '</style>';
 
-    var qx97_js = '<script id="qx97-adblock-js">'
+    var js = '<script id="qxhl-adblock-js">'
       + '!function(){'
-      + 'function qx97_clean(){'
-      + 'var s=['
-      + '".adspop",".xqbj-component-adfloat","#adFloat",".horizontal-banner",".article-ads-btn",".article-bottom-apps",".ads-title",'
-      + '"article.no-mask","article.post-card-ads",".post-card-ads",".bottom-ads",".message-ad-item",'
-      + '"[class*=adfloat]","[id*=adFloat]","[data-ad-type]","[data-ad_type]","[data-ad-id]","[data-ad_id]"'
-      + '];'
-      + 's.forEach(function(x){document.querySelectorAll(x).forEach(function(e){e.remove()})});'
-      + 'document.querySelectorAll("script,link,iframe").forEach(function(e){'
-      + 'var u=(e.src||e.href||"").toLowerCase();'
-      + 'if(/adfloat|bottom_ad_poll|popup-feed|googletagmanager|google-analytics|mc\\.yandex|cloudflareinsights|zyudkkup|shuifeng|cghhqca/.test(u))e.remove()'
-      + '});'
-      + 'document.querySelectorAll("a.tjtagmanager").forEach(function(e){'
-      + 'var p=e.closest(".horizontal-banner,.article-ads-btn,.article-bottom-apps,.ads-title,article,.bottom-ads,.message-ad-item");'
-      + 'if(p)p.remove();else e.remove()'
-      + '});'
-      + 'try{window.dataLayer=[];window.tjDataLayer=[];window.gtag=function(){};window.ym=function(){};window.tjtag=function(){}}catch(e){}'
-      + '}'
-      + 'if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",qx97_clean);else qx97_clean();'
-      + 'setTimeout(qx97_clean,500);setTimeout(qx97_clean,1500);setTimeout(qx97_clean,4000);setTimeout(qx97_clean,8000)'
+      // 动态创建、且不在 Vue 容器里的广告节点（底部弹窗等）直接摘掉；Vue 容器内的广告位只用 CSS 隐藏，避免破坏渲染
+      + 'function qxhlKill(){try{var n=document.querySelectorAll(".bottom-ads,.bottom-banner,[data-ad_type],[data-ad-type]");for(var i=0;i<n.length;i++){var e=n[i];if(e&&e.parentNode)e.parentNode.removeChild(e)}}catch(e){}}'
+      + 'try{window.dataLayer=window.dataLayer||[];window.tjDataLayer=window.tjDataLayer||[];window.gtag=function(){};window.ym=function(){};window.tjtag=function(){}}catch(e){}'
+      + 'if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",qxhlKill);else qxhlKill();'
+      + 'setTimeout(qxhlKill,1000);setTimeout(qxhlKill,3000);setTimeout(qxhlKill,8000)'
       + '}();<\/script>';
 
-    qx97_body = qx97_body.replace(/<script[^>]+(?:adfloat\.js|bottom_ad_poll|googletagmanager|google-analytics|mc\.yandex|cloudflareinsights|tjtag)[^>]*>[\s\S]*?<\/script>/gi, '');
-    qx97_body = qx97_body.replace(/<link[^>]+(?:AiSuite|im\.css|googletagmanager|google-analytics)[^>]*>/gi, '');
-    qx97_body = qx97_body.replace(/<iframe[^>]+(?:yandex|googletagmanager|google-analytics)[^>]*>[\s\S]*?<\/iframe>/gi, '');
-    qx97_body = qx97_body.replace(/<article\b[^>]*class=["'][^"']*\bno-mask\b[^"']*["'][^>]*>[\s\S]*?<\/article>/gi, '');
-    qx97_body = qx97_body.replace(/<div\b[^>]*class=["'][^"']*\bhorizontal-banner\b[^"']*["'][^>]*>[\s\S]*?<\/div>/gi, '');
-    qx97_body = qx97_body.replace(/<div\b[^>]*class=["'][^"']*\barticle-ads-btn\b[^"']*["'][^>]*>[\s\S]*?<\/div>/gi, '');
-    qx97_body = qx97_body.replace(/<div\b[^>]*class=["'][^"']*\barticle-bottom-apps\b[^"']*["'][^>]*>[\s\S]*?<\/div>/gi, '');
-    qx97_body = qx97_body.replace(/<div\b[^>]*class=["'][^"']*\bads-title\b[^"']*["'][^>]*>[\s\S]*?<\/div>/gi, '');
-    qx97_body = qx97_body.replace(/<div\b[^>]*class=["'][^"']*\bbottom-ads\b[^"']*["'][^>]*>[\s\S]*?<\/div>/gi, '');
-    qx97_body = qx97_body.replace(/<div\b[^>]*class=["'][^"']*\badspop\b[^"']*["'][^>]*>[\s\S]*?<\/div>/gi, '');
-    qx97_body = qx97_body.replace(/<script[^>]*id=["']qx97-adblock(?:-js)?["'][^>]*>[\s\S]*?<\/script>/gi, '');
-    qx97_body = qx97_body.replace(/<\/head>/i, qx97_css + '</head>');
-    qx97_body = qx97_body.replace(/<\/body>/i, qx97_js + '</body>');
-    $done({ body: qx97_body });
+    if (/<\/head>/i.test(body)) body = body.replace(/<\/head>/i, css + '</head>');
+    else body = css + body;
+
+    if (/<\/body>/i.test(body)) body = body.replace(/<\/body>/i, js + '</body>');
+    else body = body + js;
+
+    reply({ body: body });
   } catch (e) {
-    $done({});
+    reply({});
   }
-}
+})();

```
</details>
- 处理 res/parsed/ZenmoFeiShi/js/hlwxx.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,104 +1,190 @@
-var qx97_body = $response.body;
+/*
+ * 黑料不打烊净化（heiliao.com / hlwxx / hlcx / hlwj / 97baoliao）
+ * 适配 2026-12 改版：SSP 广告层（api/ssp/config）+ PGX 广告位（html/pgx-feed.json）
+ * + 底部弹窗广告（html/popup-feed.json）+ 首页广告弹窗（index/popup_gate）
+ * + 播放器前贴/后贴（pre_ads/post_ads）与暂停广告（pause_ads）
+ * @Author：TG@ZenMoFiShi
+ * @Version：2.1.0
+ * @Update：2026-12-22
+ */
 
-if (!qx97_body || !/(?:<!doctype|<html)/i.test(qx97_body)) {
-  $done({});
-} else {
+(function() {
+  var url = '';
   try {
-    var qx97_clear_player_ads = function(match, prefix, quote, raw) {
+    url = $request && $request.url ? String($request.url) : '';
+  } catch (e) {}
+  var body = '';
+  try {
+    body = $response && typeof $response.body === 'string' ? $response.body :
+      '';
+  } catch (e) {}
+
+  function reply(payload) {
+    $done(payload || {});
+  }
+
+  // 1) SSP 广告配置：直接关闭。运行时看到 enabled=false 就不再加载 web-sdk / ad-sdk，
+  //    也不会向 api-adX.adsdkX.cc 与 api-dc*-prod-*.cyou 发广告与埋点请求。
+  if (/\/api\/ssp\/config(?:[?#]|$)/.test(url)) {
+    var out =
+      '{"code":200,"message":"ok","data":{"enabled":false,"reason":"adblock"}}';
+    try {
+      var cfg = JSON.parse(body);
+      if (cfg && typeof cfg === 'object') {
+        if (cfg.data && typeof cfg.data === 'object') {
+          cfg.data.enabled = false;
+          cfg.data.reason = 'adblock';
+          delete cfg.data.encryptedConfig;
+          delete cfg.data.appKey;
+          delete cfg.data.appId;
+          delete cfg.data.cdnDomain;
+        } else {
+          cfg.data = {
+            enabled: false,
+            reason: 'adblock'
+          };
+        }
+        out = JSON.stringify(cfg);
+      }
+    } catch (e) {}
+    reply({
+      body: out
+    });
+    return;
+  }
+
+  // 2) PGX 广告池：置空后所有 .pgx-slot / .pgx-card（首页信息流、悬浮轮播、详情页标签、
+  //    弹窗九宫格）都拿到空列表，渲染器会自行收起并关掉空弹窗。
+  if (/\/html\/pgx-feed\.json(?:[?#]|$)/.test(url)) {
+    reply({
+      body: '{"version":"adblock","data":{}}'
+    });
+    return;
+  }
+
+  // 3) 底部弹窗广告源（IM 会话页整点弹的那种）：enabled=false 后调度器不再排期。
+  if (/\/html\/popup-feed\.json(?:[?#]|$)/.test(url)) {
+    reply({
+      body: '{"enabled":false,"version":"adblock","generated_at":0,"position":"im_bottom_popup","interval":0,"display_interval":0,"display_align":"clock","schedule":{"mode":"interval","interval_minutes":0,"interval_seconds":0,"align":"clock","display_window_seconds":1},"ads":[]}'
+    });
+    return;
+  }
+
+  // 4) 首页广告弹窗开关：固定 allow=false（服务端按 IP 20 分钟放行一次）。
+  if (/\/index\/popup_gate(?:[?#]|$)/.test(url)) {
+    reply({
+      body: '{"code":0,"data":{"allow":false},"msg":"ok"}'
+    });
+    return;
+  }
+
+  // 5) 其它非 HTML 响应、非目标站点放行
+  var host = '';
+  try {
+    host = url.split('//')[1].split('/')[0].toLowerCase();
+  } catch (e) {}
+  if (!host || !/(heiliao|hlwxx|hlwj|hlcx|97baoliao)/.test(host)) {
+    reply({});
+    return;
+  }
+  if (!body || !/(?:<!doctype\s+html|<html[\s>])/i.test(body)) {
+    reply({});
+    return;
+  }
+
+  try {
+    // 清掉旧版（qx97）与本版（qxhl）上一次的注入，保证重复改写幂等
+    body = body.replace(
+      /<style[^>]*id=["']qx97-adblock["'][^>]*>[\s\S]*?<\/style>/gi, '');
+    body = body.replace(
+      /<script[^>]*id=["']qx97-adblock-js["'][^>]*>[\s\S]*?<\/script>/gi, ''
+      );
+    body = body.replace(
+      /<style[^>]*id=["']qxhl-adblock["'][^>]*>[\s\S]*?<\/style>/gi, '');
+    body = body.replace(
+      /<script[^>]*id=["']qxhl-adblock-js["'][^>]*>[\s\S]*?<\/script>/gi, ''
+      );
+
+    // 播放器内嵌 config='{...}'：清空前贴/后贴/暂停广告，保留线路、预览图等正常字段
+    body = body.replace(/(\sconfig\s*=\s*)(['"])([\s\S]*?)\2/gi, function(
+      match, prefix, quote, raw) {
       try {
         var cfg = JSON.parse(raw);
+        if (!cfg || typeof cfg !== 'object') return match;
         var changed = false;
-        if (cfg && Array.isArray(cfg.pre_ads)) {
-          cfg.pre_ads = [];
-          changed = true;
-        }
-        if (cfg && Array.isArray(cfg.post_ads)) {
-          cfg.post_ads = [];
-          changed = true;
+        var keys = ['pre_ads', 'post_ads', 'pause_ads'];
+        for (var i = 0; i < keys.length; i++) {
+          var k = keys[i];
+          if (Array.isArray(cfg[k]) && cfg[k].length) {
+            cfg[k] = [];
+            changed = true;
+          }
         }
-        if (cfg && (Object.prototype.hasOwnProperty.call(cfg,
-            'ads_jump_time') || changed)) {
-          cfg.ads_jump_time = -1;
+        if (cfg.ssp_ads && typeof cfg.ssp_ads === 'object') {
+          cfg.ssp_ads = null;
           changed = true;
         }
-        return changed ? prefix + quote + JSON.stringify(cfg) + quote : match;
+        return changed ? prefix + quote + JSON.stringify(cfg) + quote :
+          match;
       } catch (e) {
         return match;
       }
-    };
+    });
 
-    qx97_body = qx97_body.replace(/(\bdata-config\s*=\s*)(['"])([\s\S]*?)\2/gi,
-      qx97_clear_player_ads);
+    // SSP 播放器插槽（btnads_26）会让播放器走 SSP 前贴分支；SSP 已关闭时该分支不会回调，去掉此槽位回落到无广告的直接播放
+    body = body.replace(/(window\.__SSP_SLOTS__\s*=\s*\{)([^}]*)(\})/g,
+      function(match, head, inner, tail) {
+        if (!/btnads_26/.test(inner)) return match;
+        var parts = inner.split(','),
+          kept = [];
+        for (var i = 0; i < parts.length; i++) {
+          if (!/btnads_26/.test(parts[i]) && parts[i].replace(/\s/g, ''))
+            kept.push(parts[i]);
+        }
+        return head + kept.join(',') + tail;
+      });
 
-    var qx97_css = '<style id="qx97-adblock">' +
-      '.adspop,.xqbj-component-adfloat,#adFloat,.horizontal-banner,.article-ads-btn,.article-bottom-apps,.ads-title,article.no-mask,article.post-card-ads,.post-card-ads,.bottom-ads,.message-ad-item,' +
-      'script[src*="adfloat.js"],script[src*="bottom_ad_poll"],script[src*="googletagmanager"],script[src*="google-analytics"],' +
-      'iframe[src*="yandex"],iframe[src*="googletagmanager"],iframe[src*="google-analytics"]' +
-      '{display:none!important;width:0!important;height:0!important;max-height:0!important;min-height:0!important;overflow:hidden!important;opacity:0!important;pointer-events:none!important}' +
+    var css = '<style id="qxhl-adblock">'
+      // SSP 广告位（16 个信息流横幅 + 底部横幅，兜底 legacy 内容也一并隐藏）
+      +
+      '.ssp-placement,.ssp-placement--banner,[data-ssp-slot-key],'
+      // 首页弹窗广告壳
+      +
+      '.component-advertises,'
+      // PGX 广告位、广告卡片、软件推荐、悬浮轮播
+      +
+      '.pgx-slot,.pgx-card,.ad-image-box,.recommend-software-title,.recommend-software-list,.slider-banners,'
+      // 底部弹窗广告与旧版残留
+      +
+      '.bottom-ads,.bottom-banner,.ads_video,.ads_image,.addbox,.add-to-desktop-overlay,#adFloat,.adspop,.xqbj-component-adfloat,' +
+      '.horizontal-banner,.article-ads-btn,.article-bottom-apps,.ads-title,' +
+      'article.no-mask,article.post-card-ads,.post-card-ads,.message-ad-item' +
+      '{display:none!important;width:0!important;height:0!important;max-height:0!important;' +
+      'min-height:0!important;overflow:hidden!important;opacity:0!important;pointer-events:none!important}' +
       '</style>';
 
-    var qx97_js = '<script id="qx97-adblock-js">' +
-      '!function(){' +
-      'function qx97_clean(){' +
-      'var s=[' +
-      '".adspop",".xqbj-component-adfloat","#adFloat",".horizontal-banner",".article-ads-btn",".article-bottom-apps",".ads-title",' +
-      '"article.no-mask","article.post-card-ads",".post-card-ads",".bottom-ads",".message-ad-item",' +
-      '"[class*=adfloat]","[id*=adFloat]","[data-ad-type]","[data-ad_type]","[data-ad-id]","[data-ad_id]"' +
-      '];' +
-      's.forEach(function(x){document.querySelectorAll(x).forEach(function(e){e.remove()})});' +
-      'document.querySelectorAll("script,link,iframe").forEach(function(e){' +
-      'var u=(e.src||e.href||"").toLowerCase();' +
-      'if(/adfloat|bottom_ad_poll|popup-feed|googletagmanager|google-analytics|mc\\.yandex|cloudflareinsights|zyudkkup|shuifeng|cghhqca/.test(u))e.remove()' +
-      '});' +
-      'document.querySelectorAll("a.tjtagmanager").forEach(function(e){' +
-      'var p=e.closest(".horizontal-banner,.article-ads-btn,.article-bottom-apps,.ads-title,article,.bottom-ads,.message-ad-item");' +
-      'if(p)p.remove();else e.remove()' +
-      '});' +
-      'try{window.dataLayer=[];window.tjDataLayer=[];window.gtag=function(){};window.ym=function(){};window.tjtag=function(){}}catch(e){}' +
-      '}' +
-      'if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",qx97_clean);else qx97_clean();' +
-      'setTimeout(qx97_clean,500);setTimeout(qx97_clean,1500);setTimeout(qx97_clean,4000);setTimeout(qx97_clean,8000)' +
+    var js = '<script id="qxhl-adblock-js">' +
+      '!function(){'
+      // 动态创建、且不在 Vue 容器里的广告节点（底部弹窗等）直接摘掉；Vue 容器内的广告位只用 CSS 隐藏，避免破坏渲染
+      +
+      'function qxhlKill(){try{var n=document.querySelectorAll(".bottom-ads,.bottom-banner,[data-ad_type],[data-ad-type]");for(var i=0;i<n.length;i++){var e=n[i];if(e&&e.parentNode)e.parentNode.removeChild(e)}}catch(e){}}' +
+      'try{window.dataLayer=window.dataLayer||[];window.tjDataLayer=window.tjDataLayer||[];window.gtag=function(){};window.ym=function(){};window.tjtag=function(){}}catch(e){}' +
+      'if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",qxhlKill);else qxhlKill();' +
+      'setTimeout(qxhlKill,1000);setTimeout(qxhlKill,3000);setTimeout(qxhlKill,8000)' +
       '}();<\/script>';
 
-    qx97_body = qx97_body.replace(
-      /<script[^>]+(?:adfloat\.js|bottom_ad_poll|googletagmanager|google-analytics|mc\.yandex|cloudflareinsights|tjtag)[^>]*>[\s\S]*?<\/script>/gi,
-      '');
-    qx97_body = qx97_body.replace(
-      /<link[^>]+(?:AiSuite|im\.css|googletagmanager|google-analytics)[^>]*>/gi,
-      '');
-    qx97_body = qx97_body.replace(
-      /<iframe[^>]+(?:yandex|googletagmanager|google-analytics)[^>]*>[\s\S]*?<\/iframe>/gi,
-      '');
-    qx97_body = qx97_body.replace(
-      /<article\b[^>]*class=["'][^"']*\bno-mask\b[^"']*["'][^>]*>[\s\S]*?<\/article>/gi,
-      '');
-    qx97_body = qx97_body.replace(
-      /<div\b[^>]*class=["'][^"']*\bhorizontal-banner\b[^"']*["'][^>]*>[\s\S]*?<\/div>/gi,
-      '');
-    qx97_body = qx97_body.replace(
-      /<div\b[^>]*class=["'][^"']*\barticle-ads-btn\b[^"']*["'][^>]*>[\s\S]*?<\/div>/gi,
-      '');
-    qx97_body = qx97_body.replace(
-      /<div\b[^>]*class=["'][^"']*\barticle-bottom-apps\b[^"']*["'][^>]*>[\s\S]*?<\/div>/gi,
-      '');
-    qx97_body = qx97_body.replace(
-      /<div\b[^>]*class=["'][^"']*\bads-title\b[^"']*["'][^>]*>[\s\S]*?<\/div>/gi,
-      '');
-    qx97_body = qx97_body.replace(
-      /<div\b[^>]*class=["'][^"']*\bbottom-ads\b[^"']*["'][^>]*>[\s\S]*?<\/div>/gi,
-      '');
-    qx97_body = qx97_body.replace(
-      /<div\b[^>]*class=["'][^"']*\badspop\b[^"']*["'][^>]*>[\s\S]*?<\/div>/gi,
-      '');
-    qx97_body = qx97_body.replace(
-      /<script[^>]*id=["']qx97-adblock(?:-js)?["'][^>]*>[\s\S]*?<\/script>/gi,
-      '');
-    qx97_body = qx97_body.replace(/<\/head>/i, qx97_css + '</head>');
-    qx97_body = qx97_body.replace(/<\/body>/i, qx97_js + '</body>');
-    $done({
-      body: qx97_body
+    if (/<\/head>/i.test(body)) body = body.replace(/<\/head>/i, css +
+      '</head>');
+    else body = css + body;
+
+    if (/<\/body>/i.test(body)) body = body.replace(/<\/body>/i, js +
+      '</body>');
+    else body = body + js;
+
+    reply({
+      body: body
     });
   } catch (e) {
-    $done({});
+    reply({});
   }
-}
+})();

```
</details>
- 原始 res/source/ZenmoFeiShi/js/laichong.js · 新增成功
- 处理 res/parsed/ZenmoFeiShi/js/laichong.js · 新增成功
- 原始 res/source/ZenmoFeiShi/js/laoniangjiu.js · 新增成功
- 处理 res/parsed/ZenmoFeiShi/js/laoniangjiu.js · 新增成功
- 原始 res/source/ZenmoFeiShi/js/midea.js · 新增成功
- 处理 res/parsed/ZenmoFeiShi/js/midea.js · 新增成功
- 原始 res/source/ZenmoFeiShi/js/nio.js · 新增成功
- 处理 res/parsed/ZenmoFeiShi/js/nio.js · 新增成功
- 原始 res/source/ZenmoFeiShi/js/t3.js · 新增成功
- 处理 res/parsed/ZenmoFeiShi/js/t3.js · 新增成功
- 原始 res/source/ZenmoFeiShi/js/wxnwhchd.js · 新增成功
- 处理 res/parsed/ZenmoFeiShi/js/wxnwhchd.js · 新增成功
- 原始 res/source/ZenmoFeiShi/js/wytc.js · 新增成功
- 处理 res/parsed/ZenmoFeiShi/js/wytc.js · 新增成功
- 原始 res/source/ZenmoFeiShi/js/xxcd.js · 新增成功
- 处理 res/parsed/ZenmoFeiShi/js/xxcd.js · 新增成功
- 原始 res/source/ZenmoFeiShi/js/ymxk.js · 新增成功
- 处理 res/parsed/ZenmoFeiShi/js/ymxk.js · 新增成功
- 原始 res/source/ZenmoFeiShi/js/youtube.response.js · 更新成功
<details>
<summary>展开差异</summary>

````diff
--- 旧版
+++ 新版
@@ -1,3 +1,7 @@
+/*
+@Author：TG@ZenMoFiShi
+@Version：1.2.0
+*/
 // YouTube response runtime: transport → content policy → lossless wire editing.
 /*
 Third-party components bundled below use the MIT License.
@@ -70,41 +74,17 @@
     else handleApiResponse();
   }
   function handleCaptionTranslationResponse() {
-    let finished = false,
-      progress = null;
-    const finish = (result) => {
-      if (finished) return;
-      finished = true;
-      $done(result);
-    };
-    const output = (body) => body ? { bodyBytes: qxBodyBytes(textEncoder.encode(body)) } : {};
     try {
       if (!/[?&]ytqx_translate=zh-Hans(?:&|$)/.test($request.url) || Number($response.statusCode ?? $response.status) !== 200)
-        return finish({});
+        return $done({});
       const bytes = qxResponseBytes();
       const body = typeof $response.body === "string" ? $response.body : bytes?.length ? utf8.decode(bytes) : "";
-      if (!body) return finish({});
-      setTimeout(() => {
-        if (finished) return;
-        let partial = null;
-        try { partial = progress ? progress(true) : null; } catch {}
-        console.log("YouTube AI captions: deadline, cached progress retained");
-        finish(output(partial));
-      }, 18000);
-      ytCaptionTranslateBody(body, $request.url, () => !finished, (handler) => { progress = handler; }).then((translated) => {
-        if (!finished) finish(output(translated));
-      }, (error) => {
-        if (finished) return;
-        const code = error.code || "translation_error";
-        ytCaptionAIStatus({ stage: "failed", code });
-        ytCaptionAINotify(code, 0, 0);
-        console.log("YouTube AI captions: " + code);
-        let partial = null;
-        try { partial = progress ? progress() : null; } catch {}
-        finish(output(partial));
-      });
+      if (!body) return $done({});
+      const served = ytCaptionServeFromCache(body, $request.url);
+      if (!served || !served.body) return $done({});
+      $done({ bodyBytes: qxBodyBytes(textEncoder.encode(served.body)) });
     } catch {
-      finish({});
+      $done({});
     }
   }
 
@@ -794,7 +774,7 @@
     if (!current.length) return concatBytes([bytes, encoded]);
     return concatBytes(fields.map((field) => field === current[0] ? encoded : field.raw));
   }
-  const YT_CAPTION_TRANSLATE_KEY = "YouTubeCaptionAITranslationCacheV2";
+  const YT_CAPTION_TRANSLATE_KEY = "YouTubeCaptionAITranslationCacheV3";
   function ytCaptionTranslateURL(url) {
     if (!/^https?:\/\/(?:(?:www|m)\.)?youtube\.com\/api\/timedtext\?/.test(url)) return null;
     const hash = url.indexOf("#");
@@ -964,229 +944,77 @@
     const video = /[?&]v=([A-Za-z0-9_-]{11})(?:&|$)/.exec(url)?.[1] || "caption";
     return video + ":" + (a >>> 0).toString(16) + ":" + (b >>> 0).toString(16) + ":" + body.length;
   }
-  const YT_CAPTION_AI_CONFIG_KEY = "YouTubeCaptionAIConfig";
   const YT_CAPTION_AI_STATUS_KEY = "YouTubeCaptionAIStatus";
-  const YT_STAY_SYS = "Translate the original field of each texts item into Simplified Chinese. Return only a JSON object with texts items containing the unchanged string id and a translation field. Omit the original field from your output.";
-  const YT_STAY_DEFAULT_PROVIDERS = [
-    { id: "baidu", api: "https://baidu-translate.maganmagfeca98008.workers.dev/v1/chat/completions", key: "bdcf_d3UTGRm-Y5_IAkT7WDt2hIGBsdZDNEHqRJfxKwLT4P8", model: "baidu-translate", batchSize: 35, maxChars: 2200 },
-    { id: "glm", api: "https://para-fw-subtitles.maganmagfeca98008.workers.dev/v1/chat/completions", key: "fwpara_gasbglI3BxKx4Tt0Z5r2KPg3tWoFvo_PwtwXTxmjSyA", model: "GLM-4-Flash-250414", batchSize: 10, maxChars: 1400 }
-  ];
-  function ytCaptionAIError(code, fatal = false) {
-    const error = new Error(code);
-    error.code = code;
-    error.fatal = fatal;
-    return error;
-  }
-  function ytCaptionAIConfig() {
-    const value = readConfig(YT_CAPTION_AI_CONFIG_KEY);
-    const providers = YT_STAY_DEFAULT_PROVIDERS.map((p) => ({ ...p }));
-    if (value && typeof value === "object") {
-      const customBase = typeof value.base === "string" ? value.base.trim().replace(/\/+$/, "") : "";
-      const customKey = typeof value.key === "string" ? value.key.trim() : "";
-      const customModel = typeof value.model === "string" ? value.model.trim() : "";
-      if (customBase && customKey && !/\s/.test(customKey)) {
-        const api = /\/chat\/completions$/.test(customBase) ? customBase : customBase + "/chat/completions";
-        providers.unshift({ id: "custom", api, key: customKey, model: customModel || "GLM-4-Flash-250414", batchSize: 20, maxChars: 1800 });
-      }
-    }
-    return {
-      providers,
-      model: providers[0].model,
-      concurrency: 4,
-      batchSize: providers[0].batchSize || 35,
-      maxChars: providers[0].maxChars || 2200
-    };
-  }
+  const YT_CAPTION_JOBS_KEY = "YouTubeCaptionJobsV1";
   function ytCaptionAIStatus(status) {
     try { $prefs.setValueForKey(JSON.stringify({ ...status, at: Date.now() }), YT_CAPTION_AI_STATUS_KEY); } catch {}
   }
-  function ytCaptionAINotify(code, done, total) {
+  function ytCaptionAINotifyBg(done, total) {
     const previous = readConfig("YouTubeCaptionAINotice");
-    if (previous?.code === code && Date.now() - previous.at < 300000) return;
+    if (previous && previous.code === "bg_pending" && Date.now() - previous.at < 300000) return;
     try {
-      $prefs.setValueForKey(JSON.stringify({ code, at: Date.now() }), "YouTubeCaptionAINotice");
-      const detail = /^(?:[a-z]+_)?(?:http_40[123]|quota)/.test(code) ? "请检查翻译 API Key 或额度。"
-        : /429/.test(code) ? "翻译接口限流；已保留成功译文，其余字幕下次从缓存继续。"
-        : "已保留成功译文和原时间轴，未完成部分暂用原文；重新播放可从缓存继续。";
-      $notify("YouTube 字幕翻译", total ? "已翻译 " + done + "/" + total + " 条" : "翻译未启动", detail);
+      $prefs.setValueForKey(JSON.stringify({ code: "bg_pending", at: Date.now() }), "YouTubeCaptionAINotice");
+      $notify("YouTube 字幕翻译", "已加入后台翻译（已缓存 " + done + "/" + total + " 条）", "长片在后台静默翻译，完成后会推送通知；届时重选一次「中文（简体，自动翻译）」字幕轨道即可显示全文。也可在 QX 任务列表手动运行「YouTube字幕后台翻译」立即加速。");
     } catch {}
   }
-  function ytCaptionStayParse(content, items) {
-    let s = String(content || "").trim();
-    const fence = s.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
-    if (fence) s = fence[1].trim();
-    const obj = JSON.parse(s);
-    const arr = Array.isArray(obj) ? obj : obj && (obj.texts || obj.data || obj.translations);
-    if (!Array.isArray(arr)) throw ytCaptionAIError("stay_rows_invalid");
-    const values = new Map();
-    const seen = new Set();
-    for (const x of arr) {
-      if (!x || typeof x !== "object" || Array.isArray(x)) continue;
-      const rawId = x.id != null ? x.id : (x.i != null ? x.i : "");
-      const idStr = String(rawId);
-      if (!/^[1-9]\d*$/.test(idStr)) continue;
-      const pos = Number(idStr) - 1;
-      if (pos < 0 || pos >= items.length || seen.has(pos)) continue;
-      seen.add(pos);
-      const rawText = x.translation != null ? x.translation : (x.t != null ? x.t : x.translatedText);
-      if (typeof rawText !== "string") continue;
-      const cleaned = ytCaptionPlainText(rawText);
-      if (!cleaned) continue;
-      const orig = items[pos][1];
-      const hasLatin = /[A-Za-z]{2,}/.test(orig);
-      if (hasLatin && cleaned.trim() === orig.trim() && !/[\u3400-\u9fff]/.test(cleaned)) continue;
-      values.set(items[pos][0], cleaned);
-    }
-    if (!values.size) throw ytCaptionAIError("stay_empty");
-    return values;
-  }
-  async function ytCaptionStayRequest(items, provider) {
-    const body = {
-      model: provider.model,
-      messages: [
-        { role: "system", content: YT_STAY_SYS },
-        { role: "user", content: JSON.stringify({ texts: items.map((it, i) => ({ id: String(i + 1), original: it[1] })) }) }
-      ],
-      response_format: { type: "json_object" },
-      max_tokens: 4096,
-      temperature: 0.2,
-      stream: false
-    };
-    const response = await $task.fetch({
-      url: provider.api,
-      method: "POST",
-      headers: {
-        Authorization: "Bearer " + provider.key,
-        "Content-Type": "application/json",
-        "User-Agent": "Mozilla/5.0"
-      },
-      body: JSON.stringify(body),
-      opts: { redirection: true, "auto-cookie": false }
-    });
-    const status = Number(response?.statusCode ?? response?.status);
-    const raw = typeof response?.body === "string" ? response.body : "";
-    if (status !== 200) {
-      throw ytCaptionAIError(provider.id + "_http_" + (Number.isFinite(status) ? status : "err"), status === 401 || status === 403);
-    }
-    let parsed;
-    try { parsed = JSON.parse(raw); }
-    catch { throw ytCaptionAIError(provider.id + "_json_invalid"); }
-    if (parsed?.error) throw ytCaptionAIError(provider.id + "_api_error");
-    const content = parsed?.choices?.[0]?.message?.content;
-    if (typeof content !== "string" || !content.trim()) throw ytCaptionAIError(provider.id + "_empty");
-    return ytCaptionStayParse(content, items);
-  }
-  async function ytCaptionTranslateBatch(items, config, alive) {
-    const values = new Map();
-    let lastError = null;
-    for (let pIdx = 0; pIdx < config.providers.length && alive(); pIdx++) {
-      const provider = config.providers[pIdx];
-      const missing = items.filter((item) => !values.has(item[0]));
-      if (!missing.length) break;
-      const chunkMax = pIdx === 0 ? missing.length : Math.min(provider.batchSize || 10, missing.length);
-      for (let off = 0; off < missing.length && alive(); off += chunkMax) {
-        const slice = missing.slice(off, off + chunkMax);
-        try {
-          const res = await ytCaptionStayRequest(slice, provider);
-          for (const [idx, txt] of res) values.set(idx, txt);
-        } catch (error) {
-          lastError = error?.code || (provider.id + "_failed");
-          if (pIdx === 0) break;
-        }
-      }
-      if (values.size === items.length) break;
-    }
-    if (!values.size && lastError) throw ytCaptionAIError(lastError);
-    return values;
-  }
-  async function ytCaptionTranslateBody(body, url, alive, onProgress) {
-    const startedAt = Date.now();
-    const document = ytCaptionDocument(body);
-    if (!document?.texts.length) return null;
-    if (document.texts.length > 2000 || body.length > 1500000) throw ytCaptionAIError("caption_size_limit", true);
-    const config = ytCaptionAIConfig();
-    const key = "stay-dual-v1:" + config.model + ":" + ytCaptionCacheId(body, url);
+  function ytCaptionCleanSourceURL(url) {
+    const hashIdx = url.indexOf("#");
+    const base = hashIdx === -1 ? url : url.slice(0, hashIdx);
+    const qIdx = base.indexOf("?");
+    if (qIdx === -1) return base;
+    const path = base.slice(0, qIdx);
+    const kept = [];
+    for (const part of base.slice(qIdx + 1).split("&")) {
+      if (!part) continue;
+      const k = decodeURIComponent(part.split("=")[0] || "");
+      if (k === "ytqx_translate") continue;
+      kept.push(part);
+    }
+    return kept.length ? path + "?" + kept.join("&") : path;
+  }
+  function ytCaptionServeFromCache(body, url) {
+    const doc = ytCaptionDocument(body);
+    if (!doc || !doc.texts || !doc.texts.length) return null;
+    const key = "yt-sub-v3:" + ytCaptionCacheId(body, url);
+    const total = doc.texts.length;
     const cache = readConfig(YT_CAPTION_TRANSLATE_KEY);
     const entries = Array.isArray(cache?.entries) ? cache.entries : [];
-    const saved = entries.find((entry) => entry?.key === key && typeof entry.at === "number" && entry.at <= Date.now() && Date.now() - entry.at < 86400000);
-    const translated = document.texts.map((_, i) => typeof saved?.translations?.[i] === "string" && saved.translations[i] ? saved.translations[i] : null);
-    const count = () => translated.filter((value) => typeof value === "string" && value.length).length;
-    let cachedCount = -1,
-      stopped = false,
-      lastError = null;
-    const persist = () => {
-      const done = count();
-      if (!alive() || done === cachedCount || !done) return;
-      cachedCount = done;
-      try {
-        const recent = entries.filter((entry) => entry?.key !== key && typeof entry?.at === "number" && entry.at <= Date.now() && Date.now() - entry.at < 86400000).slice(-2);
-        recent.push({ key, at: Date.now(), translations: translated.slice() });
-        let value = JSON.stringify({ entries: recent });
-        if (value.length > 220000) value = JSON.stringify({ entries: recent.slice(-1) });
-        if (value.length <= 220000) $prefs.setValueForKey(value, YT_CAPTION_TRANSLATE_KEY);
-      } catch {}
-    };
-    const render = () => document.render(translated.map((value, index) => value || document.texts[index]));
-    const status = (stage, code = null) => ytCaptionAIStatus({ stage, code, model: "stay/" + config.model, done: count(), total: document.texts.length });
-    const progress = (timeout = false) => {
-      persist();
-      const done = count();
-      if (timeout && done < document.texts.length) {
-        status(done ? "partial" : "failed", "deadline");
-        ytCaptionAINotify("deadline", done, document.texts.length);
-      }
-      return done ? render() : null;
-    };
-    if (onProgress) onProgress(progress);
-    if (count() === document.texts.length) {
-      status("cached");
-      console.log("YouTube Stay captions: cached " + document.texts.length + "/" + document.texts.length);
-      return render();
-    }
-    status("translating");
-    const batches = [];
-    let batch = [], chars = 0;
-    for (let i = 0; i < document.texts.length; i++) {
-      if (translated[i]) continue;
-      const text = document.texts[i];
-      if (text.length > 4000) throw ytCaptionAIError("caption_segment_size_limit", true);
-      if (batch.length && (batch.length >= config.batchSize || chars + text.length > config.maxChars)) {
-        batches.push(batch);
-        batch = [];
-        chars = 0;
-      }
-      batch.push([i, text]);
-      chars += text.length;
-    }
-    if (batch.length) batches.push(batch);
-    if (batches.length > 80) throw ytCaptionAIError("caption_batch_limit", true);
-    let cursor = 0;
-    const accept = (values) => {
-      if (!alive()) return;
-      for (const [index, text] of values) translated[index] = text;
-      persist();
-      status("translating");
-    };
-    const worker = async () => {
-      while (alive() && !stopped && cursor < batches.length) {
-        const items = batches[cursor++];
-        try {
-          const values = await ytCaptionTranslateBatch(items, config, alive);
-          accept(values);
-        } catch (error) {
-          lastError = error?.code || "network_error";
-          if (error?.fatal) stopped = true;
+    const saved = entries.find((entry) => entry && entry.key === key && typeof entry.at === "number" && entry.at <= Date.now() && Date.now() - entry.at < 86400000);
+    const translated = doc.texts.map((_, i) => typeof saved?.translations?.[i] === "string" && saved.translations[i] ? saved.translations[i] : null);
+    const done = translated.filter((v) => typeof v === "string" && v.length).length;
+    try {
+      const now = Date.now();
+      const prevQ = readConfig(YT_CAPTION_JOBS_KEY);
+      const rawJobs = Array.isArray(prevQ?.jobs) ? prevQ.jobs : [];
+      const jobs = [];
+      const seen = new Set();
+      for (const j of rawJobs) {
+        if (!j || typeof j.key !== "string" || typeof j.url !== "string" || typeof j.at !== "number") continue;
+        if (now - j.at > 1800000 || seen.has(j.key)) continue;
+        if (j.key !== key) {
+          const jEntry = entries.find((e) => e && e.key === j.key && typeof e.at === "number" && now - e.at < 86400000);
+          const jTotal = typeof j.total === "number" && j.total > 0 ? j.total : 0;
+          if (jEntry && jTotal > 0 && Array.isArray(jEntry.translations) && jEntry.translations.filter(Boolean).length >= jTotal) continue;
+          seen.add(j.key);
+          jobs.push(j);
+        }
+      }
+      if (done < total) {
+        const cleanUrl = ytCaptionCleanSourceURL(url);
+        if (cleanUrl) {
+          jobs.push({ key, url: cleanUrl, at: now, total });
+          seen.add(key);
         }
       }
-    };
-    await Promise.all(Array.from({ length: Math.min(config.concurrency, batches.length) }, worker));
-    if (!alive()) return null;
-    const done = count();
-    const elapsed = Date.now() - startedAt;
-    console.log("YouTube Stay captions: done=" + done + "/" + document.texts.length + " err=" + (lastError || "none") + " ms=" + elapsed);
-    status(done === document.texts.length ? "complete" : done ? "partial" : "failed", done === document.texts.length ? null : lastError || "stay_rows_missing");
-    if (done < document.texts.length) ytCaptionAINotify(lastError || "stay_rows_missing", done, document.texts.length);
-    return progress();
+      while (jobs.length > 8) jobs.shift();
+      $prefs.setValueForKey(JSON.stringify({ jobs }), YT_CAPTION_JOBS_KEY);
+    } catch {}
+    const stage = done === total ? "cached" : done > 0 ? "partial" : "queued";
+    ytCaptionAIStatus({ stage, code: done === total ? null : "background_pending", model: "baidu+glm", done, total });
+    if (done < total) ytCaptionAINotifyBg(done, total);
+    if (!done) return { body: null, done, total };
+    const rendered = doc.render(translated.map((v, i) => v || doc.texts[i]));
+    return { body: rendered, done, total };
   }
   function ytPreferChineseCaptions(bytes) {
     if (!bytes?.length) return bytes;

````
</details>
- 处理 res/parsed/ZenmoFeiShi/js/youtube.response.js · 更新成功
<details>
<summary>展开差异</summary>

````diff
--- 旧版
+++ 新版
@@ -1,3 +1,7 @@
+/*
+@Author：TG@ZenMoFiShi
+@Version：1.2.0
+*/
 // YouTube response runtime: transport → content policy → lossless wire editing.
 /*
 Third-party components bundled below use the MIT License.
@@ -79,56 +83,21 @@
   }
 
   function handleCaptionTranslationResponse() {
-    let finished = false,
-      progress = null;
-    const finish = (result) => {
-      if (finished) return;
-      finished = true;
-      $done(result);
-    };
-    const output = (body) => body ? {
-      bodyBytes: qxBodyBytes(textEncoder.encode(body))
-    } : {};
     try {
       if (!/[?&]ytqx_translate=zh-Hans(?:&|$)/.test($request.url) || Number(
           $response.statusCode ?? $response.status) !== 200)
-        return finish({});
+        return $done({});
       const bytes = qxResponseBytes();
       const body = typeof $response.body === "string" ? $response.body : bytes
         ?.length ? utf8.decode(bytes) : "";
-      if (!body) return finish({});
-      setTimeout(() => {
-        if (finished) return;
-        let partial = null;
-        try {
-          partial = progress ? progress(true) : null;
-        } catch {}
-        console.log(
-          "YouTube AI captions: deadline, cached progress retained");
-        finish(output(partial));
-      }, 18000);
-      ytCaptionTranslateBody(body, $request.url, () => !finished, (
-      handler) => {
-        progress = handler;
-      }).then((translated) => {
-        if (!finished) finish(output(translated));
-      }, (error) => {
-        if (finished) return;
-        const code = error.code || "translation_error";
-        ytCaptionAIStatus({
-          stage: "failed",
-          code
-        });
-        ytCaptionAINotify(code, 0, 0);
-        console.log("YouTube AI captions: " + code);
-        let partial = null;
-        try {
-          partial = progress ? progress() : null;
-        } catch {}
-        finish(output(partial));
+      if (!body) return $done({});
+      const served = ytCaptionServeFromCache(body, $request.url);
+      if (!served || !served.body) return $done({});
+      $done({
+        bodyBytes: qxBodyBytes(textEncoder.encode(served.body))
       });
     } catch {
-      finish({});
+      $done({});
     }
   }
 
@@ -961,7 +930,7 @@
     return concatBytes(fields.map((field) => field === current[0] ? encoded :
       field.raw));
   }
-  const YT_CAPTION_TRANSLATE_KEY = "YouTubeCaptionAITranslationCacheV2";
+  const YT_CAPTION_TRANSLATE_KEY = "YouTubeCaptionAITranslationCacheV3";
 
   function ytCaptionTranslateURL(url) {
     if (!/^https?:\/\/(?:(?:www|m)\.)?youtube\.com\/api\/timedtext\?/.test(
@@ -1196,67 +1165,8 @@
     return video + ":" + (a >>> 0).toString(16) + ":" + (b >>> 0).toString(
       16) + ":" + body.length;
   }
-  const YT_CAPTION_AI_CONFIG_KEY = "YouTubeCaptionAIConfig";
   const YT_CAPTION_AI_STATUS_KEY = "YouTubeCaptionAIStatus";
-  const YT_STAY_SYS =
-    "Translate the original field of each texts item into Simplified Chinese. Return only a JSON object with texts items containing the unchanged string id and a translation field. Omit the original field from your output.";
-  const YT_STAY_DEFAULT_PROVIDERS = [{
-      id: "baidu",
-      api: "https://baidu-translate.maganmagfeca98008.workers.dev/v1/chat/completions",
-      key: "bdcf_d3UTGRm-Y5_IAkT7WDt2hIGBsdZDNEHqRJfxKwLT4P8",
-      model: "baidu-translate",
-      batchSize: 35,
-      maxChars: 2200
-    },
-    {
-      id: "glm",
-      api: "https://para-fw-subtitles.maganmagfeca98008.workers.dev/v1/chat/completions",
-      key: "fwpara_gasbglI3BxKx4Tt0Z5r2KPg3tWoFvo_PwtwXTxmjSyA",
-      model: "GLM-4-Flash-250414",
-      batchSize: 10,
-      maxChars: 1400
-    }
-  ];
-
-  function ytCaptionAIError(code, fatal = false) {
-    const error = new Error(code);
-    error.code = code;
-    error.fatal = fatal;
-    return error;
-  }
-
-  function ytCaptionAIConfig() {
-    const value = readConfig(YT_CAPTION_AI_CONFIG_KEY);
-    const providers = YT_STAY_DEFAULT_PROVIDERS.map((p) => ({
-      ...p
-    }));
-    if (value && typeof value === "object") {
-      const customBase = typeof value.base === "string" ? value.base.trim()
-        .replace(/\/+$/, "") : "";
-      const customKey = typeof value.key === "string" ? value.key.trim() : "";
-      const customModel = typeof value.model === "string" ? value.model
-      .trim() : "";
-      if (customBase && customKey && !/\s/.test(customKey)) {
-        const api = /\/chat\/completions$/.test(customBase) ? customBase :
-          customBase + "/chat/completions";
-        providers.unshift({
-          id: "custom",
-          api,
-          key: customKey,
-          model: customModel || "GLM-4-Flash-250414",
-          batchSize: 20,
-          maxChars: 1800
-        });
-      }
-    }
-    return {
-      providers,
-      model: providers[0].model,
-      concurrency: 4,
-      batchSize: providers[0].batchSize || 35,
-      maxChars: providers[0].maxChars || 2200
-    };
-  }
+  const YT_CAPTION_JOBS_KEY = "YouTubeCaptionJobsV1";
 
   function ytCaptionAIStatus(status) {
     try {
@@ -1267,260 +1177,110 @@
     } catch {}
   }
 
-  function ytCaptionAINotify(code, done, total) {
+  function ytCaptionAINotifyBg(done, total) {
     const previous = readConfig("YouTubeCaptionAINotice");
-    if (previous?.code === code && Date.now() - previous.at < 300000) return;
+    if (previous && previous.code === "bg_pending" && Date.now() - previous
+      .at < 300000) return;
     try {
       $prefs.setValueForKey(JSON.stringify({
-        code,
+        code: "bg_pending",
         at: Date.now()
       }), "YouTubeCaptionAINotice");
-      const detail = /^(?:[a-z]+_)?(?:http_40[123]|quota)/.test(code) ?
-        "请检查翻译 API Key 或额度。" :
-        /429/.test(code) ? "翻译接口限流；已保留成功译文，其余字幕下次从缓存继续。" :
-        "已保留成功译文和原时间轴，未完成部分暂用原文；重新播放可从缓存继续。";
-      $notify("YouTube 字幕翻译", total ? "已翻译 " + done + "/" + total + " 条" :
-        "翻译未启动", detail);
+      $notify("YouTube 字幕翻译", "已加入后台翻译（已缓存 " + done + "/" + total + " 条）",
+        "长片在后台静默翻译，完成后会推送通知；届时重选一次「中文（简体，自动翻译）」字幕轨道即可显示全文。也可在 QX 任务列表手动运行「YouTube字幕后台翻译」立即加速。"
+        );
     } catch {}
   }
 
-  function ytCaptionStayParse(content, items) {
-    let s = String(content || "").trim();
-    const fence = s.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
-    if (fence) s = fence[1].trim();
-    const obj = JSON.parse(s);
-    const arr = Array.isArray(obj) ? obj : obj && (obj.texts || obj.data ||
-      obj.translations);
-    if (!Array.isArray(arr)) throw ytCaptionAIError("stay_rows_invalid");
-    const values = new Map();
-    const seen = new Set();
-    for (const x of arr) {
-      if (!x || typeof x !== "object" || Array.isArray(x)) continue;
-      const rawId = x.id != null ? x.id : (x.i != null ? x.i : "");
-      const idStr = String(rawId);
-      if (!/^[1-9]\d*$/.test(idStr)) continue;
-      const pos = Number(idStr) - 1;
-      if (pos < 0 || pos >= items.length || seen.has(pos)) continue;
-      seen.add(pos);
-      const rawText = x.translation != null ? x.translation : (x.t != null ? x
-        .t : x.translatedText);
-      if (typeof rawText !== "string") continue;
-      const cleaned = ytCaptionPlainText(rawText);
-      if (!cleaned) continue;
-      const orig = items[pos][1];
-      const hasLatin = /[A-Za-z]{2,}/.test(orig);
-      if (hasLatin && cleaned.trim() === orig.trim() && !/[\u3400-\u9fff]/
-        .test(cleaned)) continue;
-      values.set(items[pos][0], cleaned);
-    }
-    if (!values.size) throw ytCaptionAIError("stay_empty");
-    return values;
-  }
-  async function ytCaptionStayRequest(items, provider) {
-    const body = {
-      model: provider.model,
-      messages: [{
-          role: "system",
-          content: YT_STAY_SYS
-        },
-        {
-          role: "user",
-          content: JSON.stringify({
-            texts: items.map((it, i) => ({
-              id: String(i + 1),
-              original: it[1]
-            }))
-          })
+  function ytCaptionCleanSourceURL(url) {
+    const hashIdx = url.indexOf("#");
+    const base = hashIdx === -1 ? url : url.slice(0, hashIdx);
+    const qIdx = base.indexOf("?");
+    if (qIdx === -1) return base;
+    const path = base.slice(0, qIdx);
+    const kept = [];
+    for (const part of base.slice(qIdx + 1).split("&")) {
+      if (!part) continue;
+      const k = decodeURIComponent(part.split("=")[0] || "");
+      if (k === "ytqx_translate") continue;
+      kept.push(part);
+    }
+    return kept.length ? path + "?" + kept.join("&") : path;
+  }
+
+  function ytCaptionServeFromCache(body, url) {
+    const doc = ytCaptionDocument(body);
+    if (!doc || !doc.texts || !doc.texts.length) return null;
+    const key = "yt-sub-v3:" + ytCaptionCacheId(body, url);
+    const total = doc.texts.length;
+    const cache = readConfig(YT_CAPTION_TRANSLATE_KEY);
+    const entries = Array.isArray(cache?.entries) ? cache.entries : [];
+    const saved = entries.find((entry) => entry && entry.key === key &&
+      typeof entry.at === "number" && entry.at <= Date.now() && Date.now() -
+      entry.at < 86400000);
+    const translated = doc.texts.map((_, i) => typeof saved?.translations?.[
+      i] === "string" && saved.translations[i] ? saved.translations[i] :
+      null);
+    const done = translated.filter((v) => typeof v === "string" && v.length)
+      .length;
+    try {
+      const now = Date.now();
+      const prevQ = readConfig(YT_CAPTION_JOBS_KEY);
+      const rawJobs = Array.isArray(prevQ?.jobs) ? prevQ.jobs : [];
+      const jobs = [];
+      const seen = new Set();
+      for (const j of rawJobs) {
+        if (!j || typeof j.key !== "string" || typeof j.url !== "string" ||
+          typeof j.at !== "number") continue;
+        if (now - j.at > 1800000 || seen.has(j.key)) continue;
+        if (j.key !== key) {
+          const jEntry = entries.find((e) => e && e.key === j.key && typeof e
+            .at === "number" && now - e.at < 86400000);
+          const jTotal = typeof j.total === "number" && j.total > 0 ? j
+            .total : 0;
+          if (jEntry && jTotal > 0 && Array.isArray(jEntry.translations) &&
+            jEntry.translations.filter(Boolean).length >= jTotal) continue;
+          seen.add(j.key);
+          jobs.push(j);
         }
-      ],
-      response_format: {
-        type: "json_object"
-      },
-      max_tokens: 4096,
-      temperature: 0.2,
-      stream: false
-    };
-    const response = await $task.fetch({
-      url: provider.api,
-      method: "POST",
-      headers: {
-        Authorization: "Bearer " + provider.key,
-        "Content-Type": "application/json",
-        "User-Agent": "Mozilla/5.0"
-      },
-      body: JSON.stringify(body),
-      opts: {
-        redirection: true,
-        "auto-cookie": false
       }
-    });
-    const status = Number(response?.statusCode ?? response?.status);
-    const raw = typeof response?.body === "string" ? response.body : "";
-    if (status !== 200) {
-      throw ytCaptionAIError(provider.id + "_http_" + (Number.isFinite(
-        status) ? status : "err"), status === 401 || status === 403);
-    }
-    let parsed;
-    try {
-      parsed = JSON.parse(raw);
-    } catch {
-      throw ytCaptionAIError(provider.id + "_json_invalid");
-    }
-    if (parsed?.error) throw ytCaptionAIError(provider.id + "_api_error");
-    const content = parsed?.choices?.[0]?.message?.content;
-    if (typeof content !== "string" || !content.trim())
-    throw ytCaptionAIError(provider.id + "_empty");
-    return ytCaptionStayParse(content, items);
-  }
-  async function ytCaptionTranslateBatch(items, config, alive) {
-    const values = new Map();
-    let lastError = null;
-    for (let pIdx = 0; pIdx < config.providers.length && alive(); pIdx++) {
-      const provider = config.providers[pIdx];
-      const missing = items.filter((item) => !values.has(item[0]));
-      if (!missing.length) break;
-      const chunkMax = pIdx === 0 ? missing.length : Math.min(provider
-        .batchSize || 10, missing.length);
-      for (let off = 0; off < missing.length && alive(); off += chunkMax) {
-        const slice = missing.slice(off, off + chunkMax);
-        try {
-          const res = await ytCaptionStayRequest(slice, provider);
-          for (const [idx, txt] of res) values.set(idx, txt);
-        } catch (error) {
-          lastError = error?.code || (provider.id + "_failed");
-          if (pIdx === 0) break;
+      if (done < total) {
+        const cleanUrl = ytCaptionCleanSourceURL(url);
+        if (cleanUrl) {
+          jobs.push({
+            key,
+            url: cleanUrl,
+            at: now,
+            total
+          });
+          seen.add(key);
         }
       }
-      if (values.size === items.length) break;
-    }
-    if (!values.size && lastError) throw ytCaptionAIError(lastError);
-    return values;
-  }
-  async function ytCaptionTranslateBody(body, url, alive, onProgress) {
-    const startedAt = Date.now();
-    const document = ytCaptionDocument(body);
-    if (!document?.texts.length) return null;
-    if (document.texts.length > 2000 || body.length > 1500000)
-    throw ytCaptionAIError("caption_size_limit", true);
-    const config = ytCaptionAIConfig();
-    const key = "stay-dual-v1:" + config.model + ":" + ytCaptionCacheId(
-      body, url);
-    const cache = readConfig(YT_CAPTION_TRANSLATE_KEY);
-    const entries = Array.isArray(cache?.entries) ? cache.entries : [];
-    const saved = entries.find((entry) => entry?.key === key && typeof entry
-      .at === "number" && entry.at <= Date.now() && Date.now() - entry
-      .at < 86400000);
-    const translated = document.texts.map((_, i) => typeof saved
-      ?.translations?.[i] === "string" && saved.translations[i] ? saved
-      .translations[i] : null);
-    const count = () => translated.filter((value) => typeof value ===
-      "string" && value.length).length;
-    let cachedCount = -1,
-      stopped = false,
-      lastError = null;
-    const persist = () => {
-      const done = count();
-      if (!alive() || done === cachedCount || !done) return;
-      cachedCount = done;
-      try {
-        const recent = entries.filter((entry) => entry?.key !== key &&
-          typeof entry?.at === "number" && entry.at <= Date.now() &&
-          Date.now() - entry.at < 86400000).slice(-2);
-        recent.push({
-          key,
-          at: Date.now(),
-          translations: translated.slice()
-        });
-        let value = JSON.stringify({
-          entries: recent
-        });
-        if (value.length > 220000) value = JSON.stringify({
-          entries: recent.slice(-1)
-        });
-        if (value.length <= 220000) $prefs.setValueForKey(value,
-          YT_CAPTION_TRANSLATE_KEY);
-      } catch {}
-    };
-    const render = () => document.render(translated.map((value, index) =>
-      value || document.texts[index]));
-    const status = (stage, code = null) => ytCaptionAIStatus({
+      while (jobs.length > 8) jobs.shift();
+      $prefs.setValueForKey(JSON.stringify({
+        jobs
+      }), YT_CAPTION_JOBS_KEY);
+    } catch {}
+    const stage = done === total ? "cached" : done > 0 ? "partial" : "queued";
+    ytCaptionAIStatus({
       stage,
-      code,
-      model: "stay/" + config.model,
-      done: count(),
-      total: document.texts.length
+      code: done === total ? null : "background_pending",
+      model: "baidu+glm",
+      done,
+      total
     });
-    const progress = (timeout = false) => {
-      persist();
-      const done = count();
-      if (timeout && done < document.texts.length) {
-        status(done ? "partial" : "failed", "deadline");
-        ytCaptionAINotify("deadline", done, document.texts.length);
-      }
-      return done ? render() : null;
-    };
-    if (onProgress) onProgress(progress);
-    if (count() === document.texts.length) {
-      status("cached");
-      console.log("YouTube Stay captions: cached " + document.texts.length +
-        "/" + document.texts.length);
-      return render();
-    }
-    status("translating");
-    const batches = [];
-    let batch = [],
-      chars = 0;
-    for (let i = 0; i < document.texts.length; i++) {
-      if (translated[i]) continue;
-      const text = document.texts[i];
-      if (text.length > 4000) throw ytCaptionAIError(
-        "caption_segment_size_limit", true);
-      if (batch.length && (batch.length >= config.batchSize || chars + text
-          .length > config.maxChars)) {
-        batches.push(batch);
-        batch = [];
-        chars = 0;
-      }
-      batch.push([i, text]);
-      chars += text.length;
-    }
-    if (batch.length) batches.push(batch);
-    if (batches.length > 80) throw ytCaptionAIError("caption_batch_limit",
-      true);
-    let cursor = 0;
-    const accept = (values) => {
-      if (!alive()) return;
-      for (const [index, text] of values) translated[index] = text;
-      persist();
-      status("translating");
+    if (done < total) ytCaptionAINotifyBg(done, total);
+    if (!done) return {
+      body: null,
+      done,
+      total
     };
-    const worker = async () => {
-      while (alive() && !stopped && cursor < batches.length) {
-        const items = batches[cursor++];
-        try {
-          const values = await ytCaptionTranslateBatch(items, config,
-            alive);
-          accept(values);
-        } catch (error) {
-          lastError = error?.code || "network_error";
-          if (error?.fatal) stopped = true;
-        }
-      }
+    const rendered = doc.render(translated.map((v, i) => v || doc.texts[i]));
+    return {
+      body: rendered,
+      done,
+      total
     };
-    await Promise.all(Array.from({
-      length: Math.min(config.concurrency, batches.length)
-    }, worker));
-    if (!alive()) return null;
-    const done = count();
-    const elapsed = Date.now() - startedAt;
-    console.log("YouTube Stay captions: done=" + done + "/" + document.texts
-      .length + " err=" + (lastError || "none") + " ms=" + elapsed);
-    status(done === document.texts.length ? "complete" : done ? "partial" :
-      "failed", done === document.texts.length ? null : lastError ||
-      "stay_rows_missing");
-    if (done < document.texts.length) ytCaptionAINotify(lastError ||
-      "stay_rows_missing", done, document.texts.length);
-    return progress();
   }
 
   function ytPreferChineseCaptions(bytes) {

````
</details>
- 原始 res/source/nekosayax/config/Tieba.Lite.lpx · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -3,11 +3,13 @@
 #!author=nekosayax
 #!icon=https://raw.githubusercontent.com/nekosayax/TiebaLite/main/icon/tieba.png
 #!loon_version=3.5.1(983)
-#!date=2026-12-22
+#!date=2026-12-23
 #!tag=ツキユキサヤ
 #!homepage=https://github.com/nekosayax/TiebaLite
 
 [Argument]
+每日自动签到 = switch,true,tag=每日自动签到
+自动签到时间 = input,"5 0 * * *",tag=自动签到时间
 屏蔽推荐页视频帖 = switch,true,tag=屏蔽推荐页视频帖
 隐藏首页顶栏有料 = switch,true,tag=隐藏首页顶栏有料
 隐藏首页顶栏直播 = switch,true,tag=隐藏首页顶栏直播
@@ -47,10 +49,13 @@
 response if ${url} ~= /^https?:\/\/(?:tiebac|c\.tieba)\.baidu\.com\/c\/f\/frs\/generalTabList$/ then response.json.jq("if (.app_list | type) == \"array\" then .app_list |= map(if (.goods_info | type) == \"array\" and (.goods_info | length) > 0 then .goods_info = [] end) end")
 
 [Script]
-request if ${url} ~= /^https?:\/\/tieba\.baidu\.com\/tbpure\// then script("https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/loon/settings.js", {${屏蔽推荐页视频帖}, ${隐藏首页顶栏有料}, ${隐藏首页顶栏直播}, ${隐藏搜索框热词}, ${隐藏搜索页热榜}, ${隐藏搜索页快捷访问}, ${隐藏搜索结果页实时热点}, ${隐藏搜索结果页猜你还想搜}, ${隐藏搜索结果页相关用户}, ${隐藏搜索结果页小应用}, ${隐藏进吧页吧单来袭}, ${隐藏吧主页聊天频道与标签}, ${隐藏吧内热门吧推荐}, ${隐藏吧内热点}, ${隐藏吧内吧友热议}, ${隐藏吧内每日话题}, ${隐藏我的页辅助功能}, ${隐藏我的页推广入口}, ${隐藏我的页常用功能}, ${隐藏侧栏推广入口}, ${隐藏侧栏社区工具}, ${隐藏侧栏社区资产}, ${隐藏侧栏休闲娱乐}}) with tag="tieba-settings"
-response if ${url} ~= /^https?:\/\/(?:(?:tiebac|c\.tieba)\.baidu\.com\/c\/s\/sync$|tiebac\.baidu\.com\/(?:c\/u\/user\/profile|c\/f\/sidebar\/home|c\/(?:f\/(?:search\/discover|frs\/frsBottom|forum\/forumGuide)))|tieba\.baidu\.com\/(?:mo\/q\/search\/(?:startPage|getRankList|multsearch)\?|c\/f\/(?:forum\/(?:gethistoryforum|getForumAlbum)|search\/discover)))/ then script("https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/loon/settings.js", {${屏蔽推荐页视频帖}, ${隐藏首页顶栏有料}, ${隐藏首页顶栏直播}, ${隐藏搜索框热词}, ${隐藏搜索页热榜}, ${隐藏搜索页快捷访问}, ${隐藏搜索结果页实时热点}, ${隐藏搜索结果页猜你还想搜}, ${隐藏搜索结果页相关用户}, ${隐藏搜索结果页小应用}, ${隐藏进吧页吧单来袭}, ${隐藏吧主页聊天频道与标签}, ${隐藏吧内热门吧推荐}, ${隐藏吧内热点}, ${隐藏吧内吧友热议}, ${隐藏吧内每日话题}, ${隐藏我的页辅助功能}, ${隐藏我的页推广入口}, ${隐藏我的页常用功能}, ${隐藏侧栏推广入口}, ${隐藏侧栏社区工具}, ${隐藏侧栏社区资产}, ${隐藏侧栏休闲娱乐}}) with tag="tieba-settings-resp", requires_body=true
+request if ${url} ~= /^https?:\/\/tieba\.baidu\.com\/tbpure\// then script("https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/loon/settings.js", {${每日自动签到}, ${屏蔽推荐页视频帖}, ${隐藏首页顶栏有料}, ${隐藏首页顶栏直播}, ${隐藏搜索框热词}, ${隐藏搜索页热榜}, ${隐藏搜索页快捷访问}, ${隐藏搜索结果页实时热点}, ${隐藏搜索结果页猜你还想搜}, ${隐藏搜索结果页相关用户}, ${隐藏搜索结果页小应用}, ${隐藏进吧页吧单来袭}, ${隐藏吧主页聊天频道与标签}, ${隐藏吧内热门吧推荐}, ${隐藏吧内热点}, ${隐藏吧内吧友热议}, ${隐藏吧内每日话题}, ${隐藏我的页辅助功能}, ${隐藏我的页推广入口}, ${隐藏我的页常用功能}, ${隐藏侧栏推广入口}, ${隐藏侧栏社区工具}, ${隐藏侧栏社区资产}, ${隐藏侧栏休闲娱乐}}) with tag="tieba-settings"
+response if ${url} ~= /^https?:\/\/(?:(?:tiebac|c\.tieba)\.baidu\.com\/c\/s\/sync$|tiebac\.baidu\.com\/(?:c\/u\/user\/profile|c\/f\/sidebar\/home|c\/(?:f\/(?:search\/discover|frs\/frsBottom|forum\/forumGuide)))|tieba\.baidu\.com\/(?:mo\/q\/search\/(?:startPage|getRankList|multsearch)\?|c\/f\/(?:forum\/(?:gethistoryforum|getForumAlbum)|search\/discover)))/ then script("https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/loon/json.js", {${每日自动签到}, ${屏蔽推荐页视频帖}, ${隐藏首页顶栏有料}, ${隐藏首页顶栏直播}, ${隐藏搜索框热词}, ${隐藏搜索页热榜}, ${隐藏搜索页快捷访问}, ${隐藏搜索结果页实时热点}, ${隐藏搜索结果页猜你还想搜}, ${隐藏搜索结果页相关用户}, ${隐藏搜索结果页小应用}, ${隐藏进吧页吧单来袭}, ${隐藏吧主页聊天频道与标签}, ${隐藏吧内热门吧推荐}, ${隐藏吧内热点}, ${隐藏吧内吧友热议}, ${隐藏吧内每日话题}, ${隐藏我的页辅助功能}, ${隐藏我的页推广入口}, ${隐藏我的页常用功能}, ${隐藏侧栏推广入口}, ${隐藏侧栏社区工具}, ${隐藏侧栏社区资产}, ${隐藏侧栏休闲娱乐}}) with tag="tieba-json", requires_body=true
 response if ${url} ~= /^https?:\/\/(?:tiebac|c\.tieba)\.baidu\.com\/c\/(?:b\/ad\/adBid|f\/(?:frs\/(?:page|threadlist|generalTabList)|ad\/getFeedAd|pb\/page|excellent\/personalized))\?cmd/ then script("https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/loon/proto.js", {${屏蔽推荐页视频帖}, ${隐藏吧内热门吧推荐}, ${隐藏吧内热点}, ${隐藏吧内吧友热议}, ${隐藏吧内每日话题}}) with tag="tieba-proto", requires_body=true, binary_body_mode=true
 
+request if ${url} ~= /^https?:\/\/(?:tiebac|c\.tieba)\.baidu\.com\/(?:c\/f\/forum\/getforumlist|c\/s\/sync|c\/u\/user\/profile|c\/f\/sidebar\/home)(?:\?|$)/ then script("https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/loon/sign.js", {${每日自动签到}}) with tag="tieba-sign-req", requires_body=true
+cron ${自动签到时间} then script("https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/loon/sign.js", {${每日自动签到}}) with timeout=300, tag="tieba-sign-cron"
+
 [MitM]
 hostname = tiebac.baidu.com, c.tieba.baidu.com, tieba.baidu.com
 

```
</details>
- 处理 res/parsed/nekosayax/config/Tieba.Lite.lpx · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -3,11 +3,13 @@
 #!author=nekosayax
 #!icon=https://raw.githubusercontent.com/nekosayax/TiebaLite/main/icon/tieba.png
 #!loon_version=3.5.1(983)
-#!date=2026-12-22
+#!date=2026-12-23
 #!tag=ツキユキサヤ
 #!homepage=https://github.com/nekosayax/TiebaLite
 
 [Argument]
+每日自动签到 = switch,true,tag=每日自动签到
+自动签到时间 = input,"5 0 * * *",tag=自动签到时间
 屏蔽推荐页视频帖 = switch,true,tag=屏蔽推荐页视频帖
 隐藏首页顶栏有料 = switch,true,tag=隐藏首页顶栏有料
 隐藏首页顶栏直播 = switch,true,tag=隐藏首页顶栏直播
@@ -47,10 +49,13 @@
 response if ${url} ~= /^https?:\/\/(?:tiebac|c\.tieba)\.baidu\.com\/c\/f\/frs\/generalTabList$/ then response.json.jq("if (.app_list | type) == \"array\" then .app_list |= map(if (.goods_info | type) == \"array\" and (.goods_info | length) > 0 then .goods_info = [] end) end")
 
 [Script]
-request if ${url} ~= /^https?:\/\/tieba\.baidu\.com\/tbpure\// then script("https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/loon/settings.js", {${屏蔽推荐页视频帖}, ${隐藏首页顶栏有料}, ${隐藏首页顶栏直播}, ${隐藏搜索框热词}, ${隐藏搜索页热榜}, ${隐藏搜索页快捷访问}, ${隐藏搜索结果页实时热点}, ${隐藏搜索结果页猜你还想搜}, ${隐藏搜索结果页相关用户}, ${隐藏搜索结果页小应用}, ${隐藏进吧页吧单来袭}, ${隐藏吧主页聊天频道与标签}, ${隐藏吧内热门吧推荐}, ${隐藏吧内热点}, ${隐藏吧内吧友热议}, ${隐藏吧内每日话题}, ${隐藏我的页辅助功能}, ${隐藏我的页推广入口}, ${隐藏我的页常用功能}, ${隐藏侧栏推广入口}, ${隐藏侧栏社区工具}, ${隐藏侧栏社区资产}, ${隐藏侧栏休闲娱乐}}) with tag="tieba-settings"
-response if ${url} ~= /^https?:\/\/(?:(?:tiebac|c\.tieba)\.baidu\.com\/c\/s\/sync$|tiebac\.baidu\.com\/(?:c\/u\/user\/profile|c\/f\/sidebar\/home|c\/(?:f\/(?:search\/discover|frs\/frsBottom|forum\/forumGuide)))|tieba\.baidu\.com\/(?:mo\/q\/search\/(?:startPage|getRankList|multsearch)\?|c\/f\/(?:forum\/(?:gethistoryforum|getForumAlbum)|search\/discover)))/ then script("https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/loon/settings.js", {${屏蔽推荐页视频帖}, ${隐藏首页顶栏有料}, ${隐藏首页顶栏直播}, ${隐藏搜索框热词}, ${隐藏搜索页热榜}, ${隐藏搜索页快捷访问}, ${隐藏搜索结果页实时热点}, ${隐藏搜索结果页猜你还想搜}, ${隐藏搜索结果页相关用户}, ${隐藏搜索结果页小应用}, ${隐藏进吧页吧单来袭}, ${隐藏吧主页聊天频道与标签}, ${隐藏吧内热门吧推荐}, ${隐藏吧内热点}, ${隐藏吧内吧友热议}, ${隐藏吧内每日话题}, ${隐藏我的页辅助功能}, ${隐藏我的页推广入口}, ${隐藏我的页常用功能}, ${隐藏侧栏推广入口}, ${隐藏侧栏社区工具}, ${隐藏侧栏社区资产}, ${隐藏侧栏休闲娱乐}}) with tag="tieba-settings-resp", requires_body=true
+request if ${url} ~= /^https?:\/\/tieba\.baidu\.com\/tbpure\// then script("https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/loon/settings.js", {${每日自动签到}, ${屏蔽推荐页视频帖}, ${隐藏首页顶栏有料}, ${隐藏首页顶栏直播}, ${隐藏搜索框热词}, ${隐藏搜索页热榜}, ${隐藏搜索页快捷访问}, ${隐藏搜索结果页实时热点}, ${隐藏搜索结果页猜你还想搜}, ${隐藏搜索结果页相关用户}, ${隐藏搜索结果页小应用}, ${隐藏进吧页吧单来袭}, ${隐藏吧主页聊天频道与标签}, ${隐藏吧内热门吧推荐}, ${隐藏吧内热点}, ${隐藏吧内吧友热议}, ${隐藏吧内每日话题}, ${隐藏我的页辅助功能}, ${隐藏我的页推广入口}, ${隐藏我的页常用功能}, ${隐藏侧栏推广入口}, ${隐藏侧栏社区工具}, ${隐藏侧栏社区资产}, ${隐藏侧栏休闲娱乐}}) with tag="tieba-settings"
+response if ${url} ~= /^https?:\/\/(?:(?:tiebac|c\.tieba)\.baidu\.com\/c\/s\/sync$|tiebac\.baidu\.com\/(?:c\/u\/user\/profile|c\/f\/sidebar\/home|c\/(?:f\/(?:search\/discover|frs\/frsBottom|forum\/forumGuide)))|tieba\.baidu\.com\/(?:mo\/q\/search\/(?:startPage|getRankList|multsearch)\?|c\/f\/(?:forum\/(?:gethistoryforum|getForumAlbum)|search\/discover)))/ then script("https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/loon/json.js", {${每日自动签到}, ${屏蔽推荐页视频帖}, ${隐藏首页顶栏有料}, ${隐藏首页顶栏直播}, ${隐藏搜索框热词}, ${隐藏搜索页热榜}, ${隐藏搜索页快捷访问}, ${隐藏搜索结果页实时热点}, ${隐藏搜索结果页猜你还想搜}, ${隐藏搜索结果页相关用户}, ${隐藏搜索结果页小应用}, ${隐藏进吧页吧单来袭}, ${隐藏吧主页聊天频道与标签}, ${隐藏吧内热门吧推荐}, ${隐藏吧内热点}, ${隐藏吧内吧友热议}, ${隐藏吧内每日话题}, ${隐藏我的页辅助功能}, ${隐藏我的页推广入口}, ${隐藏我的页常用功能}, ${隐藏侧栏推广入口}, ${隐藏侧栏社区工具}, ${隐藏侧栏社区资产}, ${隐藏侧栏休闲娱乐}}) with tag="tieba-json", requires_body=true
 response if ${url} ~= /^https?:\/\/(?:tiebac|c\.tieba)\.baidu\.com\/c\/(?:b\/ad\/adBid|f\/(?:frs\/(?:page|threadlist|generalTabList)|ad\/getFeedAd|pb\/page|excellent\/personalized))\?cmd/ then script("https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/loon/proto.js", {${屏蔽推荐页视频帖}, ${隐藏吧内热门吧推荐}, ${隐藏吧内热点}, ${隐藏吧内吧友热议}, ${隐藏吧内每日话题}}) with tag="tieba-proto", requires_body=true, binary_body_mode=true
 
+request if ${url} ~= /^https?:\/\/(?:tiebac|c\.tieba)\.baidu\.com\/(?:c\/f\/forum\/getforumlist|c\/s\/sync|c\/u\/user\/profile|c\/f\/sidebar\/home)(?:\?|$)/ then script("https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/loon/sign.js", {${每日自动签到}}) with tag="tieba-sign-req", requires_body=true
+cron ${自动签到时间} then script("https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/loon/sign.js", {${每日自动签到}}) with timeout=300, tag="tieba-sign-cron"
+
 [MitM]
 hostname = tiebac.baidu.com, c.tieba.baidu.com, tieba.baidu.com
 

```
</details>
- 原始 res/source/nekosayax/config/Tieba.Lite.qxrewrite · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,4 +1,6 @@
 # 贴吧 Lite！by nekosayax
+# 每日自动签到需将任务行加到配置的 [task_local]（改时间改行首 cron 表达式，默认每天 0:05）：
+# 5 0 * * * https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/qx/sign.js#force-timeout=300000, tag=贴吧 Lite 每日自动签到, enabled=true
 # 开关在贴吧内「我的」→「贴吧 Lite」设置页调整，默认全部开启
 hostname = tiebac.baidu.com, c.tieba.baidu.com, tieba.baidu.com
 
@@ -12,6 +14,7 @@
 ^https?://(?:tiebac|c\.tieba)\.baidu\.com/c/f/excellent/personalized$ url jsonjq-response-body '(if (.banner_list.app | type) == "array" then .banner_list.app |= map(if (.goods_info | type) == "array" and (.goods_info | length) > 0 then .goods_info = [] end) end) | (if (.thread_list | type) == "array" and (.thread_list | length) > 0 then .thread_list |= map(select(.ala_info? == null)) end) | (if .live_answer then .live_answer = null end)'
 ^https?://(?:tiebac|c\.tieba)\.baidu\.com/c/f/frs/generalTabList$ url jsonjq-response-body 'if (.app_list | type) == "array" then .app_list |= map(if (.goods_info | type) == "array" and (.goods_info | length) > 0 then .goods_info = [] end) end'
 ^https?://tieba\.baidu\.com/tbpure/ url script-echo-response https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/qx/settings.js
-^https?://tieba\.baidu\.com/c/f/forum/gethistoryforum url script-request-body https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/qx/settings.js
-^https?://(?:(?:tiebac|c\.tieba)\.baidu\.com/c/s/sync$|tiebac\.baidu\.com/(?:c/u/user/profile|c/f/sidebar/home|c/(?:f/(?:search/discover|frs/frsBottom|forum/forumGuide)))|tieba\.baidu\.com/(?:mo/q/search/(?:startPage|getRankList|multsearch)\?|c/f/(?:forum/(?:gethistoryforum|getForumAlbum)|search/discover))) url script-response-body https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/qx/settings.js
+^https?://tieba\.baidu\.com/c/f/forum/gethistoryforum url script-request-body https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/qx/json.js
+^https?://(?:(?:tiebac|c\.tieba)\.baidu\.com/c/s/sync$|tiebac\.baidu\.com/(?:c/u/user/profile|c/f/sidebar/home|c/(?:f/(?:search/discover|frs/frsBottom|forum/forumGuide)))|tieba\.baidu\.com/(?:mo/q/search/(?:startPage|getRankList|multsearch)\?|c/f/(?:forum/(?:gethistoryforum|getForumAlbum)|search/discover))) url script-response-body https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/qx/json.js
 ^https?://(?:tiebac|c\.tieba)\.baidu\.com/c/(?:b/ad/adBid|f/(?:frs/(?:page|threadlist|generalTabList)|ad/getFeedAd|pb/page|excellent/personalized))\?cmd url script-response-body https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/qx/proto.js
+^https?://(?:tiebac|c\.tieba)\.baidu\.com/(?:c/f/forum/getforumlist|c/s/sync|c/u/user/profile|c/f/sidebar/home)(?:\?|$) url script-request-body https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/qx/sign.js

```
</details>
- 处理 res/parsed/nekosayax/config/Tieba.Lite.qxrewrite · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,4 +1,6 @@
 # 贴吧 Lite！by nekosayax
+# 每日自动签到需将任务行加到配置的 [task_local]（改时间改行首 cron 表达式，默认每天 0:05）：
+# 5 0 * * * https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/qx/sign.js#force-timeout=300000, tag=贴吧 Lite 每日自动签到, enabled=true
 # 开关在贴吧内「我的」→「贴吧 Lite」设置页调整，默认全部开启
 hostname = tiebac.baidu.com, c.tieba.baidu.com, tieba.baidu.com
 
@@ -12,6 +14,7 @@
 ^https?://(?:tiebac|c\.tieba)\.baidu\.com/c/f/excellent/personalized$ url jsonjq-response-body '(if (.banner_list.app | type) == "array" then .banner_list.app |= map(if (.goods_info | type) == "array" and (.goods_info | length) > 0 then .goods_info = [] end) end) | (if (.thread_list | type) == "array" and (.thread_list | length) > 0 then .thread_list |= map(select(.ala_info? == null)) end) | (if .live_answer then .live_answer = null end)'
 ^https?://(?:tiebac|c\.tieba)\.baidu\.com/c/f/frs/generalTabList$ url jsonjq-response-body 'if (.app_list | type) == "array" then .app_list |= map(if (.goods_info | type) == "array" and (.goods_info | length) > 0 then .goods_info = [] end) end'
 ^https?://tieba\.baidu\.com/tbpure/ url script-echo-response https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/qx/settings.js
-^https?://tieba\.baidu\.com/c/f/forum/gethistoryforum url script-request-body https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/qx/settings.js
-^https?://(?:(?:tiebac|c\.tieba)\.baidu\.com/c/s/sync$|tiebac\.baidu\.com/(?:c/u/user/profile|c/f/sidebar/home|c/(?:f/(?:search/discover|frs/frsBottom|forum/forumGuide)))|tieba\.baidu\.com/(?:mo/q/search/(?:startPage|getRankList|multsearch)\?|c/f/(?:forum/(?:gethistoryforum|getForumAlbum)|search/discover))) url script-response-body https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/qx/settings.js
+^https?://tieba\.baidu\.com/c/f/forum/gethistoryforum url script-request-body https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/qx/json.js
+^https?://(?:(?:tiebac|c\.tieba)\.baidu\.com/c/s/sync$|tiebac\.baidu\.com/(?:c/u/user/profile|c/f/sidebar/home|c/(?:f/(?:search/discover|frs/frsBottom|forum/forumGuide)))|tieba\.baidu\.com/(?:mo/q/search/(?:startPage|getRankList|multsearch)\?|c/f/(?:forum/(?:gethistoryforum|getForumAlbum)|search/discover))) url script-response-body https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/qx/json.js
 ^https?://(?:tiebac|c\.tieba)\.baidu\.com/c/(?:b/ad/adBid|f/(?:frs/(?:page|threadlist|generalTabList)|ad/getFeedAd|pb/page|excellent/personalized))\?cmd url script-response-body https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/qx/proto.js
+^https?://(?:tiebac|c\.tieba)\.baidu\.com/(?:c/f/forum/getforumlist|c/s/sync|c/u/user/profile|c/f/sidebar/home)(?:\?|$) url script-request-body https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/qx/sign.js

```
</details>
- 原始 res/source/nekosayax/config/Tieba.Lite.sgmodule · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -3,8 +3,8 @@
 #!desc=贴吧 Lite！by nekosayax
 #!author=nekosayax
 #!homepage=https://github.com/nekosayax/TiebaLite
-#!arguments=屏蔽推荐页视频帖:1,隐藏首页顶栏有料:1,隐藏首页顶栏直播:1,隐藏搜索框热词:1,隐藏搜索页热榜:1,隐藏搜索页快捷访问:1,隐藏搜索结果页实时热点:1,隐藏搜索结果页猜你还想搜:1,隐藏搜索结果页相关用户:1,隐藏搜索结果页小应用:1,隐藏进吧页吧单来袭:1,隐藏吧主页聊天频道与标签:1,隐藏吧内热门吧推荐:1,隐藏吧内热点:1,隐藏吧内吧友热议:1,隐藏吧内每日话题:1,隐藏我的页辅助功能:1,隐藏我的页推广入口:1,隐藏我的页常用功能:1,隐藏侧栏推广入口:1,隐藏侧栏社区工具:1,隐藏侧栏社区资产:1,隐藏侧栏休闲娱乐:1
-#!arguments-desc=屏蔽推荐页视频帖: [推荐页] 视频帖\n　├ 1: 屏蔽\n　└ 0: 保留\n\n隐藏首页顶栏有料: [首页] 顶栏有料名称\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏首页顶栏直播: [首页] 顶栏直播名称\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏搜索框热词: [搜索框] 大家都在搜占位词\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏搜索页热榜: [搜索页] 贴吧热榜与热吧榜\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏搜索页快捷访问: [搜索页] 快捷访问\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏搜索结果页实时热点: [搜索结果页] 实时热点卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏搜索结果页猜你还想搜: [搜索结果页] 猜你还想搜卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏搜索结果页相关用户: [搜索结果页] 相关用户卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏搜索结果页小应用: [搜索结果页] 小应用与小卖部\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏进吧页吧单来袭: [进吧页] 吧单来袭\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏吧主页聊天频道与标签: [吧主页] 聊天频道与分类标签\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏吧内热门吧推荐: [吧主页] 本吧的人都在逛的热门吧卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏吧内热点: [吧主页] 吧内热点卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏吧内吧友热议: [吧主页] 吧友热议卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏吧内每日话题: [吧内] 每日话题卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏我的页辅助功能: [我的页] 辅助功能入口\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏我的页推广入口: [我的页] 度小满、理财、游戏大厅等推广入口\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏我的页常用功能: [我的页] 常用功能卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏侧栏推广入口: [侧栏] 游戏中心、任务、会员横幅、小应用及推广工具\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏侧栏社区工具: [侧栏] 社区工具整组\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏侧栏社区资产: [侧栏] 社区资产整组\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏侧栏休闲娱乐: [侧栏] 休闲娱乐整组\n　├ 1: 隐藏\n　└ 0: 显示
+#!arguments=每日自动签到:1,自动签到时间:5 0 * * *,屏蔽推荐页视频帖:1,隐藏首页顶栏有料:1,隐藏首页顶栏直播:1,隐藏搜索框热词:1,隐藏搜索页热榜:1,隐藏搜索页快捷访问:1,隐藏搜索结果页实时热点:1,隐藏搜索结果页猜你还想搜:1,隐藏搜索结果页相关用户:1,隐藏搜索结果页小应用:1,隐藏进吧页吧单来袭:1,隐藏吧主页聊天频道与标签:1,隐藏吧内热门吧推荐:1,隐藏吧内热点:1,隐藏吧内吧友热议:1,隐藏吧内每日话题:1,隐藏我的页辅助功能:1,隐藏我的页推广入口:1,隐藏我的页常用功能:1,隐藏侧栏推广入口:1,隐藏侧栏社区工具:1,隐藏侧栏社区资产:1,隐藏侧栏休闲娱乐:1
+#!arguments-desc=每日自动签到: [签到] 每日自动签到已关注的吧\n　├ 1: 开启\n　└ 0: 关闭\n\n自动签到时间: [签到] 填 cron 表达式，仅开启每日自动签到时有效\n\n屏蔽推荐页视频帖: [推荐页] 视频帖\n　├ 1: 屏蔽\n　└ 0: 保留\n\n隐藏首页顶栏有料: [首页] 顶栏有料名称\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏首页顶栏直播: [首页] 顶栏直播名称\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏搜索框热词: [搜索框] 大家都在搜占位词\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏搜索页热榜: [搜索页] 贴吧热榜与热吧榜\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏搜索页快捷访问: [搜索页] 快捷访问\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏搜索结果页实时热点: [搜索结果页] 实时热点卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏搜索结果页猜你还想搜: [搜索结果页] 猜你还想搜卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏搜索结果页相关用户: [搜索结果页] 相关用户卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏搜索结果页小应用: [搜索结果页] 小应用与小卖部\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏进吧页吧单来袭: [进吧页] 吧单来袭\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏吧主页聊天频道与标签: [吧主页] 聊天频道与分类标签\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏吧内热门吧推荐: [吧主页] 本吧的人都在逛的热门吧卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏吧内热点: [吧主页] 吧内热点卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏吧内吧友热议: [吧主页] 吧友热议卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏吧内每日话题: [吧内] 每日话题卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏我的页辅助功能: [我的页] 辅助功能入口\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏我的页推广入口: [我的页] 度小满、理财、游戏大厅等推广入口\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏我的页常用功能: [我的页] 常用功能卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏侧栏推广入口: [侧栏] 游戏中心、任务、会员横幅、小应用及推广工具\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏侧栏社区工具: [侧栏] 社区工具整组\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏侧栏社区资产: [侧栏] 社区资产整组\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏侧栏休闲娱乐: [侧栏] 休闲娱乐整组\n　├ 1: 隐藏\n　└ 0: 显示
 
 [Rule]
 DOMAIN,180.76.76.200,REJECT-DROP,pre-matching
@@ -22,10 +22,13 @@
 
 
 [Script]
-tieba-settings = type=http-request,pattern=^https?://tieba\.baidu\.com/tbpure/,requires-body=0,argument="{\"hideVideoPost\":{{{屏蔽推荐页视频帖}}},\"hideTopMaterial\":{{{隐藏首页顶栏有料}}},\"hideTopLive\":{{{隐藏首页顶栏直播}}},\"hideSearchWord\":{{{隐藏搜索框热词}}},\"hideRank\":{{{隐藏搜索页热榜}}},\"hideQuickAccess\":{{{隐藏搜索页快捷访问}}},\"hideSearchHot\":{{{隐藏搜索结果页实时热点}}},\"hideGuessLike\":{{{隐藏搜索结果页猜你还想搜}}},\"hideRelatedUser\":{{{隐藏搜索结果页相关用户}}},\"hideSearchMiniApp\":{{{隐藏搜索结果页小应用}}},\"hideBang\":{{{隐藏进吧页吧单来袭}}},\"hideForumHead\":{{{隐藏吧主页聊天频道与标签}}},\"hideRecForum\":{{{隐藏吧内热门吧推荐}}},\"hideHotTopic\":{{{隐藏吧内热点}}},\"hideHotDiscuss\":{{{隐藏吧内吧友热议}}},\"hideDailyTopic\":{{{隐藏吧内每日话题}}},\"hideAux\":{{{隐藏我的页辅助功能}}},\"hideProfilePromo\":{{{隐藏我的页推广入口}}},\"hideCommonFunc\":{{{隐藏我的页常用功能}}},\"hideSidebarPromo\":{{{隐藏侧栏推广入口}}},\"hideSidebarTools\":{{{隐藏侧栏社区工具}}},\"hideSidebarAssets\":{{{隐藏侧栏社区资产}}},\"hideSidebarLeisure\":{{{隐藏侧栏休闲娱乐}}}}}",script-path=https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/surge/settings.js
-tieba-history-req = type=http-request,pattern=^https?://tieba\.baidu\.com/c/f/forum/gethistoryforum,requires-body=1,argument="{\"hideVideoPost\":{{{屏蔽推荐页视频帖}}},\"hideTopMaterial\":{{{隐藏首页顶栏有料}}},\"hideTopLive\":{{{隐藏首页顶栏直播}}},\"hideSearchWord\":{{{隐藏搜索框热词}}},\"hideRank\":{{{隐藏搜索页热榜}}},\"hideQuickAccess\":{{{隐藏搜索页快捷访问}}},\"hideSearchHot\":{{{隐藏搜索结果页实时热点}}},\"hideGuessLike\":{{{隐藏搜索结果页猜你还想搜}}},\"hideRelatedUser\":{{{隐藏搜索结果页相关用户}}},\"hideSearchMiniApp\":{{{隐藏搜索结果页小应用}}},\"hideBang\":{{{隐藏进吧页吧单来袭}}},\"hideForumHead\":{{{隐藏吧主页聊天频道与标签}}},\"hideRecForum\":{{{隐藏吧内热门吧推荐}}},\"hideHotTopic\":{{{隐藏吧内热点}}},\"hideHotDiscuss\":{{{隐藏吧内吧友热议}}},\"hideDailyTopic\":{{{隐藏吧内每日话题}}},\"hideAux\":{{{隐藏我的页辅助功能}}},\"hideProfilePromo\":{{{隐藏我的页推广入口}}},\"hideCommonFunc\":{{{隐藏我的页常用功能}}},\"hideSidebarPromo\":{{{隐藏侧栏推广入口}}},\"hideSidebarTools\":{{{隐藏侧栏社区工具}}},\"hideSidebarAssets\":{{{隐藏侧栏社区资产}}},\"hideSidebarLeisure\":{{{隐藏侧栏休闲娱乐}}}}}",script-path=https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/surge/settings.js
-tieba-settings-resp = type=http-response,max-size=-1,pattern=^https?://(?:(?:tiebac|c\.tieba)\.baidu\.com/c/s/sync$|tiebac\.baidu\.com/(?:c/u/user/profile|c/f/sidebar/home|c/(?:f/(?:search/discover|frs/frsBottom|forum/forumGuide)))|tieba\.baidu\.com/(?:mo/q/search/(?:startPage|getRankList|multsearch)\?|c/f/(?:forum/(?:gethistoryforum|getForumAlbum)|search/discover))),requires-body=1,argument="{\"hideVideoPost\":{{{屏蔽推荐页视频帖}}},\"hideTopMaterial\":{{{隐藏首页顶栏有料}}},\"hideTopLive\":{{{隐藏首页顶栏直播}}},\"hideSearchWord\":{{{隐藏搜索框热词}}},\"hideRank\":{{{隐藏搜索页热榜}}},\"hideQuickAccess\":{{{隐藏搜索页快捷访问}}},\"hideSearchHot\":{{{隐藏搜索结果页实时热点}}},\"hideGuessLike\":{{{隐藏搜索结果页猜你还想搜}}},\"hideRelatedUser\":{{{隐藏搜索结果页相关用户}}},\"hideSearchMiniApp\":{{{隐藏搜索结果页小应用}}},\"hideBang\":{{{隐藏进吧页吧单来袭}}},\"hideForumHead\":{{{隐藏吧主页聊天频道与标签}}},\"hideRecForum\":{{{隐藏吧内热门吧推荐}}},\"hideHotTopic\":{{{隐藏吧内热点}}},\"hideHotDiscuss\":{{{隐藏吧内吧友热议}}},\"hideDailyTopic\":{{{隐藏吧内每日话题}}},\"hideAux\":{{{隐藏我的页辅助功能}}},\"hideProfilePromo\":{{{隐藏我的页推广入口}}},\"hideCommonFunc\":{{{隐藏我的页常用功能}}},\"hideSidebarPromo\":{{{隐藏侧栏推广入口}}},\"hideSidebarTools\":{{{隐藏侧栏社区工具}}},\"hideSidebarAssets\":{{{隐藏侧栏社区资产}}},\"hideSidebarLeisure\":{{{隐藏侧栏休闲娱乐}}}}}",script-path=https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/surge/settings.js
+tieba-settings = type=http-request,pattern=^https?://tieba\.baidu\.com/tbpure/,requires-body=0,argument="{\"hideVideoPost\":{{{屏蔽推荐页视频帖}}},\"hideTopMaterial\":{{{隐藏首页顶栏有料}}},\"hideTopLive\":{{{隐藏首页顶栏直播}}},\"hideSearchWord\":{{{隐藏搜索框热词}}},\"hideRank\":{{{隐藏搜索页热榜}}},\"hideQuickAccess\":{{{隐藏搜索页快捷访问}}},\"hideSearchHot\":{{{隐藏搜索结果页实时热点}}},\"hideGuessLike\":{{{隐藏搜索结果页猜你还想搜}}},\"hideRelatedUser\":{{{隐藏搜索结果页相关用户}}},\"hideSearchMiniApp\":{{{隐藏搜索结果页小应用}}},\"hideBang\":{{{隐藏进吧页吧单来袭}}},\"hideForumHead\":{{{隐藏吧主页聊天频道与标签}}},\"hideRecForum\":{{{隐藏吧内热门吧推荐}}},\"hideHotTopic\":{{{隐藏吧内热点}}},\"hideHotDiscuss\":{{{隐藏吧内吧友热议}}},\"hideDailyTopic\":{{{隐藏吧内每日话题}}},\"hideAux\":{{{隐藏我的页辅助功能}}},\"hideProfilePromo\":{{{隐藏我的页推广入口}}},\"hideCommonFunc\":{{{隐藏我的页常用功能}}},\"hideSidebarPromo\":{{{隐藏侧栏推广入口}}},\"hideSidebarTools\":{{{隐藏侧栏社区工具}}},\"hideSidebarAssets\":{{{隐藏侧栏社区资产}}},\"hideSidebarLeisure\":{{{隐藏侧栏休闲娱乐}}},\"signAll\":{{{每日自动签到}}}}}",script-path=https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/surge/settings.js
+tieba-history-req = type=http-request,pattern=^https?://tieba\.baidu\.com/c/f/forum/gethistoryforum,requires-body=1,max-size=-1,argument="{\"hideVideoPost\":{{{屏蔽推荐页视频帖}}},\"hideTopMaterial\":{{{隐藏首页顶栏有料}}},\"hideTopLive\":{{{隐藏首页顶栏直播}}},\"hideSearchWord\":{{{隐藏搜索框热词}}},\"hideRank\":{{{隐藏搜索页热榜}}},\"hideQuickAccess\":{{{隐藏搜索页快捷访问}}},\"hideSearchHot\":{{{隐藏搜索结果页实时热点}}},\"hideGuessLike\":{{{隐藏搜索结果页猜你还想搜}}},\"hideRelatedUser\":{{{隐藏搜索结果页相关用户}}},\"hideSearchMiniApp\":{{{隐藏搜索结果页小应用}}},\"hideBang\":{{{隐藏进吧页吧单来袭}}},\"hideForumHead\":{{{隐藏吧主页聊天频道与标签}}},\"hideRecForum\":{{{隐藏吧内热门吧推荐}}},\"hideHotTopic\":{{{隐藏吧内热点}}},\"hideHotDiscuss\":{{{隐藏吧内吧友热议}}},\"hideDailyTopic\":{{{隐藏吧内每日话题}}},\"hideAux\":{{{隐藏我的页辅助功能}}},\"hideProfilePromo\":{{{隐藏我的页推广入口}}},\"hideCommonFunc\":{{{隐藏我的页常用功能}}},\"hideSidebarPromo\":{{{隐藏侧栏推广入口}}},\"hideSidebarTools\":{{{隐藏侧栏社区工具}}},\"hideSidebarAssets\":{{{隐藏侧栏社区资产}}},\"hideSidebarLeisure\":{{{隐藏侧栏休闲娱乐}}},\"signAll\":{{{每日自动签到}}}}}",script-path=https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/surge/json.js
+tieba-json = type=http-response,max-size=-1,pattern=^https?://(?:(?:tiebac|c\.tieba)\.baidu\.com/c/s/sync$|tiebac\.baidu\.com/(?:c/u/user/profile|c/f/sidebar/home|c/(?:f/(?:search/discover|frs/frsBottom|forum/forumGuide)))|tieba\.baidu\.com/(?:mo/q/search/(?:startPage|getRankList|multsearch)\?|c/f/(?:forum/(?:gethistoryforum|getForumAlbum)|search/discover))),requires-body=1,argument="{\"hideVideoPost\":{{{屏蔽推荐页视频帖}}},\"hideTopMaterial\":{{{隐藏首页顶栏有料}}},\"hideTopLive\":{{{隐藏首页顶栏直播}}},\"hideSearchWord\":{{{隐藏搜索框热词}}},\"hideRank\":{{{隐藏搜索页热榜}}},\"hideQuickAccess\":{{{隐藏搜索页快捷访问}}},\"hideSearchHot\":{{{隐藏搜索结果页实时热点}}},\"hideGuessLike\":{{{隐藏搜索结果页猜你还想搜}}},\"hideRelatedUser\":{{{隐藏搜索结果页相关用户}}},\"hideSearchMiniApp\":{{{隐藏搜索结果页小应用}}},\"hideBang\":{{{隐藏进吧页吧单来袭}}},\"hideForumHead\":{{{隐藏吧主页聊天频道与标签}}},\"hideRecForum\":{{{隐藏吧内热门吧推荐}}},\"hideHotTopic\":{{{隐藏吧内热点}}},\"hideHotDiscuss\":{{{隐藏吧内吧友热议}}},\"hideDailyTopic\":{{{隐藏吧内每日话题}}},\"hideAux\":{{{隐藏我的页辅助功能}}},\"hideProfilePromo\":{{{隐藏我的页推广入口}}},\"hideCommonFunc\":{{{隐藏我的页常用功能}}},\"hideSidebarPromo\":{{{隐藏侧栏推广入口}}},\"hideSidebarTools\":{{{隐藏侧栏社区工具}}},\"hideSidebarAssets\":{{{隐藏侧栏社区资产}}},\"hideSidebarLeisure\":{{{隐藏侧栏休闲娱乐}}},\"signAll\":{{{每日自动签到}}}}}",script-path=https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/surge/json.js
 tieba-proto = type=http-response,pattern=^https?://(?:tiebac|c\.tieba)\.baidu\.com/c/(?:b/ad/adBid|f/(?:frs/(?:page|threadlist|generalTabList)|ad/getFeedAd|pb/page|excellent/personalized))\?cmd,requires-body=1,binary-body-mode=1,max-size=-1,script-path=https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/surge/proto.js,argument="{\"hideVideoPost\":{{{屏蔽推荐页视频帖}}},\"hideRecForum\":{{{隐藏吧内热门吧推荐}}},\"hideHotTopic\":{{{隐藏吧内热点}}},\"hideHotDiscuss\":{{{隐藏吧内吧友热议}}},\"hideDailyTopic\":{{{隐藏吧内每日话题}}}}"
 
+tieba-sign-req = type=http-request,pattern=^https?://(?:tiebac|c\.tieba)\.baidu\.com/(?:c/f/forum/getforumlist|c/s/sync|c/u/user/profile|c/f/sidebar/home)(?:\?|$),requires-body=1,max-size=-1,argument="{\"signAll\":{{{每日自动签到}}}}",script-path=https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/surge/sign.js
+tieba-sign-cron = type=cron,cronexp="{{{自动签到时间}}}",wake-system=true,timeout=300,argument="{\"signAll\":{{{每日自动签到}}}}",script-path=https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/surge/sign.js
+
 [MITM]
 hostname = %APPEND% tiebac.baidu.com, c.tieba.baidu.com, tieba.baidu.com

```
</details>
- 处理 res/parsed/nekosayax/config/Tieba.Lite.sgmodule · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -3,8 +3,8 @@
 #!desc=贴吧 Lite！by nekosayax
 #!author=nekosayax
 #!homepage=https://github.com/nekosayax/TiebaLite
-#!arguments=屏蔽推荐页视频帖:1,隐藏首页顶栏有料:1,隐藏首页顶栏直播:1,隐藏搜索框热词:1,隐藏搜索页热榜:1,隐藏搜索页快捷访问:1,隐藏搜索结果页实时热点:1,隐藏搜索结果页猜你还想搜:1,隐藏搜索结果页相关用户:1,隐藏搜索结果页小应用:1,隐藏进吧页吧单来袭:1,隐藏吧主页聊天频道与标签:1,隐藏吧内热门吧推荐:1,隐藏吧内热点:1,隐藏吧内吧友热议:1,隐藏吧内每日话题:1,隐藏我的页辅助功能:1,隐藏我的页推广入口:1,隐藏我的页常用功能:1,隐藏侧栏推广入口:1,隐藏侧栏社区工具:1,隐藏侧栏社区资产:1,隐藏侧栏休闲娱乐:1
-#!arguments-desc=屏蔽推荐页视频帖: [推荐页] 视频帖\n　├ 1: 屏蔽\n　└ 0: 保留\n\n隐藏首页顶栏有料: [首页] 顶栏有料名称\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏首页顶栏直播: [首页] 顶栏直播名称\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏搜索框热词: [搜索框] 大家都在搜占位词\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏搜索页热榜: [搜索页] 贴吧热榜与热吧榜\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏搜索页快捷访问: [搜索页] 快捷访问\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏搜索结果页实时热点: [搜索结果页] 实时热点卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏搜索结果页猜你还想搜: [搜索结果页] 猜你还想搜卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏搜索结果页相关用户: [搜索结果页] 相关用户卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏搜索结果页小应用: [搜索结果页] 小应用与小卖部\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏进吧页吧单来袭: [进吧页] 吧单来袭\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏吧主页聊天频道与标签: [吧主页] 聊天频道与分类标签\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏吧内热门吧推荐: [吧主页] 本吧的人都在逛的热门吧卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏吧内热点: [吧主页] 吧内热点卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏吧内吧友热议: [吧主页] 吧友热议卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏吧内每日话题: [吧内] 每日话题卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏我的页辅助功能: [我的页] 辅助功能入口\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏我的页推广入口: [我的页] 度小满、理财、游戏大厅等推广入口\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏我的页常用功能: [我的页] 常用功能卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏侧栏推广入口: [侧栏] 游戏中心、任务、会员横幅、小应用及推广工具\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏侧栏社区工具: [侧栏] 社区工具整组\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏侧栏社区资产: [侧栏] 社区资产整组\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏侧栏休闲娱乐: [侧栏] 休闲娱乐整组\n　├ 1: 隐藏\n　└ 0: 显示
+#!arguments=每日自动签到:1,自动签到时间:5 0 * * *,屏蔽推荐页视频帖:1,隐藏首页顶栏有料:1,隐藏首页顶栏直播:1,隐藏搜索框热词:1,隐藏搜索页热榜:1,隐藏搜索页快捷访问:1,隐藏搜索结果页实时热点:1,隐藏搜索结果页猜你还想搜:1,隐藏搜索结果页相关用户:1,隐藏搜索结果页小应用:1,隐藏进吧页吧单来袭:1,隐藏吧主页聊天频道与标签:1,隐藏吧内热门吧推荐:1,隐藏吧内热点:1,隐藏吧内吧友热议:1,隐藏吧内每日话题:1,隐藏我的页辅助功能:1,隐藏我的页推广入口:1,隐藏我的页常用功能:1,隐藏侧栏推广入口:1,隐藏侧栏社区工具:1,隐藏侧栏社区资产:1,隐藏侧栏休闲娱乐:1
+#!arguments-desc=每日自动签到: [签到] 每日自动签到已关注的吧\n　├ 1: 开启\n　└ 0: 关闭\n\n自动签到时间: [签到] 填 cron 表达式，仅开启每日自动签到时有效\n\n屏蔽推荐页视频帖: [推荐页] 视频帖\n　├ 1: 屏蔽\n　└ 0: 保留\n\n隐藏首页顶栏有料: [首页] 顶栏有料名称\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏首页顶栏直播: [首页] 顶栏直播名称\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏搜索框热词: [搜索框] 大家都在搜占位词\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏搜索页热榜: [搜索页] 贴吧热榜与热吧榜\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏搜索页快捷访问: [搜索页] 快捷访问\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏搜索结果页实时热点: [搜索结果页] 实时热点卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏搜索结果页猜你还想搜: [搜索结果页] 猜你还想搜卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏搜索结果页相关用户: [搜索结果页] 相关用户卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏搜索结果页小应用: [搜索结果页] 小应用与小卖部\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏进吧页吧单来袭: [进吧页] 吧单来袭\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏吧主页聊天频道与标签: [吧主页] 聊天频道与分类标签\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏吧内热门吧推荐: [吧主页] 本吧的人都在逛的热门吧卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏吧内热点: [吧主页] 吧内热点卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏吧内吧友热议: [吧主页] 吧友热议卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏吧内每日话题: [吧内] 每日话题卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏我的页辅助功能: [我的页] 辅助功能入口\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏我的页推广入口: [我的页] 度小满、理财、游戏大厅等推广入口\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏我的页常用功能: [我的页] 常用功能卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏侧栏推广入口: [侧栏] 游戏中心、任务、会员横幅、小应用及推广工具\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏侧栏社区工具: [侧栏] 社区工具整组\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏侧栏社区资产: [侧栏] 社区资产整组\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏侧栏休闲娱乐: [侧栏] 休闲娱乐整组\n　├ 1: 隐藏\n　└ 0: 显示
 
 [Rule]
 DOMAIN,180.76.76.200,REJECT-DROP,pre-matching
@@ -22,10 +22,13 @@
 
 
 [Script]
-tieba-settings = type=http-request,pattern=^https?://tieba\.baidu\.com/tbpure/,requires-body=0,argument="{\"hideVideoPost\":{{{屏蔽推荐页视频帖}}},\"hideTopMaterial\":{{{隐藏首页顶栏有料}}},\"hideTopLive\":{{{隐藏首页顶栏直播}}},\"hideSearchWord\":{{{隐藏搜索框热词}}},\"hideRank\":{{{隐藏搜索页热榜}}},\"hideQuickAccess\":{{{隐藏搜索页快捷访问}}},\"hideSearchHot\":{{{隐藏搜索结果页实时热点}}},\"hideGuessLike\":{{{隐藏搜索结果页猜你还想搜}}},\"hideRelatedUser\":{{{隐藏搜索结果页相关用户}}},\"hideSearchMiniApp\":{{{隐藏搜索结果页小应用}}},\"hideBang\":{{{隐藏进吧页吧单来袭}}},\"hideForumHead\":{{{隐藏吧主页聊天频道与标签}}},\"hideRecForum\":{{{隐藏吧内热门吧推荐}}},\"hideHotTopic\":{{{隐藏吧内热点}}},\"hideHotDiscuss\":{{{隐藏吧内吧友热议}}},\"hideDailyTopic\":{{{隐藏吧内每日话题}}},\"hideAux\":{{{隐藏我的页辅助功能}}},\"hideProfilePromo\":{{{隐藏我的页推广入口}}},\"hideCommonFunc\":{{{隐藏我的页常用功能}}},\"hideSidebarPromo\":{{{隐藏侧栏推广入口}}},\"hideSidebarTools\":{{{隐藏侧栏社区工具}}},\"hideSidebarAssets\":{{{隐藏侧栏社区资产}}},\"hideSidebarLeisure\":{{{隐藏侧栏休闲娱乐}}}}}",script-path=https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/surge/settings.js
-tieba-history-req = type=http-request,pattern=^https?://tieba\.baidu\.com/c/f/forum/gethistoryforum,requires-body=1,argument="{\"hideVideoPost\":{{{屏蔽推荐页视频帖}}},\"hideTopMaterial\":{{{隐藏首页顶栏有料}}},\"hideTopLive\":{{{隐藏首页顶栏直播}}},\"hideSearchWord\":{{{隐藏搜索框热词}}},\"hideRank\":{{{隐藏搜索页热榜}}},\"hideQuickAccess\":{{{隐藏搜索页快捷访问}}},\"hideSearchHot\":{{{隐藏搜索结果页实时热点}}},\"hideGuessLike\":{{{隐藏搜索结果页猜你还想搜}}},\"hideRelatedUser\":{{{隐藏搜索结果页相关用户}}},\"hideSearchMiniApp\":{{{隐藏搜索结果页小应用}}},\"hideBang\":{{{隐藏进吧页吧单来袭}}},\"hideForumHead\":{{{隐藏吧主页聊天频道与标签}}},\"hideRecForum\":{{{隐藏吧内热门吧推荐}}},\"hideHotTopic\":{{{隐藏吧内热点}}},\"hideHotDiscuss\":{{{隐藏吧内吧友热议}}},\"hideDailyTopic\":{{{隐藏吧内每日话题}}},\"hideAux\":{{{隐藏我的页辅助功能}}},\"hideProfilePromo\":{{{隐藏我的页推广入口}}},\"hideCommonFunc\":{{{隐藏我的页常用功能}}},\"hideSidebarPromo\":{{{隐藏侧栏推广入口}}},\"hideSidebarTools\":{{{隐藏侧栏社区工具}}},\"hideSidebarAssets\":{{{隐藏侧栏社区资产}}},\"hideSidebarLeisure\":{{{隐藏侧栏休闲娱乐}}}}}",script-path=https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/surge/settings.js
-tieba-settings-resp = type=http-response,max-size=-1,pattern=^https?://(?:(?:tiebac|c\.tieba)\.baidu\.com/c/s/sync$|tiebac\.baidu\.com/(?:c/u/user/profile|c/f/sidebar/home|c/(?:f/(?:search/discover|frs/frsBottom|forum/forumGuide)))|tieba\.baidu\.com/(?:mo/q/search/(?:startPage|getRankList|multsearch)\?|c/f/(?:forum/(?:gethistoryforum|getForumAlbum)|search/discover))),requires-body=1,argument="{\"hideVideoPost\":{{{屏蔽推荐页视频帖}}},\"hideTopMaterial\":{{{隐藏首页顶栏有料}}},\"hideTopLive\":{{{隐藏首页顶栏直播}}},\"hideSearchWord\":{{{隐藏搜索框热词}}},\"hideRank\":{{{隐藏搜索页热榜}}},\"hideQuickAccess\":{{{隐藏搜索页快捷访问}}},\"hideSearchHot\":{{{隐藏搜索结果页实时热点}}},\"hideGuessLike\":{{{隐藏搜索结果页猜你还想搜}}},\"hideRelatedUser\":{{{隐藏搜索结果页相关用户}}},\"hideSearchMiniApp\":{{{隐藏搜索结果页小应用}}},\"hideBang\":{{{隐藏进吧页吧单来袭}}},\"hideForumHead\":{{{隐藏吧主页聊天频道与标签}}},\"hideRecForum\":{{{隐藏吧内热门吧推荐}}},\"hideHotTopic\":{{{隐藏吧内热点}}},\"hideHotDiscuss\":{{{隐藏吧内吧友热议}}},\"hideDailyTopic\":{{{隐藏吧内每日话题}}},\"hideAux\":{{{隐藏我的页辅助功能}}},\"hideProfilePromo\":{{{隐藏我的页推广入口}}},\"hideCommonFunc\":{{{隐藏我的页常用功能}}},\"hideSidebarPromo\":{{{隐藏侧栏推广入口}}},\"hideSidebarTools\":{{{隐藏侧栏社区工具}}},\"hideSidebarAssets\":{{{隐藏侧栏社区资产}}},\"hideSidebarLeisure\":{{{隐藏侧栏休闲娱乐}}}}}",script-path=https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/surge/settings.js
+tieba-settings = type=http-request,pattern=^https?://tieba\.baidu\.com/tbpure/,requires-body=0,argument="{\"hideVideoPost\":{{{屏蔽推荐页视频帖}}},\"hideTopMaterial\":{{{隐藏首页顶栏有料}}},\"hideTopLive\":{{{隐藏首页顶栏直播}}},\"hideSearchWord\":{{{隐藏搜索框热词}}},\"hideRank\":{{{隐藏搜索页热榜}}},\"hideQuickAccess\":{{{隐藏搜索页快捷访问}}},\"hideSearchHot\":{{{隐藏搜索结果页实时热点}}},\"hideGuessLike\":{{{隐藏搜索结果页猜你还想搜}}},\"hideRelatedUser\":{{{隐藏搜索结果页相关用户}}},\"hideSearchMiniApp\":{{{隐藏搜索结果页小应用}}},\"hideBang\":{{{隐藏进吧页吧单来袭}}},\"hideForumHead\":{{{隐藏吧主页聊天频道与标签}}},\"hideRecForum\":{{{隐藏吧内热门吧推荐}}},\"hideHotTopic\":{{{隐藏吧内热点}}},\"hideHotDiscuss\":{{{隐藏吧内吧友热议}}},\"hideDailyTopic\":{{{隐藏吧内每日话题}}},\"hideAux\":{{{隐藏我的页辅助功能}}},\"hideProfilePromo\":{{{隐藏我的页推广入口}}},\"hideCommonFunc\":{{{隐藏我的页常用功能}}},\"hideSidebarPromo\":{{{隐藏侧栏推广入口}}},\"hideSidebarTools\":{{{隐藏侧栏社区工具}}},\"hideSidebarAssets\":{{{隐藏侧栏社区资产}}},\"hideSidebarLeisure\":{{{隐藏侧栏休闲娱乐}}},\"signAll\":{{{每日自动签到}}}}}",script-path=https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/surge/settings.js
+tieba-history-req = type=http-request,pattern=^https?://tieba\.baidu\.com/c/f/forum/gethistoryforum,requires-body=1,max-size=-1,argument="{\"hideVideoPost\":{{{屏蔽推荐页视频帖}}},\"hideTopMaterial\":{{{隐藏首页顶栏有料}}},\"hideTopLive\":{{{隐藏首页顶栏直播}}},\"hideSearchWord\":{{{隐藏搜索框热词}}},\"hideRank\":{{{隐藏搜索页热榜}}},\"hideQuickAccess\":{{{隐藏搜索页快捷访问}}},\"hideSearchHot\":{{{隐藏搜索结果页实时热点}}},\"hideGuessLike\":{{{隐藏搜索结果页猜你还想搜}}},\"hideRelatedUser\":{{{隐藏搜索结果页相关用户}}},\"hideSearchMiniApp\":{{{隐藏搜索结果页小应用}}},\"hideBang\":{{{隐藏进吧页吧单来袭}}},\"hideForumHead\":{{{隐藏吧主页聊天频道与标签}}},\"hideRecForum\":{{{隐藏吧内热门吧推荐}}},\"hideHotTopic\":{{{隐藏吧内热点}}},\"hideHotDiscuss\":{{{隐藏吧内吧友热议}}},\"hideDailyTopic\":{{{隐藏吧内每日话题}}},\"hideAux\":{{{隐藏我的页辅助功能}}},\"hideProfilePromo\":{{{隐藏我的页推广入口}}},\"hideCommonFunc\":{{{隐藏我的页常用功能}}},\"hideSidebarPromo\":{{{隐藏侧栏推广入口}}},\"hideSidebarTools\":{{{隐藏侧栏社区工具}}},\"hideSidebarAssets\":{{{隐藏侧栏社区资产}}},\"hideSidebarLeisure\":{{{隐藏侧栏休闲娱乐}}},\"signAll\":{{{每日自动签到}}}}}",script-path=https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/surge/json.js
+tieba-json = type=http-response,max-size=-1,pattern=^https?://(?:(?:tiebac|c\.tieba)\.baidu\.com/c/s/sync$|tiebac\.baidu\.com/(?:c/u/user/profile|c/f/sidebar/home|c/(?:f/(?:search/discover|frs/frsBottom|forum/forumGuide)))|tieba\.baidu\.com/(?:mo/q/search/(?:startPage|getRankList|multsearch)\?|c/f/(?:forum/(?:gethistoryforum|getForumAlbum)|search/discover))),requires-body=1,argument="{\"hideVideoPost\":{{{屏蔽推荐页视频帖}}},\"hideTopMaterial\":{{{隐藏首页顶栏有料}}},\"hideTopLive\":{{{隐藏首页顶栏直播}}},\"hideSearchWord\":{{{隐藏搜索框热词}}},\"hideRank\":{{{隐藏搜索页热榜}}},\"hideQuickAccess\":{{{隐藏搜索页快捷访问}}},\"hideSearchHot\":{{{隐藏搜索结果页实时热点}}},\"hideGuessLike\":{{{隐藏搜索结果页猜你还想搜}}},\"hideRelatedUser\":{{{隐藏搜索结果页相关用户}}},\"hideSearchMiniApp\":{{{隐藏搜索结果页小应用}}},\"hideBang\":{{{隐藏进吧页吧单来袭}}},\"hideForumHead\":{{{隐藏吧主页聊天频道与标签}}},\"hideRecForum\":{{{隐藏吧内热门吧推荐}}},\"hideHotTopic\":{{{隐藏吧内热点}}},\"hideHotDiscuss\":{{{隐藏吧内吧友热议}}},\"hideDailyTopic\":{{{隐藏吧内每日话题}}},\"hideAux\":{{{隐藏我的页辅助功能}}},\"hideProfilePromo\":{{{隐藏我的页推广入口}}},\"hideCommonFunc\":{{{隐藏我的页常用功能}}},\"hideSidebarPromo\":{{{隐藏侧栏推广入口}}},\"hideSidebarTools\":{{{隐藏侧栏社区工具}}},\"hideSidebarAssets\":{{{隐藏侧栏社区资产}}},\"hideSidebarLeisure\":{{{隐藏侧栏休闲娱乐}}},\"signAll\":{{{每日自动签到}}}}}",script-path=https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/surge/json.js
 tieba-proto = type=http-response,pattern=^https?://(?:tiebac|c\.tieba)\.baidu\.com/c/(?:b/ad/adBid|f/(?:frs/(?:page|threadlist|generalTabList)|ad/getFeedAd|pb/page|excellent/personalized))\?cmd,requires-body=1,binary-body-mode=1,max-size=-1,script-path=https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/surge/proto.js,argument="{\"hideVideoPost\":{{{屏蔽推荐页视频帖}}},\"hideRecForum\":{{{隐藏吧内热门吧推荐}}},\"hideHotTopic\":{{{隐藏吧内热点}}},\"hideHotDiscuss\":{{{隐藏吧内吧友热议}}},\"hideDailyTopic\":{{{隐藏吧内每日话题}}}}"
 
+tieba-sign-req = type=http-request,pattern=^https?://(?:tiebac|c\.tieba)\.baidu\.com/(?:c/f/forum/getforumlist|c/s/sync|c/u/user/profile|c/f/sidebar/home)(?:\?|$),requires-body=1,max-size=-1,argument="{\"signAll\":{{{每日自动签到}}}}",script-path=https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/surge/sign.js
+tieba-sign-cron = type=cron,cronexp="{{{自动签到时间}}}",wake-system=true,timeout=300,argument="{\"signAll\":{{{每日自动签到}}}}",script-path=https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/surge/sign.js
+
 [MITM]
 hostname = %APPEND% tiebac.baidu.com, c.tieba.baidu.com, tieba.baidu.com

```
</details>
- 原始 res/source/nekosayax/config/Tieba.Lite.yaml · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -4,6 +4,8 @@
 homepage: https://github.com/nekosayax/TiebaLite
 icon: https://raw.githubusercontent.com/nekosayax/TiebaLite/main/icon/tieba.png
 compat_arguments:
+  每日自动签到: 'true'
+  自动签到时间: '5 0 * * *'
   屏蔽推荐页视频帖: 'true'
   隐藏首页顶栏有料: 'true'
   隐藏首页顶栏直播: 'true'
@@ -28,6 +30,15 @@
   隐藏侧栏社区资产: 'true'
   隐藏侧栏休闲娱乐: 'true'
 compat_arguments_schema:
+  每日自动签到:
+    name: "每日自动签到"
+    default_value: 'true'
+    options:
+      - 'true'
+      - 'false'
+  自动签到时间:
+    name: "自动签到时间"
+    default_value: '5 0 * * *'
   屏蔽推荐页视频帖:
     name: "屏蔽推荐页视频帖"
     default_value: 'true'
@@ -208,6 +219,7 @@
       match: '^https?://tieba\.baidu\.com/tbpure/'
       script_url: https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/egern/settings.js
       env:
+        signAll: "{{{每日自动签到}}}"
         hideVideoPost: "{{{屏蔽推荐页视频帖}}}"
         hideTopMaterial: "{{{隐藏首页顶栏有料}}}"
         hideTopLive: "{{{隐藏首页顶栏直播}}}"
@@ -234,16 +246,17 @@
   - http_request:
       name: Tieba History Request
       match: '^https?://tieba\.baidu\.com/c/f/forum/gethistoryforum'
-      script_url: https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/egern/settings.js
+      script_url: https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/egern/json.js
       body_required: true
       max_size: 0
   - http_response:
-      name: Tieba Settings Response
+      name: Tieba Json Filter
       match: '^https?://(?:(?:tiebac|c\.tieba)\.baidu\.com/c/s/sync$|tiebac\.baidu\.com/(?:c/u/user/profile|c/f/sidebar/home|c/(?:f/(?:search/discover|frs/frsBottom|forum/forumGuide)))|tieba\.baidu\.com/(?:mo/q/search/(?:startPage|getRankList|multsearch)\?|c/f/(?:forum/(?:gethistoryforum|getForumAlbum)|search/discover)))'
-      script_url: https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/egern/settings.js
+      script_url: https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/egern/json.js
       body_required: true
       max_size: 0
       env:
+        signAll: "{{{每日自动签到}}}"
         hideVideoPost: "{{{屏蔽推荐页视频帖}}}"
         hideTopMaterial: "{{{隐藏首页顶栏有料}}}"
         hideTopLive: "{{{隐藏首页顶栏直播}}}"
@@ -281,6 +294,22 @@
       binary_body: true
       max_size: 0
 
+  - http_request:
+      name: Tieba Sign Capture
+      match: '^https?://(?:tiebac|c\.tieba)\.baidu\.com/(?:c/f/forum/getforumlist|c/s/sync|c/u/user/profile|c/f/sidebar/home)(?:\?|$)'
+      script_url: https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/egern/sign.js
+      body_required: true
+      max_size: 0
+      env:
+        signAll: "{{{每日自动签到}}}"
+  - schedule:
+      name: Tieba Auto Sign
+      cron: "{{{自动签到时间}}}"
+      script_url: https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/egern/sign.js
+      timeout: 300
+      env:
+        signAll: "{{{每日自动签到}}}"
+
 mitm:
   hostnames:
     - tiebac.baidu.com

```
</details>
- 处理 res/parsed/nekosayax/config/Tieba.Lite.yaml · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -4,6 +4,8 @@
 homepage: https://github.com/nekosayax/TiebaLite
 icon: https://raw.githubusercontent.com/nekosayax/TiebaLite/main/icon/tieba.png
 compat_arguments:
+  每日自动签到: 'true'
+  自动签到时间: '5 0 * * *'
   屏蔽推荐页视频帖: 'true'
   隐藏首页顶栏有料: 'true'
   隐藏首页顶栏直播: 'true'
@@ -28,6 +30,15 @@
   隐藏侧栏社区资产: 'true'
   隐藏侧栏休闲娱乐: 'true'
 compat_arguments_schema:
+  每日自动签到:
+    name: "每日自动签到"
+    default_value: 'true'
+    options:
+      - 'true'
+      - 'false'
+  自动签到时间:
+    name: "自动签到时间"
+    default_value: '5 0 * * *'
   屏蔽推荐页视频帖:
     name: "屏蔽推荐页视频帖"
     default_value: 'true'
@@ -208,6 +219,7 @@
       match: '^https?://tieba\.baidu\.com/tbpure/'
       script_url: https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/egern/settings.js
       env:
+        signAll: "{{{每日自动签到}}}"
         hideVideoPost: "{{{屏蔽推荐页视频帖}}}"
         hideTopMaterial: "{{{隐藏首页顶栏有料}}}"
         hideTopLive: "{{{隐藏首页顶栏直播}}}"
@@ -234,16 +246,17 @@
   - http_request:
       name: Tieba History Request
       match: '^https?://tieba\.baidu\.com/c/f/forum/gethistoryforum'
-      script_url: https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/egern/settings.js
+      script_url: https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/egern/json.js
       body_required: true
       max_size: 0
   - http_response:
-      name: Tieba Settings Response
+      name: Tieba Json Filter
       match: '^https?://(?:(?:tiebac|c\.tieba)\.baidu\.com/c/s/sync$|tiebac\.baidu\.com/(?:c/u/user/profile|c/f/sidebar/home|c/(?:f/(?:search/discover|frs/frsBottom|forum/forumGuide)))|tieba\.baidu\.com/(?:mo/q/search/(?:startPage|getRankList|multsearch)\?|c/f/(?:forum/(?:gethistoryforum|getForumAlbum)|search/discover)))'
-      script_url: https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/egern/settings.js
+      script_url: https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/egern/json.js
       body_required: true
       max_size: 0
       env:
+        signAll: "{{{每日自动签到}}}"
         hideVideoPost: "{{{屏蔽推荐页视频帖}}}"
         hideTopMaterial: "{{{隐藏首页顶栏有料}}}"
         hideTopLive: "{{{隐藏首页顶栏直播}}}"
@@ -281,6 +294,22 @@
       binary_body: true
       max_size: 0
 
+  - http_request:
+      name: Tieba Sign Capture
+      match: '^https?://(?:tiebac|c\.tieba)\.baidu\.com/(?:c/f/forum/getforumlist|c/s/sync|c/u/user/profile|c/f/sidebar/home)(?:\?|$)'
+      script_url: https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/egern/sign.js
+      body_required: true
+      max_size: 0
+      env:
+        signAll: "{{{每日自动签到}}}"
+  - schedule:
+      name: Tieba Auto Sign
+      cron: "{{{自动签到时间}}}"
+      script_url: https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/egern/sign.js
+      timeout: 300
+      env:
+        signAll: "{{{每日自动签到}}}"
+
 mitm:
   hostnames:
     - tiebac.baidu.com

```
</details>
- 原始 res/source/nekosayax/js/egern.settings.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,4 +1,5 @@
 const ITEMS = [
+  { k: "signAll", n: "每日自动签到" },
   { k: "hideVideoPost", n: "屏蔽推荐页视频帖" },
   { k: "hideTopMaterial", n: "隐藏首页顶栏有料" },
   { k: "hideTopLive", n: "隐藏首页顶栏直播" },
@@ -25,15 +26,6 @@
 ];
 export default async function (ctx) {
   const url = ctx.request.url;
-  if (!ctx.response && url.includes("/c/f/forum/gethistoryforum")) {
-    let reqText = "";
-    try { reqText = await ctx.request.text(); } catch (e) {}
-    if (/(?:^|&)subapp_type=tieba(?:&|$)/.test(reqText)) {
-      ctx.request.headers.set("X-TiebaLite-Quick", "1");
-      return { headers: ctx.request.headers, body: reqText };
-    }
-    return { body: reqText };
-  }
   let saved = {};
   try { const raw = ctx.storage.get("TiebaConfig"); if (raw) saved = JSON.parse(raw); } catch (e) {}
   const cur = {};
@@ -80,111 +72,4 @@
       '</script></body></html>';
     return ctx.respond({ status: 200, headers: { "Content-Type": "text/html; charset=utf-8" }, body: html });
   }
-  let obj = null;
-  try { obj = JSON.parse(await ctx.response.text()); } catch (e) {}
-  if (!obj) return;
-  if (url.includes("/c/s/sync")) {
-    if (obj.floating_icon) obj.floating_icon = null;
-    if (obj.advertisement_config && obj.advertisement_config.advertisement_str) obj.advertisement_config = null;
-    if (obj.cloud_control_data_info && obj.cloud_control_data_info.common_config && obj.cloud_control_data_info.common_config.external_abtest_switch) obj.cloud_control_data_info.common_config.external_abtest_switch = null;
-    if (obj.config && Array.isArray(obj.config.switch)) for (const s of obj.config.switch) if (["platform_csj_init", "platform_ks_init", "platform_gdt_init", "platform_baidu_bqt_init", "platform_jy_init", "platform_ubix_init", "platform_hw_init", "ad_baichuan_open"].includes(s.name) && s.type !== "0") s.type = "0";
-    if (obj.screen_fill_data_result) {
-      if (obj.screen_fill_data_result.screen_fill_advertisement_bear_switch === "1") obj.screen_fill_data_result.screen_fill_advertisement_bear_switch = "0";
-      if (obj.screen_fill_data_result.screen_fill_advertisement_plj_cpc_switch === "1") obj.screen_fill_data_result.screen_fill_advertisement_plj_cpc_switch = "0";
-      if (obj.screen_fill_data_result.screen_fill_advertisement_plj_switch === "1") obj.screen_fill_data_result.screen_fill_advertisement_plj_switch = "0";
-    }
-    if (obj.ad_stlog_switch === "1") obj.ad_stlog_switch = "0";
-    if (obj.lcs_strategy && obj.lcs_strategy.conn_conf === "0") obj.lcs_strategy.conn_conf = "1";
-    if (Array.isArray(obj.index_tab_info)) obj.index_tab_info = obj.index_tab_info.filter(t => t.show_type !== "1" && t.activity_scene_id == null);
-    if (Array.isArray(obj.new_index_tab_info)) obj.new_index_tab_info = obj.new_index_tab_info.filter(t => t.show_type !== "1");
-    for (const key of ["index_tab_info", "new_index_tab_info"]) if (Array.isArray(obj[key])) for (const t of obj[key]) {
-    if (cur.hideTopMaterial && t.tab_code === "material") t.tab_name = " ";
-    if (cur.hideTopLive && t.tab_code === "live") t.tab_name = " ";
-    }
-    return { body: JSON.stringify(obj) };
-  }
-  if (url.includes("/c/u/user/profile")) {
-    if (obj.vip_banner && typeof obj.vip_banner === "object") {
-      const entry = "https://tieba.baidu.com/tbpure/settings";
-      obj.vip_banner.title = "贴吧 Lite";
-      obj.vip_banner.sub_title = "点击管理各开关";
-      obj.vip_banner.sub_title_list = ["点击管理各开关"];
-      obj.vip_banner.button_lable = "打开";
-      obj.vip_banner.url = entry;
-      obj.vip_banner.button_url = entry;
-    }
-    if (cur.hideProfilePromo) {
-      delete obj.duxiaoman_entry; delete obj.duxiaoman; delete obj.finance_tab; delete obj.namoaixud_entry; delete obj.recom_naws_list;
-      if (Array.isArray(obj.custom_grid)) obj.custom_grid = obj.custom_grid.filter(g => g.type !== 58);
-    }
-    if (Array.isArray(obj.zone_info)) {
-      obj.zone_info = obj.zone_info.filter(z => !(cur.hideProfilePromo && (z.type === "game" || z.type === "commerce" || z.type === "banner")) && !(cur.hideAux && z.type === "auxiliary_func") && !(cur.hideCommonFunc && z.type === "common_func"));
-      if (cur.hideProfilePromo) for (const z of obj.zone_info) {
-        if (z.common_func) {
-          for (const key of ["common_func_other", "common_func_other_new"]) {
-            if (Array.isArray(z.common_func[key])) z.common_func[key] = z.common_func[key].filter(f => !["tiebei", "icon", "user_task", "user_task_new"].includes(f.type));
-          }
-        }
-      }
-    }
-    return { body: JSON.stringify(obj) };
-  }
-  if (url.includes("/c/f/forum/forumGuide")) {
-    if (cur.hideBang) obj.hot_search = [];
-    return { body: JSON.stringify(obj) };
-  }
-  if (url.includes("/c/f/forum/getForumAlbum")) {
-    if (cur.hideBang) obj.forum_album = [];
-    return { body: JSON.stringify(obj) };
-  }
-  if (url.includes("/c/f/forum/gethistoryforum")) {
-    let reqText = "";
-    try { reqText = await ctx.request.text(); } catch (e) {}
-    if (cur.hideQuickAccess && (ctx.request.headers.get("X-TiebaLite-Quick") === "1" || /(?:^|&)subapp_type=tieba(?:&|$)/.test(reqText))) obj.history_forum = [];
-    return { body: JSON.stringify(obj) };
-  }
-  if (url.includes("/mo/q/search/multsearch")) {
-    if ((cur.hideSearchHot || cur.hideGuessLike || cur.hideRelatedUser || cur.hideSearchMiniApp) && obj.data && Array.isArray(obj.data.card_list)) obj.data.card_list = obj.data.card_list.filter(c => !(cur.hideSearchHot && c.cardInfo === "hot_topic") && !(cur.hideGuessLike && c.cardInfo === "guesslikecard") && !(cur.hideRelatedUser && c.cardInfo === "related_user") && !(cur.hideSearchMiniApp && c.cardInfo === "aiapps"));
-    if (cur.hideSearchMiniApp && obj.data && Array.isArray(obj.data.card_list)) for (const c of obj.data.card_list) { const em = c.data && c.data.exactMatch; if (em) { delete em.aiapps_list; delete em.shop_info; } }
-    return { body: JSON.stringify(obj) };
-  }
-  if (url.includes("/mo/q/search/startPage")) {
-    if (cur.hideRank && obj.data) { obj.data.rank_tab_conf = []; obj.data.list = []; }
-    return { body: JSON.stringify(obj) };
-  }
-  if (url.includes("/c/f/sidebar/home")) {
-    if (cur.hideSidebarPromo) { delete obj.game_center; delete obj.task_list; delete obj.vip_banner; delete obj.aiapps; }
-    if (obj.tools && typeof obj.tools === "object") {
-      const promoTitles = ["小卖部步行街", "度小满钱包", "语音频道", "装扮中心"];
-      const hiddenClasses = [];
-      if (cur.hideSidebarTools) hiddenClasses.push("社区工具");
-      if (cur.hideSidebarAssets) hiddenClasses.push("社区资产");
-      if (cur.hideSidebarLeisure) hiddenClasses.push("休闲娱乐");
-      const dropTool = t => hiddenClasses.includes(t.class_name) || (cur.hideSidebarPromo && promoTitles.includes(t.title));
-      for (const key of ["all_tools_list", "yunying_tools_list"]) if (Array.isArray(obj.tools[key])) obj.tools[key] = obj.tools[key].filter(t => !dropTool(t));
-      if (Array.isArray(obj.tools.show_tools_list)) {
-        obj.tools.show_tools_list = obj.tools.show_tools_list.filter(g => !hiddenClasses.includes(g.class_name));
-        for (const g of obj.tools.show_tools_list) if (Array.isArray(g.tools_list)) g.tools_list = g.tools_list.filter(t => !dropTool(t));
-        obj.tools.show_tools_list = obj.tools.show_tools_list.filter(g => !Array.isArray(g.tools_list) || g.tools_list.length);
-      }
-    }
-    return { body: JSON.stringify(obj) };
-  }
-  if (url.includes("/c/f/frs/frsBottom")) {
-    delete obj.card_activity;
-    delete obj.friend_forum;
-    if (obj.business_promot?.is_ad) delete obj.business_promot;
-    if (obj.activityhead?.is_ad) delete obj.activityhead;
-    if (Array.isArray(obj.area_data)) obj.area_data = obj.area_data.filter(a => a.area_type !== "activity-card" && a.area_type !== "core-card" && !(cur.hideForumHead && (a.area_type === "chat-channel-card" || a.area_type === "forum-bang-card")));
-    if (cur.hideForumHead && obj.frs_bottom) delete obj.frs_bottom.frs_chatroom;
-    return { body: JSON.stringify(obj) };
-  }
-  if (url.includes("/c/f/search/discover")) {
-    if (cur.hideSearchWord && obj.data) obj.data.discover_list = [];
-    return { body: JSON.stringify(obj) };
-  }
-  if (url.includes("/mo/q/search/getRankList")) {
-    if (cur.hideRank && obj.data) obj.data.list = [];
-    return { body: JSON.stringify(obj) };
-  }
 }

```
</details>
- 处理 res/parsed/nekosayax/js/egern.settings.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,4 +1,8 @@
 const ITEMS = [{
+    k: "signAll",
+    n: "每日自动签到"
+  },
+  {
     k: "hideVideoPost",
     n: "屏蔽推荐页视频帖"
   },
@@ -93,22 +97,6 @@
 ];
 export default async function(ctx) {
   const url = ctx.request.url;
-  if (!ctx.response && url.includes("/c/f/forum/gethistoryforum")) {
-    let reqText = "";
-    try {
-      reqText = await ctx.request.text();
-    } catch (e) {}
-    if (/(?:^|&)subapp_type=tieba(?:&|$)/.test(reqText)) {
-      ctx.request.headers.set("X-TiebaLite-Quick", "1");
-      return {
-        headers: ctx.request.headers,
-        body: reqText
-      };
-    }
-    return {
-      body: reqText
-    };
-  }
   let saved = {};
   try {
     const raw = ctx.storage.get("TiebaConfig");
@@ -195,208 +183,4 @@
       body: html
     });
   }
-  let obj = null;
-  try {
-    obj = JSON.parse(await ctx.response.text());
-  } catch (e) {}
-  if (!obj) return;
-  if (url.includes("/c/s/sync")) {
-    if (obj.floating_icon) obj.floating_icon = null;
-    if (obj.advertisement_config && obj.advertisement_config
-      .advertisement_str) obj.advertisement_config = null;
-    if (obj.cloud_control_data_info && obj.cloud_control_data_info
-      .common_config && obj.cloud_control_data_info.common_config
-      .external_abtest_switch) obj.cloud_control_data_info.common_config
-      .external_abtest_switch = null;
-    if (obj.config && Array.isArray(obj.config.switch))
-      for (const s of obj.config.switch)
-        if (["platform_csj_init", "platform_ks_init", "platform_gdt_init",
-            "platform_baidu_bqt_init", "platform_jy_init",
-            "platform_ubix_init", "platform_hw_init", "ad_baichuan_open"
-          ].includes(s.name) && s.type !== "0") s.type = "0";
-    if (obj.screen_fill_data_result) {
-      if (obj.screen_fill_data_result
-        .screen_fill_advertisement_bear_switch === "1") obj
-        .screen_fill_data_result.screen_fill_advertisement_bear_switch = "0";
-      if (obj.screen_fill_data_result
-        .screen_fill_advertisement_plj_cpc_switch === "1") obj
-        .screen_fill_data_result.screen_fill_advertisement_plj_cpc_switch =
-        "0";
-      if (obj.screen_fill_data_result.screen_fill_advertisement_plj_switch ===
-        "1") obj.screen_fill_data_result
-        .screen_fill_advertisement_plj_switch = "0";
-    }
-    if (obj.ad_stlog_switch === "1") obj.ad_stlog_switch = "0";
-    if (obj.lcs_strategy && obj.lcs_strategy.conn_conf === "0") obj
-      .lcs_strategy.conn_conf = "1";
-    if (Array.isArray(obj.index_tab_info)) obj.index_tab_info = obj
-      .index_tab_info.filter(t => t.show_type !== "1" && t
-        .activity_scene_id == null);
-    if (Array.isArray(obj.new_index_tab_info)) obj.new_index_tab_info = obj
-      .new_index_tab_info.filter(t => t.show_type !== "1");
-    for (const key of ["index_tab_info", "new_index_tab_info"])
-      if (Array.isArray(obj[key]))
-        for (const t of obj[key]) {
-          if (cur.hideTopMaterial && t.tab_code === "material") t.tab_name =
-            " ";
-          if (cur.hideTopLive && t.tab_code === "live") t.tab_name = " ";
-        }
-    return {
-      body: JSON.stringify(obj)
-    };
-  }
-  if (url.includes("/c/u/user/profile")) {
-    if (obj.vip_banner && typeof obj.vip_banner === "object") {
-      const entry = "https://tieba.baidu.com/tbpure/settings";
-      obj.vip_banner.title = "贴吧 Lite";
-      obj.vip_banner.sub_title = "点击管理各开关";
-      obj.vip_banner.sub_title_list = ["点击管理各开关"];
-      obj.vip_banner.button_lable = "打开";
-      obj.vip_banner.url = entry;
-      obj.vip_banner.button_url = entry;
-    }
-    if (cur.hideProfilePromo) {
-      delete obj.duxiaoman_entry;
-      delete obj.duxiaoman;
-      delete obj.finance_tab;
-      delete obj.namoaixud_entry;
-      delete obj.recom_naws_list;
-      if (Array.isArray(obj.custom_grid)) obj.custom_grid = obj.custom_grid
-        .filter(g => g.type !== 58);
-    }
-    if (Array.isArray(obj.zone_info)) {
-      obj.zone_info = obj.zone_info.filter(z => !(cur.hideProfilePromo && (z
-        .type === "game" || z.type === "commerce" || z.type === "banner"
-        )) && !(cur.hideAux && z.type === "auxiliary_func") && !(cur
-        .hideCommonFunc && z.type === "common_func"));
-      if (cur.hideProfilePromo)
-        for (const z of obj.zone_info) {
-          if (z.common_func) {
-            for (const key of ["common_func_other",
-              "common_func_other_new"]) {
-              if (Array.isArray(z.common_func[key])) z.common_func[key] = z
-                .common_func[key].filter(f => !["tiebei", "icon", "user_task",
-                  "user_task_new"
-                ].includes(f.type));
-            }
-          }
-        }
-    }
-    return {
-      body: JSON.stringify(obj)
-    };
-  }
-  if (url.includes("/c/f/forum/forumGuide")) {
-    if (cur.hideBang) obj.hot_search = [];
-    return {
-      body: JSON.stringify(obj)
-    };
-  }
-  if (url.includes("/c/f/forum/getForumAlbum")) {
-    if (cur.hideBang) obj.forum_album = [];
-    return {
-      body: JSON.stringify(obj)
-    };
-  }
-  if (url.includes("/c/f/forum/gethistoryforum")) {
-    let reqText = "";
-    try {
-      reqText = await ctx.request.text();
-    } catch (e) {}
-    if (cur.hideQuickAccess && (ctx.request.headers.get(
-        "X-TiebaLite-Quick") === "1" || /(?:^|&)subapp_type=tieba(?:&|$)/
-        .test(reqText))) obj.history_forum = [];
-    return {
-      body: JSON.stringify(obj)
-    };
-  }
-  if (url.includes("/mo/q/search/multsearch")) {
-    if ((cur.hideSearchHot || cur.hideGuessLike || cur.hideRelatedUser || cur
-        .hideSearchMiniApp) && obj.data && Array.isArray(obj.data.card_list))
-      obj.data.card_list = obj.data.card_list.filter(c => !(cur
-        .hideSearchHot && c.cardInfo === "hot_topic") && !(cur
-        .hideGuessLike && c.cardInfo === "guesslikecard") && !(cur
-        .hideRelatedUser && c.cardInfo === "related_user") && !(cur
-        .hideSearchMiniApp && c.cardInfo === "aiapps"));
-    if (cur.hideSearchMiniApp && obj.data && Array.isArray(obj.data
-      .card_list))
-      for (const c of obj.data.card_list) {
-        const em = c.data && c.data.exactMatch;
-        if (em) {
-          delete em.aiapps_list;
-          delete em.shop_info;
-        }
-      }
-    return {
-      body: JSON.stringify(obj)
-    };
-  }
-  if (url.includes("/mo/q/search/startPage")) {
-    if (cur.hideRank && obj.data) {
-      obj.data.rank_tab_conf = [];
-      obj.data.list = [];
-    }
-    return {
-      body: JSON.stringify(obj)
-    };
-  }
-  if (url.includes("/c/f/sidebar/home")) {
-    if (cur.hideSidebarPromo) {
-      delete obj.game_center;
-      delete obj.task_list;
-      delete obj.vip_banner;
-      delete obj.aiapps;
-    }
-    if (obj.tools && typeof obj.tools === "object") {
-      const promoTitles = ["小卖部步行街", "度小满钱包", "语音频道", "装扮中心"];
-      const hiddenClasses = [];
-      if (cur.hideSidebarTools) hiddenClasses.push("社区工具");
-      if (cur.hideSidebarAssets) hiddenClasses.push("社区资产");
-      if (cur.hideSidebarLeisure) hiddenClasses.push("休闲娱乐");
-      const dropTool = t => hiddenClasses.includes(t.class_name) || (cur
-        .hideSidebarPromo && promoTitles.includes(t.title));
-      for (const key of ["all_tools_list", "yunying_tools_list"])
-        if (Array.isArray(obj.tools[key])) obj.tools[key] = obj.tools[key]
-          .filter(t => !dropTool(t));
-      if (Array.isArray(obj.tools.show_tools_list)) {
-        obj.tools.show_tools_list = obj.tools.show_tools_list.filter(g => !
-          hiddenClasses.includes(g.class_name));
-        for (const g of obj.tools.show_tools_list)
-          if (Array.isArray(g.tools_list)) g.tools_list = g.tools_list.filter(
-            t => !dropTool(t));
-        obj.tools.show_tools_list = obj.tools.show_tools_list.filter(g => !
-          Array.isArray(g.tools_list) || g.tools_list.length);
-      }
-    }
-    return {
-      body: JSON.stringify(obj)
-    };
-  }
-  if (url.includes("/c/f/frs/frsBottom")) {
-    delete obj.card_activity;
-    delete obj.friend_forum;
-    if (obj.business_promot?.is_ad) delete obj.business_promot;
-    if (obj.activityhead?.is_ad) delete obj.activityhead;
-    if (Array.isArray(obj.area_data)) obj.area_data = obj.area_data.filter(
-      a => a.area_type !== "activity-card" && a.area_type !== "core-card" &&
-      !(cur.hideForumHead && (a.area_type === "chat-channel-card" || a
-        .area_type === "forum-bang-card")));
-    if (cur.hideForumHead && obj.frs_bottom) delete obj.frs_bottom
-      .frs_chatroom;
-    return {
-      body: JSON.stringify(obj)
-    };
-  }
-  if (url.includes("/c/f/search/discover")) {
-    if (cur.hideSearchWord && obj.data) obj.data.discover_list = [];
-    return {
-      body: JSON.stringify(obj)
-    };
-  }
-  if (url.includes("/mo/q/search/getRankList")) {
-    if (cur.hideRank && obj.data) obj.data.list = [];
-    return {
-      body: JSON.stringify(obj)
-    };
-  }
 }

```
</details>
- 原始 res/source/nekosayax/js/loon.settings.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,4 +1,5 @@
 const ITEMS = [
+  { k: "signAll", n: "每日自动签到" },
   { k: "hideVideoPost", n: "屏蔽推荐页视频帖" },
   { k: "hideTopMaterial", n: "隐藏首页顶栏有料" },
   { k: "hideTopLive", n: "隐藏首页顶栏直播" },
@@ -26,7 +27,7 @@
 const SETTINGS_KEY = "TiebaConfig";
 const url = $request.url;
 let args = {};
-try { const a = $argument || {}; args = { hideVideoPost: a["屏蔽推荐页视频帖"], hideTopMaterial: a["隐藏首页顶栏有料"], hideTopLive: a["隐藏首页顶栏直播"], hideSearchWord: a["隐藏搜索框热词"], hideRank: a["隐藏搜索页热榜"], hideQuickAccess: a["隐藏搜索页快捷访问"], hideSearchHot: a["隐藏搜索结果页实时热点"], hideGuessLike: a["隐藏搜索结果页猜你还想搜"], hideRelatedUser: a["隐藏搜索结果页相关用户"], hideSearchMiniApp: a["隐藏搜索结果页小应用"], hideBang: a["隐藏进吧页吧单来袭"], hideForumHead: a["隐藏吧主页聊天频道与标签"], hideRecForum: a["隐藏吧内热门吧推荐"], hideHotTopic: a["隐藏吧内热点"], hideHotDiscuss: a["隐藏吧内吧友热议"], hideDailyTopic: a["隐藏吧内每日话题"], hideAux: a["隐藏我的页辅助功能"], hideProfilePromo: a["隐藏我的页推广入口"], hideCommonFunc: a["隐藏我的页常用功能"], hideSidebarPromo: a["隐藏侧栏推广入口"], hideSidebarTools: a["隐藏侧栏社区工具"], hideSidebarAssets: a["隐藏侧栏社区资产"], hideSidebarLeisure: a["隐藏侧栏休闲娱乐"] }; } catch (e) {}
+try { const a = $argument || {}; args = { signAll: a["每日自动签到"], hideVideoPost: a["屏蔽推荐页视频帖"], hideTopMaterial: a["隐藏首页顶栏有料"], hideTopLive: a["隐藏首页顶栏直播"], hideSearchWord: a["隐藏搜索框热词"], hideRank: a["隐藏搜索页热榜"], hideQuickAccess: a["隐藏搜索页快捷访问"], hideSearchHot: a["隐藏搜索结果页实时热点"], hideGuessLike: a["隐藏搜索结果页猜你还想搜"], hideRelatedUser: a["隐藏搜索结果页相关用户"], hideSearchMiniApp: a["隐藏搜索结果页小应用"], hideBang: a["隐藏进吧页吧单来袭"], hideForumHead: a["隐藏吧主页聊天频道与标签"], hideRecForum: a["隐藏吧内热门吧推荐"], hideHotTopic: a["隐藏吧内热点"], hideHotDiscuss: a["隐藏吧内吧友热议"], hideDailyTopic: a["隐藏吧内每日话题"], hideAux: a["隐藏我的页辅助功能"], hideProfilePromo: a["隐藏我的页推广入口"], hideCommonFunc: a["隐藏我的页常用功能"], hideSidebarPromo: a["隐藏侧栏推广入口"], hideSidebarTools: a["隐藏侧栏社区工具"], hideSidebarAssets: a["隐藏侧栏社区资产"], hideSidebarLeisure: a["隐藏侧栏休闲娱乐"] }; } catch (e) {}
 let saved = {};
 try { const raw = $persistentStore.read(SETTINGS_KEY); if (raw) saved = JSON.parse(raw); } catch (e) {}
 const cur = {};
@@ -81,104 +82,6 @@
       '</script></body></html>';
     reply(200, "text/html; charset=utf-8", html);
   }
-} else if (typeof $response !== "undefined" && ($response.body || $response.bodyString)) {
-  let obj = null;
-  try { const rawBody = $response.bodyString || $response.body; obj = JSON.parse(typeof rawBody === "string" ? rawBody : new TextDecoder().decode(rawBody)); } catch (e) {}
-  if (!obj) { $done({}); }
-  else if (url.includes("/c/s/sync")) {
-    if (obj.floating_icon) obj.floating_icon = null;
-    if (obj.advertisement_config && obj.advertisement_config.advertisement_str) obj.advertisement_config = null;
-    if (obj.cloud_control_data_info && obj.cloud_control_data_info.common_config && obj.cloud_control_data_info.common_config.external_abtest_switch) obj.cloud_control_data_info.common_config.external_abtest_switch = null;
-    if (obj.config && Array.isArray(obj.config.switch)) for (const s of obj.config.switch) if (["platform_csj_init", "platform_ks_init", "platform_gdt_init", "platform_baidu_bqt_init", "platform_jy_init", "platform_ubix_init", "platform_hw_init", "ad_baichuan_open"].includes(s.name) && s.type !== "0") s.type = "0";
-    if (obj.screen_fill_data_result) {
-      if (obj.screen_fill_data_result.screen_fill_advertisement_bear_switch === "1") obj.screen_fill_data_result.screen_fill_advertisement_bear_switch = "0";
-      if (obj.screen_fill_data_result.screen_fill_advertisement_plj_cpc_switch === "1") obj.screen_fill_data_result.screen_fill_advertisement_plj_cpc_switch = "0";
-      if (obj.screen_fill_data_result.screen_fill_advertisement_plj_switch === "1") obj.screen_fill_data_result.screen_fill_advertisement_plj_switch = "0";
-    }
-    if (obj.ad_stlog_switch === "1") obj.ad_stlog_switch = "0";
-    if (obj.lcs_strategy && obj.lcs_strategy.conn_conf === "0") obj.lcs_strategy.conn_conf = "1";
-    if (Array.isArray(obj.index_tab_info)) obj.index_tab_info = obj.index_tab_info.filter(t => t.show_type !== "1" && t.activity_scene_id == null);
-    if (Array.isArray(obj.new_index_tab_info)) obj.new_index_tab_info = obj.new_index_tab_info.filter(t => t.show_type !== "1");
-    for (const key of ["index_tab_info", "new_index_tab_info"]) if (Array.isArray(obj[key])) for (const t of obj[key]) {
-      if (cur.hideTopMaterial && t.tab_code === "material") t.tab_name = " ";
-      if (cur.hideTopLive && t.tab_code === "live") t.tab_name = " ";
-    }
-    $done({ body: JSON.stringify(obj) });
-  } else if (url.includes("/c/u/user/profile")) {
-    if (obj.vip_banner && typeof obj.vip_banner === "object") {
-      const entry = "https://tieba.baidu.com/tbpure/settings";
-      obj.vip_banner.title = "贴吧 Lite";
-      obj.vip_banner.sub_title = "点击管理各开关";
-      obj.vip_banner.sub_title_list = ["点击管理各开关"];
-      obj.vip_banner.button_lable = "打开";
-      obj.vip_banner.url = entry;
-      obj.vip_banner.button_url = entry;
-    }
-    if (cur.hideProfilePromo) {
-      delete obj.duxiaoman_entry; delete obj.duxiaoman; delete obj.finance_tab; delete obj.namoaixud_entry; delete obj.recom_naws_list;
-      if (Array.isArray(obj.custom_grid)) obj.custom_grid = obj.custom_grid.filter(g => g.type !== 58);
-    }
-    if (Array.isArray(obj.zone_info)) {
-      obj.zone_info = obj.zone_info.filter(z => !(cur.hideProfilePromo && (z.type === "game" || z.type === "commerce" || z.type === "banner")) && !(cur.hideAux && z.type === "auxiliary_func") && !(cur.hideCommonFunc && z.type === "common_func"));
-      if (cur.hideProfilePromo) for (const z of obj.zone_info) {
-        if (z.common_func) {
-          for (const key of ["common_func_other", "common_func_other_new"]) {
-            if (Array.isArray(z.common_func[key])) z.common_func[key] = z.common_func[key].filter(f => !["tiebei", "icon", "user_task", "user_task_new"].includes(f.type));
-          }
-        }
-      }
-    }
-    $done({ body: JSON.stringify(obj) });
-  } else if (url.includes("/c/f/forum/forumGuide")) {
-    if (cur.hideBang) obj.hot_search = [];
-    $done({ body: JSON.stringify(obj) });
-  } else if (url.includes("/c/f/forum/getForumAlbum")) {
-    if (cur.hideBang) obj.forum_album = [];
-    $done({ body: JSON.stringify(obj) });
-  } else if (url.includes("/c/f/forum/gethistoryforum")) {
-    if (cur.hideQuickAccess && /(?:^|&)subapp_type=tieba(?:&|$)/.test($request.body || "")) obj.history_forum = [];
-    $done({ body: JSON.stringify(obj) });
-  } else if (url.includes("/mo/q/search/multsearch")) {
-    if ((cur.hideSearchHot || cur.hideGuessLike || cur.hideRelatedUser || cur.hideSearchMiniApp) && obj.data && Array.isArray(obj.data.card_list)) obj.data.card_list = obj.data.card_list.filter(c => !(cur.hideSearchHot && c.cardInfo === "hot_topic") && !(cur.hideGuessLike && c.cardInfo === "guesslikecard") && !(cur.hideRelatedUser && c.cardInfo === "related_user") && !(cur.hideSearchMiniApp && c.cardInfo === "aiapps"));
-    if (cur.hideSearchMiniApp && obj.data && Array.isArray(obj.data.card_list)) for (const c of obj.data.card_list) { const em = c.data && c.data.exactMatch; if (em) { delete em.aiapps_list; delete em.shop_info; } }
-    $done({ body: JSON.stringify(obj) });
-  } else if (url.includes("/mo/q/search/startPage")) {
-    if (cur.hideRank && obj.data) { obj.data.rank_tab_conf = []; obj.data.list = []; }
-    $done({ body: JSON.stringify(obj) });
-  } else if (url.includes("/c/f/sidebar/home")) {
-    if (cur.hideSidebarPromo) { delete obj.game_center; delete obj.task_list; delete obj.vip_banner; delete obj.aiapps; }
-    if (obj.tools && typeof obj.tools === "object") {
-      const promoTitles = ["小卖部步行街", "度小满钱包", "语音频道", "装扮中心"];
-      const hiddenClasses = [];
-      if (cur.hideSidebarTools) hiddenClasses.push("社区工具");
-      if (cur.hideSidebarAssets) hiddenClasses.push("社区资产");
-      if (cur.hideSidebarLeisure) hiddenClasses.push("休闲娱乐");
-      const dropTool = t => hiddenClasses.includes(t.class_name) || (cur.hideSidebarPromo && promoTitles.includes(t.title));
-      for (const key of ["all_tools_list", "yunying_tools_list"]) if (Array.isArray(obj.tools[key])) obj.tools[key] = obj.tools[key].filter(t => !dropTool(t));
-      if (Array.isArray(obj.tools.show_tools_list)) {
-        obj.tools.show_tools_list = obj.tools.show_tools_list.filter(g => !hiddenClasses.includes(g.class_name));
-        for (const g of obj.tools.show_tools_list) if (Array.isArray(g.tools_list)) g.tools_list = g.tools_list.filter(t => !dropTool(t));
-        obj.tools.show_tools_list = obj.tools.show_tools_list.filter(g => !Array.isArray(g.tools_list) || g.tools_list.length);
-      }
-    }
-    $done({ body: JSON.stringify(obj) });
-  } else if (url.includes("/c/f/frs/frsBottom")) {
-    delete obj.card_activity;
-    delete obj.friend_forum;
-    if (obj.business_promot?.is_ad) delete obj.business_promot;
-    if (obj.activityhead?.is_ad) delete obj.activityhead;
-    if (Array.isArray(obj.area_data)) obj.area_data = obj.area_data.filter(a => a.area_type !== "activity-card" && a.area_type !== "core-card" && !(cur.hideForumHead && (a.area_type === "chat-channel-card" || a.area_type === "forum-bang-card")));
-    if (cur.hideForumHead && obj.frs_bottom) delete obj.frs_bottom.frs_chatroom;
-    $done({ body: JSON.stringify(obj) });
-  } else if (url.includes("/c/f/search/discover")) {
-    if (cur.hideSearchWord && obj.data) obj.data.discover_list = [];
-    $done({ body: JSON.stringify(obj) });
-  } else if (url.includes("/mo/q/search/getRankList")) {
-    if (cur.hideRank && obj.data) obj.data.list = [];
-    $done({ body: JSON.stringify(obj) });
-  } else {
-    $done({});
-  }
 } else {
   $done({});
 }

```
</details>
- 处理 res/parsed/nekosayax/js/loon.settings.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,4 +1,8 @@
 const ITEMS = [{
+    k: "signAll",
+    n: "每日自动签到"
+  },
+  {
     k: "hideVideoPost",
     n: "屏蔽推荐页视频帖"
   },
@@ -97,6 +101,7 @@
 try {
   const a = $argument || {};
   args = {
+    signAll: a["每日自动签到"],
     hideVideoPost: a["屏蔽推荐页视频帖"],
     hideTopMaterial: a["隐藏首页顶栏有料"],
     hideTopLive: a["隐藏首页顶栏直播"],
@@ -198,198 +203,6 @@
       '</script></body></html>';
     reply(200, "text/html; charset=utf-8", html);
   }
-} else if (typeof $response !== "undefined" && ($response.body || $response
-    .bodyString)) {
-  let obj = null;
-  try {
-    const rawBody = $response.bodyString || $response.body;
-    obj = JSON.parse(typeof rawBody === "string" ? rawBody : new TextDecoder()
-      .decode(rawBody));
-  } catch (e) {}
-  if (!obj) {
-    $done({});
-  } else if (url.includes("/c/s/sync")) {
-    if (obj.floating_icon) obj.floating_icon = null;
-    if (obj.advertisement_config && obj.advertisement_config.advertisement_str)
-      obj.advertisement_config = null;
-    if (obj.cloud_control_data_info && obj.cloud_control_data_info
-      .common_config && obj.cloud_control_data_info.common_config
-      .external_abtest_switch) obj.cloud_control_data_info.common_config
-      .external_abtest_switch = null;
-    if (obj.config && Array.isArray(obj.config.switch))
-      for (const s of obj.config.switch)
-        if (["platform_csj_init", "platform_ks_init", "platform_gdt_init",
-            "platform_baidu_bqt_init", "platform_jy_init", "platform_ubix_init",
-            "platform_hw_init", "ad_baichuan_open"
-          ].includes(s.name) && s.type !== "0") s.type = "0";
-    if (obj.screen_fill_data_result) {
-      if (obj.screen_fill_data_result.screen_fill_advertisement_bear_switch ===
-        "1") obj.screen_fill_data_result.screen_fill_advertisement_bear_switch =
-        "0";
-      if (obj.screen_fill_data_result
-        .screen_fill_advertisement_plj_cpc_switch === "1") obj
-        .screen_fill_data_result.screen_fill_advertisement_plj_cpc_switch = "0";
-      if (obj.screen_fill_data_result.screen_fill_advertisement_plj_switch ===
-        "1") obj.screen_fill_data_result.screen_fill_advertisement_plj_switch =
-        "0";
-    }
-    if (obj.ad_stlog_switch === "1") obj.ad_stlog_switch = "0";
-    if (obj.lcs_strategy && obj.lcs_strategy.conn_conf === "0") obj.lcs_strategy
-      .conn_conf = "1";
-    if (Array.isArray(obj.index_tab_info)) obj.index_tab_info = obj
-      .index_tab_info.filter(t => t.show_type !== "1" && t.activity_scene_id ==
-        null);
-    if (Array.isArray(obj.new_index_tab_info)) obj.new_index_tab_info = obj
-      .new_index_tab_info.filter(t => t.show_type !== "1");
-    for (const key of ["index_tab_info", "new_index_tab_info"])
-      if (Array.isArray(obj[key]))
-        for (const t of obj[key]) {
-          if (cur.hideTopMaterial && t.tab_code === "material") t.tab_name =
-          " ";
-          if (cur.hideTopLive && t.tab_code === "live") t.tab_name = " ";
-        }
-    $done({
-      body: JSON.stringify(obj)
-    });
-  } else if (url.includes("/c/u/user/profile")) {
-    if (obj.vip_banner && typeof obj.vip_banner === "object") {
-      const entry = "https://tieba.baidu.com/tbpure/settings";
-      obj.vip_banner.title = "贴吧 Lite";
-      obj.vip_banner.sub_title = "点击管理各开关";
-      obj.vip_banner.sub_title_list = ["点击管理各开关"];
-      obj.vip_banner.button_lable = "打开";
-      obj.vip_banner.url = entry;
-      obj.vip_banner.button_url = entry;
-    }
-    if (cur.hideProfilePromo) {
-      delete obj.duxiaoman_entry;
-      delete obj.duxiaoman;
-      delete obj.finance_tab;
-      delete obj.namoaixud_entry;
-      delete obj.recom_naws_list;
-      if (Array.isArray(obj.custom_grid)) obj.custom_grid = obj.custom_grid
-        .filter(g => g.type !== 58);
-    }
-    if (Array.isArray(obj.zone_info)) {
-      obj.zone_info = obj.zone_info.filter(z => !(cur.hideProfilePromo && (z
-          .type === "game" || z.type === "commerce" || z.type === "banner"
-          )) && !(cur.hideAux && z.type === "auxiliary_func") && !(cur
-          .hideCommonFunc && z.type === "common_func"));
-      if (cur.hideProfilePromo)
-        for (const z of obj.zone_info) {
-          if (z.common_func) {
-            for (const key of ["common_func_other", "common_func_other_new"]) {
-              if (Array.isArray(z.common_func[key])) z.common_func[key] = z
-                .common_func[key].filter(f => !["tiebei", "icon", "user_task",
-                  "user_task_new"
-                ].includes(f.type));
-            }
-          }
-        }
-    }
-    $done({
-      body: JSON.stringify(obj)
-    });
-  } else if (url.includes("/c/f/forum/forumGuide")) {
-    if (cur.hideBang) obj.hot_search = [];
-    $done({
-      body: JSON.stringify(obj)
-    });
-  } else if (url.includes("/c/f/forum/getForumAlbum")) {
-    if (cur.hideBang) obj.forum_album = [];
-    $done({
-      body: JSON.stringify(obj)
-    });
-  } else if (url.includes("/c/f/forum/gethistoryforum")) {
-    if (cur.hideQuickAccess && /(?:^|&)subapp_type=tieba(?:&|$)/.test($request
-        .body || "")) obj.history_forum = [];
-    $done({
-      body: JSON.stringify(obj)
-    });
-  } else if (url.includes("/mo/q/search/multsearch")) {
-    if ((cur.hideSearchHot || cur.hideGuessLike || cur.hideRelatedUser || cur
-        .hideSearchMiniApp) && obj.data && Array.isArray(obj.data.card_list))
-      obj.data.card_list = obj.data.card_list.filter(c => !(cur.hideSearchHot &&
-          c.cardInfo === "hot_topic") && !(cur.hideGuessLike && c.cardInfo ===
-          "guesslikecard") && !(cur.hideRelatedUser && c.cardInfo ===
-          "related_user") && !(cur.hideSearchMiniApp && c.cardInfo ===
-        "aiapps"));
-    if (cur.hideSearchMiniApp && obj.data && Array.isArray(obj.data.card_list))
-      for (const c of obj.data.card_list) {
-        const em = c.data && c.data.exactMatch;
-        if (em) {
-          delete em.aiapps_list;
-          delete em.shop_info;
-        }
-      }
-    $done({
-      body: JSON.stringify(obj)
-    });
-  } else if (url.includes("/mo/q/search/startPage")) {
-    if (cur.hideRank && obj.data) {
-      obj.data.rank_tab_conf = [];
-      obj.data.list = [];
-    }
-    $done({
-      body: JSON.stringify(obj)
-    });
-  } else if (url.includes("/c/f/sidebar/home")) {
-    if (cur.hideSidebarPromo) {
-      delete obj.game_center;
-      delete obj.task_list;
-      delete obj.vip_banner;
-      delete obj.aiapps;
-    }
-    if (obj.tools && typeof obj.tools === "object") {
-      const promoTitles = ["小卖部步行街", "度小满钱包", "语音频道", "装扮中心"];
-      const hiddenClasses = [];
-      if (cur.hideSidebarTools) hiddenClasses.push("社区工具");
-      if (cur.hideSidebarAssets) hiddenClasses.push("社区资产");
-      if (cur.hideSidebarLeisure) hiddenClasses.push("休闲娱乐");
-      const dropTool = t => hiddenClasses.includes(t.class_name) || (cur
-        .hideSidebarPromo && promoTitles.includes(t.title));
-      for (const key of ["all_tools_list", "yunying_tools_list"])
-        if (Array.isArray(obj.tools[key])) obj.tools[key] = obj.tools[key]
-          .filter(t => !dropTool(t));
-      if (Array.isArray(obj.tools.show_tools_list)) {
-        obj.tools.show_tools_list = obj.tools.show_tools_list.filter(g => !
-          hiddenClasses.includes(g.class_name));
-        for (const g of obj.tools.show_tools_list)
-          if (Array.isArray(g.tools_list)) g.tools_list = g.tools_list.filter(
-            t => !dropTool(t));
-        obj.tools.show_tools_list = obj.tools.show_tools_list.filter(g => !Array
-          .isArray(g.tools_list) || g.tools_list.length);
-      }
-    }
-    $done({
-      body: JSON.stringify(obj)
-    });
-  } else if (url.includes("/c/f/frs/frsBottom")) {
-    delete obj.card_activity;
-    delete obj.friend_forum;
-    if (obj.business_promot?.is_ad) delete obj.business_promot;
-    if (obj.activityhead?.is_ad) delete obj.activityhead;
-    if (Array.isArray(obj.area_data)) obj.area_data = obj.area_data.filter(a =>
-      a.area_type !== "activity-card" && a.area_type !== "core-card" && !(cur
-        .hideForumHead && (a.area_type === "chat-channel-card" || a
-          .area_type === "forum-bang-card")));
-    if (cur.hideForumHead && obj.frs_bottom) delete obj.frs_bottom.frs_chatroom;
-    $done({
-      body: JSON.stringify(obj)
-    });
-  } else if (url.includes("/c/f/search/discover")) {
-    if (cur.hideSearchWord && obj.data) obj.data.discover_list = [];
-    $done({
-      body: JSON.stringify(obj)
-    });
-  } else if (url.includes("/mo/q/search/getRankList")) {
-    if (cur.hideRank && obj.data) obj.data.list = [];
-    $done({
-      body: JSON.stringify(obj)
-    });
-  } else {
-    $done({});
-  }
 } else {
   $done({});
 }

```
</details>
- 原始 res/source/nekosayax/js/qx.settings.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,4 +1,5 @@
 const ITEMS = [
+  { k: "signAll", n: "每日自动签到" },
   { k: "hideVideoPost", n: "屏蔽推荐页视频帖" },
   { k: "hideTopMaterial", n: "隐藏首页顶栏有料" },
   { k: "hideTopLive", n: "隐藏首页顶栏直播" },
@@ -35,15 +36,7 @@
   $done({ status: "HTTP/1.1 " + status + " " + text, headers: { "Content-Type": type }, body });
 }
 
-if (url.includes("/c/f/forum/gethistoryforum") && (typeof $response === "undefined" || !$response.body)) {
-  if (/(?:^|&)subapp_type=tieba(?:&|$)/.test($request.body || "") && $request.sessionIndex != null) {
-    let ids = [];
-    try { ids = JSON.parse($prefs.valueForKey("TiebaHistorySearchIds") || "[]"); } catch (e) {}
-    ids.push($request.sessionIndex);
-    $prefs.setValueForKey(JSON.stringify(ids.slice(-20)), "TiebaHistorySearchIds");
-  }
-  $done({});
-} else if (url.includes("/tbpure/")) {
+if (url.includes("/tbpure/")) {
   if (url.includes("/tbpure/save")) {
     const inc = {};
     const q = url.split("?")[1] || "";
@@ -88,108 +81,6 @@
       '</script></body></html>';
     reply(200, "text/html; charset=utf-8", html);
   }
-} else if (typeof $response !== "undefined" && $response.body) {
-  let obj = null;
-  try { obj = JSON.parse($response.body); } catch (e) {}
-  if (!obj) { $done({}); }
-  else if (url.includes("/c/s/sync")) {
-    if (obj.floating_icon) obj.floating_icon = null;
-    if (obj.advertisement_config && obj.advertisement_config.advertisement_str) obj.advertisement_config = null;
-    if (obj.cloud_control_data_info && obj.cloud_control_data_info.common_config && obj.cloud_control_data_info.common_config.external_abtest_switch) obj.cloud_control_data_info.common_config.external_abtest_switch = null;
-    if (obj.config && Array.isArray(obj.config.switch)) for (const s of obj.config.switch) if (["platform_csj_init", "platform_ks_init", "platform_gdt_init", "platform_baidu_bqt_init", "platform_jy_init", "platform_ubix_init", "platform_hw_init", "ad_baichuan_open"].includes(s.name) && s.type !== "0") s.type = "0";
-    if (obj.screen_fill_data_result) {
-      if (obj.screen_fill_data_result.screen_fill_advertisement_bear_switch === "1") obj.screen_fill_data_result.screen_fill_advertisement_bear_switch = "0";
-      if (obj.screen_fill_data_result.screen_fill_advertisement_plj_cpc_switch === "1") obj.screen_fill_data_result.screen_fill_advertisement_plj_cpc_switch = "0";
-      if (obj.screen_fill_data_result.screen_fill_advertisement_plj_switch === "1") obj.screen_fill_data_result.screen_fill_advertisement_plj_switch = "0";
-    }
-    if (obj.ad_stlog_switch === "1") obj.ad_stlog_switch = "0";
-    if (obj.lcs_strategy && obj.lcs_strategy.conn_conf === "0") obj.lcs_strategy.conn_conf = "1";
-    if (Array.isArray(obj.index_tab_info)) obj.index_tab_info = obj.index_tab_info.filter(t => t.show_type !== "1" && t.activity_scene_id == null);
-    if (Array.isArray(obj.new_index_tab_info)) obj.new_index_tab_info = obj.new_index_tab_info.filter(t => t.show_type !== "1");
-    for (const key of ["index_tab_info", "new_index_tab_info"]) if (Array.isArray(obj[key])) for (const t of obj[key]) {
-      if (cur.hideTopMaterial && t.tab_code === "material") t.tab_name = " ";
-      if (cur.hideTopLive && t.tab_code === "live") t.tab_name = " ";
-    }
-    $done({ body: JSON.stringify(obj) });
-  } else if (url.includes("/c/u/user/profile")) {
-    if (obj.vip_banner && typeof obj.vip_banner === "object") {
-      const entry = "https://tieba.baidu.com/tbpure/settings";
-      obj.vip_banner.title = "贴吧 Lite";
-      obj.vip_banner.sub_title = "点击管理各开关";
-      obj.vip_banner.sub_title_list = ["点击管理各开关"];
-      obj.vip_banner.button_lable = "打开";
-      obj.vip_banner.url = entry;
-      obj.vip_banner.button_url = entry;
-    }
-    if (cur.hideProfilePromo) {
-      delete obj.duxiaoman_entry; delete obj.duxiaoman; delete obj.finance_tab; delete obj.namoaixud_entry; delete obj.recom_naws_list;
-      if (Array.isArray(obj.custom_grid)) obj.custom_grid = obj.custom_grid.filter(g => g.type !== 58);
-    }
-    if (Array.isArray(obj.zone_info)) {
-      obj.zone_info = obj.zone_info.filter(z => !(cur.hideProfilePromo && (z.type === "game" || z.type === "commerce" || z.type === "banner")) && !(cur.hideAux && z.type === "auxiliary_func") && !(cur.hideCommonFunc && z.type === "common_func"));
-      if (cur.hideProfilePromo) for (const z of obj.zone_info) {
-        if (z.common_func) {
-          for (const key of ["common_func_other", "common_func_other_new"]) {
-            if (Array.isArray(z.common_func[key])) z.common_func[key] = z.common_func[key].filter(f => !["tiebei", "icon", "user_task", "user_task_new"].includes(f.type));
-          }
-        }
-      }
-    }
-    $done({ body: JSON.stringify(obj) });
-  } else if (url.includes("/c/f/sidebar/home")) {
-    if (cur.hideSidebarPromo) { delete obj.game_center; delete obj.task_list; delete obj.vip_banner; delete obj.aiapps; }
-    if (obj.tools && typeof obj.tools === "object") {
-      const promoTitles = ["小卖部步行街", "度小满钱包", "语音频道", "装扮中心"];
-      const hiddenClasses = [];
-      if (cur.hideSidebarTools) hiddenClasses.push("社区工具");
-      if (cur.hideSidebarAssets) hiddenClasses.push("社区资产");
-      if (cur.hideSidebarLeisure) hiddenClasses.push("休闲娱乐");
-      const dropTool = t => hiddenClasses.includes(t.class_name) || (cur.hideSidebarPromo && promoTitles.includes(t.title));
-      for (const key of ["all_tools_list", "yunying_tools_list"]) if (Array.isArray(obj.tools[key])) obj.tools[key] = obj.tools[key].filter(t => !dropTool(t));
-      if (Array.isArray(obj.tools.show_tools_list)) {
-        obj.tools.show_tools_list = obj.tools.show_tools_list.filter(g => !hiddenClasses.includes(g.class_name));
-        for (const g of obj.tools.show_tools_list) if (Array.isArray(g.tools_list)) g.tools_list = g.tools_list.filter(t => !dropTool(t));
-        obj.tools.show_tools_list = obj.tools.show_tools_list.filter(g => !Array.isArray(g.tools_list) || g.tools_list.length);
-      }
-    }
-    $done({ body: JSON.stringify(obj) });
-  } else if (url.includes("/c/f/frs/frsBottom")) {
-    delete obj.card_activity;
-    delete obj.friend_forum;
-    if (obj.business_promot?.is_ad) delete obj.business_promot;
-    if (obj.activityhead?.is_ad) delete obj.activityhead;
-    if (Array.isArray(obj.area_data)) obj.area_data = obj.area_data.filter(a => a.area_type !== "activity-card" && a.area_type !== "core-card" && !(cur.hideForumHead && (a.area_type === "chat-channel-card" || a.area_type === "forum-bang-card")));
-    if (cur.hideForumHead) {
-      if (obj.frs_bottom) delete obj.frs_bottom.frs_chatroom;
-    }
-    $done({ body: JSON.stringify(obj) });
-  } else if (url.includes("/c/f/forum/forumGuide")) {
-    if (cur.hideBang) obj.hot_search = [];
-    $done({ body: JSON.stringify(obj) });
-  } else if (url.includes("/c/f/forum/getForumAlbum")) {
-    if (cur.hideBang) obj.forum_album = [];
-    $done({ body: JSON.stringify(obj) });
-  } else if (url.includes("/c/f/forum/gethistoryforum")) {
-    let historyIds = [];
-    try { historyIds = JSON.parse($prefs.valueForKey("TiebaHistorySearchIds") || "[]"); } catch (e) {}
-    if (cur.hideQuickAccess && $response.sessionIndex != null && historyIds.includes($response.sessionIndex)) obj.history_forum = [];
-    $done({ body: JSON.stringify(obj) });
-  } else if (url.includes("/mo/q/search/multsearch")) {
-    if ((cur.hideSearchHot || cur.hideGuessLike || cur.hideRelatedUser || cur.hideSearchMiniApp) && obj.data && Array.isArray(obj.data.card_list)) obj.data.card_list = obj.data.card_list.filter(c => !(cur.hideSearchHot && c.cardInfo === "hot_topic") && !(cur.hideGuessLike && c.cardInfo === "guesslikecard") && !(cur.hideRelatedUser && c.cardInfo === "related_user") && !(cur.hideSearchMiniApp && c.cardInfo === "aiapps"));
-    if (cur.hideSearchMiniApp && obj.data && Array.isArray(obj.data.card_list)) for (const c of obj.data.card_list) { const em = c.data && c.data.exactMatch; if (em) { delete em.aiapps_list; delete em.shop_info; } }
-    $done({ body: JSON.stringify(obj) });
-  } else if (url.includes("/mo/q/search/startPage")) {
-    if (cur.hideRank && obj.data) { obj.data.rank_tab_conf = []; obj.data.list = []; }
-    $done({ body: JSON.stringify(obj) });
-  } else if (url.includes("/c/f/search/discover")) {
-    if (cur.hideSearchWord && obj.data) obj.data.discover_list = [];
-    $done({ body: JSON.stringify(obj) });
-  } else if (url.includes("/mo/q/search/getRankList")) {
-    if (cur.hideRank && obj.data) obj.data.list = [];
-    $done({ body: JSON.stringify(obj) });
-  } else {
-    $done({});
-  }
 } else {
   $done({});
 }

```
</details>
- 处理 res/parsed/nekosayax/js/qx.settings.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,4 +1,8 @@
 const ITEMS = [{
+    k: "signAll",
+    n: "每日自动签到"
+  },
+  {
     k: "hideVideoPost",
     n: "屏蔽推荐页视频帖"
   },
@@ -115,20 +119,7 @@
   });
 }
 
-if (url.includes("/c/f/forum/gethistoryforum") && (typeof $response ===
-    "undefined" || !$response.body)) {
-  if (/(?:^|&)subapp_type=tieba(?:&|$)/.test($request.body || "") && $request
-    .sessionIndex != null) {
-    let ids = [];
-    try {
-      ids = JSON.parse($prefs.valueForKey("TiebaHistorySearchIds") || "[]");
-    } catch (e) {}
-    ids.push($request.sessionIndex);
-    $prefs.setValueForKey(JSON.stringify(ids.slice(-20)),
-      "TiebaHistorySearchIds");
-  }
-  $done({});
-} else if (url.includes("/tbpure/")) {
+if (url.includes("/tbpure/")) {
   if (url.includes("/tbpure/save")) {
     const inc = {};
     const q = url.split("?")[1] || "";
@@ -183,202 +174,6 @@
       '</script></body></html>';
     reply(200, "text/html; charset=utf-8", html);
   }
-} else if (typeof $response !== "undefined" && $response.body) {
-  let obj = null;
-  try {
-    obj = JSON.parse($response.body);
-  } catch (e) {}
-  if (!obj) {
-    $done({});
-  } else if (url.includes("/c/s/sync")) {
-    if (obj.floating_icon) obj.floating_icon = null;
-    if (obj.advertisement_config && obj.advertisement_config.advertisement_str)
-      obj.advertisement_config = null;
-    if (obj.cloud_control_data_info && obj.cloud_control_data_info
-      .common_config && obj.cloud_control_data_info.common_config
-      .external_abtest_switch) obj.cloud_control_data_info.common_config
-      .external_abtest_switch = null;
-    if (obj.config && Array.isArray(obj.config.switch))
-      for (const s of obj.config.switch)
-        if (["platform_csj_init", "platform_ks_init", "platform_gdt_init",
-            "platform_baidu_bqt_init", "platform_jy_init", "platform_ubix_init",
-            "platform_hw_init", "ad_baichuan_open"
-          ].includes(s.name) && s.type !== "0") s.type = "0";
-    if (obj.screen_fill_data_result) {
-      if (obj.screen_fill_data_result.screen_fill_advertisement_bear_switch ===
-        "1") obj.screen_fill_data_result.screen_fill_advertisement_bear_switch =
-        "0";
-      if (obj.screen_fill_data_result
-        .screen_fill_advertisement_plj_cpc_switch === "1") obj
-        .screen_fill_data_result.screen_fill_advertisement_plj_cpc_switch = "0";
-      if (obj.screen_fill_data_result.screen_fill_advertisement_plj_switch ===
-        "1") obj.screen_fill_data_result.screen_fill_advertisement_plj_switch =
-        "0";
-    }
-    if (obj.ad_stlog_switch === "1") obj.ad_stlog_switch = "0";
-    if (obj.lcs_strategy && obj.lcs_strategy.conn_conf === "0") obj.lcs_strategy
-      .conn_conf = "1";
-    if (Array.isArray(obj.index_tab_info)) obj.index_tab_info = obj
-      .index_tab_info.filter(t => t.show_type !== "1" && t.activity_scene_id ==
-        null);
-    if (Array.isArray(obj.new_index_tab_info)) obj.new_index_tab_info = obj
-      .new_index_tab_info.filter(t => t.show_type !== "1");
-    for (const key of ["index_tab_info", "new_index_tab_info"])
-      if (Array.isArray(obj[key]))
-        for (const t of obj[key]) {
-          if (cur.hideTopMaterial && t.tab_code === "material") t.tab_name =
-          " ";
-          if (cur.hideTopLive && t.tab_code === "live") t.tab_name = " ";
-        }
-    $done({
-      body: JSON.stringify(obj)
-    });
-  } else if (url.includes("/c/u/user/profile")) {
-    if (obj.vip_banner && typeof obj.vip_banner === "object") {
-      const entry = "https://tieba.baidu.com/tbpure/settings";
-      obj.vip_banner.title = "贴吧 Lite";
-      obj.vip_banner.sub_title = "点击管理各开关";
-      obj.vip_banner.sub_title_list = ["点击管理各开关"];
-      obj.vip_banner.button_lable = "打开";
-      obj.vip_banner.url = entry;
-      obj.vip_banner.button_url = entry;
-    }
-    if (cur.hideProfilePromo) {
-      delete obj.duxiaoman_entry;
-      delete obj.duxiaoman;
-      delete obj.finance_tab;
-      delete obj.namoaixud_entry;
-      delete obj.recom_naws_list;
-      if (Array.isArray(obj.custom_grid)) obj.custom_grid = obj.custom_grid
-        .filter(g => g.type !== 58);
-    }
-    if (Array.isArray(obj.zone_info)) {
-      obj.zone_info = obj.zone_info.filter(z => !(cur.hideProfilePromo && (z
-          .type === "game" || z.type === "commerce" || z.type === "banner"
-          )) && !(cur.hideAux && z.type === "auxiliary_func") && !(cur
-          .hideCommonFunc && z.type === "common_func"));
-      if (cur.hideProfilePromo)
-        for (const z of obj.zone_info) {
-          if (z.common_func) {
-            for (const key of ["common_func_other", "common_func_other_new"]) {
-              if (Array.isArray(z.common_func[key])) z.common_func[key] = z
-                .common_func[key].filter(f => !["tiebei", "icon", "user_task",
-                  "user_task_new"
-                ].includes(f.type));
-            }
-          }
-        }
-    }
-    $done({
-      body: JSON.stringify(obj)
-    });
-  } else if (url.includes("/c/f/sidebar/home")) {
-    if (cur.hideSidebarPromo) {
-      delete obj.game_center;
-      delete obj.task_list;
-      delete obj.vip_banner;
-      delete obj.aiapps;
-    }
-    if (obj.tools && typeof obj.tools === "object") {
-      const promoTitles = ["小卖部步行街", "度小满钱包", "语音频道", "装扮中心"];
-      const hiddenClasses = [];
-      if (cur.hideSidebarTools) hiddenClasses.push("社区工具");
-      if (cur.hideSidebarAssets) hiddenClasses.push("社区资产");
-      if (cur.hideSidebarLeisure) hiddenClasses.push("休闲娱乐");
-      const dropTool = t => hiddenClasses.includes(t.class_name) || (cur
-        .hideSidebarPromo && promoTitles.includes(t.title));
-      for (const key of ["all_tools_list", "yunying_tools_list"])
-        if (Array.isArray(obj.tools[key])) obj.tools[key] = obj.tools[key]
-          .filter(t => !dropTool(t));
-      if (Array.isArray(obj.tools.show_tools_list)) {
-        obj.tools.show_tools_list = obj.tools.show_tools_list.filter(g => !
-          hiddenClasses.includes(g.class_name));
-        for (const g of obj.tools.show_tools_list)
-          if (Array.isArray(g.tools_list)) g.tools_list = g.tools_list.filter(
-            t => !dropTool(t));
-        obj.tools.show_tools_list = obj.tools.show_tools_list.filter(g => !Array
-          .isArray(g.tools_list) || g.tools_list.length);
-      }
-    }
-    $done({
-      body: JSON.stringify(obj)
-    });
-  } else if (url.includes("/c/f/frs/frsBottom")) {
-    delete obj.card_activity;
-    delete obj.friend_forum;
-    if (obj.business_promot?.is_ad) delete obj.business_promot;
-    if (obj.activityhead?.is_ad) delete obj.activityhead;
-    if (Array.isArray(obj.area_data)) obj.area_data = obj.area_data.filter(a =>
-      a.area_type !== "activity-card" && a.area_type !== "core-card" && !(cur
-        .hideForumHead && (a.area_type === "chat-channel-card" || a
-          .area_type === "forum-bang-card")));
-    if (cur.hideForumHead) {
-      if (obj.frs_bottom) delete obj.frs_bottom.frs_chatroom;
-    }
-    $done({
-      body: JSON.stringify(obj)
-    });
-  } else if (url.includes("/c/f/forum/forumGuide")) {
-    if (cur.hideBang) obj.hot_search = [];
-    $done({
-      body: JSON.stringify(obj)
-    });
-  } else if (url.includes("/c/f/forum/getForumAlbum")) {
-    if (cur.hideBang) obj.forum_album = [];
-    $done({
-      body: JSON.stringify(obj)
-    });
-  } else if (url.includes("/c/f/forum/gethistoryforum")) {
-    let historyIds = [];
-    try {
-      historyIds = JSON.parse($prefs.valueForKey("TiebaHistorySearchIds") ||
-        "[]");
-    } catch (e) {}
-    if (cur.hideQuickAccess && $response.sessionIndex != null && historyIds
-      .includes($response.sessionIndex)) obj.history_forum = [];
-    $done({
-      body: JSON.stringify(obj)
-    });
-  } else if (url.includes("/mo/q/search/multsearch")) {
-    if ((cur.hideSearchHot || cur.hideGuessLike || cur.hideRelatedUser || cur
-        .hideSearchMiniApp) && obj.data && Array.isArray(obj.data.card_list))
-      obj.data.card_list = obj.data.card_list.filter(c => !(cur.hideSearchHot &&
-          c.cardInfo === "hot_topic") && !(cur.hideGuessLike && c.cardInfo ===
-          "guesslikecard") && !(cur.hideRelatedUser && c.cardInfo ===
-          "related_user") && !(cur.hideSearchMiniApp && c.cardInfo ===
-        "aiapps"));
-    if (cur.hideSearchMiniApp && obj.data && Array.isArray(obj.data.card_list))
-      for (const c of obj.data.card_list) {
-        const em = c.data && c.data.exactMatch;
-        if (em) {
-          delete em.aiapps_list;
-          delete em.shop_info;
-        }
-      }
-    $done({
-      body: JSON.stringify(obj)
-    });
-  } else if (url.includes("/mo/q/search/startPage")) {
-    if (cur.hideRank && obj.data) {
-      obj.data.rank_tab_conf = [];
-      obj.data.list = [];
-    }
-    $done({
-      body: JSON.stringify(obj)
-    });
-  } else if (url.includes("/c/f/search/discover")) {
-    if (cur.hideSearchWord && obj.data) obj.data.discover_list = [];
-    $done({
-      body: JSON.stringify(obj)
-    });
-  } else if (url.includes("/mo/q/search/getRankList")) {
-    if (cur.hideRank && obj.data) obj.data.list = [];
-    $done({
-      body: JSON.stringify(obj)
-    });
-  } else {
-    $done({});
-  }
 } else {
   $done({});
 }

```
</details>
- 原始 res/source/nekosayax/js/surge.settings.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,4 +1,5 @@
 const ITEMS = [
+  { k: "signAll", n: "每日自动签到" },
   { k: "hideVideoPost", n: "屏蔽推荐页视频帖" },
   { k: "hideTopMaterial", n: "隐藏首页顶栏有料" },
   { k: "hideTopLive", n: "隐藏首页顶栏直播" },
@@ -24,7 +25,7 @@
   { k: "hideSidebarLeisure", n: "隐藏侧栏休闲娱乐" }
 ];
 const SETTINGS_KEY = "TiebaConfig";
-const url = $request.url;
+const url = typeof $request !== "undefined" && $request ? $request.url : "";
 let args = {};
 try { args = JSON.parse($argument); } catch (e) {}
 let saved = {};
@@ -36,15 +37,7 @@
   $done({ response: { status, headers: { "Content-Type": type }, body } });
 }
 
-if (url.includes("/c/f/forum/gethistoryforum") && (typeof $response === "undefined" || !$response.body)) {
-  if (/(?:^|&)subapp_type=tieba(?:&|$)/.test($request.body || "") && $request.id) {
-    let ids = [];
-    try { ids = JSON.parse($persistentStore.read("TiebaHistorySearchIds") || "[]"); } catch (e) {}
-    ids.push($request.id);
-    $persistentStore.write(JSON.stringify(ids.slice(-20)), "TiebaHistorySearchIds");
-  }
-  $done({});
-} else if (url.includes("/tbpure/")) {
+if (url.includes("/tbpure/")) {
   if (url.includes("/tbpure/save")) {
     const inc = {};
     const q = url.split("?")[1] || "";
@@ -89,108 +82,4 @@
       '</script></body></html>';
     reply(200, "text/html; charset=utf-8", html);
   }
-} else if (typeof $response !== "undefined" && $response.body) {
-  let obj = null;
-  try { obj = JSON.parse($response.body); } catch (e) {}
-  if (!obj) { $done({}); }
-  else if (url.includes("/c/s/sync")) {
-    if (obj.floating_icon) obj.floating_icon = null;
-    if (obj.advertisement_config && obj.advertisement_config.advertisement_str) obj.advertisement_config = null;
-    if (obj.cloud_control_data_info && obj.cloud_control_data_info.common_config && obj.cloud_control_data_info.common_config.external_abtest_switch) obj.cloud_control_data_info.common_config.external_abtest_switch = null;
-    if (obj.config && Array.isArray(obj.config.switch)) for (const s of obj.config.switch) if (["platform_csj_init", "platform_ks_init", "platform_gdt_init", "platform_baidu_bqt_init", "platform_jy_init", "platform_ubix_init", "platform_hw_init", "ad_baichuan_open"].includes(s.name) && s.type !== "0") s.type = "0";
-    if (obj.screen_fill_data_result) {
-      if (obj.screen_fill_data_result.screen_fill_advertisement_bear_switch === "1") obj.screen_fill_data_result.screen_fill_advertisement_bear_switch = "0";
-      if (obj.screen_fill_data_result.screen_fill_advertisement_plj_cpc_switch === "1") obj.screen_fill_data_result.screen_fill_advertisement_plj_cpc_switch = "0";
-      if (obj.screen_fill_data_result.screen_fill_advertisement_plj_switch === "1") obj.screen_fill_data_result.screen_fill_advertisement_plj_switch = "0";
-    }
-    if (obj.ad_stlog_switch === "1") obj.ad_stlog_switch = "0";
-    if (obj.lcs_strategy && obj.lcs_strategy.conn_conf === "0") obj.lcs_strategy.conn_conf = "1";
-    if (Array.isArray(obj.index_tab_info)) obj.index_tab_info = obj.index_tab_info.filter(t => t.show_type !== "1" && t.activity_scene_id == null);
-    if (Array.isArray(obj.new_index_tab_info)) obj.new_index_tab_info = obj.new_index_tab_info.filter(t => t.show_type !== "1");
-    for (const key of ["index_tab_info", "new_index_tab_info"]) if (Array.isArray(obj[key])) for (const t of obj[key]) {
-      if (cur.hideTopMaterial && t.tab_code === "material") t.tab_name = " ";
-      if (cur.hideTopLive && t.tab_code === "live") t.tab_name = " ";
-    }
-    $done({ body: JSON.stringify(obj) });
-  } else if (url.includes("/c/u/user/profile")) {
-    if (obj.vip_banner && typeof obj.vip_banner === "object") {
-      const entry = "https://tieba.baidu.com/tbpure/settings";
-      obj.vip_banner.title = "贴吧 Lite";
-      obj.vip_banner.sub_title = "点击管理各开关";
-      obj.vip_banner.sub_title_list = ["点击管理各开关"];
-      obj.vip_banner.button_lable = "打开";
-      obj.vip_banner.url = entry;
-      obj.vip_banner.button_url = entry;
-    }
-    if (cur.hideProfilePromo) {
-      delete obj.duxiaoman_entry; delete obj.duxiaoman; delete obj.finance_tab; delete obj.namoaixud_entry; delete obj.recom_naws_list;
-      if (Array.isArray(obj.custom_grid)) obj.custom_grid = obj.custom_grid.filter(g => g.type !== 58);
-    }
-    if (Array.isArray(obj.zone_info)) {
-      obj.zone_info = obj.zone_info.filter(z => !(cur.hideProfilePromo && (z.type === "game" || z.type === "commerce" || z.type === "banner")) && !(cur.hideAux && z.type === "auxiliary_func") && !(cur.hideCommonFunc && z.type === "common_func"));
-      if (cur.hideProfilePromo) for (const z of obj.zone_info) {
-        if (z.common_func) {
-          for (const key of ["common_func_other", "common_func_other_new"]) {
-            if (Array.isArray(z.common_func[key])) z.common_func[key] = z.common_func[key].filter(f => !["tiebei", "icon", "user_task", "user_task_new"].includes(f.type));
-          }
-        }
-      }
-    }
-    $done({ body: JSON.stringify(obj) });
-  } else if (url.includes("/c/f/sidebar/home")) {
-    if (cur.hideSidebarPromo) { delete obj.game_center; delete obj.task_list; delete obj.vip_banner; delete obj.aiapps; }
-    if (obj.tools && typeof obj.tools === "object") {
-      const promoTitles = ["小卖部步行街", "度小满钱包", "语音频道", "装扮中心"];
-      const hiddenClasses = [];
-      if (cur.hideSidebarTools) hiddenClasses.push("社区工具");
-      if (cur.hideSidebarAssets) hiddenClasses.push("社区资产");
-      if (cur.hideSidebarLeisure) hiddenClasses.push("休闲娱乐");
-      const dropTool = t => hiddenClasses.includes(t.class_name) || (cur.hideSidebarPromo && promoTitles.includes(t.title));
-      for (const key of ["all_tools_list", "yunying_tools_list"]) if (Array.isArray(obj.tools[key])) obj.tools[key] = obj.tools[key].filter(t => !dropTool(t));
-      if (Array.isArray(obj.tools.show_tools_list)) {
-        obj.tools.show_tools_list = obj.tools.show_tools_list.filter(g => !hiddenClasses.includes(g.class_name));
-        for (const g of obj.tools.show_tools_list) if (Array.isArray(g.tools_list)) g.tools_list = g.tools_list.filter(t => !dropTool(t));
-        obj.tools.show_tools_list = obj.tools.show_tools_list.filter(g => !Array.isArray(g.tools_list) || g.tools_list.length);
-      }
-    }
-    $done({ body: JSON.stringify(obj) });
-  } else if (url.includes("/c/f/frs/frsBottom")) {
-    delete obj.card_activity;
-    delete obj.friend_forum;
-    if (obj.business_promot?.is_ad) delete obj.business_promot;
-    if (obj.activityhead?.is_ad) delete obj.activityhead;
-    if (Array.isArray(obj.area_data)) obj.area_data = obj.area_data.filter(a => a.area_type !== "activity-card" && a.area_type !== "core-card" && !(cur.hideForumHead && (a.area_type === "chat-channel-card" || a.area_type === "forum-bang-card")));
-    if (cur.hideForumHead) {
-      if (obj.frs_bottom) delete obj.frs_bottom.frs_chatroom;
-    }
-    $done({ body: JSON.stringify(obj) });
-  } else if (url.includes("/c/f/forum/forumGuide")) {
-    if (cur.hideBang) obj.hot_search = [];
-    $done({ body: JSON.stringify(obj) });
-  } else if (url.includes("/c/f/forum/getForumAlbum")) {
-    if (cur.hideBang) obj.forum_album = [];
-    $done({ body: JSON.stringify(obj) });
-  } else if (url.includes("/c/f/forum/gethistoryforum")) {
-    let historyIds = [];
-    try { historyIds = JSON.parse($persistentStore.read("TiebaHistorySearchIds") || "[]"); } catch (e) {}
-    if (cur.hideQuickAccess && $request.id && historyIds.includes($request.id)) obj.history_forum = [];
-    $done({ body: JSON.stringify(obj) });
-  } else if (url.includes("/mo/q/search/multsearch")) {
-    if ((cur.hideSearchHot || cur.hideGuessLike || cur.hideRelatedUser || cur.hideSearchMiniApp) && obj.data && Array.isArray(obj.data.card_list)) obj.data.card_list = obj.data.card_list.filter(c => !(cur.hideSearchHot && c.cardInfo === "hot_topic") && !(cur.hideGuessLike && c.cardInfo === "guesslikecard") && !(cur.hideRelatedUser && c.cardInfo === "related_user") && !(cur.hideSearchMiniApp && c.cardInfo === "aiapps"));
-    if (cur.hideSearchMiniApp && obj.data && Array.isArray(obj.data.card_list)) for (const c of obj.data.card_list) { const em = c.data && c.data.exactMatch; if (em) { delete em.aiapps_list; delete em.shop_info; } }
-    $done({ body: JSON.stringify(obj) });
-  } else if (url.includes("/mo/q/search/startPage")) {
-    if (cur.hideRank && obj.data) { obj.data.rank_tab_conf = []; obj.data.list = []; }
-    $done({ body: JSON.stringify(obj) });
-  } else if (url.includes("/c/f/search/discover")) {
-    if (cur.hideSearchWord && obj.data) obj.data.discover_list = [];
-    $done({ body: JSON.stringify(obj) });
-  } else if (url.includes("/mo/q/search/getRankList")) {
-    if (cur.hideRank && obj.data) obj.data.list = [];
-    $done({ body: JSON.stringify(obj) });
-  } else {
-    $done({});
-  }
-} else {
-  $done({});
-}
+} else $done({});

```
</details>
- 处理 res/parsed/nekosayax/js/surge.settings.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,4 +1,8 @@
 const ITEMS = [{
+    k: "signAll",
+    n: "每日自动签到"
+  },
+  {
     k: "hideVideoPost",
     n: "屏蔽推荐页视频帖"
   },
@@ -92,7 +96,7 @@
   }
 ];
 const SETTINGS_KEY = "TiebaConfig";
-const url = $request.url;
+const url = typeof $request !== "undefined" && $request ? $request.url : "";
 let args = {};
 try {
   args = JSON.parse($argument);
@@ -118,20 +122,7 @@
   });
 }
 
-if (url.includes("/c/f/forum/gethistoryforum") && (typeof $response ===
-    "undefined" || !$response.body)) {
-  if (/(?:^|&)subapp_type=tieba(?:&|$)/.test($request.body || "") && $request
-    .id) {
-    let ids = [];
-    try {
-      ids = JSON.parse($persistentStore.read("TiebaHistorySearchIds") || "[]");
-    } catch (e) {}
-    ids.push($request.id);
-    $persistentStore.write(JSON.stringify(ids.slice(-20)),
-      "TiebaHistorySearchIds");
-  }
-  $done({});
-} else if (url.includes("/tbpure/")) {
+if (url.includes("/tbpure/")) {
   if (url.includes("/tbpure/save")) {
     const inc = {};
     const q = url.split("?")[1] || "";
@@ -186,202 +177,4 @@
       '</script></body></html>';
     reply(200, "text/html; charset=utf-8", html);
   }
-} else if (typeof $response !== "undefined" && $response.body) {
-  let obj = null;
-  try {
-    obj = JSON.parse($response.body);
-  } catch (e) {}
-  if (!obj) {
-    $done({});
-  } else if (url.includes("/c/s/sync")) {
-    if (obj.floating_icon) obj.floating_icon = null;
-    if (obj.advertisement_config && obj.advertisement_config.advertisement_str)
-      obj.advertisement_config = null;
-    if (obj.cloud_control_data_info && obj.cloud_control_data_info
-      .common_config && obj.cloud_control_data_info.common_config
-      .external_abtest_switch) obj.cloud_control_data_info.common_config
-      .external_abtest_switch = null;
-    if (obj.config && Array.isArray(obj.config.switch))
-      for (const s of obj.config.switch)
-        if (["platform_csj_init", "platform_ks_init", "platform_gdt_init",
-            "platform_baidu_bqt_init", "platform_jy_init", "platform_ubix_init",
-            "platform_hw_init", "ad_baichuan_open"
-          ].includes(s.name) && s.type !== "0") s.type = "0";
-    if (obj.screen_fill_data_result) {
-      if (obj.screen_fill_data_result.screen_fill_advertisement_bear_switch ===
-        "1") obj.screen_fill_data_result.screen_fill_advertisement_bear_switch =
-        "0";
-      if (obj.screen_fill_data_result
-        .screen_fill_advertisement_plj_cpc_switch === "1") obj
-        .screen_fill_data_result.screen_fill_advertisement_plj_cpc_switch = "0";
-      if (obj.screen_fill_data_result.screen_fill_advertisement_plj_switch ===
-        "1") obj.screen_fill_data_result.screen_fill_advertisement_plj_switch =
-        "0";
-    }
-    if (obj.ad_stlog_switch === "1") obj.ad_stlog_switch = "0";
-    if (obj.lcs_strategy && obj.lcs_strategy.conn_conf === "0") obj.lcs_strategy
-      .conn_conf = "1";
-    if (Array.isArray(obj.index_tab_info)) obj.index_tab_info = obj
-      .index_tab_info.filter(t => t.show_type !== "1" && t.activity_scene_id ==
-        null);
-    if (Array.isArray(obj.new_index_tab_info)) obj.new_index_tab_info = obj
-      .new_index_tab_info.filter(t => t.show_type !== "1");
-    for (const key of ["index_tab_info", "new_index_tab_info"])
-      if (Array.isArray(obj[key]))
-        for (const t of obj[key]) {
-          if (cur.hideTopMaterial && t.tab_code === "material") t.tab_name =
-          " ";
-          if (cur.hideTopLive && t.tab_code === "live") t.tab_name = " ";
-        }
-    $done({
-      body: JSON.stringify(obj)
-    });
-  } else if (url.includes("/c/u/user/profile")) {
-    if (obj.vip_banner && typeof obj.vip_banner === "object") {
-      const entry = "https://tieba.baidu.com/tbpure/settings";
-      obj.vip_banner.title = "贴吧 Lite";
-      obj.vip_banner.sub_title = "点击管理各开关";
-      obj.vip_banner.sub_title_list = ["点击管理各开关"];
-      obj.vip_banner.button_lable = "打开";
-      obj.vip_banner.url = entry;
-      obj.vip_banner.button_url = entry;
-    }
-    if (cur.hideProfilePromo) {
-      delete obj.duxiaoman_entry;
-      delete obj.duxiaoman;
-      delete obj.finance_tab;
-      delete obj.namoaixud_entry;
-      delete obj.recom_naws_list;
-      if (Array.isArray(obj.custom_grid)) obj.custom_grid = obj.custom_grid
-        .filter(g => g.type !== 58);
-    }
-    if (Array.isArray(obj.zone_info)) {
-      obj.zone_info = obj.zone_info.filter(z => !(cur.hideProfilePromo && (z
-          .type === "game" || z.type === "commerce" || z.type === "banner"
-          )) && !(cur.hideAux && z.type === "auxiliary_func") && !(cur
-          .hideCommonFunc && z.type === "common_func"));
-      if (cur.hideProfilePromo)
-        for (const z of obj.zone_info) {
-          if (z.common_func) {
-            for (const key of ["common_func_other", "common_func_other_new"]) {
-              if (Array.isArray(z.common_func[key])) z.common_func[key] = z
-                .common_func[key].filter(f => !["tiebei", "icon", "user_task",
-                  "user_task_new"
-                ].includes(f.type));
-            }
-          }
-        }
-    }
-    $done({
-      body: JSON.stringify(obj)
-    });
-  } else if (url.includes("/c/f/sidebar/home")) {
-    if (cur.hideSidebarPromo) {
-      delete obj.game_center;
-      delete obj.task_list;
-      delete obj.vip_banner;
-      delete obj.aiapps;
-    }
-    if (obj.tools && typeof obj.tools === "object") {
-      const promoTitles = ["小卖部步行街", "度小满钱包", "语音频道", "装扮中心"];
-      const hiddenClasses = [];
-      if (cur.hideSidebarTools) hiddenClasses.push("社区工具");
-      if (cur.hideSidebarAssets) hiddenClasses.push("社区资产");
-      if (cur.hideSidebarLeisure) hiddenClasses.push("休闲娱乐");
-      const dropTool = t => hiddenClasses.includes(t.class_name) || (cur
-        .hideSidebarPromo && promoTitles.includes(t.title));
-      for (const key of ["all_tools_list", "yunying_tools_list"])
-        if (Array.isArray(obj.tools[key])) obj.tools[key] = obj.tools[key]
-          .filter(t => !dropTool(t));
-      if (Array.isArray(obj.tools.show_tools_list)) {
-        obj.tools.show_tools_list = obj.tools.show_tools_list.filter(g => !
-          hiddenClasses.includes(g.class_name));
-        for (const g of obj.tools.show_tools_list)
-          if (Array.isArray(g.tools_list)) g.tools_list = g.tools_list.filter(
-            t => !dropTool(t));
-        obj.tools.show_tools_list = obj.tools.show_tools_list.filter(g => !Array
-          .isArray(g.tools_list) || g.tools_list.length);
-      }
-    }
-    $done({
-      body: JSON.stringify(obj)
-    });
-  } else if (url.includes("/c/f/frs/frsBottom")) {
-    delete obj.card_activity;
-    delete obj.friend_forum;
-    if (obj.business_promot?.is_ad) delete obj.business_promot;
-    if (obj.activityhead?.is_ad) delete obj.activityhead;
-    if (Array.isArray(obj.area_data)) obj.area_data = obj.area_data.filter(a =>
-      a.area_type !== "activity-card" && a.area_type !== "core-card" && !(cur
-        .hideForumHead && (a.area_type === "chat-channel-card" || a
-          .area_type === "forum-bang-card")));
-    if (cur.hideForumHead) {
-      if (obj.frs_bottom) delete obj.frs_bottom.frs_chatroom;
-    }
-    $done({
-      body: JSON.stringify(obj)
-    });
-  } else if (url.includes("/c/f/forum/forumGuide")) {
-    if (cur.hideBang) obj.hot_search = [];
-    $done({
-      body: JSON.stringify(obj)
-    });
-  } else if (url.includes("/c/f/forum/getForumAlbum")) {
-    if (cur.hideBang) obj.forum_album = [];
-    $done({
-      body: JSON.stringify(obj)
-    });
-  } else if (url.includes("/c/f/forum/gethistoryforum")) {
-    let historyIds = [];
-    try {
-      historyIds = JSON.parse($persistentStore.read("TiebaHistorySearchIds") ||
-        "[]");
-    } catch (e) {}
-    if (cur.hideQuickAccess && $request.id && historyIds.includes($request.id))
-      obj.history_forum = [];
-    $done({
-      body: JSON.stringify(obj)
-    });
-  } else if (url.includes("/mo/q/search/multsearch")) {
-    if ((cur.hideSearchHot || cur.hideGuessLike || cur.hideRelatedUser || cur
-        .hideSearchMiniApp) && obj.data && Array.isArray(obj.data.card_list))
-      obj.data.card_list = obj.data.card_list.filter(c => !(cur.hideSearchHot &&
-          c.cardInfo === "hot_topic") && !(cur.hideGuessLike && c.cardInfo ===
-          "guesslikecard") && !(cur.hideRelatedUser && c.cardInfo ===
-          "related_user") && !(cur.hideSearchMiniApp && c.cardInfo ===
-        "aiapps"));
-    if (cur.hideSearchMiniApp && obj.data && Array.isArray(obj.data.card_list))
-      for (const c of obj.data.card_list) {
-        const em = c.data && c.data.exactMatch;
-        if (em) {
-          delete em.aiapps_list;
-          delete em.shop_info;
-        }
-      }
-    $done({
-      body: JSON.stringify(obj)
-    });
-  } else if (url.includes("/mo/q/search/startPage")) {
-    if (cur.hideRank && obj.data) {
-      obj.data.rank_tab_conf = [];
-      obj.data.list = [];
-    }
-    $done({
-      body: JSON.stringify(obj)
-    });
-  } else if (url.includes("/c/f/search/discover")) {
-    if (cur.hideSearchWord && obj.data) obj.data.discover_list = [];
-    $done({
-      body: JSON.stringify(obj)
-    });
-  } else if (url.includes("/mo/q/search/getRankList")) {
-    if (cur.hideRank && obj.data) obj.data.list = [];
-    $done({
-      body: JSON.stringify(obj)
-    });
-  } else {
-    $done({});
-  }
-} else {
-  $done({});
-}
+} else $done({});

```
</details>
