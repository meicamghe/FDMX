(() => {
  if (window.__gnsDownloaderMediaUI) return;
  window.__gnsDownloaderMediaUI = true;
  let dismissedHref = "";
  let enabled = true;
  let observer = null;
  const api = (typeof browser !== "undefined" ? browser : chrome);

  const runtime = chrome.runtime;
  const isYouTube = /(^|\.)youtube\.com$|(^|\.)youtu\.be$/i.test(location.hostname);
  const directUrl = value => {
    if (!value) return "";
    try {
      const url = new URL(value, location.href);
      return /^https?:$/.test(url.protocol) ? url.href : "";
    } catch (_) { return ""; }
  };

  function request(message) {
    return new Promise(resolve => {
      try {
        runtime.sendMessage(message, response => {
          if (chrome.runtime.lastError) resolve({ok: false, error: chrome.runtime.lastError.message});
          else resolve(response || {ok: false, error: "No response from GNS Downloader"});
        });
      } catch (error) { resolve({ok: false, error: error.message}); }
    });
  }

  function buildPanel() {
    const host = document.createElement("div");
    host.id = "gns-downloader-media-panel";
    host.style.cssText = "position:fixed;right:22px;bottom:22px;z-index:2147483647;";
    const shadow = host.attachShadow({mode: "closed"});
    shadow.innerHTML = `
      <style>
        .card{width:min(440px,calc(100vw - 36px));max-height:70vh;overflow:auto;box-sizing:border-box;padding:14px;border-radius:12px;background:#17191f;color:#f5f5f5;font:13px/1.45 Arial,sans-serif;box-shadow:0 8px 30px #0008;border:1px solid #454852}
        .head{display:flex;align-items:center;gap:9px;margin-bottom:8px;font-size:14px;font-weight:700}
        .mark{width:24px;height:24px;border-radius:6px;background:#fff;color:#e2231a;display:grid;place-items:center;font:bold 20px Arial}
        p{margin:5px 0 10px;color:#c8ccd5}.actions{display:flex;gap:7px;margin-top:10px}
        button,select{font:inherit;border-radius:7px;padding:8px;border:1px solid #626775}
        button{background:#bd1825;color:white;font-weight:700;cursor:pointer;flex:1}
        button.secondary{background:#30343d;color:#eee}.close{background:transparent;border:0;color:#aaa;padding:0 4px;flex:none}
        select{width:100%;background:#242832;color:white}
        .status{font-size:12px;color:#c8ccd5;min-height:17px;margin-top:8px}.media-list{max-height:38vh;overflow:auto;display:grid;gap:7px}.media-item{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center;padding:8px;border:1px solid #454852;border-radius:8px}.media-details{min-width:0;display:grid;gap:3px}.media-details strong{overflow-wrap:anywhere}.media-details small{color:#bdc4d0;font-size:11px}.media-url{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:290px}.media-item button{flex:none}.setting{display:flex;align-items:center;gap:7px;color:#c8ccd5;font-size:12px;margin-top:9px}
      </style>
      <div class="card">
        <div class="head"><span class="mark">G</span><span>GNS Downloader</span><button class="close" title="Close">×</button></div>
        <p class="message"></p>
        <div class="choices"></div>
        <button class="site-scan secondary" style="width:100%;margin-top:8px">Download entire site with Grabber</button>
        <label class="setting"><input class="media-enabled" type="checkbox" checked> Enable media detection on websites</label>
        <div class="status"></div>
      </div>`;
    shadow.querySelector(".close").addEventListener("click", () => { dismissedHref = location.href; host.remove(); });
    shadow.querySelector(".site-scan").addEventListener("click", async () => {
      const button = shadow.querySelector(".site-scan");
      button.disabled = true;
      shadow.querySelector(".status").textContent = "Opening the full-site scanner in GNS Downloader…";
      const result = await request({type:"GNS_OPEN_WEBSITE",url:location.href});
      shadow.querySelector(".status").textContent = result && result.ok ? "Website scanner opened. Review discovered files before queueing." : ((result && result.error) || "Could not open website scanner.");
      button.disabled = false;
    });
    const mediaToggle = shadow.querySelector(".media-enabled");
    mediaToggle.checked = enabled;
    mediaToggle.addEventListener("change", async () => {
      enabled = mediaToggle.checked;
      try { await api.storage.sync.set({gnsMediaDetectionEnabled: enabled}); } catch (_) {}
      if (!enabled) { dismissedHref = location.href; host.remove(); }
    });
    document.documentElement.appendChild(host);
    return {host, shadow};
  }

  async function showYouTubePanel() {
    if (document.getElementById("gns-downloader-media-panel")) return;
    const {host, shadow} = buildPanel();
    shadow.querySelector(".message").textContent = "Finding available video qualities and audio…";
    shadow.querySelector(".status").textContent = "Checking with GNS Downloader";
    const response = await request({type: "GNS_YOUTUBE_FORMATS", url: location.href});
    if (!host.isConnected) return;
    if (!response || !response.ok) {
      shadow.querySelector(".message").textContent = "YouTube media detected.";
      shadow.querySelector(".status").textContent = response && response.error ? response.error : "Open GNS Downloader 6.53 or newer.";
      return;
    }
    shadow.querySelector(".message").textContent = response.title || "Choose a YouTube download format";
    const choices = shadow.querySelector(".choices");
    const select = document.createElement("select");
    select.setAttribute("aria-label", "Download format");
    for (const quality of (response.qualities || [{label:"Best available",height:0}])) {
      const option = document.createElement("option");
      option.value = "video:" + Number(quality.height || 0);
      option.textContent = "Video · " + quality.label;
      select.appendChild(option);
    }
    if (response.audio_available !== false) {
      const audioQualities = response.audio_qualities || [{label:"Best audio",bitrate:0}];
      for (const quality of audioQualities) {
        const option = document.createElement("option");
        option.value = "audio:0:" + Number(quality.bitrate || 0);
        option.textContent = "Audio only · " + quality.label;
        select.appendChild(option);
      }
    }
    choices.appendChild(select);
    const actions = document.createElement("div");
    actions.className = "actions";
    const download = document.createElement("button");
    download.textContent = "Download with GNS";
    download.addEventListener("click", async () => {
      const [mediaType, height, audioBitrate] = select.value.split(":");
      download.disabled = true;
      shadow.querySelector(".status").textContent = "Sending to GNS Downloader…";
      const result = await request({
        type: "GNS_YOUTUBE_DOWNLOAD", url: location.href,
        media_type: mediaType, height: Number(height || 0), audio_bitrate: Number(audioBitrate || 0)
      });
      shadow.querySelector(".status").textContent = result && result.ok
        ? "Added to the GNS Downloader queue."
        : (result && result.error) || "Could not start the download.";
      download.disabled = false;
    });
    const dismiss = document.createElement("button");
    dismiss.className = "secondary";
    dismiss.textContent = "Not now";
    dismiss.addEventListener("click", () => { dismissedHref = location.href; host.remove(); });
    actions.append(download, dismiss);
    choices.appendChild(actions);
    shadow.querySelector(".status").textContent = "Select video quality or audio only.";
  }

  function findDirectMedia() {
    const found = new Map();
    const add = (raw, hint) => {
      const url = directUrl(raw);
      if (!url) return;
      const path = new URL(url).pathname;
      const segmented = hint === "stream" || /\.(?:m3u8|mpd)$/i.test(path);
      const mediaExt = /\.(?:aac|flac|m4a|mp3|oga|ogg|opus|wav|avi|m4v|mkv|mov|mp4|mpeg|mpg|webm)$/i.test(path);
      if (!segmented && !mediaExt && !hint) return;
      if (!found.has(url)) {
        const audio = hint === "audio" || /\.(?:aac|flac|m4a|mp3|oga|ogg|opus|wav)$/i.test(path);
        found.set(url, {
          url, type: segmented ? (audio ? "Audio stream" : "Video stream") : (audio ? "Audio" : "Video"),
          name: decodeURIComponent(path.split("/").pop() || "media"),
          format: (path.match(/\.([a-z0-9]+)$/i) || [])[1]?.toUpperCase() || "Unknown",
          size: "Checking…", segmented
        });
      }
    };
    document.querySelectorAll("video,audio").forEach((element, index) => {
      const kind = element.tagName.toLowerCase();
      const sources = Array.from(element.querySelectorAll("source"));
      const candidates = [element.currentSrc, element.src, ...sources.map(source => source.src || source.getAttribute("src"))];
      const directCandidates = candidates.map(directUrl).filter(Boolean);
      add(element.currentSrc, kind); add(element.src, kind);
      sources.forEach(source => {
        const streamHint = /mpegurl|dash\\+xml/i.test(source.type || "") ? "stream" : kind;
        add(source.src || source.getAttribute("src"), streamHint);
      });
      if (!directCandidates.length) {
        const key = "hidden:" + kind + ":" + index;
        found.set(key, {url:"",type:kind === "audio" ? "Audio stream" : "Video stream",name:"Hidden media stream",format:"MSE / Blob",size:"Unknown size",segmented:true});
      }
    });
    document.querySelectorAll("a[href]").forEach(anchor => add(anchor.href, ""));
    try {
      performance.getEntriesByType("resource").forEach(entry => add(entry.name, entry.initiatorType === "audio" || entry.initiatorType === "video" ? entry.initiatorType : ""));
    } catch (_) {}
    return [...found.values()];
  }

  async function showDirectMediaPanel(items) {
    if (!items.length || document.getElementById("gns-downloader-media-panel")) return;
    const {host, shadow} = buildPanel();
    shadow.querySelector(".message").textContent = items.length + " media file(s) detected on this page.";
    const choices = shadow.querySelector(".choices");
    choices.classList.add("media-list");
    for (const item of items) {
      const row = document.createElement("div");
      row.className = "media-item";
      const details = document.createElement("div");
      details.className = "media-details";
      const name = document.createElement("strong");
      name.textContent = item.name;
      const meta = document.createElement("small");
      meta.textContent = item.type + " · " + item.format + " · " + item.size;
      const url = document.createElement("small");
      url.className = "media-url";
      url.textContent = item.url || "The browser does not expose a direct stream URL.";
      url.title = item.url || url.textContent;
      details.append(name, meta, url);
      const download = document.createElement("button");
      download.textContent = item.segmented ? "Inspect" : "Download";
      download.addEventListener("click", async () => {
        download.disabled = true;
        shadow.querySelector(".status").textContent = "Sending " + item.name + " to GNS Downloader…";
        const result = await request(item.segmented
          ? {type:"GNS_OPEN_WEBSITE",url:location.href}
          : {type:"GNS_SEND_URL",url:item.url});
        shadow.querySelector(".status").textContent = result && result.ok
          ? (item.segmented ? "Website scanner opened for this segmented stream." : "Added to the GNS Downloader queue.")
          : (result && result.error) || "Could not start the download.";
        download.disabled = false;
      });
      row.append(details, download);
      choices.appendChild(row);
      if (item.url) request({type:"GNS_MEDIA_DETAILS",url:item.url}).then(result => {
        if (!row.isConnected) return;
        if (result && result.ok) {
          item.name = result.name || item.name;
          item.format = result.format || item.format;
          item.size = result.size ? formatMediaSize(result.size) : "Unknown size";
          name.textContent = item.name;
          meta.textContent = item.type + " · " + item.format + " · " + item.size;
        } else {
          item.size = "Unknown size";
          meta.textContent = item.type + " · " + item.format + " · " + item.size;
        }
      });
    }
    shadow.querySelector(".status").textContent = "Choose an individual file, or send the whole site to Grabber.";
  }

  function formatMediaSize(value) {
    let size = Number(value);
    if (!Number.isFinite(size) || size < 0) return "Unknown size";
    if (size < 1024) return size + " B";
    const units = ["KB","MB","GB","TB"];
    let index = -1;
    do { size /= 1024; index++; } while (size >= 1024 && index < units.length - 1);
    return size.toFixed(size >= 100 ? 0 : size >= 10 ? 1 : 2) + " " + units[index];
  }

  function detect() {
    if (!enabled || dismissedHref === location.href) return;
    if (isYouTube && (/(?:^|\/)(watch|shorts|live|embed)(?:\/|$)/.test(location.pathname) || /(^|\.)youtu\.be$/i.test(location.hostname))) {
      showYouTubePanel();
      return;
    }
    const media = findDirectMedia();
    if (media.length) showDirectMediaPanel(media);
  }

  const downloadExtensions = /\.(?:7z|apk|avi|csv|deb|dmg|docx?|exe|flac|gz|iso|m4a|mkv|mov|mp3|mp4|msi|pdf|png|pptx?|rar|rpm|tar|wav|webm|xlsx?|zip)$/i;
  document.addEventListener("click", event => {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const anchor = event.target && event.target.closest ? event.target.closest("a[href]") : null;
    if (!anchor) return;
    const url = directUrl(anchor.href);
    if (!url) return;
    let path = "";
    try { path = new URL(url).pathname; } catch (_) { return; }
    if (!anchor.hasAttribute("download") && !downloadExtensions.test(path)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    request({type: "GNS_SEND_URL", url}).then(result => {
      if (!result || !result.ok) {
        console.warn("GNS Downloader could not take over this link; returning to the browser.", result && result.error);
        window.location.assign(url);
      }
    });
  }, true);

  observer = new MutationObserver(() => detect());
  const observePage = () => observer.observe(document.documentElement, {childList:true,subtree:true,attributes:true,attributeFilter:["src","href"]});
  api.storage.sync.get("gnsMediaDetectionEnabled").then(value => {
    enabled = value.gnsMediaDetectionEnabled !== false;
    if (enabled) { detect(); observePage(); }
  }).catch(() => { detect(); observePage(); });
  api.storage.onChanged.addListener((changes, area) => {
    if (area !== "sync" || !changes.gnsMediaDetectionEnabled) return;
    enabled = changes.gnsMediaDetectionEnabled.newValue !== false;
    if (!enabled) {
      observer.disconnect();
      const panel = document.getElementById("gns-downloader-media-panel");
      if (panel) panel.remove();
    } else {
      dismissedHref = "";
      detect();
      observePage();
    }
  });
  window.addEventListener("yt-navigate-finish", () => {
    const panel = document.getElementById("gns-downloader-media-panel");
    if (panel) panel.remove();
    dismissedHref = "";
    detect();
  });
})();
