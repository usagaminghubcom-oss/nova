/* Nova views: reels, live, camera, create post, post view, story */
'use strict';

// ---------------- reels ----------------
  function renderReels() {
    var app = $('#app');
    var me = cu();
    var reels = allReels();
    if (!reels.length) {
      app.innerHTML =
        '<header class="topbar">' +
        '<h2 class="topbar-title">' + esc(t('reels')) + '</h2>' +
        '<div class="topbar-actions"><button class="icon-btn" data-nav="#/camera" title="' + esc(t('camera')) + '">' + I.plus + '</button></div>' +
        '</header>' +
        '<main class="screen">' +
        '<div class="empty">' +
        '<div class="empty-icon">' + I.reels + '</div>' +
        '<h4>' + esc(t('noReels')) + '</h4>' +
        '<p>' + esc(t('noReelsSub')) + '</p>' +
        '<button class="btn-grad" id="reels-upload-btn">' + I.upload + ' ' + esc(t('uploadVideo')) + '</button>' +
        '<input type="file" id="reels-file" accept="video/*" style="display:none">' +
        '<div style="margin-top:10px"><button class="btn-outline" data-nav="#/camera">' + esc(t('cameraBtn')) + '</button></div>' +
        '</div></main>' +
        bottomNav('reels');
      var rf = $('#reels-file');
      $('#reels-upload-btn').addEventListener('click', function () {
        rf.value = '';
        rf.click();
      });
      rf.addEventListener('change', function (e) {
        var f = e.target.files && e.target.files[0];
        e.target.value = '';
        if (f) acceptPickedFile(f, 'reel');
      });
      return;
    }
    var likes = LS.get('likes', {});
    var comments = LS.get('comments', {});
    var follow = followingSet();
    app.innerHTML =
      '<div class="reels-wrap" id="reels-wrap">' +
      reels.map(function (r) {
        var liked = !!likes[r.id];
        var likeCount = (r.likes || 0) + (liked ? 1 : 0);
        var commentCount = (r.comments || 0) + ((comments[r.id] || []).length);
        var media = '<video data-media="' + r.mediaKey + '" data-autoplay muted loop playsinline></video>';
        var dname = r.displayName || r.username;
        var name = typeof dname === 'string' ? dname : L(dname);
        var on = follow.indexOf(r.user) >= 0;
        var isMe = me && r.username === me.username;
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
          '<div class="reel-user"><button class="reel-user-btn" data-user="' + esc(r.username) + '">' + avatarHtml({ name: name, img: null }, 'sm') + '<span>' + esc(name) + '</span></button>' +
          (isMe ? '' : '<button class="follow-btn ' + (on ? 'following' : '') + '" data-follow="' + esc(r.username) + '">' + esc(on ? t('following') : t('follow')) + '</button>') +
          '</div>' +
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
      btn.classList.toggle('follow-solid', !on);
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
        ? list.map(function (c) { return '<div class="comment-item"><b data-user="' + esc(c.user) + '">' + esc(c.user) + '</b>' + esc(c.text) + '</div>'; }).join('')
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
  function feedItemById(id) {
    var items = allFeed();
    for (var i = 0; i < items.length; i++) if (items[i].id === id) return items[i];
    return null;
  }
  function openPost(id) {
    var p = feedItemById(id);
    if (!p) return;
    var me = cu();
    var liked = !!LS.get('likes', {})[id];
    var likes = (p.likes || 0) + (liked ? 1 : 0);
    var clist = LS.get('comments', {})[id] || [];
    var uname = p.username || p.user;
    var info = personInfo(uname);
    var media;
    if (p.kind === 'video') {
      media = '<video class="post-view-img" data-media="' + p.mediaKey + '" data-autoplay controls muted loop playsinline></video>';
    } else {
      media = '<img class="post-view-img" data-media="' + p.mediaKey + '" alt="">';
    }
    openSheet(
      '<div class="sheet-handle"></div>' +
      '<button class="post-view-head" data-user="' + esc(uname) + '">' + avatarHtml(info, 'sm') +
      '<span><span class="person-name" style="display:block">' + esc(info.name) + '</span><span class="person-sub" style="display:block">@' + esc(uname) + '</span></span></button>' +
      media +
      '<div class="post-view-actions">' +
      '<button class="btn-soft" id="pv-like" style="color:' + (liked ? '#ff3b6b' : 'inherit') + '">' + I.heart + ' ' + esc(liked ? t('liked') : t('like')) + ' · ' + fmt(likes) + '</button>' +
      '<button class="btn-soft" id="pv-comment">' + I.chat + ' ' + fmt((p.comments || 0) + clist.length) + '</button>' +
      '<button class="btn-soft" id="pv-share">' + I.share + ' ' + esc(t('share')) + '</button>' +
      '</div>' +
      (p.caption ? '<div style="margin-top:10px;font-size:14px"><b data-user="' + esc(uname) + '">' + esc(info.name) + '</b> ' + esc(L(p.caption)) + '</div>' : '') +
      '<div class="comment-list">' + clist.map(function (c) { return '<div class="comment-item"><b data-user="' + esc(c.user) + '">' + esc(c.user) + '</b>' + esc(c.text) + '</div>'; }).join('') + '</div>' +
      '<div class="comment-box"><input id="pv-input" placeholder="' + esc(t('commentPlaceholder')) + '"><button id="pv-send">' + esc(t('send')) + '</button></div>'
    );
    hydrateMedia();
    $('#pv-like').addEventListener('click', function () {
      var lk = LS.get('likes', {});
      lk[id] = !lk[id];
      LS.set('likes', lk);
      openPost(id);
    });
    $('#pv-comment').addEventListener('click', function () {
      var inp = $('#pv-input');
      if (inp) inp.focus();
    });
    $('#pv-share').addEventListener('click', function () {
      shareText((p.caption ? The(p.caption) + ' — ' : '') + 'Nova @' + uname);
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
  function The(x) { return typeof x === 'string' ? x : L(x); }

  function openStory(username) {
    var me = cu();
    if (username === 'me') username = me ? me.username : '';
    var list = userStories(username);
    if (!list.length) return;
    var idx = list.length - 1;
    function show(i) {
      idx = Math.max(0, Math.min(list.length - 1, i));
      var st = list[idx];
      var info = personInfo(username);
      var isMe = me && username === me.username;
      var media = st.kind === 'video'
        ? '<video class="post-view-img" data-media="' + st.mediaKey + '" data-autoplay controls muted playsinline></video>'
        : '<img class="post-view-img" data-media="' + st.mediaKey + '" alt="">';
      openSheet(
        '<div class="sheet-handle"></div>' +
        '<div class="post-view-head">' +
        (isMe ? '<span class="story-head-user">' + avatarHtml(info, 'sm') + '<span class="person-name">' + esc(info.name) + '</span></span>'
          : '<button class="post-view-head story-head-user" data-user="' + esc(username) + '">' + avatarHtml(info, 'sm') + '<span class="person-name">' + esc(info.name) + '</span></button>') +
        '<button class="sheet-close" id="st-close" style="margin-left:auto">' + I.close + '</button></div>' +
        media +
        (list.length > 1
          ? '<div class="story-nav"><button class="btn-soft" id="st-prev" ' + (idx === 0 ? 'disabled' : '') + '>‹</button>' +
            '<span class="person-sub">' + (idx + 1) + ' / ' + list.length + '</span>' +
            '<button class="btn-soft" id="st-next" ' + (idx === list.length - 1 ? 'disabled' : '') + '>›</button></div>'
          : '')
      );
      hydrateMedia();
      $('#st-close').addEventListener('click', closeSheet);
      var pv = $('#st-prev');
      if (pv) pv.addEventListener('click', function () { show(idx - 1); });
      var nx = $('#st-next');
      if (nx) nx.addEventListener('click', function () { show(idx + 1); });
    }
    show(idx);
  }

  function reelById(id) {
    var rs = allReels();
    for (var i = 0; i < rs.length; i++) if (rs[i].id === id) return rs[i];
    return null;
  }
  function shareReel(id) {
    var r = reelById(id);
    if (!r) return;
    var cap = L(r.caption);
    shareText((cap ? cap + ' — ' : '') + 'Nova @' + r.username);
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
    if (r.mediaKey) {
      IDB.get(r.mediaKey).then(function (blob) {
        if (!blob) { toast(t('downloadFail')); return; }
        var url = URL.createObjectURL(blob);
        var ext = blob.type && blob.type.indexOf('video') === 0 ? (blob.type.indexOf('webm') >= 0 ? '.webm' : '.mp4') : '.jpg';
        var a = document.createElement('a');
        a.href = url;
        a.download = 'nova-' + id + ext;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      }).catch(function () { toast(t('downloadFail')); });
    }
  }

  // ---------------- live ----------------
  var liveTimer = null;
  var liveStream = null;

  function stopCamera() {
    if (recTimer) { clearInterval(recTimer); recTimer = null; }
    if (liveTimer) { clearInterval(liveTimer); liveTimer = null; }
    if (mediaRecorder) {
      try {
        mediaRecorder.onstop = null;
        if (mediaRecorder.state !== 'inactive') mediaRecorder.stop();
      } catch (e) {}
      mediaRecorder = null;
    }
    if (liveStream) {
      try { liveStream.getTracks().forEach(function (tr) { tr.stop(); }); } catch (e) {}
      liveStream = null;
    }
    if (camStream) {
      try { camStream.getTracks().forEach(function (tr) { tr.stop(); }); } catch (e) {}
      camStream = null;
    }
  }
  function stopTracksOnly() {
    if (camStream) {
      try { camStream.getTracks().forEach(function (tr) { tr.stop(); }); } catch (e) {}
      camStream = null;
    }
  }

  function renderLive() {
    var me = cu();
    if (!me) { go('#/login'); return; }
    var app = $('#app');
    var facing = 'user';
    var messages = [];
    app.innerHTML =
      '<div class="cam-screen live-screen">' +
      '<video class="cam-video" id="live-video" autoplay playsinline muted></video>' +
      '<div class="live-top">' +
      '<span class="live-badge">● ' + esc(t('live')) + '</span>' +
      '<span class="live-time" id="live-time">00:00</span>' +
      '<span class="live-viewers" id="live-viewers"></span>' +
      '<span style="flex:1"></span>' +
      '<button class="live-icon-btn" id="live-flip">' + I.flip + '</button>' +
      '<button class="live-icon-btn" id="live-close">' + I.close + '</button>' +
      '</div>' +
      '<div class="live-note" id="live-note">' + esc(t('liveNote')) + '</div>' +
      '<div class="live-chat" id="live-chat"></div>' +
      '<div class="live-bottom">' +
      '<div class="live-input-wrap"><input id="live-input" placeholder="' + esc(t('liveChatPlaceholder')) + '" autocomplete="off">' +
      '<button id="live-send">' + I.send + '</button></div>' +
      '<button class="live-end-btn" id="live-end">' + esc(t('liveEnd')) + '</button>' +
      '</div>' +
      '</div>';

    function startLive() {
      stopTracksOnly();
      var video = $('#live-video');
      if (!video) return;
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        $('#live-note').textContent = t('camDenied');
        return;
      }
      navigator.mediaDevices.getUserMedia({ video: { facingMode: facing }, audio: false }).then(function (stream) {
        if (!document.body.contains(video)) { stream.getTracks().forEach(function (t) { t.stop(); }); return; }
        liveStream = stream;
        camStream = stream;
        video.srcObject = stream;
        try { video.play().catch(function () {}); } catch (e) {}
      }).catch(function () {
        $('#live-note').textContent = t('camDenied');
      });
    }

    var started = Date.now();
    liveTimer = setInterval(function () {
      var te = $('#live-time');
      if (te) te.textContent = fmtTime(Math.floor((Date.now() - started) / 1000));
    }, 500);

    function drawChat() {
      var box = $('#live-chat');
      if (!box) return;
      box.innerHTML = messages.map(function (m) {
        return '<div class="live-msg"><b>' + esc(m.user) + '</b> ' + esc(m.text) + '</div>';
      }).join('');
      box.scrollTop = box.scrollHeight;
    }
    function sendLiveMsg() {
      var inp = $('#live-input');
      if (!inp) return;
      var v = inp.value.trim();
      if (!v) return;
      messages.push({ user: me.username, text: v });
      inp.value = '';
      drawChat();
    }
    $('#live-send').addEventListener('click', sendLiveMsg);
    $('#live-input').addEventListener('keydown', function (e) { if (e.key === 'Enter') sendLiveMsg(); });
    $('#live-flip').addEventListener('click', function () {
      facing = facing === 'user' ? 'environment' : 'user';
      startLive();
    });
    function endLive() {
      stopCamera();
      toast(t('liveEnded'));
      go('#/home');
    }
    $('#live-close').addEventListener('click', endLive);
    $('#live-end').addEventListener('click', endLive);
    startLive();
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
      stopTracksOnly();
      startCamera();
    });
    $$('.cam-mode-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        if (mediaRecorder && mediaRecorder.state !== 'inactive') return;
        var m = b.getAttribute('data-cmode');
        if (m === 'live') { stopCamera(); go('#/live'); return; }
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
      e.target.value = '';
      if (!f) return;
      stopCamera();
      acceptPickedFile(f, camState.mode === 'story' ? 'story' : (camState.mode === 'reel' ? 'reel' : null));
    }
    $('#cam-pick').addEventListener('change', onPick);
    $('#cam-file').addEventListener('change', onPick);
    startCamera();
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
    function fail() { showCamFallback(); }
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
      if (pendingCapture && pendingCapture.url) { try { URL.revokeObjectURL(pendingCapture.url); } catch (e) {} }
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
        if (recBytes > MAX_UPLOAD) {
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
      if (pendingCapture && pendingCapture.url) { try { URL.revokeObjectURL(pendingCapture.url); } catch (e) {} }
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
    var modes = cap.kind === 'video' ? ['post', 'reel', 'story'] : ['post', 'story'];
    app.innerHTML =
      subBar(title, '#/camera') +
      '<main class="screen"><div style="padding:14px">' +
      media +
      '<div class="share-mode-row"><span class="share-mode-lbl">' + esc(t('shareAs')) + '</span>' +
      '<div class="chips" id="create-modes" style="padding:6px 0 0">' +
      modes.map(function (m) {
        return '<button class="chip ' + (cap.mode === m ? 'active' : '') + '" data-mode="' + m + '">' + esc(t(m)) + '</button>';
      }).join('') +
      '</div></div>' +
      '<div class="field" style="margin-top:14px"><textarea class="input" id="cap-text" rows="3" placeholder="' + esc(t('captionPlaceholder')) + '"></textarea></div>' +
      '<div class="create-actions">' +
      '<button class="btn-outline" id="create-back">' + esc(t('retake')) + '</button>' +
      '<button class="btn-grad" id="create-share">' + esc(t('sharePost')) + '</button>' +
      '</div></div></main>';
    $$('#create-modes .chip').forEach(function (b) {
      b.addEventListener('click', function () {
        cap.mode = b.getAttribute('data-mode');
        $$('#create-modes .chip').forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active');
      });
    });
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
      var ts = Date.now();
      if (cap.mode === 'reel' && cap.kind === 'video') {
        var rs = userReels();
        rs.push({ id: 'ur' + ts, username: me.username, mediaKey: key, caption: caption, likes: 0, comments: 0, ts: ts });
        LS.set('reels', rs);
        toast(t('reelPosted'));
      } else if (cap.mode === 'story') {
        var st = LS.get('stories', []);
        st.push({ id: 'us' + ts, username: me.username, mediaKey: key, kind: cap.kind, ts: ts });
        LS.set('stories', st);
        toast(t('storyPosted'));
      } else {
        var ps = userPosts();
        ps.push({ id: 'up' + ts, username: me.username, mediaKey: key, kind: cap.kind, caption: caption, likes: 0, comments: 0, ts: ts });
        LS.set('posts', ps);
        toast(t('posted'));
      }
      try { if (cap.url) URL.revokeObjectURL(cap.url); } catch (e) {}
      pendingCapture = null;
      if (cap.mode === 'reel' && cap.kind === 'video') go('#/reels');
      else if (cap.mode === 'story') go('#/home');
      else go('#/home');
    });
  }
