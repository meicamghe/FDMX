const status=document.getElementById("status");
const mediaControl=document.getElementById("mediaEnabled");
const mediaStatus=document.getElementById("mediaStatus");
const startDesktopButton=document.getElementById("startDesktop");
const extensionApi=(typeof browser!=="undefined"?browser:chrome);
const manifest=extensionApi.runtime.getManifest();
document.getElementById("extensionVersion").textContent="v"+manifest.version;
extensionApi.storage.sync.get("gnsMediaDetectionEnabled").then(value=>{
 mediaControl.checked=value.gnsMediaDetectionEnabled!==false;
 mediaStatus.textContent=mediaControl.checked?"Page file/media detection is enabled.":"Page file/media detection is disabled.";
}).catch(()=>{mediaControl.checked=true;mediaStatus.textContent="Could not read setting.";});
mediaControl.addEventListener("change",async()=>{
 mediaControl.disabled=true;
 try{
  await extensionApi.storage.sync.set({gnsMediaDetectionEnabled:mediaControl.checked});
  mediaStatus.textContent=mediaControl.checked?"Page detection enabled. It will resume on open pages.":"Page detection disabled on websites.";
 }catch(error){
  mediaControl.checked=!mediaControl.checked;
  mediaStatus.textContent="Could not save setting: "+error.message;
 }finally{mediaControl.disabled=false;}
});
function versionParts(value){
 const match=String(value||"").trim().replace(/^[vV]/,"").match(/^(\d+(?:\.\d+){0,3})/);
 return match?match[1].split(".").map(Number):null;
}
function compareVersions(a,b){
 const aa=versionParts(a),bb=versionParts(b);if(!aa||!bb)return null;
 for(let i=0;i<Math.max(aa.length,bb.length);i++){const x=aa[i]||0,y=bb[i]||0;if(x!==y)return x<y?-1:1;}return 0;
}
function showReleaseLink(container,label,url){
 container.replaceChildren();
 try{
  const parsed=new URL(url);
  if(parsed.origin!=="https://github.com"||!parsed.pathname.startsWith("/meicamghe/FDMX/releases"))throw new Error("Untrusted release URL");
  const link=document.createElement("a");link.href=parsed.href;link.target="_blank";link.rel="noopener noreferrer";link.textContent=label;container.appendChild(link);
 }catch(_){container.textContent=label;}
}
async function checkDownloaderVersion(){
 const current=document.getElementById("desktopVersion"),offer=document.getElementById("updateOffer");
 let installed=null,latest=null,releaseUrl="https://github.com/meicamghe/FDMX/releases";
 try{
  const response=await fetch("http://127.0.0.1:38471/health",{cache:"no-store"});
  if(response.ok){const health=await response.json();if(health&&health.ok&&health.version)installed=String(health.version);}
 }catch(_){}
 try{
  const response=await fetch("https://api.github.com/repos/meicamghe/FDMX/releases?per_page=30",{headers:{Accept:"application/vnd.github+json"},cache:"no-store"});
  if(response.ok){
   const releases=await response.json();
   const stable=(Array.isArray(releases)?releases:[]).filter(r=>r&&!r.draft&&!r.prerelease&&versionParts(r.tag_name));
   stable.sort((a,b)=>compareVersions(b.tag_name,a.tag_name)||0);
   if(stable.length){latest=String(stable[0].tag_name).replace(/^[vV]/,"");releaseUrl=stable[0].html_url||releaseUrl;}
  }
 }catch(_){}
 if(installed&&latest){
  const relation=compareVersions(installed,latest);
  current.textContent="Installed GNS Downloader: v"+installed+" · Latest: v"+latest;
  if(relation<0)showReleaseLink(offer,"A newer version is available — view/download v"+latest,releaseUrl);
  else if(relation===0)offer.textContent="GNS Downloader is up to date.";
  else offer.textContent="Installed build is newer than the latest published release.";
 }else if(installed){
  current.textContent="Installed GNS Downloader: v"+installed;
  offer.textContent="Could not check the latest published version.";
 }else if(latest){
  current.textContent="GNS Downloader is not currently running. It may already be installed.";
  offer.textContent="Start the desktop app to detect its installed version. You do not need to reinstall it just because it is closed.";
  startDesktopButton.hidden=false;
 }else{
  current.textContent="Desktop app is not currently running.";
  offer.textContent="Start it to check the installed version. A missing health response does not prove that the app is uninstalled.";
  startDesktopButton.hidden=false;
 }
}
checkDownloaderVersion();

