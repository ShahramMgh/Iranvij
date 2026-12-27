/* ============================================================
   histoviz — app logic
   Depends on: window.CATS, window.ERAS, window.EV (js/data.js), Leaflet + markercluster
   ============================================================ */
(function(){
"use strict";
const CATS=window.CATS, ERAS=window.ERAS, EV=window.EV;
const byId={}; EV.forEach(v=>byId[v.id]=v);
/* Enrichment (photos, article text, references, related links; js/enrich.js, ~1 MB) is loaded after the
   first render and merged into the events; HV.enrichReady resolves then (see the end of this file). */
const ENRICH_SRC="js/enrich.js?v=41";
function mergeEnrich(){const E=window.ENRICH||{};Object.keys(E).forEach(id=>{if(byId[id])Object.assign(byId[id],E[id]);});}
const enrichPreloaded=!!window.ENRICH; if(enrichPreloaded)mergeEnrich();
const HV=(window.HV=window.HV||{});   // shared API for the other view modules

const active=new Set(Object.keys(CATS));
const flags={unesco:false,debated:false};
let query="";
let activeEra=null, activeDynasty=null;   // (legacy, unused by the new navigator)
let activeFilter=null;    // unified navigator filter: {key,label,test,year,fit}
let yrFrom=-10000, yrTo=2010;   // period range from the time scroller (min/max ⇒ no bound)
let visibleOrder=[];      // ids in current display order
let activeId=null;

const $=s=>document.querySelector(s);
const tlScrollEl=$("#tlScroll");
function esc(s){return (s||"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));}

/* ---------- Auth: users & roles (client-side convenience layer, NOT real security) ---------- */
const AUKEY="hv-users", ASKEY="hv-session";
let users=[]; try{users=JSON.parse(localStorage.getItem(AUKEY)||"[]")||[];}catch(e){users=[];}
let session=null; try{session=localStorage.getItem(ASKEY)||null;}catch(e){}
function saveUsers(){try{localStorage.setItem(AUKEY,JSON.stringify(users));}catch(e){}}
function setSession(u){session=u;try{u?localStorage.setItem(ASKEY,u):localStorage.removeItem(ASKEY);}catch(e){}}
function currentUser(){return users.find(u=>u.username===session)||null;}
function isAdmin(){const u=currentUser();return !!u&&u.role==="admin";}
function isEditor(){return !!currentUser();}          // any signed-in user may add content
function canEdit(ev){if(!currentUser())return false;return isAdmin()||(!!ev&&ev.owner===session);} // admins edit all; users edit only their own
function adminCount(){return users.filter(u=>u.role==="admin").length;}
async function hashPass(pw,salt){
  salt=salt||(Math.random().toString(36).slice(2)+Math.random().toString(36).slice(2));
  const data=new TextEncoder().encode(salt+"::"+pw); let hex;
  if(typeof crypto!=="undefined"&&crypto.subtle){
    const buf=await crypto.subtle.digest("SHA-256",data);
    hex=[...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,"0")).join("");
  }else{let h=5381;for(let i=0;i<data.length;i++)h=((h*33)^data[i])>>>0;hex="x"+h.toString(16);}
  return {salt,hash:hex};
}
async function verifyPass(user,pw){const r=await hashPass(pw,user.salt);return r.hash===user.hash;}
function initials(un){return (un||"").trim().slice(0,2).toUpperCase();}
function refreshAuth(){
  const u=currentUser();
  const set=(id,hide)=>{const el=$(id);if(el)el.hidden=hide;};
  // buttons visibility
  set("#btnAdd",!isEditor());
  set("#btnUsers",!isAdmin());
  set("#btnSignIn",!!u);
  set("#btnSignOut",!u);
  // header user chip — shows initials avatar when signed in
  const chip=$("#userChip");
  if(chip){
    chip.hidden=!u;
    if(u){
      const av=chip.querySelector(".user-avatar");
      if(av){av.textContent=initials(u.username);}
      else{chip.innerHTML='<span class="user-avatar">'+esc(initials(u.username))+'</span>';}
      chip.title=u.username+" · "+(u.role==="admin"?"Admin":"User");
    }
  }
  // profile page: account sections, identity, admin section
  const cardUser=$("#profileCardUser"), cardGuest=$("#profileCardGuest"), cardAdmin=$("#profileCardAdmin");
  if(cardUser) cardUser.hidden=!u;
  if(cardGuest) cardGuest.hidden=!!u;
  if(cardAdmin) cardAdmin.hidden=!isAdmin();
  if(u){
    const av=$("#profileAvatar"), nm=$("#profileUserName"), rl=$("#profileUserRole");
    const bav=$("#profileBarAv");
    if(av) av.textContent=initials(u.username);
    if(bav){bav.hidden=false;bav.textContent=initials(u.username);}
    if(nm) nm.textContent=u.username;
    if(rl){rl.innerHTML=u.role==="admin"
      ?'<span class="role-badge admin">Admin</span>'
      :'<span class="role-badge user">Editor</span>';}
  } else {
    const bav=$("#profileBarAv"); if(bav) bav.hidden=true;
  }
}

/* ---------- Admin: user-added events (saved in localStorage) ---------- */
const UKEY="hv-user-events";
let userEvents=[]; try{userEvents=JSON.parse(localStorage.getItem(UKEY)||"[]")||[];}catch(e){userEvents=[];}
const userIds=new Set();
function applyUserEvents(){
  userIds.forEach(id=>{const i=EV.findIndex(v=>v.id===id);if(i>=0)EV.splice(i,1);delete byId[id];});
  userIds.clear();
  userEvents.forEach(v=>{EV.push(v);byId[v.id]=v;userIds.add(v.id);});
}
function persistUser(){try{localStorage.setItem(UKEY,JSON.stringify(userEvents));}catch(e){}}
function eraForYear(y){for(const er of ERAS){if(y>=er.start&&y<er.end)return er.id;}
  return y<ERAS[0].start?ERAS[0].id:ERAS[ERAS.length-1].id;}
applyUserEvents();

/* ---------- Overrides for curated (base/enrich) events ---------- */
let overrides={}; try{overrides=JSON.parse(localStorage.getItem("hv-overrides")||"{}")||{};}catch(e){overrides={};}
function saveOverrides(){try{localStorage.setItem("hv-overrides",JSON.stringify(overrides));}catch(e){}}
function applyOverrides(){Object.keys(overrides).forEach(id=>{if(byId[id])Object.assign(byId[id],overrides[id]);});}
applyOverrides();
// Persist rich content (article HTML, gallery, refs, …) for any event; routes to userEvents or overrides.
function saveEventContent(id,patch){
  const ev=byId[id]; if(!ev)return false;
  if(userIds.has(id)){const i=userEvents.findIndex(u=>u.id===id);if(i>=0){Object.assign(userEvents[i],patch);persistUser();}}
  else{overrides[id]=Object.assign(overrides[id]||{},patch);saveOverrides();}
  Object.assign(ev,patch); render(); return true;
}

/* ---------- Theme (switching handled by js/theme.js; here we only react) ---------- */
function effDark(){
  const t=document.documentElement.getAttribute("data-theme");
  if(t==="dark")return true;
  if(t==="light"||t==="parchment")return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}
function effParchment(){return document.documentElement.getAttribute("data-theme")==="parchment";}

/* ---------- Ribbon ---------- */
const ERA_ICON={pal:"🦴",epi:"🏹",neo:"🌾",chal:"🏺",bronze:"⚒️",iron:"🗡️",ach:"👑",hel:"⚔️",par:"🐎",sas:"🔥",later:"🕌"};
function eraShort(nm){return nm.split(":")[0].replace(" (Arsacid) Empire","").replace(" Empire","").replace("Achaemenid Persia","Achaemenid").replace("Alexander & the Seleucids","Seleucid");}
const ribbon=$("#ribbon");
const TOTAL=ERAS[ERAS.length-1].end-ERAS[0].start;
ERAS.forEach(er=>{
  const count=EV.filter(v=>v.e===er.id).length;
  const b=document.createElement("button");
  b.type="button"; b.style.setProperty("--erc",er.color); b.dataset.era=er.id;
  b.dataset.frac=((er.end-er.start)/TOTAL).toString();
  b.title=er.name+" ("+er.span+") · "+count+" events";
  b.setAttribute("aria-label","Jump to "+er.name+", "+count+" events");
  b.innerHTML='<span class="era-yrs">'+esc(er.short||er.span.replace(/c\. /g,""))+'</span>'+
    '<span class="era-name">'+esc(eraShort(er.name))+'</span>';
  b.addEventListener("click",()=>{
    // Toggle: click an era to filter to it; click it again to show every era.
    activeEra=(activeEra===er.id)?null:er.id;
    // Reflect the selection in the rail
    [...ribbon.children].forEach(x=>x.setAttribute("aria-current",(activeEra&&x===b)?"true":"false"));
    render();                                   // re-filter the timeline + map markers
    if(activeEra){
      const g=document.getElementById("tlera-"+er.id);
      if(g)$("#tlScroll").scrollTo({left:g.offsetLeft-8,behavior:"smooth"});
      const pts=EV.filter(v=>v.e===er.id&&isFinite(v.lat)&&isFinite(v.lng)).map(v=>[v.lat,v.lng]);
      if(pts.length){try{map.fitBounds(pts,fitOpts(45,7));}catch(e){}}
      const yr=ERA_YEAR[er.id];                  // show this era's political map
      if(yr!==undefined)loadPolitical(yr);
      toast("Filtered to "+eraShort(er.name)+" — click it again to show all");
    }else{
      map.setView(HOME_CENTER,HOME_ZOOM);
      toast("Showing all eras");
    }
  });
  ribbon.appendChild(b);
});
function setScale(trueScale){
  ribbon.classList.toggle("true",trueScale);
  [...ribbon.children].forEach(b=>{
    const f=parseFloat(b.dataset.frac);
    b.style.flex=trueScale?"0 0 calc("+(f*100)+"% - 2px)":"1 1 0";
    b.classList.toggle("narrow",trueScale&&f<0.06);
  });
  $("#btnTrue").setAttribute("aria-pressed",trueScale);
  $("#btnEven").setAttribute("aria-pressed",!trueScale);
  $("#ribbonNote").textContent=trueScale
    ?"True scale: the Palaeolithic alone fills over 80% of the bar. Everything from the first writing (c. 3100 BCE) to 651 CE takes under 4%."
    :"Each era gets equal space here. Switch to true scale to see how thin recorded history is.";
}
$("#btnTrue").onclick=()=>setScale(true);
$("#btnEven").onclick=()=>setScale(false);

/* ---------- Dynasties navigator (left panel) ---------- */
const DYN=window.DYNASTIES||[];
const dynById=id=>DYN.find(d=>d.id===id);
const PEOPLES=window.PEOPLES||[], PEOPLE_GROUPS=window.PEOPLE_GROUPS||[];
const peopleById=id=>PEOPLES.find(p=>p.id===id);
const PPL_STATUS={living:"living",endangered:"endangered","extinct-language":"extinct lang.",historical:"ancient"};
const PRE_IRON=["pal","epi","neo","chal","bronze"];   // grouped into one "Pre-Iron Age" section
const PERIOD_ERAS=["iron","ach","hel","par","sas"];    // shown as individual periods (with a dynasty)
const yrLbl=y=>y<0?(Math.abs(y)+" BCE"):(y+" CE");

/* ---------- Hierarchical navigator: Section / Period → Dynasty → King ---------- */
(function buildTree(){
  const host=$("#navTree"); if(!host)return;
  const erById=id=>ERAS.find(e=>e.id===id);
  const eraSub=er=>esc(er.short||er.span.replace(/c\. /g,""));
  const count=test=>EV.filter(test).length;

  const kingLeaf=id=>{const k=byId[id]; if(!k)return"";
    return '<button type="button" class="tleaf" role="treeitem" data-ev="'+esc(id)+'" style="--dc:'+((CATS[k.c]&&CATS[k.c].color)||"#888")+'">'
      +'<span class="tleaf-dot"></span><span class="tname">'+esc(k.t.replace(/\s*\([^)]*\)\s*$/,""))+'</span>'
      +'<span class="tmeta">'+esc(k.d)+'</span></button>';};
  const dynNode=d=>{
    const kings=(d.kingIds||[]).map(id=>byId[id]).filter(Boolean);
    return '<div class="tnode dyn-node" data-key="dyn:'+esc(d.id)+'" style="--dc:'+d.color+'" role="treeitem">'
      +'<div class="trow dyn-row">'
      +(kings.length?'<button type="button" class="tcaret" aria-label="Expand">▸</button>':'<span class="tcaret empty"></span>')
      +'<span class="tbar"></span>'
      +'<button type="button" class="tlabel" data-filter-dyn="'+esc(d.id)+'"><span class="tname">'+esc(d.name)+'</span><span class="tmeta">'+esc(d.years)+'</span></button>'
      +'<button type="button" class="tpage" data-page="'+esc(d.id)+'" title="Open the '+esc(d.name)+' page" aria-label="Open dedicated page">⤢</button>'
      +'</div>'
      +(kings.length?'<div class="tchildren" role="group">'+kings.map(k=>kingLeaf(k.id)).join("")+'</div>':'')
      +'</div>';};
  const eraLeaf=er=>'<div class="tnode era-node" data-key="era:'+er.id+'" style="--ec:'+er.color+'" role="treeitem">'
      +'<div class="trow era-row"><span class="tcaret empty"></span>'
      +'<span class="tdot" style="background:'+er.color+'"></span>'
      +'<button type="button" class="tlabel" data-filter-era="'+er.id+'"><span class="tname">'+esc(eraShort(er.name))+'</span><span class="tmeta">'+eraSub(er)+'</span></button>'
      +'<span class="tcount">'+count(v=>v.e===er.id)+'</span></div></div>';
  const periodNode=er=>{
    const dyns=DYN.filter(d=>d.era===er.id);
    return '<div class="tnode era-node" data-key="era:'+er.id+'" style="--ec:'+er.color+'" role="treeitem">'
      +'<div class="trow era-row">'
      +(dyns.length?'<button type="button" class="tcaret" aria-label="Expand">▸</button>':'<span class="tcaret empty"></span>')
      +'<span class="tdot" style="background:'+er.color+'"></span>'
      +'<button type="button" class="tlabel" data-filter-era="'+er.id+'"><span class="tname">'+esc(eraShort(er.name))+'</span><span class="tmeta">'+eraSub(er)+'</span></button>'
      +'<span class="tcount">'+count(v=>v.e===er.id)+'</span></div>'
      +(dyns.length?'<div class="tchildren" role="group">'+dyns.map(dynNode).join("")+'</div>':'')+'</div>';};
  const sectionNode=(key,label,sub,cnt,secAttrs,childrenHTML)=>
      '<div class="tnode sec-node" data-key="'+esc(key)+'" role="treeitem">'
      +'<div class="trow sec-row"><button type="button" class="tcaret" aria-label="Expand">▸</button>'
      +'<button type="button" class="tlabel" data-filter-sec="1" data-sec-key="'+esc(key)+'" data-sec-label="'+esc(label)+'" '+secAttrs+'><span class="tname">'+esc(label)+'</span><span class="tmeta">'+esc(sub)+'</span></button>'
      +'<span class="tcount">'+cnt+'</span></div><div class="tchildren" role="group">'+childrenHTML+'</div></div>';

  let html="";
  // 1) Pre-Elam — deep prehistory before Elam (Palaeolithic → Chalcolithic)
  const PRE_ELAM=["pal","epi","neo","chal"];
  const preEras=PRE_ELAM.map(erById).filter(Boolean);
  html+=sectionNode("sec:preelam","Pre-Elam","deep prehistory · to 3200 BCE",
        count(v=>PRE_ELAM.indexOf(v.e)>=0),'data-sec-eras="'+PRE_ELAM.join(",")+'"',
        preEras.map(eraLeaf).join(""));
  // 2) Bronze Age & Elam — its own top-level category, carrying the Elamite dynasty and kings
  {const bz=erById("bronze"); if(bz)html+=periodNode(bz);}
  // 3) ancient periods, each carrying its dynasty
  PERIOD_ERAS.forEach(id=>{const er=erById(id); if(er)html+=periodNode(er);});
  // 3) the later dynasties, grouped into sections (no "Later heritage" umbrella)
  const later=DYN.filter(d=>d.era==="later");
  const groups=[]; later.forEach(d=>{if(groups.indexOf(d.group)<0)groups.push(d.group);});
  groups.forEach(g=>{
    const ds=later.filter(d=>d.group===g);
    const start=Math.min.apply(null,ds.map(d=>d.start)), end=Math.max.apply(null,ds.map(d=>d.end)), mid=Math.round((start+end)/2);
    html+=sectionNode("sec:"+g,g,yrLbl(start)+" – "+yrLbl(end),
          count(v=>v.c!=="museum"&&v.y>=start&&v.y<=end),
          'data-sec-range="'+start+","+end+'" data-sec-year="'+mid+'"',ds.map(dynNode).join(""));
  });
  // Revolts & uprisings — every entry of the "resistance" category, across all periods, in subsections
  {const RES=EV.filter(v=>v.c==="resistance").sort((a,b)=>a.y-b.y);
   const CONST_REV=["e1022","e1023","e1044"];   // Constitutional Revolution (Sattar Khan's entry is dated by his birth)
   const SUBS=[
     ["ancient","Against Assyria, the Great King and Alexander","672–327 BCE",v=>v.y<=-329],
     ["parsas","Under the Seleucids, Parthians and Sasanians","222 BCE – 451 CE",v=>v.y>-329&&v.y<640],
     ["caliphate","Resistance to the Caliphate","8th–9th century CE",v=>v.y>=640&&v.y<=900],
     ["constitution","The Constitutional Revolution","1905–1911",v=>CONST_REV.indexOf(v.id)>=0],
     ["modern","Popular risings of modern Iran","1709–1963",v=>v.y>900&&CONST_REV.indexOf(v.id)<0]];
   const subNode=(k,label,sub,evs)=>{const mid=evs[Math.floor(evs.length/2)].y;
     return '<div class="tnode grp-node res-sub" data-key="res:'+k+'" role="treeitem">'
      +'<div class="trow grp-row"><button type="button" class="tcaret" aria-label="Expand">▸</button><span class="tbar" style="background:'+CATS.resistance.color+'"></span>'
      +'<button type="button" class="tlabel" data-filter-sec="1" data-sec-key="res:'+k+'" data-sec-label="'+esc(label)+'" data-sec-ids="'+evs.map(v=>v.id).join(",")+'" data-sec-year="'+mid+'">'
      +'<span class="tname">'+esc(label)+'</span><span class="tmeta">'+esc(sub)+'</span></button>'
      +'<span class="tcount">'+evs.length+'</span></div><div class="tchildren" role="group">'+evs.map(v=>kingLeaf(v.id)).join("")+'</div></div>';};
   if(RES.length)html+=sectionNode("sec:resistance","Revolts & uprisings","from the Medes to 1963",RES.length,'data-sec-cat="resistance"',
     SUBS.map(([k,l,sub,t])=>{const evs=RES.filter(t);return evs.length?subNode(k,l,sub,evs):"";}).join(""));
  }
  // Cities, themes, inscriptions, people — topic pages (js/topics.js), pinned under Peoples & languages
  {const TP=window.TOPICS||[], TK=window.TOPIC_KINDS||[];
   if(TP.length){
    let inner='';
    TK.forEach(k=>{
      const ts=TP.filter(t=>t.kind===k.key); if(!ts.length)return;
      inner+='<div class="tnode grp-node" data-key="tpgrp:'+esc(k.key)+'" role="treeitem">'
        +'<div class="trow grp-row"><button type="button" class="tcaret" aria-label="Expand">▸</button><span class="tbar"></span>'
        +'<button type="button" class="tlabel" data-ppl-grp="1"><span class="tname">'+esc(k.label)+'</span><span class="tmeta">'+esc(k.sub||"")+'</span></button>'
        +'<span class="tcount">'+ts.length+'</span></div><div class="tchildren" role="group">'
        +ts.map(t=>'<button type="button" class="tleaf topic-leaf" role="treeitem" data-topic="'+esc(t.id)+'" style="--dc:'+(t.color||"#142B63")+'">'
          +'<span class="tleaf-dot"></span><span class="tname">'+esc(t.name)+'</span>'+(t.fa?'<span class="tmeta topic-fa-s" lang="fa">'+esc(t.fa)+'</span>':'')+'</button>').join("")
        +'</div></div>';
    });
    html='<div class="tnode sec-node topics-sec" data-key="sec:topics" role="treeitem">'
      +'<div class="trow sec-row"><button type="button" class="tcaret" aria-label="Expand">▸</button>'
      +'<button type="button" class="tlabel" data-ppl-sec="1"><span class="tname">Cities &amp; themes</span><span class="tmeta">places, ideas and inscriptions</span></button>'
      +'<span class="tcount">'+TP.length+'</span></div><div class="tchildren" role="group">'+inner+'</div></div>'+html;
   }}
  // Peoples & languages — a cross-cutting ethnolinguistic lens, pinned to the top of the navigator
  if(PEOPLES.length){
    const pstat=p=>{const s=PPL_STATUS[p.status]||p.status||"";
      const cls=(p.status==="endangered")?"st-endang":(p.status==="extinct-language")?"st-extinct":(p.status==="historical")?"st-anc":"st-living";
      return '<span class="tmeta ppl-st '+cls+'">'+esc(s)+'</span>';};
    const leaf=p=>'<button type="button" class="tleaf ppl-leaf" role="treeitem" data-people="'+esc(p.id)+'" style="--dc:'+(p.color||"#888")+'">'
      +'<span class="tleaf-dot"></span><span class="tname">'+esc(p.name)+'</span>'+pstat(p)+'</button>';
    let grpsHTML='<button type="button" class="tleaf ppl-about" role="treeitem" data-people="intro">'
      +'<span class="tleaf-dot"></span><span class="tname">About — one heritage, many branches</span></button>';
    PEOPLE_GROUPS.forEach(g=>{
      const ppls=(g.ids||[]).map(peopleById).filter(Boolean); if(!ppls.length)return;
      grpsHTML+='<div class="tnode grp-node" data-key="pplgrp:'+esc(g.key)+'" role="treeitem">'
        +'<div class="trow grp-row"><button type="button" class="tcaret" aria-label="Expand">▸</button>'
        +'<span class="tbar"></span>'
        +'<button type="button" class="tlabel" data-ppl-grp="1"><span class="tname">'+esc(g.label)+'</span><span class="tmeta">'+esc(g.sub||"")+'</span></button>'
        +'</div><div class="tchildren" role="group">'+ppls.map(leaf).join("")+'</div></div>';
    });
    const pplSection='<div class="tnode sec-node peoples-sec" data-key="sec:peoples" role="treeitem">'
      +'<div class="trow sec-row"><button type="button" class="tcaret" aria-label="Expand">▸</button>'
      +'<button type="button" class="tlabel" data-ppl-sec="1"><span class="tname">Peoples &amp; languages</span><span class="tmeta">ethnolinguistic groups · all Iranian</span></button>'
      +'<span class="tcount">'+PEOPLES.length+'</span></div>'
      +'<div class="tchildren" role="group">'+grpsHTML+'</div></div>';
    html = pplSection + html;
  }
  host.innerHTML=html;

  host.querySelectorAll(".tcaret").forEach(c=>{ if(c.classList.contains("empty"))return;
    c.addEventListener("click",e=>{e.stopPropagation();c.closest(".tnode").classList.toggle("open");});});
  host.querySelectorAll("[data-filter-era]").forEach(b=>b.addEventListener("click",()=>{
    const n=b.closest(".tnode"); if(n&&n.querySelector(".tchildren"))n.classList.add("open"); filterEra(b.dataset.filterEra);}));
  host.querySelectorAll("[data-filter-dyn]").forEach(b=>b.addEventListener("click",()=>{
    const n=b.closest(".tnode"); if(n&&n.querySelector(".tchildren"))n.classList.add("open"); filterDynasty(dynById(b.dataset.filterDyn));}));
  host.querySelectorAll("[data-filter-sec]").forEach(b=>b.addEventListener("click",()=>{
    const n=b.closest(".tnode"); if(n)n.classList.add("open");
    const key=b.dataset.secKey,label=b.dataset.secLabel,year=b.dataset.secYear?+b.dataset.secYear:undefined;
    if(b.dataset.secIds){const ids=b.dataset.secIds.split(",");const test=v=>ids.indexOf(v.id)>=0;applyFilter({key,label,test,year,fit:ptsForTest(test)});}
    else if(b.dataset.secCat)filterCat(key,label,b.dataset.secCat,year);
    else if(b.dataset.secEras)filterEraSet(key,label,b.dataset.secEras.split(","),year);
    else{const r=(b.dataset.secRange||"").split(",");filterRange(key,label,+r[0],+r[1],year);}}));
  host.querySelectorAll("[data-page]").forEach(b=>b.addEventListener("click",e=>{
    e.stopPropagation(); if(HV.openKingdom)HV.openKingdom(b.dataset.page);}));
  host.querySelectorAll("[data-ev]").forEach(b=>b.addEventListener("click",()=>selectEvent(b.dataset.ev)));
  host.querySelectorAll("[data-ppl-sec],[data-ppl-grp]").forEach(b=>b.addEventListener("click",e=>{
    e.stopPropagation(); const n=b.closest(".tnode"); if(n)n.classList.toggle("open");}));
  host.querySelectorAll("[data-people]").forEach(b=>b.addEventListener("click",e=>{
    e.stopPropagation(); if(HV.openPeople)HV.openPeople(b.dataset.people);}));
  host.querySelectorAll("[data-topic]").forEach(b=>b.addEventListener("click",e=>{
    e.stopPropagation(); if(HV.openTopic)HV.openTopic(b.dataset.topic);}));
})();

function highlightTree(){
  const host=$("#navTree"); if(!host)return;
  host.querySelectorAll(".tnode").forEach(n=>n.classList.toggle("active",!!activeFilter&&n.dataset.key===activeFilter.key));
  /* what the map is filtered to, on the map itself; tapping it shows everything again */
  let chip=document.getElementById("activeChip");
  if(!chip){const o=document.querySelector(".map-overlay"); if(!o)return;
    chip=document.createElement("button"); chip.type="button"; chip.id="activeChip"; chip.className="active-chip";
    chip.innerHTML='<span class="ac-l"></span><span class="ac-x" aria-hidden="true">×</span>';
    chip.addEventListener("click",()=>{if(activeFilter)applyFilter(activeFilter);}); o.appendChild(chip);}
  chip.hidden=!activeFilter;
  if(activeFilter){chip.querySelector(".ac-l").textContent=activeFilter.label; chip.title=chip.ariaLabel=activeFilter.label+" — show all";}
}
/* fitting the map to markers keeps them clear of the controls floating over it (on phones the search bar spans the map) */
function fitOpts(pad,maxZoom){
  const M=document.getElementById("map").getBoundingClientRect(), o=document.querySelector(".map-overlay"), mp=document.querySelector(".map-panel");
  let top=pad,bottom=pad;
  if(o&&o.offsetParent){const r=o.getBoundingClientRect(); if(r.width>M.width*.6)top=Math.max(pad,r.bottom-M.top+12);}
  if(mp&&mp.offsetParent){const r=mp.getBoundingClientRect(); if(r.top>M.top+M.height/2)bottom=Math.max(pad,M.bottom-r.top+12);}
  return {paddingTopLeft:[pad,top],paddingBottomRight:[pad,bottom],maxZoom,animate:true};
}
function ptsForTest(test){return EV.filter(v=>test(v)&&isFinite(v.lat)&&isFinite(v.lng)).map(v=>[v.lat,v.lng]);}
function scrollTimelineToFirstMatch(){
  const first=EV.filter(v=>{const er=ERAS.find(e=>e.id===v.e);return er&&matches(v,er);}).sort((a,b)=>a.y-b.y)[0];
  if(first){const g=document.getElementById("tlera-"+first.e); if(g)$("#tlScroll").scrollTo({left:g.offsetLeft-8,behavior:"smooth"});}
}
function applyFilter(f){
  if(activeFilter&&f&&activeFilter.key===f.key)activeFilter=null; else activeFilter=f;
  highlightTree(); render();
  if(activeFilter){
    scrollTimelineToFirstMatch();
    if(activeFilter.fit&&activeFilter.fit.length){try{map.fitBounds(activeFilter.fit,fitOpts(45,7));}catch(e){}}
    else map.setView(HOME_CENTER,HOME_ZOOM);
    if(activeFilter.year!==undefined&&activeFilter.year!==null)loadPolitical(activeFilter.year);
    // the label on the map (activeChip) shows the filter and clears it
  }else{ map.setView(HOME_CENTER,HOME_ZOOM); toast("Showing all periods"); }
}
function filterEra(id){const er=ERAS.find(e=>e.id===id); if(!er)return;
  const test=v=>v.e===id;
  applyFilter({key:"era:"+id,label:eraShort(er.name),test,year:ERA_YEAR[id],fit:ptsForTest(test)});}
function filterDynasty(d){if(!d)return;
  // this dynasty's own entries (rulers, and what dynasties.js assigns to it), not everything else from the same years
  const own=window.HV_dynastyOf, test=v=>v.c!=="museum"&&((d.kingIds&&d.kingIds.indexOf(v.id)>=0)||(own&&own(v)===d.id));
  applyFilter({key:"dyn:"+d.id,label:d.name,test,year:d.eraYear,fit:ptsForTest(test)});}
function filterEraSet(key,label,eras,year){
  const test=v=>eras.indexOf(v.e)>=0;
  applyFilter({key,label,test,year,fit:ptsForTest(test)});}
function filterCat(key,label,cat,year){
  const test=v=>v.c===cat;
  applyFilter({key,label,test,year,fit:ptsForTest(test)});}
function filterRange(key,label,start,end,year){
  const test=v=>v.c!=="museum"&&v.y>=start&&v.y<=end;
  applyFilter({key,label,test,year,fit:ptsForTest(test)});}

/* expand / collapse every node */
(function(){const b=$("#navExpandAll"); if(!b)return; let allOpen=false;
  b.addEventListener("click",()=>{allOpen=!allOpen;
    document.querySelectorAll("#navTree .tnode").forEach(n=>{ if(n.querySelector(".tchildren"))n.classList.toggle("open",allOpen); });
    b.setAttribute("aria-pressed",String(allOpen));
  });
})();
/* collapse / reopen the whole left panel */
(function(){const grid=document.querySelector(".dash-grid"),hide=$("#leftCollapse"),show=$("#leftReopen");
  if(!grid)return;
  function set(off){ grid.classList.toggle("left-off",off); if(show)show.hidden=!off; try{map&&map.invalidateSize();}catch(e){} }
  if(hide)hide.addEventListener("click",()=>set(true));
  if(show)show.addEventListener("click",()=>set(false));
})();
/* collapse / expand the bottom timeline */
(function(){const grid=document.querySelector(".dash-grid"),t=$("#tlToggle");
  if(!grid||!t)return;
  t.addEventListener("click",()=>{const off=!grid.classList.contains("tl-off");grid.classList.toggle("tl-off",off);
    t.textContent=off?"▴":"▾"; t.title=off?"Expand timeline":"Collapse timeline"; try{map&&map.invalidateSize();}catch(e){}});
})();
/* panels glide (CSS grid transition): keep the map filling its cell while they move, and once settled */
(function(){const grid=document.querySelector(".dash-grid"); if(!grid)return;
  let raf=0, moving=false;
  const tick=()=>{try{map&&map.invalidateSize({pan:false,animate:false});}catch(e){} if(moving)raf=requestAnimationFrame(tick);};
  grid.addEventListener("transitionstart",e=>{ if(e.target===grid&&/grid-template/.test(e.propertyName)&&!moving){moving=true;raf=requestAnimationFrame(tick);} });
  const end=e=>{ if(e.target===grid&&/grid-template/.test(e.propertyName)){moving=false;cancelAnimationFrame(raf);try{map&&map.invalidateSize({pan:false});}catch(_){}} };
  grid.addEventListener("transitionend",end); grid.addEventListener("transitioncancel",end);
})();

/* draggable section sizes — timeline height & left-panel width, persisted */
(function(){
  const grid=document.querySelector(".dash-grid"), root=document.body; if(!grid)return;
  const LSK="hv-dash-sizes"; let saved={}; try{saved=JSON.parse(localStorage.getItem(LSK)||"{}")||{};}catch(e){}
  if(saved.tl)root.style.setProperty("--tl-h",Math.max(90,Math.min(saved.tl,Math.round(window.innerHeight*0.75)))+"px");
  if(saved.left)root.style.setProperty("--left-w",Math.max(210,Math.min(saved.left,560))+"px");
  let raf=0; const fitMap=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{try{map&&map.invalidateSize({pan:false});}catch(e){}});};
  function drag(handle,key,cls,compute){
    if(!handle)return;
    handle.addEventListener("pointerdown",e=>{
      e.preventDefault(); try{handle.setPointerCapture(e.pointerId);}catch(_){}
      root.classList.add(cls); let val=null;
      const mv=ev=>{val=compute(ev);fitMap();};
      const up=()=>{root.classList.remove(cls);
        handle.removeEventListener("pointermove",mv); handle.removeEventListener("pointerup",up); window.removeEventListener("pointerup",up);
        if(val!=null){try{saved[key]=Math.round(val);localStorage.setItem(LSK,JSON.stringify(saved));}catch(e){}}
        fitMap();};
      handle.addEventListener("pointermove",mv); handle.addEventListener("pointerup",up); window.addEventListener("pointerup",up);
    });
  }
  drag($("#tlResizer"),"tl","resizing-row",ev=>{
    grid.classList.remove("tl-off");
    const h=Math.max(90,Math.min(Math.round(window.innerHeight*0.75), window.innerHeight-ev.clientY));
    root.style.setProperty("--tl-h",h+"px"); return h;
  });
  drag($("#leftResizer"),"left","resizing-col",ev=>{
    grid.classList.remove("left-off");
    const w=Math.max(210,Math.min(560, ev.clientX));
    root.style.setProperty("--left-w",w+"px"); return w;
  });
})();

