/* ============================================================
   histoviz — full-page event reader + admin article editor
   Exposes HV.openFull(id). Depends on window.HV (js/app.js).
   ============================================================ */
(function(){
"use strict";
const HV=window.HV; if(!HV)return;
const root=document.getElementById("fullpage"); if(!root)return;
const esc=s=>(s||"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

let curId=null, curDyn=null, curPeople=null, curTopic=null, curYear=null, editing=false, wGallery=[], wRefs=[];

function imgSrc(im,w){return im.src||HV.commonsImg(im.file,w||1600);}
function heroOf(v){return (v.gallery&&v.gallery[0])||(v.img&&v.img[0])||null;}
/* Inline citations: "[2]" in a paragraph links to the 2nd reference of the page. */
function cited(text,refs){
  const t=esc(text); if(!refs||!refs.length)return t.replace(/\s*\[\d+(?:,\s*\d+)*\]/g,"");
  return t.replace(/\[(\d+(?:,\s*\d+)*)\]/g,(m,list)=>list.split(/,\s*/).map(n=>{
    const r=refs[+n-1]; return r?'<sup class="cite"><a href="#" data-cite="'+n+'" title="'+esc(r.label)+'">'+n+'</a></sup>':"";}).join(""));
}
function paras(body,refs){ return [].concat(body||[]).map(p=>"<p>"+cited(p,refs)+"</p>").join(""); }
function refList(refs){
  return '<h3 class="fp-h">References</h3><ol class="refs refs-num">'+refs.map((r,i)=>
    '<li id="fpref-'+(i+1)+'"><a href="'+esc(r.url)+'" target="_blank" rel="noopener">'+esc(r.label)+'</a></li>').join("")+'</ol>';
}
function citeBar(title){ return '<button class="btn" id="fpCite" data-title="'+esc(title)+'">Cite this page</button>'; }
function wireCites(){
  root.querySelectorAll("[data-cite]").forEach(a=>a.addEventListener("click",e=>{
    e.preventDefault(); const li=root.querySelector("#fpref-"+a.dataset.cite); if(!li)return;
    li.scrollIntoView({behavior:"smooth",block:"center"}); li.classList.remove("flash"); void li.offsetWidth; li.classList.add("flash");}));
  const c=root.querySelector("#fpCite"); if(c)c.onclick=()=>{
    const d=new Date(), when=d.getDate()+" "+d.toLocaleString("en-GB",{month:"long"})+" "+d.getFullYear();
    const url=location.href.replace(/([?&])r=[^&#]*&?/,"$1").replace(/[?&](?=#|$)/,"");
    const txt='“'+c.dataset.title+'.” The Iranian Heritage — interactive atlas. Accessed '+when+'. '+url;
    const ok=()=>HV.toast&&HV.toast("Citation copied");
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).then(ok,()=>HV.toast&&HV.toast(txt)); else HV.toast&&HV.toast(txt);
  };
}
function articleHTML(v){
  if(v.article)return v.article;
  if(v.body)return paras(v.body,v.refs);
  return HV.canEdit(v)?'<p class="fp-muted"><em>No detailed article yet. Use “Edit article” to write one.</em></p>':'';
}

/* era frieze: each era has its own ornament band (css/tile.css, html[data-frieze]) */
const FRIEZE={pal:"pre",epi:"pre",neo:"pre",chal:"pre",bronze:"elam",iron:"ach",ach:"ach",hel:"cls",par:"cls",sas:"sas"};
HV.friezeFor=eraId=>FRIEZE[eraId]||"";
function setFrieze(eraId){ const f=FRIEZE[eraId]; if(f)root.dataset.frieze=f; else delete root.dataset.frieze; }
function eraOfYear(y){ const e=(HV.ERAS||[]).find(e=>y>=e.start&&y<e.end); return e?e.id:"later"; }

function open(id){
  const v=HV.eventById(id); if(!v)return;
  id=v.id;   // an old id of a merged entry opens the entry it became
  curId=id; curDyn=null; curPeople=null; editing=false;
  render(); root.hidden=false; document.body.style.overflow="hidden"; root.scrollTop=0;
  try{history.replaceState(null,"","#full="+id);}catch(e){}
}
function close(){
  root.hidden=true; document.body.style.overflow=""; const id=curId; curId=null; curDyn=null; curPeople=null; curTopic=null; curYear=null; editing=false;
  if(/full=|kingdom=|people=|topic=|year=/.test(location.hash||"")){try{history.replaceState(null,"","#"+(id||""));}catch(e){}}
}
HV.openFull=open;

/* ===== Print / PDF: a button on every full page, a print layout in css/tile.css ===== */
function addPrintButton(){
  const bar=root.querySelector(".fp-bar"); if(!bar||bar.querySelector(".fp-print"))return;
  const b=document.createElement("button"); b.type="button"; b.className="btn fp-print"; b.textContent="Print / PDF";
  b.title="Print this page or save it as a PDF";
  b.onclick=()=>window.print();
  const x=bar.querySelector(".fp-x");
  if(x)x.parentNode.insertBefore(b,x); else bar.appendChild(b);
}
function printFoot(){
  let f=root.querySelector(".fp-printfoot"); const doc=root.querySelector(".fp-doc"); if(!doc)return;
  if(!f){f=document.createElement("p"); f.className="fp-printfoot"; doc.appendChild(f);}
  const d=new Date(), url=location.href.replace(/([?&])r=[^&#]*&?/,"$1").replace(/[?&](?=#|$)/,"");
  f.textContent="The Iranian Heritage — interactive atlas · "+url+" · printed "+d.getDate()+" "+d.toLocaleString("en-GB",{month:"long"})+" "+d.getFullYear();
}
new MutationObserver(()=>{addPrintButton();printFoot();}).observe(root,{childList:true});
window.addEventListener("beforeprint",printFoot);

/* ===== Kingdom (dynasty) pages ===== */
function openKingdom(dynId){
  const dyn=HV.dynastyById&&HV.dynastyById(dynId); if(!dyn)return;
  curId=null; curDyn=dyn; curPeople=null; editing=false;
  renderKingdom(); root.hidden=false; document.body.style.overflow="hidden"; root.scrollTop=0;
  try{history.replaceState(null,"","#kingdom="+dynId);}catch(e){}
}
HV.openKingdom=openKingdom;

/* ===== Peoples & languages pages ===== */
function openPeople(id){
  if(id==="intro"){
    curId=null; curDyn=null; curPeople="intro"; editing=false;
    renderPeopleIntro(); root.hidden=false; document.body.style.overflow="hidden"; root.scrollTop=0;
    try{history.replaceState(null,"","#people=intro");}catch(e){}
    return;
  }
  const p=HV.peopleById&&HV.peopleById(id); if(!p)return;
  curId=null; curDyn=null; curPeople=p; editing=false;
  renderPeople(); root.hidden=false; document.body.style.overflow="hidden"; root.scrollTop=0;
  try{history.replaceState(null,"","#people="+id);}catch(e){}
}
HV.openPeople=openPeople;

function pplStatusLabel(p){return ({living:"Living language",endangered:"Endangered language","extinct-language":"Extinct language",historical:"Historical people"})[p.status]||p.status||"";}
function pplBadgeClass(p){return (p.status==="endangered")?"st-endang":(p.status==="extinct-language")?"st-extinct":(p.status==="historical")?"st-anc":"st-living";}
function relatedLinks(list){
  if(!list||!list.length)return "";
  const chips=list.map(r=>{
    const m=/^(ev|dyn|ppl):(.+)$/.exec(r); if(!m)return "";
    const k=m[1], id=m[2];
    if(k==="ev"){const v=HV.eventById(id); if(!v)return ""; return '<button class="rel-chip" data-rel-ev="'+esc(id)+'"><span class="rel-k">Event</span>'+esc(v.t)+'</button>';}
    if(k==="dyn"){const d=HV.dynastyById&&HV.dynastyById(id); if(!d)return ""; return '<button class="rel-chip" data-rel-dyn="'+esc(id)+'"><span class="rel-k">Dynasty</span>'+esc(d.name)+'</button>';}
    if(k==="ppl"){const pp=HV.peopleById&&HV.peopleById(id); if(!pp)return ""; return '<button class="rel-chip" data-rel-ppl="'+esc(id)+'"><span class="rel-k">People</span>'+esc(pp.name)+'</button>';}
    return "";
  }).filter(Boolean).join("");
  return chips?('<h3 class="fp-h">Connected in this atlas</h3><div class="rel-chips">'+chips+'</div>'):"";
}
function wireRelated(){
  root.querySelectorAll("[data-rel-ev]").forEach(b=>b.onclick=()=>open(b.dataset.relEv));
  root.querySelectorAll("[data-rel-dyn]").forEach(b=>b.onclick=()=>openKingdom(b.dataset.relDyn));
  root.querySelectorAll("[data-rel-ppl]").forEach(b=>b.onclick=()=>openPeople(b.dataset.relPpl));
}

function renderPeople(){
  setFrieze(null);
  const p=curPeople; if(!p||p==="intro"){close();return;}
  const c=p.color||"#555";
  let h='';
  h+='<div class="fp-bar"><button class="fp-back" id="fpBack">‹ Back</button>'+
     '<span class="fp-crumb">Peoples &amp; languages of Iran</span><div class="fp-actions">'+
     '<button class="fp-x" id="fpClose" aria-label="Close">×</button></div></div>';
  h+='<div class="fp-scroll"><article class="fp-doc fp-people">';
  h+='<header class="fp-hero fp-phero nohero"><div class="fp-hero-in">'+
     '<span class="panel-era" style="background:'+c+'">'+esc(p.branch||p.family||"People")+'</span>'+
     '<div class="fp-date">'+esc(p.span||"")+'</div><h1>'+esc(p.name)+'</h1>'+
     (p.nameFa?'<div class="fp-place fp-fa" dir="rtl" lang="fa">'+esc(p.nameFa)+'</div>':'')+
     '<div class="tags"><span class="tag ppl-badge '+pplBadgeClass(p)+'">'+esc(pplStatusLabel(p))+'</span></div>'+
     '</div></header>';
  h+='<div class="king-facts ppl-facts">'+
     '<div><span>Language family</span><b>'+esc(p.family||"—")+'</b></div>'+
     '<div><span>Language</span><b>'+esc(p.lang||"—")+'</b></div>'+
     '<div><span>Status</span><b>'+esc(p.langStatus||pplStatusLabel(p))+'</b></div>'+
     '<div><span>Span</span><b>'+esc(p.span||"—")+'</b></div></div>';
  if(p.lead)h+='<p class="fp-lead">'+esc(p.lead)+'</p>';
  if(p.img){
    const src=HV.commonsImg(p.img.file,1200), full=HV.commonsImg(p.img.file,2000);
    h+='<figure class="ppl-hero-fig"><img loading="lazy" src="'+esc(src)+'" data-full="'+esc(full)+'" alt="'+esc(p.img.alt||p.name)+'">'+
       '<figcaption>'+esc(p.img.credit||"")+(window.hvCredit?hvCredit(p.img.file):"")+'</figcaption>'+'</figure>';
  }
  const places=(HV.PEOPLE_PLACES&&HV.PEOPLE_PLACES[p.id])||[];
  if(places.length)h+='<div class="ppl-places"><h3 class="fp-h">Main centres</h3><div class="ppl-place-chips">'+
     places.map(c=>'<span class="ppl-place">'+esc(c)+'</span>').join("")+'</div></div>';
  (p.episodes||[]).forEach((ep,i)=>{
    h+='<section class="ppl-ep"><h3 class="fp-h ppl-eph"><span class="ep-n">'+(i+1)+'</span>'+esc(ep.t)+'</h3>'+
       [].concat(ep.b||[]).map(x=>'<p>'+esc(x)+'</p>').join("")+'</section>';
  });
  const gd=(window.HV_PEOPLE_DIALECTS||{})[p.id]||[];
  if(gd.length){
    const fa=window.HV_LANG==="fa";
    h+='<div class="ppl-places"><h3 class="fp-h">'+(fa?"واژه‌ها در واژه‌نامهٔ گویش‌ها":"Words in the dialect glossary")+'</h3><div class="ppl-place-chips">'+
       gd.map(d=>'<a class="ppl-place" href="glossary.html?d='+encodeURIComponent(d)+'">'+esc(d)+'</a>').join("")+'</div></div>';
  }
  const pl=(window.HV_PEOPLE_LANGS||{})[p.id]||[];
  if(pl.length&&window.LANG_TREE){
    const fa=window.HV_LANG==="fa",by={};LANG_TREE.nodes.forEach(n=>by[n.id]=n);
    h+='<div class="ppl-places"><h3 class="fp-h">'+(fa?"زبان‌ها در درخت زبان‌ها":"Languages in the language tree")+'</h3><div class="ppl-place-chips">'+
       pl.filter(id=>by[id]).map(id=>'<a class="ppl-place" href="language.html?v='+id+(fa?"&lang=fa":"")+'">'+esc(fa?(by[id].fa||by[id].en):by[id].en)+'</a>').join("")+'</div></div>';
  }
  if(p.refs&&p.refs.length){
    h+='<h3 class="fp-h">References</h3><ul class="refs">'+p.refs.map(r=>'<li><a href="'+esc(r.url)+'" target="_blank" rel="noopener">'+esc(r.label)+'</a></li>').join("")+'</ul>';
  }
  h+=relatedLinks(p.related);
  h+='</article></div>';
  root.innerHTML=h;
  const heroEl=root.querySelector(".fp-hero");
  if(heroEl)heroEl.style.backgroundImage="linear-gradient(140deg,"+c+",color-mix(in srgb,"+c+" 42%,#000))";
  root.querySelector("#fpBack").onclick=close;
  root.querySelector("#fpClose").onclick=close;
  root.querySelectorAll(".ppl-hero-fig img").forEach(img=>img.addEventListener("click",()=>{
    const fig=img.closest("figure"),cap=fig&&fig.querySelector("figcaption");
    openLightbox(img.getAttribute("data-full")||img.src,img.alt,cap?cap.innerHTML:"");}));
  wireRelated();
}

function renderPeopleIntro(){
  setFrieze(null);
  const I=HV.PEOPLES_INTRO||{}, groups=HV.PEOPLE_GROUPS||[];
  let h='';
  h+='<div class="fp-bar"><button class="fp-back" id="fpBack">‹ Back</button>'+
     '<span class="fp-crumb">Peoples &amp; languages of Iran</span><div class="fp-actions">'+
     '<button class="fp-x" id="fpClose" aria-label="Close">×</button></div></div>';
  h+='<div class="fp-scroll"><article class="fp-doc fp-people fp-people-intro">';
  h+='<header class="fp-hero fp-phero nohero"><div class="fp-hero-in">'+
     '<span class="panel-era" style="background:#3B5A86">Overview</span>'+
     '<h1>'+esc(I.title||"The peoples of Iran")+'</h1></div></header>';
  if(I.lead)h+='<p class="fp-lead">'+esc(I.lead)+'</p>';
  (I.body||[]).forEach(x=>h+='<p class="fp-intro-p">'+esc(x)+'</p>');
  h+='<h3 class="fp-h">How to read the atlas</h3><div class="ppl-legend">'+
     '<span class="ppl-badge st-living">Living language</span>'+
     '<span class="ppl-badge st-endang">Endangered</span>'+
     '<span class="ppl-badge st-extinct">Extinct language</span>'+
     '<span class="ppl-badge st-anc">Historical people</span></div>'+
     '<p class="fp-muted">Open any people to read its story, its language status, and the main cities and districts where it is found.</p>'+
     '<p class="fp-muted fp-branch-note no-i18n">'+(window.HV_LANG==="fa"?'نام گروه‌ها نام شاخه‌های خانوادهٔ زبان‌هاست، نه جایی بر نقشهٔ امروز: «شمال غربی» و «جنوب غربی» زبان‌ها را بر پایهٔ پیشینه‌شان دسته‌بندی می‌کنند، نه بر پایهٔ جایی که گویندگانشان امروز در آن زندگی می‌کنند. بلوچی در جنوب خاوری گفته می‌شود، اما از شاخهٔ شمال غربی است (ویکی‌پدیا و گلاتولاگ)؛ ویکی‌پدیا به نقل از الفنباین در دانشنامهٔ ایرانیکا می‌نویسد که خاستگاه نخستین آن را پیرامون بخش میانی کرانهٔ کاسپین دانسته‌اند.':'The group names are branches of the language family, not places on today’s map: “North-Western” and “South-Western” sort languages by their history, not by where their speakers live now. Balochi is spoken in the south-east yet belongs to the North-Western branch (Wikipedia and Glottolog); Wikipedia, citing Elfenbein in Encyclopaedia Iranica, notes that its original homeland is suggested to be around the central Caspian region.')+'</p>';
  groups.forEach(g=>{
    const ppls=(g.ids||[]).map(id=>HV.peopleById(id)).filter(Boolean); if(!ppls.length)return;
    h+='<h3 class="fp-h">'+esc(g.label)+' <span class="fp-hcount">'+ppls.length+'</span></h3>'+
       '<div class="ppl-cards">'+ppls.map(p=>'<button class="ppl-card" data-rel-ppl="'+esc(p.id)+'" style="--dc:'+(p.color||"#888")+'">'+
         '<span class="ppl-card-name">'+esc(p.name)+'</span><span class="ppl-card-meta">'+esc(p.lang||"")+'</span>'+
         '<span class="ppl-badge '+pplBadgeClass(p)+'">'+esc(pplStatusLabel(p))+'</span></button>').join("")+'</div>';
  });
  if(I.refs&&I.refs.length){
    h+='<h3 class="fp-h">References</h3><ul class="refs">'+I.refs.map(r=>'<li><a href="'+esc(r.url)+'" target="_blank" rel="noopener">'+esc(r.label)+'</a></li>').join("")+'</ul>';
  }
  h+='</article></div>';
  root.innerHTML=h;
  root.querySelector("#fpBack").onclick=close;
  root.querySelector("#fpClose").onclick=close;
  wireRelated();
}

/* ===== Topic pages: cities, themes, inscriptions, people ===== */
const TOPICS=window.TOPICS||[], TKINDS=window.TOPIC_KINDS||[];
const topicById=id=>TOPICS.find(t=>t.id===id);
const kmBetween=(a,b,c,d)=>{const R=6371,r=Math.PI/180,x=(c-a)*r,y=(d-b)*r,h=Math.sin(x/2)**2+Math.cos(a*r)*Math.cos(c*r)*Math.sin(y/2)**2;return 2*R*Math.asin(Math.sqrt(h));};
const kwRe=t=>t._re===undefined?(t._re=t.kw?new RegExp(t.kw,"i"):null):t._re;
function topicMatches(t,v){
  if(t.ev&&t.ev.indexOf(v.id)>=0)return true;
  if(t.r&&isFinite(v.lat)&&isFinite(t.lat)&&kmBetween(t.lat,t.lng,v.lat,v.lng)<=t.r)return true;
  const re=kwRe(t); if(re&&re.test((v.t||"")+" | "+(v.p||"")))return true;
  return !!(t.imgkw&&coinOf(t,v));
}
function coinOf(t,v){
  if(!t.imgkw)return null; const re=t._ire||(t._ire=new RegExp(t.imgkw,"i"));
  return [].concat(v.img||[],v.gallery||[]).find(im=>im&&re.test((im.file||"")+" "+(im.alt||"")+" "+(im.credit||"")))||null;
}
function topicEvents(t){ return HV.events().filter(v=>v.c!=="museum"&&topicMatches(t,v)).sort((a,b)=>a.y-b.y); }
HV.TOPICS=TOPICS; HV.topicById=topicById; HV.topicsFor=v=>TOPICS.filter(t=>topicMatches(t,v));
function openTopic(id){
  const t=topicById(id); if(!t)return;
  curId=null; curDyn=null; curPeople=null; curTopic=t; editing=false;
  renderTopic(); root.hidden=false; document.body.style.overflow="hidden"; root.scrollTop=0;
  try{history.replaceState(null,"","#topic="+id);}catch(e){}
}
HV.openTopic=openTopic;
function renderTopic(){
  setFrieze(null);
  const t=curTopic; if(!t){close();return;}
  const kind=TKINDS.find(k=>k.key===t.kind)||{label:"Topics"};
  const evs=topicEvents(t), SHOW=14;
  const fig=im=>'<figure><img loading="lazy" src="'+esc(imgSrc(im,640))+'" data-full="'+esc(imgSrc(im,1800))+'" alt="'+esc(im.alt||im.credit||t.name)+'">'+'<figcaption>'+(im.credit?esc(im.credit)+' · Wikimedia Commons':'')+(window.hvCredit?hvCredit(im.file):"")+'</figcaption>'+'</figure>';
  let h='<div class="fp-bar"><button class="fp-back" id="fpBack">‹ Back</button><span class="fp-crumb">'+esc(kind.label)+'</span>'+
        '<div class="fp-actions"><button class="fp-x" id="fpClose" aria-label="Close">×</button></div></div>';
  h+='<div class="fp-scroll"><article class="fp-doc fp-topic">';
  h+='<header class="fp-hero'+(t.img?'':' nohero')+'"><div class="fp-hero-in">'+
     (t.fa?'<div class="topic-fa" lang="fa" dir="rtl">'+esc(t.fa)+'</div>':'')+
     '<h1>'+esc(t.name)+'</h1>'+(t.sub?'<div class="fp-place">'+esc(t.sub)+'</div>':'')+'</div></header>';
  if(t.img&&(t.img.credit||t.img.file))h+='<p class="fp-credit">'+(t.img.credit?esc(t.img.credit)+' · Wikimedia Commons':'')+(window.hvCredit?hvCredit(t.img.file):"")+'</p>';
  if(t.facts&&t.facts.length)h+='<div class="king-facts">'+t.facts.map(f=>'<div><span>'+esc(f[0])+'</span><b>'+esc(f[1])+'</b></div>').join("")+'</div>';
  if(t.sections){   // belief pages (js/beliefs.js): a lead, then headed sections, and the way to the overview page
    h+='<div class="fp-article">'+(t.summary?'<p class="topic-lead">'+cited(t.summary,t.refs)+'</p>':'')+
      t.sections.map(s=>'<h3 class="fp-h">'+esc(s.h)+'</h3>'+paras(s.p,t.refs)).join("")+
      '<p class="topic-overview"><a href="belief.html?id='+encodeURIComponent(t.id)+(window.HV_LANG==="fa"?"&lang=fa":"")+'">The full page on this belief</a> · <a href="beliefs.html">All the beliefs of Iran</a></p></div>';
  } else h+='<div class="fp-article">'+paras(t.body,t.refs)+'</div>';
  if(t.coinWall){
    const wall=evs.map(v=>({v,im:coinOf(t,v)})).filter(x=>x.im);
    if(wall.length)h+='<h3 class="fp-h">Coin wall <span class="fp-hcount">'+wall.length+'</span></h3><div class="coin-wall">'+wall.map(x=>
      '<button type="button" class="coin-cell" data-tev="'+esc(x.v.id)+'" title="'+esc(x.v.t+' · '+x.v.d)+'"><img loading="lazy" src="'+esc(imgSrc(x.im,240))+'" alt="'+esc(x.v.t)+'"><span>'+esc(x.v.t.split(",")[0])+'</span></button>').join("")+'</div>';
  }
  if(t.gallery&&t.gallery.length)h+='<h3 class="fp-h">Photo archive</h3><div class="fp-gallery">'+t.gallery.map(fig).join("")+'</div>';
  if(evs.length){
    h+='<h3 class="fp-h">In the atlas <span class="fp-hcount">'+evs.length+'</span></h3><ol class="topic-evs">'+evs.map((v,i)=>{
      const er=HV.eraById(v.e);
      return '<li'+(i>=SHOW?' class="more" hidden':'')+'><button type="button" data-tev="'+esc(v.id)+'">'+
        '<i style="background:'+((er&&er.color)||"#888")+'"></i><span class="te-d">'+esc(v.d)+'</span><span class="te-t">'+esc(v.t)+'</span></button></li>';
    }).join("")+'</ol>'+(evs.length>SHOW?'<button class="btn topic-more" id="tpMore">Show all '+evs.length+'</button>':'');
  }
  if(t.refs&&t.refs.length)h+=refList(t.refs);
  h+='<div class="fp-savebar">'+(isFinite(t.lat)?'<button class="btn primary" id="tpMap">Show on the map ↗</button>':'')+citeBar(t.name)+'</div>';
  h+='</article></div>';
  root.innerHTML=h;
  const heroEl=root.querySelector(".fp-hero"), c=t.color||"#142B63";
  if(heroEl)heroEl.style.backgroundImage=t.img?"linear-gradient(to top,rgba(8,16,40,.82),rgba(8,16,40,.12)),url('"+imgSrc(t.img,1800).replace(/'/g,"%27")+"')":"linear-gradient(140deg,"+c+",color-mix(in srgb,"+c+" 42%,#000))";
  root.querySelector("#fpBack").onclick=close; root.querySelector("#fpClose").onclick=close; wireCites();
  root.querySelectorAll("[data-tev]").forEach(b=>b.onclick=()=>open(b.dataset.tev));
  const more=root.querySelector("#tpMore"); if(more)more.onclick=()=>{root.querySelectorAll(".topic-evs li.more").forEach(li=>li.hidden=false);more.remove();};
  const mp=root.querySelector("#tpMap"); if(mp)mp.onclick=()=>{const x=curTopic;close();HV.focusPlace&&HV.focusPlace(x.lat,x.lng,x.kind==="city"?9:6,x.name);};
  root.querySelectorAll(".fp-gallery img").forEach(img=>img.addEventListener("click",()=>{
    const f=img.closest("figure"),cap=f&&f.querySelector("figcaption"); openLightbox(img.getAttribute("data-full")||img.src,img.alt,cap?cap.innerHTML:"");}));
}

/* ===== Year snapshot: Iran and the world in a chosen year (#year=<y>) ===== */
const yLabel=y=>y<0?(Math.abs(y).toLocaleString("en-US")+" BCE"):(y+" CE");
const yWin=y=>y<-5000?1000:y<-1000?100:y<500?40:20;
function openYear(y){
  y=Math.max(-10000,Math.min(2010,Math.round(+y||0))); if(y===0)y=1;
  curId=null; curDyn=null; curPeople=null; curTopic=null; curYear=y; editing=false;
  renderYear(); root.hidden=false; document.body.style.overflow="hidden";
  try{history.replaceState(null,"","#year="+y);}catch(e){}
}
HV.openYear=openYear;
function renderYear(){
  setFrieze(eraOfYear(curYear));
  const y=curYear, w=yWin(y);
  const era=(HV.ERAS||[]).find(e=>y>=e.start&&y<e.end)||(y>=2010?(HV.ERAS||[]).slice(-1)[0]:null);
  const dyns=(HV.DYNASTIES||[]).filter(d=>d.start!=null&&y>=d.start&&y<=d.end).sort((a,b)=>(a.group===b.group?0:a.group<b.group?-1:1)||a.start-b.start);
  const near=HV.events().filter(v=>v.c!=="museum"&&Math.abs(v.y-y)<=w).sort((a,b)=>Math.abs(a.y-y)-Math.abs(b.y-y)).slice(0,16).sort((a,b)=>a.y-b.y);
  const world=(window.WORLD||[]).map(r=>({r,p:r.periods.find(p=>y>=p[1]&&y<p[2])}));
  const step=(d,l)=>'<button type="button" class="btn yr-step" data-step="'+d+'">'+l+'</button>';
  let h='<div class="fp-bar"><button class="fp-back" id="fpBack">‹ Back</button><span class="fp-crumb">Year snapshot</span>'+
        '<div class="fp-actions"><button class="fp-x" id="fpClose" aria-label="Close">×</button></div></div>';
  h+='<div class="fp-scroll"><article class="fp-doc fp-year">';
  h+='<header class="fp-hero nohero yr-hero"><div class="fp-hero-in"><div class="fp-date">Iran and the world in</div><h1>'+esc(yLabel(y))+'</h1>'+
     (era?'<div class="fp-place">'+esc(era.name)+'</div>':'')+'</div></header>';
  h+='<div class="yr-ctl">'+step(-100,"−100")+step(-10,"−10")+
     '<input type="range" id="yrRange" min="-3000" max="2010" step="1" value="'+Math.max(-3000,y)+'" aria-label="Choose a year">'+
     step(10,"+10")+step(100,"+100")+
     '<label class="yr-num"><input type="number" id="yrNum" value="'+Math.abs(y)+'" min="1" max="10000"><select id="yrEra"><option value="-1"'+(y<0?" selected":"")+'>BCE</option><option value="1"'+(y>0?" selected":"")+'>CE</option></select></label></div>';
  h+='<h3 class="fp-h">Who ruled in Iran</h3>';
  if(dyns.length){
    h+='<div class="yr-dyns">'+dyns.map(d=>{
      const r=window.HVBands&&window.HVBands.rulerIn?window.HVBands.rulerIn(d.id,y):null;
      return '<div class="yr-dyn" style="--dc:'+(d.color||"#142B63")+'"><button type="button" class="yr-dname" data-kd="'+esc(d.id)+'">'+esc(d.name)+'</button>'+
        '<span class="yr-dyears">'+esc(d.years||"")+'</span>'+
        (r?'<button type="button" class="yr-ruler" data-tev="'+esc(r.id)+'">'+esc(r.name)+'</button>':'')+'</div>';
    }).join("")+'</div>';
  }else h+='<p class="fp-muted">No kingdom yet: '+esc(era?era.name:"prehistory")+'. The atlas follows the people of the plateau through their sites and finds.</p>';
  h+='<h3 class="fp-h">Elsewhere in the world</h3><div class="yr-world">'+world.map(x=>
    '<div class="yr-w" style="--wc:'+x.r.color+'"><span class="yr-wl">'+esc(x.r.label)+'</span><b>'+(x.p?esc(x.p[0]):"—")+'</b>'+
    (x.p?'<span class="yr-dyears">'+esc(yLabel(x.p[1])+" – "+yLabel(x.p[2]))+'</span>':'')+'</div>').join("")+'</div>';
  h+='<h3 class="fp-h">In the atlas, within '+w+' years <span class="fp-hcount">'+near.length+'</span></h3>';
  h+=near.length?'<ol class="topic-evs">'+near.map(v=>{const er=HV.eraById(v.e);
      return '<li><button type="button" data-tev="'+esc(v.id)+'"><i style="background:'+((er&&er.color)||"#888")+'"></i><span class="te-d">'+esc(v.d)+'</span><span class="te-t">'+esc(v.t)+'</span></button></li>';}).join("")+'</ol>'
    :'<p class="fp-muted">Nothing recorded this close to '+esc(yLabel(y))+'.</p>';
  h+='<div class="fp-savebar"><button class="btn primary" id="yrMap">Show '+esc(yLabel(y-w))+' – '+esc(yLabel(y+w))+' on the map ↗</button>'+citeBar("Iran and the world in "+yLabel(y))+'</div>';
  h+='</article></div>';
  root.innerHTML=h;
  root.querySelector("#fpBack").onclick=close; root.querySelector("#fpClose").onclick=close; wireCites();
  root.querySelectorAll("[data-tev]").forEach(b=>b.onclick=()=>open(b.dataset.tev));
  root.querySelectorAll("[data-kd]").forEach(b=>b.onclick=()=>openKingdom(b.dataset.kd));
  root.querySelectorAll("[data-step]").forEach(b=>b.onclick=()=>{let n=curYear+(+b.dataset.step); if(curYear<0&&n>=0)n+=1; if(curYear>0&&n<=0)n-=1; openYear(n);});
  const rg=root.querySelector("#yrRange"), h1=root.querySelector(".yr-hero h1");
  rg.oninput=()=>{ let v=+rg.value; if(v===0)v=1; h1.textContent=yLabel(v); };
  rg.onchange=()=>{ const sc=root.querySelector(".fp-scroll").scrollTop; openYear(+rg.value); const s2=root.querySelector(".fp-scroll"); if(s2)s2.scrollTop=sc; };
  const num=root.querySelector("#yrNum"), ers=root.querySelector("#yrEra");
  const go=()=>openYear((+num.value||1)*(+ers.value)); num.onchange=go; ers.onchange=go;
  root.querySelector("#yrMap").onclick=()=>{const yy=curYear; close(); HV.showPeriod&&HV.showPeriod(yy-w,yy+w,yy);};
}

function dynCoins(dyn){
  // coins of a dynasty, in reign order: each carries its king (v) when it comes from a king's entry
  const seen=new Set(), out=[];
  const isCoin=s=>/coin|dinar|drachm|daric|dirham|tetradrachm|stater|siglos|tanka|medallion/i.test(s||"");
  const foreign=/byzant|heraclius|roman|solidus|denarius|aureus/i;   // rivals' coins shown on a shared event
  (dyn.kingIds||[]).map(id=>HV.eventById(id)).filter(Boolean).sort((a,b)=>a.y-b.y).forEach(k=>{
    [].concat(k.img||[], k.gallery||[]).forEach(im=>{
      const key=im.file||im.src; if(!key||seen.has(key))return;
      const txt=(im.file||"")+" "+(im.alt||"")+" "+(im.credit||"");
      if(isCoin(txt)&&!foreign.test(txt)){seen.add(key); out.push({im:im,v:k});}
    });
  });
  const norm=f=>String(f).replace(/_/g," ");   // Commons treats _ and space alike
  const have=new Set([...seen].map(norm));
  const add=(f,n)=>{ if(!f||have.has(norm(f)))return; have.add(norm(f));
    out.push({im:{file:f,alt:(n?n+" — ":"")+dyn.name+" coin",credit:(n?n+" · ":"")+"Coinage of the "+dyn.name+" · via Wikimedia Commons"},v:null,n:n||""}); };
  (dyn.coins||[]).forEach(f=>add(f,""));
  ((window.COIN_WALL||{})[dyn.id]||[]).forEach(c=>add(c[0],c[1]));
  return out;
}

function treeHTML(node){
  const lbl=n=>n.id&&HV.eventById(n.id)?'<button type="button" class="ft-name" data-king="'+esc(n.id)+'">'+esc(n.n)+'</button>':'<span class="ft-name ft-plain">'+esc(n.n)+'</span>';
  const li=n=>'<li class="'+(n.k?"ft-king":"")+(n.d?" ft-dashed":"")+'"><div class="ft-node">'+lbl(n)+
    (n.r?'<span class="ft-r">'+esc(n.r)+'</span>':'')+
    (n.m?'<span class="ft-m">m. '+(n.m.id&&HV.eventById(n.m.id)?'<button type="button" data-king="'+esc(n.m.id)+'">'+esc(n.m.n)+'</button>':esc(n.m.n))+'</span>':'')+
    (n.note?'<span class="ft-note">'+esc(n.note)+'</span>':'')+'</div>'+
    (n.c&&n.c.length?'<ul>'+n.c.map(li).join("")+'</ul>':'')+'</li>';
  return '<ul class="ftree">'+li(node)+'</ul>';
}
function renderKingdom(){
  const dyn=curDyn; if(!dyn){close();return;}
  setFrieze(dyn.era);
  const kings=(dyn.kingIds||[]).map(id=>HV.eventById(id)).filter(Boolean);
  const coins=dynCoins(dyn);
  let h='';
  h+='<div class="fp-bar"><button class="fp-back" id="fpBack">‹ Back</button>'+
     '<span class="fp-crumb">Kingdoms of Iran</span><div class="fp-actions">'+
     '<button class="fp-x" id="fpClose" aria-label="Close">×</button></div></div>';
  h+='<div class="fp-scroll"><article class="fp-doc fp-kingdom">';
  h+='<header class="fp-hero fp-khero nohero"><div class="fp-hero-in">'+
     '<span class="panel-era" style="background:'+dyn.color+'">Dynasty</span>'+
     '<div class="fp-date">'+esc(dyn.years)+'</div><h1>'+esc(dyn.name)+'</h1>'+
     (dyn.capital?'<div class="fp-place">Capital: '+esc(dyn.capital)+'</div>':'')+'</div></header>';
  h+='<div class="king-facts">'+
     '<div><span>Period</span><b>'+esc(dyn.years)+'</b></div>'+
     '<div><span>Capital</span><b>'+esc(dyn.capital||"—")+'</b></div>'+
     '<div><span>Rulers here</span><b>'+kings.length+'</b></div></div>';
  h+='<div class="fp-article">'+paras(dyn.body,dyn.refs)+'</div>';
  if(dyn.map){
    h+='<h3 class="fp-h">Historical map</h3><figure class="king-map"><img loading="lazy" src="'+
       esc(HV.commonsImg(dyn.map,1400))+'" data-full="'+esc(HV.commonsImg(dyn.map,2000))+
       '" alt="Map of the '+esc(dyn.name)+'"><figcaption>The '+esc(dyn.name)+' and its reach · via Wikimedia Commons'+(window.hvCredit?hvCredit(dyn.map):"")+'</figcaption></figure>';
  }
  if(dyn.pic&&dyn.pic.file){
    h+='<figure class="king-map king-pic"><img loading="lazy" src="'+esc(HV.commonsImg(dyn.pic.file,1400))+'" data-full="'+esc(HV.commonsImg(dyn.pic.file,2000))+
       '" alt="'+esc(dyn.pic.credit||dyn.name)+'"><figcaption>'+esc(dyn.pic.credit||"")+(window.hvCredit?hvCredit(dyn.pic.file):"")+'</figcaption></figure>';
  }
  const tree=(window.TREES||{})[dyn.id];
  if(tree){
    h+='<h3 class="fp-h">Family tree</h3><div class="ftree-wrap">'+treeHTML(tree.root)+'</div>'+
       '<p class="ft-legend"><span class="ft-k">●</span> <span>reigned</span> · <span class="ft-dl">┄</span> <span>link debated or indirect</span>'+(tree.note?' · <span>'+esc(tree.note)+'</span>':'')+'</p>';
  }
  if(kings.length){
    h+='<h3 class="fp-h">Rulers &amp; kings <span class="fp-hcount">'+kings.length+'</span></h3><div class="king-grid">'+kings.map(k=>{
      const im=(k.img&&k.img[0])||(k.gallery&&k.gallery[0]);
      const thumb=im?(im.src||HV.commonsImg(im.file,260)):"";
      return '<button class="king-card" data-king="'+esc(k.id)+'">'+
        (thumb?'<span class="king-thumb" style="background-image:url(\''+esc(thumb.replace(/'/g,"%27"))+'\')"></span>':'<span class="king-thumb noimg">⌘</span>')+
        '<span class="king-info"><span class="king-name">'+esc(k.t)+'</span><span class="king-date">'+esc(k.d)+'</span></span>'+
        '<span class="king-go" aria-hidden="true">›</span></button>';
    }).join("")+'</div>';
  }
  if(coins.length){
    h+='<h3 class="fp-h">Coin wall <span class="fp-hcount">'+coins.length+'</span></h3><div class="coin-wall">'+coins.map((x,i)=>
      '<button type="button" class="coin-cell" data-ci="'+i+'" title="'+esc(x.v?x.v.t+' · '+x.v.d:(x.im.credit||dyn.name))+'"><img loading="lazy" src="'+
      esc(imgSrc(x.im,240))+'" alt="'+esc(x.im.alt||(x.v?x.v.t:dyn.name)+" coin")+'"><span>'+esc(x.v?x.v.t.split(/[,—(]/)[0].trim():(x.n||"Coinage"))+'</span></button>').join("")+'</div>';
  }
  if(dyn.refs&&dyn.refs.length)h+=refList(dyn.refs);
  else h+='<h3 class="fp-h">References</h3><ul class="refs"><li><a href="'+esc(dyn.url)+'" target="_blank" rel="noopener">Wikipedia — '+esc(dyn.name)+'</a></li></ul>';
  h+='<div class="fp-savebar"><button class="btn primary" id="fpKMap">Show on the map ↗</button></div>';
  h+='</article></div>';
  root.innerHTML=h;
  const heroEl=root.querySelector(".fp-hero");
  if(heroEl){const c=dyn.color;heroEl.style.backgroundImage="linear-gradient(140deg,"+c+",color-mix(in srgb,"+c+" 42%,#000))";}
  root.querySelector("#fpBack").onclick=close;
  root.querySelector("#fpClose").onclick=close; wireCites();
  root.querySelectorAll(".king-card,.ftree [data-king]").forEach(c=>c.onclick=()=>open(c.dataset.king));
  const km=root.querySelector("#fpKMap"); if(km)km.onclick=()=>{const d=curDyn;close();HV.focusDynasty&&HV.focusDynasty(d);};
  root.querySelectorAll(".coin-wall [data-ci]").forEach(c=>c.onclick=()=>{
    const x=coins[+c.dataset.ci]; if(x.v)open(x.v.id);
    else openLightbox(imgSrc(x.im,1400),x.im.alt||dyn.name,esc(x.im.credit||"")+(window.hvCredit?hvCredit(x.im.file):""));
  });
  root.querySelectorAll(".king-map img").forEach(img=>img.addEventListener("click",()=>{
    const fig=img.closest("figure"), cap=fig&&fig.querySelector("figcaption");
    openLightbox(img.getAttribute("data-full")||img.src, img.alt, cap?cap.innerHTML:"");
  }));
}


/* ===== "In context": what the atlas itself knows about an entry's time and place =====
   Everything here is derived from the atlas data (date, era, kingdom, reign table, the
   world strip), so even a ruler known only by name gets a when, where and among whom. */
const NOWY=new Date().getFullYear();
const ySpan=(a,b)=>b-a-(a<0&&b>0?1:0);   // no year 0
function agoText(v){
  const ago=ySpan(v.y,NOWY); if(ago<1||v.nd)return "";   // nd: no agreed date, so no "years ago" or "at the same time"
  const rough=v.db||/c\.|centur|millenn|–|-|\?|uncertain|before|after|early|late|mid/i.test(v.d||"");
  const step=!rough?1:ago>20000?1000:ago>3000?100:ago>300?10:5, n=Math.round(ago/step)*step;
  return (rough?"about ":"")+n.toLocaleString("en-US")+" years ago";
}
function contextBox(v){
  const er=HV.eraById(v.e), D=HV.DYNASTIES||[];
  const dyn=D.find(d=>(d.kingIds||[]).indexOf(v.id)>=0);
  const reign=(HV.REIGNS||window.REIGNS||{})[v.id];
  const row=(k,val,sub)=>'<div><dt>'+esc(k)+'</dt><dd>'+val+(sub?'<small>'+sub+'</small>':'')+'</dd></div>';
  let g=row("When",esc(v.d),esc(agoText(v)));
  if(er)g+=row("Period",esc(er.name),esc(er.span||""));
  if(v.p)g+=row("Where",esc(v.p),isFinite(v.lat)?esc(Math.abs(v.lat).toFixed(1)+"° "+(v.lat>=0?"N":"S")+", "+Math.abs(v.lng).toFixed(1)+"° "+(v.lng>=0?"E":"W")):"");
  if(dyn)g+=row("Kingdom",'<button type="button" class="ctx-link" data-kd="'+esc(dyn.id)+'">'+esc(dyn.name)+'</button>',
    esc(dyn.years||"")+(dyn.capital?'<br>'+esc("Capital: "+dyn.capital):""));
  if(reign&&isFinite(reign[0])&&isFinite(reign[1])){const n=ySpan(reign[0],reign[1]);
    g+=row("Reign",esc(n<1?"less than a year":"about "+n+(n===1?" year":" years")),esc(yLabel(reign[0])+" – "+yLabel(reign[1])));}
  const hasLoc=isFinite(v.lat)&&isFinite(v.lng)&&window.L;
  let h='<section class="ctx-box" aria-label="In context"><h3 class="fp-h">In context</h3>'+
    (hasLoc?'<div class="ctx-top"><dl class="ctx-grid">'+g+'</dl><div class="ctx-map" id="ctxMap" data-lat="'+v.lat+'" data-lng="'+v.lng+'" data-c="'+esc((er&&er.color)||"#23408E")+'" role="img" aria-label="'+esc(v.p||v.t)+'"></div></div>':'<dl class="ctx-grid">'+g+'</dl>');
  if(dyn&&dyn.start!=null&&dyn.end>dyn.start&&!v.nd){   // where this entry falls in its kingdom's span
    const kin=(dyn.kingIds||[]).map(id=>HV.eventById(id)).filter(x=>x&&x.c==="state"&&isFinite(x.y)).sort((a,b)=>a.y-b.y);
    const at=Math.max(0,Math.min(1,(v.y-dyn.start)/(dyn.end-dyn.start)));
    h+='<div class="ctx-span" style="--dc:'+esc(dyn.color||"#142B63")+'"><div class="ctx-track">'+
      kin.map(x=>'<i style="left:'+(Math.max(0,Math.min(1,(x.y-dyn.start)/(dyn.end-dyn.start)))*100).toFixed(2)+'%"></i>').join("")+
      '<b style="left:'+(at*100).toFixed(2)+'%" title="'+esc(v.d)+'"></b></div></div>';
    const i=kin.findIndex(x=>x.id===v.id), prev=i>0?kin[i-1]:null, next=i>=0&&i<kin.length-1?kin[i+1]:null;
    if(prev||next)h+='<div class="ctx-nb">'+
      (prev?'<button type="button" class="ctx-link ctx-prev" data-tev="'+esc(prev.id)+'"><small>Earlier in this kingdom</small>'+esc(prev.t)+'</button>':'<span></span>')+
      (next?'<button type="button" class="ctx-link ctx-next" data-tev="'+esc(next.id)+'"><small>Later in this kingdom</small>'+esc(next.t)+'</button>':'')+'</div>';
  }
  const others=D.filter(d=>d!==dyn&&d.start!=null&&v.y>=d.start&&v.y<=d.end);
  const world=(window.WORLD||[]).map(r=>({r,p:r.periods.find(p=>v.y>=p[1]&&v.y<p[2])})).filter(x=>x.p);
  if((others.length||world.length)&&!v.nd){
    h+='<div class="ctx-same"><h4>At the same time</h4>';
    if(others.length)h+='<p><span class="ctx-k">In Iran and its neighbours</span> '+others.map(d=>'<button type="button" class="ctx-chip" data-kd="'+esc(d.id)+'" style="--dc:'+esc(d.color||"#142B63")+'">'+esc(d.name)+'</button>').join("")+'</p>';
    if(world.length)h+='<p><span class="ctx-k">Elsewhere in the world</span> '+world.map(x=>'<span class="ctx-w"><i style="background:'+esc(x.r.color)+'"></i>'+esc(x.p[0])+' <em>'+esc(x.r.label)+'</em></span>').join("")+'</p>';
    h+='<button type="button" class="btn ctx-year" data-year="'+v.y+'">See this year across Iran and the world</button></div>';
  }
  return h+'</section>';
}
function render(){
  const v=HV.eventById(curId); if(!v){close();return;}
  setFrieze(v.e);
  const er=HV.eraById(v.e), hero=heroOf(v), can=HV.canEdit(v);
  const tags='<span class="tag">'+esc(HV.CATS[v.c].name)+'</span>'+
    (v.un?'<span class="tag unesco">'+esc(v.un)+'</span>':'')+
    (v.db?'<span class="tag debated">Date or interpretation debated</span>':'');
  let h='';
  h+='<div class="fp-bar"><button class="fp-back" id="fpBack">‹ Back</button>'+
     '<span class="fp-crumb">'+esc(er?HV.eraShort(er.name):"")+'</span><div class="fp-actions">'+
     (can?'<button class="btn" id="fpEdit">'+(editing?"✓ Done editing":"✎ Edit article")+'</button>':'')+
     '<button class="fp-x" id="fpClose" aria-label="Close">×</button></div></div>';
  h+='<div class="fp-scroll"><article class="fp-doc">';
  h+='<header class="fp-hero'+(hero?"":" nohero")+'"><div class="fp-hero-in">'+
     (er?'<span class="panel-era" style="background:'+er.color+'">'+esc(HV.eraShort(er.name))+'</span>':'')+
     '<div class="fp-date">'+esc(v.d)+'</div><h1>'+esc(v.t)+'</h1>'+
     (v.p?'<div class="fp-place">'+esc(v.p)+'</div>':'')+'<div class="tags">'+tags+'</div></div></header>';
  if(hero&&(hero.credit||hero.file))h+='<p class="fp-credit">'+esc(hero.credit||"")+(hero.credit&&hero.file&&!/Wikimedia Commons|ویکی‌انبار/.test(hero.credit)?' — via Wikimedia Commons':'')+(window.hvCredit?hvCredit(hero.file):"")+'</p>';
  h+='<p class="fp-lead">'+esc(v.x)+'</p>';
  if(!hero&&!editing){h+=dynFallback(v);}
  if(!editing)h+=contextBox(v);
  if(editing){
    h+='<div class="fp-toolbar" id="fpTools">'+
       '<button data-cmd="formatBlock" data-val="h2" title="Heading">H</button>'+
       '<button data-cmd="bold" title="Bold"><b>B</b></button>'+
       '<button data-cmd="italic" title="Italic"><i>I</i></button>'+
       '<button data-cmd="insertUnorderedList" title="Bullet list">•</button>'+
       '<button data-cmd="insertOrderedList" title="Numbered list">1.</button>'+
       '<button data-cmd="formatBlock" data-val="blockquote" title="Quote">❝</button>'+
       '<span class="fp-tsep"></span>'+
       '<input id="fpUrl" placeholder="https://… (for link / image)">'+
       '<button data-link="1" title="Make link">🔗</button>'+
       '<button data-image="1" title="Insert image">🖼</button></div>';
    h+='<div class="fp-edit" id="fpArticle" contenteditable="true">'+articleHTML(v)+'</div>';
    h+='<h3 class="fp-h">Gallery</h3><div id="fpGalEdit" class="fp-gal-edit"></div>'+
       '<div class="fp-add"><input id="fpGalUrl" placeholder="Image URL or File:Name.jpg"><input id="fpGalCr" placeholder="credit (optional)"><button class="btn" id="fpGalAdd">Add image</button></div>';
    h+='<h3 class="fp-h">References</h3><div id="fpRefEdit" class="fp-ref-edit"></div>'+
       '<div class="fp-add"><input id="fpRefLabel" placeholder="Source label"><input id="fpRefUrl" placeholder="https://…"><button class="btn" id="fpRefAdd">Add reference</button></div>';
    h+='<div class="fp-savebar"><button class="btn primary" id="fpSave">Save article</button><button class="btn" id="fpCancel">Cancel</button></div>';
  }else{
    h+='<div class="fp-article">'+articleHTML(v)+'</div>';
    const gal=(v.gallery||[]).filter(g=>g!==hero);
    if(gal.length){h+='<h3 class="fp-h">Photo archive</h3><div class="fp-gallery">'+gal.map(g=>
      '<figure><img loading="lazy" src="'+esc(imgSrc(g,600))+'" data-full="'+esc(imgSrc(g,1600))+'" alt="'+esc(g.alt||v.t)+'">'+'<figcaption>'+esc(g.credit||"")+(window.hvCredit?hvCredit(g.file):"")+'</figcaption>'+'</figure>').join("")+'</div>';}
    if(v.refs&&v.refs.length)h+=refList(v.refs);
    const tps=HV.topicsFor?HV.topicsFor(v):[];
    if(tps.length){h+='<h3 class="fp-h">Places &amp; themes</h3><div class="related">'+tps.map(t=>
      '<button class="rel-chip topic-chip" data-topic="'+esc(t.id)+'"><i style="background:'+(t.color||"#142B63")+'"></i><span>'+esc(t.name)+'</span></button>').join("")+'</div>';}
    const rel=(v.related||[]).map(id=>HV.eventById(id)).filter(Boolean);
    if(rel.length){h+='<h3 class="fp-h">Related</h3><div class="related">'+rel.map(r=>
      '<button class="rel-chip" data-rel="'+esc(r.id)+'"><i style="background:'+HV.CATS[r.c].color+'"></i><span>'+esc(r.t)+'</span></button>').join("")+'</div>';}
    h+='<div class="fp-savebar"><button class="btn primary" id="fpMap">View on the map ↗</button>'+citeBar(v.t)+'</div>';
  }
  h+='</article></div>';
  root.innerHTML=h;

  const heroEl=root.querySelector(".fp-hero");
  if(hero&&heroEl){
    heroEl.style.backgroundImage="linear-gradient(to top,rgba(0,0,0,.78),rgba(0,0,0,.15)),url('"+imgSrc(hero,1600).replace(/'/g,"%27")+"')";
  }else if(heroEl){
    // No photograph yet: give the header an intentional era-coloured wash instead of flat grey.
    const c=(er&&er.color)||"#3a3a3a";
    heroEl.style.backgroundImage="linear-gradient(140deg,"+c+",color-mix(in srgb,"+c+" 45%,#000))";
  }

  root.querySelector("#fpBack").onclick=close;
  root.querySelector("#fpClose").onclick=close;
  const editBtn=root.querySelector("#fpEdit");
  if(editBtn)editBtn.onclick=()=>{ if(editing){doSave();} else {editing=true;wGallery=((v.gallery&&v.gallery.slice())||(v.img&&v.img.slice())||[]);wRefs=(v.refs?v.refs.slice():[]);render();} };

  if(editing) wireEditor(v); else {wireReader(); wireCites();
    root.querySelectorAll(".ctx-box [data-tev]").forEach(b=>b.onclick=()=>open(b.dataset.tev));
    root.querySelectorAll(".ctx-box [data-kd]").forEach(b=>b.onclick=()=>openKingdom(b.dataset.kd));
    root.querySelectorAll(".ctx-box [data-year]").forEach(b=>b.onclick=()=>openYear(+b.dataset.year));
    miniMap(root.querySelector("#ctxMap"));}
}

/* No picture of the entry itself: show one for its dynasty (a monument, coin or map), clearly labelled. */
function dynFallback(v){
  const dyn=(HV.DYNASTIES||[]).find(d=>(d.kingIds||[]).indexOf(v.id)>=0); if(!dyn)return "";
  const fa=window.HV_LANG==="fa";
  let file=null,what="";
  if(dyn.pic&&dyn.pic.file){file=dyn.pic.file;what=dyn.pic.credit||"";}
  else if(dyn.coins&&dyn.coins.length){file=dyn.coins[0];what=fa?"سکه‌ای از "+dyn.name:"A coin of the "+dyn.name;}
  else if(dyn.map){file=dyn.map;what=fa?"نقشهٔ "+dyn.name:"Map of the "+dyn.name;}
  if(!file)return "";
  const note=fa?"تصویری از خود این مدخل در دست نیست؛ این تصویر از روزگار "+dyn.name+" است.":"No picture of this entry itself is known; this one is from the "+dyn.name+".";
  return '<figure class="fp-dynpic"><img loading="lazy" src="'+esc(HV.commonsImg(file,900))+'" data-full="'+esc(HV.commonsImg(file,1800))+'" alt="'+esc(what)+'">'+
    '<figcaption><span class="fp-dynnote">'+esc(note)+'</span> '+esc(what)+(window.hvCredit?hvCredit(file):"")+'</figcaption></figure>';
}

/* A small locator map in the "In context" box: where the entry lies on the plateau and around it. */
let ctxMapObj=null;
function miniMap(el){
  if(ctxMapObj){try{ctxMapObj.remove();}catch(e){} ctxMapObj=null;}
  if(!el||!window.L)return;
  const ll=[+el.dataset.lat,+el.dataset.lng];
  const m=L.map(el,{zoomControl:true,scrollWheelZoom:false,attributionControl:true,worldCopyJump:false}).setView(ll,5);
  L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}",
    {maxZoom:12,attribution:'&copy; Esri'}).addTo(m);
  L.circleMarker(ll,{radius:11,color:el.dataset.c,weight:2,fillOpacity:.15,interactive:false}).addTo(m);
  L.circleMarker(ll,{radius:5,color:"#fff",weight:2,fillColor:el.dataset.c,fillOpacity:1,interactive:false}).addTo(m);
  m.attributionControl.setPrefix(false);
  ctxMapObj=m; setTimeout(()=>m.invalidateSize(),60);
}

function wireReader(){
  root.querySelectorAll(".rel-chip[data-rel]").forEach(c=>c.onclick=()=>{const id=c.dataset.rel;close();HV.selectEvent(id);});
  root.querySelectorAll(".topic-chip").forEach(c=>c.onclick=()=>openTopic(c.dataset.topic));
  const m=root.querySelector("#fpMap"); if(m)m.onclick=()=>{const id=curId;close();HV.selectEvent(id);};
  root.querySelectorAll(".fp-gallery img,.fp-dynpic img").forEach(img=>img.addEventListener("click",()=>{
    const fig=img.closest("figure"), cap=fig&&fig.querySelector("figcaption");
    openLightbox(img.getAttribute("data-full")||img.src, img.alt, cap?cap.innerHTML:"");
  }));
}

/* ---- photo-archive lightbox ---- */
let lightbox=null;
function openLightbox(src,alt,cap){
  if(!lightbox){
    lightbox=document.createElement("div");
    lightbox.className="fp-lightbox";
    lightbox.innerHTML='<button class="fp-lb-x" aria-label="Close">×</button><img alt=""><div class="fp-lb-cap"></div>';
    document.body.appendChild(lightbox);
    lightbox.addEventListener("click",e=>{ if(e.target===lightbox||e.target.classList.contains("fp-lb-x"))closeLightbox(); });
  }
  lightbox.querySelector("img").src=src;
  lightbox.querySelector("img").alt=alt||"";
  lightbox.querySelector(".fp-lb-cap").innerHTML=cap||"";
  requestAnimationFrame(()=>lightbox.classList.add("show"));
}
function closeLightbox(){ if(lightbox)lightbox.classList.remove("show"); }
function lightboxOpen(){ return !!lightbox&&lightbox.classList.contains("show"); }

function wireEditor(v){
  const tools=root.querySelector("#fpTools"), ed=root.querySelector("#fpArticle");
  tools.querySelectorAll("button").forEach(b=>b.onmousedown=e=>{
    e.preventDefault();
    if(b.dataset.cmd){document.execCommand(b.dataset.cmd,false,b.dataset.val||null);ed.focus();}
    else if(b.dataset.link){const u=root.querySelector("#fpUrl").value.trim();if(u)document.execCommand("createLink",false,u);ed.focus();}
    else if(b.dataset.image){const u=root.querySelector("#fpUrl").value.trim();if(u)document.execCommand("insertImage",false,/^https?:/i.test(u)?u:HV.commonsImg(u.replace(/^File:/i,""),1000));ed.focus();}
  });
  renderGalEdit(); renderRefEdit();
  root.querySelector("#fpGalAdd").onclick=()=>{
    const url=root.querySelector("#fpGalUrl").value.trim(); if(!url)return;
    const im=/^https?:/i.test(url)?{src:url}:{file:url.replace(/^File:/i,"")};
    const cr=root.querySelector("#fpGalCr").value.trim(); if(cr)im.credit=cr; im.alt=v.t;
    wGallery.push(im); root.querySelector("#fpGalUrl").value="";root.querySelector("#fpGalCr").value=""; renderGalEdit();
  };
  root.querySelector("#fpRefAdd").onclick=()=>{
    const label=root.querySelector("#fpRefLabel").value.trim(), url=root.querySelector("#fpRefUrl").value.trim();
    if(!label||!url)return; wRefs.push({label,url});
    root.querySelector("#fpRefLabel").value="";root.querySelector("#fpRefUrl").value=""; renderRefEdit();
  };
  root.querySelector("#fpSave").onclick=doSave;
  root.querySelector("#fpCancel").onclick=()=>{editing=false;render();};
}
function renderGalEdit(){
  const el=root.querySelector("#fpGalEdit"); if(!el)return;
  el.innerHTML=wGallery.length?wGallery.map((g,i)=>'<div class="fp-gal-item"><img src="'+esc(imgSrc(g,240))+'" alt=""><span>'+esc(g.credit||g.src||("File:"+g.file))+'</span><button data-rm="'+i+'">✕</button></div>').join(""):'<p class="fp-muted">No images yet.</p>';
  el.querySelectorAll("[data-rm]").forEach(b=>b.onclick=()=>{wGallery.splice(+b.dataset.rm,1);renderGalEdit();});
}
function renderRefEdit(){
  const el=root.querySelector("#fpRefEdit"); if(!el)return;
  el.innerHTML=wRefs.length?wRefs.map((r,i)=>'<div class="fp-ref-row"><span>'+esc(r.label)+'</span><button data-rm="'+i+'">✕</button></div>').join(""):'<p class="fp-muted">No references yet.</p>';
  el.querySelectorAll("[data-rm]").forEach(b=>b.onclick=()=>{wRefs.splice(+b.dataset.rm,1);renderRefEdit();});
}
function doSave(){
  const ed=root.querySelector("#fpArticle");
  const patch={article:ed?ed.innerHTML.trim():undefined, gallery:wGallery.slice(), refs:wRefs.slice()};
  HV.saveEventContent(curId,patch);
  editing=false; render(); HV.toast&&HV.toast("Article saved ✓");
}

document.addEventListener("keydown",e=>{
  if(e.key==="Escape"&&lightboxOpen()){closeLightbox();return;}
  if(!root.hidden&&e.key==="Escape"&&!editing)close();
});
window.addEventListener("hashchange",()=>{
  const yy=/(?:^|#)year=(-?\d+)/.exec(location.hash); if(yy){openYear(+yy[1]);return;}
  const tp=/(?:^|#)topic=([^&]+)/.exec(location.hash); if(tp&&topicById(tp[1])){openTopic(tp[1]);return;}
  const pp=/(?:^|#)people=([^&]+)/.exec(location.hash); if(pp){openPeople(pp[1]);return;}
  const k=/(?:^|#)kingdom=([^&]+)/.exec(location.hash); if(k&&HV.dynastyById&&HV.dynastyById(k[1])){openKingdom(k[1]);return;}
  const m=/(?:^|#)full=([^&]+)/.exec(location.hash); if(m&&HV.eventById(m[1]))open(m[1]);
});
/* when the enrichment arrives, redraw the open page so it gains its photos, text and references */
document.addEventListener("hv:enriched",()=>{
  if(root.hidden||editing)return;
  if(curId)render(); else if(curDyn)renderKingdom(); else if(curTopic)renderTopic(); else if(curYear!=null)renderYear();
});
/* a page linked directly (#full=, #kingdom=, …) opens once the enrichment is in */
(HV.enrichReady||Promise.resolve()).then(()=>{
  const yy=/(?:^|#)year=(-?\d+)/.exec(location.hash); if(yy){setTimeout(()=>openYear(+yy[1]),400);return;}
  const tp=/(?:^|#)topic=([^&]+)/.exec(location.hash); if(tp&&topicById(tp[1])){setTimeout(()=>openTopic(tp[1]),400);return;}
  const pp=/(?:^|#)people=([^&]+)/.exec(location.hash); if(pp){setTimeout(()=>openPeople(pp[1]),400);return;}
  const k=/(?:^|#)kingdom=([^&]+)/.exec(location.hash); if(k&&HV.dynastyById&&HV.dynastyById(k[1])){setTimeout(()=>openKingdom(k[1]),400);return;}
  const m=/(?:^|#)full=([^&]+)/.exec(location.hash); if(m&&HV.eventById(m[1]))setTimeout(()=>open(m[1]),400);
});
})();
