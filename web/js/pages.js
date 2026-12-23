/* Nova pages: profile, user profile, settings, sub-pages, router and boot */
'use strict';

  var profileTab = 'all';

// ---------------- profile ----------------
  var ACCENT_COLORS = { pink: '#e9408f', purple: '#8b3dff', blue: '#2f7df6', green: '#10b981', orange: '#f97316' };

  function renderProfile() {
    var me = cu();
    if (!me) { go('#/login'); return; }
    var app = $('#app');
    var mine = userContent(me.username);
    var followers = followersOf(me.username);
    var following = followingOf(me.username);
    var savedIds = savedSet(me.username);
    var savedItems = savedIds.map(function (id) {
      var it = feedItemById(id);
      if (it) return it;
      var tx = textById(id);
      if (tx) return { id: tx.id, isText: true, text: tx.text, username: tx.username, ts: tx.ts };
      return null;
    }).filter(function (x) { return !!x; });
    var shown = profileTab === 'reels' ? mine.filter(function (p) { return p.kind === 'video'; }) : mine;

    var grid;
    if (profileTab === 'saved') {
      grid = savedItems.length
        ? '<div style="padding-top:8px">' + savedItems.map(function (it) { return it.isText ? textCard(it) : postCard(it); }).join('') + '</div>'
        : '<div class="empty"><div class="empty-icon">' + I.bookmark + '</div><h4>' + esc(t('noSaved')) + '</h4><p>' + esc(t('noSavedSub')) + '</p></div>';
    } else if (mine.length) {
      grid = shown.length
        ? '<div class="post-grid" style="padding-top:8px">' + shown.map(postCard).join('') + '</div>'
        : '<div class="empty"><p>' + esc(t('noReels')) + '</p><button class="btn-grad" data-nav="#/camera">' + esc(t('cameraBtn')) + '</button></div>';
    } else {
      grid = '<div class="empty">' +
        '<div class="empty-icon">' + I.image + '</div>' +
        '<h4>' + esc(t('noPosts')) + '</h4>' +
        '<p>' + esc(t('noPostsSub')) + '</p>' +
        '<button class="btn-grad" data-nav="#/camera">' + I.plus + ' ' + esc(t('createFirstPost')) + '</button>' +
        '</div>';
    }
    var link = String(me.link || '').trim();
    var linkHtml = link ? '<a class="profile-link" href="' + esc(link) + '" target="_blank" rel="noopener">' + esc(link.replace(/^https?:\/\//, '')) + '</a>' : '';
    app.innerHTML =
      '<header class="topbar">' +
      '<img class="topbar-logo" src="img/logo.svg" alt="Nova">' +
      '<div class="topbar-actions">' +
      '<button class="icon-btn" data-nav="#/camera">' + I.plus + '</button>' +
      '<button class="icon-btn" data-nav="#/settings">' + I.menu + '</button>' +
      '</div></header>' +
      '<main class="screen">' +
      '<div class="profile-head">' +
      '<span class="avatar-ring"><span class="avatar">' + initial(me.name || me.username) + '</span></span>' +
      '<div class="stats">' +
      '<div class="stat"><b>' + mine.length + '</b><span>' + esc(t('posts')) + '</span></div>' +
      '<button class="stat" data-stat="followers"><b>' + followers.length + '</b><span>' + esc(t('followers')) + '</span></button>' +
      '<button class="stat" data-stat="following"><b>' + following.length + '</b><span>' + esc(t('followingLbl')) + '</span></button>' +
      '</div></div>' +
      '<div class="profile-name">' + esc(me.username) + ' <span class="badge" title="Verified">✓</span></div>' +
      '<div class="profile-bio">' + esc(me.bio || t('addBio')) + '</div>' + linkHtml +
      '<div class="profile-actions">' +
      '<button class="btn-soft" data-nav="#/edit-profile">' + esc(t('editProfile')) + '</button>' +
      '<button class="btn-soft" id="share-profile">' + esc(t('shareProfile')) + '</button>' +
      '</div>' +
      '<div class="profile-tabs">' +
      '<button class="profile-tab ' + (profileTab === 'all' ? 'active' : '') + '" data-ptab="all">' + I.grid + '</button>' +
      '<button class="profile-tab ' + (profileTab === 'reels' ? 'active' : '') + '" data-ptab="reels">' + I.play + '</button>' +
      '<button class="profile-tab ' + (profileTab === 'saved' ? 'active' : '') + '" data-ptab="saved">' + I.bookmark + '</button>' +
      '</div>' +
      grid +
      '</main>' +
      bottomNav('profile');

    $('#share-profile').addEventListener('click', function () {
      shareText(t('profileShareText', { u: me.username }));
      toast(t('profileShared'));
    });
    $$('[data-ptab]').forEach(function (b) {
      b.addEventListener('click', function () {
        profileTab = b.getAttribute('data-ptab');
        renderProfile();
      });
    });
    $$('[data-stat]').forEach(function (b) {
      b.addEventListener('click', function () {
        openFollowList(me.username, b.getAttribute('data-stat'));
      });
    });
    hydrateMedia();
  }

  function openFollowList(username, kind) {
    var me = cu();
    var list = kind === 'followers' ? followersOf(username) : followingOf(username);
    var title = kind === 'followers' ? t('followersTitle') : t('followingTitle');
    var body;
    if (!list.length) {
      body = '<p class="person-sub" style="padding:4px 2px 10px">' + esc(kind === 'followers' ? t('noFollowers') : t('noFollowing')) + '</p>';
    } else {
      body = list.map(function (u) {
        var info = personInfo(u);
        var on = followingSet().indexOf(u) >= 0;
        var isMe = me && u === me.username;
        return '<div class="chat-row" style="cursor:default">' +
          '<button class="chat-avatar-wrap" style="background:none;border:none;padding:0" data-user="' + esc(u) + '">' + avatarHtml(info, '') + '</button>' +
          '<button class="chat-main" style="background:none;border:none;padding:0;text-align:left;color:inherit;font-family:inherit" data-user="' + esc(u) + '"><span class="chat-name">' + esc(info.name) + '</span>' +
          '<span class="chat-last">@' + esc(u) + '</span></button>' +
          (isMe ? '' : '<button class="follow-btn ' + (on ? 'following' : '') + '" data-follow="' + esc(u) + '">' + esc(on ? t('following') : t('follow')) + '</button>') +
          '</div>';
      }).join('');
    }
    openSheet('<div class="sheet-handle"></div><h3>' + esc(title) + '</h3>' + body);
  }

  function openUserMenu(username) {
    var me = cu();
    var muted = isMutedByMe(username);
    var blocked = isBlockedByMe(username);
    openSheet(
      '<div class="sheet-handle"></div><h3>@' + esc(username) + '</h3>' +
      '<button class="set-row" id="um-mute" style="border-radius:14px;background:var(--surface);margin-bottom:8px">' +
      '<span class="set-ico" style="background:#f59e0b">' + I.bell + '</span>' +
      '<span class="set-txt"><span class="set-name">' + esc(muted ? t('unmuteAction') : t('muteAction')) + '</span>' +
      '<span class="set-sub">' + esc(t('muteNote')) + '</span></span></button>' +
      '<button class="set-row" id="um-block" style="border-radius:14px;background:var(--surface)">' +
      '<span class="set-ico" style="background:#e03b5c">' + I.lock + '</span>' +
      '<span class="set-txt"><span class="set-name">' + esc(blocked ? t('unblockAction') : t('blockAction')) + '</span></span></button>'
    );
    $('#um-mute').addEventListener('click', function () {
      var nowMuted = toggleInList('muted', me.username, username);
      closeSheet();
      toast(nowMuted ? t('muteDone') : t('unmuteDone'));
      if (location.hash.indexOf('#/user/') === 0) renderUserProfile(username); else render();
    });
    $('#um-block').addEventListener('click', function () {
      closeSheet();
      confirmSheet(t('blockConfirm'), t('yes'), function () {
        if (!isBlockedByMe(username)) {
          toggleInList('blocked', me.username, username);
          var f = followingSet().filter(function (x) { return x !== username; });
          setFollowingOf(me.username, f);
          toast(t('blockedToast'));
        }
        if (location.hash.indexOf('#/user/') === 0) renderUserProfile(username); else render();
      });
    });
  }

  function renderUserProfile(username) {
    var me = cu();
    if (!me) { go('#/login'); return; }
    username = String(username || '').replace(/^@/, '');
    if (!username || username === me.username) { renderProfile(); return; }
    var app = $('#app');
    if (username === 'nova') {
      app.innerHTML = subBar('Nova', '#/home') +
        '<main class="screen"><div class="empty">' +
        '<span class="avatar lg" style="margin:0 auto 12px;display:flex">N</span>' +
        '<h4>Nova <span class="badge">✓</span></h4>' +
        '<p>' + esc(t('botSub')) + '</p>' +
        '<button class="btn-grad" data-nav="#/thread/nova">' + esc(t('leaveMessage')) + '</button>' +
        '</div></main>' + bottomNav('home');
      return;
    }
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
    if (isBlockedByMe(username)) {
      app.innerHTML = subBar('@' + username, '#/home') +
        '<main class="screen"><div class="empty">' +
        '<div class="empty-icon">' + I.lock + '</div>' +
        '<h4>' + esc(t('blockedProfile')) + '</h4>' +
        '<button class="btn-grad" id="unblock-btn">' + esc(t('unblockAction')) + '</button>' +
        '</div></main>' + bottomNav('home');
      $('#unblock-btn').addEventListener('click', function () {
        toggleInList('blocked', me.username, username);
        toast(t('unblockedToast'));
        renderUserProfile(username);
      });
      return;
    }
    var mine = userContent(username);
    var followers = followersOf(username);
    var following = followingOf(username);
    var on = followingSet().indexOf(username) >= 0;
    var muted = isMutedByMe(username);
    var link = String(u.link || '').trim();
    var linkHtml = link ? '<a class="profile-link" href="' + esc(link) + '" target="_blank" rel="noopener">' + esc(link.replace(/^https?:\/\//, '')) + '</a>' : '';
    var grid = mine.length
      ? '<div class="post-grid" style="padding-top:8px">' + mine.map(postCard).join('') + '</div>'
      : '<div class="empty"><div class="empty-icon">' + I.image + '</div><h4>' + esc(t('noPosts')) + '</h4></div>';
    app.innerHTML =
      subBar('@' + username, '#/home') +
      '<main class="screen">' +
      '<div class="profile-head">' +
      '<span class="avatar-ring"><span class="avatar">' + initial(u.name || username) + '</span></span>' +
      '<div class="stats">' +
      '<div class="stat"><b>' + mine.length + '</b><span>' + esc(t('posts')) + '</span></div>' +
      '<button class="stat" data-ustat="followers"><b>' + followers.length + '</b><span>' + esc(t('followers')) + '</span></button>' +
      '<button class="stat" data-ustat="following"><b>' + following.length + '</b><span>' + esc(t('followingLbl')) + '</span></button>' +
      '</div></div>' +
      '<div class="profile-name">' + esc(u.name || username) + '</div>' +
      '<div class="profile-sub" style="padding:0 18px;color:var(--muted);font-size:12.5px">@' + esc(username) + '</div>' +
      '<div class="profile-bio">' + esc(u.bio || t('addBio')) + '</div>' + linkHtml +
      '<div class="profile-actions">' +
      '<button class="btn-soft ' + (on ? '' : 'follow-solid') + '" data-follow="' + esc(username) + '">' + esc(on ? t('following') : t('follow')) + '</button>' +
      '<button class="btn-soft" data-nav="#/thread/' + encodeURIComponent(username) + '">' + esc(t('leaveMessage')) + '</button>' +
      '<button class="btn-soft" id="user-more" title="' + esc(t('moreOptions')) + '" style="flex:0 0 46px;padding:10px 0">' + I.more + '</button>' +
      '</div>' +
      (muted ? '<div class="profile-sub" style="padding:0 18px 6px;color:var(--muted);font-size:12.5px">' + esc(t('muteNote')) + '</div>' : '') +
      grid +
      '</main>' +
      bottomNav('home');
    hydrateMedia();
    $$('[data-ustat]').forEach(function (b) {
      b.addEventListener('click', function () { openFollowList(username, b.getAttribute('data-ustat')); });
    });
    $('#user-more').addEventListener('click', function () { openUserMenu(username); });
  }

  function renameAccount(old, un) {
    var us = users();
    var rec = us[old] || {};
    delete us[old];
    rec.username = un;
    us[un] = rec;
    saveUsers(us);
    function fixItems(key) {
      var arr = LS.get(key, []);
      arr.forEach(function (x) { if (x.username === old) x.username = un; });
      LS.set(key, arr);
    }
    fixItems('posts'); fixItems('reels'); fixItems('stories'); fixItems('texts');
    var replies = LS.get('textReplies', {});
    Object.keys(replies).forEach(function (k) { (replies[k] || []).forEach(function (r) { if (r.user === old) r.user = un; }); });
    LS.set('textReplies', replies);
    var cm = LS.get('comments', {});
    Object.keys(cm).forEach(function (k) { (cm[k] || []).forEach(function (c) { if (c.user === old) c.user = un; }); });
    LS.set('comments', cm);
    var fm = LS.get('follows', {});
    var nf = {};
    Object.keys(fm).forEach(function (k) {
      var nk = k === old ? un : k;
      nf[nk] = (fm[k] || []).map(function (x) { return x === old ? un : x; });
    });
    LS.set('follows', nf);
    var ms = LS.get('msgs', {});
    var nm = {};
    Object.keys(ms).forEach(function (k) {
      var parts = k.split('|').map(function (x) { return x === old ? un : x; });
      nm[parts.sort().join('|')] = (ms[k] || []).map(function (m) { if (m.from === old) m.from = un; if (m.to === old) m.to = un; return m; });
    });
    LS.set('msgs', nm);
    var nt = LS.get('notifs', {});
    var nnt = {};
    Object.keys(nt).forEach(function (k) {
      var nk = k === old ? un : k;
      nnt[nk] = (nt[k] || []).map(function (n) { if (n.from === old) n.from = un; return n; });
    });
    LS.set('notifs', nnt);
    var sv = LS.get('saved', {});
    if (sv[old]) { sv[un] = sv[old]; delete sv[old]; LS.set('saved', sv); }
    ['blocked', 'muted'].forEach(function (key) {
      var map = LS.get(key, {});
      var out = {};
      Object.keys(map).forEach(function (k) {
        var nk = k === old ? un : k;
        var arr = (map[k] || []).filter(function (x) { return x !== old; });
        if ((map[k] || []).indexOf(old) >= 0) arr.push(un);
        out[nk] = arr;
      });
      LS.set(key, out);
    });
    var lk = LS.get('likesBy', {});
    Object.keys(lk).forEach(function (k) {
      var arr = (lk[k] || []).filter(function (x) { return x !== old; });
      if ((lk[k] || []).indexOf(old) >= 0) arr.push(un);
      lk[k] = arr;
    });
    LS.set('likesBy', lk);
    var st = LS.get('stories', []);
    st.forEach(function (st2) {
      if (st2.viewers) st2.viewers = st2.viewers.map(function (x) { return x === old ? un : x; });
    });
    LS.set('stories', st);
    LS.set('session', { username: un });
  }

  function renderEditProfile() {
    var me = cu();
    if (!me) { go('#/login'); return; }
    var app = $('#app');
    app.innerHTML =
      subBar(t('editTitle'), '#/profile') +
      '<main class="screen"><div style="padding:18px 22px">' +
      '<div style="display:flex;justify-content:center;margin-bottom:18px"><span class="avatar lg">' + initial(me.name) + '</span></div>' +
      '<div class="field"><input class="input" id="ep-name" placeholder="' + esc(t('name')) + '" value="' + esc(me.name || '') + '"></div>' +
      '<div class="field"><input class="input" id="ep-user" placeholder="' + esc(t('username')) + '" autocapitalize="none" spellcheck="false" value="' + esc(me.username || '') + '"></div>' +
      '<div class="field"><textarea class="input" id="ep-bio" rows="3" placeholder="' + esc(t('bio')) + '">' + esc(me.bio || '') + '</textarea></div>' +
      '<div class="field"><input class="input" id="ep-link" inputmode="url" autocapitalize="none" spellcheck="false" placeholder="' + esc(t('linkPlaceholder')) + '" value="' + esc(me.link || '') + '"></div>' +
      '<div class="auth-note" style="text-align:left;margin:-8px 2px 14px">' + esc(t('linkLabel')) + '</div>' +
      '<div class="err" id="ep-err"></div>' +
      '<button class="btn-grad" id="ep-save">' + esc(t('save')) + '</button>' +
      '</div></main>';
    $('#ep-save').addEventListener('click', function () {
      var name = ($('#ep-name').value || '').trim() || me.username;
      var un = ($('#ep-user').value || '').trim().replace(/^@/, '').toLowerCase().replace(/\s+/g, '');
      if (!un) un = me.username;
      var bio = ($('#ep-bio').value || '').trim();
      var link = ($('#ep-link').value || '').trim();
      if (link) {
        if (!/^https?:\/\//i.test(link)) link = 'https://' + link;
        if (!/^https?:\/\/[^\s]+\.[^\s]+$/i.test(link)) { $('#ep-err').textContent = t('invalidLink'); return; }
      }
      var us = users();
      var old = me.username;
      if (un === 'nova' || (un !== old && us[un])) { $('#ep-err').textContent = t('usernameTaken'); return; }
      var rec = us[old] || me;
      rec.name = name; rec.bio = bio; rec.link = link;
      saveUsers(us);
      if (un !== old) renameAccount(old, un);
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
    var accents = ['pink', 'purple', 'blue', 'green', 'orange'];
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
      row('#/muted-blocked', I.lock, '#64748b', t('mutedBlocked'), t('mutedBlockedSub')) +
      '<div class="set-row" style="cursor:default">' +
      '<span class="set-ico" style="background:#0ea5e9">' + I.download + '</span>' +
      '<span class="set-txt"><span class="set-name">' + esc(t('dataSaver')) + '</span><span class="set-sub">' + esc(t('dataSaverSub')) + '</span></span>' +
      '<label class="switch"><input type="checkbox" id="sw-datasaver" ' + (LS.get('dataSaver', false) ? 'checked' : '') + '><span></span></label>' +
      '</div>' +
      '<div class="set-title">' + esc(t('videoQuality')) + '</div>' +
      '<div class="seg" id="quality-seg">' +
      '<button data-q="low" class="' + ((LS.get('quality', 'high') === 'low') ? 'active' : '') + '">' + esc(t('qualityLow')) + '</button>' +
      '<button data-q="med" class="' + ((LS.get('quality', 'high') === 'med') ? 'active' : '') + '">' + esc(t('qualityMed')) + '</button>' +
      '<button data-q="high" class="' + ((LS.get('quality', 'high') === 'high') ? 'active' : '') + '">' + esc(t('qualityHigh')) + '</button>' +
      '</div>' +
      '<div class="set-row" style="cursor:default">' +
      '<span class="set-ico" style="background:#64748b">' + I.eyeOff + '</span>' +
      '<span class="set-txt"><span class="set-name">' + esc(t('hideOnline')) + '</span><span class="set-sub">' + esc(t('hideOnlineSub')) + '</span></span>' +
      '<label class="switch"><input type="checkbox" id="sw-hideonline" ' + (LS.get('hideOnline', false) ? 'checked' : '') + '><span></span></label>' +
      '</div>' +
      '<button class="set-row" id="btn-clear-cache">' +
      '<span class="set-ico" style="background:#f97316">' + I.trash + '</span>' +
      '<span class="set-txt"><span class="set-name">' + esc(t('clearCache')) + '</span></span>' +
      '<span class="set-right">' + I.chevron + '</span></button>' +
      '<div class="set-title">' + esc(t('appearance')) + '</div>' +
      '<div class="seg" id="theme-seg">' +
      '<button data-theme-opt="light" class="' + (theme === 'light' ? 'active' : '') + '">' + esc(t('light')) + '</button>' +
      '<button data-theme-opt="dark" class="' + (theme === 'dark' ? 'active' : '') + '">' + esc(t('dark')) + '</button>' +
      '<button data-theme-opt="system" class="' + (theme === 'system' ? 'active' : '') + '">' + esc(t('system')) + '</button>' +
      '</div>' +
      '<div class="set-title">' + esc(t('textSizeLabel')) + '</div>' +
      '<div class="seg" id="size-seg">' +
      '<button data-size-opt="sm" class="' + (tsize === 'sm' ? 'active' : '') + '">' + esc(t('sizeSmall')) + '</button>' +
      '<button data-size-opt="md" class="' + (tsize === 'md' ? 'active' : '') + '">' + esc(t('sizeNormal')) + '</button>' +
      '<button data-size-opt="lg" class="' + (tsize === 'lg' ? 'active' : '') + '">' + esc(t('sizeBig')) + '</button>' +
      '</div>' +
      '<div class="set-title">' + esc(t('accentLabel')) + '</div>' +
      '<div class="seg" id="accent-seg" style="flex-wrap:wrap">' +
      accents.map(function (a) {
        return '<button data-accent-opt="' + a + '" class="' + (accent === a ? 'active' : '') + '" style="display:flex;align-items:center;justify-content:center;gap:5px;flex:1 1 28%"><span class="accent-dot" style="background:' + ACCENT_COLORS[a] + '"></span>' + esc(t('accent' + a.charAt(0).toUpperCase() + a.slice(1))) + '</button>';
      }).join('') +
      '</div>' +
      '<button class="set-row" id="row-lang">' +
      '<span class="set-ico" style="background:#10b981">' + I.globe + '</span>' +
      '<span class="set-txt"><span class="set-name">' + esc(t('languageRow')) + '</span><span class="set-sub">' + (lang === 'mr' ? 'मराठी → English' : 'English → मराठी') + '</span></span>' +
      '<span class="set-right">' + I.chevron + '</span></button>' +
      '<div class="set-title">' + esc(t('support')) + '</div>' +
      row('#/feedback', I.edit, '#e9408f', t('feedback'), t('feedbackSub')) +
      (me.username === 'rohan' ? row('#/feedback-all', I.bell, '#10b981', t('feedbackAll'), t('feedbackAllSub')) : '') +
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
    $('#size-seg').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-size-opt]');
      if (!b) return;
      setTsize(b.getAttribute('data-size-opt'));
      $$('#size-seg button').forEach(function (x) { x.classList.remove('active'); });
      b.classList.add('active');
    });
    $('#accent-seg').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-accent-opt]');
      if (!b) return;
      setAccent(b.getAttribute('data-accent-opt'));
      $$('#accent-seg button').forEach(function (x) { x.classList.remove('active'); });
      b.classList.add('active');
    });
    $('#row-lang').addEventListener('click', toggleLang);
    var swD = $('#sw-datasaver');
    if (swD) swD.addEventListener('change', function () { LS.set('dataSaver', !!this.checked); toast(t('saved')); });
    var qseg = $('#quality-seg');
    if (qseg) qseg.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-q]');
      if (!b) return;
      LS.set('quality', b.getAttribute('data-q'));
      $$('#quality-seg button').forEach(function (x) { x.classList.remove('active'); });
      b.classList.add('active');
      toast(t('saved'));
    });
    var swH = $('#sw-hideonline');
    if (swH) swH.addEventListener('change', function () { LS.set('hideOnline', !!this.checked); toast(t('saved')); });
    var cc = $('#btn-clear-cache');
    if (cc) cc.addEventListener('click', function () {
      mediaUrls = {}; memMedia = {};
      LS.del('cache');
      toast(t('cacheCleared'));
    });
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
    theme = 'light'; lang = 'mr'; tsize = 'md'; accent = 'pink';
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
    var me = cu();
    if (!me) { go('#/login'); return; }
    var app = $('#app');
    var n = notifPrefs(me.username);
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
        var cur = notifPrefs(me.username);
        cur[cb.getAttribute('data-notif')] = cb.checked;
        var all = LS.get('notifPrefs', {}); all[me.username] = cur; LS.set('notifPrefs', all);
      });
    });
  }

  function renderMutedBlocked() {
    var me = cu();
    if (!me) { go('#/login'); return; }
    var app = $('#app');
    var muted = mutedList(me.username), blocked = blockedList(me.username);
    function group(title, list, key, actionLabel) {
      var rows;
      if (!list.length) rows = '<p class="person-sub" style="padding:4px 18px 10px">' + esc(t('nothingHere')) + '</p>';
      else rows = list.map(function (u) {
        var info = personInfo(u);
        return '<div class="chat-row" style="cursor:default">' +
          '<button class="chat-avatar-wrap" style="background:none;border:none;padding:0" data-user="' + esc(u) + '">' + avatarHtml(info, '') + '</button>' +
          '<span class="chat-main"><span class="chat-name">' + esc(info.name) + '</span><span class="chat-last">@' + esc(u) + '</span></span>' +
          '<button class="btn-soft" data-unlist="' + key + '" data-uname="' + esc(u) + '">' + esc(actionLabel) + '</button></div>';
      }).join('');
      return '<div class="group-title">' + esc(title) + '</div>' + rows;
    }
    app.innerHTML = subBar(t('mutedBlocked'), '#/settings') +
      '<main class="screen">' +
      group(t('mutedGroup'), muted, 'muted', t('unmuteAction')) +
      group(t('blockedGroup'), blocked, 'blocked', t('unblockAction')) +
      '</main>';
    $$('[data-unlist]').forEach(function (b) {
      b.addEventListener('click', function () {
        var key = b.getAttribute('data-unlist'); var u = b.getAttribute('data-uname');
        toggleInList(key, me.username, u);
        toast(key === 'muted' ? t('unmuteDone') : t('unblockedToast'));
        renderMutedBlocked();
      });
    });
  }

  function renderActivity() {
    var me = cu();
    if (!me) { go('#/login'); return; }
    var app = $('#app');
    var list = myNotifs();
    var body;
    if (!list.length) {
      body = '<div class="empty"><div class="empty-icon">' + I.bell + '</div><h4>' + esc(t('noNotifs')) + '</h4><p>' + esc(t('noNotifsSub')) + '</p></div>';
    } else {
      body = list.map(function (n) {
        var info = personInfo(n.from);
        var verb = n.type === 'like' ? t('notifLike') : n.type === 'comment' ? t('notifComment') : n.type === 'reply' ? t('notifReply') : t('notifFollow');
        return '<button class="notif-row" data-notif-act="' + esc(n.id) + '">' +
          '<span class="chat-avatar-wrap">' + avatarHtml(info, 'sm') + '</span>' +
          '<span class="notif-text"><b>@' + esc(n.from) + '</b> ' + esc(verb) + (n.text ? ' <span style="color:var(--muted)">"' + esc(n.text) + '"</span>' : '') + '</span>' +
          '<span class="notif-time">' + fmtShortTime(n.ts) + '</span>' +
          (!n.read ? '<span class="notif-dot"></span>' : '') +
          '</button>';
      }).join('');
    }
    app.innerHTML = subBar(t('notifications'), '#/home') + '<main class="screen">' + body + '</main>';
    if (list.length) {
      var all = LS.get('notifs', {});
      var mine = all[me.username] || [];
      mine.forEach(function (n) { n.read = true; });
      all[me.username] = mine; LS.set('notifs', all);
    }
    $$('[data-notif-act]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-notif-act');
        var n = null; list.forEach(function (x) { if (x.id === id) n = x; });
        if (!n) return;
        if (n.postId && feedItemById(n.postId)) { openPost(n.postId); return; }
        if (n.postId && textById(n.postId)) { go('#/text/' + encodeURIComponent(n.postId)); return; }
        if (n.from) go('#/user/' + encodeURIComponent(n.from));
      });
    });
  }

  function fbAll() { return LS.get('feedback', []); }
  function fbSave(list) { LS.set('feedback', list); }
  function fbKindLabel(k) { return k === 'problem' ? t('kindProblem') : (k === 'other' ? t('kindOther') : t('kindSuggestion')); }
  function fbFind(id) {
    var all = fbAll();
    for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
    return null;
  }

  function renderFeedback() {
    var me = cu();
    if (!me) { go('#/login'); return; }
    var app = $('#app');
    var mine = fbAll().filter(function (x) { return x.username === me.username; })
      .sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });
    app.innerHTML =
      subBar(t('feedback'), '#/settings') +
      '<main class="screen">' +
      '<div class="composer-card">' +
      '<div class="chips" id="fb-kinds" style="padding:0 0 8px">' +
      '<button class="chip active" data-fbkind="suggestion">' + esc(t('kindSuggestion')) + '</button>' +
      '<button class="chip" data-fbkind="problem">' + esc(t('kindProblem')) + '</button>' +
      '<button class="chip" data-fbkind="other">' + esc(t('kindOther')) + '</button>' +
      '</div>' +
      '<textarea id="fb-text" maxlength="1000" placeholder="' + esc(t('feedbackPlaceholder')) + '"></textarea>' +
      '<div class="composer-foot"><span class="composer-count" id="fb-count">0/1000</span>' +
      '<button class="btn-grad" id="fb-send">' + esc(t('feedbackSend')) + '</button></div>' +
      '</div>' +
      '<div class="group-title">' + esc(t('feedbackMine')) + '</div>' +
      (mine.length
        ? mine.map(function (x) {
            return '<div class="text-card" style="cursor:default">' +
              '<div class="text-head"><span class="chip" style="padding:4px 10px;font-size:11.5px">' + esc(fbKindLabel(x.kind)) + '</span>' +
              '<span class="text-time">' + fmtShortTime(x.ts) + '</span></div>' +
              '<div class="text-body">' + esc(x.text) + '</div>' +
              '</div>';
          }).join('')
        : '<p class="person-sub" style="padding:4px 18px 10px">' + esc(t('feedbackEmpty')) + '</p>') +
      '</main>';

    var kind = 'suggestion';
    $$('#fb-kinds .chip').forEach(function (b) {
      b.addEventListener('click', function () {
        $$('#fb-kinds .chip').forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active');
        kind = b.getAttribute('data-fbkind');
      });
    });
    var ta = $('#fb-text');
    ta.addEventListener('input', function () {
      var c = $('#fb-count'); if (c) c.textContent = (ta.value || '').length + '/1000';
    });
    $('#fb-send').addEventListener('click', function () {
      var v = ta.value.trim();
      if (!v) { toast(t('feedbackNeedText')); return; }
      var all = fbAll();
      all.push({ id: 'fb' + Date.now(), username: me.username, kind: kind, text: v, ts: Date.now(), done: false });
      fbSave(all);
      toast(t('feedbackSent'));
      renderFeedback();
      var scr = $('#app .screen'); if (scr) scr.scrollTop = 0;
    });
  }

  function renderFeedbackAll() {
    var me = cu();
    if (!me) { go('#/login'); return; }
    var app = $('#app');
    if (me.username !== 'rohan') {
      app.innerHTML = subBar(t('feedbackAll'), '#/settings') +
        '<main class="screen"><div class="empty"><div class="empty-icon">' + I.lock + '</div>' +
        '<h4>' + esc(t('feedbackAll')) + '</h4><p>' + esc(t('feedbackAllSub')) + '</p></div></main>';
      return;
    }
    var list = fbAll().slice().sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });
    var body;
    if (!list.length) {
      body = '<div class="empty"><div class="empty-icon">' + I.bell + '</div><h4>' + esc(t('feedbackAllEmpty')) + '</h4></div>';
    } else {
      body = list.map(function (x) {
        var info = personInfo(x.username);
        return '<div class="text-card" style="cursor:default">' +
          '<div class="text-head">' + avatarHtml(info, 'sm') +
          '<span><span class="person-name" style="display:block">' + esc(info.name) + '</span>' +
          '<span class="person-sub" style="display:block">@' + esc(x.username) + ' · ' + esc(fbKindLabel(x.kind)) + '</span></span>' +
          (!x.done ? '<span class="chip" style="padding:3px 9px;font-size:11px;margin-left:auto">' + esc(t('feedbackNew')) + '</span>' : '') +
          '<span class="text-time"' + (!x.done ? ' style="margin-left:8px"' : ' style="margin-left:auto"') + '>' + fmtShortTime(x.ts) + '</span></div>' +
          '<div class="text-body">' + esc(x.text) + '</div>' +
          '<div class="text-actions">' +
          '<button class="btn-soft" data-fb-done="' + esc(x.id) + '">' + esc(x.done ? t('feedbackReopen') : t('feedbackDone')) + '</button>' +
          '<button class="btn-soft" style="color:#e03b5c;margin-left:auto" data-fb-del="' + esc(x.id) + '">' + esc(t('feedbackDelete')) + '</button>' +
          '</div></div>';
      }).join('');
    }
    app.innerHTML = subBar(t('feedbackAll'), '#/settings') + '<main class="screen">' + body + '</main>';
    $$('[data-fb-done]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-fb-done');
        var all = fbAll();
        all.forEach(function (x) { if (x.id === id) x.done = !x.done; });
        fbSave(all);
        renderFeedbackAll();
      });
    });
    $$('[data-fb-del]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-fb-del');
        confirmSheet(t('feedbackDelete') + '?', t('yes'), function () {
          fbSave(fbAll().filter(function (x) { return x.id !== id; }));
          toast(t('feedbackDeleted'));
          renderFeedbackAll();
        });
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
      '</div>' +
      '<div class="help-box" style="text-align:center"><a href="https://usagaminghubcom-oss.github.io/tukaram-gatha/" style="font-weight:700">' + (lang === 'mr' ? 'तुकाराम महाराज गाथा' : 'Tukaram Maharaj Gatha') + '</a></div>' +
      '</main>';
  }

  // ---------------- router ----------------
  function render() {
    var raw = (location.hash || '').replace(/^#/, '');
    var parts = raw.split('/').filter(Boolean);
    var path = parts.length ? '/' + parts[0] : '';
    var param = decodeURIComponent(parts[1] || '');
    stopCamera();
    closeSheet();
    var pub = ['/login', '/signup', '/otp', '/privacy-choice', '/welcome'];
    if (pub.indexOf(path) < 0 && !cu()) { location.hash = '#/login'; return; }
    var map = {
      '/welcome': renderWelcome,
      '/poem': renderPoem,
      '/login': renderLogin,
      '/signup': renderSignup,
      '/otp': renderOtp,
      '/privacy-choice': renderPrivacyChoice,
      '/home': renderHome,
      '/post': function () { renderHome(); openPost(param); },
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
      '/texts': renderTexts,
      '/text': function () { renderTextThread(param); },
      '/activity': renderActivity,
      '/muted-blocked': renderMutedBlocked,
      '/feedback': renderFeedback,
      '/feedback-all': renderFeedbackAll,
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
          if (en.isIntersecting) {
            try { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); } catch (err) {}
            var rid = v.getAttribute('data-reel');
            if (rid) recordView(rid);
          }
          else { try { v.pause(); } catch (err2) {} }
        });
      }, { threshold: 0.6 });
      $$('.reels-wrap video').forEach(function (v) { io.observe(v); });
    }
  }

  document.addEventListener('click', function (e) {
    if (!e.target.closest) return;
    var plusEl = e.target.closest('[data-plus]');
    if (plusEl) { e.preventDefault(); openPlusSheet(); return; }
    var menuEl = e.target.closest('[data-postmenu]');
    if (menuEl) { e.preventDefault(); openPostMenu(menuEl.getAttribute('data-postmenu')); return; }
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
    var tagEl = e.target.closest('[data-hashtag]');
    if (tagEl) {
      e.preventDefault();
      searchQuery = '#' + tagEl.getAttribute('data-hashtag');
      closeSheet();
      go('#/search');
      return;
    }
    var saveEl = e.target.closest('[data-save]');
    if (saveEl) {
      var sid = saveEl.getAttribute('data-save');
      var onSave = toggleSaved(sid);
      toast(onSave ? t('savedPost') : t('unsavedToast'));
      $$('[data-save]').forEach(function (btn) {
        if (btn.getAttribute('data-save') !== sid) return;
        btn.classList.toggle('saved-ac', onSave);
        var lbl = btn.querySelector('.save-lbl');
        if (lbl) lbl.textContent = onSave ? t('savedPost') : t('savePost');
      });
      return;
    }
    var likeEl = e.target.closest('[data-like]');
    if (likeEl) { toggleLike(likeEl.getAttribute('data-like')); return; }
    var cmEl = e.target.closest('[data-comment]');
    if (cmEl) { openComments(cmEl.getAttribute('data-comment')); return; }
    var shEl = e.target.closest('[data-share]');
    if (shEl) {
      var shId = shEl.getAttribute('data-share');
      if (reelById(shId)) shareReel(shId);
      else {
        var shIt = feedItemById(shId);
        if (shIt) shareText((shIt.caption ? The(shIt.caption) + ' · ' : '') + 'Nova @' + (shIt.username || shIt.user));
      }
      return;
    }
    var dlEl = e.target.closest('[data-download]');
    if (dlEl) { downloadReel(dlEl.getAttribute('data-download')); return; }
    var cpEl = e.target.closest('[data-copy]');
    if (cpEl) { copyReelCaption(cpEl.getAttribute('data-copy')); return; }
    var txEl = e.target.closest('[data-text]');
    if (txEl) { closeSheet(); go('#/text/' + encodeURIComponent(txEl.getAttribute('data-text'))); return; }
    var postEl = e.target.closest('[data-post]');
    if (postEl) { openPost(postEl.getAttribute('data-post')); return; }
    var folEl = e.target.closest('[data-follow]');
    if (folEl) {
      var fu = folEl.getAttribute('data-follow');
      toggleFollow(fu);
      var bd = $('#sheet-backdrop');
      var sheetOpen = bd && !bd.classList.contains('hidden');
      if (!sheetOpen && location.hash.indexOf('#/user/') === 0) render();
      return;
    }
    var stEl = e.target.closest('[data-story]');
    if (stEl) { openStory(stEl.getAttribute('data-story')); return; }
  });

  function showNetBanner(msg) {
    var b = $('#net-banner');
    if (!b) {
      b = document.createElement('div');
      b.id = 'net-banner';
      b.className = 'net-banner';
      if (document.body && document.body.appendChild) document.body.appendChild(b);
    }
    b.textContent = msg;
    b.classList.add('show');
    clearTimeout(showNetBanner._t);
    showNetBanner._t = setTimeout(function () { b.classList.remove('show'); }, 2500);
  }
  function boot() {
    migrateData();
    applyTheme();
    document.documentElement.setAttribute('lang', lang);
    var bd = $('#sheet-backdrop');
    if (bd) {
      bd.addEventListener('click', function (e) { if (e.target === bd) closeSheet(); });
    }
    if (!location.hash) location.hash = cu() ? '#/home' : '#/welcome';
    showSplash();
    var started = false;
    function start() {
      if (started) return;
      started = true;
      window.addEventListener('hashchange', render);
      render();
    }
    var sp = $('#splash');
    if (sp && sp.addEventListener) sp.addEventListener('click', start);
    if (window.addEventListener) {
      window.addEventListener('offline', function () { showNetBanner(t('offline')); });
      window.addEventListener('online', function () { showNetBanner(t('backOnline')); });
    }
    if (navigator && navigator.onLine === false) showNetBanner(t('offline'));
    setTimeout(start, 1200);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

