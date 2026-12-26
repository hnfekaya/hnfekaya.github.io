// Oyunun kendisi: bölüm kurma, fizik, dersler, ekranlar
const cv = $('#tuval'), g = cv.getContext('2d');
let VW = 520, VH = 900, S = 1, GY = 640;
// YAN: ekran belirgin yatay (stil.css'teki min-aspect-ratio: 5/4 ile aynı sınır). Dünya yakından çizilir, duraklarda karakterler solda, dokunulacak şeyler sağda durur.
// UST: üstteki düğme sırasının altı, oyun ölçüsünde
let YAN = false, UST = 160, kademe = 0; // kademe: yavaş telefonda çizim kaç basamak hafifledi (hizBak)
const YAZI = '"Baloo 2", "Comic Sans MS", sans-serif';
function boyutla() {
  // Ölçü sayfadan değil tuvalden alınır: iPhone yan çevrilince innerHeight bir süre eski boyu söyleyebiliyor
  const w = cv.clientWidth || innerWidth || 390, h = cv.clientHeight || innerHeight || 780, d = Math.min(devicePixelRatio || 1, [2, 1.5, 1.25][kademe]), dik = h > w; YAN = w >= h * 1.25;
  const s = YAN ? h / (Math.min(640, Math.max(450, h * .35 + 320)) * (['oyun', 'bitti'].includes(G.ekran) && G.B?.ucus ? 1.22 : 1)) : Math.min(w / (dik ? 480 : 520), h / 720), W = Math.round(w * d), H = Math.round(h * d);
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } S = s * d; VW = w / s; VH = h / s; GY = VH * (YAN ? .86 : dik ? .83 : .79); UST = YAN ? (h > 560 ? 90 : 68) / s : 160 / s;
}

// ---- Kayıt (yalnızca bu cihazda) ----
const bosKayit = () => ({ boncuk: {}, bitti: {}, sinir: 15, gun: Sure.gun(), sn: 0, ek: 0, oturum: { sn: 0, z: 0, mola: 0 }, muzik: true, avatar: null, il: {}, son: [], oge: {}, bil: null, oto: true, hiz: 'normal', gunler: {}, hareket: {}, toplam: null, hediye: [], balik: 0, yol: null, yolB: {}, harf: [], arkadas: [], sonDersler: [], uyelik: null, acikDunya: null, cocuk: null, dongu: 0 });
let K = bosKayit();
try { K = { ...K, ...JSON.parse(localStorage.getItem('zipmir') || '{}') }; } catch { }
// Eski kayıtlarda (ve yedeklerde) olmayan alanlar
function kayitTamamla() {
  K.toplam ??= Object.values(K.boncuk).flat().reduce((a, b) => a + b, 0); // hediyelerden önceki kayıtlarda duran boncuklar da sayılır
  K.yol ??= 1 + Object.values(K.bitti).reduce((a, b) => a + b, 0); // seviye yolundan önce bitirilen dersler de seviye sayılır
  K.molaAra ??= 8; // kaç dakikada bir mola, anne baba seçer
  K.bil ??= Seviye.eskiBil(); // aralıklı tekrardan önceki cevaplar
  K.acikDunya ??= Yol.plan(K.yol).w; // üyelikten önce ulaşılan dünyalar kapanmaz
  if (K.uyelik === 'deneme') K.uyelik = Uyelik.denemeYap(); // süresiz denemenin ilk hali
}
kayitTamamla();
const kaydet = () => { try { localStorage.setItem('zipmir', kaydet.son = JSON.stringify(K)); } catch { } };
try { kaydet.son = localStorage.getItem('zipmir'); } catch { } // son yazılan ya da okunan kayıt
Ses.muzik(K.muzik);

// ---- Bölüm kurma ----
// Parkur her seferinde yol.js içinde yeniden seçilir. Parça adları: * ders nesnesi, + mavi boncuk. S soru durağı, H hareket durağı; kart, baloncuk, sapka, vagon ve can oyun durakları.
// Dersin hareketlerinden dördü: önce geçen sefer yapılmayanlar. Düğmeyle biten hareket (tekrarı 0) hep sonda.
function hareketSec(D, kucuk) {
  const once = K.hareket[D.id] || [], hepsi = [...new Set(D.hareket.map(k => kucuk && D.kucuk?.[k] || k))].filter(k => SES[HB[k][0]] || D.sessiz?.includes(k));
  const sec = [...kar(hepsi.filter(k => !once.includes(k))), ...kar(hepsi.filter(k => once.includes(k)))].slice(0, 4);
  K.hareket[D.id] = sec; kaydet(); return sec.sort((a, b) => !HB[a][3] - !HB[b][3]);
}
// yol: seviye numarası. 0 ise Dersler ekranından serbest oyun.
function bolumKur(no, yol = 0) {
  const plan = yol ? Yol.plan(yol) : Yol.serbest(), D = DERSLER[no], bas = Math.max(1, Seviye.il(D.id).b), kucuk = Seviye.yas() < 5, uzun = !Sure.azKaldi(), B = { D, bas, plan, uzun, d: plan.d, ucus: plan.ucus, harf: { h: Alfabe.yolda() }, engel: [], plat: [], su: [], mama: [], nesne: [], boncuk: [], durak: [], sorulan: [], hiz: (kucuk ? 238 : 268) + (bas > 2 ? 10 : 0) + plan.z * 5 };
  let x = 520, sirada = 0, soruNo = 0, sozSon = 0; const secim = B.secim = dersSecimi(D, bas, Seviye.il(D.id).n, Seviye.oncelik), n = secim.length, gerek = i => Seviye.oncelik(D.nesne[i][0]);
  K.sonD = B.d; if (B.ucus) { Ucus.kur(B, secim, uzun); return B; }
  const mama = (a, b) => B.mama.push({ x: a, y: b });
  const yay = (cx, h, gen = 210, adet = 5) => { for (let i = 0; i < adet; i++) { const u = i / (adet - 1) * 2 - 1; mama(cx + u * gen / 2, -62 - h * (1 - u * u)); } };
  const sozYolu = dizi => (Ses.sure(dizi) + .3) * B.hiz + 100; // söz bitene kadar koşulan yol. 100: zıplayan çocuk nesneyi biraz geç, sıradakini biraz erken alabilir
  const P = {
    duz: (N, Bn, cok) => { if (cok) { const ara = Math.max(300, sozYolu(adSesi(D.nesne[secim[sirada % n]][0]))); N(x + 120, -78); N(x + 120 + ara, -78); for (const u of [-60, 0, 60]) mama(x + 120 + ara / 2 + u, -55); x += ara - 300; } else if (N) { N(x + 260, -78); mama(x + 90, -55); mama(x + 150, -55); mama(x + 380, -55); mama(x + 440, -55); } else for (let i = 0; i < 5; i++) mama(x + 60 + i * 60, -55); x += 500; },
    tas: (N) => { B.engel.push({ tip: 'tas', x: x + 250 }); if (N) { N(x + 262, -212); mama(x + 150, -100); mama(x + 375, -100); } else yay(x + 260, 120); x += 520; },
    kirpi: (N) => { B.engel.push({ tip: 'kirpi', x: x + 330 }); if (N) { N(x + 262, -212); mama(x + 150, -100); mama(x + 375, -100); } else yay(x + 262, 120); x += 540; },
    plat: (N) => { B.plat.push({ x: x + 200, y: -118, w: 270 }); B.engel.push({ tip: 'tas', x: x + 330 }); if (N) N(x + 335, -200); mama(x + 240, -168); mama(x + 430, -168); x += 640; },
    plat2: (N, Bn) => { B.plat.push({ x: x + 170, y: -118, w: 200 }, { x: x + 430, y: -238, w: 230 }); mama(x + 220, -168); mama(x + 320, -168); if (N) N(x + 600, -80); mama(x + 480, -288); if (Bn) Bn(x + 570, -300); x += 800; },
    mantar: (N, Bn) => { B.engel.push({ tip: 'mantar', x: x + 220 }); for (let i = 0; i < 3; i++) mama(x + 270 + i * 40, -200 - i * 60); (Bn || N)?.(x + 385, -372); mama(x + 480, -260); mama(x + 520, -190); x += 680; },
    su: (N) => { B.su.push([x + 150, x + 360]); if (N) N(x + 262, -205); else yay(x + 255, 120); mama(x + 175, -100); mama(x + 345, -100); x += 520; },
    gol: (N, Bn) => { B.su.push([x + 140, x + 960]); B.plat.push({ x: x + 470, y: -70, w: 170 }); for (const u of [240, 300, 360]) mama(x + u, -40); if (N) N(x + 555, -152); if (Bn) Bn(x + 730, -300); for (const u of [820, 880]) mama(x + u, -40); x += 1100; },
    cift: (N, Bn) => { B.engel.push({ tip: 'tas', x: x + 240 }); mama(x + 170, -130); Bn?.(x + 290, -345); mama(x + 400, -130); x += 560; },
    merdiven: (N, Bn) => { [[170, -86, 170], [380, -166, 170], [590, -246, 210]].forEach(([a, y, w]) => { B.plat.push({ x: x + a, y, w }); mama(x + a + 50, y - 50); mama(x + a + 110, y - 50); }); if (N) N(x + 700, -336); if (Bn) Bn(x + 770, -350); x += 960; },
    ada: (N, Bn) => { B.su.push([x + 140, x + 1010]); [[230, -52], [440, -94], [650, -52]].forEach(([a, y]) => { B.plat.push({ x: x + a, y, w: 140 }); mama(x + a + 70, y - 46); }); if (N) N(x + 510, -188); if (Bn) Bn(x + 790, -190); for (const u of [860, 920]) mama(x + u, -40); x += 1150; },
    zincir: (N, Bn) => { const h = B.hiz * 1.075; for (let i = 0; i < 3; i++) { const m = x + 220 + i * h; B.engel.push({ tip: 'mantar', x: m }); for (const t of [.2, .36, .72, .88]) mama(m + B.hiz * t, -92 - 1180 * t + 1100 * t * t); } Bn?.(x + 220 + h * 1.5, -400); x += 220 + h * 3 + 160; },
    oynar: (N, Bn) => { B.plat.push({ x: x + 180, y: -112, y0: -112, dy: 40, w: 230, f: 0 }, { x: x + 480, y: -205, y0: -205, dy: 40, w: 230, f: 1.6 }); mama(x + 230, -200); mama(x + 350, -200); if (N) N(x + 300, -222); mama(x + 540, -290); if (Bn) Bn(x + 620, -330); x += 860; },
    ikitas: (N) => { const h = B.hiz * 1.3; B.engel.push({ tip: 'tas', x: x + 240 }, { tip: 'tas', x: x + 240 + h }); yay(x + 250, 118, 200); if (N) N(x + 252 + h, -212); mama(x + 150 + h, -100); mama(x + 350 + h, -100); x += 480 + h; },
    harf: () => { for (const u of [70, 130, 190]) mama(x + u, -55); B.harf.x = x + 330; B.harf.y = -100; for (const u of [470, 530]) mama(x + u, -55); x += 620; }, // alçakta durur, koşan herkes alır
    kart: () => { B.durak.push({ tip: 'kart', x: x + 330, kartlar: Kart.kur(secim, Math.min(kucuk ? 3 : 4, bas + 1)) }); x += 720; },
    baloncuk: () => { B.durak.push({ tip: 'baloncuk', x: x + 330, turlar: Baloncuk.kur(D, secim, kucuk) }); x += 720; },
    sapka: () => { B.durak.push({ tip: 'sapka', x: x + 330, turlar: Sapka.kur(D, secim, kucuk, bas) }); x += 720; },
    vagon: () => { B.durak.push({ tip: 'vagon', x: x + 330, turlar: Vagon.kur(D, secim, kucuk) }); x += 720; },
    can: () => { B.durak.push({ tip: 'can', x: x + 330, turlar: Can.kur(kucuk) }); x += 720; },
    S: () => {
      const dersin = SORU_TUR[D.id][bas - 1][soruNo] || 'bul', govdeli = !!D.govde && kahramanVar(), hepsi = D.nesne.map((_, i) => i);
      const olur = (tur, i) => { const id = D.nesne[i][0]; return (!govdeli || !['bul', 'is'].includes(tur) || gorunur(id)) && (tur !== 'esles' || RENGI[id]) && (tur !== 'kac' || i && SES['s' + D.nesne[i][0]]) && (tur !== 'golge' || !D.golgesiz?.includes(id)) && !B.sorulan.includes(i) && SES[soruMetni({ tur, hedef: i }, D)[0]]; };
      const aday = tur => secim.slice(0, bas === 1 && !soruNo && !D.cift ? 3 : n).filter(i => olur(tur, i));
      let tur = dersin, havuz = [];
      // İlk iki soru önce tekrar bekleyen nesnelere ayrılır: yanlış bilinen, sonra günü gelen. Bildiği nesne bu kez başka türden sorulur
      if (soruNo < 2) for (const i of kar(secim.filter(i => gerek(i) > 1)).sort((a, b) => gerek(b) - gerek(a))) {
        const bildi = K.bil[D.nesne[i][0]].t, T = TEKRAR_TUR[D.id], sira = T.includes(dersin) ? [dersin, ...T] : [...T]; if (gerek(i) < 3) sira.sort((a, b) => bildi.includes(a) - bildi.includes(b));
        const t = sira.find(t => olur(t, i)); if (t) { tur = t; havuz = [i]; break; }
      }
      if (!havuz.length) havuz = aday(tur); if (!havuz.length) { tur = 'farkli'; havuz = aday(tur); } const gv = govdeli && (tur === 'bul' || tur === 'is');
      // Adını söylemeyen sorular önce sesi olmayan nesneleri sorar; gölge sorusu gelecekse gölgesi ayırt edilenler ona saklanır
      const once = i => (['farkli', 'bellek', 'golge'].includes(tur) && !SES['bul_' + D.nesne[i][0]] ? 2 : 0) + (tur !== 'golge' && SORU_TUR[D.id][bas - 1].indexOf('golge') > soruNo && D.golgesiz?.includes(D.nesne[i][0]) ? 1 : 0);
      const h = kar(havuz).sort((a, b) => once(b) - once(a) || (DIKKAT.includes(tur) ? 0 : gerek(b) - gerek(a)))[0], es = D.cift ? h ^ 1 : -1, benzer = i => bas < 3 && D.benzer?.some(b => b.includes(D.nesne[h][1]) && b.includes(D.nesne[i][1])), dig = kar(secim.filter(i => i !== h && !benzer(i))).sort((a, b) => (b === es) - (a === es)); // zıddı hep seçenekler arasında
      const id = D.nesne[h][0], levha = { golge: id, bellek: id, esles: RENGI[id], ilk: ILK[id]?.[0], kac: 'elma', ters: D.nesne[es]?.[0] }[tur]; B.sorulan.push(h); if (D.cift) B.sorulan.push(es);
      B.durak.push({ tip: 'soru', tur, govde: gv, levha, x: x + 330, hedef: h, sec: gv ? hepsi : tur === 'farkli' ? kar([h, dig[0], dig[0]]) : kar([h, ...dig.slice(0, bas === 1 ? 1 : 2)]) }); soruNo++; x += 720;
    },
    H: () => { B.durak.push({ tip: 'hareket', x: x + 330, dizi: hareketSec(D, kucuk).map(k => HB[k]).map(([ses, poz, yazi, say, sure]) => ({ ses, poz, yazi, say: say && bas > 2 && D.id !== 'sayilar' ? Math.min(6, say + 1) : say, sure })) }); x += 720; }
  };
  for (const p of Yol.parkur(plan, uzun)) {
    const ad = p.replace(/[*+]/g, '');
    const N = p.includes('*') ? (a, b) => { B.nesne.push({ x: a, y: b, i: secim[sirada % n] }); sirada++; } : null;
    const Bn = p.includes('+') ? (a, b) => B.boncuk.push({ x: a, y: b }) : null;
    const L = [B.engel, B.plat, B.mama, B.nesne, B.boncuk, B.durak], boy = L.map(l => l.length), suBoy = B.su.length;
    P[ad](N, Bn, p.includes('**'));
    // Bu parçadaki ilk nesneye ya da durağa, öncekinin adı (hayvansa sesi de) bitmeden gelinecekse parça o kadar ileri kayar
    const soz = B.nesne.slice(boy[3]).map(o => [o.x, adSesi(D.nesne[o.i][0])]); if (ad === 'harf') soz.push([B.harf.x, ['ad_h' + B.harf.h]]); if (!soz.length && B.durak.length > boy[5]) soz.push([B.durak[boy[5]].x, []]); if (!soz.length) continue;
    const kay = Math.max(0, sozSon - soz[0][0]); sozSon = soz.at(-1)[0] + kay + sozYolu(soz.at(-1)[1]); if (!kay) continue;
    L.forEach((l, i) => l.slice(boy[i]).forEach(o => { o.x += kay; })); for (const w of B.su.slice(suBoy)) { w[0] += kay; w[1] += kay; } if (ad === 'harf') B.harf.x += kay; x += kay;
  }
  B.son = x + 420; B.su.sort((a, b) => a[0] - b[0]);
  return B;
}

