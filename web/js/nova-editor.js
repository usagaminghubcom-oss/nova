/* Nova photo editor + song search (18 Dec 2026): crop, rotate, flip, brightness, filters, text, stickers, draw,
   and an online song search that opens results in the browser. Loaded after nova-fix.js. */
'use strict';

(function () {
  // ---------- photo editor: crop, rotate, filters, text, stickers, draw (after a photo is taken or picked) ----------
  function tx(mr, en) { return lang === 'en' ? en : mr; }
  var edTool = 'crop';
  var edImgUrl = '';
  var edImg = null;
  var edLoading = false;
  var edDrawStroke = null;

  function edState() {
    var pc = pendingCapture;
    if (!pc.edit) {
      pc.edit = { rotate: 0, ratio: 0, flip: false, bright: 1, filter: 'none', text: '', stickers: [], strokes: [], color: '#ffffff' };
    }
    return pc.edit;
  }
  function edRotateCanvas(src, deg) {
    if (!deg) return src;
    var c = document.createElement('canvas');
    var swap = (deg % 180) !== 0;
    c.width = swap ? src.height : src.width;
    c.height = swap ? src.width : src.height;
    var x = c.getContext('2d');
    x.translate(c.width / 2, c.height / 2);
    x.rotate(deg * Math.PI / 180);
    x.drawImage(src, -src.width / 2, -src.height / 2);
    return c;
  }
  function edCropCanvas(src, ratio) {
    if (!ratio) return src;
    var w = src.width, h = src.height, cw = w, ch = h;
    if (w / h > ratio) cw = Math.round(h * ratio); else ch = Math.round(w / ratio);
    var c = document.createElement('canvas');
    c.width = cw; c.height = ch;
    c.getContext('2d').drawImage(src, Math.round((w - cw) / 2), Math.round((h - ch) / 2), cw, ch, 0, 0, cw, ch);
    return c;
  }
  function edCompose(maxDim) {
    var pc = pendingCapture;
    var ed = edState();
    var img = edImg;
    if (!img || !img.naturalWidth) return null;
    var base = document.createElement('canvas');
    base.width = img.naturalWidth; base.height = img.naturalHeight;
    base.getContext('2d').drawImage(img, 0, 0);
    var c = edRotateCanvas(base, ed.rotate || 0);
    if (ed.flip) {
      var fc = document.createElement('canvas');
      fc.width = c.width; fc.height = c.height;
      var fx = fc.getContext('2d');
      fx.translate(c.width, 0); fx.scale(-1, 1); fx.drawImage(c, 0, 0);
      c = fc;
    }
    c = edCropCanvas(c, ed.ratio || 0);
    var scale = Math.min(1, maxDim / Math.max(c.width, c.height));
    var out = document.createElement('canvas');
    out.width = Math.max(1, Math.round(c.width * scale));
    out.height = Math.max(1, Math.round(c.height * scale));
    var ox = out.getContext('2d');
    var f = (typeof CAM_FILTERS !== 'undefined' && CAM_FILTERS[ed.filter]) ? CAM_FILTERS[ed.filter][0] : '';
    var bright = Number(ed.bright) || 1;
    var fullF = (f ? f + ' ' : '') + (bright !== 1 ? 'brightness(' + bright + ')' : '');
    fullF = fullF.replace(/^\s+|\s+$/g, '');
    var usedCss = false;
    try { if (fullF) { ox.filter = fullF; usedCss = !!(ox.filter && ox.filter !== 'none'); } } catch (e) {}
    ox.drawImage(c, 0, 0, out.width, out.height);
    try { ox.filter = 'none'; } catch (e) {}
    if (fullF && !usedCss) {
      try { if (f) ((window && window.__novaApplyManualFilter) ? window.__novaApplyManualFilter(ox, out.width, out.height, ed.filter) : null); } catch (e) {}
      if (bright !== 1) {
        try {
          var bd = ox.getImageData(0, 0, out.width, out.height), bp = bd.data;
          for (var bi = 0; bi < bp.length; bi += 4) {
            bp[bi] = Math.max(0, Math.min(255, bp[bi] * bright));
            bp[bi + 1] = Math.max(0, Math.min(255, bp[bi + 1] * bright));
            bp[bi + 2] = Math.max(0, Math.min(255, bp[bi + 2] * bright));
          }
          ox.putImageData(bd, 0, 0);
        } catch (e) {}
      }
    }
    // strokes
    ox.lineCap = 'round'; ox.lineJoin = 'round';
    (ed.strokes || []).forEach(function (st) {
      if (!st.pts || st.pts.length < 2) return;
      ox.strokeStyle = st.color || '#ffffff';
      ox.lineWidth = Math.max(2, (st.w || 0.007) * out.width);
      ox.beginPath();
      st.pts.forEach(function (p, i) {
        var x = p[0] * out.width, y = p[1] * out.height;
        if (i === 0) ox.moveTo(x, y); else ox.lineTo(x, y);
      });
      ox.stroke();
    });
    // stickers
    (ed.stickers || []).forEach(function (s2) {
      ox.font = Math.round(out.width * (s2.size || 0.28)) + 'px sans-serif';
      ox.textAlign = 'center'; ox.textBaseline = 'middle';
      ox.fillText(s2.emoji, s2.x * out.width, s2.y * out.height);
    });
    // text near the bottom, like the camera's write-on-photo
    if (ed.text) {
      ox.font = 'bold ' + Math.round(out.width / 14) + 'px sans-serif';
      ox.textAlign = 'center'; ox.textBaseline = 'alphabetic';
      ox.fillStyle = '#fff';
      ox.strokeStyle = 'rgba(0,0,0,.7)';
      ox.lineWidth = Math.max(3, out.width / 170);
      var maxW = out.width * 0.88;
      var tx2 = String(ed.text);
      while (tx2.length > 1 && ox.measureText(tx2).width > maxW) { tx2 = tx2.slice(0, -1); }
      ox.strokeText(tx2, out.width / 2, out.height * 0.86);
      ox.fillText(tx2, out.width / 2, out.height * 0.86);
    }
    return out;
  }
  function edRedraw() {
    var cv = document.getElementById ? document.getElementById('ed-canvas') : null;
    if (!cv) return;
    var out = edCompose(720);
    if (!out) return;
    cv.width = out.width; cv.height = out.height;
    var cx = cv.getContext('2d');
    cx.clearRect(0, 0, cv.width, cv.height);
    cx.drawImage(out, 0, 0);
  }
  function edPanelHtml() {
    var ed = edState();
    var cur = edTool;
    if (cur === 'crop') {
      var ratios = [[0, tx('मूळ', 'Original')], [1, '1:1'], [0.8, '4:5'], [16 / 9, '16:9']];
      return '<div class="group-title" style="padding:0 0 6px">' + esc(tx('आकार क्रॉप करा', 'Crop shape')) + '</div>' +
        '<div class="chips">' + ratios.map(function (r) {
          return '<button class="chip ' + ((ed.ratio || 0) === r[0] ? 'active' : '') + '" data-ed-ratio="' + r[0] + '">' + esc(r[1]) + '</button>';
        }).join('') + '</div>';
    }
    if (cur === 'rotate') {
      return '<div class="chips"><button class="chip active" id="ed-rot-btn">' + esc(tx('९०° फिरवा', 'Rotate 90°')) + '</button>' +
        '<button class="chip ' + (ed.flip ? 'active' : '') + '" id="ed-flip-btn">' + esc(tx('आरसा (उलट)', 'Flip')) + '</button>' +
        '<span class="person-sub" style="align-self:center">' + esc(String(ed.rotate || 0) + '°') + '</span></div>';
    }
    if (cur === 'filter') {
      var fkeys = ['none', 'warm', 'cool', 'bw', 'vintage', 'vivid'];
      return '<div class="chips">' + fkeys.map(function (k) {
        return '<button class="chip ' + ((ed.filter || 'none') === k ? 'active' : '') + '" data-ed-filter="' + k + '">' + esc(t('filter' + k.charAt(0).toUpperCase() + k.slice(1))) + '</button>';
      }).join('') + '</div>' +
        '<div class="group-title" style="padding:8px 0 4px">' + esc(tx('उजाळा', 'Brightness')) + '</div>' +
        '<input type="range" id="ed-bright" min="0.6" max="1.5" step="0.05" value="' + esc(String(ed.bright || 1)) + '" style="width:100%">';
    }
    if (cur === 'text') {
      return '<div class="field" style="margin:0"><input class="input" id="ed-text-inp" placeholder="' + esc(tx('फोटोवर लिहा...', 'Write on the photo...')) + '" value="' + esc(ed.text || '') + '"></div>';
    }
    if (cur === 'sticker') {
      return '<div class="chips" style="padding-bottom:4px">' + CAM_STICKERS.map(function (s2) {
        return '<button class="chip" data-ed-sticker="' + s2 + '" style="font-size:20px;padding:4px 10px">' + s2 + '</button>';
      }).join('') + '</div>' +
        ((ed.stickers || []).length ? '<button class="btn-soft" id="ed-sticker-clear" style="margin-top:4px">' + esc(tx('स्टिकर काढा', 'Remove stickers')) + '</button>' : '');
    }
    if (cur === 'draw') {
      var cols = [['#ffffff', 'पांढरा', 'White'], ['#111111', 'काळा', 'Black'], ['#ff3b6b', 'लाल', 'Red'], ['#ffd400', 'पिवळा', 'Yellow']];
      return '<div class="group-title" style="padding:0 0 6px">' + esc(tx('फोटोवर बोटाने रेखाटा', 'Draw on the photo with your finger')) + '</div>' +
        '<div class="chips">' + cols.map(function (c) {
          return '<button class="chip ' + ((ed.color || '#ffffff') === c[0] ? 'active' : '') + '" data-ed-color="' + c[0] + '"><span class="accent-dot" style="background:' + c[0] + '"></span> ' + esc(tx(c[1], c[2])) + '</button>';
        }).join('') + '</div>' +
        ((ed.strokes || []).length ? '<button class="btn-soft" id="ed-draw-clear" style="margin-top:6px">' + esc(tx('रेखा मिटवा', 'Clear drawing')) + '</button>' : '');
    }
    return '';
  }
  function edDrawPanel() {
    var box = document.getElementById ? document.getElementById('ed-panel') : null;
    if (!box) return;
    box.innerHTML = edPanelHtml();
    var ed = edState();
    Array.prototype.forEach.call(box.querySelectorAll('[data-ed-ratio]'), function (b) {
      b.addEventListener('click', function () { ed.ratio = Number(b.getAttribute('data-ed-ratio')) || 0; edDrawPanel(); edRedraw(); });
    });
    var rb = document.getElementById('ed-rot-btn');
    if (rb) rb.addEventListener('click', function () { ed.rotate = ((ed.rotate || 0) + 90) % 360; edDrawPanel(); edRedraw(); });
    var fb = document.getElementById('ed-flip-btn');
    if (fb) fb.addEventListener('click', function () { ed.flip = !ed.flip; edDrawPanel(); edRedraw(); });
    var br = document.getElementById('ed-bright');
    if (br) br.addEventListener('input', function () { ed.bright = Number(br.value) || 1; edRedraw(); });
    Array.prototype.forEach.call(box.querySelectorAll('[data-ed-filter]'), function (b) {
      b.addEventListener('click', function () { ed.filter = b.getAttribute('data-ed-filter'); edDrawPanel(); edRedraw(); });
    });
    var tin = document.getElementById('ed-text-inp');
    if (tin) tin.addEventListener('input', function () { ed.text = tin.value || ''; edRedraw(); });
    Array.prototype.forEach.call(box.querySelectorAll('[data-ed-sticker]'), function (b) {
      b.addEventListener('click', function () {
        ed.stickers = ed.stickers || [];
        var n = ed.stickers.length;
        ed.stickers.push({ emoji: b.getAttribute('data-ed-sticker'), x: 0.5 + ((n % 3) - 1) * 0.18, y: 0.36 + (n % 2) * 0.12, size: 0.26 });
        edDrawPanel(); edRedraw();
      });
    });
    var sc = document.getElementById('ed-sticker-clear');
    if (sc) sc.addEventListener('click', function () { ed.stickers = []; edDrawPanel(); edRedraw(); });
    Array.prototype.forEach.call(box.querySelectorAll('[data-ed-color]'), function (b) {
      b.addEventListener('click', function () { ed.color = b.getAttribute('data-ed-color'); edDrawPanel(); });
    });
    var dc = document.getElementById('ed-draw-clear');
    if (dc) dc.addEventListener('click', function () { ed.strokes = []; edDrawPanel(); edRedraw(); });
  }
  function renderPhotoEditor() {
    var pc = pendingCapture;
    var app = $('#app');
    if (!app || !pc) return;
    edState();
    edImgUrl = '';
    edImg = null;
    edLoading = false;
    edDrawStroke = null;
    app.innerHTML =
      subBar(tx('फोटो एडिट करा', 'Edit photo'), '#/camera') +
      '<main class="screen" style="overflow-y:auto">' +
      '<div style="padding:10px 12px 6px;background:#000;display:flex;justify-content:center">' +
      '<canvas id="ed-canvas" style="max-width:100%;max-height:46vh;border-radius:12px;background:#111;touch-action:none"></canvas>' +
      '</div>' +
      '<div class="chips" id="ed-tools" style="padding:8px 12px 2px;overflow-x:auto">' +
      [['crop', tx('क्रॉप', 'Crop')], ['rotate', tx('फिरवा', 'Rotate')], ['filter', tx('फिल्टर', 'Filter')], ['text', tx('मजकूर', 'Text')], ['sticker', tx('स्टिकर', 'Sticker')], ['draw', tx('रेखा', 'Draw')]].map(function (x) {
        return '<button class="chip ' + (edTool === x[0] ? 'active' : '') + '" data-ed-tool="' + x[0] + '">' + esc(x[1]) + '</button>';
      }).join('') +
      '</div>' +
      '<div id="ed-panel" style="padding:8px 12px"></div>' +
      '<div class="create-actions" style="padding:10px 14px 18px">' +
      '<button class="btn-outline" id="ed-cancel">' + esc(tx('रद्द', 'Cancel')) + '</button>' +
      '<button class="btn-grad" id="ed-next">' + esc(tx('पुढे जा', 'Next')) + '</button>' +
      '</div></main>';

    Array.prototype.forEach.call(document.querySelectorAll('[data-ed-tool]'), function (b) {
      b.addEventListener('click', function () {
        edTool = b.getAttribute('data-ed-tool');
        Array.prototype.forEach.call(document.querySelectorAll('[data-ed-tool]'), function (x) { x.classList.toggle('active', x === b); });
        edDrawPanel();
      });
    });

    var cv = document.getElementById('ed-canvas');
    if (cv) {
      function pt(ev) {
        var r = cv.getBoundingClientRect();
        var cx = ev.touches && ev.touches[0] ? ev.touches[0].clientX : ev.clientX;
        var cy = ev.touches && ev.touches[0] ? ev.touches[0].clientY : ev.clientY;
        return [Math.max(0, Math.min(1, (cx - r.left) / r.width)), Math.max(0, Math.min(1, (cy - r.top) / r.height))];
      }
      function down(ev) {
        if (edTool !== 'draw') return;
        ev.preventDefault();
        var ed = edState();
        edDrawStroke = { color: ed.color || '#ffffff', w: 0.007, pts: [pt(ev)] };
        ed.strokes = ed.strokes || [];
        ed.strokes.push(edDrawStroke);
      }
      function move(ev) {
        if (!edDrawStroke) return;
        ev.preventDefault();
        edDrawStroke.pts.push(pt(ev));
        edRedraw();
      }
      function up() {
        if (!edDrawStroke) return;
        edDrawStroke = null;
        edDrawPanel();
      }
      cv.addEventListener('mousedown', down);
      cv.addEventListener('mousemove', move);
      window.addEventListener('mouseup', up);
      cv.addEventListener('touchstart', down, { passive: false });
      cv.addEventListener('touchmove', move, { passive: false });
      cv.addEventListener('touchend', up);
      cv.addEventListener('touchcancel', up);
    }

    var cancelBtn = document.getElementById('ed-cancel');
    if (cancelBtn) cancelBtn.addEventListener('click', function () {
      if (pendingCapture && pendingCapture.url) { try { URL.revokeObjectURL(pendingCapture.url); } catch (e) {} }
      pendingCapture = null;
      go('#/camera');
    });
    var nextBtn = document.getElementById('ed-next');
    if (nextBtn) nextBtn.addEventListener('click', function () {
      if (!edImg) { toast(tx('फोटो लोड होत आहे', 'Photo is loading')); return; }
      var out = edCompose(1600);
      if (!out) return;
      nextBtn.disabled = true;
      out.toBlob(function (blob) {
        if (!blob) { nextBtn.disabled = false; return; }
        if (pendingCapture && pendingCapture.url) { try { URL.revokeObjectURL(pendingCapture.url); } catch (e) {} }
        pendingCapture.blob = blob;
        pendingCapture.url = URL.createObjectURL(blob);
        pendingCapture.edited = true;
        _renderCreate();
      }, 'image/jpeg', 0.9);
    });

    edDrawPanel();
    edLoading = true;
    var img = new Image();
    img.onload = function () {
      edLoading = false;
      edImg = img;
      edRedraw();
    };
    img.onerror = function () { edLoading = false; toast(tx('फोटो उघडली नाही', "Couldn't open the photo")); };
    img.src = pc.url;
  }

  // Photos get the editor screen before the caption/share step; videos keep the old create screen.
  var _renderCreate = renderCreate;
  renderCreate = function () {
    if (pendingCapture && pendingCapture.kind === 'image' && !pendingCapture.edited) {
      renderPhotoEditor();
      return;
    }
    _renderCreate();
  };
  // ---------- song search: opens online search results in the browser (no server to stream inside the app) ----------
  function openMusicSheet() {
    openSheet(
      '<div class="sheet-handle"></div><h3>' + esc(tx('गाणी शोधा', 'Search songs')) + '</h3>' +
      '<div class="search-bar" style="margin:8px 0">' + I.search + '<input id="music-q" placeholder="' + esc(tx('गाण्याचं नाव लिहा...', 'Type a song name...')) + '" autocomplete="off"></div>' +
      '<button class="btn-grad" id="music-go" style="width:100%">' + esc(tx('शोधा आणि ऐका', 'Search and listen')) + '</button>' +
      '<div class="chips" style="padding:10px 0 4px;flex-wrap:wrap">' +
      [['मराठी गाणी', 'Marathi songs'], ['हिंदी गाणी', 'Hindi songs'], ['भक्ती गाणी', 'Devotional songs'], ['नवीन गाणी', 'New songs']].map(function (x) {
        return '<button class="chip" data-musicq="' + esc(lang === 'en' ? x[1] : x[0]) + '">' + esc(tx(x[0], x[1])) + '</button>';
      }).join('') + '</div>' +
      '<p class="person-sub" style="margin:8px 2px 4px">' + esc(tx(
        'गाणी YouTube वर उघडतील आणि तिथे ऐकता येतील. ॲपच्या आत थेट प्ले करण्यासाठी ऑनलाइन सर्व्हर लागेल (सध्या ॲप ऑफलाइन आहे). आवडलं तर तिथूनच YouTube च्या सेव्ह/डाउनलोड पर्यायाने ठेवता येईल.',
        'Songs open on YouTube where you can listen. Playing directly inside the app needs an online server (the app is offline for now). If you like a song, save or download it from YouTube there.'
      )) + '</p>'
    );
    function musicSearch(q) {
      q = String(q || '').trim();
      if (!q) { toast(tx('गाण्याचं नाव लिहा', 'Type a song name')); return; }
      var url = 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q);
      var opened = null;
      try { opened = window.open(url, '_blank'); } catch (e) {}
      if (!opened) {
        try {
          var a = document.createElement('a');
          a.href = url; a.target = '_blank'; a.rel = 'noopener';
          document.body.appendChild(a); a.click(); a.remove();
        } catch (e2) { toast(tx('लिंक उघडली नाही', "Couldn't open the link")); }
      }
    }
    var go2 = document.getElementById('music-go');
    var inp = document.getElementById('music-q');
    if (go2) go2.addEventListener('click', function () { musicSearch(inp ? inp.value : ''); });
    if (inp) inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') musicSearch(inp.value); });
    Array.prototype.forEach.call(document.querySelectorAll('[data-musicq]'), function (b) {
      b.addEventListener('click', function () { musicSearch(b.getAttribute('data-musicq')); });
    });
  }
  var _openPlusSheet = openPlusSheet;
  openPlusSheet = function () {
    _openPlusSheet();
    try {
      if (!document.querySelector || !document.createElement) return;
      var box = document.querySelector('.plus-opts');
      if (!box || document.getElementById('plus-music')) return;
      var b = document.createElement('button');
      b.className = 'plus-opt';
      b.id = 'plus-music';
      b.innerHTML = '<span class="set-ico" style="background:#8b3dff">' + I.play + '</span>' +
        '<span class="set-txt"><span class="set-name">' + esc(tx('गाणी शोधा', 'Search songs')) + '</span>' +
        '<span class="set-sub">' + esc(tx('ऑनलाइन गाणं शोधा आणि ऐका', 'Find a song online and listen')) + '</span></span>' +
        '<span class="set-right">' + I.chevron + '</span>';
      b.addEventListener('click', function () { closeSheet(); openMusicSheet(); });
      box.appendChild(b);
    } catch (e) {}
  };
})();
