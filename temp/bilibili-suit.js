/*
 * Bilibili Suit Manager
 * One source file for Loon and Quantumult X (pink client only).
 * Features: suit/loading extraction, deduplication, append/replace, manual selection,
 * scheduled rotation, JSON response application, optional Protobuf player-icon replacement.
 * The player-icon payload must be supplied as JSON through PI_DATA; it is not extracted
 * from the suit-detail endpoint because that endpoint does not contain player_icon.
 */

const AG = typeof $loon !== "undefined";
const AQ = typeof $task !== "undefined";
const AR = AG && typeof $argument === "object" && $argument !== null ? $argument : {};

// Loon reads AR[k]; Quantumult X uses DF[k].
const DF = {
  LO: true, // logging
  AP: false, // append extracted suits instead of replacing them
  EL: true, // extract loading animations
  SM: "manual", // manual | auto
  SN: 1, // manual suit number
  SR: "1,2,3", // suit rotation order
  LM: "manual", // manual | auto
  LN: 1, // manual loading number
  LR: "1,2", // loading rotation order
  PI: false, // enable player-icon replacement
  PI_DATA: "" // JSON object containing url1/hash1/url2/hash2/drag_left_png/middle_png/drag_right_png
};
const CFG = Object.fromEntries(Object.keys(DF).map(k => [k, AG ? (AR[k] ?? DF[k]) : DF[k]]));
const STORE = "BiliBiliSuit.Data";
const STATE_STORE = "BiliBiliSuit.State";
const URL = typeof $request !== "undefined" && $request ? String($request.url || "") : "";
const BODY = typeof $response !== "undefined" && $response ? $response.body : undefined;
const JOB = getJob();

function log(...args) {
  if (CFG.LO) console.log("[BiliSuit]", ...args);
}

function notify(title, message) {
  if (AG && typeof $notification !== "undefined") $notification.post(title, "Bilibili 装扮", message);
  else if (AQ && typeof $notify !== "undefined") $notify(title, "Bilibili 装扮", message);
}

function readStore(key) {
  return AG ? $persistentStore.read(key) : AQ ? $prefs.valueForKey(key) : null;
}

function writeStore(value, key) {
  return AG ? $persistentStore.write(value, key) : AQ ? $prefs.setValueForKey(value, key) : false;
}

function getData() {
  const raw = readStore(STORE);
  const stateRaw = readStore(STATE_STORE);
  let state = null;
  if (stateRaw) {
    try { state = JSON.parse(stateRaw); } catch (e) { log("Stored rotation state is invalid; defaults used."); }
  }
  if (!raw) {
    const data = emptyData();
    data.state = normalizeState(state);
    return data;
  }
  try {
    const data = JSON.parse(raw);
    if (!data || typeof data !== "object") return null;
    return {
      version: 1,
      suits: Array.isArray(data.suits) ? data.suits : [],
      loading: Array.isArray(data.loading) ? data.loading : [],
      playerIcon: data.playerIcon && typeof data.playerIcon === "object" ? data.playerIcon : {},
      state: normalizeState(state || data.state)
    };
  } catch (e) {
    log("Stored data is invalid; refusing to overwrite it.", String(e));
    return null;
  }
}

function emptyData() {
  return {
    version: 1,
    suits: [],
    loading: [],
    playerIcon: {},
    state: {
      pink: { suitIndex: 0, loadingIndex: 0, suitNumber: 1, loadingNumber: 1, suitRun: 0, loadingRun: 0 }
    }
  };
}

function normalizeState(state) {
  const base = emptyData().state;
  for (const type of ["pink"]) {
    const src = state && state[type] && typeof state[type] === "object" ? state[type] : {};
    for (const key of Object.keys(base[type])) {
      const value = Number(src[key]);
      base[type][key] = Number.isInteger(value) && value >= 0 ? value : base[type][key];
    }
  }
  return base;
}

function saveData(data) {
  const stored = {
    version: 1,
    suits: data.suits,
    loading: data.loading,
    playerIcon: data.playerIcon
  };
  const ok = writeStore(JSON.stringify(stored), STORE);
  if (!ok) log("Persistent data write failed.");
  return ok;
}

function saveState(data) {
  const ok = writeStore(JSON.stringify(data.state), STATE_STORE);
  if (!ok) log("Rotation state write failed.");
  return ok;
}

