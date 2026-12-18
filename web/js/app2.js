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
      '<button class="btn-outline" id="fb-login" style="margin-top:8px"><span class="g-badge" style="background:#1877f2;background-image:none">f</span>' + esc(t('facebook')) + '</button>' +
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
    $('#fb-login').addEventListener('click', function () {
      var us = users();
      if (!us.rohan) {
        us.rohan = { username: 'rohan', name: lang === 'mr' ? 'रोहन' : 'Rohan', pass: 'facebook', bio: '', 'private': false, followers: 0 };
        saveUsers(us);
      }
      LS.set('session', { username: 'rohan' });
      toast(t('fbDemo'));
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
    if (u === 'nova') { var errb = $('#login-err'); if (errb) errb.textContent = t('usernameTaken'); return; }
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

  var pendingPhoto = '';
  function renderSignup() {
    var app = $('#app');
    pendingPhoto = '';
    app.innerHTML =
      subBar(t('newAccountTitle'), '#/login') +
      '<main class="screen">' +
      '<div style="padding:18px 22px 24px">' +
      '<div class="su-photo-row">' +
      '<span class="avatar" id="su-photo-prev" style="width:64px;height:64px;font-size:24px">+</span>' +
      '<button type="button" class="btn-soft" id="su-photo-btn">' + esc(t('addPhoto')) + '</button>' +
      '<input type="file" id="su-photo" accept="image/*" style="display:none">' +
      '</div>' +
      '<div class="field"><input class="input" id="su-name" placeholder="' + esc(t('name')) + '"></div>' +
      '<div class="field"><input class="input" id="su-user" placeholder="' + esc(t('username')) + '" autocapitalize="none" spellcheck="false"></div>' +
      '<div class="auth-note" id="su-user-hint" style="text-align:left;margin:-8px 2px 10px;min-height:16px"></div>' +
      '<div class="field"><input class="input" id="su-pass" type="password" placeholder="' + esc(t('password')) + '"></div>' +
      '<div class="field-lbl">' + esc(t('dobLabel')) + '</div>' +
      '<div class="field"><input class="input" id="su-dob" type="date"></div>' +
      '<div class="field-lbl">' + esc(t('genderLabel')) + '</div>' +
      '<div class="chips" id="su-gender" style="padding:0 0 10px">' +
      '<button type="button" class="chip" data-gender="male">' + esc(t('genderMale')) + '</button>' +
      '<button type="button" class="chip" data-gender="female">' + esc(t('genderFemale')) + '</button>' +
      '<button type="button" class="chip" data-gender="other">' + esc(t('genderOther')) + '</button>' +
      '</div>' +
      '<div class="field"><input class="input" id="su-phone" type="tel" inputmode="numeric" placeholder="' + esc(t('phone')) + '"></div>' +
      '<div class="auth-note" style="text-align:left;margin:-6px 2px 14px">' + esc(t('phoneHint')) + '</div>' +
      '<div class="err" id="su-err"></div>' +
      '<button class="btn-grad" id="su-btn">' + esc(t('createBtn')) + '</button>' +
      '<div class="auth-foot">' + esc(t('haveAccount')) + ' <a class="link" href="#/login">' + esc(t('loginLink')) + '</a></div>' +
      '</div></main>';

    var gender = '';
    var userInp = $('#su-user');
    var hint = $('#su-user-hint');
    function checkUser() {
      var un = (userInp.value || '').trim().replace(/^@/, '').toLowerCase().replace(/\s+/g, '');
      if (!hint) return;
      if (!un) { hint.textContent = ''; hint.style.color = ''; return; }
      if (un === 'nova' || users()[un]) { hint.textContent = '✕ ' + t('usernameTaken'); hint.style.color = '#e03b5c'; }
      else { hint.textContent = '✓ ' + t('usernameFree'); hint.style.color = '#10b981'; }
    }
    if (userInp) userInp.addEventListener('input', checkUser);
    $$('#su-gender .chip').forEach(function (b) {
      b.addEventListener('click', function () {
        gender = b.getAttribute('data-gender');
        $$('#su-gender .chip').forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active');
      });
    });
    var photoInp = $('#su-photo');
    var photoBtn = $('#su-photo-btn');
    if (photoBtn) photoBtn.addEventListener('click', function () { if (photoInp) photoInp.click(); });
    if (photoInp) photoInp.addEventListener('change', function () {
      var f = photoInp.files && photoInp.files[0];
      if (!f) return;
      if (f.size > 2 * 1024 * 1024) { toast(t('fileTooBig')); return; }
      if (typeof FileReader === 'undefined') return;
      var fr = new FileReader();
      fr.onload = function () {
        pendingPhoto = String(fr.result || '');
        var pv = $('#su-photo-prev');
        if (pv) pv.outerHTML = '<img class="avatar" id="su-photo-prev" style="width:64px;height:64px" src="' + pendingPhoto + '" alt="">';
      };
      fr.readAsDataURL(f);
    });

    $('#su-btn').addEventListener('click', function () {
      var name = ($('#su-name').value || '').trim();
      var un = ($('#su-user').value || '').trim().replace(/^@/, '').toLowerCase().replace(/\s+/g, '');
      var pw = $('#su-pass').value || '';
      var phone = ($('#su-phone').value || '').trim();
      var dobEl = $('#su-dob');
      var dob = dobEl ? (dobEl.value || '') : '';
      if (!name || !un || !pw) { $('#su-err').textContent = t('fillFields'); return; }
      if (un === 'nova' || users()[un]) { $('#su-err').textContent = t('usernameTaken'); return; }
      pendingSignup = { name: name, username: un, pass: pw, phone: phone, dob: dob, gender: gender, img: pendingPhoto };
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
    var rec = { username: s.username, name: s.name, pass: s.pass, bio: '', 'private': !!isPrivate, followers: 0 };
    if (s.dob) rec.dob = s.dob;
    if (s.gender) rec.gender = s.gender;
    if (s.img) rec.img = s.img;
    if (s.phone) rec.phone = s.phone;
    us[s.username] = rec;
    saveUsers(us);
    LS.set('session', { username: s.username });
    pendingSignup = null;
    pendingPhoto = '';
    go('#/profile');
  }

  // ---------------- home ----------------
  var homeShown = 6;
  function renderHome() {
    var me = cu();
    if (!me) { go('#/login'); return; }
    var app = $('#app');
    var feed = allFeed();
    var myStories = userStories(me.username);
    var lastStory = myStories.length ? myStories[myStories.length - 1] : null;

    var stories = '<div class="stories">';
    stories += '<button class="story" ' + (lastStory ? 'data-story="me"' : 'data-nav="#/camera"') + '>' +
      '<span class="story-ring">' +
      (lastStory
        ? (lastStory.kind === 'video'
          ? '<video data-media="' + lastStory.mediaKey + '" muted playsinline></video>'
          : '<img data-media="' + lastStory.mediaKey + '" alt="">')
        : '<span class="avatar" style="width:100%;height:100%;border:2.5px solid var(--bg)">' + initial(me.name) + '</span>') +
      '<span class="story-plus">+</span></span>' +
      '<span class="story-label">' + esc(t('yourStory')) + '</span></button>';
    var seenUsers = {};
    seenUsers[me.username] = true;
    LS.get('stories', []).forEach(function (st) {
      if (seenUsers[st.username] || hiddenForMe(st.username)) return;
      if (!userStories(st.username).length) return;
      seenUsers[st.username] = true;
      var si = personInfo(st.username);
      var lst = userStories(st.username);
      var lstItem = lst[lst.length - 1];
      var seen = lst.every(function (x) { return (x.viewers || []).indexOf(me.username) >= 0; });
      stories += '<button class="story" data-story="' + esc(st.username) + '">' +
        '<span class="story-ring' + (seen ? ' seen' : '') + '">' +
        (lstItem.kind === 'video'
          ? '<video data-media="' + lstItem.mediaKey + '" muted playsinline></video>'
          : '<img data-media="' + lstItem.mediaKey + '" alt="">') +
        '</span><span class="story-label">' + esc(si.name) + '</span></button>';
    });
    stories += '</div>';

    var feedHtml;
    if (feed.length) {
      var shown = feed.slice(0, homeShown);
      feedHtml = '<div class="section-head"><h3>' + esc(t('forYou')) + '</h3><button data-nav="#/reels">' + esc(t('seeAll')) + '</button></div>' +
        '<div class="feed-list">' + shown.map(feedCard).join('') + '</div>' +
        (feed.length > shown.length
          ? '<div style="padding:10px 16px"><button class="btn-outline" id="home-more" style="width:100%">' + esc(t('loadMore')) + '</button></div>'
          : '');
    } else {
      feedHtml = '<div class="empty">' +
        '<div class="empty-icon">' + I.image + '</div>' +
        '<h4>' + esc(t('feedEmpty')) + '</h4>' +
        '<p>' + esc(t('feedEmptySub')) + '</p>' +
        '<button class="btn-grad" id="home-empty-upload">' + I.upload + ' ' + esc(t('uploadBtn')) + '</button>' +
        '</div>';
    }

    var texts = allTexts().slice(0, 2);
    var textsHtml = '<div class="section-head"><h3>' + esc(t('textsTitle')) + '</h3><button data-nav="#/texts">' + esc(t('seeAll')) + '</button></div>' +
      (texts.length ? texts.map(textCard).join('') : '');

    var un = unreadNotifs();
    var chatUn = unreadTotal(me.username);
    app.innerHTML =
      '<header class="topbar">' +
      '<img class="topbar-logo" src="img/logo.svg" alt="Nova">' +
      '<div class="topbar-actions">' +
      '<button class="icon-btn live-btn" data-nav="#/live" title="' + esc(t('liveTitle')) + '"><span class="live-pill">● ' + esc(t('live')) + '</span></button>' +
      '<button class="icon-btn" data-nav="#/chat" title="' + esc(t('messagesTitle')) + '">' + I.chat + (chatUn ? '<span class="icon-badge">' + (chatUn > 9 ? '9+' : chatUn) + '</span>' : '') + '</button>' +
      '<button class="icon-btn" data-nav="#/activity" title="' + esc(t('notifications')) + '">' + I.bell + (un ? '<span class="icon-badge">' + (un > 9 ? '9+' : un) + '</span>' : '') + '</button>' +
      '<button class="icon-btn" data-nav="#/settings" title="' + esc(t('settings')) + '">' + I.menu + '</button>' +
      '</div></header>' +
      '<main class="screen" id="home-screen">' +
      '<div class="ptr" id="ptr">' + esc(t('pullToRefresh')) + '</div>' +
      stories +
      '<button class="home-text-entry" data-nav="#/texts">' + avatarHtml({ name: me.name || me.username, img: me.img || null }, 'sm') + '<span>' + esc(t('writeText')) + '</span></button>' +
      '<section class="hero-card">' +
      '<div class="hero-greet">' + esc(greeting()) + ', ' + esc(me.name || me.username) + '</div>' +
      '<div class="hero-sub">' + esc(t('heroSub')) + '</div>' +
      '<button class="hero-btn" data-nav="#/search">' + esc(t('explore')) + '</button>' +
      '</section>' +
      textsHtml +
      feedHtml +
      '</main>' +
      bottomNav('home');

    var emptyBtn = $('#home-empty-upload');
    if (emptyBtn) emptyBtn.addEventListener('click', function () { openPlusSheet(); });
    var moreBtn = $('#home-more');
    if (moreBtn) moreBtn.addEventListener('click', function () { homeShown += 6; renderHome(); });

    // pull to refresh
    var scr = $('#home-screen');
    if (scr && scr.addEventListener) {
      var startY = 0, pulling = false, dist = 0;
      scr.addEventListener('touchstart', function (e) {
        if (scr.scrollTop > 0 || !e.touches || !e.touches[0]) return;
        startY = e.touches[0].clientY; pulling = true; dist = 0;
      });
      scr.addEventListener('touchmove', function (e) {
        if (!pulling || !e.touches || !e.touches[0]) return;
        dist = e.touches[0].clientY - startY;
        var ptr = $('#ptr');
        if (ptr && dist > 0 && dist < 110) ptr.style.height = Math.min(dist, 60) + 'px';
      });
      scr.addEventListener('touchend', function () {
        if (!pulling) return;
        pulling = false;
        var ptr = $('#ptr');
        if (ptr) ptr.style.height = '0px';
        if (dist > 70) { toast(t('refreshed')); homeShown = 6; render(); }
      });
    }
    // double-tap to like
    if (app && app.addEventListener && !app.__novaDbl) {
      app.__novaDbl = true;
      var lastTap = 0, lastId = '';
      app.addEventListener('click', function (e) {
        var mediaEl = e.target && e.target.closest ? e.target.closest('[data-dbl]') : null;
        if (!mediaEl) return;
        var id = mediaEl.getAttribute('data-dbl');
        var now = Date.now();
        if (lastId === id && now - lastTap < 320) {
          lastTap = 0; lastId = '';
          if (!likedByMe(id)) toggleLike(id);
          mediaEl.classList.add('heart-pop');
          setTimeout(function () { mediaEl.classList.remove('heart-pop'); }, 700);
        } else {
          lastTap = now; lastId = id;
        }
      });
    }
  }

  // ---------------- search ----------------
  function renderSearch() {
    var me = cu();
    if (!me) { go('#/login'); return; }
    var app = $('#app');
    var startQ = searchQuery || '';
    searchQuery = '';
    app.innerHTML =
      '<header class="topbar">' +
      '<h2 class="topbar-title">' + esc(t('search')) + '</h2>' +
      '<div class="topbar-actions"><button class="icon-btn" data-nav="#/settings">' + I.menu + '</button></div>' +
      '</header>' +
      '<main class="screen">' +
      '<div class="search-bar">' + I.search + '<input id="search-input" value="' + esc(startQ) + '" placeholder="' + esc(t('searchPlaceholder')) + '" autocomplete="off" autocapitalize="none"></div>' +
      '<div class="chips" id="search-chips">' +
      '<button class="chip active" data-chip="all">' + esc(t('chipAll')) + '</button>' +
      '<button class="chip" data-chip="posts">' + esc(t('chipPosts')) + '</button>' +
      '<button class="chip" data-chip="reels">' + esc(t('chipReels')) + '</button>' +
      '<button class="chip" data-chip="texts">' + esc(t('textsTitle')) + '</button>' +
      '<button class="chip" data-chip="tags">' + esc(t('chipTags')) + '</button>' +
      '</div>' +
      '<div id="search-body"></div>' +
      '</main>' +
      bottomNav('search');

    var state = { chip: 'all', q: startQ };

    function allTags() {
      var map = {};
      function addText(s) {
        hashtagsOf(s).forEach(function (tag) { map[tag] = (map[tag] || 0) + 1; });
      }
      rawFeedItems().forEach(function (it) { if (!hiddenForMe(it.username)) addText(it.caption); });
      userTexts().forEach(function (x) { if (!hiddenForMe(x.username)) addText(x.text); });
      return Object.keys(map).sort(function (a, b) { return map[b] - map[a]; }).map(function (tag) { return { tag: tag, count: map[tag] }; });
    }

    function userRows(list) {
      if (!list.length) return '';
      return '<div class="group-title">' + esc(t('peopleTitle')) + '</div>' + list.map(function (u) {
        var info = personInfo(u);
        return '<button class="chat-row" data-user="' + esc(u) + '">' +
          '<span class="chat-avatar-wrap">' + avatarHtml(info, '') + '</span>' +
          '<span class="chat-main"><span class="chat-name">' + esc(info.name) + '</span>' +
          '<span class="chat-last">@' + esc(u) + ' · ' + esc(t('peopleRowSub')) + '</span></span></button>';
      }).join('');
    }

    function draw() {
      var body = $('#search-body');
      if (!body) return;
      var q = String(state.q || '').trim().toLowerCase().replace(/^#/, '');
      var tags = allTags();

      if (state.chip === 'tags') {
        if (!tags.length) {
          body.innerHTML = '<div class="empty"><div class="empty-icon">' + I.search + '</div>' +
            '<h4>' + esc(t('noHashtags')) + '</h4><p>' + esc(t('noHashtagsSub')) + '</p></div>';
          return;
        }
        var shownTags = q ? tags.filter(function (x) { return x.tag.indexOf(q) >= 0; }) : tags;
        if (!shownTags.length) {
          body.innerHTML = '<div class="empty"><h4>' + esc(t('noResults')) + '</h4><p>' + esc(t('noResultsSub')) + '</p></div>';
          return;
        }
        body.innerHTML = shownTags.map(function (x) {
          return '<button class="chat-row" data-hashtag="' + esc(x.tag) + '">' +
            '<span class="set-ico" style="background:var(--accent2)">#</span>' +
            '<span class="chat-main"><span class="chat-name">#' + esc(x.tag) + '</span>' +
            '<span class="chat-last">' + x.count + ' ' + esc(t('posts')) + '</span></span>' +
            '<span class="set-right">' + I.chevron + '</span></button>';
        }).join('');
        return;
      }

      var feed = allFeed();
      var texts = allTexts();
      if (!feed.length && !texts.length) {
        body.innerHTML = '<div class="empty">' +
          '<div class="empty-icon">' + I.search + '</div>' +
          '<h4>' + esc(t('searchEmpty')) + '</h4>' +
          '<p>' + esc(t('searchEmptySub')) + '</p>' +
          '<button class="btn-grad" data-nav="#/home">' + esc(t('goHome')) + '</button>' +
          '</div>';
        return;
      }

      var media = feed.filter(function (it) {
        if (state.chip === 'posts' && it.kind !== 'image') return false;
        if (state.chip === 'reels' && it.kind !== 'video') return false;
        if (state.chip === 'texts') return false;
        if (q) {
          var cap = String(it.caption || '').toLowerCase();
          var un = String(it.username || '').toLowerCase();
          var tagHit = hashtagsOf(it.caption).some(function (tg) { return tg.indexOf(q) >= 0; });
          if (cap.indexOf(q) < 0 && un.indexOf(q) < 0 && !tagHit) return false;
        }
        return true;
      });
      var textList = (state.chip === 'posts' || state.chip === 'reels') ? [] : texts.filter(function (x) {
        if (!q) return true;
        var s = String(x.text || '').toLowerCase();
        var un = String(x.username || '').toLowerCase();
        var tagHit = hashtagsOf(x.text).some(function (tg) { return tg.indexOf(q) >= 0; });
        return s.indexOf(q) >= 0 || un.indexOf(q) >= 0 || tagHit;
      });
      var us = users();
      var people = q ? Object.keys(us).filter(function (u) {
        if (hiddenForMe(u)) return false;
        var nm = String(us[u].name || '').toLowerCase();
        return u.toLowerCase().indexOf(q) >= 0 || nm.indexOf(q) >= 0;
      }).slice(0, 5) : [];

      var html = userRows(people);
      if (textList.length) {
        html += '<div class="section-head"><h3>' + esc(t('textsTitle')) + '</h3></div>' + textList.map(textCard).join('');
      }
      if (media.length) {
        html += '<div class="post-grid" style="padding-top:6px">' + media.map(postCard).join('') + '</div>';
      }
      if (!html) {
        html = '<div class="empty">' +
          '<div class="empty-icon">' + I.search + '</div>' +
          '<h4>' + esc(t('noResults')) + '</h4>' +
          '<p>' + esc(t('noResultsSub')) + '</p>' +
          '</div>';
      }
      body.innerHTML = html;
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
  var BOT = 'nova';

  function botT(key, ml) {
    var row = TR[key];
    if (!row) return key;
    return row[ml === 'mr' ? 0 : 1];
  }
  function botLangOf(text) {
    return /[\u0900-\u097F]/.test(String(text || '')) ? 'mr' : 'en';
  }
  function botReply(text) {
    var s = String(text || '').toLowerCase();
    var ml = botLangOf(text);
    function has() {
      for (var i = 0; i < arguments.length; i++) if (s.indexOf(arguments[i]) >= 0) return true;
      return false;
    }
    if (has('धन्यवाद', 'thanks', 'thank')) return botT('botThanks', ml);
    if (has('रील', 'reel')) return botT('botReel', ml);
    if (has('स्टोरी', 'story')) return botT('botStory', ml);
    if (has('टेक्स्ट', 'text', 'thread')) return botT('botText', ml);
    if (has('चॅट', 'chat', 'मेसेज', 'message')) return botT('botChat', ml);
    if (has('सेव्ह', 'save', 'bookmark')) return botT('botSave', ml);
    if (has('फॉलो', 'follow')) return botT('botFollow', ml);
    if (has('ब्लॉक', 'block', 'म्यूट', 'mute')) return botT('botMuteBlock', ml);
    if (has('हॅशटॅग', 'hashtag', 'शोध', 'search')) return botT('botHashtag', ml);
    if (has('लाइव्ह', 'live', 'viewer', 'पाहत')) return botT('botLive', ml);
    if (has('सेटिंग', 'setting', 'भाषा', 'language', 'थीम', 'theme', 'डार्क', 'dark', 'फॉन्ट', 'font', 'रंग', 'colour', 'color')) return botT('botSettings', ml);
    if (has('पोस्ट', 'post', 'अपलोड', 'upload')) return botT('botPost', ml);
    if (has('hi', 'hello', 'hey', 'नमस्कार', 'हाय', 'हॅलो', 'namaskar')) return botT('botWelcome', ml);
    if (has('अभिप्राय', 'feedback', 'सूचना', 'सुचना', 'suggestion', 'अडचण', 'problem', 'bug', 'समस्या') ||
        (has('बदल') && has('हव')) || (has('change') && has('want'))) return botT('botFeedback', ml);
    return botT('botWhat', ml);
  }

  function ensureBotGreeting() {
    var me = cu();
    if (!me) return;
    var msgs = chatMsgs(me.username, BOT);
    if (!msgs.length) {
      pushMsg(BOT, me.username, t('botWelcome') + ' ' + t('botWhat'));
      markRead(me.username, BOT);
    }
  }

  function openNewChatSheet() {
    var me = cu();
    if (!me) return;
    var us = users();
    var list = Object.keys(us).filter(function (u) { return u !== me.username && u !== BOT && !isBlockedByMe(u); });
    var body = '';
    if (list.length) {
      body += list.map(function (u) {
        var info = personInfo(u);
        return '<button class="chat-row" data-nav="#/thread/' + encodeURIComponent(u) + '">' +
          '<span class="chat-avatar-wrap">' + avatarHtml(info, '') + '</span>' +
          '<span class="chat-main"><span class="chat-name">' + esc(info.name) + '</span>' +
          '<span class="chat-last">@' + esc(u) + '</span></span></button>';
      }).join('');
    }
    body += '<div class="group-title">' + esc(t('peopleTitle')) + '</div>' +
      '<button class="chat-row" data-nav="#/signup">' +
      '<span class="set-ico" style="background:var(--accent2)">' + I.plus + '</span>' +
      '<span class="chat-main"><span class="chat-name">' + esc(t('newAccount')) + '</span></span>' +
      '<span class="set-right">' + I.chevron + '</span></button>' +
      '<button class="chat-row" data-nav="#/login">' +
      '<span class="set-ico" style="background:#3b82f6">' + I.user + '</span>' +
      '<span class="chat-main"><span class="chat-name">' + esc(t('switchAccount')) + '</span></span>' +
      '<span class="set-right">' + I.chevron + '</span></button>';
    openSheet('<div class="sheet-handle"></div><h3>' + esc(t('newChatPick')) + '</h3>' + body);
  }

  function renderChat() {
    var me = cu();
    if (!me) { go('#/login'); return; }
    var app = $('#app');
    ensureBotGreeting();
    var partners = chatPartners(me.username).filter(function (u) { return u !== BOT && !isBlockedByMe(u); });
    partners.sort(function (a, b) {
      var ma = chatMsgs(me.username, a), mb = chatMsgs(me.username, b);
      return ((mb.length ? mb[mb.length - 1].ts : 0) - (ma.length ? ma[ma.length - 1].ts : 0));
    });

    var botMsgs = chatMsgs(me.username, BOT);
    var botLast = botMsgs.length ? botMsgs[botMsgs.length - 1] : null;
    var botUn = unreadFrom(me.username, BOT);
    var botRow = '<button class="chat-row" data-nav="#/thread/' + BOT + '">' +
      '<span class="chat-avatar-wrap"><span class="avatar">N</span></span>' +
      '<span class="chat-main"><span class="chat-name">Nova <span class="badge">✓</span></span>' +
      '<span class="chat-last">' + esc(botLast ? L(botLast.text) : t('botSub')) + '</span></span>' +
      '<span class="chat-side">' + (botLast ? '<span class="chat-time">' + fmtShortTime(botLast.ts) + '</span>' : '') +
      (botUn > 0 ? '<span class="chat-unread">' + botUn + '</span>' : '') + '</span>' +
      '</button>';

    var rows = partners.map(function (u) {
      var msgs = chatMsgs(me.username, u);
      var last = msgs.length ? msgs[msgs.length - 1] : null;
      var lastTxt = last ? (last.from === me.username ? t('youPrefix') : '') + L(last.text) : '';
      var info = personInfo(u);
      var un = unreadFrom(me.username, u);
      return '<button class="chat-row" data-nav="#/thread/' + encodeURIComponent(u) + '">' +
        '<span class="chat-avatar-wrap">' + avatarHtml(info, '') + '</span>' +
        '<span class="chat-main"><span class="chat-name">' + esc(info.name) + '</span>' +
        '<span class="chat-last">' + esc(lastTxt) + '</span></span>' +
        '<span class="chat-side">' + (last ? '<span class="chat-time">' + fmtShortTime(last.ts) + '</span>' : '') +
        (un > 0 ? '<span class="chat-unread">' + un + '</span>' : '') + '</span>' +
        '</button>';
    }).join('');

    var body;
    if (!partners.length) {
      body = botRow +
        '<div class="empty" style="padding-top:22px">' +
        '<div class="empty-icon">' + I.chat + '</div>' +
        '<h4>' + esc(t('noChats')) + '</h4>' +
        '<p>' + esc(t('chatEmptySub')) + '</p>' +
        '<button class="btn-grad" id="new-chat-empty">' + I.plus + ' ' + esc(t('newChat')) + '</button>' +
        '</div>';
    } else {
      body = botRow + rows;
    }

    app.innerHTML =
      '<header class="topbar">' +
      '<h2 class="topbar-title">' + esc(t('messagesTitle')) + '</h2>' +
      '<div class="topbar-actions"><button class="icon-btn" id="new-chat" title="' + esc(t('newChat')) + '">' + I.plus + '</button></div>' +
      '</header>' +
      '<main class="screen">' + body + '</main>' +
      bottomNav('chat');
    var nb = $('#new-chat');
    if (nb) nb.addEventListener('click', openNewChatSheet);
    var ne = $('#new-chat-empty');
    if (ne) ne.addEventListener('click', openNewChatSheet);
  }

  function renderThread(username) {
    var me = cu();
    if (!me) { go('#/login'); return; }
    var app = $('#app');
    username = String(username || '').replace(/^@/, '');
    var isBot = username === BOT;
    if (isBot) ensureBotGreeting();
    var info = isBot ? { username: BOT, name: 'Nova', img: null } : personInfo(username);
    if (!isBot && isBlockedByMe(username)) {
      app.innerHTML = subBar('@' + username, '#/chat') +
        '<main class="screen"><div class="empty"><div class="empty-icon">' + I.lock + '</div>' +
        '<h4>' + esc(t('chatBlocked')) + '</h4></div></main>' + bottomNav('chat');
      return;
    }
    markRead(me.username, username);
    var msgs = chatMsgs(me.username, username);
    app.innerHTML =
      '<header class="subbar">' +
      '<button class="icon-btn" data-nav="#/chat">' + I.back + '</button>' +
      '<button class="subbar-user" ' + (isBot ? '' : 'data-user="' + esc(username) + '"') + '>' + avatarHtml(info, 'sm') +
      '<span><span class="person-name" style="display:block">' + esc(info.name) + (isBot ? ' <span class="badge">✓</span>' : '') + '</span>' +
      '<span class="person-sub" style="display:block">' + (isBot ? esc(t('botSub')) : '@' + esc(username)) + '</span></span></button>' +
      '</header>' +
      '<main class="screen" id="th-screen"><div class="thread" id="th-list">' +
      msgs.map(function (m, i) { return bubbleHtml(m, me.username, i); }).join('') +
      '</div></main>' +
      '<div class="thread-input">' +
      '<input id="th-input" placeholder="' + esc(t('messagePlaceholder')) + '" autocomplete="off">' +
      '<button id="th-send">' + I.send + '</button>' +
      '</div>';
    hydrateMedia();
    var listEl = $('#th-list');
    if (listEl && listEl.addEventListener) {
      listEl.addEventListener('click', function (e) {
        var del = e.target && e.target.closest ? e.target.closest('[data-delmsg]') : null;
        if (!del) return;
        var idx = parseInt(del.getAttribute('data-delmsg'), 10);
        if (isNaN(idx)) return;
        var all = LS.get('msgs', {}); var k = chatKey(me.username, username);
        if (all[k] && all[k][idx] && all[k][idx].from === me.username) {
          all[k].splice(idx, 1); LS.set('msgs', all);
          toast(t('msgDeleted'));
          renderThread(username);
        }
      });
    }

    var appendBot = function (text) {
      pushMsg(BOT, me.username, text);
      if (location.hash !== '#/thread/' + BOT) return;
      var l2 = $('#th-list');
      if (l2) l2.insertAdjacentHTML('beforeend', bubbleHtml({ from: BOT, text: text }, me.username));
      var s2 = $('#th-screen');
      if (s2) s2.scrollTop = s2.scrollHeight;
    };

    var send = function () {
      var inp = $('#th-input');
      var v = inp.value.trim();
      if (!v) return;
      pushMsg(me.username, username, v);
      inp.value = '';
      var list = $('#th-list');
      if (list) list.insertAdjacentHTML('beforeend', bubbleHtml({ from: me.username, text: v }, me.username));
      var scr = $('#th-screen');
      if (scr) scr.scrollTop = scr.scrollHeight;
      if (isBot) {
        setTimeout(function () { appendBot(botReply(v)); }, 500);
      }
    };
    $('#th-send').addEventListener('click', send);
    $('#th-input').addEventListener('keydown', function (e) { if (e.key === 'Enter') send(); });
  }
  function bubbleHtml(m, meUser, idx) {
    var mine = meUser ? (m.from === meUser) : !!m.me;
    var tick = mine ? '<span class="bubble-tick' + (m.read ? ' read' : '') + '">' + (m.read ? '✓✓' : '✓') + '</span>' : '';
    var del = (mine && idx != null) ? '<button class="bubble-del" data-delmsg="' + idx + '" title="' + esc(t('deleteMsg')) + '">' + I.trash + '</button>' : '';
    return '<div class="bubble ' + (mine ? 'me' : 'them') + '">' + esc(L(m.text)) + tick + del + '</div>';
  }