// ---- Durum ----
const G = { ekran: 'acilis', t: 0, no: 0, B: null, faz: 'kos', d: 0, gok: 0, cx: 0, cy: 0, ox: 156, z: 1, mama: 0, parca: [], yazi: [], don: false, ipucu: null, boy: 1 };
boyutla(); addEventListener('resize', boyutla); if (window.ResizeObserver) new ResizeObserver(boyutla).observe(cv);
addEventListener('orientationchange', () => setTimeout(() => { scrollTo(0, 0); boyutla(); }, 400)); // iPhone çevrilince sayfa biraz kaymış kalabiliyor
const KOSU_BOY = () => VH > VW ? 1.16 : YAN ? 1.1 : 1; // koşarken karakterler daha iri
const O = { x: 0, y: 0, vx: 0, vy: 0, yer: true, zip: 0, faz: 0, su: false, carp: 0, muaf: 0, sq: 0, tampon: 0, havada: 0, kayma: 0 };
const ustteMi = (x, B) => !B.su.some(([a, b]) => x > a && x < b);

function basla(no, yol = 0) {
  Object.assign(G, { ekran: 'oyun', no, yol, B: bolumKur(no, yol), faz: 'kos', cx: 0, cy: 0, z: 1, boy: KOSU_BOY(), mama: 0, parca: [], yazi: [], ipucu: null, t0: G.t, boncuk: [0, 0, 0], sonuc: [], haber: null, yuzdu: false, dur: false });
  Object.assign(O, { x: 60, y: 0, vx: 0, vy: 0, yer: true, zip: 0, su: false, carp: 0, muaf: 0, sq: 0, kayma: 0 }); Object.assign(AR, { iz: [], ara: 86, y: 0 }); G.B.durak.forEach(d => { d.bitti = false; });
  G.d = G.B.d; G.gok = G.B.plan.gok; Ses.dunya(G.d); Ses.hazirla(['k_' + DERSLER[no].id, ...G.B.secim.flatMap(i => adSesi(DERSLER[no].nesne[i][0])), 'bildin', 'aferin', 'harika', 'super']); goster('oyun'); if (G.B.ucus) O.vy = -380; G.durak = null; zamanlar = []; $('#yaptim').hidden = $('#sayac').hidden = $('#noktalar').hidden = true; hudYaz(); banner(G.B.ucus ? `Seviye ${yol}: Uçuyoruz!` : (yol ? `Seviye ${yol}: ` : '') + DERSLER[no].ad, 2600); Ses.soyle(G.B.ucus ? 'slogan' : 'k_' + DERSLER[no].id);
}
function zipla() {
  if (G.ekran !== 'oyun' || G.dur) return;
  if (G.ipucu) { G.ipucu = null; $('#ipucu').hidden = true; }
  if (G.faz === 'bitis') return Kutlama.siradaki(); if (G.faz !== 'kos') return; if (G.B.ucus) return Ucus.yuksel();
  if (O.yer || O.su || O.havada < .1) { O.vy = -830; O.yer = false; O.zip = 1; O.su = false; O.sq = -.16; O.havada = 1; Ses.zip(); toz(O.x, O.y, 5); }
  else if (O.zip < 2) { O.vy = -730; O.zip = 2; O.sq = -.12; Ses.zip(true); for (let i = 0; i < 7; i++) parcaEkle(O.x + (i - 3) * 9, O.y, (i - 3) * 30, 60, '#fff', 5, .4); }
  else O.tampon = .13;
}
const parcaEkle = (x, y, vx, vy, renk, r, omur, tip) => { if (G.parca.length < 160) G.parca.push({ x, y, vx, vy, renk, r, omur, t: 0, tip, a: Math.random() * 6 }); };
const toz = (x, y, n) => { for (let i = 0; i < n; i++) parcaEkle(x + (Math.random() - .5) * 30, y - 3, (Math.random() - .5) * 130, -Math.random() * 60, 'rgba(255,255,255,.85)', 5 + Math.random() * 5, .45); };
const KONF = ['#ff7a66', '#ffc52e', '#26bfc4', '#7b4fd6', '#ff8fb0', '#fff'];
const konfeti = (x, y, n = 46) => { for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (Math.random() - .5) * 2.4, v = 260 + Math.random() * 480; parcaEkle(x, y, Math.cos(a) * v, Math.sin(a) * v, KONF[i % 6], 6 + Math.random() * 6, 1.5 + Math.random(), 'k'); } };

function fizik(dt) {
  const B = G.B; if (B.ucus) return Ucus.fizik(dt);
  for (const p of B.plat) if (p.dy) { const e = p.y; p.y = p.y0 + Math.sin(G.t * 1.5 + p.f) * p.dy; if (O.yer && O.plat === p) O.y += p.y - e; } // inip çıkan tahta üstündekini taşır
  const once = O.y;
  const durak = B.durak.find(d => !d.bitti);
  let hedef = G.faz === 'kos' ? B.hiz * (O.su ? .74 : 1) : 0; if (O.carp > .35) hedef *= .35;
  O.vx += (hedef - O.vx) * Math.min(1, dt * 9); O.x += O.vx * dt;
  if (durak && O.x >= durak.x) { O.x = durak.x; O.vx = 0; if (O.yer && G.faz === 'kos') duragaGir(durak); }
  if (!durak && O.x >= B.son - 130) { O.x = B.son - 130; O.vx = 0; if (O.yer && G.faz === 'kos') bitir(); }
  O.faz += O.vx * dt * .042; O.carp = Math.max(0, O.carp - dt); O.muaf = Math.max(0, O.muaf - dt); O.tampon = Math.max(0, O.tampon - dt); O.sq *= Math.exp(-dt * 11);
  const kara = ustteMi(O.x, B);
  if (O.su) {
    O.y += (40 + Math.sin(G.t * 4) * 3 - O.y) * Math.min(1, dt * 7);
    if (Math.random() < dt * 9) parcaEkle(O.x - 30, 26, -60, -70, '#dffbff', 5, .5);
    if (!ustteMi(O.x, B) && ustteMi(O.x + 34, B)) { O.su = false; O.vy = -640; O.zip = 1; O.havada = 1; Ses.zip(); sicra(8); }
    return topla();
  }
  O.vy += 2200 * dt; O.y += O.vy * dt; let zemin = null;
  if (O.vy >= 0) {
    if (kara && O.y >= 0) zemin = 0;
    for (const p of B.plat) if (O.x > p.x - 18 && O.x < p.x + p.w + 18 && once <= p.y + 7 && O.y >= p.y) { zemin = p.y; O.plat = p; }
    if (zemin === null || zemin === 0) O.plat = null;
  }
  if (zemin !== null) {
    if (!O.yer && O.vy > 260) { O.sq = Math.min(.22, O.vy / 4200); toz(O.x, zemin, 5); Ses.kon(); }
    O.y = zemin; O.vy = 0; O.yer = true; O.zip = 0; O.havada = 0; if (O.tampon > 0) { O.tampon = 0; zipla(); }
  } else { O.yer = false; O.havada += dt; }
  if (!kara && O.y > 24 && O.vy > 0) { O.su = true; O.yer = false; O.zip = 0; O.vy = 0; Ses.su(); sicra(16); if (!G.yuzdu && !Ses.konusuyor && !yakinSoz()) { G.yuzdu = true; Ses.soyle('yuz'); } }
  // Engeller: canı yanmaz, sadece sendeler
  for (const e of B.engel) {
    if (e.tip === 'kirpi' && Math.abs(e.x - O.x) < VW) e.x -= 34 * dt * (G.faz === 'kos' ? 1 : 0);
    const dx = Math.abs(e.x - O.x);
    if (e.tip === 'mantar') { if (dx < 50 && O.vy >= 0 && O.y > -52 && O.y < 6) { O.y = -52; O.vy = -1180; O.yer = false; O.zip = 1; O.havada = 1; e.b = 1; Ses.yayli(); O.sq = -.2; } e.b = (e.b || 0) * Math.exp(-dt * 7); }
    else if (dx < 38 && O.y > -34 && !O.muaf) { O.carp = .75; O.muaf = 1.5; O.vy = -560; O.yer = false; O.zip = 1; O.havada = 1; e.b = 1; Ses.carp(); Ses.miyav(); const k = Math.min(3, G.mama); G.mama -= k; for (let i = 0; i < k; i++) parcaEkle(O.x, O.y - 60, (i - 1) * 130, -330, '', 13, .9, 'balik'); hudYaz(); }
    if (e.tip !== 'mantar') e.b = (e.b || 0) * Math.exp(-dt * 4);
  }
  topla();
}
const sicra = n => { for (let i = 0; i < n; i++) parcaEkle(O.x + (Math.random() - .5) * 50, 24, (Math.random() - .5) * 260, -120 - Math.random() * 240, i % 2 ? '#dffbff' : '#7fe0f5', 4 + Math.random() * 6, .7); };
function degdi(n, r) { const dx = Math.max(0, Math.abs(n.x - O.x) - 26), ny = Math.max(O.y - 132, Math.min(O.y - 6, n.y)); return dx * dx + (n.y - ny) ** 2 < r * r; }
const eskiYazi = () => { for (const y of G.yazi) y.t = Math.max(y.t, (y.sure || 1.5) - .08); }; // yeni ad gelince önceki yazı çekilir
// Suya düşünce söylenen söz, az sonra alınacak nesnenin adıyla ya da duraktaki soruyla karışmasın
const yakinSoz = () => { const son = O.x + (Ses.sure(['yuz']) + .3) * G.B.hiz * .8; return [...G.B.nesne, G.B.harf, ...G.B.durak].some(n => !n.al && !n.bitti && n.x > O.x && n.x < son); };
function topla() {
  const B = G.B;
  for (const n of B.nesne) if (!n.hazir && n.x - O.x < 900) { n.hazir = 1; Ses.hazirla(adSesi(B.D.nesne[n.i][0])); }
  if (B.harf.x - O.x < 900 && !B.harf.hazir) { B.harf.hazir = 1; Ses.hazirla(['ad_h' + B.harf.h]); }
  for (const m of B.mama) if (!m.al && Math.abs(m.x - O.x) < 80 && degdi(m, 26)) { m.al = 1; G.mama++; Ses.mama(G.mama); hudYaz(); for (let i = 0; i < 4; i++) parcaEkle(m.x, m.y, (Math.random() - .5) * 160, (Math.random() - .5) * 160, '#ffe27a', 5, .35); }
  for (const n of B.nesne) if (!n.al && Math.abs(n.x - O.x) < 110 && degdi(n, 44)) { n.al = 1; const [id, ad] = B.D.nesne[n.i]; Ses.nesne(); eskiYazi(); if (G.faz === 'kos') Ses.soyle(adSesi(id)); G.yazi.push({ x: n.x, y: n.y - 60, yazi: ad, t: 0 }); konfeti(n.x, n.y, 14); }
  const H = B.harf; if (H.x && !H.al && Math.abs(H.x - O.x) < 110 && degdi(H, 54)) { H.al = 1; H.yeni = Alfabe.al(H.h); const [resim, ad] = ILK['h' + H.h]; Ses.kutla(); eskiYazi(); if (SES['ad_h' + H.h]) Ses.soyle('ad_h' + H.h); G.yazi.push({ x: H.x, y: H.y - 60, yazi: ad, harf: H.h, resim, t: 0, sure: 2.4 }); konfeti(H.x, H.y, 40); }
  B.boncuk.forEach((n, i) => { if (!n.al && Math.abs(n.x - O.x) < 90 && degdi(n, 36)) { n.al = 1; G.boncuk[i] = 1; Ses.boncuk(); konfeti(n.x, n.y, 18); hudYaz(); } });
}

