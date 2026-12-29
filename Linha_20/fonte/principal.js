/* Linha 20: liga a cidade em 3D, as regras e a interface. */
import { MISSOES, ZONAS, VERSAO } from './banco.js';
import * as J from './estado.js';
import { avalia, vazia, solucao } from './validar.js';
import { AREAS, md, bloco } from './perguntas.js';
import { cores, esc } from './editor.js';
import { relatorio } from './relatorio.js';
import { criaSom } from './som.js';
import { criaMundo } from './mundo/mundo.js';
import { leitor } from './recursos.js';
import graca from './retratos/graca.webp'; import tecnica from './retratos/tecnica.webp'; import tecnico from './retratos/tecnico.webp'; import vista from './retratos/ribeira.webp';

const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], B = document.body, G = J.guarda, RET = { graca, tecnica, tecnico };
$$('[data-ret]').forEach(i => i.src = RET[i.dataset.ret]); $('#fundo').style.backgroundImage = `linear-gradient(rgba(6,16,26,.35),rgba(6,16,26,.5)),url(${vista})`;
const op = { som: false, qualidade: 'auto', calmo: null, sem3d: false, ...G.le('opcoes', {}) }, gravaOp = () => G.poe('opcoes', op), mq = matchMedia('(prefers-reduced-motion: reduce)'), calmo = () => op.calmo ?? mq.matches;
let s = null, W = null, som = null, fase = 'abertura', aberto = null, pronto = false, querComecar = null, peGuardado = null, semGravar = false;
const larga = () => innerWidth >= 900;

/* ---------- Avisos ---------- */
function avisa(t, ms = 6000) { const p = document.createElement('p'); p.textContent = t; $('#aviso').append(p); while ($('#aviso').children.length > 2) $('#aviso').firstChild.remove(); if (ms) setTimeout(() => p.remove(), ms); return p }
function grava() { if (!s) return true; const ok = G.poe(J.chave(s), s); if (!ok && !semGravar) { semGravar = true; avisa(s.modo === 'avaliacao' ? 'Este navegador não deixa guardar a avaliação. Não feches nem recarregues a página até descarregares o relatório.' : 'Este navegador não deixa guardar o progresso. Se fechares a página, recomeças do início.', 15000) } return ok }
let tG = 0; const gravaJa = () => { clearTimeout(tG); tG = 0; grava() }, gravaDepois = () => { clearTimeout(tG); tG = setTimeout(gravaJa, 350) };
addEventListener('pagehide', () => { if (tG) gravaJa() }); document.addEventListener('visibilitychange', () => { if (document.hidden && tG) gravaJa() });
const conta = x => x.m.reduce((a, m) => a + m.tent.length + m.nrev, 0);
/* Outro separador do mesmo jogo: vale sempre o estado mais avançado */
function maisRecente() { const t = s && G.le(J.chave(s)); if (t && s && t.id === s.id && J.valida(t) && conta(t) > conta(s)) { s = t; return true } return false }
addEventListener('storage', e => { if (!s || e.key !== G.K + J.chave(s) || fase === 'abertura') return; if (maisRecente()) { avisa('O progresso foi atualizado a partir de outro separador.'); sincroniza(); if (aberto !== null) abre(aberto, 1) } });

/* ---------- Som ---------- */
function ligaSom(v) { op.som = v; gravaOp(); if (v && !som) som = criaSom(); som?.liga(v); $$('[data-som]').forEach(b => b.checked = v); $('#som-ini').checked = v }
const efeito = n => som?.efeito(n);