function getJob() {
  if (AG && typeof $script !== "undefined" && $script.name) {
    const name = String($script.name).toLowerCase();
    if (name.includes("rotate-suit")) return "rotate-suit";
    if (name.includes("rotate-loading")) return "rotate-loading";
    return "http";
  }
  if (AQ && typeof $environment !== "undefined") {
    const vars = $environment.variables || {};
    if (vars.job) return String(vars.job);
    const source = String($environment.sourcePath || "");
    const hash = source.split("#")[1] || "";
    const params = new URLSearchParams(hash.replace(/^&/, ""));
    return params.get("job") || "http";
  }
  return "http";
}

function parseList(value) {
  if (Array.isArray(value)) return value.map(Number).filter(n => Number.isInteger(n) && n > 0);
  return String(value || "").split(/[,，]/).map(v => Number(v.trim())).filter(n => Number.isInteger(n) && n > 0);
}

function mapSuit(item) {
  const p = item && item.properties && typeof item.properties === "object" ? item.properties : {};
  if (!item || !Number.isInteger(Number(item.item_id)) || !p.package_url) return null;
  return {
    id: Number(item.item_id),
    name: String(item.name || ""),
    preview: String(p.image_preview || ""),
    ver: p.ver ?? "",
    package_url: String(p.package_url),
    package_md5: String(p.package_md5 || ""),
    data: {
      color_mode: p.color_mode || "light",
      color: p.color || "",
      color_second_page: p.color_second_page || "",
      side_bg_color: p.side_bg_color || "",
      tail_color: p.tail_color || "",
      tail_color_selected: p.tail_color_selected || "",
      tail_icon_ani: p.tail_icon_ani === "true" || p.tail_icon_ani === true,
      tail_icon_ani_mode: p.tail_icon_ani_mode || "once",
      head_myself_mp4_play: p.head_myself_mp4_play || "",
      pub_btn_shade_color_top: p.pub_btn_shade_color_top || "",
      pub_btn_shade_color_bottom: p.pub_btn_shade_color_bottom || "",
      pub_btn_plus_color: p.pub_btn_plus_color || "",
      tail_icon_mode: p.tail_icon_mode || "img"
    }
  };
}

function mapLoading(item) {
  const p = item && item.properties && typeof item.properties === "object" ? item.properties : {};
  if (!item || !Number.isInteger(Number(item.item_id)) || !p.loading_url) return null;
  return {
    id: Number(item.item_id),
    name: String(item.name || ""),
    ver: p.ver ?? "",
    loading_url: String(p.loading_url)
  };
}

function mergeById(oldList, newList) {
  const map = new Map(oldList.map(item => [item.id, item]));
  for (const item of newList) map.set(item.id, item);
  return Array.from(map.values());
}

function extractSuit(data) {
  const suitItems = data && data.suit_items;
  if (!suitItems || !Array.isArray(suitItems.skin) || !suitItems.skin.length) {
    log("Suit response has no valid suit_items.skin; old data kept.");
    return;
  }
  const current = getData();
  if (!current) return;
  const suits = suitItems.skin.map(mapSuit).filter(Boolean);
  if (!suits.length) {
    log("No valid skin item found; old data kept.");
    notify("主题提取失败", "响应中没有可用的主题字段，原数据未修改");
    return;
  }
  current.suits = CFG.AP ? mergeById(current.suits, suits) : suits;
  let loadingCount = 0;
  if (CFG.EL && Array.isArray(suitItems.loading) && suitItems.loading.length) {
    const loading = suitItems.loading.map(mapLoading).filter(Boolean);
    if (loading.length) {
      current.loading = CFG.AP ? mergeById(current.loading, loading) : loading;
      loadingCount = loading.length;
    }
  }
  if (!saveData(current)) {
    notify("装扮保存失败", "持久化写入失败，旧数据可能仍然保留");
    return;
  }
  const summary = makeSummary(current);
  notify("装扮提取成功", `主题 ${suits.length} 套；本次加载动画 ${loadingCount} 个\n${summary}`);
  log("Extracted", suits.length, "suits and", loadingCount, "loading animations.");
}

function makeSummary(data) {
  const suits = data.suits.map((item, i) => `${i + 1}. ${item.name} (${item.id})`).join("\n");
  const loading = data.loading.map((item, i) => `${i + 1}. ${item.name} (${item.id})`).join("\n");
  return `主题：\n${suits || "无"}\n加载动画：\n${loading || "无"}`;
}

function clientType() {
  return "pink";
}

function selectedItem(list, mode, manualNumber, stateNumber) {
  if (!Array.isArray(list) || !list.length) return null;
  const number = mode === "auto" ? stateNumber : Number(manualNumber);
  if (!Number.isInteger(number) || number < 1 || number > list.length) return null;
  return list[number - 1];
}

