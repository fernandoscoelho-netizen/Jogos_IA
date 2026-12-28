/* Interpretador de uma parte muito pequena do JavaScript.
   O código do aluno nunca é executado pelo navegador: é lido aqui, símbolo a símbolo, e corre sobre elementos simulados.
   Aceita const/let/var, funções, setas, chamadas, atribuições, + e textos. Não tem ciclos, e há um limite de passos. */
export class ErroJS extends Error { constructor(m, linha, tipo = 'sintaxe') { super(m); this.linha = linha; this.tipo = tipo } }
const falha = (m, l, t) => { throw new ErroJS(m, l, t) };

export function simbolos(src) {
  const T = []; let i = 0, l = 1; const ab = [];
  while (i < src.length) {
    const c = src[i]; if (c === '\n') { l++; i++; T.nova = true; continue } if (/\s/.test(c)) { i++; continue }
    if (src.startsWith('//', i)) { while (i < src.length && src[i] !== '\n') i++; continue }
    if (src.startsWith('/*', i)) { const f = src.indexOf('*/', i); if (f < 0) falha('O comentário não foi fechado com `*/`.', l); l += src.slice(i, f).split('\n').length - 1; i = f + 2; continue }
    const poe = (t, v) => { T.push({ t, v, l, nl: !!T.nova }); T.nova = false };
    if (/[’‘“”]/.test(c)) falha(`O sinal ${c} é uma aspa de texto corrido. Em código usa plicas direitas: '.`, l);
    if (c === "'" || c === '"' || c === '`') { let j = i + 1, s = ''; for (; ; j++) { if (j >= src.length || (src[j] === '\n' && c !== '`')) falha(`Falta fechar o texto que começa em ${src.slice(i, i + 12).split('\n')[0]}.`, l); if (src[j] === '\\') { s += { n: '\n', t: '\t' }[src[j + 1]] ?? src[j + 1]; j++; continue } if (src[j] === c) break; if (c === '`' && src[j] === '$' && src[j + 1] === '{') falha('Aqui usa um texto simples, sem `${ }`.', l, 'limite'); s += src[j] } poe('txt', s); i = j + 1; continue }
    let m = /^[A-Za-z_$À-ÿ][\w$À-ÿ]*/.exec(src.slice(i)); if (m) { poe('id', m[0]); i += m[0].length; continue }
    m = /^\d+(\.\d+)?/.exec(src.slice(i)); if (m) { poe('num', +m[0]); i += m[0].length; continue }
    m = /^(=>|===|!==|==|!=|>=|<=|\+=|-=|&&|\|\||\+\+|--|[{}()[\];,.=+\-*/<>!?:])/.exec(src.slice(i)); if (!m) falha(`Não reconheço o sinal ${c}.`, l);
    if ('({['.includes(m[0])) ab.push([m[0], l]); if (')}]'.includes(m[0])) { const u = ab.pop(); if (!u) falha(`Há um ${m[0]} a mais.`, l); if (u[0] + m[0] !== '()' && u[0] + m[0] !== '{}' && u[0] + m[0] !== '[]') falha(`O ${u[0]} da linha ${u[1]} não foi fechado antes de ${m[0]}.`, l) }
    poe('op', m[0]); i += m[0].length;
  }
  if (ab.length) falha(`Falta fechar o ${ab.at(-1)[0]} da linha ${ab.at(-1)[1]}.`, ab.at(-1)[1]);
  T.push({ t: 'fim', v: '', l, nl: true }); return T;
}

