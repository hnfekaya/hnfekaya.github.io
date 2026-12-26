// Zıpmır: oyunun ana karakteri. Tek çizim fonksiyonu, tek duruş nesnesi.
// Ayaklar (0,0) noktasında, yukarısı eksi y. Boyu yaklaşık 150 birim.
const RENK = {
  cizgi: '#3b2545', tuy: '#fffaf3', golge: '#e6d8ec', turuncu: '#ffffff', koyuTuruncu: '#efe6f2',
  pembe: '#ff9aa6', tisort: '#ff4f4a', tisortKoyu: '#d5313f', sort: '#fffaf3', sortKoyu: '#e6d8ec', mavi: '#1fa2ff', sari: '#ffb700', boncuk: '#1558d6'
};
const DURUS = {
  turn: 0,            // 0 karşıya bakar, 1 sağa bakar
  rot: 0, sx: 1, sy: 1,
  hip: 0, hipx: 0, sh: 0,        // kalça yüksekliği (artı = çömelme), kalça ve göğüs kayması
  hx: 0, hy: 0, hr: 0,           // kafa
  hl: [-27, 27], hrr: [27, 27],  // eller (göğse göre)
  fl: [-13, 0], fr: [13, 0],     // ayaklar
  tail: 0, tailUp: 0,
  eye: 'acik', mouth: 'gulus', look: [0, 0], ear: 0, armsFront: false, ring: false, kolYay: 0, kolOnu: 0, tut: null, yon: 1, kay: 0
};

