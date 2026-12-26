// Çocuğun kendisi: kız mı erkek mi olduğu ve adı. Oyunun başında sorulur, sonra anne baba köşesinden değişir.
// K.cocuk = { ad, cins }. İkisi de boş kalabilir (sorulduysa kayıt vardır). Bu bilgi cihazdan çıkmaz: hiçbir yere gönderilmez, yedeğe de girmez (yedek.js, DISARIDA).
// Seçim yalnızca ilk kahramanın görünüşünü belirler: bütün saçlar, giysiler ve dersler herkese açıktır, yapılmış kahraman değişmez.
const Ben = (() => {
  const BASLA = { kiz: { ...AVATAR0 }, erkek: { ...AVATAR0, model: 'dik', ust: '#5fbf6a', amblem: 'roket', alt: '#4b74b8' } }, AD_BOY = 16;
  let cins = null; // seçim ekranında dokunulan
  const ad = () => K.cocuk?.ad || '', kisa = () => ad().length > 11 ? ad().split(' ')[0] : ad(); // kisa: dar yerde uzun iki adın ilki
  // Yalnızca harf, boşluk, kesme ve çizgi kalır. Hepsi küçük ya da hepsi büyük yazılmış sözcüğün baş harfi Türkçe kurala göre büyür: "irem" İrem, "IŞIL" Işıl olur
  const bas = s => { const k = s.toLocaleLowerCase('tr'), H = [...k]; return s === k || H.length > 1 && s === s.toLocaleUpperCase('tr') ? H[0].toLocaleUpperCase('tr') + H.slice(1).join('') : s; };
  function temizle(s) { const t = [...String(s ?? '').normalize('NFC').replace(/[^\p{L}\p{M}'’ -]/gu, '').replace(/\s+/g, ' ').trim()].slice(0, AD_BOY).join('').trim(); return /\p{L}/u.test(t) ? t.split(' ').map(bas).join(' ') : ''; }
  // "Aferin!" → "Aferin Elif!". Ad yoksa cümle olduğu gibi kalır
  const adli = (s, a = ad()) => a ? s.replace(/[.!?]?$/, son => ' ' + a + son) : s;
  function kur(y) { K.cocuk = { ad: '', cins: null, ...K.cocuk, ...y }; kaydet(); yaz(G.ekran); }
  // Çocuğun kahramanı henüz yoksa seçimine göre başlayacağı görünüş
  const kahraman = () => BASLA[G.ekran === 'kim' ? cins : K.cocuk?.cins] || null;

  // ---- İki ekran: önce "Kız mısın, erkek misin?", sonra "Adın ne?" ----
  function ac() { cins = K.cocuk?.cins || null; goster('kim'); Ses.soyle('kim_sor'); }
  const kimYaz = () => { document.querySelectorAll('#kimSec button').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.cins === cins)); if (Uc && !b.querySelector('canvas')) b.prepend(yuzTuval(BASLA[b.dataset.cins], 118)); }); $('#kimTamam').disabled = !cins; };
  function isimSor() { goster('isim'); $('#isimYazi').value = ad(); isimYaz(); Ses.soyle('isim_sor'); }
  const isimYaz = () => { $('#isimTamam').disabled = !temizle($('#isimYazi').value); };
  function bitti(a) { $('#isimYazi').blur(); kur({ ad: a }); G.sevinc = 0; if (a) Ses.kutla(); if (K.dogum) return hadi(); goster('yas'); Ses.soyle('yas_sor'); }
  document.querySelectorAll('#kimSec button').forEach(b => { b.onclick = () => { Ses.basla(); Ses.nesne(); cins = b.dataset.cins; G.sevinc = 1.1; kimYaz(); }; });
  $('#kimTamam').onclick = () => { if (!cins) return; Ses.basla(); kur({ cins }); isimSor(); };
  $('#kimGec').onclick = () => { Ses.basla(); kur({ cins: null }); isimSor(); };
  $('#isimYazi').oninput = isimYaz; $('#isimTamam').onclick = () => { const a = temizle($('#isimYazi').value); Ses.basla(); if (a) bitti(a); }; $('#isimGec').onclick = () => { Ses.basla(); bitti(''); };
  for (const e of [$('#isimYazi'), $('#vAd')]) {
    e.maxLength = AD_BOY; e.addEventListener('keydown', k => { if (k.key === 'Enter' && !k.isComposing) { k.preventDefault(); e.blur(); if (e.id === 'isimYazi') $('#isimTamam').click(); } });
    e.addEventListener('blur', () => setTimeout(() => scrollTo(0, 0), 60)); // iPhone klavye için kaydırdığı sayfayı geri almayabiliyor
  }
  document.addEventListener('pointerdown', e => { if (e.target.id === 'tuval') $('#isimYazi').blur(); }); // resme dokununca klavye kapansın

  // ---- Adın göründüğü yerler ----
  const METIN = { yas: ['#yasMerhaba', () => ad() && adli('Merhaba!')], tanisma: ['#tanisma .balon', () => (ad() ? adli('Merhaba!') + '\n' : '') + 'Tanıştığıma çok sevindim! Hadi birlikte oynayalım!'], mola: ['#mola p', () => adli('Su iç, biraz dinlen.') + ' Zıpmır da dinleniyor.'], uyku: ['#uyku p', () => adli('Bugünlük bu kadar.') + ' Yarın yine oynayalım!'], harita: ['#kAd', kisa] };
  function yaz(e) { if (e === 'kim') kimYaz(); const m = METIN[e]; if (m) { const k = $(m[0]); k.textContent = m[1](); k.hidden = !k.textContent; } }
  // Kahramanın başının üstündeki etiket: açılışta durur, ad ekranında yazıldıkça görünür
  const etiket = () => G.ekran === 'isim' ? temizle($('#isimYazi').value) : G.ekran === 'acilis' ? ad() : '';
  function etiketCiz(g, yazi, x, y, boy, en) {
    g.save(); g.textAlign = 'center'; g.lineJoin = 'round'; g.font = `800 ${boy}px ${YAZI}`; const w = g.measureText(yazi).width, k = Math.min(1, en / w); g.translate(Math.min(x, VW - w * k / 2 - 12), y); g.scale(k, k); g.lineWidth = boy * .3; g.strokeStyle = '#7b4fd6'; g.strokeText(yazi, 0, 0); g.fillStyle = '#fff'; g.fillText(yazi, 0, 0); g.restore();
  }

  // Bitiş ekranının başlığı: adı varsa önce o, altında biten seviye
  function baslikYaz(seviye) { const b = $('#bittiBaslik'), s = document.createElement('small'), yazi = seviye && `Seviye ${seviye} tamam!`, a = kisa(); b.classList.toggle('adli', !!a); if (!a || !yazi) { b.textContent = yazi || adli('Harikasın!', a); return; } s.textContent = yazi; b.replaceChildren(adli('Harikasın!', a), s); }

  // ---- Anne baba köşesi ----
  function veliYaz() { $('#vAd').value = ad(); document.querySelectorAll('#vCins button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.cins === (K.cocuk?.cins || '')))); }
  $('#vAd').onchange = e => { kur({ ad: temizle(e.target.value) }); veliYaz(); };
  document.querySelectorAll('#vCins button').forEach(b => { b.onclick = () => { kur({ cins: b.dataset.cins || null }); veliYaz(); }; });
  return { ac, yaz, adli, baslikYaz, kahraman, temizle, etiket, etiketCiz, veliYaz };
})(), adli = Ben.adli;
