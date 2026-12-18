# Nova (नोव्हा)

Nova is a small social app for Android: feed, stories, reels, live, search, chat, a full-screen camera and profile pages. The interface is in Marathi by default with an English switch.

This first version is a local prototype: the screens are a web app (`web/`) shown inside a native Android WebView (`android/`). Accounts, posts, reels, stories, likes, comments and follows are kept on the phone itself (no server yet, no paid services).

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
- `tools/build_assets.py` – makes the launcher icons; the workflows run it before building
- `.github/workflows/build-apk.yml` – builds the APK and stores it as an artifact
- `.github/workflows/pages.yml` – publishes the web preview to GitHub Pages

The workflow generates the icons, copies `web/` into `android/app/src/main/assets/www/` and runs Gradle, so edit the sources in `web/`, `android/` and `tools/` only.

## Notes

- No paid services, no keys or secrets in the code.
- App id: `com.nova.app`; app name: Nova; icon from the Nova logo.
- Camera uses the phone camera; photos and videos are limited to 100 MB each.
- To preview the UI without Android: serve `web/` over http/https (the camera needs it) and open `index.html` in a browser.
