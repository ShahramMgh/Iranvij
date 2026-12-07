/* ============================================================
   histoviz — guided tours.
   A tour is a short sequence of atlas entries with a line of narration each.
   Each stop sets the period, flies the map to the place and highlights the
   timeline card; "Read the entry" opens the full entry.
   Started from the "Guided tours" button above the timeline, or #tour=<id>.
   Narration restates facts already given in the entries it points to.
   ============================================================ */
(function () {
"use strict";
const HV = window.HV; if (!HV) return;
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

window.TOURS = [
 {id:"origins", title:"From the first farmers to Persia", fa:"از نخستین کشاورزان تا پارس", color:"#7E4F25",
  sub:"Ten thousand years on the plateau, from wild barley to the kings of Anshan",
  steps:[
   {ev:"e017", text:"The story starts in the Zagros foothills. At Chogha Golan people tended wild barley, wheat and lentils for some two thousand years before domesticated emmer appeared: farming was invented here too, not only brought in."},
   {ev:"e019", text:"At Ganj Dareh villagers were managing goat herds about ten thousand years ago. Their DNA shows a population of its own, distinct from the first farmers of Anatolia."},
   {ev:"e032", text:"Around 4200 BCE a monumental platform rose at Susa, beside a cemetery of finely painted beakers. The city would stay inhabited for some six thousand years."},
   {ev:"e038", text:"By 3100 BCE scribes across much of the plateau kept accounts on clay in Proto-Elamite, a shared script that no one can yet read."},
   {ev:"e045", text:"Around 2100 BCE Puzur-Inshushinak, last king of Awan, made Elam a regional power. His inscriptions in Akkadian and Linear Elamite were one starting point for the decipherment proposed in 2022, which not all specialists yet accept."},
   {ev:"e053", text:"About 1250 BCE Untash-Napirisha raised the ziggurat of Chogha Zanbil for Elam's great gods. It is the best-preserved ziggurat in the world."},
   {ev:"e064", text:"In about 647 BCE Ashurbanipal of Assyria sacked Susa. A smaller Elam lived on, while Persians settled the old Elamite highlands of Anshan."},
   {ev:"e067", text:"In 559 BCE Cyrus II became king of Anshan, a title his own inscription gives to his forefathers. Within twenty years he would rule from the Aegean to Central Asia."}]},
 {id:"achaemenid", title:"The first world empire", fa:"نخستین شاهنشاهی جهان", color:"#23408E",
  sub:"Cyrus, Darius and the Achaemenid Persians, 559–330 BCE",
  steps:[
   {ev:"e266", text:"Cyrus II, son of a Persian king and, according to Herodotus, of a Median princess, united the Persian tribes and took Media, Lydia and Babylon between 550 and 539 BCE."},
   {ev:"e070", text:"At Pasargadae he built his capital: palaces set in the earliest known Persian royal garden, and the gabled stone tomb where he was laid."},
   {ev:"e071", text:"In 539 BCE Babylon fell to him. The Cyrus Cylinder tells of deported peoples and their gods sent home; calling it a charter of human rights is a modern reading that historians dispute."},
   {ev:"e074", text:"In 522 BCE, after the death of Cambyses and the killing of Bardiya, Darius I seized the throne and spent a year crushing revolts across the empire."},
   {ev:"e075", text:"Darius carved his own account high on the cliff at Bisotun, in Old Persian, Elamite and Babylonian. Copied by Henry Rawlinson, it became the key to reading cuneiform."},
   {ev:"e076", text:"From about 518 BCE he built Persepolis. Its reliefs show delegations from across the empire bringing gifts, and its clay tablets record the rations of thousands of workers, women among them."},
   {ev:"e080", text:"In the west, Persia put down the revolt of the Ionian Greek cities, then lost to Athens at Marathon in 490 BCE."},
   {ev:"e085", text:"Alexander of Macedon won at the Granicus, Issus and Gaugamela. Persepolis burned in 330 BCE, and Darius III was murdered by his own satrap Bessus."}]},
 {id:"silkroad", title:"Along the Silk Road", fa:"در درازای راه ابریشم", color:"#146F70",
  sub:"Iran between China and the Mediterranean",
  steps:[
   {ev:"e824", text:"Long before the Silk Road had its name, Sogdiana and its walled capital Maracanda, old Samarkand, formed the northern edge of the Achaemenid empire."},
   {ev:"e092", text:"In the late second century BCE, under Mithridates II, Parthia exchanged envoys with Han China and held the land route between China and the Mediterranean."},
   {ev:"e223", text:"Sasanian silver drachms became a currency of the whole route. Thousands have been found in tombs and hoards across Xinjiang and inner China."},
   {ev:"e592", text:"At Ctesiphon, the Sasanian capital, the brick vault of the throne hall usually credited to Khosrow I still stands: one of the largest single-span unreinforced brick vaults in the world."},
   {ev:"e621", text:"The Iranian-speaking Sogdians were the great middlemen of the route. Their caravans and letters carried goods, faiths and languages from China to Byzantium."}]},
 {id:"letters", title:"Poets and scholars", fa:"سرایندگان و دانشمندان", color:"#6A4C93",
  sub:"Persian science and poetry, from al-Khwarizmi to Hafez",
  steps:[
   {ev:"e565", text:"Al-Khwarizmi wrote the book that gave algebra its name, and his own Latinised name gave us the word 'algorithm'."},
   {ev:"e566", text:"Al-Razi, chief physician of Rey and Baghdad, was among the first to tell smallpox from measles. His great medical compendium was used in Europe for centuries."},
   {ev:"e550", text:"At the Samanid court of Bukhara, Rudaki became the first great poet of the New Persian language."},
   {ev:"e552", text:"Ferdowsi spent some thirty years on the Shahnameh, the 50,000-couplet Book of Kings that carried Iran's legends and history in Persian verse."},
   {ev:"e569", text:"Al-Biruni measured the radius of the Earth and wrote the most careful medieval account of India."},
   {ev:"e570", text:"Ibn Sina's Canon of Medicine was a standard textbook in Europe and Asia for six centuries."},
   {ev:"e571", text:"Omar Khayyam solved cubic equations, worked on the Jalali calendar, and is credited with the quatrains the West knows as the Rubaiyat, though how many are really his is debated."},
   {ev:"e559", text:"Rumi, who settled in Konya, wrote the Masnavi, which many readers count the greatest poem of mystical love in world literature."},
   {ev:"e153", text:"Saadi of Shiraz wrote the Golestan and the Bustan. A line of his on the kinship of all people is displayed at the United Nations."},
   {ev:"e561", text:"Hafez of Shiraz wrote the ghazals kept in nearly every Iranian home, opened at random for a fal, a reading of fortune. His tomb in Shiraz is a place of pilgrimage."}]}
];

const fa = window.HV_LANG === "fa";
if (fa && window.HVFa && window.FA_TOURS) HVFa.byKey(window.TOURS, window.FA_TOURS);   // Persian texts (js/fa/tours.js)
const yl = y => y < 0 ? Math.abs(y) + " BCE" : y + " CE";
let cur = null, step = 0, card = null, pick = null;

/* ---------- picker ---------- */
function closePick() { if (pick) { pick.remove(); pick = null; document.removeEventListener("click", outside, true); } }
function outside(e) { if (pick && !pick.contains(e.target) && !e.target.closest(".tl-tourbtn")) closePick(); }
function openPick(btn) {
  if (pick) { closePick(); return; }
  pick = document.createElement("div");
  pick.className = "tour-pick"; pick.setAttribute("role", "menu");
  pick.innerHTML = '<div class="tp-head">Guided tours</div>' + window.TOURS.map(t =>
    '<button type="button" class="tp-item" role="menuitem" data-tour="' + t.id + '" style="--tc:' + t.color + '">' +
    '<span class="tp-t">' + esc(fa && t.fa ? t.fa : t.title) + '</span><span class="tp-s">' + esc(t.sub) + '</span>' +
    '<span class="tp-n">' + t.steps.length + ' stops</span></button>').join("");
  document.body.appendChild(pick);
  const r = btn.getBoundingClientRect(), w = pick.offsetWidth, h = pick.offsetHeight;
  pick.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + "px";
  pick.style.top = Math.max(8, r.top - h - 8) + "px";
  pick.querySelectorAll("[data-tour]").forEach(b => b.onclick = () => { closePick(); start(b.dataset.tour, 0); });
  setTimeout(() => document.addEventListener("click", outside, true), 0);
  const first = pick.querySelector(".tp-item"); if (first) first.focus();
}

/* ---------- the tour itself ---------- */
function start(id, n) {
  cur = window.TOURS.find(t => t.id === id); if (!cur) return;
  step = Math.max(0, Math.min(cur.steps.length - 1, n || 0));
  if (HV.clearFilters) HV.clearFilters();
  show();
}
function end() {
  cur = null; if (card) { card.remove(); card = null; }
  if (/^#tour=/.test(location.hash)) try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
}
function show() {
  const s = cur.steps[step], v = HV.eventById(s.ev); if (!v) { if (step < cur.steps.length - 1) { step++; show(); } return; }
  const span = v.y < -3000 ? 1500 : v.y < 0 ? 250 : 150;
  if (HV.showPeriod) HV.showPeriod(v.y - span, v.y + span, v.y, { quiet: true });
  setTimeout(() => HV.selectEvent(s.ev, { noPanel: true }), 60);
  draw(v, s);
  try { history.replaceState(null, "", location.pathname + location.search + "#tour=" + cur.id + "." + (step + 1)); } catch (e) {}
}
function draw(v, s) {
  const host = document.querySelector(".mapwrap") || document.body;
  if (!card) { card = document.createElement("section"); card.className = "tour-card"; card.setAttribute("aria-live", "polite"); host.appendChild(card); }
  const N = cur.steps.length, last = step === N - 1;
  card.style.setProperty("--tc", cur.color);
  card.setAttribute("aria-label", "Guided tour: " + cur.title);
  card.innerHTML =
    '<div class="tc-top"><span class="tc-title">' + esc(fa && cur.fa ? cur.fa : cur.title) + '</span>' +
    '<span class="tc-step">' + (step + 1) + ' / ' + N + '</span>' +
    '<button type="button" class="tc-x" aria-label="End tour" title="End tour">×</button></div>' +
    '<div class="tc-dots" aria-hidden="true">' + cur.steps.map((_, i) => '<span class="' + (i === step ? "on" : i < step ? "done" : "") + '"></span>').join("") + '</div>' +
    '<h3 class="tc-h">' + esc(v.t) + '</h3><div class="tc-d">' + esc(v.d || yl(v.y)) + (v.p ? ' · ' + esc(v.p) : '') + '</div>' +
    '<p class="tc-p">' + esc(s.text) + '</p>' +
    '<div class="tc-nav"><button type="button" class="btn tc-prev"' + (step ? '' : ' disabled') + '>‹ Previous</button>' +
    '<button type="button" class="btn tc-read">Read the entry</button>' +
    '<button type="button" class="btn primary tc-next">' + (last ? 'Finish' : 'Next ›') + '</button></div>';
  card.querySelector(".tc-x").onclick = end;
  card.querySelector(".tc-prev").onclick = () => { if (step) { step--; show(); } };
  card.querySelector(".tc-next").onclick = () => { if (last) { end(); HV.toast && HV.toast("Tour finished"); } else { step++; show(); } };
  card.querySelector(".tc-read").onclick = () => HV.openFull ? HV.openFull(s.ev) : HV.selectEvent(s.ev);
}
document.addEventListener("keydown", e => {
  if (!cur || e.target.closest("input,textarea,select,[contenteditable]")) return;
  if (!document.getElementById("fullpage") || !document.getElementById("fullpage").hidden) return;
  if (e.key === "Escape") end();
});

/* ---------- entry points ---------- */
function addButton() {
  const head = document.querySelector(".tl-head"); if (!head || head.querySelector(".tl-tourbtn")) return;
  const b = document.createElement("button"); b.type = "button"; b.className = "tl-yearbtn tl-tourbtn"; b.textContent = "Guided tours";
  b.setAttribute("aria-haspopup", "menu");
  b.onclick = () => openPick(b);
  const yb = head.querySelector(".tl-yearbtn"); head.insertBefore(b, yb || head.querySelector("#tlToggle"));
}
addButton();
const m = /^#tour=([a-z]+)(?:\.(\d+))?/.exec(location.hash || "");
if (m) setTimeout(() => start(m[1], (+m[2] || 1) - 1), 500);
HV.startTour = start;
})();