/* focus the map + political layer on a dynasty (kingdom page → "Show on the map") */
/* narrow the period rail to [from,to] (and draw the political map for `year` if that layer is on) */
function showPeriod(from,to,year,opt){
  const a=$("#timeFrom"),b=$("#timeTo"); if(!a||!b)return;
  a.value=Math.max(+a.min,from); b.value=Math.min(+b.max,to); a.dispatchEvent(new Event("change"));
  if(opt&&opt.quiet)return;
  map.setView(HOME_CENTER,HOME_ZOOM);
  toast((from<0?Math.abs(from)+" BCE":from+" CE")+" – "+(to<0?Math.abs(to)+" BCE":to+" CE"));
}
/* world comparison strip on the timeline (js/world.js, drawn by js/timebands.js) */
(function(){
  const cb=$("#worldOn"); if(!cb)return;
  try{cb.checked=localStorage.getItem("hv-world")==="1";}catch(e){}
  cb.addEventListener("change",()=>{try{localStorage.setItem("hv-world",cb.checked?"1":"0");}catch(e){} window.HVBands&&window.HVBands.rebuild();});
})();
/* year snapshot button in the timeline header */
(function(){
  const head=document.querySelector(".tl-head"), tog=$("#tlToggle"); if(!head||!tog)return;
  const b=document.createElement("button"); b.type="button"; b.className="tl-yearbtn"; b.textContent="Year snapshot";
  b.title="Who ruled Iran — and what was happening elsewhere — in a chosen year";
  b.onclick=()=>{ const mid=(yrFrom>-10000||yrTo<2010)?Math.round((yrFrom+yrTo)/2):-500; HV.openYear&&HV.openYear(mid); };
  head.insertBefore(b,tog);
})();
function focusPlace(lat,lng,zoom,label){
  try{map.flyTo([lat,lng],zoom||8,{duration:1.1});}catch(e){}
  if(label)toast(label);
}
function focusDynasty(dyn){
  if(!dyn)return;
  const pts=(dyn.kingIds||[]).map(id=>byId[id]).filter(v=>v&&isFinite(v.lat)&&isFinite(v.lng)).map(v=>[v.lat,v.lng]);
  if(pts.length>1){try{map.fitBounds(pts,fitOpts(55,6));}catch(e){}}
  else if(pts.length===1){map.flyTo(pts[0],Math.max(map.getZoom(),5));}
  else{map.setView(HOME_CENTER,HOME_ZOOM);}
  if(dyn.eraYear!==undefined)loadPolitical(dyn.eraYear);
  toast(dyn.name+" — "+dyn.years);
}

