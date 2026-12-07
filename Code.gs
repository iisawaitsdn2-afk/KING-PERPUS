// KING PERPUS — Code.gs (Google Apps Script)
// Data dipisah: Peminjaman_Putra / Peminjaman_Putri / Anggota_Putra / Anggota_Putri, plus tab Rekap otomatis (rumus).
// Tempel di Extensions > Apps Script, lalu Deploy > Manage deployments > Edit > New version (URL /exec tetap sama).
const S={LP:"Peminjaman_Putra",LW:"Peminjaman_Putri",LX:"Peminjaman_Belum_Diatur",AP:"Anggota_Putra",AW:"Anggota_Putri",AX:"Anggota_Belum_Diatur",B:"Buku",F:"Profil",T:"Presensi",N:"PIN",R:"Rekap"};
const LH=["Tanggal","Judul","Peminjam","Kelas","Kategori","Gender","Tgl Kembali","ID","Bulan","Tahun","Minggu"],AH=["Nama","Kelas","Gender"];
const out=o=>ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
function doGet(e){return out(e.parameter.action=="load"?{ok:true,data:load()}:{ok:false,error:"aksi tidak dikenal"})}
function doPost(e){const lk=LockService.getScriptLock();try{lk.waitLock(20000);const r=JSON.parse(e.postData.contents);if(r.action!="save")return out({ok:false,error:"aksi tidak dikenal"});save(r.data||{});return out({ok:true})}catch(x){return out({ok:false,error:String(x)})}finally{try{lk.releaseLock()}catch(_){}}}
function sh(n){const ss=SpreadsheetApp.getActive();return ss.getSheetByName(n)||ss.insertSheet(n)}
function put(n,h,rows){const s=sh(n),all=[h].concat(rows);s.clear();s.getRange(1,1,all.length,h.length).setNumberFormat("@").setValues(all);s.getRange(1,1,1,h.length).setFontWeight("bold");s.setFrozenRows(1)}
function rd(n,w){const s=SpreadsheetApp.getActive().getSheetByName(n);if(!s||s.getLastRow()<2)return[];return s.getRange(2,1,s.getLastRow()-1,w).getValues().filter(r=>r[0]!==""||r[1]!="")}
function dt(v){return v instanceof Date?Utilities.formatDate(v,Session.getScriptTimeZone(),"yyyy-MM-dd"):String(v||"")}
function mon(s){if(!s)return"";const p=s.split("-").map(Number),t=new Date(p[0],p[1]-1,p[2]);t.setDate(t.getDate()-(t.getDay()+6)%7);return Utilities.formatDate(t,Session.getScriptTimeZone(),"yyyy-MM-dd")}
const gt=g=>g=="L"?"Putra":g=="P"?"Putri":"";
function save(d){const L=d.loans||[],A=d.accounts||[];
 const lr=l=>[l.date||"",l.title||"",l.name||"",String(l.kelas||""),l.cat||"",gt(l.g),l.ret||"",String(l.id||""),(l.date||"").slice(0,7),(l.date||"").slice(0,4),mon(l.date)];
 put(S.LP,LH,L.filter(l=>l.g=="L").map(lr));put(S.LW,LH,L.filter(l=>l.g=="P").map(lr));put(S.LX,LH,L.filter(l=>l.g!="L"&&l.g!="P").map(lr));
 const ar=a=>[a.name||"",String(a.kelas||""),gt(a.g)];
 put(S.AP,AH,A.filter(a=>a.g=="L").map(ar));put(S.AW,AH,A.filter(a=>a.g=="P").map(ar));put(S.AX,AH,A.filter(a=>a.g!="L"&&a.g!="P").map(ar));
 put(S.B,["Judul","Penulis","Kategori"],(d.books||[]).map(b=>[b.t||"",b.p||"",b.c||""]));
 put(S.F,["Nama","Jabatan","Foto","Cerita","Instagram","WhatsApp","Pembuat"],(d.profiles||[]).map(p=>[p.n||"",p.j||"",(p.p||"").length<49000?(p.p||""):"",p.s||"",p.ig||"",p.wa||"",p.c?"1":""]));
 put(S.T,["Tanggal","Nama","Masuk","Pulang"],(d.att||[]).map(x=>[x.date||"",x.name||"",x.in||"",x.out||""]));
 const p=d.pins||{};put(S.N,["Peran","PIN"],[["peserta",p.peserta||""],["admin",p.admin||""],["presensi",p.presensi||""]]);
 rekap()}
function load(){const lm=(rows,g)=>rows.map(r=>({date:dt(r[0]),title:String(r[1]),name:String(r[2]),kelas:String(r[3]),cat:String(r[4]),g:g,ret:dt(r[6])||null,id:Number(r[7])||r[7]}));
 const loans=[].concat(lm(rd(S.LP,11),"L"),lm(rd(S.LW,11),"P"),lm(rd(S.LX,11),"")).sort((a,b)=>a.id-b.id);
 const am=(rows,g)=>rows.map(r=>({name:String(r[0]),kelas:String(r[1]),g:g}));
 const accounts=[].concat(am(rd(S.AP,3),"L"),am(rd(S.AW,3),"P"),am(rd(S.AX,3),""));
 const books=rd(S.B,3).map(r=>({t:String(r[0]),p:String(r[1]),c:String(r[2])}));
 const profiles=rd(S.F,7).map(r=>({n:String(r[0]),j:String(r[1]),p:String(r[2]),s:String(r[3]||""),ig:String(r[4]||""),wa:String(r[5]||""),c:r[6]?1:0}));
 const att=rd(S.T,4).map(r=>({date:dt(r[0]),name:String(r[1]),in:String(r[2]||""),out:String(r[3]||"")}));
 const pins={};rd(S.N,2).forEach(r=>pins[r[0]]=String(r[1]));
 return{loans:loans,accounts:accounts,books:books,profiles:profiles,att:att,pins:Object.keys(pins).length?pins:undefined}}
// Tab Rekap: dibuat sekali, isinya rumus otomatis dari tab peminjaman (tidak ditimpa saat simpan).
function rekap(){const ss=SpreadsheetApp.getActive();if(ss.getSheetByName(S.R))return;const s=ss.insertSheet(S.R);
 const src="{"+S.LP+"!A2:K;"+S.LW+"!A2:K;"+S.LX+"!A2:K}";
 const q=(sel,lab,ord,lim)=>'=QUERY('+src+',"select '+sel+',count(Col1) where Col1 is not null group by '+sel+' order by '+ord+(lim?' limit '+lim:'')+' label '+lab+", count(Col1) 'Jumlah'",0)";
 const C="count(Col1) desc";
 [[1,"Per bulan",q("Col9","Col9 'Bulan'","Col9 desc")],[4,"Per minggu (mulai Senin)",q("Col11","Col11 'Minggu'","Col11 desc")],[7,"Per tahun",q("Col10","Col10 'Tahun'","Col10 desc")],
  [10,"Peminjam terbanyak",q("Col3,Col4","Col3 'Nama', Col4 'Kelas'",C,10)],[14,"Genre terbanyak",q("Col5","Col5 'Genre'",C)],[17,"Buku favorit",q("Col2","Col2 'Judul'",C,10)],
  [20,"Angkatan (atas = paling sering, bawah = paling jarang)",q("Col4","Col4 'Kelas'",C)],[23,"Per gender",q("Col6","Col6 'Gender'",C)]]
 .forEach(b=>{s.getRange(1,b[0]).setValue(b[1]).setFontWeight("bold");s.getRange(2,b[0]).setFormula(b[2])})}
