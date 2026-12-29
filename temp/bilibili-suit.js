/*
 * Bilibili Suit Manager
 * Loon-only theme browser, selector, local storage and skin response replacement.
 * Based on the skin workflow in nekosayax/bilibiliEx; unrelated features are omitted.
 */

const STORE_KEY = "BiliBiliSuit.Skin";
const ENABLE_KEY = "BiliBiliSuit.Enabled";
const API = "https://api.bilibili.com";
const ENTRY_URI = "bilibili://web/general?url=https%3A%2F%2Fapp.bilibili.com%2FbilibiliSuit%2F";
const REQ_URL = typeof $request !== "undefined" && $request ? String($request.url || "") : "";
const BODY = typeof $response !== "undefined" && $response ? $response.body : undefined;

function log(...args) {
  console.log("[BiliSuit]", ...args);
}

function reply(status, type, body) {
  $done({
    response: {
      status,
      headers: { "Content-Type": type, "Cache-Control": "no-store" },
      body
    }
  });
}

function readSkin() {
  const raw = $persistentStore.read(STORE_KEY);
  if (!raw) return null;
  try {
    const skin = JSON.parse(raw);
    return skin && skin.user_equip && skin.user_equip.data ? skin : null;
  } catch (error) {
    log("Saved skin data is invalid:", String(error));
    return null;
  }
}

function saveSkin(skin) {
  return $persistentStore.write(JSON.stringify(skin), STORE_KEY) !== false;
}

function scriptEnabled() {
  return $persistentStore.read(ENABLE_KEY) !== "false";
}

function saveEnabled(enabled) {
  return $persistentStore.write(String(enabled), ENABLE_KEY) !== false;
}

function asArray(value) {
  if (Array.isArray(value)) return value;
  return value && typeof value === "object" ? [value] : [];
}

function pick(value) {
  return asArray(value)[0] || null;
}

function skinItems(list) {
  return (Array.isArray(list) ? list : [])
    .filter(item => item && item.item_id && item.name)
    .map(item => ({
      item_id: Number(item.item_id),
      name: String(item.name),
      cover: item.cover || (item.properties && item.properties.image_cover) || ""
    }));
}

function skinModes(detail) {
  const items = detail && detail.data && detail.data.suit_items;
  if (!items) return null;
  const skins = asArray(items.skin).filter(item => item && item.properties && item.properties.package_url);
  if (!skins.length) return null;
  return [...new Set(skins
    .map(item => item.properties.color_mode)
    .filter(mode => mode === "light" || mode === "dark"))];
}

// 按上游 assembleSkin 的字段结构组装客户端需要的 user_equip。
function assembleSkin(detail, mode) {
  const data = detail && detail.data;
  const items = data && data.suit_items;
  if (!items) return null;

  const skins = asArray(items.skin).filter(item => item && item.properties);
  const skin = (mode ? skins.find(item => item.properties.color_mode === mode) : null) || skins[0];
  if (!skin) return null;

  const p = skin.properties;
  if (!p.package_url) return null;

  const userEquip = {
    id: Number(skin.item_id),
    name: String(skin.name || data.name || ""),
    preview: p.image_preview || "",
    ver: Number(p.ver) || 0,
    package_url: p.package_url,
    package_md5: p.package_md5 || "",
    data: {
      color_mode: p.color_mode || "light",
      color: p.color || "",
      color_second_page: p.color_second_page || "",
      side_bg_color: "",
      tail_color: p.tail_color || "",
      tail_color_selected: p.tail_color_selected || "",
      tail_icon_ani: false,
      tail_icon_ani_mode: "once",
      head_myself_mp4_play: p.head_myself_mp4_play || "",
      pub_btn_shade_color_top: "",
      pub_btn_shade_color_bottom: "",
      pub_btn_plus_color: "",
      tail_icon_mode: p.tail_icon_mode || "img"
    }
  };

  const loading = pick(items.loading);
  const loadEquip = loading && loading.properties && loading.properties.loading_url
    ? {
        id: Number(loading.item_id),
        name: String(loading.name || ""),
        ver: Number(loading.properties.ver) || 0,
        loading_url: loading.properties.loading_url
      }
    : null;

  return {
    item_id: Number(data.item_id),
    name: String(data.name || skin.name || ""),
    user_equip: userEquip,
    load_equip: loadEquip
  };
}