/* ---------- Chips + flags ---------- */
const chips=$("#chips");
Object.entries(CATS).forEach(([k,v])=>{
  const b=document.createElement("button");
  b.type="button"; b.className="chip"; b.setAttribute("aria-pressed","true");
  b.innerHTML='<i style="background:'+v.color+'"></i>'+esc(v.name);
  b.onclick=()=>{active.has(k)?active.delete(k):active.add(k);b.setAttribute("aria-pressed",active.has(k));render();};
  chips.appendChild(b);
});
$("#fUnesco").onclick=e=>{flags.unesco=!flags.unesco;e.currentTarget.setAttribute("aria-pressed",flags.unesco);render();};
$("#fDebated").onclick=e=>{flags.debated=!flags.debated;e.currentTarget.setAttribute("aria-pressed",flags.debated);render();};
/* Search: forgiving of spelling variants and alternative names (js/search.js) */
const HS=window.HVSearch;
let qTerms=[];
const hayCache=new WeakMap();
function hayOf(v,er){
  const key=(v.t||"")+"|"+(v.x||"").length+"|"+(v.body?[].concat(v.body).join("").length:0); let c=hayCache.get(v);
  if(!c||c.key!==key){c={key,h:HS?HS.hay([v.t,v.p,v.x,v._en,v.body&&[].concat(v.body).join(" "),v.d,CATS[v.c].name,er&&er.name].join(" ")):""}; hayCache.set(v,c);}
  return c.h;
}
function setQuery(q){
  query=(q||"").trim().toLowerCase(); qTerms=HS&&query?HS.prep(query):[];
  renderSearchPages(); render();
}
/* pages whose name matches the query: cities, themes, kingdoms, peoples */
function renderSearchPages(){
  let box=$("#searchPages");
  if(!box){const inp=$("#search"); if(!inp)return; box=document.createElement("div"); box.id="searchPages"; box.className="search-pages"; inp.insertAdjacentElement("afterend",box);}
  if(!HS||query.length<2){box.hidden=true; box.innerHTML=""; return;}
  const out=[];
  const add=(kind,label,fa,go)=>{ if(out.length<6)out.push({kind,label,fa,go}); };
  const hit=(...names)=>HS.test(HS.hay(names.filter(Boolean).join(" ")),qTerms);
  (window.TOPICS||[]).forEach(t=>{ if(hit(t.name,t.fa,t.sub))add(({city:"City",theme:"Theme",inscription:"Inscription",people:"People",belief:"Belief"})[t.kind]||"Page",t.name,t.fa,()=>HV.openTopic&&HV.openTopic(t.id)); });
  DYN.forEach(d=>{ if(hit(d.name))add("Kingdom",d.name,"",()=>HV.openKingdom&&HV.openKingdom(d.id)); });
  PEOPLES.forEach(p=>{ if(hit(p.name,p.endonym,p.fa))add("People",p.name,"",()=>HV.openPeople&&HV.openPeople(p.id)); });
  if(!out.length){box.hidden=true; box.innerHTML=""; return;}
  box.innerHTML=out.map((o,i)=>'<button type="button" class="sp-item" data-i="'+i+'"><span class="sp-kind">'+esc(o.kind)+'</span><span class="sp-name">'+esc(o.label)+'</span>'+(o.fa?'<span class="sp-fa" lang="fa">'+esc(o.fa)+'</span>':'')+'</button>').join("");
  box.hidden=false;
  box.querySelectorAll(".sp-item").forEach(b=>b.onclick=()=>out[+b.dataset.i].go());
}
$("#search").addEventListener("input",e=>setQuery(e.target.value));

