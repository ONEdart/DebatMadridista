/**
 * ChatApp: A fully-featured rule-based chat simulator
 * Author: Asisten Kamu
 * Date: 2025-05-12
 */

class ChatApp {
  constructor(config) {
    // Elemen DOM utama
    this.chatWindow    = document.getElementById(config.selectors.chatWindow);
    this.chatForm      = document.getElementById(config.selectors.chatForm);
    this.userInput     = document.getElementById(config.selectors.userInput);
    this.userScoreEl   = document.getElementById(config.selectors.userScore);
    this.fanEmotionEl  = document.getElementById(config.selectors.fanEmotion);
    this.clearBtn      = config.selectors.clearBtn ? document.getElementById(config.selectors.clearBtn) : null;
    this.exportBtn     = config.selectors.exportBtn ? document.getElementById(config.selectors.exportBtn) : null;

    // State
    this.userScore        = 0;
    this.fanEmotionLevel  = 0; // 0: 😐, 1: 😠, 2: 🤬
    this.emotions         = ['😐','😠','🤬'];
    this.rules            = this._buildRules();
    this.fallbacks        = this._buildFallbacks();
    this.conversationLog  = [];

    // Init
    this._bindEvents();
    this._welcomeMessage();
    this._updateScoreBoard();
  }

// Definisikan rules dengan pola, skor, delta emosi, dan template respons
_buildRules() {
  return [
    // 1. Barcelona bashing
    {
      name: 'Barcelona bashing',
      pattern: /\bbarcelona\b/i,
      scoreDelta: 2,
      emotionDelta: +1,
      responses: [
        "Barcelona? Kami sudah libas mereka 3-0, coba lagi!",
        "Lupakan Barca, mereka tak sebanding dengan Madrid!",
        "Barça? Haha, biar kami ajari pelajaran!"
      ]
    },
    // 2. Wasit
    {
      name: 'Wasit',
      pattern: /\bwasit\b/i,
      scoreDelta: 1,
      emotionDelta: +1,
      responses: [
        "Wasit? Kalau jelek, Madrid tetap gol, bro.",
        "Wasit apapun, Madrid tetap unggul!",
        "Stop ngambek sama wasit, fokus ke gol!"
      ]
    },
    // 3. UCL / Champions League
    {
      name: 'UCL Challenge',
      pattern: /\b(ucl|champions)\b/i,
      scoreDelta: 3,
      emotionDelta: +1,
      responses: [
        "15 UCL, selamat mencoba menyamainya!",
        "UCL? Hitung sendiri tuh piala kami!",
        "Piala Champions? Udah kebayang banyaknya!"
      ]
    },
    // 4. Messi mention
    {
      name: 'Messi mention',
      pattern: /\bmessi\b/i,
      scoreDelta: 2,
      emotionDelta: +1,
      responses: [
        "Messi? Paling cuma cameo, Madrid tetap Raja.",
        "Messi kemana-mana, Madrid kemana-mana juga!",
        "Jangan bahas Messi, bahas trofi Madrid!"
      ]
    },
    // 5. General insult
    {
      name: 'General insult',
      pattern: /\b(goblok|tolol|bodoh)\b/i,
      scoreDelta: 1,
      emotionDelta: +1,
      responses: [
        "Santai, bro. Buktiin di lapangan aja!",
        "Semangat dong, jangan asal maki!",
        "Emosi nggak bikin Madrid kalah!"
      ]
    },
    // 6. Ronaldo mention
    {
      name: 'Ronaldo mention',
      pattern: /\bronald(o|u)\b/i,
      scoreDelta: 2,
      emotionDelta: +1,
      responses: [
        "Ronaldo? Dulu ya, sekarang Madrid yang bersinar!",
        "CR7? Stats Madrid tetap paling joss!",
        "Ronaldo kemana, Madrid kemana juga!"
      ]
    },
    // 7. Atletico bashing
    {
      name: 'Atletico bashing',
      pattern: /\batletico\b/i,
      scoreDelta: 2,
      emotionDelta: +1,
      responses: [
        "Atleti? Cuma finis kedua terus!",
        "Griezmann alias pelarian ke Madrid!",
        "Atletico? Cuma tim pinjaman!"
      ]
    },
    // 8. PSG bashing
    {
      name: 'PSG bashing',
      pattern: /\bpsg\b/i,
      scoreDelta: 2,
      emotionDelta: +1,
      responses: [
        "PSG? Duit banyak, tapi mental tipis!",
        "Paris? Madrid tetap ikon sejati!",
        "PSG? Berapa banyak piala sejati mereka?"
      ]
    },
    // 9. Financial Fair Play
    {
      name: 'Financial Fair Play',
      pattern: /\bfair play\b|\bffp\b/i,
      scoreDelta: 1,
      emotionDelta: +1,
      responses: [
        "Madrid main fair, tapi tetap juara!",
        "FFP? Madrid compliant sejak dulu!",
        "Keuangan Madrid selalu tertib."
      ]
    },
    // 10. VAR controversy
    {
      name: 'VAR',
      pattern: /\bvar\b/i,
      scoreDelta: 1,
      emotionDelta: +1,
      responses: [
        "VAR? Tetap aja Madrid menang!",
        "Salah VAR gimana? Madrid tetap solid!",
        "VAR atau tidak, gol Madrid sah!"
      ]
    },
    // 11. Injury excuse
    {
      name: 'Injury excuse',
      pattern: /\binjury|cedera\b/i,
      scoreDelta: 1,
      emotionDelta: +1,
      responses: [
        "Cedera? Roster Madrid gede, tetap gas!",
        "Injury list panjang? Jadwal masih dipenuhi.",
        "Cedera bukan alasan, kemenangan tetap!",
      ]
    },
    // 12. El Clasico history
    {
      name: 'El Clasico history',
      pattern: /\b(el clasico)\b/i,
      scoreDelta: 2,
      emotionDelta: +1,
      responses: [
        "El Clasico? Statistik Madrid menang tipis!",
        "Sejarah El Clasico milik Madrid!",
        "Baru ingat El Clasico? Madrid rajanya."
      ]
    },
    // 13. Kit sponsor
    {
      name: 'Kit sponsor',
      pattern: /\bsponsor\b|\bkit\b/i,
      scoreDelta: 1,
      emotionDelta: +1,
      responses: [
        "Sponsor Madrid langganan piala!",
        "Kit Madrid terjual jutaan.",
        "Sponsor bukan segalanya, trofi bicara."
      ]
    },
    // 14. Transfer market
    {
      name: 'Transfer market',
      pattern: /\btransfer\b|\bmarkt\b/i,
      scoreDelta: 1,
      emotionDelta: +1,
      responses: [
        "Madrid beli pemain bintang, juara juga.",
        "Transfer Madrid selalu top!",
        "Mau transfer? Pantau daftar juara kami."
      ]
    },
    // 15. Youth academy
    {
      name: 'Youth academy',
      pattern: /\bacademy\b|\bmuda\b/i,
      scoreDelta: 1,
      emotionDelta: +1,
      responses: [
        "La Fábrica hasilkan talenta juara!",
        "Academy Madrid the best di dunia!",
        "Talenta muda Madrid merajalela."
      ]
    },
    // 16. Derby lokal
    {
      name: 'Derby lokal',
      pattern: /\b(derby madrid)\b|\bderbi\b/i,
      scoreDelta: 1,
      emotionDelta: +1,
      responses: [
        "Derbi? Madrid tetap pemenang abadi!",
        "Derby city? Madrid gaya khas!",
        "Derbi tak ubahnya pelajaran menang."
      ]
    },
    // 17. Tactical analysis
    {
      name: 'Tactical analysis',
      pattern: /\btactics?\b|\bformasi\b/i,
      scoreDelta: 1,
      emotionDelta: +1,
      responses: [
        "Formasi Madrid fleksibel, selalu juara.",
        "Taktik Madrid bikin lawan bingung!",
        "Analisis? Madrid terlalu inovatif."
      ]
    },
    // 18. Coaching praise/insult
    {
      name: 'Coach comment',
      pattern: /\b(zidane|ancelotti|coaches?)\b/i,
      scoreDelta: 1,
      emotionDelta: +1,
      responses: [
        "Pelatih Madrid legenda sejati!",
        "Zidane atau Ancelotti, tetap juara.",
        "Pelatih lain kalah pamor."
      ]
    },
    // 19. Media hype
    {
      name: 'Media hype',
      pattern: /\b(media)\b|\bhype\b/i,
      scoreDelta: 1,
      emotionDelta: +1,
      responses: [
        "Media? Fokus ke lapangan, bukan gosip!",
        "Hype Madrid alami, bukan rekayasa.",
        "Media bilang? Trofi lebih berbicara."
      ]
    },
    // 20. Ticket price
    {
      name: 'Ticket price',
      pattern: /\b(ticket|harga tiket)\b/i,
      scoreDelta: 1,
      emotionDelta: +1,
      responses: [
        "Tiket mahal? Kualitas pertunjukan setimpal!",
        "Supporter Madrid loyal bayar mahal.",
        "Harga tiket kecil untuk momen besar."
      ]
    },
    {
      name: 'Ronaldo mention',
      pattern: /\bronald[oó]\b/i,
      scoreDelta: 2,
      emotionDelta: +1,
      responses: [
        "Ronaldo? Dia hebat, tapi Madrid tetap nomor satu!",
        "CR7 bagus, tapi trofi kita lebih banyak.",
        "Bicara Ronaldo? Pastikan kamu hitung gol Madrid juga!"
      ]
    },
    {
      name: 'Tiki-taka',
      pattern: /\btiki[- ]taka\b/i,
      scoreDelta: 1,
      emotionDelta: +1,
      responses: [
        "Tiki-taka? Kita punya gaya sendiri—efektif dan tajam!",
        "Main pelan? Madrid suka serang balik kilat.",
        "Tiki-taka emang lucu, tapi trofi bicara lebih lantang."
      ]
    },
    {
      name: 'Transfer gossip',
      pattern: /\b(real madrid (beli|transfer)).*?\b/i,
      scoreDelta: 2,
      emotionDelta: +1,
      responses: [
        "Transfer? Kita selalu di depan di bursa!",
        "Bursa transfer? Kabarnya kita incar yang terbaik.",
        "Tenang, Madrid selalu jago bisnis di transfer."
      ]
    },
    {
      name: 'Los blancos',
      pattern: /\blos blancos\b/i,
      scoreDelta: 1,
      emotionDelta: 0,
      responses: [
        "Los Blancos selamanya!",
        "Identitas Madrid: Los Blancos sejati.",
        "Los Blancos? Kami bangga menyandangnya."
      ]
    },
    {
      name: 'Derby Madrid',
      pattern: /\bderby (madrid|derbi)\b/i,
      scoreDelta: 2,
      emotionDelta: +1,
      responses: [
        "Derbi Madrid itu panas—selalu menegangkan!",
        "Hala Madrid di derby! Jangan takut kalah.",
        "Derby? Kami selalu siap rebut kemenangan."
      ]
    },
    {
      name: 'Legenda klub',
      pattern: /\b(puskas|butragueño|raul)\b/i,
      scoreDelta: 2,
      emotionDelta: 0,
      responses: [
        "Legenda? Mereka fondasi kejayaan Madrid.",
        "Dari Puskás sampai Raúl, sejarah kita luar biasa.",
        "Sebut nama legenda, hormati trofi yang mereka bawa!"
      ]
    },
    {
      name: 'Kit musim ini',
      pattern: /\b(kit|jersey).*(202[2-5])\b/i,
      scoreDelta: 1,
      emotionDelta: 0,
      responses: [
        "Kit keren! Tapi performa di lapangan yang utama.",
        "Jersey baru? Pastikan kamu pakai di stadion!",
        "Desain kit oke, tapi trofi tetap target utama."
      ]
    },
    {
      name: 'El Clasico',
      pattern: /\bel clasico\b/i,
      scoreDelta: 3,
      emotionDelta: +1,
      responses: [
        "El Clásico spektakuler! Siap-siap dibantai.",
        "Clásico? Kami tunjukkan siapa raja di lapangan!",
        "El Clásico: momen favorit Madridisti se-dunia."
      ]
    },
    {
      name: 'Taktik Klopp',
      pattern: /\bklopp\b/i,
      scoreDelta: 1,
      emotionDelta: 0,
      responses: [
        "Klopp hebat, tapi Zidane juga bukan kaleng-kaleng!",
        "Taktik Klopp vs Madrid? Mari buktikan di lapangan.",
        "Liverpool vs Madrid: duel pelatih papan atas."
      ]
    },
    {
      name: 'VAR controversy',
      pattern: /\bvar\b/i,
      scoreDelta: 1,
      emotionDelta: +1,
      responses: [
        "VAR? Bagus atau buruk, Madrid tetap menang!",
        "Kontroversi VAR? Kita fokus main bersih.",
        "Wasit teknologi, kita hadapi dengan gol."
      ]
    },
    {
      name: 'Sejarah klub',
      pattern: /\b(sejarah madrid|founded|didirikan)\b/i,
      scoreDelta: 1,
      emotionDelta: 0,
      responses: [
        "Didirikan 6 Maret 1902, perjalanan panjang penuh trofi!",
        "Sejarah Madrid: lebih dari 100 tahun kejayaan.",
        "Kita bangga akan akar dan cerita klub ini."
      ]
    },
    {
      name: 'Fans ultras',
      pattern: /\b(ultras|peñarol|ultra)\b/i,
      scoreDelta: 1,
      emotionDelta: +1,
      responses: [
        "Ultras? Kita cinta semua suporter, tenang aja!",
        "Tak perlu ekstrem, kasih dukungan positif aja.",
        "Ultras bisa hype, tapi hormati rival juga."
      ]
    },
    {
      name: 'Goal cepat',
      pattern: /\b(gol awal|min(\d{1,2}))\b/i,
      scoreDelta: 1,
      emotionDelta: +1,
      responses: [
        "Gol cepat? Madrid suka serangan kilat!",
        "Minut awal panas, wasit pun kaget!",
        "Tim lain kesiangan, Madrid sudah unggul."
      ]
    },
    {
      name: 'Duel X vs Y',
      pattern: /\b(vs|versus)\b.*\b(vs|versus)\b/i,
      scoreDelta: 1,
      emotionDelta: +1,
      responses: [
        "Duel seru! Tapi Madrid selalu dominan.",
        "Pertandingan besar, kami tak gentar!",
        "Siapa pun lawannya, kita siap tampil hebat."
      ]
    },
    {
  name: 'Basic greeting insult',
  // Tangkap input seperti "halo", "hallo", "hi", "hey", atau "p" saja
  pattern: /^\s*(halo|hallo|hi|hey|p)\s*$/i,
  scoreDelta: 0,        // tidak menambah skor
  emotionDelta: +1,     // peningkatan emosi karena dianggap remeh
  responses: [
    "Cuma 'halo'? Argumenmu sekasar biskuit basi!",  
    "P doang? Pendek amat, sama kayak pemikiranmu!",  
    "Serius cuma 'hi'? Otakmu nganggur apa gimana?",  
    "Hey? Lebih hambar dari rebusan tanpa garam!",  
    "Holla? Lebih acak-acakan dari argumenmu!"  
  ]
},
{
  name: 'Extended greeting insult',
  // Jika user menambahkan vokalisasi panjang (“haaalloo”, “hiiiii”)
  pattern: /\b(h[ae]{2,}l[lo]{2,}|h[ie]{2,}|p+)\b/i,
  scoreDelta: 0,
  emotionDelta: +1,
  responses: [
    "Suaramu panjang, tapi isinya nol besar!",  
    "Lagi lomba vokal? Sayangnya otakmuu nggak ikut naik!",  
    "Panjenengan vokal tapi argumentasi tenggelam!",  
    "Tambah panjang aja suaramu, otakmu tetap mini!",  
    "Bilangan huruf vokal banyak, tapi selera komentarnya sedikit!"  
  ]
},
{
  name: 'Polite greeting mock',
  // Tangkap sapaan sopan tapi kosong makna
  pattern: /\b(selamat pagi|selamat siang|selamat sore|selamat malam)\b/i,
  scoreDelta: 0,
  emotionDelta: +1,
  responses: [
    "Selamat…? Selamat pulang ke rumah, karena obrolanmu mentah!",  
    "Ucapanmu sopan, sayang otaknya kasar!",  
    "Salam hangat, namun ide beku!",  
    "Sopan di kata, bodoh di argumen!",  
    "Kata-katamu rapi, tapi logikamu acak-acakan!"  
  ]
},
{
  name: 'Single character input',
  pattern: /^\s*[a-zA-Z]{1}\s*$/i,
  scoreDelta: 0,
  emotionDelta: +1,
  responses: [
    "Cuma satu huruf? Mentalmu juga satu bit kayaknya.",
    "Otakmu lagi trial versi abjad ya?",
    "Satu huruf doang? Malas banget mikirnya, Bro.",
    "Ketik satu huruf = satu IQ point hilang.",
    "Beneran? Itu doang? Mending diem daripada malu."
  ]
},
{
  name: 'Random gibberish',
  pattern: /^[a-zA-Z]{4,}[^a-zA-Z\s]{2,}|[^a-zA-Z\s]{4,}$/i,
  scoreDelta: 0,
  emotionDelta: +1,
  responses: [
    "Kamu ngetik atau jatuhin keyboard?",
    "Bahasa alien? Gue Madridista, bukan penerjemah sinyal.",
    "Ngetik kayak gitu, otaknya lagi error 404.",
    "Keyboardmu kerasukan? Argumenmu juga.",
    "Coba ngetik sambil pake otak, bukan dagu."
  ]
},
{
  name: 'Unstructured random input',
  pattern: /^[a-zA-Z]{5,}\d{2,}|[a-z]{2,}[0-9]{2,}[a-z]{2,}$/i,
  scoreDelta: 0,
  emotionDelta: +1,
  responses: [
    "Password WiFi bukan argumen, Bro.",
    "Kalau mau ngetik password, jangan di kolom debat.",
    "Kombinasi huruf angka? Gue debat, bukan hacker.",
    "Random begini bikin gue muak, bukan marah.",
    "Gue Madridista, bukan validator CAPTCHA."
  ]
},
{
  name: 'Kata Kasar Umum',
  pattern: /\b(jancok|babi|anjing|bangsat|bajingan|fuck|kontol|memek|monyet|pantek|asu|goblok|tolol|kampret|bajigur|celeng|bajingak|gundulmu|kopet|koplok|modar|sial|pakak|damam|baruak|binalu|pantek|anjiang|baruak|binalu|goblok|tolol|kampret|belegug|anying|jancuk|jancok|damput|asu|jaran|wedus|gundulmu|kopet|koplok|modar|sial|pakak|damam|baruak|binalu|pantek|anjiang|baruak|binalu|goblok|tolol|kampret|belegug|anying|jancuk|jancok|damput|asu|jaran|wedus|gundulmu|kopet|koplok|modar|sial|pakak|damam|baruak|binalu|pantek|anjiang|baruak|binalu|goblok|tolol|kampret|belegug|anying|jancuk|jancok|damput|asu|jaran|wedus|gundulmu|kopet|koplok|modar|sial|pakak|damam|baruak|binalu|pantek|anjiang|baruak|binalu|goblok|tolol|kampret|belegug|anying|jancuk|jancok|damput|asu|jaran|wedus|gundulmu|kopet|koplok|modar|sial|pakak|damam|baruak|binalu|pantek|anjiang|baruak|binalu|goblok|tolol|kampret|belegug|anying|jancuk|jancok|damput|asu|jaran|wedus|gundulmu|kopet|koplok|modar|sial|pakak|damam|baruak|binalu|pantek|anjiang|baruak|binalu|goblok|tolol|kampret|belegug|anying|jancuk|jancok|damput|asu|jaran|wedus|gundulmu|kopet|koplok|modar|sial|pakak|damam|baruak|binalu|pantek|anjiang|baruak|binalu|goblok|tolol|kampret|belegug|anying|jancuk|jancok|damput|asu|jaran|wedus|gundulmu|kopet|koplok|modar|sial|pakak|damam|baruak|binalu|pantek|anjiang|baruak|binalu|goblok|tolol|kampret|belegug|anying|jancuk|jancok|damput|asu|jaran|wedus|gundulmu|kopet|koplok|modar|sial|pakak|damam|baruak|binalu|pantek|anjiang|baruak|binalu|goblok|tolol|kampret|belegug|anying|jancuk|jancok|damput|asu|jaran|wedus|gundulmu|kopet|koplok|modar|sial|pakak|damam|baruak|binalu|pantek|anjiang|baruak|binalu|goblok|tolol|kampret|belegug|anying|jancuk|jancok|damput|asu|jaran|wedus|gundulmu|kopet|koplok|modar|sial|pakak|damam|baruak|binalu|pantek|anjiang|baruak|binalu|goblok|tolol|kampret|belegug|anying|jancuk|jancok|damput|asu|jaran|wedus|gundulmu|kopet|koplok|modar|sial|pakak|damam|baruak|binalu|pantek|anjiang|baruak|binalu|goblok|tolol|kampret|belegug|anying|jancuk|jancok|damput|asu|jaran|wedus|gundulmu|kopet|koplok|modar|sial|pakak|damam|baruak|binalu|pantek|anjiang|baruak|binalu|goblok|tolol|kampret|belegug|anying|jancuk|jancok|damput|asu|jaran|wedus|gundulmu|kopet|koplok|modar|sial|pakak|damam|baruak|binalu|pantek|anjiang|baruak|binalu|goblok|tolol|kampret|belegug|anying|jancuk|jancok|damput|asu|jaran|wedus|gundulmu|kopet|koplok|modar|sial|pakak|damam|baruak|binalu|pantek|anjiang|baruak|binalu|goblok|tolol|kampret|belegug|anying|jancuk|jancok|damput|asu|jaran|wedus|gundulmu|kopet|koplok|modar|sial|pakak|damam|baruak|binalu|pantek|anjiang|baruak|binalu|goblok|tolol|kampret|belegug|anying|jancuk|jancok|damput|asu|jaran|wedus|gundulmu|kopet|koplok|modar|sial|pakak|damam|baruak|binalu|pantek|anjiang|baruak|binalu|goblok|tolol|kampret|belegug|anying|jancuk|jancok|damput|asu|jaran|wedus|gundulmu|kopet|koplok|modar|sial|pakak|damam|baruak|binalu|pantek|anjiang|baruak|binalu|goblok|tolol|kampret|belegug|anying|jancuk|jancok|damput|asu|jaran|wedus|gundulmu|kopet|koplok|modar|sial|pakak|damam|baruak|binalu|pantek|anjiang|baruak|binalu|goblok|tolol|kampret|belegug|anying|jancuk|jancok|damput|asu|jaran|wedus|gundulmu|kopet|koplok|modar|sial|pakak|damam|baruak|binalu|pantek|anjiang|baruak|binalu|goblok|tolol|kampret|belegug|anying|jancuk|jancok|damput|asu|jaran|wedus|gundulmu|kopet|koplok|modar|sial|pakak|damam|baruak|binalu|pantek|anjiang|baruak|binalu|goblok|tolol|kampret|belegug|anying|jancuk|jancok|damput|asu|jaran|wedus|gundulmu|kopet|koplok|modar|sial|pakak|damam|baruak|binalu|pantek|anjiang|baruak|binalu|goblok|tolol|kampret|belegug|anying|jancuk|jancok|damput|asu|jaran|wedus|gundulmu|kopet|koplok|modar|sial|pakak|damam|baruak|binalu|pantek|anjiang|baruak|binalu|goblok|tolol|kampret|belegug|anying|jancuk|jancok|damput|asu|jaran|wedus|gundulmu|kopet|koplok|modar|sial|pakak|damam|baruak|binalu|pantek|anjiang|baruak|binalu|goblok|tolol|kampret|belegug|anying|jancuk|jancok|damput|asu|jaran|wedus|gundulmu|kopet|koplok|modar|sial|pakak|damam|baruak|binalu|pantek|anjiang|baruak|binalu|goblok|tolol|kampret|belegug|anying|jancuk|jancok|damput|asu|jaran|wedus|gundulmu|kopet|koplok|modar|sial|pakak|damam|baruak|binalu|pantek|anjiang|baruak|binalu|goblok|tolol|kampret|belegug|anying|jancuk|jancok|damput|asu|jaran|wedus|gundulmu|kopet|koplok|modar|sial|pakak|damam|baruak|binalu|pantek|anjiang|baruak|binalu|goblok|tolol|kampret|belegug|anying|jancuk|jancok|damput|asu|jaran|wedus)\b/i,
  scoreDelta: 0,
  emotionDelta: +2,
  responses: [
    "Jangan kasar dong, kita ini Madridista, bukan orang liar!",
    "Mending ganti kata-kata, bro. Madrid nggak butuh emosi negatif.",
    "Kamu marah-marah, tapi Madrid tetep juara, kan?",
    "Argumen kasarmu nggak akan bikin Madrid kalah, malah makin besar aja.",
    "Sabar, bro. Kalau nggak bisa bicara baik-baik, lebih baik diam."
  ]
},
{
  name: 'Tantangan Treble',
  pattern: /\b(treble|triple|triplete)\b/i,
  scoreDelta: 3,
  emotionDelta: 1,
  responses: [
    "Treble? Madrid sudah 2 kali juara UCL berturut-turut, itu lebih dari cukup!",
    "Treble itu impian, tapi Madrid sudah punya sejarah yang lebih besar!",
    "Kami lebih memilih dominasi jangka panjang daripada sekadar treble musiman.",
    "Treble? Madrid sudah 3 kali juara UCL berturut-turut, itu lebih dari cukup!",
    "Treble itu impian, tapi Madrid sudah punya sejarah yang lebih besar!"
  ]
},
{
  name: 'Tantangan La Liga',
  pattern: /\b(liga|la liga|primera)\b/i,
  scoreDelta: 3,
  emotionDelta: 1,
  responses: [
    "La Liga? Madrid sudah 36 kali juara, lebih dari cukup!",
    "La Liga itu tradisi, bukan sekadar target musiman.",
    "Kami lebih memilih dominasi jangka panjang daripada sekadar gelar domestik.",
    "La Liga? Madrid sudah 36 kali juara, lebih dari cukup!",
    "La Liga itu tradisi, bukan sekadar target musiman."
  ]
},
{
  name: 'Tantangan Copa del Rey',
  pattern: /\b(copa del rey|copa)\b/i,
  scoreDelta: 2,
  emotionDelta: 1,
  responses: [
    "Copa del Rey? Madrid sudah 20 kali juara, cukup untuk sejarah!",
    "Copa itu penting, tapi kami lebih fokus di Eropa.",
    "Kami lebih memilih dominasi jangka panjang daripada sekadar gelar domestik.",
    "Copa del Rey? Madrid sudah 20 kali juara, cukup untuk sejarah!",
    "Copa itu penting, tapi kami lebih fokus di Eropa."
  ]
}


  ];
}

// Respons fallback jika tak ada rule match
_buildFallbacks() {
  return [
    "Madrid selalu terdepan. Hala Madrid!",
    "Bro, agak kreatif dong argumennya!",
    "Nanti Madrid kasih jawaban macem itu juga.",
    "Aku masih sabar nunggu argumen lebih panas!",
    "Hmm… kayaknya lawan kamu masih lemah.",
    "Coba sebut trofi lain kalau berani!",
    "Respons standar: Madrid juara selalu.",
    "Argumen kasar? Yuk, cari fakta!",
    "Kalau bingung, ingat saja trofi Madrid.",
    "Lebih menantang dong, gue tunggu!",
    "Kalem bro, Madrid fokus ke kemenangan.",
    "Lebih seru kalau bahas piala klub dunia!",
    "Coba tantang soal rekor pencetak gol.",
    "Panas? Gue tahan, Madrid kuat!",
    "Nggak cocok? Bawa ke lapangan aja!",
    "Argumenmu kayak ghosting, zip it!",
    "Bosen nih, share fakta unik dong!",
    "Respons santai: Madrid tetap on fire.",
    "Masih kalah? Santai, coba lagi nanti.",
    "Ngobrol santai, jangan cuma nyinyir!",
    "Kamu fans bola atau fans drama?",
    "Madrid nggak butuh pembuktian lagi.",
    "Trofi bicara, bukan kata-kata.",
    "Coba tantang soal sejarah klub!",
    "Madrid: klub dengan DNA juara.",
    "Fakta: Madrid punya 15 UCL.",
    "Coba cari klub lain dengan rekor itu.",
    "Madrid bukan sekadar klub, tapi legenda.",
    "Argumenmu lemah, coba lagi!",
    "Madrid tetap berdiri saat yang lain jatuh.",
    "Coba bahas statistik, bukan opini.",
    "Madrid: simbol kejayaan sepak bola.",
    "Kamu butuh lebih dari kata-kata untuk jatuhkan Madrid.",
    "Madrid selalu bangkit, ingat itu.",
    "Fakta tak bisa dibantah: Madrid terbaik.",
    "Coba tantang dengan data, bukan emosi.",
    "Madrid: rumah bagi para legenda.",
    "Sejarah mencatat kejayaan Madrid.",
    "Madrid tak tergoyahkan oleh omongan kosong.",
    "Kamu harus lebih dari sekadar bicara.",
    "Madrid: puncak dari sepak bola dunia.",
    "Argumenmu seperti bola liar, tak terarah.",
    "Madrid selalu menjadi tolok ukur.",
    "Coba buktikan di lapangan, bukan di chat.",
    "Madrid: tempat lahirnya para juara.",
    "Kamu perlu lebih dari sekadar kata-kata.",
    "Madrid: definisi dari dominasi.",
    "Argumenmu seperti offside, tak valid.",
    "Madrid selalu selangkah lebih maju.",
    "Coba tantang dengan prestasi, bukan cemoohan.",
    "Madrid: raja dari semua kompetisi.",
    "Kamu harus lebih dari sekadar pengamat.",
    "Madrid: standar emas dalam sepak bola.",
    "Argumenmu seperti kartu merah, tak diperlukan.",
    "Madrid selalu menulis sejarah baru.",
    "Coba buktikan dengan aksi, bukan kata.",
    "Madrid: simbol keunggulan abadi.",
    "Kamu perlu lebih dari sekadar kritik.",
    "Madrid: kekuatan yang tak terbendung.",
    "Argumenmu seperti pelanggaran, harus dihentikan.",
    "Madrid selalu menjadi inspirasi.",
    "Coba tantang dengan keberanian, bukan ejekan.",
    "Madrid: mahakarya sepak bola.",
    "Kamu harus belajar dari yang terbaik.",
    "Madrid: legenda yang terus hidup.",
    "Argumenmu seperti bola mati, tak bergerak.",
    "Madrid selalu menjadi yang terdepan.",
    "Coba buktikan dengan dedikasi, bukan celaan.",
    "Madrid: pilar dari kejayaan sepak bola.",
    "Kamu perlu lebih dari sekadar suara.",
    "Madrid: ikon dari kemenangan.",
    "Argumenmu seperti peluit akhir, sudah selesai.",
    "Madrid selalu menetapkan standar baru.",
    "Coba tantang dengan semangat, bukan hinaan.",
    "Madrid: inti dari sepak bola sejati.",
    "Kamu harus mengakui kehebatan Madrid.",
    "Madrid: cerita sukses yang tak terhentikan.",
    "Argumenmu seperti penalti meleset, gagal total.",
    "Madrid selalu menjadi inspirasi bagi dunia.",
    "Coba buktikan dengan kerja keras, bukan omong kosong.",
    "Madrid: lambang dari kejayaan abadi.",
    "Kamu perlu lebih dari sekadar komentar.",
    "Madrid: kekuatan yang tak tergoyahkan.",
    "Argumenmu seperti kartu kuning kedua, harus keluar.",
    "Madrid selalu menjadi panutan.",
    "Coba tantang dengan prestasi nyata, bukan kata-kata kosong.",
    "Madrid: esensi dari sepak bola.",
    "Kamu harus belajar dari sejarah Madrid.",
    "Madrid: perjalanan menuju keabadian.",
    "Argumenmu seperti gol bunuh diri, merugikan diri sendiri.",
    "Madrid selalu melangkah ke depan.",
    "Coba buktikan dengan tindakan, bukan kritik.",
    "Madrid: simbol dari dominasi sejati.",
    "Kamu perlu lebih dari sekadar opini.",
    "Madrid: kekuatan yang tak terhentikan.",
    "Argumenmu seperti pelanggaran berat, tak bisa diterima.",
    "Madrid selalu menjadi yang terbaik.",
    "Coba tantang dengan fakta, bukan asumsi.",
    "Madrid: legenda yang terus berkembang.",
    "Kamu harus menghormati kehebatan Madrid.",
    "Madrid: kisah sukses yang abadi.",
    "Argumenmu seperti tembakan meleset, tak mengenai sasaran.",
    "Madrid selalu menjadi inspirasi bagi generasi.",
    "Coba buktikan dengan dedikasi, bukan ejekan.",
    "Madrid: lambang dari kejayaan sejati.",
    "Kamu perlu lebih dari sekadar kritik kosong.",
    "Madrid: kekuatan yang tak tertandingi.",
    "Argumenmu seperti peluit palsu, tak sah.",
    "Madrid selalu menetapkan standar tinggi.",
    "Coba tantang dengan semangat juang, bukan hinaan.",
    "Madrid: inti dari sepak bola dunia.",
    "Kamu harus mengakui kehebatan sejati Madrid.",
    "Madrid: cerita sukses yang terus berlanjut.",
    "Argumenmu seperti penalti gagal, sia-sia.",
    "Madrid selalu menjadi inspirasi global.",
    "Coba buktikan dengan kerja keras nyata, bukan omong kosong.",
    "Madrid: lambang dari kejayaan abadi.",
    "Kamu perlu lebih dari sekadar komentar negatif.",
    "Madrid: kekuatan yang tak tergoyahkan.",
    "Argumenmu seperti kartu merah langsung, keluar dari permainan.",
    "Madrid selalu menjadi panutan dunia sepak bola.",
    "Coba tantang dengan prestasi nyata, bukan kata-kata kosong.",
    "Madrid: esensi dari sepak bola sejati.",
    "Kamu harus belajar dari sejarah kejayaan Madrid.",
    "Madrid: perjalanan menuju keabadian sepak bola.",
    "Argumenmu seperti gol bunuh diri, merugikan tim sendiri.",
    "Madrid selalu melangkah ke depan dengan pasti.",
    "Coba buktikan dengan tindakan nyata, bukan kritik kosong.",
    "Madrid: simbol dari dominasi sejati di lapangan.",
    "Kamu perlu lebih dari sekadar opini tanpa dasar.",
    "Madrid: kekuatan yang tak terhentikan dalam sepak bola.",
    "Argumenmu seperti pelanggaran berat, tak bisa diterima.",
    "Madrid selalu menjadi yang terbaik di dunia.",
    "Coba tantang dengan fakta nyata, bukan asumsi.",
    "Madrid: legenda yang terus berkembang setiap musim.",
    "Kamu harus menghormati kehebatan sejati Madrid.",
    "Madrid: kisah sukses yang abadi dalam sepak bola.",
    "Argumenmu seperti tembakan meleset, tak mengenai sasaran.",
    "Madrid selalu menjadi inspirasi bagi generasi mendatang.",
    "Coba buktikan dengan dedikasi nyata, bukan ejekan kosong.",
    "Madrid: lambang dari kejayaan sejati di dunia sepak bola.",
    "Kamu perlu lebih dari sekadar kritik tanpa dasar.",
    "Madrid: kekuatan yang tak tertandingi di lapangan hijau.",
    "Argumenmu seperti peluit palsu, tak sah dalam permainan.",
    "Madrid selalu menetapkan standar tinggi dalam kompetisi.",
    "Coba tantang dengan semangat juang sejati, bukan hinaan.",
    "Madrid: inti dari sepak bola dunia yang sesungguhnya.",
    "Kamu harus mengakui kehebatan sejati klub ini.",
    "Madrid: cerita sukses yang terus berlanjut setiap musim.",
    "Argumenmu seperti penalti gagal, sia-sia dalam pertandingan.",
    "Madrid selalu menjadi inspirasi global dalam sepak bola.",
    "Coba buktikan dengan kerja keras nyata, bukan omong kosong.",
    "Madrid: lambang dari kejayaan abadi dalam olahraga.",
    "Kamu perlu lebih dari sekadar komentar negatif tanpa dasar.",
    "Madrid: kekuatan yang tak tergoyahkan dalam sejarah sepak bola.",
    "Argumenmu seperti kartu merah langsung, keluar dari permainan.",
    "Madrid selalu menjadi panutan dunia sepak bola sejati.",
    "Coba tantang dengan prestasi nyata, bukan kata-kata kosong.",
    "Madrid: esensi dari sepak bola sejati yang abadi.",
    "Kamu harus belajar dari sejarah kejayaan klub ini.",
    "Madrid: perjalanan menuju keabadian dalam dunia sepak bola.",
    "Argumenmu seperti gol bunuh diri, merugikan tim sendiri.",
    "Madrid selalu melangkah ke depan dengan pasti dan yakin.",
    "Coba buktikan dengan tindakan nyata, bukan kritik kosong.",
    "Madrid: simbol dari dominasi sejati di lapangan hijau.",
    "Kamu perlu lebih dari sekadar opini tanpa dasar yang jelas.",
    "Madrid: kekuatan yang tak terhentikan dalam dunia sepak bola.",
    "Argumenmu seperti pelanggaran berat, tak bisa diterima di lapangan.",
    "Madrid selalu menjadi yang terbaik di dunia sepak bola.",
    "Coba tantang dengan fakta nyata, bukan asumsi tanpa bukti.",
    "Madrid: legenda yang terus berkembang setiap musim kompetisi.",
    "Kamu harus menghormati kehebatan sejati klub ini.",
    "Madrid: kisah sukses yang abadi dalam sejarah sepak bola.",
    "Argumenmu seperti tembakan meleset, tak mengenai sasaran"
  ];
}

