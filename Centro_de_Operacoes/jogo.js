'use strict';
{
const el = id => document.getElementById(id);
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LINGUAS = { html: 'HTML', css: 'CSS', js: 'JavaScript' };
const NOMES = { comando: 'Comando', habitacao: 'Habitação', doca: 'Doca norte', observatorio: 'Observatório', laboratorio: 'Laboratório', camaradear: 'Câmara de ar', no: 'Nó central', culturas: 'Culturas', asa1: 'Asa solar 1', asa2: 'Asa solar 2', asa3: 'Asa solar 3', asa4: 'Asa solar 4', rad1: 'Radiador 1', rad2: 'Radiador 2', rad3: 'Radiador 3', rad4: 'Radiador 4', logistica: 'Logística', braco: 'Braço robótico', antena: 'Antena', servico: 'Suporte de vida' };
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- Progresso guardado neste browser ---------- */
// index.html#avaliacao abre a versão de avaliação, com progresso próprio. As regras estão em avaliacao.js.
const AVAL = location.hash === '#avaliacao', TREINO = 'centro-operacoes-v1', CHAVE = AVAL ? 'centro-operacoes-avaliacao-v1' : TREINO;
let temCinema = false, carga = null;
let S = { feitas: {}, codigo: {}, pistas: {}, tentou: {}, briefings: {}, versao: {}, vistas: {}, atual: 'html-1', abertura: false };
const guardar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(S)); } catch {} };
const carregar = extra => {
  let g = null;
  try { g = JSON.parse(localStorage.getItem(CHAVE)); } catch {}
  g = g || extra;
  if (g && typeof g === 'object') S = { ...S, ...g };
  if (!MISSOES.some(m => m.id === S.atual)) S.atual = 'html-1';
  if (AVAL) Avaliacao.ligar(S, avaliacaoMudou);
  // ok: versões já resolvidas. Nos jogos antigos só havia uma versão de cada missão.
  if (!S.ok) S.ok = Object.fromEntries(Object.keys(S.feitas).map(k => [k, true]));
  Sorteio.montar(S);
};
const premio = m => m.nivel === 'Exame' ? 200 : [100, 85, 70, 55, 20][Math.min(4, S.pistas[m.v] || 0)];
const total = () => Object.values(S.feitas).reduce((a, b) => a + b, 0);

