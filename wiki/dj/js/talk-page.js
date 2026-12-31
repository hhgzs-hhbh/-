import { $, state, fmt, escapeHtml, chipHtml, observeSentinel } from './common.js?v=20261231g';
import { talkCardHtml } from './cards.js?v=20261231g';
const TALK_STATE = {
  initialized: false,
  filter: 'all',
  list: [],
  renderIndex: 0,
  observer: null
};
function syncTalkUrl() {
  const params = new URLSearchParams();
  if (TALK_STATE.filter !== 'all') params.set('cat', TALK_STATE.filter);
  const qs = params.toString();
  try { history.replaceState(null, '', 'talk.html' + (qs ? '?' + qs : '')); } catch (e) {   }
}
function renderTalkBatch() {
  const grid = $('talkGrid');
  if (!grid) return;
  const batch = TALK_STATE.list.slice(TALK_STATE.renderIndex, TALK_STATE.renderIndex + 120);
  if (!batch.length) return;
  grid.insertAdjacentHTML('beforeend', batch.map(talkCardHtml).join(''));
  TALK_STATE.renderIndex += batch.length;
  if (TALK_STATE.renderIndex < TALK_STATE.list.length) {
    TALK_STATE.observer = observeSentinel($('talkSentinel'), renderTalkBatch);
  } else {
    $('talkEnd').hidden = false;
  }
}
function applyTalkFilter() {
  const grid = $('talkGrid');
  const end = $('talkEnd');
  const badge = $('talkCountBadge');
  if (!grid) return;
  if (TALK_STATE.observer) { TALK_STATE.observer.disconnect(); TALK_STATE.observer = null; }
  const all = state.talk || [];
  TALK_STATE.list = TALK_STATE.filter === 'all'
    ? all
    : all.filter(function (t) { return t.cat === TALK_STATE.filter; });
  TALK_STATE.renderIndex = 0;
  grid.innerHTML = '';
  end.hidden = true;
  badge.textContent = TALK_STATE.filter === 'all'
    ? '共 ' + fmt(all.length) + ' 条台词'
    : TALK_STATE.filter + ' · ' + fmt(TALK_STATE.list.length) + ' 条台词';
  if (!TALK_STATE.list.length) {
    grid.innerHTML = '<div class="empty-state">这个身份下暂时没有台词</div>';
    return;
  }
  renderTalkBatch();
}
export function initTalkView() {
  const grid = $('talkGrid');
  if (!grid) return;
  const badge = $('talkCountBadge');
  const end = $('talkEnd');
  const err = state.errors.talk;
  if (err) {
    badge.textContent = '';
    end.hidden = true;
    grid.innerHTML = '<div class="loading">台词数据加载失败：' + escapeHtml(err.message || err) + '</div>';
    return;
  }
  if (!state.dataReady) {
    end.hidden = true;
    grid.innerHTML = '<div class="loading">正在加载村民台词数据…</div>';
    return;
  }
  const cats = state.talkCats || [];
  if (!TALK_STATE.initialized) {
    TALK_STATE.initialized = true;
    const cat = new URLSearchParams(location.search).get('cat');
    if (cat && cats.some(function (c) { return c.key === cat; })) TALK_STATE.filter = cat;
  }
  const wrap = $('talkChips');
  const all = state.talk || [];
  let html = chipHtml('all', '全部', all.length);
  cats.forEach(function (c) { html += chipHtml(c.key, c.label, c.count); });
  wrap.innerHTML = html;
  wrap.querySelectorAll('.chip').forEach(function (btn) {
    btn.classList.toggle('active', btn.dataset.key === TALK_STATE.filter);
    btn.addEventListener('click', function () {
      TALK_STATE.filter = btn.dataset.key;
      wrap.querySelectorAll('.chip').forEach(function (x) { x.classList.toggle('active', x === btn); });
      applyTalkFilter();
      syncTalkUrl();
    });
  });
  applyTalkFilter();
}
