// Ses: konuşma, müzik ve efektler. Zıpmır her cihazda aynı kayıtlı sesle (ses.mp3) konuşur.
const Ses = (() => {
  let ac, ana, muzikBoy = .32, muzikG, konusG, calan = [], sira = 0, zaman = null, dunya = 0, adim = 0, sonraki = 0;
  let acik = true, muzikAcik = true;
  // Konuşma dosyası on dakikadan uzun: tamamı çözülürse 120 MB bellek tutar ve eski telefonu yorar. Bu yüzden sıkışık
  // hali durur, yalnızca söylenecek cümlenin parçası çözülür. İnen kısım hemen kullanılır, dosyanın bitmesi beklenmez.
  const HIZLAR = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], ORNEK = [44100, 48000, 32000], KARE = 1152, GECIKME = 1105; // MP3: kbit/sn, örnek/sn, karedeki örnek, kodlayıcının başa eklediği boşluk
  const KUYRUK = .06; // cümlenin ardından çalınan sessiz pay (saniye)
  const BEKLE = 4000; // cümlenin parçası inmediyse en çok bu kadar beklenir (milisaniye), sonra sessiz geçilir
  const dosyalar = [indir('ses.mp3'), indir('hayvan.mp3')]; // SES kaydının dördüncü değeri dosyanın sırası, yoksa 0
  const coz = b => new Promise((o, h) => ac.decodeAudioData(b, o, h));
  function indir(ad) {
    const D = { b: new Uint8Array(1 << 16), n: 0, kare: [], yer: 0, hiz: 0, son: false, bekleyen: [] };
    const ekle = p => { if (D.n + p.length > D.b.length) { const y = new Uint8Array(Math.max(D.n + p.length, D.b.length * 2)); y.set(D.b.subarray(0, D.n)); D.b = y; } D.b.set(p, D.n); D.n += p.length; tara(D); haber(); };
    const haber = () => { D.bekleyen = D.bekleyen.filter(([z, o]) => D.kare.length <= z && !D.son || o()); };
    D.hazir = z => new Promise(o => { D.bekleyen.push([z, o]); haber(); });
    fetch(ad).then(async r => {
      if (!r.ok) throw 0; const boy = +r.headers.get('content-length'); if (boy > D.b.length) D.b = new Uint8Array(boy);
      if (!r.body?.getReader) return ekle(new Uint8Array(await r.arrayBuffer())); for (const R = r.body.getReader(); ;) { const { done, value } = await R.read(); if (done) return; ekle(value); }
    }).catch(() => { }).then(() => { D.son = true; haber(); }); return D;
  }
  // İnen kısımdaki MP3 karelerinin başladığı yerler. İlk kare ses değil, dosyanın bilgisi
  function tara(D) {
    const b = D.b; if (!D.yer && D.n > 10 && b[0] === 73 && b[1] === 68 && b[2] === 51) D.yer = 10 + (b[6] << 21 | b[7] << 14 | b[8] << 7 | b[9]); // baştaki ID3 etiketi
    while (D.yer + 4 <= D.n) {
      const y = D.yer, k = b[y + 2], hiz = ORNEK[k >> 2 & 3], bit = HIZLAR[k >> 4]; if (b[y] !== 255 || (b[y + 1] & 254) !== 250 || !hiz || !bit) { D.yer++; continue; }
      D.hiz = hiz; D.kare.push(y); D.yer = y + Math.floor(144000 * bit / hiz) + (k >> 1 & 1);
    }
  }
  // Bir cümlenin çözülmüş parçası ve içindeki başlangıcı. Son söylenenler saklanır.
  const bellek = new Map();
  function parca(k) {
    let p = bellek.get(k); bellek.delete(k); if (!p) { p = parcaCoz(k); p.then(v => { p.v = v; }, () => bellek.delete(k)); } bellek.set(k, p); if (bellek.size > 40) bellek.delete(bellek.keys().next().value); return p;
  }
  async function parcaCoz(k) {
    const [t, s, , d = 0] = SES[k], D = dosyalar[d]; await D.hazir(1); if (!D.hiz) throw 0;
    const sn = KARE / D.hiz, yer = t + GECIKME / D.hiz, a = Math.max(0, Math.floor(yer / sn) - 3), z = Math.ceil((yer + s + .1) / sn) + 2; // bir kare öncekilere yaslandığı için üç kare geriden başlanır
    await D.hazir(z + 1); if (!D.kare[a + 1]) throw 0;
    try { return [await coz(D.b.slice(D.kare[a + 1], D.kare[z + 1] ?? D.n).buffer), yer - a * sn]; }
    catch { if (!D.son) throw 0; return [await (D.tum ||= coz(D.b.slice(0, D.n).buffer)), t]; } // tarayıcı parçayı çözemezse dosyanın tamamı
  }
  function basla() {
    if (!ac) {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
      try { navigator.audioSession.type = 'playback'; } catch { } // iPhone sessizdeyken de yönergeler duyulsun
      ac = new A(); ana = ac.createGain(); ana.connect(ac.destination); ana.gain.value = acik ? 1 : 0;
      muzikG = ac.createGain(); muzikG.gain.value = muzikBoy; muzikG.connect(ana); konusG = ac.createGain(); konusG.gain.value = 1.15; konusG.connect(ana);
      zaman = setInterval(cal, 60);
    }
    if (ac.state !== 'running') ac.resume().catch(() => { });
  }
  const nota = (f, t, s, tip, g, hedef = muzikG, kay) => { const o = ac.createOscillator(), k = ac.createGain(); o.type = tip; o.frequency.setValueAtTime(f, t); if (kay) o.frequency.exponentialRampToValueAtTime(kay, t + s); k.gain.setValueAtTime(0, t); k.gain.linearRampToValueAtTime(g, t + .008); k.gain.exponentialRampToValueAtTime(.0008, t + s); o.connect(k); k.connect(hedef); o.start(t); o.stop(t + s + .03); };
  const gurultu = (t, s, g, f, hedef = ana) => { const n = ac.createBufferSource(), b = ac.createBuffer(1, Math.max(1, ac.sampleRate * s), ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2; n.buffer = b; const q = ac.createBiquadFilter(); q.type = 'bandpass'; q.frequency.value = f; q.Q.value = .8; const k = ac.createGain(); k.gain.value = g; n.connect(q); q.connect(k); k.connect(hedef); n.start(t); };
  // Neşeli döngüler: 32 sekizlik, sayı = yarım ses, null = sus
  const N = null, EZGI = [
    { hiz: .19, kok: 60, m: [7, N, 4, 7, 9, N, 7, N, 5, N, 9, 5, 4, N, 2, N, 7, N, 4, 7, 12, N, 9, 7, 5, 4, 2, 4, 0, N, N, N], b: [0, 0, 5, 0, 0, 9, 7, 0] },
    { hiz: .2, kok: 62, m: [4, N, 7, N, 9, 7, 4, N, 2, N, 4, 7, 4, N, N, N, 9, N, 12, 9, 7, N, 4, N, 2, 4, 7, 4, 0, N, N, N], b: [0, 9, 5, 7, 0, 9, 5, 0] },
    { hiz: .21, kok: 65, m: [12, N, 7, N, 9, N, 4, N, 7, 9, 7, 4, 2, N, N, N, 12, N, 14, 12, 9, N, 7, N, 4, 7, 9, 7, 12, N, N, N], b: [0, 9, 5, 7, 0, 9, 7, 0] },
    { hiz: .22, kok: 60, m: [9, N, 7, N, 4, N, 7, 9, 12, N, 9, N, 7, N, N, N, 9, N, 7, N, 4, N, 2, 4, 7, N, 4, 2, 0, N, N, N], b: [9, 5, 0, 7, 9, 5, 7, 0] }, // orman
    { hiz: .2, kok: 62, m: [0, N, 1, 4, 5, N, 4, 1, 4, N, 5, 7, 8, N, 7, N, 8, 7, 5, 4, 5, N, 4, N, 1, 4, 5, 4, 0, N, N, N], b: [0, 0, 5, 5, 0, 5, 0, 0] }, // çöl
    { hiz: .17, kok: 65, m: [7, 9, 12, N, 7, 9, 12, N, 14, 12, 9, 7, 9, N, N, N, 7, 9, 12, N, 16, N, 14, 12, 9, 12, 7, 9, 12, N, N, N], b: [0, 0, 5, 7, 0, 9, 5, 0] }, // şeker diyarı
    { hiz: .25, kok: 60, m: [4, N, 7, N, 11, N, 9, 7, 4, N, N, 2, 4, N, N, N, 5, N, 9, N, 12, N, 11, 9, 7, N, 4, N, 7, N, N, N], b: [0, 0, 9, 9, 5, 5, 7, 0] }, // deniz altı
    { hiz: .21, kok: 57, m: [12, N, N, 7, 9, N, N, 4, 7, N, N, 2, 4, N, N, N, 12, N, 14, 16, 14, N, 9, N, 12, 9, 7, 4, 7, N, N, N], b: [0, 5, 0, 7, 9, 5, 7, 0] } // uzay
  ];
  function cal() {
    if (!ac || ac.state !== 'running' || !muzikAcik || !acik) { sonraki = 0; return; }
    if (sonraki < ac.currentTime) sonraki = ac.currentTime + .05;
    const E = DUNYA[dunya].ezgi || EZGI[dunya], H = n => 440 * 2 ** ((n - 69) / 12);
    while (sonraki < ac.currentTime + .2) {
      const i = adim % 32, m = E.m[i], b = E.b[i >> 2];
      if (m !== N) { nota(H(E.kok + 12 + m), sonraki, .42, 'sine', .3); nota(H(E.kok + 24 + m), sonraki, .12, 'sine', .1); }
      if (i % 4 === 0) nota(H(E.kok - 24 + b), sonraki, .4, 'triangle', .42); if (i % 4 === 2) for (const k of [0, 4, 7]) nota(H(E.kok + ((b + k) % 12)), sonraki, .14, 'triangle', .07);
      if (i % 2) gurultu(sonraki, .04, .16, 7000, muzikG); adim++; sonraki += E.hiz;
    }
  }
  const ef = f => (...a) => { if (ac && acik && ac.state === 'running') f(ac.currentTime, ...a); };
  // Sözler birbirine karışmasın: iki söz arasında ARA, hayvan sesinin önünde ve ardında HAYVAN_ARA kadar susulur. SON: dizi bittikten sonra (saniye)
  const ARA = .25, HAYVAN_ARA = .45, SON = k => hayvan(k) ? .3 : .12, hayvan = k => !!k?.startsWith('hs_'), ara = (a, b) => hayvan(a) || hayvan(b) ? HAYVAN_ARA : ARA;
  const YAKIN = .4; // yeni söz gelince, çalan parça bu kadar saniyede bitecekse bitmesi beklenir; daha uzunsa kısılır ki ses ekrandaki nesnenin gerisinde kalmasın
  let soz = null, bekleyen = null; // soz: şimdi okunan dizi. bekleyen: o bitince okunacak olan, yalnızca en son istenen bekler
  // Çalan parçayı kısar, sıradakileri iptal eder. Çalanın daha kaç saniye duyulacağını döndürür
  function kes() {
    const t = ac?.currentTime; let kalan = 0; calan = calan.filter(c => {
      if (c.son <= t) return false; if (c.bas > t) { c.n.stop(); return false; } if (c.son - t <= YAKIN) { kalan = c.son - t + .1; return true; }
      c.k.gain.setTargetAtTime(0, t, .03); c.n.stop(t + .12); kalan = .1; return false;
    }); return kalan;
  }
  const susun = () => { sira++; soz = bekleyen = null; for (const c of calan) c.n.stop(); calan = []; if (muzikG) muzikG.gain.setTargetAtTime(muzikBoy, ac.currentTime, .15); };
  // anahtarlar sırayla okunur, bitince sonra() çağrılır. bekle: okunan ne olursa olsun bitmesi beklenir (durağa gelince sorulan soru gibi, bir nesneye bağlı olmayan sözler)
  function soyle(anahtarlar, sonra, bekle) {
    const dizi = [].concat(anahtarlar).filter(k => SES[k]);
    if (soz && !sonra && dizi.join() === soz.dizi.join()) bekleyen = null; // aynı söz okunurken yeniden istenirse baştan başlamaz
    else if (soz && bekle) { bekleyen = [dizi, sonra]; hazirla(dizi); } else oku(dizi, sonra, kes());
  }
  // Parçaların hepsi ses kartının saatine göre baştan dizilir: ekran takılsa da ad ile hayvan sesinin arası açılmaz, ses geride kalmaz
  async function oku(dizi, sonra, once) {
    const no = ++sira; let bitti = false; soz = { dizi }; bekleyen = null; if (ac) muzikG.gain.setTargetAtTime(Math.min(.11, muzikBoy), ac.currentTime, .05);
    const bit = () => {
      if (no !== sira || bitti) return; bitti = true; const b = bekleyen; soz = null;
      if (b) oku(b[0], b[1], ARA - SON(dizi.at(-1))); else if (ac) muzikG.gain.setTargetAtTime(muzikBoy, ac.currentTime, .3); sonra?.();
    };
    if (!dizi.length) return bit(); if (!ac || !acik) return setTimeout(bit, dizi.reduce((t, k) => t + (acik ? (SES[k][1] + ARA) * 1000 : Math.min(900, SES[k][1] * 600)), 0));
    const parcalar = dizi.map(k => { const p = parca(k); return p.v || Promise.race([p.catch(() => { }), new Promise(o => setTimeout(o, BEKLE))]); }); let t = ac.currentTime + once, n;
    for (const [i, k] of dizi.entries()) { // çözülmüş söz hemen başlar, karenin çizilmesini beklemez
      const p = parcalar[i].then ? await parcalar[i] : parcalar[i], s = SES[k][1]; if (no !== sira) return; t = Math.max(t, ac.currentTime); n = null;
      if (p) { const g = ac.createGain(); g.connect(konusG); n = ac.createBufferSource(); n.buffer = p[0]; n.connect(g); n.start(t, p[1], s + KUYRUK); calan.push({ n, k: g, bas: t, son: t + s }); }
      t += s + (i + 1 < dizi.length ? ara(k, dizi[i + 1]) : SON(k));
    }
    if (n) n.onended = () => setTimeout(bit, (SON(dizi.at(-1)) - KUYRUK) * 1000); // iPhone sesi geç başlatabilir: bitiş saatten değil, sesin gerçekten bitmesinden anlaşılır. Haberi hiç gelmezse oyun yine de sürer
    setTimeout(bit, (t - ac.currentTime + (n ? 1.5 : 0)) * 1000);
  }
  // Birazdan söylenecekleri şimdiden çözer ki nesne alınınca adı beklemeden duyulsun. Telefonu yormamak için sırayla
  async function hazirla(dizi) { if (ac) for (const k of dizi) if (SES[k]) await parca(k).catch(() => { }); }
  // Dizinin aralarıyla birlikte kaç saniye sürdüğü
  const sure = dizi => { const L = dizi.filter(k => SES[k]); return L.reduce((t, k, i) => t + SES[k][1] + (i ? ara(L[i - 1], k) : 0), 0); };
  return {
    basla, soyle, susun, sure, hazirla, get konusuyor() { return !!soz; }, dunya: d => { if (d !== dunya) { dunya = d; adim = 0; } },
    get acik() { return acik; }, ac(v) { acik = v; if (ana) ana.gain.value = v ? 1 : 0; if (!v) susun(); },
    muzik(v) { muzikAcik = v; }, kis(v) { const y = v ? .04 : .32; if (y === muzikBoy) return; muzikBoy = y; if (ac) muzikG.gain.setTargetAtTime(y, ac.currentTime, .2); }, // kis: zil durağında müzik zillerin önüne geçmesin
    beklet(v) { if (!ac) return; if (v) { susun(); ac.suspend().catch(() => { }); } else ac.resume().catch(() => { }); },
    zip: ef((t, iki) => nota(iki ? 480 : 340, t, .18, 'square', .07, ana, iki ? 980 : 720)),
    mama: ef((t, n) => { const f = 660 * 2 ** ([0, 2, 4, 7, 9, 12][n % 6] / 12); nota(f, t, .16, 'sine', .22, ana); nota(f * 2, t + .05, .14, 'sine', .1, ana); }),
    nesne: ef(t => [0, 4, 7, 12].forEach((k, i) => nota(523 * 2 ** (k / 12), t + i * .06, .28, 'sine', .22, ana))),
    boncuk: ef(t => [0, 7, 12, 16, 19].forEach((k, i) => nota(587 * 2 ** (k / 12), t + i * .07, .45, 'triangle', .2, ana))),
    carp: ef(t => { nota(300, t, .2, 'square', .07, ana, 110); gurultu(t, .1, .4, 500); }), yayli: ef(t => nota(180, t, .4, 'triangle', .3, ana, 900)),
    su: ef(t => { gurultu(t, .4, .7, 1100); nota(700, t + .05, .16, 'sine', .14, ana, 260); }), kon: ef(t => gurultu(t, .05, .18, 350)),
    yanlis: ef(t => { nota(300, t, .16, 'sine', .22, ana); nota(240, t + .15, .26, 'sine', .22, ana); }),
    kutla: ef(t => [0, 4, 7, 12, 7, 12, 16].forEach((k, i) => { nota(523 * 2 ** (k / 12), t + i * .11, .4, 'triangle', .22, ana); nota(261 * 2 ** (k / 12), t + i * .11, .3, 'sine', .14, ana); })),
    // Kutlama: patlayan balon, çakılan el, ısırılan meyve
    patla: ef(t => { gurultu(t, .07, 1.1, 1500); nota(420, t, .09, 'triangle', .3, ana, 90); }), sak: ef(t => { gurultu(t, .05, 1.3, 2300); gurultu(t + .018, .07, .7, 1100); }),
    zil: ef((t, k) => { const f = 523 * 2 ** (k / 12); for (const [n, g, s] of [[1, .3, 1.1], [2, .16, .8], [3.01, .08, .5], [5.4, .04, .25]]) nota(f * n, t, s, 'sine', g, ana); }), korna: ef(t => { for (const i of [0, .17]) { nota(392, t + i, .13, 'square', .06, ana); nota(494, t + i, .13, 'square', .06, ana); } }),
    ham: ef(t => { for (const i of [0, .15, .29]) { gurultu(t + i, .07, .8 - i, 1300); nota(210, t + i, .07, 'triangle', .16, ana, 130); } }),
    miyav: ef(t => { const o = ac.createOscillator(), q = ac.createBiquadFilter(), k = ac.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(520, t); o.frequency.linearRampToValueAtTime(820, t + .14); o.frequency.linearRampToValueAtTime(560, t + .5); q.type = 'bandpass'; q.Q.value = 3; q.frequency.setValueAtTime(900, t); q.frequency.linearRampToValueAtTime(2100, t + .16); q.frequency.linearRampToValueAtTime(800, t + .5); k.gain.setValueAtTime(0, t); k.gain.linearRampToValueAtTime(.3, t + .06); k.gain.linearRampToValueAtTime(0, t + .52); o.connect(q); q.connect(k); k.connect(ana); o.start(t); o.stop(t + .55); })
  };
})();
// Hayvanın kendi sesi varsa anahtarı, yoksa boş dizi: ...hayvanSesi(id) cümlenin ardına eklenir. adSesi: nesnenin adı ve varsa hayvanın sesi
const hayvanSesi = id => SES['hs_' + id] ? ['hs_' + id] : [], adSesi = id => ['ad_' + id, ...hayvanSesi(id)];