/* ---------- Cidade ---------- */
const carga = (k, t) => { const n = Math.round(k * 100); $('#carga').setAttribute('aria-valuenow', n); $('#carga-n').textContent = n + '%'; $('#carga i').style.width = n + '%'; if (t) $('#carga-txt').textContent = t };
const script = f => new Promise((ok, mal) => { const e = document.createElement('script'); e.src = f; e.onload = ok; e.onerror = () => mal(Error('ficheiro ' + f)); document.head.append(e) });
const temGL = () => { try { return !!document.createElement('canvas').getContext('webgl2') } catch { return false } };
function sem3D(m) { W?.para(); W = null; B.classList.remove('com3d'); B.classList.add('sem3d'); $('#carga').hidden = true; pronto = true; if (m) avisa(m, 9000); if (fase === 'intro') cena3D = 0; if (querComecar) { const f = querComecar; querComecar = null; f() } else if (fase === 'jogo') { $('#ape').hidden = $('#viagem').hidden = true; aberto === null ? mostraZona(s.zona) : 0 } }
async function carregaCidade() {
  if (op.sem3d || /[?&]sem3d/.test(location.search)) return sem3D(); if (!temGL()) return sem3D('Este dispositivo não mostra a cidade em 3D. Podes fazer todas as missões na mesma, com as mesmas regras.');
  try {
    if (!window.L20AUTONOMO) { const F = ['cidade', 'texturas', 'pessoas1', 'pessoas2']; let n = 0; await Promise.all(F.map(f => script(`recursos-${f}.js`).then(() => carga(++n / F.length * .3, 'A trazer os mapas do Porto')))) }
    const r = leitor(); await r.imagens(k => carga(.3 + k * .2, 'A preparar texturas')); await Promise.all(['700 40px "Barlow Condensed"', '600 40px "Barlow Condensed"', '600 40px Barlow', '500 40px Barlow'].map(f => document.fonts.load(f, 'áç').catch(() => { })));
    const fraco = matchMedia('(pointer:coarse)').matches || (navigator.deviceMemory || 8) <= 4 || (navigator.hardwareConcurrency || 8) <= 4, q = new URLSearchParams(location.search).get('q') || (op.qualidade !== 'auto' ? op.qualidade : fraco ? 'media' : 'alta');
    const M = criaMundo($('#tela'), r, { qualidade: q, quem: s?.quem || 'tecnica', calmo: calmo(), auto: op.qualidade === 'auto', passos: (k, t) => carga(.5 + k * .5, t) });
    $('#tela').addEventListener('webglcontextlost', e => { e.preventDefault(); if (W) sem3D('A placa gráfica parou de responder. O teu progresso está guardado e podes continuar sem a cidade em 3D. Para a recuperar, recarrega a página.') });
    await M.monta(); W = M; window.L20 = { get W() { return W } }; carga(1, 'A cidade está pronta'); setTimeout(() => { if (fase === 'abertura') $('#carga').hidden = true }, 900); B.classList.add('com3d'); M.aoCiclo = ciclo; M.aoRebentar = () => efeito('fogo'); ajusta(); if (fase === 'abertura') M.vista('inicio', 1); if (s) sincroniza(1); if (!/[?&]parado/.test(location.search)) M.comeca(); pronto = true; if (querComecar) { const f = querComecar; querComecar = null; f() }
  } catch (e) { console.error(e); sem3D('Não foi possível preparar a cidade em 3D. Podes fazer todas as missões na mesma.') }
}
function ajusta() { if (!W) return; W.tamanho(innerWidth, innerHeight); margem(); if (pronto) W.desenha(0) } addEventListener('resize', ajusta);
function margem() { if (!W) return; const l = $('#lado'); if (l.hidden || fase !== 'jogo') return W.margem(fase === 'abertura' && larga() ? -560 : 0, 0); const r = l.getBoundingClientRect(); larga() ? W.margem(innerWidth - r.left, 0) : r.height < innerHeight * .8 ? W.margem(0, r.height) : W.margem(0, 0) }
/* põe a cidade de acordo com o progresso */
function sincroniza(ja) { const r = J.respostas(s), p = J.paineis(s); $('#c-resp').textContent = r + '/20'; $('#c-pain').textContent = p + '/20'; if (W) { W.escolhe(s.quem); s.m.forEach((m, i) => W.painel(i, J.ativo(m), ja)); W.festa(s.festa !== null) } som?.festa(s.festa !== null); B.classList.toggle('festa', s.festa !== null); zonas(); marcas() }

/* ---------- Abertura ---------- */
/* o endereço terminado em #avaliacao abre só a versão de avaliação */
const TITULO = document.title; addEventListener('hashchange', () => { if (fase === 'abertura') abertura(); else if (s && soAv() !== (s.modo === 'avaliacao')) { gravaJa(); location.reload() } });
/* versões antigas guardavam a avaliação no lugar do treino */
{ const v = G.le('sessao'); if (v?.modo === 'avaliacao' && !G.le('avaliacao') && G.poe('avaliacao', v)) G.tira('sessao') }
const soAv = () => location.hash === '#avaliacao', lida = k => { const v = G.le(k); return J.valida(v) ? v : null };
/* cada endereço só mostra o que é seu: a avaliação no #avaliacao, o treino no normal */
function guardada() { const v = lida(soAv() ? 'avaliacao' : 'sessao'); return v && (v.modo === 'avaliacao') === soAv() ? v : null }
function abertura() {
  fase = 'abertura'; B.className = B.className.replace(/fase-\w+/, 'fase-abertura'); $('#abertura').hidden = false; $('#intro').hidden = $('#jogo').hidden = true; $('#marcas').innerHTML = ''; const t = guardada(), r = $('#retoma'), prova = soAv() && !t; r.hidden = !t; $('#novo').hidden = !!t; $('#inicio').hidden = prova; $('#prova').hidden = !prova; $('#som-ini').checked = !!op.som; document.title = (soAv() ? 'Avaliação: ' : '') + TITULO; $('#abertura').scrollTop = 0; escolheModo();
  if (t) { const n = J.respostas(t), av = t.modo === 'avaliacao'; r.innerHTML = `<p style="margin-bottom:14px"><strong>${av ? 'Avaliação de ' + esc(t.nome) + (t.turma ? ', ' + esc(t.turma) : '') : 'Treino livre'}</strong><br>${t.fim ? 'Todas as missões têm resposta. ' : ''}${n} de 20 respostas e ${J.paineis(t)} painéis ativos.</p><div class="acoes"><button type="button" class="bt bt-1" id="cont">Continuar</button>${av && !t.fim ? '' : `<button type="button" class="bt" id="outra">${soAv() ? 'Nova avaliação' : 'Nova partida'}</button>`}</div>${av && !t.fim ? '<p style="margin-top:12px;color:var(--suave);font-size:1rem">A avaliação começou e só pode ser trocada por outra partida quando as 20 missões tiverem resposta.</p>' : ''}`; $('#cont').onclick = () => { s = t; if (op.som) ligaSom(true); comeca(0) }; const o = $('#outra'); if (o) o.onclick = () => novaPartida(t) }
}
function novaPartida(t) { const av = t.modo === 'avaliacao'; janela('Começar uma nova partida?', `<p>${av ? 'A avaliação atual sai deste navegador. Descarrega primeiro o relatório em PDF, se ainda não o fizeste.' : 'O progresso deste treino vai ser apagado.'}</p><div class="acoes" style="margin-top:18px">${av ? '<button type="button" class="bt" data-pdf>Descarregar relatório em PDF</button>' : ''}<button type="button" class="bt bt-1" data-sim>Começar de novo</button><button type="button" class="bt" data-bs-dismiss="modal">Voltar</button></div><div data-pdfr></div>`, c => { const b = $('[data-pdf]', c); if (b) b.onclick = () => descarrega(t, $('[data-pdfr]', c)); $('[data-sim]', c).onclick = () => { G.tira(J.chave(t)); s = null; aberto = null; fecha(); $('#lado').hidden = true; abertura(); W?.festa(0); if (W) for (let i = 0; i < 20; i++) W.painel(i, 0, 1); som?.festa(false); W?.vista('inicio'); margem() } }) }
/* escolher Avaliação no ecrã normal leva à janela com as regras e o nome */
function escolheModo() { const av = $('[name=modo]:checked').value === 'avaliacao'; $('.quem').hidden = $('#novo .troca').hidden = av; $$('#inicio [data-hist]').forEach(b => b.hidden = av); $('[data-aval]').hidden = !av }
$$('[name=modo]').forEach(i => i.onchange = escolheModo);
$('#som-ini').onchange = e => ligaSom(e.target.checked);
let historia = '1'; $$('#inicio [data-hist]').forEach(b => b.addEventListener('click', () => historia = b.dataset.hist));
const parte = (o, h) => { s = J.novaSessao({ ...o, vistas: G.le('vistas', {}) }); if (op.som) ligaSom(true); grava(); comeca(h) };
$('#inicio').addEventListener('submit', e => {
  e.preventDefault(); if (!$('#retoma').hidden) return; if ($('[name=modo]:checked').value === 'avaliacao') { $('[name=modo][value=treino]').checked = true; location.hash = 'avaliacao'; return } parte({ modo: 'treino', quem: $('[name=quem]:checked').value }, +(e.submitter?.dataset.hist || historia));
});
$('#prova').addEventListener('submit', e => {
  e.preventDefault(); const nome = $('#nome').value.trim(), n = $('#nome'); if (!nome) { $('#nome-erro').textContent = 'Escreve o teu nome ou número para começares.'; n.setAttribute('aria-invalid', 'true'); n.focus(); return } n.removeAttribute('aria-invalid'); $('#nome-erro').textContent = ''; parte({ modo: 'avaliacao', nome, turma: $('#turma').value }, 0);
});
function comeca(h) { const f = () => { sincroniza(1); h ? introducao() : jogo() }; if (pronto) f(); else { querComecar = f; $$('#abertura .folha').forEach(f => f.hidden = true); $('#carga-txt').textContent = 'A preparar a cidade'; $('#carga').scrollIntoView() } }

