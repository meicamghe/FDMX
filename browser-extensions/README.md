# GNS Downloader Browser Extensions 1.4.5

Official Chrome and Firefox companion extensions for **GNS Downloader 6.58 or newer**. Both browser packages are versioned **1.4.5**. [Download the 1.4.5 release archive after publication](https://github.com/meicamghe/FDMX/releases/download/6.58/GNS-Downloader-browser-extensions-1.4.5-final.zip).

## What's included in 1.4.5

- Matching Chrome and Firefox page-media inventory, including direct audio/video sources and downloadable file links.
- User-controlled page detection, persistent enable/disable setting, page-level dismiss control and format filtering.
- A larger, high-contrast in-page panel close button with keyboard-focus styling and an accessible label.
- **Download current page** opens the desktop Website Grabber so the user can review discovered site files before queueing.
- YouTube pages offer separate video-quality and audio-only choices using the desktop `yt-dlp` engine.
- Toolbar popup displays the installed extension version and checks the local desktop version against the latest stable GitHub release.
- Normal HTTP/HTTPS browser downloads are handed to GNS Downloader. If the desktop app is closed, the registered `gnsdownloader://` protocol can launch it; the browser transfer is only canceled after a successful handoff.
- GitHub Actions artifact downloads use the browser's signed-in session. Cookies are never read, exported, logged, or persisted.

## Desktop requirement

Install **GNS Downloader 6.58 or newer**. The desktop app registers the `gnsdownloader://` URL protocol and exposes a loopback-only bridge on `127.0.0.1:38471`.

The first time a browser opens the external protocol, the browser or operating system may ask permission to open GNS Downloader. Approve that one-time prompt.

## Firefox — Mozilla Add-ons

Existing Mozilla listing:

https://addons.mozilla.org/en-US/firefox/addon/gns-download-manager/

The Gecko ID remains `fdmx-browser@gns.local`. Submit version **1.4.5** as an update to this existing AMO listing, not as a new add-on. Upload `GNS-Downloader-Firefox-1.4.5.xpi` and the matching `GNS-Downloader-AMO-Source-1.4.5.zip`, then complete Mozilla's review/signing process. A successful CI build does not mean Mozilla has approved or published the update.

For temporary testing in Firefox Developer Edition:
1. Open `about:debugging#/runtime/this-firefox`.
2. Choose **Load Temporary Add-on**.
3. Select `GNS-Downloader-Firefox-1.4.5.xpi`.

Temporary add-ons are removed when Firefox closes.

## Chrome — load unpacked

1. Open the [GNS Downloader browser-extension build workflow](https://github.com/meicamghe/FDMX/actions/workflows/build-browser-extensions.yml).
2. Open the latest successful run and download `GNS-Downloader-browser-extensions-1.4.5`.
3. Extract the artifact ZIP, then extract `GNS-Downloader-Chrome-1.4.5.zip`.
4. Open `chrome://extensions`.
5. Enable **Developer mode**, click **Load unpacked**, and select the extracted Chrome extension folder containing `manifest.json`.

Keep the extracted folder in place. To update, load the new folder and remove the previous unpacked copy.

For one-click installation, submit the Chrome package to the Chrome Web Store and complete Google's review. Until approval and publication, Developer mode is the supported installation method.

## Automatic downloads and privacy

Privacy notice: [PRIVACY.md](PRIVACY.md).

The extension sends selected page/media URLs to the local GNS bridge. It does not upload browsing history or page content to a GNS cloud service. It does not read or export browser cookies. GitHub's own browser session is used by the browser for authenticated artifact redirects.

The bridge binds only to loopback. Do not expose port 38471 to the LAN or Internet. Page inspection is performed locally.

## Limitations

- Browser-only `blob:` URLs and DRM-protected media cannot be passed as ordinary direct downloads.
- Some sites expose segmented or encrypted streams rather than a direct media URL. Detection may identify the player without being able to retrieve the media.
- YouTube format availability depends on the installed `yt-dlp` version, network access and video restrictions. FFmpeg is needed to merge separate best-quality video and audio streams.
- A browser may require a one-time confirmation before launching the external desktop protocol handler.

## Packaging and validation

The GitHub Actions workflow validates both manifests and JavaScript sources, runs browser handoff regression tests, reproducibly builds the Chrome ZIP, Firefox XPI and Mozilla source archive, and checks that all three archives contain the expected files. CI success does not replace manual interaction testing in real Chrome and Firefox profiles.
