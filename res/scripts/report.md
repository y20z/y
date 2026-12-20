生成时间：2026-12-21 01:39:18（北京时间 UTC+8）

## 统计

目录 23 · 资源 933 · 插件 198 · 脚本 528 · 其他 207
新增 0 · 更新 5 · 删除 0 · 无变化 919
下载失败 9 · 写入失败 0 · 格式化失败 0 · 上游空文件 0

## 异常

### 下载失败

- res/source/fmz200/config/XWebAds.snippet · HTTP 404 · HTTP 404
- res/source/fmz200/config/weibo.snippet · HTTP 404 · HTTP 404
- res/source/ZenmoFeiShi/config/Yt-zh.snippet · HTTP 404 · HTTP 404
- res/source/ZenmoFeiShi/js/pingme.js · HTTP 404 · HTTP 404
- res/source/ZenmoFeiShi/js/qqmusic.js · HTTP 404 · HTTP 404
- res/source/ZenmoFeiShi/js/wetalk.js · HTTP 404 · HTTP 404
- res/source/ZenmoFeiShi/js/youtube.response.js · HTTP 404 · HTTP 404
- res/source/ZenmoFeiShi/js/yt-sub-clean.js · HTTP 404 · HTTP 404
- res/source/ZenmoFeiShi/js/yt-zh-sub.js · HTTP 404 · HTTP 404


## 更新

- 原始 res/source/nekosayax/config/Tieba.Lite.lpx · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -3,7 +3,7 @@
 #!author=nekosayax
 #!icon=https://raw.githubusercontent.com/nekosayax/TiebaLite/main/icon/tieba.png
 #!loon_version=3.5.1(983)
-#!date=2026-12-20
+#!date=2026-12-21
 #!tag=ツキユキサヤ
 #!homepage=https://github.com/nekosayax/TiebaLite
 