function matches(v,er){
  if(activeFilter && !activeFilter.test(v))return false;   // navigator filter (period / dynasty / section)
  if(yrFrom>-10000 && v.y<yrFrom)return false;   // period range (from handle at min = no lower bound)
  if(yrTo<2010 && v.y>yrTo)return false;         // (to handle at max = no upper bound)
  if(!active.has(v.c))return false;
  if(flags.unesco&&!v.un)return false;
  if(flags.debated&&!v.db)return false;
  if(query){
    if(HS){ if(!HS.test(hayOf(v,er),qTerms))return false; }
    else{ const hay=[v.t,v.p,v.x,v.d].join(" ").toLowerCase(); if(!hay.includes(query))return false; }
  }
  return true;
}

/* ---------- Map ---------- */
const HOME_CENTER=[33.5,50.5], HOME_ZOOM=5;
const map=L.map("map",{zoomControl:false,scrollWheelZoom:true,worldCopyJump:true}).setView(HOME_CENTER,HOME_ZOOM);

/* Base maps — no API key required, reliable and CORS-friendly (Esri World tiles).
   Terrain is the default; the single map-control panel switches to satellite. */
const terrainLayer=L.tileLayer(
  "https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}",
  {maxZoom:19,attribution:'Tiles &copy; <a href="https://www.esri.com/">Esri</a> — Esri, USGS, NOAA'});
const satelliteLayer=L.tileLayer(
  "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
  {maxZoom:19,attribution:'Imagery &copy; <a href="https://www.esri.com/">Esri</a> — Maxar, Earthstar Geographics'});
// place-name / border reference, shown only over the satellite view
const placeLabels=L.tileLayer(
  "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
  {maxZoom:19,pane:"overlayPane"});
terrainLayer.addTo(map);

/* One clean control panel (HTML overlay in .mapwrap): basemap · zoom · routes. */
function setBasemap(kind){
  const sat=kind==="satellite";
  if(sat){
    if(map.hasLayer(terrainLayer))map.removeLayer(terrainLayer);
    satelliteLayer.addTo(map); if(satelliteLayer.bringToBack)satelliteLayer.bringToBack();
    placeLabels.addTo(map);
  }else{
    if(map.hasLayer(satelliteLayer))map.removeLayer(satelliteLayer);
    if(map.hasLayer(placeLabels))map.removeLayer(placeLabels);
    terrainLayer.addTo(map); if(terrainLayer.bringToBack)terrainLayer.bringToBack();
  }
  const t=$("#mpTerrain"), s=$("#mpSatellite");
  if(t){t.classList.toggle("is-active",!sat);t.setAttribute("aria-pressed",String(!sat));}
  if(s){s.classList.toggle("is-active",sat);s.setAttribute("aria-pressed",String(sat));}
}
(function wireMapPanel(){
  const zi=$("#mpZoomIn"),zo=$("#mpZoomOut"),rs=$("#mpReset"),bt=$("#mpTerrain"),bs=$("#mpSatellite");
  if(zi)zi.onclick=()=>map.zoomIn();
  if(zo)zo.onclick=()=>map.zoomOut();
  if(rs){rs.onclick=resetAll; rs.title="Reset the view, filters and layout to defaults";}
  if(bt)bt.onclick=()=>setBasemap("terrain");
  if(bs)bs.onclick=()=>setBasemap("satellite");
})();
setTimeout(()=>map.invalidateSize(),150);

/* ---- Reset everything (view + filters + content + layout) to defaults ---- */
function resetAll(){
  // navigator filter + tree
  activeFilter=null; try{highlightTree();}catch(e){}
  document.querySelectorAll("#navTree .tnode.open").forEach(n=>n.classList.remove("open"));
  // category chips → all on
  active.clear(); Object.keys(CATS).forEach(k=>active.add(k));
  document.querySelectorAll("#chips .chip").forEach(b=>b.setAttribute("aria-pressed","true"));
  // quick-filter flags → off
  flags.unesco=false; flags.debated=false;
  const fu=$("#fUnesco"),fd=$("#fDebated");
  if(fu)fu.setAttribute("aria-pressed","false"); if(fd)fd.setAttribute("aria-pressed","false");
  // search
  query=""; qTerms=[]; const se=$("#search"); if(se)se.value=""; try{renderSearchPages();}catch(e){}
  // map overlays / toggles → off
  clusterOn=false; trailsOn=false;
  ["clusterOn","trailsOn","timeOn","worldOn"].forEach(id=>{const el=$("#"+id); if(el)el.checked=false;});
  try{localStorage.setItem("hv-world","0"); window.HVBands&&window.HVBands.rebuild();}catch(e){}
  document.querySelectorAll(".route-toggle").forEach(cb=>{cb.checked=false;
    const l=routeLayers[cb.dataset.route]; if(l&&map.hasLayer(l))map.removeLayer(l);});
  try{drawTrails([]);}catch(e){} clearPolit();
  // period range → full span (dispatch repaints the slider + re-renders)
  const a=$("#timeFrom"),b=$("#timeTo");
  if(a&&b){a.value=a.min; b.value=b.max; a.dispatchEvent(new Event("change"));}
  else{ yrFrom=-10000; yrTo=2010; }
  // layout → panel shown, timeline expanded, custom drag sizes cleared
  const grid=document.querySelector(".dash-grid"); if(grid)grid.classList.remove("left-off","tl-off");
  const lr=$("#leftReopen"); if(lr)lr.hidden=true;
  const tt=$("#tlToggle"); if(tt){tt.textContent="▾"; tt.title="Collapse timeline";}
  try{document.body.style.removeProperty("--tl-h"); document.body.style.removeProperty("--left-w");
    localStorage.removeItem("hv-dash-sizes");}catch(e){}
  // basemap, drawer, view
  setBasemap("terrain");
  try{closePanel();}catch(e){}
  map.setView(HOME_CENTER,HOME_ZOOM);
  render();
  setTimeout(()=>{try{map.invalidateSize();}catch(e){}},80);
  toast("Everything reset to defaults ✓");
}

function applyMapTheme(){                       // imagery basemaps carry no theme filter
  const el=document.getElementById("map"); if(el)el.classList.remove("map-dark","map-parchment");
}
applyMapTheme();

/* ---- Time-driven political map of the region (real historical borders) ----
   Borders come from the open historical-basemaps project (CC-BY-SA): one
   GeoJSON snapshot per key year. The slider picks the nearest snapshot; we
   render just the polities intersecting Southwest Asia and the plateau. */
