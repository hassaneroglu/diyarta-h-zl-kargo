"use strict";
const API_BASE = "https://api.diyartaskargo.com.tr";
const $ = id => document.getElementById(id);
const fmt = new Intl.NumberFormat("tr-TR");
const money = new Intl.NumberFormat("tr-TR", { style:"currency", currency:"TRY", maximumFractionDigits:2 });
const compact = new Intl.NumberFormat("tr-TR", { notation:"compact", maximumFractionDigits:1 });
const moneyCompact = new Intl.NumberFormat("tr-TR", { style:"currency", currency:"TRY", notation:"compact", maximumFractionDigits:1 });
const dateFmt = new Intl.DateTimeFormat("tr-TR", { year:"numeric", month:"2-digit", day:"2-digit", timeZone:"UTC" });
const SVG_NS = "http://www.w3.org/2000/svg";
const SUMMARY_IDS = ["toplamTesellum","toplamTutar","irsaliyesizAdet","emanetAdet","teslimEdilenAdet","uaToplam","poToplam","digerOdemeToplam"];
const VIEWS = {
 overview:["OPERASYON MERKEZİ","Genel Bakış"],
 branches:["ŞUBELER","Şube Performansı"],
 shipments:["TESELLÜM KAYITLARI","Gönderiler"],
 reports:["FİNANS VE HACİM","Raporlar"],
};
const narrow = window.matchMedia("(max-width: 900px)");
let token="", page=1, total=0, generation=0, detailGeneration=0, limit=50;
let analytics=null, summaryData=null, lastListQuery=null, exportRun=0, view="overview";

/* ---------- küçük yardımcılar ---------- */
function number(v){const n=Number(v);return Number.isFinite(n)?n:0;}
function dateLabel(v){if(!v)return "—";const d=new Date(v);return Number.isFinite(d.valueOf())?dateFmt.format(d):"—";}
function showError(id,message){
 const el=$(id);el.textContent=message||"";el.hidden=!message;
 const box=el.closest(".banner");if(box)box.hidden=!message;
}
function clearTable(id){$(id).replaceChildren();}
function cell(tr,value,cls){const td=document.createElement("td");td.textContent=value??"—";if(cls)td.className=cls;tr.append(td);return td;}
/* Satırı ekler; telefon görünümündeki kart düzeni için her hücreye sütun başlığını yazar. */
function appendRow(id,tr){
 const heads=$(id).closest("table").querySelectorAll("thead th");
 Array.from(tr.children).forEach((td,i)=>{const label=heads[i]?.textContent.trim();if(label)td.dataset.label=label;});
 $(id).append(tr);
}
function tableMessage(id,cols,message){clearTable(id);const tr=document.createElement("tr"),td=cell(tr,message,"empty-cell");td.colSpan=cols;$(id).append(tr);}
function emptyState(el,message){const d=document.createElement("div");d.className="empty";d.textContent=message;el.replaceChildren(d);}
function fill(el,pct){el.style.width=Math.max(0,Math.min(100,number(pct)))+"%";}
function svg(tag,attrs){const e=document.createElementNS(SVG_NS,tag);for(const k in attrs)e.setAttribute(k,String(attrs[k]));return e;}
function ratio(part,whole){return number(whole)>0?number(part)/number(whole)*100:null;}
function percent(v){return v===null?"—":new Intl.NumberFormat("tr-TR",{maximumFractionDigits:1}).format(v)+"%";}
function hours(v){if(v===null || v===undefined || !Number.isFinite(Number(v)))return "—";const h=number(v);return h>=24?new Intl.NumberFormat("tr-TR",{maximumFractionDigits:1}).format(h/24)+" gün":new Intl.NumberFormat("tr-TR",{maximumFractionDigits:1}).format(h)+" saat";}
function tracking(r){return (r.takipSeri?r.takipSeri+"-":"")+String(r.takipNo??"");}
function paymentLabel(n){return Number(n)===1?"PO":Number(n)===2?"UA":Number(n)===5?"Diğer (5)":n==null?"—":"Tip "+n;}
function statusLabel(r){return r.teslimEdildi?"Teslim edildi":r.emanet?"Emanet":"Teslim edilmedi";}

