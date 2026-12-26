// Uçuş seviyesi: her dünyanın son durağı. Zıpmır balonlara tutunup uçar, dokundukça yükselir. Engel ve soru yok; yolun sonunda yeni bir arkadaş bekler.
const Ucus = (() => {
  const TAVAN = () => YAN ? 300 : Math.max(200, Math.min(440, GY - 330)); // balonlar ekranın üstüne taşmasın; yatayda kamera yükselir
  function kur(B, secim, uzun) {
    const T = TAVAN(), yer = u => -70 - u * (T - 10); let x = 700; const N = uzun ? 15 : 9, oge = kar([...secim, ...secim, ...secim]).slice(0, N), harfSira = N >> 1, boncuk = [0, 1, 2].map(i => Math.floor(N / 3 * (i + .5))); // u: 0 alçak, 1 yüksek
    B.hiz = Seviye.yas() < 5 ? 215 : 245;
    for (let i = 0; i < N; i++) {
      const a = Math.random(), b = Math.random(), n = 7; for (let j = 0; j < n; j++) { const u = j / (n - 1), k = i % 3 === 2 ? .5 + .5 * Math.sin(u * Math.PI * 2 + a * 6) : a + (b - a) * (.5 - .5 * Math.cos(u * Math.PI)); B.mama.push({ x: x + j * 62, y: yer(k) }); }
      B.nesne.push({ x: x + 560, y: yer(b), i: oge[i % oge.length] }); if (boncuk.includes(i)) B.boncuk.push({ x: x + 200, y: yer(a > .5 ? .1 : .9) }); if (i === harfSira) { const ara = /* önceki nesnenin adı bitsin */ Math.max(200, (Ses.sure(adSesi(B.D.nesne[oge[i % oge.length]][0])) + .3) * B.hiz); B.harf.x = x + 560 + ara; B.harf.y = yer(.35); x += ara; } x += 720;
    }
    B.son = x + 520;
  }
  function fizik(dt) {
    const B = G.B, varis = B.son - 130, son = O.x > varis - 260; O.vx += ((O.x >= varis ? 0 : B.hiz) - O.vx) * Math.min(1, dt * 3); O.x = Math.min(varis, O.x + O.vx * dt); O.faz += O.vx * dt * .02; O.sq *= Math.exp(-dt * 11);
    O.vy = Math.min(son ? 260 : 170, O.vy + 560 * dt); O.y += O.vy * dt; const T = TAVAN(); if (O.y < -T) { O.y = -T; O.vy = Math.max(0, O.vy); }
    if (!son && O.y > -34) { O.y = -34; O.vy = Math.min(O.vy, -40); } if (son && O.y >= 0) { O.y = 0; O.vy = 0; O.yer = true; if (O.x >= varis && G.faz === 'kos') bitir(); } else O.yer = false;
    const H = B.harf; if (!H.al && H.x > O.x - 60 && H.x - O.x < 460) H.y += (O.y - 70 - H.y) * Math.min(1, dt * 3); // kayıp harf balona doğru süzülür, yanından geçilmez
    topla();
  }
  function yuksel() { O.vy = -330; O.sq = -.1; Ses.zip(); for (let i = 0; i < 4; i++) parcaEkle(O.x - 10 + i * 8, O.y, (i - 2) * 30, 90, 'rgba(255,255,255,.9)', 6, .45); }
  const durus = t => ({ turn: .35, rot: Math.sin(t * 2.2) * .05, fl: [-13 + Math.sin(t * 4) * 6, -3], fr: [13 + Math.sin(t * 4 + 1.6) * 6, -6], hl: [-7, -104], hrr: [7, -104], kolYay: 66, tail: t * 4, eye: Math.sin(t * .8) > .5 ? 'mutlu' : 'acik', mouth: 'acik' });
  // Elden çıkan üç balon; karakterden önce çizilir
  function balonCiz(g, x, y, boy, t, renk) {
    g.save(); g.translate(x, y - 158 * boy); g.scale(boy, boy); g.rotate(Math.sin(t * 1.7 + x * .002) * .06); renk.forEach((r, i) => { const u = (i - 1) * 34, v = -74 - (i === 1 ? 26 : 0); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, 6); g.quadraticCurveTo(u * .3, v * .5, u, v + 34); g.stroke(); g.save(); g.translate(u, v); g.rotate(u * .006); esyaKalip(g, r, 25); g.restore(); }); g.restore();
  }
  // Yolun sonunda bekleyen arkadaş
  function arkadasCiz(g, B, t) { const x = B.son + 34, z = Math.abs(Math.sin(t * 4)) * (G.faz === 'bitis' ? 26 : 9); g.fillStyle = 'rgba(40,20,60,.2)'; g.beginPath(); g.ellipse(x, 3, 44, 8, 0, 0, 7); g.fill(); g.save(); g.translate(x, -50 - z); esyaKalip(g, ARKADAS[B.d][0], 48); g.restore(); }
  return { kur, fizik, yuksel, durus, balonCiz, arkadasCiz, TAVAN };
})();