/* ---------- Introdução ---------- */
const CENAS = ['Noite de São João no Porto.', 'A Graça prepara a primeira viagem do elétrico 20.', 'Mas os painéis do guia da festa ficaram em branco!', 'Vai de Massarelos à Ribeira e recupera os 20 painéis.', 'Só precisas de HTML, CSS e JavaScript.', 'Acende as luzes da festa. Conto contigo!'];
/* duração de cada plano, em segundos: pouco mais de vinte no total */
const DUR = [4.4, 3.8, 3.4, 3.8, 3.3, 5], INI = DUR.reduce((a, d) => (a.push(a.at(-1) + d), a), [0]); let I = null, cena3D = 1;
function introducao() { fase = 'intro'; B.className = B.className.replace(/fase-\w+/, 'fase-intro'); $('#abertura').hidden = true; $('#intro').hidden = false; $('#jogo').hidden = true; $('.pontos').innerHTML = CENAS.map(() => '<i></i>').join(''); I = { t: 0, n: -1, manual: calmo() || !W }; W?.margem(0, 0); cena(0); $('#intro-seg').focus() }
function cena(n) { if (I.n === n) return; I.n = n; $('#legenda').textContent = CENAS[n]; $('#intro-titulo').hidden = n > 0; $('#cena-n').textContent = `${n + 1} de ${CENAS.length}`; $$('.pontos i').forEach((p, i) => p.classList.toggle('f', i <= n)); $('#intro-seg').textContent = n === CENAS.length - 1 ? 'Começar' : 'Seguinte'; if (n === 2) efeito('radio'); if (n === 1 || n === 3) efeito('campainha'); if (I.manual && W) W.intro(n, .7) }
$('#intro-seg').onclick = () => { if (!I) return; if (I.n >= CENAS.length - 1) return jogo(); const n = I.n + 1; I.t = INI[n]; cena(n) };
$('#intro-saltar').onclick = () => jogo();
/* corte direto entre planos; só o primeiro e o último surgem do escuro */
function passoIntro(dt) { if (!I || I.manual) return; I.t += dt; if (I.t >= INI.at(-1)) return jogo(); let n = 0; while (I.t >= INI[n + 1]) n++; if (n !== I.n) cena(n); const u = I.t - INI[n], m = INI[5] - I.t; $('#tela').style.opacity = n === 0 ? Math.min(1, u / .9) : n === 5 ? Math.min(1, u / .5) : m < .3 ? Math.max(0, m / .3) : ''; W.intro(n, u / DUR[n]) }

