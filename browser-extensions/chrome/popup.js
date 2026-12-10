const status=document.getElementById("status");
const mediaControl=document.getElementById("mediaEnabled");
const mediaStatus=document.getElementById("mediaStatus");
const extensionApi=(typeof browser!=="undefined"?browser:chrome);
extensionApi.storage.sync.get("gnsMediaDetectionEnabled").then(value=>{
 mediaControl.checked=value.gnsMediaDetectionEnabled!==false;
 mediaStatus.textContent=mediaControl.checked?"Media detection is enabled.":"Media detection is disabled.";
}).catch(()=>{mediaControl.checked=true;mediaStatus.textContent="Could not read setting.";});
mediaControl.addEventListener("change",async()=>{
 mediaControl.disabled=true;
 try{
  await extensionApi.storage.sync.set({gnsMediaDetectionEnabled:mediaControl.checked});
  mediaStatus.textContent=mediaControl.checked?"Media detection enabled. It will resume on open pages.":"Media detection disabled on websites.";
 }catch(error){
  mediaControl.checked=!mediaControl.checked;
  mediaStatus.textContent="Could not save setting: "+error.message;
 }finally{mediaControl.disabled=false;}
});
document.getElementById("settings").addEventListener("click",()=>extensionApi.runtime.openOptionsPage());
async function send(url){
 if(!url || !/^https?:\/\//i.test(url)){status.textContent="No supported HTTP/HTTPS URL found.";return false;}
 try{
  const result=await new Promise(resolve=>extensionApi.runtime.sendMessage({type:"GNS_SEND_URL",url},response=>{
   if(extensionApi.runtime.lastError)resolve({ok:false,error:extensionApi.runtime.lastError.message});
   else resolve(response||{ok:false,error:"No response from GNS Downloader"});
  }));
  status.textContent=result.ok?"✓ Sent to GNS Downloader.":(result.error||"Could not start GNS Downloader.");
  return !!result.ok;
 }catch(e){status.textContent=e.message;return false;}
}
document.getElementById("current").addEventListener("click",async()=>{const [tab]=await extensionApi.tabs.query({active:true,currentWindow:true});send(tab&&tab.url);});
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