// ---- Kahraman: Zıpmır'ın geçtiği yolu biraz geriden izler, duraklarda yanında durur ----
const AR = { iz: [], ara: 86, y: 0 }, kahramanVar = () => !!(Uc && K.avatar);
function kahramanIzle(dt) {
  AR.iz.push({ x: O.x, y: O.y, vy: O.vy, yer: O.yer, su: O.su, f: O.faz }); if (AR.iz.length > 400) AR.iz.shift();
  AR.ara += ((YAN && G.faz === 'bitis' ? 100 : G.faz === 'hareket' || G.faz === 'bitis' ? 134 : G.faz === 'soru' || OYUN_DURAK[G.faz] ? (G.durak?.govde ? (VW < 720 ? VW / 2 / G.z + 72 : 122) : 104) : 86 * G.boy) - AR.ara) * Math.min(1, dt * 4);
  const x = O.x - AR.ara; let n = null; for (let i = AR.iz.length - 1; i >= 0; i--) if (AR.iz[i].x <= x) { n = AR.iz[i]; break; }
  const dur = G.faz !== 'kos' || !n; AR.x = x; AR.n = dur ? { x, y: 0, vy: 0, yer: true, su: false, f: O.faz } : n; AR.y += (AR.n.y - AR.y) * Math.min(1, dt * 30);
}
function kahramanDurus() {
  const t = G.t + .35, n = AR.n; if (!n) return DURUSLAR.bekle(t); if (G.faz === 'soru' && G.durak?.govde && !(G.durak.sevinT > .75)) return { ...govdeDurus(t), ...(G.durak.kap ? { mouth: 'acik', eye: 'acik' } : {}) };
  if (G.faz !== 'kos') return durusSec(t); if (G.B.ucus && !n.yer) return Ucus.durus(t);
  if (n.su) return DURUSLAR.yuz(t); if (!n.yer) return DURUSLAR.zipla(n.vy); if (O.vx < 30) return DURUSLAR.bekle(t); return DURUSLAR.kos(O.faz + 2);
}

// ---- Duraklar ----
const OYUN_DURAK = { kart: Kart, baloncuk: Baloncuk, sapka: Sapka, vagon: Vagon, can: Can }; // soru ve hareket dışındaki oyunlar: hepsinde gir, soyle, adim, dokun, ciz var
let zamanlar = []; const sonra = (sn, f) => { const e = { t: sn, f }; zamanlar.push(e); return e; };
const sozBitince = (sn, f) => { const bak = () => { if (Ses.konusuyor) sonra(.1, bak); else f(); }; sonra(sn, bak); }; // en az sn saniye, okunan söz sürüyorsa bitene kadar bekler
function duragaGir(d) {
  G.faz = d.tip; G.durak = d; d.t = 0; O.vx = 0;
  if (OYUN_DURAK[d.tip]) return OYUN_DURAK[d.tip].gir(d);
  if (d.tip === 'soru') { d.yanlis = {}; d.kap = false; durakSoyle(true); if (d.tur === 'bellek') sonra(3.2, () => { if (G.durak === d && !d.kap) { d.acT = d.t; durakSoyle(true); } }); }
  else { d.no = 0; d.hazirlik = true; uyanik(); hareketKur(d); $('#noktalar').replaceChildren(...d.dizi.map(() => document.createElement('i'))); $('#noktalar').hidden = false; noktaYaz(d); durakSoyle(true); }
}
// Hareket sırasında dokunulmadığı için ekran kararmasın (telefon izin verirse)
// İzin durak bitince bırakılır: başında kimse yokken ekran açık kalıp telefonu ısıtmasın
let kilit = null; const uyanik = () => { kilit ||= navigator.wakeLock?.request('screen').catch(() => null); }, uyuyabilir = () => { kilit?.then(w => w?.release()); kilit = null; };
const noktaYaz = d => [...$('#noktalar').children].forEach((e, i) => { e.className = i < d.no ? 'bitti' : i === d.no ? 'simdi' : ''; });
function hareketKur(d) { Object.assign(d, { h: d.dizi[d.no], say: 0, basladi: false, tamam: false, t: 0, tekrarT: 0 }); $('#sayac').hidden = true; }
// Duraktaki soruyu ya da yönergeyi okur. Yönerge bitince sayma kendiliğinden başlar.
// bekle: durağa yeni gelindi, yolda alınan son nesnenin adı bitmeden soru başlamaz
function durakSoyle(bekle) {
  const d = G.durak; if (!d || d.kap) return; if (OYUN_DURAK[d.tip]) return OYUN_DURAK[d.tip].soyle(d, bekle);
  if (d.tip === 'soru') { const [ses, yazi] = soruMetni(d, G.B.D); banner(yazi, 0, ses); return Ses.soyle(ses, null, bekle); }
  if (d.son) return Ses.soyle('hepsi');
  const no = d.no, yonerge = () => { if (G.durak !== d || d.kap || d.no !== no) return; d.hazirlik = false; banner(d.h.yazi, 0, SES[d.h.ses] ? d.h.ses : ''); if (!SES[d.h.ses]) Ses.miyav(); Ses.soyle(d.h.ses, d.basladi ? null : () => { if (G.durak === d && d.no === no) hareketBasla(d); }); };
  if (d.basladi || !d.hazirlik) return yonerge();
  // Güvenlik: çocuk telefon elindeyken zıplamasın
  banner('Telefonu masaya koy, ayağa kalk!', 0, 'koy'); Ses.soyle('koy', yonerge, bekle);
}
function hareketBasla(d) { if (d.basladi || d.kap) return; d.basladi = true; d.hazirlik = false; d.tekrarT = 0; banner(d.h.yazi, 0, SES[d.h.ses] ? d.h.ses : ''); if (!d.h.say) { yaptimGoster('Geldim!'); Ses.soyle('yaptim'); } }
const yaptimGoster = yazi => { $('#yaptim').textContent = yazi; $('#yaptim').hidden = false; };
function hareketSay(dt) {
  const d = G.durak, h = d.h; d.t += dt;
  if (d.kap || d.son || d.sevinT !== undefined) return;
  if (!d.basladi) { if (d.t > 18) hareketBasla(d); return; } d.tekrarT += dt;
  if (!h.say || d.say >= h.say) return;
  const n = Math.floor(d.tekrarT / h.sure) + 1;
  if (n > d.say && (d.tekrarT % h.sure) > h.sure * .35) { d.say = n; const c = $('#sayac'); c.textContent = n; c.hidden = false; c.classList.remove('vur'); void c.offsetWidth; c.classList.add('vur'); Ses.soyle('s' + n); if (n === h.say) sozBitince(h.sure * .65 + .25, () => hareketTamam(d)); }
}
// Bir hareket bitti: kısa sevinç, sonra telefona dokunmadan sıradaki
function hareketTamam(d) {
  if (G.durak !== d || d.kap || d.sevinT !== undefined) return;
  d.sevinT = 0; $('#sayac').hidden = true; $('#yaptim').hidden = true; konfeti(O.x, -190, 34); Ses.nesne(); const son = d.no === d.dizi.length - 1; if (son && !d.h.say) return hareketlerBitti(d);
  Ses.soyle(['aferin', 'harika', 'super'][d.no % 3]); banner(adli('Aferin!'), 0);
  sonra(1.5, () => { if (G.durak !== d || d.kap) return; delete d.sevinT; if (son) { d.no++; noktaYaz(d); d.son = true; banner('Hepsini yaptın! Telefonu eline al.', 0, 'hepsi'); yaptimGoster('Devam!'); Ses.soyle('hepsi'); } else { d.no++; noktaYaz(d); hareketKur(d); durakSoyle(); } });
}
function hareketlerBitti(d) { if (d.kap) return; uyuyabilir(); d.kap = true; d.sevinT = 0; $('#yaptim').hidden = $('#sayac').hidden = $('#noktalar').hidden = true; konfeti(O.x, -190, 60); Ses.kutla(); Ses.soyle('aferin'); banner(adli('Aferin sana!'), 0); sonra(1.7, () => devam(d)); }
function yaptim() { const d = G.durak; if (!d || d.tip !== 'hareket' || d.kap) return; hareketlerBitti(d); }
function devam(d) { d.bitti = true; G.durak = null; G.faz = 'kos'; banner(''); }
// Gövde sorusu: çocuk kendi kahramanının burnuna, gözüne, eline dokunur. Yerler duruş ölçüsünde (ayak 0, yukarı artı).
const GOVDE = { v_goz: [[-17, 101], [17, 101]], v_burun: [[0, 94]], v_agiz: [[0, 82]], v_kulak: [[-53, 98], [53, 98]], v_el: [[-53, 48], [53, 48]], v_ayak: [[-13, 8], [13, 8]] }, KBOY = .9;
const govdeDurus = t => ({ kulak: 1, hl: [-46, 14], hrr: [46, 14], mouth: Math.sin(t * 2) > .2 ? 'acik' : 'gulus', eye: t % 4 > 3.85 ? 'kapali' : 'acik' });
const gorunur = id => id !== 'v_kulak' || (!['kut', 'uzun'].includes(K.avatar?.model) && K.avatar?.aks !== 'kulaklik');
const govdeYeri = ([x, y]) => ({ x: VW / 2 + (AR.x + x * KBOY - G.cx - VW / 2) * G.z, y: GY - y * KBOY * G.z });
function govdeDokun(d, vx, vy) {
  let en = null; d.sec.forEach(s => { for (const p of GOVDE[G.B.D.nesne[s][0]]) { const y = govdeYeri(p), u = Math.hypot(vx - y.x, vy - y.y) / G.z * (s === d.hedef ? .7 : 1); if (u < 25 && (!en || u < en.u)) en = { u, s, y }; } });
  return en && gorunur(G.B.D.nesne[en.s][0]) ? en : null;
}
// Yatayda duraklar: karakterler KENAR kadar solda, dokunulacak şeyler kalan alanda. levha: yer varsa seçeneklerin üstünde, alçak ekranda solunda
const KENAR = () => Math.max(205, VW * .21), yanAlan = () => { const x0 = KENAR() + 78, x1 = VW - Math.max(40, UST * .75); return { x0, w: x1 - x0, x: (x0 + x1) / 2, y: (UST + GY) / 2 + 4, h: GY - UST }; };
function yanYer(d) {
  const A = yanAlan(), n = d.sec.length; if (!d.levha) { const ar = Math.min(A.w / n, 290); return { ar, r: Math.min(105, ar / 2 - 13, A.h / 2 - 18), x: A.x, y: A.y }; }
  if (A.h > 390) { const r = Math.min(100, A.h * .23), ar = Math.min(A.w / n, 240), q = Math.min(95, ar / 2 - 13, A.h * .22); return { ar, r: q, x: A.x, y: UST + r * 2 + 40 + q, L: { x: A.x, y: UST + 12 + r, r } }; }
  const ar = Math.min(A.w / (n + 1.25), 240), r = Math.min(120, ar * .625 - 10, A.h / 2 - 14), bas = A.x - ar * (n + 1.25) / 2; return { ar, r: Math.min(100, ar / 2 - 11), x: bas + ar * (1.25 + n / 2), y: A.y, L: { x: bas + ar * .6, y: A.y, r } };
}
function secenekYeri(d, i) {
  if (d.govde) return { ...govdeYeri(GOVDE[G.B.D.nesne[d.sec[i]][0]][0]), r: 26 * G.z };
  if (YAN) { const q = yanYer(d); return { x: q.x + (i - (d.sec.length - 1) / 2) * q.ar, y: q.y + Math.sin(G.t * 2 + i) * 5, r: q.r }; }
  if (d.levha) { const iki = d.sec.length === 2; return { x: VW / 2 + (i - (d.sec.length - 1) / 2) * (iki ? 220 : Math.min(VW / 3.1, 190)), y: GY - 250 + Math.sin(G.t * 2 + i) * 5, r: Math.min(66, VW / 8) }; }
  const iki = d.sec.length === 2, r = iki ? Math.min(92, VW / 6) : Math.min(76, VW / 8), ar = iki ? Math.min(VW / 2.2, 270) : Math.min(VW / 3.1, 200); return { x: VW / 2 + (i - (d.sec.length - 1) / 2) * ar, y: GY - 330 + Math.sin(G.t * 2 + i) * 6, r }; }