/* ---------- Jogo: zonas, câmaras e marcas ---------- */
function jogo() { I = null; if (W) { W.promessa = false; W.fogo.forte = 0; sincroniza(1) } $('#tela').style.opacity = ''; fase = 'jogo'; B.className = B.className.replace(/fase-\w+/, 'fase-jogo'); $('#abertura').hidden = $('#intro').hidden = true; $('#carga').hidden = true; $('#jogo').hidden = false; vaiZona(s.zona, 1); }
const feitas = z => s.m.slice(z * 5, z * 5 + 5).filter(J.ativo).length;
function zonas() { const at = s.zona; $('#zonas').innerHTML = ZONAS.map((z, i) => `<button type="button" data-z="${i}"${i === at ? ' aria-current="true"' : ''}><b>${z.nome}</b><span>${feitas(i)} de 5<span class="visually-hidden"> painéis ativos</span></span></button>`).join('') }
$('#zonas').onclick = e => { const b = e.target.closest('button'); if (b) mudaZona(+b.dataset.z) };
/* Entre Massarelos, Alfândega e Infante muda-se de zona a bordo do elétrico; a Ribeira fica fora da linha. O modo calmo dispensa a viagem. */
function mudaZona(z) { const de = Math.min(s.zona, 2); if (!W || op.calmo || z > 2 || z === de) return vaiZona(z); saiDoPasseio(1); viaja(de, z, 1) }
function vaiZona(z, inicio) { s.zona = z; gravaDepois(); saiDoPasseio(1); zonas(); aberto = null; mostraZona(z, !inicio || larga() || !W); if (W) { W.vista('z' + z); margem() } }
function lado(cl, h) { const l = $('#lado'); l.className = 'folha ' + cl; l.innerHTML = h; l.hidden = false; l.scrollTop = 0; B.classList.add('com-lado'); marcas(); margem(); return l }
function fechaLado() { $('#lado').hidden = true; B.classList.remove('com-lado'); aberto = null; marcas(); margem(); if (peGuardado && W) { W.andar(...peGuardado); peGuardado = null; passeio(1) } $(`#zonas [data-z="${s.zona}"]`)?.focus() }
const cab = (t, sub, voltar) => `<div class="lado-topo">${voltar ? '<button type="button" class="bt" data-voltar aria-label="Voltar às missões da zona" style="padding:0"><svg viewBox="0 0 18 18" width="20" height="20" aria-hidden="true"><path d="M11.5 3L5 9l6.5 6" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' : ''}<div><h2 id="lado-t" tabindex="-1">${t}</h2><p>${sub}</p></div>${W ? '<button type="button" class="bt bt-x" data-fechar aria-label="Fechar painel"></button>' : ''}</div>`;
const lista = (a, b) => `<ul class="lm">${MISSOES.slice(a, b).map((M, k) => { const i = a + k, m = s.m[i]; return `<li class="${J.ativo(m) ? 'e1' : m.res === 0 || m.tent.length ? 'e0' : ''}"><button type="button" data-m="${i}"><span class="n">${String(i + 1).padStart(2, '0')}</span><span><b>${M.t}</b><small>${M.tipo}. ${J.estadoTexto(s, i)}</small></span></button></li>` }).join('')}</ul>`;
const FALA = ['Aqui trata-se da estrutura: títulos, listas, imagens e ligações.', 'Cores, folgas e molduras. Um aviso que não se lê não serve de nada.', 'Os horários têm de caber em qualquer painel. Conta com o Flexbox.', 'Só faltam os botões e as luzes. Aqui o código tem de fazer alguma coisa!'];
function mostraZona(z, foco) { aberto = null; const Z = ZONAS[z]; const l = lado('zona', cab(Z.nome, `${Z.sub}, ${Z.lugar}`) + falaG(FALA[z]) + lista(z * 5, z * 5 + 5) + (J.paineis(s) === 20 || s.fim ? `<div class="acoes"><button type="button" class="bt bt-1" data-fim>${s.modo === 'avaliacao' ? 'Ver a nota e o relatório' : 'Ver o resumo'}</button></div>` : '')); if (foco) $('#lado-t').focus({ preventScroll: true }) }
const falaG = t => `<div class="graca"><img src="${graca}" alt="" width="60" height="60"><p><small>Graça, pelo rádio</small>${md(t)}</p></div>`;
$('#lado').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.m) abre(+b.dataset.m); else if ('voltar' in b.dataset) vaiZona(s.zona); else if ('fechar' in b.dataset) fechaLado(); else if ('fim' in b.dataset) resultado() });
document.addEventListener('keydown', e => { if (e.key !== 'Escape' || fase !== 'jogo' || $('.modal.show') || $('.dropdown-menu.show')) return; if (!$('#lado').hidden && W) fechaLado(); else if (W?.modo() === 'andar') $('#ape-sair').click() });

function camaras() { const z = s.zona, L = [['Guiada: ver a zona', () => { W.vista('z' + z) }], ['Panorâmica do Douro', () => { solta(); W.vista('panorama') }], ['Vista de rua', () => { solta(); W.rua(z) }], ['Passear a pé', () => passeio()]]; if (z < 3) for (const d of [0, 1, 2]) if (d !== z) L.push([`Elétrico até ${['Massarelos', 'à Alfândega', 'ao Infante'][d]}`.replace('até à', 'até à').replace('até ao', 'até ao'), () => viaja(z, d)]); if (z === 2) L.push(['A pé até à Ribeira', () => passeio(0, 1)]); $('#m-camara').innerHTML = L.map((x, i) => `<li><button type="button" class="dropdown-item" data-c="${i}">${x[0]}</button></li>`).join(''); $('#m-camara').onclick = e => { const b = e.target.closest('[data-c]'); if (b) { saiDoPasseio(1); L[b.dataset.c][1](); margem(); marcas() } } }
$('#b-camara').addEventListener('show.bs.dropdown', camaras); $('#b-camara').addEventListener('click', camaras, true);
const solta = () => { if (!larga() || aberto === null) { $('#lado').hidden = true; B.classList.remove('com-lado'); aberto = null } };
function viaja(a, b, curta) { $('#lado').hidden = true; B.classList.remove('com-lado'); aberto = null; W.viagem(a, b, curta); efeito('campainha'); $('#viagem').hidden = false; $('#viagem p').textContent = `Elétrico para ${ZONAS[b].nome}`; $('#viagem').dataset.b = b; $('#viagem button').focus(); marcas(); margem() }
const chega = () => { const b = +$('#viagem').dataset.b; $('#viagem').hidden = true; efeito('campainha'); vaiZona(b) }; $('#viagem button').onclick = chega;

