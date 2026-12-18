'use strict';

  // ---------------- storage ----------------
  var LS = {
    get: function (k, d) {
      try { var v = localStorage.getItem('nova.' + k); return v == null ? d : JSON.parse(v); }
      catch (e) { return d; }
    },
    set: function (k, v) {
      try { localStorage.setItem('nova.' + k, JSON.stringify(v)); return true; }
      catch (e) { return false; }
    },
    del: function (k) { try { localStorage.removeItem('nova.' + k); } catch (e) {} }
  };

  var lang = LS.get('lang', 'mr');
  if (lang !== 'mr' && lang !== 'en') lang = 'mr';
  var theme = LS.get('theme', 'light');
  var MAX_UPLOAD = 100 * 1024 * 1024;

  // ---------------- icons ----------------
  function svg(body) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + body + '</svg>';
  }
  var I = {
    home: svg('<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/>'),
    search: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.2-3.2"/>'),
    plus: svg('<path d="M12 5v14M5 12h14"/>'),
    reels: svg('<rect x="3" y="3" width="18" height="18" rx="5"/><path d="m10 8.5 6 3.5-6 3.5z"/>'),
    chat: svg('<path d="M21 11.5a8.5 8.5 0 0 1-12.3 7.6L3 21l1.9-5.4A8.5 8.5 0 1 1 21 11.5z"/>'),
    profile: svg('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"/>'),
    heart: svg('<path d="M12 20.5S3.5 15.5 3.5 9.3A4.8 4.8 0 0 1 12 6.3a4.8 4.8 0 0 1 8.5 3c0 6.2-8.5 11.2-8.5 11.2z"/>'),
    share: svg('<path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/>'),
    download: svg('<path d="M12 3v12"/><path d="m7 11 5 5 5-5"/><path d="M4 21h16"/>'),
    copy: svg('<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>'),
    menu: svg('<path d="M4 7h16M4 12h16M4 17h16"/>'),
    back: svg('<path d="m15 5-7 7 7 7"/>'),
    close: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
    chevron: svg('<path d="m9 5 7 7-7 7"/>'),
    eye: svg('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
    eyeOff: svg('<path d="M3 3l18 18"/><path d="M10.6 5.2A10.9 10.9 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3 3.9"/><path d="M6.6 6.7A17 17 0 0 0 2 12s3.6 7 10 7c2 0 3.7-.7 5.1-1.7"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>'),
    edit: svg('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4z"/>'),
    lock: svg('<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'),
    bell: svg('<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21a2 2 0 0 0 4 0"/>'),
    globe: svg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18z"/>'),
    help: svg('<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.1 1-1.1 1.8"/><path d="M12 17h.01"/>'),
    info: svg('<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 8h.01"/>'),
    logout: svg('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>'),
    trash: svg('<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="m6 6 1 14h10l1-14"/>'),
    sparkle: svg('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>'),
    play: svg('<path d="M8 5v14l11-7z"/>'),
    grid: svg('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>'),
    bookmark: svg('<path d="M6 3h12v18l-6-4-6 4z"/>'),
    user: svg('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"/>'),
    users: svg('<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.5 3-6 7-6s7 2.5 7 6"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7"/><path d="M18 14.5c2.4.6 4 2.4 4 5.5"/>'),
    flip: svg('<path d="M4 12a8 8 0 0 1 13.6-5.7L20 8"/><path d="M20 3v5h-5"/><path d="M20 12a8 8 0 0 1-13.6 5.7L4 16"/><path d="M4 21v-5h5"/>'),
    image: svg('<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5-8 8"/>'),
    shield: svg('<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/>'),
    arrowUpRight: svg('<path d="M7 17 17 7"/><path d="M8 7h9v9"/>'),
    send: svg('<path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/>'),
    moon: svg('<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>'),
    upload: svg('<path d="M12 21V9"/><path d="m7 13 5-5 5 5"/><path d="M4 3h16"/>')
  };

  // ---------------- helpers ----------------
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function toast(msg) {
    var el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.classList.remove('show'); }, 2200);
  }
  function go(hash) {
    if (location.hash === hash) render();
    else location.hash = hash;
  }
  function fmt(n) {
    n = Number(n) || 0;
    if (n >= 1000000) return (n / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
    if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
    return String(n);
  }
  function fmtTime(sec) {
    var m = Math.floor(sec / 60), s = sec % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }

  // ---------------- accounts & data ----------------
  function users() { return LS.get('users', {}); }
  function saveUsers(u) { LS.set('users', u); }
  function session() { return LS.get('session', null); }
  function cu() {
    var s = session();
    if (!s) return null;
    var us = users();
    return us[s.username] || null;
  }
  function userPosts() { return LS.get('posts', []); }
  function userReels() { return LS.get('reels', []); }
  function userStories(username) {
    var all = LS.get('stories', []);
    return all.filter(function (s) { return s.username === username; });
  }
  function allPosts() {
    var mine = userPosts().map(function (p) {
      return {
        id: p.id, user: p.username, username: p.username, mediaKey: p.mediaKey, kind: p.kind,
        caption: p.caption || '', likes: p.likes || 0, comments: p.comments || 0, ts: p.ts || 0, isUser: true
      };
    });
    return mine.slice().reverse();
  }
  function allReels() {
    var list = [];
    userReels().forEach(function (r) {
      list.push({
        id: r.id, user: r.username, username: r.username, displayName: r.username, mediaKey: r.mediaKey,
        kind: 'video', caption: r.caption || '', audio: { mr: 'ओरिजिनल ऑडिओ', en: 'Original audio' },
        likes: r.likes || 0, comments: r.comments || 0, ts: r.ts || 0
      });
    });
    userPosts().forEach(function (p) {
      if (p.kind === 'video') {
        list.push({
          id: p.id, user: p.username, username: p.username, displayName: p.username, mediaKey: p.mediaKey,
          kind: 'video', caption: p.caption || '', audio: { mr: 'ओरिजिनल ऑडिओ', en: 'Original audio' },
          likes: p.likes || 0, comments: p.comments || 0, ts: p.ts || 0
        });
      }
    });
    list.sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });
    return list;
  }
  function allFeed() {
    var items = [];
    userPosts().forEach(function (p) {
      items.push({
        id: p.id, user: p.username, username: p.username, mediaKey: p.mediaKey, kind: p.kind,
        caption: p.caption || '', likes: p.likes || 0, comments: p.comments || 0, ts: p.ts || 0, isReel: false
      });
    });
    userReels().forEach(function (r) {
      items.push({
        id: r.id, user: r.username, username: r.username, mediaKey: r.mediaKey, kind: 'video',
        caption: r.caption || '', likes: r.likes || 0, comments: r.comments || 0, ts: r.ts || 0, isReel: true
      });
    });
    items.sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });
    return items;
  }
  function userContent(username) {
    return allFeed().filter(function (it) { return it.username === username; });
  }
  function followingSet() { return LS.get('following', []); }

  function personInfo(username) {
    var us = users();
    if (us[username]) return { username: username, name: us[username].name || username, img: us[username].img || null };
    return { username: username, name: username, img: null };
  }

  function avatarHtml(info, cls) {
    var nm = (info && info.name) || '?';
    if (info && info.img) return '<img class="avatar ' + (cls || '') + '" src="' + info.img + '" alt="">';
    return '<span class="avatar ' + (cls || '') + '">' + esc(String(nm).trim().charAt(0).toUpperCase()) + '</span>';
  }

  function initChats() { return LS.get('threads', {}); }
  function initUnread() { return LS.get('unread', {}); }

  // ---------------- media (IndexedDB) ----------------
  var memMedia = {};
  var mediaUrls = {};
  var pendingCapture = null;
  var IDB = (function () {
    var dbp = null;
    function open() {
      if (!dbp) {
        dbp = new Promise(function (res, rej) {
          if (!window.indexedDB) { rej(new Error('no idb')); return; }
          var r = indexedDB.open('nova-media', 1);
          r.onupgradeneeded = function () { if (!r.result.objectStoreNames.contains('media')) r.result.createObjectStore('media'); };
          r.onsuccess = function () { res(r.result); };
          r.onerror = function () { rej(r.error); };
        });
      }
      return dbp;
    }
    return {
      put: function (key, blob) {
        memMedia[key] = blob;
        return open().then(function (db) {
          return new Promise(function (res, rej) {
            var tx = db.transaction('media', 'readwrite');
            tx.objectStore('media').put(blob, key);
            tx.oncomplete = function () { res(key); };
            tx.onerror = function () { rej(tx.error); };
          });
        }).catch(function () { return key; });
      },
      get: function (key) {
        if (memMedia[key]) return Promise.resolve(memMedia[key]);
        return open().then(function (db) {
          return new Promise(function (res, rej) {
            var tx = db.transaction('media', 'readonly');
            var rq = tx.objectStore('media').get(key);
            rq.onsuccess = function () { res(rq.result); };
            rq.onerror = function () { rej(rq.error); };
          });
        }).catch(function () { return null; });
      }
    };
  })();

  function hydrateMedia() {
    var els = $$('[data-media]');
    els.forEach(function (el) {
      var key = el.getAttribute('data-media');
      if (!key) return;
      var p;
      if (mediaUrls[key]) p = Promise.resolve(mediaUrls[key]);
      else p = IDB.get(key).then(function (blob) {
        if (!blob) return null;
        mediaUrls[key] = URL.createObjectURL(blob);
        return mediaUrls[key];
      });
      p.then(function (url) {
        if (!url) return;
        if (el.hasAttribute('data-bg')) el.style.backgroundImage = 'url(' + url + ')';
        else {
          el.src = url;
          if (el.hasAttribute('data-autoplay') && el.play) { try { el.play().catch(function () {}); } catch (e) {} }
        }
      }).catch(function () {});
    });
  }

  // ---------------- uploads ----------------
  function fileKind(f) {
    if (!f) return null;
    var ty = String(f.type || '').toLowerCase();
    var nm = String(f.name || '').toLowerCase();
    if (ty.indexOf('video') === 0 || /\.(mp4|webm|mov|m4v|3gp|mkv|avi)$/.test(nm)) return 'video';
    if (ty.indexOf('image') === 0 || /\.(jpe?g|png|gif|webp|bmp|heic|heif)$/.test(nm)) return 'image';
    return null;
  }
  function acceptPickedFile(f, defaultMode) {
    if (!f) return false;
    var kind = fileKind(f);
    if (!kind) { toast(t('unsupportedFile')); return false; }
    if (f.size > MAX_UPLOAD) {
      toast(kind === 'video' ? t('videoTooBig') : t('fileTooBig'));
      return false;
    }
    if (pendingCapture && pendingCapture.url) { try { URL.revokeObjectURL(pendingCapture.url); } catch (e) {} }
    pendingCapture = {
      blob: f, kind: kind,
      mode: defaultMode || (kind === 'video' ? 'reel' : 'post'),
      url: URL.createObjectURL(f)
    };
    go('#/create');
    return true;
  }

  // ---------------- theme & language ----------------
  function applyTheme() {
    var eff = theme;
    if (theme === 'system') {
      eff = (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
    }
    document.documentElement.setAttribute('data-theme', eff);
    if (document.body) document.body.classList.toggle('dark-body', eff === 'dark');
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', eff === 'dark' ? '#0f0f14' : '#ffffff');
  }
  function toggleLang() {
    lang = lang === 'mr' ? 'en' : 'mr';
    LS.set('lang', lang);
    document.documentElement.setAttribute('lang', lang);
    render();
  }

  // ---------------- sheets ----------------
  function openSheet(html) {
    var bd = $('#sheet-backdrop');
    $('#sheet-body').innerHTML = html;
    bd.classList.remove('hidden');
  }
  function closeSheet() {
    var bd = $('#sheet-backdrop');
    if (bd) bd.classList.add('hidden');
    var sb = $('#sheet-body');
    if (sb) sb.innerHTML = '';
  }
  function confirmSheet(text, yesLabel, onYes) {
    openSheet(
      '<div class="sheet-handle"></div>' +
      '<h3>' + esc(text) + '</h3>' +
      '<div class="create-actions">' +
      '<button class="btn-outline" id="cf-no">' + esc(t('no')) + '</button>' +
      '<button class="btn-grad" id="cf-yes">' + esc(yesLabel) + '</button>' +
      '</div>'
    );
    $('#cf-no').addEventListener('click', closeSheet);
    $('#cf-yes').addEventListener('click', function () { closeSheet(); onYes(); });
  }

  // ---------------- clipboard / share / download ----------------
  function copyText(text) {
    if (window.Nova && window.Nova.copyText) { try { window.Nova.copyText(text); return true; } catch (e) {} }
    if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).catch(function () {}); return true; }
    try {
      var ta = document.createElement('textarea');
      ta.value = text; document.body.appendChild(ta); ta.select();
      document.execCommand('copy'); ta.remove(); return true;
    } catch (e) { return false; }
  }
  function shareText(text) {
    if (window.Nova && window.Nova.shareText) { try { window.Nova.shareText(text); return true; } catch (e) {} }
    if (navigator.share) { navigator.share({ text: text }).catch(function () {}); return true; }
    copyText(text); toast(t('copied')); return false;
  }

  // ---------------- shared UI pieces ----------------
  function bottomNav(active) {
    function item(route, icon, label, key) {
      return '<button class="bn-item ' + (active === key ? 'active' : '') + '" data-nav="' + route + '">' +
        icon + (label ? '<span class="bn-label">' + label + '</span>' : '') + '</button>';
    }
    return '<nav class="bottom-nav">' +
      item('#/home', I.home, t('home'), 'home') +
      item('#/search', I.search, t('search'), 'search') +
      '<button class="bn-item" data-nav="#/camera"><span class="bn-plus">' + I.plus + '</span></button>' +
      item('#/reels', I.reels, t('reels'), 'reels') +
      item('#/chat', I.chat, t('chat'), 'chat') +
      item('#/profile', I.profile, t('profile'), 'profile') +
      '</nav>';
  }
  function subBar(title, backHash) {
    return '<header class="subbar"><button class="icon-btn" data-nav="' + (backHash || '#/home') + '">' + I.back + '</button><h2>' + esc(title) + '</h2></header>';
  }
  function greeting() {
    var h = new Date().getHours();
    if (h < 12) return t('goodMorning');
    if (h < 17) return t('goodAfternoon');
    return t('goodEvening');
  }

  function postCard(p) {
    var media;
    if (p.mediaKey) {
      media = p.kind === 'video'
        ? '<video data-media="' + p.mediaKey + '" muted playsinline preload="metadata"></video>'
        : '<img data-media="' + p.mediaKey + '" alt="">';
    } else {
      media = '<span class="post-ph">' + I.image + '</span>';
    }
    var name = '@' + (p.username || p.user || '');
    return '<button class="post-card" data-post="' + p.id + '">' + media +
      '<span class="post-grad"></span>' +
      '<span class="post-meta"><span class="post-user">' + esc(name) + '</span>' +
      '<span class="post-likes">' + I.heart + fmt(p.likes) + '</span></span></button>';
  }

  // ---------------- auth pages ----------------
  var pendingSignup = null;

  function renderLogin() {
    var app = $('#app');
    app.innerHTML =
      '<div class="auth">' +
      '<button class="lang-pill" id="lang-toggle">' + (lang === 'mr' ? 'भाषा: मराठी' : 'Language: English') + '</button>' +
      '<img class="auth-logo" src="img/logo.svg" alt="Nova">' +
      '<p class="auth-tagline">' + esc(t('tagline')) + '</p>' +
      '<form id="login-form" autocomplete="off">' +
      '<div class="field"><div class="input-wrap"><input class="input" id="login-user" placeholder="' + esc(t('username')) + '" autocapitalize="none" spellcheck="false"></div></div>' +
      '<div class="field"><div class="input-wrap"><input class="input" id="login-pass" type="password" placeholder="' + esc(t('password')) + '">' +
      '<button type="button" class="input-eye" id="eye-pass">' + I.eye + '</button></div></div>' +
      '<div class="err" id="login-err"></div>' +
      '<div class="btn-row"><button type="button" class="link" id="forgot" style="background:none;border:none;cursor:pointer;font-family:inherit">' + esc(t('forgot')) + '</button></div>' +
      '<button class="btn-grad" type="submit" id="login-submit">' + esc(t('login')) + '</button>' +
      '</form>' +
      '<div class="divider">' + esc(t('or')) + '</div>' +
      '<button class="btn-outline" id="google-login"><span class="g-badge">G</span>' + esc(t('google')) + '</button>' +
      '<div class="auth-foot">' + esc(t('noAccount')) + ' <a class="link" href="#/signup">' + esc(t('createAccount')) + '</a></div>' +
      '</div>';

    $('#lang-toggle').addEventListener('click', toggleLang);
    $('#eye-pass').addEventListener('click', function () {
      var p = $('#login-pass');
      var show = p.type === 'password';
      p.type = show ? 'text' : 'password';
      this.innerHTML = show ? I.eyeOff : I.eye;
    });
    $('#login-form').addEventListener('submit', function (e) {
      e.preventDefault();
      doLogin($('#login-user').value, $('#login-pass').value);
    });
    $('#google-login').addEventListener('click', function () {
      var us = users();
      if (!us.rohan) {
        us.rohan = { username: 'rohan', name: lang === 'mr' ? 'रोहन' : 'Rohan', pass: 'google', bio: '', 'private': false, followers: 0 };
        saveUsers(us);
      }
      LS.set('session', { username: 'rohan' });
      toast(t('googleDemo'));
      go('#/home');
    });
    $('#forgot').addEventListener('click', function () {
      openSheet(
        '<div class="sheet-handle"></div><h3>' + esc(t('forgotTitle')) + '</h3>' +
        '<p class="person-sub" style="margin-bottom:12px">' + esc(t('forgotSub')) + '</p>' +
        '<div class="field"><input class="input" id="fp-user" placeholder="' + esc(t('username')) + '" autocapitalize="none"></div>' +
        '<div class="field"><input class="input" id="fp-pass" type="password" placeholder="' + esc(t('newPassword')) + '"></div>' +
        '<button class="btn-grad" id="fp-save">' + esc(t('save')) + '</button>'
      );
      $('#fp-save').addEventListener('click', function () {
        var un = ($('#fp-user').value || '').trim().toLowerCase().replace(/^@/, '');
        var pw = $('#fp-pass').value || '';
        if (!un || !pw) return;
        var us = users();
        if (!us[un]) us[un] = { username: un, name: un, pass: pw, bio: '', 'private': false, followers: 0 };
        else us[un].pass = pw;
        saveUsers(us);
        closeSheet();
        toast(t('passwordChanged'));
      });
    });
  }

  function doLogin(rawUser, pass) {
    var u = String(rawUser || '').trim().replace(/^@/, '').toLowerCase();
    var p = String(pass || '');
    if (!u) { var err = $('#login-err'); if (err) err.textContent = t('needUsername'); return; }
    var us = users();
    if (!us[u]) {
      us[u] = { username: u, name: u.charAt(0).toUpperCase() + u.slice(1), pass: p, bio: '', 'private': false, followers: 0 };
      saveUsers(us);
    } else if (p) {
      us[u].pass = p;
      saveUsers(us);
    }
    LS.set('session', { username: u });
    go('#/home');
  }

  function renderSignup() {
    var app = $('#app');
    app.innerHTML =
      subBar(t('newAccountTitle'), '#/login') +
      '<main class="screen">' +
      '<div style="padding:18px 22px 24px">' +
      '<div class="field"><input class="input" id="su-name" placeholder="' + esc(t('name')) + '"></div>' +
      '<div class="field"><input class="input" id="su-user" placeholder="' + esc(t('username')) + '" autocapitalize="none" spellcheck="false"></div>' +
      '<div class="field"><input class="input" id="su-pass" type="password" placeholder="' + esc(t('password')) + '"></div>' +
      '<div class="field"><input class="input" id="su-phone" type="tel" inputmode="numeric" placeholder="' + esc(t('phone')) + '"></div>' +
      '<div class="auth-note" style="text-align:left;margin:-6px 2px 14px">' + esc(t('phoneHint')) + '</div>' +
      '<div class="err" id="su-err"></div>' +
      '<button class="btn-grad" id="su-btn">' + esc(t('createBtn')) + '</button>' +
      '<div class="auth-foot">' + esc(t('haveAccount')) + ' <a class="link" href="#/login">' + esc(t('loginLink')) + '</a></div>' +
      '</div></main>';

    $('#su-btn').addEventListener('click', function () {
      var name = ($('#su-name').value || '').trim();
      var un = ($('#su-user').value || '').trim().replace(/^@/, '').toLowerCase().replace(/\s+/g, '');
      var pw = $('#su-pass').value || '';
      var phone = ($('#su-phone').value || '').trim();
      if (!name || !un || !pw) { $('#su-err').textContent = t('fillFields'); return; }
      pendingSignup = { name: name, username: un, pass: pw, phone: phone };
      if (phone) go('#/otp');
      else go('#/privacy-choice');
    });
  }

  function renderOtp() {
    if (!pendingSignup) { go('#/signup'); return; }
    var app = $('#app');
    app.innerHTML =
      subBar(t('otpTitle'), '#/signup') +
      '<main class="screen">' +
      '<div style="padding:18px 22px 24px">' +
      '<p class="auth-tagline" style="text-align:left;margin-bottom:18px">' + esc(t('otpSub')) + '</p>' +
      '<div class="field"><input class="input" id="otp-code" inputmode="numeric" maxlength="6" placeholder="0000" style="text-align:center;letter-spacing:10px;font-size:22px"></div>' +
      '<div class="err" id="otp-err"></div>' +
      '<button class="btn-grad" id="otp-btn">' + esc(t('next')) + '</button>' +
      '<div class="auth-foot"><button class="link" id="otp-skip" style="background:none;border:none;cursor:pointer;font-family:inherit">' + esc(t('skip')) + '</button></div>' +
      '</div></main>';
    $('#otp-btn').addEventListener('click', function () {
      var code = ($('#otp-code').value || '').trim();
      if (code.length < 4) { $('#otp-err').textContent = t('otpErr'); return; }
      go('#/privacy-choice');
    });
    $('#otp-skip').addEventListener('click', function () { go('#/privacy-choice'); });
  }

  function renderPrivacyChoice() {
    if (!pendingSignup) { go('#/signup'); return; }
    var app = $('#app');
    app.innerHTML =
      subBar(t('privTitle'), '#/signup') +
      '<main class="screen">' +
      '<div style="padding:18px 20px">' +
      '<button class="set-row" id="pick-private" style="background:var(--surface);border-radius:16px;border:1.5px solid var(--border);margin-bottom:12px;padding:16px">' +
      '<span class="set-ico" style="background:#8b3dff;width:42px;height:42px">' + I.lock + '</span>' +
      '<span class="set-txt"><span class="set-name">' + esc(t('privPrivate')) + '</span><span class="set-sub">' + esc(t('privPrivateSub')) + '</span></span>' +
      '</button>' +
      '<button class="set-row" id="pick-public" style="background:var(--surface);border-radius:16px;border:1.5px solid var(--border);padding:16px">' +
      '<span class="set-ico" style="background:#e9408f;width:42px;height:42px">' + I.globe + '</span>' +
      '<span class="set-txt"><span class="set-name">' + esc(t('privPublic')) + '</span><span class="set-sub">' + esc(t('privPublicSub')) + '</span></span>' +
      '</button>' +
      '</div></main>';
    $('#pick-private').addEventListener('click', function () { finishSignup(true); });
    $('#pick-public').addEventListener('click', function () { finishSignup(false); });
  }

  function finishSignup(isPrivate) {
    var s = pendingSignup;
    if (!s) { go('#/signup'); return; }
    var us = users();
    us[s.username] = { username: s.username, name: s.name, pass: s.pass, bio: '', 'private': !!isPrivate, followers: 0 };
    saveUsers(us);
    LS.set('session', { username: s.username });
    pendingSignup = null;
    go('#/profile');
  }

  // ---------------- home ----------------
  function renderHome() {
    var me = cu();
    if (!me) { go('#/login'); return; }
    var app = $('#app');
    var feed = allFeed();
    var myStories = userStories(me.username);
    var lastStory = myStories.length ? myStories[myStories.length - 1] : null;

    var stories = '<div class="stories">';
    if (lastStory) {
      stories += '<button class="story" data-story="me">' +
        '<span class="story-ring">' + (lastStory.kind === 'video'
          ? '<video data-media="' + lastStory.mediaKey + '" muted playsinline></video>'
          : '<img data-media="' + lastStory.mediaKey + '" alt="">') +
        '</span><span class="story-label">' + esc(t('yourStory')) + '</span></button>';
    } else {
      stories += '<button class="story" data-nav="#/camera">' +
        '<span class="story-ring"><span class="avatar" style="width:100%;height:100%;border:2.5px solid var(--bg)">' + esc(String(me.name || '?').trim().charAt(0).toUpperCase()) + '</span>' +
        '<span class="story-plus">+</span></span>' +
        '<span class="story-label">' + esc(t('yourStory')) + '</span></button>';
    }
    stories += '</div>';

    var feedHtml;
    if (feed.length) {
      feedHtml = '<div class="section-head"><h3>' + esc(t('forYou')) + '</h3><button data-nav="#/reels">' + esc(t('seeAll')) + '</button></div>' +
        '<div class="post-grid">' + feed.map(postCard).join('') + '</div>';
    } else {
      feedHtml = '<div class="empty">' +
        '<div class="empty-icon">' + I.image + '</div>' +
        '<h4>' + esc(t('feedEmpty')) + '</h4>' +
        '<p>' + esc(t('feedEmptySub')) + '</p>' +
        '<button class="btn-grad" id="home-empty-upload">' + I.upload + ' ' + esc(t('uploadBtn')) + '</button>' +
        '</div>';
    }

    app.innerHTML =
      '<header class="topbar">' +
      '<img class="topbar-logo" src="img/logo.svg" alt="Nova">' +
      '<div class="topbar-actions">' +
      '<button class="icon-btn" data-nav="#/live" title="' + esc(t('liveTitle')) + '"><span class="live-dot"></span></button>' +
      '<button class="icon-btn" data-nav="#/chat" title="' + esc(t('messages')) + '">' + I.chat + '</button>' +
      '<button class="icon-btn" data-nav="#/camera" title="' + esc(t('camera')) + '">' + I.plus + '</button>' +
      '<button class="icon-btn" data-nav="#/settings" title="' + esc(t('settings')) + '">' + I.menu + '</button>' +
      '</div></header>' +
      '<main class="screen">' +
      stories +
      '<section class="hero-card">' +
      '<div class="hero-greet">' + esc(greeting()) + ', ' + esc(me.name || me.username) + '</div>' +
      '<div class="hero-sub">' + esc(t('heroSub')) + '</div>' +
      '<button class="hero-btn" data-nav="#/search">' + esc(t('explore')) + '</button>' +
      '</section>' +
      '<section class="upload-card">' +
      '<div class="upload-txt"><div class="upload-title">' + esc(t('uploadTitle')) + '</div><div class="upload-sub">' + esc(t('uploadSub')) + '</div></div>' +
      '<div class="upload-actions">' +
      '<button class="btn-grad" id="home-upload-btn">' + I.upload + ' <span>' + esc(t('uploadBtn')) + '</span></button>' +
      '<button class="btn-outline" data-nav="#/camera">' + I.plus + ' <span>' + esc(t('cameraBtn')) + '</span></button>' +
      '</div>' +
      '<input type="file" id="home-file" accept="image/*,video/*" style="display:none">' +
      '</section>' +
      feedHtml +
      '</main>' +
      bottomNav('home');

    var fileInput = $('#home-file');
    function openPicker() {
      if (!fileInput) return;
      fileInput.value = '';
      fileInput.click();
    }
    var upBtn = $('#home-upload-btn');
    if (upBtn) upBtn.addEventListener('click', openPicker);
    var emptyBtn = $('#home-empty-upload');
    if (emptyBtn) emptyBtn.addEventListener('click', openPicker);
    if (fileInput) {
      fileInput.addEventListener('change', function (e) {
        var f = e.target.files && e.target.files[0];
        e.target.value = '';
        if (f) acceptPickedFile(f, null);
      });
    }
  }

  // ---------------- search ----------------
  function renderSearch() {
    var me = cu();
    if (!me) { go('#/login'); return; }
    var app = $('#app');
    app.innerHTML =
      '<header class="topbar">' +
      '<h2 class="topbar-title">' + esc(t('search')) + '</h2>' +
      '<div class="topbar-actions"><button class="icon-btn" data-nav="#/settings">' + I.menu + '</button></div>' +
      '</header>' +
      '<main class="screen">' +
      '<div class="search-bar">' + I.search + '<input id="search-input" placeholder="' + esc(t('searchPlaceholder')) + '" autocomplete="off" autocapitalize="none"></div>' +
      '<div class="chips" id="search-chips">' +
      '<button class="chip active" data-chip="all">' + esc(t('chipAll')) + '</button>' +
      '<button class="chip" data-chip="posts">' + esc(t('chipPosts')) + '</button>' +
      '<button class="chip" data-chip="reels">' + esc(t('chipReels')) + '</button>' +
      '</div>' +
      '<div id="search-body"></div>' +
      '</main>' +
      bottomNav('search');

    var state = { chip: 'all', q: '' };

    function draw() {
      var body = $('#search-body');
      if (!body) return;
      var everything = allFeed();
      if (!everything.length) {
        body.innerHTML = '<div class="empty">' +
          '<div class="empty-icon">' + I.search + '</div>' +
          '<h4>' + esc(t('searchEmpty')) + '</h4>' +
          '<p>' + esc(t('searchEmptySub')) + '</p>' +
          '<button class="btn-grad" data-nav="#/home">' + esc(t('goHome')) + '</button>' +
          '</div>';
        return;
      }
      var q = state.q.trim().toLowerCase().replace(/^#/, '');
      var list = everything.filter(function (it) {
        if (state.chip === 'posts' && it.kind !== 'image') return false;
        if (state.chip === 'reels' && it.kind !== 'video') return false;
        if (!q) return true;
        var cap = String(it.caption || '').toLowerCase();
        var un = String(it.username || '').toLowerCase();
        return cap.indexOf(q) >= 0 || un.indexOf(q) >= 0;
      });
      if (!list.length) {
        body.innerHTML = '<div class="empty">' +
          '<div class="empty-icon">' + I.search + '</div>' +
          '<h4>' + esc(t('noResults')) + '</h4>' +
          '<p>' + esc(t('noResultsSub')) + '</p>' +
          '</div>';
        return;
      }
      body.innerHTML = '<div class="post-grid" style="padding-top:6px">' + list.map(postCard).join('') + '</div>';
      hydrateMedia();
    }

    var input = $('#search-input');
    input.addEventListener('input', function () {
      state.q = input.value || '';
      draw();
    });
    $('#search-chips').addEventListener('click', function (e) {
      var b = e.target.closest('.chip');
      if (!b) return;
      $$('.chip').forEach(function (c) { c.classList.remove('active'); });
      b.classList.add('active');
      state.chip = b.getAttribute('data-chip');
      draw();
    });
    draw();
  }

  // ---------------- chat ----------------
  function renderChat() {
    var app = $('#app');
    var threads = initChats();
    var unread = initUnread();
    var keys = Object.keys(threads).filter(function (k) { return threads[k] && threads[k].length; });
    var body;
    if (!keys.length) {
      body = '<div class="empty">' +
        '<div class="empty-icon">' + I.chat + '</div>' +
        '<h4>' + esc(t('noChats')) + '</h4>' +
        '<p>' + esc(t('noChatsSub')) + '</p>' +
        '</div>';
    } else {
      body = keys.map(function (u) {
        var msgs = threads[u] || [];
        var last = msgs.length ? msgs[msgs.length - 1] : null;
        var lastTxt = last ? (last.me ? t('you') + ': ' : '') + L(last.text) : '';
        var info = personInfo(u);
        var un = unread[u] || 0;
        return '<button class="chat-row" data-nav="#/thread/' + esc(u) + '">' +
          '<span class="chat-avatar-wrap">' + avatarHtml(info, '') + '</span>' +
          '<span class="chat-main"><span class="chat-name" style="display:block">' + esc(info.name) + '</span>' +
          '<span class="chat-last" style="display:block">' + esc(lastTxt) + '</span></span>' +
          '<span class="chat-side">' + (un > 0 ? '<span class="chat-unread">' + un + '</span>' : '') + '</span>' +
          '</button>';
      }).join('');
    }
    app.innerHTML =
      '<header class="topbar">' +
      '<h2 class="topbar-title">' + esc(t('messagesTitle')) + '</h2>' +
      '<div class="topbar-actions"><button class="icon-btn" data-nav="#/settings">' + I.menu + '</button></div>' +
      '</header>' +
      '<main class="screen">' + body + '</main>' +
      bottomNav('chat');
  }

  function renderThread(username) {
    var app = $('#app');
    var info = personInfo(username);
    var threads = initChats();
    var msgs = threads[username] || [];
    var unread = initUnread();
    if (unread[username]) { unread[username] = 0; LS.set('unread', unread); }
    app.innerHTML =
      '<header class="subbar">' +
      '<button class="icon-btn" data-nav="#/chat">' + I.back + '</button>' +
      '<button class="subbar-user" data-user="' + esc(username) + '">' + avatarHtml(info, 'sm') +
      '<span><span class="person-name" style="display:block">' + esc(info.name) + '</span><span class="person-sub" style="display:block">@' + esc(username) + '</span></span></button>' +
      '</header>' +
      '<main class="screen" id="th-screen"><div class="thread" id="th-list">' +
      msgs.map(bubbleHtml).join('') +
      '</div></main>' +
      '<div class="thread-input">' +
      '<input id="th-input" placeholder="' + esc(t('messagePlaceholder')) + '" autocomplete="off">' +
      '<button id="th-send">' + I.send + '</button>' +
      '</div>';

    var send = function () {
      var inp = $('#th-input');
      var v = inp.value.trim();
      if (!v) return;
      var th = initChats();
      th[username] = th[username] || [];
      th[username].push({ me: true, text: v });
      LS.set('threads', th);
      inp.value = '';
      var list = $('#th-list');
      list.insertAdjacentHTML('beforeend', bubbleHtml({ me: true, text: v }));
      var scr = $('#th-screen');
      if (scr) scr.scrollTop = scr.scrollHeight;
    };
    $('#th-send').addEventListener('click', send);
    $('#th-input').addEventListener('keydown', function (e) { if (e.key === 'Enter') send(); });
  }
  function bubbleHtml(m) {
    return '<div class="bubble ' + (m.me ? 'me' : 'them') + '">' + esc(L(m.text)) + '</div>';
  }
