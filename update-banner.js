// Google 홈페이지에서만 업데이트 안내를 표시합니다.
if(location.pathname==='/'||location.pathname==='/webhp'){
 const request=async()=>{
  try{
   if(!chrome.runtime?.id)return;
   const info=await chrome.runtime.sendMessage({type:'check-update-notice'});
   if(!info?.show||!document.body)return;
   const notice=document.createElement('aside');notice.className='chg-update-notice';notice.setAttribute('role','status');notice.setAttribute('aria-label','확장 프로그램 업데이트 안내');
   const title=document.createElement('strong');title.textContent='새 업데이트가 있습니다';
   const description=document.createElement('p');description.textContent=`${info.version} 버전을 GitHub에서 받을 수 있습니다.`;
   const hint=document.createElement('p');hint.className='chg-update-hint';hint.textContent='설정을 유지하려면 새 파일을 기존 설치 폴더에 덮어쓰세요. 확장 프로그램은 제거하지 마세요.';
   const buttons=document.createElement('div');buttons.className='chg-update-actions';
   const action=(label,mode)=>{const button=document.createElement('button');button.type='button';button.textContent=label;button.addEventListener('click',async()=>{button.disabled=true;try{const result=await chrome.runtime.sendMessage({type:'update-notice-action',action:mode,version:info.version,claim:info.claim});if(result?.ok){notice.remove();return}hint.textContent='처리하지 못했습니다. 다시 시도해 주세요.'}catch{hint.textContent='처리하지 못했습니다. 페이지를 새로고침해 주세요.'}button.disabled=false});return button};
   buttons.append(action('업데이트','open'),action('이 버전 다시 알리지 않기','ignore'),action('닫기','close'));notice.append(title,description,hint,buttons);document.body.append(notice);
   await chrome.runtime.sendMessage({type:'update-notice-action',action:'shown',version:info.version,claim:info.claim}).catch(()=>{});
  }catch{}
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',request,{once:true});else request();
}
