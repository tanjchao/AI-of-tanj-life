"use strict";
const categories = {
  archive:["人生數位化","#356b82"],game:["原創教育遊戲","#8662a2"],
  tech:["科技實作","#258078"],service:["教育服務","#b16b2e"],
  sport:["運動生活","#577a4e"],leisure:["休閒探索","#9b596b"]
};
const reports = [...(window.REPORTS || [])].sort((a,b)=>b.end.localeCompare(a.end)||b.id.localeCompare(a.id));
const $ = id => document.getElementById(id);
const el = (tag, cls, value) => { const node=document.createElement(tag); if(cls)node.className=cls;if(value!==undefined)node.textContent=value;return node; };
const append = (node,...kids)=>{node.append(...kids);return node;};
const replace = (id,items)=>$(id).replaceChildren(...items);
const date = str => str.replaceAll("-",".");
const range = r => date(r.start)+" — "+date(r.end);
const cat = key => categories[key] || ["其他","#687a83"];
// Preserve the selected issue independently from section navigation anchors.
const initialUrl=new URL(location.href);
let legacyId="";try{legacyId=decodeURIComponent(initialUrl.hash.slice(1));}catch{}
let selected = reports.find(r=>r.id===(initialUrl.searchParams.get("report")||legacyId)) || reports[0];
function syncIssueUrl(section,pin=true){
  const url=new URL(location.href);
  if(selected&&pin)url.searchParams.set("report",selected.id);
  else url.searchParams.delete("report");
  if(section!==undefined)url.hash=section;
  history.replaceState(null,"",url.href);
}
if(reports.some(r=>r.id===legacyId))syncIssueUrl("report");
let filter = "all";
const years = [...new Set(reports.map(r=>r.end.slice(0,4)))];
$("year").append(new Option("全部年份","all"),...years.map(y=>new Option(y,y)));
$("year").addEventListener("change",renderArchive);
$("search").addEventListener("input",renderArchive);
function renderArchive(){
  const y=$("year").value, q=$("search").value.trim().toLowerCase();
  const matching=reports.filter(r=>(y==="all"||r.end.startsWith(y))&&(!q||JSON.stringify(r).toLowerCase().includes(q)));
  $("archive-count").textContent="顯示 "+matching.length+" / "+reports.length+" 期";
  const cards=matching.map(r=>{
    const b=el("button","issue"+(r===selected?" active":""));b.type="button";b.setAttribute("aria-pressed",String(r===selected));
    append(b,el("small","kind",r.kind||"每週回顧"),el("strong","",r.title),el("small","",range(r)));
    b.addEventListener("click",()=>{selected=r;filter="all";renderArchive();renderReport();syncIssueUrl("report");$("report").scrollIntoView({block:"start"});});
    return b;
  });
  replace("issues",cards.length?cards:[el("div","empty","沒有符合的週報，請調整搜尋條件。")]);
}
function categoryTag(key){
  const [name,color]=cat(key);
  const s=el("span","category",name);s.style.setProperty("--event-color",color);return s;
}
function renderFilters(){
  const keys=[...new Set([...(selected.timeline||[]),...(selected.projects||[])].map(x=>x.category))];
  const buttons=["all",...keys].map(key=>{
    const b=el("button","filter"+(filter===key?" active":""),key==="all"?"全部主題":cat(key)[0]);b.type="button";b.setAttribute("aria-pressed",String(filter===key));
    b.addEventListener("click",()=>{filter=key;renderFilters();renderFiltered();});return b;
  });replace("filters",buttons);
}

function gallery(items){
  const valid=(Array.isArray(items)?items:[]).filter(i=>i&&typeof i.src==="string"&&new RegExp("^media/[a-zA-Z0-9/_-]+[.](webp|png|jpe?g|gif)$","i").test(i.src)&&!i.src.includes(".."));
  const wrap=el("div","event-gallery");
  if(!valid.length){wrap.hidden=true;return wrap;}
  wrap.classList.add("gallery-"+Math.min(valid.length,3));
  valid.forEach(item=>{
    const fig=el("figure","event-photo");
    const b=el("button","event-photo-button");b.type="button";
    b.setAttribute("aria-label","放大圖片："+(item.caption||"專案紀錄"));
    const img=el("img");img.src=item.src;img.alt=item.caption||"專案紀錄";img.loading="lazy";img.decoding="async";
    img.addEventListener("error",()=>{fig.hidden=true;if(![...wrap.children].some(c=>!c.hidden))wrap.hidden=true;});
    b.append(img,el("span","photo-zoom","＋"));
    b.addEventListener("click",()=>openPhoto(item,b));
    append(fig,b,el("figcaption","",item.caption||"專案紀錄"));wrap.append(fig);
  });
  return wrap;
}
let photoReturn=null;
const photoDialog=el("dialog","photo-dialog");
const photoClose=el("button","photo-close","✕ 關閉");photoClose.type="button";
const photoImage=el("img","photo-full");
const photoCaption=el("p","photo-caption");photoDialog.setAttribute("aria-label","放大查看專案圖片");
append(photoDialog,photoClose,photoImage,photoCaption);document.body.append(photoDialog);
photoClose.addEventListener("click",()=>photoDialog.close());
photoDialog.addEventListener("click",e=>{if(e.target===photoDialog)photoDialog.close();});
photoDialog.addEventListener("close",()=>{if(photoReturn&&photoReturn.isConnected)photoReturn.focus();photoReturn=null;});
function openPhoto(item,button){
  photoReturn=button;photoImage.src=item.src;photoImage.alt=item.caption||"專案紀錄";photoCaption.textContent=item.caption||"";
  if(!photoDialog.open)photoDialog.showModal();photoClose.focus();
}

