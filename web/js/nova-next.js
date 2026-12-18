(function () {
'use strict';
if (window.__NOVA_NEXT__) return;
window.__NOVA_NEXT__ = true;
function tx(mr, en) { return lang === 'en' ? en : mr; }
function todayStr() {
var d = new Date();
function p(n) { return (n < 10 ? '0' : '') + n; }
return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
}
function recById(id) {
var keys = ['posts', 'reels'];
for (var k = 0; k < keys.length; k++) {
var arr = LS.get(keys[k], []);
for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i];
}
return null;
}
function updateRec(id, patch) {
['posts', 'reels'].forEach(function (key) {
var arr = LS.get(key, []);
var hit = false;
arr.forEach(function (x) { if (x.id === id) { for (var k in patch) x[k] = patch[k]; hit = true; } });
if (hit) LS.set(key, arr);
});
}
function baseUrl() {
var b = (location.origin || '') + (location.pathname || '');
if (!b || b.indexOf('null') === 0) b = 'https://usagaminghubcom-oss.github.io/nova/';
if (b.charAt(b.length - 1) !== '/') b += '/';
return b;
}
function profileUrl(u) { return baseUrl() + '#/user/' + encodeURIComponent(u); }
function postUrl(id) { return baseUrl() + '#/post/' + encodeURIComponent(id); }
function pickImage(cb, mayDim) {
var inp = document.createElement('input');
inp.type = 'file';
inp.accept = 'image/*';
inp.style.display = 'none';
inp.addEventListener('change', function () {
var f = inp.files && inp.files[0];
try { inp.remove(); } catch (e) {}
if (!f) return;
if (f.size > 8 * 1024 * 1024) { toast(tx('फोटो खूप मोठा आहे', 'Photo is too big')); return; }
var fr = new FileReader();
fr.onload = function () {
var img = new Image();
img.onload = function () {
var lim = maxDim || 480;
var s = Math.min(1, lim / Math.max(img.width, img.height));
var c = document.createElement('canvas');
c.width = Math.max(1, Math.round(img.width * s));
c.height = Math.max(1, Math.round(img.height * s));
c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
try { cb(c.toDataURL('image/jpeg', 0.74)); } catch (e) { cb(String(fr.result)); }
};
img.onerror = function () { cb(String(fr.result)); };
img.src = String(fr.result);
};
fr.readAsDataURL(f);
});
document.body.appendChild(inp);
inp.click();
}
function openUrl(url) {
var w = null;
try { w = window.open(url, '_blank'); } catch (e) {}
if (!w) {
try { var a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove(); } catch (e2) { toast(tx('लिंक उघडली नाही', "Couldn't open the link")); }
}
}
function voiceInto(input) {
if (!input) return;
var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
if (!SR) { toast(tx('आवाजाने लिहिणं या फोनवर चालत नाही (इंटरनेट + Chrome लागतो)', 'Voice typing needs Chrome with internet on this phone')); return; }
try {
var r = new SR();
r.lang = lang === 'mr' ? 'mr-IN' : 'en-IN';
r.interimResults = false;
r.maxAlternatives = 1;
toast(tx('बोला...', 'Speak...'));
r.onresult = function (ev) {
var txt = '';
try { txt = ev.results[0][0].transcript || ''; } catch (e) {}
if (txt) { input.value = (input.value ? input.value + ' ' : '') + txt; try { input.dispatchEvent(new Event('input')); } catch (e2) {} }
};
r.onerror = function () { toast(tx('आवाज ऐकू आला नाही', "Didn't catch the voice")); };
r.start();
} catch (e) { toast(tx('आवाजाने लिहिणं चालू झालं नाही', 'Voice typing did not start')); }
}
function speakText(txt) {
if (typeof window.speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') { toast(tx('या फोनवर वाचन चालत नाही', "Reading aloud isn't supported here")); return; }
try {
window.speechSynthesis.cancel();
var u = new SpeechSynthesisUtterance(String(txt || ''));
u.lang = lang === 'mr' ? 'mr-IN' : 'en-IN';
window.speechSynthesis.speak(u);
} catch (e) { toast(tx('वाचन चालू झालं नाही', "Couldn't start reading")); }
}
var XL = {
shareTitle: ['शेअर करा', 'Share'],
shareToFriends: ['मित्रांना पाठवा', 'Send to friends'],
shareSearch: ['मित्र शोधा...', 'Search friends...'],
copyLink: ['लिंक कॉपी करा', 'Copy link'],
copyVideoLink: ['व्हिडिओ लिंक कॉपी करा', 'Copy video link'],
sendWhatsapp: ['WhatsApp वर पाठवा', 'Send to WhatsApp'],
moreShare: ['इतर ॲपमध्ये', 'Other apps'],
linkCopied: ['लिंक कॉपी झाली', 'Link copied'],
sentTo: ['{u} ला पाठवलं', 'Sent to {u}'],
closeFriends: ['खास मित्र', 'Close friends'],
passwordPost: ['पासवर्ड', 'Password'],
oneView: ['एकदा पहा', 'View once'],
passwordPh: ['पासवर्ड टाका', 'Enter password'],
passwordWrong: ['पासवर्ड चुकीचा', 'Wrong password'],
lockedPost: ['पासवर्डने बंद', 'Locked with password'],
unlock: ['उघडा', 'Unlock'],
pinned: ['पिन केलेलं', 'Pinned'],
pin: ['पिन करा', 'Pin'],
unpin: ['पिन काढा', 'Unpin'],
hide: ['लपवा', 'Hide'],
unhide: ['दाखवा', 'Unhide'],
reply: ['उत्तर', 'Reply'],
replyingTo: ['उत्तर देत आहे', 'Replying to'],
addPhoto: ['फोटो', 'Photo'],
deleteC: ['डिलीट', 'Delete'],
reportC: ['रिपोर्ट', 'Report'],
reported: ['रिपोर्ट केलं', 'Reported'],
noPhoto: ['आधी फोटो निवडा', 'Pick a photo first'],
qrTitle: ['माझा QR कोड', 'My QR code'],
qrSub: ['लोकांना हा कोड स्कॅन करायला सांगा', 'Let people scan this code'],
downloadQr: ['QR फोटो सेव्ह करा', 'Save QR photo'],
changeDP: ['फोटो बदला', 'Change photo'],
posters: ['पोस्टर', 'Posters'],
mSpin: ['दैनिक स्पिन', 'Daily spin'],
mLevels: ['माझं स्तर व बॅज', 'My level & badges'],
mDownloads: ['डाउनलोड्स', 'Downloads'],
mDaily: ['आजचा विचार व आठवणी', 'Daily thought & reminders'],
mGames: ['खेळ', 'Games'],
mFun: ['विनोद व शायरी', 'Jokes & shayari'],
mHelper: ['शेतकरी मदत', 'Farmer help'],
mSwitch: ['खातं बदला', 'Switch account'],
mDrafts: ['मसुदे व शेड्यूल', 'Drafts & schedule'],
mArchive: ['आर्काइव्ह', 'Archive'],
mFollowing: ['फॉलो केलेलं', 'Following'],
mModes: ['मोड्स', 'Modes'],
mMore: ['अजून', 'More'],
spinBtn: ['स्पिन करा', 'Spin'],
spinDone: ['आजचं स्पिन झालं. उद्या पुन्हा!', "Today's spin is done. Again tomorrow!"],
spinWon: ['तुला मिळाले', 'You won'],
stars: ['स्टार', 'stars'],
levelWord: ['स्तर', 'Level'],
noBadges: ['अजून बॅज नाहीत', 'No badges yet'],
postFirst: ['पहिली पोस्ट', 'First post'],
post5: ['५ पोस्ट', '5 posts'],
post10: ['१० पोस्ट', '10 posts'],
reelFirst: ['पहिली रील', 'First reel'],
comm5: ['५ टिप्पण्या', '5 comments'],
star50: ['५० स्टार', '50 stars'],
star200: ['२०० स्टार', '200 stars'],
milestone: ['अभिनंदन! {n} फॉलोअर्स झाले', 'Congrats! {n} followers'],
noDownloads: ['अजून काही डाउनलोड नाही', 'No downloads yet'],
open: ['उघडा', 'Open'],
remove: ['काढा', 'Remove'],
noDrafts: ['कुठलाही मसुदा नाही', 'No drafts'],
noScheduled: ['काही शेड्यूल नाही', 'Nothing scheduled'],
draftSaved: ['मसुदा जतन झाला', 'Draft saved'],
scheduledFor: ['शेड्यूल झालं', 'Scheduled'],
publishNow: ['आता पब्लिश', 'Publish now'],
scheduleBtn: ['शेड्यूल करा', 'Schedule'],
draftBtn: ['मसुदा जतन', 'Save draft'],
archiveBtn: ['आर्काइव्ह करा', 'Archive'],
restore: ['परत आणा', 'Restore'],
noArchive: ['आर्काइव्ह रिकामं आहे', 'Archive is empty'],
modesTitle: ['मोड्स', 'Modes'],
modeNight: ['रात्र मोड (गडद)', 'Night mode (dark)'],
modeLarge: ['मोठं अक्षर', 'Large text'],
modeLow: ['कमी डेटा', 'Low data'],
modeStudy: ['अभ्यास मोड (रील्स बंद)', 'Study mode (reels off)'],
modeSafe: ['सुरक्षित मोड (आकडे लपवा)', 'Safe mode (hide counts)'],
modeSleep: ['झोप मोड (सावकाश रंग)', 'Sleep mode (calm colours)'],
thought: ['आजचा विचार', 'Thought of the day'],
birthdaysTitle: ['वाढदिवस', 'Birthdays'],
noBirthdays: ['पुढच्या ३० दिवसांत कोणाचा वाढदिवस नाही', 'No birthdays in the next 30 days'],
todayBday: ['आज वाढदिवस!', 'Birthday today!'],
myReminders: ['माझ्या आठवणी', 'My reminders'],
addReminder: ['आठवण जोडा', 'Add reminder'],
reminderPh: ['काय आठवायला हवं?', 'What should I remind you?'],
noReminders: ['काही आठवण नाही', 'No reminders'],
remindToday: ['आजची आठवण', "Today's reminder"],
weather: ['हवामान', 'Weather'],
mandi: ['बाजारभाव (मंडी)', 'Mandi rates'],
news: ['बातम्या', 'News'],
mkisan: ['शेतकरी पोर्टल', 'Farmer portal'],
pmkisan: ['पीएम किसान', 'PM Kisan'],
netNote: ['हे दुवे इंटरनेट लागल्यावर उघडतात', 'These links open when internet is on'],
playAgain: ['पुन्हा', 'Again'],
score: ['गुण', 'Score'],
game1: ['ट्रॅक्टर उडी', 'Tractor jump'],
game2: ['जोड्या मिळवा', 'Match pairs'],
gameTapHint: ['टॅप करून उडी मारा', 'Tap to jump'],
jokes: ['विनोद', 'Jokes'],
shayari: ['शायरी', 'Shayari'],
nextOne: ['पुढचा', 'Next'],
listen: ['ऐका', 'Listen'],
follow: ['फॉलो', 'Follow'],
followingBtn: ['फॉलो करतोय', 'Following'],
places: ['ठिकाणं', 'Places'],
tags: ['हॅशटॅग', 'Hashtags'],
noFollowing: ['अजून काही फॉलो केलेलं नाही', 'Nothing followed yet'],
storyExtra: ['स्टोरी एक्स्ट्रा', 'Story extras'],
extraNone: ['काही नाही', 'None'],
extraMusic: ['गाणं', 'Music'],
extraPoll: ['पोल', 'Poll'],
extraQuestion: ['प्रश्न', 'Question'],
extraQuiz: ['क्विझ', 'Quiz'],
extraCountdown: ['काउंटडाउन', 'Countdown'],
extraLocation: ['ठिकाण', 'Location'],
extraTemp: ['तापमान', 'Temperature'],
pollQ: ['पोलचा प्रश्न', 'Poll question'],
pollA: ['पर्याय १', 'Option 1'],
pollB: ['पर्याय २', 'Option 2'],
quizRight: ['योग्य उत्तर कोणतं?', 'Which is right?'],
countTo: ['कशासाठी काउंटडाउन?', 'Countdown for what?'],
musicPh: ['गाण्याचं नाव', 'Song name'],
storyReply: ['स्टोरीवर उत्तर द्या...', 'Reply to story...'],
storySent: ['उत्तर पाठवलं', 'Reply sent'],
reelExtra: ['रील एक्स्ट्रा', 'Reel extras'],
lyricsPh: ['गीताच्या ओळी (व्हिडिओवर दिसतील)', 'Song lines (shown on the video)'],
speedLbl: ['वेग', 'Speed'],
bigCap: ['कॅप्शन मोठ्या अक्षरात', 'Big caption on video'],
visClose: ['खास मित्र', 'Close friends'],
visPass: ['पासवर्ड', 'Password'],
visOnce: ['एकदा पहा', 'View once'],
optTitle: ['पोस्ट पर्याय', 'Post options'],
optHideLikes: ['लाईक आकडे लपवा', 'Hide like count'],
optCommentsOff: ['टिप्पण्या बंद करा', 'Turn off comments'],
optShareOff: ['शेअर बंद करा', 'Turn off sharing'],
commentsOffToast: ['या पोस्टवर टिप्पण्या बंद आहेत', 'Comments are off on this post'],
shareOffToast: ['ही पोस्ट शेअर करता येत नाही', 'This post cannot be shared'],
sendMsgLink: ['लिंक पाठवली', 'Link sent'],
closeListTitle: ['खास मित्र निवडा', 'Pick close friends'],
noCloseList: ['आधी खास मित्र निवडा', 'Pick close friends first'],
commentsWord: ['टिप्पण्या', 'Comments']
};
function xl(k, vars) {
var row = XL[k];
var s = row ? (lang === 'en' ? row[1] : row[0]) : k;
if (vars) for (var key in vars) s = s.replace(new RegExp('\\{' + key + '\\}', 'g'), vars[key]);
return s;
}
try { if (typeof TR === 'object' && TR) { Object.keys(XL).forEach(function (k) { if (!TR[k]) TR[k] = XL[k]; }); } } catch (e) {}
function injectCss() {
if (!document.getElementById || document.getElementById('nova-next-css')) return;
var css = [
'.feed-act[data-share],.reel-act[data-share]{border-radius:50%!important;width:40px;height:40px;min-width:40px;padding:0!important;display:inline-flex!important;align-items:center;justify-content:center;background:var(--surface);border:1.5px solid var(--border);color:var(--accent)}',
'.feed-act[data-share] svg,.reel-act[data-share] svg{width:19px;height:19px}',
'.feed-act[data-share] span.save-lbl,.reel-act[data-share] span{display:none}',
'.nx-share-search{display:flex;align-items:center;gap:8px;background:var(--surface);border:1.5px solid var(--border);border-radius:14px;padding:9px 12px;margin:6px 0 10px}',
'.nx-share-search input{flex:1;border:none;outline:none;background:transparent;font-family:inherit;font-size:14px;color:var(--text)}',
'.nx-friends{display:grid;grid-template-columns:repeat(4,1fr);gap:12px 6px;max-height:230px;overflow-y:auto;padding:4px 0 10px}',
'.nx-friend{display:flex;flex-direction:column;align-items:center;gap:5px;border:none;background:none;font-family:inherit;color:var(--text);padding:0}',
'.nx-friend .avatar,.nx-friend img.avatar{width:56px;height:56px;border-radius:50%;object-fit:cover;font-size:19px;border:2px solid var(--accent2)}',
'.nx-friend .nx-fname{font-size:11px;max-width:70px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--text)}',
'.nx-share-acts{display:grid;grid-template-columns:repeat(4,1fr);gap:12px 6px;padding:12px 0 4px;border-top:1px solid var(--border)}',
'.nx-sact{display:flex;flex-direction:column;align-items:center;gap:5px;border:none;background:none;font-family:inherit;color:var(--text);font-size:11px;padding:0}',
'.nx-sact .nx-sico{width:52px;height:52px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:var(--surface);border:1.5px solid var(--border);color:var(--accent)}',
'.nx-sact .nx-sico svg{width:22px;height:22px}',
'.nx-sact.wa .nx-sico{background:#25d366;border-color:#25d366;color:#fff;font-weight:900;font-size:17px}',
'.nx-cmt{display:flex;gap:10px;padding:10px 2px 8px;align-items:flex-start}',
'.nx-cmt .avatar,.nx-cmt img.avatar{width:36px;height:36px;border-radius:50%;object-fit:cover;font-size:14px;flex:0 0 36px}',
'.nx-cmt-body{flex:1;min-width:0}',
'.nx-cmt-top{font-size:13.5px;line-height:1.35;word-break:break-word}',
'.nx-cmt-top b{font-weight:700;margin-right:4px}',
'.nx-cmt-photo{max-width:170px;max-height:200px;border-radius:12px;margin-top:6px;display:block;object-fit:cover}',
'.nx-cmt-meta{display:flex;align-items:center;gap:12px;font-size:11.5px;color:var(--muted);margin-top:4px;flex-wrap:wrap}',
'.nx-cmt-meta button{border:none;background:none;padding:0;font-family:inherit;font-size:11.5px;color:var(--muted);font-weight:600}',
'.nx-cmt-meta .pin-tag{color:var(--accent);font-weight:700}',
'.nx-cmt-like{margin-left:auto;display:flex;flex-direction:column;align-items:center;gap:2px;border:none;background:none;color:var(--muted);font-size:11px;padding:0 2px}',
'.nx-cmt-like svg{width:18px;height:18px}',
'.nx-cmt-like.liked{color:#ff3b6b}',
'.nx-cmt-like.liked svg{fill:#ff3b6b;stroke:#ff3b6b}',
'.nx-cmt-replies{margin-left:44px;border-left:2px solid var(--border);padding-left:10px}',
'.nx-cmt-input-row{display:flex;align-items:center;gap:8px;border-top:1px solid var(--border);padding-top:10px}',
'.nx-cmt-input-row input{flex:1;border:1.5px solid var(--border);background:var(--surface);border-radius:20px;padding:9px 14px;font-family:inherit;font-size:14px;color:var(--text)}',
'.nx-round-btn{width:38px;height:38px;min-width:38px;border-radius:50%;border:1.5px solid var(--border);background:var(--surface);color:var(--text);display:flex;align-items:center;justify-content:center;padding:0}',
'.nx-round-btn svg{width:18px;height:18px}',
'.nx-cmt-photo-prev{position:relative;display:inline-block;margin:6px 0 2px}',
'.nx-cmt-photo-prev img{max-height:110px;border-radius:10px}',
'.nx-cmt-photo-prev button{position:absolute;top:-6px;right:-6px;width:22px;height:22px;border-radius:50%;border:none;background:#e03b5c;color:#fff;font-size:12px;line-height:1}',
'.nx-replying{font-size:12px;color:var(--accent);margin:0 0 4px;display:flex;align-items:center;gap:6px}',
'.nx-qr-card{display:flex;flex-direction:column;align-items:center;gap:10px;padding:20px 16px}',
'.nx-qr-card canvas{border-radius:16px;background:#fff;padding:6px;box-shadow:0 4px 18px rgba(0,0,0,.12);max-width:100%}',
'.nx-poster-row{display:flex;gap:8px;overflow-x:auto;padding:4px 0 8px}',
'.nx-poster{width:44px;height:44px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:20px;border:2px solid transparent;flex:0 0 auto}',
'.nx-poster.active{border-color:var(--accent)}',
'.nx-av-wrap{position:relative;display:inline-flex;align-items:center;justify-content:center}',
'.nx-av-wrap .avatar{width:92px;height:92px;font-size:32px;border-radius:50%;object-fit:cover}',
'.nx-badges{display:flex;gap:6px;flex-wrap:wrap;padding:2px 18px 8px}',
'.nx-chip{display:inline-flex;align-items:center;gap:4px;font-size:11.5px;font-weight:700;padding:4px 10px;border-radius:20px;background:var(--surface);border:1px solid var(--border);color:var(--text)}',
'.nx-chip.gold{background:linear-gradient(95deg,#fbbf24,#f59e0b);color:#fff;border:none}',
'.nx-sched-row{display:flex;gap:8px;align-items:center;padding:10px 12px;border-bottom:1px solid var(--border)}',
'.nx-sched-row .nx-s-thumb{width:44px;height:44px;border-radius:10px;background:var(--surface);display:flex;align-items:center;justify-content:center;color:var(--muted);flex:0 0 44px;overflow:hidden}',
'.nx-sched-row .nx-s-main{flex:1;min-width:0}',
'.nx-mode-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;margin:0 14px 8px;background:var(--surface);border:1.5px solid var(--border);border-radius:14px}',
'.nx-mode-row span{font-size:14px;font-weight:600}',
'.nx-mode-row button{border:none;border-radius:16px;padding:6px 14px;font-family:inherit;font-weight:700;font-size:12.5px;background:var(--border);color:var(--text)}',
'.nx-mode-row button.on{background:var(--accent);color:#fff}',
'.nx-spin-wrap{display:flex;flex-direction:column;align-items:center;gap:14px;padding:20px}',
'.nx-wheel{width:240px;height:240px;border-radius:50%;position:relative;transition:transform 3.2s cubic-bezier(.17,.67,.2,1);border:6px solid var(--accent);background:conic-gradient(#ff9f1c 0 45deg,#ffbf69 45deg 90deg,#e9408f 90deg 135deg,#8b3dff 135deg 180deg,#2f7df6 180deg 225deg,#10b981 225deg 270deg,#f97316 270deg 315deg,#64748b 315deg 360deg)}',
'.nx-wheel:before{content:"";position:absolute;inset:38%;border-radius:50%;background:var(--bg);border:3px solid var(--accent)}',
'.nx-wheel-pin{width:0;height:0;border-left:10px solid transparent;border-right:10px solid transparent;border-top:18px solid var(--accent);margin-bottom:-10px;z-index:2}',
'.nx-game-stage{display:flex;flex-direction:column;align-items:center;gap:10px;padding:12px}',
'.nx-game-canvas{border-radius:14px;background:linear-gradient(#bfe3ff,#e8f6ff);touch-action:manipulation}',
'.nx-mem-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;padding:10px 14px}',
'.nx-mem-card{aspect-ratio:1;border-radius:12px;border:1.5px solid var(--border);background:var(--surface);font-size:26px;display:flex;align-items:center;justify-content:center;color:transparent}',
'.nx-mem-card.open{background:var(--accent);color:#fff}',
'.nx-mem-card.done{opacity:.45}',
'.nx-fun-card{margin:12px 14px;padding:16px;background:var(--surface);border:1.5px solid var(--border);border-radius:16px;font-size:15px;line-height:1.6;white-space:pre-wrap}',
'.nx-milestone{position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:99;display:flex;align-items:center;justify-content:center;flex-direction:column;color:#fff;font-weight:800;font-size:20px;text-align:center;padding:20px}',
'.nx-milestone .nx-conf{font-size:44px;animation:nxUp 1.2s ease infinite alternate}',
'@keyframes nxUp{from{transform:translateY(0)}to{transform:translateY(-14px)}}',
'html.nx-largetext{--ts:1.18}',
'html.nx-study .reels-wrap{display:none}',
'html.nx-study .bn-item[data-nav="#/reels"]{opacity:.35}',
'html.nx-safe .like-count,html.nx-safe .feed-views,html.nx-safe .post-likes{visibility:hidden}',
'html.nx-sleep #app{filter:grayscale(.75) brightness(.85)}',
'html.nx-lowdata video{opacity:.6}',
'.nx-story-extra{position:absolute;left:10px;right:10px;bottom:120px;z-index:5;background:rgba(0,0,0,.62);color:#fff;border-radius:14px;padding:10px 12px;text-align:center;font-size:13.5px}',
'.nx-story-extra .nx-se-opt{display:block;width:100%;margin:5px 0 0;padding:8px;border-radius:10px;border:none;background:rgba(255,255,255,.16);color:#fff;font-family:inherit;font-size:13px;font-weight:700}',
'.nx-story-extra .nx-se-lbl{font-weight:800;font-size:12px;opacity:.85;margin-bottom:4px}',
'.nx-story-reply{display:flex;gap:6px;margin-top:8px;position:relative;z-index:6}',
'.nx-story-reply input{flex:1;border-radius:18px;border:1px solid rgba(255,255,255,.4);background:rgba(0,0,0,.45);color:#fff;padding:8px 12px;font-family:inherit;font-size:13px}',
'.nx-story-reply button{border-radius:18px;border:none;background:var(--accent);color:#fff;padding:8px 14px;font-family:inherit;font-weight:700}',
'.reel-lyrics{position:absolute;left:12px;right:80px;bottom:150px;color:#fff;font-weight:800;font-size:17px;line-height:1.3;text-shadow:0 2px 8px rgba(0,0,0,.85);z-index:3;white-space:pre-wrap}',
'.nx-cam-extra-row{display:flex;gap:8px;overflow-x:auto;padding:6px 12px 0;position:relative;z-index:2}',
'.nx-cam-chip{flex:0 0 auto;border:1.5px solid rgba(255,255,255,.5);background:rgba(0,0,0,.35);color:#fff;border-radius:16px;padding:6px 12px;font-size:12px;font-family:inherit;font-weight:700}',
'.nx-cam-chip.active{background:#fff;color:#111}',
'.nx-fr-chip{width:44px;height:44px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:18px;border:2px solid rgba(255,255,255,.5);flex:0 0 auto;background:rgba(0,0,0,.35)}',
'.nx-fr-chip.active{border-color:#fff}',
'.nx-opt-box{margin:10px 0 2px;padding:10px 12px;background:var(--surface);border:1.5px solid var(--border);border-radius:14px}',
'.nx-opt-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:6px 0;font-size:13.5px;font-weight:600}',
'.nx-opt-row input[type=checkbox]{width:20px;height:20px}',
'.nx-lock-badge{position:absolute;top:8px;right:8px;background:rgba(0,0,0,.6);color:#fff;border-radius:12px;padding:3px 8px;font-size:11px;display:flex;gap:4px;align-items:center;z-index:2}'
].join('\n');
var st = document.createElement('style');
st.id = 'nova-next-css';
st.textContent = css;
(document.head || document.documentElement).appendChild(st);
}
function shareMessage(id) {
var it = feedItemById(id);
var cap = it && it.caption ? The(it.caption) : '';
var uname = it ? (it.username || it.user) : '';
return (cap ? cap + ' · ' : '') + 'Nova @' + uname + ' ' + postUrl(id);
}
function openShareSheet(id) {
var me = cu();
if (!me) { go('#/login'); return; }
var it = feedItemById(id);
var rec = recById(id);
if (!it && !rec) return;
var owner = (rec && rec.username) || (it && (it.username || it.user)) || '';
if (rec && rec.shareOff && owner !== me.username) { toast(xl('shareOffToast')); return; }
var isVideo = (rec && rec.kind === 'video') || (it && it.kind === 'video') || !!reelById(id);
var us = users();
var blocked = blockedList(me.username);
var friends = Object.keys(us).filter(function (u) { return u !== me.username && u !== 'nova' && blocked.indexOf(u) < 0; });
friends.sort(function (a, b) {
var ca = chatMsgs(me.username, a).length, cb = chatMsgs(me.username, b).length;
if (cb !== ca) return cb - ca;
return a.localeCompare(b);
});
var msg = shareMessage(id);
openSheet(
'<div class="sheet-handle"></div><h3>' + esc(xl('shareTitle')) + '</h3>' +
'<div class="nx-share-search">' + I.search + '<input id="nx-sh-search" placeholder="' + esc(xl('shareSearch')) + '" autocomplete="off"></div>' +
'<div class="nx-friends" id="nx-friends"></div>' +
'<div class="nx-share-acts">' +
'<button class="nx-sact" data-nxsh="copylink"><span class="nx-sico">' + I.copy + '</span>' + esc(xl('copyLink')) + '</button>' +
(isVideo ? '<button class="nx-sact" data-nxsh="copyvideo"><span class="nx-sico">' + I.play + '</span>' + esc(xl('copyVideoLink')) + '</button>' : '') +
'<button class="nx-sact wa" data-nxsh="wa"><span class="nx-sico">W</span>' + esc(xl('sendWhatsapp')) + '</button>' +
'<button class="nx-sact" data-nxsh="more"><span class="nx-sico">' + I.share + '</span>' + esc(xl('moreShare')) + '</button>' +
(rec && rec.mediaKey ? '<button class="nx-sact" data-nxsh="download"><span class="nx-sico">' + I.download + '</span>' + esc(t('download')) + '</button>' : '') +
'<button class="nx-sact" data-nxsh="save"><span class="nx-sico">' + I.bookmark + '</span>' + esc(t(isSaved(id) ? 'savedPost' : 'savePost')) + '</button>' +
'</div>'
);
function drawFriends(q) {
var box = $('#nx-friends');
if (!box) return;
q = String(q || '').trim().toLowerCase();
var list = friends.filter(function (u) {
if (!q) return true;
var inf = personInfo(u);
return u.toLowerCase().indexOf(q) >= 0 || String(inf.name || '').toLowerCase().indexOf(q) >= 0;
});
if (!list.length) { box.innerHTML = '<p class="person-sub" style="grid-column:1/-1;padding:8px 2px">' + esc(tx('कोणी सापडला नाही', 'No one found')) + '</p>'; return; }
box.innerHTML = list.map(function (u) {
var inf = personInfo(u);
return '<button class="nx-friend" data-nxsend="' + esc(u) + '">' + avatarHtml(inf, '') +
'<span class="nx-fname">' + esc(inf.name || u) + '</span></button>';
}).join('');
$$('#nx-friends [data-nxsend]').forEach(function (b) {
b.addEventListener('click', function () {
var u = b.getAttribute('data-nxsend');
pushMsg(me.username, u, msg);
notify(u, 'messages', me.username, { text: msg });
toast(xl('sentTo', { u: '@' + u }));
});
});
}
drawFriends('');
var shIn = $('#nx-sh-search');
if (shIn) shIn.addEventListener('input', function () { drawFriends(shIn.value); });
$$('[data-nxsh]').forEach(function (b) {
b.addEventListener('click', function () {
var act = b.getAttribute('data-nxsh');
if (act === 'copylink') { copyText(postUrl(id)); toast(xl('linkCopied')); }
else if (act === 'copyvideo') { copyText(postUrl(id)); toast(xl('linkCopied')); }
else if (act === 'wa') { openUrl('https://wa.me/?text=' + encodeURIComponent(msg)); }
else if (act === 'more') {
if (navigator.share) { try { navigator.share({ text: msg }).catch(function () {}); } catch (e) { copyText(msg); toast(xl('linkCopied')); } }
else { copyText(msg); toast(xl('linkCopied')); }
}
else if (act === 'download' && rec) { downloadMedia(id, rec.mediaKey); }
else if (act === 'save') { var on = toggleSaved(id); toast(t(on ? 'savedPost' : 'unsavedToast')); }
});
});
}
function commentStore(id) {
var all = LS.get('comments', {});
var list = all[id] || [];
var changed = false;
list.forEach(function (c, i) {
if (!c.id) { c.id = 'c' + (c.ts || Date.now()) + '_' + i; changed = true; }
if (!c.ts) { c.ts = Date.now(); changed = true; }
});
if (list.length && changed) { all[id] = list; LS.set('comments', all); }
return list;
}
function saveComments(id, list) {
var all = LS.get('comments', {});
all[id] = list;
LS.set('comments', all);
}
function cLikes(cid) { return (LS.get('commentLikes', {})[cid]) || []; }
function toggleCLike(cid) {
var map = LS.get('commentLikes', {});
var arr = (map[cid] || []).slice();
var me = meName();
var i = arr.indexOf(me);
if (i >= 0) arr.splice(i, 1); else arr.push(me);
map[cid] = arr;
LS.set('commentLikes', map);
return i < 0;
}
function pinnedFor(id) { return (LS.get('pinnedComments', {})[id]) || ''; }
function setPinned(id, cid) {
var m = LS.get('pinnedComments', {});
if (m[id] === cid) delete m[id]; else m[id] = cid;
LS.set('pinnedComments', m);
}
var cmtReply = null, cmtPhoto = '';
openComments = function (id) {
var me = cu();
if (!me) return;
var rec = recById(id);
var owner = (rec && rec.username) || itemOwner(id);
var isOwner = owner === me.username;
if (rec && rec.commentsOff && !isOwner) { toast(xl('commentsOffToast')); return; }
var list = commentStore(id);
var pin = pinnedFor(id);
var visible = list.filter(function (c) { return !c.hidden || isOwner; });
var top = visible.filter(function (c) { return !c.parent; });
top.sort(function (a, b) {
if (a.id === pin && b.id !== pin) return -1;
if (b.id === pin && a.id !== pin) return 1;
return (b.ts || 0) - (a.ts || 0);
});
function row(c, isReply) {
var info = personInfo(c.user);
var likes = cLikes(c.id);
var liked = likes.indexOf(me.username) >= 0;
var own = c.user === me.username;
return '<div class="nx-cmt">' +
'<button style="border:none;background:none;padding:0" data-user="' + esc(c.user) + '">' + avatarHtml(info, '') + '</button>' +
'<div class="nx-cmt-body">' +
'<div class="nx-cmt-top"><b data-user="' + esc(c.user) + '">' + esc(c.user) + '</b>' + (c.text ? linkify(c.text) : '') + '</div>' +
(c.photo ? '<img class="nx-cmt-photo" src="' + c.photo + '" alt="">' : '') +
'<div class="nx-cmt-meta">' +
'<span>' + fmtShortTime(c.ts) + '</span>' +
'<button data-nxc-reply="' + esc(c.id) + '">' + esc(xl('reply')) + '</button>' +
(c.id === pin ? '<span class="pin-tag">📌 ' + esc(xl('pinned')) + '</span>' : '') +
(isOwner && !isReply ? '<button data-nxc-pin="' + esc(c.id) + '">' + esc(xl(c.id === pin ? 'unpin' : 'pin')) + '</button>' : '') +
(isOwner && !own && c.hidden ? '<button data-nxc-unhide="' + esc(c.id) + '">' + esc(xl('unhide')) + '</button>' : '') +
(isOwner && !own && !c.hidden ? '<button data-nxc-hide="' + esc(c.id) + '">' + esc(xl('hide')) + '</button>' : '') +
(own || isOwner ? '<button data-nxc-del="' + esc(c.id) + '">' + esc(xl('deleteC')) + '</button>' : '<button data-nxc-rep="' + esc(c.id) + '">' + esc(xl('reportC')) + '</button>') +
'</div></div>' +
'<button class="nx-cmt-like ' + (liked ? 'liked' : '') + '" data-nxc-like="' + esc(c.id) + '">' + I.heart + '<span>' + (likes.length || '') + '</span></button>' +
'</div>';
}
function block(c) {
var kids = visible.filter(function (x) { return x.parent === c.id; });
kids.sort(function (a, b) { return (a.ts || 0) - (b.ts || 0); });
return row(c, false) + (kids.length ? '<div class="nx-cmt-replies">' + kids.map(function (k) { return row(k, true); }).join('') + '</div>' : '');
}
openSheet(
'<div class="sheet-handle"></div>' +
'<h3>' + esc(xl('commentsWord')) + ' · ' + visible.length + '</h3>' +
'<div id="nx-c-list" style="max-height:50vh;overflow-y:auto">' +
(top.length ? top.map(block).join('') : '<p class="person-sub" style="padding:8px 2px">' + esc(t('noComments')) + '</p>') +
'</div>' +
'<div id="nx-rep-chip"></div>' +
'<div id="nx-photo-prev"></div>' +
'<div class="nx-cmt-input-row">' +
'<button class="nx-round-btn" id="nx-c-photo" title="' + esc(xl('addPhoto')) + '">' + I.image + '</button>' +
'<input id="nx-c-input" placeholder="' + esc(t('commentPlaceholder')) + '" autocomplete="off">' +
'<button class="nx-round-btn" id="nx-c-mic" title="' + esc(tx('आवाज', 'Voice')) + '">🎤</button>' +
'<button class="btn-grad" id="nx-c-send" style="padding:9px 14px">' + esc(t('send')) + '</button>' +
'</div>'
);
function repaint() { openComments(id); }
if (cmtReply) {
var rc = $('#nx-rep-chip');
if (rc) rc.innerHTML = '<div class="nx-replying"><span>' + esc(xl('replyingTo')) + ' @' + esc(cmtReply.user) + '</span><button id="nx-rep-cancel" style="border:none;background:none;color:var(--muted);font-weight:700">✕</button></div>';
var rx = $('#nx-rep-cancel');
if (rx) rx.addEventListener('click', function () { cmtReply = null; repaint(); });
}
if (cmtPhoto) {
var pv = $('#nx-photo-prev');
if (pv) pv.innerHTML = '<div class="nx-cmt-photo-prev"><img src="' + cmtPhoto + '" alt=""><button id="nx-photo-x">✕</button></div>';
var px = $('#nx-photo-x');
if (px) px.addEventListener('click', function () { cmtPhoto = ''; repaint(); });
}
$$('#nx-c-list [data-nxc-like]').forEach(function (b) {
b.addEventListener('click', function () { toggleCLike(b.getAttribute('data-nxc-like')); repaint(); });
});
$$('#nx-c-list [data-nxc-reply]').forEach(function (b) {
b.addEventListener('click', function () {
var cid = b.getAttribute('data-nxc-reply');
var found = null;
list.forEach(function (c) { if (c.id === cid) found = c; });
if (!found) return;
cmtReply = { id: cid, user: found.user };
repaint();
var inp = $('#nx-c-input');
if (inp) { try { inp.focus(); } catch (e) {} }
});
});
$$('#nx-c-list [data-nxc-pin]').forEach(function (b) {
b.addEventListener('click', function () { setPinned(id, b.getAttribute('data-nxc-pin')); toast(t('saved')); repaint(); });
});
$$('#nx-c-list [data-nxc-hide]').forEach(function (b) {
b.addEventListener('click', function () {
var cid = b.getAttribute('data-nxc-hide');
list.forEach(function (c) { if (c.id === cid) c.hidden = true; });
saveComments(id, list); repaint();
});
});
$$('#nx-c-list [data-nxc-unhide]').forEach(function (b) {
b.addEventListener('click', function () {
var cid = b.getAttribute('data-nxc-unhide');
list.forEach(function (c) { if (c.id === cid) c.hidden = false; });
saveComments(id, list); repaint();
});
});
$$('#nx-c-list [data-nxc-del]').forEach(function (b) {
b.addEventListener('click', function () {
var cid = b.getAttribute('data-nxc-del');
var rest = [];
list.forEach(function (c) { if (c.id === cid || c.parent === cid) return; rest.push(c); });
saveComments(id, rest);
repaint();
});
});
$$('#nx-c-list [data-nxc-rep]').forEach(function (b) {
b.addEventListener('click', function () {
var arr = LS.get('reports', []);
arr.push({ id: id, comment: b.getAttribute('data-nxc-rep'), by: me.username, ts: Date.now() });
LS.set('reports', arr);
toast(xl('reported'));
});
});
var phb = $('#nx-c-photo');
if (phb) phb.addEventListener('click', function () {
pickImage(function (url) { cmtPhoto = url; repaint(); }, 480);
});
var micb = $('#nx-c-mic');
if (micb) micb.addEventListener('click', function () { voiceInto($('#nx-c-input')); });
var send = function () {
var inp = $('#nx-c-input');
var v = inp ? inp.value.trim() : '';
if (!v && !cmtPhoto) return;
var list2 = commentStore(id);
var cid = 'c' + Date.now() + Math.floor(Math.random() * 100);
var c = { id: cid, user: me.username, text: v, ts: Date.now() };
if (cmtPhoto) c.photo = cmtPhoto;
if (cmtReply) {
c.parent = cmtReply.id;
var ru = cmtReply.user;
if (ru && ru !== me.username) notify(ru, 'reply', me.username, { text: v, postId: id });
}
list2.push(c);
saveComments(id, list2);
if (owner && owner !== me.username) notify(owner, 'comment', me.username, { text: v || '📷', postId: id });
cmtReply = null; cmtPhoto = '';
toast(t('commentSent') || xl('commentsWord'));
openComments(id);
};
var sb = $('#nx-c-send');
if (sb) sb.addEventListener('click', send);
var ci = $('#nx-c-input');
if (ci) ci.addEventListener('keydown', function (e) { if (e.key === 'Enter') send(); });
};
feedCard = function (p) {
var uname = p.username || p.user || '';
var info = personInfo(uname);
var liked = likedByMe(p.id);
var savedOn = isSaved(p.id);
var rec = recById(p.id) || {};
var hideLikes = rec.hideLikes && !(cu() && cu().username === uname);
var media;
if (p.mediaKey) {
media = p.kind === 'video'
? '<video data-media="' + p.mediaKey + '" playsinline loop controls preload="metadata"></video>'
: '<img data-media="' + p.mediaKey + '" alt="">';
} else {
media = '<span class="post-ph">' + I.image + '</span>';
}
var vis = rec.visibility || p.visibility || 'public';
var lockBadge = '';
if (vis === 'password') lockBadge = '<span class="nx-lock-badge">' + I.lock + ' ' + esc(xl('lockedPost')) + '</span>';
else if (vis === 'oneview') lockBadge = '<span class="nx-lock-badge">' + I.eye + ' ' + esc(xl('oneView')) + '</span>';
else if (vis === 'close') lockBadge = '<span class="nx-lock-badge">' + I.users + ' ' + esc(xl('closeFriends')) + '</span>';
var cc = commentsFor(p.id).length;
return '<article class="feed-card">' +
'<div class="feed-head">' +
'<button class="person-wrap" data-user="' + esc(uname) + '">' + avatarHtml(info, 'sm') +
'<span><span class="person-name" style="display:block">' + esc(info.name) + '</span>' +
'<span class="person-sub" style="display:block">@' + esc(uname) + ' · ' + fmtShortTime(p.ts) + '</span></span></button>' +
'<button class="icon-btn" data-postmenu="' + esc(p.id) + '" title="' + esc(t('moreOptions')) + '">' + I.more + '</button>' +
'</div>' +
'<div class="feed-media" data-dbl="' + esc(p.id) + '" style="position:relative">' + media + lockBadge + '<span class="big-heart">' + I.heart + '</span></div>' +
'<div class="feed-actions">' +
'<button class="feed-act ' + (liked ? 'liked' : '') + '" data-like="' + esc(p.id) + '">' + I.heart + (hideLikes ? '' : '<span class="like-count">' + fmt(likesFor(p.id).length) + '</span>') + '</button>' +
'<button class="feed-act" data-comment="' + esc(p.id) + '">' + I.chat + '<span>' + fmt(cc) + '</span></button>' +
'<button class="feed-act" data-share="' + esc(p.id) + '">' + I.share + '</button>' +
'<button class="feed-act ' + (savedOn ? 'saved-ac' : '') + '" data-save="' + esc(p.id) + '">' + I.bookmark + '</button>' +
'</div>' +
(p.caption ? '<div class="feed-cap">' + linkify(p.caption) + '</div>' : '') +
(rec.location ? '<div class="feed-views">' + esc(rec.location) + (rec.location && (LS.get('followedPlaces', {})[meName()] || []).indexOf(rec.location) >= 0 ? '' : '') + '</div>' : '') +
(rec.lyrics ? '<div class="feed-cap" style="font-weight:700">♪ ' + esc(rec.lyrics) + '</div>' : '') +
'<div class="feed-views">' + I.eye + ' ' + fmt(viewsOf(p.id)) + ' ' + esc(t('viewsWord')) + '</div>' +
'</article>';
};
function isUnlocked(id) { return ((LS.get('unlocked', {})[id]) || []).indexOf(meName()) >= 0; }
canSeeItem = function (it, viewer) {
if (!viewer) return false;
var owner = it.username || it.user;
if (owner === viewer) return true;
var rec = recById(it.id) || it;
var vis = rec.visibility || 'public';
if (vis === 'public') return true;
if (vis === 'followers') return followingOf(owner).indexOf(viewer) >= 0;
if (vis === 'close') return ((LS.get('closeFriends', {})[owner]) || []).indexOf(viewer) >= 0;
if (vis === 'password') return ((LS.get('unlocked', {})[it.id]) || []).indexOf(viewer) >= 0;
if (vis === 'oneview') {
var r2 = recById(it.id);
return !!(r2 && (r2.views || []).indexOf(viewer) < 0);
}
return false;
};
rawFeedItems = function () {
var items = [];
userPosts().forEach(function (p) {
if (p.archived) return;
items.push({
id: p.id, user: p.username, username: p.username, mediaKey: p.mediaKey, kind: p.kind,
caption: p.caption || '', ts: p.ts || 0, isReel: false,
tags: p.tags || [], visibility: p.visibility || 'public', views: (p.views || []).length,
location: p.location || '', lyrics: p.lyrics || ''
});
});
userReels().forEach(function (r) {
if (r.archived) return;
items.push({
id: r.id, user: r.username, username: r.username, mediaKey: r.mediaKey, kind: 'video',
caption: r.caption || '', ts: r.ts || 0, isReel: true,
tags: r.tags || [], visibility: r.visibility || 'public', views: (r.views || []).length,
location: r.location || '', lyrics: r.lyrics || ''
});
});
items.sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });
return items;
};
var _openPost = openPost;
function afterOpenPost(id) {
try {
var pv = document.getElementById('pv-share');
if (pv && pv.parentNode) {
var c = pv.cloneNode(true);
pv.parentNode.replaceChild(c, pv);
c.addEventListener('click', function () { openShareSheet(id); });
}
} catch (e) {}
}
function goVideoToReels(id) {
var rec = recById(id);
var it = feedItemById(id);
var isVid = (rec && rec.kind === 'video') || (it && it.kind === 'video');
if (!isVid) return false;
go('#/reels');
setTimeout(function () {
try {
var v = document.querySelector('video[data-reel="' + id + '"]');
if (v && v.scrollIntoView) v.scrollIntoView({ block: 'center' });
if (v) { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); }
} catch (e) {}
}, 350);
return true;
}
openPost = function (id) {
var me = cu();
var rec = recById(id);
if (rec && rec.visibility === 'password' && me && rec.username !== me.username && !isUnlocked(id)) {
openSheet(
'<div class="sheet-handle"></div><h3>' + esc(xl('lockedPost')) + '</h3>' +
'<div class="field"><input class="input" id="nx-pw-inp" type="password" placeholder="' + esc(xl('passwordPh')) + '"></div>' +
'<div class="err" id="nx-pw-err"></div>' +
'<button class="btn-grad" id="nx-pw-open" style="width:100%">' + esc(xl('unlock')) + '</button>'
);
var tryOpen = function () {
var v = ($('#nx-pw-inp') ? $('#nx-pw-inp').value : '') || '';
if (v === rec.password) {
var map = LS.get('unlocked', {});
map[id] = map[id] || [];
if (map[id].indexOf(me.username) < 0) map[id].push(me.username);
LS.set('unlocked', map);
closeSheet();
if (!goVideoToReels(id)) { _openPost(id); afterOpenPost(id); }
} else { var er = $('#nx-pw-err'); if (er) er.textContent = xl('passwordWrong'); }
};
$('#nx-pw-open').addEventListener('click', tryOpen);
var pinp = $('#nx-pw-inp');
if (pinp) pinp.addEventListener('keydown', function (e) { if (e.key === 'Enter') tryOpen(); });
return;
}
if (goVideoToReels(id)) return;
_openPost(id);
afterOpenPost(id);
};
window.__nxDebug = { commentStore: commentStore, saveComments: saveComments, cLikes: cLikes, toggleCLike: toggleCLike, pinnedFor: pinnedFor, setPinned: setPinned, recById: recById, shareMessage: shareMessage, openShareSheet: openShareSheet };
window.__NX1 = { tx: tx, xl: xl, todayStr: todayStr, fmtShortTime: fmtShortTime, recById: recById, updateRec: updateRec, baseUrl: baseUrl, profileUrl: profileUrl, postUrl: postUrl, pickImage: pickImage, openUrl: openUrl, voiceInto: voiceInto, speakText: speakText, openShareSheet: openShareSheet, isUnlocked: isUnlocked, injectCss: injectCss, afterOpenPost: afterOpenPost, goVideoToReels: goVideoToReels };
})();
