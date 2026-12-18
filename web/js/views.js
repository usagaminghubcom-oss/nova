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
    app.innerHTML =
      '<div class="reels-wrap" id="reels-wrap">' +
      reels.map(function (r) {
        var liked = likedByMe(r.id);
        var likeCount = likesFor(r.id).length;
        var commentCount = commentsFor(r.id).length;
        var savedOn = isSaved(r.id);
        var media = '<video data-media="' + r.mediaKey + '" data-reel="' + r.id + '" data-autoplay muted loop playsinline></video>';
        var info = personInfo(r.username);
        var name = info.name || r.username;
        var on = followingSet().indexOf(r.username) >= 0;
        var isMe = me && r.username === me.username;
        return '<div class="reel">' + media +
          '<div class="reel-top"><img src="img/logo.svg" alt="" style="border-radius:6px">' + esc(t('reels')) + '</div>' +
          '<div class="reel-side">' +
          '<button class="reel-act ' + (liked ? 'liked' : '') + '" data-like="' + r.id + '">' + I.heart + '<span class="like-count">' + fmt(likeCount) + '</span></button>' +
          '<button class="reel-act" data-comment="' + r.id + '">' + I.chat + '<span>' + fmt(commentCount) + '</span></button>' +
          '<button class="reel-act ' + (savedOn ? 'saved-ac' : '') + '" data-save="' + r.id + '">' + I.bookmark + '<span class="save-lbl">' + esc(t(savedOn ? 'savedPost' : 'savePost')) + '</span></button>' +
          '<button class="reel-act" data-share="' + r.id + '">' + I.share + '<span>' + esc(t('share')) + '</span></button>' +
          '<button class="reel-act" data-download="' + r.id + '">' + I.download + '<span>' + esc(t('download')) + '</span></button>' +
          '</div>' +
          '<div class="reel-info">' +
          '<div class="reel-user"><button class="reel-user-btn" data-user="' + esc(r.username) + '">' + avatarHtml(info, 'sm') + '<span>' + esc(name) + '</span></button>' +
          (isMe ? '' : '<button class="follow-btn ' + (on ? 'following' : '') + '" data-follow="' + esc(r.username) + '">' + esc(on ? t('following') : t('follow')) + '</button>') +
          '</div>' +
          '<div class="reel-cap">' + linkify(r.caption) + '</div>' +
          (r.tags && r.tags.length ? '<div class="reel-tags">' + esc(t('taggedWith')) + ': ' + r.tags.map(function (tg) { return '<button class="hashtag" data-user="' + esc(tg) + '">@' + esc(tg) + '</button>'; }).join(' ') + '</div>' : '') +
          '<div class="reel-audio">' + esc(L(r.audio || '')) + '</div>' +
          '<div class="reel-stats">' + I.eye + '<span>' + fmt(viewsOf(r.id)) + ' ' + esc(t('viewsWord')) + '</span>' + I.heart + '<span>' + fmt(likesFor(r.id).length) + ' ' + esc(t('likesWord')) + '</span></div>' +
          '</div>' +
          '</div>';
      }).join('') +
      '</div>' +
      bottomNav('reels');
  }

  function toggleLike(id) {
    toggleLikeBy(id);
    var liked = likedByMe(id);
    var n = likesFor(id).length;
    $$('[data-like]').forEach(function (btn) {
      if (btn.getAttribute('data-like') !== id) return;
      btn.classList.toggle('liked', liked);
      var span = btn.querySelector('.like-count');
      if (span) span.textContent = fmt(n);
    });
  }
  function toggleFollow(username) {
    var me = meName();
    if (!me || username === me) return false;
    var f = followingOf(me);
    var i = f.indexOf(username);
    var on;
    if (i >= 0) { f.splice(i, 1); on = false; }
    else { f.push(username); on = true; notify(username, 'follow', me, {}); }
    setFollowingOf(me, f);
    $$('[data-follow]').forEach(function (btn) {
      if (btn.getAttribute('data-follow') !== username) return;
      btn.classList.toggle('following', on);
      btn.classList.toggle('follow-solid', !on);
      btn.textContent = on ? t('following') : t('follow');
    });
    return on;
  }
  function openComments(id) {
    var list = commentsFor(id);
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
      var owner = itemOwner(id);
      if (me && owner && owner !== me.username) notify(owner, 'comment', me.username, { text: v, postId: id });
      openComments(id);
    };
    $('#c-send').addEventListener('click', send);
    $('#c-input').addEventListener('keydown', function (e) { if (e.key === 'Enter') send(); });
  }
  function feedItemById(id) {
    var items = rawFeedItems();
    for (var i = 0; i < items.length; i++) if (items[i].id === id) return items[i];
    return null;
  }
  function openPost(id) {
    var p = feedItemById(id);
    if (!p) return;
    recordView(id);
    var me = cu();
    var liked = likedByMe(id);
    var likes = likesFor(id).length;
    var clist = commentsFor(id);
    var uname = p.username || p.user;
    var info = personInfo(uname);
    var own = me && uname === me.username;
    var savedOn = isSaved(id);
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
      '<button class="btn-soft" id="pv-comment">' + I.chat + ' ' + fmt(clist.length) + '</button>' +
      '<button class="btn-soft" id="pv-share">' + I.share + ' ' + esc(t('share')) + '</button>' +
      '</div>' +
      '<div class="post-view-actions">' +
      '<button class="btn-soft" id="pv-save">' + I.bookmark + ' ' + esc(t(savedOn ? 'savedPost' : 'savePost')) + '</button>' +
      '<button class="btn-soft" id="pv-download">' + I.download + ' ' + esc(t('download')) + '</button>' +
      (own ? '<button class="btn-soft" id="pv-edit">' + I.edit + ' ' + esc(t('editPost')) + '</button>' : '') +
      '</div>' +
      '<div class="post-view-actions">' +
      '<span class="post-stats">' + I.eye + ' ' + fmt(viewsOf(id)) + ' ' + esc(t('viewsWord')) + ' · ' + I.heart + ' ' + fmt(likes) + ' ' + esc(t('likesWord')) + '</span>' +
      (own ? '<button class="btn-soft" id="pv-delete" style="color:#e03b5c">' + I.trash + ' ' + esc(t('delete')) + '</button>' : '') +
      '</div>' +
      (p.tags && p.tags.length ? '<div class="post-tags">' + esc(t('taggedWith')) + ': ' + p.tags.map(function (tg) { return '<button class="hashtag" data-user="' + esc(tg) + '">@' + esc(tg) + '</button>'; }).join(' ') + '</div>' : '') +
      (p.caption ? '<div style="margin-top:10px;font-size:14px"><b data-user="' + esc(uname) + '">' + esc(info.name) + '</b> ' + linkify(p.caption) + '</div>' : '') +
      '<div class="comment-list">' + clist.map(function (c) { return '<div class="comment-item"><b data-user="' + esc(c.user) + '">' + esc(c.user) + '</b>' + esc(c.text) + '</div>'; }).join('') + '</div>' +
      (clist.length ? '' : '<div class="person-sub" style="margin-top:8px">' + esc(t('noComments')) + '</div>') +
      '<div class="comment-box"><input id="pv-input" placeholder="' + esc(t('commentPlaceholder')) + '"><button id="pv-send">' + esc(t('send')) + '</button></div>'
    );
    hydrateMedia();
    var pvImg = $('.post-view-img');
    if (pvImg && pvImg.addEventListener && p.kind !== 'video') {
      pvImg.addEventListener('click', function () { pvImg.classList.toggle('zoom-in'); });
    }
    $('#pv-like').addEventListener('click', function () {
      toggleLikeBy(id);
      openPost(id);
    });
    $('#pv-comment').addEventListener('click', function () {
      var inp = $('#pv-input');
      if (inp) inp.focus();
    });
    $('#pv-share').addEventListener('click', function () {
      shareText((p.caption ? The(p.caption) + ' · ' : '') + 'Nova @' + uname);
    });
    $('#pv-save').addEventListener('click', function () {
      var on = toggleSaved(id);
      toast(on ? t('savedPost') : t('unsavedToast'));
      openPost(id);
    });
    $('#pv-download').addEventListener('click', function () { downloadMedia(id, p.mediaKey); });
    if (own) {
      $('#pv-edit').addEventListener('click', function () { openEditPost(id); });
      $('#pv-delete').addEventListener('click', function () {
        confirmSheet(t('deletePostConfirm'), t('delete'), function () {
          var ps = userPosts().filter(function (x) { return x.id !== id; });
          LS.set('posts', ps);
          var rs = userReels().filter(function (x) { return x.id !== id; });
          LS.set('reels', rs);
          toast(t('deleted'));
          render();
        });
      });
    }
    var pvSend = function () {
      var inp = $('#pv-input');
      var v = inp.value.trim();
      if (!v) return;
      var a2 = LS.get('comments', {});
      a2[id] = a2[id] || [];
      a2[id].push({ user: me ? me.username : 'me', text: v });
      LS.set('comments', a2);
      if (me && me.username !== uname) notify(uname, 'comment', me.username, { text: v, postId: id });
      openPost(id);
    };
    $('#pv-send').addEventListener('click', pvSend);
    $('#pv-input').addEventListener('keydown', function (e) { if (e.key === 'Enter') pvSend(); });
  }
  function The(x) { return typeof x === 'string' ? x : L(x); }

  function updateItem(id, patch) {
    ['posts', 'reels'].forEach(function (key) {
      var arr = LS.get(key, []);
      arr.forEach(function (x) {
        if (x.id === id) { for (var k in patch) x[k] = patch[k]; }
      });
      LS.set(key, arr);
    });
  }

  function openEditPost(id) {
    var p = feedItemById(id);
    if (!p) return;
    var me = cu();
    if (!me || p.username !== me.username) return;
    var us = users();
    var friends = Object.keys(us).filter(function (u) { return u !== me.username && u !== 'nova'; });
    var tags = (p.tags || []).slice();
    var vis = p.visibility || 'public';
    function visChip(v) {
      return '<button class="chip ' + (vis === v ? 'active' : '') + '" data-edvis="' + v + '">' + esc(t(v === 'public' ? 'visPublic' : (v === 'followers' ? 'visFollowers' : 'visOnlyMe'))) + '</button>';
    }
    openSheet(
      '<div class="sheet-handle"></div><h3>' + esc(t('editPost')) + '</h3>' +
      '<div class="group-title" style="padding-left:0">' + esc(t('editCaption')) + '</div>' +
      '<div class="field"><textarea class="input" id="ed-cap" rows="3" placeholder="' + esc(t('captionPlaceholder')) + '">' + esc(p.caption || '') + '</textarea></div>' +
      '<div class="group-title" style="padding-left:0">' + esc(t('tagFriends')) + '</div>' +
      (friends.length
        ? '<div class="chips" id="ed-tags" style="padding:2px 0 10px">' + friends.map(function (u) {
            return '<button class="chip ' + (tags.indexOf(u) >= 0 ? 'active' : '') + '" data-edtag="' + esc(u) + '">@' + esc(u) + '</button>';
          }).join('') + '</div>'
        : '<p class="person-sub" style="margin-bottom:10px">' + esc(t('noFriends')) + '</p>') +
      '<div class="group-title" style="padding-left:0">' + esc(t('whoCanSee')) + '</div>' +
      '<div class="chips" id="ed-vis" style="padding:2px 0 12px">' + visChip('public') + visChip('followers') + visChip('onlyme') + '</div>' +
      '<button class="btn-grad" id="ed-save">' + esc(t('save')) + '</button>'
    );
    $$('#ed-tags [data-edtag]').forEach(function (b) {
      b.addEventListener('click', function () {
        var u = b.getAttribute('data-edtag');
        var i = tags.indexOf(u);
        if (i >= 0) tags.splice(i, 1); else tags.push(u);
        b.classList.toggle('active', i < 0);
      });
    });
    $$('#ed-vis [data-edvis]').forEach(function (b) {
      b.addEventListener('click', function () {
        vis = b.getAttribute('data-edvis');
        $$('#ed-vis [data-edvis]').forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active');
      });
    });
    $('#ed-save').addEventListener('click', function () {
      var cap = ($('#ed-cap').value || '').trim();
      updateItem(id, { caption: cap, tags: tags, visibility: vis });
      toast(t('changesSaved'));
      openPost(id);
    });
  }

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
      if (me && !isMe) {
        var allSt = LS.get('stories', []);
        for (var k = 0; k < allSt.length; k++) {
          if (allSt[k].id === st.id) {
            allSt[k].viewers = allSt[k].viewers || [];
            if (allSt[k].viewers.indexOf(me.username) < 0) allSt[k].viewers.push(me.username);
            st.viewers = allSt[k].viewers;
            LS.set('stories', allSt);
            break;
          }
        }
      }
      var views = (st.viewers || []).length;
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
        (isMe
          ? '<div class="story-views">' + I.eye + '<span>' + views + ' ' + esc(t('storyViews')) + '</span>' +
            '<span>' + (views ? '· ' + esc(t('viewedBy')) + ': ' + esc((st.viewers || []).map(function (v) { return '@' + v; }).join(', ')) : t('noViews')) + '</span></div>'
          : '') +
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
  function downloadMedia(id, mediaKey) {
    if (!mediaKey) { toast(t('downloadFail')); return; }
    IDB.get(mediaKey).then(function (blob) {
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
  function downloadReel(id) {
    var r = reelById(id);
    if (!r) return;
    downloadMedia(id, r.mediaKey);
  }

  // ---------------- live ----------------
  var liveTimer = null;
  var liveViewerTimer = null;
  var liveStream = null;

  function stopCamera() {
    if (recTimer) { clearInterval(recTimer); recTimer = null; }
    if (liveTimer) { clearInterval(liveTimer); liveTimer = null; }
    if (liveViewerTimer) { clearInterval(liveViewerTimer); liveViewerTimer = null; }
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
    var liveStarted = false;
    app.innerHTML =
      '<div class="cam-screen live-screen">' +
      '<video class="cam-video" id="live-video" autoplay playsinline muted></video>' +
      '<div class="live-start" id="live-start">' +
      '<h2>' + esc(t('liveGo')) + '</h2>' +
      '<input class="live-title-inp" id="live-title" placeholder="' + esc(t('liveTitlePh')) + '">' +
      '<div class="live-start-actions">' +
      '<button class="btn-outline" id="live-cancel">' + esc(t('cancel')) + '</button>' +
      '<button class="btn-grad" id="live-go">' + esc(t('liveGo')) + '</button>' +
      '</div></div>' +
      '<div class="live-count hidden" id="live-count">3</div>' +
      '<div class="live-top">' +
      '<span class="live-badge">● ' + esc(t('live')) + '</span>' +
      '<span class="live-time" id="live-time">00:00</span>' +
      '<span class="live-viewers" id="live-viewers"></span>' +
      '<span class="live-title-txt" id="live-title-txt"></span>' +
      '<span style="flex:1"></span>' +
      '<button class="live-icon-btn" id="live-flip">' + I.flip + '</button>' +
      '<button class="live-icon-btn" id="live-close">' + I.close + '</button>' +
      '</div>' +
      '<div class="live-note" id="live-note">' + esc(t('liveNote')) + '</div>' +
      '<div class="live-hearts" id="live-hearts"></div>' +
      '<div class="live-chat" id="live-chat"></div>' +
      '<div class="live-bottom">' +
      '<div class="live-input-wrap"><input id="live-input" placeholder="' + esc(t('liveChatPlaceholder')) + '" autocomplete="off">' +
      '<button id="live-send">' + I.send + '</button></div>' +
      '<div class="live-tools">' +
      '<button class="live-tool" id="live-heart">❤️ ' + esc(t('liveHearts')) + '</button>' +
      '<button class="live-tool" id="live-gift">🎁 ' + esc(t('liveGift')) + '</button>' +
      '<button class="live-tool" id="live-guest">' + esc(t('liveGuest')) + '</button>' +
      '</div>' +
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

    var viewers = 2 + Math.floor(Math.random() * 3);
    function drawViewers() {
      var ve = $('#live-viewers');
      if (ve) ve.textContent = viewers + ' ' + t('viewers');
    }
    function beginLive() {
      if (liveStarted) return;
      liveStarted = true;
      var ls = $('#live-start');
      if (ls && ls.classList) ls.classList.add('hidden');
      var cnt = $('#live-count');
      var step = 3;
      if (cnt) { cnt.classList.remove('hidden'); cnt.textContent = String(step); }
      var cTimer = setInterval(function () {
        step -= 1;
        if (step <= 0) {
          clearInterval(cTimer);
          if (cnt) cnt.classList.add('hidden');
          startLive();
          drawViewers();
          var started = Date.now();
          liveTimer = setInterval(function () {
            var te = $('#live-time');
            if (te) te.textContent = fmtTime(Math.floor((Date.now() - started) / 1000));
          }, 500);
          liveViewerTimer = setInterval(function () {
            var steps = [-1, 0, 1, 1, 2];
            viewers = Math.max(1, viewers + steps[Math.floor(Math.random() * steps.length)]);
            drawViewers();
          }, 4000);
          return;
        }
        if (cnt) cnt.textContent = String(step);
      }, 700);
    }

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
    function flyHeart() {
      var box = $('#live-hearts');
      if (!box) return;
      var h = document.createElement('span');
      h.className = 'fly-heart';
      h.textContent = '❤️';
      if (h.style) h.style.left = (10 + Math.floor(Math.random() * 70)) + '%';
      box.appendChild(h);
      setTimeout(function () { try { h.remove(); } catch (e) {} }, 2200);
    }
    $('#live-send').addEventListener('click', sendLiveMsg);
    $('#live-input').addEventListener('keydown', function (e) { if (e.key === 'Enter') sendLiveMsg(); });
    $('#live-flip').addEventListener('click', function () {
      facing = facing === 'user' ? 'environment' : 'user';
      if (liveStarted) startLive();
    });
    function endLive() {
      stopCamera();
      toast(t('liveEnded'));
      go('#/home');
    }
    $('#live-close').addEventListener('click', endLive);
    $('#live-end').addEventListener('click', endLive);
    $('#live-cancel').addEventListener('click', function () { go('#/home'); });
    $('#live-go').addEventListener('click', function () {
      var ti = $('#live-title');
      var tt = $('#live-title-txt');
      if (ti && ti.value && tt) tt.textContent = ' · ' + ti.value.trim();
      beginLive();
    });
    $('#live-heart').addEventListener('click', function () { flyHeart(); });
    $('#live-gift').addEventListener('click', function () { toast(t('liveGiftToast')); });
    $('#live-guest').addEventListener('click', function () { toast(t('liveGuestSoon')); });
  }

  // ---------------- camera ----------------
  var camState = { type: 'photo', mode: 'post', facing: 'environment', filter: 'none', text: '', sticker: '' };
  var CAM_FILTERS = {
    none: ['', ''],
    warm: ['sepia(.35) saturate(1.3)', 'उबदार'],
    cool: ['brightness(1.05) contrast(.95) hue-rotate(-15deg)', 'थंड'],
    bw: ['grayscale(1)', 'B&W'],
    vintage: ['sepia(.6) contrast(1.1) brightness(.95)', 'Vintage'],
    vivid: ['saturate(1.7) contrast(1.1)', 'Vivid']
  };
  var CAM_STICKERS = ['❤️', '🔥', '✨', '😎', '🎉', '🌸', '👑', '⭐', '🙏', '🎶'];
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
      '<div class="cam-overlay" id="cam-overlay"></div>' +
      '<div class="cam-filters" id="cam-filters">' +
      ['none', 'warm', 'cool', 'bw', 'vintage', 'vivid'].map(function (f) {
        return '<button class="cam-fchip ' + (camState.filter === f ? 'active' : '') + '" data-cfilter="' + f + '">' + esc(t('filter' + f.charAt(0).toUpperCase() + f.slice(1))) + '</button>';
      }).join('') +
      '</div>' +
      '<div class="cam-extra">' +
      '<input class="cam-text-inp" id="cam-text-inp" placeholder="' + esc(t('camTextPh')) + '" value="' + esc(camState.text) + '">' +
      '<div class="cam-stickers" id="cam-stickers">' +
      CAM_STICKERS.map(function (s) {
        return '<button class="cam-sticker' + (camState.sticker === s ? ' active' : '') + '" data-csticker="' + s + '">' + s + '</button>';
      }).join('') +
      '</div></div>' +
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
    function drawCamOverlay() {
      var ov = $('#cam-overlay');
      if (!ov) return;
      var html = '';
      if (camState.sticker) html += '<span class="cam-sticker-view">' + camState.sticker + '</span>';
      if (camState.text) html += '<span class="cam-text-view">' + esc(camState.text) + '</span>';
      ov.innerHTML = html;
    }
    function applyCamFilter() {
      var v = $('#cam-video');
      if (v && v.style) v.style.filter = CAM_FILTERS[camState.filter][0];
      drawCamOverlay();
    }
    $$('.cam-fchip').forEach(function (b) {
      b.addEventListener('click', function () {
        camState.filter = b.getAttribute('data-cfilter');
        $$('.cam-fchip').forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active');
        applyCamFilter();
      });
    });
    var ctInp = $('#cam-text-inp');
    if (ctInp) ctInp.addEventListener('input', function () { camState.text = ctInp.value || ''; drawCamOverlay(); });
    $$('.cam-sticker').forEach(function (b) {
      b.addEventListener('click', function () {
        var s = b.getAttribute('data-csticker');
        camState.sticker = camState.sticker === s ? '' : s;
        $$('.cam-sticker').forEach(function (x) { x.classList.remove('active'); });
        if (camState.sticker) b.classList.add('active');
        drawCamOverlay();
      });
    });
    applyCamFilter();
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
    var ctx2 = c.getContext('2d');
    try { ctx2.filter = CAM_FILTERS[camState.filter][0] || 'none'; } catch (e) {}
    ctx2.drawImage(video, 0, 0, c.width, c.height);
    try { ctx2.filter = 'none'; } catch (e) {}
    if (camState.text) {
      ctx2.font = 'bold ' + Math.round(c.width / 16) + 'px sans-serif';
      ctx2.textAlign = 'center';
      ctx2.fillStyle = '#fff';
      ctx2.strokeStyle = 'rgba(0,0,0,.65)';
      ctx2.lineWidth = Math.max(3, c.width / 180);
      ctx2.strokeText(camState.text, c.width / 2, c.height * 0.84);
      ctx2.fillText(camState.text, c.width / 2, c.height * 0.84);
    }
    if (camState.sticker) {
      ctx2.font = Math.round(c.width / 6) + 'px sans-serif';
      ctx2.textAlign = 'center';
      ctx2.fillText(camState.sticker, c.width / 2, c.height * 0.4);
    }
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
    var meC = cu();
    cap.tags = cap.tags || [];
    cap.visibility = cap.visibility || 'public';
    var usC = users();
    var friendsC = Object.keys(usC).filter(function (u) { return meC && u !== meC.username && u !== 'nova'; });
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
      '<div class="group-title" style="padding-left:0">' + esc(t('editCaption')) + '</div>' +
      '<div class="field" style="margin-top:0"><textarea class="input" id="cap-text" rows="3" placeholder="' + esc(t('captionPlaceholder')) + '"></textarea></div>' +
      '<div class="auth-note" style="text-align:left;margin:-4px 2px 8px">#हॅशटॅग</div>' +
      '<div class="field"><input class="input" id="cap-loc" placeholder="' + esc(t('locationPh')) + '"></div>' +
      '<div class="group-title" style="padding-left:0">' + esc(t('tagFriends')) + '</div>' +
      (friendsC.length
        ? '<div class="chips" id="create-tags" style="padding:2px 0 6px">' + friendsC.map(function (u) {
            return '<button class="chip" data-ctag="' + esc(u) + '">@' + esc(u) + '</button>';
          }).join('') + '</div>'
        : '<p class="person-sub" style="margin-bottom:8px">' + esc(t('noFriends')) + '</p>') +
      '<div class="group-title" style="padding-left:0">' + esc(t('whoCanSee')) + '</div>' +
      '<div class="chips" id="create-vis" style="padding:2px 0 6px">' +
      '<button class="chip ' + (cap.visibility === 'public' ? 'active' : '') + '" data-cvis="public">' + esc(t('visPublic')) + '</button>' +
      '<button class="chip ' + (cap.visibility === 'followers' ? 'active' : '') + '" data-cvis="followers">' + esc(t('visFollowers')) + '</button>' +
      '<button class="chip ' + (cap.visibility === 'onlyme' ? 'active' : '') + '" data-cvis="onlyme">' + esc(t('visOnlyMe')) + '</button>' +
      '</div>' +
      '<div class="up-prog hidden" id="up-prog"><div class="up-bar"><span id="up-fill"></span></div><div class="up-pct" id="up-pct">0%</div></div>' +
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
    $$('#create-tags [data-ctag]').forEach(function (b) {
      b.addEventListener('click', function () {
        var u = b.getAttribute('data-ctag');
        var i = cap.tags.indexOf(u);
        if (i >= 0) cap.tags.splice(i, 1); else cap.tags.push(u);
        b.classList.toggle('active', i < 0);
      });
    });
    $$('#create-vis [data-cvis]').forEach(function (b) {
      b.addEventListener('click', function () {
        cap.visibility = b.getAttribute('data-cvis');
        $$('#create-vis [data-cvis]').forEach(function (x) { x.classList.remove('active'); });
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
    var loc = ($('#cap-loc') ? $('#cap-loc').value : '').trim();
    var me = cu();
    if (!me) { go('#/login'); return; }
    var key = 'media_' + Date.now();
    var btn = $('#create-share');
    if (btn) btn.textContent = '...';
    function prog(p) {
      var box = $('#up-prog');
      if (box && box.classList) box.classList.remove('hidden');
      var fill = $('#up-fill');
      if (fill) fill.style.width = p + '%';
      var pct = $('#up-pct');
      if (pct) pct.textContent = t('uploading') + ' ' + p + '%';
    }
    prog(10);
    IDB.put(key, cap.blob).then(function () {
      prog(70);
      var ts = Date.now();
      if (cap.mode === 'reel' && cap.kind === 'video') {
        var rs = userReels();
        rs.push({ id: 'ur' + ts, username: me.username, mediaKey: key, caption: caption, tags: cap.tags || [], visibility: cap.visibility || 'public', location: loc, views: [], ts: ts });
        LS.set('reels', rs);
        toast(t('reelPosted'));
      } else if (cap.mode === 'story') {
        var st = LS.get('stories', []);
        st.push({ id: 'us' + ts, username: me.username, mediaKey: key, kind: cap.kind, location: loc, ts: ts });
        LS.set('stories', st);
        toast(t('storyPosted'));
      } else {
        var ps = userPosts();
        ps.push({ id: 'up' + ts, username: me.username, mediaKey: key, kind: cap.kind, caption: caption, tags: cap.tags || [], visibility: cap.visibility || 'public', location: loc, views: [], ts: ts });
        LS.set('posts', ps);
        toast(t('posted'));
      }
      prog(100);
      try { if (cap.url) URL.revokeObjectURL(cap.url); } catch (e) {}
      pendingCapture = null;
      if (cap.mode === 'reel' && cap.kind === 'video') go('#/reels');
      else if (cap.mode === 'story') go('#/home');
      else go('#/home');
    });
  }

  // ---------------- text posts ----------------
  function textCard(x) {
    var info = personInfo(x.username);
    var liked = likedByMe(x.id);
    var replies = textReplies(x.id).length;
    return '<div class="text-card" data-text="' + esc(x.id) + '">' +
      '<div class="text-head">' +
      '<button class="person-wrap" data-user="' + esc(x.username) + '">' + avatarHtml(info, 'sm') +
      '<span><span class="person-name" style="display:block">' + esc(info.name) + '</span><span class="person-sub" style="display:block">@' + esc(x.username) + '</span></span></button>' +
      '<span class="text-time">' + fmtShortTime(x.ts) + '</span>' +
      '</div>' +
      '<div class="text-body">' + linkify(x.text) + '</div>' +
      '<div class="text-actions">' +
      '<button class="text-act ' + (liked ? 'liked' : '') + '" data-like="' + esc(x.id) + '">' + I.heart + '<span class="like-count">' + fmt(likesFor(x.id).length) + '</span></button>' +
      '<button class="text-act" data-text="' + esc(x.id) + '">' + I.chat + '<span>' + replies + ' ' + esc(t('reply')) + '</span></button>' +
      '</div></div>';
  }

  function renderTexts() {
    var me = cu();
    if (!me) { go('#/login'); return; }
    var app = $('#app');
    var list = allTexts();
    var body = list.length
      ? list.map(textCard).join('')
      : '<div class="empty"><div class="empty-icon">' + I.chat + '</div><h4>' + esc(t('textEmpty')) + '</h4><p>' + esc(t('textEmptySub')) + '</p></div>';
    app.innerHTML =
      subBar(t('textsTitle'), '#/home') +
      '<main class="screen">' +
      '<div class="composer-card">' +
      '<textarea id="tp-text" maxlength="500" placeholder="' + esc(t('textPlaceholder')) + '"></textarea>' +
      '<div class="composer-foot"><span class="composer-count" id="tp-count">0/500</span>' +
      '<button class="btn-grad" id="tp-post">' + esc(t('textPostBtn')) + '</button></div>' +
      '</div>' +
      body +
      '</main>';

    var ta = $('#tp-text');
    ta.addEventListener('input', function () {
      var c = $('#tp-count'); if (c) c.textContent = (ta.value || '').length + '/500';
    });
    $('#tp-post').addEventListener('click', function () {
      var v = ta.value.trim();
      if (!v) return;
      if (v.length > 500) { toast(t('textTooLong')); return; }
      var tx = userTexts();
      tx.push({ id: 'tx' + Date.now(), username: me.username, text: v, ts: Date.now() });
      LS.set('texts', tx);
      toast(t('textPosted'));
      renderTexts();
      var scr = $('#app .screen'); if (scr) scr.scrollTop = 0;
    });
  }

  function renderTextThread(id) {
    var me = cu();
    if (!me) { go('#/login'); return; }
    var app = $('#app');
    var tp = textById(id);
    if (!tp) {
      app.innerHTML = subBar(t('textPostTitle'), '#/texts') +
        '<main class="screen"><div class="empty"><h4>' + esc(t('noResults')) + '</h4></div></main>';
      return;
    }
    var info = personInfo(tp.username);
    var liked = likedByMe(tp.id);
    var replies = textReplies(tp.id);
    var own = tp.username === me.username;
    app.innerHTML =
      '<header class="subbar"><button class="icon-btn" data-nav="#/texts">' + I.back + '</button>' +
      '<h2>' + esc(t('textPostTitle')) + '</h2>' +
      (own ? '<button class="icon-btn" id="tp-del" title="' + esc(t('delete')) + '" style="margin-left:auto">' + I.trash + '</button>' : '') +
      '</header>' +
      '<main class="screen" id="tp-screen">' +
      '<div class="text-card" style="margin-top:14px">' +
      '<div class="text-head">' +
      '<button class="person-wrap" data-user="' + esc(tp.username) + '">' + avatarHtml(info, 'sm') +
      '<span><span class="person-name" style="display:block">' + esc(info.name) + '</span><span class="person-sub" style="display:block">@' + esc(tp.username) + '</span></span></button>' +
      '<span class="text-time">' + fmtShortTime(tp.ts) + '</span>' +
      '</div>' +
      '<div class="text-body" style="font-size:16px">' + linkify(tp.text) + '</div>' +
      '<div class="text-actions">' +
      '<button class="text-act ' + (liked ? 'liked' : '') + '" data-like="' + esc(tp.id) + '">' + I.heart + '<span class="like-count">' + fmt(likesFor(tp.id).length) + '</span></button>' +
      '<button class="text-act ' + (isSaved(tp.id) ? 'saved-ac' : '') + '" data-save="' + esc(tp.id) + '">' + I.bookmark + '<span class="save-lbl">' + esc(t(isSaved(tp.id) ? 'savedPost' : 'savePost')) + '</span></button>' +
      '</div></div>' +
      '<div class="group-title">' + esc(t('replies')) + '</div>' +
      '<div id="tp-replies">' +
      (replies.length ? replies.map(function (r) {
        var ri = personInfo(r.user);
        return '<div class="comment-item" style="display:flex;gap:8px;padding:8px 18px;align-items:flex-start">' +
          '<button class="person-wrap" data-user="' + esc(r.user) + '" style="background:none;border:none;padding:0">' + avatarHtml(ri, 'sm') + '</button>' +
          '<span><b data-user="' + esc(r.user) + '" style="cursor:pointer">@' + esc(r.user) + '</b> ' + linkify(r.text) + '</span></div>';
      }).join('') : '<p class="person-sub" style="padding:4px 18px">' + esc(t('noReplies')) + '</p>') +
      '</div>' +
      '</main>' +
      '<div class="thread-input">' +
      '<input id="tp-reply-input" placeholder="' + esc(t('replyPlaceholder')) + '" autocomplete="off">' +
      '<button id="tp-reply-send">' + I.send + '</button>' +
      '</div>';
    hydrateMedia();
    if (own) {
      $('#tp-del').addEventListener('click', function () {
        confirmSheet(t('deletePostConfirm'), t('delete'), function () {
          var tx = userTexts().filter(function (x) { return x.id !== tp.id; });
          LS.set('texts', tx);
          toast(t('deleted'));
          go('#/texts');
        });
      });
    }
    var sendReply = function () {
      var inp = $('#tp-reply-input');
      var v = inp.value.trim();
      if (!v) return;
      addTextReply(tp.id, me.username, v);
      if (tp.username !== me.username) notify(tp.username, 'reply', me.username, { text: v, postId: tp.id });
      inp.value = '';
      renderTextThread(tp.id);
    };
    $('#tp-reply-send').addEventListener('click', sendReply);
    $('#tp-reply-input').addEventListener('keydown', function (e) { if (e.key === 'Enter') sendReply(); });
  }

