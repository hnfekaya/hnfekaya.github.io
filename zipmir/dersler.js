// Dersler: her konunun nesneleri, soruları ve hareketleri. Yeni konu eklemek için buraya satır ekle.
// Hareket: [ses adı, duruş, ekrandaki yazı, tekrar sayısı, bir tekrarın saniyesi]. Tekrar 0 ise çocuk gidip gelir, düğmeye basar.
// Derslerdeki hareket listesinden her oynayışta dördü gelir, önce geçen sefer yapılmayanlar.
// Ses dosyasında cümlesi olmayan hareket oyuna girmez; cümle kaydedilince kendiliğinden gelir.
// kucuk: 3-4 yaşta bu hareketin yerine geçen hareket
// sessiz: cümlesi henüz kaydedilmediği halde oyuna giren hareket (Zıpmır yaparak gösterir, tekrarları sesli sayar)
// secim: o oyunda çıkacak nesneler (b: basamak, n: dersin kaçıncı oynanışı, g: nesnenin tekrar ihtiyacı, 0 yok). Yoksa ilk basamakta ilk dört nesne, sonra hepsi.
// Tekrar bekleyen nesneler seçimde öne geçer (aralıklı tekrar: seviye.js)
// benzer: birbirine karışan harfler ilk iki basamakta aynı soruda yan yana gelmez
// cift: nesneler ikişer ikişer birbirinin zıddıdır (0-1, 2-3, …). golgesiz: gölgesi derstekilerin başka biriyle aynı olanlar
const HB = {
  civciv: ['m_civciv', 'kanat', 'Sarı civciv ol. Kanat çırp!', 5, 1.3], yesil: ['m_yesil', 'kurbaga', 'Yeşil kurbağa ol. Çömel ve zıpla!', 4, 1.6],
  kirmizi: ['m_kirmizi', 'elma', 'Kırmızı elmaları topla. Uzan!', 6, 1.4], bul: ['m_bul', 'bul', 'Kırmızı bir şey bul. Dokun, geri gel!', 0, 1.6],
  elma: ['m_elma', 'elma', 'Ağaçtan elma topla. Uzan!', 6, 1.4], karpuz: ['m_karpuz', 'karpuz', 'Karpuz çok ağır! Çömel, kaldır!', 5, 1.8],
  muz: ['m_muz', 'gerin', 'Muz gibi eğil. Bir sağa, bir sola!', 4, 1.8], uzum: ['m_uzum', 'zipla', 'Üzüm yukarıda. Zıpla!', 5, 1.4],
  zipla: ['m_zipla', 'zipla', '3 kere zıpla!', 3, 1.5], kanat: ['m_kanat', 'kanat', '5 kere kanat çırp!', 5, 1.3], alkis: ['m_alkis', 'alkis', '4 kere alkışla!', 4, 1], comel: ['m_comel', 'comel', '2 kere çömel, kalk!', 2, 2],
  daire: ['m_daire', 'daire', 'Kollarınla kocaman daire yap!', 5, 1.1], ucgen: ['m_ucgen', 'ucgen', 'Bacaklarını aç. Üçgen oldun!', 5, 1.1], yildiz: ['m_yildiz', 'yildiz', 'Zıpla, yıldız ol!', 5, 1.3], don: ['m_don', 'yuru', 'Yerde daire çizerek yürü!', 6, 1.1],
  kurbaga: ['m_kurbaga', 'kurbaga', 'Kurbağa gibi çömel ve zıpla!', 5, 1.6], penguen: ['m_penguen', 'penguen', 'Penguen gibi yürü!', 6, 1.1], leylek: ['m_leylek', 'leylek', 'Leylek gibi tek ayakta dur!', 5, 1.2], kedi: ['m_kedi', 'gerin', 'Kedi gibi gerin!', 4, 1.8],
  bas: ['m_bas', 'bas', 'Ellerinle başına dokun!', 4, 1.3], omuz: ['m_omuz', 'omuz', 'Omuzlarına dokun!', 4, 1.3], diz: ['m_diz', 'diz', 'Eğil, dizlerine dokun!', 4, 1.6], ayak: ['m_ayak', 'ayak', 'Ayaklarını yere vur. Küt küt!', 6, 1],
  T: ['m_T', 'harfT', 'Kollarını yana aç. T oldun!', 5, 1.1], Y: ['m_Y', 'harfY', 'Kollarını yukarı aç. Y oldun!', 5, 1.1], A: ['m_A', 'harfA', 'Bacakları aç, elleri birleştir. A oldun!', 5, 1.1], M: ['m_M', 'havayaciz', 'Parmağınla havaya M çiz!', 5, 1.2],
  turuncu: ['m_turuncu', 'zipla', 'Turuncu bir top ol. Zıpla!', 5, 1.4], mavi: ['m_mavi', 'kulac', 'Mavi denizde yüz. Kollarını çevir!', 5, 1.4],
  cilek: ['m_cilek', 'topla', 'Çilekler yerde. Eğil, topla!', 5, 1.6], agac: ['m_agac', 'agac', 'Meyve ağacı ol. Bir sağa, bir sola sallan!', 5, 1.6],
  uzan: ['m_uzan', 'elma', '4 kere yukarı uzan!', 4, 1.5], vur: ['m_vur', 'ayak', '6 kere ayağını yere vur!', 6, 1],
  kare: ['m_kare', 'yuru', 'Yerde kare çizerek yürü!', 6, 1.1], kalp: ['m_kalp', 'kalp', 'Ellerini birleştir. Kalp yap!', 5, 1.1],
  fil: ['m_fil', 'fil', 'Fil gibi ağır ağır yürü!', 6, 1.3], tavsan: ['m_tavsan', 'tavsan', 'Tavşan gibi küçük küçük zıpla!', 6, 1.1],
  E: ['m_E', 'cizE', 'Parmağınla havaya E çiz!', 4, 2], cizT: ['m_cizT', 'cizT', 'Parmağınla havaya T çiz!', 4, 1.6],
  burun: ['m_burun', 'burun', 'Parmağınla burnuna dokun!', 4, 1.4], kulak: ['m_kulak', 'kulak', 'Kulaklarına dokun!', 4, 1.3], el: ['m_el', 'salla', 'Ellerini havada salla!', 5, 1.1],
  kocaman: ['m_kocaman', 'kocaman', 'Kocaman ol, küçücük ol!', 4, 2.6], yavas: ['m_yavas', 'yavashizli', 'Yavaş yürü, hızlı yürü!', 3, 3.2], yukari: ['m_yukari', 'yukariasagi', 'Yukarı uzan, aşağı dokun!', 4, 2.4],
  araba: ['m_araba', 'direksiyon', 'Arabanı sür. Direksiyonu çevir!', 5, 1.4], ucakol: ['m_ucakol', 'ucak', 'Uçak ol. Kollarını aç, bir sağa, bir sola yat!', 4, 1.8], trenol: ['m_trenol', 'tren', 'Tren ol. Kollarını çevirerek yürü!', 6, 1.1], bisiklet: ['m_bisiklet', 'bisiklet', 'Bisiklete biniyoruz. Dizlerini kaldır!', 6, 1], kurek: ['m_kurek', 'kurek', 'Kayıktayız. Kürek çek!', 5, 1.5],
  havuc: ['m_havuc', 'cek', 'Havuç toprakta sıkışmış. Çömel, çek, kaldır!', 4, 2.2], misir: ['m_misir', 'zipla', 'Patlamış mısır ol. Zıpla, patla!', 5, 1.3], domates: ['m_domates', 'topla', 'Domatesler yerde. Eğil, topla!', 5, 1.6], corba: ['m_corba', 'karistir', 'Kocaman bir çorba karıştır!', 5, 1.4], tohum: ['m_tohum', 'tohum', 'Küçücük bir tohum ol. Sonra büyü, kocaman ol!', 4, 2.6],
  sevin: ['m_sevin', 'zipla', 'Çok mutlusun. Zıpla, sevin!', 5, 1.4], kizgin: ['m_kizgin', 'ayak', 'Kızgın bir aslan ol. Ayaklarını yere vur!', 6, 1], nefes: ['m_nefes', 'nefes', 'Derin nefes al. Kollarını yavaşça kaldır, indir!', 3, 3.4], saril: ['m_saril', 'saril', 'Kendine kocaman sarıl!', 4, 1.8], esne: ['m_esne', 'esne', 'Uykun geldi. Esne, gerin!', 4, 2], cee: ['m_cee', 'cee', 'Ellerinle yüzünü sakla. Sonra aç!', 4, 2], danset: ['m_danset', 'dans', 'Müzik çalıyor. Hadi dans et!', 6, 1.1],
  yagmur: ['m_yagmur', 'yagmur', 'Yağmur yağıyor. Ellerini yukarıdan aşağı indir!', 5, 1.7], ruzgar: ['m_ruzgar', 'agac', 'Rüzgar esiyor. Bir sağa, bir sola sallan!', 5, 1.6], kartopu: ['m_kartopu', 'firlat', 'Kartopu yap, uzağa fırlat!', 4, 2], gunes: ['m_gunes', 'dog', 'Güneş gibi doğ. Çömel, kalk, kollarını aç!', 4, 2.4], simsek: ['m_simsek', 'ayak', 'Gök gürlüyor. Ayaklarını yere vur!', 6, 1], birikinti: ['m_birikinti', 'zipla', 'Su birikintisine zıpla!', 5, 1.4]
};
const kar = d => { for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; } return d; };
// Türk alfabesinin 29 harfi. HARF_SIRA: derste geliş sırası; sık geçen ve birbirine benzemeyen harfler önce
const ALFABE = 'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ', HARF_SIRA = 'AETLİNOKMUYISDÜRÖBZÇGCŞPHVĞFJ';
const DERSLER = [
  { id: 'renkler', ad: 'Renkler', dunya: 0, nesne: [['kirmizi', 'Kırmızı'], ['sari', 'Sarı'], ['mavi', 'Mavi'], ['yesil', 'Yeşil'], ['turuncu', 'Turuncu'], ['mor', 'Mor']], soru: ad => ad + ' balon hangisi?', hareket: ['civciv', 'yesil', 'kirmizi', 'turuncu', 'mavi', 'muz', 'uzum', 'bul'] },
  { id: 'meyveler', ad: 'Meyveler', dunya: 0, nesne: [['elma', 'Elma'], ['muz', 'Muz'], ['cilek', 'Çilek'], ['karpuz', 'Karpuz'], ['uzum', 'Üzüm']], soru: ad => ad + ' hangisi?', hareket: ['elma', 'karpuz', 'muz', 'uzum', 'zipla', 'alkis', 'cilek', 'agac'] },
  { id: 'sayilar', ad: 'Sayılar', dunya: 1, nesne: [['1', 'Bir'], ['2', 'İki'], ['3', 'Üç'], ['4', 'Dört'], ['5', 'Beş'], ['6', 'Altı'], ['7', 'Yedi'], ['8', 'Sekiz'], ['9', 'Dokuz'], ['10', 'On']], soru: ad => ad + ' hangisi?',
    secim: (b, n, g) => { const art = bas => Array.from({ length: b === 1 ? 4 : 6 }, (_, i) => bas + i), say = bas => art(bas).reduce((t, i) => t + g(i), 0), B = b === 1 ? [0] : b === 2 ? [0, 1, 2] : [4, 2, 3]; return art(B.map((_, k) => B[(n + k) % B.length]).sort((x, y) => say(y) - say(x))[0]); }, // art arda sayılar: 1-6, 2-7 … 5-10
    hareket: ['comel', 'zipla', 'alkis', 'kanat', 'ayak', 'elma', 'uzan', 'vur'] },
  { id: 'sekiller', ad: 'Şekiller', dunya: 1, nesne: [['daire', 'Daire'], ['kare', 'Kare'], ['ucgen', 'Üçgen'], ['yildiz', 'Yıldız'], ['kalp', 'Kalp']], soru: ad => ad + ' hangisi?', hareket: ['daire', 'ucgen', 'yildiz', 'don', 'alkis', 'comel', 'kare', 'kalp'] },
  { id: 'hayvanlar', ad: 'Hayvanlar', dunya: 2, nesne: [['inek', 'İnek'], ['kopek', 'Köpek'], ['koyun', 'Koyun'], ['civciv', 'Civciv'], ['kurbaga', 'Kurbağa']], soru: ad => ad + ' hangisi?', hareket: ['kurbaga', 'civciv', 'leylek', 'kedi', 'penguen', 'zipla', 'fil', 'tavsan'], kucuk: { leylek: 'penguen' } },
  { id: 'harfler', ad: 'Harfler', dunya: 2, nesne: [...ALFABE].map(h => ['h' + h, h]), soru: ad => ad + ' harfi hangisi?', benzer: ['Iİ', 'OÖ', 'UÜ', 'SŞ', 'CÇ', 'GĞ'],
    // Her oynayışta sıradaki harfler gelir (ilk basamakta 2, sonra 3); kalanı sesi hazır harflerdir ki adını soran soru da çıksın
    secim: (b, n, g) => { const k = b === 1 ? 2 : 3, S = [...HARF_SIRA].map(h => ALFABE.indexOf(h)), yeni = Array.from({ length: k }, (_, i) => S[(n * k + i) % S.length]), sesli = kar(S.filter(i => !yeni.includes(i) && SES['soru_h' + ALFABE[i]])).sort((x, y) => g(y) - g(x)); return [...sesli.slice(0, k), ...yeni]; },
    hareket: ['T', 'Y', 'A', 'M', 'yildiz', 'muz', 'elma', 'E', 'cizT'] },
  // govde: sorular, çocuğun kendi kahramanına dokunarak yanıtlanır
  { id: 'vucut', ad: 'Vücudumuz', dunya: 0, govde: true, nesne: [['v_goz', 'Göz'], ['v_burun', 'Burun'], ['v_agiz', 'Ağız'], ['v_kulak', 'Kulak'], ['v_el', 'El'], ['v_ayak', 'Ayak']], soru: ad => ad + ' nerede? Dokun!', hareket: ['bas', 'omuz', 'diz', 'ayak', 'alkis', 'comel', 'burun', 'kulak', 'el'] },
  { id: 'zitlar', ad: 'Zıtlıklar', dunya: 1, cift: true, golgesiz: ['mutlu', 'uzgun', 'dolu', 'bos', 'gunduz', 'gece'], soru: ad => ad + (['Gündüz', 'Gece'].includes(ad) ? '' : ' olan') + ' hangisi?',
    nesne: [['buyuk', 'Büyük'], ['kucuk', 'Küçük'], ['mutlu', 'Mutlu'], ['uzgun', 'Üzgün'], ['acik', 'Açık'], ['kapali', 'Kapalı'], ['dolu', 'Dolu'], ['bos', 'Boş'], ['uzun', 'Uzun'], ['kisa', 'Kısa'], ['gunduz', 'Gündüz'], ['gece', 'Gece'], ['sicak', 'Sıcak'], ['soguk', 'Soğuk']],
    secim: (b, n, g) => kar(b === 1 ? [0, 2, 4, 6] : [0, 2, 4, 6, 8, 10, 12]).sort((x, y) => Math.max(g(y), g(y + 1)) - Math.max(g(x), g(x + 1))).slice(0, 3).flatMap(i => [i, i + 1]), hareket: ['kocaman', 'comel', 'penguen', 'daire', 'kedi', 'ucgen', 'yavas', 'yukari'], sessiz: ['kocaman'] },
  { id: 'tasitlar', ad: 'Taşıtlar', dunya: 0, nesne: [['araba', 'Araba'], ['otobus', 'Otobüs'], ['tren', 'Tren'], ['ucak', 'Uçak'], ['vapur', 'Vapur'], ['bisiklet', 'Bisiklet']], soru: ad => ad + ' hangisi?', hareket: ['araba', 'ucakol', 'trenol', 'bisiklet', 'kurek', 'zipla', 'alkis', 'vur'] },
  { id: 'sebzeler', ad: 'Sebzeler', dunya: 0, nesne: [['havuc', 'Havuç'], ['domates', 'Domates'], ['misir', 'Mısır'], ['patlican', 'Patlıcan'], ['biber', 'Biber'], ['bezelye', 'Bezelye']], soru: ad => ad + ' hangisi?', hareket: ['havuc', 'misir', 'domates', 'corba', 'tohum', 'comel', 'alkis', 'uzan'] },
  { id: 'duygular', ad: 'Duygular', dunya: 1, golgesiz: ['mutlu', 'uzgun', 'kizgin', 'saskin', 'uykulu', 'korkmus'], nesne: [['mutlu', 'Mutlu'], ['uzgun', 'Üzgün'], ['kizgin', 'Kızgın'], ['uykulu', 'Uykulu'], ['saskin', 'Şaşkın'], ['korkmus', 'Korkmuş']], soru: ad => ad + ' olan hangisi?', hareket: ['sevin', 'kizgin', 'nefes', 'saril', 'esne', 'cee', 'danset', 'kalp'] },
  { id: 'hava', ad: 'Hava Durumu', dunya: 1, golgesiz: ['gunesli', 'yagmurlu', 'karli', 'ruzgarli', 'bulutlu', 'simsekli'], nesne: [['gunesli', 'Güneşli'], ['yagmurlu', 'Yağmurlu'], ['karli', 'Karlı'], ['ruzgarli', 'Rüzgarlı'], ['bulutlu', 'Bulutlu'], ['simsekli', 'Şimşekli']], soru: ad => ad + ' hava hangisi?', hareket: ['yagmur', 'ruzgar', 'kartopu', 'gunes', 'simsek', 'birikinti', 'penguen', 'don'] }
];
function dersSecimi(D, b, n = 0, oncelik = () => 0) {
  const g = i => Math.max(0, oncelik(D.nesne[i][0]) - 1); if (D.secim) return D.secim(b, n, g);
  const L = D.nesne.map((_, i) => i); if (b > 1) return L; const ilk = L.slice(0, 4);
  for (const i of L.slice(4)) if (g(i)) { const j = ilk.map(k => g(k) > 0).lastIndexOf(false); if (j >= 0) ilk[j] = i; } // üst basamaktan inen çocuğun bekleyen nesnesi de sorulabilsin
  return ilk;
}

