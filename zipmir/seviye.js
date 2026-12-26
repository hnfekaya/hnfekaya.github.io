// Seviye sistemi: yaşa göre başlangıç, öğrenme hızına göre ilerleme.
// Her dersin üç basamağı var (0 = kapalı). Burada çizim yok; yalnızca K (cihazdaki kayıt) değişir.
const BASAMAK = ['Kapalı', 'Tanıma', 'Eşleştirme', 'Düşünme'];
const ACILIS = ['renkler', 'meyveler', 'hayvanlar', 'vucut', 'tasitlar', 'zitlar', 'sebzeler', 'sayilar', 'duygular', 'sekiller', 'hava', 'harfler'];
const BASLANGIC = {
  3: { renkler: 1, meyveler: 1, hayvanlar: 1 },
  4: { renkler: 1, meyveler: 1, hayvanlar: 1, vucut: 1, tasitlar: 1, zitlar: 1, sebzeler: 1, sayilar: 1 },
  5: { renkler: 2, meyveler: 2, hayvanlar: 2, vucut: 2, tasitlar: 2, zitlar: 2, sebzeler: 2, sayilar: 1, duygular: 1, sekiller: 1 },
  6: { renkler: 3, meyveler: 3, hayvanlar: 3, vucut: 2, tasitlar: 3, zitlar: 3, sebzeler: 3, sayilar: 2, duygular: 2, sekiller: 2, hava: 2, harfler: 1 }
};
const GEREKEN = { yavas: 3, normal: 2, hizli: 1 }; // basamak atlamak için art arda kaç iyi ders. Hızlı ve kusursuz ders de bir sayılır: ilk basamakta iki seçenek var, üç soru şansla da bilinebilir
// Aralıklı tekrar: yanlış bilinen nesne sonraki derste yeniden sorulur, doğru bilinen giderek uzayan aralarla geri gelir.
// K.bil[nesne] = { k: üst üste kaç ayrı seferde bildi, g: yeniden sorulacağı gün, t: bildiği soru türleri }
const ARA_GUN = [0, 2, 5, 12, 30]; // k'ye göre kaç gün sonra
const DIKKAT = ['farkli', 'bellek']; // bu sorular nesneyi tanımayı değil dikkati ölçer: doğrusu "biliyor" saydırmaz, yanlışı yalnızca tekrar istetir
const gunNo = (z = new Date()) => Math.round(Date.UTC(z.getFullYear(), z.getMonth(), z.getDate()) / 864e5);
const Seviye = (() => {
  const bos = b => ({ b, n: 0, iyi: 0, zor: 0, s: [], usta: false, yeni: false, kapali: false });
  const il = id => (K.il ||= {})[id] ||= bos(0);
  const ort = d => d.length ? d.reduce((a, b) => a + b, 0) / d.length : null;
  const gecti = (x, b, yeni = true) => Object.assign(x, { b, iyi: 0, zor: 0, s: [], usta: false, yeni });
  // Doğum ayı bilinmiyorsa seçildiği ay sayılır: yaş, seçimden tam bir yıl sonra artar
  const yas = (z = new Date()) => { if (!K.dogum) return 3; const { y, a } = K.dogum; return Math.max(3, Math.min(6, z.getFullYear() - y - (z.getMonth() + 1 < a ? 1 : 0))); };
  // Yaşın başlangıcını uygula: oynanmış ders geriye alınmaz, velinin kapattığı açılmaz. Açılan ve yükselenleri döndürür.
  function uygula(y, tam) {
    const B = BASLANGIC[y], d = [];
    for (const id of ACILIS) { const x = il(id), h = B[id] || 0; if (x.kapali) continue; if (h > x.b || (tam && !x.n && h !== x.b)) { if (h > x.b) d.push(id); gecti(x, h, !tam); } }
    K.yasU = y; return d;
  }
  function yasKur(y, ay = K.dogum?.sec ? K.dogum.a : 0, z = new Date()) { const m = z.getMonth() + 1, a = ay || m; K.dogum = { y: z.getFullYear() - y - (m < a ? 1 : 0), a, sec: !!ay }; return uygula(y, true); }
  const yasBak = z => { const y = yas(z); return K.dogum && y > (K.yasU || 0) ? uygula(y) : []; };
  // Oyuna sonradan eklenen dersler, daha önce oynamış çocuğa da açılır: yaşına göre ya da kendinden önceki ders açıksa
  function yeniDers() { if (!K.dogum) return []; const B = BASLANGIC[yas()]; return ACILIS.filter((id, i) => { if (K.il?.[id]) return false; const b = Math.max(B[id] || 0, i && il(ACILIS[i - 1]).b ? 1 : 0); gecti(il(id), b, b > 0); return b > 0; }); }
  const acik = () => ACILIS.filter(id => il(id).b > 0);
  // 1'den 10'a: üç ders açıkken 1, bütün dersler son basamaktayken 10
  const seviye = () => { const t = ACILIS.reduce((t, id) => t + il(id).b, 0), son = ACILIS.length * 3; return t >= son ? 10 : Math.max(1, Math.min(9, 1 + Math.round((t - 3) * 9 / (son - 3)))); };
  const gerek = () => GEREKEN[K.hiz] || 2;
  const hazir = id => { const x = il(id); return x.b > 0 && !x.usta && x.iyi >= gerek(); };
  function siradakiniAc() { const id = ACILIS.find(i => !il(i).b && !il(i).kapali); if (id) gecti(il(id), 1); return id || null; }
  // Bir nesnenin ne kadar gerekli olduğu. 3: yanlış bildi, 2: tekrar günü geldi, 1: hiç sorulmadı, 0: biliyor, günü gelmedi
  const oncelik = (nesne, g = gunNo()) => { const x = K.bil?.[nesne]; return !x ? 1 : x.k ? x.g <= g ? 2 : 0 : 3; };
  function ogren({ id, ok, tur = 'bul' }, g) {
    const x = (K.bil ||= {})[id] ||= { k: 0, g, t: [] }, dikkat = DIKKAT.includes(tur);
    if (!ok) { x.g = g; if (!dikkat) x.k = 0; return; } if (dikkat) return; if (!x.t.includes(tur)) x.t.push(tur);
    if (!x.k || x.g <= g) { x.k = Math.min(ARA_GUN.length - 1, x.k + 1); x.g = g + ARA_GUN[x.k]; } // aynı gün yeniden bilmek ilerletmez
  }
  // Öğrendi: ayrı günlerde iki kez ve iki ayrı soru türüyle, ilk dokunuşta bildi
  const durum = nesne => { const x = K.bil?.[nesne]; return !x ? null : !x.k ? 'tekrar' : x.k > 1 && x.t.length > 1 ? 'ogrendi' : 'pekisiyor'; };
  // Aralıklı tekrardan önceki kayıtlar: son cevabı doğru olan pekişiyor, yanlış olan tekrar sorulacak
  const eskiBil = (g = gunNo()) => Object.fromEntries(Object.entries(K.oge || {}).filter(([, d]) => d.length).map(([n, d]) => [n, d.at(-1) ? { k: 1, g: g + ARA_GUN[1], t: ['bul'] } : { k: 0, g, t: [] }]));
  // sonuc: [{ id, ok, sn, tur }] her soru için bir kayıt; ok = ilk dokunuşta doğru
  function dersBitti(id, sonuc, g = gunNo()) {
    const x = il(id), once = seviye(), h = { id, yukari: false, asagi: false, usta: false, acilan: null }; x.n++; x.yeni = false;
    for (const s of sonuc) { x.s = [...x.s, +s.ok].slice(-6); K.son = [...(K.son || []), +s.ok].slice(-20); (K.oge ||= {})[s.id] = [...(K.oge[s.id] || []), +s.ok].slice(-4); ogren(s, g); }
    if (sonuc.length) {
      if (ort(sonuc.map(s => +s.ok)) > .6) { x.iyi++; x.zor = 0; } else { x.zor++; x.iyi = 0; }
      if (K.oto !== false && x.b) {
        if (hazir(id)) { if (x.b < 3) { gecti(x, x.b + 1); h.yukari = true; } else { x.usta = true; h.usta = true; } h.acilan = siradakiniAc(); }
        else if (x.zor >= 2 && x.b > 1) { gecti(x, x.b - 1, false); h.asagi = true; }
      }
    }
    h.once = once; h.seviye = seviye(); return h;
  }
  // Veli elle ayarlar. Son açık ders kapatılamaz.
  function elle(id, b) { const x = il(id); if (!b && acik().length < 2 && x.b) return false; if (b !== x.b) gecti(x, b); x.kapali = !b; return true; }
  // Sıradaki ders: önce yeni açılan, sonra en az oynanan
  function oneri(simdi) { const a = acik().filter(id => id !== simdi); return a.find(id => il(id).yeni) || a.sort((p, q) => il(p).n - il(q).n)[0] || simdi || ACILIS[0]; }
  const say = d => Object.keys(K.bil || {}).filter(n => durum(n) === d), tekrar = () => say('tekrar');
  function sifirla() { K.il = {}; K.son = []; K.oge = {}; K.bil = {}; K.boncuk = {}; K.bitti = {}; K.yol = 1; K.yolB = {}; K.dongu = 0; uygula(yas(), true); }
  return { il, yas, yasKur, yasBak, yeniDers, acik, seviye, hazir, gerek, dersBitti, elle, oneri, oncelik, durum, say, eskiBil, tekrar, sifirla, ortalama: () => ort(K.son || []), dersOrt: id => ort(il(id).s) };
})();
// Basamağa göre soru türleri. bul: adını duy, bul. Diğerleri yeni görevler olarak açılır.
// Cümlesi henüz seslendirilmemiş soru sorulmaz: yerine sesi olan başka bir nesne ya da "Hangisi farklı?" gelir.
const SORU_TUR = {
  renkler: [['bul', 'bul', 'bul'], ['bul', 'farkli', 'esles'], ['esles', 'bellek', 'farkli']],
  meyveler: [['bul', 'bul', 'bul'], ['bul', 'farkli', 'bul'], ['golge', 'bilmece', 'bellek']],
  hayvanlar: [['bul', 'bul', 'bul'], ['bul', 'farkli', 'bul'], ['golge', 'bilmece', 'bellek']],
  tasitlar: [['bul', 'bul', 'bul'], ['bul', 'golge', 'farkli'], ['bilmece', 'golge', 'bellek']],
  sebzeler: [['bul', 'bul', 'bul'], ['bul', 'golge', 'farkli'], ['bilmece', 'golge', 'bellek']],
  duygular: [['bul', 'bul', 'bul'], ['bul', 'farkli', 'bilmece'], ['bilmece', 'bellek', 'bilmece']],
  hava: [['bul', 'bul', 'bul'], ['bul', 'farkli', 'bilmece'], ['bilmece', 'bellek', 'bilmece']],
  sekiller: [['bul', 'bul', 'bul'], ['bul', 'farkli', 'bul'], ['golge', 'bellek', 'farkli']],
  vucut: [['bul', 'bul', 'bul'], ['bul', 'is', 'bul'], ['is', 'bellek', 'is']],
  zitlar: [['bul', 'farkli', 'golge'], ['farkli', 'golge', 'ters'], ['ters', 'golge', 'bellek']],
  sayilar: [['bul', 'bul', 'bul'], ['bul', 'kac', 'farkli'], ['kac', 'bellek', 'kac']],
  harfler: [['bul', 'golge', 'bul'], ['bul', 'ilk', 'golge'], ['ilk', 'bellek', 'golge']]
};
// Tekrar sorusu: bir şeyi gerçekten bilip bilmediği ancak başka bir soruyla anlaşılır. Çocuğun o nesnede henüz bilmediği tür seçilir
const TEKRAR_TUR = { renkler: ['bul', 'esles'], meyveler: ['bul', 'golge', 'bilmece'], hayvanlar: ['bul', 'golge', 'bilmece'], tasitlar: ['bul', 'golge', 'bilmece'], sebzeler: ['bul', 'golge', 'bilmece'], duygular: ['bul', 'bilmece'], hava: ['bul', 'bilmece'], sekiller: ['bul', 'golge'], vucut: ['bul', 'is'], zitlar: ['bul', 'ters', 'golge'], sayilar: ['bul', 'kac'], harfler: ['bul', 'ilk', 'golge'] };
const RENGI = { kirmizi: 'elma', sari: 'muz', mavi: 'damla', yesil: 'kurbaga', mor: 'uzum' }; // "Bu hangi renk?" resimleri
// Her harfin resmi. Ğ hiçbir sözcüğün başında olmadığı için onun resmi "dağ", ona "hangi harfle başlar" sorulmaz
const ILK = Object.fromEntries(Object.entries({
  A: ['ay', 'Ay'], B: ['balik', 'Balık'], C: ['civciv', 'Civciv'], Ç: ['cilek', 'Çilek'], D: ['damla', 'Damla'], E: ['elma', 'Elma'], F: ['fil', 'Fil'], G: ['gunes', 'Güneş'], Ğ: ['dag', 'Dağ'], H: ['havuc', 'Havuç'],
  I: ['isik', 'Işık'], İ: ['inek', 'İnek'], J: ['jole', 'Jöle'], K: ['karpuz', 'Karpuz'], L: ['limon', 'Limon'], M: ['muz', 'Muz'], N: ['nar', 'Nar'], O: ['otobus', 'Otobüs'], Ö: ['ordek', 'Ördek'], P: ['penguen', 'Penguen'],
  R: ['robot', 'Robot'], S: ['saat', 'Saat'], Ş: ['semsiye', 'Şemsiye'], T: ['top', 'Top'], U: ['ucak', 'Uçak'], Ü: ['uzum', 'Üzüm'], V: ['vapur', 'Vapur'], Y: ['yildiz', 'Yıldız'], Z: ['zipmir', 'Zıpmır']
}).map(([h, v]) => ['h' + h, v]));
const ISI = { v_goz: 'görürüz', v_burun: 'koklarız', v_agiz: 'yeriz', v_kulak: 'duyarız', v_el: 'tutarız', v_ayak: 'yürürüz' };
// Sorunun sesi ve ekrandaki yazısı
function soruMetni(d, D) {
  const [id, ad] = D.nesne[d.hedef];
  switch (d.tur) {
    case 'farkli': return ['farkli', 'Hangisi farklı?'];
    case 'golge': return ['golge', 'Bu gölge hangisinin?'];
    case 'bellek': return d.acT === undefined ? ['bak', 'İyi bak, aklında tut!'] : ['gordun', 'Hangisini gördün?'];
    case 'ters': return ['ters', 'Bunun tersi hangisi?'];
    case 'esles': return ['ne_renk', 'Bu hangi renk?'];
    case 'kac': return ['kac', 'Kaç elma var?'];
    case 'ilk': return ['ilk_' + id, ILK[id][1] + ' hangi harfle başlar?'];
    case 'bilmece': return ['bil_' + id, SES['bil_' + id]?.[2]];
    case 'is': return ['is_' + id, 'Neyle ' + ISI[id] + '?'];
    default: return ['soru_' + id, D.soru(ad)];
  }
}
