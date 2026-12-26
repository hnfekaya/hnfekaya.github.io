// Eşini bul durağı: kartlar önce açık durur, sonra kapanır; çocuk ikişer ikişer eşlerini açar. Yanlışta bir şey kaybolmaz.
const Kart = (() => {
  const kur = (secim, cift) => { const s = kar([...secim]).slice(0, cift); return kar([...s, ...s]).map(i => ({ i, u: 1, acik: true, es: false })); };
  function yer(d, k) {
    const n = d.kartlar.length, st = YAN ? Math.ceil(n / 2) : n > 6 ? 4 : n > 4 ? 3 : 2, sat = Math.ceil(n / st), A = YAN && yanAlan(), alt = VH - 16; // yatayda karakterlerin sağındaki bütün alan
    const b = YAN ? Math.min(165, A.w / st - 12, (alt - UST - 8) / sat - 12) : Math.min(132, (VW - 36) / st - 12), a = b + 12;
    return { x: (YAN ? A.x : VW / 2) + (k % st - (st - 1) / 2) * a, y: (YAN ? (UST + alt) / 2 + 2 : GY - 345) + (Math.floor(k / st) - (sat - 1) / 2) * a, b };
  }
  function gir(d) { Object.assign(d, { t: 0, oyna: false, sec: [], hata: 0, kap: false }); soyle(d, true); }
  const metin = d => d.oyna ? [SES.es_bul ? 'es_bul' : '', 'Eşlerini bul!'] : ['bak', 'İyi bak, aklında tut!'];
  function soyle(d, bekle) { const [ses, yazi] = metin(d); banner(yazi, 0, ses); if (ses) Ses.soyle(ses, null, bekle); }
  const kapa = d => { for (const k of d.kartlar) if (!k.es) k.acik = false; };
  function esles(d, a, b) {
    a.es = b.es = a.acik = b.acik = true; a.t = b.t = G.t; d.sec = []; Ses.nesne(); for (const k of [a, b]) { const y = yer(d, d.kartlar.indexOf(k)); konfeti(G.cx + y.x, y.y - GY, 12); }
    if (d.kartlar.every(k => k.es)) sozBitince(.5, () => { if (G.durak !== d) return; d.kap = true; d.sevinT = 0; Ses.kutla(); Ses.soyle('harika'); banner(adli('Harikasın!'), 0); konfeti(O.x, -190, 50); sonra(1.7, () => devam(d)); });
  }
  function adim(d, dt) {
    d.t += dt; for (const k of d.kartlar) k.u += ((k.acik ? 1 : 0) - k.u) * Math.min(1, dt * 11);
    if (!d.oyna && d.t > 2.4 + d.kartlar.length * .35) {
      d.oyna = true; kapa(d); Ses.zip(); soyle(d, true);
      if (!K.kartOgr) { K.kartOgr = 1; kaydet(); const a = d.kartlar[0], b = d.kartlar.find(k => k !== a && k.i === a.i); d.goster = true; sonra(1, () => { a.acik = true; Ses.mama(0); }); sonra(1.8, () => { b.acik = true; Ses.mama(2); }); sonra(2.4, () => { d.goster = false; if (G.durak === d) esles(d, a, b); }); } // ilk seferde Zıpmır bir çifti kendisi açar
    }
  }
  function dokun(d, x, y) {
    if (!d.oyna || d.kap || d.goster || d.sec.length > 1) return;
    const i = d.kartlar.findIndex((k, i) => { const p = yer(d, i); return Math.abs(x - p.x) < p.b / 2 + 5 && Math.abs(y - p.y) < p.b / 2 + 5; }), k = d.kartlar[i]; if (!k || k.es || k.acik) return;
    k.acik = true; d.sec.push(k); Ses.mama(d.sec.length); const id = G.B.D.nesne[k.i][0]; Ses.soyle(d.sec[1] && d.sec[0].i === k.i ? adSesi(id) : 'ad_' + id); if (d.sec.length < 2) return; // hayvanın sesi eşi bulununca duyulur: hızlı açılan kartlarda ses öteki hayvana karışmaz
    const [a, b] = d.sec; if (a.i === b.i) return sonra(.45, () => esles(d, a, b)); d.hata++;
    sozBitince(1, () => { a.acik = b.acik = false; d.sec = []; if (d.hata % 4 === 0) { d.goster = true; for (const k of d.kartlar) k.acik = true; sonra(1.6, () => { kapa(d); d.goster = false; }); } }); // dört yanlışta bir kartlar kısaca açılır
  }
  function ciz(g, d, t) {
    const gir = Math.min(1, d.t * 3); if (!gir || d.kap && d.sevinT > .9) return; // ilk karede kartlar sıfır boyda: çizilirse esyaKalip hata verir
    d.kartlar.forEach((k, i) => {
      const { x, y, b } = yer(d, i), on = k.u > .5, s = Math.abs(k.u * 2 - 1), z = k.es ? 1 + Math.max(0, .3 - (t - k.t)) * .5 : 1, r = b * .2; g.save(); g.translate(x, y + (k.es ? 0 : Math.sin(t * 2 + i) * 2)); g.scale(gir * z * Math.max(.04, s), gir * z);
      g.fillStyle = 'rgba(74,37,150,.22)'; g.beginPath(); g.roundRect(-b / 2, -b / 2 + 6, b, b, r); g.fill(); g.fillStyle = on ? k.es ? '#ffe9a3' : '#fff' : '#8a63e0'; g.beginPath(); g.roundRect(-b / 2, -b / 2, b, b, r); g.fill(); g.lineWidth = 5; g.strokeStyle = on ? k.es ? '#ffc52e' : '#d9ccf7' : '#6a3fca'; g.beginPath(); g.roundRect(-b / 2 + 2.5, -b / 2 + 2.5, b - 5, b - 5, r * .85); g.stroke();
      if (on) { const id = G.B.D.nesne[k.i][0]; g.translate(0, BALON[id] ? -b * .06 : 0); esyaKalip(g, id, b * .31); }
      else { g.fillStyle = 'rgba(255,255,255,.55)'; g.scale(b / 100, b / 100); g.beginPath(); for (const [u, v, w, h] of [[0, 12, 17, 14], [-22, -6, 7, 9], [-8, -20, 7, 9], [8, -20, 7, 9], [22, -6, 7, 9]]) { g.moveTo(u + w, v); g.ellipse(u, v, w, h, 0, 0, 7); } g.fill(); }
      g.restore();
    });
  }
  return { kur, yer, gir, soyle, adim, dokun, ciz };
})();