// Optional public project destinations. Missing or invalid links are omitted.
function projectLinks(items){
  const wrap=el("div","project-links");
  for(const item of Array.isArray(items)?items:[]){
    if(!item||typeof item.label!=="string"||!item.label.trim()||typeof item.url!=="string")continue;
    let url;try{url=new URL(item.url);}catch{continue;}
    if(url.protocol!=="https:"||url.username||url.password)continue;
    if([...wrap.children].some(a=>a.href===url.href))continue;
    const a=el("a","project-link"+(!wrap.children.length?" primary":""));a.href=url.href;a.target="_blank";a.rel="noopener noreferrer";
    append(a,el("span","project-link-label",item.label),el("span","project-link-arrow","↗"));
    a.setAttribute("aria-label",item.label+"（在新分頁開啟）");
    wrap.append(a);
  }
  return wrap.children.length?wrap:null;
}
function renderFiltered(){
  const events=(selected.timeline||[]).filter(x=>filter==="all"||x.category===filter);
  const projects=(selected.projects||[]).filter(x=>filter==="all"||x.category===filter);
  $("filter-info").textContent=events.length+" 個時間軸節點 · "+projects.length+" 項專案";
  replace("timeline",events.length?events.map(x=>{
    const event=el("div","event");event.style.setProperty("--event-color",cat(x.category)[1]);
    const list=append(el("ul"),...(x.items||[]).map(t=>el("li","",t)));
    return append(event,el("div","event-date",x.date),append(el("div","event-content"),categoryTag(x.category),el("h3","",x.title),list,gallery(x.images)));
  }):[el("p","empty","這個主題本期沒有時間軸紀錄。")]);
  replace("projects",projects.length?projects.map(p=>{
    const status=el("span","status"+(/^已/.test(p.status)?" done":/準備|待/.test(p.status)?" plan":""),p.status);
    const cover=gallery(p.image?[p.image]:[]);cover.classList.add("project-cover");
    const card=append(el("div","project"),cover,append(el("div","project-top"),categoryTag(p.category),status),el("h3","",p.name),el("p","",p.detail));
    const links=projectLinks(p.links);if(links)card.append(links);
    return card;
  }):[el("p","empty","這個主題本期沒有專案進度。")]);
}
function renderReport(){
  if(!selected){$("report").hidden=true;refreshQuickNav();return;}
  $("report").hidden=false;
  $("report-meta").textContent=(selected.kind||"每週回顧")+"  /  "+range(selected);
  $("report-title").textContent=selected.title;$("report-summary").textContent=selected.summary;
  $("report-coverage").textContent=selected.coverage||"";
  replace("highlights",(selected.highlights||[]).map(h=>append(el("div","metric"),append(el("div","metric-value",h.value),el("small","",h.unit||"")),el("strong","",h.label),el("p","",h.detail||""))));
  $("highlights").hidden=!(selected.highlights||[]).length;
  renderFilters();renderFiltered();
  replace("insights",(selected.insights||[]).map(i=>append(el("div","insight"),el("h3","",i.title),el("p","",i.text))));
  $("insights").closest("section").hidden=!(selected.insights||[]).length;
  replace("next",(selected.next||[]).map(n=>el("li","",n)));$("next").closest("section").hidden=!(selected.next||[]).length;
  $("footer-date").textContent="檔案更新至 "+date(reports[0].end);
  refreshQuickNav();
}
// Sticky navigation: measure the actual header so sections never sit underneath it.
const quickLinks=[...document.querySelectorAll(".quick-nav a,.archive-link")];
let navFrame=0;
function measureHeader(){
  document.documentElement.style.setProperty("--top-height",Math.ceil(document.querySelector(".top").getBoundingClientRect().height)+"px");
  queueNavUpdate();
}
function refreshQuickNav(){
  for(const a of quickLinks){
    const target=$(a.hash.slice(1));
    a.hidden=!target||target.hidden||(a.classList.contains("quick-link")&&!selected);
  }
  measureHeader();
}
function updateQuickNav(){
  navFrame=0;
  const line=document.querySelector(".top").getBoundingClientRect().bottom+Math.min(100,innerHeight*.14);
  let active=null;
  for(const a of [...quickLinks].sort((x,y)=>$(x.hash.slice(1)).getBoundingClientRect().top-$(y.hash.slice(1)).getBoundingClientRect().top)){
    if(!a.hidden&&$(a.hash.slice(1)).getBoundingClientRect().top<=line)active=a;
  }
  const bottom=window.scrollY+innerHeight>=document.documentElement.scrollHeight-3;
  if(bottom&&!$("section-next").hidden&&selected)active=quickLinks.find(a=>a.hash==="#section-next")||active;
  for(const a of quickLinks){
    if(a===active)a.setAttribute("aria-current","location");
    else a.removeAttribute("aria-current");
  }
}
function queueNavUpdate(){if(!navFrame)navFrame=requestAnimationFrame(updateQuickNav);}
window.addEventListener("scroll",queueNavUpdate,{passive:true});
window.addEventListener("resize",measureHeader,{passive:true});
if("ResizeObserver" in window)new ResizeObserver(measureHeader).observe(document.querySelector(".top"));
renderArchive();renderReport();
if(location.hash&&$(location.hash.slice(1)))requestAnimationFrame(()=>$(location.hash.slice(1))?.scrollIntoView({block:"start",behavior:"instant"}));
document.querySelector(".hero-link").addEventListener("click",()=>{
  if(!reports.length)return;
  selected=reports[0];filter="all";$("year").value="all";$("search").value="";renderArchive();renderReport();syncIssueUrl(undefined,false);
});
