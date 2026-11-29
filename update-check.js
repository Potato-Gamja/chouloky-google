// GitHub의 공개 릴리스 정보만 확인합니다. 계정 정보와 검색 내용은 보내지 않습니다.
const UPDATE_API='https://api.github.com/repos/Potato-Gamja/chouloky-google/releases/latest';
const UPDATE_BASE='https://github.com/Potato-Gamja/chouloky-google/releases/tag/';
const UPDATE_KEY='choulokyUpdateNoticeV1';
const UPDATE_INTERVAL=12*60*60*1000, UPDATE_RETRY=60*60*1000, NOTICE_INTERVAL=24*60*60*1000, CLAIM_TIME=30*1000;
let updateQueue=Promise.resolve();
function updateSerial(fn){const result=updateQueue.then(fn);updateQueue=result.catch(()=>{});return result}
function updateVersion(value){if(typeof value!=='string'||!/^v?(?:0|[1-9]\d{0,4})(?:\.(?:0|[1-9]\d{0,4})){0,3}$/.test(value))return null;const parts=value.replace(/^v/,'').split('.').map(Number);return parts.every(n=>n<=65535)?parts:null}
function updateIsNewer(candidate,current){const a=updateVersion(candidate),b=updateVersion(current);if(!a||!b)return false;for(let i=0;i<4;i++){const difference=(a[i]||0)-(b[i]||0);if(difference)return difference>0}return false}
function validUpdateSender(sender){if(sender.id!==chrome.runtime.id||!sender.tab||!Number.isInteger(sender.tab.id))return false;try{const u=new URL(sender.url);return u.protocol==='https:'&&['www.google.com','google.com','www.google.co.kr','google.co.kr'].includes(u.hostname)&&['/','/webhp'].includes(u.pathname)}catch{return false}}
async function readUpdateState(){const value=(await chrome.storage.local.get(UPDATE_KEY))[UPDATE_KEY];return value&&typeof value==='object'&&!Array.isArray(value)?value:{}}
async function refreshUpdate(state,now){
 if(Number.isFinite(state.checkedAt)&&now>=state.checkedAt&&now-state.checkedAt<UPDATE_INTERVAL)return state;
 if(Number.isFinite(state.retryAt)&&now<state.retryAt)return state;
 try{
  const response=await fetch(UPDATE_API,{headers:{Accept:'application/vnd.github+json'},credentials:'omit',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(8000)});
  if(response.status===404)return {...state,latest:null,checkedAt:now,retryAt:0};
  if(!response.ok)throw Error('update request failed');
  const release=await response.json(),tag=release?.tag_name;
  if(release?.draft||release?.prerelease||!updateVersion(tag))throw Error('invalid release');
  return {...state,latest:tag,checkedAt:now,retryAt:0};
 }catch{return {...state,retryAt:now+UPDATE_RETRY}}
}
async function claimUpdate(sender){
 let state=await readUpdateState();const now=Date.now();state=await refreshUpdate(state,now);
 const latest=state.latest,current=chrome.runtime.getManifest().version;
 if(!updateIsNewer(latest,current)||state.ignoredVersion===latest){await chrome.storage.local.set({[UPDATE_KEY]:state});return {show:false}}
 if(state.claimUntil>now||state.lastShownVersion===latest&&state.lastShownAt>0&&now>=state.lastShownAt&&now-state.lastShownAt<NOTICE_INTERVAL){await chrome.storage.local.set({[UPDATE_KEY]:state});return {show:false}}
 const claim=crypto.randomUUID();state={...state,claim,claimUntil:now+CLAIM_TIME,claimTab:sender.tab.id};await chrome.storage.local.set({[UPDATE_KEY]:state});return {show:true,version:latest,claim};
}
async function handleUpdateAction(sender,message){
 const state=await readUpdateState(),valid=state.claim===message.claim&&state.claimTab===sender.tab.id&&state.latest===message.version&&updateVersion(message.version);
 if(!valid)return {ok:false};
 if(message.action==='shown'){state.lastShownVersion=message.version;state.lastShownAt=Date.now();await chrome.storage.local.set({[UPDATE_KEY]:state});return {ok:true}}
 if(message.action==='ignore')state.ignoredVersion=message.version;
 if(message.action==='open'){await chrome.tabs.create({url:UPDATE_BASE+encodeURIComponent(message.version)});state.lastShownVersion=message.version;state.lastShownAt=Date.now()}
 if(!['ignore','close','open'].includes(message.action))return {ok:false};
 delete state.claim;delete state.claimUntil;delete state.claimTab;await chrome.storage.local.set({[UPDATE_KEY]:state});return {ok:true};
}
chrome.runtime.onMessage.addListener((message,sender,respond)=>{
 if(!['check-update-notice','update-notice-action'].includes(message?.type)||!validUpdateSender(sender))return;
 const task=message.type==='check-update-notice'?()=>claimUpdate(sender):()=>handleUpdateAction(sender,message);
 updateSerial(task).then(respond).catch(()=>respond({ok:false,show:false}));return true;
});
