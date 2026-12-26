// Çocuğun kahramanı: yüz, tutam tutam saç, kıyafet, el ve ayakkabı. İskeleti karakter.js hareket ettirir.
// Yeni saç modeli eklemek için SAC nesnesine, yeni süs için sus() içine, boncukla açılan süs için HEDIYE nesnesine ekle.
const Cocuk = (arac) => {
  const { T, M, mat, kure, boru, torna, birlestir, tuval, EL, amblem, kafaGeo, kapak, yuzMat } = arac;
  const V = (x, y, z) => new T.Vector3(x, y, z), rast = n => { const x = Math.sin(n * 91.7 + 3.1) * 4357.5; return x - Math.floor(x); }, D = Math.PI / 180;

  // ---- Yüz (düz resim olarak çizilir, kafanın önüne giydirilir) ----
  const GOZ = { kahve: ['#b06a2e', '#4a2410'], ela: ['#c99a3c', '#5d4a16'], yesil: ['#7fc05a', '#22632f'], mavi: ['#6cc6f5', '#1c5ea8'], gri: ['#a9b9c9', '#4a5a6e'], siyah: ['#5b4038', '#1d110e'], mor: ['#b58af0', '#5a2fa8'], turkuaz: ['#6fe0d6', '#117f86'] };
  function yuz(g, goz, ag, lx, ly, A) {
    const kas = karis(A.sac, '#1a0c08', .42), koyuTen = karis(A.ten, '#7a2a1a', .5), [ia, ik] = GOZ[A.goz] || GOZ.kahve, KIR = '#2b1510', acikTen = parseInt(A.ten.slice(1, 3), 16) > 190;
    for (const s of [-1, 1]) { const q = g.createRadialGradient(s * 27, 15, 1, s * 27, 15, 13); q.addColorStop(0, acikTen ? 'rgba(255,92,82,.46)' : 'rgba(214,64,52,.4)'); q.addColorStop(1, 'rgba(255,92,82,0)'); EL(g, s * 27, 15, 13, 11, q); }
    const kalk = goz === 'mutlu' || goz === 'saskin' ? -2.5 : 0;
    for (const s of [-1, 1]) { // kaş: ortası dolgun, ucu ince
      g.beginPath(); g.moveTo(s * 9.5, -20.8 + kalk); g.quadraticCurveTo(s * 18, -27.5 + kalk, s * 28.5, -17.5 + kalk); g.quadraticCurveTo(s * 18, -22.8 + kalk, s * 10, -17.4 + kalk); g.quadraticCurveTo(s * 8, -18.4 + kalk, s * 9.5, -20.8 + kalk); g.fillStyle = kas; g.fill();
    }
    for (const s of [-1, 1]) gozCiz(g, s, s * 17, 1, goz, lx, ly, ia, ik, KIR, koyuTen);
    agizCiz(g, ag, koyuTen);
  }
  function gozCiz(g, s, x, y, durum, lx, ly, ia, ik, KIR, golge) {
    g.lineCap = g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = KIR;
    if (durum === 'carpi') { g.lineWidth = 3.4; g.beginPath(); g.moveTo(x - s * 7, y - 7); g.lineTo(x + s * 6, y); g.lineTo(x - s * 7, y + 7); g.stroke(); return; }
    if (durum === 'mutlu' || durum === 'kapali') { const k = durum === 'mutlu' ? 1 : -1, yy = y + (k > 0 ? 3 : 1); g.beginPath(); g.moveTo(x - 11, yy + 4 * k); g.quadraticCurveTo(x, yy - 11 * k, x + 11, yy + 4 * k); g.quadraticCurveTo(x, yy - 5.5 * k, x - 11, yy + 4 * k); g.fill(); g.lineWidth = 1.4; for (const [a, b, c, d] of [[10, 2.5, 14, 1], [8.4, .4, 12.4, -2.4]]) { g.beginPath(); g.moveTo(x + s * a, yy + b * k); g.lineTo(x + s * c, yy + d * k); g.stroke(); } return; }
    const w = durum === 'saskin' ? 1.1 : 1, rx = 10.6 * w, ry = 12.4 * w;
    { const q = g.createRadialGradient(x, y, rx * .7, x, y, rx * 1.5); q.addColorStop(0, golge); q.addColorStop(1, golge + '00'); g.globalAlpha = .35; EL(g, x, y, rx * 1.5, ry * 1.4, q); g.globalAlpha = 1; }
    g.save(); g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.clip(); { const q = g.createLinearGradient(0, y - ry, 0, y + ry); q.addColorStop(0, '#e4e8f1'); q.addColorStop(.35, '#ffffff'); g.fillStyle = q; g.fillRect(x - 14, y - 16, 28, 32); }
    const ix = x + lx * 2.4 - s * 1.5, iy = y + ly * 2 + .4, q = g.createRadialGradient(ix, iy + 4.5, .5, ix, iy, 9.2); q.addColorStop(0, ia); q.addColorStop(.72, ik); q.addColorStop(1, karis(ik, '#000000', .45)); EL(g, ix, iy, 9, 10, q); EL(g, ix, iy - .2, 5.4, 6, '#120a0a'); EL(g, ix + 3, iy - 4.2, 2.9, 3.1, '#fff'); EL(g, ix - 3.4, iy + 4.4, 1.3, 1.4, 'rgba(255,255,255,.85)');
    g.fillStyle = 'rgba(40,20,30,.13)'; g.beginPath(); g.ellipse(x, y - ry - 1, rx * 1.1, 5.6, 0, 0, 7); g.fill(); g.restore();
    // üst kirpik çizgisi ve kirpikler
    const a = i => { const f = Math.PI * (1 + i); return [x + Math.cos(f) * rx, y + Math.sin(f) * ry]; }; g.beginPath(); for (let i = 0; i <= 20; i++) g.lineTo(...a(.02 + i * .048)); for (let i = 20; i >= 0; i--) { const u = i / 20, k = 1 + .2 * Math.sin(Math.PI * Math.min(1, .15 + (s > 0 ? u : 1 - u))), f = Math.PI * (1.02 + i * .048); g.lineTo(x + Math.cos(f) * rx * k * 1.01, y + Math.sin(f) * ry * k); } g.closePath(); g.fillStyle = KIR; g.fill();
    g.lineWidth = 1.25; for (const [f, u] of [[-12, 2.8], [-29, 3.1], [-46, 2.6]]) { const c = f * D, X = x + s * Math.cos(c) * rx * 1.06, Y = y + Math.sin(c) * ry * 1.08; g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(X + s * u * .7, Y - u * .25, X + s * u, Y - u * .85); g.stroke(); }
    g.strokeStyle = golge; g.globalAlpha = .55; g.lineWidth = 1.1; g.beginPath(); g.ellipse(x, y + .4, rx + .4, ry + .4, 0, .25, Math.PI - .25); g.stroke(); g.globalAlpha = 1;
  }
  function agizCiz(g, tip, koyuTen) {
    const y = 19; g.lineCap = g.lineJoin = 'round';
    if (tip === 'acik') {
      const yol = () => { g.beginPath(); g.moveTo(-13.5, y - 1); g.quadraticCurveTo(0, y + 3.2, 13.5, y - 1); g.quadraticCurveTo(13, y + 14.5, 0, y + 15); g.quadraticCurveTo(-13, y + 14.5, -13.5, y - 1); g.closePath(); };
      yol(); g.fillStyle = '#6b1524'; g.fill(); g.save(); g.clip(); EL(g, 0, y + 15.5, 8.6, 6.8, '#f0707c'); EL(g, 0, y + 13.6, 4, 2, 'rgba(255,255,255,.22)'); g.fillStyle = '#fffdf8'; g.beginPath(); g.moveTo(-12, y - 3); g.lineTo(12, y - 3); g.quadraticCurveTo(10.5, y + 5.2, 0, y + 6); g.quadraticCurveTo(-10.5, y + 5.2, -12, y - 3); g.fill(); g.restore();
      g.strokeStyle = koyuTen; g.globalAlpha = .55; g.lineWidth = .9; yol(); g.stroke(); g.lineWidth = 1.3; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 13.6, y - 1.4, 1.9, s > 0 ? -.9 : Math.PI - .9, s > 0 ? .9 : Math.PI + .9); g.stroke(); } g.globalAlpha = 1;
    } else if (tip === 'o') { EL(g, 0, y + 5, 5.4, 6.4, koyuTen); EL(g, 0, y + 5, 4.2, 5.2, '#6b1524'); }
    else { g.strokeStyle = karis(koyuTen, '#4a1010', .4); g.lineWidth = 2.1; g.beginPath(); g.moveTo(-10.5, y + 1); g.quadraticCurveTo(0, y + 10, 10.5, y + 1); g.stroke(); g.lineWidth = 1.7; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 11, y + .4, 2.4, s > 0 ? -1 : Math.PI - .8, s > 0 ? .8 : Math.PI + 1); g.stroke(); } }
  }

  // ---- Saç: her tutam, ucu incelen yassı bir şerit ----
  const telDoku = tuval(256, 4, g => { for (let x = 0; x < 256; x++) { const v = Math.round(255 * (.8 + .2 * (.5 + .5 * Math.sin(x * .42 + Math.sin(x * .11) * 3)) * (.75 + .25 * rast(x)))); g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, 0, 1, 4); } }); telDoku.wrapS = telDoku.wrapT = T.RepeatWrapping;
  // Kafa üstünde nokta: ta sağa sola açı (0 ön), fi yükseklik açısı, k yüzeyden uzaklık
  const N = (ta, fi, k = 1.04) => V(Math.sin(ta * D) * Math.cos(fi * D) * 44 * k, Math.sin(fi * D) * 43 * k + 1, Math.cos(ta * D) * Math.cos(fi * D) * 42 * k - 1.5);
  const kay = (a, b, u) => a + (b - a) * u;
  function sacYap(kafa, A) {
    const P = [], NR = [], C = [], U = [], X = [], uzay = A.aks === 'uzay', sapka = ['sapka', 'bere', 'korsan', 'hasir', 'dinobas'].includes(A.aks) || (uzay && A.model === 'topuz'), ana = new T.Color(A.sac), koyu = ana.clone().multiplyScalar(.6), acik = ana.clone().lerp(new T.Color('#ffd9a8'), .03 + .3 * Math.min(1, (ana.r + ana.g + ana.b) / 1.4)).multiplyScalar(1.12), c = new T.Color(); let no = 0;
    const basta = p => { if (uzay && !sapka) { const m = Math.hypot(p.x, p.y - 1, p.z); if (m > 55) p.set(p.x * 55 / m, (p.y - 1) * 55 / m + 1, p.z * 55 / m); } if (sapka && p.y > 4) { const m = Math.hypot(p.x, p.y - 1, p.z + 1.5); if (m > 43) { const k = 43 / m; p.set(p.x * k, (p.y - 1) * k + 1, (p.z + 1.5) * k - 1.5); } } return p; };
    // tutam(noktalar, kalınlık, {yassi, kok, uc, n}): kök ve uç kalınlık oranı
    function tutam(nok, r, o = {}) {
      const { yassi = .55, kok = .55, uc = .06, n = 10, cv = 7, ton = 0 } = o, e = new T.CatmullRomCurve3(nok.map(basta)), t = V(), q = V(), w = V(), h = V(), b0 = P.length / 3, fark = (rast(no * 3.7) - .5) * .16 + ton; no++;
      for (let i = 0; i <= n; i++) {
        const u = i / n; e.getPoint(u, q); e.getTangent(u, t); h.set(q.x, q.y - 1, q.z + 1.5).normalize(); w.crossVectors(t, h); if (w.lengthSq() < 1e-4) w.set(1, 0, 0); w.normalize(); h.crossVectors(w, t).normalize();
        const R = r * (u < .3 ? kay(kok, 1, Math.sin(u / .3 * Math.PI / 2)) : kay(1, uc, ((u - .3) / .7) ** 1.7)); if (u < .5) c.copy(koyu).lerp(ana, u * 2); else c.copy(ana).lerp(acik, u * 2 - 1); c.multiplyScalar(1 + fark);
        for (let j = 0; j <= cv; j++) { const f = j / cv * Math.PI * 2, a = Math.cos(f), b = Math.sin(f); P.push(q.x + (w.x * a + h.x * b * yassi) * R, q.y + (w.y * a + h.y * b * yassi) * R, q.z + (w.z * a + h.z * b * yassi) * R); const m = V(w.x * a * yassi + h.x * b, w.y * a * yassi + h.y * b, w.z * a * yassi + h.z * b).normalize(); NR.push(m.x, m.y, m.z); C.push(c.r, c.g, c.b); U.push(j / cv * .22 + rast(no) * .8, u * .1); if (i < n && j < cv) { const k = b0 + i * (cv + 1) + j; X.push(k, k + cv + 1, k + 1, k + 1, k + cv + 1, k + cv + 2); } }
      }
    }
    // yüzey boyunca iki açı arasında tutam; kab: ortadaki kabarıklık, son: ucun yüzeyden uzaklığı
    const tara = (t0, f0, t1, f1, r, kab = .06, son = 1.05, o) => tutam([0, .3, .65, 1].map(u => N(kay(t0, t1, u), kay(f0, f1, u), 1.03 + kab * Math.sin(Math.PI * Math.min(1, u * .9)) + (son - 1.03) * u * u)), r, o);
    // Saçlı deri: tutam aralarından kafa görünmesin
    const deri = (y0, by) => { const q = kure(1, 64, 48), a = q.attributes.position, e = q.index.array, ix = [], b0 = P.length / 3, yum = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }, ic = i => a.getY(i) > y0 + (.6 - y0) * yum((a.getZ(i) + .1) / .78); if (sapka) by = 1.02; for (let i = 0; i < a.count; i++) { P.push(a.getX(i) * 44 * by, a.getY(i) * 43 * by + 1, a.getZ(i) * 42 * by - 1.5); NR.push(a.getX(i), a.getY(i), a.getZ(i)); c.copy(koyu).lerp(ana, .45); C.push(c.r, c.g, c.b); U.push(q.attributes.uv.getX(i) * 9, 0); } for (let i = 0; i < e.length; i += 3) if (ic(e[i]) && ic(e[i + 1]) && ic(e[i + 2])) X.push(e[i] + b0, e[i + 1] + b0, e[i + 2] + b0); };
    const lastik = (x, y, z, r, rx, rz, renk = '#ff7a66') => { if (uzay) return; const h = M(new T.TorusGeometry(r, r * .28, 10, 22), mat(renk, { roughness: .6 }), x, y, z); h.rotation.set(rx, 0, rz); kafa.add(h); };
    const yanTel = () => { for (const s of [-1, 1]) { tutam([N(s * 40, 48, 1.06), N(s * 62, 22, 1.1), V(s * 46, -4, 20), V(s * 45, -17, 21), V(s * 49, -22, 21)], 3.6, { uc: .1 }); tutam([N(s * 52, 40, 1.05), N(s * 74, 10, 1.08), V(s * 48.5, -10, 12), V(s * 53, -20, 14)], 2.8); } };

    const SAC = {
      topuz() {
        deri(-.35, 1.03); const y = sapka ? -12 : 40, x = sapka ? 47 : 31, z = sapka ? -8 : -5;
        for (const s of [-1, 1]) {
          const B = V(s * (x - 5), y - 4, z); for (let i = 0; i < 9; i++) { const ta = s * (6 + i * 21), fi = [40, 38, 32, 22, 6, -10, -20, -22, -20][i], a = N(ta, fi, 1.05), o = N(ta * .75 + s * 12, fi + (sapka ? 0 : 26 - i), 1.12); tutam([a, o, B], 10.5, { kok: .75, uc: .35, n: 9 }); }
          for (let i = 0; i < 6; i++) tara(s * 3, 88 - i * 9, s * (40 + i * 6), sapka ? 30 : 60 - i * 3, 8, .04, 1.05, { uc: .5 });
          // topuz: küre etrafına sarılan tutamlar
          for (let i = 0; i < 11; i++) { const e = i / 11 * Math.PI, L = []; for (let k = 0; k <= 5; k++) { const f = k / 5 * Math.PI * 1.25 + i, u = V(Math.cos(f), Math.sin(f), 0).applyEuler(new T.Euler(e, e * .7, 0)); L.push(V(s * x + u.x * 11.5, y + 5 + u.y * 11, z + u.z * 11.5)); } tutam(L, 6.8, { yassi: .7, kok: .5, uc: .25, n: 12 }); }
          { const q = kure(1, 24, 18), a = q.attributes.position, b0 = P.length / 3; for (let i = 0; i < a.count; i++) { P.push(s * x + a.getX(i) * 13, y + 5 + a.getY(i) * 12.5, z + a.getZ(i) * 13); NR.push(a.getX(i), a.getY(i), a.getZ(i)); c.copy(koyu).lerp(ana, .6); C.push(c.r, c.g, c.b); U.push(q.attributes.uv.getX(i) * 4, 0); } for (const e of q.index.array) X.push(e + b0); }
          for (let i = 0; i < 2; i++) { const f = (.35 + i * 1.1) * s + (s > 0 ? 0 : Math.PI); tutam([V(s * x + Math.cos(f) * 10, y + 5 + Math.sin(f) * 10, z + 5), V(s * x + Math.cos(f + .2 * s) * 16.5, y + 6 + Math.sin(f + .2 * s) * 16, z + 7), V(s * x + Math.cos(f + .7 * s) * 19.5, y + 4 + Math.sin(f + .7 * s) * 19, z + 6)], 3.4); }
          if (!sapka) lastik(s * 25, 33, -4, 9, 1.2, s * .5);
          tutam([N(s * 2, 62, 1.07), N(s * 16, 42, 1.13), N(s * 40, 24, 1.13), N(s * 58, 16, 1.07)], 8, { kok: .4 }); tutam([N(s * 2, 56, 1.06), N(s * 10, 40, 1.12), N(s * 26, 27, 1.12), N(s * 42, 24, 1.05)], 6.5, { kok: .4, ton: .06 });
        } yanTel();
      },
      kisa() {
        deri(-.38, 1.05); for (let h = 0; h < 3; h++) for (let i = 0; i < 17; i++) { const ta = -168 + i * 21 + h * 8, on = Math.cos(ta * D), fi = (on > .3 ? 30 : on > -.2 ? 6 : -24) + h * 20 + rast(i + h * 9) * 8, kvr = (rast(i * 5 + h) - .35) * 34; tara(ta * .55 + 14, 78, ta + kvr, fi, 9.5 - h * 1.2, .17 + h * .05, 1.12 + h * .07 + rast(i + 40) * .1, { ton: h * .05 }); }
        for (let i = 0; i < 13; i++) { const f = i / 13 * 360, k = 1.16 + rast(i) * .08; tutam([N(f * .4, 84, 1.06), N(f, 66, k + .06), N(f + 26, 50, k + .13), N(f + 62, 44 + rast(i + 5) * 14, k + .1)], 7, { ton: .1 }); } // tepede dağınık uçlar
        for (const [a, b, d] of [[8, -34, 27], [2, -16, 24], [-4, 6, 26], [14, 26, 27], [20, 42, 26]]) tutam([N(a, 74, 1.1), N(kay(a, b, .5) + 8, 52, 1.24), N(b, d + 8, 1.17), N(b - 9, d - 5, 1.12)], 8.4, { kok: .5, ton: .08 });
        for (const s of [-1, 1]) for (let i = 0; i < 3; i++) tutam([N(s * (70 + i * 14), 24, 1.05), N(s * (72 + i * 14), 6, 1.13), N(s * (76 + i * 15), -14 - i * 5, 1.12), N(s * (70 + i * 17), -24 - i * 6, 1.2)], 5.6);
      },
      kivircik() {
        deri(-.45, 1.05); for (let i = 0; i < 118; i++) {
          const u = (i + .5) / 118, y = 1 - u * 1.62, ta = i * 137.5 % 360 - 180, fi = Math.asin(y) / D, on = Math.cos(ta * D); if (on > .25 && fi < 26 - (1 - on) * 14) continue; if (on > -.25 && on <= .25 && fi < -12) continue; if (sapka && fi > 14) continue;
          const o = N(ta, fi, 1.05), d = o.clone().setY(o.y - 1).normalize(), a = V(-d.z, 0, d.x).normalize(), b = V().crossVectors(d, a), L = [], y0 = rast(i) * 6, tur = rast(i + 7) > .5 ? 1 : -1; for (let k = 0; k <= 9; k++) { const w = k / 9, f = y0 + tur * w * 8.6, r = 4.2 + w * 1.6; L.push(V(o.x + d.x * w * 10.5 + (a.x * Math.cos(f) + b.x * Math.sin(f)) * r, o.y + d.y * w * 9 - w * w * 3 + (a.y * Math.cos(f) + b.y * Math.sin(f)) * r, o.z + d.z * w * 10.5 + (a.z * Math.cos(f) + b.z * Math.sin(f)) * r)); } tutam(L, 3.7, { yassi: .9, kok: .9, uc: .4, n: 17, cv: 6 });
        }
      },
      kut() {
        deri(-.8, 1.06); for (let i = 0; i < 25; i++) { const ta = (i - 12) * 13.6 + 180, s = Math.sin(ta * D) < 0 ? -1 : 1, on = Math.cos(ta * D), g = 1.08 + rast(i) * .03; if (on < .42) tutam([N(ta * .3, 82, 1.06), N(ta, 42, 1.13), N(ta, 0, g + .05), V(Math.sin(ta * D) * 47, -26, Math.cos(ta * D) * 38 - 4), V(Math.sin(ta * D) * (on > -.2 ? 50 : 44), -39 - rast(i) * 3, Math.cos(ta * D) * 40 - 4 + (on > -.2 ? 5 : 0))], 8.2, { uc: .4, kok: .4, n: 12 }); }
        for (let i = 0; i < 9; i++) { const ta = (i - 4) * 13.4; tutam([N(ta * .3, 80, 1.07), N(ta * .8, 54, 1.16), N(ta, 30, 1.13), N(ta * 1.03, 13 + Math.abs(i - 4) * .4, 1.07)], 7.6, { kok: .4, uc: .5, ton: i % 2 ? .06 : 0 }); }
        for (const s of [-1, 1]) for (let i = 0; i < 3; i++) tutam([N(s * 40, 70, 1.08), N(s * (62 + i * 9), 36, 1.17), V(s * 50, -4, 20 - i * 9), V(s * 48.500, -28, 20 - i * 9), V(s * 54, -41, 23 - i * 9)], 7.6, { uc: .3, n: 12, ton: .04 });
      },
      uzun() {
        deri(-.8, 1.06); const dal = (s, t0, x, z, boy, r, ton) => { const L = [N(s * 3, 80 - t0 * 14, 1.07), N(s * (40 + t0 * 26), 46 - t0 * 6, 1.17)]; for (let k = 1; k <= 4; k++) L.push(V(s * (x + Math.sin(k * 1.9 + t0 * 3) * 4.2), kay(8, boy, k / 4), z + Math.cos(k * 1.9 + t0 * 3) * 3)); tutam(L, r, { uc: .12, n: 18, kok: .4, ton }); };
        for (const s of [-1, 1]) { [[0, 48, 22, -50, 7.500, .08], [.3, 49, 14, -62, 8.400, 0], [.6, 47, 4, -68, 9, .05], [.9, 42, -8, -70, 9.500, -.04], [1.2, 33, -20, -72, 10, 0], [1.5, 21, -27, -74, 10, .04], [1.7, 8, -31, -74, 10, 0]].forEach(a => dal(s, ...a)); tutam([N(s * 2, 66, 1.07), N(s * 14, 46, 1.14), N(s * 38, 26, 1.15), N(s * 62, 8, 1.13), V(s * 46, -14, 24)], 8, { kok: .4, ton: .07, n: 13 }); for (let i = 0; i < 5; i++) tara(s * 2, 86 - i * 6, s * (64 + i * 24), 20, 9.500, .1, 1.12, { uc: .5 }); }
      },
      at() {
        deri(-.4, 1.04); for (let i = 0; i < 21; i++) { const ta = (i - 10) * 17.5, on = Math.cos(ta * D), fi = on > .3 ? 36 : on > -.2 ? 8 : -24; tutam([N(ta, fi, 1.05), N(ta * .92, kay(fi, 80, .5), 1.13), V(6, sapka ? 4 : 38, -36)], 9.5, { kok: .8, uc: .3, n: 9 }); }
        const y = sapka ? -4 : 0; for (let i = 0; i < 9; i++) { const f = i / 9 * 6.28, a = Math.cos(f) * 7, b = Math.sin(f) * 7; tutam([V(8, 40 + y, -36), V(24 + a * .5, 53 + b * .5 + y, -40), V(46 + a, 44 + b + y, -36 + b * .4), V(56 + a, 14 + b * .6 + y, -30), V(50 + a * .6, -16 - rast(i) * 8 + y, -28)], 7.500, { kok: .5, uc: .08, n: 14, ton: (i % 3) * .04 }); }
        if (!sapka) lastik(11, 42, -36, 8, .4, -.9); tutam([N(-6, 66, 1.08), N(12, 46, 1.17), N(36, 27, 1.15), N(58, 12, 1.1)], 9, { kok: .4, ton: .06 }); tutam([N(-10, 62, 1.07), N(-22, 44, 1.13), N(-42, 24, 1.1), N(-56, 14, 1.06)], 7.5, { kok: .4 }); tutam([N(-4, 60, 1.07), N(4, 43, 1.16), N(20, 28, 1.14), N(38, 21, 1.07)], 6.5, { kok: .4 }); yanTel();
      },
      orgu() {
        deri(-.55, 1.04); for (const s of [-1, 1]) {
          const B = V(s * 43, -14, 2); for (let i = 0; i < 12; i++) { const f0 = 84 - i * 3, ta = s * (8 + i * 14.5); tutam([N(s * 2, f0, 1.05), N(ta, 44 - i * 2.4, 1.13), N(s * kay(62, 104, i / 11), 14 - i, 1.13), B], 8.4, { kok: .5, uc: .4, n: 11 }); }
          for (let k = 0; k < 7; k++) { const y = -18 - k * 8, r = 8.4 - k * .55, z = 7 + k * 1.6, x = s * (44.5 + Math.sin(k * .5) * 2); for (const u of [-1, 1]) tutam([V(x - u * r * .9, y + 5, z), V(x + u * r * .55, y + 2, z + 4.5), V(x + u * r * .85, y - 4, z + 1.5), V(x - u * r * .25, y - 9, z - 1)], r * .72, { yassi: .8, kok: .5, uc: .3, n: 8, ton: u * .05 }); }
          lastik(s * 45, -73, 17, 4.4, 1.57, 0); for (let i = 0; i < 5; i++) tutam([V(s * 45, -73, 17), V(s * 45 + (i - 2) * 2.4, -80, 18), V(s * 45 + (i - 2) * 3.4, -88 + Math.abs(i - 2) * 2, 18)], 3.4);
          tutam([N(s * 2, 64, 1.07), N(s * 15, 44, 1.14), N(s * 38, 26, 1.13), N(s * 58, 13, 1.07)], 8, { kok: .4, ton: .06 });
        } yanTel();
      },
      dik() {
        deri(-.3, 1.05); for (let i = 0; i < 74; i++) { const u = (i + .5) / 74, y = 1 - u * 1.25, ta = i * 137.5 % 360 - 180, fi = Math.asin(y) / D, on = Math.cos(ta * D); if (on > .2 && fi < 32) continue; if (on <= .2 && on > -.3 && fi < -4) continue; if (sapka && fi > 10) continue; const uz = kay(1.13, 1.42, Math.max(0, Math.min(1, (fi + 10) / 80))) + rast(i) * .07; tutam([N(ta, fi, 1.02), N(ta + 4, fi + 7, kay(1.02, uz, .6)), N(ta + 12, fi + 15, uz)], 8.2, { kok: .8, n: 7, ton: rast(i + 3) * .08 }); }
        for (let i = 0; i < 8; i++) { const ta = (i - 3.5) * 14; if (!sapka) tutam([N(ta, 34, 1.03), N(ta + 3, 46, 1.2), N(ta + 9, 60, 1.38), N(ta + 14, 66, 1.45)], 8, { kok: .8, ton: .08 }); }
        for (const s of [-1, 1]) for (let i = 0; i < 3; i++) tara(s * (74 + i * 16), 26, s * (76 + i * 16), -10 - i * 5, 5.5, .06, 1.08);
      }
    };
    (SAC[A.model] || SAC.topuz)();
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(NR, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(X);
    kafa.add(M(g, mat('#ffffff', { map: telDoku, vertexColors: true, roughness: .5, sheen: .7, sheenRoughness: .4, sheenColor: acik.clone().lerp(new T.Color('#fff'), .3), side: T.DoubleSide })));
  }

  // ---- Süs ----
  const sekilGeo = (f, d) => { const s = new T.Shape(); f(s); const q = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: 1, bevelSize: 1, bevelSegments: 3, curveSegments: 10 }); q.translate(0, 0, -d / 2); return q; };
  function sus(k, A) {
    const a = A.aks, parlak = r => mat(r, { roughness: .3, clearcoat: .8, sheen: 0 });
    if (a === 'gozluk' || a === 'yildizgozluk') {
      const y = a !== 'gozluk', m = parlak(y ? '#ffc52e' : '#7b4fd6'), cam = new T.MeshPhysicalMaterial({ color: '#bfeaff', transparent: true, opacity: .13, roughness: .1, depthWrite: false });
      for (const s of [-1, 1]) { const g = new T.Group(); if (y) { const yol = (S, r) => { for (let i = 0; i <= 10; i++) { const f = Math.PI / 2 + i * Math.PI / 5, q = (i % 2 ? .66 : 1) * r; S[i ? 'lineTo' : 'moveTo'](Math.cos(f) * q, Math.sin(f) * q); } }, S = new T.Shape(), H = new T.Path(); yol(S, 21); yol(H, 16.500); S.holes.push(H); const q = new T.ExtrudeGeometry(S, { depth: 2, bevelEnabled: true, bevelThickness: 1, bevelSize: 1, bevelSegments: 3 }); g.add(M(q, m)); } else g.add(M(new T.TorusGeometry(15, 2, 12, 40), m)); const c = new T.Mesh(new T.CircleGeometry(y ? 13 : 14.500, 28), cam); c.renderOrder = 5; g.add(c); g.position.set(s * 18.500, 0, 43.500); g.rotation.y = s * .3; k.add(g); const b = M(new T.CylinderGeometry(1.500, 1.500, 34, 8), m, s * 42, 2, 22); b.rotation.set(Math.PI / 2, 0, -s * .3); k.add(b); }
      const o = M(new T.CylinderGeometry(1.800, 1.800, 8, 8), m, 0, 2, 47); o.rotation.z = Math.PI / 2; k.add(o);
    }
    if (a === 'sapka') { const m = mat('#2f86e0', { roughness: .85, side: T.DoubleSide }), dk = mat('#1f66b8', { roughness: .9 }); k.add(M(new T.SphereGeometry(49.500, 40, 20, 0, Math.PI * 2, 0, Math.PI * .47), m, 0, 9, -2, 1, .98, 1)); for (let i = 0; i < 3; i++) { const d = M(new T.TorusGeometry(49.700, .5, 6, 48, Math.PI), dk, 0, 9, -2, 1, .98, 1); d.rotation.y = i * Math.PI / 3 + .5; k.add(d); } const sh = new T.CylinderGeometry(34, 36, 3, 40, 1, false, -Math.PI / 2, Math.PI), s = M(sh, m, 0, 14, 36, 1.050, 1, .950); s.rotation.x = .2; k.add(s, M(kure(4), dk, 0, 57.500, -2)); const y = new T.Mesh(new T.PlaneGeometry(20, 20), new T.MeshLambertMaterial({ map: tuval(128, 128, g => { g.translate(64, 64); g.scale(1.700, 1.700); amblem.yildiz(g); }), transparent: true })); y.position.set(0, 34, 42.500); y.rotation.x = -.62; k.add(y); }
    if (a === 'fiyonk') { const m = mat('#ff5f8f', { roughness: .75 }), f = new T.Group(); for (const s of [-1, 1]) { const g = M(sekilGeo(S => { S.moveTo(0, 0); S.bezierCurveTo(s * 7, 13, s * 19, 14, s * 20, 5); S.quadraticCurveTo(s * 18, 0, s * 20, -5); S.bezierCurveTo(s * 19, -14, s * 7, -13, 0, 0); }, 4), m); g.rotation.y = -s * .3; f.add(g); const u = M(sekilGeo(S => { S.moveTo(0, 0); S.lineTo(s * 13, -17); S.lineTo(s * 7, -16); S.lineTo(s * 4, -20); S.closePath(); }, 2), m, 0, 0, -2); f.add(u); } f.add(M(kure(1), mat('#ff86aa', { roughness: .7 }), 0, 0, 2, 5.500, 6, 4.500)); f.position.set(24, 45, 24); f.rotation.set(-.35, .45, -.4); k.add(f); }
    if (a === 'kulaklik') { const m = parlak('#7b4fd6'), y = mat('#ffc52e', { roughness: .8 }); k.add(M(new T.TorusGeometry(59, 3.600, 12, 44, Math.PI), m, 0, 0, -2)); { const u = M(new T.TorusGeometry(58, 4.600, 12, 30, Math.PI * .4), mat('#b99af2'), 0, 0, -2); u.rotation.z = Math.PI * .3; k.add(u); } for (const s of [-1, 1]) { const g = new T.Group(); for (const [r, h, x, mm] of [[14, 7, 3, m], [13, 7, -3, y], [8, 3, 8, y]]) { const q = M(new T.CylinderGeometry(r, r, h, 30), mm, s * x); q.rotation.z = Math.PI / 2; g.add(q); } g.position.set(s * 56, -4, 0); k.add(g); } }
    if (a === 'tac') { const m = parlak('#ffc52e'), n = 40, q = new T.CylinderGeometry(25, 23, 17, n * 2, 1, true), p = q.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { const f = Math.atan2(p.getX(i), p.getZ(i)); p.setY(i, 1 + 13 * Math.abs(Math.cos(f * 3.5)) ** 1.5); } q.computeVertexNormals(); m.side = T.DoubleSide; const f = new T.Group(); f.add(M(q, m)); const h = M(new T.TorusGeometry(23.500, 2, 10, 40), m, 0, -8, 0); h.rotation.x = Math.PI / 2; f.add(h); ['#ff5f8f', '#26bfc4', '#7b4fd6'].forEach((r, i) => { const t = (i - 1) * .8; f.add(M(kure(3), parlak(r), Math.sin(t) * 25, -2, Math.cos(t) * 25)); }); f.position.set(0, 52, 3); f.rotation.x = .12; k.add(f); }
    if (a === 'cicektac') ['#ff7fa6', '#ffc52e', '#b58af0', '#ff7a66', '#ff7fa6', '#fff', '#ffc52e'].forEach((r, i) => { const ta = (i - 3) * 25, p = N(ta, 40 - Math.abs(i - 3) * 3, 1.24), g = new T.Group(), m = mat(r); for (let j = 0; j < 5; j++) { const f = j * 1.257; g.add(M(kure(1, 14, 10), m, Math.cos(f) * 5.200, Math.sin(f) * 5.200, 0, 4.200, 4.200, 2.200)); } g.add(M(kure(1, 12, 10), mat(r === '#ffc52e' ? '#ff9a3d' : '#ffe07a'), 0, 0, 1.800, 3, 3, 2)); g.position.copy(p); g.lookAt(p.clone().multiplyScalar(2)); g.scale.setScalar(i % 2 ? .85 : 1.050); k.add(g); });
    HEDIYE[a]?.(k, parlak);
  }
  // ---- Boncukla açılan süsler (hangi sırayla açıldıkları hediye.js içinde) ----
  const yarimTac = (k, renk, z = 4) => k.add(M(new T.TorusGeometry(55, 2.7, 10, 44, Math.PI), mat(renk, { roughness: .6 }), 0, 0, z));
  const yildizGeo = (r, d) => sekilGeo(S => { for (let i = 0; i <= 10; i++) { const f = Math.PI / 2 + i * Math.PI / 5, q = (i % 2 ? .52 : 1) * r; S[i ? 'lineTo' : 'moveTo'](Math.cos(f) * q, Math.sin(f) * q); } }, d);
  const kulakGeo = (b, d) => sekilGeo(S => { S.moveTo(-15 * b, 0); S.quadraticCurveTo(-13 * b, 20 * b, -3 * b, 31 * b); S.quadraticCurveTo(0, 34 * b, 3 * b, 31 * b); S.quadraticCurveTo(13 * b, 20 * b, 15 * b, 0); S.quadraticCurveTo(0, -5 * b, -15 * b, 0); }, d);
  const cicek = (renk, b) => { const g = new T.Group(), m = mat(renk); for (let j = 0; j < 5; j++) { const f = j * 1.257; g.add(M(kure(1, 14, 10), m, Math.cos(f) * 5.2, Math.sin(f) * 5.2, 0, 4.2, 4.2, 2.2)); } g.add(M(kure(1, 12, 10), mat('#ffe07a'), 0, 0, 1.8, 3, 3, 2)); g.scale.setScalar(b); return g; };
  const ponpon = (r, renk) => { const L = []; for (let i = 0; i < 46; i++) { const y = 1 - (i + .5) / 23, f = i * 2.4, q = Math.sqrt(1 - y * y); L.push(M(kure(r * .36, 8, 6), null, Math.cos(f) * q * r * .78, y * r * .78, Math.sin(f) * q * r * .78)); } return birlestir(L, mat(renk, { roughness: 1 })); };
  const serit = (w, h, renkler, f) => tuval(w, h, g => { renkler.forEach((r, i) => { g.fillStyle = r; g.fillRect(0, i * h / renkler.length, w, h / renkler.length + 1); }); f?.(g); });
  const HEDIYE = {
    kedikulak(k) {
      yarimTac(k, '#7b4fd6', 8); const beyaz = mat('#fffaf6', { roughness: 1, sheen: .6 }), pembe = mat('#ff9dac', { roughness: .8 });
      for (const s of [-1, 1]) { const g = new T.Group(); g.add(M(kulakGeo(1, 6), beyaz), M(kulakGeo(.62, 3), pembe, 0, 3, 3.4)); g.position.set(s * 30, 45, 10); g.rotation.z = -s * .42; k.add(g); }
    },
    parti(k) {
      const t = serit(16, 256, ['#26bfc4', '#ffffff', '#ff6f91', '#ffffff', '#ffc52e', '#ffffff', '#8a63e0', '#ffffff']), g = new T.Group();
      g.add(M(new T.ConeGeometry(19, 46, 36, 1, true), mat('#ffffff', { map: t, roughness: .6, side: T.DoubleSide }), 0, 23, 0)); const p = ponpon(7.5, '#ffc52e'); p.position.y = 47; g.add(p);
      ['#ff6f91', '#ffffff'].forEach((r, n) => g.add(birlestir([0, 1, 2, 3, 4, 5, 6].map(i => { const f = (i * 2 + n) / 14 * Math.PI * 2; return M(kure(3.4, 12, 8), null, Math.cos(f) * 19, 0, Math.sin(f) * 19); }), mat(r, { roughness: 1 }))));
      g.position.set(5, 47, 6); g.rotation.set(.06, 0, -.16); k.add(g);
    },
    anten(k, parlak) {
      yarimTac(k, '#ff6f91', 8); const tel = parlak('#8a63e0'), sari = parlak('#ffc52e');
      for (const s of [-1, 1]) { const L = []; for (let i = 0; i <= 60; i++) { const u = i / 60, f = u * Math.PI * 9; L.push(V(s * (17 + u * 9) + Math.cos(f) * 3.4, 51 + u * 23, 9 + Math.sin(f) * 3.4)); } k.add(M(new T.TubeGeometry(new T.CatmullRomCurve3(L), 120, 1.1, 6), tel)); const y = M(yildizGeo(13, 4), sari, s * 28, 84, 10); y.rotation.z = -s * .25; k.add(y); }
    },
    bere(k) {
      const orgu = serit(256, 128, ['#ff6b5e'], g => { g.fillStyle = '#ffffff'; g.fillRect(0, 74, 256, 9); g.fillRect(0, 108, 256, 7); for (let x = 0; x < 256; x += 16) { g.beginPath(); g.moveTo(x, 104); g.lineTo(x + 8, 87); g.lineTo(x + 16, 104); g.closePath(); g.fill(); } g.fillStyle = 'rgba(120,20,40,.16)'; for (let x = 0; x < 256; x += 4) g.fillRect(x, 0, 1.4, 128); });
      const lastik = tuval(256, 8, g => { for (let x = 0; x < 256; x += 4) { g.fillStyle = x % 8 ? '#ffffff' : '#e6dcf2'; g.fillRect(x, 0, 4, 8); } });
      k.add(M(new T.SphereGeometry(50, 44, 22, 0, Math.PI * 2, 0, Math.PI * .5), mat('#ffffff', { map: orgu, roughness: 1, side: T.DoubleSide }), 0, 15, -3, 1, .94, 1)); const h = M(new T.TorusGeometry(46.5, 6, 14, 60), mat('#ffffff', { map: lastik, roughness: 1 }), 0, 20, -3, 1, 1, 1.2); h.rotation.x = Math.PI / 2; k.add(h); const p = ponpon(13, '#ffffff'); p.position.set(0, 68, -3); k.add(p);
    },
    korsan(k) {
      const koyu = '#2f2b57', ic = k; k = new T.Group(); k.position.y = 7; ic.add(k); k.add(M(new T.SphereGeometry(49.5, 40, 18, 0, Math.PI * 2, 0, Math.PI * .47), mat(koyu, { roughness: .9 }), 0, 9, -2));
      const n = 72, m = 8, P = [], U = [], X = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const f = (i / n - .5) * Math.PI * 2, v = j / m, on = Math.cos(f) ** 2, r = 50.5 + v * (5 + 17 * (1 - on)); P.push(Math.sin(f) * r, 9 + v * (9 + 33 * on ** 1.3), Math.cos(f) * r - 2); U.push(i / n, v); if (i < n && j < m) { const q = i * (m + 1) + j; X.push(q, q + m + 1, q + 1, q + 1, q + m + 1, q + m + 2); } }
      const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(P, 3)); q.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); q.setIndex(X); q.computeVertexNormals();
      k.add(M(q, mat('#ffffff', { roughness: .9, side: T.DoubleSide, map: tuval(1024, 256, g => { g.fillStyle = koyu; g.fillRect(0, 0, 1024, 256); g.fillStyle = '#ffc52e'; g.fillRect(0, 0, 1024, 26); g.translate(512, 150); g.scale(1.35, 2.5); amblem.pati(g); }) })));
    },
    hasir(k) {
      const orgu = tuval(128, 128, g => { g.fillStyle = '#f3cf7a'; g.fillRect(0, 0, 128, 128); for (let y = 0; y < 128; y += 16) for (let x = 0; x < 128; x += 16) { g.fillStyle = (x + y) / 16 % 2 ? '#e2b455' : '#fbe09a'; g.fillRect(x + 1, y + 2, 14, 12); } }); orgu.wrapS = orgu.wrapT = T.RepeatWrapping; orgu.repeat.set(9, 3);
      const m = mat('#ffffff', { map: orgu, roughness: 1, side: T.DoubleSide }), g = new T.Group(); g.position.y = 6; k.add(g);
      g.add(M(new T.SphereGeometry(50, 44, 20, 0, Math.PI * 2, 0, Math.PI * .5), m, 0, 14, -3, 1, .84, 1), M(new T.LatheGeometry([[49, 1.5], [60, 0], [72, 1.5], [82, 6], [82.5, 8], [72, 4], [60, 2.500], [49, 3]].map(([x, y]) => new T.Vector2(x, y)), 60), m, 0, 14, -3));
      const b = M(new T.TorusGeometry(49.5, 4.2, 12, 60), mat('#ff5c7f', { roughness: .8 }), 0, 20, -3, 1, 1, 1.5); b.rotation.x = Math.PI / 2; g.add(b); const c = cicek('#ffffff', 1.7); c.position.set(25, 23, 42); c.rotation.set(-.1, .5, 0); g.add(c);
    },
    dinobas(k) {
      const yesil = mat('#5fc46a', { roughness: .9 }), beyaz = mat('#ffffff', { roughness: .4 }), kara = mat('#1f1a30', { roughness: .3 }), g = new T.Group(); g.position.y = 4; k.add(g);
      g.add(M(new T.SphereGeometry(50.5, 44, 22, 0, Math.PI * 2, 0, Math.PI * .5), mat('#5fc46a', { roughness: .9, side: T.DoubleSide }), 0, 14, -3, 1, .96, 1)); const h = M(new T.TorusGeometry(48, 5, 12, 60), mat('#49a855', { roughness: 1 }), 0, 17, -3, 1, 1, 1.2); h.rotation.x = Math.PI / 2; g.add(h);
      for (let i = 0; i < 5; i++) { const a = .16 - i * .36, d = M(new T.ConeGeometry(8.5 - i * .5, 20 - i * 1.5, 4), mat('#ffc52e', { roughness: .7 }), 0, 14 + Math.cos(a) * 56, -3 + Math.sin(a) * 56, .55, 1, 1); d.rotation.x = a; g.add(d); }
      for (const [x, b] of [[-15, 1], [15, 1]]) { const d = M(new T.ConeGeometry(7.5, 17 * b, 4), mat('#ffc52e', { roughness: .7 }), x, 66, 4, 1, 1, .6); d.rotation.z = -x * .022; g.add(d); }
      g.add(birlestir([-3, -2, -1, 0, 1, 2, 3].map(i => { const a = i * .27, d = M(new T.ConeGeometry(5, 11, 4), null, Math.sin(a) * 50, 9, Math.cos(a) * 50 * 1.02 - 2); d.rotation.set(Math.PI, a, 0); return d; }), beyaz)); // alındaki dişler
      for (const s of [-1, 1]) { const e = new T.Group(); e.add(M(kure(12, 24, 18), yesil), M(kure(8.5, 22, 16), beyaz, 0, 1, 5.5), M(kure(4.6, 18, 14), kara, 0, 1.5, 10.8), M(kure(1.5, 10, 8), beyaz, 1.6, 3.6, 14.6)); e.position.set(s * 23, 50, 27); e.rotation.y = s * .2; g.add(e, M(kure(2.2, 12, 8), mat('#3c8f48'), s * 7, 33, 43.5)); }
    },
    gokkusagitac(k) {
      yarimTac(k, '#ffffff', 8); const g = new T.Group(); g.position.set(0, 49, 8); k.add(g);
      ['#ff6b5e', '#ff9f3a', '#ffd43a', '#5fc46a', '#4fa3f5', '#9b6cf0'].forEach((r, i) => g.add(M(new T.TorusGeometry(35 - i * 4.1, 2.3, 10, 40, Math.PI), mat(r, { roughness: .5 }), 0, 0, 0, 1, 1, 1.6)));
      const b = mat('#ffffff', { roughness: 1 }); for (const s of [-1, 1]) for (const [x, y, z, r] of [[25, 0, 3, 10], [35, -2, 2, 8], [16, -2, 3, 7.5], [28, 6, 1, 7]]) g.add(M(kure(r, 20, 14), b, s * x, y, z));
    },
    unicorn(k, parlak) {
      yarimTac(k, '#ff8fb5', 8); const t = tuval(64, 128, g => { g.fillStyle = '#fff1c2'; g.fillRect(0, 0, 64, 128); g.strokeStyle = '#ffb51e'; g.lineWidth = 7; for (let y = -64; y < 160; y += 21.333) { g.beginPath(); g.moveTo(-4, y + 25); g.lineTo(68, y - 1); g.stroke(); } }); t.wrapS = T.RepeatWrapping;
      const h = M(new T.ConeGeometry(8, 42, 30), mat('#ffffff', { map: t, roughness: .35, clearcoat: .7 }), 0, 68, 24); h.rotation.x = .26; k.add(h); const beyaz = mat('#ffffff', { roughness: 1 }), pembe = mat('#ffa9c6', { roughness: .9 });
      for (const s of [-1, 1]) { const g = new T.Group(); g.add(M(kulakGeo(.72, 5), beyaz), M(kulakGeo(.44, 3), pembe, 0, 2, 2.8)); g.position.set(s * 31, 45, 11); g.rotation.z = -s * .5; k.add(g); }
      [['#8a63e0', -15, 49, 27, 1.05], ['#ff6f91', 0, 46, 32, 1.25], ['#26bfc4', 15, 49, 27, 1.05]].forEach(([r, x, y, z, b]) => { const c = cicek(r, b); c.position.set(x, y, z); c.rotation.set(-.35, x * .02, 0); k.add(c); });
    },
    uzay(k, parlak) {
      const beyaz = parlak('#ffffff'), mor = parlak('#8a63e0'), h = M(new T.TorusGeometry(42, 6, 16, 56), beyaz, 0, -43, 0); h.rotation.x = Math.PI / 2; k.add(h); { const b = M(new T.TorusGeometry(43, 3, 12, 56), mor, 0, -36, 0); b.rotation.x = Math.PI / 2; k.add(b); }
      const cam = new T.Mesh(new T.SphereGeometry(63, 48, 32, 0, Math.PI * 2, 0, Math.PI * .73), new T.MeshPhysicalMaterial({ color: '#cfeeff', transparent: true, opacity: .2, roughness: .05, clearcoat: 1, depthWrite: false })); cam.position.y = 4; cam.renderOrder = 6; k.add(cam);
      const isik = new T.Mesh(new T.PlaneGeometry(126, 126), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, depthTest: false, map: tuval(256, 256, g => { g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 11; g.beginPath(); g.arc(128, 128, 106, 3.5, 4.25); g.stroke(); g.beginPath(); g.arc(128, 128, 106, 4.42, 4.5); g.stroke(); g.strokeStyle = 'rgba(140,190,240,.75)'; g.lineWidth = 4; g.beginPath(); g.arc(128, 128, 124, Math.PI * .8, Math.PI * 2.2); g.stroke(); }) })); isik.position.set(0, 4, 0); isik.renderOrder = 7; k.add(isik);
      for (const s of [-1, 1]) { const q = M(new T.CylinderGeometry(9, 11, 8, 26), mor, s * 62, 0, -4); q.rotation.z = -s * Math.PI / 2; k.add(q); } k.add(M(new T.CylinderGeometry(1.6, 1.6, 18, 10), beyaz, 66, 14, -4), M(kure(5, 16, 12), parlak('#ff6f91'), 66, 25, -4));
    }
  };
  // Pelerin gövdeye bağlanır; koşarken arkaya savrulur (karakter.js, uygula)
  function pelerinYap(G, parlak) {
    const k = new T.Group(), en = 20, boy = 12, P = [], X = []; for (let i = 0; i <= en; i++) for (let j = 0; j <= boy; j++) { const u = i / en * 2 - 1, v = j / boy; P.push(u * (16 + 30 * v ** .8), -v * 60 + u * u * v * 4, -2 - v * 7 + u * u * (9 - v * 5) + Math.cos(u * 11) * 2.4 * v); if (i < en && j < boy) { const q = i * (boy + 1) + j; X.push(q, q + 1, q + boy + 1, q + boy + 1, q + 1, q + boy + 2); } }
    const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(P, 3)); q.setIndex(X); q.computeVertexNormals(); k.add(M(q, mat('#7b4fd6', { roughness: .7, side: T.BackSide })), M(q, mat('#9a78ea', { roughness: .8, side: T.FrontSide }))); k.position.set(0, 30, -13); G.add(k);
    const y = M(new T.TorusGeometry(11.5, 3, 12, 34), mat('#7b4fd6', { roughness: .7 }), 0, 31.5, 0); y.rotation.x = Math.PI / 2; G.add(y, M(yildizGeo(6, 2.4), parlak('#ffc52e'), 0, 28, 14)); return k;
  }
  // Süsün tek başına görünüşü: hediye resimleri için
  function susTek(id) { const k = new T.Group(); if (id === 'pelerin') pelerinYap(k, r => mat(r, { roughness: .3, clearcoat: .8 })); else sus(k, { aks: id }); return k; }

  // ---- Beden ----
  const kumas = tuval(64, 64, g => { for (let i = 0; i < 64; i += 2) for (let j = 0; j < 64; j += 2) { const v = 200 + Math.round(rast(i * 7 + j) * 55); g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(i, j, 2, 2); } }); kumas.wrapS = kumas.wrapT = T.RepeatWrapping; kumas.repeat.set(9, 5);
  function kur(A) {
    const kok = new T.Group(), dis = new T.Group(); kok.add(dis); const R = { kok, dis }, ten = mat(A.ten, { roughness: .58, sheen: .5, sheenColor: new T.Color(karis(A.ten, '#ff8a70', .5)) });
    const kum = (r, o) => mat(r, { roughness: .95, bumpMap: kumas, bumpScale: .6, side: T.DoubleSide, ...o }), ust = kum(A.ust), koyuUst = kum(karis(A.ust, '#5a2a6a', .1)), alt = kum(A.alt), bant = kum(karis(A.alt, '#ffffff', .22)), beyaz = mat('#ffffff', { roughness: .8 }), tur = A.altTur || 'sort';
    if (A.amblem === 'cizgi') { const t = tuval(8, 128, g => { g.fillStyle = A.ust; g.fillRect(0, 0, 8, 128); g.fillStyle = '#ffffff'; for (let y = 8; y < 128; y += 32) g.fillRect(0, y, 8, 15); }); ust.map = t; ust.color.set('#fff'); }
    R.govde = new T.Group(); dis.add(R.govde); const G = R.govde;
    G.add(torna([[.1, -22], [12, -21], [19, -14], [20.200, -5], [18.500, 5], [.1, 8]], alt), M(new T.CylinderGeometry(7.500, 8.500, 15, 20), ten, 0, 35, 0));
    G.add(torna([[20.400, -5], [23.600, -4.500], [24.600, .5], [23.400, 9], [20.400, 19], [15.500, 27], [8.800, 32.500]], ust), torna([[20.200, -9], [22, -9.200], [22.600, -7], [22, -4.600], [20.500, -4]], koyuUst)); { const y = M(new T.TorusGeometry(9.200, 2, 10, 30), koyuUst, 0, 32.500, 0, 1, .9, 1); y.rotation.x = Math.PI / 2; G.add(y); }
    if (A.amblem !== 'cizgi') { const w = 29, q = new T.PlaneGeometry(w, w, 12, 12), a = q.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i) + 9.500, r = (y < 9 ? 24.700 - Math.max(0, y) * .1 : 23.500 - (y - 9) * .32) + .7; a.setZ(i, Math.sqrt(Math.max(0, r * r - x * x)) * .86); } q.computeVertexNormals(); const am = M(q, new T.MeshLambertMaterial({ map: tuval(256, 256, g => { g.translate(128, 128); g.scale(2.500, 2.500); amblem[A.amblem](g); }), transparent: true, polygonOffset: true, polygonOffsetFactor: -2 }), 0, 9.500, 0); am.castShadow = false; G.add(am); }
    if (tur === 'etek') { const q = new T.CylinderGeometry(20, 33, 19, 72, 5, true), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const f = Math.atan2(p.getX(i), p.getZ(i)), u = .5 - p.getY(i) / 19, k = 1 + Math.sin(f * 11) * .075 * u; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k * .9); } q.computeVertexNormals(); G.add(M(q, alt, 0, -13, 0, 1, .85, 1)); }
    else { const f = new T.Group(); for (const s of [-1, 1]) { const o = M(new T.TorusGeometry(2.500, .8, 8, 16), beyaz, s * 2.800, 0, 0, 1.200, .8, 1); o.rotation.z = s * .4; const c = M(new T.CapsuleGeometry(.75, 6, 4, 8), beyaz, s * 2, -4.500, .2); c.rotation.z = s * .22; f.add(o, c); } f.position.set(0, -11.500, 18.200); G.add(f); }
    // Kollar ve parmaklı eller
    R.kol = [-1, 1].map(s => { const k = boru(ten, 18), y = boru(ust, 16), e = new T.Group(), par = [M(kure(1, 20, 14), ten, 0, 3.200, 0, 6, 6.400, 4.200)]; for (let i = 0; i < 4; i++) { const f = (i - 1.500) * .3, u = 5 - Math.abs(i - 1.500) * .8, q = M(new T.CapsuleGeometry(2, u, 5, 10), ten, Math.sin(f) * (9 + u * .3), 3 + Math.cos(f) * (6 + u * .5), .4); q.rotation.z = -f; par.push(q); } { const q = M(new T.CapsuleGeometry(2.200, 4, 5, 10), ten, -s * 6.600, 4, 1.500); q.rotation.z = s * .9; par.push(q); } e.add(birlestir(par, ten)); dis.add(k, y, e); return { k, y, e, pd: new T.Group(), s }; });
    // Bacaklar, paça, çorap, bağcıklı ayakkabı
    R.paca = tur === 'pantolon' ? .97 : tur === 'etek' ? .3 : .6; const aym = mat(A.ayak, { roughness: .6 }), koyuA = mat(A.ayak === '#ffffff' ? '#ff8fa9' : karis(A.ayak, '#3a1a5c', .25), { roughness: .7 }), bag = A.ayak === '#ffffff' ? koyuA : beyaz;
    R.bacak = [-1, 1].map(s => {
      const k = boru(ten, 14), y = boru(alt, 18), a = new T.Group(); dis.add(k, y); a.add(M(kure(1, 26, 18), aym, 0, 7.600, 3.500, 9.600, 7.600, 14), M(new T.CylinderGeometry(7.200, 8.600, 8, 22), aym, 0, 12, -2.500));
      { const t = M(new T.TorusGeometry(7.200, 1.700, 8, 24), koyuA, 0, 16, -2.500); t.rotation.x = Math.PI / 2; a.add(t); } a.add(M(new T.CylinderGeometry(6.300, 6.300, 7, 20), beyaz, 0, 19, -2.500)); const tb = M(new T.CapsuleGeometry(9.200, 10.500, 8, 22), beyaz, 0, 2.200, 3.700); tb.rotation.x = Math.PI / 2; tb.scale.set(1.050, 1.040, .3); a.add(tb, M(kure(1, 20, 14), beyaz, 0, 6, 13.200, 7.400, 5, 5.400)); { const c = M(new T.CapsuleGeometry(9.400, 10.500, 6, 22), koyuA, 0, 3.300, 3.700); c.rotation.x = Math.PI / 2; c.scale.set(1.050, 1.040, .06); a.add(c); }
      for (let i = 0; i < 3; i++) { const c = M(new T.CapsuleGeometry(1, 7.500, 4, 8), bag, 0, [15.700, 15.300, 14.400][i], 5.200 + i * 2.900); c.rotation.set(0, 0, Math.PI / 2 + (i % 2 ? .16 : -.16)); a.add(c); } dis.add(a); return { k, y, a, s };
    });
    // Kafa
    R.kafa = new T.Group(); dis.add(R.kafa); const kg = kafaGeo(43, 42, 41, .095), kulakIc = mat(karis(A.ten, '#e0584a', .28), { roughness: .8 }); R.kafa.add(M(kg, ten)); R.yuz = new T.Mesh(kapak(kg, .5, 108.900), yuzMat()); R.yuz.renderOrder = 3; R.kafa.add(R.yuz);
    R.kulak = [-1, 1].map(s => { const k = new T.Group(); k.position.set(s * 45, -6, 0); k.add(M(kure(1, 20, 16), ten, 0, 0, 0, 6, 9.500, 6.500), M(kure(1, 16, 12), kulakIc, s * 1.500, 0, 3.200, 3.600, 6, 4)); R.kafa.add(k); return k; });
    R.kafa.add(M(kure(1, 20, 14), mat(karis(A.ten, '#ff6a4a', .2), { roughness: .5, sheen: .4 }), 0, -9, 42, 5.200, 4, 4.400)); sacYap(R.kafa, A); sus(R.kafa, A); if (A.aks === 'pelerin') R.pelerin = pelerinYap(R.govde, r => mat(r, { roughness: .3, clearcoat: .8 })); return R;
  }
  const kolBoy = u => 6.6 - u * 1.3, kolAgzi = u => (u < .16 ? 9.8 * Math.sqrt(1 - (1 - u / .16) ** 2) : u < .76 ? 9.8 + u * .6 : u < .8 ? 9.2 : u > .96 ? 9.4 : 10.9);
  const pacaAgzi = (u, tur) => u < .1 ? 9.8 * Math.sqrt(1 - (1 - u / .1) ** 2) : tur > .9 ? (u < .84 ? 9.8 + Math.sin(u * 3.2) * 1 : u < .87 ? 8.2 : 8.8) : (u < .7 ? 9.6 + u * 1 : u < .75 ? 9.3 : u > .97 ? 9.8 : 11.2);
  return { GOZ, kur, susTek, yuz, kolBoy, kolAgzi, pacaAgzi };
};
