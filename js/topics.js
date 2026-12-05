/* ============================================================
   histoviz — topic pages: cities, themes, inscriptions, people.
   Each topic gathers the atlas's own events automatically:
     r   (km) — events within this distance of lat/lng
     kw  — regex source matched against an event's title + place
     ev  — explicit event ids always included
   Rendered by js/fullpage.js at #topic=<id>. All prose is original.
   ============================================================ */
(function(){
const W=t=>({label:"Wikipedia — "+t.replace(/_/g," "),url:"https://en.wikipedia.org/wiki/"+t.replace(/ /g,"_")});
const U=(n,name)=>({label:"UNESCO World Heritage — "+name,url:"https://whc.unesco.org/en/list/"+n+"/"});

window.TOPIC_KINDS=[
  {key:"city",  label:"Cities",        sub:"capitals and great cities"},
];

window.TOPICS=[
/* ---------------- Cities ---------------- */
{id:"susa",kind:"city",name:"Susa",fa:"شوش",sub:"Elamite capital and Achaemenid royal city",
 lat:32.19,lng:48.25,r:6,kw:"\\bSusa\\b|Shush",color:"#8A5A2B",
 facts:[["Province","Khuzestan, Iran"],["Settled","c. 4200 BCE"],["Capital of","Elam; Achaemenid winter residence"],["UNESCO","2015"]],
 img:{file:"Apadana_palace_-_Susa_-_Iran.jpg",credit:"Remains of the Apadana of Darius I at Susa"},
 gallery:[{file:"Archers_frieze_Darius_1st_Palace_Suse_Louvre_AOD_488_a.jpg",credit:"Glazed-brick archers from Darius I's palace at Susa, now in the Louvre"},
          {file:"Shush_Castle_and_the_ruins_of_the_ancient_city_of_Susa_03.jpg",credit:"The excavators' castle above the mounds of Susa"}],
 body:["Susa is one of the oldest cities on earth. Its first settlers raised a great platform on the Khuzestan plain around 4200 BCE, and for the next four thousand years the city was rebuilt on its own ruins. Here some of the world's earliest writing appears: clay tokens, then Proto-Elamite tablets.",
       "For most of the Bronze and Iron Ages Susa was a capital of Elam, alternately ruled from the highlands of Anshan and fought over with the cities of Mesopotamia. Elamite kings carried Mesopotamian trophies home to it — the law stele of Hammurabi was excavated here. The Assyrian king Ashurbanipal sacked the city around 646 BCE.",
       "Darius I made Susa an imperial residence, building a palace and a great columned hall whose glazed-brick archers still impress. Alexander held the mass Susa weddings here in 324 BCE. The city lived on through the Seleucid, Parthian and Sasanian centuries and into the Islamic period before fading; French excavators began digging its mounds in the 1880s."],
 refs:[W("Susa"),U(1455,"Susa")]},

{id:"persepolis",kind:"city",name:"Persepolis",fa:"تخت جمشید",sub:"Ceremonial capital of the Achaemenids",
 lat:29.935,lng:52.891,r:3,kw:"Persepolis|Takht-e Jamshid",color:"#2B4C7E",
 facts:[["Province","Fars, Iran"],["Founded","c. 518 BCE by Darius I"],["Destroyed","330 BCE, by Alexander"],["UNESCO","1979"]],
 img:{file:"Persepolis001.jpg",credit:"The Apadana stairway and columns at Persepolis"},
 gallery:[{file:"2018-09-21_Iran,_Persepolis,_Tachara_(from_the_southeast).jpg",credit:"The Tachara, Darius I's palace"}],
 body:["Darius I began building Persepolis — Parsa to its makers — around 518 BCE on a terrace at the foot of the Mountain of Mercy, and Xerxes and Artaxerxes I completed it. Its Persian name, Takht-e Jamshid, 'the throne of Jamshid', ties the ruins to the legendary king of the Iranian epic.",
       "It was a ceremonial and administrative heart rather than a crowded city. The reliefs of the Apadana stairways show delegations from across the empire bringing gifts, and thousands of Elamite clay tablets from its fortification wall and treasury record rations, wages and travel — a rare window on how the empire actually worked.",
       "Alexander captured Persepolis in 330 BCE and the palaces burned. The terrace remained a symbol of Persian kingship: the kings of Persis and the Sasanians ruled nearby at Istakhr, and later visitors left inscriptions on its walls."],
 refs:[W("Persepolis"),U(114,"Persepolis")]},

{id:"pasargadae",kind:"city",name:"Pasargadae",fa:"پاسارگاد",sub:"First capital of the Persian empire",
 lat:30.194,lng:53.167,r:5,kw:"Pasargad",color:"#2B4C7E",
 facts:[["Province","Fars, Iran"],["Founded","c. 546 BCE by Cyrus the Great"],["Known for","Tomb of Cyrus; the earliest Persian garden"],["UNESCO","2004"]],
 img:{file:"Pasargad_Tomb_Cyrus3.jpg",credit:"The tomb of Cyrus the Great"},
 body:["Cyrus the Great founded Pasargadae on the Murghab plain after his victory over the Median king Astyages, traditionally on the site of the battle. It was the first capital of the Achaemenid empire.",
       "Rather than a walled city it was a royal park: palaces and pavilions set among water channels laid out in a four-part plan — the earliest known form of the Persian garden, the chahar bagh. On the plain stands the stepped stone tomb of Cyrus, which Alexander visited and ordered restored.",
       "Darius moved the ceremonial centre to Persepolis, but Pasargadae kept its role as the place where Achaemenid kings were invested."],
 refs:[W("Pasargadae"),U(1106,"Pasargadae")]},

{id:"ecbatana",kind:"city",name:"Ecbatana (Hamadan)",fa:"هگمتانه",sub:"Capital of the Medes, summer seat of kings",
 lat:34.80,lng:48.52,r:10,kw:"Ecbatana|Hamadan|Hegmataneh",color:"#5E7A3A",
 facts:[["Province","Hamadan, Iran"],["Old Persian","Hagmatana"],["Capital of","Media; Achaemenid and Parthian summer residence"],["Today","the city of Hamadan"]],
 img:{file:"Hegmataneh.jpg",credit:"Excavations on the Hegmataneh mound in Hamadan"},
 gallery:[{file:"Ganjnameh Cuneiform Inscriptions of Darius I and Xerxes I in Hamadan Iran.jpg",credit:"The Ganjnameh inscriptions of Darius I and Xerxes on Mount Alvand"}],
 body:["Ecbatana — Hagmatana, 'the place of gathering' — lay at the foot of Mount Alvand on the road from Mesopotamia to the plateau. Greek writers made it the capital of the Medes and told of its seven concentric walls, each painted a different colour.",
       "Under the Achaemenids it became a summer residence and treasury; Darius I and Xerxes carved trilingual inscriptions on the mountain above it, at Ganjnameh. The Parthian kings also summered here.",
       "The ancient city lies under modern Hamadan, which keeps the tombs of the physician Avicenna (Ibn Sina) and the poet Baba Taher, and the shrine venerated as that of Esther and Mordechai."],
 refs:[W("Ecbatana"),W("Hamadan")]},

{id:"ctesiphon",kind:"city",name:"Ctesiphon",fa:"تیسفون",sub:"Capital of the Parthians and Sasanians",
 lat:33.09,lng:44.58,r:2,kw:"Ctesiphon|Taq Kasra|Mada'in",color:"#7A3B5C",
 facts:[["Location","on the Tigris, south of Baghdad (Iraq)"],["Capital of","Parthian and Sasanian empires"],["Known for","Taq Kasra, the great vaulted hall"],["Fell","637 CE, to the Arab armies"]],
 img:{file:"001125-TaqKasra-Iraq-IMG_7914-2.jpg",credit:"Taq Kasra, the vaulted audience hall of the Sasanian palace"},
 body:["Ctesiphon grew up on the east bank of the Tigris, facing the Greek city of Seleucia. The Parthians made it their winter capital, and under the Sasanians it became the centre of a cluster of cities the Arabs later called al-Mada'in, 'the cities'.",
       "Its most famous monument, the Taq Kasra, is the brick vault of a Sasanian audience hall, usually credited to Khosrow I in the 6th century; it remains one of the largest single-span brick vaults ever built.",
       "Roman armies took the city several times — under Trajan, Lucius Verus and Septimius Severus — but it was the Arab conquest of 637 that ended its role; once Baghdad was founded upriver in 762, Ctesiphon declined to ruins."],
 refs:[W("Ctesiphon"),W("Taq Kasra")]},

{id:"istakhr",kind:"city",name:"Istakhr",fa:"استخر",sub:"Seat of the kings of Persis and cradle of the Sasanians",
 lat:29.98,lng:52.91,r:2.5,kw:"Istakhr|Estakhr|Stakhr",color:"#1f7a6d",
 facts:[["Province","Fars, Iran"],["Seat of","kings of Persis; Sasanian dynastic centre"],["Known for","temple of Anahita"],["Abandoned","by the 10th–11th century"]],
 img:{file:"Estakhr_Darafsh_(55).JPG",credit:"Ruins at Istakhr, near Persepolis"},
 body:["Istakhr lies a few kilometres north of Persepolis. After the Achaemenids it became the seat of the local rulers of Persis, the fratarakas and later kings who kept Persian traditions alive under Seleucid and Parthian overlords.",
       "According to the tradition preserved by al-Tabari, Sasan — eponymous ancestor of the Sasanians — was guardian of the fire temple of Anahita at Istakhr, and his family rose from there to overthrow the Parthians. The city remained a religious and dynastic centre throughout the Sasanian period.",
       "Istakhr resisted the Arab conquest fiercely and was taken in the 650s after heavy fighting. Shiraz soon replaced it as the capital of Fars, and Istakhr dwindled to a village and then to ruins."],
 refs:[W("Istakhr")]},

{id:"nishapur",kind:"city",name:"Nishapur",fa:"نیشابور",sub:"Jewel of Khorasan",
 lat:36.21,lng:58.80,r:10,kw:"Nishapur|Neyshabur|Nishabur",color:"#3E6E8E",
 facts:[["Province","Razavi Khorasan, Iran"],["Founded","Sasanian, by a king Shapur"],["Known for","turquoise, glazed pottery, Omar Khayyam"],["Sacked","1221, by the Mongols"]],
 img:{file:"Omar_Khayyam_Mausoleum_254.jpg",credit:"The mausoleum of Omar Khayyam at Nishapur"},
 body:["Nishapur takes its name from a Sasanian king — Nev-Shapur, 'the good [work] of Shapur'. It became one of the four great cities of Khorasan, enriched by the nearby turquoise mines and the Silk Road traffic.",
       "In the Islamic centuries it was the capital of the Tahirids and a leading city under the Samanids and Seljuks; Tughril Beg was proclaimed sultan here in 1037. Its potters produced some of the finest glazed ceramics of the age, and its scholars and poets included Omar Khayyam and Attar, both buried here.",
       "The Mongols destroyed Nishapur in 1221. The city was rebuilt nearby and survives today as a Khorasan market town proud of its poets."],
 refs:[W("Nishapur")]},

{id:"rey",kind:"city",name:"Rey (Rhages)",fa:"ری",sub:"The ancient city beneath Tehran's south",
 lat:35.58,lng:51.44,r:7,kw:"\\bRey\\b|\\bRai\\b|\\bRayy\\b|\\bRay\\b|Rhages|\\bRaga\\b",color:"#6A4E8C",
 facts:[["Province","Tehran, Iran"],["Ancient name","Ragha (Avesta), Raga (Old Persian)"],["Known for","al-Razi; the Tughrul tower"],["Sacked","1220, by the Mongols"]],
 img:{file:"Tughrul_Tower_-_6_January_2013_04_(cropped).jpg",credit:"The Seljuk-era Tughrul tower at Rey"},
 gallery:[{file:"Fort_Rashkan_-_Southern_Wall.JPG",credit:"The walls of the Rashkan fortress above Rey"}],
 body:["Rey is among the oldest cities of the plateau. The Avesta names Ragha as a sacred land, and in Darius I's Bisotun inscription Raga is where the Median rebel Fravartish was captured. The Seleucids refounded it as Europos and the Parthians knew it as Arsakia.",
       "In the Islamic period Rey was one of the largest cities of Iran. The caliph Harun al-Rashid was born here, as was the physician and philosopher Muhammad ibn Zakariya al-Razi, who took his name from the city. It was a Buyid and then a Seljuk centre.",
       "The Mongols destroyed Rey in 1220. Its villages to the north slowly grew into Tehran, which has now swallowed the old city as a southern district."],
 refs:[W("Ray, Iran")]},

{id:"isfahan",kind:"city",name:"Isfahan",fa:"اصفهان",sub:"'Half the world' — Seljuk and Safavid capital",
 lat:32.65,lng:51.67,r:8,kw:"Isfahan|Esfahan|Ispahan",color:"#1E6E8C",
 facts:[["Province","Isfahan, Iran"],["Capital of","Seljuks (11th–12th c.); Safavids from 1598"],["Known for","Naqsh-e Jahan square; the Jameh mosque"],["UNESCO","1979 and 2012"]],
 img:{file:"Naghshe_jahan_01.jpg",credit:"Naqsh-e Jahan square, Isfahan"},
 gallery:[{file:"Isfahan_Royal_Mosque_general_(retouched).jpg",credit:"The Shah (Imam) Mosque on Naqsh-e Jahan square"}],
 body:["Isfahan grew from two settlements on the Zayandeh river — Jay and the Jewish quarter of Yahudiyya. Under the Buyids and then the Seljuk sultan Malik Shah it became a capital; the great Jameh mosque, rebuilt in those centuries, is a textbook of Iranian mosque architecture.",
       "In 1598 Shah Abbas I made Isfahan the Safavid capital and rebuilt it around a vast new square, Naqsh-e Jahan, framed by the Shah Mosque, the Sheikh Lotfollah Mosque, the Ali Qapu palace and the bazaar. Its splendour gave rise to the saying Esfahan nesf-e jahan — 'Isfahan is half the world'.",
       "The Afghan siege of 1722 ended the Safavid golden age, but the city's bridges, gardens and monuments make it one of the great historic cities of the world."],
 refs:[W("Isfahan"),U(115,"Meidan Emam, Esfahan"),U(1397,"Masjed-e Jāmé of Isfahan")]},

{id:"tabriz",kind:"city",name:"Tabriz",fa:"تبریز",sub:"Capital of the Ilkhans and the first Safavid capital",
 lat:38.08,lng:46.29,r:8,kw:"Tabriz",color:"#2F6B4F",
 facts:[["Province","East Azerbaijan, Iran"],["Capital of","Ilkhanids, Qara Qoyunlu, Aq Qoyunlu, early Safavids"],["Known for","its covered bazaar; the Blue Mosque"],["UNESCO","2010 (bazaar)"]],
 img:{file:"Blue_Mosque_(Tabriz)_General_view.jpg",credit:"The Blue Mosque of Tabriz, built in 1465"},
 gallery:[{file:"Arg_Alishah4.JPG",credit:"The Arg of Tabriz: the massive brick walls of the Ilkhanid vizier Ali Shah's mosque"},
          {file:"Mozaffariyeh,_Grand_Bazzar_of_Tabriz,_IRAN.jpg",credit:"The Mozaffariyeh section of the Tabriz bazaar"}],
 body:["Tabriz, the chief city of Iranian Azerbaijan, rose to greatness as the capital of the Mongol Ilkhans. Under Ghazan Khan the vizier Rashid al-Din founded a scholarly quarter where the illustrated world history Jami' al-Tawarikh was produced.",
       "It remained a capital under the Turkmen dynasties — the Blue Mosque was built in 1465 under Jahan Shah of the Qara Qoyunlu — and in 1501 Shah Ismail I was crowned here, making Tabriz the first capital of Safavid Iran. Ottoman wars later pushed the capital deeper into the plateau.",
       "Under the Qajars Tabriz was the seat of the crown prince and Iran's gateway to Europe. In 1908–09 its defenders, led by Sattar Khan, saved the Constitutional Revolution. Its vast covered bazaar is a World Heritage site."],
 refs:[W("Tabriz"),U(1346,"Tabriz Historic Bazaar Complex")]},

{id:"herat",kind:"city",name:"Herat",fa:"هرات",sub:"Timurid capital and pearl of Khorasan",
 lat:34.35,lng:62.20,r:10,kw:"Herat",color:"#7A5C2E",
 facts:[["Today","western Afghanistan"],["Old Persian","Haraiva (Aria)"],["Capital of","Timurids under Shah Rukh and Sultan Husayn"],["Known for","the Friday Mosque; Bihzad's school of painting"]],
 img:{file:"View_of_Herat_Citadel_from_atop_the_premises.jpg",credit:"The citadel of Herat"},
 gallery:[{file:"Friday_Mosque_in_Herat,_Afghanistan.jpg",credit:"The Friday Mosque of Herat"}],
 body:["Herat lies in the fertile Hari Rud valley. As Haraiva it was a province of the Achaemenid empire, listed in the Bisotun inscription, and it remained a key city of eastern Iran under every later dynasty.",
       "The Ghurids built its Friday Mosque around 1200. Sacked by the Mongols in 1221, Herat revived under the Kart rulers and then became the capital of the Timurid Shah Rukh and his wife Gawharshad. Under Sultan Husayn Bayqara in the late 15th century it was the cultural capital of the Persianate world: the painter Bihzad, the poet Jami and the statesman-poet Ali-Shir Nava'i all worked here.",
       "Herat passed between Safavids, Afghans and Qajars, and after the Anglo-Persian war of 1856–57 Iran gave up its claim; it is now in Afghanistan, still Persian-speaking and deeply tied to Iranian culture."],
 refs:[W("Herat")]},

{id:"merv",kind:"city",name:"Merv",fa:"مرو",sub:"Oasis metropolis of the Silk Road",
 lat:37.66,lng:62.19,r:12,kw:"\\bMerv\\b|Marv\\b|Margiana",color:"#8C6A2E",
 facts:[["Today","near Mary, Turkmenistan"],["Old Persian","Margu (Margiana)"],["Capital of","Abbasid revolution; al-Ma'mun; Seljuk sultan Sanjar"],["UNESCO","1999"]],
 img:{file:"Sultan_Sanjar_Mausoleum,_Merv,_Turkmenistan_2019_01_(cropped).jpg",credit:"The mausoleum of the Seljuk sultan Sanjar at Merv"},
 gallery:[{file:"Turkmenistan_Merv_city.jpg",credit:"The walled cities of Merv"}],
 body:["Merv grew in the oasis of the Murghab river, where the Silk Road crossed from Iran towards Bukhara and China. As Margu it was an Achaemenid province; the Seleucids rebuilt it as Antiochia Margiana and it became the Parthian bulwark of the north-east.",
       "The last Sasanian king, Yazdegerd III, was killed near Merv in 651. A century later Abu Muslim raised the black banners of the Abbasid revolution here, and the caliph al-Ma'mun ruled the caliphate from Merv for several years.",
       "Under the Seljuk sultan Sanjar in the 12th century Merv was among the largest cities in the world. The Mongols destroyed it in 1221. Its successive walled cities, side by side in the desert, now form a World Heritage park."],
 refs:[W("Merv"),U(886,"State Historical and Cultural Park “Ancient Merv”")]},

{id:"samarkand",kind:"city",name:"Samarkand",fa:"سمرقند",sub:"Sogdian Maracanda and Timur's capital",
 lat:39.65,lng:66.96,r:10,kw:"Samarkand|Samarqand|Maracanda|Afrasiab",color:"#1F5F8B",
 facts:[["Today","Uzbekistan"],["Ancient name","Maracanda (Sogdian)"],["Capital of","Sogdiana; Timur's empire"],["UNESCO","2001"]],
 img:{file:"RegistanSquare_Samarkand.jpg",credit:"The Registan of Samarkand with its three madrasas"},
 body:["Samarkand was the chief city of Sogdiana, an Eastern Iranian land whose merchants carried the Silk Road trade from Iran to China. Alexander took Maracanda in 329 BCE. On the old city hill of Afrasiab, 7th-century wall paintings show ambassadors from across Asia at the court of the Sogdian king Varkhuman.",
       "After the Arab conquest in the early 8th century the city flourished under the Samanids, when Persian became again a language of high literature. Timur made Samarkand the capital of his empire in the late 14th century and filled it with monumental buildings; his grandson Ulugh Beg built an observatory and madrasa that made it a centre of astronomy.",
       "The Registan, framed by three madrasas of the 15th–17th centuries, remains the symbol of a Persianate city whose people still speak Tajik Persian alongside Uzbek."],
 refs:[W("Samarkand"),U(603,"Samarkand – Crossroad of Cultures")]},

{id:"bukhara",kind:"city",name:"Bukhara",fa:"بخارا",sub:"Samanid capital and cradle of New Persian literature",
 lat:39.77,lng:64.42,r:10,kw:"Bukhara|Bokhara",color:"#7A4A2A",
 facts:[["Today","Uzbekistan"],["Capital of","Samanids (9th–10th c.); later the Emirate of Bukhara"],["Known for","Samanid mausoleum; Kalyan minaret"],["UNESCO","1993"]],
 img:{file:"UZ_Bukhara_Samanid-mausoleum.jpg",credit:"The Samanid mausoleum, early 10th century"},
 gallery:[{file:"Kalyan_Minaret,_Bukhara_(Минарет_Калян_в_Бухаре,_Minorai_Kalon).jpg",credit:"The Kalyan minaret, 1127"}],
 body:["Bukhara was an oasis city of Sogdiana long before Islam. Its golden age came under the Samanids, the Iranian dynasty that ruled Khorasan and Transoxiana from Bukhara in the 9th and 10th centuries.",
       "The Samanid court was the cradle of New Persian literature: Rudaki, often called the father of Persian poetry, served the emir Nasr II here, and the young Avicenna studied in the royal library. The Samanid mausoleum, built of patterned brick in the early 10th century, is one of the masterpieces of early Islamic architecture in Iran's cultural world.",
       "Genghis Khan took the city in 1220, but the 12th-century Kalyan minaret survived. Bukhara recovered as the capital of later khanates and of the Emirate of Bukhara, and kept its Persian-speaking scholarly culture into modern times."],
 refs:[W("Bukhara"),U(602,"Historic Centre of Bukhara")]},
];
})();
