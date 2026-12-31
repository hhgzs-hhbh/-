import { $, state, escapeHtml, fmt, chipHtml, observeSentinel, showToast } from './common.js?v=20261231g';
import { itemCardHtml, openItemModal } from './cards.js?v=20261231g';
const BATCH_ITEMS = 90;
const ITEMS_PAGE = {
  initialized: false,
  filter: 'all',
  ver: 0,
  list: [],
  renderIndex: 0,
  observer: null,
  pendingItemId: ''
};
function baseItemsByVer() {
  return ITEMS_PAGE.ver ? state.items.filter(function (it) { return it.ver === ITEMS_PAGE.ver; }) : state.items;
}
function buildVerChips() {
  const wrap = $('verChips');
  if (!wrap) return;
  if (!state.itemVersions.length) { wrap.hidden = true; return; }
  wrap.hidden = false;
  let html = chipHtml('0', '全部版本', state.items.length);
  state.itemVersions.forEach(function (v) {
    html += chipHtml(String(v.ver), v.ver + ' 版新增', v.count);
  });
  wrap.innerHTML = html;
  wrap.querySelectorAll('.chip').forEach(function (btn) {
    btn.classList.toggle('active', Number(btn.dataset.key) === ITEMS_PAGE.ver);
    btn.addEventListener('click', function () {
      ITEMS_PAGE.ver = Number(btn.dataset.key) || 0;
      buildVerChips();
      buildItemChips();
      applyItemsFilter();
      syncItemsUrl();
    });
  });
}
function buildItemChips() {
  const wrap = $('itemsChips');
  if (!wrap) return;
  const base = baseItemsByVer();
  const counts = new Map();
  base.forEach(function (it) { counts.set(it.cat, (counts.get(it.cat) || 0) + 1); });
  const cats = Array.from(counts, function (entry) {
    return { label: entry[0], count: entry[1] };
  });
  cats.sort(function (a, b) {
    if (a.label === '未分类') return 1;
    if (b.label === '未分类') return -1;
    return b.count - a.count || a.label.localeCompare(b.label, 'zh-CN');
  });
  if (ITEMS_PAGE.filter !== 'all' && !counts.has(ITEMS_PAGE.filter)) {
    ITEMS_PAGE.filter = 'all';
  }
  let html = chipHtml('all', '全部', base.length);
  cats.forEach(function (c) { html += chipHtml(c.label, c.label, c.count); });
  wrap.innerHTML = html;
  wrap.querySelectorAll('.chip').forEach(function (btn) {
    btn.classList.toggle('active', btn.dataset.key === ITEMS_PAGE.filter);
    btn.addEventListener('click', function () {
      ITEMS_PAGE.filter = btn.dataset.key;
      wrap.querySelectorAll('.chip').forEach(function (x) { x.classList.toggle('active', x === btn); });
      applyItemsFilter();
      syncItemsUrl();
    });
  });
}
function applyItemsFilter() {
  const grid = $('itemsGrid');
  const end = $('itemsEnd');
  const badge = $('itemsCountBadge');
  if (ITEMS_PAGE.observer) { ITEMS_PAGE.observer.disconnect(); ITEMS_PAGE.observer = null; }
  const base = baseItemsByVer();
  ITEMS_PAGE.list = ITEMS_PAGE.filter === 'all' ? base : base.filter(function (it) { return it.cat === ITEMS_PAGE.filter; });
  ITEMS_PAGE.renderIndex = 0;
  grid.innerHTML = '';
  end.hidden = true;
  const parts = [];
  if (ITEMS_PAGE.ver) parts.push(ITEMS_PAGE.ver + ' 版新增');
  if (ITEMS_PAGE.filter !== 'all') parts.push(ITEMS_PAGE.filter);
  badge.textContent = (parts.length ? parts.join(' · ') + ' · ' : '共 ') + fmt(ITEMS_PAGE.list.length) + ' 条';
  if (!ITEMS_PAGE.list.length) {
    grid.innerHTML = '<div class="empty-state">这个筛选条件下暂时没有道具</div>';
    return;
  }
  renderItemsBatch();
}
function renderItemsBatch() {
  const grid = $('itemsGrid');
  const batch = ITEMS_PAGE.list.slice(ITEMS_PAGE.renderIndex, ITEMS_PAGE.renderIndex + BATCH_ITEMS);
  if (!batch.length) return;
  grid.insertAdjacentHTML('beforeend', batch.map(itemCardHtml).join(''));
  ITEMS_PAGE.renderIndex += batch.length;
  if (ITEMS_PAGE.renderIndex < ITEMS_PAGE.list.length) {
    ITEMS_PAGE.observer = observeSentinel($('itemsSentinel'), renderItemsBatch);
  } else {
    $('itemsEnd').hidden = false;
  }
}
function syncItemsUrl() {
  const params = new URLSearchParams();
  if (ITEMS_PAGE.filter !== 'all') params.set('cat', ITEMS_PAGE.filter);
  if (ITEMS_PAGE.ver) params.set('ver', ITEMS_PAGE.ver);
  const qs = params.toString();
  try { history.replaceState(null, '', 'item.html' + (qs ? '?' + qs : '')); } catch (e) {   }
}
export function initItemsView() {
  const grid = $('itemsGrid');
  if (!grid) return;
  const badge = $('itemsCountBadge');
  const end = $('itemsEnd');
  if (state.errors.items) {
    badge.textContent = '';
    end.hidden = true;
    grid.innerHTML = '<div class="loading">道具数据加载失败：' + escapeHtml(state.errors.items.message || state.errors.items) + '</div>';
    return;
  }
  if (!state.dataReady) {
    end.hidden = true;
    grid.innerHTML = '<div class="loading">正在加载道具数据…</div>';
    return;
  }
  if (!ITEMS_PAGE.initialized) {
    ITEMS_PAGE.initialized = true;
    const params = new URLSearchParams(location.search);
    const v = parseInt(params.get('ver'), 10);
    if (v > 0) ITEMS_PAGE.ver = v;
    const cat = params.get('cat');
    if (cat) ITEMS_PAGE.filter = cat;
    ITEMS_PAGE.pendingItemId = params.get('item') || '';
  }
  buildVerChips();
  buildItemChips();
  applyItemsFilter();
  if (ITEMS_PAGE.pendingItemId) {
    const wantId = ITEMS_PAGE.pendingItemId;
    ITEMS_PAGE.pendingItemId = '';
    const it = state.itemById.get(wantId);
    if (it) openItemModal(it);
    else showToast('没有找到该道具');
  }
}
