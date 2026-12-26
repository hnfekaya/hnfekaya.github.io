// Yedek: ilerleme yalnızca bu cihazda durduğu için anne baba onu dosya ya da yazı olarak dışarı alır, sonra geri yükler. Bölüm anne baba köşesinde, kapının arkasında.
// Yedeğe girmeyenler: çocuğun adı ve cinsiyeti (cihazdan çıkmasın, yeni cihazda oyun yeniden sorar), üyelik (hesaba bağlıdır), bugünkü süre ve mola (yedek yüklemek süreyi uzatmasın).
const YEDEK_SURUM = 1;
const Yedek = (() => {
  const DISARIDA = ['cocuk', 'uyelik', 'gun', 'sn', 'ek', 'oturum', 'yedek'], not = (yazi, hata) => { $('#yedekNot').textContent = yazi; $('#yedekNot').classList.toggle('hata', !!hata); };
  let bekleyen = null, onceki = null, indirici = null; window.claude?.use?.('downloads').then(d => { indirici = d; }).catch(() => { }); // oyun sayfasında dosyayı sayfanın kendisi veremez

  // ---- Dışarı alma ----
  const metin = () => JSON.stringify({ zipmir: YEDEK_SURUM, tarih: new Date().toISOString(), kayit: Object.fromEntries(Object.entries(K).filter(([k]) => !DISARIDA.includes(k))) });
  const alindi = yazi => { K.yedek = Date.now(); kaydet(); not(yazi); };
  async function al() {
    const ad = `zipmir-yedek-${Sure.gun().replace(/-(\d)(?!\d)/g, '-0$1')}.txt`, m = metin(), f = new File([m], ad, { type: 'text/plain' }), yazi = 'Yedek hazır. Dosyayı kendine gönder ya da kaybolmayacağı bir yere koy.'; // .txt: telefonlar bu türü paylaşabiliyor
    try {
      if (window.claude?.use) { if (!indirici) return kopyala(); await indirici.save({ filename: ad, data: m }); return alindi(yazi); }
      if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [f] })) { await navigator.share({ files: [f], title: 'Zıpmır yedeği' }); return alindi(yazi); }
      if (window.Capacitor?.isNativePlatform?.()) return kopyala(); // uygulamanın içinde tarayıcı indirmesi yok
      const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = ad; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 10000); alindi(yazi);
    } catch (e) { if (e?.name === 'AbortError') not('Yedek alınmadı.'); else kopyala(); }
  }
  async function kopyala() {
    const m = metin(); try { await navigator.clipboard.writeText(m); }
    catch { const y = $('#yedekYazi'); $('#yedekGiris').hidden = false; y.value = m; y.focus(); y.select(); let oldu = false; try { oldu = document.execCommand('copy'); } catch { } if (!oldu) return not('Aşağıdaki yazının tamamını kopyalayıp sakla.'); y.value = ''; $('#yedekGiris').hidden = true; }
    alindi('Yedek kopyalandı. Kendine mesaj ya da not olarak yapıştırıp sakla.');
  }

  // ---- Okuma: dosya elle değiştirilmiş ya da bozuk olabilir. Tanınmayan her şey atılır ki oyun bozuk kayıtla açılmaz hale gelmesin ----
  const tam = (a, b) => v => Number.isInteger(v) && v >= a && v <= b ? v : undefined, mi = v => typeof v === 'boolean' ? v : undefined, bir = L => v => L.includes(v) ? v : undefined, SAYI = tam(0, 1e7), VAR = bir([0, 1]);
  const dizi = (f, en) => v => Array.isArray(v) ? v.map(f).filter(x => x !== undefined).slice(-en) : undefined, tek = f => v => { const d = f(v); return d && [...new Set(d)]; }, uclu = v => Array.isArray(v) && v.length === 3 ? v.map(x => x ? 1 : 0) : undefined;
  const nesne = v => v && typeof v === 'object' && !Array.isArray(v), harita = (anahtar, f) => v => nesne(v) ? Object.fromEntries(Object.entries(v).filter(([k]) => anahtar(k)).map(([k, x]) => [k, f(x)]).filter(([, x]) => x !== undefined)) : undefined;
  const alan = (F, bos) => v => { if (!nesne(v)) return; const s = {}; for (const k in F) { const x = F[k](v[k]) ?? bos?.[k]; if (x === undefined) return; s[k] = x; } return s; };
  function sema() {
    const ders = DERSLER.map(D => D.id), oge = new Set(DERSLER.flatMap(D => D.nesne.map(n => n[0]))), dersMi = k => ders.includes(k), ogeMi = k => oge.has(k), tur = [...new Set(Object.values(TEKRAR_TUR).flat())], hed = t => HEDIYELER.filter(h => h.tur === t).map(h => h.v), ust = [...KAHRAMAN.ust, ...hed('ust')];
    return {
      dogum: alan({ y: tam(2000, 2100), a: tam(1, 12), sec: mi }), yasU: tam(3, 6), sinir: bir([15, 30, 45, 60]), molaAra: bir([5, 8, 15, 20, 0]), muzik: mi, oto: mi, hiz: bir(Object.keys(GEREKEN)),
      avatar: v => v === null ? null : alan({ model: bir(KAHRAMAN.model), sac: bir(KAHRAMAN.sac), goz: bir(KAHRAMAN.goz), ten: bir(KAHRAMAN.ten), ust: bir(ust.map(u => u[0])), amblem: bir(ust.map(u => u[1])), alt: bir(KAHRAMAN.alt.map(u => u[0])), altTur: bir(KAHRAMAN.alt.map(u => u[1])), ayak: bir(KAHRAMAN.ayak), aks: bir([...KAHRAMAN.aks, ...hed('aks')]) }, AVATAR0)(v),
      il: harita(dersMi, alan({ b: tam(0, 3), n: SAYI, iyi: SAYI, zor: SAYI, s: dizi(VAR, 6), usta: mi, yeni: mi, kapali: mi }, { iyi: 0, zor: 0, s: [], usta: false, yeni: false, kapali: false })), son: dizi(VAR, 20), oge: harita(ogeMi, dizi(VAR, 4)), bil: harita(ogeMi, alan({ k: tam(0, ARA_GUN.length - 1), g: SAYI, t: tek(dizi(bir(tur), 9)) })),
      boncuk: harita(dersMi, uclu), bitti: harita(dersMi, SAYI), hareket: harita(dersMi, dizi(bir(Object.keys(HB)), 4)), sonDersler: dizi(bir(ders), 30), gunler: harita(k => /^\d{4}-\d{1,2}-\d{1,2}$/.test(k), v => Number.isFinite(v) && v >= 0 && v < 86401 ? Math.round(v) : undefined),
      toplam: SAYI, balik: SAYI, hediye: tek(dizi(bir(HEDIYELER.map(h => h.id)), 99)), yol: tam(1, 1e5), yolB: harita(k => /^\d{1,6}$/.test(k), uclu), harf: tek(dizi(bir([...ALFABE]), 29)), arkadas: tek(dizi(bir(DUNYA_SIRA), DUNYA_SIRA.length)), dongu: SAYI, acikDunya: tam(0, 1e5), ogrendi: VAR, uctu: VAR, kartOgr: VAR,
      parkur: dizi(bir(Object.keys(PARCA)), 20), iskelet: tam(0, ISKELET.length - 1), sonD: bir(DUNYA_SIRA)
    };
  }
  function oku(yazi) {
    let v; try { v = JSON.parse(String(yazi).replace(/^\uFEFF/, '').trim()); } catch { } if (!nesne(v) || !Number.isInteger(v.zipmir) || !nesne(v.kayit)) throw Error('Bu bir Zıpmır yedeği değil ya da yazının bir kısmı eksik.');
    if (v.zipmir > YEDEK_SURUM) throw Error('Bu yedek oyunun daha yeni bir sürümünden. Önce bu cihazdaki oyunu güncelle.');
    const S = sema(), kayit = {}; for (const k in S) { const x = S[k](v.kayit[k]); if (x !== undefined) kayit[k] = x; } if (!kayit.dogum || !kayit.il) throw Error('Bu yedekte kayıtlı bir oyun bulunamadı.');
    return { kayit, tarih: new Date(v.tarih) };
  }
  const ozet = k => `Seviye ${k.yol || 1}, ${k.harf?.length || 0} harf, ${k.arkadas?.length || 0} arkadaş, ${k.hediye?.length || 0} hediye`;
  function sor(yazi) {
    try { bekleyen = oku(yazi); } catch (e) { bekleyen = null; $('#yedekOnay').hidden = true; return not(e.message, true); } not('');
    const t = bekleyen.tarih; $('#yedekOzet').textContent = `Yedekte: ${ozet(bekleyen.kayit)}${isNaN(t) ? '' : ` (${t.toLocaleDateString('tr', { day: 'numeric', month: 'long', year: 'numeric' })})`}\nBu cihazda: ${ozet(K)}\nGeri yükleyince bu cihazdaki ilerlemenin yerine yedekteki geçer.`; $('#yedekGiris').hidden = true; $('#yedekOnay').hidden = false;
  }
  function yukle() {
    if (!bekleyen) return; onceki = K; const y = bekleyen.kayit, gunler = { ...y.gunler }; for (const [g, s] of Object.entries(K.gunler)) gunler[g] = Math.max(s, gunler[g] || 0);
    K = { ...bosKayit(), ...y, gunler }; for (const k of DISARIDA) K[k] = onceki[k]; bitir('Yedek geri yüklendi.');
  }
  function geriAl() { if (!onceki) return; const simdi = K; K = onceki; for (const k of DISARIDA) K[k] = simdi[k]; onceki = null; bitir('Geri alındı, önceki ilerleme yerinde.'); }
  function bitir(yazi) { bekleyen = null; kayitTamamla(); kaydet(); Ses.muzik(K.muzik); veliYaz(); not(yazi); $('#yedekGeriAl').hidden = !onceki; }
  // Anne baba köşesi her yazıldığında
  function yaz() { $('#yedekGiris').hidden = $('#yedekOnay').hidden = true; $('#yedekYazi').value = ''; bekleyen = null; $('#yedekGeriAl').hidden = !onceki; not(K.yedek ? `Son yedek: ${new Date(K.yedek).toLocaleDateString('tr', { day: 'numeric', month: 'long' })}.` : 'Henüz yedek alınmadı.'); }
  $('#yedekAl').onclick = al; $('#yedekKopya').onclick = kopyala; $('#yedekVazgec').onclick = yaz; $('#yedekTamam').onclick = yukle; $('#yedekGeriAl').onclick = geriAl;
  $('#yedekAc').onclick = () => { yaz(); not(''); $('#yedekGiris').hidden = false; }; $('#yedekSec').onclick = () => $('#yedekDosya').click();
  $('#yedekDosya').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; if (f.size > 1e6) return not('Bu dosya bir Zıpmır yedeği olamayacak kadar büyük.', true); sor(await f.text().catch(() => '')); };
  $('#yedekYazi').oninput = e => { if (e.target.value.trim()) sor(e.target.value); };
  return { metin, oku, yaz, unut() { onceki = null; } };
})();
