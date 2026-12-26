// Zil durağı: Zıpmır renkli zilleri sırayla çalar, çocuk dinler ve aynısını çalar. Üç tur sürer, her turda ezgi biraz uzar.
// Yanlışta bir şey kaybolmaz, Zıpmır ezgiyi yeniden çalar. Ses kapalıysa ziller parlayıp sallandığı için yine oynanır.
const Can = (() => {
  const ZIL = [['#ff5a4d', 0], ['#ffc52e', 4], ['#4fc24f', 7], ['#2b8cff', 12]]; // renk ve ses (yarım ses olarak)
  // n: zil sayısı. dizi: çalınacak ziller; aynı zil üç kez üst üste gelmez
  const kur = kucuk => (kucuk ? [2, 2, 3] : [2, 3, 4]).map(u => { const n = kucuk ? 3 : 4, dizi = []; while (dizi.length < u) { const z = Math.floor(Math.random() * n); if (dizi.at(-1) !== z || dizi.length > 1 && Math.random() < .25 && dizi.at(-2) !== z) dizi.push(z); } return { n, dizi, ara: kucuk ? .8 : .65 }; });
  function yer(d, i) {
    const n = d.n, A = YAN ? yanAlan() : { x: VW / 2, w: Math.min(VW - 16, 640) }, r = Math.min(YAN ? 92 : 78, A.w / n / 2 - 5, YAN ? A.h / 2 - 34 : 99); return { x: A.x + (i - (n - 1) / 2) * Math.min(A.w / n, r * 2 + 26), y: YAN ? A.y + 6 : GY - 330, r };
  }
  function gir(d) { Object.assign(d, { t: 0, no: 0, kap: false, cal: [] }); Ses.kis(true); tur(d, true); }
  function tur(d, bekle) { Object.assign(d, d.turlar[d.no], { hata: 0 }); dinlet(d, bekle); }
  // Zıpmır çalar: önce söz, sonra ziller. no: yeniden başlatılınca eskisi durur
  function dinlet(d, bekle) {
    const no = d.calNo = (d.calNo || 0) + 1, sus = () => G.durak !== d || d.calNo !== no || d.kap; d.asama = 'dinle'; d.i = 0; banner('İyi dinle, sonra sen çal!', 0, 'can_dinle');
    const vur = k => { if (sus()) return; if (k < d.dizi.length) { cal(d, d.dizi[k]); return sonra(d.ara, () => vur(k + 1)); } d.asama = 'cal'; d.bosT = 0; banner('Şimdi sen çal!', 0, 'can_cal'); Ses.soyle('can_cal'); };
    Ses.soyle(d.no || d.hata ? [] : 'can_dinle', null, bekle); sozBitince(d.no || d.hata ? .6 : .4, () => vur(0));
  }
  const cal = (d, z) => { d.cal[z] = G.t; Ses.zil(ZIL[z][1]); };
  function soyle(d) { if (d.asama === 'cal') { d.hata++; dinlet(d); } } // yazıya dokununca ezgi yeniden çalınır
  function adim(d, dt) { d.t += dt; if (d.asama === 'cal') { d.bosT += dt; if (d.bosT > 9) { d.hata++; dinlet(d); } } }
  function dokun(d, x, y) {
    if (d.kap) return; const z = [...Array(d.n).keys()].find(i => { const p = yer(d, i); return Math.hypot(x - p.x, y - p.y) < p.r + 12; }); if (z === undefined) return;
    if (d.asama !== 'cal') return; cal(d, z); d.bosT = 0; const p = yer(d, z);
    if (z !== d.dizi[d.i]) { d.hata++; d.asama = 'bekle'; return sonra(.35, () => { if (G.durak !== d) return; Ses.yanlis(); sonra(.5, () => { if (G.durak === d) dinlet(d); }); }); }
    for (let i = 0; i < 6; i++) { const a = -Math.PI * (i + .5) / 6; parcaEkle(G.cx + p.x + Math.cos(a) * p.r, p.y - GY + Math.sin(a) * p.r, Math.cos(a) * 130, Math.sin(a) * 130, '#fff6c0', 6, .45); }
    if (++d.i < d.dizi.length) return; d.asama = 'oldu'; const son = d.no + 1 === d.turlar.length;
    sonra(.6, () => {
      if (G.durak !== d) return; Ses.kutla(); Ses.soyle(['aferin', 'harika', 'super'][d.no]); konfeti(G.cx + p.x, p.y - GY, 40); banner(adli(['Aferin!', 'Harikasın!', 'Süper oldu!'][d.no]), 0);
      if (son) { d.kap = true; d.sevinT = 0; konfeti(O.x, -190, 50); Ses.kis(false); return sonra(1.8, () => devam(d)); } sozBitince(1.3, () => { if (G.durak === d) { d.no++; tur(d); } });
    });
  }
  const yardim = d => d.asama === 'cal' && d.hata > 1; // iki kez şaşırana sıradaki zil parlar
  const GOVDE_YOL = 'M0 -84Q46 -82 52 -26Q56 24 84 44Q90 56 76 58H-76Q-90 56 -84 44Q-56 24 -52 -26Q-46 -82 0 -84Z';
  function ciz(g, d, t) {
    if (d.kap && d.sevinT > 1.4) return; const gir = Math.min(1, d.t * 2.5), a = yer(d, 0), b = yer(d, d.n - 1), ust = a.y - a.r * 1.06; g.save(); g.globalAlpha = gir; g.lineCap = g.lineJoin = 'round';
    g.strokeStyle = 'rgba(74,37,150,.2)'; g.lineWidth = 13; g.beginPath(); g.moveTo(a.x - a.r * .8, ust + 5); g.lineTo(b.x + b.r * .8, ust + 5); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 12; g.beginPath(); g.moveTo(a.x - a.r * .8, ust); g.lineTo(b.x + b.r * .8, ust); g.stroke(); // askı
    for (let i = 0; i < d.n; i++) {
      const p = yer(d, i), u = d.cal[i] === undefined ? 9 : t - d.cal[i], sal = Math.exp(-u * 3.2) * Math.sin(u * 15) * .32, par = Math.max(0, 1 - u * 2.4), k = p.r / 100, [renk] = ZIL[i]; g.save(); g.translate(p.x, ust);
      if (par || yardim(d) && d.dizi[d.i] === i) { g.fillStyle = par ? `rgba(255,246,190,${par * .75})` : `rgba(255,197,46,${.35 + Math.sin(t * 6) * .2})`; g.beginPath(); g.arc(0, p.r * 1.06, p.r * 1.12, 0, 7); g.fill(); }
      g.rotate(sal); g.scale(k * (1 + par * .06), k * (1 + par * .06)); g.translate(0, 106); g.strokeStyle = '#fff'; g.lineWidth = 9; g.beginPath(); g.arc(0, -94, 11, 0, 7); g.stroke(); g.fillStyle = '#7a4a34'; g.beginPath(); g.arc(-sal * 60, 66, 16, 0, 7); g.fill();
      const y = yolBellek[GOVDE_YOL] ||= new Path2D(GOVDE_YOL); g.strokeStyle = koyult(renk); g.lineWidth = 9; g.stroke(y); g.fillStyle = parlat(g, renk, 90); g.fill(y); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 6; g.beginPath(); g.moveTo(-60, 30); g.quadraticCurveTo(0, 44, 60, 30); g.stroke(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(-25, -34, 8, 26, .12, 0, 7); g.fill(); g.restore();
    }
    g.restore();
  }
  return { kur, yer, gir, soyle, adim, dokun, ciz };
})();
