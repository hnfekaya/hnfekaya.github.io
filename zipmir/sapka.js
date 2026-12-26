// Şapka durağı: ders nesnesi üç şapkadan birinin altına saklanır, şapkalar yer değiştirir, çocuk nesneyi bulur. Üç tur sürer.
// Boş şapka açık kalır, bir şey kaybolmaz. Sonuç öğrenme kaydına girmez, kartlar gibi yalnızca oyundur.
const Sapka = (() => {
  const TUR = 3, RENK = ['#7b4fd6', '#ff7a66', '#26bfc4'];
  // takas: her turda şapkaların kaç kez yer değiştirdiği. Yaşı küçük olanda az ve yavaş, şapkaların rengi de ayrı ki izlemesi kolay olsun
  const kur = (D, secim, kucuk, bas) => kar(secim.filter(i => SES['bul_' + D.nesne[i][0]])).slice(0, TUR).map((h, k) => ({ hedef: h, kolay: kucuk, takas: kucuk ? [1, 1, 2][k] : k + (bas > 2 ? 2 : 1), sn: kucuk ? .9 : .65 }));
  // Şapkaların durduğu üç yer. Yatayda alçak ekranda biraz küçülüp aşağı iner ki kalkan şapka yazının altına girmesin
  const Y = k => { const p = secenekYeri({ sec: [0, 1, 2] }, k); if (YAN) { p.r = Math.min(p.r, (GY - UST - 6) / 3); p.y = Math.max(p.y, UST - 6 + p.r * 2.15); } return p; };
  // Yer değiştirirken biri üstten, biri alttan dolanır
  function yer(d, s) {
    const a = Y(s.yer), T = d.tak; if (!T || T.a !== s && T.b !== s) return a;
    const b = Y(T.a === s ? T.b.yer : T.a.yer), u = T.u * T.u * (3 - 2 * T.u), k = Math.sin(u * Math.PI); return { x: a.x + (b.x - a.x) * u, y: a.y + (T.a === s ? -1 : 1) * k * a.r * .55, r: a.r * (1 + (T.a === s ? -.08 : .08) * k) };
  }
  function gir(d) { Object.assign(d, { t: 0, no: 0, kap: false }); tur(d, true); }
  function tur(d, bekle) {
    const T = d.turlar[d.no], ic = Math.floor(Math.random() * 3); Object.assign(d, T, { sap: [0, 1, 2].map(k => ({ yer: k, renk: T.kolay ? RENK[k] : RENK[0], ic: k === ic, ac: true, u: 1 })), asama: 'bak', asT: 0, bosT: 0, tak: null });
    banner('İyi bak, aklında tut!', 0, 'bak'); Ses.soyle([...adSesi(G.B.D.nesne[d.hedef][0]), ...(d.no ? [] : ['bak'])], null, bekle);
    sozBitince(1.5, () => { if (G.durak !== d) return; for (const s of d.sap) s.ac = false; Ses.kon(); d.asama = 'karis'; sonra(.5, () => takas(d, d.takas)); });
  }
  function takas(d, n, once) {
    if (G.durak !== d) return; if (!n) { d.tak = null; d.asama = 'sec'; d.bosT = 0; return soyle(d, true); }
    const A = d.sap, ic = A.find(s => s.ic), b = kar(A.filter(s => s !== ic && s !== once))[0], cift = !once || Math.random() < .7 ? [ic, b] : kar(A.filter(s => s !== ic)); d.tak = { a: cift[0], b: cift[1], u: 0, n, son: b }; Ses.zip(); // çoğu takasta nesnenin şapkası oynar
  }
  function soyle(d, bekle) {
    if (d.asama !== 'sec') { banner('İyi bak, aklında tut!', 0, 'bak'); return Ses.soyle('bak', null, bekle); }
    const id = G.B.D.nesne[d.hedef][0], ses = 'bul_' + id; banner(id[0] === 'h' && id.length === 2 ? `Hadi ${id[1]} harfini bulalım!` : SES[ses][2], 0, ses); Ses.soyle(ses, null, bekle);
  }
  function adim(d, dt) {
    d.t += dt; d.asT += dt; d.bosT += dt; for (const s of d.sap) s.u += ((s.ac ? 1 : 0) - s.u) * Math.min(1, dt * 10);
    const T = d.tak; if (T && (T.u += dt / d.sn) >= 1) { [T.a.yer, T.b.yer] = [T.b.yer, T.a.yer]; d.tak = null; takas(d, T.n - 1, T.son); }
  }
  function dokun(d, x, y) {
    if (d.asama !== 'sec' || d.kap) return; const s = d.sap.find(s => { const p = yer(d, s); return !s.ac && Math.abs(x - p.x) < p.r + 14 && Math.abs(y - p.y) < p.r + 22; }); if (!s) return;
    s.ac = true; d.bosT = 0; const p = yer(d, s); if (!s.ic) { Ses.yanlis(); return Ses.soyle('bul_' + G.B.D.nesne[d.hedef][0]); }
    d.asama = 'buldu'; const son = d.no + 1 === d.turlar.length; konfeti(G.cx + p.x, p.y - GY, 40); Ses.kutla(); Ses.soyle(['bildin', ...hayvanSesi(G.B.D.nesne[d.hedef][0])]); banner(G.B.D.nesne[d.hedef][1] + '!', 0);
    if (son) { d.kap = true; d.sevinT = 0; konfeti(O.x, -190, 50); return sozBitince(1.7, () => devam(d)); }
    sozBitince(1.2, () => { if (G.durak === d) { d.no++; tur(d); } });
  }
  function sapkaCiz(g, r, renk) {
    g.lineJoin = 'round'; const dol = c => { g.lineWidth = 4; g.strokeStyle = koyult(c); g.stroke(); g.fillStyle = parlat(g, c, r); g.fill(); };
    g.beginPath(); g.moveTo(-r * .66, r * .62); g.quadraticCurveTo(-r * .6, -r * .2, -r * .74, -r * .78); g.quadraticCurveTo(0, -r * .98, r * .74, -r * .78); g.quadraticCurveTo(r * .6, -r * .2, r * .66, r * .62); g.closePath(); dol(renk);
    g.beginPath(); g.moveTo(-r * .645, r * .22); g.quadraticCurveTo(0, r * .42, r * .645, r * .22); g.lineTo(r * .66, r * .56); g.quadraticCurveTo(0, r * .76, -r * .66, r * .56); g.closePath(); g.fillStyle = '#ffc52e'; g.fill();
    g.beginPath(); g.ellipse(0, r * .66, r * 1.02, r * .24, 0, 0, 7); g.moveTo(r * .62, r * .58); dol(renk); g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.ellipse(-r * .34, -r * .3, r * .1, r * .32, .08, 0, 7); g.fill();
  }
  function ciz(g, d, t) {
    if (d.kap && d.sevinT > 1.2) return; const gir = Math.min(1, d.t * 3), id = G.B.D.nesne[d.hedef][0], L = d.sap.map(s => ({ s, ...yer(d, s) })).sort((a, b) => a.y - b.y), ip = d.asama === 'sec' && d.bosT > 6; g.save(); g.globalAlpha = gir;
    const u = Y(0), v = Y(2), y = u.y + u.r * .82, w = u.r * 1.18; g.fillStyle = 'rgba(74,37,150,.2)'; g.beginPath(); g.roundRect(u.x - w, y + 6, v.x - u.x + w * 2, 24, 12); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(u.x - w, y, v.x - u.x + w * 2, 24, 12); g.fill(); // raf
    for (const { s, x, y: sy, r } of L) {
      const yy = d.tak ? sy : u.y, kalk = s.u + (ip && s.ic ? .22 * Math.max(0, Math.sin(t * 4)) : 0); if (s.ic && kalk > .03) { g.save(); g.translate(x, yy + r * .22 + (BALON[id] ? -r * .1 : 0)); if (d.asama === 'buldu') g.scale(1.1 + Math.sin(t * 9) * .06, 1.1 + Math.sin(t * 9) * .06); esyaCiz(g, id, r * .5); g.restore(); }
      g.save(); g.translate(x, yy - kalk * r * 1.28); g.rotate(kalk * .16 * (s.yer - 1 || .6)); g.globalAlpha = gir * (d.asama === 'sec' && s.ac ? .45 : 1); sapkaCiz(g, r * .92, s.renk); g.restore();
    }
    g.restore();
  }
  return { kur, yer, gir, soyle, adim, dokun, ciz };
})();
