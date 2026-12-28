/* Avaliação das respostas. Cada função devolve { ok, ex, linha? }.
   O CSS é lido pelo navegador e medido num espaço isolado; o HTML é lido com DOMParser e nunca entra na página tal como foi escrito. */
import { corre, Elem, ErroJS, analisa } from './jsmini.js';

/* ---------- CSS: verificação de escrita ---------- */
export function revisaCSS(src) {
  const s = src.replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' ')), lin = i => s.slice(0, i).split('\n').length;
  if (/url\s*\(|@import|@font-face|image-set|expression/i.test(s)) return { ex: 'Nesta missão não se usam ficheiros nem endereços externos.', linha: lin(s.search(/url|@|image-set|expression/i)), limite: 1 };
  let n = 0; for (let i = 0; i < s.length; i++) { if (s[i] === '{') { if (++n > 1) return { ex: 'Há uma chaveta `{` aberta dentro de outra regra. Falta fechar a primeira com `}`?', linha: lin(i) } } if (s[i] === '}' && --n < 0) return { ex: 'Há uma chaveta `}` a mais.', linha: lin(i) } } if (n > 0) return { ex: 'Falta a chaveta `}` a fechar a regra.', linha: s.trimEnd().split('\n').length };
  if (!s.includes('{')) return { ex: 'A regra perdeu as chavetas. Precisa de um seletor, `{`, as declarações e `}`.', linha: 1 };
  for (const m of s.matchAll(/\{([^{}]*)\}/g)) { let p = m.index + 1; for (const d of m[1].split(';')) { const t = d.trim(), l = lin(p + d.length - d.trimStart().length); p += d.length + 1; if (!t) continue; if (!t.includes(':')) return { ex: `Em \`${t.split('\n')[0]}\` faltam os dois pontos entre a propriedade e o valor.`, linha: l }; if ((t.match(/:/g) || []).length > 1) return { ex: `Falta um ponto e vírgula no fim da linha ${l}.`, linha: l }; const [a, b] = [t.slice(0, t.indexOf(':')).trim(), t.slice(t.indexOf(':') + 1).trim()]; if (!b) return { ex: `A propriedade \`${a}\` ainda não tem valor.`, linha: l, vazio: 1 }; if (!a.startsWith('--') && !CSS.supports(a, b.replace(/\s*!important$/, ''))) return { ex: a in document.body.style || CSS.supports(a, 'inherit') ? `O navegador não aceita o valor \`${b}\` em \`${a}\`.` : `O navegador não conhece a propriedade \`${a}\`.`, linha: l, prop: a, valor: b } } }
  return null;
}
/* Espaço isolado: o CSS do aluno só alcança o exemplo */
export const BASE = `:host{all:initial;display:block;contain:strict;position:relative;overflow:hidden;font:600 18px/1.35 "Barlow",Arial,sans-serif;color:#f4f1e8}*{box-sizing:border-box}.painel,.cortejo{width:100%;height:150px;background:#0c1f2a;border:0;padding:0;margin:0;color:#ffcf7a}.painel>span,.cortejo>span{display:block;background:#23485a;padding:10px 12px;border-radius:6px;line-height:1.2;font-variant-numeric:tabular-nums}.cortejo{gap:10px;padding:10px}`;
export function isola(host, css, html, base = BASE) { const r = host.shadowRoot || host.attachShadow({ mode: 'open' }); r.innerHTML = '<style></style><style></style><div class="raiz"></div>'; r.children[0].textContent = base; r.children[1].textContent = css; r.children[2].innerHTML = html; return r }
const seguro = css => /url\s*\(|@import|@font-face|image-set|expression/i.test(css) ? '' : css;
function mede(css, html, larg, f, base) { const h = document.createElement('div'); h.setAttribute('aria-hidden', 'true'); h.style.cssText = `position:fixed;left:-4000px;top:0;width:${larg}px;height:400px;visibility:hidden`; document.body.append(h); try { return f(isola(h, seguro(css), html, base)) } finally { h.remove() } }
const comp = (prop, valor) => { const e = document.createElement('i'); e.style.setProperty(prop, valor); document.body.append(e); const r = getComputedStyle(e).getPropertyValue(prop); e.remove(); return r };

const V = {
  computado(v, src) {
    const r = revisaCSS(src), dif = mede(src, v.html, 400, R => { const e = R.querySelector(v.sel); return Object.entries(v.q).filter(([p, x]) => getComputedStyle(e).getPropertyValue(p) !== comp(p, x)).map(([p]) => p) });
    if (!r && !dif.length) return { ok: true }; if (r) return { ok: false, ex: r.ex, linha: r.linha };
    return { ok: false, ex: `A regra já se lê sem erros, mas \`${dif[0]}\` não ficou com o valor pedido no código original. Corrige só a gralha, sem mudares valores nem apagares linhas.` };
  },
  borda(v, src) {
    const r = revisaCSS(src); if (r) return { ok: false, ex: r.vazio ? 'A propriedade `border` ainda não tem valor. Precisa de espessura, estilo e cor.' : r.prop && /^border/.test(r.prop) ? `${r.ex} Confirma a espessura com \`px\`, o estilo em inglês e a cor com \`#\`.` : r.ex, linha: r.linha };
    return mede(src, v.html, 400, R => { const s = getComputedStyle(R.querySelector(v.sel)), L = ['top', 'right', 'bottom', 'left'], g = (p, l) => s.getPropertyValue(`border-${l}-${p}`), w = L.map(l => g('width', l)), t = L.map(l => g('style', l)), c = L.map(l => g('color', l));
      if (t.every(x => x === 'none')) return { ok: false, ex: 'Sem estilo a borda não se vê, mesmo com espessura e cor. O valor por omissão é `none`.' }; if (new Set(t).size > 1 || new Set(w).size > 1 || new Set(c).size > 1) return { ok: false, ex: 'A borda tem de ser igual nos quatro lados. `border` trata de todos de uma vez.' };
      if (t[0] !== v.s) return { ok: false, ex: `O estilo ficou \`${t[0]}\`, mas a borda pedida é ${v.pt}: \`${v.s}\`.` }; if (w[0] !== v.w) return { ok: false, ex: `A espessura ficou com ${w[0]}, mas pedia ${v.w}.` }; if (c[0] !== comp('color', v.cor)) return { ok: false, ex: `A cor da borda não é a pedida. ${c[0] === s.color ? 'Sem cor indicada, a borda usa a cor do texto.' : `Usa \`${v.cor}\`.`}` }; return { ok: true } });
  },
  flex(v, src) {
    const r = revisaCSS(src); const troca = 'Com os cartões em linha, `justify-content` distribui o espaço na horizontal. É `align-items` que os desloca na vertical.';
    const jc = /justify-content\s*:\s*([\w-]+)/.exec(src)?.[1], ai = /align-items\s*:\s*([\w-]+)/.exec(src)?.[1], trocou = jc && ai && (jc === v.a || jc.replace('flex-', '') === v.a.replace('flex-', '')) && (ai === v.j || ai.replace('flex-', '') === v.j.replace('flex-', '')) && v.j !== v.a;
    if (trocou) return { ok: false, ex: troca }; if (r && !r.vazio) return { ok: false, ex: r.ex + (r.prop === 'align-items' && /space/.test(r.valor) ? ' ' + troca : ''), linha: r.linha };
    for (const L of [560, 380]) {
      const m = mede(src, v.html, L, R => { const p = R.querySelector('.painel'); if (!p) return null; const s = getComputedStyle(p), P = p.getBoundingClientRect(), C = [...p.children].map(c => { const b = c.getBoundingClientRect(); return { x: b.left - P.left, d: b.right - P.left, y: b.top - P.top, f: b.bottom - P.top } }); return { disp: s.display, dir: s.flexDirection, W: P.width, H: P.height, C } });
      if (!/flex$/.test(m.disp)) return { ok: false, ex: '`.painel` deixou de ser um contentor flexível. O `display: flex` tem de ficar no pai.' }; const { C, W, H } = m, z = (a, b) => Math.abs(a - b) < 1.6, n = C.length; if (C.some((c, i) => i && c.x < C[i - 1].d - 1)) return { ok: false, ex: 'Os cartões têm de continuar em linha, pela mesma ordem e sem se sobreporem.' };
      const ini = C[0].x, fim = W - C[n - 1].d, e = C.slice(1).map((c, i) => c.x - C[i].d), ig = e.every(x => z(x, e[0])), juntos = e.every(x => x < 24);
      const hor = { 'space-between': z(ini, 0) && z(fim, 0) && ig, 'space-evenly': ig && z(ini, e[0]) && z(fim, e[0]) && ini > 4, center: juntos && z(ini, fim) && ini > 8, 'flex-end': juntos && z(fim, 0) }[v.j], ver = v.a === 'center' ? C.every(c => z((c.y + c.f) / 2, H / 2)) && C.every(c => c.f - c.y < H - 4) : C.every(c => z(c.f, H)) && C.every(c => c.y > 4);
      if (hor && ver) continue; const onde = z(ini, 0) && z(fim, 0) ? 'nas duas pontas' : z(ini, 0) ? 'encostados à esquerda' : z(fim, 0) ? 'encostados à direita' : ig && z(ini, e[0]) ? 'com quatro espaços iguais' : z(ini, fim) && juntos ? 'juntos ao centro' : z(ini, fim) ? 'com metade do espaço nas pontas' : 'noutra posição'; const pede = { 'space-between': 'as duas pontas ocupadas e o do meio ao centro', 'space-evenly': 'quatro espaços iguais, pontas incluídas', center: 'os três juntos ao centro', 'flex-end': 'os três juntos à direita' }[v.j];
      if (!hor && !ver) return { ok: false, ex: `Os cartões estão ${onde} e a posição vertical também não é a pedida. ${troca}` }; if (!hor) return { ok: false, ex: `Na vertical está certo. Na horizontal, os cartões ficaram ${onde} e pedia-se ${pede}. Isso controla-se com \`justify-content\`.` }; return { ok: false, ex: `Na horizontal está certo. Na vertical, os cartões têm de ficar ${v.a === 'center' ? 'a meio da altura' : 'encostados ao fundo'}. Isso controla-se com \`align-items\`.` };
    } return { ok: true };
  },
  ancora(v, src) {
    const s = src.trim(); if (/[’‘“”]/.test(s)) return { ok: false, ex: 'Usa aspas direitas (`"`) nos atributos. As aspas curvas são de texto corrido.' }; if ((s.match(/"/g) || []).length % 2 || (s.match(/'/g) || []).length % 2) return { ok: false, ex: 'Falta fechar as aspas do atributo.' };
    if (!/<\s*a[\s>]/i.test(s)) return { ok: false, ex: /<\s*(link|button|nav)/i.test(s) ? 'Uma ligação para saltar dentro da página faz-se com a etiqueta `a`.' : 'Falta a etiqueta de ligação: `<a ...>texto</a>`.' }; if (/<\s+a/i.test(s)) return { ok: false, ex: 'O nome da etiqueta fica encostado ao sinal `<`, sem espaço.' }; if (!/<\/a\s*>/i.test(s)) return { ok: false, ex: 'Falta fechar a ligação com `</a>`.' };
    const D = new DOMParser().parseFromString(s, 'text/html'), A = [...D.querySelectorAll('a')], a = A[0]; if (A.length !== 1) return { ok: false, ex: 'Escreve uma só ligação.' }; if ([...D.body.querySelectorAll('*')].some(x => !/^(A|STRONG|EM|SPAN|B|I|P|NAV|LI|UL)$/.test(x.tagName))) return { ok: false, ex: 'Aqui basta a ligação. Retira os outros elementos.' };
    const h = a.getAttribute('href'); if (h === null) return { ok: false, ex: a.hasAttribute('src') ? 'O destino de uma ligação indica-se com `href`. O `src` é das imagens.' : a.hasAttribute('id') ? 'O `id` dá nome a um elemento. O destino da ligação indica-se com `href`.' : 'Falta o atributo `href` com o destino.' };
    if (h !== '#' + v.alvo) return { ok: false, ex: h.trim() === v.alvo ? `Sem o \`#\`, o navegador procura um ficheiro chamado \`${v.alvo}\`. Para saltar dentro da página, o destino começa por \`#\`.` : /\.html?/.test(h) ? 'Esse destino é outra página. Para uma secção desta página, usa `#` seguido do `id`.' : h.toLowerCase().trim() === '#' + v.alvo ? 'O destino tem de ser igual ao `id`, incluindo maiúsculas e espaços.' : h[0] === '.' ? 'O ponto é para classes, no CSS. Numa ligação usa-se `#` seguido do `id`.' : `Não há nenhum elemento com esse \`id\`. Confirma o \`id\` da secção.` };
    const t = x => x.replace(/\s+/g, ' ').trim().toLowerCase(); if (t(a.textContent) !== t(v.tx)) return { ok: false, ex: `O destino está certo. O texto visível, entre \`<a>\` e \`</a>\`, tem de ser «${v.tx}».` }; return { ok: true };
  },
  botao(v, src) {
    const els = () => [new Elem('abrir', [], 'button'), new Elem('guia', ['folha'])]; let E = els(), p; try { analisa(src) } catch (e) { if (e instanceof ErroJS) return { ok: false, ex: `Linha ${e.linha}: ${e.message}`, linha: e.linha }; throw e }
    try { p = corre(src, E) } catch (e) { if (e instanceof ErroJS) return { ok: false, ex: `Linha ${e.linha}: ${e.message}`, linha: e.linha }; throw e }
    const [b, g] = E; if (g.cl.includes('aberto')) return { ok: false, ex: 'O guia abre logo, sem ninguém carregar no botão. Ao `addEventListener` entrega-se a função, sem a chamar.' }; try { p.clica(b) } catch (e) { if (e instanceof ErroJS) return { ok: false, ex: `Ao carregar no botão, linha ${e.linha}: ${e.message}`, linha: e.linha }; throw e }
    if (g.cl.includes('aberto')) return g.cl.includes('folha') ? { ok: true } : { ok: false, ex: 'O guia abriu, mas perdeu a classe que já tinha.' }; const ev = Object.keys(b.ou).filter(x => x !== 'click'); return { ok: false, ex: ev.length ? `O botão está à espera de um evento chamado \`${ev[0]}\`, que não acontece quando se carrega nele.` : 'O código corre sem erros, mas carregar no botão não abre o guia.' };
  },
  classe(v, src) {
    const e = new Elem(v.alvo, v.cl); try { corre(src, [e]) } catch (x) { if (x instanceof ErroJS) return { ok: false, ex: `Linha ${x.linha}: ${x.message}`, linha: x.linha }; throw x } const tem = () => e.cl.includes(v.nova), fica = () => v.cl.every(c => e.cl.includes(c));
    if (!fica()) return { ok: false, ex: 'O elemento perdeu classes que já tinha. Com `className =` substituis todas. Procura a forma de juntar só mais uma.' }; if (!tem()) return { ok: false, ex: e.cl.some(c => c !== v.nova && c.endsWith(v.nova)) ? 'As classes ficaram coladas uma à outra, por falta de um espaço. O `classList` evita esse problema.' : e.cl.length > v.cl.length ? `Juntaste uma classe, mas o nome pedido é \`${v.nova}\`.` : `O elemento continua sem a classe \`${v.nova}\`.` };
    const ast = analisa(src), rep = [...ast, ...ast.filter(s => s.k !== 'dec' && s.k !== 'fun')]; const e2 = new Elem(v.alvo, v.cl); try { corre(rep, [e2]) } catch { } if (!e2.cl.includes(v.nova)) return { ok: false, ex: 'À primeira funciona, mas se o comando se repetir a classe desaparece: `toggle` alterna. Usa um comando que só junte.' }; return { ok: true };
  }
};

/* Explicação de uma ordem errada */
function exOrdem(v, L) {
  const c = L.map(i => v.li[i].trim()), n = c.length; if (v.l === 'html') { const pos = s => c.indexOf(s), ab = v.li.map(x => x.trim()).filter(x => /^<(ul|ol|nav)>$/.test(x)); for (const a of ab) { const f = a.replace('<', '</'); if (pos(a) > pos(f)) return `A etiqueta \`${a}\` tem de abrir antes de fechar com \`${f}\`.` } const lista = ab.find(x => x !== '<nav>'), li = c.map((x, i) => x.startsWith('<li>') ? i : -1).filter(i => i >= 0); if (li.some(i => i < pos(lista) || i > pos(lista.replace('<', '</')))) return `Todos os \`li\` têm de ficar entre \`${lista}\` e \`${lista.replace('<', '</')}\`. São itens dessa lista.`; if (ab.length > 1 && (pos('<nav>') > pos(lista) || pos('</nav>') < pos(lista.replace('<', '</')))) return 'A lista tem de ficar toda dentro do `nav`: o último a abrir é o primeiro a fechar.'; if (c[0] !== v.li[0].trim() && v.li[0].startsWith('<h2')) return 'O título vem antes da lista e fica fora dela.'; return 'A lista está bem aberta e fechada, mas as paragens não estão pela ordem pedida.' }
  const dec = 0, cham = n - 1, iD = L.indexOf(dec), iC = L.indexOf(cham), iF = L.indexOf(n - 2); if (iC < iD) return 'A chamada está antes da declaração. Pedia-se primeiro ensinar a função e só depois chamá-la.'; if (iC < iF) return 'A chamada ficou dentro da função. Assim, a função só se chamava a si própria e nunca começava.'; if (iF < iD) return 'A chaveta `}` fecha a função, por isso tem de vir depois da linha que a abre.'; if (L.slice(0, iD).length || L.slice(iF + 1).some(i => i !== cham)) return 'As ações da função têm de ficar entre a linha que a declara e a chaveta que a fecha.'; return 'A função está bem declarada e chamada, mas as ações lá dentro não estão pela ordem pedida.';
}
/* A resposta está em branco? (não gasta tentativa) */
export function vazia(v, r) { if (r === null || r === undefined) return true; if (v.k === 'cod') return !String(r).trim() || String(r).trim() === v.ini.trim(); if (v.k === 'par') return r.some(x => x === null || x === undefined || x === ''); if (v.k === 'num') return String(r).trim() === ''; return false }
/* Avalia uma resposta. r depende do tipo: op e err = índice; ord = índices; par = índice da função; cod = texto; af = valores; num = texto */
export function avalia(v, r) {
  switch (v.k) {
    case 'op': return { ok: v.op[r].ok === true, ex: v.op[r].ex };
    case 'err': return r === v.c ? { ok: true, ex: v.sol } : { ok: false, ex: `Essa linha não tem o erro. ${v.ex[r]}` };
    case 'ord': { const ok = r.map(i => v.li[i]).join('\n') === v.li.join('\n'); return { ok, ex: ok ? '' : exOrdem(v, r) } }
    case 'par': { const T = [...v.p.map(p => p[1]), ...v.x], e = v.p.findIndex((p, i) => T[r[i]] !== p[1]), n = v.p.filter((p, i) => T[r[i]] !== p[1]).length; return { ok: e < 0, ex: e < 0 ? v.dica : `${n === 1 ? 'Uma ligação está errada' : n + ' ligações estão erradas'}. Por exemplo, \`${v.p[e][0]}\` corresponde a «${v.p[e][1]}». ${v.dica}` } }
    case 'af': { const ok = v.ct.every((c, i) => +r[i] === c.c); return { ok, ex: ok ? '' : v.ex(r.map(Number)) } }
    case 'num': { const x = Number(String(r).trim().replace(',', '.')); if (!Number.isFinite(x)) return { ok: false, vazio: true, ex: 'Escreve só um número.' }; return x === v.r ? { ok: true } : { ok: false, ex: v.er[String(x)] || `Segue as linhas uma a uma e anota o valor de \`${v.q}\` depois de cada uma. ${v.sol}` } }
    case 'cod': return V[v.val](v, r);
  }
}
/* Texto da solução comentada */
export function solucao(v) { if (v.sol) return v.sol; if (v.k === 'op') { const c = v.op.find(o => o.ok); return `Resposta certa: ${c.t}. ${c.ex}` } if (v.k === 'ord') return 'Ordem certa:'; if (v.k === 'par') return v.p.map(p => `\`${p[0]}\`: ${p[1].toLowerCase()}`).join('; ') + '.'; return '' }
