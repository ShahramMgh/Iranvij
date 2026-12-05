/* ============================================================
   histoviz — forgiving search.
   1) fold(): one spelling for the many romanisations of Persian names
      (Esfahan/Isfahan, Khosrow/Khusraw, Ferdowsi/Firdausi, Kavadh/Kavad…)
   2) ALIASES: the Greek, Persian, Arabic and Persian-script names of the same
      person or place (Xerxes = Khshayarsha = خشایارشا …)
   Exposes window.HVSearch = {fold, prep, test}.
   ============================================================ */
(function(){
"use strict";
function fold(s){
  s=String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase();
  // Persian / Arabic script: drop short vowels and tatweel, unify letter forms
  s=s.replace(/[ً-ٰٟـ]/g,"").replace(/ي/g,"ی").replace(/ى/g,"ی").replace(/ك/g,"ک")
     .replace(/[أإآ]/g,"ا").replace(/ة/g,"ه").replace(/‌/g," ");
  // Latin: apostrophes, ayn/hamza signs and hyphens disappear
  s=s.replace(/[’'ʿʾ‘`´ʼ]/g,"").replace(/[-‐–—_.]/g," ");
  s=s.replace(/ph/g,"f").replace(/dh/g,"d").replace(/th/g,"t").replace(/gh/g,"q")
     .replace(/ou|oo/g,"u").replace(/ee/g,"i").replace(/aa/g,"a")
     .replace(/ow|aw|au/g,"av").replace(/w/g,"v").replace(/y/g,"i").replace(/o/g,"u").replace(/e/g,"i")
     .replace(/([a-z])\1+/g,"$1")
     .replace(/\s+/g," ").trim();
  return s;
}

/* Each group lists names for one person, place or idea. Matching any one finds all. */
const GROUPS=[
 ["Cyrus","Kourosh","Kurosh","Kurush","Kyros","کوروش"],
 ["Cambyses","Kambujiya","Kambiz","کمبوجیه"],
 ["Darius","Dariush","Darayavaush","Darayavahush","Darayan","Darev","داریوش"],
 ["Xerxes","Khshayarsha","Khashayar","Xshayarsha","خشایارشا"],
 ["Artaxerxes","Ardashir","Ardakhshir","Artakhshathra","Ardeshir","Ardaxsir","اردشیر"],
 ["Smerdis","Bardiya","Gaumata","بردیا"],
 ["Astyages","Ishtumegu","Azhdahak","آژی‌دهاک"],
 ["Cyaxares","Uvakhshtra","هووخشتره"],
 ["Deioces","Dayukku","دیاکو"],
 ["Arsaces","Arshak","Ashk","اشک","ارشک"],
 ["Mithridates","Mehrdad","Mihrdat","Meredates","مهرداد"],
 ["Phraates","Farhad","Frahat","فرهاد"],
 ["Vologases","Valash","Balash","Walagash","بلاش"],
 ["Artabanus","Ardavan","Artabanos","اردوان"],
 ["Orodes","Wurud","Hurud","ارد"],
 ["Pacorus","Pakor","Pakur","Pakoros","پاکر"],
 ["Shapur","Sapor","Shabuhr","Shahpur","شاپور"],
 ["Bahram","Varahran","Vahram","Wahram","بهرام"],
 ["Hormizd","Hormuzd","Ohrmazd","Hormoz","هرمز"],
 ["Ahura Mazda","Ahuramazda","Ohrmazd","Ormazd","اهورامزدا"],
 ["Peroz","Firuz","Piruz","Perozes","پیروز","فیروز"],
 ["Kavad","Kavadh","Qobad","Kobad","Kawad","قباد"],
 ["Khosrow","Khusraw","Khosrau","Chosroes","Kisra","Kasra","Anushirvan","Parviz","خسرو"],
 ["Yazdegerd","Yazdgird","Yazdajird","Yazdgerd","یزدگرد"],
 ["Boran","Buran","Purandokht","پوراندخت"],
 ["Pabag","Papak","Babak","بابک"],
 ["Zoroaster","Zarathustra","Zartosht","Zardosht","Zarathushtra","زرتشت"],
 ["Zoroastrianism","Mazdaism","Mazdayasna","Behdin","زرتشتی"],
 ["Mithra","Mehr","Mihr","مهر"],
 ["Anahita","Anahid","Nahid","آناهیتا"],
 ["Avesta","Awesta","Zend","اوستا"],
 ["Mani","Manes","Manichaeus","مانی"],
 ["Persepolis","Takht-e Jamshid","Parsa","Parseh","تخت جمشید"],
 ["Pasargadae","Pasargad","پاسارگاد"],
 ["Ecbatana","Hamadan","Hagmatana","Hegmataneh","همدان","هگمتانه"],
 ["Susa","Shush","Shushan","شوش"],
 ["Ctesiphon","Tisfun","Mada'in","Madain","تیسفون"],
 ["Rey","Ray","Rayy","Rhages","Raga","ری"],
 ["Isfahan","Esfahan","Ispahan","Aspadana","اصفهان"],
 ["Tabriz","Tauris","تبریز"],
 ["Mashhad","Meshed","مشهد"],
 ["Nishapur","Neyshabur","Nishabur","Nev-Shapur","نیشابور"],
 ["Merv","Marv","Margiana","Margu","مرو"],
 ["Herat","Haraiva","Aria","هرات"],
 ["Samarkand","Samarqand","Maracanda","سمرقند"],
 ["Bukhara","Bokhara","بخارا"],
 ["Balkh","Bactra","Bactria","بلخ"],
 ["Istakhr","Estakhr","Stakhr","استخر"],
 ["Bisotun","Behistun","Bistun","Bisutun","بیستون"],
 ["Naqsh-e Rostam","Naqsh-i Rustam","Naghsh-e Rostam","نقش رستم"],
 ["Elam","Elymais","Haltamti","ایلام","عیلام"],
 ["Media","Medes","Mada","ماد"],
 ["Parthia","Parthian","Arsacid","Ashkanian","اشکانیان"],
 ["Sasanian","Sassanid","Sasanid","Sassanian","ساسانیان"],
 ["Achaemenid","Hakhamanishiya","Hakhamaneshian","هخامنشیان"],
 ["Seleucid","Seleukid","سلوکیان"],
 ["Safavid","Safawid","Safavi","صفویان"],
 ["Qajar","Ghajar","Kadjar","قاجار"],
 ["Samanid","Samani","سامانیان"],
 ["Seljuk","Seljuq","Saljuq","Seldjuk","سلجوقیان"],
 ["Ilkhanate","Ilkhanid","Ilkhan","ایلخانان"],
 ["Timurid","Timur","Tamerlane","Tamburlaine","تیمور"],
 ["Genghis","Chinggis","Jenghiz","چنگیز"],
 ["Hulagu","Hülegü","Hulegu","هولاکو"],
 ["Avicenna","Ibn Sina","Abu Ali Sina","ابن سینا"],
 ["Rhazes","al-Razi","Razi","رازی"],
 ["Omar Khayyam","Khayyam","Khayyām","خیام"],
 ["Ferdowsi","Firdausi","Firdawsi","Firdusi","فردوسی"],
 ["Shahnameh","Shahnama","Shahnamah","Book of Kings","شاهنامه"],
 ["Hafez","Hafiz","حافظ"],
 ["Saadi","Sa'di","Sadi","سعدی"],
 ["Rumi","Mawlana","Molavi","Jalal al-Din","مولوی","مولانا"],
 ["Nizami","Nezami","نظامی"],
 ["Attar","Farid al-Din","عطار"],
 ["Biruni","al-Biruni","Abu Rayhan","بیرونی"],
 ["Khwarazmi","al-Khwarizmi","Khorazmi","خوارزمی"],
 ["Khwarazm","Chorasmia","Khorezm","خوارزم"],
 ["Khorasan","Khurasan","خراسان"],
 ["Sogdiana","Sogdian","Sughd","سغد"],
 ["qanat","kariz","karez","قنات","کاریز"],
 ["Nowruz","Norouz","Navruz","Nauroz","نوروز"],
 ["Persian","Farsi","Parsi","Dari","Tajik","فارسی"],
 ["Kartir","Kerdir","Karder","کرتیر"],
 ["Mazdak","مزدک"],
 ["Babak Khorramdin","Babak","Khurramite","بابک خرمدین"],
 ["Abu Muslim","Behzadan","ابومسلم"],
 ["Rostam","Rustam","رستم"],
 ["Gawhar Shad","Goharshad","Gauhar Shad","گوهرشاد"],
 ["Tahereh","Tahirih","Qurrat al-Ayn","طاهره"],
];
const IDX=new Map();   // folded single name -> array of folded alternatives
GROUPS.forEach(g=>{const f=g.map(fold).filter(Boolean); f.forEach(x=>{const prev=IDX.get(x)||[]; IDX.set(x,[...new Set(prev.concat(f))]);});});

/* prep(query) -> list of "terms"; each term is a list of alternatives, all terms must match */
function prep(q){
  const fq=fold(q); if(!fq)return [];
  // whole query is a known name (e.g. "ibn sina", "takht e jamshid")?
  if(IDX.has(fq))return [IDX.get(fq)];
  const terms=[]; const words=fq.split(" ");
  for(let i=0;i<words.length;i++){
    // try two-word names first
    if(i+1<words.length&&IDX.has(words[i]+" "+words[i+1])){terms.push(IDX.get(words[i]+" "+words[i+1]));i++;continue;}
    const w=words[i]; terms.push(IDX.get(w)||[w]);
  }
  return terms;
}
/* hay must be prepared with hay(): folded and padded with spaces.
   Known alternative names of 4 letters or fewer must start a word ("rai" must not hit "Tiraios"). */
function hay(s){ return " "+fold(s).replace(/[^\p{L}\p{N} ]+/gu," ").replace(/\s+/g," ")+" "; }
function hit(h,a,known){
  if(!known)return h.indexOf(a)>=0;                  // what the reader typed: plain "contains", works while typing
  if(a.length<=3)return h.indexOf(" "+a+" ")>=0;     // very short known names: whole word only
  if(a.length<=4)return h.indexOf(" "+a)>=0;         // short known names: start of a word
  return h.indexOf(a)>=0;
}
function test(h,terms){ return terms.every(alts=>alts.some(a=>hit(h,a,alts.length>1))); }

window.HVSearch={fold,prep,test,hay};
})();
