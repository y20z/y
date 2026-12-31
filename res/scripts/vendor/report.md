生成时间：2026-12-31 08:34:22（北京时间 UTC+8）

## 统计

目录 22 · 资源 370 · 插件 86 · 脚本 188 · 其他 96
新增 5 · 更新 9 · 删除 1 · 无变化 355
下载失败 0 · 写入失败 0 · 格式化失败 0 · 上游空文件 0

## 异常

无

## 更新

- 原始 res/source/Hey-sayiwanna/config/JDPure.plugin · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,10 +1,10 @@
 #!name = Hey京东！
-#!desc = v23：支持京东 16.2.0、京东外卖 16.1.83。优化：插件参数全部去掉，开关统一放进 App。自定义：京东「我的 → 设置 → 去广告设置」。
+#!desc = v30：支持京东 16.2.0、京东外卖 16.1.83。优化：「我的」页去掉顶上的空白条和往上滑冒出的搜索框；收藏、关注页去掉悬浮广告和「种草」分栏。自定义：京东「我的 → 设置 → 去广告设置」。
 #!author = Hey-sayiwanna
 #!homepage = https://github.com/Hey-sayiwanna/Surge-Modules
 #!system = iOS,iPadOS
 #!loon_version = 3.2.1(734)
-#!date = 2026-12-29
+#!date = 2026-12-31
 #!tag = 去广告
 
 [Rule]
@@ -72,15 +72,16 @@
 
 [Script]
 # 一、京东「我的 → 设置 → 去广告设置」本地开关页面（保存、恢复默认都走这一条；保存的开关值在网址里，不用读请求体）
-http-request ^https?:\/\/pro\.m\.jd\.com\/jdpure\/ script-path=https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v24.js, requires-body=false, timeout=10, tag=京东去广告设置页
+http-request ^https?:\/\/pro\.m\.jd\.com\/jdpure\/ script-path=https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v31.js, requires-body=false, timeout=10, tag=京东去广告设置页
 
 # 二、广告弹窗、引导气泡、底栏轮播角标、直播红包雨气泡与搜索框推广词：请求阶段本地 0ms 直接返回（内容与 Surge 版 Map Local 完全一致）
-http-request ^https?:\/\/(?:(?:beta-)?api\.m\.jd\.com|api-ai\.jd\.com)\/client\.action\?(?:.*&)?functionId=(?:queryPagePopWindow|babelGetGuideTips|getWidgetV\d+|stationPullService|pendant|videoRedPacket|hourOrder_entrance_bubble|discoverCorner\w*|bottomNavigationCorner\w*|cornerCarousel|getBubbleInfo|searchBoxWord|cfc_traces|obtainBffGrowingInfo)(?:&|$) script-path=https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v24.js, requires-body=false, timeout=8, tag=京东弹窗与角标本地秒空
-http-request ^https?:\/\/color\.jddj\.com\/client\.action\?(?:.*&)?functionId=search_recommendRanking(?:&|$) script-path=https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v24.js, requires-body=false, timeout=8, tag=京东秒送搜索热榜秒空
+http-request ^https?:\/\/(?:(?:beta-)?api\.m\.jd\.com|api-ai\.jd\.com)\/client\.action\?(?:.*&)?functionId=(?:queryPagePopWindow|babelGetGuideTips|getWidgetV\d+|stationPullService|pendant|videoRedPacket|hourOrder_entrance_bubble|discoverCorner\w*|bottomNavigationCorner\w*|cornerCarousel|getBubbleInfo|searchBoxWord|cfc_traces|obtainBffGrowingInfo|personInfoAsync)(?:&|$) script-path=https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v31.js, requires-body=false, timeout=8, tag=京东弹窗与角标本地秒空
+http-request ^https?:\/\/color\.jddj\.com\/client\.action\?(?:.*&)?functionId=search_recommendRanking(?:&|$) script-path=https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v31.js, requires-body=false, timeout=8, tag=京东秒送搜索热榜秒空
 
 # 三、京东与京东外卖核心接口及 H5 活动页净化
