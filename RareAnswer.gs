const campuses="Beseri|Arau|PDRM Kulim|Langkawi|Pendang|Kubang Pasu|Merbok|Baling|Balik Pulau|Transkrian|Kepala Batas|Bagan Datuk|Taiping|Gerik|Lenggong|Pasir Salak|Felda (Trolak)|Pengkalan Hulu|Parit|Sultan Azlan Shah|Pengkalan Chepa|Pasir Tumboh|Jeli|Kuala Krai|Tumpat|Kuala Terengganu|Kuala Berang|Kota Putra|Besut|ATM Bera|Kuantan|Muadzam Shah|Tun Ghazali Shafie|Bentong|Tun Abdul Razak|Kuala Kubu Bharu|Sungai Besar|Tun Ghafar Baba|Terendak|Alor Gajah|Kuala Klawang|Serting|Gemencheh|Muar|Mersing|Tun Dr Ismail|Batu Pahat|Johor Bahru|Kota Kinabalu|Tun Mustapha|Tun Mohammad Fuad Stephens|Semporna|Kuching|Betong|Mukah".split("|");
function reply(data){return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);}
function doGet(){return reply({service:'Maktable',ready:true});}
function doPost(e){
  const lock=LockService.getScriptLock();
  try {
    const day=Utilities.formatDate(new Date(),'Asia/Kuala_Lumpur','yyyy-MM-dd');
    if(e.postData.length>512)return reply({error:'size'});
    const {date,campus,id}=JSON.parse(e.postData.contents);
    if(date!==day || !campuses.includes(campus) || typeof id!=='string' || !/^[a-f0-9]{36}$/.test(id))return reply({error:'invalid'});
    lock.waitLock(8000);
    const store=PropertiesService.getScriptProperties();
    if(store.getProperty('day')!==day){store.deleteAllProperties();store.setProperty('day',day);}
    const key='v'+id;
    const votes=store.getProperties();
    if(!votes[key]){votes[key]=campus;store.setProperty(key,campus);}
    const choice=votes[key];
    const values=Object.keys(votes).filter(k=>k.startsWith('v')).map(k=>votes[k]);
    const total=values.length;
    const hits=values.filter(v=>v===choice).length;
    return reply(total<30?{choice,total}:{choice,total,hits,score:Math.round(100*(1-hits/total))});
  }catch(err){return reply({error:'retry'});}finally{if(lock.hasLock())lock.releaseLock();}
}
