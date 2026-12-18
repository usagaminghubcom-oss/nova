/* Nova views: reels, camera, create post */
'use strict';

// ---------------- reels ----------------
  function renderReels() {
    var app = $('#app');
    var reels = allReels();
    var likes = LS.get('likes', {});
    var comments = LS.get('comments', {});
    var follow = followingSet();
    app.innerHTML =
      '<div class="reels-wrap" id="reels-wrap">' +
      reels.map(function (r) {
        var liked = !!likes[r.id];
        var likeCount = (r.likes || 0) + (liked ? 1 : 0);
        var commentCount = (r.comments || 0) + ((comments[r.id] || []).length);
        var media;
        if (r.mediaKey) media = '<video data-media="' + r.mediaKey + '" data-autoplay muted loop playsinline></video>';
        else media = '<video src="' + r.video + '" poster="' + (r.poster || '') + '" autoplay muted loop playsinline></video>';
        var dname = r.displayName || r.username;
        var name = typeof dname === 'string' ? dname : L(dname);
        var on = follow.indexOf(r.user) >= 0;
        return '<div class="reel">' + media +
          '<div class="reel-top"><img src="img/logo.svg" alt="" style="border-radius:6px">' + esc(t('reels')) + '</div>' +
          '<div class="reel-side">' +
          '<button class="reel-act ' + (liked ? 'liked' : '') + '" data-like="' + r.id + '" data-base="' + (r.likes || 0) + '">' + I.heart + '<span class="like-count">' + fmt(likeCount) + '</span></button>' +
          '<button class="reel-act" data-comment="' + r.id + '">' + I.chat + '<span>' + fmt(commentCount) + '</span></button>' +
          '<button class="reel-act" data-share="' + r.id + '">' + I.share + '<span>' + esc(t('share')) + '</span></button>' +
          '<button class="reel-act" data-download="' + r.id + '">' + I.download + '<span>' + esc(t('download')) + '</span></button>' +
          '<button class="reel-act" data-copy="' + r.id + '">' + I.copy + '<span>' + esc(t('copyCaption')) + '</span></button>' +
          '</div>' +
          '<div class="reel-info">' +
          '<div class="reel-user">' + avatarHtml({ name: name, img: null }, 'sm') + '<span>' + esc(name) + '</span>' +
          '<button class="follow-btn ' + (on ? 'following' : '') + '" data-follow="' + r.user + '">' + esc(on ? t('following') : t('follow')) + '</button></div>' +
          '<div class="reel-cap">' + esc(L(r.caption)) + '</div>' +
          '<div class="reel-audio">' + esc(L(r.audio || '')) + '</div>' +
          '</div>' +
          '</div>';
      }).join('') +
      '</div>' +
      bottomNav('reels');
  }

  function toggleLike(id) {
    var likes = LS.get('likes', {});
    likes[id] = !likes[id];
    LS.set('likes', likes);
    $$('[data-like="' + id + '"]').forEach(function (btn) {
      btn.classList.toggle('liked', !!likes[id]);
      var base = parseInt(btn.getAttribute('data-base') || '0', 10);
      var span = btn.querySelector('.like-count');
      if (span) span.textContent = fmt(base + (likes[id] ? 1 : 0));
    });
  }
  function toggleFollow(username) {
    var f = followingSet();
    var i = f.indexOf(username);
    if (i >= 0) f.splice(i, 1); else f.push(username);
    LS.set('following', f);
    $$('[data-follow="' + username + '"]').forEach(function (btn) {
      var on = f.indexOf(username) >= 0;
      btn.classList.toggle('following', on);
      btn.textContent = on ? t('following') : t('follow');
    });
  }
  function openComments(id) {
    var all = LS.get('comments', {});
    var list = all[id] || [];
    var me = cu();
    var uname = me ? me.username : 'me';
    openSheet(
      '<div class="sheet-handle"></div><h3>' + esc(t('comments')) + '</h3>' +
      '<div id="c-list">' + (list.length
        ? list.map(function (c) { return '<div class="comment-item"><b>' + esc(c.user) + '</b>' + esc(c.text) + '</div>'; }).join('')
        : '<div class="person-sub">' + esc(t('noComments')) + '</div>') + '</div>' +
      '<div class="comment-box"><input id="c-input" placeholder="' + esc(t('commentPlaceholder')) + '"><button id="c-send">' + esc(t('send')) + '</button></div>'
    );
    var send = function () {
      var inp = $('#c-input');
      var v = inp.value.trim();
      if (!v) return;
      var a2 = LS.get('comments', {});
      a2[id] = a2[id] || [];
      a2[id].push({ user: uname, text: v });
      LS.set('comments', a2);
      openComments(id);
    };
    $('#c-send').addEventListener('click', send);
    $('#c-input').addEventListener('keydown', function (e) { if (e.key === 'Enter') send(); });
  }
  function openPost(id) {
    var posts = allPosts();
    var p = null;
    for (var i = 0; i < posts.length; i++) if (posts[i].id === id) { p = posts[i]; break; }
    if (!p) return;
    var me = cu();
    var liked = !!LS.get('likes', {})[id];
    var likes = (p.likes || 0) + (liked ? 1 : 0);
    var clist = LS.get('comments', {})[id] || [];
    var uname = p.username || p.user;
    var info = personInfo(uname);
    var media;
    if (p.mediaKey) {
      media = p.kind === 'video'
        ? '<video class="post-view-img" data-media="' + p.mediaKey + '" data-autoplay controls muted loop playsinline></video>'
        : '<img class="post-view-img" data-media="' + p.mediaKey + '" alt="">';
    } else {
      media = '<img class="post-view-img" src="' + p.img + '" alt="">';
    }
    openSheet(
      '<div class="sheet-handle"></div>' +
      '<div class="post-view-head">' + avatarHtml(info, 'sm') +
      '<div><div class="person-name">' + esc(info.name) + '</div><div class="person-sub">@' + esc(uname) + '</div></div></div>' +
      media +
      '<div class="post-view-actions">' +
      '<button class="btn-soft" id="pv-like" style="color:' + (liked ? '#ff3b6b' : 'inherit') + '">' + I.heart + ' ' + esc(liked ? t('liked') : t('like')) + ' · ' + fmt(likes) + '</button>' +
      '<button class="btn-soft" id="pv-comment">' + I.chat + ' ' + fmt((p.comments || 0) + clist.length) + '</button>' +
      '</div>' +
      '<div style="margin-top:10px;font-size:14px"><b>' + esc(info.name) + '</b> ' + esc(L(p.caption)) + '</div>' +
      '<div class="comment-list">' + clist.map(function (c) { return '<div class="comment-item"><b>' + esc(c.user) + '</b>' + esc(c.text) + '</div>'; }).join('') + '</div>' +
      '<div class="comment-box"><input id="pv-input" placeholder="' + esc(t('commentPlaceholder')) + '"><button id="pv-send">' + esc(t('send')) + '</button></div>'
    );
    hydrateMedia();
    $('#pv-like').addEventListener('click', function () {
      var lk = LS.get('likes', {});
      lk[id] = !lk[id];
      LS.set('likes', lk);
      openPost(id);
    });
    var pvSend = function () {
      var inp = $('#pv-input');
      var v = inp.value.trim();
      if (!v) return;
      var a2 = LS.get('comments', {});
      a2[id] = a2[id] || [];
      a2[id].push({ user: me ? me.username : 'me', text: v });
      LS.set('comments', a2);
      openPost(id);
    };
    $('#pv-send').addEventListener('click', pvSend);
    $('#pv-input').addEventListener('keydown', function (e) { if (e.key === 'Enter') pvSend(); });
  }
  function openStory(username) {
    var u = null;
    for (var i = 0; i < SEED_USERS.length; i++) if (SEED_USERS[i].username === username) u = SEED_USERS[i];
    if (!u) return;
    var idx = SEED_USERS.indexOf(u);
    var img = 'img/p' + ((idx % 6) + 1) + '.svg';
    openSheet(
      '<div class="sheet-handle"></div>' +
      '<div class="post-view-head">' + avatarHtml({ name: L(u.name), img: u.img }, 'sm') +
      '<div><div class="person-name">' + esc(L(u.name)) + '</div><div class="person-sub">' + (lang === 'mr' ? 'स्टोरी' : 'Story') + '</div></div>' +
      '<button class="sheet-close" id="st-close">' + I.close + '</button></div>' +
      '<img class="post-view-img" src="' + img + '" alt="">'
    );
    $('#st-close').addEventListener('click', closeSheet);
  }
  function reelById(id) {
    var rs = allReels();
    for (var i = 0; i < rs.length; i++) if (rs[i].id === id) return rs[i];
    return null;
  }
  function shareReel(id) {
    var r = reelById(id);
    if (!r) return;
    shareText(L(r.caption) + ' — Nova');
  }
  function copyReelCaption(id) {
    var r = reelById(id);
    if (!r) return;
    copyText(L(r.caption));
    toast(t('copied'));
  }
  function downloadReel(id) {
    var r = reelById(id);
    if (!r) return;
    if (r.video) {
      if (window.Nova && window.Nova.downloadAsset) { window.Nova.downloadAsset(r.video); return; }
      var a = document.createElement('a');
      a.href = r.video;
      a.download = r.video.split('/').pop();
      document.body.appendChild(a); a.click(); a.remove();
      return;
    }
    if (r.mediaKey) {
      IDB.get(r.mediaKey).then(function (blob) {
        if (!blob) return;
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = 'nova-reel-' + id + '.webm';
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      }).catch(function () { toast(t('downloadFail')); });
    }
  }

  // ---------------- camera ----------------
  var camState = { type: 'photo', mode: 'post', facing: 'environment' };
  var camStream = null;
  var mediaRecorder = null;
  var recChunks = [];
  var recBytes = 0;
  var recTooBig = false;
  var recTimer = null;
  var recStart = 0;
  var pendingCapture = null;

  function stopCamera() {
    if (recTimer) { clearInterval(recTimer); recTimer = null; }
    if (mediaRecorder) {
      try {
        mediaRecorder.onstop = null;
        if (mediaRecorder.state !== 'inactive') mediaRecorder.stop();
      } catch (e) {}
      mediaRecorder = null;
    }
    if (camStream) {
      try { camStream.getTracks().forEach(function (tr) { tr.stop(); }); } catch (e) {}
      camStream = null;
    }
  }

  function renderCamera() {
    var app = $('#app');
    app.innerHTML =
      '<div class="cam-screen">' +
      '<video class="cam-video" id="cam-video" autoplay playsinline muted></video>' +
      '<div class="cam-flash" id="cam-flash"></div>' +
      '<div class="cam-top">' +
      '<button id="cam-close">' + I.close + '</button>' +
      '<button id="cam-flip">' + I.flip + '</button>' +
      '</div>' +
      '<div class="cam-rec-time" id="cam-time"></div>' +
      '<div class="cam-fallback hidden" id="cam-fallback">' +
      '<div>' + esc(t('camDenied')) + '</div>' +
      '<label>' + esc(t('pickFile')) + '<input type="file" id="cam-file" accept="image/*,video/*"></label>' +
      '</div>' +
      '<div class="cam-modes">' +
      ['live', 'post', 'story', 'reel'].map(function (m) {
        return '<button class="cam-mode-btn ' + (camState.mode === m ? 'active' : '') + '" data-cmode="' + m + '">' + esc(t(m)) + '</button>';
      }).join('') +
      '</div>' +
      '<div class="cam-hint">' + esc(t('videoLimit')) + '</div>' +
      '<div class="cam-bottom">' +
      '<button class="cam-type" id="cam-type">' + esc(t(camState.type)) + '</button>' +
      '<button class="shutter" id="shutter"><span></span></button>' +
      '<label class="cam-gallery">' + I.image + '<input type="file" id="cam-pick" accept="image/*,video/*" style="display:none"></label>' +
      '</div>' +
      '</div>';

    $('#cam-close').addEventListener('click', function () { stopCamera(); go('#/home'); });
    $('#cam-flip').addEventListener('click', function () {
      if (mediaRecorder && mediaRecorder.state !== 'inactive') return;
      camState.facing = camState.facing === 'environment' ? 'user' : 'environment';
      stopTracksOnly();
      startCamera();
    });
    $('#cam-type').addEventListener('click', function () {
      if (mediaRecorder && mediaRecorder.state !== 'inactive') return;
      camState.type = camState.type === 'photo' ? 'video' : 'photo';
      $('#cam-type').textContent = t(camState.type);
    });
    $$('.cam-mode-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        if (mediaRecorder && mediaRecorder.state !== 'inactive') return;
        var m = b.getAttribute('data-cmode');
        if (m === 'live') { toast(t('liveSoon')); return; }
        camState.mode = m;
        $$('.cam-mode-btn').forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active');
      });
    });
    $('#shutter').addEventListener('click', function () {
      if (camState.type === 'photo') capturePhoto();
      else toggleRecording();
    });
    function onPick(e) {
      var f = e.target.files && e.target.files[0];
      if (!f) return;
      var isVideo = f.type.indexOf('video') === 0;
      if (isVideo && f.size > 100 * 1024 * 1024) { toast(t('videoTooBig')); e.target.value = ''; return; }
      pendingCapture = { blob: f, kind: isVideo ? 'video' : 'image', mode: camState.mode, url: URL.createObjectURL(f) };
      stopCamera();
      go('#/create');
    }
    $('#cam-pick').addEventListener('change', onPick);
    $('#cam-file').addEventListener('change', onPick);
    startCamera();
  }
  function stopTracksOnly() {
    if (camStream) {
      try { camStream.getTracks().forEach(function (tr) { tr.stop(); }); } catch (e) {}
      camStream = null;
    }
  }
  function showCamFallback() {
    var fb = $('#cam-fallback');
    if (fb) fb.classList.remove('hidden');
    var v = $('#cam-video');
    if (v) v.classList.add('hidden');
    var sb = $('#shutter');
    if (sb) sb.style.opacity = '.4';
  }
  function startCamera() {
    var video = $('#cam-video');
    if (!video) return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { showCamFallback(); return; }
    var wantVideo = camState.type === 'video';
    function ok(stream) {
      if (!document.body.contains(video)) { stream.getTracks().forEach(function (t) { t.stop(); }); return; }
      camStream = stream;
      video.srcObject = stream;
      try { video.play().catch(function () {}); } catch (e) {}
    }
    function fail() {
      if (wantVideo) {
        navigator.mediaDevices.getUserMedia({ video: { facingMode: camState.facing }, audio: false }).then(ok, showCamFallback);
      } else showCamFallback();
    }
    navigator.mediaDevices.getUserMedia({ video: { facingMode: camState.facing }, audio: wantVideo })
      .then(ok, function () {
        navigator.mediaDevices.getUserMedia({ video: true, audio: false }).then(ok, fail);
      });
  }
  function capturePhoto() {
    var video = $('#cam-video');
    if (!video || !video.videoWidth) { toast(t('camDenied')); return; }
    var vw = video.videoWidth, vh = video.videoHeight;
    var scale = Math.min(1, 1080 / Math.max(vw, vh));
    var c = document.createElement('canvas');
    c.width = Math.round(vw * scale);
    c.height = Math.round(vh * scale);
    c.getContext('2d').drawImage(video, 0, 0, c.width, c.height);
    var fl = $('#cam-flash');
    if (fl) {
      fl.style.transition = 'none'; fl.style.opacity = '.85';
      requestAnimationFrame(function () { fl.style.transition = 'opacity .3s'; fl.style.opacity = '0'; });
    }
    c.toBlob(function (blob) {
      if (!blob) return;
      pendingCapture = { blob: blob, kind: 'image', mode: camState.mode, url: URL.createObjectURL(blob) };
      stopCamera();
      go('#/create');
    }, 'image/jpeg', 0.88);
  }
  function toggleRecording() {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      try { mediaRecorder.stop(); } catch (e) {}
      return;
    }
    if (!camStream || !window.MediaRecorder) { toast(t('camDenied')); return; }
    var options = {};
    ['video/webm;codecs=vp8', 'video/webm', 'video/mp4'].some(function (m) {
      if (MediaRecorder.isTypeSupported(m)) { options = { mimeType: m }; return true; }
      return false;
    });
    var mr;
    try { mr = new MediaRecorder(camStream, options); }
    catch (e1) {
      try { mr = new MediaRecorder(camStream); }
      catch (e2) { toast(t('camDenied')); return; }
    }
    mediaRecorder = mr;
    recChunks = []; recBytes = 0; recTooBig = false;
    mr.ondataavailable = function (ev) {
      if (ev.data && ev.data.size > 0) {
        recBytes += ev.data.size;
        if (recBytes > 100 * 1024 * 1024) {
          recTooBig = true;
          try { mr.stop(); } catch (e) {}
          return;
        }
        recChunks.push(ev.data);
      }
    };
    mr.onstop = function () {
      if (recTimer) { clearInterval(recTimer); recTimer = null; }
      var sh = $('#shutter');
      if (sh) sh.classList.remove('rec');
      var te = $('#cam-time');
      if (te) te.textContent = '';
      if (recTooBig) { recChunks = []; toast(t('videoTooBig')); return; }
      if (!recChunks.length) return;
      var blob = new Blob(recChunks, { type: mr.mimeType || 'video/webm' });
      pendingCapture = { blob: blob, kind: 'video', mode: camState.mode, url: URL.createObjectURL(blob) };
      stopCamera();
      go('#/create');
    };
    mr.start(400);
    var sh = $('#shutter');
    if (sh) sh.classList.add('rec');
    recStart = Date.now();
    recTimer = setInterval(function () {
      var s = Math.floor((Date.now() - recStart) / 1000);
      var te = $('#cam-time');
      if (te) te.textContent = '● ' + fmtTime(s);
    }, 250);
  }

  // ---------------- create post ----------------
  function renderCreate() {
    if (!pendingCapture) { go('#/camera'); return; }
    var cap = pendingCapture;
    var app = $('#app');
    var media = cap.kind === 'video'
      ? '<video class="capture-preview" src="' + cap.url + '" controls autoplay muted loop playsinline></video>'
      : '<img class="capture-preview" src="' + cap.url + '" alt="">';
    var title = cap.mode === 'reel' ? t('newReel') : (cap.mode === 'story' ? t('newStory') : t('newPost'));
    app.innerHTML =
      subBar(title, '#/camera') +
      '<main class="screen"><div style="padding:14px">' +
      media +
      '<div class="field" style="margin-top:14px"><textarea class="input" id="cap-text" rows="3" placeholder="' + esc(t('captionPlaceholder')) + '"></textarea></div>' +
      '<div class="create-actions">' +
      '<button class="btn-outline" id="create-back">' + esc(t('retake')) + '</button>' +
      '<button class="btn-grad" id="create-share">' + esc(t('sharePost')) + '</button>' +
      '</div></div></main>';
    $('#create-back').addEventListener('click', function () {
      if (pendingCapture && pendingCapture.url) { try { URL.revokeObjectURL(pendingCapture.url); } catch (e) {} }
      pendingCapture = null;
      go('#/camera');
    });
    $('#create-share').addEventListener('click', function () { saveCapture(); });
  }
  function saveCapture() {
    if (!pendingCapture) return;
    var cap = pendingCapture;
    var caption = ($('#cap-text') ? $('#cap-text').value : '').trim();
    var me = cu();
    if (!me) { go('#/login'); return; }
    var key = 'media_' + Date.now();
    var btn = $('#create-share');
    if (btn) btn.textContent = '...';
    IDB.put(key, cap.blob).then(function () {
      if (cap.mode === 'reel') {
        var rs = userReels();
        rs.push({ id: 'ur' + Date.now(), username: me.username, mediaKey: key, caption: caption, likes: 0, comments: 0, ts: Date.now() });
        LS.set('reels', rs);
        toast(t('reelPosted'));
      } else if (cap.mode === 'story') {
        var st = LS.get('stories', []);
        st.push({ id: 'us' + Date.now(), username: me.username, mediaKey: key, kind: cap.kind, ts: Date.now() });
        LS.set('stories', st);
        toast(t('storyPosted'));
      } else {
        var ps = userPosts();
        ps.push({ id: 'up' + Date.now(), username: me.username, mediaKey: key, kind: cap.kind, caption: caption, likes: 0, comments: 0, ts: Date.now() });
        LS.set('posts', ps);
        toast(t('posted'));
      }
      try { if (cap.url) URL.revokeObjectURL(cap.url); } catch (e) {}
      pendingCapture = null;
      if (cap.mode === 'reel') go('#/reels');
      else go('#/profile');
    });
  }
