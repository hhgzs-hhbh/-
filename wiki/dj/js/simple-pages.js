import { $, state, escapeHtml, fmt, chipHtml, observeSentinel, showToast } from './common.js?v=20261231a';
import {
  blockCardHtml, mobCardHtml, particleCardHtml, soundCardHtml, openSimpleModal
} from './cards.js?v=20261231a';
const SIMPLE_LIBS = {
  blocks: {
    dataKey: 'blocks', byIdKey: 'blockById', catsKey: 'blockCats',
    grid: 'blocksGrid', chips: 'blockChips', badge: 'blocksCountBadge', end: 'blocksEnd', sentinel: 'blocksSentinel',
    file: 'block.html', title: '方块', batch: 90, card: blockCardHtml, emptyText: '这个分类下暂时没有方块'
  },
  mobs: {
    dataKey: 'mobs', byIdKey: 'mobById', catsKey: 'mobCats',
    grid: 'mobsGrid', chips: 'mobChips', badge: 'mobsCountBadge', end: 'mobsEnd', sentinel: 'mobsSentinel',
    file: 'mob.html', title: '生物', batch: 60, card: mobCardHtml, emptyText: '这个分类下暂时没有生物'
  },
  particles: {
    dataKey: 'particles', byIdKey: 'particleById', catsKey: 'particleCats',
    grid: 'particlesGrid', chips: 'particleChips', badge: 'particlesCountBadge', end: 'particlesEnd', sentinel: 'particlesSentinel',
    file: 'particle.html', title: '特效', batch: 90, card: particleCardHtml, emptyText: '这个分类下暂时没有特效'
  },
  sounds: {
    dataKey: 'sounds', byIdKey: 'soundById', catsKey: 'soundCats',
    grid: 'soundsGrid', chips: 'soundChips', badge: 'soundsCountBadge', end: 'soundsEnd', sentinel: 'soundsSentinel',
    file: 'sound.html', title: '音效', batch: 90, card: soundCardHtml, emptyText: '这个分类下暂时没有音效'
  }
};
const SIMPLE_STATE = {
  blocks: { initialized: false, filter: 'all', list: [], renderIndex: 0, observer: null, pendingItemId: '' },
  mobs: { initialized: false, filter: 'all', list: [], renderIndex: 0, observer: null, pendingItemId: '' },
  particles: { initialized: false, filter: 'all', list: [], renderIndex: 0, observer: null, pendingItemId: '' },
  sounds: { initialized: false, filter: 'all', list: [], renderIndex: 0, observer: null, pendingItemId: '' }
};
function syncSimpleUrl(name) {
  const cfg = SIMPLE_LIBS[name];
  const st = SIMPLE_STATE[name];
  const params = new URLSearchParams();
  if (st.filter !== 'all') params.set('cat', st.filter);
  const qs = params.toString();
  try { history.replaceState(null, '', cfg.file + (qs ? '?' + qs : '')); } catch (e) {   }
}
function renderSimpleBatch(name) {
  const cfg = SIMPLE_LIBS[name];
  const st = SIMPLE_STATE[name];
  const grid = $(cfg.grid);
  const batch = st.list.slice(st.renderIndex, st.renderIndex + cfg.batch);
  if (!batch.length) return;
  grid.insertAdjacentHTML('beforeend', batch.map(cfg.card).join(''));
  st.renderIndex += batch.length;
  if (st.renderIndex < st.list.length) {
    st.observer = observeSentinel($(cfg.sentinel), function () { renderSimpleBatch(name); });
  } else {
    $(cfg.end).hidden = false;
  }
}
function applySimpleFilter(name) {
  const cfg = SIMPLE_LIBS[name];
  const st = SIMPLE_STATE[name];
  const grid = $(cfg.grid);
  const end = $(cfg.end);
  const badge = $(cfg.badge);
  if (st.observer) { st.observer.disconnect(); st.observer = null; }
  const all = state[cfg.dataKey] || [];
  st.list = st.filter === 'all' ? all : all.filter(function (x) { return x.cat === st.filter; });
  st.renderIndex = 0;
  grid.innerHTML = '';
  end.hidden = true;
  badge.textContent = st.filter === 'all'
    ? '共 ' + fmt(all.length) + ' 条'
    : st.filter + ' · ' + fmt(st.list.length) + ' 条';
  if (!st.list.length) {
    grid.innerHTML = '<div class="empty-state">' + cfg.emptyText + '</div>';
    return;
  }
  renderSimpleBatch(name);
}
export function initSimpleLib(name) {
  const cfg = SIMPLE_LIBS[name];
  if (!cfg) return;
  const st = SIMPLE_STATE[name];
  const grid = $(cfg.grid);
  if (!grid) return;
  const badge = $(cfg.badge);
  const end = $(cfg.end);
  const err = state.errors[cfg.dataKey];
  if (err) {
    badge.textContent = '';
    end.hidden = true;
    grid.innerHTML = '<div class="loading">' + cfg.title + '数据加载失败：' + escapeHtml(err.message || err) + '</div>';
    return;
  }
  if (!state.dataReady) {
    end.hidden = true;
    grid.innerHTML = '<div class="loading">正在加载' + cfg.title + '数据…</div>';
    return;
  }
  const cats = state[cfg.catsKey] || [];
  if (!st.initialized) {
    st.initialized = true;
    const params = new URLSearchParams(location.search);
    const cat = params.get('cat');
    if (cat && cats.some(function (c) { return c.key === cat; })) st.filter = cat;
    st.pendingItemId = params.get('item') || '';
  }
  const wrap = $(cfg.chips);
  const all = state[cfg.dataKey] || [];
  let html = chipHtml('all', '全部', all.length);
  cats.forEach(function (c) { html += chipHtml(c.key, c.label, c.count); });
  wrap.innerHTML = html;
  wrap.querySelectorAll('.chip').forEach(function (btn) {
    btn.classList.toggle('active', btn.dataset.key === st.filter);
    btn.addEventListener('click', function () {
      st.filter = btn.dataset.key;
      wrap.querySelectorAll('.chip').forEach(function (x) { x.classList.toggle('active', x === btn); });
      applySimpleFilter(name);
      syncSimpleUrl(name);
    });
  });
  applySimpleFilter(name);
  if (st.pendingItemId) {
    const wantId = st.pendingItemId;
    st.pendingItemId = '';
    const target = state[cfg.byIdKey].get(wantId);
    if (target) openSimpleModal(name, target);
    else showToast('没有找到对应条目');
  }
}