// Soru levhası: gölge, akılda tutulacak resim, sayılacak elmalar. Dikeyde seçeneklerin üstünde durur, yatayda yerini yanYer seçer.
function levhaYeri(d) { if (YAN) return yanYer(d).L; const alt = GY - 331, r = Math.min(94, (alt - UST) / 2 - 2); return { x: VW / 2, y: alt - r - 2, r }; }
const golgeler = {};
function golgeCiz(g, id, r) { const c = golgeler[id] ||= (() => { const harf = id[0] === 'h' && id.length === 2, c = harf ? document.createElement('canvas') : nesneTuval(id, 120), q = c.getContext('2d'); if (harf) { const [boy, y] = harfYeri(id[1]); c.width = c.height = 240; q.font = `800 ${boy * 100}px ${YAZI}`; q.textAlign = 'center'; q.fillText(id[1], 120, 120 + y * 92); } q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#5a3f9e'; q.fillRect(0, 0, c.width, c.height); return c; })(), b = r / .62; g.drawImage(c, -b, -b, b * 2, b * 2); }
const ELMA_YERI = [[[0, 0]], [[-.4, 0], [.4, 0]], [[0, -.38], [-.4, .3], [.4, .3]], [[-.37, -.36], [.37, -.36], [-.37, .36], [.37, .36]], [[-.45, -.42], [.45, -.42], [0, 0], [-.45, .42], [.45, .42]],
  ...[[3, 3], [2, 3, 2], [3, 2, 3], [3, 3, 3], [3, 4, 3]].map(S => S.flatMap((k, s) => Array.from({ length: k }, (_, i) => [(i - (k - 1) / 2) * (k > 3 ? .43 : .54), (s - (S.length - 1) / 2) * .54])))];
function levhaCiz(g, d, t) {
  const y = levhaYeri(d), gir = Math.min(1, d.t * 4), r = y.r, id = G.B.D.nesne[d.hedef][0]; g.save(); g.translate(y.x, y.y); g.scale(gir, gir);
  g.fillStyle = 'rgba(74,37,150,.2)'; g.beginPath(); g.roundRect(-r, -r + 7, r * 2, r * 2, r * .42); g.fill(); g.fillStyle = '#7b4fd6'; g.beginPath(); g.roundRect(-r, -r, r * 2, r * 2, r * .42); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(-r + 7, -r + 7, r * 2 - 14, r * 2 - 14, r * .36); g.fill();
  if (d.tur === 'golge') { if (d.kap) esyaKalip(g, id, r * .6); else golgeCiz(g, id, r * .6); }
  else if (d.tur === 'bellek') { if (d.acT === undefined || d.kap || t - (d.goster ?? -9) < 1.8) { g.save(); g.translate(0, BALON[id] ? -r * .14 : 0); esyaKalip(g, id, r * .6); g.restore(); } else { g.fillStyle = '#7b4fd6'; g.font = `800 ${r * 1.3}px ${YAZI}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 0, r * .1); g.textBaseline = 'alphabetic'; } }
  else if (d.tur === 'kac') ELMA_YERI[d.hedef].forEach(([a, b], i, L) => { g.save(); g.translate(a * r, b * r); const k = 1 + .1 * Math.max(0, Math.sin(t * 4 - i * .9)); g.scale(k, k); esyaKalip(g, 'elma', r * (L.length < 3 ? .34 : L.length < 6 ? .26 : .2)); g.restore(); });
  else esyaKalip(g, d.levha, r * .6);
  g.restore();
}
function secenekDokun(vx, vy) {
  const d = G.durak; if (!d || d.tip !== 'soru' || d.kap || d.t < .3 || d.tur === 'bellek' && d.acT === undefined) return;
  const bul = d.govde ? govdeDokun(d, vx, vy) : null; if (d.govde && !bul) return;
  d.sec.forEach((s, i) => {
    const y = bul ? bul.y : secenekYeri(d, i); if (d.kap || (bul ? bul.s !== s : Math.hypot(vx - y.x, vy - y.y) > y.r + 16 || d.yanlis[s])) return;
    const [id, ad] = G.B.D.nesne[s], [hid] = G.B.D.nesne[d.hedef];
    if (s === d.hedef) { d.kap = true; d.sevinT = 0; d.dogru = i; G.sonuc.push({ id, ok: !Object.keys(d.yanlis).length, sn: d.t - (d.acT || 0), tur: d.tur }); Ses.kutla(); Ses.soyle(['bildin', ...(d.tur === 'bilmece' ? adSesi(id) : hayvanSesi(id))]); banner(ad + '!', 0); if (bul) { d.yer = bul.y; konfeti(AR.x, -150, 60); } else konfeti(G.cx + y.x, y.y - GY, 60); sozBitince(d.govde ? 2.5 : 1.8, () => devam(d)); }
    else { d.yanlis[s] = d.goster = G.t; Ses.yanlis(); const an = soruMetni(d, G.B.D)[0]; Ses.soyle(['bu_' + id, ...hayvanSesi(id), ...({ farkli: ['farkli_ip'], golge: ['golge'], esles: ['ne_renk'], ilk: [an], is: [an], ters: [an], bilmece: [an], kac: ['say_beraber', ...Array.from({ length: d.hedef + 1 }, (_, k) => 's' + (k + 1))] }[d.tur] || [SES['bul_' + hid] ? 'bul_' + hid : an])]); banner('Bu ' + (id[0] === 'h' && id.length === 2 ? ad + ' harfi' : ad.replace('İ', 'i').toLocaleLowerCase('tr')) + '. Bir daha bakalım!', 0, an); }
  });
}
function bitir() {
  G.faz = 'bitis'; G.bitT = 0; konfeti(O.x, -170, 80); Ses.kutla(); const id = G.B.D.id; K.sonDersler = [...K.sonDersler, id].slice(-30); Hediye.topla(G.boncuk, G.mama); hudYaz(); let h = {};
  if (!G.B.ucus) { K.bitti[id] = (K.bitti[id] || 0) + 1; K.boncuk[id] = (K.boncuk[id] || [0, 0, 0]).map((v, i) => v || G.boncuk[i] ? 1 : 0); h = Seviye.dersBitti(id, G.sonuc); G.sonuc = []; } // uçuşta soru yok, dersin ilerlemesi değişmez
  Object.assign(h, Yol.tamam(G.B.plan, G.boncuk), { harf: G.B.harf.yeni && G.B.harf.h }); G.haber = h; kaydet();
  Kutlama.baslat(() => { goster('bitti'); bittiYaz(); const b = $('#bitti').style; b.pointerEvents = 'none'; setTimeout(() => { b.pointerEvents = ''; }, 900); /* hızlı hızlı patlatan çocuk yeni açılan düğmeye basmasın */ Ses.soyle([...(h.usta ? ['usta'] : []), ...(h.dunya ? ['yeni_dunya'] : h.yukari || h.acilan ? ['yeni_gorev'] : [])], null, true); }); // haberler, yazıldıkları kart açılınca okunur
}

// ---- Döngü ----
let sonT = 0, yolCubugu = '';
function adim(dt) {
  G.t += dt; for (const z of zamanlar.slice()) { z.t -= dt; if (z.t <= 0) { zamanlar.splice(zamanlar.indexOf(z), 1); z.f(); } }
  if (G.ekran === 'oyun' && G.B) {
    if (G.durak) { G.durak.t += G.faz === 'soru' ? dt : 0; if (G.durak.sevinT !== undefined) G.durak.sevinT += dt; }
    OYUN_DURAK[G.faz]?.adim(G.durak, dt); if (G.faz === 'hareket') hareketSay(dt); if (G.faz === 'bitis') { G.bitT += dt; Kutlama.adim(dt); }
    ipucuBak(); if (!G.ipucu) { for (let i = 0; i < 2; i++) fizik(dt / 2); kahramanIzle(dt); }
    const orta = G.faz !== 'kos', ikili = kahramanVar(), gv = G.faz === 'soru' && G.durak?.govde, hx = gv ? VW / 2 + AR.ara : YAN && orta && G.faz !== 'hareket' ? (G.faz === 'bitis' ? Math.max(185, KENAR() - 35) : KENAR()) : G.faz === 'bitis' ? Math.max(VW * (ikili ? .4 : .27), VW / 2 - 190) : orta ? VW / 2 + (ikili ? (G.faz === 'hareket' ? 64 : 48) : 0) - (YAN ? VW * .05 : 0) : Math.min(VW * .32, 280), ust = YAN ? UST + 6 : 190, hz = gv ? Math.min(2.7, (GY - (YAN ? ust : 215)) / 158, VW / (YAN ? 375 : 150)) : G.faz === 'hareket' ? Math.min(ikili ? 1.8 : 1.95, (GY - ust) / 175, VW / (ikili ? 300 : 230)) : G.faz === 'bitis' ? 1.08 : 1;
    G.ox += (hx - G.ox) * Math.min(1, dt * 4); G.z += (hz - G.z) * Math.min(1, dt * 4); G.boy += ((orta ? 1 : KOSU_BOY()) - G.boy) * Math.min(1, dt * 4); G.cx = O.x - G.ox; kameraYuksel(dt);
    const yolda = Math.min(1, O.x / (G.B.son - 130)).toFixed(3); if (yolda !== yolCubugu) $('#yol i').style.transform = `scaleX(${yolCubugu = yolda})`;
  }
  G.parca = G.parca.filter(p => { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.tip ? 700 : 260) * dt; if (p.tip === 'k') { p.vx *= .985; p.vy = Math.min(p.vy, 170); } return p.t < p.omur; });
  G.yazi = G.yazi.filter(y => (y.t += dt) < (y.sure || 1.5)); if (G.yem) G.yem = G.yem.filter(y => (y.t += dt) < 1.4);
}
// Yatay ekran alçak: yükseğe zıplayınca ya da önde yüksekte bir şey varken kamera yumuşakça yukarı kayar
function kameraYuksel(dt) {
  let y = 0, sart = 0; if (YAN && G.faz === 'kos') {
    const B = G.B, yuk = (y, pay) => pay - y - GY, on = n => !n.al && n.x > O.x - 40 && n.x < O.x + 460; sart = yuk(O.y, (B.ucus ? 285 : 150) * G.boy);
    y = Math.max(0, sart, ...[...B.nesne, ...B.boncuk, B.harf].filter(n => n.x && on(n)).map(n => yuk(n.y, B.ucus ? 0 : 58)));
  }
  G.cy += (y - G.cy) * Math.min(1, dt * 3.5); G.cy = Math.max(0, G.cy, sart - 24);
}
function ipucuBak() { // ilk oyunda iki kez durup öğretir
  if (G.faz !== 'kos' || G.ipucu) return;
  if (G.B.ucus) { if (!K.uctu && G.t - G.t0 > 1.3 && !Ses.konusuyor) { G.ipucu = 'dokun'; K.uctu = 1; kaydet(); $('#ipucu').hidden = false; Ses.soyle('dokun'); } return; }
  if (!K.ogrendi) { const e = G.B.engel.find(e => e.tip !== 'mantar' && e.x - O.x > 0 && e.x - O.x < 125); if (e && O.yer) { G.ipucu = 'dokun'; K.ogrendi = 1; kaydet(); $('#ipucu').hidden = false; Ses.soyle('dokun'); } }
}
function durusSec(t = G.t) {
  const d = G.durak;
  if (G.faz === 'soru' || OYUN_DURAK[G.faz]) return d.sevinT !== undefined ? DURUSLAR.sevin(d.sevinT) : { ...DURUSLAR.bekle(t), look: [Math.sin(t * 1.5) * .8, -1], hr: Math.sin(t * 1.5) * .07 };
  if (G.faz === 'hareket') {
    if (d.sevinT !== undefined) return DURUSLAR.sevin(d.sevinT); if (d.hazirlik || d.son) return DURUSLAR.selam(t);
    const u = d.basladi ? d.tekrarT : d.t, n = Math.floor(u / d.h.sure); if (d.basladi && d.h.say && n >= d.h.say) return DURUSLAR.bekle(t); return HAREKET[d.h.poz]((u % d.h.sure) / d.h.sure, n);
  }
  if (G.faz === 'bitis') return Kutlama.durus(HAREKET.dans((G.bitT % .9) / .9, Math.floor(G.bitT / .9)));
  if (G.B.ucus && !O.yer) return Ucus.durus(t);
  if (O.su) return DURUSLAR.yuz(t); if (O.carp > .3) return DURUSLAR.carp(); if (!O.yer) return DURUSLAR.zipla(O.vy); if (O.vx < 30) return DURUSLAR.bekle(t);
  return DURUSLAR.kos(O.faz);
}
// Dünyaya özel engeller (çizimleri resimler.js içinde; sonradan eklenen dünyaların engeli dunyalar.js'teki kaydında). Listede olmayan dünyada taş ve kirpi çıkar
const ENGEL = { tas: { 3: 'kutuk', 4: 'kaktus', 5: 'bonibon', 6: 'istiridye', 7: 'meteor' }, kirpi: { 4: 'kaplumbaga', 5: 'salyangoz', 7: 'ufo' } };
function engelCiz(e, d, t) {
  const ozel = DUNYA[d].engel?.[e.tip] || ENGEL[e.tip]?.[d]; if (ozel) { const b = e.b || 0; g.save(); g.translate(e.x, 0); g.fillStyle = 'rgba(40,20,60,.2)'; g.beginPath(); g.ellipse(0, 3, 40, 7, 0, 0, 7); g.fill(); if (e.tip === 'kirpi') { g.translate(0, ozel === 'ufo' ? -4 + Math.sin(t * 5) * 4 : 0); g.rotate(Math.sin(t * 9) * .035); } g.scale(1 + b * .18, 1 - b * .18); katmanCiz(g, CIZIM[ozel], 10); g.restore(); return; }
  g.save(); g.translate(e.x, 0); g.strokeStyle = CZ; g.lineJoin = g.lineCap = 'round'; const b = e.b || 0;
  g.fillStyle = 'rgba(40,20,60,.2)'; g.beginPath(); g.ellipse(0, 3, 40, 7, 0, 0, 7); g.fill(); const dol = r => { g.lineWidth = 4; g.strokeStyle = koyult(r); g.stroke(); g.strokeStyle = CZ; g.save(); g.translate(0, -28); g.fillStyle = parlat(g, r, 34); g.fill(); g.restore(); };
  if (e.tip === 'mantar') {
    const s = 1 - b * .35; g.beginPath(); g.moveTo(-15, 0); g.quadraticCurveTo(-10, -20 * s, -14, -34 * s); g.lineTo(14, -34 * s); g.quadraticCurveTo(10, -20 * s, 15, 0); g.closePath(); dol('#fff0d8');
    const y = () => { g.beginPath(); g.moveTo(-50, -26 * s); g.quadraticCurveTo(-46, -72 * s, 0, -74 * s); g.quadraticCurveTo(46, -72 * s, 50, -26 * s); g.quadraticCurveTo(0, -14 * s, -50, -26 * s); g.closePath(); }; y(); dol('#ff5c8a'); g.save(); y(); g.clip(); g.fillStyle = '#d63d70'; g.fillRect(-60, -80, 32, 80); g.fillStyle = '#fff'; for (const [a, c, r] of [[-22, -46, 9], [8, -58, 8], [30, -38, 8]]) { g.beginPath(); g.ellipse(a, c * s, r, r * .8, 0, 0, 7); g.fill(); } g.restore();
  } else if (e.tip === 'kirpi' && (d === 1 || d === 6)) { // yengeç
    const w = Math.sin(t * 12) * 3; g.lineWidth = 5; for (const s of [-1, 1]) for (const k of [0, 1, 2]) { g.beginPath(); g.moveTo(s * 20, -16); g.lineTo(s * (34 + k * 3), -14 + k * 5); g.lineTo(s * (36 + k * 3) + w, 0); g.stroke(); }
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 26, -24); g.quadraticCurveTo(s * 44, -30, s * 40, -44); g.lineWidth = 9; g.stroke(); g.beginPath(); g.arc(s * 40, -50, 11, s > 0 ? -1.1 : -1.6, s > 0 ? 4.4 : 3.9); g.lineTo(s * 40, -50); g.closePath(); dol('#ff6b4a'); g.beginPath(); g.moveTo(s * 9, -36); g.lineTo(s * 10, -48); g.lineWidth = 5; g.stroke(); }
    g.beginPath(); g.ellipse(0, -22, 31, 20, 0, 0, 7); dol('#ff6b4a'); for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 10, -50, 7, 0, 7); g.lineWidth = 5; g.stroke(); g.fillStyle = '#fff'; g.fill(); g.fillStyle = '#22132e'; g.beginPath(); g.arc(s * 10 - 1, -50, 3.4, 0, 7); g.fill(); } g.beginPath(); g.arc(0, -22, 8, .3, 2.8); g.lineWidth = 3; g.stroke();
  } else if (e.tip === 'kirpi') { // kirpi
    const w = Math.sin(t * 10) * 3; for (const u of [-16, 14]) { g.beginPath(); g.ellipse(u + (u < 0 ? w : -w), -4, 8, 5, 0, 0, 7); dol('#f3c79a'); }
    g.beginPath(); g.moveTo(-26, -8); for (let i = 0; i <= 10; i++) { const a = Math.PI * 1.02 + i / 10 * Math.PI * .98; g.lineTo(6 + Math.cos(a) * 34, -12 + Math.sin(a) * 32); const c = a + .16; g.lineTo(6 + Math.cos(c) * 46, -12 + Math.sin(c) * 44); } g.lineTo(40, -6); g.closePath(); dol(d === 2 ? '#7f6fc0' : '#7a5140');
    g.beginPath(); g.moveTo(-4, -34); g.quadraticCurveTo(-30, -34, -45, -13); g.quadraticCurveTo(-34, -2, -4, -4); g.quadraticCurveTo(6, -18, -4, -34); g.closePath(); dol('#f8d6ae'); g.beginPath(); g.arc(-44, -14, 5, 0, 7); g.fillStyle = CZ; g.fill(); g.beginPath(); g.arc(-20, -20, 4, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(-19, -21.5, 1.4, 0, 7); g.fill(); g.beginPath(); g.arc(-26, -12, 5, .3, 2.2); g.lineWidth = 2.5; g.stroke();
  } else if (d === 2) { g.beginPath(); g.arc(0, -24, 27, 0, 7); dol('#cdc9f5'); g.save(); g.clip(); g.fillStyle = '#fff'; g.beginPath(); g.arc(7, -31, 27, 0, 7); g.fill(); g.restore(); g.beginPath(); g.arc(4, -24, 13, 1, 4); g.strokeStyle = '#b1abe6'; g.lineWidth = 4; g.stroke(); }
  else if (d === 1) { // kumdan kale
    g.beginPath(); g.moveTo(-34, 0); g.lineTo(-30, -34); g.lineTo(-30, -44); g.lineTo(-20, -44); g.lineTo(-20, -36); g.lineTo(-6, -36); g.lineTo(-6, -44); g.lineTo(6, -44); g.lineTo(6, -36); g.lineTo(20, -36); g.lineTo(20, -44); g.lineTo(30, -44); g.lineTo(30, -34); g.lineTo(34, 0); g.closePath(); dol('#f6c469'); g.save(); g.clip(); g.fillStyle = '#dea044'; g.fillRect(-40, -60, 26, 70); g.restore(); g.fillStyle = CZ; g.beginPath(); g.roundRect(-8, -20, 16, 21, [8, 8, 0, 0]); g.fill(); g.lineWidth = 4; g.beginPath(); g.moveTo(0, -44); g.lineTo(0, -64); g.stroke(); g.beginPath(); g.moveTo(1, -64); g.lineTo(18, -57); g.lineTo(1, -50); g.closePath(); g.lineWidth = 5; g.stroke(); g.fillStyle = '#ff4f4a'; g.fill();
  } else { const y = () => { g.beginPath(); g.moveTo(-36, 0); g.quadraticCurveTo(-40, -26, -20, -38); g.quadraticCurveTo(4, -50, 24, -34); g.quadraticCurveTo(40, -22, 36, 0); g.closePath(); }; y(); dol('#9a8fae'); g.save(); y(); g.clip(); g.fillStyle = '#c0b7cf'; g.beginPath(); g.ellipse(14, -30, 36, 24, 0, 0, 7); g.fill(); g.restore(); g.fillStyle = '#6ccb3f'; g.beginPath(); g.ellipse(-20, -3, 15, 6, 0, 0, 7); g.ellipse(24, -3, 11, 5, 0, 0, 7); g.fill(); }
  g.restore();
}
function platCiz(p, d, su) {
  g.save(); g.translate(p.x, p.y); const [a, b, c] = DUNYA[d].plat; g.lineJoin = 'round';
  g.beginPath(); g.roundRect(0, 0, p.w, 25, 11); g.strokeStyle = koyult(b); g.lineWidth = 4; g.stroke(); g.fillStyle = a; g.fill(); g.save(); g.clip(); g.fillStyle = b; g.fillRect(0, 15, p.w, 12); g.fillStyle = c; g.fillRect(0, 0, p.w, 6); g.strokeStyle = b; g.lineWidth = 3; for (let x = 46; x < p.w - 10; x += 46) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 26); g.stroke(); } g.restore();
  if (!su) for (const x of [26, p.w - 26]) { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, 36, 26, 13, 0, 0, 7); g.fill(); g.fillStyle = DUNYA[d].bulut[1]; g.beginPath(); g.ellipse(x - 4, 41, 18, 7, 0, 0, 7); g.fill(); } else { g.strokeStyle = b; g.lineWidth = 8; for (const x of [24, p.w - 24]) { g.beginPath(); g.moveTo(x, 27); g.lineTo(x, 130); g.stroke(); } }
  g.restore();
}
function evCiz(x) { // Zıpmır'ın kulaklı evi
  g.save(); g.translate(x, 0); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = CZ; const dol = (r, k = 9) => { g.lineWidth = 5; g.strokeStyle = koyult(r); g.stroke(); g.strokeStyle = '#fff'; g.fillStyle = r; g.fill(); };
  g.fillStyle = 'rgba(40,20,60,.2)'; g.beginPath(); g.ellipse(-8, 4, 150, 12, 0, 0, 7); g.fill();
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 112, -150); g.quadraticCurveTo(s * 108, -226, s * 84, -252); g.quadraticCurveTo(s * 50, -236, s * 24, -196); g.closePath(); dol('#fffaf3'); g.beginPath(); g.moveTo(s * 92, -170); g.quadraticCurveTo(s * 92, -206, s * 80, -226); g.quadraticCurveTo(s * 62, -214, s * 48, -192); g.closePath(); g.fillStyle = '#ff9aa6'; g.fill(); }
  const y = () => { g.beginPath(); g.moveTo(-122, 0); g.lineTo(-122, -110); g.quadraticCurveTo(-120, -204, 0, -206); g.quadraticCurveTo(120, -204, 122, -110); g.lineTo(122, 0); g.closePath(); }; y(); dol('#fffaf3'); g.save(); y(); g.clip(); g.fillStyle = '#e6d8ec'; g.fillRect(-130, -210, 40, 220); g.fillStyle = '#c9b4f5'; g.beginPath(); g.ellipse(-78, -186, 62, 40, .5, 0, 7); g.fill(); g.beginPath(); g.ellipse(82, -186, 62, 40, -.5, 0, 7); g.fill(); g.restore();
  for (const [s, a, b] of [[-1, '#1fa2ff', '#7fdcff'], [1, '#ffb700', '#ffe27a']]) { g.beginPath(); g.ellipse(s * 62, -112, 22, 26, 0, 0, 7); dol(a, 7); g.save(); g.clip(); g.fillStyle = b; g.fillRect(s * 62 - 30, -106, 60, 30); g.restore(); g.lineWidth = 4; g.beginPath(); g.moveTo(s * 62, -138); g.lineTo(s * 62, -86); g.moveTo(s * 62 - 22, -112); g.lineTo(s * 62 + 22, -112); g.stroke(); }
  g.beginPath(); g.roundRect(-34, -84, 68, 88, [34, 34, 0, 0]); dol('#ff4f4a', 8); g.save(); g.clip(); g.fillStyle = '#d5313f'; g.fillRect(-40, -90, 20, 100); g.restore(); g.save(); g.translate(16, -36); esyaCiz(g, 'boncuk', 8); g.restore(); g.restore();
}
// Havada uçuşanlar: kelebek, martı, kar, yaprak, hava kabarcığı, kayan yıldız
function havaCiz(d, cx, t) {
  DUNYA[d].hava?.(g, cx, t);
  if (d === 2) { g.fillStyle = '#fff'; for (let i = 0; i < 46; i++) { const p = .4 + rnd(i) * .8, x = ((rnd(i + 40) * VW * 1.3 - cx * p * .5 + Math.sin(t + i) * 18) % VW + VW) % VW, y = (rnd(i + 70) * GY + t * 46 * p) % GY; g.globalAlpha = .55 + rnd(i) * .4; g.beginPath(); g.arc(x, y, 1.6 + p * 2.6, 0, 7); g.fill(); } g.globalAlpha = 1; }
  if (d === 0 || d === 5) for (let i = 0; i < 4; i++) { const x = ((rnd(i + 5) * 900 - cx * .7 + Math.sin(t * .7 + i * 2) * 60) % (VW + 200) + VW + 200) % (VW + 200) - 100, y = GY - 150 - rnd(i) * 160 + Math.sin(t * 1.6 + i) * 24, k = .35 + .65 * Math.abs(Math.sin(t * 9 + i)); g.fillStyle = ['#ffffff', '#ffd21f', '#ff8fb0', '#8f7bf0'][i]; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + s * 6 * k, y - 3, 7 * k + 1, 9, s * .4, 0, 7); g.ellipse(x + s * 5 * k, y + 7, 5 * k + 1, 6, 0, 0, 7); g.fill(); } g.fillStyle = CZ; g.fillRect(x - 1.3, y - 8, 2.6, 18); }
  if (d === 1) { g.strokeStyle = '#fff'; g.lineWidth = 4; g.lineCap = 'round'; for (let i = 0; i < 3; i++) { const x = ((rnd(i + 5) * 900 - cx * .3 + t * 26) % (VW + 200) + VW + 200) % (VW + 200) - 100, y = GY - 400 - rnd(i) * 120, k = Math.sin(t * 5 + i) * 9; g.beginPath(); g.moveTo(x - 20, y - k); g.quadraticCurveTo(x - 9, y - 8, x, y); g.quadraticCurveTo(x + 9, y - 8, x + 20, y - k); g.stroke(); } }
  if (d === 3) for (let i = 0; i < 16; i++) { const p = .5 + rnd(i) * .7, x = ((rnd(i + 40) * VW * 1.3 - cx * p * .5 + Math.sin(t * 1.2 + i) * 40) % VW + VW) % VW, y = (rnd(i + 70) * GY + t * 38 * p) % GY; g.save(); g.translate(x, y); g.rotate(Math.sin(t * 1.6 + i) * 1.2 + i); g.fillStyle = ['#ff8a2e', '#ffc23f', '#dd4b3e', '#e0a030'][i % 4]; g.beginPath(); g.moveTo(-9 * p, 0); g.quadraticCurveTo(0, -8 * p, 9 * p, 0); g.quadraticCurveTo(0, 8 * p, -9 * p, 0); g.fill(); g.restore(); }
  if (d === 6) {
    g.lineWidth = 2; for (let i = 0; i < 18; i++) { const p = .5 + rnd(i) * .9, x = ((rnd(i + 40) * VW * 1.3 - cx * p * .5 + Math.sin(t * 2 + i) * 9) % VW + VW) % VW, y = GY - (rnd(i + 70) * GY + t * 52 * p) % GY; g.strokeStyle = 'rgba(255,255,255,.75)'; g.fillStyle = 'rgba(255,255,255,.2)'; g.beginPath(); g.arc(x, y, 4 + p * 6, 0, 7); g.fill(); g.stroke(); }
    for (let i = 0; i < 4; i++) { const W = VW + 240, x = ((rnd(i + 5) * 1200 - cx * .5 - t * (22 + i * 8)) % W + W) % W - 120, y = GY - 240 - rnd(i) * Math.max(160, GY - 520) + Math.sin(t * 1.5 + i) * 14; g.fillStyle = ['#ffd21f', '#ff8fb0', '#ff9f3d', '#b58af0'][i]; g.beginPath(); g.ellipse(x, y, 19, 12, 0, 0, 7); g.moveTo(x + 15, y); g.lineTo(x + 31, y - 11 + Math.sin(t * 9 + i) * 3); g.lineTo(x + 31, y + 11 + Math.sin(t * 9 + i) * 3); g.fill(); g.fillStyle = CZ; g.beginPath(); g.arc(x - 9, y - 3, 2.6, 0, 7); g.fill(); }
  }
  if (d === 7 || G.gok === 1) { const u = t % 6 / .9; if (u < 1) { const x = VW * (.9 - rnd(Math.floor(t / 6)) * .5) - u * 220, y = 90 + rnd(Math.floor(t / 6) + 9) * 120 + u * 90; g.strokeStyle = '#fff'; g.lineCap = 'round'; g.lineWidth = 4; g.globalAlpha = 1 - u; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 60, y - 25); g.stroke(); g.globalAlpha = 1; } }
}
// Karakterin duracağı yer: karakterlerCiz'e verilecek dönüşüm
function yerle(x, y, sx, sy = sx, r = 0) { g.save(); g.translate(x, y); g.scale(sx, sy); if (r) g.rotate(r); const m = g.getTransform(); g.restore(); return m; }
function ciz() {
  g.setTransform(S, 0, 0, S, 0, 0); const t = G.t, d = G.d, B = G.B, oyunda = G.ekran === 'oyun' || G.ekran === 'bitti';
  if (!oyunda) return sahneCiz(t);
  const cx = G.cx, z = G.z; g.save();
  g.translate(VW / 2, GY); g.scale(z, z); g.translate(-VW / 2, -GY);
  arkaCiz(g, d, VW, VH, GY, cx, t, S, G.gok, G.cy); havaCiz(d, cx, t);
  const alt = VH - GY; g.translate(-cx, GY + G.cy);
  const sol = cx - 60, sag = cx + VW + 60, gor = (x, r = 80) => x > sol - r && x < sag + r;
  for (const [a, b] of B.su) if (b > sol && a < sag) { g.fillStyle = DUNYA[d].su; g.fillRect(a - 14, 34, b - a + 28, alt + 40); }
  let x = -900; for (const [a, b] of [...B.su, [B.son + 2400, 0]]) { zeminCiz(g, d, x, a, sol, sag, alt); x = b; }
  if (gor(B.son + 60, 200)) evCiz(B.son + 60); const suda = p => B.su.some(([a, b]) => p.x > a && p.x + p.w < b); for (const p of B.plat) if (gor(p.x + p.w / 2, p.w)) platCiz(p, d, suda(p)); for (const e of B.engel) if (gor(e.x)) engelCiz(e, d, t);
  for (const m of B.mama) if (!m.al && gor(m.x)) { g.save(); g.translate(m.x, m.y + Math.sin(t * 3.5 + m.x * .02) * 4); g.rotate(-.12); esyaKalip(g, 'balik', 15); g.restore(); }
  for (const n of B.nesne) if (!n.al && gor(n.x)) { g.save(); g.translate(n.x, n.y + Math.sin(t * 2.6 + n.x) * 5); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(0, 0, 51 + Math.sin(t * 4) * 2, 0, 7); g.fill(); esyaKalip(g, B.D.nesne[n.i][0], 33); g.restore(); }
  for (const n of B.boncuk) if (!n.al && gor(n.x)) { g.save(); g.translate(n.x, n.y + Math.sin(t * 2.6) * 6); g.rotate(t * .8); g.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 8; i++) { g.rotate(Math.PI / 4); g.beginPath(); g.moveTo(-5, 28); g.lineTo(0, 42); g.lineTo(5, 28); g.fill(); } g.rotate(-t * .8); esyaKalip(g, 'boncuk', 23); g.restore(); }
  if (B.harf.x && !B.harf.al && gor(B.harf.x)) { const n = B.harf; g.save(); g.translate(n.x, n.y + Math.sin(t * 2.6) * 6); g.save(); g.rotate(t * .6); g.fillStyle = 'rgba(255,214,70,.85)'; for (let i = 0; i < 10; i++) { g.rotate(Math.PI / 5); g.beginPath(); g.moveTo(-8, 44); g.lineTo(0, 66 + Math.sin(t * 5 + i) * 4); g.lineTo(8, 44); g.fill(); } g.restore(); g.fillStyle = 'rgba(255,250,220,.9)'; g.beginPath(); g.arc(0, 0, 50, 0, 7); g.fill(); esyaKalip(g, 'h' + n.h, 34); g.restore(); }
  if (B.ucus) Ucus.arkadasCiz(g, B, t);
  if (!O.su) { let zy = ustteMi(O.x, B) ? 0 : null; for (const p of B.plat) if (O.x > p.x && O.x < p.x + p.w && O.y <= p.y + 4) zy = p.y; if (zy !== null) { const k = Math.max(.3, 1 - (zy - O.y) / 420); g.fillStyle = `rgba(40,20,60,${.24 * k})`; g.beginPath(); g.ellipse(O.x, zy + 3, 40 * k, 7 * k, 0, 0, 7); g.fill(); } }
  if (B.ucus && G.faz === 'kos') { if (kahramanVar() && AR.n && !AR.n.yer) Ucus.balonCiz(g, AR.x, AR.y, KBOY * G.boy, t + .35, ['turuncu', 'mor', 'yesil']); if (!O.yer) Ucus.balonCiz(g, O.x, O.y, G.boy, t, ['kirmizi', 'sari', 'mavi']); }
  const L = []; if (kahramanVar() && AR.n) { const n = AR.n; if (!n.su) { g.fillStyle = 'rgba(40,20,60,.2)'; if (ustteMi(AR.x, B)) { g.beginPath(); g.ellipse(AR.x, 3, 34, 6, 0, 0, 7); g.fill(); } } L.push([kahramanDurus(), K.avatar, yerle(AR.x, AR.y, KBOY * G.boy)]); }
  if (!(O.muaf > 0 && O.carp <= .3 && Math.floor(t * 14) % 2)) L.push([durusSec(), null, yerle(O.x, O.y, (1 + O.sq) * G.boy, (1 - O.sq) * G.boy, O.carp > .3 ? Math.sin(O.carp * 22) * .16 : 0)]); if (L.length) karakterlerCiz(g, L);
  for (const [a, b] of B.su) if (b > sol && a < sag) suCiz(g, d, a, b, t, alt);
  for (const p of G.parca) { const k = 1 - p.t / p.omur; if (p.tip === 'balik') { g.save(); g.translate(p.x, p.y); g.rotate(p.t * 7); esyaKalip(g, 'balik', p.r); g.restore(); } else if (p.tip === 'k') { g.save(); g.translate(p.x, p.y); g.rotate(p.a + p.t * 5); g.scale(1, Math.cos(p.t * 9 + p.a)); g.globalAlpha = Math.min(1, k * 3); g.fillStyle = p.renk; g.fillRect(-p.r / 2, -p.r * .8, p.r, p.r * 1.6); g.restore(); } else { g.globalAlpha = k; g.fillStyle = p.renk; g.beginPath(); g.arc(p.x, p.y, p.r * (.5 + k * .5), 0, 7); g.fill(); g.globalAlpha = 1; } }
  g.textAlign = 'center'; g.lineJoin = 'round'; for (const y of G.yazi) {
    const k = Math.min(1, y.t * 6), s = k * (1 + Math.max(0, .25 - y.t) * .8); g.save(); g.translate(Math.max(cx + (y.harf ? 150 : 110) + (YAN ? 75 : 0), y.x), Math.max((YAN ? UST + (y.harf ? 150 : 52) : y.harf ? 330 : 230) - GY - G.cy, Math.min(y.y, O.y - 172 * G.boy)) - y.t * 20); g.scale(s, s); g.globalAlpha = Math.min(1, ((y.sure || 1.5) - y.t) * 3);
    if (y.harf) for (const [x, id] of [[-52, 'h' + y.harf], [52, y.resim]]) { g.save(); g.translate(x, -92); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 50, 0, 7); g.fill(); esyaKalip(g, id, 33); g.restore(); }
    g.font = `800 54px ${YAZI}`; g.lineWidth = 11; g.strokeStyle = '#7b4fd6'; g.strokeText(y.yazi, 0, 0); g.fillStyle = '#fff'; g.fillText(y.yazi, 0, 0); g.restore();
  }
  g.restore();
  if (G.durak) OYUN_DURAK[G.faz]?.ciz(g, G.durak, t); if (G.faz === 'bitis' && G.ekran === 'oyun') Kutlama.ciz(g);
  if (G.faz === 'soru' && G.durak?.govde) { // ipucu halkası: 6 saniye sonra ya da yanlıştan sonra yanıp söner; doğruysa yıldızlanır
    const q = G.durak, id = B.D.nesne[q.hedef][0], ip = q.t > 6 || Object.keys(q.yanlis).length; g.lineCap = 'round';
    if (q.kap) { const u = q.sevinT; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + u, r = 24 + u * 70; g.globalAlpha = Math.max(0, 1 - u * .8); g.save(); g.translate(q.yer.x + Math.cos(a) * r, q.yer.y + Math.sin(a) * r); g.rotate(a); esyaKalip(g, 'yildiz', 11); g.restore(); } g.globalAlpha = 1; }
    else if (ip) for (const p of GOVDE[id]) { const y = govdeYeri(p), k = .5 + .5 * Math.sin(t * 5); g.globalAlpha = .5 + k * .5; g.strokeStyle = '#ffc52e'; g.lineWidth = 7; g.beginPath(); g.arc(y.x, y.y, ({ v_burun: 8, v_agiz: 12 }[id] || 15) * G.z * KBOY + k * 5, 0, 7); g.stroke(); g.globalAlpha = 1; }
  } else if (G.faz === 'soru' && G.durak) { const q = G.durak, q0 = q.tur === 'bellek' ? (q.acT === undefined ? -1 : q.t - q.acT) : q.t; if (q.levha) levhaCiz(g, q, t); q.sec.forEach((s, i) => { const y = secenekYeri(q, i), gir = Math.min(1, Math.max(0, q0 * 3.5 - i * .35)), yan = q.yanlis[s], son = q.kap && s !== q.hedef; if (son || !gir) return; g.save(); g.translate(y.x + (yan ? Math.sin((t - yan) * 40) * 10 * Math.max(0, 1 - (t - yan) * 2.5) : 0), y.y); const b = gir * (q.kap ? 1.12 + Math.sin(q.sevinT * 9) * .06 : 1); g.scale(b, b); g.globalAlpha = yan ? .42 : 1; g.beginPath(); g.arc(0, 0, y.r + 9, 0, 7); g.fillStyle = 'rgba(74,37,150,.2)'; g.save(); g.translate(0, 7); g.fill(); g.restore(); g.fillStyle = '#fff'; g.fill(); g.beginPath(); g.arc(0, 0, y.r + 1, 0, 7); g.fillStyle = q.kap ? '#ffe9a3' : '#f1eaff'; g.fill(); g.translate(0, BALON[G.B.D.nesne[s][0]] ? -y.r * .14 : 0); esyaKalip(g, G.B.D.nesne[s][0], y.r * .6); g.restore(); }); }
}
// Menü ekranları: karakterler, sayfadaki boş alana (.sahne) sığacak boyda çizilir
const RESIM = {}; for (const k of ['uyuma']) { RESIM[k] = new Image(); RESIM[k].src = k + '.webp'; }
function sahneYeri() {
  const e = document.querySelector(`main[data-e="${G.ekran}"] .sahne`), k = 1 / (S / (cv.width / cv.clientWidth)), r = e?.getBoundingClientRect(); if (!r?.height) return { x: VW / 2, y: GY, h: 300, w: VW };
  return { x: (r.left + r.width / 2) * k, y: (r.bottom - r.height * .07) * k, h: r.height * .93 * k, w: r.width * k };
}
function sahneCiz(t) {
  const y = sahneYeri(), gece = G.ekran === 'uyku', cx = t * 10, A = Uc && (K.avatar || Ben.kahraman()); g.save();
  if (gece) {
    const gr = g.createLinearGradient(0, 0, 0, y.y); gr.addColorStop(0, '#2a1f66'); gr.addColorStop(1, '#7b5fd0'); g.fillStyle = gr; g.fillRect(0, 0, VW, VH);
    for (let i = 0; i < 60; i++) { g.globalAlpha = .4 + Math.abs(Math.sin(t * .8 + i)) * .6; g.fillStyle = '#fff'; g.beginPath(); g.arc(rnd(i) * VW, rnd(i + 99) * y.y * .9, 1 + rnd(i + 7) * 2, 0, 7); g.fill(); } g.globalAlpha = 1;
    const ax = VW * .16, ay = Math.max(70, y.y - y.h * .95); g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(ax, ay, 40, 0, 7); g.fill(); g.fillStyle = '#e9d596'; for (const [a, b, r] of [[-12, -8, 9], [14, 12, 7], [8, -20, 5]]) { g.beginPath(); g.arc(ax + a, ay + b, r, 0, 7); g.fill(); }
    g.translate(0, y.y); zeminCiz(g, 2, -100, VW + 100, 0, VW, VH - y.y + 40); g.translate(0, -y.y);
  } else if (G.ekran === 'kahraman') {
    const gr = g.createRadialGradient(y.x, y.y - y.h * .5, 20, y.x, y.y - y.h * .5, Math.max(VW, VH) * .7); gr.addColorStop(0, '#f6f0ff'); gr.addColorStop(1, '#c4adf5'); g.fillStyle = gr; g.fillRect(0, 0, VW, VH);
    g.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 14; i++) { g.save(); g.translate(rnd(i) * VW, rnd(i + 30) * VH); g.rotate(rnd(i + 60) * 6); g.scale(.5 + rnd(i + 9) * .5, .5 + rnd(i + 9) * .5); g.beginPath(); for (const [a, b, r, q] of [[0, 10, 17, 14], [-22, -6, 7, 9], [-8, -20, 7, 9], [8, -20, 7, 9], [22, -6, 7, 9]]) { g.moveTo(a + r, b); g.ellipse(a, b, r, q, 0, 0, 7); } g.fill(); g.restore(); }
  } else { arkaCiz(g, G.d, VW, VH, y.y, cx, t, S, G.gok); g.save(); g.translate(-cx, y.y); zeminCiz(g, G.d, cx - 200, cx + VW + 200, cx, cx + VW, VH - y.y + 40); g.restore(); }
  const golge = (x, r) => { g.fillStyle = 'rgba(60,30,110,.2)'; g.beginPath(); g.ellipse(x, y.y + 3, r, r * .17, 0, 0, 7); g.fill(); }, L = [], kisi = (x, m, poz, av) => { golge(x, 42 * m); L.push([poz, av, yerle(x, y.y, m)]); }, kisiler = () => { if (L.length) karakterlerCiz(g, L.splice(0)); };
  const zip = G.ziplaT > 0 ? HAREKET.zipla(1 - G.ziplaT) : null;
  if (G.ekran === 'uyku' || G.ekran === 'mola') {
    const R = RESIM.uyuma, w = Math.min(y.w * .82, (y.h - 24) * 1.36, 460), h = w * 320 / 454, n = 1 + Math.sin(t * 1.6) * .012;
    g.fillStyle = gece ? '#5a3fae' : '#a98cf0'; g.beginPath(); g.ellipse(y.x, y.y - 8, w * .6, w * .11, 0, 0, 7); g.fill(); g.fillStyle = gece ? '#8a6be0' : '#c9b4fa'; g.beginPath(); g.ellipse(y.x, y.y - 16, w * .57, w * .09, 0, 0, 7); g.fill();
    if (R.complete && R.naturalWidth) g.drawImage(R, y.x - w / 2, y.y - 14 - h * n, w, h * n); g.fillStyle = gece ? '#fff' : '#7b4fd6'; g.textAlign = 'center'; g.font = `800 ${w * .1}px ${YAZI}`; for (let i = 0; i < 3; i++) { const k = (t * .3 + i / 3) % 1; g.globalAlpha = Math.sin(k * Math.PI); g.fillText('z', y.x + w * (.02 + k * .12), y.y - h * .82 - k * w * .2); } g.globalAlpha = 1;
  } else if (G.ekran === 'kahraman') {
    const m = Math.min(y.h / 186, y.w / 230), u = 62 * m; g.fillStyle = '#6a3fca'; g.beginPath(); g.ellipse(y.x, y.y + 7 * m, u, 13 * m, 0, 0, 7); g.fill(); g.fillStyle = '#a98cf0'; g.beginPath(); g.ellipse(y.x, y.y + 1, u, 13 * m, 0, 0, 7); g.fill(); g.fillStyle = '#efe6ff'; g.beginPath(); g.ellipse(y.x, y.y, u * .84, 10 * m, 0, 0, 7); g.fill();
    kisi(y.x, m, zip || (G.sevinc > 0 ? DURUSLAR.sevin(t) : DURUSLAR.selam(t)), KH.A);
  } else if (A) {
    const ad = Ben.etiket(), m = Math.min(y.h / (ad || ['kim', 'tanisma'].includes(G.ekran) ? 194 : 172), y.w / 275, 2.6), sev = G.ekran === 'tanisma' || G.ekran === 'kim' && G.sevinc > 0, s = 60 * m; const dy = (t * .8) % 6;
    const X = y.x + 9 * m, kol = G.ekran === 'koleksiyon', yem = kol && G.yem?.length ? G.yem : null; kisi(X + s, m * .93, zip || (kol ? (G.sevinc > 0 ? DURUSLAR.sevin(t) : DURUSLAR.selam(t + 1)) : sev ? DURUSLAR.sevin(t + .3) : dy > 4.5 ? DURUSLAR.sevin(t) : DURUSLAR.selam(t + 1)), A); kisi(X - s, m, zip || (yem ? { ...DURUSLAR.bekle(t), look: [.6, 0], eye: yem.some(q => q.t < .5) ? 'acik' : 'mutlu', mouth: yem.some(q => q.t < .5) || Math.sin(t * 22) > 0 ? 'acik' : 'gulus' } : sev ? DURUSLAR.sevin(t) : dy > 1.5 && dy < 3 ? DURUSLAR.sevin(t) : DURUSLAR.selam(t))); kisiler(); if (ad) Ben.etiketCiz(g, ad, X + s, y.y - 170 * m, 24 * m, 150 * m);
    for (const q of yem || []) if (q.t < .5) { const u = q.t / .5, bx = y.x + y.w * .42, ax = X - s + 4 * m, ay = y.y - 76 * m; g.save(); g.translate(bx + (ax - bx) * u, y.y + (ay - y.y) * u - Math.sin(u * Math.PI) * 70 * m); g.rotate(Math.PI + .5 - u); g.scale(1, -1); const b = (1 - u * .45) * 17 * m; esyaCiz(g, 'balik', b); g.restore(); }
  } else kisi(y.x, Math.min(y.h / 165, y.w / 190, 2.8), zip || DURUSLAR.selam(t));
  kisiler(); for (const p of G.parca) if (p.tip === 'k') { g.save(); g.translate(p.x, p.y + y.y); g.rotate(p.a + p.t * 5); g.scale(1, Math.cos(p.t * 9 + p.a)); g.globalAlpha = Math.min(1, (1 - p.t / p.omur) * 3); g.fillStyle = p.renk; g.fillRect(-p.r / 2, -p.r * .8, p.r, p.r * 1.6); g.restore(); }
  g.restore();
}
// Yavaş telefonda çizimi kademe kademe hafiflet: 90 karenin ortancası 45 karenin altında kalıyorsa bir basamak iner (çözünürlük, tüy, gölge).
// İki basamak da hızlandırmadıysa sorun çizim değildir: iPhone pil tasarrufunda sayfaları 30 karede tutar. O zaman güzel görüntüye döner.
let olcum = [], ilkHiz = 0, hizTamam = false;
const kademeYaz = k => { kademe = k; Uc.kalite(k); boyutla(); };
function hizBak(ham) {
  if (!Uc || hizTamam || document.hidden || G.ekran !== 'oyun' || G.dur || ham > .5) return; olcum.push(ham); if (olcum.length < 90) return;
  const orta = olcum.sort((a, b) => a - b)[45]; olcum = []; if (orta < .022) return;
  if (kademe < 2) { if (!kademe) ilkHiz = orta; return kademeYaz(kademe + 1); } hizTamam = true; if (orta > ilkHiz * .9) kademeYaz(0);
}
// Telefon boşuna ısınmasın: menüler saniyede 30 kare çizilir, 120 Hz ekranda oyun 60 karede kalır (sayılar: iki çizim arası en az milisaniye)
function dongu(ms) {
  requestAnimationFrame(dongu); if (ms - sonT < (G.ekran === 'oyun' ? 10.5 : 30)) return;
  const ham = (ms - sonT) / 1000 || 0, dt = Math.min(.13, ham); sonT = ms; hizBak(ham); Sure.say(ham); if (G.sevinc > 0) G.sevinc -= dt;
  if (!G.dur && !document.hidden) { if (G.ziplaT > 0) G.ziplaT -= dt * 1.1; for (let k = dt; k > 0; k -= .035) adim(Math.min(k, .035)); ciz(); if (G.ekran === 'oyun' ? G.faz !== 'kos' : !['acilis', 'kahraman'].includes(G.ekran)) Uc?.isit(K.avatar); }
}

// ---- Ekranlar ----
function yasEkrani() { yasSec = null; yasYaz(); }
function goster(e) {
  Ses.kis(false);
  G.ekran = e; document.body.dataset.ekran = e; for (const s of document.querySelectorAll('[data-e]')) s.hidden = s.dataset.e !== e;
  uyuyabilir(); if (e !== 'oyun') { G.durak = null; zamanlar = []; banner(''); $('#yaptim').hidden = $('#sayac').hidden = $('#noktalar').hidden = $('#ipucu').hidden = true; G.ipucu = null; } $('#duraklat').hidden = true; G.dur = false;
  if (['acilis', 'harita', 'dersler', 'alfabe', 'tanisma', 'koleksiyon'].includes(e)) { const p = Yol.plan(Yol.simdi()); G.d = p.d; G.gok = p.gok; Yol.basaDon(); Ses.dunya(G.d); } // menüler çocuğun kaldığı dünyada açılır
  if (['uyku', 'mola', 'kahraman'].includes(e)) G.gok = 0; if (e === 'harita') haritaYaz(); if (e === 'dersler') derslerYaz(); if (e === 'alfabe') Alfabe.yaz(); if (e === 'koleksiyon') Hediye.yaz(); G.yem = []; if (e === 'kahraman') KH.ac(); if (e === 'yas') yasEkrani(); Ben.yaz(e); G.parca = []; boyutla();
}
function banner(yazi, ms = 0, ses = '') { const b = $('#banner'); clearTimeout(banner.z); b.hidden = !yazi; b.dataset.ses = ses; $('#bannerYazi').textContent = yazi; b.classList.toggle('dinle', !!ses); if (ms) banner.z = setTimeout(() => { b.hidden = true; }, ms); }
function hudYaz() { $('#mama').textContent = G.mama; document.querySelectorAll('#boncuklar i').forEach((e, i) => e.classList.toggle('var', !!G.boncuk[i])); }
const nesneTuval = (id, boy) => { const c = document.createElement('canvas'); c.width = c.height = boy * 2; const q = c.getContext('2d'); q.translate(boy, boy * (BALON[id] ? .84 : 1)); esyaCiz(q, id, boy * .62); return c; };
const KART = { renkler: ['#ffe6a3', 'Renkleri Öğreniyorum'], meyveler: ['#ffcfd9', 'Meyveleri Keşfediyorum'], sayilar: ['#c9e0ff', 'Sayılarla Eğleniyorum'], sekiller: ['#d6f0b8', 'Şekilleri Tanıyorum'], hayvanlar: ['#dfccff', 'Hayvanları Tanıyorum'], harfler: ['#bfeef0', 'Harfleri Öğreniyorum'], vucut: ['#ffd8bf', 'Vücudumu Tanıyorum'], zitlar: ['#f7c9ef', 'Zıtlıkları Öğreniyorum'], tasitlar: ['#cde0ff', 'Taşıtları Tanıyorum'], sebzeler: ['#dcf2bd', 'Sebzeleri Keşfediyorum'], duygular: ['#ffe0c2', 'Duygularımı Tanıyorum'], hava: ['#cfeefa', 'Havayı Öğreniyorum'] };
const KILIT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="dolu" d="M6 11h12a1.500 1.500 0 0 1 1.500 1.500v7A1.500 1.500 0 0 1 18 21H6a1.500 1.500 0 0 1-1.500-1.500v-7A1.500 1.500 0 0 1 6 11z"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
// Dolu yıldız = biten basamak
const yildizSay = x => x.usta ? 3 : Math.max(0, x.b - 1);
function haritaYaz() { $('#kChip').hidden = !Uc; if (Uc) $('#kChip').replaceChildren(yuzTuval(K.avatar || AVATAR0, 62)); Hediye.dugmeYaz(); Yol.yaz(); }
function derslerYaz() {
  const sira = Seviye.oneri(K.sonDersler.at(-1));
  $('#dersler').replaceChildren(...ACILIS.map((id, k) => {
    const i = DERSLER.findIndex(L => L.id === id), L = DERSLER[i], x = Seviye.il(id), b = document.createElement('button'), y = document.createElement('span'), n = document.createElement('span'), a = document.createElement('b'); b.id = 'ders-' + id; b.style.background = KART[id][0]; y.className = 'resim'; L.nesne.slice(...(L.cift ? [2, 4] : [0, 3])).forEach(o => y.append(nesneTuval(o[0], 60))); a.textContent = KART[id][1];
    if (ACILIS.length % 2 && k === ACILIS.length - 1) b.classList.add('genis');
    if (!x.b) { b.classList.add('kilitli'); n.className = 'kilit'; n.innerHTML = KILIT; b.append(y, a, n); b.setAttribute('aria-label', KART[id][1] + ', henüz kapalı'); b.onclick = () => { Ses.basla(); Ses.soyle('kilitli'); b.animate?.([{ transform: 'none' }, { transform: 'translateX(-7px)' }, { transform: 'translateX(7px)' }, { transform: 'none' }], 260); }; return b; }
    if (x.yeni) { const e = document.createElement('em'); e.textContent = 'Yeni görev'; b.append(e); } const d = yildizSay(x);
    n.className = 'yildizlar'; n.innerHTML = [0, 1, 2].map(j => `<i${j < d ? ' class="var"' : ''}></i>`).join(''); n.setAttribute('aria-label', '3 yıldızdan ' + d); if (id === sira) b.classList.add('sirada');
    b.append(y, a, n); b.onclick = () => { Ses.basla(); if (izinVar()) basla(i); }; return b;
  }));
}
function bittiYaz() {
  const h = G.haber || {}, k = $('#haber'), kutu = (resim, renk, yazi, alt) => { const e = document.createElement('div'), p = document.createElement('p'), b = document.createElement('b'), q = document.createElement('span'); b.textContent = yazi; q.textContent = alt; p.append(b, q); e.style.background = renk; e.append(...[].concat(resim).map(r => nesneTuval(r, 40)), p); return e; }, satir = (id, yazi) => kutu(DERSLER.find(L => L.id === id).nesne[0][0], KART[id][0], yazi, KART[id][1]);
  // En çok üç haber sığar; önemli olan önce
  k.replaceChildren(...[h.arkadas !== undefined && kutu(ARKADAS[h.arkadas][0], '#ffe6a3', 'Yeni arkadaşın!', ARKADAS[h.arkadas][1]), h.dunya && kutu('zipmir', '#c9e0ff', 'Yeni dünya açıldı!', Yol.ad(h.dunya)), h.yeniden && kutu('zipmir', '#c9e0ff', 'Bak, burası değişti!', Yol.ad(h.yeniden)), h.harf && kutu(['h' + h.harf, ILK['h' + h.harf][0]], '#bfeef0', h.harf + ' harfini buldun!', `${ILK['h' + h.harf][1]} · ${K.harf.length} / 29`), h.usta && satir(h.id, 'Üç yıldız tamam!'), h.acilan && satir(h.acilan, 'Yeni ders açıldı!'), h.yukari && satir(h.id, 'Yeni görev açıldı!')].filter(Boolean).slice(0, 3)); k.hidden = !k.children.length;
  Ben.baslikYaz(G.yol); $('#sonrakiYazi').textContent = 'Seviye ' + Yol.sirada();
  const D = G.B.D; $('#bittiMama').textContent = G.mama; document.querySelectorAll('#bittiBoncuk i').forEach((e, i) => e.classList.toggle('var', !!G.boncuk[i])); Hediye.bittiYaz(G.boncuk.filter(Boolean).length);
  $('#ogrendikYazi').textContent = 'Öğrendiklerimiz. Dokun, dinle.';
  $('#ogrendik').replaceChildren(...(D.nesne.length > 6 ? [...G.B.secim].sort((a, b) => a - b).map(i => D.nesne[i]) : D.nesne).map(([id, ad], i) => { const b = document.createElement('button'); b.setAttribute('aria-label', ad); b.append(nesneTuval(id, 40)); b.onclick = () => { $('#ogrendikYazi').textContent = ad + '!'; if (SES['ad_' + id]) Ses.soyle(adSesi(id)); else Ses.mama(i); b.animate?.([{ transform: 'scale(1.25) rotate(-6deg)' }, { transform: 'none' }], 260); }; return b; }));
}
function molaVer() { $('#dondum').disabled = true; Sure.molaBasla(); goster('mola'); G.d = 0; Ses.dunya(0); Ses.soyle('mola'); }
// Yeni derse geçmeden önce: günlük süre, sonra mola
const izinVar = () => { if (Sure.doldu()) { uyu(); return false; } if (Sure.molaGerek()) { molaVer(); return false; } return true; };
function uyu() { goster('uyku'); Ses.dunya(2); Ses.soyle('uyku'); }
const duraklat = (v, sessiz) => { if (G.ekran !== 'oyun') return; G.dur = v; $('#gec').hidden = !(G.durak?.tip === 'hareket' && !G.durak.kap); $('#duraklat').hidden = !v; Ses.beklet(v); if (v) { uyuyabilir(); ciz(); } else { if (G.faz === 'hareket' && !G.durak.kap) uyanik(); if (!sessiz) durakSoyle(); } };

$('#oyna').onclick = () => { Ses.basla(); if (!K.cocuk) Ben.ac(); else if (!K.dogum) { goster('yas'); Ses.soyle('yas_sor'); } else hadi(); };
function hadi() { if (Uc && !K.avatar) { goster('kahraman'); Ses.soyle('av_yap'); } else { const buyudu = Seviye.yasBak().length > 0; if (Seviye.yeniDers().length || buyudu) kaydet(); goster('harita'); if (buyudu) konfeti(VW / 2, -VH * .5, 60); Ses.soyle(buyudu ? 'yas_oldu' : 'hosgeldin'); } }
$('#tDevam').onclick = () => { Ses.basla(); goster('harita'); };
document.querySelectorAll('[data-git]').forEach(b => { b.onclick = () => { Ses.basla(); Ses.beklet(false); Ses.susun(); goster(b.dataset.git); }; });
$('#dur').onclick = () => duraklat(true); $('#surdur').onclick = () => duraklat(false); $('#bastan').onclick = () => { Ses.beklet(false); if (izinVar()) basla(G.no, G.yol); };
$('#sonraki').onclick = () => { if (izinVar()) Yol.oyna(); }; $('#tekrar').onclick = () => { if (izinVar()) basla(G.no, G.yol); };
$('#dondum').onclick = () => { Ses.basla(); Sure.molaBitir(); goster('harita'); }; $('#gec').onclick = () => { duraklat(false, true); yaptim(); };
$('#yaptim').onclick = yaptim; $('#banner').onclick = () => { const s = $('#banner').dataset.ses; if (G.durak) durakSoyle(); else if (s) Ses.soyle(s); };
document.querySelectorAll('.sesBtn').forEach(b => { b.onclick = () => { Ses.basla(); Ses.ac(!Ses.acik); document.querySelectorAll('.sesBtn').forEach(x => { x.setAttribute('aria-pressed', String(!Ses.acik)); }); }; });
function dokun(e) {
  Ses.basla(); const k = 1 / (S / (cv.width / cv.clientWidth)), x = e.clientX * k, y = e.clientY * k;
  if (G.ekran !== 'oyun') { if (!['uyku', 'bitti'].includes(G.ekran) && !(G.ziplaT > 0)) { G.ziplaT = 1; Ses.zip(); if (G.ekran === 'acilis') Ses.miyav(); } return; }
  if (G.faz === 'soru') secenekDokun(x, y); else if (OYUN_DURAK[G.faz]) OYUN_DURAK[G.faz].dokun(G.durak, x, y); else if (G.faz === 'bitis') Kutlama.dokun(x, y); else zipla();
}
cv.addEventListener('pointerdown', dokun); $('#ipucu').addEventListener('pointerdown', dokun);
addEventListener('keydown', e => { if (e.target.closest?.('button,textarea,select,input')) return; if ([' ', 'ArrowUp'].includes(e.key) && !e.repeat) { e.preventDefault(); Ses.basla(); if (G.faz !== 'soru') zipla(); } if (['1', '2', '3'].includes(e.key) && G.faz === 'soru' && G.durak) { const y = secenekYeri(G.durak, +e.key - 1); secenekDokun(y.x, y.y); } if (e.key === 'Escape') duraklat(!G.dur); });
addEventListener('visibilitychange', () => { if (document.hidden) { if (G.ekran === 'oyun') duraklat(true); else Ses.beklet(true); } else if (G.ekran !== 'oyun') Ses.beklet(false); });
document.fonts?.load(`800 40px "Baloo 2"`, 'Zıpmır Üçgen Çiğ 123').then(kalipSil, () => { }); // yazı tipi inmeden saklanan harfler yeniden çizilir
window.claude?.hot?.snapshot?.(() => ({ e: ['acilis', 'kim', 'isim'].includes(G.ekran) ? 'acilis' : 'harita' }));
const ac = v => goster(v?.e === 'harita' ? 'harita' : 'acilis'); if (window.claude?.hot?.ready) window.claude.hot.ready(ac); else ac(window.claude?.hot?.data);
// Yüz resimleri hazır olunca başla (en çok 2 saniye bekle)
Promise.race([Uc ? Uc.hazir : 0, new Promise(o => setTimeout(o, 2000))]).then(() => { if (G.ekran === 'harita') haritaYaz(); requestAnimationFrame(dongu); });
