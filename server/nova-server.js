#!/usr/bin/env node
'use strict';
/**
 * Nova phone server: one file, no dependencies. Node.js 16+.
 *
 * Run (from the repo root):
 *   node server/nova-server.js            # port 8080
 *   node server/nova-server.js --port 9000
 *   PORT=9000 node server/nova-server.js
 *
 * What it does:
 *   - serves the Nova web app from ../web/ (so the same address opens the app)
 *   - a tiny JSON API for accounts, posts, follows, comments and likes,
 *     stored in data.json next to this file (override with NOVA_DATA=/path/data.json)
 *   - media (photos/videos) uploaded to a media/ folder next to data.json
 *   - prints http://localhost:<port> and the Wi-Fi (LAN) address for friends' phones
 *
 * API (JSON unless noted; auth = request header "Authorization: Bearer <token>"):
 *   GET    /api/health
 *   POST   /api/signup                 {username, password, name?, private?} -> {token, user}
 *   POST   /api/login                  {username, password} -> {token, user}
 *   POST   /api/logout                 (auth)
 *   GET    /api/me                     (auth) -> {user, counts}
 *   PATCH  /api/me                     (auth) {name?, bio?, link?, private?, photo?} -> {user}
 *   GET    /api/users/:username        -> {user, counts, isFollowing}
 *   POST   /api/users/:username/follow (auth) -> {following:true, followers}
 *   DELETE /api/users/:username/follow (auth) -> {following:false, followers}
 *   GET    /api/users/:username/followers | /following -> {users:[...]}
 *   GET    /api/posts?limit=50&user=:username   (auth optional; private/followers posts filtered)
 *   POST   /api/posts                  (auth) {kind:"photo"|"video"|"text", caption?, media?, visibility?, tags?}
 *   GET    /api/posts/:id
 *   DELETE /api/posts/:id              (auth, author only)
 *   POST   /api/posts/:id/like         (auth) -> {liked:true, likes}
 *   DELETE /api/posts/:id/like         (auth) -> {liked:false, likes}
 *   POST   /api/posts/:id/view         (auth) -> {views}
 *   GET    /api/posts/:id/comments     -> {comments:[...]}
 *   POST   /api/posts/:id/comments     (auth) {text} -> {comment}
 *   DELETE /api/posts/:id/comments/:cid (auth, comment author or post owner)
 *   POST   /api/media                  (auth) raw body, Content-Type image/* or video/* -> {id, url, type, size}
 *   GET    /media/:id                  -> the uploaded file (supports Range, for video seeking)
 *
 * Limits (honest): the server runs only while this phone is on, Termux stays
 * alive and the network is up. The LAN address works only on the same Wi-Fi;
 * outside access needs a tunnel. It speaks plain http, not https.
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');

// ---------------------------------------------------------------- config
function argValue(name) {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : null;
}
const PORT = Number(argValue('--port') || process.env.PORT || 8080);
const ROOT = path.resolve(__dirname, '..');
const WEB_DIR = path.resolve(process.env.NOVA_WEB || path.join(ROOT, 'web'));
const DATA_FILE = path.resolve(process.env.NOVA_DATA || path.join(__dirname, 'data.json'));
const MEDIA_DIR = path.resolve(process.env.NOVA_MEDIA || path.join(path.dirname(DATA_FILE), 'media'));
const MAX_JSON = 1024 * 1024; // 1 MB for JSON requests
const MAX_MEDIA = Number(process.env.NOVA_MAX_MEDIA || 250 * 1024 * 1024); // 250 MB per upload
const SESSION_DAYS = 90;
const EXT_BY_TYPE = {
  'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif',
  'video/mp4': '.mp4', 'video/webm': '.webm', 'video/quicktime': '.mov', 'video/x-m4v': '.m4v'
};
const ALL_EXTS = ['.jpg', '.png', '.webp', '.gif', '.mp4', '.webm', '.mov', '.m4v', '.bin'];

// ---------------------------------------------------------------- data file
const EMPTY = { version: 1, users: {}, sessions: {}, posts: [], follows: {}, comments: {}, likesBy: {}, media: {} };

function loadData() {
  try {
    if (!fs.existsSync(DATA_FILE)) return JSON.parse(JSON.stringify(EMPTY));
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    const d = JSON.parse(raw);
    for (const k of Object.keys(EMPTY)) {
      if (d[k] == null || typeof d[k] !== typeof EMPTY[k] || Array.isArray(EMPTY[k]) !== Array.isArray(d[k])) {
        d[k] = JSON.parse(JSON.stringify(EMPTY[k]));
      }
    }
    return d;
  } catch (e) {
    // keep the broken file aside instead of crashing or losing it
    try {
      const bad = DATA_FILE + '.broken-' + Date.now();
      fs.renameSync(DATA_FILE, bad);
      console.log('data.json could not be read; moved it to ' + path.basename(bad) + ' and started fresh.');
    } catch (_) {}
    return JSON.parse(JSON.stringify(EMPTY));
  }
}

let data = loadData();

function save() {
  const tmp = DATA_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(data, null, 1));
  fs.renameSync(tmp, DATA_FILE);
}

function uid(prefix) {
  return prefix + '_' + Date.now().toString(36) + crypto.randomBytes(4).toString('hex');
}

// ---------------------------------------------------------------- auth helpers
function hashPassword(pw) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(String(pw), salt, 32).toString('hex');
  return 'scrypt$' + salt + '$' + hash;
}
function checkPassword(pw, stored) {
  try {
    const parts = String(stored).split('$');
    if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
    const a = Buffer.from(parts[2], 'hex');
    const b = crypto.scryptSync(String(pw), parts[1], 32);
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  } catch (e) {
    return false;
  }
}
function makeSession(username) {
  const token = crypto.randomBytes(24).toString('hex');
  data.sessions[token] = { username: username, created: Date.now() };
  return token;
}
function userFromRequest(req) {
  const h = req.headers['authorization'] || '';
  const m = /^Bearer\s+([a-f0-9]+)$/i.exec(h.trim());
  if (!m) return null;
  const s = data.sessions[m[1]];
  if (!s) return null;
  if (Date.now() - (s.created || 0) > SESSION_DAYS * 86400000) {
    delete data.sessions[m[1]];
    return null;
  }
  if (!data.users[s.username]) return null;
  return s.username;
}
function cleanUsername(u) {
  return String(u || '').trim().toLowerCase().replace(/^@/, '');
}
const USERNAME_RE = /^[a-z0-9._]{3,20}$/;
const RESERVED = ['admin', 'api', 'nova', 'server', 'root', 'support', 'system'];

// ---------------------------------------------------------------- view helpers
function publicUser(u) {
  return {
    username: u.username,
    name: u.name || u.username,
    bio: u.bio || '',
    link: u.link || '',
    photo: u.photo || null,
    private: !!u.private,
    created: u.created || 0
  };
}
function followingList(username) {
  return (data.follows[username] || []).slice();
}
function followersList(username) {
  const out = [];
  for (const u of Object.keys(data.follows)) {
    if ((data.follows[u] || []).indexOf(username) >= 0) out.push(u);
  }
  return out;
}
function countsFor(username) {
  const posts = data.posts.filter(function (p) { return p.user === username; }).length;
  return { posts: posts, followers: followersList(username).length, following: followingList(username).length };
}
function canSeePost(p, viewer) {
  if (p.user === viewer) return true;
  // a private account's posts are for followers only
  const owner = data.users[p.user];
  const isFollower = !!viewer && followingList(viewer).indexOf(p.user) >= 0;
  if (owner && owner.private && !isFollower) return false;
  const vis = p.visibility || 'public';
  if (vis === 'public') return true;
  if (vis === 'followers') return isFollower;
  return false;
}
function postView(p, viewer) {
  const comments = data.comments[p.id] || [];
  const likes = (data.likesBy[p.id] || []).slice();
  return {
    id: p.id,
    user: p.user,
    kind: p.kind,
    caption: p.caption || '',
    media: p.media && data.media[p.media] ? '/media/' + p.media : null,
    mediaType: p.media && data.media[p.media] ? data.media[p.media].type : null,
    visibility: p.visibility || 'public',
    tags: p.tags || [],
    created: p.created || 0,
    likes: likes.length,
    liked: viewer ? likes.indexOf(viewer) >= 0 : false,
    views: (p.views || []).length,
    comments: comments.length
  };
}

// ---------------------------------------------------------------- http helpers
function sendJson(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS'
  });
  res.end(body);
}
function sendError(res, status, msg) {
  sendJson(res, status, { error: msg });
}

function readBody(req, limit) {
  return new Promise(function (resolve, reject) {
    let size = 0;
    const chunks = [];
    req.on('data', function (c) {
      size += c.length;
      if (size > limit) {
        const err = new Error('too large');
        err.status = 413;
        req.removeAllListeners('data');
        req.pause();
        reject(err);
        return;
      }
      chunks.push(c);
    });
    req.on('end', function () { resolve(Buffer.concat(chunks)); });
    req.on('error', reject);
  });
}
async function readJson(req) {
  const buf = await readBody(req, MAX_JSON);
  if (!buf.length) return {};
  try {
    const v = JSON.parse(buf.toString('utf8'));
    if (!v || typeof v !== 'object' || Array.isArray(v)) throw new Error('not an object');
    return v;
  } catch (e) {
    const err = new Error('bad json');
    err.status = 400;
    throw err;
  }
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mov': 'video/quicktime',
  '.m4v': 'video/x-m4v',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json'
};

function serveFile(req, res, filePath, contentType) {
  let st;
  try { st = fs.statSync(filePath); } catch (e) { res.writeHead(404, { 'Content-Type': 'text/plain' }); res.end('not found'); return; }
  if (!st.isFile()) { res.writeHead(404, { 'Content-Type': 'text/plain' }); res.end('not found'); return; }
  const type = contentType || MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
  const total = st.size;
  const range = req.headers.range;
  const baseHeaders = { 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache', 'Access-Control-Allow-Origin': '*' };
  if (range) {
    const m = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
    if (m) {
      let start = m[1] === '' ? null : Number(m[1]);
      let end = m[2] === '' ? null : Number(m[2]);
      if (start === null && end !== null) { start = Math.max(0, total - end); end = total - 1; }
      if (start === null) start = 0;
      if (end === null || end >= total) end = total - 1;
      if (start > end || start >= total) {
        res.writeHead(416, { 'Content-Range': 'bytes */' + total });
        res.end();
        return;
      }
      res.writeHead(206, Object.assign({}, baseHeaders, {
        'Content-Range': 'bytes ' + start + '-' + end + '/' + total,
        'Content-Length': end - start + 1
      }));
      fs.createReadStream(filePath, { start: start, end: end }).pipe(res);
      return;
    }
  }
  res.writeHead(200, Object.assign({}, baseHeaders, { 'Content-Length': total }));
  if (req.method === 'HEAD') { res.end(); return; }
  fs.createReadStream(filePath).pipe(res);
}