export function analisa(src) {
  const T = simbolos(src); let p = 0; const v = () => T[p], e = x => T[p].t === 'op' && T[p].v === x || T[p].t === 'id' && T[p].v === x, nome = t => t.t === 'fim' ? 'o fim do código' : '`' + t.v + '`';
  const quer = x => { if (!e(x)) falha(`Esperava \`${x}\` antes de ${nome(v())}.`, v().l); return T[p++] }, id = () => { if (v().t !== 'id') falha(`Esperava um nome antes de ${nome(v())}.`, v().l); return T[p++].v };
  const fimInstr = () => { if (e(';')) { p++; return } if (v().nl || e('}') || v().t === 'fim') return; falha(`Não percebo ${nome(v())} neste sítio. Falta um sinal antes?`, v().l) };
  const PROIB = /^(while|for|do|class|import|export|eval|new|await|async|yield|with|switch|try|throw|window|globalThis|fetch|delete)$/;
  const bloco = () => { quer('{'); const L = []; while (!e('}')) { if (v().t === 'fim') falha('Falta fechar uma chaveta `}`.', v().l); const s = instr(); if (s) L.push(s) } p++; return L };
  const params = () => { quer('('); const L = []; while (!e(')')) { L.push(id()); if (!e(')')) quer(',') } p++; return L };
  function instr() {
    const l = v().l; if (e(';')) { p++; return null }
    if (v().t === 'id' && PROIB.test(v().v)) falha(`\`${v().v}\` não é preciso nesta missão.`, l, 'limite');
    if (e('const') || e('let') || e('var')) { const tipo = T[p++].v, n = id(); let x = null; if (e('=')) { p++; x = expr() } else if (tipo === 'const') falha('Uma `const` precisa logo de um valor.', l); fimInstr(); return { k: 'dec', tipo, n, x, l } }
    if (e('function')) { p++; const n = id(), a = params(); return { k: 'fun', n, a, c: bloco(), l } }
    if (e('return')) { p++; const x = v().nl || e(';') || e('}') ? null : expr(); fimInstr(); return { k: 'ret', x, l } }
    if (e('if')) { p++; quer('('); const x = expr(); quer(')'); const s = e('{') ? bloco() : [instr()]; let n = null; if (e('else')) { p++; n = e('{') ? bloco() : [instr()] } return { k: 'se', x, s, n, l } }
    if (e('{')) return { k: 'blo', c: bloco(), l };
    const x = expr(); fimInstr(); return { k: 'exp', x, l };
  }
  const seta = () => { if (v().t === 'id' && T[p + 1]?.v === '=>' && T[p + 1].t === 'op') return 1; if (!e('(')) return 0; let q = p + 1, n = 1; while (n && T[q].t !== 'fim') { if (T[q].t === 'op') { if (T[q].v === '(') n++; if (T[q].v === ')') n-- } q++ } return T[q].t === 'op' && T[q].v === '=>' };
  function expr() {
    const l = v().l; if (seta()) { const a = e('(') ? params() : [id()]; quer('=>'); if (e('{')) return { k: 'fn', a, c: bloco(), l }; const x = expr(); return { k: 'fn', a, c: [{ k: 'ret', x, l }], l } }
    const a = comp(); if (e('=') || e('+=') || e('-=')) { const o = T[p++].v; if (a.k !== 'var' && a.k !== 'mem') falha('À esquerda do `=` tem de estar uma variável ou uma propriedade.', l); return { k: 'atr', o, a, x: expr(), l } } return a;
  }
  const comp = () => { let a = soma(); while (['===', '!==', '==', '!=', '>=', '<=', '<', '>', '&&', '||'].includes(v().v) && v().t === 'op') { const o = T[p++].v; a = { k: 'bin', o, a, b: soma(), l: v().l } } return a };
  const soma = () => { let a = un(); while (v().t === 'op' && '+-*/'.includes(v().v)) { const o = T[p++].v; a = { k: 'bin', o, a, b: un(), l: v().l } } return a };
  const un = () => { if (e('!') || e('-')) { const o = T[p++].v; return { k: 'un', o, a: un(), l: v().l } } return pos() };
  function pos() {
    let a = prim(); for (; ;) { const l = v().l; if (e('.')) { p++; a = { k: 'mem', a, n: id(), l } } else if (e('?')) falha('O sinal `?` não é preciso nesta missão.', l, 'limite'); else if (e('(')) { p++; const g = []; while (!e(')')) { if (v().t === 'fim') falha('Falta fechar um parêntese `)`.', l); g.push(expr()); if (!e(')')) quer(',') } p++; a = { k: 'cha', a, g, l } } else if (e('[')) falha('Os parênteses retos não são precisos nesta missão.', l, 'limite'); else return a }
  }
  function prim() { const t = v(); if (t.t === 'txt' || t.t === 'num') { p++; return { k: 'val', v: t.v, l: t.l } } if (e('(')) { p++; const x = expr(); quer(')'); return x } if (e('function')) { p++; if (v().t === 'id') p++; const a = params(); return { k: 'fn', a, c: bloco(), l: t.l } } if (t.t === 'id') { if (PROIB.test(t.v)) falha(`\`${t.v}\` não é preciso nesta missão.`, t.l, 'limite'); p++; if (t.v === 'true' || t.v === 'false') return { k: 'val', v: t.v === 'true', l: t.l }; if (t.v === 'null') return { k: 'val', v: null, l: t.l }; return { k: 'var', n: t.v, l: t.l } } falha(`Não esperava ${nome(t)} aqui. Falta alguma coisa antes?`, t.l) }
  const L = []; while (v().t !== 'fim') { if (e('}')) falha('Há uma chaveta `}` a mais.', v().l); const s = instr(); if (s) L.push(s) } return L;
}

