// 확장 프로그램 전용 저장소: 이미지, 글꼴과 프리셋을 보관한다.
const studioDatabaseName='chouloky-google-studio-v1';
function studioDatabase(){return new Promise((resolve,reject)=>{const r=indexedDB.open(studioDatabaseName,1);r.onupgradeneeded=()=>{r.result.createObjectStore('assets');r.result.createObjectStore('presets')};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
async function studioTransaction(store,mode,operation){const db=await studioDatabase();return new Promise((resolve,reject)=>{const tx=db.transaction(store,mode),r=operation(tx.objectStore(store));let result;r.onsuccess=()=>{result=r.result};r.onerror=()=>{};tx.oncomplete=()=>{db.close();resolve(result)};tx.onerror=()=>{db.close();reject(tx.error)};tx.onabort=()=>{db.close();reject(tx.error||Error('저장을 완료하지 못했습니다.'))}})}
const studioGet=(store,id)=>studioTransaction(store,'readonly',s=>s.get(id));
const studioPut=(store,id,value)=>studioTransaction(store,'readwrite',s=>s.put(value,id));
const studioDelete=(store,id)=>studioTransaction(store,'readwrite',s=>s.delete(id));
const studioKeys=store=>studioTransaction(store,'readonly',s=>s.getAllKeys());