// ---------------------------------------------------------------- API
async function handleApi(req, res, url) {
  const method = req.method;
  const parts = url.pathname.split('/').filter(Boolean).map(function (s) { return decodeURIComponent(s); });
  // parts: ['api', ...]
  const seg = parts.slice(1);

  if (method === 'OPTIONS') { res.writeHead(204, {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
    'Access-Control-Max-Age': '86400'
  }); res.end(); return; }

  if (seg[0] === 'health' && method === 'GET') {
    return sendJson(res, 200, { ok: true, name: 'nova-server', time: Date.now(), users: Object.keys(data.users).length, posts: data.posts.length });
  }

  // ---- auth
  if (seg[0] === 'signup' && method === 'POST') {
    const b = await readJson(req);
    const username = cleanUsername(b.username);
    const password = String(b.password || '');
    if (!USERNAME_RE.test(username)) return sendError(res, 400, 'username must be 3-20 letters, numbers, dot or underscore');
    if (RESERVED.indexOf(username) >= 0) return sendError(res, 400, 'that username is reserved');
    if (password.length < 4) return sendError(res, 400, 'password must be at least 4 characters');
    if (data.users[username]) return sendError(res, 409, 'username already taken');
    const u = {
      username: username,
      name: String(b.name || username).slice(0, 60),
      bio: '',
      link: '',
      photo: null,
      private: !!b.private,
      password: hashPassword(password),
      created: Date.now()
    };
    data.users[username] = u;
    const token = makeSession(username);
    save();
    return sendJson(res, 201, { token: token, user: publicUser(u) });
  }

  if (seg[0] === 'login' && method === 'POST') {
    const b = await readJson(req);
    const username = cleanUsername(b.username);
    const u = data.users[username];
    if (!u || !checkPassword(String(b.password || ''), u.password)) return sendError(res, 401, 'wrong username or password');
    const token = makeSession(username);
    save();
    return sendJson(res, 200, { token: token, user: publicUser(u) });
  }

  if (seg[0] === 'logout' && method === 'POST') {
    const h = req.headers['authorization'] || '';
    const m = /^Bearer\s+([a-f0-9]+)$/i.exec(h.trim());
    if (m && data.sessions[m[1]]) { delete data.sessions[m[1]]; save(); }
    return sendJson(res, 200, { ok: true });
  }

  // from here some routes need auth
  const viewer = userFromRequest(req);

  if (seg[0] === 'me') {
    if (!viewer) return sendError(res, 401, 'login needed');
    if (method === 'GET') {
      return sendJson(res, 200, { user: publicUser(data.users[viewer]), counts: countsFor(viewer) });
    }
    if (method === 'PATCH' || method === 'POST') {
      const b = await readJson(req);
      const u = data.users[viewer];
      if (typeof b.name === 'string') u.name = b.name.trim().slice(0, 60) || viewer;
      if (typeof b.bio === 'string') u.bio = b.bio.slice(0, 300);
      if (typeof b.link === 'string') u.link = b.link.slice(0, 200);
      if (typeof b.private === 'boolean') u.private = b.private;
      if (b.photo === null) u.photo = null;
      else if (typeof b.photo === 'string') u.photo = b.photo.slice(0, 80);
      save();
      return sendJson(res, 200, { user: publicUser(u), counts: countsFor(viewer) });
    }
    return sendError(res, 405, 'method not allowed');
  }

  // ---- users
  if (seg[0] === 'users' && seg[1]) {
    const username = cleanUsername(seg[1]);
    const u = data.users[username];
    if (!u) return sendError(res, 404, 'no such user');
    const sub = seg[2];

    if (!sub && method === 'GET') {
      return sendJson(res, 200, {
        user: publicUser(u),
        counts: countsFor(username),
        isFollowing: viewer ? followingList(viewer).indexOf(username) >= 0 : false
      });
    }
    if (sub === 'followers' && method === 'GET') {
      return sendJson(res, 200, { users: followersList(username).map(function (n) { return publicUser(data.users[n]); }).filter(Boolean) });
    }
    if (sub === 'following' && method === 'GET') {
      return sendJson(res, 200, { users: followingList(username).map(function (n) { return publicUser(data.users[n]); }).filter(Boolean) });
    }
    if (sub === 'follow' && (method === 'POST' || method === 'DELETE')) {
      if (!viewer) return sendError(res, 401, 'login needed');
      if (viewer === username) return sendError(res, 400, 'cannot follow yourself');
      const list = followingList(viewer);
      const i = list.indexOf(username);
      if (method === 'POST' && i < 0) list.push(username);
      if (method === 'DELETE' && i >= 0) list.splice(i, 1);
      data.follows[viewer] = list;
      save();
      return sendJson(res, 200, { following: method === 'POST', followers: followersList(username).length });
    }
    return sendError(res, 404, 'not found');
  }

  // ---- posts
  if (seg[0] === 'posts') {
    // GET /api/posts
    if (seg.length === 1 && method === 'GET') {
      const limit = Math.min(100, Math.max(1, Number(url.searchParams.get('limit') || 50)));
      const onlyUser = url.searchParams.get('user') ? cleanUsername(url.searchParams.get('user')) : null;
      let list = data.posts.slice();
      if (onlyUser) list = list.filter(function (p) { return p.user === onlyUser; });
      list = list.filter(function (p) { return canSeePost(p, viewer); });
      list.sort(function (a, b) { return (b.created || 0) - (a.created || 0); });
      list = list.slice(0, limit);
      return sendJson(res, 200, { posts: list.map(function (p) { return postView(p, viewer); }) });
    }
    // POST /api/posts
    if (seg.length === 1 && method === 'POST') {
      if (!viewer) return sendError(res, 401, 'login needed');
      const b = await readJson(req);
      const kind = ['photo', 'video', 'text'].indexOf(b.kind) >= 0 ? b.kind : 'text';
      let media = null;
      if (b.media) {
        if (!data.media[b.media]) return sendError(res, 400, 'unknown media');
        media = String(b.media);
      }
      if (kind !== 'text' && !media) return sendError(res, 400, 'photo/video post needs media');
      const p = {
        id: uid('p'),
        user: viewer,
        kind: kind,
        caption: String(b.caption || '').slice(0, 2000),
        media: media,
        visibility: b.visibility === 'followers' ? 'followers' : 'public',
        tags: Array.isArray(b.tags) ? b.tags.slice(0, 20).map(String) : [],
        created: Date.now(),
        views: []
      };
      data.posts.push(p);
      save();
      return sendJson(res, 201, { post: postView(p, viewer) });
    }
    const pid = seg[1];
    const idx = data.posts.findIndex(function (p) { return p.id === pid; });
    const post = idx >= 0 ? data.posts[idx] : null;

    if (seg.length === 2 && method === 'GET') {
      if (!post || !canSeePost(post, viewer)) return sendError(res, 404, 'no such post');
      return sendJson(res, 200, { post: postView(post, viewer) });
    }
    if (seg.length === 2 && method === 'DELETE') {
      if (!viewer) return sendError(res, 401, 'login needed');
      if (!post) return sendError(res, 404, 'no such post');
      if (post.user !== viewer) return sendError(res, 403, 'not your post');
      data.posts.splice(idx, 1);
      delete data.comments[pid];
      delete data.likesBy[pid];
      if (post.media) dropMediaIfUnused(post.media);
      save();
      return sendJson(res, 200, { ok: true });
    }
    if (seg.length === 3 && seg[2] === 'like' && (method === 'POST' || method === 'DELETE')) {
      if (!viewer) return sendError(res, 401, 'login needed');
      if (!post || !canSeePost(post, viewer)) return sendError(res, 404, 'no such post');
      const likes = (data.likesBy[pid] || []).slice();
      const i = likes.indexOf(viewer);
      if (method === 'POST' && i < 0) likes.push(viewer);
      if (method === 'DELETE' && i >= 0) likes.splice(i, 1);
      data.likesBy[pid] = likes;
      save();
      return sendJson(res, 200, { liked: method === 'POST', likes: likes.length });
    }
    if (seg.length === 3 && seg[2] === 'view' && method === 'POST') {
      if (!viewer) return sendError(res, 401, 'login needed');
      if (!post || !canSeePost(post, viewer)) return sendError(res, 404, 'no such post');
      post.views = Array.isArray(post.views) ? post.views : [];
      if (post.views.indexOf(viewer) < 0) { post.views.push(viewer); save(); }
      return sendJson(res, 200, { views: post.views.length });
    }
    if (seg.length === 3 && seg[2] === 'comments') {
      if (!post || !canSeePost(post, viewer)) return sendError(res, 404, 'no such post');
      if (!data.comments[pid]) data.comments[pid] = [];
      if (method === 'GET') return sendJson(res, 200, { comments: data.comments[pid] });
      if (method === 'POST') {
        if (!viewer) return sendError(res, 401, 'login needed');
        const b = await readJson(req);
        const text = String(b.text || '').trim();
        if (!text) return sendError(res, 400, 'empty comment');
        const c = { id: uid('c'), user: viewer, text: text.slice(0, 1000), created: Date.now() };
        data.comments[pid].push(c);
        save();
        return sendJson(res, 201, { comment: c });
      }
      return sendError(res, 405, 'method not allowed');
    }
    if (seg.length === 4 && seg[2] === 'comments' && method === 'DELETE') {
      if (!viewer) return sendError(res, 401, 'login needed');
      if (!post) return sendError(res, 404, 'no such post');
      const arr = data.comments[pid] || [];
      const ci = arr.findIndex(function (c) { return c.id === seg[3]; });
      if (ci < 0) return sendError(res, 404, 'no such comment');
      if (arr[ci].user !== viewer && post.user !== viewer) return sendError(res, 403, 'not allowed');
      arr.splice(ci, 1);
      save();
      return sendJson(res, 200, { ok: true });
    }
    return sendError(res, 404, 'not found');
  }

  // ---- media upload
  if (seg[0] === 'media' && seg.length === 1 && method === 'POST') {
    if (!viewer) return sendError(res, 401, 'login needed');
    const type = String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
    if (!/^image\/[a-z0-9.+-]+$/.test(type) && !/^video\/[a-z0-9.+-]+$/.test(type)) {
      return sendError(res, 415, 'send a raw image or video with its Content-Type');
    }
    const buf = await readBody(req, MAX_MEDIA);
    if (!buf.length) return sendError(res, 400, 'empty file');
    const id = uid('m');
    fs.mkdirSync(MEDIA_DIR, { recursive: true });
    fs.writeFileSync(path.join(MEDIA_DIR, id + (EXT_BY_TYPE[type] || '.bin')), buf);
    data.media[id] = { type: type, size: buf.length, user: viewer, created: Date.now() };
    save();
    return sendJson(res, 201, { id: id, url: '/media/' + id, type: type, size: buf.length });
  }

  return sendError(res, 404, 'unknown api route');
}

