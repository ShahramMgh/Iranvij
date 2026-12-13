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
