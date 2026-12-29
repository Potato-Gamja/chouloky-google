// Google 홈페이지의 실제 검색 및 계정 메뉴를 유지한다.
const validHomepage=location.pathname==='/'||location.pathname==='/webhp';
// 저장된 배경 설정을 기다리지 않고 일반 홈페이지의 사이드바를 숨긴다.
if(validHomepage){
 const markHomepage=()=>{if(!document.documentElement)return false;document.documentElement.classList.add('chouloky-google-studio');return true};
 if(!markHomepage()){const earlyObserver=new MutationObserver(()=>{if(markHomepage())earlyObserver.disconnect()});earlyObserver.observe(document,{childList:true})}
}
// Google이 홈페이지 주소에 직접 표시한 숫자 순번만 저장합니다.
if(validHomepage){const params=new URLSearchParams(location.search),values=params.getAll('authuser');if(values.length===1&&/^(?:0|[1-9]\d?)$/.test(values[0])){try{chrome.storage.local.set({googleHomeAccountIndexV1:values[0]}).catch(()=>{})}catch{}}}
const configKey='googleHomeBackgroundV1';
const defaults={enabled:true,background:null,fit:'cover',brightness:75,x:50,y:50,color:'#111814'};
function clamp(value,min,max,fallback){const n=Number(value);return Number.isFinite(n)?Math.max(min,Math.min(max,n)):fallback}
function applyBackground(raw){const root=document.documentElement;if(!root)return;const s={...defaults,...(raw&&typeof raw==='object'?raw:{})};root.classList.toggle('chouloky-google-studio',validHomepage);if(!validHomepage||s.enabled!==true){root.classList.remove('chouloky-google-active');return}const custom=typeof s.background==='string'&&/^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/]*={0,2}$/.test(s.background)?s.background:null;const image=custom||chrome.runtime.getURL('background/default.png');const brightness=clamp(s.brightness,20,100,75),x=clamp(s.x,0,100,50),y=clamp(s.y,0,100,50);const color=typeof s.color==='string'&&/^#[0-9a-f]{6}$/i.test(s.color)?s.color:defaults.color;root.style.setProperty('--chouloky-image',`url("${image}")`);root.style.setProperty('--chouloky-color',color);root.style.setProperty('--chouloky-fit',s.fit==='contain'?'contain':'cover');root.style.setProperty('--chouloky-position',`${x}% ${y}%`);root.style.setProperty('--chouloky-darkness',String((100-brightness)/100));root.classList.add('chouloky-google-active')}
if(validHomepage){
 let latestConfig,loaded=false,revision=0,lastRoot=null;
 function applyWhenReady(){if(!loaded||!document.documentElement)return;lastRoot=document.documentElement;applyBackground(latestConfig)}
 const observer=new MutationObserver(()=>{if(document.documentElement!==lastRoot)applyWhenReady()});
 observer.observe(document,{childList:true});
 document.addEventListener('DOMContentLoaded',applyWhenReady,{once:true});
 chrome.storage.onChanged.addListener((changes,area)=>{if(area==='local'&&changes[configKey]){revision++;latestConfig=changes[configKey].newValue;loaded=true;applyWhenReady()}});
 const initialRevision=revision;
 chrome.storage.local.get(configKey).then(data=>{if(revision!==initialRevision)return;latestConfig=data[configKey];loaded=true;applyWhenReady()}).catch(()=>{if(revision!==initialRevision)return;latestConfig=undefined;loaded=true;applyWhenReady()});
}

