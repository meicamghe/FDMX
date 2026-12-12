# GNS Downloader 6.57

GNS Downloader is a cross-platform Python desktop download manager built with PySide6.

**فارسی:** [راهنمای فارسی نصب و استفاده](docs/README_FA.md)


## Browser extensions — Chrome and Firefox 1.4.4

Both browser extensions are version **1.4.4** and are intended for GNS Downloader **6.57**.

- [Browser extension installation and release guide](browser-extensions/README.md)
- [Privacy notice](browser-extensions/PRIVACY.md)
- [Reproducible source-build instructions](browser-extensions/SOURCE-BUILD.md)
- [Latest browser extension CI artifacts](https://github.com/meicamghe/FDMX/actions/workflows/build-browser-extensions.yml)
- [Approved 1.4.4 archive ZIP](https://github.com/meicamghe/FDMX/blob/main/browser-extensions/GNS-Downloader-browser-extensions-1.4.4-final.zip)
- Firefox updates use the existing [Mozilla Add-ons listing](https://addons.mozilla.org/en-US/firefox/addon/gns-download-manager/); Chrome can be loaded unpacked until Chrome Web Store review is complete.


## Current version

- Application version: **6.57**
- Main source: `FDMX_v6_50.py`
- Python version: **3.12**
- Windows packages: Windows 10/11, x64
- Linux source launch: `python ubuntu.py` (same current application source)
- Appearance: Windows 11 Fluent on Windows; Ubuntu Yaru automatically on Linux.
- There is no Theme Studio or Plugin Manager in the desktop interface.

## What's new in 6.57

- Added download-list import from CSV and JSON, alongside CSV/JSON export, with duplicate and invalid-row checks.
- Added a live per-download details window with a persistent downloaded/total progress bar and clear completion actions.
- Added **Show in Folder** for completed files, including file selection in the platform file manager where supported.
- Added user-configurable multi-part HTTP downloads (1–16 connections), with the ability to increase connections during an active transfer. Remaining byte ranges are safely repartitioned while retaining completed bytes, with a recovery marker to roll back interrupted migrations; pause/resume manifests remain supported.
- Improved the download list, task ordering, per-download post-completion actions, and GitHub artifact authentication handling.
- The current companion browser package and maintained source/build workflow are **1.4.4**, compatible with desktop **6.57**.

Read the [GNS Downloader 6.57 release notes](docs/releases/6.57.md). Historical notes for earlier versions remain in [`docs/releases/`](docs/releases/). The maintained application source is `FDMX_v6_50.py`.

## Browser integration — current extension 1.4.4

The current browser package is **1.4.4**, intended to work with desktop **6.57** and its local browser bridge. The detailed feature history below describes the earlier integration baseline.

- Direct file links and browser downloads are automatically handed to GNS Downloader. If the desktop app is closed, the registered `gnsdownloader://` protocol launches it and queues the URL.
- Right-click links in Chrome or Firefox and choose **Download with GDM**; the extension icon is included.
- Pages exposing direct audio/video URLs show a media prompt. YouTube pages ask the desktop `yt-dlp` engine for available video resolutions and audio bitrates, including audio-only.
- **Tools → Install browser extensions…** in the desktop app explains Firefox AMO installation and Chrome Developer mode / Load unpacked installation.
- The existing Firefox AMO listing and Gecko ID (`fdmx-browser@gns.local`) are retained for an in-place update.

Use the maintained source and [browser extension build workflow](https://github.com/meicamghe/FDMX/actions/workflows/build-browser-extensions.yml) for reproducible 1.4.4 builds, or download the [approved 1.4.4 archive](https://github.com/meicamghe/FDMX/blob/main/browser-extensions/GNS-Downloader-browser-extensions-1.4.4-final.zip).

### Install Chrome extension

1. Download the [approved browser extension 1.4.4 archive](https://github.com/meicamghe/FDMX/blob/main/browser-extensions/GNS-Downloader-browser-extensions-1.4.4-final.zip).
2. Extract the archive, then extract the Chrome ZIP included inside it.
3. Open `chrome://extensions`, enable **Developer mode**, click **Load unpacked**, and select the extracted Chrome extension folder containing `manifest.json`.

### Install or update Firefox

Use the [GNS Download Manager AMO listing](https://addons.mozilla.org/en-US/firefox/addon/gns-download-manager/). Use the current version shown on the Mozilla Add-ons listing; temporary Developer Edition testing is available through `about:debugging#/runtime/this-firefox` → **Load Temporary Add-on**.


- YouTube video and audio downloads use the optional `yt-dlp` runtime. Best-quality video merging requires FFmpeg; audio-only downloads do not.
- Download proxy support includes HTTP, HTTPS, SOCKS4, SOCKS4a, SOCKS5 and SOCKS5h. SOCKS support is bundled through PySocks in the packaged build. Proxy entries require a hostname and port; endpoint paths, query strings and fragments are rejected instead of silently ignored.
- The updater checks published stable releases, selects the highest valid numeric version tag, verifies installer size and a GitHub SHA-256 digest when available, and supports canceling an in-progress installer download.
- Portable/source builds open the release page; automatic Setup installation is intended for the installed Windows build.

The 6.57 Windows installer, portable ZIP and Ubuntu/Debian package were built and smoke-tested by CI. Offline regression tests do not replace live YouTube/proxy network tests or manual GUI testing.

## What's new in 6.42

- Corrected line-break rendering in GitHub release notes shown by the in-app updater, with a useful fallback when notes are empty.
- Fixed the Windows installer icon path so the generated application icon is resolved reliably during setup compilation.
- Carries forward the 6.41 download engine, configurable part counts, and safer resume behavior.

## What's new in 6.41

- New downloads use a fixed **8-part** layout by default; the setting allows **1–16 parts** per file. Adaptive speed probing and automatic part selection have been removed.
- Existing partial downloads keep their saved byte-range layout, so changing the setting does not corrupt resume data.
- The updater shows the target version and release notes and asks once before downloading. After download and integrity verification, installation starts without a second confirmation.
- The Linux application icon and the in-app icon now share the white tile and red G branding.
- CI branch builds create temporary artifacts; permanent GitHub Releases are published only from version tags.

## Features introduced in 6.40 (historical)

- **Help → Check for updates** checks the latest public GitHub Release, compares versions, downloads the Windows Setup asset, validates its size and SHA-256 digest when provided by GitHub, and offers to launch the installer.
- About dialog credits: **Created by MeysamGNS**, developed with assistance from **ChatGPT**.
- Ubuntu Yaru appearance automatically selected on Linux while preserving Windows 11 Fluent on Windows.
- The earlier adaptive download engine has been replaced in 6.41 by predictable, user-configurable fixed part counts.
- Per-download details switch to **Open** and **Close** after successful completion.

The download engine preserves each task's original byte-range map across pause/resume.

## Windows and Linux downloads

The permanent **GNS Downloader 6.57** release is published. Download the official packages below:

- **Windows Setup:** [GNS-Downloader-Setup.exe](https://github.com/meicamghe/FDMX/releases/download/6.57/GNS-Downloader-Setup.exe)
- **Windows Portable:** [GNS-Downloader-Portable-Windows-x64.zip](https://github.com/meicamghe/FDMX/releases/download/6.57/GNS-Downloader-Portable-Windows-x64.zip)
- **Ubuntu/Debian AMD64:** [GNS-Downloader-6.57-amd64.deb](https://github.com/meicamghe/FDMX/releases/download/6.57/GNS-Downloader-6.57-amd64.deb)
- **All files and release notes:** [GNS Downloader 6.57 — GitHub Release](https://github.com/meicamghe/FDMX/releases/tag/6.57)

The companion browser extension is distributed separately as version **1.4.4**.

- **[Windows Setup artifact](https://github.com/meicamghe/FDMX/actions/runs/48526930082)** — download `GNS-Downloader-Setup-v6.57` from the run's Artifacts section.
- **[Windows Portable artifact](https://github.com/meicamghe/FDMX/actions/runs/48526930082)** — download `GNS-Downloader-Portable-v6.57` from the same run.
- **[Ubuntu/Debian DEB artifact](https://github.com/meicamghe/FDMX/actions/runs/48526930136)** — download `GNS-Downloader-Linux-DEB-v6.57` from the Linux run.

These artifacts expire on **24 December 2026**. A permanent 6.57 GitHub Release has not yet been published. The browser package is separate: [GNS Downloader browser extension 1.4.4](https://github.com/meicamghe/FDMX/blob/main/browser-extensions/GNS-Downloader-browser-extensions-1.4.4-final.zip); Firefox installation uses the [Mozilla Add-ons listing](https://addons.mozilla.org/en-US/firefox/addon/gns-download-manager/).

The in-app installer update is intended for the installed Windows build. Portable and source-based copies open the release page so you can replace the folder with the new Portable ZIP.

## Linux installation (Ubuntu and Debian)

The native **Ubuntu/Debian AMD64 `.deb` package** for version 6.57 is available directly from the [official release](https://github.com/meicamghe/FDMX/releases/download/6.57/GNS-Downloader-6.57-amd64.deb). You do **not** need Wine. The Linux build uses the same maintained application source and selects the Ubuntu Yaru appearance automatically. An AppImage or Flatpak is not provided yet.

### Quick install: official Linux package

The ready-to-install **AMD64 `.deb` package** is published as a permanent asset: [GNS-Downloader-6.57-amd64.deb](https://github.com/meicamghe/FDMX/releases/download/6.57/GNS-Downloader-6.57-amd64.deb). Install it with APT; this does not require Git, Python, a virtual environment, or Wine.

Check the system architecture (it should print `amd64`):

```bash
dpkg --print-architecture
```

Download and install the package (APT will resolve its declared system dependencies):

```bash
sudo apt install ./GNS-Downloader-6.57-amd64.deb
```

Launch **GNS Downloader** from the desktop application menu, or run `gns-downloader` in a terminal. The package is built and smoke-tested on Ubuntu 22.04 AMD64. AppImage and Flatpak are not provided yet.

### Alternative: run from source (requires Git and Python 3.12)

1. Install the Qt runtime libraries (Ubuntu/Debian):

```bash
sudo apt update
sudo apt install -y git libegl1 libgl1 libxkbcommon0 libdbus-1-3
```

2. Make sure **Python 3.12** is installed. This is the Python version used by the project CI. Check it with:

```bash
python3.12 --version
```

If Python 3.12 is missing, install it for your distribution:

**Ubuntu 24.04 LTS** (available in the standard repositories):

```bash
sudo apt update
sudo apt install -y python3.12 python3.12-venv python3-pip
```

**Ubuntu 22.04 or Debian 12:** the standard repositories do not provide Python 3.12 as the default interpreter. Install the standalone Python manager `uv`, then download Python 3.12:

```bash
curl -LsSf https://astral.sh/uv/install.sh | sh
uv python install 3.12
```

If `uv` is not found, open a new terminal.

3. Download the source and create an isolated environment:

```bash
git clone https://github.com/meicamghe/FDMX.git
cd FDMX
```

On Ubuntu 24.04, create the environment with:

```bash
python3.12 -m venv .venv
```

On Ubuntu 22.04 or Debian 12, use:

```bash
uv venv --python 3.12 --seed .venv
```

Then activate the environment and install the application dependency:

```bash
source .venv/bin/activate
python -m pip install --upgrade pip
python -m pip install PySide6-Essentials yt-dlp PySocks
```

4. Start the application:

```bash
python ubuntu.py
```

You can also launch the maintained source directly with `python FDMX_v6_50.py`. Run these commands from the project directory and activate `.venv` again after opening a new terminal:

```bash
cd FDMX
source .venv/bin/activate
python ubuntu.py
```

**Troubleshooting:** If Qt reports that the `xcb` platform plugin or a shared library is missing, install the additional Ubuntu/Debian Qt XCB libraries and retry:

```bash
sudo apt install -y libxcb-cursor0 libxcb-xinerama0 libxcb-icccm4 libxcb-keysyms1 libxcb-render-util0
```

If the window does not appear, make sure you are running inside a graphical desktop session (not a text-only SSH session). For a clean reinstall of Python dependencies, run `python -m pip install --force-reinstall PySide6-Essentials` while the virtual environment is active.

## Run from source on Windows

Install **Python 3.12** and the application dependency:

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install PySide6-Essentials yt-dlp PySocks
python FDMX_v6_50.py
```

## Build Windows packages

Windows executables are built on Windows (PyInstaller is not a cross-compiler). Use Python 3.12, PySide6-Essentials, PyInstaller, Pillow and Inno Setup. The reproducible build and smoke tests are defined in [the GitHub Actions workflow](.github/workflows/build-fdmx-windows.yml).

## Browser extensions and privacy

Chrome and Firefox extension sources are in `browser-extensions/`. The desktop bridge listens only on `127.0.0.1:38471`; do not expose it on a LAN or public interface.

Task state and download history are stored under the user's home directory in `.fdmx`. Download URLs can contain private tokens; remove them from logs and bug reports before sharing.

## Tests

```bash
python -m py_compile FDMX_v6_50.py ubuntu.py
python -m unittest discover -s tests -p "test_youtube_integration_regressions.py" -v
python -m unittest discover -s tests -p "test_gns_downloader_regressions.py" -v
python -m unittest discover -s tests -p "test_download_list_roundtrip.py" -v
```

The maintained application entry point is `FDMX_v6_50.py`; `ubuntu.py` starts the Linux desktop build. Historical 6.x source snapshots may remain in the repository, but they are not the supported launch target.

Review [LICENSE-NOTICE.md](LICENSE-NOTICE.md) before redistributing source or binaries.
