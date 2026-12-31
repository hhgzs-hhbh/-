import {$,esc,num,store,rich,toast,copyText,fmtDur,fmtProb,RARITY,FLAG_MAP,readCSV,fetchText,loadExtras} from './core.js';
import {makeZip} from './pack.js';

const ICONS = {
  items:'<path d="M12 2.5 21 7.5v9L12 21.5 3 16.5v-9L12 2.5Z"/><path d="M3 7.5 12 12.5l9-5M12 12.5v9"/>',
  buffs:'<path d="M13.5 2 4.8 13.8h6.1L10 22l9.2-12.4h-6.2L13.5 2Z"/>',
  blocks:'<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/>',
  mobs:'<path d="M5 9.5 7 5l4 2h2l4-2 2 4.5v5L16 19l-4 2-4-2-3-4.5v-5Z"/><circle cx="9.2" cy="12" r="1"/><circle cx="14.8" cy="12" r="1"/>',
  particles:'<path d="M11 3c.5 4.7 2.2 6.4 7 7-4.8.6-6.5 2.3-7 7-.5-4.7-2.2-6.4-7-7 4.8-.6 6.5-2.3 7-7Z"/><path d="M18.5 15.5c.2 2 1 2.8 3 3-2 .2-2.8 1-3 3-.2-2-1-2.8-3-3 2-.2 2.8-1 3-3Z"/>',
  sounds:'<path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
  talk:'<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v7a2.5 2.5 0 0 1-2.5 2.5H11l-4.5 4v-4A2.5 2.5 0 0 1 4 12.5v-7Z"/><path d="M8 8h8M8 11h5"/>',
  skins:'<path d="M12 8.5a2.5 2.5 0 1 1 2.5-2.5"/><path d="M12 8.5 3.5 15.2A1.7 1.7 0 0 0 5.6 18h12.8a1.7 1.7 0 0 0 2.1-2.8L12 8.5Z"/>',
  search:'<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.8 4.8"/>',
  materials:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="m4 17 5.2-5 3.5 3.5L16 12l4 5"/>',
  folder:'<path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"/>'
};
export const svg = (name, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;

export const VIEW_META = {
  home:{title:'迷你世界 Wiki',label:''},items:{title:'迷你世界 Wiki',label:'道具',file:'item.html'},buffs:{title:'迷你世界 Wiki',label:'状态',file:'buff.html'},blocks:{title:'迷你世界 Wiki',label:'方块',file:'block.html'},mobs:{title:'迷你世界 Wiki',label:'生物',file:'mob.html'},particles:{title:'迷你世界 Wiki',label:'特效',file:'particle.html'},sounds:{title:'迷你世界 Wiki',label:'音效',file:'sound.html'},talk:{title:'迷你世界 Wiki',label:'台词',file:'talk.html'},skins:{title:'迷你世界 Wiki',label:'皮肤',file:'skin.html'},search:{title:'迷你世界 Wiki',label:''},materials:{title:'迷你世界 Wiki',label:'素材'},apphome:{title:'迷你世界 Wiki',label:''}
};
const PAGE_FILE = {home:'index.html',items:'item.html',buffs:'buff.html',blocks:'block.html',mobs:'mob.html',particles:'particle.html',sounds:'sound.html',talk:'talk.html',skins:'skin.html',search:'search.html',materials:'material.html',apphome:'index1.html'};
const NAV = [['items','道具库','items'],['buffs','状态库','buffs'],['blocks','方块库','blocks'],['mobs','生物库','mobs'],['particles','特效库','particles'],['sounds','音效库','sounds'],['talk','台词库','talk'],['skins','皮肤图鉴','skins'],['search','全站搜索','search'],['materials','素材库','materials']];
const isPathQuery = q => { const s = String(q || '').trim(); return !!s && (/\/wiki\/png\//i.test(s) || /^(迷你世界素材库|迷你世界吧唧屋)\//.test(s) || /^\/?[^\s/]+\/[^\s/]+\.(png|jpe?g|webp|gif)$/i.test(s)); };
export function buildChrome(view, embed) {
  const meta = VIEW_META[view] || VIEW_META.home;
  const isMat = view === 'materials';
  const top = `<header class="mast"><div class="mast-in"><a class="logo" href="index.html"><span class="logo-mark">W</span><span class="logo-txt"><b>迷你世界 Wiki</b><small>憨梦游图鉴</small></span></a>${isMat ? '' : `<form class="top-search" id="topSearchForm" role="search"><span class="sr-ico">${svg('search')}</span><input id="topSearchInput" type="search" autocomplete="off" enterkeyhint="search" placeholder="${meta.label ? '搜索' + meta.label + '…' : '搜道具 / 状态 / 方块 / 生物…'}"></form>`}</div></header>`;
  const foot = embed ? '' : `<footer class="foot"><p>©2026 憨憨工作室保留所有权利</p><p>官网 <a href="https://hhgzs-hhbh.github.io/-/" target="_blank" rel="noopener noreferrer">https://hhgzs-hhbh.github.io/-/</a></p><p class="foot-links"><a href="https://hhgzs-hhbh.github.io/-/yinsi.html" target="_blank" rel="noopener noreferrer">隐私政策</a><span>|</span><a href="https://hhgzs-hhbh.github.io/-/yonghu.html" target="_blank" rel="noopener noreferrer">服务协议</a></p></footer>`;
  document.body.insertAdjacentHTML('afterbegin', `<div class="site${embed ? ' embed' : ''}">${top}<main id="view" class="viewport"><div class="pulse"><i></i><i></i><i></i><span>正在加载…</span></div></main>${foot}</div><div class="sheet" id="sheet" aria-hidden="true"><div class="sheet-panel"><button class="sheet-x" id="sheetX" aria-label="关闭">×</button><div class="sheet-body" id="sheetBody"></div></div></div><div id="toast" role="status"></div>`);
  if (isMat) return;
  const form = $('#topSearchForm'), input = $('#topSearchInput');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const q = input.value.trim(); if (!q) return toast('先输入要搜索的名称或 ID');
    if (isPathQuery(q)) return location.href = 'material.html?q=' + encodeURIComponent(q);
    const scope = view === 'search' ? (new URLSearchParams(location.search).get('in') || '') : ({items:'items',buffs:'buffs',blocks:'blocks',mobs:'mobs',particles:'particles',sounds:'sounds',talk:'talk',skins:'skins'}[view] || '');
    if (view === 'search') {
      const p = new URLSearchParams(location.search); p.set('q', q); if (scope) p.set('in', scope);
      history.replaceState(null, '', 'search.html?' + p.toString()); window.dispatchEvent(new CustomEvent('wiki:search', {detail:q}));
    } else location.href = 'search.html?q=' + encodeURIComponent(q) + (scope ? '&in=' + scope : '');
  });
}
export function openSheet(html) { const s = $('#sheet'), b = $('#sheetBody'); if (!s) return; b.innerHTML = html; s.classList.add('open'); s.setAttribute('aria-hidden', 'false'); document.body.classList.add('locked'); b.scrollTop = 0; }
export function closeSheet() { const s = $('#sheet'); if (!s) return; s.classList.remove('open'); s.setAttribute('aria-hidden', 'true'); document.body.classList.remove('locked'); }
const info = (k, v) => `<div class="kv"><span>${esc(k)}</span><b>${v}</b></div>`;
const tag = (txt, cls = '') => `<span class="mini-tag ${cls}">${esc(txt)}</span>`;
const jump = id => `<em class="jump-item" data-item="${esc(id)}">${esc(store.itemMap.get(id)?.name || '道具 #' + id)}</em>`;
const dropLine = (label, d) => `<li><span>${esc(label)}：${jump(d.id)}</span><b>${fmtProb(d.prob)}</b></li>`;
function headBlock(name, id, tags = [], kv = '') {
  return `<div class="sheet-head"><h2 class="copyable" data-copy="${esc(name)}">${esc(name)}</h2><p class="copyable sid" data-copy="${esc(id)}">#${esc(id)}</p>${tags.length ? `<div class="tags">${tags.join('')}</div>` : ''}</div>${kv ? `<div class="kvgrid">${kv}</div>` : ''}`;
}
export const cardHtml = {
  item(it) { const r = RARITY[it.ql]; return `<article class="card" data-kind="item" data-id="${esc(it.id)}"><div class="card-top">${r ? `<i class="dot" style="background:${r[1]}"></i>` : ''}<h3>${esc(it.name)}</h3></div><div class="card-meta"><span class="sid">#${esc(it.id)}</span>${tag(it.cat)}</div></article>`; },
  buff(b) { const f = FLAG_MAP[b.cat] || FLAG_MAP.none; return `<article class="card" data-kind="buff" data-id="${esc(b.id)}"><div class="card-top"><h3>${esc(b.name)}</h3></div><div class="card-meta"><span class="sid">#${esc(b.id)}</span>${tag(f[0], 'c-' + b.cat)}${b.level ? tag('Lv.' + b.level) : ''}${b.natureLabel ? tag(b.natureLabel) : ''}</div></article>`; },
  block(b) { return `<article class="card" data-kind="block" data-id="${esc(b.id)}"><div class="card-top"><h3>${esc(b.name)}</h3></div><div class="card-meta"><span class="sid">#${esc(b.id)}</span>${tag(b.cat)}${b.light > 0 ? tag('光源 ' + b.light) : ''}</div></article>`; },
  mob(m) { return `<article class="card" data-kind="mob" data-id="${esc(m.id)}"><div class="card-top"><h3>${esc(m.name)}</h3></div><div class="card-meta"><span class="sid">#${esc(m.id)}</span>${tag(m.cat)}${m.life !== '' ? tag('生命 ' + m.life) : ''}${m.attack !== '' ? tag('攻击 ' + m.attack) : ''}</div></article>`; },
  particle(p) { return `<article class="card" data-kind="particle" data-id="${esc(p.id)}"><div class="card-top"><h3>${esc(p.name)}</h3></div><div class="card-meta"><span class="sid">#${esc(p.id)}</span>${tag(p.cat)}${p.playShort ? tag(p.playShort) : ''}</div></article>`; },
  sound(s) { return `<article class="card" data-kind="sound" data-id="${esc(s.id)}"><div class="card-top"><h3>${esc(s.name)}</h3></div><div class="card-meta"><span class="sid">#${esc(s.id)}</span>${tag(s.cat)}${s.duration !== null ? tag(fmtDur(s.duration)) : ''}</div></article>`; },
  talk(t) { return `<article class="quote-card"><div class="quote-meta"><span class="pill">${esc(t.cat)}</span><span class="sid">#${esc(t.id)}</span></div><p>${rich(t.text)}</p></article>`; },
  skin(s) { return `<article class="skin-card card" data-kind="skin" data-id="${esc(s.key)}"><div class="skin-pic">${s.url ? `<img src="${s.url}" alt="${esc(s.name)}" loading="lazy" decoding="async">` : `<span class="missing">皮肤立绘不存在</span>`}${s.tag ? `<span class="skin-flag">${esc(s.tag)}</span>` : ''}</div><h3>${esc(s.name)}</h3>${s.variant ? `<small>${esc(s.variant)}</small>` : ''}</article>`; }
};
export async function openItem(it) {
  const r = RARITY[it.ql];
  const tags = [tag(it.cat)]; if (it.ver > 0) tags.push(tag(it.ver + ' 版新增')); if (r) tags.push(`<span class="mini-tag" style="color:${r[1]};background:${r[2]}">品质 ${it.ql} · ${r[0]}</span>`);
  const htmlHead = () => {
    let kv = info('类型', esc(it.cat)); if (r) kv += info('品质', it.ql + ' 级 · ' + r[0]); if (it.stack !== null && !Number.isNaN(it.stack)) kv += info('堆叠上限', esc(it.stack));
    const tool = store.tools.get(it.id), gun = store.guns.get(it.id), dmg = (gun?.attack || 0) > 0 ? gun.attack : ((tool?.attack || 0) > 0 ? tool.attack : 0);
    if (dmg > 0) kv += info('伤害', dmg); if (tool?.defense > 0) kv += info('物理防御', tool.defense); if (tool?.rangeDefense > 0) kv += info('远程防御', tool.rangeDefense); if (tool?.magicDefense > 0) kv += info('元素防御', tool.magicDefense);
    return headBlock(it.name, it.id, tags, kv) + `<section class="prose"><h4>描述</h4><div>${rich(it.desc)}</div></section>` + (it.getway?.trim() ? `<section class="prose"><h4>获取方式</h4><div>${rich(it.getway)}</div></section>` : '');
  };
  const recipeHtml = () => {
    const rs = store.recipes.get(it.id); if (!rs?.length) return '';
    return `<section class="prose"><h4>配方（${rs.length}）</h4>${rs.map((rc, i) => `<div class="recipe-box">${rs.length > 1 ? `<b>配方 ${i + 1}</b>` : ''}<div class="recipe-mats">${rc.mats.map(m => `<span>${jump(m.id)}<i>×${esc(m.count)}</i></span>`).join('<em>+</em>')}</div><p>${esc([rc.tableId === '11000' || !rc.tableId ? '无需工具' : '制作台：' + (store.itemMap.get(rc.tableId)?.name || '道具 #' + rc.tableId),'产出 ×' + rc.resultCount,rc.exp > 0 ? '消耗经验 ' + rc.exp : '',rc.level > 0 ? '解锁等级 ' + rc.level : '',rc.cook > 0 ? '烹饪 ' + Math.round(rc.cook) / 20 + ' 秒' : '',...rc.cats].filter(Boolean).join(' · '))}</p></div>`).join('')}</section>`;
  };
  openSheet(htmlHead() + (store.extras ? recipeHtml() : `<p class="hint">正在读取扩展属性与配方…</p>`));
  if (!store.extras) { await loadExtras(); if ($('#sheet')?.classList.contains('open') && $('#sheetBody .sid')?.textContent === '#' + it.id) openSheet(htmlHead() + recipeHtml()); }
}
export function openBuff(b) {
  const f = FLAG_MAP[b.cat] || FLAG_MAP.none, clear = {1:'清除',2:'不清除'}, pr = {1:'覆盖',2:'并存'};
  const tags = [`<span class="mini-tag c-${b.cat}">${f[0]}</span>`]; if (b.level) tags.push(tag('Lv.' + b.level)); if (b.natureLabel) tags.push(tag(b.natureLabel));
  let kv = (b.level ? info('等级', 'Lv.' + b.level) : '') + info('类型', f[0]) + (b.natureLabel ? info('状态类型', esc(b.natureLabel)) : '') + info('持续模式', b.continuous === null ? '—' : b.continuous === 0 ? '无限时间' : '有限时间（' + esc(b.continuous) + ' 秒）');
  if (pr[b.priority]) kv += info('优先级', pr[b.priority]); if (clear[b.deathClear]) kv += info('死亡后', clear[b.deathClear]); if (clear[b.attackClear]) kv += info('主动攻击时', clear[b.attackClear]); if (clear[b.bruiseClear]) kv += info('受到伤害时', clear[b.bruiseClear]);
  if (b.hide === '1') kv += info('Buff 栏', '隐藏'); if (b.pluginLabel) kv += info('插件编辑', b.pluginLabel); if (b.triggerLabel) kv += info('触发器开放', b.triggerLabel);
  let html = headBlock(b.name, b.id, tags, kv) + `<section class="prose"><h4>描述</h4><div>${rich(b.desc)}</div></section>`;
  if (b.effects.length) html += `<section class="prose"><h4>效果库（${b.effects.length}）</h4><ul class="rows">${b.effects.map(e => `<li><span>效果库 ${esc(e.id)}</span><b>默认值 ${esc(e.val || '—')}</b></li>`).join('')}</ul></section>`;
  if (b.note) html += `<p class="note"><b>备注：</b>${esc(b.note)}</p>`; openSheet(html);
}
export function openBlock(b) {
  const tags = [tag(b.cat)]; if (b.light > 0) tags.push(tag('光源 ' + b.light));
  let kv = info('类别', esc(b.cat)) + info('硬度', esc(b.hardness === '' ? '—' : b.hardness)) + info('爆炸抗性', esc(b.antiExplode === '' ? '—' : b.antiExplode));
  if (b.light > 0) kv += info('光源强度', b.light); if (b.mineTool) kv += info('采集工具', esc(b.mineTool)); if (b.toolLevel) kv += info('工具等级', esc(b.toolLevel + '级'));
  let html = headBlock(b.name, b.id, tags, kv); const ds = [];
  if (b.dropTool) ds.push([(b.mineTool || '工具') + '采集掉落', b.dropTool]); if (b.dropTool2) ds.push(['工具采集掉落 2', b.dropTool2]); if (b.dropHand) ds.push(['空手掉落', b.dropHand]);
  if (ds.length) html += `<section class="prose"><h4>掉落物</h4><ul class="rows">${ds.map(([lb, d]) => dropLine(lb, d)).join('')}</ul></section>`;
  openSheet(html);
}
export function openMob(m) {
  const tags = [tag(m.cat)]; if (m.canTame) tags.push(tag('可驯养')); if (m.canTalk) tags.push(tag('可对话'));
  let kv = info('类型', esc(m.cat)); if (m.life !== '') kv += info('生命值', esc(m.life)); if (m.attack !== '') kv += info('攻击力', esc(m.attack)); if (m.atkType) kv += info('攻击方式', esc(m.atkType)); if (m.armor !== '') kv += info('物理防御', esc(m.armor)); if (m.speed !== '') kv += info('移动速度', esc(m.speed)); if (m.exp !== '') kv += info('掉落经验', esc(m.exp));
  let html = headBlock(m.name, m.id, tags, kv); if (m.desc?.trim()) html += `<section class="prose"><h4>描述</h4><div>${rich(m.desc)}</div></section>`;
  if (m.drops.length) html += `<section class="prose"><h4>掉落物（${m.drops.length}）</h4><ul class="rows">${m.drops.map(d => `<li><span>${jump(d.id)} ×${esc(d.num)}</span><b>${fmtProb(d.prob)}</b></li>`).join('')}</ul></section>`; openSheet(html);
}
export function openParticle(p) {
  const tags = [tag(p.cat)]; if (p.playMode) tags.push(tag(p.playMode));
  let kv = info('分类', esc(p.cat)); if (p.fxType) kv += info('特效类型', esc(p.fxType)); if (p.playMode) kv += info('播放模式', esc(p.playMode)); kv += info('插件库开放', p.pluginOpen ? '是' : '否') + info('触发器开放', p.triggerOpen ? '是' : '否'); if (p.sound) kv += info('音效名', esc(p.sound)); if (p.icon) kv += info('图标名', esc(p.icon));
  openSheet(headBlock(p.name, p.id, tags, kv) + (p.path ? `<section class="prose"><h4>特效路径</h4><p class="mono">${esc(p.path)}</p></section>` : ''));
}
export function openSound(s) {
  const tags = [tag(s.cat)]; if (s.duration !== null) tags.push(tag(fmtDur(s.duration)));
  let kv = info('分类', esc(s.cat)); if (s.duration !== null) kv += info('时长', esc(s.duration) + ' ms（' + (s.duration / 1000).toFixed(2) + ' 秒）'); kv += info('插件库开放', s.pluginOpen ? '是' : '否') + info('触发器开放', s.triggerOpen ? '是' : '否');
  openSheet(headBlock(s.name, s.id, tags, kv) + (s.path ? `<section class="prose"><h4>音效路径</h4><p class="mono">${esc(s.path)}</p></section>` : ''));
}
export function openSkin(s) {
  const imgs = (store.skinImgs.get(s.model) || []).filter(x => x.url), tags = [tag('皮肤')]; if (s.tag) tags.push(tag(s.tag)); if (s.variant) tags.push(tag(s.variant));
  let html = headBlock(s.name, s.model, tags);
  html += `<div class="gallery">${imgs.length ? imgs.map(im => `<img src="${im.url}" alt="${esc(s.name)}" loading="lazy" decoding="async">`).join('') : '<div class="missing big">皮肤立绘不存在</div>'}</div>`;
  if (s.desc) html += `<section class="prose"><h4>皮肤描述</h4><div>${rich(s.desc)}</div></section>`;
  if (s.features?.length) html += `<section class="prose"><h4>特别效果</h4><ul class="features">${s.features.map(f => `<li>${rich(f)}</li>`).join('')}</ul></section>`; openSheet(html);
}
export function openByKind(kind, id) {
  const map = {item:[store.itemMap, openItem], buff:[store.buffMap, openBuff], block:[store.blockMap, openBlock], mob:[store.mobMap, openMob], particle:[store.particleMap, openParticle], sound:[store.soundMap, openSound], skin:[store.skinMap, openSkin]};
  const cfg = map[kind]; if (!cfg) return; const obj = cfg[0].get(id); if (obj) cfg[1](obj); else toast('没有找到对应条目');
}
export function bindSheet() {
  const s = $('#sheet'); if (!s) return;
  $('#sheetX')?.addEventListener('click', closeSheet);
  s.addEventListener('click', e => { if (e.target === s) closeSheet(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });
  document.addEventListener('click', e => {
    const jp = e.target.closest('.jump-item'); if (jp) { openByKind('item', jp.dataset.item); return; }
    const cp = e.target.closest('[data-copy]'); if (cp) { copyText(cp.dataset.copy); return; }
    const cd = e.target.closest('.card[data-kind]'); if (cd) openByKind(cd.dataset.kind, cd.dataset.id);
  });
  document.addEventListener('error', e => {
    const img = e.target; if (img?.tagName !== 'IMG') return; const pic = img.closest('.skin-pic,.gallery'); if (!pic) return;
    if (!img.dataset.retry) { img.dataset.retry = '1'; img.src += (img.src.includes('?') ? '&' : '?') + 'retry=1'; return; }
    const ph = document.createElement('span'); ph.className = pic.classList.contains('gallery') ? 'missing big' : 'missing'; ph.textContent = '皮肤立绘不存在'; img.replaceWith(ph);
  }, true);
}
const chip = (key, label, count, active) => `<button class="chip${active ? ' on' : ''}" data-k="${esc(key)}">${esc(label)}<i>${num(count)}</i></button>`;
function lazyList({box, sentinel, end, list, batch, render, empty}) {
  let idx = 0; let io = null;
  const show = () => {
    const part = list.slice(idx, idx + batch); if (!part.length) return;
    box.insertAdjacentHTML('beforeend', part.map(render).join('')); idx += part.length;
    if (idx < list.length) { io?.disconnect(); io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); show(); } }, {rootMargin:'500px 0px'}); io.observe(sentinel); }
    else end.hidden = false;
  };
  box.innerHTML = ''; end.hidden = true;
  if (!list.length) { box.innerHTML = `<p class="empty">${esc(empty)}</p>`; return () => {}; }
  show();
  return () => io?.disconnect();
}
const pulse = '<div class="pulse"><i></i><i></i><i></i><span>正在加载…</span></div>';
function failText(title, err) { return `<div class="empty">${esc(title)}加载失败：${esc(err?.message || err || '未知错误')}</div>`; }

