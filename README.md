# Nova (नोव्हा)

Nova is a small social app for Android: feed, stories, reels, live, search, chat, a full-screen camera and profile pages. The interface is in Marathi by default with an English switch.

This first version is a local prototype: the screens are a web app (`web/`) shown inside a native Android WebView (`android/`). Accounts, posts, reels, stories, likes, comments and follows are kept on the phone itself (no paid services). A small phone-as-server for sharing data between phones is included in `server/`; the app is not wired to it yet (see "फोनवर सर्व्हर चालवणे" and the next step below).

A fresh install starts empty: there are no sample posts, reels, stories, chats, trends or suggested people. Everything shown is what the user uploads or records.

## What works

- Login, signup (optional phone OTP, private/public choice), language switch, forgot password
- Home feed with a clear Upload button (photo or video from the phone, up to 100 MB) and camera capture; uploaded items appear in the feed right away
- Stories: shoot or upload a photo/video as a story, story ring on Home, full story viewer
- Reels: vertical reels from uploaded or recorded videos, with like, comment, share, download and copy caption
- Live: a live-style camera broadcast screen with LIVE badge, timer, camera flip, live message box and end-live button (camera preview only; online streaming needs servers and comes later)
- Search over your posts and reels by caption, hashtag or username
- Profiles: your own profile (verified tick only here), other local accounts' profiles (tap any name or avatar), follow/unfollow, message
- Likes and comments saved on the phone
- Settings: edit profile, account centre (change password), notifications, private account, light/dark/system theme, language, help, about, log out, delete account
- Every button on every screen does something

## Build the APK (free, on GitHub Actions)

Every push to `main` runs `.github/workflows/build-apk.yml`, which builds a debug APK and uploads it as the workflow artifact **nova-debug-apk**.

To build by hand:

1. Open the repository on GitHub → **Actions**
2. Pick **Build Nova APK** → **Run workflow**
3. When it finishes, open the run and download the **nova-debug-apk** artifact (it is a zip containing `app-debug.apk`)

## Web preview

Every push to `main` also runs `.github/workflows/pages.yml`, which publishes `web/` to GitHub Pages at https://usagaminghubcom-oss.github.io/nova/

## Project layout

- `web/` – the app itself (HTML, CSS, JS, logo)
- `android/` – the Android WebView wrapper (`com.nova.app`, Java, Gradle)
- `server/nova-server.js` – the tiny phone server: serves `web/` and a JSON API for accounts, posts, follows, comments and media, stored in a `data.json` file on the phone (one file, no dependencies, Node.js only)
- `tools/build_assets.py` – makes the launcher icons; the workflows run it before building
- `.github/workflows/build-apk.yml` – builds the APK and stores it as an artifact
- `.github/workflows/pages.yml` – publishes the web preview to GitHub Pages

The workflow generates the icons, copies `web/` into `android/app/src/main/assets/www/` and runs Gradle, so edit the sources in `web/`, `android/` and `tools/` only.

## Notes

- No paid services, no keys or secrets in the code.
- App id: `com.nova.app`; app name: Nova; icon from the Nova logo.
- Camera uses the phone camera; photos and videos are limited to 100 MB each.
- To preview the UI without Android: serve `web/` over http/https (the camera needs it) and open `index.html` in a browser.

## फोनवर सर्व्हर चालवणे (फोनच सर्व्हर)

Nova चा डेटा (खाती, पोस्ट, फॉलो, कमेंट) फोनवरच एका `data.json` फाइलमध्ये ठेवणारा छोटा सर्व्हर `server/nova-server.js` आहे. एकच फाइल, बाहेरचं काहीही इन्स्टॉल करायचं नाही, फक्त Node.js लागतो.

फोनवर एकदाच करायचं:

1. Termux ॲप इन्स्टॉल करा (F-Droid वरून, मोफत).
2. Termux उघडा आणि खालील ओळ टाइप करून Enter दाबा:
   `pkg update && pkg install nodejs git`
3. कोड फोनवर आणा:
   `git clone https://github.com/usagaminghubcom-oss/nova.git`
   `cd nova`

रोज चालू करायचं:

`node server/nova-server.js`

स्क्रीनवर दोन पत्ते दिसतील:

- `http://localhost:8080`: फोनवरचा पत्ता; फोनच्या Chrome मध्ये हा उघडा
- `http://192.168.x.x:8080`: हा पत्ता एकाच Wi-Fi वरच्या मित्रांना पाठवा; त्यांच्या फोनमध्येही Nova उघडेल

