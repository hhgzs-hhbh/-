import { $, state, escapeHtml, fmt, chipHtml, observeSentinel, showToast, BUFF_CAT_META } from './common.js?v=20261231a';
import { buffCardHtml, openBuffModal } from './cards.js?v=20261231a';
const BATCH_BUFFS = 60;
const BUFFS_PAGE = {
  initialized: false,
  filter: 'all',
  list: [],
  renderIndex: 0,
  observer: null,
  pendingItemId: ''
};
function buildBuffChips() {
  const wrap = $('buffChips');
  if (!wrap) return;
  let html = chipHtml('all', '全部', state.buffs.length);
  state.buffCats.forEach(function (c) { html += chipHtml(c.key, c.label, c.count); });
  wrap.innerHTML = html;
  wrap.querySelectorAll('.chip').forEach(function (btn) {
    btn.classList.toggle('active', btn.dataset.key === BUFFS_PAGE.filter);
    btn.addEventListener('click', function () {
      BUFFS_PAGE.filter = btn.dataset.key;
      wrap.querySelectorAll('.chip').forEach(function (x) { x.classList.toggle('active', x === btn); });
      applyBuffFilter();
      syncBuffsUrl();
    });
  });
}
function applyBuffFilter() {
  const grid = $('buffsGrid');
  const end = $('buffsEnd');
  const badge = $('buffsCountBadge');
  if (BUFFS_PAGE.observer) { BUFFS_PAGE.observer.disconnect(); BUFFS_PAGE.observer = null; }
  BUFFS_PAGE.list = BUFFS_PAGE.filter === 'all' ? state.buffs : state.buffs.filter(function (b) { return b.cat === BUFFS_PAGE.filter; });
  BUFFS_PAGE.renderIndex = 0;
  grid.innerHTML = '';
  end.hidden = true;
  badge.textContent = BUFFS_PAGE.filter === 'all'
    ? '共 ' + fmt(state.buffs.length) + ' 条'
    : (BUFF_CAT_META[BUFFS_PAGE.filter] ? BUFF_CAT_META[BUFFS_PAGE.filter].label : BUFFS_PAGE.filter) + ' · ' + fmt(BUFFS_PAGE.list.length) + ' 条';
  if (!BUFFS_PAGE.list.length) {
    grid.innerHTML = '<div class="empty-state">这个分类下暂时没有状态</div>';
    return;
  }
  renderBuffBatch();
}
function renderBuffBatch() {
  const grid = $('buffsGrid');
  const batch = BUFFS_PAGE.list.slice(BUFFS_PAGE.renderIndex, BUFFS_PAGE.renderIndex + BATCH_BUFFS);
  if (!batch.length) return;
  grid.insertAdjacentHTML('beforeend', batch.map(buffCardHtml).join(''));
  BUFFS_PAGE.renderIndex += batch.length;
  if (BUFFS_PAGE.renderIndex < BUFFS_PAGE.list.length) {
    BUFFS_PAGE.observer = observeSentinel($('buffsSentinel'), renderBuffBatch);
  } else {
    $('buffsEnd').hidden = false;
  }
}
function syncBuffsUrl() {
  const params = new URLSearchParams();
  if (BUFFS_PAGE.filter !== 'all') params.set('cat', BUFFS_PAGE.filter);
  const qs = params.toString();
  try { history.replaceState(null, '', 'buff.html' + (qs ? '?' + qs : '')); } catch (e) {   }
}
export function initBuffsView() {
  const grid = $('buffsGrid');
  if (!grid) return;
  const badge = $('buffsCountBadge');
  const end = $('buffsEnd');
  if (state.errors.buffs) {
    badge.textContent = '';
    end.hidden = true;
    grid.innerHTML = '<div class="loading">状态数据加载失败：' + escapeHtml(state.errors.buffs.message || state.errors.buffs) + '</div>';
    return;
  }
  if (!state.dataReady) {
    end.hidden = true;
    grid.innerHTML = '<div class="loading">正在加载状态数据…</div>';
    return;
  }
  if (!BUFFS_PAGE.initialized) {
    BUFFS_PAGE.initialized = true;
    const params = new URLSearchParams(location.search);
    const cat = params.get('cat');
    if (cat && (cat === 'buff' || cat === 'debuff' || cat === 'special' || cat === 'none')) BUFFS_PAGE.filter = cat;
    BUFFS_PAGE.pendingItemId = params.get('item') || '';
  }
  buildBuffChips();
  applyBuffFilter();
  if (BUFFS_PAGE.pendingItemId) {
    const wantId = BUFFS_PAGE.pendingItemId;
    BUFFS_PAGE.pendingItemId = '';
    const b = state.buffById.get(wantId);
    if (b) openBuffModal(b);
    else showToast('没有找到该状态');
  }
}
