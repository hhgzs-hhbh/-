/* =========================================================
   憨梦游官网 · 交互脚本
   - 内联 SVG 图标
   - 开发进度 / 更新日志（读取 data/changelog.json 渲染）
   - 点击复制（QQ / 群号）
   - 手机示意图深浅主题切换
   - 入场动画 / 顶部滚动状态与进度条
   ========================================================= */
(function () {
  'use strict';

  var $  = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------
     兜底日志：只有直接双击打开（file://）读不到 JSON 时才会用到
     线上内容一律以 data/changelog.json 为准
     --------------------------------------------------------- */
  var FALLBACK_LOGS = {
    logs: [
      { stage: 'Phase 01', title: '账号与主框架', tag: '已完成', tone: 'green', items: ['底部导航：首页 / 关注 / 加号 / 消息 / 我的', '深色 / 浅色主题一键切换'] },
      { stage: 'Phase 02', title: '顶部功能栏与创作工具', tag: '已完成', tone: 'green', items: ['顶部功能图标行，可自由配置扩展', 'Lua 编辑器等创作工具接入'] },
      { stage: 'Phase 03', title: '创作者服务中心', tag: '进行中', tone: 'orange', items: ['收益、结算、商城集中管理', '银行卡绑定与修改流程对齐官方'] },
      { stage: 'Phase 04', title: '社区动态与活动', tag: '进行中', tone: 'orange', items: ['首页 / 关注 / 消息动态流', '主题活动、抽卡模拟等趣味玩法'] },
      { stage: 'Phase 05', title: '公开测试', tag: '计划中', tone: 'sky', items: ['内测 → 公测，上线时间会在官网和官方群第一时间公布'] }
    ]
  };

  /* ---------------------------------------------------------
     1) SVG 图标（24 网格、圆角线条）
     --------------------------------------------------------- */
  function lineIcon(body) {
    return '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + body + '</svg>';
  }

  var ICONS = {
    moon: lineIcon('<path d="M20 14.5A8 8 0 0 1 9.5 4 8.2 8.2 0 1 0 20 14.5Z"/>'),
    sun: lineIcon('<circle cx="12" cy="12" r="4"/><path d="M12 2.8v2.6M12 18.6v2.6M2.8 12h2.6M18.6 12h2.6M5.5 5.5l1.8 1.8M16.7 16.7l1.8 1.8M18.5 5.5l-1.8 1.8M7.3 16.7l-1.8 1.8"/>'),
    code: lineIcon('<path d="M8.5 7 3.5 12l5 5"/><path d="M15.5 7l5 5-5 5"/><path d="M13.5 4.8l-3 14.4"/>'),
    gift: lineIcon('<rect x="3.5" y="8.5" width="17" height="4" rx="1.2"/><path d="M5 12.5V19a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19v-6.5"/><path d="M12 8.5v12"/><path d="M12 8.5C10.8 5.6 7.6 5 7.6 7.2c0 1.5 2.4 1.3 4.4 1.3Zm0 0c1.2-2.9 4.4-3.5 4.4-1.3 0 1.5-2.4 1.3-4.4 1.3Z"/>'),
    wallet: lineIcon('<rect x="3" y="6" width="18" height="13" rx="3.6"/><path d="M3 10.2h18"/><circle cx="16.6" cy="14.6" r="1.2" fill="currentColor" stroke="none"/>'),
    sliders: lineIcon('<path d="M4 7h9M17.5 7H20M4 17h2M10.5 17H20"/><circle cx="15.2" cy="7" r="2.2"/><circle cx="8.2" cy="17" r="2.2"/>'),
    shield: lineIcon('<path d="M12 3.2 19 6v5.6c0 4.3-2.9 7.4-7 9.2-4.1-1.8-7-4.9-7-9.2V6z"/><path d="m9 12 2.2 2.2L15.2 10"/>'),
    chat: lineIcon('<path d="M4 6.4A2.4 2.4 0 0 1 6.4 4h11.2A2.4 2.4 0 0 1 20 6.4v7.2a2.4 2.4 0 0 1-2.4 2.4H11l-4.6 3.6V16H6.4A2.4 2.4 0 0 1 4 13.6z"/><circle cx="8.5" cy="10" r="1" fill="currentColor" stroke="none"/><circle cx="12" cy="10" r="1" fill="currentColor" stroke="none"/><circle cx="15.5" cy="10" r="1" fill="currentColor" stroke="none"/>'),
    home: lineIcon('<path d="M4 10.5 12 4l8 6.5"/><path d="M6 9.5V19a1 1 0 0 0 1 1h3.5v-5h3v5H17a1 1 0 0 0 1-1V9.5"/>'),
    heart: lineIcon('<path d="M12 20s-7-4.4-7-9.6A4 4 0 0 1 12 7.8 4 4 0 0 1 19 10.4C19 15.6 12 20 12 20Z"/>'),
    bell: lineIcon('<path d="M6 10a6 6 0 0 1 12 0c0 4 1.5 5.5 2 6H4c.5-.5 2-2 2-6Z"/><path d="M10 19.5a2 2 0 0 0 4 0"/>'),
    user: lineIcon('<circle cx="12" cy="8" r="3.6"/><path d="M5 20c.8-3.6 3.5-5.6 7-5.6s6.2 2 7 5.6"/>'),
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

  var TONES = { green: 1, orange: 1, sky: 1, violet: 1 };

  /* ---------------------------------------------------------
     3) 读取 data/changelog.json 并渲染时间线
     --------------------------------------------------------- */
  function loadLogs() {
    if (!window.fetch) return Promise.resolve(FALLBACK_LOGS);
    return fetch('data/changelog.json', { cache: 'no-cache' })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (json) {
        if (!json || !Array.isArray(json.logs)) throw new Error('JSON 格式不正确');
        return json;
      })
      .catch(function (err) {
        console.warn('[憨梦游] 读取 data/changelog.json 失败，已使用内置兜底日志：', err);
        return FALLBACK_LOGS;
      });
  }

  function renderLogs(logs) {
    var box = $('#logList');
    if (!box) return;

    box.innerHTML = logs.map(function (log) {
      var tone = TONES[log.tone] ? log.tone : 'green';
      var items = Array.isArray(log.items) ? log.items : [];
      var list = items.map(function (t) { return '<li>' + escapeHTML(t) + '</li>'; }).join('');

      return '<article class="log-item tone-' + tone + ' reveal">' +
        '<div class="log-card">' +
          '<div class="log-top">' +
            '<span class="log-stage">' + escapeHTML(log.stage || '') + '</span>' +
            '<span class="log-tag tag-' + tone + '">' + escapeHTML(log.tag || '') + '</span>' +
          '</div>' +
          '<h3>' + escapeHTML(log.title || '') + '</h3>' +
          '<ul>' + list + '</ul>' +
        '</div>' +
      '</article>';
    }).join('');

    renderIcons();
  }

  /* ---------------------------------------------------------
     4) 顶部导航：滚动态 + 进度条
     --------------------------------------------------------- */
  function initHeader() {
    var header = $('#siteHeader');
    var bar = $('#progressBar');

    function update() {
      var y = window.pageYOffset || document.documentElement.scrollTop || 0;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      if (header) header.classList.toggle('scrolled', y > 8);
      if (bar) bar.style.width = (max > 0 ? Math.min(100, (y / max) * 100) : 0) + '%';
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
     5) 入场动画
     --------------------------------------------------------- */
  function initReveal() {
    var targets = $$('[data-reveal], .log-item');
    if (!targets.length) return;

    if (reduceMotion || !('IntersectionObserver' in window)) {
      targets.forEach(function (el) {
        el.classList.remove('reveal');
        el.classList.add('in');
      });
      return;
    }

    targets.forEach(function (el) { el.classList.add('reveal'); });

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        el.classList.add('in');
        io.unobserve(el);
        setTimeout(function () {
          el.classList.remove('reveal');
          el.style.transitionDelay = '';
        }, 1100);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    targets.forEach(function (el) { io.observe(el); });
  }

  /* ---------------------------------------------------------
     6) 点击复制（QQ / 群号）+ 轻提示
     --------------------------------------------------------- */
  function initCopy() {
    var toast = $('#toast');
    var toastText = $('#toastText');
    if (!toast) return;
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
     7) 手机示意图：深浅主题切换
     --------------------------------------------------------- */
  function initPhoneTheme() {
    var phone = $('#phone');
    var btn = $('#phoneTheme');
    if (!phone || !btn) return;

    btn.addEventListener('click', function () {
      var dark = phone.classList.toggle('dark');
      btn.setAttribute('aria-pressed', dark ? 'true' : 'false');
      btn.setAttribute('title', dark ? '切回浅色主题' : '切换深色主题');
    });
  }

  /* ---------------------------------------------------------
     8) 启动
     --------------------------------------------------------- */
  function init() {
    if (window.__PC_BLOCKED__) return; /* PC 端已由页面头部脚本拦截并返回 403 */
    renderIcons();
    initHeader();
    initCopy();
    initPhoneTheme();

    var year = $('#year');
    if (year) year.textContent = new Date().getFullYear();

    loadLogs().then(function (data) {
      renderLogs(Array.isArray(data.logs) ? data.logs : []);
      initReveal();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();