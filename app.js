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
let selected = reports.find(r=>r.id===decodeURIComponent(location.hash.slice(1))) || reports[0];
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
    b.addEventListener("click",()=>{selected=r;filter="all";renderArchive();renderReport();history.replaceState(null,"","#"+encodeURIComponent(r.id));$("report").scrollIntoView({block:"start"});});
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
function renderFiltered(){
  const events=(selected.timeline||[]).filter(x=>filter==="all"||x.category===filter);
  const projects=(selected.projects||[]).filter(x=>filter==="all"||x.category===filter);
  $("filter-info").textContent=events.length+" 個時間軸節點 · "+projects.length+" 項專案";
  replace("timeline",events.length?events.map(x=>{
    const event=el("div","event");event.style.setProperty("--event-color",cat(x.category)[1]);
    const list=append(el("ul"),...(x.items||[]).map(t=>el("li","",t)));
    return append(event,el("div","event-date",x.date),append(el("div","event-content"),categoryTag(x.category),el("h3","",x.title),list));
  }):[el("p","empty","這個主題本期沒有時間軸紀錄。")]);
  replace("projects",projects.length?projects.map(p=>{
    const status=el("span","status"+(/^已/.test(p.status)?" done":/準備|待/.test(p.status)?" plan":""),p.status);
    return append(el("div","project"),append(el("div","project-top"),categoryTag(p.category),status),el("h3","",p.name),el("p","",p.detail));
  }):[el("p","empty","這個主題本期沒有專案進度。")]);
}
function renderReport(){
  if(!selected){$("report").hidden=true;return;}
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
}
renderArchive();renderReport();
document.querySelector(".hero-link").addEventListener("click",()=>{
  if(!reports.length)return;
  selected=reports[0];filter="all";$("year").value="all";$("search").value="";renderArchive();renderReport();
});
