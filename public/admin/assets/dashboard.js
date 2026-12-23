"use strict";
const API_BASE = "https://api.diyartaskargo.com.tr";
const $ = id => document.getElementById(id);
const fmt = new Intl.NumberFormat("tr-TR");
const money = new Intl.NumberFormat("tr-TR", { style:"currency", currency:"TRY", maximumFractionDigits:2 });
const dateFmt = new Intl.DateTimeFormat("tr-TR", { year:"numeric", month:"2-digit", day:"2-digit", timeZone:"UTC" });
let token="", page=1, total=0, generation=0, detailGeneration=0, limit=50;
let analytics=null, lastListQuery=null, exportRun=0;
function number(v){const n=Number(v);return Number.isFinite(n)?n:0;}
function dateLabel(v){if(!v)return "—";const d=new Date(v);return Number.isFinite(d.valueOf())?dateFmt.format(d):"—";}
function showError(id,message){const el=$(id);el.textContent=message||"";el.hidden=!message;}
function clearTable(id){$(id).replaceChildren();}
function cell(tr,value,cls){const td=document.createElement("td");td.textContent=value??"—";if(cls)td.className=cls;tr.append(td);return td;}
function tableMessage(id,cols,message){clearTable(id);const tr=document.createElement("tr"),td=cell(tr,message);td.colSpan=cols;$(id).append(tr);}
function logout(message=""){token="";generation++;detailGeneration++;exportRun++;lastListQuery=null;analytics=null;clearAnalytics();$("export-csv").disabled=true;$("export-status").textContent="";$("dashboard").hidden=true;$("login-screen").hidden=false;$("password").value="";$("branch").replaceChildren(new Option("Tüm şubeler",""));$("search").value="";$("payment-type").value="";$("status-filter").value="";clearTable("list-body");clearTable("detail-body");if($("detail-dialog").open)$("detail-dialog").close();for(const id of ["toplamTesellum","toplamTutar","irsaliyesizAdet","emanetAdet","teslimEdilenAdet","uaToplam","poToplam","digerOdemeToplam"])$(id).textContent="—";for(const id of ["uaBar","poBar","otherBar"])$(id).value=0;showError("login-error",message);$("username").focus();}
async function api(path, opts={}){
 const headers={Accept:"application/json",...(opts.headers||{})};if(token)headers.Authorization="Bearer "+token;
 const response=await fetch(API_BASE + path,{...opts,headers,cache:"no-store",credentials:"omit"});
 const body=await response.json().catch(()=>({error:"Sunucudan beklenmeyen yanıt alındı."}));
 if(!response.ok){
  if(response.status===401&&token){logout("Oturum kapandı. Lütfen tekrar giriş yap.");throw new Error("Oturum kapandı.");}
  throw new Error(typeof body.error==="string"?body.error:"İstek tamamlanamadı.");
 }
 return body;
}
function isoDay(offset){return new Date(Date.now()+offset*86400000).toLocaleDateString("sv-SE",{timeZone:"Europe/Istanbul"});}
function resetDates(){$("from").value=isoDay(-29);$("to").value=isoDay(0);}
$("login-form").addEventListener("submit",async e=>{
 e.preventDefault();showError("login-error","");$("login-button").disabled=true;$("login-button").textContent="Giriş yapılıyor…";
 try{
  const result=await api("/api/staff/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({username:$("username").value,password:$("password").value})});
  if(!result.token||result.personel?.role!=="admin")throw new Error("Yönetici erişimi doğrulanamadı.");
  token=result.token;$("password").value="";$("login-screen").hidden=true;$("dashboard").hidden=false;resetDates();page=1;
  const data=await api("/api/staff/branches");for(const b of data.branches||[]){$("branch").add(new Option(String(b.branchName||b.branchCode),String(b.branchCode)));}
  await refresh(true);
 }catch(err){if(token)logout(err.message);else showError("login-error",err.message);}
 finally{$("login-button").disabled=false;$("login-button").textContent="Giriş yap";}
});
$("logout").addEventListener("click",()=>logout());
function resetListFilters(){$("search").value="";$("payment-type").value="";$("status-filter").value="";}
function commonFilters(){const p=new URLSearchParams();for(const [key,id] of [["from","from"],["to","to"],["branch","branch"]]){const v=$(id).value;if(v)p.set(key,v);}return p;}
function clearSummary(){for(const id of ["toplamTesellum","toplamTutar","irsaliyesizAdet","emanetAdet","teslimEdilenAdet","uaToplam","poToplam","digerOdemeToplam"])$(id).textContent="—";for(const id of ["uaBar","poBar","otherBar"])$(id).value=0;}
function renderSummary(r){
 for(const key of ["toplamTesellum","irsaliyesizAdet","emanetAdet","teslimEdilenAdet"])$(key).textContent=fmt.format(number(r[key]));
 for(const key of ["toplamTutar","uaToplam","poToplam","digerOdemeToplam"])$(key).textContent=money.format(number(r[key]));
 const amounts=[number(r.uaToplam),number(r.poToplam),number(r.digerOdemeToplam)];const max=Math.max(1,...amounts.map(Math.abs));
 ["uaBar","poBar","otherBar"].forEach((id,i)=>{$(id).max=max;$(id).value=Math.max(0,amounts[i]);});
}
function clearAnalytics(){
 analytics=null;
 for(const id of ["delivery-rate","delivery-time","avg-amount","pending-count","pending24","pending48","pending72","weight","desi","volume-lines"])$(id).textContent="—";
 for(const id of ["compare-count","compare-amount","duration-note"])$(id).textContent="";
 $("trend-chart").replaceChildren();for(const id of ["branch-body","sender-body","payment-body"])clearTable(id);
 showError("analytics-error","");
}
function ratio(part,whole){return number(whole)>0?number(part)/number(whole)*100:null;}
function percent(v){return v===null?"—":new Intl.NumberFormat("tr-TR",{maximumFractionDigits:1}).format(v)+"%";}
function hours(v){if(v===null || v===undefined || !Number.isFinite(Number(v)))return "—";const h=number(v);return h>=24?new Intl.NumberFormat("tr-TR",{maximumFractionDigits:1}).format(h/24)+" gün":new Intl.NumberFormat("tr-TR",{maximumFractionDigits:1}).format(h)+" saat";}
function comparison(id,current,previous,prior){
 const el=$(id);el.className="comparison";
 if(!prior){el.textContent="Karşılaştırma için tarih seçin.";return;}
 const base=number(previous),change=base!==0?(number(current)-base)/Math.abs(base)*100:null;
 el.textContent=(change===null?"Önceki: "+(id==="compare-amount"?money.format(base):fmt.format(base)):(change>=0?"+":"")+percent(change))+" · "+prior.from+" – "+prior.to;
 if(change!==null)el.classList.add(change>=0?"up":"down");
}
function drawTrend(){
 const rows=analytics?.trend||[],mode=$("trend-mode").value,el=$("trend-chart");el.replaceChildren();
 $("trend-note").textContent=analytics?.granularity==="day"?"Günlük (yalnızca işlem olan günler)":"Aylık (yalnızca işlem olan aylar)";
 if(!rows.length){el.textContent="Seçilen dönemde kayıt yok.";return;}
 const max=rows.reduce((m,r)=>Math.max(m,Math.abs(number(r[mode]))),1);
 for(const r of rows){const row=document.createElement("div");row.className="trend-row";
 const label=document.createElement("span");label.textContent=r.donem;
 const progress=document.createElement("progress");progress.max=max;progress.value=Math.abs(number(r[mode]));progress.setAttribute("aria-label",String(r.donem));
 const val=document.createElement("strong");val.textContent=mode==="tutar"?money.format(number(r[mode])):fmt.format(number(r[mode]));if(number(r[mode])<0)val.className="negative";
 row.append(label,progress,val);el.append(row);}
}
function drawBranches(){
 const key=$("branch-sort").value;const value=r=>key==="oran"?(ratio(r.gelenTeslim,r.gelen)??-1):number(r[key]);
 const rows=[...(analytics?.branches||[])].sort((a,b)=>value(b)-value(a));
 clearTable("branch-body");if(!rows.length)tableMessage("branch-body",7,"Şube kaydı bulunamadı.");
 for(const r of rows){const tr=document.createElement("tr");cell(tr,r.ad||String(r.kod));cell(tr,fmt.format(number(r.giden)));cell(tr,fmt.format(number(r.gelen)));
 cell(tr,fmt.format(number(r.gelenTeslim))+" · "+percent(ratio(r.gelenTeslim,r.gelen)));cell(tr,money.format(number(r.gidenTutar)),"money");cell(tr,hours(r.ortalamaSaat));
 const td=cell(tr,""),b=document.createElement("button");b.className="secondary detail-btn";b.type="button";b.textContent="Şubeyi aç";b.addEventListener("click",()=>{
 const code=String(r.kod);if(!Array.from($("branch").options).some(o=>o.value===code))$("branch").add(new Option(r.ad||code,code));
 $("branch").value=code;resetListFilters();page=1;refresh(true);$("shipments").scrollIntoView({block:"start"});});td.append(b);$("branch-body").append(tr);}
}
function drawFinance(){
 clearTable("sender-body");clearTable("payment-body");
 for(const r of analytics?.senders||[]){const tr=document.createElement("tr");cell(tr,r.ad);cell(tr,fmt.format(number(r.adet)));cell(tr,money.format(number(r.tutar)),"money");$("sender-body").append(tr);}
 if(!$("sender-body").children.length)tableMessage("sender-body",3,"Kayıt bulunamadı.");
 for(const r of analytics?.payments||[]){const tr=document.createElement("tr");cell(tr,r.tip==null?"Belirsiz":paymentLabel(r.tip));cell(tr,fmt.format(number(r.adet)));cell(tr,money.format(number(r.tutar)),"money");$("payment-body").append(tr);}
 if(!$("payment-body").children.length)tableMessage("payment-body",3,"Kayıt bulunamadı.");
}
function renderAnalytics(a){
 analytics=a;const m=a.metrics||{};
 $("delivery-rate").textContent=percent(ratio(m.teslim,m.adet));$("delivery-time").textContent=hours(m.ortalamaSaat);
 $("duration-note").textContent=fmt.format(number(m.sureOrnek))+" geçerli teslim tarihi";
 $("avg-amount").textContent=number(m.adet)>0?money.format(number(m.tutar)/number(m.adet)):"—";
 const v=a.volume;for(const [id,k] of [["weight","agirlik"],["desi","desiKg"],["volume-lines","satirAdet"]])$(id).textContent=v?.[k]==null?"—":fmt.format(number(v[k]));
 $("volume-note").textContent=v?"Tekil tesellüm eşleşmelerinin satır alanları.":"Hacim için en fazla 366 günlük dönem seçin.";
 for(const [id,key] of [["pending-count","bekleyen"],["pending24","bekleyen24"],["pending48","bekleyen48"],["pending72","bekleyen72"]])$(id).textContent=fmt.format(number(m[key]));
 comparison("compare-count",m.adet,a.previous?.adet,a.previous);
 comparison("compare-amount",m.tutar,a.previous?.tutar,a.previous);
 drawTrend();drawBranches();drawFinance();
}
$("trend-mode").addEventListener("change",drawTrend);$("branch-sort").addEventListener("change",drawBranches);
function tracking(r){return (r.takipSeri?r.takipSeri+"-":"")+String(r.takipNo??"");}
function paymentLabel(n){return Number(n)===1?"PO":Number(n)===2?"UA":Number(n)===5?"Diğer (5)":n==null?"—":"Tip "+n;}
function renderList(result){const records=Array.isArray(result.kayitlar)?result.kayitlar:[];total=number(result.total);page=number(result.page)||1;
 clearTable("list-body");if(!records.length)tableMessage("list-body",9,"Bu filtrelere uygun kayıt bulunamadı.");
 for(const r of records){const tr=document.createElement("tr");
  cell(tr,tracking(r));cell(tr,dateLabel(r.tarih));cell(tr,r.gonderenAdi||"—");
  const recipient=cell(tr,r.aliciAdi||"—");const city=document.createElement("span");city.className="sub";city.textContent=[r.aliciIl,r.aliciIlce].filter(Boolean).join(" / ");recipient.append(city);
  cell(tr,(r.gonderenSube||"—")+" → "+(r.aliciSube||"—"));cell(tr,paymentLabel(r.odemeTipi));cell(tr,money.format(number(r.toplamTutar)),"money");
  const status=cell(tr,"");const badge=document.createElement("span");badge.className="badge "+(r.teslimEdildi?"done":"wait");badge.textContent=r.teslimEdildi?"Teslim edildi":r.emanet?"Emanet":"Teslim edilmedi";status.append(badge);
  const details=cell(tr,"");const button=document.createElement("button");button.className="secondary detail-btn";button.type="button";button.textContent="Detay";button.addEventListener("click",()=>openDetail(r));details.append(button);$("list-body").append(tr);
 }
 $("list-count").textContent=fmt.format(total)+" kayıt";$("page-info").textContent="Sayfa "+page+" / "+Math.max(1,Math.ceil(total/limit));$("prev").disabled=page<=1;$("next").disabled=page*limit>=total;
}
async function refresh(summary){
 if(!token)return;const run=++generation;exportRun++;lastListQuery=null;$("export-csv").disabled=true;$("export-status").textContent="";showError("dashboard-error","");$("loading").hidden=false;$("loading").textContent="Veriler yükleniyor…";$("prev").disabled=true;$("next").disabled=true;
 const p=commonFilters(),q=new URLSearchParams(p);q.set("page",String(page));q.set("limit",String(limit));if($("search").value.trim())q.set("search",$("search").value.trim());if($("payment-type").value)q.set("paymentType",$("payment-type").value);if($("status-filter").value)q.set("status",$("status-filter").value);
 try{
  const tasks=[api("/api/dashboard/tesellum?"+q)];
  if(summary){clearAnalytics();clearSummary();tasks.push(api("/api/dashboard/summary?"+p), api("/api/dashboard/analytics?"+p));}
  const results=await Promise.allSettled(tasks);if(run!==generation||!token)return;
  if(results[0].status==="fulfilled"){renderList(results[0].value);lastListQuery=new URLSearchParams(q);$("export-csv").disabled=false;}else{showError("dashboard-error",results[0].reason.message);tableMessage("list-body",9,"Veriler alınamadı.");}
  if(summary){
   if(results[1].status==="fulfilled")renderSummary(results[1].value);else showError("dashboard-error",results[1].reason.message);
   if(results[2].status==="fulfilled")renderAnalytics(results[2].value);else showError("analytics-error","Analiz verileri alınamadı: "+results[2].reason.message);
  }
  $("updated").textContent="Son güncelleme: "+new Date().toLocaleTimeString("tr-TR",{hour:"2-digit",minute:"2-digit",timeZone:"Europe/Istanbul"});
 }catch(err){if(run===generation&&token){showError("dashboard-error",err.message);tableMessage("list-body",9,"Veriler alınamadı.");}}
 finally{if(run===generation)$("loading").hidden=true;}
}
$("filters").addEventListener("submit",e=>{e.preventDefault();page=1;refresh(true);});
$("all-dates").addEventListener("click",()=>{$("from").value="";$("to").value="";page=1;refresh(true);});
$("search-form").addEventListener("submit",e=>{e.preventDefault();page=1;refresh(true);});
$("prev").addEventListener("click",()=>{if(page>1){page--;refresh(false);}});
$("next").addEventListener("click",()=>{if(page*limit<total){page++;refresh(false);}});
function pickPeriod(period){
 const today=isoDay(0);let from=today,to=today;
 if(period==="yesterday")from=to=isoDay(-1);
 if(period==="week")from=isoDay(-6);
 if(period==="month")from=today.slice(0,7)+"-01";
 if(period==="year")from=today.slice(0,4)+"-01-01";
 if(period==="lastMonth"){
  const first=new Date(today.slice(0,7)+"-01T00:00:00Z");const last=new Date(first.valueOf()-86400000);to=last.toISOString().slice(0,10);from=to.slice(0,7)+"-01";
 }
 $("from").value=from;$("to").value=to;page=1;refresh(true);
}
document.querySelectorAll("[data-period]").forEach(b=>b.addEventListener("click",()=>pickPeriod(b.dataset.period)));
document.querySelectorAll(".drill").forEach(b=>b.addEventListener("click",()=>{resetListFilters();$("status-filter").value=b.dataset.status;page=1;refresh(true);$("shipments").scrollIntoView({block:"start"});}));
$("print").addEventListener("click",()=>window.print());
function csvCell(v){
 let s=String(v??"");
 // Prevent formulas when a customer-supplied name/reference is opened in a spreadsheet.
 if(/^[\s]*[=+@-]/.test(s)||/^[\t\r\n]/.test(s))s="'"+s;
 return '"'+s.replaceAll('"','""')+'"';
}
$("export-csv").addEventListener("click",async()=>{
 if(!lastListQuery||!token)return;
 const run=++exportRun,session=token,q=new URLSearchParams(lastListQuery),expected=total;const max=5000;
 $("export-csv").disabled=true;$("export-status").textContent="Rapor hazırlanıyor…";
 try{
  if(expected>max)throw new Error("En fazla 5.000 kayıt indirilebilir. Tarih veya şube filtresini daraltın.");
  const columns=["Takip no","Tarih","Gönderen","Alıcı","Gönderen şube","Varış şube","İl","İlçe","Ödeme türü","Tutar (TRY)","İrsaliye","Durum","Teslim tarihi"];
  const lines=[columns.map(csvCell).join(";")];q.set("limit","500");
  for(let n=1;n<=Math.max(1,Math.ceil(expected/500));n++){
   q.set("page",String(n));const data=await api("/api/dashboard/tesellum?"+q);
   if(run!==exportRun||token!==session)return;
   if(number(data.total)!==expected)throw new Error("Kayıt sayısı değişti. Listeyi yenileyip tekrar deneyin.");
   for(const r of data.kayitlar||[]){lines.push([tracking(r),dateLabel(r.tarih),r.gonderenAdi,r.aliciAdi,r.gonderenSube,r.aliciSube,r.aliciIl,r.aliciIlce,paymentLabel(r.odemeTipi),number(r.toplamTutar).toFixed(2).replace(".",","),r.irsaliyeNo,r.teslimEdildi?"Teslim edildi":r.emanet?"Emanet":"Bekleyen",dateLabel(r.teslimTarihi)].map((v,i)=>i===9?'"'+v+'"':csvCell(v)).join(";"));}
  }
  if(lines.length-1!==expected)throw new Error("Rapor eksik kaldı. Yeniden deneyin.");
  const url=URL.createObjectURL(new Blob(["\uFEFF"+lines.join("\r\n")],{type:"text/csv;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="diyartas-tesellum-"+isoDay(0)+".csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);$("export-status").textContent=fmt.format(expected)+" kayıt indirildi.";
 }catch(e){if(run===exportRun&&token===session)$("export-status").textContent=e.message;}
 finally{if(run===exportRun&&token===session)$("export-csv").disabled=false;}
});
$("close-detail").addEventListener("click",()=>{$("detail-dialog").close();detailGeneration++;});
async function openDetail(r){
 const run=++detailGeneration;$("detail-title").textContent=tracking(r);$("detail-status").textContent="Satırlar yükleniyor…";clearTable("detail-body");if(!$("detail-dialog").open)$("detail-dialog").showModal();
 const path="/api/dashboard/tesellum/"+(r.takipSeri?encodeURIComponent(r.takipSeri)+"/":"")+encodeURIComponent(r.takipNo)+"/detay";
 try{
  const data=await api(path);if(run!==detailGeneration||!token)return;const rows=data.satirlar||[];$("detail-status").textContent=rows.length+" satır";if(!rows.length)tableMessage("detail-body",7,"Satır bulunamadı.");
  for(const x of rows){const tr=document.createElement("tr");cell(tr,x.cinsi);cell(tr,fmt.format(number(x.miktar)));cell(tr,x.birimi);cell(tr,fmt.format(number(x.agirlik)));cell(tr,fmt.format(number(x.desi_kg)));cell(tr,money.format(number(x.fiyati)));cell(tr,money.format(number(x.tutari)));$("detail-body").append(tr);}
 }catch(err){if(run===detailGeneration)$("detail-status").textContent=err.message;}
}
$("detail-dialog").addEventListener("close",()=>{detailGeneration++;clearTable("detail-body");});
