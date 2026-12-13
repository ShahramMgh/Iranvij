/* Persian text for glossary.html and glossary-word.html (see js/fa-pages.js) */
window.FA_PAGES = window.FA_PAGES || {};
(function () {
  var common = {
    "The Iranian Heritage": "یادگار ایران", "Atlas of 100,000 years": "اطلس صد هزار سال",
    "Glossary": "واژه‌نامه", "Dialects of Iran": "گویش‌های ایران", "Research": "پژوهش", "Languages": "زبان‌ها", "Home": "خانه",
    "Enter the atlas →": "ورود به اطلس ←",
    "Part of the research project Dialects of Iran of The Iranian Heritage atlas. Every form is cited to its book and page; forms marked as OCR may still hold reading errors.":
      "بخشی از پروژهٔ پژوهشی <a href=\"dialects.html\">گویش‌های ایران</a> در اطلس یادگار ایران. هر واژه با کتاب و صفحه‌اش آمده است؛ واژه‌هایی که با OCR خوانده شده‌اند ممکن است هنوز خطای خوانش داشته باشند.",
    "Glossary of Iran's dialects — The Iranian Heritage": "واژه‌نامهٔ گویش‌های ایران — یادگار ایران"
  };
  window.FA_PAGES["glossary"] = Object.assign({}, common, {
    "Glossary of Iran's dialects Every word read so far from the dialect books, grouped by meaning": "واژه‌نامهٔ گویش‌های ایران <span>همهٔ واژه‌هایی که تاکنون از کتاب‌های گویشی خوانده شده، دسته‌بندی‌شده بر پایهٔ معنا</span>",
    "Each meaning has its own page, with the word in every dialect that records it, the Persian word, the book and page it comes from, and how reliably it was read. The glossary grows as more books are read.":
      "هر معنا صفحهٔ خود را دارد: واژه در هر گویشی که آن را ثبت کرده، واژهٔ فارسی، کتاب و صفحه‌ای که از آن آمده، و اینکه خوانش آن چه اندازه درست است. با خوانده شدن کتاب‌های بیشتر، این واژه‌نامه بزرگ‌تر می‌شود.",
    "Each disc is a dialect; its size shows how many words come from it. Click a disc to list its words.": "هر دایره یک گویش است و اندازه‌اش شمار واژه‌های آن را نشان می‌دهد. برای دیدن واژه‌های یک گویش، روی دایره‌اش بزنید.",
    "Dialects": "گویش‌ها", "Meanings": "معناها"
  });
  window.FA_PAGES["glossary-word"] = Object.assign({}, common, {
    "Comments": "دیدگاه‌ها",
    "Do you know this word in your own dialect, or see a reading error? Write it here.": "این واژه را در گویش خودتان می‌شناسید، یا خطایی در خوانش می‌بینید؟ اینجا بنویسید."
  });
})();
Object.assign(window.FA_PAGES["glossary"], {
  "How to use": "راهنما", "Browse the words": "گشت در واژه‌ها", "Map": "نقشه", "The dialects": "گویش‌ها", "Related": "پیوسته‌ها",
  "How to use the glossary": "راهنمای واژه‌نامه",
  "Find a meaning. Type a Persian word, such as آب or مادر, or a dialect form in Latin letters, such as dey. Or browse without typing: pick a letter of the alphabet, a category or a dialect.":
    "<b>معنایی را پیدا کنید.</b> واژه‌ای فارسی بنویسید، مانند آب یا مادر، یا شکلی گویشی به حروف لاتین، مانند dey. یا بی‌نوشتن بگردید: حرفی از الفبا، دسته‌ای یا گویشی را برگزینید.",
  "Open its page. Each meaning has a page with a map of its forms, the word in every dialect that records it, and the book and page each form comes from.":
    "<b>برگه‌اش را بگشایید.</b> هر معنا برگه‌ای دارد با نقشهٔ شکل‌هایش، واژه در هر گویشی که آن را ثبت کرده، و کتاب و صفحه‌ای که هر شکل از آن آمده است.",
  "Compare at a glance. Switch to the table to see the meanings shared by several dialects side by side, one column per dialect.":
    "<b>یک‌نگاه بسنجید.</b> به جدول بروید تا معناهایی را که در چند گویش آمده‌اند کنار هم ببینید، هر گویش در یک ستون.",
  "How each form was read:": "هر شکل چگونه خوانده شده:",
  "read from the page image": "خوانده از تصویر صفحه", "OCR, both spellings agree": "OCR، دو نوشتار هم‌خوان", "OCR corrected in review, to check": "خطای OCR در بازبینی درست شد، بررسی شود",
  "OCR, not yet checked": "OCR، هنوز بررسی نشده", "doubtful reading": "خوانش نامطمئن",
  "By letter": "بر پایهٔ حرف", "By category": "بر پایهٔ دسته", "By dialect": "بر پایهٔ گویش",
  "Most words are recorded in one book only: the books choose different words. The meanings shared by several dialects are the ones to compare.":
    "بیشتر واژه‌ها تنها در یک کتاب آمده‌اند، چون هر کتاب واژه‌های دیگری را برگزیده است. معناهایی که در چند گویش آمده‌اند برای سنجش به کار می‌آیند.",
  "Each dialect comes from one book. Its most widely shared words are listed for a quick start.": "هر گویش از یک کتاب آمده است. پرکاربردترین واژه‌های مشترکش برای آغاز در اینجا آمده‌اند.",
  "Dialects of Iran →": "<a href=\"dialects.html\" style=\"color:inherit;text-decoration:none\">گویش‌های ایران ←</a>",
  "The research project behind the glossary: the books, how they are read, and the comparisons between dialects.": "پروژهٔ پژوهشی پشتِ این واژه‌نامه: کتاب‌ها، شیوهٔ خواندنشان، و سنجش گویش‌ها با هم.",
  "How far apart are the dialects? →": "<a href=\"dialects.html#distances\" style=\"color:inherit;text-decoration:none\">گویش‌ها چه اندازه از هم دورند؟ ←</a>",
  "A first measurement of the distances between the south-western dialects, with its limits.": "نخستین سنجش فاصلهٔ گویش‌های جنوب‌باختری، با محدودیت‌هایش.",
  "Languages of Iran →": "<a href=\"languages.html\" style=\"color:inherit;text-decoration:none\">زبان‌های ایران ←</a>",
  "The written languages of ancient Iran, from Elamite and Old Persian to Middle Persian, Parthian and Sogdian.": "زبان‌های نوشتاری ایران باستان، از ایلامی و پارسی باستان تا پارسی میانه، پارتی و سغدی.",
  "Before the Iranian languages →": "<a href=\"pre-iranian-layers.html\" style=\"color:inherit;text-decoration:none\">پیش از زبان‌های ایرانی ←</a>",
  "A search for words and place names older than the Iranian languages in western and south-western Iran.": "جستجوی واژه‌ها و نام‌جای‌هایی کهن‌تر از زبان‌های ایرانی در باختر و جنوب‌باختری ایران."
});