function applySuit(body) {
  let obj;
  try { obj = JSON.parse(body); } catch (e) { log("Invalid skin JSON", String(e)); return null; }
  if (!obj || !obj.data || typeof obj.data !== "object") return null;
  const stored = getData();
  if (!stored) return null;
  const type = clientType();
  const state = stored.state[type];
  const suit = selectedItem(stored.suits, String(CFG.SM), CFG.SN, state.suitNumber);
  const loading = selectedItem(stored.loading, String(CFG.LM), CFG.LN, state.loadingNumber);
  delete obj.data.common_equip;
  if (suit) obj.data.user_equip = suit;
  if (loading) obj.data.load_equip = loading;
  log("Applied", type, "suit", suit ? suit.id : "unchanged", "loading", loading ? loading.id : "unchanged");
  return JSON.stringify(obj);
}

function rotate(kind) {
  const data = getData();
  if (!data) return;
  const isSuit = kind === "suit";
  const mode = isSuit ? String(CFG.SM) : String(CFG.LM);
  const list = isSuit ? data.suits : data.loading;
  const order = isSuit ? parseList(CFG.SR) : parseList(CFG.LR);
  if (mode !== "auto" || !list.length) {
    log("Rotation skipped", kind, "mode/list not ready");
    return;
  }
  const client = "pink";
  const valid = order.filter(n => n <= list.length);
  if (!valid.length) {
    log("Rotation skipped", kind, client, "has no valid index");
    return;
  }
  {
    const state = data.state[client];
    const indexKey = isSuit ? "suitIndex" : "loadingIndex";
    const numberKey = isSuit ? "suitNumber" : "loadingNumber";
    const runKey = isSuit ? "suitRun" : "loadingRun";
    const index = state[indexKey] % valid.length;
    state[numberKey] = valid[index];
    state[indexKey] = (index + 1) % valid.length;
    state[runKey] = Date.now();
    log("Rotated", client, kind, "to", state[numberKey]);
  }
  if (saveState(data)) notify("装扮轮换", `${kind === "suit" ? "主题" : "加载动画"}轮换状态已更新`);
}

function getBytes() {
  if (AG) return $response && $response.body instanceof Uint8Array ? $response.body : null;
  if (AQ && $response && $response.bodyBytes) return new Uint8Array($response.bodyBytes);
  return null;
}

function setBytes(bytes) {
  if (AG) $done({ body: bytes });
  else $done({ bodyBytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) });
}

function readVarint(bytes, state) {
  let value = 0n;
  let shift = 0n;
  while (state.pos < bytes.length) {
    const byte = bytes[state.pos++];
    value |= BigInt(byte & 127) << shift;
    if (!(byte & 128)) return value;
    shift += 7n;
    if (shift > 63n) throw new Error("Invalid protobuf varint");
  }
  throw new Error("Unexpected end of protobuf varint");
}

function writeVarint(value) {
  let n = BigInt(value);
  const out = [];
  while (n > 127n) {
    out.push(Number(n & 127n) | 128);
    n >>= 7n;
  }
  out.push(Number(n));
  return Uint8Array.from(out);
}

function parseFields(bytes) {
  const fields = [];
  const state = { pos: 0 };
  while (state.pos < bytes.length) {
    const start = state.pos;
    const tag = Number(readVarint(bytes, state));
    const no = tag >>> 3;
    const wt = tag & 7;
    if (!no) throw new Error("Invalid protobuf field number");
    let value;
    if (wt === 0) value = readVarint(bytes, state);
    else if (wt === 1) { value = bytes.slice(state.pos, state.pos + 8); state.pos += 8; }
    else if (wt === 2) {
      const length = Number(readVarint(bytes, state));
      if (length < 0 || state.pos + length > bytes.length) throw new Error("Invalid protobuf length");
      value = bytes.slice(state.pos, state.pos + length);
      state.pos += length;
    } else if (wt === 5) { value = bytes.slice(state.pos, state.pos + 4); state.pos += 4; }
    else throw new Error(`Unsupported protobuf wire type: ${wt}`);
    if (state.pos > bytes.length) throw new Error("Truncated protobuf field");
    fields.push({ no, wt, value, raw: bytes.slice(start, state.pos) });
  }
  return fields;
}

function serializeFields(fields) {
  const parts = [];
  let size = 0;
  for (const field of fields) {
    let raw = field.raw;
    if (!raw) {
      const tag = writeVarint((BigInt(field.no) << 3n) | BigInt(field.wt));
      const value = field.wt === 0 ? writeVarint(field.value) : field.wt === 2 ? concat([writeVarint(field.value.length), field.value]) : field.value;
      raw = concat([tag, value]);
    }
    parts.push(raw);
    size += raw.length;
  }
  return concat(parts, size);
}

