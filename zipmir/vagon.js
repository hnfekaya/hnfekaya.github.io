// Örüntü treni: vagonlarda ders nesneleri bir sırayla dizilir (elma, muz, elma, muz…), çocuk boş vagona gelecek olanı bulur. Üç tur sürer.
// Yanlışta bir şey kaybolmaz, nesne adını söyler. Sonuç öğrenme kaydına girmez, kartlar gibi yalnızca oyundur.
const Vagon = (() => {
  // Örüntüler: harfler ders nesnelerinin yerine geçer, sonuncusu boş vagondur. Yaşı küçük olanda dört vagon ve iki seçenek
  const KOLAY = ['ABAB', 'ABAB', 'ABABA'], ZOR = [['ABABAB', 'BABABA'], ['AABAAB', 'ABBABB', 'AABBAA'], ['ABCABC']], RENK = ['#ff7a66', '#26bfc4', '#ffb82e', '#8a63e0', '#5fbf57', '#ff6fa5'];
  function kur(D, secim, kucuk) {
    const benzer = (a, b) => D.benzer?.some(s => s.includes(D.nesne[a][1]) && s.includes(D.nesne[b][1]));
    return [0, 1, 2].map(k => {
      const yol = kucuk ? KOLAY[k] : kar([...ZOR[k]])[0], L = kar([...secim]), sec = [L[0]]; for (const i of L.slice(1)) if (sec.length < 3 && !sec.some(j => benzer(i, j))) sec.push(i); // karışan harfler aynı trende olmaz
      const dizi = [...yol].map(h => sec['ABC'.indexOf(h)]), hedef = dizi.at(-1); return { dizi, hedef, sec: kar(kucuk ? sec.filter(i => dizi.includes(i)) : [...sec]) };
    });
  }
  // Tren üstte, seçenekler altında. b: bir vagonun boyu
  function yer(d, i) {
    const n = d.dizi.length, m = d.sec.length, A = YAN ? yanAlan() : { x: VW / 2, w: Math.min(VW - 14, 660) }, b = Math.min(A.w / (n + .95), YAN ? A.h * .3 : 112);
    if (YAN) { const ust = UST + b * 1.42, r = Math.min(88, Math.min(A.w / m, 220) / 2 - 12, (GY - ust) / 2 - 8); return { b, ty: UST + b * .92, tx: A.x, x: A.x + (i - (m - 1) / 2) * Math.min(A.w / m, r * 2 + 44), y: ust + (GY - ust) / 2 + Math.sin(G.t * 2 + i) * 4, r }; }
    const r = m === 2 ? Math.min(84, VW / 6.5) : Math.min(68, VW / 7.6), y = GY - 238 - (m === 2 ? 14 : 0); return { b, ty: Math.max(UST + b, y - r - b * .62 - 34), tx: VW / 2, x: VW / 2 + (i - (m - 1) / 2) * (r * 2 + (m === 2 ? 44 : 26)), y: y + Math.sin(G.t * 2 + i) * 5, r };
  }
  const vagonX = (Y, n, k) => Y.tx + (k - (n + .95) / 2 + .5) * Y.b; // lokomotif en sağda
  function gir(d) { Object.assign(d, { t: 0, no: 0, kap: false }); tur(d, true); }
  function tur(d, bekle) { Object.assign(d, d.turlar[d.no], { turT: 0, bosT: 0, hata: 0, yanlis: {}, uc: null, git: null }); Ses.zip(); soyle(d, bekle); }
  function soyle(d, bekle) { banner('Sırada hangisi var?', 0, 'sirada'); Ses.soyle('sirada', null, bekle); }
  function adim(d, dt) { d.t += dt; d.turT += dt; d.bosT += dt; if (d.uc) d.uc.t += dt; if (d.git !== null && d.git !== undefined) d.git += dt; }
  const ipucu = d => !d.uc && (d.bosT > (d.no ? 7 : 5) || d.hata > 1);
  function dokun(d, x, y) {
    if (d.kap || d.uc || d.turT < .6) return; const i = d.sec.findIndex((s, i) => { const p = yer(d, i); return Math.hypot(x - p.x, y - p.y) < p.r + 14; }), s = d.sec[i]; if (s === undefined) return;
    const p = yer(d, i), id = G.B.D.nesne[s][0]; d.bosT = 0;
    if (s !== d.hedef) { d.yanlis[s] = G.t; d.hata++; Ses.yanlis(); return Ses.soyle(['bu_' + id, 'sirada']); }
    const son = d.no + 1 === d.turlar.length, n = d.dizi.length; d.uc = { t: 0, x: p.x, y: p.y, i }; Ses.nesne(); banner(G.B.D.nesne[s][1] + '!', 0); Ses.soyle(['bildin', ...(son ? ['tren_gitti'] : [])]); sonra(.45, () => { if (G.durak === d) { Ses.boncuk(); konfeti(G.cx + vagonX(p, n, n - 1), p.ty - GY - p.b * .3, 26); } });
    sozBitince(1.3, () => {
      if (G.durak !== d) return; d.git = 0; Ses.korna(); if (son) { d.kap = true; d.sevinT = 0; Ses.kutla(); konfeti(O.x, -190, 50); banner(adli('Süper oldu!'), 0); return sonra(1.8, () => devam(d)); }
      sonra(.95, () => { if (G.durak === d) { d.no++; tur(d); } });
    });
  }
  const teker = (g, x, y, r, don) => { g.fillStyle = '#4a4560'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#e3e9f8'; g.beginPath(); g.arc(x, y, r * .42, 0, 7); g.fill(); g.strokeStyle = '#4a4560'; g.lineWidth = r * .16; g.beginPath(); g.moveTo(x - Math.cos(don) * r * .42, y - Math.sin(don) * r * .42); g.lineTo(x + Math.cos(don) * r * .42, y + Math.sin(don) * r * .42); g.stroke(); };
  function ciz(g, d, t) {
    const n = d.dizi.length, Y = yer(d, 0), b = Y.b, gir = Math.min(1, d.turT / .7), kay = -((1 - gir) ** 3) * VW * 1.3 + (d.git || 0) ** 2 * 1100, don = kay / (b * .16) + t * (d.git ? 3 : 0), y = Y.ty; if (d.kap && d.sevinT > 1.5) return;
    g.save(); g.lineJoin = g.lineCap = 'round'; g.fillStyle = 'rgba(74,37,150,.22)'; g.fillRect(Y.tx - VW, y + b * .43, VW * 2, b * .05); g.fillStyle = '#fff'; g.fillRect(Y.tx - VW, y + b * .4, VW * 2, b * .06); // ray
    for (let k = 0; k <= n; k++) {
      const x = vagonX(Y, n, k) + kay, zip = d.turT > .7 && !d.git ? Math.max(0, Math.sin(t * 5 - k * .8)) * b * .035 : 0; if (x < -b || x > VW + b) continue; g.save(); g.translate(x, y - zip);
      if (k < n) { g.strokeStyle = '#4a4560'; g.lineWidth = b * .06; g.beginPath(); g.moveTo(b * .4, b * .2); g.lineTo(b * .6, b * .2); g.stroke(); }
      const govde = (renk, yol) => { g.beginPath(); yol(); g.lineWidth = b * .05; g.strokeStyle = koyult(renk); g.stroke(); g.fillStyle = parlat(g, renk, b * .5); g.fill(); };
      if (k === n) { // lokomotif
        govde('#4a4560', () => g.roundRect(b * .12, -b * .5, b * .16, b * .3, b * .04)); govde('#7b4fd6', () => g.roundRect(-b * .4, -b * .24, b * .78, b * .52, [b * .06, b * .22, b * .08, b * .06])); govde('#ff5a4d', () => g.roundRect(-b * .42, -b * .58, b * .4, b * .86, b * .07)); g.fillStyle = '#c9f0ff'; g.beginPath(); g.roundRect(-b * .33, -b * .48, b * .22, b * .26, b * .05); g.fill(); g.fillStyle = '#ffe27a'; g.beginPath(); g.arc(b * .37, -b * .02, b * .07, 0, 7); g.fill();
        for (let j = 0; j < 3; j++) { const u = (t * .7 + j / 3) % 1; g.globalAlpha = (1 - u) * .85; g.fillStyle = '#fff'; g.beginPath(); g.arc(b * (.2 - u * .5), -b * (.6 + u * .55), b * (.07 + u * .13), 0, 7); g.fill(); } g.globalAlpha = 1; teker(g, -b * .22, b * .3, b * .15, don); teker(g, b * .2, b * .32, b * .12, don); g.restore(); continue;
      }
      const bos = k === n - 1, dolu = bos && d.uc && d.uc.t > .45; if (!bos || dolu) { const id = G.B.D.nesne[d.dizi[k]][0], q = dolu ? 1 + Math.max(0, .3 - (d.uc.t - .45)) : 1; g.save(); g.translate(0, -b * .24 - (BALON[id] ? b * .05 : 0)); g.scale(q, q); esyaKalip(g, id, b * .34); g.restore(); }
      else { g.fillStyle = 'rgba(255,255,255,.92)'; g.beginPath(); g.arc(0, -b * .24, b * (.36 + Math.sin(t * 5) * .015), 0, 7); g.fill(); g.setLineDash([b * .1, b * .1]); g.strokeStyle = '#7b4fd6'; g.lineWidth = b * .045; g.stroke(); g.setLineDash([]); g.fillStyle = '#7b4fd6'; g.font = `800 ${b * .5}px ${YAZI}`; g.textAlign = 'center'; g.fillText('?', 0, -b * .07); }
      govde(RENK[(k + d.no) % 6], () => { g.moveTo(-b * .44, b * .08); g.lineTo(b * .44, b * .08); g.lineTo(b * .38, b * .3); g.lineTo(-b * .38, b * .3); g.closePath(); }); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-b * .36, b * .13, b * .72, b * .04); teker(g, -b * .2, b * .32, b * .12, don); teker(g, b * .2, b * .32, b * .12, don); g.restore();
    }
    // Seçenekler: beyaz yuvarlaklar; doğrusu boş vagona uçar
    if (d.git === null || d.git === undefined) d.sec.forEach((s, i) => {
      const p = yer(d, i), u = Math.min(1, Math.max(0, d.turT * 2.2 - .9 - i * .15)), id = G.B.D.nesne[s][0], sec = d.uc?.i === i, yan = d.yanlis[s] !== undefined ? Math.max(0, 1 - (t - d.yanlis[s]) * 2) : 0; if (!u) return; const e = 1 - (1 - u) ** 3; let { x, y, r } = p;
      if (sec) { const w = Math.min(1, d.uc.t / .45), q = w * w * (3 - 2 * w); if (w === 1) return; x += (vagonX(p, n, n - 1) - x) * q; y += (p.ty - p.b * .24 - y) * q - Math.sin(w * Math.PI) * 60; r += (p.b * .55 - r) * q; } else if (yan) x += Math.sin((t - d.yanlis[s]) * 40) * 10 * yan;
      g.save(); g.translate(x, y); g.scale(e, e); g.globalAlpha = d.uc && !sec ? .35 : 1; if (!sec) { g.fillStyle = 'rgba(74,37,150,.2)'; g.beginPath(); g.arc(0, 6, r, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); if (ipucu(d) && s === d.hedef) { g.strokeStyle = '#ffc52e'; g.lineWidth = 8; g.beginPath(); g.arc(0, 0, r + 3 + Math.sin(t * 5) * 3, 0, 7); g.stroke(); } }
      g.translate(0, BALON[id] ? -r * .12 : 0); esyaKalip(g, id, r * .62); g.restore();
    });
    g.restore();
  }
  return { kur, yer, gir, soyle, adim, dokun, ciz };
})();
