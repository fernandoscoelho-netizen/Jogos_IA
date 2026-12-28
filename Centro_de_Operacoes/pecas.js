'use strict';
// Peças de pormenor da estação: asas solares, radiadores, braço robótico e equipamento exterior.
// Cada peça junta a geometria por material, para se desenhar com poucas chamadas à placa gráfica.
const Pecas = (T, mat) => {
const ac = (a = 1, b = 0) => b + Math.random() * (a - b), V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), PI = Math.PI;

/* ---------- Texturas ---------- */
const folha = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d', { willReadFrequently: true }), w, h); return c; };
const textura = (c, cor = true) => { const x = new T.CanvasTexture(c); if (cor) x.colorSpace = T.SRGBColorSpace; x.wrapS = x.wrapT = T.RepeatWrapping; x.anisotropy = 8; return x; };
// Mapa de normais a partir de alturas (0 a 1), com as margens ligadas para poder repetir.
function relevo(w, h, alt, forca) {
  return textura(folha(w, h, c => { const im = c.createImageData(w, h), d = im.data; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const nx = (alt[y * w + (x + w - 1) % w] - alt[y * w + (x + 1) % w]) * forca, ny = (alt[((y + 1) % h) * w + x] - alt[((y + h - 1) % h) * w + x]) * forca, l = 1 / Math.hypot(nx, ny, 1), i = (y * w + x) * 4; d[i] = (nx * l * .5 + .5) * 255; d[i + 1] = (ny * l * .5 + .5) * 255; d[i + 2] = (l * .5 + .5) * 255; d[i + 3] = 255; } c.putImageData(im, 0, 0); }), false);
}
const alturas = c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, a = new Float32Array(c.width * c.height); for (let i = 0; i < a.length; i++) a[i] = d[i * 4] / 255; return a; };
// Vincos: planos dobrados ao acaso, como película amarrotada. Repete sem costura porque as frequências são inteiras.
function vincos(n, quantos, fmax) {
  const a = new Float32Array(n * n), on = []; for (let k = 0; k < quantos; k++) { let u = 0, v = 0; while (!u && !v) { u = Math.round(ac(fmax, -fmax)); v = Math.round(ac(fmax, -fmax)); } on.push([u, v, ac(), 1 / Math.hypot(u, v), Math.round(ac(3, -3)), ac(6.28)]); }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let s = 0; const X = x / n, Y = y / n; for (const [u, v, f, p, w, g] of on) { const t = u * X + v * Y + f + .07 * Math.sin(6.2832 * (w * X + Y) + g); s += Math.abs((t - Math.floor(t)) * 2 - 1) * p; } a[y * n + x] = s / quantos; }
  return a;
}
// Célula solar: 12 x 20 células por repetição, cada uma com a sua cor e uma inclinação mínima, que dá os reflexos soltos.
const CX = 12, CY = 20, LX = 516, LY = 1020, PX = LX / CX, PY = LY / CY;
const cadaCelula = f => { for (let j = 0; j < CY; j++) for (let i = 0; i < CX; i++) f(i * PX, j * PY, i, j); };
const canto = (c, x, y, m, k) => { const a = x + m, b = y + m, d = x + PX - m, e = y + PY - m; c.beginPath(); c.moveTo(a + k, b); c.lineTo(d - k, b); c.lineTo(d, b + k); c.lineTo(d, e - k); c.lineTo(d - k, e); c.lineTo(a + k, e); c.lineTo(a, e - k); c.lineTo(a, b + k); c.closePath(); };
const celFrente = textura(folha(LX, LY, (c, w, h) => {
  c.fillStyle = '#6d5638'; c.fillRect(0, 0, w, h);
  cadaCelula((x, y) => { const v = ac(1, .0), g = c.createLinearGradient(x, y, x + PX, y + PY); g.addColorStop(0, `rgb(${14 + v * 9},${22 + v * 13},${50 + v * 26})`); g.addColorStop(1, `rgb(${9 + v * 9},${15 + v * 11},${38 + v * 22})`); c.fillStyle = g; canto(c, x, y, 1.6, 5); c.fill();
    c.strokeStyle = 'rgba(150,165,190,.17)'; c.lineWidth = .6; for (let k = 5; k < PY - 3; k += 4) { c.beginPath(); c.moveTo(x + 3, y + k); c.lineTo(x + PX - 3, y + k); c.stroke(); }
    c.fillStyle = 'rgba(190,200,212,.55)'; c.fillRect(x + PX * .3, y + 2.5, 1.3, PY - 5); c.fillRect(x + PX * .68, y + 2.5, 1.3, PY - 5); });
  c.fillStyle = '#9b8a6c'; for (const y of [0, h / 2]) c.fillRect(0, y - 1.5, w, 3); c.fillStyle = '#b8bab8'; c.fillRect(0, 0, 3, h); c.fillRect(w - 3, 0, 3, h);
}));
const celBrilho = textura(folha(LX / 2, LY / 2, (c, w, h) => { c.scale(.5, .5); c.fillStyle = 'rgb(0,190,40)'; c.fillRect(0, 0, w * 2, h * 2); cadaCelula((x, y) => { c.fillStyle = `rgb(0,${ac(82, 50)},150)`; canto(c, x, y, 1.6, 5); c.fill(); }); }), false);
const celNormal = textura(folha(LX / 2, LY / 2, (c, w, h) => { c.scale(.5, .5); c.fillStyle = 'rgb(128,128,255)'; c.fillRect(0, 0, w * 2, h * 2); cadaCelula((x, y) => { c.fillStyle = `rgb(${128 + ac(2.2, -2.2)},${128 + ac(2.2, -2.2)},254)`; canto(c, x, y, 1.6, 5); c.fill(); }); }), false);
const celVerso = textura(folha(LX / 2, LY / 2, (c, w, h) => { c.scale(.5, .5); w *= 2; h *= 2; c.fillStyle = '#9a713c'; c.fillRect(0, 0, w, h); cadaCelula((x, y) => { c.fillStyle = `rgba(${ac() > .5 ? '60,38,16' : '190,140,80'},${ac(.2, .06)})`; canto(c, x, y, 3, 5); c.fill(); }); c.fillStyle = 'rgba(205,200,186,.85)'; for (const x of [6, w - 24]) c.fillRect(x, 0, 18, h); c.fillStyle = 'rgba(60,40,20,.7)'; for (const y of [0, h / 2]) c.fillRect(0, y - 3, w, 6); }));
// Película térmica amarrotada
const pelN = relevo(256, 256, vincos(256, 26, 7), 46);
// Manta de tecido branco: gomos entre costuras, com pregas
const mantaA = (() => { const a = vincos(256, 14, 6); for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const k = (y % 128) / 128, s = Math.min(k, 1 - k), g = Math.min(1, s * 9), l = (x % 128) / 128, q = Math.min(1, Math.min(l, 1 - l) * 14); a[y * 256 + x] = a[y * 256 + x] * .55 + .3 * Math.sqrt(g) + .1 * Math.sqrt(q); } return a; })();
const mantaN = relevo(256, 256, mantaA, 14);
const manta = textura(folha(256, 256, (c, w, h) => { c.fillStyle = '#e3e2db'; c.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { c.fillStyle = `rgba(${ac() > .6 ? '120,104,78' : '255,255,255'},${ac(.07)})`; c.beginPath(); c.ellipse(ac(w), ac(h), ac(50, 6), ac(22, 3), ac(3), 0, 7); c.fill(); } c.strokeStyle = 'rgba(70,70,66,.55)'; c.lineWidth = 1.6; for (const y of [1, 129]) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } c.setLineDash([4, 4]); c.strokeStyle = 'rgba(70,70,66,.5)'; c.lineWidth = 1; for (const y of [7, 122, 135, 250]) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } c.setLineDash([]); c.fillStyle = 'rgba(60,62,64,.8)'; for (let x = 16; x < w; x += 32) for (const y of [15, 143]) { c.beginPath(); c.arc(x, y, 2, 0, 7); c.fill(); } }));
// Metal maquinado: placas, rebites e riscos
const metalH = folha(256, 256, (c, w, h) => { c.fillStyle = '#888'; c.fillRect(0, 0, w, h); const cx = [[4, 4, 120, 76], [132, 4, 120, 76], [4, 88, 76, 160], [88, 88, 164, 72], [88, 168, 80, 80], [176, 168, 76, 80]]; for (const [x, y, a, b] of cx) { const v = Math.round(ac(190, 150)); c.fillStyle = '#444'; c.fillRect(x - 1, y - 1, a + 2, b + 2); c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(x + 1, y + 1, a - 2, b - 2); c.fillStyle = '#fff'; for (const X of [x + 7, x + a - 7]) for (const Y of [y + 7, y + b - 7, y + b / 2]) { c.beginPath(); c.arc(X, Y, 2.4, 0, 7); c.fill(); } } });
const metalN = relevo(256, 256, alturas(metalH), 2.4);
const metal = textura(folha(256, 256, (c, w, h) => { c.fillStyle = '#d3d5d3'; c.fillRect(0, 0, w, h); c.globalAlpha = .28; c.drawImage(metalH, 0, 0); c.globalAlpha = 1; for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(${ac() > .5 ? '255,255,255' : '40,42,44'},${ac(.12)})`; c.fillRect(ac(w), ac(h), ac(46, 4), .8); } }));
// Face de unidade eletrónica: tampa, alhetas, etiquetas e aviso
const faceH = folha(512, 256, (c, w, h) => { c.fillStyle = '#777'; c.fillRect(0, 0, w, h); c.fillStyle = '#b5b5b5'; c.fillRect(12, 12, w - 24, h - 24); c.fillStyle = '#8c8c8c'; c.fillRect(34, 40, 210, 176); for (let x = 42; x < 238; x += 12) { c.fillStyle = '#eee'; c.fillRect(x, 48, 5, 160); } c.fillStyle = '#d6d6d6'; c.fillRect(270, 40, 206, 104); c.fillStyle = '#909090'; c.fillRect(270, 160, 90, 56); c.fillStyle = '#fff'; for (let x = 22; x < w; x += 52) for (const y of [22, h - 22]) { c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill(); } });
const faceN = relevo(512, 256, alturas(faceH), 3);
const face = textura(folha(512, 256, (c, w, h) => { c.fillStyle = '#dedfda'; c.fillRect(0, 0, w, h); c.globalAlpha = .22; c.drawImage(faceH, 0, 0); c.globalAlpha = 1; c.fillStyle = 'rgba(35,38,40,.5)'; for (let x = 47; x < 238; x += 12) c.fillRect(x, 48, 7, 160); c.strokeStyle = 'rgba(30,32,34,.75)'; c.lineWidth = 2; c.strokeRect(12, 12, w - 24, h - 24); c.strokeRect(270, 40, 206, 104); c.fillStyle = '#26292b'; c.fillRect(282, 54, 88, 7); c.fillRect(282, 66, 60, 5); c.fillRect(282, 76, 72, 5); for (let i = 0; i < 16; i++) c.fillRect(400 + i * 4, 54, ac(3, 1), 26); c.save(); c.beginPath(); c.rect(282, 118, 180, 14); c.clip(); c.fillStyle = '#d9a91c'; c.fillRect(282, 118, 180, 14); c.fillStyle = '#1b1c1d'; for (let x = 270; x < 480; x += 20) { c.beginPath(); c.moveTo(x, 134); c.lineTo(x + 10, 134); c.lineTo(x + 24, 116); c.lineTo(x + 14, 116); c.fill(); } c.restore(); c.fillStyle = '#17191a'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(388 + i * 32, 188, 11, 0, 7); c.fill(); } for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(90,80,62,${ac(.08)})`; c.fillRect(ac(w), ac(h), ac(60, 5), ac(14, 2)); } }));
// Radiador: canais de amoníaco por baixo da tinta branca
const radN = relevo(128, 128, (() => { const a = new Float32Array(16384); for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) a[y * 128 + x] = Math.pow(Math.max(0, Math.cos((x % 16 / 16 - .5) * 6.2832)), 3) * .5 + (y < 3 || y > 124 ? -.6 : 0); return a; })(), 1.6);
const rad = textura(folha(256, 256, (c, w, h) => { c.fillStyle = '#e6e7e3'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 32) { c.fillStyle = 'rgba(70,80,86,.13)'; c.fillRect(x, 0, 5, h); } for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(${ac() > .5 ? '140,120,84' : '80,90,96'},${ac(.09)})`; c.fillRect(ac(w), ac(h), ac(12, 3), ac(110, 16)); } c.fillStyle = 'rgba(50,54,56,.7)'; c.fillRect(0, 0, w, 4); c.fillRect(0, h - 4, w, 4); }));

/* ---------- Materiais ---------- */
const M = {
  cel: p => mat(p, { map: celFrente, roughnessMap: celBrilho, metalnessMap: celBrilho, normalMap: celNormal, roughness: 1, metalness: 1 }),
  verso: p => mat(p, { map: celVerso, roughness: .55, metalness: .25, side: T.BackSide }),
  metal: p => mat(p, { map: metal, normalMap: metalN, roughness: .42, metalness: .6 }),
  escuro: p => mat(p, { color: '#3b4043', map: metal, normalMap: metalN, roughness: .45, metalness: .6 }),
  haste: p => mat(p, { color: '#c3c6c4', roughness: .36, metalness: .75 }),
  manta: p => mat(p, { map: manta, normalMap: mantaN, roughness: .82, metalness: 0 }),
  ouro: p => mat(p, { color: '#c8954a', normalMap: pelN, normalScale: new T.Vector2(1, 1), roughness: .34, metalness: .88 }),
  prata: p => mat(p, { color: '#c9ccce', normalMap: pelN, normalScale: new T.Vector2(.8, .8), roughness: .33, metalness: .85 }),
  face: p => mat(p, { map: face, normalMap: faceN, roughness: .5, metalness: .2 }),
  branco: p => mat(p, { color: '#e2e3de', roughness: .5, metalness: .12 }),
  amarelo: p => mat(p, { color: '#c99a2a', roughness: .5, metalness: .3 }),
  vidro: p => mat(p, { color: '#07090c', roughness: .06, metalness: .4 })
};

/* ---------- Montagem ---------- */
const uv = (g, u, v) => { const a = g.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * u, a.getY(i) * v); return g; };
class Conjunto {
  constructor(g) { this.g = g; this.l = new Map(); }
  por(m, geo, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { geo.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x, y, z); if (!this.l.has(m)) this.l.set(m, []); this.l.get(m).push(geo.index ? geo.toNonIndexed() : geo); return this; }
  // Barra entre dois pontos
  barra(m, a, b, r, n = 6) { const d = b.clone().sub(a), l = d.length(), g = uv(new T.CylinderGeometry(r, r, l, n, 1, n < 7), 1, l); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); return this.por(m, g, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); }
  tubo(m, pts, r, n = 24) { return this.por(m, new T.TubeGeometry(new T.CatmullRomCurve3(pts), n, r, 6)); }
  // Corrimão de astronauta: barra afastada da superfície por dois pés
  pega(m, x, y, z, l, eixo = 'x') { const e = eixo === 'x' ? V(l / 2, 0, 0) : V(0, l / 2, 0), c = V(x, y, z + .16); this.barra(m, c.clone().sub(e), c.clone().add(e), .035); for (const s of [-.92, .92]) { const q = c.clone().addScaledVector(e, s); this.barra(m, q, V(q.x, q.y, z), .03); } return this; }
  // Acrescenta outro conjunto rodado à volta do eixo Y
  rodado(o, a) { for (const [m, gs] of o.l) for (const g of gs) this.por(m, g, 0, 0, 0, 0, a); return this; }
  fim() { for (const [m, gs] of this.l) { const n = gs.reduce((s, g) => s + g.attributes.position.count, 0), geo = new T.BufferGeometry(); for (const [k, t] of [['position', 3], ['normal', 3], ['uv', 2]]) { const a = new Float32Array(n * t); let o = 0; for (const g of gs) { a.set(g.attributes[k].array, o); o += g.attributes[k].array.length; } geo.setAttribute(k, new T.BufferAttribute(a, t)); } gs.forEach(g => g.dispose()); const o = new T.Mesh(geo, m); o.castShadow = o.receiveShadow = true; this.g.add(o); } return this; }
}
const cil = (r, h, n = 32, r2 = r) => uv(new T.CylinderGeometry(r, r2, h, n), Math.max(1, Math.round(r * 5)), Math.max(.3, h * .8));
// Caixa de arestas redondas; com "mole" as faces abaúlam e ondulam como película esticada.
function caixa(w, h, d, r = .06, mole = 0) {
  const n = mole ? 14 : 3, g = new T.BoxGeometry(w, h, d, n, n, n), p = g.attributes.position, q = g.attributes.normal, a = V(), b = V(), N = V(), f = ac(9);
  for (let i = 0; i < p.count; i++) { a.fromBufferAttribute(p, i); if (!mole) { const s = (v, k) => { const u = v / k * n; return Math.abs(u) > n / 2 - 1.01 && Math.abs(u) < n / 2 - .5 ? Math.sign(u) * (k / 2 - r) : v; }; a.set(s(a.x, w), s(a.y, h), s(a.z, d)); }
    b.set(Math.max(-w / 2 + r, Math.min(w / 2 - r, a.x)), Math.max(-h / 2 + r, Math.min(h / 2 - r, a.y)), Math.max(-d / 2 + r, Math.min(d / 2 - r, a.z))); N.copy(a).sub(b); if (N.lengthSq() < 1e-9) N.fromBufferAttribute(q, i); N.normalize();
    const e = mole ? mole * (Math.cos(a.x / w * PI) * Math.cos(a.y / h * PI) + Math.cos(a.y / h * PI) * Math.cos(a.z / d * PI) + Math.cos(a.x / w * PI) * Math.cos(a.z / d * PI) - .4 + .35 * Math.sin(a.x * 5 + f) * Math.sin(a.y * 6 + a.z * 5 + f)) : 0;
    a.copy(b).addScaledVector(N, r + e); p.setXYZ(i, a.x, a.y, a.z); q.setXYZ(i, N.x, N.y, N.z); }
  if (mole) g.computeVertexNormals(); return g;
}

/* ---------- Asa solar ---------- */
// Manta dobrável: uma dobra por painel, funda quando a asa está recolhida e quase plana quando está esticada.
function mantaSolar(larg, alt, dobras, rep) {
  const g = new T.PlaneGeometry(larg, alt, 4, dobras * 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const l = Math.floor(i / 5); p.setZ(i, (l % 2 ? .028 : -.028) + .05 * Math.cos(p.getX(i) / larg * PI)); } g.computeVertexNormals(); return uv(g, 1, rep);
}
function asa(p) {
  const cel = M.cel(p), ver = M.verso(p), met = M.metal(p), esc = M.escuro(p), has = M.haste(p), our = M.ouro(p); p.asa = [];
  const c = new Conjunto(p.g); // Junta rotativa
  c.por(met, cil(1.55, 1.5, 40), 0, 0, 0, 0, 0, PI / 2); for (const x of [-.85, .85]) c.por(esc, cil(1.74, .2, 40), x, 0, 0, 0, 0, PI / 2); for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2; c.por(has, caixa(1.5, .1, .16, .02), 0, Math.cos(a) * 1.6, Math.sin(a) * 1.6, -a + PI / 2); }
  c.por(met, cil(.62, 4.1, 28)); c.por(our, caixa(1.1, .8, .7, .06, .03), 0, 1.5, 1.05); c.por(met, caixa(1, .7, .6), 0, -1.5, 1.05); c.fim();
  for (const d of [1, -1]) {
    const a = new T.Group(); a.position.y = d * 2.2; p.g.add(a); p.asa.push(a); const k = new Conjunto(a);
    for (const s of [-1, 1]) { k.por(cel, mantaSolar(3.06, 19.7, 32, 4), s * 1.98, d * 10.45, 0); k.por(ver, mantaSolar(3.06, 19.7, 32, 4), s * 1.98, d * 10.45, -.012);
      k.por(met, uv(caixa(3.2, .34, .56, .05), 3, 1), s * 1.98, d * .22, 0); k.por(met, uv(caixa(3.2, .16, .34, .04), 3, 1), s * 1.98, d * 20.5, 0);
      for (const x of [.3, 1.98, 3.62]) k.barra(has, V(s * x, d * .4, .16), V(s * x, d * 20.4, .16), .014, 4); // cabos de tensão
      k.barra(has, V(0, d * .1, .1), V(s * 3.3, d * .1, .3), .07); k.barra(has, V(0, d * 20.75, 0), V(s * 3.5, d * 20.55, 0), .06); }
    // Mastro articulado em treliça
    const q = [V(.23, 0, .1), V(-.23, 0, .1), V(0, 0, -.3)], em = (v, y) => V(v.x, d * y, v.z); for (let y = .2, i = 0; i < 24; i++, y += .85) for (let j = 0; j < 3; j++) { const u = q[j], v = q[(j + 1) % 3]; if (!i) k.barra(has, em(u, .2), em(u, 20.6), .038, 6); k.barra(has, em(u, y), em(v, y), .024, 4); k.barra(has, em(u, y), em(v, y + .85), .014, 4); }
    k.por(met, cil(.46, 1.1, 24), 0, d * .1, 0); k.por(esc, cil(.34, .25, 20), 0, d * 20.75, 0); k.fim();
  }
}
// Painéis pequenos do módulo de serviço
function painelPequeno(p) {
  const cel = M.cel(p), ver = M.verso(p), has = M.haste(p), met = M.metal(p), c = new Conjunto(p.g);
  for (const d of [-1, 1]) { for (let i = 0; i < 3; i++) { const x = d * (3.6 + i * 2.35); c.por(cel, uv(new T.PlaneGeometry(2.24, 2.1), .75, .5), x, 0, .05); c.por(ver, uv(new T.PlaneGeometry(2.24, 2.1), .75, .5), x, 0, -.05); for (const y of [-1.08, 1.08]) c.por(has, caixa(2.3, .08, .13, .02), x, y, 0); for (const s of [-1.14, 1.14]) c.por(has, caixa(.07, 2.2, .13, .02), x + s, 0, 0); } c.barra(has, V(d * 1.6, 0, 0), V(d * 2.5, .8, 0), .06); c.barra(has, V(d * 1.6, 0, 0), V(d * 2.5, -.8, 0), .06); c.por(met, cil(.24, .5, 18), d * 1.9, 0, 0, 0, 0, PI / 2); } c.fim();
}
function radiador(p) {
  const m = mat(p, { map: rad, normalMap: radN, roughness: .36, metalness: .1 }), h = M.haste(p), e = M.escuro(p), a = new T.Group(); p.g.add(a); p.asa = [a]; const c = new Conjunto(a);
  for (let k = 0; k < 6; k++) { const y = -1.2 - k * 2.05; for (const s of [-1, 1]) c.por(m, uv(caixa(1.86, 1.93, .11, .03), 1, 1), s * .95, y, 0); c.barra(h, V(-1.95, y + 1.02, 0), V(1.95, y + 1.02, 0), .055, 8); for (const x of [-1.93, 0, 1.93]) c.por(e, caixa(.16, .26, .24, .03), x, y + 1.02, 0); c.tubo(h, [V(-2.02, y + .9, 0), V(-2.05, y + .5, .03), V(-2.05, y - .5, .03), V(-2.02, y - .95, 0)], .03, 8); }
  c.por(e, caixa(2.2, .4, .7), 0, .05, 0); c.fim();
}

/* ---------- Braço robótico ---------- */
function braco(p) {
  const tec = M.manta(p), esc = M.escuro(p), met = M.metal(p), has = M.haste(p), ama = M.amarelo(p), vid = M.vidro(p), pra = M.prata(p);
  const base = new Conjunto(p.g); // Carro sobre a treliça e ombro
  base.por(met, uv(caixa(2.5, .22, 2.3, .04), 2, 2), 0, -.02, -.9); for (const x of [-1.05, 1.05]) for (const z of [-1.95, .15]) base.por(esc, caixa(.3, .34, .34, .05), x, -.18, z); base.por(esc, cil(.78, .22, 36), 0, .2, 0); for (let i = 0; i < 12; i++) base.por(has, cil(.05, .07, 8), Math.cos(i * PI / 6) * .68, .34, Math.sin(i * PI / 6) * .68);
  base.pega(ama, 0, .02, .28, 1.5); base.por(pra, caixa(.8, .45, .55, .06, .025), -.7, .3, -1.45); base.fim();
  // Motor de junta: corpo escuro, tampas claras e anel de parafusos
  const junta = (c, x, y, z, r, l, rx = 0, rz = 0) => { const e = V(0, 1, 0).applyEuler(new T.Euler(rx, 0, rz)); c.por(tec, uv(new T.CylinderGeometry(r, r, l * .62, 32), 2, .5), x, y, z, rx, 0, rz); for (const s of [-1, 1]) { const o = V(x, y, z).addScaledVector(e, s * l * .37); c.por(esc, cil(r * 1.07, l * .13, 32), o.x, o.y, o.z, rx, 0, rz); const t = V(x, y, z).addScaledVector(e, s * l * .47); c.por(met, cil(s > 0 ? r * .72 : r * .9, l * .09, 32, s > 0 ? r * .9 : r * .72), t.x, t.y, t.z, rx, 0, rz); } };
  // Lança: tubo vestido de manta térmica, com braçadeiras, cabos e corrimãos
  const lanca = (c, l, z) => { const y0 = .55, y1 = l - .55, m = (y0 + y1) / 2, c0 = y1 - y0; const g = uv(new T.CylinderGeometry(.33, .33, c0, 28, Math.round(c0 * 5)), 2, c0 / 1.7), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const Y = q.getY(i), A = Math.atan2(q.getZ(i), q.getX(i)), f = 1 + .035 * Math.sin(A * 3 + Y * 2.1) * Math.sin(Y * 5.3) + .02 * Math.sin(A * 5 - Y * 7); q.setX(i, q.getX(i) * f); q.setZ(i, q.getZ(i) * f); } g.computeVertexNormals(); c.por(tec, g, 0, m, z);
    for (const y of [y0, y1]) { c.por(esc, cil(.39, .3, 28), 0, y, z); c.por(met, cil(.43, .07, 28), 0, y + (y < m ? .19 : -.19), z); } for (let y = y0 + 1.5; y < y1 - .6; y += 1.7) c.por(has, cil(.352, .055, 28), 0, y, z);
    for (const s of [-.07, .07]) c.tubo(esc, [V(.3, y0, z + s), V(.42, y0 + .5, z + s), V(.37, m, z + s * 1.4), V(.42, y1 - .5, z + s), V(.3, y1, z + s)], .035, 20); const h = new Conjunto(null); h.pega(ama, 0, y0 + 1.2, z + .3, .9, 'y').pega(ama, 0, y1 - 1.2, z + .3, .9, 'y'); for (const x of h.l.get(ama)) c.por(ama, x); };
  const camara = (c, x, y, z, ry) => { const u = V(Math.sin(ry), 0, Math.cos(ry)); c.por(tec, uv(caixa(.3, .3, .46, .04), .5, .5), x, y, z, 0, ry); c.por(esc, cil(.11, .16, 18), x + u.x * .28, y, z + u.z * .28, PI / 2, ry); c.por(vid, cil(.085, .02, 18), x + u.x * .365, y, z + u.z * .365, PI / 2, ry); };
  const a = new T.Group(), b = new T.Group(), c = new T.Group(), d = new T.Group(); p.g.add(a); a.add(b); b.add(c); c.add(d); b.position.set(0, 7.5, 0); c.position.set(0, 7, 0); d.position.set(0, 1.6, 0);
  let k = new Conjunto(a); junta(k, 0, .05, 0, .5, .8); junta(k, 0, .1, .35, .46, 1.7, PI / 2); lanca(k, 7.5, .62); junta(k, 0, 7.5, .3, .44, 1.7, PI / 2); camara(k, -.42, 6.5, .62, -.5); k.fim();
  k = new Conjunto(b); lanca(k, 7, -.12); camara(k, -.42, 1.1, -.12, -.6); k.fim();
  k = new Conjunto(c); junta(k, 0, 0, .1, .42, 1.35, PI / 2); junta(k, 0, .75, .1, .36, .95, 0, 0); junta(k, .1, 1.35, .1, .34, 1.1, 0, PI / 2); k.fim();
  // Mão: cilindro de captura com três laços e quatro engates
  k = new Conjunto(d); k.por(tec, uv(new T.CylinderGeometry(.42, .36, .95, 32), 2, 1), 0, .15, .1); k.por(esc, cil(.47, .2, 32), 0, .72, .1); k.por(has, new T.TorusGeometry(.42, .045, 10, 40), 0, .84, .1, PI / 2); k.por(vid, cil(.36, .02, 32), 0, .825, .1); for (let i = 0; i < 4; i++) { const t = i * PI / 2 + .4; k.por(met, caixa(.17, .4, .13, .03), Math.sin(t) * .53, .76, .1 + Math.cos(t) * .53, 0, t); } for (let i = 0; i < 3; i++) { const t = i * 2.094, u = t + 2.094; k.barra(has, V(Math.sin(t) * .36, .85, .1 + Math.cos(t) * .36), V(Math.sin(u) * .36, .85, .1 + Math.cos(u) * .36), .012, 4); } camara(k, -.42, .35, .1, -PI / 2); k.fim();
  return [a, b, c];
}

/* ---------- Equipamento exterior ---------- */
function equipamento(est, sitios) {
  const met = M.metal(null), esc = M.escuro(null), has = M.haste(null), our = M.ouro(null), pra = M.prata(null), fac = M.face(null), bra = M.branco(null), ama = M.amarelo(null), tec = M.manta(null), c = new Conjunto(est);
  const suporte = (x, w) => { c.por(met, uv(caixa(w, .1, 1.9, .02), 2, 1.5), x, 1.5, 0); for (const s of [-1, 1]) for (const z of [-.95, .95]) { c.por(esc, caixa(.2, .3, .26, .03), x + s * (w / 2 - .25), 1.38, z); } };
  const tipos = {
    // Unidade embrulhada em película dourada, com fitas e uma tampa de acesso
    pelicula(x, m) { suporte(x, 2.6); c.por(m, uv(caixa(2.1, 1.02, 1.42, .12, .05), 1.6, 1), x, 2.1, 0); for (const s of [-.62, .62]) { c.por(tec, uv(caixa(.1, 1.16, 1.58, .04), .3, 1), x + s, 2.1, 0); } c.por(fac, caixa(.62, .42, .06, .02), x, 2.12, .78); c.pega(ama, x, 1.72, .76, .8); c.tubo(esc, [V(x + 1, 1.8, .3), V(x + 1.35, 1.75, .4), V(x + 1.4, 1.5, .6), V(x + 1.3, 1.2, 1.05)], .05); c.tubo(esc, [V(x + 1, 1.95, .1), V(x + 1.42, 1.9, .25), V(x + 1.5, 1.5, .5), V(x + 1.4, 1.2, 1.05)], .04); },
    // Bateria: caixa branca com alhetas, etiquetas e corrimãos
    bateria(x) { suporte(x, 2.7); for (const s of [-1, 1]) { const X = x + s * .66; c.por(bra, caixa(1.22, .92, 1.5, .05), X, 2.04, 0); for (const z of [1, -1]) c.por(fac, new T.PlaneGeometry(1.14, .84), X, 2.04, z * .756, 0, z < 0 ? PI : 0); c.por(fac, new T.PlaneGeometry(1.14, 1.42), X, 2.506, 0, -PI / 2); c.pega(ama, X, 1.72, .76, .7); c.por(esc, cil(.13, .22, 16), X, 2.58, .3); c.por(has, cil(.17, .05, 16), X, 2.53, .3); } c.por(pra, uv(caixa(.12, .8, 1.3, .03, .01), .3, 1), x, 2.02, 0); },
    // Depósitos de azoto em berço
    tanques(x) { suporte(x, 2.8); for (const z of [-.5, .5]) { const g = uv(new T.CapsuleGeometry(.43, 1.5, 12, 28), 3, 2); c.por(z > 0 ? pra : our, g, x, 2.04, z, 0, 0, PI / 2); for (const s of [-.62, .62]) { c.por(has, new T.TorusGeometry(.455, .035, 8, 32), x + s, 2.04, z, 0, PI / 2); c.por(esc, caixa(.12, .3, .5, .02), x + s, 1.64, z); } c.por(esc, cil(.12, .2, 16), x + 1.24, 2.04, z, 0, 0, PI / 2); } c.tubo(has, [V(x + 1.3, 2.04, .5), V(x + 1.5, 2.1, .3), V(x + 1.5, 2.1, -.3), V(x + 1.3, 2.04, -.5)], .035); c.pega(ama, x, 1.62, .92, 1.4); }
  };
  sitios.forEach(([x, t]) => t === 'ouro' ? tipos.pelicula(x, our) : t === 'prata' ? tipos.pelicula(x, pra) : tipos[t](x)); c.fim();
}
// Exterior dos módulos: corrimãos, unidade eletrónica virada para fora e escotilha nas pontas
function modulo(p, cor, r, comp) {
  const has = M.haste(p), esc = M.escuro(p), met = M.metal(p), fac = M.face(p), pra = M.prata(p), ama = M.amarelo(p), c = new Conjunto(cor), l = comp * .3;
  for (const a of [.5, -.5, 2.1]) { const o = new Conjunto(null), n = Math.max(2, Math.round(l * 2 / 1.5)); for (let i = 0; i < n; i++) o.pega(i % 2 ? has : ama, 0, -l + (i + .5) * l * 2 / n, r, l * 2 / n * .86, 'y'); c.rodado(o, a); }
  { const o = new Conjunto(null), y = comp * .16, z = r + .3; o.por(met, uv(caixa(1.16, 1.3, .12, .03), 1, 1), 0, y, r + .02); o.por(pra, uv(caixa(.92, 1.06, .46, .05, .012), .8, .8), 0, y, z); o.por(fac, new T.PlaneGeometry(1, .8), 0, y, z + .245, 0, 0, PI / 2); o.pega(has, -.62, y, r, .8, 'y'); o.tubo(esc, [V(.2, y - .5, z), V(.24, y - .85, r + .2), V(.1, y - 1.2, r + .06), V(.1, y - comp * .3, r + .03)], .04, 14); o.tubo(esc, [V(.05, y - .5, z), V(.02, y - .9, r + .22), V(-.06, y - 1.25, r + .06), V(-.06, y - comp * .3, r + .03)], .03, 14); c.rodado(o, .8); }
  for (const d of [1, -1]) { const y = d * (comp / 2 + .25); c.por(met, cil(r * .36, .08, 32), 0, y, 0); c.por(esc, new T.TorusGeometry(r * .43, .06, 8, 40), 0, y, 0, PI / 2); for (let i = 0; i < 12; i++) { const t = i * PI / 6; c.por(has, caixa(.1, .1, .22, .02), Math.sin(t) * r * .43, y + d * .04, Math.cos(t) * r * .43, 0, t); } c.barra(has, V(-r * .18, y + d * .1, 0), V(r * .18, y + d * .1, 0), .04); }
  c.fim();
}
return { asa, modulo, painelPequeno, radiador, braco, equipamento, celulas: { map: celFrente, roughnessMap: celBrilho, metalnessMap: celBrilho, roughness: 1, metalness: 1 } };
};