function zipmirCiz(g, poz) {
  const p = { ...DURUS, ...poz }, T = p.turn, O = 3.6;
  g.save();
  g.lineCap = g.lineJoin = 'round';
  g.translate(p.kay, 0); g.rotate(p.rot); g.scale(p.sx * p.yon, p.sy);
  const H = [p.hipx, -25 + p.hip], C = [p.hipx + p.sh, -56 + p.hip];

  const uzuv = (a, b, w, renk, dis, kol) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
    const k = Math.max(0, (kol ? 46 : 30) - d) * .75 + (kol ? p.kolYay : 0);
    const q = [(a[0] + b[0]) / 2 + dis[0] * k, (a[1] + b[1]) / 2 + dis[1] * k];
    const yol = () => { g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(...q, ...b); };
    yol(); g.strokeStyle = RENK.cizgi; g.lineWidth = w + O * 2; g.stroke();
    yol(); g.strokeStyle = renk; g.lineWidth = w; g.stroke();
    return q;
  };
  const oval = (x, y, rx, ry, renk, r = 0, cizgi = true) => {
    g.beginPath(); g.ellipse(x, y, rx, ry, r, 0, 7);
    if (cizgi) { g.strokeStyle = RENK.cizgi; g.lineWidth = O * 2; g.stroke(); }
    g.fillStyle = renk; g.fill();
  };

  // Kuyruk: kabarık, halkalı
  {
    const pts = []; let x = H[0] - 8 - T * 10, y = H[1] + 2, a = Math.PI * (1.02 + .1 * p.tailUp);
    for (let i = 0; i < 24; i++) {
      pts.push([x, y, 7 + 8.5 * Math.sin(Math.min(1, i / 17) * Math.PI * .62) - (i > 19 ? (i - 19) * 1.5 : 0)]);
      a += .098 + Math.sin(p.tail + i * .16) * .045 + p.tailUp * .02;
      x += Math.cos(a) * 4.6; y += Math.sin(a) * 4.6;
    }
    const ciz = (ek, renk) => pts.forEach((q, i) => { g.beginPath(); g.arc(q[0], q[1], q[2] + ek, 0, 7); g.fillStyle = renk(i); g.fill(); });
    ciz(O, () => RENK.cizgi);
    ciz(0, i => i < 4 ? RENK.tuy : (Math.floor(i / 4) % 2 ? RENK.turuncu : RENK.koyuTuruncu));
  }

  // Bacaklar
  const bacak = (s, f) => {
    const a = [H[0] + s * 11 * (1 - .5 * T), H[1] + 2];
    uzuv(a, [f[0], f[1] - 7], 15, RENK.tuy, T > .5 ? [1, -.2] : [s, -.1]);
    oval(f[0] + T * 5 + s * 2 * (1 - T), f[1] - 6.5, 12.5, 7.5, RENK.tuy, p.fr_rot || 0);
    g.beginPath(); g.strokeStyle = RENK.cizgi; g.lineWidth = 2;
    for (const u of [-3, 3]) { g.moveTo(f[0] + T * 9 + s * 2 * (1 - T) + u, f[1] - 4); g.lineTo(f[0] + T * 9 + s * 2 * (1 - T) + u, f[1] - 1); }
    g.stroke();
  };
  const simit = on => {
    g.save(); g.beginPath();
    if (on) g.rect(-80, H[1] - 6, 160, 60); else g.rect(-80, H[1] - 60, 160, 54);
    g.clip();
    const ex = () => { g.beginPath(); g.ellipse(H[0], H[1] - 6, 38, 14, 0, 0, 7); };
    ex(); g.strokeStyle = RENK.cizgi; g.lineWidth = 27; g.stroke();
    ex(); g.strokeStyle = '#fff'; g.lineWidth = 20; g.stroke();
    ex(); g.strokeStyle = '#ffcf33'; g.setLineDash([22, 22]); g.lineCap = 'butt'; g.stroke();
    g.restore();
  };
  if (p.ring) simit(false);
  bacak(-1, p.fl); bacak(1, p.fr);

  // Kollar
  const kol = (s, h) => {
    const a = [C[0] + s * 14 * (1 - .55 * T), C[1] + 7], b = [C[0] + h[0], C[1] + h[1]];
    const dis = T > .5 ? [-1, .3] : [s, .25];
    const q = uzuv(a, b, 14, RENK.tuy, dis, true);
    const m = [a[0] * .36 + q[0] * .48 + b[0] * .16, a[1] * .36 + q[1] * .48 + b[1] * .16];
    g.beginPath(); g.moveTo(...a); g.quadraticCurveTo((a[0] + q[0]) / 2, (a[1] + q[1]) / 2, ...m);
    g.lineCap = 'butt'; g.strokeStyle = s < 0 && T > .5 ? RENK.tisortKoyu : RENK.tisort; g.lineWidth = 16; g.stroke(); g.lineCap = 'round';
    g.beginPath(); g.arc(a[0], a[1], 8, 0, 7); g.fillStyle = g.strokeStyle; g.fill();
    oval(b[0], b[1], 9, 9, RENK.tuy);
  };
  if (T > .5) kol(-1, p.hl);
  // Gövde
  uzuv(H, C, 38, RENK.sort, [0, 0]);
  {
    const u = .22, a = [H[0] + (C[0] - H[0]) * u, H[1] + (C[1] - H[1]) * u];
    g.save();
    g.beginPath(); g.moveTo(...H); g.lineTo(...C); g.lineWidth = 38; g.strokeStyle = RENK.tisort;
    g.beginPath(); g.moveTo(...a); g.lineTo(...C); g.lineCap = 'butt'; g.stroke();
    g.beginPath(); g.arc(C[0], C[1], 19, 0, 7); g.fillStyle = RENK.tisort; g.fill();
    // gövde gölgesi, ışık sağ üstten
    g.beginPath(); g.moveTo(a[0] - 14, a[1]); g.lineTo(C[0] - 14, C[1]); g.strokeStyle = RENK.tisortKoyu; g.lineWidth = 10; g.stroke();
    g.beginPath(); g.moveTo(a[0] - 19, a[1]); g.quadraticCurveTo(a[0], a[1] + 5, a[0] + 19, a[1]); g.strokeStyle = RENK.cizgi; g.lineWidth = 3; g.stroke();
    g.restore();
  }
  if (p.ring) simit(true);
  const boncuk = () => {
    const x = C[0] + T * 8, y = C[1] + 13;
    oval(x, y, 7, 7, RENK.boncuk); oval(x, y, 4.6, 4.6, '#fff', 0, false); oval(x, y, 3, 3, '#58c4ff', 0, false); oval(x, y, 1.5, 1.5, '#1a1330', 0, false);
  };
  if (!p.armsFront) { if (T <= .5) kol(-1, p.hl); kol(1, p.hrr); }
  boncuk();

  // Kafa
  g.save();
  g.translate(C[0] + p.sh * .5 + p.hx + T * 5, C[1] - 38 + p.hy); g.rotate(p.hr + p.sh * .008);
  const kulak = s => {
    const k = s * (1 - T * .08), e = p.ear * s * 5;
    const yol = (i) => {
      g.beginPath();
      g.moveTo(k * (43 - i), -12 - i * .4);
      g.quadraticCurveTo(k * (47 - i) + e, -44, k * (39 - i * .5) + e, -60 + i * 1.5);
      g.quadraticCurveTo(k * 24 + e, -54 + i, k * (9 + i), -32 - i * .2); g.closePath();
    };
    yol(0); g.strokeStyle = RENK.cizgi; g.lineWidth = O * 2; g.stroke(); g.fillStyle = RENK.turuncu; g.fill();
    yol(8); g.fillStyle = RENK.pembe; g.fill();
  };
  kulak(-1); kulak(1);
  const kafa = () => {
    g.beginPath(); g.moveTo(0, -38);
    g.bezierCurveTo(29, -40, 48, -24, 48, 0);
    g.lineTo(56, 9); g.quadraticCurveTo(50, 11, 47, 12); g.lineTo(51, 21); g.quadraticCurveTo(43, 22, 39, 24);
    g.bezierCurveTo(28, 36, 12, 38, 0, 38);
    g.bezierCurveTo(-12, 38, -28, 36, -39, 24);
    g.quadraticCurveTo(-43, 22, -51, 21); g.lineTo(-47, 12); g.quadraticCurveTo(-50, 11, -56, 9); g.lineTo(-48, 0);
    g.bezierCurveTo(-48, -24, -29, -40, 0, -38); g.closePath();
  };
  kafa(); g.strokeStyle = RENK.cizgi; g.lineWidth = O * 2; g.stroke(); g.fillStyle = RENK.golge; g.fill();
  g.save(); kafa(); g.clip();
  g.beginPath(); g.ellipse(7, -7, 55, 41, -.12, 0, 7); g.fillStyle = RENK.tuy; g.fill();
  // Van kedisi deseni: kulak altında iki turuncu leke, ortada beyaz yol
  g.fillStyle = RENK.turuncu;
  g.beginPath(); g.ellipse(-31 + T * 7, -33, 25, 21, .5, 0, 7); g.fill();
  g.beginPath(); g.ellipse(31 + T * 7, -33, 25, 21, -.5, 0, 7); g.fill();
  g.restore();

  // Yüz
  const F = T * 11, lx = p.look[0] * 2.5, ly = p.look[1] * 2.5;
  g.fillStyle = 'rgba(255,140,150,.6)';
  for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 33 + F * .7, 16, 7.5, 4.8, 0, 0, 7); g.fill(); }
  g.strokeStyle = RENK.cizgi; g.lineWidth = 1.8;
  for (const s of [-1, 1]) for (const v of [0, 1]) { g.beginPath(); g.moveTo(s * 43 + F * .4, 12 + v * 7); g.quadraticCurveTo(s * 54 + F * .3, 10 + v * 8, s * 64 + F * .3, 11 + v * 11); g.stroke(); }
  const goz = s => {
    const x = s * 19.5 + F, y = 0, rx = 11.5 * (s < 0 ? 1 - T * .12 : 1), ry = 14;
    g.lineWidth = 4.2; g.strokeStyle = RENK.cizgi;
    if (p.eye === 'mutlu') { g.beginPath(); g.arc(x, y + 5, 9.5, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); return; }
    if (p.eye === 'kapali') { g.beginPath(); g.arc(x, y - 3, 9.5, Math.PI * .12, Math.PI * .88); g.stroke(); return; }
    if (p.eye === 'carpi') { g.beginPath(); g.moveTo(x - s * 7, y - 7); g.lineTo(x + s * -7 + s * 14 * .0 + s * 13, y); g.lineTo(x - s * 7, y + 7); g.stroke(); return; }
    const b = p.eye === 'saskin' ? 1.14 : 1;
    g.beginPath(); g.ellipse(x, y, rx * b, ry * b, 0, 0, 7); g.fillStyle = s < 0 ? RENK.mavi : RENK.sari; g.fill(); g.lineWidth = 3.4; g.stroke();
    g.save(); g.clip();
    g.beginPath(); g.ellipse(x, y + 11, rx, 9, 0, 0, 7); g.fillStyle = s < 0 ? '#7fdcff' : '#ffe27a'; g.fill();
    g.beginPath(); g.ellipse(x + lx + T * 1.5, y + ly, p.eye === 'saskin' ? 4.6 : 6.6, p.eye === 'saskin' ? 7 : 9.6, 0, 0, 7); g.fillStyle = '#22132e'; g.fill();
    g.restore();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 3.6 + lx * .5, y - 5.2, 3.7, 0, 7); g.fill(); g.beginPath(); g.arc(x - 3.6 + lx * .5, y + 5, 1.8, 0, 7); g.fill();
  };
  goz(-1); goz(1);
  const nx = F * 1.25;
  g.beginPath(); g.moveTo(nx - 5, 11.5); g.quadraticCurveTo(nx, 9.5, nx + 5, 11.5); g.quadraticCurveTo(nx + 2, 16.5, nx, 17); g.quadraticCurveTo(nx - 2, 16.5, nx - 5, 11.5);
  g.fillStyle = '#ff6f86'; g.fill(); g.lineWidth = 2; g.stroke();
  g.lineWidth = 3;
  if (p.mouth === 'acik') {
    const agiz = () => { g.beginPath(); g.moveTo(nx - 10, 19.5); g.quadraticCurveTo(nx, 22.5, nx + 10, 19.5); g.quadraticCurveTo(nx + 9, 33, nx, 33); g.quadraticCurveTo(nx - 9, 33, nx - 10, 19.5); g.closePath(); };
    agiz(); g.fillStyle = '#7c1f3d'; g.fill(); g.save(); g.clip(); g.beginPath(); g.ellipse(nx, 33, 7, 5.5, 0, 0, 7); g.fillStyle = '#ff7f92'; g.fill(); g.restore(); agiz(); g.stroke();
  } else if (p.mouth === 'o') {
    g.beginPath(); g.ellipse(nx, 25, 4.5, 5.5, 0, 0, 7); g.fillStyle = '#7c1f3d'; g.fill(); g.stroke();
  } else {
    g.beginPath(); g.moveTo(nx - 11, 19.5); g.quadraticCurveTo(nx - 7, 26, nx, 19.5); g.quadraticCurveTo(nx + 7, 26, nx + 11, 19.5); g.stroke();
  }
  g.restore();
  if (p.tut) { g.save(); g.translate(C[0], C[1] + 14); p.tut(g); g.restore(); }
  if (p.armsFront) { if (T <= .5) kol(-1, p.hl); kol(1, p.hrr); }
  g.restore();
}

