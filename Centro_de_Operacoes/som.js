'use strict';
// Som: vozes de rádio gravadas (vozes.mp3 e vozes2.mp3) e efeitos gerados no momento.
const Som = (() => {
let C, geral, efe, voz, ana, ligado = true, motor, amb, fila = [], atual = null, aoFalar = null, vez = 0;
const cache = {}, dados = new Uint8Array(64);
const ruido = s => { const b = C.createBuffer(1, C.sampleRate * s, C.sampleRate), d = b.getChannelData(0); let u = 0; for (let i = 0; i < d.length; i++) { u = (u + .035 * (Math.random() * 2 - 1)) / 1.02; d[i] = u * 5; } return b; };
function abrir() {
  if (C) { if (C.state !== 'running') C.resume().catch(() => {}); return; }
  const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
  C = new A(); geral = C.createGain(); geral.gain.value = ligado ? 1 : 0; const lm = C.createDynamicsCompressor(); lm.threshold.value = -8; geral.connect(lm).connect(C.destination);
  efe = C.createGain(); efe.connect(geral); voz = C.createGain(); voz.gain.value = 1.15; ana = C.createAnalyser(); ana.fftSize = 128; voz.connect(ana); ana.connect(geral);
  const liga = (filtros, g0) => { const s = C.createBufferSource(); s.buffer = ruido(4); s.loop = true; const g = C.createGain(); g.gain.value = g0; let n = s; for (const [t, f, q] of filtros) { const x = C.createBiquadFilter(); x.type = t; x.frequency.value = f; x.Q.value = q || .7; n.connect(x); n = x; } n.connect(g).connect(efe); s.start(); return { g: g.gain, f: n }; };
  motor = { grave: liga([['lowpass', 130]], 0), medio: liga([['bandpass', 420, .5]], 0), crepitar: liga([['highpass', 1100], ['lowpass', 4200]], 0) };
  amb = [liga([['lowpass', 210]], 0), liga([['bandpass', 640, 3]], 0)];
  C.resume().catch(() => {});
}
const ir = (p, v, t = .25) => C && p.setTargetAtTime(v, C.currentTime, t);
function bip(f, dur, vol = .08, quando = 0, tipo = 'sine', f2) { if (!C) return; const o = C.createOscillator(), g = C.createGain(), t = C.currentTime + quando; o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.setValueAtTime(vol, t + Math.max(.012, dur - .04)); g.gain.linearRampToValueAtTime(0, t + dur); o.connect(g).connect(efe); o.start(t); o.stop(t + dur + .05); }
function sopro(f, dur, vol) { if (!C) return; const s = C.createBufferSource(), b = C.createBiquadFilter(), g = C.createGain(), t = C.currentTime; s.buffer = ruido(1); s.loop = true; b.type = 'bandpass'; b.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(b).connect(g).connect(efe); s.start(); s.stop(t + dur); }
// As frases estão em dois ficheiros: vozes.mp3 e, para as versões novas das missões, vozes2.mp3. O segundo só é pedido quando faz falta.
// As posições contam-se a partir do fim, porque o ficheiro pode ter no início uma etiqueta com a origem do som.
const fimDe = c => Math.max(...Object.values(c).map(([i, n]) => i + n));
const pacotes = {};
const inteiro = f => pacotes[f] || (pacotes[f] = fetch(f).then(r => { if (!r.ok) throw new Error(f); return r.arrayBuffer(); }).catch(e => { delete pacotes[f]; throw e; }));
const buscar = id => cache[id] || (cache[id] = inteiro(CORTES[id] ? 'vozes.mp3' : 'vozes2.mp3').then(b => new Promise((ok, ko) => { const c = CORTES[id] ? CORTES : CORTES2, [i, n] = c[id], z = b.byteLength - fimDe(c) + i; C.decodeAudioData(b.slice(z, z + n), ok, ko); })).catch(e => { delete cache[id]; throw e; }));
async function seguinte() {
  if (atual || !fila.length) return; const id = atual = fila.shift(), v = vez, bips = !/^n\d/.test(id); let dur = FALAS[id].length * .068 + .6, fonte;
  const fim = () => { if (atual === id && v === vez) { atual = null; if (bips && fonte) bip(2475, .16, .035); ir(efe ? efe.gain : 0, 1); aoFalar && aoFalar(null); setTimeout(seguinte, 180); } };
  if (C && C.state === 'running') try { const b = await buscar(id); if (v !== vez) return; fonte = C.createBufferSource(); fonte.buffer = b; fonte.connect(voz); if (bips) bip(2525, .16, .035); fonte.start(C.currentTime + (bips ? .22 : 0)); dur = b.duration + (bips ? .3 : 0); Som._f = fonte; ir(efe.gain, .45, .1); } catch (e) { console.warn('Voz:', e); }
  if (v !== vez) return; aoFalar && aoFalar(id, FALAS[id]); setTimeout(fim, dur * 1000);
}
return {
  abrir, get ligado() { return ligado; },
  ligar(v) { ligado = v; if (v && (C || (navigator.userActivation ? navigator.userActivation.hasBeenActive : false))) abrir(); if (C) ir(geral.gain, v ? 1 : 0, .05); },
  // Fala uma ou mais frases. Interrompe o que estiver a dizer.
  falar(...ids) { this.calar(); fila = ids.filter(i => FALAS[i]); ids.forEach(i => C && buscar(i).catch(() => {})); seguinte(); },
  calar() { vez++; fila = []; atual = null; try { Som._f && Som._f.stop(); } catch {} Som._f = null; if (C) ir(efe.gain, 1); aoFalar && aoFalar(null); },
  ouvir(f) { aoFalar = f; },
  adiantar(ids) { if (C) ids.forEach(i => buscar(i).catch(() => {})); },
  duracao: id => buscar(id).then(b => b.duration),
  ondas() { if (!ana || !Som._f) return null; ana.getByteFrequencyData(dados); return dados; },
  motor(n) { if (!C) return; ir(motor.grave.g, n * 1.5); ir(motor.medio.g, n * .55); ir(motor.crepitar.g, n * n * 1.3 * (.7 + Math.random() * .6), .05); },
  ambiente(v) { if (!C) return; ir(amb[0].g, v ? .16 : 0, .8); ir(amb[1].g, v ? .03 : 0, .8); },
  efeito(n) { if (!C) return; ({ alarme: () => { for (let i = 0; i < 3; i++) { bip(720, .17, .05, i * .42, 'square'); bip(540, .17, .05, i * .42 + .19, 'square'); } }, certo: () => [523, 659, 784, 1047].forEach((f, i) => bip(f, .24, .07, i * .1)), errado: () => { bip(196, .2, .1, 0, 'triangle'); bip(147, .32, .1, .2, 'triangle'); }, tique: () => bip(1500, .025, .018, 0, 'square'), contagem: () => bip(880, .09, .06), separar: () => { sopro(180, 1.3, 2.4); bip(70, .5, .4, 0, 'sine', 30); }, servo: () => { bip(180, 2.2, .025, 0, 'sawtooth', 340); sopro(900, 2, .12); } })[n]?.(); }
};
})();
