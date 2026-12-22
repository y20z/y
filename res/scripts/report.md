生成时间：2026-12-22 10:42:38（北京时间 UTC+8）

## 统计

目录 23 · 资源 931 · 插件 198 · 脚本 527 · 其他 206
新增 1 · 更新 22 · 删除 1 · 无变化 907
下载失败 0 · 写入失败 0 · 格式化失败 0 · 上游空文件 0

## 异常

无

## 更新

- 原始 res/source/Hey-sayiwanna/js/AppleNewsBilingual.v3.js · 删除成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,906 +0,0 @@
-// AppleNewsBilingual.v3.js — Hey News！四端通用（Surge / Egern / Loon / Quantumult X）原生 ANF 新闻稿与 News+ 杂志中英双语阅读脚本
-// v3：1) 修复 iPadOS 端 c.apple.news 正文 p=166/168 参数被旧版正则排除导致不触发翻译的问题，补齐杂志目录 article_title 去重双语支持；2) 新增简体中文 / 繁体中文（PingFangTC-Regular + 独立缓存）一键切换；3) 同一份脚本原生兼容 Surge、Egern、Loon 与 Quantumult X 二进制 bodyBytes。
-(() => {
-  "use strict";
-
-  // Embedded pako 1.x/2.x UMD loaded into local scope `pako`
-  const pakoMod = { exports: {} };
-  (function (module, exports) {
-!function(t){if("object"==typeof exports&&"undefined"!=typeof module)module.exports=t();else if("function"==typeof define&&define.amd)define([],t);else{("undefined"!=typeof window?window:"undefined"!=typeof global?global:"undefined"!=typeof self?self:this).pako=t()}}(function(){return function r(s,o,l){function h(e,t){if(!o[e]){if(!s[e]){var a="function"==typeof require&&require;if(!t&&a)return a(e,!0);if(d)return d(e,!0);var i=new Error("Cannot find module '"+e+"'");throw i.code="MODULE_NOT_FOUND",i}var n=o[e]={exports:{}};s[e][0].call(n.exports,function(t){return h(s[e][1][t]||t)},n,n.exports,r,s,o,l)}return o[e].exports}for(var d="function"==typeof require&&require,t=0;t<l.length;t++)h(l[t]);return h}({1:[function(t,e,a){"use strict";var s=t("./zlib/deflate"),o=t("./utils/common"),l=t("./utils/strings"),n=t("./zlib/messages"),r=t("./zlib/zstream"),h=Object.prototype.toString,d=0,f=-1,_=0,u=8;function c(t){if(!(this instanceof c))return new c(t);this.options=o.assign({level:f,method:u,chunkSize:16384,windowBits:15,memLevel:8,strategy:_,to:""},t||{});var e=this.options;e.raw&&0<e.windowBits?e.windowBits=-e.windowBits:e.gzip&&0<e.windowBits&&e.windowBits<16&&(e.windowBits+=16),this.err=0,this.msg="",this.ended=!1,this.chunks=[],this.strm=new r,this.strm.avail_out=0;var a=s.deflateInit2(this.strm,e.level,e.method,e.windowBits,e.memLevel,e.strategy);if(a!==d)throw new Error(n[a]);if(e.header&&s.deflateSetHeader(this.strm,e.header),e.dictionary){var i;if(i="string"==typeof e.dictionary?l.string2buf(e.dictionary):"[object ArrayBuffer]"===h.call(e.dictionary)?new Uint8Array(e.dictionary):e.dictionary,(a=s.deflateSetDictionary(this.strm,i))!==d)throw new Error(n[a]);this._dict_set=!0}}function i(t,e){var a=new c(e);if(a.push(t,!0),a.err)throw a.msg||n[a.err];return a.result}c.prototype.push=function(t,e){var a,i,n=this.strm,r=this.options.chunkSize;if(this.ended)return!1;i=e===~~e?e:!0===e?4:0,"string"==typeof t?n.input=l.string2buf(t):"[object ArrayBuffer]"===h.call(t)?n.input=new Uint8Array(t):n.input=t,n.next_in=0,n.avail_in=n.input.length;do{if(0===n.avail_out&&(n.output=new o.Buf8(r),n.next_out=0,n.avail_out=r),1!==(a=s.deflate(n,i))&&a!==d)return this.onEnd(a),!(this.ended=!0);0!==n.avail_out&&(0!==n.avail_in||4!==i&&2!==i)||("string"===this.options.to?this.onData(l.buf2binstring(o.shrinkBuf(n.output,n.next_out))):this.onData(o.shrinkBuf(n.output,n.next_out)))}while((0<n.avail_in||0===n.avail_out)&&1!==a);return 4===i?(a=s.deflateEnd(this.strm),this.onEnd(a),this.ended=!0,a===d):2!==i||(this.onEnd(d),!(n.avail_out=0))},c.prototype.onData=function(t){this.chunks.push(t)},c.prototype.onEnd=function(t){t===d&&("string"===this.options.to?this.result=this.chunks.join(""):this.result=o.flattenChunks(this.chunks)),this.chunks=[],this.err=t,this.msg=this.strm.msg},a.Deflate=c,a.deflate=i,a.deflateRaw=function(t,e){return(e=e||{}).raw=!0,i(t,e)},a.gzip=function(t,e){return(e=e||{}).gzip=!0,i(t,e)}},{"./utils/common":3,"./utils/strings":4,"./zlib/deflate":8,"./zlib/messages":13,"./zlib/zstream":15}],2:[function(t,e,a){"use strict";var f=t("./zlib/inflate"),_=t("./utils/common"),u=t("./utils/strings"),c=t("./zlib/constants"),i=t("./zlib/messages"),n=t("./zlib/zstream"),r=t("./zlib/gzheader"),b=Object.prototype.toString;function s(t){if(!(this instanceof s))return new s(t);this.options=_.assign({chunkSize:16384,windowBits:0,to:""},t||{});var e=this.options;e.raw&&0<=e.windowBits&&e.windowBits<16&&(e.windowBits=-e.windowBits,0===e.windowBits&&(e.windowBits=-15)),!(0<=e.windowBits&&e.windowBits<16)||t&&t.windowBits||(e.windowBits+=32),15<e.windowBits&&e.windowBits<48&&0==(15&e.windowBits)&&(e.windowBits|=15),this.err=0,this.msg="",this.ended=!1,this.chunks=[],this.strm=new n,this.strm.avail_out=0;var a=f.inflateInit2(this.strm,e.windowBits);if(a!==c.Z_OK)throw new Error(i[a]);if(this.header=new r,f.inflateGetHeader(this.strm,this.header),e.dictionary&&("string"==typeof e.dictionary?e.dictionary=u.string2buf(e.dictionary):"[object ArrayBuffer]"===b.call(e.dictionary)&&(e.dictionary=new Uint8Array(e.dictionary)),e.raw&&(a=f.inflateSetDictionary(this.strm,e.dictionary))!==c.Z_OK))throw new Error(i[a])}function o(t,e){var a=new s(e);if(a.push(t,!0),a.err)throw a.msg||i[a.err];return a.result}s.prototype.push=function(t,e){var a,i,n,r,s,o=this.strm,l=this.options.chunkSize,h=this.options.dictionary,d=!1;if(this.ended)return!1;i=e===~~e?e:!0===e?c.Z_FINISH:c.Z_NO_FLUSH,"string"==typeof t?o.input=u.binstring2buf(t):"[object ArrayBuffer]"===b.call(t)?o.input=new Uint8Array(t):o.input=t,o.next_in=0,o.avail_in=o.input.length;do{if(0===o.avail_out&&(o.output=new _.Buf8(l),o.next_out=0,o.avail_out=l),(a=f.inflate(o,c.Z_NO_FLUSH))===c.Z_NEED_DICT&&h&&(a=f.inflateSetDictionary(this.strm,h)),a===c.Z_BUF_ERROR&&!0===d&&(a=c.Z_OK,d=!1),a!==c.Z_STREAM_END&&a!==c.Z_OK)return this.onEnd(a),!(this.ended=!0);o.next_out&&(0!==o.avail_out&&a!==c.Z_STREAM_END&&(0!==o.avail_in||i!==c.Z_FINISH&&i!==c.Z_SYNC_FLUSH)||("string"===this.options.to?(n=u.utf8border(o.output,o.next_out),r=o.next_out-n,s=u.buf2string(o.output,n),o.next_out=r,o.avail_out=l-r,r&&_.arraySet(o.output,o.output,n,r,0),this.onData(s)):this.onData(_.shrinkBuf(o.output,o.next_out)))),0===o.avail_in&&0===o.avail_out&&(d=!0)}while((0<o.avail_in||0===o.avail_out)&&a!==c.Z_STREAM_END);return a===c.Z_STREAM_END&&(i=c.Z_FINISH),i===c.Z_FINISH?(a=f.inflateEnd(this.strm),this.onEnd(a),this.ended=!0,a===c.Z_OK):i!==c.Z_SYNC_FLUSH||(this.onEnd(c.Z_OK),!(o.avail_out=0))},s.prototype.onData=function(t){this.chunks.push(t)},s.prototype.onEnd=function(t){t===c.Z_OK&&("string"===this.options.to?this.result=this.chunks.join(""):this.result=_.flattenChunks(this.chunks)),this.chunks=[],this.err=t,this.msg=this.strm.msg},a.Inflate=s,a.inflate=o,a.inflateRaw=function(t,e){return(e=e||{}).raw=!0,o(t,e)},a.ungzip=o},{"./utils/common":3,"./utils/strings":4,"./zlib/constants":6,"./zlib/gzheader":9,"./zlib/inflate":11,"./zlib/messages":13,"./zlib/zstream":15}],3:[function(t,e,a){"use strict";var i="undefined"!=typeof Uint8Array&&"undefined"!=typeof Uint16Array&&"undefined"!=typeof Int32Array;a.assign=function(t){for(var e,a,i=Array.prototype.slice.call(arguments,1);i.length;){var n=i.shift();if(n){if("object"!=typeof n)throw new TypeError(n+"must be non-object");for(var r in n)e=n,a=r,Object.prototype.hasOwnProperty.call(e,a)&&(t[r]=n[r])}}return t},a.shrinkBuf=function(t,e){return t.length===e?t:t.subarray?t.subarray(0,e):(t.length=e,t)};var n={arraySet:function(t,e,a,i,n){if(e.subarray&&t.subarray)t.set(e.subarray(a,a+i),n);else for(var r=0;r<i;r++)t[n+r]=e[a+r]},flattenChunks:function(t){var e,a,i,n,r,s;for(e=i=0,a=t.length;e<a;e++)i+=t[e].length;for(s=new Uint8Array(i),e=n=0,a=t.length;e<a;e++)r=t[e],s.set(r,n),n+=r.length;return s}},r={arraySet:function(t,e,a,i,n){for(var r=0;r<i;r++)t[n+r]=e[a+r]},flattenChunks:function(t){return[].concat.apply([],t)}};a.setTyped=function(t){t?(a.Buf8=Uint8Array,a.Buf16=Uint16Array,a.Buf32=Int32Array,a.assign(a,n)):(a.Buf8=Array,a.Buf16=Array,a.Buf32=Array,a.assign(a,r))},a.setTyped(i)},{}],4:[function(t,e,a){"use strict";var l=t("./common"),n=!0,r=!0;try{String.fromCharCode.apply(null,[0])}catch(t){n=!1}try{String.fromCharCode.apply(null,new Uint8Array(1))}catch(t){r=!1}for(var h=new l.Buf8(256),i=0;i<256;i++)h[i]=252<=i?6:248<=i?5:240<=i?4:224<=i?3:192<=i?2:1;function d(t,e){if(e<65534&&(t.subarray&&r||!t.subarray&&n))return String.fromCharCode.apply(null,l.shrinkBuf(t,e));for(var a="",i=0;i<e;i++)a+=String.fromCharCode(t[i]);return a}h[254]=h[254]=1,a.string2buf=function(t){var e,a,i,n,r,s=t.length,o=0;for(n=0;n<s;n++)55296==(64512&(a=t.charCodeAt(n)))&&n+1<s&&56320==(64512&(i=t.charCodeAt(n+1)))&&(a=65536+(a-55296<<10)+(i-56320),n++),o+=a<128?1:a<2048?2:a<65536?3:4;for(e=new l.Buf8(o),n=r=0;r<o;n++)55296==(64512&(a=t.charCodeAt(n)))&&n+1<s&&56320==(64512&(i=t.charCodeAt(n+1)))&&(a=65536+(a-55296<<10)+(i-56320),n++),a<128?e[r++]=a:(a<2048?e[r++]=192|a>>>6:(a<65536?e[r++]=224|a>>>12:(e[r++]=240|a>>>18,e[r++]=128|a>>>12&63),e[r++]=128|a>>>6&63),e[r++]=128|63&a);return e},a.buf2binstring=function(t){return d(t,t.length)},a.binstring2buf=function(t){for(var e=new l.Buf8(t.length),a=0,i=e.length;a<i;a++)e[a]=t.charCodeAt(a);return e},a.buf2string=function(t,e){var a,i,n,r,s=e||t.length,o=new Array(2*s);for(a=i=0;a<s;)if((n=t[a++])<128)o[i++]=n;else if(4<(r=h[n]))o[i++]=65533,a+=r-1;else{for(n&=2===r?31:3===r?15:7;1<r&&a<s;)n=n<<6|63&t[a++],r--;1<r?o[i++]=65533:n<65536?o[i++]=n:(n-=65536,o[i++]=55296|n>>10&1023,o[i++]=56320|1023&n)}return d(o,i)},a.utf8border=function(t,e){var a;for((e=e||t.length)>t.length&&(e=t.length),a=e-1;0<=a&&128==(192&t[a]);)a--;return a<0?e:0===a?e:a+h[t[a]]>e?a:e}},{"./common":3}],5:[function(t,e,a){"use strict";e.exports=function(t,e,a,i){for(var n=65535&t|0,r=t>>>16&65535|0,s=0;0!==a;){for(a-=s=2e3<a?2e3:a;r=r+(n=n+e[i++]|0)|0,--s;);n%=65521,r%=65521}return n|r<<16|0}},{}],6:[function(t,e,a){"use strict";e.exports={Z_NO_FLUSH:0,Z_PARTIAL_FLUSH:1,Z_SYNC_FLUSH:2,Z_FULL_FLUSH:3,Z_FINISH:4,Z_BLOCK:5,Z_TREES:6,Z_OK:0,Z_STREAM_END:1,Z_NEED_DICT:2,Z_ERRNO:-1,Z_STREAM_ERROR:-2,Z_DATA_ERROR:-3,Z_BUF_ERROR:-5,Z_NO_COMPRESSION:0,Z_BEST_SPEED:1,Z_BEST_COMPRESSION:9,Z_DEFAULT_COMPRESSION:-1,Z_FILTERED:1,Z_HUFFMAN_ONLY:2,Z_RLE:3,Z_FIXED:4,Z_DEFAULT_STRATEGY:0,Z_BINARY:0,Z_TEXT:1,Z_UNKNOWN:2,Z_DEFLATED:8}},{}],7:[function(t,e,a){"use strict";var o=function(){for(var t,e=[],a=0;a<256;a++){t=a;for(var i=0;i<8;i++)t=1&t?3988292384^t>>>1:t>>>1;e[a]=t}return e}();e.exports=function(t,e,a,i){var n=o,r=i+a;t^=-1;for(var s=i;s<r;s++)t=t>>>8^n[255&(t^e[s])];return-1^t}},{}],8:[function(t,e,a){"use strict";var l,_=t("../utils/common"),h=t("./trees"),u=t("./adler32"),c=t("./crc32"),i=t("./messages"),d=0,f=4,b=0,g=-2,m=-1,w=4,n=2,p=8,v=9,r=286,s=30,o=19,k=2*r+1,y=15,x=3,z=258,B=z+x+1,S=42,E=113,A=1,Z=2,R=3,C=4;function N(t,e){return t.msg=i[e],e}function O(t){return(t<<1)-(4<t?9:0)}function D(t){for(var e=t.length;0<=--e;)t[e]=0}function I(t){var e=t.state,a=e.pending;a>t.avail_out&&(a=t.avail_out),0!==a&&(_.arraySet(t.output,e.pending_buf,e.pending_out,a,t.next_out),t.next_out+=a,e.pending_out+=a,t.total_out+=a,t.avail_out-=a,e.pending-=a,0===e.pending&&(e.pending_out=0))}function U(t,e){h._tr_flush_block(t,0<=t.block_start?t.block_start:-1,t.strstart-t.block_start,e),t.block_start=t.strstart,I(t.strm)}function T(t,e){t.pending_buf[t.pending++]=e}function F(t,e){t.pending_buf[t.pending++]=e>>>8&255,t.pending_buf[t.pending++]=255&e}function L(t,e){var a,i,n=t.max_chain_length,r=t.strstart,s=t.prev_length,o=t.nice_match,l=t.strstart>t.w_size-B?t.strstart-(t.w_size-B):0,h=t.window,d=t.w_mask,f=t.prev,_=t.strstart+z,u=h[r+s-1],c=h[r+s];t.prev_length>=t.good_match&&(n>>=2),o>t.lookahead&&(o=t.lookahead);do{if(h[(a=e)+s]===c&&h[a+s-1]===u&&h[a]===h[r]&&h[++a]===h[r+1]){r+=2,a++;do{}while(h[++r]===h[++a]&&h[++r]===h[++a]&&h[++r]===h[++a]&&h[++r]===h[++a]&&h[++r]===h[++a]&&h[++r]===h[++a]&&h[++r]===h[++a]&&h[++r]===h[++a]&&r<_);if(i=z-(_-r),r=_-z,s<i){if(t.match_start=e,o<=(s=i))break;u=h[r+s-1],c=h[r+s]}}}while((e=f[e&d])>l&&0!=--n);return s<=t.lookahead?s:t.lookahead}function H(t){var e,a,i,n,r,s,o,l,h,d,f=t.w_size;do{if(n=t.window_size-t.lookahead-t.strstart,t.strstart>=f+(f-B)){for(_.arraySet(t.window,t.window,f,f,0),t.match_start-=f,t.strstart-=f,t.block_start-=f,e=a=t.hash_size;i=t.head[--e],t.head[e]=f<=i?i-f:0,--a;);for(e=a=f;i=t.prev[--e],t.prev[e]=f<=i?i-f:0,--a;);n+=f}if(0===t.strm.avail_in)break;if(s=t.strm,o=t.window,l=t.strstart+t.lookahead,h=n,d=void 0,d=s.avail_in,h<d&&(d=h),a=0===d?0:(s.avail_in-=d,_.arraySet(o,s.input,s.next_in,d,l),1===s.state.wrap?s.adler=u(s.adler,o,d,l):2===s.state.wrap&&(s.adler=c(s.adler,o,d,l)),s.next_in+=d,s.total_in+=d,d),t.lookahead+=a,t.lookahead+t.insert>=x)for(r=t.strstart-t.insert,t.ins_h=t.window[r],t.ins_h=(t.ins_h<<t.hash_shift^t.window[r+1])&t.hash_mask;t.insert&&(t.ins_h=(t.ins_h<<t.hash_shift^t.window[r+x-1])&t.hash_mask,t.prev[r&t.w_mask]=t.head[t.ins_h],t.head[t.ins_h]=r,r++,t.insert--,!(t.lookahead+t.insert<x)););}while(t.lookahead<B&&0!==t.strm.avail_in)}function j(t,e){for(var a,i;;){if(t.lookahead<B){if(H(t),t.lookahead<B&&e===d)return A;if(0===t.lookahead)break}if(a=0,t.lookahead>=x&&(t.ins_h=(t.ins_h<<t.hash_shift^t.window[t.strstart+x-1])&t.hash_mask,a=t.prev[t.strstart&t.w_mask]=t.head[t.ins_h],t.head[t.ins_h]=t.strstart),0!==a&&t.strstart-a<=t.w_size-B&&(t.match_length=L(t,a)),t.match_length>=x)if(i=h._tr_tally(t,t.strstart-t.match_start,t.match_length-x),t.lookahead-=t.match_length,t.match_length<=t.max_lazy_match&&t.lookahead>=x){for(t.match_length--;t.strstart++,t.ins_h=(t.ins_h<<t.hash_shift^t.window[t.strstart+x-1])&t.hash_mask,a=t.prev[t.strstart&t.w_mask]=t.head[t.ins_h],t.head[t.ins_h]=t.strstart,0!=--t.match_length;);t.strstart++}else t.strstart+=t.match_length,t.match_length=0,t.ins_h=t.window[t.strstart],t.ins_h=(t.ins_h<<t.hash_shift^t.window[t.strstart+1])&t.hash_mask;else i=h._tr_tally(t,0,t.window[t.strstart]),t.lookahead--,t.strstart++;if(i&&(U(t,!1),0===t.strm.avail_out))return A}return t.insert=t.strstart<x-1?t.strstart:x-1,e===f?(U(t,!0),0===t.strm.avail_out?R:C):t.last_lit&&(U(t,!1),0===t.strm.avail_out)?A:Z}function K(t,e){for(var a,i,n;;){if(t.lookahead<B){if(H(t),t.lookahead<B&&e===d)return A;if(0===t.lookahead)break}if(a=0,t.lookahead>=x&&(t.ins_h=(t.ins_h<<t.hash_shift^t.window[t.strstart+x-1])&t.hash_mask,a=t.prev[t.strstart&t.w_mask]=t.head[t.ins_h],t.head[t.ins_h]=t.strstart),t.prev_length=t.match_length,t.prev_match=t.match_start,t.match_length=x-1,0!==a&&t.prev_length<t.max_lazy_match&&t.strstart-a<=t.w_size-B&&(t.match_length=L(t,a),t.match_length<=5&&(1===t.strategy||t.match_length===x&&4096<t.strstart-t.match_start)&&(t.match_length=x-1)),t.prev_length>=x&&t.match_length<=t.prev_length){for(n=t.strstart+t.lookahead-x,i=h._tr_tally(t,t.strstart-1-t.prev_match,t.prev_length-x),t.lookahead-=t.prev_length-1,t.prev_length-=2;++t.strstart<=n&&(t.ins_h=(t.ins_h<<t.hash_shift^t.window[t.strstart+x-1])&t.hash_mask,a=t.prev[t.strstart&t.w_mask]=t.head[t.ins_h],t.head[t.ins_h]=t.strstart),0!=--t.prev_length;);if(t.match_available=0,t.match_length=x-1,t.strstart++,i&&(U(t,!1),0===t.strm.avail_out))return A}else if(t.match_available){if((i=h._tr_tally(t,0,t.window[t.strstart-1]))&&U(t,!1),t.strstart++,t.lookahead--,0===t.strm.avail_out)return A}else t.match_available=1,t.strstart++,t.lookahead--}return t.match_available&&(i=h._tr_tally(t,0,t.window[t.strstart-1]),t.match_available=0),t.insert=t.strstart<x-1?t.strstart:x-1,e===f?(U(t,!0),0===t.strm.avail_out?R:C):t.last_lit&&(U(t,!1),0===t.strm.avail_out)?A:Z}function M(t,e,a,i,n){this.good_length=t,this.max_lazy=e,this.nice_length=a,this.max_chain=i,this.func=n}function P(){this.strm=null,this.status=0,this.pending_buf=null,this.pending_buf_size=0,this.pending_out=0,this.pending=0,this.wrap=0,this.gzhead=null,this.gzindex=0,this.method=p,this.last_flush=-1,this.w_size=0,this.w_bits=0,this.w_mask=0,this.window=null,this.window_size=0,this.prev=null,this.head=null,this.ins_h=0,this.hash_size=0,this.hash_bits=0,this.hash_mask=0,this.hash_shift=0,this.block_start=0,this.match_length=0,this.prev_match=0,this.match_available=0,this.strstart=0,this.match_start=0,this.lookahead=0,this.prev_length=0,this.max_chain_length=0,this.max_lazy_match=0,this.level=0,this.strategy=0,this.good_match=0,this.nice_match=0,this.dyn_ltree=new _.Buf16(2*k),this.dyn_dtree=new _.Buf16(2*(2*s+1)),this.bl_tree=new _.Buf16(2*(2*o+1)),D(this.dyn_ltree),D(this.dyn_dtree),D(this.bl_tree),this.l_desc=null,this.d_desc=null,this.bl_desc=null,this.bl_count=new _.Buf16(y+1),this.heap=new _.Buf16(2*r+1),D(this.heap),this.heap_len=0,this.heap_max=0,this.depth=new _.Buf16(2*r+1),D(this.depth),this.l_buf=0,this.lit_bufsize=0,this.last_lit=0,this.d_buf=0,this.opt_len=0,this.static_len=0,this.matches=0,this.insert=0,this.bi_buf=0,this.bi_valid=0}function Y(t){var e;return t&&t.state?(t.total_in=t.total_out=0,t.data_type=n,(e=t.state).pending=0,e.pending_out=0,e.wrap<0&&(e.wrap=-e.wrap),e.status=e.wrap?S:E,t.adler=2===e.wrap?0:1,e.last_flush=d,h._tr_init(e),b):N(t,g)}function q(t){var e,a=Y(t);return a===b&&((e=t.state).window_size=2*e.w_size,D(e.head),e.max_lazy_match=l[e.level].max_lazy,e.good_match=l[e.level].good_length,e.nice_match=l[e.level].nice_length,e.max_chain_length=l[e.level].max_chain,e.strstart=0,e.block_start=0,e.lookahead=0,e.insert=0,e.match_length=e.prev_length=x-1,e.match_available=0,e.ins_h=0),a}function G(t,e,a,i,n,r){if(!t)return g;var s=1;if(e===m&&(e=6),i<0?(s=0,i=-i):15<i&&(s=2,i-=16),n<1||v<n||a!==p||i<8||15<i||e<0||9<e||r<0||w<r)return N(t,g);8===i&&(i=9);var o=new P;return(t.state=o).strm=t,o.wrap=s,o.gzhead=null,o.w_bits=i,o.w_size=1<<o.w_bits,o.w_mask=o.w_size-1,o.hash_bits=n+7,o.hash_size=1<<o.hash_bits,o.hash_mask=o.hash_size-1,o.hash_shift=~~((o.hash_bits+x-1)/x),o.window=new _.Buf8(2*o.w_size),o.head=new _.Buf16(o.hash_size),o.prev=new _.Buf16(o.w_size),o.lit_bufsize=1<<n+6,o.pending_buf_size=4*o.lit_bufsize,o.pending_buf=new _.Buf8(o.pending_buf_size),o.d_buf=1*o.lit_bufsize,o.l_buf=3*o.lit_bufsize,o.level=e,o.strategy=r,o.method=a,q(t)}l=[new M(0,0,0,0,function(t,e){var a=65535;for(a>t.pending_buf_size-5&&(a=t.pending_buf_size-5);;){if(t.lookahead<=1){if(H(t),0===t.lookahead&&e===d)return A;if(0===t.lookahead)break}t.strstart+=t.lookahead,t.lookahead=0;var i=t.block_start+a;if((0===t.strstart||t.strstart>=i)&&(t.lookahead=t.strstart-i,t.strstart=i,U(t,!1),0===t.strm.avail_out))return A;if(t.strstart-t.block_start>=t.w_size-B&&(U(t,!1),0===t.strm.avail_out))return A}return t.insert=0,e===f?(U(t,!0),0===t.strm.avail_out?R:C):(t.strstart>t.block_start&&(U(t,!1),t.strm.avail_out),A)}),new M(4,4,8,4,j),new M(4,5,16,8,j),new M(4,6,32,32,j),new M(4,4,16,16,K),new M(8,16,32,32,K),new M(8,16,128,128,K),new M(8,32,128,256,K),new M(32,128,258,1024,K),new M(32,258,258,4096,K)],a.deflateInit=function(t,e){return G(t,e,p,15,8,0)},a.deflateInit2=G,a.deflateReset=q,a.deflateResetKeep=Y,a.deflateSetHeader=function(t,e){return t&&t.state?2!==t.state.wrap?g:(t.state.gzhead=e,b):g},a.deflate=function(t,e){var a,i,n,r;if(!t||!t.state||5<e||e<0)return t?N(t,g):g;if(i=t.state,!t.output||!t.input&&0!==t.avail_in||666===i.status&&e!==f)return N(t,0===t.avail_out?-5:g);if(i.strm=t,a=i.last_flush,i.last_flush=e,i.status===S)if(2===i.wrap)t.adler=0,T(i,31),T(i,139),T(i,8),i.gzhead?(T(i,(i.gzhead.text?1:0)+(i.gzhead.hcrc?2:0)+(i.gzhead.extra?4:0)+(i.gzhead.name?8:0)+(i.gzhead.comment?16:0)),T(i,255&i.gzhead.time),T(i,i.gzhead.time>>8&255),T(i,i.gzhead.time>>16&255),T(i,i.gzhead.time>>24&255),T(i,9===i.level?2:2<=i.strategy||i.level<2?4:0),T(i,255&i.gzhead.os),i.gzhead.extra&&i.gzhead.extra.length&&(T(i,255&i.gzhead.extra.length),T(i,i.gzhead.extra.length>>8&255)),i.gzhead.hcrc&&(t.adler=c(t.adler,i.pending_buf,i.pending,0)),i.gzindex=0,i.status=69):(T(i,0),T(i,0),T(i,0),T(i,0),T(i,0),T(i,9===i.level?2:2<=i.strategy||i.level<2?4:0),T(i,3),i.status=E);else{var s=p+(i.w_bits-8<<4)<<8;s|=(2<=i.strategy||i.level<2?0:i.level<6?1:6===i.level?2:3)<<6,0!==i.strstart&&(s|=32),s+=31-s%31,i.status=E,F(i,s),0!==i.strstart&&(F(i,t.adler>>>16),F(i,65535&t.adler)),t.adler=1}if(69===i.status)if(i.gzhead.extra){for(n=i.pending;i.gzindex<(65535&i.gzhead.extra.length)&&(i.pending!==i.pending_buf_size||(i.gzhead.hcrc&&i.pending>n&&(t.adler=c(t.adler,i.pending_buf,i.pending-n,n)),I(t),n=i.pending,i.pending!==i.pending_buf_size));)T(i,255&i.gzhead.extra[i.gzindex]),i.gzindex++;i.gzhead.hcrc&&i.pending>n&&(t.adler=c(t.adler,i.pending_buf,i.pending-n,n)),i.gzindex===i.gzhead.extra.length&&(i.gzindex=0,i.status=73)}else i.status=73;if(73===i.status)if(i.gzhead.name){n=i.pending;do{if(i.pending===i.pending_buf_size&&(i.gzhead.hcrc&&i.pending>n&&(t.adler=c(t.adler,i.pending_buf,i.pending-n,n)),I(t),n=i.pending,i.pending===i.pending_buf_size)){r=1;break}T(i,r=i.gzindex<i.gzhead.name.length?255&i.gzhead.name.charCodeAt(i.gzindex++):0)}while(0!==r);i.gzhead.hcrc&&i.pending>n&&(t.adler=c(t.adler,i.pending_buf,i.pending-n,n)),0===r&&(i.gzindex=0,i.status=91)}else i.status=91;if(91===i.status)if(i.gzhead.comment){n=i.pending;do{if(i.pending===i.pending_buf_size&&(i.gzhead.hcrc&&i.pending>n&&(t.adler=c(t.adler,i.pending_buf,i.pending-n,n)),I(t),n=i.pending,i.pending===i.pending_buf_size)){r=1;break}T(i,r=i.gzindex<i.gzhead.comment.length?255&i.gzhead.comment.charCodeAt(i.gzindex++):0)}while(0!==r);i.gzhead.hcrc&&i.pending>n&&(t.adler=c(t.adler,i.pending_buf,i.pending-n,n)),0===r&&(i.status=103)}else i.status=103;if(103===i.status&&(i.gzhead.hcrc?(i.pending+2>i.pending_buf_size&&I(t),i.pending+2<=i.pending_buf_size&&(T(i,255&t.adler),T(i,t.adler>>8&255),t.adler=0,i.status=E)):i.status=E),0!==i.pending){if(I(t),0===t.avail_out)return i.last_flush=-1,b}else if(0===t.avail_in&&O(e)<=O(a)&&e!==f)return N(t,-5);if(666===i.status&&0!==t.avail_in)return N(t,-5);if(0!==t.avail_in||0!==i.lookahead||e!==d&&666!==i.status){var o=2===i.strategy?function(t,e){for(var a;;){if(0===t.lookahead&&(H(t),0===t.lookahead)){if(e===d)return A;break}if(t.match_length=0,a=h._tr_tally(t,0,t.window[t.strstart]),t.lookahead--,t.strstart++,a&&(U(t,!1),0===t.strm.avail_out))return A}return t.insert=0,e===f?(U(t,!0),0===t.strm.avail_out?R:C):t.last_lit&&(U(t,!1),0===t.strm.avail_out)?A:Z}(i,e):3===i.strategy?function(t,e){for(var a,i,n,r,s=t.window;;){if(t.lookahead<=z){if(H(t),t.lookahead<=z&&e===d)return A;if(0===t.lookahead)break}if(t.match_length=0,t.lookahead>=x&&0<t.strstart&&(i=s[n=t.strstart-1])===s[++n]&&i===s[++n]&&i===s[++n]){r=t.strstart+z;do{}while(i===s[++n]&&i===s[++n]&&i===s[++n]&&i===s[++n]&&i===s[++n]&&i===s[++n]&&i===s[++n]&&i===s[++n]&&n<r);t.match_length=z-(r-n),t.match_length>t.lookahead&&(t.match_length=t.lookahead)}if(t.match_length>=x?(a=h._tr_tally(t,1,t.match_length-x),t.lookahead-=t.match_length,t.strstart+=t.match_length,t.match_length=0):(a=h._tr_tally(t,0,t.window[t.strstart]),t.lookahead--,t.strstart++),a&&(U(t,!1),0===t.strm.avail_out))return A}return t.insert=0,e===f?(U(t,!0),0===t.strm.avail_out?R:C):t.last_lit&&(U(t,!1),0===t.strm.avail_out)?A:Z}(i,e):l[i.level].func(i,e);if(o!==R&&o!==C||(i.status=666),o===A||o===R)return 0===t.avail_out&&(i.last_flush=-1),b;if(o===Z&&(1===e?h._tr_align(i):5!==e&&(h._tr_stored_block(i,0,0,!1),3===e&&(D(i.head),0===i.lookahead&&(i.strstart=0,i.block_start=0,i.insert=0))),I(t),0===t.avail_out))return i.last_flush=-1,b}return e!==f?b:i.wrap<=0?1:(2===i.wrap?(T(i,255&t.adler),T(i,t.adler>>8&255),T(i,t.adler>>16&255),T(i,t.adler>>24&255),T(i,255&t.total_in),T(i,t.total_in>>8&255),T(i,t.total_in>>16&255),T(i,t.total_in>>24&255)):(F(i,t.adler>>>16),F(i,65535&t.adler)),I(t),0<i.wrap&&(i.wrap=-i.wrap),0!==i.pending?b:1)},a.deflateEnd=function(t){var e;return t&&t.state?(e=t.state.status)!==S&&69!==e&&73!==e&&91!==e&&103!==e&&e!==E&&666!==e?N(t,g):(t.state=null,e===E?N(t,-3):b):g},a.deflateSetDictionary=function(t,e){var a,i,n,r,s,o,l,h,d=e.length;if(!t||!t.state)return g;if(2===(r=(a=t.state).wrap)||1===r&&a.status!==S||a.lookahead)return g;for(1===r&&(t.adler=u(t.adler,e,d,0)),a.wrap=0,d>=a.w_size&&(0===r&&(D(a.head),a.strstart=0,a.block_start=0,a.insert=0),h=new _.Buf8(a.w_size),_.arraySet(h,e,d-a.w_size,a.w_size,0),e=h,d=a.w_size),s=t.avail_in,o=t.next_in,l=t.input,t.avail_in=d,t.next_in=0,t.input=e,H(a);a.lookahead>=x;){for(i=a.strstart,n=a.lookahead-(x-1);a.ins_h=(a.ins_h<<a.hash_shift^a.window[i+x-1])&a.hash_mask,a.prev[i&a.w_mask]=a.head[a.ins_h],a.head[a.ins_h]=i,i++,--n;);a.strstart=i,a.lookahead=x-1,H(a)}return a.strstart+=a.lookahead,a.block_start=a.strstart,a.insert=a.lookahead,a.lookahead=0,a.match_length=a.prev_length=x-1,a.match_available=0,t.next_in=o,t.input=l,t.avail_in=s,a.wrap=r,b},a.deflateInfo="pako deflate (from Nodeca project)"},{"../utils/common":3,"./adler32":5,"./crc32":7,"./messages":13,"./trees":14}],9:[function(t,e,a){"use strict";e.exports=function(){this.text=0,this.time=0,this.xflags=0,this.os=0,this.extra=null,this.extra_len=0,this.name="",this.comment="",this.hcrc=0,this.done=!1}},{}],10:[function(t,e,a){"use strict";e.exports=function(t,e){var a,i,n,r,s,o,l,h,d,f,_,u,c,b,g,m,w,p,v,k,y,x,z,B,S;a=t.state,i=t.next_in,B=t.input,n=i+(t.avail_in-5),r=t.next_out,S=t.output,s=r-(e-t.avail_out),o=r+(t.avail_out-257),l=a.dmax,h=a.wsize,d=a.whave,f=a.wnext,_=a.window,u=a.hold,c=a.bits,b=a.lencode,g=a.distcode,m=(1<<a.lenbits)-1,w=(1<<a.distbits)-1;t:do{c<15&&(u+=B[i++]<<c,c+=8,u+=B[i++]<<c,c+=8),p=b[u&m];e:for(;;){if(u>>>=v=p>>>24,c-=v,0===(v=p>>>16&255))S[r++]=65535&p;else{if(!(16&v)){if(0==(64&v)){p=b[(65535&p)+(u&(1<<v)-1)];continue e}if(32&v){a.mode=12;break t}t.msg="invalid literal/length code",a.mode=30;break t}k=65535&p,(v&=15)&&(c<v&&(u+=B[i++]<<c,c+=8),k+=u&(1<<v)-1,u>>>=v,c-=v),c<15&&(u+=B[i++]<<c,c+=8,u+=B[i++]<<c,c+=8),p=g[u&w];a:for(;;){if(u>>>=v=p>>>24,c-=v,!(16&(v=p>>>16&255))){if(0==(64&v)){p=g[(65535&p)+(u&(1<<v)-1)];continue a}t.msg="invalid distance code",a.mode=30;break t}if(y=65535&p,c<(v&=15)&&(u+=B[i++]<<c,(c+=8)<v&&(u+=B[i++]<<c,c+=8)),l<(y+=u&(1<<v)-1)){t.msg="invalid distance too far back",a.mode=30;break t}if(u>>>=v,c-=v,(v=r-s)<y){if(d<(v=y-v)&&a.sane){t.msg="invalid distance too far back",a.mode=30;break t}if(z=_,(x=0)===f){if(x+=h-v,v<k){for(k-=v;S[r++]=_[x++],--v;);x=r-y,z=S}}else if(f<v){if(x+=h+f-v,(v-=f)<k){for(k-=v;S[r++]=_[x++],--v;);if(x=0,f<k){for(k-=v=f;S[r++]=_[x++],--v;);x=r-y,z=S}}}else if(x+=f-v,v<k){for(k-=v;S[r++]=_[x++],--v;);x=r-y,z=S}for(;2<k;)S[r++]=z[x++],S[r++]=z[x++],S[r++]=z[x++],k-=3;k&&(S[r++]=z[x++],1<k&&(S[r++]=z[x++]))}else{for(x=r-y;S[r++]=S[x++],S[r++]=S[x++],S[r++]=S[x++],2<(k-=3););k&&(S[r++]=S[x++],1<k&&(S[r++]=S[x++]))}break}}break}}while(i<n&&r<o);i-=k=c>>3,u&=(1<<(c-=k<<3))-1,t.next_in=i,t.next_out=r,t.avail_in=i<n?n-i+5:5-(i-n),t.avail_out=r<o?o-r+257:257-(r-o),a.hold=u,a.bits=c}},{}],11:[function(t,e,a){"use strict";var Z=t("../utils/common"),R=t("./adler32"),C=t("./crc32"),N=t("./inffast"),O=t("./inftrees"),D=1,I=2,U=0,T=-2,F=1,i=852,n=592;function L(t){return(t>>>24&255)+(t>>>8&65280)+((65280&t)<<8)+((255&t)<<24)}function r(){this.mode=0,this.last=!1,this.wrap=0,this.havedict=!1,this.flags=0,this.dmax=0,this.check=0,this.total=0,this.head=null,this.wbits=0,this.wsize=0,this.whave=0,this.wnext=0,this.window=null,this.hold=0,this.bits=0,this.length=0,this.offset=0,this.extra=0,this.lencode=null,this.distcode=null,this.lenbits=0,this.distbits=0,this.ncode=0,this.nlen=0,this.ndist=0,this.have=0,this.next=null,this.lens=new Z.Buf16(320),this.work=new Z.Buf16(288),this.lendyn=null,this.distdyn=null,this.sane=0,this.back=0,this.was=0}function s(t){var e;return t&&t.state?(e=t.state,t.total_in=t.total_out=e.total=0,t.msg="",e.wrap&&(t.adler=1&e.wrap),e.mode=F,e.last=0,e.havedict=0,e.dmax=32768,e.head=null,e.hold=0,e.bits=0,e.lencode=e.lendyn=new Z.Buf32(i),e.distcode=e.distdyn=new Z.Buf32(n),e.sane=1,e.back=-1,U):T}function o(t){var e;return t&&t.state?((e=t.state).wsize=0,e.whave=0,e.wnext=0,s(t)):T}function l(t,e){var a,i;return t&&t.state?(i=t.state,e<0?(a=0,e=-e):(a=1+(e>>4),e<48&&(e&=15)),e&&(e<8||15<e)?T:(null!==i.window&&i.wbits!==e&&(i.window=null),i.wrap=a,i.wbits=e,o(t))):T}function h(t,e){var a,i;return t?(i=new r,(t.state=i).window=null,(a=l(t,e))!==U&&(t.state=null),a):T}var d,f,_=!0;function H(t){if(_){var e;for(d=new Z.Buf32(512),f=new Z.Buf32(32),e=0;e<144;)t.lens[e++]=8;for(;e<256;)t.lens[e++]=9;for(;e<280;)t.lens[e++]=7;for(;e<288;)t.lens[e++]=8;for(O(D,t.lens,0,288,d,0,t.work,{bits:9}),e=0;e<32;)t.lens[e++]=5;O(I,t.lens,0,32,f,0,t.work,{bits:5}),_=!1}t.lencode=d,t.lenbits=9,t.distcode=f,t.distbits=5}function j(t,e,a,i){var n,r=t.state;return null===r.window&&(r.wsize=1<<r.wbits,r.wnext=0,r.whave=0,r.window=new Z.Buf8(r.wsize)),i>=r.wsize?(Z.arraySet(r.window,e,a-r.wsize,r.wsize,0),r.wnext=0,r.whave=r.wsize):(i<(n=r.wsize-r.wnext)&&(n=i),Z.arraySet(r.window,e,a-i,n,r.wnext),(i-=n)?(Z.arraySet(r.window,e,a-i,i,0),r.wnext=i,r.whave=r.wsize):(r.wnext+=n,r.wnext===r.wsize&&(r.wnext=0),r.whave<r.wsize&&(r.whave+=n))),0}a.inflateReset=o,a.inflateReset2=l,a.inflateResetKeep=s,a.inflateInit=function(t){return h(t,15)},a.inflateInit2=h,a.inflate=function(t,e){var a,i,n,r,s,o,l,h,d,f,_,u,c,b,g,m,w,p,v,k,y,x,z,B,S=0,E=new Z.Buf8(4),A=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];if(!t||!t.state||!t.output||!t.input&&0!==t.avail_in)return T;12===(a=t.state).mode&&(a.mode=13),s=t.next_out,n=t.output,l=t.avail_out,r=t.next_in,i=t.input,o=t.avail_in,h=a.hold,d=a.bits,f=o,_=l,x=U;t:for(;;)switch(a.mode){case F:if(0===a.wrap){a.mode=13;break}for(;d<16;){if(0===o)break t;o--,h+=i[r++]<<d,d+=8}if(2&a.wrap&&35615===h){E[a.check=0]=255&h,E[1]=h>>>8&255,a.check=C(a.check,E,2,0),d=h=0,a.mode=2;break}if(a.flags=0,a.head&&(a.head.done=!1),!(1&a.wrap)||(((255&h)<<8)+(h>>8))%31){t.msg="incorrect header check",a.mode=30;break}if(8!=(15&h)){t.msg="unknown compression method",a.mode=30;break}if(d-=4,y=8+(15&(h>>>=4)),0===a.wbits)a.wbits=y;else if(y>a.wbits){t.msg="invalid window size",a.mode=30;break}a.dmax=1<<y,t.adler=a.check=1,a.mode=512&h?10:12,d=h=0;break;case 2:for(;d<16;){if(0===o)break t;o--,h+=i[r++]<<d,d+=8}if(a.flags=h,8!=(255&a.flags)){t.msg="unknown compression method",a.mode=30;break}if(57344&a.flags){t.msg="unknown header flags set",a.mode=30;break}a.head&&(a.head.text=h>>8&1),512&a.flags&&(E[0]=255&h,E[1]=h>>>8&255,a.check=C(a.check,E,2,0)),d=h=0,a.mode=3;case 3:for(;d<32;){if(0===o)break t;o--,h+=i[r++]<<d,d+=8}a.head&&(a.head.time=h),512&a.flags&&(E[0]=255&h,E[1]=h>>>8&255,E[2]=h>>>16&255,E[3]=h>>>24&255,a.check=C(a.check,E,4,0)),d=h=0,a.mode=4;case 4:for(;d<16;){if(0===o)break t;o--,h+=i[r++]<<d,d+=8}a.head&&(a.head.xflags=255&h,a.head.os=h>>8),512&a.flags&&(E[0]=255&h,E[1]=h>>>8&255,a.check=C(a.check,E,2,0)),d=h=0,a.mode=5;case 5:if(1024&a.flags){for(;d<16;){if(0===o)break t;o--,h+=i[r++]<<d,d+=8}a.length=h,a.head&&(a.head.extra_len=h),512&a.flags&&(E[0]=255&h,E[1]=h>>>8&255,a.check=C(a.check,E,2,0)),d=h=0}else a.head&&(a.head.extra=null);a.mode=6;case 6:if(1024&a.flags&&(o<(u=a.length)&&(u=o),u&&(a.head&&(y=a.head.extra_len-a.length,a.head.extra||(a.head.extra=new Array(a.head.extra_len)),Z.arraySet(a.head.extra,i,r,u,y)),512&a.flags&&(a.check=C(a.check,i,u,r)),o-=u,r+=u,a.length-=u),a.length))break t;a.length=0,a.mode=7;case 7:if(2048&a.flags){if(0===o)break t;for(u=0;y=i[r+u++],a.head&&y&&a.length<65536&&(a.head.name+=String.fromCharCode(y)),y&&u<o;);if(512&a.flags&&(a.check=C(a.check,i,u,r)),o-=u,r+=u,y)break t}else a.head&&(a.head.name=null);a.length=0,a.mode=8;case 8:if(4096&a.flags){if(0===o)break t;for(u=0;y=i[r+u++],a.head&&y&&a.length<65536&&(a.head.comment+=String.fromCharCode(y)),y&&u<o;);if(512&a.flags&&(a.check=C(a.check,i,u,r)),o-=u,r+=u,y)break t}else a.head&&(a.head.comment=null);a.mode=9;case 9:if(512&a.flags){for(;d<16;){if(0===o)break t;o--,h+=i[r++]<<d,d+=8}if(h!==(65535&a.check)){t.msg="header crc mismatch",a.mode=30;break}d=h=0}a.head&&(a.head.hcrc=a.flags>>9&1,a.head.done=!0),t.adler=a.check=0,a.mode=12;break;case 10:for(;d<32;){if(0===o)break t;o--,h+=i[r++]<<d,d+=8}t.adler=a.check=L(h),d=h=0,a.mode=11;case 11:if(0===a.havedict)return t.next_out=s,t.avail_out=l,t.next_in=r,t.avail_in=o,a.hold=h,a.bits=d,2;t.adler=a.check=1,a.mode=12;case 12:if(5===e||6===e)break t;case 13:if(a.last){h>>>=7&d,d-=7&d,a.mode=27;break}for(;d<3;){if(0===o)break t;o--,h+=i[r++]<<d,d+=8}switch(a.last=1&h,d-=1,3&(h>>>=1)){case 0:a.mode=14;break;case 1:if(H(a),a.mode=20,6!==e)break;h>>>=2,d-=2;break t;case 2:a.mode=17;break;case 3:t.msg="invalid block type",a.mode=30}h>>>=2,d-=2;break;case 14:for(h>>>=7&d,d-=7&d;d<32;){if(0===o)break t;o--,h+=i[r++]<<d,d+=8}if((65535&h)!=(h>>>16^65535)){t.msg="invalid stored block lengths",a.mode=30;break}if(a.length=65535&h,d=h=0,a.mode=15,6===e)break t;case 15:a.mode=16;case 16:if(u=a.length){if(o<u&&(u=o),l<u&&(u=l),0===u)break t;Z.arraySet(n,i,r,u,s),o-=u,r+=u,l-=u,s+=u,a.length-=u;break}a.mode=12;break;case 17:for(;d<14;){if(0===o)break t;o--,h+=i[r++]<<d,d+=8}if(a.nlen=257+(31&h),h>>>=5,d-=5,a.ndist=1+(31&h),h>>>=5,d-=5,a.ncode=4+(15&h),h>>>=4,d-=4,286<a.nlen||30<a.ndist){t.msg="too many length or distance symbols",a.mode=30;break}a.have=0,a.mode=18;case 18:for(;a.have<a.ncode;){for(;d<3;){if(0===o)break t;o--,h+=i[r++]<<d,d+=8}a.lens[A[a.have++]]=7&h,h>>>=3,d-=3}for(;a.have<19;)a.lens[A[a.have++]]=0;if(a.lencode=a.lendyn,a.lenbits=7,z={bits:a.lenbits},x=O(0,a.lens,0,19,a.lencode,0,a.work,z),a.lenbits=z.bits,x){t.msg="invalid code lengths set",a.mode=30;break}a.have=0,a.mode=19;case 19:for(;a.have<a.nlen+a.ndist;){for(;m=(S=a.lencode[h&(1<<a.lenbits)-1])>>>16&255,w=65535&S,!((g=S>>>24)<=d);){if(0===o)break t;o--,h+=i[r++]<<d,d+=8}if(w<16)h>>>=g,d-=g,a.lens[a.have++]=w;else{if(16===w){for(B=g+2;d<B;){if(0===o)break t;o--,h+=i[r++]<<d,d+=8}if(h>>>=g,d-=g,0===a.have){t.msg="invalid bit length repeat",a.mode=30;break}y=a.lens[a.have-1],u=3+(3&h),h>>>=2,d-=2}else if(17===w){for(B=g+3;d<B;){if(0===o)break t;o--,h+=i[r++]<<d,d+=8}d-=g,y=0,u=3+(7&(h>>>=g)),h>>>=3,d-=3}else{for(B=g+7;d<B;){if(0===o)break t;o--,h+=i[r++]<<d,d+=8}d-=g,y=0,u=11+(127&(h>>>=g)),h>>>=7,d-=7}if(a.have+u>a.nlen+a.ndist){t.msg="invalid bit length repeat",a.mode=30;break}for(;u--;)a.lens[a.have++]=y}}if(30===a.mode)break;if(0===a.lens[256]){t.msg="invalid code -- missing end-of-block",a.mode=30;break}if(a.lenbits=9,z={bits:a.lenbits},x=O(D,a.lens,0,a.nlen,a.lencode,0,a.work,z),a.lenbits=z.bits,x){t.msg="invalid literal/lengths set",a.mode=30;break}if(a.distbits=6,a.distcode=a.distdyn,z={bits:a.distbits},x=O(I,a.lens,a.nlen,a.ndist,a.distcode,0,a.work,z),a.distbits=z.bits,x){t.msg="invalid distances set",a.mode=30;break}if(a.mode=20,6===e)break t;case 20:a.mode=21;case 21:if(6<=o&&258<=l){t.next_out=s,t.avail_out=l,t.next_in=r,t.avail_in=o,a.hold=h,a.bits=d,N(t,_),s=t.next_out,n=t.output,l=t.avail_out,r=t.next_in,i=t.input,o=t.avail_in,h=a.hold,d=a.bits,12===a.mode&&(a.back=-1);break}for(a.back=0;m=(S=a.lencode[h&(1<<a.lenbits)-1])>>>16&255,w=65535&S,!((g=S>>>24)<=d);){if(0===o)break t;o--,h+=i[r++]<<d,d+=8}if(m&&0==(240&m)){for(p=g,v=m,k=w;m=(S=a.lencode[k+((h&(1<<p+v)-1)>>p)])>>>16&255,w=65535&S,!(p+(g=S>>>24)<=d);){if(0===o)break t;o--,h+=i[r++]<<d,d+=8}h>>>=p,d-=p,a.back+=p}if(h>>>=g,d-=g,a.back+=g,a.length=w,0===m){a.mode=26;break}if(32&m){a.back=-1,a.mode=12;break}if(64&m){t.msg="invalid literal/length code",a.mode=30;break}a.extra=15&m,a.mode=22;case 22:if(a.extra){for(B=a.extra;d<B;){if(0===o)break t;o--,h+=i[r++]<<d,d+=8}a.length+=h&(1<<a.extra)-1,h>>>=a.extra,d-=a.extra,a.back+=a.extra}a.was=a.length,a.mode=23;case 23:for(;m=(S=a.distcode[h&(1<<a.distbits)-1])>>>16&255,w=65535&S,!((g=S>>>24)<=d);){if(0===o)break t;o--,h+=i[r++]<<d,d+=8}if(0==(240&m)){for(p=g,v=m,k=w;m=(S=a.distcode[k+((h&(1<<p+v)-1)>>p)])>>>16&255,w=65535&S,!(p+(g=S>>>24)<=d);){if(0===o)break t;o--,h+=i[r++]<<d,d+=8}h>>>=p,d-=p,a.back+=p}if(h>>>=g,d-=g,a.back+=g,64&m){t.msg="invalid distance code",a.mode=30;break}a.offset=w,a.extra=15&m,a.mode=24;case 24:if(a.extra){for(B=a.extra;d<B;){if(0===o)break t;o--,h+=i[r++]<<d,d+=8}a.offset+=h&(1<<a.extra)-1,h>>>=a.extra,d-=a.extra,a.back+=a.extra}if(a.offset>a.dmax){t.msg="invalid distance too far back",a.mode=30;break}a.mode=25;case 25:if(0===l)break t;if(u=_-l,a.offset>u){if((u=a.offset-u)>a.whave&&a.sane){t.msg="invalid distance too far back",a.mode=30;break}u>a.wnext?(u-=a.wnext,c=a.wsize-u):c=a.wnext-u,u>a.length&&(u=a.length),b=a.window}else b=n,c=s-a.offset,u=a.length;for(l<u&&(u=l),l-=u,a.length-=u;n[s++]=b[c++],--u;);0===a.length&&(a.mode=21);break;case 26:if(0===l)break t;n[s++]=a.length,l--,a.mode=21;break;case 27:if(a.wrap){for(;d<32;){if(0===o)break t;o--,h|=i[r++]<<d,d+=8}if(_-=l,t.total_out+=_,a.total+=_,_&&(t.adler=a.check=a.flags?C(a.check,n,_,s-_):R(a.check,n,_,s-_)),_=l,(a.flags?h:L(h))!==a.check){t.msg="incorrect data check",a.mode=30;break}d=h=0}a.mode=28;case 28:if(a.wrap&&a.flags){for(;d<32;){if(0===o)break t;o--,h+=i[r++]<<d,d+=8}if(h!==(4294967295&a.total)){t.msg="incorrect length check",a.mode=30;break}d=h=0}a.mode=29;case 29:x=1;break t;case 30:x=-3;break t;case 31:return-4;case 32:default:return T}return t.next_out=s,t.avail_out=l,t.next_in=r,t.avail_in=o,a.hold=h,a.bits=d,(a.wsize||_!==t.avail_out&&a.mode<30&&(a.mode<27||4!==e))&&j(t,t.output,t.next_out,_-t.avail_out)?(a.mode=31,-4):(f-=t.avail_in,_-=t.avail_out,t.total_in+=f,t.total_out+=_,a.total+=_,a.wrap&&_&&(t.adler=a.check=a.flags?C(a.check,n,_,t.next_out-_):R(a.check,n,_,t.next_out-_)),t.data_type=a.bits+(a.last?64:0)+(12===a.mode?128:0)+(20===a.mode||15===a.mode?256:0),(0===f&&0===_||4===e)&&x===U&&(x=-5),x)},a.inflateEnd=function(t){if(!t||!t.state)return T;var e=t.state;return e.window&&(e.window=null),t.state=null,U},a.inflateGetHeader=function(t,e){var a;return t&&t.state?0==(2&(a=t.state).wrap)?T:((a.head=e).done=!1,U):T},a.inflateSetDictionary=function(t,e){var a,i=e.length;return t&&t.state?0!==(a=t.state).wrap&&11!==a.mode?T:11===a.mode&&R(1,e,i,0)!==a.check?-3:j(t,e,i,i)?(a.mode=31,-4):(a.havedict=1,U):T},a.inflateInfo="pako inflate (from Nodeca project)"},{"../utils/common":3,"./adler32":5,"./crc32":7,"./inffast":10,"./inftrees":12}],12:[function(t,e,a){"use strict";var D=t("../utils/common"),I=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258,0,0],U=[16,16,16,16,16,16,16,16,17,17,17,17,18,18,18,18,19,19,19,19,20,20,20,20,21,21,21,21,16,72,78],T=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577,0,0],F=[16,16,16,16,17,17,18,18,19,19,20,20,21,21,22,22,23,23,24,24,25,25,26,26,27,27,28,28,29,29,64,64];e.exports=function(t,e,a,i,n,r,s,o){var l,h,d,f,_,u,c,b,g,m=o.bits,w=0,p=0,v=0,k=0,y=0,x=0,z=0,B=0,S=0,E=0,A=null,Z=0,R=new D.Buf16(16),C=new D.Buf16(16),N=null,O=0;for(w=0;w<=15;w++)R[w]=0;for(p=0;p<i;p++)R[e[a+p]]++;for(y=m,k=15;1<=k&&0===R[k];k--);if(k<y&&(y=k),0===k)return n[r++]=20971520,n[r++]=20971520,o.bits=1,0;for(v=1;v<k&&0===R[v];v++);for(y<v&&(y=v),w=B=1;w<=15;w++)if(B<<=1,(B-=R[w])<0)return-1;if(0<B&&(0===t||1!==k))return-1;for(C[1]=0,w=1;w<15;w++)C[w+1]=C[w]+R[w];for(p=0;p<i;p++)0!==e[a+p]&&(s[C[e[a+p]]++]=p);if(0===t?(A=N=s,u=19):1===t?(A=I,Z-=257,N=U,O-=257,u=256):(A=T,N=F,u=-1),w=v,_=r,z=p=E=0,d=-1,f=(S=1<<(x=y))-1,1===t&&852<S||2===t&&592<S)return 1;for(;;){for(c=w-z,s[p]<u?(b=0,g=s[p]):s[p]>u?(b=N[O+s[p]],g=A[Z+s[p]]):(b=96,g=0),l=1<<w-z,v=h=1<<x;n[_+(E>>z)+(h-=l)]=c<<24|b<<16|g|0,0!==h;);for(l=1<<w-1;E&l;)l>>=1;if(0!==l?(E&=l-1,E+=l):E=0,p++,0==--R[w]){if(w===k)break;w=e[a+s[p]]}if(y<w&&(E&f)!==d){for(0===z&&(z=y),_+=v,B=1<<(x=w-z);x+z<k&&!((B-=R[x+z])<=0);)x++,B<<=1;if(S+=1<<x,1===t&&852<S||2===t&&592<S)return 1;n[d=E&f]=y<<24|x<<16|_-r|0}}return 0!==E&&(n[_+E]=w-z<<24|64<<16|0),o.bits=y,0}},{"../utils/common":3}],13:[function(t,e,a){"use strict";e.exports={2:"need dictionary",1:"stream end",0:"","-1":"file error","-2":"stream error","-3":"data error","-4":"insufficient memory","-5":"buffer error","-6":"incompatible version"}},{}],14:[function(t,e,a){"use strict";var l=t("../utils/common"),o=0,h=1;function i(t){for(var e=t.length;0<=--e;)t[e]=0}var d=0,s=29,f=256,_=f+1+s,u=30,c=19,g=2*_+1,m=15,n=16,b=7,w=256,p=16,v=17,k=18,y=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0],x=[0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13],z=[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,3,7],B=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15],S=new Array(2*(_+2));i(S);var E=new Array(2*u);i(E);var A=new Array(512);i(A);var Z=new Array(256);i(Z);var R=new Array(s);i(R);var C,N,O,D=new Array(u);function I(t,e,a,i,n){this.static_tree=t,this.extra_bits=e,this.extra_base=a,this.elems=i,this.max_length=n,this.has_stree=t&&t.length}function r(t,e){this.dyn_tree=t,this.max_code=0,this.stat_desc=e}function U(t){return t<256?A[t]:A[256+(t>>>7)]}function T(t,e){t.pending_buf[t.pending++]=255&e,t.pending_buf[t.pending++]=e>>>8&255}function F(t,e,a){t.bi_valid>n-a?(t.bi_buf|=e<<t.bi_valid&65535,T(t,t.bi_buf),t.bi_buf=e>>n-t.bi_valid,t.bi_valid+=a-n):(t.bi_buf|=e<<t.bi_valid&65535,t.bi_valid+=a)}function L(t,e,a){F(t,a[2*e],a[2*e+1])}function H(t,e){for(var a=0;a|=1&t,t>>>=1,a<<=1,0<--e;);return a>>>1}function j(t,e,a){var i,n,r=new Array(m+1),s=0;for(i=1;i<=m;i++)r[i]=s=s+a[i-1]<<1;for(n=0;n<=e;n++){var o=t[2*n+1];0!==o&&(t[2*n]=H(r[o]++,o))}}function K(t){var e;for(e=0;e<_;e++)t.dyn_ltree[2*e]=0;for(e=0;e<u;e++)t.dyn_dtree[2*e]=0;for(e=0;e<c;e++)t.bl_tree[2*e]=0;t.dyn_ltree[2*w]=1,t.opt_len=t.static_len=0,t.last_lit=t.matches=0}function M(t){8<t.bi_valid?T(t,t.bi_buf):0<t.bi_valid&&(t.pending_buf[t.pending++]=t.bi_buf),t.bi_buf=0,t.bi_valid=0}function P(t,e,a,i){var n=2*e,r=2*a;return t[n]<t[r]||t[n]===t[r]&&i[e]<=i[a]}function Y(t,e,a){for(var i=t.heap[a],n=a<<1;n<=t.heap_len&&(n<t.heap_len&&P(e,t.heap[n+1],t.heap[n],t.depth)&&n++,!P(e,i,t.heap[n],t.depth));)t.heap[a]=t.heap[n],a=n,n<<=1;t.heap[a]=i}function q(t,e,a){var i,n,r,s,o=0;if(0!==t.last_lit)for(;i=t.pending_buf[t.d_buf+2*o]<<8|t.pending_buf[t.d_buf+2*o+1],n=t.pending_buf[t.l_buf+o],o++,0===i?L(t,n,e):(L(t,(r=Z[n])+f+1,e),0!==(s=y[r])&&F(t,n-=R[r],s),L(t,r=U(--i),a),0!==(s=x[r])&&F(t,i-=D[r],s)),o<t.last_lit;);L(t,w,e)}function G(t,e){var a,i,n,r=e.dyn_tree,s=e.stat_desc.static_tree,o=e.stat_desc.has_stree,l=e.stat_desc.elems,h=-1;for(t.heap_len=0,t.heap_max=g,a=0;a<l;a++)0!==r[2*a]?(t.heap[++t.heap_len]=h=a,t.depth[a]=0):r[2*a+1]=0;for(;t.heap_len<2;)r[2*(n=t.heap[++t.heap_len]=h<2?++h:0)]=1,t.depth[n]=0,t.opt_len--,o&&(t.static_len-=s[2*n+1]);for(e.max_code=h,a=t.heap_len>>1;1<=a;a--)Y(t,r,a);for(n=l;a=t.heap[1],t.heap[1]=t.heap[t.heap_len--],Y(t,r,1),i=t.heap[1],t.heap[--t.heap_max]=a,t.heap[--t.heap_max]=i,r[2*n]=r[2*a]+r[2*i],t.depth[n]=(t.depth[a]>=t.depth[i]?t.depth[a]:t.depth[i])+1,r[2*a+1]=r[2*i+1]=n,t.heap[1]=n++,Y(t,r,1),2<=t.heap_len;);t.heap[--t.heap_max]=t.heap[1],function(t,e){var a,i,n,r,s,o,l=e.dyn_tree,h=e.max_code,d=e.stat_desc.static_tree,f=e.stat_desc.has_stree,_=e.stat_desc.extra_bits,u=e.stat_desc.extra_base,c=e.stat_desc.max_length,b=0;for(r=0;r<=m;r++)t.bl_count[r]=0;for(l[2*t.heap[t.heap_max]+1]=0,a=t.heap_max+1;a<g;a++)c<(r=l[2*l[2*(i=t.heap[a])+1]+1]+1)&&(r=c,b++),l[2*i+1]=r,h<i||(t.bl_count[r]++,s=0,u<=i&&(s=_[i-u]),o=l[2*i],t.opt_len+=o*(r+s),f&&(t.static_len+=o*(d[2*i+1]+s)));if(0!==b){do{for(r=c-1;0===t.bl_count[r];)r--;t.bl_count[r]--,t.bl_count[r+1]+=2,t.bl_count[c]--,b-=2}while(0<b);for(r=c;0!==r;r--)for(i=t.bl_count[r];0!==i;)h<(n=t.heap[--a])||(l[2*n+1]!==r&&(t.opt_len+=(r-l[2*n+1])*l[2*n],l[2*n+1]=r),i--)}}(t,e),j(r,h,t.bl_count)}function X(t,e,a){var i,n,r=-1,s=e[1],o=0,l=7,h=4;for(0===s&&(l=138,h=3),e[2*(a+1)+1]=65535,i=0;i<=a;i++)n=s,s=e[2*(i+1)+1],++o<l&&n===s||(o<h?t.bl_tree[2*n]+=o:0!==n?(n!==r&&t.bl_tree[2*n]++,t.bl_tree[2*p]++):o<=10?t.bl_tree[2*v]++:t.bl_tree[2*k]++,r=n,(o=0)===s?(l=138,h=3):n===s?(l=6,h=3):(l=7,h=4))}function W(t,e,a){var i,n,r=-1,s=e[1],o=0,l=7,h=4;for(0===s&&(l=138,h=3),i=0;i<=a;i++)if(n=s,s=e[2*(i+1)+1],!(++o<l&&n===s)){if(o<h)for(;L(t,n,t.bl_tree),0!=--o;);else 0!==n?(n!==r&&(L(t,n,t.bl_tree),o--),L(t,p,t.bl_tree),F(t,o-3,2)):o<=10?(L(t,v,t.bl_tree),F(t,o-3,3)):(L(t,k,t.bl_tree),F(t,o-11,7));r=n,(o=0)===s?(l=138,h=3):n===s?(l=6,h=3):(l=7,h=4)}}i(D);var J=!1;function Q(t,e,a,i){var n,r,s,o;F(t,(d<<1)+(i?1:0),3),r=e,s=a,o=!0,M(n=t),o&&(T(n,s),T(n,~s)),l.arraySet(n.pending_buf,n.window,r,s,n.pending),n.pending+=s}a._tr_init=function(t){J||(function(){var t,e,a,i,n,r=new Array(m+1);for(i=a=0;i<s-1;i++)for(R[i]=a,t=0;t<1<<y[i];t++)Z[a++]=i;for(Z[a-1]=i,i=n=0;i<16;i++)for(D[i]=n,t=0;t<1<<x[i];t++)A[n++]=i;for(n>>=7;i<u;i++)for(D[i]=n<<7,t=0;t<1<<x[i]-7;t++)A[256+n++]=i;for(e=0;e<=m;e++)r[e]=0;for(t=0;t<=143;)S[2*t+1]=8,t++,r[8]++;for(;t<=255;)S[2*t+1]=9,t++,r[9]++;for(;t<=279;)S[2*t+1]=7,t++,r[7]++;for(;t<=287;)S[2*t+1]=8,t++,r[8]++;for(j(S,_+1,r),t=0;t<u;t++)E[2*t+1]=5,E[2*t]=H(t,5);C=new I(S,y,f+1,_,m),N=new I(E,x,0,u,m),O=new I(new Array(0),z,0,c,b)}(),J=!0),t.l_desc=new r(t.dyn_ltree,C),t.d_desc=new r(t.dyn_dtree,N),t.bl_desc=new r(t.bl_tree,O),t.bi_buf=0,t.bi_valid=0,K(t)},a._tr_stored_block=Q,a._tr_flush_block=function(t,e,a,i){var n,r,s=0;0<t.level?(2===t.strm.data_type&&(t.strm.data_type=function(t){var e,a=4093624447;for(e=0;e<=31;e++,a>>>=1)if(1&a&&0!==t.dyn_ltree[2*e])return o;if(0!==t.dyn_ltree[18]||0!==t.dyn_ltree[20]||0!==t.dyn_ltree[26])return h;for(e=32;e<f;e++)if(0!==t.dyn_ltree[2*e])return h;return o}(t)),G(t,t.l_desc),G(t,t.d_desc),s=function(t){var e;for(X(t,t.dyn_ltree,t.l_desc.max_code),X(t,t.dyn_dtree,t.d_desc.max_code),G(t,t.bl_desc),e=c-1;3<=e&&0===t.bl_tree[2*B[e]+1];e--);return t.opt_len+=3*(e+1)+5+5+4,e}(t),n=t.opt_len+3+7>>>3,(r=t.static_len+3+7>>>3)<=n&&(n=r)):n=r=a+5,a+4<=n&&-1!==e?Q(t,e,a,i):4===t.strategy||r===n?(F(t,2+(i?1:0),3),q(t,S,E)):(F(t,4+(i?1:0),3),function(t,e,a,i){var n;for(F(t,e-257,5),F(t,a-1,5),F(t,i-4,4),n=0;n<i;n++)F(t,t.bl_tree[2*B[n]+1],3);W(t,t.dyn_ltree,e-1),W(t,t.dyn_dtree,a-1)}(t,t.l_desc.max_code+1,t.d_desc.max_code+1,s+1),q(t,t.dyn_ltree,t.dyn_dtree)),K(t),i&&M(t)},a._tr_tally=function(t,e,a){return t.pending_buf[t.d_buf+2*t.last_lit]=e>>>8&255,t.pending_buf[t.d_buf+2*t.last_lit+1]=255&e,t.pending_buf[t.l_buf+t.last_lit]=255&a,t.last_lit++,0===e?t.dyn_ltree[2*a]++:(t.matches++,e--,t.dyn_ltree[2*(Z[a]+f+1)]++,t.dyn_dtree[2*U(e)]++),t.last_lit===t.lit_bufsize-1},a._tr_align=function(t){var e;F(t,2,3),L(t,w,S),16===(e=t).bi_valid?(T(e,e.bi_buf),e.bi_buf=0,e.bi_valid=0):8<=e.bi_valid&&(e.pending_buf[e.pending++]=255&e.bi_buf,e.bi_buf>>=8,e.bi_valid-=8)}},{"../utils/common":3}],15:[function(t,e,a){"use strict";e.exports=function(){this.input=null,this.next_in=0,this.avail_in=0,this.total_in=0,this.output=null,this.next_out=0,this.avail_out=0,this.total_out=0,this.msg="",this.state=null,this.data_type=2,this.adler=0}},{}],"/":[function(t,e,a){"use strict";var i={};(0,t("./lib/utils/common").assign)(i,t("./lib/deflate"),t("./lib/inflate"),t("./lib/zlib/constants")),e.exports=i},{"./lib/deflate":1,"./lib/inflate":2,"./lib/utils/common":3,"./lib/zlib/constants":6}]},{},[])("/")});
-
-  })(pakoMod, pakoMod.exports);
-  const pako = pakoMod.exports;
-
-  const START_MS = Date.now();
-  const IS_LOON = typeof $loon !== "undefined";
-  const IS_QX = !IS_LOON && (typeof $task !== "undefined" || (typeof $prefs !== "undefined" && typeof $persistentStore === "undefined"));
-  const CACHE_KEY = "Hey_AppleNews_Bilingual_Cache_v3";
-  const CACHE_MAX_ITEMS = 18;
-  const CACHE_MAX_CHARS = 240000;
-  const BUDGET_MS = 11500;
-
-  if (typeof $response === "undefined" || !$response) {
-    return $done({});
-  }
-
-  // Normalize incoming binary body across Surge/Egern/Loon ($response.body) and Quantumult X ($response.bodyBytes)
-  const rawSource = $response.bodyBytes !== undefined ? $response.bodyBytes : $response.body;
-  if (!rawSource) {
-    return $done({});
-  }
-  let rawBytes = null;
-  const rawTag = Object.prototype.toString.call(rawSource);
-  if (rawSource instanceof Uint8Array || rawTag === "[object Uint8Array]") {
-    rawBytes = rawSource;
-  } else if (rawSource instanceof ArrayBuffer || rawTag === "[object ArrayBuffer]") {
-    rawBytes = new Uint8Array(rawSource);
-  } else if (ArrayBuffer.isView(rawSource)) {
-    rawBytes = new Uint8Array(rawSource.buffer, rawSource.byteOffset, rawSource.byteLength);
-  } else {
-    return $done({});
-  }
-
-  // Fast 0.05ms binary pre-filter: skip non-zlib (first byte must be 0x78 'x'), oversized images (>256KB), or explicit media MIME
-  if (rawBytes.byteLength < 40 || rawBytes.byteLength > 262144 || rawBytes[0] !== 0x78) {
-    return $done({});
-  }
-  const respHeaders = Object.assign({}, $response.headers || {});
-  let contentType = "";
-  for (const k of Object.keys(respHeaders)) {
-    if (k.toLowerCase() === "content-type") {
-      contentType = String(respHeaders[k] || "").toLowerCase();
-      break;
-    }
-  }
-  if (/^(?:image|video|audio)\//.test(contentType)) {
-    return $done({});
-  }
-
-  // Inflate RFC-1950 zlib stream; immediately skip binary OpenType/TrueType fonts before UTF-8 decode
-  let inflatedBytes;
-  try {
-    inflatedBytes = pako.inflate(rawBytes);
-  } catch (_) {
-    return $done({});
-  }
-  if (!inflatedBytes || inflatedBytes.byteLength < 60) {
-    return $done({});
-  }
-  let firstNonWs = 0;
-  for (let i = 0; i < Math.min(32, inflatedBytes.byteLength); i++) {
-    const b = inflatedBytes[i];
-    if (b !== 0x20 && b !== 0x09 && b !== 0x0a && b !== 0x0d) {
-      firstNonWs = b;
-      break;
-    }
-  }
-  if (firstNonWs !== 0x7b) {
-    return $done({});
-  }
-
-  let jsonStr = "";
-  try {
-    if (typeof TextDecoder !== "undefined") {
-      jsonStr = new TextDecoder("utf-8").decode(inflatedBytes);
-    } else {
-      jsonStr = pako.inflate(rawBytes, { to: "string" });
-    }
-  } catch (_) {
-    return $done({});
-  }
-
-  // Quick substring check before full JSON.parse so non-ANF JSONs exit in < 0.3ms
-  if (!jsonStr.includes('"components"') || !jsonStr.includes('"role"')) {
-    return $done({});
-  }
-
-  let doc;
-  try {
-    doc = JSON.parse(jsonStr);
-  } catch (_) {
-    return $done({});
-  }
-  if (!doc || typeof doc !== "object" || !Array.isArray(doc.components) || (!doc.specVersion && !doc.version)) {
-    return $done({});
-  }
-
-  // Unified persistent store adapter (Surge/Egern/Loon $persistentStore + Quantumult X $prefs)
-  const store = (typeof $persistentStore !== "undefined" && $persistentStore && typeof $persistentStore.read === "function")
-    ? {
-        read: (k) => $persistentStore.read(k),
-        write: (v, k) => $persistentStore.write(String(v), k)
-      }
-    : (typeof $prefs !== "undefined" && $prefs && typeof $prefs.valueForKey === "function")
-      ? {
-          read: (k) => $prefs.valueForKey(k),
-          write: (v, k) => $prefs.setValueForKey(String(v), k)
-        }
-      : null;
-
-  // Parse module/plugin arguments across Surge/Egern (query string), Loon (object), and QX ($prefs fallback)
-  const args = {
-    trad: false,         // false = 简体中文 (zh-Hans / zh-CN), true = 繁体中文 (zh-Hant / zh-TW)
-    engine: "microsoft", // microsoft (default: Edge first -> Google fallback) | google
-    policy: "",          // empty = follow client routing rules
-    spacing: "refined"   // refined (双语精排) | single (双语原样) | double (双语空行) | replace (仅译文)
-  };
-
-  function applyArgPair(rawK, rawV) {
-    if (rawK === undefined || rawK === null || rawV === undefined || rawV === null) return;
-    const k = String(rawK).trim();
-    if (!k) return;
-    if (typeof rawV === "boolean") {
-      if (["繁体中文", "繁體中文", "翻译为繁体中文", "trad", "traditional", "cht", "tc"].includes(k)) {
-        args.trad = rawV;
-      }
-      return;
-    }
-    const v = String(rawV).trim();
-    if (!v || v.startsWith("{{")) return;
-    const vl = v.toLowerCase();
-    if (["繁体中文", "繁體中文", "翻译为繁体中文", "译文语言", "trad", "traditional", "lang", "language"].includes(k)) {
-      if (["1", "true", "yes", "on", "开", "是", "繁体", "繁体中文", "繁體", "繁體中文", "zh-hant", "zh-tw", "zh-hk", "cht", "tc"].includes(vl)) {
-        args.trad = true;
-      } else if (["0", "false", "no", "off", "关", "否", "简体", "简体中文", "簡體", "簡體中文", "zh-hans", "zh-cn", "chs", "sc"].includes(vl)) {
-        args.trad = false;
-      }
-    } else if (["翻译引擎", "Engine", "engine"].includes(k)) {
-      if (["google", "谷歌", "gtx"].includes(vl)) args.engine = "google";
-      else args.engine = "microsoft";
-    } else if (["翻译出口策略", "Policy", "policy"].includes(k)) {
-      if (!["跟随规则", "rule", "rules", "auto", "自动", "default", "none", "off"].includes(vl)) {
-        args.policy = v;
-      }
-    } else if (["译文样式", "Style", "style"].includes(k)) {
-      if (["空行", "双语空行", "double"].includes(vl)) args.spacing = "double";
-      else if (["仅译文", "仅中文", "replace", "zh"].includes(vl)) args.spacing = "replace";
-      else if (["双语原样", "原样", "双语换行", "plain", "single"].includes(vl)) args.spacing = "single";
-      else args.spacing = "refined";
-    }
-  }
-
-  function parseArgString(str) {
-    const trimmed = String(str || "").trim();
-    if (!trimmed) return;
-    if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
-      try {
-        const obj = JSON.parse(trimmed);
-        if (obj && typeof obj === "object") {
-          for (const k of Object.keys(obj)) applyArgPair(k, obj[k]);
-          return;
-        }
-      } catch (_) {}
-    }
-    for (const part of trimmed.split("&")) {
-      if (!part) continue;
-      const eq = part.indexOf("=");
-      let k = (eq < 0 ? part : part.slice(0, eq)).trim();
-      let v = (eq < 0 ? "" : part.slice(eq + 1)).trim();
-      try { k = decodeURIComponent(k); } catch (_) {}
-      try { v = decodeURIComponent(v); } catch (_) {}
-      applyArgPair(k, v);
-    }
-  }
-
-  if (typeof $argument === "object" && $argument !== null) {
-    for (const k of Object.keys($argument)) applyArgPair(k, $argument[k]);
-  } else if (typeof $argument === "string" && $argument.length > 0) {
-    parseArgString($argument);
-  }
-  if (IS_QX && store) {
-    try {
-      const qxArgs = store.read("HeyNews_args");
-      if (qxArgs) parseArgString(qxArgs);
-      const qxTrad = store.read("HeyNews_trad");
-      if (qxTrad !== null && qxTrad !== undefined && qxTrad !== "") applyArgPair("trad", qxTrad);
-      const qxEngine = store.read("HeyNews_engine");
-      if (qxEngine) applyArgPair("engine", qxEngine);
-      const qxStyle = store.read("HeyNews_style");
-      if (qxStyle) applyArgPair("style", qxStyle);
-    } catch (_) {}
-  }
-
-  const TRANSLATABLE_ROLES = new Set([
-    "title", "article_title", "subtitle", "heading", "heading1", "heading2",
-    "heading3", "heading4", "heading5", "heading6", "intro", "body",
-    "pullquote", "quote", "caption"
-  ]);
-
-  const HEADING_ROLES = new Set([
-    "title", "article_title", "subtitle", "heading", "heading1", "heading2",
-    "heading3", "heading4", "heading5", "heading6"
-  ]);
-
-  function stripHtmlTags(s) {
-    return s
-      .replace(/<br\s*\/?>/gi, "\n")
-      .replace(/<\/p>\s*<p[^>]*>/gi, "\n")
-      .replace(/<[^>]+>/g, "")
-      .replace(/&nbsp;/gi, " ")
-      .replace(/&amp;/gi, "&")
-      .replace(/&lt;/gi, "<")
-      .replace(/&gt;/gi, ">")
-      .replace(/&quot;/gi, '"')
-      .replace(/&#39;/gi, "'");
-  }
-
-  function escapeHtml(s) {
-    return s
-      .replace(/&/g, "&amp;")
-      .replace(/</g, "&lt;")
-      .replace(/>/g, "&gt;");
-  }
-
-  function shouldTranslateComponent(comp) {
-    if (!comp || typeof comp !== "object") return false;
-    const role = String(comp.role || "").trim();
-    if (!TRANSLATABLE_ROLES.has(role)) return false;
-    if (typeof comp.text !== "string") return false;
-
-    const clean = (comp.format === "html" ? stripHtmlTags(comp.text) : comp.text).trim();
-    if (clean.length < 2) return false;
-    if (!/[A-Za-z]{2,}/.test(clean)) return false;
-
-    const cjkCount = (clean.match(/[\u4e00-\u9fff]/g) || []).length;
-    const latinWords = (clean.match(/[A-Za-z]+/g) || []).length;
-    if (cjkCount >= 4 && cjkCount >= latinWords * 0.4) return false;
-
-    if (/^(?:follow\b[\s\S]{0,60}\bapple\s+news\.?|follow|read\s+more|sign\s+up|subscribe|advertisement|sponsored)$/i.test(clean)) {
-      return false;
-    }
-
-    if (/^(?:updated\s+)?(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z.]*\s+\d{1,2},?\s+\d{4}(?:[\s,/:|—–-]|updated|\d|am|pm|est|edt|pst|pdt|cst|cdt|gmt|utc|et|pt)*$/i.test(clean)) {
-      return false;
-    }
-
-    const tsName = typeof comp.textStyle === "string" ? comp.textStyle : "";
-    if (/newsletter|followcta|footerlinks|footer[-_]?socials|basebutton/i.test(tsName)) {
-      return false;
-    }
-    if (/^(?:follow\s+.+\s+(?:in|on)\s+apple\s+news|follow\s+on\s+apple\s+news|sign\s+me\s+up!?|read\s+more)$/i.test(clean)) {
-      return false;
-    }
-
-    if (/rubric|category|kicker|eyebrow/i.test(tsName) && latinWords <= 5) {
-      return false;
-    }
-    if (role !== "title" && role !== "article_title" && role !== "subtitle" && latinWords <= 2 && clean.length <= 22 && !/[.?!:;]/.test(clean)) {
-      return false;
-    }
-    if (/^[A-Z0-9][A-Z0-9\s&/•|—–-]{1,26}$/.test(clean) && latinWords <= 4) {
-      return false;
-    }
-
-    if (/^(?:by|words\s+by|written\s+by|reported\s+by|photographs?\s+by|illustrations?\s+by)\s+[A-Z]/i.test(clean) && clean.length <= 140 && !/[.?!]\s+[A-Z]/.test(clean)) {
-      return false;
-    }
-    if (/^(?:editor-in-chief|managing\s+editor|senior\s+editor|staff\s+writer)s?$/i.test(clean)) {
-      return false;
-    }
-
-    if (role === "caption") {
-      if (latinWords < 4) return false;
-      if (/^(?:photo(?:graph)?(?:ed)?\s+by|courtesy\s+of|source:|credit:|getty\s+images|reuters|associated\s+press)\b/i.test(clean) && latinWords <= 10) {
-        return false;
-      }
-    }
-
-    return true;
-  }
-
-  // Strip ANF in-article dynamic ad autoplacement slots & explicit banner/rectangle ad components
-  const AD_ROLES = new Set(["banner_advertisement", "medium_rectangle_advertisement"]);
-  let adCleanedCount = 0;
-
-  function disableAdSlotObj(slot) {
-    if (!slot || typeof slot !== "object") return;
-    if (slot.enabled !== false) {
-      slot.enabled = false;
-      adCleanedCount++;
-    }
-    if (typeof slot.frequency === "number" && slot.frequency !== 0) {
-      slot.frequency = 0;
-      adCleanedCount++;
-    }
-  }
-
-  disableAdSlotObj(doc.advertisement);
-  disableAdSlotObj(doc.advertisingSettings);
-  if (doc.autoplacement && typeof doc.autoplacement === "object") {
-    disableAdSlotObj(doc.autoplacement.advertisement);
-  }
-
-  function pruneAdComponents(list) {
-    if (!Array.isArray(list)) return list;
-    const kept = [];
-    for (const c of list) {
-      if (c && typeof c === "object" && AD_ROLES.has(String(c.role || ""))) {
-        adCleanedCount++;
-        continue;
-      }
-      if (c && typeof c === "object" && Array.isArray(c.components)) {
-        c.components = pruneAdComponents(c.components);
-      }
-      kept.push(c);
-    }
-    return kept;
-  }
-  if (Array.isArray(doc.components)) {
-    doc.components = pruneAdComponents(doc.components);
-  }
-
-  function toArrayBuffer(u8) {
-    return u8.buffer.slice(u8.byteOffset, u8.byteOffset + u8.byteLength);
-  }
-
-  function emitUpdatedDoc(providerLabel, appliedCount, totalCount) {
-    let outCompressed;
-    try {
-      const updatedJson = JSON.stringify(doc);
-      const utf8Bytes = typeof TextEncoder !== "undefined"
-        ? new TextEncoder().encode(updatedJson)
-        : updatedJson;
-      outCompressed = pako.deflate(utf8Bytes);
-    } catch (_) {
-      return $done({});
-    }
-    const outHeaders = Object.assign({}, respHeaders);
-    for (const hk of Object.keys(outHeaders)) {
-      const low = hk.toLowerCase();
-      if (low === "content-length" || low === "etag") {
-        delete outHeaders[hk];
-      }
-    }
-    const langTag = args.trad ? "zh-Hant" : "zh-Hans";
-    outHeaders["X-Hey-AppleNews-Bilingual"] = `v3; lang=${langTag}; provider=${providerLabel}; blocks=${appliedCount}/${totalCount}; ads=${adCleanedCount}; ms=${Date.now() - START_MS}`;
-    if (IS_QX) {
-      return $done({ headers: outHeaders, bodyBytes: toArrayBuffer(outCompressed) });
-    }
-    return $done({ headers: outHeaders, body: outCompressed });
-  }
-
-  // Collect target components in reading order
-  const targets = [];
-  function walkComponents(list) {
-    if (!Array.isArray(list)) return;
-    for (const c of list) {
-      if (!c || typeof c !== "object") continue;
-      if (shouldTranslateComponent(c)) {
-        const plain = (c.format === "html" ? stripHtmlTags(c.text) : c.text).replace(/\r\n?/g, "\n").trim();
-        targets.push({ comp: c, plain });
-      }
-      if (Array.isArray(c.components)) {
-        walkComponents(c.components);
-      }
-    }
-  }
-  walkComponents(doc.components);
-
-  if (targets.length === 0) {
-    return adCleanedCount > 0 ? emitUpdatedDoc("ads-only", 0, 0) : $done({});
-  }
-
-  // FNV-1a content fingerprint including target language (zh-Hans vs zh-Hant) so toggling language refreshes immediately
-  function computeHash(arr, isTrad) {
-    let h = isTrad ? 0x9e3779b9 : 0x811c9dc5;
-    let total = 0;
-    for (const s of arr) {
-      total += s.length;
-      for (let i = 0; i < s.length; i++) {
-        h ^= s.charCodeAt(i);
-        h = Math.imul(h, 0x01000193) >>> 0;
-      }
-      h ^= 10;
-      h = Math.imul(h, 0x01000193) >>> 0;
-    }
-    return (isTrad ? "tc_" : "sc_") + h.toString(36) + "_" + arr.length + "_" + total;
-  }
-
-  function loadCacheObj() {
-    if (!store) return null;
-    try {
-      const raw = store.read(CACHE_KEY);
-      if (!raw) return { order: [], items: {} };
-      const parsed = JSON.parse(raw);
-      if (parsed && Array.isArray(parsed.order) && parsed.items && typeof parsed.items === "object") {
-        return parsed;
-      }
-    } catch (_) {}
-    return { order: [], items: {} };
-  }
-
-  function saveCacheEntry(idKey, hash, rows) {
-    if (!store) return;
-    try {
-      const c = loadCacheObj() || { order: [], items: {} };
-      c.order = c.order.filter((k) => k !== idKey && c.items[k]);
-      c.items[idKey] = { h: hash, r: rows };
-      c.order.push(idKey);
-      while (c.order.length > CACHE_MAX_ITEMS) {
-        const old = c.order.shift();
-        delete c.items[old];
-      }
-      let s = JSON.stringify(c);
-      while (s.length > CACHE_MAX_CHARS && c.order.length > 1) {
-        const old = c.order.shift();
-        delete c.items[old];
-        s = JSON.stringify(c);
-      }
-      if (s.length <= CACHE_MAX_CHARS) {
-        store.write(s, CACHE_KEY);
-      }
-    } catch (_) {}
-  }
-
-  function parseHexLuminance(hex) {
-    if (typeof hex !== "string" || !hex.startsWith("#")) return null;
-    const h = hex.slice(1).trim();
-    let r = 0, g = 0, b = 0;
-    if (h.length === 3 || h.length === 4) {
-      r = parseInt(h[0] + h[0], 16);
-      g = parseInt(h[1] + h[1], 16);
-      b = parseInt(h[2] + h[2], 16);
-    } else if (h.length === 6 || h.length === 8) {
-      r = parseInt(h.slice(0, 2), 16);
-      g = parseInt(h.slice(2, 4), 16);
-      b = parseInt(h.slice(4, 6), 16);
-    } else {
-      return null;
-    }
-    if ([r, g, b].some((v) => Number.isNaN(v))) return null;
-    return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
-  }
-
-  function hasDarkSchemeConditional(styleObj) {
-    if (!styleObj || !Array.isArray(styleObj.conditional)) return false;
-    for (const item of styleObj.conditional) {
-      if (!item || !Array.isArray(item.conditions)) continue;
-      for (const cond of item.conditions) {
-        if (cond && cond.preferredColorScheme === "dark") return true;
-      }
-    }
-    return false;
-  }
-
-  function resolveCompMetrics(comp, ctsMap) {
-    const role = String(comp.role || "body");
-    const chain = [];
-    if (typeof comp.textStyle === "string" && ctsMap[comp.textStyle]) chain.push(ctsMap[comp.textStyle]);
-    else if (comp.textStyle && typeof comp.textStyle === "object") chain.push(comp.textStyle);
-    if (ctsMap["default-" + role]) chain.push(ctsMap["default-" + role]);
-    if (HEADING_ROLES.has(role) && ctsMap["default-heading"]) chain.push(ctsMap["default-heading"]);
-    if (ctsMap["default-body"] && role === "body") chain.push(ctsMap["default-body"]);
-    if (ctsMap["default"]) chain.push(ctsMap["default"]);
-
-    let fontSize = null;
-    let textColor = null;
-    let darkAware = false;
-    for (const s of chain) {
-      if (fontSize == null && typeof s.fontSize === "number" && s.fontSize > 0) fontSize = s.fontSize;
-      if (textColor == null && typeof s.textColor === "string") textColor = s.textColor;
-      if (hasDarkSchemeConditional(s)) darkAware = true;
-    }
-    if (!darkAware && (hasDarkSchemeConditional(ctsMap["default-body"]) || hasDarkSchemeConditional(ctsMap["default"]))) {
-      darkAware = true;
-    }
-    if (fontSize == null) {
-      if (role === "title") fontSize = 36;
-      else if (role === "article_title") fontSize = 24;
-      else if (role === "subtitle" || role === "intro" || role === "pullquote") fontSize = 21;
-      else if (role === "caption") fontSize = 13;
-      else if (HEADING_ROLES.has(role)) fontSize = 24;
-      else fontSize = 18;
-    }
-    return { fontSize, textColor, darkAware, role };
-  }
-
-  function getOrCreateRefinedZhStyle(comp, ctsMap, tsMap) {
-    const { fontSize, textColor, darkAware, role } = resolveCompMetrics(comp, ctsMap);
-    const isDisplayTitle = role === "title" || (role !== "article_title" && fontSize >= 27);
-    const isMediumHead = !isDisplayTitle && (HEADING_ROLES.has(role) || fontSize >= 22);
-
-    let zhSize;
-    const zhFont = args.trad ? "PingFangTC-Regular" : "PingFangSC-Regular";
-    if (isDisplayTitle) {
-      zhSize = Math.max(18, Math.min(23, Math.round(fontSize * 0.54)));
-    } else if (role === "article_title") {
-      zhSize = Math.max(14, Math.min(18, Math.round(fontSize * 0.65)));
-    } else if (isMediumHead) {
-      zhSize = Math.max(16, Math.min(20, Math.round(fontSize * 0.78)));
-    } else if (role === "caption") {
-      zhSize = Math.max(12, Math.round(fontSize * 0.92));
-    } else {
-      zhSize = Math.max(15, Math.min(18, Math.round(fontSize * 0.88)));
-    }
-
-    const lum = parseHexLuminance(textColor);
-    let colorMode = "paper";
-    if (lum !== null && lum >= 0.72) {
-      colorMode = "onDarkCard";
-    } else if (darkAware || textColor === null) {
-      colorMode = "adaptive";
-    }
-
-    const styleId = `_hey_zh_${zhFont}_${zhSize}_${colorMode}`;
-    if (!tsMap[styleId]) {
-      const def = {
-        identifier: styleId,
-        fontName: zhFont,
-        fontSize: zhSize
-      };
-      if (colorMode === "onDarkCard") {
-        def.textColor = "#FFFFFFCC";
-      } else if (colorMode === "adaptive") {
-        def.textColor = isDisplayTitle ? "#3F3F46" : "#52525B";
-        def.conditional = [
-          {
-            conditions: [{ minSpecVersion: "1.10", preferredColorScheme: "dark" }],
-            textColor: isDisplayTitle ? "#D1D1D6" : "#AEAEB6"
-          }
-        ];
-      } else {
-        def.textColor = isDisplayTitle ? "#3F3F46" : "#52525B";
-      }
-      tsMap[styleId] = def;
-    }
-    return styleId;
-  }
-
-  function applyTranslationsAndFinish(zhList, providerLabel) {
-    let appliedCount = 0;
-    if (!doc.textStyles || typeof doc.textStyles !== "object") {
-      doc.textStyles = {};
-    }
-    const textStylesMap = doc.textStyles;
-    const compTextStylesMap = doc.componentTextStyles && typeof doc.componentTextStyles === "object"
-      ? doc.componentTextStyles
-      : {};
-
-    for (let i = 0; i < targets.length; i++) {
-      const zh = String(zhList[i] || "").trim();
-      if (!zh) continue;
-      const c = targets[i].comp;
-      const orig = c.text;
-      if (zh === targets[i].plain) continue;
-
-      if (args.spacing === "replace" && (!Array.isArray(c.additions) || c.additions.length === 0)) {
-        c.text = c.format === "html" ? escapeHtml(zh) : zh;
-        if (Array.isArray(c.inlineTextStyles) && c.inlineTextStyles.length > 0) {
-          for (const st of c.inlineTextStyles) {
-            if (st && st.range && st.range.start === 0) {
-              st.range.length = c.text.length;
-            }
-          }
-        }
-        appliedCount++;
-        continue;
-      }
-
-      const isHeading = HEADING_ROLES.has(String(c.role || ""));
-      const useDoubleBreak = !isHeading && args.spacing === "double";
-      const sep = c.format === "html"
-        ? (useDoubleBreak ? "<br><br>" : "<br>")
-        : (useDoubleBreak ? "\n\n" : "\n");
-      const formattedZh = c.format === "html" ? escapeHtml(zh) : zh;
-      const appended = sep + formattedZh;
-      const origLen = orig.length;
-      c.text = orig + appended;
-
-      if (!Array.isArray(c.inlineTextStyles)) {
-        c.inlineTextStyles = [];
-      }
-
-      if (c.inlineTextStyles.length > 0) {
-        const fullSpanStyles = c.inlineTextStyles.filter(
-          (st) => st && st.range && st.range.start === 0 && st.range.length >= origLen - 2 && typeof st.textStyle === "string"
-        );
-        let chosen = fullSpanStyles.filter((st) => {
-          const def = textStylesMap[st.textStyle];
-          return !(def && def.strikethrough);
-        });
-        if (chosen.length === 0) chosen = fullSpanStyles;
-        const seenStyleIds = new Set();
-        for (const st of chosen) {
-          if (seenStyleIds.has(st.textStyle)) continue;
-          seenStyleIds.add(st.textStyle);
-          c.inlineTextStyles.push({
-            range: { start: origLen, length: appended.length },
-            textStyle: st.textStyle
-          });
-        }
-      }
-
-      if (args.spacing !== "single") {
-        const refinedStyleId = getOrCreateRefinedZhStyle(c, compTextStylesMap, textStylesMap);
-        c.inlineTextStyles.push({
-          range: { start: origLen, length: appended.length },
-          textStyle: refinedStyleId
-        });
-      }
-
-      appliedCount++;
-    }
-
-    if (appliedCount === 0) {
-      return adCleanedCount > 0 ? emitUpdatedDoc("ads-only", 0, targets.length) : $done({});
-    }
-    return emitUpdatedDoc(providerLabel, appliedCount, targets.length);
-  }
-
-  const plainRows = targets.map((t) => t.plain);
-  const articleId = (args.trad ? "tc:" : "sc:") + String(doc.identifier || (typeof $request !== "undefined" && $request && $request.url) || "article").slice(0, 92);
-  const contentHash = computeHash(plainRows, args.trad);
-
-  // Check persistent cache first (< 5ms instant bilingual render on re-open)
-  const cacheObj = loadCacheObj();
-  const hit = cacheObj && cacheObj.items && cacheObj.items[articleId];
-  if (hit && hit.h === contentHash && Array.isArray(hit.r) && hit.r.length === plainRows.length) {
-    return applyTranslationsAndFinish(hit.r, "cache");
-  }
-
-  // Case-insensitive Surge policy calibration via $httpAPI
-  function calibratePolicy(desired) {
-    if (!desired || typeof $httpAPI !== "function") return Promise.resolve(desired);
-    return new Promise((resolve) => {
-      let done = false;
-      const finish = (v) => { if (!done) { done = true; resolve(v); } };
-      const timer = typeof setTimeout === "function" ? setTimeout(() => finish(desired), 120) : null;
-      try {
-        $httpAPI("GET", "/v1/policies", null, (data) => {
-          if (timer && typeof clearTimeout === "function") clearTimeout(timer);
-          try {
-            const groups = Array.isArray(data && data["policy-groups"]) ? data["policy-groups"] : [];
-            const proxies = Array.isArray(data && data.proxies) ? data.proxies : [];
-            const all = groups.concat(proxies).concat(["DIRECT"]).map((x) => String(x || "").trim()).filter(Boolean);
-            if (all.includes(desired)) return finish(desired);
-            const low = desired.toLowerCase();
-            const exact = all.find((x) => x.toLowerCase() === low);
-            if (exact) return finish(exact);
-            const stripped = all.filter((x) => x.replace(/^[^\p{L}\p{N}]+/u, "").trim().toLowerCase() === low);
-            if (stripped.length === 1) return finish(stripped[0]);
-          } catch (_) {}
-          finish(desired);
-        });
-      } catch (_) {
-        if (timer && typeof clearTimeout === "function") clearTimeout(timer);
-        finish(desired);
-      }
-    });
-  }
-
-  let activePolicy = args.policy;
-  let policyValid = Boolean(activePolicy);
-  const googleLang = args.trad ? "zh-TW" : "zh-CN";
-  const edgeLang = args.trad ? "zh-Hant" : "zh-Hans";
-  const googleBaseUrl = (typeof globalThis !== "undefined" && globalThis.__TEST_GOOGLE_URL__) || "https://translate.googleapis.com/translate_a/single";
-  const edgeBaseUrl = (typeof globalThis !== "undefined" && globalThis.__TEST_EDGE_URL__) || `https://edge.microsoft.com/translate/translatetext?from=&to=${edgeLang}&isEnterpriseClient=false`;
-
-  function httpCall(opts) {
-    return new Promise((resolve, reject) => {
-      let settled = false;
-      const timer = typeof setTimeout === "function"
-        ? setTimeout(() => {
-            if (!settled) {
-              settled = true;
-              reject(new Error("HTTP timeout"));
-            }
-          }, 8500)
-        : null;
-      const doneOk = (val) => {
-        if (settled) return;
-        settled = true;
-        if (timer && typeof clearTimeout === "function") clearTimeout(timer);
-        resolve(val);
-      };
-      const doneErr = (err) => {
-        if (settled) return;
-        settled = true;
-        if (timer && typeof clearTimeout === "function") clearTimeout(timer);
-        reject(err instanceof Error ? err : new Error(String(err)));
-      };
-
-      if (typeof $task !== "undefined" && $task && typeof $task.fetch === "function") {
-        const qxReq = {
-          url: opts.url,
-          method: String(opts.method || "GET").toUpperCase(),
-          headers: opts.headers || {}
-        };
-        if (opts.body !== undefined) qxReq.body = opts.body;
-        if (policyValid && activePolicy) qxReq.opts = { policy: activePolicy };
-        $task.fetch(qxReq).then(
-          (resp) => doneOk({
-            status: Number((resp && (resp.statusCode || resp.status)) || 0),
-            headers: (resp && resp.headers) || {},
-            body: String((resp && resp.body) || "")
-          }),
-          (err) => doneErr(err && (err.error || err))
-        );
-        return;
-      }
-
-      if (typeof $httpClient !== "undefined" && $httpClient) {
-        const method = String(opts.method || "GET").toLowerCase();
-        const req = Object.assign({ timeout: IS_LOON ? 8000 : 8, "auto-redirect": false }, opts);
-        if (policyValid && activePolicy) {
-          if (IS_LOON) req.node = activePolicy;
-          else req.policy = activePolicy;
-        }
-        $httpClient[method](req, (err, resp, body) => {
-          if (err) return doneErr(err);
-          doneOk({
-            status: Number((resp && (resp.status || resp.statusCode)) || 0),
-            headers: (resp && resp.headers) || {},
-            body: String(body || "")
-          });
-        });
-        return;
-      }
-
-      doneErr("No HTTP client");
-    });
-  }
-
-  async function safeHttpCall(opts) {
-    if (!policyValid || !activePolicy) return await httpCall(opts);
-    try {
-      return await httpCall(opts);
-    } catch (_) {
-      policyValid = false;
-      return await httpCall(opts);
-    }
-  }
-
-  // Google Translate single batch (joined with \r, <= 2000 URL-encoded chars)
-  async function googleTranslateChunk(lines) {
-    const cleanLines = lines.map((s) => s.replace(/\r/g, " ").replace(/\n/g, " "));
-    const q = encodeURIComponent(cleanLines.join("\r"));
-    const sep = googleBaseUrl.includes("?") ? "&" : "?";
-    const url = `${googleBaseUrl}${sep}client=gtx&dt=t&sl=auto&tl=${googleLang}&q=${q}`;
-    const res = await safeHttpCall({
-      method: "GET",
-      url,
-      headers: {
-        "Accept": "*/*",
-        "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15",
-        "Referer": "https://translate.google.com/"
-      }
-    });
-    if (res.status < 200 || res.status >= 300 || res.body.trimStart().startsWith("<") || res.body.includes("sorry/index")) {
-      throw new Error("Google HTTP " + res.status);
-    }
-    const parsed = JSON.parse(res.body);
-    let joined = "";
-    if (Array.isArray(parsed && parsed[0])) {
-      joined = parsed[0].map((seg) => (seg && seg[0]) || "").join("");
-    } else {
-      throw new Error("Google unexpected JSON");
-    }
-    const out = joined.split(/\r/).map((s) => s.trim());
-    if (out.length !== lines.length) {
-      throw new Error(`Google count mismatch ${out.length}!=${lines.length}`);
-    }
-    return out;
-  }
-
-  async function translateViaGoogle(allLines) {
-    const batches = [];
-    let cur = [];
-    let curEncLen = 0;
-    for (const line of allLines) {
-      const encLen = encodeURIComponent(line).length + 3;
-      if (cur.length > 0 && (cur.length >= 25 || curEncLen + encLen > 1950)) {
-        batches.push(cur);
-        cur = [];
-        curEncLen = 0;
-      }
-      cur.push(line);
-      curEncLen += encLen;
-    }
-    if (cur.length > 0) batches.push(cur);
-
-    const results = new Array(batches.length);
-    let cursor = 0;
-    const workers = Array.from({ length: Math.min(4, batches.length) }, async () => {
-      while (cursor < batches.length) {
-        if (Date.now() - START_MS > BUDGET_MS) throw new Error("Budget exceeded");
-        const idx = cursor++;
-        results[idx] = await googleTranslateChunk(batches[idx]);
-      }
-    });
-    await Promise.all(workers);
-    return results.flat();
-  }
-
-  // Microsoft Edge 1-step no-auth batch (POST JSON array of strings)
-  async function edgeTranslateChunk(lines) {
-    const res = await safeHttpCall({
-      method: "POST",
-      url: edgeBaseUrl,
-      headers: {
-        "Accept": "*/*",
-        "Content-Type": "application/json; charset=utf-8",
-        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0"
-      },
-      body: JSON.stringify(lines)
-    });
-    if (res.status < 200 || res.status >= 300 || res.body.trimStart().startsWith("<")) {
-      throw new Error("Edge HTTP " + res.status);
-    }
-    const parsed = JSON.parse(res.body || "[]");
-    if (!Array.isArray(parsed) || parsed.length !== lines.length) {
-      throw new Error("Edge count mismatch");
-    }
-    return parsed.map((item) => String((item && item.translations && item.translations[0] && item.translations[0].text) || "").trim());
-  }
-
-  async function translateViaEdge(allLines) {
-    const batches = [];
-    let cur = [];
-    let curChars = 0;
-    for (const line of allLines) {
-      if (cur.length > 0 && (cur.length >= 55 || curChars + line.length > 3600)) {
-        batches.push(cur);
-        cur = [];
-        curChars = 0;
-      }
-      cur.push(line);
-      curChars += line.length;
-    }
-    if (cur.length > 0) batches.push(cur);
-    const parts = await Promise.all(batches.map((b) => edgeTranslateChunk(b)));
-    return parts.flat();
-  }
-
-  // Deduplicate identical lines (e.g. responsive iPad/iPhone magazine TOC components) before calling translation API
-  const uniqueLines = [];
-  const uniqueIndexMap = new Map();
-  const rowToUniqueIdx = new Array(plainRows.length);
-  for (let i = 0; i < plainRows.length; i++) {
-    const s = plainRows[i];
-    let uIdx = uniqueIndexMap.get(s);
-    if (uIdx === undefined) {
-      uIdx = uniqueLines.length;
-      uniqueIndexMap.set(s, uIdx);
-      uniqueLines.push(s);
-    }
-    rowToUniqueIdx[i] = uIdx;
-  }
-
-  (async () => {
-    if (activePolicy && !IS_LOON && !IS_QX) {
-      activePolicy = await calibratePolicy(activePolicy);
-    }
-
-    let uniqueZh = null;
-    let provider = "";
-
-    if (args.engine === "google") {
-      try {
-        uniqueZh = await translateViaGoogle(uniqueLines);
-        provider = "google";
-      } catch (_) {
-        uniqueZh = await translateViaEdge(uniqueLines);
-        provider = "microsoft-fallback";
-      }
-    } else {
-      try {
-        uniqueZh = await translateViaEdge(uniqueLines);
-        provider = "microsoft";
-      } catch (_) {
-        uniqueZh = await translateViaGoogle(uniqueLines);
-        provider = "google-fallback";
-      }
-    }
-
-    if (!Array.isArray(uniqueZh) || uniqueZh.length !== uniqueLines.length) {
-      return adCleanedCount > 0 ? emitUpdatedDoc("ads-only", 0, targets.length) : $done({});
-    }
-
-    const zhRows = rowToUniqueIdx.map((uIdx) => uniqueZh[uIdx]);
-    saveCacheEntry(articleId, contentHash, zhRows);
-    return applyTranslationsAndFinish(zhRows, provider);
-  })().catch(() => {
-    if (adCleanedCount > 0) emitUpdatedDoc("ads-only", 0, targets.length);
-    else $done({});
-  });
-})();

```
</details>
- 处理 res/parsed/Hey-sayiwanna/js/AppleNewsBilingual.v3.js · 删除成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -1,3229 +0,0 @@
-// AppleNewsBilingual.v3.js — Hey News！四端通用（Surge / Egern / Loon / Quantumult X）原生 ANF 新闻稿与 News+ 杂志中英双语阅读脚本
-// v3：1) 修复 iPadOS 端 c.apple.news 正文 p=166/168 参数被旧版正则排除导致不触发翻译的问题，补齐杂志目录 article_title 去重双语支持；2) 新增简体中文 / 繁体中文（PingFangTC-Regular + 独立缓存）一键切换；3) 同一份脚本原生兼容 Surge、Egern、Loon 与 Quantumult X 二进制 bodyBytes。
-(() => {
-  "use strict";
-
-  // Embedded pako 1.x/2.x UMD loaded into local scope `pako`
-  const pakoMod = {
-    exports: {}
-  };
-  (function(module, exports) {
-    ! function(t) {
-      if ("object" == typeof exports && "undefined" != typeof module) module
-        .exports = t();
-      else if ("function" == typeof define && define.amd) define([], t);
-      else {
-        ("undefined" != typeof window ? window : "undefined" !=
-          typeof global ? global : "undefined" != typeof self ? self : this)
-        .pako = t()
-      }
-    }(function() {
-      return function r(s, o, l) {
-        function h(e, t) {
-          if (!o[e]) {
-            if (!s[e]) {
-              var a = "function" == typeof require && require;
-              if (!t && a) return a(e, !0);
-              if (d) return d(e, !0);
-              var i = new Error("Cannot find module '" + e + "'");
-              throw i.code = "MODULE_NOT_FOUND", i
-            }
-            var n = o[e] = {
-              exports: {}
-            };
-            s[e][0].call(n.exports, function(t) {
-              return h(s[e][1][t] || t)
-            }, n, n.exports, r, s, o, l)
-          }
-          return o[e].exports
-        }
-        for (var d = "function" == typeof require && require, t = 0; t <
-          l.length; t++) h(l[t]);
-        return h
-      }({
-        1: [function(t, e, a) {
-          "use strict";
-          var s = t("./zlib/deflate"),
-            o = t("./utils/common"),
-            l = t("./utils/strings"),
-            n = t("./zlib/messages"),
-            r = t("./zlib/zstream"),
-            h = Object.prototype.toString,
-            d = 0,
-            f = -1,
-            _ = 0,
-            u = 8;
-
-          function c(t) {
-            if (!(this instanceof c)) return new c(t);
-            this.options = o.assign({
-              level: f,
-              method: u,
-              chunkSize: 16384,
-              windowBits: 15,
-              memLevel: 8,
-              strategy: _,
-              to: ""
-            }, t || {});
-            var e = this.options;
-            e.raw && 0 < e.windowBits ? e.windowBits = -e
-              .windowBits : e.gzip && 0 < e.windowBits && e
-              .windowBits < 16 && (e.windowBits += 16), this.err =
-              0, this.msg = "", this.ended = !1, this.chunks = [],
-              this.strm = new r, this.strm.avail_out = 0;
-            var a = s.deflateInit2(this.strm, e.level, e.method, e
-              .windowBits, e.memLevel, e.strategy);
-            if (a !== d) throw new Error(n[a]);
-            if (e.header && s.deflateSetHeader(this.strm, e
-                .header), e.dictionary) {
-              var i;
-              if (i = "string" == typeof e.dictionary ? l
-                .string2buf(e.dictionary) :
-                "[object ArrayBuffer]" === h.call(e.dictionary) ?
-                new Uint8Array(e.dictionary) : e.dictionary, (a =
-                  s.deflateSetDictionary(this.strm, i)) !== d)
-                throw new Error(n[a]);
-              this._dict_set = !0
-            }
-          }
-
-          function i(t, e) {
-            var a = new c(e);
-            if (a.push(t, !0), a.err) throw a.msg || n[a.err];
-            return a.result
-          }
-          c.prototype.push = function(t, e) {
-              var a, i, n = this.strm,
-                r = this.options.chunkSize;
-              if (this.ended) return !1;
-              i = e === ~~e ? e : !0 === e ? 4 : 0, "string" ==
-                typeof t ? n.input = l.string2buf(t) :
-                "[object ArrayBuffer]" === h.call(t) ? n.input =
-                new Uint8Array(t) : n.input = t, n.next_in = 0, n
-                .avail_in = n.input.length;
-              do {
-                if (0 === n.avail_out && (n.output = new o.Buf8(
-                    r), n.next_out = 0, n.avail_out = r), 1 !== (
-                    a = s.deflate(n, i)) && a !== d) return this
-                  .onEnd(a), !(this.ended = !0);
-                0 !== n.avail_out && (0 !== n.avail_in || 4 !==
-                  i && 2 !== i) || ("string" === this.options
-                  .to ? this.onData(l.buf2binstring(o.shrinkBuf(
-                    n.output, n.next_out))) : this.onData(o
-                    .shrinkBuf(n.output, n.next_out)))
-              } while ((0 < n.avail_in || 0 === n.avail_out) &&
-                1 !== a);
-              return 4 === i ? (a = s.deflateEnd(this.strm), this
-                  .onEnd(a), this.ended = !0, a === d) : 2 !==
-                i || (this.onEnd(d), !(n.avail_out = 0))
-            }, c.prototype.onData = function(t) {
-              this.chunks.push(t)
-            }, c.prototype.onEnd = function(t) {
-              t === d && ("string" === this.options.to ? this
-                  .result = this.chunks.join("") : this.result = o
-                  .flattenChunks(this.chunks)), this.chunks = [],
-                this.err = t, this.msg = this.strm.msg
-            }, a.Deflate = c, a.deflate = i, a.deflateRaw =
-            function(t, e) {
-              return (e = e || {}).raw = !0, i(t, e)
-            }, a.gzip = function(t, e) {
-              return (e = e || {}).gzip = !0, i(t, e)
-            }
-        }, {
-          "./utils/common": 3,
-          "./utils/strings": 4,
-          "./zlib/deflate": 8,
-          "./zlib/messages": 13,
-          "./zlib/zstream": 15
-        }],
-        2: [function(t, e, a) {
-          "use strict";
-          var f = t("./zlib/inflate"),
-            _ = t("./utils/common"),
-            u = t("./utils/strings"),
-            c = t("./zlib/constants"),
-            i = t("./zlib/messages"),
-            n = t("./zlib/zstream"),
-            r = t("./zlib/gzheader"),
-            b = Object.prototype.toString;
-
-          function s(t) {
-            if (!(this instanceof s)) return new s(t);
-            this.options = _.assign({
-              chunkSize: 16384,
-              windowBits: 0,
-              to: ""
-            }, t || {});
-            var e = this.options;
-            e.raw && 0 <= e.windowBits && e.windowBits < 16 && (e
-                .windowBits = -e.windowBits, 0 === e.windowBits &&
-                (e.windowBits = -15)), !(0 <= e.windowBits && e
-                .windowBits < 16) || t && t.windowBits || (e
-                .windowBits += 32), 15 < e.windowBits && e
-              .windowBits < 48 && 0 == (15 & e.windowBits) && (e
-                .windowBits |= 15), this.err = 0, this.msg = "",
-              this.ended = !1, this.chunks = [], this.strm =
-              new n, this.strm.avail_out = 0;
-            var a = f.inflateInit2(this.strm, e.windowBits);
-            if (a !== c.Z_OK) throw new Error(i[a]);
-            if (this.header = new r, f.inflateGetHeader(this.strm,
-                this.header), e.dictionary && ("string" ==
-                typeof e.dictionary ? e.dictionary = u.string2buf(
-                  e.dictionary) : "[object ArrayBuffer]" === b
-                .call(e.dictionary) && (e.dictionary =
-                  new Uint8Array(e.dictionary)), e.raw && (a = f
-                  .inflateSetDictionary(this.strm, e.dictionary)
-                  ) !== c.Z_OK)) throw new Error(i[a])
-          }
-
-          function o(t, e) {
-            var a = new s(e);
-            if (a.push(t, !0), a.err) throw a.msg || i[a.err];
-            return a.result
-          }
-          s.prototype.push = function(t, e) {
-              var a, i, n, r, s, o = this.strm,
-                l = this.options.chunkSize,
-                h = this.options.dictionary,
-                d = !1;
-              if (this.ended) return !1;
-              i = e === ~~e ? e : !0 === e ? c.Z_FINISH : c
-                .Z_NO_FLUSH, "string" == typeof t ? o.input = u
-                .binstring2buf(t) : "[object ArrayBuffer]" === b
-                .call(t) ? o.input = new Uint8Array(t) : o.input =
-                t, o.next_in = 0, o.avail_in = o.input.length;
-              do {
-                if (0 === o.avail_out && (o.output = new _.Buf8(
-                    l), o.next_out = 0, o.avail_out = l), (a = f
-                    .inflate(o, c.Z_NO_FLUSH)) === c
-                  .Z_NEED_DICT && h && (a = f
-                    .inflateSetDictionary(this.strm, h)), a === c
-                  .Z_BUF_ERROR && !0 === d && (a = c.Z_OK, d = !
-                  1), a !== c.Z_STREAM_END && a !== c.Z_OK)
-                return this.onEnd(a), !(this.ended = !0);
-                o.next_out && (0 !== o.avail_out && a !== c
-                    .Z_STREAM_END && (0 !== o.avail_in || i !== c
-                      .Z_FINISH && i !== c.Z_SYNC_FLUSH) || (
-                      "string" === this.options.to ? (n = u
-                        .utf8border(o.output, o.next_out), r = o
-                        .next_out - n, s = u.buf2string(o.output,
-                          n), o.next_out = r, o.avail_out = l - r,
-                        r && _.arraySet(o.output, o.output, n, r,
-                          0), this.onData(s)) : this.onData(_
-                        .shrinkBuf(o.output, o.next_out)))), 0 ===
-                  o.avail_in && 0 === o.avail_out && (d = !0)
-              } while ((0 < o.avail_in || 0 === o.avail_out) &&
-                a !== c.Z_STREAM_END);
-              return a === c.Z_STREAM_END && (i = c.Z_FINISH),
-                i === c.Z_FINISH ? (a = f.inflateEnd(this.strm),
-                  this.onEnd(a), this.ended = !0, a === c.Z_OK) :
-                i !== c.Z_SYNC_FLUSH || (this.onEnd(c.Z_OK), !(o
-                  .avail_out = 0))
-            }, s.prototype.onData = function(t) {
-              this.chunks.push(t)
-            }, s.prototype.onEnd = function(t) {
-              t === c.Z_OK && ("string" === this.options.to ? this
-                  .result = this.chunks.join("") : this.result = _
-                  .flattenChunks(this.chunks)), this.chunks = [],
-                this.err = t, this.msg = this.strm.msg
-            }, a.Inflate = s, a.inflate = o, a.inflateRaw =
-            function(t, e) {
-              return (e = e || {}).raw = !0, o(t, e)
-            }, a.ungzip = o
-        }, {
-          "./utils/common": 3,
-          "./utils/strings": 4,
-          "./zlib/constants": 6,
-          "./zlib/gzheader": 9,
-          "./zlib/inflate": 11,
-          "./zlib/messages": 13,
-          "./zlib/zstream": 15
-        }],
-        3: [function(t, e, a) {
-          "use strict";
-          var i = "undefined" != typeof Uint8Array &&
-            "undefined" != typeof Uint16Array && "undefined" !=
-            typeof Int32Array;
-          a.assign = function(t) {
-            for (var e, a, i = Array.prototype.slice.call(
-                arguments, 1); i.length;) {
-              var n = i.shift();
-              if (n) {
-                if ("object" != typeof n) throw new TypeError(
-                  n + "must be non-object");
-                for (var r in n) e = n, a = r, Object.prototype
-                  .hasOwnProperty.call(e, a) && (t[r] = n[r])
-              }
-            }
-            return t
-          }, a.shrinkBuf = function(t, e) {
-            return t.length === e ? t : t.subarray ? t.subarray(
-              0, e) : (t.length = e, t)
-          };
-          var n = {
-              arraySet: function(t, e, a, i, n) {
-                if (e.subarray && t.subarray) t.set(e.subarray(
-                  a, a + i), n);
-                else
-                  for (var r = 0; r < i; r++) t[n + r] = e[a +
-                    r]
-              },
-              flattenChunks: function(t) {
-                var e, a, i, n, r, s;
-                for (e = i = 0, a = t.length; e < a; e++) i +=
-                  t[e].length;
-                for (s = new Uint8Array(i), e = n = 0, a = t
-                  .length; e < a; e++) r = t[e], s.set(r, n),
-                  n += r.length;
-                return s
-              }
-            },
-            r = {
-              arraySet: function(t, e, a, i, n) {
-                for (var r = 0; r < i; r++) t[n + r] = e[a + r]
-              },
-              flattenChunks: function(t) {
-                return [].concat.apply([], t)
-              }
-            };
-          a.setTyped = function(t) {
-            t ? (a.Buf8 = Uint8Array, a.Buf16 = Uint16Array, a
-              .Buf32 = Int32Array, a.assign(a, n)) : (a.Buf8 =
-              Array, a.Buf16 = Array, a.Buf32 = Array, a
-              .assign(a, r))
-          }, a.setTyped(i)
-        }, {}],
-        4: [function(t, e, a) {
-          "use strict";
-          var l = t("./common"),
-            n = !0,
-            r = !0;
-          try {
-            String.fromCharCode.apply(null, [0])
-          } catch (t) {
-            n = !1
-          }
-          try {
-            String.fromCharCode.apply(null, new Uint8Array(1))
-          } catch (t) {
-            r = !1
-          }
-          for (var h = new l.Buf8(256), i = 0; i < 256; i++) h[
-            i] = 252 <= i ? 6 : 248 <= i ? 5 : 240 <= i ? 4 :
-            224 <= i ? 3 : 192 <= i ? 2 : 1;
-
-          function d(t, e) {
-            if (e < 65534 && (t.subarray && r || !t.subarray &&
-              n)) return String.fromCharCode.apply(null, l
-              .shrinkBuf(t, e));
-            for (var a = "", i = 0; i < e; i++) a += String
-              .fromCharCode(t[i]);
-            return a
-          }
-          h[254] = h[254] = 1, a.string2buf = function(t) {
-            var e, a, i, n, r, s = t.length,
-              o = 0;
-            for (n = 0; n < s; n++) 55296 == (64512 & (a = t
-                .charCodeAt(n))) && n + 1 < s && 56320 == (
-                64512 & (i = t.charCodeAt(n + 1))) && (a =
-                65536 + (a - 55296 << 10) + (i - 56320), n++),
-              o += a < 128 ? 1 : a < 2048 ? 2 : a < 65536 ? 3 :
-              4;
-            for (e = new l.Buf8(o), n = r = 0; r < o; n++)
-              55296 == (64512 & (a = t.charCodeAt(n))) && n +
-              1 < s && 56320 == (64512 & (i = t.charCodeAt(n +
-                1))) && (a = 65536 + (a - 55296 << 10) + (i -
-                56320), n++), a < 128 ? e[r++] = a : (a < 2048 ?
-                e[r++] = 192 | a >>> 6 : (a < 65536 ? e[r++] =
-                  224 | a >>> 12 : (e[r++] = 240 | a >>> 18, e[
-                    r++] = 128 | a >>> 12 & 63), e[r++] = 128 |
-                  a >>> 6 & 63), e[r++] = 128 | 63 & a);
-            return e
-          }, a.buf2binstring = function(t) {
-            return d(t, t.length)
-          }, a.binstring2buf = function(t) {
-            for (var e = new l.Buf8(t.length), a = 0, i = e
-                .length; a < i; a++) e[a] = t.charCodeAt(a);
-            return e
-          }, a.buf2string = function(t, e) {
-            var a, i, n, r, s = e || t.length,
-              o = new Array(2 * s);
-            for (a = i = 0; a < s;)
-              if ((n = t[a++]) < 128) o[i++] = n;
-              else if (4 < (r = h[n])) o[i++] = 65533, a += r -
-              1;
-            else {
-              for (n &= 2 === r ? 31 : 3 === r ? 15 : 7; 1 <
-                r && a < s;) n = n << 6 | 63 & t[a++], r--;
-              1 < r ? o[i++] = 65533 : n < 65536 ? o[i++] = n :
-                (n -= 65536, o[i++] = 55296 | n >> 10 & 1023, o[
-                  i++] = 56320 | 1023 & n)
-            }
-            return d(o, i)
-          }, a.utf8border = function(t, e) {
-            var a;
-            for ((e = e || t.length) > t.length && (e = t
-                .length), a = e - 1; 0 <= a && 128 == (192 & t[
-                a]);) a--;
-            return a < 0 ? e : 0 === a ? e : a + h[t[a]] > e ?
-              a : e
-          }
-        }, {
-          "./common": 3
-        }],
-        5: [function(t, e, a) {
-          "use strict";
-          e.exports = function(t, e, a, i) {
-            for (var n = 65535 & t | 0, r = t >>> 16 & 65535 |
-                0, s = 0; 0 !== a;) {
-              for (a -= s = 2e3 < a ? 2e3 : a; r = r + (n = n +
-                  e[i++] | 0) | 0, --s;);
-              n %= 65521, r %= 65521
-            }
-            return n | r << 16 | 0
-          }
-        }, {}],
-        6: [function(t, e, a) {
-          "use strict";
-          e.exports = {
-            Z_NO_FLUSH: 0,
-            Z_PARTIAL_FLUSH: 1,
-            Z_SYNC_FLUSH: 2,
-            Z_FULL_FLUSH: 3,
-            Z_FINISH: 4,
-            Z_BLOCK: 5,
-            Z_TREES: 6,
-            Z_OK: 0,
-            Z_STREAM_END: 1,
-            Z_NEED_DICT: 2,
-            Z_ERRNO: -1,
-            Z_STREAM_ERROR: -2,
-            Z_DATA_ERROR: -3,
-            Z_BUF_ERROR: -5,
-            Z_NO_COMPRESSION: 0,
-            Z_BEST_SPEED: 1,
-            Z_BEST_COMPRESSION: 9,
-            Z_DEFAULT_COMPRESSION: -1,
-            Z_FILTERED: 1,
-            Z_HUFFMAN_ONLY: 2,
-            Z_RLE: 3,
-            Z_FIXED: 4,
-            Z_DEFAULT_STRATEGY: 0,
-            Z_BINARY: 0,
-            Z_TEXT: 1,
-            Z_UNKNOWN: 2,
-            Z_DEFLATED: 8
-          }
-        }, {}],
-        7: [function(t, e, a) {
-          "use strict";
-          var o = function() {
-            for (var t, e = [], a = 0; a < 256; a++) {
-              t = a;
-              for (var i = 0; i < 8; i++) t = 1 & t ?
-                3988292384 ^ t >>> 1 : t >>> 1;
-              e[a] = t
-            }
-            return e
-          }();
-          e.exports = function(t, e, a, i) {
-            var n = o,
-              r = i + a;
-            t ^= -1;
-            for (var s = i; s < r; s++) t = t >>> 8 ^ n[255 & (
-              t ^ e[s])];
-            return -1 ^ t
-          }
-        }, {}],
-        8: [function(t, e, a) {
-          "use strict";
-          var l, _ = t("../utils/common"),
-            h = t("./trees"),
-            u = t("./adler32"),
-            c = t("./crc32"),
-            i = t("./messages"),
-            d = 0,
-            f = 4,
-            b = 0,
-            g = -2,
-            m = -1,
-            w = 4,
-            n = 2,
-            p = 8,
-            v = 9,
-            r = 286,
-            s = 30,
-            o = 19,
-            k = 2 * r + 1,
-            y = 15,
-            x = 3,
-            z = 258,
-            B = z + x + 1,
-            S = 42,
-            E = 113,
-            A = 1,
-            Z = 2,
-            R = 3,
-            C = 4;
-
-          function N(t, e) {
-            return t.msg = i[e], e
-          }
-
-          function O(t) {
-            return (t << 1) - (4 < t ? 9 : 0)
-          }
-
-          function D(t) {
-            for (var e = t.length; 0 <= --e;) t[e] = 0
-          }
-
-          function I(t) {
-            var e = t.state,
-              a = e.pending;
-            a > t.avail_out && (a = t.avail_out), 0 !== a && (_
-              .arraySet(t.output, e.pending_buf, e.pending_out,
-                a, t.next_out), t.next_out += a, e
-              .pending_out += a, t.total_out += a, t
-              .avail_out -= a, e.pending -= a, 0 === e
-              .pending && (e.pending_out = 0))
-          }
-
-          function U(t, e) {
-            h._tr_flush_block(t, 0 <= t.block_start ? t
-                .block_start : -1, t.strstart - t.block_start, e),
-              t.block_start = t.strstart, I(t.strm)
-          }
-
-          function T(t, e) {
-            t.pending_buf[t.pending++] = e
-          }
-
-          function F(t, e) {
-            t.pending_buf[t.pending++] = e >>> 8 & 255, t
-              .pending_buf[t.pending++] = 255 & e
-          }
-
-          function L(t, e) {
-            var a, i, n = t.max_chain_length,
-              r = t.strstart,
-              s = t.prev_length,
-              o = t.nice_match,
-              l = t.strstart > t.w_size - B ? t.strstart - (t
-                .w_size - B) : 0,
-              h = t.window,
-              d = t.w_mask,
-              f = t.prev,
-              _ = t.strstart + z,
-              u = h[r + s - 1],
-              c = h[r + s];
-            t.prev_length >= t.good_match && (n >>= 2), o > t
-              .lookahead && (o = t.lookahead);
-            do {
-              if (h[(a = e) + s] === c && h[a + s - 1] === u && h[
-                  a] === h[r] && h[++a] === h[r + 1]) {
-                r += 2, a++;
-                do {} while (h[++r] === h[++a] && h[++r] === h[++
-                    a] && h[++r] === h[++a] && h[++r] === h[++
-                  a] && h[++r] === h[++a] && h[++r] === h[++a] &&
-                  h[++r] === h[++a] && h[++r] === h[++a] && r < _
-                  );
-                if (i = z - (_ - r), r = _ - z, s < i) {
-                  if (t.match_start = e, o <= (s = i)) break;
-                  u = h[r + s - 1], c = h[r + s]
-                }
-              }
-            } while ((e = f[e & d]) > l && 0 != --n);
-            return s <= t.lookahead ? s : t.lookahead
-          }
-
-          function H(t) {
-            var e, a, i, n, r, s, o, l, h, d, f = t.w_size;
-            do {
-              if (n = t.window_size - t.lookahead - t.strstart, t
-                .strstart >= f + (f - B)) {
-                for (_.arraySet(t.window, t.window, f, f, 0), t
-                  .match_start -= f, t.strstart -= f, t
-                  .block_start -= f, e = a = t.hash_size; i = t
-                  .head[--e], t.head[e] = f <= i ? i - f : 0, --a;
-                  );
-                for (e = a = f; i = t.prev[--e], t.prev[e] = f <=
-                  i ? i - f : 0, --a;);
-                n += f
-              }
-              if (0 === t.strm.avail_in) break;
-              if (s = t.strm, o = t.window, l = t.strstart + t
-                .lookahead, h = n, d = void 0, d = s.avail_in, h <
-                d && (d = h), a = 0 === d ? 0 : (s.avail_in -= d,
-                  _.arraySet(o, s.input, s.next_in, d, l), 1 === s
-                  .state.wrap ? s.adler = u(s.adler, o, d, l) :
-                  2 === s.state.wrap && (s.adler = c(s.adler, o,
-                    d, l)), s.next_in += d, s.total_in += d, d), t
-                .lookahead += a, t.lookahead + t.insert >= x)
-                for (r = t.strstart - t.insert, t.ins_h = t
-                  .window[r], t.ins_h = (t.ins_h << t.hash_shift ^
-                    t.window[r + 1]) & t.hash_mask; t.insert && (t
-                    .ins_h = (t.ins_h << t.hash_shift ^ t.window[
-                      r + x - 1]) & t.hash_mask, t.prev[r & t
-                      .w_mask] = t.head[t.ins_h], t.head[t
-                    .ins_h] = r, r++, t.insert--, !(t.lookahead +
-                      t.insert < x)););
-            } while (t.lookahead < B && 0 !== t.strm.avail_in)
-          }
-
-          function j(t, e) {
-            for (var a, i;;) {
-              if (t.lookahead < B) {
-                if (H(t), t.lookahead < B && e === d) return A;
-                if (0 === t.lookahead) break
-              }
-              if (a = 0, t.lookahead >= x && (t.ins_h = (t
-                    .ins_h << t.hash_shift ^ t.window[t.strstart +
-                      x - 1]) & t.hash_mask, a = t.prev[t
-                    .strstart & t.w_mask] = t.head[t.ins_h], t
-                  .head[t.ins_h] = t.strstart), 0 !== a && t
-                .strstart - a <= t.w_size - B && (t.match_length =
-                  L(t, a)), t.match_length >= x)
-                if (i = h._tr_tally(t, t.strstart - t.match_start,
-                    t.match_length - x), t.lookahead -= t
-                  .match_length, t.match_length <= t
-                  .max_lazy_match && t.lookahead >= x) {
-                  for (t.match_length--; t.strstart++, t.ins_h = (
-                      t.ins_h << t.hash_shift ^ t.window[t
-                        .strstart + x - 1]) & t.hash_mask, a = t
-                    .prev[t.strstart & t.w_mask] = t.head[t
-                    .ins_h], t.head[t.ins_h] = t.strstart, 0 != --
-                    t.match_length;);
-                  t.strstart++
-                } else t.strstart += t.match_length, t
-                  .match_length = 0, t.ins_h = t.window[t
-                    .strstart], t.ins_h = (t.ins_h << t
-                    .hash_shift ^ t.window[t.strstart + 1]) & t
-                  .hash_mask;
-              else i = h._tr_tally(t, 0, t.window[t.strstart]), t
-                .lookahead--, t.strstart++;
-              if (i && (U(t, !1), 0 === t.strm.avail_out))
-              return A
-            }
-            return t.insert = t.strstart < x - 1 ? t.strstart :
-              x - 1, e === f ? (U(t, !0), 0 === t.strm.avail_out ?
-                R : C) : t.last_lit && (U(t, !1), 0 === t.strm
-                .avail_out) ? A : Z
-          }
-
-          function K(t, e) {
-            for (var a, i, n;;) {
-              if (t.lookahead < B) {
-                if (H(t), t.lookahead < B && e === d) return A;
-                if (0 === t.lookahead) break
-              }
-              if (a = 0, t.lookahead >= x && (t.ins_h = (t
-                    .ins_h << t.hash_shift ^ t.window[t.strstart +
-                      x - 1]) & t.hash_mask, a = t.prev[t
-                    .strstart & t.w_mask] = t.head[t.ins_h], t
-                  .head[t.ins_h] = t.strstart), t.prev_length = t
-                .match_length, t.prev_match = t.match_start, t
-                .match_length = x - 1, 0 !== a && t.prev_length <
-                t.max_lazy_match && t.strstart - a <= t.w_size -
-                B && (t.match_length = L(t, a), t.match_length <=
-                  5 && (1 === t.strategy || t.match_length ===
-                    x && 4096 < t.strstart - t.match_start) && (t
-                    .match_length = x - 1)), t.prev_length >= x &&
-                t.match_length <= t.prev_length) {
-                for (n = t.strstart + t.lookahead - x, i = h
-                  ._tr_tally(t, t.strstart - 1 - t.prev_match, t
-                    .prev_length - x), t.lookahead -= t
-                  .prev_length - 1, t.prev_length -= 2; ++t
-                  .strstart <= n && (t.ins_h = (t.ins_h << t
-                      .hash_shift ^ t.window[t.strstart + x - 1]
-                      ) & t.hash_mask, a = t.prev[t.strstart & t
-                      .w_mask] = t.head[t.ins_h], t.head[t
-                    .ins_h] = t.strstart), 0 != --t.prev_length;);
-                if (t.match_available = 0, t.match_length = x - 1,
-                  t.strstart++, i && (U(t, !1), 0 === t.strm
-                    .avail_out)) return A
-              } else if (t.match_available) {
-                if ((i = h._tr_tally(t, 0, t.window[t.strstart -
-                    1])) && U(t, !1), t.strstart++, t.lookahead--,
-                  0 === t.strm.avail_out) return A
-              } else t.match_available = 1, t.strstart++, t
-                .lookahead--
-            }
-            return t.match_available && (i = h._tr_tally(t, 0, t
-                .window[t.strstart - 1]), t.match_available = 0),
-              t.insert = t.strstart < x - 1 ? t.strstart : x - 1,
-              e === f ? (U(t, !0), 0 === t.strm.avail_out ? R :
-              C) : t.last_lit && (U(t, !1), 0 === t.strm
-                .avail_out) ? A : Z
-          }
-
-          function M(t, e, a, i, n) {
-            this.good_length = t, this.max_lazy = e, this
-              .nice_length = a, this.max_chain = i, this.func = n
-          }
-
-          function P() {
-            this.strm = null, this.status = 0, this.pending_buf =
-              null, this.pending_buf_size = 0, this.pending_out =
-              0, this.pending = 0, this.wrap = 0, this.gzhead =
-              null, this.gzindex = 0, this.method = p, this
-              .last_flush = -1, this.w_size = 0, this.w_bits = 0,
-              this.w_mask = 0, this.window = null, this
-              .window_size = 0, this.prev = null, this.head =
-              null, this.ins_h = 0, this.hash_size = 0, this
-              .hash_bits = 0, this.hash_mask = 0, this
-              .hash_shift = 0, this.block_start = 0, this
-              .match_length = 0, this.prev_match = 0, this
-              .match_available = 0, this.strstart = 0, this
-              .match_start = 0, this.lookahead = 0, this
-              .prev_length = 0, this.max_chain_length = 0, this
-              .max_lazy_match = 0, this.level = 0, this.strategy =
-              0, this.good_match = 0, this.nice_match = 0, this
-              .dyn_ltree = new _.Buf16(2 * k), this.dyn_dtree =
-              new _.Buf16(2 * (2 * s + 1)), this.bl_tree = new _
-              .Buf16(2 * (2 * o + 1)), D(this.dyn_ltree), D(this
-                .dyn_dtree), D(this.bl_tree), this.l_desc = null,
-              this.d_desc = null, this.bl_desc = null, this
-              .bl_count = new _.Buf16(y + 1), this.heap = new _
-              .Buf16(2 * r + 1), D(this.heap), this.heap_len = 0,
-              this.heap_max = 0, this.depth = new _.Buf16(2 * r +
-                1), D(this.depth), this.l_buf = 0, this
-              .lit_bufsize = 0, this.last_lit = 0, this.d_buf = 0,
-              this.opt_len = 0, this.static_len = 0, this
-              .matches = 0, this.insert = 0, this.bi_buf = 0, this
-              .bi_valid = 0
-          }
-
-          function Y(t) {
-            var e;
-            return t && t.state ? (t.total_in = t.total_out = 0, t
-              .data_type = n, (e = t.state).pending = 0, e
-              .pending_out = 0, e.wrap < 0 && (e.wrap = -e
-              .wrap), e.status = e.wrap ? S : E, t.adler = 2 ===
-              e.wrap ? 0 : 1, e.last_flush = d, h._tr_init(e), b
-              ) : N(t, g)
-          }
-
-          function q(t) {
-            var e, a = Y(t);
-            return a === b && ((e = t.state).window_size = 2 * e
-              .w_size, D(e.head), e.max_lazy_match = l[e.level]
-              .max_lazy, e.good_match = l[e.level].good_length,
-              e.nice_match = l[e.level].nice_length, e
-              .max_chain_length = l[e.level].max_chain, e
-              .strstart = 0, e.block_start = 0, e.lookahead = 0,
-              e.insert = 0, e.match_length = e.prev_length = x -
-              1, e.match_available = 0, e.ins_h = 0), a
-          }
-
-          function G(t, e, a, i, n, r) {
-            if (!t) return g;
-            var s = 1;
-            if (e === m && (e = 6), i < 0 ? (s = 0, i = -i) : 15 <
-              i && (s = 2, i -= 16), n < 1 || v < n || a !== p ||
-              i < 8 || 15 < i || e < 0 || 9 < e || r < 0 || w < r)
-              return N(t, g);
-            8 === i && (i = 9);
-            var o = new P;
-            return (t.state = o).strm = t, o.wrap = s, o.gzhead =
-              null, o.w_bits = i, o.w_size = 1 << o.w_bits, o
-              .w_mask = o.w_size - 1, o.hash_bits = n + 7, o
-              .hash_size = 1 << o.hash_bits, o.hash_mask = o
-              .hash_size - 1, o.hash_shift = ~~((o.hash_bits + x -
-                1) / x), o.window = new _.Buf8(2 * o.w_size), o
-              .head = new _.Buf16(o.hash_size), o.prev = new _
-              .Buf16(o.w_size), o.lit_bufsize = 1 << n + 6, o
-              .pending_buf_size = 4 * o.lit_bufsize, o
-              .pending_buf = new _.Buf8(o.pending_buf_size), o
-              .d_buf = 1 * o.lit_bufsize, o.l_buf = 3 * o
-              .lit_bufsize, o.level = e, o.strategy = r, o
-              .method = a, q(t)
-          }
-          l = [new M(0, 0, 0, 0, function(t, e) {
-                var a = 65535;
-                for (a > t.pending_buf_size - 5 && (a = t
-                    .pending_buf_size - 5);;) {
-                  if (t.lookahead <= 1) {
-                    if (H(t), 0 === t.lookahead && e === d)
-                      return A;
-                    if (0 === t.lookahead) break
-                  }
-                  t.strstart += t.lookahead, t.lookahead = 0;
-                  var i = t.block_start + a;
-                  if ((0 === t.strstart || t.strstart >= i) && (
-                      t.lookahead = t.strstart - i, t.strstart =
-                      i, U(t, !1), 0 === t.strm.avail_out))
-                    return A;
-                  if (t.strstart - t.block_start >= t.w_size -
-                    B && (U(t, !1), 0 === t.strm.avail_out))
-                    return A
-                }
-                return t.insert = 0, e === f ? (U(t, !0), 0 ===
-                  t.strm.avail_out ? R : C) : (t.strstart > t
-                  .block_start && (U(t, !1), t.strm
-                  .avail_out), A)
-              }), new M(4, 4, 8, 4, j), new M(4, 5, 16, 8, j),
-              new M(4, 6, 32, 32, j), new M(4, 4, 16, 16, K),
-              new M(8, 16, 32, 32, K), new M(8, 16, 128, 128, K),
-              new M(8, 32, 128, 256, K), new M(32, 128, 258, 1024,
-                K), new M(32, 258, 258, 4096, K)
-            ], a.deflateInit = function(t, e) {
-              return G(t, e, p, 15, 8, 0)
-            }, a.deflateInit2 = G, a.deflateReset = q, a
-            .deflateResetKeep = Y, a.deflateSetHeader = function(
-              t, e) {
-              return t && t.state ? 2 !== t.state.wrap ? g : (t
-                .state.gzhead = e, b) : g
-            }, a.deflate = function(t, e) {
-              var a, i, n, r;
-              if (!t || !t.state || 5 < e || e < 0) return t ? N(
-                t, g) : g;
-              if (i = t.state, !t.output || !t.input && 0 !== t
-                .avail_in || 666 === i.status && e !== f)
-              return N(t, 0 === t.avail_out ? -5 : g);
-              if (i.strm = t, a = i.last_flush, i.last_flush = e,
-                i.status === S)
-                if (2 === i.wrap) t.adler = 0, T(i, 31), T(i,
-                  139), T(i, 8), i.gzhead ? (T(i, (i.gzhead.text ?
-                      1 : 0) + (i.gzhead.hcrc ? 2 : 0) + (i
-                      .gzhead.extra ? 4 : 0) + (i.gzhead.name ?
-                      8 : 0) + (i.gzhead.comment ? 16 : 0)), T(i,
-                      255 & i.gzhead.time), T(i, i.gzhead.time >>
-                      8 & 255), T(i, i.gzhead.time >> 16 & 255),
-                    T(i, i.gzhead.time >> 24 & 255), T(i, 9 === i
-                      .level ? 2 : 2 <= i.strategy || i.level <
-                      2 ? 4 : 0), T(i, 255 & i.gzhead.os), i
-                    .gzhead.extra && i.gzhead.extra.length && (T(
-                      i, 255 & i.gzhead.extra.length), T(i, i
-                      .gzhead.extra.length >> 8 & 255)), i.gzhead
-                    .hcrc && (t.adler = c(t.adler, i.pending_buf,
-                      i.pending, 0)), i.gzindex = 0, i.status = 69
-                    ) : (T(i, 0), T(i, 0), T(i, 0), T(i, 0), T(i,
-                      0), T(i, 9 === i.level ? 2 : 2 <= i
-                      .strategy || i.level < 2 ? 4 : 0), T(i, 3),
-                    i.status = E);
-                else {
-                  var s = p + (i.w_bits - 8 << 4) << 8;
-                  s |= (2 <= i.strategy || i.level < 2 ? 0 : i
-                      .level < 6 ? 1 : 6 === i.level ? 2 : 3) <<
-                    6, 0 !== i.strstart && (s |= 32), s += 31 -
-                    s % 31, i.status = E, F(i, s), 0 !== i
-                    .strstart && (F(i, t.adler >>> 16), F(i,
-                      65535 & t.adler)), t.adler = 1
-                } if (69 === i.status)
-                if (i.gzhead.extra) {
-                  for (n = i.pending; i.gzindex < (65535 & i
-                      .gzhead.extra.length) && (i.pending !== i
-                      .pending_buf_size || (i.gzhead.hcrc && i
-                        .pending > n && (t.adler = c(t.adler, i
-                          .pending_buf, i.pending - n, n)), I(t),
-                        n = i.pending, i.pending !== i
-                        .pending_buf_size));) T(i, 255 & i.gzhead
-                    .extra[i.gzindex]), i.gzindex++;
-                  i.gzhead.hcrc && i.pending > n && (t.adler = c(t
-                      .adler, i.pending_buf, i.pending - n, n)), i
-                    .gzindex === i.gzhead.extra.length && (i
-                      .gzindex = 0, i.status = 73)
-                } else i.status = 73;
-              if (73 === i.status)
-                if (i.gzhead.name) {
-                  n = i.pending;
-                  do {
-                    if (i.pending === i.pending_buf_size && (i
-                        .gzhead.hcrc && i.pending > n && (t
-                          .adler = c(t.adler, i.pending_buf, i
-                            .pending - n, n)), I(t), n = i
-                        .pending, i.pending === i.pending_buf_size
-                        )) {
-                      r = 1;
-                      break
-                    }
-                    T(i, r = i.gzindex < i.gzhead.name.length ?
-                      255 & i.gzhead.name.charCodeAt(i
-                        .gzindex++) : 0)
-                  } while (0 !== r);
-                  i.gzhead.hcrc && i.pending > n && (t.adler = c(t
-                      .adler, i.pending_buf, i.pending - n, n)),
-                    0 === r && (i.gzindex = 0, i.status = 91)
-                } else i.status = 91;
-              if (91 === i.status)
-                if (i.gzhead.comment) {
-                  n = i.pending;
-                  do {
-                    if (i.pending === i.pending_buf_size && (i
-                        .gzhead.hcrc && i.pending > n && (t
-                          .adler = c(t.adler, i.pending_buf, i
-                            .pending - n, n)), I(t), n = i
-                        .pending, i.pending === i.pending_buf_size
-                        )) {
-                      r = 1;
-                      break
-                    }
-                    T(i, r = i.gzindex < i.gzhead.comment.length ?
-                      255 & i.gzhead.comment.charCodeAt(i
-                        .gzindex++) : 0)
-                  } while (0 !== r);
-                  i.gzhead.hcrc && i.pending > n && (t.adler = c(t
-                      .adler, i.pending_buf, i.pending - n, n)),
-                    0 === r && (i.status = 103)
-                } else i.status = 103;
-              if (103 === i.status && (i.gzhead.hcrc ? (i
-                  .pending + 2 > i.pending_buf_size && I(t), i
-                  .pending + 2 <= i.pending_buf_size && (T(i,
-                      255 & t.adler), T(i, t.adler >> 8 & 255),
-                    t.adler = 0, i.status = E)) : i.status = E),
-                0 !== i.pending) {
-                if (I(t), 0 === t.avail_out) return i
-                  .last_flush = -1, b
-              } else if (0 === t.avail_in && O(e) <= O(a) && e !==
-                f) return N(t, -5);
-              if (666 === i.status && 0 !== t.avail_in) return N(
-                t, -5);
-              if (0 !== t.avail_in || 0 !== i.lookahead || e !==
-                d && 666 !== i.status) {
-                var o = 2 === i.strategy ? function(t, e) {
-                  for (var a;;) {
-                    if (0 === t.lookahead && (H(t), 0 === t
-                        .lookahead)) {
-                      if (e === d) return A;
-                      break
-                    }
-                    if (t.match_length = 0, a = h._tr_tally(t,
-                        0, t.window[t.strstart]), t.lookahead--,
-                      t.strstart++, a && (U(t, !1), 0 === t.strm
-                        .avail_out)) return A
-                  }
-                  return t.insert = 0, e === f ? (U(t, !0),
-                      0 === t.strm.avail_out ? R : C) : t
-                    .last_lit && (U(t, !1), 0 === t.strm
-                      .avail_out) ? A : Z
-                }(i, e) : 3 === i.strategy ? function(t, e) {
-                  for (var a, i, n, r, s = t.window;;) {
-                    if (t.lookahead <= z) {
-                      if (H(t), t.lookahead <= z && e === d)
-                        return A;
-                      if (0 === t.lookahead) break
-                    }
-                    if (t.match_length = 0, t.lookahead >= x &&
-                      0 < t.strstart && (i = s[n = t.strstart -
-                        1]) === s[++n] && i === s[++n] && i ===
-                      s[++n]) {
-                      r = t.strstart + z;
-                      do {} while (i === s[++n] && i === s[++
-                        n] && i === s[++n] && i === s[++n] &&
-                        i === s[++n] && i === s[++n] && i === s[
-                          ++n] && i === s[++n] && n < r);
-                      t.match_length = z - (r - n), t
-                        .match_length > t.lookahead && (t
-                          .match_length = t.lookahead)
-                    }
-                    if (t.match_length >= x ? (a = h._tr_tally(
-                          t, 1, t.match_length - x), t
-                        .lookahead -= t.match_length, t
-                        .strstart += t.match_length, t
-                        .match_length = 0) : (a = h._tr_tally(t,
-                          0, t.window[t.strstart]), t
-                        .lookahead--, t.strstart++), a && (U(t,
-                        !1), 0 === t.strm.avail_out)) return A
-                  }
-                  return t.insert = 0, e === f ? (U(t, !0),
-                      0 === t.strm.avail_out ? R : C) : t
-                    .last_lit && (U(t, !1), 0 === t.strm
-                      .avail_out) ? A : Z
-                }(i, e) : l[i.level].func(i, e);
-                if (o !== R && o !== C || (i.status = 666), o ===
-                  A || o === R) return 0 === t.avail_out && (i
-                  .last_flush = -1), b;
-                if (o === Z && (1 === e ? h._tr_align(i) : 5 !==
-                    e && (h._tr_stored_block(i, 0, 0, !1), 3 ===
-                      e && (D(i.head), 0 === i.lookahead && (i
-                        .strstart = 0, i.block_start = 0, i
-                        .insert = 0))), I(t), 0 === t.avail_out))
-                  return i.last_flush = -1, b
-              }
-              return e !== f ? b : i.wrap <= 0 ? 1 : (2 === i
-                .wrap ? (T(i, 255 & t.adler), T(i, t.adler >>
-                    8 & 255), T(i, t.adler >> 16 & 255), T(i, t
-                    .adler >> 24 & 255), T(i, 255 & t.total_in),
-                  T(i, t.total_in >> 8 & 255), T(i, t
-                    .total_in >> 16 & 255), T(i, t.total_in >>
-                    24 & 255)) : (F(i, t.adler >>> 16), F(i,
-                  65535 & t.adler)), I(t), 0 < i.wrap && (i
-                  .wrap = -i.wrap), 0 !== i.pending ? b : 1)
-            }, a.deflateEnd = function(t) {
-              var e;
-              return t && t.state ? (e = t.state.status) !== S &&
-                69 !== e && 73 !== e && 91 !== e && 103 !== e &&
-                e !== E && 666 !== e ? N(t, g) : (t.state = null,
-                  e === E ? N(t, -3) : b) : g
-            }, a.deflateSetDictionary = function(t, e) {
-              var a, i, n, r, s, o, l, h, d = e.length;
-              if (!t || !t.state) return g;
-              if (2 === (r = (a = t.state).wrap) || 1 === r && a
-                .status !== S || a.lookahead) return g;
-              for (1 === r && (t.adler = u(t.adler, e, d, 0)), a
-                .wrap = 0, d >= a.w_size && (0 === r && (D(a
-                    .head), a.strstart = 0, a.block_start = 0, a
-                    .insert = 0), h = new _.Buf8(a.w_size), _
-                  .arraySet(h, e, d - a.w_size, a.w_size, 0), e =
-                  h, d = a.w_size), s = t.avail_in, o = t.next_in,
-                l = t.input, t.avail_in = d, t.next_in = 0, t
-                .input = e, H(a); a.lookahead >= x;) {
-                for (i = a.strstart, n = a.lookahead - (x - 1); a
-                  .ins_h = (a.ins_h << a.hash_shift ^ a.window[i +
-                    x - 1]) & a.hash_mask, a.prev[i & a.w_mask] =
-                  a.head[a.ins_h], a.head[a.ins_h] = i, i++, --n;)
-                ;
-                a.strstart = i, a.lookahead = x - 1, H(a)
-              }
-              return a.strstart += a.lookahead, a.block_start = a
-                .strstart, a.insert = a.lookahead, a.lookahead =
-                0, a.match_length = a.prev_length = x - 1, a
-                .match_available = 0, t.next_in = o, t.input = l,
-                t.avail_in = s, a.wrap = r, b
-            }, a.deflateInfo =
-            "pako deflate (from Nodeca project)"
-        }, {
-          "../utils/common": 3,
-          "./adler32": 5,
-          "./crc32": 7,
-          "./messages": 13,
-          "./trees": 14
-        }],
-        9: [function(t, e, a) {
-          "use strict";
-          e.exports = function() {
-            this.text = 0, this.time = 0, this.xflags = 0, this
-              .os = 0, this.extra = null, this.extra_len = 0,
-              this.name = "", this.comment = "", this.hcrc = 0,
-              this.done = !1
-          }
-        }, {}],
-        10: [function(t, e, a) {
-          "use strict";
-          e.exports = function(t, e) {
-            var a, i, n, r, s, o, l, h, d, f, _, u, c, b, g, m,
-              w, p, v, k, y, x, z, B, S;
-            a = t.state, i = t.next_in, B = t.input, n = i + (t
-                .avail_in - 5), r = t.next_out, S = t.output,
-              s = r - (e - t.avail_out), o = r + (t.avail_out -
-                257), l = a.dmax, h = a.wsize, d = a.whave, f =
-              a.wnext, _ = a.window, u = a.hold, c = a.bits, b =
-              a.lencode, g = a.distcode, m = (1 << a.lenbits) -
-              1, w = (1 << a.distbits) - 1;
-            t: do {
-              c < 15 && (u += B[i++] << c, c += 8, u += B[
-                i++] << c, c += 8), p = b[u & m];
-              e: for (;;) {
-                if (u >>>= v = p >>> 24, c -= v, 0 === (v =
-                    p >>> 16 & 255)) S[r++] = 65535 & p;
-                else {
-                  if (!(16 & v)) {
-                    if (0 == (64 & v)) {
-                      p = b[(65535 & p) + (u & (1 << v) -
-                        1)];
-                      continue e
-                    }
-                    if (32 & v) {
-                      a.mode = 12;
-                      break t
-                    }
-                    t.msg = "invalid literal/length code", a
-                      .mode = 30;
-                    break t
-                  }
-                  k = 65535 & p, (v &= 15) && (c < v && (
-                        u += B[i++] << c, c += 8), k += u &
-                      (1 << v) - 1, u >>>= v, c -= v), c <
-                    15 && (u += B[i++] << c, c += 8, u += B[
-                      i++] << c, c += 8), p = g[u & w];
-                  a: for (;;) {
-                    if (u >>>= v = p >>> 24, c -= v, !(
-                        16 & (v = p >>> 16 & 255))) {
-                      if (0 == (64 & v)) {
-                        p = g[(65535 & p) + (u & (1 <<
-                          v) - 1)];
-                        continue a
-                      }
-                      t.msg = "invalid distance code", a
-                        .mode = 30;
-                      break t
-                    }
-                    if (y = 65535 & p, c < (v &= 15) && (
-                        u += B[i++] << c, (c += 8) < v &&
-                        (u += B[i++] << c, c += 8)), l < (
-                        y += u & (1 << v) - 1)) {
-                      t.msg =
-                        "invalid distance too far back", a
-                        .mode = 30;
-                      break t
-                    }
-                    if (u >>>= v, c -= v, (v = r - s) <
-                      y) {
-                      if (d < (v = y - v) && a.sane) {
-                        t.msg =
-                          "invalid distance too far back",
-                          a.mode = 30;
-                        break t
-                      }
-                      if (z = _, (x = 0) === f) {
-                        if (x += h - v, v < k) {
-                          for (k -= v; S[r++] = _[x++], --
-                            v;);
-                          x = r - y, z = S
-                        }
-                      } else if (f < v) {
-                        if (x += h + f - v, (v -= f) <
-                          k) {
-                          for (k -= v; S[r++] = _[x++], --
-                            v;);
-                          if (x = 0, f < k) {
-                            for (k -= v = f; S[r++] = _[
-                                x++], --v;);
-                            x = r - y, z = S
-                          }
-                        }
-                      } else if (x += f - v, v < k) {
-                        for (k -= v; S[r++] = _[x++], --
-                          v;);
-                        x = r - y, z = S
-                      }
-                      for (; 2 < k;) S[r++] = z[x++], S[
-                          r++] = z[x++], S[r++] = z[x++],
-                        k -= 3;
-                      k && (S[r++] = z[x++], 1 < k && (S[
-                        r++] = z[x++]))
-                    } else {
-                      for (x = r - y; S[r++] = S[x++], S[
-                          r++] = S[x++], S[r++] = S[x++],
-                        2 < (k -= 3););
-                      k && (S[r++] = S[x++], 1 < k && (S[
-                        r++] = S[x++]))
-                    }
-                    break
-                  }
-                }
-                break
-              }
-            } while (i < n && r < o);
-            i -= k = c >> 3, u &= (1 << (c -= k << 3)) - 1, t
-              .next_in = i, t.next_out = r, t.avail_in = i < n ?
-              n - i + 5 : 5 - (i - n), t.avail_out = r < o ? o -
-              r + 257 : 257 - (r - o), a.hold = u, a.bits = c
-          }
-        }, {}],
-        11: [function(t, e, a) {
-          "use strict";
-          var Z = t("../utils/common"),
-            R = t("./adler32"),
-            C = t("./crc32"),
-            N = t("./inffast"),
-            O = t("./inftrees"),
-            D = 1,
-            I = 2,
-            U = 0,
-            T = -2,
-            F = 1,
-            i = 852,
-            n = 592;
-
-          function L(t) {
-            return (t >>> 24 & 255) + (t >>> 8 & 65280) + ((
-              65280 & t) << 8) + ((255 & t) << 24)
-          }
-
-          function r() {
-            this.mode = 0, this.last = !1, this.wrap = 0, this
-              .havedict = !1, this.flags = 0, this.dmax = 0, this
-              .check = 0, this.total = 0, this.head = null, this
-              .wbits = 0, this.wsize = 0, this.whave = 0, this
-              .wnext = 0, this.window = null, this.hold = 0, this
-              .bits = 0, this.length = 0, this.offset = 0, this
-              .extra = 0, this.lencode = null, this.distcode =
-              null, this.lenbits = 0, this.distbits = 0, this
-              .ncode = 0, this.nlen = 0, this.ndist = 0, this
-              .have = 0, this.next = null, this.lens = new Z
-              .Buf16(320), this.work = new Z.Buf16(288), this
-              .lendyn = null, this.distdyn = null, this.sane = 0,
-              this.back = 0, this.was = 0
-          }
-
-          function s(t) {
-            var e;
-            return t && t.state ? (e = t.state, t.total_in = t
-              .total_out = e.total = 0, t.msg = "", e.wrap && (t
-                .adler = 1 & e.wrap), e.mode = F, e.last = 0, e
-              .havedict = 0, e.dmax = 32768, e.head = null, e
-              .hold = 0, e.bits = 0, e.lencode = e.lendyn =
-              new Z.Buf32(i), e.distcode = e.distdyn = new Z
-              .Buf32(n), e.sane = 1, e.back = -1, U) : T
-          }
-
-          function o(t) {
-            var e;
-            return t && t.state ? ((e = t.state).wsize = 0, e
-              .whave = 0, e.wnext = 0, s(t)) : T
-          }
-
-          function l(t, e) {
-            var a, i;
-            return t && t.state ? (i = t.state, e < 0 ? (a = 0,
-              e = -e) : (a = 1 + (e >> 4), e < 48 && (e &=
-              15)), e && (e < 8 || 15 < e) ? T : (null !== i
-              .window && i.wbits !== e && (i.window = null), i
-              .wrap = a, i.wbits = e, o(t))) : T
-          }
-
-          function h(t, e) {
-            var a, i;
-            return t ? (i = new r, (t.state = i).window = null, (
-              a = l(t, e)) !== U && (t.state = null), a) : T
-          }
-          var d, f, _ = !0;
-
-          function H(t) {
-            if (_) {
-              var e;
-              for (d = new Z.Buf32(512), f = new Z.Buf32(32), e =
-                0; e < 144;) t.lens[e++] = 8;
-              for (; e < 256;) t.lens[e++] = 9;
-              for (; e < 280;) t.lens[e++] = 7;
-              for (; e < 288;) t.lens[e++] = 8;
-              for (O(D, t.lens, 0, 288, d, 0, t.work, {
-                  bits: 9
-                }), e = 0; e < 32;) t.lens[e++] = 5;
-              O(I, t.lens, 0, 32, f, 0, t.work, {
-                bits: 5
-              }), _ = !1
-            }
-            t.lencode = d, t.lenbits = 9, t.distcode = f, t
-              .distbits = 5
-          }
-
-          function j(t, e, a, i) {
-            var n, r = t.state;
-            return null === r.window && (r.wsize = 1 << r.wbits, r
-              .wnext = 0, r.whave = 0, r.window = new Z.Buf8(r
-                .wsize)), i >= r.wsize ? (Z.arraySet(r.window,
-                e, a - r.wsize, r.wsize, 0), r.wnext = 0, r
-              .whave = r.wsize) : (i < (n = r.wsize - r
-              .wnext) && (n = i), Z.arraySet(r.window, e, a - i,
-                n, r.wnext), (i -= n) ? (Z.arraySet(r.window, e,
-                a - i, i, 0), r.wnext = i, r.whave = r.wsize) :
-              (r.wnext += n, r.wnext === r.wsize && (r.wnext =
-                0), r.whave < r.wsize && (r.whave += n))), 0
-          }
-          a.inflateReset = o, a.inflateReset2 = l, a
-            .inflateResetKeep = s, a.inflateInit = function(t) {
-              return h(t, 15)
-            }, a.inflateInit2 = h, a.inflate = function(t, e) {
-              var a, i, n, r, s, o, l, h, d, f, _, u, c, b, g, m,
-                w, p, v, k, y, x, z, B, S = 0,
-                E = new Z.Buf8(4),
-                A = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12,
-                  3, 13, 2, 14, 1, 15
-                ];
-              if (!t || !t.state || !t.output || !t.input && 0 !==
-                t.avail_in) return T;
-              12 === (a = t.state).mode && (a.mode = 13), s = t
-                .next_out, n = t.output, l = t.avail_out, r = t
-                .next_in, i = t.input, o = t.avail_in, h = a.hold,
-                d = a.bits, f = o, _ = l, x = U;
-              t: for (;;) switch (a.mode) {
-                case F:
-                  if (0 === a.wrap) {
-                    a.mode = 13;
-                    break
-                  }
-                  for (; d < 16;) {
-                    if (0 === o) break t;
-                    o--, h += i[r++] << d, d += 8
-                  }
-                  if (2 & a.wrap && 35615 === h) {
-                    E[a.check = 0] = 255 & h, E[1] = h >>> 8 &
-                      255, a.check = C(a.check, E, 2, 0), d =
-                      h = 0, a.mode = 2;
-                    break
-                  }
-                  if (a.flags = 0, a.head && (a.head.done = !
-                      1), !(1 & a.wrap) || (((255 & h) << 8) +
-                      (h >> 8)) % 31) {
-                    t.msg = "incorrect header check", a.mode =
-                      30;
-                    break
-                  }
-                  if (8 != (15 & h)) {
-                    t.msg = "unknown compression method", a
-                      .mode = 30;
-                    break
-                  }
-                  if (d -= 4, y = 8 + (15 & (h >>>= 4)), 0 ===
-                    a.wbits) a.wbits = y;
-                  else if (y > a.wbits) {
-                    t.msg = "invalid window size", a.mode =
-                    30;
-                    break
-                  }
-                  a.dmax = 1 << y, t.adler = a.check = 1, a
-                    .mode = 512 & h ? 10 : 12, d = h = 0;
-                  break;
-                case 2:
-                  for (; d < 16;) {
-                    if (0 === o) break t;
-                    o--, h += i[r++] << d, d += 8
-                  }
-                  if (a.flags = h, 8 != (255 & a.flags)) {
-                    t.msg = "unknown compression method", a
-                      .mode = 30;
-                    break
-                  }
-                  if (57344 & a.flags) {
-                    t.msg = "unknown header flags set", a
-                      .mode = 30;
-                    break
-                  }
-                  a.head && (a.head.text = h >> 8 & 1), 512 &
-                    a.flags && (E[0] = 255 & h, E[1] = h >>>
-                      8 & 255, a.check = C(a.check, E, 2, 0)),
-                    d = h = 0, a.mode = 3;
-                case 3:
-                  for (; d < 32;) {
-                    if (0 === o) break t;
-                    o--, h += i[r++] << d, d += 8
-                  }
-                  a.head && (a.head.time = h), 512 & a
-                    .flags && (E[0] = 255 & h, E[1] = h >>>
-                      8 & 255, E[2] = h >>> 16 & 255, E[3] =
-                      h >>> 24 & 255, a.check = C(a.check, E,
-                        4, 0)), d = h = 0, a.mode = 4;
-                case 4:
-                  for (; d < 16;) {
-                    if (0 === o) break t;
-                    o--, h += i[r++] << d, d += 8
-                  }
-                  a.head && (a.head.xflags = 255 & h, a.head
-                      .os = h >> 8), 512 & a.flags && (E[0] =
-                      255 & h, E[1] = h >>> 8 & 255, a.check =
-                      C(a.check, E, 2, 0)), d = h = 0, a
-                    .mode = 5;
-                case 5:
-                  if (1024 & a.flags) {
-                    for (; d < 16;) {
-                      if (0 === o) break t;
-                      o--, h += i[r++] << d, d += 8
-                    }
-                    a.length = h, a.head && (a.head
-                        .extra_len = h), 512 & a.flags && (E[
-                          0] = 255 & h, E[1] = h >>> 8 & 255,
-                        a.check = C(a.check, E, 2, 0)), d =
-                      h = 0
-                  } else a.head && (a.head.extra = null);
-                  a.mode = 6;
-                case 6:
-                  if (1024 & a.flags && (o < (u = a.length) &&
-                      (u = o), u && (a.head && (y = a.head
-                          .extra_len - a.length, a.head
-                          .extra || (a.head.extra = new Array(
-                            a.head.extra_len)), Z.arraySet(a
-                            .head.extra, i, r, u, y)), 512 & a
-                        .flags && (a.check = C(a.check, i, u,
-                          r)), o -= u, r += u, a.length -= u),
-                      a.length)) break t;
-                  a.length = 0, a.mode = 7;
-                case 7:
-                  if (2048 & a.flags) {
-                    if (0 === o) break t;
-                    for (u = 0; y = i[r + u++], a.head && y &&
-                      a.length < 65536 && (a.head.name +=
-                        String.fromCharCode(y)), y && u < o;);
-                    if (512 & a.flags && (a.check = C(a.check,
-                        i, u, r)), o -= u, r += u, y) break t
-                  } else a.head && (a.head.name = null);
-                  a.length = 0, a.mode = 8;
-                case 8:
-                  if (4096 & a.flags) {
-                    if (0 === o) break t;
-                    for (u = 0; y = i[r + u++], a.head && y &&
-                      a.length < 65536 && (a.head.comment +=
-                        String.fromCharCode(y)), y && u < o;);
-                    if (512 & a.flags && (a.check = C(a.check,
-                        i, u, r)), o -= u, r += u, y) break t
-                  } else a.head && (a.head.comment = null);
-                  a.mode = 9;
-                case 9:
-                  if (512 & a.flags) {
-                    for (; d < 16;) {
-                      if (0 === o) break t;
-                      o--, h += i[r++] << d, d += 8
-                    }
-                    if (h !== (65535 & a.check)) {
-                      t.msg = "header crc mismatch", a.mode =
-                        30;
-                      break
-                    }
-                    d = h = 0
-                  }
-                  a.head && (a.head.hcrc = a.flags >> 9 & 1, a
-                      .head.done = !0), t.adler = a.check = 0,
-                    a.mode = 12;
-                  break;
-                case 10:
-                  for (; d < 32;) {
-                    if (0 === o) break t;
-                    o--, h += i[r++] << d, d += 8
-                  }
-                  t.adler = a.check = L(h), d = h = 0, a
-                    .mode = 11;
-                case 11:
-                  if (0 === a.havedict) return t.next_out = s,
-                    t.avail_out = l, t.next_in = r, t
-                    .avail_in = o, a.hold = h, a.bits = d, 2;
-                  t.adler = a.check = 1, a.mode = 12;
-                case 12:
-                  if (5 === e || 6 === e) break t;
-                case 13:
-                  if (a.last) {
-                    h >>>= 7 & d, d -= 7 & d, a.mode = 27;
-                    break
-                  }
-                  for (; d < 3;) {
-                    if (0 === o) break t;
-                    o--, h += i[r++] << d, d += 8
-                  }
-                  switch (a.last = 1 & h, d -= 1, 3 & (h >>>=
-                      1)) {
-                    case 0:
-                      a.mode = 14;
-                      break;
-                    case 1:
-                      if (H(a), a.mode = 20, 6 !== e) break;
-                      h >>>= 2, d -= 2;
-                      break t;
-                    case 2:
-                      a.mode = 17;
-                      break;
-                    case 3:
-                      t.msg = "invalid block type", a.mode =
-                        30
-                  }
-                  h >>>= 2, d -= 2;
-                  break;
-                case 14:
-                  for (h >>>= 7 & d, d -= 7 & d; d < 32;) {
-                    if (0 === o) break t;
-                    o--, h += i[r++] << d, d += 8
-                  }
-                  if ((65535 & h) != (h >>> 16 ^ 65535)) {
-                    t.msg = "invalid stored block lengths", a
-                      .mode = 30;
-                    break
-                  }
-                  if (a.length = 65535 & h, d = h = 0, a
-                    .mode = 15, 6 === e) break t;
-                case 15:
-                  a.mode = 16;
-                case 16:
-                  if (u = a.length) {
-                    if (o < u && (u = o), l < u && (u = l),
-                      0 === u) break t;
-                    Z.arraySet(n, i, r, u, s), o -= u, r += u,
-                      l -= u, s += u, a.length -= u;
-                    break
-                  }
-                  a.mode = 12;
-                  break;
-                case 17:
-                  for (; d < 14;) {
-                    if (0 === o) break t;
-                    o--, h += i[r++] << d, d += 8
-                  }
-                  if (a.nlen = 257 + (31 & h), h >>>= 5, d -=
-                    5, a.ndist = 1 + (31 & h), h >>>= 5, d -=
-                    5, a.ncode = 4 + (15 & h), h >>>= 4, d -=
-                    4, 286 < a.nlen || 30 < a.ndist) {
-                    t.msg =
-                      "too many length or distance symbols", a
-                      .mode = 30;
-                    break
-                  }
-                  a.have = 0, a.mode = 18;
-                case 18:
-                  for (; a.have < a.ncode;) {
-                    for (; d < 3;) {
-                      if (0 === o) break t;
-                      o--, h += i[r++] << d, d += 8
-                    }
-                    a.lens[A[a.have++]] = 7 & h, h >>>= 3,
-                      d -= 3
-                  }
-                  for (; a.have < 19;) a.lens[A[a.have++]] =
-                  0;
-                  if (a.lencode = a.lendyn, a.lenbits = 7,
-                    z = {
-                      bits: a.lenbits
-                    }, x = O(0, a.lens, 0, 19, a.lencode, 0, a
-                      .work, z), a.lenbits = z.bits, x) {
-                    t.msg = "invalid code lengths set", a
-                      .mode = 30;
-                    break
-                  }
-                  a.have = 0, a.mode = 19;
-                case 19:
-                  for (; a.have < a.nlen + a.ndist;) {
-                    for (; m = (S = a.lencode[h & (1 << a
-                        .lenbits) - 1]) >>> 16 & 255, w =
-                      65535 & S, !((g = S >>> 24) <= d);) {
-                      if (0 === o) break t;
-                      o--, h += i[r++] << d, d += 8
-                    }
-                    if (w < 16) h >>>= g, d -= g, a.lens[a
-                      .have++] = w;
-                    else {
-                      if (16 === w) {
-                        for (B = g + 2; d < B;) {
-                          if (0 === o) break t;
-                          o--, h += i[r++] << d, d += 8
-                        }
-                        if (h >>>= g, d -= g, 0 === a.have) {
-                          t.msg = "invalid bit length repeat",
-                            a.mode = 30;
-                          break
-                        }
-                        y = a.lens[a.have - 1], u = 3 + (3 &
-                          h), h >>>= 2, d -= 2
-                      } else if (17 === w) {
-                        for (B = g + 3; d < B;) {
-                          if (0 === o) break t;
-                          o--, h += i[r++] << d, d += 8
-                        }
-                        d -= g, y = 0, u = 3 + (7 & (h >>>=
-                          g)), h >>>= 3, d -= 3
-                      } else {
-                        for (B = g + 7; d < B;) {
-                          if (0 === o) break t;
-                          o--, h += i[r++] << d, d += 8
-                        }
-                        d -= g, y = 0, u = 11 + (127 & (h >>>=
-                          g)), h >>>= 7, d -= 7
-                      }
-                      if (a.have + u > a.nlen + a.ndist) {
-                        t.msg = "invalid bit length repeat", a
-                          .mode = 30;
-                        break
-                      }
-                      for (; u--;) a.lens[a.have++] = y
-                    }
-                  }
-                  if (30 === a.mode) break;
-                  if (0 === a.lens[256]) {
-                    t.msg =
-                      "invalid code -- missing end-of-block",
-                      a.mode = 30;
-                    break
-                  }
-                  if (a.lenbits = 9, z = {
-                      bits: a.lenbits
-                    }, x = O(D, a.lens, 0, a.nlen, a.lencode,
-                      0, a.work, z), a.lenbits = z.bits, x) {
-                    t.msg = "invalid literal/lengths set", a
-                      .mode = 30;
-                    break
-                  }
-                  if (a.distbits = 6, a.distcode = a.distdyn,
-                    z = {
-                      bits: a.distbits
-                    }, x = O(I, a.lens, a.nlen, a.ndist, a
-                      .distcode, 0, a.work, z), a.distbits = z
-                    .bits, x) {
-                    t.msg = "invalid distances set", a.mode =
-                      30;
-                    break
-                  }
-                  if (a.mode = 20, 6 === e) break t;
-                case 20:
-                  a.mode = 21;
-                case 21:
-                  if (6 <= o && 258 <= l) {
-                    t.next_out = s, t.avail_out = l, t
-                      .next_in = r, t.avail_in = o, a.hold =
-                      h, a.bits = d, N(t, _), s = t.next_out,
-                      n = t.output, l = t.avail_out, r = t
-                      .next_in, i = t.input, o = t.avail_in,
-                      h = a.hold, d = a.bits, 12 === a.mode &&
-                      (a.back = -1);
-                    break
-                  }
-                  for (a.back = 0; m = (S = a.lencode[h & (
-                      1 << a.lenbits) - 1]) >>> 16 & 255, w =
-                    65535 & S, !((g = S >>> 24) <= d);) {
-                    if (0 === o) break t;
-                    o--, h += i[r++] << d, d += 8
-                  }
-                  if (m && 0 == (240 & m)) {
-                    for (p = g, v = m, k = w; m = (S = a
-                        .lencode[k + ((h & (1 << p + v) -
-                          1) >> p)]) >>> 16 & 255, w = 65535 &
-                      S, !(p + (g = S >>> 24) <= d);) {
-                      if (0 === o) break t;
-                      o--, h += i[r++] << d, d += 8
-                    }
-                    h >>>= p, d -= p, a.back += p
-                  }
-                  if (h >>>= g, d -= g, a.back += g, a
-                    .length = w, 0 === m) {
-                    a.mode = 26;
-                    break
-                  }
-                  if (32 & m) {
-                    a.back = -1, a.mode = 12;
-                    break
-                  }
-                  if (64 & m) {
-                    t.msg = "invalid literal/length code", a
-                      .mode = 30;
-                    break
-                  }
-                  a.extra = 15 & m, a.mode = 22;
-                case 22:
-                  if (a.extra) {
-                    for (B = a.extra; d < B;) {
-                      if (0 === o) break t;
-                      o--, h += i[r++] << d, d += 8
-                    }
-                    a.length += h & (1 << a.extra) - 1, h >>>=
-                      a.extra, d -= a.extra, a.back += a.extra
-                  }
-                  a.was = a.length, a.mode = 23;
-                case 23:
-                  for (; m = (S = a.distcode[h & (1 << a
-                      .distbits) - 1]) >>> 16 & 255, w =
-                    65535 & S, !((g = S >>> 24) <= d);) {
-                    if (0 === o) break t;
-                    o--, h += i[r++] << d, d += 8
-                  }
-                  if (0 == (240 & m)) {
-                    for (p = g, v = m, k = w; m = (S = a
-                        .distcode[k + ((h & (1 << p + v) -
-                          1) >> p)]) >>> 16 & 255, w = 65535 &
-                      S, !(p + (g = S >>> 24) <= d);) {
-                      if (0 === o) break t;
-                      o--, h += i[r++] << d, d += 8
-                    }
-                    h >>>= p, d -= p, a.back += p
-                  }
-                  if (h >>>= g, d -= g, a.back += g, 64 & m) {
-                    t.msg = "invalid distance code", a.mode =
-                      30;
-                    break
-                  }
-                  a.offset = w, a.extra = 15 & m, a.mode = 24;
-                case 24:
-                  if (a.extra) {
-                    for (B = a.extra; d < B;) {
-                      if (0 === o) break t;
-                      o--, h += i[r++] << d, d += 8
-                    }
-                    a.offset += h & (1 << a.extra) - 1, h >>>=
-                      a.extra, d -= a.extra, a.back += a.extra
-                  }
-                  if (a.offset > a.dmax) {
-                    t.msg = "invalid distance too far back", a
-                      .mode = 30;
-                    break
-                  }
-                  a.mode = 25;
-                case 25:
-                  if (0 === l) break t;
-                  if (u = _ - l, a.offset > u) {
-                    if ((u = a.offset - u) > a.whave && a
-                      .sane) {
-                      t.msg = "invalid distance too far back",
-                        a.mode = 30;
-                      break
-                    }
-                    u > a.wnext ? (u -= a.wnext, c = a.wsize -
-                        u) : c = a.wnext - u, u > a.length &&
-                      (u = a.length), b = a.window
-                  } else b = n, c = s - a.offset, u = a
-                  .length;
-                  for (l < u && (u = l), l -= u, a.length -=
-                    u; n[s++] = b[c++], --u;);
-                  0 === a.length && (a.mode = 21);
-                  break;
-                case 26:
-                  if (0 === l) break t;
-                  n[s++] = a.length, l--, a.mode = 21;
-                  break;
-                case 27:
-                  if (a.wrap) {
-                    for (; d < 32;) {
-                      if (0 === o) break t;
-                      o--, h |= i[r++] << d, d += 8
-                    }
-                    if (_ -= l, t.total_out += _, a.total +=
-                      _, _ && (t.adler = a.check = a.flags ?
-                        C(a.check, n, _, s - _) : R(a.check,
-                          n, _, s - _)), _ = l, (a.flags ? h :
-                        L(h)) !== a.check) {
-                      t.msg = "incorrect data check", a.mode =
-                        30;
-                      break
-                    }
-                    d = h = 0
-                  }
-                  a.mode = 28;
-                case 28:
-                  if (a.wrap && a.flags) {
-                    for (; d < 32;) {
-                      if (0 === o) break t;
-                      o--, h += i[r++] << d, d += 8
-                    }
-                    if (h !== (4294967295 & a.total)) {
-                      t.msg = "incorrect length check", a
-                        .mode = 30;
-                      break
-                    }
-                    d = h = 0
-                  }
-                  a.mode = 29;
-                case 29:
-                  x = 1;
-                  break t;
-                case 30:
-                  x = -3;
-                  break t;
-                case 31:
-                  return -4;
-                case 32:
-                default:
-                  return T
-              }
-              return t.next_out = s, t.avail_out = l, t.next_in =
-                r, t.avail_in = o, a.hold = h, a.bits = d, (a
-                  .wsize || _ !== t.avail_out && a.mode < 30 && (a
-                    .mode < 27 || 4 !== e)) && j(t, t.output, t
-                  .next_out, _ - t.avail_out) ? (a.mode = 31, -
-                4) : (f -= t.avail_in, _ -= t.avail_out, t
-                  .total_in += f, t.total_out += _, a.total += _,
-                  a.wrap && _ && (t.adler = a.check = a.flags ? C(
-                    a.check, n, _, t.next_out - _) : R(a.check,
-                    n, _, t.next_out - _)), t.data_type = a.bits +
-                  (a.last ? 64 : 0) + (12 === a.mode ? 128 : 0) +
-                  (20 === a.mode || 15 === a.mode ? 256 : 0), (
-                    0 === f && 0 === _ || 4 === e) && x === U && (
-                    x = -5), x)
-            }, a.inflateEnd = function(t) {
-              if (!t || !t.state) return T;
-              var e = t.state;
-              return e.window && (e.window = null), t.state =
-                null, U
-            }, a.inflateGetHeader = function(t, e) {
-              var a;
-              return t && t.state ? 0 == (2 & (a = t.state)
-                .wrap) ? T : ((a.head = e).done = !1, U) : T
-            }, a.inflateSetDictionary = function(t, e) {
-              var a, i = e.length;
-              return t && t.state ? 0 !== (a = t.state).wrap &&
-                11 !== a.mode ? T : 11 === a.mode && R(1, e, i,
-                0) !== a.check ? -3 : j(t, e, i, i) ? (a.mode =
-                  31, -4) : (a.havedict = 1, U) : T
-            }, a.inflateInfo =
-            "pako inflate (from Nodeca project)"
-        }, {
-          "../utils/common": 3,
-          "./adler32": 5,
-          "./crc32": 7,
-          "./inffast": 10,
-          "./inftrees": 12
-        }],
-        12: [function(t, e, a) {
-          "use strict";
-          var D = t("../utils/common"),
-            I = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23,
-              27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163,
-              195, 227, 258, 0, 0
-            ],
-            U = [16, 16, 16, 16, 16, 16, 16, 16, 17, 17, 17, 17,
-              18, 18, 18, 18, 19, 19, 19, 19, 20, 20, 20, 20, 21,
-              21, 21, 21, 16, 72, 78
-            ],
-            T = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97,
-              129, 193, 257, 385, 513, 769, 1025, 1537, 2049,
-              3073, 4097, 6145, 8193, 12289, 16385, 24577, 0, 0
-            ],
-            F = [16, 16, 16, 16, 17, 17, 18, 18, 19, 19, 20, 20,
-              21, 21, 22, 22, 23, 23, 24, 24, 25, 25, 26, 26, 27,
-              27, 28, 28, 29, 29, 64, 64
-            ];
-          e.exports = function(t, e, a, i, n, r, s, o) {
-            var l, h, d, f, _, u, c, b, g, m = o.bits,
-              w = 0,
-              p = 0,
-              v = 0,
-              k = 0,
-              y = 0,
-              x = 0,
-              z = 0,
-              B = 0,
-              S = 0,
-              E = 0,
-              A = null,
-              Z = 0,
-              R = new D.Buf16(16),
-              C = new D.Buf16(16),
-              N = null,
-              O = 0;
-            for (w = 0; w <= 15; w++) R[w] = 0;
-            for (p = 0; p < i; p++) R[e[a + p]]++;
-            for (y = m, k = 15; 1 <= k && 0 === R[k]; k--);
-            if (k < y && (y = k), 0 === k) return n[r++] =
-              20971520, n[r++] = 20971520, o.bits = 1, 0;
-            for (v = 1; v < k && 0 === R[v]; v++);
-            for (y < v && (y = v), w = B = 1; w <= 15; w++)
-              if (B <<= 1, (B -= R[w]) < 0) return -1;
-            if (0 < B && (0 === t || 1 !== k)) return -1;
-            for (C[1] = 0, w = 1; w < 15; w++) C[w + 1] = C[w] +
-              R[w];
-            for (p = 0; p < i; p++) 0 !== e[a + p] && (s[C[e[a +
-              p]]++] = p);
-            if (0 === t ? (A = N = s, u = 19) : 1 === t ? (A =
-                I, Z -= 257, N = U, O -= 257, u = 256) : (A = T,
-                N = F, u = -1), w = v, _ = r, z = p = E = 0,
-              d = -1, f = (S = 1 << (x = y)) - 1, 1 === t &&
-              852 < S || 2 === t && 592 < S) return 1;
-            for (;;) {
-              for (c = w - z, s[p] < u ? (b = 0, g = s[p]) : s[
-                  p] > u ? (b = N[O + s[p]], g = A[Z + s[p]]) :
-                (b = 96, g = 0), l = 1 << w - z, v = h = 1 <<
-                x; n[_ + (E >> z) + (h -= l)] = c << 24 | b <<
-                16 | g | 0, 0 !== h;);
-              for (l = 1 << w - 1; E & l;) l >>= 1;
-              if (0 !== l ? (E &= l - 1, E += l) : E = 0, p++,
-                0 == --R[w]) {
-                if (w === k) break;
-                w = e[a + s[p]]
-              }
-              if (y < w && (E & f) !== d) {
-                for (0 === z && (z = y), _ += v, B = 1 << (x =
-                    w - z); x + z < k && !((B -= R[x + z]) <=
-                  0);) x++, B <<= 1;
-                if (S += 1 << x, 1 === t && 852 < S || 2 ===
-                  t && 592 < S) return 1;
-                n[d = E & f] = y << 24 | x << 16 | _ - r | 0
-              }
-            }
-            return 0 !== E && (n[_ + E] = w - z << 24 | 64 <<
-              16 | 0), o.bits = y, 0
-          }
-        }, {
-          "../utils/common": 3
-        }],
-        13: [function(t, e, a) {
-          "use strict";
-          e.exports = {
-            2: "need dictionary",
-            1: "stream end",
-            0: "",
-            "-1": "file error",
-            "-2": "stream error",
-            "-3": "data error",
-            "-4": "insufficient memory",
-            "-5": "buffer error",
-            "-6": "incompatible version"
-          }
-        }, {}],
-        14: [function(t, e, a) {
-          "use strict";
-          var l = t("../utils/common"),
-            o = 0,
-            h = 1;
-
-          function i(t) {
-            for (var e = t.length; 0 <= --e;) t[e] = 0
-          }
-          var d = 0,
-            s = 29,
-            f = 256,
-            _ = f + 1 + s,
-            u = 30,
-            c = 19,
-            g = 2 * _ + 1,
-            m = 15,
-            n = 16,
-            b = 7,
-            w = 256,
-            p = 16,
-            v = 17,
-            k = 18,
-            y = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2,
-              3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0
-            ],
-            x = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6,
-              7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13
-            ],
-            z = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
-              2, 3, 7
-            ],
-            B = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3,
-              13, 2, 14, 1, 15
-            ],
-            S = new Array(2 * (_ + 2));
-          i(S);
-          var E = new Array(2 * u);
-          i(E);
-          var A = new Array(512);
-          i(A);
-          var Z = new Array(256);
-          i(Z);
-          var R = new Array(s);
-          i(R);
-          var C, N, O, D = new Array(u);
-
-          function I(t, e, a, i, n) {
-            this.static_tree = t, this.extra_bits = e, this
-              .extra_base = a, this.elems = i, this.max_length =
-              n, this.has_stree = t && t.length
-          }
-
-          function r(t, e) {
-            this.dyn_tree = t, this.max_code = 0, this.stat_desc =
-              e
-          }
-
-          function U(t) {
-            return t < 256 ? A[t] : A[256 + (t >>> 7)]
-          }
-
-          function T(t, e) {
-            t.pending_buf[t.pending++] = 255 & e, t.pending_buf[t
-              .pending++] = e >>> 8 & 255
-          }
-
-          function F(t, e, a) {
-            t.bi_valid > n - a ? (t.bi_buf |= e << t.bi_valid &
-              65535, T(t, t.bi_buf), t.bi_buf = e >> n - t
-              .bi_valid, t.bi_valid += a - n) : (t.bi_buf |=
-              e << t.bi_valid & 65535, t.bi_valid += a)
-          }
-
-          function L(t, e, a) {
-            F(t, a[2 * e], a[2 * e + 1])
-          }
-
-          function H(t, e) {
-            for (var a = 0; a |= 1 & t, t >>>= 1, a <<= 1, 0 < --
-              e;);
-            return a >>> 1
-          }
-
-          function j(t, e, a) {
-            var i, n, r = new Array(m + 1),
-              s = 0;
-            for (i = 1; i <= m; i++) r[i] = s = s + a[i - 1] << 1;
-            for (n = 0; n <= e; n++) {
-              var o = t[2 * n + 1];
-              0 !== o && (t[2 * n] = H(r[o]++, o))
-            }
-          }
-
-          function K(t) {
-            var e;
-            for (e = 0; e < _; e++) t.dyn_ltree[2 * e] = 0;
-            for (e = 0; e < u; e++) t.dyn_dtree[2 * e] = 0;
-            for (e = 0; e < c; e++) t.bl_tree[2 * e] = 0;
-            t.dyn_ltree[2 * w] = 1, t.opt_len = t.static_len = 0,
-              t.last_lit = t.matches = 0
-          }
-
-          function M(t) {
-            8 < t.bi_valid ? T(t, t.bi_buf) : 0 < t.bi_valid && (t
-                .pending_buf[t.pending++] = t.bi_buf), t.bi_buf =
-              0, t.bi_valid = 0
-          }
-
-          function P(t, e, a, i) {
-            var n = 2 * e,
-              r = 2 * a;
-            return t[n] < t[r] || t[n] === t[r] && i[e] <= i[a]
-          }
-
-          function Y(t, e, a) {
-            for (var i = t.heap[a], n = a << 1; n <= t.heap_len &&
-              (n < t.heap_len && P(e, t.heap[n + 1], t.heap[n], t
-                .depth) && n++, !P(e, i, t.heap[n], t.depth));) t
-              .heap[a] = t.heap[n], a = n, n <<= 1;
-            t.heap[a] = i
-          }
-
-          function q(t, e, a) {
-            var i, n, r, s, o = 0;
-            if (0 !== t.last_lit)
-              for (; i = t.pending_buf[t.d_buf + 2 * o] << 8 | t
-                .pending_buf[t.d_buf + 2 * o + 1], n = t
-                .pending_buf[t.l_buf + o], o++, 0 === i ? L(t, n,
-                  e) : (L(t, (r = Z[n]) + f + 1, e), 0 !== (s = y[
-                    r]) && F(t, n -= R[r], s), L(t, r = U(--i),
-                  a), 0 !== (s = x[r]) && F(t, i -= D[r], s)), o <
-                t.last_lit;);
-            L(t, w, e)
-          }
-
-          function G(t, e) {
-            var a, i, n, r = e.dyn_tree,
-              s = e.stat_desc.static_tree,
-              o = e.stat_desc.has_stree,
-              l = e.stat_desc.elems,
-              h = -1;
-            for (t.heap_len = 0, t.heap_max = g, a = 0; a <
-              l; a++) 0 !== r[2 * a] ? (t.heap[++t.heap_len] = h =
-              a, t.depth[a] = 0) : r[2 * a + 1] = 0;
-            for (; t.heap_len < 2;) r[2 * (n = t.heap[++t
-                .heap_len] = h < 2 ? ++h : 0)] = 1, t.depth[n] =
-              0, t.opt_len--, o && (t.static_len -= s[2 * n + 1]);
-            for (e.max_code = h, a = t.heap_len >> 1; 1 <= a; a--)
-              Y(t, r, a);
-            for (n = l; a = t.heap[1], t.heap[1] = t.heap[t
-                .heap_len--], Y(t, r, 1), i = t.heap[1], t.heap[--
-                t.heap_max] = a, t.heap[--t.heap_max] = i, r[2 *
-                n] = r[2 * a] + r[2 * i], t.depth[n] = (t.depth[
-                a] >= t.depth[i] ? t.depth[a] : t.depth[i]) + 1,
-              r[2 * a + 1] = r[2 * i + 1] = n, t.heap[1] = n++, Y(
-                t, r, 1), 2 <= t.heap_len;);
-            t.heap[--t.heap_max] = t.heap[1],
-              function(t, e) {
-                var a, i, n, r, s, o, l = e.dyn_tree,
-                  h = e.max_code,
-                  d = e.stat_desc.static_tree,
-                  f = e.stat_desc.has_stree,
-                  _ = e.stat_desc.extra_bits,
-                  u = e.stat_desc.extra_base,
-                  c = e.stat_desc.max_length,
-                  b = 0;
-                for (r = 0; r <= m; r++) t.bl_count[r] = 0;
-                for (l[2 * t.heap[t.heap_max] + 1] = 0, a = t
-                  .heap_max + 1; a < g; a++) c < (r = l[2 * l[2 *
-                    (i = t.heap[a]) + 1] + 1] + 1) && (r = c,
-                  b++), l[2 * i + 1] = r, h < i || (t.bl_count[
-                    r]++, s = 0, u <= i && (s = _[i - u]), o = l[
-                      2 * i], t.opt_len += o * (r + s), f && (t
-                      .static_len += o * (d[2 * i + 1] + s)));
-                if (0 !== b) {
-                  do {
-                    for (r = c - 1; 0 === t.bl_count[r];) r--;
-                    t.bl_count[r]--, t.bl_count[r + 1] += 2, t
-                      .bl_count[c]--, b -= 2
-                  } while (0 < b);
-                  for (r = c; 0 !== r; r--)
-                    for (i = t.bl_count[r]; 0 !== i;) h < (n = t
-                      .heap[--a]) || (l[2 * n + 1] !== r && (t
-                      .opt_len += (r - l[2 * n + 1]) * l[2 *
-                        n], l[2 * n + 1] = r), i--)
-                }
-              }(t, e), j(r, h, t.bl_count)
-          }
-
-          function X(t, e, a) {
-            var i, n, r = -1,
-              s = e[1],
-              o = 0,
-              l = 7,
-              h = 4;
-            for (0 === s && (l = 138, h = 3), e[2 * (a + 1) + 1] =
-              65535, i = 0; i <= a; i++) n = s, s = e[2 * (i +
-              1) + 1], ++o < l && n === s || (o < h ? t.bl_tree[
-                2 * n] += o : 0 !== n ? (n !== r && t.bl_tree[
-                2 * n]++, t.bl_tree[2 * p]++) : o <= 10 ? t
-              .bl_tree[2 * v]++ : t.bl_tree[2 * k]++, r = n, (
-                o = 0) === s ? (l = 138, h = 3) : n === s ? (l =
-                6, h = 3) : (l = 7, h = 4))
-          }
-
-          function W(t, e, a) {
-            var i, n, r = -1,
-              s = e[1],
-              o = 0,
-              l = 7,
-              h = 4;
-            for (0 === s && (l = 138, h = 3), i = 0; i <= a; i++)
-              if (n = s, s = e[2 * (i + 1) + 1], !(++o < l &&
-                  n === s)) {
-                if (o < h)
-                  for (; L(t, n, t.bl_tree), 0 != --o;);
-                else 0 !== n ? (n !== r && (L(t, n, t.bl_tree),
-                    o--), L(t, p, t.bl_tree), F(t, o - 3, 2)) :
-                  o <= 10 ? (L(t, v, t.bl_tree), F(t, o - 3, 3)) :
-                  (L(t, k, t.bl_tree), F(t, o - 11, 7));
-                r = n, (o = 0) === s ? (l = 138, h = 3) : n ===
-                  s ? (l = 6, h = 3) : (l = 7, h = 4)
-              }
-          }
-          i(D);
-          var J = !1;
-
-          function Q(t, e, a, i) {
-            var n, r, s, o;
-            F(t, (d << 1) + (i ? 1 : 0), 3), r = e, s = a, o = !0,
-              M(n = t), o && (T(n, s), T(n, ~s)), l.arraySet(n
-                .pending_buf, n.window, r, s, n.pending), n
-              .pending += s
-          }
-          a._tr_init = function(t) {
-              J || (function() {
-                  var t, e, a, i, n, r = new Array(m + 1);
-                  for (i = a = 0; i < s - 1; i++)
-                    for (R[i] = a, t = 0; t < 1 << y[i]; t++) Z[
-                      a++] = i;
-                  for (Z[a - 1] = i, i = n = 0; i < 16; i++)
-                    for (D[i] = n, t = 0; t < 1 << x[i]; t++) A[
-                      n++] = i;
-                  for (n >>= 7; i < u; i++)
-                    for (D[i] = n << 7, t = 0; t < 1 << x[i] -
-                      7; t++) A[256 + n++] = i;
-                  for (e = 0; e <= m; e++) r[e] = 0;
-                  for (t = 0; t <= 143;) S[2 * t + 1] = 8, t++,
-                    r[8]++;
-                  for (; t <= 255;) S[2 * t + 1] = 9, t++, r[
-                    9]++;
-                  for (; t <= 279;) S[2 * t + 1] = 7, t++, r[
-                    7]++;
-                  for (; t <= 287;) S[2 * t + 1] = 8, t++, r[
-                    8]++;
-                  for (j(S, _ + 1, r), t = 0; t < u; t++) E[2 *
-                    t + 1] = 5, E[2 * t] = H(t, 5);
-                  C = new I(S, y, f + 1, _, m), N = new I(E, x,
-                    0, u, m), O = new I(new Array(0), z, 0, c,
-                    b)
-                }(), J = !0), t.l_desc = new r(t.dyn_ltree, C), t
-                .d_desc = new r(t.dyn_dtree, N), t.bl_desc =
-                new r(t.bl_tree, O), t.bi_buf = 0, t.bi_valid = 0,
-                K(t)
-            }, a._tr_stored_block = Q, a._tr_flush_block =
-            function(t, e, a, i) {
-              var n, r, s = 0;
-              0 < t.level ? (2 === t.strm.data_type && (t.strm
-                    .data_type = function(t) {
-                      var e, a = 4093624447;
-                      for (e = 0; e <= 31; e++, a >>>= 1)
-                        if (1 & a && 0 !== t.dyn_ltree[2 * e])
-                          return o;
-                      if (0 !== t.dyn_ltree[18] || 0 !== t
-                        .dyn_ltree[20] || 0 !== t.dyn_ltree[26])
-                        return h;
-                      for (e = 32; e < f; e++)
-                        if (0 !== t.dyn_ltree[2 * e]) return h;
-                      return o
-                    }(t)), G(t, t.l_desc), G(t, t.d_desc), s =
-                  function(t) {
-                    var e;
-                    for (X(t, t.dyn_ltree, t.l_desc.max_code), X(
-                        t, t.dyn_dtree, t.d_desc.max_code), G(t, t
-                        .bl_desc), e = c - 1; 3 <= e && 0 === t
-                      .bl_tree[2 * B[e] + 1]; e--);
-                    return t.opt_len += 3 * (e + 1) + 5 + 5 + 4, e
-                  }(t), n = t.opt_len + 3 + 7 >>> 3, (r = t
-                    .static_len + 3 + 7 >>> 3) <= n && (n = r)) :
-                n = r = a + 5, a + 4 <= n && -1 !== e ? Q(t, e, a,
-                  i) : 4 === t.strategy || r === n ? (F(t, 2 + (
-                  i ? 1 : 0), 3), q(t, S, E)) : (F(t, 4 + (i ? 1 :
-                  0), 3), function(t, e, a, i) {
-                  var n;
-                  for (F(t, e - 257, 5), F(t, a - 1, 5), F(t,
-                      i - 4, 4), n = 0; n < i; n++) F(t, t
-                    .bl_tree[2 * B[n] + 1], 3);
-                  W(t, t.dyn_ltree, e - 1), W(t, t.dyn_dtree,
-                    a - 1)
-                }(t, t.l_desc.max_code + 1, t.d_desc.max_code +
-                  1, s + 1), q(t, t.dyn_ltree, t.dyn_dtree)), K(
-                t), i && M(t)
-            }, a._tr_tally = function(t, e, a) {
-              return t.pending_buf[t.d_buf + 2 * t.last_lit] =
-                e >>> 8 & 255, t.pending_buf[t.d_buf + 2 * t
-                  .last_lit + 1] = 255 & e, t.pending_buf[t
-                  .l_buf + t.last_lit] = 255 & a, t.last_lit++,
-                0 === e ? t.dyn_ltree[2 * a]++ : (t.matches++,
-                  e--, t.dyn_ltree[2 * (Z[a] + f + 1)]++, t
-                  .dyn_dtree[2 * U(e)]++), t.last_lit === t
-                .lit_bufsize - 1
-            }, a._tr_align = function(t) {
-              var e;
-              F(t, 2, 3), L(t, w, S), 16 === (e = t).bi_valid ? (
-                  T(e, e.bi_buf), e.bi_buf = 0, e.bi_valid = 0) :
-                8 <= e.bi_valid && (e.pending_buf[e.pending++] =
-                  255 & e.bi_buf, e.bi_buf >>= 8, e.bi_valid -= 8)
-            }
-        }, {
-          "../utils/common": 3
-        }],
-        15: [function(t, e, a) {
-          "use strict";
-          e.exports = function() {
-            this.input = null, this.next_in = 0, this.avail_in =
-              0, this.total_in = 0, this.output = null, this
-              .next_out = 0, this.avail_out = 0, this
-              .total_out = 0, this.msg = "", this.state = null,
-              this.data_type = 2, this.adler = 0
-          }
-        }, {}],
-        "/": [function(t, e, a) {
-          "use strict";
-          var i = {};
-          (0, t("./lib/utils/common").assign)(i, t(
-            "./lib/deflate"), t("./lib/inflate"), t(
-            "./lib/zlib/constants")), e.exports = i
-        }, {
-          "./lib/deflate": 1,
-          "./lib/inflate": 2,
-          "./lib/utils/common": 3,
-          "./lib/zlib/constants": 6
-        }]
-      }, {}, [])("/")
-    });
-
-  })(pakoMod, pakoMod.exports);
-  const pako = pakoMod.exports;
-
-  const START_MS = Date.now();
-  const IS_LOON = typeof $loon !== "undefined";
-  const IS_QX = !IS_LOON && (typeof $task !== "undefined" || (
-    typeof $prefs !== "undefined" && typeof $persistentStore ===
-    "undefined"));
-  const CACHE_KEY = "Hey_AppleNews_Bilingual_Cache_v3";
-  const CACHE_MAX_ITEMS = 18;
-  const CACHE_MAX_CHARS = 240000;
-  const BUDGET_MS = 11500;
-
-  if (typeof $response === "undefined" || !$response) {
-    return $done({});
-  }
-
-  // Normalize incoming binary body across Surge/Egern/Loon ($response.body) and Quantumult X ($response.bodyBytes)
-  const rawSource = $response.bodyBytes !== undefined ? $response.bodyBytes :
-    $response.body;
-  if (!rawSource) {
-    return $done({});
-  }
-  let rawBytes = null;
-  const rawTag = Object.prototype.toString.call(rawSource);
-  if (rawSource instanceof Uint8Array || rawTag === "[object Uint8Array]") {
-    rawBytes = rawSource;
-  } else if (rawSource instanceof ArrayBuffer || rawTag ===
-    "[object ArrayBuffer]") {
-    rawBytes = new Uint8Array(rawSource);
-  } else if (ArrayBuffer.isView(rawSource)) {
-    rawBytes = new Uint8Array(rawSource.buffer, rawSource.byteOffset,
-      rawSource.byteLength);
-  } else {
-    return $done({});
-  }
-
-  // Fast 0.05ms binary pre-filter: skip non-zlib (first byte must be 0x78 'x'), oversized images (>256KB), or explicit media MIME
-  if (rawBytes.byteLength < 40 || rawBytes.byteLength > 262144 || rawBytes[
-    0] !== 0x78) {
-    return $done({});
-  }
-  const respHeaders = Object.assign({}, $response.headers || {});
-  let contentType = "";
-  for (const k of Object.keys(respHeaders)) {
-    if (k.toLowerCase() === "content-type") {
-      contentType = String(respHeaders[k] || "").toLowerCase();
-      break;
-    }
-  }
-  if (/^(?:image|video|audio)\//.test(contentType)) {
-    return $done({});
-  }
-
-  // Inflate RFC-1950 zlib stream; immediately skip binary OpenType/TrueType fonts before UTF-8 decode
-  let inflatedBytes;
-  try {
-    inflatedBytes = pako.inflate(rawBytes);
-  } catch (_) {
-    return $done({});
-  }
-  if (!inflatedBytes || inflatedBytes.byteLength < 60) {
-    return $done({});
-  }
-  let firstNonWs = 0;
-  for (let i = 0; i < Math.min(32, inflatedBytes.byteLength); i++) {
-    const b = inflatedBytes[i];
-    if (b !== 0x20 && b !== 0x09 && b !== 0x0a && b !== 0x0d) {
-      firstNonWs = b;
-      break;
-    }
-  }
-  if (firstNonWs !== 0x7b) {
-    return $done({});
-  }
-
-  let jsonStr = "";
-  try {
-    if (typeof TextDecoder !== "undefined") {
-      jsonStr = new TextDecoder("utf-8").decode(inflatedBytes);
-    } else {
-      jsonStr = pako.inflate(rawBytes, {
-        to: "string"
-      });
-    }
-  } catch (_) {
-    return $done({});
-  }
-
-  // Quick substring check before full JSON.parse so non-ANF JSONs exit in < 0.3ms
-  if (!jsonStr.includes('"components"') || !jsonStr.includes('"role"')) {
-    return $done({});
-  }
-
-  let doc;
-  try {
-    doc = JSON.parse(jsonStr);
-  } catch (_) {
-    return $done({});
-  }
-  if (!doc || typeof doc !== "object" || !Array.isArray(doc.components) || (!
-      doc.specVersion && !doc.version)) {
-    return $done({});
-  }
-
-  // Unified persistent store adapter (Surge/Egern/Loon $persistentStore + Quantumult X $prefs)
-  const store = (typeof $persistentStore !== "undefined" &&
-      $persistentStore && typeof $persistentStore.read === "function") ?
-    {
-      read: (k) => $persistentStore.read(k),
-      write: (v, k) => $persistentStore.write(String(v), k)
-    } :
-    (typeof $prefs !== "undefined" && $prefs && typeof $prefs.valueForKey ===
-      "function") ?
-    {
-      read: (k) => $prefs.valueForKey(k),
-      write: (v, k) => $prefs.setValueForKey(String(v), k)
-    } :
-    null;
-
-  // Parse module/plugin arguments across Surge/Egern (query string), Loon (object), and QX ($prefs fallback)
-  const args = {
-    trad: false, // false = 简体中文 (zh-Hans / zh-CN), true = 繁体中文 (zh-Hant / zh-TW)
-    engine: "microsoft", // microsoft (default: Edge first -> Google fallback) | google
-    policy: "", // empty = follow client routing rules
-    spacing: "refined" // refined (双语精排) | single (双语原样) | double (双语空行) | replace (仅译文)
-  };
-
-  function applyArgPair(rawK, rawV) {
-    if (rawK === undefined || rawK === null || rawV === undefined || rawV ===
-      null) return;
-    const k = String(rawK).trim();
-    if (!k) return;
-    if (typeof rawV === "boolean") {
-      if (["繁体中文", "繁體中文", "翻译为繁体中文", "trad", "traditional", "cht", "tc"]
-        .includes(k)) {
-        args.trad = rawV;
-      }
-      return;
-    }
-    const v = String(rawV).trim();
-    if (!v || v.startsWith("{{")) return;
-    const vl = v.toLowerCase();
-    if (["繁体中文", "繁體中文", "翻译为繁体中文", "译文语言", "trad", "traditional", "lang",
-        "language"
-      ].includes(k)) {
-      if (["1", "true", "yes", "on", "开", "是", "繁体", "繁体中文", "繁體", "繁體中文",
-          "zh-hant", "zh-tw", "zh-hk", "cht", "tc"
-        ].includes(vl)) {
-        args.trad = true;
-      } else if (["0", "false", "no", "off", "关", "否", "简体", "简体中文", "簡體",
-          "簡體中文", "zh-hans", "zh-cn", "chs", "sc"
-        ].includes(vl)) {
-        args.trad = false;
-      }
-    } else if (["翻译引擎", "Engine", "engine"].includes(k)) {
-      if (["google", "谷歌", "gtx"].includes(vl)) args.engine = "google";
-      else args.engine = "microsoft";
-    } else if (["翻译出口策略", "Policy", "policy"].includes(k)) {
-      if (!["跟随规则", "rule", "rules", "auto", "自动", "default", "none", "off"]
-        .includes(vl)) {
-        args.policy = v;
-      }
-    } else if (["译文样式", "Style", "style"].includes(k)) {
-      if (["空行", "双语空行", "double"].includes(vl)) args.spacing = "double";
-      else if (["仅译文", "仅中文", "replace", "zh"].includes(vl)) args.spacing =
-        "replace";
-      else if (["双语原样", "原样", "双语换行", "plain", "single"].includes(vl)) args
-        .spacing = "single";
-      else args.spacing = "refined";
-    }
-  }
-
-  function parseArgString(str) {
-    const trimmed = String(str || "").trim();
-    if (!trimmed) return;
-    if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
-      try {
-        const obj = JSON.parse(trimmed);
-        if (obj && typeof obj === "object") {
-          for (const k of Object.keys(obj)) applyArgPair(k, obj[k]);
-          return;
-        }
-      } catch (_) {}
-    }
-    for (const part of trimmed.split("&")) {
-      if (!part) continue;
-      const eq = part.indexOf("=");
-      let k = (eq < 0 ? part : part.slice(0, eq)).trim();
-      let v = (eq < 0 ? "" : part.slice(eq + 1)).trim();
-      try {
-        k = decodeURIComponent(k);
-      } catch (_) {}
-      try {
-        v = decodeURIComponent(v);
-      } catch (_) {}
-      applyArgPair(k, v);
-    }
-  }
-
-  if (typeof $argument === "object" && $argument !== null) {
-    for (const k of Object.keys($argument)) applyArgPair(k, $argument[k]);
-  } else if (typeof $argument === "string" && $argument.length > 0) {
-    parseArgString($argument);
-  }
-  if (IS_QX && store) {
-    try {
-      const qxArgs = store.read("HeyNews_args");
-      if (qxArgs) parseArgString(qxArgs);
-      const qxTrad = store.read("HeyNews_trad");
-      if (qxTrad !== null && qxTrad !== undefined && qxTrad !== "")
-        applyArgPair("trad", qxTrad);
-      const qxEngine = store.read("HeyNews_engine");
-      if (qxEngine) applyArgPair("engine", qxEngine);
-      const qxStyle = store.read("HeyNews_style");
-      if (qxStyle) applyArgPair("style", qxStyle);
-    } catch (_) {}
-  }
-
-  const TRANSLATABLE_ROLES = new Set([
-    "title", "article_title", "subtitle", "heading", "heading1",
-    "heading2",
-    "heading3", "heading4", "heading5", "heading6", "intro", "body",
-    "pullquote", "quote", "caption"
-  ]);
-
-  const HEADING_ROLES = new Set([
-    "title", "article_title", "subtitle", "heading", "heading1",
-    "heading2",
-    "heading3", "heading4", "heading5", "heading6"
-  ]);
-
-  function stripHtmlTags(s) {
-    return s
-      .replace(/<br\s*\/?>/gi, "\n")
-      .replace(/<\/p>\s*<p[^>]*>/gi, "\n")
-      .replace(/<[^>]+>/g, "")
-      .replace(/&nbsp;/gi, " ")
-      .replace(/&amp;/gi, "&")
-      .replace(/&lt;/gi, "<")
-      .replace(/&gt;/gi, ">")
-      .replace(/&quot;/gi, '"')
-      .replace(/&#39;/gi, "'");
-  }
-
-  function escapeHtml(s) {
-    return s
-      .replace(/&/g, "&amp;")
-      .replace(/</g, "&lt;")
-      .replace(/>/g, "&gt;");
-  }
-
-  function shouldTranslateComponent(comp) {
-    if (!comp || typeof comp !== "object") return false;
-    const role = String(comp.role || "").trim();
-    if (!TRANSLATABLE_ROLES.has(role)) return false;
-    if (typeof comp.text !== "string") return false;
-
-    const clean = (comp.format === "html" ? stripHtmlTags(comp.text) : comp
-      .text).trim();
-    if (clean.length < 2) return false;
-    if (!/[A-Za-z]{2,}/.test(clean)) return false;
-
-    const cjkCount = (clean.match(/[\u4e00-\u9fff]/g) || []).length;
-    const latinWords = (clean.match(/[A-Za-z]+/g) || []).length;
-    if (cjkCount >= 4 && cjkCount >= latinWords * 0.4) return false;
-
-    if (
-      /^(?:follow\b[\s\S]{0,60}\bapple\s+news\.?|follow|read\s+more|sign\s+up|subscribe|advertisement|sponsored)$/i
-      .test(clean)) {
-      return false;
-    }
-
-    if (
-      /^(?:updated\s+)?(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z.]*\s+\d{1,2},?\s+\d{4}(?:[\s,/:|—–-]|updated|\d|am|pm|est|edt|pst|pdt|cst|cdt|gmt|utc|et|pt)*$/i
-      .test(clean)) {
-      return false;
-    }
-
-    const tsName = typeof comp.textStyle === "string" ? comp.textStyle : "";
-    if (/newsletter|followcta|footerlinks|footer[-_]?socials|basebutton/i
-      .test(tsName)) {
-      return false;
-    }
-    if (
-      /^(?:follow\s+.+\s+(?:in|on)\s+apple\s+news|follow\s+on\s+apple\s+news|sign\s+me\s+up!?|read\s+more)$/i
-      .test(clean)) {
-      return false;
-    }
-
-    if (/rubric|category|kicker|eyebrow/i.test(tsName) && latinWords <= 5) {
-      return false;
-    }
-    if (role !== "title" && role !== "article_title" && role !== "subtitle" &&
-      latinWords <= 2 && clean.length <= 22 && !/[.?!:;]/.test(clean)) {
-      return false;
-    }
-    if (/^[A-Z0-9][A-Z0-9\s&/•|—–-]{1,26}$/.test(clean) && latinWords <= 4) {
-      return false;
-    }
-
-    if (
-      /^(?:by|words\s+by|written\s+by|reported\s+by|photographs?\s+by|illustrations?\s+by)\s+[A-Z]/i
-      .test(clean) && clean.length <= 140 && !/[.?!]\s+[A-Z]/.test(clean)) {
-      return false;
-    }
-    if (
-      /^(?:editor-in-chief|managing\s+editor|senior\s+editor|staff\s+writer)s?$/i
-      .test(clean)) {
-      return false;
-    }
-
-    if (role === "caption") {
-      if (latinWords < 4) return false;
-      if (
-        /^(?:photo(?:graph)?(?:ed)?\s+by|courtesy\s+of|source:|credit:|getty\s+images|reuters|associated\s+press)\b/i
-        .test(clean) && latinWords <= 10) {
-        return false;
-      }
-    }
-
-    return true;
-  }
-
-  // Strip ANF in-article dynamic ad autoplacement slots & explicit banner/rectangle ad components
-  const AD_ROLES = new Set(["banner_advertisement",
-    "medium_rectangle_advertisement"
-  ]);
-  let adCleanedCount = 0;
-
-  function disableAdSlotObj(slot) {
-    if (!slot || typeof slot !== "object") return;
-    if (slot.enabled !== false) {
-      slot.enabled = false;
-      adCleanedCount++;
-    }
-    if (typeof slot.frequency === "number" && slot.frequency !== 0) {
-      slot.frequency = 0;
-      adCleanedCount++;
-    }
-  }
-
-  disableAdSlotObj(doc.advertisement);
-  disableAdSlotObj(doc.advertisingSettings);
-  if (doc.autoplacement && typeof doc.autoplacement === "object") {
-    disableAdSlotObj(doc.autoplacement.advertisement);
-  }
-
-  function pruneAdComponents(list) {
-    if (!Array.isArray(list)) return list;
-    const kept = [];
-    for (const c of list) {
-      if (c && typeof c === "object" && AD_ROLES.has(String(c.role || ""))) {
-        adCleanedCount++;
-        continue;
-      }
-      if (c && typeof c === "object" && Array.isArray(c.components)) {
-        c.components = pruneAdComponents(c.components);
-      }
-      kept.push(c);
-    }
-    return kept;
-  }
-  if (Array.isArray(doc.components)) {
-    doc.components = pruneAdComponents(doc.components);
-  }
-
-  function toArrayBuffer(u8) {
-    return u8.buffer.slice(u8.byteOffset, u8.byteOffset + u8.byteLength);
-  }
-
-  function emitUpdatedDoc(providerLabel, appliedCount, totalCount) {
-    let outCompressed;
-    try {
-      const updatedJson = JSON.stringify(doc);
-      const utf8Bytes = typeof TextEncoder !== "undefined" ?
-        new TextEncoder().encode(updatedJson) :
-        updatedJson;
-      outCompressed = pako.deflate(utf8Bytes);
-    } catch (_) {
-      return $done({});
-    }
-    const outHeaders = Object.assign({}, respHeaders);
-    for (const hk of Object.keys(outHeaders)) {
-      const low = hk.toLowerCase();
-      if (low === "content-length" || low === "etag") {
-        delete outHeaders[hk];
-      }
-    }
-    const langTag = args.trad ? "zh-Hant" : "zh-Hans";
-    outHeaders["X-Hey-AppleNews-Bilingual"] =
-      `v3; lang=${langTag}; provider=${providerLabel}; blocks=${appliedCount}/${totalCount}; ads=${adCleanedCount}; ms=${Date.now() - START_MS}`;
-    if (IS_QX) {
-      return $done({
-        headers: outHeaders,
-        bodyBytes: toArrayBuffer(outCompressed)
-      });
-    }
-    return $done({
-      headers: outHeaders,
-      body: outCompressed
-    });
-  }
-
-  // Collect target components in reading order
-  const targets = [];
-
-  function walkComponents(list) {
-    if (!Array.isArray(list)) return;
-    for (const c of list) {
-      if (!c || typeof c !== "object") continue;
-      if (shouldTranslateComponent(c)) {
-        const plain = (c.format === "html" ? stripHtmlTags(c.text) : c.text)
-          .replace(/\r\n?/g, "\n").trim();
-        targets.push({
-          comp: c,
-          plain
-        });
-      }
-      if (Array.isArray(c.components)) {
-        walkComponents(c.components);
-      }
-    }
-  }
-  walkComponents(doc.components);
-
-  if (targets.length === 0) {
-    return adCleanedCount > 0 ? emitUpdatedDoc("ads-only", 0, 0) : $done({});
-  }
-
-  // FNV-1a content fingerprint including target language (zh-Hans vs zh-Hant) so toggling language refreshes immediately
-  function computeHash(arr, isTrad) {
-    let h = isTrad ? 0x9e3779b9 : 0x811c9dc5;
-    let total = 0;
-    for (const s of arr) {
-      total += s.length;
-      for (let i = 0; i < s.length; i++) {
-        h ^= s.charCodeAt(i);
-        h = Math.imul(h, 0x01000193) >>> 0;
-      }
-      h ^= 10;
-      h = Math.imul(h, 0x01000193) >>> 0;
-    }
-    return (isTrad ? "tc_" : "sc_") + h.toString(36) + "_" + arr.length +
-      "_" + total;
-  }
-
-  function loadCacheObj() {
-    if (!store) return null;
-    try {
-      const raw = store.read(CACHE_KEY);
-      if (!raw) return {
-        order: [],
-        items: {}
-      };
-      const parsed = JSON.parse(raw);
-      if (parsed && Array.isArray(parsed.order) && parsed.items &&
-        typeof parsed.items === "object") {
-        return parsed;
-      }
-    } catch (_) {}
-    return {
-      order: [],
-      items: {}
-    };
-  }
-
-  function saveCacheEntry(idKey, hash, rows) {
-    if (!store) return;
-    try {
-      const c = loadCacheObj() || {
-        order: [],
-        items: {}
-      };
-      c.order = c.order.filter((k) => k !== idKey && c.items[k]);
-      c.items[idKey] = {
-        h: hash,
-        r: rows
-      };
-      c.order.push(idKey);
-      while (c.order.length > CACHE_MAX_ITEMS) {
-        const old = c.order.shift();
-        delete c.items[old];
-      }
-      let s = JSON.stringify(c);
-      while (s.length > CACHE_MAX_CHARS && c.order.length > 1) {
-        const old = c.order.shift();
-        delete c.items[old];
-        s = JSON.stringify(c);
-      }
-      if (s.length <= CACHE_MAX_CHARS) {
-        store.write(s, CACHE_KEY);
-      }
-    } catch (_) {}
-  }
-
-  function parseHexLuminance(hex) {
-    if (typeof hex !== "string" || !hex.startsWith("#")) return null;
-    const h = hex.slice(1).trim();
-    let r = 0,
-      g = 0,
-      b = 0;
-    if (h.length === 3 || h.length === 4) {
-      r = parseInt(h[0] + h[0], 16);
-      g = parseInt(h[1] + h[1], 16);
-      b = parseInt(h[2] + h[2], 16);
-    } else if (h.length === 6 || h.length === 8) {
-      r = parseInt(h.slice(0, 2), 16);
-      g = parseInt(h.slice(2, 4), 16);
-      b = parseInt(h.slice(4, 6), 16);
-    } else {
-      return null;
-    }
-    if ([r, g, b].some((v) => Number.isNaN(v))) return null;
-    return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
-  }
-
-  function hasDarkSchemeConditional(styleObj) {
-    if (!styleObj || !Array.isArray(styleObj.conditional)) return false;
-    for (const item of styleObj.conditional) {
-      if (!item || !Array.isArray(item.conditions)) continue;
-      for (const cond of item.conditions) {
-        if (cond && cond.preferredColorScheme === "dark") return true;
-      }
-    }
-    return false;
-  }
-
-  function resolveCompMetrics(comp, ctsMap) {
-    const role = String(comp.role || "body");
-    const chain = [];
-    if (typeof comp.textStyle === "string" && ctsMap[comp.textStyle]) chain
-      .push(ctsMap[comp.textStyle]);
-    else if (comp.textStyle && typeof comp.textStyle === "object") chain.push(
-      comp.textStyle);
-    if (ctsMap["default-" + role]) chain.push(ctsMap["default-" + role]);
-    if (HEADING_ROLES.has(role) && ctsMap["default-heading"]) chain.push(
-      ctsMap["default-heading"]);
-    if (ctsMap["default-body"] && role === "body") chain.push(ctsMap[
-      "default-body"]);
-    if (ctsMap["default"]) chain.push(ctsMap["default"]);
-
-    let fontSize = null;
-    let textColor = null;
-    let darkAware = false;
-    for (const s of chain) {
-      if (fontSize == null && typeof s.fontSize === "number" && s.fontSize >
-        0) fontSize = s.fontSize;
-      if (textColor == null && typeof s.textColor === "string") textColor = s
-        .textColor;
-      if (hasDarkSchemeConditional(s)) darkAware = true;
-    }
-    if (!darkAware && (hasDarkSchemeConditional(ctsMap["default-body"]) ||
-        hasDarkSchemeConditional(ctsMap["default"]))) {
-      darkAware = true;
-    }
-    if (fontSize == null) {
-      if (role === "title") fontSize = 36;
-      else if (role === "article_title") fontSize = 24;
-      else if (role === "subtitle" || role === "intro" || role ===
-        "pullquote") fontSize = 21;
-      else if (role === "caption") fontSize = 13;
-      else if (HEADING_ROLES.has(role)) fontSize = 24;
-      else fontSize = 18;
-    }
-    return {
-      fontSize,
-      textColor,
-      darkAware,
-      role
-    };
-  }
-
-  function getOrCreateRefinedZhStyle(comp, ctsMap, tsMap) {
-    const {
-      fontSize,
-      textColor,
-      darkAware,
-      role
-    } = resolveCompMetrics(comp, ctsMap);
-    const isDisplayTitle = role === "title" || (role !== "article_title" &&
-      fontSize >= 27);
-    const isMediumHead = !isDisplayTitle && (HEADING_ROLES.has(role) ||
-      fontSize >= 22);
-
-    let zhSize;
-    const zhFont = args.trad ? "PingFangTC-Regular" : "PingFangSC-Regular";
-    if (isDisplayTitle) {
-      zhSize = Math.max(18, Math.min(23, Math.round(fontSize * 0.54)));
-    } else if (role === "article_title") {
-      zhSize = Math.max(14, Math.min(18, Math.round(fontSize * 0.65)));
-    } else if (isMediumHead) {
-      zhSize = Math.max(16, Math.min(20, Math.round(fontSize * 0.78)));
-    } else if (role === "caption") {
-      zhSize = Math.max(12, Math.round(fontSize * 0.92));
-    } else {
-      zhSize = Math.max(15, Math.min(18, Math.round(fontSize * 0.88)));
-    }
-
-    const lum = parseHexLuminance(textColor);
-    let colorMode = "paper";
-    if (lum !== null && lum >= 0.72) {
-      colorMode = "onDarkCard";
-    } else if (darkAware || textColor === null) {
-      colorMode = "adaptive";
-    }
-
-    const styleId = `_hey_zh_${zhFont}_${zhSize}_${colorMode}`;
-    if (!tsMap[styleId]) {
-      const def = {
-        identifier: styleId,
-        fontName: zhFont,
-        fontSize: zhSize
-      };
-      if (colorMode === "onDarkCard") {
-        def.textColor = "#FFFFFFCC";
-      } else if (colorMode === "adaptive") {
-        def.textColor = isDisplayTitle ? "#3F3F46" : "#52525B";
-        def.conditional = [{
-          conditions: [{
-            minSpecVersion: "1.10",
-            preferredColorScheme: "dark"
-          }],
-          textColor: isDisplayTitle ? "#D1D1D6" : "#AEAEB6"
-        }];
-      } else {
-        def.textColor = isDisplayTitle ? "#3F3F46" : "#52525B";
-      }
-      tsMap[styleId] = def;
-    }
-    return styleId;
-  }
-
-  function applyTranslationsAndFinish(zhList, providerLabel) {
-    let appliedCount = 0;
-    if (!doc.textStyles || typeof doc.textStyles !== "object") {
-      doc.textStyles = {};
-    }
-    const textStylesMap = doc.textStyles;
-    const compTextStylesMap = doc.componentTextStyles && typeof doc
-      .componentTextStyles === "object" ?
-      doc.componentTextStyles :
-      {};
-
-    for (let i = 0; i < targets.length; i++) {
-      const zh = String(zhList[i] || "").trim();
-      if (!zh) continue;
-      const c = targets[i].comp;
-      const orig = c.text;
-      if (zh === targets[i].plain) continue;
-
-      if (args.spacing === "replace" && (!Array.isArray(c.additions) || c
-          .additions.length === 0)) {
-        c.text = c.format === "html" ? escapeHtml(zh) : zh;
-        if (Array.isArray(c.inlineTextStyles) && c.inlineTextStyles.length >
-          0) {
-          for (const st of c.inlineTextStyles) {
-            if (st && st.range && st.range.start === 0) {
-              st.range.length = c.text.length;
-            }
-          }
-        }
-        appliedCount++;
-        continue;
-      }
-
-      const isHeading = HEADING_ROLES.has(String(c.role || ""));
-      const useDoubleBreak = !isHeading && args.spacing === "double";
-      const sep = c.format === "html" ?
-        (useDoubleBreak ? "<br><br>" : "<br>") :
-        (useDoubleBreak ? "\n\n" : "\n");
-      const formattedZh = c.format === "html" ? escapeHtml(zh) : zh;
-      const appended = sep + formattedZh;
-      const origLen = orig.length;
-      c.text = orig + appended;
-
-      if (!Array.isArray(c.inlineTextStyles)) {
-        c.inlineTextStyles = [];
-      }
-
-      if (c.inlineTextStyles.length > 0) {
-        const fullSpanStyles = c.inlineTextStyles.filter(
-          (st) => st && st.range && st.range.start === 0 && st.range
-          .length >= origLen - 2 && typeof st.textStyle === "string"
-        );
-        let chosen = fullSpanStyles.filter((st) => {
-          const def = textStylesMap[st.textStyle];
-          return !(def && def.strikethrough);
-        });
-        if (chosen.length === 0) chosen = fullSpanStyles;
-        const seenStyleIds = new Set();
-        for (const st of chosen) {
-          if (seenStyleIds.has(st.textStyle)) continue;
-          seenStyleIds.add(st.textStyle);
-          c.inlineTextStyles.push({
-            range: {
-              start: origLen,
-              length: appended.length
-            },
-            textStyle: st.textStyle
-          });
-        }
-      }
-
-      if (args.spacing !== "single") {
-        const refinedStyleId = getOrCreateRefinedZhStyle(c, compTextStylesMap,
-          textStylesMap);
-        c.inlineTextStyles.push({
-          range: {
-            start: origLen,
-            length: appended.length
-          },
-          textStyle: refinedStyleId
-        });
-      }
-
-      appliedCount++;
-    }
-
-    if (appliedCount === 0) {
-      return adCleanedCount > 0 ? emitUpdatedDoc("ads-only", 0, targets
-        .length) : $done({});
-    }
-    return emitUpdatedDoc(providerLabel, appliedCount, targets.length);
-  }
-
-  const plainRows = targets.map((t) => t.plain);
-  const articleId = (args.trad ? "tc:" : "sc:") + String(doc.identifier || (
-      typeof $request !== "undefined" && $request && $request.url) ||
-    "article").slice(0, 92);
-  const contentHash = computeHash(plainRows, args.trad);
-
-  // Check persistent cache first (< 5ms instant bilingual render on re-open)
-  const cacheObj = loadCacheObj();
-  const hit = cacheObj && cacheObj.items && cacheObj.items[articleId];
-  if (hit && hit.h === contentHash && Array.isArray(hit.r) && hit.r.length ===
-    plainRows.length) {
-    return applyTranslationsAndFinish(hit.r, "cache");
-  }
-
-  // Case-insensitive Surge policy calibration via $httpAPI
-  function calibratePolicy(desired) {
-    if (!desired || typeof $httpAPI !== "function") return Promise.resolve(
-      desired);
-    return new Promise((resolve) => {
-      let done = false;
-      const finish = (v) => {
-        if (!done) {
-          done = true;
-          resolve(v);
-        }
-      };
-      const timer = typeof setTimeout === "function" ? setTimeout(() =>
-        finish(desired), 120) : null;
-      try {
-        $httpAPI("GET", "/v1/policies", null, (data) => {
-          if (timer && typeof clearTimeout === "function")
-            clearTimeout(timer);
-          try {
-            const groups = Array.isArray(data && data[
-              "policy-groups"]) ? data["policy-groups"] : [];
-            const proxies = Array.isArray(data && data.proxies) ? data
-              .proxies : [];
-            const all = groups.concat(proxies).concat(["DIRECT"]).map(
-              (x) => String(x || "").trim()).filter(Boolean);
-            if (all.includes(desired)) return finish(desired);
-            const low = desired.toLowerCase();
-            const exact = all.find((x) => x.toLowerCase() === low);
-            if (exact) return finish(exact);
-            const stripped = all.filter((x) => x.replace(
-                /^[^\p{L}\p{N}]+/u, "").trim().toLowerCase() ===
-              low);
-            if (stripped.length === 1) return finish(stripped[0]);
-          } catch (_) {}
-          finish(desired);
-        });
-      } catch (_) {
-        if (timer && typeof clearTimeout === "function") clearTimeout(
-          timer);
-        finish(desired);
-      }
-    });
-  }
-
-  let activePolicy = args.policy;
-  let policyValid = Boolean(activePolicy);
-  const googleLang = args.trad ? "zh-TW" : "zh-CN";
-  const edgeLang = args.trad ? "zh-Hant" : "zh-Hans";
-  const googleBaseUrl = (typeof globalThis !== "undefined" && globalThis
-      .__TEST_GOOGLE_URL__) ||
-    "https://translate.googleapis.com/translate_a/single";
-  const edgeBaseUrl = (typeof globalThis !== "undefined" && globalThis
-      .__TEST_EDGE_URL__) ||
-    `https://edge.microsoft.com/translate/translatetext?from=&to=${edgeLang}&isEnterpriseClient=false`;
-
-  function httpCall(opts) {
-    return new Promise((resolve, reject) => {
-      let settled = false;
-      const timer = typeof setTimeout === "function" ?
-        setTimeout(() => {
-          if (!settled) {
-            settled = true;
-            reject(new Error("HTTP timeout"));
-          }
-        }, 8500) :
-        null;
-      const doneOk = (val) => {
-        if (settled) return;
-        settled = true;
-        if (timer && typeof clearTimeout === "function") clearTimeout(
-          timer);
-        resolve(val);
-      };
-      const doneErr = (err) => {
-        if (settled) return;
-        settled = true;
-        if (timer && typeof clearTimeout === "function") clearTimeout(
-          timer);
-        reject(err instanceof Error ? err : new Error(String(err)));
-      };
-
-      if (typeof $task !== "undefined" && $task && typeof $task.fetch ===
-        "function") {
-        const qxReq = {
-          url: opts.url,
-          method: String(opts.method || "GET").toUpperCase(),
-          headers: opts.headers || {}
-        };
-        if (opts.body !== undefined) qxReq.body = opts.body;
-        if (policyValid && activePolicy) qxReq.opts = {
-          policy: activePolicy
-        };
-        $task.fetch(qxReq).then(
-          (resp) => doneOk({
-            status: Number((resp && (resp.statusCode || resp
-              .status)) || 0),
-            headers: (resp && resp.headers) || {},
-            body: String((resp && resp.body) || "")
-          }),
-          (err) => doneErr(err && (err.error || err))
-        );
-        return;
-      }
-
-      if (typeof $httpClient !== "undefined" && $httpClient) {
-        const method = String(opts.method || "GET").toLowerCase();
-        const req = Object.assign({
-          timeout: IS_LOON ? 8000 : 8,
-          "auto-redirect": false
-        }, opts);
-        if (policyValid && activePolicy) {
-          if (IS_LOON) req.node = activePolicy;
-          else req.policy = activePolicy;
-        }
-        $httpClient[method](req, (err, resp, body) => {
-          if (err) return doneErr(err);
-          doneOk({
-            status: Number((resp && (resp.status || resp
-              .statusCode)) || 0),
-            headers: (resp && resp.headers) || {},
-            body: String(body || "")
-          });
-        });
-        return;
-      }
-
-      doneErr("No HTTP client");
-    });
-  }
-
-  async function safeHttpCall(opts) {
-    if (!policyValid || !activePolicy) return await httpCall(opts);
-    try {
-      return await httpCall(opts);
-    } catch (_) {
-      policyValid = false;
-      return await httpCall(opts);
-    }
-  }
-
-  // Google Translate single batch (joined with \r, <= 2000 URL-encoded chars)
-  async function googleTranslateChunk(lines) {
-    const cleanLines = lines.map((s) => s.replace(/\r/g, " ").replace(/\n/g,
-      " "));
-    const q = encodeURIComponent(cleanLines.join("\r"));
-    const sep = googleBaseUrl.includes("?") ? "&" : "?";
-    const url =
-      `${googleBaseUrl}${sep}client=gtx&dt=t&sl=auto&tl=${googleLang}&q=${q}`;
-    const res = await safeHttpCall({
-      method: "GET",
-      url,
-      headers: {
-        "Accept": "*/*",
-        "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15",
-        "Referer": "https://translate.google.com/"
-      }
-    });
-    if (res.status < 200 || res.status >= 300 || res.body.trimStart()
-      .startsWith("<") || res.body.includes("sorry/index")) {
-      throw new Error("Google HTTP " + res.status);
-    }
-    const parsed = JSON.parse(res.body);
-    let joined = "";
-    if (Array.isArray(parsed && parsed[0])) {
-      joined = parsed[0].map((seg) => (seg && seg[0]) || "").join("");
-    } else {
-      throw new Error("Google unexpected JSON");
-    }
-    const out = joined.split(/\r/).map((s) => s.trim());
-    if (out.length !== lines.length) {
-      throw new Error(
-        `Google count mismatch ${out.length}!=${lines.length}`);
-    }
-    return out;
-  }
-
-  async function translateViaGoogle(allLines) {
-    const batches = [];
-    let cur = [];
-    let curEncLen = 0;
-    for (const line of allLines) {
-      const encLen = encodeURIComponent(line).length + 3;
-      if (cur.length > 0 && (cur.length >= 25 || curEncLen + encLen >
-        1950)) {
-        batches.push(cur);
-        cur = [];
-        curEncLen = 0;
-      }
-      cur.push(line);
-      curEncLen += encLen;
-    }
-    if (cur.length > 0) batches.push(cur);
-
-    const results = new Array(batches.length);
-    let cursor = 0;
-    const workers = Array.from({
-      length: Math.min(4, batches.length)
-    }, async () => {
-      while (cursor < batches.length) {
-        if (Date.now() - START_MS > BUDGET_MS) throw new Error(
-          "Budget exceeded");
-        const idx = cursor++;
-        results[idx] = await googleTranslateChunk(batches[idx]);
-      }
-    });
-    await Promise.all(workers);
-    return results.flat();
-  }
-
-  // Microsoft Edge 1-step no-auth batch (POST JSON array of strings)
-  async function edgeTranslateChunk(lines) {
-    const res = await safeHttpCall({
-      method: "POST",
-      url: edgeBaseUrl,
-      headers: {
-        "Accept": "*/*",
-        "Content-Type": "application/json; charset=utf-8",
-        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0"
-      },
-      body: JSON.stringify(lines)
-    });
-    if (res.status < 200 || res.status >= 300 || res.body.trimStart()
-      .startsWith("<")) {
-      throw new Error("Edge HTTP " + res.status);
-    }
-    const parsed = JSON.parse(res.body || "[]");
-    if (!Array.isArray(parsed) || parsed.length !== lines.length) {
-      throw new Error("Edge count mismatch");
-    }
-    return parsed.map((item) => String((item && item.translations && item
-      .translations[0] && item.translations[0].text) || "").trim());
-  }
-
-  async function translateViaEdge(allLines) {
-    const batches = [];
-    let cur = [];
-    let curChars = 0;
-    for (const line of allLines) {
-      if (cur.length > 0 && (cur.length >= 55 || curChars + line.length >
-          3600)) {
-        batches.push(cur);
-        cur = [];
-        curChars = 0;
-      }
-      cur.push(line);
-      curChars += line.length;
-    }
-    if (cur.length > 0) batches.push(cur);
-    const parts = await Promise.all(batches.map((b) => edgeTranslateChunk(
-      b)));
-    return parts.flat();
-  }
-
-  // Deduplicate identical lines (e.g. responsive iPad/iPhone magazine TOC components) before calling translation API
-  const uniqueLines = [];
-  const uniqueIndexMap = new Map();
-  const rowToUniqueIdx = new Array(plainRows.length);
-  for (let i = 0; i < plainRows.length; i++) {
-    const s = plainRows[i];
-    let uIdx = uniqueIndexMap.get(s);
-    if (uIdx === undefined) {
-      uIdx = uniqueLines.length;
-      uniqueIndexMap.set(s, uIdx);
-      uniqueLines.push(s);
-    }
-    rowToUniqueIdx[i] = uIdx;
-  }
-
-  (async () => {
-    if (activePolicy && !IS_LOON && !IS_QX) {
-      activePolicy = await calibratePolicy(activePolicy);
-    }
-
-    let uniqueZh = null;
-    let provider = "";
-
-    if (args.engine === "google") {
-      try {
-        uniqueZh = await translateViaGoogle(uniqueLines);
-        provider = "google";
-      } catch (_) {
-        uniqueZh = await translateViaEdge(uniqueLines);
-        provider = "microsoft-fallback";
-      }
-    } else {
-      try {
-        uniqueZh = await translateViaEdge(uniqueLines);
-        provider = "microsoft";
-      } catch (_) {
-        uniqueZh = await translateViaGoogle(uniqueLines);
-        provider = "google-fallback";
-      }
-    }
-
-    if (!Array.isArray(uniqueZh) || uniqueZh.length !== uniqueLines
-      .length) {
-      return adCleanedCount > 0 ? emitUpdatedDoc("ads-only", 0, targets
-        .length) : $done({});
-    }
-
-    const zhRows = rowToUniqueIdx.map((uIdx) => uniqueZh[uIdx]);
-    saveCacheEntry(articleId, contentHash, zhRows);
-    return applyTranslationsAndFinish(zhRows, provider);
-  })().catch(() => {
-    if (adCleanedCount > 0) emitUpdatedDoc("ads-only", 0, targets.length);
-    else $done({});
-  });
-})();

```
</details>
- 原始 res/source/Hey-sayiwanna/js/AppleNewsBilingual.v4.js · 新增成功
- 处理 res/parsed/Hey-sayiwanna/js/AppleNewsBilingual.v4.js · 新增成功
- 原始 res/source/RuCu6/config/amap.lpx · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -12,45 +12,44 @@
 [Rewrite]
 # 此条可以屏蔽首次进入的天气动效图层 但是会导致足迹不显示地图数据
 #^https:\/\/mps\.amap\.com\/ws\/mps\/scene\? reject-dict
-
 # 导航详情页 - 路线规划、地点详情页、搜索详情页、导航结束页
-request if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/shield\/search\/new_hotword\?/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/faas\/amap-navigation\/card-service-(?:car-end|route-plan)/i then reject_dict(200)
+request if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/shield\/search\/new_hotword\?/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/shield\/search_poi\/tips_adv\?/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/oss\.amap\.com\/ws\/banner\/lists\/\?/i then reject_dict(200)
 response if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/shield\/search_business\/process\/marketingOperationStructured\?/i then response.json.delete([`data.commonMaterial`, `data.tipsOperationLocation`, `data.resourcePlacement`])
 response if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/shield\/search_poi\/homepage\?/i then response.json.delete(`history_tags`)
 
+# 打车页 - 红点角标、弹窗、天气图标、推广卡片
+request if ${url} ~= /^https:\/\/m5-zb\.amap\.com\/ws\/boss\/(?:order\/car\/(?:feedback\/get_card_questions|feedback\/viptips|king_toolbox_car_bubble|remark\/satisfactionConf|rights_information)|tips\/onscene_visual_optimization)/i then reject_dict(200)
+request if ${url} ~= /^https:\/\/m5-zb\.amap\.com\/ws\/boss\/(?:pay\/web\/paySuccess\/info\/request|transportation\/diversion\/resource\/driving)/i then reject_dict(200)
+request if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/c3frontend\/af-comment\/contentNearbyCard\?/i then reject_dict(200)
+response if ${url} ~= /^https:\/\/m5-zb\.amap\.com\/ws\/sharedtrip\/taxi\/order_detail_car_tips\?/i then response.json.delete(`data.carTips.data.popupInfo`)
+
 # 首页 - 推广卡片、红点角标、右上角动图、搜索框热词、左下角天气、消息横幅
 request if ${url} ~= /^https:\/\/ai\.amap\.com\/v1\/ai_rec\//i then reject_dict(200)
+request if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/(?:mapapi\/hint_text\/offline_data|message\/notice\/list|shield\/search\/new_hotword)/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/aos\/main\/page\/product\/list\?/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/faas\/amap-navigation\/(?:main-page-assets|main-page-location|ridewalk-end-fc|usr-profile-fc\/homeV2)/i then reject_dict(200)
-request if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/(?:mapapi\/hint_text\/offline_data|message\/notice\/list|shield\/search\/new_hotword)/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/shield\/scene\/recommend\?/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/valueadded\/weather\/v2\?/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/sns\.amap\.com\/ws\/msgbox\/pull_mp\?/i then reject_dict(200)
 
-# 打车页 - 红点角标、弹窗、天气图标、推广卡片
-request if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/c3frontend\/af-comment\/contentNearbyCard\?/i then reject_dict(200)
-request if ${url} ~= /^https:\/\/m5-zb\.amap\.com\/ws\/boss\/(?:order\/car\/(?:feedback\/get_card_questions|feedback\/viptips|king_toolbox_car_bubble|remark\/satisfactionConf|rights_information)|tips\/onscene_visual_optimization)/i then reject_dict(200)
-request if ${url} ~= /^https:\/\/m5-zb\.amap\.com\/ws\/boss\/(?:pay\/web\/paySuccess\/info\/request|transportation\/diversion\/resource\/driving)/i then reject_dict(200)
-response if ${url} ~= /^https:\/\/m5-zb\.amap\.com\/ws\/sharedtrip\/taxi\/order_detail_car_tips\?/i then response.json.delete(`data.carTips.data.popupInfo`)
-
 [Script]
+response if ${url} ~= /^https:\/\/(?:info|m5)\.amap\.com\/ws\/shield\/search\/(?:common\/coupon\/info|poi\/detail)/i then script("https://rucu6.pages.dev/Scripts/amap.js") with tag="移除导航详情页推广", requires_body=true
+response if ${url} ~= /^https:\/\/m5-zb\.amap\.com\/ws\/boss\/(?:car\/order\/content_info|order_web\/friendly_information)/i then script("https://rucu6.pages.dev/Scripts/amap.js") with tag="移除打车页推广卡片、弹窗", requires_body=true
+response if ${url} ~= /^https:\/\/m5-zb\.amap\.com\/ws\/promotion-web\/resource(\/home)?\?/i then script("https://rucu6.pages.dev/Scripts/amap.js") with tag="移除打车页红点角标、天气图标", requires_body=true
 response if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/aos\/perception\/publicTravel\/beforeNavi\?/i then script("https://rucu6.pages.dev/Scripts/amap.js") with tag="移除路线规划推广", requires_body=true
 response if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/bus\/plan\/integrate\?/i then script("https://rucu6.pages.dev/Scripts/amap.js") with tag="移除路线规划、导航结束页推广", requires_body=true
 response if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/c3frontend\/(?:af-(?:hotel|launch)\/page\/main|af-nearby\/nearby)/i then script("https://rucu6.pages.dev/Scripts/amap.js") with tag="移除导航详情页底部酒店、处理附近页", requires_body=true
-response if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/perception\/drive\/(?:routeInfo|routePlan)/i then script("https://rucu6.pages.dev/Scripts/amap.js") with tag="移除路线规划推广", requires_body=true
-response if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/shield\/search_bff\/hotword\?/i then script("https://rucu6.pages.dev/Scripts/amap.js") with tag="移除搜索栏推广", requires_body=true
-response if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/shield\/search_poi\/(?:mps|search\/sp|sug|tips_operation_location)/i then script("https://rucu6.pages.dev/Scripts/amap.js") with tag="移除搜索详情页推广", requires_body=true
 response if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/faas\/amap-navigation\/(?:card-service-plan-home|main-page)/i then script("https://rucu6.pages.dev/Scripts/amap.js") with tag="移除首页推广", requires_body=true
-response if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/shield\/frogserver\/aocs\/updatable\/1\?/i then script("https://rucu6.pages.dev/Scripts/amap.js") with tag="移除首页推广", requires_body=true
+response if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/perception\/drive\/(?:routeInfo|routePlan)/i then script("https://rucu6.pages.dev/Scripts/amap.js") with tag="移除路线规划推广", requires_body=true
 response if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/shield\/dsp\/profile\/index\/nodefaasv3\?/i then script("https://rucu6.pages.dev/Scripts/amap.js") with tag="移除我的页面推广", requires_body=true
+response if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/shield\/frogserver\/aocs\/updatable\/1\?/i then script("https://rucu6.pages.dev/Scripts/amap.js") with tag="移除首页推广", requires_body=true
 response if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/shield\/search\/nearbyrec_smart\?/i then script("https://rucu6.pages.dev/Scripts/amap.js") with tag="移除附近页推广", requires_body=true
+response if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/shield\/search_bff\/hotword\?/i then script("https://rucu6.pages.dev/Scripts/amap.js") with tag="移除搜索栏推广", requires_body=true
+response if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/shield\/search_poi\/(?:mps|search\/sp|sug|tips_operation_location)/i then script("https://rucu6.pages.dev/Scripts/amap.js") with tag="移除搜索详情页推广", requires_body=true
 response if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/valueadded\/alimama\/splash_screen\?/i then script("https://rucu6.pages.dev/Scripts/amap.js") with tag="移除开屏广告", requires_body=true
-response if ${url} ~= /^https:\/\/m5-zb\.amap\.com\/ws\/boss\/(?:car\/order\/content_info|order_web\/friendly_information)/i then script("https://rucu6.pages.dev/Scripts/amap.js") with tag="移除打车页推广卡片、弹窗", requires_body=true
-response if ${url} ~= /^https:\/\/m5-zb\.amap\.com\/ws\/promotion-web\/resource(\/home)?\?/i then script("https://rucu6.pages.dev/Scripts/amap.js") with tag="移除打车页红点角标、天气图标", requires_body=true
-response if ${url} ~= /^https:\/\/(?:info|m5)\.amap\.com\/ws\/shield\/search\/(?:common\/coupon\/info|poi\/detail)/i then script("https://rucu6.pages.dev/Scripts/amap.js") with tag="移除导航详情页推广", requires_body=true
 
 [MITM]
 hostname=*.amap.com

```
</details>
- 处理 res/parsed/RuCu6/config/amap.lpx · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -12,45 +12,44 @@
 [Rewrite]
 # 此条可以屏蔽首次进入的天气动效图层 但是会导致足迹不显示地图数据
 #^https:\/\/mps\.amap\.com\/ws\/mps\/scene\? reject-dict
-
 # 导航详情页 - 路线规划、地点详情页、搜索详情页、导航结束页
-request if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/shield\/search\/new_hotword\?/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/faas\/amap-navigation\/card-service-(?:car-end|route-plan)/i then reject_dict(200)
+request if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/shield\/search\/new_hotword\?/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/shield\/search_poi\/tips_adv\?/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/oss\.amap\.com\/ws\/banner\/lists\/\?/i then reject_dict(200)
 response if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/shield\/search_business\/process\/marketingOperationStructured\?/i then response.json.delete([`data.commonMaterial`, `data.tipsOperationLocation`, `data.resourcePlacement`])
 response if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/shield\/search_poi\/homepage\?/i then response.json.delete(`history_tags`)
 
+# 打车页 - 红点角标、弹窗、天气图标、推广卡片
+request if ${url} ~= /^https:\/\/m5-zb\.amap\.com\/ws\/boss\/(?:order\/car\/(?:feedback\/get_card_questions|feedback\/viptips|king_toolbox_car_bubble|remark\/satisfactionConf|rights_information)|tips\/onscene_visual_optimization)/i then reject_dict(200)
+request if ${url} ~= /^https:\/\/m5-zb\.amap\.com\/ws\/boss\/(?:pay\/web\/paySuccess\/info\/request|transportation\/diversion\/resource\/driving)/i then reject_dict(200)
+request if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/c3frontend\/af-comment\/contentNearbyCard\?/i then reject_dict(200)
+response if ${url} ~= /^https:\/\/m5-zb\.amap\.com\/ws\/sharedtrip\/taxi\/order_detail_car_tips\?/i then response.json.delete(`data.carTips.data.popupInfo`)
+
 # 首页 - 推广卡片、红点角标、右上角动图、搜索框热词、左下角天气、消息横幅
 request if ${url} ~= /^https:\/\/ai\.amap\.com\/v1\/ai_rec\//i then reject_dict(200)
+request if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/(?:mapapi\/hint_text\/offline_data|message\/notice\/list|shield\/search\/new_hotword)/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/aos\/main\/page\/product\/list\?/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/faas\/amap-navigation\/(?:main-page-assets|main-page-location|ridewalk-end-fc|usr-profile-fc\/homeV2)/i then reject_dict(200)
-request if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/(?:mapapi\/hint_text\/offline_data|message\/notice\/list|shield\/search\/new_hotword)/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/shield\/scene\/recommend\?/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/valueadded\/weather\/v2\?/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/sns\.amap\.com\/ws\/msgbox\/pull_mp\?/i then reject_dict(200)
 
-# 打车页 - 红点角标、弹窗、天气图标、推广卡片
-request if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/c3frontend\/af-comment\/contentNearbyCard\?/i then reject_dict(200)
-request if ${url} ~= /^https:\/\/m5-zb\.amap\.com\/ws\/boss\/(?:order\/car\/(?:feedback\/get_card_questions|feedback\/viptips|king_toolbox_car_bubble|remark\/satisfactionConf|rights_information)|tips\/onscene_visual_optimization)/i then reject_dict(200)
-request if ${url} ~= /^https:\/\/m5-zb\.amap\.com\/ws\/boss\/(?:pay\/web\/paySuccess\/info\/request|transportation\/diversion\/resource\/driving)/i then reject_dict(200)
-response if ${url} ~= /^https:\/\/m5-zb\.amap\.com\/ws\/sharedtrip\/taxi\/order_detail_car_tips\?/i then response.json.delete(`data.carTips.data.popupInfo`)
-
 [Script]
+response if ${url} ~= /^https:\/\/(?:info|m5)\.amap\.com\/ws\/shield\/search\/(?:common\/coupon\/info|poi\/detail)/i then script("https://rucu6.pages.dev/Scripts/amap.js") with tag="移除导航详情页推广", requires_body=true
+response if ${url} ~= /^https:\/\/m5-zb\.amap\.com\/ws\/boss\/(?:car\/order\/content_info|order_web\/friendly_information)/i then script("https://rucu6.pages.dev/Scripts/amap.js") with tag="移除打车页推广卡片、弹窗", requires_body=true
+response if ${url} ~= /^https:\/\/m5-zb\.amap\.com\/ws\/promotion-web\/resource(\/home)?\?/i then script("https://rucu6.pages.dev/Scripts/amap.js") with tag="移除打车页红点角标、天气图标", requires_body=true
 response if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/aos\/perception\/publicTravel\/beforeNavi\?/i then script("https://rucu6.pages.dev/Scripts/amap.js") with tag="移除路线规划推广", requires_body=true
 response if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/bus\/plan\/integrate\?/i then script("https://rucu6.pages.dev/Scripts/amap.js") with tag="移除路线规划、导航结束页推广", requires_body=true
 response if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/c3frontend\/(?:af-(?:hotel|launch)\/page\/main|af-nearby\/nearby)/i then script("https://rucu6.pages.dev/Scripts/amap.js") with tag="移除导航详情页底部酒店、处理附近页", requires_body=true
-response if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/perception\/drive\/(?:routeInfo|routePlan)/i then script("https://rucu6.pages.dev/Scripts/amap.js") with tag="移除路线规划推广", requires_body=true
-response if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/shield\/search_bff\/hotword\?/i then script("https://rucu6.pages.dev/Scripts/amap.js") with tag="移除搜索栏推广", requires_body=true
-response if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/shield\/search_poi\/(?:mps|search\/sp|sug|tips_operation_location)/i then script("https://rucu6.pages.dev/Scripts/amap.js") with tag="移除搜索详情页推广", requires_body=true
 response if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/faas\/amap-navigation\/(?:card-service-plan-home|main-page)/i then script("https://rucu6.pages.dev/Scripts/amap.js") with tag="移除首页推广", requires_body=true
-response if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/shield\/frogserver\/aocs\/updatable\/1\?/i then script("https://rucu6.pages.dev/Scripts/amap.js") with tag="移除首页推广", requires_body=true
+response if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/perception\/drive\/(?:routeInfo|routePlan)/i then script("https://rucu6.pages.dev/Scripts/amap.js") with tag="移除路线规划推广", requires_body=true
 response if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/shield\/dsp\/profile\/index\/nodefaasv3\?/i then script("https://rucu6.pages.dev/Scripts/amap.js") with tag="移除我的页面推广", requires_body=true
+response if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/shield\/frogserver\/aocs\/updatable\/1\?/i then script("https://rucu6.pages.dev/Scripts/amap.js") with tag="移除首页推广", requires_body=true
 response if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/shield\/search\/nearbyrec_smart\?/i then script("https://rucu6.pages.dev/Scripts/amap.js") with tag="移除附近页推广", requires_body=true
+response if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/shield\/search_bff\/hotword\?/i then script("https://rucu6.pages.dev/Scripts/amap.js") with tag="移除搜索栏推广", requires_body=true
+response if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/shield\/search_poi\/(?:mps|search\/sp|sug|tips_operation_location)/i then script("https://rucu6.pages.dev/Scripts/amap.js") with tag="移除搜索详情页推广", requires_body=true
 response if ${url} ~= /^https:\/\/m5\.amap\.com\/ws\/valueadded\/alimama\/splash_screen\?/i then script("https://rucu6.pages.dev/Scripts/amap.js") with tag="移除开屏广告", requires_body=true
-response if ${url} ~= /^https:\/\/m5-zb\.amap\.com\/ws\/boss\/(?:car\/order\/content_info|order_web\/friendly_information)/i then script("https://rucu6.pages.dev/Scripts/amap.js") with tag="移除打车页推广卡片、弹窗", requires_body=true
-response if ${url} ~= /^https:\/\/m5-zb\.amap\.com\/ws\/promotion-web\/resource(\/home)?\?/i then script("https://rucu6.pages.dev/Scripts/amap.js") with tag="移除打车页红点角标、天气图标", requires_body=true
-response if ${url} ~= /^https:\/\/(?:info|m5)\.amap\.com\/ws\/shield\/search\/(?:common\/coupon\/info|poi\/detail)/i then script("https://rucu6.pages.dev/Scripts/amap.js") with tag="移除导航详情页推广", requires_body=true
 
 [MITM]
 hostname=*.amap.com

```
</details>
- 原始 res/source/RuCu6/config/bilibili.lpx · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -42,59 +42,61 @@
 URL-REGEX, "^http:\/\/[\d\.]+:8000\/v1\/resource\/\w{32}-1-SPLASH", REJECT-VIDEO-NO-DROP
 
 [Rewrite]
-# DNS
-response if ${url} ~= /^http:\/\/[^?]+\/resolve\?host=(ap[ip]\.bilibili\.com|grpc\.biliapi\.net|api\.live\.bilibili\.com)/i then response.json.jq(`.dns[]? |= (.ips = [] | .ttl = 86400)`)
+# 哔哩哔哩漫画 广告
+response if ${url} ~= /^https:\/\/manga\.bilibili\.com\/twirp\/comic\.v1\.(?:Comic\/AppInit|Home\/HomeFeed)\?/i then response.json.jq(`.data as $data | .data[("activity_tab", "flash", "operate") | select($data[.])]=null | if .data.feeds then .data.feeds |= map(select(.type | IN(15, 30) | not)) end`)
+
+# 哔哩哔哩漫画 开屏 && 底栏广告
+response if ${url} ~= /^https:\/\/manga\.bilibili\.com\/twirp\/comic\.v1\.Comic\/(?:Flash|ListFlash|GetActivityTab|GetBubbles)/i then response.body.mock("text", `{"code":0,"msg":"","data":null}`)
 
 # 播放页开通会员的横幅
-response if ${url} ~= /^https:\/\/api\.bilibili\.com\/pgc\/activity\/deliver\/material\/receive\?/i then response.body.mock("text", `{"code":0,"data":{"closeType":"close_win","container":[],"showTime":""},"message":"success"}`, 200)
 response if ${url} ~= /^https:\/\/api\.bilibili\.com\/(?:pgc\/page\/channel|ogv\/page\/v2\/(?:bangumi|cinema))\?/ then response.json.jq(`.data.modules |= map(select(.type | IN("TIP", "TIP_V2") | not) | if .type == "BANNER" then .module_data.items |= map(select(.url | startswith("https://www.bilibili.com/blackboard/era/") | not)) else . end)`)
+response if ${url} ~= /^https:\/\/api\.bilibili\.com\/pgc\/activity\/deliver\/material\/receive\?/i then response.body.mock("text", `{"code":0,"data":{"closeType":"close_win","container":[],"showTime":""},"message":"success"}`, 200)
 response if ${url} ~= /^https:\/\/api\.bilibili\.com\/pgc\/view\/v2\/app\/season\?/i then response.json.jq(`del(.data.payment)`)
 
-# 直播间
-response if ${url} ~= /^https:\/\/api\.live\.bilibili\.com\/xlive\/(?:app-interface\/v2\/index\/feed|app-room\/v1\/index\/getInfoBy(?:Room|User))\?/i then response.json.jq(`.data |= (del(.play_together_info, .play_together_info_v2, .activity_banner_info) | if .big_card_info then .big_card_info = null end | if .function_card then .function_card[] = null end | if .new_tab_info.outer_list then .new_tab_info.outer_list |= map(select(.biz_id != 33)) end | if .new_tab_info.candidate_list and .new_tab_info.v2_outer_list then .new_tab_info.candidate_list |= map(select(.biz_id | IN(33, 36, 162, 186) | not)) | .new_tab_info.v2_outer_list |= map(if .indices then .indices |= map(select(IN(33, 36, 162, 186) | not)) else . end) end | if .card_list then .card_list |= map(select(.card_type | IN("banner_v2", "activity_card_v1") | not)) end | reduce ([["show_reserve_status"], false], [["reserve_info", "show_reserve_status"], false], [["shopping_info", "is_show"], 0]) as [$path, $value] (.; if getpath($path) then setpath($path; $value) end))`)
+# 大会员广告
+request if ${url} ~= /^https:\/\/api\.bilibili\.com\/x\/vip\/ads\/materials\?/i then reject_dict(200)
+
+# DNS
+response if ${url} ~= /^http:\/\/[^?]+\/resolve\?host=(ap[ip]\.bilibili\.com|grpc\.biliapi\.net|api\.live\.bilibili\.com)/i then response.json.jq(`.dns[]? |= (.ips = [] | .ttl = 86400)`)
+
+# IP请求、地理位置请求
+request if ${url} ~= /^https:\/\/api\.bilibili\.com\/x\/web-interface\/zone\?jsonp/i then reject_dict(200)
+request if ${url} ~= /^https:\/\/app\.bilibili\.com\/x\/resource\/ip/i then reject_dict(200)
 
 # 开屏广告
 request if ${url} ~= /^https:\/\/app\.bilibili\.com\/x\/resource\/peak\/download/i then reject_dict(200)
-#response if ${url} ~= /^https:\/\/app\.bilibili\.com\/x\/v2\/splash\/list\?/i then response.body.mock("text", `OK`, 200)
 #response if ${url} ~= /^https:\/\/app\.bilibili\.com\/x\/v2\/splash\/(show|event\/list2)\?/i then response.json.jq(`.data |= with_entries(if .key | IN("show", "event_list") then .value = [] else . end)`)
-
-# 屏蔽STUN
-response if ${url} ~= /^https:\/\/api\.bilibili\.com\/x\/pd-proxy\/tracker\?/ then response.json.jq(`.data[][]? = "stun.chat.bilibili.com:3478"`)
+#response if ${url} ~= /^https:\/\/app\.bilibili\.com\/x\/v2\/splash\/list\?/i then response.body.mock("text", `OK`, 200)
 
 # 满意度调研
 request if ${url} ~= /^https:\/\/api\.bilibili\.com\/x\/v2\/dm\/qoe\/show\?/i then reject_dict(200)
 
-# 大会员广告
-request if ${url} ~= /^https:\/\/api\.bilibili\.com\/x\/vip\/ads\/materials\?/i then reject_dict(200)
+# 屏蔽默认搜索框关键词
+response if ${url} ~= /^https:\/\/grpc\.biliapi\.net\/bilibili\.app\.interface\.v1\.Search\/DefaultWords$/ then response.body.mock("text", `AAAAACEaHeaQnOe0ouinhumikeOAgeeVquWJp+aIlnVw5Li7KAE=`, 200, true) | response.header.set("grpc-status", "0")
 
-# 直播广告
-request if ${url} ~= /^https:\/\/api\.live\.bilibili\.com\/xlive\/e-commerce-interface\/v1\/ecommerce-user\/get_shopping_info\?/i then reject_dict(200)
-response if ${url} ~= /^https:\/\/api\.live\.bilibili\.com\/xlive\/open-interface\/v2\/tracker\/conf\?/ then response.json.jq(`.data.domains = ["wss://tracker.chat.bilibili.com"]`)
+# 屏蔽STUN
+response if ${url} ~= /^https:\/\/api\.bilibili\.com\/x\/pd-proxy\/tracker\?/ then response.json.jq(`.data[][]? = "stun.chat.bilibili.com:3478"`)
 
-# IP请求、地理位置请求
-request if ${url} ~= /^https:\/\/api\.bilibili\.com\/x\/web-interface\/zone\?jsonp/i then reject_dict(200)
-request if ${url} ~= /^https:\/\/app\.bilibili\.com\/x\/resource\/ip/i then reject_dict(200)
+# 青少年模式
+response if ${url} ~= /^https:\/\/grpc\.biliapi\.net\/bilibili\.app\.interface\.v1\.Teenagers\/ModeStatus$/ then response.body.mock("text", `AAAAABMKEQgCEgl0ZWVuYWdlcnMgAioA`, 200, true) | response.header.set("grpc-status", "0")
+
+# 视频暂停广告
+response if ${url} ~= /^https:\/\/grpc\.biliapi\.net\/bilibili\.app\.(?:view\.v1\.View\/TFInfo|viewunite\.v1\.View\/(?:PlayPause|ViewEndPage))$/ then response.body.mock("text", `AAAAAAA=`, 200, true) | response.header.set("grpc-status", "0")
 
 # 首页标签栏热更新
 request if ${url} ~= /^https:\/\/app\.bilibili\.com\/x\/resource\/patch\/tab(\/v2)?\?/i then reject_dict(200)
 
-# 移除皮肤推送
-response if ${url} ~= /^https:\/\/app\.bilibili\.com\/x\/resource\/show\/skin\?/i then response.json.delete(`data.common_equip`)
-
-# 移除右上角活动入口
-response if ${url} ~= /^https:\/\/app\.bilibili\.com\/x\/resource\/top\/activity\?/i then response.body.mock("text", `{"code":-404,"message":"啥都木有","ttl":1,"data":null}`, 200)
-
 # 搜索框填充词
 response if ${url} ~= /^https:\/\/app\.bilibili\.com\/x\/v2\/search\/square\?/i then response.body.mock("text", `{"code":0,"message":"0","ttl":1,"data":{"type":"history","title":"搜索历史","search_hotword_revision":2}}`, 200)
 
-# 屏蔽默认搜索框关键词
-response if ${url} ~= /^https:\/\/grpc\.biliapi\.net\/bilibili\.app\.interface\.v1\.Search\/DefaultWords$/ then response.body.mock("text", `AAAAACEaHeaQnOe0ouinhumikeOAgeeVquWJp+aIlnVw5Li7KAE=`, 200, true) | response.header.set("grpc-status", "0")
+# 移除皮肤推送
+response if ${url} ~= /^https:\/\/app\.bilibili\.com\/x\/resource\/show\/skin\?/i then response.json.delete(`data.common_equip`)
 
-# 青少年模式
-response if ${url} ~= /^https:\/\/grpc\.biliapi\.net\/bilibili\.app\.interface\.v1\.Teenagers\/ModeStatus$/ then response.body.mock("text", `AAAAABMKEQgCEgl0ZWVuYWdlcnMgAioA`, 200, true) | response.header.set("grpc-status", "0")
+# 移除视频链接跟踪参数
+request if ${url} ~= /(^https:\/\/(?:www|m)\.bilibili\.com\/video\/(?:BV\w{10}|av\d{9}))(?:\/?\?.*)/i as urlMatch then redirect(302, "${urlMatch.1}")
 
-# 视频暂停广告
-response if ${url} ~= /^https:\/\/grpc\.biliapi\.net\/bilibili\.app\.(?:view\.v1\.View\/TFInfo|viewunite\.v1\.View\/(?:PlayPause|ViewEndPage))$/ then response.body.mock("text", `AAAAAAA=`, 200, true) | response.header.set("grpc-status", "0")
+# 移除右上角活动入口
+response if ${url} ~= /^https:\/\/app\.bilibili\.com\/x\/resource\/top\/activity\?/i then response.body.mock("text", `{"code":-404,"message":"啥都木有","ttl":1,"data":null}`, 200)
 
 # 移除直播间链接跟踪参数
 request if ${url} ~= /(^https:\/\/live\.bilibili\.com\/\d+)(?:\/?\?.*)/i as urlMatch then redirect(302, "${urlMatch.1}")
@@ -102,28 +104,25 @@
 # 移除直播间游戏推广
 request if ${url} ~= /^https:\/\/line3-h5-mobile-api\.biligame\.com\/game\/live\/large_card_material\?/i then reject_dict(200)
 
-# 移除视频链接跟踪参数
-request if ${url} ~= /(^https:\/\/(?:www|m)\.bilibili\.com\/video\/(?:BV\w{10}|av\d{9}))(?:\/?\?.*)/i as urlMatch then redirect(302, "${urlMatch.1}")
-
-# 哔哩哔哩漫画 开屏 && 底栏广告
-response if ${url} ~= /^https:\/\/manga\.bilibili\.com\/twirp\/comic\.v1\.Comic\/(?:Flash|ListFlash|GetActivityTab|GetBubbles)/i then response.body.mock("text", `{"code":0,"msg":"","data":null}`)
+# 直播广告
+request if ${url} ~= /^https:\/\/api\.live\.bilibili\.com\/xlive\/e-commerce-interface\/v1\/ecommerce-user\/get_shopping_info\?/i then reject_dict(200)
+response if ${url} ~= /^https:\/\/api\.live\.bilibili\.com\/xlive\/open-interface\/v2\/tracker\/conf\?/ then response.json.jq(`.data.domains = ["wss://tracker.chat.bilibili.com"]`)
 
-# 哔哩哔哩漫画 广告
-response if ${url} ~= /^https:\/\/manga\.bilibili\.com\/twirp\/comic\.v1\.(?:Comic\/AppInit|Home\/HomeFeed)\?/i then response.json.jq(`.data as $data | .data[("activity_tab", "flash", "operate") | select($data[.])]=null | if .data.feeds then .data.feeds |= map(select(.type | IN(15, 30) | not)) end`)
+# 直播间
+response if ${url} ~= /^https:\/\/api\.live\.bilibili\.com\/xlive\/(?:app-interface\/v2\/index\/feed|app-room\/v1\/index\/getInfoBy(?:Room|User))\?/i then response.json.jq(`.data |= (del(.play_together_info, .play_together_info_v2, .activity_banner_info) | if .big_card_info then .big_card_info = null end | if .function_card then .function_card[] = null end | if .new_tab_info.outer_list then .new_tab_info.outer_list |= map(select(.biz_id != 33)) end | if .new_tab_info.candidate_list and .new_tab_info.v2_outer_list then .new_tab_info.candidate_list |= map(select(.biz_id | IN(33, 36, 162, 186) | not)) | .new_tab_info.v2_outer_list |= map(if .indices then .indices |= map(select(IN(33, 36, 162, 186) | not)) else . end) end | if .card_list then .card_list |= map(select(.card_type | IN("banner_v2", "activity_card_v1") | not)) end | reduce ([["show_reserve_status"], false], [["reserve_info", "show_reserve_status"], false], [["shopping_info", "is_show"], 0]) as [$path, $value] (.; if getpath($path) then setpath($path; $value) end))`)
 
 [Script]
 request if ${url} ~= /^https:\/\/(?:app\.bilibili\.com|grpc\.biliapi\.net)\/bilibili\.(?:app\.view(unite)?\.v1\.View\/ViewProgress|community\.service\.dm\.v1\.DM\/DmSegMobile)$/ then script("https://rucu6.pages.dev/Scripts/bilibili/request.js", {${bsbHost}, ${bsbPolicy}, ${logLevel}}) with enable=${bsb}, tag="bilibili_airborne", requires_body=true, binary_body_mode=true
-request if ${url} ~= /^https:\/\/grpc\.biliapi\.net\/bilibili\.(?:app\.viewunite\.v1\.View\/View|main\.community\.reply\.v1\.Reply\/MainList)$/ then script("https://rucu6.pages.dev/Scripts/bilibili/request.js", {${purifyComment}, ${optimizeCdn}, ${cdnHost}, ${logLevel}}) with enable=${optimizeRequest}, tag="bilibili_request", requires_body=true, binary_body_mode=true
-response if ${url} ~= /^https:\/\/(?:app\.bilibili\.com|grpc\.biliapi\.net)\/bilibili\.(?:app\.(?:dynamic\.v2\.Dynamic\/DynAll|playerunite\.v1\.Player\/PlayViewUnite|playurl\.v1\.PlayURL\/PlayView|show\.v1\.Popular\/Index|view(unite)?\.v1\.View\/(?:AIRelateAsync|RelatesFeed|View|ViewProgress))|community\.service\.dm\.v1\.DM\/DmView|main\.community\.reply\.v1\.Reply\/MainList|pgc\.gateway\.player\.v2\.PlayURL\/PlayView|polymer\.app\.search\.v1\.Search\/SearchAll)$/ then script("https://rucu6.pages.dev/Scripts/bilibili/response.js", {${displayUpList}, ${purifyComment}, ${bsb}, ${optimizeCdn}, ${cdnHost}, ${logLevel}}) with tag="bilibili_protobuf", requires_body=true, binary_body_mode=true
+request if ${url} ~= /^https:\/\/grpc\.biliapi\.net\/bilibili\.(?:app\.viewunite\.v1\.View\/View|main\.community\.reply\.v1\.Reply\/MainList)$/ then script("https://rucu6.pages.dev/Scripts/bilibili/request.js", {${optimizeCdn}, ${purifyComment}, ${cdnHost}, ${logLevel}}) with enable=${optimizeRequest}, tag="bilibili_request", requires_body=true, binary_body_mode=true
+response if ${url} ~= /^https:\/\/(?:app\.bilibili\.com|grpc\.biliapi\.net)\/bilibili\.(?:app\.(?:dynamic\.v2\.Dynamic\/DynAll|playerunite\.v1\.Player\/PlayViewUnite|playurl\.v1\.PlayURL\/PlayView|show\.v1\.Popular\/Index|view(unite)?\.v1\.View\/(?:AIRelateAsync|RelatesFeed|View|ViewProgress))|community\.service\.dm\.v1\.DM\/DmView|main\.community\.reply\.v1\.Reply\/MainList|pgc\.gateway\.player\.v2\.PlayURL\/PlayView|polymer\.app\.search\.v1\.Search\/SearchAll)$/ then script("https://rucu6.pages.dev/Scripts/bilibili/response.js", {${bsb}, ${optimizeCdn}, ${purifyComment}, ${cdnHost}, ${displayUpList}, ${logLevel}}) with tag="bilibili_protobuf", requires_body=true, binary_body_mode=true
 response if ${url} ~= /^https:\/\/(?:app\.bilibili\.com|grpc\.biliapi\.net)\/bilibili\.app\.(?:dynamic\.v2\.Dynamic\/Dyn(?:AllPersonal|Video(?:Personal)?)|interface\.v1\.History\/CursorV2)$/ then script("https://rucu6.pages.dev/Scripts/bilibili/response.js", {${cdnHost}, ${logLevel}}) with enable=${optimizeCdn}, tag="bilibili_cdn", requires_body=true, binary_body_mode=true
 
 # 以上为 Proto 处理, 以下为 JSON 处理
-
 response if ${url} ~= /^https:\/\/api\.bilibili\.com\/pgc\/page\/(?:bangumi|cinema\/tab)/i then script("https://rucu6.pages.dev/Scripts/bilibili/json.js") with tag="移除观影页广告", requires_body=true
-response if ${url} ~= /^https:\/\/app\.bilibili\.com\/x\/v2\/splash/i then script("https://rucu6.pages.dev/Scripts/bilibili/json.js") with tag="移除开屏广告", requires_body=true
 response if ${url} ~= /^https:\/\/app\.bilibili\.com\/x\/resource\/show\/tab\/v2\?/i then script("https://rucu6.pages.dev/Scripts/bilibili/json.js") with tag="精简首页顶部标签", requires_body=true
 response if ${url} ~= /^https:\/\/app\.bilibili\.com\/x\/v2\/account\/mine/i then script("https://rucu6.pages.dev/Scripts/bilibili/json.js") with tag="精简我的页面", requires_body=true
 response if ${url} ~= /^https:\/\/app\.bilibili\.com\/x\/v2\/feed\/index/i then script("https://rucu6.pages.dev/Scripts/bilibili/json.js", {${optimizeCdn}, ${cdnHost}}) with tag="移除首页推荐广告", requires_body=true
+response if ${url} ~= /^https:\/\/app\.bilibili\.com\/x\/v2\/splash/i then script("https://rucu6.pages.dev/Scripts/bilibili/json.js") with tag="移除开屏广告", requires_body=true
 
 [MITM]
 hostname=*live.bilibili.com, *api.biligame.com, ap?.bilibili.com, grpc.biliapi.net, m.bilibili.com, manga.bilibili.com, www.bilibili.com

```
</details>
- 处理 res/parsed/RuCu6/config/bilibili.lpx · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -42,59 +42,61 @@
 URL-REGEX, "^http:\/\/[\d\.]+:8000\/v1\/resource\/\w{32}-1-SPLASH", REJECT-VIDEO-NO-DROP
 
 [Rewrite]
-# DNS
-response if ${url} ~= /^http:\/\/[^?]+\/resolve\?host=(ap[ip]\.bilibili\.com|grpc\.biliapi\.net|api\.live\.bilibili\.com)/i then response.json.jq(`.dns[]? |= (.ips = [] | .ttl = 86400)`)
+# 哔哩哔哩漫画 广告
+response if ${url} ~= /^https:\/\/manga\.bilibili\.com\/twirp\/comic\.v1\.(?:Comic\/AppInit|Home\/HomeFeed)\?/i then response.json.jq(`.data as $data | .data[("activity_tab", "flash", "operate") | select($data[.])]=null | if .data.feeds then .data.feeds |= map(select(.type | IN(15, 30) | not)) end`)
+
+# 哔哩哔哩漫画 开屏 && 底栏广告
+response if ${url} ~= /^https:\/\/manga\.bilibili\.com\/twirp\/comic\.v1\.Comic\/(?:Flash|ListFlash|GetActivityTab|GetBubbles)/i then response.body.mock("text", `{"code":0,"msg":"","data":null}`)
 
 # 播放页开通会员的横幅
-response if ${url} ~= /^https:\/\/api\.bilibili\.com\/pgc\/activity\/deliver\/material\/receive\?/i then response.body.mock("text", `{"code":0,"data":{"closeType":"close_win","container":[],"showTime":""},"message":"success"}`, 200)
 response if ${url} ~= /^https:\/\/api\.bilibili\.com\/(?:pgc\/page\/channel|ogv\/page\/v2\/(?:bangumi|cinema))\?/ then response.json.jq(`.data.modules |= map(select(.type | IN("TIP", "TIP_V2") | not) | if .type == "BANNER" then .module_data.items |= map(select(.url | startswith("https://www.bilibili.com/blackboard/era/") | not)) else . end)`)
+response if ${url} ~= /^https:\/\/api\.bilibili\.com\/pgc\/activity\/deliver\/material\/receive\?/i then response.body.mock("text", `{"code":0,"data":{"closeType":"close_win","container":[],"showTime":""},"message":"success"}`, 200)
 response if ${url} ~= /^https:\/\/api\.bilibili\.com\/pgc\/view\/v2\/app\/season\?/i then response.json.jq(`del(.data.payment)`)
 
-# 直播间
-response if ${url} ~= /^https:\/\/api\.live\.bilibili\.com\/xlive\/(?:app-interface\/v2\/index\/feed|app-room\/v1\/index\/getInfoBy(?:Room|User))\?/i then response.json.jq(`.data |= (del(.play_together_info, .play_together_info_v2, .activity_banner_info) | if .big_card_info then .big_card_info = null end | if .function_card then .function_card[] = null end | if .new_tab_info.outer_list then .new_tab_info.outer_list |= map(select(.biz_id != 33)) end | if .new_tab_info.candidate_list and .new_tab_info.v2_outer_list then .new_tab_info.candidate_list |= map(select(.biz_id | IN(33, 36, 162, 186) | not)) | .new_tab_info.v2_outer_list |= map(if .indices then .indices |= map(select(IN(33, 36, 162, 186) | not)) else . end) end | if .card_list then .card_list |= map(select(.card_type | IN("banner_v2", "activity_card_v1") | not)) end | reduce ([["show_reserve_status"], false], [["reserve_info", "show_reserve_status"], false], [["shopping_info", "is_show"], 0]) as [$path, $value] (.; if getpath($path) then setpath($path; $value) end))`)
+# 大会员广告
+request if ${url} ~= /^https:\/\/api\.bilibili\.com\/x\/vip\/ads\/materials\?/i then reject_dict(200)
+
+# DNS
+response if ${url} ~= /^http:\/\/[^?]+\/resolve\?host=(ap[ip]\.bilibili\.com|grpc\.biliapi\.net|api\.live\.bilibili\.com)/i then response.json.jq(`.dns[]? |= (.ips = [] | .ttl = 86400)`)
+
+# IP请求、地理位置请求
+request if ${url} ~= /^https:\/\/api\.bilibili\.com\/x\/web-interface\/zone\?jsonp/i then reject_dict(200)
+request if ${url} ~= /^https:\/\/app\.bilibili\.com\/x\/resource\/ip/i then reject_dict(200)
 
 # 开屏广告
 request if ${url} ~= /^https:\/\/app\.bilibili\.com\/x\/resource\/peak\/download/i then reject_dict(200)
-#response if ${url} ~= /^https:\/\/app\.bilibili\.com\/x\/v2\/splash\/list\?/i then response.body.mock("text", `OK`, 200)
 #response if ${url} ~= /^https:\/\/app\.bilibili\.com\/x\/v2\/splash\/(show|event\/list2)\?/i then response.json.jq(`.data |= with_entries(if .key | IN("show", "event_list") then .value = [] else . end)`)
-
-# 屏蔽STUN
-response if ${url} ~= /^https:\/\/api\.bilibili\.com\/x\/pd-proxy\/tracker\?/ then response.json.jq(`.data[][]? = "stun.chat.bilibili.com:3478"`)
+#response if ${url} ~= /^https:\/\/app\.bilibili\.com\/x\/v2\/splash\/list\?/i then response.body.mock("text", `OK`, 200)
 
 # 满意度调研
 request if ${url} ~= /^https:\/\/api\.bilibili\.com\/x\/v2\/dm\/qoe\/show\?/i then reject_dict(200)
 
-# 大会员广告
-request if ${url} ~= /^https:\/\/api\.bilibili\.com\/x\/vip\/ads\/materials\?/i then reject_dict(200)
+# 屏蔽默认搜索框关键词
+response if ${url} ~= /^https:\/\/grpc\.biliapi\.net\/bilibili\.app\.interface\.v1\.Search\/DefaultWords$/ then response.body.mock("text", `AAAAACEaHeaQnOe0ouinhumikeOAgeeVquWJp+aIlnVw5Li7KAE=`, 200, true) | response.header.set("grpc-status", "0")
 
-# 直播广告
-request if ${url} ~= /^https:\/\/api\.live\.bilibili\.com\/xlive\/e-commerce-interface\/v1\/ecommerce-user\/get_shopping_info\?/i then reject_dict(200)
-response if ${url} ~= /^https:\/\/api\.live\.bilibili\.com\/xlive\/open-interface\/v2\/tracker\/conf\?/ then response.json.jq(`.data.domains = ["wss://tracker.chat.bilibili.com"]`)
+# 屏蔽STUN
+response if ${url} ~= /^https:\/\/api\.bilibili\.com\/x\/pd-proxy\/tracker\?/ then response.json.jq(`.data[][]? = "stun.chat.bilibili.com:3478"`)
 
-# IP请求、地理位置请求
-request if ${url} ~= /^https:\/\/api\.bilibili\.com\/x\/web-interface\/zone\?jsonp/i then reject_dict(200)
-request if ${url} ~= /^https:\/\/app\.bilibili\.com\/x\/resource\/ip/i then reject_dict(200)
+# 青少年模式
+response if ${url} ~= /^https:\/\/grpc\.biliapi\.net\/bilibili\.app\.interface\.v1\.Teenagers\/ModeStatus$/ then response.body.mock("text", `AAAAABMKEQgCEgl0ZWVuYWdlcnMgAioA`, 200, true) | response.header.set("grpc-status", "0")
+
+# 视频暂停广告
+response if ${url} ~= /^https:\/\/grpc\.biliapi\.net\/bilibili\.app\.(?:view\.v1\.View\/TFInfo|viewunite\.v1\.View\/(?:PlayPause|ViewEndPage))$/ then response.body.mock("text", `AAAAAAA=`, 200, true) | response.header.set("grpc-status", "0")
 
 # 首页标签栏热更新
 request if ${url} ~= /^https:\/\/app\.bilibili\.com\/x\/resource\/patch\/tab(\/v2)?\?/i then reject_dict(200)
 
-# 移除皮肤推送
-response if ${url} ~= /^https:\/\/app\.bilibili\.com\/x\/resource\/show\/skin\?/i then response.json.delete(`data.common_equip`)
-
-# 移除右上角活动入口
-response if ${url} ~= /^https:\/\/app\.bilibili\.com\/x\/resource\/top\/activity\?/i then response.body.mock("text", `{"code":-404,"message":"啥都木有","ttl":1,"data":null}`, 200)
-
 # 搜索框填充词
 response if ${url} ~= /^https:\/\/app\.bilibili\.com\/x\/v2\/search\/square\?/i then response.body.mock("text", `{"code":0,"message":"0","ttl":1,"data":{"type":"history","title":"搜索历史","search_hotword_revision":2}}`, 200)
 
-# 屏蔽默认搜索框关键词
-response if ${url} ~= /^https:\/\/grpc\.biliapi\.net\/bilibili\.app\.interface\.v1\.Search\/DefaultWords$/ then response.body.mock("text", `AAAAACEaHeaQnOe0ouinhumikeOAgeeVquWJp+aIlnVw5Li7KAE=`, 200, true) | response.header.set("grpc-status", "0")
+# 移除皮肤推送
+response if ${url} ~= /^https:\/\/app\.bilibili\.com\/x\/resource\/show\/skin\?/i then response.json.delete(`data.common_equip`)
 
-# 青少年模式
-response if ${url} ~= /^https:\/\/grpc\.biliapi\.net\/bilibili\.app\.interface\.v1\.Teenagers\/ModeStatus$/ then response.body.mock("text", `AAAAABMKEQgCEgl0ZWVuYWdlcnMgAioA`, 200, true) | response.header.set("grpc-status", "0")
+# 移除视频链接跟踪参数
+request if ${url} ~= /(^https:\/\/(?:www|m)\.bilibili\.com\/video\/(?:BV\w{10}|av\d{9}))(?:\/?\?.*)/i as urlMatch then redirect(302, "${urlMatch.1}")
 
-# 视频暂停广告
-response if ${url} ~= /^https:\/\/grpc\.biliapi\.net\/bilibili\.app\.(?:view\.v1\.View\/TFInfo|viewunite\.v1\.View\/(?:PlayPause|ViewEndPage))$/ then response.body.mock("text", `AAAAAAA=`, 200, true) | response.header.set("grpc-status", "0")
+# 移除右上角活动入口
+response if ${url} ~= /^https:\/\/app\.bilibili\.com\/x\/resource\/top\/activity\?/i then response.body.mock("text", `{"code":-404,"message":"啥都木有","ttl":1,"data":null}`, 200)
 
 # 移除直播间链接跟踪参数
 request if ${url} ~= /(^https:\/\/live\.bilibili\.com\/\d+)(?:\/?\?.*)/i as urlMatch then redirect(302, "${urlMatch.1}")
@@ -102,28 +104,25 @@
 # 移除直播间游戏推广
 request if ${url} ~= /^https:\/\/line3-h5-mobile-api\.biligame\.com\/game\/live\/large_card_material\?/i then reject_dict(200)
 
-# 移除视频链接跟踪参数
-request if ${url} ~= /(^https:\/\/(?:www|m)\.bilibili\.com\/video\/(?:BV\w{10}|av\d{9}))(?:\/?\?.*)/i as urlMatch then redirect(302, "${urlMatch.1}")
-
-# 哔哩哔哩漫画 开屏 && 底栏广告
-response if ${url} ~= /^https:\/\/manga\.bilibili\.com\/twirp\/comic\.v1\.Comic\/(?:Flash|ListFlash|GetActivityTab|GetBubbles)/i then response.body.mock("text", `{"code":0,"msg":"","data":null}`)
+# 直播广告
+request if ${url} ~= /^https:\/\/api\.live\.bilibili\.com\/xlive\/e-commerce-interface\/v1\/ecommerce-user\/get_shopping_info\?/i then reject_dict(200)
+response if ${url} ~= /^https:\/\/api\.live\.bilibili\.com\/xlive\/open-interface\/v2\/tracker\/conf\?/ then response.json.jq(`.data.domains = ["wss://tracker.chat.bilibili.com"]`)
 
-# 哔哩哔哩漫画 广告
-response if ${url} ~= /^https:\/\/manga\.bilibili\.com\/twirp\/comic\.v1\.(?:Comic\/AppInit|Home\/HomeFeed)\?/i then response.json.jq(`.data as $data | .data[("activity_tab", "flash", "operate") | select($data[.])]=null | if .data.feeds then .data.feeds |= map(select(.type | IN(15, 30) | not)) end`)
+# 直播间
+response if ${url} ~= /^https:\/\/api\.live\.bilibili\.com\/xlive\/(?:app-interface\/v2\/index\/feed|app-room\/v1\/index\/getInfoBy(?:Room|User))\?/i then response.json.jq(`.data |= (del(.play_together_info, .play_together_info_v2, .activity_banner_info) | if .big_card_info then .big_card_info = null end | if .function_card then .function_card[] = null end | if .new_tab_info.outer_list then .new_tab_info.outer_list |= map(select(.biz_id != 33)) end | if .new_tab_info.candidate_list and .new_tab_info.v2_outer_list then .new_tab_info.candidate_list |= map(select(.biz_id | IN(33, 36, 162, 186) | not)) | .new_tab_info.v2_outer_list |= map(if .indices then .indices |= map(select(IN(33, 36, 162, 186) | not)) else . end) end | if .card_list then .card_list |= map(select(.card_type | IN("banner_v2", "activity_card_v1") | not)) end | reduce ([["show_reserve_status"], false], [["reserve_info", "show_reserve_status"], false], [["shopping_info", "is_show"], 0]) as [$path, $value] (.; if getpath($path) then setpath($path; $value) end))`)
 
 [Script]
 request if ${url} ~= /^https:\/\/(?:app\.bilibili\.com|grpc\.biliapi\.net)\/bilibili\.(?:app\.view(unite)?\.v1\.View\/ViewProgress|community\.service\.dm\.v1\.DM\/DmSegMobile)$/ then script("https://rucu6.pages.dev/Scripts/bilibili/request.js", {${bsbHost}, ${bsbPolicy}, ${logLevel}}) with enable=${bsb}, tag="bilibili_airborne", requires_body=true, binary_body_mode=true
-request if ${url} ~= /^https:\/\/grpc\.biliapi\.net\/bilibili\.(?:app\.viewunite\.v1\.View\/View|main\.community\.reply\.v1\.Reply\/MainList)$/ then script("https://rucu6.pages.dev/Scripts/bilibili/request.js", {${purifyComment}, ${optimizeCdn}, ${cdnHost}, ${logLevel}}) with enable=${optimizeRequest}, tag="bilibili_request", requires_body=true, binary_body_mode=true
-response if ${url} ~= /^https:\/\/(?:app\.bilibili\.com|grpc\.biliapi\.net)\/bilibili\.(?:app\.(?:dynamic\.v2\.Dynamic\/DynAll|playerunite\.v1\.Player\/PlayViewUnite|playurl\.v1\.PlayURL\/PlayView|show\.v1\.Popular\/Index|view(unite)?\.v1\.View\/(?:AIRelateAsync|RelatesFeed|View|ViewProgress))|community\.service\.dm\.v1\.DM\/DmView|main\.community\.reply\.v1\.Reply\/MainList|pgc\.gateway\.player\.v2\.PlayURL\/PlayView|polymer\.app\.search\.v1\.Search\/SearchAll)$/ then script("https://rucu6.pages.dev/Scripts/bilibili/response.js", {${displayUpList}, ${purifyComment}, ${bsb}, ${optimizeCdn}, ${cdnHost}, ${logLevel}}) with tag="bilibili_protobuf", requires_body=true, binary_body_mode=true
+request if ${url} ~= /^https:\/\/grpc\.biliapi\.net\/bilibili\.(?:app\.viewunite\.v1\.View\/View|main\.community\.reply\.v1\.Reply\/MainList)$/ then script("https://rucu6.pages.dev/Scripts/bilibili/request.js", {${optimizeCdn}, ${purifyComment}, ${cdnHost}, ${logLevel}}) with enable=${optimizeRequest}, tag="bilibili_request", requires_body=true, binary_body_mode=true
+response if ${url} ~= /^https:\/\/(?:app\.bilibili\.com|grpc\.biliapi\.net)\/bilibili\.(?:app\.(?:dynamic\.v2\.Dynamic\/DynAll|playerunite\.v1\.Player\/PlayViewUnite|playurl\.v1\.PlayURL\/PlayView|show\.v1\.Popular\/Index|view(unite)?\.v1\.View\/(?:AIRelateAsync|RelatesFeed|View|ViewProgress))|community\.service\.dm\.v1\.DM\/DmView|main\.community\.reply\.v1\.Reply\/MainList|pgc\.gateway\.player\.v2\.PlayURL\/PlayView|polymer\.app\.search\.v1\.Search\/SearchAll)$/ then script("https://rucu6.pages.dev/Scripts/bilibili/response.js", {${bsb}, ${optimizeCdn}, ${purifyComment}, ${cdnHost}, ${displayUpList}, ${logLevel}}) with tag="bilibili_protobuf", requires_body=true, binary_body_mode=true
 response if ${url} ~= /^https:\/\/(?:app\.bilibili\.com|grpc\.biliapi\.net)\/bilibili\.app\.(?:dynamic\.v2\.Dynamic\/Dyn(?:AllPersonal|Video(?:Personal)?)|interface\.v1\.History\/CursorV2)$/ then script("https://rucu6.pages.dev/Scripts/bilibili/response.js", {${cdnHost}, ${logLevel}}) with enable=${optimizeCdn}, tag="bilibili_cdn", requires_body=true, binary_body_mode=true
 
 # 以上为 Proto 处理, 以下为 JSON 处理
-
 response if ${url} ~= /^https:\/\/api\.bilibili\.com\/pgc\/page\/(?:bangumi|cinema\/tab)/i then script("https://rucu6.pages.dev/Scripts/bilibili/json.js") with tag="移除观影页广告", requires_body=true
-response if ${url} ~= /^https:\/\/app\.bilibili\.com\/x\/v2\/splash/i then script("https://rucu6.pages.dev/Scripts/bilibili/json.js") with tag="移除开屏广告", requires_body=true
 response if ${url} ~= /^https:\/\/app\.bilibili\.com\/x\/resource\/show\/tab\/v2\?/i then script("https://rucu6.pages.dev/Scripts/bilibili/json.js") with tag="精简首页顶部标签", requires_body=true
 response if ${url} ~= /^https:\/\/app\.bilibili\.com\/x\/v2\/account\/mine/i then script("https://rucu6.pages.dev/Scripts/bilibili/json.js") with tag="精简我的页面", requires_body=true
 response if ${url} ~= /^https:\/\/app\.bilibili\.com\/x\/v2\/feed\/index/i then script("https://rucu6.pages.dev/Scripts/bilibili/json.js", {${optimizeCdn}, ${cdnHost}}) with tag="移除首页推荐广告", requires_body=true
+response if ${url} ~= /^https:\/\/app\.bilibili\.com\/x\/v2\/splash/i then script("https://rucu6.pages.dev/Scripts/bilibili/json.js") with tag="移除开屏广告", requires_body=true
 
 [MITM]
 hostname=*live.bilibili.com, *api.biligame.com, ap?.bilibili.com, grpc.biliapi.net, m.bilibili.com, manga.bilibili.com, www.bilibili.com

```
</details>
- 原始 res/source/RuCu6/config/cainiao.lpx · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -33,30 +33,30 @@
 # 底部发现页 - 角标
 ^https:\/\/cn-acs\.m\.cainiao\.com\/gw\/mtop\.cainiao\.app\.home\.tabbar\.marketing\.get\.cn reject-dict
 
+# 发现页 - 数字角标、裹裹券
+^https:\/\/cn-acs\.m\.cainiao\.com\/gw\/mtop\.com\.cainiao\.cnactivitycenter reject-dict
+^https:\/\/cn-acs\.m\.cainiao\.com\/gw\/mtop\.com\.cainiao\.cncreditmarket\.hit\.getactivityhit\.cn reject-dict
+^https:\/\/cn-acs\.m\.cainiao\.com\/gw\/mtop\.com\.cainiao\.longquan\.place\.getpageresourcecontent\.cn reject-dict
+
 # 首页 - 好物推荐、商品推广、底部标签页、快递详情页、问卷调查、主页图标
+^https:\/\/(?:cn-acs\.m|mtop-bff-mtop)\.cainiao\.com\/gw\/mtop\.cainiao\.nbpresentation\.(?:homepage\.merge|tabbar\.marketing)\.get\.cn reject-dict
+^https:\/\/(?:cn-acs\.m|netflow-mtop)\.cainiao\.com\/gw\/mtop\.cainiao\.guoguo\.nbnetflow\.ads\.(?:batch\.show\.v2|click\.reply|expose\.m?reply|index)\.cn reject-dict
 ^https:\/\/cn-acs\.m\.cainiao\.com\/gw\/mtop\.cainiao\.adkeyword\.get\.cn reject-dict
 ^https:\/\/cn-acs\.m\.cainiao\.com\/gw\/mtop\.cainiao\.cncommunity\.my\.station\.query\.cn reject-dict
 ^https:\/\/cn-acs\.m\.cainiao\.com\/gw\/mtop\.cainiao\.nbcps\.presentation\.fetch\.cn reject-dict
 ^https:\/\/cn-acs\.m\.cainiao\.com\/gw\/mtop\.cainiao\.nbmensa\.research\.researchservice\.(?:acquire|event|close)\.cn reject-dict
 ^https:\/\/cn-acs\.m\.cainiao\.com\/gw\/mtop\.cainiao\.nbopen\.miniapp\.recommend\.cpc\.cn reject-dict
-^https:\/\/(?:cn-acs\.m|netflow-mtop)\.cainiao\.com\/gw\/mtop\.cainiao\.guoguo\.nbnetflow\.ads\.(?:batch\.show\.v2|click\.reply|expose\.m?reply|index)\.cn reject-dict
-^https:\/\/(?:cn-acs\.m|mtop-bff-mtop)\.cainiao\.com\/gw\/mtop\.cainiao\.nbpresentation\.(?:homepage\.merge|tabbar\.marketing)\.get\.cn reject-dict
-
-# 发现页 - 数字角标、裹裹券
-^https:\/\/cn-acs\.m\.cainiao\.com\/gw\/mtop\.com\.cainiao\.cnactivitycenter reject-dict
-^https:\/\/cn-acs\.m\.cainiao\.com\/gw\/mtop\.com\.cainiao\.cncreditmarket\.hit\.getactivityhit\.cn reject-dict
-^https:\/\/cn-acs\.m\.cainiao\.com\/gw\/mtop\.com\.cainiao\.longquan\.place\.getpageresourcecontent\.cn reject-dict
 
 # 支付宝 - 菜鸟小程序
 ^https:\/\/guide-acs\.m\.taobao\.com\/gw\/mtop\.cainiao\.adx\.flyad\.getad reject-dict
 
 [Script]
+http-response ^https:\/\/(?:cn-acs\.m|netflow-mtop)\.cainiao\.com\/gw\/mtop\.cainiao\.guoguo\.nbnetflow\.ads\.m?show\.cn script-path=https://rucu6.pages.dev/Scripts/cainiao.js, requires-body=true, tag=移除首页推广
 http-response ^https:\/\/cn-acs\.m\.cainiao\.com\/gw\/mtop\.cainiao\.app\.e2e\.engine\.page\.fetch\.cn script-path=https://rucu6.pages.dev/Scripts/cainiao.js, requires-body=true, tag=移除新版我的页面推广
 http-response ^https:\/\/cn-acs\.m\.cainiao\.com\/gw\/mtop\.cainiao\.app\.mine\.main\.cn script-path=https://rucu6.pages.dev/Scripts/cainiao.js, requires-body=true, tag=移除我的页面推广
 http-response ^https:\/\/cn-acs\.m\.cainiao\.com\/gw\/mtop\.cainiao\.nbpresentation\.(?:pickup\.empty\.page|protocol\.homepage)\.get\.cn script-path=https://rucu6.pages.dev/Scripts/cainiao.js, requires-body=true, tag=移除主页图标
 http-response ^https:\/\/cn-acs\.m\.cainiao\.com\/gw\/mtop\.nbfriend\.message\.conversation\.list\.cn script-path=https://rucu6.pages.dev/Scripts/cainiao.js, requires-body=true, tag=移除消息中心推广
 http-response ^https:\/\/guide-acs\.m\.taobao\.com\/gw\/mtop\.cainiao\.guoguo\.nbnetflow\.ads\.mshow script-path=https://rucu6.pages.dev/Scripts/cainiao.js, requires-body=true, tag=移除支付宝菜鸟小程序推广
-http-response ^https:\/\/(?:cn-acs\.m|netflow-mtop)\.cainiao\.com\/gw\/mtop\.cainiao\.guoguo\.nbnetflow\.ads\.m?show\.cn script-path=https://rucu6.pages.dev/Scripts/cainiao.js, requires-body=true, tag=移除首页推广
 
 [MITM]
 hostname=*-mtop.cainiao.com, cn-acs.m.cainiao.com, guide-acs.m.taobao.com

```
</details>
- 处理 res/parsed/RuCu6/config/cainiao.lpx · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -33,30 +33,30 @@
 # 底部发现页 - 角标
 ^https:\/\/cn-acs\.m\.cainiao\.com\/gw\/mtop\.cainiao\.app\.home\.tabbar\.marketing\.get\.cn reject-dict
 
+# 发现页 - 数字角标、裹裹券
+^https:\/\/cn-acs\.m\.cainiao\.com\/gw\/mtop\.com\.cainiao\.cnactivitycenter reject-dict
+^https:\/\/cn-acs\.m\.cainiao\.com\/gw\/mtop\.com\.cainiao\.cncreditmarket\.hit\.getactivityhit\.cn reject-dict
+^https:\/\/cn-acs\.m\.cainiao\.com\/gw\/mtop\.com\.cainiao\.longquan\.place\.getpageresourcecontent\.cn reject-dict
+
 # 首页 - 好物推荐、商品推广、底部标签页、快递详情页、问卷调查、主页图标
+^https:\/\/(?:cn-acs\.m|mtop-bff-mtop)\.cainiao\.com\/gw\/mtop\.cainiao\.nbpresentation\.(?:homepage\.merge|tabbar\.marketing)\.get\.cn reject-dict
+^https:\/\/(?:cn-acs\.m|netflow-mtop)\.cainiao\.com\/gw\/mtop\.cainiao\.guoguo\.nbnetflow\.ads\.(?:batch\.show\.v2|click\.reply|expose\.m?reply|index)\.cn reject-dict
 ^https:\/\/cn-acs\.m\.cainiao\.com\/gw\/mtop\.cainiao\.adkeyword\.get\.cn reject-dict
 ^https:\/\/cn-acs\.m\.cainiao\.com\/gw\/mtop\.cainiao\.cncommunity\.my\.station\.query\.cn reject-dict
 ^https:\/\/cn-acs\.m\.cainiao\.com\/gw\/mtop\.cainiao\.nbcps\.presentation\.fetch\.cn reject-dict
 ^https:\/\/cn-acs\.m\.cainiao\.com\/gw\/mtop\.cainiao\.nbmensa\.research\.researchservice\.(?:acquire|event|close)\.cn reject-dict
 ^https:\/\/cn-acs\.m\.cainiao\.com\/gw\/mtop\.cainiao\.nbopen\.miniapp\.recommend\.cpc\.cn reject-dict
-^https:\/\/(?:cn-acs\.m|netflow-mtop)\.cainiao\.com\/gw\/mtop\.cainiao\.guoguo\.nbnetflow\.ads\.(?:batch\.show\.v2|click\.reply|expose\.m?reply|index)\.cn reject-dict
-^https:\/\/(?:cn-acs\.m|mtop-bff-mtop)\.cainiao\.com\/gw\/mtop\.cainiao\.nbpresentation\.(?:homepage\.merge|tabbar\.marketing)\.get\.cn reject-dict
-
-# 发现页 - 数字角标、裹裹券
-^https:\/\/cn-acs\.m\.cainiao\.com\/gw\/mtop\.com\.cainiao\.cnactivitycenter reject-dict
-^https:\/\/cn-acs\.m\.cainiao\.com\/gw\/mtop\.com\.cainiao\.cncreditmarket\.hit\.getactivityhit\.cn reject-dict
-^https:\/\/cn-acs\.m\.cainiao\.com\/gw\/mtop\.com\.cainiao\.longquan\.place\.getpageresourcecontent\.cn reject-dict
 
 # 支付宝 - 菜鸟小程序
 ^https:\/\/guide-acs\.m\.taobao\.com\/gw\/mtop\.cainiao\.adx\.flyad\.getad reject-dict
 
 [Script]
+http-response ^https:\/\/(?:cn-acs\.m|netflow-mtop)\.cainiao\.com\/gw\/mtop\.cainiao\.guoguo\.nbnetflow\.ads\.m?show\.cn script-path=https://rucu6.pages.dev/Scripts/cainiao.js, requires-body=true, tag=移除首页推广
 http-response ^https:\/\/cn-acs\.m\.cainiao\.com\/gw\/mtop\.cainiao\.app\.e2e\.engine\.page\.fetch\.cn script-path=https://rucu6.pages.dev/Scripts/cainiao.js, requires-body=true, tag=移除新版我的页面推广
 http-response ^https:\/\/cn-acs\.m\.cainiao\.com\/gw\/mtop\.cainiao\.app\.mine\.main\.cn script-path=https://rucu6.pages.dev/Scripts/cainiao.js, requires-body=true, tag=移除我的页面推广
 http-response ^https:\/\/cn-acs\.m\.cainiao\.com\/gw\/mtop\.cainiao\.nbpresentation\.(?:pickup\.empty\.page|protocol\.homepage)\.get\.cn script-path=https://rucu6.pages.dev/Scripts/cainiao.js, requires-body=true, tag=移除主页图标
 http-response ^https:\/\/cn-acs\.m\.cainiao\.com\/gw\/mtop\.nbfriend\.message\.conversation\.list\.cn script-path=https://rucu6.pages.dev/Scripts/cainiao.js, requires-body=true, tag=移除消息中心推广
 http-response ^https:\/\/guide-acs\.m\.taobao\.com\/gw\/mtop\.cainiao\.guoguo\.nbnetflow\.ads\.mshow script-path=https://rucu6.pages.dev/Scripts/cainiao.js, requires-body=true, tag=移除支付宝菜鸟小程序推广
-http-response ^https:\/\/(?:cn-acs\.m|netflow-mtop)\.cainiao\.com\/gw\/mtop\.cainiao\.guoguo\.nbnetflow\.ads\.m?show\.cn script-path=https://rucu6.pages.dev/Scripts/cainiao.js, requires-body=true, tag=移除首页推广
 
 [MITM]
 hostname=*-mtop.cainiao.com, cn-acs.m.cainiao.com, guide-acs.m.taobao.com

```
</details>
- 原始 res/source/RuCu6/config/cloudmusic.lpx · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -6,18 +6,14 @@
 #!loon_version=3.5.1(978)
 
 [Argument]
-Music163_VIP_Shared=switch, true, false, tag=网易云音乐共享会员, desc=会员共享开关
-Music163_Cookie=input, "Cookie", tag=Cookie, desc=这里需要输入会员账号 Cookie 的值
-Music163_MConfigInfo=input, "MConfigInfo", tag=MConfigInfo, desc=这里需要输入会员账号 MConfig-Info 的值
-Music163_UserAgent=input, "UserAgent", tag=UserAgent, desc=这里需要输入会员账号 User-Agent 的值
 AIXG = switch, true, false, tag=隐藏 顶部「AI」, desc=是否隐藏开关
-HDTAB = switch, true, false, tag=隐藏 顶部「活动」, desc=是否隐藏开关
 DT=switch, true, false, tag=隐藏 底部「笔记」, desc=是否隐藏开关
 FX=switch, true, false, tag=隐藏 底部「发现」, desc=是否隐藏开关
 GZ=switch, true, false, tag=隐藏 底部「关注」, desc=是否隐藏开关
-MY=switch, true, false, tag=隐藏 底部「漫游」, desc=是否隐藏开关
-SOU=switch, true, false, tag=隐藏 底部「搜索」, desc=是否隐藏开关
+HDTAB = switch, true, false, tag=隐藏 顶部「活动」, desc=是否隐藏开关
 HMPR=switch, true, false, tag=隐藏 首页「音乐合伙人」, desc=是否隐藏开关
+Music163_VIP_Shared=switch, true, false, tag=网易云音乐共享会员, desc=会员共享开关
+MY=switch, true, false, tag=隐藏 底部「漫游」, desc=是否隐藏开关
 PRCN=switch, true, false, tag=隐藏 首页「你的专属歌单」, desc=是否隐藏开关
 PRDRD=switch, true, false, tag=隐藏 首页「每日推荐」, desc=是否隐藏开关
 PRGG=switch, true, false, tag=隐藏 首页「问候语」, desc=是否隐藏开关
@@ -26,6 +22,10 @@
 PRRR=switch, true, false, tag=隐藏 首页「雷达歌单」, desc=是否隐藏开关
 PRSCVPT=switch, true, false, tag=隐藏 首页「推荐歌单」, desc=是否隐藏开关
 PRST=switch, true, false, tag=隐藏 首页「最近常听」, desc=是否隐藏开关
+SOU=switch, true, false, tag=隐藏 底部「搜索」, desc=是否隐藏开关
+Music163_Cookie=input, "Cookie", tag=Cookie, desc=这里需要输入会员账号 Cookie 的值
+Music163_MConfigInfo=input, "MConfigInfo", tag=MConfigInfo, desc=这里需要输入会员账号 MConfig-Info 的值
+Music163_UserAgent=input, "UserAgent", tag=UserAgent, desc=这里需要输入会员账号 User-Agent 的值
 LogLevel=select, "info", "off", "error", "warn", "debug", "all", tag=日志级别, desc=切换到 debug 等级即可看到 Settings/handler 内部日志
 
 [Rule]
@@ -37,15 +37,15 @@
 DOMAIN, ipv6.music.163.com, REJECT
 
 [Rewrite]
-# 开屏广告
-response if ${url} ~= /^https?:\/\/interface\d?\.music\.163\.com\/e?api\/(ocpc\/)?ad\//i then response.body.mock("text", "{}", 200)
+# 播放页 歌名下方 乐迷团｜关注｜播放页提示｜音乐应用红点｜播放提示
+request if ${url} ~= /^https?:\/\/interface\d?\.music\.163\.com\/eapi\/(?:community\/friends\/fans-group\/artist\/group\/|mine\/applet\/redpoint|music\/songshare\/text\/recommend\/|resniche\/position\/play\/new\/|resniche\/tspopup\/show|resource\/comments?\/musiciansaid\/|user\/sub\/artist)/i then reject_dict(200)
+request if ${url} ~= /^https?:\/\/interface\d?\.music\.163\.com\/eapi\/(?:ios\/version|mlivestream\/entrance\/playpage\/|link\/position\/show\/strategy|link\/scene\/show\/resource|v1\/content\/exposure\/comment\/banner\/)/i then reject_dict(200)
 
 # 今日运势 商城 Beat专区 音乐收藏家 | type:ACTIVITY | 低至5.2折
 request if ${url} ~= /^https?:\/\/interface\d?\.music\.163\.com\/eapi\/(?:delivery\/(batch-)?deliver|moment\/tab\/info\/|side-bar\/mini-program\/music-service\/account|yunbei\/account\/entrance\/)/i then reject_dict(200)
 
-# 播放页 歌名下方 乐迷团｜关注｜播放页提示｜音乐应用红点｜播放提示
-request if ${url} ~= /^https?:\/\/interface\d?\.music\.163\.com\/eapi\/(?:community\/friends\/fans-group\/artist\/group\/|mine\/applet\/redpoint|music\/songshare\/text\/recommend\/|resniche\/position\/play\/new\/|resniche\/tspopup\/show|resource\/comments?\/musiciansaid\/|user\/sub\/artist)/i then reject_dict(200)
-request if ${url} ~= /^https?:\/\/interface\d?\.music\.163\.com\/eapi\/(?:ios\/version|mlivestream\/entrance\/playpage\/|link\/position\/show\/strategy|link\/scene\/show\/resource|v1\/content\/exposure\/comment\/banner\/)/i then reject_dict(200)
+# 开屏广告
+response if ${url} ~= /^https?:\/\/interface\d?\.music\.163\.com\/e?api\/(ocpc\/)?ad\//i then response.body.mock("text", "{}", 200)
 
 # 搜索页 搜索词 热搜卡片 猜你喜欢 我的应用下方提醒
 request if ${url} ~= /^https?:\/\/interface\d?\.music\.163\.com\/w?eapi\/(?:activity\/bonus\/playpage\/time\/query|resource-exposure\/|search\/(?:chart\/|rcmd\/keyword\/|specialkeyword\/))/i then reject_dict(200)
@@ -56,25 +56,25 @@
 
 [Script]
 http-request ^https?:\/\/interface\d?\.music\.163\.com\/eapi\/(?:album\/|v1\/artist\/top\/song|v3\/discovery\/recommend\/songs) script-path=https://rucu6.pages.dev/Scripts/break/header.js, requires-body=false, binary-body-mode=false, tag=播放会员歌曲, argument=[{Music163_Cookie},{Music163_MConfigInfo},{Music163_UserAgent}], enable={Music163_VIP_Shared}
-http-request ^https?:\/\/interface\d?\.music\.163\.com\/eapi\/v3\/song\/detail script-path=https://rucu6.pages.dev/Scripts/break/header.js, requires-body=false, binary-body-mode=false, tag=播放会员歌曲, argument=[{Music163_Cookie},{Music163_MConfigInfo},{Music163_UserAgent}], enable={Music163_VIP_Shared}
-http-request ^https?:\/\/interface\d?\.music\.163\.com\/eapi\/song\/(?:chorus|enhance\/|play\/|type\/detail\/get) script-path=https://rucu6.pages.dev/Scripts/break/header.js, requires-body=false, binary-body-mode=false, tag=播放会员歌曲, argument=[{Music163_Cookie},{Music163_MConfigInfo},{Music163_UserAgent}], enable={Music163_VIP_Shared}
 http-request ^https?:\/\/interface\d?\.music\.163\.com\/eapi\/playermode\/ script-path=https://rucu6.pages.dev/Scripts/break/header.js, requires-body=false, binary-body-mode=false, tag=播放器会员皮肤, argument=[{Music163_Cookie},{Music163_MConfigInfo},{Music163_UserAgent}], enable={Music163_VIP_Shared}
 http-request ^https?:\/\/interface\d?\.music\.163\.com\/eapi\/search\/(?:complex\/page|complex\/rec\/song\/get|song\/list\/page) script-path=https://rucu6.pages.dev/Scripts/break/header.js, requires-body=false, binary-body-mode=false, tag=搜索结果会员歌曲, argument=[{Music163_Cookie},{Music163_MConfigInfo},{Music163_UserAgent}], enable={Music163_VIP_Shared}
+http-request ^https?:\/\/interface\d?\.music\.163\.com\/eapi\/song\/(?:chorus|enhance\/|play\/|type\/detail\/get) script-path=https://rucu6.pages.dev/Scripts/break/header.js, requires-body=false, binary-body-mode=false, tag=播放会员歌曲, argument=[{Music163_Cookie},{Music163_MConfigInfo},{Music163_UserAgent}], enable={Music163_VIP_Shared}
+http-request ^https?:\/\/interface\d?\.music\.163\.com\/eapi\/v3\/song\/detail script-path=https://rucu6.pages.dev/Scripts/break/header.js, requires-body=false, binary-body-mode=false, tag=播放会员歌曲, argument=[{Music163_Cookie},{Music163_MConfigInfo},{Music163_UserAgent}], enable={Music163_VIP_Shared}
+http-request ^https?:\/\/interface\d?\.music\.163\.com\/eapi\/vipauth\/app\/auth\/(soundquality\/)?query script-path=https://rucu6.pages.dev/Scripts/break/header.js, requires-body=false, binary-body-mode=false, tag=会员认证, argument=[{Music163_Cookie},{Music163_MConfigInfo},{Music163_UserAgent}], enable={Music163_VIP_Shared}
 http-request ^https?:\/\/interface\d?\.music\.163\.com\/eapi\/vipnewcenter\/app\/resource\/newaccountpage script-path=https://rucu6.pages.dev/Scripts/break/header.js, requires-body=false, binary-body-mode=false, tag=侧边栏会员等级, argument=[{Music163_Cookie},{Music163_MConfigInfo},{Music163_UserAgent}], enable={Music163_VIP_Shared}
 http-request ^https?:\/\/interface\d?\.music\.163\.com\/w?e?api\/(homepage\/|v6\/)?playlist\/(?!(?:delete|subscribe|unsubscribe)) script-path=https://rucu6.pages.dev/Scripts/break/header.js, requires-body=false, binary-body-mode=false, tag=歌单列表会员认证, argument=[{Music163_Cookie},{Music163_MConfigInfo},{Music163_UserAgent}], enable={Music163_VIP_Shared}
-http-request ^https?:\/\/interface\d?\.music\.163\.com\/eapi\/vipauth\/app\/auth\/(soundquality\/)?query script-path=https://rucu6.pages.dev/Scripts/break/header.js, requires-body=false, binary-body-mode=false, tag=会员认证, argument=[{Music163_Cookie},{Music163_MConfigInfo},{Music163_UserAgent}], enable={Music163_VIP_Shared}
 
-# 以上为会员部分,以下为非会员部分
+# http-response ^https?:\/\/interface\d?\.music\.163\.com\/eapi\/song\/play\/more\/list\/ script-path=https://rucu6.pages.dev/Scripts/music163.js, requires-body=true, binary-body-mode=true, tag=播放音效
+http-response ^https?:\/\/interface\d?\.music\.163\.com\/eapi\/link\/position\/show\/resource script-path=https://rucu6.pages.dev/Scripts/music163.js, requires-body=true, binary-body-mode=true, tag=我的页面, argument=[{LogLevel}]
+http-response ^https?:\/\/interface\d?\.music\.163\.com\/eapi\/user\/follow\/users\/mixed\/get script-path=https://rucu6.pages.dev/Scripts/music163.js, requires-body=true, binary-body-mode=true, tag=显示未关注你的人, argument=[{LogLevel}]
+http-response ^https?:\/\/interface\d?\.music\.163\.com\/eapi\/vipactivity\/app\/cashier\/setting\/get script-path=https://rucu6.pages.dev/Scripts/music163.js, requires-body=true, binary-body-mode=true, tag=收银台广告, argument=[{LogLevel}]
 
+# 以上为会员部分,以下为非会员部分
 http-response ^https?:\/\/interface\d?\.music\.163\.com\/eapi\/(?:batch|v2\/resource\/comment\/floor\/get) script-path=https://rucu6.pages.dev/Scripts/music163.js, requires-body=true, binary-body-mode=true, tag=评论区、热推、有话想说、分享一下、歌曲下的祝福等小提示, argument=[{LogLevel}]
 http-response ^https?:\/\/interface\d?\.music\.163\.com\/eapi\/(?:homepage\/block\/page|link\/page\/rcmd\/(?:block\/resource\/multi\/refresh|resource\/show)) script-path=https://rucu6.pages.dev/Scripts/music163.js, requires-body=true, binary-body-mode=true, tag=首页推荐, argument=[HMPR=switch, true, false, tag=隐藏 首页「音乐合伙人」, desc=是否隐藏开关, argument=[{HMPR},{PRCN},{PRDRD},{PRGG},{PRMST},{PRRK},{PRRR},{PRSCVPT},{PRST},{LogLevel}]
 http-response ^https?:\/\/interface\d?\.music\.163\.com\/eapi\/link\/home\/framework\/tab script-path=https://rucu6.pages.dev/Scripts/music163.js, requires-body=true, binary-body-mode=true, tag=底部选项卡, argument=[{DT},{FX},{GZ},{MY},{SOU},{LogLevel}]
 http-response ^https?:\/\/interface\d?\.music\.163\.com\/eapi\/link\/home\/framework\/top\/tab script-path=https://rucu6.pages.dev/Scripts/music163.js, requires-body=true, binary-body-mode=true, tag=顶部选项卡, argument=[{AIXG},{HDTAB},{LogLevel}]
 http-response ^https?:\/\/interface\d?\.music\.163\.com\/eapi\/link\/page\/discovery\/resource\/show script-path=https://rucu6.pages.dev/Scripts/music163.js, requires-body=true, binary-body-mode=true, tag=发现页, argument=[{LogLevel}]
-# http-response ^https?:\/\/interface\d?\.music\.163\.com\/eapi\/song\/play\/more\/list\/ script-path=https://rucu6.pages.dev/Scripts/music163.js, requires-body=true, binary-body-mode=true, tag=播放音效
-http-response ^https?:\/\/interface\d?\.music\.163\.com\/eapi\/link\/position\/show\/resource script-path=https://rucu6.pages.dev/Scripts/music163.js, requires-body=true, binary-body-mode=true, tag=我的页面, argument=[{LogLevel}]
-http-response ^https?:\/\/interface\d?\.music\.163\.com\/eapi\/user\/follow\/users\/mixed\/get script-path=https://rucu6.pages.dev/Scripts/music163.js, requires-body=true, binary-body-mode=true, tag=显示未关注你的人, argument=[{LogLevel}]
-http-response ^https?:\/\/interface\d?\.music\.163\.com\/eapi\/vipactivity\/app\/cashier\/setting\/get script-path=https://rucu6.pages.dev/Scripts/music163.js, requires-body=true, binary-body-mode=true, tag=收银台广告, argument=[{LogLevel}]
 
 [MITM]
 hostname=interface*.music.163.com

```
</details>
- 处理 res/parsed/RuCu6/config/cloudmusic.lpx · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -6,18 +6,14 @@
 #!loon_version=3.5.1(978)
 
 [Argument]
-Music163_VIP_Shared=switch, true, false, tag=网易云音乐共享会员, desc=会员共享开关
-Music163_Cookie=input, "Cookie", tag=Cookie, desc=这里需要输入会员账号 Cookie 的值
-Music163_MConfigInfo=input, "MConfigInfo", tag=MConfigInfo, desc=这里需要输入会员账号 MConfig-Info 的值
-Music163_UserAgent=input, "UserAgent", tag=UserAgent, desc=这里需要输入会员账号 User-Agent 的值
 AIXG = switch, true, false, tag=隐藏 顶部「AI」, desc=是否隐藏开关
-HDTAB = switch, true, false, tag=隐藏 顶部「活动」, desc=是否隐藏开关
 DT=switch, true, false, tag=隐藏 底部「笔记」, desc=是否隐藏开关
 FX=switch, true, false, tag=隐藏 底部「发现」, desc=是否隐藏开关
 GZ=switch, true, false, tag=隐藏 底部「关注」, desc=是否隐藏开关
-MY=switch, true, false, tag=隐藏 底部「漫游」, desc=是否隐藏开关
-SOU=switch, true, false, tag=隐藏 底部「搜索」, desc=是否隐藏开关
+HDTAB = switch, true, false, tag=隐藏 顶部「活动」, desc=是否隐藏开关
 HMPR=switch, true, false, tag=隐藏 首页「音乐合伙人」, desc=是否隐藏开关
+Music163_VIP_Shared=switch, true, false, tag=网易云音乐共享会员, desc=会员共享开关
+MY=switch, true, false, tag=隐藏 底部「漫游」, desc=是否隐藏开关
 PRCN=switch, true, false, tag=隐藏 首页「你的专属歌单」, desc=是否隐藏开关
 PRDRD=switch, true, false, tag=隐藏 首页「每日推荐」, desc=是否隐藏开关
 PRGG=switch, true, false, tag=隐藏 首页「问候语」, desc=是否隐藏开关
@@ -26,6 +22,10 @@
 PRRR=switch, true, false, tag=隐藏 首页「雷达歌单」, desc=是否隐藏开关
 PRSCVPT=switch, true, false, tag=隐藏 首页「推荐歌单」, desc=是否隐藏开关
 PRST=switch, true, false, tag=隐藏 首页「最近常听」, desc=是否隐藏开关
+SOU=switch, true, false, tag=隐藏 底部「搜索」, desc=是否隐藏开关
+Music163_Cookie=input, "Cookie", tag=Cookie, desc=这里需要输入会员账号 Cookie 的值
+Music163_MConfigInfo=input, "MConfigInfo", tag=MConfigInfo, desc=这里需要输入会员账号 MConfig-Info 的值
+Music163_UserAgent=input, "UserAgent", tag=UserAgent, desc=这里需要输入会员账号 User-Agent 的值
 LogLevel=select, "info", "off", "error", "warn", "debug", "all", tag=日志级别, desc=切换到 debug 等级即可看到 Settings/handler 内部日志
 
 [Rule]
@@ -37,15 +37,15 @@
 DOMAIN, ipv6.music.163.com, REJECT
 
 [Rewrite]
-# 开屏广告
-response if ${url} ~= /^https?:\/\/interface\d?\.music\.163\.com\/e?api\/(ocpc\/)?ad\//i then response.body.mock("text", "{}", 200)
+# 播放页 歌名下方 乐迷团｜关注｜播放页提示｜音乐应用红点｜播放提示
+request if ${url} ~= /^https?:\/\/interface\d?\.music\.163\.com\/eapi\/(?:community\/friends\/fans-group\/artist\/group\/|mine\/applet\/redpoint|music\/songshare\/text\/recommend\/|resniche\/position\/play\/new\/|resniche\/tspopup\/show|resource\/comments?\/musiciansaid\/|user\/sub\/artist)/i then reject_dict(200)
+request if ${url} ~= /^https?:\/\/interface\d?\.music\.163\.com\/eapi\/(?:ios\/version|mlivestream\/entrance\/playpage\/|link\/position\/show\/strategy|link\/scene\/show\/resource|v1\/content\/exposure\/comment\/banner\/)/i then reject_dict(200)
 
 # 今日运势 商城 Beat专区 音乐收藏家 | type:ACTIVITY | 低至5.2折
 request if ${url} ~= /^https?:\/\/interface\d?\.music\.163\.com\/eapi\/(?:delivery\/(batch-)?deliver|moment\/tab\/info\/|side-bar\/mini-program\/music-service\/account|yunbei\/account\/entrance\/)/i then reject_dict(200)
 
-# 播放页 歌名下方 乐迷团｜关注｜播放页提示｜音乐应用红点｜播放提示
-request if ${url} ~= /^https?:\/\/interface\d?\.music\.163\.com\/eapi\/(?:community\/friends\/fans-group\/artist\/group\/|mine\/applet\/redpoint|music\/songshare\/text\/recommend\/|resniche\/position\/play\/new\/|resniche\/tspopup\/show|resource\/comments?\/musiciansaid\/|user\/sub\/artist)/i then reject_dict(200)
-request if ${url} ~= /^https?:\/\/interface\d?\.music\.163\.com\/eapi\/(?:ios\/version|mlivestream\/entrance\/playpage\/|link\/position\/show\/strategy|link\/scene\/show\/resource|v1\/content\/exposure\/comment\/banner\/)/i then reject_dict(200)
+# 开屏广告
+response if ${url} ~= /^https?:\/\/interface\d?\.music\.163\.com\/e?api\/(ocpc\/)?ad\//i then response.body.mock("text", "{}", 200)
 
 # 搜索页 搜索词 热搜卡片 猜你喜欢 我的应用下方提醒
 request if ${url} ~= /^https?:\/\/interface\d?\.music\.163\.com\/w?eapi\/(?:activity\/bonus\/playpage\/time\/query|resource-exposure\/|search\/(?:chart\/|rcmd\/keyword\/|specialkeyword\/))/i then reject_dict(200)
@@ -56,25 +56,25 @@
 
 [Script]
 http-request ^https?:\/\/interface\d?\.music\.163\.com\/eapi\/(?:album\/|v1\/artist\/top\/song|v3\/discovery\/recommend\/songs) script-path=https://rucu6.pages.dev/Scripts/break/header.js, requires-body=false, binary-body-mode=false, tag=播放会员歌曲, argument=[{Music163_Cookie},{Music163_MConfigInfo},{Music163_UserAgent}], enable={Music163_VIP_Shared}
-http-request ^https?:\/\/interface\d?\.music\.163\.com\/eapi\/v3\/song\/detail script-path=https://rucu6.pages.dev/Scripts/break/header.js, requires-body=false, binary-body-mode=false, tag=播放会员歌曲, argument=[{Music163_Cookie},{Music163_MConfigInfo},{Music163_UserAgent}], enable={Music163_VIP_Shared}
-http-request ^https?:\/\/interface\d?\.music\.163\.com\/eapi\/song\/(?:chorus|enhance\/|play\/|type\/detail\/get) script-path=https://rucu6.pages.dev/Scripts/break/header.js, requires-body=false, binary-body-mode=false, tag=播放会员歌曲, argument=[{Music163_Cookie},{Music163_MConfigInfo},{Music163_UserAgent}], enable={Music163_VIP_Shared}
 http-request ^https?:\/\/interface\d?\.music\.163\.com\/eapi\/playermode\/ script-path=https://rucu6.pages.dev/Scripts/break/header.js, requires-body=false, binary-body-mode=false, tag=播放器会员皮肤, argument=[{Music163_Cookie},{Music163_MConfigInfo},{Music163_UserAgent}], enable={Music163_VIP_Shared}
 http-request ^https?:\/\/interface\d?\.music\.163\.com\/eapi\/search\/(?:complex\/page|complex\/rec\/song\/get|song\/list\/page) script-path=https://rucu6.pages.dev/Scripts/break/header.js, requires-body=false, binary-body-mode=false, tag=搜索结果会员歌曲, argument=[{Music163_Cookie},{Music163_MConfigInfo},{Music163_UserAgent}], enable={Music163_VIP_Shared}
+http-request ^https?:\/\/interface\d?\.music\.163\.com\/eapi\/song\/(?:chorus|enhance\/|play\/|type\/detail\/get) script-path=https://rucu6.pages.dev/Scripts/break/header.js, requires-body=false, binary-body-mode=false, tag=播放会员歌曲, argument=[{Music163_Cookie},{Music163_MConfigInfo},{Music163_UserAgent}], enable={Music163_VIP_Shared}
+http-request ^https?:\/\/interface\d?\.music\.163\.com\/eapi\/v3\/song\/detail script-path=https://rucu6.pages.dev/Scripts/break/header.js, requires-body=false, binary-body-mode=false, tag=播放会员歌曲, argument=[{Music163_Cookie},{Music163_MConfigInfo},{Music163_UserAgent}], enable={Music163_VIP_Shared}
+http-request ^https?:\/\/interface\d?\.music\.163\.com\/eapi\/vipauth\/app\/auth\/(soundquality\/)?query script-path=https://rucu6.pages.dev/Scripts/break/header.js, requires-body=false, binary-body-mode=false, tag=会员认证, argument=[{Music163_Cookie},{Music163_MConfigInfo},{Music163_UserAgent}], enable={Music163_VIP_Shared}
 http-request ^https?:\/\/interface\d?\.music\.163\.com\/eapi\/vipnewcenter\/app\/resource\/newaccountpage script-path=https://rucu6.pages.dev/Scripts/break/header.js, requires-body=false, binary-body-mode=false, tag=侧边栏会员等级, argument=[{Music163_Cookie},{Music163_MConfigInfo},{Music163_UserAgent}], enable={Music163_VIP_Shared}
 http-request ^https?:\/\/interface\d?\.music\.163\.com\/w?e?api\/(homepage\/|v6\/)?playlist\/(?!(?:delete|subscribe|unsubscribe)) script-path=https://rucu6.pages.dev/Scripts/break/header.js, requires-body=false, binary-body-mode=false, tag=歌单列表会员认证, argument=[{Music163_Cookie},{Music163_MConfigInfo},{Music163_UserAgent}], enable={Music163_VIP_Shared}
-http-request ^https?:\/\/interface\d?\.music\.163\.com\/eapi\/vipauth\/app\/auth\/(soundquality\/)?query script-path=https://rucu6.pages.dev/Scripts/break/header.js, requires-body=false, binary-body-mode=false, tag=会员认证, argument=[{Music163_Cookie},{Music163_MConfigInfo},{Music163_UserAgent}], enable={Music163_VIP_Shared}
 
-# 以上为会员部分,以下为非会员部分
+# http-response ^https?:\/\/interface\d?\.music\.163\.com\/eapi\/song\/play\/more\/list\/ script-path=https://rucu6.pages.dev/Scripts/music163.js, requires-body=true, binary-body-mode=true, tag=播放音效
+http-response ^https?:\/\/interface\d?\.music\.163\.com\/eapi\/link\/position\/show\/resource script-path=https://rucu6.pages.dev/Scripts/music163.js, requires-body=true, binary-body-mode=true, tag=我的页面, argument=[{LogLevel}]
+http-response ^https?:\/\/interface\d?\.music\.163\.com\/eapi\/user\/follow\/users\/mixed\/get script-path=https://rucu6.pages.dev/Scripts/music163.js, requires-body=true, binary-body-mode=true, tag=显示未关注你的人, argument=[{LogLevel}]
+http-response ^https?:\/\/interface\d?\.music\.163\.com\/eapi\/vipactivity\/app\/cashier\/setting\/get script-path=https://rucu6.pages.dev/Scripts/music163.js, requires-body=true, binary-body-mode=true, tag=收银台广告, argument=[{LogLevel}]
 
+# 以上为会员部分,以下为非会员部分
 http-response ^https?:\/\/interface\d?\.music\.163\.com\/eapi\/(?:batch|v2\/resource\/comment\/floor\/get) script-path=https://rucu6.pages.dev/Scripts/music163.js, requires-body=true, binary-body-mode=true, tag=评论区、热推、有话想说、分享一下、歌曲下的祝福等小提示, argument=[{LogLevel}]
 http-response ^https?:\/\/interface\d?\.music\.163\.com\/eapi\/(?:homepage\/block\/page|link\/page\/rcmd\/(?:block\/resource\/multi\/refresh|resource\/show)) script-path=https://rucu6.pages.dev/Scripts/music163.js, requires-body=true, binary-body-mode=true, tag=首页推荐, argument=[HMPR=switch, true, false, tag=隐藏 首页「音乐合伙人」, desc=是否隐藏开关, argument=[{HMPR},{PRCN},{PRDRD},{PRGG},{PRMST},{PRRK},{PRRR},{PRSCVPT},{PRST},{LogLevel}]
 http-response ^https?:\/\/interface\d?\.music\.163\.com\/eapi\/link\/home\/framework\/tab script-path=https://rucu6.pages.dev/Scripts/music163.js, requires-body=true, binary-body-mode=true, tag=底部选项卡, argument=[{DT},{FX},{GZ},{MY},{SOU},{LogLevel}]
 http-response ^https?:\/\/interface\d?\.music\.163\.com\/eapi\/link\/home\/framework\/top\/tab script-path=https://rucu6.pages.dev/Scripts/music163.js, requires-body=true, binary-body-mode=true, tag=顶部选项卡, argument=[{AIXG},{HDTAB},{LogLevel}]
 http-response ^https?:\/\/interface\d?\.music\.163\.com\/eapi\/link\/page\/discovery\/resource\/show script-path=https://rucu6.pages.dev/Scripts/music163.js, requires-body=true, binary-body-mode=true, tag=发现页, argument=[{LogLevel}]
-# http-response ^https?:\/\/interface\d?\.music\.163\.com\/eapi\/song\/play\/more\/list\/ script-path=https://rucu6.pages.dev/Scripts/music163.js, requires-body=true, binary-body-mode=true, tag=播放音效
-http-response ^https?:\/\/interface\d?\.music\.163\.com\/eapi\/link\/position\/show\/resource script-path=https://rucu6.pages.dev/Scripts/music163.js, requires-body=true, binary-body-mode=true, tag=我的页面, argument=[{LogLevel}]
-http-response ^https?:\/\/interface\d?\.music\.163\.com\/eapi\/user\/follow\/users\/mixed\/get script-path=https://rucu6.pages.dev/Scripts/music163.js, requires-body=true, binary-body-mode=true, tag=显示未关注你的人, argument=[{LogLevel}]
-http-response ^https?:\/\/interface\d?\.music\.163\.com\/eapi\/vipactivity\/app\/cashier\/setting\/get script-path=https://rucu6.pages.dev/Scripts/music163.js, requires-body=true, binary-body-mode=true, tag=收银台广告, argument=[{LogLevel}]
 
 [MITM]
 hostname=interface*.music.163.com

```
</details>
- 原始 res/source/RuCu6/config/myblockads.lpx · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -54,7 +54,6 @@
 DOMAIN, nsclick.baidu.com, REJECT
 
 # 百度地图
-DOMAIN, afd.baidu.com, REJECT
 DOMAIN, afdconf.baidu.com, REJECT
 DOMAIN, lc.map.baidu.com, REJECT
 IP-CIDR, 180.76.76.112/32, REJECT, no-resolve
@@ -118,7 +117,6 @@
 DOMAIN-SUFFIX, adintl.cn, REJECT
 DOMAIN-SUFFIX, ads.linkedin.com, REJECT
 DOMAIN-SUFFIX, ads.vungle.com, REJECT
-DOMAIN-SUFFIX, adservice.google.com, REJECT
 DOMAIN-SUFFIX, adukwai.com, REJECT
 DOMAIN-SUFFIX, adx.hubcloud.com.cn, REJECT
 DOMAIN-SUFFIX, anythinktech.com, REJECT
@@ -126,7 +124,6 @@
 DOMAIN-SUFFIX, applvn.com, REJECT
 DOMAIN-SUFFIX, appsflyer.com, REJECT
 DOMAIN-SUFFIX, appsflyersdk.com, REJECT
-DOMAIN-SUFFIX, googleadservices.com, REJECT
 DOMAIN-SUFFIX, googleadsserving.cn, REJECT
 DOMAIN-SUFFIX, googlesyndication.com, REJECT
 DOMAIN-SUFFIX, googletagservices.com, REJECT
@@ -134,7 +131,6 @@
 DOMAIN-SUFFIX, mdt.qq.com, REJECT
 DOMAIN-SUFFIX, miaozhen.com, REJECT
 DOMAIN-SUFFIX, ubixioe.com, REJECT
-DOMAIN-SUFFIX, unityads.unity3d.com, REJECT
 DOMAIN-SUFFIX, v.smtcdns.com, REJECT
 DOMAIN, ad.toutiao.com, REJECT
 DOMAIN, ad.zijieapi.com, REJECT
@@ -170,7 +166,6 @@
 DOMAIN, open.e.kuaishou.com, REJECT
 DOMAIN, open.kuaishou.com, REJECT
 DOMAIN, pagead2.googlesyndication-cn.com, REJECT
-DOMAIN, pagead2.googlesyndication.com, REJECT
 #DOMAIN, s3.pstatp.com, REJECT
 DOMAIN, s3a.pstatp.com, REJECT
 DOMAIN, sdk.e.qq.com, REJECT
@@ -278,9 +273,7 @@
 DOMAIN-SUFFIX, ugdtimg.com, REJECT
 DOMAIN, ad.tencentvideo.com, REJECT
 DOMAIN, adsmind.apdcdn.tc.qq.com, REJECT
-DOMAIN, adsmind.gdtimg.com, REJECT
 DOMAIN, adsmind.tc.qq.com, REJECT
-DOMAIN, adsmind.ugdtimg.com, REJECT
 DOMAIN, adstats.tencentvideo.com, REJECT
 DOMAIN, huatuocode.huatuo.qq.com, REJECT
 #DOMAIN, info4.video.qq.com, REJECT
@@ -291,12 +284,9 @@
 DOMAIN, otheve.beacon.qq.com, REJECT
 DOMAIN, pgdt.gtimg.cn, REJECT
 DOMAIN, pgdt.gtimg.com, REJECT
-DOMAIN, pgdt.ugdtimg.com, REJECT
 DOMAIN, pro.bugly.qq.com, REJECT
-DOMAIN, qzs.gdtimg.com, REJECT
 DOMAIN, qzs.qq.com, REJECT
 DOMAIN, rmonitor.qq.com, REJECT
-DOMAIN, sdk.e.qq.com, REJECT
 DOMAIN, sdkconfig.video.qq.com, REJECT
 DOMAIN, splashqqlive.gtimg.com, REJECT
 DOMAIN, tmead.y.qq.com, REJECT
@@ -311,7 +301,6 @@
 DOMAIN, adserviceretry.kglink.cn, DIRECT
 DOMAIN, ad.tencentmusic.com, REJECT
 DOMAIN, ads.service.kugou.com, REJECT
-DOMAIN, adserviceretry.kugou.com, REJECT
 DOMAIN, adsfile.bssdlbig.kugou.com, REJECT
 DOMAIN, adsfilebssdlbig.tx.kugou.com, REJECT
 DOMAIN, adstats.tencentmusic.com, REJECT
@@ -322,7 +311,6 @@
 DOMAIN, mobilelog.kugou.com, REJECT
 DOMAIN, rich.kuwo.cn, REJECT
 DOMAIN, splashimgbssdl.yun.kugou.com, REJECT
-DOMAIN, tmead.y.qq.com, REJECT
 
 # 天猫精灵
 AND, ((URL-REGEX, "^http:\/\/.+\/amdc\/mobileDispatch"), (USER-AGENT, "TmallGenie*")), REJECT
@@ -362,10 +350,6 @@
 # 爱思助手 //list-app-m.i4.cn
 request if ${url} ~= /^https:\/\/list-app-m\.i4\.cn\/(?:adclickcb|getHotSearchList|getopfstadinfo)\.xhtml/i then reject(404)
 
-# 阿里云盘 //*api.alipan.com, member.alipan.com
-request if ${url} ~= /^https:\/\/api\.alipan\.com\/adrive\/v1\/file\/getTopFolders/i then reject_dict(200)
-request if ${url} ~= /^https:\/\/member\.alipan\.com\/v2\/activity\/sign_in_luckyBottle/i then reject_dict(200)
-
 # 阿里巴巴 //acs.m.taobao.com, heic.alicdn.com, guide-acs.m.taobao.com, poplayer.template.alibaba.com
 request if ${url} ~= /^https:\/\/(?:gw|heic)\.alicdn\.com\/imgextra\/i\d\/\d*\/?[\w!]+-\d-(?:octopus|tps)-(?:1080|1125)-\d{4}\.(?:jpg|png)_(?:1\d{3}|9\d{2})x(?:\d|1\d{3}|9\d{2})q[59]0/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/acs\.m\.taobao\.com\/gw\/mtop\.alibaba\.advertisementservice\.getadv/i then reject_dict(200)
@@ -380,6 +364,10 @@
 request if ${url} ~= /^https:\/\/guide-acs\.m\.taobao\.com\/gw\/mtop\.relationrecommend\.pailitaorecommend\.recommend/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/guide-acs\.m\.taobao\.com\/gw\/mtop\.taobao\.(?:volvo\.secondfloor\.getconfig|shot\.resources\.load|wireless\.home\.(newface|splash)\.awesome\.get)/i then reject_dict(200)
 
+# 阿里云盘 //*api.alipan.com, member.alipan.com
+request if ${url} ~= /^https:\/\/api\.alipan\.com\/adrive\/v1\/file\/getTopFolders/i then reject_dict(200)
+request if ${url} ~= /^https:\/\/member\.alipan\.com\/v2\/activity\/sign_in_luckyBottle/i then reject_dict(200)
+
 # 百度云 //pan.baidu.com
 request if ${url} ~= /^https:\/\/pan\.baidu\.com\/(?:act\/|aipic\/|aisearch\/|api\/getsyscfg\?|buy\/adx?\/|rest\/)/i then reject_dict(200)
 
@@ -416,10 +404,6 @@
 request if ${url} ~= /^https:\/\/p0\.pipi\.cn\/(?:adAdmin|mediaplus\/maoyantong_ads_fe)\/\w+\.(?:jpe?g|png)\?imageMogr2\/thumbnail\/(?:860x0|880x0|!165x165|!1049x1169)/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/p0\.pipi\.cn\/(?:adAdmin|mediaplus\/maoyantong_ads_fe)\/\w+\.jpe?g\?imageMogr2\/quality\//i then reject_dict(200)
 
-# 墨迹天气 //mme.api.moji.com, sns.api.moji.com
-request if ${url} ~= /^https:\/\/sns\.api\.moji\.com\/(?:forum|user\/dynamic_v[89]\/json)\//i then reject_dict(200)
-response if ${url} ~= /^https:\/\/mme\.api\.moji\.com\/json\/entrance\/list$/i then response.json.jq(`del(.entrance_region_res_list[] | select(.region_name == "皇冠区域" or .region_name == "banner区")) | .entrance_region_res_list[].entrance_res_list |= if . then map(select(.entrance_name | . != "墨迹钱包" and . != "墨圈")) else . end`)
-
 # 每日万年历
 request if ${url} ~= /^http:\/\/app-cdn\.2q10\.com\/app\/ical\/honored\?/i then reject_dict(200)
 
@@ -434,6 +418,10 @@
 # 米家 //home.mi.com
 request if ${url} ~= /^https:\/\/home\.mi\.com\/cgi-op\/api\/v1\/recommendation\/(?:banner|carousel\/banners|myTab|openingBanner)/i then reject_dict(200)
 
+# 墨迹天气 //mme.api.moji.com, sns.api.moji.com
+request if ${url} ~= /^https:\/\/sns\.api\.moji\.com\/(?:forum|user\/dynamic_v[89]\/json)\//i then reject_dict(200)
+response if ${url} ~= /^https:\/\/mme\.api\.moji\.com\/json\/entrance\/list$/i then response.json.jq(`del(.entrance_region_res_list[] | select(.region_name == "皇冠区域" or .region_name == "banner区")) | .entrance_region_res_list[].entrance_res_list |= if . then map(select(.entrance_name | . != "墨迹钱包" and . != "墨圈")) else . end`)
+
 # Reddit //gql.reddit.com, gql-fed.reddit.com
 response if ${url} ~= /^https:\/\/gql(-fed)?\.reddit\.com/i then response.json.jq(`jq-path=https://rucu6.pages.dev/JQLang/reddit.jq`)
 
@@ -443,15 +431,12 @@
 # 网上国网 //osg-service.sgcc.com.cn
 request if ${url} ~= /^https:\/\/osg-service\.sgcc\.com\.cn:18600\/emss-pfa-appset-front\/bootpageoutter\//i then reject_dict(200)
 
-# 下厨房 //api.xiachufang.com
-request if ${url} ~= /^https:\/\/api\.xiachufang\.com\/v2\/ad\//i then reject_dict(200)
-response if ${url} ~= /^https:\/\/api\.xiachufang\.com\/v2\/homepage\/paged_waterfall_recommendations\.json/i then response.json.jq(`.multiplex_cells |= map(select(.recommendation_cell.label != "广告"))`)
-
 # 微信 //mp.weixin.qq.com
 request if ${url} ~= /^https:\/\/mp\.weixin\.qq\.com\/mp\/(?:cps_product_info|getappmsgad|getbizbanner|jsmonitor|masonryfeed|relatedarticle|relatedsearchword)/i then reject_dict(200)
 
-# 小米音箱 //marketing-aibox.v.mitvos.com
-request if ${url} ~= /^https:\/\/marketing-aibox\.v\.mitvos\.com\/(?:advertise|payGuide\/halfScreenMulti)\//i then reject_dict(200)
+# 下厨房 //api.xiachufang.com
+request if ${url} ~= /^https:\/\/api\.xiachufang\.com\/v2\/ad\//i then reject_dict(200)
+response if ${url} ~= /^https:\/\/api\.xiachufang\.com\/v2\/homepage\/paged_waterfall_recommendations\.json/i then response.json.jq(`.multiplex_cells |= map(select(.recommendation_cell.label != "广告"))`)
 
 # 小米商城 //api.m.mi.com, shop-api.retail.mi.com, xiaomishop.retail.mi.com
 request if ${url} ~= /^https:\/\/api\.m\.mi\.com\/(?:v1\/(?:app\/popup_info|home\/page_feed|home\/recommendBlank|misearch\/search_input|product\/recommendv2)|v2\/search\/search_default)/i then reject_dict(200)
@@ -469,6 +454,9 @@
 response if ${url} ~= /^https:\/\/shop-api\.retail\.mi\.com\/mtop\/mf\/usercenter\/personalHome/i then response.json.delete(`data.carouselAD`)
 response if ${url} ~= /^https:\/\/xiaomishop\.retail\.mi\.com\/mtop\/xiaomishop\/product\/info/i then response.json.delete([`data.carouselAdInfo`, `data.product.floatWindow`])
 
+# 小米音箱 //marketing-aibox.v.mitvos.com
+request if ${url} ~= /^https:\/\/marketing-aibox\.v\.mitvos\.com\/(?:advertise|payGuide\/halfScreenMulti)\//i then reject_dict(200)
+
 # 星星充电 //gateway.sccncdn.com, gateway.starcharge.com
 request if ${url} ~= /^https:\/\/gateway\.sccncdn\.com\/app\/v2\/apiV2\/advertisement\/marke\/list\//i then reject_dict(200)
 request if ${url} ~= /^https:\/\/gateway\.starcharge\.com\/app\/(?:api\/advertisement|v2\/apiV2\/advertisement\/marke)\/list/i then reject_dict(200)
@@ -488,14 +476,14 @@
 request if ${url} ~= /^https:\/\/ad\.12306\.cn\/ad\/ser\/getAdList$/i then script("https://rucu6.pages.dev/Scripts/12306.js") with tag="12306_splash", requires_body=true
 request if ${url} ~= /^https:\/\/mobile\.12306\.cn\/otsmobile\/app\/mgs\/mgw\.htm$/i then script("https://rucu6.pages.dev/Scripts/header.js") with tag="12306_ads"
 
-# 阿里云盘 //*api.alipan.com, member.alipan.com
-response if ${url} ~= /^https:\/\/(biz)?api\.alipan\.com\/apps\/v\d\/users?\/home\/(?:news|widgets)/i then script("https://rucu6.pages.dev/Scripts/adrive.js") with tag="aliyun_mine", requires_body=true
-response if ${url} ~= /^https:\/\/member\.alipan\.com\/v1\/users\/onboard_list/i then script("https://rucu6.pages.dev/Scripts/adrive.js") with tag="aliyun_board", requires_body=true
-
 # 阿里巴巴 //acs.m.taobao.com, heic.alicdn.com, guide-acs.m.taobao.com, poplayer.template.alibaba.com
 response if ${url} ~= /^https:\/\/guide-acs\.m\.taobao\.com\/gw\/mtop\.taobao\.(?:cloudvideo\.video\.query|wireless\.home\.splash\.awesome\.get)/i then script("https://rucu6.pages.dev/Scripts/myblockads.js") with tag="taobao_1", requires_body=true
 response if ${url} ~= /^https:\/\/poplayer\.template\.alibaba\.com\/\w+\.json/i then script("https://rucu6.pages.dev/Scripts/myblockads.js") with tag="taobao_2", requires_body=true
 
+# 阿里云盘 //*api.alipan.com, member.alipan.com
+response if ${url} ~= /^https:\/\/(biz)?api\.alipan\.com\/apps\/v\d\/users?\/home\/(?:news|widgets)/i then script("https://rucu6.pages.dev/Scripts/adrive.js") with tag="aliyun_mine", requires_body=true
+response if ${url} ~= /^https:\/\/member\.alipan\.com\/v1\/users\/onboard_list/i then script("https://rucu6.pages.dev/Scripts/adrive.js") with tag="aliyun_board", requires_body=true
+
 # 泊链停车缴费 //*.bolinkpay.com
 response if ${url} ~= /^https:\/\/[^\/]+\.bolinkpay\.com\/((nj\/|nw\/)?unionapi\/(index\.html|ad\/(getad|popUpBehavior))|capp\/api\/(information\/(getad|queryWxMotivate)|cappadinfo\/getADInfo))(\?|$)/i && ${response.status} == 200 then script("https://rucu6.pages.dev/Scripts/myblockads.js") with tag="bolink_parking_ads", requires_body=true, binary_body_mode=false
 
@@ -532,4 +520,4 @@
 response if ${url} ~= /^https:\/\/jzts\.cmpassport\.com\/personalized\/getPushContent/i then script("https://rucu6.pages.dev/Scripts/cloud139.js") with tag="cloud139_2", requires_body=true
 
 [MITM]
-hostname=ad.12306.cn, mobile.12306.cn, list-app-m.i4.cn, *api.alipan.com, member.alipan.com, acs.m.taobao.com, gw.alicdn.com, heic.alicdn.com, guide-acs.m.taobao.com, poplayer.template.alibaba.com, *.bolinkpay.com, pan.baidu.com, 2023.redircdn.com, www.washpayer.com, oneapph5.dongfeng-nissan.com.cn, api.douban.com, img3.doubanio.com, qnmob3.doubanio.com, image.mybank.icbc.com.cn, hfapp-service.qweather.net, acs-m.freshippo.com, gab.122.gov.cn, api.coolapk.com, adserviceretry.kglink.cn, gateway.kugou.com, p0.pipi.cn, mme.api.moji.com, sns.api.moji.com, flowplus.meituan.net, img.meituan.net, s3plus.meituan.net, home.mi.com, gql.reddit.com, gql-fed.reddit.com, a.cpiccdn.com, osg-service.sgcc.com.cn, api.xiachufang.com, mp.weixin.qq.com, weixin110.qq.com, security.wechat.com, marketing-aibox.v.mitvos.com, api.m.mi.com, shop-api.retail.mi.com, xiaomishop.retail.mi.com, gateway.sccncdn.com, gateway.starcharge.com, api-gateway-pan.xunlei.com, api-shoulei-ssl.xunlei.com, conf-m-ssl.xunlei.com, login-service.mobile-bank.psbc.com, wallet.95516.com, mobilepaas.abchina.com.cn, client.app.coc.10086.cn, clientaccess.10086.cn, ad.mcloud.139.com, jzts.cmpassport.com
+hostname=ad.12306.cn, mobile.12306.cn, acs.m.taobao.com, heic.alicdn.com, guide-acs.m.taobao.com, poplayer.template.alibaba.com, *api.alipan.com, member.alipan.com, *.bolinkpay.com, 2023.redircdn.com, www.washpayer.com, api.coolapk.com, adserviceretry.kglink.cn, gateway.kugou.com, weixin110.qq.com, security.wechat.com, api.m.mi.com, shop-api.retail.mi.com, api-gateway-pan.xunlei.com, mobilepaas.abchina.com.cn, client.app.coc.10086.cn, clientaccess.10086.cn, ad.mcloud.139.com, jzts.cmpassport.com, list-app-m.i4.cn, gw.alicdn.com, pan.baidu.com, oneapph5.dongfeng-nissan.com.cn, api.douban.com, img3.doubanio.com, qnmob3.doubanio.com, image.mybank.icbc.com.cn, hfapp-service.qweather.net, acs-m.freshippo.com, gab.122.gov.cn, p0.pipi.cn, mme.api.moji.com, sns.api.moji.com, flowplus.meituan.net, img.meituan.net, s3plus.meituan.net, home.mi.com, gql.reddit.com, gql-fed.reddit.com, a.cpiccdn.com, osg-service.sgcc.com.cn, api.xiachufang.com, mp.weixin.qq.com, marketing-aibox.v.mitvos.com, xiaomishop.retail.mi.com, gateway.sccncdn.com, gateway.starcharge.com, api-shoulei-ssl.xunlei.com, conf-m-ssl.xunlei.com, login-service.mobile-bank.psbc.com, wallet.95516.com

```
</details>
- 处理 res/parsed/RuCu6/config/myblockads.lpx · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -54,7 +54,6 @@
 DOMAIN, nsclick.baidu.com, REJECT
 
 # 百度地图
-DOMAIN, afd.baidu.com, REJECT
 DOMAIN, afdconf.baidu.com, REJECT
 DOMAIN, lc.map.baidu.com, REJECT
 IP-CIDR, 180.76.76.112/32, REJECT, no-resolve
@@ -118,7 +117,6 @@
 DOMAIN-SUFFIX, adintl.cn, REJECT
 DOMAIN-SUFFIX, ads.linkedin.com, REJECT
 DOMAIN-SUFFIX, ads.vungle.com, REJECT
-DOMAIN-SUFFIX, adservice.google.com, REJECT
 DOMAIN-SUFFIX, adukwai.com, REJECT
 DOMAIN-SUFFIX, adx.hubcloud.com.cn, REJECT
 DOMAIN-SUFFIX, anythinktech.com, REJECT
@@ -126,7 +124,6 @@
 DOMAIN-SUFFIX, applvn.com, REJECT
 DOMAIN-SUFFIX, appsflyer.com, REJECT
 DOMAIN-SUFFIX, appsflyersdk.com, REJECT
-DOMAIN-SUFFIX, googleadservices.com, REJECT
 DOMAIN-SUFFIX, googleadsserving.cn, REJECT
 DOMAIN-SUFFIX, googlesyndication.com, REJECT
 DOMAIN-SUFFIX, googletagservices.com, REJECT
@@ -134,7 +131,6 @@
 DOMAIN-SUFFIX, mdt.qq.com, REJECT
 DOMAIN-SUFFIX, miaozhen.com, REJECT
 DOMAIN-SUFFIX, ubixioe.com, REJECT
-DOMAIN-SUFFIX, unityads.unity3d.com, REJECT
 DOMAIN-SUFFIX, v.smtcdns.com, REJECT
 DOMAIN, ad.toutiao.com, REJECT
 DOMAIN, ad.zijieapi.com, REJECT
@@ -170,7 +166,6 @@
 DOMAIN, open.e.kuaishou.com, REJECT
 DOMAIN, open.kuaishou.com, REJECT
 DOMAIN, pagead2.googlesyndication-cn.com, REJECT
-DOMAIN, pagead2.googlesyndication.com, REJECT
 #DOMAIN, s3.pstatp.com, REJECT
 DOMAIN, s3a.pstatp.com, REJECT
 DOMAIN, sdk.e.qq.com, REJECT
@@ -278,9 +273,7 @@
 DOMAIN-SUFFIX, ugdtimg.com, REJECT
 DOMAIN, ad.tencentvideo.com, REJECT
 DOMAIN, adsmind.apdcdn.tc.qq.com, REJECT
-DOMAIN, adsmind.gdtimg.com, REJECT
 DOMAIN, adsmind.tc.qq.com, REJECT
-DOMAIN, adsmind.ugdtimg.com, REJECT
 DOMAIN, adstats.tencentvideo.com, REJECT
 DOMAIN, huatuocode.huatuo.qq.com, REJECT
 #DOMAIN, info4.video.qq.com, REJECT
@@ -291,12 +284,9 @@
 DOMAIN, otheve.beacon.qq.com, REJECT
 DOMAIN, pgdt.gtimg.cn, REJECT
 DOMAIN, pgdt.gtimg.com, REJECT
-DOMAIN, pgdt.ugdtimg.com, REJECT
 DOMAIN, pro.bugly.qq.com, REJECT
-DOMAIN, qzs.gdtimg.com, REJECT
 DOMAIN, qzs.qq.com, REJECT
 DOMAIN, rmonitor.qq.com, REJECT
-DOMAIN, sdk.e.qq.com, REJECT
 DOMAIN, sdkconfig.video.qq.com, REJECT
 DOMAIN, splashqqlive.gtimg.com, REJECT
 DOMAIN, tmead.y.qq.com, REJECT
@@ -311,7 +301,6 @@
 DOMAIN, adserviceretry.kglink.cn, DIRECT
 DOMAIN, ad.tencentmusic.com, REJECT
 DOMAIN, ads.service.kugou.com, REJECT
-DOMAIN, adserviceretry.kugou.com, REJECT
 DOMAIN, adsfile.bssdlbig.kugou.com, REJECT
 DOMAIN, adsfilebssdlbig.tx.kugou.com, REJECT
 DOMAIN, adstats.tencentmusic.com, REJECT
@@ -322,7 +311,6 @@
 DOMAIN, mobilelog.kugou.com, REJECT
 DOMAIN, rich.kuwo.cn, REJECT
 DOMAIN, splashimgbssdl.yun.kugou.com, REJECT
-DOMAIN, tmead.y.qq.com, REJECT
 
 # 天猫精灵
 AND, ((URL-REGEX, "^http:\/\/.+\/amdc\/mobileDispatch"), (USER-AGENT, "TmallGenie*")), REJECT
@@ -362,10 +350,6 @@
 # 爱思助手 //list-app-m.i4.cn
 request if ${url} ~= /^https:\/\/list-app-m\.i4\.cn\/(?:adclickcb|getHotSearchList|getopfstadinfo)\.xhtml/i then reject(404)
 
-# 阿里云盘 //*api.alipan.com, member.alipan.com
-request if ${url} ~= /^https:\/\/api\.alipan\.com\/adrive\/v1\/file\/getTopFolders/i then reject_dict(200)
-request if ${url} ~= /^https:\/\/member\.alipan\.com\/v2\/activity\/sign_in_luckyBottle/i then reject_dict(200)
-
 # 阿里巴巴 //acs.m.taobao.com, heic.alicdn.com, guide-acs.m.taobao.com, poplayer.template.alibaba.com
 request if ${url} ~= /^https:\/\/(?:gw|heic)\.alicdn\.com\/imgextra\/i\d\/\d*\/?[\w!]+-\d-(?:octopus|tps)-(?:1080|1125)-\d{4}\.(?:jpg|png)_(?:1\d{3}|9\d{2})x(?:\d|1\d{3}|9\d{2})q[59]0/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/acs\.m\.taobao\.com\/gw\/mtop\.alibaba\.advertisementservice\.getadv/i then reject_dict(200)
@@ -380,6 +364,10 @@
 request if ${url} ~= /^https:\/\/guide-acs\.m\.taobao\.com\/gw\/mtop\.relationrecommend\.pailitaorecommend\.recommend/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/guide-acs\.m\.taobao\.com\/gw\/mtop\.taobao\.(?:volvo\.secondfloor\.getconfig|shot\.resources\.load|wireless\.home\.(newface|splash)\.awesome\.get)/i then reject_dict(200)
 
+# 阿里云盘 //*api.alipan.com, member.alipan.com
+request if ${url} ~= /^https:\/\/api\.alipan\.com\/adrive\/v1\/file\/getTopFolders/i then reject_dict(200)
+request if ${url} ~= /^https:\/\/member\.alipan\.com\/v2\/activity\/sign_in_luckyBottle/i then reject_dict(200)
+
 # 百度云 //pan.baidu.com
 request if ${url} ~= /^https:\/\/pan\.baidu\.com\/(?:act\/|aipic\/|aisearch\/|api\/getsyscfg\?|buy\/adx?\/|rest\/)/i then reject_dict(200)
 
@@ -416,10 +404,6 @@
 request if ${url} ~= /^https:\/\/p0\.pipi\.cn\/(?:adAdmin|mediaplus\/maoyantong_ads_fe)\/\w+\.(?:jpe?g|png)\?imageMogr2\/thumbnail\/(?:860x0|880x0|!165x165|!1049x1169)/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/p0\.pipi\.cn\/(?:adAdmin|mediaplus\/maoyantong_ads_fe)\/\w+\.jpe?g\?imageMogr2\/quality\//i then reject_dict(200)
 
-# 墨迹天气 //mme.api.moji.com, sns.api.moji.com
-request if ${url} ~= /^https:\/\/sns\.api\.moji\.com\/(?:forum|user\/dynamic_v[89]\/json)\//i then reject_dict(200)
-response if ${url} ~= /^https:\/\/mme\.api\.moji\.com\/json\/entrance\/list$/i then response.json.jq(`del(.entrance_region_res_list[] | select(.region_name == "皇冠区域" or .region_name == "banner区")) | .entrance_region_res_list[].entrance_res_list |= if . then map(select(.entrance_name | . != "墨迹钱包" and . != "墨圈")) else . end`)
-
 # 每日万年历
 request if ${url} ~= /^http:\/\/app-cdn\.2q10\.com\/app\/ical\/honored\?/i then reject_dict(200)
 
@@ -434,6 +418,10 @@
 # 米家 //home.mi.com
 request if ${url} ~= /^https:\/\/home\.mi\.com\/cgi-op\/api\/v1\/recommendation\/(?:banner|carousel\/banners|myTab|openingBanner)/i then reject_dict(200)
 
+# 墨迹天气 //mme.api.moji.com, sns.api.moji.com
+request if ${url} ~= /^https:\/\/sns\.api\.moji\.com\/(?:forum|user\/dynamic_v[89]\/json)\//i then reject_dict(200)
+response if ${url} ~= /^https:\/\/mme\.api\.moji\.com\/json\/entrance\/list$/i then response.json.jq(`del(.entrance_region_res_list[] | select(.region_name == "皇冠区域" or .region_name == "banner区")) | .entrance_region_res_list[].entrance_res_list |= if . then map(select(.entrance_name | . != "墨迹钱包" and . != "墨圈")) else . end`)
+
 # Reddit //gql.reddit.com, gql-fed.reddit.com
 response if ${url} ~= /^https:\/\/gql(-fed)?\.reddit\.com/i then response.json.jq(`jq-path=https://rucu6.pages.dev/JQLang/reddit.jq`)
 
@@ -443,15 +431,12 @@
 # 网上国网 //osg-service.sgcc.com.cn
 request if ${url} ~= /^https:\/\/osg-service\.sgcc\.com\.cn:18600\/emss-pfa-appset-front\/bootpageoutter\//i then reject_dict(200)
 
-# 下厨房 //api.xiachufang.com
-request if ${url} ~= /^https:\/\/api\.xiachufang\.com\/v2\/ad\//i then reject_dict(200)
-response if ${url} ~= /^https:\/\/api\.xiachufang\.com\/v2\/homepage\/paged_waterfall_recommendations\.json/i then response.json.jq(`.multiplex_cells |= map(select(.recommendation_cell.label != "广告"))`)
-
 # 微信 //mp.weixin.qq.com
 request if ${url} ~= /^https:\/\/mp\.weixin\.qq\.com\/mp\/(?:cps_product_info|getappmsgad|getbizbanner|jsmonitor|masonryfeed|relatedarticle|relatedsearchword)/i then reject_dict(200)
 
-# 小米音箱 //marketing-aibox.v.mitvos.com
-request if ${url} ~= /^https:\/\/marketing-aibox\.v\.mitvos\.com\/(?:advertise|payGuide\/halfScreenMulti)\//i then reject_dict(200)
+# 下厨房 //api.xiachufang.com
+request if ${url} ~= /^https:\/\/api\.xiachufang\.com\/v2\/ad\//i then reject_dict(200)
+response if ${url} ~= /^https:\/\/api\.xiachufang\.com\/v2\/homepage\/paged_waterfall_recommendations\.json/i then response.json.jq(`.multiplex_cells |= map(select(.recommendation_cell.label != "广告"))`)
 
 # 小米商城 //api.m.mi.com, shop-api.retail.mi.com, xiaomishop.retail.mi.com
 request if ${url} ~= /^https:\/\/api\.m\.mi\.com\/(?:v1\/(?:app\/popup_info|home\/page_feed|home\/recommendBlank|misearch\/search_input|product\/recommendv2)|v2\/search\/search_default)/i then reject_dict(200)
@@ -469,6 +454,9 @@
 response if ${url} ~= /^https:\/\/shop-api\.retail\.mi\.com\/mtop\/mf\/usercenter\/personalHome/i then response.json.delete(`data.carouselAD`)
 response if ${url} ~= /^https:\/\/xiaomishop\.retail\.mi\.com\/mtop\/xiaomishop\/product\/info/i then response.json.delete([`data.carouselAdInfo`, `data.product.floatWindow`])
 
+# 小米音箱 //marketing-aibox.v.mitvos.com
+request if ${url} ~= /^https:\/\/marketing-aibox\.v\.mitvos\.com\/(?:advertise|payGuide\/halfScreenMulti)\//i then reject_dict(200)
+
 # 星星充电 //gateway.sccncdn.com, gateway.starcharge.com
 request if ${url} ~= /^https:\/\/gateway\.sccncdn\.com\/app\/v2\/apiV2\/advertisement\/marke\/list\//i then reject_dict(200)
 request if ${url} ~= /^https:\/\/gateway\.starcharge\.com\/app\/(?:api\/advertisement|v2\/apiV2\/advertisement\/marke)\/list/i then reject_dict(200)
@@ -488,14 +476,14 @@
 request if ${url} ~= /^https:\/\/ad\.12306\.cn\/ad\/ser\/getAdList$/i then script("https://rucu6.pages.dev/Scripts/12306.js") with tag="12306_splash", requires_body=true
 request if ${url} ~= /^https:\/\/mobile\.12306\.cn\/otsmobile\/app\/mgs\/mgw\.htm$/i then script("https://rucu6.pages.dev/Scripts/header.js") with tag="12306_ads"
 
-# 阿里云盘 //*api.alipan.com, member.alipan.com
-response if ${url} ~= /^https:\/\/(biz)?api\.alipan\.com\/apps\/v\d\/users?\/home\/(?:news|widgets)/i then script("https://rucu6.pages.dev/Scripts/adrive.js") with tag="aliyun_mine", requires_body=true
-response if ${url} ~= /^https:\/\/member\.alipan\.com\/v1\/users\/onboard_list/i then script("https://rucu6.pages.dev/Scripts/adrive.js") with tag="aliyun_board", requires_body=true
-
 # 阿里巴巴 //acs.m.taobao.com, heic.alicdn.com, guide-acs.m.taobao.com, poplayer.template.alibaba.com
 response if ${url} ~= /^https:\/\/guide-acs\.m\.taobao\.com\/gw\/mtop\.taobao\.(?:cloudvideo\.video\.query|wireless\.home\.splash\.awesome\.get)/i then script("https://rucu6.pages.dev/Scripts/myblockads.js") with tag="taobao_1", requires_body=true
 response if ${url} ~= /^https:\/\/poplayer\.template\.alibaba\.com\/\w+\.json/i then script("https://rucu6.pages.dev/Scripts/myblockads.js") with tag="taobao_2", requires_body=true
 
+# 阿里云盘 //*api.alipan.com, member.alipan.com
+response if ${url} ~= /^https:\/\/(biz)?api\.alipan\.com\/apps\/v\d\/users?\/home\/(?:news|widgets)/i then script("https://rucu6.pages.dev/Scripts/adrive.js") with tag="aliyun_mine", requires_body=true
+response if ${url} ~= /^https:\/\/member\.alipan\.com\/v1\/users\/onboard_list/i then script("https://rucu6.pages.dev/Scripts/adrive.js") with tag="aliyun_board", requires_body=true
+
 # 泊链停车缴费 //*.bolinkpay.com
 response if ${url} ~= /^https:\/\/[^\/]+\.bolinkpay\.com\/((nj\/|nw\/)?unionapi\/(index\.html|ad\/(getad|popUpBehavior))|capp\/api\/(information\/(getad|queryWxMotivate)|cappadinfo\/getADInfo))(\?|$)/i && ${response.status} == 200 then script("https://rucu6.pages.dev/Scripts/myblockads.js") with tag="bolink_parking_ads", requires_body=true, binary_body_mode=false
 
@@ -532,4 +520,4 @@
 response if ${url} ~= /^https:\/\/jzts\.cmpassport\.com\/personalized\/getPushContent/i then script("https://rucu6.pages.dev/Scripts/cloud139.js") with tag="cloud139_2", requires_body=true
 
 [MITM]
-hostname=ad.12306.cn, mobile.12306.cn, list-app-m.i4.cn, *api.alipan.com, member.alipan.com, acs.m.taobao.com, gw.alicdn.com, heic.alicdn.com, guide-acs.m.taobao.com, poplayer.template.alibaba.com, *.bolinkpay.com, pan.baidu.com, 2023.redircdn.com, www.washpayer.com, oneapph5.dongfeng-nissan.com.cn, api.douban.com, img3.doubanio.com, qnmob3.doubanio.com, image.mybank.icbc.com.cn, hfapp-service.qweather.net, acs-m.freshippo.com, gab.122.gov.cn, api.coolapk.com, adserviceretry.kglink.cn, gateway.kugou.com, p0.pipi.cn, mme.api.moji.com, sns.api.moji.com, flowplus.meituan.net, img.meituan.net, s3plus.meituan.net, home.mi.com, gql.reddit.com, gql-fed.reddit.com, a.cpiccdn.com, osg-service.sgcc.com.cn, api.xiachufang.com, mp.weixin.qq.com, weixin110.qq.com, security.wechat.com, marketing-aibox.v.mitvos.com, api.m.mi.com, shop-api.retail.mi.com, xiaomishop.retail.mi.com, gateway.sccncdn.com, gateway.starcharge.com, api-gateway-pan.xunlei.com, api-shoulei-ssl.xunlei.com, conf-m-ssl.xunlei.com, login-service.mobile-bank.psbc.com, wallet.95516.com, mobilepaas.abchina.com.cn, client.app.coc.10086.cn, clientaccess.10086.cn, ad.mcloud.139.com, jzts.cmpassport.com
+hostname=ad.12306.cn, mobile.12306.cn, acs.m.taobao.com, heic.alicdn.com, guide-acs.m.taobao.com, poplayer.template.alibaba.com, *api.alipan.com, member.alipan.com, *.bolinkpay.com, 2023.redircdn.com, www.washpayer.com, api.coolapk.com, adserviceretry.kglink.cn, gateway.kugou.com, weixin110.qq.com, security.wechat.com, api.m.mi.com, shop-api.retail.mi.com, api-gateway-pan.xunlei.com, mobilepaas.abchina.com.cn, client.app.coc.10086.cn, clientaccess.10086.cn, ad.mcloud.139.com, jzts.cmpassport.com, list-app-m.i4.cn, gw.alicdn.com, pan.baidu.com, oneapph5.dongfeng-nissan.com.cn, api.douban.com, img3.doubanio.com, qnmob3.doubanio.com, image.mybank.icbc.com.cn, hfapp-service.qweather.net, acs-m.freshippo.com, gab.122.gov.cn, p0.pipi.cn, mme.api.moji.com, sns.api.moji.com, flowplus.meituan.net, img.meituan.net, s3plus.meituan.net, home.mi.com, gql.reddit.com, gql-fed.reddit.com, a.cpiccdn.com, osg-service.sgcc.com.cn, api.xiachufang.com, mp.weixin.qq.com, marketing-aibox.v.mitvos.com, xiaomishop.retail.mi.com, gateway.sccncdn.com, gateway.starcharge.com, api-shoulei-ssl.xunlei.com, conf-m-ssl.xunlei.com, login-service.mobile-bank.psbc.com, wallet.95516.com

```
</details>
- 原始 res/source/RuCu6/config/webpage.lpx · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -14,34 +14,38 @@
 DOMAIN, yhg007.com, PROXY
 
 [Rewrite]
+# Avple 跳转弹窗 //asserts.avple.tv
+request if ${url} ~= /^https:\/\/asserts\.avple\.tv\/file\/avple-images\/ad\.js/i then reject(404)
+
+# E-Hentai (https://e-hentai.org) //e-hentai.org, exhentai.org
+request if ${url} ~= /^https:\/\/exhentai\.org/i then redirect(307, "https://e-hentai.org")
+
 # 解决 GitHub 速率限制返回429问题
 #request if ${url} ~= /^https:\/\/(?:avatars|gist|raw)\.githubusercontent\.com\//i then request.header.set("Accept-Language", "en-us")
 #request if ${url} ~= /^https:\/\/github\.com\//i then request.header.set("Accept-Language", "en-us")
 
-# 桌面端请使用 https://google.com/ncr
-# 谷歌服务重定向 //*.google.cn
-request if ${url} ~= /^https?:\/\/(www\.)?(?:g|google)\.cn/i then redirect(302, "https://www.google.com")
-request if ${url} ~= /^https?:\/\/translate\.google\.cn/i then redirect(302, "https://translate.google.com")
-
-# Avple 跳转弹窗 //asserts.avple.tv
-request if ${url} ~= /^https:\/\/asserts\.avple\.tv\/file\/avple-images\/ad\.js/i then reject(404)
-
 # 可莉仓库解除 UA 限制 //kelee.one
 request if ${url} ~= /https:\/\/(rule\.)?kelee\.one\//i then request.header.set("user-agent", "Loon/786 CFNetwork/1568.200.51 Darwin/24.1.0")
 response if ${url} ~= /https:\/\/(rule\.)?kelee\.one\//i then response.header.add("content-disposition", "inline")
 response if ${url} ~= /https:\/\/(rule\.)?kelee\.one\//i then response.header.set("content-type", "text/plain; charset=utf-8")
 
-# E-Hentai (https://e-hentai.org) //e-hentai.org, exhentai.org
-request if ${url} ~= /^https:\/\/exhentai\.org/i then redirect(307, "https://e-hentai.org")
-
 # PornHub (https://cn.pornhub.com/) //*.pornhub.com
-request if ${url} ~= /^https:\/\/cn\.pornhub\.com\/\?utm/i then reject(404)
-request if ${url} ~= /^https:\/\/cn\.pornhub\.com\/(?:interstitial|_xa\/ads)/i then reject_dict(200)
 request if ${url} ~= /^(https:\/\/cn\.pornhub\.com\/view_video\.php\?viewkey=[^&]+)&.*$/i as urlMatch then redirect(302, "${urlMatch.1}")
+request if ${url} ~= /^https:\/\/cn\.pornhub\.com\/(?:interstitial|_xa\/ads)/i then reject_dict(200)
+request if ${url} ~= /^https:\/\/cn\.pornhub\.com\/\?utm/i then reject(404)
 request if ${url} ~= /^https:\/\/www\.pornhub\.com\/\?utm/i then reject(404)
 request if ${url} ~= /^https:\/\/www\.pornhub\.com\//i then redirect(302, "https://cn.pornhub.com/")
 
+# 桌面端请使用 https://google.com/ncr
+# 谷歌服务重定向 //*.google.cn
+request if ${url} ~= /^https?:\/\/(www\.)?(?:g|google)\.cn/i then redirect(302, "https://www.google.com")
+request if ${url} ~= /^https?:\/\/translate\.google\.cn/i then redirect(302, "https://translate.google.com")
+
 [Script]
+# ======= ooxx ======= #
+# 123AV //123av.com, www.123av.com, sadie-shop.site, *.sadie-shop.site
+response if ${url} ~= /^https:\/\/(?:(www\.)?123av\.com|([^\/]+\.)?sadie-shop\.site)\/(?!(favicon|css|js|img|images|api|cdn-cgi|robots\.txt|sitemap))/i && ${response.status} == 200 then script("https://rucu6.pages.dev/Scripts/webpage/123av.js") with tag="123av_web_ads", requires_body=true, binary_body_mode=false
+
 # ======= 普通网页 ======= #
 # 百度 //boxer.baidu.com, m.baidu.com, www.baidu.com, zhidao.baidu.com
 request if ${url} ~= /^https:\/\/boxer\.baidu\.com\/scheme\?scheme/i then script("https://rucu6.pages.dev/Scripts/baidu/baiduNoRedirect.js") with tag="baidu_boxer", requires_body=true, binary_body_mode=false
@@ -51,35 +55,18 @@
 # 豆瓣 //m.douban.com
 response if ${url} ~= /^https:\/\/m\.douban\.com\/(?:movie|tv)\/subject\//i then script("https://rucu6.pages.dev/Scripts/webpage/myblockads.js") with tag="douban_web_ads", requires_body=true, binary_body_mode=false
 
+# E-Hentai //e-hentai.org
+response if ${url} ~= /^https:\/\/e-hentai\.org\/g\//i then script("https://rucu6.pages.dev/Scripts/webpage/ehentai.js") with tag="ehentai_web_ads", requires_body=true, binary_body_mode=false
+
 # 观影 //www.hgeme.com, www.xn--wcv59z.com
 response if ${url} ~= /^https:\/\/www\.(?:hgeme|xn--wcv59z)\.com\//i then script("https://rucu6.pages.dev/Scripts/webpage/myblockads.js") with tag="guanying_web_ads", requires_body=true, binary_body_mode=false
 
-# 移花宫 //yhg007.com, *.111107?.xyz
-response if ${url} ~= /^https:\/\/(?:yhg007\.com|[a-z]{8}\.111107\d\.xyz)\/hash\/(?:[a-fA-F0-9]{40}|[A-Z2-7]{32})\.html/i then script("https://rucu6.pages.dev/Scripts/webpage/myblockads.js") with tag="yihuagong_hash_ad", requires_body=true, binary_body_mode=false
-response if ${url} ~= /^https:\/\/(?:yhg007\.com|[a-z]{8}\.111107\d\.xyz)\/search-[^\/]+\.html/i then script("https://rucu6.pages.dev/Scripts/webpage/myblockads.js") with tag="yihuagong_search_ads", requires_body=true, binary_body_mode=false
-
-# ======= ooxx ======= #
-# 123AV //123av.com, www.123av.com, sadie-shop.site, *.sadie-shop.site
-response if ${url} ~= /^https:\/\/(?:(www\.)?123av\.com|([^\/]+\.)?sadie-shop\.site)\/(?!(favicon|css|js|img|images|api|cdn-cgi|robots\.txt|sitemap))/i && ${response.status} == 200 then script("https://rucu6.pages.dev/Scripts/webpage/123av.js") with tag="123av_web_ads", requires_body=true, binary_body_mode=false
+# Hanime1 //hanime1.me
+response if ${url} ~= /^https:\/\/hanime1\.me\/(?!(favicon|css|js|cdn-cgi|load))/i then script("https://rucu6.pages.dev/Scripts/webpage/hanime.js") with tag="hanime_web_ads", requires_body=true, binary_body_mode=false
 
 # 黑料网 //18hlw.com, 8olbt.imsatcmn.cc
 response if ${url} ~= /^https:\/\/(?:18hlw\.com|8olbt\.imsatcmn\.cc|heiliao\.com)\//i then script("https://rucu6.pages.dev/Scripts/webpage/myblockads.js") with tag="18hlw_web_ads", requires_body=true, binary_body_mode=false
 
-# 什么值得冲 //javranking.cc
-response if ${url} ~= /^https:\/\/javranking\.cc\/(?:zh-hans|en)\//i then script("https://rucu6.pages.dev/Scripts/webpage/myblockads.js") with tag="javrk_web_ads", requires_body=true, binary_body_mode=false
-
-# 夜未央 //miniapp2.52ywy.com
-response if ${url} ~= /^https:\/\/miniapp2\.52ywy\.com\/(?:ywyminiappbot\/(?:getLatest|getLatestAll|getCategoryVideos|getSearch|series|movies|tv|av|getbloger)|player\/getPlayer)(\?|$)/i then script("https://rucu6.pages.dev/Scripts/webpage/52ywy.js") with tag="52ywy_web_ads", requires_body=true, binary_body_mode=false
-
-# 字母圈 //*.zimuquan*.top, *.zimuquan*.uk, *.zimuquan*.com
-response if ${url} ~= /^https?:\/\/[^\/]*zimuquan[^\/]*\/index\.php\/vod\/play\//i then script("https://rucu6.pages.dev/Scripts/webpage/zimuquan.js") with tag="zmq_web_ads", requires_body=true, binary_body_mode=false
-
-# E-Hentai //e-hentai.org
-response if ${url} ~= /^https:\/\/e-hentai\.org\/g\//i then script("https://rucu6.pages.dev/Scripts/webpage/ehentai.js") with tag="ehentai_web_ads", requires_body=true, binary_body_mode=false
-
-# Hanime1 //hanime1.me
-response if ${url} ~= /^https:\/\/hanime1\.me\/(?!(favicon|css|js|cdn-cgi|load))/i then script("https://rucu6.pages.dev/Scripts/webpage/hanime.js") with tag="hanime_web_ads", requires_body=true, binary_body_mode=false
-
 # JavDB //javdb.com
 response if ${url} ~= /^https:\/\/javdb\.com\/(?!over18\?)/i && ${response.status} == 200 then script("https://rucu6.pages.dev/Scripts/webpage/myblockads.js") with tag="javdb_web_ads", requires_body=true, binary_body_mode=false
 
@@ -89,8 +76,21 @@
 # PornHub //*.pornhub.com
 response if ${url} ~= /^https:\/\/cn\.pornhub\.com\/(?!api\/|front\/|get-allowed-cookies\?|manifest\.|svvt\/|user\/|utils\/)/i then script("https://rucu6.pages.dev/Scripts/webpage/pornhub.js") with tag="pornhub_web_ads", requires_body=true, binary_body_mode=false
 
+# 什么值得冲 //javranking.cc
+response if ${url} ~= /^https:\/\/javranking\.cc\/(?:zh-hans|en)\//i then script("https://rucu6.pages.dev/Scripts/webpage/myblockads.js") with tag="javrk_web_ads", requires_body=true, binary_body_mode=false
+
 # wumaobi //wumaobi.com
 response if ${url} ~= /^https:\/\/(?:baihubi\.com|baihuse\.com|paipancon\.com|wumaob\.com|wumaobi\.com|wumaobi\.org)\//i then script("https://rucu6.pages.dev/Scripts/webpage/myblockads.js") with tag="wumaobi_web_ads", requires_body=true, binary_body_mode=false
 
+# 夜未央 //miniapp2.52ywy.com
+response if ${url} ~= /^https:\/\/miniapp2\.52ywy\.com\/(?:ywyminiappbot\/(?:getLatest|getLatestAll|getCategoryVideos|getSearch|series|movies|tv|av|getbloger)|player\/getPlayer)(\?|$)/i then script("https://rucu6.pages.dev/Scripts/webpage/52ywy.js") with tag="52ywy_web_ads", requires_body=true, binary_body_mode=false
+
+# 移花宫 //yhg007.com, *.111107?.xyz
+response if ${url} ~= /^https:\/\/(?:yhg007\.com|[a-z]{8}\.111107\d\.xyz)\/hash\/(?:[a-fA-F0-9]{40}|[A-Z2-7]{32})\.html/i then script("https://rucu6.pages.dev/Scripts/webpage/myblockads.js") with tag="yihuagong_hash_ad", requires_body=true, binary_body_mode=false
+response if ${url} ~= /^https:\/\/(?:yhg007\.com|[a-z]{8}\.111107\d\.xyz)\/search-[^\/]+\.html/i then script("https://rucu6.pages.dev/Scripts/webpage/myblockads.js") with tag="yihuagong_search_ads", requires_body=true, binary_body_mode=false
+
+# 字母圈 //*.zimuquan*.top, *.zimuquan*.uk, *.zimuquan*.com
+response if ${url} ~= /^https?:\/\/[^\/]*zimuquan[^\/]*\/index\.php\/vod\/play\//i then script("https://rucu6.pages.dev/Scripts/webpage/zimuquan.js") with tag="zmq_web_ads", requires_body=true, binary_body_mode=false
+
 [MITM]
-hostname=*.google.cn, asserts.avple.tv, kelee.one, rule.kelee.one, e-hentai.org, exhentai.org, *.pornhub.com, boxer.baidu.com, m.baidu.com, www.baidu.com, zhidao.baidu.com, m.douban.com, www.hgeme.com, www.xn--wcv59z.com, yhg007.com, *.111107?.xyz, 123av.com, www.123av.com, sadie-shop.site, *.sadie-shop.site, 18hlw.com, 8olbt.imsatcmn.cc, heiliao.com, javranking.cc, miniapp2.52ywy.com, *.zimuquan*.top, *.zimuquan*.uk, *.zimuquan*.com, hanime1.me, javdb.com, missav.ai, missav.fans, missav.ws, wumaobi.com, paipancon.com, baihuse.com, wumaob.com, wumaobi.org, baihubi.com
+hostname=123av.com, www.123av.com, sadie-shop.site, *.sadie-shop.site, boxer.baidu.com, m.baidu.com, www.baidu.com, zhidao.baidu.com, m.douban.com, e-hentai.org, www.hgeme.com, www.xn--wcv59z.com, hanime1.me, 18hlw.com, 8olbt.imsatcmn.cc, javdb.com, missav.ai, missav.fans, missav.ws, *.pornhub.com, javranking.cc, wumaobi.com, miniapp2.52ywy.com, yhg007.com, *.111107?.xyz, *.zimuquan*.top, *.zimuquan*.uk, *.zimuquan*.com, *.google.cn, asserts.avple.tv, kelee.one, rule.kelee.one, exhentai.org, heiliao.com, paipancon.com, baihuse.com, wumaob.com, wumaobi.org, baihubi.com

```
</details>
- 处理 res/parsed/RuCu6/config/webpage.lpx · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -14,34 +14,38 @@
 DOMAIN, yhg007.com, PROXY
 
 [Rewrite]
+# Avple 跳转弹窗 //asserts.avple.tv
+request if ${url} ~= /^https:\/\/asserts\.avple\.tv\/file\/avple-images\/ad\.js/i then reject(404)
+
+# E-Hentai (https://e-hentai.org) //e-hentai.org, exhentai.org
+request if ${url} ~= /^https:\/\/exhentai\.org/i then redirect(307, "https://e-hentai.org")
+
 # 解决 GitHub 速率限制返回429问题
 #request if ${url} ~= /^https:\/\/(?:avatars|gist|raw)\.githubusercontent\.com\//i then request.header.set("Accept-Language", "en-us")
 #request if ${url} ~= /^https:\/\/github\.com\//i then request.header.set("Accept-Language", "en-us")
 
-# 桌面端请使用 https://google.com/ncr
-# 谷歌服务重定向 //*.google.cn
-request if ${url} ~= /^https?:\/\/(www\.)?(?:g|google)\.cn/i then redirect(302, "https://www.google.com")
-request if ${url} ~= /^https?:\/\/translate\.google\.cn/i then redirect(302, "https://translate.google.com")
-
-# Avple 跳转弹窗 //asserts.avple.tv
-request if ${url} ~= /^https:\/\/asserts\.avple\.tv\/file\/avple-images\/ad\.js/i then reject(404)
-
 # 可莉仓库解除 UA 限制 //kelee.one
 request if ${url} ~= /https:\/\/(rule\.)?kelee\.one\//i then request.header.set("user-agent", "Loon/786 CFNetwork/1568.200.51 Darwin/24.1.0")
 response if ${url} ~= /https:\/\/(rule\.)?kelee\.one\//i then response.header.add("content-disposition", "inline")
 response if ${url} ~= /https:\/\/(rule\.)?kelee\.one\//i then response.header.set("content-type", "text/plain; charset=utf-8")
 
-# E-Hentai (https://e-hentai.org) //e-hentai.org, exhentai.org
-request if ${url} ~= /^https:\/\/exhentai\.org/i then redirect(307, "https://e-hentai.org")
-
 # PornHub (https://cn.pornhub.com/) //*.pornhub.com
-request if ${url} ~= /^https:\/\/cn\.pornhub\.com\/\?utm/i then reject(404)
-request if ${url} ~= /^https:\/\/cn\.pornhub\.com\/(?:interstitial|_xa\/ads)/i then reject_dict(200)
 request if ${url} ~= /^(https:\/\/cn\.pornhub\.com\/view_video\.php\?viewkey=[^&]+)&.*$/i as urlMatch then redirect(302, "${urlMatch.1}")
+request if ${url} ~= /^https:\/\/cn\.pornhub\.com\/(?:interstitial|_xa\/ads)/i then reject_dict(200)
+request if ${url} ~= /^https:\/\/cn\.pornhub\.com\/\?utm/i then reject(404)
 request if ${url} ~= /^https:\/\/www\.pornhub\.com\/\?utm/i then reject(404)
 request if ${url} ~= /^https:\/\/www\.pornhub\.com\//i then redirect(302, "https://cn.pornhub.com/")
 
+# 桌面端请使用 https://google.com/ncr
+# 谷歌服务重定向 //*.google.cn
+request if ${url} ~= /^https?:\/\/(www\.)?(?:g|google)\.cn/i then redirect(302, "https://www.google.com")
+request if ${url} ~= /^https?:\/\/translate\.google\.cn/i then redirect(302, "https://translate.google.com")
+
 [Script]
+# ======= ooxx ======= #
+# 123AV //123av.com, www.123av.com, sadie-shop.site, *.sadie-shop.site
+response if ${url} ~= /^https:\/\/(?:(www\.)?123av\.com|([^\/]+\.)?sadie-shop\.site)\/(?!(favicon|css|js|img|images|api|cdn-cgi|robots\.txt|sitemap))/i && ${response.status} == 200 then script("https://rucu6.pages.dev/Scripts/webpage/123av.js") with tag="123av_web_ads", requires_body=true, binary_body_mode=false
+
 # ======= 普通网页 ======= #
 # 百度 //boxer.baidu.com, m.baidu.com, www.baidu.com, zhidao.baidu.com
 request if ${url} ~= /^https:\/\/boxer\.baidu\.com\/scheme\?scheme/i then script("https://rucu6.pages.dev/Scripts/baidu/baiduNoRedirect.js") with tag="baidu_boxer", requires_body=true, binary_body_mode=false
@@ -51,35 +55,18 @@
 # 豆瓣 //m.douban.com
 response if ${url} ~= /^https:\/\/m\.douban\.com\/(?:movie|tv)\/subject\//i then script("https://rucu6.pages.dev/Scripts/webpage/myblockads.js") with tag="douban_web_ads", requires_body=true, binary_body_mode=false
 
+# E-Hentai //e-hentai.org
+response if ${url} ~= /^https:\/\/e-hentai\.org\/g\//i then script("https://rucu6.pages.dev/Scripts/webpage/ehentai.js") with tag="ehentai_web_ads", requires_body=true, binary_body_mode=false
+
 # 观影 //www.hgeme.com, www.xn--wcv59z.com
 response if ${url} ~= /^https:\/\/www\.(?:hgeme|xn--wcv59z)\.com\//i then script("https://rucu6.pages.dev/Scripts/webpage/myblockads.js") with tag="guanying_web_ads", requires_body=true, binary_body_mode=false
 
-# 移花宫 //yhg007.com, *.111107?.xyz
-response if ${url} ~= /^https:\/\/(?:yhg007\.com|[a-z]{8}\.111107\d\.xyz)\/hash\/(?:[a-fA-F0-9]{40}|[A-Z2-7]{32})\.html/i then script("https://rucu6.pages.dev/Scripts/webpage/myblockads.js") with tag="yihuagong_hash_ad", requires_body=true, binary_body_mode=false
-response if ${url} ~= /^https:\/\/(?:yhg007\.com|[a-z]{8}\.111107\d\.xyz)\/search-[^\/]+\.html/i then script("https://rucu6.pages.dev/Scripts/webpage/myblockads.js") with tag="yihuagong_search_ads", requires_body=true, binary_body_mode=false
-
-# ======= ooxx ======= #
-# 123AV //123av.com, www.123av.com, sadie-shop.site, *.sadie-shop.site
-response if ${url} ~= /^https:\/\/(?:(www\.)?123av\.com|([^\/]+\.)?sadie-shop\.site)\/(?!(favicon|css|js|img|images|api|cdn-cgi|robots\.txt|sitemap))/i && ${response.status} == 200 then script("https://rucu6.pages.dev/Scripts/webpage/123av.js") with tag="123av_web_ads", requires_body=true, binary_body_mode=false
+# Hanime1 //hanime1.me
+response if ${url} ~= /^https:\/\/hanime1\.me\/(?!(favicon|css|js|cdn-cgi|load))/i then script("https://rucu6.pages.dev/Scripts/webpage/hanime.js") with tag="hanime_web_ads", requires_body=true, binary_body_mode=false
 
 # 黑料网 //18hlw.com, 8olbt.imsatcmn.cc
 response if ${url} ~= /^https:\/\/(?:18hlw\.com|8olbt\.imsatcmn\.cc|heiliao\.com)\//i then script("https://rucu6.pages.dev/Scripts/webpage/myblockads.js") with tag="18hlw_web_ads", requires_body=true, binary_body_mode=false
 
-# 什么值得冲 //javranking.cc
-response if ${url} ~= /^https:\/\/javranking\.cc\/(?:zh-hans|en)\//i then script("https://rucu6.pages.dev/Scripts/webpage/myblockads.js") with tag="javrk_web_ads", requires_body=true, binary_body_mode=false
-
-# 夜未央 //miniapp2.52ywy.com
-response if ${url} ~= /^https:\/\/miniapp2\.52ywy\.com\/(?:ywyminiappbot\/(?:getLatest|getLatestAll|getCategoryVideos|getSearch|series|movies|tv|av|getbloger)|player\/getPlayer)(\?|$)/i then script("https://rucu6.pages.dev/Scripts/webpage/52ywy.js") with tag="52ywy_web_ads", requires_body=true, binary_body_mode=false
-
-# 字母圈 //*.zimuquan*.top, *.zimuquan*.uk, *.zimuquan*.com
-response if ${url} ~= /^https?:\/\/[^\/]*zimuquan[^\/]*\/index\.php\/vod\/play\//i then script("https://rucu6.pages.dev/Scripts/webpage/zimuquan.js") with tag="zmq_web_ads", requires_body=true, binary_body_mode=false
-
-# E-Hentai //e-hentai.org
-response if ${url} ~= /^https:\/\/e-hentai\.org\/g\//i then script("https://rucu6.pages.dev/Scripts/webpage/ehentai.js") with tag="ehentai_web_ads", requires_body=true, binary_body_mode=false
-
-# Hanime1 //hanime1.me
-response if ${url} ~= /^https:\/\/hanime1\.me\/(?!(favicon|css|js|cdn-cgi|load))/i then script("https://rucu6.pages.dev/Scripts/webpage/hanime.js") with tag="hanime_web_ads", requires_body=true, binary_body_mode=false
-
 # JavDB //javdb.com
 response if ${url} ~= /^https:\/\/javdb\.com\/(?!over18\?)/i && ${response.status} == 200 then script("https://rucu6.pages.dev/Scripts/webpage/myblockads.js") with tag="javdb_web_ads", requires_body=true, binary_body_mode=false
 
@@ -89,8 +76,21 @@
 # PornHub //*.pornhub.com
 response if ${url} ~= /^https:\/\/cn\.pornhub\.com\/(?!api\/|front\/|get-allowed-cookies\?|manifest\.|svvt\/|user\/|utils\/)/i then script("https://rucu6.pages.dev/Scripts/webpage/pornhub.js") with tag="pornhub_web_ads", requires_body=true, binary_body_mode=false
 
+# 什么值得冲 //javranking.cc
+response if ${url} ~= /^https:\/\/javranking\.cc\/(?:zh-hans|en)\//i then script("https://rucu6.pages.dev/Scripts/webpage/myblockads.js") with tag="javrk_web_ads", requires_body=true, binary_body_mode=false
+
 # wumaobi //wumaobi.com
 response if ${url} ~= /^https:\/\/(?:baihubi\.com|baihuse\.com|paipancon\.com|wumaob\.com|wumaobi\.com|wumaobi\.org)\//i then script("https://rucu6.pages.dev/Scripts/webpage/myblockads.js") with tag="wumaobi_web_ads", requires_body=true, binary_body_mode=false
 
+# 夜未央 //miniapp2.52ywy.com
+response if ${url} ~= /^https:\/\/miniapp2\.52ywy\.com\/(?:ywyminiappbot\/(?:getLatest|getLatestAll|getCategoryVideos|getSearch|series|movies|tv|av|getbloger)|player\/getPlayer)(\?|$)/i then script("https://rucu6.pages.dev/Scripts/webpage/52ywy.js") with tag="52ywy_web_ads", requires_body=true, binary_body_mode=false
+
+# 移花宫 //yhg007.com, *.111107?.xyz
+response if ${url} ~= /^https:\/\/(?:yhg007\.com|[a-z]{8}\.111107\d\.xyz)\/hash\/(?:[a-fA-F0-9]{40}|[A-Z2-7]{32})\.html/i then script("https://rucu6.pages.dev/Scripts/webpage/myblockads.js") with tag="yihuagong_hash_ad", requires_body=true, binary_body_mode=false
+response if ${url} ~= /^https:\/\/(?:yhg007\.com|[a-z]{8}\.111107\d\.xyz)\/search-[^\/]+\.html/i then script("https://rucu6.pages.dev/Scripts/webpage/myblockads.js") with tag="yihuagong_search_ads", requires_body=true, binary_body_mode=false
+
+# 字母圈 //*.zimuquan*.top, *.zimuquan*.uk, *.zimuquan*.com
+response if ${url} ~= /^https?:\/\/[^\/]*zimuquan[^\/]*\/index\.php\/vod\/play\//i then script("https://rucu6.pages.dev/Scripts/webpage/zimuquan.js") with tag="zmq_web_ads", requires_body=true, binary_body_mode=false
+
 [MITM]
-hostname=*.google.cn, asserts.avple.tv, kelee.one, rule.kelee.one, e-hentai.org, exhentai.org, *.pornhub.com, boxer.baidu.com, m.baidu.com, www.baidu.com, zhidao.baidu.com, m.douban.com, www.hgeme.com, www.xn--wcv59z.com, yhg007.com, *.111107?.xyz, 123av.com, www.123av.com, sadie-shop.site, *.sadie-shop.site, 18hlw.com, 8olbt.imsatcmn.cc, heiliao.com, javranking.cc, miniapp2.52ywy.com, *.zimuquan*.top, *.zimuquan*.uk, *.zimuquan*.com, hanime1.me, javdb.com, missav.ai, missav.fans, missav.ws, wumaobi.com, paipancon.com, baihuse.com, wumaob.com, wumaobi.org, baihubi.com
+hostname=123av.com, www.123av.com, sadie-shop.site, *.sadie-shop.site, boxer.baidu.com, m.baidu.com, www.baidu.com, zhidao.baidu.com, m.douban.com, e-hentai.org, www.hgeme.com, www.xn--wcv59z.com, hanime1.me, 18hlw.com, 8olbt.imsatcmn.cc, javdb.com, missav.ai, missav.fans, missav.ws, *.pornhub.com, javranking.cc, wumaobi.com, miniapp2.52ywy.com, yhg007.com, *.111107?.xyz, *.zimuquan*.top, *.zimuquan*.uk, *.zimuquan*.com, *.google.cn, asserts.avple.tv, kelee.one, rule.kelee.one, exhentai.org, heiliao.com, paipancon.com, baihuse.com, wumaob.com, wumaobi.org, baihubi.com

```
</details>
- 原始 res/source/RuCu6/config/weibo.lpx · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -22,58 +22,58 @@
 DOMAIN, u1.img.mobile.sina.cn, REJECT
 
 [Rewrite]
-# 首页,签到,发布按钮,侧边栏,右上角红包,顶部标签页,侧边栏提醒,超话标签页悬浮,顶部直播
-request if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/(?:ug\/checkin\/list|push\/daily|push\/info)/i then reject_dict(200)
-request if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/!\/live\/media_homelist\?/i then reject_dict(200)
-
-# 详情页,超话,评论区,看图界面,个人主页,我的页面,信息流,商品橱窗,视频流,视频号,视频调查,话题卡片
-request if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/comments\/bullet_screens\?/i then reject_dict(200)
-request if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/photo\/info\?/i then reject_dict(200)
-request if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/statuses\/(?:container_positive|push_info)/i then reject_dict(200)
-request if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/vote\/get_vote_detail\?/i then reject_dict(200)
-request if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/!\/chaohua\/discovery\/home_bottom\/switch\?/i then reject_dict(200)
-request if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/!\/huati\/(?:discovery_home_bottom_getdotinfo|mobile_discovery_searchchange)/i then reject_dict(200)
-request if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/!\/wbox\/\w+\/(?:home_bottom_modal|interest_category)/i then reject_dict(200)
-
 # 发现页,热门微博信息流,搜索列表,热搜提醒,猜你想搜,视频流红包
-request if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/search\/(?:container_discover|finder_nav_polling)\?/i then reject_dict(200)
+request if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/!\/(?:search\/finder_nav_polling|sug\/list\/finderchange|was\/finder\/searchbarchange)\?/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/hot\/hours_spotlight\?/i then reject_dict(200)
+request if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/search\/(?:container_discover|finder_nav_polling)\?/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/video\/redpacket\?/i then reject_dict(200)
-request if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/!\/(?:search\/finder_nav_polling|sug\/list\/finderchange|was\/finder\/searchbarchange)\?/i then reject_dict(200)
-
-# 视频页
-request if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/video\/tiny_video_info_show\?/i then reject_dict(200)
 
 # 开屏广告 //*.uve.weibo.com
 request if ${url} ~= /^https:\/\/bootrealtime\.uve\.weibo\.com\/v[23]\/ad\/realtime/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/sdkapp\.uve\.weibo\.com\/interface\/sdk\/(?:get-lbs-cell-info\.php|sdkconfig\.php)/i then reject_dict(200)
 
+# 视频页
+request if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/video\/tiny_video_info_show\?/i then reject_dict(200)
+
+# 首页,签到,发布按钮,侧边栏,右上角红包,顶部标签页,侧边栏提醒,超话标签页悬浮,顶部直播
+request if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/!\/live\/media_homelist\?/i then reject_dict(200)
+request if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/(?:ug\/checkin\/list|push\/daily|push\/info)/i then reject_dict(200)
+
 # 微博长文章推广
 request if ${url} ~= /^https:\/\/card\.weibo\.com\/article\/m\/aj\/(?:reward|uvead)/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/weibo\.com\/ttarticle\/x\/m\/aj\/(?:reward|uvead)/i then reject_dict(200)
 
+# 详情页,超话,评论区,看图界面,个人主页,我的页面,信息流,商品橱窗,视频流,视频号,视频调查,话题卡片
+request if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/!\/chaohua\/discovery\/home_bottom\/switch\?/i then reject_dict(200)
+request if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/!\/huati\/(?:discovery_home_bottom_getdotinfo|mobile_discovery_searchchange)/i then reject_dict(200)
+request if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/!\/wbox\/\w+\/(?:home_bottom_modal|interest_category)/i then reject_dict(200)
+request if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/comments\/bullet_screens\?/i then reject_dict(200)
+request if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/photo\/info\?/i then reject_dict(200)
+request if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/statuses\/(?:container_positive|push_info)/i then reject_dict(200)
+request if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/vote\/get_vote_detail\?/i then reject_dict(200)
+
 [Script]
-response if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/(?:checkin\/show|client\/publisher_list|push\/active)/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="移除首页推广", requires_body=true
-response if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/groups\/allgroups\/v2\?/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="移除首页顶部标签", requires_body=true
+response if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/!\/huati\/discovery_home_bottom_channels\?/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="移除超话顶部标签", requires_body=true
 response if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/(?:cardlist|page)/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="移除信息流广告", requires_body=true
-response if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/comments\/build_comments\?/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="移除评论区广告", requires_body=true
+response if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/(?:checkin\/show|client\/publisher_list|push\/active)/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="移除首页推广", requires_body=true
 response if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/(?:container\/asyn|flowlist|flowpage)/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="移除个人微博详情页广告", requires_body=true
+response if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/comments\/build_comments\?/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="移除评论区广告", requires_body=true
+response if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/direct_messages\/user_list\?/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="移除消息页列表广告", requires_body=true
 response if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/friendships\/(?:create|destroy)/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="移除关注、取消关注弹窗", requires_body=true
+response if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/groups\/allgroups\/v2\?/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="移除首页顶部标签", requires_body=true
+response if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/messageflow\/notice\?/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="移除消息页提醒", requires_body=true
 response if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/profile\/(?:container_timeline|dealatt|me|statuses\/tab|userinfo)/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="移除个人主页广告", requires_body=true
+response if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/search\/(?:container_timeline|finder)\?/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="移除热门微博信息流广告", requires_body=true
+response if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/searchall\?/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="移除发现页搜索结果广告", requires_body=true
 response if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/shproxy\/chaohua\/discovery\/searchactive\?/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="移除超话搜索页广告", requires_body=true
 response if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/statuses\/(?:comments_expand_child|container_detail_comment)/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="移除评论区广告", requires_body=true
 response if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/statuses\/(?:container_detail\?|container_timeline(?:_hot|_topic|_topicpage|_unread)?|repost_timeline|unread_hot_timeline)/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="移除信息流广告", requires_body=true
 response if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/statuses\/(?:extend|show)\?/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="移除微博详情页广告", requires_body=true
 response if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/video\/(?:full_screen_stream|tiny_stream_mid_detail|tiny_stream_video_list)\?/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="移除视频流广告", requires_body=true
-response if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/!\/huati\/discovery_home_bottom_channels\?/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="移除超话顶部标签", requires_body=true
-response if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/direct_messages\/user_list\?/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="移除消息页列表广告", requires_body=true
-response if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/messageflow\/notice\?/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="移除消息页提醒", requires_body=true
-response if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/search\/(?:container_timeline|finder)\?/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="移除热门微博信息流广告", requires_body=true
-response if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/searchall\?/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="移除发现页搜索结果广告", requires_body=true
 response if ${url} ~= /^https:\/\/bootpreload\.uve\.weibo\.com\/v[12]\/ad\/preload/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="移除开屏广告 preload", requires_body=true
+response if ${url} ~= /^https:\/\/new\.vip\.weibo\.cn\/aj\/appicon\/list\?/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="会员图标", requires_body=true
 response if ${url} ~= /^https:\/\/sdkapp\.uve\.weibo\.com\/interface\/sdk\/sdkad\.php/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="移除开屏广告 sdkad", requires_body=true
 response if ${url} ~= /^https:\/\/wbapp\.uve\.weibo\.com\/(?:preload\/get_ad|wbapplua\/wbpullad\.lua)/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="移除开屏广告 wbapplua", requires_body=true
-response if ${url} ~= /^https:\/\/new\.vip\.weibo\.cn\/aj\/appicon\/list\?/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="会员图标", requires_body=true
 
 [MITM]
 hostname=*.weibo.cn, *.weibo.com, weibo.com

```
</details>
- 处理 res/parsed/RuCu6/config/weibo.lpx · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -22,58 +22,58 @@
 DOMAIN, u1.img.mobile.sina.cn, REJECT
 
 [Rewrite]
-# 首页,签到,发布按钮,侧边栏,右上角红包,顶部标签页,侧边栏提醒,超话标签页悬浮,顶部直播
-request if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/(?:ug\/checkin\/list|push\/daily|push\/info)/i then reject_dict(200)
-request if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/!\/live\/media_homelist\?/i then reject_dict(200)
-
-# 详情页,超话,评论区,看图界面,个人主页,我的页面,信息流,商品橱窗,视频流,视频号,视频调查,话题卡片
-request if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/comments\/bullet_screens\?/i then reject_dict(200)
-request if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/photo\/info\?/i then reject_dict(200)
-request if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/statuses\/(?:container_positive|push_info)/i then reject_dict(200)
-request if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/vote\/get_vote_detail\?/i then reject_dict(200)
-request if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/!\/chaohua\/discovery\/home_bottom\/switch\?/i then reject_dict(200)
-request if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/!\/huati\/(?:discovery_home_bottom_getdotinfo|mobile_discovery_searchchange)/i then reject_dict(200)
-request if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/!\/wbox\/\w+\/(?:home_bottom_modal|interest_category)/i then reject_dict(200)
-
 # 发现页,热门微博信息流,搜索列表,热搜提醒,猜你想搜,视频流红包
-request if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/search\/(?:container_discover|finder_nav_polling)\?/i then reject_dict(200)
+request if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/!\/(?:search\/finder_nav_polling|sug\/list\/finderchange|was\/finder\/searchbarchange)\?/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/hot\/hours_spotlight\?/i then reject_dict(200)
+request if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/search\/(?:container_discover|finder_nav_polling)\?/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/video\/redpacket\?/i then reject_dict(200)
-request if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/!\/(?:search\/finder_nav_polling|sug\/list\/finderchange|was\/finder\/searchbarchange)\?/i then reject_dict(200)
-
-# 视频页
-request if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/video\/tiny_video_info_show\?/i then reject_dict(200)
 
 # 开屏广告 //*.uve.weibo.com
 request if ${url} ~= /^https:\/\/bootrealtime\.uve\.weibo\.com\/v[23]\/ad\/realtime/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/sdkapp\.uve\.weibo\.com\/interface\/sdk\/(?:get-lbs-cell-info\.php|sdkconfig\.php)/i then reject_dict(200)
 
+# 视频页
+request if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/video\/tiny_video_info_show\?/i then reject_dict(200)
+
+# 首页,签到,发布按钮,侧边栏,右上角红包,顶部标签页,侧边栏提醒,超话标签页悬浮,顶部直播
+request if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/!\/live\/media_homelist\?/i then reject_dict(200)
+request if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/(?:ug\/checkin\/list|push\/daily|push\/info)/i then reject_dict(200)
+
 # 微博长文章推广
 request if ${url} ~= /^https:\/\/card\.weibo\.com\/article\/m\/aj\/(?:reward|uvead)/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/weibo\.com\/ttarticle\/x\/m\/aj\/(?:reward|uvead)/i then reject_dict(200)
 
+# 详情页,超话,评论区,看图界面,个人主页,我的页面,信息流,商品橱窗,视频流,视频号,视频调查,话题卡片
+request if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/!\/chaohua\/discovery\/home_bottom\/switch\?/i then reject_dict(200)
+request if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/!\/huati\/(?:discovery_home_bottom_getdotinfo|mobile_discovery_searchchange)/i then reject_dict(200)
+request if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/!\/wbox\/\w+\/(?:home_bottom_modal|interest_category)/i then reject_dict(200)
+request if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/comments\/bullet_screens\?/i then reject_dict(200)
+request if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/photo\/info\?/i then reject_dict(200)
+request if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/statuses\/(?:container_positive|push_info)/i then reject_dict(200)
+request if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/vote\/get_vote_detail\?/i then reject_dict(200)
+
 [Script]
-response if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/(?:checkin\/show|client\/publisher_list|push\/active)/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="移除首页推广", requires_body=true
-response if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/groups\/allgroups\/v2\?/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="移除首页顶部标签", requires_body=true
+response if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/!\/huati\/discovery_home_bottom_channels\?/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="移除超话顶部标签", requires_body=true
 response if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/(?:cardlist|page)/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="移除信息流广告", requires_body=true
-response if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/comments\/build_comments\?/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="移除评论区广告", requires_body=true
+response if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/(?:checkin\/show|client\/publisher_list|push\/active)/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="移除首页推广", requires_body=true
 response if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/(?:container\/asyn|flowlist|flowpage)/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="移除个人微博详情页广告", requires_body=true
+response if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/comments\/build_comments\?/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="移除评论区广告", requires_body=true
+response if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/direct_messages\/user_list\?/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="移除消息页列表广告", requires_body=true
 response if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/friendships\/(?:create|destroy)/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="移除关注、取消关注弹窗", requires_body=true
+response if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/groups\/allgroups\/v2\?/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="移除首页顶部标签", requires_body=true
+response if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/messageflow\/notice\?/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="移除消息页提醒", requires_body=true
 response if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/profile\/(?:container_timeline|dealatt|me|statuses\/tab|userinfo)/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="移除个人主页广告", requires_body=true
+response if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/search\/(?:container_timeline|finder)\?/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="移除热门微博信息流广告", requires_body=true
+response if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/searchall\?/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="移除发现页搜索结果广告", requires_body=true
 response if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/shproxy\/chaohua\/discovery\/searchactive\?/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="移除超话搜索页广告", requires_body=true
 response if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/statuses\/(?:comments_expand_child|container_detail_comment)/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="移除评论区广告", requires_body=true
 response if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/statuses\/(?:container_detail\?|container_timeline(?:_hot|_topic|_topicpage|_unread)?|repost_timeline|unread_hot_timeline)/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="移除信息流广告", requires_body=true
 response if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/statuses\/(?:extend|show)\?/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="移除微博详情页广告", requires_body=true
 response if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/video\/(?:full_screen_stream|tiny_stream_mid_detail|tiny_stream_video_list)\?/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="移除视频流广告", requires_body=true
-response if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/!\/huati\/discovery_home_bottom_channels\?/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="移除超话顶部标签", requires_body=true
-response if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/direct_messages\/user_list\?/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="移除消息页列表广告", requires_body=true
-response if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/messageflow\/notice\?/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="移除消息页提醒", requires_body=true
-response if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/search\/(?:container_timeline|finder)\?/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="移除热门微博信息流广告", requires_body=true
-response if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/searchall\?/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="移除发现页搜索结果广告", requires_body=true
 response if ${url} ~= /^https:\/\/bootpreload\.uve\.weibo\.com\/v[12]\/ad\/preload/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="移除开屏广告 preload", requires_body=true
+response if ${url} ~= /^https:\/\/new\.vip\.weibo\.cn\/aj\/appicon\/list\?/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="会员图标", requires_body=true
 response if ${url} ~= /^https:\/\/sdkapp\.uve\.weibo\.com\/interface\/sdk\/sdkad\.php/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="移除开屏广告 sdkad", requires_body=true
 response if ${url} ~= /^https:\/\/wbapp\.uve\.weibo\.com\/(?:preload\/get_ad|wbapplua\/wbpullad\.lua)/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="移除开屏广告 wbapplua", requires_body=true
-response if ${url} ~= /^https:\/\/new\.vip\.weibo\.cn\/aj\/appicon\/list\?/i then script("https://rucu6.pages.dev/Scripts/weibo.js") with tag="会员图标", requires_body=true
 
 [MITM]
 hostname=*.weibo.cn, *.weibo.com, weibo.com

```
</details>
- 原始 res/source/RuCu6/config/xiaohongshu.lpx · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -13,36 +13,36 @@
 DOMAIN, t-ads.xiaohongshu.com, REJECT
 
 [Rewrite]
-# 小红书水印
-request if ${url} ~= /^https:\/\/ci\.xiaohongshu\.com\/system_config\/watermark/i then reject_img(200)
-
 # 惊喜弹窗
 request if ${url} ~= /^https:\/\/edith\.xiaohongshu\.com\/api\/sns\/v1\/surprisebox\/(?:get_style|open|submit_action)/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/www\.xiaohongshu\.com\/api\/marketing\/box\/trigger\?/i then reject_dict(200)
 
-# 信息流
-request if ${url} ~= /^https:\/\/edith\.xiaohongshu\.com\/api\/sns\/(?:v2\/guide\/user_banner|v3\/note\/guide)/i then reject_dict(200)
-request if ${url} ~= /^https:\/\/www\.xiaohongshu\.com\/api\/sns\/(?:v1\/ads\/resource|v2\/hey\/\w+\/hey_gallery)/i then reject_dict(200)
-
 # 搜索页
 response if ${url} ~= /^https:\/\/edith\.xiaohongshu\.com\/api\/sns\/v1\/search\/banner_list$/i then response.json.jq(`.data = {}`)
 response if ${url} ~= /^https:\/\/edith\.xiaohongshu\.com\/api\/sns\/v1\/search\/hot_list$/i then response.json.jq(`.data.items = []`)
 response if ${url} ~= /^https:\/\/edith\.xiaohongshu\.com\/api\/sns\/v4\/search\/hint/i then response.json.jq(`.data.hint_words = []`)
 response if ${url} ~= /^https:\/\/edith\.xiaohongshu\.com\/api\/sns\/v4\/search\/trending\?/i then response.json.jq(`.data.queries = [] | .data.hint_word = {}`)
 
+# 小红书水印
+request if ${url} ~= /^https:\/\/ci\.xiaohongshu\.com\/system_config\/watermark/i then reject_img(200)
+
+# 信息流
+request if ${url} ~= /^https:\/\/edith\.xiaohongshu\.com\/api\/sns\/(?:v2\/guide\/user_banner|v3\/note\/guide)/i then reject_dict(200)
+request if ${url} ~= /^https:\/\/www\.xiaohongshu\.com\/api\/sns\/(?:v1\/ads\/resource|v2\/hey\/\w+\/hey_gallery)/i then reject_dict(200)
+
 [Script]
+response if ${url} ~= /^https:\/\/(?:edith|rec)\.xiaohongshu\.com\/api\/sns\/v6\/homefeed\?/i then script("https://rucu6.pages.dev/Scripts/xiaohongshu.js") with tag="移除信息流广告", requires_body=true
+response if ${url} ~= /^https:\/\/(?:edith|rec|www)\.xiaohongshu\.com\/api\/sns\/(?:v4\/note\/videofeed|v10\/note\/video\/save)/i then script("https://rucu6.pages.dev/Scripts/xiaohongshu.js") with tag="移除视频水印", requires_body=true
+response if ${url} ~= /^https:\/\/(?:edith|so)\.xiaohongshu\.com\/api\/sns\/v10\/search\/notes\?/i then script("https://rucu6.pages.dev/Scripts/xiaohongshu.js") with tag="移除搜索页广告", requires_body=true
+response if ${url} ~= /^https:\/\/edith\.xiaohongshu\.com\/api\/sns\/(?:v1\/interaction\/comment\/video\/download|v5\/note\/comment\/list)/i then script("https://rucu6.pages.dev/Scripts/xiaohongshu.js") with tag="移除评论区实况照片水印", requires_body=true
+response if ${url} ~= /^https:\/\/edith\.xiaohongshu\.com\/api\/sns\/(?:v2\/note\/feed|v3\/note\/videofeed)/i then script("https://rucu6.pages.dev/Scripts/xiaohongshu.js") with tag="移除图片和视频水印", requires_body=true
 response if ${url} ~= /^https:\/\/edith\.xiaohongshu\.com\/api\/sns\/v1\/note\/(?:imagefeed|live_photo\/save)/i then script("https://rucu6.pages.dev/Scripts/xiaohongshu.js") with tag="移除图片和实况照片水印", requires_body=true
 response if ${url} ~= /^https:\/\/edith\.xiaohongshu\.com\/api\/sns\/v1\/system\/service\/ui\/config\?/i then script("https://rucu6.pages.dev/Scripts/xiaohongshu.js") with tag="移除整体配置 ui", requires_body=true
 response if ${url} ~= /^https:\/\/edith\.xiaohongshu\.com\/api\/sns\/v1\/system_service\/config\?/i then script("https://rucu6.pages.dev/Scripts/xiaohongshu.js") with tag="移除开屏广告 config", requires_body=true
-response if ${url} ~= /^https:\/\/edith\.xiaohongshu\.com\/api\/sns\/v2\/system_service\/splash_config/i then script("https://rucu6.pages.dev/Scripts/xiaohongshu.js") with tag="移除开屏广告 splash_config", requires_body=true
 response if ${url} ~= /^https:\/\/edith\.xiaohongshu\.com\/api\/sns\/v2\/(?:note\/widgets|user\/followings\/followfeed)/i then script("https://rucu6.pages.dev/Scripts/xiaohongshu.js") with tag="移除详情页小部件、关注页感兴趣的人", requires_body=true
+response if ${url} ~= /^https:\/\/edith\.xiaohongshu\.com\/api\/sns\/v2\/system_service\/splash_config/i then script("https://rucu6.pages.dev/Scripts/xiaohongshu.js") with tag="移除开屏广告 splash_config", requires_body=true
 response if ${url} ~= /^https:\/\/edith\.xiaohongshu\.com\/api\/sns\/v4\/followfeed\?/i then script("https://rucu6.pages.dev/Scripts/xiaohongshu.js") with tag="移除信息流广告", requires_body=true
 response if ${url} ~= /^https:\/\/edith\.xiaohongshu\.com\/api\/sns\/v5\/recommend\/user\/follow_recommend\?/i then script("https://rucu6.pages.dev/Scripts/xiaohongshu.js") with tag="移除详情页感兴趣的人", requires_body=true
-response if ${url} ~= /^https:\/\/edith\.xiaohongshu\.com\/api\/sns\/(?:v1\/interaction\/comment\/video\/download|v5\/note\/comment\/list)/i then script("https://rucu6.pages.dev/Scripts/xiaohongshu.js") with tag="移除评论区实况照片水印", requires_body=true
-response if ${url} ~= /^https:\/\/edith\.xiaohongshu\.com\/api\/sns\/(?:v2\/note\/feed|v3\/note\/videofeed)/i then script("https://rucu6.pages.dev/Scripts/xiaohongshu.js") with tag="移除图片和视频水印", requires_body=true
-response if ${url} ~= /^https:\/\/(?:edith|rec)\.xiaohongshu\.com\/api\/sns\/v6\/homefeed\?/i then script("https://rucu6.pages.dev/Scripts/xiaohongshu.js") with tag="移除信息流广告", requires_body=true
-response if ${url} ~= /^https:\/\/(?:edith|so)\.xiaohongshu\.com\/api\/sns\/v10\/search\/notes\?/i then script("https://rucu6.pages.dev/Scripts/xiaohongshu.js") with tag="移除搜索页广告", requires_body=true
-response if ${url} ~= /^https:\/\/(?:edith|rec|www)\.xiaohongshu\.com\/api\/sns\/(?:v4\/note\/videofeed|v10\/note\/video\/save)/i then script("https://rucu6.pages.dev/Scripts/xiaohongshu.js") with tag="移除视频水印", requires_body=true
 
 [MITM]
 hostname=ci.xiaohongshu.com, edith.xiaohongshu.com, rec.xiaohongshu.com, so.xiaohongshu.com, www.xiaohongshu.com

```
</details>
- 处理 res/parsed/RuCu6/config/xiaohongshu.lpx · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -13,36 +13,36 @@
 DOMAIN, t-ads.xiaohongshu.com, REJECT
 
 [Rewrite]
-# 小红书水印
-request if ${url} ~= /^https:\/\/ci\.xiaohongshu\.com\/system_config\/watermark/i then reject_img(200)
-
 # 惊喜弹窗
 request if ${url} ~= /^https:\/\/edith\.xiaohongshu\.com\/api\/sns\/v1\/surprisebox\/(?:get_style|open|submit_action)/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/www\.xiaohongshu\.com\/api\/marketing\/box\/trigger\?/i then reject_dict(200)
 
-# 信息流
-request if ${url} ~= /^https:\/\/edith\.xiaohongshu\.com\/api\/sns\/(?:v2\/guide\/user_banner|v3\/note\/guide)/i then reject_dict(200)
-request if ${url} ~= /^https:\/\/www\.xiaohongshu\.com\/api\/sns\/(?:v1\/ads\/resource|v2\/hey\/\w+\/hey_gallery)/i then reject_dict(200)
-
 # 搜索页
 response if ${url} ~= /^https:\/\/edith\.xiaohongshu\.com\/api\/sns\/v1\/search\/banner_list$/i then response.json.jq(`.data = {}`)
 response if ${url} ~= /^https:\/\/edith\.xiaohongshu\.com\/api\/sns\/v1\/search\/hot_list$/i then response.json.jq(`.data.items = []`)
 response if ${url} ~= /^https:\/\/edith\.xiaohongshu\.com\/api\/sns\/v4\/search\/hint/i then response.json.jq(`.data.hint_words = []`)
 response if ${url} ~= /^https:\/\/edith\.xiaohongshu\.com\/api\/sns\/v4\/search\/trending\?/i then response.json.jq(`.data.queries = [] | .data.hint_word = {}`)
 
+# 小红书水印
+request if ${url} ~= /^https:\/\/ci\.xiaohongshu\.com\/system_config\/watermark/i then reject_img(200)
+
+# 信息流
+request if ${url} ~= /^https:\/\/edith\.xiaohongshu\.com\/api\/sns\/(?:v2\/guide\/user_banner|v3\/note\/guide)/i then reject_dict(200)
+request if ${url} ~= /^https:\/\/www\.xiaohongshu\.com\/api\/sns\/(?:v1\/ads\/resource|v2\/hey\/\w+\/hey_gallery)/i then reject_dict(200)
+
 [Script]
+response if ${url} ~= /^https:\/\/(?:edith|rec)\.xiaohongshu\.com\/api\/sns\/v6\/homefeed\?/i then script("https://rucu6.pages.dev/Scripts/xiaohongshu.js") with tag="移除信息流广告", requires_body=true
+response if ${url} ~= /^https:\/\/(?:edith|rec|www)\.xiaohongshu\.com\/api\/sns\/(?:v4\/note\/videofeed|v10\/note\/video\/save)/i then script("https://rucu6.pages.dev/Scripts/xiaohongshu.js") with tag="移除视频水印", requires_body=true
+response if ${url} ~= /^https:\/\/(?:edith|so)\.xiaohongshu\.com\/api\/sns\/v10\/search\/notes\?/i then script("https://rucu6.pages.dev/Scripts/xiaohongshu.js") with tag="移除搜索页广告", requires_body=true
+response if ${url} ~= /^https:\/\/edith\.xiaohongshu\.com\/api\/sns\/(?:v1\/interaction\/comment\/video\/download|v5\/note\/comment\/list)/i then script("https://rucu6.pages.dev/Scripts/xiaohongshu.js") with tag="移除评论区实况照片水印", requires_body=true
+response if ${url} ~= /^https:\/\/edith\.xiaohongshu\.com\/api\/sns\/(?:v2\/note\/feed|v3\/note\/videofeed)/i then script("https://rucu6.pages.dev/Scripts/xiaohongshu.js") with tag="移除图片和视频水印", requires_body=true
 response if ${url} ~= /^https:\/\/edith\.xiaohongshu\.com\/api\/sns\/v1\/note\/(?:imagefeed|live_photo\/save)/i then script("https://rucu6.pages.dev/Scripts/xiaohongshu.js") with tag="移除图片和实况照片水印", requires_body=true
 response if ${url} ~= /^https:\/\/edith\.xiaohongshu\.com\/api\/sns\/v1\/system\/service\/ui\/config\?/i then script("https://rucu6.pages.dev/Scripts/xiaohongshu.js") with tag="移除整体配置 ui", requires_body=true
 response if ${url} ~= /^https:\/\/edith\.xiaohongshu\.com\/api\/sns\/v1\/system_service\/config\?/i then script("https://rucu6.pages.dev/Scripts/xiaohongshu.js") with tag="移除开屏广告 config", requires_body=true
-response if ${url} ~= /^https:\/\/edith\.xiaohongshu\.com\/api\/sns\/v2\/system_service\/splash_config/i then script("https://rucu6.pages.dev/Scripts/xiaohongshu.js") with tag="移除开屏广告 splash_config", requires_body=true
 response if ${url} ~= /^https:\/\/edith\.xiaohongshu\.com\/api\/sns\/v2\/(?:note\/widgets|user\/followings\/followfeed)/i then script("https://rucu6.pages.dev/Scripts/xiaohongshu.js") with tag="移除详情页小部件、关注页感兴趣的人", requires_body=true
+response if ${url} ~= /^https:\/\/edith\.xiaohongshu\.com\/api\/sns\/v2\/system_service\/splash_config/i then script("https://rucu6.pages.dev/Scripts/xiaohongshu.js") with tag="移除开屏广告 splash_config", requires_body=true
 response if ${url} ~= /^https:\/\/edith\.xiaohongshu\.com\/api\/sns\/v4\/followfeed\?/i then script("https://rucu6.pages.dev/Scripts/xiaohongshu.js") with tag="移除信息流广告", requires_body=true
 response if ${url} ~= /^https:\/\/edith\.xiaohongshu\.com\/api\/sns\/v5\/recommend\/user\/follow_recommend\?/i then script("https://rucu6.pages.dev/Scripts/xiaohongshu.js") with tag="移除详情页感兴趣的人", requires_body=true
-response if ${url} ~= /^https:\/\/edith\.xiaohongshu\.com\/api\/sns\/(?:v1\/interaction\/comment\/video\/download|v5\/note\/comment\/list)/i then script("https://rucu6.pages.dev/Scripts/xiaohongshu.js") with tag="移除评论区实况照片水印", requires_body=true
-response if ${url} ~= /^https:\/\/edith\.xiaohongshu\.com\/api\/sns\/(?:v2\/note\/feed|v3\/note\/videofeed)/i then script("https://rucu6.pages.dev/Scripts/xiaohongshu.js") with tag="移除图片和视频水印", requires_body=true
-response if ${url} ~= /^https:\/\/(?:edith|rec)\.xiaohongshu\.com\/api\/sns\/v6\/homefeed\?/i then script("https://rucu6.pages.dev/Scripts/xiaohongshu.js") with tag="移除信息流广告", requires_body=true
-response if ${url} ~= /^https:\/\/(?:edith|so)\.xiaohongshu\.com\/api\/sns\/v10\/search\/notes\?/i then script("https://rucu6.pages.dev/Scripts/xiaohongshu.js") with tag="移除搜索页广告", requires_body=true
-response if ${url} ~= /^https:\/\/(?:edith|rec|www)\.xiaohongshu\.com\/api\/sns\/(?:v4\/note\/videofeed|v10\/note\/video\/save)/i then script("https://rucu6.pages.dev/Scripts/xiaohongshu.js") with tag="移除视频水印", requires_body=true
 
 [MITM]
 hostname=ci.xiaohongshu.com, edith.xiaohongshu.com, rec.xiaohongshu.com, so.xiaohongshu.com, www.xiaohongshu.com

```
</details>
- 原始 res/source/RuCu6/config/youtube.lpx · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -21,12 +21,12 @@
 request if ${url} ~= /^https:\/\/www\.youtube\.com\/(pagead|pcs)\//i then reject(404)
 
 [Script]
+request if ${url} ~= /^https:\/\/youtubei\.googleapis\.com\/youtubei\/v1\/log_event(?:\?.*)?$/i then script("https://rucu6.pages.dev/Scripts/youtube/request_gholts.js") with tag="youtube_log-event", requires_body=true, binary_body_mode=true
 request if ${url} ~= /^https:\/\/youtubei\.googleapis\.com\/youtubei\/v1\/player\/ad_break(?:\?.*)?$/i then script("https://rucu6.pages.dev/Scripts/youtube/request_gholts.js") with tag="youtube_ad-break", requires_body=true, binary_body_mode=true
 request if ${url} ~= /^https?:\/\/[\w-]+\.googlevideo\.com\/initplayback(?!(?!.*[?&](?:rn|ack)=)(?=.*[?&]owc=(?:1|yes)(?:&|$))(?=.*[?&]pai=0(?:&|$)).*[?&]pvi=0(?:&|$))(?:\?.*)?$/i then script("https://rucu6.pages.dev/Scripts/youtube/request_gholts.js") with tag="youtube_init", requires_body=true, binary_body_mode=true
 request if ${url} ~= /^https?:\/\/[\w-]+\.googlevideo\.com\/videoplayback(?:\?.*)?$/i then script("https://rucu6.pages.dev/Scripts/youtube/request_gholts.js", {${autoHd}}) with enable=${autoHd}, tag="youtube_auto-hd", requires_body=true, binary_body_mode=true
-request if ${url} ~= /^https:\/\/youtubei\.googleapis\.com\/youtubei\/v1\/log_event(?:\?.*)?$/i then script("https://rucu6.pages.dev/Scripts/youtube/request_gholts.js") with tag="youtube_log-event", requires_body=true, binary_body_mode=true
-response if ${url} ~= /^https:\/\/youtubei\.googleapis\.com\/youtubei\/v1\/(?:navigation\/resolve_url|browse|next|player|search|reel\/reel_watch_sequence|guide|account\/get_setting|get_watch)(?:\?.*)?$/i then script("https://rucu6.pages.dev/Scripts/youtube/response_gholts.js", {${autoHd}, ${blockAi}, ${blockGames}, ${blockShorts}, ${blockStore}, ${blockUpload}, ${blockVerticalLive}, ${jumpAhead}, ${onTheGo}}) with tag="youtube_response", requires_body=true, binary_body_mode=true
 response if ${url} ~= /^https:\/\/youtubei\.googleapis\.com\/youtubei\/v1\/(?:config|log_event)(?:\?.*)?$/i then script("https://rucu6.pages.dev/Scripts/youtube/key_gholts.js") with tag="youtube_key", requires_body=true, binary_body_mode=true
+response if ${url} ~= /^https:\/\/youtubei\.googleapis\.com\/youtubei\/v1\/(?:navigation\/resolve_url|browse|next|player|search|reel\/reel_watch_sequence|guide|account\/get_setting|get_watch)(?:\?.*)?$/i then script("https://rucu6.pages.dev/Scripts/youtube/response_gholts.js", {${autoHd}, ${blockAi}, ${blockGames}, ${blockShorts}, ${blockStore}, ${blockUpload}, ${blockVerticalLive}, ${jumpAhead}, ${onTheGo}}) with tag="youtube_response", requires_body=true, binary_body_mode=true
 response if ${url} ~= /^https?:\/\/[\w-]+\.googlevideo\.com\/initplayback(?!(?!.*[?&](?:rn|ack)=)(?=.*[?&]owc=(?:1|yes)(?:&|$))(?=.*[?&]pai=0(?:&|$)).*[?&]pvi=0(?:&|$))(?:\?.*)?$/i then script("https://rucu6.pages.dev/Scripts/youtube/ump_gholts.js", {${autoHd}, ${blockAi}, ${blockGames}, ${blockStore}, ${blockVerticalLive}, ${jumpAhead}, ${onTheGo}}) with tag="youtube_ump", requires_body=true, binary_body_mode=true
 
 [MITM]

```
</details>
- 处理 res/parsed/RuCu6/config/youtube.lpx · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -21,12 +21,12 @@
 request if ${url} ~= /^https:\/\/www\.youtube\.com\/(pagead|pcs)\//i then reject(404)
 
 [Script]
+request if ${url} ~= /^https:\/\/youtubei\.googleapis\.com\/youtubei\/v1\/log_event(?:\?.*)?$/i then script("https://rucu6.pages.dev/Scripts/youtube/request_gholts.js") with tag="youtube_log-event", requires_body=true, binary_body_mode=true
 request if ${url} ~= /^https:\/\/youtubei\.googleapis\.com\/youtubei\/v1\/player\/ad_break(?:\?.*)?$/i then script("https://rucu6.pages.dev/Scripts/youtube/request_gholts.js") with tag="youtube_ad-break", requires_body=true, binary_body_mode=true
 request if ${url} ~= /^https?:\/\/[\w-]+\.googlevideo\.com\/initplayback(?!(?!.*[?&](?:rn|ack)=)(?=.*[?&]owc=(?:1|yes)(?:&|$))(?=.*[?&]pai=0(?:&|$)).*[?&]pvi=0(?:&|$))(?:\?.*)?$/i then script("https://rucu6.pages.dev/Scripts/youtube/request_gholts.js") with tag="youtube_init", requires_body=true, binary_body_mode=true
 request if ${url} ~= /^https?:\/\/[\w-]+\.googlevideo\.com\/videoplayback(?:\?.*)?$/i then script("https://rucu6.pages.dev/Scripts/youtube/request_gholts.js", {${autoHd}}) with enable=${autoHd}, tag="youtube_auto-hd", requires_body=true, binary_body_mode=true
-request if ${url} ~= /^https:\/\/youtubei\.googleapis\.com\/youtubei\/v1\/log_event(?:\?.*)?$/i then script("https://rucu6.pages.dev/Scripts/youtube/request_gholts.js") with tag="youtube_log-event", requires_body=true, binary_body_mode=true
-response if ${url} ~= /^https:\/\/youtubei\.googleapis\.com\/youtubei\/v1\/(?:navigation\/resolve_url|browse|next|player|search|reel\/reel_watch_sequence|guide|account\/get_setting|get_watch)(?:\?.*)?$/i then script("https://rucu6.pages.dev/Scripts/youtube/response_gholts.js", {${autoHd}, ${blockAi}, ${blockGames}, ${blockShorts}, ${blockStore}, ${blockUpload}, ${blockVerticalLive}, ${jumpAhead}, ${onTheGo}}) with tag="youtube_response", requires_body=true, binary_body_mode=true
 response if ${url} ~= /^https:\/\/youtubei\.googleapis\.com\/youtubei\/v1\/(?:config|log_event)(?:\?.*)?$/i then script("https://rucu6.pages.dev/Scripts/youtube/key_gholts.js") with tag="youtube_key", requires_body=true, binary_body_mode=true
+response if ${url} ~= /^https:\/\/youtubei\.googleapis\.com\/youtubei\/v1\/(?:navigation\/resolve_url|browse|next|player|search|reel\/reel_watch_sequence|guide|account\/get_setting|get_watch)(?:\?.*)?$/i then script("https://rucu6.pages.dev/Scripts/youtube/response_gholts.js", {${autoHd}, ${blockAi}, ${blockGames}, ${blockShorts}, ${blockStore}, ${blockUpload}, ${blockVerticalLive}, ${jumpAhead}, ${onTheGo}}) with tag="youtube_response", requires_body=true, binary_body_mode=true
 response if ${url} ~= /^https?:\/\/[\w-]+\.googlevideo\.com\/initplayback(?!(?!.*[?&](?:rn|ack)=)(?=.*[?&]owc=(?:1|yes)(?:&|$))(?=.*[?&]pai=0(?:&|$)).*[?&]pvi=0(?:&|$))(?:\?.*)?$/i then script("https://rucu6.pages.dev/Scripts/youtube/ump_gholts.js", {${autoHd}, ${blockAi}, ${blockGames}, ${blockStore}, ${blockVerticalLive}, ${jumpAhead}, ${onTheGo}}) with tag="youtube_ump", requires_body=true, binary_body_mode=true
 
 [MITM]

```
</details>
- 原始 res/source/RuCu6/config/zhihu.lpx · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -20,28 +20,6 @@
 IP-CIDR6, 2402:4e00:1200:ed00:0:9089:6dac:96b6/128, REJECT, no-resolve
 
 [Rewrite]
-# 首页 - 悬浮图标、顶部横幅、开屏广告、关注页推荐、推荐信息流、热榜信息流、热榜直播、回答底部卡片
-request if ${url} ~= /^https:\/\/api\.zhihu\.com\/commercial_api\//i then reject_dict(200)
-request if ${url} ~= /^https:\/\/api\.zhihu\.com\/content-distribution-core\/bubble\/common\/settings/i then reject_dict(200)
-request if ${url} ~= /^https:\/\/api\.zhihu\.com\/(?:moments\/lastread|drama\/hot-drama-list)/i then reject_dict(200)
-request if ${url} ~= /^https:\/\/api\.zhihu\.com\/root\/window/i then reject_dict(200)
-
-# 会员页面 - 弹窗、悬浮动图
-request if ${url} ~= /^https:\/\/api\.zhihu\.com\/(?:bazaar\/float_window|market\/popovers_v2)/i then reject_dict(200)
-response if ${url} ~= /^https:\/\/api\.zhihu\.com\/bazaar\/vip_tab\/header\?/i then response.json.delete([`activity_banner`, `activity_window`, `vip_tip`])
-
-# 我的页面 - 项目列表、会员卡片
-request if ${url} ~= /^https:\/\/api\.zhihu\.com\/me\/guides/i then reject_dict(200)
-request if ${url} ~= /^https:\/\/api\.zhihu\.com\/people\/homepage_entry_v2/i then reject_dict(200)
-request if ${url} ~= /^https:\/\/api\.zhihu\.com\/unlimited\/go\/my_card/i then reject(404)
-request if ${url} ~= /^https:\/\/www\.zhihu\.com\/appview\/v3\/zhmore/i then reject(404)
-
-# 搜索页 - 关键词、猜你想搜
-request if ${url} ~= /^https:\/\/api\.zhihu\.com\/search\/(hot_search|preset_words)/i then reject_dict(200)
-request if ${url} ~= /^https:\/\/www\.zhihu\.com\/api\/v4\/search\/clicked_recommendation\?/i then reject_dict(200)
-request if ${url} ~= /^https:\/\/www\.zhihu\.com\/api\/v4\/search\/related_queries\/(?:article|answer)\/\d+/i then reject_dict(200)
-response if ${url} ~= /^https:\/\/api\.zhihu\.com\/search\/recommend_query\/v2\?/i then response.body.replace(/recommend_queries:\{.+\}/, "recommend_queries:{}")
-
 # 回答详情页 - 评论区顶部、下一个回答
 request if ${url} ~= /^https:\/\/api\.zhihu\.com\/comment_v5\/(?:articles|answers)\/\d+\/list-headers/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/api\.zhihu\.com\/prague\/related_suggestion_native\/feed\?/i then reject_dict(200)
@@ -50,31 +28,53 @@
 response if ${url} ~= /^https:\/\/api\.zhihu\.com\/comment_v5\/(pins\/)?\d+\/root_comment\?/i then response.json.delete(`atmosphere_voting_config`)
 response if ${url} ~= /^https:\/\/api\.zhihu\.com\/questions\/\d+(?:\/answers|\/feeds|\?include=)/i then response.json.jq(`del(.ad_info, .data.ad_info?, .query_info) | if (.data | type) == "array" then .data |= map(select(.target?.answer_type? // "" | tostring | contains("paid") | not)) else . end`)
 
+# 会员页面 - 弹窗、悬浮动图
+request if ${url} ~= /^https:\/\/api\.zhihu\.com\/(?:bazaar\/float_window|market\/popovers_v2)/i then reject_dict(200)
+response if ${url} ~= /^https:\/\/api\.zhihu\.com\/bazaar\/vip_tab\/header\?/i then response.json.delete([`activity_banner`, `activity_window`, `vip_tip`])
+
 # 其他 - 服务器推送配置
 request if ${url} ~= /^https:\/\/api\.zhihu\.com\/ab\/api\/v1\/products\/zhihu\/platforms\/ios\/config/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/api\.zhihu\.com\/ad-style-service\/request/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/appcloud2\.zhihu\.com\/v3\/resource\?group_name=mp/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/link\.zhihu\.com\/\?target=(?:https?)?(?:%3A|:)?(?:\/\/|%2F%2F)?(.*)/i as urlMatch then redirect(302, "http://${urlMatch.1}")
 
+# 首页 - 悬浮图标、顶部横幅、开屏广告、关注页推荐、推荐信息流、热榜信息流、热榜直播、回答底部卡片
+request if ${url} ~= /^https:\/\/api\.zhihu\.com\/(?:moments\/lastread|drama\/hot-drama-list)/i then reject_dict(200)
+request if ${url} ~= /^https:\/\/api\.zhihu\.com\/commercial_api\//i then reject_dict(200)
+request if ${url} ~= /^https:\/\/api\.zhihu\.com\/content-distribution-core\/bubble\/common\/settings/i then reject_dict(200)
+request if ${url} ~= /^https:\/\/api\.zhihu\.com\/root\/window/i then reject_dict(200)
+
+# 搜索页 - 关键词、猜你想搜
+request if ${url} ~= /^https:\/\/api\.zhihu\.com\/search\/(hot_search|preset_words)/i then reject_dict(200)
+request if ${url} ~= /^https:\/\/www\.zhihu\.com\/api\/v4\/search\/clicked_recommendation\?/i then reject_dict(200)
+request if ${url} ~= /^https:\/\/www\.zhihu\.com\/api\/v4\/search\/related_queries\/(?:article|answer)\/\d+/i then reject_dict(200)
+response if ${url} ~= /^https:\/\/api\.zhihu\.com\/search\/recommend_query\/v2\?/i then response.body.replace(/recommend_queries:\{.+\}/, "recommend_queries:{}")
+
 # 网页版去广告
 request if ${url} ~= /^https:\/\/api\.zhihu\.com\/distribute\/rhea\/qa_ad_card\/h5\/recommendation\?/i then reject_dict(200)
+request if ${url} ~= /^https:\/\/www\.zhihu\.com\/api\/v4\/(?:answers|questions)\/\d+\/related-readings/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/www\.zhihu\.com\/api\/v4\/hot_recommendation/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/www\.zhihu\.com\/api\/v4\/mcn\/v2\/linkcards\?/i then reject_dict(200)
-request if ${url} ~= /^https:\/\/www\.zhihu\.com\/api\/v4\/(?:answers|questions)\/\d+\/related-readings/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/www\.zhihu\.com\/commercial_api\/banners_v3\/mobile_banner/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/zhuanlan\.zhihu\.com\/api\/articles\/\d+\/recommendation/i then reject_dict(200)
 
+# 我的页面 - 项目列表、会员卡片
+request if ${url} ~= /^https:\/\/api\.zhihu\.com\/me\/guides/i then reject_dict(200)
+request if ${url} ~= /^https:\/\/api\.zhihu\.com\/people\/homepage_entry_v2/i then reject_dict(200)
+request if ${url} ~= /^https:\/\/api\.zhihu\.com\/unlimited\/go\/my_card/i then reject(404)
+request if ${url} ~= /^https:\/\/www\.zhihu\.com\/appview\/v3\/zhmore/i then reject(404)
+
 [Script]
 response if ${url} ~= /^https:\/\/(?:api|page-info)\.zhihu\.com\/(?:answers|articles)\/v2\/\d+/i then script("https://rucu6.pages.dev/Scripts/zhihu.js") with tag="移除回答底部卡片推广", requires_body=true
+response if ${url} ~= /^https:\/\/api\.zhihu\.com\/(?:moments_v3|topstory\/hot-lists\/total|topstory\/recommend)/i then script("https://rucu6.pages.dev/Scripts/zhihu.js") with tag="移除推荐信息流推广", requires_body=true
 response if ${url} ~= /^https:\/\/api\.zhihu\.com\/commercial_api\/app_float_layer/i then script("https://rucu6.pages.dev/Scripts/zhihu.js") with tag="移除首页悬浮图标", requires_body=true
 response if ${url} ~= /^https:\/\/api\.zhihu\.com\/feed\/render\/tab\/config\?/i then script("https://rucu6.pages.dev/Scripts/zhihu.js") with tag="移除推荐信息流推广", requires_body=true
-response if ${url} ~= /^https:\/\/api\.zhihu\.com\/(?:moments_v3|topstory\/hot-lists\/total|topstory\/recommend)/i then script("https://rucu6.pages.dev/Scripts/zhihu.js") with tag="移除推荐信息流推广", requires_body=true
+response if ${url} ~= /^https:\/\/api\.zhihu\.com\/next-(?:bff|data|render)/i then script("https://rucu6.pages.dev/Scripts/zhihu.js") with tag="移除下一个回答推广、评论区顶部推广", requires_body=true
 response if ${url} ~= /^https:\/\/api\.zhihu\.com\/root\/tab/i then script("https://rucu6.pages.dev/Scripts/zhihu.js") with tag="精简顶部标签", requires_body=true
 response if ${url} ~= /^https:\/\/api\.zhihu\.com\/v2\/topstory\/hot-lists\/everyone-seeing\?/i then script("https://rucu6.pages.dev/Scripts/zhihu.js") with tag="移除热榜信息流推广", requires_body=true
-response if ${url} ~= /^https:\/\/api\.zhihu\.com\/next-(?:bff|data|render)/i then script("https://rucu6.pages.dev/Scripts/zhihu.js") with tag="移除下一个回答推广、评论区顶部推广", requires_body=true
-response if ${url} ~= /^https:\/\/www\.zhihu\.com\/api\/v4\/(?:articles|answers)\/\d+\/recommendations?\?/i then script("https://rucu6.pages.dev/Scripts/zhihu.js") with tag="移除回答详情页推广", requires_body=true
 response if ${url} ~= /^https:\/\/appcloud2\.zhihu\.com\/v3\/config/i then script("https://rucu6.pages.dev/Scripts/zhihu.js") with tag="拦截服务器推送配置 config", requires_body=true
 response if ${url} ~= /^https:\/\/m-cloud\.zhihu\.com\/api\/cloud\/zhihu\/config\/all\?/i then script("https://rucu6.pages.dev/Scripts/zhihu.js") with tag="拦截服务器推送配置 config all", requires_body=true
+response if ${url} ~= /^https:\/\/www\.zhihu\.com\/api\/v4\/(?:articles|answers)\/\d+\/recommendations?\?/i then script("https://rucu6.pages.dev/Scripts/zhihu.js") with tag="移除回答详情页推广", requires_body=true
 
 [MITM]
 hostname=*.zhihu.com

```
</details>
- 处理 res/parsed/RuCu6/config/zhihu.lpx · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -20,28 +20,6 @@
 IP-CIDR6, 2402:4e00:1200:ed00:0:9089:6dac:96b6/128, REJECT, no-resolve
 
 [Rewrite]
-# 首页 - 悬浮图标、顶部横幅、开屏广告、关注页推荐、推荐信息流、热榜信息流、热榜直播、回答底部卡片
-request if ${url} ~= /^https:\/\/api\.zhihu\.com\/commercial_api\//i then reject_dict(200)
-request if ${url} ~= /^https:\/\/api\.zhihu\.com\/content-distribution-core\/bubble\/common\/settings/i then reject_dict(200)
-request if ${url} ~= /^https:\/\/api\.zhihu\.com\/(?:moments\/lastread|drama\/hot-drama-list)/i then reject_dict(200)
-request if ${url} ~= /^https:\/\/api\.zhihu\.com\/root\/window/i then reject_dict(200)
-
-# 会员页面 - 弹窗、悬浮动图
-request if ${url} ~= /^https:\/\/api\.zhihu\.com\/(?:bazaar\/float_window|market\/popovers_v2)/i then reject_dict(200)
-response if ${url} ~= /^https:\/\/api\.zhihu\.com\/bazaar\/vip_tab\/header\?/i then response.json.delete([`activity_banner`, `activity_window`, `vip_tip`])
-
-# 我的页面 - 项目列表、会员卡片
-request if ${url} ~= /^https:\/\/api\.zhihu\.com\/me\/guides/i then reject_dict(200)
-request if ${url} ~= /^https:\/\/api\.zhihu\.com\/people\/homepage_entry_v2/i then reject_dict(200)
-request if ${url} ~= /^https:\/\/api\.zhihu\.com\/unlimited\/go\/my_card/i then reject(404)
-request if ${url} ~= /^https:\/\/www\.zhihu\.com\/appview\/v3\/zhmore/i then reject(404)
-
-# 搜索页 - 关键词、猜你想搜
-request if ${url} ~= /^https:\/\/api\.zhihu\.com\/search\/(hot_search|preset_words)/i then reject_dict(200)
-request if ${url} ~= /^https:\/\/www\.zhihu\.com\/api\/v4\/search\/clicked_recommendation\?/i then reject_dict(200)
-request if ${url} ~= /^https:\/\/www\.zhihu\.com\/api\/v4\/search\/related_queries\/(?:article|answer)\/\d+/i then reject_dict(200)
-response if ${url} ~= /^https:\/\/api\.zhihu\.com\/search\/recommend_query\/v2\?/i then response.body.replace(/recommend_queries:\{.+\}/, "recommend_queries:{}")
-
 # 回答详情页 - 评论区顶部、下一个回答
 request if ${url} ~= /^https:\/\/api\.zhihu\.com\/comment_v5\/(?:articles|answers)\/\d+\/list-headers/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/api\.zhihu\.com\/prague\/related_suggestion_native\/feed\?/i then reject_dict(200)
@@ -50,31 +28,53 @@
 response if ${url} ~= /^https:\/\/api\.zhihu\.com\/comment_v5\/(pins\/)?\d+\/root_comment\?/i then response.json.delete(`atmosphere_voting_config`)
 response if ${url} ~= /^https:\/\/api\.zhihu\.com\/questions\/\d+(?:\/answers|\/feeds|\?include=)/i then response.json.jq(`del(.ad_info, .data.ad_info?, .query_info) | if (.data | type) == "array" then .data |= map(select(.target?.answer_type? // "" | tostring | contains("paid") | not)) else . end`)
 
+# 会员页面 - 弹窗、悬浮动图
+request if ${url} ~= /^https:\/\/api\.zhihu\.com\/(?:bazaar\/float_window|market\/popovers_v2)/i then reject_dict(200)
+response if ${url} ~= /^https:\/\/api\.zhihu\.com\/bazaar\/vip_tab\/header\?/i then response.json.delete([`activity_banner`, `activity_window`, `vip_tip`])
+
 # 其他 - 服务器推送配置
 request if ${url} ~= /^https:\/\/api\.zhihu\.com\/ab\/api\/v1\/products\/zhihu\/platforms\/ios\/config/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/api\.zhihu\.com\/ad-style-service\/request/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/appcloud2\.zhihu\.com\/v3\/resource\?group_name=mp/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/link\.zhihu\.com\/\?target=(?:https?)?(?:%3A|:)?(?:\/\/|%2F%2F)?(.*)/i as urlMatch then redirect(302, "http://${urlMatch.1}")
 
+# 首页 - 悬浮图标、顶部横幅、开屏广告、关注页推荐、推荐信息流、热榜信息流、热榜直播、回答底部卡片
+request if ${url} ~= /^https:\/\/api\.zhihu\.com\/(?:moments\/lastread|drama\/hot-drama-list)/i then reject_dict(200)
+request if ${url} ~= /^https:\/\/api\.zhihu\.com\/commercial_api\//i then reject_dict(200)
+request if ${url} ~= /^https:\/\/api\.zhihu\.com\/content-distribution-core\/bubble\/common\/settings/i then reject_dict(200)
+request if ${url} ~= /^https:\/\/api\.zhihu\.com\/root\/window/i then reject_dict(200)
+
+# 搜索页 - 关键词、猜你想搜
+request if ${url} ~= /^https:\/\/api\.zhihu\.com\/search\/(hot_search|preset_words)/i then reject_dict(200)
+request if ${url} ~= /^https:\/\/www\.zhihu\.com\/api\/v4\/search\/clicked_recommendation\?/i then reject_dict(200)
+request if ${url} ~= /^https:\/\/www\.zhihu\.com\/api\/v4\/search\/related_queries\/(?:article|answer)\/\d+/i then reject_dict(200)
+response if ${url} ~= /^https:\/\/api\.zhihu\.com\/search\/recommend_query\/v2\?/i then response.body.replace(/recommend_queries:\{.+\}/, "recommend_queries:{}")
+
 # 网页版去广告
 request if ${url} ~= /^https:\/\/api\.zhihu\.com\/distribute\/rhea\/qa_ad_card\/h5\/recommendation\?/i then reject_dict(200)
+request if ${url} ~= /^https:\/\/www\.zhihu\.com\/api\/v4\/(?:answers|questions)\/\d+\/related-readings/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/www\.zhihu\.com\/api\/v4\/hot_recommendation/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/www\.zhihu\.com\/api\/v4\/mcn\/v2\/linkcards\?/i then reject_dict(200)
-request if ${url} ~= /^https:\/\/www\.zhihu\.com\/api\/v4\/(?:answers|questions)\/\d+\/related-readings/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/www\.zhihu\.com\/commercial_api\/banners_v3\/mobile_banner/i then reject_dict(200)
 request if ${url} ~= /^https:\/\/zhuanlan\.zhihu\.com\/api\/articles\/\d+\/recommendation/i then reject_dict(200)
 
+# 我的页面 - 项目列表、会员卡片
+request if ${url} ~= /^https:\/\/api\.zhihu\.com\/me\/guides/i then reject_dict(200)
+request if ${url} ~= /^https:\/\/api\.zhihu\.com\/people\/homepage_entry_v2/i then reject_dict(200)
+request if ${url} ~= /^https:\/\/api\.zhihu\.com\/unlimited\/go\/my_card/i then reject(404)
+request if ${url} ~= /^https:\/\/www\.zhihu\.com\/appview\/v3\/zhmore/i then reject(404)
+
 [Script]
 response if ${url} ~= /^https:\/\/(?:api|page-info)\.zhihu\.com\/(?:answers|articles)\/v2\/\d+/i then script("https://rucu6.pages.dev/Scripts/zhihu.js") with tag="移除回答底部卡片推广", requires_body=true
+response if ${url} ~= /^https:\/\/api\.zhihu\.com\/(?:moments_v3|topstory\/hot-lists\/total|topstory\/recommend)/i then script("https://rucu6.pages.dev/Scripts/zhihu.js") with tag="移除推荐信息流推广", requires_body=true
 response if ${url} ~= /^https:\/\/api\.zhihu\.com\/commercial_api\/app_float_layer/i then script("https://rucu6.pages.dev/Scripts/zhihu.js") with tag="移除首页悬浮图标", requires_body=true
 response if ${url} ~= /^https:\/\/api\.zhihu\.com\/feed\/render\/tab\/config\?/i then script("https://rucu6.pages.dev/Scripts/zhihu.js") with tag="移除推荐信息流推广", requires_body=true
-response if ${url} ~= /^https:\/\/api\.zhihu\.com\/(?:moments_v3|topstory\/hot-lists\/total|topstory\/recommend)/i then script("https://rucu6.pages.dev/Scripts/zhihu.js") with tag="移除推荐信息流推广", requires_body=true
+response if ${url} ~= /^https:\/\/api\.zhihu\.com\/next-(?:bff|data|render)/i then script("https://rucu6.pages.dev/Scripts/zhihu.js") with tag="移除下一个回答推广、评论区顶部推广", requires_body=true
 response if ${url} ~= /^https:\/\/api\.zhihu\.com\/root\/tab/i then script("https://rucu6.pages.dev/Scripts/zhihu.js") with tag="精简顶部标签", requires_body=true
 response if ${url} ~= /^https:\/\/api\.zhihu\.com\/v2\/topstory\/hot-lists\/everyone-seeing\?/i then script("https://rucu6.pages.dev/Scripts/zhihu.js") with tag="移除热榜信息流推广", requires_body=true
-response if ${url} ~= /^https:\/\/api\.zhihu\.com\/next-(?:bff|data|render)/i then script("https://rucu6.pages.dev/Scripts/zhihu.js") with tag="移除下一个回答推广、评论区顶部推广", requires_body=true
-response if ${url} ~= /^https:\/\/www\.zhihu\.com\/api\/v4\/(?:articles|answers)\/\d+\/recommendations?\?/i then script("https://rucu6.pages.dev/Scripts/zhihu.js") with tag="移除回答详情页推广", requires_body=true
 response if ${url} ~= /^https:\/\/appcloud2\.zhihu\.com\/v3\/config/i then script("https://rucu6.pages.dev/Scripts/zhihu.js") with tag="拦截服务器推送配置 config", requires_body=true
 response if ${url} ~= /^https:\/\/m-cloud\.zhihu\.com\/api\/cloud\/zhihu\/config\/all\?/i then script("https://rucu6.pages.dev/Scripts/zhihu.js") with tag="拦截服务器推送配置 config all", requires_body=true
+response if ${url} ~= /^https:\/\/www\.zhihu\.com\/api\/v4\/(?:articles|answers)\/\d+\/recommendations?\?/i then script("https://rucu6.pages.dev/Scripts/zhihu.js") with tag="移除回答详情页推广", requires_body=true
 
 [MITM]
 hostname=*.zhihu.com

```
</details>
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
-#!date=2026-12-21
+#!date=2026-12-22
 #!tag=ツキユキサヤ
 #!homepage=https://github.com/nekosayax/TiebaLite
 
@@ -17,6 +17,7 @@
 隐藏搜索结果页实时热点 = switch,true,tag=隐藏搜索结果页实时热点
 隐藏搜索结果页猜你还想搜 = switch,true,tag=隐藏搜索结果页猜你还想搜
 隐藏搜索结果页相关用户 = switch,true,tag=隐藏搜索结果页相关用户
+隐藏搜索结果页小应用 = switch,true,tag=隐藏搜索结果页小应用
 隐藏进吧页吧单来袭 = switch,true,tag=隐藏进吧页吧单来袭
 隐藏吧主页聊天频道与标签 = switch,true,tag=隐藏吧主页聊天频道与标签
 隐藏吧内热门吧推荐 = switch,true,tag=隐藏吧内热门吧推荐
@@ -26,6 +27,10 @@
 隐藏我的页辅助功能 = switch,true,tag=隐藏我的页辅助功能
 隐藏我的页推广入口 = switch,true,tag=隐藏我的页推广入口
 隐藏我的页常用功能 = switch,true,tag=隐藏我的页常用功能
+隐藏侧栏推广入口 = switch,true,tag=隐藏侧栏推广入口
+隐藏侧栏社区工具 = switch,true,tag=隐藏侧栏社区工具
+隐藏侧栏社区资产 = switch,true,tag=隐藏侧栏社区资产
+隐藏侧栏休闲娱乐 = switch,true,tag=隐藏侧栏休闲娱乐
 
 [Rule]
 DOMAIN,180.76.76.200,REJECT-DROP
@@ -40,11 +45,10 @@
 response if ${url} ~= /^https?:\/\/(?:tiebac|c\.tieba)\.baidu\.com\/c\/f\/pb\/page$/ then response.json.jq("(if .recom_ala_info.live_id then .recom_ala_info = null end) | (if (.post_list | type) == \"array\" and (.post_list | length) > 0 then .post_list |= map(if .outer_item then .outer_item = null end) end) | (if (.banner_list.app | type) == \"array\" then .banner_list.app |= map(if (.goods_info | type) == \"array\" and (.goods_info | length) > 0 then .goods_info = [] end) end) | (if (.banner_list.pb_banner_ad.goods_info | type) == \"array\" and (.banner_list.pb_banner_ad.goods_info | length) > 0 then .banner_list.pb_banner_ad.goods_info = [] end)")
 response if ${url} ~= /^https?:\/\/(?:tiebac|c\.tieba)\.baidu\.com\/c\/f\/excellent\/personalized$/ then response.json.jq("(if (.banner_list.app | type) == \"array\" then .banner_list.app |= map(if (.goods_info | type) == \"array\" and (.goods_info | length) > 0 then .goods_info = [] end) end) | (if (.thread_list | type) == \"array\" and (.thread_list | length) > 0 then .thread_list |= map(select(.ala_info? == null)) end) | (if .live_answer then .live_answer = null end)")
 response if ${url} ~= /^https?:\/\/(?:tiebac|c\.tieba)\.baidu\.com\/c\/f\/frs\/generalTabList$/ then response.json.jq("if (.app_list | type) == \"array\" then .app_list |= map(if (.goods_info | type) == \"array\" and (.goods_info | length) > 0 then .goods_info = [] end) end")
-response if ${url} ~= /^https?:\/\/tiebac\.baidu\.com\/c\/f\/sidebar\/home$/ then response.json.jq("del(.game_center, .task_list, .vip_banner, .aiapps)")
 
 [Script]
-request if ${url} ~= /^https?:\/\/tieba\.baidu\.com\/tbpure\// then script("https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/loon/settings.js", {${屏蔽推荐页视频帖}, ${隐藏首页顶栏有料}, ${隐藏首页顶栏直播}, ${隐藏搜索框热词}, ${隐藏搜索页热榜}, ${隐藏搜索页快捷访问}, ${隐藏搜索结果页实时热点}, ${隐藏搜索结果页猜你还想搜}, ${隐藏搜索结果页相关用户}, ${隐藏进吧页吧单来袭}, ${隐藏吧主页聊天频道与标签}, ${隐藏吧内热门吧推荐}, ${隐藏吧内热点}, ${隐藏吧内吧友热议}, ${隐藏吧内每日话题}, ${隐藏我的页辅助功能}, ${隐藏我的页推广入口}, ${隐藏我的页常用功能}}) with tag="tieba-settings"
-response if ${url} ~= /^https?:\/\/(?:(?:tiebac|c\.tieba)\.baidu\.com\/c\/s\/sync$|tiebac\.baidu\.com\/(?:c\/u\/user\/profile|c\/(?:f\/(?:search\/discover|frs\/frsBottom|forum\/forumGuide)))|tieba\.baidu\.com\/(?:mo\/q\/search\/(?:startPage|getRankList|multsearch)\?|c\/f\/(?:forum\/(?:gethistoryforum|getForumAlbum)|search\/discover)))/ then script("https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/loon/settings.js", {${屏蔽推荐页视频帖}, ${隐藏首页顶栏有料}, ${隐藏首页顶栏直播}, ${隐藏搜索框热词}, ${隐藏搜索页热榜}, ${隐藏搜索页快捷访问}, ${隐藏搜索结果页实时热点}, ${隐藏搜索结果页猜你还想搜}, ${隐藏搜索结果页相关用户}, ${隐藏进吧页吧单来袭}, ${隐藏吧主页聊天频道与标签}, ${隐藏吧内热门吧推荐}, ${隐藏吧内热点}, ${隐藏吧内吧友热议}, ${隐藏吧内每日话题}, ${隐藏我的页辅助功能}, ${隐藏我的页推广入口}, ${隐藏我的页常用功能}}) with tag="tieba-settings-resp", requires_body=true
+request if ${url} ~= /^https?:\/\/tieba\.baidu\.com\/tbpure\// then script("https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/loon/settings.js", {${屏蔽推荐页视频帖}, ${隐藏首页顶栏有料}, ${隐藏首页顶栏直播}, ${隐藏搜索框热词}, ${隐藏搜索页热榜}, ${隐藏搜索页快捷访问}, ${隐藏搜索结果页实时热点}, ${隐藏搜索结果页猜你还想搜}, ${隐藏搜索结果页相关用户}, ${隐藏搜索结果页小应用}, ${隐藏进吧页吧单来袭}, ${隐藏吧主页聊天频道与标签}, ${隐藏吧内热门吧推荐}, ${隐藏吧内热点}, ${隐藏吧内吧友热议}, ${隐藏吧内每日话题}, ${隐藏我的页辅助功能}, ${隐藏我的页推广入口}, ${隐藏我的页常用功能}, ${隐藏侧栏推广入口}, ${隐藏侧栏社区工具}, ${隐藏侧栏社区资产}, ${隐藏侧栏休闲娱乐}}) with tag="tieba-settings"
+response if ${url} ~= /^https?:\/\/(?:(?:tiebac|c\.tieba)\.baidu\.com\/c\/s\/sync$|tiebac\.baidu\.com\/(?:c\/u\/user\/profile|c\/f\/sidebar\/home|c\/(?:f\/(?:search\/discover|frs\/frsBottom|forum\/forumGuide)))|tieba\.baidu\.com\/(?:mo\/q\/search\/(?:startPage|getRankList|multsearch)\?|c\/f\/(?:forum\/(?:gethistoryforum|getForumAlbum)|search\/discover)))/ then script("https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/loon/settings.js", {${屏蔽推荐页视频帖}, ${隐藏首页顶栏有料}, ${隐藏首页顶栏直播}, ${隐藏搜索框热词}, ${隐藏搜索页热榜}, ${隐藏搜索页快捷访问}, ${隐藏搜索结果页实时热点}, ${隐藏搜索结果页猜你还想搜}, ${隐藏搜索结果页相关用户}, ${隐藏搜索结果页小应用}, ${隐藏进吧页吧单来袭}, ${隐藏吧主页聊天频道与标签}, ${隐藏吧内热门吧推荐}, ${隐藏吧内热点}, ${隐藏吧内吧友热议}, ${隐藏吧内每日话题}, ${隐藏我的页辅助功能}, ${隐藏我的页推广入口}, ${隐藏我的页常用功能}, ${隐藏侧栏推广入口}, ${隐藏侧栏社区工具}, ${隐藏侧栏社区资产}, ${隐藏侧栏休闲娱乐}}) with tag="tieba-settings-resp", requires_body=true
 response if ${url} ~= /^https?:\/\/(?:tiebac|c\.tieba)\.baidu\.com\/c\/(?:b\/ad\/adBid|f\/(?:frs\/(?:page|threadlist|generalTabList)|ad\/getFeedAd|pb\/page|excellent\/personalized))\?cmd/ then script("https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/loon/proto.js", {${屏蔽推荐页视频帖}, ${隐藏吧内热门吧推荐}, ${隐藏吧内热点}, ${隐藏吧内吧友热议}, ${隐藏吧内每日话题}}) with tag="tieba-proto", requires_body=true, binary_body_mode=true
 
 [MitM]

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
-#!date=2026-12-21
+#!date=2026-12-22
 #!tag=ツキユキサヤ
 #!homepage=https://github.com/nekosayax/TiebaLite
 
@@ -17,6 +17,7 @@
 隐藏搜索结果页实时热点 = switch,true,tag=隐藏搜索结果页实时热点
 隐藏搜索结果页猜你还想搜 = switch,true,tag=隐藏搜索结果页猜你还想搜
 隐藏搜索结果页相关用户 = switch,true,tag=隐藏搜索结果页相关用户
+隐藏搜索结果页小应用 = switch,true,tag=隐藏搜索结果页小应用
 隐藏进吧页吧单来袭 = switch,true,tag=隐藏进吧页吧单来袭
 隐藏吧主页聊天频道与标签 = switch,true,tag=隐藏吧主页聊天频道与标签
 隐藏吧内热门吧推荐 = switch,true,tag=隐藏吧内热门吧推荐
@@ -26,6 +27,10 @@
 隐藏我的页辅助功能 = switch,true,tag=隐藏我的页辅助功能
 隐藏我的页推广入口 = switch,true,tag=隐藏我的页推广入口
 隐藏我的页常用功能 = switch,true,tag=隐藏我的页常用功能
+隐藏侧栏推广入口 = switch,true,tag=隐藏侧栏推广入口
+隐藏侧栏社区工具 = switch,true,tag=隐藏侧栏社区工具
+隐藏侧栏社区资产 = switch,true,tag=隐藏侧栏社区资产
+隐藏侧栏休闲娱乐 = switch,true,tag=隐藏侧栏休闲娱乐
 
 [Rule]
 DOMAIN,180.76.76.200,REJECT-DROP
@@ -40,11 +45,10 @@
 response if ${url} ~= /^https?:\/\/(?:tiebac|c\.tieba)\.baidu\.com\/c\/f\/pb\/page$/ then response.json.jq("(if .recom_ala_info.live_id then .recom_ala_info = null end) | (if (.post_list | type) == \"array\" and (.post_list | length) > 0 then .post_list |= map(if .outer_item then .outer_item = null end) end) | (if (.banner_list.app | type) == \"array\" then .banner_list.app |= map(if (.goods_info | type) == \"array\" and (.goods_info | length) > 0 then .goods_info = [] end) end) | (if (.banner_list.pb_banner_ad.goods_info | type) == \"array\" and (.banner_list.pb_banner_ad.goods_info | length) > 0 then .banner_list.pb_banner_ad.goods_info = [] end)")
 response if ${url} ~= /^https?:\/\/(?:tiebac|c\.tieba)\.baidu\.com\/c\/f\/excellent\/personalized$/ then response.json.jq("(if (.banner_list.app | type) == \"array\" then .banner_list.app |= map(if (.goods_info | type) == \"array\" and (.goods_info | length) > 0 then .goods_info = [] end) end) | (if (.thread_list | type) == \"array\" and (.thread_list | length) > 0 then .thread_list |= map(select(.ala_info? == null)) end) | (if .live_answer then .live_answer = null end)")
 response if ${url} ~= /^https?:\/\/(?:tiebac|c\.tieba)\.baidu\.com\/c\/f\/frs\/generalTabList$/ then response.json.jq("if (.app_list | type) == \"array\" then .app_list |= map(if (.goods_info | type) == \"array\" and (.goods_info | length) > 0 then .goods_info = [] end) end")
-response if ${url} ~= /^https?:\/\/tiebac\.baidu\.com\/c\/f\/sidebar\/home$/ then response.json.jq("del(.game_center, .task_list, .vip_banner, .aiapps)")
 
 [Script]
-request if ${url} ~= /^https?:\/\/tieba\.baidu\.com\/tbpure\// then script("https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/loon/settings.js", {${屏蔽推荐页视频帖}, ${隐藏首页顶栏有料}, ${隐藏首页顶栏直播}, ${隐藏搜索框热词}, ${隐藏搜索页热榜}, ${隐藏搜索页快捷访问}, ${隐藏搜索结果页实时热点}, ${隐藏搜索结果页猜你还想搜}, ${隐藏搜索结果页相关用户}, ${隐藏进吧页吧单来袭}, ${隐藏吧主页聊天频道与标签}, ${隐藏吧内热门吧推荐}, ${隐藏吧内热点}, ${隐藏吧内吧友热议}, ${隐藏吧内每日话题}, ${隐藏我的页辅助功能}, ${隐藏我的页推广入口}, ${隐藏我的页常用功能}}) with tag="tieba-settings"
-response if ${url} ~= /^https?:\/\/(?:(?:tiebac|c\.tieba)\.baidu\.com\/c\/s\/sync$|tiebac\.baidu\.com\/(?:c\/u\/user\/profile|c\/(?:f\/(?:search\/discover|frs\/frsBottom|forum\/forumGuide)))|tieba\.baidu\.com\/(?:mo\/q\/search\/(?:startPage|getRankList|multsearch)\?|c\/f\/(?:forum\/(?:gethistoryforum|getForumAlbum)|search\/discover)))/ then script("https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/loon/settings.js", {${屏蔽推荐页视频帖}, ${隐藏首页顶栏有料}, ${隐藏首页顶栏直播}, ${隐藏搜索框热词}, ${隐藏搜索页热榜}, ${隐藏搜索页快捷访问}, ${隐藏搜索结果页实时热点}, ${隐藏搜索结果页猜你还想搜}, ${隐藏搜索结果页相关用户}, ${隐藏进吧页吧单来袭}, ${隐藏吧主页聊天频道与标签}, ${隐藏吧内热门吧推荐}, ${隐藏吧内热点}, ${隐藏吧内吧友热议}, ${隐藏吧内每日话题}, ${隐藏我的页辅助功能}, ${隐藏我的页推广入口}, ${隐藏我的页常用功能}}) with tag="tieba-settings-resp", requires_body=true
+request if ${url} ~= /^https?:\/\/tieba\.baidu\.com\/tbpure\// then script("https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/loon/settings.js", {${屏蔽推荐页视频帖}, ${隐藏首页顶栏有料}, ${隐藏首页顶栏直播}, ${隐藏搜索框热词}, ${隐藏搜索页热榜}, ${隐藏搜索页快捷访问}, ${隐藏搜索结果页实时热点}, ${隐藏搜索结果页猜你还想搜}, ${隐藏搜索结果页相关用户}, ${隐藏搜索结果页小应用}, ${隐藏进吧页吧单来袭}, ${隐藏吧主页聊天频道与标签}, ${隐藏吧内热门吧推荐}, ${隐藏吧内热点}, ${隐藏吧内吧友热议}, ${隐藏吧内每日话题}, ${隐藏我的页辅助功能}, ${隐藏我的页推广入口}, ${隐藏我的页常用功能}, ${隐藏侧栏推广入口}, ${隐藏侧栏社区工具}, ${隐藏侧栏社区资产}, ${隐藏侧栏休闲娱乐}}) with tag="tieba-settings"
+response if ${url} ~= /^https?:\/\/(?:(?:tiebac|c\.tieba)\.baidu\.com\/c\/s\/sync$|tiebac\.baidu\.com\/(?:c\/u\/user\/profile|c\/f\/sidebar\/home|c\/(?:f\/(?:search\/discover|frs\/frsBottom|forum\/forumGuide)))|tieba\.baidu\.com\/(?:mo\/q\/search\/(?:startPage|getRankList|multsearch)\?|c\/f\/(?:forum\/(?:gethistoryforum|getForumAlbum)|search\/discover)))/ then script("https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/loon/settings.js", {${屏蔽推荐页视频帖}, ${隐藏首页顶栏有料}, ${隐藏首页顶栏直播}, ${隐藏搜索框热词}, ${隐藏搜索页热榜}, ${隐藏搜索页快捷访问}, ${隐藏搜索结果页实时热点}, ${隐藏搜索结果页猜你还想搜}, ${隐藏搜索结果页相关用户}, ${隐藏搜索结果页小应用}, ${隐藏进吧页吧单来袭}, ${隐藏吧主页聊天频道与标签}, ${隐藏吧内热门吧推荐}, ${隐藏吧内热点}, ${隐藏吧内吧友热议}, ${隐藏吧内每日话题}, ${隐藏我的页辅助功能}, ${隐藏我的页推广入口}, ${隐藏我的页常用功能}, ${隐藏侧栏推广入口}, ${隐藏侧栏社区工具}, ${隐藏侧栏社区资产}, ${隐藏侧栏休闲娱乐}}) with tag="tieba-settings-resp", requires_body=true
 response if ${url} ~= /^https?:\/\/(?:tiebac|c\.tieba)\.baidu\.com\/c\/(?:b\/ad\/adBid|f\/(?:frs\/(?:page|threadlist|generalTabList)|ad\/getFeedAd|pb\/page|excellent\/personalized))\?cmd/ then script("https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/loon/proto.js", {${屏蔽推荐页视频帖}, ${隐藏吧内热门吧推荐}, ${隐藏吧内热点}, ${隐藏吧内吧友热议}, ${隐藏吧内每日话题}}) with tag="tieba-proto", requires_body=true, binary_body_mode=true
 
 [MitM]

```
</details>
- 原始 res/source/nekosayax/config/Tieba.Lite.qxrewrite · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -11,8 +11,7 @@
 ^https?://(?:tiebac|c\.tieba)\.baidu\.com/c/f/pb/page$ url jsonjq-response-body '(if .recom_ala_info.live_id then .recom_ala_info = null end) | (if (.post_list | type) == "array" and (.post_list | length) > 0 then .post_list |= map(if .outer_item then .outer_item = null end) end) | (if (.banner_list.app | type) == "array" then .banner_list.app |= map(if (.goods_info | type) == "array" and (.goods_info | length) > 0 then .goods_info = [] end) end) | (if (.banner_list.pb_banner_ad.goods_info | type) == "array" and (.banner_list.pb_banner_ad.goods_info | length) > 0 then .banner_list.pb_banner_ad.goods_info = [] end)'
 ^https?://(?:tiebac|c\.tieba)\.baidu\.com/c/f/excellent/personalized$ url jsonjq-response-body '(if (.banner_list.app | type) == "array" then .banner_list.app |= map(if (.goods_info | type) == "array" and (.goods_info | length) > 0 then .goods_info = [] end) end) | (if (.thread_list | type) == "array" and (.thread_list | length) > 0 then .thread_list |= map(select(.ala_info? == null)) end) | (if .live_answer then .live_answer = null end)'
 ^https?://(?:tiebac|c\.tieba)\.baidu\.com/c/f/frs/generalTabList$ url jsonjq-response-body 'if (.app_list | type) == "array" then .app_list |= map(if (.goods_info | type) == "array" and (.goods_info | length) > 0 then .goods_info = [] end) end'
-^https?://tiebac\.baidu\.com/c/f/sidebar/home$ url jsonjq-response-body 'del(.game_center, .task_list, .vip_banner, .aiapps)'
 ^https?://tieba\.baidu\.com/tbpure/ url script-echo-response https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/qx/settings.js
 ^https?://tieba\.baidu\.com/c/f/forum/gethistoryforum url script-request-body https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/qx/settings.js
-^https?://(?:(?:tiebac|c\.tieba)\.baidu\.com/c/s/sync$|tiebac\.baidu\.com/(?:c/u/user/profile|c/(?:f/(?:search/discover|frs/frsBottom|forum/forumGuide)))|tieba\.baidu\.com/(?:mo/q/search/(?:startPage|getRankList|multsearch)\?|c/f/(?:forum/(?:gethistoryforum|getForumAlbum)|search/discover))) url script-response-body https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/qx/settings.js
+^https?://(?:(?:tiebac|c\.tieba)\.baidu\.com/c/s/sync$|tiebac\.baidu\.com/(?:c/u/user/profile|c/f/sidebar/home|c/(?:f/(?:search/discover|frs/frsBottom|forum/forumGuide)))|tieba\.baidu\.com/(?:mo/q/search/(?:startPage|getRankList|multsearch)\?|c/f/(?:forum/(?:gethistoryforum|getForumAlbum)|search/discover))) url script-response-body https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/qx/settings.js
 ^https?://(?:tiebac|c\.tieba)\.baidu\.com/c/(?:b/ad/adBid|f/(?:frs/(?:page|threadlist|generalTabList)|ad/getFeedAd|pb/page|excellent/personalized))\?cmd url script-response-body https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/qx/proto.js

```
</details>
- 处理 res/parsed/nekosayax/config/Tieba.Lite.qxrewrite · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -11,8 +11,7 @@
 ^https?://(?:tiebac|c\.tieba)\.baidu\.com/c/f/pb/page$ url jsonjq-response-body '(if .recom_ala_info.live_id then .recom_ala_info = null end) | (if (.post_list | type) == "array" and (.post_list | length) > 0 then .post_list |= map(if .outer_item then .outer_item = null end) end) | (if (.banner_list.app | type) == "array" then .banner_list.app |= map(if (.goods_info | type) == "array" and (.goods_info | length) > 0 then .goods_info = [] end) end) | (if (.banner_list.pb_banner_ad.goods_info | type) == "array" and (.banner_list.pb_banner_ad.goods_info | length) > 0 then .banner_list.pb_banner_ad.goods_info = [] end)'
 ^https?://(?:tiebac|c\.tieba)\.baidu\.com/c/f/excellent/personalized$ url jsonjq-response-body '(if (.banner_list.app | type) == "array" then .banner_list.app |= map(if (.goods_info | type) == "array" and (.goods_info | length) > 0 then .goods_info = [] end) end) | (if (.thread_list | type) == "array" and (.thread_list | length) > 0 then .thread_list |= map(select(.ala_info? == null)) end) | (if .live_answer then .live_answer = null end)'
 ^https?://(?:tiebac|c\.tieba)\.baidu\.com/c/f/frs/generalTabList$ url jsonjq-response-body 'if (.app_list | type) == "array" then .app_list |= map(if (.goods_info | type) == "array" and (.goods_info | length) > 0 then .goods_info = [] end) end'
-^https?://tiebac\.baidu\.com/c/f/sidebar/home$ url jsonjq-response-body 'del(.game_center, .task_list, .vip_banner, .aiapps)'
 ^https?://tieba\.baidu\.com/tbpure/ url script-echo-response https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/qx/settings.js
 ^https?://tieba\.baidu\.com/c/f/forum/gethistoryforum url script-request-body https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/qx/settings.js
-^https?://(?:(?:tiebac|c\.tieba)\.baidu\.com/c/s/sync$|tiebac\.baidu\.com/(?:c/u/user/profile|c/(?:f/(?:search/discover|frs/frsBottom|forum/forumGuide)))|tieba\.baidu\.com/(?:mo/q/search/(?:startPage|getRankList|multsearch)\?|c/f/(?:forum/(?:gethistoryforum|getForumAlbum)|search/discover))) url script-response-body https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/qx/settings.js
+^https?://(?:(?:tiebac|c\.tieba)\.baidu\.com/c/s/sync$|tiebac\.baidu\.com/(?:c/u/user/profile|c/f/sidebar/home|c/(?:f/(?:search/discover|frs/frsBottom|forum/forumGuide)))|tieba\.baidu\.com/(?:mo/q/search/(?:startPage|getRankList|multsearch)\?|c/f/(?:forum/(?:gethistoryforum|getForumAlbum)|search/discover))) url script-response-body https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/qx/settings.js
 ^https?://(?:tiebac|c\.tieba)\.baidu\.com/c/(?:b/ad/adBid|f/(?:frs/(?:page|threadlist|generalTabList)|ad/getFeedAd|pb/page|excellent/personalized))\?cmd url script-response-body https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/qx/proto.js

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
-#!arguments=屏蔽推荐页视频帖:1,隐藏首页顶栏有料:1,隐藏首页顶栏直播:1,隐藏搜索框热词:1,隐藏搜索页热榜:1,隐藏搜索页快捷访问:1,隐藏搜索结果页实时热点:1,隐藏搜索结果页猜你还想搜:1,隐藏搜索结果页相关用户:1,隐藏进吧页吧单来袭:1,隐藏吧主页聊天频道与标签:1,隐藏吧内热门吧推荐:1,隐藏吧内热点:1,隐藏吧内吧友热议:1,隐藏吧内每日话题:1,隐藏我的页辅助功能:1,隐藏我的页推广入口:1,隐藏我的页常用功能:1
-#!arguments-desc=屏蔽推荐页视频帖: [推荐页] 视频帖\n　├ 1: 屏蔽\n　└ 0: 保留\n\n隐藏首页顶栏有料: [首页] 顶栏有料名称\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏首页顶栏直播: [首页] 顶栏直播名称\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏搜索框热词: [搜索框] 大家都在搜占位词\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏搜索页热榜: [搜索页] 贴吧热榜与热吧榜\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏搜索页快捷访问: [搜索页] 快捷访问\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏搜索结果页实时热点: [搜索结果页] 实时热点卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏搜索结果页猜你还想搜: [搜索结果页] 猜你还想搜卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏搜索结果页相关用户: [搜索结果页] 相关用户卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏进吧页吧单来袭: [进吧页] 吧单来袭\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏吧主页聊天频道与标签: [吧主页] 聊天频道与分类标签\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏吧内热门吧推荐: [吧主页] 本吧的人都在逛的热门吧卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏吧内热点: [吧主页] 吧内热点卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏吧内吧友热议: [吧主页] 吧友热议卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏吧内每日话题: [吧内] 每日话题卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏我的页辅助功能: [我的页] 辅助功能入口\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏我的页推广入口: [我的页] 度小满、理财、游戏大厅等推广入口\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏我的页常用功能: [我的页] 常用功能卡片\n　├ 1: 隐藏\n　└ 0: 显示
+#!arguments=屏蔽推荐页视频帖:1,隐藏首页顶栏有料:1,隐藏首页顶栏直播:1,隐藏搜索框热词:1,隐藏搜索页热榜:1,隐藏搜索页快捷访问:1,隐藏搜索结果页实时热点:1,隐藏搜索结果页猜你还想搜:1,隐藏搜索结果页相关用户:1,隐藏搜索结果页小应用:1,隐藏进吧页吧单来袭:1,隐藏吧主页聊天频道与标签:1,隐藏吧内热门吧推荐:1,隐藏吧内热点:1,隐藏吧内吧友热议:1,隐藏吧内每日话题:1,隐藏我的页辅助功能:1,隐藏我的页推广入口:1,隐藏我的页常用功能:1,隐藏侧栏推广入口:1,隐藏侧栏社区工具:1,隐藏侧栏社区资产:1,隐藏侧栏休闲娱乐:1
+#!arguments-desc=屏蔽推荐页视频帖: [推荐页] 视频帖\n　├ 1: 屏蔽\n　└ 0: 保留\n\n隐藏首页顶栏有料: [首页] 顶栏有料名称\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏首页顶栏直播: [首页] 顶栏直播名称\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏搜索框热词: [搜索框] 大家都在搜占位词\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏搜索页热榜: [搜索页] 贴吧热榜与热吧榜\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏搜索页快捷访问: [搜索页] 快捷访问\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏搜索结果页实时热点: [搜索结果页] 实时热点卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏搜索结果页猜你还想搜: [搜索结果页] 猜你还想搜卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏搜索结果页相关用户: [搜索结果页] 相关用户卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏搜索结果页小应用: [搜索结果页] 小应用与小卖部\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏进吧页吧单来袭: [进吧页] 吧单来袭\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏吧主页聊天频道与标签: [吧主页] 聊天频道与分类标签\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏吧内热门吧推荐: [吧主页] 本吧的人都在逛的热门吧卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏吧内热点: [吧主页] 吧内热点卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏吧内吧友热议: [吧主页] 吧友热议卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏吧内每日话题: [吧内] 每日话题卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏我的页辅助功能: [我的页] 辅助功能入口\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏我的页推广入口: [我的页] 度小满、理财、游戏大厅等推广入口\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏我的页常用功能: [我的页] 常用功能卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏侧栏推广入口: [侧栏] 游戏中心、任务、会员横幅、小应用及推广工具\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏侧栏社区工具: [侧栏] 社区工具整组\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏侧栏社区资产: [侧栏] 社区资产整组\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏侧栏休闲娱乐: [侧栏] 休闲娱乐整组\n　├ 1: 隐藏\n　└ 0: 显示
 
 [Rule]
 DOMAIN,180.76.76.200,REJECT-DROP,pre-matching
@@ -19,13 +19,12 @@
 http-response-jq ^https?://(?:tiebac|c\.tieba)\.baidu\.com/c/f/pb/page$ '(if .recom_ala_info.live_id then .recom_ala_info = null end) | (if (.post_list | type) == "array" and (.post_list | length) > 0 then .post_list |= map(if .outer_item then .outer_item = null end) end) | (if (.banner_list.app | type) == "array" then .banner_list.app |= map(if (.goods_info | type) == "array" and (.goods_info | length) > 0 then .goods_info = [] end) end) | (if (.banner_list.pb_banner_ad.goods_info | type) == "array" and (.banner_list.pb_banner_ad.goods_info | length) > 0 then .banner_list.pb_banner_ad.goods_info = [] end)'
 http-response-jq ^https?://(?:tiebac|c\.tieba)\.baidu\.com/c/f/excellent/personalized$ '(if (.banner_list.app | type) == "array" then .banner_list.app |= map(if (.goods_info | type) == "array" and (.goods_info | length) > 0 then .goods_info = [] end) end) | (if (.thread_list | type) == "array" and (.thread_list | length) > 0 then .thread_list |= map(select(.ala_info? == null)) end) | (if .live_answer then .live_answer = null end)'
 http-response-jq ^https?://(?:tiebac|c\.tieba)\.baidu\.com/c/f/frs/generalTabList$ 'if (.app_list | type) == "array" then .app_list |= map(if (.goods_info | type) == "array" and (.goods_info | length) > 0 then .goods_info = [] end) end'
-http-response-jq ^https?://tiebac\.baidu\.com/c/f/sidebar/home$ 'del(.game_center, .task_list, .vip_banner, .aiapps)'
 
 
 [Script]
-tieba-settings = type=http-request,pattern=^https?://tieba\.baidu\.com/tbpure/,requires-body=0,argument="{\"hideVideoPost\":{{{屏蔽推荐页视频帖}}},\"hideTopMaterial\":{{{隐藏首页顶栏有料}}},\"hideTopLive\":{{{隐藏首页顶栏直播}}},\"hideSearchWord\":{{{隐藏搜索框热词}}},\"hideRank\":{{{隐藏搜索页热榜}}},\"hideQuickAccess\":{{{隐藏搜索页快捷访问}}},\"hideSearchHot\":{{{隐藏搜索结果页实时热点}}},\"hideGuessLike\":{{{隐藏搜索结果页猜你还想搜}}},\"hideRelatedUser\":{{{隐藏搜索结果页相关用户}}},\"hideBang\":{{{隐藏进吧页吧单来袭}}},\"hideForumHead\":{{{隐藏吧主页聊天频道与标签}}},\"hideRecForum\":{{{隐藏吧内热门吧推荐}}},\"hideHotTopic\":{{{隐藏吧内热点}}},\"hideHotDiscuss\":{{{隐藏吧内吧友热议}}},\"hideDailyTopic\":{{{隐藏吧内每日话题}}},\"hideAux\":{{{隐藏我的页辅助功能}}},\"hideProfilePromo\":{{{隐藏我的页推广入口}}},\"hideCommonFunc\":{{{隐藏我的页常用功能}}}}",script-path=https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/surge/settings.js
-tieba-history-req = type=http-request,pattern=^https?://tieba\.baidu\.com/c/f/forum/gethistoryforum,requires-body=1,argument="{\"hideVideoPost\":{{{屏蔽推荐页视频帖}}},\"hideTopMaterial\":{{{隐藏首页顶栏有料}}},\"hideTopLive\":{{{隐藏首页顶栏直播}}},\"hideSearchWord\":{{{隐藏搜索框热词}}},\"hideRank\":{{{隐藏搜索页热榜}}},\"hideQuickAccess\":{{{隐藏搜索页快捷访问}}},\"hideSearchHot\":{{{隐藏搜索结果页实时热点}}},\"hideGuessLike\":{{{隐藏搜索结果页猜你还想搜}}},\"hideRelatedUser\":{{{隐藏搜索结果页相关用户}}},\"hideBang\":{{{隐藏进吧页吧单来袭}}},\"hideForumHead\":{{{隐藏吧主页聊天频道与标签}}},\"hideRecForum\":{{{隐藏吧内热门吧推荐}}},\"hideHotTopic\":{{{隐藏吧内热点}}},\"hideHotDiscuss\":{{{隐藏吧内吧友热议}}},\"hideDailyTopic\":{{{隐藏吧内每日话题}}},\"hideAux\":{{{隐藏我的页辅助功能}}},\"hideProfilePromo\":{{{隐藏我的页推广入口}}},\"hideCommonFunc\":{{{隐藏我的页常用功能}}}}",script-path=https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/surge/settings.js
-tieba-settings-resp = type=http-response,max-size=-1,pattern=^https?://(?:(?:tiebac|c\.tieba)\.baidu\.com/c/s/sync$|tiebac\.baidu\.com/(?:c/u/user/profile|c/(?:f/(?:search/discover|frs/frsBottom|forum/forumGuide)))|tieba\.baidu\.com/(?:mo/q/search/(?:startPage|getRankList|multsearch)\?|c/f/(?:forum/(?:gethistoryforum|getForumAlbum)|search/discover))),requires-body=1,argument="{\"hideVideoPost\":{{{屏蔽推荐页视频帖}}},\"hideTopMaterial\":{{{隐藏首页顶栏有料}}},\"hideTopLive\":{{{隐藏首页顶栏直播}}},\"hideSearchWord\":{{{隐藏搜索框热词}}},\"hideRank\":{{{隐藏搜索页热榜}}},\"hideQuickAccess\":{{{隐藏搜索页快捷访问}}},\"hideSearchHot\":{{{隐藏搜索结果页实时热点}}},\"hideGuessLike\":{{{隐藏搜索结果页猜你还想搜}}},\"hideRelatedUser\":{{{隐藏搜索结果页相关用户}}},\"hideBang\":{{{隐藏进吧页吧单来袭}}},\"hideForumHead\":{{{隐藏吧主页聊天频道与标签}}},\"hideRecForum\":{{{隐藏吧内热门吧推荐}}},\"hideHotTopic\":{{{隐藏吧内热点}}},\"hideHotDiscuss\":{{{隐藏吧内吧友热议}}},\"hideDailyTopic\":{{{隐藏吧内每日话题}}},\"hideAux\":{{{隐藏我的页辅助功能}}},\"hideProfilePromo\":{{{隐藏我的页推广入口}}},\"hideCommonFunc\":{{{隐藏我的页常用功能}}}}",script-path=https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/surge/settings.js
+tieba-settings = type=http-request,pattern=^https?://tieba\.baidu\.com/tbpure/,requires-body=0,argument="{\"hideVideoPost\":{{{屏蔽推荐页视频帖}}},\"hideTopMaterial\":{{{隐藏首页顶栏有料}}},\"hideTopLive\":{{{隐藏首页顶栏直播}}},\"hideSearchWord\":{{{隐藏搜索框热词}}},\"hideRank\":{{{隐藏搜索页热榜}}},\"hideQuickAccess\":{{{隐藏搜索页快捷访问}}},\"hideSearchHot\":{{{隐藏搜索结果页实时热点}}},\"hideGuessLike\":{{{隐藏搜索结果页猜你还想搜}}},\"hideRelatedUser\":{{{隐藏搜索结果页相关用户}}},\"hideSearchMiniApp\":{{{隐藏搜索结果页小应用}}},\"hideBang\":{{{隐藏进吧页吧单来袭}}},\"hideForumHead\":{{{隐藏吧主页聊天频道与标签}}},\"hideRecForum\":{{{隐藏吧内热门吧推荐}}},\"hideHotTopic\":{{{隐藏吧内热点}}},\"hideHotDiscuss\":{{{隐藏吧内吧友热议}}},\"hideDailyTopic\":{{{隐藏吧内每日话题}}},\"hideAux\":{{{隐藏我的页辅助功能}}},\"hideProfilePromo\":{{{隐藏我的页推广入口}}},\"hideCommonFunc\":{{{隐藏我的页常用功能}}},\"hideSidebarPromo\":{{{隐藏侧栏推广入口}}},\"hideSidebarTools\":{{{隐藏侧栏社区工具}}},\"hideSidebarAssets\":{{{隐藏侧栏社区资产}}},\"hideSidebarLeisure\":{{{隐藏侧栏休闲娱乐}}}}}",script-path=https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/surge/settings.js
+tieba-history-req = type=http-request,pattern=^https?://tieba\.baidu\.com/c/f/forum/gethistoryforum,requires-body=1,argument="{\"hideVideoPost\":{{{屏蔽推荐页视频帖}}},\"hideTopMaterial\":{{{隐藏首页顶栏有料}}},\"hideTopLive\":{{{隐藏首页顶栏直播}}},\"hideSearchWord\":{{{隐藏搜索框热词}}},\"hideRank\":{{{隐藏搜索页热榜}}},\"hideQuickAccess\":{{{隐藏搜索页快捷访问}}},\"hideSearchHot\":{{{隐藏搜索结果页实时热点}}},\"hideGuessLike\":{{{隐藏搜索结果页猜你还想搜}}},\"hideRelatedUser\":{{{隐藏搜索结果页相关用户}}},\"hideSearchMiniApp\":{{{隐藏搜索结果页小应用}}},\"hideBang\":{{{隐藏进吧页吧单来袭}}},\"hideForumHead\":{{{隐藏吧主页聊天频道与标签}}},\"hideRecForum\":{{{隐藏吧内热门吧推荐}}},\"hideHotTopic\":{{{隐藏吧内热点}}},\"hideHotDiscuss\":{{{隐藏吧内吧友热议}}},\"hideDailyTopic\":{{{隐藏吧内每日话题}}},\"hideAux\":{{{隐藏我的页辅助功能}}},\"hideProfilePromo\":{{{隐藏我的页推广入口}}},\"hideCommonFunc\":{{{隐藏我的页常用功能}}},\"hideSidebarPromo\":{{{隐藏侧栏推广入口}}},\"hideSidebarTools\":{{{隐藏侧栏社区工具}}},\"hideSidebarAssets\":{{{隐藏侧栏社区资产}}},\"hideSidebarLeisure\":{{{隐藏侧栏休闲娱乐}}}}}",script-path=https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/surge/settings.js
+tieba-settings-resp = type=http-response,max-size=-1,pattern=^https?://(?:(?:tiebac|c\.tieba)\.baidu\.com/c/s/sync$|tiebac\.baidu\.com/(?:c/u/user/profile|c/f/sidebar/home|c/(?:f/(?:search/discover|frs/frsBottom|forum/forumGuide)))|tieba\.baidu\.com/(?:mo/q/search/(?:startPage|getRankList|multsearch)\?|c/f/(?:forum/(?:gethistoryforum|getForumAlbum)|search/discover))),requires-body=1,argument="{\"hideVideoPost\":{{{屏蔽推荐页视频帖}}},\"hideTopMaterial\":{{{隐藏首页顶栏有料}}},\"hideTopLive\":{{{隐藏首页顶栏直播}}},\"hideSearchWord\":{{{隐藏搜索框热词}}},\"hideRank\":{{{隐藏搜索页热榜}}},\"hideQuickAccess\":{{{隐藏搜索页快捷访问}}},\"hideSearchHot\":{{{隐藏搜索结果页实时热点}}},\"hideGuessLike\":{{{隐藏搜索结果页猜你还想搜}}},\"hideRelatedUser\":{{{隐藏搜索结果页相关用户}}},\"hideSearchMiniApp\":{{{隐藏搜索结果页小应用}}},\"hideBang\":{{{隐藏进吧页吧单来袭}}},\"hideForumHead\":{{{隐藏吧主页聊天频道与标签}}},\"hideRecForum\":{{{隐藏吧内热门吧推荐}}},\"hideHotTopic\":{{{隐藏吧内热点}}},\"hideHotDiscuss\":{{{隐藏吧内吧友热议}}},\"hideDailyTopic\":{{{隐藏吧内每日话题}}},\"hideAux\":{{{隐藏我的页辅助功能}}},\"hideProfilePromo\":{{{隐藏我的页推广入口}}},\"hideCommonFunc\":{{{隐藏我的页常用功能}}},\"hideSidebarPromo\":{{{隐藏侧栏推广入口}}},\"hideSidebarTools\":{{{隐藏侧栏社区工具}}},\"hideSidebarAssets\":{{{隐藏侧栏社区资产}}},\"hideSidebarLeisure\":{{{隐藏侧栏休闲娱乐}}}}}",script-path=https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/surge/settings.js
 tieba-proto = type=http-response,pattern=^https?://(?:tiebac|c\.tieba)\.baidu\.com/c/(?:b/ad/adBid|f/(?:frs/(?:page|threadlist|generalTabList)|ad/getFeedAd|pb/page|excellent/personalized))\?cmd,requires-body=1,binary-body-mode=1,max-size=-1,script-path=https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/surge/proto.js,argument="{\"hideVideoPost\":{{{屏蔽推荐页视频帖}}},\"hideRecForum\":{{{隐藏吧内热门吧推荐}}},\"hideHotTopic\":{{{隐藏吧内热点}}},\"hideHotDiscuss\":{{{隐藏吧内吧友热议}}},\"hideDailyTopic\":{{{隐藏吧内每日话题}}}}"
 
 [MITM]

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
-#!arguments=屏蔽推荐页视频帖:1,隐藏首页顶栏有料:1,隐藏首页顶栏直播:1,隐藏搜索框热词:1,隐藏搜索页热榜:1,隐藏搜索页快捷访问:1,隐藏搜索结果页实时热点:1,隐藏搜索结果页猜你还想搜:1,隐藏搜索结果页相关用户:1,隐藏进吧页吧单来袭:1,隐藏吧主页聊天频道与标签:1,隐藏吧内热门吧推荐:1,隐藏吧内热点:1,隐藏吧内吧友热议:1,隐藏吧内每日话题:1,隐藏我的页辅助功能:1,隐藏我的页推广入口:1,隐藏我的页常用功能:1
-#!arguments-desc=屏蔽推荐页视频帖: [推荐页] 视频帖\n　├ 1: 屏蔽\n　└ 0: 保留\n\n隐藏首页顶栏有料: [首页] 顶栏有料名称\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏首页顶栏直播: [首页] 顶栏直播名称\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏搜索框热词: [搜索框] 大家都在搜占位词\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏搜索页热榜: [搜索页] 贴吧热榜与热吧榜\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏搜索页快捷访问: [搜索页] 快捷访问\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏搜索结果页实时热点: [搜索结果页] 实时热点卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏搜索结果页猜你还想搜: [搜索结果页] 猜你还想搜卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏搜索结果页相关用户: [搜索结果页] 相关用户卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏进吧页吧单来袭: [进吧页] 吧单来袭\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏吧主页聊天频道与标签: [吧主页] 聊天频道与分类标签\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏吧内热门吧推荐: [吧主页] 本吧的人都在逛的热门吧卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏吧内热点: [吧主页] 吧内热点卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏吧内吧友热议: [吧主页] 吧友热议卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏吧内每日话题: [吧内] 每日话题卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏我的页辅助功能: [我的页] 辅助功能入口\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏我的页推广入口: [我的页] 度小满、理财、游戏大厅等推广入口\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏我的页常用功能: [我的页] 常用功能卡片\n　├ 1: 隐藏\n　└ 0: 显示
+#!arguments=屏蔽推荐页视频帖:1,隐藏首页顶栏有料:1,隐藏首页顶栏直播:1,隐藏搜索框热词:1,隐藏搜索页热榜:1,隐藏搜索页快捷访问:1,隐藏搜索结果页实时热点:1,隐藏搜索结果页猜你还想搜:1,隐藏搜索结果页相关用户:1,隐藏搜索结果页小应用:1,隐藏进吧页吧单来袭:1,隐藏吧主页聊天频道与标签:1,隐藏吧内热门吧推荐:1,隐藏吧内热点:1,隐藏吧内吧友热议:1,隐藏吧内每日话题:1,隐藏我的页辅助功能:1,隐藏我的页推广入口:1,隐藏我的页常用功能:1,隐藏侧栏推广入口:1,隐藏侧栏社区工具:1,隐藏侧栏社区资产:1,隐藏侧栏休闲娱乐:1
+#!arguments-desc=屏蔽推荐页视频帖: [推荐页] 视频帖\n　├ 1: 屏蔽\n　└ 0: 保留\n\n隐藏首页顶栏有料: [首页] 顶栏有料名称\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏首页顶栏直播: [首页] 顶栏直播名称\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏搜索框热词: [搜索框] 大家都在搜占位词\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏搜索页热榜: [搜索页] 贴吧热榜与热吧榜\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏搜索页快捷访问: [搜索页] 快捷访问\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏搜索结果页实时热点: [搜索结果页] 实时热点卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏搜索结果页猜你还想搜: [搜索结果页] 猜你还想搜卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏搜索结果页相关用户: [搜索结果页] 相关用户卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏搜索结果页小应用: [搜索结果页] 小应用与小卖部\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏进吧页吧单来袭: [进吧页] 吧单来袭\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏吧主页聊天频道与标签: [吧主页] 聊天频道与分类标签\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏吧内热门吧推荐: [吧主页] 本吧的人都在逛的热门吧卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏吧内热点: [吧主页] 吧内热点卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏吧内吧友热议: [吧主页] 吧友热议卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏吧内每日话题: [吧内] 每日话题卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏我的页辅助功能: [我的页] 辅助功能入口\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏我的页推广入口: [我的页] 度小满、理财、游戏大厅等推广入口\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏我的页常用功能: [我的页] 常用功能卡片\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏侧栏推广入口: [侧栏] 游戏中心、任务、会员横幅、小应用及推广工具\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏侧栏社区工具: [侧栏] 社区工具整组\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏侧栏社区资产: [侧栏] 社区资产整组\n　├ 1: 隐藏\n　└ 0: 显示\n\n隐藏侧栏休闲娱乐: [侧栏] 休闲娱乐整组\n　├ 1: 隐藏\n　└ 0: 显示
 
 [Rule]
 DOMAIN,180.76.76.200,REJECT-DROP,pre-matching
@@ -19,13 +19,12 @@
 http-response-jq ^https?://(?:tiebac|c\.tieba)\.baidu\.com/c/f/pb/page$ '(if .recom_ala_info.live_id then .recom_ala_info = null end) | (if (.post_list | type) == "array" and (.post_list | length) > 0 then .post_list |= map(if .outer_item then .outer_item = null end) end) | (if (.banner_list.app | type) == "array" then .banner_list.app |= map(if (.goods_info | type) == "array" and (.goods_info | length) > 0 then .goods_info = [] end) end) | (if (.banner_list.pb_banner_ad.goods_info | type) == "array" and (.banner_list.pb_banner_ad.goods_info | length) > 0 then .banner_list.pb_banner_ad.goods_info = [] end)'
 http-response-jq ^https?://(?:tiebac|c\.tieba)\.baidu\.com/c/f/excellent/personalized$ '(if (.banner_list.app | type) == "array" then .banner_list.app |= map(if (.goods_info | type) == "array" and (.goods_info | length) > 0 then .goods_info = [] end) end) | (if (.thread_list | type) == "array" and (.thread_list | length) > 0 then .thread_list |= map(select(.ala_info? == null)) end) | (if .live_answer then .live_answer = null end)'
 http-response-jq ^https?://(?:tiebac|c\.tieba)\.baidu\.com/c/f/frs/generalTabList$ 'if (.app_list | type) == "array" then .app_list |= map(if (.goods_info | type) == "array" and (.goods_info | length) > 0 then .goods_info = [] end) end'
-http-response-jq ^https?://tiebac\.baidu\.com/c/f/sidebar/home$ 'del(.game_center, .task_list, .vip_banner, .aiapps)'
 
 
 [Script]
-tieba-settings = type=http-request,pattern=^https?://tieba\.baidu\.com/tbpure/,requires-body=0,argument="{\"hideVideoPost\":{{{屏蔽推荐页视频帖}}},\"hideTopMaterial\":{{{隐藏首页顶栏有料}}},\"hideTopLive\":{{{隐藏首页顶栏直播}}},\"hideSearchWord\":{{{隐藏搜索框热词}}},\"hideRank\":{{{隐藏搜索页热榜}}},\"hideQuickAccess\":{{{隐藏搜索页快捷访问}}},\"hideSearchHot\":{{{隐藏搜索结果页实时热点}}},\"hideGuessLike\":{{{隐藏搜索结果页猜你还想搜}}},\"hideRelatedUser\":{{{隐藏搜索结果页相关用户}}},\"hideBang\":{{{隐藏进吧页吧单来袭}}},\"hideForumHead\":{{{隐藏吧主页聊天频道与标签}}},\"hideRecForum\":{{{隐藏吧内热门吧推荐}}},\"hideHotTopic\":{{{隐藏吧内热点}}},\"hideHotDiscuss\":{{{隐藏吧内吧友热议}}},\"hideDailyTopic\":{{{隐藏吧内每日话题}}},\"hideAux\":{{{隐藏我的页辅助功能}}},\"hideProfilePromo\":{{{隐藏我的页推广入口}}},\"hideCommonFunc\":{{{隐藏我的页常用功能}}}}",script-path=https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/surge/settings.js
-tieba-history-req = type=http-request,pattern=^https?://tieba\.baidu\.com/c/f/forum/gethistoryforum,requires-body=1,argument="{\"hideVideoPost\":{{{屏蔽推荐页视频帖}}},\"hideTopMaterial\":{{{隐藏首页顶栏有料}}},\"hideTopLive\":{{{隐藏首页顶栏直播}}},\"hideSearchWord\":{{{隐藏搜索框热词}}},\"hideRank\":{{{隐藏搜索页热榜}}},\"hideQuickAccess\":{{{隐藏搜索页快捷访问}}},\"hideSearchHot\":{{{隐藏搜索结果页实时热点}}},\"hideGuessLike\":{{{隐藏搜索结果页猜你还想搜}}},\"hideRelatedUser\":{{{隐藏搜索结果页相关用户}}},\"hideBang\":{{{隐藏进吧页吧单来袭}}},\"hideForumHead\":{{{隐藏吧主页聊天频道与标签}}},\"hideRecForum\":{{{隐藏吧内热门吧推荐}}},\"hideHotTopic\":{{{隐藏吧内热点}}},\"hideHotDiscuss\":{{{隐藏吧内吧友热议}}},\"hideDailyTopic\":{{{隐藏吧内每日话题}}},\"hideAux\":{{{隐藏我的页辅助功能}}},\"hideProfilePromo\":{{{隐藏我的页推广入口}}},\"hideCommonFunc\":{{{隐藏我的页常用功能}}}}",script-path=https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/surge/settings.js
-tieba-settings-resp = type=http-response,max-size=-1,pattern=^https?://(?:(?:tiebac|c\.tieba)\.baidu\.com/c/s/sync$|tiebac\.baidu\.com/(?:c/u/user/profile|c/(?:f/(?:search/discover|frs/frsBottom|forum/forumGuide)))|tieba\.baidu\.com/(?:mo/q/search/(?:startPage|getRankList|multsearch)\?|c/f/(?:forum/(?:gethistoryforum|getForumAlbum)|search/discover))),requires-body=1,argument="{\"hideVideoPost\":{{{屏蔽推荐页视频帖}}},\"hideTopMaterial\":{{{隐藏首页顶栏有料}}},\"hideTopLive\":{{{隐藏首页顶栏直播}}},\"hideSearchWord\":{{{隐藏搜索框热词}}},\"hideRank\":{{{隐藏搜索页热榜}}},\"hideQuickAccess\":{{{隐藏搜索页快捷访问}}},\"hideSearchHot\":{{{隐藏搜索结果页实时热点}}},\"hideGuessLike\":{{{隐藏搜索结果页猜你还想搜}}},\"hideRelatedUser\":{{{隐藏搜索结果页相关用户}}},\"hideBang\":{{{隐藏进吧页吧单来袭}}},\"hideForumHead\":{{{隐藏吧主页聊天频道与标签}}},\"hideRecForum\":{{{隐藏吧内热门吧推荐}}},\"hideHotTopic\":{{{隐藏吧内热点}}},\"hideHotDiscuss\":{{{隐藏吧内吧友热议}}},\"hideDailyTopic\":{{{隐藏吧内每日话题}}},\"hideAux\":{{{隐藏我的页辅助功能}}},\"hideProfilePromo\":{{{隐藏我的页推广入口}}},\"hideCommonFunc\":{{{隐藏我的页常用功能}}}}",script-path=https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/surge/settings.js
+tieba-settings = type=http-request,pattern=^https?://tieba\.baidu\.com/tbpure/,requires-body=0,argument="{\"hideVideoPost\":{{{屏蔽推荐页视频帖}}},\"hideTopMaterial\":{{{隐藏首页顶栏有料}}},\"hideTopLive\":{{{隐藏首页顶栏直播}}},\"hideSearchWord\":{{{隐藏搜索框热词}}},\"hideRank\":{{{隐藏搜索页热榜}}},\"hideQuickAccess\":{{{隐藏搜索页快捷访问}}},\"hideSearchHot\":{{{隐藏搜索结果页实时热点}}},\"hideGuessLike\":{{{隐藏搜索结果页猜你还想搜}}},\"hideRelatedUser\":{{{隐藏搜索结果页相关用户}}},\"hideSearchMiniApp\":{{{隐藏搜索结果页小应用}}},\"hideBang\":{{{隐藏进吧页吧单来袭}}},\"hideForumHead\":{{{隐藏吧主页聊天频道与标签}}},\"hideRecForum\":{{{隐藏吧内热门吧推荐}}},\"hideHotTopic\":{{{隐藏吧内热点}}},\"hideHotDiscuss\":{{{隐藏吧内吧友热议}}},\"hideDailyTopic\":{{{隐藏吧内每日话题}}},\"hideAux\":{{{隐藏我的页辅助功能}}},\"hideProfilePromo\":{{{隐藏我的页推广入口}}},\"hideCommonFunc\":{{{隐藏我的页常用功能}}},\"hideSidebarPromo\":{{{隐藏侧栏推广入口}}},\"hideSidebarTools\":{{{隐藏侧栏社区工具}}},\"hideSidebarAssets\":{{{隐藏侧栏社区资产}}},\"hideSidebarLeisure\":{{{隐藏侧栏休闲娱乐}}}}}",script-path=https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/surge/settings.js
+tieba-history-req = type=http-request,pattern=^https?://tieba\.baidu\.com/c/f/forum/gethistoryforum,requires-body=1,argument="{\"hideVideoPost\":{{{屏蔽推荐页视频帖}}},\"hideTopMaterial\":{{{隐藏首页顶栏有料}}},\"hideTopLive\":{{{隐藏首页顶栏直播}}},\"hideSearchWord\":{{{隐藏搜索框热词}}},\"hideRank\":{{{隐藏搜索页热榜}}},\"hideQuickAccess\":{{{隐藏搜索页快捷访问}}},\"hideSearchHot\":{{{隐藏搜索结果页实时热点}}},\"hideGuessLike\":{{{隐藏搜索结果页猜你还想搜}}},\"hideRelatedUser\":{{{隐藏搜索结果页相关用户}}},\"hideSearchMiniApp\":{{{隐藏搜索结果页小应用}}},\"hideBang\":{{{隐藏进吧页吧单来袭}}},\"hideForumHead\":{{{隐藏吧主页聊天频道与标签}}},\"hideRecForum\":{{{隐藏吧内热门吧推荐}}},\"hideHotTopic\":{{{隐藏吧内热点}}},\"hideHotDiscuss\":{{{隐藏吧内吧友热议}}},\"hideDailyTopic\":{{{隐藏吧内每日话题}}},\"hideAux\":{{{隐藏我的页辅助功能}}},\"hideProfilePromo\":{{{隐藏我的页推广入口}}},\"hideCommonFunc\":{{{隐藏我的页常用功能}}},\"hideSidebarPromo\":{{{隐藏侧栏推广入口}}},\"hideSidebarTools\":{{{隐藏侧栏社区工具}}},\"hideSidebarAssets\":{{{隐藏侧栏社区资产}}},\"hideSidebarLeisure\":{{{隐藏侧栏休闲娱乐}}}}}",script-path=https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/surge/settings.js
+tieba-settings-resp = type=http-response,max-size=-1,pattern=^https?://(?:(?:tiebac|c\.tieba)\.baidu\.com/c/s/sync$|tiebac\.baidu\.com/(?:c/u/user/profile|c/f/sidebar/home|c/(?:f/(?:search/discover|frs/frsBottom|forum/forumGuide)))|tieba\.baidu\.com/(?:mo/q/search/(?:startPage|getRankList|multsearch)\?|c/f/(?:forum/(?:gethistoryforum|getForumAlbum)|search/discover))),requires-body=1,argument="{\"hideVideoPost\":{{{屏蔽推荐页视频帖}}},\"hideTopMaterial\":{{{隐藏首页顶栏有料}}},\"hideTopLive\":{{{隐藏首页顶栏直播}}},\"hideSearchWord\":{{{隐藏搜索框热词}}},\"hideRank\":{{{隐藏搜索页热榜}}},\"hideQuickAccess\":{{{隐藏搜索页快捷访问}}},\"hideSearchHot\":{{{隐藏搜索结果页实时热点}}},\"hideGuessLike\":{{{隐藏搜索结果页猜你还想搜}}},\"hideRelatedUser\":{{{隐藏搜索结果页相关用户}}},\"hideSearchMiniApp\":{{{隐藏搜索结果页小应用}}},\"hideBang\":{{{隐藏进吧页吧单来袭}}},\"hideForumHead\":{{{隐藏吧主页聊天频道与标签}}},\"hideRecForum\":{{{隐藏吧内热门吧推荐}}},\"hideHotTopic\":{{{隐藏吧内热点}}},\"hideHotDiscuss\":{{{隐藏吧内吧友热议}}},\"hideDailyTopic\":{{{隐藏吧内每日话题}}},\"hideAux\":{{{隐藏我的页辅助功能}}},\"hideProfilePromo\":{{{隐藏我的页推广入口}}},\"hideCommonFunc\":{{{隐藏我的页常用功能}}},\"hideSidebarPromo\":{{{隐藏侧栏推广入口}}},\"hideSidebarTools\":{{{隐藏侧栏社区工具}}},\"hideSidebarAssets\":{{{隐藏侧栏社区资产}}},\"hideSidebarLeisure\":{{{隐藏侧栏休闲娱乐}}}}}",script-path=https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/surge/settings.js
 tieba-proto = type=http-response,pattern=^https?://(?:tiebac|c\.tieba)\.baidu\.com/c/(?:b/ad/adBid|f/(?:frs/(?:page|threadlist|generalTabList)|ad/getFeedAd|pb/page|excellent/personalized))\?cmd,requires-body=1,binary-body-mode=1,max-size=-1,script-path=https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/surge/proto.js,argument="{\"hideVideoPost\":{{{屏蔽推荐页视频帖}}},\"hideRecForum\":{{{隐藏吧内热门吧推荐}}},\"hideHotTopic\":{{{隐藏吧内热点}}},\"hideHotDiscuss\":{{{隐藏吧内吧友热议}}},\"hideDailyTopic\":{{{隐藏吧内每日话题}}}}"
 
 [MITM]

```
</details>
- 原始 res/source/nekosayax/config/Tieba.Lite.yaml · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -13,6 +13,7 @@
   隐藏搜索结果页实时热点: 'true'
   隐藏搜索结果页猜你还想搜: 'true'
   隐藏搜索结果页相关用户: 'true'
+  隐藏搜索结果页小应用: 'true'
   隐藏进吧页吧单来袭: 'true'
   隐藏吧主页聊天频道与标签: 'true'
   隐藏吧内热门吧推荐: 'true'
@@ -22,6 +23,10 @@
   隐藏我的页辅助功能: 'true'
   隐藏我的页推广入口: 'true'
   隐藏我的页常用功能: 'true'
+  隐藏侧栏推广入口: 'true'
+  隐藏侧栏社区工具: 'true'
+  隐藏侧栏社区资产: 'true'
+  隐藏侧栏休闲娱乐: 'true'
 compat_arguments_schema:
   屏蔽推荐页视频帖:
     name: "屏蔽推荐页视频帖"
@@ -77,6 +82,12 @@
     options:
       - 'true'
       - 'false'
+  隐藏搜索结果页小应用:
+    name: "隐藏搜索结果页小应用"
+    default_value: 'true'
+    options:
+      - 'true'
+      - 'false'
   隐藏进吧页吧单来袭:
     name: "隐藏进吧页吧单来袭"
     default_value: 'true'
@@ -131,6 +142,30 @@
     options:
       - 'true'
       - 'false'
+  隐藏侧栏推广入口:
+    name: "隐藏侧栏推广入口"
+    default_value: 'true'
+    options:
+      - 'true'
+      - 'false'
+  隐藏侧栏社区工具:
+    name: "隐藏侧栏社区工具"
+    default_value: 'true'
+    options:
+      - 'true'
+      - 'false'
+  隐藏侧栏社区资产:
+    name: "隐藏侧栏社区资产"
+    default_value: 'true'
+    options:
+      - 'true'
+      - 'false'
+  隐藏侧栏休闲娱乐:
+    name: "隐藏侧栏休闲娱乐"
+    default_value: 'true'
+    options:
+      - 'true'
+      - 'false'
 
 rules:
   - domain:
@@ -166,9 +201,6 @@
   - response_jq:
       match: '^https?://(?:tiebac|c\.tieba)\.baidu\.com/c/f/frs/generalTabList$'
       filter: 'if (.app_list | type) == "array" then .app_list |= map(if (.goods_info | type) == "array" and (.goods_info | length) > 0 then .goods_info = [] end) end'
-  - response_jq:
-      match: '^https?://tiebac\.baidu\.com/c/f/sidebar/home$'
-      filter: 'del(.game_center, .task_list, .vip_banner, .aiapps)'
 
 scriptings:
   - http_request:
@@ -185,6 +217,7 @@
         hideSearchHot: "{{{隐藏搜索结果页实时热点}}}"
         hideGuessLike: "{{{隐藏搜索结果页猜你还想搜}}}"
         hideRelatedUser: "{{{隐藏搜索结果页相关用户}}}"
+        hideSearchMiniApp: "{{{隐藏搜索结果页小应用}}}"
         hideBang: "{{{隐藏进吧页吧单来袭}}}"
         hideForumHead: "{{{隐藏吧主页聊天频道与标签}}}"
         hideRecForum: "{{{隐藏吧内热门吧推荐}}}"
@@ -194,6 +227,10 @@
         hideAux: "{{{隐藏我的页辅助功能}}}"
         hideProfilePromo: "{{{隐藏我的页推广入口}}}"
         hideCommonFunc: "{{{隐藏我的页常用功能}}}"
+        hideSidebarPromo: "{{{隐藏侧栏推广入口}}}"
+        hideSidebarTools: "{{{隐藏侧栏社区工具}}}"
+        hideSidebarAssets: "{{{隐藏侧栏社区资产}}}"
+        hideSidebarLeisure: "{{{隐藏侧栏休闲娱乐}}}"
   - http_request:
       name: Tieba History Request
       match: '^https?://tieba\.baidu\.com/c/f/forum/gethistoryforum'
@@ -202,7 +239,7 @@
       max_size: 0
   - http_response:
       name: Tieba Settings Response
-      match: '^https?://(?:(?:tiebac|c\.tieba)\.baidu\.com/c/s/sync$|tiebac\.baidu\.com/(?:c/u/user/profile|c/(?:f/(?:search/discover|frs/frsBottom|forum/forumGuide)))|tieba\.baidu\.com/(?:mo/q/search/(?:startPage|getRankList|multsearch)\?|c/f/(?:forum/(?:gethistoryforum|getForumAlbum)|search/discover)))'
+      match: '^https?://(?:(?:tiebac|c\.tieba)\.baidu\.com/c/s/sync$|tiebac\.baidu\.com/(?:c/u/user/profile|c/f/sidebar/home|c/(?:f/(?:search/discover|frs/frsBottom|forum/forumGuide)))|tieba\.baidu\.com/(?:mo/q/search/(?:startPage|getRankList|multsearch)\?|c/f/(?:forum/(?:gethistoryforum|getForumAlbum)|search/discover)))'
       script_url: https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/egern/settings.js
       body_required: true
       max_size: 0
@@ -216,6 +253,7 @@
         hideSearchHot: "{{{隐藏搜索结果页实时热点}}}"
         hideGuessLike: "{{{隐藏搜索结果页猜你还想搜}}}"
         hideRelatedUser: "{{{隐藏搜索结果页相关用户}}}"
+        hideSearchMiniApp: "{{{隐藏搜索结果页小应用}}}"
         hideBang: "{{{隐藏进吧页吧单来袭}}}"
         hideForumHead: "{{{隐藏吧主页聊天频道与标签}}}"
         hideRecForum: "{{{隐藏吧内热门吧推荐}}}"
@@ -225,6 +263,10 @@
         hideAux: "{{{隐藏我的页辅助功能}}}"
         hideProfilePromo: "{{{隐藏我的页推广入口}}}"
         hideCommonFunc: "{{{隐藏我的页常用功能}}}"
+        hideSidebarPromo: "{{{隐藏侧栏推广入口}}}"
+        hideSidebarTools: "{{{隐藏侧栏社区工具}}}"
+        hideSidebarAssets: "{{{隐藏侧栏社区资产}}}"
+        hideSidebarLeisure: "{{{隐藏侧栏休闲娱乐}}}"
   - http_response:
       name: Tieba Protobuf Ad Filter
       match: '^https?://(?:tiebac|c\.tieba)\.baidu\.com/c/(?:b/ad/adBid|f/(?:frs/(?:page|threadlist|generalTabList)|ad/getFeedAd|pb/page|excellent/personalized))\?cmd'

```
</details>
- 处理 res/parsed/nekosayax/config/Tieba.Lite.yaml · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -13,6 +13,7 @@
   隐藏搜索结果页实时热点: 'true'
   隐藏搜索结果页猜你还想搜: 'true'
   隐藏搜索结果页相关用户: 'true'
+  隐藏搜索结果页小应用: 'true'
   隐藏进吧页吧单来袭: 'true'
   隐藏吧主页聊天频道与标签: 'true'
   隐藏吧内热门吧推荐: 'true'
@@ -22,6 +23,10 @@
   隐藏我的页辅助功能: 'true'
   隐藏我的页推广入口: 'true'
   隐藏我的页常用功能: 'true'
+  隐藏侧栏推广入口: 'true'
+  隐藏侧栏社区工具: 'true'
+  隐藏侧栏社区资产: 'true'
+  隐藏侧栏休闲娱乐: 'true'
 compat_arguments_schema:
   屏蔽推荐页视频帖:
     name: "屏蔽推荐页视频帖"
@@ -77,6 +82,12 @@
     options:
       - 'true'
       - 'false'
+  隐藏搜索结果页小应用:
+    name: "隐藏搜索结果页小应用"
+    default_value: 'true'
+    options:
+      - 'true'
+      - 'false'
   隐藏进吧页吧单来袭:
     name: "隐藏进吧页吧单来袭"
     default_value: 'true'
@@ -131,6 +142,30 @@
     options:
       - 'true'
       - 'false'
+  隐藏侧栏推广入口:
+    name: "隐藏侧栏推广入口"
+    default_value: 'true'
+    options:
+      - 'true'
+      - 'false'
+  隐藏侧栏社区工具:
+    name: "隐藏侧栏社区工具"
+    default_value: 'true'
+    options:
+      - 'true'
+      - 'false'
+  隐藏侧栏社区资产:
+    name: "隐藏侧栏社区资产"
+    default_value: 'true'
+    options:
+      - 'true'
+      - 'false'
+  隐藏侧栏休闲娱乐:
+    name: "隐藏侧栏休闲娱乐"
+    default_value: 'true'
+    options:
+      - 'true'
+      - 'false'
 
 rules:
   - domain:
@@ -166,9 +201,6 @@
   - response_jq:
       match: '^https?://(?:tiebac|c\.tieba)\.baidu\.com/c/f/frs/generalTabList$'
       filter: 'if (.app_list | type) == "array" then .app_list |= map(if (.goods_info | type) == "array" and (.goods_info | length) > 0 then .goods_info = [] end) end'
-  - response_jq:
-      match: '^https?://tiebac\.baidu\.com/c/f/sidebar/home$'
-      filter: 'del(.game_center, .task_list, .vip_banner, .aiapps)'
 
 scriptings:
   - http_request:
@@ -185,6 +217,7 @@
         hideSearchHot: "{{{隐藏搜索结果页实时热点}}}"
         hideGuessLike: "{{{隐藏搜索结果页猜你还想搜}}}"
         hideRelatedUser: "{{{隐藏搜索结果页相关用户}}}"
+        hideSearchMiniApp: "{{{隐藏搜索结果页小应用}}}"
         hideBang: "{{{隐藏进吧页吧单来袭}}}"
         hideForumHead: "{{{隐藏吧主页聊天频道与标签}}}"
         hideRecForum: "{{{隐藏吧内热门吧推荐}}}"
@@ -194,6 +227,10 @@
         hideAux: "{{{隐藏我的页辅助功能}}}"
         hideProfilePromo: "{{{隐藏我的页推广入口}}}"
         hideCommonFunc: "{{{隐藏我的页常用功能}}}"
+        hideSidebarPromo: "{{{隐藏侧栏推广入口}}}"
+        hideSidebarTools: "{{{隐藏侧栏社区工具}}}"
+        hideSidebarAssets: "{{{隐藏侧栏社区资产}}}"
+        hideSidebarLeisure: "{{{隐藏侧栏休闲娱乐}}}"
   - http_request:
       name: Tieba History Request
       match: '^https?://tieba\.baidu\.com/c/f/forum/gethistoryforum'
@@ -202,7 +239,7 @@
       max_size: 0
   - http_response:
       name: Tieba Settings Response
-      match: '^https?://(?:(?:tiebac|c\.tieba)\.baidu\.com/c/s/sync$|tiebac\.baidu\.com/(?:c/u/user/profile|c/(?:f/(?:search/discover|frs/frsBottom|forum/forumGuide)))|tieba\.baidu\.com/(?:mo/q/search/(?:startPage|getRankList|multsearch)\?|c/f/(?:forum/(?:gethistoryforum|getForumAlbum)|search/discover)))'
+      match: '^https?://(?:(?:tiebac|c\.tieba)\.baidu\.com/c/s/sync$|tiebac\.baidu\.com/(?:c/u/user/profile|c/f/sidebar/home|c/(?:f/(?:search/discover|frs/frsBottom|forum/forumGuide)))|tieba\.baidu\.com/(?:mo/q/search/(?:startPage|getRankList|multsearch)\?|c/f/(?:forum/(?:gethistoryforum|getForumAlbum)|search/discover)))'
       script_url: https://raw.githubusercontent.com/nekosayax/TiebaLite/main/scripts/egern/settings.js
       body_required: true
       max_size: 0
@@ -216,6 +253,7 @@
         hideSearchHot: "{{{隐藏搜索结果页实时热点}}}"
         hideGuessLike: "{{{隐藏搜索结果页猜你还想搜}}}"
         hideRelatedUser: "{{{隐藏搜索结果页相关用户}}}"
+        hideSearchMiniApp: "{{{隐藏搜索结果页小应用}}}"
         hideBang: "{{{隐藏进吧页吧单来袭}}}"
         hideForumHead: "{{{隐藏吧主页聊天频道与标签}}}"
         hideRecForum: "{{{隐藏吧内热门吧推荐}}}"
@@ -225,6 +263,10 @@
         hideAux: "{{{隐藏我的页辅助功能}}}"
         hideProfilePromo: "{{{隐藏我的页推广入口}}}"
         hideCommonFunc: "{{{隐藏我的页常用功能}}}"
+        hideSidebarPromo: "{{{隐藏侧栏推广入口}}}"
+        hideSidebarTools: "{{{隐藏侧栏社区工具}}}"
+        hideSidebarAssets: "{{{隐藏侧栏社区资产}}}"
+        hideSidebarLeisure: "{{{隐藏侧栏休闲娱乐}}}"
   - http_response:
       name: Tieba Protobuf Ad Filter
       match: '^https?://(?:tiebac|c\.tieba)\.baidu\.com/c/(?:b/ad/adBid|f/(?:frs/(?:page|threadlist|generalTabList)|ad/getFeedAd|pb/page|excellent/personalized))\?cmd'

```
</details>
- 原始 res/source/nekosayax/js/egern.proto.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -6,11 +6,11 @@
     const url = ctx.request.url;
     const utf8Decoder = new TextDecoder();
     let savedCfg = {}; try { savedCfg = JSON.parse(ctx.storage.get("TiebaConfig") || "{}"); } catch (e) {}
-    const hideRecForum = ("hideRecForum" in savedCfg ? savedCfg.hideRecForum : ctx.env.hideRecForum === "true") ? true : false;
-    const hideHotTopic = ("hideHotTopic" in savedCfg ? savedCfg.hideHotTopic : ctx.env.hideHotTopic === "true") ? true : false;
-    const hideHotDiscuss = ("hideHotDiscuss" in savedCfg ? savedCfg.hideHotDiscuss : ctx.env.hideHotDiscuss === "true") ? true : false;
-    const hideVideoPost = ("hideVideoPost" in savedCfg ? savedCfg.hideVideoPost : ctx.env.hideVideoPost === "true") ? true : false;
-    const hideDailyTopic = ("hideDailyTopic" in savedCfg ? savedCfg.hideDailyTopic : ctx.env.hideDailyTopic === "true") ? true : false;
+    const hideRecForum = ("hideRecForum" in savedCfg ? savedCfg.hideRecForum : (ctx.env.hideRecForum === undefined || ctx.env.hideRecForum === "true")) ? true : false;
+    const hideHotTopic = ("hideHotTopic" in savedCfg ? savedCfg.hideHotTopic : (ctx.env.hideHotTopic === undefined || ctx.env.hideHotTopic === "true")) ? true : false;
+    const hideHotDiscuss = ("hideHotDiscuss" in savedCfg ? savedCfg.hideHotDiscuss : (ctx.env.hideHotDiscuss === undefined || ctx.env.hideHotDiscuss === "true")) ? true : false;
+    const hideVideoPost = ("hideVideoPost" in savedCfg ? savedCfg.hideVideoPost : (ctx.env.hideVideoPost === undefined || ctx.env.hideVideoPost === "true")) ? true : false;
+    const hideDailyTopic = ("hideDailyTopic" in savedCfg ? savedCfg.hideDailyTopic : (ctx.env.hideDailyTopic === undefined || ctx.env.hideDailyTopic === "true")) ? true : false;
     const binaryBody = new Uint8Array(await ctx.response.arrayBuffer());
     let body = binaryBody;
 
@@ -28,6 +28,10 @@
             frsPageResIdlObj.data.activityhead = null;
         }
 
+        const unknownFields = Symbol.for('protobuf-ts/unknown');
+        if (frsPageResIdlObj.data[unknownFields]) frsPageResIdlObj.data[unknownFields] = frsPageResIdlObj.data[unknownFields].filter(f => f.no !== 99 && f.no !== 100);
+        if (frsPageResIdlObj.data.forum?.[unknownFields]) frsPageResIdlObj.data.forum[unknownFields] = frsPageResIdlObj.data.forum[unknownFields].filter(f => f.no !== 32);
+
         if(frsPageResIdlObj.data.pageData?.feedList?.length){
             frsPageResIdlObj.data.pageData.feedList = frsPageResIdlObj.data.pageData.feedList.filter(item => {
                 const unknownText = (hideRecForum || hideHotTopic || hideDailyTopic) ? (item[Symbol.for('protobuf-ts/unknown')] || []).map(f => { try { return utf8Decoder.decode(f.data); } catch (e) { return ''; } }).join('') : '';

```
</details>
- 处理 res/parsed/nekosayax/js/egern.proto.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -3145,16 +3145,21 @@
   try {
     savedCfg = JSON.parse(ctx.storage.get("TiebaConfig") || "{}");
   } catch (e) {}
-  const hideRecForum = ("hideRecForum" in savedCfg ? savedCfg.hideRecForum :
-    ctx.env.hideRecForum === "true") ? true : false;
-  const hideHotTopic = ("hideHotTopic" in savedCfg ? savedCfg.hideHotTopic :
-    ctx.env.hideHotTopic === "true") ? true : false;
+  const hideRecForum = ("hideRecForum" in savedCfg ? savedCfg.hideRecForum : (
+      ctx.env.hideRecForum === undefined || ctx.env.hideRecForum === "true"
+      )) ? true : false;
+  const hideHotTopic = ("hideHotTopic" in savedCfg ? savedCfg.hideHotTopic : (
+      ctx.env.hideHotTopic === undefined || ctx.env.hideHotTopic === "true"
+      )) ? true : false;
   const hideHotDiscuss = ("hideHotDiscuss" in savedCfg ? savedCfg
-    .hideHotDiscuss : ctx.env.hideHotDiscuss === "true") ? true : false;
+    .hideHotDiscuss : (ctx.env.hideHotDiscuss === undefined || ctx.env
+      .hideHotDiscuss === "true")) ? true : false;
   const hideVideoPost = ("hideVideoPost" in savedCfg ? savedCfg
-    .hideVideoPost : ctx.env.hideVideoPost === "true") ? true : false;
+    .hideVideoPost : (ctx.env.hideVideoPost === undefined || ctx.env
+      .hideVideoPost === "true")) ? true : false;
   const hideDailyTopic = ("hideDailyTopic" in savedCfg ? savedCfg
-    .hideDailyTopic : ctx.env.hideDailyTopic === "true") ? true : false;
+    .hideDailyTopic : (ctx.env.hideDailyTopic === undefined || ctx.env
+      .hideDailyTopic === "true")) ? true : false;
   const binaryBody = new Uint8Array(await ctx.response.arrayBuffer());
   let body = binaryBody;
 
@@ -3175,6 +3180,14 @@
       frsPageResIdlObj.data.activityhead = null;
     }
 
+    const unknownFields = Symbol.for('protobuf-ts/unknown');
+    if (frsPageResIdlObj.data[unknownFields]) frsPageResIdlObj.data[
+      unknownFields] = frsPageResIdlObj.data[unknownFields].filter(f => f
+      .no !== 99 && f.no !== 100);
+    if (frsPageResIdlObj.data.forum?.[unknownFields]) frsPageResIdlObj.data
+      .forum[unknownFields] = frsPageResIdlObj.data.forum[unknownFields]
+      .filter(f => f.no !== 32);
+
     if (frsPageResIdlObj.data.pageData?.feedList?.length) {
       frsPageResIdlObj.data.pageData.feedList = frsPageResIdlObj.data.pageData
         .feedList.filter(item => {

```
</details>
- 原始 res/source/nekosayax/js/egern.settings.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -8,6 +8,7 @@
   { k: "hideSearchHot", n: "隐藏搜索结果页实时热点" },
   { k: "hideGuessLike", n: "隐藏搜索结果页猜你还想搜" },
   { k: "hideRelatedUser", n: "隐藏搜索结果页相关用户" },
+  { k: "hideSearchMiniApp", n: "隐藏搜索结果页小应用" },
   { k: "hideBang", n: "隐藏进吧页吧单来袭" },
   { k: "hideForumHead", n: "隐藏吧主页聊天频道与标签" },
   { k: "hideRecForum", n: "隐藏吧内热门吧推荐" },
@@ -16,7 +17,11 @@
   { k: "hideDailyTopic", n: "隐藏吧内每日话题" },
   { k: "hideAux", n: "隐藏我的页辅助功能" },
   { k: "hideProfilePromo", n: "隐藏我的页推广入口" },
-  { k: "hideCommonFunc", n: "隐藏我的页常用功能" }
+  { k: "hideCommonFunc", n: "隐藏我的页常用功能" },
+  { k: "hideSidebarPromo", n: "隐藏侧栏推广入口" },
+  { k: "hideSidebarTools", n: "隐藏侧栏社区工具" },
+  { k: "hideSidebarAssets", n: "隐藏侧栏社区资产" },
+  { k: "hideSidebarLeisure", n: "隐藏侧栏休闲娱乐" }
 ];
 export default async function (ctx) {
   const url = ctx.request.url;
@@ -32,7 +37,7 @@
   let saved = {};
   try { const raw = ctx.storage.get("TiebaConfig"); if (raw) saved = JSON.parse(raw); } catch (e) {}
   const cur = {};
-  for (const it of ITEMS) cur[it.k] = (it.k in saved ? saved[it.k] : ctx.env[it.k] === "true") ? 1 : 0;
+  for (const it of ITEMS) cur[it.k] = (it.k in saved ? saved[it.k] : (ctx.env[it.k] === undefined ? 1 : ctx.env[it.k] === "true")) ? 1 : 0;
   if (url.includes("/tbpure/")) {
     if (url.includes("/tbpure/save")) {
       const inc = {};
@@ -70,8 +75,8 @@
       'var l=document.createElement("label");l.className="sw";var cb=document.createElement("input");cb.type="checkbox";cb.checked=!!V[it.k];CBS[it.k]=cb;cb.onchange=function(){V[it.k]=cb.checked?1:0};' +
       'l.appendChild(cb);l.appendChild(document.createElement("i"));r.appendChild(l);app.appendChild(r)});' +
       'function toast(m){var t=document.getElementById("toast");t.textContent=m;t.style.display="block";setTimeout(function(){t.style.display="none"},1600)}' +
-      'document.getElementById("save").onclick=function(){D.items.forEach(function(it){if(CBS[it.k])V[it.k]=CBS[it.k].checked?1:0});var qs=D.items.map(function(it){return encodeURIComponent(it.k)+"="+(V[it.k]?1:0)}).join("&")+"&_t="+Date.now();fetch("/tbpure/save?"+qs,{method:"POST"}).then(function(r){return r.json()}).then(function(j){toast(j&&j.ok?"已保存，刷新页面生效":"保存失败")}).catch(function(){toast("保存失败：代理软件没接住请求")})};' +
-      'var armed=0;document.getElementById("reset").onclick=function(){var b=this;if(!armed){armed=1;b.textContent="再点一次确认";setTimeout(function(){armed=0;b.textContent="恢复默认"},2500);return}fetch("/tbpure/reset?_t="+Date.now()).then(function(r){return r.json()}).then(function(j){if(j&&j.ok){toast("已恢复默认，刷新页面生效");setTimeout(function(){location.replace("/tbpure/settings?_t="+Date.now())},700)}else{toast("恢复默认失败")}}).catch(function(){toast("恢复默认失败：代理软件没接住请求")})};' +
+      'document.getElementById("save").onclick=function(){D.items.forEach(function(it){if(CBS[it.k])V[it.k]=CBS[it.k].checked?1:0});var qs=D.items.map(function(it){return encodeURIComponent(it.k)+"="+(V[it.k]?1:0)}).join("&")+"&_t="+Date.now();fetch("/tbpure/save?"+qs,{method:"POST"}).then(function(r){return r.json()}).then(function(j){toast(j&&j.ok?"已保存":"保存失败")}).catch(function(){toast("保存失败：代理软件没接住请求")})};' +
+      'var armed=0;document.getElementById("reset").onclick=function(){var b=this;if(!armed){armed=1;b.textContent="再点一次确认";setTimeout(function(){armed=0;b.textContent="恢复默认"},2500);return}fetch("/tbpure/reset?_t="+Date.now()).then(function(r){return r.json()}).then(function(j){if(j&&j.ok){toast("已恢复默认");setTimeout(function(){location.replace("/tbpure/settings?_t="+Date.now())},700)}else{toast("恢复默认失败")}}).catch(function(){toast("恢复默认失败：代理软件没接住请求")})};' +
       '</script></body></html>';
     return ctx.respond({ status: 200, headers: { "Content-Type": "text/html; charset=utf-8" }, body: html });
   }
@@ -109,7 +114,7 @@
       obj.vip_banner.button_url = entry;
     }
     if (cur.hideProfilePromo) {
-      delete obj.duxiaoman_entry; delete obj.duxiaoman; delete obj.finance_tab;
+      delete obj.duxiaoman_entry; delete obj.duxiaoman; delete obj.finance_tab; delete obj.namoaixud_entry; delete obj.recom_naws_list;
       if (Array.isArray(obj.custom_grid)) obj.custom_grid = obj.custom_grid.filter(g => g.type !== 58);
     }
     if (Array.isArray(obj.zone_info)) {
@@ -139,13 +144,32 @@
     return { body: JSON.stringify(obj) };
   }
   if (url.includes("/mo/q/search/multsearch")) {
-    if ((cur.hideSearchHot || cur.hideGuessLike || cur.hideRelatedUser) && obj.data && Array.isArray(obj.data.card_list)) obj.data.card_list = obj.data.card_list.filter(c => !(cur.hideSearchHot && c.cardInfo === "hot_topic") && !(cur.hideGuessLike && c.cardInfo === "guesslikecard") && !(cur.hideRelatedUser && c.cardInfo === "related_user"));
+    if ((cur.hideSearchHot || cur.hideGuessLike || cur.hideRelatedUser || cur.hideSearchMiniApp) && obj.data && Array.isArray(obj.data.card_list)) obj.data.card_list = obj.data.card_list.filter(c => !(cur.hideSearchHot && c.cardInfo === "hot_topic") && !(cur.hideGuessLike && c.cardInfo === "guesslikecard") && !(cur.hideRelatedUser && c.cardInfo === "related_user") && !(cur.hideSearchMiniApp && c.cardInfo === "aiapps"));
+    if (cur.hideSearchMiniApp && obj.data && Array.isArray(obj.data.card_list)) for (const c of obj.data.card_list) { const em = c.data && c.data.exactMatch; if (em) { delete em.aiapps_list; delete em.shop_info; } }
     return { body: JSON.stringify(obj) };
   }
   if (url.includes("/mo/q/search/startPage")) {
     if (cur.hideRank && obj.data) { obj.data.rank_tab_conf = []; obj.data.list = []; }
     return { body: JSON.stringify(obj) };
   }
+  if (url.includes("/c/f/sidebar/home")) {
+    if (cur.hideSidebarPromo) { delete obj.game_center; delete obj.task_list; delete obj.vip_banner; delete obj.aiapps; }
+    if (obj.tools && typeof obj.tools === "object") {
+      const promoTitles = ["小卖部步行街", "度小满钱包", "语音频道", "装扮中心"];
+      const hiddenClasses = [];
+      if (cur.hideSidebarTools) hiddenClasses.push("社区工具");
+      if (cur.hideSidebarAssets) hiddenClasses.push("社区资产");
+      if (cur.hideSidebarLeisure) hiddenClasses.push("休闲娱乐");
+      const dropTool = t => hiddenClasses.includes(t.class_name) || (cur.hideSidebarPromo && promoTitles.includes(t.title));
+      for (const key of ["all_tools_list", "yunying_tools_list"]) if (Array.isArray(obj.tools[key])) obj.tools[key] = obj.tools[key].filter(t => !dropTool(t));
+      if (Array.isArray(obj.tools.show_tools_list)) {
+        obj.tools.show_tools_list = obj.tools.show_tools_list.filter(g => !hiddenClasses.includes(g.class_name));
+        for (const g of obj.tools.show_tools_list) if (Array.isArray(g.tools_list)) g.tools_list = g.tools_list.filter(t => !dropTool(t));
+        obj.tools.show_tools_list = obj.tools.show_tools_list.filter(g => !Array.isArray(g.tools_list) || g.tools_list.length);
+      }
+    }
+    return { body: JSON.stringify(obj) };
+  }
   if (url.includes("/c/f/frs/frsBottom")) {
     delete obj.card_activity;
     delete obj.friend_forum;

```
</details>
- 处理 res/parsed/nekosayax/js/egern.settings.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -35,6 +35,10 @@
     n: "隐藏搜索结果页相关用户"
   },
   {
+    k: "hideSearchMiniApp",
+    n: "隐藏搜索结果页小应用"
+  },
+  {
     k: "hideBang",
     n: "隐藏进吧页吧单来袭"
   },
@@ -69,6 +73,22 @@
   {
     k: "hideCommonFunc",
     n: "隐藏我的页常用功能"
+  },
+  {
+    k: "hideSidebarPromo",
+    n: "隐藏侧栏推广入口"
+  },
+  {
+    k: "hideSidebarTools",
+    n: "隐藏侧栏社区工具"
+  },
+  {
+    k: "hideSidebarAssets",
+    n: "隐藏侧栏社区资产"
+  },
+  {
+    k: "hideSidebarLeisure",
+    n: "隐藏侧栏休闲娱乐"
   }
 ];
 export default async function(ctx) {
@@ -95,8 +115,8 @@
     if (raw) saved = JSON.parse(raw);
   } catch (e) {}
   const cur = {};
-  for (const it of ITEMS) cur[it.k] = (it.k in saved ? saved[it.k] : ctx.env[
-    it.k] === "true") ? 1 : 0;
+  for (const it of ITEMS) cur[it.k] = (it.k in saved ? saved[it.k] : (ctx.env[
+    it.k] === undefined ? 1 : ctx.env[it.k] === "true")) ? 1 : 0;
   if (url.includes("/tbpure/")) {
     if (url.includes("/tbpure/save")) {
       const inc = {};
@@ -164,8 +184,8 @@
       'var l=document.createElement("label");l.className="sw";var cb=document.createElement("input");cb.type="checkbox";cb.checked=!!V[it.k];CBS[it.k]=cb;cb.onchange=function(){V[it.k]=cb.checked?1:0};' +
       'l.appendChild(cb);l.appendChild(document.createElement("i"));r.appendChild(l);app.appendChild(r)});' +
       'function toast(m){var t=document.getElementById("toast");t.textContent=m;t.style.display="block";setTimeout(function(){t.style.display="none"},1600)}' +
-      'document.getElementById("save").onclick=function(){D.items.forEach(function(it){if(CBS[it.k])V[it.k]=CBS[it.k].checked?1:0});var qs=D.items.map(function(it){return encodeURIComponent(it.k)+"="+(V[it.k]?1:0)}).join("&")+"&_t="+Date.now();fetch("/tbpure/save?"+qs,{method:"POST"}).then(function(r){return r.json()}).then(function(j){toast(j&&j.ok?"已保存，刷新页面生效":"保存失败")}).catch(function(){toast("保存失败：代理软件没接住请求")})};' +
-      'var armed=0;document.getElementById("reset").onclick=function(){var b=this;if(!armed){armed=1;b.textContent="再点一次确认";setTimeout(function(){armed=0;b.textContent="恢复默认"},2500);return}fetch("/tbpure/reset?_t="+Date.now()).then(function(r){return r.json()}).then(function(j){if(j&&j.ok){toast("已恢复默认，刷新页面生效");setTimeout(function(){location.replace("/tbpure/settings?_t="+Date.now())},700)}else{toast("恢复默认失败")}}).catch(function(){toast("恢复默认失败：代理软件没接住请求")})};' +
+      'document.getElementById("save").onclick=function(){D.items.forEach(function(it){if(CBS[it.k])V[it.k]=CBS[it.k].checked?1:0});var qs=D.items.map(function(it){return encodeURIComponent(it.k)+"="+(V[it.k]?1:0)}).join("&")+"&_t="+Date.now();fetch("/tbpure/save?"+qs,{method:"POST"}).then(function(r){return r.json()}).then(function(j){toast(j&&j.ok?"已保存":"保存失败")}).catch(function(){toast("保存失败：代理软件没接住请求")})};' +
+      'var armed=0;document.getElementById("reset").onclick=function(){var b=this;if(!armed){armed=1;b.textContent="再点一次确认";setTimeout(function(){armed=0;b.textContent="恢复默认"},2500);return}fetch("/tbpure/reset?_t="+Date.now()).then(function(r){return r.json()}).then(function(j){if(j&&j.ok){toast("已恢复默认");setTimeout(function(){location.replace("/tbpure/settings?_t="+Date.now())},700)}else{toast("恢复默认失败")}}).catch(function(){toast("恢复默认失败：代理软件没接住请求")})};' +
       '</script></body></html>';
     return ctx.respond({
       status: 200,
@@ -239,6 +259,8 @@
       delete obj.duxiaoman_entry;
       delete obj.duxiaoman;
       delete obj.finance_tab;
+      delete obj.namoaixud_entry;
+      delete obj.recom_naws_list;
       if (Array.isArray(obj.custom_grid)) obj.custom_grid = obj.custom_grid
         .filter(g => g.type !== 58);
     }
@@ -289,12 +311,22 @@
     };
   }
   if (url.includes("/mo/q/search/multsearch")) {
-    if ((cur.hideSearchHot || cur.hideGuessLike || cur.hideRelatedUser) && obj
-      .data && Array.isArray(obj.data.card_list)) obj.data.card_list = obj
-      .data.card_list.filter(c => !(cur.hideSearchHot && c.cardInfo ===
-        "hot_topic") && !(cur.hideGuessLike && c.cardInfo ===
-        "guesslikecard") && !(cur.hideRelatedUser && c.cardInfo ===
-        "related_user"));
+    if ((cur.hideSearchHot || cur.hideGuessLike || cur.hideRelatedUser || cur
+        .hideSearchMiniApp) && obj.data && Array.isArray(obj.data.card_list))
+      obj.data.card_list = obj.data.card_list.filter(c => !(cur
+        .hideSearchHot && c.cardInfo === "hot_topic") && !(cur
+        .hideGuessLike && c.cardInfo === "guesslikecard") && !(cur
+        .hideRelatedUser && c.cardInfo === "related_user") && !(cur
+        .hideSearchMiniApp && c.cardInfo === "aiapps"));
+    if (cur.hideSearchMiniApp && obj.data && Array.isArray(obj.data
+      .card_list))
+      for (const c of obj.data.card_list) {
+        const em = c.data && c.data.exactMatch;
+        if (em) {
+          delete em.aiapps_list;
+          delete em.shop_info;
+        }
+      }
     return {
       body: JSON.stringify(obj)
     };
@@ -306,6 +338,38 @@
     }
     return {
       body: JSON.stringify(obj)
+    };
+  }
+  if (url.includes("/c/f/sidebar/home")) {
+    if (cur.hideSidebarPromo) {
+      delete obj.game_center;
+      delete obj.task_list;
+      delete obj.vip_banner;
+      delete obj.aiapps;
+    }
+    if (obj.tools && typeof obj.tools === "object") {
+      const promoTitles = ["小卖部步行街", "度小满钱包", "语音频道", "装扮中心"];
+      const hiddenClasses = [];
+      if (cur.hideSidebarTools) hiddenClasses.push("社区工具");
+      if (cur.hideSidebarAssets) hiddenClasses.push("社区资产");
+      if (cur.hideSidebarLeisure) hiddenClasses.push("休闲娱乐");
+      const dropTool = t => hiddenClasses.includes(t.class_name) || (cur
+        .hideSidebarPromo && promoTitles.includes(t.title));
+      for (const key of ["all_tools_list", "yunying_tools_list"])
+        if (Array.isArray(obj.tools[key])) obj.tools[key] = obj.tools[key]
+          .filter(t => !dropTool(t));
+      if (Array.isArray(obj.tools.show_tools_list)) {
+        obj.tools.show_tools_list = obj.tools.show_tools_list.filter(g => !
+          hiddenClasses.includes(g.class_name));
+        for (const g of obj.tools.show_tools_list)
+          if (Array.isArray(g.tools_list)) g.tools_list = g.tools_list.filter(
+            t => !dropTool(t));
+        obj.tools.show_tools_list = obj.tools.show_tools_list.filter(g => !
+          Array.isArray(g.tools_list) || g.tools_list.length);
+      }
+    }
+    return {
+      body: JSON.stringify(obj)
     };
   }
   if (url.includes("/c/f/frs/frsBottom")) {

```
</details>
- 原始 res/source/nekosayax/js/loon.proto.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -4,11 +4,11 @@
 
 const utf8Decoder = new TextDecoder();
 let savedCfg = {}; try { savedCfg = JSON.parse($persistentStore.read("TiebaConfig") || "{}"); } catch (e) {}
-const hideRecForum = ("hideRecForum" in savedCfg ? savedCfg.hideRecForum : (typeof $argument !== "undefined" && $argument["隐藏吧内热门吧推荐"] === true)) ? true : false;
-const hideHotTopic = ("hideHotTopic" in savedCfg ? savedCfg.hideHotTopic : (typeof $argument !== "undefined" && $argument["隐藏吧内热点"] === true)) ? true : false;
-const hideHotDiscuss = ("hideHotDiscuss" in savedCfg ? savedCfg.hideHotDiscuss : (typeof $argument !== "undefined" && $argument["隐藏吧内吧友热议"] === true)) ? true : false;
-const hideVideoPost = ("hideVideoPost" in savedCfg ? savedCfg.hideVideoPost : (typeof $argument !== "undefined" && $argument["屏蔽推荐页视频帖"] === true)) ? true : false;
-const hideDailyTopic = ("hideDailyTopic" in savedCfg ? savedCfg.hideDailyTopic : (typeof $argument !== "undefined" && $argument["隐藏吧内每日话题"] === true)) ? true : false;
+const hideRecForum = ("hideRecForum" in savedCfg ? savedCfg.hideRecForum : (typeof $argument === "undefined" || $argument["隐藏吧内热门吧推荐"] === undefined || $argument["隐藏吧内热门吧推荐"] === true)) ? true : false;
+const hideHotTopic = ("hideHotTopic" in savedCfg ? savedCfg.hideHotTopic : (typeof $argument === "undefined" || $argument["隐藏吧内热点"] === undefined || $argument["隐藏吧内热点"] === true)) ? true : false;
+const hideHotDiscuss = ("hideHotDiscuss" in savedCfg ? savedCfg.hideHotDiscuss : (typeof $argument === "undefined" || $argument["隐藏吧内吧友热议"] === undefined || $argument["隐藏吧内吧友热议"] === true)) ? true : false;
+const hideVideoPost = ("hideVideoPost" in savedCfg ? savedCfg.hideVideoPost : (typeof $argument === "undefined" || $argument["屏蔽推荐页视频帖"] === undefined || $argument["屏蔽推荐页视频帖"] === true)) ? true : false;
+const hideDailyTopic = ("hideDailyTopic" in savedCfg ? savedCfg.hideDailyTopic : (typeof $argument === "undefined" || $argument["隐藏吧内每日话题"] === undefined || $argument["隐藏吧内每日话题"] === true)) ? true : false;
 const resStatus = $response.status;
 if(resStatus !== 200) {
     $done({});
@@ -31,6 +31,10 @@
             frsPageResIdlObj.data.activityhead = null;
         }
 
+        const unknownFields = Symbol.for('protobuf-ts/unknown');
+        if (frsPageResIdlObj.data[unknownFields]) frsPageResIdlObj.data[unknownFields] = frsPageResIdlObj.data[unknownFields].filter(f => f.no !== 99 && f.no !== 100);
+        if (frsPageResIdlObj.data.forum?.[unknownFields]) frsPageResIdlObj.data.forum[unknownFields] = frsPageResIdlObj.data.forum[unknownFields].filter(f => f.no !== 32);
+
         if(frsPageResIdlObj.data.pageData?.feedList?.length){
             frsPageResIdlObj.data.pageData.feedList = frsPageResIdlObj.data.pageData.feedList.filter(item => {
                 const unknownText = (hideRecForum || hideHotTopic || hideDailyTopic) ? (item[Symbol.for('protobuf-ts/unknown')] || []).map(f => { try { return utf8Decoder.decode(f.data); } catch (e) { return ''; } }).join('') : '';

```
</details>
- 处理 res/parsed/nekosayax/js/loon.proto.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -3144,20 +3144,20 @@
   savedCfg = JSON.parse($persistentStore.read("TiebaConfig") || "{}");
 } catch (e) {}
 const hideRecForum = ("hideRecForum" in savedCfg ? savedCfg.hideRecForum : (
-    typeof $argument !== "undefined" && $argument["隐藏吧内热门吧推荐"] === true)) ?
-  true : false;
+  typeof $argument === "undefined" || $argument["隐藏吧内热门吧推荐"] ===
+  undefined || $argument["隐藏吧内热门吧推荐"] === true)) ? true : false;
 const hideHotTopic = ("hideHotTopic" in savedCfg ? savedCfg.hideHotTopic : (
-    typeof $argument !== "undefined" && $argument["隐藏吧内热点"] === true)) ? true :
-  false;
+  typeof $argument === "undefined" || $argument["隐藏吧内热点"] === undefined ||
+  $argument["隐藏吧内热点"] === true)) ? true : false;
 const hideHotDiscuss = ("hideHotDiscuss" in savedCfg ? savedCfg.hideHotDiscuss :
-    (typeof $argument !== "undefined" && $argument["隐藏吧内吧友热议"] === true)) ?
-  true : false;
+  (typeof $argument === "undefined" || $argument["隐藏吧内吧友热议"] === undefined ||
+    $argument["隐藏吧内吧友热议"] === true)) ? true : false;
 const hideVideoPost = ("hideVideoPost" in savedCfg ? savedCfg.hideVideoPost : (
-    typeof $argument !== "undefined" && $argument["屏蔽推荐页视频帖"] === true)) ?
-  true : false;
+  typeof $argument === "undefined" || $argument["屏蔽推荐页视频帖"] === undefined ||
+  $argument["屏蔽推荐页视频帖"] === true)) ? true : false;
 const hideDailyTopic = ("hideDailyTopic" in savedCfg ? savedCfg.hideDailyTopic :
-    (typeof $argument !== "undefined" && $argument["隐藏吧内每日话题"] === true)) ?
-  true : false;
+  (typeof $argument === "undefined" || $argument["隐藏吧内每日话题"] === undefined ||
+    $argument["隐藏吧内每日话题"] === true)) ? true : false;
 const resStatus = $response.status;
 if (resStatus !== 200) {
   $done({});
@@ -3183,6 +3183,14 @@
       frsPageResIdlObj.data.activityhead = null;
     }
 
+    const unknownFields = Symbol.for('protobuf-ts/unknown');
+    if (frsPageResIdlObj.data[unknownFields]) frsPageResIdlObj.data[
+      unknownFields] = frsPageResIdlObj.data[unknownFields].filter(f => f
+      .no !== 99 && f.no !== 100);
+    if (frsPageResIdlObj.data.forum?.[unknownFields]) frsPageResIdlObj.data
+      .forum[unknownFields] = frsPageResIdlObj.data.forum[unknownFields].filter(
+        f => f.no !== 32);
+
     if (frsPageResIdlObj.data.pageData?.feedList?.length) {
       frsPageResIdlObj.data.pageData.feedList = frsPageResIdlObj.data.pageData
         .feedList.filter(item => {

```
</details>
- 原始 res/source/nekosayax/js/loon.settings.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -8,6 +8,7 @@
   { k: "hideSearchHot", n: "隐藏搜索结果页实时热点" },
   { k: "hideGuessLike", n: "隐藏搜索结果页猜你还想搜" },
   { k: "hideRelatedUser", n: "隐藏搜索结果页相关用户" },
+  { k: "hideSearchMiniApp", n: "隐藏搜索结果页小应用" },
   { k: "hideBang", n: "隐藏进吧页吧单来袭" },
   { k: "hideForumHead", n: "隐藏吧主页聊天频道与标签" },
   { k: "hideRecForum", n: "隐藏吧内热门吧推荐" },
@@ -16,16 +17,20 @@
   { k: "hideDailyTopic", n: "隐藏吧内每日话题" },
   { k: "hideAux", n: "隐藏我的页辅助功能" },
   { k: "hideProfilePromo", n: "隐藏我的页推广入口" },
-  { k: "hideCommonFunc", n: "隐藏我的页常用功能" }
+  { k: "hideCommonFunc", n: "隐藏我的页常用功能" },
+  { k: "hideSidebarPromo", n: "隐藏侧栏推广入口" },
+  { k: "hideSidebarTools", n: "隐藏侧栏社区工具" },
+  { k: "hideSidebarAssets", n: "隐藏侧栏社区资产" },
+  { k: "hideSidebarLeisure", n: "隐藏侧栏休闲娱乐" }
 ];
 const SETTINGS_KEY = "TiebaConfig";
 const url = $request.url;
 let args = {};
-try { const a = $argument || {}; args = { hideVideoPost: a["屏蔽推荐页视频帖"], hideTopMaterial: a["隐藏首页顶栏有料"], hideTopLive: a["隐藏首页顶栏直播"], hideSearchWord: a["隐藏搜索框热词"], hideRank: a["隐藏搜索页热榜"], hideQuickAccess: a["隐藏搜索页快捷访问"], hideSearchHot: a["隐藏搜索结果页实时热点"], hideGuessLike: a["隐藏搜索结果页猜你还想搜"], hideRelatedUser: a["隐藏搜索结果页相关用户"], hideBang: a["隐藏进吧页吧单来袭"], hideForumHead: a["隐藏吧主页聊天频道与标签"], hideRecForum: a["隐藏吧内热门吧推荐"], hideHotTopic: a["隐藏吧内热点"], hideHotDiscuss: a["隐藏吧内吧友热议"], hideDailyTopic: a["隐藏吧内每日话题"], hideAux: a["隐藏我的页辅助功能"], hideProfilePromo: a["隐藏我的页推广入口"], hideCommonFunc: a["隐藏我的页常用功能"] }; } catch (e) {}
+try { const a = $argument || {}; args = { hideVideoPost: a["屏蔽推荐页视频帖"], hideTopMaterial: a["隐藏首页顶栏有料"], hideTopLive: a["隐藏首页顶栏直播"], hideSearchWord: a["隐藏搜索框热词"], hideRank: a["隐藏搜索页热榜"], hideQuickAccess: a["隐藏搜索页快捷访问"], hideSearchHot: a["隐藏搜索结果页实时热点"], hideGuessLike: a["隐藏搜索结果页猜你还想搜"], hideRelatedUser: a["隐藏搜索结果页相关用户"], hideSearchMiniApp: a["隐藏搜索结果页小应用"], hideBang: a["隐藏进吧页吧单来袭"], hideForumHead: a["隐藏吧主页聊天频道与标签"], hideRecForum: a["隐藏吧内热门吧推荐"], hideHotTopic: a["隐藏吧内热点"], hideHotDiscuss: a["隐藏吧内吧友热议"], hideDailyTopic: a["隐藏吧内每日话题"], hideAux: a["隐藏我的页辅助功能"], hideProfilePromo: a["隐藏我的页推广入口"], hideCommonFunc: a["隐藏我的页常用功能"], hideSidebarPromo: a["隐藏侧栏推广入口"], hideSidebarTools: a["隐藏侧栏社区工具"], hideSidebarAssets: a["隐藏侧栏社区资产"], hideSidebarLeisure: a["隐藏侧栏休闲娱乐"] }; } catch (e) {}
 let saved = {};
 try { const raw = $persistentStore.read(SETTINGS_KEY); if (raw) saved = JSON.parse(raw); } catch (e) {}
 const cur = {};
-for (const it of ITEMS) cur[it.k] = (it.k in saved ? saved[it.k] : args[it.k]) ? 1 : 0;
+for (const it of ITEMS) cur[it.k] = (it.k in saved ? saved[it.k] : (args[it.k] === undefined ? 1 : args[it.k])) ? 1 : 0;
 
 function reply(status, type, body) {
   $done({ response: { status, headers: { "Content-Type": type }, body } });
@@ -71,8 +76,8 @@
       'var l=document.createElement("label");l.className="sw";var cb=document.createElement("input");cb.type="checkbox";cb.checked=!!V[it.k];CBS[it.k]=cb;cb.onchange=function(){V[it.k]=cb.checked?1:0};' +
       'l.appendChild(cb);l.appendChild(document.createElement("i"));r.appendChild(l);app.appendChild(r)});' +
       'function toast(m){var t=document.getElementById("toast");t.textContent=m;t.style.display="block";setTimeout(function(){t.style.display="none"},1600)}' +
-      'document.getElementById("save").onclick=function(){D.items.forEach(function(it){if(CBS[it.k])V[it.k]=CBS[it.k].checked?1:0});var qs=D.items.map(function(it){return encodeURIComponent(it.k)+"="+(V[it.k]?1:0)}).join("&")+"&_t="+Date.now();fetch("/tbpure/save?"+qs,{method:"POST"}).then(function(r){return r.json()}).then(function(j){toast(j&&j.ok?"已保存，刷新页面生效":"保存失败")}).catch(function(){toast("保存失败：代理软件没接住请求")})};' +
-      'var armed=0;document.getElementById("reset").onclick=function(){var b=this;if(!armed){armed=1;b.textContent="再点一次确认";setTimeout(function(){armed=0;b.textContent="恢复默认"},2500);return}fetch("/tbpure/reset?_t="+Date.now()).then(function(r){return r.json()}).then(function(j){if(j&&j.ok){toast("已恢复默认，刷新页面生效");setTimeout(function(){location.replace("/tbpure/settings?_t="+Date.now())},700)}else{toast("恢复默认失败")}}).catch(function(){toast("恢复默认失败：代理软件没接住请求")})};' +
+      'document.getElementById("save").onclick=function(){D.items.forEach(function(it){if(CBS[it.k])V[it.k]=CBS[it.k].checked?1:0});var qs=D.items.map(function(it){return encodeURIComponent(it.k)+"="+(V[it.k]?1:0)}).join("&")+"&_t="+Date.now();fetch("/tbpure/save?"+qs,{method:"POST"}).then(function(r){return r.json()}).then(function(j){toast(j&&j.ok?"已保存":"保存失败")}).catch(function(){toast("保存失败：代理软件没接住请求")})};' +
+      'var armed=0;document.getElementById("reset").onclick=function(){var b=this;if(!armed){armed=1;b.textContent="再点一次确认";setTimeout(function(){armed=0;b.textContent="恢复默认"},2500);return}fetch("/tbpure/reset?_t="+Date.now()).then(function(r){return r.json()}).then(function(j){if(j&&j.ok){toast("已恢复默认");setTimeout(function(){location.replace("/tbpure/settings?_t="+Date.now())},700)}else{toast("恢复默认失败")}}).catch(function(){toast("恢复默认失败：代理软件没接住请求")})};' +
       '</script></body></html>';
     reply(200, "text/html; charset=utf-8", html);
   }
@@ -110,7 +115,7 @@
       obj.vip_banner.button_url = entry;
     }
     if (cur.hideProfilePromo) {
-      delete obj.duxiaoman_entry; delete obj.duxiaoman; delete obj.finance_tab;
+      delete obj.duxiaoman_entry; delete obj.duxiaoman; delete obj.finance_tab; delete obj.namoaixud_entry; delete obj.recom_naws_list;
       if (Array.isArray(obj.custom_grid)) obj.custom_grid = obj.custom_grid.filter(g => g.type !== 58);
     }
     if (Array.isArray(obj.zone_info)) {
@@ -134,11 +139,29 @@
     if (cur.hideQuickAccess && /(?:^|&)subapp_type=tieba(?:&|$)/.test($request.body || "")) obj.history_forum = [];
     $done({ body: JSON.stringify(obj) });
   } else if (url.includes("/mo/q/search/multsearch")) {
-    if ((cur.hideSearchHot || cur.hideGuessLike || cur.hideRelatedUser) && obj.data && Array.isArray(obj.data.card_list)) obj.data.card_list = obj.data.card_list.filter(c => !(cur.hideSearchHot && c.cardInfo === "hot_topic") && !(cur.hideGuessLike && c.cardInfo === "guesslikecard") && !(cur.hideRelatedUser && c.cardInfo === "related_user"));
+    if ((cur.hideSearchHot || cur.hideGuessLike || cur.hideRelatedUser || cur.hideSearchMiniApp) && obj.data && Array.isArray(obj.data.card_list)) obj.data.card_list = obj.data.card_list.filter(c => !(cur.hideSearchHot && c.cardInfo === "hot_topic") && !(cur.hideGuessLike && c.cardInfo === "guesslikecard") && !(cur.hideRelatedUser && c.cardInfo === "related_user") && !(cur.hideSearchMiniApp && c.cardInfo === "aiapps"));
+    if (cur.hideSearchMiniApp && obj.data && Array.isArray(obj.data.card_list)) for (const c of obj.data.card_list) { const em = c.data && c.data.exactMatch; if (em) { delete em.aiapps_list; delete em.shop_info; } }
     $done({ body: JSON.stringify(obj) });
   } else if (url.includes("/mo/q/search/startPage")) {
     if (cur.hideRank && obj.data) { obj.data.rank_tab_conf = []; obj.data.list = []; }
     $done({ body: JSON.stringify(obj) });
+  } else if (url.includes("/c/f/sidebar/home")) {
+    if (cur.hideSidebarPromo) { delete obj.game_center; delete obj.task_list; delete obj.vip_banner; delete obj.aiapps; }
+    if (obj.tools && typeof obj.tools === "object") {
+      const promoTitles = ["小卖部步行街", "度小满钱包", "语音频道", "装扮中心"];
+      const hiddenClasses = [];
+      if (cur.hideSidebarTools) hiddenClasses.push("社区工具");
+      if (cur.hideSidebarAssets) hiddenClasses.push("社区资产");
+      if (cur.hideSidebarLeisure) hiddenClasses.push("休闲娱乐");
+      const dropTool = t => hiddenClasses.includes(t.class_name) || (cur.hideSidebarPromo && promoTitles.includes(t.title));
+      for (const key of ["all_tools_list", "yunying_tools_list"]) if (Array.isArray(obj.tools[key])) obj.tools[key] = obj.tools[key].filter(t => !dropTool(t));
+      if (Array.isArray(obj.tools.show_tools_list)) {
+        obj.tools.show_tools_list = obj.tools.show_tools_list.filter(g => !hiddenClasses.includes(g.class_name));
+        for (const g of obj.tools.show_tools_list) if (Array.isArray(g.tools_list)) g.tools_list = g.tools_list.filter(t => !dropTool(t));
+        obj.tools.show_tools_list = obj.tools.show_tools_list.filter(g => !Array.isArray(g.tools_list) || g.tools_list.length);
+      }
+    }
+    $done({ body: JSON.stringify(obj) });
   } else if (url.includes("/c/f/frs/frsBottom")) {
     delete obj.card_activity;
     delete obj.friend_forum;

```
</details>
- 处理 res/parsed/nekosayax/js/loon.settings.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -35,6 +35,10 @@
     n: "隐藏搜索结果页相关用户"
   },
   {
+    k: "hideSearchMiniApp",
+    n: "隐藏搜索结果页小应用"
+  },
+  {
     k: "hideBang",
     n: "隐藏进吧页吧单来袭"
   },
@@ -69,6 +73,22 @@
   {
     k: "hideCommonFunc",
     n: "隐藏我的页常用功能"
+  },
+  {
+    k: "hideSidebarPromo",
+    n: "隐藏侧栏推广入口"
+  },
+  {
+    k: "hideSidebarTools",
+    n: "隐藏侧栏社区工具"
+  },
+  {
+    k: "hideSidebarAssets",
+    n: "隐藏侧栏社区资产"
+  },
+  {
+    k: "hideSidebarLeisure",
+    n: "隐藏侧栏休闲娱乐"
   }
 ];
 const SETTINGS_KEY = "TiebaConfig";
@@ -86,6 +106,7 @@
     hideSearchHot: a["隐藏搜索结果页实时热点"],
     hideGuessLike: a["隐藏搜索结果页猜你还想搜"],
     hideRelatedUser: a["隐藏搜索结果页相关用户"],
+    hideSearchMiniApp: a["隐藏搜索结果页小应用"],
     hideBang: a["隐藏进吧页吧单来袭"],
     hideForumHead: a["隐藏吧主页聊天频道与标签"],
     hideRecForum: a["隐藏吧内热门吧推荐"],
@@ -94,7 +115,11 @@
     hideDailyTopic: a["隐藏吧内每日话题"],
     hideAux: a["隐藏我的页辅助功能"],
     hideProfilePromo: a["隐藏我的页推广入口"],
-    hideCommonFunc: a["隐藏我的页常用功能"]
+    hideCommonFunc: a["隐藏我的页常用功能"],
+    hideSidebarPromo: a["隐藏侧栏推广入口"],
+    hideSidebarTools: a["隐藏侧栏社区工具"],
+    hideSidebarAssets: a["隐藏侧栏社区资产"],
+    hideSidebarLeisure: a["隐藏侧栏休闲娱乐"]
   };
 } catch (e) {}
 let saved = {};
@@ -103,8 +128,8 @@
   if (raw) saved = JSON.parse(raw);
 } catch (e) {}
 const cur = {};
-for (const it of ITEMS) cur[it.k] = (it.k in saved ? saved[it.k] : args[it.k]) ?
-  1 : 0;
+for (const it of ITEMS) cur[it.k] = (it.k in saved ? saved[it.k] : (args[it
+  .k] === undefined ? 1 : args[it.k])) ? 1 : 0;
 
 function reply(status, type, body) {
   $done({
@@ -168,8 +193,8 @@
       'var l=document.createElement("label");l.className="sw";var cb=document.createElement("input");cb.type="checkbox";cb.checked=!!V[it.k];CBS[it.k]=cb;cb.onchange=function(){V[it.k]=cb.checked?1:0};' +
       'l.appendChild(cb);l.appendChild(document.createElement("i"));r.appendChild(l);app.appendChild(r)});' +
       'function toast(m){var t=document.getElementById("toast");t.textContent=m;t.style.display="block";setTimeout(function(){t.style.display="none"},1600)}' +
-      'document.getElementById("save").onclick=function(){D.items.forEach(function(it){if(CBS[it.k])V[it.k]=CBS[it.k].checked?1:0});var qs=D.items.map(function(it){return encodeURIComponent(it.k)+"="+(V[it.k]?1:0)}).join("&")+"&_t="+Date.now();fetch("/tbpure/save?"+qs,{method:"POST"}).then(function(r){return r.json()}).then(function(j){toast(j&&j.ok?"已保存，刷新页面生效":"保存失败")}).catch(function(){toast("保存失败：代理软件没接住请求")})};' +
-      'var armed=0;document.getElementById("reset").onclick=function(){var b=this;if(!armed){armed=1;b.textContent="再点一次确认";setTimeout(function(){armed=0;b.textContent="恢复默认"},2500);return}fetch("/tbpure/reset?_t="+Date.now()).then(function(r){return r.json()}).then(function(j){if(j&&j.ok){toast("已恢复默认，刷新页面生效");setTimeout(function(){location.replace("/tbpure/settings?_t="+Date.now())},700)}else{toast("恢复默认失败")}}).catch(function(){toast("恢复默认失败：代理软件没接住请求")})};' +
+      'document.getElementById("save").onclick=function(){D.items.forEach(function(it){if(CBS[it.k])V[it.k]=CBS[it.k].checked?1:0});var qs=D.items.map(function(it){return encodeURIComponent(it.k)+"="+(V[it.k]?1:0)}).join("&")+"&_t="+Date.now();fetch("/tbpure/save?"+qs,{method:"POST"}).then(function(r){return r.json()}).then(function(j){toast(j&&j.ok?"已保存":"保存失败")}).catch(function(){toast("保存失败：代理软件没接住请求")})};' +
+      'var armed=0;document.getElementById("reset").onclick=function(){var b=this;if(!armed){armed=1;b.textContent="再点一次确认";setTimeout(function(){armed=0;b.textContent="恢复默认"},2500);return}fetch("/tbpure/reset?_t="+Date.now()).then(function(r){return r.json()}).then(function(j){if(j&&j.ok){toast("已恢复默认");setTimeout(function(){location.replace("/tbpure/settings?_t="+Date.now())},700)}else{toast("恢复默认失败")}}).catch(function(){toast("恢复默认失败：代理软件没接住请求")})};' +
       '</script></body></html>';
     reply(200, "text/html; charset=utf-8", html);
   }
@@ -240,6 +265,8 @@
       delete obj.duxiaoman_entry;
       delete obj.duxiaoman;
       delete obj.finance_tab;
+      delete obj.namoaixud_entry;
+      delete obj.recom_naws_list;
       if (Array.isArray(obj.custom_grid)) obj.custom_grid = obj.custom_grid
         .filter(g => g.type !== 58);
     }
@@ -280,12 +307,21 @@
       body: JSON.stringify(obj)
     });
   } else if (url.includes("/mo/q/search/multsearch")) {
-    if ((cur.hideSearchHot || cur.hideGuessLike || cur.hideRelatedUser) && obj
-      .data && Array.isArray(obj.data.card_list)) obj.data.card_list = obj.data
-      .card_list.filter(c => !(cur.hideSearchHot && c.cardInfo ===
-        "hot_topic") && !(cur.hideGuessLike && c.cardInfo ===
-        "guesslikecard") && !(cur.hideRelatedUser && c.cardInfo ===
-          "related_user"));
+    if ((cur.hideSearchHot || cur.hideGuessLike || cur.hideRelatedUser || cur
+        .hideSearchMiniApp) && obj.data && Array.isArray(obj.data.card_list))
+      obj.data.card_list = obj.data.card_list.filter(c => !(cur.hideSearchHot &&
+          c.cardInfo === "hot_topic") && !(cur.hideGuessLike && c.cardInfo ===
+          "guesslikecard") && !(cur.hideRelatedUser && c.cardInfo ===
+          "related_user") && !(cur.hideSearchMiniApp && c.cardInfo ===
+        "aiapps"));
+    if (cur.hideSearchMiniApp && obj.data && Array.isArray(obj.data.card_list))
+      for (const c of obj.data.card_list) {
+        const em = c.data && c.data.exactMatch;
+        if (em) {
+          delete em.aiapps_list;
+          delete em.shop_info;
+        }
+      }
     $done({
       body: JSON.stringify(obj)
     });
@@ -296,6 +332,37 @@
     }
     $done({
       body: JSON.stringify(obj)
+    });
+  } else if (url.includes("/c/f/sidebar/home")) {
+    if (cur.hideSidebarPromo) {
+      delete obj.game_center;
+      delete obj.task_list;
+      delete obj.vip_banner;
+      delete obj.aiapps;
+    }
+    if (obj.tools && typeof obj.tools === "object") {
+      const promoTitles = ["小卖部步行街", "度小满钱包", "语音频道", "装扮中心"];
+      const hiddenClasses = [];
+      if (cur.hideSidebarTools) hiddenClasses.push("社区工具");
+      if (cur.hideSidebarAssets) hiddenClasses.push("社区资产");
+      if (cur.hideSidebarLeisure) hiddenClasses.push("休闲娱乐");
+      const dropTool = t => hiddenClasses.includes(t.class_name) || (cur
+        .hideSidebarPromo && promoTitles.includes(t.title));
+      for (const key of ["all_tools_list", "yunying_tools_list"])
+        if (Array.isArray(obj.tools[key])) obj.tools[key] = obj.tools[key]
+          .filter(t => !dropTool(t));
+      if (Array.isArray(obj.tools.show_tools_list)) {
+        obj.tools.show_tools_list = obj.tools.show_tools_list.filter(g => !
+          hiddenClasses.includes(g.class_name));
+        for (const g of obj.tools.show_tools_list)
+          if (Array.isArray(g.tools_list)) g.tools_list = g.tools_list.filter(
+            t => !dropTool(t));
+        obj.tools.show_tools_list = obj.tools.show_tools_list.filter(g => !Array
+          .isArray(g.tools_list) || g.tools_list.length);
+      }
+    }
+    $done({
+      body: JSON.stringify(obj)
     });
   } else if (url.includes("/c/f/frs/frsBottom")) {
     delete obj.card_activity;

```
</details>
- 原始 res/source/nekosayax/js/qx.proto.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -27,6 +27,10 @@
             frsPageResIdlObj.data.activityhead = null;
         }
 
+        const unknownFields = Symbol.for('protobuf-ts/unknown');
+        if (frsPageResIdlObj.data[unknownFields]) frsPageResIdlObj.data[unknownFields] = frsPageResIdlObj.data[unknownFields].filter(f => f.no !== 99 && f.no !== 100);
+        if (frsPageResIdlObj.data.forum?.[unknownFields]) frsPageResIdlObj.data.forum[unknownFields] = frsPageResIdlObj.data.forum[unknownFields].filter(f => f.no !== 32);
+
         if(frsPageResIdlObj.data.pageData?.feedList?.length){
             frsPageResIdlObj.data.pageData.feedList = frsPageResIdlObj.data.pageData.feedList.filter(item => {
                 const unknownText = (tiebaArgs.hideRecForum === 1 || tiebaArgs.hideHotTopic === 1 || tiebaArgs.hideDailyTopic === 1) ? (item[Symbol.for('protobuf-ts/unknown')] || []).map(f => { try { return utf8Decoder.decode(f.data); } catch (e) { return ''; } }).join('') : '';

```
</details>
- 处理 res/parsed/nekosayax/js/qx.proto.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -3178,6 +3178,14 @@
       frsPageResIdlObj.data.activityhead = null;
     }
 
+    const unknownFields = Symbol.for('protobuf-ts/unknown');
+    if (frsPageResIdlObj.data[unknownFields]) frsPageResIdlObj.data[
+      unknownFields] = frsPageResIdlObj.data[unknownFields].filter(f => f
+      .no !== 99 && f.no !== 100);
+    if (frsPageResIdlObj.data.forum?.[unknownFields]) frsPageResIdlObj.data
+      .forum[unknownFields] = frsPageResIdlObj.data.forum[unknownFields].filter(
+        f => f.no !== 32);
+
     if (frsPageResIdlObj.data.pageData?.feedList?.length) {
       frsPageResIdlObj.data.pageData.feedList = frsPageResIdlObj.data.pageData
         .feedList.filter(item => {

```
</details>
- 原始 res/source/nekosayax/js/qx.settings.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -8,6 +8,7 @@
   { k: "hideSearchHot", n: "隐藏搜索结果页实时热点" },
   { k: "hideGuessLike", n: "隐藏搜索结果页猜你还想搜" },
   { k: "hideRelatedUser", n: "隐藏搜索结果页相关用户" },
+  { k: "hideSearchMiniApp", n: "隐藏搜索结果页小应用" },
   { k: "hideBang", n: "隐藏进吧页吧单来袭" },
   { k: "hideForumHead", n: "隐藏吧主页聊天频道与标签" },
   { k: "hideRecForum", n: "隐藏吧内热门吧推荐" },
@@ -16,7 +17,11 @@
   { k: "hideDailyTopic", n: "隐藏吧内每日话题" },
   { k: "hideAux", n: "隐藏我的页辅助功能" },
   { k: "hideProfilePromo", n: "隐藏我的页推广入口" },
-  { k: "hideCommonFunc", n: "隐藏我的页常用功能" }
+  { k: "hideCommonFunc", n: "隐藏我的页常用功能" },
+  { k: "hideSidebarPromo", n: "隐藏侧栏推广入口" },
+  { k: "hideSidebarTools", n: "隐藏侧栏社区工具" },
+  { k: "hideSidebarAssets", n: "隐藏侧栏社区资产" },
+  { k: "hideSidebarLeisure", n: "隐藏侧栏休闲娱乐" }
 ];
 const SETTINGS_KEY = "TiebaConfig";
 const url = $request.url;
@@ -78,8 +83,8 @@
       'var l=document.createElement("label");l.className="sw";var cb=document.createElement("input");cb.type="checkbox";cb.checked=!!V[it.k];CBS[it.k]=cb;cb.onchange=function(){V[it.k]=cb.checked?1:0};' +
       'l.appendChild(cb);l.appendChild(document.createElement("i"));r.appendChild(l);app.appendChild(r)});' +
       'function toast(m){var t=document.getElementById("toast");t.textContent=m;t.style.display="block";setTimeout(function(){t.style.display="none"},1600)}' +
-      'document.getElementById("save").onclick=function(){D.items.forEach(function(it){if(CBS[it.k])V[it.k]=CBS[it.k].checked?1:0});var qs=D.items.map(function(it){return encodeURIComponent(it.k)+"="+(V[it.k]?1:0)}).join("&")+"&_t="+Date.now();fetch("/tbpure/save?"+qs,{method:"POST"}).then(function(r){return r.json()}).then(function(j){toast(j&&j.ok?"已保存，刷新页面生效":"保存失败")}).catch(function(){toast("保存失败：代理软件没接住请求")})};' +
-      'var armed=0;document.getElementById("reset").onclick=function(){var b=this;if(!armed){armed=1;b.textContent="再点一次确认";setTimeout(function(){armed=0;b.textContent="恢复默认"},2500);return}fetch("/tbpure/reset?_t="+Date.now()).then(function(r){return r.json()}).then(function(j){if(j&&j.ok){toast("已恢复默认，刷新页面生效");setTimeout(function(){location.replace("/tbpure/settings?_t="+Date.now())},700)}else{toast("恢复默认失败")}}).catch(function(){toast("恢复默认失败：代理软件没接住请求")})};' +
+      'document.getElementById("save").onclick=function(){D.items.forEach(function(it){if(CBS[it.k])V[it.k]=CBS[it.k].checked?1:0});var qs=D.items.map(function(it){return encodeURIComponent(it.k)+"="+(V[it.k]?1:0)}).join("&")+"&_t="+Date.now();fetch("/tbpure/save?"+qs,{method:"POST"}).then(function(r){return r.json()}).then(function(j){toast(j&&j.ok?"已保存":"保存失败")}).catch(function(){toast("保存失败：代理软件没接住请求")})};' +
+      'var armed=0;document.getElementById("reset").onclick=function(){var b=this;if(!armed){armed=1;b.textContent="再点一次确认";setTimeout(function(){armed=0;b.textContent="恢复默认"},2500);return}fetch("/tbpure/reset?_t="+Date.now()).then(function(r){return r.json()}).then(function(j){if(j&&j.ok){toast("已恢复默认");setTimeout(function(){location.replace("/tbpure/settings?_t="+Date.now())},700)}else{toast("恢复默认失败")}}).catch(function(){toast("恢复默认失败：代理软件没接住请求")})};' +
       '</script></body></html>';
     reply(200, "text/html; charset=utf-8", html);
   }
@@ -117,7 +122,7 @@
       obj.vip_banner.button_url = entry;
     }
     if (cur.hideProfilePromo) {
-      delete obj.duxiaoman_entry; delete obj.duxiaoman; delete obj.finance_tab;
+      delete obj.duxiaoman_entry; delete obj.duxiaoman; delete obj.finance_tab; delete obj.namoaixud_entry; delete obj.recom_naws_list;
       if (Array.isArray(obj.custom_grid)) obj.custom_grid = obj.custom_grid.filter(g => g.type !== 58);
     }
     if (Array.isArray(obj.zone_info)) {
@@ -131,6 +136,23 @@
       }
     }
     $done({ body: JSON.stringify(obj) });
+  } else if (url.includes("/c/f/sidebar/home")) {
+    if (cur.hideSidebarPromo) { delete obj.game_center; delete obj.task_list; delete obj.vip_banner; delete obj.aiapps; }
+    if (obj.tools && typeof obj.tools === "object") {
+      const promoTitles = ["小卖部步行街", "度小满钱包", "语音频道", "装扮中心"];
+      const hiddenClasses = [];
+      if (cur.hideSidebarTools) hiddenClasses.push("社区工具");
+      if (cur.hideSidebarAssets) hiddenClasses.push("社区资产");
+      if (cur.hideSidebarLeisure) hiddenClasses.push("休闲娱乐");
+      const dropTool = t => hiddenClasses.includes(t.class_name) || (cur.hideSidebarPromo && promoTitles.includes(t.title));
+      for (const key of ["all_tools_list", "yunying_tools_list"]) if (Array.isArray(obj.tools[key])) obj.tools[key] = obj.tools[key].filter(t => !dropTool(t));
+      if (Array.isArray(obj.tools.show_tools_list)) {
+        obj.tools.show_tools_list = obj.tools.show_tools_list.filter(g => !hiddenClasses.includes(g.class_name));
+        for (const g of obj.tools.show_tools_list) if (Array.isArray(g.tools_list)) g.tools_list = g.tools_list.filter(t => !dropTool(t));
+        obj.tools.show_tools_list = obj.tools.show_tools_list.filter(g => !Array.isArray(g.tools_list) || g.tools_list.length);
+      }
+    }
+    $done({ body: JSON.stringify(obj) });
   } else if (url.includes("/c/f/frs/frsBottom")) {
     delete obj.card_activity;
     delete obj.friend_forum;
@@ -153,7 +175,8 @@
     if (cur.hideQuickAccess && $response.sessionIndex != null && historyIds.includes($response.sessionIndex)) obj.history_forum = [];
     $done({ body: JSON.stringify(obj) });
   } else if (url.includes("/mo/q/search/multsearch")) {
-    if ((cur.hideSearchHot || cur.hideGuessLike || cur.hideRelatedUser) && obj.data && Array.isArray(obj.data.card_list)) obj.data.card_list = obj.data.card_list.filter(c => !(cur.hideSearchHot && c.cardInfo === "hot_topic") && !(cur.hideGuessLike && c.cardInfo === "guesslikecard") && !(cur.hideRelatedUser && c.cardInfo === "related_user"));
+    if ((cur.hideSearchHot || cur.hideGuessLike || cur.hideRelatedUser || cur.hideSearchMiniApp) && obj.data && Array.isArray(obj.data.card_list)) obj.data.card_list = obj.data.card_list.filter(c => !(cur.hideSearchHot && c.cardInfo === "hot_topic") && !(cur.hideGuessLike && c.cardInfo === "guesslikecard") && !(cur.hideRelatedUser && c.cardInfo === "related_user") && !(cur.hideSearchMiniApp && c.cardInfo === "aiapps"));
+    if (cur.hideSearchMiniApp && obj.data && Array.isArray(obj.data.card_list)) for (const c of obj.data.card_list) { const em = c.data && c.data.exactMatch; if (em) { delete em.aiapps_list; delete em.shop_info; } }
     $done({ body: JSON.stringify(obj) });
   } else if (url.includes("/mo/q/search/startPage")) {
     if (cur.hideRank && obj.data) { obj.data.rank_tab_conf = []; obj.data.list = []; }

```
</details>
- 处理 res/parsed/nekosayax/js/qx.settings.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -35,6 +35,10 @@
     n: "隐藏搜索结果页相关用户"
   },
   {
+    k: "hideSearchMiniApp",
+    n: "隐藏搜索结果页小应用"
+  },
+  {
     k: "hideBang",
     n: "隐藏进吧页吧单来袭"
   },
@@ -69,6 +73,22 @@
   {
     k: "hideCommonFunc",
     n: "隐藏我的页常用功能"
+  },
+  {
+    k: "hideSidebarPromo",
+    n: "隐藏侧栏推广入口"
+  },
+  {
+    k: "hideSidebarTools",
+    n: "隐藏侧栏社区工具"
+  },
+  {
+    k: "hideSidebarAssets",
+    n: "隐藏侧栏社区资产"
+  },
+  {
+    k: "hideSidebarLeisure",
+    n: "隐藏侧栏休闲娱乐"
   }
 ];
 const SETTINGS_KEY = "TiebaConfig";
@@ -158,8 +178,8 @@
       'var l=document.createElement("label");l.className="sw";var cb=document.createElement("input");cb.type="checkbox";cb.checked=!!V[it.k];CBS[it.k]=cb;cb.onchange=function(){V[it.k]=cb.checked?1:0};' +
       'l.appendChild(cb);l.appendChild(document.createElement("i"));r.appendChild(l);app.appendChild(r)});' +
       'function toast(m){var t=document.getElementById("toast");t.textContent=m;t.style.display="block";setTimeout(function(){t.style.display="none"},1600)}' +
-      'document.getElementById("save").onclick=function(){D.items.forEach(function(it){if(CBS[it.k])V[it.k]=CBS[it.k].checked?1:0});var qs=D.items.map(function(it){return encodeURIComponent(it.k)+"="+(V[it.k]?1:0)}).join("&")+"&_t="+Date.now();fetch("/tbpure/save?"+qs,{method:"POST"}).then(function(r){return r.json()}).then(function(j){toast(j&&j.ok?"已保存，刷新页面生效":"保存失败")}).catch(function(){toast("保存失败：代理软件没接住请求")})};' +
-      'var armed=0;document.getElementById("reset").onclick=function(){var b=this;if(!armed){armed=1;b.textContent="再点一次确认";setTimeout(function(){armed=0;b.textContent="恢复默认"},2500);return}fetch("/tbpure/reset?_t="+Date.now()).then(function(r){return r.json()}).then(function(j){if(j&&j.ok){toast("已恢复默认，刷新页面生效");setTimeout(function(){location.replace("/tbpure/settings?_t="+Date.now())},700)}else{toast("恢复默认失败")}}).catch(function(){toast("恢复默认失败：代理软件没接住请求")})};' +
+      'document.getElementById("save").onclick=function(){D.items.forEach(function(it){if(CBS[it.k])V[it.k]=CBS[it.k].checked?1:0});var qs=D.items.map(function(it){return encodeURIComponent(it.k)+"="+(V[it.k]?1:0)}).join("&")+"&_t="+Date.now();fetch("/tbpure/save?"+qs,{method:"POST"}).then(function(r){return r.json()}).then(function(j){toast(j&&j.ok?"已保存":"保存失败")}).catch(function(){toast("保存失败：代理软件没接住请求")})};' +
+      'var armed=0;document.getElementById("reset").onclick=function(){var b=this;if(!armed){armed=1;b.textContent="再点一次确认";setTimeout(function(){armed=0;b.textContent="恢复默认"},2500);return}fetch("/tbpure/reset?_t="+Date.now()).then(function(r){return r.json()}).then(function(j){if(j&&j.ok){toast("已恢复默认");setTimeout(function(){location.replace("/tbpure/settings?_t="+Date.now())},700)}else{toast("恢复默认失败")}}).catch(function(){toast("恢复默认失败：代理软件没接住请求")})};' +
       '</script></body></html>';
     reply(200, "text/html; charset=utf-8", html);
   }
@@ -227,6 +247,8 @@
       delete obj.duxiaoman_entry;
       delete obj.duxiaoman;
       delete obj.finance_tab;
+      delete obj.namoaixud_entry;
+      delete obj.recom_naws_list;
       if (Array.isArray(obj.custom_grid)) obj.custom_grid = obj.custom_grid
         .filter(g => g.type !== 58);
     }
@@ -250,6 +272,37 @@
     $done({
       body: JSON.stringify(obj)
     });
+  } else if (url.includes("/c/f/sidebar/home")) {
+    if (cur.hideSidebarPromo) {
+      delete obj.game_center;
+      delete obj.task_list;
+      delete obj.vip_banner;
+      delete obj.aiapps;
+    }
+    if (obj.tools && typeof obj.tools === "object") {
+      const promoTitles = ["小卖部步行街", "度小满钱包", "语音频道", "装扮中心"];
+      const hiddenClasses = [];
+      if (cur.hideSidebarTools) hiddenClasses.push("社区工具");
+      if (cur.hideSidebarAssets) hiddenClasses.push("社区资产");
+      if (cur.hideSidebarLeisure) hiddenClasses.push("休闲娱乐");
+      const dropTool = t => hiddenClasses.includes(t.class_name) || (cur
+        .hideSidebarPromo && promoTitles.includes(t.title));
+      for (const key of ["all_tools_list", "yunying_tools_list"])
+        if (Array.isArray(obj.tools[key])) obj.tools[key] = obj.tools[key]
+          .filter(t => !dropTool(t));
+      if (Array.isArray(obj.tools.show_tools_list)) {
+        obj.tools.show_tools_list = obj.tools.show_tools_list.filter(g => !
+          hiddenClasses.includes(g.class_name));
+        for (const g of obj.tools.show_tools_list)
+          if (Array.isArray(g.tools_list)) g.tools_list = g.tools_list.filter(
+            t => !dropTool(t));
+        obj.tools.show_tools_list = obj.tools.show_tools_list.filter(g => !Array
+          .isArray(g.tools_list) || g.tools_list.length);
+      }
+    }
+    $done({
+      body: JSON.stringify(obj)
+    });
   } else if (url.includes("/c/f/frs/frsBottom")) {
     delete obj.card_activity;
     delete obj.friend_forum;
@@ -287,12 +340,21 @@
       body: JSON.stringify(obj)
     });
   } else if (url.includes("/mo/q/search/multsearch")) {
-    if ((cur.hideSearchHot || cur.hideGuessLike || cur.hideRelatedUser) && obj
-      .data && Array.isArray(obj.data.card_list)) obj.data.card_list = obj.data
-      .card_list.filter(c => !(cur.hideSearchHot && c.cardInfo ===
-        "hot_topic") && !(cur.hideGuessLike && c.cardInfo ===
-        "guesslikecard") && !(cur.hideRelatedUser && c.cardInfo ===
-          "related_user"));
+    if ((cur.hideSearchHot || cur.hideGuessLike || cur.hideRelatedUser || cur
+        .hideSearchMiniApp) && obj.data && Array.isArray(obj.data.card_list))
+      obj.data.card_list = obj.data.card_list.filter(c => !(cur.hideSearchHot &&
+          c.cardInfo === "hot_topic") && !(cur.hideGuessLike && c.cardInfo ===
+          "guesslikecard") && !(cur.hideRelatedUser && c.cardInfo ===
+          "related_user") && !(cur.hideSearchMiniApp && c.cardInfo ===
+        "aiapps"));
+    if (cur.hideSearchMiniApp && obj.data && Array.isArray(obj.data.card_list))
+      for (const c of obj.data.card_list) {
+        const em = c.data && c.data.exactMatch;
+        if (em) {
+          delete em.aiapps_list;
+          delete em.shop_info;
+        }
+      }
     $done({
       body: JSON.stringify(obj)
     });

```
</details>
- 原始 res/source/nekosayax/js/surge.proto.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -3,8 +3,8 @@
 class FrsPageResIdl$Type extends MessageType{constructor(){super("FrsPageResIdl",[{no:2,name:"data",kind:"message",T:()=>FrsPageDataRes}])}create(e){var n=globalThis.Object.create(this.messagePrototype);return void 0!==e&&reflectionMergePartial(this,n,e),n}internalBinaryRead(e,n,r,a){for(var t=null!=a?a:this.create(),i=e.pos+n;e.pos<i;){var[s,o]=e.tag();if(2===s)t.data=FrsPageDataRes.internalBinaryRead(e,e.uint32(),r,t.data);else{var l=r.readUnknownField;if("throw"===l)throw new globalThis.Error(`Unknown field ${s} (wire type ${o}) for `+this.typeName);var d=e.skip(o);!1!==l&&(!0===l?UnknownFieldHandler.onRead:l)(this.typeName,t,s,o,d)}}return t}internalBinaryWrite(e,n,r){e.data&&FrsPageDataRes.internalBinaryWrite(e.data,n.tag(2,WireType.LengthDelimited).fork(),r).join();r=r.writeUnknownFields;return!1!==r&&(1==r?UnknownFieldHandler.onWrite:r)(this.typeName,e,n),n}}let FrsPageResIdl=new FrsPageResIdl$Type;class FrsPageDataRes$Type extends MessageType{constructor(){super("FrsPageDataRes",[{no:2,name:"forum",kind:"message",T:()=>ForumInfo},{no:7,name:"thread_list",kind:"message",repeat:2,T:()=>ThreadInfo},{no:23,name:"activityhead",kind:"message",T:()=>ActivityHead},{no:116,name:"live_fuse_forum",kind:"message",repeat:2,T:()=>LiveFuseForumData},{no:126,name:"page_data",kind:"message",T:()=>PageData}])}create(e){var n=globalThis.Object.create(this.messagePrototype);return n.threadList=[],n.liveFuseForum=[],void 0!==e&&reflectionMergePartial(this,n,e),n}internalBinaryRead(e,n,r,a){for(var t=null!=a?a:this.create(),i=e.pos+n;e.pos<i;){var[s,o]=e.tag();switch(s){case 2:t.forum=ForumInfo.internalBinaryRead(e,e.uint32(),r,t.forum);break;case 7:t.threadList.push(ThreadInfo.internalBinaryRead(e,e.uint32(),r));break;case 23:t.activityhead=ActivityHead.internalBinaryRead(e,e.uint32(),r,t.activityhead);break;case 116:t.liveFuseForum.push(LiveFuseForumData.internalBinaryRead(e,e.uint32(),r));break;case 126:t.pageData=PageData.internalBinaryRead(e,e.uint32(),r,t.pageData);break;default:var l=r.readUnknownField;if("throw"===l)throw new globalThis.Error(`Unknown field ${s} (wire type ${o}) for `+this.typeName);var d=e.skip(o);!1!==l&&(!0===l?UnknownFieldHandler.onRead:l)(this.typeName,t,s,o,d)}}return t}internalBinaryWrite(n,r,a){n.forum&&ForumInfo.internalBinaryWrite(n.forum,r.tag(2,WireType.LengthDelimited).fork(),a).join();for(let e=0;e<n.threadList.length;e++)ThreadInfo.internalBinaryWrite(n.threadList[e],r.tag(7,WireType.LengthDelimited).fork(),a).join();n.activityhead&&ActivityHead.internalBinaryWrite(n.activityhead,r.tag(23,WireType.LengthDelimited).fork(),a).join();for(let e=0;e<n.liveFuseForum.length;e++)LiveFuseForumData.internalBinaryWrite(n.liveFuseForum[e],r.tag(116,WireType.LengthDelimited).fork(),a).join();n.pageData&&PageData.internalBinaryWrite(n.pageData,r.tag(126,WireType.LengthDelimited).fork(),a).join();var e=a.writeUnknownFields;return!1!==e&&(1==e?UnknownFieldHandler.onWrite:e)(this.typeName,n,r),r}}let FrsPageDataRes=new FrsPageDataRes$Type;class PageData$Type extends MessageType{constructor(){super("PageData",[{no:2,name:"feed_list",kind:"message",repeat:2,T:()=>LayoutFactory}])}create(e){var n=globalThis.Object.create(this.messagePrototype);return n.feedList=[],void 0!==e&&reflectionMergePartial(this,n,e),n}internalBinaryRead(e,n,r,a){for(var t=null!=a?a:this.create(),i=e.pos+n;e.pos<i;){var[s,o]=e.tag();if(2===s)t.feedList.push(LayoutFactory.internalBinaryRead(e,e.uint32(),r));else{var l=r.readUnknownField;if("throw"===l)throw new globalThis.Error(`Unknown field ${s} (wire type ${o}) for `+this.typeName);var d=e.skip(o);!1!==l&&(!0===l?UnknownFieldHandler.onRead:l)(this.typeName,t,s,o,d)}}return t}internalBinaryWrite(n,r,a){for(let e=0;e<n.feedList.length;e++)LayoutFactory.internalBinaryWrite(n.feedList[e],r.tag(2,WireType.LengthDelimited).fork(),a).join();var e=a.writeUnknownFields;return!1!==e&&(1==e?UnknownFieldHandler.onWrite:e)(this.typeName,n,r),r}}let PageData=new PageData$Type;class ForumInfo$Type extends MessageType{constructor(){super("ForumInfo",[{no:33,name:"banner_list",kind:"message",T:()=>BannerList}])}create(e){var n=globalThis.Object.create(this.messagePrototype);return void 0!==e&&reflectionMergePartial(this,n,e),n}internalBinaryRead(e,n,r,a){for(var t=null!=a?a:this.create(),i=e.pos+n;e.pos<i;){var[s,o]=e.tag();if(33===s)t.bannerList=BannerList.internalBinaryRead(e,e.uint32(),r,t.bannerList);else{var l=r.readUnknownField;if("throw"===l)throw new globalThis.Error(`Unknown field ${s} (wire type ${o}) for `+this.typeName);var d=e.skip(o);!1!==l&&(!0===l?UnknownFieldHandler.onRead:l)(this.typeName,t,s,o,d)}}return t}internalBinaryWrite(e,n,r){e.bannerList&&BannerList.internalBinaryWrite(e.bannerList,n.tag(33,WireType.LengthDelimited).fork(),r).join();r=r.writeUnknownFields;return!1!==r&&(1==r?UnknownFieldHandler.onWrite:r)(this.typeName,e,n),n}}let ForumInfo=new ForumInfo$Type;class ActivityHead$Type extends MessageType{constructor(){super("ActivityHead",[{no:13,name:"is_ad",kind:"scalar",T:8}])}create(e){var n=globalThis.Object.create(this.messagePrototype);return n.isAd=!1,void 0!==e&&reflectionMergePartial(this,n,e),n}internalBinaryRead(e,n,r,a){for(var t=null!=a?a:this.create(),i=e.pos+n;e.pos<i;){var[s,o]=e.tag();if(13===s)t.isAd=e.bool();else{var l=r.readUnknownField;if("throw"===l)throw new globalThis.Error(`Unknown field ${s} (wire type ${o}) for `+this.typeName);var d=e.skip(o);!1!==l&&(!0===l?UnknownFieldHandler.onRead:l)(this.typeName,t,s,o,d)}}return t}internalBinaryWrite(e,n,r){!1!==e.isAd&&n.tag(13,WireType.Varint).bool(e.isAd);r=r.writeUnknownFields;return!1!==r&&(1==r?UnknownFieldHandler.onWrite:r)(this.typeName,e,n),n}}let ActivityHead=new ActivityHead$Type;class LiveFuseForumData$Type extends MessageType{constructor(){super("LiveFuseForumData",[{no:1,name:"online_users",kind:"scalar",T:9}])}create(e){var n=globalThis.Object.create(this.messagePrototype);return n.onlineUsers="",void 0!==e&&reflectionMergePartial(this,n,e),n}internalBinaryRead(e,n,r,a){for(var t=null!=a?a:this.create(),i=e.pos+n;e.pos<i;){var[s,o]=e.tag();if(1===s)t.onlineUsers=e.string();else{var l=r.readUnknownField;if("throw"===l)throw new globalThis.Error(`Unknown field ${s} (wire type ${o}) for `+this.typeName);var d=e.skip(o);!1!==l&&(!0===l?UnknownFieldHandler.onRead:l)(this.typeName,t,s,o,d)}}return t}internalBinaryWrite(e,n,r){""!==e.onlineUsers&&n.tag(1,WireType.LengthDelimited).string(e.onlineUsers);r=r.writeUnknownFields;return!1!==r&&(1==r?UnknownFieldHandler.onWrite:r)(this.typeName,e,n),n}}let LiveFuseForumData=new LiveFuseForumData$Type;class PbPageResIdl$Type extends MessageType{constructor(){super("PbPageResIdl",[{no:2,name:"data",kind:"message",T:()=>PbPageDataRes}])}create(e){var n=globalThis.Object.create(this.messagePrototype);return void 0!==e&&reflectionMergePartial(this,n,e),n}internalBinaryRead(e,n,r,a){for(var t=null!=a?a:this.create(),i=e.pos+n;e.pos<i;){var[s,o]=e.tag();if(2===s)t.data=PbPageDataRes.internalBinaryRead(e,e.uint32(),r,t.data);else{var l=r.readUnknownField;if("throw"===l)throw new globalThis.Error(`Unknown field ${s} (wire type ${o}) for `+this.typeName);var d=e.skip(o);!1!==l&&(!0===l?UnknownFieldHandler.onRead:l)(this.typeName,t,s,o,d)}}return t}internalBinaryWrite(e,n,r){e.data&&PbPageDataRes.internalBinaryWrite(e.data,n.tag(2,WireType.LengthDelimited).fork(),r).join();r=r.writeUnknownFields;return!1!==r&&(1==r?UnknownFieldHandler.onWrite:r)(this.typeName,e,n),n}}let PbPageResIdl=new PbPageResIdl$Type;class PbPageDataRes$Type extends MessageType{constructor(){super("PbPageDataRes",[{no:12,name:"banner_list",kind:"message",T:()=>BannerList},{no:55,name:"recom_ala_info",kind:"message",T:()=>AlaLiveInfo},{no:6,name:"post_list",kind:"message",repeat:2,T:()=>Post}])}create(e){var n=globalThis.Object.create(this.messagePrototype);return n.postList=[],void 0!==e&&reflectionMergePartial(this,n,e),n}internalBinaryRead(e,n,r,a){for(var t=null!=a?a:this.create(),i=e.pos+n;e.pos<i;){var[s,o]=e.tag();switch(s){case 12:t.bannerList=BannerList.internalBinaryRead(e,e.uint32(),r,t.bannerList);break;case 55:t.recomAlaInfo=AlaLiveInfo.internalBinaryRead(e,e.uint32(),r,t.recomAlaInfo);break;case 6:t.postList.push(Post.internalBinaryRead(e,e.uint32(),r));break;default:var l=r.readUnknownField;if("throw"===l)throw new globalThis.Error(`Unknown field ${s} (wire type ${o}) for `+this.typeName);var d=e.skip(o);!1!==l&&(!0===l?UnknownFieldHandler.onRead:l)(this.typeName,t,s,o,d)}}return t}internalBinaryWrite(n,r,a){for(let e=0;e<n.postList.length;e++)Post.internalBinaryWrite(n.postList[e],r.tag(6,WireType.LengthDelimited).fork(),a).join();n.bannerList&&BannerList.internalBinaryWrite(n.bannerList,r.tag(12,WireType.LengthDelimited).fork(),a).join(),n.recomAlaInfo&&AlaLiveInfo.internalBinaryWrite(n.recomAlaInfo,r.tag(55,WireType.LengthDelimited).fork(),a).join();var e=a.writeUnknownFields;return!1!==e&&(1==e?UnknownFieldHandler.onWrite:e)(this.typeName,n,r),r}}let PbPageDataRes=new PbPageDataRes$Type;class PbListResIdl$Type extends MessageType{constructor(){super("PbListResIdl",[{no:2,name:"data",kind:"message",T:()=>PbListDataRes}])}create(e){var n=globalThis.Object.create(this.messagePrototype);return void 0!==e&&reflectionMergePartial(this,n,e),n}internalBinaryRead(e,n,r,a){for(var t=null!=a?a:this.create(),i=e.pos+n;e.pos<i;){var[s,o]=e.tag();if(2===s)t.data=PbListDataRes.internalBinaryRead(e,e.uint32(),r,t.data);else{var l=r.readUnknownField;if("throw"===l)throw new globalThis.Error(`Unknown field ${s} (wire type ${o}) for `+this.typeName);var d=e.skip(o);!1!==l&&(!0===l?UnknownFieldHandler.onRead:l)(this.typeName,t,s,o,d)}}return t}internalBinaryWrite(e,n,r){e.data&&PbListDataRes.internalBinaryWrite(e.data,n.tag(2,WireType.LengthDelimited).fork(),r).join();r=r.writeUnknownFields;return!1!==r&&(1==r?UnknownFieldHandler.onWrite:r)(this.typeName,e,n),n}}let PbListResIdl=new PbListResIdl$Type;class PbListDataRes$Type extends MessageType{constructor(){super("PbListDataRes",[{no:6,name:"first_floor",kind:"message",T:()=>Post}])}create(e){var n=globalThis.Object.create(this.messagePrototype);return void 0!==e&&reflectionMergePartial(this,n,e),n}internalBinaryRead(e,n,r,a){for(var t=null!=a?a:this.create(),i=e.pos+n;e.pos<i;){var[s,o]=e.tag();if(6===s)t.firstFloor=Post.internalBinaryRead(e,e.uint32(),r,t.firstFloor);else{var l=r.readUnknownField;if("throw"===l)throw new globalThis.Error(`Unknown field ${s} (wire type ${o}) for `+this.typeName);var d=e.skip(o);!1!==l&&(!0===l?UnknownFieldHandler.onRead:l)(this.typeName,t,s,o,d)}}return t}internalBinaryWrite(e,n,r){e.firstFloor&&Post.internalBinaryWrite(e.firstFloor,n.tag(6,WireType.LengthDelimited).fork(),r).join();r=r.writeUnknownFields;return!1!==r&&(1==r?UnknownFieldHandler.onWrite:r)(this.typeName,e,n),n}}let PbListDataRes=new PbListDataRes$Type;class GetFeedAdResIdl$Type extends MessageType{constructor(){super("GetFeedAdResIdl",[{no:2,name:"data",kind:"message",T:()=>GetFeedAdDataRes}])}create(e){var n=globalThis.Object.create(this.messagePrototype);return void 0!==e&&reflectionMergePartial(this,n,e),n}internalBinaryRead(e,n,r,a){for(var t=null!=a?a:this.create(),i=e.pos+n;e.pos<i;){var[s,o]=e.tag();if(2===s)t.data=GetFeedAdDataRes.internalBinaryRead(e,e.uint32(),r,t.data);else{var l=r.readUnknownField;if("throw"===l)throw new globalThis.Error(`Unknown field ${s} (wire type ${o}) for `+this.typeName);var d=e.skip(o);!1!==l&&(!0===l?UnknownFieldHandler.onRead:l)(this.typeName,t,s,o,d)}}return t}internalBinaryWrite(e,n,r){e.data&&GetFeedAdDataRes.internalBinaryWrite(e.data,n.tag(2,WireType.LengthDelimited).fork(),r).join();r=r.writeUnknownFields;return!1!==r&&(1==r?UnknownFieldHandler.onWrite:r)(this.typeName,e,n),n}}let GetFeedAdResIdl=new GetFeedAdResIdl$Type;class GetFeedAdDataRes$Type extends MessageType{constructor(){super("GetFeedAdDataRes",[{no:1,name:"recom",kind:"message",repeat:2,T:()=>App},{no:2,name:"frs",kind:"message",repeat:2,T:()=>App},{no:3,name:"pb_banner",kind:"message",repeat:2,T:()=>App},{no:4,name:"pb_comment",kind:"message",repeat:2,T:()=>App}])}create(e){var n=globalThis.Object.create(this.messagePrototype);return n.recom=[],n.frs=[],n.pbBanner=[],n.pbComment=[],void 0!==e&&reflectionMergePartial(this,n,e),n}internalBinaryRead(e,n,r,a){for(var t=null!=a?a:this.create(),i=e.pos+n;e.pos<i;){var[s,o]=e.tag();switch(s){case 1:t.recom.push(App.internalBinaryRead(e,e.uint32(),r));break;case 2:t.frs.push(App.internalBinaryRead(e,e.uint32(),r));break;case 3:t.pbBanner.push(App.internalBinaryRead(e,e.uint32(),r));break;case 4:t.pbComment.push(App.internalBinaryRead(e,e.uint32(),r));break;default:var l=r.readUnknownField;if("throw"===l)throw new globalThis.Error(`Unknown field ${s} (wire type ${o}) for `+this.typeName);var d=e.skip(o);!1!==l&&(!0===l?UnknownFieldHandler.onRead:l)(this.typeName,t,s,o,d)}}return t}internalBinaryWrite(n,r,a){for(let e=0;e<n.recom.length;e++)App.internalBinaryWrite(n.recom[e],r.tag(1,WireType.LengthDelimited).fork(),a).join();for(let e=0;e<n.frs.length;e++)App.internalBinaryWrite(n.frs[e],r.tag(2,WireType.LengthDelimited).fork(),a).join();for(let e=0;e<n.pbBanner.length;e++)App.internalBinaryWrite(n.pbBanner[e],r.tag(3,WireType.LengthDelimited).fork(),a).join();for(let e=0;e<n.pbComment.length;e++)App.internalBinaryWrite(n.pbComment[e],r.tag(4,WireType.LengthDelimited).fork(),a).join();var e=a.writeUnknownFields;return!1!==e&&(1==e?UnknownFieldHandler.onWrite:e)(this.typeName,n,r),r}}let GetFeedAdDataRes=new GetFeedAdDataRes$Type;class AdBidResIdl$Type extends MessageType{constructor(){super("AdBidResIdl",[{no:2,name:"data",kind:"message",T:()=>AdBidDataRes}])}create(e){var n=globalThis.Object.create(this.messagePrototype);return void 0!==e&&reflectionMergePartial(this,n,e),n}internalBinaryRead(e,n,r,a){for(var t=null!=a?a:this.create(),i=e.pos+n;e.pos<i;){var[s,o]=e.tag();if(2===s)t.data=AdBidDataRes.internalBinaryRead(e,e.uint32(),r,t.data);else{var l=r.readUnknownField;if("throw"===l)throw new globalThis.Error(`Unknown field ${s} (wire type ${o}) for `+this.typeName);var d=e.skip(o);!1!==l&&(!0===l?UnknownFieldHandler.onRead:l)(this.typeName,t,s,o,d)}}return t}internalBinaryWrite(e,n,r){e.data&&AdBidDataRes.internalBinaryWrite(e.data,n.tag(2,WireType.LengthDelimited).fork(),r).join();r=r.writeUnknownFields;return!1!==r&&(1==r?UnknownFieldHandler.onWrite:r)(this.typeName,e,n),n}}let AdBidResIdl=new AdBidResIdl$Type;class AdBidDataRes$Type extends MessageType{constructor(){super("AdBidDataRes",[{no:1,name:"banner_list",kind:"message",T:()=>BannerList}])}create(e){var n=globalThis.Object.create(this.messagePrototype);return void 0!==e&&reflectionMergePartial(this,n,e),n}internalBinaryRead(e,n,r,a){for(var t=null!=a?a:this.create(),i=e.pos+n;e.pos<i;){var[s,o]=e.tag();if(1===s)t.bannerList=BannerList.internalBinaryRead(e,e.uint32(),r,t.bannerList);else{var l=r.readUnknownField;if("throw"===l)throw new globalThis.Error(`Unknown field ${s} (wire type ${o}) for `+this.typeName);var d=e.skip(o);!1!==l&&(!0===l?UnknownFieldHandler.onRead:l)(this.typeName,t,s,o,d)}}return t}internalBinaryWrite(e,n,r){e.bannerList&&BannerList.internalBinaryWrite(e.bannerList,n.tag(1,WireType.LengthDelimited).fork(),r).join();r=r.writeUnknownFields;return!1!==r&&(1==r?UnknownFieldHandler.onWrite:r)(this.typeName,e,n),n}}let AdBidDataRes=new AdBidDataRes$Type;class PersonalizedResIdl$Type extends MessageType{constructor(){super("PersonalizedResIdl",[{no:2,name:"data",kind:"message",T:()=>PersonalizedDataRes}])}create(e){var n=globalThis.Object.create(this.messagePrototype);return void 0!==e&&reflectionMergePartial(this,n,e),n}internalBinaryRead(e,n,r,a){for(var t=null!=a?a:this.create(),i=e.pos+n;e.pos<i;){var[s,o]=e.tag();if(2===s)t.data=PersonalizedDataRes.internalBinaryRead(e,e.uint32(),r,t.data);else{var l=r.readUnknownField;if("throw"===l)throw new globalThis.Error(`Unknown field ${s} (wire type ${o}) for `+this.typeName);var d=e.skip(o);!1!==l&&(!0===l?UnknownFieldHandler.onRead:l)(this.typeName,t,s,o,d)}}return t}internalBinaryWrite(e,n,r){e.data&&PersonalizedDataRes.internalBinaryWrite(e.data,n.tag(2,WireType.LengthDelimited).fork(),r).join();r=r.writeUnknownFields;return!1!==r&&(1==r?UnknownFieldHandler.onWrite:r)(this.typeName,e,n),n}}let PersonalizedResIdl=new PersonalizedResIdl$Type;class PersonalizedDataRes$Type extends MessageType{constructor(){super("PersonalizedDataRes",[{no:9,name:"banner_list",kind:"message",T:()=>BannerList},{no:2,name:"thread_list",kind:"message",repeat:2,T:()=>ThreadInfo},{no:17,name:"live_answer",kind:"message",T:()=>LiveAnswer}])}create(e){var n=globalThis.Object.create(this.messagePrototype);return n.threadList=[],void 0!==e&&reflectionMergePartial(this,n,e),n}internalBinaryRead(e,n,r,a){for(var t=null!=a?a:this.create(),i=e.pos+n;e.pos<i;){var[s,o]=e.tag();switch(s){case 9:t.bannerList=BannerList.internalBinaryRead(e,e.uint32(),r,t.bannerList);break;case 2:t.threadList.push(ThreadInfo.internalBinaryRead(e,e.uint32(),r));break;case 17:t.liveAnswer=LiveAnswer.internalBinaryRead(e,e.uint32(),r,t.liveAnswer);break;default:var l=r.readUnknownField;if("throw"===l)throw new globalThis.Error(`Unknown field ${s} (wire type ${o}) for `+this.typeName);var d=e.skip(o);!1!==l&&(!0===l?UnknownFieldHandler.onRead:l)(this.typeName,t,s,o,d)}}return t}internalBinaryWrite(n,r,a){for(let e=0;e<n.threadList.length;e++)ThreadInfo.internalBinaryWrite(n.threadList[e],r.tag(2,WireType.LengthDelimited).fork(),a).join();n.bannerList&&BannerList.internalBinaryWrite(n.bannerList,r.tag(9,WireType.LengthDelimited).fork(),a).join(),n.liveAnswer&&LiveAnswer.internalBinaryWrite(n.liveAnswer,r.tag(17,WireType.LengthDelimited).fork(),a).join();var e=a.writeUnknownFields;return!1!==e&&(1==e?UnknownFieldHandler.onWrite:e)(this.typeName,n,r),r}}let PersonalizedDataRes=new PersonalizedDataRes$Type;class LiveAnswer$Type extends MessageType{constructor(){super("LiveAnswer",[{no:1,name:"banner_url",kind:"scalar",T:9}])}create(e){var n=globalThis.Object.create(this.messagePrototype);return n.bannerUrl="",void 0!==e&&reflectionMergePartial(this,n,e),n}internalBinaryRead(e,n,r,a){for(var t=null!=a?a:this.create(),i=e.pos+n;e.pos<i;){var[s,o]=e.tag();if(1===s)t.bannerUrl=e.string();else{var l=r.readUnknownField;if("throw"===l)throw new globalThis.Error(`Unknown field ${s} (wire type ${o}) for `+this.typeName);var d=e.skip(o);!1!==l&&(!0===l?UnknownFieldHandler.onRead:l)(this.typeName,t,s,o,d)}}return t}internalBinaryWrite(e,n,r){""!==e.bannerUrl&&n.tag(1,WireType.LengthDelimited).string(e.bannerUrl);r=r.writeUnknownFields;return!1!==r&&(1==r?UnknownFieldHandler.onWrite:r)(this.typeName,e,n),n}}let LiveAnswer=new LiveAnswer$Type;class ThreadListResIdl$Type extends MessageType{constructor(){super("ThreadListResIdl",[{no:2,name:"data",kind:"message",T:()=>ThreadListDataRes}])}create(e){var n=globalThis.Object.create(this.messagePrototype);return void 0!==e&&reflectionMergePartial(this,n,e),n}internalBinaryRead(e,n,r,a){for(var t=null!=a?a:this.create(),i=e.pos+n;e.pos<i;){var[s,o]=e.tag();if(2===s)t.data=ThreadListDataRes.internalBinaryRead(e,e.uint32(),r,t.data);else{var l=r.readUnknownField;if("throw"===l)throw new globalThis.Error(`Unknown field ${s} (wire type ${o}) for `+this.typeName);var d=e.skip(o);!1!==l&&(!0===l?UnknownFieldHandler.onRead:l)(this.typeName,t,s,o,d)}}return t}internalBinaryWrite(e,n,r){e.data&&ThreadListDataRes.internalBinaryWrite(e.data,n.tag(2,WireType.LengthDelimited).fork(),r).join();r=r.writeUnknownFields;return!1!==r&&(1==r?UnknownFieldHandler.onWrite:r)(this.typeName,e,n),n}}let ThreadListResIdl=new ThreadListResIdl$Type;class ThreadListDataRes$Type extends MessageType{constructor(){super("ThreadListDataRes",[{no:3,name:"banner_list",kind:"message",T:()=>BannerList}])}create(e){var n=globalThis.Object.create(this.messagePrototype);return void 0!==e&&reflectionMergePartial(this,n,e),n}internalBinaryRead(e,n,r,a){for(var t=null!=a?a:this.create(),i=e.pos+n;e.pos<i;){var[s,o]=e.tag();if(3===s)t.bannerList=BannerList.internalBinaryRead(e,e.uint32(),r,t.bannerList);else{var l=r.readUnknownField;if("throw"===l)throw new globalThis.Error(`Unknown field ${s} (wire type ${o}) for `+this.typeName);var d=e.skip(o);!1!==l&&(!0===l?UnknownFieldHandler.onRead:l)(this.typeName,t,s,o,d)}}return t}internalBinaryWrite(e,n,r){e.bannerList&&BannerList.internalBinaryWrite(e.bannerList,n.tag(3,WireType.LengthDelimited).fork(),r).join();r=r.writeUnknownFields;return!1!==r&&(1==r?UnknownFieldHandler.onWrite:r)(this.typeName,e,n),n}}let ThreadListDataRes=new ThreadListDataRes$Type;class GeneralTabListResIdl$Type extends MessageType{constructor(){super("GeneralTabListResIdl",[{no:2,name:"data",kind:"message",T:()=>GeneralTabListDataRes}])}create(e){var n=globalThis.Object.create(this.messagePrototype);return void 0!==e&&reflectionMergePartial(this,n,e),n}internalBinaryRead(e,n,r,a){for(var t=null!=a?a:this.create(),i=e.pos+n;e.pos<i;){var[s,o]=e.tag();if(2===s)t.data=GeneralTabListDataRes.internalBinaryRead(e,e.uint32(),r,t.data);else{var l=r.readUnknownField;if("throw"===l)throw new globalThis.Error(`Unknown field ${s} (wire type ${o}) for `+this.typeName);var d=e.skip(o);!1!==l&&(!0===l?UnknownFieldHandler.onRead:l)(this.typeName,t,s,o,d)}}return t}internalBinaryWrite(e,n,r){e.data&&GeneralTabListDataRes.internalBinaryWrite(e.data,n.tag(2,WireType.LengthDelimited).fork(),r).join();r=r.writeUnknownFields;return!1!==r&&(1==r?UnknownFieldHandler.onWrite:r)(this.typeName,e,n),n}}let GeneralTabListResIdl=new GeneralTabListResIdl$Type;class GeneralTabListDataRes$Type extends MessageType{constructor(){super("GeneralTabListDataRes",[{no:10,name:"app_list",kind:"message",repeat:2,T:()=>App}])}create(e){var n=globalThis.Object.create(this.messagePrototype);return n.appList=[],void 0!==e&&reflectionMergePartial(this,n,e),n}internalBinaryRead(e,n,r,a){for(var t=null!=a?a:this.create(),i=e.pos+n;e.pos<i;){var[s,o]=e.tag();if(10===s)t.appList.push(App.internalBinaryRead(e,e.uint32(),r));else{var l=r.readUnknownField;if("throw"===l)throw new globalThis.Error(`Unknown field ${s} (wire type ${o}) for `+this.typeName);var d=e.skip(o);!1!==l&&(!0===l?UnknownFieldHandler.onRead:l)(this.typeName,t,s,o,d)}}return t}internalBinaryWrite(n,r,a){for(let e=0;e<n.appList.length;e++)App.internalBinaryWrite(n.appList[e],r.tag(10,WireType.LengthDelimited).fork(),a).join();var e=a.writeUnknownFields;return!1!==e&&(1==e?UnknownFieldHandler.onWrite:e)(this.typeName,n,r),r}}let GeneralTabListDataRes=new GeneralTabListDataRes$Type;class BannerList$Type extends MessageType{constructor(){super("BannerList",[{no:1,name:"app",kind:"message",repeat:2,T:()=>App},{no:5,name:"pb_banner_ad",kind:"message",T:()=>App}])}create(e){var n=globalThis.Object.create(this.messagePrototype);return n.app=[],void 0!==e&&reflectionMergePartial(this,n,e),n}internalBinaryRead(e,n,r,a){for(var t=null!=a?a:this.create(),i=e.pos+n;e.pos<i;){var[s,o]=e.tag();switch(s){case 1:t.app.push(App.internalBinaryRead(e,e.uint32(),r));break;case 5:t.pbBannerAd=App.internalBinaryRead(e,e.uint32(),r,t.pbBannerAd);break;default:var l=r.readUnknownField;if("throw"===l)throw new globalThis.Error(`Unknown field ${s} (wire type ${o}) for `+this.typeName);var d=e.skip(o);!1!==l&&(!0===l?UnknownFieldHandler.onRead:l)(this.typeName,t,s,o,d)}}return t}internalBinaryWrite(n,r,a){for(let e=0;e<n.app.length;e++)App.internalBinaryWrite(n.app[e],r.tag(1,WireType.LengthDelimited).fork(),a).join();n.pbBannerAd&&App.internalBinaryWrite(n.pbBannerAd,r.tag(5,WireType.LengthDelimited).fork(),a).join();var e=a.writeUnknownFields;return!1!==e&&(1==e?UnknownFieldHandler.onWrite:e)(this.typeName,n,r),r}}let BannerList=new BannerList$Type;class App$Type extends MessageType{constructor(){super("App",[{no:30,name:"goods_info",kind:"message",repeat:2,T:()=>GoodsInfo},{no:38,name:"live_ad",kind:"message",T:()=>LiveAdData}])}create(e){var n=globalThis.Object.create(this.messagePrototype);return n.goodsInfo=[],void 0!==e&&reflectionMergePartial(this,n,e),n}internalBinaryRead(e,n,r,a){for(var t=null!=a?a:this.create(),i=e.pos+n;e.pos<i;){var[s,o]=e.tag();switch(s){case 30:t.goodsInfo.push(GoodsInfo.internalBinaryRead(e,e.uint32(),r));break;case 38:t.liveAd=LiveAdData.internalBinaryRead(e,e.uint32(),r,t.liveAd);break;default:var l=r.readUnknownField;if("throw"===l)throw new globalThis.Error(`Unknown field ${s} (wire type ${o}) for `+this.typeName);var d=e.skip(o);!1!==l&&(!0===l?UnknownFieldHandler.onRead:l)(this.typeName,t,s,o,d)}}return t}internalBinaryWrite(n,r,a){for(let e=0;e<n.goodsInfo.length;e++)GoodsInfo.internalBinaryWrite(n.goodsInfo[e],r.tag(30,WireType.LengthDelimited).fork(),a).join();n.liveAd&&LiveAdData.internalBinaryWrite(n.liveAd,r.tag(38,WireType.LengthDelimited).fork(),a).join();var e=a.writeUnknownFields;return!1!==e&&(1==e?UnknownFieldHandler.onWrite:e)(this.typeName,n,r),r}}let App=new App$Type;class LiveAdData$Type extends MessageType{constructor(){super("LiveAdData",[{no:1,name:"recom_ala_info",kind:"message",T:()=>AlaLiveInfo}])}create(e){var n=globalThis.Object.create(this.messagePrototype);return void 0!==e&&reflectionMergePartial(this,n,e),n}internalBinaryRead(e,n,r,a){for(var t=null!=a?a:this.create(),i=e.pos+n;e.pos<i;){var[s,o]=e.tag();if(1===s)t.recomAlaInfo=AlaLiveInfo.internalBinaryRead(e,e.uint32(),r,t.recomAlaInfo);else{var l=r.readUnknownField;if("throw"===l)throw new globalThis.Error(`Unknown field ${s} (wire type ${o}) for `+this.typeName);var d=e.skip(o);!1!==l&&(!0===l?UnknownFieldHandler.onRead:l)(this.typeName,t,s,o,d)}}return t}internalBinaryWrite(e,n,r){e.recomAlaInfo&&AlaLiveInfo.internalBinaryWrite(e.recomAlaInfo,n.tag(1,WireType.LengthDelimited).fork(),r).join();r=r.writeUnknownFields;return!1!==r&&(1==r?UnknownFieldHandler.onWrite:r)(this.typeName,e,n),n}}let LiveAdData=new LiveAdData$Type;class GoodsInfo$Type extends MessageType{constructor(){super("GoodsInfo",[{no:1,name:"id",kind:"scalar",T:5}])}create(e){var n=globalThis.Object.create(this.messagePrototype);return void(n.id=0)!==e&&reflectionMergePartial(this,n,e),n}internalBinaryRead(e,n,r,a){for(var t=null!=a?a:this.create(),i=e.pos+n;e.pos<i;){var[s,o]=e.tag();if(1===s)t.id=e.int32();else{var l=r.readUnknownField;if("throw"===l)throw new globalThis.Error(`Unknown field ${s} (wire type ${o}) for `+this.typeName);var d=e.skip(o);!1!==l&&(!0===l?UnknownFieldHandler.onRead:l)(this.typeName,t,s,o,d)}}return t}internalBinaryWrite(e,n,r){0!==e.id&&n.tag(1,WireType.Varint).int32(e.id);r=r.writeUnknownFields;return!1!==r&&(1==r?UnknownFieldHandler.onWrite:r)(this.typeName,e,n),n}}let GoodsInfo=new GoodsInfo$Type;class ThreadInfo$Type extends MessageType{constructor(){super("ThreadInfo",[{no:79,name:"video_info",kind:"message",T:()=>VideoInfo},{no:113,name:"ala_info",kind:"message",T:()=>AlaLiveInfo}])}create(e){var n=globalThis.Object.create(this.messagePrototype);return void 0!==e&&reflectionMergePartial(this,n,e),n}internalBinaryRead(e,n,r,a){for(var t=null!=a?a:this.create(),i=e.pos+n;e.pos<i;){var[s,o]=e.tag();switch(s){case 79:t.videoInfo=VideoInfo.internalBinaryRead(e,e.uint32(),r,t.videoInfo);break;case 113:t.alaInfo=AlaLiveInfo.internalBinaryRead(e,e.uint32(),r,t.alaInfo);break;default:var l=r.readUnknownField;if("throw"===l)throw new globalThis.Error(`Unknown field ${s} (wire type ${o}) for `+this.typeName);var d=e.skip(o);!1!==l&&(!0===l?UnknownFieldHandler.onRead:l)(this.typeName,t,s,o,d)}}return t}internalBinaryWrite(e,n,r){e.videoInfo&&VideoInfo.internalBinaryWrite(e.videoInfo,n.tag(79,WireType.LengthDelimited).fork(),r).join(),e.alaInfo&&AlaLiveInfo.internalBinaryWrite(e.alaInfo,n.tag(113,WireType.LengthDelimited).fork(),r).join();r=r.writeUnknownFields;return!1!==r&&(1==r?UnknownFieldHandler.onWrite:r)(this.typeName,e,n),n}}let ThreadInfo=new ThreadInfo$Type;class AlaLiveInfo$Type extends MessageType{constructor(){super("AlaLiveInfo",[{no:1,name:"live_id",kind:"scalar",T:4,L:0}])}create(e){var n=globalThis.Object.create(this.messagePrototype);return n.liveId=0n,void 0!==e&&reflectionMergePartial(this,n,e),n}internalBinaryRead(e,n,r,a){for(var t=null!=a?a:this.create(),i=e.pos+n;e.pos<i;){var[s,o]=e.tag();if(1===s)t.liveId=e.uint64().toBigInt();else{var l=r.readUnknownField;if("throw"===l)throw new globalThis.Error(`Unknown field ${s} (wire type ${o}) for `+this.typeName);var d=e.skip(o);!1!==l&&(!0===l?UnknownFieldHandler.onRead:l)(this.typeName,t,s,o,d)}}return t}internalBinaryWrite(e,n,r){0n!==e.liveId&&n.tag(1,WireType.Varint).uint64(e.liveId);r=r.writeUnknownFields;return!1!==r&&(1==r?UnknownFieldHandler.onWrite:r)(this.typeName,e,n),n}}let AlaLiveInfo=new AlaLiveInfo$Type;class Post$Type extends MessageType{constructor(){super("Post",[{no:54,name:"outer_item",kind:"message",T:()=>Item},{no:67,name:"novel_recom_card",kind:"message",T:()=>NovelRecomCard}])}create(e){var n=globalThis.Object.create(this.messagePrototype);return void 0!==e&&reflectionMergePartial(this,n,e),n}internalBinaryRead(e,n,r,a){for(var t=null!=a?a:this.create(),i=e.pos+n;e.pos<i;){var[s,o]=e.tag();switch(s){case 54:t.outerItem=Item.internalBinaryRead(e,e.uint32(),r,t.outerItem);break;case 67:t.novelRecomCard=NovelRecomCard.internalBinaryRead(e,e.uint32(),r,t.novelRecomCard);break;default:var l=r.readUnknownField;if("throw"===l)throw new globalThis.Error(`Unknown field ${s} (wire type ${o}) for `+this.typeName);var d=e.skip(o);!1!==l&&(!0===l?UnknownFieldHandler.onRead:l)(this.typeName,t,s,o,d)}}return t}internalBinaryWrite(e,n,r){e.outerItem&&Item.internalBinaryWrite(e.outerItem,n.tag(54,WireType.LengthDelimited).fork(),r).join(),e.novelRecomCard&&NovelRecomCard.internalBinaryWrite(e.novelRecomCard,n.tag(67,WireType.LengthDelimited).fork(),r).join();r=r.writeUnknownFields;return!1!==r&&(1==r?UnknownFieldHandler.onWrite:r)(this.typeName,e,n),n}}let Post=new Post$Type;class Item$Type extends MessageType{constructor(){super("Item",[{no:1,name:"item_id",kind:"scalar",T:3,L:0}])}create(e){var n=globalThis.Object.create(this.messagePrototype);return n.itemId=0n,void 0!==e&&reflectionMergePartial(this,n,e),n}internalBinaryRead(e,n,r,a){for(var t=null!=a?a:this.create(),i=e.pos+n;e.pos<i;){var[s,o]=e.tag();if(1===s)t.itemId=e.int64().toBigInt();else{var l=r.readUnknownField;if("throw"===l)throw new globalThis.Error(`Unknown field ${s} (wire type ${o}) for `+this.typeName);var d=e.skip(o);!1!==l&&(!0===l?UnknownFieldHandler.onRead:l)(this.typeName,t,s,o,d)}}return t}internalBinaryWrite(e,n,r){0n!==e.itemId&&n.tag(1,WireType.Varint).int64(e.itemId);r=r.writeUnknownFields;return!1!==r&&(1==r?UnknownFieldHandler.onWrite:r)(this.typeName,e,n),n}}let Item=new Item$Type;class NovelRecomCard$Type extends MessageType{constructor(){super("NovelRecomCard",[{no:1,name:"icon_url",kind:"scalar",T:9}])}create(e){var n=globalThis.Object.create(this.messagePrototype);return n.iconUrl="",void 0!==e&&reflectionMergePartial(this,n,e),n}internalBinaryRead(e,n,r,a){for(var t=null!=a?a:this.create(),i=e.pos+n;e.pos<i;){var[s,o]=e.tag();if(1===s)t.iconUrl=e.string();else{var l=r.readUnknownField;if("throw"===l)throw new globalThis.Error(`Unknown field ${s} (wire type ${o}) for `+this.typeName);var d=e.skip(o);!1!==l&&(!0===l?UnknownFieldHandler.onRead:l)(this.typeName,t,s,o,d)}}return t}internalBinaryWrite(e,n,r){""!==e.iconUrl&&n.tag(1,WireType.LengthDelimited).string(e.iconUrl);r=r.writeUnknownFields;return!1!==r&&(1==r?UnknownFieldHandler.onWrite:r)(this.typeName,e,n),n}}let NovelRecomCard=new NovelRecomCard$Type;class VideoInfo$Type extends MessageType{constructor(){super("VideoInfo",[{no:1,name:"video_md5",kind:"scalar",T:9}])}create(e){var n=globalThis.Object.create(this.messagePrototype);return n.videoMd5="",void 0!==e&&reflectionMergePartial(this,n,e),n}internalBinaryRead(e,n,r,a){for(var t=null!=a?a:this.create(),i=e.pos+n;e.pos<i;){var[s,o]=e.tag();if(1===s)t.videoMd5=e.string();else{var l=r.readUnknownField;if("throw"===l)throw new globalThis.Error(`Unknown field ${s} (wire type ${o}) for `+this.typeName);var d=e.skip(o);!1!==l&&(!0===l?UnknownFieldHandler.onRead:l)(this.typeName,t,s,o,d)}}return t}internalBinaryWrite(e,n,r){""!==e.videoMd5&&n.tag(1,WireType.LengthDelimited).string(e.videoMd5);r=r.writeUnknownFields;return!1!==r&&(1==r?UnknownFieldHandler.onWrite:r)(this.typeName,e,n),n}}let VideoInfo=new VideoInfo$Type;class LayoutFactory$Type extends MessageType{constructor(){super("LayoutFactory",[{no:2,name:"feed",kind:"message",T:()=>FeedLayout}])}create(e){var n=globalThis.Object.create(this.messagePrototype);return void 0!==e&&reflectionMergePartial(this,n,e),n}internalBinaryRead(e,n,r,a){for(var t=null!=a?a:this.create(),i=e.pos+n;e.pos<i;){var[s,o]=e.tag();if(2===s)t.feed=FeedLayout.internalBinaryRead(e,e.uint32(),r,t.feed);else{var l=r.readUnknownField;if("throw"===l)throw new globalThis.Error(`Unknown field ${s} (wire type ${o}) for `+this.typeName);var d=e.skip(o);!1!==l&&(!0===l?UnknownFieldHandler.onRead:l)(this.typeName,t,s,o,d)}}return t}internalBinaryWrite(e,n,r){e.feed&&FeedLayout.internalBinaryWrite(e.feed,n.tag(2,WireType.LengthDelimited).fork(),r).join();r=r.writeUnknownFields;return!1!==r&&(1==r?UnknownFieldHandler.onWrite:r)(this.typeName,e,n),n}}let LayoutFactory=new LayoutFactory$Type;class FeedLayout$Type extends MessageType{constructor(){super("FeedLayout",[{no:5,name:"business_info",kind:"message",repeat:2,T:()=>FeedKV}])}create(e){var n=globalThis.Object.create(this.messagePrototype);return n.businessInfo=[],void 0!==e&&reflectionMergePartial(this,n,e),n}internalBinaryRead(e,n,r,a){for(var t=null!=a?a:this.create(),i=e.pos+n;e.pos<i;){var[s,o]=e.tag();if(5===s)t.businessInfo.push(FeedKV.internalBinaryRead(e,e.uint32(),r));else{var l=r.readUnknownField;if("throw"===l)throw new globalThis.Error(`Unknown field ${s} (wire type ${o}) for `+this.typeName);var d=e.skip(o);!1!==l&&(!0===l?UnknownFieldHandler.onRead:l)(this.typeName,t,s,o,d)}}return t}internalBinaryWrite(n,r,a){for(let e=0;e<n.businessInfo.length;e++)FeedKV.internalBinaryWrite(n.businessInfo[e],r.tag(5,WireType.LengthDelimited).fork(),a).join();var e=a.writeUnknownFields;return!1!==e&&(1==e?UnknownFieldHandler.onWrite:e)(this.typeName,n,r),r}}let FeedLayout=new FeedLayout$Type;class FeedKV$Type extends MessageType{constructor(){super("FeedKV",[{no:1,name:"key",kind:"scalar",T:9},{no:2,name:"value",kind:"scalar",T:9}])}create(e){var n=globalThis.Object.create(this.messagePrototype);return n.key="",n.value="",void 0!==e&&reflectionMergePartial(this,n,e),n}internalBinaryRead(e,n,r,a){for(var t=null!=a?a:this.create(),i=e.pos+n;e.pos<i;){var[s,o]=e.tag();switch(s){case 1:t.key=e.string();break;case 2:t.value=e.string();break;default:var l=r.readUnknownField;if("throw"===l)throw new globalThis.Error(`Unknown field ${s} (wire type ${o}) for `+this.typeName);var d=e.skip(o);!1!==l&&(!0===l?UnknownFieldHandler.onRead:l)(this.typeName,t,s,o,d)}}return t}internalBinaryWrite(e,n,r){""!==e.key&&n.tag(1,WireType.LengthDelimited).string(e.key),""!==e.value&&n.tag(2,WireType.LengthDelimited).string(e.value);r=r.writeUnknownFields;return!1!==r&&(1==r?UnknownFieldHandler.onWrite:r)(this.typeName,e,n),n}}let FeedKV=new FeedKV$Type;
 
 const utf8Decoder = new TextDecoder();
-let tiebaArgs = {};
-try { tiebaArgs = JSON.parse($argument); } catch (e) {}
+let tiebaArgs = { hideRecForum: 1, hideHotTopic: 1, hideHotDiscuss: 1, hideVideoPost: 1, hideDailyTopic: 1 };
+try { const parsedArgs = JSON.parse($argument); for (const k of Object.keys(tiebaArgs)) if (parsedArgs[k] !== undefined) tiebaArgs[k] = parsedArgs[k] ? 1 : 0; } catch (e) {}
 try { const savedCfg = JSON.parse($persistentStore.read("TiebaConfig") || "{}"); for (const k of ["hideRecForum","hideHotTopic","hideHotDiscuss","hideVideoPost","hideDailyTopic"]) if (k in savedCfg) tiebaArgs[k] = savedCfg[k] ? 1 : 0; } catch (e) {}
 const resStatus = $response.status;
 if(resStatus !== 200) {
@@ -28,6 +28,10 @@
             frsPageResIdlObj.data.activityhead = null;
         }
 
+        const unknownFields = Symbol.for('protobuf-ts/unknown');
+        if (frsPageResIdlObj.data[unknownFields]) frsPageResIdlObj.data[unknownFields] = frsPageResIdlObj.data[unknownFields].filter(f => f.no !== 99 && f.no !== 100);
+        if (frsPageResIdlObj.data.forum?.[unknownFields]) frsPageResIdlObj.data.forum[unknownFields] = frsPageResIdlObj.data.forum[unknownFields].filter(f => f.no !== 32);
+
         if(frsPageResIdlObj.data.pageData?.feedList?.length){
             frsPageResIdlObj.data.pageData.feedList = frsPageResIdlObj.data.pageData.feedList.filter(item => {
                 const unknownText = (tiebaArgs.hideRecForum === 1 || tiebaArgs.hideHotTopic === 1 || tiebaArgs.hideDailyTopic === 1) ? (item[Symbol.for('protobuf-ts/unknown')] || []).map(f => { try { return utf8Decoder.decode(f.data); } catch (e) { return ''; } }).join('') : '';

```
</details>
- 处理 res/parsed/nekosayax/js/surge.proto.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -3139,9 +3139,17 @@
 let FeedKV = new FeedKV$Type;
 
 const utf8Decoder = new TextDecoder();
-let tiebaArgs = {};
+let tiebaArgs = {
+  hideRecForum: 1,
+  hideHotTopic: 1,
+  hideHotDiscuss: 1,
+  hideVideoPost: 1,
+  hideDailyTopic: 1
+};
 try {
-  tiebaArgs = JSON.parse($argument);
+  const parsedArgs = JSON.parse($argument);
+  for (const k of Object.keys(tiebaArgs))
+    if (parsedArgs[k] !== undefined) tiebaArgs[k] = parsedArgs[k] ? 1 : 0;
 } catch (e) {}
 try {
   const savedCfg = JSON.parse($persistentStore.read("TiebaConfig") || "{}");
@@ -3175,6 +3183,14 @@
       frsPageResIdlObj.data.activityhead = null;
     }
 
+    const unknownFields = Symbol.for('protobuf-ts/unknown');
+    if (frsPageResIdlObj.data[unknownFields]) frsPageResIdlObj.data[
+      unknownFields] = frsPageResIdlObj.data[unknownFields].filter(f => f
+      .no !== 99 && f.no !== 100);
+    if (frsPageResIdlObj.data.forum?.[unknownFields]) frsPageResIdlObj.data
+      .forum[unknownFields] = frsPageResIdlObj.data.forum[unknownFields].filter(
+        f => f.no !== 32);
+
     if (frsPageResIdlObj.data.pageData?.feedList?.length) {
       frsPageResIdlObj.data.pageData.feedList = frsPageResIdlObj.data.pageData
         .feedList.filter(item => {

```
</details>
- 原始 res/source/nekosayax/js/surge.settings.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -8,6 +8,7 @@
   { k: "hideSearchHot", n: "隐藏搜索结果页实时热点" },
   { k: "hideGuessLike", n: "隐藏搜索结果页猜你还想搜" },
   { k: "hideRelatedUser", n: "隐藏搜索结果页相关用户" },
+  { k: "hideSearchMiniApp", n: "隐藏搜索结果页小应用" },
   { k: "hideBang", n: "隐藏进吧页吧单来袭" },
   { k: "hideForumHead", n: "隐藏吧主页聊天频道与标签" },
   { k: "hideRecForum", n: "隐藏吧内热门吧推荐" },
@@ -16,7 +17,11 @@
   { k: "hideDailyTopic", n: "隐藏吧内每日话题" },
   { k: "hideAux", n: "隐藏我的页辅助功能" },
   { k: "hideProfilePromo", n: "隐藏我的页推广入口" },
-  { k: "hideCommonFunc", n: "隐藏我的页常用功能" }
+  { k: "hideCommonFunc", n: "隐藏我的页常用功能" },
+  { k: "hideSidebarPromo", n: "隐藏侧栏推广入口" },
+  { k: "hideSidebarTools", n: "隐藏侧栏社区工具" },
+  { k: "hideSidebarAssets", n: "隐藏侧栏社区资产" },
+  { k: "hideSidebarLeisure", n: "隐藏侧栏休闲娱乐" }
 ];
 const SETTINGS_KEY = "TiebaConfig";
 const url = $request.url;
@@ -25,7 +30,7 @@
 let saved = {};
 try { const raw = $persistentStore.read(SETTINGS_KEY); if (raw) saved = JSON.parse(raw); } catch (e) {}
 const cur = {};
-for (const it of ITEMS) cur[it.k] = (it.k in saved ? saved[it.k] : args[it.k]) ? 1 : 0;
+for (const it of ITEMS) cur[it.k] = (it.k in saved ? saved[it.k] : (args[it.k] === undefined ? 1 : args[it.k])) ? 1 : 0;
 
 function reply(status, type, body) {
   $done({ response: { status, headers: { "Content-Type": type }, body } });
@@ -79,8 +84,8 @@
       'var l=document.createElement("label");l.className="sw";var cb=document.createElement("input");cb.type="checkbox";cb.checked=!!V[it.k];CBS[it.k]=cb;cb.onchange=function(){V[it.k]=cb.checked?1:0};' +
       'l.appendChild(cb);l.appendChild(document.createElement("i"));r.appendChild(l);app.appendChild(r)});' +
       'function toast(m){var t=document.getElementById("toast");t.textContent=m;t.style.display="block";setTimeout(function(){t.style.display="none"},1600)}' +
-      'document.getElementById("save").onclick=function(){D.items.forEach(function(it){if(CBS[it.k])V[it.k]=CBS[it.k].checked?1:0});var qs=D.items.map(function(it){return encodeURIComponent(it.k)+"="+(V[it.k]?1:0)}).join("&")+"&_t="+Date.now();fetch("/tbpure/save?"+qs,{method:"POST"}).then(function(r){return r.json()}).then(function(j){toast(j&&j.ok?"已保存，刷新页面生效":"保存失败")}).catch(function(){toast("保存失败：代理软件没接住请求")})};' +
-      'var armed=0;document.getElementById("reset").onclick=function(){var b=this;if(!armed){armed=1;b.textContent="再点一次确认";setTimeout(function(){armed=0;b.textContent="恢复默认"},2500);return}fetch("/tbpure/reset?_t="+Date.now()).then(function(r){return r.json()}).then(function(j){if(j&&j.ok){toast("已恢复默认，刷新页面生效");setTimeout(function(){location.replace("/tbpure/settings?_t="+Date.now())},700)}else{toast("恢复默认失败")}}).catch(function(){toast("恢复默认失败：代理软件没接住请求")})};' +
+      'document.getElementById("save").onclick=function(){D.items.forEach(function(it){if(CBS[it.k])V[it.k]=CBS[it.k].checked?1:0});var qs=D.items.map(function(it){return encodeURIComponent(it.k)+"="+(V[it.k]?1:0)}).join("&")+"&_t="+Date.now();fetch("/tbpure/save?"+qs,{method:"POST"}).then(function(r){return r.json()}).then(function(j){toast(j&&j.ok?"已保存":"保存失败")}).catch(function(){toast("保存失败：代理软件没接住请求")})};' +
+      'var armed=0;document.getElementById("reset").onclick=function(){var b=this;if(!armed){armed=1;b.textContent="再点一次确认";setTimeout(function(){armed=0;b.textContent="恢复默认"},2500);return}fetch("/tbpure/reset?_t="+Date.now()).then(function(r){return r.json()}).then(function(j){if(j&&j.ok){toast("已恢复默认");setTimeout(function(){location.replace("/tbpure/settings?_t="+Date.now())},700)}else{toast("恢复默认失败")}}).catch(function(){toast("恢复默认失败：代理软件没接住请求")})};' +
       '</script></body></html>';
     reply(200, "text/html; charset=utf-8", html);
   }
@@ -118,7 +123,7 @@
       obj.vip_banner.button_url = entry;
     }
     if (cur.hideProfilePromo) {
-      delete obj.duxiaoman_entry; delete obj.duxiaoman; delete obj.finance_tab;
+      delete obj.duxiaoman_entry; delete obj.duxiaoman; delete obj.finance_tab; delete obj.namoaixud_entry; delete obj.recom_naws_list;
       if (Array.isArray(obj.custom_grid)) obj.custom_grid = obj.custom_grid.filter(g => g.type !== 58);
     }
     if (Array.isArray(obj.zone_info)) {
@@ -132,6 +137,23 @@
       }
     }
     $done({ body: JSON.stringify(obj) });
+  } else if (url.includes("/c/f/sidebar/home")) {
+    if (cur.hideSidebarPromo) { delete obj.game_center; delete obj.task_list; delete obj.vip_banner; delete obj.aiapps; }
+    if (obj.tools && typeof obj.tools === "object") {
+      const promoTitles = ["小卖部步行街", "度小满钱包", "语音频道", "装扮中心"];
+      const hiddenClasses = [];
+      if (cur.hideSidebarTools) hiddenClasses.push("社区工具");
+      if (cur.hideSidebarAssets) hiddenClasses.push("社区资产");
+      if (cur.hideSidebarLeisure) hiddenClasses.push("休闲娱乐");
+      const dropTool = t => hiddenClasses.includes(t.class_name) || (cur.hideSidebarPromo && promoTitles.includes(t.title));
+      for (const key of ["all_tools_list", "yunying_tools_list"]) if (Array.isArray(obj.tools[key])) obj.tools[key] = obj.tools[key].filter(t => !dropTool(t));
+      if (Array.isArray(obj.tools.show_tools_list)) {
+        obj.tools.show_tools_list = obj.tools.show_tools_list.filter(g => !hiddenClasses.includes(g.class_name));
+        for (const g of obj.tools.show_tools_list) if (Array.isArray(g.tools_list)) g.tools_list = g.tools_list.filter(t => !dropTool(t));
+        obj.tools.show_tools_list = obj.tools.show_tools_list.filter(g => !Array.isArray(g.tools_list) || g.tools_list.length);
+      }
+    }
+    $done({ body: JSON.stringify(obj) });
   } else if (url.includes("/c/f/frs/frsBottom")) {
     delete obj.card_activity;
     delete obj.friend_forum;
@@ -154,7 +176,8 @@
     if (cur.hideQuickAccess && $request.id && historyIds.includes($request.id)) obj.history_forum = [];
     $done({ body: JSON.stringify(obj) });
   } else if (url.includes("/mo/q/search/multsearch")) {
-    if ((cur.hideSearchHot || cur.hideGuessLike || cur.hideRelatedUser) && obj.data && Array.isArray(obj.data.card_list)) obj.data.card_list = obj.data.card_list.filter(c => !(cur.hideSearchHot && c.cardInfo === "hot_topic") && !(cur.hideGuessLike && c.cardInfo === "guesslikecard") && !(cur.hideRelatedUser && c.cardInfo === "related_user"));
+    if ((cur.hideSearchHot || cur.hideGuessLike || cur.hideRelatedUser || cur.hideSearchMiniApp) && obj.data && Array.isArray(obj.data.card_list)) obj.data.card_list = obj.data.card_list.filter(c => !(cur.hideSearchHot && c.cardInfo === "hot_topic") && !(cur.hideGuessLike && c.cardInfo === "guesslikecard") && !(cur.hideRelatedUser && c.cardInfo === "related_user") && !(cur.hideSearchMiniApp && c.cardInfo === "aiapps"));
+    if (cur.hideSearchMiniApp && obj.data && Array.isArray(obj.data.card_list)) for (const c of obj.data.card_list) { const em = c.data && c.data.exactMatch; if (em) { delete em.aiapps_list; delete em.shop_info; } }
     $done({ body: JSON.stringify(obj) });
   } else if (url.includes("/mo/q/search/startPage")) {
     if (cur.hideRank && obj.data) { obj.data.rank_tab_conf = []; obj.data.list = []; }

```
</details>
- 处理 res/parsed/nekosayax/js/surge.settings.js · 更新成功
<details>
<summary>展开差异</summary>

```diff
--- 旧版
+++ 新版
@@ -35,6 +35,10 @@
     n: "隐藏搜索结果页相关用户"
   },
   {
+    k: "hideSearchMiniApp",
+    n: "隐藏搜索结果页小应用"
+  },
+  {
     k: "hideBang",
     n: "隐藏进吧页吧单来袭"
   },
@@ -69,6 +73,22 @@
   {
     k: "hideCommonFunc",
     n: "隐藏我的页常用功能"
+  },
+  {
+    k: "hideSidebarPromo",
+    n: "隐藏侧栏推广入口"
+  },
+  {
+    k: "hideSidebarTools",
+    n: "隐藏侧栏社区工具"
+  },
+  {
+    k: "hideSidebarAssets",
+    n: "隐藏侧栏社区资产"
+  },
+  {
+    k: "hideSidebarLeisure",
+    n: "隐藏侧栏休闲娱乐"
   }
 ];
 const SETTINGS_KEY = "TiebaConfig";
@@ -83,8 +103,8 @@
   if (raw) saved = JSON.parse(raw);
 } catch (e) {}
 const cur = {};
-for (const it of ITEMS) cur[it.k] = (it.k in saved ? saved[it.k] : args[it.k]) ?
-  1 : 0;
+for (const it of ITEMS) cur[it.k] = (it.k in saved ? saved[it.k] : (args[it
+  .k] === undefined ? 1 : args[it.k])) ? 1 : 0;
 
 function reply(status, type, body) {
   $done({
@@ -161,8 +181,8 @@
       'var l=document.createElement("label");l.className="sw";var cb=document.createElement("input");cb.type="checkbox";cb.checked=!!V[it.k];CBS[it.k]=cb;cb.onchange=function(){V[it.k]=cb.checked?1:0};' +
       'l.appendChild(cb);l.appendChild(document.createElement("i"));r.appendChild(l);app.appendChild(r)});' +
       'function toast(m){var t=document.getElementById("toast");t.textContent=m;t.style.display="block";setTimeout(function(){t.style.display="none"},1600)}' +
-      'document.getElementById("save").onclick=function(){D.items.forEach(function(it){if(CBS[it.k])V[it.k]=CBS[it.k].checked?1:0});var qs=D.items.map(function(it){return encodeURIComponent(it.k)+"="+(V[it.k]?1:0)}).join("&")+"&_t="+Date.now();fetch("/tbpure/save?"+qs,{method:"POST"}).then(function(r){return r.json()}).then(function(j){toast(j&&j.ok?"已保存，刷新页面生效":"保存失败")}).catch(function(){toast("保存失败：代理软件没接住请求")})};' +
-      'var armed=0;document.getElementById("reset").onclick=function(){var b=this;if(!armed){armed=1;b.textContent="再点一次确认";setTimeout(function(){armed=0;b.textContent="恢复默认"},2500);return}fetch("/tbpure/reset?_t="+Date.now()).then(function(r){return r.json()}).then(function(j){if(j&&j.ok){toast("已恢复默认，刷新页面生效");setTimeout(function(){location.replace("/tbpure/settings?_t="+Date.now())},700)}else{toast("恢复默认失败")}}).catch(function(){toast("恢复默认失败：代理软件没接住请求")})};' +
+      'document.getElementById("save").onclick=function(){D.items.forEach(function(it){if(CBS[it.k])V[it.k]=CBS[it.k].checked?1:0});var qs=D.items.map(function(it){return encodeURIComponent(it.k)+"="+(V[it.k]?1:0)}).join("&")+"&_t="+Date.now();fetch("/tbpure/save?"+qs,{method:"POST"}).then(function(r){return r.json()}).then(function(j){toast(j&&j.ok?"已保存":"保存失败")}).catch(function(){toast("保存失败：代理软件没接住请求")})};' +
+      'var armed=0;document.getElementById("reset").onclick=function(){var b=this;if(!armed){armed=1;b.textContent="再点一次确认";setTimeout(function(){armed=0;b.textContent="恢复默认"},2500);return}fetch("/tbpure/reset?_t="+Date.now()).then(function(r){return r.json()}).then(function(j){if(j&&j.ok){toast("已恢复默认");setTimeout(function(){location.replace("/tbpure/settings?_t="+Date.now())},700)}else{toast("恢复默认失败")}}).catch(function(){toast("恢复默认失败：代理软件没接住请求")})};' +
       '</script></body></html>';
     reply(200, "text/html; charset=utf-8", html);
   }
@@ -230,6 +250,8 @@
       delete obj.duxiaoman_entry;
       delete obj.duxiaoman;
       delete obj.finance_tab;
+      delete obj.namoaixud_entry;
+      delete obj.recom_naws_list;
       if (Array.isArray(obj.custom_grid)) obj.custom_grid = obj.custom_grid
         .filter(g => g.type !== 58);
     }
@@ -253,6 +275,37 @@
     $done({
       body: JSON.stringify(obj)
     });
+  } else if (url.includes("/c/f/sidebar/home")) {
+    if (cur.hideSidebarPromo) {
+      delete obj.game_center;
+      delete obj.task_list;
+      delete obj.vip_banner;
+      delete obj.aiapps;
+    }
+    if (obj.tools && typeof obj.tools === "object") {
+      const promoTitles = ["小卖部步行街", "度小满钱包", "语音频道", "装扮中心"];
+      const hiddenClasses = [];
+      if (cur.hideSidebarTools) hiddenClasses.push("社区工具");
+      if (cur.hideSidebarAssets) hiddenClasses.push("社区资产");
+      if (cur.hideSidebarLeisure) hiddenClasses.push("休闲娱乐");
+      const dropTool = t => hiddenClasses.includes(t.class_name) || (cur
+        .hideSidebarPromo && promoTitles.includes(t.title));
+      for (const key of ["all_tools_list", "yunying_tools_list"])
+        if (Array.isArray(obj.tools[key])) obj.tools[key] = obj.tools[key]
+          .filter(t => !dropTool(t));
+      if (Array.isArray(obj.tools.show_tools_list)) {
+        obj.tools.show_tools_list = obj.tools.show_tools_list.filter(g => !
+          hiddenClasses.includes(g.class_name));
+        for (const g of obj.tools.show_tools_list)
+          if (Array.isArray(g.tools_list)) g.tools_list = g.tools_list.filter(
+            t => !dropTool(t));
+        obj.tools.show_tools_list = obj.tools.show_tools_list.filter(g => !Array
+          .isArray(g.tools_list) || g.tools_list.length);
+      }
+    }
+    $done({
+      body: JSON.stringify(obj)
+    });
   } else if (url.includes("/c/f/frs/frsBottom")) {
     delete obj.card_activity;
     delete obj.friend_forum;
@@ -290,12 +343,21 @@
       body: JSON.stringify(obj)
     });
   } else if (url.includes("/mo/q/search/multsearch")) {
-    if ((cur.hideSearchHot || cur.hideGuessLike || cur.hideRelatedUser) && obj
-      .data && Array.isArray(obj.data.card_list)) obj.data.card_list = obj.data
-      .card_list.filter(c => !(cur.hideSearchHot && c.cardInfo ===
-        "hot_topic") && !(cur.hideGuessLike && c.cardInfo ===
-        "guesslikecard") && !(cur.hideRelatedUser && c.cardInfo ===
-          "related_user"));
+    if ((cur.hideSearchHot || cur.hideGuessLike || cur.hideRelatedUser || cur
+        .hideSearchMiniApp) && obj.data && Array.isArray(obj.data.card_list))
+      obj.data.card_list = obj.data.card_list.filter(c => !(cur.hideSearchHot &&
+          c.cardInfo === "hot_topic") && !(cur.hideGuessLike && c.cardInfo ===
+          "guesslikecard") && !(cur.hideRelatedUser && c.cardInfo ===
+          "related_user") && !(cur.hideSearchMiniApp && c.cardInfo ===
+        "aiapps"));
+    if (cur.hideSearchMiniApp && obj.data && Array.isArray(obj.data.card_list))
+      for (const c of obj.data.card_list) {
+        const em = c.data && c.data.exactMatch;
+        if (em) {
+          delete em.aiapps_list;
+          delete em.shop_info;
+        }
+      }
     $done({
       body: JSON.stringify(obj)
     });

```
</details>