टीपा:

- सर्व्हर चालू ठेवताना Termux मध्ये `termux-wake-lock` लिहा आणि फोन चार्जिंगला लावा; नाहीतर Android स्लीपमध्ये सर्व्हर बंद करू शकतो.
- बंद करायचं असेल तर Termux मध्ये Ctrl+C.
- एखाद्या पत्त्यावर आधीच काही चालू असेल तर `node server/nova-server.js --port 8081` असं दुसरा पोर्ट द्या.
- डेटा मागे घ्यायचा असेल तर `server/data.json` ची प्रत ठेवा; ती फाइलच पूर्ण डेटा आहे.

काय चालतं आणि काय नाही (स्पष्ट शब्दांत):

- फोन चालू, नेट चालू आणि Termux मध्ये सर्व्हर चालू असेल तरच ॲप चालतं. फोन बंद किंवा नेट गेलं की सर्व्हर बंद, कोणालाही काही दिसत नाही.
- `192.168.x.x` पत्ता फक्त त्याच Wi-Fi वरच्या लोकांना उघडतो. दुसऱ्या गावातल्या किंवा मोबाइल डेटावरच्या माणसाला उघडायचं असेल तर मोफत टनेल (उदा. Cloudflare चा quick tunnel) लागतो; तो अजून जोडलेला नाही.
- हे `http://` आहे, `https://` नाही. घरच्या Wi-Fi साठी ठीक आहे; पत्ता सार्वजनिक ठिकाणी पसरवू नका.
- `data.json` मध्ये पासवर्ड hash करून ठेवले जातात, तरी ही फाइल कोणाला पाठवू नका आणि GitHub वर टाकू नका (`.gitignore` मध्ये तिची नावे टाकली आहेत).
- सध्या ॲप अजून या सर्व्हरशी बोलत नाही; ॲपचा डेटा फोनच्या ब्राउझरमध्येच राहतो. सर्व्हर तयार आहे; ॲपला त्याच्याशी जोडणं हा पुढचा टप्पा.
- शेकडो लोकांसाठी एका फोनचा सर्व्हर पुरणार नाही; मग खरं होस्टिंग लागेल.

## Next step: connect the app to the server

Right now `web/js/*.js` keeps everything in the phone's browser (`localStorage` keys `nova.*` and IndexedDB `nova-media`). `server/nova-server.js` is ready; the app is not calling it yet. The wiring, in order:

1. New file `web/js/nova-api.js` (loaded after `js/strings.js`, before `js/app.js`) that exposes `window.NovaAPI`:
   - `base()`: `location.origin` when the app is opened from nova-server (e.g. `http://192.168.1.5:8080`); otherwise a server address saved from Settings as `nova.serverUrl` (the APK and GitHub Pages need it typed in).
   - `signup(username, password, name)`, `login(username, password)` (save the token in `nova.token`), `me()`, `logout()`.
   - `uploadMedia(file)` -> `POST /api/media` with the file as the raw body and its `Content-Type`, returns `{id, url}`; pass the `id` as `media` when creating the post.
   - `posts({user, limit})`, `createPost({kind, caption, media, visibility})`, `like(postId, on)`, `view(postId)`, `comments(postId)`, `comment(postId, text)`.
   - `follow(username, on)`, `profile(username)`.
   - Every call sends `Authorization: Bearer <token>`; the full endpoint list is in the header comment of `server/nova-server.js`.
2. Replace the storage reads and writes in `app.js`, `app2.js`, `views.js` and `pages.js` with `NovaAPI` calls (accounts, feed/posts, stories, reels, follows, likes, comments, search). Keep the current `localStorage` code as the fallback: when the server cannot be reached, show the local data and a Marathi "सर्व्हर बंद आहे" banner.
3. Settings: a "सर्व्हर पत्ता" field for the APK/Pages build, with a check (`GET /api/health`) and save.
4. Android: add `android:usesCleartextTraffic="true"` to `<application>` in `android/app/src/main/AndroidManifest.xml` so the WebView may open the plain `http://` phone address (`INTERNET` is already allowed).
5. Test on the phone: run `node server/nova-server.js`, open `http://localhost:8080`, sign up two accounts, post a photo from one, follow from the other, like and comment; then open the same address from a second phone on the same Wi-Fi.
