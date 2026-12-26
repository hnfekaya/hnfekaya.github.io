// Baloncuk durağı: ders nesneleri baloncukların içinde süzülür, çocuk söylenenin hepsini patlatır. Üç tur sürer.
// Yanlış baloncuk patlamaz, sallanıp adını söyler; bir şey kaybolmaz. Sonuç öğrenme kaydına girmez, kartlar gibi yalnızca oyundur.
const Baloncuk = (() => {
  const TUR = 3, harf = id => id[0] === 'h' && id.length === 2;
  // Yaşı küçük olana altı iri baloncuk ve üç hedef, ötekine sekiz baloncuk ve dört hedef
  function kur(D, secim, kucuk) {
    const n = kucuk ? 6 : 8, say = n / 2, benzer = (a, b) => D.benzer?.some(s => s.includes(D.nesne[a][1]) && s.includes(D.nesne[b][1]));
    return kar(secim.filter(i => SES['bul_' + D.nesne[i][0]])).slice(0, TUR).map(h => {
      const dig = D.cift ? [h ^ 1] : kar(secim.filter(i => i !== h && !benzer(i, h))); // zıtlıklarda yalnızca zıddı: "büyük olan" başka neyle karışır belli değil
      return { hedef: h, dizi: kar([...Array(say).fill(h), ...Array.from({ length: n - say }, (_, k) => dig[k % dig.length])]) };
    });
  }
  const yer = (d, k) => { const p = Kart.yer({ kartlar: d.bal }, k); return { x: p.x + Math.sin(G.t * 1.1 + k * 2) * 4, y: p.y + Math.sin(G.t * 1.7 + k * 1.7) * 7, r: p.b / 2 }; };
  function gir(d) { Object.assign(d, { t: 0, no: 0, kap: false }); tur(d, true); }
  function tur(d, bekle) { const T = d.turlar[d.no]; Object.assign(d, { hedef: T.hedef, bal: T.dizi.map(i => ({ i })), say: 0, hata: 0, turT: 0, bosT: 0, tamam: 0 }); soyle(d, bekle); }
  function soyle(d, bekle) { const id = G.B.D.nesne[d.hedef][0], ses = 'bul_' + id; banner(harf(id) ? `Hadi ${id[1]} harfini bulalım!` : SES[ses][2], 0, ses); Ses.soyle(ses, null, bekle); }
  function adim(d, dt) { d.t += dt; d.turT += dt; d.bosT += dt; if (d.tamam) d.tamam += dt; }
  const soz = (d, ses) => Ses.soyle(ses, null, d.say + d.hata > 1); // ilk dokunuş yönergeyi kesebilir, sonrakiler sayıyı ve adı yarıda kesmez
  const ipucu = d => !d.tamam && (d.bosT > (d.no ? 6 : 3.5) || d.hata > 2); // bekleyene ya da şaşırana doğru baloncuklar parlar
  function dokun(d, x, y) {
    if (d.kap || d.tamam || d.turT < .5) return;
    const k = d.bal.findIndex((b, i) => { const p = yer(d, i); return !b.pat && Math.hypot(x - p.x, y - p.y) < p.r + 5; }), b = d.bal[k]; if (!b) return;
    const p = yer(d, k), hedefte = d.bal.filter(b => b.i === d.hedef).length; d.bosT = 0;
    if (b.i !== d.hedef) { b.yan = G.t; d.hata++; Ses.yanlis(); const id = G.B.D.nesne[b.i][0]; return soz(d, ['bu_' + id, ...hayvanSesi(id)]); }
    b.pat = true; d.say++; Ses.mama(d.say); soz(d, 's' + d.say); konfeti(G.cx + p.x, p.y - GY, 10); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; parcaEkle(G.cx + p.x + Math.cos(a) * p.r * .8, p.y - GY + Math.sin(a) * p.r * .8, Math.cos(a) * 170, Math.sin(a) * 170, '#dffbff', 6, .45); }
    if (d.say < hedefte) return;
    d.tamam = .001; sozBitince(.8, () => {
      if (G.durak !== d) return; if (d.no + 1 < d.turlar.length) { d.no++; Ses.zip(); return tur(d); }
      d.kap = true; d.sevinT = 0; Ses.kutla(); Ses.soyle('super'); banner('Süper oldu!', 0); konfeti(O.x, -190, 50); sonra(1.7, () => devam(d));
    });
  }
  function ciz(g, d, t) {
    if (d.kap) return; const parla = ipucu(d);
    d.bal.forEach((b, k) => {
      if (b.pat) return; const { x, y, r } = yer(d, k), u = Math.min(1, Math.max(0, d.turT * 2.4 - k * .12)), gir = 1 - (1 - u) ** 3, yan = b.yan !== undefined ? Math.max(0, 1 - (t - b.yan) * 2.5) : 0; if (!u) return;
      g.save(); g.translate(yan ? x + Math.sin((t - b.yan) * 40) * 10 * yan : x, y + (1 - gir) * 240 - d.tamam ** 2 * 900); g.globalAlpha = Math.max(0, gir * (1 - d.tamam * 1.6));
      if (parla && b.i === d.hedef) { g.strokeStyle = '#ffc52e'; g.lineWidth = 7; g.beginPath(); g.arc(0, 0, r + 3 + Math.sin(t * 5) * 3, 0, 7); g.stroke(); }
      const q = g.createRadialGradient(-r * .25, -r * .3, r * .1, 0, 0, r); q.addColorStop(0, 'rgba(255,255,255,.95)'); q.addColorStop(.72, 'rgba(236,247,255,.9)'); q.addColorStop(1, 'rgba(150,214,255,.95)'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.lineWidth = 3; g.strokeStyle = '#fff'; g.stroke();
      const id = G.B.D.nesne[b.i][0]; g.save(); g.translate(0, BALON[id] ? -r * .14 : 0); esyaKalip(g, id, r * .56); g.restore();
      g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.ellipse(-r * .56, -r * .56, r * .2, r * .1, -.8, 0, 7); g.fill(); g.beginPath(); g.arc(-r * .76, -r * .28, r * .06, 0, 7); g.fill(); g.restore();
    });
  }
  return { kur, yer, gir, soyle, adim, dokun, ciz };
})();
