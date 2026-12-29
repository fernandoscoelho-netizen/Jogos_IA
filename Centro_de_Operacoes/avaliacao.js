'use strict';
// Versão de avaliação: pontuação, relatório no ecrã e relatório em PDF.
// Abre com index.html#avaliacao e guarda tudo à parte do treino livre.
const Avaliacao = (() => {
const PONTOS = { 1: 1, 2: .25, 0: 0 }, NOMES = { 1: 'À primeira', 2: 'À segunda', 0: 'Falhou as duas' }, LINGUAS = { html: 'HTML', css: 'CSS', js: 'JavaScript' };
const num = x => String(x).replace('.', ','), nPts = x => num(x) + (x === 1 ? ' ponto' : ' pontos');
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const el = id => document.getElementById(id);
const data = t => t ? new Date(t).toLocaleString('pt-PT', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'sem registo';
let S, avisar;

/* ---------- Pontuação ---------- */
const novo = () => ({ feitas: {}, codigo: {}, versao: {}, ok: {}, r: {}, t0: null, fim: null, atual: 'html-1' });
const ligar = (estado, mudou) => { S = estado; avisar = mudou; if (!S.r) Object.assign(S, novo(), { nome: '', turma: '', n: 1, antes: [] }); };
const reg = m => S.r[m.id] || { n: 0, e: null, falhas: [] };
const respondida = m => reg(m).e != null;
const fechada = m => !!S.fim || respondida(m);
const pontos = m => respondida(m) ? PONTOS[reg(m).e] : 0;
const nota = () => MISSOES.reduce((s, m) => s + pontos(m), 0);
const conta = e => MISSOES.filter(m => reg(m).e === e).length;
const respondidas = () => MISSOES.filter(respondida).length;
// Regista uma entrega. Devolve o estado da missão depois dela.
function entregar(m, certa, codigo, falhas) {
  const r = S.r[m.id] = { ...reg(m) }; r.codigo = codigo; r.falhas = certa ? [] : falhas; r.tent = [...(r.tent || []), { v: m.v, codigo, falhas: r.falhas }];
  if (certa) { r.e = r.n + 1; S.feitas[m.id] = PONTOS[r.e]; } else if (++r.n >= 2) r.e = 0;
  if (respondidas() === MISSOES.length) S.fim = Date.now();
  return r;
}
// Depois de falhar a primeira tentativa, a missão volta a abrir com outra versão. É falso quando essa versão já está aberta.
const porTrocar = m => { const r = reg(m), t = r.tent || []; return !fechada(m) && r.n === 1 && t.length > 0 && t[t.length - 1].v === m.v; };
// Uma só pista por missão, a mais geral, e só depois de falhar a primeira tentativa. Os exames não têm.
const viuPista = m => !!reg(m).pista, temPista = m => !fechada(m) && !porTrocar(m) && reg(m).n === 1 && !viuPista(m) && m.pistas.length > 0, darPista = m => { if (temPista(m)) S.r[m.id].pista = true; };
const situacao = m => {
  const r = reg(m);
  if (r.e != null) return r.e ? `Missão fechada. Certa ${r.e === 1 ? 'à primeira' : 'à segunda'}: ${nPts(PONTOS[r.e])}.` : 'Missão fechada. Falhou as duas tentativas: 0 pontos.';
  if (S.fim) return 'A avaliação terminou sem resposta nesta missão: 0 pontos.';
  if (porTrocar(m)) return 'Falhaste a primeira tentativa. A segunda é com outra versão desta missão e vale 0,25 pontos.';
  return r.n ? 'Tentativa 2 de 2. Se acertares agora, vale 0,25 pontos.' : 'Tentativa 1 de 2. Se acertares agora, vale 1 ponto.';
};
const etiqueta = m => { const r = reg(m); return r.e != null ? nPts(PONTOS[r.e]) : S.fim ? '0 pontos' : r.n ? '2.ª tentativa' : 'Por responder'; };

/* ---------- Relatório no ecrã ---------- */
let certeza = false;
function relatorio() {
  const falta = MISSOES.length - respondidas(), d = el('relat'); certeza = false;
  el('relT').textContent = S.fim ? 'Avaliação concluída' : falta === 1 ? 'Falta 1 missão' : `Faltam ${falta} missões`;
  el('relC').innerHTML = `<div class="nota"><strong>${num(nota())}</strong><span>${S.fim ? 'em 20 pontos' : `pontos até agora, em ${respondidas()} respondidas`}</span></div>
<p><b>${esc(S.nome)}</b>${S.turma ? `, ${esc(S.turma)}` : ''}. ${conta(1)} à primeira, ${conta(2)} à segunda e ${conta(0)} ${conta(0) === 1 ? 'falhada' : 'falhadas'}${falta && S.fim ? `. ${falta} sem resposta` : ''}.</p>
<div class="mapa">${Object.keys(LINGUAS).map(l => { const g = MISSOES.filter(m => m.lang === l); return `<section><h3>${LINGUAS[l]}: ${num(g.reduce((s, m) => s + pontos(m), 0))} de ${g.length}</h3><ul class="linhas">${g.map(m => `<li><span>${m.titulo}</span><span class="${pontos(m) ? 'feita' : ''}">${etiqueta(m)}</span></li>`).join('')}</ul></section>`; }).join('')}</div>
${S.antes.length ? `<h3>Avaliações anteriores neste navegador</h3>${S.antes.map(t => `<p>${esc(t)}</p>`).join('')}` : ''}<textarea id="relTexto" rows="6" readonly hidden aria-label="Resultado em texto"></textarea>`;
  el('relPdf').hidden = el('relNova').hidden = !S.fim; el('relFim').hidden = !!S.fim; el('relPdf').disabled = false;
  el('relFim').textContent = 'Terminar a avaliação'; el('relNova').textContent = 'Nova avaliação'; el('relCopia').textContent = 'Copiar resultado'; el('relE').textContent = '';
  el('relFecha').textContent = S.fim ? 'Fechar' : 'Continuar'; if (!d.open) d.showModal(); d.scrollTop = 0;
}
const resumo = () => `Avaliação n.º ${S.n}, ${data(S.t0)}: ${num(nota())} em 20 (${conta(1)} à primeira, ${conta(2)} à segunda, ${conta(0)} falhadas, ${MISSOES.length - respondidas()} sem resposta)`;
const texto = () => [`Centro de Operações: ${S.nome}${S.turma ? ', ' + S.turma : ''}`, `Avaliação: ${num(nota())} pontos em 20${S.fim ? '' : ' (por terminar)'}`, `Início: ${data(S.t0)}. Fim: ${S.fim ? data(S.fim) : 'por terminar'}.`, '', ...MISSOES.map((m, i) => `${i + 1}. [${LINGUAS[m.lang]}] ${m.titulo}: ${etiqueta(m)}`)].join('\n');
function montar() {
  el('relFecha').onclick = () => el('relat').close();
  el('relFim').onclick = () => {
    const f = MISSOES.length - respondidas();
    if (!certeza) { certeza = true; el('relFim').textContent = 'Carrega outra vez para terminar'; el('relE').textContent = `${f === 1 ? 'A missão sem resposta fica' : `As ${f} missões sem resposta ficam`} com 0 pontos. Depois de terminar, não podes responder a mais nenhuma.`; return; }
    S.fim = Date.now(); avisar(); relatorio();
  };
  el('relNova').onclick = () => {
    if (!certeza) { certeza = true; el('relNova').textContent = 'Carrega outra vez para recomeçar'; el('relE').textContent = 'Descarrega primeiro o PDF desta avaliação. Depois de recomeçar, só fica o resumo.'; return; }
    S.antes.push(resumo()); S.n++; Object.assign(S, novo()); avisar(true); el('relat').close();
  };
  el('relCopia').onclick = async () => { try { await navigator.clipboard.writeText(texto()); el('relCopia').textContent = 'Copiado'; } catch { const t = el('relTexto'); t.hidden = false; t.value = texto(); t.focus(); t.select(); } };
  el('relPdf').onclick = async () => {
    const b = el('relPdf'), diz = t => el('relE').textContent = t; b.disabled = true; diz('A preparar o PDF…');
    try { const f = await pdf(), r = await guardarFicheiro(f); diz(r === 'recusado' ? 'O PDF não foi guardado. Podes tentar outra vez.' : r === 'sem' ? 'Esta página não deixa guardar ficheiros. Usa «Copiar resultado» e entrega o texto ao professor.' : 'Relatório guardado: ' + f.nome); }
    catch (e) { console.error(e); diz('Não foi possível criar o PDF. Usa «Copiar resultado» e avisa o professor.'); }
    b.disabled = false;
  };
}

/* ---------- Relatório em PDF ---------- */
// A letra incluída no PDF só tem os caracteres da Europa ocidental.
const latim = t => String(t).normalize('NFC').replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[\u2013\u2014]/g, '-').replace(/\u2026/g, '...').replace(/\t/g, '  ').replace(/[^\n\x20-\x7e\u00a1-\u00ff]/g, '?');
const limpa = t => latim(t).replace(/\s+/g, ' ').trim();
let lib = null;
const carregar = () => lib || (lib = new Promise((ok, ko) => { const s = document.createElement('script'); s.src = 'lib/jspdf.umd.min.js'; s.onload = () => ok(window.jspdf.jsPDF); s.onerror = () => { lib = null; ko(new Error('jsPDF não carregou')); }; document.head.append(s); }));
async function pdf() {
  const PDF = await carregar(), p = new PDF({ unit: 'mm', format: 'a4' }), E = 18, L = 210 - 2 * E, AZUL = [20, 38, 52], CINZA = [90, 100, 106]; let y = 20;
  const letra = (t, peso = 'normal', cor = [25, 32, 38], tipo = 'helvetica') => { p.setFont(tipo, peso); p.setFontSize(t); p.setTextColor(...cor); };
  const cabe = h => { if (y + h > 280) { p.addPage(); y = 20; return true; } };
  const titulo = (t, alto = 22) => { cabe(alto); y += 4; letra(13, 'bold', AZUL); p.text(t, E, y); y += 7; };
  p.setProperties({ title: 'Centro de Operações: relatório de avaliação', author: limpa(S.nome) });
  letra(20, 'bold', AZUL); p.text('Centro de Operações', E, y); letra(12, 'normal', CINZA); p.text('Relatório de avaliação de HTML, CSS e JavaScript', E, y + 7);
  p.setFillColor(...AZUL); p.rect(210 - E - 48, 12, 48, 25, 'F'); letra(26, 'bold', [255, 255, 255]); p.text(num(nota()), 210 - E - 24, 25, { align: 'center' }); letra(10, 'normal', [255, 255, 255]); p.text('em 20 pontos', 210 - E - 24, 32, { align: 'center' });
  y = 46; const par = (a, b) => { letra(11, 'bold'); p.text(a, E, y); letra(11); const l = p.splitTextToSize(limpa(b), L - 40); p.text(l, E + 40, y); y += 5.6 * l.length; };
  const falta = MISSOES.length - respondidas(), min = Math.max(1, Math.round((S.fim - S.t0) / 60000));
  par('Aluno', S.nome); if (S.turma) par('Turma', S.turma); par('Início', data(S.t0)); par('Fim', `${data(S.fim)} (${min >= 60 ? `${Math.floor(min / 60)} h ` : ''}${min % 60} min depois)`); par('Avaliação', `n.º ${S.n} neste navegador`);
  par('Resultados', `${conta(1)} à primeira, ${conta(2)} à segunda, ${conta(0)} ${conta(0) === 1 ? 'falhada' : 'falhadas'}, ${falta} sem resposta`);
  const tab = (cols, linhas, alt = 6) => {
    const cab = () => { p.setFillColor(228, 233, 236); p.rect(E, y - 4.2, L, alt, 'F'); letra(9.5, 'bold'); cols.forEach(c => p.text(c.t, E + (c.dir ? c.x + c.l - 2 : c.x + 2), y, c.dir ? { align: 'right' } : {})); y += alt; }; cab();
    linhas.forEach(r => { letra(9.5); const t = cols.map((c, i) => p.splitTextToSize(limpa(r[i]), c.l - 4)), h = alt + (Math.max(...t.map(x => x.length)) - 1) * 4.3; if (cabe(h)) cab(); letra(9.5); cols.forEach((c, i) => p.text(t[i], E + (c.dir ? c.x + c.l - 2 : c.x + 2), y, c.dir ? { align: 'right' } : {})); p.setDrawColor(215, 221, 224); p.line(E, y + h - 4.2, E + L, y + h - 4.2); y += h; });
  };
  titulo('Por linguagem');
  tab([{ t: 'Linguagem', x: 0, l: 46 }, { t: 'À primeira', x: 46, l: 25, dir: 1 }, { t: 'À segunda', x: 71, l: 25, dir: 1 }, { t: 'Falhadas', x: 96, l: 25, dir: 1 }, { t: 'Sem resposta', x: 121, l: 27, dir: 1 }, { t: 'Pontos', x: 148, l: 26, dir: 1 }],
    Object.keys(LINGUAS).map(l => { const g = MISSOES.filter(m => m.lang === l), n = e => String(g.filter(m => reg(m).e === e).length); return [LINGUAS[l], n(1), n(2), n(0), n(null), `${num(g.reduce((s, m) => s + pontos(m), 0))} de ${g.length}`]; }));
  titulo('Missão a missão');
  tab([{ t: 'N.º', x: 0, l: 11 }, { t: 'Linguagem', x: 11, l: 24 }, { t: 'Missão', x: 35, l: 74 }, { t: 'Tipo', x: 109, l: 22 }, { t: 'Resultado', x: 131, l: 28 }, { t: 'Pontos', x: 159, l: 15, dir: 1 }],
    MISSOES.map((m, i) => [i + 1, LINGUAS[m.lang], m.titulo, m.nivel, (respondida(m) ? NOMES[reg(m).e] : 'Sem resposta') + (viuPista(m) ? ', com pista' : ''), num(pontos(m))]));
  const com = MISSOES.filter(m => reg(m).codigo != null);
  if (com.length) {
    titulo('Código entregue', 30);
    for (const m of com) {
      const r = reg(m), T = r.tent || [{ v: m.v, codigo: r.codigo, falhas: r.falhas }], ult = r.tent ? r.n + (r.e ? 1 : 0) : 0;
      T.forEach((t, k) => {
        const x0 = BANCO.flat().find(x => x.v === t.v) || m, certa = r.e > 0 && k === T.length - 1, vez = ult ? ult - T.length + k + 1 : 0;
        const cod = latim(t.codigo).replace(/\s+$/, '') || '(ficheiro vazio)'; p.setFont('courier', 'normal'); p.setFontSize(8.5); const l = cod.split('\n').flatMap(x => p.splitTextToSize(x || ' ', L - 6));
        cabe(Math.min(14 + l.length * 3.8, 60)); letra(10, 'bold'); const h = p.splitTextToSize(limpa(`${MISSOES.indexOf(m) + 1}. ${x0.titulo} (${vez ? `${vez}.ª tentativa, ${certa ? 'certa' : 'falhada'}` : r.e != null ? NOMES[r.e].toLowerCase() : 'uma tentativa falhada'})`), L); p.text(h, E, y); y += 5 * h.length;
        if (t.falhas.length) { letra(9, 'normal', CINZA); const f = p.splitTextToSize(limpa('Testes por cumprir: ' + t.falhas.join('; ') + '.'), L); cabe(f.length * 4); p.text(f, E, y); y += f.length * 4 + .5; }
        for (const x of l) { cabe(4); p.setFillColor(243, 245, 246); p.rect(E, y - 3, L, 3.9, 'F'); letra(8.5, 'normal', [25, 32, 38], 'courier'); p.text(x, E + 3, y); y += 3.8; } y += 4;
      });
    }
  }
  if (S.antes.length) { titulo('Avaliações anteriores neste navegador'); S.antes.forEach(t => { letra(10); const l = p.splitTextToSize(limpa(t), L); cabe(l.length * 5); p.text(l, E, y); y += l.length * 5; }); }
  titulo('Regras', 26); letra(10); p.text(p.splitTextToSize('Certa à primeira tentativa: 1 ponto. Certa à segunda: 0,25 pontos. Falhar as duas ou não responder: 0 pontos. Há uma só pista por missão, depois de falhar a primeira tentativa, e não há soluções. As missões são sorteadas entre três versões e a segunda tentativa é com uma versão diferente. O manual pode ser consultado, mas os exames não têm pista nem manual.', L), E, y);
  const N = p.getNumberOfPages(); for (let i = 1; i <= N; i++) { p.setPage(i); letra(8.5, 'normal', CINZA); p.text(limpa(S.nome + (S.turma ? ', ' + S.turma : '')), E, 290); p.text(`Página ${i} de ${N}`, 210 - E, 290, { align: 'right' }); }
  const quem = limpa(S.nome).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40).toLowerCase() || 'aluno';
  return { nome: `centro-de-operacoes-${quem}.pdf`, blob: p.output('blob') };
}
// No claude.ai o ficheiro é guardado pela aplicação; num site normal, pelo navegador.
async function guardarFicheiro(f) {
  if (window.claude && window.claude.use) {
    const d = await Promise.race([window.claude.use('downloads'), new Promise(r => setTimeout(r, 8000, null))]); if (!d) return 'sem';
    try { await d.save({ filename: f.nome, data: f.blob }); return 'guardado'; } catch (e) { return e && (e.code === 'declined' || e.code === 'rate_limited') ? 'recusado' : 'sem'; }
  }
  const a = document.createElement('a'), u = URL.createObjectURL(f.blob); a.href = u; a.download = f.nome; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 6e4); return 'guardado';
}
return { ligar, montar, entregar, fechada, porTrocar, respondida, situacao, temPista, viuPista, darPista, etiqueta, nota, num, nPts, pontos, respondidas, relatorio };
})();