-http-response ^https?:\/\/(?:(?:beta-)?api\.m\.jd\.com|api-ai\.jd\.com|color\.jddj\.com)\/(?:client\.action|api)?\?(?:[^#]*&)?functionId=(?:basicConfig|start|welcomeHome|personinfoBusiness|myOrderInfo|deliverLayer|orderTrackBusiness|getTabHomeInfo|queryFloorDataForColor|hours_home|hours_feeds_\d+|hours_feeds_page|wmHome|dp\w*|dianping\w*|uniformRecommend\w*|payFinish\w*|getPayFinish\w*|queryMessages\w*|accountButtonV714|msgConfig|cart|qryAppBabelFloors|queryUpgradeMultiTab|myjdSetBusiness|jdDiscoveryFloorWithList|videoHb_newCustomerHbLayer|hotSearchTerms|wareBusiness|queryWechatDomainActivity_jsf|queryListAsyncInfo)(?:&|$) script-path=https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v24.js, requires-body=true, timeout=10, tag=京东核心页面净化
-http-response ^https?:\/\/(?:pro|h5static)\.m\.jd\.com\/mall\/active\/(?:3qiRpDyYgnnYFbuzuTatBgbKdtFr|3ejBfFZtaQMQ4RYpBxHekmm9vyrs)\/ script-path=https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v24.js, requires-body=true, timeout=10, tag=京东活动页净化
+http-response ^https?:\/\/(?:(?:beta-)?api\.m\.jd\.com|api-ai\.jd\.com|color\.jddj\.com)\/(?:client\.action|api)?\?(?:[^#]*&)?functionId=(?:basicConfig|start|welcomeHome|personinfoBusiness|focusFieldHome|myOrderInfo|deliverLayer|orderTrackBusiness|getTabHomeInfo|queryFloorDataForColor|hours_home|hours_feeds_\d+|hours_feeds_page|wmHome|dp\w*|dianping\w*|uniformRecommend\w*|payFinish\w*|getPayFinish\w*|queryMessages\w*|accountButtonV714|msgConfig|cart|qryAppBabelFloors|queryUpgradeMultiTab|myjdSetBusiness|jdDiscoveryFloorWithList|videoHb_newCustomerHbLayer|hotSearchTerms|wareBusiness|queryWechatDomainActivity_jsf|queryListAsyncInfo)(?:&|$) script-path=https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v31.js, requires-body=true, timeout=10, tag=京东核心页面净化
+http-response ^https?:\/\/(?:pro|h5static)\.m\.jd\.com\/mall\/active\/(?:3qiRpDyYgnnYFbuzuTatBgbKdtFr|3ejBfFZtaQMQ4RYpBxHekmm9vyrs|3DNQ5L4CdX3wSLa8ZdzjNM11eapj|2WUEUPEgJ6bMgeW6CatRVTViJ9xU)\/ script-path=https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v31.js, requires-body=true, timeout=10, tag=京东活动页净化
+http-response ^https?:\/\/storage\.jd\.com\/mpaas2-public\/[^?#]+\.zip\?hey=1$ script-path=https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v31.js, requires-body=true, binary-body-mode=true, timeout=10, tag=京东资产卡片备用模板
 
 [Host]
 *.jddebug.com = 0.0.0.0

```
</details>
- 处理 res/parsed/Hey-sayiwanna/config/JDPure.plugin · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,10 +1,10 @@
 #!name = Hey京东！
-#!desc = v23：支持京东 16.2.0、京东外卖 16.1.83。优化：插件参数全部去掉，开关统一放进 App。自定义：京东「我的 → 设置 → 去广告设置」。
+#!desc = v30：支持京东 16.2.0、京东外卖 16.1.83。优化：「我的」页去掉顶上的空白条和往上滑冒出的搜索框；收藏、关注页去掉悬浮广告和「种草」分栏。自定义：京东「我的 → 设置 → 去广告设置」。
 #!author = Hey-sayiwanna
 #!homepage = https://github.com/Hey-sayiwanna/Surge-Modules
 #!system = iOS,iPadOS
 #!loon_version = 3.2.1(734)
-#!date = 2026-12-29
+#!date = 2026-12-31
 #!tag = 去广告
 
 [Rule]
@@ -72,15 +72,16 @@
 
 [Script]
 # 一、京东「我的 → 设置 → 去广告设置」本地开关页面（保存、恢复默认都走这一条；保存的开关值在网址里，不用读请求体）
-http-request ^https?:\/\/pro\.m\.jd\.com\/jdpure\/ script-path=https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v24.js, requires-body=false, timeout=10, tag=京东去广告设置页
+http-request ^https?:\/\/pro\.m\.jd\.com\/jdpure\/ script-path=https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v31.js, requires-body=false, timeout=10, tag=京东去广告设置页
 
 # 二、广告弹窗、引导气泡、底栏轮播角标、直播红包雨气泡与搜索框推广词：请求阶段本地 0ms 直接返回（内容与 Surge 版 Map Local 完全一致）
-http-request ^https?:\/\/(?:(?:beta-)?api\.m\.jd\.com|api-ai\.jd\.com)\/client\.action\?(?:.*&)?functionId=(?:queryPagePopWindow|babelGetGuideTips|getWidgetV\d+|stationPullService|pendant|videoRedPacket|hourOrder_entrance_bubble|discoverCorner\w*|bottomNavigationCorner\w*|cornerCarousel|getBubbleInfo|searchBoxWord|cfc_traces|obtainBffGrowingInfo)(?:&|$) script-path=https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v24.js, requires-body=false, timeout=8, tag=京东弹窗与角标本地秒空
-http-request ^https?:\/\/color\.jddj\.com\/client\.action\?(?:.*&)?functionId=search_recommendRanking(?:&|$) script-path=https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v24.js, requires-body=false, timeout=8, tag=京东秒送搜索热榜秒空
+http-request ^https?:\/\/(?:(?:beta-)?api\.m\.jd\.com|api-ai\.jd\.com)\/client\.action\?(?:.*&)?functionId=(?:queryPagePopWindow|babelGetGuideTips|getWidgetV\d+|stationPullService|pendant|videoRedPacket|hourOrder_entrance_bubble|discoverCorner\w*|bottomNavigationCorner\w*|cornerCarousel|getBubbleInfo|searchBoxWord|cfc_traces|obtainBffGrowingInfo|personInfoAsync)(?:&|$) script-path=https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v31.js, requires-body=false, timeout=8, tag=京东弹窗与角标本地秒空
+http-request ^https?:\/\/color\.jddj\.com\/client\.action\?(?:.*&)?functionId=search_recommendRanking(?:&|$) script-path=https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v31.js, requires-body=false, timeout=8, tag=京东秒送搜索热榜秒空
 
 # 三、京东与京东外卖核心接口及 H5 活动页净化
-http-response ^https?:\/\/(?:(?:beta-)?api\.m\.jd\.com|api-ai\.jd\.com|color\.jddj\.com)\/(?:client\.action|api)?\?(?:[^#]*&)?functionId=(?:basicConfig|start|welcomeHome|personinfoBusiness|myOrderInfo|deliverLayer|orderTrackBusiness|getTabHomeInfo|queryFloorDataForColor|hours_home|hours_feeds_\d+|hours_feeds_page|wmHome|dp\w*|dianping\w*|uniformRecommend\w*|payFinish\w*|getPayFinish\w*|queryMessages\w*|accountButtonV714|msgConfig|cart|qryAppBabelFloors|queryUpgradeMultiTab|myjdSetBusiness|jdDiscoveryFloorWithList|videoHb_newCustomerHbLayer|hotSearchTerms|wareBusiness|queryWechatDomainActivity_jsf|queryListAsyncInfo)(?:&|$) script-path=https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v24.js, requires-body=true, timeout=10, tag=京东核心页面净化
-http-response ^https?:\/\/(?:pro|h5static)\.m\.jd\.com\/mall\/active\/(?:3qiRpDyYgnnYFbuzuTatBgbKdtFr|3ejBfFZtaQMQ4RYpBxHekmm9vyrs)\/ script-path=https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v24.js, requires-body=true, timeout=10, tag=京东活动页净化
+http-response ^https?:\/\/(?:(?:beta-)?api\.m\.jd\.com|api-ai\.jd\.com|color\.jddj\.com)\/(?:client\.action|api)?\?(?:[^#]*&)?functionId=(?:basicConfig|start|welcomeHome|personinfoBusiness|focusFieldHome|myOrderInfo|deliverLayer|orderTrackBusiness|getTabHomeInfo|queryFloorDataForColor|hours_home|hours_feeds_\d+|hours_feeds_page|wmHome|dp\w*|dianping\w*|uniformRecommend\w*|payFinish\w*|getPayFinish\w*|queryMessages\w*|accountButtonV714|msgConfig|cart|qryAppBabelFloors|queryUpgradeMultiTab|myjdSetBusiness|jdDiscoveryFloorWithList|videoHb_newCustomerHbLayer|hotSearchTerms|wareBusiness|queryWechatDomainActivity_jsf|queryListAsyncInfo)(?:&|$) script-path=https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v31.js, requires-body=true, timeout=10, tag=京东核心页面净化
+http-response ^https?:\/\/(?:pro|h5static)\.m\.jd\.com\/mall\/active\/(?:3qiRpDyYgnnYFbuzuTatBgbKdtFr|3ejBfFZtaQMQ4RYpBxHekmm9vyrs|3DNQ5L4CdX3wSLa8ZdzjNM11eapj|2WUEUPEgJ6bMgeW6CatRVTViJ9xU)\/ script-path=https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v31.js, requires-body=true, timeout=10, tag=京东活动页净化
+http-response ^https?:\/\/storage\.jd\.com\/mpaas2-public\/[^?#]+\.zip\?hey=1$ script-path=https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v31.js, requires-body=true, binary-body-mode=true, timeout=10, tag=京东资产卡片备用模板
 
 [Host]
 *.jddebug.com = 0.0.0.0

```
</details>
- 原始 res/source/Hey-sayiwanna/config/JDPure.qx.conf · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,18 +1,18 @@
 #!name=Hey京东！
-#!desc=v23：支持京东 16.2.0、京东外卖 16.1.83。优化：和 Surge、Loon 统一版本，功能不变。自定义：京东「我的 → 设置 → 去广告设置」。
+#!desc=v30：支持京东 16.2.0、京东外卖 16.1.83。优化：「我的」页去掉顶上的空白条和往上滑冒出的搜索框；收藏、关注页去掉悬浮广告和「种草」分栏。自定义：京东「我的 → 设置 → 去广告设置」。
 #!author=Hey-sayiwanna
 #!homepage=https://github.com/Hey-sayiwanna/Surge-Modules
-#!date=2026-12-29
+#!date=2026-12-31
 
 hostname = api.m.jd.com, beta-api.m.jd.com, api-ai.jd.com, color.jddj.com, pro.m.jd.com, h5static.m.jd.com, storage.jd.com, storage.360buyimg.com, mars.jd.com, sh.jd.com, ccc-x.jd.com, uranus.jd.com, saturn.jd.com, perf.m.jd.com, perf-lite.m.jd.com, ex.m.jd.com, cactus.jd.com, h5speed.m.jd.com, cltm.jd.com, anti-sdk-report.m.jd.com, dsap.jd.com, mllog.jd.com, policy.jd.com, sgm-w.jd.com, talos-transfer.jd.com, dns.jd.com, httpdns.jdcloud.com, jddebug.com, *.jddebug.com, jzt.jd.com, *.jzt.jd.com, img-x.jd.com, *.img-x.jd.com, c-nfa.jd.com, *.c-nfa.jd.com, cm.jd.com, *.cm.jd.com, ad.3.cn, *.ad.3.cn, bdsp.x.jd.com, *.bdsp.x.jd.com, bdsp-x.jd.com, *.bdsp-x.jd.com, dsp-x.jd.com, *.dsp-x.jd.com, jd.c-ptsp.com.cn, *.jd.c-ptsp.com.cn, janapi.jd.com, *.janapi.jd.com
 
 # 一、去广告设置页（本地网页，不连京东服务器；保存要读请求内容，所以单独用 analyze 版）
-^https?:\/\/pro\.m\.jd\.com\/jdpure\/save url script-analyze-echo-response https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v24.js
-^https?:\/\/pro\.m\.jd\.com\/jdpure\/(?!save) url script-echo-response https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v24.js
+^https?:\/\/pro\.m\.jd\.com\/jdpure\/save url script-analyze-echo-response https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v31.js
+^https?:\/\/pro\.m\.jd\.com\/jdpure\/(?!save) url script-echo-response https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v31.js
 
 # 二、弹窗、引导气泡、底栏角标、直播红包雨气泡、搜索框推广词：本地应答（内容和 Surge 版 Map Local 一样，由脚本给出）
-^https?:\/\/(?:(?:beta-)?api\.m\.jd\.com|api-ai\.jd\.com)\/client\.action\?(?:.*&)?functionId=(?:queryPagePopWindow|babelGetGuideTips|getWidgetV\d+|stationPullService|pendant|videoRedPacket|hourOrder_entrance_bubble|discoverCorner\w*|bottomNavigationCorner\w*|cornerCarousel|getBubbleInfo|searchBoxWord|cfc_traces|obtainBffGrowingInfo)(?:&|$) url script-echo-response https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v24.js
-^https?:\/\/color\.jddj\.com\/client\.action\?(?:.*&)?functionId=search_recommendRanking(?:&|$) url script-echo-response https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v24.js
+^https?:\/\/(?:(?:beta-)?api\.m\.jd\.com|api-ai\.jd\.com)\/client\.action\?(?:.*&)?functionId=(?:queryPagePopWindow|babelGetGuideTips|getWidgetV\d+|stationPullService|pendant|videoRedPacket|hourOrder_entrance_bubble|discoverCorner\w*|bottomNavigationCorner\w*|cornerCarousel|getBubbleInfo|searchBoxWord|cfc_traces|obtainBffGrowingInfo|personInfoAsync)(?:&|$) url script-echo-response https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v31.js
+^https?:\/\/color\.jddj\.com\/client\.action\?(?:.*&)?functionId=search_recommendRanking(?:&|$) url script-echo-response https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v31.js
 
 # 三、刷视频「看视频赚现金」活动页、底栏「最高减15」角标、购物车砸金蛋挂件、消息页靠左用的透明图
 ^https?:\/\/pro\.m\.jd\.com\/mall\/active\/3LdUeBmbQLYm1FK7rnv7E2tLuNLS\/ url reject-200
@@ -30,8 +30,9 @@
 ^https?:\/\/(?:mars\.jd\.com\/log\/|uranus\.jd\.com\/log\/|saturn\.jd\.com\/log\/|perf(?:-lite)?\.m\.jd\.com\/app_monitor\/|ex\.m\.jd\.com\/exception_monitor\/|cactus\.jd\.com\/behavior_report|h5speed\.m\.jd\.com\/(?:v\d+|event)\/|cltm\.jd\.com\/event\/|anti-sdk-report\.m\.jd\.com\/|dsap\.jd\.com\/api\/v\d+\/websdk\/report|mllog\.jd\.com\/|policy\.jd\.com\/m\/log\/|sgm-w\.jd\.com\/h5|talos-transfer\.jd\.com\/upload) url reject-dict
 
 # 五、页面数据去广告与精简（和 Surge 版同一个脚本）
-^https?:\/\/(?:(?:beta-)?api\.m\.jd\.com|api-ai\.jd\.com|color\.jddj\.com)\/(?:client\.action|api)?\?(?:[^#]*&)?functionId=(?:basicConfig|start|welcomeHome|personinfoBusiness|myOrderInfo|deliverLayer|orderTrackBusiness|getTabHomeInfo|queryFloorDataForColor|hours_home|hours_feeds_\d+|hours_feeds_page|wmHome|dp\w*|dianping\w*|uniformRecommend\w*|payFinish\w*|getPayFinish\w*|queryMessages\w*|accountButtonV714|msgConfig|cart|qryAppBabelFloors|queryUpgradeMultiTab|myjdSetBusiness|jdDiscoveryFloorWithList|videoHb_newCustomerHbLayer|hotSearchTerms|wareBusiness|queryWechatDomainActivity_jsf|queryListAsyncInfo)(?:&|$) url script-response-body https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v24.js
-^https?:\/\/(?:pro|h5static)\.m\.jd\.com\/mall\/active\/(?:3qiRpDyYgnnYFbuzuTatBgbKdtFr|3ejBfFZtaQMQ4RYpBxHekmm9vyrs)\/ url script-response-body https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v24.js
+^https?:\/\/(?:(?:beta-)?api\.m\.jd\.com|api-ai\.jd\.com|color\.jddj\.com)\/(?:client\.action|api)?\?(?:[^#]*&)?functionId=(?:basicConfig|start|welcomeHome|personinfoBusiness|focusFieldHome|myOrderInfo|deliverLayer|orderTrackBusiness|getTabHomeInfo|queryFloorDataForColor|hours_home|hours_feeds_\d+|hours_feeds_page|wmHome|dp\w*|dianping\w*|uniformRecommend\w*|payFinish\w*|getPayFinish\w*|queryMessages\w*|accountButtonV714|msgConfig|cart|qryAppBabelFloors|queryUpgradeMultiTab|myjdSetBusiness|jdDiscoveryFloorWithList|videoHb_newCustomerHbLayer|hotSearchTerms|wareBusiness|queryWechatDomainActivity_jsf|queryListAsyncInfo)(?:&|$) url script-response-body https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v31.js
+^https?:\/\/(?:pro|h5static)\.m\.jd\.com\/mall\/active\/(?:3qiRpDyYgnnYFbuzuTatBgbKdtFr|3ejBfFZtaQMQ4RYpBxHekmm9vyrs|3DNQ5L4CdX3wSLa8ZdzjNM11eapj|2WUEUPEgJ6bMgeW6CatRVTViJ9xU)\/ url script-response-body https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v31.js
+^https?:\/\/storage\.jd\.com\/mpaas2-public\/[^?#]+\.zip\?hey=1$ url script-response-body https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v31.js
 
 # 六、去掉加密协商头和字典压缩请求头（j-e-c / j-e-h / available-dictionary），服务器才会回明文、普通压缩，脚本才处理得了
 # 放在最后：QX 里同一个地址如果只认第一条重写，也要保证上面的去广告脚本先生效

```
</details>
- 处理 res/parsed/Hey-sayiwanna/config/JDPure.qx.conf · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,18 +1,18 @@
 #!name=Hey京东！
-#!desc=v23：支持京东 16.2.0、京东外卖 16.1.83。优化：和 Surge、Loon 统一版本，功能不变。自定义：京东「我的 → 设置 → 去广告设置」。
+#!desc=v30：支持京东 16.2.0、京东外卖 16.1.83。优化：「我的」页去掉顶上的空白条和往上滑冒出的搜索框；收藏、关注页去掉悬浮广告和「种草」分栏。自定义：京东「我的 → 设置 → 去广告设置」。
 #!author=Hey-sayiwanna
 #!homepage=https://github.com/Hey-sayiwanna/Surge-Modules
-#!date=2026-12-29
+#!date=2026-12-31
 
 hostname = api.m.jd.com, beta-api.m.jd.com, api-ai.jd.com, color.jddj.com, pro.m.jd.com, h5static.m.jd.com, storage.jd.com, storage.360buyimg.com, mars.jd.com, sh.jd.com, ccc-x.jd.com, uranus.jd.com, saturn.jd.com, perf.m.jd.com, perf-lite.m.jd.com, ex.m.jd.com, cactus.jd.com, h5speed.m.jd.com, cltm.jd.com, anti-sdk-report.m.jd.com, dsap.jd.com, mllog.jd.com, policy.jd.com, sgm-w.jd.com, talos-transfer.jd.com, dns.jd.com, httpdns.jdcloud.com, jddebug.com, *.jddebug.com, jzt.jd.com, *.jzt.jd.com, img-x.jd.com, *.img-x.jd.com, c-nfa.jd.com, *.c-nfa.jd.com, cm.jd.com, *.cm.jd.com, ad.3.cn, *.ad.3.cn, bdsp.x.jd.com, *.bdsp.x.jd.com, bdsp-x.jd.com, *.bdsp-x.jd.com, dsp-x.jd.com, *.dsp-x.jd.com, jd.c-ptsp.com.cn, *.jd.c-ptsp.com.cn, janapi.jd.com, *.janapi.jd.com
 
 # 一、去广告设置页（本地网页，不连京东服务器；保存要读请求内容，所以单独用 analyze 版）
-^https?:\/\/pro\.m\.jd\.com\/jdpure\/save url script-analyze-echo-response https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v24.js
-^https?:\/\/pro\.m\.jd\.com\/jdpure\/(?!save) url script-echo-response https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v24.js
+^https?:\/\/pro\.m\.jd\.com\/jdpure\/save url script-analyze-echo-response https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v31.js
+^https?:\/\/pro\.m\.jd\.com\/jdpure\/(?!save) url script-echo-response https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v31.js
 
 # 二、弹窗、引导气泡、底栏角标、直播红包雨气泡、搜索框推广词：本地应答（内容和 Surge 版 Map Local 一样，由脚本给出）
-^https?:\/\/(?:(?:beta-)?api\.m\.jd\.com|api-ai\.jd\.com)\/client\.action\?(?:.*&)?functionId=(?:queryPagePopWindow|babelGetGuideTips|getWidgetV\d+|stationPullService|pendant|videoRedPacket|hourOrder_entrance_bubble|discoverCorner\w*|bottomNavigationCorner\w*|cornerCarousel|getBubbleInfo|searchBoxWord|cfc_traces|obtainBffGrowingInfo)(?:&|$) url script-echo-response https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v24.js
-^https?:\/\/color\.jddj\.com\/client\.action\?(?:.*&)?functionId=search_recommendRanking(?:&|$) url script-echo-response https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v24.js
+^https?:\/\/(?:(?:beta-)?api\.m\.jd\.com|api-ai\.jd\.com)\/client\.action\?(?:.*&)?functionId=(?:queryPagePopWindow|babelGetGuideTips|getWidgetV\d+|stationPullService|pendant|videoRedPacket|hourOrder_entrance_bubble|discoverCorner\w*|bottomNavigationCorner\w*|cornerCarousel|getBubbleInfo|searchBoxWord|cfc_traces|obtainBffGrowingInfo|personInfoAsync)(?:&|$) url script-echo-response https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v31.js
+^https?:\/\/color\.jddj\.com\/client\.action\?(?:.*&)?functionId=search_recommendRanking(?:&|$) url script-echo-response https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v31.js
 
 # 三、刷视频「看视频赚现金」活动页、底栏「最高减15」角标、购物车砸金蛋挂件、消息页靠左用的透明图
 ^https?:\/\/pro\.m\.jd\.com\/mall\/active\/3LdUeBmbQLYm1FK7rnv7E2tLuNLS\/ url reject-200
@@ -30,8 +30,9 @@
 ^https?:\/\/(?:mars\.jd\.com\/log\/|uranus\.jd\.com\/log\/|saturn\.jd\.com\/log\/|perf(?:-lite)?\.m\.jd\.com\/app_monitor\/|ex\.m\.jd\.com\/exception_monitor\/|cactus\.jd\.com\/behavior_report|h5speed\.m\.jd\.com\/(?:v\d+|event)\/|cltm\.jd\.com\/event\/|anti-sdk-report\.m\.jd\.com\/|dsap\.jd\.com\/api\/v\d+\/websdk\/report|mllog\.jd\.com\/|policy\.jd\.com\/m\/log\/|sgm-w\.jd\.com\/h5|talos-transfer\.jd\.com\/upload) url reject-dict
 
 # 五、页面数据去广告与精简（和 Surge 版同一个脚本）
-^https?:\/\/(?:(?:beta-)?api\.m\.jd\.com|api-ai\.jd\.com|color\.jddj\.com)\/(?:client\.action|api)?\?(?:[^#]*&)?functionId=(?:basicConfig|start|welcomeHome|personinfoBusiness|myOrderInfo|deliverLayer|orderTrackBusiness|getTabHomeInfo|queryFloorDataForColor|hours_home|hours_feeds_\d+|hours_feeds_page|wmHome|dp\w*|dianping\w*|uniformRecommend\w*|payFinish\w*|getPayFinish\w*|queryMessages\w*|accountButtonV714|msgConfig|cart|qryAppBabelFloors|queryUpgradeMultiTab|myjdSetBusiness|jdDiscoveryFloorWithList|videoHb_newCustomerHbLayer|hotSearchTerms|wareBusiness|queryWechatDomainActivity_jsf|queryListAsyncInfo)(?:&|$) url script-response-body https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v24.js
-^https?:\/\/(?:pro|h5static)\.m\.jd\.com\/mall\/active\/(?:3qiRpDyYgnnYFbuzuTatBgbKdtFr|3ejBfFZtaQMQ4RYpBxHekmm9vyrs)\/ url script-response-body https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v24.js
+^https?:\/\/(?:(?:beta-)?api\.m\.jd\.com|api-ai\.jd\.com|color\.jddj\.com)\/(?:client\.action|api)?\?(?:[^#]*&)?functionId=(?:basicConfig|start|welcomeHome|personinfoBusiness|focusFieldHome|myOrderInfo|deliverLayer|orderTrackBusiness|getTabHomeInfo|queryFloorDataForColor|hours_home|hours_feeds_\d+|hours_feeds_page|wmHome|dp\w*|dianping\w*|uniformRecommend\w*|payFinish\w*|getPayFinish\w*|queryMessages\w*|accountButtonV714|msgConfig|cart|qryAppBabelFloors|queryUpgradeMultiTab|myjdSetBusiness|jdDiscoveryFloorWithList|videoHb_newCustomerHbLayer|hotSearchTerms|wareBusiness|queryWechatDomainActivity_jsf|queryListAsyncInfo)(?:&|$) url script-response-body https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v31.js
+^https?:\/\/(?:pro|h5static)\.m\.jd\.com\/mall\/active\/(?:3qiRpDyYgnnYFbuzuTatBgbKdtFr|3ejBfFZtaQMQ4RYpBxHekmm9vyrs|3DNQ5L4CdX3wSLa8ZdzjNM11eapj|2WUEUPEgJ6bMgeW6CatRVTViJ9xU)\/ url script-response-body https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v31.js
+^https?:\/\/storage\.jd\.com\/mpaas2-public\/[^?#]+\.zip\?hey=1$ url script-response-body https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v31.js
 
 # 六、去掉加密协商头和字典压缩请求头（j-e-c / j-e-h / available-dictionary），服务器才会回明文、普通压缩，脚本才处理得了
 # 放在最后：QX 里同一个地址如果只认第一条重写，也要保证上面的去广告脚本先生效

```
</details>
- 原始 res/source/Hey-sayiwanna/config/JDPure.sgmodule · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,9 +1,9 @@
 #!name=Hey京东！
-#!desc=v23：支持京东 16.2.0、京东外卖 16.1.83。优化：启动时不再干等一个不存在的地址；编辑参数全部去掉，开关统一放进 App。自定义：京东「我的 → 设置 → 去广告设置」。
+#!desc=v30：支持京东 16.2.0、京东外卖 16.1.83。优化：「我的」页去掉顶上的空白条和往上滑冒出的搜索框；收藏、关注页去掉悬浮广告和「种草」分栏。自定义：京东「我的 → 设置 → 去广告设置」。
 #!author=Hey-sayiwanna
 #!category=Surge去广告
-#!date=2026-12-29
-#!version=23
+#!date=2026-12-31
+#!version=30
 
 [Rule]
 # v9：api-ai.jd.com 不再拦（搜索要用，且它从不退回普通 HTTPS）。仅在已纳入 MITM 的核心 API 网关上阻断 443 私有非 TLS 长连接（Surge 未解密的普通子域在日常关抓包时协议均为 TCP，严禁扩大到整个 jd.com，否则会误杀 h5.m / item.m / u.jd / waapdg 等 155+ 正常网页与加购风控子域）
@@ -83,6 +83,9 @@
 # v20：订单页顶部「送您 500 元个人补贴金 · 去领取」横幅（订单列表的增长营销位）本地回空
 ^https?:\/\/(?:(?:beta-)?api\.m\.jd\.com|api-ai\.jd\.com)\/client\.action\?(?:.*&)?functionId=obtainBffGrowingInfo(?:&|$) data-type=text data="{\"code\":0,\"data\":{\"floorList\":[]},\"success\":true,\"message\":\"success\"}" status-code=200 header="Content-Type:application/json"
 
+# v27：「我的」页资产栏顶上「新到 X 元券」横条和优惠券上的动画，由异步接口 personInfoAsync 推下来；没东西可推时京东自己回的就是这个
+^https?:\/\/(?:(?:beta-)?api\.m\.jd\.com|api-ai\.jd\.com)\/client\.action\?(?:.*&)?functionId=personInfoAsync(?:&|$) data-type=text data="{\"code\":0,\"data\":{},\"message\":\"success\"}" status-code=200 header="Content-Type:application/json"
+
 # 消息页图标靠左用的 1×1 透明图（这个地址京东上不存在，只在本地返回）
 ^https?:\/\/storage\.360buyimg\.com\/jdpure\/blank\.png data-type=base64 data="iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNgYGBgAAAABQABeqhXUAAAAABJRU5ErkJggg==" status-code=200 header="Content-Type:image/png"
 
@@ -96,11 +99,13 @@
 
 [Script]
 # v11：只认 URL 里带 functionId 的目标接口（京东主接口、api-ai、秒送的 color.jddj.com 都算），startup / strategy 这类不带 functionId 的请求不再进脚本
-JDPure-Core = type=http-response,pattern=^https?:\/\/(?:(?:beta-)?api\.m\.jd\.com|api-ai\.jd\.com|color\.jddj\.com)\/(?:client\.action|api)?\?(?:[^#]*&)?functionId=(?:basicConfig|start|welcomeHome|personinfoBusiness|myOrderInfo|deliverLayer|orderTrackBusiness|getTabHomeInfo|queryFloorDataForColor|hours_home|hours_feeds_\d+|hours_feeds_page|wmHome|dp\w*|dianping\w*|uniformRecommend\w*|payFinish\w*|getPayFinish\w*|queryMessages\w*|accountButtonV714|msgConfig|cart|qryAppBabelFloors|queryUpgradeMultiTab|myjdSetBusiness|jdDiscoveryFloorWithList|videoHb_newCustomerHbLayer|hotSearchTerms|wareBusiness|queryWechatDomainActivity_jsf|queryListAsyncInfo)(?:&|$),requires-body=1,max-size=2097152,timeout=8,engine=jsc,script-path=https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v24.js,script-update-interval=86400
+JDPure-Core = type=http-response,pattern=^https?:\/\/(?:(?:beta-)?api\.m\.jd\.com|api-ai\.jd\.com|color\.jddj\.com)\/(?:client\.action|api)?\?(?:[^#]*&)?functionId=(?:basicConfig|start|welcomeHome|personinfoBusiness|focusFieldHome|myOrderInfo|deliverLayer|orderTrackBusiness|getTabHomeInfo|queryFloorDataForColor|hours_home|hours_feeds_\d+|hours_feeds_page|wmHome|dp\w*|dianping\w*|uniformRecommend\w*|payFinish\w*|getPayFinish\w*|queryMessages\w*|accountButtonV714|msgConfig|cart|qryAppBabelFloors|queryUpgradeMultiTab|myjdSetBusiness|jdDiscoveryFloorWithList|videoHb_newCustomerHbLayer|hotSearchTerms|wareBusiness|queryWechatDomainActivity_jsf|queryListAsyncInfo)(?:&|$),requires-body=1,max-size=2097152,timeout=8,engine=jsc,script-path=https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v31.js,script-update-interval=86400
 # v10：京东「设置 → 去广告设置」打开的本地开关页面（不连京东服务器，脚本直接返回网页；保存写进 Surge 本地存储）
-JDPure-Settings = type=http-request,pattern=^https?:\/\/pro\.m\.jd\.com\/jdpure\/,requires-body=1,max-size=65536,timeout=10,engine=webview,script-path=https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v24.js,script-update-interval=86400
-# v12：H5 活动页——秒送「购物」页藏顶部两排图标；新品页只留商品流
-JDPure-H5 = type=http-response,pattern=^https?:\/\/(?:pro|h5static)\.m\.jd\.com\/mall\/active\/(?:3qiRpDyYgnnYFbuzuTatBgbKdtFr|3ejBfFZtaQMQ4RYpBxHekmm9vyrs)\/,requires-body=1,max-size=2097152,timeout=8,engine=jsc,script-path=https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v24.js,script-update-interval=86400
+JDPure-Settings = type=http-request,pattern=^https?:\/\/pro\.m\.jd\.com\/jdpure\/,requires-body=1,max-size=65536,timeout=10,engine=webview,script-path=https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v31.js,script-update-interval=86400
+# v12：H5 活动页——秒送「购物」页藏顶部两排图标；新品页只留商品流；v30：收藏页、关注页藏悬浮窗
+JDPure-H5 = type=http-response,pattern=^https?:\/\/(?:pro|h5static)\.m\.jd\.com\/mall\/active\/(?:3qiRpDyYgnnYFbuzuTatBgbKdtFr|3ejBfFZtaQMQ4RYpBxHekmm9vyrs|3DNQ5L4CdX3wSLa8ZdzjNM11eapj|2WUEUPEgJ6bMgeW6CatRVTViJ9xU)\/,requires-body=1,max-size=2097152,timeout=8,engine=jsc,script-path=https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v31.js,script-update-interval=86400
+# v30：「我的」页资产卡片的备用模板包，手机下载时把顶上那条收掉（只认脚本自己加了 ?hey=1 的地址，平时用不到）
+JDPure-Card = type=http-response,pattern=^https?:\/\/storage\.jd\.com\/mpaas2-public\/[^?#]+\.zip\?hey=1$,requires-body=1,binary-body-mode=1,max-size=524288,timeout=8,engine=webview,script-path=https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v31.js,script-update-interval=86400
 
 [Host]
 # v14：京东随机子域名的调试探测（xxxx.jddebug.com），日志里常见 DNS 超时；直接给 0.0.0.0，App 立刻失败，不用等

```
</details>
- 处理 res/parsed/Hey-sayiwanna/config/JDPure.sgmodule · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,9 +1,9 @@
 #!name=Hey京东！
-#!desc=v23：支持京东 16.2.0、京东外卖 16.1.83。优化：启动时不再干等一个不存在的地址；编辑参数全部去掉，开关统一放进 App。自定义：京东「我的 → 设置 → 去广告设置」。
+#!desc=v30：支持京东 16.2.0、京东外卖 16.1.83。优化：「我的」页去掉顶上的空白条和往上滑冒出的搜索框；收藏、关注页去掉悬浮广告和「种草」分栏。自定义：京东「我的 → 设置 → 去广告设置」。
 #!author=Hey-sayiwanna
 #!category=Surge去广告
-#!date=2026-12-29
-#!version=23
+#!date=2026-12-31
+#!version=30
 
 [Rule]
 # v9：api-ai.jd.com 不再拦（搜索要用，且它从不退回普通 HTTPS）。仅在已纳入 MITM 的核心 API 网关上阻断 443 私有非 TLS 长连接（Surge 未解密的普通子域在日常关抓包时协议均为 TCP，严禁扩大到整个 jd.com，否则会误杀 h5.m / item.m / u.jd / waapdg 等 155+ 正常网页与加购风控子域）
@@ -83,6 +83,9 @@
 # v20：订单页顶部「送您 500 元个人补贴金 · 去领取」横幅（订单列表的增长营销位）本地回空
 ^https?:\/\/(?:(?:beta-)?api\.m\.jd\.com|api-ai\.jd\.com)\/client\.action\?(?:.*&)?functionId=obtainBffGrowingInfo(?:&|$) data-type=text data="{\"code\":0,\"data\":{\"floorList\":[]},\"success\":true,\"message\":\"success\"}" status-code=200 header="Content-Type:application/json"
 
+# v27：「我的」页资产栏顶上「新到 X 元券」横条和优惠券上的动画，由异步接口 personInfoAsync 推下来；没东西可推时京东自己回的就是这个
+^https?:\/\/(?:(?:beta-)?api\.m\.jd\.com|api-ai\.jd\.com)\/client\.action\?(?:.*&)?functionId=personInfoAsync(?:&|$) data-type=text data="{\"code\":0,\"data\":{},\"message\":\"success\"}" status-code=200 header="Content-Type:application/json"
+
 # 消息页图标靠左用的 1×1 透明图（这个地址京东上不存在，只在本地返回）
 ^https?:\/\/storage\.360buyimg\.com\/jdpure\/blank\.png data-type=base64 data="iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNgYGBgAAAABQABeqhXUAAAAABJRU5ErkJggg==" status-code=200 header="Content-Type:image/png"
 
@@ -96,11 +99,13 @@
 
 [Script]
 # v11：只认 URL 里带 functionId 的目标接口（京东主接口、api-ai、秒送的 color.jddj.com 都算），startup / strategy 这类不带 functionId 的请求不再进脚本
-JDPure-Core = type=http-response,pattern=^https?:\/\/(?:(?:beta-)?api\.m\.jd\.com|api-ai\.jd\.com|color\.jddj\.com)\/(?:client\.action|api)?\?(?:[^#]*&)?functionId=(?:basicConfig|start|welcomeHome|personinfoBusiness|myOrderInfo|deliverLayer|orderTrackBusiness|getTabHomeInfo|queryFloorDataForColor|hours_home|hours_feeds_\d+|hours_feeds_page|wmHome|dp\w*|dianping\w*|uniformRecommend\w*|payFinish\w*|getPayFinish\w*|queryMessages\w*|accountButtonV714|msgConfig|cart|qryAppBabelFloors|queryUpgradeMultiTab|myjdSetBusiness|jdDiscoveryFloorWithList|videoHb_newCustomerHbLayer|hotSearchTerms|wareBusiness|queryWechatDomainActivity_jsf|queryListAsyncInfo)(?:&|$),requires-body=1,max-size=2097152,timeout=8,engine=jsc,script-path=https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v24.js,script-update-interval=86400
+JDPure-Core = type=http-response,pattern=^https?:\/\/(?:(?:beta-)?api\.m\.jd\.com|api-ai\.jd\.com|color\.jddj\.com)\/(?:client\.action|api)?\?(?:[^#]*&)?functionId=(?:basicConfig|start|welcomeHome|personinfoBusiness|focusFieldHome|myOrderInfo|deliverLayer|orderTrackBusiness|getTabHomeInfo|queryFloorDataForColor|hours_home|hours_feeds_\d+|hours_feeds_page|wmHome|dp\w*|dianping\w*|uniformRecommend\w*|payFinish\w*|getPayFinish\w*|queryMessages\w*|accountButtonV714|msgConfig|cart|qryAppBabelFloors|queryUpgradeMultiTab|myjdSetBusiness|jdDiscoveryFloorWithList|videoHb_newCustomerHbLayer|hotSearchTerms|wareBusiness|queryWechatDomainActivity_jsf|queryListAsyncInfo)(?:&|$),requires-body=1,max-size=2097152,timeout=8,engine=jsc,script-path=https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v31.js,script-update-interval=86400
 # v10：京东「设置 → 去广告设置」打开的本地开关页面（不连京东服务器，脚本直接返回网页；保存写进 Surge 本地存储）
-JDPure-Settings = type=http-request,pattern=^https?:\/\/pro\.m\.jd\.com\/jdpure\/,requires-body=1,max-size=65536,timeout=10,engine=webview,script-path=https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v24.js,script-update-interval=86400
-# v12：H5 活动页——秒送「购物」页藏顶部两排图标；新品页只留商品流
-JDPure-H5 = type=http-response,pattern=^https?:\/\/(?:pro|h5static)\.m\.jd\.com\/mall\/active\/(?:3qiRpDyYgnnYFbuzuTatBgbKdtFr|3ejBfFZtaQMQ4RYpBxHekmm9vyrs)\/,requires-body=1,max-size=2097152,timeout=8,engine=jsc,script-path=https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v24.js,script-update-interval=86400
+JDPure-Settings = type=http-request,pattern=^https?:\/\/pro\.m\.jd\.com\/jdpure\/,requires-body=1,max-size=65536,timeout=10,engine=webview,script-path=https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v31.js,script-update-interval=86400
+# v12：H5 活动页——秒送「购物」页藏顶部两排图标；新品页只留商品流；v30：收藏页、关注页藏悬浮窗
+JDPure-H5 = type=http-response,pattern=^https?:\/\/(?:pro|h5static)\.m\.jd\.com\/mall\/active\/(?:3qiRpDyYgnnYFbuzuTatBgbKdtFr|3ejBfFZtaQMQ4RYpBxHekmm9vyrs|3DNQ5L4CdX3wSLa8ZdzjNM11eapj|2WUEUPEgJ6bMgeW6CatRVTViJ9xU)\/,requires-body=1,max-size=2097152,timeout=8,engine=jsc,script-path=https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v31.js,script-update-interval=86400
+# v30：「我的」页资产卡片的备用模板包，手机下载时把顶上那条收掉（只认脚本自己加了 ?hey=1 的地址，平时用不到）
+JDPure-Card = type=http-response,pattern=^https?:\/\/storage\.jd\.com\/mpaas2-public\/[^?#]+\.zip\?hey=1$,requires-body=1,binary-body-mode=1,max-size=524288,timeout=8,engine=webview,script-path=https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/JD/JDPure.v31.js,script-update-interval=86400
 
 [Host]
 # v14：京东随机子域名的调试探测（xxxx.jddebug.com），日志里常见 DNS 超时；直接给 0.0.0.0，App 立刻失败，不用等

```
</details>
- 原始 res/source/Hey-sayiwanna/config/TaobaoFlashPure.sgmodule · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,11 +1,11 @@
 #!name=Hey淘宝闪购！
-#!desc=v29：支持淘宝闪购（饿了么）12.11.68。主要功能：去除开屏广告及各类弹窗广告，精简首页、搜索页、订单页、爆品团和我的页面；淘宝里的「闪购」频道同样生效，并在顶部加「搜索」入口。自定义：淘宝闪购「我的 → 更多功能 / 全部功能 → 去广告设置」；淘宝里是「闪购 → 我的闪购 → 全部功能 → 去广告设置」。
+#!desc=v36：支持淘宝闪购（饿了么）12.12.8。修复：下单后灵动岛和锁屏进度不出来。自定义：淘宝闪购「我的 → 更多功能 / 全部功能 → 去广告设置」；淘宝里是「闪购 → 我的闪购 → 全部功能 → 去广告设置」。
 #!author=Hey-sayiwanna
 #!homepage=https://github.com/Hey-sayiwanna/Surge-Modules
 #!icon=https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/TaobaoFlash/icon.png
 #!category=Surge去广告
-#!date=2026-12-17
-#!version=29
+#!date=2026-12-30
+#!version=36
 
 [Rule]
 # 私有长连接与 QUIC：逼核心网关走 HTTPS（只拦这几个网关，不一刀切 ele.me）
@@ -68,6 +68,8 @@
 ^https?:\/\/ele-jarvis\.oss-cn-shanghai\.aliyuncs\.com\/jarvis-config\/client\/eleme\/expired-exp-config\.json header-del If-Modified-Since
 
 [URL Rewrite]
+# 灵动岛用的配置清单把下载地址写成了 shopping.ele.me，App 来这里取别的配置文件时转回官方 CDN
+^https?:\/\/shopping\.ele\.me\/(n[a-z](?!0be1f1a5)[0-9a-f]{32}\.json) https://dorangesource.alicdn.com/$1 302
 ^https?:\/\/elemecdn\.com\/.+\/sitemap - reject
 ^https?:\/\/fuss10\.elemecdn\.com\/.+\/w\/(?:640|750|1080|1125|1170|1179|1206|1290)\/h\/\d{3,4} - reject
 ^https?:\/\/(?:nr-op|cube)\.elemecdn\.com\/[\w\/-]+\.(?:jpeg|jpg|png)\?x-oss-process=image\/resize,m_fill,w_(?:1\d{3}|6\d{2}|750),h_(?:1[2-9]\d{2}|2\d{3}|8\d{2})(?:\/|\/format,webp\/|$) - reject
@@ -87,8 +89,11 @@
 ^https?:\/\/(?:acs|guide-acs)\.m\.taobao\.com\/gw\/mtop\.(?:o2o\.ad\.gateway\.get|alibaba\.advertisementservice\.getadv|etao\.noah\.query\/.*tao_splash|fliggy\.crm\.screen\.(?:allresource|predict)|alimama\.etao\.config\.query\/.+?etao_advertise|film\.mtopadvertiseapi\.queryadvertise|taobao\.wireless\.home\.splash) data-type=text data="{\"data\":{},\"ret\":[\"SUCCESS::调用成功\"]}" status-code=200 header="Content-Type:application/json"
 
 [Script]
-TaobaoFlashPure-Settings = type=http-request,pattern=^https?:\/\/shopping\.ele\.me\/tbpure\/,requires-body=1,max-size=65536,timeout=8,engine=webview,script-path=https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/TaobaoFlash/TaobaoFlashPure.v24.js,script-update-interval=86400
+TaobaoFlashPure-Settings = type=http-request,pattern=^https?:\/\/shopping\.ele\.me\/tbpure\/(?!island),requires-body=1,max-size=65536,timeout=8,engine=webview,script-path=https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/TaobaoFlash/TaobaoFlashPure.v24.js,script-update-interval=86400
 TaobaoFlashPure-Core = type=http-response,pattern=^https?:\/\/(?:alsc-config\.ele\.me\/api\/config\/app\/route|ele-jarvis\.oss-cn-shanghai\.aliyuncs\.com\/jarvis-config\/client\/eleme\/expired-exp-config\.json|(?:[\w-]+\.)?ele\.me\/gw\/mtop\.(?:alsc\.(?:eleme\.miniapp\.(?:collection\.)?homepagev\d+(?:\.static|\.meishi)?|eleme\.order\.detail\.(?:build|adjust|secondpage\.adjust|tb\.window)|personal\.(?:queryminecenter(?:feeds)?|collectminecenterfeeds)|homepage\.kingkong\.querykingkongs|waimai\.(?:victoria|jarvis)\.abtest\.app\.query|upp\.tbet\.send|notify\.(?:querymisthomecenterbyuserid|msgcenter(?:first|second)pageinfo))|hasee\.pizzaservice\.getresourcesdata|ele\.rights\.(?:page|component)\.recall|relationrecommend\.elemetinyapprecommend\.recommend|ele\.waimai\.channel\.pagequery))(?:\/|\?|$),requires-body=1,max-size=2097152,timeout=8,engine=jsc,script-path=https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/TaobaoFlash/TaobaoFlashPure.v24.js,script-update-interval=86400
+# 灵动岛和锁屏进度：官方从 12.10.31 起把 live_activity_entry_UEF_switch 改成 1，App 收到「下单成功」就忽略；这里把官方值为 0 的那份配置给 App
+TaobaoFlashIsland-Notify = type=http-response,pattern=^https?:\/\/(?:shopping|waimai-guide)\.ele\.me\/gw\/mtop\.(?:alsc\.user\.(?:session\.ele\.check|detail\.query|tag\.check)|client\.mudp\.ios\.vrmodel|alsc\.miniapp\.dailyreport|ele\.alsc\.growth\.crab\.scene\.restore\.query|alsc\.victoria\.webpage|alsc\.impaas\.queryclientswitchs)\/,requires-body=0,timeout=5,engine=jsc,script-path=https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/TaobaoFlash/TaobaoFlashIsland.v2.js,script-update-interval=86400
+TaobaoFlashIsland-File = type=http-request,pattern=^https?:\/\/shopping\.ele\.me\/(?:(?:im|ns)0be1f1a5|tbpure\/island),requires-body=0,timeout=5,engine=webview,script-path=https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/TaobaoFlash/TaobaoFlashIsland.v2.js,script-update-interval=86400
 
 [MITM]
 hostname = %APPEND% waimai-guide.ele.me, mtop.ele.me, shopping.ele.me, alsc-buy2.ele.me, trade.ele.me, rsc-api.ele.me, alsc-config.ele.me, ele-jarvis.oss-cn-shanghai.aliyuncs.com, cube.elemecdn.com, fuss10.elemecdn.com, nr-op.elemecdn.com, elemecdn.com, acs.m.taobao.com, guide-acs.m.taobao.com, poplayer.template.alibaba.com, app-monitor.ele.me, *.app-monitor.ele.me

```
</details>
- 处理 res/parsed/Hey-sayiwanna/config/TaobaoFlashPure.sgmodule · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,11 +1,11 @@
 #!name=Hey淘宝闪购！
-#!desc=v29：支持淘宝闪购（饿了么）12.11.68。主要功能：去除开屏广告及各类弹窗广告，精简首页、搜索页、订单页、爆品团和我的页面；淘宝里的「闪购」频道同样生效，并在顶部加「搜索」入口。自定义：淘宝闪购「我的 → 更多功能 / 全部功能 → 去广告设置」；淘宝里是「闪购 → 我的闪购 → 全部功能 → 去广告设置」。
+#!desc=v36：支持淘宝闪购（饿了么）12.12.8。修复：下单后灵动岛和锁屏进度不出来。自定义：淘宝闪购「我的 → 更多功能 / 全部功能 → 去广告设置」；淘宝里是「闪购 → 我的闪购 → 全部功能 → 去广告设置」。
 #!author=Hey-sayiwanna
 #!homepage=https://github.com/Hey-sayiwanna/Surge-Modules
 #!icon=https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/TaobaoFlash/icon.png
 #!category=Surge去广告
-#!date=2026-12-17
-#!version=29
+#!date=2026-12-30
+#!version=36
 
 [Rule]
 # 私有长连接与 QUIC：逼核心网关走 HTTPS（只拦这几个网关，不一刀切 ele.me）
@@ -68,6 +68,8 @@
 ^https?:\/\/ele-jarvis\.oss-cn-shanghai\.aliyuncs\.com\/jarvis-config\/client\/eleme\/expired-exp-config\.json header-del If-Modified-Since
 
 [URL Rewrite]
+# 灵动岛用的配置清单把下载地址写成了 shopping.ele.me，App 来这里取别的配置文件时转回官方 CDN
+^https?:\/\/shopping\.ele\.me\/(n[a-z](?!0be1f1a5)[0-9a-f]{32}\.json) https://dorangesource.alicdn.com/$1 302
 ^https?:\/\/elemecdn\.com\/.+\/sitemap - reject
 ^https?:\/\/fuss10\.elemecdn\.com\/.+\/w\/(?:640|750|1080|1125|1170|1179|1206|1290)\/h\/\d{3,4} - reject
 ^https?:\/\/(?:nr-op|cube)\.elemecdn\.com\/[\w\/-]+\.(?:jpeg|jpg|png)\?x-oss-process=image\/resize,m_fill,w_(?:1\d{3}|6\d{2}|750),h_(?:1[2-9]\d{2}|2\d{3}|8\d{2})(?:\/|\/format,webp\/|$) - reject
@@ -87,8 +89,11 @@
 ^https?:\/\/(?:acs|guide-acs)\.m\.taobao\.com\/gw\/mtop\.(?:o2o\.ad\.gateway\.get|alibaba\.advertisementservice\.getadv|etao\.noah\.query\/.*tao_splash|fliggy\.crm\.screen\.(?:allresource|predict)|alimama\.etao\.config\.query\/.+?etao_advertise|film\.mtopadvertiseapi\.queryadvertise|taobao\.wireless\.home\.splash) data-type=text data="{\"data\":{},\"ret\":[\"SUCCESS::调用成功\"]}" status-code=200 header="Content-Type:application/json"
 
 [Script]
-TaobaoFlashPure-Settings = type=http-request,pattern=^https?:\/\/shopping\.ele\.me\/tbpure\/,requires-body=1,max-size=65536,timeout=8,engine=webview,script-path=https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/TaobaoFlash/TaobaoFlashPure.v24.js,script-update-interval=86400
+TaobaoFlashPure-Settings = type=http-request,pattern=^https?:\/\/shopping\.ele\.me\/tbpure\/(?!island),requires-body=1,max-size=65536,timeout=8,engine=webview,script-path=https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/TaobaoFlash/TaobaoFlashPure.v24.js,script-update-interval=86400
 TaobaoFlashPure-Core = type=http-response,pattern=^https?:\/\/(?:alsc-config\.ele\.me\/api\/config\/app\/route|ele-jarvis\.oss-cn-shanghai\.aliyuncs\.com\/jarvis-config\/client\/eleme\/expired-exp-config\.json|(?:[\w-]+\.)?ele\.me\/gw\/mtop\.(?:alsc\.(?:eleme\.miniapp\.(?:collection\.)?homepagev\d+(?:\.static|\.meishi)?|eleme\.order\.detail\.(?:build|adjust|secondpage\.adjust|tb\.window)|personal\.(?:queryminecenter(?:feeds)?|collectminecenterfeeds)|homepage\.kingkong\.querykingkongs|waimai\.(?:victoria|jarvis)\.abtest\.app\.query|upp\.tbet\.send|notify\.(?:querymisthomecenterbyuserid|msgcenter(?:first|second)pageinfo))|hasee\.pizzaservice\.getresourcesdata|ele\.rights\.(?:page|component)\.recall|relationrecommend\.elemetinyapprecommend\.recommend|ele\.waimai\.channel\.pagequery))(?:\/|\?|$),requires-body=1,max-size=2097152,timeout=8,engine=jsc,script-path=https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/TaobaoFlash/TaobaoFlashPure.v24.js,script-update-interval=86400
+# 灵动岛和锁屏进度：官方从 12.10.31 起把 live_activity_entry_UEF_switch 改成 1，App 收到「下单成功」就忽略；这里把官方值为 0 的那份配置给 App
+TaobaoFlashIsland-Notify = type=http-response,pattern=^https?:\/\/(?:shopping|waimai-guide)\.ele\.me\/gw\/mtop\.(?:alsc\.user\.(?:session\.ele\.check|detail\.query|tag\.check)|client\.mudp\.ios\.vrmodel|alsc\.miniapp\.dailyreport|ele\.alsc\.growth\.crab\.scene\.restore\.query|alsc\.victoria\.webpage|alsc\.impaas\.queryclientswitchs)\/,requires-body=0,timeout=5,engine=jsc,script-path=https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/TaobaoFlash/TaobaoFlashIsland.v2.js,script-update-interval=86400
+TaobaoFlashIsland-File = type=http-request,pattern=^https?:\/\/shopping\.ele\.me\/(?:(?:im|ns)0be1f1a5|tbpure\/island),requires-body=0,timeout=5,engine=webview,script-path=https://raw.githubusercontent.com/Hey-sayiwanna/Surge-Modules/main/TaobaoFlash/TaobaoFlashIsland.v2.js,script-update-interval=86400
 
 [MITM]
 hostname = %APPEND% waimai-guide.ele.me, mtop.ele.me, shopping.ele.me, alsc-buy2.ele.me, trade.ele.me, rsc-api.ele.me, alsc-config.ele.me, ele-jarvis.oss-cn-shanghai.aliyuncs.com, cube.elemecdn.com, fuss10.elemecdn.com, nr-op.elemecdn.com, elemecdn.com, acs.m.taobao.com, guide-acs.m.taobao.com, poplayer.template.alibaba.com, app-monitor.ele.me, *.app-monitor.ele.me

```
</details>
- 原始 res/source/Hey-sayiwanna/js/JDPure.v24.js · 删除成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,821 +0,0 @@
-// JDPure.v24.js — 京东 16.2+ / 京东外卖 界面精简与去广告脚本 (Hey-sayiwanna)
-// v24（模块 v23）：编辑参数全部去掉，开关只认 App 里「我的 → 设置 → 去广告设置」保存的值，没保存过就用默认值（和以前参数的默认值一样）；
-//      页面处理和 v23 完全一样，一处没动
-// v23：「我的」页资产栏（优惠券 / 京豆 / 红包 / E 卡）下面的「礼遇有你 · 超级18 · 12期免息」大促横幅去掉（资产楼层 tnData.bigSaleFloor，
-//      没有大促时服务器本来就不带这一项）；首页 welcomeHome 的 futureFloorList 清空：它让 App 在后台把以后要用的首页视频整段预下载
-//      （实测一打开首页就后台下了 21.7 MB、持续 24 秒，正好和刷商品流抢网速），清空后到时候用到再现拉
-// v22：「秒送 · 保留自提横条」改成「秒送 · 保留顶部两排按钮」：打开后京东 App 秒送页顶部「自营秒送 · 外卖 · 超市秒送…自提 · 领券中心…」两排按钮
-//      （hours_home 的 floorStyle 37）连同运营标签横条一起保留（实测这个账号的秒送页根本没有单独的「自提更省」横条，自提在按钮里）；
-//      两个秒送开关只管京东 App，京东外卖 App 不管开没开都和 v20 一样；
-//      「我的」页订单栏下面的「外卖口味如何？发表评价分享购物体验 · 去评价」条（订单楼层 tnData.commentRemindInfo）去掉
-// v21：「去广告设置」页新增两个开关（只在设置页里，不进模块参数，默认关 = 和 v20 一样）：
-//      秒送 · 保留自提横条：秒送页「自提更省 · 领券中心 · 签到领豆」那一排（hours_home / hours_feeds 的 Operation_Tags、floorStyle 92）原样保留；
-//      秒送 · 保留超级补贴：秒送页「超级补贴」楼层（hours_feeds 的 HourlyGo_HotProductFloor）原样保留；其余净化一概不变
-// v20：订单列表每单下面的「恭喜您获得 x 元京东购物券 · 去领券」「PLUS 京东家政保洁服务免费兑换 · 解锁权益」横条去掉（queryListAsyncInfo 的 guide）；
-//      撤掉 v19 的「去掉首页东东」开关：实测删掉底栏配置里的东东没用，它由京东自己的「我的 → 设置 → 通用 → APP底部AI入口」开关控制，设置页里写了说明
-// v19：订单页顶部「送您 500 元个人补贴金」横幅本地回空（obtainBffGrowingInfo）；首页商品流接口改名 uniformRecommend9c，跟上，「惊喜优惠券」等卡片照旧去掉；
-//      提速省内存：basicConfig（约 750 KB）不再整包解析再生成，只把要改的十来个小段取出来改完原样拼回；其他页的商品流（订单页、商品页下面的推荐）不解析直接放行
-// v18（钱包开关修复）：补齐京东 16.2 新架构三合一钱包楼层（threeInOneFloor_v26 / jdmine_threeInOneFloor_v26）识别与本地楼层缓存关闭；
-//      设置页保存与恢复默认改为 URL 参数 + 请求体双通道（兼容 QX bodyBytes 与 echo-response）并校验读写回显，彻底解决钱包开了关不掉的问题
-// v18（含 Loon 兼容）：新增 Loon 插件（JDPure.plugin）与 Quantumult X 原生兼容：支持 Loon 的对象型 $argument 开关绑定、$loon 平台识别与 $persistentStore.write(null, key) 标准重置删除；Surge 与 Quantumult X 行为不变
-// v18：同一份脚本兼容 Quantumult X（JDPure.qx.conf）：本地存储走 $prefs，设置页 / 本地应答按 QX 的 $done 格式返回；
-//      Surge 里 Map Local 本地应答的几个弹窗 / 角标 / 搜索框推广接口，QX 里改由本脚本按同样内容应答。Surge 下行为不变
-// v17：新增开关「我的页保留钱包」（默认关）：打开后京东「我的」的钱包栏（白条 / 金条 / 银行卡 / 钱包）和京东外卖「我的」的钱包楼层原样保留
-// v16：京东外卖 App 首页顶部「钓个外卖」横条和「超级补贴」恢复原样（v15 的空楼层占位会多出一条白条），京东 App 秒送页照旧去掉
-// v15：修京东外卖 App 首页第一家店被筛选栏盖住（外卖首页顶部楼层删空后 App 排版算错，现在留一个内容为空的楼层占位）
-// v14：新品页连分页懒加载的楼层也一起藏（页面数据里的 paginationFlrs 名单）；外卖首页 / 翻页、搜索热榜先看有没有要去的东西，没有就不解析；
-//      模块里把商品曝光 / 广告点击上报（sh.jd.com、ccc-x.jd.com）本地回成功，jddebug.com 探测域名直接解析到 0.0.0.0，不再等 DNS 超时
-// v13：商品页去底部「您有 1 个红包即将过期」黄条（wareBusiness 的 BottomTipBar）和分享键上的「领福利」气泡（queryWechatDomainActivity_jsf）；
-//      新品页改成「只藏不删」：v12 把楼层从页面数据里删掉，和服务器先渲染好的页面对不上，商品流顶上的分类就只剩文字了；
-//      现在页面数据只去悬浮广告，其余楼层用样式藏起来；秒送购物页去右下角「下单返现」悬浮窗；
-//      商品详情请求去掉 available-dictionary 头（模块里），服务器就不会回 Surge 解不开的字典压缩（dcb），脚本才处理得到
-// v12：外卖「我的」去「每日赚钱 · 超级月卡 · 领券中心 · 亲密卡 · 签到领券」一排；
-//      首页顶栏「特价」「新品」直接打开商品页，不再套多分栏容器（顶部「推荐 / 特价二手」「新品推荐 / 新奇集市…」那排没了）；
-//      新品页只留商品流，去掉新发布 / 十点抢新 / 尖货抽签 / 天天领红包和悬浮广告；
-//      秒送翻页接口 hours_feeds_page 也去插播横幅；
-//      试关京东私有加密通道（basicConfig JDCronet 开关）：外卖往下滑时翻页请求先走私有通道被拒、要等十来秒才改走 HTTPS，就是「加载中」卡住的原因
-// v11：只剩两个开关（顶栏保留「特价」「新品」），首页图标、特价分栏、搜索热榜、秒送常点 / 购物页图标 / 外卖横条全去，按 functionId 分发
-// 整个脚本包在 try 里：任何意外都直接放行原响应，绝不让 Surge 干等到超时（那样 App 会卡住）
-function jdpure() {
-  const url = ($request && $request.url) || "";
-  const ua = (() => { const h = ($request && $request.headers) || {}; for (const k of Object.keys(h)) if (k.toLowerCase() === "user-agent") return String(h[k]); return ""; })();
-
-  // 1. 开关：默认值 → 京东「我的 → 设置 → 去广告设置」里保存的值
-  const args = { top_keep_tejia: 1, top_keep_new: 0, keep_wallet: 0, ms_keep_ziti: 0, ms_keep_butie: 0 };
-  const IS_LOON = typeof $loon !== "undefined";
-  const IS_QX = !IS_LOON && (typeof $task !== "undefined" || (typeof $prefs !== "undefined" && typeof $persistentStore === "undefined"));
-  const store = typeof $persistentStore !== "undefined" ? {
-    read: (k) => $persistentStore.read(k),
-    write: (v, k) => $persistentStore.write(v === "" || v == null ? null : String(v), k)
-  } : typeof $prefs !== "undefined" ? {
-    read: (k) => $prefs.valueForKey(k),
-    write: (v, k) => {
-      if (v === "" || v == null) {
-        try { $prefs.setValueForKey("", k); } catch (_) {}
-        try { return $prefs.removeValueForKey(k); } catch (_) { return true; }
-      }
-      return $prefs.setValueForKey(String(v), k);
-    }
-  } : null;
-  // 本地应答：Surge / Loon 用 {response:{status:200}}，QX 的 script-echo-response 用 {status:"HTTP/1.1 200 OK"}
-  const STATUS_TEXT = { 200: "OK", 400: "Bad Request" };
-  const echo = (status, headers, b) => IS_QX
-    ? $done({ status: "HTTP/1.1 " + status + " " + (STATUS_TEXT[status] || "OK"), headers, body: b })
-    : $done({ response: { status, headers, body: b } });
-  const readStore = (k) => { try { return store ? store.read(k) : null; } catch (_) { return null; } };
-  const writeStore = (v, k) => { try { if (store) store.write(v, k); } catch (_) {} };
-  const SETTINGS_KEY = "JDPure_settings";
-  let saved = null;
-  try { const raw = readStore(SETTINGS_KEY); if (raw) saved = JSON.parse(raw); } catch (_) { saved = null; }
-  if (saved && typeof saved === "object") for (const k of Object.keys(args)) if (k in saved) args[k] = Number(saved[k]) ? 1 : 0;
-
-  // 2. 请求阶段：本地设置页；以及（QX 用）Surge 里由 Map Local 本地应答的几个接口
-  if (typeof $response === "undefined") {
-    if (/^https?:\/\/pro\.m\.jd\.com\/jdpure\//.test(url)) return settingsPage();
-    const lm = url.match(/[?&]functionId=([^&#]+)/);
-    const lfid = lm ? lm[1] : "";
-    const LOCAL = [
-      [/^(?:queryPagePopWindow|babelGetGuideTips|getWidgetV\d+|stationPullService|pendant|videoRedPacket|hourOrder_entrance_bubble|discoverCorner\w*|bottomNavigationCorner\w*)$/, '{"code":"0","subCode":"0","isShow":"0","msg":"success","result":{},"success":true}'],
-      [/^cornerCarousel$/, '{"code":"0","bizCode":"0","message":"success","data":{"cornerInfoList":[]}}'],
-      [/^getBubbleInfo$/, '{"code":"0","result":[]}'],
-      [/^searchBoxWord$/, '{"code":"0","data":[],"list":[]}'],
-      [/^search_recommendRanking$/, '{"code":"0","result":[]}'],
-      [/^cfc_traces$/, '{"result":"请求成功","resultCode":"1"}'],
-      [/^obtainBffGrowingInfo$/, '{"code":0,"data":{"floorList":[]},"success":true,"message":"success"}']
-    ];
-    for (const [re, b] of LOCAL) if (re.test(lfid)) return echo(200, { "Content-Type": "application/json" }, b);
-    return $done({});
-  }
-  const body = $response && typeof $response.body === "string" ? $response.body : "";
-  if (body.length < 10) return $done({});
-
-  // 3. H5 活动页（秒送「购物」页 / 新品页）
-  if (/\/mall\/active\/(?:3qiRpDyYgnnYFbuzuTatBgbKdtFr|3ejBfFZtaQMQ4RYpBxHekmm9vyrs)\//.test(url)) return h5Page();
-
-  const m = url.match(/[?&]functionId=([^&#]+)/);
-  let fid = m ? m[1] : "";
-  try { fid = decodeURIComponent(fid); } catch (_) {}
-  // 商品详情（约 200 KB，下单主流程）不整包解析再生成，只把「BottomTipBar」这一段原样剪掉，其余一个字节都不动
-  if (fid === "wareBusiness") {
-    const cut = cutKey(body, "BottomTipBar");
-    return $done(cut === body ? {} : { body: cut });
-  }
-  // v19：basicConfig 约 750 KB，整包解析再生成又慢又占内存（三个大接口同时到时 Surge 容易爆内存），只改要改的那几小段
-  if (fid === "basicConfig") {
-    const out = patchBasicConfig(body);
-    return $done(out === body ? {} : { body: out });
-  }
-  // v19：商品流接口只动首页 / 特价页 / 购物车 / 消息页抽屉，其余（订单页、商品页下面的推荐，常常 200 KB）看一眼就放行，不解析
-  if (/^uniformRecommend/.test(fid) && !/[?&]appid=MessageCenter(?:&|$)/i.test(url)) {
-    const wanted = /^uniformRecommend(?:6|93|9[a-z]?)$/.test(fid) ||
-      (fid === "uniformRecommend" && (body.indexOf("recommend_message_tab") >= 0 || (body.indexOf('"userFlagInfo"') >= 0 && body.indexOf('"isRetry"') >= 0)));
-    if (!wanted) return $done({});
-  }
-  const H = handlers();
-  const handler = (Object.prototype.hasOwnProperty.call(H, fid) && H[fid]) || (/^uniformRecommend/.test(fid) ? recommend : /^hours_feeds_\d+$/.test(fid) ? hoursFeeds : /^queryMessages/.test(fid) ? queryMessages : /^(?:payFinish|getPayFinish)\w*$/.test(fid) ? payFinish : /^(?:dp|dianping)/.test(fid) ? dianping : null);
-  if (!handler) return $done({});
-  // 大响应先看一眼有没有要改的东西，没有就不解析
-  const NEED = {
-    queryWechatDomainActivity_jsf: /bubbleTextContent/,
-    hotSearchTerms: /"rankName"/,
-    hours_feeds_page: /CMS_Banner|Retail_Hot_Products/
-  };
-  const need = NEED[fid] || (/^hours_feeds_\d+$/.test(fid) ? /Operation_Tags|HotProductFloor|CMS_Banner|Retail_Hot_Products|"floorStyle":"?92\b/ : null);
-  if (need && !need.test(body)) return $done({});
-  const c = body.charAt(0) === "{" ? "{" : body.trimStart().charAt(0);
-  if (c !== "{") return $done({});
-  let obj;
-  try { obj = JSON.parse(body); } catch (_) { return $done({}); }
-  if (!obj || typeof obj !== "object") return $done({});
-  let changed = false;
-  try { changed = handler(obj) === true; } catch (_) { changed = false; }
-  return $done(changed ? { body: JSON.stringify(obj) } : {});
-
-  // ───────────────────────── H5 页 ─────────────────────────
-  // 页面是服务器先渲染好再由页面脚本接管的，楼层不能从数据里删（删了对不上，样式会乱），只用样式藏：
-  //   购物页：顶部两排图标（class=quickLinks）；新品页：除商品流（providerData 里带 tabList 的那层）以外的楼层（class=module_楼层号）。
-  // 悬浮广告（「下单返现」「赢明星红包」）不在服务器渲染的页面里，可以安全地从数据里去掉
-  function h5Page() {
-    if (body.includes("jdpure-h5")) return $done({});
-    const shop = url.includes("3qiRpDyYgnnYFbuzuTatBgbKdtFr");
-    const hide = shop ? [".quickLinks"] : [];
-    let out = body;
-    const mark = "window.__react_data__ = ";
-    const st = body.indexOf(mark);
-    const a = st < 0 ? -1 : st + mark.length;
-    const b = a < 0 ? -1 : body.indexOf("\n", a);
-    if (b > a) {
-      let raw = body.slice(a, b).trimEnd();
-      const semi = raw.endsWith(";");
-      if (semi) raw = raw.slice(0, -1);
-      let d = null;
-      try { d = JSON.parse(raw); } catch (_) { d = null; }
-      const ad = d && d.activityData;
-      if (ad && Array.isArray(ad.floorList)) {
-        if (!shop) {
-          const isFeed = (f) => f && f.providerData && Array.isArray(f.providerData.tabList);
-          const feed = ad.floorList.find(isFeed);
-          if (feed) {
-            // 页面里已有的楼层 + 分页名单里往下滑才加载的楼层，除了商品流全藏
-            const ids = new Set();
-            for (const f of ad.floorList) if (f && f !== feed && f.moduleId != null) ids.add(String(f.moduleId));
-            try { for (const g of JSON.parse(ad.paginationFlrs || "[]")) if (Array.isArray(g)) for (const id of g) ids.add(String(id)); } catch (_) {}
-            ids.delete(String(feed.moduleId));
-            for (const id of ids) if (/^\d+$/.test(id)) hide.push(".module_" + id);
-          }
-        }
-        const isFloat = (f) => f && f.template === "floatLayer";
-        if (ad.floorList.some(isFloat) || (Array.isArray(ad.floatLayerList) && ad.floatLayerList.length)) {
-          ad.floorList = ad.floorList.filter((f) => !isFloat(f));
-          if (Array.isArray(ad.orderedFloorList)) ad.orderedFloorList = ad.orderedFloorList.filter((f) => !isFloat(f));
-          ad.floatLayerList = [];
-          if ("haveFloatLayer" in ad) ad.haveFloatLayer = false;
-          // 写回同一行；</ 和 U+2028/2029 要转义，不然会截断页面里的 <script>
-          const json = JSON.stringify(d).replace(/<\//g, "<\\/").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
-          out = body.slice(0, a) + json + (semi ? ";" : "") + body.slice(b);
-        }
-      }
-    }
-    const i = out.indexOf("</head>");
-    if (hide.length && i > 0) out = out.slice(0, i) + '<style id="jdpure-h5">' + hide.join(",") + "{display:none!important}</style>" + out.slice(i);
-    return $done(out === body ? {} : { body: out });
-  }
-
-  // ───────────────────────── 工具 ─────────────────────────
-  function isAd(it) {
-    if (!it || typeof it !== "object") return false;
-    if (it.isAd === 1 || it.isAd === true || it.isAd === "1" || it.adFlag === 1 || it.adFlag === true || it.adFlag === "1") return true;
-    if (it.ad_info || it.advertInfo || it.adInfo || it.adSource) return true;
-    if (typeof it.clickUrl === "string" && /(?:jzt|img-x|c-nfa|cm|bdsp(?:-x)?|dsp-x)\.jd\.com|ad\.3\.cn/i.test(it.clickUrl)) return true;
-    return /^(?:recommend_surveyPositive|recommend_surveyProfile|recommend_JDUR_interactive|recommend_ad_\w+)$/i.test(String(it.templateId || it.mId || it.refId || it.floorType || it.moduleId || ""));
-  }
-  // 删掉对象里存在的键，返回是否删过
-  function del(o, keys) {
-    let hit = false;
-    if (o && typeof o === "object") for (const k of keys) if (k in o) { delete o[k]; hit = true; }
-    return hit;
-  }
-  // 过滤数组字段，返回是否变了
-  function filt(o, k, keep) {
-    const a = o && o[k];
-    if (!Array.isArray(a)) return false;
-    const b = a.filter(keep);
-    if (b.length === a.length) return false;
-    o[k] = b;
-    return true;
-  }
-  // 特价页的 babelChannel：首页顶栏「特价」链接里带（16.2.0 是 ttt49），处理 welcomeHome 时记下来
-  function isTejia(o) {
-    const cp = o && o.channelPoint;
-    if (!cp || !cp.babelChannel) return false;
-    const ch = String(cp.babelChannel);
-    return ch === "ttt49" || String(readStore("JDPure_tejia_channel") || "").split(",").includes(ch);
-  }
-
-  // ───────────────────────── 各接口 ─────────────────────────
-  // functionId → 处理函数（函数声明会提升，上面分发时就能用）
-  function handlers() {
-    return {
-      basicConfig, start, queryMessagesV1326: queryMessages, accountButtonV714: accountButton, msgConfig, cart,
-      qryAppBabelFloors: babelFloors, queryUpgradeMultiTab: babelTabs, welcomeHome,
-      payFinish: payFinish, getPayFinish: payFinish, myOrderInfo, deliverLayer, orderTrackBusiness: deliverLayer,
-      personinfoBusiness: personinfo, myjdSetBusiness: myjdSet, jdDiscoveryFloorWithList: discovery, videoHb_newCustomerHbLayer: newCustomerHb,
-      hotSearchTerms, queryWechatDomainActivity_jsf: shareBubble, queryListAsyncInfo: orderListGuide, hours_home: hoursHome, hours_feeds_page: hoursFeedsPage, wmHome, getTabHomeInfo: tabHomeInfo, queryFloorDataForColor: floorDataForColor
-    };
-  }
-
-  // v19：从原文里取出 data 下某个模块的那一小段 JSON，改完原样拼回（只用原生的查找，不逐字扫整包）
-  function sectionRange(text, at) {
-    const start = text.indexOf("{", at);
-    if (start < 0) return null;
-    let i = start + 1, depth = 1, inStr = false;
-    for (; i < text.length && depth; i++) {
-      const ch = text.charCodeAt(i);
-      if (inStr) { if (ch === 92) i++; else if (ch === 34) inStr = false; }
-      else if (ch === 34) inStr = true;
-      else if (ch === 123) depth++;
-      else if (ch === 125) depth--;
-    }
-    return depth ? null : [start, i];
-  }
-  function patchBasicConfig(text) {
-    const KEYS = ["JDHttpToolKit", "JDFoundationConfig", "JDReact", "JDCart", "JDSearch", "JDUniformRecommend", "JDMyJd", "JDPersonalTN", "JDMessage", "JDXView", "JDCronet"];
-    // 回包结构是 {"code","msg","version","data":{…},"traceId","configs","metadata":{…}}，metadata 里有同名的模块（存的是实验编号），
-    // 所以只在 data 这一段里找：data 的结尾就是紧跟着的顶层键（traceId / configs / metadata 里最先出现的那个）
-    const ds = text.indexOf('"data":{');
-    if (ds < 0) return wholeBasicConfig(text);
-    let de = -1;
-    for (const tail of ['},"traceId":', '},"configs":{', '},"metadata":{']) {
-      const p = text.indexOf(tail, ds);
-      if (p > ds && (de < 0 || p < de)) de = p + 1;
-    }
-    if (de < 0) return wholeBasicConfig(text);
-    const found = [];
-    for (const k of KEYS) {
-      // 服务器回的是紧凑 JSON，用原生 indexOf 找（比正则、逐字扫都快得多）
-      const needle = '"' + k + '":{';
-      const at = text.indexOf(needle, ds);
-      if (at < 0 || at >= de) continue;
-      // data 里同名对象出现不止一次，分不清哪个是顶层的：退回老办法整包处理，保证结果和以前一样
-      const again = text.indexOf(needle, at + needle.length);
-      if (again >= 0 && again < de) return wholeBasicConfig(text);
-      const r = sectionRange(text, at + needle.length - 1);
-      if (!r || r[1] > de) return wholeBasicConfig(text);
-      let sub;
-      try { sub = JSON.parse(text.slice(r[0], r[1])); } catch (_) { return wholeBasicConfig(text); }
-      found.push({ k, r, sub, before: JSON.stringify(sub) });
-    }
-    if (!found.length) return text;
-    for (let a = 1; a < found.length; a++) for (let b = 0; b < a; b++) {
-      if (found[a].r[0] < found[b].r[1] && found[b].r[0] < found[a].r[1]) return wholeBasicConfig(text); // 段落套在一起，不冒险
-    }
-    const d = {};
-    for (const f of found) d[f.k] = f.sub;
-    basicConfig({ data: d });
-    // 只拼回真改了的段；从后往前拼，前面的位置不受影响
-    found.sort((x, y) => y.r[0] - x.r[0]);
-    let out = text, changed = false;
-    for (const f of found) {
-      const now = JSON.stringify(d[f.k]);
-      if (now === f.before) continue;
-      out = out.slice(0, f.r[0]) + now + out.slice(f.r[1]);
-      changed = true;
-    }
-    return changed ? out : text;
-  }
-  function wholeBasicConfig(text) {
-    let obj;
-    try { obj = JSON.parse(text); } catch (_) { return text; }
-    return obj && typeof obj === "object" && basicConfig(obj) ? JSON.stringify(obj) : text;
-  }
-
-  function basicConfig(obj) {
-    const d = obj.data;
-    if (!d || typeof d !== "object") return false;
-    if (d.JDHttpToolKit && d.JDHttpToolKit.httpdns) { d.JDHttpToolKit.httpdns.httpdns = "0"; d.JDHttpToolKit.httpdns.dnsvip = ""; }
-    if (d.JDHttpToolKit && d.JDHttpToolKit.dnsvipV6) d.JDHttpToolKit.dnsvipV6.dnsvip_v6 = "";
-    const fc = d.JDFoundationConfig;
-    if (fc && fc.NetworkConfig) { fc.NetworkConfig.encryptTransmission = "0"; fc.NetworkConfig.encryptFailedThreshold = 1; }
-    if (fc && fc.PhcEngineConfig) fc.PhcEngineConfig.phcEngineConfig = "0";
-    if (d.JDReact && d.JDReact.JDReactDNS) d.JDReact.JDReactDNS.switch = "0";
-    if (d.JDCart && d.JDCart.requestEncryption) d.JDCart.requestEncryption.isRequestBodyEncrypt = "0";
-    const s = d.JDSearch;
-    if (s && s.couponEncryptBodySwitcher) s.couponEncryptBodySwitcher.shouldOpenEncrypt = "0";
-    if (s && s.searchRequest) s.searchRequest.isEncryptBody = "0"; // 搜索请求不加密，走普通 HTTPS
-    // 消息页底部推荐抽屉（source 101）本地缓存张数改 0，不然接口回空了还显示上次的
-    const cc = d.JDUniformRecommend && d.JDUniformRecommend.cacheCardCount;
-    if (cc && cc.value && typeof cc.value === "object") cc.value["101"] = "0";
-    if (d.JDMyJd && d.JDMyJd.recommendPreloadSwitchV15110) d.JDMyJd.recommendPreloadSwitchV15110.value = "0";
-    const ptn = d.JDPersonalTN;
-    if (ptn && ptn.TNOtherFloorPerfOptKeys) {
-      if (typeof ptn.TNOtherFloorPerfOptKeys === "object") ptn.TNOtherFloorPerfOptKeys.threeInOneFloorCacheOpt = "0";
-      else if (typeof ptn.TNOtherFloorPerfOptKeys === "string" && ptn.TNOtherFloorPerfOptKeys.includes("threeInOneFloorCacheOpt")) {
-        try { const o = JSON.parse(ptn.TNOtherFloorPerfOptKeys); if (o && typeof o === "object") { o.threeInOneFloorCacheOpt = "0"; ptn.TNOtherFloorPerfOptKeys = JSON.stringify(o); } } catch (_) {}
-      }
-    }
-    const msg = d.JDMessage;
-    if (msg && msg.socketmonitor) { msg.socketmonitor.isSocketEstablishedAhead = 0; msg.socketmonitor.isSocketReport = 0; }
-    if (msg && msg.pushguide) { msg.pushguide.popUpTimes = "0"; msg.pushguide.requestTimes = "0"; msg.pushguide.pushDialogStyle4 = "0"; }
-    if (d.JDXView && d.JDXView.TejiaTabTip && d.JDXView.TejiaTabTip.config) d.JDXView.TejiaTabTip.config.disable = true;
-    if (d.JDXView && d.JDXView.xviewLaunchReqOptA2) d.JDXView.xviewLaunchReqOptA2.close = 1;
-    // v12：私有加密通道（抓包里首字节 16 5f 58 的连接，模块一直在拦）的开关和走它的接口名单都在 JDCronet 里（加密的），删掉让请求直接走 HTTPS，
-    //      省掉每次启动一百多次被拒的连接，也让秒送翻页不用先失败再等十来秒
-    if (d.JDCronet) del(d.JDCronet, ["enc_switch", "enc_businessTask"]);
-    return true;
-  }
-
-  // 开屏广告
-  function start(obj) {
-    let ch = false;
-    if (Array.isArray(obj.images) && obj.images.length) { obj.images = []; ch = true; }
-    if (Array.isArray(obj.data) && obj.data.length) { obj.data = []; ch = true; }
-    if ("showTimesDaily" in obj && obj.showTimesDaily !== 0) { obj.showTimesDaily = 0; ch = true; }
-    return ch;
-  }
-
-  // 推荐接口：只动首页（9）/ 特价页（93）/ 购物车（6）/ 消息页抽屉（101），商品卡片流（38 等）原样放行
-  function recommend(obj) {
-    if (/[?&]appid=MessageCenter(?:&|$)/i.test(url)) {
-      for (const k of Object.keys(obj)) delete obj[k];
-      Object.assign(obj, { code: "0", hasNext: false, wareInfoList: [], floors: [], data: [], list: [] });
-      return true;
-    }
-    if (fid === "uniformRecommend") {
-      // 消息页抽屉：第 1 页带 recommend_message_tab，往下滑的每一页都带 userFlagInfo + isRetry + title（商品卡片流三个都没有）
-      const isMsg = (obj.tabTnInfo && JSON.stringify(obj.tabTnInfo).includes("recommend_message_tab")) || ("userFlagInfo" in obj && "isRetry" in obj && "title" in obj);
-      if (!isMsg) return false;
-      obj.wareInfoList = []; obj.tabs = []; obj.hasNext = false; delete obj.interactiveTab;
-      return true;
-    }
-    if (fid === "uniformRecommend6") { // 购物车底部「快点来看看」
-      if (!Array.isArray(obj.wareInfoList)) return false;
-      obj.wareInfoList = []; obj.hasNext = false;
-      if ("title" in obj) obj.title = "";
-      if ("dmTitle" in obj) obj.dmTitle = "";
-      return true;
-    }
-    const home = /^uniformRecommend9[a-z]?$/.test(fid), tejia = fid === "uniformRecommend93"; // v19：首页接口改名 uniformRecommend9c
-    if (!home && !tejia) return false;
-    let ch = false;
-    // v11：特价页商品流上面那排分类（推荐 / 特价权益 / 数码 / 休闲食品…31 个）整排去掉，只看「推荐」
-    if (tejia && Array.isArray(obj.tabs) && obj.tabs.length) { obj.tabs = []; delete obj.tabTnInfo; ch = true; }
-    const list = obj.wareInfoList;
-    if (Array.isArray(list) && list.length) {
-      const kept = list.filter((it) => {
-        if (!it || isAd(it)) return false;
-        if (it.isMonetized === true || it.isMonetized === "true" || it.isMonetized === "True") return false;
-        if (String(it.itemType) === "66") return false;          // 直播间卡片
-        if (home && String(it.isStoreGoods) === "1") return false; // 首页里的秒送外卖门店商品
-        return true;
-      });
-      if (kept.length && kept.length !== list.length) { obj.wareInfoList = kept; ch = true; }
-      // 首页商品点开走完整商品详情页（去掉 rec_mini 沉浸式卡片跳转）
-      if (home) for (const it of obj.wareInfoList) if (it && it.jumpUrlType === "rec_mini") { delete it.jumpUrlType; delete it.jumpDesUrl; delete it.isJumpApp; ch = true; }
-    }
-    return ch;
-  }
-
-  // 消息页：「优惠」「互动」照常显示，点进去是空的；红点清零，活动日历去掉
-  function queryMessages(obj) {
-    let ch = false;
-    const isPromo = (x) => x && (/^(?:Promotion|Interact)$/.test(String(x.tabName)) || String(x.accountType) === "2" || String(x.accountType) === "12" || x.tabId === "1_2" || x.tabId === "1_12");
-    if (Array.isArray(obj.topTabList)) {
-      for (const p of obj.topTabList.filter(isPromo)) {
-        if (p.bubblesCount || p.redPoint || p.oldBubblesCount || p.oldRedPoint) ch = true;
-        p.bubblesCount = 0; p.oldBubblesCount = 0; p.redPoint = false; p.oldRedPoint = false;
-        if ("msgTitle" in p) p.msgTitle = "";
-      }
-      const cur = typeof obj.index === "number" ? obj.topTabList[obj.index] : null;
-      if (cur && isPromo(cur)) {
-        if (Array.isArray(obj.msgEntityList) && obj.msgEntityList.length) { obj.msgEntityList = []; ch = true; }
-        if (Array.isArray(obj.msgAccountList) && obj.msgAccountList.length) { obj.msgAccountList = []; ch = true; }
-        obj.cursor = null;
-      }
-    }
-    if (obj.activityCard) { obj.activityCard = null; ch = true; }
-    if (obj.harmonyShowTabFeeds === true) { obj.harmonyShowTabFeeds = false; ch = true; }
-    return ch;
-  }
-  // 点进「优惠」时右上角的「权益中心」按钮
-  function accountButton(obj) {
-    if (!Array.isArray(obj.button) || !obj.button.some((b) => b && (/rights\.m\.jd\.com/.test(String(b.landPageUrl || "")) || b.name === "权益中心"))) return false;
-    obj.button = null;
-    return true;
-  }
-  // 消息页抽屉不吸底、露出高度 0
-  function msgConfig(obj) {
-    const ab = obj.abtestResultMap;
-    let ch = false;
-    if (ab && ab.feedStickyBottom && ab.feedStickyBottom.result && ab.feedStickyBottom.result.hitFeedStickyBottom === "1") { ab.feedStickyBottom.result.hitFeedStickyBottom = "0"; ch = true; }
-    if (ab && ab.feedHeightTest && ab.feedHeightTest.result && ab.feedHeightTest.result.feedHeight !== "0") { ab.feedHeightTest.result.feedHeight = "0"; ch = true; }
-    return ch;
-  }
-  // 购物车：去「推荐榜单」、优惠福利券卡
-  function cart(obj) {
-    if (!obj.cartInfo || typeof obj.cartInfo !== "object") return false;
-    let ch = del(obj, ["emptyCartRecommendFloor"]);
-    if (obj.coupon && typeof obj.coupon === "object" && obj.coupon.couponId) { delete obj.coupon; ch = true; }
-    if (obj.cartInfo.isShieldBottomRecommFlag === false) { obj.cartInfo.isShieldBottomRecommFlag = true; ch = true; }
-    return ch;
-  }
-
-  // 原生活动页：所有页面去弹出浮层；特价页只留商品流楼层
-  function babelFloors(obj) {
-    let ch = false;
-    if (Array.isArray(obj.floatLayerList) && obj.floatLayerList.length) { obj.floatLayerList = []; ch = true; }
-    if (isTejia(obj) && Array.isArray(obj.floorList)) {
-      const feeds = obj.floorList.filter((f) => f && f.template === "feeds");
-      if (feeds.length && feeds.length !== obj.floorList.length) { obj.floorList = feeds; ch = true; }
-    }
-    return ch;
-  }
-  // 特价页顶部分栏（推荐 / 9.9包邮 / 今日特价 / 特价二手…）只留第一个「推荐」
-  function babelTabs(obj) {
-    const mt = obj.upgradeMultiTab;
-    if (!isTejia(obj) || !mt || !Array.isArray(mt.topTabList)) return false;
-    let ch = false;
-    if (mt.topTabList.length > 1) { mt.topTabList = mt.topTabList.slice(0, 1); mt.topTabIndex = 0; ch = true; }
-    if (mt.tabConfig && del(mt.tabConfig, ["beckonLayerConfig"])) ch = true; // 进页面 10 秒后飘出来的动图
-    return ch;
-  }
-
-  // 首页
-  function welcomeHome(obj) {
-    let ch = false;
-    const mt = obj.multipleTabs && obj.multipleTabs.content;
-    if (mt && Array.isArray(mt.data)) {
-      // 顶栏：首页、秒送一直在；特价、新品看开关
-      const keep = new Set(["首页", "秒送"]);
-      if (args.top_keep_tejia) keep.add("特价");
-      if (args.top_keep_new) keep.add("新品");
-      for (const tb of mt.data) {
-        if (tb && String(tb.tabName || "").trim() === "特价" && typeof tb.url === "string") {
-          const bc = tb.url.match(/[?&]babelChannel=([A-Za-z0-9_]+)/);
-          if (bc && bc[1] !== readStore("JDPure_tejia_channel")) writeStore(bc[1], "JDPure_tejia_channel");
-        }
-      }
-      const kept = mt.data.filter((tb) => tb && (keep.has(String(tb.tabName || "").trim()) || String(tb.tabType) === "0"));
-      if (kept.length && kept.length !== mt.data.length) { mt.data = kept; ch = true; }
-      // v12：「特价」「新品」的链接去掉 mTabId，直接打开商品页，不再套顶部那排分栏（推荐 / 特价二手…）
-      for (const tb of mt.data) {
-        if (tb && /^(?:特价|新品)$/.test(String(tb.tabName || "").trim()) && typeof tb.url === "string" && /[?&]mTabId=/.test(tb.url)) {
-          tb.url = tb.url.replace(/([?&])mTabId=[^&#]*&?/, "$1").replace(/[?&]$/, "");
-          ch = true;
-        }
-      }
-    }
-    // 右上角轮播活动、活动日历引导、皮肤 / 浮层
-    if (del(obj, ["promotionTabs", "calender", "floatLayer", "topBgImgBig", "pullDownFloor", "skinConfig", "searchIcon"])) ch = true;
-    if (Array.isArray(obj.webViewFloorList) && obj.webViewFloorList.length) { obj.webViewFloorList = []; ch = true; }
-    // v23：后台整段预下载以后要用的首页视频（type: fullload），清空
-    if (Array.isArray(obj.futureFloorList) && obj.futureFloorList.length) { obj.futureFloorList = []; ch = true; }
-    // 楼层：活动卡片（hybrid）、图标（dynamicIcon，v11 整排去掉）、各种浮层，只留搜索框和商品流
-    const DROP = new Set(["hybrid", "dynamicIcon", "bottomXview", "float", "photoCeiling", "ruleFloat", "searchIcon", "topRotate", "tabBarAtmosphere", "xview", "popWindow", "appcenter", "kingkong", "categoryTab", "category", "subTab", "navTab", "topTab", "headTab", "multiTab"]);
-    if (filt(obj, "floorList", (fl) => fl && !DROP.has(String(fl.type || "")) && !isAd(fl))) ch = true;
-    return ch;
-  }
-
-  // 支付完成页 / 订单 / 物流页里的广告楼层
-  function payFinish(obj) {
-    const AD = new Set(["pay_finish_waimai_rec_floor", "pay_finish_plus_prize_floor", "pay_finish_three_gift_floor", "pay_finish_pull_weed_floor", "pay_finish_nine_box_floor", "pay_finish_compress_nineBox_floor", "pay_finish_channel_flow_floor", "pay_finish_share_growth_floor", "recommendfloor", "recommendFloor", "bannerFloor"]);
-    const keep = (f) => f && !AD.has(String(f.mId || f.refId || f.moduleId || f.floorId || "")) && !isAd(f);
-    let ch = filt(obj, "floors", keep);
-    if (obj.data && filt(obj.data, "floors", keep)) ch = true;
-    if (obj.result && filt(obj.result, "floors", keep)) ch = true;
-    return ch;
-  }
-  function myOrderInfo(obj) {
-    const AD = new Set(["bannerFloor", "bpDynamicFloor", "plusFloor", "recommendfloor", "recommendFloor", "order_detail_plant_grass", "plantGrassFloor", "waimaiRecFloor"]);
-    return filt(obj, "floors", (f) => f && !AD.has(String(f.mId || f.refId || "")));
-  }
-  function deliverLayer(obj) {
-    const AD = new Set(["banner", "jdDeliveryBanner", "recommendfloor", "recommendFloor", "order_detail_plant_grass", "plantGrassFloor"]);
-    const a = del(obj, ["bannerInfo"]);
-    return filt(obj, "floors", (f) => f && !AD.has(String(f.mId || f.refId || ""))) || a;
-  }
-
-  // 我的页
-  function personinfo(obj) {
-    const DROP = new Set(["bigSaleFloor", "conciseBigSaleFloor", "conciseBigSaleTNFloor", "conciseBigSaleFloorTNLarge", "newBigSaleFloor", "newBigSaleFloorTN", "behaviorFloor", "behaviorFloor_v26", "jdmine_behavior_move", "buyOften", "newAttentionCard", "newStyleAttentionCard", "wmAttentionTN", "elder_attention", "newsFloor", "noticeFloor", "plusFloor", "recommendfloor", "recommendFloor", "recommendFloorTN", "iconToolFloor", "joyFloor", "gameFloor", "loanFloor", "financeFloor", "actionTNFloor"]);
-    const WALLET_FLOORS = new Set(["simpleCardFloorTN", "simpleCardFloor_v26", "threeInOneFloor", "threeInOneFloor_v26", "jdmine_threeInOneFloor_v26", "newWalletIdFloor", "walletFloor", "walletFloor_v26"]);
-    const WALLET_TPL_RE = /(?:threeInOneFloor|simpleCardFloor|walletFloor)/i;
-    const hideWallet = !args.keep_wallet;
-    const POP = ["commonPopup", "commonPopup_dynamic", "floatLayer", "equityTips", "equityWindows", "equityFloatLayer", "page_tips", "page_windows", "vpage_windows", "freqCardInfoList", "lottieFatigue", "lottieFatigueInfo", "sidebarXview", "dialogXview", "tipsXview", "newPlusBlackCard", "plusBlackCard", "studentCard", "titleBarIconBubble", "titleBarIconBubbleHeadGp", "serviceStripInfo"];
-    const TN = ["bigSaleFloor", "newBigSaleFloor", "conciseBigSaleFloor", "cardList", "cardListStatic", "giftInfo", "lottieList", "lottieFatigue", "redDotList", "bannerList", "tipsInfo", "newsInfo", "concisePlusInfo"];
-    if (hideWallet) TN.push("walletList");
-    let ch = false;
-    const isWalletFloor = (f) => {
-      const mid = String(f.mId || ""), rid = String(f.refId || "");
-      if (WALLET_FLOORS.has(mid) || WALLET_FLOORS.has(rid)) return true;
-      const tc = (f.data && f.data.tnConfig) || f.tnConfig;
-      if (tc && typeof tc === "object" && (WALLET_TPL_RE.test(String(tc.templateId || "")) || WALLET_TPL_RE.test(String(tc.url || "")))) return true;
-      return false;
-    };
-    const clean = (floors) => {
-      if (!Array.isArray(floors)) return floors;
-      const out = [];
-      for (const f of floors) {
-        if (!f || typeof f !== "object") continue;
-        if (DROP.has(String(f.mId || "")) || DROP.has(String(f.refId || ""))) { ch = true; continue; }
-        if (hideWallet && isWalletFloor(f)) { ch = true; continue; }
-        const d = f.data;
-        if (d && typeof d === "object") {
-          if (del(d, POP)) ch = true;
-          if (Array.isArray(d.commonTips) && d.commonTips.length) { d.commonTips = []; ch = true; }
-          if (Array.isArray(d.commonWindows) && d.commonWindows.length) { d.commonWindows = []; ch = true; }
-          if (d.commentRemindInfo && Array.isArray(d.commentRemindInfo.infos) && d.commentRemindInfo.infos.length) { d.commentRemindInfo.infos = []; ch = true; }
-          const td = d.tnData;
-          if (td && typeof td === "object") {
-            // v22：订单栏下面的「去评价」条，16.2 挂在订单楼层的 tnData 里（服务器没东西可提醒时回的就是 infos: []）
-            if (td.commentRemindInfo && Array.isArray(td.commentRemindInfo.infos) && td.commentRemindInfo.infos.length) { td.commentRemindInfo.infos = []; ch = true; }
-            if (del(td, TN)) ch = true;
-            if (hideWallet && filt(td, "nodes", (n) => !(n && Array.isArray(n.walletList)))) ch = true;
-            // v11：资产栏里的「秒送」券入口
-            if (filt(td, "equityList", (q) => !(q && q.functionId === "couponMiaoSong"))) ch = true;
-          }
-          // v11：右上角「设置」上冒出来的「工具」气泡
-          const nav = d.topNavigationBar;
-          if (nav && Array.isArray(nav.settingInfos)) for (const s of nav.settingInfos) if (s && s.redDot && s.redDot.bubbleText) { delete s.redDot; ch = true; }
-        }
-        out.push(f);
-      }
-      return out;
-    };
-    if (Array.isArray(obj.floors)) obj.floors = clean(obj.floors);
-    if (obj.others && Array.isArray(obj.others.floors)) obj.others.floors = clean(obj.others.floors);
-    if (del(obj, ["titleBarIconBubble", "titleBarIconBubbleHeadGp", "equityTips", "equityWindows", "equityFloatLayer"])) ch = true;
-    return ch;
-  }
-
-  // 设置页：最上面加「去广告设置」入口；头像卡片里「我的生活 · 重要的人…」去掉
-  function myjdSet(obj) {
-    if (!Array.isArray(obj.floors)) return false;
-    let ch = false;
-    const menu = obj.floors.find((f) => f && f.data && Array.isArray(f.data.nodes) && f.data.nodes.some((n) => n && n.functionId === "tongyong")) ||
-      obj.floors.find((f) => f && f.tnConfig && /setting_menu/.test(String(f.tnConfig.templateId || "")) && f.data && Array.isArray(f.data.nodes));
-    if (menu && !menu.data.nodes.some((n) => n && n.functionId === "jdpureSetting")) {
-      const ref = menu.data.nodes.find((n) => n && n.functionId === "tongyong") || menu.data.nodes[0] || {};
-      menu.data.nodes.unshift({
-        functionId: "jdpureSetting", icon: ref.icon || "", iconDark: ref.iconDark || ref.icon || "",
-        title: { color: (ref.title && ref.title.color) || "#2e2e2e", value: "去广告设置" },
-        subtitle: { color: (ref.subtitle && ref.subtitle.color) || "#848484", value: "JDPure 模块开关" },
-        showRedDot: 0, redDotType: 0, updateRedDotTime: 0, jumpStyle: 1,
-        jumpInfo: { jumpType: 1, needLogin: 0, jumpUrl: "https://pro.m.jd.com/jdpure/settings" }
-      });
-      ch = true;
-    }
-    for (const f of obj.floors) {
-      const nodes = f && f.data && Array.isArray(f.data.nodes) ? f.data.nodes : [];
-      for (const n of nodes) if (n && typeof n === "object" && "lifeInfo" in n) { delete n.lifeInfo; ch = true; }
-    }
-    return ch;
-  }
-
-  // 「逛」页只留「关注」分栏（底栏「逛」本身是主程序写死的，去不掉）
-  function discovery(obj) {
-    if (!Array.isArray(obj.indexBanner)) return false;
-    const kept = obj.indexBanner.filter((b) => b && String(b.title || "").trim() === "关注");
-    if (!kept.length || kept.length === obj.indexBanner.length) return false;
-    kept[0].redPointStatus = 0;
-    obj.indexBanner = kept; obj.defaultTabId = String(kept[0].id); obj.redShowTabId = "";
-    return true;
-  }
-  function newCustomerHb(obj) {
-    const d = obj.data;
-    if (!d || typeof d !== "object") return false;
-    del(d, ["popAlertInfo", "popSignInfo", "flipDownInfo", "layerConfigInfo", "layerGoldCoinCapsuleInfo", "newCustomerSignPopInfo", "popTipInfo", "guideDto", "interactiveInfoParam"]);
-    d.isShow = 0; d.popHb = "0"; d.floatType = 0; d.desktopWidgetFlag = false;
-    return true;
-  }
-
-  // v11：搜索页底部「京东热榜 / 今日热搜 / 数码极客…」榜单（京东和秒送的搜索页都是这个接口），「搜索发现」不动
-  function hotSearchTerms(obj) {
-    if (!Array.isArray(obj.data) || !obj.data.length) return false;
-    obj.data = [];
-    return true;
-  }
-
-  // v13：从 JSON 文本里剪掉 "key":{...}（连同一个逗号），只认对象值；找不到或结构不对就原样返回。
-  //      商品页底部「您有 1 个红包即将过期，快去使用吧」黄条 = tnOverlayDataMap.BottomTipBar
-  function cutKey(text, key) {
-    const m = new RegExp('"' + key + '"\\s*:\\s*\\{').exec(text);
-    if (!m) return text;
-    let i = m.index + m[0].length, depth = 1, inStr = false;
-    for (; i < text.length && depth; i++) {
-      const ch = text.charCodeAt(i);
-      if (inStr) { if (ch === 92) i++; else if (ch === 34) inStr = false; }
-      else if (ch === 34) inStr = true;
-      else if (ch === 123) depth++;
-      else if (ch === 125) depth--;
-    }
-    if (depth) return text;
-    let a = m.index, b = i;
-    let j = b; while (j < text.length && /\s/.test(text[j])) j++;
-    if (text[j] === ",") b = j + 1;
-    else { let k = a - 1; while (k >= 0 && /\s/.test(text[k])) k--; if (text[k] === ",") a = k; else if (!(text[k] === "{" && text[j] === "}")) return text; }
-    return text.slice(0, a) + text.slice(b);
-  }
-  // v13：商品页右上角分享键上冒出来的「领福利」气泡（分享裂变活动），分享本身不受影响
-  function shareBubble(obj) {
-    const d = obj.data;
-    if (!d || typeof d !== "object" || !d.bubbleTextContent) return false;
-    d.bubbleTextContent = ""; d.redDotStatus = 0; d.hitActivity = false; d.isHitActivity = false;
-    return true;
-  }
-
-  // v20：订单列表每单下面的引导横条（领购物券、PLUS 权益兑换），按订单号挂在 data.guide 里，整张清空；订单本身和按钮不在这个接口里
-  function orderListGuide(obj) {
-    const d = obj.data;
-    if (!d || typeof d !== "object" || !d.guide || typeof d.guide !== "object" || !Object.keys(d.guide).length) return false;
-    d.guide = {};
-    return true;
-  }
-
-  // 秒送页（hours_home）
-  function hoursHome(obj) {
-    const r = obj.result;
-    if (!r) return false;
-    let ch = false;
-    const sf = r.config && r.config.searchFloor;
-    if (sf && Array.isArray(sf.data)) for (const s of sf.data) if (s && "searchWords" in s) { delete s.searchWords; ch = true; }
-    // 顶部图标（floorStyle 37）和运营标签横条整排去掉；v22：京东 App 里设置页打开「秒送 · 保留顶部两排按钮」时这两样都留着（京东外卖 App 不受开关影响）
-    const keepTop = !!args.ms_keep_ziti && !/JDWaimai/i.test(ua);
-    if (filt(r, "data", (x) => x && (keepTop || (String(x.floorStyle) !== "37" && !(x.tnConfigVO && x.tnConfigVO.businessCode === "nearby_HourlyGo_Operation_Tags"))) && !isAd(x))) ch = true;
-    // v11：独立秒送页顶部「常点 · 首页 · 购物」去掉「常点」
-    const tt = r.config && r.config.topTabFloor;
-    if (tt && Array.isArray(tt.data) && tt.data.length > 1) {
-      const kept = tt.data.filter((t) => !(t && String(t.tabName || t.name || "").trim() === "常点"));
-      if (kept.length && kept.length !== tt.data.length) {
-        if (!kept.some((t) => t && t.selectFlag)) { const home = kept.find((t) => t && String(t.tabName) === "首页"); if (home && "selectFlag" in home) home.selectFlag = 1; }
-        tt.data = kept; ch = true;
-      }
-    }
-    return ch;
-  }
-  // 外卖首页信息流（hours_feeds_xxxx）
-  function hoursFeeds(obj) {
-    const r = obj.result;
-    if (!r) return false;
-    let ch = false;
-    // 「钓个外卖 · 再享6折 · 领券中心 · 签到领券」横条（92 / Operation_Tags）、「超级补贴」（38 / HotProductFloor）
-    // v21：设置页的两个开关打开时，对应那层不算要去的（下面只对京东 App 删，京东外卖 App 这两层一直保留）
-    const keepZiti = !!args.ms_keep_ziti, keepButie = !!args.ms_keep_butie;
-    const isAdFloor = (x) => {
-      const bc = String((x && x.tnConfigVO && x.tnConfigVO.businessCode) || "");
-      if (!x) return false;
-      if (bc === "HourlyGo_HotProductFloor") return !keepButie;
-      return (String(x.floorStyle) === "92" || bc === "nearby_HourlyGo_Operation_Tags") && !keepZiti;
-    };
-    // v16：京东外卖 App 里这两层原样保留（删空会让筛选栏盖住第一家店，留空壳又多一条白条）；京东 App 的秒送页照旧去掉
-    const hcf = r.homeChannelFloorVOS;
-    if (!/JDWaimai/i.test(ua) && Array.isArray(hcf) && hcf.some(isAdFloor)) {
-      r.homeChannelFloorVOS = hcf.filter((x) => x && !isAdFloor(x));
-      ch = true;
-    }
-    // v11：插在店铺中间的横幅（今日特价 / 偏好助手 = type 220 CMS_Banner）、超市穿插（type 210 Retail_Hot_Products）
-    if (Array.isArray(r.feedsDataList)) {
-      for (const tab of r.feedsDataList) {
-        if (!tab || !Array.isArray(tab.feedsDataVOList)) continue;
-        const before = tab.feedsDataVOList.length;
-        const kept = tab.feedsDataVOList.filter(isStoreItem);
-        if (kept.length && kept.length !== before) {
-          tab.feedsDataVOList = kept;
-          if ("feedsTabDataSize" in tab) tab.feedsTabDataSize = typeof tab.feedsTabDataSize === "number" ? kept.length : String(kept.length); // 条数和列表对上（原来是字符串）
-          ch = true;
-        }
-      }
-    }
-    return ch;
-  }
-  // 店铺流里插播的横幅（今日特价 / 偏好助手 = CMS_Banner）、超市穿插（Retail_Hot_Products）
-  function isStoreItem(x) {
-    return !!x && !/^HourlyGo_(?:CMS_Banner|Retail_Hot_Products\w*)$/.test(String((x.tnConfigVO && x.tnConfigVO.businessCode) || ""));
-  }
-  // v12：往下滑翻页（hours_feeds_page，第 2 页起）同样去插播；feedsTabDataSize 是累计条数，删几条就减几条
-  function hoursFeedsPage(obj) {
-    const r = obj.result;
-    if (!r || !Array.isArray(r.data)) return false;
-    const kept = r.data.filter(isStoreItem);
-    const n = r.data.length - kept.length;
-    if (!n || !kept.length) return false;
-    r.data = kept;
-    if (r.feedsTabDataSize != null && !isNaN(Number(r.feedsTabDataSize))) {
-      const v = Math.max(0, Number(r.feedsTabDataSize) - n);
-      r.feedsTabDataSize = typeof r.feedsTabDataSize === "number" ? v : String(v);
-    }
-    return true;
-  }
-  function wmHome(obj) {
-    if (!Array.isArray(obj.floors)) return false;
-    // v12：「每日赚钱 · 超级月卡 · 领券中心 · 亲密卡 · 签到领券」那一排 = newIconfloorTN
-    const keepWallet = !!args.keep_wallet;
-    const isWmWallet = (f) => f.mId === "newWalletIdFloor" || f.refId === "newWalletIdFloor" || /walletFloor|threeInOneFloor|simpleCardFloor/i.test(String((f.data && f.data.tnConfig && f.data.tnConfig.templateId) || ""));
-    obj.floors = obj.floors.filter((f) => f && (keepWallet || !isWmWallet(f)) && f.mId !== "recommendfloor" && f.refId !== "newIconfloorTN");
-    const TNW = keepWallet ? ["newsInfo", "cardList", "cardListStatic"] : ["newsInfo", "cardList", "cardListStatic", "walletList"];
-    for (const f of obj.floors) if (f.data && f.data.tnData) del(f.data.tnData, TNW);
-    return true;
-  }
-  function dianping(obj) {
-    const d = obj.data;
-    if (!d || !(d.tabList || d.searchDTO || d.wishlistDTO)) return false;
-    let ch = false;
-    if (d.searchDTO && del(d.searchDTO, ["searchWords"])) ch = true;
-    if (d.wishlistDTO && del(d.wishlistDTO, ["bubbleTip"])) ch = true;
-    if (Array.isArray(d.tabList)) {
-      d.tabList = d.tabList.filter((t) => t && (t.code === "recommendation" || t.code === "find_food")).map((t) => {
-        if (t.code === "recommendation" && Array.isArray(t.dpHomeFeedTabResultDTOList)) t.dpHomeFeedTabResultDTOList = t.dpHomeFeedTabResultDTOList.slice(0, 2);
-        t.dpHomeBannerResultDTOList = [];
-        return t;
-      });
-      ch = true;
-    }
-    return ch;
-  }
-  function tabHomeInfo(obj) { return obj.result ? del(obj.result, ["iconInfo", "roofTop"]) : false; }
-  function floorDataForColor(obj) {
-    if (!obj.CHANNEL_FLOOR_RES || !obj.CHANNEL_FLOOR_RES.itemDataMap) return false;
-    obj.CHANNEL_FLOOR_RES.itemDataMap = {};
-    return true;
-  }
-
-  // ───────────────────────── 本地设置页 ─────────────────────────
-  // 京东「设置 → 去广告设置」打开 https://pro.m.jd.com/jdpure/settings：请求阶段直接返回页面，不连京东服务器；
-  // 保存 POST /jdpure/save 写进 Surge 本地存储 JDPure_settings，/jdpure/reset 删掉它，回到模块参数
-  function settingsPage() {
-    const ITEMS = [
-      { k: "top_keep_tejia", n: "首页顶栏保留「特价」", d: "关掉就没有特价页" },
-      { k: "top_keep_new", n: "首页顶栏保留「新品」" },
-      { k: "keep_wallet", n: "「我的」页保留钱包", d: "白条、金条、银行卡、钱包那一栏，京东和京东外卖都算" },
-      { k: "ms_keep_ziti", n: "秒送 · 保留顶部两排按钮", d: "自营秒送、外卖、超市秒送、咖啡奶茶、买药秒送，京东旅行、自提、领券中心…那两排；只管京东 App" },
-      { k: "ms_keep_butie", n: "秒送 · 保留超级补贴", d: "秒送页的「超级补贴」商品楼层；只管京东 App（京东外卖 App 本来就留着）" }
-    ];
-    const reply = (status, type, b) => echo(status, { "Content-Type": type, "Cache-Control": "no-store, no-cache, must-revalidate" }, b);
-    const readReqJson = () => {
-      if (!$request) return null;
-      let raw = typeof $request.body === "string" ? $request.body : "";
-      if (!raw && $request.bodyBytes) {
-        try {
-          const u8 = $request.bodyBytes instanceof Uint8Array ? $request.bodyBytes : new Uint8Array($request.bodyBytes);
-          if (typeof TextDecoder !== "undefined") raw = new TextDecoder("utf-8").decode(u8);
-          else { let s = ""; for (let i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]); raw = decodeURIComponent(escape(s)); }
-        } catch (_) { raw = ""; }
-      }
-      if (!raw) return null;
-      try { const o = JSON.parse(raw); return o && typeof o === "object" ? o : null; } catch (_) { return null; }
-    };
-    if (/\/jdpure\/save(?:\?|$)/.test(url)) {
-      const inc = readReqJson() || {};
-      const qIdx = url.indexOf("?");
-      if (qIdx >= 0) {
-        for (const pair of url.slice(qIdx + 1).split("&")) {
-          const eq = pair.indexOf("=");
-          if (eq <= 0) continue;
-          let k = pair.slice(0, eq), v = pair.slice(eq + 1);
-          try { k = decodeURIComponent(k); v = decodeURIComponent(v); } catch (_) {}
-          if (k && v !== "") inc[k] = Number(v) ? 1 : 0;
-        }
-      }
-      const clean = {};
-      for (const it of ITEMS) if (it.k in inc) clean[it.k] = Number(inc[it.k]) ? 1 : 0;
-      if (!Object.keys(clean).length) return reply(400, "application/json", '{"ok":false}');
-      const payload = JSON.stringify(clean);
-      writeStore(payload, SETTINGS_KEY);
-      let ok = true;
-      if (store) {
-        try {
-          const check = JSON.parse(readStore(SETTINGS_KEY) || "null");
-          ok = !!check && ITEMS.every((it) => !(it.k in clean) || Number(check[it.k]) === clean[it.k]);
-        } catch (_) { ok = false; }
-      }
-      return reply(ok ? 200 : 400, "application/json", JSON.stringify({ ok, cur: clean }));
-    }
-    if (/\/jdpure\/reset(?:\?|$)/.test(url)) { writeStore(null, SETTINGS_KEY); return reply(200, "application/json", '{"ok":true}'); }
-    const data = JSON.stringify({ items: ITEMS, cur: args, saved: !!saved }).replace(/</g, "\\u003c");
-    const html = '<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>去广告设置</title><style>' +
-      ':root{--bg:#f2f2f7;--card:#fff;--fg:#1c1c1e;--sub:#8e8e93;--line:#e5e5ea;--acc:#ff3b30}' +
-      '@media(prefers-color-scheme:dark){:root{--bg:#000;--card:#1c1c1e;--fg:#f2f2f7;--line:#38383a}}' +
-      '*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}body{margin:0;background:var(--bg);color:var(--fg);font:16px -apple-system,"PingFang SC",sans-serif;padding:12px 16px calc(96px + env(safe-area-inset-bottom))}' +
-      '.card{background:var(--card);border-radius:12px;overflow:hidden;margin-top:8px}.row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 16px;border-top:1px solid var(--line)}.row:first-child{border-top:0}' +
-      '.d{font-size:12px;color:var(--sub);margin-top:3px}.sw{position:relative;width:51px;height:31px;flex:none}.sw input{display:none}' +
-      '.sw i{position:absolute;inset:0;border-radius:31px;background:var(--line)}.sw i:after{content:"";position:absolute;left:2px;top:2px;width:27px;height:27px;border-radius:50%;background:#fff;box-shadow:0 2px 4px rgba(0,0,0,.2);transition:transform .15s}' +
-      '.sw input:checked+i{background:#34c759}.sw input:checked+i:after{transform:translateX(20px)}' +
-      '.bar{position:fixed;left:0;right:0;bottom:0;display:flex;gap:10px;padding:10px 16px calc(10px + env(safe-area-inset-bottom));background:var(--bg)}' +
-      '.bar button{flex:1;height:46px;border:0;border-radius:12px;font-size:16px;font-weight:600;white-space:nowrap}.save{background:var(--acc);color:#fff}.reset{background:var(--card);color:var(--fg)}' +
-      '.note{font-size:12px;color:var(--sub);margin:8px 4px}#toast{position:fixed;left:50%;top:40%;transform:translateX(-50%);background:rgba(0,0,0,.8);color:#fff;padding:10px 18px;border-radius:10px;font-size:14px;display:none}' +
-      '</style></head><body><div class="note" id="src"></div><div class="card" id="app"></div>' +
-      '<div class="note">首页底栏左边的 AI 助手「东东」：在京东「我的 → 设置 → 通用」里关掉「APP底部AI入口」就没了（模块改不了它）。<br>其余去广告功能一直开着。保存后把京东划掉重新打开生效；点「恢复默认」全部回到默认。</div>' +
-      '<div class="bar"><button class="reset" id="reset">恢复默认</button><button class="save" id="save">保存</button></div><div id="toast"></div>' +
-      '<script>var D=' + data + ';var V={};var CBS={};D.items.forEach(function(it){V[it.k]=D.cur[it.k]?1:0});' +
-      'var src=document.getElementById("src");src.textContent=D.saved?"当前用的是这里保存过的设置":"当前用的是默认设置";' +
-      'var app=document.getElementById("app");D.items.forEach(function(it){var r=document.createElement("div");r.className="row";' +
-      'var t=document.createElement("div");t.textContent=it.n;if(it.d){var s=document.createElement("div");s.className="d";s.textContent=it.d;t.appendChild(s)}r.appendChild(t);' +
-      'var l=document.createElement("label");l.className="sw";var cb=document.createElement("input");cb.type="checkbox";cb.checked=!!V[it.k];CBS[it.k]=cb;cb.onchange=function(){V[it.k]=cb.checked?1:0};' +
-      'l.appendChild(cb);l.appendChild(document.createElement("i"));r.appendChild(l);app.appendChild(r)});' +
-      'function toast(m){var t=document.getElementById("toast");t.textContent=m;t.style.display="block";setTimeout(function(){t.style.display="none"},1600)}' +
-      'document.getElementById("save").onclick=function(){D.items.forEach(function(it){if(CBS[it.k])V[it.k]=CBS[it.k].checked?1:0});var qs=D.items.map(function(it){return encodeURIComponent(it.k)+"="+(V[it.k]?1:0)}).join("&")+"&_t="+Date.now();fetch("/jdpure/save?"+qs,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(V)}).then(function(r){return r.json()}).then(function(j){if(j&&j.ok){if(j.cur)D.items.forEach(function(it){if(it.k in j.cur){V[it.k]=j.cur[it.k]?1:0;if(CBS[it.k])CBS[it.k].checked=!!V[it.k]}});toast("已保存，重开京东生效");src.textContent="当前用的是这里保存过的设置"}else{toast("保存失败")}}).catch(function(){toast("保存失败：代理软件没接住请求")})};' +
-      'var armed=0;document.getElementById("reset").onclick=function(){var b=this;if(!armed){armed=1;b.textContent="再点一次确认";setTimeout(function(){armed=0;b.textContent="恢复默认"},2500);return}fetch("/jdpure/reset?_t="+Date.now()).then(function(r){return r.json()}).then(function(j){if(j&&j.ok){toast("已恢复默认，重开京东生效");setTimeout(function(){location.replace("/jdpure/settings?_t="+Date.now())},700)}else{toast("恢复默认失败")}}).catch(function(){toast("恢复默认失败：代理软件没接住请求")})};' +
-      '</script></body></html>';
-    return reply(200, "text/html; charset=utf-8", html);
-  }
-}
-try { jdpure(); } catch (_) { $done({}); }

```
</details>
- 处理 res/parsed/Hey-sayiwanna/js/JDPure.v24.js · 删除成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,1339 +0,0 @@
-// JDPure.v24.js — 京东 16.2+ / 京东外卖 界面精简与去广告脚本 (Hey-sayiwanna)
-// v24（模块 v23）：编辑参数全部去掉，开关只认 App 里「我的 → 设置 → 去广告设置」保存的值，没保存过就用默认值（和以前参数的默认值一样）；
-//      页面处理和 v23 完全一样，一处没动
-// v23：「我的」页资产栏（优惠券 / 京豆 / 红包 / E 卡）下面的「礼遇有你 · 超级18 · 12期免息」大促横幅去掉（资产楼层 tnData.bigSaleFloor，
-//      没有大促时服务器本来就不带这一项）；首页 welcomeHome 的 futureFloorList 清空：它让 App 在后台把以后要用的首页视频整段预下载
-//      （实测一打开首页就后台下了 21.7 MB、持续 24 秒，正好和刷商品流抢网速），清空后到时候用到再现拉
-// v22：「秒送 · 保留自提横条」改成「秒送 · 保留顶部两排按钮」：打开后京东 App 秒送页顶部「自营秒送 · 外卖 · 超市秒送…自提 · 领券中心…」两排按钮
-//      （hours_home 的 floorStyle 37）连同运营标签横条一起保留（实测这个账号的秒送页根本没有单独的「自提更省」横条，自提在按钮里）；
-//      两个秒送开关只管京东 App，京东外卖 App 不管开没开都和 v20 一样；
-//      「我的」页订单栏下面的「外卖口味如何？发表评价分享购物体验 · 去评价」条（订单楼层 tnData.commentRemindInfo）去掉
-// v21：「去广告设置」页新增两个开关（只在设置页里，不进模块参数，默认关 = 和 v20 一样）：
-//      秒送 · 保留自提横条：秒送页「自提更省 · 领券中心 · 签到领豆」那一排（hours_home / hours_feeds 的 Operation_Tags、floorStyle 92）原样保留；
-//      秒送 · 保留超级补贴：秒送页「超级补贴」楼层（hours_feeds 的 HourlyGo_HotProductFloor）原样保留；其余净化一概不变
-// v20：订单列表每单下面的「恭喜您获得 x 元京东购物券 · 去领券」「PLUS 京东家政保洁服务免费兑换 · 解锁权益」横条去掉（queryListAsyncInfo 的 guide）；
-//      撤掉 v19 的「去掉首页东东」开关：实测删掉底栏配置里的东东没用，它由京东自己的「我的 → 设置 → 通用 → APP底部AI入口」开关控制，设置页里写了说明
-// v19：订单页顶部「送您 500 元个人补贴金」横幅本地回空（obtainBffGrowingInfo）；首页商品流接口改名 uniformRecommend9c，跟上，「惊喜优惠券」等卡片照旧去掉；
-//      提速省内存：basicConfig（约 750 KB）不再整包解析再生成，只把要改的十来个小段取出来改完原样拼回；其他页的商品流（订单页、商品页下面的推荐）不解析直接放行
-// v18（钱包开关修复）：补齐京东 16.2 新架构三合一钱包楼层（threeInOneFloor_v26 / jdmine_threeInOneFloor_v26）识别与本地楼层缓存关闭；
-//      设置页保存与恢复默认改为 URL 参数 + 请求体双通道（兼容 QX bodyBytes 与 echo-response）并校验读写回显，彻底解决钱包开了关不掉的问题
-// v18（含 Loon 兼容）：新增 Loon 插件（JDPure.plugin）与 Quantumult X 原生兼容：支持 Loon 的对象型 $argument 开关绑定、$loon 平台识别与 $persistentStore.write(null, key) 标准重置删除；Surge 与 Quantumult X 行为不变
-// v18：同一份脚本兼容 Quantumult X（JDPure.qx.conf）：本地存储走 $prefs，设置页 / 本地应答按 QX 的 $done 格式返回；
-//      Surge 里 Map Local 本地应答的几个弹窗 / 角标 / 搜索框推广接口，QX 里改由本脚本按同样内容应答。Surge 下行为不变
-// v17：新增开关「我的页保留钱包」（默认关）：打开后京东「我的」的钱包栏（白条 / 金条 / 银行卡 / 钱包）和京东外卖「我的」的钱包楼层原样保留
-// v16：京东外卖 App 首页顶部「钓个外卖」横条和「超级补贴」恢复原样（v15 的空楼层占位会多出一条白条），京东 App 秒送页照旧去掉
-// v15：修京东外卖 App 首页第一家店被筛选栏盖住（外卖首页顶部楼层删空后 App 排版算错，现在留一个内容为空的楼层占位）
-// v14：新品页连分页懒加载的楼层也一起藏（页面数据里的 paginationFlrs 名单）；外卖首页 / 翻页、搜索热榜先看有没有要去的东西，没有就不解析；
-//      模块里把商品曝光 / 广告点击上报（sh.jd.com、ccc-x.jd.com）本地回成功，jddebug.com 探测域名直接解析到 0.0.0.0，不再等 DNS 超时
-// v13：商品页去底部「您有 1 个红包即将过期」黄条（wareBusiness 的 BottomTipBar）和分享键上的「领福利」气泡（queryWechatDomainActivity_jsf）；
-//      新品页改成「只藏不删」：v12 把楼层从页面数据里删掉，和服务器先渲染好的页面对不上，商品流顶上的分类就只剩文字了；
-//      现在页面数据只去悬浮广告，其余楼层用样式藏起来；秒送购物页去右下角「下单返现」悬浮窗；
-//      商品详情请求去掉 available-dictionary 头（模块里），服务器就不会回 Surge 解不开的字典压缩（dcb），脚本才处理得到
-// v12：外卖「我的」去「每日赚钱 · 超级月卡 · 领券中心 · 亲密卡 · 签到领券」一排；
-//      首页顶栏「特价」「新品」直接打开商品页，不再套多分栏容器（顶部「推荐 / 特价二手」「新品推荐 / 新奇集市…」那排没了）；
-//      新品页只留商品流，去掉新发布 / 十点抢新 / 尖货抽签 / 天天领红包和悬浮广告；
-//      秒送翻页接口 hours_feeds_page 也去插播横幅；
-//      试关京东私有加密通道（basicConfig JDCronet 开关）：外卖往下滑时翻页请求先走私有通道被拒、要等十来秒才改走 HTTPS，就是「加载中」卡住的原因
-// v11：只剩两个开关（顶栏保留「特价」「新品」），首页图标、特价分栏、搜索热榜、秒送常点 / 购物页图标 / 外卖横条全去，按 functionId 分发
-// 整个脚本包在 try 里：任何意外都直接放行原响应，绝不让 Surge 干等到超时（那样 App 会卡住）
-function jdpure() {
-  const url = ($request && $request.url) || "";
-  const ua = (() => {
-    const h = ($request && $request.headers) || {};
-    for (const k of Object.keys(h))
-      if (k.toLowerCase() === "user-agent") return String(h[k]);
-    return "";
-  })();
-
-  // 1. 开关：默认值 → 京东「我的 → 设置 → 去广告设置」里保存的值
-  const args = {
-    top_keep_tejia: 1,
-    top_keep_new: 0,
-    keep_wallet: 0,
-    ms_keep_ziti: 0,
-    ms_keep_butie: 0
-  };
-  const IS_LOON = typeof $loon !== "undefined";
-  const IS_QX = !IS_LOON && (typeof $task !== "undefined" || (typeof $prefs !==
-    "undefined" && typeof $persistentStore === "undefined"));
-  const store = typeof $persistentStore !== "undefined" ? {
-    read: (k) => $persistentStore.read(k),
-    write: (v, k) => $persistentStore.write(v === "" || v == null ? null :
-      String(v), k)
-  } : typeof $prefs !== "undefined" ? {
-    read: (k) => $prefs.valueForKey(k),
-    write: (v, k) => {
-      if (v === "" || v == null) {
-        try {
-          $prefs.setValueForKey("", k);
-        } catch (_) {}
-        try {
-          return $prefs.removeValueForKey(k);
-        } catch (_) {
-          return true;
-        }
-      }
-      return $prefs.setValueForKey(String(v), k);
-    }
-  } : null;
-  // 本地应答：Surge / Loon 用 {response:{status:200}}，QX 的 script-echo-response 用 {status:"HTTP/1.1 200 OK"}
-  const STATUS_TEXT = {
-    200: "OK",
-    400: "Bad Request"
-  };
-  const echo = (status, headers, b) => IS_QX ?
-    $done({
-      status: "HTTP/1.1 " + status + " " + (STATUS_TEXT[status] || "OK"),
-      headers,
-      body: b
-    }) :
-    $done({
-      response: {
-        status,
-        headers,
-        body: b
-      }
-    });
-  const readStore = (k) => {
-    try {
-      return store ? store.read(k) : null;
-    } catch (_) {
-      return null;
-    }
-  };
-  const writeStore = (v, k) => {
-    try {
-      if (store) store.write(v, k);
-    } catch (_) {}
-  };
-  const SETTINGS_KEY = "JDPure_settings";
-  let saved = null;
-  try {
-    const raw = readStore(SETTINGS_KEY);
-    if (raw) saved = JSON.parse(raw);
-  } catch (_) {
-    saved = null;
-  }
-  if (saved && typeof saved === "object")
-    for (const k of Object.keys(args))
-      if (k in saved) args[k] = Number(saved[k]) ? 1 : 0;
-
-  // 2. 请求阶段：本地设置页；以及（QX 用）Surge 里由 Map Local 本地应答的几个接口
-  if (typeof $response === "undefined") {
-    if (/^https?:\/\/pro\.m\.jd\.com\/jdpure\//.test(url))
-return settingsPage();
-    const lm = url.match(/[?&]functionId=([^&#]+)/);
-    const lfid = lm ? lm[1] : "";
-    const LOCAL = [
-      [/^(?:queryPagePopWindow|babelGetGuideTips|getWidgetV\d+|stationPullService|pendant|videoRedPacket|hourOrder_entrance_bubble|discoverCorner\w*|bottomNavigationCorner\w*)$/,
-        '{"code":"0","subCode":"0","isShow":"0","msg":"success","result":{},"success":true}'
-      ],
-      [/^cornerCarousel$/,
-        '{"code":"0","bizCode":"0","message":"success","data":{"cornerInfoList":[]}}'
-      ],
-      [/^getBubbleInfo$/, '{"code":"0","result":[]}'],
-      [/^searchBoxWord$/, '{"code":"0","data":[],"list":[]}'],
-      [/^search_recommendRanking$/, '{"code":"0","result":[]}'],
-      [/^cfc_traces$/, '{"result":"请求成功","resultCode":"1"}'],
-      [/^obtainBffGrowingInfo$/,
-        '{"code":0,"data":{"floorList":[]},"success":true,"message":"success"}'
-      ]
-    ];
-    for (const [re, b] of LOCAL)
-      if (re.test(lfid)) return echo(200, {
-        "Content-Type": "application/json"
-      }, b);
-    return $done({});
-  }
-  const body = $response && typeof $response.body === "string" ? $response
-    .body : "";
-  if (body.length < 10) return $done({});
-
-  // 3. H5 活动页（秒送「购物」页 / 新品页）
-  if (
-    /\/mall\/active\/(?:3qiRpDyYgnnYFbuzuTatBgbKdtFr|3ejBfFZtaQMQ4RYpBxHekmm9vyrs)\//
-    .test(url)) return h5Page();
-
-  const m = url.match(/[?&]functionId=([^&#]+)/);
-  let fid = m ? m[1] : "";
-  try {
-    fid = decodeURIComponent(fid);
-  } catch (_) {}
-  // 商品详情（约 200 KB，下单主流程）不整包解析再生成，只把「BottomTipBar」这一段原样剪掉，其余一个字节都不动
-  if (fid === "wareBusiness") {
-    const cut = cutKey(body, "BottomTipBar");
-    return $done(cut === body ? {} : {
-      body: cut
-    });
-  }
-  // v19：basicConfig 约 750 KB，整包解析再生成又慢又占内存（三个大接口同时到时 Surge 容易爆内存），只改要改的那几小段
-  if (fid === "basicConfig") {
-    const out = patchBasicConfig(body);
-    return $done(out === body ? {} : {
-      body: out
-    });
-  }
-  // v19：商品流接口只动首页 / 特价页 / 购物车 / 消息页抽屉，其余（订单页、商品页下面的推荐，常常 200 KB）看一眼就放行，不解析
-  if (/^uniformRecommend/.test(fid) && !/[?&]appid=MessageCenter(?:&|$)/i.test(
-      url)) {
-    const wanted = /^uniformRecommend(?:6|93|9[a-z]?)$/.test(fid) ||
-      (fid === "uniformRecommend" && (body.indexOf("recommend_message_tab") >=
-        0 || (body.indexOf('"userFlagInfo"') >= 0 && body.indexOf(
-          '"isRetry"') >= 0)));
-    if (!wanted) return $done({});
-  }
-  const H = handlers();
-  const handler = (Object.prototype.hasOwnProperty.call(H, fid) && H[fid]) || (
-    /^uniformRecommend/.test(fid) ? recommend : /^hours_feeds_\d+$/.test(
-    fid) ? hoursFeeds : /^queryMessages/.test(fid) ? queryMessages :
-    /^(?:payFinish|getPayFinish)\w*$/.test(fid) ? payFinish :
-    /^(?:dp|dianping)/.test(fid) ? dianping : null);
-  if (!handler) return $done({});
-  // 大响应先看一眼有没有要改的东西，没有就不解析
-  const NEED = {
-    queryWechatDomainActivity_jsf: /bubbleTextContent/,
-    hotSearchTerms: /"rankName"/,
-    hours_feeds_page: /CMS_Banner|Retail_Hot_Products/
-  };
-  const need = NEED[fid] || (/^hours_feeds_\d+$/.test(fid) ?
-    /Operation_Tags|HotProductFloor|CMS_Banner|Retail_Hot_Products|"floorStyle":"?92\b/ :
-    null);
-  if (need && !need.test(body)) return $done({});
-  const c = body.charAt(0) === "{" ? "{" : body.trimStart().charAt(0);
-  if (c !== "{") return $done({});
-  let obj;
-  try {
-    obj = JSON.parse(body);
-  } catch (_) {
-    return $done({});
-  }
-  if (!obj || typeof obj !== "object") return $done({});
-  let changed = false;
-  try {
-    changed = handler(obj) === true;
-  } catch (_) {
-    changed = false;
-  }
-  return $done(changed ? {
-    body: JSON.stringify(obj)
-  } : {});
-
-  // ───────────────────────── H5 页 ─────────────────────────
-  // 页面是服务器先渲染好再由页面脚本接管的，楼层不能从数据里删（删了对不上，样式会乱），只用样式藏：
-  //   购物页：顶部两排图标（class=quickLinks）；新品页：除商品流（providerData 里带 tabList 的那层）以外的楼层（class=module_楼层号）。
-  // 悬浮广告（「下单返现」「赢明星红包」）不在服务器渲染的页面里，可以安全地从数据里去掉
-  function h5Page() {
-    if (body.includes("jdpure-h5")) return $done({});
-    const shop = url.includes("3qiRpDyYgnnYFbuzuTatBgbKdtFr");
-    const hide = shop ? [".quickLinks"] : [];
-    let out = body;
-    const mark = "window.__react_data__ = ";
-    const st = body.indexOf(mark);
-    const a = st < 0 ? -1 : st + mark.length;
-    const b = a < 0 ? -1 : body.indexOf("\n", a);
-    if (b > a) {
-      let raw = body.slice(a, b).trimEnd();
-      const semi = raw.endsWith(";");
-      if (semi) raw = raw.slice(0, -1);
-      let d = null;
-      try {
-        d = JSON.parse(raw);
-      } catch (_) {
-        d = null;
-      }
-      const ad = d && d.activityData;
-      if (ad && Array.isArray(ad.floorList)) {
-        if (!shop) {
-          const isFeed = (f) => f && f.providerData && Array.isArray(f
-            .providerData.tabList);
-          const feed = ad.floorList.find(isFeed);
-          if (feed) {
-            // 页面里已有的楼层 + 分页名单里往下滑才加载的楼层，除了商品流全藏
-            const ids = new Set();
-            for (const f of ad.floorList)
-              if (f && f !== feed && f.moduleId != null) ids.add(String(f
-                .moduleId));
-            try {
-              for (const g of JSON.parse(ad.paginationFlrs || "[]"))
-                if (Array.isArray(g))
-                  for (const id of g) ids.add(String(id));
-            } catch (_) {}
-            ids.delete(String(feed.moduleId));
-            for (const id of ids)
-              if (/^\d+$/.test(id)) hide.push(".module_" + id);
-          }
-        }
-        const isFloat = (f) => f && f.template === "floatLayer";
-        if (ad.floorList.some(isFloat) || (Array.isArray(ad.floatLayerList) &&
-            ad.floatLayerList.length)) {
-          ad.floorList = ad.floorList.filter((f) => !isFloat(f));
-          if (Array.isArray(ad.orderedFloorList)) ad.orderedFloorList = ad
-            .orderedFloorList.filter((f) => !isFloat(f));
-          ad.floatLayerList = [];
-          if ("haveFloatLayer" in ad) ad.haveFloatLayer = false;
-          // 写回同一行；</ 和 U+2028/2029 要转义，不然会截断页面里的 <script>
-          const json = JSON.stringify(d).replace(/<\//g, "<\\/").replace(
-            /\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
-          out = body.slice(0, a) + json + (semi ? ";" : "") + body.slice(b);
-        }
-      }
-    }
-    const i = out.indexOf("</head>");
-    if (hide.length && i > 0) out = out.slice(0, i) + '<style id="jdpure-h5">' +
-      hide.join(",") + "{display:none!important}</style>" + out.slice(i);
-    return $done(out === body ? {} : {
-      body: out
-    });
-  }
-
-  // ───────────────────────── 工具 ─────────────────────────
-  function isAd(it) {
-    if (!it || typeof it !== "object") return false;
-    if (it.isAd === 1 || it.isAd === true || it.isAd === "1" || it.adFlag ===
-      1 || it.adFlag === true || it.adFlag === "1") return true;
-    if (it.ad_info || it.advertInfo || it.adInfo || it.adSource) return true;
-    if (typeof it.clickUrl === "string" &&
-      /(?:jzt|img-x|c-nfa|cm|bdsp(?:-x)?|dsp-x)\.jd\.com|ad\.3\.cn/i.test(it
-        .clickUrl)) return true;
-    return /^(?:recommend_surveyPositive|recommend_surveyProfile|recommend_JDUR_interactive|recommend_ad_\w+)$/i
-      .test(String(it.templateId || it.mId || it.refId || it.floorType || it
-        .moduleId || ""));
-  }
-  // 删掉对象里存在的键，返回是否删过
-  function del(o, keys) {
-    let hit = false;
-    if (o && typeof o === "object")
-      for (const k of keys)
-        if (k in o) {
-          delete o[k];
-          hit = true;
-        }
-    return hit;
-  }
-  // 过滤数组字段，返回是否变了
-  function filt(o, k, keep) {
-    const a = o && o[k];
-    if (!Array.isArray(a)) return false;
-    const b = a.filter(keep);
-    if (b.length === a.length) return false;
-    o[k] = b;
-    return true;
-  }
-  // 特价页的 babelChannel：首页顶栏「特价」链接里带（16.2.0 是 ttt49），处理 welcomeHome 时记下来
-  function isTejia(o) {
-    const cp = o && o.channelPoint;
-    if (!cp || !cp.babelChannel) return false;
-    const ch = String(cp.babelChannel);
-    return ch === "ttt49" || String(readStore("JDPure_tejia_channel") || "")
-      .split(",").includes(ch);
-  }
-
-  // ───────────────────────── 各接口 ─────────────────────────
-  // functionId → 处理函数（函数声明会提升，上面分发时就能用）
-  function handlers() {
-    return {
-      basicConfig,
-      start,
-      queryMessagesV1326: queryMessages,
-      accountButtonV714: accountButton,
-      msgConfig,
-      cart,
-      qryAppBabelFloors: babelFloors,
-      queryUpgradeMultiTab: babelTabs,
-      welcomeHome,
-      payFinish: payFinish,
-      getPayFinish: payFinish,
-      myOrderInfo,
-      deliverLayer,
-      orderTrackBusiness: deliverLayer,
-      personinfoBusiness: personinfo,
-      myjdSetBusiness: myjdSet,
-      jdDiscoveryFloorWithList: discovery,
-      videoHb_newCustomerHbLayer: newCustomerHb,
-      hotSearchTerms,
-      queryWechatDomainActivity_jsf: shareBubble,
-      queryListAsyncInfo: orderListGuide,
-      hours_home: hoursHome,
-      hours_feeds_page: hoursFeedsPage,
-      wmHome,
-      getTabHomeInfo: tabHomeInfo,
-      queryFloorDataForColor: floorDataForColor
-    };
-  }
-
-  // v19：从原文里取出 data 下某个模块的那一小段 JSON，改完原样拼回（只用原生的查找，不逐字扫整包）
-  function sectionRange(text, at) {
-    const start = text.indexOf("{", at);
-    if (start < 0) return null;
-    let i = start + 1,
-      depth = 1,
-      inStr = false;
-    for (; i < text.length && depth; i++) {
-      const ch = text.charCodeAt(i);
-      if (inStr) {
-        if (ch === 92) i++;
-        else if (ch === 34) inStr = false;
-      } else if (ch === 34) inStr = true;
-      else if (ch === 123) depth++;
-      else if (ch === 125) depth--;
-    }
-    return depth ? null : [start, i];
-  }
-
-  function patchBasicConfig(text) {
-    const KEYS = ["JDHttpToolKit", "JDFoundationConfig", "JDReact", "JDCart",
-      "JDSearch", "JDUniformRecommend", "JDMyJd", "JDPersonalTN", "JDMessage",
-      "JDXView", "JDCronet"
-    ];
-    // 回包结构是 {"code","msg","version","data":{…},"traceId","configs","metadata":{…}}，metadata 里有同名的模块（存的是实验编号），
-    // 所以只在 data 这一段里找：data 的结尾就是紧跟着的顶层键（traceId / configs / metadata 里最先出现的那个）
-    const ds = text.indexOf('"data":{');
-    if (ds < 0) return wholeBasicConfig(text);
-    let de = -1;
-    for (const tail of ['},"traceId":', '},"configs":{', '},"metadata":{']) {
-      const p = text.indexOf(tail, ds);
-      if (p > ds && (de < 0 || p < de)) de = p + 1;
-    }
-    if (de < 0) return wholeBasicConfig(text);
-    const found = [];
-    for (const k of KEYS) {
-      // 服务器回的是紧凑 JSON，用原生 indexOf 找（比正则、逐字扫都快得多）
-      const needle = '"' + k + '":{';
-      const at = text.indexOf(needle, ds);
-      if (at < 0 || at >= de) continue;
-      // data 里同名对象出现不止一次，分不清哪个是顶层的：退回老办法整包处理，保证结果和以前一样
-      const again = text.indexOf(needle, at + needle.length);
-      if (again >= 0 && again < de) return wholeBasicConfig(text);
-      const r = sectionRange(text, at + needle.length - 1);
-      if (!r || r[1] > de) return wholeBasicConfig(text);
-      let sub;
-      try {
-        sub = JSON.parse(text.slice(r[0], r[1]));
-      } catch (_) {
-        return wholeBasicConfig(text);
-      }
-      found.push({
-        k,
-        r,
-        sub,
-        before: JSON.stringify(sub)
-      });
-    }
-    if (!found.length) return text;
-    for (let a = 1; a < found.length; a++)
-      for (let b = 0; b < a; b++) {
-        if (found[a].r[0] < found[b].r[1] && found[b].r[0] < found[a].r[1])
-          return wholeBasicConfig(text); // 段落套在一起，不冒险
-      }
-    const d = {};
-    for (const f of found) d[f.k] = f.sub;
-    basicConfig({
-      data: d
-    });
-    // 只拼回真改了的段；从后往前拼，前面的位置不受影响
-    found.sort((x, y) => y.r[0] - x.r[0]);
-    let out = text,
-      changed = false;
-    for (const f of found) {
-      const now = JSON.stringify(d[f.k]);
-      if (now === f.before) continue;
-      out = out.slice(0, f.r[0]) + now + out.slice(f.r[1]);
-      changed = true;
-    }
-    return changed ? out : text;
-  }
-
-  function wholeBasicConfig(text) {
-    let obj;
-    try {
-      obj = JSON.parse(text);
-    } catch (_) {
-      return text;
-    }
-    return obj && typeof obj === "object" && basicConfig(obj) ? JSON.stringify(
-      obj) : text;
-  }
-
-  function basicConfig(obj) {
-    const d = obj.data;
-    if (!d || typeof d !== "object") return false;
-    if (d.JDHttpToolKit && d.JDHttpToolKit.httpdns) {
-      d.JDHttpToolKit.httpdns.httpdns = "0";
-      d.JDHttpToolKit.httpdns.dnsvip = "";
-    }
-    if (d.JDHttpToolKit && d.JDHttpToolKit.dnsvipV6) d.JDHttpToolKit.dnsvipV6
-      .dnsvip_v6 = "";
-    const fc = d.JDFoundationConfig;
-    if (fc && fc.NetworkConfig) {
-      fc.NetworkConfig.encryptTransmission = "0";
-      fc.NetworkConfig.encryptFailedThreshold = 1;
-    }
-    if (fc && fc.PhcEngineConfig) fc.PhcEngineConfig.phcEngineConfig = "0";
-    if (d.JDReact && d.JDReact.JDReactDNS) d.JDReact.JDReactDNS.switch = "0";
-    if (d.JDCart && d.JDCart.requestEncryption) d.JDCart.requestEncryption
-      .isRequestBodyEncrypt = "0";
-    const s = d.JDSearch;
-    if (s && s.couponEncryptBodySwitcher) s.couponEncryptBodySwitcher
-      .shouldOpenEncrypt = "0";
-    if (s && s.searchRequest) s.searchRequest.isEncryptBody =
-    "0"; // 搜索请求不加密，走普通 HTTPS
-    // 消息页底部推荐抽屉（source 101）本地缓存张数改 0，不然接口回空了还显示上次的
-    const cc = d.JDUniformRecommend && d.JDUniformRecommend.cacheCardCount;
-    if (cc && cc.value && typeof cc.value === "object") cc.value["101"] = "0";
-    if (d.JDMyJd && d.JDMyJd.recommendPreloadSwitchV15110) d.JDMyJd
-      .recommendPreloadSwitchV15110.value = "0";
-    const ptn = d.JDPersonalTN;
-    if (ptn && ptn.TNOtherFloorPerfOptKeys) {
-      if (typeof ptn.TNOtherFloorPerfOptKeys === "object") ptn
-        .TNOtherFloorPerfOptKeys.threeInOneFloorCacheOpt = "0";
-      else if (typeof ptn.TNOtherFloorPerfOptKeys === "string" && ptn
-        .TNOtherFloorPerfOptKeys.includes("threeInOneFloorCacheOpt")) {
-        try {
-          const o = JSON.parse(ptn.TNOtherFloorPerfOptKeys);
-          if (o && typeof o === "object") {
-            o.threeInOneFloorCacheOpt = "0";
-            ptn.TNOtherFloorPerfOptKeys = JSON.stringify(o);
-          }
-        } catch (_) {}
-      }
-    }
-    const msg = d.JDMessage;
-    if (msg && msg.socketmonitor) {
-      msg.socketmonitor.isSocketEstablishedAhead = 0;
-      msg.socketmonitor.isSocketReport = 0;
-    }
-    if (msg && msg.pushguide) {
-      msg.pushguide.popUpTimes = "0";
-      msg.pushguide.requestTimes = "0";
-      msg.pushguide.pushDialogStyle4 = "0";
-    }
-    if (d.JDXView && d.JDXView.TejiaTabTip && d.JDXView.TejiaTabTip.config) d
-      .JDXView.TejiaTabTip.config.disable = true;
-    if (d.JDXView && d.JDXView.xviewLaunchReqOptA2) d.JDXView
-      .xviewLaunchReqOptA2.close = 1;
-    // v12：私有加密通道（抓包里首字节 16 5f 58 的连接，模块一直在拦）的开关和走它的接口名单都在 JDCronet 里（加密的），删掉让请求直接走 HTTPS，
-    //      省掉每次启动一百多次被拒的连接，也让秒送翻页不用先失败再等十来秒
-    if (d.JDCronet) del(d.JDCronet, ["enc_switch", "enc_businessTask"]);
-    return true;
-  }
-
-  // 开屏广告
-  function start(obj) {
-    let ch = false;
-    if (Array.isArray(obj.images) && obj.images.length) {
-      obj.images = [];
-      ch = true;
-    }
-    if (Array.isArray(obj.data) && obj.data.length) {
-      obj.data = [];
-      ch = true;
-    }
-    if ("showTimesDaily" in obj && obj.showTimesDaily !== 0) {
-      obj.showTimesDaily = 0;
-      ch = true;
-    }
-    return ch;
-  }
-
-  // 推荐接口：只动首页（9）/ 特价页（93）/ 购物车（6）/ 消息页抽屉（101），商品卡片流（38 等）原样放行
-  function recommend(obj) {
-    if (/[?&]appid=MessageCenter(?:&|$)/i.test(url)) {
-      for (const k of Object.keys(obj)) delete obj[k];
-      Object.assign(obj, {
-        code: "0",
-        hasNext: false,
-        wareInfoList: [],
-        floors: [],
-        data: [],
-        list: []
-      });
-      return true;
-    }
-    if (fid === "uniformRecommend") {
-      // 消息页抽屉：第 1 页带 recommend_message_tab，往下滑的每一页都带 userFlagInfo + isRetry + title（商品卡片流三个都没有）
-      const isMsg = (obj.tabTnInfo && JSON.stringify(obj.tabTnInfo).includes(
-        "recommend_message_tab")) || ("userFlagInfo" in obj && "isRetry" in
-        obj && "title" in obj);
-      if (!isMsg) return false;
-      obj.wareInfoList = [];
-      obj.tabs = [];
-      obj.hasNext = false;
-      delete obj.interactiveTab;
-      return true;
-    }
-    if (fid === "uniformRecommend6") { // 购物车底部「快点来看看」
-      if (!Array.isArray(obj.wareInfoList)) return false;
-      obj.wareInfoList = [];
-      obj.hasNext = false;
-      if ("title" in obj) obj.title = "";
-      if ("dmTitle" in obj) obj.dmTitle = "";
-      return true;
-    }
-    const home = /^uniformRecommend9[a-z]?$/.test(fid),
-      tejia = fid === "uniformRecommend93"; // v19：首页接口改名 uniformRecommend9c
-    if (!home && !tejia) return false;
-    let ch = false;
-    // v11：特价页商品流上面那排分类（推荐 / 特价权益 / 数码 / 休闲食品…31 个）整排去掉，只看「推荐」
-    if (tejia && Array.isArray(obj.tabs) && obj.tabs.length) {
-      obj.tabs = [];
-      delete obj.tabTnInfo;
-      ch = true;
-    }
-    const list = obj.wareInfoList;
-    if (Array.isArray(list) && list.length) {
-      const kept = list.filter((it) => {
-        if (!it || isAd(it)) return false;
-        if (it.isMonetized === true || it.isMonetized === "true" || it
-          .isMonetized === "True") return false;
-        if (String(it.itemType) === "66") return false; // 直播间卡片
-        if (home && String(it.isStoreGoods) === "1")
-      return false; // 首页里的秒送外卖门店商品
-        return true;
-      });
-      if (kept.length && kept.length !== list.length) {
-        obj.wareInfoList = kept;
-        ch = true;
-      }
-      // 首页商品点开走完整商品详情页（去掉 rec_mini 沉浸式卡片跳转）
-      if (home)
-        for (const it of obj.wareInfoList)
-          if (it && it.jumpUrlType === "rec_mini") {
-            delete it.jumpUrlType;
-            delete it.jumpDesUrl;
-            delete it.isJumpApp;
-            ch = true;
-          }
-    }
-    return ch;
-  }
-
-  // 消息页：「优惠」「互动」照常显示，点进去是空的；红点清零，活动日历去掉
-  function queryMessages(obj) {
-    let ch = false;
-    const isPromo = (x) => x && (/^(?:Promotion|Interact)$/.test(String(x
-        .tabName)) || String(x.accountType) === "2" || String(x
-      .accountType) === "12" || x.tabId === "1_2" || x.tabId === "1_12");
-    if (Array.isArray(obj.topTabList)) {
-      for (const p of obj.topTabList.filter(isPromo)) {
-        if (p.bubblesCount || p.redPoint || p.oldBubblesCount || p.oldRedPoint)
-          ch = true;
-        p.bubblesCount = 0;
-        p.oldBubblesCount = 0;
-        p.redPoint = false;
-        p.oldRedPoint = false;
-        if ("msgTitle" in p) p.msgTitle = "";
-      }
-      const cur = typeof obj.index === "number" ? obj.topTabList[obj.index] :
-        null;
-      if (cur && isPromo(cur)) {
-        if (Array.isArray(obj.msgEntityList) && obj.msgEntityList.length) {
-          obj.msgEntityList = [];
-          ch = true;
-        }
-        if (Array.isArray(obj.msgAccountList) && obj.msgAccountList.length) {
-          obj.msgAccountList = [];
-          ch = true;
-        }
-        obj.cursor = null;
-      }
-    }
-    if (obj.activityCard) {
-      obj.activityCard = null;
-      ch = true;
-    }
-    if (obj.harmonyShowTabFeeds === true) {
-      obj.harmonyShowTabFeeds = false;
-      ch = true;
-    }
-    return ch;
-  }
-  // 点进「优惠」时右上角的「权益中心」按钮
-  function accountButton(obj) {
-    if (!Array.isArray(obj.button) || !obj.button.some((b) => b && (
-        /rights\.m\.jd\.com/.test(String(b.landPageUrl || "")) || b.name ===
-        "权益中心"))) return false;
-    obj.button = null;
-    return true;
-  }
-  // 消息页抽屉不吸底、露出高度 0
-  function msgConfig(obj) {
-    const ab = obj.abtestResultMap;
-    let ch = false;
-    if (ab && ab.feedStickyBottom && ab.feedStickyBottom.result && ab
-      .feedStickyBottom.result.hitFeedStickyBottom === "1") {
-      ab.feedStickyBottom.result.hitFeedStickyBottom = "0";
-      ch = true;
-    }
-    if (ab && ab.feedHeightTest && ab.feedHeightTest.result && ab.feedHeightTest
-      .result.feedHeight !== "0") {
-      ab.feedHeightTest.result.feedHeight = "0";
-      ch = true;
-    }
-    return ch;
-  }
-  // 购物车：去「推荐榜单」、优惠福利券卡
-  function cart(obj) {
-    if (!obj.cartInfo || typeof obj.cartInfo !== "object") return false;
-    let ch = del(obj, ["emptyCartRecommendFloor"]);
-    if (obj.coupon && typeof obj.coupon === "object" && obj.coupon.couponId) {
-      delete obj.coupon;
-      ch = true;
-    }
-    if (obj.cartInfo.isShieldBottomRecommFlag === false) {
-      obj.cartInfo.isShieldBottomRecommFlag = true;
-      ch = true;
-    }
-    return ch;
-  }
-
-  // 原生活动页：所有页面去弹出浮层；特价页只留商品流楼层
-  function babelFloors(obj) {
-    let ch = false;
-    if (Array.isArray(obj.floatLayerList) && obj.floatLayerList.length) {
-      obj.floatLayerList = [];
-      ch = true;
-    }
-    if (isTejia(obj) && Array.isArray(obj.floorList)) {
-      const feeds = obj.floorList.filter((f) => f && f.template === "feeds");
-      if (feeds.length && feeds.length !== obj.floorList.length) {
-        obj.floorList = feeds;
-        ch = true;
-      }
-    }
-    return ch;
-  }
-  // 特价页顶部分栏（推荐 / 9.9包邮 / 今日特价 / 特价二手…）只留第一个「推荐」
-  function babelTabs(obj) {
-    const mt = obj.upgradeMultiTab;
-    if (!isTejia(obj) || !mt || !Array.isArray(mt.topTabList)) return false;
-    let ch = false;
-    if (mt.topTabList.length > 1) {
-      mt.topTabList = mt.topTabList.slice(0, 1);
-      mt.topTabIndex = 0;
-      ch = true;
-    }
-    if (mt.tabConfig && del(mt.tabConfig, ["beckonLayerConfig"])) ch =
-    true; // 进页面 10 秒后飘出来的动图
-    return ch;
-  }
-
-  // 首页
-  function welcomeHome(obj) {
-    let ch = false;
-    const mt = obj.multipleTabs && obj.multipleTabs.content;
-    if (mt && Array.isArray(mt.data)) {
-      // 顶栏：首页、秒送一直在；特价、新品看开关
-      const keep = new Set(["首页", "秒送"]);
-      if (args.top_keep_tejia) keep.add("特价");
-      if (args.top_keep_new) keep.add("新品");
-      for (const tb of mt.data) {
-        if (tb && String(tb.tabName || "").trim() === "特价" && typeof tb.url ===
-          "string") {
-          const bc = tb.url.match(/[?&]babelChannel=([A-Za-z0-9_]+)/);
-          if (bc && bc[1] !== readStore("JDPure_tejia_channel")) writeStore(bc[
-            1], "JDPure_tejia_channel");
-        }
-      }
-      const kept = mt.data.filter((tb) => tb && (keep.has(String(tb.tabName ||
-        "").trim()) || String(tb.tabType) === "0"));
-      if (kept.length && kept.length !== mt.data.length) {
-        mt.data = kept;
-        ch = true;
-      }
-      // v12：「特价」「新品」的链接去掉 mTabId，直接打开商品页，不再套顶部那排分栏（推荐 / 特价二手…）
-      for (const tb of mt.data) {
-        if (tb && /^(?:特价|新品)$/.test(String(tb.tabName || "").trim()) &&
-          typeof tb.url === "string" && /[?&]mTabId=/.test(tb.url)) {
-          tb.url = tb.url.replace(/([?&])mTabId=[^&#]*&?/, "$1").replace(
-            /[?&]$/, "");
-          ch = true;
-        }
-      }
-    }
-    // 右上角轮播活动、活动日历引导、皮肤 / 浮层
-    if (del(obj, ["promotionTabs", "calender", "floatLayer", "topBgImgBig",
-        "pullDownFloor", "skinConfig", "searchIcon"
-      ])) ch = true;
-    if (Array.isArray(obj.webViewFloorList) && obj.webViewFloorList.length) {
-      obj.webViewFloorList = [];
-      ch = true;
-    }
-    // v23：后台整段预下载以后要用的首页视频（type: fullload），清空
-    if (Array.isArray(obj.futureFloorList) && obj.futureFloorList.length) {
-      obj.futureFloorList = [];
-      ch = true;
-    }
-    // 楼层：活动卡片（hybrid）、图标（dynamicIcon，v11 整排去掉）、各种浮层，只留搜索框和商品流
-    const DROP = new Set(["hybrid", "dynamicIcon", "bottomXview", "float",
-      "photoCeiling", "ruleFloat", "searchIcon", "topRotate",
-      "tabBarAtmosphere", "xview", "popWindow", "appcenter", "kingkong",
-      "categoryTab", "category", "subTab", "navTab", "topTab", "headTab",
-      "multiTab"
-    ]);
-    if (filt(obj, "floorList", (fl) => fl && !DROP.has(String(fl.type || "")) &&
-        !isAd(fl))) ch = true;
-    return ch;
-  }
-
-  // 支付完成页 / 订单 / 物流页里的广告楼层
-  function payFinish(obj) {
-    const AD = new Set(["pay_finish_waimai_rec_floor",
-      "pay_finish_plus_prize_floor", "pay_finish_three_gift_floor",
-      "pay_finish_pull_weed_floor", "pay_finish_nine_box_floor",
-      "pay_finish_compress_nineBox_floor", "pay_finish_channel_flow_floor",
-      "pay_finish_share_growth_floor", "recommendfloor", "recommendFloor",
-      "bannerFloor"
-    ]);
-    const keep = (f) => f && !AD.has(String(f.mId || f.refId || f.moduleId || f
-      .floorId || "")) && !isAd(f);
-    let ch = filt(obj, "floors", keep);
-    if (obj.data && filt(obj.data, "floors", keep)) ch = true;
-    if (obj.result && filt(obj.result, "floors", keep)) ch = true;
-    return ch;
-  }
-
-  function myOrderInfo(obj) {
-    const AD = new Set(["bannerFloor", "bpDynamicFloor", "plusFloor",
-      "recommendfloor", "recommendFloor", "order_detail_plant_grass",
-      "plantGrassFloor", "waimaiRecFloor"
-    ]);
-    return filt(obj, "floors", (f) => f && !AD.has(String(f.mId || f.refId ||
-      "")));
-  }
-
-  function deliverLayer(obj) {
-    const AD = new Set(["banner", "jdDeliveryBanner", "recommendfloor",
-      "recommendFloor", "order_detail_plant_grass", "plantGrassFloor"
-    ]);
-    const a = del(obj, ["bannerInfo"]);
-    return filt(obj, "floors", (f) => f && !AD.has(String(f.mId || f.refId ||
-      ""))) || a;
-  }
-
-  // 我的页
-  function personinfo(obj) {
-    const DROP = new Set(["bigSaleFloor", "conciseBigSaleFloor",
-      "conciseBigSaleTNFloor", "conciseBigSaleFloorTNLarge",
-      "newBigSaleFloor", "newBigSaleFloorTN", "behaviorFloor",
-      "behaviorFloor_v26", "jdmine_behavior_move", "buyOften",
-      "newAttentionCard", "newStyleAttentionCard", "wmAttentionTN",
-      "elder_attention", "newsFloor", "noticeFloor", "plusFloor",
-      "recommendfloor", "recommendFloor", "recommendFloorTN",
-      "iconToolFloor", "joyFloor", "gameFloor", "loanFloor", "financeFloor",
-      "actionTNFloor"
-    ]);
-    const WALLET_FLOORS = new Set(["simpleCardFloorTN", "simpleCardFloor_v26",
-      "threeInOneFloor", "threeInOneFloor_v26",
-      "jdmine_threeInOneFloor_v26", "newWalletIdFloor", "walletFloor",
-      "walletFloor_v26"
-    ]);
-    const WALLET_TPL_RE = /(?:threeInOneFloor|simpleCardFloor|walletFloor)/i;
-    const hideWallet = !args.keep_wallet;
-    const POP = ["commonPopup", "commonPopup_dynamic", "floatLayer",
-      "equityTips", "equityWindows", "equityFloatLayer", "page_tips",
-      "page_windows", "vpage_windows", "freqCardInfoList", "lottieFatigue",
-      "lottieFatigueInfo", "sidebarXview", "dialogXview", "tipsXview",
-      "newPlusBlackCard", "plusBlackCard", "studentCard",
-      "titleBarIconBubble", "titleBarIconBubbleHeadGp", "serviceStripInfo"
-    ];
-    const TN = ["bigSaleFloor", "newBigSaleFloor", "conciseBigSaleFloor",
-      "cardList", "cardListStatic", "giftInfo", "lottieList", "lottieFatigue",
-      "redDotList", "bannerList", "tipsInfo", "newsInfo", "concisePlusInfo"
-    ];
-    if (hideWallet) TN.push("walletList");
-    let ch = false;
-    const isWalletFloor = (f) => {
-      const mid = String(f.mId || ""),
-        rid = String(f.refId || "");
-      if (WALLET_FLOORS.has(mid) || WALLET_FLOORS.has(rid)) return true;
-      const tc = (f.data && f.data.tnConfig) || f.tnConfig;
-      if (tc && typeof tc === "object" && (WALLET_TPL_RE.test(String(tc
-          .templateId || "")) || WALLET_TPL_RE.test(String(tc.url || ""))))
-        return true;
-      return false;
-    };
-    const clean = (floors) => {
-      if (!Array.isArray(floors)) return floors;
-      const out = [];
-      for (const f of floors) {
-        if (!f || typeof f !== "object") continue;
-        if (DROP.has(String(f.mId || "")) || DROP.has(String(f.refId ||
-          ""))) {
-          ch = true;
-          continue;
-        }
-        if (hideWallet && isWalletFloor(f)) {
-          ch = true;
-          continue;
-        }
-        const d = f.data;
-        if (d && typeof d === "object") {
-          if (del(d, POP)) ch = true;
-          if (Array.isArray(d.commonTips) && d.commonTips.length) {
-            d.commonTips = [];
-            ch = true;
-          }
-          if (Array.isArray(d.commonWindows) && d.commonWindows.length) {
-            d.commonWindows = [];
-            ch = true;
-          }
-          if (d.commentRemindInfo && Array.isArray(d.commentRemindInfo
-            .infos) && d.commentRemindInfo.infos.length) {
-            d.commentRemindInfo.infos = [];
-            ch = true;
-          }
-          const td = d.tnData;
-          if (td && typeof td === "object") {
-            // v22：订单栏下面的「去评价」条，16.2 挂在订单楼层的 tnData 里（服务器没东西可提醒时回的就是 infos: []）
-            if (td.commentRemindInfo && Array.isArray(td.commentRemindInfo
-                .infos) && td.commentRemindInfo.infos.length) {
-              td.commentRemindInfo.infos = [];
-              ch = true;
-            }
-            if (del(td, TN)) ch = true;
-            if (hideWallet && filt(td, "nodes", (n) => !(n && Array.isArray(n
-                .walletList)))) ch = true;
-            // v11：资产栏里的「秒送」券入口
-            if (filt(td, "equityList", (q) => !(q && q.functionId ===
-                "couponMiaoSong"))) ch = true;
-          }
-          // v11：右上角「设置」上冒出来的「工具」气泡
-          const nav = d.topNavigationBar;
-          if (nav && Array.isArray(nav.settingInfos))
-            for (const s of nav.settingInfos)
-              if (s && s.redDot && s.redDot.bubbleText) {
-                delete s.redDot;
-                ch = true;
-              }
-        }
-        out.push(f);
-      }
-      return out;
-    };
-    if (Array.isArray(obj.floors)) obj.floors = clean(obj.floors);
-    if (obj.others && Array.isArray(obj.others.floors)) obj.others.floors =
-      clean(obj.others.floors);
-    if (del(obj, ["titleBarIconBubble", "titleBarIconBubbleHeadGp",
-        "equityTips", "equityWindows", "equityFloatLayer"
-      ])) ch = true;
-    return ch;
-  }
-
-  // 设置页：最上面加「去广告设置」入口；头像卡片里「我的生活 · 重要的人…」去掉
-  function myjdSet(obj) {
-    if (!Array.isArray(obj.floors)) return false;
-    let ch = false;
-    const menu = obj.floors.find((f) => f && f.data && Array.isArray(f.data
-        .nodes) && f.data.nodes.some((n) => n && n.functionId ===
-      "tongyong")) ||
-      obj.floors.find((f) => f && f.tnConfig && /setting_menu/.test(String(f
-        .tnConfig.templateId || "")) && f.data && Array.isArray(f.data.nodes));
-    if (menu && !menu.data.nodes.some((n) => n && n.functionId ===
-        "jdpureSetting")) {
-      const ref = menu.data.nodes.find((n) => n && n.functionId ===
-        "tongyong") || menu.data.nodes[0] || {};
-      menu.data.nodes.unshift({
-        functionId: "jdpureSetting",
-        icon: ref.icon || "",
-        iconDark: ref.iconDark || ref.icon || "",
-        title: {
-          color: (ref.title && ref.title.color) || "#2e2e2e",
-          value: "去广告设置"
-        },
-        subtitle: {
-          color: (ref.subtitle && ref.subtitle.color) || "#848484",
-          value: "JDPure 模块开关"
-        },
-        showRedDot: 0,
-        redDotType: 0,
-        updateRedDotTime: 0,
-        jumpStyle: 1,
-        jumpInfo: {
-          jumpType: 1,
-          needLogin: 0,
-          jumpUrl: "https://pro.m.jd.com/jdpure/settings"
-        }
-      });
-      ch = true;
-    }
-    for (const f of obj.floors) {
-      const nodes = f && f.data && Array.isArray(f.data.nodes) ? f.data.nodes :
-        [];
-      for (const n of nodes)
-        if (n && typeof n === "object" && "lifeInfo" in n) {
-          delete n.lifeInfo;
-          ch = true;
-        }
-    }
-    return ch;
-  }
-
-  // 「逛」页只留「关注」分栏（底栏「逛」本身是主程序写死的，去不掉）
-  function discovery(obj) {
-    if (!Array.isArray(obj.indexBanner)) return false;
-    const kept = obj.indexBanner.filter((b) => b && String(b.title || "")
-    .trim() === "关注");
-    if (!kept.length || kept.length === obj.indexBanner.length) return false;
-    kept[0].redPointStatus = 0;
-    obj.indexBanner = kept;
-    obj.defaultTabId = String(kept[0].id);
-    obj.redShowTabId = "";
-    return true;
-  }
-
-  function newCustomerHb(obj) {
-    const d = obj.data;
-    if (!d || typeof d !== "object") return false;
-    del(d, ["popAlertInfo", "popSignInfo", "flipDownInfo", "layerConfigInfo",
-      "layerGoldCoinCapsuleInfo", "newCustomerSignPopInfo", "popTipInfo",
-      "guideDto", "interactiveInfoParam"
-    ]);
-    d.isShow = 0;
-    d.popHb = "0";
-    d.floatType = 0;
-    d.desktopWidgetFlag = false;
-    return true;
-  }
-
-  // v11：搜索页底部「京东热榜 / 今日热搜 / 数码极客…」榜单（京东和秒送的搜索页都是这个接口），「搜索发现」不动
-  function hotSearchTerms(obj) {
-    if (!Array.isArray(obj.data) || !obj.data.length) return false;
-    obj.data = [];
-    return true;
-  }
-
-  // v13：从 JSON 文本里剪掉 "key":{...}（连同一个逗号），只认对象值；找不到或结构不对就原样返回。
-  //      商品页底部「您有 1 个红包即将过期，快去使用吧」黄条 = tnOverlayDataMap.BottomTipBar
-  function cutKey(text, key) {
-    const m = new RegExp('"' + key + '"\\s*:\\s*\\{').exec(text);
-    if (!m) return text;
-    let i = m.index + m[0].length,
-      depth = 1,
-      inStr = false;
-    for (; i < text.length && depth; i++) {
-      const ch = text.charCodeAt(i);
-      if (inStr) {
-        if (ch === 92) i++;
-        else if (ch === 34) inStr = false;
-      } else if (ch === 34) inStr = true;
-      else if (ch === 123) depth++;
-      else if (ch === 125) depth--;
-    }
-    if (depth) return text;
-    let a = m.index,
-      b = i;
-    let j = b;
-    while (j < text.length && /\s/.test(text[j])) j++;
-    if (text[j] === ",") b = j + 1;
-    else {
-      let k = a - 1;
-      while (k >= 0 && /\s/.test(text[k])) k--;
-      if (text[k] === ",") a = k;
-      else if (!(text[k] === "{" && text[j] === "}")) return text;
-    }
-    return text.slice(0, a) + text.slice(b);
-  }
-  // v13：商品页右上角分享键上冒出来的「领福利」气泡（分享裂变活动），分享本身不受影响
-  function shareBubble(obj) {
-    const d = obj.data;
-    if (!d || typeof d !== "object" || !d.bubbleTextContent) return false;
-    d.bubbleTextContent = "";
-    d.redDotStatus = 0;
-    d.hitActivity = false;
-    d.isHitActivity = false;
-    return true;
-  }
-
-  // v20：订单列表每单下面的引导横条（领购物券、PLUS 权益兑换），按订单号挂在 data.guide 里，整张清空；订单本身和按钮不在这个接口里
-  function orderListGuide(obj) {
-    const d = obj.data;
-    if (!d || typeof d !== "object" || !d.guide || typeof d.guide !==
-      "object" || !Object.keys(d.guide).length) return false;
-    d.guide = {};
-    return true;
-  }
-
-  // 秒送页（hours_home）
-  function hoursHome(obj) {
-    const r = obj.result;
-    if (!r) return false;
-    let ch = false;
-    const sf = r.config && r.config.searchFloor;
-    if (sf && Array.isArray(sf.data))
-      for (const s of sf.data)
-        if (s && "searchWords" in s) {
-          delete s.searchWords;
-          ch = true;
-        }
-    // 顶部图标（floorStyle 37）和运营标签横条整排去掉；v22：京东 App 里设置页打开「秒送 · 保留顶部两排按钮」时这两样都留着（京东外卖 App 不受开关影响）
-    const keepTop = !!args.ms_keep_ziti && !/JDWaimai/i.test(ua);
-    if (filt(r, "data", (x) => x && (keepTop || (String(x.floorStyle) !==
-        "37" && !(x.tnConfigVO && x.tnConfigVO.businessCode ===
-          "nearby_HourlyGo_Operation_Tags"))) && !isAd(x))) ch = true;
-    // v11：独立秒送页顶部「常点 · 首页 · 购物」去掉「常点」
-    const tt = r.config && r.config.topTabFloor;
-    if (tt && Array.isArray(tt.data) && tt.data.length > 1) {
-      const kept = tt.data.filter((t) => !(t && String(t.tabName || t.name ||
-        "").trim() === "常点"));
-      if (kept.length && kept.length !== tt.data.length) {
-        if (!kept.some((t) => t && t.selectFlag)) {
-          const home = kept.find((t) => t && String(t.tabName) === "首页");
-          if (home && "selectFlag" in home) home.selectFlag = 1;
-        }
-        tt.data = kept;
-        ch = true;
-      }
-    }
-    return ch;
-  }
-  // 外卖首页信息流（hours_feeds_xxxx）
-  function hoursFeeds(obj) {
-    const r = obj.result;
-    if (!r) return false;
-    let ch = false;
-    // 「钓个外卖 · 再享6折 · 领券中心 · 签到领券」横条（92 / Operation_Tags）、「超级补贴」（38 / HotProductFloor）
-    // v21：设置页的两个开关打开时，对应那层不算要去的（下面只对京东 App 删，京东外卖 App 这两层一直保留）
-    const keepZiti = !!args.ms_keep_ziti,
-      keepButie = !!args.ms_keep_butie;
-    const isAdFloor = (x) => {
-      const bc = String((x && x.tnConfigVO && x.tnConfigVO.businessCode) ||
-        "");
-      if (!x) return false;
-      if (bc === "HourlyGo_HotProductFloor") return !keepButie;
-      return (String(x.floorStyle) === "92" || bc ===
-        "nearby_HourlyGo_Operation_Tags") && !keepZiti;
-    };
-    // v16：京东外卖 App 里这两层原样保留（删空会让筛选栏盖住第一家店，留空壳又多一条白条）；京东 App 的秒送页照旧去掉
-    const hcf = r.homeChannelFloorVOS;
-    if (!/JDWaimai/i.test(ua) && Array.isArray(hcf) && hcf.some(isAdFloor)) {
-      r.homeChannelFloorVOS = hcf.filter((x) => x && !isAdFloor(x));
-      ch = true;
-    }
-    // v11：插在店铺中间的横幅（今日特价 / 偏好助手 = type 220 CMS_Banner）、超市穿插（type 210 Retail_Hot_Products）
-    if (Array.isArray(r.feedsDataList)) {
-      for (const tab of r.feedsDataList) {
-        if (!tab || !Array.isArray(tab.feedsDataVOList)) continue;
-        const before = tab.feedsDataVOList.length;
-        const kept = tab.feedsDataVOList.filter(isStoreItem);
-        if (kept.length && kept.length !== before) {
-          tab.feedsDataVOList = kept;
-          if ("feedsTabDataSize" in tab) tab.feedsTabDataSize = typeof tab
-            .feedsTabDataSize === "number" ? kept.length : String(kept
-            .length); // 条数和列表对上（原来是字符串）
-          ch = true;
-        }
-      }
-    }
-    return ch;
-  }
-  // 店铺流里插播的横幅（今日特价 / 偏好助手 = CMS_Banner）、超市穿插（Retail_Hot_Products）
-  function isStoreItem(x) {
-    return !!x && !/^HourlyGo_(?:CMS_Banner|Retail_Hot_Products\w*)$/.test(
-      String((x.tnConfigVO && x.tnConfigVO.businessCode) || ""));
-  }
-  // v12：往下滑翻页（hours_feeds_page，第 2 页起）同样去插播；feedsTabDataSize 是累计条数，删几条就减几条
-  function hoursFeedsPage(obj) {
-    const r = obj.result;
-    if (!r || !Array.isArray(r.data)) return false;
-    const kept = r.data.filter(isStoreItem);
-    const n = r.data.length - kept.length;
-    if (!n || !kept.length) return false;
-    r.data = kept;
-    if (r.feedsTabDataSize != null && !isNaN(Number(r.feedsTabDataSize))) {
-      const v = Math.max(0, Number(r.feedsTabDataSize) - n);
-      r.feedsTabDataSize = typeof r.feedsTabDataSize === "number" ? v : String(
-        v);
-    }
-    return true;
-  }
-
-  function wmHome(obj) {
-    if (!Array.isArray(obj.floors)) return false;
-    // v12：「每日赚钱 · 超级月卡 · 领券中心 · 亲密卡 · 签到领券」那一排 = newIconfloorTN
-    const keepWallet = !!args.keep_wallet;
-    const isWmWallet = (f) => f.mId === "newWalletIdFloor" || f.refId ===
-      "newWalletIdFloor" || /walletFloor|threeInOneFloor|simpleCardFloor/i.test(
-        String((f.data && f.data.tnConfig && f.data.tnConfig.templateId) || "")
-        );
-    obj.floors = obj.floors.filter((f) => f && (keepWallet || !isWmWallet(f)) &&
-      f.mId !== "recommendfloor" && f.refId !== "newIconfloorTN");
-    const TNW = keepWallet ? ["newsInfo", "cardList", "cardListStatic"] : [
-      "newsInfo", "cardList", "cardListStatic", "walletList"
-    ];
-    for (const f of obj.floors)
-      if (f.data && f.data.tnData) del(f.data.tnData, TNW);
-    return true;
-  }
-
-  function dianping(obj) {
-    const d = obj.data;
-    if (!d || !(d.tabList || d.searchDTO || d.wishlistDTO)) return false;
-    let ch = false;
-    if (d.searchDTO && del(d.searchDTO, ["searchWords"])) ch = true;
-    if (d.wishlistDTO && del(d.wishlistDTO, ["bubbleTip"])) ch = true;
-    if (Array.isArray(d.tabList)) {
-      d.tabList = d.tabList.filter((t) => t && (t.code === "recommendation" || t
-        .code === "find_food")).map((t) => {
-        if (t.code === "recommendation" && Array.isArray(t
-            .dpHomeFeedTabResultDTOList)) t.dpHomeFeedTabResultDTOList = t
-          .dpHomeFeedTabResultDTOList.slice(0, 2);
-        t.dpHomeBannerResultDTOList = [];
-        return t;
-      });
-      ch = true;
-    }
-    return ch;
-  }
-
-  function tabHomeInfo(obj) {
-    return obj.result ? del(obj.result, ["iconInfo", "roofTop"]) : false;
-  }
-
-  function floorDataForColor(obj) {
-    if (!obj.CHANNEL_FLOOR_RES || !obj.CHANNEL_FLOOR_RES.itemDataMap)
-    return false;
-    obj.CHANNEL_FLOOR_RES.itemDataMap = {};
-    return true;
-  }
-
-  // ───────────────────────── 本地设置页 ─────────────────────────
-  // 京东「设置 → 去广告设置」打开 https://pro.m.jd.com/jdpure/settings：请求阶段直接返回页面，不连京东服务器；
-  // 保存 POST /jdpure/save 写进 Surge 本地存储 JDPure_settings，/jdpure/reset 删掉它，回到模块参数
-  function settingsPage() {
-    const ITEMS = [{
-        k: "top_keep_tejia",
-        n: "首页顶栏保留「特价」",
-        d: "关掉就没有特价页"
-      },
-      {
-        k: "top_keep_new",
-        n: "首页顶栏保留「新品」"
-      },
-      {
-        k: "keep_wallet",
-        n: "「我的」页保留钱包",
-        d: "白条、金条、银行卡、钱包那一栏，京东和京东外卖都算"
-      },
-      {
-        k: "ms_keep_ziti",
-        n: "秒送 · 保留顶部两排按钮",
-        d: "自营秒送、外卖、超市秒送、咖啡奶茶、买药秒送，京东旅行、自提、领券中心…那两排；只管京东 App"
-      },
-      {
-        k: "ms_keep_butie",
-        n: "秒送 · 保留超级补贴",
-        d: "秒送页的「超级补贴」商品楼层；只管京东 App（京东外卖 App 本来就留着）"
-      }
-    ];
-    const reply = (status, type, b) => echo(status, {
-      "Content-Type": type,
-      "Cache-Control": "no-store, no-cache, must-revalidate"
-    }, b);
-    const readReqJson = () => {
-      if (!$request) return null;
-      let raw = typeof $request.body === "string" ? $request.body : "";
-      if (!raw && $request.bodyBytes) {
-        try {
-          const u8 = $request.bodyBytes instanceof Uint8Array ? $request
-            .bodyBytes : new Uint8Array($request.bodyBytes);
-          if (typeof TextDecoder !== "undefined") raw = new TextDecoder(
-            "utf-8").decode(u8);
-          else {
-            let s = "";
-            for (let i = 0; i < u8.length; i++) s += String.fromCharCode(u8[
-              i]);
-            raw = decodeURIComponent(escape(s));
-          }
-        } catch (_) {
-          raw = "";
-        }
-      }
-      if (!raw) return null;
-      try {
-        const o = JSON.parse(raw);
-        return o && typeof o === "object" ? o : null;
-      } catch (_) {
-        return null;
-      }
-    };
-    if (/\/jdpure\/save(?:\?|$)/.test(url)) {
-      const inc = readReqJson() || {};
-      const qIdx = url.indexOf("?");
-      if (qIdx >= 0) {
-        for (const pair of url.slice(qIdx + 1).split("&")) {
-          const eq = pair.indexOf("=");
-          if (eq <= 0) continue;
-          let k = pair.slice(0, eq),
-            v = pair.slice(eq + 1);
-          try {
-            k = decodeURIComponent(k);
-            v = decodeURIComponent(v);
-          } catch (_) {}
-          if (k && v !== "") inc[k] = Number(v) ? 1 : 0;
-        }
-      }
-      const clean = {};
-      for (const it of ITEMS)
-        if (it.k in inc) clean[it.k] = Number(inc[it.k]) ? 1 : 0;
-      if (!Object.keys(clean).length) return reply(400, "application/json",
-        '{"ok":false}');
-      const payload = JSON.stringify(clean);
-      writeStore(payload, SETTINGS_KEY);
-      let ok = true;
-      if (store) {
-        try {
-          const check = JSON.parse(readStore(SETTINGS_KEY) || "null");
-          ok = !!check && ITEMS.every((it) => !(it.k in clean) || Number(check[
-            it.k]) === clean[it.k]);
-        } catch (_) {
-          ok = false;
-        }
-      }
-      return reply(ok ? 200 : 400, "application/json", JSON.stringify({
-        ok,
-        cur: clean
-      }));
-    }
-    if (/\/jdpure\/reset(?:\?|$)/.test(url)) {
-      writeStore(null, SETTINGS_KEY);
-      return reply(200, "application/json", '{"ok":true}');
-    }
-    const data = JSON.stringify({
-      items: ITEMS,
-      cur: args,
-      saved: !!saved
-    }).replace(/</g, "\\u003c");
-    const html =
-      '<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>去广告设置</title><style>' +
-      ':root{--bg:#f2f2f7;--card:#fff;--fg:#1c1c1e;--sub:#8e8e93;--line:#e5e5ea;--acc:#ff3b30}' +
-      '@media(prefers-color-scheme:dark){:root{--bg:#000;--card:#1c1c1e;--fg:#f2f2f7;--line:#38383a}}' +
-      '*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}body{margin:0;background:var(--bg);color:var(--fg);font:16px -apple-system,"PingFang SC",sans-serif;padding:12px 16px calc(96px + env(safe-area-inset-bottom))}' +
-      '.card{background:var(--card);border-radius:12px;overflow:hidden;margin-top:8px}.row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 16px;border-top:1px solid var(--line)}.row:first-child{border-top:0}' +
-      '.d{font-size:12px;color:var(--sub);margin-top:3px}.sw{position:relative;width:51px;height:31px;flex:none}.sw input{display:none}' +
-      '.sw i{position:absolute;inset:0;border-radius:31px;background:var(--line)}.sw i:after{content:"";position:absolute;left:2px;top:2px;width:27px;height:27px;border-radius:50%;background:#fff;box-shadow:0 2px 4px rgba(0,0,0,.2);transition:transform .15s}' +
-      '.sw input:checked+i{background:#34c759}.sw input:checked+i:after{transform:translateX(20px)}' +
-      '.bar{position:fixed;left:0;right:0;bottom:0;display:flex;gap:10px;padding:10px 16px calc(10px + env(safe-area-inset-bottom));background:var(--bg)}' +
-      '.bar button{flex:1;height:46px;border:0;border-radius:12px;font-size:16px;font-weight:600;white-space:nowrap}.save{background:var(--acc);color:#fff}.reset{background:var(--card);color:var(--fg)}' +
-      '.note{font-size:12px;color:var(--sub);margin:8px 4px}#toast{position:fixed;left:50%;top:40%;transform:translateX(-50%);background:rgba(0,0,0,.8);color:#fff;padding:10px 18px;border-radius:10px;font-size:14px;display:none}' +
-      '</style></head><body><div class="note" id="src"></div><div class="card" id="app"></div>' +
-      '<div class="note">首页底栏左边的 AI 助手「东东」：在京东「我的 → 设置 → 通用」里关掉「APP底部AI入口」就没了（模块改不了它）。<br>其余去广告功能一直开着。保存后把京东划掉重新打开生效；点「恢复默认」全部回到默认。</div>' +
-      '<div class="bar"><button class="reset" id="reset">恢复默认</button><button class="save" id="save">保存</button></div><div id="toast"></div>' +
-      '<script>var D=' + data +
-      ';var V={};var CBS={};D.items.forEach(function(it){V[it.k]=D.cur[it.k]?1:0});' +
-      'var src=document.getElementById("src");src.textContent=D.saved?"当前用的是这里保存过的设置":"当前用的是默认设置";' +
-      'var app=document.getElementById("app");D.items.forEach(function(it){var r=document.createElement("div");r.className="row";' +
-      'var t=document.createElement("div");t.textContent=it.n;if(it.d){var s=document.createElement("div");s.className="d";s.textContent=it.d;t.appendChild(s)}r.appendChild(t);' +
-      'var l=document.createElement("label");l.className="sw";var cb=document.createElement("input");cb.type="checkbox";cb.checked=!!V[it.k];CBS[it.k]=cb;cb.onchange=function(){V[it.k]=cb.checked?1:0};' +
-      'l.appendChild(cb);l.appendChild(document.createElement("i"));r.appendChild(l);app.appendChild(r)});' +
-      'function toast(m){var t=document.getElementById("toast");t.textContent=m;t.style.display="block";setTimeout(function(){t.style.display="none"},1600)}' +
-      'document.getElementById("save").onclick=function(){D.items.forEach(function(it){if(CBS[it.k])V[it.k]=CBS[it.k].checked?1:0});var qs=D.items.map(function(it){return encodeURIComponent(it.k)+"="+(V[it.k]?1:0)}).join("&")+"&_t="+Date.now();fetch("/jdpure/save?"+qs,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(V)}).then(function(r){return r.json()}).then(function(j){if(j&&j.ok){if(j.cur)D.items.forEach(function(it){if(it.k in j.cur){V[it.k]=j.cur[it.k]?1:0;if(CBS[it.k])CBS[it.k].checked=!!V[it.k]}});toast("已保存，重开京东生效");src.textContent="当前用的是这里保存过的设置"}else{toast("保存失败")}}).catch(function(){toast("保存失败：代理软件没接住请求")})};' +
-      'var armed=0;document.getElementById("reset").onclick=function(){var b=this;if(!armed){armed=1;b.textContent="再点一次确认";setTimeout(function(){armed=0;b.textContent="恢复默认"},2500);return}fetch("/jdpure/reset?_t="+Date.now()).then(function(r){return r.json()}).then(function(j){if(j&&j.ok){toast("已恢复默认，重开京东生效");setTimeout(function(){location.replace("/jdpure/settings?_t="+Date.now())},700)}else{toast("恢复默认失败")}}).catch(function(){toast("恢复默认失败：代理软件没接住请求")})};' +
-      '</script></body></html>';
-    return reply(200, "text/html; charset=utf-8", html);
-  }
-}
-try {
-  jdpure();
-} catch (_) {
-  $done({});
-}

```
</details>
- 原始 res/source/Hey-sayiwanna/js/JDPure.v31.js · 新增成功
- 处理 res/parsed/Hey-sayiwanna/js/JDPure.v31.js · 新增成功
- 原始 res/source/KOP-XIAO/js/resource-parser.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,5 +1,5 @@
 /** 
-☑️ 资源解析器 ©𝐒𝐡𝐚𝐰𝐧  ⟦2026-12-26 06:38⟧
+☑️ 资源解析器 ©𝐒𝐡𝐚𝐰𝐧  ⟦2026-12-30 18:40⟧
 ----------------------------------------------------------
 🛠 发现 𝐁𝐔𝐆 请反馈: https://t.me/ShawnKOP_Parser_Bot
 ⛳️ 关注 🆃🅶 相关频道: https://t.me/QuanX_API
@@ -125,9 +125,125 @@
 // ==== Parser Helper UI by Quantumult-X (918+) ====
 var $parser = $parser || {};
 
-// schema：作者声明的全部参数（不带 value）
+// 解析器参数按需添加，模块参数带来源声明的默认值。
 $parser.hashSchema = function () {
-  // helper 必须定义在函数体内部 —— 协议要求三个函数自包含
+  // v2 三个入口会被单独提取。声明只在这里读取，主流程也用同一份默认值。
+  function _moduleItems(content) {
+    var items = [], seen = Object.create(null);
+    function scalar(value) {
+      var s = value.trim();
+      if (/^".*"$/.test(s)) {
+        try { return JSON.parse(s); } catch (e) { return s.slice(1, -1); }
+      }
+      return /^'.*'$/.test(s) ? s.slice(1, -1).replace(/''/g, "'") : s;
+    }
+    function fields(text) {
+      var list = [], start = 0, quote = "";
+      for (var i = 0; i < text.length; i++) {
+        var c = text[i];
+        if (quote) {
+          if (c === "\\") i++;
+          else if (c === quote) quote = "";
+        } else if (c === '"' || c === "'") quote = c;
+        else if (c === ",") { list.push(text.slice(start, i).trim()); start = i + 1; }
+      }
+      return list.concat(text.slice(start).trim());
+    }
+    function add(source, name, spec) {
+      if (!name || seen[name] || /[{}\x00-\x1f]/.test(name)) return;
+      var key;
+      try { key = "arg." + encodeURIComponent(name); } catch (e) { return; }
+      var type = spec.type === "input" ? "text" : spec.type;
+      var item = { type: type, key: key, label: spec.title || name, value: spec.default || "" };
+      if (spec.description) item.description = spec.description;
+      if (type === "switch") {
+        item.onValue = "true";
+        item.offValue = "false";
+        item.value = /^(true|1|yes|on)$/i.test(item.value);
+      } else if (type === "select") {
+        if (!spec.options || !spec.options.length) return;
+        item.options = spec.options.filter(function (option) { return option.value !== undefined; })
+          .map(function (option) { return { label: option.label || option.value, value: option.value }; });
+        if (!item.options.length) return;
+        if (source === "stash" && spec.default === undefined) {
+          item.options = [{ label: "请选择", value: "" }].concat(item.options);
+        }
+      } else if (type !== "text") return;
+      // 绑定规则仅供 JS 主流程读取，不写入原生控件 JSON。
+      Object.defineProperty(item, "binding", { value: { source: source, name: name, spec: spec } });
+      seen[name] = true;
+      items.push(item);
+    }
+
+    var lines = content.split(/\r?\n/);
+    // 面板没有全局 YAML()。只读取 Stash v1 的块式声明，正文留给原有 YAML 解析器。
+    if (/^arguments-version:[ \t]*1[ \t]*(?:#.*)?\r?$/m.test(content)) {
+      var indent = 0, spec, option, name, inside = false;
+      for (var line of lines) {
+        if (/^(?:\s*#|\s*$)/.test(line)) continue;
+        if (/^arguments:\s*(?:#.*)?$/.test(line)) { inside = true; continue; }
+        if (!inside) continue;
+        if (/^\S/.test(line)) break;
+        var field = /^( +)(-\s+)?([a-zA-Z][\w-]*)\s*:\s*(.*)$/.exec(line);
+        if (!field) continue;
+        if (!indent) indent = field[1].length;
+        var prop = field[3], value = scalar(field[4].replace(/("(?:\\.|[^"\\])*"|'(?:''|[^'])*')|\s+#.*$/g, function (_, s) { return s || ""; }));
+        if (field[1].length === indent) {
+          if (spec) add("stash", name, spec);
+          name = prop;
+          spec = Object.create(null);
+          spec.options = [];
+          option = null;
+        } else if (field[2] || option && field[1].length > option.depth) {
+          if (field[2]) { option = { depth: field[1].length }; spec.options.push(option); }
+          if (prop === "label" || prop === "value") option[prop] = value;
+        } else if (prop !== "options") spec[prop] = value;
+      }
+      if (spec) add("stash", name, spec);
+      return items;
+    }
+
+    var desc = /^[ \t]*#!arguments-desc[ \t]*=[ \t]*(.*)$/im.exec(content);
+    var loon = false;
+    lines.forEach(function (line) {
+      line = line.trim();
+      if (/^\[.+\]/.test(line)) loon = /^\[\s*argument\s*\]/i.test(line);
+      var arg = /^#!arg\s+(switch|text|select)\s+([^\s=]+)\s*=\s*(.*)$/i.exec(line);
+      if (arg) {
+        var type = arg[1].toLowerCase();
+        var values = type === "select" ? arg[3].split(/\s*\|\s*/).filter(Boolean) : [arg[3]];
+        add("qx", arg[2], { type: type, default: values[0], options: values.map(choice) });
+        return;
+      }
+      var surge = /^#!arguments\s*=\s*(.*)$/i.exec(line);
+      if (surge) {
+        fields(surge[1]).forEach(function (pair, i) {
+          var split = pair.indexOf(":");
+          var name = (split < 0 ? pair : pair.slice(0, split)).trim();
+          var value = split < 0 ? "" : scalar(pair.slice(split + 1));
+          add("surge", name, { type: /^(true|false)$/i.test(value) ? "switch" : "text", default: value,
+            description: !i && desc ? desc[1].replace(/\\n/g, "\n") : "" });
+        });
+        return;
+      }
+      var plugin = loon && /^([^\s=;#]+)\s*=\s*(input|select|switch)\s*(?:,(.*))?$/i.exec(line);
+      if (plugin) {
+        var spec = { type: plugin[2].toLowerCase(), options: [] };
+        fields(plugin[3] || "").forEach(function (entry) {
+          var meta = /^(tag|desc|type)\s*=\s*(.*)$/i.exec(entry);
+          if (meta) spec[{tag:"title", desc:"description", type:"value-type"}[meta[1].toLowerCase()]] = scalar(meta[2]);
+          else if (entry) spec.options.push(choice(scalar(entry)));
+        });
+        spec.default = spec.options.length ? spec.options[0].value : "";
+        add("loon", plugin[1], spec);
+      }
+    });
+    return items;
+
+    function choice(value) { return { label: value, value: value }; }
+  }
+
+
   function _overrideOptions() {
     return [
       { label: "沿用来源", value: "" },
@@ -408,12 +524,20 @@
       placeholder: "example@sample" });
   }
   sections.push({ type: "group", title: "⚙️ 高级设置", items: conversion.concat(_userAgentItems()) });
+  if (resourceType === "rewrite" && typeof resource.content === "string" && resource.content &&
+      /(?:^[ \t]*#!arg(?:uments\s*=|\s)|^[ \t]*\[\s*argument\s*\]|^arguments-version:)/im.test(resource.content)) {
+    var items = _moduleItems(resource.content);
+    if (items.length) {
+      sections.unshift({ type: "group", title: "🧩 模块设置", items: items });
+      return { version: 2, sections: sections };
+    }
+  }
   return {version: 1, sections: sections};
 };
 
 // hashToUI：回填已声明的字段，保留未识别参数的原文。
 $parser.hashToUI = function (hash) {
-  if (!hash) return { version: 1, sections: [], unknown: "" };
+  hash = hash || "";
 
   var schema = $parser.hashSchema();
   var allItems = Object.create(null);
@@ -431,6 +555,9 @@
     if (!p) return;
     var eq = p.indexOf("=");
     var k = eq < 1 ? "" : p.substring(0, eq).trim();
+    if (k.startsWith("arg.") && !allItems[k]) {
+      try { k = "arg." + encodeURIComponent(decodeURIComponent(k.slice(4))); } catch (err) {}
+    }
     if (k === "tls-verification" && allItems.cert) k = "cert";
     var raw = p.substring(eq + 1);
     if (k === "user-agent" && allItems.UA) {
@@ -449,6 +576,17 @@
       unknown.push(p);
       return;
     }
+    if (k.startsWith("arg.")) {
+      try {
+        var value = decodeURIComponent(raw);
+        if (meta.type === "switch" && !/^(true|false|1|0)$/i.test(value)) throw new Error();
+        values[k] = meta.type === "switch" ? /^(true|1)$/i.test(value) : value;
+      } catch (err) {
+        values[k] = undefined;
+        unknown.push(p);
+      }
+      return;
+    }
     if (meta.type === "switch") {
       // CDN 以非空值开启。其他开关兼容手写的 0。
       if (raw === meta.onValue || raw === meta.offValue || (raw === "0" && k !== "cdn")) {
@@ -492,6 +630,7 @@
   schema.sections.forEach(function (g) {
     var items = [];
     g.items.forEach(function (it) {
+      if (it.key.startsWith("arg.") && !(it.key in values)) values[it.key] = it.value;
       if (values[it.key] === undefined) return;
 
       var clone = JSON.parse(JSON.stringify(it));
@@ -510,6 +649,13 @@
         }
       }
 
+      if (it.key.startsWith("arg.") && it.value !== clone.value) {
+        var defaultLabel = it.type === "switch" ? (it.value ? "开启" : "关闭") :
+          it.type === "select" ? it.options.find(option => option.value === it.value)?.label : it.value;
+        if (defaultLabel && defaultLabel.length <= 48) {
+          clone.description = (clone.description ? clone.description + "\n" : "") + "默认值为 " + defaultLabel;
+        }
+      }
       items.push(clone);
     });
 
@@ -523,8 +669,46 @@
     }
   });
 
+  // info 只属于回填面板，无 key，不进入添加页或链接。仅读取顶层模块声明。
+  var resource = typeof $resource === "object" && $resource;
+  var build = typeof $environment === "object" && $environment ?
+    Number(String($environment.version || "").split("build")[1]) : 0;
+  var panelVersion = schema.version;
+  if (resource && resource.type === "rewrite" && resource.content && build >= 991) {
+    var meta = Object.create(null);
+    var stash = /^arguments-version:[ \t]*1\b/m.test(resource.content);
+    var header = String(resource.content).slice(0, 16384).replace(/^\uFEFF/, "");
+    for (var line of header.split(/\r?\n/)) {
+      var pair = /^[ \t]*#!(name|author|version|desc|description)[ \t]*=[ \t]*(.+)$/i.exec(line);
+      if (!pair && stash) pair = /^(name|author|version|desc|description):[ \t]*(.+)$/i.exec(line);
+      if (!pair) {
+        if (!stash && !/^\s*(?:[#;]|\/\/|$)/.test(line)) break;
+        continue;
+      }
+      var key = pair[1].toLowerCase();
+      var text = pair[2].trim().replace(/^(["'])(.*)\1$/, "$2")
+        .replace(/\\n|[\x00-\x1f\x7f\u0085\u2028\u2029\u202a-\u202e\u2066-\u2069]/g, " ").trim();
+      if (text && !/^[|>][-+]?$/.test(text) && !meta[key]) meta[key] = text;
+    }
+    var info = [];
+    var intro = meta.desc || meta.description;
+    for (var [key, label] of [["name", "名称"], ["author", "作者"], ["version", "版本"]]) {
+      if (meta[key]) info.push({ type: "info", label: label, value: meta[key] });
+    }
+    if (intro && intro !== meta.name) {
+      var summary = Array.from(intro);
+      if (!info.length) info.push({ type: "info", label: "说明" });
+      info[0].description = summary.length > 160 ? summary.slice(0, 159).join("") + "…" : intro;
+    }
+    if (info.length) {
+      var afterSettings = sections.length && sections[0].items[0].key.startsWith("arg.") ? 1 : 0;
+      sections.splice(afterSettings, 0, { type: "group", title: "📦 模块信息", items: info });
+      panelVersion = 2;
+    }
+  }
+
   return {
-    version: 1,
+    version: panelVersion,
     sections: sections,
     unknown: unknown.join("&")
   };
@@ -553,6 +737,10 @@
     var meta = allItems[k];
     var serialized;
 
+    if (meta && k.startsWith("arg.")) {
+      if (v !== meta.value) parts.push(k + "=" + encodeURIComponent(String(v)));
+      return;
+    }
     if (meta && meta.type === "switch") {
       serialized = v ? meta.onValue : meta.offValue;
     } else if (meta && meta.type === "tags") {
@@ -570,7 +758,7 @@
   });
 
   if (typeof values.__unknown === "string" && values.__unknown) parts.push(values.__unknown);
-  return parts.join("&");
+  return parts.join("&").replace(/[, \r\n]/g, encodeURIComponent);
 };
 
 // end ==== Parser Helper UI by Quantumult-X (918+) ====
@@ -589,7 +777,10 @@
 
 let link0 = typeof $resource.link == "string" ? $resource.link : ""
 let content0 = typeof $resource.content == "string" ? $resource.content : ""
-let subinfo = $resource.info
+// 991+ 仅实际下载提供这两项；链接参数始终读原始 link。
+const responseHeaders = version >= 991 && $resource.headers || {}
+const responseURL = version >= 991 && typeof $resource.url == "string" ? $resource.url : ""
+let subinfo = $resource.info || responseHeaders["subscription-userinfo"]
 var invalidParameter = false
 
 function DecodeParameter(value) {
@@ -678,7 +869,9 @@
 
 var retryUserAgent = ""
 var invalidUserAgent = false
-if (remoteResource && version >= 921 && !inRetry) {
+// 只改重写链接的 # 时 App 以原文重跑，retry 也拿不到新正文。
+const cachedRewrite = version >= 991 && $resource.type == "rewrite" && !responseURL && !$resource.headers
+if (remoteResource && version >= 921 && !inRetry && !cachedRewrite) {
   var agent = DecodeParameter(resourceParams.get("user-agent") ?? "")
   invalidUserAgent = /[\x00-\x1f\x7f-\x9f\u2028\u2029]/.test(agent)
   retryUserAgent = agent.trim() || (resourceParams.get("UA") === "1" ? UA_Retry : "")
@@ -1204,6 +1397,7 @@
 // flag=1,2,3 分别为节点、重写、分流。
 var flag = 1
 var resourceError = ""
+var moduleIssues = null
 var rocketSubscription = nodeTarget && /^shadowrocket:\/\/add\/sub:\/\//i.test(content0.trim())
 var rocketLink = rocketSubscription && /^shadowrocket:\/\/add\/(sub:\/\/[^?#\s]+)(?:\?([^#\r\n]*))?(?:#([^\r\n]*))?$/i.exec(content0.trim())
 var subscriptionURL = SubscriptionURL(rocketLink ? rocketLink[1] : content0)
@@ -1232,6 +1426,176 @@
   return ""
 }
 
+// 在格式识别前展开模块声明。面板与主流程共享声明，正文按来源单次替换，不执行模板代码。
+function ApplyModuleArguments(text) {
+  var schema = $parser.hashSchema()
+  if (schema.version !== 2) return text
+  moduleIssues = RuleFailureLog()
+  // 参数名区分大小写，原始文本不参与节点改名宏（$type、$index 等）的预处理。
+  var overrides = new Map()
+  if (para.includes("#")) {
+    for (var pair of para.slice(para.indexOf("#") + 1).split("&")) {
+      var pos = pair.indexOf("=")
+      if (pos <= 4 || !pair.startsWith("arg.")) continue
+      var key
+      try { key = decodeURIComponent(pair.slice(4, pos)) } catch (err) { continue }
+      if (!overrides.has(key)) overrides.set(key, pair.slice(pos + 1))
+    }
+  }
+  var args = Object.create(null)
+  for (var item of schema.sections[0].items) {
+    var {name, source, spec} = item.binding
+    var raw = overrides.get(name)
+    var value = String(item.value)
+    if (raw !== undefined) {
+      try { value = decodeURIComponent(raw) }
+      catch (err) { throw new Error(item.label + " 的参数编码无效") }
+    }
+    if (/[\x00-\x1f\x7f\u0085\u2028\u2029]/.test(value)) throw new Error(item.label + " 只能填写单行内容")
+    if (item.type == "switch") {
+      if (!/^(true|false|1|0)$/i.test(value)) throw new Error(item.label + " 需要开关值")
+      value = /^(true|1)$/i.test(value) ? "true" : "false"
+    }
+    if (item.type == "select" && !item.options.some(option => option.value === value)) {
+      throw new Error("请重新选择「" + item.label + "」")
+    }
+    var numeric = /^(number|integer)$/i.test(spec["value-type"])
+    if (numeric && value && (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(value) || !Number.isFinite(+value) ||
+        spec["value-type"] == "integer" && !Number.isSafeInteger(+value))) throw new Error(item.label + " 的数字无效")
+    if (source == "stash") {
+      var size = numeric ? Number(value) : Array.from(value).length
+      if (spec.required == "true" && !value.trim()) throw new Error("请填写「" + item.label + "」")
+      if (value && (size < Number(spec[numeric ? "minimum" : "min-length"]) ||
+          size > Number(spec[numeric ? "maximum" : "max-length"]))) throw new Error(item.label + " 超出允许范围")
+    }
+    args[name] = { source, value, numeric, toggle: item.type == "switch" }
+  }
+
+  if (schema.sections[0].items[0].binding.source == "stash") return StashModuleRewrites(text, args)
+  var section = ""
+  var expanded = text.split("\n").map(line => {
+    var row = line.trim()
+    if (!row || /^(#|;|\/\/)/.test(row)) return line
+    var header = /^\[([\w -]+)\]/.exec(row)
+    if (header) { section = header[1].trim().toLowerCase(); return line }
+    if (section == "argument") return ""
+    if (section == "rewrite" || section == "script") {
+      row = LoonArgumentRow(row, args)
+    }
+    if (!row.includes("{{{")) return row === line.trim() ? line : row
+    var disabled = false, missing = false
+    var replaced = row.replace(/\{\{\{([^{}\r\n]+)\}\}\}/g, (token, key) => {
+      var arg = args[key]
+      if (!arg || arg.source == "loon") { missing = true; return token }
+      if (arg.toggle && arg.source == "qx") {
+        if (arg.value == "false") disabled = true
+        return ""
+      }
+      return arg.value
+    }).trim()
+    if (missing) {
+      moduleIssues.push({rule: line, reason: "引用了未声明的模块参数"})
+      return ""
+    }
+    if (!disabled) return replaced
+    // 官方示例用行首开关控制整条规则。关闭后保留原生禁用行，使全部关闭仍可保存。
+    return RuleNoteMap(replaced, body => /^\S+\s+url\s+/i.test(body) ?
+      body.replace(/\s+url\s+/i, " -url ") : "")
+  }).join("\n")
+  if (moduleIssues.length && expanded.split("\n").every(row => IsRuleMetadata(row) || /^\[.*\]$/.test(row.trim()))) {
+    throw new Error("引用了未声明的模块参数")
+  }
+  return expanded
+}
+
+// 只折叠独立的布尔门控。其它匹配条件仍由 Loon 转换器判断，不能丢掉复合条件。
+function LoonArgumentRow(row, args) {
+  if (!row.includes("${")) return row
+  var disabled = false
+  row = row.replace(/^((?:request|response)\s+if\s+)\$\{([\w.-]+)\}(?:\s*==\s*(true|false))?\s*&&\s*/i,
+    (all, prefix, key, expected) => {
+      var arg = args[key]
+      if (arg?.source != "loon" || !arg.toggle) return all
+      disabled = arg.value !== (expected || "true").toLowerCase()
+      return prefix
+    })
+  row = row.replace(/^((?:request|response)\s+if\s+\$\{url\}\s*~=\s*\/(?:\\.|[^/\\])+\/i?)\s*&&\s*\$\{([\w.-]+)\}(?:\s*==\s*(true|false))?(?=\s+then\s)/i,
+    (all, prefix, key, expected) => {
+      var arg = args[key]
+      if (arg?.source != "loon" || !arg.toggle) return all
+      disabled ||= arg.value !== (expected || "true").toLowerCase()
+      return prefix
+    })
+  // 不触碰匹配表达式中的 url、请求头等运行时变量。
+  var then = /\s+then\s+/i.exec(row)
+  if (!then && !/^http-(?:request|response)\b/i.test(row)) return row
+  var start = then ? then.index + then[0].length : 0
+  var action = row.slice(start).replace(/("(?:\\.|[^"\\])*")|\$\{([^{}]+)\}/g, (token, literal, key) => {
+    if (literal) return token
+    var arg = args[key]
+    if (arg?.source != "loon") return token
+    if (arg.toggle) return arg.value
+    if (arg.numeric && arg.value) return String(Number(arg.value))
+    return JSON.stringify(arg.value)
+  })
+  row = row.slice(0, start) + action
+  if (!disabled) return row
+  try { return LoonRewrite2QX(row, "modern").replace(" url ", " -url ") }
+  catch (err) { return "" }
+}
+
+// 先解析 YAML，再替换标量，参数里的冒号、#、逗号不会生成额外字段。
+function StashModuleRewrites(text, args) {
+  var config = new YAML().parse(text)
+  var http = config?.http
+  if (!http || typeof http != "object") return text
+  function expand(s) {
+    return s.replace(/(\$?)\$\{args\.([\w-]+)\}/g, (token, escape, key) => {
+      if (escape) return token.slice(1)
+      if (!args[key]) throw new Error("未声明模块参数「" + key + "」")
+      return args[key].value
+    })
+  }
+  var rows = []
+  for (var key of ["url-rewrite", "body-rewrite"]) {
+    if (!Array.isArray(http[key])) continue
+    for (var rule of http[key]) {
+      if (typeof rule != "string" || /[\r\n]/.test(rule)) continue
+      var row = expand(rule).trim()
+      if (key == "body-rewrite") row = row.replace(/^(\S+)\s+(request|response)-jq\s+/, "$1 $2-body-json-jq ")
+      rows.push(row)
+    }
+  }
+  // Stash 脚本引用只处理有明确远程地址、阶段和匹配条件的条目。
+  if (Array.isArray(http.script)) {
+    for (var script of http.script) {
+      if (!script || typeof script != "object") continue
+      var provider = config["script-providers"]?.[expand(String(script.name ?? ""))]
+      var url = ModuleScriptURL(expand(String(provider?.url ?? "")))
+      var pattern = expand(String(script.match ?? ""))
+      var phase = expand(String(script.type ?? ""))
+      var body = expand(String(script["require-body"] ?? "false"))
+      if (!/^https?:\/\/[^\s<>"']+$/i.test(url) || !/^\S+$/.test(pattern) ||
+          !/^(request|response)$/.test(phase) || !/^(true|false)$/.test(body) ||
+          Object.keys(script).some(key => !/^(name|type|match|require-body|timeout|max-size|binary-mode)$/.test(key))) {
+        moduleIssues.push({rule: pattern, reason: "Stash 脚本地址、匹配条件或运行参数无法完整转换"})
+        continue
+      }
+      rows.push(pattern + " url script-" + phase + (body == "true" ? "-body " : "-header ") + url)
+    }
+  }
+  if (!rows.length) {
+    if (moduleIssues.length) throw new Error(moduleIssues.groups[0].reason)
+    return text
+  }
+  if (Array.isArray(http.mitm)) {
+    var hosts = http.mitm.filter(host => typeof host == "string" && !/[\r\n]/.test(host)).map(expand)
+    if (hosts.length) rows.push("hostname = " + hosts.join(", "))
+  }
+  return "[URL Rewrite]\n" + rows.join("\n")
+}
+
+
 function Parser() {
   if (nodeTarget && subinfo) {
     headerFlow = SubFlow()
@@ -1249,6 +1613,10 @@
     if (/^https?:\/\/(?:www\.)?github\.com\//i.test(link0) && IsHTML(content0)) {
       content0 = ToRaw(content0)
     }
+    if (typeQ == "rewrite" && /(?:#!arg|\[\s*argument\s*\]|^arguments-version:)/im.test(content0)) {
+      try { content0 = ApplyModuleArguments(content0) }
+      catch (err) { return FailResource("模块参数无效。" + err.message) }
+    }
     var loonLink = /^(?:https?:\/\/(?:www\.)?nsloon\.com\/openloon\/|loon:\/\/)import\?(plugin|nodelist|rules|sub)=(.+)$/i.exec(link0)
     if (loonLink) {
       var url = /^https?%3a/i.test(loonLink[2]) ? DecodeParameter(loonLink[2]) : loonLink[2]
@@ -1335,6 +1703,17 @@
   }
 }
 
+// 下载提示只在正文无法直接确定格式时使用，不能让错误的 MIME 类型覆盖可用规则。
+function ResponseFilename() {
+  var field = String(responseHeaders["content-disposition"] || "")
+  var extended = /(?:^|;)\s*filename\*\s*=\s*UTF-8'[^']*'([^;]+)/i.exec(field)
+  if (extended) {
+    try { return decodeURIComponent(extended[1].trim()) } catch (err) {}
+  }
+  var plain = /(?:^|;)\s*filename\s*=\s*(?:"([^"]+)"|([^;]+))/i.exec(field)
+  return plain ? (plain[1] || plain[2]).trim() : ""
+}
+
 function IsHTML(content) {
   var body = content.trimStart()
   while (body.startsWith("<!--")) {
@@ -1559,7 +1938,7 @@
 }
 
 function ResourceParse(body, routingRules) {
-  var ruleReport = {failures: RuleFailureLog(), hostnameFailures: [], changes: new Map(), warnings: [],
+  var ruleReport = {failures: moduleIssues || RuleFailureLog(), hostnameFailures: [], changes: new Map(), warnings: [],
     filtered: 0, duplicates: 0, hostnameFiltered: 0, hostnameEmpty: false,
     ignoredRegex: false, rewriteRequired: false}
   //预处理，分流/重写等处理完成
@@ -2144,6 +2523,7 @@
     const ProfileCheck = (item) => subs.indexOf(item) != -1; //是否为quanx配置文件
     var subsn = subs.split("\n")
     function hasRewriteAction() {
+      if (moduleIssues && /[ \t]-url[ \t]/.test(subs)) return true
       if (typeQ == "rewrite" && (rewriteProfileSection.test(subs) ||
           subsn.some(row => /\bscript[-_]path\s*=/i.test(row) || NativeRewriteSpacing(row) != row || /^["']?\^?https?/i.test(row.trim()) && ShortReject(row)))) return true
       if (!RewriteK.some(RewriteCheck)) return false
@@ -2311,7 +2691,9 @@
     } else if (QXProfile.every(ProfileCheck)) {
       typec = "profile"
       type = "profile"  //默认配置类型
-    } else if (/\.[cm]?js$/i.test(link0.split(/[?#]/)[0])) {
+    } else if (/\.[cm]?js$/i.test(link0.split(/[?#]/)[0]) ||
+        /\.[cm]?js$/i.test(responseURL.split(/[?#]/)[0]) || /\.[cm]?js$/i.test(ResponseFilename()) ||
+        /^(?:application|text)\/(?:x-)?(?:java|ecma)script\b/i.test(responseHeaders["content-type"] || "")) {
       type = "JS-0"
     }
     return type
@@ -3103,7 +3485,9 @@
 }
 
 function IsLoonPlugin() {
-  return /\.(?:lpx|plugin)(?:[?#]|$)/i.test(link0)
+  if (/\.(?:lpx|plugin)(?:[?#]|$)/i.test(link0)) return true
+  if (typeQ != "rewrite" || !remoteResource || /\.(?:sgmodule|snippet|module)$/i.test(link0.split(/[?#]/)[0])) return false
+  return /\.(?:lpx|plugin)$/i.test(responseURL.split(/[?#]/)[0]) || /\.(?:lpx|plugin)$/i.test(ResponseFilename())
 }
 
 function LoonRewriteKind(row, section = "", loonModule = false) {
@@ -3128,6 +3512,23 @@
   return (ignoreCase ? "(?i)" : "") + pattern
 }
 
+// 仅外部模块中明确写成 ./ 或 ../ 的脚本地址按远程路径补全。原生脚本及裸文件名仍走本地。
+function ModuleScriptURL(path) {
+  if (!remoteResource || !(version >= 991) || !/^\.\.?\//.test(path) || /[\s\x00-\x1f\x7f<>"\\]/.test(path)) return path
+  var base = /^(https?:\/\/[^/?#@\\\s]+)(\/[^?#\\\s]*)?(?:[?#]|$)/i.exec(responseURL || link0)
+  if (!base || /[,<>"]/.test(base[0])) return path
+  var parts = (base[2] || "/").split("/")
+  parts.pop()
+  var target = path.split(/[?#]/, 1)[0]
+  for (var piece of target.split("/")) {
+    if (piece == ".") continue
+    if (piece == "..") {
+      if (parts.length > 1) parts.pop()
+    } else parts.push(piece)
+  }
+  return base[1] + parts.join("/") + path.slice(target.length)
+}
+
 function LoonRewriteURL(url) {
   if (!/^https?:\/\/[^/?#]+/i.test(url) || /[\s\x00-\x1f\x7f<>"\\]|\$\{/.test(url)) {
     NodeInvalid("Loon 重写或脚本地址无法安全表示")
@@ -3141,13 +3542,14 @@
 }
 
 function LoonScriptRewrite(phase, pattern, url, options) {
-  if (!NodeBool(options.enable ?? options.enabled, true)) return ""
+  var enabled = NodeBool(options.enable ?? options.enabled, true)
+  if (!enabled && !moduleIssues) return ""
   if (Object.keys(options).some(key => !IgnoreScriptRuntimeOption(key) &&
       !/^(?:enable|enabled|tag|img[-_]url|script-path|requires[-_]body|debug)$/.test(key)) || NodeBool(options.debug, false)) {
     NodeInvalid("无法等价保留 Loon 脚本参数或运行选项")
   }
   var stage = NodeBool(options["requires-body"] ?? options.requires_body, false) ? "body" : "header"
-  return pattern + " url script-" + phase + "-" + stage + " " + LoonRewriteURL(url)
+  return pattern + (enabled ? " url " : " -url ") + "script-" + phase + "-" + stage + " " + LoonRewriteURL(ModuleScriptURL(url))
 }
 
 function LoonRewrite2QX(row, kind) {
@@ -3181,6 +3583,8 @@
     if (action[1] == "redirect" && args.length == 2 && /^30[27]$/.test(args[0])) {
       return pattern + " url " + args[0] + " " + LoonRewriteURL(LoonUnquote(args[1]))
     }
+    // 仅单参数 404 与原生 reject 同为空响应，不能丢掉第二个参数里的自定义正文。
+    if (action[1] == "reject" && args.length == 1 && args[0] == "404") return pattern + " url reject"
     if (/^(?:reject|reject_img|reject_dict|reject_array)$/.test(action[1]) && args.length == 1 && args[0] == "200") {
       return pattern + " url " + (action[1] == "reject" ? "reject-200" : action[1].replace("_", "-"))
     }
@@ -3301,12 +3705,14 @@
     var options = SurgeScriptOptions(legacy ? legacy[3] : named[1])
     var phase = /^(?:http-)(request|response)$/i.exec(legacy ? legacy[1] : options.type)?.[1].toLowerCase()
     var pattern = (legacy ? legacy[2] : options.pattern ?? "").replace(/^(["'])(.*)\1$/, "$2")
-    var path = options["script-path"] ?? ""
+    var path = ModuleScriptURL(options["script-path"] ?? "")
     if (!phase || !pattern || !path || /[\s\x00-\x1f\x7f]|^["']|["']$/.test(pattern) ||
         /[\s\x00-\x1f\x7f<>"']/.test(path)) NodeInvalid("Surge 脚本缺少可用的 URL 正则或脚本地址")
-    if (!NodeBool(options.enabled ?? options.enable, true)) return []
+    var enabled = NodeBool(options.enabled ?? options.enable, true)
+    if (!enabled && !moduleIssues) return []
     var body = NodeBool(options["requires-body"], false)
     var converted = RuleNoteJoin(note, pattern + " url script-" + phase + "-" + (body ? "body" : "header") + " " + path)
+    if (!enabled) return [RuleNoteMap(converted, body => body.replace(" url ", " -url "))]
     var changes = Object.keys(options).filter(key => !IgnoreScriptRuntimeOption(key) &&
       !/^(?:type|pattern|script-path|requires-body|enable|enabled|tag)$/.test(key) &&
       options[key] !== "" && (!/^(?:full-header-mode|debug)$/.test(key) || NodeBool(options[key], false)))
@@ -3380,6 +3786,10 @@
     for (var i = 0; i < subs.length; i++) {
         var noteParts = RuleNoteSplit(subs[i].trim());
         subi = noteParts.body;
+        if (moduleIssues && /^\S+\s+-url\s+\S+/.test(subi)) {
+            Nlist.push(subs[i])
+            continue
+        }
         var isHostname = /^hostname\s*=/i.test(subi)
         if (subi != "" && (subi.indexOf(" url ")!=-1 || /^(?:host(?:-suffix|-keyword|-wildcard)?|ip-cidr|ip6-cidr|geoip|ip-asn|user-agent|final)\s*,/i.test(subi) || subi.indexOf(" url-and-header ")!=-1 || isHostname)) {
             const notecheck = (item) => subi.indexOf(item) == 0
@@ -5884,6 +6294,8 @@
     }
     if (/^hostname\s*=/.test(body)) {
       hostnameCount += body.slice(body.indexOf("=") + 1).split(",").filter(host => host.trim()).length
+    } else if (moduleIssues && /^\S+\s+-url\s+/.test(body)) {
+      report.filtered++
     } else if (!/^-|^\S+\s+-\s+/.test(body)) {
       kept++
     }
@@ -6025,6 +6437,10 @@
         continue
       }
       if (surgeProfile && !rewriteProfileSection.test(section)) continue
+      if (moduleIssues && /^\S+\s+-url\s+\S+/.test(cnti)) {
+        cnt0.push(RuleNoteJoin(noteParts.note, cnti))
+        continue
+      }
       if (/^hostname\s*=/i.test(cnti)) {
         cnt0.push(originalRewrite)
         continue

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
-☑️ 资源解析器 ©𝐒𝐡𝐚𝐰𝐧  ⟦2026-12-26 06:38⟧
+☑️ 资源解析器 ©𝐒𝐡𝐚𝐰𝐧  ⟦2026-12-30 18:40⟧
 ----------------------------------------------------------
 🛠 发现 𝐁𝐔𝐆 请反馈: https://t.me/ShawnKOP_Parser_Bot
 ⛳️ 关注 🆃🅶 相关频道: https://t.me/QuanX_API
@@ -125,9 +125,202 @@
 // ==== Parser Helper UI by Quantumult-X (918+) ====
 var $parser = $parser || {};
 
-// schema：作者声明的全部参数（不带 value）
+// 解析器参数按需添加，模块参数带来源声明的默认值。
 $parser.hashSchema = function() {
-  // helper 必须定义在函数体内部 —— 协议要求三个函数自包含
+  // v2 三个入口会被单独提取。声明只在这里读取，主流程也用同一份默认值。
+  function _moduleItems(content) {
+    var items = [],
+      seen = Object.create(null);
+
+    function scalar(value) {
+      var s = value.trim();
+      if (/^".*"$/.test(s)) {
+        try {
+          return JSON.parse(s);
+        } catch (e) {
+          return s.slice(1, -1);
+        }
+      }
+      return /^'.*'$/.test(s) ? s.slice(1, -1).replace(/''/g, "'") : s;
+    }
+
+    function fields(text) {
+      var list = [],
+        start = 0,
+        quote = "";
+      for (var i = 0; i < text.length; i++) {
+        var c = text[i];
+        if (quote) {
+          if (c === "\\") i++;
+          else if (c === quote) quote = "";
+        } else if (c === '"' || c === "'") quote = c;
+        else if (c === ",") {
+          list.push(text.slice(start, i).trim());
+          start = i + 1;
+        }
+      }
+      return list.concat(text.slice(start).trim());
+    }
+
+    function add(source, name, spec) {
+      if (!name || seen[name] || /[{}\x00-\x1f]/.test(name)) return;
+      var key;
+      try {
+        key = "arg." + encodeURIComponent(name);
+      } catch (e) {
+        return;
+      }
+      var type = spec.type === "input" ? "text" : spec.type;
+      var item = {
+        type: type,
+        key: key,
+        label: spec.title || name,
+        value: spec.default || ""
+      };
+      if (spec.description) item.description = spec.description;
+      if (type === "switch") {
+        item.onValue = "true";
+        item.offValue = "false";
+        item.value = /^(true|1|yes|on)$/i.test(item.value);
+      } else if (type === "select") {
+        if (!spec.options || !spec.options.length) return;
+        item.options = spec.options.filter(function(option) {
+            return option.value !== undefined;
+          })
+          .map(function(option) {
+            return {
+              label: option.label || option.value,
+              value: option.value
+            };
+          });
+        if (!item.options.length) return;
+        if (source === "stash" && spec.default === undefined) {
+          item.options = [{
+            label: "请选择",
+            value: ""
+          }].concat(item.options);
+        }
+      } else if (type !== "text") return;
+      // 绑定规则仅供 JS 主流程读取，不写入原生控件 JSON。
+      Object.defineProperty(item, "binding", {
+        value: {
+          source: source,
+          name: name,
+          spec: spec
+        }
+      });
+      seen[name] = true;
+      items.push(item);
+    }
+
+    var lines = content.split(/\r?\n/);
+    // 面板没有全局 YAML()。只读取 Stash v1 的块式声明，正文留给原有 YAML 解析器。
+    if (/^arguments-version:[ \t]*1[ \t]*(?:#.*)?\r?$/m.test(content)) {
+      var indent = 0,
+        spec, option, name, inside = false;
+      for (var line of lines) {
+        if (/^(?:\s*#|\s*$)/.test(line)) continue;
+        if (/^arguments:\s*(?:#.*)?$/.test(line)) {
+          inside = true;
+          continue;
+        }
+        if (!inside) continue;
+        if (/^\S/.test(line)) break;
+        var field = /^( +)(-\s+)?([a-zA-Z][\w-]*)\s*:\s*(.*)$/.exec(line);
+        if (!field) continue;
+        if (!indent) indent = field[1].length;
+        var prop = field[3],
+          value = scalar(field[4].replace(
+            /("(?:\\.|[^"\\])*"|'(?:''|[^'])*')|\s+#.*$/g,
+            function(_, s) {
+              return s || "";
+            }));
+        if (field[1].length === indent) {
+          if (spec) add("stash", name, spec);
+          name = prop;
+          spec = Object.create(null);
+          spec.options = [];
+          option = null;
+        } else if (field[2] || option && field[1].length > option.depth) {
+          if (field[2]) {
+            option = {
+              depth: field[1].length
+            };
+            spec.options.push(option);
+          }
+          if (prop === "label" || prop === "value") option[prop] = value;
+        } else if (prop !== "options") spec[prop] = value;
+      }
+      if (spec) add("stash", name, spec);
+      return items;
+    }
+
+    var desc = /^[ \t]*#!arguments-desc[ \t]*=[ \t]*(.*)$/im.exec(content);
+    var loon = false;
+    lines.forEach(function(line) {
+      line = line.trim();
+      if (/^\[.+\]/.test(line)) loon = /^\[\s*argument\s*\]/i.test(line);
+      var arg = /^#!arg\s+(switch|text|select)\s+([^\s=]+)\s*=\s*(.*)$/i
+        .exec(line);
+      if (arg) {
+        var type = arg[1].toLowerCase();
+        var values = type === "select" ? arg[3].split(/\s*\|\s*/).filter(
+          Boolean) : [arg[3]];
+        add("qx", arg[2], {
+          type: type,
+          default: values[0],
+          options: values.map(choice)
+        });
+        return;
+      }
+      var surge = /^#!arguments\s*=\s*(.*)$/i.exec(line);
+      if (surge) {
+        fields(surge[1]).forEach(function(pair, i) {
+          var split = pair.indexOf(":");
+          var name = (split < 0 ? pair : pair.slice(0, split)).trim();
+          var value = split < 0 ? "" : scalar(pair.slice(split + 1));
+          add("surge", name, {
+            type: /^(true|false)$/i.test(value) ? "switch" :
+              "text",
+            default: value,
+            description: !i && desc ? desc[1].replace(/\\n/g,
+              "\n") : ""
+          });
+        });
+        return;
+      }
+      var plugin = loon &&
+        /^([^\s=;#]+)\s*=\s*(input|select|switch)\s*(?:,(.*))?$/i.exec(
+          line);
+      if (plugin) {
+        var spec = {
+          type: plugin[2].toLowerCase(),
+          options: []
+        };
+        fields(plugin[3] || "").forEach(function(entry) {
+          var meta = /^(tag|desc|type)\s*=\s*(.*)$/i.exec(entry);
+          if (meta) spec[{
+            tag: "title",
+            desc: "description",
+            type: "value-type"
+          } [meta[1].toLowerCase()]] = scalar(meta[2]);
+          else if (entry) spec.options.push(choice(scalar(entry)));
+        });
+        spec.default = spec.options.length ? spec.options[0].value : "";
+        add("loon", plugin[1], spec);
+      }
+    });
+    return items;
+
+    function choice(value) {
+      return {
+        label: value,
+        value: value
+      };
+    }
+  }
+
+
   function _overrideOptions() {
     return [{
         label: "沿用来源",
@@ -761,6 +954,23 @@
     title: "⚙️ 高级设置",
     items: conversion.concat(_userAgentItems())
   });
+  if (resourceType === "rewrite" && typeof resource.content === "string" &&
+    resource.content &&
+    /(?:^[ \t]*#!arg(?:uments\s*=|\s)|^[ \t]*\[\s*argument\s*\]|^arguments-version:)/im
+    .test(resource.content)) {
+    var items = _moduleItems(resource.content);
+    if (items.length) {
+      sections.unshift({
+        type: "group",
+        title: "🧩 模块设置",
+        items: items
+      });
+      return {
+        version: 2,
+        sections: sections
+      };
+    }
+  }
   return {
     version: 1,
     sections: sections
@@ -769,11 +979,7 @@
 
 // hashToUI：回填已声明的字段，保留未识别参数的原文。
 $parser.hashToUI = function(hash) {
-  if (!hash) return {
-    version: 1,
-    sections: [],
-    unknown: ""
-  };
+  hash = hash || "";
 
   var schema = $parser.hashSchema();
   var allItems = Object.create(null);
@@ -793,6 +999,11 @@
     if (!p) return;
     var eq = p.indexOf("=");
     var k = eq < 1 ? "" : p.substring(0, eq).trim();
+    if (k.startsWith("arg.") && !allItems[k]) {
+      try {
+        k = "arg." + encodeURIComponent(decodeURIComponent(k.slice(4)));
+      } catch (err) {}
+    }
     if (k === "tls-verification" && allItems.cert) k = "cert";
     var raw = p.substring(eq + 1);
     if (k === "user-agent" && allItems.UA) {
@@ -812,6 +1023,19 @@
       unknown.push(p);
       return;
     }
+    if (k.startsWith("arg.")) {
+      try {
+        var value = decodeURIComponent(raw);
+        if (meta.type === "switch" && !/^(true|false|1|0)$/i.test(value))
+          throw new Error();
+        values[k] = meta.type === "switch" ? /^(true|1)$/i.test(value) :
+          value;
+      } catch (err) {
+        values[k] = undefined;
+        unknown.push(p);
+      }
+      return;
+    }
     if (meta.type === "switch") {
       // CDN 以非空值开启。其他开关兼容手写的 0。
       if (raw === meta.onValue || raw === meta.offValue || (raw === "0" &&
@@ -861,6 +1085,8 @@
   schema.sections.forEach(function(g) {
     var items = [];
     g.items.forEach(function(it) {
+      if (it.key.startsWith("arg.") && !(it.key in values)) values[it
+        .key] = it.value;
       if (values[it.key] === undefined) return;
 
       var clone = JSON.parse(JSON.stringify(it));
@@ -886,6 +1112,16 @@
         }
       }
 
+      if (it.key.startsWith("arg.") && it.value !== clone.value) {
+        var defaultLabel = it.type === "switch" ? (it.value ? "开启" :
+            "关闭") :
+          it.type === "select" ? it.options.find(option => option
+            .value === it.value)?.label : it.value;
+        if (defaultLabel && defaultLabel.length <= 48) {
+          clone.description = (clone.description ? clone.description +
+            "\n" : "") + "默认值为 " + defaultLabel;
+        }
+      }
       items.push(clone);
     });
 
@@ -899,8 +1135,70 @@
     }
   });
 
+  // info 只属于回填面板，无 key，不进入添加页或链接。仅读取顶层模块声明。
+  var resource = typeof $resource === "object" && $resource;
+  var build = typeof $environment === "object" && $environment ?
+    Number(String($environment.version || "").split("build")[1]) : 0;
+  var panelVersion = schema.version;
+  if (resource && resource.type === "rewrite" && resource.content && build >=
+    991) {
+    var meta = Object.create(null);
+    var stash = /^arguments-version:[ \t]*1\b/m.test(resource.content);
+    var header = String(resource.content).slice(0, 16384).replace(/^\uFEFF/,
+      "");
+    for (var line of header.split(/\r?\n/)) {
+      var pair =
+        /^[ \t]*#!(name|author|version|desc|description)[ \t]*=[ \t]*(.+)$/i
+        .exec(line);
+      if (!pair && stash) pair =
+        /^(name|author|version|desc|description):[ \t]*(.+)$/i.exec(line);
+      if (!pair) {
+        if (!stash && !/^\s*(?:[#;]|\/\/|$)/.test(line)) break;
+        continue;
+      }
+      var key = pair[1].toLowerCase();
+      var text = pair[2].trim().replace(/^(["'])(.*)\1$/, "$2")
+        .replace(
+          /\\n|[\x00-\x1f\x7f\u0085\u2028\u2029\u202a-\u202e\u2066-\u2069]/g,
+          " ").trim();
+      if (text && !/^[|>][-+]?$/.test(text) && !meta[key]) meta[key] = text;
+    }
+    var info = [];
+    var intro = meta.desc || meta.description;
+    for (var [key, label] of [
+        ["name", "名称"],
+        ["author", "作者"],
+        ["version", "版本"]
+      ]) {
+      if (meta[key]) info.push({
+        type: "info",
+        label: label,
+        value: meta[key]
+      });
+    }
+    if (intro && intro !== meta.name) {
+      var summary = Array.from(intro);
+      if (!info.length) info.push({
+        type: "info",
+        label: "说明"
+      });
+      info[0].description = summary.length > 160 ? summary.slice(0, 159).join(
+        "") + "…" : intro;
+    }
+    if (info.length) {
+      var afterSettings = sections.length && sections[0].items[0].key
+        .startsWith("arg.") ? 1 : 0;
+      sections.splice(afterSettings, 0, {
+        type: "group",
+        title: "📦 模块信息",
+        items: info
+      });
+      panelVersion = 2;
+    }
+  }
+
   return {
-    version: 1,
+    version: panelVersion,
     sections: sections,
     unknown: unknown.join("&")
   };
@@ -934,6 +1232,11 @@
     var meta = allItems[k];
     var serialized;
 
+    if (meta && k.startsWith("arg.")) {
+      if (v !== meta.value) parts.push(k + "=" + encodeURIComponent(
+        String(v)));
+      return;
+    }
     if (meta && meta.type === "switch") {
       serialized = v ? meta.onValue : meta.offValue;
     } else if (meta && meta.type === "tags") {
@@ -954,7 +1257,7 @@
 
   if (typeof values.__unknown === "string" && values.__unknown) parts.push(
     values.__unknown);
-  return parts.join("&");
+  return parts.join("&").replace(/[, \r\n]/g, encodeURIComponent);
 };
 
 // end ==== Parser Helper UI by Quantumult-X (918+) ====
@@ -975,7 +1278,11 @@
 
 let link0 = typeof $resource.link == "string" ? $resource.link : ""
 let content0 = typeof $resource.content == "string" ? $resource.content : ""
-let subinfo = $resource.info
+// 991+ 仅实际下载提供这两项；链接参数始终读原始 link。
+const responseHeaders = version >= 991 && $resource.headers || {}
+const responseURL = version >= 991 && typeof $resource.url == "string" ?
+  $resource.url : ""
+let subinfo = $resource.info || responseHeaders["subscription-userinfo"]
 var invalidParameter = false
 
 function DecodeParameter(value) {
@@ -1079,7 +1386,10 @@
 
 var retryUserAgent = ""
 var invalidUserAgent = false
-if (remoteResource && version >= 921 && !inRetry) {
+// 只改重写链接的 # 时 App 以原文重跑，retry 也拿不到新正文。
+const cachedRewrite = version >= 991 && $resource.type == "rewrite" && !
+  responseURL && !$resource.headers
+if (remoteResource && version >= 921 && !inRetry && !cachedRewrite) {
   var agent = DecodeParameter(resourceParams.get("user-agent") ?? "")
   invalidUserAgent = /[\x00-\x1f\x7f-\x9f\u2028\u2029]/.test(agent)
   retryUserAgent = agent.trim() || (resourceParams.get("UA") === "1" ?
@@ -1779,6 +2089,7 @@
 // flag=1,2,3 分别为节点、重写、分流。
 var flag = 1
 var resourceError = ""
+var moduleIssues = null
 var rocketSubscription = nodeTarget && /^shadowrocket:\/\/add\/sub:\/\//i.test(
   content0.trim())
 var rocketLink = rocketSubscription &&
@@ -1832,6 +2143,228 @@
   return ""
 }
 
+// 在格式识别前展开模块声明。面板与主流程共享声明，正文按来源单次替换，不执行模板代码。
+function ApplyModuleArguments(text) {
+  var schema = $parser.hashSchema()
+  if (schema.version !== 2) return text
+  moduleIssues = RuleFailureLog()
+  // 参数名区分大小写，原始文本不参与节点改名宏（$type、$index 等）的预处理。
+  var overrides = new Map()
+  if (para.includes("#")) {
+    for (var pair of para.slice(para.indexOf("#") + 1).split("&")) {
+      var pos = pair.indexOf("=")
+      if (pos <= 4 || !pair.startsWith("arg.")) continue
+      var key
+      try {
+        key = decodeURIComponent(pair.slice(4, pos))
+      } catch (err) {
+        continue
+      }
+      if (!overrides.has(key)) overrides.set(key, pair.slice(pos + 1))
+    }
+  }
+  var args = Object.create(null)
+  for (var item of schema.sections[0].items) {
+    var {
+      name,
+      source,
+      spec
+    } = item.binding
+    var raw = overrides.get(name)
+    var value = String(item.value)
+    if (raw !== undefined) {
+      try {
+        value = decodeURIComponent(raw)
+      } catch (err) {
+        throw new Error(item.label + " 的参数编码无效")
+      }
+    }
+    if (/[\x00-\x1f\x7f\u0085\u2028\u2029]/.test(value)) throw new Error(item
+      .label + " 只能填写单行内容")
+    if (item.type == "switch") {
+      if (!/^(true|false|1|0)$/i.test(value)) throw new Error(item.label +
+        " 需要开关值")
+      value = /^(true|1)$/i.test(value) ? "true" : "false"
+    }
+    if (item.type == "select" && !item.options.some(option => option.value ===
+        value)) {
+      throw new Error("请重新选择「" + item.label + "」")
+    }
+    var numeric = /^(number|integer)$/i.test(spec["value-type"])
+    if (numeric && value && (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(
+          value) || !Number.isFinite(+value) ||
+        spec["value-type"] == "integer" && !Number.isSafeInteger(+value)))
+    throw new Error(item.label + " 的数字无效")
+    if (source == "stash") {
+      var size = numeric ? Number(value) : Array.from(value).length
+      if (spec.required == "true" && !value.trim()) throw new Error("请填写「" +
+        item.label + "」")
+      if (value && (size < Number(spec[numeric ? "minimum" : "min-length"]) ||
+          size > Number(spec[numeric ? "maximum" : "max-length"])))
+      throw new Error(item.label + " 超出允许范围")
+    }
+    args[name] = {
+      source,
+      value,
+      numeric,
+      toggle: item.type == "switch"
+    }
+  }
+
+  if (schema.sections[0].items[0].binding.source == "stash")
+  return StashModuleRewrites(text, args)
+  var section = ""
+  var expanded = text.split("\n").map(line => {
+    var row = line.trim()
+    if (!row || /^(#|;|\/\/)/.test(row)) return line
+    var header = /^\[([\w -]+)\]/.exec(row)
+    if (header) {
+      section = header[1].trim().toLowerCase();
+      return line
+    }
+    if (section == "argument") return ""
+    if (section == "rewrite" || section == "script") {
+      row = LoonArgumentRow(row, args)
+    }
+    if (!row.includes("{{{")) return row === line.trim() ? line : row
+    var disabled = false,
+      missing = false
+    var replaced = row.replace(/\{\{\{([^{}\r\n]+)\}\}\}/g, (token,
+    key) => {
+      var arg = args[key]
+      if (!arg || arg.source == "loon") {
+        missing = true;
+        return token
+      }
+      if (arg.toggle && arg.source == "qx") {
+        if (arg.value == "false") disabled = true
+        return ""
+      }
+      return arg.value
+    }).trim()
+    if (missing) {
+      moduleIssues.push({
+        rule: line,
+        reason: "引用了未声明的模块参数"
+      })
+      return ""
+    }
+    if (!disabled) return replaced
+    // 官方示例用行首开关控制整条规则。关闭后保留原生禁用行，使全部关闭仍可保存。
+    return RuleNoteMap(replaced, body => /^\S+\s+url\s+/i.test(body) ?
+      body.replace(/\s+url\s+/i, " -url ") : "")
+  }).join("\n")
+  if (moduleIssues.length && expanded.split("\n").every(row => IsRuleMetadata(
+      row) || /^\[.*\]$/.test(row.trim()))) {
+    throw new Error("引用了未声明的模块参数")
+  }
+  return expanded
+}
+
+// 只折叠独立的布尔门控。其它匹配条件仍由 Loon 转换器判断，不能丢掉复合条件。
+function LoonArgumentRow(row, args) {
+  if (!row.includes("${")) return row
+  var disabled = false
+  row = row.replace(
+    /^((?:request|response)\s+if\s+)\$\{([\w.-]+)\}(?:\s*==\s*(true|false))?\s*&&\s*/i,
+    (all, prefix, key, expected) => {
+      var arg = args[key]
+      if (arg?.source != "loon" || !arg.toggle) return all
+      disabled = arg.value !== (expected || "true").toLowerCase()
+      return prefix
+    })
+  row = row.replace(
+    /^((?:request|response)\s+if\s+\$\{url\}\s*~=\s*\/(?:\\.|[^/\\])+\/i?)\s*&&\s*\$\{([\w.-]+)\}(?:\s*==\s*(true|false))?(?=\s+then\s)/i,
+    (all, prefix, key, expected) => {
+      var arg = args[key]
+      if (arg?.source != "loon" || !arg.toggle) return all
+      disabled ||= arg.value !== (expected || "true").toLowerCase()
+      return prefix
+    })
+  // 不触碰匹配表达式中的 url、请求头等运行时变量。
+  var then = /\s+then\s+/i.exec(row)
+  if (!then && !/^http-(?:request|response)\b/i.test(row)) return row
+  var start = then ? then.index + then[0].length : 0
+  var action = row.slice(start).replace(/("(?:\\.|[^"\\])*")|\$\{([^{}]+)\}/g, (
+    token, literal, key) => {
+    if (literal) return token
+    var arg = args[key]
+    if (arg?.source != "loon") return token
+    if (arg.toggle) return arg.value
+    if (arg.numeric && arg.value) return String(Number(arg.value))
+    return JSON.stringify(arg.value)
+  })
+  row = row.slice(0, start) + action
+  if (!disabled) return row
+  try {
+    return LoonRewrite2QX(row, "modern").replace(" url ", " -url ")
+  } catch (err) {
+    return ""
+  }
+}
+
+// 先解析 YAML，再替换标量，参数里的冒号、#、逗号不会生成额外字段。
+function StashModuleRewrites(text, args) {
+  var config = new YAML().parse(text)
+  var http = config?.http
+  if (!http || typeof http != "object") return text
+
+  function expand(s) {
+    return s.replace(/(\$?)\$\{args\.([\w-]+)\}/g, (token, escape, key) => {
+      if (escape) return token.slice(1)
+      if (!args[key]) throw new Error("未声明模块参数「" + key + "」")
+      return args[key].value
+    })
+  }
+  var rows = []
+  for (var key of ["url-rewrite", "body-rewrite"]) {
+    if (!Array.isArray(http[key])) continue
+    for (var rule of http[key]) {
+      if (typeof rule != "string" || /[\r\n]/.test(rule)) continue
+      var row = expand(rule).trim()
+      if (key == "body-rewrite") row = row.replace(
+        /^(\S+)\s+(request|response)-jq\s+/, "$1 $2-body-json-jq ")
+      rows.push(row)
+    }
+  }
+  // Stash 脚本引用只处理有明确远程地址、阶段和匹配条件的条目。
+  if (Array.isArray(http.script)) {
+    for (var script of http.script) {
+      if (!script || typeof script != "object") continue
+      var provider = config["script-providers"]?.[expand(String(script.name ??
+        ""))]
+      var url = ModuleScriptURL(expand(String(provider?.url ?? "")))
+      var pattern = expand(String(script.match ?? ""))
+      var phase = expand(String(script.type ?? ""))
+      var body = expand(String(script["require-body"] ?? "false"))
+      if (!/^https?:\/\/[^\s<>"']+$/i.test(url) || !/^\S+$/.test(pattern) ||
+        !/^(request|response)$/.test(phase) || !/^(true|false)$/.test(body) ||
+        Object.keys(script).some(key => !
+          /^(name|type|match|require-body|timeout|max-size|binary-mode)$/.test(
+            key))) {
+        moduleIssues.push({
+          rule: pattern,
+          reason: "Stash 脚本地址、匹配条件或运行参数无法完整转换"
+        })
+        continue
+      }
+      rows.push(pattern + " url script-" + phase + (body == "true" ? "-body " :
+        "-header ") + url)
+    }
+  }
+  if (!rows.length) {
+    if (moduleIssues.length) throw new Error(moduleIssues.groups[0].reason)
+    return text
+  }
+  if (Array.isArray(http.mitm)) {
+    var hosts = http.mitm.filter(host => typeof host == "string" && !/[\r\n]/
+      .test(host)).map(expand)
+    if (hosts.length) rows.push("hostname = " + hosts.join(", "))
+  }
+  return "[URL Rewrite]\n" + rows.join("\n")
+}
+
+
 function Parser() {
   if (nodeTarget && subinfo) {
     headerFlow = SubFlow()
@@ -1854,6 +2387,14 @@
       content0)) {
       content0 = ToRaw(content0)
     }
+    if (typeQ == "rewrite" &&
+      /(?:#!arg|\[\s*argument\s*\]|^arguments-version:)/im.test(content0)) {
+      try {
+        content0 = ApplyModuleArguments(content0)
+      } catch (err) {
+        return FailResource("模块参数无效。" + err.message)
+      }
+    }
     var loonLink =
       /^(?:https?:\/\/(?:www\.)?nsloon\.com\/openloon\/|loon:\/\/)import\?(plugin|nodelist|rules|sub)=(.+)$/i
       .exec(link0)
@@ -1974,6 +2515,19 @@
   }
 }
 
+// 下载提示只在正文无法直接确定格式时使用，不能让错误的 MIME 类型覆盖可用规则。
+function ResponseFilename() {
+  var field = String(responseHeaders["content-disposition"] || "")
+  var extended = /(?:^|;)\s*filename\*\s*=\s*UTF-8'[^']*'([^;]+)/i.exec(field)
+  if (extended) {
+    try {
+      return decodeURIComponent(extended[1].trim())
+    } catch (err) {}
+  }
+  var plain = /(?:^|;)\s*filename\s*=\s*(?:"([^"]+)"|([^;]+))/i.exec(field)
+  return plain ? (plain[1] || plain[2]).trim() : ""
+}
+
 function IsHTML(content) {
   var body = content.trimStart()
   while (body.startsWith("<!--")) {
@@ -2266,7 +2820,7 @@
 
 function ResourceParse(body, routingRules) {
   var ruleReport = {
-    failures: RuleFailureLog(),
+    failures: moduleIssues || RuleFailureLog(),
     hostnameFailures: [],
     changes: new Map(),
     warnings: [],
@@ -3058,6 +3612,7 @@
   var subsn = subs.split("\n")
 
   function hasRewriteAction() {
+    if (moduleIssues && /[ \t]-url[ \t]/.test(subs)) return true
     if (typeQ == "rewrite" && (rewriteProfileSection.test(subs) ||
         subsn.some(row => /\bscript[-_]path\s*=/i.test(row) ||
           NativeRewriteSpacing(row) != row || /^["']?\^?https?/i.test(row
@@ -3287,7 +3842,11 @@
   } else if (QXProfile.every(ProfileCheck)) {
     typec = "profile"
     type = "profile" //默认配置类型
-  } else if (/\.[cm]?js$/i.test(link0.split(/[?#]/)[0])) {
+  } else if (/\.[cm]?js$/i.test(link0.split(/[?#]/)[0]) ||
+    /\.[cm]?js$/i.test(responseURL.split(/[?#]/)[0]) || /\.[cm]?js$/i.test(
+      ResponseFilename()) ||
+    /^(?:application|text)\/(?:x-)?(?:java|ecma)script\b/i.test(responseHeaders[
+      "content-type"] || "")) {
     type = "JS-0"
   }
   return type
@@ -4237,7 +4796,11 @@
 }
 
 function IsLoonPlugin() {
-  return /\.(?:lpx|plugin)(?:[?#]|$)/i.test(link0)
+  if (/\.(?:lpx|plugin)(?:[?#]|$)/i.test(link0)) return true
+  if (typeQ != "rewrite" || !remoteResource || /\.(?:sgmodule|snippet|module)$/i
+    .test(link0.split(/[?#]/)[0])) return false
+  return /\.(?:lpx|plugin)$/i.test(responseURL.split(/[?#]/)[0]) ||
+    /\.(?:lpx|plugin)$/i.test(ResponseFilename())
 }
 
 function LoonRewriteKind(row, section = "", loonModule = false) {
@@ -4268,6 +4831,25 @@
   return (ignoreCase ? "(?i)" : "") + pattern
 }
 
+// 仅外部模块中明确写成 ./ 或 ../ 的脚本地址按远程路径补全。原生脚本及裸文件名仍走本地。
+function ModuleScriptURL(path) {
+  if (!remoteResource || !(version >= 991) || !/^\.\.?\//.test(path) ||
+    /[\s\x00-\x1f\x7f<>"\\]/.test(path)) return path
+  var base = /^(https?:\/\/[^/?#@\\\s]+)(\/[^?#\\\s]*)?(?:[?#]|$)/i.exec(
+    responseURL || link0)
+  if (!base || /[,<>"]/.test(base[0])) return path
+  var parts = (base[2] || "/").split("/")
+  parts.pop()
+  var target = path.split(/[?#]/, 1)[0]
+  for (var piece of target.split("/")) {
+    if (piece == ".") continue
+    if (piece == "..") {
+      if (parts.length > 1) parts.pop()
+    } else parts.push(piece)
+  }
+  return base[1] + parts.join("/") + path.slice(target.length)
+}
+
 function LoonRewriteURL(url) {
   if (!/^https?:\/\/[^/?#]+/i.test(url) || /[\s\x00-\x1f\x7f<>"\\]|\$\{/.test(
       url)) {
@@ -4282,7 +4864,8 @@
 }
 
 function LoonScriptRewrite(phase, pattern, url, options) {
-  if (!NodeBool(options.enable ?? options.enabled, true)) return ""
+  var enabled = NodeBool(options.enable ?? options.enabled, true)
+  if (!enabled && !moduleIssues) return ""
   if (Object.keys(options).some(key => !IgnoreScriptRuntimeOption(key) &&
       !/^(?:enable|enabled|tag|img[-_]url|script-path|requires[-_]body|debug)$/
       .test(key)) || NodeBool(options.debug, false)) {
@@ -4290,8 +4873,8 @@
   }
   var stage = NodeBool(options["requires-body"] ?? options.requires_body,
     false) ? "body" : "header"
-  return pattern + " url script-" + phase + "-" + stage + " " + LoonRewriteURL(
-    url)
+  return pattern + (enabled ? " url " : " -url ") + "script-" + phase + "-" +
+    stage + " " + LoonRewriteURL(ModuleScriptURL(url))
 }
 
 function LoonRewrite2QX(row, kind) {
@@ -4335,6 +4918,9 @@
       return pattern + " url " + args[0] + " " + LoonRewriteURL(LoonUnquote(
         args[1]))
     }
+    // 仅单参数 404 与原生 reject 同为空响应，不能丢掉第二个参数里的自定义正文。
+    if (action[1] == "reject" && args.length == 1 && args[0] == "404")
+    return pattern + " url reject"
     if (/^(?:reject|reject_img|reject_dict|reject_array)$/.test(action[1]) &&
       args.length == 1 && args[0] == "200") {
       return pattern + " url " + (action[1] == "reject" ? "reject-200" : action[
@@ -4488,15 +5074,18 @@
       options.type)?.[1].toLowerCase()
     var pattern = (legacy ? legacy[2] : options.pattern ?? "").replace(
       /^(["'])(.*)\1$/, "$2")
-    var path = options["script-path"] ?? ""
+    var path = ModuleScriptURL(options["script-path"] ?? "")
     if (!phase || !pattern || !path || /[\s\x00-\x1f\x7f]|^["']|["']$/.test(
         pattern) ||
       /[\s\x00-\x1f\x7f<>"']/.test(path)) NodeInvalid(
       "Surge 脚本缺少可用的 URL 正则或脚本地址")
-    if (!NodeBool(options.enabled ?? options.enable, true)) return []
+    var enabled = NodeBool(options.enabled ?? options.enable, true)
+    if (!enabled && !moduleIssues) return []
     var body = NodeBool(options["requires-body"], false)
     var converted = RuleNoteJoin(note, pattern + " url script-" + phase + "-" +
       (body ? "body" : "header") + " " + path)
+    if (!enabled) return [RuleNoteMap(converted, body => body.replace(" url ",
+      " -url "))]
     var changes = Object.keys(options).filter(key => !IgnoreScriptRuntimeOption(
         key) &&
       !/^(?:type|pattern|script-path|requires-body|enable|enabled|tag)$/.test(
@@ -4592,6 +5181,10 @@
   for (var i = 0; i < subs.length; i++) {
     var noteParts = RuleNoteSplit(subs[i].trim());
     subi = noteParts.body;
+    if (moduleIssues && /^\S+\s+-url\s+\S+/.test(subi)) {
+      Nlist.push(subs[i])
+      continue
+    }
     var isHostname = /^hostname\s*=/i.test(subi)
     if (subi != "" && (subi.indexOf(" url ") != -1 ||
         /^(?:host(?:-suffix|-keyword|-wildcard)?|ip-cidr|ip6-cidr|geoip|ip-asn|user-agent|final)\s*,/i
@@ -7826,6 +8419,8 @@
     if (/^hostname\s*=/.test(body)) {
       hostnameCount += body.slice(body.indexOf("=") + 1).split(",").filter(
         host => host.trim()).length
+    } else if (moduleIssues && /^\S+\s+-url\s+/.test(body)) {
+      report.filtered++
     } else if (!/^-|^\S+\s+-\s+/.test(body)) {
       kept++
     }
@@ -8018,6 +8613,10 @@
         continue
       }
       if (surgeProfile && !rewriteProfileSection.test(section)) continue
+      if (moduleIssues && /^\S+\s+-url\s+\S+/.test(cnti)) {
+        cnt0.push(RuleNoteJoin(noteParts.note, cnti))
+        continue
+      }
       if (/^hostname\s*=/i.test(cnti)) {
         cnt0.push(originalRewrite)
         continue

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
-#!date=2026-12-28 09:24
+#!date=2026-12-30 01:44
 #!loon_version=3.5.1(978)
 
 [Rule]
@@ -363,7 +363,6 @@
 request if ${url} ~= /^https:\/\/acs\.m\.taobao\.com\/gw\/mtop\.o2o\.ad\.gateway\.get/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/acs\.m\.taobao\.com\/gw\/mtop\.trip\.activity\.querytmsresources/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/guide-acs\.m\.taobao\.com\/gw\/mtop\.cainiao\.adx\.flyad\.getad/i then reject_dict(200)
-request if ${url} ~= /^https:\/\/guide-acs\.m\.taobao\.com\/gw\/mtop\.relationrecommend\.pailitaorecommend\.recommend/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/guide-acs\.m\.taobao\.com\/gw\/mtop\.taobao\.(?:volvo\.secondfloor\.getconfig|wireless\.home\.splash\.awesome\.get)/i then reject_dict(200)
 
 # 阿里云盘 //*api.alipan.com, member.alipan.com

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
-#!date=2026-12-28 09:24
+#!date=2026-12-30 01:44
 #!loon_version=3.5.1(978)
 
 [Rule]
@@ -363,7 +363,6 @@
 request if ${url} ~= /^https:\/\/acs\.m\.taobao\.com\/gw\/mtop\.o2o\.ad\.gateway\.get/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/acs\.m\.taobao\.com\/gw\/mtop\.trip\.activity\.querytmsresources/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/guide-acs\.m\.taobao\.com\/gw\/mtop\.cainiao\.adx\.flyad\.getad/i then reject_dict(200)
-request if ${url} ~= /^https:\/\/guide-acs\.m\.taobao\.com\/gw\/mtop\.relationrecommend\.pailitaorecommend\.recommend/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/guide-acs\.m\.taobao\.com\/gw\/mtop\.taobao\.(?:volvo\.secondfloor\.getconfig|wireless\.home\.splash\.awesome\.get)/i then reject_dict(200)
 
 # 阿里云盘 //*api.alipan.com, member.alipan.com

```
</details>
- 原始 res/source/fmz200/config/XWebAds.snippet · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -8,10 +8,10 @@
 #!tg-channel=https://t.me/inaisi
 #!tag=去广告, X, 奶思
 #!system=iOS, iPadOS
-#!date=2026-04-26 09:30:00
+#!date=2026-12-30 15:40:00
 #############################################
 
 
-^https?:\/\/x\.com\/i\/api\/graphql\/[^\/]+\/(HomeTimeline|HomeLatestTimeline|TweetDetail) url script-response-body https://raw.githubusercontent.com/fmz200/wool_scripts/main/Scripts/X/X_ads.js
+^https?:\/\/(x|twitter)\.com\/i\/api\/graphql\/[^\/]+\/(HomeTimeline|HomeLatestTimeline|UserTweets|UserTweetsAndReplies|TweetDetail|SearchTimeline|ListLatestTweetsTimeline|ExplorePage|CommunityTweetsTimeline) url script-response-body https://raw.githubusercontent.com/fmz200/wool_scripts/main/Scripts/X/X_ads.js
 
-hostname = x.com
+hostname = x.com, twitter.com

```
</details>
- 处理 res/parsed/fmz200/config/XWebAds.snippet · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -8,10 +8,10 @@
 #!tg-channel=https://t.me/inaisi
 #!tag=去广告, X, 奶思
 #!system=iOS, iPadOS
-#!date=2026-04-26 09:30:00
+#!date=2026-12-30 15:40:00
 #############################################
 
 
-^https?:\/\/x\.com\/i\/api\/graphql\/[^\/]+\/(HomeTimeline|HomeLatestTimeline|TweetDetail) url script-response-body https://raw.githubusercontent.com/fmz200/wool_scripts/main/Scripts/X/X_ads.js
+^https?:\/\/(x|twitter)\.com\/i\/api\/graphql\/[^\/]+\/(HomeTimeline|HomeLatestTimeline|UserTweets|UserTweetsAndReplies|TweetDetail|SearchTimeline|ListLatestTweetsTimeline|ExplorePage|CommunityTweetsTimeline) url script-response-body https://raw.githubusercontent.com/fmz200/wool_scripts/main/Scripts/X/X_ads.js
 
-hostname = x.com
+hostname = x.com, twitter.com

```
</details>
- 原始 res/source/nekosayax/config/Tieba.Lite.qxrewrite · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -2,9 +2,9 @@
 # 每日自动签到需将任务行加到配置的 [task_local]（改时间改行首 cron 表达式，默认每天 0:05）：
 # 5 0 * * * https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/qx/sign.js#force-timeout=300000, tag=贴吧 Lite 每日自动签到, enabled=true
 # 开关在贴吧内「我的」→「贴吧 Lite」设置页调整，默认全部开启
-hostname = tiebac.baidu.com, c.tieba.baidu.com, tieba.baidu.com
+host, 180.76.76.200, reject
+ip-cidr, 180.76.76.200/32, reject
 
-^https?://180\.76\.76\.200 url reject
 ^https?://(?:tiebac|c\.tieba)\.baidu\.com/c/f/ad/getSplashAd$ url jsonjq-response-body 'if .error_code == 0 then .error_code = 2230209 | if has("data") then .data = null end end'
 ^https?://(?:tiebac|c\.tieba)\.baidu\.com/tiebaads/commonbatch\?[^#]*adcmd= url jsonjq-response-body 'if .error_code == 0 and (.res.ad | type) == "array" and (.res.ad | length) > 0 then .res.ad = [] end'
 ^https?://(?:tiebac|c\.tieba)\.baidu\.com/c/f/pb/picpage$ url jsonjq-response-body 'if (.recom_live_list | type) == "array" and (.recom_live_list | length) > 0 then .recom_live_list = [] end'
@@ -19,3 +19,5 @@
 ^https?://(?:(?:tiebac|c\.tieba)\.baidu\.com/c/s/sync$|tiebac\.baidu\.com/(?:c/u/user/profile|c/u/feed/userpost|c/f/sidebar/home|c/(?:f/(?:search/discover|frs/frsBottom|forum/forumGuide)))|tieba\.baidu\.com/(?:mo/q/search/(?:startPage|getRankList|multsearch)\?|c/f/(?:forum/(?:gethistoryforum|getForumAlbum)|search/discover))) url script-response-body https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/qx/json.js
 ^https?://(?:tiebac|c\.tieba)\.baidu\.com/c/(?:b/ad/adBid|f/(?:frs/(?:page|threadlist|generalTabList)|ad/getFeedAd|pb/page|excellent/personalized))\?cmd url script-response-body https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/qx/proto.js
 ^https?://(?:tiebac|c\.tieba)\.baidu\.com/c/u/user/profile(?:\?|$) url script-request-body https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/qx/sign.js
+
+hostname = tiebac.baidu.com, c.tieba.baidu.com, tieba.baidu.com

```
</details>
- 处理 res/parsed/nekosayax/config/Tieba.Lite.qxrewrite · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -2,9 +2,9 @@
 # 每日自动签到需将任务行加到配置的 [task_local]（改时间改行首 cron 表达式，默认每天 0:05）：
 # 5 0 * * * https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/qx/sign.js#force-timeout=300000, tag=贴吧 Lite 每日自动签到, enabled=true
 # 开关在贴吧内「我的」→「贴吧 Lite」设置页调整，默认全部开启
-hostname = tiebac.baidu.com, c.tieba.baidu.com, tieba.baidu.com
+host, 180.76.76.200, reject
+ip-cidr, 180.76.76.200/32, reject
 
-^https?://180\.76\.76\.200 url reject
 ^https?://(?:tiebac|c\.tieba)\.baidu\.com/c/f/ad/getSplashAd$ url jsonjq-response-body 'if .error_code == 0 then .error_code = 2230209 | if has("data") then .data = null end end'
 ^https?://(?:tiebac|c\.tieba)\.baidu\.com/tiebaads/commonbatch\?[^#]*adcmd= url jsonjq-response-body 'if .error_code == 0 and (.res.ad | type) == "array" and (.res.ad | length) > 0 then .res.ad = [] end'
 ^https?://(?:tiebac|c\.tieba)\.baidu\.com/c/f/pb/picpage$ url jsonjq-response-body 'if (.recom_live_list | type) == "array" and (.recom_live_list | length) > 0 then .recom_live_list = [] end'
@@ -19,3 +19,5 @@
 ^https?://(?:(?:tiebac|c\.tieba)\.baidu\.com/c/s/sync$|tiebac\.baidu\.com/(?:c/u/user/profile|c/u/feed/userpost|c/f/sidebar/home|c/(?:f/(?:search/discover|frs/frsBottom|forum/forumGuide)))|tieba\.baidu\.com/(?:mo/q/search/(?:startPage|getRankList|multsearch)\?|c/f/(?:forum/(?:gethistoryforum|getForumAlbum)|search/discover))) url script-response-body https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/qx/json.js
 ^https?://(?:tiebac|c\.tieba)\.baidu\.com/c/(?:b/ad/adBid|f/(?:frs/(?:page|threadlist|generalTabList)|ad/getFeedAd|pb/page|excellent/personalized))\?cmd url script-response-body https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/qx/proto.js
 ^https?://(?:tiebac|c\.tieba)\.baidu\.com/c/u/user/profile(?:\?|$) url script-request-body https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/qx/sign.js
+
+hostname = tiebac.baidu.com, c.tieba.baidu.com, tieba.baidu.com

```
</details>
- 原始 res/source/nekosayax/config/bilibiliEx.lpx · 新增成功
- 处理 res/parsed/nekosayax/config/bilibiliEx.lpx · 新增成功
- 原始 res/source/nekosayax/js/bilibiliEx/request.js · 新增成功
- 处理 res/parsed/nekosayax/js/bilibiliEx/request.js · 新增成功
- 原始 res/source/nekosayax/js/bilibiliEx/response.js · 新增成功
- 处理 res/parsed/nekosayax/js/bilibiliEx/response.js · 新增成功
- 原始 res/source/nekosayax/js/bilibiliEx/settings.js · 新增成功
- 处理 res/parsed/nekosayax/js/bilibiliEx/settings.js · 新增成功
- 原始 res/source/xingjiu29/config/Taobao.plugin · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -33,14 +33,23 @@
 mine_hide_coupon_card = switch, true, tag = 我的-领券中心, desc = 隐藏我的淘宝「领券中心」卡片
 
 [Rule]
-AND,((DOMAIN,guide-acs.m.taobao.com),(DEST-PORT,443),(PROTOCOL,TCP),(NOT,((PROTOCOL,HTTPS)))),REJECT-NO-DROP
-AND,((DOMAIN,guide-acs.m.taobao.com),(PROTOCOL,QUIC)),REJECT-NO-DROP
-AND,((DOMAIN,trade-acs.m.taobao.com),(DEST-PORT,443),(PROTOCOL,TCP),(NOT,((PROTOCOL,HTTPS)))),REJECT-NO-DROP
-AND,((DOMAIN,trade-acs.m.taobao.com),(PROTOCOL,QUIC)),REJECT-NO-DROP
-AND,((DOMAIN,acs.m.taobao.com),(DEST-PORT,443),(PROTOCOL,TCP),(NOT,((PROTOCOL,HTTPS)))),REJECT-NO-DROP
-AND,((DOMAIN,acs.m.taobao.com),(PROTOCOL,QUIC)),REJECT-NO-DROP
-AND,((DOMAIN,waimai-guide.ele.me),(DEST-PORT,443),(PROTOCOL,TCP),(NOT,((PROTOCOL,HTTPS)))),REJECT-NO-DROP
-AND,((DOMAIN,waimai-guide.ele.me),(PROTOCOL,QUIC)),REJECT-NO-DROP
+AND,((DOMAIN,acs.m.taobao.com),(DEST-PORT,443),(NOT,((PROTOCOL,HTTPS)))),REJECT
+AND,((DOMAIN,acs.m.taobao.com),(PROTOCOL,QUIC)),REJECT
+AND,((DOMAIN,poplayer.template.alibaba.com),(PROTOCOL,QUIC)),REJECT
+AND,((DOMAIN,guide-acs.m.taobao.com),(DEST-PORT,443),(NOT,((PROTOCOL,HTTPS)))),REJECT
+AND,((DOMAIN,guide-acs.m.taobao.com),(PROTOCOL,QUIC)),REJECT
+AND,((DOMAIN,trade-acs.m.taobao.com),(DEST-PORT,443),(NOT,((PROTOCOL,HTTPS)))),REJECT
+AND,((DOMAIN,trade-acs.m.taobao.com),(PROTOCOL,QUIC)),REJECT
+AND,((DOMAIN,waimai-guide.ele.me),(DEST-PORT,443),(NOT,((PROTOCOL,HTTPS)))),REJECT
+AND,((DOMAIN,waimai-guide.ele.me),(PROTOCOL,QUIC)),REJECT
+AND,((DOMAIN,guide-acs.m.taobao.com.gds.alibabadns.com),(PROTOCOL,QUIC)),REJECT
+AND,((DOMAIN,guide-acs.m.taobao.com.gds.alibabadns.com),(DEST-PORT,443),(NOT,((PROTOCOL,HTTPS)))),REJECT
+AND,((DOMAIN,trade-acs.m.taobao.com.gds.alibabadns.com),(PROTOCOL,QUIC)),REJECT
+AND,((DOMAIN,trade-acs.m.taobao.com.gds.alibabadns.com),(DEST-PORT,443),(NOT,((PROTOCOL,HTTPS)))),REJECT
+AND,((DOMAIN,acs.m.taobao.com.gds.alibabadns.com),(PROTOCOL,QUIC)),REJECT
+AND,((DOMAIN,acs.m.taobao.com.gds.alibabadns.com),(DEST-PORT,443),(NOT,((PROTOCOL,HTTPS)))),REJECT
+AND,((PROTOCOL,QUIC),(OR,((IP-CIDR,59.82.0.0/16,no-resolve),(IP-CIDR,203.119.0.0/16,no-resolve),(IP-CIDR,106.11.0.0/16,no-resolve),(IP-CIDR,140.205.0.0/16,no-resolve)))),REJECT
+AND,((DEST-PORT,443),(PROTOCOL,TCP),(NOT,((PROTOCOL,HTTPS))),(OR,((IP-CIDR,59.82.0.0/16,no-resolve),(IP-CIDR,203.119.0.0/16,no-resolve),(IP-CIDR,106.11.0.0/16,no-resolve),(IP-CIDR,140.205.0.0/16,no-resolve)))),REJECT
 DOMAIN,atoken.m.taobao.com,DIRECT
 DOMAIN,ossgw.alicdn.com,DIRECT
 DOMAIN,hudong.alicdn.com,DIRECT

```
</details>
- 处理 res/parsed/xingjiu29/config/Taobao.plugin · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -33,14 +33,23 @@
 mine_hide_coupon_card = switch, true, tag = 我的-领券中心, desc = 隐藏我的淘宝「领券中心」卡片
 
 [Rule]
-AND,((DOMAIN,guide-acs.m.taobao.com),(DEST-PORT,443),(PROTOCOL,TCP),(NOT,((PROTOCOL,HTTPS)))),REJECT-NO-DROP
-AND,((DOMAIN,guide-acs.m.taobao.com),(PROTOCOL,QUIC)),REJECT-NO-DROP
-AND,((DOMAIN,trade-acs.m.taobao.com),(DEST-PORT,443),(PROTOCOL,TCP),(NOT,((PROTOCOL,HTTPS)))),REJECT-NO-DROP
-AND,((DOMAIN,trade-acs.m.taobao.com),(PROTOCOL,QUIC)),REJECT-NO-DROP
-AND,((DOMAIN,acs.m.taobao.com),(DEST-PORT,443),(PROTOCOL,TCP),(NOT,((PROTOCOL,HTTPS)))),REJECT-NO-DROP
-AND,((DOMAIN,acs.m.taobao.com),(PROTOCOL,QUIC)),REJECT-NO-DROP
-AND,((DOMAIN,waimai-guide.ele.me),(DEST-PORT,443),(PROTOCOL,TCP),(NOT,((PROTOCOL,HTTPS)))),REJECT-NO-DROP
-AND,((DOMAIN,waimai-guide.ele.me),(PROTOCOL,QUIC)),REJECT-NO-DROP
+AND,((DOMAIN,acs.m.taobao.com),(DEST-PORT,443),(NOT,((PROTOCOL,HTTPS)))),REJECT
+AND,((DOMAIN,acs.m.taobao.com),(PROTOCOL,QUIC)),REJECT
+AND,((DOMAIN,poplayer.template.alibaba.com),(PROTOCOL,QUIC)),REJECT
+AND,((DOMAIN,guide-acs.m.taobao.com),(DEST-PORT,443),(NOT,((PROTOCOL,HTTPS)))),REJECT
+AND,((DOMAIN,guide-acs.m.taobao.com),(PROTOCOL,QUIC)),REJECT
+AND,((DOMAIN,trade-acs.m.taobao.com),(DEST-PORT,443),(NOT,((PROTOCOL,HTTPS)))),REJECT
+AND,((DOMAIN,trade-acs.m.taobao.com),(PROTOCOL,QUIC)),REJECT
+AND,((DOMAIN,waimai-guide.ele.me),(DEST-PORT,443),(NOT,((PROTOCOL,HTTPS)))),REJECT
+AND,((DOMAIN,waimai-guide.ele.me),(PROTOCOL,QUIC)),REJECT
+AND,((DOMAIN,guide-acs.m.taobao.com.gds.alibabadns.com),(PROTOCOL,QUIC)),REJECT
+AND,((DOMAIN,guide-acs.m.taobao.com.gds.alibabadns.com),(DEST-PORT,443),(NOT,((PROTOCOL,HTTPS)))),REJECT
+AND,((DOMAIN,trade-acs.m.taobao.com.gds.alibabadns.com),(PROTOCOL,QUIC)),REJECT
+AND,((DOMAIN,trade-acs.m.taobao.com.gds.alibabadns.com),(DEST-PORT,443),(NOT,((PROTOCOL,HTTPS)))),REJECT
+AND,((DOMAIN,acs.m.taobao.com.gds.alibabadns.com),(PROTOCOL,QUIC)),REJECT
+AND,((DOMAIN,acs.m.taobao.com.gds.alibabadns.com),(DEST-PORT,443),(NOT,((PROTOCOL,HTTPS)))),REJECT
+AND,((PROTOCOL,QUIC),(OR,((IP-CIDR,59.82.0.0/16,no-resolve),(IP-CIDR,203.119.0.0/16,no-resolve),(IP-CIDR,106.11.0.0/16,no-resolve),(IP-CIDR,140.205.0.0/16,no-resolve)))),REJECT
+AND,((DEST-PORT,443),(PROTOCOL,TCP),(NOT,((PROTOCOL,HTTPS))),(OR,((IP-CIDR,59.82.0.0/16,no-resolve),(IP-CIDR,203.119.0.0/16,no-resolve),(IP-CIDR,106.11.0.0/16,no-resolve),(IP-CIDR,140.205.0.0/16,no-resolve)))),REJECT
 DOMAIN,atoken.m.taobao.com,DIRECT
 DOMAIN,ossgw.alicdn.com,DIRECT
 DOMAIN,hudong.alicdn.com,DIRECT

```
</details>
