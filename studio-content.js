// Google의 실제 검색과 계정 메뉴를 유지하면서 장식과 캐릭터만 추가한다.
if(location.pathname==='/'||location.pathname==='/webhp'){
 let pastePreview=null, previewForm=null, previewFrame=0, previewRevision=0;
 const previewResizeObserver=new ResizeObserver(schedulePreviewPosition);

 function schedulePreviewPosition(){
  if(!pastePreview||previewFrame)return;
  previewFrame=requestAnimationFrame(()=>{
   previewFrame=0;
   if(!pastePreview)return;
   const form=previewForm?.isConnected?previewForm:document.querySelector('.chg-search-form');
   const anchor=form?.querySelector('.RNNXgb')??form?.querySelector('[name="q"]');
   if(!anchor){pastePreview.hidden=true;return}
   if(form!==previewForm){previewResizeObserver.disconnect();previewResizeObserver.observe(form);previewForm=form}
   const rect=anchor.getBoundingClientRect();
   const viewport=window.visualViewport;
   const left=viewport?.offsetLeft??0, top=viewport?.offsetTop??0;
   const right=left+(viewport?.width??innerWidth), bottom=top+(viewport?.height??innerHeight);
   const gap=10, edge=12;
   let aboveEdge=rect.top, belowEdge=rect.bottom;
   const suggestions=form.querySelector('.aajZCb')?.getBoundingClientRect();
   if(suggestions?.height&&suggestions.left<rect.right&&suggestions.right>rect.left){
    if(suggestions.top>=rect.top)belowEdge=Math.max(belowEdge,suggestions.bottom);
    else aboveEdge=Math.min(aboveEdge,suggestions.top);
   }
   const above=aboveEdge-top-gap-edge, below=bottom-belowEdge-gap-edge;
   const placeAbove=above>below;
   const height=Math.floor(Math.min(176,Math.max(above,below)));
   const width=Math.floor(Math.min(240,rect.width,right-left-2*edge));
   pastePreview.hidden=!rect.width||rect.bottom<=top||rect.top>=bottom||height<30||width<70;
   if(pastePreview.hidden)return;
   Object.assign(pastePreview.style,{
    top:`${placeAbove?aboveEdge-gap-height:belowEdge+gap}px`,
    left:`${Math.max(left+edge,Math.min(rect.left,right-edge-width))}px`,
    width:`${width}px`,height:`${height}px`
   });
  });
 }

 function dismissPastePreview(){
  previewRevision++;
  previewResizeObserver.disconnect();
  pastePreview?.remove();
  pastePreview=null;
  previewForm=null;
 }

 async function showPastePreview(file,form){
  const revision=++previewRevision;
  let bitmap;
  try{
   bitmap=await createImageBitmap(file);
   if(revision!==previewRevision||!form.isConnected)return;
   const canvas=document.createElement('canvas');
   const scale=Math.min(1,640/Math.max(bitmap.width,bitmap.height));
   canvas.width=Math.max(1,Math.round(bitmap.width*scale));
   canvas.height=Math.max(1,Math.round(bitmap.height*scale));
   canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);
   canvas.setAttribute('role','img');
   canvas.setAttribute('aria-label','붙여넣은 이미지 미리보기');
   dismissPastePreview();
   const close=document.createElement('button');
   close.type='button';
   close.textContent='×';
   close.setAttribute('aria-label','이미지 미리보기 닫기');
   close.addEventListener('click',()=>{
    dismissPastePreview();
    form.querySelector('[name="q"]')?.focus({preventScroll:true});
   });
   pastePreview=document.createElement('div');
   pastePreview.className='chg-paste-preview';
   pastePreview.hidden=true;
   pastePreview.append(canvas,close);
   document.body.append(pastePreview);
   previewForm=form;
   previewResizeObserver.observe(form);
   schedulePreviewPosition();
  }catch{ /* 브라우저가 읽을 수 없는 이미지는 미리보기를 표시하지 않습니다. */ }
  finally{bitmap?.close()}
 }

 // 이미지는 이 탭에서 미리 보고, Google의 원래 붙여넣기도 그대로 실행합니다.
 document.addEventListener('paste',event=>{
  const form=event.target instanceof Element&&event.target.closest('.chg-search-form, form[role="search"], form[action^="/search"]');
  if(!form||!event.clipboardData)return;
  const image=Array.from(event.clipboardData.files).find(file=>file.type.startsWith('image/'))
   ??Array.from(event.clipboardData.items).find(item=>item.kind==='file'&&item.type.startsWith('image/'))?.getAsFile();
  if(image)showPastePreview(image,form);
 },{capture:true,passive:true});
 window.addEventListener('resize',schedulePreviewPosition);
 window.addEventListener('scroll',schedulePreviewPosition,{capture:true,passive:true});
 window.visualViewport?.addEventListener('resize',schedulePreviewPosition);
 window.visualViewport?.addEventListener('scroll',schedulePreviewPosition);
 const EDIT_KEY='googleStudioEditingV1';let appearance=normalizeStudio(),editing=false,selectedId='',configRevision=0,editRevision=0,assetRevision=0,hostsQueued=false,assetCache=new Map(),layer=null,bar=null,settingsButton=null,title=null,topOrnament=null,bottomOrnament=null,lastForm=null,lastLogo=null,drag=null,keySaving=false,loadedFontId='',loadedFontFace=null;
 const currentCharacter=id=>appearance.characters.find(c=>c.id===id);
 function rgb(color){return [1,3,5].map(i=>parseInt(color.slice(i,i+2),16)).join(',')}
 function applyStudio(){const root=document.documentElement;if(!root)return;root.dataset.choulokyLogo=appearance.logoMode;root.dataset.choulokySearch=appearance.searchCustom?'custom':'google';root.dataset.choulokyShortcuts=appearance.shortcutsVisible?'shown':'hidden';root.style.setProperty('--chg-stage-x',String(appearance.stageX));root.style.setProperty('--chg-stage-y',String(appearance.stageY));const searchRgb=rgb(appearance.searchColor).split(',').map(Number);const darkSearch=(searchRgb[0]*299+searchRgb[1]*587+searchRgb[2]*114)/1000<145;root.dataset.choulokySearchTone=darkSearch?'dark':'light';root.style.setProperty('--chg-search-color',rgb(appearance.searchColor));root.style.setProperty('--chg-search-opacity',String(appearance.searchOpacity/100));root.style.setProperty('--chg-search-text',appearance.searchTextColor);root.style.setProperty('--chg-search-width',appearance.searchWidth+'px');root.style.setProperty('--chg-search-height',appearance.searchHeight+'px');root.style.setProperty('--chg-search-radius',appearance.searchRadius+'px');root.style.setProperty('--chg-search-x',appearance.searchX+'px');root.style.setProperty('--chg-search-y',appearance.searchY+'px');root.style.setProperty('--chg-suggestion-width',String(appearance.suggestionWidth/100));root.style.setProperty('--chg-suggestion-height',appearance.suggestionHeight+'px');root.style.setProperty('--chg-shortcuts-x',appearance.shortcutsX+'px');root.style.setProperty('--chg-shortcuts-y',appearance.shortcutsY+'px');ensureHosts();updateTitle();updateOrnaments();renderCharacters();schedulePreviewPosition()}
 function ensureHosts(){if(!document.body)return;const logo=document.querySelector('#sI1XGe,#lga'),form=document.querySelector('form[action="/search"],form[action^="/search?"],form[action^="https://www.google.com/search"],form[role="search"]');if(logo&&(logo!==lastLogo||!title?.isConnected)){if(lastLogo&&lastLogo!==logo)lastLogo.classList.remove('chg-logo-host');logo.classList.add('chg-logo-host');if(!title){title=document.createElement('div');title.className='chg-title';title.setAttribute('aria-label','사용자 제목')}logo.append(title);lastLogo=logo;updateTitle()}if(form&&!form.classList.contains('chg-search-form'))form.classList.add('chg-search-form');if(form&&(form!==lastForm||!topOrnament?.isConnected||!bottomOrnament?.isConnected)){if(!topOrnament){topOrnament=document.createElement('div');topOrnament.className='chg-ornament chg-ornament-top';topOrnament.setAttribute('aria-hidden','true');bottomOrnament=document.createElement('div');bottomOrnament.className='chg-ornament chg-ornament-bottom';bottomOrnament.setAttribute('aria-hidden','true')}form.insertAdjacentElement('beforebegin',topOrnament);form.insertAdjacentElement('afterend',bottomOrnament);lastForm=form;updateOrnaments()}if(!layer?.isConnected){layer=document.createElement('div');layer.className='chg-sticker-layer';document.body.append(layer);layer.addEventListener('pointerdown',onPointerDown);layer.addEventListener('pointermove',onPointerMove);layer.addEventListener('pointerup',finishDrag);layer.addEventListener('pointercancel',finishDrag);layer.addEventListener('lostpointercapture',finishDrag);layer.addEventListener('keydown',onHandleKey);renderCharacters()}if(!bar?.isConnected){bar=document.createElement('div');bar.className='chg-edit-bar';const info=document.createElement('span');info.textContent='캐릭터를 끌어 이동 · 모서리로 크기 조절 · 위쪽 핸들로 회전';const done=document.createElement('button');done.type='button';done.textContent='배치 완료';done.addEventListener('click',async()=>{try{await chrome.storage.local.set({[EDIT_KEY]:false})}catch{info.textContent='저장하지 못했습니다. 다시 시도해 주세요.'}});bar.append(info,done);document.body.append(bar)}bar.hidden=!editing;if(!settingsButton?.isConnected){settingsButton=document.createElement('button');settingsButton.type='button';settingsButton.className='chg-open-settings';settingsButton.textContent='⚙ 화면 꾸미기';settingsButton.setAttribute('aria-label','Chouloky Google 화면 꾸미기 설정');settingsButton.addEventListener('click',async()=>{try{if(!chrome.runtime?.id)throw new Error('extension-context-invalidated');const result=await chrome.runtime.sendMessage({type:'open-google-studio'});if(!result?.ok)alert('화면 꾸미기 설정을 열지 못했습니다. 확장 프로그램 메뉴에서 다시 열어 주세요.')}catch{alert('확장 프로그램이 새로고침되었거나 연결이 끊겼습니다. 이 Google 페이지를 새로고침한 뒤 다시 시도해 주세요.')}});document.body.append(settingsButton)}}
 function updateTitle(){if(!title)return;title.textContent=appearance.titleText;title.style.color=appearance.titleColor;title.style.fontSize=appearance.titleSize+'px';title.style.fontFamily=appearance.titleFont==='custom'&&loadedFontId===appearance.fontId?'ChoulokyGoogleFont, serif':appearance.titleFont==='sans-serif'?'Arial, sans-serif':'Georgia, serif';title.style.transform=`translateX(calc(-50% + ${appearance.titleX}px)) translateY(${appearance.titleY}px)`;title.style.textShadow=appearance.shadowEnabled?`${appearance.shadowX}px ${appearance.shadowY}px ${appearance.shadowBlur}px rgba(${rgb(appearance.shadowColor)},${appearance.shadowOpacity/100})`:'none'}
 function updateOrnaments(){for(const [el,prefix] of [[topOrnament,'top'],[bottomOrnament,'bottom']]){if(!el)continue;el.hidden=!appearance[prefix+'Visible'];el.textContent=appearance[prefix+'Text'];el.style.color=appearance[prefix+'Color'];el.style.fontSize=appearance[prefix+'Size']+'px';el.style.transform=`translate(${appearance[prefix+'X']}px,${appearance[prefix+'Y']}px)`}}
 function updateFrame(frame,c){frame.style.left=c.x+'%';frame.style.top=c.y+'%';frame.style.height=c.size+'vh';frame.style.transform=`translate(-50%,-50%) rotate(${c.rotation}deg)`;frame.style.opacity=String(c.opacity/100);frame.classList.toggle('chg-selected',editing&&c.id===selectedId);frame.classList.toggle('chg-locked',!!c.locked)}
 function handle(label,kind,corner){const b=document.createElement('button');b.type='button';b.className='chg-handle chg-'+kind+(corner?' chg-'+corner:'');b.dataset.handle=kind;if(corner)b.dataset.corner=corner;b.setAttribute('aria-label',label);if(kind==='rotate')b.textContent='↻';return b}
 function renderCharacters(){if(!layer)return;layer.classList.toggle('chg-editing',editing);if(!appearance.characters.some(c=>c.id===selectedId&&c.visible))selectedId=appearance.characters.find(c=>c.visible)?.id||'';layer.replaceChildren();for(const c of appearance.characters){if(!c.visible||!assetCache.has(c.id))continue;const frame=document.createElement('div');frame.className='chg-sticker';frame.dataset.id=c.id;frame.setAttribute('aria-label',`${c.name} 캐릭터`);updateFrame(frame,c);const img=document.createElement('img');img.src=assetCache.get(c.id);img.alt='';img.draggable=false;frame.append(img);for(const [corner,label] of [['tl','왼쪽 위 크기 조절'],['tr','오른쪽 위 크기 조절'],['bl','왼쪽 아래 크기 조절'],['br','오른쪽 아래 크기 조절']])frame.append(handle(label,'resize',corner));frame.append(handle('캐릭터 회전','rotate'));layer.append(frame)}if(bar)bar.hidden=!editing}
 function onPointerDown(e){if(!editing||e.button!==0)return;const frame=e.target.closest('.chg-sticker');if(!frame)return;const c=currentCharacter(frame.dataset.id);if(!c||c.locked)return;selectedId=c.id;for(const el of layer.querySelectorAll('.chg-sticker'))el.classList.toggle('chg-selected',el===frame);const rect=frame.getBoundingClientRect(),cx=rect.left+rect.width/2,cy=rect.top+rect.height/2,target=e.target.closest('.chg-handle');drag={id:c.id,pointer:e.pointerId,frame,base:{...c},x:e.clientX,y:e.clientY,cx,cy,angle:Math.atan2(e.clientY-cy,e.clientX-cx),mode:target?.dataset.handle||'move',corner:target?.dataset.corner||'',width:frame.offsetWidth,height:frame.offsetHeight};frame.setPointerCapture(e.pointerId);e.preventDefault()}
 function onPointerMove(e){if(!drag||e.pointerId!==drag.pointer)return;const d=drag,c=currentCharacter(d.id);if(!c)return;let update={};if(d.mode==='move'){update={x:studioNumber(d.base.x+(e.clientX-d.x)/innerWidth*100,0,100,d.base.x),y:studioNumber(d.base.y+(e.clientY-d.y)/innerHeight*100,0,100,d.base.y)}}else if(d.mode==='rotate'){const deg=(Math.atan2(e.clientY-d.cy,e.clientX-d.cx)-d.angle)*180/Math.PI;update={rotation:((Math.round(d.base.rotation+deg)+180)%360+360)%360-180}}else if(appearance.resizeFromCenter){const start=Math.hypot(d.x-d.cx,d.y-d.cy);if(!start)return;update={size:studioNumber(d.base.size*Math.hypot(e.clientX-d.cx,e.clientY-d.cy)/start,5,100,d.base.size)}}else{const a=d.base.rotation*Math.PI/180,sx=d.corner.includes('l')?-1:1,sy=d.corner.includes('t')?-1:1,ux=sx*d.width*Math.cos(a)-sy*d.height*Math.sin(a),uy=sx*d.width*Math.sin(a)+sy*d.height*Math.cos(a),den=ux*ux+uy*uy;if(!den)return;const size=studioNumber(d.base.size*(1+((e.clientX-d.x)*ux+(e.clientY-d.y)*uy)/den),5,100,d.base.size),scale=size/d.base.size-1;const x=d.base.x+ux*scale/2/innerWidth*100,y=d.base.y+uy*scale/2/innerHeight*100;if(x<0||x>100||y<0||y>100)return;update={size,x,y}}Object.assign(c,update);updateFrame(d.frame,c)}
 async function onHandleKey(e){if(!editing||keySaving)return;const target=e.target.closest('.chg-handle'),frame=e.target.closest('.chg-sticker');if(!target||!frame)return;const direction=e.key==='ArrowRight'||e.key==='ArrowUp'?1:e.key==='ArrowLeft'||e.key==='ArrowDown'?-1:0;if(!direction)return;const c=currentCharacter(frame.dataset.id);if(!c||c.locked)return;e.preventDefault();e.stopPropagation();const base={...c},step=e.shiftKey?10:1;if(target.dataset.handle==='resize')c.size=studioNumber(c.size+direction*step,5,100,c.size);else c.rotation=((Math.round(c.rotation+direction*step)+180)%360+360)%360-180;updateFrame(frame,c);keySaving=true;try{const saved=await chrome.storage.local.get(STUDIO_KEY),latest=normalizeStudio(saved[STUDIO_KEY]),old=latest.characters.find(item=>item.id===c.id);if(!old||JSON.stringify(old)!==JSON.stringify(base)){appearance=latest;applyStudio();return}latest.characters=latest.characters.map(item=>item.id===c.id?{...item,size:c.size,rotation:c.rotation}:item);await chrome.storage.local.set({[STUDIO_KEY]:latest})}catch{if(bar)bar.querySelector('span').textContent='변경을 저장하지 못했습니다.'}finally{keySaving=false}}
 async function finishDrag(e){if(!drag||e.pointerId!==drag.pointer)return;const d=drag;drag=null;const changed=currentCharacter(d.id);if(!changed)return;try{const saved=await chrome.storage.local.get(STUDIO_KEY),latest=normalizeStudio(saved[STUDIO_KEY]),existing=latest.characters.find(c=>c.id===d.id);if(!existing||JSON.stringify(existing)!==JSON.stringify(d.base)){appearance=latest;applyStudio();if(bar)bar.querySelector('span').textContent='다른 탭에서 변경되어 배치를 다시 불러왔습니다.';return}latest.characters=latest.characters.map(c=>c.id===d.id?{...c,x:changed.x,y:changed.y,size:changed.size,rotation:changed.rotation}:c);await chrome.storage.local.set({[STUDIO_KEY]:latest})}catch{if(bar)bar.querySelector('span').textContent='배치를 저장하지 못했습니다. 설정을 확인해 주세요.'}}
 async function loadAssets(){const serial=++assetRevision,ids=[...appearance.characters.map(c=>c.id),...(appearance.fontId?[appearance.fontId]:[])].filter(id=>!assetCache.has(id));if(ids.length)try{const result=await chrome.runtime.sendMessage({type:'read-google-studio-assets',ids});if(serial!==assetRevision)return;for(const [id,data] of Object.entries(result?.assets||{}))if(typeof data==='string')assetCache.set(id,data)}catch{}if(serial!==assetRevision)return;const fontId=appearance.fontId;if(fontId&&fontId!==loadedFontId&&assetCache.has(fontId)){try{const raw=atob(assetCache.get(fontId).split(',')[1]),bytes=Uint8Array.from(raw,c=>c.charCodeAt(0)),face=new FontFace('ChoulokyGoogleFont',bytes.buffer);await face.load();if(serial!==assetRevision)return;if(loadedFontFace)document.fonts.delete(loadedFontFace);document.fonts.add(face);loadedFontFace=face;loadedFontId=fontId}catch{loadedFontId=''}}if(!fontId){if(loadedFontFace)document.fonts.delete(loadedFontFace);loadedFontFace=null;loadedFontId=''}updateTitle();renderCharacters()}
 const observer=new MutationObserver(()=>{if(hostsQueued)return;hostsQueued=true;queueMicrotask(()=>{hostsQueued=false;ensureHosts();schedulePreviewPosition()})});observer.observe(document,{childList:true,subtree:true});document.addEventListener('DOMContentLoaded',()=>{ensureHosts();applyStudio()},{once:true});
 chrome.storage.onChanged.addListener((changes,area)=>{if(area!=='local')return;if(changes[STUDIO_KEY]){configRevision++;appearance=normalizeStudio(changes[STUDIO_KEY].newValue);applyStudio();loadAssets()}if(changes[EDIT_KEY]){editRevision++;editing=changes[EDIT_KEY].newValue===true;drag=null;applyStudio()}});
 const initialConfigRevision=configRevision,initialEditRevision=editRevision;chrome.storage.local.get([STUDIO_KEY,EDIT_KEY]).then(data=>{if(initialConfigRevision===configRevision)appearance=normalizeStudio(data[STUDIO_KEY]);if(initialEditRevision===editRevision)editing=data[EDIT_KEY]===true;applyStudio();loadAssets()}).catch(()=>{ensureHosts()});
}
