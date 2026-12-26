// Oyun sonu kutlaması: seviye bitince o oyunda ne varsa ekrana dolar, çocuk dokundukça sevinirler. Kazanmanın eğlencesi: yanlışı, puanı, kaybı yok.
// Balonlar patlar, meyveler Zıpmır'ın ağzına uçar, sayılar kendi sayısı kadar yıldız saçar, hayvanlar parti şapkası takıp kendi sesini çıkarır…
// Hepsine dokunulunca, süre dolunca ya da kimse dokunmayınca büyük sevinçle biter. Yeni ders eklenince TEMA'ya satır yazılır; yazılmazsa balonlar çıkar.
const Kutlama = (() => {
  const GIR = 1.5, SURE = 17, KISA = 9, BOS = 8, SON = 1.9; // saniye: ilk nesnenin girişi, en uzun kutlama, süre azalmışken en uzunu, dokunan yoksa bekleme, son sevinç
  // dizi: hangi nesneler çıkar. say: [küçük yaşta, büyük yaşta] kaç tane. r: [küçük yaşta, büyük yaşta] boyları
  const TEMA = {
    balon: { yazi: 'Balonları patlat!', say: [20, 30], r: [50, 43], ara: .15, dizi: () => Object.keys(BALON) },
    meyveler: { yazi: 'Meyveleri Zıpmır\'a yedir!', say: [9, 13], r: [48, 42], ara: .28 },
    sayilar: { yazi: 'Sayılara dokun!', say: [9, 12], r: [46, 41], ara: .34 },
    sekiller: { yazi: 'Şekilleri patlat!', say: [10, 15], r: [48, 41], ara: .2 },
    vucut: { yazi: 'Çak bir beşlik!', say: [10, 15], r: [54, 48], ara: 0, dizi: () => ['v_el'] },
    hayvanlar: { yazi: 'Hayvanlara dokun!', say: [6, 9], ara: .14, yuva: true },
    harfler: { yazi: 'Harflere dokun!', say: [6, 9], ara: .12, yuva: true },
    zitlar: { yazi: 'Dokun, tersine dönsün!', say: [6, 9], ara: .12, yuva: true },
    tasitlar: { yazi: 'Taşıtlara dokun!', say: [9, 13], r: [50, 43], ara: 0 },
    sebzeler: { yazi: 'Sebzeleri Zıpmır\'a yedir!', say: [9, 13], r: [48, 42], ara: .28 },
    duygular: { yazi: 'Yüzlere dokun, gülsünler!', say: [6, 9], ara: .12, yuva: true, dizi: B => B.secim.map(i => B.D.nesne[i][0]).filter(id => id !== 'mutlu') },
    hava: { yazi: 'Dokun, gökyüzü şenlensin!', say: [9, 13], r: [50, 43], ara: .2 }
  };
  // Hava durumundan saçılan küçük parçalar
  const HAVA = { gunesli: 'gunes', yagmurlu: 'pDamla', karli: 'pKar', ruzgarli: 'pYaprak', bulutlu: 'pBulut', simsekli: 'pSimsek' };
  Object.assign(CIZIM, {
    pDamla: [['M0 -88Q62 -6 58 34A58 58 0 0 1 -58 34Q-62 -6 0 -88Z', '#3f9bff'], [-20, 36, 13, 22, 'rgba(255,255,255,.6)', 0, .3]],
    pKar: [[kartanesi(0, 0, 82), null, 40, '#7fa8ea'], [kartanesi(0, 0, 82), null, 22, '#ffffff']],
    pYaprak: [['M-78 50Q-70 -62 74 -70Q76 66 -44 66Z', '#ff9f2e'], ['M-84 84Q-30 10 40 -36', null, 11, '#b8621a']],
    pBulut: [[BULUT_YOL, '#ffffff']],
    pSimsek: [['M22 -94L-56 12H-8L-26 94L60 -22H10Z', '#ffd21f']]
  });
  CIZIM.partiSapka = [['M-52 60L0 -78L52 60Q0 84 -52 60Z', '#ff5c8a'], ['M-37 20Q0 42 37 20L45 41Q0 64 -45 41Z', '#ffd21f', 0], ['M-22 -20Q0 -8 22 -20L30 1Q0 18 -30 1Z', '#fff', 0], [0, -80, 20, 20, '#ffd21f', .6]];
  const EL = new Path2D('M30 50V16q0-8 8-8t8 8v26l18 5q9 3 8 13l-3 16q-2 12-14 12H40q-8 0-13-7L13 62q-4-6 2-10 5-3 9 1z');
  const rast = (a, b) => a + Math.random() * (b - a), yumusa = u => 1 - (1 - u) ** 3, geri = u => 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2;
  let D = null, P = []; // D: süren kutlama. P: saçılan parçalar, ekran ölçüsünde

  // ---- Kurulum ----
  function baslat(bitince) {
    const B = G.B, ad = !B.ucus && TEMA[B.D.id] ? B.D.id : 'balon', T = TEMA[ad], k = Seviye.yas() < 5 || T.yuva && yuva(0, T.say[1]).r < 36 /* küçük ekranda az ama iri */ ? 0 : 1, n = Math.ceil(T.say[k] * (B.uzun || T.yuva ? 1 : .6)), ses = 'kut_' + ad, dar = Sure.doldu() || Sure.molayaKalan() <= 0; // dar: günlük süre ya da mola vakti geçti, kutlama birkaç saniyede biter
    const id = T.dizi?.(B) || B.secim.map(i => B.D.nesne[i][0]), dizi = []; while (dizi.length < n) dizi.push(...kar([...id])); dizi.length = n;
    P = []; D = { ad, T, bitince, t: 0, say: 0, bos: 0, son: null, sonSn: dar ? 5 : B.uzun ? SURE : KISA, bosSn: dar ? 2.6 : B.uzun ? BOS : BOS * .65, ses: SES[ses] ? ses : '', isi: [...new Set([...dizi, ...dizi.map(donus).filter(Boolean), ...({ sayilar: ['yildiz'], hayvanlar: ['kalp', 'partiSapka'], hava: Object.values(HAVA) }[ad] || [])])], og: dizi.map((id, i) => ({ id, i, bek: GIR + i * T.ara, a: rast(0, 6), r: T.r?.[k], yer: null, t: 0 })) };
    if (T.yuva && ad === 'zitlar') { const g = new Set(); for (const o of D.og) if (g.has(o.id)) { o.id = donus(o.id); } else g.add(o.id); }
    Ses.soyle(['bitti', ...(D.ses ? [D.ses] : [])], null, true); Ses.hazirla([...new Set(D.og.flatMap(soz)), 'kut_son']); sonra(GIR, () => banner(T.yazi, 0, D.ses));
  }
  // Dokununca dönüştüğü nesne: harfin resmi, zıtlığın öteki ucu, her duygunun gülen yüzü
  function donus(id) { const B = G.B, i = B.D.nesne.findIndex(n => n[0] === id); return B.ucus ? null : B.D.id === 'duygular' ? 'mutlu' : B.D.id === 'harfler' ? ILK[id][0] : B.D.cift ? B.D.nesne[i ^ 1][0] : null; }
  // Dokununca söylenen: hayvanın kendi sesi, sayının, harfin ya da dönüştüğü nesnenin adı. Balon, yiyecek, el, duygu ve havada söz yok, yalnızca efekt
  const soz = o => ({ sayilar: ['s' + o.id], sekiller: ['ad_' + o.id], tasitlar: ['ad_' + o.id], hayvanlar: hayvanSesi(o.id).length ? hayvanSesi(o.id) : ['ad_' + o.id], harfler: ['ad_' + o.id], zitlar: ['ad_' + donus(o.id)] }[D.ad] || []);

  // ---- Yerler ----
  // Yuvalar: dikeyde karakterlerin üstünde üçerli sıralar, yatayda sağda iki sıra
  function yuva(i, n) {
    const st = YAN ? Math.ceil(n / 2) : 3, sat = Math.ceil(n / st), A = YAN ? yanAlan() : { x: VW / 2, w: Math.min(VW - 16, 620) }, ust = UST + 6, h = (YAN ? GY + 12 : GY - 205) - ust, b = Math.min(A.w / st, h / sat, 170);
    const s = Math.floor(i / st), bu = Math.min(st, n - s * st); // eksik kalan son sıra ortalanır
    return { x: A.x + (i % st - (bu - 1) / 2) * Math.min(A.w / st, b * 1.25), y: ust + h / 2 + (s - (sat - 1) / 2) * Math.min(h / sat, b * 1.15), r: Math.min(60, b * .36) };
  }
  const agiz = () => ({ x: VW / 2 + (O.x + 4 - G.cx - VW / 2) * G.z, y: GY - 78 * G.z }); // Zıpmır'ın ağzı
  // Nesnenin ekrana ilk girişi ve her karede hareketi
  const HAREKETI = {
    balon: { gir(o) { o.x0 = rast(o.r, VW - o.r); o.y = VH + o.r * 1.2; o.vy = -rast(130, 200) * Math.max(.7, VH / 960); }, git(o, dt) { o.y += o.vy * dt; o.x = o.x0 + Math.sin(D.t * 1.4 + o.a) * 16; o.d = Math.sin(D.t * 1.7 + o.a) * .1; if (o.y < -o.r * 1.9) this.gir(o); } },
    meyveler: { // yukarıdan düşer, yerde zıplar durur
      gir(o) { o.x = VW * ((o.i * .618 + .3) % 1 * .86 + .07); o.y = -o.r * 1.5; o.vy = 60; o.z = GY + (VH - GY) * (.06 + .24 * (o.i % 3)); }, git(o, dt) { o.vy += 760 * dt; o.y += o.vy * dt; o.d = Math.sin(D.t * 4 + o.a) * .18; if (o.y > o.z && o.vy > 0) { o.y = o.z; o.vy = -Math.max(o.vy * .5, rast(230, 420)); } }
    },
    sayilar: { // havai fişek gibi yükselir, tepede yavaşlar; dokunulmazsa düşüp yeniden kalkar
      gir(o) { o.x0 = rast(o.r + 8, VW - o.r - 8); o.y = VH + o.r; o.vy = -Math.sqrt(300 * (o.y - rast(UST + 60, Math.max(UST + 90, GY - 300)))); o.iz = 0; }, git(o, dt) { o.vy += 150 * dt; o.y += o.vy * dt; o.x = o.x0 + Math.sin(D.t * 2 + o.a) * 6; o.d = Math.sin(D.t * 2 + o.a) * .08; if (o.vy < -90 && (o.iz -= dt) < 0) { o.iz = .11; sac(o.x, o.y + o.r, rast(-25, 25), 130, { renk: '#ffd21f', r: 7, omur: .5 }); } if (o.vy > 0 && o.y > VH + o.r) this.gir(o); }
    },
    sekiller: { // ekranda kenarlardan seke seke dolaşır
      gir(o) { const s = o.i % 2 ? 1 : -1; o.x = s > 0 ? -o.r : VW + o.r; o.y = rast(UST + o.r, GY - 90); o.vx = s * rast(95, 165); o.vy = rast(70, 130) * (o.i % 4 > 1 ? 1 : -1); }, git(o, dt) { o.x += o.vx * dt; o.y += o.vy * dt; o.d = Math.sin(D.t * 2.4 + o.a) * .2; if (o.x < o.r) o.vx = Math.abs(o.vx); if (o.x > VW - o.r) o.vx = -Math.abs(o.vx); if (o.y < UST + o.r * .5) o.vy = Math.abs(o.vy); if (o.y > GY - 40) o.vy = -Math.abs(o.vy); }
    },
    tasitlar: { // üst üste yollarda sağa doğru geçer, yolun sonundan geri gelir; dokunulan hızlanıp gider
      gir(o) { const n = D.og.length, a = o.r * 2.3, s = Math.max(2, Math.min(5, Math.floor((GY + 20 - UST) / a))), k = o.i % s; o.yol = Math.max(VW + o.r * 2.4, Math.ceil(n / s) * o.r * 3); o.hiz = Math.max(105, VW * .2) * (1 + (k * .618) % 1 * .45); o.x0 = -Math.floor(o.i / s) * o.r * 3 - k % 2 * o.r; o.y0 = UST + a / 2 + k * Math.max(a, (GY + 20 - UST - a) / (s - 1 || 1)); },
      git(o, dt) { if (o.kac) { o.kac += dt; o.x += o.hiz * dt + 1500 * o.kac * dt; o.d = -.1; if (o.x > VW + o.r * 1.6) o.bitti = true; return; } o.x = ((o.x0 + o.hiz * o.t) % o.yol + o.yol) % o.yol - o.r * 1.2; if (o.t * o.hiz + o.x0 < 0) o.x = -o.r * 1.2; o.y = o.y0 + Math.sin(D.t * 5 + o.a) * 3; o.d = Math.sin(D.t * 5 + o.a + 1) * .03; }
    },
    vucut: { gir() { }, git(o) { Object.assign(o, { ...yuva(o.yer, 9), r: o.r }); o.d = Math.sin(D.t * 8 + o.a) * .24; } }
  };
  HAREKETI.sebzeler = HAREKETI.meyveler; HAREKETI.hava = HAREKETI.sekiller;
  // Eller: aynı anda en çok dört el çıkar, çakılanın yerine başka yuvada yenisi gelir
  function ellerCiksin() {
    const dolu = D.og.filter(o => o.yer !== null && !o.bitti); if (D.son !== null || dolu.length > 3 || D.t < (D.elT || GIR)) return; const o = D.og.find(o => o.yer === null); if (!o) return;
    o.yer = kar([...Array(9).keys()].filter(k => k !== D.elSon && !dolu.some(e => e.yer === k)))[0]; o.bek = D.t; D.elT = D.t + .16; D.elSon = o.yer;
  }

  // ---- Saçılan parçalar: id varsa küçük resim, halka ise açılan çember, yoksa kağıt ----
  const sac = (x, y, vx, vy, o) => { if (P.length < 90) P.push({ x, y, vx, vy, t: 0, a: rast(0, 6), g: 500, r: 10, omur: .8, ...o }); };
  const halka = (x, y, n, hiz, o, bas = 0) => { for (let i = 0; i < n; i++) { const a = bas + i / n * Math.PI * 2; sac(x, y, Math.cos(a) * hiz, Math.sin(a) * hiz, typeof o === 'function' ? o(i) : o); } };

  // ---- Dokunma ----
  const gorunen = o => !o.bitti && o.dok === undefined && !o.uc && !o.kac && D.t >= o.bek && o.x > -o.r * .3 && o.x < VW + o.r * .3 && o.y > -o.r * .3 && o.y < VH + o.r * .3;
  function dokun(x, y) {
    if (!D || D.son !== null || D.t < GIR) return; let en = null; for (const o of D.og) if (gorunen(o)) { const u = Math.hypot(x - o.x, y - o.y) - o.r; if (u < 20 && (!en || u < en.u)) en = { u, o }; }
    if (!en) return halka(x, y, 5, 90, { renk: '#fff', r: 6, omur: .35, g: 0 }); D.bos = 0; D.gosterdi = false; vur(en.o);
  }
  function siradaki() { const o = D && D.son === null && hedef(); if (o) { D.bos = 0; vur(o); } } // klavyeyle oynayan için
  const hedef = () => D.og.filter(o => gorunen(o) && o.y > UST && o.y < VH - o.r).sort((a, b) => Math.hypot(a.x - VW / 2, a.y - VH * .55) - Math.hypot(b.x - VW / 2, b.y - VH * .55))[0];
  function vur(o, sessiz) {
    const { x, y, r } = o, id = o.id; D.say++; if (!sessiz) Ses.mama(D.say); const de = () => { const s = soz(o); if (!sessiz && s.some(k => SES[k])) Ses.soyle(s); };
    if (D.T.yuva) { o.dok = D.t; de(); if (D.ad === 'hayvanlar') { Ses.zip(true); halka(x, y, 6, 190, { id: 'kalp', r: 15, omur: .9, g: 120 }, -Math.PI / 2); } else { if (D.ad === 'duygular') { if (!sessiz) Ses.zil([0, 2, 4, 7, 9][D.say % 5]); } else Ses.zip(); halka(x, y, 8, 200, i => ({ renk: KONF[i % 6], omur: .7 })); } return; }
    if (yedir()) { o.uc = { t: 0, x, y }; return Ses.zip(); } // ağza varınca yenir (adim)
    if (D.ad === 'tasitlar') { o.kac = .01; if (['araba', 'otobus', 'tren'].includes(id)) Ses.korna(); else Ses.zip(); if (!Ses.konusuyor) de(); return halka(x - r * .7, y + r * .4, 7, 130, { renk: '#fff', r: 13, omur: .6, g: -60 }); }
    o.bitti = true; halka(x, y, 1, 0, { halka: r, renk: '#fff', omur: .28 });
    if (D.ad === 'balon') { Ses.patla(); halka(x, y, 9, 250, i => ({ renk: BALON[id][i % 2], r: 13, omur: .75 }), o.a); }
    else if (D.ad === 'sayilar') { Ses.patla(); de(); halka(x, y, +id, +id < 3 ? 130 : 215, { id: 'yildiz', r: 21, omur: 1.25, g: 90 }, -Math.PI / 2); }
    else if (D.ad === 'sekiller') { Ses.patla(); if (!Ses.konusuyor) de(); halka(x, y, 7, 240, { id, r: 17, omur: .95, g: 420 }, o.a); }
    else if (D.ad === 'hava') { Ses.patla(); halka(x, y, 7, 230, { id: HAVA[id], r: 18, omur: 1.05, g: id === 'gunesli' ? 60 : 380 }, o.a); }
    else { Ses.sak(); halka(x, y, 10, 330, i => ({ renk: i % 2 ? '#ffd21f' : '#fff', r: 12, omur: .4, g: 0 })); }
  }
  // Son sevinç: kalanlar art arda patlar ya da hep birlikte zıplar, yukarıdan kağıtlar yağar
  function bitir() {
    D.son = 0; D.kalan = D.T.yuva ? D.og.filter(o => o.dok === undefined) : D.og.filter(gorunen); for (const o of D.og) if (!D.T.yuva && !o.uc && !o.kac && !D.kalan.includes(o)) o.bitti = true;
    banner('Yaşasın, kazandın!'); Ses.kutla(); Ses.soyle(SES.kut_son ? 'kut_son' : 'harika', null, true); konfeti(O.x, -190, 50); for (let i = 0; i < 34; i++) sac(rast(0, VW), rast(-260, -10), rast(-40, 40), rast(60, 200), { renk: KONF[i % 6], r: 11, omur: rast(1.6, 2.4), g: 130 });
    sozBitince(SON, () => { const f = D.bitince; D = null; P = []; banner(''); f(); });
  }

  function adim(dt) {
    if (!D) return; D.t += dt; for (const p of P) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; } P = P.filter(p => p.t < p.omur); if (D.ad === 'vucut') ellerCiksin();
    const n = D.og.length; for (const o of D.og) {
      if (o.bitti || D.t < o.bek || D.ad === 'vucut' && o.yer === null) continue; o.t += dt;
      if (o.uc) { o.uc.t += dt / .42; const u = Math.min(1, o.uc.t), a = agiz(); o.x = o.uc.x + (a.x - o.uc.x) * u; o.y = o.uc.y + (a.y - o.uc.y) * u - Math.sin(u * Math.PI) * 90; if (u === 1) { o.bitti = true; if (!(D.t - D.ye < .25)) Ses.ham(); D.ye = D.t; halka(a.x, a.y, 6, 150, { renk: MEYVE[o.id] || '#ff8fb0', r: 9, omur: .5 }); } continue; }
      if (D.T.yuva) { Object.assign(o, yuva(o.i, n)); continue; }
      const H = HAREKETI[D.ad]; if (!o.var) { o.var = true; H.gir(o); } H.git(o, dt);
    }
    if (D.son !== null) { D.son += dt; if (D.kalan.length && (D.kalanT = (D.kalanT || 0) - dt) < 0) { D.kalanT = D.T.yuva ? .05 : .07; const o = D.kalan.shift(); if (D.T.yuva) o.dok = D.t; else if (!o.bitti && !o.uc && !o.kac) vur(o, true); } return; }
    if (D.t < GIR) return; D.bos = !D.say && Ses.konusuyor ? 0 : D.bos + dt; // yönerge okunurken beklemek sayılmaz
    if (D.bos > 4.4 && !D.gosterdi && !D.say) { const o = hedef(); if (o) { D.gosterdi = true; vur(o); } } // hiç dokunmayana Zıpmır bir tanesini kendisi gösterir
    const tamam = D.og.every(o => o.bitti || o.dok !== undefined && D.t - o.dok > 1); if (tamam && !(D.T.yuva && Ses.konusuyor) || D.t > GIR + D.sonSn || D.bos > D.bosSn) bitir();
  }
  const MEYVE = { elma: '#ff4b4b', muz: '#ffd92e', cilek: '#ff4766', karpuz: '#ff6b7d', uzum: '#9d5be6', havuc: '#ff9a2e', domates: '#ff4b4b', misir: '#ffd92e', patlican: '#7b45b8', biber: '#4fb848', bezelye: '#8fd14f' };
  const yedir = () => D?.ad === 'meyveler' || D?.ad === 'sebzeler';
  // Zıpmır yiyeceği beklerken ağzını açar, yerken çiğner
  function durus(p) { if (!yedir() || D.son !== null) return p; const c = D.t - (D.ye ?? -9); return { ...p, mouth: D.og.some(o => o.uc && !o.bitti) || c < .7 && Math.sin(c * 26) > 0 ? 'acik' : 'gulus' }; }

  // ---- Çizim: her nesne hazır resimden basılır (kalipAl), büyüyüp dönerken yeni resim yapılmaz ----
  function ciz(g) {
    if (!D) return; const o2 = kalipOlcek(g), bas = (id, r, kx = 1, ky = kx) => { const c = kalipAl(id, r, o2), b = c.width / o2; g.drawImage(c, -b / 2 * kx, -b / 2 * ky, b * kx, b * ky); };
    const R = D.T.yuva ? yuva(0, D.og.length).r : D.og[0].r, B = id => BALON[id] ? -R * .14 : 0; if (D.isi.length) kalipAl(D.isi.shift(), R, o2); // nesneler girmeden önce resimleri birer birer hazırlanır
    for (const o of D.og) {
      if (o.bitti || D.t < o.bek || o.x === undefined) continue; g.save();
      if (D.T.yuva) yuvadaCiz(g, o, bas, R);
      else { const k = o.uc ? 1 - .55 * Math.min(1, o.uc.t) : D.ad === 'vucut' ? geri(Math.min(1, o.t * 4)) : 1; g.translate(o.x, o.y + B(o.id)); g.rotate(o.uc ? o.uc.t * 5 : o.d || 0); bas(o.id, R, k); } g.restore();
    }
    for (const p of P) {
      const k = 1 - p.t / p.omur; g.save(); g.translate(p.x, p.y); g.globalAlpha = Math.min(1, k * 2.5);
      if (p.halka) { g.strokeStyle = p.renk; g.lineWidth = 9 * k; g.beginPath(); g.arc(0, 0, p.halka * (1.5 - k * .5), 0, 7); g.stroke(); }
      else if (p.id) { g.rotate(Math.sin(p.t * 6 + p.a) * .3); bas(p.id, R, p.r / R); } // yüzü olan küçük resimler baş aşağı dönmez
      else { g.rotate(p.a + p.t * 5); g.fillStyle = p.renk; const h = p.r * Math.abs(Math.cos(p.t * 9 + p.a)) + 2; g.fillRect(-p.r / 2, -h / 2, p.r, h * 1.3); } g.restore();
    }
    if (D.bos > 2.4 && D.son === null && !D.say) { const o = hedef(); if (o) { const b = Math.abs(Math.sin(D.bos * 5)); g.save(); g.translate(o.x + 4, o.y + 14 + b * 16); g.scale(1.15 - b * .1, 1.15 - b * .1); g.translate(-38, -8); g.lineJoin = 'round'; g.lineWidth = 5; g.strokeStyle = '#7b4fd6'; g.stroke(EL); g.fillStyle = '#fff'; g.fill(EL); g.restore(); } }
  }
  function yuvadaCiz(g, o, bas, r) {
    const t = D.t, u = Math.min(1, o.t / .7), e = geri(u), v = o.dok === undefined ? -1 : Math.min(1, (t - o.dok) / .65), hay = D.ad === 'hayvanlar', mutlu = v >= 0, zip = mutlu ? (v < 1 ? Math.sin(v * Math.PI) * r * 1.1 : Math.abs(Math.sin(t * 6 + o.a)) * r * .22) : 0, y0 = Math.sin(t * 2 + o.a) * 4;
    g.translate(o.x + (hay ? (1 - yumusa(u)) * (o.i % 2 ? 1 : -1) * VW : 0), o.y + (hay ? 0 : (e - 1) * GY) + y0);
    if (hay) bulutBas(g, 0, r * 1.02, r / 58, ['#ffffff', '#dfe6fb']); else { g.fillStyle = mutlu ? 'rgba(255,240,180,.92)' : 'rgba(255,255,255,.82)'; g.beginPath(); g.arc(0, 0, r * 1.34, 0, 7); g.fill(); }
    g.translate(0, -zip); g.rotate(hay && v >= 0 && v < 1 ? yumusa(v) * Math.PI * 2 : Math.sin(t * (mutlu ? 6 : 2.6) + o.a) * (mutlu ? .13 : .07));
    const don = !hay && mutlu, id = don && v > .5 ? donus(o.id) : o.id; bas(id, r, don && v < 1 ? Math.max(.05, Math.abs(Math.cos(v * Math.PI))) : 1, 1); if (hay && mutlu) { g.translate(0, -r * 1.12); g.rotate(-.08); bas('partiSapka', r, .5); }
  }
  return { baslat, dokun, siradaki, adim, ciz, durus, get suren() { return D; } };
})();
