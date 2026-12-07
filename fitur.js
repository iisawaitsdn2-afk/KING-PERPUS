/* Pinjam Buku untuk Santri — fitur.js: gender putra/putri, rekap periode, cara pasang, intro pembuat.
   Dimuat dari index.html lewat <script src="fitur.js" defer></script> */
(function(){
/* === LINK VIDEO TUTORIAL: file .mp4 di folder video/ atau link YouTube / Drive. Kosong = tampil "segera hadir" === */
const TUTOR={masuk:"video/masuk.mp4",desktop:"video/desktop.mp4",android:"video/android.mp4",ios:"video/ios.mp4"};
const GL={L:"Putra",P:"Putri"},K7=[7,8,9,10,11,12],S={m:"bulan",k:"",g:"",p:"",pg:(()=>{try{return localStorage.getItem("kpg")||""}catch(e){return""}})()};
let dip=null;
const vid=u=>{const m=String(u||"").match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/);return m?`<iframe src="https://www.youtube.com/embed/${m[1]}" style="width:100%;aspect-ratio:16/9;border:0;border-radius:12px" allowfullscreen></iframe>`:/\.mp4(\?|$)/i.test(u||"")?`<video controls playsinline preload="metadata" src="${esc(u)}" style="width:100%;aspect-ratio:16/9;border-radius:12px;background:#000"></video>`:u?`<a class="btn" href="${esc(u)}" target="_blank" rel="noopener">▶ Tonton video</a>`:'<p class="mut">Video tutorial segera hadir.</p>'};
const osNow=()=>{const ua=navigator.userAgent;return /Android/i.test(ua)?"and":/iPhone|iPad/i.test(ua)?"ios":/Mac/i.test(navigator.platform)?"mac":/Linux/i.test(navigator.platform)?"lin":"win"};
const gSel=(id,x="")=>`<select id="${id}"><option value="">Pilih</option><option value="L"${x=="L"?" selected":""}>Putra (cowok)</option><option value="P"${x=="P"?" selected":""}>Putri (cewek)</option></select>`;
const accOf=l=>db.accounts.find(a=>a.name.toLowerCase()==String(l.name).toLowerCase()&&String(a.kelas)==String(l.kelas));
const gOf=l=>l.g||(accOf(l)||{}).g||"";
const gParse=s=>{s=String(s||"").trim().toLowerCase();return /^(l\b|lk|laki|cowok|putra)/.test(s)?"L":/^(p\b|pr|perempuan|cewek|putri)/.test(s)?"P":""};
const cats=()=>[...new Set([...CATS,...db.loans.map(l=>l.cat).filter(Boolean)])];
const gAcc=i=>`<select onchange="db.accounts[${i}].g=this.value;save()">${[["","–"],["L","Putra"],["P","Putri"]].map(([x,t])=>`<option value="${x}"${(db.accounts[i].g||"")==x?" selected":""}>${t}</option>`).join("")}</select>`;

/* ---------- Gender: peminjaman & anggota ---------- */
window.loanRows=(list,act)=>(view=="peserta"&&S.pg?list.filter(l=>gOf(l)==S.pg):list).map(l=>[esc(l.date),esc(l.title),esc(l.name)+` <span class="mut">(${gOf(l)||"?"})</span>`,esc(l.kelas),esc(l.cat),l.ret?"Kembali "+l.ret:"Dipinjam",fine(l)?`<span class="bad">${rp(fine(l))}</span>`:"–",act&&!l.ret?`<button class="btn sm" onclick="ret(${l.id})">Kembalikan</button>`:""]);
window.addLoan=()=>{const l={id:Date.now(),date:v("d"),title:v("t"),name:v("n"),kelas:v("k"),cat:v("c"),g:v("g"),ret:null};if(!l.date||!l.title||!l.name||!l.kelas||!l.g)return alert("Tanggal, judul, nama, gender, dan kelas wajib diisi");const a=accOf(l);if(a&&!a.g)a.g=l.g;db.loans.push(l);save();render()};
window.sugPick=(el,a)=>{el.value=a.name;$("#k").value=String(a.kelas);if(a.g&&$("#g"))$("#g").value=a.g;$("#sg").classList.add("hide")};
window.sug=el=>{const q=el.value.trim().toLowerCase(),b=$("#sg"),g=$("#g")?$("#g").value:"";if(!q){b.classList.add("hide");return}
 const qc=q.replace(/\s+/g,""),sc=a=>{const n=a.name.toLowerCase(),w=n.split(/\s+/),ini=w.map(x=>x[0]).join("");return n.startsWith(q)?0:ini.startsWith(qc)?1:w.some(x=>x.startsWith(q))?2:n.includes(q)?3:9};
 sgL=db.accounts.map(a=>[sc(a),a]).filter(x=>x[0]<9&&(!g||!x[1].g||x[1].g==g)).sort((x,y)=>x[0]-y[0]||x[1].name.localeCompare(y[1].name)).slice(0,8).map(x=>x[1]);sgI=0;
 b.innerHTML=sgL.map((a,i)=>`<div class="si${i==0?" on":""}" data-i="${i}">${esc(a.name)} <span class="mut">· Kelas ${esc(a.kelas)}${a.g?" · "+GL[a.g]:""}</span></div>`).join("")||'<div class="si mut">Belum ada di data anggota, ketik manual</div>';
 b.classList.remove("hide");b.onmousedown=e=>{const t=e.target.closest(".si[data-i]");if(!t)return;e.preventDefault();sugPick(el,sgL[t.dataset.i])}};
window.addAkun=()=>{const n=v("an"),k=v("ak"),g=$("#ag")?v("ag"):"";if(!n||!k)return alert("Isi nama dan kelas");db.accounts.push({name:n,kelas:k,g});save();render()};
window.importAnggota=()=>{let n=0;$("#bulk").value.split("\n").forEach(r=>{const m=r.trim().match(/^(.+?)[,;\t]\s*(?:kelas\s*)?(\d{1,2})\s*(?:[,;\t]\s*(\S+))?\s*$/i);if(m&&+m[2]>=7&&+m[2]<=12){const nm=m[1].trim(),g=gParse(m[3]),ex=db.accounts.find(a=>a.name.toLowerCase()==nm.toLowerCase()&&a.kelas==m[2]);if(!ex){db.accounts.push({name:nm,kelas:m[2],g});n++}else if(g&&!ex.g){ex.g=g;n++}}});save();stat("✅ "+n+" anggota diproses");render()};
/* sebelum dikirim ke Sheets, lengkapi gender data lama dari data anggota supaya masuk tab yang benar */
const P0=window.push;window.push=function(){db.loans.forEach(l=>{if(!l.g){const g=gOf(l);if(g)l.g=g}});return P0.apply(this,arguments)};

/* ---------- Rekap periode ---------- */
const mon=s=>{const[y,m,d]=s.split("-").map(Number),t=new Date(y,m-1,d);t.setDate(t.getDate()-(t.getDay()+6)%7);return t.getFullYear()+"-"+String(t.getMonth()+1).padStart(2,"0")+"-"+String(t.getDate()).padStart(2,"0")};
const pk=l=>S.m=="tahun"?l.date.slice(0,4):S.m=="bulan"?l.date.slice(0,7):mon(l.date);
const pl=k=>{if(S.m=="tahun")return"Tahun "+k;const[y,m,d]=k.split("-").map(Number);if(S.m=="bulan")return BL[m-1]+" "+y;const e=new Date(y,m-1,d+6);return d+" "+BL[m-1].slice(0,3)+" – "+e.getDate()+" "+BL[e.getMonth()].slice(0,3)+" "+e.getFullYear()};
const cnt=(arr,fn)=>{const m=new Map();arr.forEach(x=>{const raw=fn(x);if(!raw)return;const k=raw.toLowerCase().replace(/\s+/g," ").trim(),o=m.get(k)||{n:raw.trim().replace(/\s+/g," "),c:0};o.c++;m.set(k,o)});return[...m.values()].sort((a,b)=>b.c-a.c||a.n.localeCompare(b.n))};
window.kpSet=(k,x)=>{S[k]=x;if(k=="m")S.k="";render()};
function periodV(){const ok=db.loans.filter(l=>l.date),keys=[...new Set(ok.map(pk))].sort().reverse();if(!keys.includes(S.k))S.k=keys[0]||"";
 const L=ok.filter(l=>pk(l)==S.k&&(!S.g||gOf(l)==S.g)),B=(on,a,t)=>`<button class="btn ghost sm ${on?"on":""}" onclick="${a}">${t}</button>`;
 const top=(rows,h)=>table(["#",h,"Jumlah"],rows.slice(0,10).map((x,i)=>[i+1,esc(x.n),x.c]));
 const ang=K7.map(k=>[k,L.filter(l=>String(l.kelas)==String(k)).length,db.accounts.filter(a=>String(a.kelas)==String(k)&&(!S.g||a.g==S.g)).length]).filter(a=>a[1]||a[2]).sort((a,b)=>b[1]-a[1]||a[0]-b[0]);
 const tag=i=>ang.length>1&&ang[0][1]!=ang[ang.length-1][1]?(i==0?" ▲ paling sering":i==ang.length-1?" ▼ paling jarang":""):"";
 const gc=x=>L.filter(l=>gOf(l)==x).length;
 return `<div class="card"><h3>Rekap periode</h3><div class="tabs">${B(S.m=="minggu","kpSet('m','minggu')","Mingguan")}${B(S.m=="bulan","kpSet('m','bulan')","Bulanan")}${B(S.m=="tahun","kpSet('m','tahun')","Tahunan")}</div><div class="tabs">${B(!S.g,"kpSet('g','')","Semua")}${B(S.g=="L","kpSet('g','L')","Putra")}${B(S.g=="P","kpSet('g','P')","Putri")}</div>${keys.length?`<label>Periode</label><select onchange="kpSet('k',this.value)">${keys.map(k=>`<option value="${k}"${k==S.k?" selected":""}>${pl(k)}</option>`).join("")}</select>`:'<p class="mut">Belum ada data peminjaman.</p>'}</div>`+(keys.length?
 `<div class="card"><h3>Ringkasan</h3><p><b>${L.length}</b> peminjaman · Putra ${gc("L")} · Putri ${gc("P")} · gender belum diatur ${L.length-gc("L")-gc("P")}</p></div>`+
 `<div class="card"><h3>Peminjam terbanyak</h3>${top(cnt(L,l=>l.name+" · Kelas "+l.kelas),"Nama")}</div>`+
 `<div class="card"><h3>Genre yang sering dibaca</h3>${top(cnt(L,l=>l.cat||"Tanpa kategori"),"Genre")}</div>`+
 `<div class="card"><h3>Buku favorit santri</h3>${top(cnt(L,l=>l.title),"Judul")}</div>`+
 `<div class="card"><h3>Angkatan (kelas)</h3>${table(["Kelas","Jumlah pinjam","Anggota","Ket."],ang.map((a,i)=>[a[0],a[1],a[2],tag(i)]))}<p class="mut">Kelas tanpa anggota dan tanpa pinjaman tidak ditampilkan.</p></div>`:"")}

/* ---------- Cara pasang ---------- */
addEventListener("beforeinstallprompt",e=>{e.preventDefault();dip=e;if(view=="unduh")render()});
window.kpPlat=p=>{S.p=p;render()};
window.kpInstall=async()=>{if(!dip)return;dip.prompt();try{await dip.userChoice}catch(e){}dip=null;render()};
const PL=[["win","Windows","💻",["Buka aplikasi di <b>Google Chrome</b> atau <b>Microsoft Edge</b>." ,"Klik ikon pasang di ujung kanan kolom alamat, atau menu ⋮ → <i>Cast, save, and share</i> → <i>Install page as app</i>.","Klik <b>Install</b>. Aplikasi muncul di Start Menu dan desktop."]],["lin","Linux","🐧",["Buka aplikasi di <b>Chrome</b>, <b>Chromium</b>, atau <b>Edge</b>. Firefox tidak mendukung pasang aplikasi di desktop.","Klik ikon pasang di kolom alamat, atau menu ⋮ → <i>Install page as app</i>." ,"Klik <b>Install</b>. Aplikasi muncul di menu aplikasi."]],["mac","macOS","🍎",["<b>Chrome / Edge</b>: klik ikon pasang di kolom alamat → <b>Install</b>." ,"<b>Safari 17+</b>: menu <i>File</i> → <i>Add to Dock</i>." ,"Aplikasi muncul di Launchpad / Dock."]],["and","Android","🤖",["Buka aplikasi di <b>Chrome</b>." ,"Ketuk menu ⋮ → <b>Install app</b> / <b>Tambahkan ke layar utama</b>." ,"Ketuk <b>Install</b>. Ikon muncul di layar utama."]],["ios","iPhone / iPad","📱",["Buka aplikasi di <b>Safari</b> (bukan Chrome)." ,"Ketuk tombol <b>Bagikan</b> (kotak dengan panah ke atas)." ,"Pilih <b>Tambah ke Layar Utama</b> → <b>Tambah</b>. "]]];
function unduhV(a){const ua=navigator.userAgent,cur=S.p||(/Android/i.test(ua)?"and":/iPhone|iPad/i.test(ua)?"ios":/Mac/i.test(navigator.platform)?"mac":/Linux/i.test(navigator.platform)?"lin":"win"),p=PL.find(x=>x[0]==cur)||PL[0];
 a.innerHTML=head("Cara Pasang Aplikasi","Windows · Linux · Mac · Android · iPhone")+`<div class="card" id="kpu">${dip?'<p><button class="btn" onclick="kpInstall()">⬇ Pasang sekarang</button></p>':""}<div class="tabs">${PL.map(x=>`<button class="btn ghost sm ${x[0]==cur?"on":""}" onclick="kpPlat('${x[0]}')">${x[2]} ${x[1]}</button>`).join("")}</div><h3>${p[2]} ${p[1]}</h3><ol>${p[3].map(s=>`<li>${s}</li>`).join("")}</ol></div><div class="card"><h3>🎬 Video tutorial</h3><h4>Cara masuk</h4>${vid(TUTOR.masuk)}<h4>Cara pasang di ${p[1]}</h4>${vid(cur=="and"?TUTOR.android:cur=="ios"?TUTOR.ios:TUTOR.desktop)}</div>`}

/* ---------- Penyesuaian tampilan setelah render ---------- */
ICN.periode=ICN.rekap;
const A0=window.adShell;window.adShell=(TB,h)=>{if(!TB.some(x=>x[0]=="periode"))TB.splice(1,0,["periode","Rekap Periode"]);if(tab=="periode")h=periodV();return A0(TB,h)};
/* ---------- Peserta: Putra (cowok) dan Putri (cewek) dipisah ---------- */
window.kpPg=x=>{S.pg=x;try{localStorage.setItem("kpg",x)}catch(e){}render()};
const pgBtn=(x,t)=>`<button class="btn ghost sm ${S.pg==x?"on":""}" onclick="kpPg('${x}')">${t}</button>`;
function pesertaG(a){
 if(view!="peserta"||!["pinjam","denda","akun"].includes(tab)||$("#kpg"))return;
 const cards=[...a.querySelectorAll(".card")];if(!cards.length)return;
 if(!S.pg){cards.forEach(c=>c.remove());a.insertAdjacentHTML("beforeend",`<div class="card" id="kpg"><h3>Pilih dulu</h3><p class="mut">Data Putra (cowok) dan Putri (cewek) dipisah. Pilih salah satu untuk melihat dan mencatat datanya.</p><div class="tabs">${pgBtn("L","👦 Putra (cowok)")}${pgBtn("P","👧 Putri (cewek)")}</div></div>`);return}
 const GN=GL[S.pg],h3=c=>c.querySelector("h3"),find=re=>cards.find(c=>h3(c)&&re.test(h3(c).textContent));
 cards[0].insertAdjacentHTML("beforebegin",`<div class="card" id="kpg"><div class="tabs">${pgBtn("L","👦 Putra")}${pgBtn("P","👧 Putri")}</div></div>`);
 if(tab=="pinjam"){
  const k=$("#k");if(k&&!$("#g")){k.parentElement.insertAdjacentHTML("beforeend",`<input type="hidden" id="g" value="${S.pg}">`);const c=$("#c");if(c){c.setAttribute("list","kl");c.placeholder="mis. Novel, Fiqih";c.insertAdjacentHTML("afterend",`<datalist id="kl">${cats().map(x=>`<option value="${esc(x)}">`).join("")}</datalist>`)}}
  cards.forEach(c=>{const t=h3(c);if(t&&/^(Catat peminjaman|Daftar peminjaman)$/.test(t.textContent))t.textContent+=" "+GN})}
 if(tab=="denda"){const c=find(/^Denda/);if(c){const r=db.loans.filter(l=>fine(l)&&gOf(l)==S.pg);c.innerHTML=`<h3>Denda ${GN}</h3>${table(["Peminjam","Judul","Status","Denda"],r.map(l=>[esc(l.name),esc(l.title),l.ret?"Sudah kembali":"Belum kembali",`<span class="bad">${rp(fine(l))}</span>`]))}<p><b>Total: ${rp(r.reduce((s,l)=>s+fine(l),0))}</b></p>`}}
 if(tab=="akun"){const c=find(/^Akun peserta/);if(c)c.innerHTML=`<h3>Anggota ${GN}</h3>${table(["Nama","Kelas"],db.accounts.filter(x=>x.g==S.pg).map(x=>[esc(x.name),esc(x.kelas)]))}<p class="mut">Akun dibuat oleh admin. Anggota yang gendernya belum diatur tidak tampil di sini.</p>`}}
function post(){const a=$("#app");if(!a)return;
 pesertaG(a);
 if(view=="admin"&&tab=="akun"&&$("#ak")&&!$("#ag")){ $("#ak").parentElement.insertAdjacentHTML("afterend",`<div><label>Gender</label>${gSel("ag")}</div>`);const t=[...a.querySelectorAll("table")].pop();if(t&&db.accounts.length)[...t.rows].forEach((r,i)=>r.lastElementChild.insertAdjacentHTML("beforebegin",i?`<td>${gAcc(i-1)}</td>`:"<th>Gender</th>"))}
 if(view=="home"&&!$("#kpi")){const n=a.querySelector(".ann");if(n)n.insertAdjacentHTML("beforebegin",`<div class="card ann" id="kpi"><span><b>📲 Pasang aplikasi:</b> bisa dipasang di Windows, Linux, Mac, Android, dan iPhone.</span><button class="btn sm" onclick="go('unduh')">Cara pasang</button> <button class="btn sm ghost" onclick="lpOpen()">Tentang</button></div>`)}
 if(view=="unduh"&&!$("#kpu"))unduhV(a)}
const R0=window.render;window.render=function(){R0();if(view=="unduh"){const a=$("#app");if(a)unduhV(a)}post()};
new MutationObserver(()=>post()).observe($("#app"),{childList:true,subtree:true});

/* ---------- Intro ---------- */
const K=document.getElementById("kx");
if(K){const st=document.createElement("style");st.textContent=`#kx .p3{justify-content:flex-start;padding-top:calc(40px + env(safe-area-inset-top,0px))}#kx .p3>*{flex:none}#kx[data-s="3"] .p3{opacity:1;visibility:visible;transform:none}#kx[data-s="3"] .p3>*{animation:kup .8s both}#kx .mk{display:flex;flex-wrap:wrap;justify-content:center;gap:14px;max-width:640px;margin:22px 0}#kx .mc{width:132px;padding:16px 10px;border-radius:20px;background:linear-gradient(160deg,#ffffff1c,#ffffff08);border:1px solid #ffffff2a}#kx .mc img,#kx .mc i{width:72px;height:72px;border-radius:50%;object-fit:cover;display:grid;place-items:center;margin:0 auto 8px;font-size:34px;font-style:normal;background:#ffffff14}#kx .mc b{display:block;font-size:13px}#kx .mc small{color:#b9b3e0;font-size:11px}`;document.head.appendChild(st);
 const b=K.querySelector(".p2 .bt");if(b){b.textContent="LANJUT";b.setAttribute("onclick","kxN()")}
 K.insertAdjacentHTML("beforeend",`<div class="pn p3"><h1>DIBUAT OLEH<b>BAGIAN LITERASI</b></h1><p class="ds">Tim Bagian Pendidikan Literasi ISWA 2027–2028 yang mengelola Pinjam Buku untuk Santri.</p><div class="mk" id="kmk"></div><button class="bt" style="animation:none" onclick="kxGo()">MULAI MEMBACA</button><small class="ft">MADE FOR LITERASI ISWA 2027–2028</small></div>`);
 window.kxN=()=>{const L=db.profiles||[];$("#kmk").innerHTML=L.length?L.map(p=>`<div class="mc">${p.p?`<img src="${p.p}" alt="">`:"<i>👤</i>"}<b>${esc(p.n||"Nama belum diisi")}</b><small>${esc(p.j||"")}</small></div>`).join(""):'<p class="ds">Daftar tim akan tampil di sini. Admin mengisinya lewat menu Profil Bagian.</p>';K.dataset.s="3";try{beep(1)}catch(e){}}}


/* ---------- Landing: pengenalan web (tampil di kunjungan pertama, bisa dibuka lagi lewat tombol Tentang) ---------- */
(function(){
const LPK="kplp",OSN={win:"Windows",lin:"Linux",mac:"macOS",and:"Android",ios:"iPhone / iPad"};
const seen=()=>{try{return localStorage.getItem(LPK)=="1"}catch(e){return false}};
const css=`#lp{--bg:#0b0a1a;--fg:#f4f2ff;--mu:#aaa5d8;--cd:#15142b;--bd:#2b2951;--ac:#f5c542;--ac2:#8b7bff;position:fixed;inset:0;z-index:2147483000;overflow-y:auto;background:var(--bg);color:var(--fg);font-family:Poppins,Inter,system-ui,sans-serif;line-height:1.55;scroll-behavior:smooth}
#lp.lt{--bg:#f7f6ff;--fg:#17153a;--mu:#5d5a86;--cd:#fff;--bd:#e0def4}
#lp *{box-sizing:border-box}#lp a{color:inherit}
#lp .lw{max-width:1120px;margin:0 auto;padding:0 20px}
#lp header{position:sticky;top:0;z-index:5;background:color-mix(in srgb,var(--bg) 88%,transparent);backdrop-filter:blur(10px);border-bottom:1px solid var(--bd)}
#lp header .lw{display:flex;align-items:center;gap:18px;height:64px}
#lp .lb{display:flex;align-items:center;gap:10px;font-weight:800;letter-spacing:.5px;cursor:pointer;background:none;border:0;color:inherit;font:inherit;font-weight:800}
#lp .lb img{width:30px;height:30px;border-radius:8px}
#lp nav{display:flex;gap:6px;margin:0 auto}
#lp nav button{background:none;border:0;color:var(--mu);font:inherit;font-size:14px;padding:8px 12px;border-radius:999px;cursor:pointer}
#lp nav button:hover{color:var(--fg);background:var(--cd)}
#lp .lbt{display:inline-flex;align-items:center;gap:8px;font:inherit;font-weight:700;font-size:15px;border-radius:999px;padding:11px 22px;cursor:pointer;border:1px solid var(--bd);background:var(--cd);color:var(--fg);text-decoration:none}
#lp .lbt.p{background:var(--ac);border-color:var(--ac);color:#1b1546}
#lp .lic{width:40px;height:40px;border-radius:50%;padding:0;justify-content:center}
#lp .lhero{text-align:center;padding:72px 0 48px;background:radial-gradient(60% 50% at 50% 0,#6d3fd144,transparent)}
#lp .lhero .lg{width:96px;height:96px;border-radius:24px;box-shadow:0 0 60px #8b7bff66;margin-bottom:28px}
#lp h1{font-size:clamp(40px,8vw,82px);line-height:1.05;font-weight:800;letter-spacing:-1.5px}
#lp h1 em{font-style:normal;color:var(--ac)}#lp.lt h1 em{color:#c98a00}
#lp .lsub{font-size:clamp(17px,2.4vw,22px);color:var(--mu);max-width:680px;margin:22px auto 30px}
#lp .cta{display:flex;gap:14px;justify-content:center;flex-wrap:wrap}
#lp .bdg{display:flex;gap:10px 26px;justify-content:center;flex-wrap:wrap;margin-top:30px;color:var(--mu);font-size:14px}
#lp .dev{max-width:720px;margin:48px auto 0;background:var(--cd);border:1px solid var(--bd);border-radius:22px;padding:20px;text-align:left;box-shadow:0 30px 80px #0006}
#lp .dev .pl{display:flex;gap:8px;margin-bottom:14px}#lp .dev .pl span{padding:6px 14px;border-radius:999px;border:1px solid var(--bd);font-size:13px;color:var(--mu)}#lp .dev .pl span.on{background:var(--ac2);border-color:var(--ac2);color:#fff}
#lp .lbars{display:flex;align-items:flex-end;gap:10px;height:130px;padding:10px 4px;border-bottom:1px solid var(--bd)}
#lp .lbars i{flex:1;border-radius:8px 8px 0 0;background:linear-gradient(var(--ac2),#e0568a)}
#lp .rw{display:flex;justify-content:space-between;padding:10px 4px;font-size:14px;border-bottom:1px solid var(--bd);color:var(--mu)}#lp .rw b{color:var(--fg)}
#lp section{padding:64px 0}
#lp h2{font-size:clamp(28px,4.5vw,42px);line-height:1.15;font-weight:800;text-align:center;margin-bottom:10px}
#lp .lead{text-align:center;color:var(--mu);max-width:620px;margin:0 auto 38px}
#lp .g3{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:16px}
#lp .lcd{background:var(--cd);border:1px solid var(--bd);border-radius:20px;padding:24px}
#lp .lcd .ln{width:40px;height:40px;border-radius:12px;background:var(--ac2);color:#fff;font-weight:800;display:flex;align-items:center;justify-content:center;margin-bottom:14px}
#lp .lcd .e{font-size:30px;margin-bottom:10px}
#lp .lcd h3{font-size:18px;margin-bottom:6px}#lp .lcd p{color:var(--mu);font-size:15px}
#lp .tb{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-bottom:24px}
#lp .tb button{font:inherit;font-weight:600;font-size:14px;padding:9px 16px;border-radius:999px;border:1px solid var(--bd);background:var(--cd);color:var(--fg);cursor:pointer}
#lp .tb button.on{background:var(--ac);border-color:var(--ac);color:#1b1546}
#lp .lgd{display:grid;grid-template-columns:1fr 1fr;gap:28px;align-items:start;background:var(--cd);border:1px solid var(--bd);border-radius:22px;padding:28px}
#lp .lgd h3{font-size:22px;margin-bottom:12px}#lp .lgd ol{padding-left:20px;color:var(--mu)}#lp .lgd li{margin-bottom:10px}#lp .lgd li b,#lp .lgd li i{color:var(--fg)}
#lp .team{display:flex;flex-wrap:wrap;gap:16px;justify-content:center}
#lp .tm{width:170px;text-align:center;background:var(--cd);border:1px solid var(--bd);border-radius:20px;padding:18px 10px}
#lp .tm img,#lp .tm i{width:76px;height:76px;border-radius:50%;object-fit:cover;display:flex;align-items:center;justify-content:center;margin:0 auto 10px;background:var(--bd);font-size:34px;font-style:normal}
#lp .tm small{color:var(--mu)}
#lp details{background:var(--cd);border:1px solid var(--bd);border-radius:16px;padding:16px 20px;margin-bottom:10px;max-width:760px;margin-left:auto;margin-right:auto}
#lp summary{cursor:pointer;font-weight:700}#lp details p{color:var(--mu);margin-top:10px}
#lp footer{border-top:1px solid var(--bd);padding:30px 0 50px;text-align:center;color:var(--mu);font-size:14px}#lp footer .lbt{margin-top:16px}
@media(max-width:860px){#lp nav{display:none}#lp header .lw{justify-content:space-between}#lp .lgd{grid-template-columns:1fr}#lp .lhero{padding-top:44px}}
@media(max-width:520px){#lp .lb{white-space:normal;text-align:left;line-height:1.15;font-size:12px;gap:8px}#lp .lb span{max-width:112px}#lp header .lbt{white-space:nowrap;padding:9px 14px;font-size:13px}#lp header .lic{width:36px;height:36px;padding:0}#lp header .lw{gap:8px}#lp .lcd,#lp .lgd{padding:18px}}`;
const FT=[["👦👧","Putra dan Putri terpisah","Peminjaman dan anggota dicatat per gender, dan masuk ke tab Google Sheets yang berbeda."],["🧾","Denda otomatis","Masa pinjam 7 hari. Denda Rp1.000 per hari dihitung sendiri oleh aplikasi."],["📊","Rekap periode","Mingguan, bulanan, tahunan: peminjam terbanyak, genre, buku favorit, dan angkatan."],["🕒","Presensi penjaga","Absen masuk dan pulang penjaga perpustakaan."],["📲","Bisa dipasang","Windows, Linux, macOS, Android, dan iPhone, tanpa toko aplikasi."],["🗂️","Google Sheets","Data bisa disambungkan ke Google Sheets agar tersimpan permanen dan dipakai bersama."]];
const FQ=[["Apa itu Pinjam Buku untuk Santri?","Aplikasi web untuk mencatat peminjaman buku, memantau denda, mengelola anggota, dan presensi penjaga, dibuat oleh Bagian Pendidikan Literasi ISWA 2027–2028."],["Apakah perlu membuat akun?","Tidak. Peserta dan admin masuk memakai PIN yang diberikan oleh admin."],["Apakah data cowok dan cewek dipisah?","Ya. Peserta memilih Putra atau Putri dulu, dan data masuk ke daftar serta tab Google Sheets masing-masing."],["Apakah bisa dipakai tanpa internet?","Setelah dipasang, halaman aplikasi tetap bisa dibuka. Menyimpan ke Google Sheets tetap butuh internet."],["Lupa PIN?","Tanyakan ke admin Bagian Literasi. Admin bisa mengganti PIN dari menu Admin."]];
const grid=(a,f)=>a.map(f).join("");
function pasang(){const cur=S.lp||osNow(),p=PL.find(x=>x[0]==cur)||PL[0];
 return `<div class="tb">${PL.map(x=>`<button class="${x[0]==cur?"on":""}" onclick="lpPlat('${x[0]}')">${x[2]} ${x[1]}</button>`).join("")}</div><div class="lgd"><div><h3>${p[2]} ${p[1]}</h3><ol>${p[3].map(s=>`<li>${s}</li>`).join("")}</ol>${dip?'<p><button class="lbt p" onclick="kpInstall()">⬇ Pasang sekarang</button></p>':""}</div><div>${vid(cur=="and"?TUTOR.android:cur=="ios"?TUTOR.ios:TUTOR.desktop)}</div></div>`}
function html(){const os=osNow(),tim=db.profiles||[];
 return `<style>${css}</style><header><div class="lw"><button class="lb" onclick="lpGo('lp-top')"><img src="icon-192.png" alt=""><span>Pinjam Buku untuk Santri</span></button><nav><button onclick="lpGo('lp-cara')">Cara kerja</button><button onclick="lpGo('lp-fitur')">Fitur</button><button onclick="lpGo('lp-pasang')">Pasang</button><button onclick="lpGo('lp-tim')">Pembuat</button><button onclick="lpGo('lp-faq')">FAQ</button></nav><button class="lbt lic" aria-label="Ganti tema" onclick="lpTema()">🌓</button><button class="lbt p" onclick="lpClose()">Buka aplikasi →</button></div></header>
<div id="lp-top"></div><section class="lhero"><div class="lw"><img class="lg" src="icon-512.png" alt="Pinjam Buku untuk Santri"><h1>Pinjam Buku<br><em>untuk Santri</em></h1><p class="lsub">Sistem perpustakaan Bagian Pendidikan Literasi ISWA 2027–2028. Catat peminjaman, pantau denda, dan lihat rekap santri dalam satu aplikasi.</p>
<div class="cta"><button class="lbt p" onclick="lpCta()">⬇ Pasang untuk ${OSN[os]}</button><button class="lbt" onclick="lpClose()">Buka aplikasi ›</button></div>
<div class="bdg"><span>💻 Windows · macOS · Linux · Android · iPhone</span><span>🔑 Masuk dengan PIN, tanpa akun</span><span>📴 Bisa dibuka offline</span></div>
<div class="dev"><div class="pl"><span>Mingguan</span><span class="on">Bulanan</span><span>Tahunan</span></div><div class="lbars"><i style="height:35%"></i><i style="height:62%"></i><i style="height:48%"></i><i style="height:88%"></i><i style="height:70%"></i><i style="height:55%"></i></div><div class="rw"><span>Peminjam terbanyak</span><b>Rekap otomatis</b></div><div class="rw"><span>Genre favorit</span><b>Rekap otomatis</b></div><div class="rw"><span>Angkatan paling sering meminjam</span><b>Rekap otomatis</b></div></div></div></section>
<section id="lp-cara"><div class="lw"><h2>Cara kerja</h2><p class="lead">Tiga langkah, dari buka aplikasi sampai rekap.</p><div class="g3"><div class="lcd"><div class="ln">1</div><h3>Pilih peran</h3><p>Peserta, Admin, atau Presensi. Masukkan PIN dari admin, lalu peserta memilih Putra atau Putri.</p></div><div class="lcd"><div class="ln">2</div><h3>Catat peminjaman</h3><p>Isi judul buku, nama, kelas, dan kategori. Denda dihitung otomatis bila telat.</p></div><div class="lcd"><div class="ln">3</div><h3>Lihat rekap</h3><p>Admin membuka Rekap Periode: siapa paling banyak meminjam, genre, buku favorit, dan angkatan.</p></div></div></div></section>
<section id="lp-fitur"><div class="lw"><h2>Fitur</h2><p class="lead">Semua yang dibutuhkan perpustakaan, dalam satu halaman.</p><div class="g3">${grid(FT,f=>`<div class="lcd"><div class="e">${f[0]}</div><h3>${f[1]}</h3><p>${f[2]}</p></div>`)}</div></div></section>
<section id="lp-pasang"><div class="lw"><h2>Pasang aplikasi</h2><p class="lead">Pilih perangkatmu. Ada video tutorialnya.</p><div id="lpp">${pasang()}</div></div></section>
<section id="lp-tim"><div class="lw"><h2>Dibuat oleh Bagian Literasi</h2><p class="lead">Tim Bagian Pendidikan Literasi ISWA 2027–2028 yang mengelola Pinjam Buku untuk Santri.</p><div class="team">${tim.length?grid(tim,p=>`<div class="tm">${p.p?`<img src="${p.p}" alt="">`:"<i>👤</i>"}<b>${esc(p.n||"")}</b><br><small>${esc(p.j||"")}</small></div>`):'<p class="lead" style="margin:0">Daftar tim akan tampil di sini. Admin mengisinya lewat menu Profil Bagian.</p>'}</div></div></section>
<section id="lp-faq"><div class="lw"><h2>Pertanyaan umum</h2><p class="lead"></p>${grid(FQ,q=>`<details><summary>${q[0]}</summary><p>${q[1]}</p></details>`)}</div></section>
<footer><div class="lw"><div>© Bagian Pendidikan Literasi ISWA 2027–2028 · Dibuat untuk keperluan internal</div><button class="lbt p" onclick="lpClose()">Buka aplikasi →</button></div></footer>`}
window.lpOpen=()=>{if($("#lp"))return;const e=document.createElement("div");e.id="lp";if(matchMedia("(prefers-color-scheme: light)").matches)e.classList.add("lt");e.innerHTML=html();document.body.appendChild(e);document.body.style.overflow="hidden"};
window.lpClose=()=>{try{localStorage.setItem(LPK,"1")}catch(e){}const e=$("#lp");if(e)e.remove();document.body.style.overflow=document.getElementById("kx")?"hidden":""};
window.lpGo=id=>{const e=document.getElementById(id);if(e)e.scrollIntoView({behavior:"smooth",block:"start"})};
window.lpTema=()=>{const e=$("#lp");if(e)e.classList.toggle("lt")};
window.lpPlat=k=>{S.lp=k;const e=$("#lpp");if(e)e.innerHTML=pasang()};
window.lpCta=()=>{if(dip)return kpInstall();S.lp=osNow();const e=$("#lpp");if(e)e.innerHTML=pasang();lpGo("lp-pasang")};
if(!seen()||location.hash=="#tentang")lpOpen();
})();

/* ---------- Pilih Putra / Putri: tiap sisi punya Google Sheets sendiri ---------- */
const AV={
L:`<svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true" style="flex:none;border-radius:50%;overflow:hidden"><circle cx="32" cy="32" r="32" fill="#1e2f5c"/><path d="M10 64c0-13 10-20 22-20s22 7 22 20z" fill="#fff"/><path d="M26 44l6 7 6-7" fill="none" stroke="#c9d3ee" stroke-width="2" stroke-linejoin="round"/><rect x="28" y="36" width="8" height="9" rx="3" fill="#e8b98c"/><circle cx="32" cy="29" r="11" fill="#f1c9a0"/><path d="M21 26c0-9 5-13 11-13s11 4 11 13z" fill="#14161f"/><rect x="21" y="24" width="22" height="2.5" fill="#f5c542"/><circle cx="28" cy="31" r="1.3" fill="#2a2430"/><circle cx="36" cy="31" r="1.3" fill="#2a2430"/><path d="M28.5 35c2 1.8 5 1.8 7 0" fill="none" stroke="#a5654a" stroke-width="1.4" stroke-linecap="round"/></svg>`,
P:`<svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true" style="flex:none;border-radius:50%;overflow:hidden"><circle cx="32" cy="32" r="32" fill="#5c1e41"/><path d="M8 64c0-14 10-22 24-22s24 8 24 22z" fill="#e0568a"/><ellipse cx="32" cy="31" rx="16" ry="19" fill="#ff9cc7"/><ellipse cx="32" cy="33" rx="10" ry="12" fill="#f1c9a0"/><path d="M22.5 29C23 22 27 20.5 32 20.5S41 22 41.5 29C38 25.5 35 24.5 32 24.5S26 25.5 22.5 29z" fill="#ff9cc7"/><circle cx="28.5" cy="33" r="1.3" fill="#2a2430"/><circle cx="35.5" cy="33" r="1.3" fill="#2a2430"/><path d="M29 38c2 1.8 4 1.8 6 0" fill="none" stroke="#a5654a" stroke-width="1.4" stroke-linecap="round"/></svg>`};
const avs=(g,n)=>AV[g].replace(/width="64" height="64"/,`width="${n}" height="${n}"`);
db.urls=db.urls||{L:db.url||"",P:""};
const setSide=g=>{S.pg=g;try{localStorage.setItem("kpg",g)}catch(e){}db.urls=db.urls||{L:"",P:""};db.url=db.urls[g]||"";
 db.pinsS=db.pinsS||{};const ps=db.pinSide||"L";if(!db.pinsS[ps])db.pinsS[ps]=db.pins;if(ps!=g){db.pins=db.pinsS[g]||JSON.parse(JSON.stringify(db.pins))}db.pinsS[g]=db.pins;db.pinSide=g;lsave()};
S.pg="";try{localStorage.removeItem("kpg")}catch(e){}
const sideData=g=>({loans:db.loans.filter(l=>(gOf(l)||"L")==g),accounts:db.accounts.filter(x=>(x.g||"L")==g),books:db.books,profiles:db.profiles,att:db.att,pins:(db.pinsS||{})[g]||db.pins});
function pushSide(g){const u=(db.urls||{})[g];if(!u)return Promise.resolve();return fetch(u,{method:"POST",headers:{"Content-Type":"text/plain"},body:JSON.stringify({action:"save",data:sideData(g)})}).then(r=>r.json()).then(j=>{if(!j.ok)throw new Error(j.error||"Gagal menyimpan")})}
window.push=()=>{const gs=["L","P"].filter(g=>(db.urls||{})[g]);if(!gs.length)return;stat("⏳ Menyimpan ke Sheets…");Promise.all(gs.map(pushSide)).then(()=>stat("✅ Tersambung ke Google Sheets "+gs.map(g=>GL[g]).join(" & "))).catch(e=>stat("⚠️ "+(e.message||"Gagal terhubung ke Sheets")))};
window.toSheet=()=>{if(!db.urls||!(db.urls.L||db.urls.P))return;clearTimeout(tmr);tmr=setTimeout(push,700)};
window.fromSheet=cb=>{const gs=["L","P"].filter(g=>(db.urls||{})[g]);if(!gs.length){stat("💾 Mode lokal · Sheets belum disambungkan");return cb&&cb()}stat("⏳ Menyambung ke Sheets…");
 Promise.all(gs.map(g=>fetch(db.urls[g]+"?action=load").then(r=>r.json()).then(j=>({g,j})))).then(R=>{let ok=0;R.forEach(({g,j})=>{if(!j.ok)return;const D=j.data||{},has=["loans","accounts"].some(k=>(D[k]||[]).length);ok++;
   if(has){db.loans=db.loans.filter(l=>(gOf(l)||"L")!=g).concat((D.loans||[]).map(l=>({...l,g})));db.accounts=db.accounts.filter(x=>(x.g||"L")!=g).concat((D.accounts||[]).map(x=>({...x,g})));
    ["books","profiles","att"].forEach(k=>{if((D[k]||[]).length&&(g==S.pg||!db[k].length))db[k]=D[k]});if(D.pins&&g==S.pg){db.pins=D.pins;(db.pinsS=db.pinsS||{})[g]=D.pins}}});
  lsave();if(ok)stat("✅ Tersambung ke Google Sheets");else stat("⚠️ Sheets menolak. Cek URL dan izin akses.");const need=gs.filter(g=>!R.find(r=>r.g==g&&r.j.ok&&["loans","accounts"].some(k=>(r.j.data[k]||[]).length)));if(need.length)Promise.all(need.map(pushSide)).catch(()=>{})}).catch(()=>stat("⚠️ Gagal terhubung ke Sheets")).finally(()=>cb&&cb())};
window.saveUrl=()=>{db.urls={L:v("wurlL"),P:v("wurlP")};db.url=db.urls[S.pg]||"";lsave();if(db.urls.L||db.urls.P)push();else stat("💾 Mode lokal · Sheets belum disambungkan")};
window.setV=()=>{const u=db.urls||{};return `<div class="card"><h3>PIN akses${S.pg?" · "+GL[S.pg]:""}</h3><div class="grid">${["peserta","admin","presensi"].map(r=>`<div><label>${r=="peserta"?"PIN masuk"+(S.pg?" "+GL[S.pg]:""):"PIN "+NM[r]}</label><input id="pin_${r}" value="${esc(db.pins[r])}"></div>`).join("")}</div><p><button class="btn" onclick="savePins()">Simpan PIN</button></p></div><div class="card"><h3>Koneksi Google Sheets</h3><p class="mut">Putra dan Putri memakai spreadsheet masing-masing. Buat dua spreadsheet, pasang Code.gs di masing-masing, lalu tempel URL /exec-nya.</p><label>${avs("L",20).replace('style="','style="vertical-align:middle;margin-right:6px;')} URL Sheets Putra (berakhiran /exec)</label><input id="wurlL" value="${esc(u.L||"")}" placeholder="https://script.google.com/macros/s/.../exec"><label>${avs("P",20).replace('style="','style="vertical-align:middle;margin-right:6px;')} URL Sheets Putri (berakhiran /exec)</label><input id="wurlP" value="${esc(u.P||"")}" placeholder="https://script.google.com/macros/s/.../exec"><p><button class="btn" onclick="saveUrl()">Simpan &amp; sambungkan</button> <button class="btn ghost" onclick="fromSheet(render)">Muat dari Sheets</button></p></div>`};
window.kpPg=x=>{setSide(x);render();if(db.url)fromSheet(render)};
const PCSS=`#kpick{position:fixed;inset:0;z-index:2147482000;overflow-y:auto;display:flex;flex-direction:column;padding:22px;background:linear-gradient(165deg,#0b0a1a 0%,#1b1546 55%,#2d2080 100%);color:#f4f2ff;font-family:Poppins,Inter,system-ui,sans-serif}
#kpick .in{width:100%;max-width:460px;margin:auto}#kpick .hd{display:flex;align-items:center;gap:10px}#kpick .hd img{width:32px;height:32px;border-radius:9px}#kpick .hd b{font-size:13px;line-height:1.2;flex:1}
#kpick h2{margin:48px 0 0;font-size:32px;line-height:1.15;font-weight:800;letter-spacing:-.5px}#kpick p{margin:12px 0 0;font-size:14px;line-height:1.55;color:#cfc8ff}
#kpick .ch{display:flex;flex-direction:column;gap:16px;margin-top:34px}
#kpick .ch button{width:100%;display:flex;align-items:center;gap:16px;text-align:left;padding:20px;border:2px solid;border-radius:22px;background:#15142b;color:#f4f2ff;font:inherit;min-height:44px;cursor:pointer}
#kpick .ch button:hover,#kpick .ch button:focus-visible{background:#1d1b3d;outline:0}
#kpick .ch .L{border-color:#7fb0ff}#kpick .ch .P{border-color:#ff9cc7}
#kpick .ch b{display:block;font-size:22px;font-weight:700}#kpick .ch small{font-size:13px;color:#aaa5d8}#kpick .ch .t{flex:1}
#kpick .ft{margin-top:26px;font-size:12.5px;line-height:1.55;color:#aaa5d8;text-align:center}
#kside{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0 0 12px}#kside .sp{display:flex;align-items:center;gap:8px;border:2px solid;border-radius:999px;padding:4px 14px 4px 5px;font-weight:700;font-size:13px;background:#15142b;color:#f4f2ff}
#kside .sp.L{border-color:#7fb0ff}#kside .sp.P{border-color:#ff9cc7}`;
{const st=document.createElement("style");st.textContent=PCSS;document.head.appendChild(st)}
function pickOpen(){if($("#kpick")||$("#kx")||$("#lp")||S.pg)return pickShow();const e=document.createElement("div");e.id="kpick";e.setAttribute("role","dialog");e.setAttribute("aria-label","Pilih Putra atau Putri");
 e.innerHTML=`<div class="in"><div class="hd"><img src="icon-192.png" alt=""><b>Pinjam Buku<br>untuk Santri</b></div><h2>Masuk sebagai siapa?</h2><p>Data Putra dan Putri dipisah. Masing-masing punya Google Spreadsheet sendiri.</p><div class="ch"><button class="L" onclick="kpPick('L')">${AV.L}<span class="t"><b>Putra</b><small>Cowok · data dan Sheets Putra</small></span>›</button><button class="P" onclick="kpPick('P')">${AV.P}<span class="t"><b>Putri</b><small>Cewek · data dan Sheets Putri</small></span>›</button></div><p class="ft">Pilihan diingat di perangkat ini. Bisa diganti lewat tombol Ganti di dalam aplikasi.</p></div>`;document.body.appendChild(e);document.body.style.overflow="hidden"}
function pickShow(){}
const OK={};
window.kpPick=g=>{setSide(g);if(OK[g])return go("roles");go("gate")};
window.kpGate=()=>{const x=$("#pin");if(!x)return;if(x.value.trim()!==db.pins.peserta){$("#pe").textContent="PIN salah, coba lagi";return}OK[S.pg]=true;go("roles");if(db.url)fromSheet(render)};
function gateV(a){a.innerHTML=`<div class="card" style="max-width:360px;margin:30px auto;text-align:center"><div style="display:flex;justify-content:center">${avs(S.pg,84)}</div><h2>Masuk ${GL[S.pg]}</h2><p class="mut">Masukkan PIN ${GL[S.pg]}</p><input id="pin" type="password" inputmode="numeric" placeholder="PIN" style="text-align:center;font-size:22px;letter-spacing:6px"><p><button class="btn" onclick="kpGate()">Masuk</button> <button class="btn ghost" onclick="kpGanti()">Batal</button></p><p id="pe" class="bad"></p></div>`;const p=$("#pin");p.focus();p.onkeydown=e=>{if(e.key=="Enter")kpGate()}}
window.enter=r=>{if(r=="peserta")return go("peserta","pinjam");pinFor=r;go("pin")};
const R1=window.render;window.render=function(){if(!(S.pg&&OK[S.pg])&&["roles","peserta","admin","presensi","pin"].includes(view)){view=S.pg?"gate":"home"}R1();if(view=="gate"){const a=$("#app");if(a&&S.pg)gateV(a)}};
function homeX(){const a=$("#app");if(!a||view!="home"||$("#kch"))return;const h=a.querySelector(".hx");if(!h)return;
 const im=h.querySelector(".emb");if(im)im.outerHTML=`<span class="badge">Literasi ISWA 2027–2028</span><h1 style="margin-top:12px">Pinjam Buku<br><span>untuk Santri</span></h1>`;
 const b=[...h.querySelectorAll("button")].pop();if(b)b.outerHTML=`<div id="kch" style="display:flex;gap:12px;flex-wrap:wrap;margin-top:18px">${["L","P"].map(g=>`<button class="btn" style="display:flex;align-items:center;gap:10px;padding:8px 22px 8px 8px;background:#fff;color:#1b1546" onclick="kpPick('${g}')">${avs(g,40)}<span>${GL[g]}</span></button>`).join("")}</div>`;
 const t=a.querySelector(".tiles");if(t)t.innerHTML=`<button class="card tile" onclick="go('profil')"><span>👥</span><b>Profil</b>Pembuat &amp; tim</button><button class="card tile" onclick="go('unduh')"><span>⬇️</span><b>Cara pasang</b>Windows · Android · iPhone</button>`;
 const g=a.querySelector(".next .go");if(g)g.remove()}
new MutationObserver(homeX).observe($("#app"),{childList:true,subtree:true});
window.kpGanti=()=>{S.pg="";try{localStorage.removeItem("kpg")}catch(e){}go("home")};
function sideBar(){const a=$("#app");if(!a||!S.pg||$("#kside"))return;a.insertAdjacentHTML("afterbegin",`<div id="kside"><span class="sp ${S.pg}">${avs(S.pg,26)}${GL[S.pg]}</span><button class="btn ghost sm" onclick="kpGanti()">Ganti</button><button class="btn ghost sm" onclick="go('profil')">Profil pembuat</button></div>`)}
new MutationObserver(sideBar).observe($("#app"),{childList:true,subtree:true});

render();
})();
