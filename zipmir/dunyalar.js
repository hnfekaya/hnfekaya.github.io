// Yolun sonradan eklenen dünyaları. Bir dünyanın her şeyi burada tek kayıtta durur; yeni dünya eklemek için YENI_DUNYA'nın sonuna bir kayıt eklemek yeter.
// Sona eklenince eski seviyelerin numarası değişmez: yolu bitirmiş çocuk kaldığı yerden yeni dünyaya girer.
// Kayıtta renkler dunya.js'teki gibidir. Ötekiler:
//   arkadas: uçuşun sonunda bulunan arkadaş [resim, ad]. engel: tas (duran) ve kirpi (kıpırdayan) engelin resmi. Resimler resimler.js'te
//   ezgi: dünyanın müziği (sesler.js). dekor: haritadaki süsler [çizim, ek değerler]. gomulu: toprağın içindeki küçük şeyler. hava: havada uçuşanlar. katman: uzaktan yakına üç arka plan
const YENI_DUNYA = (() => {
  const dol = (g, yol, renk) => { g.fillStyle = renk; g.fill(yolBellek[yol] ||= new Path2D(yol)); };
  const yerinde = (g, x, y, s, f) => { g.save(); g.translate(x, y); g.scale(s, s); f(); g.restore(); };
  const nokta = (g, x, y, r, renk) => { g.fillStyle = renk; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const cizgi = (g, renk, w, ...n) => { g.strokeStyle = renk; g.lineWidth = w; g.beginPath(); g.moveTo(n[0], n[1]); for (let i = 2; i < n.length; i += 2) g.lineTo(n[i], n[i + 1]); g.stroke(); };

  // ---- Çiftlik ----
  function ahirCiz(g, x, y, s) {
    yerinde(g, x, y, s, () => {
      dol(g, 'M-58 6V-62L-40 -98L0 -118L40 -98L58 -62V6Z', '#e2493f'); g.save(); g.clip(new Path2D('M-58 6V-62L-40 -98L0 -118L40 -98L58 -62V6Z')); g.fillStyle = '#c23530'; g.fillRect(-60, -120, 28, 130); for (let u = -44; u < 58; u += 14) cizgi(g, 'rgba(110,20,20,.22)', 2, u, -120, u, 6); g.restore();
      cizgi(g, '#7d3b34', 10, -66, -54, -45, -101, 0, -125, 45, -101, 66, -54); g.fillStyle = '#fff4e2'; g.fillRect(-27, -48, 54, 54); g.fillStyle = '#a83129'; g.fillRect(-22, -43, 44, 49); for (const u of [-1, 1]) cizgi(g, '#fff4e2', 4, u * 22, -43, 0, 6); cizgi(g, '#fff4e2', 4, 0, -43, 0, 6);
      nokta(g, 0, -80, 13, '#fff4e2'); nokta(g, 0, -80, 9, '#5f2a3a');
    });
  }
  function degirmenCiz(g, x, y, s) {
    yerinde(g, x, y, s, () => {
      dol(g, 'M-26 4L-17 -94H17L26 4Z', '#fff1d8'); dol(g, 'M-26 4L-17 -94H-5L-9 4Z', '#e6cfa8'); dol(g, 'M-22 -92Q-18 -120 0 -122Q18 -120 22 -92Z', '#4a8fd0'); g.fillStyle = '#7a4a34'; g.beginPath(); g.roundRect(-9, -26, 18, 30, [9, 9, 0, 0]); g.fill(); nokta(g, 2, -56, 7, '#7fc7ea');
      g.translate(2, -98); g.rotate(.35); for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); cizgi(g, '#8a5636', 5, 0, 0, 0, -62); g.fillStyle = '#fffdf6'; g.fillRect(2, -62, 17, 46); cizgi(g, '#d9b98c', 2.5, 2, -46, 19, -46); cizgi(g, '#d9b98c', 2.5, 2, -31, 19, -31); } nokta(g, 0, 0, 7, '#8a5636');
    });
  }
  function siloCiz(g, x, y, s) { yerinde(g, x, y, s, () => { dol(g, 'M-20 4V-84Q-18 -108 0 -110Q18 -108 20 -84V4Z', '#cfdbea'); dol(g, 'M-20 4V-84Q-18 -108 0 -110Q-8 -100 -8 -84V4Z', '#a9bbd3'); dol(g, 'M-22 -82Q-20 -110 0 -112Q20 -110 22 -82Z', '#e2493f'); for (const v of [-62, -40, -18]) cizgi(g, 'rgba(90,110,150,.35)', 3, -20, v, 20, v); }); }
  function aycicegiCiz(g, x, y, s) {
    yerinde(g, x, y, s, () => {
      cizgi(g, '#3f9c33', 7, 0, 4, 2, -62); dol(g, 'M2 -20Q22 -44 40 -34Q30 -14 2 -20Z', '#5cbc4e'); dol(g, 'M2 -30Q-20 -52 -36 -42Q-26 -22 2 -30Z', '#4aa83f'); g.translate(2, -84);
      for (const [n, r, w, c] of [[12, 26, 12, '#f0a51e'], [12, 23, 11, '#ffd21f']]) for (let i = 0; i < n; i++) { g.save(); g.rotate(i * Math.PI * 2 / n + (r === 23 ? .26 : 0)); g.fillStyle = c; g.beginPath(); g.ellipse(r, 0, w, 6.5, 0, 0, 7); g.fill(); g.restore(); } nokta(g, 0, 0, 17, '#7a4522'); nokta(g, 3, -3, 12, '#935a2f');
    });
  }
  function citCiz(g, x, y, w) { g.fillStyle = '#e8dcc6'; for (const v of [-34, -18]) g.fillRect(x, y + v, w, 7); for (let u = 6; u < w; u += 26) { g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(x + u - 6, y + 6); g.lineTo(x + u - 6, y - 42); g.lineTo(x + u, y - 50); g.lineTo(x + u + 6, y - 42); g.lineTo(x + u + 6, y + 6); g.fill(); g.fillStyle = 'rgba(150,120,90,.25)'; g.fillRect(x + u - 6, y - 42, 4, 48); } }
  // Ekili tarlalar: tepenin üstünde renk renk şeritler
  function tarla(g, y0, dalga, renkler, en) { const y = x => tepeY(y0, dalga, x); renkler.forEach((r, i) => { const a = i * KW / renkler.length, b = (i + 1) * KW / renkler.length; g.fillStyle = r; g.beginPath(); g.moveTo(a, y(a) + 14); for (let x = a; x <= b; x += 10) g.lineTo(x, y(x) + 14); g.lineTo(b + 26, y(b) + en); g.lineTo(a + 26, y(a) + en); g.fill(); g.save(); g.clip(); for (let u = a - 60; u < b + 60; u += 17) cizgi(g, 'rgba(255,255,255,.22)', 4, u, y(a) - 60, u + 40, y(a) + en + 40); g.restore(); }); }

  // ---- Dinozor Vadisi ----
  function yanardagCiz(g, x, w, h, a, b, lav) {
    g.save(); g.translate(x, 0); const y = new Path2D(`M${-w / 2} 0Q${-w * .2} ${-h * .35} ${-w * .11} ${-h}H${w * .11}Q${w * .2} ${-h * .35} ${w / 2} 0Z`); g.fillStyle = a; g.fill(y); g.clip(y); g.fillStyle = b; g.beginPath(); g.moveTo(-w * .02, -h); g.quadraticCurveTo(-w * .06, -h * .4, -w * .2, 0); g.lineTo(-w, 0); g.lineTo(-w, -h); g.fill();
    if (lav) { g.fillStyle = '#ff7a3d'; g.beginPath(); g.moveTo(-w, -h * 1.1); g.lineTo(-w, -h * .88); for (const [u, v] of [[-.1, .88], [-.07, .7], [-.04, .82], [-.01, .5], [.03, .8], [.06, .66], [.09, .86], [.3, .88]]) g.lineTo(u * w, -v * h); g.lineTo(w, -h * 1.1); g.fill(); g.fillStyle = '#ffd34d'; g.fillRect(-w * .12, -h * 1.02, w * .24, h * .07); } g.restore();
    if (lav) for (const [u, v, r, o] of [[0, 24, 20, .85], [18, 58, 27, .7], [-6, 96, 33, .55]]) { g.globalAlpha = o; nokta(g, x + u, -h - v, r, '#ffffff'); nokta(g, x + u + r * .8, -h - v + 8, r * .7, '#ffffff'); g.globalAlpha = 1; }
  }
  const UZUNBOYUN = 'M-98 -6Q-66 -16 -50 -42Q-26 -76 12 -66Q36 -62 44 -104Q48 -142 78 -146Q104 -146 104 -128Q100 -116 80 -116Q72 -66 52 -38Q46 -22 46 6H26L24 -14Q0 -6 -18 -12L-20 6H-40L-44 -14Q-66 -4 -98 -6Z';
  function uzunboyunCiz(g, x, y, s, a, b) { yerinde(g, x, y, s, () => { dol(g, UZUNBOYUN, a); g.save(); g.clip(new Path2D(UZUNBOYUN)); g.fillStyle = b; g.beginPath(); g.ellipse(0, -12, 46, 20, 0, 0, 7); g.fill(); for (const [u, v, r] of [[-22, -52, 7], [2, -56, 6], [22, -46, 5], [54, -92, 5]]) nokta(g, u, v, r, 'rgba(255,255,255,.25)'); g.restore(); nokta(g, 84, -130, 4, '#22132e'); nokta(g, 85.4, -131.4, 1.4, '#fff'); }); }
  function egreltiCiz(g, x, y, s, a, b) { yerinde(g, x, y, s, () => { for (const [i, [u, v]] of [[-66, -44], [-44, -86], [-12, -108], [24, -104], [54, -78], [72, -36]].entries()) { const r = i % 2 ? a : b; g.strokeStyle = r; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 4); g.quadraticCurveTo(u * .3, v * 1.05, u, v); g.stroke(); g.fillStyle = r; for (let k = 2; k < 9; k++) { const q = k / 9, X = 2 * (1 - q) * q * u * .3 + q * q * u, Y = (1 - q) ** 2 * 4 + 2 * (1 - q) * q * v * 1.05 + q * q * v, n = (1 - q * .7) * 15; for (const w of [-1, 1]) { g.save(); g.translate(X, Y); g.rotate(Math.atan2(v, u) + w * .95); g.beginPath(); g.ellipse(n * .8, 0, n, 4.4, 0, 0, 7); g.fill(); g.restore(); } } } }); }
  function yuvaCiz(g, x, y, s) { yerinde(g, x, y, s, () => { for (const [u, v, a, c, n] of [[-22, -22, -.2, '#fff3d6', '#7fd06a'], [22, -22, .2, '#e6f0ff', '#8fa2f0'], [0, -30, 0, '#ffe3ec', '#ff8fb0']]) { g.save(); g.translate(u, v); g.rotate(a); g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, 18, 25, 0, 0, 7); g.fill(); for (const [p, q, r] of [[-6, -8, 4], [7, 0, 5], [-4, 10, 4]]) nokta(g, p, q, r, n); g.restore(); } dol(g, 'M-54 0Q-58 -20 -40 -16Q0 -6 40 -16Q58 -20 54 0Q0 14 -54 0Z', '#a5703c'); for (const u of [-36, -14, 8, 30]) cizgi(g, '#7d4f26', 3.5, u - 9, -8, u + 10, -2); }); }

  // ---- Bulutlar Ülkesi ----
  function pufCiz(g, x, y, s, a, b) { yerinde(g, x, y, s, () => { const P = [[-62, 0, 34], [-24, -26, 42], [28, -20, 40], [66, 2, 30], [0, 6, 46]]; for (const [u, v, r] of P) nokta(g, u, v, r, b); for (const [u, v, r] of P) nokta(g, u + 5, v - 6, r * .84, a); }); }
  function satoCiz(g, x, y, s, cati) {
    yerinde(g, x, y, s, () => {
      for (const [u, w, h] of [[-46, 24, 74], [46, 24, 74], [0, 32, 104]]) { g.fillStyle = '#ffffff'; g.fillRect(u - w / 2, -h, w, h + 6); g.fillStyle = '#dcd2f5'; g.fillRect(u - w / 2, -h, w * .36, h + 6); g.fillStyle = cati; g.beginPath(); g.moveTo(u - w * .72, -h + 2); g.lineTo(u, -h - w * 1.35); g.lineTo(u + w * .72, -h + 2); g.fill(); cizgi(g, '#8a7bd0', 2.5, u, -h - w * 1.35, u, -h - w * 1.35 - 14); g.fillStyle = '#ffd21f'; g.beginPath(); g.moveTo(u, -h - w * 1.35 - 14); g.lineTo(u + 13, -h - w * 1.35 - 9); g.lineTo(u, -h - w * 1.35 - 4); g.fill(); g.fillStyle = '#8fc2ff'; g.beginPath(); g.roundRect(u - 5, -h + 14, 10, 17, 5); g.fill(); }
      g.fillStyle = '#f3eeff'; g.fillRect(-46, -46, 92, 52); g.fillStyle = '#f3eeff'; for (let u = -44; u < 44; u += 15) g.fillRect(u, -54, 9, 10); g.fillStyle = '#a98cf0'; g.beginPath(); g.roundRect(-13, -30, 26, 36, [13, 13, 0, 0]); g.fill();
    });
  }
  function sicakBalonCiz(g, x, y, s, a, b) {
    yerinde(g, x, y, s, () => {
      const yol = 'M0 -128Q52 -126 54 -80Q52 -44 14 -16H-14Q-52 -44 -54 -80Q-52 -126 0 -128Z'; dol(g, yol, a); g.save(); g.clip(new Path2D(yol)); g.fillStyle = b; for (const u of [-34, 34]) { g.beginPath(); g.ellipse(u * .55, -78, 9, 66, 0, 0, 7); g.fill(); } g.beginPath(); g.ellipse(-52, -76, 12, 60, 0, 0, 7); g.ellipse(52, -76, 12, 60, 0, 0, 7); g.fill(); g.restore();
      cizgi(g, '#8a6a4a', 2.5, -12, -16, -9, 2); cizgi(g, '#8a6a4a', 2.5, 12, -16, 9, 2); g.fillStyle = '#c98a4e'; g.beginPath(); g.roundRect(-13, 0, 26, 19, 5); g.fill(); g.fillStyle = '#a56a35'; g.fillRect(-13, 5, 26, 4);
    });
  }
  const kusak = (g, x, y, r, w = 13) => ['#ff8f8f', '#ffc06b', '#ffe987', '#a6e59a', '#8fd0ff', '#c3a6ff'].forEach((c, i) => { g.strokeStyle = c; g.lineWidth = w + 1; g.beginPath(); g.arc(x, y, r - i * w, Math.PI, 0); g.stroke(); });
  function yildizDirek(g, x, y, s, r) { yerinde(g, x, y, s, () => { cizgi(g, '#ffffff', 6, 0, 4, 0, -70); g.translate(0, -88); g.scale(.3, .3); dol(g, YILDIZ_YOL, r); }); }

  // ---- Lunapark ----
  function donmeDolapCiz(g, x, y, s, a = '#ff5c8a') {
    yerinde(g, x, y, s, () => {
      cizgi(g, '#8a63e0', 9, -44, 6, 0, -120, 44, 6); g.strokeStyle = '#fff'; g.lineWidth = 9; g.beginPath(); g.arc(0, -120, 92, 0, 7); g.stroke(); g.strokeStyle = a; g.lineWidth = 5; g.beginPath(); g.arc(0, -120, 80, 0, 7); g.stroke();
      for (let i = 0; i < 8; i++) { const q = i * Math.PI / 4 + .2, u = Math.cos(q) * 90, v = -120 + Math.sin(q) * 90; cizgi(g, 'rgba(255,255,255,.9)', 3.5, 0, -120, u, v); g.fillStyle = ['#ffd21f', '#26bfc4', '#ff8a4d', '#7fd06a'][i % 4]; g.beginPath(); g.roundRect(u - 13, v + 1, 26, 21, [4, 4, 11, 11]); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(u - 9, v + 5, 18, 6); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(u - 15, v + 3); g.lineTo(u, v - 9); g.lineTo(u + 15, v + 3); g.fill(); } nokta(g, 0, -120, 13, '#ffd21f'); nokta(g, 0, -120, 6, '#fff');
    });
  }
  function cadirCiz(g, x, y, s, a, b) {
    yerinde(g, x, y, s, () => {
      const alt = 'M-58 6L-52 -52H52L58 6Z', ust = 'M-66 -48Q-34 -66 0 -118Q34 -66 66 -48Q0 -36 -66 -48Z'; for (const [y0, y1, yol] of [[-54, 8, alt], [-120, -34, ust]]) { dol(g, yol, a); g.save(); g.clip(new Path2D(yol)); g.fillStyle = b; for (let i = -3; i < 3; i++) { const u = i * 22 + 11; g.beginPath(); if (y0 < -100) { g.moveTo(0, y0); g.lineTo(u * 1.1, y1 + 4); g.lineTo((u + 11) * 1.1, y1 + 4); } else { g.moveTo(u * .92, y0); g.lineTo((u + 11) * .92, y0); g.lineTo(u + 12, y1); g.lineTo(u, y1); } g.fill(); } g.restore(); }
      dol(g, 'M-15 7Q-14 -26 0 -36Q14 -26 15 7Z', '#5a3f9e'); g.fillStyle = '#ffd21f'; for (let u = -60; u < 62; u += 15) { g.beginPath(); g.arc(u + 7, -46, 7.5, 0, Math.PI); g.fill(); } cizgi(g, '#8a63e0', 3.5, 0, -118, 0, -138); g.fillStyle = '#ff5c8a'; g.beginPath(); g.moveTo(0, -138); g.lineTo(24, -130); g.lineTo(0, -122); g.fill();
    });
  }
  // Hız treninin rayı: iki ucu aynı boyda biter ki yan yana gelen parçalar birleşsin
  function rayCiz(g, y0, boy, r) {
    const y = x => y0 - boy * (.5 + .5 * Math.sin(x / KW * Math.PI * 6)) * (.65 + .35 * Math.cos(x / KW * Math.PI * 2)); for (let x = 0; x < KW; x += 35) cizgi(g, 'rgba(255,255,255,.75)', 3.5, x, y(x), x, 20);
    for (const [k, c, w] of [[7, '#ffffff', 4], [0, r, 7]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let x = -10; x <= KW + 10; x += 10) g.lineTo(x, y(x) + k); g.stroke(); }
    for (const [i, b] of [470, 512, 554].entries()) { const e = Math.atan2(y(b + 8) - y(b - 8), 16); g.save(); g.translate(b, y(b)); g.rotate(e); g.fillStyle = ['#ffd21f', '#26bfc4', '#ff8a4d'][i]; g.beginPath(); g.roundRect(-19, -23, 38, 21, [6, 12, 5, 5]); g.fill(); nokta(g, -3, -26, 7, '#ffd9b3'); g.restore(); }
  }
  function bayraklar(g, x0, x1, y, sark) { const n = Math.round((x1 - x0) / 30), v = u => y + sark * 4 * u * (1 - u); g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= n; i++) g.lineTo(x0 + (x1 - x0) * i / n, v(i / n)); g.stroke(); for (let i = 0; i < n; i++) { const u = (i + .5) / n, x = x0 + (x1 - x0) * u; g.fillStyle = ['#ff5c8a', '#ffd21f', '#26bfc4', '#8a63e0', '#7fd06a'][i % 5]; g.beginPath(); g.moveTo(x - 11, v(u) - 1); g.lineTo(x + 11, v(u) - 1); g.lineTo(x, v(u) + 21); g.fill(); } }
  function lambaCiz(g, x, y, s, r) { yerinde(g, x, y, s, () => { cizgi(g, '#6a4bc0', 8, 0, 4, 0, -96); g.fillStyle = '#6a4bc0'; g.beginPath(); g.roundRect(-13, -6, 26, 12, 5); g.fill(); g.globalAlpha = .35; nokta(g, 0, -108, 27, r); g.globalAlpha = 1; nokta(g, 0, -108, 16, r); nokta(g, 5, -113, 5, '#fff'); }); }

  // ---- Havada uçuşanlar: (g, cx, t). Ekran ölçüsünde çizilir, kameradan yavaş kayar ----
  const savrul = (n, f) => { for (let i = 0; i < n; i++) f(i, .5 + rnd(i) * .7); };
  const kayan = (i, cx, t, hiz, pay = 200) => { const W = VW + pay; return ((rnd(i + 5) * 1200 - cx * .5 + t * hiz) % W + W) % W - pay / 2; };
  const SUS = null; // ezgide sus
  return [
    { ad: 'Çiftlik', gok: ['#38a8f0', '#a9e2f8', '#fff4c9'], gunes: ['#fff6c4', '#ffd23f'], bulut: ['#ffffff', '#cfeaf8'], ust: '#a3cf3f', ustAcik: '#cbe96a', ustKoyu: '#6fa52c', toprak: '#9c5f38', toprakKoyu: '#74432a', leke: '#b87c4e', su: '#2aa5d8', suAcik: '#8fe3f5', plat: ['#e0a85c', '#b5793a', '#f5cd8c'],
      arkadas: ['midilli', 'Midilli'], engel: { tas: 'saman', kirpi: 'tavuk' }, dekor: [[ahirCiz], [degirmenCiz], [aycicegiCiz]], gomulu: ['#ff8a1f', '#e8553d', '#c98af0'],
      ezgi: { hiz: .18, kok: 62, m: [0, SUS, 4, 4, 7, SUS, 7, SUS, 9, 7, 5, 4, 2, SUS, SUS, SUS, 5, SUS, 5, 4, 2, SUS, 7, SUS, 4, 7, 5, 2, 0, SUS, SUS, SUS], b: [0, 0, 5, 7, 5, 0, 7, 0] },
      hava: (g, cx, t) => savrul(5, (i, p) => { const x = kayan(i, cx, t, 10 + i * 4), y = GY - 130 - rnd(i) * 220 + Math.sin(t * 1.7 + i * 2) * 26, k = Math.abs(Math.sin(t * 16 + i)); g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.ellipse(x - 3, y - 9, 6, 8 * k + 2, -.4, 0, 7); g.ellipse(x + 5, y - 9, 6, 8 * k + 2, .4, 0, 7); g.fill(); g.fillStyle = '#ffc52e'; g.beginPath(); g.ellipse(x, y, 11, 7.5, 0, 0, 7); g.fill(); g.fillStyle = '#4a2f1e'; g.fillRect(x - 3.5, y - 7, 3, 14); g.fillRect(x + 2.5, y - 6.5, 3, 13); g.beginPath(); g.arc(x - 10, y - 1, 4.2, 0, 7); g.fill(); }), // arılar
      katman: [
        { p: .08, ciz: (g, t) => { const d = [[2, 26, 1], [3, 14, 2]]; t([[260, 700, 250], [1010, 840, 300]], ([x, w, h]) => dag(g, x, w, h, '#a5dcc0', '#8ccbb2', 0)); tepe(g, -104, d, '#bfe28a', '#d8ee9f'); tarla(g, -104, d, ['#e8d36a', '#a8d65c', '#f0c25a', '#8cc85a', '#e0dc7a', '#9ad06a', '#f2cf68'], 78); } },
        { p: .22, ciz: (g, t) => { const d = [[2, 30, .4], [3, 17, 2.2]]; tepe(g, -90, d, '#8ecb4e', '#b6e06e'); t([[210, .95], [1010, .8]], ([x, s]) => { siloCiz(g, x + 78 * s, tepeY(-90, d, x + 78) + 12, s); ahirCiz(g, x, tepeY(-90, d, x) + 14, s); }); t([[560, .95], [1290, .8]], ([x, s]) => degirmenCiz(g, x, tepeY(-90, d, x) + 12, s)); t([[60, .6], [420, .7], [700, .62], [800, .76], [1150, .66]], ([x, s]) => agac(g, x, tepeY(-90, d, x) + 12, s, '#6cc04a', '#479a3c', '#ff5a4d')); } },
        { p: .5, ciz: (g, t) => { const d = [[3, 13, 1], [5, 7, 3]]; t([[150, 1.05], [225, 1.25], [300, 1], [840, 1.2], [915, 1], [990, 1.15]], ([x, s]) => aycicegiCiz(g, x, 0, s)); t([[430], [1110]], ([x]) => citCiz(g, x, 2, 240)); tepe(g, -18, d, '#7fbf3f', '#9ad455'); t([[700, 1.05], [760, .8], [1340, .95]], ([x, s]) => yerinde(g, x, tepeY(-18, d, x % KW) + 12, s, () => { nokta(g, 0, -30, 34, '#e0a93a'); nokta(g, 0, -30, 27, '#f5cf6a'); for (const r of [19, 11]) { g.strokeStyle = '#d29a30'; g.lineWidth = 4; g.beginPath(); g.arc(0, -30, r, .4, 5.8); g.stroke(); } })); } }
      ] },
    { ad: 'Dinozor Vadisi', gok: ['#2fa99a', '#a8e3b8', '#fff0b3'], gunes: ['#fff6cf', '#ffc04d'], bulut: ['#fffdf0', '#cfeccb'], ust: '#5fb54a', ustAcik: '#92d968', ustKoyu: '#35873c', toprak: '#96573f', toprakKoyu: '#6b3a30', leke: '#b57455', su: '#1f9fa5', suAcik: '#7fe6d0', plat: ['#b58a5c', '#855c38', '#d6b081'],
      arkadas: ['dinozor', 'Dinozor'], engel: { tas: 'yumurta', kirpi: 'minidino' }, dekor: [[palmiyeCiz], [uzunboyunCiz, '#7fc86a', '#b5e59a'], [egreltiCiz, '#4aa84a', '#2f8a48']], gomulu: 'kemik',
      ezgi: { hiz: .22, kok: 57, m: [0, SUS, 0, 3, 5, SUS, 3, SUS, 7, SUS, 5, 3, 5, SUS, SUS, SUS, 10, SUS, 7, 5, 7, SUS, 3, SUS, 5, 3, 0, 3, 0, SUS, SUS, SUS], b: [0, 0, 5, 5, 3, 3, 7, 0] },
      hava: (g, cx, t) => savrul(3, i => { const x = kayan(i, cx, -t, 26 + i * 8, 260), y = GY - 400 - rnd(i) * 110 + Math.sin(t * 1.3 + i) * 16, k = Math.sin(t * 4.5 + i * 2) * 20, s = .8 + rnd(i) * .5; g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = ['#8a63c8', '#d9704a', '#4a8fc0'][i]; g.beginPath(); g.moveTo(-6, 0); g.quadraticCurveTo(-22, -10 - k, -44, 4 - k); g.quadraticCurveTo(-26, 6, -8, 10); g.quadraticCurveTo(26, 6, 44, 4 - k); g.quadraticCurveTo(22, -10 - k, 6, 0); g.fill(); g.beginPath(); g.ellipse(0, 4, 9, 7, 0, 0, 7); g.moveTo(-6, 0); g.lineTo(-30, 8); g.lineTo(-6, 9); g.moveTo(-4, -2); g.lineTo(14, -14); g.lineTo(8, 4); g.fill(); g.restore(); }), // uçan dinozorlar
      katman: [
        { p: .07, ciz: (g, t) => { t([[260, 560, 370, 1], [700, 420, 230, 0], [1090, 600, 420, 1]], ([x, w, h, l]) => yanardagCiz(g, x, w, h, '#b58fa5', '#9a7490', l)); tepe(g, -84, [[2, 26, 1], [3, 14, 2]], '#9fd49a', '#c4e8ae'); } },
        { p: .22, ciz: (g, t) => { const d = [[2, 32, .4], [3, 18, 2.2]]; tepe(g, -90, d, '#6fbd68', '#9ad884'); t([[90, .82], [330, .66], [760, .86], [840, .62], [1240, .8]], ([x, s]) => palmiyeCiz(g, x, tepeY(-90, d, x) + 12, s)); t([[220, 1.05, '#4fae9a', '#8fd8c0'], [610, .8, '#e09a5c', '#f7cf9a'], [1050, 1.15, '#8a86d6', '#bdbaf0']], ([x, s, a, b]) => uzunboyunCiz(g, x, tepeY(-90, d, x) + 12, s, a, b)); t([[440, .6], [700, .5], [930, .62], [1340, .56]], ([x, s]) => egreltiCiz(g, x, tepeY(-90, d, x) + 12, s, '#3f9c52', '#2f8048')); } },
        { p: .5, ciz: (g, t) => { const d = [[3, 14, 1], [5, 8, 3]]; t([[160, 1.35], [560, 1.1], [830, 1.4], [1260, 1.2]], ([x, s]) => egreltiCiz(g, x, 4, s, '#2f8f4c', '#22733f')); tepe(g, -20, d, '#469e42', '#5cb850'); t([[380, 1.05], [1040, 1.2]], ([x, s]) => yuvaCiz(g, x, tepeY(-20, d, x) + 6, s)); t([[700, .9, '#ff5a4d'], [745, .6, '#ffb04d']], ([x, s, r]) => mantarCiz(g, x, tepeY(-20, d, x) + 8, s, r)); } }
      ] },
    { ad: 'Bulutlar Ülkesi', gok: ['#4f86f0', '#a6c8ff', '#ffe0ef'], gunes: ['#fffbe6', '#ffe08a'], bulut: ['#ffffff', '#d5e2ff'], ust: '#ffffff', ustAcik: '#ffffff', ustKoyu: '#bfd2f8', toprak: '#dfe9ff', toprakKoyu: '#a9bfee', leke: '#f4f8ff', su: '#5fa8f5', suAcik: '#c4e6ff', plat: ['#ffd9ec', '#e79cc6', '#fff4fa'],
      arkadas: ['tekboynuz', 'Tek boynuz'], engel: { tas: 'karabulut', kirpi: 'kus' }, dekor: [[satoCiz, '#ff8fc4'], [sicakBalonCiz, '#ff6f7f', '#ffd9a0'], [yildizDirek, '#ffd21f']], gomulu: 'yildiz',
      ezgi: { hiz: .24, kok: 60, m: [12, SUS, SUS, 11, 7, SUS, SUS, SUS, 9, SUS, 7, 4, 7, SUS, SUS, SUS, 5, SUS, SUS, 7, 9, SUS, 12, SUS, 11, SUS, 7, 9, 7, SUS, SUS, SUS], b: [0, 0, 9, 9, 5, 5, 7, 7] },
      hava: (g, cx, t) => savrul(14, (i, p) => { const x = ((rnd(i + 40) * VW * 1.3 - cx * p * .4 + Math.sin(t + i) * 14) % VW + VW) % VW, y = (rnd(i + 70) * GY - t * 14 * p % GY + GY) % GY, k = .5 + .5 * Math.sin(t * 3 + i * 1.7), r = (3 + p * 4) * (.6 + k * .4); g.globalAlpha = .45 + k * .5; g.fillStyle = i % 3 ? '#ffffff' : '#fff0a8'; g.beginPath(); g.moveTo(x, y - r * 1.7); g.quadraticCurveTo(x, y, x + r * 1.7, y); g.quadraticCurveTo(x, y, x, y + r * 1.7); g.quadraticCurveTo(x, y, x - r * 1.7, y); g.quadraticCurveTo(x, y, x, y - r * 1.7); g.fill(); g.globalAlpha = 1; }), // ışıltılar
      katman: [
        { p: .06, ciz: (g, t) => { t([[330, 300], [1060, 240]], ([x, r]) => { g.globalAlpha = .75; kusak(g, x, -40, r, r / 20); g.globalAlpha = 1; }); t([[60, -60, 1.6], [330, -40, 2], [640, -70, 1.7], [900, -50, 2.1], [1230, -64, 1.8]], ([x, y, s]) => pufCiz(g, x, y, s, '#d9e6ff', '#c0d3fb')); g.fillStyle = '#d9e6ff'; g.fillRect(0, -60, KW, 130); } },
        { p: .22, ciz: (g, t) => { t([[230, -96, 1.05, '#ff8fc4'], [880, -90, .95, '#8a9cf5']], ([x, y, s, r]) => satoCiz(g, x, y, s, r)); t([[520, -210, .85, '#ff6f7f', '#ffd9a0'], [660, -300, .6, '#4fc0b5', '#d6fff4'], [1180, -230, .8, '#8a63e0', '#e6d6ff']], ([x, y, s, a, b]) => sicakBalonCiz(g, x, y, s, a, b)); t([[60, -44, 1.05], [250, -54, 1.2], [450, -38, 1], [660, -50, 1.15], [880, -48, 1.2], [1080, -40, 1], [1280, -52, 1.15]], ([x, y, s]) => pufCiz(g, x, y, s, '#eef4ff', '#cddcfc')); g.fillStyle = '#eef4ff'; g.fillRect(0, -46, KW, 110); } },
        { p: .5, ciz: (g, t) => { t([[180, 1.15, '#ffd21f'], [620, 1, '#ff8fc4'], [1010, 1.25, '#ffd21f'], [1300, .95, '#8fd0ff']], ([x, s, r]) => yildizDirek(g, x, -10, s, r)); t([[70, 6, .85], [300, 2, 1], [500, 8, .8], [760, 2, 1.05], [960, 8, .8], [1180, 2, 1]], ([x, y, s]) => pufCiz(g, x, y, s, '#ffffff', '#d3e0fb')); g.fillStyle = '#ffffff'; g.fillRect(0, 4, KW, 60); } }
      ] },
    { ad: 'Lunapark', gok: ['#ff7f70', '#ffb88f', '#fff0be'], gunes: ['#fff8d8', '#ffd45a'], bulut: ['#fff6ee', '#ffd3c4'], ust: '#a98cf0', ustAcik: '#cdb9ff', ustKoyu: '#7b57d0', toprak: '#6a4bc0', toprakKoyu: '#4a3096', leke: '#8468d6', su: '#2bb0d6', suAcik: '#9fecf5', plat: ['#ffd45a', '#e0982a', '#ffeeb0'],
      arkadas: ['maymun', 'Maymun'], engel: { tas: 'davul', kirpi: 'carpisan' }, dekor: [[donmeDolapCiz], [cadirCiz, '#ff5c8a', '#ffffff'], [cadirCiz, '#26bfc4', '#fff6dc']], gomulu: 'konfeti',
      ezgi: { hiz: .17, kok: 64, m: [7, SUS, 6, 7, 6, 7, 12, SUS, 9, SUS, 7, SUS, 4, SUS, SUS, SUS, 5, SUS, 4, 5, 4, 5, 9, SUS, 7, 5, 4, 2, 0, SUS, SUS, SUS], b: [0, 7, 0, 7, 5, 7, 0, 0] },
      hava: (g, cx, t) => savrul(5, (i, p) => { const W = VW + 120, x = ((rnd(i + 5) * 1200 - cx * .4 + Math.sin(t * .8 + i) * 24) % W + W) % W - 60, y = GY + 60 - (rnd(i + 70) * GY + t * 34 * p) % (GY + 120), r = 13 + p * 7, c = ['#ff5c8a', '#26bfc4', '#ffd21f', '#8a63e0', '#7fd06a'][i]; g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y + r); g.quadraticCurveTo(x + Math.sin(t * 2 + i) * 9, y + r + 18, x, y + r + 34); g.stroke(); g.fillStyle = c; g.beginPath(); g.ellipse(x, y, r * .86, r, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(x + r * .3, y - r * .4, r * .16, r * .26, .4, 0, 7); g.fill(); }), // uçan balonlar
      katman: [
        { p: .07, ciz: (g, t) => { t([[320, 1.7, '#ff8a9c'], [1020, 1.35, '#8a9cf5']], ([x, s, r]) => donmeDolapCiz(g, x, -60, s, r)); tepe(g, -76, [[2, 22, 1], [3, 12, 2]], '#ffb8a8', '#ffd3b8'); } },
        { p: .22, ciz: (g, t) => { rayCiz(g, -110, 190, '#ff5a6e'); const d = [[2, 24, .4], [3, 14, 2.2]]; tepe(g, -72, d, '#ff9f92', '#ffc2a6'); t([[170, .95, '#ff5c8a', '#ffffff'], [740, 1.05, '#26bfc4', '#fff6dc'], [1190, .9, '#8a63e0', '#ffe9b0']], ([x, s, a, b]) => cadirCiz(g, x, tepeY(-72, d, x) + 10, s, a, b)); } },
        { p: .5, ciz: (g, t) => { const d = [[3, 11, 1], [5, 6, 3]], L = [[140, '#ffe27a'], [420, '#ff9fc0'], [700, '#9fe8ff'], [980, '#ffe27a'], [1260, '#ff9fc0']]; t(L, ([x, r]) => { lambaCiz(g, x, 2, 1.2, r); bayraklar(g, x, x + 280, -112, 24); }); tepe(g, -18, d, '#d977b8', '#ee9ccb'); t([[270, 1, '#ff5a4d'], [860, 1.1, '#26bfc4']], ([x, s, r]) => yerinde(g, x, tepeY(-18, d, x) + 6, s, () => { dol(g, 'M-34 0V-34H34V0Z', '#fff6e2'); dol(g, 'M-34 -14H34V0H-34Z', '#e8d3b0'); cizgi(g, r, 5, -30, -34, -30, -72); cizgi(g, r, 5, 30, -34, 30, -72); for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#fff' : r; g.beginPath(); g.moveTo(-42 + i * 14, -72); g.lineTo(-28 + i * 14, -72); g.lineTo(-28 + i * 14, -88); g.lineTo(-42 + i * 14, -88); g.fill(); g.beginPath(); g.arc(-35 + i * 14, -72, 7, 0, Math.PI); g.fill(); } for (const [u, c] of [[-18, '#ffd21f'], [0, '#7fd06a'], [18, '#8a63e0']]) nokta(g, u, -42, 9, c); })); } }
      ] }
  ];
})();
for (const D of YENI_DUNYA) { DUNYA.push(D); KATMAN.push(D.katman); }
