// Süre: iki ayrı sayaç var.
// Günlük süre (K.sn): oyun bugün kaç saniye kullanıldı, menüler dahil. Gece yarısı sıfırlanır; dolunca Zıpmır uyur.
// Oturum (K.oturum.sn): son moladan beri kaç saniye oynandı. Anne babanın seçtiği süre (K.molaAra, dakika; 0: mola yok) dolunca mola gelir; çocuk yeterince uzak kalınca kendiliğinden sıfırlanır.
// İkisi de yalnızca oyun gerçekten ekrandayken ilerler: arka plan, başka sekme, kapalı ekran, duraklatma ve anne baba köşesi sayılmaz.
// Oturum ve mola cihaza da yazılır, oyunu kapatıp açmak molayı atlatmaz.
const MOLA_BOY = 60;     // molanın uzunluğu (saniye), saatten ölçülür: telefon uyusa da ilerler
const ARA_SN = 5 * 60;   // bu kadar uzak kalmak da mola yerine geçer
const AZ_SN = 75;        // molaya ya da günlük sürenin sonuna bundan az kaldıysa seviye kısa kurulur: uzun seviye süreyi eskisinden çok aşmasın
const ERKEN_SN = 45;     // yeni seviye başlayacakken molaya bundan az kaldıysa mola hemen gelir: kısa seviye de iki dakikayı bulur, beklenirse mola iki dakikadan çok gecikir
const DALGIN_SN = 60;    // bu kadar dokunulmazsa çocuk başında değildir, süre durur. Hareket durağında dokunulmadığı için orada geçmez
const Sure = (() => {
  let birik = 0, dokunus = Date.now();
  const gun = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  function gunBak() { if (K.gun === gun()) return; K.gun = gun(); K.sn = 0; K.ek = 0; K.gunler = Object.fromEntries(Object.entries(K.gunler).slice(-14)); kaydet(); }
  const doldu = () => { gunBak(); return K.sinir > 0 && K.sn >= (K.sinir + K.ek) * 60; };
  const basinda = () => !document.hidden && !G.dur && $('#veli').hidden && !['uyku', 'mola'].includes(G.ekran) && (G.ekran === 'oyun' && G.faz === 'hareket' || Date.now() - dokunus < DALGIN_SN * 1000);
  // Her çizimde çağrılır. sn: önceki çizimden beri geçen gerçek süre; bir saniyeden uzunsa telefon uyumuş ya da oyun arkada kalmıştır
  function say(sn) {
    if (sn > 0 && sn <= 1 && basinda()) {
      const o = K.oturum, z = Date.now(); if (z - o.z > ARA_SN * 1000) o.sn = 0; o.z = z; o.sn += sn; gunBak(); K.sn += sn; birik += sn; if (birik > 5) yaz();
      if (['kim', 'isim', 'harita', 'dersler', 'alfabe', 'koleksiyon', 'kahraman'].includes(G.ekran) && doldu()) uyu(); // başlamış seviye bitirilir, menüde beklenmez
    }
    if (G.ekran === 'uyku' && $('#veli').hidden && !doldu()) goster('harita'); // ertesi gün Zıpmır uyanır
    if (G.ekran === 'mola') molaYaz();
  }
  function yaz() { if (!birik) return; birik = 0; K.gunler[K.gun] = Math.round(K.sn); kaydet(); }
  // Molanın kalan saniyesi. Cihazın saati geri alındıysa mola yeniden başlar, takılı kalmaz
  const kalan = () => { const o = K.oturum, z = Date.now(); if (o.mola > z + MOLA_BOY * 1000) o.mola = z + MOLA_BOY * 1000; return Math.max(0, (o.mola - z) / 1000); };
  const molayaKalan = () => { const o = K.oturum; return K.molaAra ? K.molaAra * 60 - (Date.now() - o.z > ARA_SN * 1000 ? 0 : o.sn) : Infinity; }; // saniye
  // Yalnızca yeni seviye başlarken sorulur, oynanan seviye molayla kesilmez
  const molaGerek = () => kalan() > 0 || molayaKalan() <= ERKEN_SN;
  const azKaldi = () => { gunBak(); return molayaKalan() < AZ_SN || K.sinir > 0 && (K.sinir + K.ek) * 60 - K.sn < AZ_SN; };
  function molaBasla() { if (!kalan()) { K.oturum.mola = Date.now() + MOLA_BOY * 1000; K.oturum.sn = 0; kaydet(); } molaYaz(); }
  const molaBitir = () => { K.oturum.mola = K.oturum.sn = 0; kaydet(); };
  function molaYaz() { const k = kalan(), b = $('#dondum'); $('#molaBar').style.transform = `scaleX(${1 - k / MOLA_BOY})`; if (b.disabled !== k > 0) { b.disabled = k > 0; if (!k) Ses.kutla(); } }
  for (const o of ['pointerdown', 'keydown']) addEventListener(o, () => { dokunus = Date.now(); }, true);
  // Oyun arkaya geçerken ya da kapanırken son saniyeler de yazılır. Kayıt bu arada başka yerden değiştiyse (yedek, uygulamanın kurtardığı kayıt) üstüne yazılmaz
  const sonYaz = () => { try { if (localStorage.getItem('zipmir') === kaydet.son) yaz(); } catch { } }; addEventListener('visibilitychange', () => { if (document.hidden) sonYaz(); }); addEventListener('pagehide', sonYaz);
  return { gun, gunBak, doldu, say, kalan, molayaKalan, azKaldi, molaGerek, molaBasla, molaBitir };
})();