const HB_YEARS=[-10000,-8000,-5000,-4000,-3000,-2000,-1500,-1000,-700,-500,-400,-323,-300,-200,-100,-1,100,200,300,400,500,600,700,800,900,1000,1100,1200,1279,1300,1400,1492,1500,1530,1600,1650,1700,1715,1783,1800,1815,1878,1880,1900,1914,1920,1930,1938,1945,1960,1994,2000,2010];
const ERA_YEAR={chal:-3000,bronze:-1250,iron:-650,ach:-500,hel:-300,par:-100,sas:400,later:1600};
const HB_CACHE={}, REGION=[22,8,80,48];   // [W,S,E,N]
const POLIT_PALETTE=["#23408E","#8A6212","#146F70","#8C3A2B","#5A4E86","#4E6A35","#7E4F25","#2F5670","#9C4326","#45447A","#135F63","#6B4E9E","#3C5A9A","#2A6E62"];
function hbSnap(y){let b=HB_YEARS[0];for(const s of HB_YEARS)if(Math.abs(s-y)<Math.abs(b-y))b=s;return b;}
function hbUrl(s){return "https://cdn.jsdelivr.net/gh/aourednik/historical-basemaps@master/geojson/world_"+(s<0?("bc"+(-s)):(""+s))+".geojson";}
function yearLabel(y){y=Math.round(+y);return y<0?((-y)+" BCE"):(y+" CE");}
function politColor(n){let h=0;for(let i=0;i<n.length;i++)h=(h*31+n.charCodeAt(i))>>>0;return POLIT_PALETTE[h%POLIT_PALETTE.length];}
function fbbox(g){const m=[Infinity,Infinity,-Infinity,-Infinity];(function scan(c){if(typeof c[0]==="number"){if(c[0]<m[0])m[0]=c[0];if(c[1]<m[1])m[1]=c[1];if(c[0]>m[2])m[2]=c[0];if(c[1]>m[3])m[3]=c[1];}else c.forEach(scan);})(g.coordinates||[]);return m;}
function inRegion(b){return b[0]<REGION[2]&&b[2]>REGION[0]&&b[1]<REGION[3]&&b[3]>REGION[1];}
let politLayer=null, politLabels=[], politReq=0, politYear=null;
function clearPolit(){ if(politLayer){map.removeLayer(politLayer);politLayer=null;} politLabels.forEach(l=>map.removeLayer(l)); politLabels=[]; }
async function fetchHB(s){ if(HB_CACHE[s])return HB_CACHE[s]; const r=await fetch(hbUrl(s)); const d=await r.json(); HB_CACHE[s]=d; return d; }
async function loadPolitical(year){
  const on=$("#timeOn"); if(on&&!on.checked){clearPolit();return;}
  const snap=hbSnap(year), my=++politReq; politYear=year;
  let d; try{d=await fetchHB(snap);}catch(e){return;}
  if(my!==politReq)return;                       // a newer request has started
  clearPolit();
  const feats=d.features.filter(f=>f&&f.geometry&&f.properties&&f.properties.NAME&&inRegion(fbbox(f.geometry)));
  politLayer=L.geoJSON({type:"FeatureCollection",features:feats},{
    style:f=>{const c=politColor(f.properties.NAME);return{color:c,weight:.8,opacity:.6,fillColor:c,fillOpacity:.22};},
    onEachFeature:(f,l)=>{l.bindTooltip(f.properties.NAME,{sticky:true,direction:"top",className:"hv-tip"});
      l.on("mouseover",()=>l.setStyle({fillOpacity:.62,weight:2}));
      l.on("mouseout",()=>{try{politLayer.resetStyle(l);}catch(e){}});
      l.on("click",()=>showPolity(f.properties));}
  }).addTo(map);
  if(politLayer.bringToBack)politLayer.bringToBack();
  feats.map(f=>{const b=fbbox(f.geometry);const w=Math.min(b[2],REGION[2])-Math.max(b[0],REGION[0]),h=Math.min(b[3],REGION[3])-Math.max(b[1],REGION[1]);
      return{f,area:w*h,cx:(Math.max(b[0],REGION[0])+Math.min(b[2],REGION[2]))/2,cy:(Math.max(b[1],REGION[1])+Math.min(b[3],REGION[3]))/2};})
    .filter(o=>o.area>9).sort((a,b)=>b.area-a.area).slice(0,9)
    .forEach(o=>{const m=L.marker([o.cy,o.cx],{interactive:false,keyboard:false,
      icon:L.divIcon({className:"polit-label",html:'<span>'+esc(o.f.properties.NAME)+'</span>'})}).addTo(map);politLabels.push(m);});
}
/* ---- descriptions & pages for the kingdoms shown on the political map ---- */
const POLITY_INFO=[
 {kw:["achaemenid"],name:"Achaemenid Empire",url:"https://en.wikipedia.org/wiki/Achaemenid_Empire",body:["The first Persian Empire (c. 550–330 BCE), founded by Cyrus the Great — the largest the world had yet seen, uniting the plateau with Mesopotamia, Egypt, Anatolia and Central Asia.","It was run through satrapies, the Royal Road, gold coinage and a multilingual bureaucracy, and fell to Alexander the Great in 330 BCE."]},
 {kw:["median","medes","media"],name:"Median Kingdom",url:"https://en.wikipedia.org/wiki/Medes",body:["The kingdom of the Medes (c. 700–550 BCE), Iranian-speakers of the north-western Zagros who, with Babylon, destroyed Assyria before being absorbed by their Persian kin under Cyrus."]},
 {kw:["elam"],name:"Elam",url:"https://en.wikipedia.org/wiki/Elam",body:["One of the oldest civilisations of Southwest Asia (c. 3200–540 BCE), joining lowland Susa to highland Anshan in Fars, and for millennia the great eastern rival of Mesopotamia."]},
 {kw:["parthia"],name:"Parthian Empire",url:"https://en.wikipedia.org/wiki/Parthian_Empire",body:["The Parthian (Arsacid) Empire (c. 247 BCE–224 CE), an Iranian dynasty from the north-east that mastered mounted archery, controlled the Silk Road, and held Rome at bay for centuries."]},
 {kw:["sasan"],name:"Sasanian Empire",url:"https://en.wikipedia.org/wiki/Sasanian_Empire",body:["The last pre-Islamic Persian empire (224–651 CE), a superpower rivalling Rome and Byzantium that gave Zoroastrianism an official, codified form before the Arab conquest."]},
 {kw:["seleucid"],name:"Seleucid Empire",url:"https://en.wikipedia.org/wiki/Seleucid_Empire",body:["The Hellenistic empire (312–63 BCE) of Alexander's general Seleucus, which planted Greek cities, coinage and art across Iran and Mesopotamia."]},
 {kw:["neo-assyria","assyria"],name:"Assyrian Empire",url:"https://en.wikipedia.org/wiki/Neo-Assyrian_Empire",body:["The Neo-Assyrian Empire (c. 911–609 BCE), the dominant military power of Southwest Asia, which repeatedly campaigned into the Zagros before falling to the Medes and Babylonians."]},
 {kw:["babylon"],name:"Babylonia",url:"https://en.wikipedia.org/wiki/Babylonia",body:["Babylonia of the lower Euphrates; its Neo-Babylonian empire (626–539 BCE) briefly ruled Southwest Asia before Cyrus the Great took the city in 539 BCE."]},
 {kw:["safavid"],name:"Safavid Empire",url:"https://en.wikipedia.org/wiki/Safavid_Iran",body:["The Safavid Empire (1501–1736) that reunified Iran, made Twelver Shi'ism the state religion, and raised the incomparable capital of Isfahan."]},
 {kw:["qajar"],name:"Qajar Iran",url:"https://en.wikipedia.org/wiki/Qajar_dynasty",body:["The Qajar dynasty (1789–1925), which made Tehran the capital and ruled Iran through an age of European pressure, lost territory, and the 1906 Constitutional Revolution."]},
 {kw:["afsharid","afshar"],name:"Afsharid Empire",url:"https://en.wikipedia.org/wiki/Afsharid_dynasty",body:["The empire of Nader Shah (1736–1796), the military genius who expelled invaders, seized the throne, and sacked Delhi in 1739."]},
 {kw:["zand"],name:"Zand Dynasty",url:"https://en.wikipedia.org/wiki/Zand_dynasty",body:["The Zand dynasty (1751–1794) of Karim Khan, who styled himself only 'regent' and gave Iran a rare interval of peace from Shiraz."]},
 {kw:["rashidun"],name:"Rashidun Caliphate",url:"https://en.wikipedia.org/wiki/Rashidun_Caliphate",body:["The first ('Rightly-Guided') caliphate (632–661 CE), under which Arab-Muslim armies conquered the Sasanian Empire."]},
 {kw:["umayyad"],name:"Umayyad Caliphate",url:"https://en.wikipedia.org/wiki/Umayyad_Caliphate",body:["The first great Islamic caliphate (661–750 CE), which absorbed the former Sasanian lands into a vast empire stretching from Spain to Central Asia."]},
 {kw:["abbasid"],name:"Abbasid Caliphate",url:"https://en.wikipedia.org/wiki/Abbasid_Caliphate",body:["The caliphate (750–1258 CE) whose Baghdad court — deeply shaped by Persian administration and scholars — presided over the Islamic Golden Age."]},
 {kw:["samanid"],name:"Samanid Empire",url:"https://en.wikipedia.org/wiki/Samanid_Empire",body:["A Persian dynasty (819–999) centred on Bukhara that led the renaissance of the New Persian language, nurturing Rudaki, Ferdowsi and Avicenna."]},
 {kw:["ghaznavid","ghazna"],name:"Ghaznavid Empire",url:"https://en.wikipedia.org/wiki/Ghaznavids",body:["A Turko-Persian empire (977–1186) based at Ghazni that carried Persianate court culture deep into India."]},
 {kw:["seljuk","seljuq"],name:"Seljuk Empire",url:"https://en.wikipedia.org/wiki/Seljuk_Empire",body:["The Great Seljuk Empire (1037–1194), a Turkic dynasty that ruled Iran and the lands to its west, patronising Persian administration and Sunni learning."]},
 {kw:["khwarazm","khwarezm","khwarizm"],name:"Khwarazmian Empire",url:"https://en.wikipedia.org/wiki/Khwarazmian_Empire",body:["A vast but short-lived empire (c. 1077–1231) of the east, destroyed by the Mongol invasion it provoked."]},
 {kw:["ilkhan"],name:"Ilkhanate",url:"https://en.wikipedia.org/wiki/Ilkhanate",body:["The Mongol state ruling Iran (1256–1335), founded by Hulagu Khan; its later khans converted to Islam and rebuilt Persian cultural life."]},
 {kw:["mongol"],name:"Mongol Empire",url:"https://en.wikipedia.org/wiki/Mongol_Empire",body:["The largest contiguous land empire in history, whose 13th-century conquests devastated and then reshaped Iran under the Ilkhans."]},
 {kw:["timurid","timur"],name:"Timurid Empire",url:"https://en.wikipedia.org/wiki/Timurid_Empire",body:["The empire of Timur (Tamerlane) and his heirs (1370–1507), an age of dazzling art and science centred on Samarkand and Herat."]},
 {kw:["ottoman"],name:"Ottoman Empire",url:"https://en.wikipedia.org/wiki/Ottoman_Empire",body:["The great Turkish empire of Anatolia and the Arab lands, for centuries the western rival of Safavid and Qajar Iran."]},
 {kw:["byzantine","eastern roman"],name:"Byzantine Empire",url:"https://en.wikipedia.org/wiki/Byzantine_Empire",body:["The Christian Eastern Roman Empire of Constantinople, locked in centuries of frontier war with Sasanian Iran."]},
 {kw:["roman"],name:"Roman Empire",url:"https://en.wikipedia.org/wiki/Roman_Empire",body:["Rome, the Mediterranean superpower whose eastern frontier met the Parthian and then Sasanian empires of Iran."]},
 {kw:["urartu","van"],name:"Urartu",url:"https://en.wikipedia.org/wiki/Urartu",body:["The Iron Age kingdom (9th–6th c. BCE) centred on Lake Van, which built fortresses across today's north-western Iran."]},
 {kw:["mannae","mannaea"],name:"Mannaea",url:"https://en.wikipedia.org/wiki/Mannaeans",body:["An Iron Age kingdom south of Lake Urmia, caught between Assyria, Urartu and the rising Medes."]},
 {kw:["scythia","saka","sacae"],name:"Scythians (Saka)",url:"https://en.wikipedia.org/wiki/Scythians",body:["Iranian-speaking horse nomads of the steppe whose confederations raided and traded with the settled empires of Iran."]},
 {kw:["bactria"],name:"Bactria",url:"https://en.wikipedia.org/wiki/Bactria",body:["The rich land of the middle Oxus — an Achaemenid satrapy and later a Greek kingdom, a crossroads between Iran, India and the steppe."]},
 {kw:["kushan"],name:"Kushan Empire",url:"https://en.wikipedia.org/wiki/Kushan_Empire",body:["A Central Asian empire (c. 30–375 CE) astride the routes between Iran, India and China, and a great patron of Buddhism."]},
 {kw:["hephthalite","white hun"],name:"Hephthalites",url:"https://en.wikipedia.org/wiki/Hephthalites",body:["The 'White Huns', steppe conquerors who humbled the Sasanians in the 5th century and dominated the north-east."]},
 {kw:["gandhara","gandhāra"],name:"Gandhāra",url:"https://en.wikipedia.org/wiki/Gandhara",body:["The region of the north-west Indian subcontinent, long tied to Iran — an Achaemenid satrapy and a famed crossroads of Greek, Indian and Iranian art."]},
 {kw:["persia","iran"],name:"Persia (Iran)",url:"https://en.wikipedia.org/wiki/History_of_Iran",body:["Persia — the heartland of the Iranian plateau, home across the ages to Elam, the Medes and Persians, and the long succession of empires that followed."]}
];
function polityInfo(name){const n=(name||"").toLowerCase();for(const e of POLITY_INFO){if(e.kw.some(k=>n.includes(k)))return e;}return null;}
function showPolity(props){
  const name=(props&&props.NAME)||"Unknown", info=polityInfo(name), yl=yearLabel(politYear);
  panel.classList.add("polity-mode");
  $("#panelEra").textContent="Political map"; $("#panelEra").style.background="var(--lapis)";
  let html='<div class="panel-date">Kingdoms &amp; powers · '+esc(yl)+'</div><h2>'+esc(info?info.name:name)+'</h2>';
  const sub=[]; if(props.SUBJECTO&&props.SUBJECTO!==name)sub.push("subject to "+props.SUBJECTO);
  if(props.PARTOF&&props.PARTOF!==name&&props.PARTOF!==props.SUBJECTO)sub.push("part of "+props.PARTOF);
  if(sub.length)html+='<div class="place">'+esc(sub.join(" · "))+'</div>';
  html+='<div class="tags"><span class="tag">'+esc(yl)+'</span>'+(info?'':'<span class="tag debated">brief entry</span>')+'</div>';
  if(info){ html+='<p class="summary">'+esc(info.body[0])+'</p>'; if(info.body[1])html+='<div class="body"><p>'+esc(info.body[1])+'</p></div>'; }
  else { html+='<p class="summary">A polity shown on the historical map of the region around '+esc(yl)+'. The atlas doesn\'t carry a written entry for this one yet — follow the link for more.</p>'; }
  const url=info?info.url:("https://en.wikipedia.org/w/index.php?search="+encodeURIComponent(name));
  html+='<div class="panel-actions"><a class="btn primary" href="'+esc(url)+'" target="_blank" rel="noopener">Read more ↗</a></div>';
  const pb=$("#panelBody"); pb.innerHTML=html; pb.scrollTop=0;
  openPanel();
}

(function wireRange(){
  const a=$("#timeFrom"),b=$("#timeTo"),on=$("#timeOn"),
        lo=$("#timeFromLbl"),hi=$("#timeToLbl"),fill=$("#rangeFill"),ticks=$("#timeTicks");
  if(!a||!b)return;
  const mn=+a.min,mx=+a.max;
  if(ticks){let h="";HB_YEARS.forEach(y=>{if(y>=mn&&y<=mx)h+='<i style="left:'+((y-mn)/(mx-mn)*100)+'%"></i>';});
    [-10000,-8000,-5000,-3000,-1000,-500,1,500,1000,1500,2000].forEach(y=>{if(y>=mn&&y<=mx)h+='<b style="left:'+((y-mn)/(mx-mn)*100)+'%">'+yearLabel(y)+'</b>';});ticks.innerHTML=h;}
  function mid(){return Math.round((yrFrom+yrTo)/2);}
  function paint(){
    let f=+a.value,t=+b.value; if(f>t){const m=f;f=t;t=m;}
    yrFrom=f; yrTo=t;
    const pf=(f-mn)/(mx-mn)*100, pt=(t-mn)/(mx-mn)*100;
    if(fill){fill.style.left=pf+"%";fill.style.width=(pt-pf)+"%";}
    if(lo){lo.textContent=yearLabel(f);lo.style.left=pf+"%";}
    if(hi){hi.textContent=yearLabel(t);hi.style.left=pt+"%";}
  }
  let rt=null,pt=null;
  function onMove(){paint();clearTimeout(rt);rt=setTimeout(render,120);clearTimeout(pt);pt=setTimeout(()=>loadPolitical(mid()),260);}
  function onDone(){paint();render();loadPolitical(mid());}
  a.addEventListener("input",onMove); b.addEventListener("input",onMove);
  a.addEventListener("change",onDone); b.addEventListener("change",onDone);
  if(on)on.addEventListener("change",()=>loadPolitical(mid()));
  paint(); loadPolitical(mid());
})();

