/* Nova pages: profile, user profile, settings, sub-pages, router and boot */
'use strict';

  var profileTab = 'all';

// ---------------- profile ----------------
  function renderProfile() {
    var me = cu();
    if (!me) { go('#/login'); return; }
    var app = $('#app');
    var mine = userContent(me.username);
    var followingCount = followingSet().length;
    var shown = profileTab === 'reels' ? mine.filter(function (p) { return p.kind === 'video'; }) : mine;
    var grid;
    if (mine.length) {
      grid = '<div class="profile-tabs">' +
        '<button class="profile-tab ' + (profileTab === 'all' ? 'active' : '') + '" data-ptab="all">' + I.grid + '</button>' +
        '<button class="profile-tab ' + (profileTab === 'reels' ? 'active' : '') + '" data-ptab="reels">' + I.play + '</button>' +
        '</div>' +
        (shown.length
          ? '<div class="post-grid" style="padding-top:8px">' + shown.map(postCard).join('') + '</div>'
          : '<div class="empty"><p>' + esc(t('noReels')) + '</p><button class="btn-grad" data-nav="#/camera">' + esc(t('cameraBtn')) + '</button></div>');
    } else {
      grid = '<div class="empty">' +
        '<div class="empty-icon">' + I.image + '</div>' +
        '<h4>' + esc(t('noPosts')) + '</h4>' +
        '<p>' + esc(t('noPostsSub')) + '</p>' +
        '<button class="btn-grad" data-nav="#/camera">' + I.plus + ' ' + esc(t('createFirstPost')) + '</button>' +
        '</div>';
    }
    app.innerHTML =
      '<header class="topbar">' +
      '<img class="topbar-logo" src="img/logo.svg" alt="Nova">' +
      '<div class="topbar-actions">' +
      '<button class="icon-btn" data-nav="#/camera">' + I.plus + '</button>' +
      '<button class="icon-btn" data-nav="#/settings">' + I.menu + '</button>' +
      '</div></header>' +
      '<main class="screen">' +
      '<div class="profile-head">' +
      '<span class="avatar-ring"><span class="avatar">' + esc(String(me.name || me.username || '?').trim().charAt(0).toUpperCase()) + '</span></span>' +
      '<div class="stats">' +
      '<div class="stat"><b>' + mine.length + '</b><span>' + esc(t('posts')) + '</span></div>' +
      '<div class="stat"><b>' + (me.followers || 0) + '</b><span>' + esc(t('followers')) + '</span></div>' +
      '<div class="stat"><b>' + followingCount + '</b><span>' + esc(t('followingLbl')) + '</span></div>' +
      '</div></div>' +
      '<div class="profile-name">' + esc(me.username) + ' <span class="badge" title="Verified">✓</span></div>' +
      '<div class="profile-bio">' + esc(me.bio || t('addBio')) + '</div>' +
      '<div class="profile-actions">' +
      '<button class="btn-soft" data-nav="#/edit-profile">' + esc(t('editProfile')) + '</button>' +
      '<button class="btn-soft" id="share-profile">' + esc(t('shareProfile')) + '</button>' +
      '</div>' +
      grid +
      '</main>' +
      bottomNav('profile');

    $('#share-profile').addEventListener('click', function () {
      copyText(t('profileShareText', { u: me.username }));
      toast(t('profileShared'));
    });
    $$('[data-ptab]').forEach(function (b) {
      b.addEventListener('click', function () {
        profileTab = b.getAttribute('data-ptab');
        renderProfile();
      });
    });
    hydrateMedia();
  }

  function renderUserProfile(username) {
    var me = cu();
    if (!me) { go('#/login'); return; }
    username = String(username || '').replace(/^@/, '');
    if (!username || username === me.username) { renderProfile(); return; }
    var app = $('#app');
    var us = users();
    var u = us[username];
    if (!u) {
      app.innerHTML = subBar('@' + username, '#/home') +
        '<main class="screen"><div class="empty">' +
        '<div class="empty-icon">' + I.user + '</div>' +
        '<h4>' + esc(t('noUser')) + '</h4>' +
        '<p>@' + esc(username) + '</p>' +
        '<button class="btn-grad" data-nav="#/home">' + esc(t('goHome')) + '</button>' +
        '</div></main>' + bottomNav('home');
      return;
    }
    var mine = userContent(username);
    var follow = followingSet();
    var on = follow.indexOf(username) >= 0;
    var grid = mine.length
      ? '<div class="post-grid" style="padding-top:8px">' + mine.map(postCard).join('') + '</div>'
      : '<div class="empty"><div class="empty-icon">' + I.image + '</div><h4>' + esc(t('noPosts')) + '</h4></div>';
    app.innerHTML =
      subBar('@' + username, '#/home') +
      '<main class="screen">' +
      '<div class="profile-head">' +
      '<span class="avatar-ring"><span class="avatar">' + esc(String(u.name || username).trim().charAt(0).toUpperCase()) + '</span></span>' +
      '<div class="stats">' +
      '<div class="stat"><b>' + mine.length + '</b><span>' + esc(t('posts')) + '</span></div>' +
      '<div class="stat"><b>' + (u.followers || 0) + '</b><span>' + esc(t('followers')) + '</span></div>' +
      '</div></div>' +
      '<div class="profile-name">' + esc(username) + '</div>' +
      '<div class="profile-bio">' + esc(u.bio || t('addBio')) + '</div>' +
      '<div class="profile-actions">' +
      '<button class="btn-soft ' + (on ? '' : 'follow-solid') + '" data-follow="' + esc(username) + '">' + esc(on ? t('following') : t('follow')) + '</button>' +
      '<button class="btn-soft" data-nav="#/thread/' + esc(username) + '">' + esc(t('leaveMessage')) + '</button>' +
      '</div>' +
      grid +
      '</main>' +
      bottomNav('home');
    hydrateMedia();
  }

  function renderEditProfile() {
    var me = cu();
    if (!me) { go('#/login'); return; }
    var app = $('#app');
    app.innerHTML =
      subBar(t('editTitle'), '#/profile') +
      '<main class="screen"><div style="padding:18px 22px">' +
      '<div style="display:flex;justify-content:center;margin-bottom:18px"><span class="avatar lg">' + esc(String(me.name || '?').trim().charAt(0).toUpperCase()) + '</span></div>' +
      '<div class="field"><input class="input" id="ep-name" placeholder="' + esc(t('name')) + '" value="' + esc(me.name || '') + '"></div>' +
      '<div class="field"><input class="input" id="ep-user" placeholder="' + esc(t('username')) + '" autocapitalize="none" value="' + esc(me.username || '') + '"></div>' +
      '<div class="field"><textarea class="input" id="ep-bio" rows="3" placeholder="' + esc(t('bio')) + '">' + esc(me.bio || '') + '</textarea></div>' +
      '<button class="btn-grad" id="ep-save">' + esc(t('save')) + '</button>' +
      '</div></main>';
    $('#ep-save').addEventListener('click', function () {
      var name = ($('#ep-name').value || '').trim() || me.username;
      var un = ($('#ep-user').value || '').trim().replace(/^@/, '').toLowerCase().replace(/\s+/g, '');
      if (!un) un = me.username;
      var bio = ($('#ep-bio').value || '').trim();
      var us = users();
      var old = me.username;
      var rec = us[old] || me;
      rec.name = name; rec.bio = bio;
      if (un !== old) {
        delete us[old];
        rec.username = un;
        us[un] = rec;
        var ps = LS.get('posts', []);
        ps.forEach(function (p) { if (p.username === old) p.username = un; });
        LS.set('posts', ps);
        var rs = LS.get('reels', []);
        rs.forEach(function (r) { if (r.username === old) r.username = un; });
        LS.set('reels', rs);
        var st = LS.get('stories', []);
        st.forEach(function (s) { if (s.username === old) s.username = un; });
        LS.set('stories', st);
        LS.set('session', { username: un });
      }
      saveUsers(us);
      toast(t('saved'));
      go('#/profile');
    });
  }

  // ---------------- settings ----------------
  function renderSettings() {
    var me = cu();
    if (!me) { go('#/login'); return; }
    var app = $('#app');
    function row(href, icon, color, name, sub, right) {
      return '<button class="set-row" data-nav="' + href + '">' +
        '<span class="set-ico" style="background:' + color + '">' + icon + '</span>' +
        '<span class="set-txt"><span class="set-name">' + esc(name) + '</span>' + (sub ? '<span class="set-sub">' + esc(sub) + '</span>' : '') + '</span>' +
        '<span class="set-right">' + (right || '') + I.chevron + '</span></button>';
    }
    app.innerHTML =
      '<header class="topbar">' +
      '<div style="display:flex;align-items:center;gap:6px"><button class="icon-btn" data-nav="#/profile">' + I.back + '</button><h2 class="topbar-title">' + esc(t('settings')) + '</h2></div>' +
      '</header>' +
      '<main class="screen">' +
      '<div class="set-head">' +
      '<img class="set-logo" src="img/logo.svg" alt="Nova">' +
      '<div><div class="set-app">Nova</div><div class="set-ver">' + esc(t('version')) + ' 1.0</div></div>' +
      '</div>' +
      '<div class="set-title">' + esc(t('yourAccount')) + '</div>' +
      row('#/edit-profile', I.user, '#e9408f', t('editProfile'), t('editProfileSub')) +
      row('#/accounts', I.shield, '#3b82f6', t('accountCentre'), t('accountCentreSub')) +
      '<div class="set-title">' + esc(t('howUse')) + '</div>' +
      row('#/notifications', I.bell, '#f59e0b', t('notifications'), t('notificationsSub')) +
      '<div class="set-row" style="cursor:default">' +
      '<span class="set-ico" style="background:#8b3dff">' + I.lock + '</span>' +
      '<span class="set-txt"><span class="set-name">' + esc(t('privateAccount')) + '</span><span class="set-sub">' + esc(t('privateSub')) + '</span></span>' +
      '<label class="switch"><input type="checkbox" id="sw-private" ' + (me['private'] ? 'checked' : '') + '><span></span></label>' +
      '</div>' +
      '<div class="set-title">' + esc(t('appearance')) + '</div>' +
      '<div class="seg" id="theme-seg">' +
      '<button data-theme-opt="light" class="' + (theme === 'light' ? 'active' : '') + '">' + esc(t('light')) + '</button>' +
      '<button data-theme-opt="dark" class="' + (theme === 'dark' ? 'active' : '') + '">' + esc(t('dark')) + '</button>' +
      '<button data-theme-opt="system" class="' + (theme === 'system' ? 'active' : '') + '">' + esc(t('system')) + '</button>' +
      '</div>' +
      '<button class="set-row" id="row-lang">' +
      '<span class="set-ico" style="background:#10b981">' + I.globe + '</span>' +
      '<span class="set-txt"><span class="set-name">' + esc(t('languageRow')) + '</span><span class="set-sub">' + (lang === 'mr' ? 'मराठी → English' : 'English → मराठी') + '</span></span>' +
      '<span class="set-right">' + I.chevron + '</span></button>' +
      '<div class="set-title">' + esc(t('support')) + '</div>' +
      row('#/help', I.help, '#64748b', t('help')) +
      row('#/about', I.info, '#64748b', t('aboutNova'), '', t('version') + ' 1.0') +
      '<div class="set-footer">' +
      '<button class="logout-btn" id="btn-logout">' + esc(t('logOut')) + '</button>' +
      '<button class="delete-btn" id="btn-delete">' + esc(t('deleteAccount')) + '</button>' +
      '</div>' +
      '</main>';

    $('#sw-private').addEventListener('change', function () {
      var us = users();
      if (us[me.username]) { us[me.username]['private'] = this.checked; saveUsers(us); }
      toast(t('saved'));
    });
    $('#theme-seg').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-theme-opt]');
      if (!b) return;
      theme = b.getAttribute('data-theme-opt');
      LS.set('theme', theme);
      applyTheme();
      $$('#theme-seg button').forEach(function (x) { x.classList.remove('active'); });
      b.classList.add('active');
    });
    $('#row-lang').addEventListener('click', toggleLang);
    $('#btn-logout').addEventListener('click', function () {
      confirmSheet(t('logoutConfirm'), t('yes'), function () {
        LS.del('session');
        go('#/login');
      });
    });
    $('#btn-delete').addEventListener('click', function () {
      confirmSheet(t('deleteConfirm'), t('yes'), function () {
        var keys = [];
        for (var i = 0; i < localStorage.length; i++) {
          var k = localStorage.key(i);
          if (k && k.indexOf('nova.') === 0) keys.push(k);
        }
        keys.forEach(function (k) { localStorage.removeItem(k); });
        try { indexedDB.deleteDatabase('nova-media'); } catch (e) {}
        mediaUrls = {}; memMedia = {};
        themesReset();
        go('#/login');
      });
    });
  }
  function themesReset() {
    theme = 'light'; lang = 'mr';
    applyTheme();
  }

  function renderAccounts() {
    var me = cu();
    if (!me) { go('#/login'); return; }
    var app = $('#app');
    app.innerHTML =
      subBar(t('accountCentre'), '#/settings') +
      '<main class="screen"><div style="padding:18px 22px">' +
      '<div class="set-title" style="padding:0 0 8px">' + esc(t('changePassword')) + '</div>' +
      '<div class="field"><input class="input" id="ac-pass" type="password" placeholder="' + esc(t('newPassword')) + '"></div>' +
      '<button class="btn-grad" id="ac-save">' + esc(t('save')) + '</button>' +
      '<p class="help-box" style="padding:18px 0 0;color:var(--muted);font-size:13px">' + esc(t('securityNote')) + '</p>' +
      '</div></main>';
    $('#ac-save').addEventListener('click', function () {
      var pw = $('#ac-pass').value || '';
      if (!pw) return;
      var us = users();
      if (!us[me.username]) us[me.username] = me;
      us[me.username].pass = pw;
      saveUsers(us);
      toast(t('passwordChanged'));
      go('#/settings');
    });
  }

  function renderNotifications() {
    var app = $('#app');
    var n = LS.get('notif', { likes: true, comments: true, follows: true, messages: true });
    var items = [['likes', 'notifLikes', '#ff3b6b'], ['comments', 'notifComments', '#3b82f6'], ['follows', 'notifFollows', '#10b981'], ['messages', 'notifMessages', '#8b3dff']];
    app.innerHTML =
      subBar(t('notifications'), '#/settings') +
      '<main class="screen">' +
      items.map(function (it) {
        return '<div class="set-row" style="cursor:default">' +
          '<span class="set-ico" style="background:' + it[2] + '">' + I.bell + '</span>' +
          '<span class="set-txt"><span class="set-name">' + esc(t(it[1])) + '</span></span>' +
          '<label class="switch"><input type="checkbox" data-notif="' + it[0] + '" ' + (n[it[0]] !== false ? 'checked' : '') + '><span></span></label>' +
          '</div>';
      }).join('') +
      '</main>';
    $$('[data-notif]').forEach(function (cb) {
      cb.addEventListener('change', function () {
        var cur = LS.get('notif', { likes: true, comments: true, follows: true, messages: true });
        cur[cb.getAttribute('data-notif')] = cb.checked;
        LS.set('notif', cur);
      });
    });
  }

  function renderHelp() {
    var app = $('#app');
    var body = lang === 'mr' ? TR.helpBody : TR.helpBodyEn;
    app.innerHTML =
      subBar(t('helpTitle'), '#/settings') +
      '<main class="screen"><div class="help-box">' +
      body.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') +
      '</div></main>';
  }
  function renderAbout() {
    var app = $('#app');
    var body = lang === 'mr' ? TR.aboutBody : TR.aboutBodyEn;
    app.innerHTML =
      subBar(t('aboutTitle'), '#/settings') +
      '<main class="screen"><div style="text-align:center;padding:26px 20px 8px"><img src="img/logo.svg" alt="Nova" style="width:150px;border-radius:10px"></div>' +
      '<div class="help-box" style="text-align:center">' +
      body.map(function (p, i) { return '<p' + (i === 0 ? ' style="font-weight:700"' : '') + '>' + esc(p) + '</p>'; }).join('') +
      '</div></main>';
  }

  // ---------------- router ----------------
  function render() {
    var raw = (location.hash || '').replace(/^#/, '');
    var parts = raw.split('/').filter(Boolean);
    var path = parts.length ? '/' + parts[0] : '';
    var param = decodeURIComponent(parts[1] || '');
    stopCamera();
    closeSheet();
    var pub = ['/login', '/signup', '/otp', '/privacy-choice'];
    if (pub.indexOf(path) < 0 && !cu()) { location.hash = '#/login'; return; }
    var map = {
      '/login': renderLogin,
      '/signup': renderSignup,
      '/otp': renderOtp,
      '/privacy-choice': renderPrivacyChoice,
      '/home': renderHome,
      '/search': renderSearch,
      '/chat': renderChat,
      '/thread': function () { renderThread(param); },
      '/reels': renderReels,
      '/live': renderLive,
      '/camera': renderCamera,
      '/create': renderCreate,
      '/profile': renderProfile,
      '/user': function () { renderUserProfile(param); },
      '/edit-profile': renderEditProfile,
      '/settings': renderSettings,
      '/accounts': renderAccounts,
      '/notifications': renderNotifications,
      '/help': renderHelp,
      '/about': renderAbout
    };
    var fn = map[path] || (cu() ? renderHome : renderLogin);
    try { fn(); } catch (e) { console.error(e); }
    hydrateMedia();
    if (path === '/thread') {
      var scr = document.getElementById('th-screen');
      if (scr) scr.scrollTop = scr.scrollHeight;
    }
    if (path === '/reels' && window.IntersectionObserver) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          var v = en.target;
          if (en.isIntersecting) { try { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); } catch (err) {} }
          else { try { v.pause(); } catch (err2) {} }
        });
      }, { threshold: 0.6 });
      $$('.reels-wrap video').forEach(function (v) { io.observe(v); });
    }
  }

  document.addEventListener('click', function (e) {
    if (!e.target.closest) return;
    var navEl = e.target.closest('[data-nav]');
    if (navEl) { e.preventDefault(); go(navEl.getAttribute('data-nav')); return; }
    var userEl = e.target.closest('[data-user]');
    if (userEl) {
      e.preventDefault();
      var uname = userEl.getAttribute('data-user');
      closeSheet();
      go('#/user/' + encodeURIComponent(uname));
      return;
    }
    var postEl = e.target.closest('[data-post]');
    if (postEl) { openPost(postEl.getAttribute('data-post')); return; }
    var likeEl = e.target.closest('[data-like]');
    if (likeEl) { toggleLike(likeEl.getAttribute('data-like')); return; }
    var cmEl = e.target.closest('[data-comment]');
    if (cmEl) { openComments(cmEl.getAttribute('data-comment')); return; }
    var shEl = e.target.closest('[data-share]');
    if (shEl) { shareReel(shEl.getAttribute('data-share')); return; }
    var dlEl = e.target.closest('[data-download]');
    if (dlEl) { downloadReel(dlEl.getAttribute('data-download')); return; }
    var cpEl = e.target.closest('[data-copy]');
    if (cpEl) { copyReelCaption(cpEl.getAttribute('data-copy')); return; }
    var folEl = e.target.closest('[data-follow]');
    if (folEl) { toggleFollow(folEl.getAttribute('data-follow')); return; }
    var stEl = e.target.closest('[data-story]');
    if (stEl) { openStory(stEl.getAttribute('data-story')); return; }
  });

  function boot() {
    applyTheme();
    document.documentElement.setAttribute('lang', lang);
    var bd = $('#sheet-backdrop');
    if (bd) {
      bd.addEventListener('click', function (e) { if (e.target === bd) closeSheet(); });
    }
    if (!location.hash) location.hash = cu() ? '#/home' : '#/login';
    window.addEventListener('hashchange', render);
    render();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
