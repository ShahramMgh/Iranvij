/* ============================================================
   histoviz — Peoples & Languages of Iran
   ------------------------------------------------------------
   A geographic, multi-episode atlas of the ethnolinguistic
   communities that together make up the Iranian world — the
   many branches of one shared heritage, from deep antiquity to
   the living and endangered tongues of today.

   Editorial stance: these are the peoples OF Iran and the wider
   Iranian cultural sphere (Iranzamin). The aim is to show how
   each community grew, what it gave to the common Iranian
   civilisation, and how the branches connect — never to divide.

   Each entry:
     id, name, nameFa, family, branch, status, langStatus, lang,
     span, since (sort year; negative = BCE), color,
     region [[lat,lng]...] (approximate, illustrative homeland),
     labelAt [lat,lng], lead,
     episodes:[{t, b:[paragraphs]}],
     refs:[{label,url}], related:["ev:ID"|"dyn:ID"|"ppl:ID"],
     img:{file,alt,credit} (optional, Wikimedia Commons file name)
   ============================================================ */

window.PEOPLES_INTRO = {
  title: "The peoples of Iran — one heritage, many branches",
  lead: "Iran has never been a single tribe or tongue. It is a civilisation — a plateau and its marches where, over five thousand years, many peoples met, mingled and became Iranian together.",
  body: [
    "This atlas follows the ethnolinguistic communities of the Iranian world as branches of one tree. Most speak Iranian languages — the great family usually traced to the speech of steppe newcomers of the second millennium BCE, which splits into a southwestern limb (Persian, Luri), a northwestern limb (Kurdish, Balochi, the Caspian and Talysh tongues, and the old languages of Media and Parthia) and an eastern limb (Sogdian, Bactrian and Khwarezmian, and living tongues such as Pashto, Ossetic, the Pamiri languages and Yaghnobi, a descendant of Sogdian or of a closely related dialect).",
    "Others came to the plateau speaking Turkic, Semitic or Armenian, yet over centuries they wove themselves into the same civilisation — sharing its calendar and cuisine, its poetry and festivals, its history and its state. The Elamites, older than them all, gave the land its first cities and script and became the substrate on which everything later was built.",
    "Each people here is told as a short series of episodes: where it came from, how its language and identity formed, what it contributed to the common Iranian heritage, and where it stands today — for some, flourishing; for others, an endangered or already-silent tongue that this atlas exists to remember. Each page lists the main cities and districts where the community is found, while the stories carry the movement through time.",
    "Reading them together, one thing stands out: the Iranian identity is not the possession of any one group but the shared inheritance of all of them."
  ],
  refs: [
    { label: "Encyclopædia Iranica — Iran, peoples of", url: "https://www.iranicaonline.org/articles/iran-i-lands-of-iran" },
    { label: "Wikipedia — Iranian peoples", url: "https://en.wikipedia.org/wiki/Iranian_peoples" }
  ]
};

/* ordering of the navigator groups (by language branch — the shared family tree) */
window.PEOPLE_GROUPS = [
  { key: "sw",    label: "Southwestern Iranian",             sub: "Persian \u00b7 Luri \u00b7 Larestani \u00b7 Old Shirazi", ids: ["persians","lurs","achomi","old-shirazi"] },
  { key: "nw",    label: "Northwestern Iranian",             sub: "Median \u00b7 Parthian \u00b7 Daylami \u00b7 Kurdish \u00b7 Gorani \u00b7 Laki \u00b7 Balochi \u00b7 Caspian \u00b7 Talysh \u00b7 Tati \u00b7 Old Azari \u00b7 Semnani \u00b7 Central", ids: ["medes","parthians","daylamites","kurds","gorani","laki","baloch","caspian","talysh","tati","old-azari","semnani","central-dialects"] },
  { key: "east",  label: "Eastern Iranian",                  sub: "Sogdian \u00b7 Bactrian \u00b7 Khwarezmian \u00b7 Scythian \u00b7 Sarmatian \u00b7 Yaghnobi \u00b7 Ossetic \u00b7 Pashto \u00b7 Pamiri", ids: ["sogdians","bactrian","khwarezmian","scythians-saka","sarmatians-alans","yaghnobi","ossetians","pashtuns","pamiris"] },
  { key: "turk",  label: "Turkic-speaking Iranians",         sub: "Azerbaijani \u00b7 Turkmen \u00b7 Qashqai \u00b7 Khorasani \u00b7 Khalaj", ids: ["azeris","turkmen","qashqai","khorasani-turks","khalaj"] },
  { key: "sem",   label: "Semitic-speaking communities",     sub: "Arabic \u00b7 Neo-Aramaic \u00b7 Mandaic \u00b7 Jewish Aramaic", ids: ["khuzestani-arabs","assyrians","mandaeans","jewish-aramaic"] },
  { key: "other", label: "Other historic communities",       sub: "Armenian \u00b7 Georgian \u00b7 Circassian \u00b7 Jewish \u00b7 Afro-Iranian \u00b7 Brahui", ids: ["armenians","georgians","circassians","jews","afro-iranians","brahui"] },
  { key: "sub",   label: "Pre-Iranian substrate & ancient peoples", sub: "Elamite \u00b7 Jiroft \u00b7 Lullubi \u00b7 Gutian \u00b7 Kassite \u00b7 Hurrian \u00b7 Urartian \u00b7 Mannean", ids: ["elamites","jiroft","lullubi","gutians","kassites","hurrians","urartians","manneans"] },
  { key: "class", label: "Classical & liturgical languages", sub: "Avestan \u00b7 Old & Middle Persian", ids: ["avestan","old-persian","middle-persian"] },
  { key: "court", label: "Imperial & court languages",       sub: "Greek \u00b7 Mongolian \u00b7 Chagatai \u00b7 Ajami Turkic", ids: ["greek-iran","middle-mongolian","eastern-turkic","ajami-turkic"] }
];

