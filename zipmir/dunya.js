// Dünya çizimleri. Işık hep sağ üstten gelir. Oyunda geliş sırası yol.js içindeki DUNYA_SIRA'dır. Sonradan eklenen dünyalar dunyalar.js'te.
// plat: yüzen tahtanın renkleri. susuz: bu dünyada göl ve dere parkuru çıkmaz.
// Dünyalar bir kez dolaşılınca başka gökle yeniden gelir: GOK, arkaCiz'in gok değeri.
const DUNYA = [
  { ad: 'Bahçe', gok: ['#2fb2f2', '#8fdcf7', '#fff1c4'], gunes: ['#fff3b0', '#ffd84d'], bulut: ['#ffffff', '#cdeefb'], ust: '#6ccb3f', ustAcik: '#a4e65a', ustKoyu: '#3f9c33', toprak: '#b06a3b', toprakKoyu: '#8a4d2c', leke: '#c98552', su: '#22a7dd', suAcik: '#7fe0f5', plat: ['#d99355', '#b06a3b', '#f0b77d'] },
  { ad: 'Göl', gok: ['#0fa3b8', '#7fe0d2', '#fff0b8'], gunes: ['#fffbe0', '#ffe27a'], bulut: ['#ffffff', '#bdeee6'], ust: '#ffd986', ustAcik: '#fff0b8', ustKoyu: '#e5a94c', toprak: '#e2a65a', toprakKoyu: '#c07f3c', leke: '#f2c27c', su: '#0b8fae', suAcik: '#6fe3df', plat: ['#e7b06a', '#b57a3e', '#f8d294'] },
  { ad: 'Karlı dağ', gok: ['#3b3aa0', '#b06bc4', '#ffc1a6'], gunes: ['#fff6e0', '#ffd9b8'], bulut: ['#ffd9e2', '#d99bd0'], ust: '#f4f3ff', ustAcik: '#ffffff', ustKoyu: '#b9b5ea', toprak: '#6f62b8', toprakKoyu: '#52479a', leke: '#8d80d0', su: '#2f6fd0', suAcik: '#9fd4ff', plat: ['#d6e6ff', '#96aee6', '#ffffff'] },
  { ad: 'Orman', gok: ['#4aa8c9', '#ffd9a0', '#fff0cf'], gunes: ['#fff3c9', '#ffc24d'], bulut: ['#fffaf0', '#ffdcb5'], ust: '#e59a2f', ustAcik: '#ffc558', ustKoyu: '#b56a1c', toprak: '#855038', toprakKoyu: '#5f3628', leke: '#a36a4a', su: '#2a9aa8', suAcik: '#8fe3d8', plat: ['#a9703f', '#7c4c28', '#cf9a62'] },
  { ad: 'Çöl', gok: ['#2aa3e0', '#9fe0ee', '#ffe6a8'], gunes: ['#fffbe0', '#ffcf3f'], bulut: ['#ffffff', '#ffe9c9'], ust: '#f5c25c', ustAcik: '#ffe19a', ustKoyu: '#d4933a', toprak: '#d9924f', toprakKoyu: '#b36c35', leke: '#ebb074', su: '#1fa9c4', suAcik: '#8feee4', plat: ['#e2a765', '#b87840', '#f7cd94'] },
  { ad: 'Şeker Diyarı', gok: ['#ff94cb', '#ffc9e6', '#fff4dc'], gunes: ['#fffbe8', '#ffe08a'], bulut: ['#ffffff', '#ffd3ec'], ust: '#ff9ccb', ustAcik: '#ffd1e8', ustKoyu: '#e0649f', toprak: '#a5663f', toprakKoyu: '#7c4629', leke: '#c98a5e', su: '#e85fa6', suAcik: '#ffc0e0', plat: ['#fff0dc', '#e8b98c', '#ffffff'] },
  { ad: 'Deniz Altı', gok: ['#8ff0f2', '#25a7d8', '#0d62a8'], gunes: ['#ffffff', '#d8ffff'], bulut: ['#ffffff', '#bfeef5'], ust: '#ffdf9a', ustAcik: '#fff2c9', ustKoyu: '#dba55a', toprak: '#cf9560', toprakKoyu: '#a06a48', leke: '#e6b583', su: '#0b8fae', suAcik: '#6fe3df', plat: ['#ff9f8f', '#d9604f', '#ffcbbf'], susuz: true },
  { ad: 'Uzay', gok: ['#150e45', '#43298f', '#a75bc8'], gunes: ['#ffe9b8', '#ffb469'], bulut: ['#e8dcff', '#b79cf0'], ust: '#d5cff2', ustAcik: '#f3f0ff', ustKoyu: '#9d92d0', toprak: '#6e64a8', toprakKoyu: '#4b4286', leke: '#8d83c4', su: '#5a7be0', suAcik: '#b9ccff', plat: ['#b7c3f5', '#7482cf', '#e6ebff'], susuz: true }
];
// Gökler. tul: uzak katmanların üstüne inen renk. Sıra yol.js'te: her turda bir sonraki
const GOK = [
  { ad: '' },
  { ad: 'Yıldızlı ', gok: ['#1b1650', '#4a3a9c', '#9a6cc4'], bulut: ['#8d7fd0', '#6a5bb5'], tul: 'rgba(38,24,110,.5)' },
  { ad: 'Gökkuşaklı ', gok: ['#7f9bf5', '#ffb3d9', '#fff3cf'], bulut: ['#ffffff', '#ffd6ec'], tul: 'rgba(255,170,215,.24)' },
  { ad: 'Fenerli ', gok: ['#3a2166', '#b84a78', '#ffbd78'], bulut: ['#e893a6', '#b5628c'], tul: 'rgba(98,30,92,.4)' }
];
const KW = 1400, KUP = 640, KALT = 60;
const rnd = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

