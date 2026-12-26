// Harf albümü: her seviyede yolda bir kayıp harf durur. Toplanan harf albüme girer, 29 harf tamamlanınca alfabe biter.
const Alfabe = (() => {
  const buldu = h => K.harf.includes(h), siradaki = () => [...ALFABE].find(h => !buldu(h)) || null;
  const yolda = () => siradaki() || kar([...ALFABE])[0]; // albüm dolunca harfler karışık gelir
  function al(h) { if (buldu(h)) return false; K.harf.push(h); kaydet(); return true; }
  function sec(h) {
    const [resim, ad] = ILK['h' + h], yer = $('#harfKart'), y = document.createElement('b'), i = ad.toLocaleUpperCase('tr').indexOf(h);
    y.append(ad.slice(0, i)); const m = document.createElement('mark'); m.textContent = ad[i]; y.append(m, ad.slice(i + 1)); yer.replaceChildren(nesneTuval('h' + h, 64), nesneTuval(resim, 64), y); yer.animate?.([{ transform: 'scale(.9)' }, { transform: 'none' }], 200);
    [...$('#harfler').children].forEach(b => b.setAttribute('aria-pressed', String(b.dataset.h === h)));
  }
  function yaz() {
    const n = K.harf.length, ilk = K.harf.at(-1); $('#harfSay').textContent = n === 29 ? 'Bütün alfabe senin!' : `${n} / 29`;
    $('#harfler').replaceChildren(...[...ALFABE].map((h, i) => {
      const b = document.createElement('button'), v = buldu(h); b.dataset.h = h; b.id = 'harf-' + h; b.className = v ? 'var' : ''; if (v) b.append(nesneTuval('h' + h, 40)); else b.textContent = h; b.setAttribute('aria-label', h + ' harfi' + (v ? ', ' + ILK['h' + h][1] : ', henüz bulunmadı'));
      b.onclick = () => { Ses.basla(); if (!v) { b.animate?.([{ transform: 'none' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'none' }], 240); return Ses.kon(); } sec(h); G.sevinc = 1.1; if (SES['ad_h' + h]) Ses.soyle('ad_h' + h); else Ses.mama(i); }; return b;
    }));
    if (ilk) sec(ilk); else { const p = document.createElement('p'); p.textContent = 'Her seviyede bir harf saklı. Hadi bulalım!'; $('#harfKart').replaceChildren(p); }
  }
  return { buldu, siradaki, yolda, al, yaz };
})();
