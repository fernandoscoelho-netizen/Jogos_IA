/* Telhados de quatro águas: cada água escorre para o seu beiral, como nas casas do Porto vistas do ar.
   Plantas em L, U ou irregulares dividem-se primeiro em corpos convexos, cada um com a sua cumeeira. */
const area = p => { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1] } return s / 2 };
/* recorta um polígono pelo semiplano a·x + b·z + c >= 0 */
export function recorta(p, a, b, c) { const o = []; for (let i = 0; i < p.length; i++) { const A = p[i], B = p[(i + 1) % p.length], u = a * A[0] + b * A[1] + c, v = a * B[0] + b * B[1] + c; if (u >= 0) o.push(A); if (u > 0 && v < 0 || u < 0 && v > 0) { const t = u / (u - v); o.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]) } } return o }
function limpa(p, t = .25) { let o = p.filter((a, i) => Math.hypot(a[0] - p[(i + 1) % p.length][0], a[1] - p[(i + 1) % p.length][1]) > .05); for (let m = 1; m && o.length > 3;) { m = 0; for (let i = 0; i < o.length; i++) { const a = o[(i + o.length - 1) % o.length], b = o[i], c = o[(i + 1) % o.length], l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1; if (Math.abs((c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0])) / l < t) { o.splice(i, 1); m = 1; break } } } return o }
/* divide pelo prolongamento de uma parede em cada canto reentrante */
export function convexos(p, nivel = 0) {
  p = limpa(p); const n = p.length; if (n < 3 || Math.abs(area(p)) < 3) return n < 3 ? [] : [p]; if (area(p) < 0) p = p.slice().reverse(); let me = null;
  if (nivel < 7) for (let i = 0; i < n; i++) { const a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], la = Math.hypot(b[0] - a[0], b[1] - a[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]), s = ((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0])) / la / lc; if (s > -.12) continue;
    for (const d of [[(b[0] - a[0]) / la, (b[1] - a[1]) / la], [(b[0] - c[0]) / lc, (b[1] - c[1]) / lc]]) { let t0 = 1e9, k = -1; for (let j = 0; j < n; j++) { if (j === i || (j + 1) % n === i) continue; const u = p[j], v = p[(j + 1) % n], ex = v[0] - u[0], ez = v[1] - u[1], D = d[0] * ez - d[1] * ex; if (Math.abs(D) < 1e-9) continue; const wx = u[0] - b[0], wz = u[1] - b[1], t = (wx * ez - wz * ex) / D, r = (wx * d[1] - wz * d[0]) / D; if (t > .02 && r >= -1e-6 && r <= 1 + 1e-6 && t < t0) { t0 = t; k = j } } if (k >= 0 && (!me || t0 < me.t)) me = { t: t0, i, k, q: [b[0] + d[0] * t0, b[1] + d[1] * t0] } } }
  if (!me) return [p]; const A = [], B = [], { i, k, q } = me; for (let j = i; ; j = (j + 1) % n) { A.push(p[j]); if (j === k) break } A.push(q); B.push(q); for (let j = (k + 1) % n; ; j = (j + 1) % n) { B.push(p[j]); if (j === i) break }
  return [...convexos(A, nivel + 1), ...convexos(B, nivel + 1)];
}
/* faces inclinadas de um corpo convexo: devolve [[x, altura, z], ...]. empena(i) trata a aresta como parede e não como beiral */
export function aguas(p, inc, max = 99, empena) {
  p = limpa(p, .1); if (area(p) < 0) p = p.slice().reverse(); const n = p.length, H = []; if (n < 3) return [];
  for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < .3 || empena?.(a, b, l)) continue; const nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l; H.push([nx, nz, -(nx * a[0] + nz * a[1])]) }
  const o = [], h = (e, q) => Math.min(max, Math.max(0, e[0] * q[0] + e[1] * q[1] + e[2]) * inc);
  H.forEach((e, i) => { let q = p; for (let j = 0; j < H.length && q.length > 2; j++) if (j !== i) { const f = H[j]; q = recorta(q, f[0] - e[0], f[1] - e[1], f[2] - e[2]) } if (q.length < 3 || Math.abs(area(q)) < .02) return; if (max < 90) { const T = max / inc, c = recorta(q, e[0], e[1], e[2] - T), b = recorta(q, -e[0], -e[1], T - e[2]); if (c.length > 2) o.push(c.map(v => [v[0], max, v[1]])); q = b; if (q.length < 3) return } o.push(q.map(v => [v[0], h(e, v), v[1]])) });
  return o;
}
export { area };
/* multiplicadores da telha: laranja vivo, gasto, castanho-avermelhado, castanho escuro, novo */
export const TEL = [[3.05, 3, 2.2], [2.6, 2.65, 2.15], [1.75, 1.95, 1.9], [1.2, 1.45, 1.55], [3.3, 3.1, 2.1]], CINZA = k => [k * .4, k * 1.62, k * 4.1];