function tepe(g, y0, dalga, renk, renk2) {
  g.beginPath(); g.moveTo(0, KALT);
  for (let x = 0; x <= KW; x += 10) { let y = y0; for (const [k, a, f] of dalga) y -= a * Math.sin(2 * Math.PI * k * x / KW + f); g.lineTo(x, y); }
  g.lineTo(KW, KALT); g.closePath();
  const gr = g.createLinearGradient(0, y0 - 80, 0, 0); gr.addColorStop(0, renk); gr.addColorStop(1, renk2); g.fillStyle = gr; g.fill();
}
const tepeY = (y0, dalga, x) => dalga.reduce((y, [k, a, f]) => y - a * Math.sin(2 * Math.PI * k * x / KW + f), y0);
function dag(g, x, w, h, renk, golge, kar) {
  g.save(); g.translate(x, 0);
  const yol = () => { g.beginPath(); g.moveTo(-w / 2, 0); g.quadraticCurveTo(-w * .2, -h * .42, -w * .07, -h * .93); g.quadraticCurveTo(0, -h * 1.07, w * .08, -h * .93); g.quadraticCurveTo(w * .22, -h * .45, w / 2, 0); g.closePath(); };
  yol(); g.fillStyle = renk; g.fill(); g.clip();
  g.beginPath(); g.moveTo(0, -h * 1.1); g.lineTo(w * .05, -h * .7); g.lineTo(-w * .06, -h * .45); g.lineTo(w * .04, -h * .2); g.lineTo(-w * .05, 0); g.lineTo(-w, 0); g.lineTo(-w, -h * 1.1); g.fillStyle = golge; g.fill();
  if (kar) { const zz = r => { g.beginPath(); g.moveTo(-w, -h * 1.2); g.lineTo(-w, -h * .6); for (let i = -6; i <= 6; i++) g.lineTo(i * w * .045, -h * (i % 2 ? .56 : .68)); g.lineTo(w, -h * .6); g.lineTo(w, -h * 1.2); g.closePath(); g.fillStyle = r; g.fill(); }; zz(kar[0]); g.beginPath(); g.moveTo(0, -h * 1.1); g.lineTo(w * .05, -h * .7); g.lineTo(0, -h * .56); g.lineTo(-w, -h * .56); g.lineTo(-w, -h * 1.1); g.clip(); zz(kar[1]); }
  g.restore();
}
function agac(g, x, y, s, a, b, meyve) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = 'rgba(40,60,40,.18)'; g.beginPath(); g.ellipse(-10, 2, 46, 8, 0, 0, 7); g.fill();
  g.fillStyle = '#8a5636'; g.beginPath(); g.moveTo(-9, 2); g.quadraticCurveTo(-5, -30, -8, -60); g.lineTo(8, -60); g.quadraticCurveTo(6, -30, 11, 2); g.fill();
  const yol = () => { g.beginPath(); for (const [u, v, r] of [[-28, -72, 28], [26, -74, 30], [0, -104, 34], [0, -70, 30]]) { g.moveTo(u + r, v); g.arc(u, v, r, 0, 7); } };
  yol(); g.fillStyle = b; g.fill(); g.save(); g.clip(); g.fillStyle = a; g.beginPath(); g.ellipse(14, -98, 50, 42, 0, 0, 7); g.fill(); g.restore();
  if (meyve) for (const [u, v] of [[-26, -80], [4, -112], [30, -82], [2, -76]]) { g.fillStyle = meyve; g.beginPath(); g.arc(u, v, 6.5, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(u + 2, v - 2, 1.8, 0, 7); g.fill(); }
  g.restore();
}
function ev(g, x, y, s, duvar, golge, cati, catiK, isik) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = duvar; g.fillRect(-42, -56, 84, 60); g.fillStyle = golge; g.fillRect(-42, -56, 20, 60);
  g.fillStyle = catiK; g.fillRect(16, -104, 12, 26);
  g.fillStyle = cati; g.beginPath(); g.moveTo(-54, -54); g.lineTo(-30, -92); g.lineTo(32, -92); g.lineTo(54, -54); g.closePath(); g.fill();
  g.strokeStyle = catiK; g.lineWidth = 3; for (const v of [-66, -79]) { g.beginPath(); g.moveTo(-46 + (-54 - v) * -.0 + (v === -79 ? 8 : 0), v); g.lineTo(46 - (v === -79 ? 8 : 0), v); g.stroke(); }
  g.fillStyle = '#7a4a34'; g.beginPath(); g.roundRect(-10, -34, 20, 38, [10, 10, 0, 0]); g.fill();
  for (const u of [-28, 28]) { g.fillStyle = '#fff'; g.fillRect(u - 9, -40, 18, 18); g.fillStyle = isik; g.fillRect(u - 7, -38, 14, 14); g.fillStyle = '#fff'; g.fillRect(u - 1, -38, 2, 14); }
  g.restore();
}
function cam(g, x, y, s, a, b, kar) {
  g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = '#4a2f4f'; g.fillRect(-6, -14, 12, 18);
  for (const [v, w, h] of [[-8, 44, 54], [-42, 35, 48], [-74, 25, 42]]) {
    const yol = () => { g.beginPath(); g.moveTo(-w, v); g.quadraticCurveTo(-w * .3, v - h * .5, 0, v - h); g.quadraticCurveTo(w * .3, v - h * .5, w, v); g.quadraticCurveTo(0, v + 9, -w, v); };
    yol(); g.fillStyle = b; g.fill(); g.save(); g.clip(); g.fillStyle = a; g.beginPath(); g.moveTo(-3, v - h - 5); g.lineTo(80, v - h); g.lineTo(80, v + 20); g.lineTo(4, v + 20); g.fill();
    if (kar) { g.fillStyle = kar; g.beginPath(); g.moveTo(-40, v - h - 5); g.lineTo(40, v - h - 5); g.lineTo(w * .55, v - h * .42); g.quadraticCurveTo(w * .3, v - h * .55, w * .12, v - h * .34); g.quadraticCurveTo(-w * .1, v - h * .55, -w * .25, v - h * .34); g.quadraticCurveTo(-w * .4, v - h * .5, -w * .6, v - h * .4); g.fill(); }
    g.restore();
  }
  g.restore();
}
function yelkenli(g, x, y, s, renk) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(-40, 9, 84, 3);
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(3, -4); g.lineTo(3, -74); g.quadraticCurveTo(40, -30, 36, -4); g.fill(); g.fillStyle = renk; g.beginPath(); g.moveTo(-3, -4); g.lineTo(-3, -62); g.quadraticCurveTo(-26, -26, -26, -4); g.fill();
  g.fillStyle = '#b4472f'; g.beginPath(); g.moveTo(-36, 0); g.lineTo(42, 0); g.quadraticCurveTo(32, 16, 18, 16); g.lineTo(-20, 16); g.quadraticCurveTo(-32, 14, -36, 0); g.fill(); g.restore();
}
function semsiye(g, x, y, s, r1) {
  g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = 'rgba(120,70,20,.18)'; g.beginPath(); g.ellipse(-16, 3, 50, 8, 0, 0, 7); g.fill();
  g.rotate(.12); g.fillStyle = '#fff'; g.fillRect(-3, -92, 6, 96);
  g.save(); g.beginPath(); g.moveTo(-54, -78); g.quadraticCurveTo(-44, -124, 0, -126); g.quadraticCurveTo(44, -124, 54, -78); g.quadraticCurveTo(0, -92, -54, -78); g.clip(); g.fillStyle = r1; g.fillRect(-60, -130, 120, 60);
  g.fillStyle = '#fff'; for (const [a, b] of [[-34, -14], [8, 30]]) { g.beginPath(); g.moveTo(0, -128); g.lineTo(a, -70); g.lineTo(b, -70); g.fill(); } g.fillStyle = 'rgba(80,20,60,.14)'; g.fillRect(-60, -130, 40, 70); g.restore(); g.restore();
}
function kaktusCiz(g, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s, s); g.lineCap = 'round'; g.fillStyle = 'rgba(120,70,20,.18)'; g.beginPath(); g.ellipse(-8, 2, 34, 7, 0, 0, 7); g.fill();
  for (const [r, w, k] of [['#2f8f4a', 24, 0], ['#4fc472', 14, 3]]) { g.strokeStyle = r; g.lineWidth = w; g.beginPath(); g.moveTo(k, -2); g.lineTo(k, -88); g.moveTo(k, -30); g.quadraticCurveTo(k - 32, -30, k - 32, -58); g.moveTo(k, -44); g.quadraticCurveTo(k + 30, -44, k + 30, -72); g.stroke(); }
  g.fillStyle = '#ff6fa5'; g.beginPath(); g.arc(2, -102, 8, 0, 7); g.fill(); g.restore();
}
function palmiyeCiz(g, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s, s); g.lineCap = 'round'; g.strokeStyle = '#9a6a3a'; g.lineWidth = 14; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(4, -60, 22, -116); g.stroke(); g.strokeStyle = '#c08d55'; g.lineWidth = 6; g.beginPath(); g.moveTo(4, 0); g.quadraticCurveTo(8, -60, 25, -114); g.stroke();
  for (const [a, b, r] of [[-62, -96, 0], [-44, -146, 1], [22, -168, 0], [86, -146, 1], [104, -96, 0]]) { g.fillStyle = r ? '#5cc05a' : '#3a9a48'; g.beginPath(); g.moveTo(22, -118); g.quadraticCurveTo((22 + a) / 2 - 4, Math.min(-118, b) - 26, a, b); g.quadraticCurveTo((22 + a) / 2, (b - 118) / 2 + 6, 22, -118); g.fill(); }
  g.fillStyle = '#8a4f2a'; for (const u of [12, 28]) { g.beginPath(); g.arc(u, -108, 7, 0, 7); g.fill(); } g.restore();
}
function piramit(g, x, w, h) { g.fillStyle = '#e8b562'; g.beginPath(); g.moveTo(x - w / 2, 0); g.lineTo(x, -h); g.lineTo(x + w / 2, 0); g.fill(); g.fillStyle = '#cf9444'; g.beginPath(); g.moveTo(x - w / 2, 0); g.lineTo(x, -h); g.lineTo(x - w * .12, 0); g.fill(); }
function lolipop(g, x, y, s, a, b) {
  g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = '#fff'; g.fillRect(-4, -84, 8, 88); g.fillStyle = 'rgba(200,90,150,.25)'; g.fillRect(-4, -84, 3, 88);
  g.translate(0, -108); g.fillStyle = a; g.beginPath(); g.arc(0, 0, 36, 0, 7); g.fill(); g.fillStyle = b; for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(22, -8, 30, -20); g.arc(0, 0, 36, -.58, -.06); g.quadraticCurveTo(20, 4, 0, 0); g.fill(); g.restore(); }
  g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(14, -20, 9, 5, .6, 0, 7); g.fill(); g.restore();
}
function baston(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); g.lineCap = 'round'; const yol = () => { g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -74); g.quadraticCurveTo(0, -104, 24, -104); g.quadraticCurveTo(46, -104, 44, -80); }; yol(); g.strokeStyle = '#fff'; g.lineWidth = 15; g.stroke(); g.setLineDash([10, 16]); g.lineCap = 'butt'; yol(); g.strokeStyle = '#ff4f6f'; g.stroke(); g.restore(); }
function kekEv(g, x, y, s, a) { // kapkek ev
  g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = '#e2a765'; g.beginPath(); g.moveTo(-44, -44); g.lineTo(44, -44); g.lineTo(34, 6); g.lineTo(-34, 6); g.fill(); g.strokeStyle = '#c4843f'; g.lineWidth = 4; for (const u of [-26, -9, 9, 26]) { g.beginPath(); g.moveTo(u * 1.15, -42); g.lineTo(u * .9, 4); g.stroke(); }
  g.fillStyle = a; g.beginPath(); for (const [u, v, r] of [[-30, -50, 22], [0, -52, 24], [30, -50, 22], [-14, -74, 22], [16, -74, 21], [2, -94, 16]]) { g.moveTo(u + r, v); g.arc(u, v, r, 0, 7); } g.fill(); g.fillStyle = '#ff3b5c'; g.beginPath(); g.arc(3, -114, 10, 0, 7); g.fill(); g.fillStyle = '#7a4a34'; g.beginPath(); g.roundRect(-10, -26, 20, 32, [10, 10, 0, 0]); g.fill();
  g.fillStyle = '#fff'; for (const [u, v] of [[-26, -58], [24, -60], [-6, -78], [14, -88]]) { g.beginPath(); g.arc(u, v, 3, 0, 7); g.fill(); } g.restore();
}
function mercan(g, x, y, s, r) { g.save(); g.translate(x, y); g.scale(s, s); g.lineCap = 'round'; g.strokeStyle = r; const dal = (x, y, a, b, n) => { const u = x + Math.cos(a) * b, v = y + Math.sin(a) * b; g.lineWidth = 5 + n * 5; g.beginPath(); g.moveTo(x, y); g.lineTo(u, v); g.stroke(); if (n) { dal(u, v, a - .5, b * .74, n - 1); dal(u, v, a + .45, b * .7, n - 1); } }; dal(0, 4, -Math.PI / 2, 40, 2); g.restore(); }
function yosun(g, x, y, h, a, b) { g.lineCap = 'round'; for (let i = 0; i < 4; i++) { const u = x + i * 13, k = h * (.7 + rnd(i + x) * .5); g.strokeStyle = i % 2 ? a : b; g.lineWidth = 9; g.beginPath(); g.moveTo(u, y + 6); g.bezierCurveTo(u - 16, y - k * .35, u + 18, y - k * .65, u + (i % 2 ? -6 : 8), y - k); g.stroke(); } }
function gezegen(g, x, y, r, a, b, halka) {
  g.save(); g.translate(x, y); g.fillStyle = b; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.save(); g.clip(); g.fillStyle = a; g.beginPath(); g.arc(r * .22, -r * .22, r, 0, 7); g.fill(); g.fillStyle = b; g.globalAlpha = .5; for (const [u, v, q] of [[-.2, -.3, .16], [.4, .1, .22], [-.4, .35, .14]]) { g.beginPath(); g.ellipse(u * r, v * r, q * r * 1.5, q * r, .2, 0, 7); g.fill(); } g.restore();
  if (halka) { g.strokeStyle = halka; g.lineWidth = r * .16; g.beginPath(); g.ellipse(0, 0, r * 1.7, r * .42, -.3, .1, Math.PI - .1); g.stroke(); } g.restore();
}
function roketCiz(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = '#d5313f'; for (const u of [-1, 1]) { g.beginPath(); g.moveTo(u * 14, -44); g.quadraticCurveTo(u * 38, -30, u * 34, 2); g.lineTo(u * 14, -10); g.fill(); } g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, -128); g.quadraticCurveTo(32, -84, 20, -8); g.lineTo(-20, -8); g.quadraticCurveTo(-32, -84, 0, -128); g.fill(); g.fillStyle = '#dcd6f2'; g.beginPath(); g.moveTo(0, -128); g.quadraticCurveTo(-32, -84, -20, -8); g.lineTo(-7, -8); g.quadraticCurveTo(-14, -84, 0, -128); g.fill(); g.fillStyle = '#ff5a4d'; g.beginPath(); g.moveTo(0, -128); g.quadraticCurveTo(15, -108, 20, -88); g.lineTo(-20, -88); g.quadraticCurveTo(-15, -108, 0, -128); g.fill(); g.fillStyle = '#3f8ef0'; g.beginPath(); g.arc(2, -62, 10, 0, 7); g.fill(); g.restore(); }
function kubbe(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = 'rgba(160,230,255,.55)'; g.beginPath(); g.arc(0, 0, 46, Math.PI, 0); g.fill(); g.fillStyle = '#ffe27a'; for (const u of [-20, 0, 20]) g.fillRect(u - 5, -22, 10, 12); g.strokeStyle = '#e8ecff'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 46, Math.PI, 0); g.stroke(); g.fillStyle = '#b7bfe8'; g.fillRect(-54, -4, 108, 10); g.restore(); }
function mantarCiz(g, x, y, s, r) { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = '#fff0d8'; g.beginPath(); g.moveTo(-10, 2); g.quadraticCurveTo(-6, -20, -9, -34); g.lineTo(9, -34); g.quadraticCurveTo(6, -20, 10, 2); g.fill(); g.fillStyle = r; g.beginPath(); g.moveTo(-34, -28); g.quadraticCurveTo(-30, -66, 0, -66); g.quadraticCurveTo(30, -66, 34, -28); g.quadraticCurveTo(0, -20, -34, -28); g.fill(); g.fillStyle = '#fff'; for (const [a, b, q] of [[-14, -44, 5], [6, -54, 6], [18, -38, 5]]) { g.beginPath(); g.arc(a, b, q, 0, 7); g.fill(); } g.restore(); }
const KATMAN = [
  [ // Bahçe
    { p: .08, ciz: (g, t) => { t([[180, 620, 330], [760, 760, 430], [1220, 520, 280]], ([x, w, h]) => dag(g, x, w, h, '#a9dcec', '#8cc9e2', h > 300 && ['#ffffff', '#dff2fb'])); tepe(g, -90, [[2, 26, 1], [3, 14, 2]], '#a5e0b4', '#c4edb8'); } },
    { p: .22, ciz: (g, t) => { const d = [[2, 34, .4], [3, 20, 2.2]]; tepe(g, -96, d, '#7fd06a', '#a8e07c'); t([[120, .72, 0], [330, .6, 1], [820, .78, 2], [1130, .62, 0]], ([x, s, r]) => ev(g, x, tepeY(-96, d, x) + 10, s, '#fff4dc', '#f0d6b4', ['#ff6b4a', '#ff9a3d', '#e85a7a'][r], ['#cf4632', '#d9721f', '#b83c60'][r], '#ffe27a')); t([[40, .6], [220, .55], [420, .7], [600, .62], [700, .8], [950, .6], [1040, .72], [1260, .66], [1340, .5]], ([x, s]) => agac(g, x, tepeY(-96, d, x) + 12, s, '#5cbc4e', '#3f9f47')); } },
    { p: .48, ciz: (g, t) => { const d = [[3, 16, 1], [5, 9, 3]]; t([[190, 1.45, 1], [720, 1.6, 0], [1200, 1.35, 1]], ([x, s, m]) => agac(g, x, 6, s, '#4fb945', '#2f8f3d', m ? '#ff4b4b' : '#ffb52e')); tepe(g, -24, d, '#4caf3f', '#5dc048'); t([[70, 0], [330, 1], [470, 2], [610, 0], [900, 1], [1030, 2], [1330, 0]], ([x, r]) => { for (let i = 0; i < 4; i++) { const u = x + i * 17 - 20, v = tepeY(-24, d, (u + KW) % KW) - 6 - (i % 2) * 8; g.strokeStyle = '#2f8f3d'; g.lineWidth = 3; g.beginPath(); g.moveTo(u, v); g.lineTo(u, v + 22); g.stroke(); g.fillStyle = ['#ff6f9c', '#ffffff', '#ffd94a'][r]; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(u + Math.cos(k * 1.257) * 5, v + Math.sin(k * 1.257) * 5, 4, 0, 7); g.fill(); } g.fillStyle = r === 2 ? '#e8842a' : '#ffc83d'; g.beginPath(); g.arc(u, v, 3.4, 0, 7); g.fill(); } }); } }
  ],
  [ // Göl
    { p: .06, ciz: (g, t) => { t([[240, 640, 340], [900, 820, 460], [1290, 480, 270]], ([x, w, h]) => dag(g, x, w, h, '#8fc7d6', '#74b2c8', ['#ffffff', '#d7edf2'])); const gr = g.createLinearGradient(0, -130, 0, 40); gr.addColorStop(0, '#2fb9c6'); gr.addColorStop(1, '#0f93ae'); g.fillStyle = gr; g.fillRect(0, -130, KW, 200); g.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 46; i++) { const y = -124 + rnd(i) * 120, w = 14 + (y + 130) * .3; g.fillRect(rnd(i + 90) * (KW - w), y, w, 2.5); } } },
    { p: .2, ciz: (g, t) => t([[190, -74, .8, '#ff6b5a'], [640, -98, .5, '#ffc93d'], [980, -58, 1, '#ff8fb0'], [1290, -92, .55, '#5a7be0']], ([x, y, s, r]) => yelkenli(g, x, y, s, r)) },
    { p: .5, ciz: (g, t) => { const d = [[2, 12, 0], [3, 7, 2]]; tepe(g, -26, d, '#f7cf7c', '#ffdf9a'); t([[260, 1.25, '#ff5a5f'], [780, 1.35, '#2bb0c9'], [1180, 1.2, '#ff9f2e']], ([x, s, r]) => semsiye(g, x, tepeY(-26, d, x) + 12, s, r)); t([[60], [480], [560], [1000], [1330]], ([x]) => { for (let i = 0; i < 6; i++) { const u = x + i * 9 - 22, h = 54 + rnd(i + x) * 40, e = (i - 2.5) * 4; g.strokeStyle = i % 2 ? '#3fa36a' : '#5cc07c'; g.lineWidth = 4; g.beginPath(); g.moveTo(u, 0); g.quadraticCurveTo(u, -h * .6, u + e, -h); g.stroke(); if (i % 2) { g.fillStyle = '#9a5a34'; g.beginPath(); g.ellipse(u + e, -h, 5, 13, e * .02, 0, 7); g.fill(); } } }); } }
  ],
  [ // Karlı dağ
    { p: .07, ciz: (g, t) => { t([[90, 620, 380], [560, 820, 540], [1080, 700, 430]], ([x, w, h]) => dag(g, x, w, h, '#a088d8', '#7d69c2', ['#fff2f4', '#cfc0ee'])); tepe(g, -80, [[2, 24, 0], [3, 16, 1]], '#a99be0', '#c9bdf0'); } },
    { p: .24, ciz: (g, t) => { const d = [[2, 30, 1.4], [3, 16, 0]]; tepe(g, -84, d, '#cfc9f5', '#e5e1ff'); t([[240, .7], [860, .74], [960, .56]], ([x, s]) => ev(g, x, tepeY(-84, d, x) + 10, s, '#8a5c9c', '#704886', '#fbf9ff', '#c9c2ee', '#ffd45a')); t([[60, .7], [140, .55], [360, .8], [450, .6], [600, .72], [690, .9], [780, .5], [1080, .8], [1190, .62], [1310, .85]], ([x, s]) => cam(g, x, tepeY(-84, d, x) + 10, s, '#3f8a94', '#2f6b82', '#f5f3ff')); } },
    { p: .5, ciz: (g, t) => { t([[150, 1.6], [560, 1.35], [700, 1.75], [1150, 1.5]], ([x, s]) => cam(g, x, 0, s, '#2b7480', '#1f5a70', '#ffffff')); tepe(g, -22, [[3, 13, 1], [5, 7, 2]], '#e6e3ff', '#f4f2ff'); } }
  ],
  [ // Orman (sonbahar)
    { p: .08, ciz: (g, t) => { t([[200, 700, 360], [820, 820, 420], [1260, 560, 300]], ([x, w, h]) => dag(g, x, w, h, '#e9b48a', '#d9997a', 0)); tepe(g, -92, [[2, 26, 1], [3, 14, 2]], '#e8b060', '#f5cf8a'); } },
    { p: .22, ciz: (g, t) => { const d = [[2, 32, .4], [3, 18, 2.2]], R = [['#ffb937', '#e0901c'], ['#f0752e', '#c9521c'], ['#d8433c', '#a82c30'], ['#9fb63a', '#768c25']]; tepe(g, -92, d, '#d9943c', '#edb75c'); t([[470, .8, 0], [1010, .66, 1]], ([x, s, r]) => ev(g, x, tepeY(-92, d, x) + 10, s, '#c98f5c', '#a87043', ['#7a4a34', '#8a3f34'][r], '#5f3628', '#ffe27a')); t([[30, .8, 0], [120, .66, 1], [210, .9, 2], [310, .7, 0], [390, .6, 3], [570, .82, 1], [660, .7, 0], [760, .92, 2], [850, .66, 3], [930, .78, 0], [1100, .8, 1], [1190, .68, 2], [1290, .9, 0], [1370, .6, 1]], ([x, s, r]) => agac(g, x, tepeY(-92, d, x) + 12, s, ...R[r])); } },
    { p: .48, ciz: (g, t) => { const d = [[3, 15, 1], [5, 9, 3]]; t([[140, 1.55, '#f58a2e', '#cf6420'], [640, 1.4, '#ffc23f', '#e0921c'], [1080, 1.65, '#dd4b3e', '#ad3030']], ([x, s, a, b]) => agac(g, x, 6, s, a, b)); t([[380, 1.15], [880, 1.3]], ([x, s]) => cam(g, x, 4, s, '#5aa05a', '#3f7f4c')); tepe(g, -22, d, '#b98a2c', '#cfa23a'); t([[260, .9, '#ff5a4d'], [310, .6, '#ff8a4d'], [760, .8, '#d9534f'], [1210, 1, '#ff5a4d'], [1262, .6, '#ffb04d']], ([x, s, r]) => mantarCiz(g, x, tepeY(-22, d, x) + 8, s, r)); } }
  ],
  [ // Çöl
    { p: .07, ciz: (g, t) => { t([[300, 560, 330], [560, 380, 220], [1080, 640, 380]], ([x, w, h]) => piramit(g, x, w, h)); tepe(g, -70, [[2, 26, 1], [3, 14, 2]], '#f2c878', '#f8d998'); } },
    { p: .22, ciz: (g, t) => { const d = [[2, 30, .4], [3, 16, 2.2]]; tepe(g, -84, d, '#efb95e', '#f6cd80'); t([[170, .75], [240, .55], [900, .8], [980, .6], [830, .5]], ([x, s]) => palmiyeCiz(g, x, tepeY(-84, d, x) + 10, s)); t([[430, .5], [610, .66], [1180, .6], [1290, .46]], ([x, s]) => kaktusCiz(g, x, tepeY(-84, d, x) + 10, s)); g.fillStyle = '#39bcd0'; g.beginPath(); g.ellipse(900, tepeY(-84, d, 900) + 30, 130, 14, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(850, tepeY(-84, d, 900) + 26, 60, 3); } },
    { p: .5, ciz: (g, t) => { const d = [[2, 14, 0], [3, 9, 2]]; t([[210, 1.25], [820, 1.4], [1220, 1.05]], ([x, s]) => kaktusCiz(g, x, 4, s)); t([[520, 1.3]], ([x, s]) => palmiyeCiz(g, x, 6, s)); tepe(g, -22, d, '#e8ad50', '#f3c573'); } }
  ],
  [ // Şeker Diyarı
    { p: .07, ciz: (g, t) => { t([[180, 640, 360, '#ffb8dc', '#f79cc9'], [760, 780, 460, '#c8e8ff', '#a9d3f5'], [1240, 540, 310, '#ffe2a8', '#f5cb84']], ([x, w, h, a, b]) => dag(g, x, w, h, a, b, ['#ffffff', '#fff0f8'])); tepe(g, -84, [[2, 26, 1], [3, 14, 2]], '#ffc4e2', '#ffdcee'); } },
    { p: .22, ciz: (g, t) => { const d = [[2, 32, .4], [3, 18, 2.2]]; tepe(g, -90, d, '#b5ecd0', '#d2f7e2'); t([[330, .8, '#ff9ccb'], [720, .95, '#c9a9ff'], [1180, .78, '#8fd8ff']], ([x, s, r]) => kekEv(g, x, tepeY(-90, d, x) + 10, s, r)); t([[90, .7, '#ff6f9c', '#ffd1e2'], [200, .55, '#7fd0ff', '#fff'], [500, .72, '#ffb937', '#fff3c4'], [600, .55, '#a457e8', '#e6d0ff'], [900, .7, '#35c79a', '#d6fff0'], [1020, .58, '#ff6f9c', '#fff'], [1320, .66, '#ffb937', '#fff']], ([x, s, a, b]) => lolipop(g, x, tepeY(-90, d, x) + 10, s, a, b)); } },
    { p: .5, ciz: (g, t) => { const d = [[3, 14, 1], [5, 8, 3]]; t([[160, 1.3, '#ff5c8a', '#fff'], [700, 1.45, '#8a63e0', '#e6d6ff'], [1190, 1.25, '#2bb0e0', '#d6f4ff']], ([x, s, a, b]) => lolipop(g, x, 4, s, a, b)); t([[430, 1.1], [480, .85], [950, 1.15]], ([x, s]) => baston(g, x, 4, s)); tepe(g, -22, d, '#ff9ed0', '#ffbfe0'); } }
  ],
  [ // Deniz Altı
    { p: .06, ciz: (g, t) => { t([[220, 620, 330], [820, 780, 400], [1260, 500, 260]], ([x, w, h]) => dag(g, x, w, h, '#2f86c4', '#2574b0', 0)); g.fillStyle = 'rgba(190,240,255,.5)'; t([[120, -420, 1], [170, -440, .8], [210, -405, .9], [760, -500, 1], [810, -480, .7], [1150, -380, .9], [1190, -400, .8]], ([x, y, s]) => { g.beginPath(); g.ellipse(x, y, 15 * s, 8 * s, 0, 0, 7); g.moveTo(x - 12 * s, y); g.lineTo(x - 25 * s, y - 9 * s); g.lineTo(x - 25 * s, y + 9 * s); g.fill(); }); tepe(g, -80, [[2, 24, 1], [3, 14, 2]], '#3f9fd0', '#66bfe0'); } },
    { p: .22, ciz: (g, t) => { const d = [[2, 30, .4], [3, 16, 2.2]]; tepe(g, -84, d, '#4fb8c8', '#8fdcd8'); t([[120, .8, '#ff8fb0'], [280, .62, '#ffb04d'], [560, .9, '#e06bd0'], [760, .7, '#ff7a66'], [1000, .85, '#ffb04d'], [1240, .75, '#ff8fb0']], ([x, s, r]) => mercan(g, x, tepeY(-84, d, x) + 10, s, r)); t([[200, 90], [420, 120], [660, 84], [880, 110], [1120, 96], [1340, 120]], ([x, h]) => yosun(g, x, tepeY(-84, d, x) + 8, h, '#2fa07a', '#248a70')); } },
    { p: .5, ciz: (g, t) => { const d = [[3, 14, 1], [5, 8, 3]]; t([[180, 1.6, '#ff6f91'], [720, 1.4, '#ff9f3d'], [1160, 1.7, '#c95fd8']], ([x, s, r]) => mercan(g, x, 6, s, r)); t([[340, 170], [500, 130], [900, 180], [1300, 150]], ([x, h]) => yosun(g, x, 4, h, '#3fc48a', '#2aa273')); tepe(g, -20, d, '#f0c987', '#f9dca6'); } }
  ],
  [ // Uzay
    { p: .04, ciz: (g, t) => { t([[240, -430, 62, '#ffc98f', '#e0935c', 'rgba(255,230,190,.85)'], [860, -500, 38, '#8fe3d0', '#4fb5a8', 0], [1210, -390, 80, '#7fb8ff', '#4a7fe0', 0]], ([x, y, r, a, b, h]) => gezegen(g, x, y, r, a, b, h)); t([[420, 700, 260], [1080, 820, 320]], ([x, w, h]) => dag(g, x, w, h, '#7d63c0', '#6750aa', 0)); tepe(g, -72, [[2, 24, 1], [3, 14, 2]], '#8a74cc', '#a690dd'); } },
    { p: .22, ciz: (g, t) => { const d = [[2, 28, .4], [3, 15, 2.2]]; tepe(g, -80, d, '#a093d8', '#beb3ea'); g.fillStyle = 'rgba(90,75,150,.35)'; t([[100, 30], [330, 22], [640, 36], [900, 24], [1200, 30]], ([x, r]) => { g.beginPath(); g.ellipse(x, tepeY(-80, d, x) + 34, r, r * .32, 0, 0, 7); g.fill(); }); t([[230, .9], [1050, .8]], ([x, s]) => roketCiz(g, x, tepeY(-80, d, x) + 8, s)); t([[500, .8], [590, .56], [1290, .7]], ([x, s]) => kubbe(g, x, tepeY(-80, d, x) + 8, s)); } },
    { p: .5, ciz: (g, t) => { const d = [[3, 13, 1], [5, 7, 3]]; t([[760, 1.4]], ([x, s]) => roketCiz(g, x, 0, s)); t([[180, 90, 70], [420, 60, 46], [1130, 100, 80], [1230, 54, 40]], ([x, w, h]) => { g.fillStyle = '#7a6cc0'; g.beginPath(); g.moveTo(x - w, 10); g.quadraticCurveTo(x - w * .8, -h, x, -h); g.quadraticCurveTo(x + w * .9, -h, x + w, 10); g.fill(); g.fillStyle = '#9587d4'; g.beginPath(); g.moveTo(x - w * .3, 10); g.quadraticCurveTo(x - w * .1, -h * .9, x + w * .1, -h * .96); g.quadraticCurveTo(x + w * .9, -h * .8, x + w, 10); g.fill(); }); tepe(g, -20, d, '#b3a8e2', '#cbc2f0'); } }
  ]
];
const katmanBellek = {};
function katmanlar(d, olcek, gok) {
  const o = Math.min(1.5, Math.max(.5, Math.round(olcek * 4) / 4)), ad = q => d + '/' + q + '/' + gok, k = ad(o); for (let q = o; q <= 1.5; q += .25) if (katmanBellek[ad(q)]) return katmanBellek[ad(q)]; // çizim hafifleyince büyük resimler yeniden yapılmaz
  if (!katmanBellek[k]) { const e = Object.keys(katmanBellek); if (e.length > 3) delete katmanBellek[e[0]]; } // telefonun belleği dolmasın: en çok dört dünya hazır durur
  return katmanBellek[k] ||= KATMAN[d].map((K, i) => { // uzak katmanlar küçük çizilir, büyütülünce yumuşar (alan derinliği)
    const c = document.createElement('canvas'), q = o * [.36, .55, .85][i]; c.width = KW * q; c.height = (KUP + KALT) * q;
    const g = c.getContext('2d'); g.scale(q, q); g.translate(0, KUP); g.lineCap = g.lineJoin = 'round';
    const tekrar = (dizi, f) => dizi.forEach(n => { for (const dx of [-KW, 0, KW]) { if (n[0] + dx < -460 || n[0] + dx > KW + 460) continue; g.save(); g.translate(dx, 0); f(n); g.restore(); } });
    K.ciz(g, tekrar); if (gok) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = GOK[gok].tul; g.fillRect(0, 0, c.width, c.height); } return { c, p: K.p };
  });
}
const bulutKalip = {};
function bulutBas(g, x, y, s, R) { // bulut iki kırpmalı bir çizimdir, her karede altı tanesi yerine bir kez çizilip basılır
  const o = Math.min(2.5, Math.ceil(g.getTransform().a * 2.4) / 2), k = R + '/' + o, c = bulutKalip[k] ||= (() => { const c = document.createElement('canvas'); c.width = 170 * o; c.height = 90 * o; const q = c.getContext('2d'); q.scale(o, o); bulutCiz(q, 82, 60, 1, R); return c; })();
  g.drawImage(c, x - 82 * s, y - 60 * s, 170 * s, 90 * s);
}
function bulutCiz(g, x, y, s, [a, b]) {
  g.save(); g.translate(x, y); g.scale(s, s); const yol = () => { g.beginPath(); for (const [u, v, r] of [[-46, 0, 24], [-14, -18, 34], [26, -10, 30], [56, 4, 20]]) { g.moveTo(u + r, v); g.arc(u, v, r, 0, 7); } g.rect(-48, 0, 106, 24); };
  g.save(); g.beginPath(); g.rect(-90, -70, 190, 94); g.clip(); yol(); g.fillStyle = b; g.fill(); g.clip(); g.fillStyle = a; g.beginPath(); g.ellipse(14, -20, 66, 34, 0, 0, 7); g.fill(); g.restore(); g.restore();
}
// Kâğıt fener: ışığıyla birlikte bir kez çizilir, sonra resim olarak basılır
const fenerler = {};
function fenerBas(g, x, y, s, i) {
  const c = fenerler[i] ||= (() => { const c = document.createElement('canvas'), q = c.getContext('2d'), [a, b] = [['#ffb347', '#ffe9a8'], ['#ff7a5c', '#ffd9a0'], ['#ff8fb8', '#ffe3d0']][i]; c.width = c.height = 240; q.translate(120, 120); q.scale(1.6, 1.6); const ay = q.createRadialGradient(0, 0, 6, 0, 0, 72); ay.addColorStop(0, 'rgba(255,214,120,.65)'); ay.addColorStop(1, 'rgba(255,190,100,0)'); q.fillStyle = ay; q.fillRect(-75, -75, 150, 150);
    const gr = q.createLinearGradient(0, -26, 0, 26); gr.addColorStop(0, a); gr.addColorStop(1, b); q.fillStyle = gr; q.beginPath(); q.moveTo(-17, -20); q.quadraticCurveTo(0, -31, 17, -20); q.quadraticCurveTo(25, 4, 14, 24); q.lineTo(-14, 24); q.quadraticCurveTo(-25, 4, -17, -20); q.fill(); q.fillStyle = 'rgba(150,50,40,.55)'; q.fillRect(-14, 22, 28, 4); q.fillStyle = '#fff8d6'; q.beginPath(); q.ellipse(0, 14, 7, 9, 0, 0, 7); q.fill(); return c; })();
  g.drawImage(c, x - 75 * s, y - 75 * s, 150 * s, 150 * s);
}
// Gök, güneş, bulutlar ve uzak katmanlar. cx: kamera, t: saniye, gok: GOK'taki sıra, yuk: kameranın yükseldiği kadar (yakın katman daha çok iner)
const yildizlar = (g, w, h, cx, t, n = 70) => { g.fillStyle = '#fff'; for (let i = 0; i < n; i++) { g.globalAlpha = .3 + Math.abs(Math.sin(t * .9 + i * 1.7)) * .7; g.beginPath(); g.arc(((rnd(i) * w * 1.1 - cx * .01) % w + w) % w, rnd(i + 99) * h, .9 + rnd(i + 7) * 2, 0, 7); g.fill(); } g.globalAlpha = 1; };
function arkaCiz(g, d, w, h, gy, cx, t, olcek, gok = 0, yuk = 0) {
  const D = DUNYA[d], gr = g.createLinearGradient(0, gy - Math.max(760, gy), 0, gy), gece = gok === 1, G0 = GOK[gok].gok || D.gok;
  G0.forEach((r, i) => gr.addColorStop([0, .62, 1][i], r)); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const sx = w * .8, sy = Math.max(95, gy - 560), R = 52, uzay = d === 7, deniz = d === 6;
  if (uzay || gece) yildizlar(g, w, Math.max(200, gy - 120), cx, t); if (gok === 3) yildizlar(g, w, Math.max(160, gy * .45), cx, t, 26);
  if (deniz && !gok) { g.fillStyle = '#fff'; for (let i = 0; i < 5; i++) { const x = w * (i * .24 - .05) + Math.sin(t * .5 + i) * 18; g.globalAlpha = .1 + .05 * Math.sin(t * .8 + i * 2); g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 70, 0); g.lineTo(x - 60, gy); g.lineTo(x - 210, gy); g.fill(); } g.globalAlpha = 1; }
  else if (gece && !uzay) { g.fillStyle = '#fff3c4'; g.globalAlpha = .18; g.beginPath(); g.arc(sx, sy, R * 1.5, 0, 7); g.fill(); g.globalAlpha = 1; g.beginPath(); g.arc(sx, sy, R * .8, 0, 7); g.fill(); g.fillStyle = '#e9d596'; for (const [a, b, r] of [[-12, -8, 8], [14, 12, 6], [8, -20, 5]]) { g.beginPath(); g.arc(sx + a, sy + b, r, 0, 7); g.fill(); } }
  else if (!uzay || gok > 1) {
    g.fillStyle = D.gunes[1]; g.globalAlpha = .22; for (const k of [2.3, 1.6]) { g.beginPath(); g.arc(sx, sy, R * k, 0, 7); g.fill(); } g.globalAlpha = 1;
    g.fillStyle = D.gunes[1]; g.beginPath(); g.arc(sx, sy, R, 0, 7); g.fill(); g.fillStyle = D.gunes[0]; g.beginPath(); g.arc(sx + 7, sy - 7, R * .78, 0, 7); g.fill();
  }
  if (gok === 2) { const kr = Math.min(w * .66, gy * .74, 560); g.globalAlpha = .82; ['#ff7f86', '#ffb45c', '#ffe46e', '#93dd86', '#79c2ff', '#b592ff'].forEach((r, i) => { g.strokeStyle = r; g.lineWidth = 20; g.beginPath(); g.arc(w * .46, gy - 30, kr - i * 19, Math.PI, 0); g.stroke(); }); g.globalAlpha = 1; } // gökkuşağı bütün göğü sarar
  if ((d === 0 || d === 5) && !gok) { const kx = w * .42 - cx * .02 % 60, ky = gy - 40, kr = Math.min(w * .62, 430); g.globalAlpha = .5; ['#ff8f8f', '#ffc06b', '#ffe987', '#a6e59a', '#8fd0ff', '#c3a6ff'].forEach((r, i) => { g.strokeStyle = r; g.lineWidth = 15; g.beginPath(); g.arc(kx, ky, kr - i * 14, Math.PI, 0); g.stroke(); }); g.globalAlpha = 1; }
  if (!uzay && !deniz) for (let i = 0; i < 6; i++) { const W = w + 320, x = ((rnd(i + 3) * W + i * 210 - cx * (.03 + i * .008) - t * (4 + i)) % W + W) % W - 160; bulutBas(g, x, gy - 330 - rnd(i + 8) * Math.max(240, gy - 460), .62 + rnd(i) * .6, GOK[gok].bulut || D.bulut); }
  if (gok === 3) for (let i = 0; i < 9; i++) { const W = w + 160, s = .45 + rnd(i + 21) * .75, x = ((rnd(i + 33) * W + i * 170 - cx * (.03 + s * .05) + Math.sin(t * .6 + i) * 12) % W + W) % W - 80, H = gy - 40; fenerBas(g, x, H - (rnd(i + 51) * H + t * (7 + s * 8)) % H, s, i % 3); } // yükselen fenerler
  for (const K of katmanlar(d, olcek, gok)) { let x = -((cx * K.p) % KW); if (x > 0) x -= KW; for (; x < w; x += KW) g.drawImage(K.c, x - 1, gy - KUP + yuk * (.5 + K.p * .8), KW + 2, KUP + KALT); }
}
// Zemin: x0..x1 arası toprak
function zeminCiz(g, d, x0, x1, gor0, gor1, alt) {
  const D = DUNYA[d], a = Math.max(x0, gor0 - 40), b = Math.min(x1, gor1 + 40); if (b <= a) return;
  g.save(); g.beginPath(); g.roundRect(x0, 0, x1 - x0, alt + 60, 26); g.clip();
  const gr = g.createLinearGradient(0, 0, 0, Math.max(300, alt)); gr.addColorStop(0, D.toprak); gr.addColorStop(1, D.toprakKoyu); g.fillStyle = gr; g.fillRect(a, 0, b - a, alt + 60);
  for (let i = Math.floor(a / 130); i * 130 < b + 60; i++) for (let j = 0; j < Math.ceil(alt / 100); j++) {
    const n = i * 7 + j * 31, x = i * 130 + rnd(n) * 90, y = 72 + j * 96 + rnd(n + 1) * 46, r = rnd(n + 2);
    if (r < .5) { g.fillStyle = D.leke; g.beginPath(); g.ellipse(x, y, 14 + r * 26, 9 + r * 12, 0, 0, 7); g.fill(); }
    else if (r < .74) { g.fillStyle = D.toprakKoyu; g.beginPath(); g.ellipse(x, y, 16, 12, .3, 0, 7); g.fill(); g.fillStyle = D.leke; g.beginPath(); g.ellipse(x + 3, y - 3, 11, 7, .3, 0, 7); g.fill(); }
    else if (r < .84 && Array.isArray(D.gomulu)) { g.save(); g.translate(x, y); g.rotate(r * 5); D.gomulu.forEach((c, k) => { g.fillStyle = c; g.beginPath(); g.ellipse(k * 17 - 17, k % 2 * 7, 8, 6.5, 0, 0, 7); g.fill(); g.strokeStyle = '#5fae3f'; g.lineWidth = 3; g.beginPath(); g.moveTo(k * 17 - 17, k % 2 * 7 - 6); g.lineTo(k * 17 - 14, k % 2 * 7 - 14); g.stroke(); }); g.restore(); } // turp, havuç
    else if (r < .84 && D.gomulu === 'yildiz') { g.save(); g.translate(x, y); g.rotate(r * 9); g.scale(.17, .17); g.fillStyle = '#ffd98a'; g.fill(yolBellek[YILDIZ_YOL] ||= new Path2D(YILDIZ_YOL)); g.restore(); }
    else if (r < .84 && ([0, 2, 3].includes(d) || D.gomulu === 'kemik')) { g.save(); g.translate(x, y); g.rotate(r * 9); g.fillStyle = '#fff6e6'; g.beginPath(); g.roundRect(-15, -4, 30, 8, 4); g.fill(); for (const s of [-15, 15]) for (const q of [-4, 4]) { g.beginPath(); g.arc(s, q, 6, 0, 7); g.fill(); } g.restore(); }
    else if (r < .84 && (d === 5 || D.gomulu === 'konfeti')) { ['#ff6fa5', '#7fd0ff', '#ffe27a', '#fff'].forEach((c, k) => { g.save(); g.translate(x + (k % 2) * 24, y + k * 9); g.rotate(rnd(n + k) * 6); g.fillStyle = c; g.beginPath(); g.roundRect(-8, -3, 16, 6, 3); g.fill(); g.restore(); }); }
    else if (r < .84 && [1, 4, 6].includes(d)) { g.save(); g.translate(x, y); g.rotate(r * 9); g.fillStyle = '#ff9a7a'; g.beginPath(); for (let k = 0; k < 10; k++) { const q = k % 2 ? 7 : 16; g.lineTo(Math.cos(k * .628) * q, Math.sin(k * .628) * q); } g.fill(); g.restore(); }
  }
  g.fillStyle = D.ustKoyu; g.beginPath(); g.moveTo(a, 0); g.lineTo(a, 30); for (let i = Math.floor(a / 34); i * 34 < b; i++) g.arc(i * 34 + 17, 29, 17, Math.PI, 0, true); g.lineTo(b, 0); g.fill();
  g.fillStyle = D.ust; g.beginPath(); g.moveTo(a, 0); g.lineTo(a, 21); for (let i = Math.floor(a / 34); i * 34 < b; i++) g.arc(i * 34 + 17, 21, 17, Math.PI, 0, true); g.lineTo(b, 0); g.fill();
  g.fillStyle = D.ustAcik; g.fillRect(a, 0, b - a, 8);
  g.restore();
  if (d === 0) { g.strokeStyle = D.ust; g.lineWidth = 4; g.lineCap = 'round'; for (let i = Math.floor(a / 56); i * 56 < b; i++) { const x = i * 56 + rnd(i) * 40; if (x < x0 + 24 || x > x1 - 24) continue; g.beginPath(); g.moveTo(x, 2); g.quadraticCurveTo(x - 2, -7, x - 6, -11); g.moveTo(x + 5, 2); g.quadraticCurveTo(x + 6, -9, x + 10, -13); g.stroke(); } }
}
function suCiz(g, d, x0, x1, t, alt) {
  const D = DUNYA[d], gr = g.createLinearGradient(0, 20, 0, alt); gr.addColorStop(0, D.suAcik); gr.addColorStop(.25, D.su); gr.addColorStop(1, '#0b4f86');
  g.save(); g.globalAlpha = .86; g.fillStyle = gr; g.beginPath(); g.moveTo(x0 - 14, alt + 60); for (let x = x0 - 14; x <= x1 + 14; x += 10) g.lineTo(x, 26 + Math.sin(x * .045 + t * 3) * 4); g.lineTo(x1 + 14, alt + 60); g.fill(); g.globalAlpha = 1;
  g.strokeStyle = '#fff'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); for (let x = x0 - 6; x <= x1 + 6; x += 10) g.lineTo(x, 26 + Math.sin(x * .045 + t * 3) * 4); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.4)'; for (let i = 0; i < (x1 - x0) / 60; i++) { g.beginPath(); g.arc(x0 + 30 + i * 60, 70 + ((rnd(i) * 200 - t * 26) % 180 + 180) % 180, 3 + rnd(i + 5) * 4, 0, 7); g.fill(); }
  g.restore();
}