/* ---------- Moldura isolada onde o código do jogador corre ---------- */
const BASE = `body{margin:0;padding:18px;background:#15191b;color:#e6e8e5;font:16px/1.5 'IBM Plex Sans','Segoe UI',sans-serif}
h1{font-size:26px;line-height:1.2;margin:0 0 12px;font-weight:600}p{margin:0 0 10px}ul,ol{margin:0 0 12px;padding-left:22px}a[href]{color:#a9cbe0}
img{display:block;width:min(100%,380px);min-height:40px}table{border-collapse:collapse;margin:0 0 12px}th,td{border:1px solid #3c4548;padding:7px 14px;text-align:left}th{background:#20272a}
form{margin:14px 0}label{display:block;margin-bottom:4px}input{font:inherit;padding:7px 10px;background:#0a0c0d;color:#e6e8e5;border:1px solid #5b676b;margin:0 8px 8px 0}button{font:inherit;padding:7px 16px;background:#d9dcd9;color:#0a0c0d;border:0;cursor:pointer}
header,footer{padding-block:6px}header{border-bottom:1px solid #3c4548;margin-bottom:12px}footer{border-top:1px solid #3c4548;margin-top:12px;color:#aab2b0}
.sensor,.valvula,.modulo,.bomba,.comando,.fusivel,.medida,.zona,.comporta{background:#26343d}.estado,.relogio,.hora{background:#26343d;font-size:14px}.cabecalho,.topo,.barra,div.alerta{margin-bottom:14px}.cabecalho h1,.topo h1,.barra h1,.alerta h1{margin:0}
.valor{font-size:22px}.alarme{color:#ff6a45;font-weight:600}.ligada{color:#a8e6b8}`;
const TERRA = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 200"><defs><radialGradient id="a" cx=".5" cy="1.9" r="1.7"><stop offset=".78" stop-color="#1c4a6e"/><stop offset=".9" stop-color="#5d9cc6"/><stop offset=".915" stop-color="#dff1fb"/><stop offset=".94" stop-color="#2b5f8a" stop-opacity=".5"/><stop offset="1" stop-color="#05080b"/></radialGradient><filter id="f"><feTurbulence type="fractalNoise" baseFrequency=".012 .05" numOctaves="5" seed="4"/><feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 2.6 0 0 0 -1.2"/></filter><clipPath id="c"><ellipse cx="190" cy="360" rx="420" ry="270"/></clipPath></defs><rect width="380" height="200" fill="#05080b"/><rect width="380" height="200" fill="url(#a)"/><rect width="380" height="200" filter="url(#f)" clip-path="url(#c)" opacity=".75"/></svg>');
const bola = (cor, sombra, manchas, semente) => "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 200"><defs><radialGradient id="a" cx=".36" cy=".34" r=".72"><stop offset="0" stop-color="${cor}"/><stop offset=".6" stop-color="${sombra}"/><stop offset="1" stop-color="#07080a"/></radialGradient><filter id="f"><feTurbulence type="fractalNoise" baseFrequency=".022 .03" numOctaves="5" seed="${semente}"/><feColorMatrix values="${manchas} 2.8 0 0 0 -1.25"/></filter><clipPath id="c"><circle cx="190" cy="100" r="84"/></clipPath><radialGradient id="s" cx=".36" cy=".34" r=".75"><stop offset=".5" stop-opacity="0"/><stop offset="1" stop-opacity=".9"/></radialGradient></defs><rect width="380" height="200" fill="#05080b"/><circle cx="190" cy="100" r="84" fill="url(#a)"/><rect width="380" height="200" filter="url(#f)" clip-path="url(#c)" opacity=".6"/><circle cx="190" cy="100" r="84.5" fill="url(#s)"/></svg>`);
const FOTOS = { 'terra.jpg': TERRA, 'lua.jpg': bola('#e4e2dc', '#a19f99', '0 0 0 0 .3 0 0 0 0 .3 0 0 0 0 .31', 7), 'marte.jpg': bola('#e0935f', '#a9532c', '0 0 0 0 .33 0 0 0 0 .14 0 0 0 0 .08', 12) };

// Esta função é copiada para dentro da moldura. Não usa nada do exterior.
function moldura(d, testes) {
  const erros = [], consola = [];
  let voltas = 0;
  window.CODIGO = d.codigo;
  window.__g = () => { if (++voltas > 200000) throw new Error('CICLO'); return true; };
  window.$ = s => document.querySelector(s);
  window.$$ = s => [...document.querySelectorAll(s)];
  window.css = (e, p) => e ? getComputedStyle(e).getPropertyValue(p) : '';
  window.caixa = e => e.getBoundingClientRect();
  window.limpo = t => (t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
  window.onerror = (m, f, l) => { erros.push({ m: String(m), l }); return true; };
  const log = console.log;
  console.log = (...a) => { if (consola.length < 20) consola.push(a.map(String).join(' ').slice(0, 300)); log(...a); };
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('a')) e.preventDefault(); });
  document.addEventListener('submit', e => e.preventDefault());
  const t = document.createElement('template');
  t.innerHTML = d.html;
  t.content.querySelectorAll('img').forEach(i => { i.dataset.original = (i.getAttribute('src') || '').trim(); i.src = d.fotos[i.dataset.original] || 'data:,'; });
  document.body.append(t.content);
  const juntar = (tipo, texto) => { const e = document.createElement(tipo); e.textContent = texto; document.head.append(e); };
  if (d.css) juntar('style', d.css);
  if (d.antes) juntar('script', d.antes);
  if (d.js) juntar('script', d.js);
  if (d.depois && !erros.length) juntar('script', d.depois);
  if (!d.chave) return;
  const res = testes.map(f => { voltas = 0; try { const r = f(); return r === true ? true : typeof r === 'string' ? r : 'Ainda não está certo.'; } catch (e) { return e.message === 'CICLO' ? 'O código entrou num ciclo que nunca acaba.' : 'Não foi possível verificar. Vê o erro no registo.'; } });
  parent.postMessage({ chave: d.chave, res, erros, consola }, '*');
}

// Acrescenta um travão às condições de while e for, para um ciclo sem fim não bloquear a página.
function travar(src) {
  let r = '', i = 0;
  const saltar = j => {
    const c = src[j];
    if (c === '/' && src[j + 1] === '/') { const k = src.indexOf('\n', j); return k < 0 ? src.length : k; }
    if (c === '/' && src[j + 1] === '*') { const k = src.indexOf('*/', j + 2); return k < 0 ? src.length : k + 2; }
    if (c === '"' || c === "'" || c === '`') { let k = j + 1; while (k < src.length && src[k] !== c) { if (src[k] === '\\') k++; if (c !== '`' && src[k] === '\n') return k; k++; } return Math.min(k + 1, src.length); }
    return j;
  };
  while (i < src.length) {
    const s = saltar(i);
    if (s > i) { r += src.slice(i, s); i = s; continue; }
    const m = /^(while|for)\s*\(/.exec(src.slice(i, i + 40));
    if (m && !/[\w$.]/.test(src[i - 1] || '')) {
      const ini = i + m[0].length; let p = 1, j = ini; const pv = [];
      while (j < src.length && p) { const k = saltar(j); if (k > j) { j = k; continue; } const c = src[j]; if ('([{'.includes(c)) p++; else if (')]}'.includes(c)) p--; else if (c === ';' && p === 1) pv.push(j); j++; }
      if (p) { r += src[i++]; continue; }
      const fim = j - 1;
      if (m[1] === 'while' && src.slice(ini, fim).trim()) r += m[0] + '__g() && (' + src.slice(ini, fim) + '))';
      else if (m[1] === 'for' && pv.length === 2) r += src.slice(i, pv[0] + 1) + ' __g() && (' + (src.slice(pv[0] + 1, pv[1]).trim() || 'true') + ')' + src.slice(pv[1], j);
      else r += src.slice(i, j);
      i = j; continue;
    }
    r += src[i++];
  }
  return r;
}

function documento(m, codigo, chave) {
  const d = { codigo, fotos: m.id === 'html-4' ? FOTOS : {}, chave, html: m.lang === 'html' ? codigo : m.html, css: m.lang === 'css' ? codigo : '', js: m.lang === 'js' ? travar(codigo) : '', antes: m.antes, depois: m.depois };
  const testes = chave ? m.testes.map(t => t[1].toString()).join(',\n') : '';
  return `<!DOCTYPE html><html lang="pt-PT"><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;600&display=swap"><style>${BASE}</style><body><script>(${moldura})(${JSON.stringify(d).replace(/</g, '\\u003c')},[${testes}])<\/script></body></html>`;
}

let espera = null, conta = 0;
addEventListener('message', e => {
  if (espera && e.source === el('banca').contentWindow && e.data && e.data.chave === espera.chave) { const x = espera; espera = null; clearTimeout(x.t); x.ok(e.data); }
});
const testar = (m, codigo) => new Promise(ok => {
  const chave = 'c' + (++conta) + Math.random().toString(36).slice(2);
  if (espera) clearTimeout(espera.t);
  espera = { chave, ok, t: setTimeout(() => { espera = null; ok({ res: m.testes.map(() => 'O código não respondeu a tempo.'), erros: [], consola: [] }); }, 6000) };
  el('banca').srcdoc = documento(m, codigo, chave);
});