export function renderHome(view) {
  const v = $('#view');
  const latest = store.itemVers.slice(0, 1)[0], others = store.itemVers.slice(1, 5);
  const statCards = [['items','道具条目'],['buffs','状态条目'],['blocks','方块条目'],['mobs','生物条目'],['particles','特效条目'],['sounds','音效条目']];
  let upHtml = '';
  if (!store.itemVers.length) upHtml = '<p class="empty">暂时没有版本更新数据</p>';
  else {
    const li = latest, preview = store.items.filter(x => x.ver === li.ver).slice(0, 10);
    upHtml = `<div class="update-hero"><div><span class="stamp">最新版本 · ${li.ver} 版</span><h3>新增 ${num(li.count)} 条道具</h3><p>官方 ${li.ver} 版新增的道具已收入图鉴，点名称就能直接看详情。</p></div><div class="up-links">${preview.map(it => `<a href="item.html?item=${encodeURIComponent(it.id)}">${esc(it.name)}</a>`).join('')}</div><a class="more" href="item.html?ver=${li.ver}">查看全部 ${num(li.count)} 条 →</a></div>` + (others.length ? `<div class="version-rows">${others.map(x => `<a href="item.html?ver=${x.ver}"><b>${x.ver} 版</b><span>新增 ${num(x.count)} 条道具</span><em>查看 →</em></a>`).join('')}</div>` : '');
  }
  const hot = [['能量剑','能量剑'],['地心基石','地心基石'],['黑龙','黑龙'],['雕纹砖块','雕纹砖块'],['变蛋枪','变蛋枪'],['疾跑','疾跑'],['中毒','中毒'],['雪兔','雪兔']];
  const counts = {items:store.items.length,buffs:store.buffs.length,blocks:store.blocks.length,mobs:store.mobs.length,particles:store.particles.length,sounds:store.sounds.length,talk:store.talk.length};
  const libCards = NAV.map(([key, label, ic]) => { const cnt = key === 'search' ? '8 大类' : key === 'materials' ? '<span id="matCount">…</span>' : key === 'skins' ? '<span id="skinCount">…</span>' : num(counts[key] || 0) + ' 条'; const desc = {items:'方块、工具、装备、账号物品……全部道具资料一查便知。',buffs:'全部状态效果，可按类型筛选查看。',blocks:'硬度、爆炸抗性、光源、采集工具与掉落物。',mobs:'怪物、动物、村民、Boss……属性与掉落物。',particles:'烟雾、爆炸、光效、粒子……分类与路径。',sounds:'脚步、行为、受击、待机、技能……时长与路径。',talk:'渔村、冰原、沙漠商人、蘑菇村、萌宠村……',skins:'全部皮肤立绘、模型 ID、描述与特别效果。',search:'一个关键词同时搜道具、状态、方块、生物、特效、音效和台词。',materials:'迷你世界吧唧屋素材 · 按文件夹浏览，多选打包下载。'}[key]; return `<a class="lib-card" href="${PAGE_FILE[key]}"><span class="lib-ico">${svg(ic)}</span><b>${label}</b><p>${desc}</p><span class="lib-foot"><i>${cnt}</i><em>进入 →</em></span></a>`; }).join('');
  v.innerHTML = `<section class="hero"><span class="eyebrow">迷你玩家自己的资料站</span><h1>迷你世界 <em>Wiki</em></h1><p>官方近期更新 · 道具、状态、方块、生物、特效、音效、村民台词，一个搜索全查到。</p><form class="hero-search" id="heroForm" role="search"><span>${svg('search')}</span><input id="heroInput" type="search" placeholder="搜道具 / 状态 / 方块 / 生物 / 台词…" autocomplete="off" enterhint="search"><button>搜索</button></form></section>
  <h2 class="sec-title">官方近期更新</h2><div id="updates">${upHtml}</div>
  <div class="stats">${statCards.map(([k, lb]) => `<div class="stat"><strong>${store[k].length ? num(store[k].length) : '—'}</strong><span>${lb}</span></div>`).join('')}</div>
  <h2 class="sec-title">热门推荐</h2><div class="hot-row">${hot.map(([lb, q]) => `<a href="search.html?q=${encodeURIComponent(q)}"># ${esc(lb)}</a>`).join('')}</div>
  <h2 class="sec-title">图鉴库</h2><div class="lib-grid">${libCards}</div>`;
  const hf = $('#heroForm'); hf?.addEventListener('submit', e => { e.preventDefault(); const q = $('#heroInput').value.trim(); if (!q) return toast('先输入要搜索的名称或 ID'); location.href = isPathQuery(q) ? 'material.html?q=' + encodeURIComponent(q) : 'search.html?q=' + encodeURIComponent(q); });
  fetch('https://hhgzs-hhbh.github.io/-/api/skin/png.json', {cache:'no-cache'}).then(r => r.json()).then(d => { let n = 0; Object.keys(d).forEach(k => n += Object.keys(d[k] || {}).length); const el = $('#skinCount'); if (el) el.textContent = num(n) + ' 张立绘'; }).catch(() => { const el = $('#skinCount'); if (el) el.textContent = '—'; });
  fetch('https://hhgzs-hhbh.github.io/-/wiki/png/list.json', {cache:'no-cache'}).then(r => r.json()).then(d => { let n = 0; Object.keys(d || {}).forEach(k => { if (k === 'retcode' || k === 'message' || k === 'data') return; const o = d[k]; if (o && typeof o === 'object') Object.keys(o).forEach(i => { if (typeof o[i] === 'string' && o[i].trim()) n++; }); }); const el = $('#matCount'); if (el) el.textContent = n ? num(n) + ' 个素材' : '—'; }).catch(() => { const el = $('#matCount'); if (el) el.textContent = '—'; });
}

export function renderItems() {
  const v = $('#view'), params = new URLSearchParams(location.search);
  let filter = params.get('cat') || 'all', ver = +params.get('ver') || 0, pending = params.get('item') || '';
  const draw = () => {
    const base = ver ? store.items.filter(x => x.ver === ver) : store.items;
    if (filter !== 'all' && !base.some(x => x.cat === filter)) filter = 'all';
    const cm = new Map(); base.forEach(x => cm.set(x.cat, (cm.get(x.cat) || 0) + 1));
    const cats = [...cm].map(([k, c]) => ({k, c})).sort((a, b) => (a.k === '未分类') - (b.k === '未分类') || b.c - a.c || a.k.localeCompare(b.k, 'zh-CN'));
    const vers = store.itemVers;
    const list = filter === 'all' ? base : base.filter(x => x.cat === filter);
    const url = new URLSearchParams(); if (filter !== 'all') url.set('cat', filter); if (ver) url.set('ver', ver); history.replaceState(null, '', 'item.html' + (url.toString() ? '?' + url : ''));
    v.innerHTML = `<div class="page-head"><div><h1>道具库</h1><p id="count">${ver ? ver + ' 版新增' : '共'} ${filter !== 'all' ? ' · ' + esc(filter) : ''} ${num(list.length)} 条</p></div></div><div class="chips" id="verChips">${vers.length ? chip('0', '全部版本', store.items.length, !ver) + vers.map(x => chip(String(x.ver), x.ver + ' 版新增', x.count, x.ver === ver)).join('') : ''}</div><div class="chips" id="catChips">${chip('all', '全部', base.length, filter === 'all') + cats.map(c => chip(c.k, c.k, c.c, c.k === filter)).join('')}</div><div class="grid" id="grid"></div><div id="sentinel"></div><p class="end" id="end" hidden>已显示全部</p>`;
    v.querySelector('#verChips').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; ver = +b.dataset.k; draw(); };
    v.querySelector('#catChips').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; filter = b.dataset.k; draw(); };
    lazyList({box:$('#grid'), sentinel:$('#sentinel'), end:$('#end'), list, batch:90, render:cardHtml.item, empty:'这个筛选条件下暂时没有道具'});
  };
  draw(); if (pending) { pending = ''; const it = store.itemMap.get(pending); it ? openItem(it) : toast('没有找到该道具'); }
}
export function renderBuffs() {
  const v = $('#view'), params = new URLSearchParams(location.search); let filter = params.get('cat') || 'all';
  if (!['all','buff','debuff','special','none'].includes(filter)) filter = 'all';
  const draw = () => {
    if (filter !== 'all' && !store.buffCats.some(c => c.key === filter)) filter = 'all';
    const list = filter === 'all' ? store.buffs : store.buffs.filter(x => x.cat === filter);
    const url = new URLSearchParams(); if (filter !== 'all') url.set('cat', filter); history.replaceState(null, '', 'buff.html' + (url.toString() ? '?' + url : ''));
    v.innerHTML = `<div class="page-head"><div><h1>状态库</h1><p>${filter === 'all' ? '共' : esc(FLAG_MAP[filter][0]) + ' ·'} ${num(list.length)} 条</p></div></div><div class="chips" id="chips">${chip('all', '全部', store.buffs.length, filter === 'all') + store.buffCats.map(c => chip(c.key, c.label, c.count, c.key === filter)).join('')}</div><div class="grid" id="grid"></div><div id="sentinel"></div><p class="end" id="end" hidden>已显示全部</p>`;
    $('#chips').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; filter = b.dataset.k; draw(); };
    lazyList({box:$('#grid'), sentinel:$('#sentinel'), end:$('#end'), list, batch:60, render:cardHtml.buff, empty:'这个分类下暂时没有状态'});
  };
  draw(); const pending = params.get('item'); if (pending) { const b = store.buffMap.get(pending); b ? openBuff(b) : toast('没有找到该状态'); }
}
const SIMPLE = {
  blocks:{title:'方块库',file:'block.html',batch:90,render:cardHtml.block,empty:'这个分类下暂时没有方块'},
  mobs:{title:'生物库',file:'mob.html',batch:60,render:cardHtml.mob,empty:'这个分类下暂时没有生物'},
  particles:{title:'特效库',file:'particle.html',batch:90,render:cardHtml.particle,empty:'这个分类下暂时没有特效'},
  sounds:{title:'音效库',file:'sound.html',batch:90,render:cardHtml.sound,empty:'这个分类下暂时没有音效'}
};
export function renderSimple(key) {
  const cfg = SIMPLE[key], v = $('#view'), params = new URLSearchParams(location.search); let filter = params.get('cat') || 'all';
  const draw = () => {
    const all = store[key], cats = store[key + 'Cats'] || [];
    if (filter !== 'all' && !cats.some(c => c.key === filter)) filter = 'all';
    const list = filter === 'all' ? all : all.filter(x => x.cat === filter);
    const url = new URLSearchParams(); if (filter !== 'all') url.set('cat', filter); history.replaceState(null, '', cfg.file + (url.toString() ? '?' + url : ''));
    v.innerHTML = `<div class="page-head"><div><h1>${cfg.title}</h1><p>${filter === 'all' ? '共' : esc(filter) + ' ·'} ${num(list.length)} 条</p></div></div><div class="chips" id="chips">${chip('all', '全部', all.length, filter === 'all') + cats.map(c => chip(c.key, c.label, c.count, c.key === filter)).join('')}</div><div class="grid" id="grid"></div><div id="sentinel"></div><p class="end" id="end" hidden>已显示全部</p>`;
    $('#chips').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; filter = b.dataset.k; draw(); };
    lazyList({box:$('#grid'), sentinel:$('#sentinel'), end:$('#end'), list, batch:cfg.batch, render:cfg.render, empty:cfg.empty});
  };
  draw(); const pending = params.get('item'); if (pending) openByKind(key.slice(0, -1), pending);
}
export function renderTalk() {
  const v = $('#view'), params = new URLSearchParams(location.search); let filter = params.get('cat') || 'all';
  const draw = () => {
    const cats = store.talkCats; if (filter !== 'all' && !cats.some(c => c.key === filter)) filter = 'all';
    const list = filter === 'all' ? store.talk : store.talk.filter(x => x.cat === filter);
    const url = new URLSearchParams(); if (filter !== 'all') url.set('cat', filter); history.replaceState(null, '', 'talk.html' + (url.toString() ? '?' + url : ''));
    v.innerHTML = `<div class="page-head"><div><h1>村民台词库</h1><p>${filter === 'all' ? '共' : esc(filter) + ' ·'} ${num(list.length)} 条台词</p></div></div><div class="chips" id="chips">${chip('all', '全部', store.talk.length, filter === 'all') + cats.map(c => chip(c.key, c.label, c.count, c.key === filter)).join('')}</div><div class="quotes" id="grid"></div><div id="sentinel"></div><p class="end" id="end" hidden>已显示全部</p>`;
    $('#chips').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; filter = b.dataset.k; draw(); };
    lazyList({box:$('#grid'), sentinel:$('#sentinel'), end:$('#end'), list, batch:120, render:cardHtml.talk, empty:'这个身份下暂时没有台词'});
  };
  draw();
}
let skinState = null;
export function renderSkins() {
  const v = $('#view');
  skinState = skinState || {tag:'all', order:'asc'};
  const draw = () => {
    const all = store.skins; const cats = store.skinCats;
    let list = all.slice(); if (skinState.tag !== 'all') list = list.filter(s => (s.tag || '普通') === skinState.tag);
    list.sort((a, b) => (a.idNum - b.idNum) * (skinState.order === 'asc' ? 1 : -1));
    v.innerHTML = `<div class="page-head"><div><h1>皮肤图鉴</h1><p>${skinState.tag === 'all' ? '共' : esc(skinState.tag) + ' ·'} ${num(list.length)} 款</p><button class="order-btn" id="orderBtn">ID ${skinState.order === 'asc' ? '正序 ↑' : '倒序 ↓'}</button></div></div><div class="chips" id="chips">${chip('all', '全部', all.length, skinState.tag === 'all') + cats.map(c => chip(c.key, c.label, c.count, c.key === skinState.tag)).join('')}</div><div class="skin-grid" id="grid"></div><div id="sentinel"></div><p class="end" id="end" hidden>已显示全部</p>`;
    $('#orderBtn').onclick = () => { skinState.order = skinState.order === 'asc' ? 'desc' : 'asc'; draw(); };
    $('#chips').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; skinState.tag = b.dataset.k; draw(); };
    lazyList({box:$('#grid'), sentinel:$('#sentinel'), end:$('#end'), list, batch:36, render:cardHtml.skin, empty:'这个分类下暂时没有皮肤'});
  };
  draw();
}
let searchSig = '', searchState = null;
export function renderSearch(forceQ) {
  const v = $('#view'), params = new URLSearchParams(location.search);
  const q = (forceQ ?? params.get('q') ?? '').trim(), scope = params.get('in') || '';
  if (!q) { v.innerHTML = `<div class="page-head"><div><h1>全站搜索</h1><p>一个关键词同时搜道具、状态、方块、生物、特效、音效、台词和皮肤。</p></div></div><div class="empty">输入关键词开始搜索</div>`; searchSig = ''; searchState = null; return; }
  const norm = s => String(s || '').toLowerCase();
  const match = (x, extra = '') => norm(x.name + ' ' + x.id + ' ' + (x.cat || '') + ' ' + extra).includes(norm(q));
  const groups = [];
  if (scope === '' || scope === 'items') groups.push({key:'items',title:'道具',items:store.items.filter(x => !store.errs.items && match(x, x.desc)),render:cardHtml.item,batch:60,file:'item.html'});
  if (scope === '' || scope === 'buffs') groups.push({key:'buffs',title:'状态',items:store.buffs.filter(x => match(x, x.desc)),render:cardHtml.buff,batch:40,file:'buff.html'});
  if (scope === '' || scope === 'blocks') groups.push({key:'blocks',title:'方块',items:store.blocks.filter(x => match(x)),render:cardHtml.block,batch:60,file:'block.html'});
  if (scope === '' || scope === 'mobs') groups.push({key:'mobs',title:'生物',items:store.mobs.filter(x => match(x, x.desc)),render:cardHtml.mob,batch:60,file:'mob.html'});
  if (scope === '' || scope === 'particles') groups.push({key:'particles',title:'特效',items:store.particles.filter(x => match(x, x.path)),render:cardHtml.particle,batch:60,file:'particle.html'});
  if (scope === '' || scope === 'sounds') groups.push({key:'sounds',title:'音效',items:store.sounds.filter(x => match(x, x.path)),render:cardHtml.sound,batch:60,file:'sound.html'});
  if (scope === '' || scope === 'talk') groups.push({key:'talk',title:'村民台词',items:store.talk.filter(x => norm(x.text + ' ' + x.cat + ' ' + x.id).includes(norm(q))),render:cardHtml.talk,batch:60,file:'talk.html'});
  if (scope === '' || scope === 'skins') groups.push({key:'skins',title:'皮肤图鉴',items:store.skins.filter(x => norm(x.name + ' ' + x.model + ' ' + x.desc + ' ' + (x.tag || '')).includes(norm(q))),render:cardHtml.skin,batch:36,file:'skin.html'});
  const total = groups.reduce((s, g) => s + g.items.length, 0);
  const sig = q + '|' + scope;
  if (searchSig !== sig) { searchSig = sig; searchState = {shown:new Map(groups.map(g => [g.key, 0]))}; }
  v.innerHTML = `<div class="page-head"><div><h1>搜索结果</h1><p>关键词「${esc(q)}」${scope ? ' · 限定' + esc(VIEW_META[scope]?.label || scope) : ''} · 共 ${num(total)} 条</p></div></div>${total === 0 ? '<div class="empty">没有找到相关内容，换个关键词试试</div>' : groups.map(g => g.items.length ? `<section class="search-group" data-group="${g.key}"><h2 class="sec-title">${g.title}<span>${num(g.items.length)} 条</span></h2><div class="grid ${g.key === 'talk' ? 'quotes' : g.key === 'skins' ? 'skin-grid' : ''}" id="sg-${g.key}"></div><div class="more-wrap" id="mw-${g.key}"></div></section>` : '').join('')}`;
  groups.forEach(g => {
    if (!g.items.length) return;
    const box = $('#sg-' + g.key), wrap = $('#mw-' + g.key);
    const paint = reset => {
      let n = reset ? 0 : searchState.shown.get(g.key);
      const add = g.items.slice(n, n + g.batch); box.insertAdjacentHTML('beforeend', add.map(g.render).join('')); n += add.length; searchState.shown.set(g.key, n);
      wrap.innerHTML = n < g.items.length ? `<button class="load-btn" data-more="${g.key}">加载更多（还有 ${num(g.items.length - n)} 条）</button>` : '';
    };
    paint(true);
    wrap.onclick = e => { const b = e.target.closest('[data-more]'); if (!b) return; let n = searchState.shown.get(g.key); const add = g.items.slice(n, n + g.batch); box.insertAdjacentHTML('beforeend', add.map(g.render).join('')); n += add.length; searchState.shown.set(g.key, n); wrap.innerHTML = n < g.items.length ? `<button class="load-btn" data-more="${g.key}">加载更多（还有 ${num(g.items.length - n)} 条）</button>` : ''; };
  });
}
let mat = null;
const normFolder = s => String(s || '').trim().replace(/^https?:\/\/[^/]+\//i, '').replace(/^\/?wiki\/png\//i, '').replace(/^\/+/, '').replace(/^(迷你世界素材库|迷你世界吧唧屋)\/+/, '').replace(/^迷你世界吧唧屋$/, '').replace(/\/+$/, '');
export function renderMaterials() {
  const v = $('#view'), params = new URLSearchParams(location.search);
  mat = {rawFolder:params.get('folder') || '', path:'', q:'', files:[], selected:new Set(), shown:0, io:null};
  const findNode = path => { if (!path) return store.matTree; let cur = store.matTree; for (const seg of path.split('/')) { if (seg === '迷你世界素材库') continue; cur = cur.children.find(c => c.name === seg); if (!cur) return null; } return cur; };
  const allFiles = node => { let out = [...node.files]; node.children.forEach(c => out = out.concat(allFiles(c))); return out; };
  const resolvePath = s => {
    const noRoot = normFolder(s).replace(/^迷你世界素材库\/?/, '');
    if (!noRoot) return null; const low = noRoot.toLowerCase();
    if (low === '迷你世界吧唧屋') return {type:'folder', path:''};
    const relOf = p => p.replace(/^迷你世界素材库\/?/, '').replace(/^迷你世界吧唧屋\/?/, '');
    const nodes = []; const walk = n => n.children.forEach(c => { nodes.push({type:'folder', path:c.path}); walk(c); }); walk(store.matTree);
    const nf = nodes.find(n => relOf(n.path).toLowerCase() === relOf(low) || n.path.toLowerCase() === low); if (nf) return nf;
    const file = allFiles(store.matTree).find(f => { const rel = (f.folder ? f.folder + '/' : '') + f.file; return rel.toLowerCase() === relOf(low) || f.key.toLowerCase().endsWith('/' + relOf(low)) || f.file.toLowerCase() === low; });
    return file ? {type:'file', entry:file} : null;
  };
  const syncUrl = () => { const p = new URLSearchParams(); if (mat.path) p.set('folder', mat.path); if (mat.q) p.set('q', mat.q); history.replaceState(null, '', 'material.html' + (p.toString() ? '?' + p : '')); };
  const updateBar = () => { const bar = $('#matBar'); if (!bar) return; bar.hidden = !mat.selected.size; const n = $('#selN'); if (n) n.textContent = mat.selected.size; };
  const openFolder = path => { mat.path = path || ''; mat.q = ''; mat.selected.clear(); syncUrl(); paint(); };
  const goSearch = s => {
    const raw = s.trim();
    if (isPathQuery(raw) || /^\/?S\d+\/\d+\.png$/i.test(raw)) { const hit = resolvePath(raw); if (hit?.type === 'file') { mat.path = hit.entry.folderPath; mat.q = ''; syncUrl(); paint(); return; } if (hit?.type === 'folder') return openFolder(hit.path); }
    mat.q = raw; syncUrl(); const focused = document.activeElement?.id === 'matQ'; paint();
    if (focused) { const inp = $('#matQ'); if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); } }
  };
  const paintFiles = () => {
    const box = $('#matList'); if (!box) return;
    mat.io?.disconnect(); mat.io = null;
    const files = mat.files; let end = $('#matEnd'), sen = $('#matSentinel'); end.hidden = true;
    const add = () => {
      if (!files.length) return;
      const part = files.slice(mat.shown, mat.shown + 60);
      box.insertAdjacentHTML('beforeend', part.map(f => `<div class="row file" data-key="${esc(f.key)}"><label class="tick"><input type="checkbox" data-check="${esc(f.key)}"${mat.selected.has(f.key) ? ' checked' : ''}><span></span></label><img src="${esc(f.url)}" alt="${esc(f.file)}" loading="lazy" decoding="async" fetchpriority="low"><div class="row-info"><b>${esc(f.file)}</b><small>${mat.q ? esc(f.folder || '迷你世界吧唧屋') : 'PNG 图片'}</small></div></div>`).join(''));
      mat.shown += part.length;
      if (mat.shown < files.length) { mat.io = new IntersectionObserver(es => { if (es[0].isIntersecting) { mat.io?.disconnect(); add(); } }, {rootMargin:'400px'}); mat.io.observe(sen); } else end.hidden = false;
    };
    add();
  };
  const paint = () => {
    const node = findNode(mat.path) || store.matTree; if (!node) { mat.path = ''; return paint(); }
    const crumbs = [{label:'迷你世界素材库', path:''}]; let acc = ''; mat.path.split('/').filter(Boolean).forEach(seg => { acc = acc ? acc + '/' + seg : seg; crumbs.push({label:seg, path:acc}); });
    let dirHtml = '';
    if (mat.q) { const ql = mat.q.toLowerCase(); mat.files = allFiles(store.matTree).filter(e => e.key.toLowerCase().includes(ql) || e.file.toLowerCase().includes(ql)); }
    else { mat.files = node.files; dirHtml = node.children.map(c => `<div class="row dir" data-open="${esc(c.path)}"><span class="row-ico">${svg('folder')}</span><b>${esc(c.name)}</b><em>${num(c.count)} 个文件</em></div>`).join(''); }
    mat.shown = 0;
    v.innerHTML = `<div class="mat-head"><div class="mat-title"><span class="lib-ico">${svg('materials')}</span><div><h1>迷你世界素材库</h1><p>${mat.q ? '搜索「' + esc(mat.q) + '」' : '共 ' + num(node.count) + ' 个素材'}</p></div></div><div class="mat-tools"><button class="ghost-btn" id="selectAll">全选本页</button><div class="mat-search"><span>${svg('search')}</span><input id="matQ" type="search" placeholder="搜索或直接定位" value="${esc(mat.q)}" autocomplete="off" enterhint="search"></div></div><div class="crumbs">${crumbs.map((c, i) => i === crumbs.length - 1 ? `<b>${esc(c.label)}</b>` : `<a data-crumb="${esc(c.path)}">${esc(c.label)}</a><i>/</i>`).join('')}${mat.q ? `<i>/</i><b>搜索结果</b>` : ''}</div></div><div class="file-list" id="matList">${dirHtml}${(!mat.files.length && !dirHtml) ? '<p class="empty">' + (mat.q ? '没有找到相关素材' : '这个文件夹是空的') + '</p>' : ''}</div><div id="matSentinel"></div><p class="end" id="matEnd" hidden>已显示全部</p><div class="mat-bar" id="matBar" hidden><span>已选 <b id="selN">0</b> 个</span><button id="clearSel">清空</button><button class="dl" id="dlSel">下载所选</button></div>`;
    $('#selectAll').onclick = () => { if (!mat.files.length) return; const allOn = mat.files.every(f => mat.selected.has(f.key)); mat.files.forEach(f => allOn ? mat.selected.delete(f.key) : mat.selected.add(f.key)); paint(); };
    $('#matQ').oninput = debounce(e => goSearch(e.target.value), 400);
    $('#matQ').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); goSearch(e.target.value); const inp = $('#matQ'); inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); } };
    v.querySelectorAll('[data-crumb]').forEach(a => a.onclick = () => openFolder(a.dataset.crumb));
    v.querySelectorAll('.dir').forEach(d => d.onclick = () => openFolder(d.dataset.open));
    $('#clearSel').onclick = () => { mat.selected.clear(); paint(); };
    $('#dlSel').onclick = async () => {
      const sel = mat.files.filter(f => mat.selected.has(f.key)); if (!sel.length) return toast('先勾选要下载的素材');
      if (sel.length === 1) return saveFile(sel[0]);
      toast('正在打包 ' + sel.length + ' 个文件…');
      try { const parts = []; for (const f of sel) { const r = await fetch(f.url); if (!r.ok) throw Error('HTTP ' + r.status); parts.push({name:(f.folder ? f.folder + '/' : '') + f.file, data:new Uint8Array(await r.arrayBuffer())}); } downloadBlob(makeZip(parts), '迷你世界素材_已选' + sel.length + '个.zip'); }
      catch (err) { toast('打包失败：' + (err.message || err)); }
    };
    paintFiles(); updateBar();
  };
  if (!mat.bound) {
    mat.bound = true;
    v.addEventListener('click', e => { const row = e.target.closest('.row.file'); if (!row || e.target.closest('.tick') || e.target.closest('a')) return; const entry = mat.files.find(f => f.key === row.dataset.key); if (entry) preview(entry); });
    v.addEventListener('change', e => { const c = e.target.closest('[data-check]'); if (!c) return; c.checked ? mat.selected.add(c.dataset.check) : mat.selected.delete(c.dataset.check); updateBar(); });
  }
  const doStart = () => {
    if (mat.rawFolder) { const hf = resolvePath(mat.rawFolder); if (hf?.type === 'folder') mat.path = hf.path; mat.rawFolder = ''; }
    const rawQ = params.get('q') || '';
    if (rawQ) { const hit = resolvePath(rawQ); if (hit?.type === 'file') { mat.path = hit.entry.folderPath; syncUrl(); paint(); return preview(hit.entry); } if (hit?.type === 'folder') mat.path = hit.path; else mat.q = rawQ; }
    syncUrl(); paint();
  };
  doStart();
}
function downloadBlob(blob, name) { const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); }
async function saveFile(f) {
  try { toast('正在下载：' + f.file); const r = await fetch(f.url); if (!r.ok) throw Error('HTTP ' + r.status); downloadBlob(await r.blob(), f.file); }
  catch { const a = document.createElement('a'); a.href = f.url; a.download = f.file; a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove(); }
}
export async function preview(f) {
  const html = `<div class="preview-head"><div><h2>${esc(f.file)}</h2><p class="mono">${esc(f.folderPath)}</p></div><button class="dl-one" id="dlOne">下载图片</button></div><div class="preview-pic" id="pvPic"><span class="pv-loading">大图加载中…</span></div>`;
  openSheet(html);
  $('#dlOne').onclick = () => saveUrl(f);
  const img = new Image(); img.fetchPriority = 'high'; img.loading = 'eager'; img.alt = f.file; img.src = f.url;
  const box = $('#pvPic');
  img.onload = () => { if ($('#pvPic')) { box.innerHTML = ''; box.appendChild(img); box.classList.add('ready'); } };
  img.onerror = () => { if ($('#pvPic')) box.innerHTML = '<span class="missing big">图片加载失败</span>'; };
}
function debounce(fn, ms) { let t; return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); }; }
export {loadAll} from './core.js';
