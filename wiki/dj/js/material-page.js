import {
  $, state, escapeHtml, showToast, observeSentinel
} from './common.js?v=20261231a';
import { openModal } from './cards.js?v=20261231a';
import { buildStoreZip } from './zip.js?v=20261231a';
const FILE_BATCH = 60;
const M = {
  initialized: false,
  rawFolder: '',
  path: '',
  q: '',
  scopeEntries: [],
  list: [],
  visibleFiles: [],
  index: 0,
  observer: null,
  selected: new Set(),
  busy: false,
  searchTimer: null
};
const SVG_OPEN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
const ICON_FOLDER = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3.2 7.4A2.4 2.4 0 0 1 5.6 5h3.7c.6 0 1.2.24 1.66.68L12.4 7h6A2.4 2.4 0 0 1 20.8 9.4v7.2a2.4 2.4 0 0 1-2.4 2.4H5.6a2.4 2.4 0 0 1-2.4-2.4V7.4Z" fill="#ffe8c4" stroke="#d4913b" stroke-width="1.6" stroke-linejoin="round"/><path d="M3.4 9.7h17.2" stroke="#d4913b" stroke-width="1.4" opacity=".5"/></svg>';
const ICON_FOLDER_SM = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3.2 7.4A2.4 2.4 0 0 1 5.6 5h3.7c.6 0 1.2.24 1.66.68L12.4 7h6A2.4 2.4 0 0 1 20.8 9.4v7.2a2.4 2.4 0 0 1-2.4 2.4H5.6a2.4 2.4 0 0 1-2.4-2.4V7.4Z" fill="#ffe8c4" stroke="#c9852f" stroke-width="1.7" stroke-linejoin="round"/></svg>';
const ICON_SEARCH = SVG_OPEN + '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>';
const ICON_DOWNLOAD = SVG_OPEN + '<path d="M12 4v11"/><path d="m7.5 10.5 4.5 4.5 4.5-4.5"/><path d="M5 19.5h14"/></svg>';
const ICON_ZIP = SVG_OPEN + '<rect x="4" y="3.5" width="16" height="17" rx="3.2"/><path d="M12 6.5v5"/><path d="m9.5 9.2 2.5 2.5 2.5-2.5"/><path d="M8.5 16.5h7"/></svg>';
const ICON_CHEVRON = SVG_OPEN + '<path d="m9 6 6 6-6 6"/></svg>';
function allEntries() { return state.materials || []; }
function rootNode() { return state.materialTree || { name: '迷你世界素材库', path: '', children: [], files: [], count: 0 }; }
function findNode(path) {
  if (!path) return rootNode();
  const segs = String(path).split('/');
  let node = rootNode();
  for (let i = 0; i < segs.length; i++) {
    const next = (node.children || []).find(function (c) { return c.name === segs[i]; });
    if (!next) return null;
    node = next;
  }
  return node;
}
function allFolders() {
  const out = [];
  (function walk(node) {
    (node.children || []).forEach(function (c) { out.push(c); walk(c); });
  })(rootNode());
  return out;
}
function findEntry(key) {
  const all = allEntries();
  for (let i = 0; i < all.length; i++) {
    if (all[i].key === key) return all[i];
  }
  return null;
}
function fmtNum(n) { return Number(n).toLocaleString('zh-CN'); }
function syncUrl() {
  const params = new URLSearchParams();
  if (M.path) params.set('folder', M.path);
  if (M.q) params.set('q', M.q);
  const qs = params.toString();
  try { history.replaceState(null, '', 'material.html' + (qs ? '?' + qs : '')); } catch (e) {   }
}
function folderRowHtml(node) {
  const sub = node.files.length
    ? '文件夹 · ' + fmtNum(node.count) + ' 个文件'
    : '文件夹 · ' + node.children.length + ' 个文件夹 · ' + fmtNum(node.count) + ' 个文件';
  return '<div class="mt-row mt-folder" data-folder-path="' + escapeHtml(node.path) + '" role="button" tabindex="0" aria-label="打开文件夹 ' + escapeHtml(node.name) + '">' +
    '<span class="mt-folder-icon">' + ICON_FOLDER + '</span>' +
    '<span class="mt-row-main">' +
      '<span class="mt-row-name">' + escapeHtml(node.name) + '</span>' +
      '<span class="mt-row-sub">' + sub + '</span>' +
    '</span>' +
    '<span class="mt-row-go">' + ICON_CHEVRON + '</span>' +
  '</div>';
}
function fileRowHtml(e) {
  const sel = M.selected.has(e.key);
  const k = escapeHtml(e.key);
  const showFolder = !!M.q;
  return '<div class="mt-row mt-file' + (sel ? ' selected' : '') + '" data-key="' + k + '">' +
    '<label class="mt-check" title="选择这个素材" aria-label="选择 ' + escapeHtml(e.key) + '">' +
      '<input type="checkbox" class="material-check-input" data-key="' + k + '"' + (sel ? ' checked' : '') + '>' +
      '<span class="mt-check-box"></span>' +
    '</label>' +
    '<button type="button" class="mt-file-open" data-key="' + k + '" title="点开预览 ' + escapeHtml(e.file) + '">' +
      '<span class="mt-thumb">' +
        '<img src="' + e.url + '" alt="' + escapeHtml(e.file) + '" loading="lazy" decoding="async" fetchpriority="low" draggable="false">' +
      '</span>' +
      '<span class="mt-row-main">' +
        '<span class="mt-row-name">' + escapeHtml(e.file) + '</span>' +
        '<span class="mt-row-sub">' + (showFolder ? escapeHtml(e.folder) + ' · ' : '') + 'PNG 图片</span>' +
      '</span>' +
    '</button>' +
  '</div>';
}
function updatePath() {
  const pathEl = $('materialPath');
  if (!pathEl) return;
  const node = findNode(M.path) || rootNode();
  if (M.q) {
    const scopeName = M.path ? node.name : rootNode().name;
    pathEl.innerHTML = '<span class="mt-path-current"><span class="mt-path-icon">' + ICON_SEARCH + '</span>搜索 “' + escapeHtml(M.q) + '”</span>' +
      '<span class="mt-path-hint">' + escapeHtml(scopeName) + ' · ' + fmtNum(M.list.length) + ' 个结果</span>';
    return;
  }
  let html = '';
  if (M.path) html += '<button type="button" class="mt-up-btn" data-material-up="1" aria-label="返回上一级">← 上一级</button>';
  const segs = M.path ? M.path.split('/') : [];
  if (!segs.length) {
    html += '<span class="mt-path-current"><span class="mt-path-icon">' + ICON_FOLDER_SM + '</span>迷你世界素材库</span>';
  } else {
    html += '<button type="button" class="mt-crumb" data-material-nav="">迷你世界素材库</button>';
    let acc = '';
    segs.forEach(function (seg, i) {
      acc = acc ? acc + '/' + seg : seg;
      html += '<span class="mt-sep">/</span>';
      if (i === segs.length - 1) {
        html += '<span class="mt-path-current"><span class="mt-path-icon">' + ICON_FOLDER_SM + '</span>' + escapeHtml(seg) + '</span>';
      } else {
        html += '<button type="button" class="mt-crumb" data-material-nav="' + escapeHtml(acc) + '">' + escapeHtml(seg) + '</button>';
      }
    });
  }
  const hint = node.files.length
    ? fmtNum(node.count) + ' 个文件'
    : node.children.length + ' 个文件夹 · ' + fmtNum(node.count) + ' 个文件';
  html += '<span class="mt-path-hint">' + hint + '</span>';
  pathEl.innerHTML = html;
}
function entriesInScope() {
  if (!M.path) return allEntries();
  const prefix = M.path + '/';
  return allEntries().filter(function (e) {
    return e.folderPath === M.path || e.folderPath.indexOf(prefix) === 0;
  });
}
function filterEntries(list, q) {
  const lower = q.toLowerCase();
  return list.filter(function (e) {
    return e.lname.indexOf(lower) !== -1 || e.folder.toLowerCase().indexOf(lower) !== -1;
  });
}
function stopObserver() {
  if (M.observer) { M.observer.disconnect(); M.observer = null; }
}
function renderFileBatch() {
  const listEl = $('materialList');
  const end = $('materialEnd');
  if (!listEl) return;
  const batch = M.visibleFiles.slice(M.index, M.index + FILE_BATCH);
  if (!batch.length) return;
  listEl.insertAdjacentHTML('beforeend', batch.map(fileRowHtml).join(''));
  M.index += batch.length;
  if (M.index < M.visibleFiles.length) {
    M.observer = observeSentinel($('materialSentinel'), renderFileBatch);
  } else if (M.visibleFiles.length) {
    end.hidden = false;
  }
}
function updateToolbar() {
  const badge = $('materialCountBadge');
  const node = findNode(M.path) || rootNode();
  if (badge) {
    if (state.errors.materialList) badge.textContent = '—';
    else if (M.q) badge.textContent = '筛选“' + M.q + '” · ' + fmtNum(M.list.length) + ' 个素材';
    else if (!M.path) badge.textContent = '共 ' + fmtNum(node.count) + ' 个素材';
    else badge.textContent = node.name + ' · ' + fmtNum(node.count) + ' 个素材';
  }
  const selAll = $('materialSelectAllBtn');
  if (selAll) {
    const files = M.visibleFiles;
    const n = files.length;
    selAll.hidden = !n;
    if (n) {
      const picked = files.filter(function (e) { return M.selected.has(e.key); }).length;
      selAll.textContent = picked === n
        ? '取消全选当前（' + fmtNum(n) + '）'
        : '全选当前（' + fmtNum(n) + '）';
    }
  }
}
function renderMaterialView() {
  const listEl = $('materialList');
  const end = $('materialEnd');
  if (!listEl) return;
  stopObserver();
  const node = findNode(M.path) || rootNode();
  if (!findNode(M.path)) M.path = '';
  M.scopeEntries = entriesInScope();
  if (M.q) {
    M.list = filterEntries(M.scopeEntries, M.q);
    M.visibleFiles = M.list;
  } else {
    M.list = M.scopeEntries;
    M.visibleFiles = node.files;
  }
  M.index = 0;
  listEl.innerHTML = '';
  end.hidden = true;
  updatePath();
  updateToolbar();
  let folderHtml = '';
  if (!M.q && node.children.length) folderHtml = node.children.map(folderRowHtml).join('');
  if (folderHtml) listEl.insertAdjacentHTML('beforeend', folderHtml);
  if (M.visibleFiles.length) {
    renderFileBatch();
  } else if (!folderHtml) {
    listEl.innerHTML = '<div class="empty-state">' +
      (M.q ? '没有找到文件名包含 “' + escapeHtml(M.q) + '” 的素材，换个关键词试试吧' : '这个文件夹里暂时没有素材') +
      '</div>';
  }
}
function updateSelectionUI() {
  const n = M.selected.size;
  const bar = $('materialActionbar');
  if (bar) bar.hidden = n === 0;
  document.body.classList.toggle('has-material-bar', n > 0);
  const cnt = $('materialSelectedCount');
  if (cnt) cnt.textContent = '已选 ' + fmtNum(n) + ' 个';
  const dl = $('materialDownloadBtn');
  if (dl && !M.busy) {
    dl.innerHTML = n <= 1
      ? ICON_DOWNLOAD + '<span>下载所选（' + n + ' 个）</span>'
      : ICON_ZIP + '<span>打包下载所选（' + fmtNum(n) + ' 个）</span>';
  }
  document.querySelectorAll('#materialList .mt-file').forEach(function (row) {
    const on = M.selected.has(row.dataset.key);
    row.classList.toggle('selected', on);
    const cb = row.querySelector('.material-check-input');
    if (cb) cb.checked = on;
  });
  updateToolbar();
}
function toggleSelect(key) {
  if (M.selected.has(key)) M.selected.delete(key);
  else M.selected.add(key);
  updateSelectionUI();
}
function openMaterialPreview(key) {
  const e = findEntry(key);
  if (!e) return;
  try {
    const pre = new Image();
    pre.fetchPriority = 'high';
    pre.src = e.url;
  } catch (err) {   }
  const sel = M.selected.has(key);
  const html =
    '<h2 class="modal-title" data-copy="' + escapeHtml(e.file) + '" title="点击复制文件名">' + escapeHtml(e.file) + '</h2>' +
    '<div class="modal-id">' + escapeHtml(e.folder) + ' / ' + escapeHtml(e.file) + '</div>' +
    '<div class="material-preview-box">' +
      '<div class="material-preview-loading">正在加载图片…</div>' +
      '<img class="material-preview-img" src="' + e.url + '" alt="' + escapeHtml(e.key) + '" loading="eager" decoding="async" fetchpriority="high" draggable="false">' +
    '</div>' +
    '<div class="material-modal-actions">' +
      '<button type="button" class="material-btn primary" data-material-action="download" data-key="' + escapeHtml(key) + '">' + ICON_DOWNLOAD + '<span>下载这张</span></button>' +
      '<button type="button" class="material-btn' + (sel ? ' active' : '') + '" data-material-action="toggle" data-key="' + escapeHtml(key) + '">' +
        (sel ? '已选中（点此取消）' : '选中这张') +
      '</button>' +
    '</div>';
  openModal(html);
  const mImg = document.querySelector('.material-preview-img');
  if (mImg && mImg.complete && mImg.naturalWidth > 0) {
    mImg.classList.add('loaded');
    const ld = mImg.parentElement.querySelector('.material-preview-loading');
    if (ld) ld.remove();
  }
}
function triggerBlobDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
}
async function fetchEntryBytes(e) {
  const res = await fetch(e.url);
  if (!res.ok) throw new Error(e.file + ' 加载失败（HTTP ' + res.status + '）');
  return new Uint8Array(await res.arrayBuffer());
}
async function downloadSingle(e) {
  if (M.busy) return;
  M.busy = true;
  showToast('正在下载 ' + e.file + '…');
  try {
    const bytes = await fetchEntryBytes(e);
    triggerBlobDownload(new Blob([bytes], { type: 'image/png' }), e.file);
    showToast('已开始下载 ' + e.file);
  } catch (err) {
    showToast('下载失败：' + (err.message || err));
  }
  M.busy = false;
  updateSelectionUI();
}
async function downloadZip(entries) {
  if (M.busy) return;
  M.busy = true;
  const btn = $('materialDownloadBtn');
  const total = entries.length;
  let done = 0;
  let failed = 0;
  const files = [];
  if (btn) { btn.disabled = true; btn.textContent = '正在打包 0/' + total + '…'; }
  let cursor = 0;
  async function worker() {
    while (cursor < entries.length) {
      const e = entries[cursor++];
      try {
        const bytes = await fetchEntryBytes(e);
        files.push({ path: e.folder + '/' + e.file, data: bytes, key: e.key });
      } catch (err) {
        failed++;
      }
      done++;
      if (btn) btn.textContent = '正在打包 ' + done + '/' + total + '…';
    }
  }
  await Promise.all([worker(), worker(), worker(), worker()]);
  if (!files.length) {
    M.busy = false;
    if (btn) btn.disabled = false;
    updateSelectionUI();
    showToast('打包失败：素材都没能下载下来，请检查网络后重试');
    return;
  }
  const order = new Map(entries.map(function (e, i) { return [e.key, i]; }));
  files.sort(function (a, b) { return (order.get(a.key) || 0) - (order.get(b.key) || 0); });
  try {
    const blob = buildStoreZip(files);
    triggerBlobDownload(blob, '迷你世界素材_已选' + entries.length + '个.zip');
    showToast(failed
      ? '已打包 ' + files.length + ' 个（' + failed + ' 个失败已跳过）'
      : '已开始下载：' + files.length + ' 个素材（ZIP）');
  } catch (err) {
    showToast('打包失败：' + (err.message || err));
  }
  M.busy = false;
  if (btn) btn.disabled = false;
  updateSelectionUI();
}
function downloadEntries(entries) {
  if (!entries.length) return;
  if (entries.length === 1) downloadSingle(entries[0]);
  else downloadZip(entries);
}
function clearSearchBox() {
  const input = $('materialSearchInput');
  const clearBtn = $('materialSearchClear');
  if (input) input.value = '';
  if (clearBtn) clearBtn.hidden = true;
  clearTimeout(M.searchTimer);
  M.q = '';
}
function openFolderPath(path) {
  M.path = path || '';
  clearSearchBox();
  renderMaterialView();
  syncUrl();
  try { window.scrollTo(0, 0); } catch (e) {   }
}
function goParent() {
  if (!M.path) return;
  const i = M.path.lastIndexOf('/');
  openFolderPath(i === -1 ? '' : M.path.slice(0, i));
}
function normalizePathQuery(raw) {
  let q = String(raw || '').trim();
  if (!q) return '';
  const m = q.match(/\/wiki\/png\/(.+)$/i);
  if (m) q = m[1];
  q = q.replace(/^\/+/, '').replace(/\/+$/, '');
  if (q.indexOf('迷你世界素材库/') === 0) q = q.slice('迷你世界素材库/'.length);
  if (q.indexOf('迷你世界吧唧屋/') === 0) q = q.slice('迷你世界吧唧屋/'.length);
  return q;
}
function resolvePathJump(raw) {
  if (!raw || raw.indexOf('/') === -1) return null;
  const rel = normalizePathQuery(raw);
  if (!rel) return null;
  const lower = rel.toLowerCase();
  const entry = allEntries().find(function (e) {
    return (e.folder + '/' + e.file).toLowerCase() === lower;
  });
  if (entry) return { type: 'file', entry: entry };
  const node = allFolders().find(function (f) {
    return (f.rel && f.rel.toLowerCase() === lower) || f.name.toLowerCase() === lower || f.path.toLowerCase() === lower;
  });
  if (node) return { type: 'folder', path: node.path };
  if (lower === '迷你世界素材库') return { type: 'folder', path: '' };
  return null;
}
function handlePathJump(target) {
  clearSearchBox();
  if (target.type === 'folder') {
    M.path = target.path;
    renderMaterialView();
    syncUrl();
    try { window.scrollTo(0, 0); } catch (e) {   }
    return;
  }
  M.path = target.entry.folderPath;
  renderMaterialView();
  syncUrl();
  try { window.scrollTo(0, 0); } catch (e) {   }
  openMaterialPreview(target.entry.key);
}
function bindMaterialEvents() {
  const listEl = $('materialList');
  if (listEl) {
    listEl.addEventListener('click', function (e) {
      const folderRow = e.target.closest('.mt-folder');
      if (folderRow) { openFolderPath(folderRow.dataset.folderPath || ''); return; }
      if (e.target.closest('.mt-check')) return;
      const openBtn = e.target.closest('.mt-file-open');
      if (openBtn) openMaterialPreview(openBtn.dataset.key);
    });
    listEl.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const folderRow = e.target.closest('.mt-folder');
      if (!folderRow) return;
      e.preventDefault();
      openFolderPath(folderRow.dataset.folderPath || '');
    });
    listEl.addEventListener('change', function (e) {
      const cb = e.target.closest('.material-check-input');
      if (!cb) return;
      const key = cb.dataset.key;
      if (cb.checked) M.selected.add(key);
      else M.selected.delete(key);
      updateSelectionUI();
    });
    listEl.addEventListener('error', function (e) {
      const img = e.target;
      if (!img || img.tagName !== 'IMG') return;
      const wrap = img.closest('.mt-thumb');
      if (!wrap) return;
      if (!img.dataset.retried) {
        img.dataset.retried = '1';
        img.src = img.src + (img.src.indexOf('?') >= 0 ? '&' : '?') + 'retry=1';
        return;
      }
      img.remove();
      const ph = document.createElement('div');
      ph.className = 'mt-thumb-missing';
      ph.textContent = '失败';
      wrap.appendChild(ph);
    }, true);
  }
  const pathEl = $('materialPath');
  if (pathEl) {
    pathEl.addEventListener('click', function (e) {
      if (e.target.closest('[data-material-up]')) { goParent(); return; }
      const nav = e.target.closest('[data-material-nav]');
      if (nav) openFolderPath(nav.getAttribute('data-material-nav') || '');
    });
  }
  const modalBody = $('modalBody');
  if (modalBody && !modalBody.dataset.materialBound) {
    modalBody.dataset.materialBound = '1';
    modalBody.addEventListener('click', function (e) {
      const actBtn = e.target.closest('[data-material-action]');
      if (!actBtn) return;
      const key = actBtn.dataset.key;
      if (actBtn.dataset.materialAction === 'toggle') {
        toggleSelect(key);
        const on = M.selected.has(key);
        actBtn.classList.toggle('active', on);
        actBtn.textContent = on ? '已选中（点此取消）' : '选中这张';
      } else if (actBtn.dataset.materialAction === 'download') {
        const entry = findEntry(key);
        if (entry) downloadSingle(entry);
      }
    });
    modalBody.addEventListener('load', function (e) {
      const img = e.target;
      if (!img || img.tagName !== 'IMG' || !img.closest('.material-preview-box')) return;
      img.classList.add('loaded');
      const ld = img.parentElement.querySelector('.material-preview-loading');
      if (ld) ld.remove();
    }, true);
    modalBody.addEventListener('error', function (e) {
      const img = e.target;
      if (!img || img.tagName !== 'IMG' || !img.closest('.material-preview-box')) return;
      const ld = img.parentElement.querySelector('.material-preview-loading');
      if (ld) ld.remove();
      const ph = document.createElement('div');
      ph.className = 'material-preview-missing';
      ph.textContent = '图片加载失败，请检查网络后重试';
      img.replaceWith(ph);
    }, true);
  }
  const input = $('materialSearchInput');
  const clearBtn = $('materialSearchClear');
  if (input) {
    input.addEventListener('input', function () {
      M.q = input.value.trim();
      if (clearBtn) clearBtn.hidden = !M.q;
      clearTimeout(M.searchTimer);
      M.searchTimer = setTimeout(function () {
        const t = resolvePathJump(M.q);
        if (t && t.type === 'file') { handlePathJump(t); return; }
        renderMaterialView();
        syncUrl();
      }, 180);
    });
    input.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      clearTimeout(M.searchTimer);
      const v = input.value.trim();
      M.q = v;
      const t = resolvePathJump(v);
      if (t) { handlePathJump(t); input.blur(); return; }
      renderMaterialView();
      syncUrl();
      input.blur();
    });
  }
  if (clearBtn) clearBtn.addEventListener('click', function () {
    clearSearchBox();
    renderMaterialView();
    syncUrl();
  });
  const selAll = $('materialSelectAllBtn');
  if (selAll) selAll.addEventListener('click', function () {
    const files = M.visibleFiles;
    const allPicked = files.length > 0 && files.every(function (e) { return M.selected.has(e.key); });
    if (allPicked) files.forEach(function (e) { M.selected.delete(e.key); });
    else files.forEach(function (e) { M.selected.add(e.key); });
    updateSelectionUI();
  });
  const clearSel = $('materialClearBtn');
  if (clearSel) clearSel.addEventListener('click', function () {
    M.selected.clear();
    updateSelectionUI();
  });
  const dlBtn = $('materialDownloadBtn');
  if (dlBtn) dlBtn.addEventListener('click', function () {
    const entries = [];
    M.selected.forEach(function (key) {
      const e = findEntry(key);
      if (e) entries.push(e);
    });
    downloadEntries(entries);
  });
}
function normalizeFolderParam(param) {
  if (!param) return '';
  if (findNode(param)) return param;
  const f = allFolders().find(function (n) {
    return n.name === param || n.rel === param || n.path === param;
  });
  return f ? f.path : '';
}
export function initMaterialsView() {
  const listEl = $('materialList');
  if (!listEl) return;
  const badge = $('materialCountBadge');
  if (!M.initialized) {
    M.initialized = true;
    const params = new URLSearchParams(location.search);
    M.rawFolder = params.get('folder') || '';
    M.q = (params.get('q') || '').trim();
    bindMaterialEvents();
    const input = $('materialSearchInput');
    if (input) input.value = M.q;
    const clearBtn = $('materialSearchClear');
    if (clearBtn) clearBtn.hidden = !M.q;
  }
  const err = state.errors.materialList;
  if (err) {
    if (badge) badge.textContent = '';
    listEl.innerHTML = '<div class="loading">素材清单加载失败（list.json）：' + escapeHtml((err && err.message) || err) + '</div>';
    const pathEl = $('materialPath');
    if (pathEl) pathEl.innerHTML = '';
    const bar = $('materialActionbar');
    if (bar) bar.hidden = true;
    return;
  }
  if (!state.dataReady) {
    if (badge) badge.textContent = '加载中…';
    listEl.innerHTML = '<div class="loading">正在读取迷你世界吧唧屋素材清单…</div>';
    return;
  }
  if (!allEntries().length) {
    if (badge) badge.textContent = '';
    listEl.innerHTML = '<div class="empty-state">素材清单里暂时没有素材</div>';
    return;
  }
  M.path = normalizeFolderParam(M.rawFolder);
  M.rawFolder = '';
  if (M.q) {
    const t = resolvePathJump(M.q);
    if (t) {
      handlePathJump(t);
      updateSelectionUI();
      return;
    }
  }
  renderMaterialView();
  updateSelectionUI();
}