function mediaPath(id) {
  const meta = data.media[id];
  if (!meta) return null;
  const p = path.join(MEDIA_DIR, id + (EXT_BY_TYPE[meta.type] || '.bin'));
  return fs.existsSync(p) ? p : null;
}
function dropMediaIfUnused(id) {
  // keep media that is still used by a post or as someone's profile photo
  const used = data.posts.some(function (p) { return p.media === id; }) ||
    Object.keys(data.users).some(function (n) { return data.users[n].photo === id; });
  if (used) return;
  const meta = data.media[id];
  delete data.media[id];
  const exts = meta && EXT_BY_TYPE[meta.type] ? [EXT_BY_TYPE[meta.type]] : ALL_EXTS;
  try {
    for (const ext of exts) {
      const f = path.join(MEDIA_DIR, id + ext);
      if (fs.existsSync(f)) fs.unlinkSync(f);
    }
  } catch (_) {}
}

// ---------------------------------------------------------------- static files
function handleStatic(req, res, url) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return sendError(res, 405, 'method not allowed');
  let rel;
  try { rel = decodeURIComponent(url.pathname); } catch (e) { return sendError(res, 400, 'bad path'); }
  if (rel === '/' || rel === '') rel = '/index.html';
  const filePath = path.resolve(WEB_DIR, '.' + rel);
  if (filePath !== WEB_DIR && !filePath.startsWith(WEB_DIR + path.sep)) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    res.end('forbidden');
    return;
  }
  let target = filePath;
  try {
    if (fs.statSync(target).isDirectory()) target = path.join(target, 'index.html');
  } catch (e) { /* let serveFile send 404 */ }
  serveFile(req, res, target);
}

