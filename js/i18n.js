/* ============================================================
   histoviz — Persian interface (پارسی, right-to-left).
   Chosen with the EN / پارسی button in the header, or ?lang=fa / ?lang=en;
   remembered in localStorage("hv-lang").
   Translates the interface, the names of periods, dynasties, themes and
   the world strip, and writes dates in Persian numerals. Entry texts stay in
   English for now. Translation works on exact strings only, so prose is
   never touched; the map and the time axis keep their left-to-right geometry.
   Load right after theme.js, before the other scripts.
   ============================================================ */
(function () {
"use strict";
var q = new URLSearchParams(location.search).get("lang");
try { if (q === "fa" || q === "en") localStorage.setItem("hv-lang", q); } catch (e) {}
var L = "en"; try { L = localStorage.getItem("hv-lang") === "fa" ? "fa" : "en"; } catch (e) {}
window.HV_LANG = L;
var html = document.documentElement;
if (L === "fa") { html.lang = "fa"; html.dir = "rtl"; html.classList.add("lang-fa"); }

/* ---------- interface ---------- */
var D = {
 "The Iranian Heritage":"یادگار ایران","Interactive atlas":"اطلس میان‌کنشی",
 "Timeline & map of the Iranian plateau":"گاه‌شمار و نقشهٔ فلات ایران",
 "Timeline":"گاه‌شمار","Map of Time":"نقشهٔ زمان","← Home":"→ خانه","Home":"خانه","Profile":"نمایه",
 "Periods & dynasties":"روزگاران و دودمان‌ها","tap to filter · ⤢ opens its page":"برای پالایش بزنید · ⤢ برگه‌اش را می‌گشاید",
 "Expand / collapse all":"باز یا بستن همه","Hide this panel":"پنهان کردن این ستون","Show navigator":"نمایش راهنما",
 "Search any spelling: Susa, Khosrow, حافظ…":"با هر نگارشی بجویید: شوش، خسرو، Hafez…",
 "Search the timeline":"جست‌وجو در گاه‌شمار",
 "Filters":"پالایه‌ها","Themes":"زمینه‌ها","Show only":"تنها نمایش","UNESCO":"یونسکو","Debated":"چالش‌برانگیز",
 "Political map of the region":"نقشهٔ فرمانروایی‌های پهنه","Trails: link finds abroad to Iran":"ردها: پیوند یافته‌های برون‌مرزی با ایران",
 "Cluster nearby sites":"گروه‌بندی جاهای نزدیک","Compare with Rome, India and China":"سنجش با روم، هند و چین",
 "Trade routes":"راه‌های بازرگانی","Royal Road":"راه شاهی","Silk Road":"جاده ابریشم","Lapis lazuli":"لاجورد",
 "Terrain":"ناهمواری","Satellite":"ماهواره","Reset":"از نو","Zoom in":"بزرگ‌نمایی","Zoom out":"کوچک‌نمایی",
 "Share view":"هم‌رسانی این نما","Year snapshot":"نمای یک سال","Collapse timeline":"فروبستن گاه‌شمار",
 "All periods":"همهٔ روزگاران","Show on the map":"نمایش روی نقشه","Back":"بازگشت","‹ Back":"بازگشت ›","Close":"بستن",
 "Previous event":"رویداد پیشین","Next event":"رویداد پسین","Profile & settings":"نمایه و پیکربندی","Account":"شناسه",
 /* navigator */
 "Pre-Elam":"پیش از ایلام","deep prehistory · to 3200 BCE":"روزگاران پیش از نوشتار · تا ۳۲۰۰ پ.م.",
 "Resistance to the Caliphate":"ایستادگی در برابر چیرگی تازیان","8th–9th century CE":"سده‌های هشتم و نهم م.",
 "Revolts & uprisings":"شورش‌ها و خیزش‌ها","from the Medes to 1963":"از مادها تا ۱۹۶۳ م.",
 "Against Assyria, the Great King and Alexander":"در برابر آشور، شاهنشاه و اسکندر","672–327 BCE":"۶۷۲ تا ۳۲۷ پ.م.",
 "Under the Seleucids, Parthians and Sasanians":"در روزگار سلوکیان، اشکانیان و ساسانیان","222 BCE – 451 CE":"۲۲۲ پ.م. تا ۴۵۱ م.",
 "The Constitutional Revolution":"جنبش مشروطه","1905–1911":"۱۹۰۵ تا ۱۹۱۱ م.",
 "Popular risings of modern Iran":"خیزش‌های مردمی ایران نو","1709–1963":"۱۷۰۹ تا ۱۹۶۳ م.",
 "Peoples & languages":"مردمان و زبان‌ها","ethnolinguistic groups · all Iranian":"گروه‌های تیره‌ای و زبانی · همه ایرانی",
 "About — one heritage, many branches":"دربارهٔ این بخش: یک یادگار، شاخه‌های بسیار",
 "Cities & themes":"شهرها و زمینه‌ها","places, ideas and inscriptions":"جاها، اندیشه‌ها و سنگ‌نبشته‌ها",
 "Cities":"شهرها","capitals and great cities":"پایتخت‌ها و شهرهای بزرگ","faith, trade, land and letters":"دین، بازرگانی، زمین و سخن",
 "Inscriptions":"سنگ‌نبشته‌ها","the kings' own words in stone":"سخن خود شاهان بر سنگ","People":"مردم","lives across the centuries":"زندگی‌ها در گذر سده‌ها",
 "Ancient empires":"شاهنشاهی‌های باستان","Medieval dynasties":"دودمان‌های سده‌های میانه",
 "Regional & successor dynasties":"دودمان‌های بومی و جانشین","Early-modern & modern":"روزگار نو و امروزین",
 "living":"زنده","endangered":"رو به خاموشی","extinct lang.":"زبان از میان رفته","ancient":"باستانی",
 "Southwestern Iranian":"ایرانی جنوب‌غربی","Northwestern Iranian":"ایرانی شمال‌غربی","Eastern Iranian":"ایرانی شرقی",
 "Turkic-speaking Iranians":"ایرانیان ترک‌زبان","Semitic-speaking communities":"گروه‌های سامی‌زبان","Other historic communities":"دیگر گروه‌های کهن",
 "Pre-Iranian substrate & ancient peoples":"زیرلایهٔ پیشاایرانی و مردمان باستان","Classical & liturgical languages":"زبان‌های کهن ادبی و آیینی",
 "Imperial & court languages":"زبان‌های دیوانی و درباری",
 /* full pages */
 "Rulers & kings":"فرمانروایان و شاهان","Family tree":"تبار‌نامه","Gallery":"نگارخانه","Photo archive":"بایگانی نگاره‌ها",
 "Historical map":"نقشهٔ کهن","References":"سرچشمه‌ها","Related":"پیوسته","Connected in this atlas":"پیوندها در این اطلس",
 "Places & themes":"جاها و زمینه‌ها","In the atlas":"در اطلس","Coin wall":"دیوار سکه‌ها","Coins":"سکه‌ها","Main centres":"کانون‌های بزرگ",
 "How to read the atlas":"راهنمای خواندن اطلس","Cite this page":"یادکرد این برگه","Copied":"رونوشت شد",
 "Who ruled in Iran":"فرمانروایان ایران","Elsewhere in the world":"جاهای دیگر جهان","Iran and the world in":"ایران و جهان در سال",
 "Year snapshot":"نمای یک سال","Reigned":"فرمانروایی کرد","debated or indirect link":"پیوند ناروشن یا با میانجی","reigned":"به فرمانروایی رسید",
 "Show all":"نمایش همه","Read more":"بیشتر بخوانید","Open its page":"گشودن برگه",
 "Guided tours":"گشت‌های راهنما","Read the entry":"خواندن نوشتار","‹ Previous":"پیشین ›","Next ›":"پسین ‹","Finish":"پایان",
 "End tour":"پایان گشت","Tour finished":"گشت به پایان رسید","details ›":"بیشتر ‹","details":"بیشتر","BCE":"پ.م.","CE":"م.","Kingdoms of Iran":"پادشاهی‌های ایران","Beliefs":"باورها","Festivals":"جشن‌ها","Languages":"زبان‌ها","Facts":"دانستنی‌ها","How we work":"چگونه کار می‌کنیم","Every fact cites its sources; popular claims that go too far are corrected and marked. Part of The Iranian Heritage atlas project.":"هر دانستنی سرچشمه‌هایش را می‌آورد؛ گفته‌های رایجی که گزافه‌اند درست و نشان‌دار شده‌اند. بخشی از پروژهٔ اطلس یادگار ایران.","Every festival page cites its sources; legends are given as legends, with who tells them. Part of The Iranian Heritage atlas project.":"هر برگهٔ جشن سرچشمه‌هایش را می‌آورد؛ افسانه‌ها افسانه خوانده شده‌اند، با نام گوینده‌شان. بخشی از پروژهٔ اطلس یادگار ایران.","In context":"زمان و جا","When":"کی","Where":"کجا","Kingdom":"پادشاهی","Reign":"فرمانروایی","Earlier in this kingdom":"پیش‌تر در همین پادشاهی","Later in this kingdom":"پس‌تر در همین پادشاهی","At the same time":"در همان روزگار","In Iran and its neighbours":"در ایران و همسایگانش","See this year across Iran and the world":"این سال را در ایران و جهان ببینید","less than a year":"کمتر از یک سال","faiths of Iran, from prehistory on":"باورهای ایران، از پیش از تاریخ به این سو","Belief":"باور","All the beliefs of Iran, on one page":"همهٔ باورهای ایران در یک برگه","The full page on this belief":"برگهٔ کامل این باور","All the beliefs of Iran":"همهٔ باورهای ایران","Beliefs of Iran":"باورهای ایران","Peoples & languages of Iran":"مردمان و زبان‌های ایران",
 /* home and Elamite reference pages */
 "Atlas":"اطلس","Open data":"دادهٔ باز","Dialect glossary":"واژه‌نامهٔ گویش‌ها","About":"درباره","Reference":"بنمایه","Paper":"کاغذی","Light":"روشن","Dark":"تیره","Auto":"خودکار",
 "Atlas of 100,000 years":"اطلس صد هزار سال","Enter the atlas →":"رفتن به اطلس ←",
 "One interactive atlas of the Iranian plateau":"یک اطلس میان‌کنشی از فلات ایران","Reading the archive":"خواندن بایگانی",
 "100,000 years of human evidence — from Neanderthal caves in the Zagros to the fall of the Sasanians, and on to 1979":"صد هزار سال گواه آدمی: از اشکفت‌های نئاندرتال در زاگرس تا فروپاشی ساسانیان، و از آن پس تا ۱۹۷۹",
 "Writing":"دبیره","Periods":"روزگاران","Grammar":"دستور زبان","Vocabulary":"واژگان","Persepolis":"تخت جمشید","Linear Elamite":"ایلامی خطی",
 "← Proto-Elamite":"→ ایلامی آغازین","← Atlas":"→ اطلس","The Elamite Language":"زبان ایلامی",
 "Iran's oldest attested tongue — a language isolate with no known relatives":"کهن‌ترین زبان گواهی‌شده در ایران؛ زبانی تنها، بی خویشاوندی شناخته‌شده",
 "Three Writing Systems":"سه دبیره","Language Periods":"روزگاران زبان","Cuneiform Sign System":"دستگاه نشانه‌های میخی",
 "Key Vocabulary":"واژگان کلیدی","Major Inscriptions":"سنگ‌نبشته‌های برجسته","Persepolis Fortification Archive":"بایگانی باروی تخت جمشید",
 "Linear Elamite and the 2022 Decipherment":"ایلامی خطی و خوانش ۲۰۲۲","Language Relationships":"خویشاوندی‌های زبانی","Bibliography":"فهرست سرچشمه‌ها",
 "Tablet":"گل‌نبشته","Numbers":"شماره‌ها","Content":"درون‌مایه","Transcriptions":"آوانویسی‌ها","Decipherment":"خوانش",
 "Sign List →":"فهرست نشانه‌ها ←","Corpus →":"پیکره ←","Elamite →":"ایلامی ←","Proto-Elamite Script":"دبیرهٔ ایلامی آغازین",
 "The world's oldest large-scale undeciphered writing system":"کهن‌ترین دبیرهٔ گسترده و ناخواندهٔ جهان",
 "Most Frequent Non-Numerical Signs":"پربسامدترین نشانه‌های ناشمارشی","Numerical Value Signs":"نشانه‌های شمارشی",
 "Signs by Semantic Category":"نشانه‌ها بر پایهٔ زمینه","How a Tablet Works":"گل‌نبشته چگونه کار می‌کند","The Four Counting Systems":"چهار شیوهٔ شمارش",
 "What the Tablets Record":"گل‌نبشته‌ها چه می‌نگارند","Reading Tablet Transcriptions":"خواندن آوانویسی گل‌نبشته‌ها",
 "Anthroponomical Sequences — Personal Names & Titles?":"رشته‌نام‌ها: نام‌ها و فرنام‌های کسان؟",
 "Sites & Chronological Phases":"جایگاه‌ها و لایه‌های زمانی","State of Decipherment":"خوانش تا کجا رسیده است","Integrated Bibliography":"فهرست یکپارچهٔ سرچشمه‌ها",
 "← PE Overview":"→ نمای فراگیر ایلامی آغازین","Sign List":"فهرست نشانه‌ها","Collections":"گنجینه‌ها","Key Tablets":"گل‌نبشته‌های کلیدی",
 "RTI Images":"نگاره‌های RTI","Live Search":"جست‌وجوی زنده","Digitization":"دیجیتال‌سازی","Proto-Elamite Tablet Corpus":"پیکرهٔ گل‌نبشته‌های ایلامی آغازین",
 "1,755 tablets · 3D/RTI images · CDLI access gateway":"۱٬۷۵۵ گل‌نبشته · نگاره‌های سه‌بعدی و RTI · درگاه دسترسی به CDLI",
 "Major Collections":"گنجینه‌های بزرگ","Key Published Tablets":"گل‌نبشته‌های کلیدی چاپ‌شده","3D & RTI Images":"نگاره‌های سه‌بعدی و RTI",
 "Live CDLI Search — Proto-Elamite Corpus":"جست‌وجوی زنده در CDLI: پیکرهٔ ایلامی آغازین","How to Read a CDLI Transliteration":"چگونه نویسه‌گردانی CDLI را بخوانیم",
 "Digitization History & Data Access":"پیشینهٔ دیجیتال‌سازی و دسترسی به داده‌ها",
 "Numerical (N)":"شمارشی (N)","Frequent":"پربسامد","Documented":"گواهی‌شده","Hapaxes":"تک‌کاربردها","Tablet Corpus →":"پیکرهٔ گل‌نبشته‌ها ←",
 "Proto-Elamite Sign Catalogue":"فهرست نشانه‌های ایلامی آغازین",
 "Complete reference · Meriggi M-numbers & Damerow-Englund N-numbers":"بنمایهٔ همه‌جانبه · شماره‌های M مریجی و شماره‌های N دامرو و انگلوند",
 "Corpus Frequency Distribution":"پخش بسامد در پیکره","Sign Reference Table":"فهرست بنمایه‌ای نشانه‌ها","Hapax Signs (~1,050)":"نشانه‌های تک‌کاربرد (نزدیک به ۱٬۰۵۰)",
 "M-number Register — M001 to M396":"فهرست شماره‌های M: از M001 تا M396","Complete Digital Sign List — CDLI":"فهرست دیجیتال همهٔ نشانه‌ها: CDLI",
 "All":"همه","Cereals":"دانه‌ها","Animals":"جانوران","Humans":"آدمیان","Vessels":"آوندها","Administrative":"دیوانی","Tier A (100+)":"ردهٔ A (۱۰۰+)",
 "What’s inside":"در این اطلس","What's inside":"در این اطلس","Open the atlas →":"گشودن اطلس ←","How to read the dates":"راهنمای خواندن زمان‌ها",
 "Interactive timeline & map · Zagros to the Sasanians":"گاه‌شمار و نقشهٔ میان‌کنشی · از زاگرس تا ساسانیان",
 /* full pages, map and tools (added with the content translation) */
 "Citation copied":"یادکرد رونوشت شد","Print / PDF":"چاپ / PDF","Print this page or save it as a PDF":"این برگه را چاپ کنید یا PDF بگیرید",
 "Living language":"زبان زنده","Endangered language":"زبان رو به خاموشی","Extinct language":"زبان از میان رفته","Historical people":"مردمی از روزگاران کهن",
 "Language family":"خانوادهٔ زبانی","Language":"زبان","Status":"چگونگی","Span":"گسترهٔ زمانی","Overview":"نمای فراگیر","The peoples of Iran":"مردمان ایران",
 "Endangered":"رو به خاموشی","Topics":"زمینه‌ها","Wikimedia Commons":"ویکی‌انبار","No kingdom yet":"هنوز پادشاهی‌ای نیست","Show":"نمایش",
 "Dynasty":"دودمان","Capital":"پایتخت","Period":"روزگار","Rulers here":"فرمانروایان","Coinage":"سکه","Date or interpretation debated":"زمان یا برداشت چالش‌برانگیز",
 "View on the map":"دیدن روی نقشه","View on the map ↗":"دیدن روی نقشه ↖","Show on the map ↗":"نمایش روی نقشه ↖","Open full page":"گشودن برگهٔ کامل","Open full page ↗":"گشودن برگهٔ کامل ↖","Focus on map":"نمایش روی نقشه","Copy link":"رونوشت پیوند","Related events":"رویدادهای پیوسته",
 "No entries match. Clear the search box or turn categories back on.":"هیچ نوشتاری یافت نشد. جعبهٔ جست‌وجو را پاک کنید یا دسته‌ها را دوباره روشن کنید.",
 "Jump to":"رفتن به","Filtered to":"پالوده بر","Showing all eras":"نمایش همهٔ روزگاران","Showing all periods":"نمایش همهٔ روزگاران",
 "Each era gets equal space here. Switch to true scale to see how thin recorded history is.":"اینجا هر روزگار جای برابر دارد. به مقیاس راستین بروید تا ببینید تاریخ نوشته‌شده چه باریک است.",
 "Pre-Iron Age":"پیش از روزگار آهن","Later heritage":"یادگار روزگاران پسین","Alexander & the Seleucids":"اسکندر و سلوکیان",
 "Who ruled Iran — and what was happening elsewhere — in a chosen year":"در سالی که برمی‌گزینید چه کسی بر ایران فرمان می‌راند و در جاهای دیگر چه می‌گذشت",
 "City":"شهر","Theme":"زمینه","Inscription":"سنگ‌نبشته","Page":"برگه","Kingdom":"پادشاهی","Reset the view, filters and layout to defaults":"بازگرداندن نما، پالایه‌ها و چیدمان به حالت آغازین",
 "Political map":"نقشهٔ فرمانروایی‌ها","Unknown":"ناشناخته","Persian Royal Road":"راه شاهی ایران","Silk Road (Iran leg)":"راه ابریشم (بخش ایران)","Lapis-lazuli route":"راه لاجورد",
 "Achaemenid Empire":"شاهنشاهی هخامنشی","Median Kingdom":"پادشاهی ماد","Elam":"ایلام","Parthian Empire":"شاهنشاهی اشکانی","Sasanian Empire":"شاهنشاهی ساسانی",
 "Seleucid Empire":"شاهنشاهی سلوکی","Assyrian Empire":"امپراتوری آشور","Babylonia":"بابل","Safavid Empire":"پادشاهی صفوی","Qajar Iran":"ایران قاجاری",
 "Afsharid Empire":"پادشاهی افشاری","Zand Dynasty":"دودمان زند","Rashidun Caliphate":"خلافت راشدین","Umayyad Caliphate":"خلافت امویان","Abbasid Caliphate":"خلافت عباسیان",
 "Samanid Empire":"پادشاهی سامانی","Ghaznavid Empire":"پادشاهی غزنوی","Seljuk Empire":"پادشاهی سلجوقی","Khwarazmian Empire":"پادشاهی خوارزمشاهی","Ilkhanate":"ایلخانان",
 "Mongol Empire":"امپراتوری مغول","Timurid Empire":"پادشاهی تیموری","Ottoman Empire":"امپراتوری عثمانی","Byzantine Empire":"امپراتوری بیزانس","Roman Empire":"امپراتوری روم",
 "Urartu":"اورارتو","Mannaea":"ماننا","Scythians (Saka)":"سکاها","Bactria":"باختر","Kushan Empire":"پادشاهی کوشانی","Hephthalites":"هپتالیان","Persia (Iran)":"پارس (ایران)",
 "The great Turkish empire of Anatolia and the Arab lands, for centuries the western rival of Safavid and Qajar Iran.":"امپراتوری بزرگ ترکان در آناتولی و سرزمین‌های عرب، که سده‌ها رقیب باختری ایرانِ صفوی و قاجاری بود.",
 "The Christian Eastern Roman Empire of Constantinople, locked in centuries of frontier war with Sasanian Iran.":"امپراتوری مسیحی روم خاوری به پایتختی قسطنطنیه، که سده‌ها با ایران ساسانی بر سر مرزها می‌جنگید.",
 "Rome, the Mediterranean superpower whose eastern frontier met the Parthian and then Sasanian empires of Iran.":"روم، ابرقدرت مدیترانه، که مرز خاوری‌اش به شاهنشاهی اشکانی و سپس ساسانی ایران می‌رسید.",
 "An Iron Age kingdom south of Lake Urmia, caught between Assyria, Urartu and the rising Medes.":"پادشاهی‌ای از روزگار آهن در جنوب دریاچهٔ ارومیه، گرفتار میان آشور، اورارتو و مادهای رو به برآمدن.",
 "Iranian-speaking horse nomads of the steppe whose confederations raided and traded with the settled empires of Iran.":"کوچ‌نشینان سوارکار ایرانی‌زبان دشت‌ها، که اتحادیه‌هایشان با شاهنشاهی‌های یکجانشین ایران هم می‌جنگیدند و هم داد و ستد می‌کردند.",
 "reigned":"فرمان راند","m.":"همسر:","Event":"رویداد","debated":"چالش‌برانگیز","read more":"بیشتر بخوانید","link debated or indirect":"پیوند چالش‌برانگیز یا با میانجی","Guided tour":"گشت راهنما","Next":"پسین","Link to this view copied":"پیوند این نما رونوشت شد","Copy a link to exactly this view":"رونوشت پیوندی به همین نما",
 "Copied to clipboard & downloaded":"رونوشت شد و بارگیری شد","Sign in":"ورود","Signed out":"بیرون آمدید","Delete":"پاک کردن","Confirm?":"مطمئنید؟","Added":"افزوده شد",
 "Edit event":"ویرایش رویداد","Add event":"افزودن رویداد","Please enter a title.":"لطفاً عنوانی بنویسید.","Not signed in.":"وارد نشده‌اید.",
 "The Iranian Heritage — interactive atlas":"یادگار ایران — اطلس میان‌کنشی",
 "Sign out":"خروج",
"Change password":"گذرواژهٔ نو",
"Current password":"گذرواژهٔ کنونی",
"New password":"گذرواژهٔ نو",
"Confirm new":"تکرار گذرواژهٔ نو",
"Update password":"نو کردن گذرواژه",
"Cancel":"رها کردن",
"Sign in to add events, write articles and manage your content. Accounts are stored in this browser only.":"برای افزودن رویداد، نوشتن جستار و سامان دادن به نوشته‌هایتان وارد شوید. حساب‌ها تنها در همین مرورگر نگه داشته می‌شوند.",
"Appearance":"نما",
"Choose how the atlas looks. Your choice is saved in this browser.":"چهرهٔ اطلس را برگزینید. گزینش شما در همین مرورگر نگه داشته می‌شود.",
"Choose how the atlas looks. Your choice is saved in this browser and shared with the atlas.":"چهرهٔ اطلس را برگزینید. گزینش شما در همین مرورگر نگه داشته می‌شود و در اطلس هم به کار می‌رود.",
"Your content":"نوشته‌های شما",
"Events you add are stored in this browser. Edit or delete them here, or open one to add a full article, photos and sources.":"رویدادهایی که می‌افزایید در همین مرورگر نگه داشته می‌شوند. از اینجا ویرایش یا پاکشان کنید، یا یکی را بگشایید تا جستاری کامل، عکس و سرچشمه بر آن بیفزایید.",
"＋ Add event":"＋ افزودن رویداد",
"Add a new event":"افزودن رویداد تازه",
"Team & access":"گروه و دسترسی",
"Manage who can add and edit content in this atlas. Admins can add new users and change roles.":"روشن کنید چه کسانی می‌توانند در این اطلس نوشته بیفزایند یا ویرایش کنند. سرپرستان می‌توانند کاربر تازه بیفزایند و نقش‌ها را دگرگون کنند.",
"Manage users":"کاربران",
"Users & roles":"کاربران و نقش‌ها",
"Username":"نام کاربری",
"Password":"گذرواژه",
"Role":"نقش",
"User — edit content":"کاربر — ویرایش نوشته‌ها",
"Admin — edit + manage users":"سرپرست — ویرایش و کار با کاربران",
"Year":"سال",
"Era":"گاه‌شماری",
"Display date":"تاریخ نمایشی",
"(optional)":"(دلخواه)",
"Title":"سرنام",
"Category":"دسته",
"Place":"جا",
"Latitude":"پهنای جغرافیایی",
"Longitude":"درازای جغرافیایی",
"📍 Pick location on the map":"📍 برگزیدن جا روی نقشه",
"Short summary":"چکیدهٔ کوتاه",
"Full description":"شرح کامل",
"Image":"تصویر",
"(URL, or a Wikimedia “File:Name.jpg”)":"(نشانی، یا «File:Name.jpg» در ویکی‌انبار)",
"Image credit":"سرچشمهٔ تصویر",
"UNESCO note":"یادداشت یونسکو",
"Date or interpretation is debated":"تاریخ یا برداشت چالش‌برانگیز است",
"Save event":"نگه‌داشتن رویداد",
"Export added ▾":"برون‌بری افزوده‌ها ▾",
"Sign in to add or edit events.":"برای افزودن یا ویرایش رویدادها وارد شوید.",
"Accounts are stored only in this browser (hashed). This is a convenience layer for content authorship, not a security boundary.":"حساب‌ها تنها در همین مرورگر (به‌صورت درهم‌شده) نگه داشته می‌شوند. این لایه تنها برای آسانی نویسندگی است، نه سدی برای پاسداری.",
"Profile and settings":"نمایه و پیکربندی",
"Theme and settings":"پوسته و پیکربندی",
"Theme & settings":"پوسته و پیکربندی",
"Show / hide":"نمایش / پنهان",
"Warm parchment":"پوست گرم",
"Match system":"همسان با سیستم",
"auto, e.g. “c. 550 BCE”":"خودکار، مانند «حدود ۵۵۰ پ.م.»",
"Name of the event or site":"نام رویداد یا جایگاه",
"e.g. Fars, Iran":"مانند پارس، ایران",
"One or two sentences shown on the card":"یکی دو جمله که روی کارت نشان داده می‌شود",
"Longer article shown in the “read more” panel. Blank lines separate paragraphs.":"جستار بلندتری که در بخش «بیشتر بخوانید» نشان داده می‌شود. خط خالی بندها را از هم جدا می‌کند.",
"https://…  or  File:Persepolis.jpg":"https://…  یا  File:Persepolis.jpg",
"e.g. Photo: Jane Doe / CC BY-SA 4.0":"مانند عکس: نام عکاس / CC BY-SA 4.0",
"e.g. UNESCO 1979":"مانند یونسکو ۱۹۷۹",
"Copy all admin-added events as JSON":"رونوشت همهٔ رویدادهای افزوده به‌صورت JSON",
"Events you have added":"رویدادهایی که افزوده‌اید",
"Show / hide password":"نمایش / پنهان کردن گذرواژه",
"Toggle password visibility":"نمایش / پنهان کردن گذرواژه",
"A living archive: figures and dates reflect published scholarship as of 2026; new excavations regularly revise prehistoric dates. Map tiles © OpenStreetMap contributors & Esri. Historical borders © the historical-basemaps project (CC-BY-SA). Photos via Wikimedia Commons under their respective licences.":"بایگانی‌ای زنده: شمارها و تاریخ‌ها بر پایهٔ پژوهش‌های چاپ‌شده تا ۲۰۲۶ است و کاوش‌های تازه تاریخ‌های پیش از تاریخ را پیوسته بازبینی می‌کنند. کاشی‌های نقشه © همکاران OpenStreetMap و Esri. مرزهای تاریخی © طرح historical-basemaps (CC-BY-SA). عکس‌ها از ویکی‌انبار، با پروانه‌های خودشان.",
"Your account & content":"حساب و نوشته‌های شما",
"Signing in, adding events and managing your content all happen inside the interactive atlas.":"ورود، افزودن رویداد و سامان دادن به نوشته‌ها همه در اطلس میان‌کنشی انجام می‌شود.",
 "borders ©":"مرزها ©",
 "Numerical":"شمارشی","Undetermined":"ناروشن","D (hapax)":"D (تک‌کاربرد)","Search M288, cereals, vessel…":"جست‌وجو: M288، دانه‌ها، ظرف…",
 "Living archive":"بایگانی زنده","What’s new in the atlas":"تازه‌های اطلس","News":"خبرها","Latest updates":"تازه‌ترین دگرگونی‌ها","Each update of the site, as it goes live: what changed, and where to see it.":"هر دگرگونی تارنما، همان روز که دیدنی می‌شود: چه چیزی تازه شد و کجا آن را ببینید.","Pages edited, day by day":"برگه‌های ویرایش‌شده، روز به روز","Every atlas page that is added, corrected or translated.":"هر برگهٔ اطلس که افزوده، درست یا به پارسی برگردانده می‌شود.",
"Every page that is added, corrected or translated is listed here, day by day.":"هر برگه‌ای که افزوده، درست یا به پارسی برگردانده می‌شود، روز به روز اینجا می‌آید.",
 "Page texts are in English for now.":"نوشته‌های این برگه هنوز به انگلیسی است.",
 "Entry texts are in English for now.":"نوشتارها هنوز به انگلیسی است."
};

/* periods (full and short names), dynasties, themes */
var ERA = {pal:"پارینه‌سنگی",epi:"فراپارینه‌سنگی",neo:"نوسنگی",chal:"مس‌سنگی",bronze:"روزگار مفرغ و ایلام",
 iron:"روزگار آهن: مانناها، اورارتو و مادها",ach:"پارس هخامنشی",hel:"اسکندر و سلوکیان",par:"شاهنشاهی اشکانی",sas:"شاهنشاهی ساسانی",later:"یادگار روزگاران پسین"};
var SHORT = {"Iron Age":"روزگار آهن","Achaemenid":"هخامنشی","Seleucid":"سلوکی","Parthian":"اشکانی","Sasanian":"ساسانی"};
var DYN = {elamite:"ایلام (اوان تا ایلام نو)",gutian:"پادشاهان گوتی",marhashi:"پادشاهی مرهشی",median:"پادشاهی ماد",
 achaemenid:"شاهنشاهی هخامنشی",seleucid:"شاهنشاهی سلوکی",parthian:"شاهنشاهی اشکانی",persis:"پادشاهی پارس",elymais:"پادشاهی الیمایی",
 characene:"میشان (خاراکنه)",adiabene:"حدیاب",sasanian:"شاهنشاهی ساسانی",tahirid:"طاهریان",saffarid:"صفاریان",samanid:"سامانیان",
 ziyarid:"زیاریان",buyid:"بوییان",ghaznavid:"غزنویان",seljuk:"سلجوقیان بزرگ",khwarazmian:"خوارزمشاهیان",ilkhanate:"ایلخانان (ایران مغول)",
 timurid:"تیموریان",aqqoyunlu:"آق‌قویونلو",dabuyid:"دابوییان طبرستان",bavandid:"باوندیان طبرستان",alavid:"علویان طبرستان",
 sajid:"ساجیان آذربایجان",sallarid:"سالاریان (مسافریان)",hasanwayhid:"حسنویان",kakuyid:"کاکوییان",ghurid:"غوریان",
 seljukkerman:"سلجوقیان کرمان",eldiguzid:"ایلدگزیان (اتابکان آذربایجان)",salghurid:"سلغریان (اتابکان پارس)",
 hazaraspid:"هزاراسپیان (اتابکان لر)",kartid:"کرتیان هرات",chobanid:"چوپانیان",injuid:"اینجوییان پارس",muzaffarid:"مظفریان",
 jalayirid:"جلایریان",sarbadar:"سربداران خراسان",karakoyunlu:"قراقویونلو",safavid:"شاهنشاهی صفوی",afsharid:"افشاریان",
 zand:"زندیان",qajar:"ایران قاجاری",pahlavi:"پهلوی"};
var CAT = {site:"جاها و بازمانده‌های آدمی",state:"پادشاهی‌ها و رویدادها",culture:"دین، هنر و زندگی روزانه",sage:"سرایندگان، دانشمندان و فرزانگان",
 writing:"دبیره و سنگ‌نبشته",context:"آسیای باختری گسترده",env:"آب‌وهوا و زیست‌بوم",diaspora:"یافته‌های ایرانی در برون‌مرز",
 museum:"موزه‌های هنر ایرانی",resistance:"ایستادگی و شورش‌ها"};
var WORLD = {"Mesopotamia, Greece & Rome":"میان‌رودان، یونان و روم","India":"هند","China":"چین",
 "Ubaid culture":"فرهنگ عبید","Uruk period":"روزگار اوروک","Sumerian city-states":"شهرپادشاهی‌های سومری","Akkadian empire":"شاهنشاهی اکد",
 "Gutian period":"روزگار گوتی","Isin–Larsa period":"روزگار ایسین و لارسا","Warring States, last years":"واپسین سال‌های پادشاهی‌های ستیزنده",
 "Ur III":"دودمان سوم اور","Old Babylonian period":"بابل کهن","Kassite Babylonia":"بابل کاسی","Middle Assyria":"آشور میانه",
 "Neo-Assyrian empire":"شاهنشاهی آشور نو","Neo-Babylonian empire":"شاهنشاهی بابل نو","Persian Babylonia · Archaic Greece":"بابل در دست پارس · یونان کهن",
 "Classical Greece":"یونان کلاسیک","Hellenistic world · Roman Republic":"جهان هلنی · جمهوری روم","Roman empire":"امپراتوری روم",
 "Eastern Roman (Byzantine) empire":"روم شرقی (بیزانس)","Ottoman empire":"عثمانی","Republic of Turkey":"جمهوری ترکیه",
 "Mehrgarh and early farming":"مهرگره و نخستین کشاورزی","Indus civilisation":"فرهنگ درهٔ سند","Vedic period":"روزگار ودایی","Mahajanapadas":"مهاجنپدها",
 "Maurya empire":"شاهنشاهی موریا","Shunga, Indo-Greek and Saka kingdoms":"شونگه، هندویونانیان و سکاها","Kushan empire":"شاهنشاهی کوشانی",
 "Gupta empire":"شاهنشاهی گوپته","Regional kingdoms":"پادشاهی‌های بومی","Delhi Sultanate":"پادشاهی دهلی","Mughal empire":"گورکانیان هند",
 "British Raj":"هند بریتانیا","Republic of India":"جمهوری هند","Neolithic cultures":"فرهنگ‌های نوسنگی","Xia (traditional)":"شیا (نیمه‌افسانه‌ای)",
 "Shang":"شانگ","Zhou":"ژو","Qin":"چین (کین)","Han":"هان","Three Kingdoms · Jin":"سه پادشاهی · جین","Northern and Southern dynasties":"دودمان‌های شمالی و جنوبی",
 "Sui":"سویی","Tang":"تانگ","Five Dynasties":"پنج دودمان","Song":"سونگ","Yuan":"یوان","Ming":"مینگ","Qing":"چینگ",
 "Republic of China":"جمهوری چین","People's Republic":"جمهوری مردم چین"};
Object.keys(SHORT).forEach(function (k) { D[k] = SHORT[k]; });
Object.keys(WORLD).forEach(function (k) { D[k] = WORLD[k]; });
var tableReady = false;
function buildTable() {
  if (tableReady) return; tableReady = true;
  (window.ERAS || []).forEach(function (e) { if (ERA[e.id]) { D[e.name] = ERA[e.id]; D[e.name.split(":")[0]] = D[e.name.split(":")[0]] || ERA[e.id].split(":")[0]; } });
  (window.DYNASTIES || []).forEach(function (d) { if (DYN[d.id]) D[d.name] = DYN[d.id]; });
  var C = window.CATS || {}; Object.keys(C).forEach(function (k) { if (CAT[k]) D[C[k].name] = CAT[k]; });
  (window.TOPICS || []).forEach(function (t) { if (t.fa) D[t.name] = t.fa; });
}

/* ---------- numbers and dates ---------- */
var FD = "۰۱۲۳۴۵۶۷۸۹";
function digits(s) { return String(s).replace(/\d/g, function (d) { return FD[d]; }).replace(/(\d|[۰-۹]),(?=[\d۰-۹]{3})/g, "$1٬"); }
var DATE_RE = /^(c\.\s*|from\s+|From\s+|before\s+|Before\s+)?[\d,]+(\s*(BCE|CE|ka|years ago))?(\s*[–—-]\s*(c\.\s*)?[\d,]+(\s*(BCE|CE|ka|years ago))?)?(\s*\((est\.|origins debated)[^)]*\))?$/;
function faDate(s) {
  return digits(s.replace(/\bc\.\s*/g, "نزدیک به ").replace(/^(from|From)\s+/, "از ").replace(/^(before|Before)\s+/, "پیش از ")
    .replace(/\bBCE\b/g, "پ.م.").replace(/\bCE\b/g, "م.").replace(/\bka\b/g, "هزار سال پیش").replace(/years ago/g, "سال پیش")
    .replace(/\s*[–—-]\s*/g, "\u200F – \u200F").replace(/\(est\. birth\)/, "(زادروز برآوردی)").replace(/\(origins debated\)/, "(خاستگاه چالش‌برانگیز)"));
}
var PATTERNS = [
  [/^(\d+) \/ (\d+) signs$/, function (m) { return digits(m[1]) + " از " + digits(m[2]) + " نشانه"; }],
  [/^(\d+) of (\d+) entries$/, function (m) { return digits(m[1]) + " از " + digits(m[2]) + " نوشتار"; }],
  [/^(.+) · (\d+) shown$/, function (m) { return tr(m[1]) + " · " + digits(m[2]) + " نوشتار"; }],
  [/^Snapshot of (.+)$/, function (m) { return "نمای سال " + faDate(m[1]); }],
  [/^In the atlas, within (\d+) years$/, function (m) { return "در اطلس، تا " + digits(m[1]) + " سال پیش و پس"; }],
  [/^Show (.+) on the map ↗$/, function (m) { return "نمایش " + faDate(m[1]) + " روی نقشه ↖"; }],
  [/^(early |late |mid-|mid )?(\d+)(st|nd|rd|th)(?:[–-](\d+)(?:st|nd|rd|th))? centur(y|ies) (BCE|CE)$/, function (m) {
    var pre = {"early ":"آغاز ","late ":"پایان ","mid-":"میانهٔ ","mid ":"میانهٔ "}[m[1] || ""] || "";
    return pre + (m[5] === "ies" ? "سده‌های " : "سدهٔ ") + digits(m[2]) + (m[4] ? "\u200F – \u200F" + digits(m[4]) : "") + " " + (m[6] === "BCE" ? "پ.م." : "م."); }],
  [/^§(\d+) — (.+)$/, function (m) { var r = tr(m[2]); return r == null ? null : "§" + digits(m[1]) + " — " + r; }],
  [/^(\d+) stops$/, function (m) { return digits(m[1]) + " ایستگاه"; }],
  [/^(\d+) \/ (\d+)$/, function (m) { return digits(m[1]) + " از " + digits(m[2]); }],
  [/^Show all (\d+)$/, function (m) { return "نمایش همهٔ " + digits(m[1]); }],
  [/^The Iranian Heritage — interactive atlas · (.+)$/, function (m) { return "یادگار ایران — اطلس میان‌کنشی · " + m[1]; }],
  [/^(\d+) CE[–-]now$/, function (m) { return digits(m[1]) + " م. تا امروز"; }],
  [/^((?:c\. )?[\d,]+(?: [–-] [\d,]+)? (?:BCE|CE)) · (.+)$/, function (m) { return faDate(m[1]) + " · " + m[2]; }],
  [/^(about )?([\d,]+) years ago$/, function (m) { return (m[1] ? "حدود " : "") + digits(m[2]) + " سال پیش"; }],
  [/^about (\d+) years?$/, function (m) { return "حدود " + digits(m[1]) + " سال"; }],
  [/^([\d.]+)° ([NS]), ([\d.]+)° ([EW])$/, function (m) { return digits(m[1]) + "° " + (m[2] === "N" ? "شمالی" : "جنوبی") + "، " + digits(m[3]) + "° " + (m[4] === "E" ? "خاوری" : "باختری"); }],
  [/^Capital: (.+)$/, function (m) { return "پایتخت: " + m[1]; }],
  [/^The (.+) and its reach · via Wikimedia Commons$/, function (m) { return m[1] + " و گسترهٔ آن · ویکی‌انبار"; }],
  [/^Nothing recorded this close to (.+)\.$/, function (m) { return "در این نزدیکیِ " + faDate(m[1]) + " چیزی ثبت نشده است."; }],
  [/^Signed in as (.+)$/, function (m) { return "واردشده با نام " + m[1]; }],
  [/^Coinage of the (.+) · via Wikimedia Commons$/, function (m) { return "سکهٔ " + m[1] + " · ویکی‌انبار"; }],
  [/^(.+) · Coinage of the (.+) · via Wikimedia Commons$/, function (m) { return m[1] + " · سکهٔ " + m[2] + " · ویکی‌انبار"; }],
  [/^(.+) · Wikimedia Commons$/, function (m) { return /[A-Za-z]{3}/.test(m[1]) ? null : m[1] + " · ویکی‌انبار"; }]
];
function tr(s) {
  if (D.hasOwnProperty(s)) return D[s];
  if (DATE_RE.test(s) && /\d/.test(s)) return faDate(s);
  for (var i = 0; i < PATTERNS.length; i++) { var m = s.match(PATTERNS[i][0]); if (m) return PATTERNS[i][1](m); }
  return null;
}
function T(s) { if (L !== "fa") return s; buildTable(); var r = tr(String(s).trim()); return r == null ? s : r; }
window.HVi18n = { lang: L, T: T, digits: digits, date: function (s) { return L === "fa" ? faDate(s) : s; } };
if (L !== "fa") { addToggle(); return; }

/* ---------- apply to the page (and to everything drawn later) ---------- */
var SKIP = "script,style,textarea,[contenteditable],.fp-article,.summary,.leaflet-control-attribution,.no-i18n";
function doText(n) {
  var raw = n.nodeValue; if (!raw || raw.length > 240) return;   // long prose is never in the dictionary
  var t = raw.trim(); if (!t || /[؀-ۿ]/.test(t) && !/\d/.test(t) && !/[A-Za-z]{3}/.test(t)) return;
  var p = n.parentElement; if (!p || p.closest(SKIP)) return;
  var r = tr(t); if (r == null || r === t) return;
  n.nodeValue = raw.replace(t, r);
  // Persian dates inside left-to-right boxes (the family tree, cards): isolate them so they read right-to-left
  if (/[۰-۹]/.test(r) && p.childNodes.length === 1 && !p.hasAttribute("dir")) p.setAttribute("dir", "rtl");
}
function doAttrs(el) {
  ["placeholder", "title", "aria-label"].forEach(function (a) {
    var v = el.getAttribute && el.getAttribute(a); if (!v) return;
    var r = tr(v.trim()); if (r != null && r !== v) el.setAttribute(a, r);
  });
}
function walk(root) {
  if (root.nodeType === 3) { doText(root); return; }
  if (root.nodeType !== 1 || root.closest && root.closest(SKIP)) return;
  doAttrs(root);
  var w = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, null), n;
  while ((n = w.nextNode())) { if (n.nodeType === 3) doText(n); else doAttrs(n); }
}
var pending = [], raf = 0;
function flush() { raf = 0; var list = pending; pending = []; list.forEach(walk); }
function queue(n) { pending.push(n); if (!raf) raf = requestAnimationFrame(flush); }
function start() {
  var paged = window.HVFaPages && window.HVFaPages();
  buildTable(); walk(document.body); addToggle(); if (!paged) addNote();
  new MutationObserver(function (muts) {
    muts.forEach(function (m) {
      if (m.type === "characterData") queue(m.target);
      else m.addedNodes.forEach(queue);
    });
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
  document.title = document.title.replace("The Iranian Heritage", "یادگار ایران").replace("Atlas", "اطلس");
}
function addNote() {
  // a one-line note at the top of every full page: entry texts are still English
  var run = function () {
    if (!window.FA_EV) document.querySelectorAll(".fp-hero:not([data-fa-note])").forEach(function (h) {   // none once the atlas texts are translated
      h.setAttribute("data-fa-note", "1");
      var n = document.createElement("p"); n.className = "fa-note"; n.textContent = D["Entry texts are in English for now."];
      h.insertAdjacentElement("afterend", n);
    });
    document.querySelectorAll(".el-hero:not([data-fa-note]),.pe-hero:not([data-fa-note]),.tc-hero:not([data-fa-note]),.sl-hero:not([data-fa-note]),.hero-landing:not([data-fa-note])").forEach(function (h) {
      h.setAttribute("data-fa-note", "1");
      var host = h.querySelector(".wrap,.hero-in,.el-hero-in,.pe-hero-in,.tc-hero-in,.sl-hero-in") || h;
      var n = document.createElement("p"); n.className = "fa-note fa-note-hero"; n.textContent = D["Page texts are in English for now."];
      host.appendChild(n);
    });
  };
  run();
  new MutationObserver(run).observe(document.body, { childList: true, subtree: true });
}
function addToggle() {
  var go = function () {
    var tools = document.querySelector(".masthead-tools,.site-nav,.topnav"); if (!tools || tools.querySelector(".lang-btn")) return;
    var b = document.createElement("button"); b.type = "button"; b.className = "iconbtn ghost2 lang-btn no-i18n";
    b.textContent = L === "fa" ? "English" : "پارسی"; b.lang = L === "fa" ? "en" : "fa";
    b.title = L === "fa" ? "Switch to English" : "نمایش به پارسی";
    b.addEventListener("click", function () {
      try { localStorage.setItem("hv-lang", L === "fa" ? "en" : "fa"); } catch (e) {}
      var u = new URL(location.href);
      if (u.searchParams.has("lang")) { u.searchParams.delete("lang"); location.replace(u.toString()); }
      else location.reload();
    });
    tools.insertBefore(b, tools.firstChild);
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else go();
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