/* Elemento simulado: só tem o que as missões usam */
export class Elem {
  constructor(id, cl, tag = 'div') { this.id = id; this.tag = tag; this.cl = [...cl]; this.ou = {}; this.texto = '' }
  lista() { return this.cl } combina(s) { const m = /^([a-z][\w-]*)?((?:[.#][\w-]+)*)$/i.exec(s.trim()); if (!m || !s.trim()) return null; if (m[1] && m[1] !== this.tag) return false; return (m[2].match(/[.#][\w-]+/g) || []).every(x => x[0] === '#' ? this.id === x.slice(1) : this.cl.includes(x.slice(1))) }
}
const CL = Symbol('classList'), DOC = Symbol('document');
/* Corre um programa. Devolve { clica(el), els } */
export function corre(src, els, previas = {}) {
  const prog = typeof src === 'string' ? analisa(src) : src; let passos = 0, fundo = 0; const G = new Map([['document', { v: DOC, c: 1 }], ['console', { v: { log() { } }, c: 1 }]]); for (const k in previas) G.set(k, { v: previas[k], c: 1 });
  const acha = (E, n) => { for (let e = E; e; e = e.pai) if (e.m.has(n)) return e.m.get(n) }, novo = pai => ({ m: new Map(), pai });
  const raiz = { m: G, pai: null }, Ret = class { constructor(v) { this.v = v } };
  const txt = (v, l, q) => { if (typeof v !== 'string') falha(`${q} precisa de um texto entre plicas.`, l, 'execucao'); return v };
  const elem = (v, l, q) => { if (v === null) falha(`O elemento não foi encontrado, por isso não se pode usar ${q}. Confirma o seletor.`, l, 'nulo'); if (v === undefined) falha(`Não há aqui nada em que usar ${q}.`, l, 'execucao'); return v };
  function chama(f, a, l) { if (typeof f === 'function') return f(...a); if (!f || !f.corpo) falha('Estás a chamar algo que não é uma função.', l, 'execucao'); if (++fundo > 40) falha('A função chama-se a si própria sem parar.', l, 'execucao'); const E = novo(f.E); f.a.forEach((n, i) => E.m.set(n, { v: a[i] })); try { corpo(f.corpo, E) } catch (r) { if (r instanceof Ret) return r.v; throw r } finally { fundo-- } }
  function corpo(L, E) { for (const s of L) if (s?.k === 'fun') E.m.set(s.n, { v: { corpo: s.c, a: s.a, E } }); for (const s of L) if (s) um(s, E) }
  function um(s, E) {
    if (++passos > 2000) falha('O código deu demasiadas voltas.', s.l, 'execucao');
    if (s.k === 'dec') { if (E.m.has(s.n)) falha(`O nome \`${s.n}\` já está a ser usado.`, s.l, 'execucao'); E.m.set(s.n, { v: s.x ? val(s.x, E) : undefined, c: s.tipo === 'const' }) } else if (s.k === 'exp') val(s.x, E); else if (s.k === 'ret') throw new Ret(s.x ? val(s.x, E) : undefined); else if (s.k === 'se') { if (val(s.x, E)) corpo(s.s, novo(E)); else if (s.n) corpo(s.n, novo(E)) } else if (s.k === 'blo') corpo(s.c, novo(E));
  }
  function membro(o, n, l) {
    if (o === DOC) { if (n === 'querySelector') return s => { txt(s, l, '`querySelector`'); for (const e of els) { const r = e.combina(s); if (r === null) falha(`O seletor \`${s}\` não é válido nesta missão.`, l, 'execucao'); if (r) return e } return null }; if (n === 'getElementById') return s => els.find(e => e.id === txt(s, l, '`getElementById`')) || null; falha(`O \`document\` não tem \`${n}\`. Confirma o nome, incluindo as maiúsculas.`, l, 'execucao') }
    elem(o, l, '`.' + n + '`');
    if (o instanceof Elem) { if (n === 'classList') return { [CL]: o }; if (n === 'className') return o.cl.join(' '); if (n === 'textContent' || n === 'innerText') return o.texto; if (n === 'id') return o.id; if (n === 'addEventListener') return (ev, f) => { txt(ev, l, '`addEventListener`'); if (!f || !f.corpo) { if (f === undefined || f === null) o.vazio = 1; else falha('O segundo valor do `addEventListener` tem de ser uma função.', l, 'execucao'); return } (o.ou[ev] ||= []).push(f) }; if (n === 'onclick') return o.onclick; if (n === 'click') return () => clica(o); falha(`Um elemento não tem \`${n}\`. Confirma o nome, incluindo as maiúsculas.`, l, 'execucao') }
    if (o[CL]) { const e = o[CL], cada = (a, f) => { if (!a.length) falha('Falta indicar o nome da classe.', l, 'execucao'); a.forEach(x => { txt(x, l, '`classList`'); if (x[0] === '.') falha(`No \`classList\` o nome da classe vai sem ponto: \`${x.slice(1)}\`.`, l, 'execucao'); if (!x || /\s/.test(x)) falha('Cada nome de classe vai no seu texto, sem espaços.', l, 'execucao'); f(x) }) }; const F = { add: (...a) => cada(a, x => e.cl.includes(x) || e.cl.push(x)), remove: (...a) => cada(a, x => e.cl = e.cl.filter(y => y !== x)), toggle: (x, f) => { let r; cada([x], () => { const t = f === undefined ? !e.cl.includes(x) : f; e.cl = e.cl.filter(y => y !== x); if (t) e.cl.push(x); r = t }); return r }, contains: x => e.cl.includes(x), replace: (a, b) => { cada([a, b], () => { }); if (!e.cl.includes(a)) return false; e.cl = e.cl.map(y => y === a ? b : y); return true } }; if (F[n]) return F[n]; falha(`O \`classList\` não tem \`${n}\`. Tem \`add\`, \`remove\`, \`toggle\` e \`contains\`.`, l, 'execucao') }
    if (n === 'log' && o.log) return o.log; falha(`Não conheço \`.${n}\` neste valor.`, l, 'execucao');
  }
  function val(x, E) {
    if (++passos > 2000) falha('O código deu demasiadas voltas.', x.l, 'execucao');
    switch (x.k) {
      case 'val': return x.v; case 'fn': return { corpo: x.c, a: x.a, E };
      case 'var': { const r = acha(E, x.n); if (!r) falha(`O nome \`${x.n}\` não existe. Está bem escrito?`, x.l, 'execucao'); return r.v }
      case 'mem': return membro(val(x.a, E), x.n, x.l);
      case 'cha': { const f = val(x.a, E); if (f === undefined) falha('Estás a chamar algo que não é uma função.', x.l, 'execucao'); return chama(f, x.g.map(g => val(g, E)), x.l) }
      case 'un': { const a = val(x.a, E); return x.o === '!' ? !a : -a }
      case 'bin': { const a = val(x.a, E), b = val(x.b, E); return { '+': () => a + b, '-': () => a - b, '*': () => a * b, '/': () => a / b, '===': () => a === b, '!==': () => a !== b, '==': () => a == b, '!=': () => a != b, '>=': () => a >= b, '<=': () => a <= b, '<': () => a < b, '>': () => a > b, '&&': () => a && b, '||': () => a || b }[x.o]() }
      case 'atr': { let n = val(x.x, E); const soma = a => x.o === '=' ? n : x.o === '+=' ? a + n : a - n; if (x.a.k === 'var') { const r = acha(E, x.a.n); if (!r) falha(`O nome \`${x.a.n}\` não existe. Está bem escrito?`, x.l, 'execucao'); if (r.c) falha(`\`${x.a.n}\` é uma constante: não pode receber outro valor.`, x.l, 'execucao'); return r.v = soma(r.v) } const o = elem(val(x.a.a, E), x.l, '`.' + x.a.n + '`'), p = x.a.n; if (!(o instanceof Elem)) falha(`Não se pode mudar \`.${p}\` neste valor.`, x.l, 'execucao'); if (p === 'className') { o.cl = String(soma(o.cl.join(' '))).split(/\s+/).filter(Boolean); return } if (p === 'textContent' || p === 'innerText') return o.texto = String(soma(o.texto)); if (p === 'onclick') { if (n && !n.corpo) falha('O `onclick` tem de receber uma função.', x.l, 'execucao'); if (!n) o.vazio = 1; return o.onclick = n } if (p === 'classList') { o.cl = String(n).split(/\s+/).filter(Boolean); return } falha(`Não se pode mudar \`.${p}\` nesta missão.`, x.l, 'execucao') }
    }
  }
  function clica(e) { passos = 0; for (const f of [...(e.ou.click || []), ...(e.onclick ? [e.onclick] : [])]) chama(f, [{}], 0) }
  corpo(prog, raiz); return { clica, els };
}
