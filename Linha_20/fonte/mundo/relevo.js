/* Praça do Infante: o modelo altimétrico público, muito largo, faz subir a praça dez metros a mais.
   As três vistas aéreas da zona, resolvidas em conjunto, dão uma praça quase plana entre os 17 m a norte e os 12 m junto à rua do elétrico. */
const lim = x => Math.max(0, Math.min(1, x)), suave = x => { x = lim(x); return x * x * (3 - 2 * x) };
const PERFIL = [[-60, 31], [0, 22.5], [40, 18.6], [66, 17.4], [85, 16.8], [107, 16], [125, 15.2], [150, 13.9], [163, 12.8], [180, 12], [200, 10.8]];
const perfil = z => { let i = 0; while (i < PERFIL.length - 2 && PERFIL[i + 1][0] < z) i++; const [a, h] = PERFIL[i], [b, g] = PERFIL[i + 1]; return h + (g - h) * lim((z - a) / (b - a)) };
const peso = (x, z) => suave((x - 262) / 62) * suave((590 - x) / 85) * suave((z + 95) / 95) * suave((205 - z) / 22);
export function acertaRelevo(D, H) {
  const r = D.rel, V = H.slice(), alt = (A, x, z) => { const u = (x - r.x0) / r.s, v = (z - r.z0) / r.s, i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * r.nx + i; return (A[k] * (1 - a) + A[k + 1] * a) * (1 - b) + (A[k + r.nx] * (1 - a) + A[k + r.nx + 1] * a) * b };
  for (let j = 0, k = 0; j < r.nz; j++) for (let i = 0; i < r.nx; i++, k++) { const x = r.x0 + i * r.s, z = r.z0 + j * r.s, w = peso(x, z); if (w) H[k] += (Math.min(H[k], perfil(z) - Math.max(-1, Math.min(1, (x - 430) / 60)) * .9) - H[k]) * w }
  const desce = (x, z) => alt(H, x, z) - alt(V, x, z), perto = (x, z) => x > 255 && x < 600 && z > -100 && z < 210;
  /* os edifícios acompanham o chão */
  for (const e of D.ed) { const a = e[6][0]; if (!perto(a[0] / 10, a[1] / 10)) continue; let s = 0; for (let k = 0; k < a.length; k += 2) s += desce(a[k] / 10, a[k + 1] / 10); s = s / (a.length / 2) * 10; e[2] += s; e[3] += s }
  for (let k = 0; k < D.linha.length; k += 3) if (perto(D.linha[k], D.linha[k + 2])) D.linha[k + 1] += desce(D.linha[k], D.linha[k + 2]);
  return desce;
}