/* A pé */
const tecl = new Set; let man = [0, 0], perto = -1;
function passeio(volta, ribeira) { if (!volta) { const z = s.zona, p = W.P[z * 5 + 2]; $('#lado').hidden = true; B.classList.remove('com-lado'); aberto = null; ribeira ? W.andar(428, 176, 1.45) : W.andar(p[0] + Math.sin(p[2]) * 7, p[1] + Math.cos(p[2]) * 7, p[2] + Math.PI) } perto = -2; $('#ape').hidden = false; $('#ape-txt').textContent = matchMedia('(pointer:coarse)').matches ? 'Usa o comando para andar e arrasta no ecrã para olhar.' : 'Anda com as setas ou W A S D, corre com Shift e arrasta para olhar.'; document.activeElement?.blur?.(); marcas(); margem() }
function saiDoPasseio(so) { $('#ape').hidden = true; if ($('#viagem').hidden === false) $('#viagem').hidden = true; peGuardado = null; tecl.clear(); if (!so && W) vaiZona(s.zona) } $('#ape-sair').onclick = () => saiDoPasseio();
$('#ape-abrir').onclick = () => { if (perto >= 0) { const p = W.pe; const g = [p.x, p.z, p.r]; abre(perto); peGuardado = g } };
const TEC = { ArrowUp: 'f', KeyW: 'f', ArrowDown: 't', KeyS: 't', ArrowLeft: 'e', KeyA: 'e', ArrowRight: 'd', KeyD: 'd', ShiftLeft: 'c', ShiftRight: 'c' };
addEventListener('keydown', e => { if (!W || fase !== 'jogo' || $('.modal.show') || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return; const k = TEC[e.code]; if (W.modo() === 'andar') { if (k) { tecl.add(k); if (e.code.startsWith('Arrow')) e.preventDefault() } else if (e.code === 'KeyE' && perto >= 0) { e.preventDefault(); $('#ape-abrir').click() } } else if (W.modo() === 'vista' && e.target === B && k && k !== 'c') W.gira({ e: 14, d: -14 }[k] || 0, { f: 12, t: -12 }[k] || 0) }); addEventListener('keyup', e => tecl.delete(TEC[e.code])); addEventListener('blur', () => tecl.clear());
{ const t = $('#tela'); let a = null; t.addEventListener('pointerdown', e => { a = [e.clientX, e.clientY, e.pointerId]; t.setPointerCapture(e.pointerId) }); t.addEventListener('pointermove', e => { if (!a || a[2] !== e.pointerId || !W || fase !== 'jogo') return; W.gira(e.clientX - a[0], e.clientY - a[1]); a = [e.clientX, e.clientY, a[2]] }); const f = () => a = null; t.addEventListener('pointerup', f); t.addEventListener('pointercancel', f);
  const m = $('#manete'), b = $('i', m); const mv = e => { const r = m.getBoundingClientRect(); let x = (e.clientX - r.left - 62) / 48, y = (e.clientY - r.top - 62) / 48; const n = Math.max(1, Math.hypot(x, y)); x /= n; y /= n; man = [x, -y]; b.style.transform = `translate(${x * 38}px,${y * 38}px)` }; m.addEventListener('pointerdown', e => { m.setPointerCapture(e.pointerId); mv(e); m.onpointermove = mv }); const z = () => { m.onpointermove = null; man = [0, 0]; b.style.transform = '' }; m.addEventListener('pointerup', z); m.addEventListener('pointercancel', z) }

/* Marcas numeradas por cima dos painéis da zona */
let MK = []; const proj = {};
function marcas() { const c = $('#marcas'); if (!W || fase !== 'jogo' || aberto !== null || W.modo() === 'viagem' || W.modo() === 'intro') { c.innerHTML = ''; MK = []; return } const L = W.modo() === 'andar' ? [...Array(20).keys()] : [0, 1, 2, 3, 4].map(i => s.zona * 5 + i); c.innerHTML = ''; MK = L.map(i => { const b = document.createElement('button'), m = s.m[i]; b.type = 'button'; b.tabIndex = -1; b.textContent = i + 1; b.className = J.ativo(m) ? 'f' : m.res === 0 || m.tent.length ? 'r' : ''; b.onclick = () => { const p = W.modo() === 'andar' ? [W.pe.x, W.pe.z, W.pe.r] : null; abre(i); peGuardado = p }; c.append(b); return [b, i] }) }
function ciclo(dt) {
  if (fase === 'intro') passoIntro(dt); if (fase !== 'jogo' || !W) return; const m = W.modo();
  if (m === 'andar') { const x = (tecl.has('d') ? 1 : 0) - (tecl.has('e') ? 1 : 0) + man[0], z = (tecl.has('f') ? 1 : 0) - (tecl.has('t') ? 1 : 0) + man[1]; W.pe.mv = [x, z]; W.pe.corre = tecl.has('c') || Math.hypot(...man) > .97; const p = W.pertoDe(); if (p !== perto) { perto = p; const b = $('#ape-abrir'); b.hidden = p < 0; if (p >= 0) b.textContent = `Abrir missão ${p + 1}: ${MISSOES[p].t} (E)` } } else if (m === 'viagem' && !$('#viagem').hidden && !W.emViagem()) chega();
  const lim = larga() && !$('#lado').hidden ? $('#lado').getBoundingClientRect().left : innerWidth; for (const [b, i] of MK) { W.projeta(i, proj); const v = proj.v && proj.d < (m === 'andar' ? 60 : 420) && proj.x > 24 && proj.x < lim - 24 && proj.y > 90 && proj.y < innerHeight - 90; b.style.visibility = v ? 'visible' : 'hidden'; if (v) b.style.transform = `translate(${(proj.x - 22).toFixed(1)}px,${(proj.y - 44).toFixed(1)}px)` }
}

/* ---------- Missão ---------- */
function abre(i, semCam) {
  const M = MISSOES[i], m = s.m[i], f = J.fase(s, i); aberto = i; s.zona = M.z; $('#ape').hidden = true; $('#viagem').hidden = true; peGuardado = null; zonas(); if (W && !semCam) W.verPainel(i); if (f === 'feita') return revista(i);
  const id = J.atual(s, i), v = J.versao(i, id), n = m.tent.length + m.nrev, rec = f === 'recuperar'; if (!(s.mostr ||= {})[id]) { s.mostr[id] = 1; const V = G.le('vistas', {}); V[id] = (V[id] || 0) + 1; G.poe('vistas', V) }
  const l = lado('missao', cab(`${String(M.n).padStart(2, '0')}. ${M.t}`, `${ZONAS[M.z].nome}. ${M.tipo}. ${rec ? 'Recuperação, não altera a nota' : f + '.ª tentativa de 2'}`, 1) + falaG(v.g) + `<p class="enun">${md(v.e)}</p><div data-area></div><div class="just"><label for="just">Explica o teu raciocínio <span>(opcional)</span></label><textarea class="livre" id="just" maxlength="1500">${esc(m.just)}</textarea></div><p class="falta" role="alert"></p><button type="button" class="bt bt-1" data-resp style="width:100%">Responder</button>`);
  const area = AREAS[v.k](v, m.ord[id], m.rasc[id], r => { m.rasc[id] = r; gravaDepois(); $('.falta', l).textContent = '' }); $('[data-area]', l).append(area.el); $('#just').oninput = e => { m.just = e.target.value; gravaDepois() }; const bt = $('[data-resp]', l);
  const responde = () => {
    if (bt.disabled) return; const r = area.valor(); if (vazia(v, r)) { $('.falta', l).textContent = area.falta; area.foco(); return } bt.disabled = true; let a; try { a = avalia(v, r) } catch (e) { console.error(e); $('.falta', l).textContent = 'Houve um problema técnico a avaliar a resposta. A tentativa não foi gasta: tenta outra vez.'; bt.disabled = false; return }
    if (a.vazio) { $('.falta', l).textContent = a.ex; area.foco(); bt.disabled = false; return } if (maisRecente()) { avisa('Esta missão já avançou noutro separador.'); sincroniza(); return abre(i, 1) }
    const ini = s.fim, q = J.responde(s, i, n, a.ok, typeof r === 'string' ? r.slice(0, 2000) : r); if (!q) return abre(i, 1); gravaJa(); efeito(a.ok ? 'certo' : 'errado'); if (a.linha) area.marca?.(a.linha); mostraResposta(i, v, a, q, ini === null && s.fim !== null);
  };
  bt.onclick = responde; if (area.enter) area.enter.onkeydown = e => { if (e.key === 'Enter') responde() }; $('#lado-t').focus({ preventScroll: true });
}
const proxima = i => { for (let k = 1; k <= 20; k++) { const j = (i + k) % 20; if (s.m[j].res === null) return j } for (let k = 1; k <= 20; k++) { const j = (i + k) % 20; if (!J.ativo(s.m[j])) return j } return -1 };
function solHTML(v) { return `<p>${md(solucao(v))}</p>${v.k === 'ord' ? bloco(v.li.join('\n'), v.l) : ''}` }
function mostraResposta(i, v, a, q, fechou) {
  const M = MISSOES[i], m = s.m[i], ant = $('#c-pain').textContent; sincroniza(); aberto = i; $('#marcas').innerHTML = ''; MK = []; const festa = s.festa !== null && ant !== '20/20', p = proxima(i), ult = m.res === 0 && q.fase === 2, b = []; if (!a.ok && q.fase === 1) b.push(['2.ª tentativa', () => abre(i)]); else if (!a.ok) b.push(['Recuperar o painel', () => abre(i)]);
  if (festa) b.unshift(['Ver a festa', celebra]); else if (fechou) b.unshift([s.modo === 'avaliacao' ? 'Ver a nota' : 'Ver o resumo', resultado]); else if (p >= 0 && p !== i) b.push([`Missão ${p + 1}: ${MISSOES[p].t}`, () => abre(p)]);
  const tit = a.ok ? (q.fase === 'recuperar' ? 'Painel recuperado!' : q.fase === 1 ? 'Certo à primeira!' : 'Certo à segunda!') : q.fase === 1 ? 'Ainda não está certo' : 'Resposta errada';
  const l = lado('missao curto', cab(`${String(M.n).padStart(2, '0')}. ${M.t}`, ZONAS[M.z].nome, 1) + `<div class="res${a.ok ? '' : ' nao'}"><h3 id="res-t" tabindex="-1">${tit}</h3>${a.ok ? `<p>${esc(M.cons)}</p>` : ''}${a.ex ? `<p>${md(a.ex)}</p>` : ''}${a.ok && a.ex !== v.sol && !a.ex ? solHTML(v) : ''}${!a.ok && q.fase !== 1 && !String(a.ex).includes(solucao(v)) ? solHTML(v) : ''}</div>${a.ok ? '' : `<p class="enun">${q.fase === 1 ? 'Tens mais uma tentativa, com outra versão desta missão.' : ult ? 'A missão fica com 0 pontos, mas ainda podes recuperar o painel para acender a festa. A recuperação não altera a nota.'.replace(/^A missão fica com 0 pontos, mas a/, s.modo === 'avaliacao' ? 'A missão fica com 0 pontos, mas a' : 'A') : 'Podes tentar as vezes que quiseres, sempre com outra versão.'}</p>`}<div class="acoes">${b.map((x, k) => `<button type="button" class="bt${k ? '' : ' bt-1'}" data-b="${k}">${x[0]}</button>`).join('')}</div>`);
  if (s.modo === 'treino' && ult) $('.enun', l).textContent = 'Ainda podes recuperar o painel com outra versão, as vezes que quiseres.'; $$('[data-b]', l).forEach(x => x.onclick = () => b[x.dataset.b][1]()); $('#res-t').focus({ preventScroll: true });
}
function revista(i) { const M = MISSOES[i], m = s.m[i], v = J.versao(i, m.rev ? m.rev.v : m.tent.at(-1).v), p = proxima(i); lado('missao curto', cab(`${String(M.n).padStart(2, '0')}. ${M.t}`, `${ZONAS[M.z].nome}. ${J.estadoTexto(s, i)}`, 1) + `<div class="res"><h3>Painel ativo</h3><p>${esc(M.cons)}</p>${v.c ? bloco(v.c, v.l) : ''}${solHTML(v)}</div>${m.just.trim() ? `<p><strong>A tua explicação</strong><br>${esc(m.just)}</p>` : ''}<div class="acoes" style="margin-top:14px">${p >= 0 ? `<button type="button" class="bt bt-1" data-m="${p}">Missão ${p + 1}: ${MISSOES[p].t}</button>` : '<button type="button" class="bt bt-1" data-fim>Ver o resumo</button>'}</div>`); $('#lado-t').focus({ preventScroll: true }) }

/* ---------- Festa, nota e relatório ---------- */
function celebra() { aberto = null; W?.vista('final'); W?.festa(1); som?.festa(true); efeito('campainha'); const l = lado('zona', cab('Viva o São João!', 'Os 20 painéis estão ativos') + falaG('Conseguiste! O guia está completo, as luzes acenderam-se e o fogo já rebenta sobre o Douro. Obrigada!') + `<div class="acoes"><button type="button" class="bt bt-1" data-fim>${s.modo === 'avaliacao' ? 'Ver a nota e o relatório' : 'Ver o resumo'}</button>${W ? '<button type="button" class="bt" data-fechar>Ficar a ver a festa</button>' : ''}</div>`); $('#lado-t').focus({ preventScroll: true }) }
function resultado() {
  const av = s.modo === 'avaliacao', st = J.subtotais(s), falta = s.m.map((m, i) => [m, i]).filter(x => !J.ativo(x[0])); const cont = r => s.m.filter(m => m.res === r).length;
  janela(av ? 'Resultado da avaliação' : 'Resumo do treino', `${av && s.fim ? `<p class="nota"><b>${J.num(J.nota(s))}</b><span>valores, em 20</span></p>` : ''}<p>${cont(1)} certas à primeira, ${cont(2)} à segunda e ${cont(0)} com duas falhas. ${J.paineis(s)} painéis ativos.</p>${av && s.fim ? `<div class="acoes" style="margin:16px 0"><button type="button" class="bt bt-1" data-pdf>Descarregar relatório em PDF</button></div><div data-pdfr></div><h3>Por zona</h3><table><thead><tr><th>Zona</th><th>Pontos em 5</th></tr></thead><tbody>${ZONAS.map((z, i) => `<tr><td>${z.nome}</td><td>${J.num(st[i])}</td></tr>`).join('')}</tbody></table>` : ''}${falta.length ? `<h3>Painéis por recuperar</h3><p style="margin-bottom:10px">${av ? 'A recuperação acende a festa, mas não altera a nota.' : 'Faltam estes para acender a festa.'}</p><ul class="lm">${falta.map(([m, i]) => `<li class="e0"><button type="button" data-m="${i}"><span class="n">${i + 1}</span><span><b>${MISSOES[i].t}</b><small>${J.estadoTexto(s, i)}</small></span></button></li>`).join('')}</ul>` : ''}<h3>Missão a missão</h3><table><thead><tr><th>Missão</th><th>${av ? 'Pontos' : 'Resultado'}</th></tr></thead><tbody>${MISSOES.map((M, i) => `<tr><td>${M.n}. ${M.t}</td><td>${s.m[i].res === null ? 'Por fazer' : av ? J.num(J.QUARTOS[s.m[i].res] / 4) : J.RES[s.m[i].res]}</td></tr>`).join('')}</tbody></table>${av ? '' : '<div class="acoes"><button type="button" class="bt" data-nova>Nova partida</button></div>'}`, c => { const b = $('[data-pdf]', c); if (b) b.onclick = () => descarrega(s, $('[data-pdfr]', c)); $$('[data-m]', c).forEach(x => x.onclick = () => { fecha(); abre(+x.dataset.m) }); const n = $('[data-nova]', c); if (n) n.onclick = () => novaPartida(s) });
}
let uPdf = null;
function descarrega(t, onde) { try { const f = relatorio(t); if (uPdf) URL.revokeObjectURL(uPdf); uPdf = URL.createObjectURL(f.blob); const a = document.createElement('a'); a.href = uPdf; a.download = f.nome; document.body.append(a); a.click(); a.remove(); onde.innerHTML = `<p role="status" style="margin-top:12px">Relatório criado: ${esc(f.nome)}. Se não foi descarregado, <a href="${uPdf}" target="_blank" rel="noopener" style="color:var(--agua)">abre o PDF num novo separador</a>.</p>` } catch (e) { console.error(e); onde.innerHTML = '<p class="erro" role="alert" style="margin-top:12px">Não foi possível criar o PDF. A avaliação continua guardada: tenta outra vez.</p>' } }

/* ---------- Janelas ---------- */
let mod = null; const el = $('#janela'); const fecha = () => mod?.hide();
/* o foco sai da janela antes de ela se esconder */
el.addEventListener('hide.bs.modal', () => document.activeElement?.blur?.());
function janela(t, h, liga) { $('#janela-t').textContent = t; $('#janela-c').innerHTML = h; $('#janela-c').scrollTop = 0; liga?.($('#janela-c')); mod ??= new window.bootstrap.Modal(el); mod.show() }
$('#b-missoes').onclick = () => janela('As 20 missões', `<div class="grelha">${ZONAS.map((z, i) => `<section><h3>${z.nome}</h3>${lista(i * 5, i * 5 + 5)}</section>`).join('')}</div>`, c => $$('[data-m]', c).forEach(b => b.onclick = () => { fecha(); abre(+b.dataset.m) }));
$('#b-menu').onclick = () => {
  const av = s.modo === 'avaliacao', md_ = W?.medidas(); janela('Menu', `<h3>Partida</h3><p>${av ? `Avaliação de ${esc(s.nome)}.` : 'Treino livre.'} ${J.respostas(s)} de 20 respostas.</p><div class="acoes" style="margin:14px 0"><button type="button" class="bt" data-res>${av && s.fim ? 'Nota e relatório' : 'Resumo'}</button><button type="button" class="bt" data-hist>Rever a história</button>${av && !s.fim ? '' : '<button type="button" class="bt" data-nova>Nova partida</button>'}</div>
  <h3>Som e imagem</h3><label class="troca"><input type="checkbox" role="switch" data-som${op.som ? ' checked' : ''}><span>Som ligado</span></label><label class="troca"><input type="checkbox" role="switch" data-calmo${calmo() ? ' checked' : ''}><span>Movimento reduzido</span></label><label class="troca"><input type="checkbox" role="switch" data-sem${W ? '' : ' checked'}><span>Jogar sem a cidade em 3D</span></label><div class="just" style="max-width:20rem;margin-top:8px"><label for="qual">Qualidade da imagem</label><select id="qual">${[['auto', 'Automática'], ['alta', 'Alta'], ['media', 'Média'], ['baixa', 'Baixa']].map(x => `<option value="${x[0]}"${op.qualidade === x[0] ? ' selected' : ''}>${x[1]}</option>`).join('')}</select></div><p style="font-size:1rem;color:var(--suave)">Mudar a qualidade ou a cidade recarrega a página. O progresso fica guardado.${md_ ? ` Agora: ${Math.round(1000 / md_.mediana)} imagens por segundo.` : ''}</p>
  <h3>Regras</h3><p>Cada missão tem duas tentativas. Certa à primeira vale 1 ponto e à segunda vale 0,25. Se falhares as duas vale 0, mas podes recuperar o painel. A festa começa com os 20 painéis ativos, seja qual for a nota.</p><p>Experimentar código na pré-visualização não gasta tentativas. «Linha 20» e os horários são inventados.</p>
  <h3>Para o professor</h3><p>O jogo corre só no navegador, sem servidor e sem enviar dados. Quem souber abrir as ferramentas do navegador pode ver o código e alterar a nota. Confirma a autoria observando o aluno ou com uma breve defesa oral.</p>${av && !s.fim ? '<p>Para substituir uma avaliação a meio, por exemplo se outro aluno vai usar este computador, escreve APAGAR.</p><div class="acoes" style="margin-top:10px"><input class="txt" style="max-width:12rem" id="apagar" aria-label="Escreve APAGAR para confirmar" autocomplete="off"><button type="button" class="bt" data-apaga disabled>Apagar avaliação</button></div>' : ''}
  <h3>Créditos</h3><p>Edifícios, ruas e carris: © contribuidores do OpenStreetMap (ODbL), através da Overture Maps Foundation. Relevo: Terrain Tiles (Mapzen, Copernicus e outros). Pessoas e movimentos: Microsoft Rocketbox (MIT). Texturas: próprias, ambientCG (CC0) e EZ-Tree (MIT). Feito com three.js, Bootstrap e jsPDF. O inventário completo está em CREDITOS.md. Versão do banco: ${VERSAO}.</p>`, c => {
    $('[data-res]', c).onclick = resultado; $('[data-hist]', c).onclick = () => { fecha(); $('#lado').hidden = true; B.classList.remove('com-lado'); saiDoPasseio(1); aberto = null; $('#marcas').innerHTML = ''; MK = []; introducao() }; const n = $('[data-nova]', c); if (n) n.onclick = () => novaPartida(s); $('[data-som]', c).onchange = e => ligaSom(e.target.checked); $('[data-calmo]', c).onchange = e => { op.calmo = e.target.checked; gravaOp(); modoCalmo() }; $('[data-sem]', c).onchange = e => { op.sem3d = e.target.checked; gravaOp(); gravaJa(); sessionStorage.setItem('l20c', 1); location.reload() }; $('#qual').onchange = e => { op.qualidade = e.target.value; gravaOp(); gravaJa(); sessionStorage.setItem('l20c', 1); location.reload() };
    const ap = $('#apagar'); if (ap) { ap.oninput = () => $('[data-apaga]', c).disabled = ap.value.trim() !== 'APAGAR'; $('[data-apaga]', c).onclick = () => { G.tira(J.chave(s)); location.reload() } } });
};
function modoCalmo() { B.classList.toggle('calmo', calmo()); W?.calmo(calmo()) } mq.addEventListener?.('change', modoCalmo);
addEventListener('error', e => console.error('erro', e.message));

/* ---------- Arranque ---------- */
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
modoCalmo(); abertura(); { let c = 0; try { c = sessionStorage.getItem('l20c'); sessionStorage.removeItem('l20c') } catch { } if (c) $('#cont')?.click() } carregaCidade();