// ---- Hareketli duruşlar ----
const sin = Math.sin, cos = Math.cos, PI = Math.PI;
const kirp = t => (t % 3.4) < .13 ? 'kapali' : 'acik';
const yumusak = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
const ara = (a, b, u) => a + (b - a) * u;
const DURUSLAR = {
  bekle: t => ({ hip: sin(t * 2.6) * 1.1, hy: sin(t * 2.6 + .5) * 1, tail: t * 2.6, eye: kirp(t), ear: sin(t * 1.1) > .96 ? 1 : 0 }),
  selam: t => ({ ...DURUSLAR.bekle(t), hrr: [66 + sin(t * 9) * 8, -34 + Math.abs(sin(t * 9)) * 3], hl: [-29, 24], hr: -.06, mouth: 'acik' }),
  kos: f => ({
    turn: 1, rot: .09, hip: -Math.abs(cos(f)) * 5, hr: -.05 + sin(f * 2) * .03, tail: f * .8, tailUp: .4,
    fl: [sin(f) * 25, -Math.max(0, cos(f)) * 20 - 1], fr: [sin(f + PI) * 25, -Math.max(0, cos(f + PI)) * 20 - 1],
    hl: [sin(f + PI) * 25 + 3, 18 - Math.abs(sin(f)) * 8], hrr: [sin(f) * 25 + 3, 18 - Math.abs(sin(f)) * 8], mouth: 'gulus'
  }),
  zipla: v => v < 0
    ? { turn: 1, rot: -.1, fl: [-17, 2], fr: [13, -15], hl: [-34, 4], hrr: [66, -26], tail: 1, mouth: 'acik', sy: 1.05, sx: .96 }
    : { turn: 1, rot: .05, fl: [-14, -7], fr: [17, -3], hl: [-50, -8], hrr: [58, -8], tail: 2.5, tailUp: 1.2, eye: 'acik', look: [0, 1], mouth: 'gulus' },
  yuz: t => ({ turn: .8, ring: true, rot: sin(t * 3) * .05, hl: [-30 + sin(t * 7) * 8, 22], hrr: [36 + sin(t * 7 + 2) * 9, 18 + cos(t * 7) * 6], tail: t * 4, tailUp: 1, eye: 'mutlu', mouth: 'acik' }),
  sevin: t => { const z = Math.abs(sin(t * 6)); return { fl: [-15 - z * 6, -z * 34], fr: [15 + z * 6, -z * 34], hip: -z * 36, hl: [-64, -36 - z * 10], hrr: [64, -36 - z * 10], eye: 'mutlu', mouth: 'acik', tail: t * 8, sy: 1 + z * .04 }; },
  carp: () => ({ turn: .7, eye: 'carpi', mouth: 'o', hl: [-58, -14], hrr: [62, -18], fl: [-20, -8], fr: [22, -12], tail: 0, tailUp: 2 })
};