window.PEOPLES = [

/* ===================== SOUTHWESTERN IRANIAN ===================== */
{
  id:"persians", name:"Persians", nameFa:"فارس‌ها / پارسیان",
  family:"Iranian", branch:"Southwestern Iranian", status:"living", langStatus:"national language",
  lang:"Persian (Fārsi / Pārsi)", span:"c. 1000 BCE – present", since:-1000, color:"#2E6FB7",
  region:[[36.2,51.0],[35.0,50.2],[33.4,49.9],[31.6,50.7],[29.7,51.7],[28.5,53.8],[29.4,55.9],[31.2,57.6],[33.6,58.2],[35.4,57.4],[36.4,55.0],[36.2,52.6],[36.4,51.4]],
  labelAt:[31.6,54.0],
  lead:"The people whose language became the common tongue of the whole Iranian world — the thread that binds the plateau's many peoples into one civilisation.",
  episodes:[
    {t:"Origins & deep roots", b:[
      "The Persians (Pārsa) enter history as one of the Iranian-speaking groups who settled the plateau in the early first millennium BCE, taking root in the southwest in the land the Elamites called Anshan — the province that still bears their name, Fars. Out of it rose Cyrus the Great and the Achaemenid Empire, the first world-state ruled from Iranian soil.",
      "Their southwestern dialect, carried by empire, became Old Persian; filtered through the Sasanian chancery it became Middle Persian (Pahlavi); and after the Arab conquest it was reborn as New Persian — the language of Ferdowsi and Hafez."
    ]},
    {t:"Language & formation", b:[
      "New Persian, written in the Arabic script but overwhelmingly Iranian in grammar and vocabulary, spread far beyond the Persians themselves. From the tenth century it became the shared literary and courtly language from Anatolia to Bengal — a lingua franca that Turks, Kurds, Indians and Central Asians all wrote in.",
      "This is why 'Persian' names both a people and a civilisation: the Persians gave the Iranian world its common voice, but that voice was then shaped by everyone who used it."
    ]},
    {t:"Woven into Iran", b:[
      "Persian language and letters are the connective tissue of this whole atlas — the medium in which Kurds, Azerbaijanis, Lurs and the rest have told their own stories for a thousand years. The great monuments of Fars, from Persepolis and Pasargadae to the tombs of Hafez and Sa'di in Shiraz, are the shared heritage sites of the entire nation."
    ]},
    {t:"Today", b:[
      "Persian is the national language of Iran and, as Dari and Tajik, a state language of Afghanistan and Tajikistan; tens of millions speak it as a mother tongue and far more as a second language. It is among the most secure and prestigious of all Iranian languages — the opposite pole from the endangered tongues at the other end of this atlas."
    ]}
  ],
  refs:[
    { label:"Wikipedia — Persians", url:"https://en.wikipedia.org/wiki/Persians" },
    { label:"Wikipedia — Persian language", url:"https://en.wikipedia.org/wiki/Persian_language" }
  ],
  related:["dyn:achaemenid","dyn:sasanian","ev:e050","ppl:medes","ppl:elamites"],
  img:{file:"Persepolis_24.11.2009_11-12-14.jpg", alt:"Apadana staircase reliefs at Persepolis", credit:"Persepolis, Fars · Wikimedia Commons"}
},
{
  id:"lurs", name:"Lurs", nameFa:"لُرها",
  family:"Iranian", branch:"Southwestern Iranian", status:"living", langStatus:"vulnerable in places",
  lang:"Luri & Bakhtiari", span:"antiquity – present", since:-500, color:"#4F8C4A",
  region:[[34.2,47.3],[33.3,48.3],[32.2,49.5],[31.0,50.2],[30.3,51.0],[31.2,51.2],[32.3,50.6],[33.2,49.6],[33.9,48.4],[34.3,47.8]],
  labelAt:[32.6,49.3],
  lead:"The mountain people of the central Zagros, close kin of the Persians, whose tribal confederations guarded the heartland and whose speech preserves archaic Iranian forms.",
  episodes:[
    {t:"Origins & deep roots", b:[
      "The Lurs inhabit the central Zagros — Luristan, Bakhtiari country and the Kohgiluyeh highlands — a region continuously peopled since the Bronze Age (the famed 'Luristan bronzes' come from here). They are generally held to descend from the same southwestern Iranian stock as the Persians, with an older Elamite and Kassite substrate beneath.",
      "Medieval geographers already spoke of Lur-e Bozorg and Lur-e Kuchak (Greater and Lesser Luristan), ruled respectively by the Atabeg dynasties of the Hazaraspids (also called Fazlavids) and the Khorshidids."
    ]},
    {t:"Language & formation", b:[
      "Luri and the closely related Bakhtiari form a southwestern Iranian cluster very near to Persian — so near that it is debated whether they are dialects of Persian or sister languages. Their pastoral, tribal society (the Bakhtiari, Boyer-Ahmad and Mamasani confederations) shaped a distinctive culture of migration, music and oral epic."
    ]},
    {t:"Woven into Iran", b:[
      "Lur tribes have repeatedly been pillars of the Iranian state and its defence; the Bakhtiari khans played a decisive role in the Constitutional Revolution, marching on Tehran in 1909. The twice-yearly migration of the Bakhtiari between summer and winter pastures is one of the iconic images of Iranian pastoral life."
    ]},
    {t:"Today", b:[
      "Several million Lurs live across Lorestan, Khuzestan, Chaharmahal-and-Bakhtiari and Kohgiluyeh-and-Boyer-Ahmad. The language is widely spoken but, like many regional tongues, is under pressure from Persian in the cities, and some southern varieties are considered vulnerable."
    ]}
  ],
  refs:[
    { label:"Wikipedia — Lurs", url:"https://en.wikipedia.org/wiki/Lurs" },
    { label:"Wikipedia — Luri language", url:"https://en.wikipedia.org/wiki/Luri_language" }
  ],
  related:["ppl:persians","ppl:elamites","ev:e050"],
  img:null
},

/* ===================== NORTHWESTERN IRANIAN ===================== */
{
  id:"medes", name:"Medes", nameFa:"مادها",
  family:"Iranian", branch:"Northwestern Iranian", status:"historical", langStatus:"extinct (unattested)",
  lang:"Median (Old NW Iranian)", span:"c. 900–550 BCE", since:-900, color:"#6A5AA6",
  region:[[37.2,46.0],[35.8,47.0],[34.2,48.4],[33.9,49.8],[35.1,49.6],[36.4,48.1],[37.1,47.0]],
  labelAt:[35.6,48.2],
  lead:"The first great Iranian-speaking power — the people of the northwestern Zagros who toppled Assyria and whose kingdom was the cradle the Persian Empire grew from.",
  episodes:[
    {t:"Origins & deep roots", b:[
      "The Medes (Māda) were Iranian-speakers of the northwestern Zagros, centred on Ecbatana — today's Hamadan. Appearing in Assyrian records from the ninth century BCE, they drew the tribes of the plateau into what was probably a loose federation and, allied with Babylon, captured Nineveh in 612 BCE, bringing down the Assyrian Empire.",
      "For a few decades theirs was the dominant power of ancient Southwest Asia, until Cyrus — of Median royal blood on his mother's side according to Herodotus, though some scholars think the story was invented to justify Persian rule — merged the two kingdoms into one Persian-led empire in 550 BCE."
    ]},
    {t:"Language & formation", b:[
      "The Median language was a northwestern Iranian tongue, sister to the speech that later became Kurdish, Balochi and the Caspian languages. It left no literature of its own, surviving only as loanwords in Old Persian — but those loanwords are many, a sign of how prestigious Median court culture was."
    ]},
    {t:"Woven into Iran", b:[
      "The Medes gave the Iranian world its first imperial model, its Magi priesthood (Herodotus counts the Magi among the Median tribes), and much of the courtly vocabulary the Achaemenids inherited. Later Iranian tradition remembered them as founders, and the northwestern peoples — Kurds above all — have long looked to Media as an ancestral homeland."
    ]},
    {t:"Legacy", b:[
      "No one speaks Median today, but its descendants fill the northwestern branch of this atlas. The Medes are best seen not as a vanished people but as the senior line of the plateau's Iranian family, absorbed into the nation they helped create."
    ]}
  ],
  refs:[
    { label:"Wikipedia — Medes", url:"https://en.wikipedia.org/wiki/Medes" },
    { label:"Wikipedia — Median language", url:"https://en.wikipedia.org/wiki/Median_language" }
  ],
  related:["dyn:median","ppl:persians","ppl:kurds","ev:e050"],
  img:{file:"Hegmataneh.jpg", alt:"Excavated mounds of ancient Ecbatana (Hegmataneh), Hamadan", credit:"Hegmataneh / Ecbatana, the Median capital, Hamadan · Wikimedia Commons"}
},
{
  id:"parthians", name:"Parthians", nameFa:"پارت‌ها / اشکانیان",
  family:"Iranian", branch:"Northwestern Iranian", status:"historical", langStatus:"extinct (literary remains)",
  lang:"Parthian (Arsacid Pahlavi)", span:"c. 250 BCE – 224 CE", since:-250, color:"#1F7A6E",
  region:[[38.2,54.2],[37.1,56.2],[36.1,58.4],[36.6,60.2],[37.7,59.2],[38.5,56.4]],
  labelAt:[37.3,57.4],
  lead:"The horse-lords of the northeast whose empire held Rome at bay for nearly three centuries and whose language gave Iranian literature some of its oldest surviving verse.",
  episodes:[
    {t:"Origins & deep roots", b:[
      "The Parthians (Parthava) were an Iranian people of the northeast, in the land of Parthia southeast of the Caspian. In the mid-third century BCE the Parni, a tribe of the Dahae confederacy led by Arsaces, seized the province from the Seleucids and founded the Arsacid Empire, which grew to rule the whole plateau and Mesopotamia.",
      "Masters of mounted archery — the 'Parthian shot' — they checked Rome's eastward expansion for generations, most famously by destroying Crassus's legions at Carrhae in 53 BCE."
    ]},
    {t:"Language & formation", b:[
      "Parthian was a northwestern Iranian language, written in an Aramaic-derived script. Its minstrel tradition produced the gōsān epic verse that lies behind later Persian romance, and Parthian survives in inscriptions and in a substantial Manichaean literature from Central Asia."
    ]},
    {t:"Woven into Iran", b:[
      "The Parthians revived Iranian self-rule after the Greek interlude and nurtured the Zoroastrian and epic traditions that the Sasanians later codified. Parthian noble houses — the great families of Suren, Karen and Mihran — remained pillars of the Iranian aristocracy for centuries after the dynasty itself fell."
    ]},
    {t:"Legacy", b:[
      "The Parthian language is long extinct, but its stock lives on in the northwestern Iranian languages and its heroes live on in the Shahnameh. The Arsacid era is remembered as one of the three great pre-Islamic Iranian empires."
    ]}
  ],
  refs:[
    { label:"Wikipedia — Parthian Empire", url:"https://en.wikipedia.org/wiki/Parthian_Empire" },
    { label:"Wikipedia — Parthian language", url:"https://en.wikipedia.org/wiki/Parthian_language" }
  ],
  related:["dyn:parthian","ppl:persians","ppl:sogdians"],
  img:{file:"Hatra-Ruins-2006-2.jpg", alt:"Ruins of Hatra, a great city of the Parthian era", credit:"Hatra, a Parthian-era caravan city · Wikimedia Commons"}
},
{
  id:"kurds", name:"Kurds", nameFa:"کُردها",
  family:"Iranian", branch:"Northwestern Iranian", status:"living", langStatus:"vigorous; some dialects vulnerable",
  lang:"Kurdish (Kurmanji, Sorani, Kelhuri) & Gorani", span:"antiquity – present", since:-600, color:"#C06A2E",
  region:[[38.0,44.4],[37.2,45.2],[36.3,45.6],[35.2,46.2],[34.2,46.4],[33.8,46.9],[34.4,47.6],[35.3,47.2],[36.2,46.3],[37.0,45.0],[37.9,44.1]],
  extra:[[[37.9,57.0],[37.3,57.6],[37.0,58.4],[37.5,58.9],[38.1,58.1],[38.2,57.2]]],
  labelAt:[35.3,46.6],
  lead:"The great northwestern Iranian people of the Zagros, often seen as heirs of the Medes, whose language and epic tradition are among the richest of the Iranian family.",
  episodes:[
    {t:"Origins & deep roots", b:[
      "The Kurds are a northwestern Iranian people of the Zagros mountains and the uplands where Iran, Iraq, Turkey and Syria meet. Their roots reach back into the ancient peoples of the region — often said to include the Medes, together with older highland groups — though linguists disagree whether Kurdish descends from Median or from a Parthian-type speech laid over a Median substratum.",
      "They emerge clearly in the Islamic era: the geographer-historians describe Kurdish tribes across the Zagros, and Kurdish dynasties such as the Shaddadids, Marwanids and Hasanwayhids ruled from the tenth century."
    ]},
    {t:"Language & formation", b:[
      "Kurdish is a cluster of closely related northwestern Iranian tongues — Kurmanji in the north, Sorani in the centre, Southern Kurdish (Kelhuri) in Iran's Kermanshah region — with the related Gorani and Zaza nearby. The sacred literature of the Yarsan and the classical poetry of Gorani are among its treasures."
    ]},
    {t:"Woven into Iran", b:[
      "Kurdistan has given Iran soldiers, scholars and statesmen across the ages; the great Saladin (Salah al-Din), though he fought in the Levant, was a Kurd of this Iranian world. Kurdish music, the baroque mountain architecture of towns like Palangan, and the Hawraman cultural landscape — now a UNESCO World Heritage Site — are celebrated parts of the national heritage."
    ]},
    {t:"Today", b:[
      "Several million Kurds live in western Iran, in Kurdistan, Kermanshah, West Azerbaijan and northern Khorasan. Kurdish is vigorously spoken and written, though some varieties (such as Gorani and the Khorasani Kurmanji of the northeast) are classed as vulnerable."
    ]}
  ],
  refs:[
    { label:"Wikipedia — Kurds", url:"https://en.wikipedia.org/wiki/Kurds" },
    { label:"Wikipedia — Kurdish languages", url:"https://en.wikipedia.org/wiki/Kurdish_languages" }
  ],
  related:["ppl:medes","ppl:persians","ev:e050"],
  img:{file:"Hawraman in Iran by Mardetanha (1) 03.jpg", alt:"Terraced village of the Hawraman cultural landscape, Kurdistan", credit:"Hawraman cultural landscape, Kurdistan · Wikimedia Commons"}
},
{
  id:"baloch", name:"Baloch", nameFa:"بلوچ‌ها",
  family:"Iranian", branch:"Northwestern Iranian", status:"living", langStatus:"vulnerable",
  lang:"Balochi", span:"1st millennium CE – present", since:900, color:"#B5452F",
  region:[[31.2,60.6],[29.8,60.2],[28.0,60.6],[26.2,61.4],[25.4,62.8],[26.6,63.4],[28.6,62.8],[30.2,61.6],[31.0,61.0]],
  labelAt:[27.6,61.8],
  lead:"The people of the southeastern deserts and coasts, whose northwestern Iranian language migrated the length of the plateau to reach the Makran shore.",
  episodes:[
    {t:"Origins & deep roots", b:[
      "The Baloch are an Iranian people of the arid southeast — Sistan and Baluchestan, the Makran coast of the Gulf of Oman, and across into Pakistan. Their own traditions trace them to Aleppo in Syria, but the evidence of their language points to an origin far to the northwest, east or southeast of the central Caspian, from where they migrated south and east over several centuries from late Sasanian times onward."
    ]},
    {t:"Language & formation", b:[
      "Balochi is, surprisingly, a northwestern Iranian language — cousin to Kurdish and the Caspian tongues, not to neighbouring southeastern dialects — the linguistic fingerprint of that long migration. It is rich in oral epic and ballad, carried for centuries by professional minstrels."
    ]},
    {t:"Woven into Iran", b:[
      "Baloch tribal society, its hospitality codes, needlework and the haunting music of the suroz fiddle are distinctive strands of Iranian culture. The ancient port of Tis and the ruins of the region speak to Baluchestan's long role on the sea routes between Iran, Arabia and India."
    ]},
    {t:"Today", b:[
      "A few million Baloch live in southeastern Iran. Balochi remains the language of home and poetry but is classed as vulnerable: it has little official schooling and is giving way to Persian in education and public life."
    ]}
  ],
  refs:[
    { label:"Wikipedia — Baloch people", url:"https://en.wikipedia.org/wiki/Baloch_people" },
    { label:"Wikipedia — Balochi language", url:"https://en.wikipedia.org/wiki/Balochi_language" }
  ],
  related:["ppl:kurds","ppl:persians"],
  img:null
},
{
  id:"caspian", name:"Gilaks & Mazanderanis", nameFa:"گیلک‌ها و مازندرانی‌ها",
  family:"Iranian", branch:"Northwestern Iranian (Caspian)", status:"living", langStatus:"definitely endangered",
  lang:"Gilaki & Mazanderani (Tabari)", span:"antiquity – present", since:-300, color:"#2F8F8A",
  region:[[38.3,48.7],[37.7,49.5],[37.2,50.4],[36.8,51.6],[36.6,52.8],[36.7,54.0],[37.1,54.6],[37.0,53.4],[37.3,51.8],[37.6,50.4],[38.0,49.2]],
  labelAt:[36.75,52.0],
  lead:"The peoples of the rain-green Caspian lowlands, whose archaic Caspian languages preserve features lost everywhere else in Iranian.",
  episodes:[
    {t:"Origins & deep roots", b:[
      "Along the humid, forested southern shore of the Caspian live the Gilaks of Gilan and the Mazanderanis (Tabari) of Mazandaran, in lands where the classical authors placed the Gelae, Cadusii and the fierce Amardi and Tapuri — Tabaristan takes its name from the Tapuri, settled there by the Parthian king Phraates I. Sheltered by the Alborz wall, this region was one of the last to yield to the Arabs: Tabaristan's lowlands fell only in 760, and its mountain princes stayed largely autonomous for centuries afterwards."
    ]},
    {t:"Language & formation", b:[
      "Gilaki and Mazanderani (Tabari) form the Caspian group of northwestern Iranian languages. They are strikingly conservative, keeping grammatical features that Persian long ago shed; Tabari in particular has a written tradition going back to medieval verse."
    ]},
    {t:"Woven into Iran", b:[
      "From these mountains the Ziyarid and Bavandid dynasties and, above all, the Buyids rose to rule much of Iran in the tenth and eleventh centuries — a Caspian Iranian renaissance. The rice terraces, tea gardens and the thatched architecture of the Caspian littoral are among the country's most beloved landscapes."
    ]},
    {t:"Today", b:[
      "Millions still speak Gilaki and Mazanderani, yet both are classed by UNESCO as definitely endangered: the young increasingly grow up in Persian, and transmission in the cities is breaking. They are a reminder that even a language with millions of speakers can be at risk."
    ]}
  ],
  refs:[
    { label:"Wikipedia — Gilaki language", url:"https://en.wikipedia.org/wiki/Gilaki_language" },
    { label:"Wikipedia — Mazanderani language", url:"https://en.wikipedia.org/wiki/Mazanderani_language" }
  ],
  related:["ppl:talysh","ppl:persians"],
  img:{file:"Masuleh, Fuman County, Gilan Province, Iran.jpg", alt:"The stepped village of Masuleh in the Caspian hills of Gilan", credit:"Masuleh, Gilan · Wikimedia Commons"}
},
{
  id:"talysh", name:"Talysh", nameFa:"تالش‌ها",
  family:"Iranian", branch:"Northwestern Iranian (Caspian)", status:"vulnerable", langStatus:"vulnerable",
  lang:"Talysh (Tāleshi)", span:"antiquity – present", since:-300, color:"#5AA06B",
  region:[[38.9,48.3],[38.4,48.6],[37.8,49.0],[37.6,49.4],[38.2,49.1],[38.7,48.7]],
  labelAt:[38.2,48.8],
  lead:"A small northwestern Iranian people of the far Caspian corner, speakers of one of the family's most archaic and most threatened living languages.",
  episodes:[
    {t:"Origins & deep roots", b:[
      "The Talysh live in the Talish mountains and coastal strip straddling the Iran–Azerbaijan border, around Astara and the forests south of it. They are widely seen as descendants of the ancient Cadusii and as inheritors of the old northwestern Iranian speech of this region — a living remnant of the pre-Turkic Iranian language that once covered all of Azerbaijan."
    ]},
    {t:"Language & formation", b:[
      "Talyshi is a northwestern Iranian language closely allied to the neighbouring Tati dialects — the two together are thought to descend from the 'Old Azari' (Āḏari) that was the mother tongue of Azerbaijan before Turkic spread. It is archaic in places and keeps case endings, though it has no grammatical gender."
    ]},
    {t:"Woven into Iran", b:[
      "The Talysh preserve, in miniature, the linguistic past of the whole northwest — their speech is a window onto the Iranian Azerbaijan of a thousand years ago. Their terraced rice farming and highland pastoralism mirror the wider Caspian culture."
    ]},
    {t:"Today", b:[
      "Perhaps a few hundred thousand speak Talyshi across the Iranian and Republic-of-Azerbaijan sides of the border. UNESCO classes it as vulnerable: with no standard schooling and strong pressure from Persian and Azerbaijani, transmission to children is faltering."
    ]}
  ],
  refs:[
    { label:"Wikipedia — Talysh people", url:"https://en.wikipedia.org/wiki/Talysh_people" },
    { label:"Wikipedia — Talysh language", url:"https://en.wikipedia.org/wiki/Talysh_language" }
  ],
  related:["ppl:caspian","ppl:azeris"],
  img:null
},

/* ===================== EASTERN IRANIAN ===================== */
{
  id:"sogdians", name:"Sogdians", nameFa:"سغدی‌ها",
  family:"Iranian", branch:"Eastern Iranian", status:"extinct-language", langStatus:"extinct (Yaghnobi survives)",
  lang:"Sogdian (Yaghnobi descendant)", span:"c. 500 BCE – 1000 CE", since:-500, color:"#9A6F2E",
  region:[[40.6,64.2],[39.6,65.6],[39.0,67.0],[39.6,68.2],[40.6,67.0],[41.0,65.2]],
  labelAt:[39.9,66.1],
  lead:"The merchant princes of Transoxiana whose eastern Iranian tongue was the lingua franca of the Silk Road from China to the plateau.",
  episodes:[
    {t:"Origins & deep roots", b:[
      "The Sogdians were an eastern Iranian people of Transoxiana, in the fertile valleys around Samarkand and Bukhara (ancient Sogdiana). Already a satrapy of the Achaemenid Empire, they became, in late antiquity, the great commercial middlemen of Inner Asia."
    ]},
    {t:"Language & formation", b:[
      "Sogdian, an eastern Iranian language, became the common trade language of the Silk Road: Sogdian letters and contracts have been dug from the sands of the Taklamakan, and Sogdian merchant colonies stretched to the Chinese capital. It carried Buddhism, Manichaeism and Christianity eastward in its script."
    ]},
    {t:"Woven into Iran", b:[
      "Sogdian art — the dazzling wall-paintings of Panjikent and Afrasiab — and Sogdian commerce knit the Iranian plateau to China and the steppe. When Islam and New Persian spread into Transoxiana, it was on Sogdian soil, at Bukhara and Samarkand, that the Samanid renaissance of Persian literature was born."
    ]},
    {t:"Legacy", b:[
      "Sogdian died out as a spoken language after the tenth century, absorbed by Persian and Turkic — but it did not vanish entirely. In one remote valley of the Zarafshan, the Yaghnobi people still speak a direct descendant of Sogdian, the last living voice of this eastern Iranian world."
    ]}
  ],
  refs:[
    { label:"Wikipedia — Sogdia", url:"https://en.wikipedia.org/wiki/Sogdia" },
    { label:"Wikipedia — Sogdian language", url:"https://en.wikipedia.org/wiki/Sogdian_language" }
  ],
  related:["ppl:parthians","ppl:persians","ev:e050"],
  img:{file:"Afrasiab - details from The Ambassadors' Painting 3 - great procession.JPG", alt:"The Sogdian Ambassadors' Painting from Afrasiab, Samarkand", credit:"The Ambassadors' Painting, Afrasiab, Samarkand (7th c.) · Wikimedia Commons"}
},

/* ===================== TURKIC-SPEAKING IRANIANS ===================== */
{
  id:"azeris", name:"Azerbaijanis", nameFa:"آذری‌ها / ترک‌های آذربایجان",
  family:"Turkic (on an Iranian substrate)", branch:"Oghuz Turkic", status:"living", langStatus:"widely spoken",
  lang:"Azerbaijani Turkic (over Old Azari)", span:"formation c. 11th–15th c. – present", since:1050, color:"#C94F6D",
  region:[[39.6,44.9],[38.9,44.4],[37.6,44.8],[37.0,45.6],[36.6,47.2],[36.3,48.6],[36.5,49.8],[37.4,48.9],[38.3,48.5],[39.3,48.3],[39.6,46.3]],
  labelAt:[38.3,46.6],
  lead:"The great northwestern people of Iran — Turkic in speech today, deeply Iranian in history and heritage, with an Old Iranian tongue beneath the surface.",
  episodes:[
    {t:"Origins & deep roots", b:[
      "The people of Iranian Azerbaijan — Tabriz, Urmia, Ardabil and Zanjan — are among the most numerous in the country. Before the arrival of Oghuz Turkic in the eleventh to fifteenth centuries they spoke Āḏari (Old Azari), a northwestern Iranian language whose last relatives are the Tati and Talysh dialects. Historians generally see them as descended in large part from those earlier Iranian-speaking peoples of the northwest, who gradually adopted Turkic speech."
    ]},
    {t:"Language & formation", b:[
      "Successive waves of Turkic-speaking newcomers — Oghuz under the Seljuqs, Turkic tribes of the Mongol era, then the Turkmen confederations — gradually turned the spoken language of the region to Azerbaijani Turkic, even as the written and cultural language long remained Persian. The result is a people Turkic in tongue but formed on a thoroughly Iranian base, in religion, custom and civilisation."
    ]},
    {t:"Woven into Iran", b:[
      "Azerbaijan has stood at the very centre of Iranian history. The Safavid dynasty that remade Iran rose from Ardabil; Tabriz served repeatedly as a capital; and Azerbaijanis have been emperors, generals, clerics, poets and — in Sattar Khan and the Tabriz resistance — the engine of the Constitutional Revolution. The medieval figures Qatran and Shams-e Tabrizi are glories of this soil, while Khaqani of Shirvan, who died in Tabriz, and Nizami of Ganja came from the neighbouring Caucasus."
    ]},
    {t:"Today", b:[
      "Azerbaijani is spoken by many millions across the northwest — one of the most widely spoken languages of Iran after Persian — and is in no danger. The older Iranian Āḏari beneath it, however, survives only in the threatened Tati and Talysh pockets."
    ]}
  ],
  refs:[
    { label:"Wikipedia — Iranian Azerbaijanis", url:"https://en.wikipedia.org/wiki/Iranian_Azerbaijanis" },
    { label:"Wikipedia — Old Azari language", url:"https://en.wikipedia.org/wiki/Old_Azari_language" }
  ],
  related:["ppl:talysh","dyn:safavid","ppl:medes"],
  img:{file:"Tabriz Grand Bazaar - Carpet Bazaar.jpg", alt:"The carpet hall of the historic covered bazaar of Tabriz", credit:"Bazaar of Tabriz, a UNESCO World Heritage Site · Wikimedia Commons"}
},
{
  id:"turkmen", name:"Turkmen", nameFa:"ترکمن‌ها",
  family:"Turkic (on an Iranian substrate)", branch:"Oghuz Turkic", status:"living", langStatus:"spoken; cross-border",
  lang:"Turkmen", span:"c. 11th c. – present", since:1050, color:"#B98A3A",
  region:[[38.1,54.4],[37.4,54.9],[37.1,55.8],[37.2,57.0],[37.7,57.8],[38.3,56.6],[38.3,55.2]],
  labelAt:[37.75,56.1],
  lead:"The Oghuz horse-breeders of the northeastern steppe-edge, whose homeland, the Turkmen Sahra, has been part of the Iranian world since the Seljuq age.",
  episodes:[
    {t:"Origins & deep roots", b:[
      "The Turkmen are an Oghuz Turkic people of the Turkmen Sahra — the steppe plain of Golestan and northern Khorasan along Iran's northeastern frontier. Descended from the same Oghuz confederations that produced the Seljuqs, Turkmen have been present in this borderland since the Seljuq age, and its present tribes, such as the Yomut and Goklen, settled and farmed it mostly between the sixteenth and eighteenth centuries, on ground that was earlier Parthian and Hyrcanian Iranian country."
    ]},
    {t:"Language & formation", b:[
      "Turkmen is an Oghuz Turkic language, close to Azerbaijani and Turkish. On the Iranian side it is spoken alongside Persian; the national poet of the Turkmen, Magtymguly, wrote in the eighteenth century a classical verse steeped in the shared Perso-Islamic literary tradition."
    ]},
    {t:"Woven into Iran", b:[
      "Turkmen horsemanship — the prized Akhal-Teke horse — and the famous deep-red Turkmen carpets are renowned contributions to Iranian material culture. The brick tomb-tower of Gonbad-e Qābus, raised in 1006 and now a UNESCO World Heritage Site, stands at the heart of their land."
    ]},
    {t:"Today", b:[
      "Something over a million Turkmen live in northeastern Iran, Sunni by faith and Turkmen-speaking, with strong cultural ties across the border to Turkmenistan. The language is securely transmitted within the community."
    ]}
  ],
  refs:[
    { label:"Wikipedia — Turkmens", url:"https://en.wikipedia.org/wiki/Turkmens" },
    { label:"Wikipedia — Gonbad-e Qabus (tower)", url:"https://en.wikipedia.org/wiki/Gonbad-e_Qabus_(tower)" }
  ],
  related:["ppl:azeris","ppl:parthians"],
  img:null
},

/* ===================== SEMITIC-SPEAKING COMMUNITIES ===================== */
{
  id:"khuzestani-arabs", name:"Khuzestani Arabs", nameFa:"عرب‌های خوزستان",
  family:"Semitic", branch:"Arabic", status:"living", langStatus:"spoken",
  lang:"Mesopotamian (Khuzestani) Arabic", span:"antiquity – present", since:-200, color:"#C98A3C",
  region:[[32.4,47.9],[31.5,48.0],[30.4,48.1],[30.0,48.4],[30.3,49.3],[31.2,49.7],[32.1,49.0],[32.4,48.4]],
  labelAt:[31.1,48.7],
  lead:"The Arabic-speaking people of the Khuzestan plain, heirs to a frontier that has joined the Iranian and Semitic worlds for millennia.",
  episodes:[
    {t:"Origins & deep roots", b:[
      "The lowland of Khuzestan — ancient Elam's Susiana, then the Sasanian heartland of Asoristan's edge — has been a meeting-ground of Iranian and Semitic peoples for millennia. Arabs have lived in the region since antiquity, but the largest influx of Arab tribes into the warm plains along the Karun and Karkheh — the Banu Ka'b and Banu Lam among them — came between the sixteenth and nineteenth centuries."
    ]},
    {t:"Language & formation", b:[
      "They speak a Mesopotamian variety of Arabic, akin to that of southern Iraq, while living fully within the Iranian state and economy. The region's great oil cities, Ahvaz and Abadan, grew into melting-pots of Arab, Persian, Bakhtiari and Lur."
    ]},
    {t:"Woven into Iran", b:[
      "Khuzestan is one of Iran's oldest civilised landscapes — the ziggurat of Chogha Zanbil and the ruins of Susa lie here — and its Arab tribes have shared in its history, including the fierce defence of Khorramshahr and Abadan during the Iran–Iraq War. Marsh culture, the mudhif reed hall and date cultivation link them to the wider Mesopotamian world."
    ]},
    {t:"Today", b:[
      "The Arabic-speakers of Khuzestan and the Gulf coast, bilingual in Arabic and Persian, are variously estimated at between about half a million and four million or more. The language is maintained within the community and connected to the vast Arabic world beyond Iran's borders."
    ]}
  ],
  refs:[
    { label:"Wikipedia — Iranian Arabs", url:"https://en.wikipedia.org/wiki/Iranian_Arabs" },
    { label:"Wikipedia — Khuzestani Arabic", url:"https://en.wikipedia.org/wiki/Khuzestani_Arabic" }
  ],
  related:["ppl:elamites","ppl:assyrians"],
  img:null
},
{
  id:"assyrians", name:"Assyrians", nameFa:"آشوری‌ها",
  family:"Semitic", branch:"Neo-Aramaic", status:"vulnerable", langStatus:"vulnerable",
  lang:"Neo-Aramaic (Assyrian / Chaldean)", span:"antiquity – present", since:-700, color:"#8C6BB1",
  region:[[37.9,44.7],[37.4,45.0],[36.9,45.4],[37.3,45.7],[37.9,45.2]],
  labelAt:[37.5,45.1],
  lead:"An ancient Christian people of the Urmia plain, keepers of a living form of Aramaic — the administrative language of the old Persian empires.",
  episodes:[
    {t:"Origins & deep roots", b:[
      "The Assyrians of Iran are an indigenous Christian people centred on the plain of Urmia in the northwest, with roots reaching back to the Aramaic-speaking populations of ancient Southwest Asia. They have lived on the plateau's western edge since antiquity, long part of the religious and commercial life of the Iranian empires."
    ]},
    {t:"Language & formation", b:[
      "They speak modern varieties of Neo-Aramaic — a direct continuation of the Aramaic that, under the Achaemenids, served as the common written language of the entire Persian Empire from Egypt to India. The Church of the East, centred for centuries in Iran, carried this language and its scholarship as far as China."
    ]},
    {t:"Woven into Iran", b:[
      "Aramaic script lies behind the very alphabets of Middle Persian, Parthian and Sogdian — so the Assyrians' ancestral tongue helped write the Iranian languages themselves. Assyrian Iranians have contributed physicians, scholars and, in the twentieth century, a recognised minority seat in the national parliament."
    ]},
    {t:"Today", b:[
      "The Assyrian community of Iran now numbers only in the tens of thousands, reduced by a century of hardship and emigration. Their Neo-Aramaic is classed as endangered — a living link to the ancient world that survives today in a dwindling number of homes and churches."
    ]}
  ],
  refs:[
    { label:"Wikipedia — Assyrians in Iran", url:"https://en.wikipedia.org/wiki/Assyrians_in_Iran" },
    { label:"Wikipedia — Northeastern Neo-Aramaic", url:"https://en.wikipedia.org/wiki/Northeastern_Neo-Aramaic" }
  ],
  related:["ppl:khuzestani-arabs","ppl:armenians","ev:e077"],
  img:null
},

/* ===================== OTHER HISTORIC COMMUNITIES ===================== */
{
  id:"armenians", name:"Armenians", nameFa:"ارمنی‌ها",
  family:"Indo-European", branch:"Armenian", status:"living", langStatus:"maintained",
  lang:"Armenian", span:"antiquity – present", since:-500, color:"#4A80B0",
  region:[[38.9,44.6],[38.3,44.9],[37.8,45.3],[38.2,45.6],[38.8,45.2]],
  extra:[[[32.72,51.59],[32.60,51.60],[32.58,51.74],[32.71,51.73]],[[35.74,51.33],[35.66,51.34],[35.66,51.48],[35.74,51.47]]],
  labelAt:[38.5,45.1],
  lead:"An ancient Indo-European people long entwined with Iran, whose New Julfa community in Isfahan became one of the engines of the Safavid economy.",
  episodes:[
    {t:"Origins & deep roots", b:[
      "Armenians, speakers of their own ancient branch of Indo-European, have neighboured and overlapped with the Iranian world since the days of the Achaemenids, who counted Armenia among their satrapies. For long periods Armenia was ruled by Arsacid (Parthian) kings — an Iranian dynasty — and Armenian shares a deep layer of vocabulary borrowed from Old and Middle Iranian."
    ]},
    {t:"Language & formation", b:[
      "The Armenian language, written since the fifth century in its own alphabet, preserves so many Parthian and Middle Persian loanwords that it is a major source for reconstructing those Iranian tongues. Faith (Armenian Christianity) and language gave the community a strong, enduring identity within the Iranian sphere."
    ]},
    {t:"Woven into Iran", b:[
      "In 1604 Shah Abbas I resettled the skilled Armenian merchants of Julfa in a new quarter of his capital, New Julfa in Isfahan, where they built the splendid Vank Cathedral and ran a trading network that reached from Amsterdam to Manila. Armenian Iranians have been photographers, architects, athletes and, like the Assyrians, hold a reserved seat in parliament."
    ]},
    {t:"Today", b:[
      "Tens of thousands of Armenians live in Iran, chiefly in Tehran, Isfahan and the northwest, with their own schools and churches. Their language and heritage are actively maintained — the monasteries of Iranian Azerbaijan, including St Thaddeus, are a UNESCO World Heritage Site."
    ]}
  ],
  refs:[
    { label:"Wikipedia — Iranian Armenians", url:"https://en.wikipedia.org/wiki/Iranian_Armenians" },
    { label:"Wikipedia — New Julfa", url:"https://en.wikipedia.org/wiki/New_Julfa" }
  ],
  related:["ppl:assyrians","dyn:safavid","ppl:parthians"],
  img:{file:"Vank Cathedral church, Isfahan, Iran.jpg", alt:"The Armenian Vank Cathedral, New Julfa, Isfahan", credit:"Vank Cathedral, New Julfa, Isfahan · Wikimedia Commons"}
},

/* ===================== PRE-IRANIAN SUBSTRATE ===================== */
{
  id:"elamites", name:"Elamites", nameFa:"ایلامیان",
  family:"Elamite (language isolate)", branch:"Pre-Iranian", status:"extinct-language", langStatus:"extinct",
  lang:"Elamite (isolate, undeciphered kin)", span:"c. 3200–400 BCE", since:-3200, color:"#2F5670",
  region:[[32.6,48.1],[31.3,48.5],[29.9,49.9],[29.7,51.8],[30.9,52.6],[32.2,50.4],[32.7,49.1]],
  labelAt:[31.2,50.0],
  lead:"The first civilisation of the Iranian plateau — older than every Iranian people — on whose cities, script and statecraft the whole later Iranian world was built.",
  episodes:[
    {t:"Origins & deep roots", b:[
      "Before any Iranian-speaker reached the plateau, the Elamites had already built one of the world's earliest civilisations, joining lowland Susa in Khuzestan to highland Anshan in Fars. For nearly three thousand years, from around 3200 BCE, Elam was the great eastern rival of Sumer, Akkad and Babylon."
    ]},
    {t:"Language & formation", b:[
      "Elamite is a language isolate — related to no known family — written first in a still-undeciphered 'Proto-Elamite' script and later in cuneiform. It remained in use for so long that, centuries after Elam fell, the Achaemenid Persians kept Elamite as one of the three official chancery languages of their empire, alongside Old Persian and Babylonian."
    ]},
    {t:"Woven into Iran", b:[
      "The Persians did not arrive in an empty land; they grew up inside Elam. Anshan, the Elamite highland capital, became the cradle of the Achaemenid house — Cyrus styled himself 'king of Anshan'. Elamite scribes, administrators, gods and art all fed into Achaemenid Persia. The ziggurat of Chogha Zanbil, a UNESCO World Heritage Site, is their greatest surviving monument."
    ]},
    {t:"Legacy", b:[
      "Written Elamite fades after the Achaemenid age, but the spoken language may have lingered far longer — the 'Khuzi' tongue that Arab writers still heard in Khuzestan in the tenth century may have been its last form — before it was absorbed into the Iranian world it had nourished. No people today descends cleanly from them, yet they are the deepest root of this whole atlas — the substrate layer on which the Iranian civilisation itself was founded."
    ]}
  ],
  refs:[
    { label:"Wikipedia — Elam", url:"https://en.wikipedia.org/wiki/Elam" },
    { label:"Wikipedia — Elamite language", url:"https://en.wikipedia.org/wiki/Elamite_language" }
  ],
  related:["dyn:elamite","ppl:persians","ppl:khuzestani-arabs","ev:e041"],
  img:{file:"Chogha Zanbil 20190327 01.jpg", alt:"The Elamite ziggurat of Chogha Zanbil", credit:"Chogha Zanbil ziggurat, Khuzestan · Wikimedia Commons"}
}
,

 {
  id:"qashqai", name:"Qashqai", nameFa:"قشقایی", family:"Turkic (on an Iranian substrate)", branch:"Oghuz Turkic",
  status:"living", langStatus:"widely spoken", lang:"Qashqai Turkic", span:"c. 15th c. – present", since:1450, color:"#B84F8D",
  region:[[31.4,50.7],[30.7,51.6],[30,52.6],[29.2,53.4],[28.3,53.3],[28,52.2],[28.8,51.3],[29.9,50.9],[30.8,50.6]], labelAt:[29.7,52],
  lead:"The last great nomad confederation of Iran, whose horsemen and weavers follow the oldest migration roads of the Zagros between the summer highlands above Shiraz and the Gulf lowlands.",
  episodes:[{t:"Origins & deep roots",b:["The Qashqai trace their ancestry to Oghuz Turkic pastoralists who entered Iran from Central Asia in waves from the Seljuq era onward, settling among the older Iranian peoples of Fars. Their very homeland — the Zagros pastures around Shiraz, in the heart of ancient Pars — is the cradle of the Achaemenid and Sasanian worlds, and the confederation absorbed Lur, Persian and other local tribes into its fold."]},{t:"Language & formation",b:["They speak Qashqai, a southwestern (Oghuz) Turkic variety close to Azerbaijani which they simply call Türki, carried on a deep Persian substrate: Persian supplies the language of literature, religion and settled life, and the two tongues have interwoven for centuries.","The confederation itself crystallised in the 18th century around the Shahilu ruling family, binding its five great tribes — Amaleh, Darrashuri, Kashkuli, Shesh Boluki and Farsimadan — into one of the most cohesive tribal polities in Iranian history."]},{t:"Woven into Iran",b:["Qashqai khans became power-brokers of Fars, defending southern Iran — famously resisting foreign incursion during the First World War — and their ilkhani dynasty sat at the centre of provincial politics for generations.","Their knotted pile rugs and gabbeh, dyed with the colours of the Zagros, are among the most prized of all Persian tribal weavings and are celebrated as a treasure of Iran's shared material culture."]},{t:"Today",b:["Numbering in the hundreds of thousands, many Qashqai have settled in Shiraz, Firuzabad and the towns of Fars, yet a proud minority still make the long seasonal migration with their flocks. Bilingual in Qashqai and Persian, they remain one of the most visible and celebrated branches of Iran's Turkic-speaking communities."]}],
  refs:[{label:"Qashqai people — Wikipedia",url:"https://en.wikipedia.org/wiki/Qashqai_people"},{label:"Qashqai language — Wikipedia",url:"https://en.wikipedia.org/wiki/Qashqai_language"}],
  related:["ppl:persians","ppl:lurs","ppl:azeris","dyn:safavid"],
  img:{file:"A Qashqai child.jpg",alt:"A Qashqai child wearing a traditional felt hat and clothing in Fars province, Iran",credit:"Qashqai child, Fars · Wikimedia Commons"}
 },
 {
  id:"khorasani-turks", name:"Khorasani Turks", nameFa:"ترک‌های خراسانی", family:"Turkic (on an Iranian substrate)", branch:"Oghuz Turkic",
  status:"living", langStatus:"widely spoken", lang:"Khorasani Turkic", span:"c. 11th c. – present", since:1500, color:"#A85FA0",
  region:[[38,56.3],[37.9,57.5],[37.6,58.8],[37.2,59.6],[36.6,59.3],[36.6,58],[36.9,56.9],[37.4,56.2]], labelAt:[37.4,57.8],
  lead:"An Oghuz people of the northeastern frontier whose archaic Turkic, shaped between the Turkmen steppe and the Persian towns, kept a voice distinct from Azeri, Anatolian and Turkmen alike.",
  episodes:[{t:"Origins & deep roots",b:["The Turks of Khorasan descend from Oghuz nomads who swept into the northeast under the Seljuqs from the 11th century, settling the uplands of what is now North Khorasan and Razavi Khorasan around Bojnord, Quchan, Shirvan and Dargaz. They share this storied borderland — the Parthian and Sasanian marchland of Abarshahr — with Khorasani Kurds, Persians and Turkmen, long intermarrying with their neighbours."]},{t:"Language & formation",b:["Khorasani Turkic developed in isolation at the meeting point of western Oghuz (Turkmen) and eastern Turkic speech, and so preserves features that set it apart from Azerbaijani, Turkish and Turkmen. It was only through the fieldwork of Gerhard Doerfer and his colleagues, beginning in 1973, that it was scientifically recognised as a distinct branch of Oghuz Turkic.","Speakers are thoroughly bilingual in Persian, the language of literacy, administration and faith, which has deeply coloured their vocabulary."]},{t:"Woven into Iran",b:["Organised into tribes such as the Zafaranlu, Qarachorlu and Qarai, the Khorasani Turks garrisoned Iran's vulnerable northeastern frontier — a role formalised when the Safavids resettled Turkic and Kurdish tribes there to hold the line against Uzbek and Turkmen raids.","They are overwhelmingly Twelver Shia and share fully in the religious and cultural life of greater Khorasan, the province that gave Persian literature Ferdowsi and the shrine city of Mashhad."]},{t:"Today",b:["Several hundred thousand strong, the Khorasani Turks remain concentrated in the towns and pastures of the northeast, bilingual in their Turkic mother tongue and Persian. They are counted as one of Iran's distinct Turkic-speaking communities, firmly rooted in the shared heritage of Khorasan."]}],
  refs:[{label:"Khorasani Turks — Wikipedia",url:"https://en.wikipedia.org/wiki/Khorasani_Turks"},{label:"Khorasani Turkic — Wikipedia",url:"https://en.wikipedia.org/wiki/Khorasani_Turkic"}],
  related:["ppl:persians","ppl:turkmen","ppl:kurds","ppl:azeris"],
  img:{file:"North khorasanTurkic.jpg",alt:"Map of the distribution of Turkic-speaking people in North Khorasan, Iran",credit:"Distribution of Khorasani Turks · Wikimedia Commons"}
 },
 {
  id:"khalaj", name:"Khalaj", nameFa:"خلج", family:"Turkic (on an Iranian substrate)", branch:"Arghu Turkic",
  status:"vulnerable", langStatus:"severely endangered", lang:"Khalaj", span:"c. 10th c. – present", since:1000, color:"#9A6FB0",
  region:[[34.9,49.9],[34.8,50.6],[34.5,50.9],[34.2,50.7],[34.1,50.1],[34.4,49.7],[34.7,49.7]], labelAt:[34.5,50.3],
  lead:"A small people of central Iran whose Persianised speech is a living museum of archaic Turkic, preserving ancient sounds that every other Turkic tongue has lost.",
  episodes:[{t:"Origins & deep roots",b:["The Khalaj are an old Turkic group attested in early Islamic geographies, often identified with the Arghu Turks of the medieval sources. A branch migrated into central Iran, and shortly before the age of Timur settled southwest of Saveh in today's Markazi province — the Khalajestan district south of Tafresh, ringed by the Persian heartland between Qom and Arak."]},{t:"Language & formation",b:["Khalaj is not an Oghuz language at all but the sole survivor of its own Arghu branch of Turkic, and it famously preserves Proto-Turkic features — such as the distinction of long vowels and the old initial *h — that have vanished from Turkish, Azerbaijani and the rest. This archaism, first described scientifically by Gerhard Doerfer, makes it a linguistic treasure out of all proportion to its size.","Centuries among Persian speakers have left the language heavily Persianised in its vocabulary, and nearly all Khalaj today also speak Persian."]},{t:"Woven into Iran",b:["Settled farmers and herders of the central plateau, the Khalaj are Twelver Shia Muslims fully embedded in Iranian provincial life, their villages indistinguishable in faith and custom from their Persian neighbours.","Their very name echoes across Iranian and wider Islamic history — carried eastward by groups linked to the later Khalji dynasties — yet the Markazi community has quietly kept the ancestral tongue alive at home."]},{t:"Today",b:["With perhaps a few tens of thousands of speakers and only a small minority of young parents passing the language on, Khalaj is severely endangered. Documenting and sustaining it has become a priority for linguists, who see in it an irreplaceable window onto the deep past of all Turkic peoples of the Iranian world."]}],
  refs:[{label:"Khalaj language — Wikipedia",url:"https://en.wikipedia.org/wiki/Khalaj_language"},{label:"Khalaj people — Wikipedia",url:"https://en.wikipedia.org/wiki/Khalaj_people"}],
  related:["ppl:persians","ppl:azeris","ppl:central-dialects","ppl:qashqai"]
 },
 {
  id:"afro-iranians", name:"Afro-Iranians", nameFa:"افریقایی‌تبارهای ایرانی", family:"African-descended Iranian community", branch:"Persian-speaking (Bandari)",
  status:"living", langStatus:"Persian-speaking", lang:"Persian (Bandari dialects)", span:"c. 17th c. – present", since:1600, color:"#6A5A4A",
  region:[[30.4,48.9],[29.6,50.8],[27.8,52.6],[26.6,54.6],[25.6,57.8],[25.4,61.1],[26.3,60.8],[27.5,56.6],[29,50.5]], labelAt:[27,55.5],
  lead:"Along Iran's warm southern shore live communities of African descent whose drums, Zar healing rites and surging Bandari music have become the pulse of the whole Gulf coast.",
  episodes:[{t:"Origins & deep roots",b:["Afro-Iranians descend from people carried into Iran across the Indian Ocean over many centuries — many from East Africa, from the coasts of Tanzania, Zanzibar, Ethiopia and beyond — brought as sailors, pearl-divers, soldiers, servants and date-grove workers to the ports of the Persian Gulf and the Makran. A Safavid-era oil painting of a proud young African soldier of Isfahan is a reminder that their presence reaches back deep into Iranian history."]},{t:"Language & formation",b:["Wherever they settled — Hormozgan, Bushehr, the islands, and the Baluch and Sistan littoral — Afro-Iranians took up the language, accent and faith of their region, so that today they are Persian-speaking (in the local Bandari dialects), with some identifying as Baloch or Iranian Arab.","The trade that brought their ancestors was formally banned under the Qajars in the 19th century and slavery abolished in 1929, after which the communities became free inhabitants of the coast."]},{t:"Woven into Iran",b:["Their deepest mark is cultural: the Zar ceremony, a spirit-possession healing rite of East African origin, and above all Bandari — the fast, drum-driven 'music of the ports' — have spread from the southern towns to become beloved across all of Iran.","Fully integrated as Muslims and as Persian speakers, Afro-Iranians are woven into the life of the Gulf coast, their heritage celebrated as one of the vivid threads in the fabric of Iranzamin."]},{t:"Today",b:["Concentrated in the southern provinces yet long a quiet, understudied community, Afro-Iranians today are gaining wider recognition for their distinctive contribution to Iranian music, dance and folk religion, even as they share fully in the language and culture of the lands where they have lived for generations."]}],
  refs:[{label:"Afro-Iranians — Wikipedia",url:"https://en.wikipedia.org/wiki/Afro-Iranians"},{label:"Bandari music — Wikipedia",url:"https://en.wikipedia.org/wiki/Bandari_music"}],
  related:["ppl:persians","ppl:baloch","ppl:khuzestani-arabs","ppl:achomi"],
  img:{file:"Oil painting on canvas. ‘An Afro-Iranian Soldier’, Iran, Isfahan; last quarter of the 17th century.jpg",alt:"Safavid oil painting of a young Afro-Iranian soldier of Isfahan, late 17th century",credit:"An Afro-Iranian Soldier, Safavid Isfahan (The David Collection) · Wikimedia Commons"}
 },
 {
  id:"brahui", name:"Brahui", nameFa:"براهویی", family:"Dravidian (language island)", branch:"Northern Dravidian",
  status:"living", langStatus:"vulnerable", lang:"Brahui", span:"c. 11th c. – present", since:1000, color:"#8A5A6A",
  region:[[27.8,61],[27.6,62.5],[27.9,64],[28.6,65.3],[28.3,66.6],[27.2,66.2],[26.6,64.4],[26.7,62.3],[27.1,61.2]], labelAt:[27.6,63.8],
  lead:"An astonishing island of Dravidian speech more than a thousand miles from South India, tucked among the Baloch of the Iran–Pakistan borderlands.",
  episodes:[{t:"Origins & deep roots",b:["The Brahui are a tribal people of the Baluchestan highlands straddling the Iran–Pakistan frontier, with communities reaching into Iranian Sistan and Baluchestan. Their beginnings are famously obscure: scholars dispute whether they are a remnant of an ancient Dravidian presence that lingered in the northwest while the rest moved south, or relatively later arrivals from the Deccan — in the words of the sources, little is firmly known of their deep past before the 17th-century records of the Khanate of Kalat."]},{t:"Language & formation",b:["Brahui is a Northern Dravidian language — kin to Kurukh and Malto — yet stranded over 1,500 kilometres from its nearest relatives in South India, making it one of the most remarkable language islands on earth. Centuries of contact have layered it thickly with Balochi and Persian loanwords, and nearly all Brahui are bilingual in Balochi.","UNESCO classes the language as vulnerable, its survival resting on everyday use within the tribes."]},{t:"Woven into Iran",b:["Primarily pastoralists, the Brahui have lived intertwined with the Baloch for so long that the two peoples share tribal structure, Sunni Islam and much of daily culture; many Brahui consider themselves part of the wider Baloch world of southeastern Iranzamin.","They rose to political prominence through the Ahmadzai khans of Kalat, whose confederacy dominated Baluchestan — a history binding the Brahui to the shared fate of the Baloch borderlands that span Iran and its eastern neighbours."]},{t:"Today",b:["Most Brahui live on the Pakistani side of the frontier, but their communities extend into Iranian Baluchestan, where they form a small, little-studied minority among the Baloch. Bilingual and closely bound to their Baloch neighbours, they carry on a Dravidian tongue that has endured, against all geographic odds, at the eastern edge of the Iranian world."]}],
  refs:[{label:"Brahui people — Wikipedia",url:"https://en.wikipedia.org/wiki/Brahui_people"},{label:"Brahui language — Wikipedia",url:"https://en.wikipedia.org/wiki/Brahui_language"}],
  related:["ppl:baloch","ppl:persians"],
  img:{file:"Brahui people of Quetta.jpg",alt:"Photograph of Brahui people near Quetta, 1910",credit:"Brahui people near Quetta, 1910 · Wikimedia Commons"}
 },
 {
  id:"gorani", name:"Gorani (Hawrami)", nameFa:"گۆرانی / هەورامی", family:"Iranian", branch:"Northwestern Iranian",
  status:"vulnerable", langStatus:"definitely endangered", lang:"Gorani (Hawrami, Bajalani, Sarli)", span:"antiquity – present", since:-500, color:"#C9793C",
  region:[[35.9,46],[35.6,46.2],[35.2,46.3],[34.9,46.1],[34.6,45.9],[34.8,45.6],[35.2,45.5],[35.6,45.7],[35.9,45.9]], labelAt:[35.3,45.9],
  lead:"The old literary tongue of the terraced Hawraman valleys — once the courtly koiné of Kurdistan and still the sacred language of the Yarsan, preserving a stratum of Iranian speech older than its Kurdish neighbours.",
  episodes:[{t:"Origins & deep roots",b:["Gorani (Gurani) is a cluster of closely related Northwestern Iranian dialects — Hawrami (Hewrami/Avromani), Bajalani and Sarli — spoken in pockets straddling the Iran–Iraq frontier, with its heartland in the dramatic terraced valleys of Hawraman (Uraman) that climb the Zagros between Iran's Kurdistan and Kermanshah provinces.","Though long spoken among and alongside Kurdish communities, Gorani stands somewhat apart within Northwestern Iranian: it preserves archaic features — including, in Hawrami, grammatical gender and case, which the other Gorani dialects have lost — that align it with the conservative Zaza–Gorani stratum rather than with the Kurdish dialects that surround it."]},{t:"Language & formation",b:["For centuries Hawrami was far more than a village speech: it served as the traditional literary language and koiné of the Kurdish principality of Ardalan, the prestige vehicle in which generations of poets wrote. This gave Gorani a written tradition out of all proportion to its number of speakers.","Its deepest role is sacred. Gorani is the first language of the scriptures of the Yarsan (Ahl-e Haqq), whose hymns and holy texts enshrine the tongue as a vessel of religious memory — one reason an otherwise small language has carried its older Iranian forms down the centuries."]},{t:"Woven into Iran",b:["The Hawraman cultural landscape, with its stacked stone villages such as Palangan and Uraman Takht, is inscribed on UNESCO's World Heritage List — a shared Iranian patrimony whose rhythms of terrace farming and seasonal pilgrimage are inseparable from the Gorani language that names its paths, seasons and shrines."]},{t:"Today",b:["UNESCO classifies Gorani (Hawrami) as definitely endangered. Perhaps a few hundred thousand people speak the Gorani varieties in total, but numbers are falling as migration to cities like Sanandaj and Erbil and the pull of larger languages erode daily use — making its liturgical and literary heritage all the more precious to preserve."]}],
  refs:[{label:"Wikipedia — Gorani language",url:"https://en.wikipedia.org/wiki/Gorani_language"},{label:"Wikipedia — Hawraman",url:"https://en.wikipedia.org/wiki/Hawraman"}],
  related:["ppl:kurds","ppl:laki","ppl:persians","ppl:parthians"],
  img:{file:"A traditional Hawrami village, Kurdistan.jpg",alt:"Terraced stone village in the Hawraman valleys, Kurdistan",credit:"Hawraman, Iranian Kurdistan · Wikimedia Commons"}
 },
 {
  id:"laki", name:"Laki", nameFa:"لەکی / لکی", family:"Iranian", branch:"Northwestern Iranian",
  status:"living", langStatus:"vulnerable", lang:"Laki", span:"antiquity – present", since:-500, color:"#A86A3E",
  region:[[34.6,46.7],[34.3,47.3],[33.9,48],[33.5,48.3],[33.2,47.9],[33.5,47.2],[33.9,46.8],[34.3,46.6]], labelAt:[33.9,47.4],
  lead:"The hinge between Kurdish and Luri — a Northwestern Iranian speech of the Lorestan highlands that carries features of both its great neighbours while keeping an archaic character of its own.",
  episodes:[{t:"Origins & deep roots",b:["Laki is spoken across a swathe of the western Zagros — northern Lorestan, southern Kermanshah, parts of Ilam and Hamadan — where the Kurdish and Luri worlds meet. Its speakers, the Lak tribes, have inhabited these mountains since remote antiquity, and the language itself belongs to the Northwestern Iranian branch.","Scholars often describe Laki as transitional: structurally Northwestern Iranian and close to Southern Kurdish, yet sharing much vocabulary and social life with neighbouring Luri, so that it has been claimed by both camps and classed as a distinct variety by others."]},{t:"Language & formation",b:["Caught between larger relatives, Laki preserves conservative features — notably remnants of ergative past-tense construction typical of the older Northwestern Iranian stratum — that Persian and the Luri dialects have largely shed. This makes it a valuable witness to an earlier stage of western Iranian speech.","A written literary tradition in Laki is recent and modest; the language has lived above all in oral poetry, lament and tribal memory rather than on the page."]},{t:"Woven into Iran",b:["The Lak tribes are an old thread of the Zagros tapestry alongside the Lurs and Kurds, their pastoral and tribal culture — migrations, music and oral epic — part of the shared highland civilisation of western Iran. Laki identity has long sat comfortably within the wider Iranian and Zagros world rather than apart from it."]},{t:"Today",b:["Several hundred thousand people — on the order of two-thirds of a million — still speak Laki, giving it more vitality than many tongues in this atlas. Yet, like all of Iran's regional languages, it is under steady pressure from Persian in schooling and the cities, and its transmission to the young is counted vulnerable."]}],
  refs:[{label:"Wikipedia — Laki language",url:"https://en.wikipedia.org/wiki/Laki_language"},{label:"Wikipedia — Lurs",url:"https://en.wikipedia.org/wiki/Lurs"}],
  related:["ppl:kurds","ppl:lurs","ppl:gorani","ppl:persians"],
  img:{file:"Oshtoran kuhj.jpg",alt:"Oshtorankuh massif in the Zagros of Lorestan, the Laki homeland",credit:"Oshtorankuh, Lorestan · Wikimedia Commons"}
 },
 {
  id:"tati", name:"Tati", nameFa:"تاتی", family:"Iranian", branch:"Northwestern Iranian",
  status:"vulnerable", langStatus:"definitely endangered", lang:"Tati (dialect continuum)", span:"antiquity – present", since:-500, color:"#5BA06C",
  region:[[38.4,47.6],[37.8,48.5],[37.2,49.2],[36.5,49.5],[36.2,49.9],[36.1,49.1],[36.4,48.4],[37,47.8],[37.7,47.4]], labelAt:[37.2,48.6],
  lead:"Often seen as the scattered, living remnant of Old Azari — the Iranian language that filled Azerbaijan before Turkic, surviving today in mountain pockets as a quiet proof of the plateau's older Iranian speech.",
  episodes:[{t:"Origins & deep roots",b:["Tati is not one language but a Northwestern Iranian dialect continuum, spoken in sparsely scattered pockets across Iranian Azerbaijan, Qazvin, Zanjan, Alborz, Markazi and down the southern Caspian slope. Its many varieties — Takestani, Harzandi, Kho'ini, Vafsi and others — can differ sharply from valley to valley.","Crucially, many scholars regard these dialects as the living continuation of Old Azari (Āzari), the pre-Turkic Iranian language, often thought to descend from Median speech, that was spoken across Azerbaijan until the region's gradual Turkification from the Seljuq period onward; others, following Henning, suspect that some of them arrived later from elsewhere in Iran."]},{t:"Language & formation",b:["Within Northwestern Iranian, Tati belongs with Talysh and the Caspian tongues in the 'Adharic' group, retaining archaic features — grammatical gender in some varieties, older case and verb forms — that mark it as a conservative branch of the family.","Where medieval geographers once reported an Iranian 'Azari' spoken in Tabriz and across the province, the Tati dialects are what remain: isolated islands of the old speech that the Turkic language tide washed around but did not wholly submerge."]},{t:"Woven into Iran",b:["Tati is the quiet philological key to one of the plateau's great continuities — the argument, set out by Kasravi and developed by later scholars such as Henning, that Azerbaijan was an Iranian-speaking land long before it was Turkic-speaking. The Tati villages carry that memory in everyday words."]},{t:"Today",b:["UNESCO classifies Tati as definitely endangered. Spread thin and under overwhelming pressure from Azerbaijani Turkic and Persian, many of its dialects are spoken only by older generations in a handful of villages, and some have already fallen silent — making each surviving variety an irreplaceable witness to Iran's older linguistic map."]}],
  refs:[{label:"Wikipedia — Tati language (Iran)",url:"https://en.wikipedia.org/wiki/Tati_language_(Iran)"},{label:"Wikipedia — Old Azeri language",url:"https://en.wikipedia.org/wiki/Old_Azeri_language"}],
  related:["ppl:talysh","ppl:azeris","ppl:medes","ppl:caspian"],
  img:{file:"Takestan.jpg",alt:"Takestan in Qazvin province, a core Tati-speaking town",credit:"Takestan, Qazvin · Wikimedia Commons"}
 },
 {
  id:"semnani", name:"Semnani group", nameFa:"سمنانی", family:"Iranian", branch:"Northwestern Iranian",
  status:"vulnerable", langStatus:"definitely endangered", lang:"Semnani, Sorkhei, Lasgerdi, Sangsari, Aftari", span:"antiquity – present", since:-500, color:"#7FA03C",
  region:[[35.9,53.1],[35.8,53.4],[35.7,53.7],[35.55,53.5],[35.45,53.3],[35.5,53],[35.6,52.8],[35.75,52.9]], labelAt:[35.65,53.3],
  lead:"A tight knot of Northwestern Iranian dialects clinging to the southern Alborz foothills around Semnan — each town with its own tongue, together a rare survival of old Iranian speech east of the capital.",
  episodes:[{t:"Origins & deep roots",b:["The Semnani group is a compact family of Northwestern Iranian dialects on the southern slope of the Alborz, where the mountains meet the central desert. Within a small radius each settlement keeps its own variety: Semnani in the provincial capital, Sorkhei in Sorkheh, Lasgerdi in Lasgerd, Sangsari in Sangsar (Mehdishahr) and Aftari in Aftar.","Though surrounded today by Persian, these dialects preserve clear Northwestern Iranian features and echoes of the older Median and Parthian speech of the region, standing apart from the Southwestern Persian of the plains below."]},{t:"Language & formation",b:["The varieties are close kin yet mutually distinct, and several — Sangsari above all, with its pastoral, transhumant community — retain conservative grammar, including traces of gender and old case marking, that place them among the more archaic survivals of Northwestern Iranian.","Historically unwritten, the Semnani dialects lived as the intimate speech of home, pasture and bazaar, their survival owed to the relative isolation of these Alborz-edge towns rather than to any literary tradition."]},{t:"Woven into Iran",b:["These tongues tie Semnan to the deep Iranian past of the Alborz corridor — the old road between the plateau and the Caspian — and show how, even in the shadow of Tehran, pockets of pre-Persian Iranian speech endured into modern times as part of the plateau's living mosaic."]},{t:"Today",b:["UNESCO classifies Semnani as definitely endangered, and its smaller sisters are frailer still. With Persian dominant in schooling, media and daily town life, transmission to children has thinned dramatically, and the more isolated varieties survive mainly among the old — a cluster of distinct Iranian voices now at real risk of falling silent."]}],
  refs:[{label:"Wikipedia — Semnani language",url:"https://en.wikipedia.org/wiki/Semnani_language"},{label:"Wikipedia — Semnan Province",url:"https://en.wikipedia.org/wiki/Semnan_Province"}],
  related:["ppl:caspian","ppl:central-dialects","ppl:parthians","ppl:medes"],
  img:{file:"ارتفاعات شهمیرزاد.jpg",alt:"Heights above Shahmirzad on the southern Alborz slope, Semnan province",credit:"Shahmirzad, Semnan · Wikimedia Commons"}
 },
 {
  id:"central-dialects", name:"Central Plateau dialects", nameFa:"گویش‌های مرکزی ایران", family:"Iranian", branch:"Northwestern/Central Iranian",
  status:"vulnerable", langStatus:"endangered (many shifting to Persian)", lang:"Naini, Natanzi, Khunsari, Khuri, Abyanaki, Sivandi, Vafsi, Gazi, Zoroastrian Dari (Behdinani)", span:"antiquity – present", since:-500, color:"#9BA84C",
  region:[[34.3,50],[33.9,51.4],[33.2,52.6],[32.3,53.4],[31,54.3],[30,53.2],[30.6,52.1],[31.9,51.4],[33.2,50.6]], labelAt:[32.6,52.4],
  lead:"An archipelago of old Iranian dialects surviving in the oasis villages of the central plateau — from red-ochre Abyaneh to the Zoroastrian quarters of Yazd — each a conservative island in a Persian-speaking sea.",
  episodes:[{t:"Origins & deep roots",b:["The Central Plateau (Central Iranian) dialects are a scattered cluster of Northwestern-affiliated tongues spoken in the oasis villages of the Iranian interior — around Isfahan, Kashan, Natanz, Khansar, Nain, the Khur desert, Yazd and Kerman, and as far south as Sivand near Shiraz. Varieties include Naini, Natanzi, Khunsari, Khuri, Abyanaki, Sivandi, Vafsi and Gazi.","Though they sit deep inside the Persian-speaking plateau, these dialects are not descended from Persian: they continue an older, largely Northwestern Iranian stratum that the spread of Persian flowed around, leaving them stranded in the hills and desert margins."]},{t:"Language & formation",b:["A hallmark of the group is its conservatism — many varieties still mark grammatical gender and preserve old case and verb forms long lost in Persian, making them prized evidence for reconstructing earlier stages of Iranian.","The most storied member is the Zoroastrian Dari (Behdināni) of Yazd and Kerman — the distinct community dialect in which Iran's Zoroastrians kept a private Iranian speech alive through centuries, a living link back to the pre-Islamic religious world of the plateau."]},{t:"Woven into Iran",b:["These dialects are the quiet undertone of some of Iran's most iconic places — the red mud terraces of Abyaneh beneath Mount Karkas, the desert oases of the Dasht-e Kavir rim, the ancient Zoroastrian neighbourhoods of Yazd. They show the plateau's Iranian-ness running far deeper and older than the single polished layer of standard Persian."]},{t:"Today",b:["Across the cluster the pattern is the same: the dialects are giving way to Persian among the young, and most are now endangered, several already moribund in all but a few households. Taken together they form one of the richest — and most threatened — reservoirs of archaic Iranian speech still spoken anywhere on the plateau."]}],
  refs:[{label:"Wikipedia — Central Iranian languages",url:"https://en.wikipedia.org/wiki/Central_Iranian_languages"},{label:"Wikipedia — Abyaneh",url:"https://en.wikipedia.org/wiki/Abyaneh"}],
  related:["ppl:persians","ppl:semnani","ppl:medes","ppl:parthians"],
  img:{file:"Abyaneh, Irán, 2016-09-19, DD 13-15 PAN.jpg",alt:"The red-ochre village of Abyaneh beneath the Karkas Mountains, Isfahan province",credit:"Abyaneh, Isfahan · Wikimedia Commons"}
 },
 {
  id:"achomi", name:"Achomi (Larestani)", nameFa:"اچمی / لارستانی (خودمونی)", family:"Southwestern Iranian", branch:"Southwestern Iranian",
  status:"vulnerable", langStatus:"definitely endangered (UNESCO)", lang:"Achomi (Khodmooni / Larestani), descended from Middle Persian", span:"antiquity – present", since:-200, color:"#2E86A0",
  region:[[28.9,53.6],[28.5,54.4],[28,54.6],[27.4,54.3],[27.2,53.6],[27.6,53],[28.3,52.9],[28.8,53.1]], labelAt:[27.68,54.33],
  lead:"In the stone towns of Larestan an old Persian voice lingers: Achomi, a living heir of Sassanid Middle Persian, carried today from Gerash and Evaz to the harbours of the Gulf.",
  episodes:[{t:"Origins & deep roots",b:["The Achomi, who call their own speech Khodmooni ('our own'), are long rooted in Larestan and the arid uplands of southern Fars and western Hormozgan. Their homeland—Lar, Gerash, Evaz, Khonj, Bastak—sat astride the caravan and sea routes linking the Iranian interior to the Persian Gulf, giving the region a distinctive, deeply Iranian character since antiquity."]},{t:"Language & formation",b:["Linguists class Achomi among the Southwestern Iranian languages and regard it as a direct descendant of Sassanid-era Middle Persian (Parsig), making it a close cousin—rather than a dialect—of New Persian. It preserves archaic grammar and vocabulary in several local forms: Lari, Evazi, Khonji, Gerashi, Bastaki and others.","UNESCO lists it among the world's endangered languages; recent estimates count on the order of a hundred thousand or more speakers, under pressure from Persian in schooling and media."]},{t:"Woven into Iran",b:["Achomi speakers have long been Persian-literate Muslims fully woven into Fars and Hormozgan life, famed as merchants whose trading networks reach across the Gulf to the UAE, Bahrain and Kuwait, where emigrant 'Ajam' communities keep the language alive abroad while remaining tied to their home towns."]},{t:"Today",b:["Today Achomi survives in daily speech, poetry and song across Larestan and its diaspora, celebrated as a living link to pre-Islamic Persian. Local associations and online media now document its dialects and work to pass this Southwestern Iranian heritage to a younger generation."]}],
  refs:[{label:"Achomi language — Wikipedia",url:"https://en.wikipedia.org/wiki/Achomi_language"},{label:"Larestan region — Wikipedia",url:"https://en.wikipedia.org/wiki/Larestan_region"}],
  related:["ppl:persians","ppl:middle-persian","ppl:khuzestani-arabs"],
  img:{file:"Lar old town panorama.jpg",alt:"Panorama of the old town of Lar in Larestan, southern Fars",credit:"Lar old town, Larestan · Wikimedia Commons"}
 },
 {
  id:"georgians", name:"Fereydan (Iranian) Georgians", nameFa:"گرجی‌های فریدن", family:"Kartvelian", branch:"Georgian",
  status:"living", langStatus:"the only Georgian-speaking enclave in Iran", lang:"Fereydani Georgian (an eastern dialect of Georgian)", span:"1614 – present", since:1614, color:"#3F6FA0",
  region:[[33.1,49.95],[33.05,50.35],[32.9,50.55],[32.7,50.5],[32.62,50.2],[32.75,49.95],[32.95,49.85]], labelAt:[32.94,50.12],
  lead:"High in the Zagros west of Isfahan, the town of Fereydunshahr still speaks Georgian—a four-century-old Kartvelian island planted by Shah Abbas and never dissolved.",
  episodes:[{t:"Origins & deep roots",b:["Iran's Georgians descend from Kartvelian communities of the South Caucasus, a land bound to the Iranian world since Achaemenid and Sasanian times. Their presence in central Iran begins with the Safavid wars in the Caucasus, when Georgians were resettled into the heart of the empire in great numbers (contemporary chroniclers give 130,000 to 200,000)."]},{t:"Language & formation",b:["Around 1614, during his campaigns in Kakheti, Shah Abbas I relocated Georgian populations to several regions of Iran, including the mountain district of Fereydan west of Isfahan. There, in and around Fereydunshahr (historically Afus), they retained their Kartvelian speech.","The resulting Fereydani Georgian is an eastern dialect of Georgian, written today in the Georgian script and distinct from the Persian spoken all around it—the only place in Iran where Georgian survives as a community language."]},{t:"Woven into Iran",b:["Over four centuries the Fereydan Georgians became Shia Muslims and thoroughly Iranian in dress, cuisine and loyalty, while uniquely keeping their ancestral tongue. They are remembered in Iran as skilled farmers and soldiers and maintain warm cultural ties with the Republic of Georgia."]},{t:"Today",b:["Fereydunshahr and nearby villages remain a living Georgian enclave where elders and many young people still speak Georgian at home. Bilingual signage, Georgian-language teaching initiatives and exchanges with Georgia help sustain this small but resilient Kartvelian community inside Isfahan province."]}],
  refs:[{label:"Georgians in Iran — Wikipedia",url:"https://en.wikipedia.org/wiki/Georgians_in_Iran"},{label:"Fereydunshahr — Wikipedia",url:"https://en.wikipedia.org/wiki/Fereydunshahr"}],
  related:["ppl:persians","ppl:circassians","ppl:armenians","dyn:safavid"],
  img:{file:"Fereydunshahr.jpg",alt:"View of Fereydunshahr, the Georgian-speaking town in western Isfahan province",credit:"Fereydunshahr, Isfahan · Wikimedia Commons"}
 },
 {
  id:"circassians", name:"Circassians in Iran", nameFa:"چرکس‌های ایران", family:"Northwest Caucasian", branch:"Circassian",
  status:"historical", langStatus:"language lost in Iran; community assimilated", lang:"formerly Circassian (Adyghe–Kabardian), now no longer spoken in Iran", span:"c. 16th c. – present (assimilated)", since:1550, color:"#5A7FA8",
  region:[[30.45,52.3],[30.35,52.7],[30.15,52.85],[29.95,52.7],[29.95,52.35],[30.15,52.2],[30.35,52.2]], labelAt:[30.22,52.52],
  lead:"Once a powerful presence at the Safavid court, Iran's Circassians—Caucasian warriors, wives and administrators—melted so fully into Persian society that their language has vanished, their memory woven into the dynasty itself.",
  episodes:[{t:"Origins & deep roots",b:["The Circassians are a Northwest Caucasian people of the northwestern Caucasus. From the sixteenth century, Safavid campaigns and the Caucasian slave trade brought large numbers of Circassians—alongside Georgians and Armenians—into Iran, where they were resettled across Fars, Gilan, Mazandaran and the capital region."]},{t:"Language & formation",b:["In Iran the Circassians spoke Adyghe–Kabardian, a Northwest Caucasian language unrelated to Persian. Concentrated in settlements such as Aspas in Fars and in northern provinces, they at first retained their speech and customs within their new Iranian surroundings.","Isolated from the Caucasus and intermarrying with the surrounding population, these communities gradually shifted to Persian, and the Circassian language died out in Iran, surviving only in place-names and family memory."]},{t:"Woven into Iran",b:["Circassians rose to the heart of the Safavid state as ghulams (royal slave-soldiers), harem consorts, mothers of shahs, generals and provincial governors, becoming a key pillar of the empire alongside the old Turkic and Persian elites. Several queens and influential courtiers of the period were of Circassian origin."]},{t:"Legacy",b:["Though their distinct language and identity have dissolved into the wider Iranian nation, the Circassians left a lasting imprint on Safavid politics and bloodlines, and on villages like Aspas whose names still recall their Caucasian founders—an enduring strand of the Caucasus woven into Iran's history."]}],
  refs:[{label:"Circassians in Iran — Wikipedia",url:"https://en.wikipedia.org/wiki/Circassians_in_Iran"},{label:"Georgians in Iran — Wikipedia",url:"https://en.wikipedia.org/wiki/Georgians_in_Iran"}],
  related:["ppl:georgians","ppl:persians","ppl:armenians","dyn:safavid"]
 },
 {
  id:"jews", name:"Iranian (Persian) Jews", nameFa:"یهودیان ایران", family:"Iranian (Judeo-Iranian) / Hebrew liturgy", branch:"Judeo-Iranian",
  status:"living", langStatus:"living but greatly reduced by emigration", lang:"Judeo-Iranian dialects (Judeo-Persian & local Jewish dialects), Hebrew liturgy", span:"c. 539 BCE – present", since:-539, color:"#7A6FA8",
  region:[[34.9,48.4],[34.7,51.5],[33.3,52],[32,52.2],[29.7,52.6],[29.8,51.8],[32.3,48.8],[34.2,47.9]], labelAt:[34.8,48.52],
  lead:"Since at least the days when Cyrus freed the exiles of Babylon — and perhaps since Assyrian deportations two centuries earlier — Jews have lived in Iran, praying in Hebrew, speaking Judeo-Persian, and tending the tomb of Esther and Mordechai at Hamadan.",
  episodes:[{t:"Origins & deep roots",b:["The Jews of Iran form one of the oldest continuous Jewish communities on earth, traditionally dated to the Achaemenid era after the decree of c. 538 BCE ascribed to Cyrus the Great allowed the Babylonian exiles to return and settle freely across the empire; some historians trace Jewish settlement in Iran back to the Assyrian deportations of the 8th century BCE. The biblical books of Esther and Daniel are set in this Persian world.","Hamadan, ancient Ecbatana, preserves the revered shrine traditionally identified as the Tomb of Esther and Mordechai, long a pilgrimage focus for Iranian Jews."]},{t:"Language & formation",b:["Alongside Hebrew as their sacred and liturgical language, Iranian Jews developed Judeo-Iranian vernaculars—most broadly Judeo-Persian, plus distinctive Jewish dialects of cities such as Isfahan, Hamadan, Yazd and Kashan, written in Hebrew script and preserving archaic Iranian features."]},{t:"Woven into Iran",b:["For over two millennia Iranian Jews were part of the fabric of cities across the plateau—as physicians, musicians, poets, goldsmiths, merchants and dyers—contributing a rich Judeo-Persian literature while sharing in the broader Persian cultural world of language, poetry and festival."]},{t:"Today",b:["Emigration in the twentieth century, especially after 1979, greatly reduced the community, yet Iran still hosts one of the largest Jewish populations in Southwest Asia outside Israel. Synagogues, schools and the Hamadan shrine remain active, and Judeo-Persian heritage endures both in Iran and in its worldwide diaspora."]}],
  refs:[{label:"Persian Jews — Wikipedia",url:"https://en.wikipedia.org/wiki/Persian_Jews"},{label:"History of the Jews in Iran — Wikipedia",url:"https://en.wikipedia.org/wiki/History_of_the_Jews_in_Iran"}],
  related:["ppl:persians","ppl:assyrians","ppl:armenians","dyn:achaemenid"],
  img:{file:"Tomb of Esther and Mordechai.jpg",alt:"The Tomb of Esther and Mordechai in Hamadan, a shrine of Iranian Jews",credit:"Tomb of Esther and Mordechai, Hamadan · Wikimedia Commons"}
 },
 {
  id:"mandaeans", name:"Mandaeans (Sabians of Khuzestan)", nameFa:"مندائیان (صابئین خوزستان)", family:"Semitic", branch:"Neo-Mandaic",
  status:"vulnerable", langStatus:"endangered; Neo-Mandaic spoken by a few hundred at most, perhaps only 100–200", lang:"Neo-Mandaic (Eastern Aramaic); classical Mandaic liturgy", span:"antiquity – present", since:-100, color:"#6AAAB5",
  region:[[32.4,48.35],[32.4,48.75],[32.1,48.9],[31.6,48.9],[31.25,48.65],[31.45,48.3],[31.9,48.25]], labelAt:[31.32,48.68],
  lead:"On the banks of the Karun at Ahvaz, white-robed Mandaeans still wade into flowing water for baptism—the world's last living Gnostics, keepers of an Aramaic faith older than Islam.",
  episodes:[{t:"Origins & deep roots",b:["The Mandaeans, known in Iran as the Sabians (Sabe'in) of Khuzestan, are an ancient Gnostic community whose roots reach back two thousand years to the Aramaic-speaking milieu of Mesopotamia. Revering John the Baptist, they are the only Gnostic religion to survive unbroken from antiquity.","In Iran they settled along the lower rivers of Khuzestan—the Karun, Dez and Karkheh—whose running water is essential to their rites."]},{t:"Language & formation",b:["Their sacred scriptures are written in classical Mandaic, an Eastern Aramaic language with its own distinctive script. The spoken descendant, Neo-Mandaic, survives chiefly among the Mandaeans of Ahvaz and among emigrants abroad.","Today Neo-Mandaic is severely endangered, spoken as a first language by only a few hundred people, possibly as few as 100–200, making the Mandaean community a precious reservoir of living Aramaic."]},{t:"Woven into Iran",b:["For centuries Mandaeans have been part of Khuzestan's life, renowned as master goldsmiths and silversmiths whose craftsmanship is prized across Iran, and recognized as a distinct religious community with their own clergy, calendar and baptismal rituals performed in the region's rivers."]},{t:"Today",b:["War, displacement and emigration have thinned the community, with many moving to Tehran, Karaj and abroad, yet Mandaean priests still conduct masbuta (baptism) on the Karun at Ahvaz. Efforts to document Neo-Mandaic and sustain the faith aim to keep this unique Khuzestani heritage alive."]}],
  refs:[{label:"Mandaeans — Wikipedia",url:"https://en.wikipedia.org/wiki/Mandaeans"},{label:"Neo-Mandaic — Wikipedia",url:"https://en.wikipedia.org/wiki/Neo-Mandaic"}],
  related:["ppl:khuzestani-arabs","ppl:assyrians","ppl:persians","ppl:elamites"],
  img:{file:"Mandaean baptism ritual in the Karun River (2).jpg",alt:"Mandaean baptism (masbuta) ritual in the Karun River at Ahvaz, Khuzestan",credit:"Mandaean baptism on the Karun, Ahvaz · Wikimedia Commons"}
 },
 {
  id:"bactrian", name:"Bactrian", nameFa:"باختری", family:"Iranian", branch:"Eastern Iranian (Middle Iranian)",
  status:"extinct-language", langStatus:"extinct", lang:"Bactrian", span:"c. 300 BCE – 900 CE", since:-300, color:"#B08A3A",
  region:[[37.6,66],[37.9,67.5],[37.2,68.8],[36.7,69.6],[36,69.2],[35.7,67.8],[36.2,66.6],[36.9,65.8]], labelAt:[36.75,67.4],
  lead:"The only Iranian language ever written in Greek letters, spoken around Balkh on the upper Oxus and raised to an imperial tongue by the Kushans.",
  episodes:[{t:"Origins & deep roots",b:["Bactrian was an Eastern Iranian language native to Bactria, the ancient land south of the Oxus (Amu Darya) and north of the Hindu Kush, centred on Balkh in what is now northern Afghanistan. It belonged to the same Middle Iranian world as Sogdian and Khwarezmian, sharing with them the deep Iranian inheritance that also reaches back to Avestan — the sacred language whose geography tradition locates in these north-eastern lands.","After Alexander's conquest in the late 4th century BCE and the Greco-Bactrian kingdoms that followed, Greek served as the language of administration for two centuries, leaving a cultural imprint that would shape how Bactrian was eventually written down."]},{t:"Language & formation",b:["Bactrian is the only Iranian language written with the Greek alphabet, adapted with the extra letter sho (Ϸ) to spell a sound Greek lacked. Under the Kushan Empire it rose from a local vernacular to a chancery language: the Rabatak inscription, discovered in 1993, records that King Kanishka set aside Greek (the 'Ionian' tongue) and adopted Bactrian, which he called the 'Arya language' — an explicit statement of Iranian self-identity."]},{t:"Woven into Iran",b:["As the lingua franca of the Kushan realm and later Hephthalite Bactria, Bactrian tied the eastern Iranian highlands into the wider Iranian cultural sphere, exchanging administrative and religious vocabulary with Sogdian, Middle Persian and Sanskrit. A large corpus of Bactrian documents — contracts, letters and legal deeds — shows a thoroughly Iranian society of the Oxus functioning for centuries."]},{t:"Legacy",b:["Official use of Bactrian faded after the Umayyad conquest, and the last written traces date to around the 9th century, when Persian and Arabic replaced it. Its vocabulary and sound-changes survive as a substrate in the region, and Bactrian stands today as a key witness to the Iranian heritage of Afghanistan, preserved in inscriptions, coins, seals and manuscripts."]}],
  refs:[{label:"Bactrian language — Wikipedia",url:"https://en.wikipedia.org/wiki/Bactrian_language"},{label:"Bactria — Wikipedia",url:"https://en.wikipedia.org/wiki/Bactria"}],
  related:["ppl:sogdians","ppl:khwarezmian","ppl:pashtuns","ppl:avestan"],
  img:{file:"Surkh Kotal inscription.jpg",alt:"Ancient Bactrian inscription in Greek script from Surkh Kotal, Afghanistan (2nd century CE)",credit:"Surkh Kotal Bactrian inscription · Wikimedia Commons"}
 },
 {
  id:"khwarezmian", name:"Khwarezmian", nameFa:"خوارزمی", family:"Iranian", branch:"Eastern Iranian (Middle Iranian)",
  status:"extinct-language", langStatus:"extinct", lang:"Khwarezmian (Chorasmian)", span:"c. 500 BCE – 1200s CE", since:-500, color:"#8A7A2E",
  region:[[42.6,59],[42.8,60.3],[42.2,61.2],[41.4,61],[40.9,60.2],[41.1,59.2],[41.8,58.7]], labelAt:[41.9,60.1],
  lead:"The Iranian tongue of Khwarezm on the lower Amu Darya, sister to Sogdian, preserved by scholars like al-Biruni before Persian and Turkic absorbed it.",
  episodes:[{t:"Origins & deep roots",b:["Khwarezmian (Chorasmian) was an Eastern Iranian language spoken in Khwarezm, the fertile delta where the Amu Darya (Oxus) spreads toward the Aral Sea, around the oasis cities of Khiva and Urgench. It belonged to the Sogdo-Bactrian group of Eastern Iranian and was especially close to Sogdian, sharing with it a common north-eastern Iranian ancestry rooted in the same world as Avestan.","Khwarezm was one of the oldest irrigated Iranian civilisations of Central Asia, its monumental citadels such as Toprak-Kala testifying to a wealthy, literate society long before the Islamic era."]},{t:"Language & formation",b:["Pre-Islamic Khwarezmian was written in a script derived, like Sogdian and Pahlavi, from Imperial Aramaic, complete with Aramaic logograms; the earliest examples date to around the 2nd century CE. After the coming of Islam the language was recorded in an adapted Perso-Arabic alphabet, and much of what survives comes through the great Khwarezmian scholars al-Biruni and al-Zamakhshari, who glossed Arabic and Persian works with their native Iranian words."]},{t:"Woven into Iran",b:["Khwarezm sat on the trade and scholarly networks linking the Iranian plateau to the steppe, and its language absorbed and transmitted vocabulary across the Iranian family. Even as Persian became the prestige language of letters and administration, Khwarezmian remained a living spoken Iranian tongue that anchored the oasis firmly within the shared Iranian cultural world."]},{t:"Legacy",b:["Written sources show Khwarezmian still in use into the 13th century, after which it was gradually replaced by Persian and local Turkic dialects. Though no longer spoken, it survives in glossaries, legal and astronomical texts, and loanwords, and remains a prized witness to the Eastern Iranian speech of the Oxus delta and its kinship with Sogdian and Bactrian."]}],
  refs:[{label:"Khwarezmian language — Wikipedia",url:"https://en.wikipedia.org/wiki/Khwarezmian_language"},{label:"Khwarezm — Wikipedia",url:"https://en.wikipedia.org/wiki/Khwarazm"}],
  related:["ppl:sogdians","ppl:bactrian","ppl:yaghnobi","ppl:avestan"],
  img:{file:"Ruins of Toprak-Kala.jpg",alt:"Ruins of the ancient Khwarezmian royal citadel of Toprak-Kala on the lower Amu Darya",credit:"Toprak-Kala, ancient Khwarezm · Wikimedia Commons"}
 },
 {
  id:"yaghnobi", name:"Yaghnobi", nameFa:"یغنابی", family:"Iranian", branch:"Eastern Iranian",
  status:"vulnerable", langStatus:"definitely endangered; last descendant of Sogdian", lang:"Yaghnobi (Neo-Sogdian)", span:"antiquity (as Sogdian) – present", since:-500, color:"#C0902E",
  region:[[39.3,68.5],[39.35,69.1],[39.2,69.5],[39,69.4],[38.9,68.9],[39.05,68.5]], labelAt:[39.15,69],
  lead:"A few thousand mountain people of the upper Zarafshan who still speak the last living descendant of Sogdian, the old lingua franca of the Silk Road.",
  episodes:[{t:"Origins & deep roots",b:["The Yaghnobis are the descendants of the Sogdians, the Eastern Iranian people whose merchants and caravans once made Sogdian the common tongue of the Silk Road across Central Asia. When Sogdian faded elsewhere under Persian and Turkic, it survived in the remote upper valley of the Yaghnob river, a tributary of the Zarafshan in the mountains of Tajikistan.","Because their speech descends from a dialect of medieval Sogdian, the Yaghnobi language is sometimes called Neo-Sogdian — a living link to the Eastern Iranian world of late antiquity."]},{t:"Language & formation",b:["Yaghnobi is an Eastern Iranian language, the only living descendant of a Sogdian dialect still spoken today, with roughly 12,500 speakers. Isolated in high valleys, it preserved archaic Iranian features lost in neighbouring Tajik Persian, making it a treasured witness to the sound and grammar of the old Sogdian tongue."]},{t:"Woven into Iran",b:["The Yaghnobis have long lived alongside Persian-speaking Tajiks, bilingual in Tajik while keeping their own Iranian speech for home and community. In the 1970s many were forcibly resettled from the Yaghnob valley to the Zafarobod steppe for cotton labour; some families returned in the 1990s, and the two settlements remain the core of the Yaghnobi world, bound into the wider Iranian heritage of Tajikistan."]},{t:"Today",b:["UNESCO classifies Yaghnobi as 'definitely endangered'. Since the 2000s state support for Yaghnobi schoolbooks and teaching has largely lapsed, yet community vitality remains comparatively strong. Activists and scholars increasingly celebrate the Yaghnobis as the living heirs of Sogdian, a unique thread of the Eastern Iranian family still woven into the present."]}],
  refs:[{label:"Yaghnobi language — Wikipedia",url:"https://en.wikipedia.org/wiki/Yaghnobi_language"},{label:"Yaghnobis — Wikipedia",url:"https://en.wikipedia.org/wiki/Yaghnobis"}],
  related:["ppl:sogdians","ppl:khwarezmian","ppl:bactrian","ppl:pamiris"],
  img:{file:"Долина Ягноб Таджикистан.jpg",alt:"High-mountain landscape of the Yaghnob valley, Sughd Region, Tajikistan",credit:"Yaghnob valley, Tajikistan · Wikimedia Commons"}
 },
 {
  id:"pashtuns", name:"Pashtuns", nameFa:"پشتون‌ها", family:"Iranian", branch:"Eastern Iranian",
  status:"living", langStatus:"living; tens of millions of speakers", lang:"Pashto", span:"medieval era – present", since:300, color:"#6E8A3E",
  region:[[34.6,69.2],[34.2,71.5],[33,70],[31.6,66.9],[30.2,66.9],[31.6,65.2],[33,65.8],[34,67.5]], labelAt:[32.6,67.6],
  lead:"A major Eastern Iranian people of the Afghan highlands and the Indus frontier, whose Pashto tongue is kin to the old Saka and Bactrian speech of the east.",
  episodes:[{t:"Origins & deep roots",b:["The Pashtuns are an Eastern Iranian people whose homeland spans southern and eastern Afghanistan and north-western Pakistan, around Kandahar, Ghazni, Kabul, Peshawar and Quetta. Linguists such as Georg Morgenstierne have described Pashto as retaining features of the old Saka (Scythian) and Bactrian dialects, placing the Pashtuns firmly within the eastern wing of the Iranian family.","Ancient sources hint at their forerunners: the Pakthas of the Rigveda and the 'Pactyans' whom Herodotus located near Achaemenid Arachosia in present-day Afghanistan."]},{t:"Language & formation",b:["Pashto belongs to the Eastern Iranian branch and is spoken by tens of millions, with two literary standards centred on Kandahar and Peshawar. It shares deep structural inheritance with its Iranian sisters while preserving conservative Eastern Iranian traits, and from the medieval period it developed a rich literary tradition, from the warrior-poet Khushal Khan Khattak to the mystic verse of Rahman Baba."]},{t:"Woven into Iran",b:["Pashtuns have long been interwoven with the Persianate world: Persian served as the courtly and administrative language of the Afghan realms they founded, and Pashto and Dari Persian remain the twin pillars of Afghan identity. The Durrani empire of the 18th century, built by Pashtun rulers, stood as a major power of the eastern Iranian cultural sphere."]},{t:"Today",b:["Today the Pashtuns are one of the largest Iranian-speaking peoples in the world, a demographic and cultural cornerstone of Afghanistan and a major community of Pakistan. Pashto is a national language of Afghanistan and the main regional language of Pakistan's Khyber Pakhtunkhwa, and the Pashtuns remain a vigorous living branch of the shared Iranian heritage of the east."]}],
  refs:[{label:"Pashtuns — Wikipedia",url:"https://en.wikipedia.org/wiki/Pashtuns"},{label:"Pashto — Wikipedia",url:"https://en.wikipedia.org/wiki/Pashto"}],
  related:["ppl:pamiris","ppl:bactrian","ppl:baloch","ppl:scythians-saka"],
  img:{file:"Group of Pashtun men and boys in Afghanistan in 1880.jpg",alt:"Group of Pashtun men and boys in traditional dress in Afghanistan, 1880",credit:"Pashtun men and boys, Afghanistan, 1880 · Wikimedia Commons"}
 },
 {
  id:"pamiris", name:"Pamiris", nameFa:"پامیری‌ها", family:"Iranian", branch:"Eastern Iranian",
  status:"vulnerable", langStatus:"endangered cluster of Pamir languages", lang:"Shughni, Wakhi, Ishkashimi, Rushani and other Pamir languages", span:"antiquity – present", since:-300, color:"#4E8A7A",
  region:[[38.5,71.2],[38.6,72.6],[38,73.8],[37.2,74.5],[36.8,73.2],[37.2,71.5],[37.9,70.8]], labelAt:[37.8,72.5],
  lead:"The high-valley peoples of the Pamir 'Roof of the World', keepers of a cluster of Eastern Iranian tongues thought to go back in part to the ancient Saka of the mountains.",
  episodes:[{t:"Origins & deep roots",b:["The Pamiris are an Eastern Iranian people of the Pamir mountains — Gorno-Badakhshan in Tajikistan, the Wakhan of north-eastern Afghanistan, with pockets in northern Pakistan and China's Taxkorgan. They are thought to descend largely from ancient Saka (Scythian) and other Eastern Iranian populations who settled these high valleys in antiquity, mixed with older mountain peoples, sharing the deep Iranian roots of the wider region.","Driven ever deeper into the mountains by later Turkic and Mongol movements, they preserved archaic Iranian speech that elsewhere gave way to Persian and Turkic."]},{t:"Language & formation",b:["The Pamiri tongues form an areal cluster of Eastern Iranian languages rather than a single branch: the Shughni-Rushani group (including Shughni, Rushani, Bartangi and Sarikoli), plus Wakhi, Ishkashimi, Yazghulami and Munji-Yidgha. Shughni alone has around 100,000 speakers across the Panj river (estimates range from about 80,000 to 130,000). They share the common Eastern Iranian inheritance of Sogdian and Bactrian, with Munji even echoing a Bactrian sound-change."]},{t:"Woven into Iran",b:["Though the Pamiris use Tajik Persian as their written and literary language, their homes preserve distinct Iranian mother tongues, and their Isma'ili tradition links them to the broader Persianate religious culture. Long classed as 'Mountain Tajiks', they are today recognised as a distinctive strand of the Iranian family, firmly part of its eastern heritage."]},{t:"Today",b:["Most Pamiri languages are endangered, sustained by communities of a few hundred to over a hundred thousand speakers and by active revitalisation and literacy efforts in Gorno-Badakhshan. As living heirs of the ancient Eastern Iranian speech of the 'Roof of the World', the Pamiris remain a vibrant, enduring branch of the shared Iranian world."]}],
  refs:[{label:"Pamiris — Wikipedia",url:"https://en.wikipedia.org/wiki/Pamiris"},{label:"Pamir languages — Wikipedia",url:"https://en.wikipedia.org/wiki/Pamir_languages"}],
  related:["ppl:yaghnobi","ppl:sogdians","ppl:pashtuns","ppl:scythians-saka"],
  img:{file:"Wakhan, Badakhshan.jpg",alt:"The Wakhan corridor of the Pamirs under light snow",credit:"Wakhan corridor, Badakhshan · Wikimedia Commons"}
 },
 {
  id:"scythians-saka", name:"Scythians (Saka)", nameFa:"سکاها", family:"Iranian", branch:"Eastern Iranian",
  status:"historical", langStatus:"extinct Scythian (Eastern Iranian)", lang:"Scythian / Saka (Eastern Iranian)", span:"8th c. BCE – 4th c. CE", since:-800, color:"#A0793E",
  region:[[47.5,52],[46,58],[45,63.5],[44.5,67],[43,65],[42.5,60],[44,55],[46,52.5]], labelAt:[45,60],
  lead:"Mounted archers of the Eurasian steppe who buried their chiefs in golden kurgans and left their name on Sakastan — Sistan in southeastern Iran.",
  episodes:[{t:"Origins & deep roots",b:["The Scythians and the closely related Saka were Iranian-speaking nomadic horsemen who dominated the Eurasian steppe from the 8th century BCE, ranging from the Black Sea to the Syr Darya and the Aral Sea. They shared the Eastern Iranian tongue, the mounted-warrior ethos and the animal-style gold art of the wider Iranian world."]},{t:"Language & formation",b:["Their speech belonged to the Eastern Iranian branch, a sister of Avestan and ancestor of later steppe dialects. Herodotus knew them as Skythai; the Persians called the eastern groups Saka, distinguishing the Saka Tigraxauda ('pointed-cap Saka'), against whom Darius campaigned according to his Bisotun inscription, and the Saka Haumavarga named in his later inscriptions."]},{t:"Woven into Iran",b:["Saka tribes pressed onto the Iranian plateau and in the 2nd–1st c. BCE settled the southeast, which took their name as Sakastan — modern Sistan. Absorbed into the Parthian and Sasanian realms, they furnished heroes to the Persian epic: Rostam of the Shahnameh is the champion of Sistan, the old Saka land."]},{t:"Legacy",b:["Though their steppe polities vanished, the Scytho-Saka world lived on within Iran through Sakastan and through the Sarmatians and Alans who carried the Eastern Iranian legacy to the Caucasus, where the Ossetians remain its last living heirs."]}],
  refs:[{label:"Encyclopaedia Iranica: Scythians",url:"https://www.iranicaonline.org/articles/scythians/"},{label:"Britannica: Scythian",url:"https://www.britannica.com/topic/Scythian"}],
  related:["ppl:sarmatians-alans","ppl:ossetians","ppl:parthians","ppl:avestan"],
  img:{file:"PazyrikHorseman.JPG",alt:"Scythian horseman, detail of a 5th–4th century BCE Pazyryk felt carpet",credit:"Pazyryk carpet horseman, State Hermitage Museum · Wikimedia Commons"}
 },
 {
  id:"sarmatians-alans", name:"Sarmatians & Alans", nameFa:"سرمت‌ها و آلان‌ها", family:"Iranian", branch:"Eastern Iranian",
  status:"historical", langStatus:"extinct Sarmatian–Alanic (Eastern Iranian)", lang:"Sarmatian / Alanic (Eastern Iranian)", span:"4th c. BCE – early Middle Ages", since:-400, color:"#8A6A4E",
  region:[[48.5,38],[49,44],[48,47],[46,46.5],[44.5,43],[44,39.5],[45.5,37],[47,36.5]], labelAt:[47,42],
  lead:"Armoured lancers of the Pontic steppe whose eastern wing, the Alans, rode into the Caucasus and became the direct ancestors of the Ossetians.",
  episodes:[{t:"Origins & deep roots",b:["The Sarmatians were Eastern Iranian nomads who from the 4th century BCE spread westward from the lower Volga and Don across the steppe north of the Caucasus and the Black Sea, displacing their Scythian kin. Classical authors ranked them with the Scythians, Saka and Massagetae as one Iranian steppe family."]},{t:"Language & formation",b:["They spoke a Sarmatian form of Eastern Iranian, continued by their leading confederation, the Alans, who emerged in the first centuries CE. The Alanic tongue can be partly reconstructed from modern Ossetic once its Turkic and Caucasian borrowings are stripped away."]},{t:"Woven into Iran",b:["Sarmatian cataphracts with their long lance and scale armour belonged to the same heavy-cavalry tradition of the Iranian steppe as the Parthian and Sasanian cavalry, binding the steppe Iranians to the empires of the plateau, though where that tradition began is debated. Their art — the polychrome gold-and-garnet style of the Novocherkassk treasures — belongs to the shared Iranian animal-style tradition."]},{t:"Legacy",b:["After the Hunnic and Mongol storms the Alans withdrew into the central Caucasus, where they survive as the Ossetians — the last people to speak a direct descendant of the Scytho-Sarmatian language and to keep the Nart epic of the steppe Iranians."]}],
  refs:[{label:"Encyclopaedia Iranica: Alans",url:"https://www.iranicaonline.org/articles/alans/"},{label:"Britannica: Sarmatian",url:"https://www.britannica.com/topic/Sarmatian"}],
  related:["ppl:scythians-saka","ppl:ossetians","ppl:parthians","ppl:circassians"],
  img:{file:"Диадема сарматской царицы.jpg",alt:"Sarmatian queen's gold diadem from the Khokhlach kurgan, Novocherkassk treasure",credit:"Sarmatian diadem, Novocherkassk treasure, Hermitage · Wikimedia Commons"}
 },
 {
  id:"ossetians", name:"Ossetians", nameFa:"اوست‌ها", family:"Iranian", branch:"Eastern Iranian",
  status:"living", langStatus:"living (vulnerable)", lang:"Ossetic (Iron, Digor)", span:"antiquity (as Alans) – present", since:-100, color:"#7A8A4E",
  region:[[43.4,43.3],[43.3,44.3],[42.9,44.6],[42.4,44.3],[42.2,43.8],[42.5,43.1],[43,42.8],[43.3,42.9]], labelAt:[42.9,43.9],
  lead:"Mountaineers of the central Caucasus whose Ossetic speech is the last living voice of the Scythians, Sarmatians and Alans.",
  episodes:[{t:"Origins & deep roots",b:["The Ossetians descend from the Alans, the medieval Eastern Iranian people of the north-Caucasian steppe, themselves heirs of the Sarmatians and Scythians. Driven into the high valleys of the central Caucasus by the Mongol invasions of the 13th century, they preserved an Iranian island amid Caucasian and Turkic neighbours."]},{t:"Language & formation",b:["Their language, Ossetic, with its Iron and Digor dialects, is the sole surviving member of the old Scytho-Sarmatian, North-Eastern Iranian group. Though enriched with Caucasian and Turkic borrowings, its core grammar and vocabulary descend directly from the speech of the Alans."]},{t:"Woven into Iran",b:["The Ossetians carry the Iranian heritage of the steppe in their Nart saga — a cycle of hero tales kindred to the Iranian epic world — and in a pantheon and customs rooted in ancient Iranian religion. Scholars from Vsevolod Miller to Vasily Abaev established Ossetic as a cornerstone of Iranian linguistics."]},{t:"Today",b:["Some half a million Ossetians live today in North Ossetia–Alania within Russia and in South Ossetia, keeping Ossetic as a written and spoken language. They remain the living descendants of the steppe Iranians and a recognised branch of the Iranian-speaking world."]}],
  refs:[{label:"Encyclopaedia Iranica: Ossetic Language",url:"https://www.iranicaonline.org/articles/ossetic/i-history-and-description/"},{label:"Ossetians — Wikipedia",url:"https://en.wikipedia.org/wiki/Ossetians"}],
  related:["ppl:sarmatians-alans","ppl:scythians-saka","ppl:circassians","ppl:georgians"],
  img:{file:"Ossetian girl 1883.jpg",alt:"Ossetian girl in traditional dress, North Ossetia, 1883",credit:"Ossetian girl in traditional dress, 1883 · Wikimedia Commons"}
 },
 {
  id:"daylamites", name:"Daylamites", nameFa:"دیلمیان", family:"Iranian", branch:"Northwestern Iranian",
  status:"historical", langStatus:"extinct Daylami (Caspian Iranian)", lang:"Daylami (Caspian, Northwestern Iranian)", span:"antiquity – 11th c. CE", since:-300, color:"#6E6FB0",
  region:[[37.3,49.2],[37,50],[36.7,50.3],[36.4,50],[36.4,49.4],[36.7,48.9],[37,48.9],[37.2,49]], labelAt:[36.8,49.6],
  lead:"Fierce highland infantry of the Caspian ranges whose chiefs, the sons of Buya, built the Buyid empire that ruled Iran and held Baghdad for a century.",
  episodes:[{t:"Origins & deep roots",b:["The Daylamites inhabited Daylam, the rugged interior highlands of Gilan behind the southwestern Caspian shore. Protected by their mountains, they stayed largely independent through Achaemenid, Seleucid, Parthian and Sasanian times, famed as hardy warriors who fought on foot with the two-pronged zhupin javelin and painted shields."]},{t:"Language & formation",b:["They spoke Daylami, a Caspian tongue of the Northwestern Iranian branch, close kin of Gilaki and the other south-Caspian languages. Long resistant to Islam, the Daylamites were among the last Iranians to convert, and many later took up the Shiite cause."]},{t:"Woven into Iran",b:["In the 10th century Daylamite commanders carried their swords across Iran: the three sons of Buya — Ali, Hasan and Ahmad — founded the Buyid (Buwayhid) dynasty, which seized Fars, Rayy, Jebal and in 945 Baghdad itself, reducing the Abbasid caliph to a figurehead. Under Adud al-Dawla the Buyids presided over a brilliant revival of Persian and Iranian court culture."]},{t:"Legacy",b:["As centralised rule returned under the Turkic Seljuks, the Daylamites lost their political role and gradually merged into the Gilaks and Persians; their distinct Caspian-Iranian language died out. Their memory endures as the mountain Iranians who restored Iranian power at the heart of the caliphate."]}],
  refs:[{label:"Encyclopaedia Iranica: Deylamites",url:"https://www.iranicaonline.org/articles/deylamites/"},{label:"Buyid dynasty — Wikipedia",url:"https://en.wikipedia.org/wiki/Buyid_dynasty"}],
  related:["ppl:caspian","ppl:talysh","ppl:persians"],
  img:{file:"Adud al-Dawla.jpg",alt:"Buyid silver medallion of Adud al-Dawla, 10th century",credit:"Silver medallion of Adud al-Dawla, Buyid dynasty · Wikimedia Commons"}
 },
 {
  id:"manneans", name:"Manneans (Mannaeans)", nameFa:"مانناها", family:"ancient Southwest Asian (uncertain)", branch:"Pre-Iranian",
  status:"historical", langStatus:"extinct, unclassified", lang:"Mannean (unclassified; non-Iranian)", span:"10th–7th c. BCE", since:-1000, color:"#4F6E86",
  region:[[36.9,45.7],[36.9,46.6],[36.5,47],[36,46.8],[35.7,46.3],[35.9,45.7],[36.3,45.4],[36.7,45.4]], labelAt:[36.3,46.2],
  lead:"An ancient kingdom south and east of Lake Urmia, often credited with the Ziwiye goldwork, that held its own between Assyria and Urartu before the Medes absorbed it into their expanding realm.",
  episodes:[{t:"Origins & deep roots",b:["Mannea was a kingdom of the early first millennium BCE centred southeast of Lake Urmia, around modern Saqqez and Bukan in northwestern Iran. Its people, the Manneans, were a pre-Iranian population of uncertain affiliation — not Iranian, and possibly related to the Hurrians, as some scholars argue — sharing the land with incoming Iranian-speaking groups."]},{t:"Language & formation",b:["The Mannean language is known only from names in Assyrian and Urartian records and remains unclassified. Caught between the great powers of Assyria to the south and Urartu to the north, Mannea coalesced into a unified kingdom by the 9th century BCE and reached its height in the early 7th."]},{t:"Woven into Iran",b:["Mannea sat at the heart of the zone where Iranian peoples were taking shape. The celebrated Ziwiye hoard, usually linked to Mannea though plundered rather than excavated and of disputed attribution — gold plaques and ornaments blending Assyrian, Urartian, Scythian and native motifs — marks the rich crossroads from which Median and Persian art would grow."]},{t:"Legacy",b:["In the later 7th century BCE, after Scythian attacks had weakened it, Mannea fell to the rising Medes, who folded its territory and people into their expanding realm. The Manneans thus pass into the deep substratum of northwestern Iran, their land becoming core Median and later Iranian country."]}],
  refs:[{label:"Encyclopaedia Iranica: Mannea",url:"https://www.iranicaonline.org/articles/mannea/"},{label:"Britannica: Mannai",url:"https://www.britannica.com/place/Mannai"}],
  related:["ppl:medes","dyn:median","ppl:elamites","ppl:assyrians"],
  img:{file:"ZeviyehGoldPiece.jpg",alt:"Gold ornament from the Ziwiye hoard, Mannean kingdom, 8th–7th c. BCE",credit:"Ziwiye hoard gold piece · Wikimedia Commons"}
 },
 {
  id:"kassites", name:"Kassites", nameFa:"کاسی‌ها", family:"language isolate", branch:"Pre-Iranian",
  status:"historical", langStatus:"extinct", lang:"Kassite (language isolate, unclassified)", span:"c. 1800–1150 BCE", since:-1800, color:"#3F6076",
  region:[[34.6,46.2],[34.3,47.6],[33.6,48.6],[33.2,49.3],[32.7,48.9],[32.9,47.8],[33.6,46.9],[34.1,46.3]], labelAt:[33.4,47.9],
  lead:"Highlanders of the central Zagros who descended to seize Babylon and then ruled it for nearly four centuries, the longest-reigning dynasty in Babylon's history.",
  episodes:[{t:"Origins & deep roots",b:["The Kassites probably emerged from the central Zagros highlands, the rugged western edge of the Iranian plateau, where they are first attested in the early second millennium BCE, though their original homeland is debated. Their language was most likely an isolate, with no proven relation to Sumerian, Akkadian, Elamite or Indo-European (some linguists suggest a Hurrian link), and only a few hundred Kassite words survive, chiefly names of kings, horses, gods and colours recorded by their Babylonian neighbours.","Rooted in the same Zagros world that later gave rise to the Medes and other Iranian peoples, the Kassites represent one of the oldest named populations of the western plateau and a deep pre-Iranian stratum in the region's human geography."]},{t:"Language & formation",b:["Kassite horse terminology and a Kassite–Akkadian glossary preserved by Babylonian scribes are almost all that remains of the tongue, which the Kassites themselves never committed to extended writing, adopting Akkadian for administration and literature once they held the plain."]},{t:"Woven into Iran",b:["After the Hittite raid shattered the Old Babylonian dynasty, Kassite leaders took the throne of Babylon and ruled from c. 1595 to c. 1155 BCE, founding the new capital Dur-Kurigalzu and presiding over a long, stable and cosmopolitan age. Their rule bound the Zagros highlands of the plateau ever more tightly to the civilisation of the Mesopotamian lowlands.","The dynasty fell when the Elamites of the Shutrukid house, from the neighbouring southwest of the plateau, sacked Babylon and carried off its monuments, including Kassite boundary stones, as spoil to Susa."]},{t:"Legacy",b:["The Kassites left the finely carved kudurru boundary stones, a stable and long-lived Babylonia, and a lasting memory of Zagros highlanders shaping the destiny of the lowland world; their homeland in Luristan remained a cradle of plateau peoples into the Iranian age."]}],
  refs:[{label:"Kassites — Wikipedia",url:"https://en.wikipedia.org/wiki/Kassites"},{label:"Kassite — World History Encyclopedia",url:"https://www.worldhistory.org/kassite/"}],
  related:["ppl:elamites","ppl:lurs","ppl:gutians","dyn:elamite"],
  img:{file:"Kudurru Melishipak Louvre Sb23 n02.jpg",alt:"Kassite kudurru (boundary stone) of King Melishipak I, with astral symbols",credit:"Kassite kudurru of Melishipak I, Louvre · Wikimedia Commons"}
 },
 {
  id:"gutians", name:"Gutians (Qutî)", nameFa:"گوتی‌ها", family:"language isolate", branch:"Pre-Iranian",
  status:"historical", langStatus:"extinct", lang:"Gutian (unknown / unclassified)", span:"c. 2200–2050 BCE (floruit)", since:-2200, color:"#5A5E70",
  region:[[36.2,45.3],[35.7,46.6],[35,47.6],[34.3,47.9],[33.9,47.2],[34.4,46.1],[35.2,45.4],[35.8,45]], labelAt:[35.2,46.6],
  lead:"Zagros mountaineers whom Sumerian scribes cast as the barbarian ruin of Akkad, yet who for a time dominated much of southern Mesopotamia.",
  episodes:[{t:"Origins & deep roots",b:["The Gutians, called Qutî in the cuneiform sources, dwelt in the central and northern Zagros mountains in a land the scribes named Gutium, on the western flank of the Iranian plateau. They first appear in Akkadian records of the 23rd century BCE and belong, like the Kassites and Lullubi, to the deep pre-Iranian mountain peoples of the region.","Their origins and affiliations remain obscure: no texts in their own language survive, and everything known of them comes from their Mesopotamian neighbours and enemies, who regarded the Zagros highlands as a wild and threatening frontier."]},{t:"Language & formation",b:["Gutian is effectively unknown, preserved only in a short list of royal names in the Sumerian King List; it was unwritten, and whether it was an isolate or linked to another highland tongue cannot be determined from the scanty evidence."]},{t:"Woven into Iran",b:["Around 2150 BCE the Gutians descended on an Akkadian Empire already weakened by internal strife and climatic stress, and in the aftermath they held sway over much of southern Mesopotamia as the Gutian dynasty of Sumer — for about a century according to the Sumerian King List, though modern estimates range from a few years to a century. Their domination tied the fate of the lowland cities once again to the peoples of the Zagros.","Their rule ended when Utu-hengal of Uruk defeated them, opening the way for the Sumerian revival under the Third Dynasty of Ur; the Gutians then receded back into the mountains of the plateau."]},{t:"Legacy",b:["Remembered in Mesopotamian tradition as the archetypal highland invaders, the Gutians remained a byword for the Zagros mountain world for centuries, and the name Gutium long survived as a geographic term for the western plateau later peopled by Iranian speakers."]}],
  refs:[{label:"Gutians — Wikipedia",url:"https://en.wikipedia.org/wiki/Gutians"},{label:"Gutians — World History Encyclopedia",url:"https://www.worldhistory.org/timeline/Gutians/"}],
  related:["ppl:kassites","ppl:elamites","ppl:manneans","ppl:kurds"]
 },
 {
  id:"avestan", name:"Avestan", nameFa:"اوستایی", family:"Old Iranian", branch:"Old Iranian (Avestan)",
  status:"extinct-language", langStatus:"liturgical use continues", lang:"Avestan", span:"c. 1500–500 BCE", since:-1500, color:"#7E5A9E",
  region:[[41.5,61],[40,65.5],[37.5,68],[35.5,66],[34.5,62.5],[36,59],[38.5,58.5],[40.5,59.5]], labelAt:[38,63],
  lead:"The sacred Old Iranian tongue of Zarathustra's Gathas, chanted in Zoroastrian worship for perhaps three thousand years — the Gathas' date is still debated.",
  episodes:[{t:"Origins & deep roots",b:["Avestan is one of the oldest attested Iranian languages, carried by the early Iranian peoples of the eastern plateau and Central Asia, the world the Avesta itself calls Airyanem Vaejah, the 'expanse of the Aryans.' It is closely akin to the language of the Indian Rigveda, a sister witness to the shared Indo-Iranian past.","Its homeland lay somewhere in the east of Greater Iran — the Younger Avesta's place-names point to lands from Sistan and Arachosia to Herat, Merv and Bactria, though the exact region is debated — among the ancestors of the Iranian nation whose religious and poetic traditions it enshrines."]},{t:"Language & formation",b:["Avestan survives in two stages: the archaic Old Avestan of the Gathas, the seventeen hymns traditionally ascribed to the prophet Zarathushtra himself, and the later Younger Avestan of the broader liturgy. Transmitted orally with extraordinary precision for over a millennium, the corpus was finally fixed in writing in the Sasanian period through the purpose-made Avestan alphabet.","The Gathas, together with the Yasna ritual, the Yashts and the Vendidad, form the oldest layer of Iranian literature and a cornerstone of the plateau's literary heritage, their metrical artistry preserved verse by verse by generations of priests."]},{t:"Woven into Iran",b:["As the language of the Zoroastrian scripture, Avestan became the liturgical voice of the Iranian religion that later shaped the Achaemenid, Parthian and Sasanian worlds. Though it ceased to be spoken, its words remained central to Iranian religious identity across the whole plateau.","Priests memorised and recited the Avesta even as everyday speech moved on to Middle Persian and then New Persian, making Avestan a living thread binding the Iranian present to its most ancient spiritual roots."]},{t:"Legacy",b:["Avestan remains the liturgical language of Zoroastrianism to this day, chanted in rituals from Iran to the Parsi communities of India, and stands as the primary source for the earliest Iranian religion, mythology and poetic tradition."]}],
  refs:[{label:"Avestan — Wikipedia",url:"https://en.wikipedia.org/wiki/Avestan"},{label:"Gatha (Zoroaster) — Wikipedia",url:"https://en.wikipedia.org/wiki/Gatha_(Zoroaster)"}],
  related:["ppl:persians","ppl:bactrian","ppl:sogdians","ppl:middle-persian"],
  img:{file:"Bodleian J2 fol 175 Y 28 1.jpg",alt:"Folio of an Avestan Yasna manuscript (Bodleian MS J2) in the Avestan script",credit:"Avestan Yasna manuscript, Bodleian MS J2 · Wikimedia Commons"}
 },
 {
  id:"old-persian", name:"Old Persian", nameFa:"پارسی باستان", family:"Old Iranian", branch:"Southwestern Iranian",
  status:"extinct-language", langStatus:"extinct", lang:"Old Persian", span:"c. 600–300 BCE", since:-600, color:"#2A4E9E",
  region:[[31.2,51.2],[30.7,53],[29.7,54],[28.8,53.5],[28.6,52],[29.4,50.8],[30.4,50.7],[31,51]], labelAt:[30,52.4],
  lead:"The royal cuneiform tongue of the Achaemenids, carved in triumph on the cliff of Behistun and across the halls of Persepolis.",
  episodes:[{t:"Origins & deep roots",b:["Old Persian was the Southwestern Iranian language of Pars (Fars), the homeland of the Persians who founded the Achaemenid Empire. It descends from the common Old Iranian stock and is a close cousin of Avestan, and is usually thought to be rooted in the migration of Iranian peoples onto the southwestern plateau in the early first millennium BCE, though the details remain uncertain.","Its heartland was Pars, around Pasargadae and Persepolis; its royal inscriptions also stood at Susa in neighbouring Elam, and the great royal inscription at Behistun looked down on the road into the Iranian plateau."]},{t:"Language & formation",b:["Old Persian is written in a semi-alphabetic cuneiform script created in the 6th century BCE, probably under Darius and perhaps for the monument at Behistun (some scholars date its beginnings to Cyrus), where Darius the Great recorded his victory over rival claimants in a trilingual text alongside Elamite and Babylonian. That inscription later became the key to cuneiform: the decipherment of its Old Persian text opened the way to reading Elamite and Babylonian.","Further Old Persian inscriptions at Persepolis, Pasargadae, Naqsh-e Rostam and on seals and tablets, together with administrative texts from the Persepolis archives, make it the earliest directly dated monument of the Persian language and a foundation stone of the Iranian literary tradition."]},{t:"Woven into Iran",b:["As the proclaimed language of the King of Kings, Old Persian gave the Iranian plateau its first great monumental voice, celebrating Ahura Mazda and the ideal of a just, multi-ethnic empire ruled from Fars. It anchors the Persian line of the Iranian languages that would run through Middle Persian to the New Persian of today.","Though superseded in daily use by Aramaic and spoken dialects, Old Persian endures as the ancestral form of the national language and the written memory of the Achaemenid age."]},{t:"Legacy",b:["The Behistun and Persepolis inscriptions preserve Old Persian as the earliest attested Persian, the direct forerunner of Middle and New Persian, and a primary record of Achaemenid history, religion and the self-image of the Iranian empire."]}],
  refs:[{label:"Old Persian — Wikipedia",url:"https://en.wikipedia.org/wiki/Old_Persian"},{label:"Behistun Inscription — Wikipedia",url:"https://en.wikipedia.org/wiki/Behistun_Inscription"}],
  related:["ppl:persians","ppl:medes","ppl:middle-persian","dyn:achaemenid"],
  img:{file:"Ganjnameh Cuneiform Inscriptions of Darius I and Xerxes I in Hamadan Iran.jpg",alt:"Ganjnameh rock inscriptions near Hamadan, in Old Persian cuneiform alongside Elamite and Babylonian",credit:"Ganjnameh inscriptions of Darius I and Xerxes I, Hamadan · Wikimedia Commons"}
 },
 {
  id:"middle-persian", name:"Middle Persian (Pahlavi)", nameFa:"پارسی میانه (پهلوی)", family:"Middle Iranian", branch:"Southwestern Iranian",
  status:"extinct-language", langStatus:"liturgical use continues", lang:"Middle Persian (Pārsīg / Pahlavi)", span:"c. 300 BCE – 900 CE", since:-300, color:"#8A6A2E",
  region:[[31.4,51],[31,53.2],[30,54.2],[28.9,53.4],[28.7,51.6],[29.6,50.6],[30.6,50.6],[31.2,50.8]], labelAt:[30,52.2],
  lead:"The language of the Sasanian court and the Zoroastrian books, the direct bridge from Old Persian to the New Persian spoken today.",
  episodes:[{t:"Origins & deep roots",b:["Middle Persian, known in its own time as Pārsīg and later as Pahlavi, is the Southwestern Iranian descendant of Old Persian, grown up in Fars, the Persian heartland of the plateau. It is the middle link in the unbroken chain of the Persian language, between the Achaemenid monuments and the poetry of the Islamic era.","Its homeland lay in the Sasanian realm centred on Fars, Istakhr and the imperial capital of Ctesiphon, from where it spread as the prestige tongue of a vast Iranian empire."]},{t:"Language & formation",b:["Middle Persian is attested first in Sasanian royal inscriptions, such as those of Shapur I and the priest Kartir and the bilingual Middle Persian and Parthian monument at Paikuli, written in scripts derived from Aramaic, and then in a large body of Zoroastrian books. Works like the Dēnkard, Bundahišn, Mēnōg ī Xrad and Ardā Wīrāz Nāmag, compiled by the priesthood in the ninth and tenth centuries, preserve far older material.","Alongside the religious corpus stand secular texts, from the Kārnāmag of Ardashir to wisdom literature and the lost Xwadāy-Nāmag that fed the later Iranian epic, making Middle Persian a vast reservoir of the plateau's literary and historical memory."]},{t:"Woven into Iran",b:["As the administrative, literary and religious language of the Sasanian Empire, Middle Persian carried Iranian identity through the last pre-Islamic centuries and, after the conquest, evolved directly into New Persian, the language that reunified the plateau's culture.","New Persian is Middle Persian continued in a new alphabet and enriched vocabulary, so that Ferdowsi, Hafez and modern Iran all speak, in essence, the living heir of the Sasanian tongue."]},{t:"Legacy",b:["Middle Persian is the ancestor of New Persian, Dari and Tajik, the vehicle of the great Pahlavi Zoroastrian canon still used liturgically, and the indispensable record of Sasanian religion, statecraft and the roots of Persian literature."]}],
  refs:[{label:"Middle Persian — Wikipedia",url:"https://en.wikipedia.org/wiki/Middle_Persian"},{label:"Middle Persian literature — Wikipedia",url:"https://en.wikipedia.org/wiki/Middle_Persian_literature"}],
  related:["ppl:persians","ppl:old-persian","ppl:parthians","dyn:sasanian"],
  img:{file:"Stone block with Paikuli inscription.JPG",alt:"Sasanian stone block from the Paikuli tower inscribed in Middle Persian (Inscriptional Pahlavi)",credit:"Paikuli inscription in Middle Persian · Wikimedia Commons"}
 }
,

 {
  id:"jiroft", name:"Jiroft language", nameFa:"زبان جیرفت", family:"unclassified (undeciphered)", branch:"Pre-Iranian",
  status:"historical", langStatus:"undeciphered; extinct", lang:"Jiroft (Konar Sandal) script", span:"3rd millennium BCE", since:-2800, color:"#5A6E76",
  region:[[29.2,57.3],[29.1,57.9],[28.7,58.2],[28.4,58],[28.3,57.5],[28.6,57.1],[29,57]], labelAt:[28.7,57.6],
  lead:"On the mounds of Konar Sandal in Kerman's Halil Rud valley, a Bronze-Age civilisation left a geometric script that no scholar has yet been able to read.",
  episodes:[{t:"Origins & deep roots",b:["Around 2880–2200 BCE a sophisticated urban culture flourished in the valley of the Halil Rud, south of modern Jiroft in Kerman province, centred on the twin mounds of Konar Sandal North and South with their monumental citadels.","This is one of the great Bronze-Age civilisations of the Iranian plateau, trading its distinctive carved chlorite vessels across Mesopotamia, the Gulf and the Indus."]},{t:"Language & formation",b:["The people of Jiroft left inscribed clay tablets bearing two kinds of signs: some resembling Linear Elamite, and others of an unknown 'geometric' character that excavators dubbed a separate script.","Virtually nothing is known of the language behind these signs. It remains wholly undeciphered, and even the authenticity of some inscribed objects has been debated."]},{t:"Woven into Iran",b:["Long before the Iranian languages arrived, the Halil Rud culture was part of the dense network of early Iranian-plateau civilisations alongside Elam, Shahdad and Shahr-e Sukhteh, helping lay the material substrate on which later Iran was built."]},{t:"Legacy",b:["The Jiroft script endures as one of the oldest unread writing systems of the Iranian world, a tantalising silence from a civilisation we can see but not yet hear.","Its chlorite art, with intertwined serpents, scorpions and felines, remains among the most recognisable imagery of third-millennium Iran."]}],
  refs:[{label:"Jiroft culture — Wikipedia",url:"https://en.wikipedia.org/wiki/Jiroft_culture"},{label:"Konar Sandal — Wikipedia",url:"https://en.wikipedia.org/wiki/Konar_Sandal"}],
  related:["ppl:elamites","ppl:lullubi"],
  img:{file:"A Chlorite object from Jiroft, Iran (late 3rd millennium BC).jpg",alt:"Carved chlorite vessel from Jiroft, late 3rd millennium BCE",credit:"Chlorite vessel from Jiroft, Kerman · Wikimedia Commons"}
 },
 {
  id:"lullubi", name:"Lullubi language", nameFa:"زبان لولوبی", family:"unclassified", branch:"Pre-Iranian",
  status:"historical", langStatus:"extinct; known only from names", lang:"Lullubian", span:"3rd–2nd millennium BCE", since:-2400, color:"#8A7A5A",
  region:[[34.9,45.5],[34.7,46.1],[34.4,46.3],[34.1,46],[34,45.5],[34.3,45.1],[34.7,45.1]], labelAt:[34.5,45.7],
  lead:"At Sar-e Pol-e Zahab the Lullubi king Anubanini carved himself in triumph into the Zagros rock, leaving one of Iran's oldest monumental reliefs from a people whose language we barely know.",
  episodes:[{t:"Origins & deep roots",b:["The Lullubi were a cluster of tribes of the central Zagros, around Sar-e Pol-e Zahab and the Sharazor plain, attested in Mesopotamian sources from the third and second millennia BCE.","They clashed with the kings of Akkad and Ur, and their mountains were a byword in cuneiform texts for wild highland country."]},{t:"Language & formation",b:["The Lullubian language is essentially unclassified: it survives only in a handful of personal and place names rather than any text of its own.","Some scholars note that even the name 'Lullubi' may be of Hurrian rather than Semitic or Indo-European origin, hinting at links to the languages of the northern Zagros."]},{t:"Woven into Iran",b:["The Anubanini rock relief at Sar-e Pol-e Zahab, with its king, the goddess Ishtar and bound captives, is strikingly similar to Darius's much later relief at Bisotun, which it is often thought to have influenced, binding the Lullubi into the deep visual heritage of Iran."]},{t:"Legacy",b:["As Iranian-speaking peoples spread through the Zagros, the Lullubi were absorbed and their tongue vanished, leaving their rock reliefs as their lasting monument.","They remain part of the pre-Iranian substrate of the western highlands that the Median and Persian worlds grew out of."]}],
  refs:[{label:"Lullubi — Wikipedia",url:"https://en.wikipedia.org/wiki/Lullubi"},{label:"Anubanini rock relief — Wikipedia",url:"https://en.wikipedia.org/wiki/Anubanini_rock_relief"}],
  related:["ppl:hurrians","ppl:gutians","ppl:kassites"],
  img:{file:"Anubanini.jpg",alt:"The Anubanini rock relief of the Lullubi at Sar-e Pol-e Zahab",credit:"Anubanini rock relief, Sar-e Pol-e Zahab · Wikimedia Commons"}
 },
 {
  id:"hurrians", name:"Hurrian language", nameFa:"زبان هوری", family:"Hurro-Urartian", branch:"Hurro-Urartian",
  status:"historical", langStatus:"extinct", lang:"Hurrian", span:"c. 2300–1000 BCE", since:-2300, color:"#7A5E4A",
  region:[[37.6,44.2],[37.4,45.3],[36.9,46],[36.4,45.7],[36.3,44.8],[36.7,44.1],[37.2,44]], labelAt:[37,45],
  lead:"Before the Iranian languages spread through the northwest, Hurrian was spoken across the northern Zagros and Mesopotamia, the tongue of the Mitanni kings and a cousin of Urartian.",
  episodes:[{t:"Origins & deep roots",b:["Hurrian is attested from about 2300 BCE onward, first in name lists and inscriptions from northern Mesopotamia and the city of Urkesh, and later as the language of the powerful kingdom of Mitanni.","It belongs to the small Hurro-Urartian family, whose only other known member is Urartian; its deeper connections to other languages remain disputed."]},{t:"Language & formation",b:["Written in cuneiform, Hurrian is an agglutinative, ergative language quite unlike the Semitic and Indo-European tongues around it.","Some scholars link the unidentified language of the later Manneans, south and southeast of Lake Urmia, to the Hurro-Urartian family, in the highlands that would become northwestern Iran."]},{t:"Woven into Iran",b:["For centuries Hurrian speakers formed part of the population of the northern Zagros rim of the Iranian plateau, contributing to the ethnic and linguistic substrate onto which the incoming Iranian peoples, the Medes and Persians, settled."]},{t:"Legacy",b:["Hurrian died out around the turn of the first millennium BCE amid the Bronze-Age collapse, surviving only in cuneiform archives and in its sister language Urartian.","Among its treasures is one of the world's oldest written songs, a Hurrian cult hymn from Ugarit."]}],
  refs:[{label:"Hurrian language — Wikipedia",url:"https://en.wikipedia.org/wiki/Hurrian_language"},{label:"Hurro-Urartian languages — Wikipedia",url:"https://en.wikipedia.org/wiki/Hurro-Urartian_languages"}],
  related:["ppl:urartians","ppl:manneans","ppl:lullubi"],
  img:{file:"Mitanni letter 01.png",alt:"Autograph of the Mitanni letter, a cuneiform text in Hurrian from king Tushratta",credit:"The Mitanni letter in Hurrian (Tushratta) · Wikimedia Commons"}
 },
 {
  id:"urartians", name:"Urartian language", nameFa:"زبان اورارتویی", family:"Hurro-Urartian", branch:"Hurro-Urartian",
  status:"extinct-language", langStatus:"extinct", lang:"Urartian (Vannic)", span:"9th–6th c. BCE", since:-900, color:"#4F6E86",
  region:[[38.9,43],[38.7,44.5],[38.2,45.6],[37.6,45.4],[37.5,44],[38,43],[38.5,42.7]], labelAt:[38.2,44.2],
  lead:"From fortresses around Lake Van and Lake Urmia, the kings of Urartu carved cuneiform in a language kin to Hurrian, the great rival of Assyria in what became northwestern Iran.",
  episodes:[{t:"Origins & deep roots",b:["Urartian was the language of the kingdom of Urartu, which rose in the 9th century BCE around Lake Van in the Armenian highlands and expanded east to Lake Urmia in today's northwestern Iran.","It is the closest relative of Hurrian, the two forming the Hurro-Urartian family."]},{t:"Language & formation",b:["Urartian is known from roughly two hundred royal inscriptions in a simplified Neo-Assyrian cuneiform, recording building works, conquests and offerings to the god Haldi.","On Iranian soil its reach is marked by fortresses such as Bastam, the Urartian Rusa-i URU.TUR, north of Lake Urmia and northwest of Khoy."]},{t:"Woven into Iran",b:["Urartu's citadels, canals and vineyards shaped the landscape of the northwest, and its administrative and military culture formed part of the world the Medes inherited as Iranian power rose on the plateau."]},{t:"Legacy",b:["Urartian ceased to be written after the fall of the Urartian state in the 6th century BCE (often dated around 590–585 BCE, though some historians place it under Cyrus the Great) and became extinct, its population gradually absorbed and the region later Iranicised.","Its monumental inscriptions remain a prime source for the early history of northwestern Iran and the southern Caucasus."]}],
  refs:[{label:"Urartian language — Wikipedia",url:"https://en.wikipedia.org/wiki/Urartian_language"},{label:"Urartu — Wikipedia",url:"https://en.wikipedia.org/wiki/Urartu"}],
  related:["ppl:hurrians","ppl:manneans","ppl:armenians"],
  img:{file:"Cuneiform inscription of Urartian King Argishti II.jpg",alt:"Urartian cuneiform inscription of King Argishti II",credit:"Urartian inscription of Argishti II · Wikimedia Commons"}
 },
 {
  id:"old-shirazi", name:"Old Shirazi", nameFa:"شیرازیِ کهن", family:"Iranian", branch:"Southwestern Iranian",
  status:"extinct-language", langStatus:"extinct", lang:"Old Shirazi (the Shirazi dialect / Fahlaviyat of Fars)", span:"c. 3rd c. BCE – 18th c. CE", since:-300, color:"#2F94A8",
  region:[[30.3,51.5],[29.9,52.5],[29.5,53],[29,52.6],[29.1,51.7],[29.6,51.2],[30.1,51.2]], labelAt:[29.6,52.3],
  lead:"A sister of Old and Middle Persian, the old Iranian dialect of Fars lived on in the 'Shirazi' verses woven into the poems of Saadi and Hafez before fading away by the Zand era.",
  episodes:[{t:"Origins & deep roots",b:["Fars, the homeland of Old Persian and the Sasanian Pahlavi of the Middle Persian kings, nurtured its own local Iranian speech alongside the standard Persian tongue.","Old Shirazi belongs to the Southwestern Iranian branch, a vernacular descendant of the same Pahlavi stock from which Persian itself grew."]},{t:"Language & formation",b:["The old dialect of Shiraz is preserved in scraps of post-Islamic verse: lines in the divans of Saadi and Hafez, the 'Mosallasat' mingling Persian, Arabic and Shirazi, and the poems of Shams Kazeruni.","It kept archaic 'Pahlavi' features of Fars that distinguished it from literary Persian, part of the broader Fahlaviyat tradition of local dialect poetry."]},{t:"Woven into Iran",b:["Far from a thing apart, Old Shirazi was the everyday Iranian speech of the province that gave Persian literature its two supreme poets, a homely counterpart to the courtly Persian they also wrote."]},{t:"Legacy",b:["The dialect's last remnants faded as standard Persian spread, largely gone by the Zand era in the 18th century.","Its echoes survive in rural Pahlavi dialects of villages around Kazerun, Bishapur and Larestan, and in the few precious dialect lines embedded in classical Persian poetry."]}],
  refs:[{label:"Fars (territory) — Wikipedia",url:"https://en.wikipedia.org/wiki/Fars_(territory)"},{label:"Fahlaviyat — Encyclopaedia Iranica",url:"https://www.iranicaonline.org/articles/fahlaviyat/"}],
  related:["ppl:persians","ppl:middle-persian","ppl:old-persian","ppl:achomi"]
 },
 {
  id:"old-azari", name:"Old Azari", nameFa:"زبان آذری کهن", family:"Iranian", branch:"Northwestern Iranian",
  status:"extinct-language", langStatus:"extinct; Tati and Talysh are often seen as remnants", lang:"Old Azari (Āḏari / Adharic)", span:"c. 7th–17th c. CE", since:700, color:"#4E9E6C",
  region:[[38.9,45],[38.4,46.3],[37.8,47.3],[37.1,47],[37,45.9],[37.6,45.1],[38.3,44.9]], labelAt:[37.9,46.2],
  lead:"The pre-Turkic Iranian tongue of Azerbaijan, Āḏari, thought by many to have Median roots, lived in the towns of Tabriz, Maragheh and Ardabil until Turkic gradually replaced it; Tati and Talysh dialects of the region are often seen as its remnants.",
  episodes:[{t:"Origins & deep roots",b:["Old Azari was the Iranian language of historic Azerbaijan, a Northwestern Iranian tongue often thought to descend ultimately from Median and spoken across the region around Tabriz, Maragheh and Ardabil.","Medieval Arab and Persian geographers explicitly describe the people of Azerbaijan speaking Āḏari, an Iranian language distinct from Persian."]},{t:"Language & formation",b:["Āḏari is known from fragments: dialect verses and sentences, such as those in the Safina-yi Tabriz, remarks by writers such as Ibn al-Nadim and Yaqut, and the 17th-century traveller Evliya Çelebi's note that most women of Maragheh still spoke 'Pahlavi'.","It is a close relative of the living Tati and Talysh dialects; some scholars regard southern Tati varieties such as Harzandi and Karingani as its remnants, while others think the present dialects may be later arrivals."]},{t:"Woven into Iran",b:["For centuries Āḏari made Azerbaijan a solidly Iranian-speaking land, and its speakers were central to the religious and literary life of medieval Iran, from Zoroastrian priests to Sufi masters of Ardabil."]},{t:"Legacy",b:["From the 11th century the Turkification of the region advanced, and by about the 17th century Azerbaijani Turkic had replaced Āḏari as the everyday language.","Yet the old Iranian speech may never have wholly died: many scholars see it living on in the Tati villages and in Talysh, a continuous thread of the Iranian world in the northwest."]}],
  refs:[{label:"Old Azeri language — Wikipedia",url:"https://en.wikipedia.org/wiki/Old_Azeri_language"},{label:"Azarbaijan vii. The Iranian Language of Azarbaijan — Encyclopaedia Iranica",url:"https://www.iranicaonline.org/articles/azerbaijan-vii/"}],
  related:["ppl:tati","ppl:talysh","ppl:azeris"],
  img:{file:"Azari-zabane-bastan (page 1 crop).jpg",alt:"Title page of Ahmad Kasravi's book Āzari, the ancient language of Azerbaijan",credit:"Kasravi's 'Āzari' (1925) · Wikimedia Commons"}
 },
 {
  id:"jewish-aramaic", name:"Jewish Neo-Aramaic of Iran (Lishán Didán & Hulaulá)", nameFa:"آرامی نو یهودی ایران (لیشان دیدان و هولولا)", family:"Semitic", branch:"Northeastern Neo-Aramaic",
  status:"extinct-language", langStatus:"no longer spoken in Iran; speakers emigrated to Israel in the 20th c.", lang:"Jewish Neo-Aramaic (Lishán Didán, Hulaulá)", span:"16th–20th c. CE", since:1500, color:"#8A6FB5",
  region:[[38.1,44.3],[38,45.4],[37.2,45.9],[36,47],[35.3,47],[35.6,46],[36.6,44.9],[37.5,44.4]], labelAt:[36.9,45.8],
  lead:"The everyday Aramaic of Iran's old Jewish communities — a living thread of a 3,000-year-old language that fell silent in Iran when its speakers left for Israel.",
  episodes:[{t:"Origins & deep roots",b:["Aramaic was already the lingua franca of the Assyrian Empire on Iran's western borders, became the administrative language of the Achaemenid Empire and never fully left; in the mountains of Azerbaijan and Kurdistan, Jewish communities preserved their own vernacular forms of it into modern times.","These dialects belong to the Northeastern Neo-Aramaic group, descended ultimately from the Aramaic spoken across ancient Southwest Asia rather than from the classical literary Aramaic of the Talmud."]},{t:"Language & formation",b:["Two main Iranian varieties took shape: Lishán Didán ('our language') among the Jews of Urmia and Salmas in Iranian Azerbaijan, and Hulaulá ('Jewish') among the Jews of Sanandaj, Bijar and Saqqez in Kurdistan.","Both were everyday spoken languages, written occasionally in Hebrew script and heavily interwoven with Persian, Kurdish and Azerbaijani-Turkish loanwords from their neighbours."]},{t:"Woven into Iran",b:["For centuries these were the home and market languages of distinct Jewish towns and quarters across north-western Iran, coexisting alongside Persian, Kurdish, Azerbaijani and Neo-Aramaic-speaking Assyrian Christians.","They formed one more layer in the dense linguistic patchwork of Iranian Azerbaijan and Kurdistan."]},{t:"Legacy",b:["Almost the entire Aramaic-speaking Jewish population of Iran emigrated to Israel in the mid-20th century, so the languages are no longer spoken in Iran and survive only among aging émigré speakers abroad.","Linguists and heritage projects now race to record the last fluent speakers, documenting a vernacular that linked modern Iran directly to the ancient Aramaic world."]}],
  refs:[{label:"Jewish Neo-Aramaic dialect of Urmia — Wikipedia",url:"https://en.wikipedia.org/wiki/Jewish_Neo-Aramaic_dialect_of_Urmia"},{label:"Trans-Zab Jewish Neo-Aramaic — Wikipedia",url:"https://en.wikipedia.org/wiki/Trans-Zab_Jewish_Neo-Aramaic"}],
  related:["ppl:jews","ppl:assyrians","ppl:kurds","ppl:azeris"]
 },
 {
  id:"greek-iran", name:"Greek in Iran (Hellenistic period)", nameFa:"یونانی در ایران (دورهٔ هلنی)", family:"Hellenic", branch:"Koine Greek",
  status:"extinct-language", langStatus:"extinct in Iran; the chancery language of Greek rule, faded as Hellenistic power receded", lang:"Koine Greek", span:"4th c. BCE – 3rd c. CE", since:-312, color:"#3E9E9E",
  region:[[37,44.5],[37.2,49],[36.2,54],[34,58],[31.5,52],[32.5,47.5],[34.5,45],[35.8,44.2]], labelAt:[34.5,50],
  lead:"For a few centuries after Alexander, Greek was the language of coins, decrees and city founders across the Iranian plateau — an imperial tongue that ruled, then receded.",
  episodes:[{t:"Origins & deep roots",b:["Greek arrived with the conquests of Alexander the Great (334–323 BCE), who overthrew the Achaemenid Empire and planted Greek-speaking soldiers, administrators and settlers across Iran and Central Asia.","His successors, above all the Seleucid dynasty founded in 312 BCE, inherited this world and made Greek the language of power from Mesopotamia to Bactria."]},{t:"Language & formation",b:["The Greek used was Koine, the common dialect of the Hellenistic world, serving as the shared administrative and prestige language rather than a local mother tongue for most Iranians.","It appears on coin legends, royal edicts and civic inscriptions — from the edict of Antiochus III at Laodicea (Nahavand) to the Greek documents of the city of Ai-Khanoum on the Oxus."]},{t:"Woven into Iran",b:["The Seleucids founded Greek-style cities such as Seleucia and Laodicea across Iran, and even after the Parthians took the plateau, early Parthian kings still styled themselves 'Philhellene' and issued Greek-legend coinage.","Greek functioned as a language of administration, trade and display layered over the Iranian, Aramaic and other tongues already spoken by the population."]},{t:"Legacy",b:["As Parthian (Arsacid) power consolidated and the Sasanians later restored a thoroughly Iranian order, Greek faded from official use and died out as a living language in Iran by around the 3rd century CE.","It left a lasting residue: Greek loanwords in Middle Iranian, Hellenistic art and coinage traditions, and inscriptions that remain key sources for the history of ancient Iran."]}],
  refs:[{label:"Epigraphy ii. Greek inscriptions — Encyclopaedia Iranica",url:"https://www.iranicaonline.org/articles/epigraphy-ii/"},{label:"Seleucid Empire — Wikipedia",url:"https://en.wikipedia.org/wiki/Seleucid_Empire"}],
  related:["dyn:seleucid","dyn:parthian","ppl:bactrian","ppl:persians"],
  img:{file:"Antiochos I Soter Ai Khanoum mint.jpg",alt:"Silver coin of the Seleucid king Antiochos I Soter with Greek legend, Ai-Khanoum mint",credit:"Coin of Antiochos I, Ai-Khanoum mint · Wikimedia Commons"}
 },
 {
  id:"middle-mongolian", name:"Middle Mongolian in Iran", nameFa:"مغولی میانه در ایران", family:"Mongolic", branch:"Middle Mongolian",
  status:"extinct-language", langStatus:"extinct in Iran; died out as the Mongol ruling class assimilated", lang:"Middle Mongolian (Uyghur script)", span:"13th–16th c. CE", since:1256, color:"#9A6A3E",
  region:[[38.5,44.5],[38.6,48.8],[37.5,49.5],[36.3,49],[36.3,46],[36.9,44.8],[37.8,44.3]], labelAt:[37.8,47],
  lead:"The chancery tongue of the Mongol Ilkhans — written in Uyghur script on decrees and coins from Tabriz — that ruled Iran for a century and then dissolved into Persian.",
  episodes:[{t:"Origins & deep roots",b:["Middle Mongolian came to Iran with the conquests of Genghis Khan's descendants; in 1256 Hülegü Khan established the Ilkhanate, a Mongol realm centred on north-western Iran.","It belonged to the Mongolic language family and was the native speech of the conquering dynasty and its military-administrative elite, far removed from the Iranian and Turkic languages of the land."]},{t:"Language & formation",b:["The Ilkhanid chancery wrote Mongolian in the Uyghur-derived script adopted by the Mongol empire, using it at the upper levels of administration alongside Persian, Turkic and Arabic.","Surviving Ilkhanid decrees and letters, and coins bearing Mongolian legends, preserve this administrative stage of the language as it was used in Iran."]},{t:"Woven into Iran",b:["From capitals at Maragheh, Tabriz and later Soltaniyeh, the Ilkhans ruled Iran for nearly a century, and after them the Jalayirids continued Mongol traditions in the north-west.","Mongolian sat at the top of a layered bureaucracy in which the real working languages of the realm remained Persian and Turkic."]},{t:"Legacy",b:["The Mongol ruling class steadily assimilated — converting to Islam under Ghazan Khan and adopting Persian culture — so Mongolian ceased to be spoken in Iran and died out there by the later medieval period.","It survives in Iran only as a residue: Mongol and Turco-Mongol administrative and military vocabulary absorbed into Persian, and documents studied by historians of the Ilkhanate."]}],
  refs:[{label:"Il-Khanids i. Dynastic History — Encyclopaedia Iranica",url:"https://www.iranicaonline.org/articles/il-khanids-i-dynastic-history/"},{label:"Ilkhanate — Wikipedia",url:"https://en.wikipedia.org/wiki/Ilkhanate"}],
  related:["ppl:azeris","ppl:persians","ppl:khorasani-turks"],
  img:{file:"Abaqa Khan 2.jpg",alt:"Ilkhanid coin of Abaqa Khan",credit:"Ilkhanid coinage of Abaqa Khan · Wikimedia Commons"}
 },
 {
  id:"eastern-turkic", name:"Eastern Turkic (Chagatai) in Iran", nameFa:"ترکی شرقی (جغتایی) در ایران", family:"Turkic", branch:"Karluk / Chagatai",
  status:"extinct-language", langStatus:"extinct in Iran; its literary use in Khorasan ended as the Timurid east passed from Iranian rule", lang:"Eastern (Chagatai) Turkic", span:"13th–16th c. CE", since:1300, color:"#8E5E9E",
  region:[[37.5,56],[38,61],[36.5,63],[34,63.5],[33.5,59],[35,56.5],[36.5,55.5]], labelAt:[35.8,60],
  lead:"The courtly eastern Turkic of Herat and Khorasan that blossomed into Chagatai — the literary vehicle of Mir Ali-Shir Nava'i — before receding from Iran's eastern frontier.",
  episodes:[{t:"Origins & deep roots",b:["Eastern Turkic grew out of the Karluk Turkic of Central Asia and spread westward with the Mongol and Turco-Mongol conquests that swept across Khorasan from the 13th century.","Under the Chaghatayid and then Timurid dynasties it developed into a prestigious written idiom, distinct from the Oghuz Turkic spoken farther west in Iran."]},{t:"Language & formation",b:["This language matured into Chagatai, the great literary Turkic of Central Asia, written in Arabic script and deeply enriched with Persian and Arabic vocabulary and poetic forms.","Its supreme exponent, Mir Ali-Shir Nava'i (1441–1501), worked at the Timurid court of Herat and raised Chagatai to a vehicle capable of rivalling Persian in prestige."]},{t:"Woven into Iran",b:["Herat and the wider Khorasan — then part of the Iranian cultural and political world — became a leading centre of Chagatai letters alongside their flourishing Persian literature.","The language served as a courtly and literary medium for the Turco-Mongol ruling elite of the Timurid east, layered over a largely Persian-speaking society."]},{t:"Legacy",b:["As the Safavids drew Iran's frontier back and the Timurid east passed to the Uzbek Shaybanids and later Central Asian powers, Chagatai ceased to be cultivated within Iran and died out there.","It lived on outside Iran as the shared literary language of Central Asia into the early 20th century and is the ancestor of modern Uzbek and Uyghur."]}],
  refs:[{label:"Chaghatay Language and Literature — Encyclopaedia Iranica",url:"https://www.iranicaonline.org/articles/chaghatay-language-and-literature/"},{label:"Chagatai language — Wikipedia",url:"https://en.wikipedia.org/wiki/Chagatai_language"}],
  related:["ppl:khorasani-turks","ppl:persians","ppl:turkmen"],
  img:{file:"Folio from an album, Mir Ali Shir Nawa I, calligrapher, Afghanistan, Herat, late 15th century AD, Chagatai Turkish text in Nastaliq script, ink, gold, color on paper, decoupage - Cincinnati Art Museum - DSC04236.JPG",alt:"Album folio with Chagatai Turkic text in Nastaliq script, attributed to Mir Ali-Shir Nava'i, Herat, late 15th c.",credit:"Chagatai folio, Herat (Cincinnati Art Museum) · Wikimedia Commons"}
 },
 {
  id:"ajami-turkic", name:"Ajami Turkic", nameFa:"ترکی عجمی", family:"Turkic", branch:"Oghuz",
  status:"extinct-language", langStatus:"superseded by modern Azerbaijani; the early literary Oghuz of the Safavid court", lang:"Ajami (early Azeri) Turkic", span:"15th–18th c. CE", since:1450, color:"#C25F8D",
  region:[[38.6,44.8],[38.8,48.9],[37.8,50],[36,50.5],[34,52.5],[35.5,47],[37,45]], labelAt:[37.5,48],
  lead:"The early Oghuz Turkic of the Safavid court — the Turkic in which Shah Ismail wrote his verse — an older literary 'Ajami' tongue that grew into modern Azerbaijani.",
  episodes:[{t:"Origins & deep roots",b:["Oghuz Turkic spread into Azerbaijan and north-western Iran from the 11th century onward with the Seljuk migrations, gradually taking root alongside the region's Iranian languages.","By the time of the Qara Qoyunlu, Aq Qoyunlu and then the Safavids, it had become the everyday tongue of much of Azerbaijan and the Turkmen tribal confederations that backed these dynasties."]},{t:"Language & formation",b:["This early Oghuz literary language — later called 'Ajami' (Iranian) Turkic — crystallised as a written medium in the 15th–16th centuries, written in Arabic script and steeped in Persian.","Shah Ismail I, founder of the Safavid dynasty, composed a large body of poetry in it under the pen-name Khatā'i, and masters such as Fuzuli carried the tradition to its height."]},{t:"Woven into Iran",b:["Turkic was the court and camp language of the Safavids, used at Tabriz, Ardabil and later Isfahan among the Qizilbash elite, while Persian remained the language of chancery and high culture.","It thus formed a distinct Turkic literary register at the very heart of early modern Iranian statehood."]},{t:"Legacy",b:["Over the following centuries this older literary form was gradually superseded by modern Azerbaijani, so 'Ajami Turkic' in its early Safavid shape is no longer current as a living standard.","Its direct descendant, Azerbaijani, remains one of the most widely spoken languages of Iran, making this entry an ancestor-stage rather than a vanished branch."]}],
  refs:[{label:"Azerbaijani literature — Wikipedia",url:"https://en.wikipedia.org/wiki/Azerbaijani_literature"},{label:"Ismail I — Wikipedia",url:"https://en.wikipedia.org/wiki/Ismail_I"}],
  related:["ppl:azeris","dyn:safavid","ppl:qashqai","ppl:persians"],
  img:{file:"Ruler on his throne. Divan-i Khata'i, Tabriz, 1520 (Freer Gallery of Art, S1986.60).jpg",alt:"Folio from the Divan-i Khatā'i, Turkic poetry of Shah Ismail, Safavid Tabriz, 1520",credit:"Divan-i Khatā'i, Safavid Tabriz, 1520 (Freer Gallery) · Wikimedia Commons"}
 }

];

