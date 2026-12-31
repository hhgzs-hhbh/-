export const TYPE_ITEM = {0:'其他',1:'方块',2:'杂物',3:'工具',4:'一组物品',5:'怪物',6:'账号物品',7:'弓',8:'投掷物',9:'装备',10:'枪械',11:'食物',12:'工具+投掷物',13:'工具+食物',14:'方块+食物',15:'其他',16:'机械',17:'地图通行证',18:'乐器',19:'喷漆贴图',20:'气泡',21:'武器皮肤',22:'播报',23:'称号',24:'特长碎片',25:'头像',26:'动作',27:'心情框',28:'背景',29:'称号',30:'称号/表情',31:'可孵化蛋',32:'方块+预制蓝图'};
export const RARITY = {1:['浅灰','#8a8f98','#eef0f3'],2:['绿','#2e9e5b','#e6f6ec'],3:['蓝','#2f7de1','#e7f1fd'],4:['紫','#8b46c9','#f2e9fb'],5:['橙','#e28415','#fdf0df'],6:['红','#dc3d3d','#fde8e8'],7:['白金','#708090','#edf1f5']};
export const FLAG_MAP = {buff:['增益','#15803d','#dcfce7'],debuff:['减益','#b91c1c','#fee2e2'],special:['特殊','#7e22ce','#f3e8ff'],none:['未标注','#475569','#e2e8f0']};
export const DATA_FILES = {items:'csv/itemdef.txt',buffs:'csv/buffdef.txt',blocks:'csv/blockdef.txt',mobs:'csv/monster.txt',particles:'csv/particles.txt',sounds:'csv/sound.txt',talk:'csv/bubblechatstr.txt',skins:'csv/roleskin.txt',skinPng:'https://hhgzs-hhbh.github.io/-/api/skin/png.json',materials:'https://hhgzs-hhbh.github.io/-/wiki/png/list.json'};
export const store = {items:[],itemMap:new Map(),itemCats:[],itemVers:[],buffs:[],buffMap:new Map(),buffCats:[],blocks:[],blockMap:new Map(),blockCats:[],mobs:[],mobMap:new Map(),mobCats:[],particles:[],particleMap:new Map(),particleCats:[],sounds:[],soundMap:new Map(),soundCats:[],talk:[],talkMap:new Map(),talkCats:[],skins:[],skinMap:new Map(),skinImgs:new Map(),skinCats:[],materials:[],matTree:null,tools:new Map(),guns:new Map(),recipes:new Map(),extras:false,errs:{},ready:false};
export const $ = (s, root = document) => typeof s === 'string' ? root.querySelector(s) : s;
export const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const num = n => Number(n || 0).toLocaleString('zh-CN');
export const sleep = ms => new Promise(r => setTimeout(r, ms));
export function readCSV(text, each) {
  let row = [], cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else quoted = false; }
      else if (ch !== '\r') cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n') { row.push(cell); cell = ''; each(row); row = []; }
    else if (ch !== '\r') cell += ch;
  }
  if (cell || row.length) { row.push(cell); each(row); }
}
export const rich = (txt, items = true) => {
  if (!txt) return '<span class="muted">暂无描述</span>';
  let s = esc(txt).replace(/\\n|#r/g, '<br>').replace(/#c[0-9a-fA-F]{0,6}\*+/g, '');
  s = s.replace(/#c([0-9a-fA-F]{6}|[0-9a-fA-F]{3})/g, '<span style="color:#$1">').replace(/#R/g, '<span style="color:#ef4444">').replace(/#G/g, '<span style="color:#22c55e">').replace(/#B/g, '<span style="color:#3b82f6">').replace(/#K/g, '<span style="color:#222">').replace(/#W/g, '<span style="color:#fff;text-shadow:0 0 2px #777,0 0 2px #777">').replace(/#N/g, '<span class="rainbow">').replace(/#n/g, '</span>');
  if (items) s = s.replace(/@item_(\d+)#/g, (_, id) => `<em class="jump-item" data-item="${id}">${esc(store.itemMap.get(id)?.name || '未知(' + id + ')')}</em>`);
  const a = (s.match(/<span[^>]*>/g) || []).length, b = (s.match(/<\/span>/g) || []).length;
  return b < a ? s + '</span>'.repeat(a - b) : s;
};
export function toast(msg) {
  const t = $('#toast'); if (!t) return;
  t.textContent = msg; t.classList.add('on');
  clearTimeout(toast.timer); toast.timer = setTimeout(() => t.classList.remove('on'), 1900);
}
export async function copyText(txt) {
  try { await navigator.clipboard.writeText(txt); toast('已复制：' + txt); }
  catch { const ta = document.createElement('textarea'); ta.value = txt; ta.style.cssText = 'position:fixed;left:-9999px'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); toast('已复制：' + txt); } catch { toast('复制失败'); } ta.remove(); }
}
export const fmtDur = v => v == null || Number.isNaN(+v) ? '—' : (+v >= 1000 ? (+v / 1000).toFixed(2) + ' 秒' : v + ' ms');
export const fmtProb = p => (!p || p <= 0) ? '0%' : (Math.round(p * 100) / 100) + '%';
export function makeCats(list, fallback = '未分类') {
  const m = new Map(); list.forEach(x => { const k = x.cat || fallback; m.set(k, (m.get(k) || 0) + 1); });
  return [...m].map(([key, count]) => ({key, label:key, count})).sort((a, b) => (a.key === fallback) - (b.key === fallback) || b.count - a.count || a.label.localeCompare(b.label, 'zh-CN'));
}
const pick = (r, i, d = '') => (r[i] ?? d).toString().trim();
const int = (r, i, d = 0) => parseInt(pick(r, i), 10) || d;
const isFlag = (r, i) => pick(r, i) === '1';
export function parseItems(t) {
  let n = 0; const arr = [], vm = new Map();
  readCSV(t, r => {
    if (++n <= 2) return; const id = pick(r, 0); if (!id) return;
    const ql = int(r, 17), st = pick(r, 47), ver = int(r, 33);
    const name = pick(r, 1) || '未命名道具 ' + id;
    arr.push({id,name,desc:r[36] || '',getway:r[37] || '',cat:TYPE_ITEM[num_or_zero(pick(r, 27))] || (pick(r, 27) ? '类型' + pick(r, 27) : '未分类'),ql,stack:st === '' ? null : Number(st),ver});
    if (ver > 0) vm.set(ver, (vm.get(ver) || 0) + 1);
  });
  store.items = arr; store.itemMap = new Map(arr.map(x => [x.id, x]));
  const cm = new Map(); arr.forEach(x => cm.set(x.cat, (cm.get(x.cat) || 0) + 1));
  store.itemCats = [...cm].map(([key, count]) => ({key, label:key, count})).sort((a, b) => (a.label === '未分类') - (b.label === '未分类') || b.count - a.count || a.label.localeCompare(b.label, 'zh-CN'));
  store.itemVers = [...vm].map(([ver, count]) => ({ver, count})).sort((a, b) => b.ver - a.ver);
}
const num_or_zero = s => s === '' ? NaN : Number(s);
export function parseBuffs(t) {
  let n = 0; const arr = [];
  const nature = {0:'无',1:'火',2:'变身',3:'毒素',4:'流血',5:'冰',6:'冻结'};
  const plugin = {'1150':'有害','1151':'有益','1152':'中立'}, trigger = {'1':'有害','2':'有益','3':'中立'};
  readCSV(t, r => {
    if (++n <= 2) return; const id = pick(r, 0); if (!id) return;
    const tr = pick(r, 53), gtr = pick(r, 7);
    const cat = tr === '0' ? 'buff' : tr === '1' ? 'debuff' : tr === '2' ? 'special' : gtr === '2' ? 'buff' : gtr === '1' ? 'debuff' : gtr === '3' ? 'special' : 'none';
    const fx = []; for (let k = 0; k < 10; k++) { const fid = pick(r, 8 + k * 2); if (fid) fx.push({id:fid,val:pick(r, 9 + k * 2)}); }
    const cont = pick(r, 33), nn = Number(pick(r, 54));
    arr.push({id,name:pick(r, 1) || '未命名状态 ' + id,level:int(r, 2),desc:r[51] || '',cat,natureLabel:nn > 0 && nature[nn] ? nature[nn] : '',continuous:cont === '' ? null : Number(cont) || 0,priority:pick(r, 34),deathClear:pick(r, 35),attackClear:pick(r, 36),bruiseClear:pick(r, 37),hide:pick(r, 63),note:pick(r, 66),effects:fx,pluginLabel:plugin[pick(r, 6)] || '',triggerLabel:trigger[gtr] || ''});
  });
  store.buffs = arr; store.buffMap = new Map(arr.map(x => [x.id, x]));
  const c = {buff:0,debuff:0,special:0,none:0}; arr.forEach(x => c[x.cat]++);
  store.buffCats = ['buff','debuff','special','none'].filter(k => c[k]).map(k => ({key:k,label:FLAG_MAP[k][0],count:c[k]}));
}
export function parseBlocks(t) {
  let n = 0; const arr = [];
  const trig = {1:'植物方块',2:'液体方块',3:'自然方块',4:'装饰方块',5:'功能方块'}, tool = {1:'斧头',2:'镐',3:'铲子',5:'剪刀'}, lv = {1:'石',2:'铜',3:'铁',4:'铝',5:'钛',6:'钴',7:'钨'};
  const drop = (idR, pR) => { const id = pick({0:idR}, 0); if (!id || id === '0') return null; const p = Number((pR || '').trim()); return {id,prob:Number.isFinite(p) && p > 0 ? Math.min(p / 100, 100) : 0}; };
  readCSV(t, r => {
    if (++n <= 2) return; const id = pick(r, 0); if (!id) return;
    arr.push({id,name:pick(r, 1) || '未命名方块 ' + id,cat:trig[pick(r, 9)] || '未分类',hardness:pick(r, 25),antiExplode:pick(r, 24),light:Number(pick(r, 42)) || 0,mineTool:tool[pick(r, 52)] || '',toolLevel:lv[pick(r, 53)] || '',dropTool:drop(pick(r, 31), r[32]),dropTool2:drop(pick(r, 33), r[34]),dropHand:drop(pick(r, 35), r[36])});
  });
  store.blocks = arr; store.blockMap = new Map(arr.map(x => [x.id, x])); store.blockCats = makeCats(arr);
}
export function parseMobs(t) {
  let n = 0; const arr = [];
  const types = {0:'怪物',1:'动物',2:'稀有动物',3:'水生物',4:'移动工具',5:'村民',6:'Boss',7:'NPC',8:'飞行生物',9:'球',10:'村民',11:'三栖生物'}, atk = {0:'近程',1:'远程',2:'爆炸'};
  readCSV(t, r => {
    if (++n <= 2) return; const id = pick(r, 0); if (!id) return;
    const drops = [];
    for (const [a,b,c] of [[82,83,84],[85,86,87],[88,89,90]]) { const did = pick(r, a); if (!did || did === '0') continue; const p = Number(pick(r, b)), nr = pick(r, c); drops.push({id:did,num:nr === '' ? 1 : Number(nr) || 1,prob:Number.isFinite(p) && p > 0 ? Math.min(p / 100, 100) : 0}); }
    arr.push({id,name:pick(r, 1) || '未命名生物 ' + id,cat:types[pick(r, 19)] || '未分类',desc:r[7] || '',life:pick(r, 26),attack:pick(r, 42),atkType:atk[pick(r, 41)] || '',armor:pick(r, 31),speed:pick(r, 64),exp:pick(r, 93),canTame:isFlag(r, 100),canTalk:isFlag(r, 104),drops});
  });
  store.mobs = arr; store.mobMap = new Map(arr.map(x => [x.id, x])); store.mobCats = makeCats(arr);
}
export function parseParticles(t) {
  let n = 0; const arr = [];
  const types = {1:'烟雾',2:'爆炸',3:'光效',4:'粒子',5:'火焰',6:'环境',7:'提示'}, fx = {1:'ent 类型',2:'emo 类型',3:'ent + emo',4:'prefab 类型'}, play = {1:'循环播放',2:'播放后结束',3:'播放后停留'}, short = {1:'循环',2:'播完结束',3:'播完停留'};
  readCSV(t, r => {
    if (++n <= 2) return; const id = pick(r, 0); if (!id) return; const md = pick(r, 7);
    arr.push({id,name:pick(r, 1) || '未命名特效 ' + id,cat:types[pick(r, 5)] || '未分类',fxType:fx[pick(r, 6)] || '',playMode:play[md] || '',playShort:short[md] || '',pluginOpen:isFlag(r, 3),triggerOpen:isFlag(r, 4),path:pick(r, 9),sound:pick(r, 10),icon:pick(r, 11)});
  });
  store.particles = arr; store.particleMap = new Map(arr.map(x => [x.id, x])); store.particleCats = makeCats(arr);
}
export function parseSounds(t) {
  let n = 0; const arr = [];
  const types = {1:'脚步',2:'行为',3:'受击',4:'待机',5:'技能',6:'环境',7:'背景音乐',8:'提示',9:'其它'};
  readCSV(t, r => {
    if (++n <= 2) return; const id = pick(r, 0); if (!id) return; const d = pick(r, 8);
    arr.push({id,name:pick(r, 1) || '未命名音效 ' + id,cat:types[pick(r, 5)] || '未分类',path:pick(r, 6),duration:d === '' ? null : (Number.isNaN(Number(d)) ? null : Number(d)),pluginOpen:isFlag(r, 3),triggerOpen:isFlag(r, 4)});
  });
  store.sounds = arr; store.soundMap = new Map(arr.map(x => [x.id, x])); store.soundCats = makeCats(arr);
}
export function parseTalk(t) {
  let n = 0; const arr = [], ranges = [];
  readCSV(t, r => {
    if (++n <= 2) return; const id = pick(r, 0), desc = pick(r, 2); if (!id) return;
    const m = id.match(/^(\d+)-(\d+)$/);
    if (m) { if (desc) ranges.push({from:+m[1],to:+m[2],name:desc}); return; }
    if (!/^\d+$/.test(id) || !desc) return;
    arr.push({id,text:desc});
  });
  ranges.sort((a, b) => a.from - b.from);
  arr.forEach(x => { const v = +x.id; const hit = ranges.find(rg => v >= rg.from && v <= rg.to); x.cat = hit ? (hit.name || '其他') : '通用互动'; });
  store.talk = arr; store.talkMap = new Map(arr.map(x => [x.id, x])); store.talkCats = makeCats(arr, '其他');
}
export function parseRoles(t) {
  const info = [], seen = new Set(); let n = 0; const tagMap = {1:'限时',2:'折扣',3:'特惠',4:'典藏'};
  readCSV(t, r => {
    if (++n <= 2) return; const id = pick(r, 0), model = pick(r, 2); if (!id || !model) return;
    const name = pick(r, 1) || '皮肤 ' + model; if (/版本过低/.test(name)) return;
    const k = model + '|' + name; if (seen.has(k)) return; seen.add(k);
    const feats = []; for (let j = 0; j < 6; j++) { const f = pick(r, 40 + j * 3); if (f) feats.push(f); }
    info.push({rowId:id,model,name,desc:r[24] || '',tag:tagMap[pick(r, 27)] || '',features:feats});
  });
  store.skinInfo = info; store.skins = []; store.skinMap = new Map();
}
const SKIN_BASE = 'https://hhgzs-hhbh.github.io/-/api/skin/';
export function parseSkinPng(text) {
  const data = JSON.parse(text), byModel = new Map();
  Object.keys(data).forEach(g => Object.keys(data[g] || {}).sort((a, b) => +a - +b).forEach(i => {
    const f = String(data[g][i] || '').trim(); if (!f) return;
    const m = f.replace(/\.png$/i, '').split('_')[0];
    if (!byModel.has(m)) byModel.set(m, []); byModel.get(m).push({group:g,file:f});
  }));
  const rows = store.skinInfo || [], groups = new Map(); rows.forEach(r => { if (!groups.has(r.model)) groups.set(r.model, []); groups.get(r.model).push(r); });
  const list = [], imgs = new Map(), used = new Set();
  const add = (meta, fi, variant) => {
    let key = meta.model + (variant ? '-v' + variant.replace(/\D/g, '') : '');
    if (used.has(key)) key += '-' + meta.rowId; used.add(key);
    const e = {key,idNum:+meta.rowId || 0,model:meta.model,name:meta.name,desc:meta.desc,tag:meta.tag,features:meta.features,variant:variant || '',group:fi ? fi.group : '',file:fi ? fi.file : '',url:fi ? SKIN_BASE + fi.group + '/' + encodeURIComponent(fi.file) : ''};
    list.push(e); if (!imgs.has(e.model)) imgs.set(e.model, []); imgs.get(e.model).push(e);
  };
  rows.forEach(meta => {
    const fs = byModel.get(meta.model) || [], rs = groups.get(meta.model) || [];
    if (!fs.length) return add(meta, null, '');
    if (rs.length > 1 && rs.length === fs.length) { const o = rs.indexOf(meta); return add(meta, fs[o], fs.length > 1 ? '形态 ' + (o + 1) : ''); }
    add(meta, fs[0], fs.length > 1 ? '形态 1' : ''); for (let i = 1; i < fs.length; i++) add(meta, fs[i], '形态 ' + (i + 1));
  });
  store.skins = list; store.skinMap = new Map(list.map(x => [x.key, x])); store.skinImgs = imgs;
  const cnt = new Map(); list.forEach(x => { const t = x.tag || '普通'; cnt.set(t, (cnt.get(t) || 0) + 1); });
  store.skinCats = ['典藏','限时','特惠','普通'].filter(x => cnt.has(x)).map(k => ({key:k,label:k,count:cnt.get(k)}));
}
const MAT_BASE = 'https://hhgzs-hhbh.github.io/-/wiki/png/';
const nat = s => { const m = String(s).match(/\d+/); return m ? +m[0] : Infinity; };
export function parseMaterials(text) {
  const data = JSON.parse(text); if (data.retcode !== undefined && data.retcode !== 0) throw Error('素材清单异常');
  const src = data.data && typeof data.data === 'object' && !Array.isArray(data.data) ? data.data : data;
  const entries = [];
  const walk = (name, obj, parentPath, parentRel, lib) => {
    const path = parentPath ? parentPath + '/' + name : name, rel = parentRel ? parentRel + '/' + name : (lib ? '' : name);
    const node = {name,path,rel,children:[],files:[],count:0}, seen = new Set();
    Object.keys(obj || {}).forEach(k => {
      if (lib && (k === 'retcode' || k === 'message')) return;
      const v = obj[k];
      if (v && typeof v === 'object' && !Array.isArray(v)) { const sub = walk(k, v, path, rel, false); if (sub.count) node.children.push(sub); }
      else if (typeof v === 'string' && v.trim()) { const f = v.trim(); if (seen.has(f)) return; seen.add(f); const e = {key:path + '/' + f,folder:rel,folderPath:path,file:f,url:MAT_BASE + rel.split('/').map(encodeURIComponent).join('/') + '/' + encodeURIComponent(f)}; node.files.push(e); entries.push(e); }
    });
    node.children.sort((a, b) => nat(a.name) - nat(b.name) || a.name.localeCompare(b.name, 'zh-CN', {numeric:true}));
    node.files.sort((a, b) => nat(a.file) - nat(b.file) || a.file.localeCompare(b.file, 'zh-CN', {numeric:true}));
    node.count = node.files.length + node.children.reduce((s, c) => s + c.count, 0); return node;
  };
  const lib = walk('迷你世界吧唧屋', src, '', '', true);
  if (!lib.count) throw Error('素材清单为空');
  store.materials = entries; store.matTree = {name:'迷你世界素材库',path:'',rel:'',children:[lib],files:[],count:lib.count};
}
export const PARSERS = {items:parseItems,buffs:parseBuffs,blocks:parseBlocks,mobs:parseMobs,particles:parseParticles,sounds:parseSounds,talk:parseTalk,skins:parseRoles,skinPng:parseSkinPng,materials:parseMaterials};
export const NEEDS = {home:['items','buffs','blocks','mobs','particles','sounds','talk'],items:['items'],buffs:['buffs'],blocks:['blocks','items'],mobs:['mobs','items'],particles:['particles'],sounds:['sounds'],talk:['talk','items'],skins:['skins','skinPng'],search:['items','buffs','blocks','mobs','particles','sounds','talk','skins','skinPng'],materials:['materials']};
export async function fetchText(url) { const r = await fetch(url, {cache:'no-cache'}); if (!r.ok) throw Error('HTTP ' + r.status); return r.text(); }
export async function loadAll(view) {
  const keys = NEEDS[view] || NEEDS.home;
  const res = await Promise.allSettled(keys.map(k => fetchText(DATA_FILES[k])));
  res.forEach((r, i) => { const k = keys[i]; if (r.status === 'fulfilled') { try { PARSERS[k](r.value); } catch (e) { store.errs[k] = e; } } else store.errs[k] = r.reason; });
  store.ready = true;
}
let extraP = null;
export async function loadExtras() {
  if (store.extras) return;
  if (extraP) return extraP;
  const files = ['csv/tooldef.txt','csv/gundef.txt','csv/crafting.txt'];
  extraP = Promise.allSettled(files.map(fetchText)).then(rs => {
    mr(rs[0], r => { const id = pick(r, 0); if (id) store.tools.set(id, {attack:Number(pick(r, 11)) || 0,defense:Number(pick(r, 13)) || 0,rangeDefense:Number(pick(r, 15)) || 0,magicDefense:Number(pick(r, 17)) || 0}); });
    mr(rs[1], r => { const id = pick(r, 0); if (id) store.guns.set(id, {attack:Number(pick(r, 3)) || 0}); });
    const labels = {0:'常用',1:'战斗',2:'生产',4:'建筑',6:'机械',7:'食谱',8:'烹饪台'};
    mr(rs[2], r => {
      const rid = pick(r, 2); if (!/^\d+$/.test(rid)) return;
      const mats = new Map();
      for (let k = 0; k < 9; k++) { const mid = pick(r, 20 + k * 3); if (!/^\d+$/.test(mid) || mid === '0') continue; const cr = pick(r, 21 + k * 3), cnt = Number(cr); const add = cr !== '' && Number.isFinite(cnt) && cnt > 0 ? cnt : 1; const old = mats.get(mid); if (old) old.count += add; else mats.set(mid, {id:mid,count:add}); }
      if (!mats.size) return;
      const rc = pick(r, 12), cats = (pick(r, 5).match(/\d+/g) || []).map(x => labels[+x]).filter(Boolean);
      const list = store.recipes.get(rid) || [];
      list.push({mats:[...mats.values()],resultCount:rc === '' ? 1 : Number(rc) || 1,tableId:pick(r, 18),exp:Number(pick(r, 13)) || 0,level:Number(pick(r, 14)) || 0,cook:Number(pick(r, 19)) || 0,cats});
      store.recipes.set(rid, list);
    });
    store.extras = true;
  });
  return extraP;
}
function mr(res, fn) { if (res.status !== 'fulfilled') return; let n = 0; readCSV(res.value, r => { if (++n <= 2) return; fn(r); }); }