// 실제 Google 검색창을 유지하고 바로가기는 확장 프로그램에서 별도로 관리한다.
if(validHomepage){
 const shortcutsKey='googleHomeShortcutsV1';
 const defaults=[{name:'SOOP',url:'https://www.sooplive.co.kr/'},{name:'NAVER',url:'https://www.naver.com/'},{name:'YouTube',url:'https://www.youtube.com/'}];
 let shortcuts=defaults,container=null,lastForm=null;
 function validLink(item){try{const url=new URL(item.url);return typeof item.name==='string'&&item.name.trim()&&item.name.length<=40&&['https:','http:'].includes(url.protocol)}catch{return false}}
 function makeIcon(host,badge,name){
  const ns='http://www.w3.org/2000/svg';let type;if(host==='youtube.com'||host.endsWith('.youtube.com'))type='youtube';else if(host==='naver.com'||host.endsWith('.naver.com'))type='naver';else if(host==='sooplive.co.kr'||host.endsWith('.sooplive.co.kr'))type='soop';else{badge.textContent=name.trim().slice(0,1).toUpperCase();return}
  const svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 32 32');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');svg.classList.add('chouloky-brand-icon');function shape(tag,attrs){const el=document.createElementNS(ns,tag);for(const [key,value] of Object.entries(attrs))el.setAttribute(key,value);svg.append(el)}
  if(type==='youtube'){shape('rect',{x:3,y:7,width:26,height:18,rx:5,fill:'#ff0033'});shape('path',{d:'M13 11v10l8-5z',fill:'#fff'})}else if(type==='naver'){shape('rect',{x:3,y:3,width:26,height:26,rx:3,fill:'#03c75a'});shape('path',{d:'M9 8h5l5 8V8h4v16h-5l-5-8v8H9z',fill:'#fff'})}else{shape('rect',{x:3,y:3,width:26,height:26,rx:7,fill:'#151b20'});shape('path',{d:'M6 17c0-4 5-6 8-3l4 4c2 2 5 1 5-2s-3-4-5-2l-4 4c-3 3-8 1-8-3',fill:'none',stroke:'#00cef0','stroke-width':'3.5','stroke-linecap':'round'})}badge.append(svg)
 }
 function renderShortcuts(){if(!container)return;container.replaceChildren();for(const item of shortcuts.filter(validLink).slice(0,24)){const url=new URL(item.url),link=document.createElement('a'),badge=document.createElement('span'),label=document.createElement('span');link.className='chouloky-shortcut';link.href=url.href;badge.className='chouloky-shortcut-icon';makeIcon(url.hostname.toLowerCase(),badge,item.name);label.className='chouloky-shortcut-label';label.textContent=item.name.trim();link.append(badge,label);container.append(link)}
  const add=document.createElement('button'),badge=document.createElement('span'),label=document.createElement('span');add.type='button';add.className='chouloky-shortcut chouloky-shortcut-add';add.setAttribute('aria-label','바로가기 추가 및 관리');badge.className='chouloky-shortcut-icon';badge.textContent='+';badge.setAttribute('aria-hidden','true');label.className='chouloky-shortcut-label';label.textContent='바로가기 추가';label.classList.add('chouloky-add-label');add.append(badge,label);add.addEventListener('click',()=>openShortcutDialog());container.append(add)
 }
 function ensureShortcuts(){const form=document.querySelector('form[action="/search"],form[action^="/search?"],form[action^="https://www.google.com/search"],form[role="search"]');if(!form||!form.parentElement)return;if(!container){container=document.createElement('nav');container.className='chouloky-google-shortcuts';container.setAttribute('aria-label','바로가기');renderShortcuts()}if(lastForm!==form||!container.isConnected){form.insertAdjacentElement('afterend',container);lastForm=form}}
 const observer=new MutationObserver(ensureShortcuts);observer.observe(document,{childList:true,subtree:true});document.addEventListener('DOMContentLoaded',ensureShortcuts,{once:true});ensureShortcuts();
 let revision=0;chrome.storage.onChanged.addListener((changes,area)=>{if(area==='local'&&changes[shortcutsKey]){revision++;shortcuts=Array.isArray(changes[shortcutsKey].newValue)?changes[shortcutsKey].newValue:defaults;renderShortcuts();ensureShortcuts()}});const initialRevision=revision;chrome.storage.local.get(shortcutsKey).then(data=>{if(revision!==initialRevision)return;shortcuts=Array.isArray(data[shortcutsKey])?data[shortcutsKey]:defaults;renderShortcuts();ensureShortcuts()}).catch(()=>{});
}
