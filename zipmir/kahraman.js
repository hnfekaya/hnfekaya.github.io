// Çocuğun kendi kahramanı: seçenekler, resimli düğmeler, kayıt (yalnızca bu cihazda)
const $ = s => document.querySelector(s);
const KAHRAMAN = {
  model: ['topuz', 'kisa', 'kivircik', 'uzun', 'kut', 'dik', 'orgu', 'at'],
  sac: ['#241c20', '#5a3322', '#96592f', '#e3a53f', '#b9502a', '#8a63e0', '#ff7fb0', '#3fa9d8'],
  goz: ['kahve', 'siyah', 'ela', 'yesil', 'mavi', 'gri', 'turkuaz', 'mor'],
  ten: ['#ffe6d3', '#ffd6b5', '#f6c49c', '#e2a87a', '#c98a5c', '#a86d48', '#85512f', '#5f3a26'],
  ust: [['#fff4df', 'cicek'], ['#ffc52e', 'pati'], ['#ff7fa6', 'kalp'], ['#8a63e0', 'yildiz'], ['#5a9be8', 'cizgi'], ['#26bfc4', 'gokkusagi'], ['#ff7a66', 'simsek'], ['#5fbf6a', 'roket']],
  alt: [['#e8607a', 'sort'], ['#4b74b8', 'sort'], ['#f39a2e', 'sort'], ['#d8483f', 'pantolon'], ['#4a5f96', 'pantolon'], ['#4a4560', 'pantolon'], ['#8a63e0', 'etek'], ['#ff8fb5', 'etek']],
  ayak: ['#ffffff', '#ff7a66', '#ffc52e', '#26bfc4', '#8a63e0', '#ff8fb5', '#5fbf6a', '#4a4560'],
  aks: ['yok', 'gozluk', 'yildizgozluk', 'sapka', 'kulaklik', 'fiyonk', 'cicektac', 'tac']
};
const SEKME = { model: 'Saç modeli', sac: 'Saç rengi', goz: 'Göz rengi', ten: 'Ten rengi', ust: 'Tişört', alt: 'Şort, pantolon, etek', ayak: 'Ayakkabı', aks: 'Süs' };
const tuvalYap = (boy, f) => { const c = document.createElement('canvas'), o = Math.min(3, Math.max(2, devicePixelRatio || 1)); c.width = c.height = boy * o; const q = c.getContext('2d'); q.scale(o * boy / 100, o * boy / 100); q.lineJoin = q.lineCap = 'round'; f(q); return c; };
// Kahramanın yalnızca başı
const yuzTuval = (A, boy, s = .8) => tuvalYap(boy, q => { q.translate(50, 53 + 107 * s); q.scale(s, s); karakterCiz(q, { ...DURUSLAR.bekle(0), eye: 'acik', mouth: 'acik' }, A); });
const damla = (boy, renk) => tuvalYap(boy, q => { q.beginPath(); q.arc(50, 50, 38, 0, 7); q.fillStyle = 'rgba(74,37,150,.16)'; q.save(); q.translate(0, 4); q.fill(); q.restore(); q.translate(50, 50); q.fillStyle = parlat(q, renk, 40); q.beginPath(); q.arc(0, 0, 38, 0, 7); q.fill(); q.lineWidth = 3; q.strokeStyle = koyult(renk); q.globalAlpha = .5; q.stroke(); });
function giysiCiz(q, tur, A) {
  const dol = r => { q.fillStyle = parlat(q, r, 40); q.strokeStyle = koyult(r); q.lineWidth = 4; q.stroke(); q.fill(); };
  q.save(); q.translate(50, 50);
  if (tur === 'ust') {
    const y = () => { q.beginPath(); q.moveTo(-14, -34); q.quadraticCurveTo(0, -22, 14, -34); q.lineTo(26, -30); q.lineTo(44, -10); q.lineTo(31, 4); q.lineTo(24, -3); q.quadraticCurveTo(24, 20, 27, 34); q.quadraticCurveTo(0, 40, -27, 34); q.quadraticCurveTo(-24, 20, -24, -3); q.lineTo(-31, 4); q.lineTo(-44, -10); q.lineTo(-26, -30); q.closePath(); };
    y(); dol(A.ust); q.save(); y(); q.clip(); if (A.amblem === 'cizgi') { q.fillStyle = 'rgba(255,255,255,.9)'; for (let i = -26; i < 40; i += 18) q.fillRect(-50, i, 100, 8); } else { q.translate(0, 9); q.scale(.44, .44); Uc.amblem[A.amblem](q); } q.restore();
  } else if (tur === 'goz') { const [a, b] = Uc.gozler[A.goz] || Uc.gozler.kahve; q.beginPath(); q.ellipse(0, 0, 37, 37, 0, 0, 7); q.fillStyle = '#fff'; q.fill(); q.strokeStyle = '#cbbdec'; q.lineWidth = 3; q.stroke(); const w = q.createRadialGradient(0, 12, 2, 0, 0, 27); w.addColorStop(0, a); w.addColorStop(.75, b); w.addColorStop(1, karis(b, '#000000', .4)); q.fillStyle = w; q.beginPath(); q.arc(0, 0, 27, 0, 7); q.fill(); q.fillStyle = '#120a0a'; q.beginPath(); q.arc(0, 0, 14, 0, 7); q.fill(); q.fillStyle = '#fff'; q.beginPath(); q.arc(9, -11, 8, 0, 7); q.arc(-9, 12, 3.5, 0, 7); q.fill(); }
  else if (tur === 'alt' && A.altTur === 'etek') { q.beginPath(); q.moveTo(-20, -28); q.lineTo(20, -28); q.lineTo(40, 22); for (let i = 0; i < 5; i++) q.quadraticCurveTo(32 - i * 16, 34, 24 - i * 16, 22); q.closePath(); dol(A.alt); q.strokeStyle = 'rgba(255,255,255,.5)'; q.lineWidth = 3; for (const x of [-1, 0, 1]) { q.beginPath(); q.moveTo(x * 9, -18); q.lineTo(x * 19, 18); q.stroke(); } }
  else if (tur === 'alt' && A.altTur === 'pantolon') { q.beginPath(); q.moveTo(-23, -38); q.lineTo(23, -38); q.quadraticCurveTo(30, 0, 27, 38); q.lineTo(6, 38); q.lineTo(0, -8); q.lineTo(-6, 38); q.lineTo(-27, 38); q.quadraticCurveTo(-30, 0, -23, -38); q.closePath(); dol(A.alt); q.strokeStyle = 'rgba(255,255,255,.55)'; q.lineWidth = 4; q.beginPath(); q.moveTo(-22, -30); q.lineTo(22, -30); q.moveTo(-26, 30); q.lineTo(-7, 30); q.moveTo(26, 30); q.lineTo(7, 30); q.stroke(); }
  else if (tur === 'alt') { q.beginPath(); q.moveTo(-28, -26); q.lineTo(28, -26); q.quadraticCurveTo(34, 6, 36, 26); q.quadraticCurveTo(20, 32, 5, 28); q.lineTo(0, 2); q.lineTo(-5, 28); q.quadraticCurveTo(-20, 32, -36, 26); q.quadraticCurveTo(-34, 6, -28, -26); q.closePath(); dol(A.alt); q.strokeStyle = 'rgba(255,255,255,.55)'; q.lineWidth = 4; q.beginPath(); q.moveTo(-26, -17); q.lineTo(26, -17); q.stroke(); }
  else if (tur === 'ayak') { q.beginPath(); q.moveTo(-34, -24); q.lineTo(-6, -24); q.quadraticCurveTo(0, -4, 22, -2); q.quadraticCurveTo(40, 2, 40, 18); q.lineTo(-36, 18); q.closePath(); dol(A.ayak); q.beginPath(); q.roundRect(-38, 14, 80, 12, 6); dol('#ffffff'); q.strokeStyle = A.ayak === '#ffffff' ? '#b9a8dd' : '#fff'; q.lineWidth = 4; for (const x of [-3, 6]) { q.beginPath(); q.moveTo(x - 4, -12 + (x > 0 ? 6 : 0)); q.lineTo(x + 6, -18 + (x > 0 ? 7 : 0)); q.stroke(); } }
  else if (A.aks === 'yok') { q.beginPath(); q.arc(0, 0, 28, 0, 7); q.moveTo(-20, 20); q.lineTo(20, -20); q.strokeStyle = '#b9a8dd'; q.lineWidth = 8; q.stroke(); }
  else if (A.aks === 'gozluk') { q.strokeStyle = '#7b4fd6'; q.lineWidth = 8; for (const s of [-1, 1]) { q.beginPath(); q.arc(s * 21, 4, 16, 0, 7); q.fillStyle = '#d9f4ff'; q.fill(); q.stroke(); q.beginPath(); q.moveTo(s * 37, 0); q.lineTo(s * 43, -8); q.stroke(); } q.beginPath(); q.moveTo(-6, 1); q.quadraticCurveTo(0, -5, 6, 1); q.stroke(); }
  else if (A.aks === 'sapka') { q.beginPath(); q.moveTo(-32, 14); q.quadraticCurveTo(-34, -28, 0, -29); q.quadraticCurveTo(32, -28, 32, 14); q.closePath(); dol('#2f86e0'); q.beginPath(); q.moveTo(-34, 12); q.quadraticCurveTo(0, 2, 34, 12); q.quadraticCurveTo(48, 20, 42, 26); q.quadraticCurveTo(6, 14, -32, 22); q.closePath(); dol('#1f66b8'); q.save(); q.translate(0, -8); q.scale(.3, .3); Uc.amblem.yildiz(q); q.restore(); }
  else if (A.aks === 'yildizgozluk') { for (const s of [-1, 1]) { q.beginPath(); for (let i = 0; i < 10; i++) { const f = -Math.PI / 2 + i * Math.PI / 5, w = i % 2 ? 13 : 23; q.lineTo(s * 21 + Math.cos(f) * w, 3 + Math.sin(f) * w); } q.closePath(); q.fillStyle = '#c9efff'; q.fill(); q.strokeStyle = '#ffb51e'; q.lineWidth = 7; q.stroke(); } }
  else if (A.aks === 'tac') { q.beginPath(); q.moveTo(-34, 24); q.lineTo(-38, -18); q.lineTo(-18, 2); q.lineTo(0, -28); q.lineTo(18, 2); q.lineTo(38, -18); q.lineTo(34, 24); q.quadraticCurveTo(0, 32, -34, 24); q.closePath(); dol('#ffc52e'); ['#ff5f8f', '#26bfc4', '#7b4fd6'].forEach((r, i) => { q.beginPath(); q.arc((i - 1) * 18, 15, 5, 0, 7); q.fillStyle = r; q.fill(); }); }
  else if (A.aks === 'cicektac') { q.strokeStyle = '#5fbf6a'; q.lineWidth = 6; q.beginPath(); q.arc(0, 22, 36, Math.PI * 1.05, -.05 * Math.PI); q.stroke(); [['#ff7fa6', -34, 10, .8], ['#ffc52e', -21, -9, .95], ['#b58af0', 0, -16, 1.15], ['#ff7a66', 21, -9, .95], ['#ff7fa6', 34, 10, .8]].forEach(([r, x, y, k]) => { q.fillStyle = r; q.beginPath(); for (let j = 0; j < 5; j++) { const f = j * 1.257 - 1.57, X = x + Math.cos(f) * 7 * k, Y = y + Math.sin(f) * 7 * k; q.moveTo(X + 6 * k, Y); q.arc(X, Y, 6 * k, 0, 7); } q.fill(); q.fillStyle = '#fff3b8'; q.beginPath(); q.arc(x, y, 4.5 * k, 0, 7); q.fill(); }); }
  else if (A.aks === 'fiyonk') { for (const s of [-1, 1]) { q.beginPath(); q.moveTo(0, 0); q.bezierCurveTo(s * 16, -30, s * 44, -30, s * 40, 0); q.bezierCurveTo(s * 44, 30, s * 16, 30, 0, 0); dol('#ff6f91'); } q.beginPath(); q.arc(0, 0, 11, 0, 7); dol('#ff8fa9'); }
  else if (A.aks !== 'kulaklik') Hediye.susCiz(q, A.aks);
  else { q.strokeStyle = '#7b4fd6'; q.lineWidth = 9; q.beginPath(); q.arc(0, 6, 31, Math.PI, 0); q.stroke(); for (const s of [-1, 1]) { q.beginPath(); q.roundRect(s * 31 - 10, 0, 20, 30, 9); dol('#ffc52e'); } }
  q.restore();
}
const KH = {
  A: { ...AVATAR0 }, sekme: 'model', no: 0,
  ac() { this.A = { ...AVATAR0, ...Ben.kahraman(), ...K.avatar }; this.sekmeAc('model', true); },
  ikon(k, A, boy) { return k === 'model' ? yuzTuval(A, boy) : k === 'sac' ? damla(boy, A.sac) : k === 'ten' ? damla(boy, A.ten) : tuvalYap(boy, q => giysiCiz(q, k, A)); },
  sekmeAc(k, sessiz) {
    this.sekme = k; $('#sekmeler').replaceChildren(...Object.keys(SEKME).map(s => { const b = document.createElement('button'); b.setAttribute('role', 'tab'); b.setAttribute('aria-label', SEKME[s]); b.setAttribute('aria-selected', String(s === k)); b.append(this.ikon(s, s === 'aks' && this.A.aks === 'yok' ? { ...this.A, aks: 'gozluk' } : this.A, 46)); b.onclick = () => { Ses.basla(); this.sekmeAc(s); }; return b; }));
    if (!sessiz) Ses.soyle('av_' + k); this.yaz();
  },
  degis(k, v) { return k === 'ust' ? { ...this.A, ust: v[0], amblem: v[1] } : k === 'alt' ? { ...this.A, alt: v[0], altTur: v[1] } : { ...this.A, [k]: v }; },
  secili(k, v) { return k === 'ust' ? this.A.ust === v[0] && this.A.amblem === v[1] : k === 'alt' ? this.A.alt === v[0] : this.A[k] === v; },
  liste: k => [...KAHRAMAN[k], ...Hediye.secenek(k)], // açılan hediyeler sona eklenir
  yaz() { // resimler sırayla çizilir ki dokunma takılmasın
    const k = this.sekme, no = ++this.no; const D = this.liste(k).map((v, i) => { const b = document.createElement('button'); b.setAttribute('aria-label', SEKME[k] + ' ' + (i + 1)); b.setAttribute('aria-pressed', String(this.secili(k, v))); b.onclick = () => { Ses.basla(); Ses.mama(i); this.A = this.degis(k, v); G.sevinc = 1.1; [...$('#secenekler').children].forEach(x => x.setAttribute('aria-pressed', String(x === b))); this.kaydet(); this.sekmeResim(k); }; return [b, v]; });
    $('#secenekler').replaceChildren(...D.map(d => d[0])); const sirala = i => { if (no !== this.no || i >= D.length) return; D[i][0].append(this.ikon(k, this.degis(k, D[i][1]), 92)); if (k === 'model') setTimeout(sirala, 30, i + 1); else sirala(i + 1); }; sirala(0);
    const y = $('#secenekler'), s = y.querySelector('[aria-pressed=true]'); y.classList.toggle('uzun', D.length > 8); y.scrollTop = s && D.length > 8 ? s.offsetTop - y.offsetTop - 60 : 0;
  },
  sekmeResim(k) { const i = Object.keys(SEKME).indexOf(k), b = $('#sekmeler').children[i]; if (b) b.replaceChildren(this.ikon(k, this.A, 46)); },
  kaydet() { K.avatar = { ...this.A }; kaydet(); },
  karistir() { const s = a => a[Math.floor(Math.random() * a.length)]; for (const k in KAHRAMAN) this.A = this.degis(k, s(this.liste(k))); G.sevinc = 1.1; this.kaydet(); this.sekmeAc(this.sekme, true); }
};
$('#karistir').onclick = () => { Ses.basla(); Ses.nesne(); KH.karistir(); };
$('#kTamam').onclick = () => { Ses.basla(); KH.kaydet(); goster('tanisma'); konfeti(VW / 2, -260, 90); Ses.kutla(); Ses.soyle('av_bitti'); };
$('#kGeri').onclick = () => { Ses.basla(); Ses.susun(); goster(K.avatar ? 'harita' : 'acilis'); };
$('#kChip').onclick = () => { Ses.basla(); goster('kahraman'); Ses.soyle('av_model'); };
