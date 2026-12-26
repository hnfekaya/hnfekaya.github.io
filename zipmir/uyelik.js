// Üyelik: yolun ilk dünyası ve Dersler ekranı herkese açık, sonraki dünyalar üyelikle açılır.
// Çocuğun ekranlarında satış sözü geçmez; üyelik yalnızca anne baba köşesinde, kapının arkasında anlatılır ve açılır.
// Çocuğun bir kez oynadığı dünya üyelik bitse de açık kalır. Hediyeler, harfler ve arkadaşlar üyeliğe bağlı değildir.
// K.uyelik: { tur, bitis }. Şimdilik tek tür 'deneme': anne baba köşeden açar, süresi dolunca kendiliğinden kapanır. Satış başlayınca mağazadan gelen üyelik de buraya yazılacak.
const UCRETSIZ_DUNYA = 1; // yolun başından kaç dünya herkese açık
const FIYAT = { ay: 99.99, yil: 599.99 }, DENEME_GUN = 7; // TL. Satış başlayınca ekranda mağazanın verdiği fiyat yazmalı
const Uyelik = (() => {
  const denemeYap = () => ({ tur: 'deneme', bitis: Date.now() + DENEME_GUN * 864e5 }), uye = () => K.uyelik?.bitis > Date.now(), kapali = w => !uye() && w >= UCRETSIZ_DUNYA && w > K.acikDunya;
  const oynandi = w => { K.acikDunya = Math.max(K.acikDunya, w); };
  const tl = n => n.toLocaleString('tr', { minimumFractionDigits: 2 }) + ' TL';
  // Anne baba köşesindeki bölüm
  function yaz() {
    const ad = DUNYA[Yol.plan(Yol.simdi()).d].ad; // göğü değişse de dünyanın kendi adı
    $('#uDurum').textContent = uye() ? 'Açık' : 'Kapalı'; $('#uDurum').classList.toggle('acik', uye());
    $('#uYazi').textContent = uye() ? `Deneme açık. ${new Date(K.uyelik.bitis).toLocaleDateString('tr', { day: 'numeric', month: 'long' })} gününe kadar bütün dünyalar oynanabilir.`
      : (K.uyelik ? 'Deneme süresi bitti. ' : '') + (Yol.bekliyor() ? `Çocuğun ${ad} dünyasını bitirdi. Sıradaki dünya ${Yol.ad(Yol.plan(K.yol))} üyelikle açılır. Açık dünyalar ve Dersler ekranı ücretsiz kalır.`
      : K.acikDunya >= UCRETSIZ_DUNYA ? 'Çocuğunun oynadığı dünyalar ve Dersler ekranı ücretsiz. Sonraki dünyalar üyelikle açılır.'
      : `${Yol.ad(Yol.plan(1))} dünyası ve Dersler ekranı ücretsiz. Üyelikle ${DUNYA_SIRA.length - UCRETSIZ_DUNYA} yeni dünya ve yeni arkadaşlar açılır.`);
    $('#uAy').textContent = tl(FIYAT.ay); $('#uYil').textContent = tl(FIYAT.yil); $('#uYilAy').textContent = `Ayda yaklaşık ${Math.round(FIYAT.yil / 12)}\u00a0TL`;
    $('#uDene').textContent = uye() ? 'Denemeyi kapat' : DENEME_GUN + ' gün ücretsiz dene'; $('#uDene').classList.toggle('sari', !uye());
  }
  $('#uDene').onclick = () => { K.uyelik = uye() ? null : denemeYap(); kaydet(); veliYaz(); };
  return { uye, denemeYap, kapali, oynandi, yaz };
})();
