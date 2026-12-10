(() => {
  if (window.__gnsDownloaderMediaUI) return;
  window.__gnsDownloaderMediaUI = true;
  let dismissedHref="", enabled=true, observer=null, renderedSignature="";
  const api=typeof browser!=="undefined"?browser:chrome, runtime=chrome.runtime;
  const isYouTube=/(^|\.)youtube\.com$|(^|\.)youtu\.be$/i.test(location.hostname);
  const files=/\.(?:7z|apk|avi|bin|bz2|cab|csv|deb|dmg|doc|docx|epub|exe|flac|gz|iso|jar|m4a|mkv|mov|mp3|mp4|msi|odt|ods|odp|ogg|pdf|png|ppt|pptx|rar|rpm|rtf|tar|tgz|txt|wav|webm|xls|xlsx|xml|zip)$/i;
  const audio=/\.(?:aac|flac|m4a|mp3|oga|ogg|opus|wav)$/i;
  const video=/\.(?:avi|m4v|mkv|mov|mp4|mpeg|mpg|webm)$/i;
  const direct=value=>{try{const u=new URL(value,location.href);return /^https?:$/.test(u.protocol)?u.href:"";}catch(_){return "";}};
  const request=message=>new Promise(resolve=>{try{runtime.sendMessage(message,response=>resolve(chrome.runtime.lastError?{ok:false,error:chrome.runtime.lastError.message}:(response||{ok:false,error:"No response from GNS Downloader"})));}catch(e){resolve({ok:false,error:e.message});}});
  function panel(){
    const host=document.createElement("div");host.id="gns-downloader-media-panel";host.style.cssText="position:fixed;right:22px;bottom:22px;z-index:2147483647";
    const shadow=host.attachShadow({mode:"closed"});
    shadow.innerHTML="<style>.card{width:min(460px,calc(100vw - 36px));max-height:72vh;overflow:auto;box-sizing:border-box;padding:14px;border-radius:12px;background:#17191f;color:#f5f5f5;font:13px/1.45 Arial,sans-serif;box-shadow:0 8px 30px #0008;border:1px solid #454852}.head{display:flex;align-items:center;gap:9px;margin-bottom:8px;font-size:14px;font-weight:700}.mark{width:24px;height:24px;border-radius:6px;background:#fff;color:#e2231a;display:grid;place-items:center;font:bold 20px Arial}p{margin:5px 0 10px;color:#c8ccd5}.actions{display:flex;gap:7px;margin-top:10px}button,select{font:inherit;border-radius:7px;padding:8px;border:1px solid #626775}button{background:#bd1825;color:white;font-weight:700;cursor:pointer;flex:1}button.secondary{background:#30343d;color:#eee}.close{background:#343943;border:2px solid #707887;color:#fff;width:42px;height:42px;min-width:42px;padding:0;margin:-7px -7px -7px auto;flex:none;border-radius:10px;display:grid;place-items:center;font-size:30px;font-weight:700;line-height:1;box-shadow:0 2px 8px #0006;transition:background .15s,border-color .15s,transform .15s}.close:hover{background:#bd1825;border-color:#ff7b83;transform:scale(1.05)}.close:focus-visible{outline:3px solid #ff9aa0;outline-offset:3px}select{width:100%;background:#242832;color:white}.status{font-size:12px;color:#c8ccd5;min-height:17px;margin-top:8px}.media-list{max-height:42vh;overflow:auto;display:grid;gap:7px}.format-filter{width:100%;box-sizing:border-box;background:#242832;color:white;margin-bottom:2px}.media-item{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center;padding:8px;border:1px solid #454852;border-radius:8px}.media-details{min-width:0;display:grid;gap:3px}.media-details strong{overflow-wrap:anywhere}.media-details small{color:#bdc4d0;font-size:11px}.media-url{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:310px}.media-item button{flex:none;min-width:78px}.setting{display:flex;align-items:center;gap:7px;color:#c8ccd5;font-size:12px;margin-top:9px}.site-scan{width:100%;margin-top:8px}</style><div class='card'><div class='head'><span class='mark'>G</span><span>GNS Downloader</span><button class='close' type='button' title='Close panel' aria-label='Close GNS Downloader panel'>×</button></div><p class='message'></p><div class='choices'></div><button class='site-scan secondary'>Download entire site with Grabber</button><label class='setting'><input class='media-enabled' type='checkbox' checked> Enable page detection and download list</label><div class='status' role='status'></div></div>";
    shadow.querySelector(".close").addEventListener("click",()=>{dismissedHref = location.href;host.remove();});
    shadow.querySelector(".site-scan").addEventListener("click",async()=>{const b=shadow.querySelector(".site-scan");b.disabled=true;shadow.querySelector(".status").textContent="Opening the full-site scanner…";const r=await request({type:"GNS_OPEN_WEBSITE",url:location.href});shadow.querySelector(".status").textContent=r&&r.ok?"Website scanner opened. Review discovered files before queueing.":((r&&r.error)||"Could not open scanner.");b.disabled=false;});
    const toggle=shadow.querySelector(".media-enabled");toggle.checked=enabled;toggle.addEventListener("change",async()=>{enabled=toggle.checked;try{await api.storage.sync.set({gnsMediaDetectionEnabled:enabled});}catch(_){}if(!enabled){dismissedHref = location.href;if(observer)observer.disconnect();host.remove();}});
    document.documentElement.appendChild(host);return {host,shadow};
  }
  async function youtubePanel(){
    if(document.getElementById("gns-downloader-media-panel"))return;
    const {host,shadow}=panel();shadow.querySelector(".message").textContent="Finding available video qualities and audio…";shadow.querySelector(".status").textContent="Checking with GNS Downloader";
    const response=await request({type:"GNS_YOUTUBE_FORMATS",url:location.href});if(!host.isConnected)return;
    if(!response||!response.ok){shadow.querySelector(".message").textContent="YouTube media detected.";shadow.querySelector(".status").textContent=(response&&response.error)||"Open GNS Downloader 6.53 or newer.";return;}
    shadow.querySelector(".message").textContent=response.title||"Choose a YouTube download format";
    const select=document.createElement("select");select.setAttribute("aria-label","Download format");
    const videoGroup=document.createElement("optgroup");videoGroup.label="Video downloads";
    for(const q of(response.qualities||[{label:"Best available",height:0}])){const o=document.createElement("option");o.value="video:"+Number(q.height||0);o.textContent="Video · "+q.label+" · MP4 preferred";videoGroup.appendChild(o);}
    select.appendChild(videoGroup);
    if(response.audio_available!==false){const audioGroup=document.createElement("optgroup");audioGroup.label="Audio-only downloads";
      for(const q of(response.audio_qualities||[{label:"Best audio",bitrate:0}])){const o=document.createElement("option");o.value="audio:0:"+Number(q.bitrate||0);o.textContent="Audio only · "+q.label+" · M4A preferred";audioGroup.appendChild(o);}
      select.appendChild(audioGroup);
    }
    shadow.querySelector(".choices").appendChild(select);const actions=document.createElement("div");actions.className="actions";
    const go=document.createElement("button");go.textContent="Download with GNS";go.addEventListener("click",async()=>{const [type,height,bitrate]=select.value.split(":");go.disabled=true;const r=await request({type:"GNS_YOUTUBE_DOWNLOAD",url:location.href,media_type:type,height:Number(height||0),audio_bitrate:Number(bitrate||0)});shadow.querySelector(".status").textContent=r&&r.ok?"Added to the GNS Downloader queue.":(r&&r.error)||"Could not start download.";go.disabled=false;});
    const close=document.createElement("button");close.className="secondary";close.textContent="Not now";close.addEventListener("click",()=>{dismissedHref = location.href;host.remove();});actions.append(go,close);shadow.querySelector(".choices").appendChild(actions);shadow.querySelector(".status").textContent="Choose a video resolution or an audio-only bitrate. Video uses MP4 when stream merging is available; audio prefers M4A when available.";
  }
  const fileName=url=>{try{return decodeURIComponent(new URL(url).pathname.split("/").pop()||"");}catch(_){return "";}};
  function findDirectMedia(){
    const found=new Map();
    const add=(raw,kind,name,segmented=false)=>{const url=direct(raw);if(!url||found.has(url))return;const path=new URL(url).pathname;if(!["audio","video","stream","file"].includes(kind)&&!files.test(path))return;const ext=(path.match(/\.([a-z0-9]+)$/i)||[])[1]||"";const isAudio=kind==="audio"||audio.test(path);found.set(url,{url,kind:["audio","video","stream"].includes(kind)?(segmented?"Media stream":(isAudio?"Audio":"Video")):"Downloadable file",name:name||fileName(url)||"Download",format:segmented?"HLS/DASH":(ext?ext.toUpperCase():"Unknown"),size:"Checking…",extension:ext.toLowerCase()||(segmented?"stream":""),segmented});};
    document.querySelectorAll("a[href]").forEach(a=>{const url=direct(a.href);if(!url)return;const path=new URL(url).pathname;const label=(a.innerText||a.getAttribute("aria-label")||"").trim();const mime=(a.getAttribute("type")||"").toLowerCase();if(a.hasAttribute("download")||files.test(path)||/^application\/(?:pdf|zip|x-7z|vnd\.|msdownload|octet-stream)/i.test(mime)||/\b(download|save file|دانلود)\b/i.test(label))add(url,"file",a.getAttribute("download")||label);});
    document.querySelectorAll("video,audio").forEach(el=>{const kind=el.tagName.toLowerCase(),sources=Array.from(el.querySelectorAll("source")),urls=[el.currentSrc,el.src,...sources.map(s=>s.src||s.getAttribute("src"))].map(direct).filter(Boolean);add(el.currentSrc,kind);add(el.src,kind);sources.forEach(s=>add(s.src||s.getAttribute("src"),/mpegurl|dash\+xml/i.test(s.type||"")?"stream":kind,"",/mpegurl|dash\+xml/i.test(s.type||"")));if(!urls.length){const key="hidden:"+kind+":"+Array.from(document.querySelectorAll(kind)).indexOf(el);found.set(key,{url:"",kind:"Media stream",name:"Hidden "+kind+" stream",format:"MSE / Blob",size:"Unknown size",segmented:true});}});
    try{performance.getEntriesByType("resource").forEach(e=>{const u=direct(e.name);if(!u)return;const p=new URL(u).pathname;if(files.test(p))add(u,"file");else if(audio.test(p))add(u,"audio");else if(video.test(p))add(u,"video");else if(/\.(?:m3u8|mpd)$/i.test(p))add(u,"stream","",true);});}catch(_){}
    return [...found.values()];
  }
  function sizeText(n){let v=Number(n);if(!Number.isFinite(v)||v<0)return "Unknown size";if(v<1024)return v+" B";const units=["KB","MB","GB","TB"];let i=-1;do{v/=1024;i++;}while(v>=1024&&i<units.length-1);return v.toFixed(v>=100?0:v>=10?1:2)+" "+units[i];}
  function showItems(items,signature){
    const old=document.getElementById("gns-downloader-media-panel");if(old)old.remove();
    const {host,shadow}=panel();renderedSignature=signature;
    const count=items.filter(x=>x.kind==="Downloadable file").length;
    shadow.querySelector(".message").textContent=items.length+" downloadable items found · "+count+" file link(s) and "+(items.length-count)+" media item(s).";
    const list=shadow.querySelector(".choices");list.classList.add("media-list");
    const filter=document.createElement("select");filter.className="format-filter";filter.setAttribute("aria-label","Filter downloads by file format");
    const all=document.createElement("option");all.value="all";all.textContent="All formats";filter.appendChild(all);
    const formats=[...new Set(items.map(item=>item.extension||"other"))].sort();
    for(const format of formats){const option=document.createElement("option");option.value=format;option.textContent=format==="other"?"Other / unknown":format.toUpperCase();filter.appendChild(option);}
    list.appendChild(filter);
    filter.addEventListener("change",()=>{for(const row of list.querySelectorAll(".media-item"))row.hidden=filter.value!=="all"&&row.dataset.format!==filter.value;});
    for(const item of items){const row=document.createElement("div");row.className="media-item";row.dataset.format=item.extension||"other";const details=document.createElement("div");details.className="media-details";const name=document.createElement("strong");name.textContent=item.name;const meta=document.createElement("small");meta.textContent=item.kind+" · "+item.format+" · "+item.size;const url=document.createElement("small");url.className="media-url";url.textContent=item.url||"The browser does not expose a direct stream URL.";url.title=item.url||url.textContent;details.append(name,meta,url);
      const button=document.createElement("button");button.textContent=item.segmented?"Inspect":"Download";button.disabled=!item.url&&!item.segmented;button.addEventListener("click",async()=>{button.disabled=true;shadow.querySelector(".status").textContent="Sending "+item.name+" to GNS Downloader…";const r=await request(item.segmented?{type:"GNS_OPEN_WEBSITE",url:location.href}:{type:"GNS_SEND_URL",url:item.url});shadow.querySelector(".status").textContent=r&&r.ok?(item.segmented?"Website scanner opened for this stream.":"Added to the GNS Downloader queue."):(r&&r.error)||"Could not start download.";button.disabled=false;});
      row.append(details,button);list.appendChild(row);
      if(item.url)request({type:"GNS_MEDIA_DETAILS",url:item.url}).then(r=>{if(!row.isConnected)return;if(r&&r.ok){item.name=r.name||item.name;item.format=r.format||item.format;item.size=r.size?sizeText(r.size):"Unknown size";name.textContent=item.name;meta.textContent=item.kind+" · "+item.format+" · "+item.size;}});
    }
    shadow.querySelector(".status").textContent="Choose an item to send it to GNS Downloader, or use Grabber for a site-wide scan.";
  }
  function detect(){
    if(!enabled||dismissedHref===location.href)return;
    if(isYouTube&&(/(?:^|\/)(watch|shorts|live|embed)(?:\/|$)/.test(location.pathname)||/(^|\.)youtu\.be$/i.test(location.hostname))){if(!document.getElementById("gns-downloader-media-panel"))youtubePanel();return;}
    const items=findDirectMedia();if(!items.length)return;const signature=items.map(x=>x.url||x.name).sort().join("|");if(signature!==renderedSignature)showItems(items,signature);
  }
  document.addEventListener("click",event=>{if(!enabled||event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;const a=event.target&&event.target.closest?event.target.closest("a[href]"):null;if(!a)return;const url=direct(a.href);if(!url)return;const path=new URL(url).pathname;if(!a.hasAttribute("download")&&!files.test(path))return;event.preventDefault();event.stopImmediatePropagation();request({type:"GNS_SEND_URL",url}).then(r=>{if(!r||!r.ok){console.warn("GNS Downloader handoff failed; returning to browser.",r&&r.error);location.assign(url);}});},true);
  observer=new MutationObserver(()=>detect());
  const observe=()=>observer.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["src","href","download","type"]});
  api.storage.sync.get("gnsMediaDetectionEnabled").then(v=>{enabled=v.gnsMediaDetectionEnabled!==false;if(enabled){detect();observe();}}).catch(()=>{enabled=true;detect();observe();});
  api.storage.onChanged.addListener((changes,area)=>{if(area!=="sync"||!changes.gnsMediaDetectionEnabled)return;enabled=changes.gnsMediaDetectionEnabled.newValue!==false;if(!enabled){observer.disconnect();renderedSignature="";const p=document.getElementById("gns-downloader-media-panel");if(p)p.remove();}else{dismissedHref="";renderedSignature="";detect();observe();}});
  window.addEventListener("yt-navigate-finish",()=>{const p=document.getElementById("gns-downloader-media-panel");if(p)p.remove();dismissedHref="";renderedSignature="";detect();});
})();