const cluster=L.markerClusterGroup({
  maxClusterRadius:38, showCoverageOnHover:false, spiderfyOnMaxZoom:true,
  iconCreateFunction:c=>L.divIcon({html:"<div>"+c.getChildCount()+"</div>",className:"hv-cluster",iconSize:[34,34]})
});                                  // clustering is opt-in (Filters ▸ Cluster nearby sites)
const plainLayer=L.layerGroup().addTo(map);   // default: small individual points
let clusterOn=false;
function markerHost(){return clusterOn?cluster:plainLayer;}
let markersByIdx={};

function markerStroke(){return effDark()?"#0F1522":"#FFFFFF";}
function baseStyle(cat){return {radius:4,weight:1,color:markerStroke(),fillColor:CATS[cat].color,fillOpacity:.85};}

/* trade-route overlays (illustrative, approximate) */
const ROUTES={
  royal:{name:"Persian Royal Road",color:"#8A6212",pts:[[32.19,48.25],[34.5,45.5],[36.19,44.01],[36.36,43.15],[36.86,39.03],[39.0,35.5],[39.65,31.99],[38.49,28.04]]},
  silk:{name:"Silk Road (Iran leg)",color:"#146F70",pts:[[33.09,44.58],[34.8,48.52],[35.59,51.44],[36.16,54.35],[36.3,59.6],[37.66,62.19]]},
  lapis:{name:"Lapis-lazuli route",color:"#5A4E86",pts:[[37.0,70.6],[35.9,64.9],[30.6,61.33],[28.36,56.15],[30.0,52.4],[32.19,48.25],[30.96,46.1]]}
};
const routeLayers={};
Object.entries(ROUTES).forEach(([k,r])=>{
  routeLayers[k]=L.polyline(r.pts,{color:r.color,weight:3,opacity:.85,dashArray:"1 8",lineCap:"round"});
});

/* Peoples & languages: ethnic geography is intentionally NOT drawn on the map.
   Each people's presence is shown as a city list on its page (window.PEOPLE_PLACES). */

/* diaspora "trails": thin lines linking each find abroad back to its Iranian origin */
const findTrails=L.layerGroup();
let trailsOn=false;
function trailColor(){return (CATS.diaspora&&CATS.diaspora.color)||"#A8327D";}
function drawTrails(list){
  findTrails.clearLayers();
  if(!trailsOn){ if(map.hasLayer(findTrails))map.removeLayer(findTrails); return; }
  const col=trailColor();
  (list||[]).forEach(v=>{
    if(v.c!=="diaspora"||!v.origin)return;
    findTrails.addLayer(L.polyline([v.origin,[v.lat,v.lng]],
      {color:col,weight:1.4,opacity:.5,dashArray:"2 7",lineCap:"round",interactive:false}));
  });
  if(!map.hasLayer(findTrails))findTrails.addTo(map);
}

/* ---------- Detail panel ---------- */
const scrim=$("#scrim"), panel=$("#panel");
function closePanel(){panel.classList.remove("show");panel.classList.remove("polity-mode");scrim.classList.remove("show");
  setTimeout(()=>{if(!panel.classList.contains("show"))scrim.hidden=true;},260);
  if(activeId&&byId[activeId]) history.replaceState(null,"",location.pathname+location.search);
}
$("#panelClose").onclick=closePanel;
scrim.onclick=closePanel;
$("#panelPrev").onclick=()=>step(-1);
$("#panelNext").onclick=()=>step(1);
function step(d){
  if(panel.classList.contains("polity-mode"))return;
  if(!visibleOrder.length)return;
  let i=visibleOrder.indexOf(activeId);
  i=(i+d+visibleOrder.length)%visibleOrder.length;
  selectEvent(visibleOrder[i]);
}

function commonsImg(file,w){return window.hvImg?hvImg(file,w):"https://commons.wikimedia.org/wiki/Special:FilePath/"+encodeURIComponent(file)+"?width="+(w||800);}
function commonsPage(file){return "https://commons.wikimedia.org/wiki/File:"+encodeURIComponent(file);}

function fillPanel(v){
  panel.classList.remove("polity-mode");
  const er=ERAS.find(e=>e.id===v.e);
  $("#panelEra").textContent=er?er.name.split(":")[0]:"";
  $("#panelEra").style.background=er?er.color:"var(--muted)";
  let html="";
  if(v.img&&v.img[0]){
    const im=v.img[0];
    const src=im.src||commonsImg(im.file,900);
    const page=im.link||(im.file?commonsPage(im.file):src);
    html+='<figure class="panel-figure"><a href="'+esc(page)+'" target="_blank" rel="noopener">'+
      '<img loading="lazy" src="'+esc(src)+'" alt="'+esc(im.alt||v.t)+'"></a>'+
      (im.credit||im.file?'<figcaption>'+esc(im.credit||"")+(window.hvCredit?hvCredit(im.file):"")+'</figcaption>':'')+'</figure>';
  }
  html+='<div class="panel-date">'+esc(v.d)+'</div>';
  html+='<h2>'+esc(v.t)+'</h2>';
  if(v.p)html+='<div class="place">'+esc(v.p)+'</div>';
  let tags='<span class="tag">'+esc(CATS[v.c].name)+'</span>';
  if(v.un)tags+='<span class="tag unesco">'+esc(v.un)+'</span>';
  if(v.db)tags+='<span class="tag debated">Date or interpretation debated</span>';
  html+='<div class="tags">'+tags+'</div>';
  html+='<p class="summary">'+esc(v.x)+'</p>';
  if(v.body){
    const paras=[].concat(v.body);
    html+='<div class="body">'+paras.map(p=>'<p>'+esc(p)+'</p>').join("")+'</div>';
  }else{
    html+='<div class="body pending"><p>A fuller article and vetted sources for this entry are being added in the research pass.</p></div>';
  }
  html+='<div class="panel-actions">'+
        '<button class="btn primary" id="openFullBtn">Open full page ↗</button>'+
        '<button class="btn" id="focusMap">Focus on map</button>'+
        (canEdit(v)?'<button class="btn" id="editBtn">✎ Edit</button>':'')+
        '<button class="btn ghost" id="copyLink">Copy link</button></div>';
  if(v.refs&&v.refs.length){
    html+='<h3>References</h3><ul class="refs">'+v.refs.map(r=>'<li><a href="'+esc(r.url)+'" target="_blank" rel="noopener">'+esc(r.label)+'</a></li>').join("")+'</ul>';
  }
  const rel=(v.related||[]).map(id=>byId[id]).filter(Boolean);
  if(rel.length){
    html+='<h3>Related events</h3><div class="related">'+rel.map(r=>
      '<button class="rel-chip" data-id="'+esc(r.id)+'"><i style="background:'+CATS[r.c].color+'"></i><span>'+esc(r.t)+'</span></button>').join("")+'</div>';
  }
  const pb=$("#panelBody"); pb.innerHTML=html; pb.scrollTop=0;
  pb.querySelectorAll(".rel-chip").forEach(c=>c.onclick=()=>selectEvent(c.dataset.id));
  const ofb=$("#openFullBtn"); if(ofb)ofb.onclick=()=>{try{HV.openFull&&HV.openFull(v.id);}catch(e){}};
  const eb=$("#editBtn"); if(eb)eb.onclick=()=>{try{HV.editEvent&&HV.editEvent(v.id);}catch(e){}};
  $("#focusMap").onclick=()=>focusMap(v);
  $("#copyLink").onclick=()=>{const u=location.origin+location.pathname+"#"+v.id;
    navigator.clipboard&&navigator.clipboard.writeText(u);$("#copyLink").textContent="Copied ✓";
    setTimeout(()=>{const b=$("#copyLink");if(b)b.textContent="Copy link";},1500);};
}
function openPanel(){scrim.hidden=false;requestAnimationFrame(()=>{scrim.classList.add("show");panel.classList.add("show");});}

/* ---------- Select / focus ---------- */
function focusMap(v){
  const mk=markersByIdx[v.id];
  map.flyTo([v.lat,v.lng],Math.max(map.getZoom(),7),{duration:.6});
  if(mk)cluster.zoomToShowLayer(mk,()=>{mk.openPopup();});
}
/* lighter than resetAll: clears what could hide an entry (navigator filter, themes, flags, search) */
function clearFilters(){
  activeFilter=null; try{highlightTree();}catch(e){}
  active.clear(); Object.keys(CATS).forEach(k=>active.add(k));
  document.querySelectorAll("#chips .chip").forEach(b=>b.setAttribute("aria-pressed","true"));
  flags.unesco=false; flags.debated=false;
  const fu=$("#fUnesco"),fd=$("#fDebated");
  if(fu)fu.setAttribute("aria-pressed","false"); if(fd)fd.setAttribute("aria-pressed","false");
  query=""; qTerms=[]; const se=$("#search"); if(se)se.value=""; try{renderSearchPages();}catch(e){}
}
function selectEvent(id,opt){
  const v=byId[id]; if(!v)return;
  if(activeId&&markersByIdx[activeId]){const pm=markersByIdx[activeId];pm.setStyle(baseStyle(byId[activeId].c));pm.setRadius(6);}
  const pc=document.querySelector('.tl-item.active'); if(pc)pc.classList.remove("active");
  activeId=id;
  const card=document.querySelector('.tl-item[data-id="'+id+'"]');
  if(card){card.classList.add("active");card.scrollIntoView({behavior:"smooth",inline:"center",block:"nearest"});}
  const mk=markersByIdx[id];
  if(mk){
    mk.setStyle({color:getComputedStyle(document.documentElement).getPropertyValue("--gold").trim()||"#8A6212",weight:3,fillColor:CATS[v.c].color,fillOpacity:1});
    mk.setRadius(11);
    if(mk.bringToFront)mk.bringToFront();
    map.flyTo([v.lat,v.lng],Math.max(map.getZoom(),6),{duration:.6});  // gentle; no forced un-clustering
    setTimeout(()=>{try{if(map.hasLayer(mk))mk.openPopup();}catch(e){}},650);
  }
  if(opt&&opt.noPanel)return;
  fillPanel(v); openPanel();
  history.replaceState(null,"","#"+id);
}

/* ---------- Render timeline + markers ---------- */
function render(){
  scheduleURL();
  const track=$("#tlTrack"); track.innerHTML="";
  cluster.clearLayers(); plainLayer.clearLayers(); markersByIdx={}; visibleOrder=[];
  if(clusterOn){ if(!map.hasLayer(cluster))cluster.addTo(map); if(map.hasLayer(plainLayer))map.removeLayer(plainLayer); }
  else { if(!map.hasLayer(plainLayer))plainLayer.addTo(map); if(map.hasLayer(cluster))map.removeLayer(cluster); }
  let shown=0, side=0;
  ERAS.forEach(er=>{
    const items=EV.filter(v=>v.e===er.id&&matches(v,er)).sort((a,b)=>a.y-b.y);
    if(!items.length)return;
    shown+=items.length;
    const group=document.createElement("div");
    group.className="tl-era"; group.id="tlera-"+er.id;
    const tab=document.createElement("div");
    tab.className="tl-era-tab"; tab.style.background=er.color;
    tab.textContent=er.name.split(":")[0]; tab.title=er.name+" · "+er.span;
    group.appendChild(tab);
    items.forEach(v=>{
      visibleOrder.push(v.id);
      const item=document.createElement("div");
      item.className="tl-item"; item.dataset.side=(side%2)?"down":"up"; item.dataset.id=v.id;
      item.style.setProperty("--enterRX",(side%2)?"-9deg":"9deg"); side++;
      const dot=document.createElement("button");
      dot.type="button"; dot.className="tl-dot"+((v.img||v.body||v.refs)?" has-media":"");
      dot.style.background=CATS[v.c].color; dot.setAttribute("aria-label",v.t+" — details");
      const date=document.createElement("div"); date.className="tl-date"; date.textContent=v.d;
      const card=document.createElement("article");
      card.className="tl-card"; card.style.setProperty("--accent",CATS[v.c].color);
      let tags='<span class="tag">'+esc(CATS[v.c].name)+'</span>';
      if(v.un)tags+='<span class="tag unesco">'+esc(v.un)+'</span>';
      if(v.db)tags+='<span class="tag debated">debated</span>';
      if(v.img||v.body)tags+='<span class="tag media">read more</span>';
      card.innerHTML='<h3>'+esc(v.t)+'</h3>'+(v.p?'<div class="place">'+esc(v.p)+'</div>':'')+'<p>'+esc(v.x)+'</p><div class="tl-tags">'+tags+'</div>';
      item.appendChild(card); item.appendChild(date); item.appendChild(dot);
      item.addEventListener("click",()=>selectEvent(v.id));
      group.appendChild(item);
      const m=L.circleMarker([v.lat,v.lng],baseStyle(v.c));
      m.bindTooltip('<b>'+esc(v.d)+'</b> — '+esc(v.t),{direction:"top",offset:[0,-6],opacity:.97,className:"hv-tip"});
      m.bindPopup('<b>'+esc(v.t)+'</b><br>'+esc(v.d)+(v.p?'<br><i>'+esc(v.p)+'</i>':'')+'<br><a href="#'+v.id+'">details ›</a>');
      m.on("click",()=>selectEvent(v.id));
      markerHost().addLayer(m); markersByIdx[v.id]=m;
    });
    track.appendChild(group);
  });
  drawTrails(EV.filter(v=>{const er=ERAS.find(e=>e.id===v.e);return er&&matches(v,er);}));
  // 3D entrance reveal as items scroll into view
  if(window.__io)window.__io.disconnect();
  if("IntersectionObserver" in window){
    window.__io=new IntersectionObserver(es=>{es.forEach(en=>{if(en.isIntersecting)en.target.classList.add("in");});},
      {root:tlScrollEl,rootMargin:"0px 160px",threshold:.04});
    track.querySelectorAll(".tl-item").forEach(it=>window.__io.observe(it));
  }else{track.querySelectorAll(".tl-item").forEach(it=>it.classList.add("in"));}
  if(!shown)track.innerHTML='<p class="empty">No entries match. Clear the search box or turn categories back on.</p>';
  $("#count").textContent=shown+" of "+EV.length+" entries";
  {const hc=$("#tlHeadCount"); if(hc)hc.textContent=(activeFilter?activeFilter.label:"All periods")+" · "+shown+" shown";}
  if(activeId&&markersByIdx[activeId]){
    const card=document.querySelector('.tl-item[data-id="'+activeId+'"]'); if(card)card.classList.add("active");
    const mk=markersByIdx[activeId];
    mk.setStyle({color:getComputedStyle(document.documentElement).getPropertyValue("--gold").trim()||"#8A6212",weight:3,fillOpacity:1});mk.setRadius(10);
  }
}

