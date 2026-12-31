import {
  $, state, escapeHtml, parseRichText, infoItem, fmtDuration, fmtProb,
  copyText, showToast,
  QUALITY_META, BUFF_CAT_META, CLEAR_LABELS, PRIORITY_LABELS
} from './common.js?v=20261231g';
import { ensureItemExtras } from './data.js?v=20261231g';
const modalOverlay = $('modalOverlay');
const modalContent = $('modalContent');
const modalBody = $('modalBody');
const modalCloseBtn = $('modalCloseBtn');
export function itemCardHtml(it) {
  const q = QUALITY_META[it.ql];
  return '<div class="item-card" data-kind="item" data-id="' + escapeHtml(it.id) + '">' +
    '<div class="item-name">' +
      (q ? '<span class="q-dot" style="background:' + q.color + '" title="品质 ' + it.ql + '·' + q.label + '"></span>' : '') +
      escapeHtml(it.name) +
    '</div>' +
    '<div class="item-id">#' + escapeHtml(it.id) + '</div>' +
    (it.cat ? '<div class="card-tags"><span class="card-tag tag-type">' + escapeHtml(it.cat) + '</span></div>' : '') +
  '</div>';
}
export function buffCardHtml(b) {
  const cat = BUFF_CAT_META[b.cat] || BUFF_CAT_META.none;
  return '<div class="item-card" data-kind="buff" data-id="' + escapeHtml(b.id) + '">' +
    '<div class="item-name">' + escapeHtml(b.name) + '</div>' +
    '<div class="item-id">#' + escapeHtml(b.id) + '</div>' +
    '<div class="card-tags">' +
      '<span class="card-tag tag-' + b.cat + '">' + cat.label + '</span>' +
      (b.level ? '<span class="card-tag tag-level">Lv.' + b.level + '</span>' : '') +
      (b.natureLabel ? '<span class="card-tag tag-nature">' + escapeHtml(b.natureLabel) + '</span>' : '') +
    '</div>' +
  '</div>';
}
export function blockCardHtml(b) {
  return '<div class="item-card" data-kind="block" data-id="' + escapeHtml(b.id) + '">' +
    '<div class="item-name">' + escapeHtml(b.name) + '</div>' +
    '<div class="item-id">#' + escapeHtml(b.id) + '</div>' +
    '<div class="card-tags"><span class="card-tag tag-type">' + escapeHtml(b.cat) + '</span>' +
      (b.light > 0 ? '<span class="card-tag tag-light">光源 ' + b.light + '</span>' : '') +
    '</div>' +
  '</div>';
}
export function mobCardHtml(m) {
  const tags = ['<span class="card-tag tag-type">' + escapeHtml(m.cat) + '</span>'];
  if (m.life !== '') tags.push('<span class="card-tag tag-hp">生命 ' + escapeHtml(m.life) + '</span>');
  if (m.attack !== '') tags.push('<span class="card-tag tag-atk">攻击 ' + escapeHtml(m.attack) + '</span>');
  return '<div class="item-card" data-kind="mob" data-id="' + escapeHtml(m.id) + '">' +
    '<div class="item-name">' + escapeHtml(m.name) + '</div>' +
    '<div class="item-id">#' + escapeHtml(m.id) + '</div>' +
    '<div class="card-tags">' + tags.join('') + '</div>' +
  '</div>';
}
export function particleCardHtml(p) {
  return '<div class="item-card" data-kind="particle" data-id="' + escapeHtml(p.id) + '">' +
    '<div class="item-name">' + escapeHtml(p.name) + '</div>' +
    '<div class="item-id">#' + escapeHtml(p.id) + '</div>' +
    '<div class="card-tags"><span class="card-tag tag-type">' + escapeHtml(p.cat) + '</span>' +
      (p.playShort ? '<span class="card-tag tag-mode">' + escapeHtml(p.playShort) + '</span>' : '') +
    '</div>' +
  '</div>';
}
export function soundCardHtml(s) {
  return '<div class="item-card" data-kind="sound" data-id="' + escapeHtml(s.id) + '">' +
    '<div class="item-name">' + escapeHtml(s.name) + '</div>' +
    '<div class="item-id">#' + escapeHtml(s.id) + '</div>' +
    '<div class="card-tags"><span class="card-tag tag-type">' + escapeHtml(s.cat) + '</span>' +
      (s.duration !== null ? '<span class="card-tag tag-dur">' + escapeHtml(fmtDuration(s.duration)) + '</span>' : '') +
    '</div>' +
  '</div>';
}
export function talkCardHtml(t) {
  return '<div class="talk-card">' +
    '<div class="talk-head">' +
      '<span class="talk-cat">' + escapeHtml(t.cat) + '</span>' +
      '<span class="talk-id">#' + escapeHtml(t.id) + '</span>' +
    '</div>' +
    '<div class="talk-text">' + parseRichText(t.text) + '</div>' +
  '</div>';
}
export function skinCardHtml(s) {
  const thumbInner = s.url
    ? '<img src="' + s.url + '" alt="' + escapeHtml(s.name) + '" loading="lazy" decoding="async">'
    : '<div class="skin-missing">皮肤立绘不存在</div>';
  return '<div class="item-card skin-card" data-kind="skin" data-id="' + escapeHtml(s.key) + '">' +
    '<div class="skin-thumb">' + thumbInner +
      (s.tag ? '<span class="skin-tag">' + escapeHtml(s.tag) + '</span>' : '') +
    '</div>' +
    '<div class="skin-name">' + escapeHtml(s.name) + '</div>' +
    (s.variant ? '<div class="skin-variant">' + escapeHtml(s.variant) + '</div>' : '') +
  '</div>';
}
export function openModal(html) {
  if (!modalOverlay) return;
  modalBody.innerHTML = html;
  modalBody.removeAttribute('data-item-id');
  modalContent.scrollTop = 0;
  modalBody.scrollTop = 0;
  modalOverlay.classList.add('active');
  document.body.classList.add('modal-open');
}
export function closeModal() {
  if (!modalOverlay) return;
  modalOverlay.classList.remove('active');
  document.body.classList.remove('modal-open');
}
function dropItemHtml(itemId) {
  const target = state.itemById ? state.itemById.get(itemId) : null;
  const name = target ? target.name : ('道具 #' + itemId);
  return '<span class="item-link" data-jump-id="' + escapeHtml(itemId) + '">' + escapeHtml(name) + '</span>';
}
function modalHead(name, id, tags, info) {
  let html = '';
  html += '<h2 class="modal-title" data-copy="' + escapeHtml(name) + '" title="点击复制名称">' + escapeHtml(name) + '</h2>';
  html += '<div class="modal-id" data-copy="' + escapeHtml(id) + '" title="点击复制ID">#' + escapeHtml(id) + '</div>';
  if (tags && tags.length) html += '<div class="modal-tags">' + tags.join('') + '</div>';
  if (info) html += '<div class="wiki-info-row">' + info + '</div>';
  return html;
}
function renderRecipes(it) {
  const recipes = state.recipeByItem.get(it.id);
  if (!recipes || !recipes.length) return '';
  let html = '<div class="effect-list recipe-list"><div class="desc-label">配方（' + recipes.length + '）</div>';
  recipes.forEach(function (r, idx) {
    html += '<div class="recipe-item">';
    if (recipes.length > 1) html += '<div class="recipe-title">配方 ' + (idx + 1) + '</div>';
    html += '<div class="recipe-mats">';
    r.mats.forEach(function (m, i) {
      if (i > 0) html += '<span class="recipe-plus">+</span>';
      html += '<span class="recipe-mat">' + dropItemHtml(m.id) +
        '<span class="recipe-count">×' + escapeHtml(String(m.count)) + '</span>' +
        '</span>';
    });
    html += '</div>';
    const meta = [];
    if (r.tableId === '11000' || !r.tableId) {
      meta.push('无需工具');
    } else {
      const tableItem = state.itemById ? state.itemById.get(r.tableId) : null;
      meta.push('制作台：' + (tableItem ? tableItem.name : ('道具 #' + r.tableId)));
    }
    meta.push('产出 ×' + r.resultCount);
    if (r.exp > 0) meta.push('消耗经验 ' + r.exp);
    if (r.level > 0) meta.push('解锁等级 ' + r.level);
    if (r.cook > 0) meta.push('烹饪 ' + (Math.round(r.cook) / 20) + ' 秒');
    r.cats.forEach(function (c) { meta.push(c); });
    html += '<div class="recipe-meta">' + escapeHtml(meta.join(' · ')) + '</div>';
    html += '</div>';
  });
  html += '</div>';
  return html;
}
export function openItemModal(it) {
  const q = QUALITY_META[it.ql] || null;
  const tags = ['<span class="card-tag tag-type">' + escapeHtml(it.cat) + '</span>'];
  if (it.ver > 0) tags.push('<span class="card-tag tag-new">' + it.ver + ' 版新增</span>');
  if (q) tags.push('<span class="card-tag" style="color:' + q.color + ';background:' + q.bg + '">品质 ' + it.ql + ' · ' + q.label + '</span>');
  let info = '';
  info += infoItem('类型', escapeHtml(it.cat));
  if (q) info += infoItem('品质', it.ql + ' 级 · ' + q.label);
  if (it.stack !== null && !Number.isNaN(it.stack)) info += infoItem('堆叠上限', escapeHtml(String(it.stack)));
  const tool = state.toolById.get(it.id);
  const gun = state.gunById.get(it.id);
  const damage = (gun && gun.attack > 0) ? gun.attack : ((tool && tool.attack > 0) ? tool.attack : 0);
  if (damage > 0) info += infoItem('伤害', escapeHtml(String(damage)));
  if (tool && tool.defense > 0) info += infoItem('物理防御', escapeHtml(String(tool.defense)));
  if (tool && tool.rangeDefense > 0) info += infoItem('远程防御', escapeHtml(String(tool.rangeDefense)));
  if (tool && tool.magicDefense > 0) info += infoItem('元素防御', escapeHtml(String(tool.magicDefense)));
  let html = modalHead(it.name, it.id, tags, info);
  html += '<div class="modal-desc-box"><div class="desc-label">描述</div><div class="desc-text">' + parseRichText(it.desc) + '</div></div>';
  if (it.getway && it.getway.trim()) {
    html += '<div class="modal-desc-box" style="margin-top:.8rem"><div class="desc-label">获取方式</div><div class="desc-text">' + parseRichText(it.getway) + '</div></div>';
  }
  if (state.extrasLoaded) {
    html += renderRecipes(it);
  } else {
    html += '<div class="extras-hint">正在读取扩展属性与配方…</div>';
  }
  openModal(html);
  modalBody.setAttribute('data-item-id', it.id);
  if (!state.extrasLoaded) {
    ensureItemExtras().then(function () {
      if (modalBody.getAttribute('data-item-id') === it.id && modalOverlay && modalOverlay.classList.contains('active')) {
        openItemModal(it);
      }
    });
  }
}
export function openBuffModal(b) {
  const cat = BUFF_CAT_META[b.cat] || BUFF_CAT_META.none;
  const tags = ['<span class="card-tag tag-' + b.cat + '">' + cat.label + '</span>'];
  if (b.level) tags.push('<span class="card-tag tag-level">Lv.' + b.level + '</span>');
  if (b.natureLabel) tags.push('<span class="card-tag tag-nature">' + escapeHtml(b.natureLabel) + '</span>');
  let info = '';
  if (b.level) info += infoItem('等级', 'Lv.' + b.level);
  info += infoItem('类型', cat.label);
  if (b.natureLabel) info += infoItem('状态类型', escapeHtml(b.natureLabel));
  info += infoItem('持续模式', b.continuous === null ? '—' : (b.continuous === 0 ? '无限时间' : '有限时间（' + escapeHtml(String(b.continuous)) + ' 秒）'));
  if (PRIORITY_LABELS[b.priority]) info += infoItem('优先级', PRIORITY_LABELS[b.priority]);
  if (CLEAR_LABELS[b.deathClear]) info += infoItem('死亡后', CLEAR_LABELS[b.deathClear]);
  if (CLEAR_LABELS[b.attackClear]) info += infoItem('主动攻击时', CLEAR_LABELS[b.attackClear]);
  if (CLEAR_LABELS[b.bruiseClear]) info += infoItem('受到伤害时', CLEAR_LABELS[b.bruiseClear]);
  if (b.hide === '1') info += infoItem('Buff 栏', '隐藏');
  if (b.pluginLabel) info += infoItem('插件编辑', b.pluginLabel);
  if (b.triggerLabel) info += infoItem('触发器开放', b.triggerLabel);
  let html = modalHead(b.name, b.id, tags, info);
  html += '<div class="modal-desc-box"><div class="desc-label">描述</div><div class="desc-text">' + parseRichText(b.desc) + '</div></div>';
  if (b.effects.length) {
    html += '<div class="effect-list"><div class="desc-label">效果库（' + b.effects.length + '）</div>';
    b.effects.forEach(function (e) {
      html += '<div class="effect-item"><b>效果库 ' + escapeHtml(e.id) + '</b><span>默认值 ' + escapeHtml(e.val || '—') + '</span></div>';
    });
    html += '</div>';
  }
  if (b.note) {
    html += '<div class="modal-note"><b>备注：</b>' + escapeHtml(b.note) + '</div>';
  }
  openModal(html);
}
export function openBlockModal(b) {
  const tags = ['<span class="card-tag tag-type">' + escapeHtml(b.cat) + '</span>'];
  if (b.light > 0) tags.push('<span class="card-tag tag-light">光源 ' + b.light + '</span>');
  let info = '';
  info += infoItem('类别', escapeHtml(b.cat));
  info += infoItem('硬度', escapeHtml(b.hardness === '' ? '—' : b.hardness));
  info += infoItem('爆炸抗性', escapeHtml(b.antiExplode === '' ? '—' : b.antiExplode));
  if (b.light > 0) info += infoItem('光源强度', String(b.light));
  if (b.mineTool) info += infoItem('采集工具', escapeHtml(b.mineTool));
  if (b.toolLevel) info += infoItem('工具等级', escapeHtml(b.toolLevel + '级'));
  let html = modalHead(b.name, b.id, tags, info);
  const drops = [];
  if (b.dropTool) drops.push({ label: (b.mineTool ? b.mineTool : '工具') + '采集掉落', d: b.dropTool });
  if (b.dropTool2) drops.push({ label: '工具采集掉落 2', d: b.dropTool2 });
  if (b.dropHand) drops.push({ label: '空手掉落', d: b.dropHand });
  if (drops.length) {
    html += '<div class="effect-list"><div class="desc-label">掉落物</div>';
    drops.forEach(function (x) {
      html += '<div class="effect-item"><b>' + escapeHtml(x.label) + '：' + dropItemHtml(x.d.id) + '</b><span>' + fmtProb(x.d.prob) + '</span></div>';
    });
    html += '</div>';
  }
  openModal(html);
}
export function openMobModal(m) {
  const tags = ['<span class="card-tag tag-type">' + escapeHtml(m.cat) + '</span>'];
  if (m.canTame) tags.push('<span class="card-tag tag-tame">可驯养</span>');
  if (m.canTalk) tags.push('<span class="card-tag tag-talk">可对话</span>');
  let info = '';
  info += infoItem('类型', escapeHtml(m.cat));
  if (m.life !== '') info += infoItem('生命值', escapeHtml(m.life));
  if (m.attack !== '') info += infoItem('攻击力', escapeHtml(m.attack));
  if (m.atkType) info += infoItem('攻击方式', escapeHtml(m.atkType));
  if (m.armor !== '') info += infoItem('物理防御', escapeHtml(m.armor));
  if (m.speed !== '') info += infoItem('移动速度', escapeHtml(m.speed));
  if (m.exp !== '') info += infoItem('掉落经验', escapeHtml(m.exp));
  let html = modalHead(m.name, m.id, tags, info);
  if (m.desc && m.desc.trim()) {
    html += '<div class="modal-desc-box"><div class="desc-label">描述</div><div class="desc-text">' + parseRichText(m.desc) + '</div></div>';
  }
  if (m.drops.length) {
    html += '<div class="effect-list"><div class="desc-label">掉落物（' + m.drops.length + '）</div>';
    m.drops.forEach(function (d) {
      html += '<div class="effect-item"><b>' + dropItemHtml(d.id) + ' ×' + escapeHtml(String(d.num)) + '</b><span>' + fmtProb(d.prob) + '</span></div>';
    });
    html += '</div>';
  }
  openModal(html);
}
export function openParticleModal(p) {
  const tags = ['<span class="card-tag tag-type">' + escapeHtml(p.cat) + '</span>'];
  if (p.playMode) tags.push('<span class="card-tag tag-mode">' + escapeHtml(p.playMode) + '</span>');
  let info = '';
  info += infoItem('分类', escapeHtml(p.cat));
  if (p.fxType) info += infoItem('特效类型', escapeHtml(p.fxType));
  if (p.playMode) info += infoItem('播放模式', escapeHtml(p.playMode));
  info += infoItem('插件库开放', p.pluginOpen ? '是' : '否');
  info += infoItem('触发器开放', p.triggerOpen ? '是' : '否');
  if (p.sound) info += infoItem('音效名', escapeHtml(p.sound));
  if (p.icon) info += infoItem('图标名', escapeHtml(p.icon));
  let html = modalHead(p.name, p.id, tags, info);
  if (p.path) {
    html += '<div class="modal-desc-box"><div class="desc-label">特效路径</div><div class="desc-text path-text">' + escapeHtml(p.path) + '</div></div>';
  }
  openModal(html);
}
export function openSoundModal(s) {
  const tags = ['<span class="card-tag tag-type">' + escapeHtml(s.cat) + '</span>'];
  if (s.duration !== null) tags.push('<span class="card-tag tag-dur">' + escapeHtml(fmtDuration(s.duration)) + '</span>');
  let info = '';
  info += infoItem('分类', escapeHtml(s.cat));
  if (s.duration !== null) {
    info += infoItem('时长', escapeHtml(String(s.duration)) + ' ms（' + (s.duration / 1000).toFixed(2) + ' 秒）');
  }
  info += infoItem('插件库开放', s.pluginOpen ? '是' : '否');
  info += infoItem('触发器开放', s.triggerOpen ? '是' : '否');
  let html = modalHead(s.name, s.id, tags, info);
  if (s.path) {
    html += '<div class="modal-desc-box"><div class="desc-label">音效路径</div><div class="desc-text path-text">' + escapeHtml(s.path) + '</div></div>';
  }
  openModal(html);
}
export function openSkinModal(s) {
  const all = (state.skinImgsByModel && state.skinImgsByModel.get(s.model)) || [];
  const imgs = all.filter(function (im) { return im.url; });
  const tags = ['<span class="card-tag tag-type">皮肤</span>'];
  if (s.tag) tags.push('<span class="card-tag tag-type">' + escapeHtml(s.tag) + '</span>');
  if (s.variant) tags.push('<span class="card-tag tag-mode">' + escapeHtml(s.variant) + '</span>');
  let html = modalHead(s.name, s.model, tags, '');
  if (imgs.length) {
    html += '<div class="skin-gallery">' + imgs.map(function (im) {
      return '<img src="' + im.url + '" alt="' + escapeHtml(im.name) + '" loading="lazy" decoding="async">';
    }).join('') + '</div>';
  } else {
    html += '<div class="skin-gallery"><div class="skin-gallery-missing">皮肤立绘不存在</div></div>';
  }
  if (s.desc) {
    html += '<div class="modal-desc-box"><div class="desc-label">皮肤描述</div><div class="desc-text">' + parseRichText(s.desc) + '</div></div>';
  }
  if (s.features && s.features.length) {
    html += '<div class="modal-desc-box"><div class="desc-label">特别效果</div><div class="desc-text"><ul class="skin-feature-list">' +
      s.features.map(function (f) { return '<li>' + parseRichText(f) + '</li>'; }).join('') + '</ul></div></div>';
  }
  openModal(html);
}
export function openSimpleModal(name, item) {
  if (name === 'blocks') openBlockModal(item);
  else if (name === 'mobs') openMobModal(item);
  else if (name === 'particles') openParticleModal(item);
  else if (name === 'sounds') openSoundModal(item);
}
export function handleGridClick(e) {
  const card = e.target.closest('.item-card');
  if (!card) return;
  const kind = card.getAttribute('data-kind');
  const id = card.getAttribute('data-id');
  if (kind === 'item') {
    const it = state.itemById.get(id);
    if (it) openItemModal(it);
  } else if (kind === 'buff') {
    const b = state.buffById.get(id);
    if (b) openBuffModal(b);
  } else if (kind === 'block') {
    const b = state.blockById.get(id);
    if (b) openBlockModal(b);
  } else if (kind === 'mob') {
    const m = state.mobById.get(id);
    if (m) openMobModal(m);
  } else if (kind === 'particle') {
    const p = state.particleById.get(id);
    if (p) openParticleModal(p);
  } else if (kind === 'sound') {
    const s = state.soundById.get(id);
    if (s) openSoundModal(s);
  } else if (kind === 'skin') {
    const s = state.skinByKey.get(id);
    if (s) openSkinModal(s);
  }
}
export function bindModalEvents() {
  if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);
  if (modalOverlay) modalOverlay.addEventListener('click', function (e) { if (e.target === modalOverlay) closeModal(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });
  if (modalBody) {
    modalBody.addEventListener('click', function (e) {
      const link = e.target.closest('.item-link');
      if (link) {
        const id = link.getAttribute('data-jump-id');
        const target = state.itemById.get(id);
        if (target) openItemModal(target);
        else showToast('没有找到对应的道具');
        return;
      }
      const copyEl = e.target.closest('[data-copy]');
      if (copyEl) copyText(copyEl.getAttribute('data-copy'));
    });
  }
}
