import { $, state, fmt, escapeHtml, UPDATE_PREVIEW_COUNT, UPDATE_OTHER_VERSIONS } from './common.js?v=20261231g';
function updateHomeStats() {
  if (!$('statItems')) return;
  const map = [
    ['statItems', 'libItemsCount', 'items'],
    ['statBuffs', 'libBuffsCount', 'buffs'],
    ['statBlocks', 'libBlocksCount', 'blocks'],
    ['statMobs', 'libMobsCount', 'mobs'],
    ['statParticles', 'libParticlesCount', 'particles'],
    ['statSounds', 'libSoundsCount', 'sounds'],
    ['', 'libTalkCount', 'talk']
  ];
  map.forEach(function (m) {
    const statEl = $(m[0]);
    const countEl = $(m[1]);
    const list = state[m[2]] || [];
    const ok = !state.errors[m[2]] && list.length > 0;
    if (statEl) statEl.textContent = ok ? fmt(list.length) : '—';
    if (countEl) countEl.textContent = ok ? fmt(list.length) + ' 条' : '—';
  });
}
function renderUpdates() {
  const wrap = $('updatesWrap');
  if (!wrap) return;
  if (state.errors.items) {
    wrap.innerHTML = '<div class="loading">版本数据加载失败：' + escapeHtml(state.errors.items.message || state.errors.items) + '</div>';
    return;
  }
  if (!state.dataReady) {
    wrap.innerHTML = '<div class="loading">正在读取版本数据…</div>';
    return;
  }
  if (!state.itemVersions.length) {
    wrap.innerHTML = '<div class="empty-state">暂时没有版本更新数据</div>';
    return;
  }
  const latest = state.itemVersions[0];
  const latestItems = state.items.filter(function (it) { return it.ver === latest.ver; });
  const preview = latestItems.slice(0, UPDATE_PREVIEW_COUNT);
  let html = '<div class="update-feature">';
  html += '<div class="update-feature-head">';
  html += '<span class="update-badge">最新版本 · ' + latest.ver + ' 版</span>';
  html += '<h3 class="update-title">新增 ' + fmt(latest.count) + ' 条道具</h3>';
  html += '<p class="update-desc">官方 ' + latest.ver + ' 版新增的道具已收入图鉴，点名称就能直接看详情。</p>';
  html += '</div>';
  html += '<div class="update-items">';
  preview.forEach(function (it) {
    html += '<a class="update-item" href="item.html?item=' + encodeURIComponent(it.id) + '">' + escapeHtml(it.name) + '</a>';
  });
  html += '</div>';
  html += '<a class="update-more" href="item.html?ver=' + latest.ver + '">查看全部 ' + fmt(latest.count) + ' 条 →</a>';
  html += '</div>';
  const others = state.itemVersions.slice(1, 1 + UPDATE_OTHER_VERSIONS);
  if (others.length) {
    html += '<div class="update-list">';
    others.forEach(function (v) {
      html += '<a class="update-row" href="item.html?ver=' + v.ver + '">' +
        '<span class="update-ver">' + v.ver + ' 版</span>' +
        '<span class="update-count">新增 ' + fmt(v.count) + ' 条道具</span>' +
        '<span class="update-go">查看 →</span>' +
        '</a>';
    });
    html += '</div>';
  }
  wrap.innerHTML = html;
}
function updateSkinCount() {
  const el = $('libSkinsCount');
  if (!el) return;
  fetch('https://hhgzs-hhbh.github.io/-/api/skin/png.json', { cache: 'no-cache' })
    .then(function (res) { if (!res.ok) throw new Error('HTTP ' + res.status); return res.json(); })
    .then(function (data) {
      let n = 0;
      Object.keys(data).forEach(function (k) { n += Object.keys(data[k] || {}).length; });
      el.textContent = fmt(n) + ' 张立绘';
    })
    .catch(function () { el.textContent = '—'; });
}
function updateMaterialCount() {
  const el = $('libMaterialsCount');
  if (!el) return;
  fetch('https://hhgzs-hhbh.github.io/-/wiki/png/list.json', { cache: 'no-cache' })
    .then(function (res) { if (!res.ok) throw new Error('HTTP ' + res.status); return res.json(); })
    .then(function (data) {
      let total = 0;
      let folders = 0;
      Object.keys(data || {}).forEach(function (k) {
        if (k === 'retcode' || k === 'message' || k === 'data') return;
        const v = data[k];
        if (v && typeof v === 'object' && !Array.isArray(v)) {
          let n = 0;
          Object.keys(v).forEach(function (id) { if (typeof v[id] === 'string' && v[id].trim()) n++; });
          if (n) { total += n; folders++; }
        }
      });
      el.textContent = total ? (fmt(total) + ' 个素材') : '—';
    })
    .catch(function () { el.textContent = '—'; });
}
export function initHomePage() {
  updateHomeStats();
  renderUpdates();
  updateSkinCount();
  updateMaterialCount();
}
