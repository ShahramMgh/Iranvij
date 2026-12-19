/* histoviz — home page: a voice of the day, from the cleaned recordings (js/listen.js, data/audio/).
   One group a day from those with good sound and a full transcript, starting at the day's clip. */
(function () {
  "use strict";
  var el = document.getElementById("hvVoice"); if (!el || !window.HV_LISTEN_MINI) return;
  var fa = window.HV_LANG === "fa";
  var KEYS = ["dolma--gilaki", "wowa--kurdish_central_sanandaj", "dolma--hawrami", "wowa--tati_hazarrudi", "dolma--southern_kurdish",
    "wowa--vafsi_gurchani", "wowa--persian_new", "wowa--gorani_gawraju", "dolma--laki_kurdish", "wowa--balochi_coastal", "wowa--bashkardi_northern"];
  var day = Math.floor(Date.now() / 864e5);
  window.HV_LISTEN_MINI(el, null, function (name) { return (fa ? "صدای روز: " : "Voice of the day: ") + name; }, KEYS[day % KEYS.length], day);
})();
