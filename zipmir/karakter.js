// Üç boyutlu Zıpmır ve çocuğun arkadaşı (avatar). Aynı duruş nesnesini kullanırlar (zipmir.js).
// karakterCiz(g, poz, avatar): g'nin bulunduğu yere çizer. avatar verilmezse Zıpmır.
// Ölçü birimi oyunla aynı: ayaklar 0, yukarı artı y (sahnede), boy yaklaşık 150.
const Uc = (() => {
  if (!window.THREE) return null;
  const T = THREE, PX = 150, UST = 262, ALT = 34, EN = PX * 2, BOY = UST + ALT;
  let ren; try { ren = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' }); } catch { return null; }
  ren.outputColorSpace = T.SRGBColorSpace; ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap; ren.setClearColor(0, 0); ren.autoClear = false; ren.debug.checkShaderErrors = false; // hata denetimi her programda ekran kartını bekletir
  const kam = new T.OrthographicCamera(-PX, PX, UST, -ALT, 1, 900); kam.position.set(0, 34, 420); kam.lookAt(0, 0, 0); kam.position.y += 0; 
  const sahne = new T.Scene();
  sahne.add(new T.HemisphereLight('#ffffff', '#efe4fb', 2.25));
  const ana = new T.DirectionalLight('#fff3df', 1.55); ana.position.set(110, 230, 330); ana.castShadow = true; ana.shadow.mapSize.set(512, 512); Object.assign(ana.shadow.camera, { left: -140, right: 140, top: 200, bottom: -140, near: 10, far: 700 }); ana.shadow.radius = 5; ana.shadow.bias = -.0015; ana.shadow.normalBias = 1.2; ana.target.position.set(0, 80, 0); sahne.add(ana, ana.target);
  const arka = new T.DirectionalLight('#cdb8ff', 1.1); arka.position.set(-200, 160, -160); sahne.add(arka);

  let kal = 0; // 0 tam, 1 ve 2 yavaş telefon için hafif çizim
  const mat = (renk, o = {}) => new T.MeshPhysicalMaterial({ color: renk, roughness: .78, sheen: .35, sheenRoughness: .6, sheenColor: new T.Color('#ffffff'), ...o });
  const kure = (r, a = 28, b = 20) => new T.SphereGeometry(r, a, b);
  const M = (geo, m, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => { const n = new T.Mesh(geo, m); n.position.set(x, y, z); n.scale.set(sx, sy, sz); n.castShadow = n.receiveShadow = true; return n; };
  const tuval = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };

  // Aynı malzemeli parçaları tek yüzeye toplar (telefonda hızlı çizim)
  function birlestir(dizi, m) { const P = [], N = [], X = []; let o = 0; for (const n of dizi) { n.updateMatrix(); const q = n.geometry.clone().applyMatrix4(n.matrix), a = q.attributes.position, b = q.attributes.normal, e = q.index.array; for (let i = 0; i < a.count; i++) { P.push(a.getX(i), a.getY(i), a.getZ(i)); N.push(b.getX(i), b.getY(i), b.getZ(i)); } for (const i of e) X.push(i + o); o += a.count; } const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(P, 3)); q.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); q.setIndex(X); return M(q, m); }

  // Kabarık tüy: aynı yüzeyin dışa doğru büyüyen, delikli katmanları. Yedisi tek çizimde gider; hafif çizimde sıranın başındakiler kalır
  const NK = 7, KAT = new T.InstancedBufferAttribute(new Float32Array([1, 3, 5, 7, 2, 4, 6].map(i => i / NK)), 1), KAT_SAY = [7, 4, 1], tuyUcu = new T.Color('#fffdfc');
  const tuyDoku = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), d = g.createImageData(128, 128); let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 128 * 128; i++) { const v = 255 * r(); d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v; d.data[i * 4 + 3] = 255; } g.putImageData(d, 0, 0); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; return t; })();
  function tuylu(mesh, renk, boy, tekrar) {
    const q = mesh.geometry, geo = new T.InstancedBufferGeometry(); geo.setIndex(q.index); for (const a of ['position', 'normal', 'uv']) geo.setAttribute(a, q.attributes[a]); geo.setAttribute('kat', KAT); geo.instanceCount = KAT_SAY[kal]; if (!q.boundingSphere) q.computeBoundingSphere(); geo.boundingSphere = q.boundingSphere;
    const t = tuyDoku.clone(); t.repeat.set(tekrar[0], tekrar[1]); t.needsUpdate = true; const m = new T.MeshLambertMaterial({ color: renk, alphaMap: t });
    m.onBeforeCompile = s => {
      s.uniforms.boy = { value: boy }; s.uniforms.tuyUcu = { value: tuyUcu };
      s.vertexShader = 'attribute float kat; varying float vKat; uniform float boy;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vKat = kat; transformed += normalize(normal) * (boy * kat) + vec3(0., -boy * kat * kat * .35, 0.);');
      s.fragmentShader = 'varying float vKat; uniform vec3 tuyUcu;\n' + s.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb = mix(diffuseColor.rgb, tuyUcu, .3 + vKat * .5);').replace('#include <alphatest_fragment>', 'if (diffuseColor.a < .12 + vKat * .8) discard;');
    }; m.customProgramCacheKey = () => 'tuy';
    const k = new T.Mesh(geo, m); k.receiveShadow = true; k.userData.tuy = geo; k.frustumCulled = mesh.frustumCulled; mesh.add(k); return mesh;
  }
  // Eğri boyunca değişken kalınlıkta boru: kollar, bacaklar, kuyruk
  function boru(malz, n, cevre = 14) {
    const geo = new T.BufferGeometry(), V = (n + 1) * (cevre + 1), pos = new Float32Array(V * 3), nor = new Float32Array(V * 3), uv = new Float32Array(V * 2), ix = [];
    for (let i = 0; i <= n; i++) for (let j = 0; j <= cevre; j++) { const k = i * (cevre + 1) + j; uv[k * 2] = j / cevre; uv[k * 2 + 1] = i / n; if (i < n && j < cevre) ix.push(k, k + cevre + 1, k + 1, k + 1, k + cevre + 1, k + cevre + 2); }
    geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.BufferAttribute(nor, 3)); geo.setAttribute('uv', new T.BufferAttribute(uv, 2)); geo.setIndex(ix); geo.boundingSphere = new T.Sphere(new T.Vector3(), 1e4);
    const m = M(geo, malz); m.frustumCulled = false; const P = new T.Vector3(), t = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3(), Z = new T.Vector3(0, 0, 1), q = new T.Vector3();
    m.kur = (egri, yaricap) => {
      for (let i = 0; i <= n; i++) {
        const u = i / n; egri(u, P); egri(Math.min(1, u + .02), t); egri(Math.max(0, u - .02), q); t.sub(q).normalize(); a.crossVectors(t, Z); if (a.lengthSq() < 1e-4) a.set(1, 0, 0); a.normalize(); b.crossVectors(a, t).normalize(); const r = yaricap(u), eg = (yaricap(Math.min(1, u + .02)) - yaricap(Math.max(0, u - .02))) / Math.max(1, egri.boy || 40) / .04;
        for (let j = 0; j <= cevre; j++) { const f = j / cevre * Math.PI * 2, c = Math.cos(f), s = Math.sin(f), k = (i * (cevre + 1) + j) * 3; for (let e = 0; e < 3; e++) { const w = a.getComponent(e) * c + b.getComponent(e) * s; pos[k + e] = P.getComponent(e) + w * r; nor[k + e] = w - t.getComponent(e) * eg; } const L = Math.hypot(nor[k], nor[k + 1], nor[k + 2]) || 1; nor[k] /= L; nor[k + 1] /= L; nor[k + 2] /= L; }
      } geo.attributes.position.needsUpdate = geo.attributes.normal.needsUpdate = true;
    }; return m;
  }
  const uclu = (u, r, uc = .12) => { const a = Math.min(1, u / uc), b = Math.min(1, (1 - u) / uc); return r * Math.sqrt(Math.max(0, 1 - (1 - a) ** 2)) * Math.sqrt(Math.max(0, 1 - (1 - b) ** 2)); };
  const kesik = (egri, a, b) => { const f = (u, P) => egri(a + (b - a) * u, P); f.boy = 40; return f; };

  // Yüzler: öne bakan yüzeye 2B resim olarak basılır. Aynı ifade bir kez çizilir.
  const yuzBellek = new Map();
  function yuz(A, p) { const tur = A.kedi ? 'kedi' : [A.ten, A.sac, A.goz].join();
    const lx = Math.round((p.look?.[0] || 0) * 2) / 2, ly = Math.round((p.look?.[1] || 0) * 2) / 2, k = [tur, p.eye, p.mouth, ...(A.kedi || !['acik', 'saskin'].includes(p.eye) ? [] : [lx, ly])].join(); /* bakış yalnızca çocuğun açık gözünde görünür */ let t = yuzBellek.get(k); if (t) { yuzBellek.delete(k); yuzBellek.set(k, t); return t; }
    t = tur === 'kedi' ? tuval(YE, YB, g => kediYuzu(g, p.eye, p.mouth)) : tuval(640, 640, g => { g.translate(320, 320); g.scale(5.877, 5.877); cocuk.yuz(g, p.eye, p.mouth, lx, ly, A); }); if (yuzBellek.size > 44) { const [k0, t0] = yuzBellek.entries().next().value; t0.dispose(); yuzBellek.delete(k0); } yuzBellek.set(k, t); return t;
  }
  // Oyunda sık gelen yüzler. Her yeni yüz ilk çizildiğinde kare takılır; bu yüzden menülerde ve duraklarda birer birer önceden hazırlanır (isit)
  const YUZ_KEDI = ['acik gulus', 'acik acik', 'mutlu acik', 'kapali gulus', 'kapali acik', 'carpi o', 'mutlu gulus', 'acik o'].map(k => k.split(' ')), YUZ_COCUK = [...YUZ_KEDI.filter(k => k[0] !== 'carpi'), ...[[0, 1], [0, -1], [-.5, -1], [.5, -1], [-1, -1], [1, -1]].map(b => ['acik', 'gulus', b])];
  const isitilan = new WeakMap();
  function isit(A) { for (const [av, L] of [[KEDI, YUZ_KEDI], [A, YUZ_COCUK]]) { const i = av ? isitilan.get(av) || 0 : L.length; if (i >= L.length) continue; const [eye, mouth, look] = L[i]; isitilan.set(av, i + 1); ren.initTexture(yuz(av, { eye, mouth, look })); return; } }
  const EL = (g, x, y, a, b, r, d = 0) => { g.beginPath(); g.ellipse(x, y, a, b, d, 0, 7); g.fillStyle = r; g.fill(); };
  const KOYU = '#2a1a3a';
  // Zıpmır'ın yüzü karakter resminden gelir (yuz.js). İfade: göz ve ağız parçaları değişir.
  const YR = {}, hazir = Promise.all(Object.entries(YUZ).map(([k, [kut, src]]) => new Promise(o => { const m = new Image(); m.onload = m.onerror = () => { YR[k] = [kut, m]; o(); }; m.src = src; })));
  const YE = 552, YB = 412, YO = .238; // resmin eni, boyu, ölçeği
  function kediYuzu(g, goz_, ag) {
    const koy = k => YR[k] && g.drawImage(YR[k][1], YR[k][0][0], YR[k][0][1]); g.clearRect(0, 0, YE, YB); koy('bos'); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = '#26151c';
    if (goz_ === 'acik' || goz_ === 'saskin') { koy('solG'); koy('sagG'); }
    else for (const [s, x, y, a] of [[-1, 210, 236, -.06], [1, 392, 240, .1]]) { g.save(); g.translate(x, y); g.rotate(a);
      if (goz_ === 'carpi') { g.lineWidth = 9; g.beginPath(); g.moveTo(-s * -28, -24); g.lineTo(-s * 22, 0); g.lineTo(-s * -28, 24); g.stroke(); }
      else { const yon = goz_ === 'mutlu' ? 1 : -1; g.beginPath(); g.moveTo(-42, 12 * yon); g.quadraticCurveTo(0, -38 * yon, 42, 12 * yon); g.quadraticCurveTo(0, -19 * yon, -42, 12 * yon); g.fill(); g.lineWidth = 4.500; for (const [u, v, w, h] of [[38, 8, 52, 6], [32, 0, 46, -7]]) { g.beginPath(); g.moveTo(s * u, v * yon); g.lineTo(s * w, h * yon); g.stroke(); } } g.restore(); }
    if (ag === 'acik') koy('agiz'); else if (ag === 'o') { EL(g, 300, 345, 17, 21, '#5d1424'); EL(g, 300, 355, 11, 9, '#ff7f8c'); } else { g.strokeStyle = '#5a2b36'; g.lineWidth = 5; g.beginPath(); g.moveTo(249, 313); g.quadraticCurveTo(262, 338, 300, 317); g.quadraticCurveTo(338, 338, 351, 313); g.stroke(); }
  }
  // Kafa: yanakları dolgun küre. Öndeki kapak yüz resmini taşır.
  function kafaGeo(rx, ry, rz, yanak) { const q = kure(1, 48, 36), a = q.attributes.position; for (let i = 0; i < a.count; i++) { let x = a.getX(i), y = a.getY(i), z = a.getZ(i); const k = 1 + yanak * Math.exp(-(((y + .32) / .42) ** 2)); a.setXYZ(i, x * rx * k, y * ry * (y < 0 ? .94 : 1), z * rz * (1 + yanak * .35 * Math.exp(-(((y + .35) / .4) ** 2)))); } q.computeVertexNormals(); return q; }
  function kapak(geo, buyut, olcu) { const q = geo.clone(), a = q.attributes.position, u = q.attributes.uv, n = q.attributes.normal, ix = [], e = q.index.array; for (let i = 0; i < a.count; i++) { a.setXYZ(i, a.getX(i) + n.getX(i) * buyut, a.getY(i) + n.getY(i) * buyut, a.getZ(i) + n.getZ(i) * buyut); u.setXY(i, .5 + a.getX(i) / olcu, .5 + a.getY(i) / olcu); } for (let i = 0; i < e.length; i += 3) if (a.getZ(e[i]) > 2 && a.getZ(e[i + 1]) > 2 && a.getZ(e[i + 2]) > 2) ix.push(e[i], e[i + 1], e[i + 2]); q.setIndex(ix); return q; }
  const yuzMat = () => new T.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const torna = (nokta, malz, sz = .86) => { const m = M(new T.LatheGeometry(new T.SplineCurve(nokta.map(n => new T.Vector2(...n))).getPoints(26), 36), malz); m.scale.z = sz; return m; };
  const patiYol = (g, r) => { EL(g, 0, r * .3, r * .62, r * .5, '#fff'); for (const [x, y, a] of [[-.72, -.18, -.3], [-.27, -.62, -.1], [.27, -.62, .1], [.72, -.18, .3]]) EL(g, x * r, y * r, r * .24, r * .32, '#fff', a); };
  const amblem = { pati: g => patiYol(g, 26), yildiz: g => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? 15 : 31; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.lineJoin = 'round'; g.lineWidth = 7; g.strokeStyle = g.fillStyle = '#ffc928'; g.stroke(); g.fill(); }, kalp: g => { g.beginPath(); g.moveTo(0, 27); g.bezierCurveTo(-46, -4, -24, -36, 0, -14); g.bezierCurveTo(24, -36, 46, -4, 0, 27); g.fillStyle = '#ff5c7f'; g.fill(); }, cicek: g => { for (let i = 0; i < 5; i++) EL(g, Math.cos(i * 1.257 - 1.57) * 17, Math.sin(i * 1.257 - 1.57) * 17, 12.5, 12.5, '#ff7a6b'); EL(g, 0, 0, 10, 10, '#ffd34d'); }, cizgi: g => { g.fillStyle = 'rgba(255,255,255,.85)'; for (let y = -128; y < 128; y += 42) g.fillRect(-128, y, 256, 19); } };

  Object.assign(amblem, {
    gokkusagi: g => { ['#ff7a66', '#ffc52e', '#7fd06a', '#5a9be8', '#b58af0'].forEach((r, i) => { g.strokeStyle = r; g.lineWidth = 6; g.beginPath(); g.arc(0, 12, 32 - i * 5.6, Math.PI, 0); g.stroke(); }); for (const s of [-1, 1]) for (const [x, y, q] of [[21, 14, 8], [29, 15, 6.500], [14, 15.500, 6]]) EL(g, s * x, y, q, q * .85, '#fff'); },
    simsek: g => { g.beginPath(); g.moveTo(8, -34); g.lineTo(-20, 6); g.lineTo(-2, 6); g.lineTo(-9, 34); g.lineTo(20, -8); g.lineTo(2, -8); g.closePath(); g.lineJoin = 'round'; g.lineWidth = 6; g.strokeStyle = g.fillStyle = '#ffe14d'; g.stroke(); g.fill(); },
    roket: g => { g.save(); g.rotate(.5); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 9, 6); g.quadraticCurveTo(s * 24, 12, s * 20, 27); g.lineTo(s * 8, 19); g.closePath(); g.fillStyle = '#ff7a66'; g.fill(); } g.beginPath(); g.moveTo(-6, 20); g.quadraticCurveTo(0, 42, 6, 20); g.fillStyle = '#ffc52e'; g.fill(); g.beginPath(); g.moveTo(0, -36); g.bezierCurveTo(20, -18, 14, 10, 9, 21); g.lineTo(-9, 21); g.bezierCurveTo(-14, 10, -20, -18, 0, -36); g.fillStyle = '#fff'; g.fill(); EL(g, 0, -8, 6.500, 6.500, '#5a9be8'); g.restore(); },
    // Hediye tişörtlerin resimleri. İlk dördü oyundaki nesnelerin kendi çizimi
    ...Object.fromEntries(['araba', 'maymun', 'gunes', 'tekboynuz'].map(id => [id, g => esyaCiz(g, id, 31)])),
    yildizlar: g => { for (const [x, y, b, a] of [[-9, 4, .72, -.2], [19, -17, .4, .3], [20, 18, .32, 0], [-22, -22, .28, .2]]) { g.save(); g.translate(x, y); g.rotate(a); g.scale(b, b); amblem.yildiz(g); g.restore(); } },
    zipmir: g => {
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 27, -4); g.quadraticCurveTo(s * 31, -26, s * 24, -33); g.quadraticCurveTo(s * 12, -28, s * 5, -18); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.beginPath(); g.moveTo(s * 23, -12); g.quadraticCurveTo(s * 25, -22, s * 22, -27); g.quadraticCurveTo(s * 15, -23, s * 11, -17); g.closePath(); g.fillStyle = '#ff9dac'; g.fill(); }
      EL(g, 0, 4, 30, 24, '#fff'); for (const s of [-1, 1]) EL(g, s * 19, 12, 5.5, 3.6, '#ffc2cc'); for (const [s, r] of [[-1, '#2f9bf0'], [1, '#ffb41f']]) { EL(g, s * 11.5, 1, 7.4, 8.6, '#2b1a2e'); EL(g, s * 11.5, 1.4, 5.8, 7, r); EL(g, s * 11.5, 1.4, 3, 4.4, '#1a1020'); EL(g, s * 11.5 + 2.4, -2, 2, 2.2, '#fff'); }
      EL(g, 0, 10.5, 3, 2.2, '#ff7f95'); g.strokeStyle = '#5a2b46'; g.lineWidth = 2; g.lineCap = 'round'; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 4.2, 13.5, 4.2, s > 0 ? .3 : .1, s > 0 ? 3 : 2.84); g.stroke(); }
    },
    boncuk: g => { EL(g, 0, 0, 30, 30, '#1558d6'); EL(g, 0, 1, 20, 20, '#fff'); EL(g, 0, 2, 13.5, 13.5, '#58c4ff'); EL(g, 0, 2, 7, 7, '#1a1330'); EL(g, 10, -18, 6, 4, 'rgba(255,255,255,.75)', .6); },
    dinozor: g => {
      g.fillStyle = '#ffc52e'; for (const [x, y, a] of [[-19, -3, -.6], [-9, -8, -.3], [2, -9, .1], [10, -17, .9], [13, -28, 1]]) { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(-6, 4); g.lineTo(0, -8); g.lineTo(6, 4); g.closePath(); g.fill(); g.restore(); }
      g.fillStyle = '#3faa5c'; g.beginPath(); g.moveTo(-34, 8); g.quadraticCurveTo(-24, 6, -20, 1); g.quadraticCurveTo(-8, -10, 7, -5); g.quadraticCurveTo(12, -14, 11, -24); g.quadraticCurveTo(12, -34, 23, -33); g.quadraticCurveTo(35, -31, 34, -23); g.quadraticCurveTo(32, -17, 23, -18); g.quadraticCurveTo(25, 2, 17, 13); g.lineTo(17, 28); g.lineTo(8, 28); g.lineTo(7, 19); g.lineTo(-7, 19); g.lineTo(-8, 28); g.lineTo(-17, 28); g.lineTo(-18, 14); g.quadraticCurveTo(-26, 16, -34, 8); g.closePath(); g.fill();
      EL(g, 0, 12, 10, 5, '#a9e08a'); EL(g, 23, -26.5, 3, 3.4, '#1a2a1e'); EL(g, 24, -27.6, 1.1, 1.2, '#fff'); EL(g, 28, -21.5, 2.6, 1.6, '#ff9dac');
    },
    gezegen: g => {
      for (const [x, y, r] of [[-27, -20, 3], [24, -26, 3.6], [28, 22, 2.6], [-22, 25, 3.2], [2, -31, 2]]) EL(g, x, y, r, r, '#ffe27a'); const halka = (a, b) => { g.save(); g.rotate(-.32); g.beginPath(); g.ellipse(0, 0, 32, 10, 0, a, b); g.lineWidth = 6; g.lineCap = 'butt'; g.strokeStyle = '#ffd34d'; g.stroke(); g.restore(); };
      halka(Math.PI, Math.PI * 2); EL(g, 0, 0, 19, 19, '#ff7a8f'); g.save(); g.beginPath(); g.arc(0, 0, 19, 0, 7); g.clip(); g.rotate(-.32); g.fillStyle = '#ffa9b5'; g.fillRect(-20, -12, 40, 5); g.fillRect(-20, 6, 40, 4); g.restore(); halka(0, Math.PI);
    }
  });
  const cocuk = Cocuk({ T, M, mat, kure, boru, torna, birlestir, tuval, EL, amblem, kafaGeo, kapak, yuzMat });
  // Simit ve karpuz iki karakterde de aynı
  function esyalar(R, A) {
    R.simit = new T.Group(); { const t = tuval(256, 8, g => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#fff' : A.simit || '#ffcf33'; g.fillRect(i * 32, 0, 32, 8); } }); const m = M(new T.TorusGeometry(34, 11, 18, 48), mat('#ffffff', { map: t, roughness: .4, clearcoat: .5 })); m.rotation.x = Math.PI / 2; m.scale.y = .95; R.simit.add(m); R.dis.add(R.simit); }
    { const t = tuval(256, 128, g => { g.fillStyle = '#3fae49'; g.fillRect(0, 0, 256, 128); g.strokeStyle = '#1f7a35'; g.lineWidth = 11; for (let i = 0; i < 9; i++) { g.beginPath(); for (let y = 0; y <= 128; y += 12) g.lineTo(i * 32 + (y / 12 % 2 ? 6 : -6), y); g.stroke(); } }); R.karpuz = M(kure(27, 32, 22), mat('#ffffff', { map: t, roughness: .4, clearcoat: .4 })); R.karpuz.rotation.z = 1.300; R.dis.add(R.karpuz); }
    return R;
  }
  // ---- Gövde ----
  function iskelet(A) { const R = A.kedi ? kediKur(A) : cocuk.kur(A); R.A = A; return esyalar(R, A); }
  function kediKur(A) {
    const kok = new T.Group(), dis = new T.Group(); kok.add(dis); const ten = A.kedi ? mat('#fbf4f3', { roughness: 1, sheen: .6 }) : mat(A.ten, { roughness: .62, sheen: .25 }), R = { kok, dis };
    const tisort = mat(A.ust, { roughness: .92, side: T.DoubleSide }), altM = A.kedi ? ten : mat(A.alt, { roughness: .95, side: T.DoubleSide }), kedi = A.kedi;
    R.govde = new T.Group(); dis.add(R.govde);
    if (kedi) { R.govde.add(tuylu(torna([[.1, -25], [14, -23.500], [23.500, -14], [23.500, -7], [20, 4], [16, 16], [10, 27], [.1, 31]], ten), '#f0e6e8', 2.6, [2, 1])); }
    else R.govde.add(torna([[.1, -22], [13, -21], [20, -13], [20.500, -2], [18.500, 6], [.1, 8]], altM), M(new T.CylinderGeometry(8.500, 9.500, 14, 18), ten, 0, 34, 0));
    const uz = kedi ? [[25.500, -7.500], [27.800, -8.500], [28.200, -5], [27, 6], [23, 20], [15.500, 31], [9, 35]] : [[20.500, -6], [23.200, -7], [23.500, -3], [22, 8], [19.500, 21], [13.500, 30], [8.500, 33]]; R.govde.add(torna(uz, tisort)); if (kedi) R.govde.add(torna([[25.500, -10], [28.200, -10.300], [29, -8], [28.400, -5.800], [26, -5]], mat('#c4222b', { roughness: .92 })));
    const am = M(new T.PlaneGeometry(1, 1), null); { const w = 30, q = new T.PlaneGeometry(w, w, 12, 12), a = q.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), r = (kedi ? 27.200 : 22.300) - Math.max(0, y - (kedi ? -2 : 2)) * (kedi ? .32 : .2) + .9; a.setZ(i, Math.sqrt(Math.max(0, r * r - x * x)) * .86); } q.computeVertexNormals(); am.geometry = q; am.material = new T.MeshLambertMaterial({ map: tuval(256, 256, g => { g.translate(128, 128); g.scale(A.amblem === 'cizgi' ? 1 : 2.300, A.amblem === 'cizgi' ? 1 : 2.300); amblem[A.amblem](g); }), transparent: true, polygonOffset: true, polygonOffsetFactor: -2 }); am.position.y = kedi ? 7 : 9; am.castShadow = false; if (A.amblem !== 'cizgi') R.govde.add(am); }
    if (A.amblem === 'cizgi') { const t = tuval(8, 128, g => { g.fillStyle = A.ust; g.fillRect(0, 0, 8, 128); g.fillStyle = '#ffffff'; for (let y = 8; y < 128; y += 32) g.fillRect(0, y, 8, 15); }); tisort.map = t; tisort.color.set('#fff'); }
    if (kedi) { const b = mat('#1f8fe0', { roughness: .22, sheen: 0, clearcoat: 1, clearcoatRoughness: .15 }), q = kure(4.500, 16, 12); const z = []; for (let i = 0; i < 17; i++) { const f = i / 17 * Math.PI * 2; z.push(M(q, b, Math.sin(f) * 23.500, Math.cos(f) * -4.500, Math.cos(f) * 22)); } R.kolye = birlestir(z, b); R.kolye.position.y = 25; R.govde.add(R.kolye); }
    // Uzuvlar
    const kolR = kedi ? 8.600 : 6.600, bacR = kedi ? 10.500 : 7.600, pembe = mat('#ff9dac', { roughness: .6 }), pad = birlestir([M(kure(1, 16, 12), pembe, 0, -1.800, 0, 4.200, 3.400, 1.600), ...[[-4.200, 1.800], [0, 3.700], [4.200, 1.800]].map(([x, y]) => M(kure(1, 12, 10), pembe, x, y, 0, 1.700, 2, 1.200))], pembe); pad.castShadow = false;
    R.kol = [-1, 1].map(s => { const k = boru(ten, 18), y = boru(tisort, 16); if (kedi) tuylu(k, '#f0e6e8', 2.2, [.8, .7]); const e = M(kure(kedi ? 10.500 : 8, 24, 18), ten); if (kedi) { tuylu(e, '#f0e6e8', 1.8, [1, .6]); } const pd = pad.clone(); e.add(pd); pd.position.z = 11.600; if (!kedi) { pd.visible = false; e.add(M(kure(3.300, 12, 10), ten, -s * 5.500, 4, 3)); } dis.add(k, y, e); return { k, y, e, pd, s }; });
    R.bacak = [-1, 1].map(s => { const k = boru(ten, 14), y = kedi ? null : boru(altM, 12); if (kedi) tuylu(k, '#f0e6e8', 2.2, [1, .5]); dis.add(k); if (y) dis.add(y); const a = new T.Group(); if (kedi) { const m = M(kure(1, 24, 18), ten, 0, 7.500, 5, 11.500, 8.200, 15); a.add(tuylu(m, '#f0e6e8', .13, [1.2, .7])); a.add(birlestir([-6.500, 0, 6.500].map(x => M(kure(1, 16, 12), ten, x, 5.800, 16.500 - Math.abs(x) * .28, 4.500, 5, 4.500)), ten)); const pd = pad.clone(); pd.position.set(0, 8, 21.500); pd.scale.setScalar(1.150); a.add(pd); a.pd = pd; } else { const ay = mat(A.ayak, { roughness: .7 }), tb = mat('#ffffff', { roughness: .8 }); a.add(M(kure(1, 24, 18), ay, 0, 8, 4, 9.500, 7.800, 14.500), M(new T.CapsuleGeometry(8.800, 10, 6, 18), tb, 0, 2.600, 4, 1.080, .3, 1), M(kure(1, 16, 12), tb, 0, 8.500, 15.500, 6.400, 4.600, 4.200)); a.children[1].rotation.x = Math.PI / 2; a.children[1].scale.set(1.080, 1.050, .32); a.add(M(new T.CylinderGeometry(8, 8.300, 7, 18), tb, 0, 15.500, -1)); } dis.add(a); return { k, y, a, s }; });
    if (kedi) { R.kuyruk = tuylu(boru(ten, 26, 16), '#f0e6e8', 5, [1.2, 1.3]); dis.add(R.kuyruk); }
    // Kafa
    R.kafa = new T.Group(); dis.add(R.kafa); 
    if (kedi) { // resim, öne doğru kabaran bir yüzeye giydirilir; dönünce derinlik verir. Gölgeyi görünmez küre düşürür.
      const g = new T.PlaneGeometry(YE * YO, YB * YO, 46, 36), a = g.attributes.position, u = g.attributes.uv; g.translate((YE / 2 - 291) * YO, (247 - YB / 2) * YO, 0); R.kulakN = [];
      for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), d = 1 - (x / 51) ** 2 - ((y + 2) / 41) ** 2; a.setZ(i, d > 0 ? 30 * Math.sqrt(d) : Math.max(-9, d * 5)); const w = Math.min(1, Math.max(0, (y - 26 - (50 - Math.abs(x)) * .3) / 24)); if (w > 0) R.kulakN.push([i, x, y, w]); }
      R.yuz = new T.Mesh(g, new T.MeshBasicMaterial({ alphaTest: .02, transparent: true })); R.yuz.renderOrder = 3; R.kafa.add(R.yuz); const gm = M(kure(1), new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), 0, -1, -14, 47, 36, 30); gm.receiveShadow = false; R.kafa.add(gm);
    } else { const kg = kafaGeo(43, 42, 41, .07); R.kafa.add(M(kg, ten)); R.yuz = new T.Mesh(kapak(kg, .5, 108.900), yuzMat()); R.yuz.renderOrder = 3; R.kafa.add(R.yuz); }
    if (!kedi) { for (const s of [-1, 1]) R.kafa.add(M(kure(8.500, 18, 14), ten, s * 43.500, -3, -1, .62, 1, .8)); R.kafa.add(M(kure(1, 18, 14), ten, 0, -8, 42, 5, 4, 4.500)); sac(R.kafa, A); aksesuar(R, A); }
    return R;
  }
  // ---- Duruşu iskelete uygula ----
  const V = (x, y, z) => new T.Vector3(x, y, z);
  function uygula(R, p, kedi) {
    const t = p.turn, uz = kedi ? 0 : 9, H = V(p.hipx, 25 + uz - p.hip, 0), C = V(p.hipx + p.sh, 56 + uz - p.hip, 0), aci = Math.atan2(C.x - H.x, C.y - H.y);
    R.dis.position.x = p.kay; R.dis.rotation.z = -p.rot; R.dis.scale.set(p.sx, p.sy, 1); R.dis.rotation.y = p.yon < 0 ? Math.PI * .0 : 0; const yon = p.yon;
    R.govde.position.set((H.x + C.x) / 2, (H.y + C.y) / 2 - 8, 0); R.govde.rotation.set(0, t * .75 * yon, -aci * .85);
    if (R.kulak) R.kulak.forEach((k, i) => { const u = p.kulak || 0; k.position.x = (i ? 1 : -1) * (45 + u * 6); k.position.z = u * 7; k.scale.setScalar(1 + u * .4); });
    R.kafa.position.set(C.x + p.sh * .5 + p.hx + t * 4 * yon, C.y + (kedi ? 38 : 42) - p.hy, kedi ? 24 : 6); R.kafa.rotation.set((p.look?.[1] || 0) * (kedi ? .16 : .1), t * (kedi ? .4 : .56) * yon + (p.look?.[0] || 0) * (kedi ? .24 : .16), -(p.hr + p.sh * .008) * yon);
    R.yuz.material.map = yuz(R.A, p); if (R.kulakN && R.ke !== p.ear) { R.ke = p.ear; const a = R.yuz.geometry.attributes.position; for (const [i, x, y, w] of R.kulakN) a.setXY(i, x - p.ear * w * 6 * Math.sign(x), y - Math.abs(p.ear) * w * 2.500); a.needsUpdate = true; }
    const egri = (a, q, b) => { const f = (u, P) => { const w = 1 - u; P.set(w * w * a.x + 2 * w * u * q.x + u * u * b.x, w * w * a.y + 2 * w * u * q.y + u * u * b.y, w * w * a.z + 2 * w * u * q.z + u * u * b.z); }; f.boy = a.distanceTo(b); return f; };
    R.kol.forEach(({ k, y, e, pd, s }, i) => {
      const h = i ? p.hrr : p.hl, ust = h[1] < -20, a = V(C.x + s * (kedi ? 17 : 14) * (1 - .4 * t), C.y - (kedi ? 9 : 8), (t > .5 ? s * -10 * yon : 0) + 1), hx = h[0] * yon * (kedi ? 1.080 : 1), b = V(C.x + hx, C.y - h[1] - (ust ? 0 : 2), p.armsFront ? p.kolOnu || 40 : ust ? 9 : Math.abs(h[0]) > 48 ? 11 : 24); if (t > .5 && !p.armsFront) b.z = s * -yon * 16 + 12;
      const d = Math.hypot(b.x - a.x, b.y - a.y), g = Math.max(0, 44 - d) * .7 + p.kolYay * 1.150, q = V((a.x + b.x) / 2 + (t > .5 ? -g * .8 * yon : s * g), (a.y + b.y) / 2 - (p.kolYay ? 0 : g * .25), (a.z + b.z) / 2 + 3), f = egri(a, q, b), r = kedi ? 9 : 6.400;
      if (!kedi) { k.kur(f, u => uclu(u, cocuk.kolBoy(u), .08)); y.kur(kesik(f, 0, .5), cocuk.kolAgzi); e.position.copy(b); e.rotation.set(p.armsFront ? .5 : 0, 0, -Math.atan2(b.x - q.x, b.y - q.y)); return; }
      k.kur(f, u => uclu(u, r, .1)); y.kur(kesik(f, 0, .46), u => cocuk.kolAgzi(u) * 1.180); e.position.copy(b); pd.visible = kedi && h[1] < 2; e.rotation.set(-.1, 0, -Math.atan2(b.x - q.x, b.y - q.y) * (ust ? .8 : .3));
    });
    R.bacak.forEach(({ k, y, a, s }, i) => {
      const f = i ? p.fr : p.fl, x = f[0] * yon, U = V(H.x + s * (kedi ? 12 : 9.500) * (1 - .45 * t), H.y - 1, t > .5 ? s * -8 * yon : 0), kal = -f[1], B = V(x + (kedi ? s * 1.500 * (1 - t) : 0), kal + (kedi ? 9 : 13), t > .5 ? s * -8 * yon : 1), g = Math.max(0, (kedi ? 26 : 24) - U.distanceTo(B)) * (kedi ? .7 : .45), q = V((U.x + B.x) / 2 + (t > .5 ? g * yon : s * g), (U.y + B.y) / 2, (U.z + B.z) / 2 + g * .8), e = egri(U, q, B);
      k.kur(e, u => uclu(u, kedi ? (u < .3 ? 9 + u * 8 : 12 - u * 2) : 7.200 - u * .8, .08)); if (y) y.kur(kesik(e, 0, R.paca), u => cocuk.pacaAgzi(u, R.paca)); a.position.set(B.x, kal, B.z - 1); a.rotation.set(t > .5 ? 0 : -Math.min(.9, kal * .03), t * 1.250 * yon + s * .18 * (1 - t), t > .5 ? Math.min(.5, kal * .03) * -yon : 0); if (a.pd) a.pd.visible = kal > 12 && t < .5;
    });
    if (R.kuyruk) { const N = 26, pt = []; let x = H.x - (8 + t * 10) * yon, y = H.y - 4, a = Math.PI * (1.020 + .1 * p.tailUp); for (let i = 0; i <= N; i++) { pt.push([x, y]); a += .098 + Math.sin(p.tail + i * .16) * .045 + p.tailUp * .02; x += Math.cos(a) * 3.700 * yon; y -= Math.sin(a) * 3.900; } const f = (u, P) => { const w = Math.min(N - .001, u * N), i = Math.floor(w), k = w - i; P.set(pt[i][0] * (1 - k) + pt[i + 1][0] * k, pt[i][1] * (1 - k) + pt[i + 1][1] * k, -20 - u * 6); }; f.boy = 110; R.kuyruk.kur(f, u => uclu(u, 7 + 9 * Math.sin(Math.min(1, u * 1.250) * Math.PI * .6), .17)); }
    R.simit.visible = p.ring; if (R.pelerin) { R.pelerin.rotation.x = .1 + t * (.38 - p.hip * .02); } R.simit.position.set(H.x, H.y + 5, 0); R.karpuz.visible = !!p.tut; R.karpuz.position.set(C.x, C.y - 15, 40);
  }
  const bellek = new Map(); let secili = null, w0 = 0, h0 = 0, enW = 0, enH = 0, bakis = 0;
  const sec = R => { if (secili && secili !== R) secili.kok.visible = false; if (R) R.kok.visible = true; secili = R; };
  // Çizim yüzeyi gereken kadar büyük tutulur: her karede bütünü oyunun tuvaline taşınır, fazlası telefonu yorar. İki saniye boyunca küçüğü yettiyse küçülür
  function yuzey(w, h) {
    enW = Math.max(enW, w); enH = Math.max(enH, h); const t = performance.now(), yuvarla = v => Math.ceil(v / 64) * 64; let W = w0, H = h0;
    if (t - bakis > 2000) { if (enW * enH < w0 * h0 * .6) { W = yuvarla(enW); H = yuvarla(enH); } bakis = t; enW = w; enH = h; }
    if (w > W) W = yuvarla(w * 1.2); if (h > H) H = yuvarla(h * 1.2); if (W !== w0 || H !== h0) { w0 = W; h0 = H; ren.setSize(w0, h0, false); ren.setScissorTest(true); }
    ren.setViewport(0, 0, w, h); ren.setScissor(0, 0, w, h);
  }
  function karakter(A) { const k = A.kedi ? 'kedi' : JSON.stringify(A); let R = bellek.get(k); if (!R) { if (bellek.size > 12) { const e = [...bellek.keys()].find(x => x !== 'kedi'); const E = bellek.get(e).kok; sahne.remove(E); E.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); }); bellek.delete(e); } R = iskelet(A); sahne.add(R.kok); ren.compile(sahne, kam); R.kok.visible = false; bellek.set(k, R); /* simit ve karpuz da şimdiden hazırlanır, oyunun ortasında takılma olmaz */ } return R; }
  const KEDI = { kedi: true, ust: '#e02a2f', amblem: 'pati' };
  return {
    hazir, amblem, isit, bilgi: ren.info.render, gozler: cocuk.GOZ,
    kalite(k) { // gölge kapatılmaz, boş çizilip bırakılır: kapatmak bütün malzemeleri yeniden derletir
      kal = k; for (const R of bellek.values()) R.kok.traverse(o => { if (o.userData.tuy) o.userData.tuy.instanceCount = KAT_SAY[k]; });
      ren.shadowMap.autoUpdate = k < 1; if (k) { sec(null); ren.shadowMap.needsUpdate = true; ren.render(sahne, kam); }
    },
    // Karakterleri tek seferde çizer. L: [duruş, avatar, yer], yer: karakterin duracağı yerdeki g.getTransform(). Hepsi aynı yüzeye çizilir, tuvale bir kez taşınır:
    // bu taşıma telefonda karenin en pahalı işi (iPhone her seferinde ekran kartını bekler)
    ciz(g, L) {
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, o = 0; for (const [, , m] of L) { o = Math.max(o, Math.hypot(m.a, m.b)); for (const [x, y] of [[-PX, -UST], [PX, -UST], [-PX, ALT], [PX, ALT]]) { const u = m.a * x + m.c * y + m.e, v = m.b * x + m.d * y + m.f; x0 = Math.min(x0, u); x1 = Math.max(x1, u); y0 = Math.min(y0, v); y1 = Math.max(y1, v); } }
      x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(g.canvas.width, Math.ceil(x1)); y1 = Math.min(g.canvas.height, Math.ceil(y1)); const bw = x1 - x0, bh = y1 - y0; if (!(bw > 0 && bh > 0)) return; // ekranda görünen kısım
      const q = Math.min(1, (kal > 1 ? 380 : 1300) / (EN * o)), w = Math.max(1, Math.round(bw * q)), h = Math.max(1, Math.round(bh * q)); L = L.map(([poz, A, m]) => [karakter(A || KEDI), { ...DURUS, ...poz }, !A, m]); yuzey(w, h); ren.clear();
      L.forEach(([R, p, kedi, m], i) => {
        if (i) ren.clearDepth(); sec(R); uygula(R, p, kedi);
        kam.projectionMatrix.set(2 * m.a / bw, -2 * m.c / bw, 0, 2 * (m.e - x0) / bw - 1, -2 * m.b / bh, 2 * m.d / bh, 0, 1 - 2 * (m.f - y0) / bh, 0, 0, -2 / 899, -901 / 899, 0, 0, 0, 1); kam.projectionMatrixInverse.copy(kam.projectionMatrix).invert(); ren.render(sahne, kam);
      });
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(ren.domElement, 0, h0 - h, w, h, x0, y0, bw, bh); g.restore();
    },
    // Bir süsü tek başına, 100'lük karenin ortasına çizer
    susCiz(g, id) {
      const k = cocuk.susTek(id), kap = new T.Group(); kap.add(k); if (id === 'pelerin') k.rotation.y = -.35; k.updateMatrixWorld(true); const b = new T.Box3().setFromObject(k), o = b.getCenter(new T.Vector3()), s = b.getSize(new T.Vector3()), c = 150 / Math.max(s.x, s.y); k.position.sub(o); kap.scale.setScalar(c); kap.position.set(0, 114, 0); sahne.add(kap);
      const w = 600, h = Math.round(w * BOY / EN); yuzey(w, h); sec(null); kam.updateProjectionMatrix(); ren.clear(); ren.render(sahne, kam); const e = w / EN; g.drawImage(ren.domElement, (PX - 85) * e, h0 - h + (UST - 114 - 85) * e, 170 * e, 170 * e, -50, -50, 100, 100);
      sahne.remove(kap); kap.traverse(o => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose?.(); });
    }, tuval: ren.domElement
  };
})();
// WebGL yoksa düz çizime döner. karakterlerCiz: birden çok karakter, L'deki sırayla (bkz. Uc.ciz)
function karakterlerCiz(g, L) { if (Uc) Uc.ciz(g, L); else for (const [poz, , m] of L) { g.save(); g.setTransform(m); zipmirCiz(g, poz); g.restore(); } }
function karakterCiz(g, poz, avatar) { karakterlerCiz(g, [[poz, avatar, g.getTransform()]]); }
const AVATAR0 = { ten: '#f6c49c', goz: 'kahve', model: 'topuz', sac: '#5a3322', ust: '#fff4df', amblem: 'cicek', alt: '#e8607a', altTur: 'sort', ayak: '#ffffff', aks: 'yok' };
