export const PAGE = document.body.getAttribute('data-page') || 'home';
export const UPDATE_PREVIEW_COUNT = 10;
export const UPDATE_OTHER_VERSIONS = 4;
export const ITEM_TYPE_LABELS = {
  0: '其他', 1: '方块', 2: '杂物', 3: '工具', 4: '一组物品', 5: '怪物', 6: '账号物品',
  7: '弓', 8: '投掷物', 9: '装备', 10: '枪械', 11: '食物', 12: '工具+投掷物',
  13: '工具+食物', 14: '方块+食物', 15: '其他', 16: '机械', 17: '地图通行证', 18: '乐器',
  19: '喷漆贴图', 20: '气泡', 21: '武器皮肤', 22: '播报', 23: '称号', 24: '特长碎片',
  25: '头像', 26: '动作', 27: '心情框', 28: '背景', 29: '称号', 30: '称号/表情',
  31: '可孵化蛋', 32: '方块+预制蓝图'
};
export const QUALITY_META = {
  1: { label: '浅灰', color: '#9e9e9e', bg: '#f1f1f1' },
  2: { label: '绿色', color: '#43a047', bg: '#e8f5e9' },
  3: { label: '蓝色', color: '#1e88e5', bg: '#e3f2fd' },
  4: { label: '紫色', color: '#8e24aa', bg: '#f3e5f5' },
  5: { label: '橙色', color: '#fb8c00', bg: '#fff3e0' },
  6: { label: '红色', color: '#e53935', bg: '#ffebee' },
  7: { label: '白金', color: '#78909c', bg: '#eceff1' }
};
export const BUFF_CAT_META = {
  buff: { label: '有益' },
  debuff: { label: '不利' },
  special: { label: '特殊' },
  none: { label: '未标注' }
};
export const BUFF_NATURE = { 0: '无', 1: '火', 2: '变身', 3: '毒素', 4: '流血', 5: '冰', 6: '冻结' };
export const BUFF_PLUGIN_TYPE = { '1150': '有害', '1151': '有益', '1152': '中立' };
export const BUFF_TRIGGER_TYPE = { '1': '有害', '2': '有益', '3': '中立' };
export const CLEAR_LABELS = { '1': '清除', '2': '不清除' };
export const PRIORITY_LABELS = { '1': '覆盖', '2': '并存' };
export const BLOCK_TRIGGER_LABELS = { 1: '植物方块', 2: '液体方块', 3: '自然方块', 4: '装饰方块', 5: '功能方块' };
export const BLOCK_MINE_TOOL = { 1: '斧头', 2: '镐', 3: '铲子', 5: '剪刀' };
export const BLOCK_TOOL_LEVEL = { 1: '石', 2: '铜', 3: '铁', 4: '铝', 5: '钛', 6: '钴', 7: '钨' };
export const MOB_TYPE_LABELS = {
  0: '怪物', 1: '动物', 2: '稀有动物', 3: '水生物', 4: '移动工具', 5: '村民',
  6: 'Boss', 7: 'NPC', 8: '飞行生物', 9: '球', 10: '村民', 11: '三栖生物'
};
export const MOB_ATK_TYPE = { 0: '近程', 1: '远程', 2: '爆炸' };
export const PARTICLE_TYPE_LABELS = { 1: '烟雾', 2: '爆炸', 3: '光效', 4: '粒子', 5: '火焰', 6: '环境', 7: '提示' };
export const PARTICLE_FX_TYPE = { 1: 'ent 类型', 2: 'emo 类型', 3: 'ent + emo', 4: 'prefab 类型' };
export const PARTICLE_PLAY_MODE = { 1: '循环播放', 2: '播放后结束', 3: '播放后停留' };
export const PARTICLE_PLAY_MODE_SHORT = { 1: '循环', 2: '播完结束', 3: '播完停留' };
export const SOUND_TYPE_LABELS = { 1: '脚步', 2: '行为', 3: '受击', 4: '待机', 5: '技能', 6: '环境', 7: '背景音乐', 8: '提示', 9: '其它' };
export const SKIN_TAG_LABELS = { 1: '限时', 2: '折扣', 3: '特惠', 4: '典藏' };
export const $ = (id) => document.getElementById(id);
export const toast = $('toast');
export const state = {
  items: [],
  itemById: new Map(),
  itemCats: [],
  itemVersions: [],
  buffs: [],
  buffById: new Map(),
  buffCats: [],
  blocks: [],
  blockById: new Map(),
  blockCats: [],
  mobs: [],
  mobById: new Map(),
  mobCats: [],
  particles: [],
  particleById: new Map(),
  particleCats: [],
  sounds: [],
  soundById: new Map(),
  soundCats: [],
  talk: [],
  talkById: new Map(),
  talkCats: [],
  skins: [],
  skinByKey: new Map(),
  skinImgsByModel: new Map(),
  skinCats: [],
  materials: [],
  materialFolders: [],
  materialTree: null,
  toolById: new Map(),
  gunById: new Map(),
  recipeByItem: new Map(),
  extrasLoaded: false,
  dataReady: false,
  errors: {}
};
export function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
export function fmt(n) {
  return Number(n).toLocaleString('zh-CN');
}
export function showToast(msg) {
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toast.classList.remove('show'), 2000);
}
export function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).then(() => showToast('已复制: ' + text));
  } else {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'absolute';
    textArea.style.left = '-999999px';
    document.body.prepend(textArea);
    textArea.select();
    try {
      document.execCommand('copy');
      showToast('已复制: ' + text);
    } catch (error) {
      showToast('复制失败');
    }
    textArea.remove();
  }
}
export function fmtDuration(ms) {
  if (ms === null || ms === undefined) return '—';
  const n = Number(ms);
  if (Number.isNaN(n)) return '—';
  if (n >= 1000) return (n / 1000).toFixed(2) + ' 秒';
  return n + ' ms';
}
export function fmtProb(p) {
  const n = Number(p) || 0;
  if (n <= 0) return '0%';
  return String(Math.round(n * 100) / 100) + '%';
}
export function parseRichText(text) {
  if (!text) return '暂无描述';
  let html = escapeHtml(text);
  html = html.replace(/\\n/g, '<br>');
  html = html.replace(/#r/g, '<br>');
  html = html.replace(/#c[0-9a-fA-F]{0,6}\*+/g, '');
  html = html.replace(/#c([0-9a-fA-F]{6}|[0-9a-fA-F]{3})/g, '<span style="color:#$1">');
  html = html.replace(/#R/g, '<span style="color:#e53935">');
  html = html.replace(/#G/g, '<span style="color:#43a047">');
  html = html.replace(/#B/g, '<span style="color:#1e88e5">');
  html = html.replace(/#K/g, '<span style="color:#222222">');
  html = html.replace(/#W/g, '<span style="color:#ffffff; text-shadow: 0 0 2px #999, 0 0 2px #999;">');
  html = html.replace(/#N/g, '<span class="rainbow-text">');
  html = html.replace(/#n/g, '</span>');
  html = html.replace(/@item_(\d+)#/g, function (match, id) {
    const target = state.itemById.get(id);
    const name = target ? target.name : '未知(' + id + ')';
    return '<span class="item-link" data-jump-id="' + id + '">' + escapeHtml(name) + '</span>';
  });
  const open = (html.match(/<span[^>]*>/g) || []).length;
  const close = (html.match(/<\/span>/g) || []).length;
  if (open > close) html += '</span>'.repeat(open - close);
  return html;
}
export function parseCSV(text, onRow) {
  let i = 0;
  const n = text.length;
  let row = [];
  let field = '';
  let inQuotes = false;
  while (i < n) {
    const ch = text.charCodeAt(i);
    if (inQuotes) {
      if (ch === 34) {
        if (text.charCodeAt(i + 1) === 34) { field += '"'; i += 2; continue; }
        inQuotes = false;
        i++;
        continue;
      }
      if (ch === 13) { i++; continue; }
      field += text[i];
      i++;
      continue;
    }
    if (ch === 34) { inQuotes = true; i++; continue; }
    if (ch === 44) { row.push(field); field = ''; i++; continue; }
    if (ch === 10) { row.push(field); field = ''; onRow(row); row = []; i++; continue; }
    if (ch === 13) { i++; continue; }
    field += text[i];
    i++;
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    onRow(row);
  }
}
export function chipHtml(key, label, count) {
  return '<button type="button" class="chip" data-key="' + escapeHtml(key) + '">' +
    escapeHtml(label) + '<span class="n">' + fmt(count) + '</span></button>';
}
export function observeSentinel(el, callback) {
  const io = new IntersectionObserver(function (entries) {
    if (entries[0].isIntersecting) {
      io.disconnect();
      callback();
    }
  }, { root: null, rootMargin: '500px 0px', threshold: 0 });
  io.observe(el);
  return io;
}
export function infoItem(label, value) {
  return '<div class="wiki-info-item">' + escapeHtml(label) + '：<span>' + value + '</span></div>';
}
