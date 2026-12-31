import { PAGE, $, state, showToast } from './common.js?v=20261231g';
import { loadData } from './data.js?v=20261231g';
import { handleGridClick, bindModalEvents, openItemModal } from './cards.js?v=20261231g';
import { initHomePage } from './home-page.js?v=20261231g';
import { initItemsView } from './item-page.js?v=20261231g';
import { initBuffsView } from './buff-page.js?v=20261231g';
import { initSimpleLib } from './simple-pages.js?v=20261231g';
import { initTalkView } from './talk-page.js?v=20261231g';
import { initSkinsView } from './skin-page.js?v=20261231g';
import { initSearchView, renderSearch } from './search-page.js?v=20261231g';
import { initMaterialsView } from './material-page.js?v=20261231g';
const PAGE_SCOPE = {
  items: 'items', buffs: 'buffs', blocks: 'blocks', mobs: 'mobs',
  particles: 'particles', sounds: 'sounds', talk: 'talk', skins: 'skins'
};
const PAGE_SCOPE_LABEL = {
  items: '道具', buffs: '状态', blocks: '方块', mobs: '生物',
  particles: '特效', sounds: '音效', talk: '台词', skins: '皮肤', materials: '素材'
};
function refreshPage() {
  if (PAGE === 'home') {
    initHomePage();
  } else if (PAGE === 'items') {
    initItemsView();
  } else if (PAGE === 'buffs') {
    initBuffsView();
  } else if (PAGE === 'blocks' || PAGE === 'mobs' || PAGE === 'particles' || PAGE === 'sounds') {
    initSimpleLib(PAGE);
  } else if (PAGE === 'talk') {
    initTalkView();
  } else if (PAGE === 'skins') {
    initSkinsView();
  } else if (PAGE === 'search') {
    initSearchView();
  } else if (PAGE === 'materials') {
    initMaterialsView();
  }
}
function bindEvents() {
  ['itemsGrid', 'buffsGrid', 'blocksGrid', 'mobsGrid', 'particlesGrid', 'soundsGrid', 'skinsGrid',
    'searchItemsGrid', 'searchBuffsGrid', 'searchBlocksGrid', 'searchMobsGrid', 'searchParticlesGrid', 'searchSoundsGrid', 'searchSkinsGrid'
  ].forEach(function (id) {
    const el = $(id);
    if (el) el.addEventListener('click', handleGridClick);
  });
  bindModalEvents();
  ['talkGrid', 'searchTalksGrid'].forEach(function (id) {
    const el = $(id);
    if (!el) return;
    el.addEventListener('click', function (e) {
      const link = e.target.closest('.item-link');
      if (!link) return;
      const target = state.itemById.get(link.getAttribute('data-jump-id'));
      if (target) openItemModal(target);
      else showToast('没有找到对应的道具');
    });
  });
  function isMaterialPathQuery(q) {
    const s = String(q || '').trim();
    if (!s) return false;
    if (/\/wiki\/png\//i.test(s)) return true;
    if (/^(迷你世界素材库|迷你世界吧唧屋)\//.test(s)) return true;
    return /^\/?[^\s\/]+\/[^\s\/]+\.(png|jpe?g|webp|gif)$/i.test(s);
  }
  const gs = $('globalSearchForm');
  if (gs) {
    const gInput = $('globalSearchInput');
    if (gInput && PAGE_SCOPE_LABEL[PAGE]) gInput.placeholder = '搜索' + PAGE_SCOPE_LABEL[PAGE] + '…';
    gs.addEventListener('submit', function (e) {
      e.preventDefault();
      const input = $('globalSearchInput');
      const q = input ? input.value.trim() : '';
      if (!q) { showToast('先输入要搜索的名称或 ID'); return; }
      if (isMaterialPathQuery(q)) {
        location.href = 'material.html?q=' + encodeURIComponent(q);
        return;
      }
      if (PAGE === 'materials') {
        location.href = 'material.html?q=' + encodeURIComponent(q);
        return;
      }
      const currentIn = PAGE === 'search' ? (new URLSearchParams(location.search).get('in') || '') : '';
      const scope = PAGE_SCOPE[PAGE] || currentIn;
      if (PAGE === 'search') {
        let url = 'search.html?q=' + encodeURIComponent(q);
        if (scope) url += '&in=' + encodeURIComponent(scope);
        try { history.replaceState(null, '', url); } catch (err) {   }
        renderSearch(q);
      } else if (scope) {
        location.href = 'search.html?q=' + encodeURIComponent(q) + '&in=' + encodeURIComponent(scope);
      } else {
        location.href = 'search.html?q=' + encodeURIComponent(q);
      }
    });
  }
  const hs = $('heroSearchForm');
  if (hs) {
    hs.addEventListener('submit', function (e) {
      e.preventDefault();
      const input = $('heroSearchInput');
      const q = input ? input.value.trim() : '';
      if (!q) { showToast('先输入要搜索的名称或 ID'); return; }
      if (isMaterialPathQuery(q)) {
        location.href = 'material.html?q=' + encodeURIComponent(q);
        return;
      }
      location.href = 'search.html?q=' + encodeURIComponent(q);
    });
  }
}
document.addEventListener('error', function (e) {
  const img = e.target;
  if (!img || img.tagName !== 'IMG' || !img.closest) return;
  const thumb = img.closest('.skin-thumb');
  const gallery = img.closest('.skin-gallery');
  if (!thumb && !gallery) return;
  if (!img.dataset.retried) {
    img.dataset.retried = '1';
    img.src = img.src + (img.src.indexOf('?') >= 0 ? '&' : '?') + 'retry=1';
    return;
  }
  if (thumb) {
    img.remove();
    const ph = document.createElement('div');
    ph.className = 'skin-missing';
    ph.textContent = '皮肤立绘不存在';
    thumb.appendChild(ph);
    return;
  }
  const ph = document.createElement('div');
  ph.className = 'skin-gallery-missing';
  ph.textContent = '皮肤立绘不存在';
  img.replaceWith(ph);
}, true);
bindEvents();
refreshPage();
loadData(PAGE, refreshPage);
