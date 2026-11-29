// 계정 식별 정보 대신 Google 홈페이지의 숫자 순번만 사용합니다.
const accountIndexKey='googleHomeAccountIndexV1';
async function openGoogleHome(){
 let index;
 try{index=(await chrome.storage.local.get(accountIndexKey))[accountIndexKey]}catch{}
 const url=new URL('https://www.google.com/');
 if(typeof index==='string'&&/^(?:0|[1-9]\d?)$/.test(index)){url.pathname='/webhp';url.searchParams.set('authuser',index)}
 location.replace(url.href);
}
openGoogleHome();