// ---------------------------------------------------------------- server
const server = http.createServer(function (req, res) {
  let url;
  try { url = new URL(req.url, 'http://localhost'); } catch (e) { return sendError(res, 400, 'bad url'); }

  if (url.pathname.startsWith('/media/')) {
    const id = url.pathname.slice('/media/'.length).split('/')[0];
    if (!/^m_[a-z0-9]+$/.test(id)) return sendError(res, 404, 'not found');
    const p = mediaPath(id);
    if (!p) return sendError(res, 404, 'not found');
    const meta = data.media[id];
    return serveFile(req, res, p, meta.type);
  }

  if (url.pathname === '/api' || url.pathname.startsWith('/api/')) {
    handleApi(req, res, url).catch(function (err) {
      if (err && err.status === 413) {
        if (!res.headersSent) {
          res.writeHead(413, {
            'Content-Type': 'application/json; charset=utf-8',
            'Connection': 'close',
            'Access-Control-Allow-Origin': '*'
          });
          res.end(JSON.stringify({ error: 'too large' }));
        }
        req.destroy();
        return;
      }
      if (err && err.status) return sendError(res, err.status, err.message || 'error');
      console.error('api error:', err && err.stack ? err.stack : err);
      if (!res.headersSent) sendError(res, 500, 'server error');
      else res.end();
    });
    return;
  }

  handleStatic(req, res, url);
});

server.on('error', function (err) {
  if (err && err.code === 'EADDRINUSE') {
    console.error('Port ' + PORT + ' वर आधीच काहीतरी चालू आहे. --port 8081 देऊन पुन्हा प्रयत्न करा.');
  } else {
    console.error('Server error:', err && err.message ? err.message : err);
  }
  process.exit(1);
});

server.listen(PORT, '0.0.0.0', function () {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  console.log('');
  console.log('Nova server चालू आहे (port ' + PORT + ')');
  console.log('  फोनवर उघडा:        http://localhost:' + PORT);
  const nets = os.networkInterfaces();
  let shown = 0;
  for (const name of Object.keys(nets)) {
    for (const n of nets[name] || []) {
      if (n.family === 'IPv4' && !n.internal) {
        console.log('  एकाच Wi-Fi वरच्यांसाठी: http://' + n.address + ':' + PORT + '  (' + name + ')');
        shown++;
      }
    }
  }
  if (!shown) console.log('  Wi-Fi पत्ता सापडला नाही. Wi-Fi चालू असल्याची खात्री करा.');
  console.log('  डेटा फाइल: ' + DATA_FILE);
  console.log('  बंद करण्यासाठी: Ctrl+C');
  console.log('');
});
