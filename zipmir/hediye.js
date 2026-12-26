// Hediyeler: derslerde toplanan mavi boncuklar birikir, biriktikçe kahramana yeni süs ve tişört açılır.
// Boncuk harcanmaz, hediye geri alınmaz. Önceden serbest olan hiçbir seçenek kilitlenmez.
// kac: hediyenin açılması için toplam boncuk. Yeni süs çizimi cocuk.js içindeki HEDIYE nesnesine, tişört resmi karakter.js içindeki amblem nesnesine eklenir.
const HEDIYELER = [
  { id: 'kedikulak', kac: 2, tur: 'aks', v: 'kedikulak', ad: 'Kedi kulağı' },
  { id: 't_zipmir', kac: 5, tur: 'ust', v: ['#3f8ef0', 'zipmir'], ad: 'Zıpmır tişörtü' },
  { id: 'parti', kac: 9, tur: 'aks', v: 'parti', ad: 'Parti şapkası' },
  { id: 't_boncuk', kac: 14, tur: 'ust', v: ['#fff1c9', 'boncuk'], ad: 'Mavi boncuk tişörtü' },
  { id: 'anten', kac: 19, tur: 'aks', v: 'anten', ad: 'Yıldız anteni' },
  { id: 'bere', kac: 25, tur: 'aks', v: 'bere', ad: 'Ponponlu bere' },
  { id: 't_dinozor', kac: 31, tur: 'ust', v: ['#ffa04d', 'dinozor'], ad: 'Dinozor tişörtü' },
  { id: 'korsan', kac: 38, tur: 'aks', v: 'korsan', ad: 'Korsan şapkası' },
  { id: 'unicorn', kac: 45, tur: 'aks', v: 'unicorn', ad: 'Tek boynuz tacı' },
  { id: 't_gezegen', kac: 53, tur: 'ust', v: ['#3b3a86', 'gezegen'], ad: 'Gezegen tişörtü' },
  { id: 'pelerin', kac: 61, tur: 'aks', v: 'pelerin', ad: 'Kahraman pelerini' },
  { id: 'uzay', kac: 70, tur: 'aks', v: 'uzay', ad: 'Uzay başlığı' },
  { id: 't_araba', kac: 82, tur: 'ust', v: ['#ffd95c', 'araba'], ad: 'Araba tişörtü' },
  { id: 'hasir', kac: 94, tur: 'aks', v: 'hasir', ad: 'Hasır şapka' },
  { id: 't_maymun', kac: 107, tur: 'ust', v: ['#5fc4b0', 'maymun'], ad: 'Maymun tişörtü' },
  { id: 'dinobas', kac: 120, tur: 'aks', v: 'dinobas', ad: 'Dinozor başlığı' },
  { id: 't_gunes', kac: 134, tur: 'ust', v: ['#4fa8ee', 'gunes'], ad: 'Güneş tişörtü' },
  { id: 'gokkusagitac', kac: 148, tur: 'aks', v: 'gokkusagitac', ad: 'Gökkuşağı tacı' },
  { id: 't_tekboynuz', kac: 164, tur: 'ust', v: ['#b9a2f5', 'tekboynuz'], ad: 'Tek boynuz tişörtü' },
  { id: 't_yildizlar', kac: 180, tur: 'ust', v: ['#3b3a86', 'yildizlar'], ad: 'Yıldızlı gece tişörtü' }
];
// Hediye paketi (100'lük kare, ortası 0)
function kutuCiz(q) {
  const dol = (r, yol) => { q.beginPath(); yol(); q.fillStyle = parlat(q, r, 40); q.strokeStyle = koyult(r); q.lineWidth = 4; q.stroke(); q.fill(); }; q.lineJoin = q.lineCap = 'round';
  dol('#ffc52e', () => q.roundRect(-34, -8, 68, 48, 8)); dol('#8a63e0', () => q.rect(-8, -8, 16, 48)); dol('#ffd95c', () => q.roundRect(-40, -22, 80, 20, 7)); dol('#8a63e0', () => q.rect(-9, -22, 18, 20));
  for (const s of [-1, 1]) dol('#8a63e0', () => { q.moveTo(0, -22); q.bezierCurveTo(s * 8, -46, s * 34, -48, s * 30, -31); q.bezierCurveTo(s * 27, -20, s * 10, -20, 0, -22); }); dol('#a98cf0', () => q.arc(0, -25, 7, 0, 7));
}
const Hediye = (() => {
  const bul = id => HEDIYELER.find(h => h.id === id), sayi = () => HEDIYELER.filter(h => h.kac <= K.toplam).length;
  // kapali: boncuk yetmiyor, hazir: paketi duruyor, acik: çocuk paketi açtı
  const durum = h => K.hediye.includes(h.id) ? 'acik' : h.kac <= K.toplam ? 'hazir' : 'kapali';
  const hazirlar = () => HEDIYELER.filter(h => durum(h) === 'hazir'), siradaki = () => HEDIYELER[sayi()] || null;
  // Kahraman ekranında çıkacak ek seçenekler
  const secenek = tur => HEDIYELER.filter(h => h.tur === tur && durum(h) === 'acik').map(h => h.v);
  const ustunde = h => h.tur === 'aks' ? K.avatar?.aks === h.v : K.avatar?.amblem === h.v[1] && K.avatar?.ust === h.v[0];
  // Süse yeniden dokununca çıkar; tişört değişince eskisi kahraman ekranından seçilir
  function tak(h, cikar) { K.avatar = { ...AVATAR0, ...K.avatar, ...(h.tur === 'ust' ? { ust: h.v[0], amblem: h.v[1] } : { aks: cikar && ustunde(h) ? 'yok' : h.v }) }; G.sevinc = 1.1; Ses.nesne(); kaydet(); }
  function ac(h) { if (durum(h) !== 'hazir') return; K.hediye.push(h.id); kaydet(); Ses.kutla(); Ses.soyle(['harika', 'super', 'aferin'][K.hediye.length % 3]); }
  // Ders bitti: boncuk ve balıklar birikir. Hiç boncuk alınamadıysa Zıpmır bir tane verir.
  function topla(boncuk, balik) { if (!boncuk.some(Boolean)) { boncuk[0] = 1; Ses.boncuk(); } K.toplam += boncuk.filter(Boolean).length; K.balik += balik; }

  // ---- Resimler ----
  const kaynak = {}, resimYap = h => kaynak[h.id] ||= (() => { const c = document.createElement('canvas'); c.width = c.height = 240; const q = c.getContext('2d'); q.scale(2.4, 2.4); q.lineJoin = q.lineCap = 'round'; if (h.tur === 'ust') giysiCiz(q, 'ust', { ust: h.v[0], amblem: h.v[1] }); else { q.translate(50, 50); Uc.susCiz(q, h.v); } return c; })();
  const resim = (h, boy, golge) => tuvalYap(boy, q => { q.drawImage(resimYap(h), 0, 0, 100, 100); if (golge) { q.globalCompositeOperation = 'source-in'; q.fillStyle = '#b3a0dd'; q.fillRect(0, 0, 100, 100); } });
  const susCiz = (q, id) => { const h = HEDIYELER.find(x => x.v === id); if (h) q.drawImage(resimYap(h), -50, -50, 100, 100); };
  const paket = boy => tuvalYap(boy, q => { q.translate(50, 53); kutuCiz(q); });

  // ---- Sıradaki hediyeye giden boncuk dizisi. yeni: bu derste gelen boncuk sayısı ----
  function dizi(yer, yeni = 0) {
    const h = siradaki(), i = sayi(), alt = i ? HEDIYELER[i - 1].kac : 0; yer.classList.toggle('tamam', !h); if (!h) { yer.textContent = 'Bütün hediyeler senin!'; return; } const n = h.kac - alt, var_ = K.toplam - alt, ip = document.createElement('span'); ip.className = n > 6 ? 'boncuk sik' : 'boncuk';
    for (let k = 0; k < n; k++) { const e = document.createElement('i'); if (k < var_) e.className = k >= var_ - yeni ? 'var yeni' : 'var'; ip.append(e); }
    yer.setAttribute('aria-label', 'Yeni hediyeye ' + (h.kac - K.toplam) + ' boncuk kaldı'); yer.replaceChildren(ip, paket(44));
  }
  const salla = b => b.animate?.([{ transform: 'none' }, { transform: 'translateX(-7px)' }, { transform: 'translateX(7px)' }, { transform: 'none' }], 260);
  const buyu = b => b.animate?.([{ transform: 'scale(.3) rotate(-14deg)' }, { transform: 'scale(1.25) rotate(8deg)', offset: .6 }, { transform: 'none' }], 520);

  // ---- Harita düğmesi: çevresindeki halka sıradaki hediyeye ne kadar kaldığını gösterir ----
  function dugmeYaz() {
    const b = $('#hediyeBtn'), h = siradaki(), i = sayi(), alt = i ? HEDIYELER[i - 1].kac : 0, n = hazirlar().length; b.hidden = !Uc; if (!Uc) return;
    b.style.setProperty('--dolu', (h ? (K.toplam - alt) / (h.kac - alt) * 100 : 100) + '%'); b.classList.toggle('hazir', n > 0); b.setAttribute('aria-label', 'Hediyelerim' + (n ? ', açılacak hediye var' : '')); b.replaceChildren(paket(44)); if (n) { const e = document.createElement('em'); e.textContent = n; b.append(e); }
  }

  // ---- Bitiş kartındaki satır: boncuk dizisi, açılacak paket ya da açılan hediye ----
  function bittiYaz(yeni) {
    const yer = $('#bittiHediye'), h = hazirlar()[0]; yer.hidden = !Uc; if (!Uc) return;
    if (!h) { const d = document.createElement('div'); d.className = 'dizi'; dizi(d, yeni); yer.replaceChildren(d); yer.hidden = !siradaki(); return; }
    const b = document.createElement('button'), y = document.createElement('span'); b.className = 'sari paketli'; y.textContent = 'Hediyen var, aç!'; b.append(paket(54), y); yer.replaceChildren(b);
    b.onclick = () => {
      Ses.basla(); ac(h); const d = document.createElement('div'), r = resim(h, 60), p = document.createElement('b'), t = document.createElement('button'); d.className = 'acilan'; p.textContent = h.ad; t.textContent = 'Tak'; t.className = 'sari'; d.append(r, p, t); yer.replaceChildren(d); buyu(r); G.parca = []; konfeti(G.cx + VW / 2, -VH * .5, 80);
      t.onclick = () => { Ses.basla(); tak(h); t.textContent = 'Takıldı'; t.disabled = true; };
    };
  }

  // ---- Koleksiyon ekranı ----
  function yaz() {
    dizi($('#hDizi')); $('#balikSay').textContent = K.balik; $('#besle').classList.toggle('bos', !K.balik); const s = siradaki();
    $('#hediyeler').replaceChildren(...HEDIYELER.map(h => {
      const b = document.createElement('button'), d = durum(h); b.id = 'h-' + h.id; b.className = d + (h === s ? ' sirada' : ''); b.append(d === 'hazir' ? paket(76) : resim(h, 76, d === 'kapali'));
      b.setAttribute('aria-label', d === 'acik' ? h.ad : d === 'hazir' ? 'Açılacak hediye' : 'Kapalı hediye, ' + (h.kac - K.toplam) + ' boncuk kaldı'); if (d === 'acik') b.setAttribute('aria-pressed', String(ustunde(h)));
      b.onclick = () => {
        Ses.basla(); if (d === 'kapali') { salla(b); $('#hDizi').animate?.([{ transform: 'none' }, { transform: 'scale(1.08)' }, { transform: 'none' }], 320); return Ses.kon(); }
        if (d === 'hazir') { ac(h); konfeti(VW / 2, -200, 80); yaz(); return buyu($('#h-' + h.id).firstChild); }
        tak(h, true); yaz();
      }; return b;
    }));
  }
  // Zıpmır'a birikmiş balıklardan bir tane ver
  function besle() { Ses.basla(); if (!K.balik) { salla($('#besle')); return Ses.kon(); } K.balik--; kaydet(); (G.yem ||= []).push({ t: 0 }); Ses.mama(K.balik); $('#balikSay').textContent = K.balik; $('#besle').classList.toggle('bos', !K.balik); if (K.balik % 5 === 0) Ses.miyav(); }
  return { bul, durum, hazirlar, siradaki, secenek, ustunde, tak, ac, topla, susCiz, dugmeYaz, bittiYaz, yaz, besle };
})();
$('#hediyeBtn').onclick = () => { Ses.basla(); goster('koleksiyon'); if (Hediye.hazirlar().length) Ses.boncuk(); else if (Hediye.secenek('aks').length) Ses.soyle('av_aks'); };
$('#besle').onclick = Hediye.besle;
