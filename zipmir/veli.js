// Yaş ekranı ve anne baba köşesi: yaş, ilerleme, ders basamakları, süre
let yasSec = null;
const secili = (kok, ad, deger) => document.querySelectorAll(kok + ' button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset[ad] === String(deger))));
const dersAdi = id => DERSLER.find(L => L.id === id).ad;
function yasYaz() {
  secili('#yasSec', 'yas', yasSec); $('#yasTamam').disabled = !yasSec; const d = yasSec && Object.keys(BASLANGIC[yasSec]);
  $('#yasBilgi').textContent = d ? `Başlangıç: ${d.map(dersAdi).join(', ')}.` : 'Dersler bu yaşa göre başlar. Anne baba sonra değiştirebilir.';
}
document.querySelectorAll('#yasSec button').forEach(b => { b.onclick = () => { Ses.basla(); yasSec = +b.dataset.yas; Ses.zip(); yasYaz(); }; });
$('#yasTamam').onclick = () => { if (!yasSec) return; Seviye.yasKur(yasSec); kaydet(); hadi(); };

// Kapı: iki saniye basılı tut, sonra çarpma sorusu
function veliAc() {
  const a = 3 + Math.floor(Math.random() * 6), b = 4 + Math.floor(Math.random() * 6), c = a * b, S = new Set([c]); while (S.size < 4) S.add(c + [-9, -6, -4, -2, 2, 3, 5, 7][Math.floor(Math.random() * 8)]);
  $('#veli').hidden = false; $('#vKapi').hidden = false; $('#vIc').hidden = true; $('#vIslem').textContent = `${a} × ${b} = ?`;
  $('#vCevap').replaceChildren(...[...S].sort(() => Math.random() - .5).map(n => { const k = document.createElement('button'); k.textContent = n; k.onclick = () => { if (n === c) veliGoster(); else veliKapat(); }; return k; }));
}
function veliGoster() { $('#vKapi').hidden = true; $('#vIc').hidden = false; $('#veli').scrollTop = 0; Yedek.unut(); veliYaz(); }
function veliKapat() { $('#veli').hidden = true; sifirSor(false); if (G.ekran === 'yas' || G.ekran === 'harita') goster(G.ekran); }
const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
$('#dogumAy').replaceChildren(...['Seçilmedi', ...AYLAR].map((a, i) => new Option(a, i)));
const ogeAdi = Object.fromEntries(DERSLER.flatMap(L => L.nesne));
const kucukHarf = s => s.length === 1 ? s + ' harfi' : s.replace('İ', 'i').toLocaleLowerCase('tr');
function veliYaz() {
  Sure.gunBak(); const o = Seviye.ortalama(), t = Seviye.tekrar().map(id => kucukHarf(ogeAdi[id] || '')).filter(Boolean), pek = Seviye.say('pekisiyor').length, son7 = Object.entries(K.gunler).filter(([g]) => { const [y, a, b] = g.split('-').map(Number); return (Date.now() - new Date(y, a - 1, b)) / 864e5 < 7; }), dk = Math.round(son7.reduce((n, [, s]) => n + s, 0) / 60);
  $('#oSeviye').textContent = K.dogum ? Yol.simdi() : '-'; $('#oBasamak').textContent = `Öğrenme basamağı 10 üzerinden ${Seviye.seviye()}.`; $('#oYol').textContent = `${Yol.ad(Yol.plan(Yol.simdi()))} dünyasında, ${K.harf.length} harf ve ${K.arkadas.length} arkadaş buldu.`; $('#oOrt').textContent = o === null ? '-' : '%' + Math.round(o * 100); $('#oSure').textContent = Math.floor(K.sn / 60) + ' dk';
  $('#oNot').textContent = (o === null ? 'Çocuğun ilk dersini bitirince başarısı burada görünür.' : `Öğrendi: ${Seviye.say('ogrendi').length}. Pekişiyor: ${pek}. ` + (t.length ? 'Sonraki derslerde yeniden sorulacak: ' + t.slice(0, 6).join(', ') + (t.length > 6 ? ` ve ${t.length - 6} şey daha` : '') + '.' : 'Şu an zorlandığı bir konu yok.')) + (son7.length > 1 ? ` Son 7 günde ${son7.length} gün, toplam ${dk} dakika oynadı.` : '');
  Ben.veliYaz(); Uyelik.yaz(); secili('#yaslar', 'yas', K.dogum ? Seviye.yas() : 0); $('#dogumAy').value = K.dogum?.sec ? K.dogum.a : 0; $('#dogumAy').disabled = !K.dogum;
  const oto = K.oto !== false; $('#oto').setAttribute('aria-checked', String(oto)); $('#hizlar').hidden = !oto; secili('#hizlar', 'hiz', K.hiz); const g = Seviye.gerek();
  $('#hizNot').textContent = oto ? `Bir dersi ${['', 'bir', 'üst üste iki', 'üst üste üç'][g]} kez iyi bitirince sıradaki basamak ve yeni bir ders açılır. Zorlanırsa bir basamak geri iner.` : 'Yeni basamakları sen açarsın. Çocuk hazır olunca dersin yanında "Hazır" yazar.';
  $('#vDersler').replaceChildren(...ACILIS.map(id => {
    const x = Seviye.il(id), L = DERSLER.find(d => d.id === id), k = document.createElement('div'), u = document.createElement('div'), y = document.createElement('p'), ad = document.createElement('b'), bil = document.createElement('span'), s = document.createElement('div'), or = Seviye.dersOrt(id), og = L.nesne.filter(([n]) => Seviye.durum(n) === 'ogrendi').length;
    k.className = 'vDers'; k.dataset.ders = id; u.className = 'vUst'; ad.textContent = L.ad; bil.textContent = !x.n ? 'Henüz oynamadı' : `${x.n} kez oynadı` + (or === null ? '' : `, %${Math.round(or * 100)} doğru`) + (og ? `, ${L.nesne.length} şeyden ${og} tanesini öğrendi` : ''); y.append(ad, bil); u.append(nesneTuval(L.nesne[0][0], 34), y);
    if (x.usta || (!oto && Seviye.hazir(id))) { const e = document.createElement('em'); e.textContent = x.usta ? 'Tamam' : 'Hazır'; u.append(e); }
    s.className = 'dilim'; s.setAttribute('role', 'group'); s.setAttribute('aria-label', L.ad + ' basamağı');
    s.append(...BASAMAK.map((a, b) => { const d = document.createElement('button'); d.textContent = a; d.setAttribute('aria-pressed', String(x.b === b)); d.onclick = () => { if (Seviye.elle(id, b)) { kaydet(); veliYaz(); } else bil.textContent = 'En az bir ders açık kalmalı.'; }; return d; })); k.append(u, s); return k;
  }));
  $('#sureNot').textContent = `Bugün ${Math.floor(K.sn / 60)} dakika oynadı, sınır ${K.sinir + K.ek} dakika. Süre dolunca başladığı seviyeyi bitirir, sonra Zıpmır uyur.`;
  $('#molaNot').textContent = Sure.kalan() ? 'Şu an molada.' : K.molaAra ? `Son moladan beri ${Math.floor((Date.now() - K.oturum.z > ARA_SN * 1000 ? 0 : K.oturum.sn) / 60)} dakika oynadı. Süre dolunca başladığı seviyeyi bitirir, sonra ${MOLA_BOY / 60} dakika dinlenir. ${ARA_SN / 60} dakika ara vermek de mola sayılır.${K.molaAra >= K.sinir + K.ek ? ' Günlük süre daha önce dolarsa mola gelmez.' : ''}` : 'Mola gelmez. Günlük süre dolunca Zıpmır yine uyur.'; $('#molaBitir').hidden = !Sure.kalan();
  Yedek.yaz(); secili('#sureler', 'dk', K.sinir); secili('#molalar', 'dk', K.molaAra); $('#muzik').setAttribute('aria-checked', String(K.muzik));
}
$('#veliKapat').onclick = veliKapat;
document.querySelectorAll('#yaslar button').forEach(b => { b.onclick = () => { Seviye.yasKur(+b.dataset.yas); kaydet(); veliYaz(); }; });
$('#dogumAy').onchange = e => { Seviye.yasKur(Seviye.yas(), +e.target.value); kaydet(); veliYaz(); };
$('#oto').onclick = () => { K.oto = K.oto === false; kaydet(); veliYaz(); };
document.querySelectorAll('#hizlar button').forEach(b => { b.onclick = () => { K.hiz = b.dataset.hiz; kaydet(); veliYaz(); }; });
document.querySelectorAll('#sureler button').forEach(b => { b.onclick = () => { K.sinir = +b.dataset.dk; kaydet(); veliYaz(); }; });
document.querySelectorAll('#molalar button').forEach(b => { b.onclick = () => { K.molaAra = +b.dataset.dk; kaydet(); veliYaz(); }; });
$('#muzik').onclick = () => { K.muzik = !K.muzik; Ses.muzik(K.muzik); kaydet(); veliYaz(); };
$('#ekSure').onclick = () => { K.ek = Math.max(0, Math.ceil(K.sn / 60) - K.sinir) + 15; kaydet(); $('#veli').hidden = true; if (G.ekran === 'uyku') goster('harita'); };
$('#molaBitir').onclick = () => { Sure.molaBitir(); $('#veli').hidden = true; if (G.ekran === 'mola') goster('harita'); };
function sifirSor(v) { const b = $('#sifirla'); b.dataset.sor = v ? 1 : ''; b.textContent = v ? 'Emin misin? Silmek için bir daha dokun' : 'İlerlemeyi sıfırla'; }
$('#sifirla').onclick = () => { if (!$('#sifirla').dataset.sor) return sifirSor(true); Seviye.sifirla(); kaydet(); sifirSor(false); veliYaz(); };
document.querySelectorAll('.veliBtn').forEach(b => {
  let z; const bas = e => { if (e.type === 'keydown' && (e.repeat || !['Enter', ' '].includes(e.key))) return; b.classList.add('basili'); clearTimeout(z); z = setTimeout(() => { b.classList.remove('basili'); veliAc(); }, 2000); }, birak = () => { clearTimeout(z); b.classList.remove('basili'); };
  b.addEventListener('pointerdown', bas); b.addEventListener('keydown', bas); for (const o of ['pointerup', 'pointerleave', 'pointercancel', 'keyup']) b.addEventListener(o, birak); b.addEventListener('contextmenu', e => e.preventDefault());
});
