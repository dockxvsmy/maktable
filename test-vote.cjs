const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
let entries={},day='2026-12-20';
let ctx={Utilities:{formatDate:()=>day},LockService:{getScriptLock:()=>({waitLock(){},hasLock(){return true},releaseLock(){}})},ContentService:{MimeType:{JSON:1},createTextOutput:s=>({setMimeType:()=>JSON.parse(s)})},PropertiesService:{getScriptProperties:()=>({getProperty:k=>entries[k],setProperty:(k,v)=>entries[k]=v,deleteAllProperties:()=>entries={},getProperties:()=>({...entries})})}};
vm.runInNewContext(fs.readFileSync('RareAnswer.gs','utf8'),ctx);
function vote(n,campus='Muar',date=day){const contents=JSON.stringify({id:String(n).padStart(36,'0'),campus,date,score:999});return ctx.doPost({postData:{contents,length:contents.length}})}
assert.equal(vote(0,'invalid').error,'invalid');
assert.equal(vote(0,'Muar','2001-02-01').error,'invalid');
assert.deepEqual(vote(1),{choice:'Muar',total:1});
assert.deepEqual(vote(1,'Mersing'),{choice:'Muar',total:1});
for(let i=2;i<=30;i++)vote(i,'Mersing');
assert.deepEqual(vote(1),{choice:'Muar',total:30,hits:1,score:97});
day='2026-12-21';assert.deepEqual(vote(1,'Mersing'),{choice:'Mersing',total:1});
console.log('PASS vote tests')