/* ---------- React to theme changes (js/theme.js drives the switching) ---------- */
document.addEventListener("hv-theme",()=>{applyMapTheme();render();});

/* optional marker clustering (off by default → small individual points) */
(function(){const c=$("#clusterOn");if(c)c.addEventListener("change",()=>{clusterOn=c.checked;render();});})();

/* trails linking "finds abroad" to their Iranian origin (off by default) */
(function(){const t=$("#trailsOn");if(t)t.addEventListener("change",()=>{trailsOn=t.checked;render();});})();

document.querySelectorAll(".route-toggle").forEach(cb=>cb.addEventListener("change",()=>{
  const k=cb.dataset.route, lyr=routeLayers[k];
  if(cb.checked)lyr.addTo(map); else map.removeLayer(lyr);
}));

/* keyboard nav when panel open */
document.addEventListener("keydown",e=>{
  if(scrim.hidden)return;
  if(e.key==="Escape")closePanel();
  else if(e.key==="ArrowRight")step(1);
  else if(e.key==="ArrowLeft")step(-1);
});

/* ---------- Timeline: wheel → horizontal scroll + drag-to-pan ---------- */
(function(){
  const s=tlScrollEl; if(!s)return;
  s.addEventListener("wheel",e=>{
    if(Math.abs(e.deltaY)<=Math.abs(e.deltaX))return;
    const atStart=s.scrollLeft<=0&&e.deltaY<0;
    const atEnd=s.scrollLeft+s.clientWidth>=s.scrollWidth-1&&e.deltaY>0;
    if(!atStart&&!atEnd){s.scrollLeft+=e.deltaY;e.preventDefault();}
  },{passive:false});
  let dragging=false,startX=0,startLeft=0,moved=false;
  s.addEventListener("pointerdown",e=>{if(e.button!==0)return;dragging=true;moved=false;startX=e.clientX;startLeft=s.scrollLeft;});
  window.addEventListener("pointermove",e=>{if(!dragging)return;const dx=e.clientX-startX;
    if(Math.abs(dx)>5){moved=true;s.classList.add("grabbing");}s.scrollLeft=startLeft-dx;});
  window.addEventListener("pointerup",()=>{if(!dragging)return;dragging=false;s.classList.remove("grabbing");});
  s.addEventListener("click",e=>{if(moved){e.preventDefault();e.stopPropagation();moved=false;}},true);
})();

/* ---------- Toast ---------- */
function toast(m){const t=$("#toast");if(!t)return;t.textContent=m;t.hidden=false;
  clearTimeout(toast._t);toast._t=setTimeout(()=>{t.hidden=true;},2800);}

/* ---------- Admin controller ---------- */
(function initAdmin(){
  const btnAdd=$("#btnAdd"), modal=$("#admModal"), scrimA=$("#admScrim");
  const F={id:$("#fId"),year:$("#fYear"),era:$("#fEraAd"),date:$("#fDate"),title:$("#fTitle"),cat:$("#fCat"),
    place:$("#fPlace"),lat:$("#fLat"),lng:$("#fLng"),summary:$("#fSummary"),body:$("#fBody"),
    img:$("#fImg"),credit:$("#fCredit"),un:$("#fUn"),db:$("#fDb")};
  F.cat.innerHTML=Object.entries(CATS).map(([k,v])=>'<option value="'+k+'">'+esc(v.name)+'</option>').join("");
  function show(){scrimA.hidden=false;modal.hidden=false;requestAnimationFrame(()=>{scrimA.classList.add("show");modal.classList.add("show");});}
  function hide(){modal.classList.remove("show");scrimA.classList.remove("show");setTimeout(()=>{modal.hidden=true;scrimA.hidden=true;},220);}
  function list(){
    const el=$("#admList");
    const mine=userEvents.filter(canEdit);
    if(!mine.length){el.innerHTML='<p class="adm-hint">'+(userEvents.length
      ?'You can only edit events you added — you have none yet.'
      :'No events added yet. Anything you add is saved in this browser; use "Export added" to save it permanently.')+'</p>';return;}
    el.innerHTML='<p class="adm-hint">'+mine.length+' event(s) you can edit'+(isAdmin()?' (admin: all events)':'')+':</p>'+
      mine.slice().sort((a,b)=>a.y-b.y).map(v=>'<div class="adm-row"><span class="yr">'+esc(v.d)+'</span><span class="ti">'+esc(v.t)+
      (isAdmin()&&v.owner&&v.owner!==session?' <em>· by '+esc(v.owner)+'</em>':'')+
      '</span><button data-edit="'+esc(v.id)+'">Edit</button><button data-del="'+esc(v.id)+'">Delete</button></div>').join("");
    el.querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>openForm(byId[b.dataset.edit]));
    el.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>del(b.dataset.del));
  }
  function openForm(ev){
    if(ev&&!canEdit(ev)){toast("You can only edit events you added.");return;}
    $("#admTitle").textContent=ev?"Edit event":"Add event";
    $("#admDelete").hidden=!ev;
    if(ev){
      F.id.value=ev.id;F.year.value=Math.abs(ev.y);F.era.value=ev.y<0?"BCE":"CE";F.date.value=ev.d||"";
      F.title.value=ev.t||"";F.cat.value=ev.c;F.place.value=ev.p||"";F.lat.value=ev.lat;F.lng.value=ev.lng;
      F.summary.value=ev.x||"";F.body.value=ev.body?[].concat(ev.body).join("\n\n"):"";
      const im=ev.img&&ev.img[0];F.img.value=im?(im.src||("File:"+im.file)):"";F.credit.value=im&&im.credit?im.credit:"";
      F.un.value=ev.un||"";F.db.checked=!!ev.db;
    }else{$("#admForm").reset();F.id.value="";}
    list();show();
  }
  function build(){
    const yr=Math.abs(parseInt(F.year.value,10)||0),bce=F.era.value==="BCE",y=bce?-yr:yr;
    const ev={id:F.id.value||("u"+Date.now().toString(36)),y,e:eraForYear(y),
      d:F.date.value.trim()||(yr+" "+(bce?"BCE":"CE")),t:F.title.value.trim(),c:F.cat.value,
      lat:parseFloat(F.lat.value),lng:parseFloat(F.lng.value),x:F.summary.value.trim()||F.title.value.trim()};
    if(F.place.value.trim())ev.p=F.place.value.trim();
    const body=F.body.value.trim();if(body)ev.body=body.split(/\n\s*\n/).map(s=>s.trim()).filter(Boolean);
    const img=F.img.value.trim();
    if(img){const im=/^https?:/i.test(img)?{src:img}:{file:img.replace(/^File:/i,"")};im.alt=ev.t;
      if(F.credit.value.trim())im.credit=F.credit.value.trim();ev.img=[im];}
    if(F.un.value.trim())ev.un=F.un.value.trim();
    if(F.db.checked)ev.db=1;
    return ev;
  }
  function save(e){
    e.preventDefault();
    if(!F.title.value.trim()){toast("Please enter a title.");return;}
    if(!isFinite(parseFloat(F.lat.value))||!isFinite(parseFloat(F.lng.value))){
      toast('Please set a location — type coordinates or use "Pick location on the map".');return;}
    const ev=build();
    const editingId=F.id.value;
    if(editingId&&userIds.has(editingId)){          // editing a user-added event
      const i=userEvents.findIndex(u=>u.id===editingId);
      if(i<0||!canEdit(userEvents[i])){toast("You can only edit events you added.");return;}
      ev.owner=userEvents[i].owner||session;
      userEvents[i]=ev; persistUser();
    }else if(editingId){                             // editing a curated (base/enrich) event
      if(!isAdmin()){toast("Only admins can edit the curated timeline.");return;}
      const o=Object.assign({},ev); delete o.id;
      overrides[editingId]=Object.assign(overrides[editingId]||{},o); saveOverrides();
      Object.assign(byId[editingId],o);
    }else{                                           // brand-new event
      ev.owner=session; userEvents.push(ev); persistUser();
    }
    applyUserEvents(); applyOverrides(); render(); hide();
    toast(editingId?"Event updated ✓":"Event added ✓");
    selectEvent(editingId||ev.id);
  }
  function del(id){
    const rec=userEvents.find(u=>u.id===id); if(!rec)return false;
    if(!canEdit(rec)){toast("You can only delete events you added.");return false;}
    userEvents=userEvents.filter(u=>u.id!==id);persistUser();applyUserEvents();render();list();
    if(activeId===id)closePanel();
    toast('Deleted "'+rec.t+'". Re-add it to undo.');return true;
  }
  if(btnAdd)btnAdd.onclick=()=>openForm(null);
  HV.editEvent=(id)=>{const ev=byId[id];if(ev)openForm(ev);};
  HV.deleteEvent=(id)=>{
    if(del(id)&&window._hvRenderProfileContent)window._hvRenderProfileContent();
  };   // used by panel/full-page Edit buttons
  $("#admClose").onclick=hide; scrimA.onclick=hide;
  $("#admForm").onsubmit=save;
  $("#admDelete").onclick=()=>{if(F.id.value&&del(F.id.value))hide();};
  $("#fPick").onclick=()=>{
    hide();toast("Click anywhere on the map to drop the location…");
    document.querySelector(".mapwrap").scrollIntoView({behavior:"smooth",block:"center"});
    map.once("click",e=>{F.lat.value=e.latlng.lat.toFixed(4);F.lng.value=e.latlng.lng.toFixed(4);show();toast("Location set ✓");});
  };
  $("#admExport").onclick=()=>{
    const mine=userEvents.filter(canEdit);
    const json=JSON.stringify(mine,null,1);
    try{navigator.clipboard&&navigator.clipboard.writeText(json);}catch(e){}
    try{const b=new Blob([json],{type:"application/json"});const a=document.createElement("a");
      a.href=URL.createObjectURL(b);a.download="iranian-heritage-events.json";a.click();}catch(e){}
    toast("Copied to clipboard & downloaded "+mine.length+" event(s).");
  };
})();

/* ---------- Change password (for signed-in user) ---------- */
(function initChangePw(){
  const form=$("#chpwForm"); if(!form)return;
  // wire reveal buttons inside the change-password form
  document.querySelectorAll(".pw-change .pw-reveal").forEach(btn=>{
    btn.onclick=()=>{const f=document.getElementById(btn.dataset.for);if(f)f.type=f.type==="password"?"text":"password";};
  });
  // close the details on reset
  form.addEventListener("reset",()=>{const d=$("#pwChangeDetails");if(d)d.removeAttribute("open");});
  form.onsubmit=async(e)=>{
    e.preventDefault();
    const u=currentUser(); if(!u){toast("Not signed in.");return;}
    const cur=$("#cpCurrent").value, nw=$("#cpNew").value, cf=$("#cpConfirm").value;
    if(!cur||!nw||!cf){toast("Fill in all three fields.");return;}
    if(nw.length<6){toast("New password must be at least 6 characters.");return;}
    if(nw!==cf){toast("New passwords do not match.");return;}
    if(!(await verifyPass(u,cur))){toast("Current password is incorrect.");return;}
    const {salt,hash}=await hashPass(nw);
    u.salt=salt;u.hash=hash;saveUsers();
    form.reset();
    toast("Password updated ✓");
  };
})();