function concat(parts, size) {
  if (size === undefined) size = parts.reduce((n, part) => n + part.length, 0);
  const out = new Uint8Array(size);
  let pos = 0;
  for (const part of parts) { out.set(part, pos); pos += part.length; }
  return out;
}

function editMessage(fields, no, edit) {
  let changed = false;
  const out = fields.map(field => {
    if (field.no !== no || field.wt !== 2) return field;
    const nested = parseFields(field.value);
    const next = edit(nested);
    if (next === nested) return field;
    changed = true;
    return { no, wt: 2, value: serializeFields(next) };
  });
  return changed ? out : fields;
}

function removeField(fields, no) {
  const out = fields.filter(field => field.no !== no);
  return out.length === fields.length ? fields : out;
}

function playerIconFields() {
  let icon = {};
  try {
    if (CFG.PI_DATA) icon = JSON.parse(String(CFG.PI_DATA));
    else {
      const data = getData();
      icon = data && data.playerIcon ? data.playerIcon : {};
    }
  } catch (e) { log("Invalid PI_DATA JSON", String(e)); return null; }
  const keys = ["url1", "hash1", "url2", "hash2", "drag_left_png", "middle_png", "drag_right_png"];
  const encoder = new TextEncoder();
  const fields = [];
  keys.forEach((key, index) => {
    if (typeof icon[key] === "string" && icon[key]) fields.push({ no: index + 1, wt: 2, value: encoder.encode(icon[key]) });
  });
  return fields.length ? fields : null;
}

function applyPlayerIcon() {
  if (!CFG.PI) return false;
  const bytes = getBytes();
  if (!bytes || bytes.length < 5) return false;
  const url = URL;
  const match = url.match(/\/(bilibili\.app\.(?:view\.v1\.View|viewunite\.v1\.View))\/(View)(?:\?|$)/);
  if (!match) return false;
  const icon = playerIconFields();
  if (!icon) return false;
  try {
    const compressed = bytes[0] === 1;
    const frameLength = (bytes[1] * 0x1000000) + (bytes[2] << 16) + (bytes[3] << 8) + bytes[4];
    if (frameLength !== bytes.length - 5) throw new Error("Invalid gRPC frame length");
    let payload = bytes.slice(5);
    if (compressed) {
      if (!AG || typeof $utils === "undefined" || typeof $utils.ungzip !== "function" || typeof $utils.gzip !== "function") {
        log("Compressed gRPC frame is not supported by this runtime; original body kept.");
        return false;
      }
      payload = $utils.ungzip(payload);
    }
    let fields = parseFields(payload);
    if (match[1] === "bilibili.app.view.v1.View") {
      fields = removeField(fields, 20);
      fields.push({ no: 20, wt: 2, value: serializeFields(icon) });
    } else {
      fields = editMessage(fields, 1, viewBase => editMessage(viewBase, 5, config => {
        const next = removeField(config, 2);
        next.push({ no: 2, wt: 2, value: serializeFields(icon) });
        return next;
      }));
    }
    let payloadOut = serializeFields(fields);
    if (compressed) payloadOut = $utils.gzip(payloadOut);
    const header = bytes.slice(0, 5);
    const len = payloadOut.length;
    header[1] = (len >>> 24) & 255;
    header[2] = (len >>> 16) & 255;
    header[3] = (len >>> 8) & 255;
    header[4] = len & 255;
    setBytes(concat([header, payloadOut]));
    return true;
  } catch (e) {
    log("Player-icon protobuf rewrite failed; original body kept.", String(e));
    return false;
  }
}

function finish(body) {
  if (AG) $done(body === null ? {} : { body });
  else $done(body === null ? {} : { body });
}

try {
  if (JOB === "rotate-suit") {
    rotate("suit");
    $done();
  } else if (JOB === "rotate-loading") {
    rotate("loading");
    $done();
  } else if (URL.includes("/x/garb/v2/mall/suit/detail")) {
    if (typeof BODY === "string" && BODY) {
      const obj = JSON.parse(BODY);
      if (obj && obj.code === 0 && obj.data) extractSuit(obj.data);
      else log("Suit detail response code is not zero; ignored.");
    }
    $done({});
  } else if (URL.includes("/x/resource/show/skin")) {
    if (typeof BODY === "string" && BODY) {
      const next = applySuit(BODY);
      finish(next);
    } else $done({});
  } else if (CFG.PI && applyPlayerIcon()) {
    // applyPlayerIcon calls $done with the binary body.
  } else {
    $done({});
  }
} catch (e) {
  log("Unhandled error; original response kept.", e && e.stack ? e.stack : String(e));
  $done({});
}