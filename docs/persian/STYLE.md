# Persian translation guide — histoviz («یادگار ایران»)

histoviz is an atlas of Iranian history: a timeline, a map and encyclopaedia-style pages on kings,
places, peoples and themes, from the Palaeolithic to 1979. You translate its English content into Persian.

## Register and voice
- Write clear, fluent, modern written Persian, the way a good Persian encyclopaedia or a well-edited
  history book reads. Not archaic, not bureaucratic, not colloquial.
- Translate meaning, not words. Rebuild every sentence in natural Persian order (verb at the end,
  modifiers where Persian puts them). Split or join sentences when Persian reads better.
- Avoid calques of English structure: no «در حالی که» for every "while", no chains of «که … که»,
  no passive «توسط» (write «به دست …» or make the sentence active), no «می‌باشد» (use «است»),
  no «انجام دادن» padding (write «جنگید» not «جنگ را انجام داد»).
- Keep the source's tone: short, factual, vivid where the English is vivid.
- Do not add facts, opinions or hedges. Do not drop facts, numbers, names or qualifiers
  ("probably", "c.", "some scholars think" must survive).

## Native Persian words first — but never at the cost of clarity
The owner wants Persian-origin (Parsi) words instead of Arabic loans **wherever a natural, widely
understood Persian word exists**. Do not coin words or use rare purist words an educated reader
would have to look up. If the Persian alternative would sound strange, keep the common loan.

Prefer (loan → Persian):
میراث→یادگار · دوره/عصر→روزگار (دوره is acceptable when "روزگار" sounds odd)
منطقه→سرزمین/پهنه/ناحیه(keep ناحیه rarely) · منابع→سرچشمه‌ها · مرتبط→پیوسته/وابسته · موضوع→زمینه
مقایسه→سنجش · جزئیات→ریزه‌کاری‌ها/جزئیات (either) · تمدن→فرهنگ/شهرآیینی (prefer فرهنگ) · سلطنت→پادشاهی
امپراتوری (of Iran)→شاهنشاهی ; امپراتوری (Roman, Assyrian…)→امپراتوری is fine
حکومت کرد→فرمان راند/پادشاهی کرد · حاکم→فرمانروا · حکمران→فرمانروا · سلطه→چیرگی · غلبه→پیروزی/چیرگی
فتح کرد→گشود/گرفت · محاصره→در میان گرفتن/محاصره (both ok) · قتل→کشتن · مقتول→کشته · وفات→مرگ/درگذشت
تأسیس کرد→بنیاد نهاد/بنا کرد · مؤسس→بنیان‌گذار · احداث→ساختن · بنا (building)→ساختمان/بنا (both ok)
اثر→نشان/اثر (both ok) · آثار→یادمان‌ها/بازمانده‌ها/آثار · بقایا→بازمانده‌ها · کشف شد→پیدا شد/یافته شد
حفاری→کاوش · محوطهٔ باستانی→تپه/جایگاه باستانی/محوطه (محوطه ok when technical)
کتیبه→سنگ‌نبشته (stone), نبشته/کتیبه (other) · لوح→گل‌نبشته (clay tablet) · خط (script)→دبیره/خط (both ok)
شاعر→سراینده/شاعر (both ok; vary) · عالم/علما→دانشمند/دانشوران · کتاب ok · تألیف→نوشتن · مؤلف→نویسنده
قوم→تیره/مردم · قبیله→ایل/تیره · طایفه→تیره · جمعیت→مردم/شمار مردم · ساکن شد→جای گرفت/نشست
سیاسی→(keep) · اقتصاد→(keep) · تجارت→بازرگانی · تاجر→بازرگان · ثروت→دارایی/توانگری · مالیات→باج/مالیات
جنگ ok · لشکر/سپاه→سپاه · عسکر/قشون→سپاه · شکست داد ok · صلح→آشتی/صلح (آشتی preferred) · معاهده→پیمان
مذهب/دین→دین/آیین · معبد→پرستشگاه/نیایشگاه · مقبره→آرامگاه · قبر→گور · جسد→پیکر · روحانی (موبد/…)
مهم→برجسته/مهم (vary) · اصلی→بنیادین/اصلی · شروع→آغاز · پایان ok · اول→نخست/نخستین · آخر→واپسین/پایانی
قبل/بعد→پیش/پس · قرن→سده · هزاره ok · سال ok · تاریخ (history)→گذشته/تاریخ (keep in fixed terms)
حدود (approx.)→نزدیک به/حدود · تقریباً→کم‌وبیش/نزدیک به · بسیار ok · حتی ok · فقط→تنها
Keep ordinary loans that have no living Persian rival: سکه، موزه، جمهوری، علم، فلسفه، شهر، کتاب، حرم، مسجد،
خلیفه/خلافت (as titles), اسلام، قرآن، سلطان (title), امیر (title), وزیر.