/* ---------- görünüm ve menü ---------- */
function setView(name){
 if(!VIEWS[name])return;view=name;
 for(const key of Object.keys(VIEWS))$("view-"+key).hidden=key!==name;
 document.querySelectorAll(".nav-item[data-view]").forEach(b=>{if(b.dataset.view===name)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current");});
 $("view-eyebrow").textContent=VIEWS[name][0];$("view-title").textContent=VIEWS[name][1];
 closeDrawer();window.scrollTo(0,0);
 if(name==="overview")drawTrend();
}
function closeDrawer(){$("dashboard").classList.remove("nav-open");$("backdrop").hidden=true;}
function setCollapsed(on){
 $("dashboard").classList.toggle("nav-collapsed",on);$("nav-collapse").setAttribute("aria-pressed",String(on));
 try{localStorage.setItem("dk-admin-nav",on?"1":"0");}catch{}
 drawTrend();
}
function toggleNav(){
 if(narrow.matches){const open=!$("dashboard").classList.contains("nav-open");$("dashboard").classList.toggle("nav-open",open);$("backdrop").hidden=!open;}
 else setCollapsed(!$("dashboard").classList.contains("nav-collapsed"));
}
document.querySelectorAll(".nav-item[data-view],.go-view").forEach(b=>b.addEventListener("click",()=>setView(b.dataset.view)));
$("menu-toggle").addEventListener("click",toggleNav);
$("nav-collapse").addEventListener("click",toggleNav);
$("backdrop").addEventListener("click",closeDrawer);
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeDrawer();});
try{if(localStorage.getItem("dk-admin-nav")==="1"){$("dashboard").classList.add("nav-collapsed");$("nav-collapse").setAttribute("aria-pressed","true");}}catch{}
let resizeTimer=0;
window.addEventListener("resize",()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{if(!narrow.matches)closeDrawer();drawTrend();},150);});