/* ---------- Diagnóstico em linguagem simples ---------- */
const linhaDe = (s, i) => s.slice(0, i).split('\n').length;
function verHtml(s) {
  const vazios = /^(img|input|br|hr|meta|link|source|area|base|col|wbr|embed|track)$/;
  const t = s.replace(/<!--[\s\S]*?(-->|$)/g, x => x.replace(/[^\n]/g, ' '));
  const p = [], re = /<\s*(\/?)\s*([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^'">])*)(>?)/g;
  let m;
  while ((m = re.exec(t))) {
    const nome = m[2].toLowerCase(), l = linhaDe(t, m.index);
    if (!m[4] || m[3].includes('<')) return `Linha ${l}: há uma etiqueta que não ficou completa.`;
    if (vazios.test(nome)) continue;
    if (!m[1]) p.push([nome, l]);
    else {
      const u = p.pop();
      if (!u) return `Linha ${l}: há um fecho a mais.`;
      if (u[0] !== nome) return `Linha ${u[1]}: este elemento não está bem fechado.`;
    }
  }
  const u = p.pop();
  return u ? `Linha ${u[1]}: este elemento não está bem fechado.` : '';
}
function verCss(s) {
  const t = s.replace(/\/\*[\s\S]*?(\*\/|$)/g, x => x.replace(/[^\n]/g, ' '));
  const a = (t.match(/{/g) || []).length, f = (t.match(/}/g) || []).length;
  if (a !== f) return a > f ? 'Há uma regra por fechar.' : 'Há mais chavetas a fechar do que a abrir.';
  const re = /{([^{}]*)}/g; let m;
  while ((m = re.exec(t))) {
    let i = m.index + 1;
    for (const d of m[1].split(';')) {
      const x = d.trim(), l = linhaDe(t, i + d.length - d.trimStart().length); i += d.length + 1;
      if (!x) continue;
      const q = x.indexOf(':');
      if (q < 0) return `Linha ${l}: o browser não percebe esta linha e saltou-a.`;
      if (/\n[\s\S]*:/.test(x.slice(q))) return `Linha ${l}: o browser não percebe onde esta linha acaba.`;
      const p = x.slice(0, q).trim(), v = x.slice(q + 1).replace(/!important/, '').trim();
      if (!CSS.supports(p, 'initial')) return `Linha ${l}: o browser não conhece esta propriedade e saltou a linha.`;
      if (!CSS.supports(p, v)) return `Linha ${l}: o browser não aceita este valor e saltou a linha.`;
    }
  }
  return '';
}
function verJs(e) {
  const m = e.m.replace(/^Uncaught\s+/, ''), onde = e.l ? `Linha ${e.l}: ` : '';
  let x;
  if (/CICLO/.test(m)) return 'O código entrou num ciclo que nunca acaba.';
  if ((x = /ReferenceError: (?:Can't find variable: )?([\w$]+)/.exec(m))) return `${onde}"${x[1]}" não existe. Confirma o nome, incluindo maiúsculas, ou se faltam aspas.`;
  if (/null/.test(m) && /TypeError/.test(m)) return `${onde}o seletor não encontrou nenhum elemento. Confirma o texto dentro de querySelector.`;
  if ((x = /TypeError: ([\w$.]+).* is not a function/.exec(m))) return `${onde}"${x[1]}" não é uma função. Confirma o nome.`;
  if (/constant|read.?only/i.test(m)) return `${onde}um valor criado com const não pode ser alterado.`;
  if (/already been declared|redeclaration|duplicate/i.test(m)) return `${onde}esse nome já foi usado noutro const ou let.`;
  if (/end of (input|script)/i.test(m)) return `${onde}o código acaba a meio. Falta fechar um parêntese ou uma chaveta.`;
  if (/missing \)/.test(m)) return `${onde}falta fechar um parêntese.`;
  if (/SyntaxError/.test(m)) return `${onde}o JavaScript não percebeu esta parte. Procura aspas, parênteses, chavetas ou vírgulas em falta.`;
  return onde + m;
}

/* ---------- Editor ---------- */
const area = el('codigo');
function colorir(s, lang) {
  const re = lang === 'html' ? /(<!--[\s\S]*?(?:-->|$))|("[^"\n]*")|(<\/?[a-zA-Z][\w-]*|\/?>)/g
    : lang === 'css' ? /(\/\*[\s\S]*?(?:\*\/|$))|("[^"\n]*")|([\w-]+(?=\s*:))|(#?\b\d[\w.%]*)/g
    : /(\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|("[^"\n]*"|'[^'\n]*'|`[^`]*`)|\b(const|let|var|function|return|if|else|for|while|of|in|new|true|false|null)\b|\b(\d+)\b/g;
  let r = '', i = 0, m;
  while ((m = re.exec(s))) { r += esc(s.slice(i, m.index)); const c = m[1] ? 'c' : m[2] ? 's' : m[3] ? 'k' : 'n'; r += `<span class="${c}">${esc(m[0])}</span>`; i = re.lastIndex; }
  return r + esc(s.slice(i));
}
let M = MISSOES[0], aba = 1, objetivo = false, adiar;
function pintar() {
  const s = area.value, lang = aba === 2 ? 'html' : M.lang;
  el('cor').innerHTML = colorir(s, lang) + '\n';
  el('numeros').textContent = s.split('\n').map((_, i) => i + 1).join('\n');
}
function mostrarPainel() { el('painel').srcdoc = documento(M, objetivo ? M.sol : codigoAtual(), ''); }
const codigoAtual = () => S.codigo[M.v] ?? M.inicio;
area.addEventListener('input', () => {
  S.codigo[M.v] = area.value; pintar(); guardar();
  if (M.lang !== 'js') { clearTimeout(adiar); adiar = setTimeout(() => { trocar(false); }, 300); }
});
let sairComTab = false;
area.addEventListener('keydown', e => {
  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); correr(); return; }
  if (e.key === 'Escape') { sairComTab = true; return; }
  if (area.readOnly) return;
  const por = t => { e.preventDefault(); if (!document.execCommand('insertText', false, t)) { area.setRangeText(t, area.selectionStart, area.selectionEnd, 'end'); area.dispatchEvent(new Event('input')); } };
  if (e.key === 'Tab' && !e.shiftKey && !sairComTab) por('  ');
  else if (e.key === 'Enter' && !e.isComposing) { const l = area.value.slice(0, area.selectionStart).split('\n').pop(); por('\n' + /^\s*/.exec(l)[0] + (/[{(]\s*$/.test(l) ? '  ' : '')); }
  if (e.key !== 'Shift') sairComTab = false;
});
function abrirAba(n) {
  aba = n; area.readOnly = n === 2 || (AVAL && (Avaliacao.fechada(M) || Avaliacao.porTrocar(M))); area.value = n === 2 ? M.html : codigoAtual();
  el('aba1').setAttribute('aria-selected', n === 1); el('aba2').setAttribute('aria-selected', n === 2); pintar();
}
el('aba1').onclick = () => abrirAba(1); el('aba2').onclick = () => abrirAba(2);
function trocar(o) { objetivo = o; el('verMeu').setAttribute('aria-pressed', !o); el('verObjetivo').setAttribute('aria-pressed', o); mostrarPainel(); }
el('verMeu').onclick = () => trocar(false); el('verObjetivo').onclick = () => trocar(true);

/* ---------- Estação ---------- */
const centros = {};
function medir() {
  for (const p in NOMES) { const b = el('p-' + p).getBBox(); const x = b.x + b.width / 2 - 490, y = b.y + b.height / 2 - 250, a = -8 * Math.PI / 180; centros[p] = { x: 490 + x * Math.cos(a) - y * Math.sin(a), y: 250 + x * Math.sin(a) + y * Math.cos(a), w: b.width / 2 + 12, h: b.height / 2 + 12 }; }
}
// Ponto da órbita, em graus, onde começa cada missão: da América do Norte ao Brasil de dia, depois o pôr do sol e a noite.
const fasesOrbita = [139, 131, 142, 146, 150, 154, 158, 161, 164, 167, 170, 173, 176, 179, 183, 187, 192, 232, 384, 398];
setInterval(() => { if (!temCinema || !cena.hidden || document.hidden) return; const p = Cinema.onde, g = (x, a, b) => Math.abs(x).toLocaleString('pt-PT', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + '° ' + (x < 0 ? b : a); el('lugar').textContent = `Sobre ${g(p.lat, 'N', 'S')}, ${g(p.lon, 'E', 'O')}`; }, 500);
function viva() {
  if (!temCinema || !cena.hidden) return;
  const prontas = {}; for (const m of MISSOES) if (S.feitas[m.id]) prontas[m.parte] = true;
  const f = !!S.feitas[M.id], k = el('marca'); k.hidden = false; k.className = f ? 'ok' : ''; k.lastElementChild.textContent = `${NOMES[M.parte]}: ${f ? 'nominal' : 'avaria'}`;
  Cinema.missao(M.parte, prontas, (x, y, r) => { k.style.transform = `translate(${x}px,${y}px)`; k.style.setProperty('--r', 2 * r + 'px'); }, fasesOrbita[MISSOES.indexOf(M)]);
}
function estacao() {
  const feita = !!S.feitas[M.id];
  for (const m of MISSOES) el('p-' + m.parte).classList.toggle('off', !S.feitas[m.id]);
  viva();
  const c = centros[M.parte], t = `${NOMES[M.parte]}: ${feita ? 'nominal' : 'avaria'}`, w = t.length * 9.2 + 26, { x, y } = c;
  const cima = y - c.h > 130, ly = cima ? y - c.h - 62 : y + c.h + 28, lx = Math.max(14, Math.min(966 - w, x - w / 2)), k = 13;
  const q = (sx, sy) => `M${x + sx * c.w} ${y + sy * (c.h - k)}V${y + sy * c.h}H${x + sx * (c.w - k)}`;
  el('aviso').setAttribute('class', feita ? 'ok' : '');
  el('aviso').innerHTML = `<path d="${q(-1, -1)}${q(1, -1)}${q(-1, 1)}${q(1, 1)}" fill="none" stroke="currentColor" stroke-width="1.8"/><path class="caixa" d="M${x} ${cima ? y - c.h : y + c.h}V${cima ? ly + 34 : ly}" stroke="currentColor" stroke-width="1.5"/><rect class="caixa" x="${lx}" y="${ly}" width="${w}" height="34" fill="#0a0c0d" stroke="currentColor" stroke-width="1.5"/><text x="${lx + w / 2}" y="${ly + 23}" text-anchor="middle" font-size="17" fill="currentColor">${t}</text>`;
  el('legenda').textContent = t;
  el('estado').textContent = feita ? 'nominal' : 'avaria'; el('estado').style.color = feita ? '' : 'var(--alerta)';
  el('rep').textContent = AVAL ? Avaliacao.num(Avaliacao.nota()) + ' de 20' : total();
  el('abrirMapa').textContent = `Missões ${AVAL ? Avaliacao.respondidas() : Object.keys(S.feitas).length}/${MISSOES.length}`;
}

/* ---------- Missão ---------- */
const hora = () => new Date().toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' });
function registar(texto, tipo = '') {
  const d = document.createElement('div'); d.className = tipo;
  d.innerHTML = `<time>${hora()}</time><span>${esc(texto)}</span>`;
  el('registo').append(d); el('registo').scrollTop = 1e6;
}
function listarTestes(res) {
  const nomes = [...(M.lang === 'html' ? ['Etiquetas bem fechadas'] : M.lang === 'css' ? ['Chavetas bem fechadas'] : []), ...M.testes.map(t => t[0])];
  el('testes').innerHTML = nomes.map((n, i) => { const r = res && res[i]; return `<li style="--i:${i}" class="${r === true ? 'ok' : r ? 'mau' : ''}">${esc(n)}<span>${r === true ? 'Passou' : r ? 'Falhou' : 'Por executar'}</span>${r && r !== true ? `<p>${esc(r)}</p>` : ''}</li>`; }).join('');
}
function verPistas() {
  const n = S.pistas[M.v] || 0, livre = !!S.feitas[M.id], ex = M.nivel === 'Exame', b = el('pedirPista');
  if (AVAL) { const f = Avaliacao.fechada(M) || Avaliacao.porTrocar(M); b.hidden = !Avaliacao.temPista(M); b.disabled = false; b.textContent = 'Ver pista'; el('experimentar').hidden = f || M.lang !== 'js'; el('repor').hidden = f; el('pista').innerHTML = `<p>${Avaliacao.situacao(M)}</p>` + (Avaliacao.viuPista(M) ? `<p>Pista: ${esc(M.pistas[0])}</p>` : ''); return; }
  const max = M.pistas.length, sol = n >= max;
  b.hidden = ex || n > max || !!S.ok[M.v]; el('outraVersao').hidden = !livre;
  b.disabled = sol && !S.tentou[M.v]; // a solução só depois de uma tentativa
  b.textContent = !sol ? `Pedir pista ${n + 1} de ${max}${livre ? '' : ' (−15)'}` : S.tentou[M.v] ? `Ver solução${livre ? '' : ' (−35)'}` : 'Solução só depois de tentares';
  el('pista').innerHTML = ex ? '<p>Exame sem pistas nem manual. Podes voltar às missões anteriores para rever a matéria.</p>' : M.pistas.slice(0, n).map(p => `<p>${esc(p)}</p>`).join('') + (n > max ? `<pre class="exemplo">${esc(M.sol)}</pre>` : '');
}
el('pedirPista').onclick = () => { if (AVAL) { Avaliacao.darPista(M); guardar(); return verPistas(); } S.pistas[M.v] = Math.min(M.pistas.length + 1, (S.pistas[M.v] || 0) + 1); guardar(); verPistas(); };
el('outraVersao').onclick = () => { abrir(Sorteio.trocar(S, M)); scrollTo(0, 0); };
const seguinte = () => { const i = MISSOES.indexOf(M); return MISSOES.slice(i + 1).concat(MISSOES.slice(0, i)).find(m => AVAL ? !Avaliacao.fechada(m) : !S.feitas[m.id]); };
function botao(prox) { const b = el('correr'); b.dataset.prox = prox ? '1' : ''; b.textContent = prox ? (AVAL && Avaliacao.porTrocar(M) ? 'Passar à segunda tentativa' : seguinte() ? 'Próxima missão' : AVAL ? 'Ver relatório' : 'Ver todas as missões') : AVAL ? 'Entregar resposta' : 'Executar testes'; }

const confirma = m => FALAS['f-' + m.v] ? 'f-' + m.v : 'f-' + m.id;
let aCorrer = false;
async function correr() {
  if (aCorrer || (AVAL && (Avaliacao.fechada(M) || Avaliacao.porTrocar(M)))) return;
  if (AVAL && codigoAtual().trim() === M.inicio.trim()) { registar('Editor: ainda não alteraste o código. A tentativa não foi gasta.', 'mau'); return; }
  aCorrer = true; el('correr').disabled = true;
  if (aba === 2) abrirAba(1);
  const m = M, cod = codigoAtual();
  const r = await testar(m, cod);
  aCorrer = false; el('correr').disabled = false;
  if (m !== M) return;
  const res = r.res.slice();
  let diag = m.lang === 'css' ? verCss(cod) : '';
  if (m.lang === 'html') res.unshift(!cod.replace(/<!--[\s\S]*?-->/g, '').trim() ? 'O ficheiro ainda está vazio.' : verHtml(cod) || true);
  if (m.lang === 'css') { const ch = /chavetas|por fechar/.test(diag); res.unshift(!cod.replace(/\/\*[\s\S]*?\*\//g, '').trim() ? 'O ficheiro ainda está vazio.' : ch ? diag : true); if (ch) diag = ''; }
  if (r.erros[0]) diag = verJs(r.erros[0]);
  const semResposta = AVAL && r.res.length && r.res.every(x => x === 'O código não respondeu a tempo.');
  if (semResposta) { registar('Editor: a verificação não respondeu a tempo. A tentativa não foi gasta. Entrega outra vez.', 'mau'); return; }
  listarTestes(res); trocar(false);
  r.consola.forEach(c => registar('Consola: ' + c));
  if (diag) registar('Editor: ' + diag, 'mau');
  if (AVAL) {
    const certa = res.every(x => x === true), nomes = [...document.querySelectorAll('#testes li')].map(x => x.firstChild.textContent), e = Avaliacao.entregar(m, certa, cod, nomes.filter((_, i) => res[i] !== true));
    guardar(); estacao(); verPistas(); abrirAba(1); botao(e.e != null || Avaliacao.porTrocar(m)); Som.efeito(certa ? 'certo' : 'errado');
    if (certa) { registar(`Telemetria: ${m.feito} ${Avaliacao.situacao(m)}`, 'ok'); Som.efeito('servo'); Som.falar(confirma(m)); }
    else registar(`Testes: ${res.filter(x => x !== true).length} de ${res.length} por cumprir. ${Avaliacao.situacao(m)}`, 'mau');
    if (S.fim) setTimeout(Avaliacao.relatorio, 1200);
  } else if (res.every(x => x === true)) {
    const nova = !S.feitas[m.id];
    S.ok[m.v] = true; if (nova) S.feitas[m.id] = premio(m);
    guardar(); estacao(); verPistas(); botao(true);
    registar('Telemetria: ' + m.feito + (nova ? ` Reputação +${S.feitas[m.id]}.` : ''), 'ok');
    Som.efeito('certo'); Som.efeito('servo'); Som.falar(...[confirma(m)].concat(nova && !seguinte() ? ['fim'] : []));
    if (nova && !seguinte()) registar('Operações: a estação está toda nominal. Excelente turno.', 'ok');
  } else { S.tentou[m.v] = true; guardar(); verPistas(); const n = res.filter(x => x !== true).length; registar(`Testes: ${n} de ${res.length} ${n === 1 ? 'falhou' : 'falharam'}. Podes tentar as vezes que quiseres.`); Som.efeito('errado'); if (Math.random() < .34) Som.falar('falha'); const b = el('testes').parentElement; b.classList.remove('abalo'); b.offsetWidth; b.classList.add('abalo'); }
  const pn = el('painel'); pn.classList.remove('varrer'); pn.offsetWidth; pn.classList.add('varrer');
}
el('correr').onclick = () => { if (el('correr').dataset.prox) { if (AVAL && Avaliacao.porTrocar(M)) { abrir(M); scrollTo(0, 0); return; } const p = seguinte(); p ? entrar(p) : AVAL ? Avaliacao.relatorio() : abrirMapa(); } else correr(); };
area.addEventListener('input', () => botao(false));
el('repor').onclick = () => { S.codigo[M.v] = M.inicio; guardar(); abrirAba(1); botao(false); listarTestes(); trocar(false); };

function abrir(m) {
  if (AVAL && Avaliacao.porTrocar(m)) m = Sorteio.trocar(S, m); // a segunda tentativa é com outra versão
  M = m; S.atual = m.id; Sorteio.vista(S, m); guardar();
  const grupo = MISSOES.filter(x => x.lang === m.lang);
  el('titulo').textContent = m.titulo;
  el('sub').textContent = `${LINGUAS[m.lang]}, missão ${grupo.indexOf(m) + 1} de ${grupo.length}. ${{ Completar: 'Completa o código', Corrigir: 'Corrige o erro', Escrever: 'Escreve de raiz', Exame: 'Exame do módulo' }[m.nivel]}`;
  el('pedido').innerHTML = m.pedido;
  el('ensino').hidden = m.nivel === 'Exame';
  if (el('manual').dataset.l !== m.lang) { const x = MANUAL[m.lang]; el('manual').dataset.l = m.lang; el('ensino').open = false; el('nomeManual').textContent = `Manual de ${LINGUAS[m.lang]}`; el('manual').innerHTML = `<p>${esc(x.intro)}</p>` + x.partes.map(([t, l]) => `<h3>${t}</h3><dl>${l.map(([c, d]) => `<dt>${esc(c)}</dt><dd>${esc(d)}</dd>`).join('')}</dl>`).join(''); }
  el('aba1').textContent = m.ficheiro; el('aba2').hidden = m.lang === 'html';
  el('registo').innerHTML = '';
  registar(S.feitas[m.id] ? `Telemetria: sistema nominal.${AVAL ? '' : S.ok[m.v] ? ' Podes treinar outra versão desta missão.' : ' Esta versão é só para treinar: não muda a reputação.'}` : `Telemetria: avaria em ${NOMES[m.parte]}.`, S.feitas[m.id] ? 'ok' : 'mau');
  if (m.nivel === 'Exame' && !AVAL) registar('Operações: esta é contigo. Junta o que aprendeste neste módulo.');
  abrirAba(1); listarTestes(); verPistas(); botao(AVAL && Avaliacao.fechada(m)); trocar(false); estacao();
  if (cena.hidden) { if (S.feitas[m.id]) Som.calar(); else { Som.efeito('alarme'); Som.falar('p-' + m.v); } }
  if (!AVAL && location.hash !== '#' + m.id) history.replaceState(null, '', '#' + m.id);
}
// Abre a missão, com o briefing da linguagem antes se ainda não foi visto.
function entrar(m) { if (!AVAL && !S.briefings[m.lang]) briefing(m.lang, m); else { abrir(m); scrollTo(0, 0); } }

/* ---------- Mapa de missões ---------- */
const mapa = el('mapa');
function abrirMapa() {
  el('lista').innerHTML = Object.keys(LINGUAS).map(l => `<section><div class="fila" style="justify-content:space-between"><h3>${LINGUAS[l]}</h3>${AVAL ? '' : `<button type="button" class="simples" data-b="${l}">Briefing</button>`}</div><ol>${MISSOES.filter(m => m.lang === l).map(m => `<li><button type="button" data-m="${m.id}" aria-current="${m === M}"><span>${m.titulo}</span><span class="${S.feitas[m.id] ? 'feita' : ''}">${AVAL ? Avaliacao.etiqueta(m) : S.feitas[m.id] ? '+' + S.feitas[m.id] : m.nivel}</span></button></li>`).join('')}</ol></section>`).join('');
  apagarCerto(false);
  if (!mapa.open) mapa.showModal();
}
el('abrirMapa').onclick = abrirMapa; el('fecharMapa').onclick = () => mapa.close();
el('lista').onclick = e => { const b = e.target.closest('button'); if (!b) return; mapa.close(); if (b.dataset.b) briefing(b.dataset.b); else entrar(MISSOES.find(m => m.id === b.dataset.m)); };
let certo = false;
function apagarCerto(v) { certo = v; el('apagar').textContent = v ? 'Carrega outra vez: o progresso atual apaga-se' : 'Novo turno, com outras missões'; }
el('apagar').onclick = () => { if (!certo) return apagarCerto(true); S = { ...S, feitas: {}, codigo: {}, pistas: {}, tentou: {}, ok: {}, versao: {} }; Sorteio.montar(S); guardar(); mapa.close(); abrir(MISSOES[0]); };
el('reverVoo').onclick = () => { mapa.close(); voar(false); };

/* ---------- Abertura e lançamento ---------- */
const cena = el('cena');
/* Rádio: legenda e ondas enquanto alguém fala */
const radio = el('radio'), ctx = el('ondas').getContext('2d');
Som.ouvir((id, texto) => {
  radio.hidden = !id || /^n\d/.test(id); if (!id) return;
  el('quem').textContent = id.startsWith('p-') ? 'Tripulação' : id === 'controlo' || cena.hidden === false ? 'Controlo de voo' : 'Operações'; el('fala').textContent = texto;
  const onda = () => { if (radio.hidden) return; const d = Som.ondas(); ctx.clearRect(0, 0, 88, 36); ctx.fillStyle = '#e6e8e5'; for (let i = 0; i < 11; i++) { const h = d ? 3 + d[2 + i * 3] / 255 * 33 : 3; ctx.fillRect(i * 8, 18 - h / 2, 4, h); } requestAnimationFrame(onda); }; onda();
});
let som = true; try { som = localStorage.getItem(TREINO + '-som') !== 'nao'; } catch {}
function porSom(v) { som = v; Som.ligar(v); for (const b of [el('som'), el('somJogo')]) { b.setAttribute('aria-pressed', v); b.textContent = v ? 'Som ligado' : 'Som desligado'; } try { localStorage.setItem(TREINO + '-som', v ? 'sim' : 'nao'); } catch {} }
let gesto = false; const primeiroGesto = () => { if (gesto) return; gesto = true; if (som) Som.abrir(); }; for (const x of ['pointerup', 'keydown', 'click']) addEventListener(x, primeiroGesto, true);
el('somJogo').onclick = () => porSom(!som);

function vista(qual) {
  cena.hidden = !qual; (qual ? cena : document.querySelector('.cam')).append(radio); if (temCinema) Cinema.em(el(qual ? 'tela' : 'vivo')); Som.ambiente(!qual); if (!qual) document.querySelector('.cam').classList.toggle('tem3d', temCinema); el('jogo').inert = !!qual; document.body.style.overflow = qual ? 'hidden' : '';
  for (const v of ['abertura', 'voo', 'briefing', 'prova']) el(v).hidden = v !== qual;
}
const cinema = () => carga || (carga = Cinema.preparar(el(cena.hidden ? 'vivo' : 'tela')).then(() => { temCinema = true; if (cena.hidden) { document.querySelector('.cam').classList.add('tem3d'); viva(); } }, e => { console.warn('Sem 3D:', e); }));
function abertura() { vista('abertura'); cinema().then(() => { if (temCinema && !el('abertura').hidden) Cinema.abertura(); }); }
async function voar(primeira) {
  vista('voo'); const f = el('fase').children;
  f[0].textContent = 'A preparar o lançamento'; f[1].textContent = '';
  let saltou = false; const sair = new Promise(r => { el('saltar').onclick = () => { saltou = true; r(); }; });
  await Promise.race([cinema(), sair]);
  if (temCinema && !saltou) {
    el('preto').style.opacity = 1;
    Som.adiantar(['controlo', 'n5', 'n4', 'n3', 'n2', 'n1', 'descolagem', 'maxq', 'meco', 'separacao', 'segundo', 'coifa', 'orbita', 'chegada']);
    f[0].textContent = 'A carregar a vista orbital'; await Promise.race([Cinema.texturas(), sair, new Promise(r => setTimeout(r, 8000))]);
    await Promise.race([sair, Cinema.lancar({
      fase: (t, p, id) => { f[0].textContent = t; f[1].textContent = p; for (const x of f) { x.style.animation = 'none'; x.offsetWidth; x.style.animation = ''; } if (FALAS[id]) Som.falar(id); if (id === 'separacao' || id === 'coifa') Som.efeito('separar'); },
      contagem: n => { if (n > 5 || n < 1) { el('conta').textContent = ''; if (n > 5) Som.efeito('contagem'); return; } const c = el('conta'); c.textContent = n; c.classList.remove('bate'); c.offsetWidth; c.classList.add('bate'); Som.falar('n' + n); },
      motor: n => Som.motor(n),
      telemetria: (t, a, v) => { el('tT').textContent = t; el('tA').textContent = a; el('tV').textContent = v; },
      preto: o => { el('preto').style.opacity = o; } })]);
  }
  if (temCinema) Cinema.parar();
  Som.motor(0); Som.calar(); el('conta').textContent = '';
  S.abertura = true; guardar();
  if (primeira) briefing('html'); else { vista(null); abrir(M); }
}
el('lancar').onclick = () => voar(true);
el('saltarTudo').onclick = () => { S.abertura = true; guardar(); briefing('html'); };
el('som').onclick = () => porSom(!som);

/* ---------- Briefings ---------- */
const COD_HTML = ['<h1>Cabina</h1>', '<p>21 °C a bordo</p>', '<button>Verificar</button>'];
const BRIEF = {
  html: { titulo: 'Briefing de HTML: a estrutura', p1: 'Tudo o que vês num ecrã da estação começa em HTML. É a linguagem que diz o que existe na página: um título, um parágrafo, uma lista, um formulário.', p2: 'Os módulos da estação perderam as suas páginas. Vais escrever e corrigir a estrutura de oito, até ao exame no módulo de culturas.', codigo: COD_HTML,
    passos: [[0, 'Cada etiqueta diz o que é o conteúdo. O h1 é o título principal.'], [1, 'O p é um parágrafo de texto normal.'], [2, 'O button é um botão. Já aparece, mas ainda não faz nada: isso é trabalho para o JavaScript.']] },
  css: { titulo: 'Briefing de CSS: o aspeto', p1: 'O HTML disse o que existe. O CSS decide como se vê: cores, tamanhos, espaços e a posição de cada coisa no ecrã.', p2: 'Sem estilos, os painéis de energia e de temperatura são ilegíveis. Vais repor quatro asas solares e quatro radiadores, até à emergência final.', codigo: ['h1 { text-align: center; }', 'p { font-size: 26px; }', '.painel { border: 2px solid teal; }', 'button { border-radius: 20px; }'],
    passos: [[0, 'Uma regra escolhe um elemento e muda-lhe uma propriedade. Aqui, o título passa para o centro.'], [1, 'O tamanho do texto ajuda a ver primeiro o que importa.'], [2, 'O ponto antes do nome quer dizer que a regra é para uma classe. O painel ganhou uma moldura.'], [3, 'O mesmo HTML ganhou outro aspeto, sem mudar uma palavra do conteúdo.']] },
  js: { titulo: 'Briefing de JavaScript: o comportamento', p1: 'O HTML dá a estrutura e o CSS dá o aspeto. O JavaScript faz a página reagir: responde a cliques, faz contas e toma decisões.', p2: 'Faltam os sistemas que se mexem: a logística, o braço robótico, a antena e o suporte de vida. São quatro missões e a última é a mais exigente do turno.', codigo: ['const graus = 34;', 'texto.textContent = graus + " °C";', 'if (graus > 30) {\n  painel.classList.add("quente");\n}'],
    passos: [[0, 'O programa guarda um valor e dá-lhe um nome.'], [1, 'Depois muda o texto que está no ecrã.'], [2, 'E decide: se a temperatura passar dos 30 graus, o painel fica marcado como quente.']] }
};
let relogio, alvo = null;
function demo(l) {
  clearTimeout(relogio);
  const b = BRIEF[l], s = el('dS'), [h, p, i] = s.children;
  el('dC').innerHTML = b.codigo.map(c => `<span class="l">${esc(c)}</span>`).join('');
  s.style.cssText = h.style.cssText = p.style.cssText = i.style.cssText = ''; h.textContent = 'Cabina'; p.textContent = '21 °C a bordo';
  if (l !== 'html') { [h, p, i].forEach(e => e.className = 'v'); } else [h, p, i].forEach(e => e.className = '');
  const aplicar = { html: n => s.children[n].className = 'v',
    css: n => [() => h.style.textAlign = 'center', () => p.style.fontSize = '26px', () => s.style.boxShadow = 'inset 0 0 0 2px teal', () => i.style.borderRadius = '20px'][n](),
    js: n => [() => i.style.transform = 'scale(.94)', () => { i.style.transform = ''; p.textContent = '34 °C'; }, () => { s.style.background = '#4a1a10'; h.style.color = p.style.color = '#ffb49f'; }][n]() }[l];
  if (l === 'js') { s.style.padding = '28px'; p.style.fontSize = '26px'; i.style.borderRadius = '20px'; }
  let n = 0;
  const passo = () => { el('dC').children[b.passos[n][0]].classList.add('on'); aplicar(n); el('dN').textContent = b.passos[n][1]; if (++n < b.passos.length) Som.efeito('tique'), relogio = calmo ? passo() : setTimeout(passo, 3600); };
  el('dN').textContent = ''; if (calmo) passo(); else relogio = setTimeout(passo, 700);
}
let lingua = 'html';
function briefing(l, m) {
  lingua = l; alvo = m || MISSOES.find(x => x.lang === l && !S.feitas[x.id]) || MISSOES.find(x => x.lang === l);
  const b = BRIEF[l]; vista('briefing'); el('briefing').scrollTop = 0;
  el('bT').textContent = b.titulo; el('b1').textContent = b.p1; el('b2').textContent = b.p2;
  el('comecar').textContent = `Começar: ${alvo.titulo}`;
  Som.falar('b-' + l);
  demo(l); cinema().then(() => { if (temCinema && !el('briefing').hidden && lingua === l) Cinema.briefing(l); });
}
el('outraVez').onclick = () => { demo(lingua); if (temCinema) Cinema.briefing(lingua); };
el('comecar').onclick = () => { clearTimeout(relogio); Som.calar(); S.briefings[lingua] = true; guardar(); if (temCinema) vista(null); if (!temCinema) cinema(); abrir(alvo); scrollTo(0, 0); el('titulo').tabIndex = -1; el('titulo').focus({ preventScroll: true }); };

/* ---------- Versão de avaliação ---------- */
function prova() { vista('prova'); Som.calar(); el('nome').value = S.nome || ''; el('turma').value = S.turma || ''; cinema().then(() => { if (temCinema && !el('prova').hidden) Cinema.abertura(); }); }
// Chamada quando a avaliação termina ou recomeça a partir do relatório
function avaliacaoMudou(recomeca) { if (recomeca) Sorteio.montar(S); guardar(); if (recomeca) prova(); abrir(recomeca ? MISSOES[0] : M); }
el('dados').onsubmit = e => {
  e.preventDefault(); const nome = el('nome').value.trim(); el('nomeErro').hidden = !!nome; el('nome').setAttribute('aria-invalid', !nome); if (!nome) return el('nome').focus();
  S.nome = nome; S.turma = el('turma').value.trim(); S.t0 = S.t0 || Date.now(); guardar(); if (temCinema) Cinema.parar(); vista(null); abrir(M); scrollTo(0, 0);
};
if (AVAL) {
  el('experimentar').onclick = () => trocar(false);
  document.title = 'Centro de operações: avaliação'; el('repNome').textContent = 'Pontos'; el('verRelatorio').hidden = false; el('verRelatorio').onclick = Avaliacao.relatorio; Avaliacao.montar();
  el('verObjetivo').parentElement.hidden = el('reverVoo').hidden = el('apagar').hidden = el('irAvaliacao').hidden = true; el('irTreino').hidden = false;
  el('mapaP').textContent = 'Podes responder por qualquer ordem. Uma missão fecha quando acertas ou quando falhas a segunda tentativa.';
}

/* ---------- Arranque ---------- */
addEventListener('hashchange', () => { if ((location.hash === '#avaliacao') !== AVAL) return location.reload(); const m = MISSOES.find(x => '#' + x.id === location.hash); if (m && m !== M) { if (temCinema) Cinema.parar(); vista(null); entrar(m); } });
function iniciar(d) {
  carregar(d && d.S);
  medir();
  if (AVAL) { if (!S.t0) cena.hidden = false; abrir(MISSOES.find(m => m.id === S.atual)); if (!S.t0) prova(); else { cinema(); if (S.fim) Avaliacao.relatorio(); } porSom(som); return; }
  const pedida = MISSOES.find(m => '#' + m.id === location.hash);
  const intro = !S.abertura && !pedida, brief = !intro && !S.briefings[(pedida || MISSOES.find(m => m.id === S.atual)).lang] && !pedida;
  if (intro || brief) cena.hidden = false; // o jogo monta-se por trás, em silêncio
  abrir(pedida || MISSOES.find(m => m.id === S.atual));
  if (intro) abertura();
  else if (brief) briefing(M.lang, M);
  else cinema();
  porSom(som);
}
const quente = window.claude && window.claude.hot;
if (quente && quente.snapshot) quente.snapshot(() => ({ S }));
if (quente && quente.ready) quente.ready(iniciar); else iniciar((quente && quente.data) || {});
}