```
</details>
- 处理 res/parsed/nekosayax/config/Tieba.Lite.lpx · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -3,7 +3,7 @@
 #!author=nekosayax
 #!icon=https://raw.githubusercontent.com/nekosayax/TiebaLite/main/icon/tieba.png
 #!loon_version=3.5.1(983)
-#!date=2026-12-20
+#!date=2026-12-21
 #!tag=ツキユキサヤ
 #!homepage=https://github.com/nekosayax/TiebaLite
 

```
</details>
- 原始 res/source/nekosayax/js/egern.proto.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -51,11 +51,11 @@
     } else if (url.includes("ad/getFeedAd")) {
         const getFeedAdResIdlObj = GetFeedAdResIdl.fromBinary(binaryBody,{readUnknownField: true});
 
-        const appArr = [getFeedAdResIdlObj.data?.recom, getFeedAdResIdlObj.data?.frs, getFeedAdResIdlObj.data?.pbBanner,
-            getFeedAdResIdlObj.data?.pbComment]
-            .filter(arr => arr?.length > 0);
-        if(appArr.length){
-            appArr.forEach(arr => removeGoodsInfo(arr));
+        if(getFeedAdResIdlObj.data){
+            getFeedAdResIdlObj.data.recom = [];
+            getFeedAdResIdlObj.data.frs = [];
+            getFeedAdResIdlObj.data.pbBanner = [];
+            getFeedAdResIdlObj.data.pbComment = [];
             body = GetFeedAdResIdl.toBinary(getFeedAdResIdlObj);
         } else {
             body = binaryBody;

```
</details>
- 处理 res/parsed/nekosayax/js/egern.proto.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -3220,13 +3220,11 @@
       readUnknownField: true
     });
 
-    const appArr = [getFeedAdResIdlObj.data?.recom, getFeedAdResIdlObj.data
-        ?.frs, getFeedAdResIdlObj.data?.pbBanner,
-        getFeedAdResIdlObj.data?.pbComment
-      ]
-      .filter(arr => arr?.length > 0);
-    if (appArr.length) {
-      appArr.forEach(arr => removeGoodsInfo(arr));
+    if (getFeedAdResIdlObj.data) {
+      getFeedAdResIdlObj.data.recom = [];
+      getFeedAdResIdlObj.data.frs = [];
+      getFeedAdResIdlObj.data.pbBanner = [];
+      getFeedAdResIdlObj.data.pbComment = [];
       body = GetFeedAdResIdl.toBinary(getFeedAdResIdlObj);
     } else {
       body = binaryBody;

```
</details>
- 原始 res/source/nekosayax/js/loon.proto.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -54,11 +54,11 @@
     } else if (url.includes("ad/getFeedAd")) {
         const getFeedAdResIdlObj = GetFeedAdResIdl.fromBinary(binaryBody,{readUnknownField: true});
 
-        const appArr = [getFeedAdResIdlObj.data?.recom, getFeedAdResIdlObj.data?.frs, getFeedAdResIdlObj.data?.pbBanner,
-            getFeedAdResIdlObj.data?.pbComment]
-            .filter(arr => arr?.length > 0);
-        if(appArr.length){
-            appArr.forEach(arr => removeGoodsInfo(arr));
+        if(getFeedAdResIdlObj.data){
+            getFeedAdResIdlObj.data.recom = [];
+            getFeedAdResIdlObj.data.frs = [];
+            getFeedAdResIdlObj.data.pbBanner = [];
+            getFeedAdResIdlObj.data.pbComment = [];
             body = GetFeedAdResIdl.toBinary(getFeedAdResIdlObj);
         } else {
             body = binaryBody;

```
</details>
- 处理 res/parsed/nekosayax/js/loon.proto.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -3226,13 +3226,11 @@
       readUnknownField: true
     });
 
-    const appArr = [getFeedAdResIdlObj.data?.recom, getFeedAdResIdlObj.data
-        ?.frs, getFeedAdResIdlObj.data?.pbBanner,
-        getFeedAdResIdlObj.data?.pbComment
-      ]
-      .filter(arr => arr?.length > 0);
-    if (appArr.length) {
-      appArr.forEach(arr => removeGoodsInfo(arr));
+    if (getFeedAdResIdlObj.data) {
+      getFeedAdResIdlObj.data.recom = [];
+      getFeedAdResIdlObj.data.frs = [];
+      getFeedAdResIdlObj.data.pbBanner = [];
+      getFeedAdResIdlObj.data.pbComment = [];
       body = GetFeedAdResIdl.toBinary(getFeedAdResIdlObj);
     } else {
       body = binaryBody;

```
</details>
- 原始 res/source/nekosayax/js/qx.proto.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -50,11 +50,11 @@
     } else if (url.includes("ad/getFeedAd")) {
         const getFeedAdResIdlObj = GetFeedAdResIdl.fromBinary(binaryBody,{readUnknownField: true});
 
-        const appArr = [getFeedAdResIdlObj.data?.recom, getFeedAdResIdlObj.data?.frs, getFeedAdResIdlObj.data?.pbBanner,
-            getFeedAdResIdlObj.data?.pbComment]
-            .filter(arr => arr?.length > 0);
-        if(appArr.length){
-            appArr.forEach(arr => removeGoodsInfo(arr));
+        if(getFeedAdResIdlObj.data){
+            getFeedAdResIdlObj.data.recom = [];
+            getFeedAdResIdlObj.data.frs = [];
+            getFeedAdResIdlObj.data.pbBanner = [];
+            getFeedAdResIdlObj.data.pbComment = [];
             body = GetFeedAdResIdl.toBinary(getFeedAdResIdlObj);
         } else {
             body = binaryBody;

```
</details>
- 处理 res/parsed/nekosayax/js/qx.proto.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -3224,13 +3224,11 @@
       readUnknownField: true
     });
 
-    const appArr = [getFeedAdResIdlObj.data?.recom, getFeedAdResIdlObj.data
-        ?.frs, getFeedAdResIdlObj.data?.pbBanner,
-        getFeedAdResIdlObj.data?.pbComment
-      ]
-      .filter(arr => arr?.length > 0);
-    if (appArr.length) {
-      appArr.forEach(arr => removeGoodsInfo(arr));
+    if (getFeedAdResIdlObj.data) {
+      getFeedAdResIdlObj.data.recom = [];
+      getFeedAdResIdlObj.data.frs = [];
+      getFeedAdResIdlObj.data.pbBanner = [];
+      getFeedAdResIdlObj.data.pbComment = [];
       body = GetFeedAdResIdl.toBinary(getFeedAdResIdlObj);
     } else {
       body = binaryBody;

```
</details>
- 原始 res/source/nekosayax/js/surge.proto.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -51,11 +51,11 @@
     } else if (url.includes("ad/getFeedAd")) {
         const getFeedAdResIdlObj = GetFeedAdResIdl.fromBinary(binaryBody,{readUnknownField: true});
 
-        const appArr = [getFeedAdResIdlObj.data?.recom, getFeedAdResIdlObj.data?.frs, getFeedAdResIdlObj.data?.pbBanner,
-            getFeedAdResIdlObj.data?.pbComment]
-            .filter(arr => arr?.length > 0);
-        if(appArr.length){
-            appArr.forEach(arr => removeGoodsInfo(arr));
+        if(getFeedAdResIdlObj.data){
+            getFeedAdResIdlObj.data.recom = [];
+            getFeedAdResIdlObj.data.frs = [];
+            getFeedAdResIdlObj.data.pbBanner = [];
+            getFeedAdResIdlObj.data.pbComment = [];
             body = GetFeedAdResIdl.toBinary(getFeedAdResIdlObj);
         } else {
             body = binaryBody;

```
</details>
- 处理 res/parsed/nekosayax/js/surge.proto.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -3221,13 +3221,11 @@
       readUnknownField: true
     });
 
-    const appArr = [getFeedAdResIdlObj.data?.recom, getFeedAdResIdlObj.data
-        ?.frs, getFeedAdResIdlObj.data?.pbBanner,
-        getFeedAdResIdlObj.data?.pbComment
-      ]
-      .filter(arr => arr?.length > 0);
-    if (appArr.length) {
-      appArr.forEach(arr => removeGoodsInfo(arr));
+    if (getFeedAdResIdlObj.data) {
+      getFeedAdResIdlObj.data.recom = [];
+      getFeedAdResIdlObj.data.frs = [];
+      getFeedAdResIdlObj.data.pbBanner = [];
+      getFeedAdResIdlObj.data.pbComment = [];
       body = GetFeedAdResIdl.toBinary(getFeedAdResIdlObj);
     } else {
       body = binaryBody;

```
</details>
