import {
  state, parseCSV,
  ITEM_TYPE_LABELS, BUFF_CAT_META, BUFF_NATURE, BUFF_PLUGIN_TYPE, BUFF_TRIGGER_TYPE,
  BLOCK_TRIGGER_LABELS, BLOCK_MINE_TOOL, BLOCK_TOOL_LEVEL,
  MOB_TYPE_LABELS, MOB_ATK_TYPE,
  PARTICLE_TYPE_LABELS, PARTICLE_FX_TYPE, PARTICLE_PLAY_MODE, PARTICLE_PLAY_MODE_SHORT,
  SOUND_TYPE_LABELS, SKIN_TAG_LABELS
} from './common.js?v=20261231a';
function itemTypeLabel(raw) {
  if (raw === '') return '未分类';
  const num = Number(raw);
  if (ITEM_TYPE_LABELS[num] !== undefined) return ITEM_TYPE_LABELS[num];
  return '类型' + raw;
}
function parseItems(text) {
  const items = [];
  let rowIdx = 0;
  parseCSV(text, function (row) {
    rowIdx++;
    if (rowIdx <= 2) return;
    const id = (row[0] || '').trim();
    if (!id) return;
    const name = (row[1] || '').trim() || ('未命名道具 ' + id);
    const ql = parseInt(row[17], 10) || 0;
    const stackRaw = (row[47] || '').trim();
    items.push({
      id: id,
      name: name,
      lname: name.toLowerCase(),
      desc: row[36] || '',
      getway: row[37] || '',
      cat: itemTypeLabel((row[27] || '').trim()),
      ql: ql,
      stack: stackRaw === '' ? null : Number(stackRaw),
      ver: parseInt(row[33], 10) || 0
    });
  });
  state.items = items;
  state.itemById = new Map(items.map(function (it) { return [it.id, it]; }));
  const catCount = new Map();
  items.forEach(function (it) {
    catCount.set(it.cat, (catCount.get(it.cat) || 0) + 1);
  });
  const cats = Array.from(catCount, function (entry) {
    return { label: entry[0], count: entry[1] };
  });
  cats.sort(function (a, b) {
    if (a.label === '未分类') return 1;
    if (b.label === '未分类') return -1;
    return b.count - a.count || a.label.localeCompare(b.label, 'zh-CN');
  });
  state.itemCats = cats;
  const verCount = new Map();
  items.forEach(function (it) {
    if (it.ver > 0) verCount.set(it.ver, (verCount.get(it.ver) || 0) + 1);
  });
  state.itemVersions = Array.from(verCount, function (entry) {
    return { ver: entry[0], count: entry[1] };
  }).sort(function (a, b) { return b.ver - a.ver; });
}
function parseBuffs(text) {
  const buffs = [];
  let rowIdx = 0;
  parseCSV(text, function (row) {
    rowIdx++;
    if (rowIdx <= 2) return;
    const id = (row[0] || '').trim();
    if (!id) return;
    const name = (row[1] || '').trim() || ('未命名状态 ' + id);
    const level = parseInt(row[2], 10) || 0;
    const pluginRaw = (row[6] || '').trim();
    const triggerRaw = (row[7] || '').trim();
    const effects = [];
    for (let k = 0; k < 10; k++) {
      const eid = (row[8 + k * 2] || '').trim();
      if (eid) effects.push({ id: eid, val: (row[9 + k * 2] || '').trim() });
    }
    const continuousRaw = (row[33] || '').trim();
    const continuous = continuousRaw === '' ? null : (Number(continuousRaw) || 0);
    const priority = (row[34] || '').trim();
    const deathClear = (row[35] || '').trim();
    const attackClear = (row[36] || '').trim();
    const bruiseClear = (row[37] || '').trim();
    const typeRaw = (row[53] || '').trim();
    const natureNum = Number((row[54] || '').trim());
    const hide = (row[63] || '').trim();
    const note = (row[66] || '').trim();
    let cat;
    if (typeRaw === '0') cat = 'buff';
    else if (typeRaw === '1') cat = 'debuff';
    else if (typeRaw === '2') cat = 'special';
    else if (triggerRaw === '2') cat = 'buff';
    else if (triggerRaw === '1') cat = 'debuff';
    else if (triggerRaw === '3') cat = 'special';
    else cat = 'none';
    buffs.push({
      id: id,
      name: name,
      lname: name.toLowerCase(),
      level: level,
      desc: row[51] || '',
      cat: cat,
      natureLabel: (natureNum > 0 && BUFF_NATURE[natureNum]) ? BUFF_NATURE[natureNum] : '',
      continuous: continuous,
      priority: priority,
      deathClear: deathClear,
      attackClear: attackClear,
      bruiseClear: bruiseClear,
      hide: hide,
      note: note,
      effects: effects,
      pluginLabel: BUFF_PLUGIN_TYPE[pluginRaw] || '',
      triggerLabel: BUFF_TRIGGER_TYPE[triggerRaw] || ''
    });
  });
  state.buffs = buffs;
  state.buffById = new Map(buffs.map(function (b) { return [b.id, b]; }));
  const counts = { buff: 0, debuff: 0, special: 0, none: 0 };
  buffs.forEach(function (b) { counts[b.cat]++; });
  state.buffCats = ['buff', 'debuff', 'special', 'none']
    .filter(function (k) { return counts[k] > 0; })
    .map(function (k) { return { key: k, label: BUFF_CAT_META[k].label, count: counts[k] }; });
}
function buildCats(list, fallbackLabel) {
  const count = new Map();
  list.forEach(function (x) {
    const c = x.cat || fallbackLabel;
    count.set(c, (count.get(c) || 0) + 1);
  });
  const cats = Array.from(count, function (entry) { return { key: entry[0], label: entry[0], count: entry[1] }; });
  cats.sort(function (a, b) {
    const au = a.label === fallbackLabel, bu = b.label === fallbackLabel;
    if (au !== bu) return au ? 1 : -1;
    return b.count - a.count || a.label.localeCompare(b.label, 'zh-CN');
  });
  return cats;
}
function parseBlockDrop(idRaw, probRaw) {
  const id = (idRaw || '').trim();
  if (!id || id === '0') return null;
  const prob = Number((probRaw || '').trim());
  return { id: id, prob: (Number.isFinite(prob) && prob > 0) ? Math.min(prob / 100, 100) : 0 };
}
function parseBlocks(text) {
  const blocks = [];
  let rowIdx = 0;
  parseCSV(text, function (row) {
    rowIdx++;
    if (rowIdx <= 2) return;
    const id = (row[0] || '').trim();
    if (!id) return;
    const name = (row[1] || '').trim() || ('未命名方块 ' + id);
    const triggerRaw = (row[9] || '').trim();
    const mineRaw = (row[52] || '').trim();
    const levelRaw = (row[53] || '').trim();
    blocks.push({
      id: id,
      name: name,
      lname: name.toLowerCase(),
      cat: BLOCK_TRIGGER_LABELS[triggerRaw] || '未分类',
      hardness: (row[25] || '').trim(),
      antiExplode: (row[24] || '').trim(),
      light: Number((row[42] || '').trim()) || 0,
      mineTool: BLOCK_MINE_TOOL[mineRaw] || '',
      toolLevel: BLOCK_TOOL_LEVEL[levelRaw] || '',
      dropTool: parseBlockDrop(row[31], row[32]),
      dropTool2: parseBlockDrop(row[33], row[34]),
      dropHand: parseBlockDrop(row[35], row[36])
    });
  });
  state.blocks = blocks;
  state.blockById = new Map(blocks.map(function (b) { return [b.id, b]; }));
  state.blockCats = buildCats(blocks, '未分类');
}
function parseMobs(text) {
  const mobs = [];
  let rowIdx = 0;
  parseCSV(text, function (row) {
    rowIdx++;
    if (rowIdx <= 2) return;
    const id = (row[0] || '').trim();
    if (!id) return;
    const name = (row[1] || '').trim() || ('未命名生物 ' + id);
    const typeRaw = (row[19] || '').trim();
    const drops = [];
    [[82, 83, 84], [85, 86, 87], [88, 89, 90]].forEach(function (cols) {
      const did = (row[cols[0]] || '').trim();
      if (!did || did === '0') return;
      const odds = Number((row[cols[1]] || '').trim());
      const numRaw = (row[cols[2]] || '').trim();
      drops.push({
        id: did,
        num: numRaw === '' ? 1 : (Number(numRaw) || 1),
        prob: (Number.isFinite(odds) && odds > 0) ? Math.min(odds / 100, 100) : 0
      });
    });
    mobs.push({
      id: id,
      name: name,
      lname: name.toLowerCase(),
      cat: MOB_TYPE_LABELS[typeRaw] || '未分类',
      desc: row[7] || '',
      life: (row[26] || '').trim(),
      attack: (row[42] || '').trim(),
      atkType: MOB_ATK_TYPE[(row[41] || '').trim()] || '',
      armor: (row[31] || '').trim(),
      speed: (row[64] || '').trim(),
      exp: (row[93] || '').trim(),
      canTame: (row[100] || '').trim() === '1',
      canTalk: (row[104] || '').trim() === '1',
      drops: drops
    });
  });
  state.mobs = mobs;
  state.mobById = new Map(mobs.map(function (m) { return [m.id, m]; }));
  state.mobCats = buildCats(mobs, '未分类');
}
function parseParticles(text) {
  const list = [];
  let rowIdx = 0;
  parseCSV(text, function (row) {
    rowIdx++;
    if (rowIdx <= 2) return;
    const id = (row[0] || '').trim();
    if (!id) return;
    const name = (row[1] || '').trim() || ('未命名特效 ' + id);
    const modeRaw = (row[7] || '').trim();
    list.push({
      id: id,
      name: name,
      lname: name.toLowerCase(),
      cat: PARTICLE_TYPE_LABELS[(row[5] || '').trim()] || '未分类',
      fxType: PARTICLE_FX_TYPE[(row[6] || '').trim()] || '',
      playMode: PARTICLE_PLAY_MODE[modeRaw] || '',
      playShort: PARTICLE_PLAY_MODE_SHORT[modeRaw] || '',
      pluginOpen: (row[3] || '').trim() === '1',
      triggerOpen: (row[4] || '').trim() === '1',
      path: (row[9] || '').trim(),
      sound: (row[10] || '').trim(),
      icon: (row[11] || '').trim()
    });
  });
  state.particles = list;
  state.particleById = new Map(list.map(function (p) { return [p.id, p]; }));
  state.particleCats = buildCats(list, '未分类');
}
function parseSounds(text) {
  const list = [];
  let rowIdx = 0;
  parseCSV(text, function (row) {
    rowIdx++;
    if (rowIdx <= 2) return;
    const id = (row[0] || '').trim();
    if (!id) return;
    const name = (row[1] || '').trim() || ('未命名音效 ' + id);
    const durRaw = (row[8] || '').trim();
    const dur = durRaw === '' ? null : Number(durRaw);
    list.push({
      id: id,
      name: name,
      lname: name.toLowerCase(),
      cat: SOUND_TYPE_LABELS[(row[5] || '').trim()] || '未分类',
      path: (row[6] || '').trim(),
      duration: (dur === null || Number.isNaN(dur)) ? null : dur,
      pluginOpen: (row[3] || '').trim() === '1',
      triggerOpen: (row[4] || '').trim() === '1'
    });
  });
  state.sounds = list;
  state.soundById = new Map(list.map(function (s) { return [s.id, s]; }));
  state.soundCats = buildCats(list, '未分类');
}
function parseTalk(text) {
  const list = [];
  const ranges = [];
  let rowIdx = 0;
  parseCSV(text, function (row) {
    rowIdx++;
    if (rowIdx <= 2) return;
    const id = (row[0] || '').trim();
    const desc = (row[2] || '').trim();
    if (!id) return;
    const range = id.match(/^(\d+)-(\d+)$/);
    if (range) {
      if (desc) ranges.push({ from: Number(range[1]), to: Number(range[2]), name: desc });
      return;
    }
    if (!/^\d+$/.test(id) || !desc) return;
    list.push({ id: id, text: desc });
  });
  ranges.sort(function (a, b) { return a.from - b.from; });
  list.forEach(function (t) {
    const n = Number(t.id);
    let cat = '通用互动';
    for (let i = 0; i < ranges.length; i++) {
      if (n >= ranges[i].from && n <= ranges[i].to) { cat = ranges[i].name || '其他'; break; }
    }
    t.cat = cat;
    t.lname = (cat + ' ' + t.text).toLowerCase();
  });
  state.talk = list;
  state.talkById = new Map(list.map(function (t) { return [t.id, t]; }));
  state.talkCats = buildCats(list, '其他');
}
function parseRoleskins(text) {
  const info = new Map();
  const rows = [];
  const seen = new Set();
  let rowIdx = 0;
  parseCSV(text, function (row) {
    rowIdx++;
    if (rowIdx <= 2) return;
    const id = (row[0] || '').trim();
    if (!id) return;
    const model = (row[2] || '').trim();
    if (!model) return;
    const name = (row[1] || '').trim() || ('皮肤 ' + model);
    if (/版本过低/.test(name)) return;
    const dedupeKey = model + '|' + name;
    if (seen.has(dedupeKey)) return;
    seen.add(dedupeKey);
    const tagRaw = (row[27] || '').trim();
    const features = [];
    for (let k = 0; k < 6; k++) {
      const d = (row[40 + k * 3] || '').trim();
      if (d) features.push(d);
    }
    const meta = {
      rowId: id,
      model: model,
      name: name,
      desc: row[24] || '',
      tag: SKIN_TAG_LABELS[tagRaw] || '',
      features: features
    };
    if (!info.has(model)) info.set(model, []);
    info.get(model).push(meta);
    rows.push(meta);
  });
  state.skinInfoByModel = info;
  state.skinRows = rows;
  state.skins = [];
  state.skinByKey = new Map();
  state.skinImgsByModel = new Map();
  state.skinCats = [];
}
const SKIN_ASSET_BASE = 'https://hhgzs-hhbh.github.io/-/api/skin/';
function parseSkinPng(text) {
  let data;
  try { data = JSON.parse(text); } catch (e) { throw new Error('皮肤立绘清单 JSON 解析失败'); }
  const filesByModel = new Map();
  Object.keys(data).forEach(function (group) {
    const obj = data[group] || {};
    Object.keys(obj).sort(function (a, b) { return Number(a) - Number(b); }).forEach(function (idx) {
      const file = String(obj[idx] || '').trim();
      if (!file) return;
      const model = file.replace(/\.png$/i, '').split('_')[0];
      if (!filesByModel.has(model)) filesByModel.set(model, []);
      filesByModel.get(model).push({ group: group, file: file });
    });
  });
  const rows = state.skinRows || [];
  const rowsByModel = new Map();
  rows.forEach(function (r) {
    if (!rowsByModel.has(r.model)) rowsByModel.set(r.model, []);
    rowsByModel.get(r.model).push(r);
  });
  const list = [];
  const byModel = new Map();
  const usedKeys = new Set();
  function pushEntry(entry) {
    list.push(entry);
    if (!byModel.has(entry.model)) byModel.set(entry.model, []);
    byModel.get(entry.model).push(entry);
  }
  function makeEntry(meta, fileInfo, variant) {
    let key = meta.model;
    if (variant) key = meta.model + '-v' + variant.replace(/\D/g, '');
    if (usedKeys.has(key)) key = key + '-' + meta.rowId;
    usedKeys.add(key);
    return {
      key: key,
      id: meta.model,
      idNum: Number(meta.rowId) || 0,
      model: meta.model,
      name: meta.name,
      lname: meta.name.toLowerCase(),
      desc: meta.desc,
      tag: meta.tag,
      features: meta.features || [],
      variant: variant || '',
      group: fileInfo ? fileInfo.group : '',
      file: fileInfo ? fileInfo.file : '',
      url: fileInfo ? SKIN_ASSET_BASE + fileInfo.group + '/' + encodeURIComponent(fileInfo.file) : ''
    };
  }
  rows.forEach(function (meta) {
    const model = meta.model;
    const files = filesByModel.get(model) || [];
    const sameModelRows = rowsByModel.get(model) || [];
    if (!files.length) {
      pushEntry(makeEntry(meta, null, ''));
      return;
    }
    if (sameModelRows.length > 1 && sameModelRows.length === files.length) {
      const order = sameModelRows.indexOf(meta);
      pushEntry(makeEntry(meta, files[order], files.length > 1 ? ('形态 ' + (order + 1)) : ''));
      return;
    }
    pushEntry(makeEntry(meta, files[0], files.length > 1 ? '形态 1' : ''));
    for (let i = 1; i < files.length; i++) {
      pushEntry(makeEntry(meta, files[i], '形态 ' + (i + 1)));
    }
  });
  state.skins = list;
  state.skinByKey = new Map(list.map(function (s) { return [s.key, s]; }));
  state.skinImgsByModel = byModel;
  const counts = new Map();
  list.forEach(function (s) { const c = s.tag || '普通'; counts.set(c, (counts.get(c) || 0) + 1); });
  state.skinCats = ['典藏', '限时', '特惠', '普通']
    .filter(function (k) { return counts.has(k); })
    .map(function (k) { return { key: k, label: k, count: counts.get(k) }; });
}
const MATERIAL_LIST_URL = 'https://hhgzs-hhbh.github.io/-/wiki/png/list.json';
const MATERIAL_BASE_URL = 'https://hhgzs-hhbh.github.io/-/wiki/png/';
function naturalNum(str) {
  const m = String(str).match(/\d+/);
  return m ? parseInt(m[0], 10) : Infinity;
}
function parseMaterials(text) {
  let data;
  try { data = JSON.parse(text); } catch (e) { throw new Error('素材清单 list.json 不是合法的 JSON'); }
  if (!data || typeof data !== 'object') throw new Error('素材清单 list.json 内容为空');
  if (data.retcode !== undefined && data.retcode !== 0) {
    throw new Error('素材清单返回异常：' + (data.message || ('retcode ' + data.retcode)));
  }
  let source = data;
  if (data.data && typeof data.data === 'object' && !Array.isArray(data.data)) source = data.data;
  const ROOT_NAME = '迷你世界素材库';
  const LIB_NAME = '迷你世界吧唧屋';
  const entries = [];
  function walkFolder(name, obj, parentPath, parentRel) {
    const folderPath = parentPath ? parentPath + '/' + name : name;
    const isLibrary = !parentPath;
    const rel = parentRel ? (parentRel + '/' + name) : (isLibrary ? '' : name);
    const node = { type: 'folder', name: name, path: folderPath, rel: rel, children: [], files: [], count: 0 };
    const seenFiles = new Set();
    Object.keys(obj || {}).forEach(function (k) {
      if (isLibrary && (k === 'retcode' || k === 'message')) return;
      const v = obj[k];
      if (v && typeof v === 'object' && !Array.isArray(v)) {
        const sub = walkFolder(k, v, folderPath, rel);
        if (sub.count > 0) node.children.push(sub);
      } else if (typeof v === 'string' && v.trim()) {
        const file = v.trim();
        if (seenFiles.has(file)) return;
        seenFiles.add(file);
        const entry = {
          key: folderPath + '/' + file,
          lib: LIB_NAME,
          folder: rel,
          folderPath: folderPath,
          file: file,
          lname: file.toLowerCase(),
          url: MATERIAL_BASE_URL + rel.split('/').map(encodeURIComponent).join('/') + '/' + encodeURIComponent(file)
        };
        node.files.push(entry);
        entries.push(entry);
      }
    });
    node.children.sort(function (a, b) {
      const na = naturalNum(a.name);
      const nb = naturalNum(b.name);
      if (na !== nb) return na - nb;
      return a.name.localeCompare(b.name, 'zh-CN', { numeric: true });
    });
    node.files.sort(function (a, b) {
      const na = parseInt(a.file, 10);
      const nb = parseInt(b.file, 10);
      if (!isNaN(na) && !isNaN(nb) && na !== nb) return na - nb;
      return a.file.localeCompare(b.file, 'zh-CN', { numeric: true });
    });
    node.count = node.files.length + node.children.reduce(function (sum, c) { return sum + c.count; }, 0);
    return node;
  }
  const library = walkFolder(LIB_NAME, source, '', '');
  if (!library.count) throw new Error('素材清单里没有找到任何素材文件');
  const root = {
    type: 'folder',
    name: ROOT_NAME,
    path: '',
    rel: '',
    children: [library],
    files: [],
    count: library.count
  };
  state.materials = entries;
  state.materialTree = root;
  state.materialFolders = root.children;
}
const DATASET_FILES = {
  items: 'csv/itemdef.csv',
  buffs: 'csv/buffdef.csv',
  blocks: 'csv/blockdef.csv',
  mobs: 'csv/monster.csv',
  particles: 'csv/particles.csv',
  sounds: 'csv/sound.csv',
  talk: 'csv/bubblechatstr.csv',
  skins: 'csv/roleskin.csv',
  skinPng: 'https://hhgzs-hhbh.github.io/-/api/skin/png.json',
  materialList: 'https://hhgzs-hhbh.github.io/-/wiki/png/list.json'
};
const PARSERS = {
  items: parseItems,
  buffs: parseBuffs,
  blocks: parseBlocks,
  mobs: parseMobs,
  particles: parseParticles,
  sounds: parseSounds,
  talk: parseTalk,
  skins: parseRoleskins,
  skinPng: parseSkinPng,
  materialList: parseMaterials
};
export const PAGE_DATASETS = {
  home: ['items', 'buffs', 'blocks', 'mobs', 'particles', 'sounds', 'talk'],
  items: ['items'],
  buffs: ['buffs'],
  blocks: ['blocks', 'items'],
  mobs: ['mobs', 'items'],
  particles: ['particles'],
  sounds: ['sounds'],
  talk: ['talk', 'items'],
  skins: ['skins', 'skinPng'],
  materials: ['materialList'],
  search: ['items', 'buffs', 'blocks', 'mobs', 'particles', 'sounds', 'talk', 'skins', 'skinPng']
};
async function fetchText(url) {
  const res = await fetch(url, { cache: 'no-cache' });
  if (!res.ok) throw new Error(url + ' 加载失败（HTTP ' + res.status + '）');
  return res.text();
}
const RECIPE_CAT_LABELS = { 0: '常用', 1: '战斗', 2: '生产', 4: '建筑', 6: '机械', 7: '食谱', 8: '烹饪台' };
function parseTools(text) {
  const map = new Map();
  let rowIdx = 0;
  parseCSV(text, function (row) {
    rowIdx++;
    if (rowIdx <= 2) return;
    const id = (row[0] || '').trim();
    if (!id) return;
    map.set(id, {
      attack: Number((row[11] || '').trim()) || 0,
      defense: Number((row[13] || '').trim()) || 0,
      rangeDefense: Number((row[15] || '').trim()) || 0,
      magicDefense: Number((row[17] || '').trim()) || 0
    });
  });
  state.toolById = map;
}
function parseGuns(text) {
  const map = new Map();
  let rowIdx = 0;
  parseCSV(text, function (row) {
    rowIdx++;
    if (rowIdx <= 2) return;
    const id = (row[0] || '').trim();
    if (!id) return;
    map.set(id, { attack: Number((row[3] || '').trim()) || 0 });
  });
  state.gunById = map;
}
function parseRecipes(text) {
  const map = new Map();
  let rowIdx = 0;
  parseCSV(text, function (row) {
    rowIdx++;
    if (rowIdx <= 2) return;
    const resultId = (row[2] || '').trim();
    if (!/^\d+$/.test(resultId)) return;
    const merged = new Map();
    for (let k = 0; k < 9; k++) {
      const mid = (row[20 + k * 3] || '').trim();
      if (!/^\d+$/.test(mid) || mid === '0') continue;
      const cntRaw = (row[21 + k * 3] || '').trim();
      const cnt = Number(cntRaw);
      const add = (cntRaw !== '' && Number.isFinite(cnt) && cnt > 0) ? cnt : 1;
      const prev = merged.get(mid);
      if (prev) prev.count += add;
      else merged.set(mid, { id: mid, count: add });
    }
    if (!merged.size) return;
    const resultCountRaw = (row[12] || '').trim();
    const resultCount = resultCountRaw === '' ? 1 : (Number(resultCountRaw) || 1);
    const typeRaw = (row[5] || '').trim();
    const cats = (typeRaw.match(/\d+/g) || [])
      .map(function (n) { return RECIPE_CAT_LABELS[Number(n)]; })
      .filter(Boolean);
    const list = map.get(resultId) || [];
    list.push({
      mats: Array.from(merged.values()),
      resultCount: resultCount,
      tableId: (row[18] || '').trim(),
      exp: Number((row[13] || '').trim()) || 0,
      level: Number((row[14] || '').trim()) || 0,
      cook: Number((row[19] || '').trim()) || 0,
      cats: cats
    });
    map.set(resultId, list);
  });
  state.recipeByItem = map;
}
let extrasPromise = null;
export function ensureItemExtras() {
  if (state.extrasLoaded) return Promise.resolve();
  if (extrasPromise) return extrasPromise;
  const files = ['csv/tooldef.csv', 'csv/gundef.csv', 'csv/crafting.csv'];
  const parsers = [parseTools, parseGuns, parseRecipes];
  extrasPromise = Promise.allSettled(files.map(function (f) { return fetchText(f); }))
    .then(function (results) {
      results.forEach(function (res, i) {
        if (res.status === 'fulfilled') {
          try { parsers[i](res.value); }
          catch (err) { console.error(files[i] + ' 解析失败', err); }
        } else {
          console.warn(files[i] + ' 加载失败', res.reason);
        }
      });
      state.extrasLoaded = true;
    });
  return extrasPromise;
}
export async function loadData(page, onDone) {
  const need = PAGE_DATASETS[page] || ['items'];
  const results = await Promise.allSettled(need.map(function (key) {
    return fetchText(DATASET_FILES[key]);
  }));
  results.forEach(function (res, i) {
    const key = need[i];
    if (res.status === 'fulfilled') {
      try {
        PARSERS[key](res.value);
      } catch (err) {
        console.error(DATASET_FILES[key] + ' 解析失败', err);
        state.errors[key] = err;
      }
    } else {
      console.warn(DATASET_FILES[key] + ' 加载失败', res.reason);
      state.errors[key] = res.reason || new Error(DATASET_FILES[key] + ' 加载失败');
    }
  });
  state.dataReady = true;
  if (onDone) onDone();
}
