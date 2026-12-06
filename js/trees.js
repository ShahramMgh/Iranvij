/* ============================================================
   histoviz — dynasty family trees, shown on kingdom pages.
   Node: {n:name, r:reign, id:event id (links the node), k:1 reigned,
          m:{n,id} spouse, d:1 link debated or indirect (dashed), note, c:[children]}
   Genealogies follow standard modern reference works; uncertain links are marked.
   ============================================================ */
window.TREES={
achaemenid:{note:"The early line from Teispes follows Darius I's own genealogy at Bisotun, which many historians think was shaped to legitimise his rule.",
 root:{n:"Achaemenes",id:"e546",note:"eponymous ancestor",c:[
  {n:"Teispes",id:"e312",k:1,c:[
   {n:"Cyrus I",id:"e313",k:1,d:1,c:[
    {n:"Cambyses I",id:"e314",k:1,m:{n:"Mandane",id:"e794"},c:[
     {n:"Cyrus II, the Great",id:"e266",k:1,r:"559–530 BCE",c:[
      {n:"Cambyses II",id:"e267",k:1,r:"530–522 BCE"},
      {n:"Bardiya",id:"e315",k:1,r:"522 BCE"},
      {n:"Atossa",id:"e896",note:"queen of Darius I, mother of Xerxes"}]}]}]},
   {n:"Ariaramnes",id:"e428",d:1,c:[
    {n:"Arsames",id:"e429",c:[
     {n:"Hystaspes",note:"satrap of Parthia",c:[
      {n:"Darius I, the Great",id:"e268",k:1,r:"522–486 BCE",m:{n:"Atossa",id:"e896"},c:[
       {n:"Xerxes I",id:"e269",k:1,r:"486–465 BCE",c:[
        {n:"Artaxerxes I",id:"e270",k:1,r:"465–424 BCE",c:[
         {n:"Xerxes II",id:"e426",k:1,r:"424 BCE"},
         {n:"Sogdianus",id:"e427",k:1,r:"424–423 BCE"},
         {n:"Darius II",id:"e271",k:1,r:"423–404 BCE",m:{n:"Parysatis",id:"e898"},c:[
          {n:"Artaxerxes II",id:"e272",k:1,r:"404–358 BCE",c:[
           {n:"Artaxerxes III",id:"e273",k:1,r:"358–338 BCE",c:[
            {n:"Artaxerxes IV (Arses)",id:"e316",k:1,r:"338–336 BCE"}]}]},
          {n:"Cyrus the Younger",id:"e083",note:"fell at Cunaxa, 401 BCE"},
          {n:"Ostanes",c:[{n:"Arsames",c:[
           {n:"Darius III",id:"e274",k:1,r:"336–330 BCE"}]}]}]}]}]}]}]}]}]}]}]}},

sasanian:{note:"Usurpers from outside the house (Bahram Chobin, Shahrbaraz) and the short-lived rulers of 630–632 whose parentage is unclear are left out.",
 root:{n:"Sasan",id:"e819",note:"eponymous ancestor",c:[
  {n:"Pabag",id:"e820",k:1,d:1,note:"son or son-in-law of Sasan, sources differ",c:[
   {n:"Shapur",id:"e871",k:1,r:"c. 208–211"},
   {n:"Ardashir I",id:"e277",k:1,r:"224–242",c:[
    {n:"Shapur I",id:"e278",k:1,r:"240–270",c:[
     {n:"Hormizd I",id:"e326",k:1,r:"270–273"},
     {n:"Bahram I",id:"e327",k:1,r:"273–276",c:[
      {n:"Bahram II",id:"e328",k:1,r:"276–293",c:[
       {n:"Bahram III",id:"e400",k:1,r:"293"}]}]},
     {n:"Narseh",id:"e329",k:1,r:"293–302",c:[
      {n:"Hormizd II",id:"e330",k:1,r:"302–309",c:[
       {n:"Adur Narseh",id:"e508",k:1,r:"309"},
       {n:"Shapur II",id:"e279",k:1,r:"309–379",c:[
        {n:"Shapur III",id:"e401",k:1,r:"383–388",c:[
         {n:"Bahram IV",id:"e332",k:1,r:"388–399"},
         {n:"Yazdegerd I",id:"e333",k:1,r:"399–420",d:1,note:"some sources make him a son of Bahram IV",c:[
          {n:"Shapur IV",id:"e548",k:1,r:"420"},
          {n:"Bahram V (Gur)",id:"e280",k:1,r:"420–438",c:[
           {n:"Yazdegerd II",id:"e334",k:1,r:"438–457",c:[
            {n:"Hormizd III",id:"e437",k:1,r:"457–459"},
            {n:"Peroz I",id:"e335",k:1,r:"459–484",c:[
             {n:"Kavad I",id:"e337",k:1,r:"488–496, 498–531",c:[
              {n:"Khosrow I (Anushirvan)",id:"e281",k:1,r:"531–579",c:[
               {n:"Hormizd IV",id:"e338",k:1,r:"579–590",c:[
                {n:"Khosrow II (Parviz)",id:"e282",k:1,r:"590–628",m:{n:"Shirin",id:"e900"},c:[
                 {n:"Kavad II",id:"e340",k:1,r:"628",c:[
                  {n:"Ardashir III",id:"e402",k:1,r:"628–630"}]},
                 {n:"Boran",id:"e341",k:1,r:"629–630, 631–632"},
                 {n:"Azarmidokht",id:"e403",k:1,r:"630–631"},
                 {n:"Shahriyar",c:[
                  {n:"Yazdegerd III",id:"e283",k:1,r:"632–651"}]}]}]}]}]},
             {n:"Jamasp",id:"e438",k:1,r:"496–498"}]},
            {n:"Balash",id:"e336",k:1,r:"484–488"}]}]}]}]}]},
       {n:"Ardashir II",id:"e331",k:1,r:"379–383"}]}]}]}]}]}]}},

safavid:{note:"Ismail III, a figurehead raised by Karim Khan Zand, descended from the house through his mother.",
 root:{n:"Ismail I",id:"e284",k:1,r:"1501–1524",c:[
  {n:"Tahmasp I",id:"e285",k:1,r:"1524–1576",c:[
   {n:"Ismail II",id:"e385",k:1,r:"1576–1577"},
   {n:"Pari Khan Khanum",id:"e904",note:"princess and kingmaker"},
   {n:"Mohammad Khodabanda",id:"e386",k:1,r:"1578–1587",c:[
    {n:"Abbas I, the Great",id:"e286",k:1,r:"1588–1629",c:[
     {n:"Mohammad Baqer (Safi Mirza)",note:"killed on his father's orders, 1615",c:[
      {n:"Safi",id:"e287",k:1,r:"1629–1642",c:[
       {n:"Abbas II",id:"e288",k:1,r:"1642–1666",c:[
        {n:"Suleiman I",id:"e289",k:1,r:"1666–1694",c:[
         {n:"Sultan Husayn",id:"e290",k:1,r:"1694–1722",c:[
          {n:"Tahmasp II",id:"e387",k:1,r:"1722–1732",c:[
           {n:"Abbas III",id:"e423",k:1,r:"1732–1736"}]},
          {n:"Ismail III",id:"e424",k:1,r:"1750–1773",d:1,note:"through a daughter"}]}]}]}]}]}]}]}]}]}}
};