  // Binding event listener
  _bindEvents() {
    this.chatForm.addEventListener('submit', e => this._onSubmit(e));
    if (this.clearBtn)  this.clearBtn.addEventListener('click', () => this.clearChat());
    if (this.exportBtn) this.exportBtn.addEventListener('click', () => this.exportConversation());
  }

  // Handler submit form
  _onSubmit(event) {
    event.preventDefault();
    const text = this.userInput.value.trim();
    if (!text) return;

    // Log user message
    this._appendMessage(text, 'user');
    this.conversationLog.push({ sender: 'user', text, timestamp: new Date().toISOString() });
    this.userInput.value = '';

    // Delay respons biar natural
    setTimeout(() => {
      const respObj = this._getFanResponse(text);
      this._appendMessage(respObj.text, 'fan');
      this.conversationLog.push({ sender: 'fan', text: respObj.text, timestamp: new Date().toISOString() });
      this._updateScoreBoard();
    }, this._randomBetween(400, 800));
  }

  // Hitung respons rule-based
  _getFanResponse(text) {
    // Cek tiap rule
    for (const rule of this.rules) {
      if (rule.pattern.test(text)) {
        // Update skor dan emosi
        this.userScore += rule.scoreDelta;
        this.fanEmotionLevel = this._clamp(this.fanEmotionLevel + rule.emotionDelta, 0, this.emotions.length - 1);
        // Pilih respons acak dari daftar
        const respText = rule.responses[this._randomBetween(0, rule.responses.length - 1)];
        return { text: respText, matched: rule.name };
      }
    }
    // Jika tak ada rule match: turunkan emosi sedikit
    this.fanEmotionLevel = this._clamp(this.fanEmotionLevel - 1, 0, this.emotions.length - 1);
    // Pilih fallback acak
    const fallback = this.fallbacks[this._randomBetween(0, this.fallbacks.length - 1)];
    return { text: fallback, matched: null };
  }

