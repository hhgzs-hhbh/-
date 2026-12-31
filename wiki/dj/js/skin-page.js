import { $, state, fmt, escapeHtml, chipHtml, showToast } from './common.js?v=20261231a';
import { skinCardHtml, openSkinModal } from './cards.js?v=20261231a';
const SKIN_STATE = {
  initialized: false,
  filter: 'all',
  sort: 'desc',
  list: [],
  renderIndex: 0,
  observer: null,
  pendingSkin: ''
};
function syncSkinUrl() {
  const params = new URLSearchParams();
  if (SKIN_STATE.filter !== 'all') params.set('cat', SKIN_STATE.filter);
  params.set('sort', SKIN_STATE.sort);
  const qs = params.toString();
  try { history.replaceState(null, '', 'skin.html' + (qs ? '?' + qs : '')); } catch (e) {   }
}
const SKIN_BATCH = 18;
function observeSkinSentinel() {
  const io = new IntersectionObserver(function (entries) {
    if (entries[0].isIntersecting) {
      io.disconnect();
      renderSkinBatch();
    }
  }, { root: null, rootMargin: '250px 0px', threshold: 0 });
  io.observe($('skinsSentinel'));
  return io;
}
function renderSkinBatch() {
  const grid = $('skinsGrid');
  if (!grid) return;
  const batch = SKIN_STATE.list.slice(SKIN_STATE.renderIndex, SKIN_STATE.renderIndex + SKIN_BATCH);
  if (!batch.length) return;
  grid.insertAdjacentHTML('beforeend', batch.map(skinCardHtml).join(''));
  SKIN_STATE.renderIndex += batch.length;
  if (SKIN_STATE.renderIndex < SKIN_STATE.list.length) {
    SKIN_STATE.observer = observeSkinSentinel();
  } else {
    $('skinsEnd').hidden = false;
  }
}
function applySkinFilter() {
  const grid = $('skinsGrid');
  const end = $('skinsEnd');
  const badge = $('skinsCountBadge');
  if (!grid) return;
  if (SKIN_STATE.observer) { SKIN_STATE.observer.disconnect(); SKIN_STATE.observer = null; }
  const all = state.skins || [];
  let list = SKIN_STATE.filter === 'all'
    ? all
    : all.filter(function (s) { return (s.tag || '普通') === SKIN_STATE.filter; });
  const dir = SKIN_STATE.sort === 'asc' ? 1 : -1;
  list = list.slice().sort(function (a, b) {
    const d = (a.idNum || 0) - (b.idNum || 0);
    if (d !== 0) return d * dir;
    return (a.rank || 0) - (b.rank || 0);
  });
  SKIN_STATE.list = list;
  SKIN_STATE.renderIndex = 0;
  grid.innerHTML = '';
  end.hidden = true;
  badge.textContent = SKIN_STATE.filter === 'all'
    ? '共 ' + fmt(all.length) + ' 张立绘'
    : SKIN_STATE.filter + ' · ' + fmt(SKIN_STATE.list.length) + ' 张立绘';
  if (!SKIN_STATE.list.length) {
    grid.innerHTML = '<div class="empty-state">这个分类下暂时没有皮肤</div>';
    return;
  }
  renderSkinBatch();
}
export function initSkinsView() {
  const grid = $('skinsGrid');
  if (!grid) return;
  const badge = $('skinsCountBadge');
  const end = $('skinsEnd');
  const err = state.errors.skins || state.errors.skinPng;
  if (err) {
    badge.textContent = '';
    end.hidden = true;
    const name = state.errors.skins ? 'roleskin.csv' : '立绘清单 png.json';
    grid.innerHTML = '<div class="loading">皮肤数据加载失败（' + name + '）：' + escapeHtml((err && err.message) || err) + '</div>';
    return;
  }
  if (!state.dataReady) {
    end.hidden = true;
    grid.innerHTML = '<div class="loading">正在加载皮肤立绘数据…</div>';
    return;
  }
  const cats = state.skinCats || [];
  if (!SKIN_STATE.initialized) {
    SKIN_STATE.initialized = true;
    const params = new URLSearchParams(location.search);
    const cat = params.get('cat');
    if (cat && cats.some(function (c) { return c.key === cat; })) SKIN_STATE.filter = cat;
    SKIN_STATE.sort = params.get('sort') === 'asc' ? 'asc' : 'desc';
    SKIN_STATE.pendingSkin = params.get('skin') || '';
  }
  const sortAsc = $('skinSortAsc');
  const sortDesc = $('skinSortDesc');
  function syncSortButtons() {
    if (sortAsc) sortAsc.classList.toggle('active', SKIN_STATE.sort === 'asc');
    if (sortDesc) sortDesc.classList.toggle('active', SKIN_STATE.sort === 'desc');
  }
  if (sortAsc) sortAsc.addEventListener('click', function () {
    if (SKIN_STATE.sort === 'asc') return;
    SKIN_STATE.sort = 'asc'; syncSortButtons(); applySkinFilter(); syncSkinUrl();
  });
  if (sortDesc) sortDesc.addEventListener('click', function () {
    if (SKIN_STATE.sort === 'desc') return;
    SKIN_STATE.sort = 'desc'; syncSortButtons(); applySkinFilter(); syncSkinUrl();
  });
  syncSortButtons();
  const wrap = $('skinChips');
  const all = state.skins || [];
  let html = chipHtml('all', '全部', all.length);
  cats.forEach(function (c) { html += chipHtml(c.key, c.label, c.count); });
  wrap.innerHTML = html;
  wrap.querySelectorAll('.chip').forEach(function (btn) {
    btn.classList.toggle('active', btn.dataset.key === SKIN_STATE.filter);
    btn.addEventListener('click', function () {
      SKIN_STATE.filter = btn.dataset.key;
      wrap.querySelectorAll('.chip').forEach(function (x) { x.classList.toggle('active', x === btn); });
      applySkinFilter();
      syncSkinUrl();
    });
  });
  applySkinFilter();
  if (SKIN_STATE.pendingSkin) {
    const want = SKIN_STATE.pendingSkin;
    SKIN_STATE.pendingSkin = '';
    const target = state.skinByKey.get(want) || (state.skinImgsByModel.get(want) || [])[0];
    if (target) {
      if (SKIN_STATE.filter !== 'all' && (target.tag || '普通') !== SKIN_STATE.filter) {
        SKIN_STATE.filter = 'all';
        wrap.querySelectorAll('.chip').forEach(function (x) { x.classList.toggle('active', x.dataset.key === 'all'); });
        applySkinFilter();
      }
      openSkinModal(target);
    } else {
      showToast('没有找到对应皮肤');
    }
  }
}