/* ---------- oturum ---------- */
function logout(message=""){
 token="";generation++;detailGeneration++;exportRun++;lastListQuery=null;clearAnalytics();clearSummary();
 $("export-csv").disabled=true;$("export-status").textContent="";$("dashboard").hidden=true;$("dashboard").classList.remove("is-loading");$("login-screen").hidden=false;$("password").value="";
 $("branch").replaceChildren(new Option("Tüm şubeler",""));resetListFilters();clearTable("list-body");clearTable("detail-body");$("detail-meta").replaceChildren();
 $("list-count").textContent="—";$("page-info").textContent="—";$("updated").textContent="";showError("dashboard-error","");
 if($("detail-dialog").open)$("detail-dialog").close();setView("overview");
 showError("login-error",message);$("username").focus();
}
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
$("login-form").addEventListener("submit",async e=>{
 e.preventDefault();showError("login-error","");$("login-button").disabled=true;$("login-button").textContent="Giriş yapılıyor…";
 try{
  const result=await api("/api/staff/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({username:$("username").value,password:$("password").value})});
  if(!result.token||result.personel?.role!=="admin")throw new Error("Yönetici erişimi doğrulanamadı.");
  token=result.token;$("password").value="";$("login-screen").hidden=true;$("dashboard").hidden=false;setView("overview");resetDates();page=1;
  const data=await api("/api/staff/branches");for(const b of data.branches||[]){$("branch").add(new Option(String(b.branchName||b.branchCode),String(b.branchCode)));}
  await refresh(true);
 }catch(err){if(token)logout(err.message);else showError("login-error",err.message);}
 finally{$("login-button").disabled=false;$("login-button").textContent="Giriş yap";}
});
$("logout").addEventListener("click",()=>logout());
$("toggle-password").addEventListener("click",()=>{
 const show=$("password").type==="password";$("password").type=show?"text":"password";
 $("toggle-password").textContent=show?"Gizle":"Göster";$("toggle-password").setAttribute("aria-pressed",String(show));
});

/* ---------- tarih aralığı ---------- */
function isoDay(offset){return new Date(Date.now()+offset*86400000).toLocaleDateString("sv-SE",{timeZone:"Europe/Istanbul"});}
function presetRange(period){
 const today=isoDay(0);let from=today,to=today;
 if(period==="yesterday")from=to=isoDay(-1);
 if(period==="week")from=isoDay(-6);
 if(period==="last30")from=isoDay(-29);
 if(period==="month")from=today.slice(0,7)+"-01";
 if(period==="year")from=today.slice(0,4)+"-01-01";
 if(period==="lastMonth"){
  const first=new Date(today.slice(0,7)+"-01T00:00:00Z");const last=new Date(first.valueOf()-86400000);to=last.toISOString().slice(0,10);from=to.slice(0,7)+"-01";
 }
 if(period==="all")from=to="";
 return [from,to];
}
function markPreset(period){document.querySelectorAll("[data-period]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.period===period)));}
function syncPreset(){
 const from=$("from").value,to=$("to").value;
 const match=["today","yesterday","week","last30","month","lastMonth","year","all"].find(p=>{const r=presetRange(p);return r[0]===from&&r[1]===to;});
 markPreset(match||"custom");
}
function resetDates(){const r=presetRange("last30");$("from").value=r[0];$("to").value=r[1];markPreset("last30");}
function pickPeriod(period){
 if(period==="custom"){markPreset("custom");$("from").focus();try{$("from").showPicker();}catch{}return;}
 const r=presetRange(period);$("from").value=r[0];$("to").value=r[1];markPreset(period);page=1;refresh(true);
}
document.querySelectorAll("[data-period]").forEach(b=>b.addEventListener("click",()=>pickPeriod(b.dataset.period)));
$("from").addEventListener("change",syncPreset);$("to").addEventListener("change",syncPreset);

/* ---------- özet ---------- */
function resetListFilters(){$("search").value="";$("payment-type").value="";$("status-filter").value="";}
function commonFilters(){const p=new URLSearchParams();for(const [key,id] of [["from","from"],["to","to"],["branch","branch"]]){const v=$(id).value;if(v)p.set(key,v);}return p;}
function clearSummary(){
 summaryData=null;for(const id of SUMMARY_IDS)$(id).textContent="—";
 for(const id of ["uaShare","poShare","otherShare"])$(id).textContent="";
 $("payment-donut").replaceChildren();
}
function renderSummary(r){
 summaryData=r;
 for(const key of ["toplamTesellum","irsaliyesizAdet","emanetAdet","teslimEdilenAdet"])$(key).textContent=fmt.format(number(r[key]));
 for(const key of ["toplamTutar","uaToplam","poToplam","digerOdemeToplam"])$(key).textContent=money.format(number(r[key]));
 drawDonut();
}
function drawDonut(){
 const el=$("payment-donut"),r=summaryData;el.replaceChildren();if(!r)return;
 const parts=[["Ücret alıcı (UA)","uaToplam","uaShare","seg-ua"],["Peşin ödeme (PO)","poToplam","poShare","seg-po"],["Diğer (5)","digerOdemeToplam","otherShare","seg-other"]].map(p=>({label:p[0],value:Math.max(0,number(r[p[1]])),share:p[2],cls:p[3]}));
 const sum=parts.reduce((s,p)=>s+p.value,0);
 for(const p of parts)$(p.share).textContent=sum>0?percent(p.value/sum*100):"";
 if(sum<=0){emptyState(el,"Seçilen dönemde ödeme kaydı yok.");return;}
 const R=52,C=2*Math.PI*R,s=svg("svg",{viewBox:"0 0 140 140",role:"img","aria-label":"Ödeme dağılımı: "+parts.map(p=>p.label+" "+percent(p.value/sum*100)).join(", ")});
 s.append(svg("circle",{cx:70,cy:70,r:R,class:"donut-track"}));
 let offset=0;
 for(const p of parts){
  if(p.value<=0)continue;const len=p.value/sum*C;
  const c=svg("circle",{cx:70,cy:70,r:R,class:"donut-seg "+p.cls,"stroke-dasharray":len+" "+(C-len),"stroke-dashoffset":-offset,transform:"rotate(-90 70 70)"});
  const t=svg("title",{});t.textContent=p.label+": "+money.format(p.value);c.append(t);s.append(c);offset+=len;
 }
 const big=svg("text",{x:70,y:68,class:"donut-total","text-anchor":"middle"});big.textContent=moneyCompact.format(sum);
 const small=svg("text",{x:70,y:85,class:"donut-caption","text-anchor":"middle"});small.textContent="UA + PO + Diğer";
 s.append(big,small);el.append(s);
}

/* ---------- analiz ---------- */
function clearAnalytics(){
 analytics=null;
 for(const id of ["delivery-rate","delivery-time","avg-amount","kpi-pending","pending-count","pending24","pending48","pending72","weight","desi","volume-lines"])$(id).textContent="—";
 for(const id of ["compare-count","compare-amount","duration-note","compare-note","trend-readout"])$(id).textContent="";
 for(const id of ["pending24-share","pending48-share","pending72-share"])$(id).textContent="Kayıtları göster →";
 for(const id of ["delivery-rate-bar","pending24-bar","pending48-bar","pending72-bar"])fill($(id),0);
 for(const id of ["trend-chart","compare-chart","top-branches","branch-chart","duration-chart"])$(id).replaceChildren();
 for(const id of ["branch-body","sender-body","payment-body"])clearTable(id);
 showError("analytics-error","");
}
function comparison(id,current,previous,prior){
 const el=$(id);el.className="comparison";
 if(!prior){el.textContent="Karşılaştırma için tarih seçin.";return;}
 const base=number(previous),change=base!==0?(number(current)-base)/Math.abs(base)*100:null;
 el.textContent=(change===null?"Önceki: "+(id==="compare-amount"?money.format(base):fmt.format(base)):(change>=0?"+":"")+percent(change))+" · "+prior.from+" – "+prior.to;
 if(change!==null)el.classList.add(change>=0?"up":"down");
}
function periodLabel(v){
 const s=String(v??"");let m=/^(\d{4})-(\d{2})-(\d{2})/.exec(s);if(m)return m[3]+"."+m[2];
 m=/^(\d{4})-(\d{2})$/.exec(s);return m?m[2]+"."+m[1]:s;
}
function axisMax(v){
 if(v<=20)return Math.max(4,Math.ceil(v/4)*4);
 const pow=Math.pow(10,Math.floor(Math.log10(v))),f=v/pow;return (f<=1?1:f<=2?2:f<=4?4:f<=5?5:f<=8?8:10)*pow;
}
function drawTrend(){
 const rows=analytics?.trend||[],mode=$("trend-mode").value,el=$("trend-chart"),readout=$("trend-readout");
 if(!analytics){el.replaceChildren();readout.textContent="";return;}
 $("trend-note").textContent=analytics.granularity==="day"?"Günlük (yalnızca işlem olan günler)":"Aylık (yalnızca işlem olan aylar)";
 if(!rows.length){readout.textContent="";emptyState(el,"Seçilen dönemde kayıt yok.");return;}
 const show=v=>mode==="tutar"?money.format(v):fmt.format(v),tick=v=>mode==="tutar"?moneyCompact.format(v):compact.format(v);
 const W=Math.max(280,el.clientWidth||720),H=260,L=58,Rp=8,T=12,B=28,pw=W-L-Rp,ph=H-T-B;
 const max=axisMax(rows.reduce((m,r)=>Math.max(m,Math.abs(number(r[mode]))),0)||1);
 const s=svg("svg",{viewBox:"0 0 "+W+" "+H,width:W,height:H,role:"img","aria-label":$("trend-mode").selectedOptions[0].textContent+" trendi, "+rows.length+" dönem"});
 for(let i=0;i<=4;i++){
  const y=T+ph-ph*i/4;s.append(svg("line",{x1:L,x2:W-Rp,y1:y,y2:y,class:i?"grid-line":"axis-line"}));
  const t=svg("text",{x:L-8,y:y+4,class:"axis-text","text-anchor":"end"});t.textContent=tick(max*i/4);s.append(t);
 }
 const step=pw/rows.length,bw=Math.max(1,Math.min(34,step*.68)),every=Math.max(1,Math.ceil(rows.length/Math.max(2,Math.floor(pw/64))));
 let best=rows[0];
 const describe=r=>periodLabel(r.donem)+" · "+show(number(r[mode]));
 rows.forEach((r,i)=>{
  const v=number(r[mode]),h=Math.max(v===0?0:2,Math.abs(v)/max*ph),x=L+step*i+(step-bw)/2;
  if(Math.abs(v)>Math.abs(number(best[mode])))best=r;
  const bar=svg("rect",{x,y:T+ph-h,width:bw,height:h,rx:Math.min(4,bw/2),class:"bar"+(v<0?" bar-neg":"")});
  const hit=svg("rect",{x:L+step*i,y:T,width:step,height:ph,class:"bar-hit"});
  const title=svg("title",{});title.textContent=describe(r);hit.append(title);
  const on=()=>{readout.textContent=describe(r);s.querySelectorAll(".bar.is-on").forEach(b=>b.classList.remove("is-on"));bar.classList.add("is-on");};
  hit.addEventListener("pointerenter",on);hit.addEventListener("click",on);
  s.append(bar,hit);
  if(i%every===0){const t=svg("text",{x:L+step*i+step/2,y:H-8,class:"axis-text","text-anchor":"middle"});t.textContent=periodLabel(r.donem);s.append(t);}
 });
 readout.textContent="En yüksek: "+describe(best)+" · sütunlara dokunarak değerleri görebilirsiniz";
 el.replaceChildren(s);
}
/* Yatay çubuk satırı: ad + bir veya iki çubuk (değer metniyle). */
function hbarRow(name,bars){
 const row=document.createElement("div");row.className="hbar-row";
 const label=document.createElement("span");label.className="hbar-name";label.textContent=name;label.title=name;
 const group=document.createElement("div");group.className="hbar-group";
 for(const b of bars){
  const line=document.createElement("div");line.className="hbar-line";
  if(b.caption){const c=document.createElement("small");c.textContent=b.caption;line.append(c);line.classList.add("has-caption");}
  const track=document.createElement("div");track.className="hbar";const f=document.createElement("i");f.className=b.cls;fill(f,b.max>0?Math.abs(b.value)/b.max*100:0);track.append(f);
  const val=document.createElement("strong");val.textContent=b.text;if(b.value<0)val.className="negative";
  line.append(track,val);group.append(line);
 }
 row.append(label,group);return row;
}
function drawBranchCharts(){
 const all=analytics?.branches||[],byOut=[...all].sort((a,b)=>number(b.giden)-number(a.giden));
 const max=all.reduce((m,r)=>Math.max(m,number(r.giden),number(r.gelen)),0);
 const pair=r=>hbarRow(r.ad||String(r.kod),[{cls:"fill-navy",value:number(r.giden),max,text:fmt.format(number(r.giden))},{cls:"fill-red",value:number(r.gelen),max,text:fmt.format(number(r.gelen))}]);
 for(const [id,rows] of [["top-branches",byOut.slice(0,6)],["branch-chart",byOut]]){
  if(!rows.length||max<=0)emptyState($(id),"Seçilen dönemde şube hareketi yok.");else $(id).replaceChildren(...rows.map(pair));
 }
 const timed=all.filter(r=>r.ortalamaSaat!==null&&r.ortalamaSaat!==undefined&&Number.isFinite(Number(r.ortalamaSaat))).sort((a,b)=>number(b.ortalamaSaat)-number(a.ortalamaSaat));
 const tmax=timed.reduce((m,r)=>Math.max(m,number(r.ortalamaSaat)),0);
 if(!timed.length)emptyState($("duration-chart"),"Teslim süresi hesaplanabilen şube yok.");
 else $("duration-chart").replaceChildren(...timed.map(r=>hbarRow(r.ad||String(r.kod),[{cls:"fill-amber",value:number(r.ortalamaSaat),max:tmax,text:hours(r.ortalamaSaat)}])));
}
function drawCompare(){
 const el=$("compare-chart"),m=analytics?.metrics||{},prev=analytics?.previous;
 if(!analytics){el.replaceChildren();return;}
 if(!prev){$("compare-note").textContent="";emptyState(el,"Karşılaştırma için bir tarih aralığı seçin.");return;}
 $("compare-note").textContent="Önceki dönem: "+prev.from+" – "+prev.to;
 const rows=[["Gönderi adedi","adet",fmt],["İşlem tutarı","tutar",money]].map(([name,key,f])=>{
  const cur=number(m[key]),old=number(prev[key]),max=Math.max(Math.abs(cur),Math.abs(old));
  return hbarRow(name,[{cls:"fill-navy",caption:"Bu dönem",value:cur,max,text:f.format(cur)},{cls:"fill-slate",caption:"Önceki",value:old,max,text:f.format(old)}]);
 });
 el.replaceChildren(...rows);
}
function drawBranches(){
 const key=$("branch-sort").value;const value=r=>key==="oran"?(ratio(r.gelenTeslim,r.gelen)??-1):number(r[key]);
 const rows=[...(analytics?.branches||[])].sort((a,b)=>value(b)-value(a));
 clearTable("branch-body");if(!rows.length)tableMessage("branch-body",7,"Şube kaydı bulunamadı.");
 for(const r of rows){const tr=document.createElement("tr");cell(tr,r.ad||String(r.kod),"strong");cell(tr,fmt.format(number(r.giden)));cell(tr,fmt.format(number(r.gelen)));
 cell(tr,fmt.format(number(r.gelenTeslim))+" · "+percent(ratio(r.gelenTeslim,r.gelen)));cell(tr,money.format(number(r.gidenTutar)),"money");cell(tr,hours(r.ortalamaSaat));
 const td=cell(tr,"","actions"),b=document.createElement("button");b.className="secondary detail-btn";b.type="button";b.textContent="Şubeyi aç";b.addEventListener("click",()=>{
 const code=String(r.kod);if(!Array.from($("branch").options).some(o=>o.value===code))$("branch").add(new Option(r.ad||code,code));
 $("branch").value=code;resetListFilters();page=1;refresh(true);setView("shipments");});td.append(b);appendRow("branch-body",tr);}
}
function barCell(tr,value,max){const td=cell(tr,"","bar-col"),track=document.createElement("div"),f=document.createElement("i");track.className="hbar";f.className="fill-navy";fill(f,max>0?Math.abs(value)/max*100:0);track.append(f);td.append(track);}
function drawFinance(){
 clearTable("sender-body");clearTable("payment-body");
 const senders=analytics?.senders||[],payments=analytics?.payments||[];
 const smax=senders.reduce((m,r)=>Math.max(m,Math.abs(number(r.tutar))),0),pmax=payments.reduce((m,r)=>Math.max(m,Math.abs(number(r.tutar))),0);
 for(const r of senders){const tr=document.createElement("tr");cell(tr,r.ad);cell(tr,fmt.format(number(r.adet)));cell(tr,money.format(number(r.tutar)),"money");barCell(tr,number(r.tutar),smax);$("sender-body").append(tr);}
 if(!$("sender-body").children.length)tableMessage("sender-body",4,"Kayıt bulunamadı.");
 for(const r of payments){const tr=document.createElement("tr");cell(tr,r.tip==null?"Belirsiz":paymentLabel(r.tip));cell(tr,fmt.format(number(r.adet)));cell(tr,money.format(number(r.tutar)),"money");barCell(tr,number(r.tutar),pmax);$("payment-body").append(tr);}
 if(!$("payment-body").children.length)tableMessage("payment-body",4,"Kayıt bulunamadı.");
}
function renderAnalytics(a){
 analytics=a;const m=a.metrics||{};
 const rate=ratio(m.teslim,m.adet);$("delivery-rate").textContent=percent(rate);fill($("delivery-rate-bar"),rate??0);
 $("delivery-time").textContent=hours(m.ortalamaSaat);
 $("duration-note").textContent=fmt.format(number(m.sureOrnek))+" geçerli teslim tarihi";
 $("avg-amount").textContent=number(m.adet)>0?money.format(number(m.tutar)/number(m.adet)):"—";
 const v=a.volume;for(const [id,k] of [["weight","agirlik"],["desi","desiKg"],["volume-lines","satirAdet"]])$(id).textContent=v?.[k]==null?"—":fmt.format(number(v[k]));
 $("volume-note").textContent=v?"Tekil tesellüm eşleşmelerinin satır alanları.":"Hacim için en fazla 366 günlük dönem seçin.";
 for(const [id,key] of [["kpi-pending","bekleyen"],["pending-count","bekleyen"],["pending24","bekleyen24"],["pending48","bekleyen48"],["pending72","bekleyen72"]])$(id).textContent=fmt.format(number(m[key]));
 for(const [id,key] of [["pending24","bekleyen24"],["pending48","bekleyen48"],["pending72","bekleyen72"]]){
  const share=ratio(m[key],m.bekleyen);fill($(id+"-bar"),share??0);
  $(id+"-share").textContent=(share===null?"":"Bekleyenlerin "+percent(share)+" · ")+"Kayıtları göster →";
 }
 comparison("compare-count",m.adet,a.previous?.adet,a.previous);
 comparison("compare-amount",m.tutar,a.previous?.tutar,a.previous);
 drawTrend();drawCompare();drawBranchCharts();drawBranches();drawFinance();
}
$("trend-mode").addEventListener("change",drawTrend);$("branch-sort").addEventListener("change",drawBranches);

/* ---------- gönderi listesi ---------- */
function renderList(result){const records=Array.isArray(result.kayitlar)?result.kayitlar:[];total=number(result.total);page=number(result.page)||1;
 clearTable("list-body");if(!records.length)tableMessage("list-body",9,"Bu filtrelere uygun kayıt bulunamadı.");
 for(const r of records){const tr=document.createElement("tr");
  cell(tr,tracking(r),"strong");cell(tr,dateLabel(r.tarih));cell(tr,r.gonderenAdi||"—");
  const recipient=cell(tr,r.aliciAdi||"—");const city=document.createElement("span");city.className="sub";city.textContent=[r.aliciIl,r.aliciIlce].filter(Boolean).join(" / ");recipient.append(city);
  cell(tr,(r.gonderenSube||"—")+" → "+(r.aliciSube||"—"));cell(tr,paymentLabel(r.odemeTipi));cell(tr,money.format(number(r.toplamTutar)),"money");
  const status=cell(tr,"");const badge=document.createElement("span");badge.className="badge "+(r.teslimEdildi?"done":r.emanet?"hold":"wait");badge.textContent=statusLabel(r);status.append(badge);
  const details=cell(tr,"","actions");const button=document.createElement("button");button.className="secondary detail-btn";button.type="button";button.textContent="Detay";button.addEventListener("click",()=>openDetail(r));details.append(button);appendRow("list-body",tr);
 }
 $("list-count").textContent=fmt.format(total)+" kayıt";$("page-info").textContent="Sayfa "+page+" / "+Math.max(1,Math.ceil(total/limit));$("prev").disabled=page<=1;$("next").disabled=page*limit>=total;
}
function setLoading(on,summary){
 $("loading").hidden=!on;$("updated").hidden=on;$("refresh").disabled=on;
 $("dashboard").classList.toggle("is-loading",on&&summary);$("list-wrap").setAttribute("aria-busy",String(on));
}
async function refresh(summary){
 if(!token)return;const run=++generation;exportRun++;lastListQuery=null;$("export-csv").disabled=true;$("export-status").textContent="";showError("dashboard-error","");setLoading(true,summary);$("prev").disabled=true;$("next").disabled=true;
 if(!$("list-body").children.length)tableMessage("list-body",9,"Kayıtlar yükleniyor…");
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
 finally{if(run===generation)setLoading(false,summary);}
}
$("filters").addEventListener("submit",e=>{e.preventDefault();syncPreset();page=1;refresh(true);});
$("refresh").addEventListener("click",()=>refresh(true));
document.querySelectorAll(".retry").forEach(b=>b.addEventListener("click",()=>refresh(true)));
$("search-form").addEventListener("submit",e=>{e.preventDefault();page=1;refresh(true);});
$("clear-filters").addEventListener("click",()=>{resetListFilters();page=1;refresh(true);});
$("prev").addEventListener("click",()=>{if(page>1){page--;refresh(false);}});
$("next").addEventListener("click",()=>{if(page*limit<total){page++;refresh(false);}});
document.querySelectorAll(".drill").forEach(b=>b.addEventListener("click",()=>{resetListFilters();$("status-filter").value=b.dataset.status;page=1;refresh(true);setView("shipments");}));
document.querySelectorAll(".print-btn").forEach(b=>b.addEventListener("click",()=>window.print()));

/* ---------- CSV ---------- */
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

/* ---------- detay ---------- */
$("close-detail").addEventListener("click",()=>{$("detail-dialog").close();detailGeneration++;});
function detailMeta(r){
 const items=[["Tarih",dateLabel(r.tarih)],["Durum",statusLabel(r)],["Gönderen",r.gonderenAdi||"—"],["Alıcı",r.aliciAdi||"—"],["Alıcı il / ilçe",[r.aliciIl,r.aliciIlce].filter(Boolean).join(" / ")||"—"],["Şubeler",(r.gonderenSube||"—")+" → "+(r.aliciSube||"—")],["Ödeme",paymentLabel(r.odemeTipi)],["Tutar",money.format(number(r.toplamTutar))],["İrsaliye",r.irsaliyeNo||"—"],["Teslim tarihi",dateLabel(r.teslimTarihi)]];
 $("detail-meta").replaceChildren(...items.map(([k,v])=>{const d=document.createElement("div"),dt=document.createElement("dt"),dd=document.createElement("dd");dt.textContent=k;dd.textContent=String(v);d.append(dt,dd);return d;}));
}
async function openDetail(r){
 const run=++detailGeneration;$("detail-title").textContent=tracking(r);detailMeta(r);$("detail-status").textContent="Satırlar yükleniyor…";clearTable("detail-body");if(!$("detail-dialog").open)$("detail-dialog").showModal();
 const path="/api/dashboard/tesellum/"+(r.takipSeri?encodeURIComponent(r.takipSeri)+"/":"")+encodeURIComponent(r.takipNo)+"/detay";
 try{
  const data=await api(path);if(run!==detailGeneration||!token)return;const rows=data.satirlar||[];$("detail-status").textContent=rows.length+" satır";if(!rows.length)tableMessage("detail-body",7,"Satır bulunamadı.");
  for(const x of rows){const tr=document.createElement("tr");cell(tr,x.cinsi);cell(tr,fmt.format(number(x.miktar)));cell(tr,x.birimi);cell(tr,fmt.format(number(x.agirlik)));cell(tr,fmt.format(number(x.desi_kg)));cell(tr,money.format(number(x.fiyati)));cell(tr,money.format(number(x.tutari)));$("detail-body").append(tr);}
 }catch(err){if(run===detailGeneration)$("detail-status").textContent=err.message;}
}
$("detail-dialog").addEventListener("close",()=>{detailGeneration++;clearTable("detail-body");});