function garbGet(path, done) {
  $httpClient.get({
    url: API + path,
    headers: { "User-Agent": "Mozilla/5.0", "Accept": "application/json" },
    timeout: 15000
  }, (error, response, data) => {
    if (error || !response || response.status !== 200 || typeof data !== "string") {
      done(null);
      return;
    }
    try {
      done(JSON.parse(data));
    } catch (parseError) {
      log("Invalid mall API JSON:", String(parseError));
      done(null);
    }
  });
}

function renderPage() {
  const skin = readSkin();
  const enabled = scriptEnabled();
  const currentName = enabled ? (skin ? skin.name : "默认皮肤") : "官方皮肤";
  const currentId = skin ? skin.item_id : 0;
  const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Bilibili Suit Manager</title>
<style>
:root{color-scheme:light dark;--bg:#f4f5f7;--card:#fff;--text:#20242a;--muted:#737b86;--line:#e5e7eb;--accent:#fb7299}
@media(prefers-color-scheme:dark){:root{--bg:#111318;--card:#1c2028;--text:#eef0f4;--muted:#a1a8b3;--line:#343943}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--text);font:15px/1.5 -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif}
main{max-width:760px;margin:auto;padding:16px 14px calc(30px + env(safe-area-inset-bottom))}
h1{font-size:21px;margin:4px 0 12px}.current,.toolbar,.actions{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.current,.toolbar,.panel{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px;margin-bottom:12px}
.current strong{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
input,select,button{font:inherit;color:inherit}input,select{min-width:0;background:var(--bg);border:1px solid var(--line);border-radius:8px;padding:9px}
#keyword{flex:1;width:100%}button{border:0;border-radius:8px;padding:9px 13px;background:var(--bg)}button.primary{background:var(--accent);color:#fff}
button:disabled{opacity:.45}.toolbar select{flex:1}.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.item{display:block;min-width:0;padding:0;overflow:hidden;text-align:left;background:var(--card);border:1px solid var(--line)}
.item img{display:block;width:100%;aspect-ratio:1/1;object-fit:cover;background:var(--bg)}.item .name{display:block;padding:7px 8px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px}
#status{padding:18px 4px;color:var(--muted);text-align:center}.modal[hidden]{display:none}.modal{position:fixed;inset:0;z-index:1000;display:flex;align-items:center;justify-content:center;padding:20px;padding-bottom:calc(20px + env(safe-area-inset-bottom))}.backdrop{position:absolute;inset:0;background:rgba(0,0,0,.58)}.panel{position:relative;z-index:1;width:min(100%,420px);max-height:80vh;overflow:auto;margin:0;overscroll-behavior:contain}.panel h2{font-size:16px;margin:0 0 10px}
#preview{display:flex;align-items:center;gap:10px;margin-bottom:12px}#preview img{width:64px;height:64px;object-fit:cover;border-radius:8px}
#modeBox{display:flex;gap:8px;margin:10px 0}#modeBox button[aria-pressed=true]{background:var(--accent);color:#fff}
.actions{justify-content:flex-end}.hint{color:var(--muted);font-size:12px;margin-top:12px}
@media(min-width:560px){.grid{grid-template-columns:repeat(4,minmax(0,1fr))}}
</style>
</head>
<body>
<main>
<h1>Bilibili Suit Manager</h1>
<div class="current"><span>当前主题</span><strong id="current"></strong><button id="reset" type="button">清除已保存主题</button></div>
<div class="current"><span>使用脚本换肤</span><strong id="switchState"></strong><button id="toggle" type="button" aria-pressed="false"></button></div>
<div class="toolbar">
<input id="keyword" type="search" placeholder="搜索主题名称">
<select id="group" aria-label="主题分类"><option value="0">全部</option><option value="1">游戏</option><option value="2">虚拟</option><option value="3">原创</option><option value="4">动画</option><option value="5">影视综</option><option value="6">自有IP</option><option value="7">赛事</option><option value="8">娱乐</option></select>
<select id="sort" aria-label="排序"><option value="0">综合排序</option><option value="1">销量</option><option value="2">最新</option></select>
</div>
<div class="grid" id="grid"></div>
<div id="status">加载中…</div>
<div class="actions"><button id="more" type="button">加载更多</button></div>
<div class="modal" id="modal" hidden>
<div class="backdrop" id="backdrop"></div>
<section class="panel" id="panel" role="dialog" aria-modal="true" aria-labelledby="panelTitle">
<h2 id="panelTitle">选择主题版本</h2><div id="preview"></div>
<div id="modeBox" hidden><button type="button" data-mode="light">浅色</button><button type="button" data-mode="dark">深色</button></div>
<div class="actions"><button id="cancel" type="button">取消</button><button id="save" class="primary" type="button">确认换肤</button></div>
</section>
</div>
<p class="hint">主题替换仅修改本地客户端响应，不会改变账号购买状态。主题资源是否可用取决于服务端资源及客户端版本。</p>
</main>
<script>
const $=id=>document.getElementById(id);
let state={keyword:"",group:"0",sort:"0",page:1,anchor:"",done:false,loading:false};
let selected=null,selectedMode="",modes=[];
$("current").textContent=${JSON.stringify(currentName)};
const currentId=${Number(currentId)};
let enabled=${enabled};
function renderToggle(){$("switchState").textContent=enabled?"已开启":"已关闭";$("toggle").textContent=enabled?"关闭开关":"开启开关";$("toggle").setAttribute("aria-pressed",String(enabled));}
renderToggle();
$("toggle").onclick=async()=>{const next=!enabled;try{const result=await request("toggle?enabled="+next,{method:"POST"});if(!result.ok)throw Error();enabled=next;renderToggle();if(!enabled){$("current").textContent="官方皮肤";alert("已关闭脚本换肤，并清除已保存的自定义主题。现在由 Bilibili 官方皮肤设置接管。");}else{alert("已开启脚本换肤。选择主题后生效。");}}catch(e){alert("开关设置失败，请重试。")}};
function request(path,options){return fetch("/bilibiliSuit/"+path,options).then(r=>r.json())}
function resetList(){state={keyword:$("keyword").value.trim(),group:$("group").value,sort:$("sort").value,page:1,anchor:"",done:false,loading:false};$("grid").textContent="";load();}
function addItem(item){const button=document.createElement("button");button.type="button";button.className="item";const img=document.createElement("img");img.loading="lazy";img.alt="";img.src=item.cover||"";const name=document.createElement("span");name.className="name";name.textContent=item.name;button.append(img,name);button.onclick=()=>choose(item);$("grid").append(button);}
async function load(){if(state.loading||state.done)return;state.loading=true;$("status").textContent="加载中…";$("more").disabled=true;try{let path;if(state.keyword){path="search?pn="+state.page+"&key_word="+encodeURIComponent(state.keyword);}else{path="list?group_id_v2="+state.group+"&sort_type="+state.sort+"&anchor_id="+encodeURIComponent(state.anchor);}const result=await request(path);if(!result.ok)throw Error("请求失败");for(const item of result.items||[])addItem(item);if(state.keyword){state.page++;state.done=!(result.items||[]).length;}else{state.anchor=result.anchor_id||"";state.done=!result.has_more||!state.anchor;} $("status").textContent=state.done?"没有更多主题":"";}catch(e){$("status").textContent="加载失败，请重试";}finally{state.loading=false;$("more").disabled=state.done;}}
async function choose(item){selected=item;selectedMode="";modes=[];$("modal").hidden=false;$("preview").textContent=item.name;$("modeBox").hidden=true;$("save").disabled=true;try{const result=await request("detail?item_id="+item.item_id);if(!result.ok)throw Error();modes=result.modes||[];if(modes.length===2){selectedMode=modes.includes("light")?"light":modes[0];$("modeBox").hidden=false;for(const button of $("modeBox").querySelectorAll("button"))button.setAttribute("aria-pressed",String(button.dataset.mode===selectedMode));}else{selectedMode=modes[0]||"";}$("save").disabled=false;}catch(e){$("preview").textContent="无法读取主题详情，请稍后重试";}}
$("modeBox").addEventListener("click",event=>{const button=event.target.closest("button[data-mode]");if(!button)return;selectedMode=button.dataset.mode;for(const item of $("modeBox").querySelectorAll("button"))item.setAttribute("aria-pressed",String(item===button));});
$("cancel").onclick=()=>{$("modal").hidden=true;selected=null;};
$("backdrop").onclick=()=>{$("modal").hidden=true;selected=null;};
document.addEventListener("keydown",event=>{if(event.key==="Escape"&&!$("modal").hidden){$("modal").hidden=true;selected=null;}});
$("save").onclick=async()=>{if(!selected)return;$("save").disabled=true;$("save").textContent="保存中…";try{const result=await request("select?item_id="+selected.item_id+(selectedMode?"&color_mode="+selectedMode:""),{method:"POST"});if(!result.ok)throw Error();$("current").textContent=result.name||selected.name;$("modal").hidden=true;selected=null;alert("主题已保存，返回哔哩哔哩刷新页面后生效。");}catch(e){alert("保存失败，请稍后重试。");}finally{$("save").disabled=false;$("save").textContent="确认换肤";}};
$("reset").onclick=async()=>{if(!confirm("确定清除已保存的自定义主题？"))return;try{const result=await request("reset",{method:"POST"});if(!result.ok)throw Error();$("current").textContent="默认皮肤";alert("已清除已保存的自定义主题，当前由官方皮肤设置接管。");}catch(e){alert("恢复失败。");}};
$("more").onclick=load;$("group").onchange=resetList;$("sort").onchange=resetList;let searchTimer;$("keyword").oninput=()=>{clearTimeout(searchTimer);searchTimer=setTimeout(resetList,350);};
load();
</script>
</body>
</html>`;
  return html;
}

function handleRequest() {
  let url;
  try {
    url = new URL(REQ_URL);
  } catch (error) {
    $done({});
    return;
  }
  const path = url.pathname;

  if (path === "/bilibiliSuit/" || path === "/bilibiliSuit") {
    reply(200, "text/html; charset=utf-8", renderPage());
    return;
  }

  if (path === "/bilibiliSuit/list") {
    const anchor = url.searchParams.get("anchor_id") || "";
    const group = url.searchParams.get("group_id_v2") || "0";
    const sort = url.searchParams.get("sort_type") || "0";
    if (!/^[0-8]$/.test(group) || !/^[0-2]$/.test(sort)) {
      reply(400, "application/json", JSON.stringify({ ok: false }));
      return;
    }
    const query = "/x/garb/vas/goods/list?anchor_id=" + encodeURIComponent(anchor) + "&ps=20&biz_type=1&group_id_v2=" + group + "&sort_type=" + sort;
    garbGet(query, body => {
      if (!body || body.code !== 0 || !body.data || !Array.isArray(body.data.list)) {
        reply(502, "application/json", JSON.stringify({ ok: false }));
        return;
      }
      reply(200, "application/json", JSON.stringify({
        ok: true,
        items: skinItems(body.data.list),
        anchor_id: body.data.anchor_id == null ? "" : String(body.data.anchor_id),
        has_more: body.data.has_more === true || Number(body.data.has_more) === 1
      }));
    });
    return;
  }

  if (path === "/bilibiliSuit/search") {
    const page = Math.max(1, Number(url.searchParams.get("pn")) || 1);
    const keyword = url.searchParams.get("key_word") || "";
    if (!keyword) {
      reply(200, "application/json", JSON.stringify({ ok: true, items: [] }));
      return;
    }
    garbGet("/x/garb/v2/mall/home/search?key_word=" + encodeURIComponent(keyword) + "&ps=20&pn=" + page, body => {
      if (!body || body.code !== 0 || !body.data) {
        reply(502, "application/json", JSON.stringify({ ok: false }));
        return;
      }
      reply(200, "application/json", JSON.stringify({ ok: true, items: skinItems(body.data.list) }));
    });
    return;
  }

  if (path === "/bilibiliSuit/detail") {
    const itemId = Number(url.searchParams.get("item_id"));
    if (!Number.isSafeInteger(itemId) || itemId <= 0) {
      reply(400, "application/json", JSON.stringify({ ok: false }));
      return;
    }
    garbGet("/x/garb/v2/mall/suit/detail?item_id=" + itemId, body => {
      const modes = body && body.code === 0 ? skinModes(body) : null;
      reply(modes ? 200 : 502, "application/json", JSON.stringify({ ok: !!modes, modes: modes || [] }));
    });
    return;
  }

  if (path === "/bilibiliSuit/select") {
    const itemId = Number(url.searchParams.get("item_id"));
    const mode = url.searchParams.get("color_mode");
    if (!Number.isSafeInteger(itemId) || itemId <= 0 || (mode && mode !== "light" && mode !== "dark")) {
      reply(400, "application/json", JSON.stringify({ ok: false }));
      return;
    }
    garbGet("/x/garb/v2/mall/suit/detail?item_id=" + itemId, body => {
      const skin = body && body.code === 0 ? assembleSkin(body, mode) : null;
      if (!skin || skin.item_id !== itemId) {
        reply(502, "application/json", JSON.stringify({ ok: false }));
        return;
      }
      const ok = saveSkin(skin);
      reply(ok ? 200 : 500, "application/json", JSON.stringify({ ok, name: skin.name, mode: skin.user_equip.data.color_mode }));
    });
    return;
  }

  if (path === "/bilibiliSuit/toggle") {
    const enabled = url.searchParams.get("enabled") === "true";
    const saved = saveEnabled(enabled);
    // 关闭脚本换肤时清除旧主题，避免以后重新开启时覆盖官方选择。
    const cleared = enabled ? true : $persistentStore.write(null, STORE_KEY) !== false;
    reply(saved && cleared ? 200 : 500, "application/json", JSON.stringify({ ok: saved && cleared, enabled }));
    return;
  }

  if (path === "/bilibiliSuit/reset") {
    const ok = $persistentStore.write(null, STORE_KEY) !== false;
    reply(ok ? 200 : 500, "application/json", JSON.stringify({ ok }));
    return;
  }

  $done({});
}

function applySkinResponse() {
  if (!scriptEnabled()) {
    $done({});
    return;
  }
  if (typeof BODY !== "string" || !BODY) {
    $done({});
    return;
  }
  try {
    const body = JSON.parse(BODY);
    if (!body || body.code !== 0 || !body.data || typeof body.data !== "object") {
      $done({});
      return;
    }
    const skin = readSkin();
    if (!skin) {
      $done({});
      return;
    }
    delete body.data.common_equip;
    body.data.user_equip = skin.user_equip;
    if (skin.load_equip) body.data.load_equip = skin.load_equip;
    $done({ body: JSON.stringify(body) });
  } catch (error) {
    log("Skin response rewrite failed; original response kept:", String(error));
    $done({});
  }
}

function addEntryResponse() {
  if (typeof BODY !== "string" || !BODY) {
    $done({});
    return;
  }
  try {
    const body = JSON.parse(BODY);
    const data = body && body.code === 0 && body.data;
    if (!data || !data.mall_home || typeof data.mall_home.uri !== "string") {
      $done({});
      return;
    }
    if (data.mall_home.uri === ENTRY_URI) {
      $done({});
      return;
    }
    data.mall_home.uri = ENTRY_URI;
    $done({ body: JSON.stringify(body) });
  } catch (error) {
    log("Mine page rewrite failed; original response kept:", String(error));
    $done({});
  }
}

try {
  const path = REQ_URL ? new URL(REQ_URL).pathname : "";
  if (path.startsWith("/bilibiliSuit/") || path === "/bilibiliSuit") handleRequest();
  else if (path === "/x/v2/account/mine") addEntryResponse();
  else if (path === "/x/resource/show/skin") applySkinResponse();
  else $done({});
} catch (error) {
  log("Unhandled error; original response kept:", error && error.stack ? error.stack : String(error));
  $done({});
}