/* ---------- Auth controller (sign in / create first admin / sign out) ---------- */
(function initAuth(){
  const modal=$("#authModal"), scrim=$("#authScrim");
  function open(){
    const first=users.length===0;
    $("#authTitle").textContent=first?"Create administrator":"Sign in";
    $("#authHint").textContent=first
      ?"No accounts exist yet. Create the first administrator to manage this archive."
      :"Sign in to add or edit events.";
    $("#authSubmit").textContent=first?"Create admin":"Sign in";
    $("#authForm").reset();
    scrim.hidden=false;modal.hidden=false;
    requestAnimationFrame(()=>{scrim.classList.add("show");modal.classList.add("show");});
    setTimeout(()=>$("#auUser").focus(),60);
  }
  function close(){modal.classList.remove("show");scrim.classList.remove("show");setTimeout(()=>{modal.hidden=true;scrim.hidden=true;},220);}
  async function submit(e){
    e.preventDefault();
    const un=$("#auUser").value.trim(), pw=$("#auPass").value;
    if(!un||!pw){toast("Enter a username and password.");return;}
    if(users.length===0){
      const {salt,hash}=await hashPass(pw);
      users.push({username:un,role:"admin",salt,hash});saveUsers();setSession(un);
      refreshAuth();close();toast("Administrator \""+un+"\" created — you're signed in ✓");return;
    }
    const u=users.find(x=>x.username.toLowerCase()===un.toLowerCase());
    if(!u||!(await verifyPass(u,pw))){toast("Incorrect username or password.");return;}
    setSession(u.username);refreshAuth();close();toast("Signed in as "+u.username+" ✓");
  }
  // password reveal toggle
  const auReveal=$("#auReveal");
  if(auReveal)auReveal.onclick=()=>{const f=$("#auPass");if(!f)return;f.type=f.type==="password"?"text":"password";};
  $("#btnSignIn").onclick=open;
  $("#authClose").onclick=close; scrim.onclick=close;
  $("#authForm").onsubmit=submit;
  $("#btnSignOut").onclick=()=>{setSession(null);refreshAuth();toast("Signed out");if(window._hvCloseProfile)window._hvCloseProfile();};
})();

/* ---------- Users controller (admin only) ---------- */
(function initUsers(){
  const modal=$("#usersModal"), scrim=$("#usersScrim");
  function open(){if(!isAdmin()){toast("Admins only.");return;}listUsers();
    scrim.hidden=false;modal.hidden=false;requestAnimationFrame(()=>{scrim.classList.add("show");modal.classList.add("show");});}
  function close(){modal.classList.remove("show");scrim.classList.remove("show");setTimeout(()=>{modal.hidden=true;scrim.hidden=true;},220);}
  function listUsers(){
    const el=$("#usersList");
    if(!users.length){el.innerHTML='<p class="adm-hint">No accounts yet.</p>';return;}
    el.innerHTML='<p class="users-list-header">'+users.length+' account'+(users.length!==1?"s":"")+'</p>'+
      '<div class="users-table">'+users.map(u=>
        '<div class="users-row">'+
          '<span class="user-avatar" style="background:'+(u.role==="admin"?"var(--gold)":"var(--lapis)")+'">'+esc(initials(u.username))+'</span>'+
          '<div class="users-row-wrap">'+
            '<div style="display:flex;align-items:center;gap:.5rem;flex-wrap:wrap">'+
              '<span class="users-row-name">'+esc(u.username)+(u.username===session?'<em class="users-row-you">(you)</em>':'')+'</span>'+
              '<span class="role-badge '+esc(u.role)+'">'+esc(u.role)+'</span>'+
              '<select data-role="'+esc(u.username)+'">'+
                '<option value="user"'+(u.role==="user"?" selected":"")+'>User</option>'+
                '<option value="admin"'+(u.role==="admin"?" selected":"")+'>Admin</option>'+
              '</select>'+
              '<button class="users-del" data-deluser="'+esc(u.username)+'">Delete</button>'+
            '</div>'+
            '<div class="users-row-pw">'+
              '<input type="password" placeholder="Reset password..." data-resetpw="'+esc(u.username)+'" autocomplete="off">'+
              '<button type="button" data-dopw="'+esc(u.username)+'">Set password</button>'+
            '</div>'+
          '</div>'+
        '</div>').join("")+
      '</div>';
    el.querySelectorAll("[data-role]").forEach(s=>s.onchange=()=>{
      const u=users.find(x=>x.username===s.dataset.role);
      if(u.role==="admin"&&s.value!=="admin"&&adminCount()<=1){toast("Can't remove the last admin.");s.value="admin";return;}
      u.role=s.value;saveUsers();refreshAuth();listUsers();toast("Role updated for \""+u.username+"\"");
    });
    el.querySelectorAll("[data-deluser]").forEach(b=>{
      b.onclick=()=>{
        if(!b.classList.contains("confirm-pending")){
          b.classList.add("confirm-pending");b.textContent="Confirm?";
          setTimeout(()=>{if(b.classList.contains("confirm-pending")){b.classList.remove("confirm-pending");b.textContent="Delete";}},3000);
          return;
        }
        const un=b.dataset.deluser, u=users.find(x=>x.username===un);
        if(u.role==="admin"&&adminCount()<=1){toast("Can't delete the last admin.");return;}
        users=users.filter(x=>x.username!==un); if(session===un)setSession(null);
        saveUsers();refreshAuth();listUsers();toast("Deleted \""+un+"\"");
      };
    });
    el.querySelectorAll("[data-dopw]").forEach(async btn=>{
      btn.onclick=async()=>{
        const un=btn.dataset.dopw;
        const inp=el.querySelector('[data-resetpw="'+un+'"]');
        const pw=inp?inp.value.trim():"";
        if(!pw){toast("Enter a new password for "+un+".");return;}
        if(pw.length<6){toast("Password must be at least 6 characters.");return;}
        const u=users.find(x=>x.username===un); if(!u)return;
        const {salt,hash}=await hashPass(pw);
        u.salt=salt;u.hash=hash;saveUsers();
        if(inp)inp.value="";
        toast("Password reset for \""+un+"\" ✓");
      };
    });
  }
  async function addUser(e){
    e.preventDefault();
    const un=$("#nuUser").value.trim(), pw=$("#nuPass").value, role=$("#nuRole").value;
    if(!un||!pw){toast("Enter a username and password.");return;}
    if(users.some(x=>x.username.toLowerCase()===un.toLowerCase())){toast("That username already exists.");return;}
    const {salt,hash}=await hashPass(pw);
    users.push({username:un,role,salt,hash});saveUsers();$("#userAddForm").reset();listUsers();refreshAuth();
    toast("Added "+(role==="admin"?"admin":"user")+" \""+un+"\" ✓");
  }
  // password reveal for add-user form
  const nuReveal=$("#nuReveal");
  if(nuReveal)nuReveal.onclick=()=>{const f=$("#nuPass");if(!f)return;f.type=f.type==="password"?"text":"password";};
  $("#btnUsers").onclick=open; $("#usersClose").onclick=close; scrim.onclick=close;
  $("#userAddForm").onsubmit=addUser;
})();

/* ---------- Expose API for the other view modules (full-page, map-of-time, 3D) ---------- */
Object.assign(HV,{
  CATS,ERAS,
  events:()=>EV.slice(),
  eventById:id=>byId[id]||byId[(window.EV_ALIAS||{})[id]],   // EV_ALIAS: ids of merged entries
  eraById:id=>ERAS.find(e=>e.id===id),
  eraShort,ERA_ICON,
  selectEvent,render,toast,clearFilters,
  isAdmin,canEdit,currentUser,
  saveEventContent,eraForYear,commonsImg,commonsPage,
  DYNASTIES:DYN, dynastyById:id=>DYN.find(d=>d.id===id), focusDynasty, focusPlace, showPeriod,
  PEOPLES, PEOPLE_GROUPS, PEOPLES_INTRO:window.PEOPLES_INTRO, PEOPLE_PLACES:window.PEOPLE_PLACES, peopleById
});

/* ---------- Init ---------- */
/* ---------- Shareable views: search, filters and period live in the page address ---------- */
let urlReady=false, urlT=null;
function scheduleURL(){ if(!urlReady)return; clearTimeout(urlT); urlT=setTimeout(writeURL,250); }
function writeURL(){
  const p=new URLSearchParams();
  if(query)p.set("q",$("#search")?$("#search").value.trim():query);
  if(activeFilter)p.set("f",activeFilter.key);
  if(yrFrom>-10000)p.set("from",yrFrom);
  if(yrTo<2010)p.set("to",yrTo);
  const all=Object.keys(CATS); if(active.size<all.length)p.set("cats",all.filter(k=>active.has(k)).join(","));
  if(flags.unesco)p.set("unesco","1"); if(flags.debated)p.set("debated","1");
  const qs=p.toString().replace(/%2C/g,",").replace(/%3A/g,":");
  try{history.replaceState(null,"",location.pathname+(qs?"?"+qs:"")+location.hash);}catch(e){}
}
function readURL(){
  const p=new URLSearchParams(location.search);
  if(p.has("cats")){const want=p.get("cats").split(",");active.clear();want.forEach(k=>{if(CATS[k])active.add(k);});
    document.querySelectorAll("#chips .chip").forEach((b,i)=>b.setAttribute("aria-pressed",String(active.has(Object.keys(CATS)[i]))));}
  if(p.get("unesco")==="1"){flags.unesco=true;const b=$("#fUnesco");if(b)b.setAttribute("aria-pressed","true");}
  if(p.get("debated")==="1"){flags.debated=true;const b=$("#fDebated");if(b)b.setAttribute("aria-pressed","true");}
  if(p.has("from")||p.has("to")){const a=$("#timeFrom"),b=$("#timeTo");
    if(a&&b){if(p.has("from"))a.value=+p.get("from"); if(p.has("to"))b.value=+p.get("to"); a.dispatchEvent(new Event("change"));}}
  if(p.has("q")){const se=$("#search"); if(se)se.value=p.get("q"); setQuery(p.get("q"));}
  const f=p.get("f");
  if(f){
    if(f.indexOf("era:")===0)filterEra(f.slice(4));
    else if(f.indexOf("dyn:")===0)filterDynasty(dynById(f.slice(4)));
    else{const b=[...document.querySelectorAll("[data-filter-sec]")].find(x=>x.dataset.secKey===f); if(b)b.click();}
  }
}
function shareView(){
  writeURL(); const url=location.href.replace(/([?&])r=[^&#]*&?/,"$1").replace(/[?&]$/,"");
  const done=()=>toast("Link to this view copied");
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(url).then(done,()=>toast(url));
  else toast(url);
}
(function(){const fm=document.querySelector(".map-overlay .filter-menu"); if(!fm)return;
  const b=document.createElement("button"); b.type="button"; b.className="share-btn"; b.id="shareView";
  b.title="Copy a link to exactly this view"; b.textContent="Share view"; b.onclick=shareView;
  fm.insertAdjacentElement("afterend",b);})();

setScale(false);
readURL();
urlReady=true;
render();
refreshAuth();
function loadScript(src){return new Promise(ok=>{const s=document.createElement("script");s.src=src;s.async=true;
  s.onload=()=>ok(true);s.onerror=()=>ok(false);document.head.appendChild(s);});}
HV.enrichReady=enrichPreloaded?Promise.resolve(true):new Promise(res=>{
  loadScript(ENRICH_SRC).then(ok=>{
    if(!ok){res(false);return null;}
    // Persian mode: the translated article texts and captions load after the English ones
    return (window.HVFa&&HVFa.on&&window.FA_ENRICH_SRC?loadScript(window.FA_ENRICH_SRC):Promise.resolve(false)).then(()=>{
    if(window.HVFa)HVFa.applyEnrich();
    mergeEnrich(); applyOverrides();          // the reader's own edits win over the shipped enrichment
    render();                                 // "read more" marks and full-text search now see the articles
    if(activeId&&byId[activeId]&&panel.classList.contains("show")&&!panel.classList.contains("polity-mode"))fillPanel(byId[activeId]);
    document.dispatchEvent(new Event("hv:enriched")); res(true);
    });
  });
});
window.addEventListener("load",()=>map.invalidateSize());
window.addEventListener("resize",()=>map.invalidateSize());
const aliasId=id=>(window.EV_ALIAS||{})[id]||id;
window.addEventListener("hashchange",()=>{if(window.HV_skipHash)return;const id=aliasId(location.hash.replace("#",""));if(byId[id])selectEvent(id);});
(function initHash(){const id=aliasId(location.hash.replace("#",""));if(byId[id])setTimeout(()=>selectEvent(id),300);})();
})();