// ---- Nesne çizimleri: hepsi (0,0) merkezli, r yarıçaplı ----
const CZ = '#4a3270';
// Yumuşak görünüm: kenar çizgisi, dolgunun koyu tonu; dolgu yukarıdan aydınlanır
const renkAyar = {};
function karis(renk, hedef, k) { const a = renk + hedef + k; if (renkAyar[a]) return renkAyar[a]; if (renk[0] !== '#') return renk; const h = c => { c = c.slice(1); if (c.length === 3) c = [...c].map(x => x + x).join(''); return [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16)); }, x = h(renk), y = h(hedef); return renkAyar[a] = '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join(''); }
const koyult = renk => karis(renk, /^#f[a-f]?f/i.test(renk) && karis(renk, '#ffffff', 0) > '#f8f0f0' ? '#9a86cc' : '#3a1a5c', .34);
const parlat = (g, renk, r) => { if (renk[0] !== '#') return renk; const q = g.createLinearGradient(r * .3, -r, -r * .3, r); q.addColorStop(0, karis(renk, '#ffffff', .28)); q.addColorStop(.5, renk); q.addColorStop(1, karis(renk, '#5a1a6c', .1)); return q; };
const BALON = { kirmizi: ['#ff3b3f', '#c71f36'], sari: ['#ffd21f', '#eda400'], mavi: ['#2b8cff', '#1a5fd0'], yesil: ['#35c759', '#1d8f45'], turuncu: ['#ff8a1f', '#d9600c'], mor: ['#9b51e0', '#6d2fb0'] };
function sekilYolu(g, id, r) {
  g.beginPath();
  if (id === 'daire') g.arc(0, 0, r, 0, 7);
  else if (id === 'kare') g.roundRect(-r * .88, -r * .88, r * 1.76, r * 1.76, r * .14);
  else if (id === 'ucgen') { g.moveTo(0, -r * 1.02); g.lineTo(r * 1.06, r * .8); g.lineTo(-r * 1.06, r * .8); g.closePath(); }
  else if (id === 'yildiz') { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .52 : r * 1.1; g.lineTo(Math.cos(a) * q, Math.sin(a) * q + r * .06); } g.closePath(); }
  else { g.moveTo(0, r * .98); g.bezierCurveTo(-r * 1.55, -r * .1, -r * .85, -r * 1.25, 0, -r * .5); g.bezierCurveTo(r * .85, -r * 1.25, r * 1.55, -r * .1, 0, r * .98); g.closePath(); }
}
const HARF_RENK = [['#ff5a4d', '#c9323c'], ['#2b8cff', '#1a5fd0'], ['#a457e8', '#7433b8'], ['#2fb869', '#1c8a4b'], ['#ff8a1f', '#d9600c'], ['#12b5b0', '#0b8582'], ['#ff6fa5', '#cf3f7b'], ['#ffb700', '#d98a00'], ['#5b6ee8', '#3a49b8'], ['#8bbf1f', '#5f8a0d']];
// Harfin kutudaki boyu ve yeri: üstünde işareti olan aşağı, altında çengeli olan yukarı kayar ki ortalansın
const harfYeri = h => 'İÖÜĞ'.includes(h) ? [1.4, .57] : 'ÇŞ'.includes(h) ? [1.4, .38] : [1.5, .5];
// Oyunda her karede çizilen nesneler bir kez çizilip saklanır, sonra resim olarak basılır: telefonda onlarca yol ve kırpma yerine tek işlem
const kaliplar = new Map(); let kalipAlan = 0;
const kalipOlcek = g => { const m = g.getTransform(); return 2 ** (Math.ceil(Math.log2(Math.hypot(m.a, m.b)) * 4) / 4); }; // büyüyüp küçülen nesnede kalıp her karede yenilenmesin diye ölçü basamaklı
function kalipAl(id, r, o) {
  const k = id + '/' + r.toFixed(1) + '/' + o; let c = kaliplar.get(k);
  if (c) { kaliplar.delete(k); kaliplar.set(k, c); } else {
    c = document.createElement('canvas'); c.width = c.height = Math.ceil(r * 4 * o); const q = c.getContext('2d'); q.translate(c.width / 2, c.height / 2); q.scale(o, o); esyaCiz(q, id, r); kaliplar.set(k, c); kalipAlan += c.width ** 2;
    for (const [e, x] of kaliplar) { if (kalipAlan < 5e6 || e === k) break; kaliplar.delete(e); kalipAlan -= x.width ** 2; x.width = 0; } // en çok 20 MB
  }
  return c;
}
function esyaKalip(g, id, r) { const o = kalipOlcek(g), c = kalipAl(id, r, o), b = c.width / o; g.drawImage(c, -b / 2, -b / 2, b, b); }
const kalipSil = () => { kaliplar.clear(); kalipAlan = 0; };
function esyaCiz(g, id, r) {
  if (typeof CIZIM !== 'undefined' && CIZIM[id]) return cizimCiz(g, id, r);
  g.save(); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = CZ;
  const L = Math.max(2, r * .1);
  const dol = (renk, kalin = L) => { g.fillStyle = parlat(g, renk, r); g.strokeStyle = koyult(renk); g.lineWidth = kalin * 1.1; g.stroke(); g.fill(); g.strokeStyle = CZ; };
  const el = (x, y, rx, ry, renk, k = L, a = 0) => { g.beginPath(); g.ellipse(x * r, y * r, rx * r, ry * r, a, 0, 7); if (k) dol(renk, k); else { g.fillStyle = renk; g.fill(); } };
  const parla = (x, y, rx, ry, a = -.6) => el(x, y, rx, ry, 'rgba(255,255,255,.75)', 0, a);
  const golge = (yol, renk, dx = .28, dy = -.16) => { g.save(); yol(); g.clip(); const q = g.createRadialGradient(dx * r, dy * r * 1.6, r * .5, 0, 0, r * 1.35); q.addColorStop(0, renk[0] === '#' ? renk + '00' : 'rgba(10,60,40,0)'); q.addColorStop(1, renk); g.fillStyle = q; g.fillRect(-2 * r, -2 * r, 4 * r, 4 * r); g.restore(); };
  const yuz = (y = 0, s = 1, renk = CZ) => { // küçük gülen yüz
    for (const u of [-1, 1]) { el(u * .27 * s, y, .085 * s, .12 * s, renk, 0); el(u * .27 * s + .03, y - .05 * s, .03 * s, .035 * s, '#fff', 0); el(u * .46 * s, y + .16 * s, .1 * s, .06 * s, 'rgba(255,90,110,.5)', 0); }
    g.beginPath(); g.arc(0, (y + .08 * s) * r, .14 * s * r, .25, Math.PI - .25); g.strokeStyle = renk; g.lineWidth = L * .75; g.stroke(); g.strokeStyle = CZ;
  };
  const yazi = (t, boy, y, renk = '#fff') => { g.font = `800 ${boy * r * 1.1}px "Baloo 2", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineWidth = L * 1.4; g.strokeStyle = 'rgba(58,26,92,.35)'; g.strokeText(t, 0, y * r); g.fillStyle = renk; g.fillText(t, 0, y * r); };

  if (BALON[id]) {
    const [a, b] = BALON[id];
    g.beginPath(); g.moveTo(0, r * 1.05); g.bezierCurveTo(r * .3, r * 1.3, -r * .3, r * 1.45, 0, r * 1.75); g.lineWidth = L * .8; g.stroke();
    const y = () => { g.beginPath(); g.moveTo(0, r); g.bezierCurveTo(-r * .55, r * .82, -r * .92, r * .25, -r * .92, -r * .15); g.bezierCurveTo(-r * .92, -r * .7, -r * .5, -r * 1.05, 0, -r * 1.05); g.bezierCurveTo(r * .5, -r * 1.05, r * .92, -r * .7, r * .92, -r * .15); g.bezierCurveTo(r * .92, r * .25, r * .55, r * .82, 0, r); g.closePath(); };
    g.beginPath(); g.moveTo(-r * .14, r * 1.12); g.lineTo(0, r * .92); g.lineTo(r * .14, r * 1.12); g.closePath(); dol(b);
    y(); dol(a); golge(y, b); parla(.42, -.55, .13, .24, .5);
  } else if (/^\d+$/.test(id)) {
    const n = +id, c = ['#ff5a4d', '#ffb700', '#2fb869', '#2b8cff', '#a457e8', '#ff6fa5', '#12b5b0', '#ff8a1f', '#5b6ee8', '#8bbf1f'][n - 1], d = ['#c9323c', '#d98a00', '#1c8a4b', '#1a5fd0', '#7433b8', '#cf3f7b', '#0b8582', '#d9600c', '#3a49b8', '#5f8a0d'][n - 1];
    const y = () => { g.beginPath(); g.roundRect(-r * .86, -r * 1.02, r * 1.72, r * 2.04, r * .36); };
    y(); dol(c); golge(y, d); if (n < 6) yazi(id, 1.35, .32); else yazi(id, n > 9 ? 1.12 : 1.22, .16); // altıdan sonra noktalar iki sıra: beş ve artanı
    for (let i = 0; i < n; i++) { const s = Math.floor(i / 5), k = Math.min(5, n - s * 5); el((i % 5 - ((n < 6 ? n : s ? k : 5) - 1) / 2) * .3, n < 6 ? .68 : .48 + s * .3, .105, .105, '#fff', L * .45); }
  } else if (['daire', 'kare', 'ucgen', 'yildiz', 'kalp'].includes(id)) {
    const [a, b] = { daire: ['#2fb5ff', '#1a7fd0'], kare: ['#ff8a1f', '#d9600c'], ucgen: ['#35c759', '#1d8f45'], yildiz: ['#ffd21f', '#eda400'], kalp: ['#ff5c8a', '#d1305f'] }[id];
    const y = () => sekilYolu(g, id, r); y(); dol(a); golge(y, b, .2, -.12); yuz(id === 'ucgen' ? .3 : id === 'yildiz' ? .06 : -.06, id === 'yildiz' ? .85 : 1);
  } else if (id === 'elma') {
    g.beginPath(); g.moveTo(0, -r * .5); g.quadraticCurveTo(r * .02, -r * .9, r * .2, -r * 1.1); g.lineWidth = L * 2; g.stroke();
    g.beginPath(); g.ellipse(r * .42, -r * .88, r * .3, r * .15, -.5, 0, 7); dol('#4fc24f', L * .8);
    const y = () => { g.beginPath(); g.moveTo(0, -r * .55); g.bezierCurveTo(-r * .5, -r * .95, -r * 1.12, -r * .5, -r * .98, r * .15); g.bezierCurveTo(-r * .88, r * .75, -r * .4, r * 1.1, 0, r * .88); g.bezierCurveTo(r * .4, r * 1.1, r * .88, r * .75, r * .98, r * .15); g.bezierCurveTo(r * 1.12, -r * .5, r * .5, -r * .95, 0, -r * .55); g.closePath(); };
    y(); dol('#ff3b3f'); golge(y, '#c71f36'); parla(.55, -.22, .1, .2, -.4); yuz(.22);
  } else if (id === 'muz') {
    g.rotate(-.25);
    const y = () => { g.beginPath(); g.moveTo(-r * .92, -r * .62); g.bezierCurveTo(-r * .95, r * .55, r * .1, r * 1.15, r * 1.02, r * .42); g.quadraticCurveTo(r * 1.1, r * .25, r * .92, r * .2); g.bezierCurveTo(r * .2, r * .35, -r * .4, -r * .05, -r * .56, -r * .72); g.quadraticCurveTo(-r * .75, -r * .85, -r * .92, -r * .62); g.closePath(); };
    y(); dol('#ffd92e'); golge(y, '#eeb000', .14, -.2); el(-.74, -.72, .15, .1, '#7a5230', L * .7, -.2); el(.98, .32, .08, .11, '#7a5230', 0);
  } else if (id === 'cilek') {
    const y = () => { g.beginPath(); g.moveTo(0, r * 1.08); g.bezierCurveTo(-r * .6, r * .75, -r * 1.05, r * .1, -r * .86, -r * .38); g.bezierCurveTo(-r * .66, -r * .78, -r * .2, -r * .66, 0, -r * .58); g.bezierCurveTo(r * .2, -r * .66, r * .66, -r * .78, r * .86, -r * .38); g.bezierCurveTo(r * 1.05, r * .1, r * .6, r * .75, 0, r * 1.08); g.closePath(); };
    y(); dol('#ff4766'); golge(y, '#cf2348');
    for (const [a, b] of [[-.55, -.15], [.55, -.15], [-.35, .5], [.35, .5], [0, .78], [-.62, .22], [.62, .22]]) el(a, b, .045, .075, '#ffe08a', 0);
    g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI + i * Math.PI / 4.5, q = i % 2 ? .26 : .62; g.lineTo(Math.cos(a) * q * r, (-.66 + Math.sin(a) * q * -.5) * r); } g.closePath(); dol('#3fb54a', L * .8); yuz(.08, .9);
  } else if (id === 'karpuz') {
    const y = () => { g.beginPath(); g.ellipse(0, 0, r * 1.12, r * .95, 0, 0, 7); };
    y(); dol('#3fae49'); g.save(); y(); g.clip(); g.strokeStyle = '#1f7a35'; g.lineWidth = r * .17;
    for (const u of [-.8, -.4, 0, .4, .8]) { g.beginPath(); g.moveTo(u * r * .4, -r); for (let i = 1; i <= 8; i++) g.lineTo((u * (.4 + Math.sin(i / 8 * Math.PI) * .75) + (i % 2 ? .07 : -.07)) * r, -r + i * r * .25); g.stroke(); }
    g.restore(); golge(y, 'rgba(10,60,40,.35)'); parla(.55, -.5, .1, .2, -.8);
    g.beginPath(); g.moveTo(0, -r * .92); g.quadraticCurveTo(r * .05, -r * 1.25, r * .3, -r * 1.18); g.lineWidth = L * 1.8; g.stroke();
  } else if (id === 'uzum') {
    g.beginPath(); g.moveTo(0, -r * .7); g.lineTo(r * .05, -r * 1.12); g.lineWidth = L * 2.2; g.stroke();
    const T = [[-.55, -.38], [0, -.45], [.55, -.38], [-.3, .05], [.3, .05], [0, .42], [0, .82]];
    for (const [a, b] of T) el(a, b, .33, .33, '#8c46d6');
    for (const [a, b] of T) { el(a - .06, b + .06, .3, .28, '#7433b8', 0); el(a + .02, b - .02, .27, .26, '#9d5be6', 0); parla(a + .1, b - .1, .06, .09); }
    g.beginPath(); g.ellipse(r * .36, -r * .86, r * .32, r * .17, -.35, 0, 7); dol('#4fc24f', L * .8);
  } else if (id === 'inek') {
    for (const u of [-1, 1]) { el(u * .5, -.88, .13, .26, '#ffe2b0', L, u * .35); el(u * 1.02, -.35, .3, .17, u < 0 ? '#4a3850' : '#fff', L, u * .3); }
    const y = () => { g.beginPath(); g.ellipse(0, -r * .1, r * .84, r * .82, 0, 0, 7); }; y(); dol('#fff'); g.save(); y(); g.clip(); el(-.5, -.45, .5, .48, '#4a3850', 0, .4); g.restore();
    el(0, .5, .68, .42, '#ffb3bd'); el(-.24, .45, .08, .11, '#b04a68', 0); el(.24, .45, .08, .11, '#b04a68', 0); g.beginPath(); g.arc(0, r * .55, r * .2, .4, Math.PI - .4); g.lineWidth = L * .75; g.stroke();
    for (const u of [-1, 1]) { el(u * .32, -.18, .13, .17, '#22132e', u < 0 ? L * .5 : 0); if (u < 0) el(-.32, -.18, .16, .2, '#fff', 0), el(-.32, -.17, .11, .15, '#22132e', 0); el(u * .32 + .04, -.24, .045, .05, '#fff', 0); }
  } else if (id === 'kopek') {
    const y = () => { g.beginPath(); g.ellipse(0, 0, r * .92, r * .86, 0, 0, 7); }; y(); dol('#e9b06a'); golge(y, '#cc8a43', .16, -.12);
    for (const u of [-1, 1]) el(u * .88, .02, .28, .62, '#96582c', L, u * -.22);
    el(0, .36, .5, .4, '#fff3e0', 0); el(0, .14, .19, .14, '#2b1a33', 0); g.lineWidth = L * .75; g.beginPath(); g.moveTo(0, r * .26); g.lineTo(0, r * .42); g.moveTo(-r * .24, r * .42); g.quadraticCurveTo(-r * .12, r * .58, 0, r * .42); g.quadraticCurveTo(r * .12, r * .58, r * .24, r * .42); g.stroke(); el(0, .66, .13, .16, '#ff7f92', L * .5);
    for (const u of [-1, 1]) { el(u * .36, -.14, .12, .16, '#22132e', 0); el(u * .36 + .04, -.2, .04, .05, '#fff', 0); }
  } else if (id === 'koyun') {
    const B = [[-.62, -.5], [0, -.74], [.62, -.5], [.86, .06], [-.86, .06], [.6, .6], [-.6, .6], [0, .74]];
    for (const [a, b] of B) el(a, b, .38, .38, '#fff'); for (const [a, b] of B) el(a * .92, b * .92, .4, .4, '#fdf8ff', 0);
    for (const u of [-1, 1]) el(u * .72, .02, .25, .14, '#6b5470', L * .8, u * .45);
    g.beginPath(); g.ellipse(0, r * .14, r * .54, r * .6, 0, 0, 7); dol('#7d6484', L * .8);
    el(-.2, -.44, .22, .19, '#fff', 0); el(.12, -.5, .24, .2, '#fff', 0); el(.34, -.38, .16, .15, '#fff', 0);
    for (const u of [-1, 1]) { el(u * .22, .06, .12, .15, '#fff', 0); el(u * .22, .08, .075, .1, '#22132e', 0); } g.beginPath(); g.arc(0, r * .36, r * .14, .3, Math.PI - .3); g.strokeStyle = '#fff'; g.lineWidth = L * .7; g.stroke();
  } else if (id === 'civciv') {
    g.beginPath(); g.moveTo(-r * .05, -r * .85); g.quadraticCurveTo(-r * .2, -r * 1.2, 0, -r * 1.18); g.moveTo(r * .05, -r * .85); g.quadraticCurveTo(r * .15, -r * 1.2, r * .3, -r * 1.08); g.lineWidth = L * 1.6; g.stroke();
    const y = () => { g.beginPath(); g.ellipse(0, 0, r * .95, r * .92, 0, 0, 7); }; y(); dol('#ffd92e'); golge(y, '#f0b200', .18, -.14);
    g.beginPath(); g.moveTo(-r * .2, r * .08); g.lineTo(r * .2, r * .08); g.lineTo(0, r * .36); g.closePath(); dol('#ff8a1f', L * .7);
    for (const u of [-1, 1]) { el(u * .4, -.12, .12, .16, '#22132e', 0); el(u * .4 + .04, -.18, .04, .05, '#fff', 0); el(u * .58, .16, .13, .08, 'rgba(255,110,60,.55)', 0); }
  } else if (id === 'kurbaga') {
    for (const u of [-1, 1]) el(u * .48, -.62, .34, .34, '#4fc24f');
    const y = () => { g.beginPath(); g.ellipse(0, r * .12, r * 1.02, r * .76, 0, 0, 7); }; y(); dol('#4fc24f'); golge(y, '#2f9640', .16, -.14); for (const u of [-1, 1]) { el(u * .48, -.6, .32, .32, '#4fc24f', 0); el(u * .48, -.62, .22, .23, '#fff', 0); el(u * .48, -.6, .13, .15, '#22132e', 0); el(u * .48 + .04, -.66, .045, .05, '#fff', 0); el(u * .68, .22, .13, .08, 'rgba(255,110,120,.6)', 0); }
    g.beginPath(); g.moveTo(-r * .52, r * .2); g.quadraticCurveTo(0, r * .68, r * .52, r * .2); g.lineWidth = L; g.stroke();
  } else if (id[0] === 'h' && id.length === 2) {
    const [c, d] = HARF_RENK[ALFABE.indexOf(id[1]) % 10];
    const y = () => { g.beginPath(); g.roundRect(-r, -r, r * 2, r * 2, r * .26); }; y(); dol(d); g.beginPath(); g.roundRect(-r * .84, -r * .9, r * 1.74, r * 1.7, r * .2); g.fillStyle = c; g.fill();
    yazi(id[1], ...harfYeri(id[1]));
  } else if (id === 'balik') {
    g.beginPath(); g.moveTo(-r * .5, 0); g.lineTo(-r * 1.08, -r * .52); g.quadraticCurveTo(-r * .85, 0, -r * 1.08, r * .52); g.closePath(); dol('#ff9f2e');
    const y = () => { g.beginPath(); g.ellipse(r * .14, 0, r * .84, r * .58, 0, 0, 7); }; y(); dol('#ffc13d'); golge(y, '#f0932a', .14, -.14); el(.52, -.12, .1, .13, '#22132e', 0); el(.55, -.16, .035, .045, '#fff', 0);
    g.beginPath(); g.arc(r * .2, 0, r * .3, -1, 1); g.lineWidth = L * .7; g.stroke();
  } else if (id.startsWith('v_')) { // vücudumuz: ten rengi çocuğun kahramanından
    const ten = (typeof K !== 'undefined' && K.avatar?.ten) || '#f6c49c', ic = karis(ten, '#b8402e', .3), koyu = karis(ten, '#6a1f14', .42);
    if (id === 'v_goz') {
      el(0, .05, 1.02, .8, '#ffffff'); g.save(); g.beginPath(); g.ellipse(0, r * .05, r * 1.02, r * .8, 0, 0, 7); g.clip(); el(0, .1, .6, .64, '#8a4f22', 0); el(0, .28, .4, .36, '#b9783a', 0); el(0, .08, .34, .38, '#1a0d0a', 0); el(.2, -.12, .19, .2, '#fff', 0); el(-.2, .36, .08, .08, '#fff', 0); g.restore();
      g.strokeStyle = '#2b1510'; g.lineWidth = L * 1.8; g.beginPath(); g.ellipse(0, r * .05, r * 1.02, r * .8, 0, Math.PI * 1.04, Math.PI * 1.96); g.stroke(); g.lineWidth = L; for (const a of [-2.55, -2.1, -1.57, -1.04, -.59]) { g.beginPath(); g.moveTo(Math.cos(a) * r * 1.02, r * .05 + Math.sin(a) * r * .8); g.lineTo(Math.cos(a) * r * 1.28, r * .02 + Math.sin(a) * r * 1.12); g.stroke(); }
    } else if (id === 'v_burun') {
      const y = () => { g.beginPath(); g.moveTo(-r * .2, -r); g.bezierCurveTo(-r * .3, -r * .3, -r * .5, 0, -r * .78, r * .3); g.bezierCurveTo(-r * 1.05, r * .72, -r * .5, r * .98, -r * .3, r * .74); g.quadraticCurveTo(0, r * 1.12, r * .3, r * .74); g.bezierCurveTo(r * .5, r * .98, r * 1.05, r * .72, r * .78, r * .3); g.bezierCurveTo(r * .5, 0, r * .3, -r * .3, r * .2, -r); g.quadraticCurveTo(0, -r * 1.12, -r * .2, -r); g.closePath(); };
      y(); dol(ten); golge(y, ic, .1, -.2); for (const u of [-1, 1]) el(u * .36, .7, .15, .1, koyu, 0, -u * .35); parla(.12, .18, .13, .24, .1);
    } else if (id === 'v_agiz') {
      const y = () => { g.beginPath(); g.moveTo(-r * 1.08, -r * .32); g.quadraticCurveTo(0, r * .02, r * 1.08, -r * .32); g.bezierCurveTo(r * .98, r * 1.05, -r * .98, r * 1.05, -r * 1.08, -r * .32); g.closePath(); };
      y(); g.strokeStyle = '#e0566a'; g.lineWidth = L * 3; g.stroke(); g.fillStyle = '#6b1524'; g.fill(); g.save(); y(); g.clip(); el(0, .74, .62, .42, '#f0707c', 0); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-r, -r * .5); g.lineTo(r, -r * .5); g.quadraticCurveTo(r * .8, r * .16, 0, r * .2); g.quadraticCurveTo(-r * .8, r * .16, -r, -r * .5); g.fill(); g.restore();
    } else if (id === 'v_kulak') {
      const y = () => { g.beginPath(); g.moveTo(-r * .42, r * .5); g.bezierCurveTo(-r * .82, -r * .2, -r * .78, -r * 1.08, r * .08, -r * 1.06); g.bezierCurveTo(r * .98, -r * 1.02, r * .94, -r * .1, r * .5, r * .32); g.bezierCurveTo(r * .24, r * .62, r * .32, r * 1.06, -r * .12, r * 1.06); g.bezierCurveTo(-r * .42, r * 1.06, -r * .4, r * .76, -r * .42, r * .5); g.closePath(); };
      y(); dol(ten); golge(y, ic, .16, -.12); g.strokeStyle = koyu; g.lineWidth = L * 1.7; g.beginPath(); g.moveTo(-r * .36, -r * .28); g.bezierCurveTo(-r * .4, -r * .86, r * .64, -r * .92, r * .56, -r * .28); g.quadraticCurveTo(r * .46, r * .02, r * .22, r * .24); g.stroke(); g.beginPath(); g.moveTo(-r * .06, -r * .42); g.bezierCurveTo(r * .34, -r * .56, r * .32, -r * .04, -r * .02, r * .16); g.quadraticCurveTo(-r * .16, r * .3, -r * .1, r * .5); g.stroke();
    } else if (id === 'v_el') {
      const kap = (x, y, a, w, u, s) => p => { p.save(); p.translate(x * r, y * r); p.rotate(a); p.beginPath(); p.roundRect(-w * r, -u * r, w * 2 * r, s * r, w * r); p.restore(); };
      const y = p => { p.beginPath(); p.moveTo(-r * .62, r * .06); p.quadraticCurveTo(0, -r * .2, r * .62, r * .06); p.quadraticCurveTo(r * .72, r * .92, r * .1, r * 1.02); p.quadraticCurveTo(-r * .64, r * 1.02, -r * .62, r * .06); p.closePath(); };
      const parca = [kap(-.46, .1, -.32, .165, .66, .96), kap(-.17, -.1, -.1, .17, .8, 1.1), kap(.16, -.1, .1, .17, .78, 1.08), kap(.47, .1, .32, .16, .62, .92), kap(-.5, .5, -1.02, .175, .6, .8), y];
      g.strokeStyle = koyult(ten); g.lineWidth = L * 2.2; for (const p of parca) { p(g); g.stroke(); } g.fillStyle = parlat(g, ten, r); for (const p of parca) { p(g); g.fill(); }
      golge(() => y(g), ic, .06, -.3); g.strokeStyle = koyu; g.globalAlpha = .55; g.lineWidth = L * .8; g.beginPath(); g.moveTo(-r * .3, r * .42); g.quadraticCurveTo(r * .1, r * .26, r * .44, r * .4); g.moveTo(-r * .26, r * .68); g.quadraticCurveTo(r * .06, r * .6, r * .32, r * .68); g.stroke(); g.globalAlpha = 1;
    } else {
      for (const [x, y, q] of [[-.52, -.72, .27], [-.1, -.84, .2], [.2, -.76, .18], [.44, -.6, .165], [.64, -.4, .15]]) el(x, y, q, q * 1.1, ten);
      const y = () => { g.beginPath(); g.moveTo(-r * .74, -r * .3); g.bezierCurveTo(-r * .72, -r * .78, r * .62, -r * .66, r * .74, -r * .12); g.bezierCurveTo(r * .78, r * .3, r * .34, r * .34, r * .4, r * .72); g.bezierCurveTo(r * .42, r * 1.16, -r * .5, r * 1.18, -r * .52, r * .7); g.bezierCurveTo(-r * .52, r * .3, -r * .74, r * .12, -r * .74, -r * .3); g.closePath(); }; y(); dol(ten); golge(y, ic, .12, -.16);
      el(-.22, -.24, .34, .2, 'rgba(255,255,255,.22)', 0, .1); el(-.06, .78, .26, .2, 'rgba(255,255,255,.2)', 0);
    }
  } else if (id === 'damla') {
    const y = () => { g.beginPath(); g.moveTo(0, -r * 1.1); g.bezierCurveTo(r * .3, -r * .5, r * .86, -r * .1, r * .86, r * .34); g.arc(0, r * .3, r * .86, .05, Math.PI - .05); g.bezierCurveTo(-r * .86, -r * .1, -r * .3, -r * .5, 0, -r * 1.1); g.closePath(); };
    y(); dol('#2b8cff'); golge(y, '#1a5fd0', -.2, 0); parla(-.42, .05, .13, .26, .4);
  } else if (id === 'ay') {
    const y = () => { g.beginPath(); g.arc(-r * .06, 0, r, -1.15, 1.15, true); g.quadraticCurveTo(-r * .28, 0, r * .35, -r * .91); g.closePath(); };
    y(); dol('#ffd23f'); golge(y, '#eda400', -.3, -.1); el(-.62, -.3, .1, .16, 'rgba(255,255,255,.75)', 0, .5); el(-.6, .32, .1, .1, 'rgba(210,140,0,.35)', 0); el(-.36, .66, .08, .08, 'rgba(210,140,0,.35)', 0);
  } else if (id === 'top') {
    el(0, 0, 1, 1, '#ffffff'); g.save(); g.beginPath(); g.arc(0, 0, r, 0, 7); g.clip();
    for (let i = 0; i < 6; i++) { g.fillStyle = ['#ff4b55', '#ffffff', '#2b8cff', '#ffffff', '#ffc52e', '#ffffff'][i]; g.beginPath(); g.moveTo(-r * .16, -r * .3); g.arc(-r * .16, -r * .3, r * 2, i * Math.PI / 3, (i + 1) * Math.PI / 3); g.closePath(); g.fill(); } g.restore();
    golge(() => { g.beginPath(); g.arc(0, 0, r, 0, 7); }, '#b9aee0', .2, -.2); el(-.16, -.3, .2, .16, '#ff8a1f', 0); parla(.3, -.62, .2, .11, .5); g.beginPath(); g.arc(0, 0, r, 0, 7); g.strokeStyle = '#8a7bb5'; g.lineWidth = L; g.stroke();
  } else if (id === 'zipmir') { // Z harfinin resmi
    if (Uc) { g.scale(r / 33, r / 33); Uc.amblem.zipmir(g); } else { g.translate(0, r); g.scale(r / 80, r / 80); zipmirCiz(g, DURUSLAR.bekle(0)); }
  } else if (id === 'buyuk' || id === 'kucuk') { // aynı top, iki boy; ikisi de aynı yere basar
    const b = id === 'buyuk' ? 1.08 : .42; el(0, 1.06, b * .8, .09, 'rgba(60,30,110,.2)', 0); g.translate(0, r * (1.06 - b)); esyaCiz(g, 'top', r * b);
  } else if (id === 'mutlu' || id === 'uzgun') {
    const m = id === 'mutlu', y = () => { g.beginPath(); g.arc(0, 0, r, 0, 7); }; y(); dol(m ? '#ffd21f' : '#7db7f0'); golge(y, m ? '#eda400' : '#3f7fc8'); for (const u of [-1, 1]) { el(u * .36, -.16, .13, .19, '#22132e', 0); el(u * .36 + .04, -.24, .05, .06, '#fff', 0); el(u * .62, .16, .15, .1, m ? 'rgba(255,90,80,.5)' : 'rgba(255,120,150,.35)', 0); }
    g.lineWidth = L * 1.1; g.strokeStyle = '#4a1f2e'; if (m) { g.beginPath(); g.moveTo(-r * .46, r * .2); g.quadraticCurveTo(0, r * .34, r * .46, r * .2); g.quadraticCurveTo(r * .36, r * .76, 0, r * .76); g.quadraticCurveTo(-r * .36, r * .76, -r * .46, r * .2); g.closePath(); g.fillStyle = '#7a1c2c'; g.fill(); g.save(); g.clip(); el(0, .74, .26, .2, '#ff7f8c', 0); g.restore(); }
    else { g.beginPath(); g.arc(0, r * .74, r * .34, Math.PI * 1.18, Math.PI * 1.82); g.stroke(); for (const u of [-1, 1]) { g.beginPath(); g.moveTo(u * r * .2, -r * .56); g.lineTo(u * r * .52, -r * .43); g.stroke(); } g.beginPath(); g.moveTo(r * .46, r * .04); g.quadraticCurveTo(r * .72, r * .42, r * .48, r * .46); g.quadraticCurveTo(r * .26, r * .42, r * .46, r * .04); g.closePath(); g.fillStyle = '#e6f6ff'; g.fill(); g.lineWidth = L * .5; g.strokeStyle = '#2f7fd0'; g.stroke(); }
  } else if (id === 'acik' || id === 'kapali') { // kapı
    const yol = (x, y, w, h, q) => { g.beginPath(); g.roundRect(x * r, y * r, w * r, h * r, q); }, k = [r * .5, r * .5, r * .06, r * .06]; yol(-.78, -1.08, 1.56, 2.14, k); dol('#b9763f');
    if (id === 'acik') { yol(-.6, -.9, 1.2, 1.9, k); g.save(); g.clip(); g.fillStyle = '#8fdcf7'; g.fillRect(-r, -r, r * 2, r * 2); el(.28, -.48, .2, .2, '#ffd84d', 0); el(-.1, .98, .9, .52, '#6ccb3f', 0); el(.6, 1.02, .7, .4, '#a4e65a', 0); g.restore(); g.beginPath(); g.moveTo(-r * .6, -r * .8); g.lineTo(-r * 1.2, -r * .98); g.lineTo(-r * 1.2, r * 1.16); g.lineTo(-r * .6, r); g.closePath(); dol('#ff5a4d'); el(-1.06, .12, .075, .1, '#ffd84d', L * .5); }
    else { yol(-.6, -.9, 1.2, 1.9, k); dol('#ff5a4d', L * .6); g.strokeStyle = 'rgba(130,20,30,.35)'; g.lineWidth = L * .8; for (const y of [-.62, .16]) { yol(-.38, y, .76, .56, r * .12); g.stroke(); } el(.42, .1, .1, .1, '#ffd84d', L * .5); }
  } else if (id === 'dolu' || id === 'bos') { // bardak
    const y = () => { g.beginPath(); g.moveTo(-r * .72, -r * .82); g.lineTo(r * .72, -r * .82); g.lineTo(r * .54, r * .94); g.quadraticCurveTo(0, r * 1.08, -r * .54, r * .94); g.closePath(); }; if (id === 'dolu') { g.lineWidth = L * 2.2; g.strokeStyle = '#ff5c8a'; g.beginPath(); g.moveTo(r * .1, r * .3); g.lineTo(r * .34, -r * 1.2); g.lineTo(r * .7, -r * 1.3); g.stroke(); }
    y(); g.fillStyle = 'rgba(214,240,255,.75)'; g.fill(); if (id === 'dolu') { g.save(); y(); g.clip(); g.fillStyle = parlat(g, '#ff9f1f', r); g.fillRect(-r, -r * .56, r * 2, r * 2); el(0, -.56, .72, .1, '#ffc45e', 0); g.restore(); } y(); g.strokeStyle = '#6fa8d8'; g.lineWidth = L * 1.2; g.stroke(); el(-.44, .1, .05, .42, 'rgba(255,255,255,.75)', 0, -.1);
  } else if (id === 'uzun' || id === 'kisa') { // kalem; ikisi de aynı yere basar
    const h = id === 'uzun' ? 2.3 : 1.12, a = 1.14 - h, w = .3; g.beginPath(); g.moveTo(-w * r, (a + .46) * r); g.lineTo(0, a * r); g.lineTo(w * r, (a + .46) * r); g.closePath(); dol('#ffe0b0'); g.beginPath(); g.moveTo(-w * .36 * r, (a + .17) * r); g.lineTo(0, a * r); g.lineTo(w * .36 * r, (a + .17) * r); g.closePath(); g.fillStyle = '#4a3270'; g.fill();
    g.beginPath(); g.rect(-w * r, (a + .46) * r, w * 2 * r, (1.14 - .34 - a - .46) * r); dol('#2fb869'); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-w * .5 * r, (a + .46) * r, w * .4 * r, (1.14 - .34 - a - .46) * r); g.beginPath(); g.rect(-w * r, .8 * r, w * 2 * r, .12 * r); dol('#cfd6e6', L * .6); g.beginPath(); g.roundRect(-w * r, .92 * r, w * 2 * r, .22 * r, [0, 0, r * .12, r * .12]); dol('#ff8fb0', L * .8);
  } else if (id === 'gunduz' || id === 'gece') {
    const gn = id === 'gunduz', y = () => { g.beginPath(); g.arc(0, 0, r, 0, 7); }; y(); dol(gn ? '#6cc9f7' : '#3b3a96'); g.save(); y(); g.clip(); el(-.3, 1.05, .95, .5, gn ? '#6ccb3f' : '#25245f', 0); el(.6, 1.1, .8, .46, gn ? '#8fdc55' : '#2f2e74', 0); g.restore();
    if (gn) { g.strokeStyle = '#ffb51e'; g.lineWidth = L * 1.2; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + .2; g.beginPath(); g.moveTo(Math.cos(a) * r * .5, -r * .14 + Math.sin(a) * r * .5); g.lineTo(Math.cos(a) * r * .66, -r * .14 + Math.sin(a) * r * .66); g.stroke(); } el(0, -.14, .38, .38, '#ffd21f', L * .6); }
    else { g.save(); g.translate(r * .05, -r * .16); esyaCiz(g, 'ay', r * .46); g.restore(); for (const [x, y, q] of [[.52, -.42, .15], [.5, .22, .1], [-.55, -.5, .1], [-.62, .12, .13]]) { g.save(); g.translate(x * r, y * r); g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? .45 : 1; g.lineTo(Math.cos(a) * q * k * r, Math.sin(a) * q * k * r); } g.closePath(); g.fillStyle = '#ffe27a'; g.fill(); g.restore(); } }
  } else if (id === 'sicak' || id === 'soguk') { // aynı kupa: dumanlı ya da buzlu
    const s = id === 'sicak', a = s ? '#ff5a4d' : '#58b8f2'; g.beginPath(); g.ellipse(r * .74, r * .42, r * .3, r * .32, 0, 0, 7); g.lineWidth = L * 4; g.strokeStyle = koyult(a); g.stroke(); g.lineWidth = L * 2.2; g.strokeStyle = a; g.stroke();
    if (!s) for (const [x, y, q] of [[-.36, -.3, -.25], [.14, -.36, .3]]) { g.save(); g.translate(x * r, y * r); g.rotate(q); g.beginPath(); g.roundRect(-r * .24, -r * .24, r * .48, r * .48, r * .09); dol('#dff4ff', L * .7); g.fillStyle = '#fff'; g.fillRect(-r * .14, -r * .14, r * .1, r * .2); g.restore(); }
    const y = () => { g.beginPath(); g.moveTo(-r * .82, -r * .2); g.lineTo(r * .7, -r * .2); g.quadraticCurveTo(r * .72, r * 1.02, r * .3, r * 1.04); g.lineTo(-r * .42, r * 1.04); g.quadraticCurveTo(-r * .84, r * 1.02, -r * .82, -r * .2); g.closePath(); }; y(); dol(a); golge(y, s ? '#c9323c' : '#1f7fc8', .1, -.1);
    if (s) { for (const [x, k] of [[-.44, 0], [-.04, 1], [.36, 0]]) { g.beginPath(); g.moveTo(x * r, -r * .36); g.bezierCurveTo((x + .24) * r, -r * .56, (x - .24) * r, -r * .78, (x + .04) * r, -r * (1.02 + k * .16)); g.lineWidth = L * 2.4; g.strokeStyle = 'rgba(120,90,160,.45)'; g.stroke(); g.lineWidth = L * 1.5; g.strokeStyle = '#fff'; g.stroke(); } }
    else { g.strokeStyle = '#fff'; g.lineWidth = L * .9; for (let i = 0; i < 3; i++) { const q = i * Math.PI / 3 + Math.PI / 6; g.beginPath(); g.moveTo((-.06 + Math.cos(q) * .3) * r, (.42 + Math.sin(q) * .3) * r); g.lineTo((-.06 - Math.cos(q) * .3) * r, (.42 - Math.sin(q) * .3) * r); g.stroke(); } }
  } else if (id === 'boncuk') {
    el(0, 0, 1, 1, '#1558d6'); el(0, 0, .68, .68, '#fff', 0); el(0, 0, .46, .46, '#58c4ff', 0); el(0, 0, .24, .24, '#1a1330', 0); parla(.45, -.58, .13, .22, -.8);
  }
  g.restore();
}
