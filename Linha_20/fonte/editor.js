/* Editor de código local: números de linha, cores, indentação e pares de sinais.
   É uma caixa de texto normal por cima de uma cópia colorida, por isso funciona com teclado, toque e leitor de ecrã. */
export const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const R = {
  js: /(\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|('(?:\\.|[^'\\\n])*'?|"(?:\\.|[^"\\\n])*"?|`(?:\\.|[^`\\])*`?)|\b(const|let|var|function|return|if|else|true|false|null)\b|\b(\d+(?:\.\d+)?)\b|([A-Za-z_$][\w$]*)(?=\s*\()|([{}()[\];,.=+\-*/<>!]+)/g,
  css: /(\/\*[\s\S]*?(?:\*\/|$))|("[^"\n]*"?|'[^'\n]*'?)|(#[0-9a-fA-F]{3,8}\b)|(-?\b\d+(?:\.\d+)?(?:px|em|rem|%)?)|([\w-]+)(?=\s*:)|([.#][A-Za-z][\w-]*)|([{}:;,>]+)/g
};
const CL = { js: ['com', 'txt', 'pal', 'num', 'fun', 'sin'], css: ['com', 'txt', 'num', 'num', 'pro', 'sel', 'sin'] };
function pinta(s, l) { let r = '', u = 0; for (const m of s.matchAll(R[l])) { const i = m.slice(1).findIndex(x => x !== undefined); r += esc(s.slice(u, m.index)) + `<span class="c-${CL[l][i]}">${esc(m[0])}</span>`; u = m.index + m[0].length } return r + esc(s.slice(u)) }
function html(s) { let r = '', u = 0; for (const m of s.matchAll(/(<!--[\s\S]*?(?:-->|$))|(<\/?)([\w-]*)([^<>]*)(>?)/g)) { r += esc(s.slice(u, m.index)); u = m.index + m[0].length; if (m[1]) r += `<span class="c-com">${esc(m[1])}</span>`; else r += `<span class="c-sin">${esc(m[2])}</span><span class="c-pal">${m[3]}</span>` + m[4].replace(/([\w-]+)(=)?("[^"]*"?|'[^']*'?)?|[\s\S]/g, (t, a, i, v) => a ? `<span class="c-pro">${esc(a)}</span>${i || ''}${v ? `<span class="c-txt">${esc(v)}</span>` : ''}` : esc(t)) + (m[5] ? '<span class="c-sin">&gt;</span>' : '') } return r + esc(s.slice(u)) }
/* mistura de HTML e CSS separados por uma linha em branco */
export const cores = (s, l) => { if (l === 'css' && s.trimStart()[0] === '<') { const i = s.indexOf('\n\n'); return html(s.slice(0, i)) + '\n\n' + pinta(s.slice(i + 2), 'css') } return l === 'html' ? html(s) : pinta(s, l) };

const PAR = { '(': ')', '{': '}', '[': ']', '"': '"', "'": "'", '`': '`' };
let serie = 0;
export function criaEditor({ valor = '', l = 'js', rotulo = 'Código', dica = '', aoMudar }) {
  const id = 'ed' + ++serie, d = document.createElement('div'); d.className = 'editor'; const teclas = { html: ['<', '>', '/', '=', '"', '#'], css: ['{', '}', ':', ';', '#', '-'], js: ["'", '(', ')', '{', '}', '.', '#', ';', '=>'] }[l];
  d.innerHTML = `<div class="ed-topo"><label for="${id}">${rotulo}</label><span class="ed-ling">${{ html: 'HTML', css: 'CSS', js: 'JavaScript' }[l]}</span></div><div class="ed-corpo"><div class="ed-num" aria-hidden="true"></div><div class="ed-area"><pre aria-hidden="true"><code></code></pre><textarea id="${id}" spellcheck="false" autocomplete="off" autocapitalize="off" autocorrect="off" wrap="off" aria-describedby="${id}d" placeholder="${esc(dica)}"></textarea></div></div><div class="ed-teclas" role="group" aria-label="Inserir sinais">${teclas.map(t => `<button type="button" tabindex="-1" data-t="${esc(t)}">${esc(t)}</button>`).join('')}</div><p class="ed-ajuda" id="${id}d">A tecla Tab indenta. Para sair do editor com o teclado, carrega em Esc e depois em Tab.</p>`;
  const ta = d.querySelector('textarea'), co = d.querySelector('code'), nu = d.querySelector('.ed-num'), pr = d.querySelector('pre'); let livre = false, erro = 0;
  const desenha = () => { const v = ta.value, n = v.split('\n').length; co.innerHTML = cores(v, l) + '\n'; nu.innerHTML = Array.from({ length: n }, (_, i) => `<span${i + 1 === erro ? ' class="ed-erro"' : ''}>${i + 1}</span>`).join(''); ta.style.height = 'auto'; const h = Math.max(3, n) * 1.55 + 1.2; d.querySelector('.ed-corpo').style.setProperty('--h', h + 'em'); ta.style.height = '' };
  const mudou = () => { erro = 0; desenha(); aoMudar?.(ta.value) };
  /* insere mantendo a possibilidade de anular (Ctrl+Z) */
  const insere = (t, a = t.length, b = a) => { const s = ta.selectionStart; if (!document.execCommand('insertText', false, t)) { ta.setRangeText(t, s, ta.selectionEnd, 'end'); mudou() } ta.setSelectionRange(s + a, s + b) };
  ta.addEventListener('input', mudou); ta.addEventListener('scroll', () => { pr.style.transform = `translateX(${-ta.scrollLeft}px)` }); ta.addEventListener('blur', () => livre = false);
  ta.addEventListener('keydown', e => {
    if (e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return; const s = ta.selectionStart, f = ta.selectionEnd, v = ta.value, dep = v[f] || '', ant = v[s - 1] || '';
    if (e.key === 'Escape') { livre = true; e.stopPropagation(); return } if (e.key === 'Tab') { if (livre) return; e.preventDefault(); const i = v.lastIndexOf('\n', s - 1) + 1; if (e.shiftKey) { const n = /^ {0,2}/.exec(v.slice(i))[0].length; if (n) { ta.setSelectionRange(i, i + n); document.execCommand('delete') || (ta.setRangeText(''), mudou()); ta.setSelectionRange(Math.max(i, s - n), Math.max(i, f - n)) } } else insere('  '); return } livre = false;
    if (e.key === 'Enter') { const i = v.lastIndexOf('\n', s - 1) + 1, ind = /^ */.exec(v.slice(i, s))[0], ab = ant === '{'; e.preventDefault(); if (ab && dep === '}') insere(`\n${ind}  \n${ind}`, ind.length + 3); else insere('\n' + ind + (ab ? '  ' : '')); return }
    if (e.key === 'Backspace' && s === f && PAR[ant] && PAR[ant] === dep) { e.preventDefault(); ta.setSelectionRange(s - 1, s + 1); document.execCommand('delete') || (ta.setRangeText(''), mudou()); return }
    /* a chaveta que o editor já fechou mais abaixo: escrevê-la outra vez só passa por cima */
    if (e.key === '}' && s === f && /^\s*\n\s*\}/.test(v.slice(s)) && /^\s*$/.test(v.slice(v.lastIndexOf('\n', s - 1) + 1, s)) && v.split('{').length === v.split('}').length) { e.preventDefault(); const a = v.lastIndexOf('\n', s - 1), q = s + v.slice(s).indexOf('}') + 1; ta.setSelectionRange(a, q); const i = /[ ]*\}$/.exec(v.slice(a, q))[0]; document.execCommand('insertText', false, '\n' + i) || (ta.setRangeText('\n' + i, a, q, 'end'), mudou()); return }
    if (s === f && dep === e.key && /[)}\]"'`]/.test(e.key)) { e.preventDefault(); ta.setSelectionRange(s + 1, s + 1); return }
    if (PAR[e.key] && (s !== f || !dep || /[\s)}\];,>]/.test(dep)) && !(/["'`]/.test(e.key) && s === f && /[\w"'`]/.test(ant))) { e.preventDefault(); const m = v.slice(s, f); insere(e.key + m + PAR[e.key], 1, 1 + m.length) }
  });
  d.querySelector('.ed-teclas').addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (!b) return; e.preventDefault(); ta.focus(); insere(b.dataset.t) });
  ta.value = valor; desenha(); return { el: d, ta, get valor() { return ta.value }, set valor(v) { ta.value = v; mudou() }, marca(n) { erro = n || 0; desenha() }, foco() { ta.focus() } };
}