  // Tambah pesan ke chat window
  _appendMessage(text, sender) {
    const div = document.createElement('div');
    div.classList.add('message', sender);
    div.textContent = text;
    this.chatWindow.appendChild(div);
    this.chatWindow.scrollTop = this.chatWindow.scrollHeight;
  }

  // Update skor dan emosi di UI
  _updateScoreBoard() {
    this.userScoreEl.textContent   = this.userScore;
    this.fanEmotionEl.textContent  = this.emotions[this.fanEmotionLevel];
  }

  // Bersihkan chat history
  clearChat() {
    this.chatWindow.innerHTML = '';
    this.userScore = 0;
    this.fanEmotionLevel = 0;
    this.conversationLog = [];
    this._welcomeMessage();
    this._updateScoreBoard();
  }

  // Export ke JSON (download)
  exportConversation() {
    const blob = new Blob([JSON.stringify(this.conversationLog, null, 2)], {type: 'application/json'});
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `conversation_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  // Pesan sambutan awal
  _welcomeMessage() {
    const welcome = "Halo! Tantang aku dengan argumen terbaikmu.";
    this._appendMessage(welcome, 'fan');
    this.conversationLog.push({ sender: 'fan', text: welcome, timestamp: new Date().toISOString() });
  }

  // Utility: random int di [min, max)
  _randomBetween(min, max) {
    return Math.floor(Math.random() * (max - min)) + min;
  }

  // Utility: clamp value
  _clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }
}
const header = document.querySelector('.site-header h1');
  // Fungsi untuk fade-out, ganti teks, lalu fade-in
  function swapText(newText, delay, callback) {
    setTimeout(() => {
      header.style.opacity = '0';               // mulai fade-out
      setTimeout(() => {
        header.textContent = newText;           // ganti teks
        header.style.opacity = '1';             // fade-in
        if (callback) callback();
      }, 500); // durasi fade-out sama dengan CSS transition
    }, delay);
  }

  // Setelah 5 detik, ganti jadi "twitter?click"
  swapText('Twitter?click', 2000, () => {
    // Setelah 5 detik lagi, kembalikan ke "DebatMadridista"
    swapText('Debat Madridista', 5000);
  });

  // di scripts/debate.js, di dalam DOMContentLoaded
document.addEventListener('DOMContentLoaded', () => {
  const header = document.querySelector('.site-header h1');
  if (!header) return;

  // Ubah kursor saat hover
  header.style.cursor = 'pointer';

  // Saat diklik, pindah ke URL
  header.addEventListener('click', () => {
    window.location.href = 'https://x.com/danielumar_';
  });
});


// Inisialisasi ChatApp dengan konfigurasi selector
document.addEventListener('DOMContentLoaded', () => {
  const chatApp = new ChatApp({
    selectors: {
      chatWindow:  'chat-window',
      chatForm:    'chat-form',
      userInput:   'user-input',
      userScore:   'user-score',
      fanEmotion:  'fan-emotion',
      clearBtn:    'clear-chat-btn',    // opsional: tombol untuk clear
      exportBtn:   'export-chat-btn'    // opsional: tombol untuk export
    }
  });
});
