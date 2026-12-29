/* Regras, progresso e nota. Não toca na página: recebe tudo o que precisa e pode ser testado à parte.
   Os pontos contam-se em quartos (4, 1 ou 0) para nunca haver arredondamentos. */
import { MISSOES, ZONAS, VERSAO } from './banco.js';
export const QUARTOS = { 1: 4, 2: 1, 0: 0 };
const baralha = (n, rnd) => { const a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]] } return a };
const naoOrdenada = (n, rnd) => { let a; do a = baralha(n, rnd); while (n > 1 && a.every((x, i) => x === i)); return a };
/* Versões por ordem: primeiro as menos vistas neste navegador, com desempate à sorte */
export const sorteia = (i, vistas, rnd) => MISSOES[i].v.map(v => [vistas[v.id] || 0, rnd(), v.id]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]);
export const versao = (i, id) => MISSOES[i].v.find(v => v.id === id) || MISSOES[i].v[0];
function ordem(v, rnd) { if (v.k === 'op') return baralha(v.op.length, rnd); if (v.k === 'ord') return naoOrdenada(v.li.length, rnd); if (v.k === 'par') return { e: baralha(v.p.length, rnd), d: baralha(v.p.length + v.x.length, rnd) }; return null }

export function novaSessao({ modo, nome = '', turma = '', quem = 'tecnica', vistas = {}, agora = Date.now(), rnd = Math.random, id }) {
  if (modo === 'avaliacao' && !String(nome).trim()) throw new Error('sem-nome');
  return { v: 1, banco: VERSAO, id: id || agora.toString(36) + Math.floor(rnd() * 1e9).toString(36), modo, nome: modo === 'avaliacao' ? String(nome).trim().slice(0, 80) : '', turma: modo === 'avaliacao' ? String(turma).trim().slice(0, 30) : '', quem, zona: 0, inicio: agora, fim: null, festa: null,
    m: MISSOES.map((M, i) => { const f = sorteia(i, vistas, rnd); return { fila: f, ord: Object.fromEntries(M.v.map(v => [v.id, ordem(v, rnd)])), tent: [], res: null, rasc: {}, just: '', rev: null, nrev: 0 } }) };
}
/* Versão que está em jogo: 1.ª tentativa, 2.ª tentativa ou recuperação */
export const atual = (s, i) => { const m = s.m[i], n = m.tent.length + m.nrev; return m.fila[(m.res === null ? m.tent.length : n) % m.fila.length] };
export const fase = (s, i) => { const m = s.m[i]; return m.res === null ? m.tent.length + 1 : m.res > 0 || m.rev ? 'feita' : 'recuperar' };
export const ativo = m => m.res === 1 || m.res === 2 || !!m.rev;
/* Regista uma resposta. `n` é o número de respostas que o ecrã conhecia: se já não bater certo, ignora-se (duplo clique, outro separador). */
export function responde(s, i, n, certo, resp, agora = Date.now()) {
  const m = s.m[i]; if (n !== m.tent.length + m.nrev) return null; const id = atual(s, i), f = fase(s, i); if (f === 'feita') return null;
  if (f === 'recuperar') { m.nrev++; if (certo) m.rev = { v: id, em: agora } } else { m.tent.push({ v: id, ok: !!certo, r: resp, em: agora }); if (certo) m.res = m.tent.length; else if (m.tent.length === 2) m.res = 0; if (s.fim === null && s.m.every(x => x.res !== null)) s.fim = agora }
  delete m.rasc[id]; if (s.festa === null && s.m.every(ativo)) s.festa = agora; return { fase: f, res: m.res, fechou: m.res !== null };
}
export const quartos = s => s.m.reduce((a, m) => a + (m.res === null ? 0 : QUARTOS[m.res]), 0);
export const nota = s => quartos(s) / 4;
export const subtotais = s => ZONAS.map((_, z) => s.m.slice(z * 5, z * 5 + 5).reduce((a, m) => a + (m.res === null ? 0 : QUARTOS[m.res]), 0) / 4);
export const respostas = s => s.m.filter(m => m.res !== null).length;
export const paineis = s => s.m.filter(ativo).length;
export const num = (x, c = 2) => x.toFixed(c).replace('.', ',');
export const RES = { 1: 'Certa à primeira', 2: 'Certa à segunda', 0: 'Duas falhas' };
export function estadoTexto(s, i) { const m = s.m[i]; if (m.res === null) return m.tent.length ? 'Falta a segunda tentativa' : 'Por fazer'; if (m.res === 0) return m.rev ? 'Recuperada' : 'Por recuperar'; return RES[m.res] }

/* Gravação no navegador. Se falhar, o jogo continua e a página avisa. */
export const guarda = { K: 'linha20:', le(k, d = null) { try { const x = localStorage.getItem(this.K + k); return x ? JSON.parse(x) : d } catch { return d } }, poe(k, v) { try { localStorage.setItem(this.K + k, JSON.stringify(v)); return localStorage.getItem(this.K + k) !== null } catch { return false } }, tira(k) { try { localStorage.removeItem(this.K + k) } catch { } } };
/* O treino e a avaliação guardam-se à parte: abrir uma não apaga nem mostra a outra */
export const chave = s => s.modo === 'avaliacao' ? 'avaliacao' : 'sessao';
export const valida = s => !!(s && s.v === 1 && Array.isArray(s.m) && s.m.length === 20 && s.m.every((m, i) => Array.isArray(m.fila) && m.fila.every(id => MISSOES[i].v.some(v => v.id === id))) && (s.modo === 'treino' || s.modo === 'avaliacao'));
