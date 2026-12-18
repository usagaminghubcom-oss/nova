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
    upload: svg('<path d="M12 21V9"/><path d="m7 13 5-5 5 5"/><path d="M4 3h16"/>'),
    more: svg('<circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/>'),
    reply: svg('<path d="M9 17H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6"/><path d="m13 14 4 4-4 4"/>')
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
        caption: p.caption || '', ts: p.ts || 0, isUser: true
      };
    });
    return mine.slice().reverse();
  }

  function rawFeedItems() {
    var items = [];
    userPosts().forEach(function (p) {
      items.push({
        id: p.id, user: p.username, username: p.username, mediaKey: p.mediaKey, kind: p.kind,
        caption: p.caption || '', ts: p.ts || 0, isReel: false,
        tags: p.tags || [], visibility: p.visibility || 'public', views: (p.views || []).length
      });
    });
    userReels().forEach(function (r) {
      items.push({
        id: r.id, user: r.username, username: r.username, mediaKey: r.mediaKey, kind: 'video',
        caption: r.caption || '', ts: r.ts || 0, isReel: true,
        tags: r.tags || [], visibility: r.visibility || 'public', views: (r.views || []).length
      });
    });
    items.sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });
    return items;
  }
  function allReels() {
    return rawFeedItems().filter(function (it) { return it.kind === 'video' && !hiddenForMe(it.username) && hiddenPostIds().indexOf(it.id) < 0 && canSeeItem(it, meName()); }).map(function (it) {
      return {
        id: it.id, user: it.username, username: it.username, displayName: it.username, mediaKey: it.mediaKey,
        kind: 'video', caption: it.caption, audio: { mr: 'ओरिजिनल ऑडिओ', en: 'Original audio' }, ts: it.ts,
        tags: it.tags || [], visibility: it.visibility || 'public', views: it.views || 0
      };
    });
  }
  function allFeed() {
    var viewer = meName();
    var hidden = hiddenPostIds();
    return rawFeedItems().filter(function (it) { return !hiddenForMe(it.username) && hidden.indexOf(it.id) < 0 && canSeeItem(it, viewer); });
  }
  function userContent(username) {
    var viewer = meName();
    return rawFeedItems().filter(function (it) { return it.username === username && canSeeItem(it, viewer); });
  }
  function canSeeItem(it, viewer) {
    if (!viewer) return false;
    if (it.username === viewer) return true;
    var vis = it.visibility || 'public';
    if (vis === 'public') return true;
    if (vis === 'followers') return followingOf(it.username).indexOf(viewer) >= 0;
    return false;
  }
  function viewsOf(id) {
    var all = userPosts().concat(userReels());
    for (var i = 0; i < all.length; i++) if (all[i].id === id) return (all[i].views || []).length;
    return 0;
  }
  function recordView(id) {
    var me = meName();
    if (!me || !id) return;
    ['posts', 'reels'].forEach(function (key) {
      var arr = LS.get(key, []);
      var hit = false;
      arr.forEach(function (x) {
        if (x.id === id) {
          hit = true;
          x.views = x.views || [];
          if (x.views.indexOf(me) < 0) x.views.push(me);
        }
      });
      if (hit) LS.set(key, arr);
    });
  }

  // ---------------- social graph, likes, saves, chat, notifications ----------------
  function meName() { var m = cu(); return m ? m.username : ''; }
  function followsMap() { return LS.get('follows', {}); }
  function followingOf(u) { var m = followsMap(); return (m[u] || []).slice(); }
  function followersOf(u) {
    var m = followsMap(), out = [];
    Object.keys(m).forEach(function (k) { if (k !== u && (m[k] || []).indexOf(u) >= 0) out.push(k); });
    return out;
  }
  function setFollowingOf(u, arr) { var m = followsMap(); m[u] = arr; LS.set('follows', m); }
  function followingSet() { return followingOf(meName()); }
  function blockedList(u) { var b = LS.get('blocked', {}); return b[u || meName()] || []; }
  function mutedList(u) { var b = LS.get('muted', {}); return b[u || meName()] || []; }
  function isBlockedByMe(u) { return blockedList().indexOf(u) >= 0; }
  function isMutedByMe(u) { return mutedList().indexOf(u) >= 0; }
  function hiddenForMe(u) { return isBlockedByMe(u) || isMutedByMe(u); }
  function hiddenPostIds() { return LS.get('hiddenPosts', {})[meName()] || []; }
  function hidePostForMe(id) {
    var m = LS.get('hiddenPosts', {}); var arr = (m[meName()] || []).slice();
    if (arr.indexOf(id) < 0) arr.push(id);
    m[meName()] = arr; LS.set('hiddenPosts', m);
  }
  function reportPostByMe(id) {
    var arr = LS.get('reports', []);
    arr.push({ id: id, by: meName(), ts: Date.now() });
    LS.set('reports', arr);
  }
  function toggleInList(key, me, u) {
    var all = LS.get(key, {}); var arr = (all[me] || []).slice(); var i = arr.indexOf(u);
    var on;
    if (i >= 0) { arr.splice(i, 1); on = false; } else { arr.push(u); on = true; }
    all[me] = arr; LS.set(key, all); return on;
  }

  function likesFor(id) { var m = LS.get('likesBy', {}); return m[id] || []; }
  function likedByMe(id) { return likesFor(id).indexOf(meName()) >= 0; }
  function commentsFor(id) { return LS.get('comments', {})[id] || []; }
  function itemOwner(id) {
    var ps = userPosts();
    for (var i = 0; i < ps.length; i++) if (ps[i].id === id) return ps[i].username;
    var rs = userReels();
    for (var j = 0; j < rs.length; j++) if (rs[j].id === id) return rs[j].username;
    var tx = userTexts();
    for (var k = 0; k < tx.length; k++) if (tx[k].id === id) return tx[k].username;
    return '';
  }
  function toggleLikeBy(id) {
    var m = LS.get('likesBy', {}); var arr = (m[id] || []).slice();
    var me = meName(); var i = arr.indexOf(me); var added = i < 0;
    if (added) arr.push(me); else arr.splice(i, 1);
    m[id] = arr; LS.set('likesBy', m);
    if (added) {
      var owner = itemOwner(id);
      if (owner && owner !== me) notify(owner, 'like', me, { postId: id });
    }
    return added;
  }

  function savedMap() { return LS.get('saved', {}); }
  function savedSet(u) { return savedMap()[u || meName()] || []; }
  function isSaved(id) { return savedSet().indexOf(id) >= 0; }
  function toggleSaved(id) {
    var m = savedMap(); var me = meName(); var arr = (m[me] || []).slice(); var i = arr.indexOf(id);
    var on;
    if (i >= 0) { arr.splice(i, 1); on = false; } else { arr.unshift(id); on = true; }
    m[me] = arr; LS.set('saved', m); return on;
  }

  // ---------------- text posts ----------------
  function userTexts() { return LS.get('texts', []); }
  function allTexts() {
    return userTexts().slice().filter(function (x) { return !hiddenForMe(x.username); })
      .sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });
  }
  function textById(id) {
    var tx = userTexts();
    for (var i = 0; i < tx.length; i++) if (tx[i].id === id) return tx[i];
    return null;
  }
  function textReplies(id) { return (LS.get('textReplies', {})[id]) || []; }
  function addTextReply(id, user, text) {
    var all = LS.get('textReplies', {}); all[id] = all[id] || [];
    all[id].push({ user: user, text: text, ts: Date.now() }); LS.set('textReplies', all);
  }

  // ---------------- messages data ----------------
  function chatKey(a, b) { return [a, b].sort().join('|'); }
  function chatMsgs(a, b) { return (LS.get('msgs', {})[chatKey(a, b)]) || []; }
  function pushMsg(from, to, text, mediaKey) {
    var m = LS.get('msgs', {}); var k = chatKey(from, to);
    m[k] = m[k] || [];
    m[k].push({ from: from, to: to, text: text, mediaKey: mediaKey || '', ts: Date.now(), read: false });
    LS.set('msgs', m);
  }
  function chatPartners(u) {
    var m = LS.get('msgs', {}), set = {};
    Object.keys(m).forEach(function (k) {
      if (!m[k] || !m[k].length) return;
      var parts = k.split('|');
      if (parts[0] === u && parts[1]) set[parts[1]] = true;
      else if (parts[1] === u && parts[0]) set[parts[0]] = true;
    });
    return Object.keys(set);
  }
  function unreadFrom(u, other) {
    return chatMsgs(u, other).filter(function (m) { return m.to === u && !m.read; }).length;
  }
  function unreadTotal(u) {
    var total = 0;
    chatPartners(u).forEach(function (o) { total += unreadFrom(u, o); });
    return total;
  }
  function markRead(u, other) {
    var all = LS.get('msgs', {}); var k = chatKey(u, other);
    (all[k] || []).forEach(function (m) { if (m.to === u) m.read = true; });
    LS.set('msgs', all);
  }

  // ---------------- notifications ----------------
  function notifPrefs(u) {
    var all = LS.get('notifPrefs', {});
    return all[u] || { likes: true, comments: true, follows: true, messages: true };
  }
  function notify(target, type, from, extra) {
    if (!target || target === from) return;
    var prefKey = type === 'follow' ? 'follows' : (type === 'comment' || type === 'reply' ? 'comments' : (type === 'like' ? 'likes' : 'messages'));
    if (notifPrefs(target)[prefKey] === false) return;
    var all = LS.get('notifs', {}); var list = all[target] || [];
    list.unshift({
      id: 'n' + Date.now() + Math.floor(Math.random() * 1000),
      type: type, from: from, text: (extra && extra.text) || '',
      postId: (extra && extra.postId) || '', ts: Date.now(), read: false
    });
    if (list.length > 80) list.length = 80;
    all[target] = list; LS.set('notifs', all);
  }
  function myNotifs() { return LS.get('notifs', {})[meName()] || []; }
  function unreadNotifs() { return myNotifs().filter(function (n) { return !n.read; }).length; }

  // ---------------- hashtags & text helpers ----------------
  function hashtagsOf(text) {
    var s = String(text || ''), out = [], seen = {}, re = /#([^\s#.,!?;:()"'<>]+)/g, m;
    while ((m = re.exec(s))) {
      var tag = m[1].toLowerCase();
      if (tag && !seen[tag]) { seen[tag] = true; out.push(tag); }
    }
    return out;
  }
  function linkify(text) {
    var s = String(text || '');
    var parts = s.split(/((?:^|\s)#[^\s#.,!?;:()"'<>]+)/);
    return parts.map(function (p) {
      var m = /^(\s?)#([^\s#.,!?;:()"'<>]+)$/.exec(p);
      if (m) return esc(m[1]) + '<button class="hashtag" data-hashtag="' + esc(m[2].toLowerCase()) + '">#' + esc(m[2]) + '</button>';
      return esc(p);
    }).join('');
  }
  function fmtShortTime(ts) {
    var d = new Date(ts || Date.now()), now = new Date();
    function p2(n) { return (n < 10 ? '0' : '') + n; }
    if (d.toDateString() === now.toDateString()) return p2(d.getHours()) + ':' + p2(d.getMinutes());
    return p2(d.getDate()) + '/' + p2(d.getMonth() + 1);
  }
  function initial(name) {
    return esc(String(name || '?').trim().charAt(0).toUpperCase());
  }

  function migrateData() {
    var s = session();
    if (!s) return;
    var old = LS.get('following', null);
    if (old && old.length) {
      var cur = followingOf(s.username);
      old.forEach(function (u) { if (cur.indexOf(u) < 0) cur.push(u); });
      setFollowingOf(s.username, cur);
    }
    if (old != null) LS.del('following');
    var on = LS.get('notif', null);
    if (on && typeof on.likes === 'boolean') {
      var all = LS.get('notifPrefs', {}); all[s.username] = on; LS.set('notifPrefs', all);
      LS.del('notif');
    }
  }

  var searchQuery = '';

  function personInfo(username) {
    if (username === 'nova') return { username: 'nova', name: 'Nova', img: null, bot: true };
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
  var tsize = LS.get('tsize', 'md');
  if (tsize !== 'sm' && tsize !== 'md' && tsize !== 'lg') tsize = 'md';
  var accent = LS.get('accent', 'pink');
  var ACCENTS = ['pink', 'purple', 'blue', 'green', 'orange'];
  if (ACCENTS.indexOf(accent) < 0) accent = 'pink';
  function applyTheme() {
    var eff = theme;
    if (theme === 'system') {
      eff = (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
    }
    document.documentElement.setAttribute('data-theme', eff);
    document.documentElement.setAttribute('data-tsize', tsize);
    document.documentElement.setAttribute('data-accent', accent);
    if (document.body) document.body.classList.toggle('dark-body', eff === 'dark');
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', eff === 'dark' ? '#0f0f14' : '#ffffff');
  }
  function setTsize(v) {
    if (v !== 'sm' && v !== 'md' && v !== 'lg') return;
    tsize = v; LS.set('tsize', v); applyTheme();
  }
  function setAccent(v) {
    if (ACCENTS.indexOf(v) < 0) return;
    accent = v; LS.set('accent', v); applyTheme();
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
      '<button class="btn-grad" id="cf-yes">' + esc(t(yesLabel)) + '</button>' +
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
    function item(route, icon, label, key, badge) {
      return '<button class="bn-item ' + (active === key ? 'active' : '') + '" data-nav="' + route + '">' +
        icon + (badge ? '<span class="bn-badge">' + (badge > 9 ? '9+' : badge) + '</span>' : '') +
        (label ? '<span class="bn-label">' + label + '</span>' : '') + '</button>';
    }
    return '<nav class="bottom-nav">' +
      item('#/home', I.home, t('home'), 'home') +
      item('#/search', I.search, t('search'), 'search') +
      '<button class="bn-item" data-plus="1"><span class="bn-plus">' + I.plus + '</span></button>' +
      item('#/reels', I.reels, t('reels'), 'reels') +
      item('#/profile', I.profile, t('profile'), 'profile') +
      '</nav>';
  }

  // ---------------- create sheet (+) ----------------
  function pickMedia(accept, mode) {
    var inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = accept;
    inp.style.display = 'none';
    inp.addEventListener('change', function () {
      var f = inp.files && inp.files[0];
      try { inp.remove(); } catch (e) {}
      if (f) acceptPickedFile(f, mode);
    });
    document.body.appendChild(inp);
    inp.click();
  }
  function openPlusSheet() {
    function opt(kind, icon, label, sub) {
      return '<button class="plus-opt" data-plus-opt="' + kind + '">' +
        '<span class="set-ico" style="background:var(--accent2)">' + icon + '</span>' +
        '<span class="set-txt"><span class="set-name">' + esc(label) + '</span><span class="set-sub">' + esc(sub) + '</span></span>' +
        '<span class="set-right">' + I.chevron + '</span></button>';
    }
    openSheet(
      '<div class="sheet-handle"></div><h3>' + esc(t('chooseCreate')) + '</h3>' +
      '<div class="plus-opts">' +
      opt('post', I.image, t('post'), t('postOptionSub')) +
      opt('story', I.sparkle, t('story'), t('storyOptionSub')) +
      opt('reel', I.reels, t('reel'), t('reelOptionSub')) +
      opt('live', I.play, t('live'), t('liveOptionSub')) +
      opt('video', I.upload, t('videoUpload'), t('videoOptionSub')) +
      opt('poem', I.edit, t('poem'), t('poemSub')) +
      '</div>'
    );
    $$('.plus-opt').forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.getAttribute('data-plus-opt');
        closeSheet();
        if (k === 'live') { go('#/live'); return; }
        if (k === 'poem') { go('#/poem'); return; }
        if (k === 'post') pickMedia('image/*,video/*', 'post');
        else if (k === 'story') pickMedia('image/*,video/*', 'story');
        else if (k === 'reel') pickMedia('video/*', 'reel');
        else pickMedia('video/*', 'post');
      });
    });
  }

  // ---------------- poem ----------------
  function renderPoem() {
    var me = cu();
    if (!me) { go('#/login'); return; }
    var app = $('#app');
    app.innerHTML =
      subBar(t('poem'), '#/home') +
      '<main class="screen"><div style="padding:14px 16px 24px">' +
      '<div class="field"><input class="input" id="poem-title" placeholder="' + esc(t('poemTitlePh')) + '"></div>' +
      '<div class="field"><textarea class="input" id="poem-text" rows="8" placeholder="' + esc(t('poemPlaceholder')) + '"></textarea></div>' +
      '<div class="err" id="poem-err"></div>' +
      '<div class="create-actions">' +
      '<button class="btn-outline" id="poem-recite">' + esc(t('poemRecite')) + '</button>' +
      '<button class="btn-grad" id="poem-post">' + esc(t('poemPost')) + '</button>' +
      '</div></div></main>';
    var speaking = false;
    $('#poem-recite').addEventListener('click', function () {
      var txt = (($('#poem-title').value || '').trim() + '\n' + ($('#poem-text').value || '').trim()).trim();
      if (!txt) { toast(t('poemEmpty')); return; }
      if (typeof window.speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') { toast(t('poemNoVoice')); return; }
      if (speaking) { try { window.speechSynthesis.cancel(); } catch (e) {} speaking = false; return; }
      try {
        window.speechSynthesis.cancel();
        var u = new SpeechSynthesisUtterance(txt);
        u.lang = lang === 'mr' ? 'mr-IN' : 'en-IN';
        u.onend = function () { speaking = false; };
        speaking = true;
        window.speechSynthesis.speak(u);
      } catch (e) { speaking = false; toast(t('poemNoVoice')); }
    });
    $('#poem-post').addEventListener('click', function () {
      var title = ($('#poem-title').value || '').trim();
      var body = ($('#poem-text').value || '').trim();
      if (!body) { $('#poem-err').textContent = t('poemEmpty'); return; }
      var full = (title ? title + '\n' : '') + body + '\n— ' + t('poem') + ' #कविता';
      var tx = userTexts();
      tx.push({ id: 'tx' + Date.now(), username: me.username, text: full, ts: Date.now() });
      LS.set('texts', tx);
      toast(t('poemPosted'));
      go('#/texts');
    });
  }

  // ---------------- post 3-dot menu ----------------
  function postShareLink(id) {
    var base = (location.origin || '') + (location.pathname || '');
    if (!base || base === 'null') base = 'https://usagaminghubcom-oss.github.io/nova/';
    if (base.charAt(base.length - 1) !== '/') base += '/';
    return base + '#/post/' + encodeURIComponent(id);
  }
  function openPostMenu(id) {
    openSheet(
      '<div class="sheet-handle"></div>' +
      '<div class="menu-list">' +
      '<button class="menu-row" id="pm-report">' + I.shield + '<span>' + esc(t('reportPost')) + '</span></button>' +
      '<button class="menu-row" id="pm-hide">' + I.eyeOff + '<span>' + esc(t('hidePost')) + '</span></button>' +
      '<button class="menu-row" id="pm-copy">' + I.copy + '<span>' + esc(t('copyLink')) + '</span></button>' +
      '</div>'
    );
    $('#pm-report').addEventListener('click', function () {
      reportPostByMe(id); closeSheet(); toast(t('reportedToast'));
    });
    $('#pm-hide').addEventListener('click', function () {
      hidePostForMe(id); closeSheet(); toast(t('hiddenToast')); render();
    });
    $('#pm-copy').addEventListener('click', function () {
      copyText(postShareLink(id)); closeSheet(); toast(t('copied'));
    });
  }

  // ---------------- splash & welcome ----------------
  function showSplash() {
    var app = $('#app');
    if (!app) return;
    app.innerHTML =
      '<div class="splash" id="splash">' +
      '<img class="splash-logo" src="img/logo.svg" alt="Nova">' +
      '<div class="splash-name">Nova</div>' +
      '<div class="splash-bar"><span></span></div>' +
      '<div class="splash-load">' + esc(t('splashLoading')) + '</div>' +
      '</div>';
  }
  function renderWelcome() {
    var app = $('#app');
    app.innerHTML =
      '<div class="welcome">' +
      '<button class="lang-pill" id="welcome-lang">' + (lang === 'mr' ? 'भाषा: मराठी' : 'Language: English') + '</button>' +
      '<img class="welcome-logo" src="img/logo.svg" alt="Nova">' +
      '<h1 class="welcome-title">' + esc(t('welcomeTitle')) + '</h1>' +
      '<p class="welcome-sub">' + esc(t('tagline')) + '</p>' +
      '<div class="welcome-actions">' +
      '<button class="btn-grad" data-nav="#/signup">' + esc(t('createAccount')) + '</button>' +
      '<button class="btn-outline" data-nav="#/login">' + esc(t('loginNow')) + '</button>' +
      '</div>' +
      '</div>';
    var lb = $('#welcome-lang');
    if (lb) lb.addEventListener('click', toggleLang);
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
    var views = p.views != null ? p.views : viewsOf(p.id);
    return '<button class="post-card" data-post="' + p.id + '">' + media +
      '<span class="post-grad"></span>' +
      '<span class="post-meta"><span class="post-user">' + esc(name) + '</span>' +
      '<span class="post-likes">' + I.heart + fmt(likesFor(p.id).length) + ' ' + I.eye + fmt(views) + '</span></span></button>';
  }

  function feedCard(p) {
    var uname = p.username || p.user || '';
    var info = personInfo(uname);
    var liked = likedByMe(p.id);
    var savedOn = isSaved(p.id);
    var media;
    if (p.mediaKey) {
      media = p.kind === 'video'
        ? '<video data-media="' + p.mediaKey + '" muted playsinline loop preload="metadata"></video>'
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
  }