/* Main cities / districts / sites where each people is found — shown as text on
   each people's page (the ethnic geography is deliberately NOT drawn on the map). */
window.PEOPLE_PLACES = {
 persians:["Tehran","Isfahan","Shiraz","Mashhad","Yazd","Kerman","Qom","Kashan"],
 lurs:["Khorramabad","Yasuj","Shahr-e Kord (Bakhtiari)","Borujerd","Izeh","Aligudarz"],
 achomi:["Lar","Gerash","Evaz","Khonj","Bastak","Bandar Lengeh","(diaspora: Dubai, Bahrain, Kuwait)"],
 medes:["Ecbatana (Hamadan)","Rey (Rhages)","Kangavar","Nahavand"],
 parthians:["Nisa","Hecatompylos (Damghan)","Ctesiphon","Merv"],
 daylamites:["Daylam highlands (interior Gilan)","Rudbar","Lahijan","(as Buyids: Rey, Shiraz, Baghdad)"],
 kurds:["Sanandaj","Kermanshah","Mahabad","Saqqez","Bukan","Marivan","Ilam","Bijar"],
 gorani:["Hawraman (Uraman Takht, Palangan)","Paveh","Nowsud","Sarpol-e Zahab"],
 laki:["Nurabad (Delfan)","Kuhdasht","Harsin","Aleshtar","northern Lorestan & Ilam"],
 baloch:["Zahedan","Iranshahr","Chabahar","Khash","Saravan","Nikshahr"],
 caspian:["Rasht","Bandar-e Anzali","Lahijan","Langarud","Sari","Amol","Babol","Qaemshahr"],
 talysh:["Astara","Talesh (Hashtpar)","Masal","Rezvanshahr","(across the border: Lerik, Lankaran)"],
 tati:["Takestan","Harzand","Kho'in","Shahrud (Khalkhal)","villages of Qazvin, Zanjan & Alborz"],
 semnani:["Semnan","Sorkheh","Lasgerd","Sangsar (Mehdishahr)","Shahmirzad","Aftar"],
 "central-dialects":["Nain","Natanz","Khansar","Abyaneh","Khur","Sivand","Varzaneh","Zoroastrian quarters of Yazd & Kerman"],
 sogdians:["Samarkand","Bukhara","Panjikent (historical Sogdiana)"],
 bactrian:["Balkh (Bactra)","Surkh Kotal","Rabatak","(ancient Bactria, N Afghanistan)"],
 khwarezmian:["Khiva","Urgench","Toprak-Kala","(ancient Khwarezm, lower Amu Darya)"],
 "scythians-saka":["the Pontic–Caspian & Central-Asian steppe","Sakastan (Sistan: Zabol)","Khotan"],
 "sarmatians-alans":["the steppe north of the Caucasus","lower Don & Volga","(descendants: the Alans → Ossetians)"],
 yaghnobi:["Yaghnob valley (upper Zarafshan)","Zafarobod","(Sughd, Tajikistan)"],
 ossetians:["Vladikavkaz (North Ossetia)","Tskhinvali (South Ossetia)"],
 pashtuns:["Kandahar","Kabul","Ghazni","Jalalabad","Peshawar","Quetta"],
 pamiris:["Khorog (Gorno-Badakhshan)","the Wakhan","Ishkashim","(Pamir mountains)"],
 azeris:["Tabriz","Urmia","Ardabil","Zanjan","Khoy","Maragheh","Marand","(large communities in Tehran & Karaj)"],
 turkmen:["Gonbad-e Kavus","Bandar Torkaman","Aq Qala","Kalaleh","Maraveh Tappeh"],
 qashqai:["Firuzabad","Semirom","Farrashband","the pastures of Fars (around Shiraz)"],
 "khorasani-turks":["Bojnord","Quchan","Shirvan","Dargaz","Esfarayen"],
 khalaj:["Khalajestan (south of Tafresh)","Nowbaran","villages between Saveh, Qom & Arak"],
 "khuzestani-arabs":["Ahvaz","Khorramshahr","Abadan","Shadegan","Susangerd","Hoveyzeh"],
 assyrians:["Urmia","Tehran","Salmas","villages of the Urmia plain"],
 mandaeans:["Ahvaz","Khorramshahr","Shushtar","Dezful","(along the Karun & Dez)"],
 armenians:["New Julfa (Isfahan)","Tehran","Tabriz","Urmia","(St Thaddeus region, Maku)"],
 georgians:["Fereydunshahr","the Fereydan villages (western Isfahan province)"],
 circassians:["Aspas (Fars)","historical communities in Gilan, Mazandaran & Tehran"],
 jews:["Tehran","Isfahan","Shiraz","Hamadan","Yazd","Kashan"],
 "afro-iranians":["Bandar Abbas","Qeshm","Minab","Bushehr","Chabahar","(the southern coast)"],
 brahui:["border districts of Sistan & Baluchestan","(Kalat & Quetta, Pakistan)"],
 elamites:["Susa","Anshan (Tall-e Malyan)","Chogha Zanbil (Dur-Untash)","Haft Tappeh"],
 kassites:["Dur-Kurigalzu","the Luristan highlands","(ruled Babylon)"],
 gutians:["the central Zagros highlands (Gutium)","(briefly ruled Sumer)"],
 manneans:["Ziwiye","Hasanlu","south & east of Lake Urmia (Saqqez, Bukan)"],
 avestan:["eastern Iran / Airyanem Vaejah (Bactria-Margiana, greater Khorasan)","(liturgical today: Yazd & the Parsis of India)"],
 "old-persian":["Persepolis","Pasargadae","Susa","Behistun","(Fars & the Achaemenid heartland)"],
 "middle-persian":["Ctesiphon","Istakhr","Fars","(Zoroastrian centres of Yazd & Kerman)"]
};

/* Phase-3 city lists (extinct languages from the fa.wiki list) */
Object.assign(window.PEOPLE_PLACES, {
 "jiroft":["Jiroft","Konar Sandal","the Halil Rud valley, Kerman","Shahdad"],
 "lullubi":["Sar-e Pol-e Zahab","the central Zagros","the Sharazor plain"],
 "hurrians":["the northwestern Zagros","south of Lake Urmia","Urkesh","the Mannean lands"],
 "urartians":["around Lake Urmia","Bastam (Rusa-i URU.TUR)","Lake Van","Tushpa"],
 "old-shirazi":["Shiraz","Kazerun","Fars","Bishapur"],
 "old-azari":["Tabriz","Maragheh","Ardabil","historic Azerbaijan"],
 "jewish-aramaic":["Urmia","Salmas","Sanandaj","Bijar","Saqqez"],
 "greek-iran":["Seleucia","Laodicea (Nahavand)","Ai-Khanoum","Bactra"],
 "middle-mongolian":["Tabriz","Soltaniyeh","Maragheh"],
 "eastern-turkic":["Herat","Khorasan","Mashhad","Nishapur"],
 "ajami-turkic":["Tabriz","Ardabil","Isfahan"]
});