## Names
- Use `glossary.json` (English → Persian) for every name it lists. Never invent a second spelling.
- Iranian rulers take their Iranian names: Darius داریوش, Xerxes خشایارشا, Artaxerxes اردشیر,
  Cyrus کوروش, Cambyses کمبوجیه, Arsaces اشک, Mithridates مهرداد, Phraates فرهاد, Vologases بلاش,
  Khosrow/Chosroes خسرو, Kavadh قباد, Peroz پیروز, Bahram بهرام, Hormizd هرمز, Yazdegerd یزدگرد,
  Shapur شاپور, Narseh نرسی, Ardashir اردشیر. Regnal numbers in Persian ordinal form:
  «داریوش یکم», «خسرو دوم», «شاپور سوم» (not «اول/دوم» with Arabic اول — use «یکم»).
- Greek/Roman/foreign names: the usual Persian form (Alexander اسکندر, Seleucus سلوکوس,
  Antiochus آنتیوخوس, Herodotus هرودوت, Gordian III گوردیان سوم, Valerian والرین).
- Places: the Persian name (Susa شوش, Ecbatana هگمتانه, Persepolis تخت جمشید, Ctesiphon تیسفون,
  Rhages/Rey ری, Bactria باختر, Sogdiana سغد, Arachosia رخج, Margiana مرو, Hyrcania گرگان/هیرکانی,
  Chorasmia خوارزم, Mesopotamia میان‌رودان, Caspian Sea دریای کاسپین/دریای خزر (use «دریای کاسپین»),
  Persian Gulf خلیج فارس, Euphrates فرات, Tigris دجله, Oxus جیحون/آمودریا, Jaxartes سیحون).
- A name not in the glossary: use the standard form found in Persian scholarship / Persian Wikipedia.
  Add it to your batch's `names` list so the glossary can be updated.
- Proper titles: King of Kings شاهنشاه, satrap ساتراپ/شهربان (use «شهربان»), sukkalmah سوکل‌مخ.

## Numbers, dates, punctuation
- Persian digits (۰۱۲۳۴۵۶۷۸۹) everywhere, with ٬ as thousands separator: ۱٬۷۵۵.
- BCE → «پ.م.», CE → «م.» only where the English shows it; "c." → «حدود» or «نزدیک به»;
  centuries: "5th century BCE" → «سدهٔ پنجم پ.م.»; "7th millennium BCE" → «هزارهٔ هفتم پ.م.».
- Ranges with the en dash as in the source: «۵۵۰–۳۳۰ پ.م.».
- Persian punctuation: ، ؛ ؟ « » . Use ZWNJ (U+200C, نیم‌فاصله) correctly: می‌، نمی‌، ها، ترین، ‌ای، ‌اند،
  compound words (سنگ‌نبشته، شاهنشاهی، بنیان‌گذار). Kasre-ezafe on ه as «هٔ» (خانهٔ, سدهٔ).
- Use «ی» and «ک» (Persian), never Arabic «ي»/«ك».
- Keep Latin only for technical catalogue codes (e.g. "DNa", "CDLI", "P008019", museum inventory numbers).

## What not to translate
- ids, file names, URLs, coordinates, numbers used as data, colour codes.
- Book/article titles in references stay as they are (references are not part of these batches).

## Output
Write valid JSON (UTF-8), with exactly the same keys/structure as the input, only the English string
values replaced by Persian. Escape double quotes inside strings. Validate the file with
`node -e 'JSON.parse(require("fs").readFileSync(FILE,"utf8"))'` before finishing.

## Clarifications (added after the first batches)
- "Persian" as an adjective: «فارسی» only for the language and its literature; «ایرانی» for art, carpets,
  gardens, architecture, the empire's people; «پارسی» for the ancient people of Pārsa/Fars.
- "Parthians": «اشکانیان» for the dynasty and state; «پارتیان» for the people and their language (Parthian «پارتی»).
- Regnal numbers follow the glossary; if a ruler is the only one of the name, no number is needed.
- "Queen" of an Iranian dynasty → «شهبانو» (or «بانو» in a name), not «ملکه»; foreign queens may keep «ملکه».
- "Seleucid Empire" → «شاهنشاهی سلوکی» is the site's fixed name; plain "empire" for non-Iranian states → «امپراتوری».
- The Parthian queen Musa → «موزا».
