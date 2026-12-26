// Ses: konuşma, müzik ve efektler. Zıpmır her cihazda aynı kayıtlı sesle (ses.mp3) konuşur.
const Ses = (() => {
  let ac, ana, muzikG, konusG, calan = null, sira = 0, zaman = null, dunya = 0, adim = 0, sonraki = 0;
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
    let p = bellek.get(k); bellek.delete(k); if (!p) { p = parcaCoz(k); p.catch(() => bellek.delete(k)); } bellek.set(k, p); if (bellek.size > 40) bellek.delete(bellek.keys().next().value); return p;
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
      muzikG = ac.createGain(); muzikG.gain.value = .32; muzikG.connect(ana); konusG = ac.createGain(); konusG.gain.value = 1.15; konusG.connect(ana);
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
    const E = EZGI[dunya], H = n => 440 * 2 ** ((n - 69) / 12);
    while (sonraki < ac.currentTime + .2) {
      const i = adim % 32, m = E.m[i], b = E.b[i >> 2];
      if (m !== N) { nota(H(E.kok + 12 + m), sonraki, .42, 'sine', .3); nota(H(E.kok + 24 + m), sonraki, .12, 'sine', .1); }
      if (i % 4 === 0) nota(H(E.kok - 24 + b), sonraki, .4, 'triangle', .42); if (i % 4 === 2) for (const k of [0, 4, 7]) nota(H(E.kok + ((b + k) % 12)), sonraki, .14, 'triangle', .07);
      if (i % 2) gurultu(sonraki, .04, .16, 7000, muzikG); adim++; sonraki += E.hiz;
    }
  }
  const ef = f => (...a) => { if (ac && acik && ac.state === 'running') f(ac.currentTime, ...a); };
  // Sözler birbirine karışmasın: iki söz arasında ARA, hayvan sesinin önünde ve ardında HAYVAN_ARA kadar susulur. SON: dizi bittikten sonra (milisaniye)
  const ARA = 250, HAYVAN_ARA = 450, SON = k => hayvan(k) ? 300 : 120, hayvan = k => !!k?.startsWith('hs_'), ara = (a, b) => hayvan(a) || hayvan(b) ? HAYVAN_ARA : ARA;
  let soz = null, bekleyen = null; // soz: şimdi okunan dizi ve kaçıncı parçada olduğu. bekleyen: o bitince okunacak olan; yalnızca en son istenen bekler
  // Nesnenin adı ve hayvanın sesi yarıda kesilmez. Ötekiler (soru, yönerge) çocuk cevap verince kesilebilir
  const kesilmez = () => soz && soz.dizi.slice(soz.i).some(k => /^(ad|hs)_/.test(k));
  const susun = () => { sira++; soz = bekleyen = null; try { calan?.stop(); } catch { } calan = null; if (muzikG) muzikG.gain.setTargetAtTime(.32, ac.currentTime, .15); };
  // anahtarlar sırayla okunur, bitince sonra() çağrılır. bekle: okunan ne olursa olsun bitmesi beklenir (çocuğun dokunuşuyla değil, oyunun akışıyla gelen sözler)
  function soyle(anahtarlar, sonra, bekle) {
    const dizi = [].concat(anahtarlar).filter(k => SES[k]);
    if (kesilmez() || bekle && soz) { if (!sonra && dizi.join() === soz.dizi.join()) bekleyen = null; else { bekleyen = [dizi, sonra]; if (ac && dizi[0]) parca(dizi[0]).catch(() => { }); } return; } // aynı söz okunurken yeniden istenirse baştan başlamaz
    susun(); const no = sira; soz = { dizi, i: 0 };
    if (ac) muzikG.gain.setTargetAtTime(.11, ac.currentTime, .05);
    const siradaki = () => { const b = bekleyen; soz = bekleyen = null; soyle(...b); };
    const bit = () => { if (no !== sira) return; if (bekleyen) return setTimeout(() => { if (no === sira) { siradaki(); sonra?.(); } }, ARA - SON(dizi.at(-1))); soz = null; if (ac) muzikG.gain.setTargetAtTime(.32, ac.currentTime, .3); sonra?.(); };
    const oku = i => {
      if (no !== sira) return; if (i >= dizi.length) return bit(); soz.i = i; if (bekleyen && !kesilmez()) return siradaki();
      const s = SES[dizi[i]][1], sonraki = i + 1 < dizi.length ? ara(dizi[i], dizi[i + 1]) : SON(dizi[i]); let basladi = false, bitti = false;
      const sus = ms => setTimeout(() => { if (!bitti) { bitti = true; oku(i + 1); } }, ms); if (!acik) return sus(Math.min(900, s * 600)); if (!ac) return sus(s * 1000 + sonraki);
      const baslat = p => {
        if (no !== sira || basladi) return; basladi = true; if (!p || !acik) return sus(s * 1000 + sonraki);
        calan = ac.createBufferSource(); calan.buffer = p[0]; calan.connect(konusG); calan.onended = () => sus(sonraki - KUYRUK * 1000); calan.start(0, p[1], s + KUYRUK);
        sus(s * 1000 + sonraki + 1500); // iPhone sesi geç başlatabilir: süre saatten değil, sesin gerçekten bitmesinden sayılır. Bitiş haberi hiç gelmezse oyun yine de sürer
      };
      parca(dizi[i]).then(baslat, () => baslat()); setTimeout(baslat, BEKLE); if (dizi[i + 1]) parca(dizi[i + 1]).catch(() => { }); // sıradaki cümle şimdiden çözülür, ara gereğinden uzun olmaz
    };
    oku(0);
  }
  // Dizinin aralarıyla birlikte kaç saniye sürdüğü
  const sure = dizi => { const L = dizi.filter(k => SES[k]); return L.reduce((t, k, i) => t + SES[k][1] + (i ? ara(L[i - 1], k) / 1000 : 0), 0); };
  return {
    basla, soyle, susun, sure, get konusuyor() { return !!soz; }, dunya: d => { if (d !== dunya) { dunya = d; adim = 0; } },
    get acik() { return acik; }, ac(v) { acik = v; if (ana) ana.gain.value = v ? 1 : 0; if (!v) susun(); },
    muzik(v) { muzikAcik = v; }, beklet(v) { if (!ac) return; if (v) { susun(); ac.suspend().catch(() => { }); } else ac.resume().catch(() => { }); },
    zip: ef((t, iki) => nota(iki ? 480 : 340, t, .18, 'square', .07, ana, iki ? 980 : 720)),
    mama: ef((t, n) => { const f = 660 * 2 ** ([0, 2, 4, 7, 9, 12][n % 6] / 12); nota(f, t, .16, 'sine', .22, ana); nota(f * 2, t + .05, .14, 'sine', .1, ana); }),
    nesne: ef(t => [0, 4, 7, 12].forEach((k, i) => nota(523 * 2 ** (k / 12), t + i * .06, .28, 'sine', .22, ana))),
    boncuk: ef(t => [0, 7, 12, 16, 19].forEach((k, i) => nota(587 * 2 ** (k / 12), t + i * .07, .45, 'triangle', .2, ana))),
    carp: ef(t => { nota(300, t, .2, 'square', .07, ana, 110); gurultu(t, .1, .4, 500); }), yayli: ef(t => nota(180, t, .4, 'triangle', .3, ana, 900)),
    su: ef(t => { gurultu(t, .4, .7, 1100); nota(700, t + .05, .16, 'sine', .14, ana, 260); }), kon: ef(t => gurultu(t, .05, .18, 350)),
    yanlis: ef(t => { nota(300, t, .16, 'sine', .22, ana); nota(240, t + .15, .26, 'sine', .22, ana); }),
    kutla: ef(t => [0, 4, 7, 12, 7, 12, 16].forEach((k, i) => { nota(523 * 2 ** (k / 12), t + i * .11, .4, 'triangle', .22, ana); nota(261 * 2 ** (k / 12), t + i * .11, .3, 'sine', .14, ana); })),
    miyav: ef(t => { const o = ac.createOscillator(), q = ac.createBiquadFilter(), k = ac.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(520, t); o.frequency.linearRampToValueAtTime(820, t + .14); o.frequency.linearRampToValueAtTime(560, t + .5); q.type = 'bandpass'; q.Q.value = 3; q.frequency.setValueAtTime(900, t); q.frequency.linearRampToValueAtTime(2100, t + .16); q.frequency.linearRampToValueAtTime(800, t + .5); k.gain.setValueAtTime(0, t); k.gain.linearRampToValueAtTime(.3, t + .06); k.gain.linearRampToValueAtTime(0, t + .52); o.connect(q); q.connect(k); k.connect(ana); o.start(t); o.stop(t + .55); })
  };
})();
// Hayvanın kendi sesi varsa anahtarı, yoksa boş dizi: ...hayvanSesi(id) cümlenin ardına eklenir. adSesi: nesnenin adı ve varsa hayvanın sesi
const hayvanSesi = id => SES['hs_' + id] ? ['hs_' + id] : [], adSesi = id => ['ad_' + id, ...hayvanSesi(id)];
