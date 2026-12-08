/* ============================================================
   histoviz — Dynasties & kingdoms of Iran (Elam → Pahlavi)
   window.DYNASTIES: ordered list used by the left navigator, the
   dedicated Kingdom pages (fullpage.js) and the timeline bands.
   Each dynasty's rulers (kingIds) are assigned automatically from
   the event dataset at load time (see the assigner at the bottom),
   so every king in js/data.js appears under its dynasty.
   ============================================================ */
window.DYNASTIES = [

 /* ---------- Ancient (pre-Islamic) ---------- */
 { id:"elamite", era:"bronze", group:"Ancient empires", name:"Elam (Awan → Neo-Elamite)", years:"c. 2700–539 BCE", start:-2900, end:-539,
   color:"#2F5670", capital:"Susa · Anshan", eraYear:-1250, kingIds:[],
   url:"https://en.wikipedia.org/wiki/Elam",
   map:"Elam Map-en.svg", coins:[], pic:{"file": "Tchogha Zanbil.jpg", "credit": "The ziggurat of Chogha Zanbil, built by the Elamite king Untash-Napirisha"},
   body:[
    "Elam was the first great civilization of the Iranian plateau, joining the lowland of Susa to the highland of Anshan in Fars, and for two thousand years the eastern rival of the Mesopotamian empires.",
    "Across the Awan, Shimashki, Sukkalmah, Middle Elamite and Neo-Elamite dynasties, its kings raised the ziggurat of Chogha Zanbil and carried spoils from the cities of Babylonia — including the Law Code of Hammurabi, probably taken from Sippar — back to Susa, until the Assyrian sack of 646 BCE and final absorption into Persia."
   ] },
 { id:"gutian", era:"bronze", group:"Ancient empires", name:"Gutian Kings (Gutium)", years:"c. 2220–2109 BCE", start:-2220, end:-2109,
   color:"#6B5A3A", capital:"Gutium (central Zagros)", eraYear:-2160, kingIds:[],
   url:"https://en.wikipedia.org/wiki/Gutian_rule_in_Mesopotamia",
   map:"", coins:[], pic:{"file": "Votive mace head mentioning the name of La-arab, king of Gutium, c. 2150 BCE, from Sippar, Iraq. British Museum.jpg", "credit": "Votive mace-head naming La-arab (La-erabum), king of Gutium, c. 2150 BCE, British Museum"},
   body:[
    "The Gutians were a people of the central Zagros who, as the Akkadian empire collapsed, made themselves overlords of Sumer for roughly a century. The Sumerian King List gives about twenty-one Gutian kings, most with very short reigns; only a few, such as Erridupizir, La-erabum and Si'um, are known from their own inscriptions or from documents dated by their reigns.",
    "Later Mesopotamian tradition painted them as barbarians from the mountains, but the record shows local Sumerian governors continuing to rule under Gutian overlordship. Their rule ended about 2109 BCE, when Utu-hengal of Uruk defeated the last king, Tirigan. Dates follow the Sumerian King List and are approximate."
   ] },
 { id:"marhashi", era:"bronze", group:"Ancient empires", name:"Kingdom of Marhashi (Warahshe)", years:"c. 2600–2020 BCE", start:-2600, end:-2020,
   color:"#8A5A2B", capital:"Kerman / Halil Rud region (probable)", eraYear:-2250, kingIds:[],
   url:"https://en.wikipedia.org/wiki/Marhasi",
   map:"", coins:[], pic:{"file": "Jiroft culture vase.jpg", "credit": "Chlorite vessel of the Jiroft culture, in the region often identified with Marhashi"},
   body:[
    "Marhashi (Warahshe in Akkadian, Parahshum in Sumerian) was a powerful kingdom of south-eastern Iran, most likely centred on Kerman province and the Halil Rud valley, the region of the Jiroft culture. It exported fine chlorite vessels and other luxury goods to Mesopotamia.",
    "Its kings allied with Elam against Akkad under Rimush, and in the Ur III period they were courted by Ur through diplomatic marriages. Only a handful of rulers are known by name, from Mesopotamian sources."
   ] },
 { id:"median", era:"iron", group:"Ancient empires", name:"Median Kingdom", years:"c. 678–550 BCE", start:-728, end:-550,
   color:"#5a4a7e", capital:"Ecbatana (Hamadan)", eraYear:-600, kingIds:[],
   url:"https://en.wikipedia.org/wiki/Medes",
   map:"Median (empire) (kingdom) at its beginning.png", coins:[],
   body:[
    "The kingdom of the Medes (c. 678–550 BCE) is traditionally counted as the first great Iranian-speaking power. According to Greek tradition the Median kings united the tribes of the plateau from Ecbatana, though how unified their state was is debated; under Cyaxares the Medes, with Babylon, captured Nineveh in 612 BCE and brought down the Assyrian Empire.",
    "Much of what we know comes from Greek writers, especially Herodotus. The Median realm was absorbed around 550 BCE by its Persian kinsman Cyrus the Great."
   ] },
 { id:"achaemenid", era:"ach", group:"Ancient empires", name:"Achaemenid Empire", years:"c. 705–330 BCE", start:-550, end:-330,
   color:"#23408E", capital:"Pasargadae · Persepolis · Susa", eraYear:-500, kingIds:[],
   url:"https://en.wikipedia.org/wiki/Achaemenid_Empire",
   map:"Persian Empire, 490 BC-it.png", coins:["Achaemenid_coin_daric_420BC_front.jpg","AchaemenidDaric4thCenturyBCE.jpg"],
   body:[
    "The Achaemenid dynasty took its name from the semi-legendary Achaemenes, and before it became a world empire it was a line of Persian kings of Anshan in Fars — Teispes, Cyrus I and Cambyses I — who, according to Greek accounts, ruled as vassals of the Medes. Darius I later claimed a junior line, Ariaramnes and Arsames, as kings too, but their kingship is not directly attested.",
    "From this small kingdom Cyrus II the Great rose in 550 BCE to overthrow Media and build the Achaemenid Empire (550–330 BCE), the first world empire, uniting the Iranian plateau with Mesopotamia, Egypt, Anatolia and Central Asia under a single King of Kings. Governed through satrapies, the Royal Road, a gold and silver coinage and a multilingual bureaucracy, and crowned by the ceremonial capital of Persepolis, it fell to Alexander in 330 BCE."
   ] },
 { id:"seleucid", era:"hel", group:"Ancient empires", name:"Seleucid Empire", years:"312–63 BCE", start:-312, end:-63,
   color:"#4F6078", capital:"Seleucia · Antioch", eraYear:-280, kingIds:[],
   url:"https://en.wikipedia.org/wiki/Seleucid_Empire",
   map:"Seleucid Empire (flat map) (green).png", coins:["Seleucos_I_Bucephalos_coin.jpg"],
   body:[
    "After Alexander's death his general Seleucus won the largest share of the empire, founding the Seleucid dynasty (312–63 BCE). From Mesopotamia it ruled Iran and the east, planting Greek cities, coinage and art across the plateau.",
    "Always overstretched, the Seleucids lost the Iranian lands to the rising Parthians by about 140 BCE."
   ] },
 { id:"parthian", era:"par", group:"Ancient empires", name:"Parthian (Arsacid) Empire", years:"247 BCE – 224 CE", start:-247, end:224,
   color:"#135F63", capital:"Ctesiphon · Nisa", eraYear:-100, kingIds:[],
   url:"https://en.wikipedia.org/wiki/Parthian_Empire",
   map:"Map of the Parthian Empire and Kushan Empire.png",
   coins:["Coin_of_Arsaces_I_(1),_Nisa_mint.jpg","MithridatesIParthiaCoinHistoryofIran.jpg","Tetradrachm_of_Mithridates_II_of_Parthia,_minted_at_Seleucia_between_120_and_109_BC.jpg"],
   body:[
    "The Parthian or Arsacid Empire (247 BCE – 224 CE), founded by the nomadic Parni chief Arsaces I, ruled Iran for almost five centuries. Masters of mounted archery, the Parthians controlled the Silk Road and held Rome at bay — annihilating Crassus at Carrhae in 53 BCE.",
    "Ruling a loose, feudal realm from Ctesiphon, the Arsacids blended Iranian and Hellenistic culture until they were overthrown by the Sasanians in 224 CE."
   ] },
 { id:"persis", era:"par", group:"Ancient empires", name:"Kingdom of Persis", years:"c. 220 BCE – 224 CE", start:-220, end:224,
   color:"#1f7a6d", capital:"Istakhr", eraYear:-50, kingIds:[],
   url:"https://en.wikipedia.org/wiki/Kingdom_of_Pars",
   map:"", coins:["Coin of Vadfradad (Autophradates) II of Persis, Istakhr mint.jpg", "Persia - frataraka Vadfradad I - 300-200 BC - silver tetradrachm - bust of Vadfradad I - winged figure at fire-temple - London BM 1915-0108-10.jpg"],
   body:[
    "The Fratarakas and later kings of Persis ruled Fars as Seleucid and then Parthian vassals, keeping alive Persian kingship and Zoroastrian symbolism on their coins through four centuries.",
    "They were the political predecessors of Ardashir I, whose family, local lords in Persis, overthrew its last king and went on to found the Sasanian Empire."
   ] },
 { id:"elymais", era:"par", group:"Ancient empires", name:"Kingdom of Elymais", years:"c. 147 BCE – 224 CE", start:-147, end:224,
   color:"#2e8a7a", capital:"Susa (region)", eraYear:-20, kingIds:[],
   url:"https://en.wikipedia.org/wiki/Elymais",
   map:"Elymais in 51 BC.png", coins:["Coin of Kamnaskires III. of Elymais.jpg", "Coin of Phraates, King of Elymais.jpg"],
   body:[
    "Elymais arose in the old Elamite lowlands of Khuzestan as a semi-independent kingdom under Parthian suzerainty, striking its own coins and guarding the wealthy temples of Susa.",
    "It was the last political incarnation of ancient Elam, surviving until the Sasanian conquest of the 3rd century CE."
   ] },
 { id:"characene", era:"par", group:"Ancient empires", name:"Characene (Mesene)", years:"c. 127 BCE – 222 CE", start:-127, end:222,
   color:"#3a9a8a", capital:"Charax Spasinou", eraYear:10, kingIds:[],
   url:"https://en.wikipedia.org/wiki/Characene",
   map:"Karte Charakene.png", coins:["Coin of Hyspaosines, minted at Charax Spasinu in 126-5 BC.jpg"],
   body:[
    "Characene was a wealthy trading kingdom at the head of the Persian Gulf, founded by Hyspaosines, a former Seleucid governor who later accepted Parthian overlordship, controlling the maritime commerce between Mesopotamia, Arabia and India."
   ] },
 { id:"adiabene", era:"par", group:"Ancient empires", name:"Adiabene", years:"c. 160 BCE – 224 CE", start:-160, end:224,
   color:"#4aaa9a", capital:"Arbela (Erbil)", eraYear:20, kingIds:[],
   url:"https://en.wikipedia.org/wiki/Adiabene",
   map:"Kingdom of Adiabene, ca 37 AD.png", coins:[],
   body:[
    "Adiabene was a Parthian vassal kingdom around Arbela whose royal house, under Izates II and Queen Helena, converted to Judaism in the 1st century CE, according to Josephus."
   ] },
 { id:"sasanian", era:"sas", group:"Ancient empires", name:"Sasanian Empire", years:"224–651 CE", start:224, end:651,
   color:"#8a6a1a", capital:"Ctesiphon", eraYear:500, kingIds:[],
   url:"https://en.wikipedia.org/wiki/Sasanian_Empire",
   map:"The Sasanian Empire from 600 A.D.-620 A.D.png",
   coins:["Dinar_of_Ardashir_I_(cropped).jpg","Gold_coin_of_Shapur_II,_struck_c._320.jpg","KhosrauIIGoldCoinCroppedHistoryofIran.jpg"],
   body:[
    "The Sasanian Empire (224–651 CE), founded by Ardashir I of Fars, was the last and one of the greatest of the pre-Islamic Persian empires — a superpower that rivalled Rome and Byzantium for four centuries.",
    "The Sasanians revived Achaemenid imperial ambition, built great cities, including Gondishapur, later famed in tradition as a centre of learning, and codified Zoroastrianism, until the Arab conquest ended the empire with the death of Yazdegerd III in 651."
   ] },

 /* ---------- Medieval empires ---------- */
 { id:"tahirid", era:"later", group:"Medieval dynasties", name:"Tahirid Dynasty", years:"821–873 CE", start:821, end:873,
   color:"#6b7a3a", capital:"Nishapur", eraYear:850, kingIds:[],
   url:"https://en.wikipedia.org/wiki/Tahirid_dynasty",
   map:"", coins:["TahiribnHusaynCoinHistoryofIran.jpg"],
   body:[
    "The Tahirids (821–873), founded by the general Tahir ibn Husayn, are often called the first independent Iranian dynasty of the Islamic era, though they were really autonomous governors loyal to the Abbasids, ruling Khorasan from Nishapur — the beginning of the 'Iranian Intermezzo'."
   ] },
 { id:"saffarid", era:"later", group:"Medieval dynasties", name:"Saffarid Dynasty", years:"861–1003 CE", start:861, end:1003,
   color:"#7a6a2e", capital:"Zaranj", eraYear:880, kingIds:[],
   url:"https://en.wikipedia.org/wiki/Saffarid_dynasty",
   map:"Saffarid dynasty 861-1003-ar.png", coins:["Ya'qub_al-Layth's_Silver_Dirham.jpg"],
   body:[
    "The Saffarids (861–1003) rose from humble origins — their founder Ya'qub ibn al-Layth was a coppersmith from Sistan who carved out an empire by the sword, and was among the first to patronise poetry in the New Persian language."
   ] },
 { id:"samanid", era:"later", group:"Medieval dynasties", name:"Samanid Empire", years:"819–999 CE", start:819, end:999,
   color:"#2e7d6b", capital:"Bukhara", eraYear:950, kingIds:[],
   url:"https://en.wikipedia.org/wiki/Samanid_Empire",
   map:"Samanid khorasan 900 ad.jpg", coins:["Coin of the Samanid ruler Nuh I, minted at Nishapur in 948 or 949.jpg"],
   body:[
    "The Samanid Empire (819–999), centred on Bukhara, was the cradle of the New Persian renaissance. Under the Samanids, Rudaki sang at court and the young Avicenna studied in the great library; their silver dirhams flowed north to fuel the Viking trade."
   ] },
 { id:"ziyarid", era:"later", group:"Medieval dynasties", name:"Ziyarid Dynasty", years:"931–1090 CE", start:931, end:1090,
   color:"#5f7a86", capital:"Gorgan · Isfahan", eraYear:980, kingIds:[],
   url:"https://en.wikipedia.org/wiki/Ziyarid_dynasty",
   map:"", coins:["Coin_of_Qabus,_minted_in_Jurjan_(Gorgan).jpg"],
   body:[
    "The Ziyarids (c. 930–1090) were a Caspian dynasty best remembered for the learned prince Qabus ibn Wushmagir — patron of al-Biruni — his soaring tomb-tower the Gonbad-e Qabus, and the 'Mirror for Princes' known as the Qabus-nama."
   ] },
 { id:"buyid", era:"later", group:"Medieval dynasties", name:"Buyid Dynasty", years:"934–1062 CE", start:934, end:1062,
   color:"#3f6aa0", capital:"Shiraz · Rayy · Baghdad", eraYear:980, kingIds:[],
   url:"https://en.wikipedia.org/wiki/Buyid_dynasty",
   map:"Buyid Dynasty Flag Map.png", coins:["Adud_al-Dawla_medallion.jpg"],
   body:[
    "The Buyids (934–1062) were a Shia Iranian dynasty that dominated western Iran and Iraq, reducing the Abbasid caliphs to figureheads. Under 'Adud al-Dawla the Iranian 'Intermezzo' reached its cultural height."
   ] },
 { id:"ghaznavid", era:"later", group:"Medieval dynasties", name:"Ghaznavid Empire", years:"977–1186 CE", start:977, end:1186,
   color:"#9c6b2e", capital:"Ghazni", eraYear:1030, kingIds:[],
   url:"https://en.wikipedia.org/wiki/Ghaznavids",
   map:"Map of the Ghaznavid Empire (drab).png", coins:["Mahmud of Ghazni Coin.jpg","Mahmud of Ghazni bilingual dirham.jpg"],
   body:[
    "The Ghaznavids (977–1186) were a Turko-Persian dynasty based at Ghazni whose greatest ruler, Mahmud, led seventeen campaigns into India and whose brilliant court drew al-Biruni and the poet Ferdowsi."
   ] },
 { id:"seljuk", era:"later", group:"Medieval dynasties", name:"Great Seljuk Empire", years:"1037–1194 CE", start:1037, end:1194,
   color:"#b5651d", capital:"Isfahan · Nishapur", eraYear:1090, kingIds:[],
   url:"https://en.wikipedia.org/wiki/Seljuk_Empire",
   map:"Map of the Seljuk Empire (1092).png",
   coins:["TughrilCoin.jpg","Dinar_of_Muhammad_Alp_Arslan,_AH_455-465.jpg","Dinar_of_Malik_Shah_I,_AH_465-485.jpg"],
   body:[
    "The Great Seljuk Empire (1037–1194), founded by the Oghuz Turkish chief Tughril Beg, reunited the Iranian lands under a dynasty that embraced Persian administration. Its golden age under Alp Arslan and Malik-Shah, guided by Nizam al-Mulk, won Manzikert and produced the Jalali calendar of Omar Khayyam."
   ] },
 { id:"khwarazmian", era:"later", group:"Medieval dynasties", name:"Khwarazmian Empire", years:"1077–1231 CE", start:1077, end:1231,
   color:"#7a4fa0", capital:"Gurganj · Samarkand", eraYear:1210, kingIds:[],
   url:"https://en.wikipedia.org/wiki/Khwarazmian_Empire",
   map:"Map of the Khwarazmian Empire.png", coins:["Dinar_of_'Ala_al-Din_Muhammad_II,_struck_at_the_Bukhara_mint.jpg"],
   body:[
    "The Khwarazmian Empire (c. 1077–1231) grew from a province into the last great Iranian-Islamic power before the Mongols. Its shah fatally provoked Genghis Khan, and his son Jalal al-Din Mangburni fought on for a decade as Iran's bravest resistance leader."
   ] },
 { id:"ilkhanate", era:"later", group:"Medieval dynasties", name:"Ilkhanate (Mongol Iran)", years:"1256–1335 CE", start:1256, end:1335,
   color:"#8a3b3b", capital:"Tabriz · Soltaniyeh", eraYear:1300, kingIds:[],
   url:"https://en.wikipedia.org/wiki/Ilkhanate",
   map:"Ilkhanate Map.png", coins:["GhazanCoin.jpg"],
   body:[
    "The Ilkhanate (1256–1335), founded by Hulagu Khan after he sacked Baghdad and ended the Abbasid caliphate, was the Mongol state of Iran. Its later khans converted to Islam and, under Ghazan and Oljaitu with Rashid al-Din, presided over a brilliant revival of Persian art and historiography."
   ] },
 { id:"timurid", era:"later", group:"Medieval dynasties", name:"Timurid Empire", years:"1370–1507 CE", start:1370, end:1507,
   color:"#3b6ea0", capital:"Samarkand · Herat", eraYear:1400, kingIds:[],
   url:"https://en.wikipedia.org/wiki/Timurid_Empire",
   map:"Map of the Timurid Empire.png",
   coins:["Timurids._Ulugh_Beg_I._AH_850-853_AD_1447-1449._AR_Tanka_(25.5mm,_5.53_g,_3h)._Herat_mint._Dated_AH_852_AD_1448-9.jpg"],
   body:[
    "The Timurid Empire (1370–1507), founded by the conqueror Timur, united Iran and Central Asia and then flowered into a golden age of Persian art and science — the architecture and painting of Samarkand and Herat, and Ulugh Beg's star catalogue."
   ] },
 { id:"aqqoyunlu", era:"later", group:"Medieval dynasties", name:"Aq Qoyunlu (White Sheep)", years:"1378–1503 CE", start:1378, end:1508,
   color:"#a07a2e", capital:"Tabriz", eraYear:1470, kingIds:[],
   url:"https://en.wikipedia.org/wiki/Aq_Qoyunlu",
   map:"Map Aq Qoyunlu 1478-en.png",
   coins:["Coin of Uzun Hasan, minted in Amed (Amid, Diyarbakır). Reverse.jpg","Aq Qoyunlu. Two AR tankas of Sultan Rustam.jpg"],
   body:[
    "The Aq Qoyunlu ('White Sheep') were a Turkmen confederation that dominated western Iran from Tabriz in the 15th century. Their greatest ruler Uzun Hasan was, through his daughter, grandfather of Shah Ismail I — founder of the Safavid dynasty that supplanted them."
   ] },

 /* ---------- Regional, Caspian & successor dynasties ---------- */
 { id:"dabuyid", era:"later", group:"Regional & successor dynasties", name:"Dabuyids of Tabaristan", years:"642–760 CE", start:642, end:760,
   color:"#4a7a6a", capital:"Sari", eraYear:720, kingIds:[],
   url:"https://en.wikipedia.org/wiki/Dabuyid_dynasty", map:"DabuyidDynastyGreatestExtent.png", coins:["Ispahbod Xurshid's coin-1.jpg"],
   body:["The Dabuyids held the Caspian forests of Tabaristan as independent Zoroastrian rulers for over a century after the Arab conquest; their last ispahbad, Khurshid, was one of the last independent Zoroastrian sovereigns of Iran."] },
 { id:"bavandid", era:"later", group:"Regional & successor dynasties", name:"Bavandids of Tabaristan", years:"651–1349 CE", start:651, end:1349,
   color:"#5a8a7a", capital:"Sari · Firrim", eraYear:900, kingIds:[],
   url:"https://en.wikipedia.org/wiki/Bavand_dynasty", map:"Bavandids 1.png", coins:[], pic:{"file": "Radkan Tower-Farzad Emami (9).jpg", "credit": "The Radkan tower in Mazandaran, built under the Bavandids"},
   body:["The Bavandids, claiming descent from the Sasanian royal house, ruled the mountains of Tabaristan for nearly 700 years — one of the longest-lived dynasties in all Iranian history."] },
 { id:"alavid", era:"later", group:"Regional & successor dynasties", name:"Alavids (Zaydid) of Tabaristan", years:"864–928 CE", start:864, end:928,
   color:"#3a6a5a", capital:"Amol", eraYear:890, kingIds:[],
   url:"https://en.wikipedia.org/wiki/Alid_dynasties_of_northern_Iran", map:"Alavids-map.png", coins:[],
   body:["An Alid Zaydi Shia emirate founded in the Caspian forests by Hasan ibn Zayd — one of the first Shia states in Iran, which planted Shism deep in the Caspian region."] },
 { id:"sajid", era:"later", group:"Regional & successor dynasties", name:"Sajids of Azerbaijan", years:"889–929 CE", start:889, end:929,
   color:"#7a6a4a", capital:"Maragheh", eraYear:905, kingIds:[],
   url:"https://en.wikipedia.org/wiki/Sajid_dynasty", map:"SajidDynastyMapHistoryofIran.png", coins:["Coin of Yusuf ibn Abi'l-Saj, minted in Ardabil.jpg"],
   body:["The Sajids, of Central Asian origin, made themselves the autonomous rulers of Azerbaijan and Armenia — one of the first distinct Iranian regional powers of the northwest."] },
 { id:"sallarid", era:"later", group:"Regional & successor dynasties", name:"Sallarids (Musafirids)", years:"919–1062 CE", start:919, end:1062,
   color:"#8a7a5a", capital:"Tarom · Ardabil", eraYear:945, kingIds:[],
   url:"https://en.wikipedia.org/wiki/Sallarid_dynasty", map:"SallaridMapHistoryofIran.png", coins:["Silver dirham of Marzban bin Muhammad of Salarids.jpg"],
   body:["A Daylamite dynasty that controlled Azerbaijan and the Caucasus; its ruler Marzuban repelled the great Rus raid that had seized Bardha'a in 943–944."] },
 { id:"hasanwayhid", era:"later", group:"Regional & successor dynasties", name:"Hasanwayhids (Kurdish)", years:"959–1015 CE", start:959, end:1015,
   color:"#9a8a6a", capital:"Dinavar", eraYear:985, kingIds:[],
   url:"https://en.wikipedia.org/wiki/Hasanwayhids", map:"Hasanwayhids map.png", coins:[],
   body:["A Kurdish dynasty of the central Zagros whose ruler Badr ibn Hasanwayh was celebrated by medieval chroniclers as a paragon of just and charitable kingship."] },
 { id:"kakuyid", era:"later", group:"Regional & successor dynasties", name:"Kakuyid Dynasty", years:"1008–1141 CE", start:1008, end:1141,
   color:"#6a7a8a", capital:"Isfahan · Yazd", eraYear:1030, kingIds:[],
   url:"https://en.wikipedia.org/wiki/Kakuyids", map:"KakuyidMapHistoryofIran.png", coins:["FaramurzCoinHistoryofIran.jpg"],
   body:["A Daylamite dynasty of Isfahan whose ruler Ala al-Dawla kept Ibn Sina (Avicenna) at his court as adviser — for whom Avicenna wrote the Danishnama, the first philosophical encyclopaedia in Persian."] },
 { id:"ghurid", era:"later", group:"Regional & successor dynasties", name:"Ghurid Dynasty", years:"1011–1215 CE", start:1011, end:1215,
   color:"#8a5a3a", capital:"Firuzkuh · Herat", eraYear:1175, kingIds:[],
   url:"https://en.wikipedia.org/wiki/Ghurid_dynasty", map:"", coins:[], pic:{"file": "Minaret of jam 2009 ghor.jpg", "credit": "The Minaret of Jam in Ghor, built under the Ghurids"},
   body:["The Ghurids rose from the mountains of central Afghanistan to sack Ghazni and conquer northern India, founding the political order that became the Delhi Sultanate and raising the Minaret of Jam."] },
 { id:"seljukkerman", era:"later", group:"Regional & successor dynasties", name:"Seljuks of Kerman", years:"1041–1187 CE", start:1041, end:1187,
   color:"#b5651d", capital:"Kerman", eraYear:1100, kingIds:[],
   url:"https://en.wikipedia.org/wiki/Seljuk_dynasty_of_Kerman", map:"Map of the Kirman Seljuk Sultanate in 1180 CE.png", coins:["Seljuks. Kerman. Turan Shah I. (1085-1097). AV Dinar (27mm, 3.48 g, 6h). Bamm mint. Dated AH 483 (AD 1090-1).jpg"],
   body:["A long-lived branch of the Seljuk family, founded by Qavurt, that ruled southeastern Iran from Kerman for nearly 150 years."] },
 { id:"eldiguzid", era:"later", group:"Regional & successor dynasties", name:"Eldiguzids (Atabegs of Azerbaijan)", years:"1136–1225 CE", start:1136, end:1225,
   color:"#7a5a8a", capital:"Tabriz · Nakhchivan", eraYear:1175, kingIds:[],
   url:"https://en.wikipedia.org/wiki/Eldiguzids", map:"Map of the Eldiguzids in 1180 CE.png", coins:[], pic:{"file": "Momine Hatoon Mausoleum.jpg", "credit": "The Momine Khatun mausoleum in Nakhchivan, built under the Eldiguzids"},
   body:["Slave-soldiers who became the real power behind the late Seljuk sultans, ruling Azerbaijan as 'Grand Atabegs' and patronising the poet Nizami Ganjavi."] },
 { id:"salghurid", era:"later", group:"Regional & successor dynasties", name:"Salghurids (Atabegs of Fars)", years:"1148–1282 CE", start:1148, end:1282,
   color:"#5a7a9a", capital:"Shiraz", eraYear:1230, kingIds:[],
   url:"https://en.wikipedia.org/wiki/Salghurids", map:"Map of the Salghurids in 1180 CE.png", coins:[],
   body:["Atabegs of Fars who, by submitting to the Mongols, spared Shiraz the devastation that ruined most of Iran — making their city the golden home of the poet Sa'di, who took his pen-name from them."] },
 { id:"hazaraspid", era:"later", group:"Regional & successor dynasties", name:"Hazaraspids (Atabegs of Luristan)", years:"1155–1424 CE", start:1155, end:1424,
   color:"#6a8a5a", capital:"Idhaj (Izeh)", eraYear:1300, kingIds:[],
   url:"https://en.wikipedia.org/wiki/Hazaraspids", map:"Hazaraspids.png", coins:[],
   body:["The atabegs who governed Greater Luristan in the Zagros for over two and a half centuries under Mongol suzerainty, builders and patrons of a golden age of the Lur country."] },
 { id:"kartid", era:"later", group:"Regional & successor dynasties", name:"Kartids of Herat", years:"1244–1381 CE", start:1244, end:1381,
   color:"#8a6a4a", capital:"Herat", eraYear:1340, kingIds:[],
   url:"https://en.wikipedia.org/wiki/Kartids", map:"The Kart dynasty at its greatest extent.jpg", coins:[],
   body:["A Tajik dynasty that governed Herat and much of Khorasan as the Ilkhanate collapsed, reviving the city that would soon become the dazzling Timurid capital."] },
 { id:"chobanid", era:"later", group:"Regional & successor dynasties", name:"Chobanids", years:"1335–1357 CE", start:1335, end:1357,
   color:"#9a4a4a", capital:"Tabriz", eraYear:1345, kingIds:[],
   url:"https://en.wikipedia.org/wiki/Chobanids", map:"Map of the Chobanids (maximum extent, circa 1340).png", coins:[],
   body:["A successor state of the Ilkhanate that controlled Azerbaijan; the tyranny of its last ruler Malek Ashraf drove his own subjects to invite a Golden Horde invasion."] },
 { id:"injuid", era:"later", group:"Regional & successor dynasties", name:"Injuids of Fars", years:"1335–1357 CE", start:1335, end:1357,
   color:"#4a6a9a", capital:"Shiraz", eraYear:1345, kingIds:[],
   url:"https://en.wikipedia.org/wiki/Injuids", map:"InjuidsMapHistoryofIran.png", coins:[],
   body:["Rulers of Shiraz and Fars whose pleasure-loving court was the early home of the poet Hafez, until the puritanical Muzaffarids conquered them."] },
 { id:"muzaffarid", era:"later", group:"Regional & successor dynasties", name:"Muzaffarid Dynasty", years:"1314–1393 CE", start:1314, end:1393,
   color:"#6a4a7a", capital:"Shiraz · Kerman", eraYear:1360, kingIds:[],
   url:"https://en.wikipedia.org/wiki/Muzaffarid_dynasty_(Iran)", map:"MuzaffaridDynastyofIranMapHistoryofIran.png", coins:["Silver coin of Shah Mansur (Muzaffarid).png"],
   body:["A dynasty of Fars and Kerman whose court at Shiraz patronised the mature poetry of Hafez, until Timur exterminated the family in 1393."] },
 { id:"jalayirid", era:"later", group:"Regional & successor dynasties", name:"Jalayirid Sultanate", years:"1336–1432 CE", start:1336, end:1432,
   color:"#7a4a6a", capital:"Baghdad · Tabriz", eraYear:1380, kingIds:[],
   url:"https://en.wikipedia.org/wiki/Jalayirid_Sultanate", map:"Jalayirids, Muzaffarids in 1374.png", coins:["Jalal al-Din Husayn I. Madinat al-Salam Baghdad mint. Dated AH 782 (AD 1381-2).jpg"],
   body:["A dynasty that ruled Iraq and Azerbaijan after the Ilkhanate, and whose court produced the great Jalayirid school of Persian manuscript painting."] },
 { id:"sarbadar", era:"later", group:"Regional & successor dynasties", name:"Sarbadars of Khorasan", years:"1337–1386 CE", start:1337, end:1386,
   color:"#5a6a4a", capital:"Sabzevar", eraYear:1360, kingIds:[],
   url:"https://en.wikipedia.org/wiki/Sarbadars", map:"Post-Ilkhanid territories (1345).png", coins:[],
   body:["A remarkable quasi-egalitarian Shia state in western Khorasan, alternating between dervish and military leadership — a precursor of later Iranian Shia statehood."] },
 { id:"karakoyunlu", era:"later", group:"Regional & successor dynasties", name:"Kara Koyunlu (Black Sheep)", years:"1374–1468 CE", start:1374, end:1468,
   color:"#3a3a4a", capital:"Tabriz", eraYear:1440, kingIds:[],
   url:"https://en.wikipedia.org/wiki/Kara_Koyunlu", map:"Timurid and Qara Qoyunlu domains, 1458.png", coins:[], pic:{"file": "Blue Mosque (Tabriz) General view.jpg", "credit": "The Blue Mosque of Tabriz, built in the reign of the Kara Koyunlu ruler Jahan Shah"},
   body:["A Turkmen confederation that ruled Azerbaijan and much of Iran from Tabriz; its greatest ruler Jahan Shah built the Blue Mosque of Tabriz and wrote poetry under the name Haqiqi."] },

 /* ---------- Early modern & modern ---------- */
 { id:"safavid", era:"later", group:"Early-modern & modern", name:"Safavid Empire", years:"1501–1736 CE", start:1501, end:1736,
   color:"#2f6f8a", capital:"Tabriz · Qazvin · Isfahan", eraYear:1600, kingIds:[],
   url:"https://en.wikipedia.org/wiki/Safavid_Iran",
   map:"Map of the Safavid Empire, circa 1630.png",
   coins:["Coin of Abbas I struck at the Zagam (Zagem) mint.jpg","Coin of Abbas III, struck at the Isfahan mint, dated 1732-1733.jpg"],
   body:[
    "The Safavid Empire (1501–1736), founded by Shah Ismail I, reunified Iran and made Twelver Shia Islam the state religion — shaping Iranian identity to this day. Under Shah Abbas the Great it reached its zenith, with the incomparable capital of Isfahan, 'half the world'."
   ] },
 { id:"afsharid", era:"later", group:"Early-modern & modern", name:"Afsharid Empire", years:"1736–1796 CE", start:1736, end:1796,
   color:"#8a4b2e", capital:"Mashhad", eraYear:1745, kingIds:[],
   url:"https://en.wikipedia.org/wiki/Afsharid_dynasty",
   map:"Revised Map of the Afsharid Empire.png", coins:["Coin of Nader Shah, minted in Daghestan (Dagestan).jpg"],
   body:[
    "The Afsharid dynasty (1736–1796) was the empire of Nader Shah, the military genius who expelled Iran's invaders, seized the throne and sacked Mughal Delhi in 1739 — bringing home the Peacock Throne and the Koh-i-Noor."
   ] },
 { id:"zand", era:"later", group:"Early-modern & modern", name:"Zand Dynasty", years:"1751–1794 CE", start:1751, end:1794,
   color:"#4e7a52", capital:"Shiraz", eraYear:1770, kingIds:[],
   url:"https://en.wikipedia.org/wiki/Zand_dynasty",
   map:"Map of the Zand dynasty-ar.png", coins:["Coin_of_Karim_Khan_Zand,_minted_in_Isfahan.jpg"],
   body:[
    "The Zand dynasty (1751–1794) of Karim Khan gave Iran a rare interval of peace. Famous for his humanity, Karim Khan refused the title of shah and adorned his capital Shiraz with the Arg citadel and the Vakil bazaar and mosque."
   ] },
 { id:"qajar", era:"later", group:"Early-modern & modern", name:"Qajar Iran", years:"1789–1925 CE", start:1789, end:1925,
   color:"#9c3f6a", capital:"Tehran", eraYear:1850, kingIds:[],
   url:"https://en.wikipedia.org/wiki/Qajar_dynasty",
   map:"Map of the Qajar Empire.png",
   coins:["Coin of Fath-Ali Shah Qajar, minted in Isfahan.jpg","Coin of Fath-Ali Shah Qajar, minted in Lahijan.jpg"],
   body:[
    "The Qajar dynasty (1789–1925) reunified Iran under Agha Mohammad Khan and made Tehran the capital, but ruled through an age of European pressure — losing the Caucasus to Russia and facing the Constitutional Revolution of 1906."
   ] },
 { id:"pahlavi", era:"later", group:"Early-modern & modern", name:"Pahlavi Dynasty", years:"1925–1979 CE", start:1925, end:1979,
   color:"#556070", capital:"Tehran", eraYear:1950, kingIds:[],
   url:"https://en.wikipedia.org/wiki/Pahlavi_dynasty",
   map:"Map of the Pahlavi state 1964-1980.png", coins:["Reza Shah Pahlavi 1938 silver coin.JPG"],
   body:[
    "The Pahlavi dynasty (1925–1979) was Iran's last monarchy. Reza Shah drove a forceful programme of modernisation; his son Mohammad Reza Shah pursued the 'White Revolution' but was swept away by the Islamic Revolution of 1979 — where this atlas draws to a close."
   ] }
];

