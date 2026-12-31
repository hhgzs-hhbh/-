import { $, state, escapeHtml, fmt } from './common.js?v=20261231a';
import {
  itemCardHtml, buffCardHtml, blockCardHtml, mobCardHtml, particleCardHtml, soundCardHtml, talkCardHtml, skinCardHtml
} from './cards.js?v=20261231a';
function rankSearch(list, query) {
  const q = query.toLowerCase();
  const matched = [];
  for (let i = 0; i < list.length; i++) {
    const it = list[i];
    let score = -1;
    if (it.id === q) score = 0;
    else if (it.lname === q) score = 1;
    else if (it.lname.indexOf(q) === 0) score = 2;
    else if (it.lname.indexOf(q) !== -1) score = 3;
    else if (it.id.indexOf(q) !== -1) score = 4;
    if (score >= 0) matched.push({ score: score, it: it });
  }
  matched.sort(function (a, b) { return a.score - b.score; });
  return {
    total: matched.length,
    items: matched.map(function (m) { return m.it; })
  };
}
const SEARCH_SECTIONS = [
  { key: 'items', label: '道具', limit: 60, card: itemCardHtml, section: 'searchItemSection', count: 'searchItemCount', grid: 'searchItemsGrid', more: 'searchItemMore' },
  { key: 'buffs', label: '状态', limit: 40, card: buffCardHtml, section: 'searchBuffSection', count: 'searchBuffCount', grid: 'searchBuffsGrid', more: 'searchBuffMore' },
  { key: 'blocks', label: '方块', limit: 60, card: blockCardHtml, section: 'searchBlockSection', count: 'searchBlockCount', grid: 'searchBlocksGrid', more: 'searchBlockMore' },
  { key: 'mobs', label: '生物', limit: 60, card: mobCardHtml, section: 'searchMobSection', count: 'searchMobCount', grid: 'searchMobsGrid', more: 'searchMobMore' },
  { key: 'particles', label: '特效', limit: 60, card: particleCardHtml, section: 'searchParticleSection', count: 'searchParticleCount', grid: 'searchParticlesGrid', more: 'searchParticleMore' },
  { key: 'sounds', label: '音效', limit: 60, card: soundCardHtml, section: 'searchSoundSection', count: 'searchSoundCount', grid: 'searchSoundsGrid', more: 'searchSoundMore' },
  { key: 'talk', label: '台词', limit: 60, card: talkCardHtml, section: 'searchTalkSection', count: 'searchTalkCount', grid: 'searchTalksGrid', more: 'searchTalkMore' },
  { key: 'skins', label: '皮肤', limit: 36, card: skinCardHtml, section: 'searchSkinSection', count: 'searchSkinCount', grid: 'searchSkinsGrid', more: 'searchSkinMore' }
];
let SEARCH_SCOPE = '';
let SEARCH_QUERY = '';
const SEARCH_FULL = {};
function renderMoreButton(sec) {
  const list = SEARCH_FULL[sec.key] || [];
  const grid = $(sec.grid);
  const more = $(sec.more);
  if (!grid || !more) return;
  const shown = grid.children.length;
  const left = list.length - shown;
  if (left > 0) {
    more.hidden = false;
    more.innerHTML = '<button type="button" class="load-more-btn">加载更多（还有 ' + fmt(left) + ' 条）</button>';
    const btn = more.querySelector('button');
    btn.addEventListener('click', function () {
      const start = grid.children.length;
      const next = list.slice(start, start + sec.limit);
      grid.insertAdjacentHTML('beforeend', next.map(sec.card).join(''));
      renderMoreButton(sec);
    });
  } else {
    more.hidden = true;
    more.innerHTML = '';
  }
}
export function renderSearch(q) {
  const summary = $('searchSummary');
  const empty = $('searchEmpty');
  SEARCH_QUERY = q || '';
  const scopeMeta = SEARCH_SCOPE
    ? SEARCH_SECTIONS.find(function (s) { return s.key === SEARCH_SCOPE; })
    : null;
  const active = scopeMeta ? [scopeMeta] : SEARCH_SECTIONS;
  SEARCH_SECTIONS.forEach(function (sec) {
    const el = $(sec.section);
    if (el) el.hidden = true;
    const grid = $(sec.grid);
    if (grid) grid.innerHTML = '';
    const more = $(sec.more);
    if (more) { more.hidden = true; more.innerHTML = ''; }
    SEARCH_FULL[sec.key] = [];
  });
  empty.hidden = true;
  if (!q) {
    summary.textContent = scopeMeta
      ? '输入关键词，只在「' + scopeMeta.label + '」里搜索。'
      : '在上面的搜索框输入关键词，可以同时搜道具、状态、方块、生物、特效、音效、皮肤的名称、ID，以及村民台词内容。';
    return;
  }
  if (!state.dataReady) {
    summary.textContent = '正在加载图鉴数据，请稍候…';
    return;
  }
  const results = {};
  let totalAll = 0;
  let errCount = 0;
  active.forEach(function (sec) {
    if (state.errors[sec.key]) {
      errCount++;
      results[sec.key] = { total: 0, items: [] };
      return;
    }
    const res = rankSearch(state[sec.key] || [], q);
    results[sec.key] = res;
    SEARCH_FULL[sec.key] = res.items;
    totalAll += res.total;
  });
  if (errCount === active.length) {
    summary.textContent = '图鉴数据加载失败，暂时无法搜索。';
    return;
  }
  if (scopeMeta) {
    const allLink = 'search.html?q=' + encodeURIComponent(q);
    summary.innerHTML = '在 <b>' + escapeHtml(scopeMeta.label) + '</b> 中搜索关键词 “<b>' + escapeHtml(q) + '</b>”，共找到 <b>' +
      fmt(totalAll) + '</b> 条结果 · <a class="scope-all-link" href="' + allLink + '">搜全站 →</a>';
  } else {
    const parts = SEARCH_SECTIONS.map(function (sec) {
      return sec.label + ' <b>' + fmt(results[sec.key].total) + '</b>';
    });
    summary.innerHTML = '关键词 “<b>' + escapeHtml(q) + '</b>”，共找到 <b>' + fmt(totalAll) + '</b> 条结果：' + parts.join(' · ');
  }
  if (!totalAll) {
    empty.hidden = false;
    empty.textContent = '没有找到与 “' + q + '” 相关的' + (scopeMeta ? scopeMeta.label : '条目') + '，换个关键词试试吧';
    return;
  }
  active.forEach(function (sec) {
    const res = results[sec.key];
    if (!res.total) return;
    $(sec.section).hidden = false;
    $(sec.count).textContent = '共 ' + fmt(res.total) + ' 条';
    $(sec.grid).innerHTML = res.items.slice(0, sec.limit).map(sec.card).join('');
    renderMoreButton(sec);
  });
}
export function initSearchView() {
  const summary = $('searchSummary');
  if (!summary) return;
  const params = new URLSearchParams(location.search);
  const q = (params.get('q') || '').trim();
  const inRaw = params.get('in') || '';
  SEARCH_SCOPE = SEARCH_SECTIONS.some(function (s) { return s.key === inRaw; }) ? inRaw : '';
  const gi = $('globalSearchInput');
  if (gi) {
    gi.value = q;
    if (SEARCH_SCOPE) {
      const meta = SEARCH_SECTIONS.find(function (s) { return s.key === SEARCH_SCOPE; });
      if (meta) gi.placeholder = '搜索' + meta.label + '…';
    }
  }
  renderSearch(q);
}
