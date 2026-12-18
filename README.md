# Nova (नोव्हा)

Nova is a small social app for Android: feed, stories, reels, chat, a full-screen camera and a profile page. The interface is in Marathi by default with an English switch.

This first version is a local prototype: the screens are a web app (`web/`) shown inside a native Android WebView (`android/`). Accounts, posts, likes and chats are kept on the phone itself (no server yet).

## Build the APK (free, on GitHub Actions)

Every push to `main` runs `.github/workflows/build-apk.yml`, which builds a debug APK and uploads it as the workflow artifact **nova-debug-apk**.

To build by hand:

1. Open the repository on GitHub → **Actions**
2. Pick **Build Nova APK** → **Run workflow**
3. When it finishes, open the run and download the **nova-debug-apk** artifact (it is a zip containing `app-debug.apk`)

## Web preview

Every push to `main` also runs `.github/workflows/pages.yml`, which publishes `web/` to GitHub Pages at https://usagaminghubcom-oss.github.io/nova/

## Project layout

- `web/` – the app itself (HTML, CSS, JS, SVG images, logo)
- `android/` – the Android WebView wrapper (`com.nova.app`, Java, Gradle)
- `tools/build_assets.py` – makes the launcher icons (from `web/img/logo.jpg`) and the two short reel videos; the workflows run it before building
- `.github/workflows/build-apk.yml` – builds the APK and stores it as an artifact
- `.github/workflows/pages.yml` – publishes the web preview to GitHub Pages

The workflow generates the icons/videos, copies `web/` into `android/app/src/main/assets/www/` and runs Gradle, so edit the sources in `web/`, `android/` and `tools/` only.

## Notes

- No paid services, no keys or secrets in the code.
- App id: `com.nova.app`; app name: Nova; icon from the Nova logo.
- Camera uses the phone camera; videos are limited to 100 MB.
- To preview the UI without Android: run `python3 tools/build_assets.py` once, then open `web/index.html` in a browser (served over http/https, because the camera needs it).