// Parmakla havaya çizgi: noktalar sırayla birleştirilir, sure = kaç tekrarda bir kez çizilir
const havadaCiz = (M, sure = 1) => (t, n) => { const u = (n + t) % sure / sure * (M.length - 1), i = Math.min(M.length - 2, Math.floor(u)), k = u - i, y = ara(M[i][1], M[i + 1][1], k); return { hrr: [ara(M[i][0], M[i + 1][0], k), y], hl: [-29, 24], look: [.9, y / 60], mouth: 'acik', tail: (n + t) * 3 }; };
// Çocukların taklit edeceği hareketler. t: tekrar içinde 0..1, n: kaçıncı tekrar.
const HAREKET = {
  bul: (t, n) => { const s = Math.sin((n + t) * PI); return { hrr: [62, -58], hl: [-29, 22], hr: s * .1, hx: s * 5, look: [s * 1.3, 0], tail: (n + t) * 5, mouth: 'o' }; },
  parmakucu: (t, n) => { const a = sin(t * PI) * (n % 2 ? 1 : 0), b = sin(t * PI) * (n % 2 ? 0 : 1); return { hip: -7 - (a + b) * 2, fl: [-13, -5 - a * 17], fr: [13, -5 - b * 17], hl: [-24, 8 - a * 6], hrr: [24, 8 - b * 6], sh: (b - a) * 5, tail: (n + t) * 3, mouth: 'o', look: [sin((n + t)) * .8, 0] }; },
  zipla: t => { const c = t < .4 ? yumusak(sin(t / .4 * PI)) : 0, z = t > .4 ? sin((t - .4) / .6 * PI) * 58 : 0, u = z / 58; return { hip: c * 13 - z, fl: [-13 - u * 5, -z * .9], fr: [13 + u * 5, -z * .9], hl: [ara(-27, -64, u), ara(26, -40, u)], hrr: [ara(27, 64, u), ara(26, -40, u)], mouth: 'acik', eye: u > .4 ? 'mutlu' : 'acik', tail: t * 6, sy: 1 - c * .05, sx: 1 + c * .04 }; },
  kanat: t => { const a = sin(t * PI * 2); return { hl: [-68 + Math.abs(a) * 6, 4 - a * 32], hrr: [68 - Math.abs(a) * 6, 4 - a * 32], hip: a * 3, hy: a * 1.5, eye: 'mutlu', tail: t * 6 }; },
  daire: (t, n) => { const w = sin((n + t) * 2) * 4; return { hl: [-7 + w, -106], hrr: [7 + w, -106], kolYay: 98, sh: w, hr: w * .01, eye: 'mutlu', tail: (n + t) * 4 }; },
  yildiz: t => { const a = yumusak(sin(t * PI) * 1.25), z = Math.abs(sin(t * PI * 2)) * 17; return { fl: [ara(-9, -31, a), -z], fr: [ara(9, 31, a), -z], hip: -z + a * 5, hl: [ara(-27, -66, a), ara(28, -46, a)], hrr: [ara(27, 66, a), ara(28, -46, a)], mouth: 'acik', eye: a > .6 ? 'mutlu' : 'acik', tail: t * 6 }; },
  elma: (t, n) => { const y = n % 2 ? -1 : 1, a = yumusak(sin(t * PI) * 1.2), up = [y * ara(27, 50, a), ara(24, -96, a)], dn = [-y * 29, 22]; return { sh: y * a * 11, hipx: -y * a * 4, hr: y * a * .12, hip: -a * 5, fl: [-13, y > 0 ? -a * 6 : 0], fr: [13, y > 0 ? 0 : -a * 6], hl: y > 0 ? dn : up, hrr: y > 0 ? up : dn, look: [y * a, -a], mouth: 'acik', tail: (n + t) * 5 }; },
  karpuz: t => { const c = yumusak(sin(t * PI) * 1.2); return { hip: c * 15, fl: [-19 - c * 6, 0], fr: [19 + c * 6, 0], hl: [-30, 16], hrr: [30, 16], armsFront: true, tut: g => esyaCiz(g, 'karpuz', 29), eye: c > .6 ? 'kapali' : 'acik', mouth: c > .6 ? 'o' : 'gulus', tail: t * 6, sy: 1 - c * .04 }; },
  kurbaga: t => { const c = t < .5 ? yumusak(sin(t * 2 * PI)) : 0, z = t > .5 ? sin((t - .5) * 2 * PI) * 50 : 0; return { hip: c * 15 - z, fl: [-13 - c * 11, -z * .92], fr: [13 + c * 11, -z * .92], hl: [ara(-27, -17, c) - z * .8, ara(27, 30, c) - z * 1.35], hrr: [ara(27, 17, c) + z * .8, ara(27, 30, c) - z * 1.35], mouth: z > 5 ? 'acik' : 'gulus', eye: z > 20 ? 'mutlu' : 'acik', tail: t * 6, sy: 1 - c * .05, sx: 1 + c * .04 }; },
  leylek: (t, n) => { const w = sin((n + t) * 2.2) * .05; return { rot: w, hipx: -3, fl: [-4, 0], fr: [15, -27], hl: [-66, -2 + w * 160], hrr: [66, -2 - w * 160], look: [0, -.4], tail: (n + t) * 3 }; },
  alkis: t => { const k = Math.abs(cos(t * PI)); return { hl: [ara(-9, -38, k), ara(4, -4, k)], hrr: [ara(9, 38, k), ara(4, -4, k)], armsFront: true, hip: (1 - k) * 3, eye: k < .5 ? 'mutlu' : 'acik', mouth: 'acik', tail: t * 6, hr: sin(t * PI * 2) * .05 }; },
  comel: t => { const c = yumusak(sin(t * PI) * 1.25); return { hip: c * 16, fl: [-17 - c * 8, 0], fr: [17 + c * 8, 0], hl: [ara(-27, -56, c), ara(26, 4, c)], hrr: [ara(27, 56, c), ara(26, 4, c)], eye: c > .7 ? 'mutlu' : 'acik', tail: t * 6, sy: 1 - c * .05, sx: 1 + c * .03 }; },
  gerin: (t, n) => { const q = (n % 2 ? -1 : 1) * yumusak(sin(t * PI) * 1.2); return { sh: q * 15, hipx: -q * 5, hl: [-13 + q * 40, -108 + Math.abs(q) * 8], hrr: [13 + q * 40, -108 + Math.abs(q) * 12], hr: q * .16, tail: (n + t) * 5, eye: 'mutlu', sy: 1.02 }; },
  ucgen: (t, n) => { const w = sin((n + t) * 2.4); return { hip: -15, fl: [-42, 0], fr: [42, 0], hl: [-33, 27], hrr: [33, 27], hr: w * .06, look: [w * .6, .5], eye: 'acik', mouth: 'acik', tail: (n + t) * 3 }; },
  yuru: (t, n) => { const f = (n + t) * PI * 2, y = sin((n + t) * PI / 3) >= 0 ? 1 : -1; return { ...DURUSLAR.kos(f), rot: 0, yon: y, kay: -cos((n + t) * PI / 3) * 34, eye: 'mutlu' }; },
  penguen: (t, n) => { const q = sin((n + t) * PI); return { rot: q * .13, fl: [-9, -Math.max(0, q) * 9], fr: [9, -Math.max(0, -q) * 9], hl: [-40, 27 - q * 4], hrr: [40, 27 + q * 4], hr: -q * .08, eye: 'acik', mouth: 'gulus', tail: (n + t) * 3 }; },
  harfA: (t, n) => { const w = sin((n + t) * 3); return { hip: -13 + w, fl: [-38, 0], fr: [38, 0], hl: [-6, -106], hrr: [6, -106], kolYay: 70, eye: 'mutlu', mouth: 'acik', tail: (n + t) * 3 }; },
  bas: (t, n) => { const v = Math.abs(sin(t * PI)); return { hl: [ara(-50, -30, v), ara(-104, -82, v)], hrr: [ara(50, 30, v), ara(-104, -82, v)], armsFront: true, kolYay: 66, hip: v * 4, eye: v > .7 ? 'mutlu' : 'acik', mouth: 'acik', tail: (n + t) * 5 }; },
  omuz: (t, n) => { const v = yumusak(Math.abs(sin(t * PI)) * 1.3); return { hl: [ara(-62, -27, v), ara(6, 2, v)], hrr: [ara(62, 27, v), ara(6, 2, v)], kolYay: v * 38, hip: v * 3, eye: 'acik', mouth: 'gulus', hr: sin((n + t) * PI) * .05, tail: (n + t) * 5 }; },
  diz: (t, n) => { const v = yumusak(sin(t * PI) * 1.25); return { hip: v * 10, hy: v * 7, fl: [-16, 0], fr: [16, 0], hl: [ara(-34, -19, v), ara(18, 31, v)], hrr: [ara(34, 19, v), ara(18, 31, v)], look: [0, v], mouth: 'acik', eye: 'acik', tail: (n + t) * 5 }; },
  ayak: (t, n) => { const q = yumusak(sin(t * PI) * 1.2), s = n % 2; return { fl: [-14, s ? 0 : -q * 22], fr: [14, s ? -q * 22 : 0], sh: (s ? -1 : 1) * q * 4, hl: [-34, 16], hrr: [34, 16], hip: -q * 2 + (t > .85 ? 3 : 0), mouth: 'acik', eye: 'mutlu', tail: (n + t) * 5 }; },
havayaciz: havadaCiz([[52, 6], [56, -52], [74, -22], [92, -52], [96, 6]], 2.5),
  cizE: havadaCiz([[92, -54], [56, -54], [56, -24], [84, -24], [56, -24], [56, 6], [92, 6]]),
  cizT: havadaCiz([[52, -54], [96, -54], [74, -54], [74, 6]]),
  kulac: (t, n) => { const a = (n + t) * PI * 2, b = a + PI; return { rot: sin(a) * .04, hl: [-46 - cos(a) * 16, -16 - sin(a) * 40], hrr: [46 + cos(b) * 16, -16 - sin(b) * 40], hip: sin(a * 2) * 2, eye: 'mutlu', mouth: 'acik', tail: (n + t) * 5 }; },
  topla: (t, n) => { const v = yumusak(sin(t * PI) * 1.25), y = n % 2 ? -1 : 1; return { hip: v * 17, hy: v * 6, sh: y * v * 6, fl: [-18 - v * 5, 0], fr: [18 + v * 5, 0], hl: [ara(-30, y > 0 ? -34 : -10, v), ara(22, y > 0 ? 20 : 34, v)], hrr: [ara(30, y > 0 ? 10 : 34, v), ara(22, y > 0 ? 34 : 20, v)], armsFront: true, look: [y * v * .5, v], eye: 'acik', mouth: 'acik', tail: (n + t) * 5 }; },
  agac: (t, n) => { const w = sin((n + t) * PI); return { fl: [-9, 0], fr: [9, 0], hl: [-52 + w * 16, -84], hrr: [52 + w * 16, -84], kolYay: 30, sh: w * 11, hipx: -w * 3, hr: w * .1, eye: 'mutlu', tail: (n + t) * 3 }; },
  kalp: (t, n) => { const k = Math.abs(sin((n + t) * PI)); return { hl: [-7 - k * 11, 4 - k * 5], hrr: [7 + k * 11, 4 - k * 5], armsFront: true, kolYay: 8, hip: -k * 2, hr: sin((n + t) * PI) * .05, eye: 'mutlu', mouth: 'gulus', tail: (n + t) * 4 }; },
  fil: (t, n) => { const q = yumusak(sin(t * PI) * 1.2), s = n % 2 ? 1 : -1; return { fl: [-19, s < 0 ? -q * 17 : 0], fr: [19, s > 0 ? -q * 17 : 0], sh: -s * q * 9, hipx: -s * q * 4, hl: [-7 - s * q * 6, 36], hrr: [7 - s * q * 6, 36], armsFront: true, hip: 4 - q * 2, hr: -s * q * .08, eye: 'acik', mouth: 'gulus', tail: (n + t) * 3 }; },
  // Zıtlıklar: ilk yarı bir uç, ikinci yarı öteki uç
  kocaman: t => { const u = yumusak(sin(t * PI * 2) * 1.6), b = Math.max(0, u), k = Math.max(0, -u); return { hip: -b * 5 + k * 19, fl: [-13 - b * 22 + k * 4, 0], fr: [13 + b * 22 - k * 4, 0], hl: [-28 - b * 44 + k * 14, 20 - b * 74 + k * 2], hrr: [28 + b * 44 - k * 14, 20 - b * 74 + k * 2], armsFront: k > .3, hy: k * 9, sx: 1 + b * .1 - k * .14, sy: 1 + b * .12 - k * .16, eye: k > .5 ? 'kapali' : b > .5 ? 'saskin' : 'acik', mouth: b > .3 ? 'acik' : k > .4 ? 'o' : 'gulus', tail: t * 6, tailUp: b * .3 }; },
  yavashizli: (t, n) => { const h = t > .5, y = n % 2 ? -1 : 1, f = h ? (t - .5) * PI * 12 : t * PI * 3; return { ...DURUSLAR.kos(f), rot: h ? .1 : 0, yon: y, kay: y * (h ? ara(-10, 34, (t - .5) * 2) : ara(-34, -10, t * 2)), eye: h ? 'saskin' : 'mutlu', mouth: h ? 'acik' : 'gulus' }; },
  yukariasagi: t => { const u = yumusak(sin(t * PI * 2) * 1.6), b = Math.max(0, u), k = Math.max(0, -u); return { hip: -b * 6 + k * 13, hy: k * 9, fl: [-15 - k * 5, 0], fr: [15 + k * 5, 0], hl: [-28 + b * 6 + k * 9, 20 - b * 118 + k * 13], hrr: [28 - b * 6 - k * 9, 20 - b * 118 + k * 13], armsFront: k > .3, look: [0, k - b], eye: b > .6 ? 'mutlu' : 'acik', mouth: 'acik', tail: t * 6 }; },
  tavsan: t => { const z = Math.abs(sin(t * PI)) * 24; return { hip: 7 - z, fl: [-11, -z * .9], fr: [11, -z * .9], hl: [-17, -8 - z * .3], hrr: [17, -8 - z * .3], armsFront: true, eye: z > 12 ? 'mutlu' : 'acik', mouth: 'gulus', tail: t * 6 }; },
  burun: (t, n) => { const v = yumusak(Math.abs(sin(t * PI)) * 1.3), s = n % 2; const a = [ara(52, 6, v), ara(2, -36, v)]; return { hl: s ? [-a[0], a[1]] : [-30, 22], hrr: s ? [30, 22] : a, armsFront: true, kolOnu: 40 + v * 34, hr: (s ? 1 : -1) * v * .04, eye: v > .8 ? 'mutlu' : 'acik', mouth: 'gulus', tail: (n + t) * 4 }; },
  kulak: (t, n) => { const v = Math.abs(sin(t * PI)); return { hl: [ara(-62, -46, v), ara(-30, -62, v)], hrr: [ara(62, 46, v), ara(-30, -62, v)], armsFront: true, kolYay: 40, hip: v * 3, hr: sin((n + t) * PI) * .05, eye: v > .7 ? 'mutlu' : 'acik', mouth: 'acik', tail: (n + t) * 5 }; },
  salla: (t, n) => { const w = sin((n + t) * PI * 4) * 11; return { hl: [-56 + w, -52], hrr: [56 + w, -52], hip: Math.abs(w) * .15, hr: w * .006, eye: 'mutlu', mouth: 'acik', tail: (n + t) * 6 }; },
  // Taşıtlar
  direksiyon: (t, n) => { const w = sin((n + t) * PI) * .85, c = cos(w) * 25, s = sin(w) * 25; return { hl: [-c, 11 - s * .8], hrr: [c, 11 + s * .8], armsFront: true, rot: w * .07, hr: w * .12, hip: 4, fl: [-16, 0], fr: [16, 0], look: [w, 0], eye: 'acik', mouth: 'acik', tail: (n + t) * 4 }; },
  ucak: (t, n) => { const w = sin((n + t) * PI); return { hl: [-74, 4 + w * 6], hrr: [74, 4 - w * 6], rot: w * .2, kay: w * 12, hr: -w * .12, fl: [-9, -Math.max(0, -w) * 8], fr: [9, -Math.max(0, w) * 8], eye: 'mutlu', mouth: 'acik', tail: (n + t) * 5 }; },
  tren: (t, n) => { const f = (n + t) * PI * 2; return { ...HAREKET.yuru(t, n), hl: [cos(f) * 17 + 6, 10 + sin(f) * 13], hrr: [cos(f + PI) * 17 + 6, 10 + sin(f + PI) * 13], mouth: 'o' }; },
  bisiklet: (t, n) => { const q = yumusak(sin(t * PI) * 1.2), s = n % 2; return { hl: [-25, -4], hrr: [25, -4], armsFront: true, fl: [-12, s ? 0 : -q * 27], fr: [12, s ? -q * 27 : 0], sh: (s ? -1 : 1) * q * 4, hip: -q * 2, eye: 'mutlu', mouth: 'acik', tail: (n + t) * 5 }; },
  kurek: (t, n) => { const a = (n + t) * PI * 2, k = cos(a); return { hip: 13, fl: [-24, 0], fr: [24, 0], hl: [-17 - k * 5, 8 - sin(a) * 15], hrr: [17 + k * 5, 8 - sin(a) * 15], armsFront: true, kolOnu: 34 + k * 14, hy: -k * 3, sy: 1 + k * .03, hr: sin(a) * .04, eye: k > .5 ? 'kapali' : 'acik', mouth: k > 0 ? 'o' : 'gulus', tail: (n + t) * 4 }; },
  // Sebzeler: havucu çek, çorbayı karıştır, tohumdan büyü
  cek: t => { const c = t < .62 ? yumusak(Math.min(1, t / .18)) : 0, u = t > .62 ? yumusak(sin((t - .62) / .38 * PI) * 1.4) : 0, w = c * sin(t * 60) * 1.6; return { hip: c * 16 - u * 9, hy: c * 5, sh: w, fl: [-20 - c * 4, -u * 8], fr: [20 + c * 4, -u * 8], hl: [ara(-9, -22, u), ara(ara(20, 34, c), -72, u)], hrr: [ara(9, 22, u), ara(ara(20, 34, c), -72, u)], armsFront: u < .5, eye: u > .3 ? 'mutlu' : c > .6 ? 'kapali' : 'acik', mouth: u > .3 ? 'acik' : 'o', look: [0, c * .8], tail: t * 6 }; },
  karistir: (t, n) => { const a = (n + t) * PI * 2, x = cos(a) * 21, y = sin(a) * 8; return { hl: [x - 7, 17 + y], hrr: [x + 7, 11 + y], armsFront: true, kolYay: 10, sh: cos(a) * 5, hipx: -cos(a) * 3, hr: cos(a) * .05, fl: [-19, 0], fr: [19, 0], hip: 3, look: [cos(a) * .6, .7], eye: 'acik', mouth: 'gulus', tail: (n + t) * 4 }; },
  tohum: t => HAREKET.kocaman((t + .5) % 1),
  // Duygular
  nefes: t => { const v = .5 - .5 * cos(t * PI * 2); return { hl: [-28 - sin(v * PI) * 40, 25 - v * 122], hrr: [28 + sin(v * PI) * 40, 25 - v * 122], hip: -v * 4, sx: 1 + v * .05, sy: 1 + v * .04, eye: 'kapali', mouth: t > .5 ? 'o' : 'gulus', tail: t * PI * 2 }; },
  saril: (t, n) => { const v = yumusak(sin(t * PI) * 1.4), s = sin((n + t) * PI * 2) * v; return { hl: [ara(-62, 15, v), ara(-8, 6, v)], hrr: [ara(62, -15, v), ara(-8, 0, v)], armsFront: true, kolYay: v * 12, sh: s * 5, hr: s * .07, hip: v * 3, eye: v > .6 ? 'mutlu' : 'acik', mouth: 'gulus', tail: (n + t) * 4 }; },
  esne: (t, n) => { const v = sin(t * PI); return { ...HAREKET.gerin(t, n), eye: v > .3 ? 'kapali' : 'acik', mouth: v > .25 ? 'acik' : 'gulus' }; },
  cee: (t, n) => { const v = t < .5 ? yumusak(sin(t * 2 * PI) * 2) : 0; return { hl: [ara(-56, -18, v), ara(-40, -36, v)], hrr: [ara(56, 18, v), ara(-40, -36, v)], armsFront: true, kolYay: 40, kolOnu: 40 + v * 30, hip: v * 5, hr: v ? 0 : sin(t * 14) * .06, eye: v > .4 ? 'kapali' : 'mutlu', mouth: v > .4 ? 'gulus' : 'acik', tail: (n + t) * 5 }; },
  // Hava durumu
  yagmur: (t, n) => { const u = t < .22 ? 1 - yumusak(t / .22) : yumusak((t - .22) / .78), w = sin(t * 34) * 4; return { hl: [-38 + w, ara(-92, 27, u)], hrr: [38 + w, ara(-92, 27, u)], hip: u * 9, fl: [-17, 0], fr: [17, 0], look: [0, u * 1.4 - .7], eye: 'acik', mouth: 'acik', tail: (n + t) * 5 }; },
  firlat: (t, n) => { const u = t > .5 ? yumusak((t - .5) / .16) : 0, v = t > .66 ? yumusak((t - .66) / .12) : 0, a = t * PI * 8; return v ? { hl: [-44, 18], hrr: [ara(38, 74, v), ara(-84, -22, v)], rot: v * .1, sh: v * 8, fl: [-22, 0], fr: [22, 0], eye: 'mutlu', mouth: 'acik', tail: t * 6 } : { hl: [ara(-9 + cos(a) * 5, -44, u), ara(6 + sin(a) * 5, 10, u)], hrr: [ara(9 + cos(a + PI) * 5, 38, u), ara(6 + sin(a + PI) * 5, -84, u)], armsFront: u < .4, rot: -u * .09, sh: -u * 6, fl: [-20, 0], fr: [20, 0], look: [0, .7 - u], eye: 'acik', mouth: u ? 'o' : 'gulus', tail: (n + t) * 5 }; },
  dog: t => { const v = yumusak(sin(t * PI) * 1.25), k = 1 - v; return { hip: k * 17 - v * 4, hy: k * 7, fl: [-20, 0], fr: [20, 0], hl: [ara(-12, -66, v), ara(16, -54, v)], hrr: [ara(12, 66, v), ara(16, -54, v)], armsFront: v < .35, eye: v > .6 ? 'mutlu' : k > .7 ? 'kapali' : 'acik', mouth: v > .4 ? 'acik' : 'gulus', sy: 1 - k * .05, tail: t * 6 }; },
  harfT: (t, n) => ({ fl: [-6, 0], fr: [6, 0], hl: [-74, 7], hrr: [74, 7], hip: sin((n + t) * 3), eye: 'mutlu', mouth: 'acik', tail: (n + t) * 3 }),
  harfY: (t, n) => ({ fl: [-6, 0], fr: [6, 0], hl: [-72, -62 + sin((n + t) * 4) * 2], hrr: [72, -62 + sin((n + t) * 4) * 2], hip: sin((n + t) * 3), eye: 'mutlu', mouth: 'acik', tail: (n + t) * 3 }),
  dans: (t, n) => { const s = sin(t * PI * 2), k = Math.abs(s); return { hipx: s * 9, sh: -s * 9, hip: 3 + k * 3, hr: -s * .12, fl: [-17, s > .3 ? -6 * k : 0], fr: [17, s < -.3 ? -6 * k : 0], hl: [-62 + cos(t * PI * 4) * 7, -8 + sin(t * PI * 4) * 12 - (n % 4 > 1 ? 24 : 0)], hrr: [62 - cos(t * PI * 4) * 7, -8 - sin(t * PI * 4) * 12 - (n % 4 > 1 ? 24 : 0)], eye: 'mutlu', mouth: 'acik', tail: t * PI * 4 }; }
};
