import {$,store,fetchText,DATA_FILES,loadAll} from './core.js';
import {buildChrome,bindSheet,renderHome,renderItems,renderBuffs,renderSimple,renderTalk,renderSkins,renderSearch,renderMaterials} from './views.js';
const rawView = document.body.dataset.view || 'home';
const embed = rawView === 'apphome';
const view = embed ? 'home' : rawView;
buildChrome(rawView, embed);
bindSheet();
const draw = () => {
  const v = $('#view'); if (!v) return;
  const err = {items:'道具',buffs:'状态',blocks:'方块',mobs:'生物',particles:'特效',sounds:'音效',talk:'台词',skins:'皮肤',skinPng:'皮肤立绘',materials:'素材'};
  if (view === 'home') return renderHome(view);
  if (view === 'items') { if (store.errs.items) return v.innerHTML = `<div class="empty">道具数据加载失败：${String(store.errs.items.message || store.errs.items)}</div>`; return renderItems(); }
  if (view === 'buffs') { if (store.errs.buffs) return v.innerHTML = `<div class="empty">状态数据加载失败：${String(store.errs.buffs.message || store.errs.buffs)}</div>`; return renderBuffs(); }
  if (['blocks','mobs','particles','sounds'].includes(view)) { if (store.errs[view]) return v.innerHTML = `<div class="empty">${err[view]}数据加载失败：${String(store.errs[view].message || store.errs[view])}</div>`; return renderSimple(view); }
  if (view === 'talk') { if (store.errs.talk) return v.innerHTML = `<div class="empty">台词数据加载失败：${String(store.errs.talk.message || store.errs.talk)}</div>`; return renderTalk(); }
  if (view === 'skins') { if (store.errs.skins) return v.innerHTML = `<div class="empty">皮肤数据加载失败：${String(store.errs.skins.message || store.errs.skins)}</div>`; return renderSkins(); }
  if (view === 'search') { renderSearch(); window.addEventListener('wiki:search', e => renderSearch(e.detail)); return; }
  if (view === 'materials') { if (store.errs.materials) return v.innerHTML = `<div class="empty">素材清单加载失败：${String(store.errs.materials.message || store.errs.materials)}</div>`; return renderMaterials(); }
};
await loadAll(view);
draw();
