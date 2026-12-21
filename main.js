/* =========================================================
   憨憨工作室官网 · 交互脚本
   - 图标（内联 SVG，运行时渲染）
   - 作品卡片（读取 data/sites.json 渲染）
   - 导航滚动高亮 / 进度条 / 移动端菜单
   - 入场动画 / 复制邮箱 / 主视觉视差
   ========================================================= */
(function () {
  'use strict';

  var $  = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------
     兜底数据：只有直接双击打开（file://）读不到 JSON 时才会用到
     线上内容一律以 data/sites.json 为准
     --------------------------------------------------------- */
  var FALLBACK_DATA = {
    email: 'hanhanbuhan20251116@outlook.com',
    contacts: [
      { label: '官方 QQ', value: '3765549469' },
      { label: '官方群聊', value: '1067497475' }
    ],
    sites: [
      { id: 'hanmengyou', name: '憨梦游', badge: 'App · 即将上线', desc: '迷你世界玩家聚集地，包含了许多创作功能~', href: 'https://hhgzs-hhbh.github.io/-/wiki/', cta: '查看官网', icon: 'star', accent: '#FF7A2F', tint: '#FFF0E2', deep: '#C24E0A' },
{ id: 'chuangzaobeibao', name: '创造背包重置版', badge: '网页版 · 已上线', desc: '创造背包从来不是属于一个人的!', href: 'https://hhgzs-hhbh.github.io/-/czbb/', cta: '前往官网', icon: 'backpack', accent: '#2FB765', tint: '#E6F7EC', deep: '#1B8A46' },
      { id: 'moku', name: '模组专区', badge: '模组资源 · 即将上线', desc: '汇集各类模组资源，让你的生存更加丰富!', href: '', cta: '即将上线', icon: 'mods', accent: '#3F9CFF', tint: '#E8F3FF', deep: '#1565C0' },
      { id: 'wupingid', name: '迷你世界物品ID', badge: '已开源', desc: '迷你世界道具库已开源，代码与数据都能自由查看。', href: 'https://hhgzs-hhbh.github.io/-/wiki/dj/', cta: '前往官网', icon: 'tag', accent: '#7B6BFF', tint: '#EEEBFF', deep: '#4A3AE0' }
    ]
  };

  /* ---------------------------------------------------------
     1) SVG 图标
     --------------------------------------------------------- */
  function lineIcon(body) {
    return '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + body + '</svg>';
}

  var ICONS = {
    /* 主视觉吉祥物：圆润的「憨憨团子」 */
    mascot:
      '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
        '<defs>' +
          '<linearGradient id="mBody" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0" stop-color="#FFBB55"/><stop offset="1" stop-color="#FF6A2B"/>' +
          '</linearGradient>' +
          '<linearGradient id="mLeaf" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0" stop-color="#8AE594"/><stop offset="1" stop-color="#2FB765"/>' +
          '</linearGradient>' +
          '<radialGradient id="mShine" cx=".32" cy=".2" r=".62">' +
            '<stop offset="0" stop-color="#FFFFFF" stop-opacity=".42"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/>' +
          '</radialGradient>' +
        '</defs>' +
        /* 头顶小嫩芽 */
        '<path d="M60 30 C60 22 60 17 60 12" fill="none" stroke="#2FB765" stroke-width="4.5" stroke-linecap="round"/>' +
        '<path d="M60 19 C52 20 43 15 40 6 C50 5 58 10 60 19 Z" fill="url(#mLeaf)"/>' +
'<path d="M60 15 C67 16 76 11 79 3 C69 2 62 7 60 15 Z" fill="url(#mLeaf)"/>' +
        /* 身体 */
        '<rect x="14" y="28" width="92" height="82" rx="34" fill="url(#mBody)"/>' +
        '<rect x="14" y="28" width="92" height="82" rx="34" fill="url(#mShine)"/>' +
        /* 眼睛 */
        '<ellipse cx="43" cy="65" rx="6" ry="8" fill="#2A1B14"/>' +
        '<ellipse cx="77" cy="65" rx="6" ry="8" fill="#2A1B14"/>' +
        '<circle cx="45" cy="62" r="2.2" fill="#FFFFFF"/>' +
        '<circle cx="79" cy="62" r="2.2" fill="#FFFFFF"/>' +
        /* 腮红 */
        '<ellipse cx="32" cy="79" rx="8" ry="4.6" fill="#FF6F8E" opacity=".45"/>' +
        '<ellipse cx="88" cy="79" rx="8" ry="4.6" fill="#FF6F8E" opacity=".45"/>' +
        /* 微笑 */
        '<path d="M51 81 C54 87.5 66 87.5 69 81" fill="none" stroke="#2A1B14" stroke-width="4.2" stroke-linecap="round"/>' +
      '</svg>',

    /* 特色图标 */
    sun: lineIcon(
      '<circle cx="12" cy="12" r="4.2"/>' +
      '<path d="M12 2.6v3M12 18.4v3M2.6 12h3M18.4 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1"/>'
),
    layers: lineIcon(
      '<path d="M12 3.6 21 8l-9 4.4L3 8z"/>' +
      '<path d="M3.6 12.2 12 16.5l8.4-4.3"/>' +
      '<path d="M3.6 16.2 12 20.5l8.4-4.3"/>'
    ),
    bolt: lineIcon('<path d="M13 2.8 5.8 13.2h5.4l-.8 8 7.8-10.6h-5.4z" fill="currentColor"/>'),

    /* 作品图标 */
    star: lineIcon('<path d="M12 3.2l2.6 5.4 5.9.8-4.3 4.1 1.1 5.9L12 16.6l-5.3 2.8 1.1-5.9L3.5 9.4l5.9-.8z" fill="currentColor"/>'),
    backpack: lineIcon(
      '<rect x="5" y="8" width="14" height="12.5" rx="4"/>' +
      '<path d="M9 8V6.6a3 3 0 0 1 6 0V8"/>' +
      '<rect x="8.4" y="12.6" width="7.2" height="4.6" rx="1.8"/>'
    ),
    mods: lineIcon(
      '<rect x="3.5" y="3.5" width="7" height="7" rx="2" fill="currentColor"/>' +
      '<rect x="13.5" y="3.5" width="7" height="7" rx="2"/>' +
      '<rect x="3.5" y="13.5" width="7" height="7" rx="2"/>' +
      '<rect x="13.5" y="13.5" width="7" height="7" rx="2"/>'
    ),
    tag: lineIcon(
      '<path d="M3.5 11.2V4.8a1.3 1.3 0 0 1 1.3-1.3h6.4l9 9-7.7 7.7z"/>' +
'<circle cx="8" cy="8" r="1.5" fill="currentColor" stroke="none"/>'
    ),

    /* 联系区小图标 */
    mail: lineIcon('<rect x="3" y="5.5" width="18" height="13" rx="3"/><path d="M4 7.8l8 5.6 8-5.6"/>'),
    copy: lineIcon('<rect x="8.5" y="8.5" width="11.5" height="11.5" rx="2.6"/><path d="M15.5 8.5V6.6a2.2 2.2 0 0 0-2.2-2.2H6.2A2.2 2.2 0 0 0 4 6.6v7.1a2.2 2.2 0 0 0 2.2 2.2h2.3"/>')
  };

  function renderIcons() {
    $$('[data-icon]').forEach(function (el) {
      var svg = ICONS[el.getAttribute('data-icon')];
      if (svg) el.innerHTML = svg;
    });
  }

  /* ---------------------------------------------------------
     2) 工具函数
     --------------------------------------------------------- */
  function escapeHTML(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeColor(value, fallback) {
    return /^#[0-9a-fA-F]{3,8}$/.test(value || '') ? value : fallback;
}

  function safeHref(url) {
    var u = String(url || '').trim();
    if (/^(https?:|mailto:|\/|\.\/|\.\.\/|#)/i.test(u)) return u;
    return '';
  }

  /* ---------------------------------------------------------
     3) 读取 data/sites.json 并渲染作品卡片
     --------------------------------------------------------- */
  function loadData() {
    if (!window.fetch) return Promise.resolve(FALLBACK_DATA);
    return fetch('data/sites.json', { cache: 'no-cache' })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (json) {
        if (!json || !Array.isArray(json.sites)) throw new Error('JSON 格式不正确');
        return json;
      })
      .catch(function (err) {
        console.warn('[憨憨工作室] 读取 data/sites.json 失败，已使用内置兜底数据：', err);
        return FALLBACK_DATA;
      });
  }

  function renderSites(sites) {
    var grid = $('#siteGrid');
    if (!grid) return;

    grid.innerHTML = sites.map(function (s, i) {
var icon = ICONS[s.icon] || '';
      var accent = safeColor(s.accent, '#FF7A2F');
      var tint = safeColor(s.tint, '#FFF0E2');
      var deep = safeColor(s.deep, '#C24E0A');
      var href = safeHref(s.href);

      var action = href
        ? '<a class="site-btn live" href="' + escapeHTML(href) + '" target="_blank" rel="noopener noreferrer">' +
            '<span>' + escapeHTML(s.cta || '前往官网') + '</span>' +
            '<span class="arr" aria-hidden="true">↗</span>' +
          '</a>'
        : '<span class="site-btn soon">' +
            '<i class="pulse" aria-hidden="true"></i>' +
            '<span>' + escapeHTML(s.cta || '即将上线') + '</span>' +
          '</span>';

      return '<article class="site-card reveal" style="--accent:' + accent + ';--tint:' + tint + ';--deep:' + deep + ';transition-delay:' + ((i % 2) * 90) + 'ms">' +
        '<div class="site-head">' +
          '<div class="site-icon" aria-hidden="true">' + icon + '</div>' +
          '<span class="site-badge">' + escapeHTML(s.badge || '') + '</span>' +
'</div>' +
        '<h3 class="site-name">' + escapeHTML(s.name) + '</h3>' +
        '<p class="site-desc">' + escapeHTML(s.desc) + '</p>' +
        action +
      '</article>';
    }).join('');
  }

  /* ---------------------------------------------------------
     4) 联系邮箱（数据来自 JSON，可统一修改）
     --------------------------------------------------------- */
  var EMAIL = 'hanhanbuhan20251116@outlook.com';

  function applyContact(data) {
    if (data && typeof data.email === 'string' && data.email.indexOf('@') > 0) {
      EMAIL = data.email;
    }
    var text = $('#mailText');
    var link = $('#mailLink');
    var copyBtn = $('#copyEmail');
    if (text) text.textContent = EMAIL;
    if (link) link.setAttribute('href', 'mailto:' + EMAIL);
    if (copyBtn) copyBtn.setAttribute('data-copy', EMAIL);
  }

  /* 联系区 QQ / 群聊胶囊（data.contacts） */
  function renderContacts(data) {
    var box = $('#qqList');
    if (!box) return;
    var list = data && Array.isArray(data.contacts) ? data.contacts : [];
if (!list.length) return;

    box.innerHTML = list.map(function (c) {
      var label = escapeHTML(c.label || 'QQ');
      var value = escapeHTML(c.value || '');
      return '<button class="qq-item" type="button" data-copy="' + value + '" data-copy-label="' + label + '" title="点击复制">' +
        '<span class="qq-label">' + label + '</span>' +
        '<span class="qq-num">' + value + '</span>' +
        '<span class="qq-copy" data-icon="copy" aria-hidden="true"></span>' +
      '</button>';
    }).join('');

    renderIcons(); /* 补上胶囊里的复制小图标 */
  }

  /* ---------------------------------------------------------
     5) 顶部导航：滚动态 / 进度条 / 滚动高亮（scrollspy）
     --------------------------------------------------------- */
  function initHeader() {
    var header = $('#siteHeader');
    var bar = $('#progressBar');
    var ids = ['home', 'explore', 'downloads', 'contact'];
    var sections = ids.map(function (id) { return document.getElementById(id); }).filter(Boolean);
    var spies = $$('[data-spy]');
function update() {
      var y = window.pageYOffset || document.documentElement.scrollTop || 0;
      var max = document.documentElement.scrollHeight - window.innerHeight;

      if (header) header.classList.toggle('scrolled', y > 8);
      if (bar) bar.style.width = (max > 0 ? Math.min(100, (y / max) * 100) : 0) + '%';

      var current = sections.length ? sections[0].id : '';
      sections.forEach(function (sec) {
        if (sec.getBoundingClientRect().top <= 170) current = sec.id;
      });
      if (max > 0 && y >= max - 4) current = sections[sections.length - 1].id;

      spies.forEach(function (a) {
        a.classList.toggle('active', a.getAttribute('href') === '#' + current);
      });
    }

    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        update();
        ticking = false;
      });
    }, { passive: true });

    window.addEventListener('resize', update);
update();
  }

  /* ---------------------------------------------------------
     6) 移动端菜单
     --------------------------------------------------------- */
  function initMenu() {
    var btn = $('#menuBtn');
    var menu = $('#mobileMenu');
    if (!btn || !menu) return;

    function setOpen(open) {
      menu.classList.toggle('open', open);
      btn.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
    }

    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      setOpen(!menu.classList.contains('open'));
    });

    $$('a', menu).forEach(function (a) {
      a.addEventListener('click', function () { setOpen(false); });
    });

    document.addEventListener('click', function (e) {
      if (!menu.classList.contains('open')) return;
      if (!menu.contains(e.target) && !btn.contains(e.target)) setOpen(false);
    });

    document.addEventListener('keydown', function (e) {
if (e.key === 'Escape') setOpen(false);
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 860) setOpen(false);
    });
  }

  /* ---------------------------------------------------------
     7) 入场动画（滚动到可视区域再出现）
     --------------------------------------------------------- */
  function initReveal() {
    var targets = $$('[data-reveal], .site-card');
    if (!targets.length) return;

    if (reduceMotion || !('IntersectionObserver' in window)) {
      targets.forEach(function (el) {
        el.classList.remove('reveal');
        el.classList.add('in');
      });
      return;
    }

    /* 先统一加上 reveal（初始隐藏 + 上移），再由观察器逐个放出来 */
    targets.forEach(function (el) { el.classList.add('reveal'); });

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        el.classList.add('in');
        io.unobserve(el);
        /* 动画结束后移除 reveal，避免影响卡片自身的 hover 过渡 */
setTimeout(function () {
          el.classList.remove('reveal');
          el.style.transitionDelay = '';
        }, 1100);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    targets.forEach(function (el) { io.observe(el); });
  }

  /* ---------------------------------------------------------
     8) 复制邮箱 + 轻提示
     --------------------------------------------------------- */
  function initCopy() {
    var btn = $('#copyEmail');
    var toast = $('#toast');
    var toastText = $('#toastText');
    if (!btn || !toast) return;
    var timer = null;

    function showToast(msg) {
      if (toastText) toastText.textContent = msg;
      toast.classList.add('show');
      clearTimeout(timer);
      timer = setTimeout(function () { toast.classList.remove('show'); }, 2200);
    }

    function legacyCopy(text) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
ta.style.top = '-999px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      return ok;
    }

    function copyText(text) {
      if (navigator.clipboard && window.isSecureContext) {
        return navigator.clipboard.writeText(text).then(
          function () { return true; },
          function () { return legacyCopy(text); }
        );
      }
      return Promise.resolve(legacyCopy(text));
    }

    /* 统一委托：邮箱按钮、QQ 胶囊等所有带 data-copy 的元素，点击即复制 */
    document.addEventListener('click', function (e) {
      var el = e.target && e.target.closest ? e.target.closest('[data-copy]') : null;
      if (!el) return;
      var value = el.getAttribute('data-copy');
      var label = el.getAttribute('data-copy-label') || '内容';
      if (!value) return;
      copyText(value).then(function (ok) {
        showToast(ok ? label + ' 已复制：' + value : '复制失败，请手动长按复制');
});
    });
  }

  /* ---------------------------------------------------------
     9) 主视觉视差（仅桌面鼠标设备，轻量）
     --------------------------------------------------------- */
  function initParallax() {
    var hero = $('#home');
    var art = $('.hero-art');
    if (!hero || !art || reduceMotion) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      var nx = ((e.clientX - r.left) / r.width - 0.5) * 2;   /* -1 ~ 1 */
      var ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
      art.style.transform = 'translate3d(' + (nx * -7).toFixed(1) + 'px,' + (ny * -7).toFixed(1) + 'px,0)';
    });

    hero.addEventListener('pointerleave', function () {
      art.style.transform = '';
    });
  }

  /* ---------------------------------------------------------
     10) 启动
     --------------------------------------------------------- */
  function init() {
    if (window.__PC_BLOCKED__) return; /* PC 端已由页面头部脚本拦截并返回 403 */
    renderIcons();
    initHeader();
    initMenu();
    initCopy();
    initParallax();

    var year = $('#year');
    if (year) year.textContent = new Date().getFullYear();

    loadData().then(function (data) {
      applyContact(data);
      renderContacts(data);
      renderSites(Array.isArray(data.sites) ? data.sites : []);
      initReveal();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();