startDesktopButton.addEventListener("click",async()=>{
 startDesktopButton.disabled=true;
 status.textContent="Launching GNS Downloader…";
 try{
  await extensionApi.tabs.create({url:"gnsdownloader://open",active:false});
 }catch(error){
  status.textContent="Could not invoke the desktop launch protocol: "+error.message;
  startDesktopButton.disabled=false;
  return;
 }
 const deadline=Date.now()+15000;
 let detectedVersion="";
 while(Date.now()<deadline){
  try{
   const response=await fetch("http://127.0.0.1:38471/health",{cache:"no-store"});
   if(response.ok){
    const health=await response.json();
    if(health&&health.ok&&health.version){detectedVersion=String(health.version);break;}
   }
  }catch(_){}
  await new Promise(resolve=>setTimeout(resolve,400));
 }
 if(detectedVersion){
  currentDesktopStatus(detectedVersion);
  startDesktopButton.hidden=true;
  status.textContent="GNS Downloader is running.";
  await checkDownloaderVersion();
 }else{
  status.textContent="The desktop app did not respond. If it is installed, check the gnsdownloader:// protocol registration. This does not mean it must be reinstalled.";
  startDesktopButton.disabled=false;
 }
});

function currentDesktopStatus(version){
 document.getElementById("desktopVersion").textContent="Installed GNS Downloader: v"+version;
}

async function openGrabber(url){
 if(!url || !/^https?:\/\//i.test(url)){status.textContent="No supported HTTP/HTTPS page URL found.";return;}
 status.textContent="Opening Grabber for this page…";
 try{
  const result=await new Promise(resolve=>extensionApi.runtime.sendMessage({type:"GNS_OPEN_WEBSITE",url},response=>{
   if(extensionApi.runtime.lastError)resolve({ok:false,error:extensionApi.runtime.lastError.message});
   else resolve(response||{ok:false,error:"No response from GNS Downloader"});
  }));
  status.textContent=result.ok?"✓ Grabber opened for this page.":(result.error||"Could not open Grabber.");
 }catch(e){status.textContent=e.message;}
}
document.getElementById("current").addEventListener("click",async()=>{
 const [tab]=await extensionApi.tabs.query({active:true,currentWindow:true});
 openGrabber(tab&&tab.url);
});
document.getElementById("video").addEventListener("click",async()=>{
 const [tab]=await extensionApi.tabs.query({active:true,currentWindow:true});
 if(!tab||!tab.id){status.textContent="No active tab.";return;}
 try{
  let urls=[];
  if(extensionApi.scripting&&extensionApi.scripting.executeScript){
   const results=await extensionApi.scripting.executeScript({target:{tabId:tab.id},func:()=>Array.from(document.querySelectorAll("video,source")).map(x=>x.currentSrc||x.src).filter(x=>/^https?:/.test(x))});
   urls=(results[0]&&results[0].result)||[];
  }else{
   urls=await new Promise((resolve,reject)=>extensionApi.tabs.executeScript(tab.id,{code:'Array.from(document.querySelectorAll("video,source")).map(x=>x.currentSrc||x.src).filter(x=>/^https?:/.test(x))'},r=>extensionApi.runtime.lastError?reject(extensionApi.runtime.lastError):resolve(r&&r[0]||[])));
  }
  urls=[...new Set(urls)];if(!urls.length){status.textContent="No direct video URL found on this page.";return;}
  let count=0;for(const url of urls)if(await send(url))count++;
  status.textContent="Sent "+count+" media URL(s) to GNS Downloader.";
 }catch(e){status.textContent="This page does not allow media inspection. "+e.message;}
});