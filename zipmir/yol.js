// Seviye yolu: her dünyada altı durak var, altıncısı uçuş. Yol bitmez; bütün dünyalar dolaşılınca aynı dünyalar başka gökle yeniden gelir (yıldızlı, gökkuşaklı, fenerli).
// Sıradaki dünya kapalıyken (üyelik) çocuğun dünyası da her uçuştan sonra göğünü değiştirir (K.dongu): aynı bahçe bile hep aynı kalmaz.
// Seviyenin dersi ve parkuru oynarken seçilir, bu yüzden aynı seviye ikinci kez açıldığında da başka olur.
const DUNYA_SIRA = [0, 3, 1, 4, 5, 2, 6, 7, ...YENI_DUNYA.map((_, i) => 8 + i)], ADIM = 6; // yeni dünyalar hep sona: seviye numaraları değişmesin
const ARKADAS = { 0: ['tavsan', 'Tavşan'], 3: ['sincap', 'Sincap'], 1: ['ordek', 'Ördek'], 4: ['deve', 'Deve'], 5: ['ayicik', 'Ayıcık'], 2: ['penguen', 'Penguen'], 6: ['ahtapot', 'Ahtapot'], 7: ['uzayli', 'Uzaylı'], ...Object.fromEntries(YENI_DUNYA.map((D, i) => [8 + i, D.arkadas])) };
// Parkur parçaları: [en az zorluk, N: ders nesnesi taşır, B: mavi boncuk taşır, sulu mu]. Çizimleri oyun.js içindeki bolumKur'da
const PARCA = { tas: [0, 'N'], plat: [0, 'N'], su: [0, 'N', 1], mantar: [0, 'NB'], plat2: [0, 'NB'], gol: [0, 'NB', 1], cift: [0, 'B'], kirpi: [1, 'N'], merdiven: [1, 'NB'], ada: [1, 'NB', 1], zincir: [1, 'B'], oynar: [2, 'NB'], ikitas: [2, 'N'] };
// Durakların sırası. S soru, H dört hareket, b boncuklu koşu, h kayıp harf, n nesneli koşu, O oyun durağı (her seviyede OYUNLAR'dan sıradaki ikisi)
const ISKELET = ['SHnSbhOnbSOnb', 'SbOHnSnhbOnSb', 'HnSbOnShbOSnb', 'bOSnHhbSnOnSb', 'SnhObSbHnOSnb'], OYUNLAR = ['baloncuk', 'sapka', 'kart', 'vagon', 'can'];
// Günlük sürenin ya da molanın bitmesine az kalmışsa seviye kısa kurulur (Sure.azKaldi). K eşini bul kartları, yalnızca kartlı seviyelerde
const KISA = ['SHSbhbKSb', 'SbHShbKSb', 'HSbShbKSb', 'bSKSHhbSb', 'SbhSKbHSb'];
const Yol = (() => {
  const dunyasi = n => Math.floor((n - 1) / ADIM);
  // tur: bu dünyanın kaçıncı gelişi. oyun: seviyenin iki oyun durağı; ardışık seviyelerde ve ardışık dünyalarda başka ikili gelir
  const plan = n => {
    const w = dunyasi(n), k = (n - 1) % ADIM, N = DUNYA_SIRA.length, tur = Math.floor(w / N) + (bekliyor() && w === dunyasi(simdi()) ? K.dongu || 0 : 0), sira = 2 * (w * (ADIM - 1) + k) + w + tur;
    return { n, w, k, d: DUNYA_SIRA[w % N], tur, gok: tur % GOK.length, ucus: k === ADIM - 1, kart: k === 1 || k === 3, oyun: [0, 1].map(i => OYUNLAR[(sira + i) % OYUNLAR.length]), z: Math.min(Seviye.yas() < 5 ? 1 : 3, Math.floor((n - 1) / 7)) };
  };
  const ad = p => GOK[p.gok].ad + DUNYA[p.d].ad;
  // Çocuğun bulunduğu seviye. Sıradaki dünya üyelik bekliyorsa açık son dünyanın son durağı; büyük düğme o zaman bu dünyanın seviyelerini sırayla yeniden açar
  const simdi = () => { let w = dunyasi(K.yol); while (Uyelik.kapali(w)) w--; return Math.min(K.yol, (w + 1) * ADIM); }, bekliyor = () => simdi() < K.yol;
  const sirada = () => { const n = simdi(), ilk = n - ADIM + 1; return !bekliyor() ? n : Math.max(2, G.yol >= ilk && G.yol < n ? G.yol + 1 : ilk); }; // 1. seviyenin parkuru hep aynı, yeniden oynatılmaz
  // Dersler ekranından serbest oyun: ulaşılan dünyalardan biri, son görülenden başka
  function serbest() { const p = plan(simdi()), acik = DUNYA_SIRA.slice(0, p.w + 1); return { ...p, n: 0, d: kar(acik.filter(d => d !== K.sonD))[0] ?? acik[0], gok: Math.floor(Math.random() * Math.min(p.tur + 1, GOK.length)), ucus: false, kart: Math.random() < .4, oyun: kar([...OYUNLAR]).slice(0, 2) }; }
  // Parça adları: * ders nesnesi, ** iki nesne, + mavi boncuk. Önce geçen seferkinden farklı parçalar gelir.
  function parkur(p, uzun) {
    const son = K.parkur || [], sec = [], uygun = t => Object.keys(PARCA).filter(k => PARCA[k][0] <= p.z && PARCA[k][1].includes(t) && !(PARCA[k][2] && DUNYA[p.d].susuz));
    const al = t => { const a = uygun(t), yeni = a.filter(k => !sec.includes(k)), k = kar(yeni.length ? yeni : a).sort((x, y) => son.includes(x) - son.includes(y))[0]; sec.push(k); return k; };
    const bas = p.n === 1 ? ['duz**', 'tas*', 'plat*', 'duz**'] : Math.random() < .5 ? ['duz**', al('N') + '*', al('N') + '*', 'duz**'] : ['duz**', al('N') + '*', 'duz**', al('N') + '*'];
    const i = p.n === 1 ? 0 : kar(ISKELET.map((_, i) => i).filter(i => i !== K.iskelet))[0], oyun = [...p.oyun], dizi = [...(uzun ? ISKELET : KISA)[i]].filter(c => c !== 'K' || p.kart).map(c => ({ b: () => al('B') + '+', n: () => al('N') + '*', h: () => 'harf', K: () => 'kart', O: () => oyun.shift() }[c]?.() || c));
    K.parkur = sec; K.iskelet = i; return [...bas, ...dizi];
  }
  // Seviyenin dersi: açık derslerden en uzun süredir oynanmayanı, hiç oynanmamış olan önce. Son iki ders hemen geri gelmez.
  // Yanlış bilinen ya da tekrar günü gelen nesnesi olan ders sırasını öne alır; öteki dersler de beklemede kalmaz, çünkü bekledikçe onların sırası da yaklaşır.
  // Öne alma payı açık ders sayısıyla büyür: ders çoğaldıkça yanlış bilinenin dönüşü gecikmesin
  function one(id) { const n = Seviye.acik().length, D = DERSLER.find(L => L.id === id), x = Seviye.il(id), e = Math.max(...dersSecimi(D, Math.max(1, x.b), x.n, Seviye.oncelik).map(i => Seviye.oncelik(D.nesne[i][0]))); return e > 2 ? Math.max(6, n * 1.5 - 6) : e > 1 ? Math.max(3, n / 2 - 1) : 0; }
  function ders(soruVar = true) {
    const acik = Seviye.acik(), G0 = K.sonDersler, son = G0.slice(-Math.min(2, acik.length - 1) || G0.length);
    const puan = id => { const i = G0.lastIndexOf(id); return i < 0 ? G0.length + 4 : G0.length - i + (soruVar ? one(id) : 0); };
    return kar(acik.filter(id => !son.includes(id))).map(id => [id, puan(id)]).sort((a, b) => b[1] - a[1])[0]?.[0] || acik[0];
  }
  function oyna(n = sirada()) { const id = ders(!plan(n).ucus); Uyelik.oynandi(plan(n).w); basla(DERSLER.findIndex(L => L.id === id), n); }
  // Seviye bitti: boncuklar yazılır, sıradaki açılır. Yeni açılan dünyayı, bulunan arkadaşı ve sıradaki dünya kapalıysa göğü değişen dünyayı döndürür
  function tamam(p, boncuk) {
    const h = {}; if (!p.n) return h; const o = K.yolB[p.n] || [0, 0, 0]; K.yolB[p.n] = o.map((v, i) => v || boncuk[i] ? 1 : 0);
    if (p.ucus && !K.arkadas.includes(p.d)) { K.arkadas.push(p.d); h.arkadas = p.d; }
    if (p.n === K.yol) { K.yol++; const y = plan(K.yol); if (!y.k && !Uyelik.kapali(y.w)) h.dunya = y; }
    if (p.ucus && bekliyor()) { K.dongu = (K.dongu || 0) + 1; h.yeniden = plan(simdi()); } return h;
  }

  // ---- Harita: bir dünyanın altı durağı ----
  const YER = [[9, 68], [25.5, 32], [42, 68], [58.5, 32], [75, 68], [90.5, 34]];
  const DEKOR = {
    0: [[agac, '#5cbc4e', '#3f9f47', '#ff4b4b'], [ev, '#fff4dc', '#f0d6b4', '#ff6b4a', '#cf4632', '#ffe27a']], 3: [[agac, '#ffb937', '#e0901c'], [mantarCiz, '#ff5a4d'], [agac, '#d8433c', '#a82c30']], 1: [[semsiye, '#ff5a5f'], [yelkenli, '#ffc93d'], [semsiye, '#2bb0c9']],
    4: [[kaktusCiz], [palmiyeCiz]], 5: [[lolipop, '#ff6f9c', '#ffd1e2'], [baston], [kekEv, '#c9a9ff']], 2: [[cam, '#3f8a94', '#2f6b82', '#f5f3ff'], [ev, '#8a5c9c', '#704886', '#fbf9ff', '#c9c2ee', '#ffd45a']], 6: [[mercan, '#ff8fb0'], [mercan, '#ffb04d'], [mercan, '#c95fd8']], 7: [[roketCiz], [kubbe], [kubbe]]
  };
  let bakilan = null; // haritada gösterilen dünyanın sırası; boşsa çocuğun bulunduğu dünya
  function zemin(yer, p) {
    const w = yer.clientWidth || 340, h = yer.clientHeight || 160, c = document.createElement('canvas'), o = Math.min(3, Math.max(2, devicePixelRatio || 1)), q = c.getContext('2d'), D = DUNYA[p.d]; c.width = w * o; c.height = h * o; q.scale(o, o); q.lineJoin = q.lineCap = 'round';
    const gr = q.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, D.ustAcik); gr.addColorStop(1, D.ust); q.fillStyle = gr; q.fillRect(0, 0, w, h); q.fillStyle = 'rgba(255,255,255,.18)'; for (let i = 0; i < 9; i++) { q.beginPath(); q.ellipse(rnd(i + p.d * 9) * w, rnd(i + 40) * h, 20 + rnd(i) * 40, 7 + rnd(i) * 9, 0, 0, 7); q.fill(); }
    const s = h / 160, X = YER.map(([x, y]) => [x * w / 100, y * h / 100]), SUS = D.dekor || DEKOR[p.d]; [[0, .3], [2, .3], [4, .3], [1, .97], [3, .97], [5, .97]].forEach(([i, y], j) => { const [f, ...a] = SUS[j % SUS.length]; f(q, X[i][0] + (i === 5 ? -4 : 0), y * h, .37 * s, ...a); });
    const iz = () => { q.beginPath(); q.moveTo(...X[0]); for (let i = 1; i < 6; i++) { const [a, b] = X[i - 1], [e, f] = X[i], m = (a + e) / 2; q.bezierCurveTo(m, b, m, f, e, f); } }; iz(); q.strokeStyle = 'rgba(110,60,20,.22)'; q.lineWidth = 19; q.stroke(); iz(); q.strokeStyle = '#fff6e2'; q.lineWidth = 14; q.stroke(); q.setLineDash([1, 11]); iz(); q.strokeStyle = '#e3bd86'; q.lineWidth = 4; q.stroke();
    if (p.gok) { q.fillStyle = GOK[p.gok].tul; q.fillRect(0, 0, w, h); } c.setAttribute('aria-hidden', 'true'); return c;
  }
  function yaz() {
    const son = plan(simdi()), w = bakilan ?? son.w, ilk = plan(w * ADIM + 1), yer = $('#yolHarita'), kilitli = w > son.w, uyelikte = kilitli && bekliyor(); $('#seviye').textContent = 'Seviye ' + son.n; $('#dAd').textContent = ad(ilk); if (uyelikte) $('#dAd').insertAdjacentHTML('beforeend', KILIT); $('#haritaAlt').hidden = uyelikte; $('#uyelikBtn').hidden = !uyelikte; $('#dGeri').disabled = !w; $('#dIleri').disabled = w > son.w; G.d = ilk.d; G.gok = ilk.gok; yer.classList.toggle('kilitli', kilitli);
    $('#yolOynaYazi').textContent = 'Seviye ' + sirada(); yer.replaceChildren(zemin(yer, ilk), ...YER.map(([x, y], k) => {
      const n = w * ADIM + 1 + k, b = document.createElement('button'), durum = n < K.yol ? 'gecti' : n === K.yol && !uyelikte ? 'simdi' : 'kapali', [aId, aAd] = ARKADAS[ilk.d], buldu = K.arkadas.includes(ilk.d); b.id = 'durak-' + n; b.className = 'durak ' + durum; b.style.left = x + '%'; b.style.top = y + '%';
      if (k === ADIM - 1) { b.classList.add('ark'); if (!buldu) b.classList.add('gizli'); b.append(nesneTuval(aId, 40)); } else if (durum === 'simdi') b.append(nesneTuval('zipmir', 40)); else { const e = document.createElement('b'); e.textContent = n; b.append(e); }
      if (durum === 'gecti') { const e = document.createElement('span'); e.className = 'boncuk'; e.innerHTML = (K.yolB[n] || [0, 0, 0]).map(v => `<i${v ? ' class="var"' : ''}></i>`).join(''); b.append(e); }
      b.setAttribute('aria-label', `Seviye ${n}` + (durum === 'kapali' ? ', henüz kapalı' : durum === 'gecti' ? ', tamam' : ', sıradaki') + (k === ADIM - 1 && buldu ? ', arkadaşın ' + aAd : ''));
      b.onclick = () => { Ses.basla(); if (durum === 'kapali') { if (uyelikte) Ses.kon(); else Ses.soyle('kilitli'); b.animate?.([{ translate: '0' }, { translate: '-6px' }, { translate: '6px' }, { translate: '0' }], 260); } else if (izinVar()) oyna(n); }; return b;
    }));
  }
  const cevir = k => { Ses.basla(); const son = plan(simdi()).w, w = (bakilan ?? son) + k; if (w < 0 || w > son + 1) return; bakilan = w; Ses.zip(); yaz(); Ses.dunya(G.d); };
  return { plan, ad, simdi, bekliyor, sirada, serbest, parkur, ders, oyna, tamam, yaz, cevir, basaDon() { bakilan = null; } };
})();
$('#dGeri').onclick = () => Yol.cevir(-1); $('#dIleri').onclick = () => Yol.cevir(1);
$('#yolOyna').onclick = () => { Ses.basla(); if (izinVar()) Yol.oyna(); };
$('#derslerBtn').onclick = () => { Ses.basla(); Ses.zip(); goster('dersler'); };
$('#alfabeBtn').onclick = () => { Ses.basla(); goster('alfabe'); Ses.soyle('k_harfler'); };
addEventListener('resize', () => { if (G.ekran === 'harita') Yol.yaz(); });