/* ------------------------------------------------------------
   Assign every ruler / kingdom event to its dynasty.
   Keyword match (era-aware) first, then date within the era,
   preferring the era's primary empire. Fills each dynasty.kingIds.
   ------------------------------------------------------------ */
(function assignRulers(){
  var EV = window.EV; if(!EV || !EV.length) return;
  var DT = [
   {id:"gutian",eras:["bronze"],s:-2220,e:-2109,kw:["Gutian"]},
   {id:"marhashi",eras:["bronze"],s:-2600,e:-2020,kw:["Marhashi"]},
   {id:"persis",eras:["hel","par"],s:-220,e:224,kw:["Persis","Frataraka"]},
   {id:"elymais",eras:["par"],s:-147,e:224,kw:["Elymais","Kamnaskires"]},
   {id:"characene",eras:["par"],s:-127,e:222,kw:["Characene","Hyspaosines"]},
   {id:"adiabene",eras:["par"],s:-160,e:224,kw:["Adiabene","Izates"]},
   {id:"median",eras:["iron"],s:-728,e:-550,prim:true,kw:["Median","Medes","Cyaxares","Astyages","Deioces","Phraortes","Eclipse"]},
   {id:"elamite",eras:["bronze","iron"],s:-2900,e:-539,prim:true,kw:["Elam","Awan","Simashki","Sukkalmah","Kidinuid","Igihalkid","Shutrukid","Sukkalmah","Epartid","Inshushinak","Nahhunte","Untash","Napirisha","Kindattu","Simashki","Shilhak","Hutelutush","Humban","Teumman","Igi-halki","Igihalkid","Siwe-Palar","Atta-hamiti","Ummanaldash","Khita","Kutir","Susa","Mannae","Halule"]},
   {id:"achaemenid",eras:["ach","iron"],s:-705,e:-330,prim:true,kw:["Achaemenid","Achaemenes","Hakhamanish","Cyrus","Cambyses","Darius","Xerxes","Artaxerxes","Bardiya","Smerdis","Sogdianus","Teispes","Ariaramnes","Arsames","King of Anshan","Pasargadae","Gaugamela","Alexander"]},
   {id:"seleucid",eras:["hel"],s:-330,e:-63,prim:true,kw:["Seleuc","Antiochus","Susa weddings"]},
   {id:"parthian",eras:["par"],s:-247,e:224,prim:true,kw:["Parthia","Arsac","Arsaces","Carrhae","Silk Road"]},
   {id:"sasanian",eras:["sas"],s:224,e:651,prim:true,kw:["Sasan","Ardashir","Shapur","Bahram","Hormizd","Narseh","Yazdegerd","Peroz","Kavad","Khosrow","Balash","Boran","Azarmidokht","Jamasp","Shahrbaraz","Farrukhzad","King of Kings"]},
   {id:"dabuyid",eras:["later"],s:642,e:760,kw:["Dabuyid","Farrukhan","Khurshid"]},
   {id:"bavandid",eras:["later"],s:651,e:1349,kw:["Bavandid","Bav,"]},
   {id:"alavid",eras:["later"],s:864,e:928,kw:["Alavid","Zaydid","Hasan ibn Zayd"]},
   {id:"sajid",eras:["later"],s:889,e:929,kw:["Sajid","Abi'l-Saj"]},
   {id:"sallarid",eras:["later"],s:919,e:1062,kw:["Sallarid","Musafirid","Marzuban"]},
   {id:"hasanwayhid",eras:["later"],s:959,e:1015,kw:["Hasanwayhid","Badr ibn Hasanwayh"]},
   {id:"kakuyid",eras:["later"],s:1008,e:1141,kw:["Kakuyid","Ala al-Dawla Muhammad"]},
   {id:"ghurid",eras:["later"],s:1011,e:1215,kw:["Ghurid","Ghor","Jahansuz"]},
   {id:"seljukkerman",eras:["later"],s:1041,e:1187,kw:["Seljuks of Kerman","Qavurt"]},
   {id:"eldiguzid",eras:["later"],s:1136,e:1225,kw:["Eldiguz","Atabeg of Azerbaijan"]},
   {id:"salghurid",eras:["later"],s:1148,e:1282,kw:["Salghurid","Atabeg of Fars","Sa'd ibn Zangi","Abu Bakr ibn Sa"]},
   {id:"hazaraspid",eras:["later"],s:1155,e:1424,kw:["Hazaraspid","Luristan"]},
   {id:"kartid",eras:["later"],s:1244,e:1381,kw:["Kartid","Kart "]},
   {id:"chobanid",eras:["later"],s:1335,e:1357,kw:["Chobanid","Malek Ashraf"]},
   {id:"injuid",eras:["later"],s:1335,e:1357,kw:["Inju"]},
   {id:"muzaffarid",eras:["later"],s:1314,e:1393,kw:["Muzaffarid","Mubariz al-Din","Shah Shuja","Shah Mansur"]},
   {id:"jalayirid",eras:["later"],s:1336,e:1432,kw:["Jalayir"]},
   {id:"sarbadar",eras:["later"],s:1337,e:1386,kw:["Sarbadar"]},
   {id:"saffarid",eras:["later"],s:840,e:1003,kw:["Saffarid","Saffar","al-Layth","Khalaf ibn Ahmad"]},
   {id:"tahirid",eras:["later"],s:821,e:873,kw:["Tahirid","Talha"]},
   {id:"samanid",eras:["later"],s:819,e:999,kw:["Samanid","Samani"]},
   {id:"ziyarid",eras:["later"],s:890,e:1090,kw:["Ziyarid","Qabus","Vushmgir","Kai Kavus","Mardavij"]},
   {id:"buyid",eras:["later"],s:891,e:1062,kw:["Buyid","ibn Buya","al-Dawla"]},
   {id:"ghaznavid",eras:["later"],s:942,e:1186,kw:["Ghaznavid","Ghazni","Ghazna","Sabuktigin","Mawdud","Bahram-Shah","Khusrau Malik"]},
   {id:"seljuk",eras:["later"],s:993,e:1194,kw:["Seljuk","Tughril","Alp Arslan","Malik-Shah","Sanjar","Berk-Yaruq","Tapar","Toghrul"]},
   {id:"khwarazmian",eras:["later"],s:1077,e:1231,kw:["Khwarazm","Khwarezm","Atsiz","Tekish","Il-Arslan","Mengburnu","Mangburni"]},
   {id:"ilkhanate",eras:["later"],s:1218,e:1335,kw:["Ilkhan","Hulagu","Abaqa","Ghazan","Oljaitu","Öljait","Arghun","Gaykhatu","Tekuder","Abu Said"]},
   {id:"timurid",eras:["later"],s:1336,e:1507,kw:["Timurid","Timur","Tamerlane","Ulugh Beg","Bayqarah","Khalil Sultan","Abu Sa'id Mirza"]},
   {id:"karakoyunlu",eras:["later"],s:1374,e:1468,kw:["Kara Koyunlu","Qara Yusuf","Jahan Shah","Qara Iskandar"]},
   {id:"aqqoyunlu",eras:["later"],s:1378,e:1508,kw:["Aq Qoyunlu","Uzun Hasan","Ya'qub Beg","Qara Osman","Sultan Murad"]},
   {id:"afsharid",eras:["later"],s:1688,e:1796,kw:["Afshar","Nader","Adil Shah"]},
   {id:"zand",eras:["later"],s:1705,e:1794,kw:["Zand"]},
   {id:"qajar",eras:["later"],s:1742,e:1925,kw:["Qajar"]},
   {id:"pahlavi",eras:["later"],s:1925,e:1979,kw:["Pahlavi"]},
   {id:"safavid",eras:["later"],s:1480,e:1736,kw:["Safavid","Shah Ismail","Shah Tahmasp","Shah Abbas","Shah Safi","Shah Suleiman","Shah Sultan Husayn","Khodabanda"]}
  ];
  function pick(ev){
    var i,j,d;
    for(i=0;i<DT.length;i++){ d=DT[i]; if(d.eras.indexOf(ev.e)<0) continue;
      for(j=0;j<d.kw.length;j++){ if(ev.t.indexOf(d.kw[j])>=0) return d.id; } }
    // by date only for entries that name a ruler's role ("Tata, Sukkal of …", "Okkonapses, ruler at Susa"):
    // battles, revolutions and ministers that fall in a dynasty's years are not its rulers
    if(!/,[^,]*\b(king|queen|shah|ruler|sukkal|regent|emperor|sultan|satrap|prince|princess)\b/i.test(ev.t)) return null;
    var best=null,bw=1e9;
    for(i=0;i<DT.length;i++){ d=DT[i]; if(d.eras.indexOf(ev.e)<0) continue;
      if(!(d.prim||ev.e==="later")) continue;
      if(ev.y>=d.s && ev.y<=d.e){ var w=d.e-d.s; if(w<bw){bw=w;best=d.id;} } }
    return best;
  }
  var byId={}; window.DYNASTIES.forEach(function(x){ byId[x.id]=x; x.kingIds=[]; });
  EV.filter(function(v){return v.c==="state";}).sort(function(a,b){return a.y-b.y;}).forEach(function(ev){
    var id=pick(ev); if(id && byId[id]) byId[id].kingIds.push(ev.id);
  });
})();
