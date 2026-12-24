生成时间：2026-12-24 14:56:25（北京时间 UTC+8）

## 统计

目录 24 · 资源 963 · 插件 202 · 脚本 542 · 其他 219
新增 0 · 更新 5 · 删除 0 · 无变化 958
下载失败 0 · 写入失败 0 · 格式化失败 0 · 上游空文件 0

## 异常

无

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
-#!date=2026-12-23
+#!date=2026-12-24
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
-#!date=2026-12-23
+#!date=2026-12-24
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
@@ -113,6 +113,10 @@
                     if(post.novelRecomCard){
                         post.novelRecomCard = null;
                     }
+                    const unknownFields = post[Symbol.for('protobuf-ts/unknown')];
+                    if(unknownFields?.length){
+                        post[Symbol.for('protobuf-ts/unknown')] = unknownFields.filter(f => f.no !== 55);
+                    }
                 }
             }
             body = PbPageResIdl.toBinary(pbPageResIdlObj);

```
</details>
- 处理 res/parsed/nekosayax/js/egern.proto.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -3298,6 +3298,11 @@
           if (post.novelRecomCard) {
             post.novelRecomCard = null;
           }
+          const unknownFields = post[Symbol.for('protobuf-ts/unknown')];
+          if (unknownFields?.length) {
+            post[Symbol.for('protobuf-ts/unknown')] = unknownFields.filter(
+              f => f.no !== 55);
+          }
         }
       }
       body = PbPageResIdl.toBinary(pbPageResIdlObj);

```
</details>
- 原始 res/source/nekosayax/js/loon.proto.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -116,6 +116,10 @@
                     if(post.novelRecomCard){
                         post.novelRecomCard = null;
                     }
+                    const unknownFields = post[Symbol.for('protobuf-ts/unknown')];
+                    if(unknownFields?.length){
+                        post[Symbol.for('protobuf-ts/unknown')] = unknownFields.filter(f => f.no !== 55);
+                    }
                 }
             }
             body = PbPageResIdl.toBinary(pbPageResIdlObj);

```
</details>
- 处理 res/parsed/nekosayax/js/loon.proto.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -3299,6 +3299,11 @@
           if (post.novelRecomCard) {
             post.novelRecomCard = null;
           }
+          const unknownFields = post[Symbol.for('protobuf-ts/unknown')];
+          if (unknownFields?.length) {
+            post[Symbol.for('protobuf-ts/unknown')] = unknownFields.filter(f =>
+              f.no !== 55);
+          }
         }
       }
       body = PbPageResIdl.toBinary(pbPageResIdlObj);

```
</details>
- 原始 res/source/nekosayax/js/qx.proto.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -112,6 +112,10 @@
                     if(post.novelRecomCard){
                         post.novelRecomCard = null;
                     }
+                    const unknownFields = post[Symbol.for('protobuf-ts/unknown')];
+                    if(unknownFields?.length){
+                        post[Symbol.for('protobuf-ts/unknown')] = unknownFields.filter(f => f.no !== 55);
+                    }
                 }
             }
             body = PbPageResIdl.toBinary(pbPageResIdlObj);

```
</details>
- 处理 res/parsed/nekosayax/js/qx.proto.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -3297,6 +3297,11 @@
           if (post.novelRecomCard) {
             post.novelRecomCard = null;
           }
+          const unknownFields = post[Symbol.for('protobuf-ts/unknown')];
+          if (unknownFields?.length) {
+            post[Symbol.for('protobuf-ts/unknown')] = unknownFields.filter(f =>
+              f.no !== 55);
+          }
         }
       }
       body = PbPageResIdl.toBinary(pbPageResIdlObj);

```
</details>
- 原始 res/source/nekosayax/js/surge.proto.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -113,6 +113,10 @@
                     if(post.novelRecomCard){
                         post.novelRecomCard = null;
                     }
+                    const unknownFields = post[Symbol.for('protobuf-ts/unknown')];
+                    if(unknownFields?.length){
+                        post[Symbol.for('protobuf-ts/unknown')] = unknownFields.filter(f => f.no !== 55);
+                    }
                 }
             }
             body = PbPageResIdl.toBinary(pbPageResIdlObj);

```
</details>
- 处理 res/parsed/nekosayax/js/surge.proto.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -3302,6 +3302,11 @@
           if (post.novelRecomCard) {
             post.novelRecomCard = null;
           }
+          const unknownFields = post[Symbol.for('protobuf-ts/unknown')];
+          if (unknownFields?.length) {
+            post[Symbol.for('protobuf-ts/unknown')] = unknownFields.filter(f =>
+              f.no !== 55);
+          }
         }
       }
       body = PbPageResIdl.toBinary(pbPageResIdlObj);

```
</details>
