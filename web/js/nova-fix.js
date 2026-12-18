/* Nova fix layer, 18 Dec 2026 22:35: video upload from the phone + real live viewers.
   Loaded last in index.html; overrides the older functions in app.js / views.js.
   Next round: fold these into app.js and views.js and delete this file. */
'use strict';

(function () {
  // Camera screen: clean stacked rows in a bottom panel, round filter thumbnails, readable mode tabs.
  // Loaded here so the old absolute-positioned rows can no longer pile on top of each other.
  (function () {
    var css = [
      '.cam-screen::after{content:"";position:absolute;left:0;right:0;bottom:0;height:360px;background:linear-gradient(to top,rgba(0,0,0,.9),rgba(0,0,0,.65) 55%,rgba(0,0,0,0));pointer-events:none;z-index:1;}',
      '.cam-overlay{top:22%;}',
      '.cam-filters,.cam-extra,.cam-modes,.cam-hint,.cam-bottom{position:relative;left:auto;right:auto;top:auto;bottom:auto;z-index:2;}',
      '.cam-filters{order:5;margin-top:auto;padding:8px 10px 0;gap:10px;overflow-x:auto;-webkit-overflow-scrolling:touch;}',
      '.cam-fchip{flex:0 0 auto;display:flex;flex-direction:column;align-items:center;gap:4px;background:none;border:none;padding:0;border-radius:0;color:#fff;min-width:58px;}',
      '.cam-fchip .cam-fthumb{width:54px;height:54px;border-radius:50%;display:block;border:2px solid rgba(255,255,255,.55);background:linear-gradient(135deg,#5b6cff,#ff5d6c);background-size:cover;background-position:center;overflow:hidden;}',
      '.cam-fchip .cam-flbl{font-size:calc(11px * var(--ts, 1));color:rgba(255,255,255,.9);line-height:1.1;white-space:nowrap;text-shadow:0 1px 4px rgba(0,0,0,.7);}',
      '.cam-fchip.active{background:none;color:#fff;border:none;}',
      '.cam-fchip.active .cam-fthumb{border-color:#fff;box-shadow:0 0 0 2px rgba(255,255,255,.4);}',
      '.cam-fchip.active .cam-flbl{color:#fff;font-weight:800;}',
      '.cam-extra{order:4;padding:8px 12px 0;gap:6px;}',
      '.cam-hint{order:6;padding:4px 16px 0;font-size:calc(11.5px * var(--ts, 1));}',
      '.cam-modes{order:7;margin-top:3px;margin-left:14px;margin-right:14px;padding:5px;gap:0;background:rgba(0,0,0,.6);border-radius:22px;justify-content:space-between;}',
      '.cam-mode-btn{flex:1;text-align:center;padding:8px 2px;border-radius:16px;color:rgba(255,255,255,.82);font-size:calc(13px * var(--ts, 1));white-space:nowrap;border-bottom:none;}',
      '.cam-mode-btn.active{background:#fff;color:#111;font-weight:800;}',
      '.cam-bottom{order:8;padding:6px 28px calc(env(safe-area-inset-bottom, 0px) + 12px);}',
      '.cam-text-inp{font-size:16px;padding:9px 12px;}',
      '.cam-extra .cam-stickers{max-height:36px;}',
      '.cam-write-btn{font-weight:900;}',
      '.cam-write-btn.active{background:#fff !important;color:#111 !important;}',
      '.cam-extra.hidden{display:none !important;}'
    ].join('');
    function add() {
      if (document.getElementById && document.getElementById('nova-cam-css')) return;
      var st = document.createElement('style');
      st.id = 'nova-cam-css';
      st.textContent = css;
      var host = document.head || document.documentElement;
      if (host && host.appendChild) host.appendChild(st);
    }
    add();
  })();

  // 250 MB videos (was 100 MB); update the visible limit wording in every string.
  MAX_UPLOAD = 250 * 1024 * 1024;
  if (typeof TR === 'object' && TR) {
    Object.keys(TR).forEach(function (k) {
      if (Object.prototype.toString.call(TR[k]) === '[object Array]') {
        TR[k] = TR[k].map(function (v) { return typeof v === 'string' ? v.replace(/100 MB/g, '250 MB') : v; });
      }
    });
  }

  // A picked video/photo from the gallery or Google Photos becomes a plain Blob; Android
  // IndexedDB stores a Blob much more reliably than the picker's File object.
  function kindOf(f, mode) {
    if (!f) return null;
    var ty = String(f.type || '').toLowerCase();
    var nm = String(f.name || '').toLowerCase();
    if (ty.indexOf('video') === 0 || /\.(mp4|m4v|webm|mov|3gp|3g2|mkv|avi|ts|m2ts|flv|wmv|mpe?g)$/.test(nm)) return 'video';
    if (ty.indexOf('image') === 0 || /\.(jpe?g|png|gif|webp|bmp|heic|heif|avif)$/.test(nm)) return 'image';
    if (!ty && mode === 'reel') return 'video';
    return null;
  }
  function blobOf(f, kind) {
    var ty = String(f.type || '');
    if (!ty || ty === 'application/octet-stream') {
      var nm = String(f.name || '').toLowerCase();
      if (kind === 'video') {
        if (/\.webm$/.test(nm)) ty = 'video/webm';
        else if (/\.mov$/.test(nm)) ty = 'video/quicktime';
        else if (/\.3gp$/.test(nm)) ty = 'video/3gpp';
        else ty = 'video/mp4';
      } else {
        if (/\.png$/.test(nm)) ty = 'image/png';
        else if (/\.webp$/.test(nm)) ty = 'image/webp';
        else if (/\.gif$/.test(nm)) ty = 'image/gif';
        else ty = 'image/jpeg';
      }
    }
    try { return f.slice ? f.slice(0, f.size, ty) : new Blob([f], { type: ty }); } catch (e) { return f; }
  }
  acceptPickedFile = function (f, defaultMode) {
    if (!f) return false;
    var kind = kindOf(f, defaultMode);
    if (!kind) { toast(t('unsupportedFile')); return false; }
    if (f.size > MAX_UPLOAD) {
      toast(kind === 'video' ? t('videoTooBig') : t('fileTooBig'));
      return false;
    }
    if (pendingCapture && pendingCapture.url) { try { URL.revokeObjectURL(pendingCapture.url); } catch (e) {} }
    pendingCapture = {
      blob: blobOf(f, kind), kind: kind, name: f.name || '', size: f.size || 0,
      mode: defaultMode || (kind === 'video' ? 'reel' : 'post'),
      url: URL.createObjectURL(f)
    };
    go('#/create');
    return true;
  };

  // Write the blob to IndexedDB; if the first write fails, copy the bytes into a fresh Blob and retry once.
  function storeMedia(key, blob) {
    try { memMedia[key] = blob; } catch (e) {}
    return new Promise(function (resolve, reject) {
      if (!window.indexedDB) { reject(new Error('no idb')); return; }
      var req;
      try { req = indexedDB.open('nova-media', 1); } catch (e) { reject(e); return; }
      var opened = false;
      req.onupgradeneeded = function () { try { if (!req.result.objectStoreNames.contains('media')) req.result.createObjectStore('media'); } catch (e) {} };
      req.onerror = function () { reject(req.error); };
      req.onblocked = function () { reject(new Error('blocked')); };
      req.onsuccess = function () {
        if (opened) return;
        opened = true;
        var db = req.result;
        function putOnce(b) {
          return new Promise(function (res, rej) {
            var tx;
            try { tx = db.transaction('media', 'readwrite'); } catch (e) { rej(e); return; }
            tx.oncomplete = function () { res(key); };
            tx.onerror = function () { rej(tx.error || new Error('tx')); };
            tx.onabort = function () { rej(tx.error || new Error('abort')); };
            try { tx.objectStore('media').put(b, key); } catch (e) { rej(e); }
          });
        }
        putOnce(blob).catch(function () {
          if (blob && typeof blob.arrayBuffer === 'function') {
            return blob.arrayBuffer().then(function (buf) {
              var copy = new Blob([buf], { type: blob.type || 'video/mp4' });
              try { memMedia[key] = copy; } catch (e) {}
              return putOnce(copy);
            });
          }
          return Promise.reject(new Error('put failed'));
        }).then(resolve, reject);
      };
    });
  }

  // The post is saved straight away (its blob is already in memory through memMedia, so it shows in
  // feed/reels at once); the IndexedDB write keeps going in the background.
  saveCapture = function () {
    if (!pendingCapture) return;
    var cap = pendingCapture;
    var caption = ($('#cap-text') ? $('#cap-text').value : '').trim();
    var loc = ($('#cap-loc') ? $('#cap-loc').value : '').trim();
    var me = cu();
    if (!me) { go('#/login'); return; }
    var blob = cap.blob || cap.file;
    if (!blob) { toast(t('unsupportedFile')); return; }
    var key = 'media_' + Date.now();
    var btn = $('#create-share');
    if (btn) { btn.textContent = '...'; btn.disabled = true; }
    function prog(p) {
      var box = $('#up-prog');
      if (box && box.classList) box.classList.remove('hidden');
      var fill = $('#up-fill');
      if (fill) fill.style.width = p + '%';
      var pct = $('#up-pct');
      if (pct) pct.textContent = t('uploading') + ' ' + p + '%';
    }
    prog(10);
    try { storeMedia(key, blob).catch(function () {}); } catch (e) { try { memMedia[key] = blob; } catch (e2) {} }
    var finished = false;
    function finish() {
      if (finished) return;
      finished = true;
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
      else go('#/home');
    }
    var pct = 10;
    var iv = setInterval(function () { pct = Math.min(90, pct + 20); prog(pct); }, 80);
    setTimeout(function () { clearInterval(iv); finish(); }, 420);
  };

  // Videos in the feed get controls so the uploaded video is visible and playable right there.
  feedCard = function (p) {
    var uname = p.username || p.user || '';
    var info = personInfo(uname);
    var liked = likedByMe(p.id);
    var savedOn = isSaved(p.id);
    var media;
    if (p.mediaKey) {
      media = p.kind === 'video'
        ? '<video data-media="' + p.mediaKey + '" muted playsinline loop controls preload="metadata"></video>'
        : '<img data-media="' + p.mediaKey + '" alt="">';
    } else {
      media = '<span class="post-ph">' + I.image + '</span>';
    }
    return '<article class="feed-card">' +
      '<div class="feed-head">' +
      '<button class="person-wrap" data-user="' + esc(uname) + '">' + avatarHtml(info, 'sm') +
      '<span><span class="person-name" style="display:block">' + esc(info.name) + '</span>' +
      '<span class="person-sub" style="display:block">@' + esc(uname) + ' · ' + fmtShortTime(p.ts) + '</span></span></button>' +
      '<button class="icon-btn" data-postmenu="' + esc(p.id) + '" title="' + esc(t('moreOptions')) + '">' + I.more + '</button>' +
      '</div>' +
      '<div class="feed-media" data-dbl="' + esc(p.id) + '">' + media + '<span class="big-heart">' + I.heart + '</span></div>' +
      '<div class="feed-actions">' +
      '<button class="feed-act ' + (liked ? 'liked' : '') + '" data-like="' + esc(p.id) + '">' + I.heart + '<span class="like-count">' + fmt(likesFor(p.id).length) + '</span></button>' +
      '<button class="feed-act" data-comment="' + esc(p.id) + '">' + I.chat + '<span>' + fmt(commentsFor(p.id).length) + '</span></button>' +
      '<button class="feed-act" data-share="' + esc(p.id) + '">' + I.share + '</button>' +
      '<button class="feed-act ' + (savedOn ? 'saved-ac' : '') + '" data-save="' + esc(p.id) + '">' + I.bookmark + '</button>' +
      '</div>' +
      (p.caption ? '<div class="feed-cap">' + linkify(p.caption) + '</div>' : '') +
      '<div class="feed-views">' + I.eye + ' ' + fmt(viewsOf(p.id)) + ' ' + esc(t('viewsWord')) + '</div>' +
      '</article>';
  };
  // Live: only real viewers (0 until real online streaming exists), no simulated counts.
  renderLive = function () {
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

    // Only real viewers are counted (0 until people can actually watch a live stream).
    var viewers = 0;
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
  };
  // ---------- camera screen: write-on-photo icon, working filters, round filter thumbnails ----------
  function camFilterCss() {
    var key = (typeof camState !== 'undefined' && camState) ? camState.filter : 'none';
    if (typeof CAM_FILTERS !== 'undefined' && CAM_FILTERS[key]) return CAM_FILTERS[key][0] || '';
    return '';
  }
  function applyPreviewFilter() {
    try {
      var v = document.getElementById ? document.getElementById('cam-video') : null;
      var f = camFilterCss();
      if (v && v.style) v.style.filter = f || 'none';
    } catch (e) {}
  }
  function paintFilterThumbs(bar, dataUrl) {
    if (!bar) return;
    var chips = bar.querySelectorAll('[data-cfilter]');
    Array.prototype.forEach.call(chips, function (b) {
      var th = b.querySelector ? b.querySelector('.cam-fthumb') : null;
      if (!th || !th.style) return;
      var key = b.getAttribute('data-cfilter');
      var f = (typeof CAM_FILTERS !== 'undefined' && CAM_FILTERS[key]) ? CAM_FILTERS[key][0] : '';
      if (dataUrl) th.style.backgroundImage = 'url(' + dataUrl + ')';
      th.style.filter = f || 'none';
    });
  }
  function buildFilterThumbs(bar) {
    var v = document.getElementById ? document.getElementById('cam-video') : null;
    function grab() {
      if (!v || !v.videoWidth) return false;
      try {
        var c = document.createElement('canvas');
        c.width = 108; c.height = 108;
        var cx = c.getContext('2d');
        var side = Math.min(v.videoWidth, v.videoHeight);
        cx.drawImage(v, (v.videoWidth - side) / 2, (v.videoHeight - side) / 2, side, side, 0, 0, 108, 108);
        paintFilterThumbs(bar, c.toDataURL('image/jpeg', 0.7));
        return true;
      } catch (e) { return false; }
    }
    if (grab()) return;
    if (bar.__novaThumbTimer) clearInterval(bar.__novaThumbTimer);
    var tries = 0;
    bar.__novaThumbTimer = setInterval(function () {
      tries += 1;
      if (!document.querySelector || !document.querySelector('.cam-screen')) { clearInterval(bar.__novaThumbTimer); return; }
      if (grab() || tries > 30) {
        clearInterval(bar.__novaThumbTimer);
        if (tries > 30) paintFilterThumbs(bar, '');
      }
    }, 200);
  }

  var _renderCamera = renderCamera;
  renderCamera = function () {
    _renderCamera();
    try {
      if (!document.getElementById || !document.querySelector) return;
      var top = document.querySelector('.cam-top');
      var flip = document.getElementById('cam-flip');
      if (top && flip && !document.getElementById('cam-write-btn')) {
        var wb = document.createElement('button');
        wb.id = 'cam-write-btn';
        wb.type = 'button';
        wb.className = 'cam-write-btn';
        wb.title = lang === 'en' ? 'Write on photo' : 'फोटोवर लिहा';
        wb.setAttribute('aria-label', wb.title);
        wb.innerHTML = I.edit;
        top.insertBefore(wb, flip);
        var extra = document.querySelector('.cam-extra');
        if (extra) extra.classList.add('hidden');
        wb.addEventListener('click', function () {
          if (!extra) return;
          var off = extra.classList.toggle('hidden');
          wb.classList.toggle('active', !off);
          if (!off) {
            var inp = document.getElementById('cam-text-inp');
            if (inp) { try { inp.focus(); } catch (e) {} }
          }
        });
      }
      var bar = document.querySelector('.cam-filters');
      if (bar) {
        var chips = bar.querySelectorAll('[data-cfilter]');
        Array.prototype.forEach.call(chips, function (b) {
          var lbl = b.textContent || '';
          b.innerHTML = '<span class="cam-fthumb"></span><span class="cam-flbl">' + esc(lbl) + '</span>';
        });
        if (!bar.__novaFilterBound) {
          bar.__novaFilterBound = true;
          bar.addEventListener('click', function (ev) {
            var b = ev.target && ev.target.closest ? ev.target.closest('[data-cfilter]') : null;
            if (!b) return;
            var key = b.getAttribute('data-cfilter');
            camState.filter = key;
            Array.prototype.forEach.call(bar.querySelectorAll('[data-cfilter]'), function (x) {
              x.classList.toggle('active', x.getAttribute('data-cfilter') === key);
            });
            applyPreviewFilter();
          });
        }
        buildFilterThumbs(bar);
      }
      var hint = document.querySelector('.cam-hint');
      var tbtn = document.getElementById('cam-type');
      function syncHint() {
        if (!hint) return;
        hint.style.display = (typeof camState !== 'undefined' && camState.type === 'video') ? '' : 'none';
      }
      if (tbtn) tbtn.addEventListener('click', function () { setTimeout(syncHint, 0); });
      syncHint();
      applyPreviewFilter();
    } catch (e) {}
  };

  // Photo capture with the chosen filter (canvas filter when supported, pixel fallback otherwise) + text/sticker.
  function applyManualFilter(ctx2, w, h, key) {
    var d = ctx2.getImageData(0, 0, w, h), px = d.data;
    for (var i = 0; i < px.length; i += 4) {
      var r = px[i], g = px[i + 1], b = px[i + 2], nr = r, ng = g, nb = b;
      if (key === 'bw') { var l = 0.299 * r + 0.587 * g + 0.114 * b; nr = ng = nb = l; }
      else if (key === 'warm') { nr = r * 1.18 + 12; ng = g * 1.05 + 6; nb = b * 0.82; }
      else if (key === 'cool') { nr = r * 0.88; ng = g * 1.02; nb = b * 1.22 + 10; }
      else if (key === 'vintage') {
        var sr = 0.393 * r + 0.769 * g + 0.189 * b, sg = 0.349 * r + 0.686 * g + 0.168 * b, sb = 0.272 * r + 0.534 * g + 0.131 * b;
        nr = (sr - 128) * 1.1 + 128; ng = (sg - 128) * 1.1 + 128; nb = (sb - 128) * 1.1 + 128;
      } else if (key === 'vivid') {
        var avg = (r + g + b) / 3;
        nr = (avg + (r - avg) * 1.7 - 128) * 1.1 + 128;
        ng = (avg + (g - avg) * 1.7 - 128) * 1.1 + 128;
        nb = (avg + (b - avg) * 1.7 - 128) * 1.1 + 128;
      }
      px[i] = Math.max(0, Math.min(255, nr));
      px[i + 1] = Math.max(0, Math.min(255, ng));
      px[i + 2] = Math.max(0, Math.min(255, nb));
    }
    ctx2.putImageData(d, 0, 0);
  }
  try { window.__novaApplyManualFilter = applyManualFilter; } catch (e) {}
  capturePhoto = function () {
    var video = document.getElementById ? document.getElementById('cam-video') : null;
    if (!video || !video.videoWidth) { toast(t('camDenied')); return; }
    var vw = video.videoWidth, vh = video.videoHeight;
    var scale = Math.min(1, 1080 / Math.max(vw, vh));
    var c = document.createElement('canvas');
    c.width = Math.round(vw * scale);
    c.height = Math.round(vh * scale);
    var ctx2 = c.getContext('2d');
    var key = (typeof camState !== 'undefined' && camState) ? camState.filter : 'none';
    var f = (typeof CAM_FILTERS !== 'undefined' && CAM_FILTERS[key]) ? CAM_FILTERS[key][0] : '';
    var usedCss = false;
    try { if (f) { ctx2.filter = f; usedCss = !!(ctx2.filter && ctx2.filter !== 'none'); } } catch (e) {}
    ctx2.drawImage(video, 0, 0, c.width, c.height);
    try { ctx2.filter = 'none'; } catch (e) {}
    if (f && !usedCss) { try { applyManualFilter(ctx2, c.width, c.height, key); } catch (e) {} }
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
    var fl = document.getElementById ? document.getElementById('cam-flash') : null;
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
  };

  // Language switch: fully re-render the app in the other language and confirm it in that language.
  toggleLang = function () {
    lang = (lang === 'mr') ? 'en' : 'mr';
    LS.set('lang', lang);
    try { document.documentElement.setAttribute('lang', lang); } catch (e) {}
    render();
    toast(lang === 'en' ? 'Language: English' : 'भाषा: मराठी');
  };
})();
