/* Cidade: terreno, margens, muros, carris, edifícios com fachadas e telhados, árvores e candeeiros. */
import * as T from 'three';
import { Base, Obra, sorte, lim, mix, tela, torno } from './base.js';
import { Fachadas, hex } from './fachadas.js';
import { monumentosReais, chapeus } from './monumentos.js';
import { convexos, aguas } from './telhados.js';
import { marginal, plantasOcultas, plantaEm } from './marginal.js';
import { SEMTELHA } from './infante.js';
import { CASAS, tipica, BAIXOS } from './casas.js';

const CORES = [[.80, .74, .62], [.83, .70, .46], [.74, .47, .36], [.86, .84, .78], [.66, .29, .24], [.55, .66, .72], [.88, .79, .60], [.70, .72, .64], [.82, .62, .52]];
/* est: [vão, altura do piso, altura do rés do chão, largura da janela, altura da janela, peitoril, arco, material, cor]
   material: 0 reboco, 1 azulejo, 2 granito, 3 ferro pintado */
const ESTILO = {
  1: [4.3, 5.2, 5.6, 1.7, 3.1, 1.0, 1, 0, [.80, .72, .56]],
  2: [4.2, 6.0, 7.0, 1.6, 3.3, 1.0, 0, 2, [.92, .90, .84]],
  3: [5.4, 9, 7.5, 1.0, 4.2, 3.2, 1, 2, [.86, .83, .76]],
  4: [4.6, 5.0, 5.4, 3.3, 4.3, .5, 1, 3, [.52, .10, .08]],
  5: [4.0, 5.2, 5.6, 1.6, 2.9, 1.1, 0, 0, [.90, .88, .82]],
  6: [5.2, 9, 5, 2.4, 3.3, 0, 1, 2, [.78, .76, .72]],
  7: [4.6, 4.8, 5.0, 1.3, 2.2, 1.2, 0, 0, [.88, .86, .80]],
  8: [6.2, 8.5, 8.0, 3.6, 5.8, 1.2, 1, 0, [.80, .72, .58]],
  9: [6, 9, 6, 3, 4, 1, 0, 2, [.7, .7, .68]]
};

export function terreno(S) {
  const r = S.D.rel, g = new T.BufferGeometry(), P = new Float32Array(r.nx * r.nz * 3), I = [], c = S.D.chao;
  for (let j = 0, k = 0; j < r.nz; j++) for (let i = 0; i < r.nx; i++, k += 3) { P[k] = r.x0 + i * r.s; P[k + 1] = S.H[k / 3]; P[k + 2] = r.z0 + j * r.s }
  for (let j = 0; j < r.nz - 1; j++) for (let i = 0; i < r.nx - 1; i++) { const a = j * r.nx + i, x = r.x0 + (i + .5) * r.s, z = r.z0 + (j + .5) * r.s; if (x < c.x0 || x > c.x0 + c.w || z < c.z0 || z > c.z0 + c.d) continue; if (S.le(x, z).agua > 7.5) continue; I.push(a, a + r.nx, a + 1, a + 1, a + r.nx, a + r.nx + 1) }
  g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
  const fx = n => ({ value: S.t(n, { fixa: 1, flip: false, semmip: 1 }) });
  const m = S.std({ color: 0xffffff, roughness: .9 }, {
    chave: 'chao', uniforms: { c1: fx('chao1'), c2: fx('chao2'), tSe: { value: S.t('setts_c', { cor: 1 }) }, tSn: { value: S.t('setts_n') }, tLa: { value: S.t('laje_c', { cor: 1 }) }, tLn: { value: S.t('laje_n') }, tRe: { value: S.t('relva_c', { cor: 1 }) } },
    fp: 'uniform sampler2D c1,c2,tSe,tSn,tLa,tLn,tRe;float gVia,gRel;vec3 gN;',
    f: {
      '#include <map_fragment>': `{vec2 q=(vWP.xz-uO.xy)*uO.zw;vec4 a=texture2D(c1,q),b=texture2D(c2,q);if(a.b>.504)discard;
        float via=(a.r-.502)*8.03,af=clamp(fwidth(via),.02,1.);gVia=smoothstep(-af,af,via);float jard=step(418.,vWP.x)*step(vWP.x,476.)*step(76.,vWP.z)*step(vWP.z,162.);gRel=smoothstep(.35,.65,a.g+(vn(vWP.xz*1.7)-.5)*.35);float asf=smoothstep(.4,.6,b.r);
        float far=smoothstep(25.,160.,length(vViewPosition));vec2 u1=vWP.xz/2.1,u2=vWP.xz/3.4;
        vec3 se=mix(texture2D(tSe,u1).rgb,texture2D(tSe,u1,6.).rgb,.35),la=mix(texture2D(tLa,u2).rgb,texture2D(tLa,u2,6.).rgb,.55),re=texture2D(tRe,vWP.xz/3.).rgb*vec3(.44,.50,.26);{vec3 gn=normalize(cross(dFdx(vWP),dFdy(vWP)));float dec=smoothstep(.93,.72,abs(gn.y)),z=vn(vWP.xz*.16)*.6+vn(vWP.xz*.71+9.)*.4;re=mix(re,vec3(.20,.155,.095)*(.6+.8*vn(vWP.xz*1.3)),smoothstep(.45,.68,z+dec*.3)*(.45+.5*dec));}
        re=mix(re,texture2D(tRe,vWP.xz/3.).rgb*vec3(.46,.62,.24)*(.85+.35*vn(vWP.xz*.2)),jard);float mac=.72+.5*vn(vWP.xz*.13)+.22*(vn(vWP.xz*.9)-.5);se*=mac*vec3(1.42,1.16,.86);la*=(mac*.95+.05)*vec3(1.12,1.02,.90);vec3 as=vec3(.085,.088,.094)*(.8+.4*vn(vWP.xz*.5)+.25*(vn(vWP.xz*31.)-.5)*(1.-far));
        vec3 v=mix(se*.62,as,asf);vec3 c=mix(la*.72,v,gVia);float k=(1.-smoothstep(.10,.16,abs(via+.12)))*(1.-far)*(1.-gRel);c=mix(c,vec3(.36,.35,.33),k*.8);c=mix(c,re,gRel);
        float muro=smoothstep(-1.6,.1,(b.b-.502)*8.03);c*=1.-.5*muro;float beira=smoothstep(-.9,-.55,(a.b-.502)*16.06);c=mix(c,vec3(.40,.385,.36)*mac,beira);
        vec3 n=mix(texture2D(tLn,u2).xyz,mix(texture2D(tSn,u1).xyz,vec3(.5,.5,1.),asf),gVia)*2.-1.;gN=mix(n,vec3(0,0,1),max(far,gRel));diffuseColor.rgb*=c;}`,
      '#include <roughnessmap_fragment>': 'float roughnessFactor=mix(.80,.60,gVia)+gRel*.2-.14*vn(vWP.xz*.35);',
      '#include <normal_fragment_maps>': 'normal=normalize(normal+(viewMatrix*vec4(gN.x*.9,0.,-gN.y*.9,0.)).xyz);'
    }
  });
  const o = new T.Mesh(g, m); o.name = 'chao'; return o;
}

const mGran = S => S.pedra ??= S.std({ color: 0xffffff, roughness: .88, vertexColors: true, side: T.DoubleSide }, {
  chave: 'pedra', uniforms: { tC: { value: S.t('silhar_c', { cor: 1 }) }, tN: { value: S.t('silhar_n') } }, fp: 'uniform sampler2D tC,tN;vec2 gU;',
  f: { '#include <map_fragment>': 'vec3 gn=normalize(cross(dFdx(vWP),dFdy(vWP)));gU=abs(gn.y)>.6?vWP.xz/2.4:vec2(dot(vWP.xz,normalize(vec2(-gn.z,gn.x)+1e-5)),vWP.y)/3.2;diffuseColor.rgb*=mix(texture2D(tC,gU).rgb,texture2D(tC,gU,6.).rgb,.5)*(.72+.4*vn(vWP.xz*.4+vWP.y*.3));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.05,.06,.035),clamp(1.6-vWP.y,0.,1.)*.75);',
    '#include <normal_fragment_maps>': 'vec3 tn_=texture2D(tN,gU).xyz*2.-1.;normal=normalize(normal+(viewMatrix*vec4(tn_.x,tn_.y,-tn_.x,0.)).xyz*.35);' }
});

export function margens(S) {
  const ob = new Obra(), g = new T.Group(), p = [], n = [], c = [], I = [], C = S.D.chao, dentro = (x, z) => x > C.x0 + 4 && x < C.x0 + C.w - 4 && z > C.z0 + 4 && z < C.z0 + C.d - 4;
  const quad = (a, b, d, e, nx, ny, nz, cor = 1) => { const k = p.length / 3; p.push(...a, ...b, ...d, ...e); for (let i = 0; i < 4; i++) { n.push(nx, ny, nz); c.push(cor, cor, cor) } I.push(k, k + 1, k + 2, k, k + 2, k + 3) };
  for (const r of S.D.rio) for (let i = 0; i < r.length; i += 2) {
    const j = (i + 2) % r.length, X = r[i] / 10, Z = r[i + 1] / 10, X2 = r[j] / 10, Z2 = r[j + 1] / 10, L = Math.hypot(X2 - X, Z2 - Z); if (L < .2 || !dentro(X, Z) && !dentro(X2, Z2)) continue; const m = Math.ceil(L / 5), dx = (X2 - X) / L, dz = (Z2 - Z) / L; let nx = -dz, nz = dx; if (S.le((X + X2) / 2 + nx * 2, (Z + Z2) / 2 + nz * 2).agua < 0) { nx = -nx; nz = -nz }
    for (let k = 0; k < m; k++) { const a = [X + dx * L * k / m, Z + dz * L * k / m], b = [X + dx * L * (k + 1) / m, Z + dz * L * (k + 1) / m], ha = S.alt(a[0] - nx * 2, a[1] - nz * 2) + .16, hb = S.alt(b[0] - nx * 2, b[1] - nz * 2) + .16; const f = .12, w = -.75;
      quad([a[0] + nx * f, -3, a[1] + nz * f], [b[0] + nx * f, -3, b[1] + nz * f], [b[0] + nx * f, hb, b[1] + nz * f], [a[0] + nx * f, ha, a[1] + nz * f], nx, 0, nz, .95);
      quad([a[0] + nx * f, ha, a[1] + nz * f], [b[0] + nx * f, hb, b[1] + nz * f], [b[0] + nx * w, hb, b[1] + nz * w], [a[0] + nx * w, ha, a[1] + nz * w], 0, 1, 0, 1.15);
      quad([a[0] + nx * w, ha, a[1] + nz * w], [b[0] + nx * w, hb, b[1] + nz * w], [b[0] + nx * w, hb - .5, b[1] + nz * w], [a[0] + nx * w, ha - .5, a[1] + nz * w], -nx, 0, -nz, 1) }
  }
  for (const [, l] of S.D.muros) for (let i = 0; i < l.length - 2; i += 2) {
    const X = l[i] / 10, Z = l[i + 1] / 10, X2 = l[i + 2] / 10, Z2 = l[i + 3] / 10, L = Math.hypot(X2 - X, Z2 - Z); if (L < 1) continue; const dx = (X2 - X) / L, dz = (Z2 - Z) / L, nx = -dz, nz = dx, m = Math.ceil(L / 6);
    for (let k = 0; k < m; k++) { const a = [X + dx * L * k / m, Z + dz * L * k / m], b = [X + dx * L * (k + 1) / m, Z + dz * L * (k + 1) / m], h = q => [S.alt(q[0] + nx * 3, q[1] + nz * 3), S.alt(q[0] - nx * 3, q[1] - nz * 3)], A = h(a), Bb = h(b); const di = Math.abs(A[0] + Bb[0] - A[1] - Bb[1]) / 2; if (di < .9 || di > 9) continue; if (S.distLinha(a[0], a[1]) < 2.4) continue; const s = A[0] < A[1] ? 1 : -1, ya = Math.max(...A) + .85, yb = Math.max(...Bb) + .85, y0 = Math.min(...A, ...Bb) - .6, t = .22;
      for (const e of [1, -1]) quad([a[0] + nx * t * e, y0, a[1] + nz * t * e], [b[0] + nx * t * e, y0, b[1] + nz * t * e], [b[0] + nx * t * e, yb, b[1] + nz * t * e], [a[0] + nx * t * e, ya, a[1] + nz * t * e], nx * e, 0, nz * e);
      quad([a[0] + nx * .3, ya, a[1] + nz * .3], [b[0] + nx * .3, yb, b[1] + nz * .3], [b[0] - nx * .3, yb, b[1] - nz * .3], [a[0] - nx * .3, ya, a[1] - nz * .3], 0, 1, 0, 1.15) }
  }
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(p, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); G.setAttribute('color', new T.Float32BufferAttribute(c, 3)); G.setIndex(I); g.add(new T.Mesh(G, mGran(S))); g.name = 'margens'; return g;
}

/* Carris embutidos na calçada, com a bitola de 1435 mm */
export function carris(S) {
  const p = [], n = [], c = [], I = [], L = S.D.linha, linhas = [Array.from({ length: L.length / 3 }, (_, i) => [L[i * 3], L[i * 3 + 2]]), ...S.D.carris.map(l => Array.from({ length: l.length / 2 }, (_, i) => [l[i * 2] / 10, l[i * 2 + 1] / 10]))];
  linhas.forEach((l, q) => {
    const f = []; for (let i = 0; i < l.length - 1; i++) { const d = Math.hypot(l[i + 1][0] - l[i][0], l[i + 1][1] - l[i][1]), m = Math.max(1, Math.ceil(d / 3)); for (let k = 0; k < m; k++) f.push([mix(l[i][0], l[i + 1][0], k / m), mix(l[i][1], l[i + 1][1], k / m)]) } f.push(l.at(-1));
    for (const [o, w, y, cor] of [[-.7175, .034, .05, .13], [.7175, .034, .05, .13], [-.66, .022, .045, .02], [.66, .022, .045, .02], [-.8, .05, .042, .10], [.8, .05, .042, .10]]) { let ant = -1; f.forEach((a, i) => { const b = f[Math.min(i + 1, f.length - 1)], z = f[Math.max(i - 1, 0)], d = Math.hypot(b[0] - z[0], b[1] - z[1]) || 1, nx = -(b[1] - z[1]) / d, nz = (b[0] - z[0]) / d, h = S.alt(a[0], a[1]), k = p.length / 3; for (const e of [-w, w]) { p.push(a[0] + nx * (o + e), S.alt(a[0] + nx * (o + e), a[1] + nz * (o + e)) + y - q * .001, a[1] + nz * (o + e)); n.push(0, 1, 0); c.push(cor, cor, cor) } if (ant >= 0) I.push(ant, ant + 1, k, k, ant + 1, k + 1); ant = k }) }
  });
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(p, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); G.setAttribute('color', new T.Float32BufferAttribute(c, 3)); G.setIndex(I);
  const o = new T.Mesh(G, S.std({ vertexColors: true, metalness: .55, roughness: .42, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); o.name = 'carris'; return o;
}

/* ---------- Fachadas ---------- */
const FACH = {
  chave: 'fachada',
  vp: 'attribute vec2 aF;attribute vec4 aA,aB,aC,aD;varying vec2 vF;flat varying vec4 vA,vB,vC,vD;', vm: 'vF=aF;vA=aA;vB=aB;vC=aC;vD=aD;',
  fp: `varying vec2 vF;flat varying vec4 vA,vB,vC,vD;uniform sampler2D tAz,tRb,tGr;float gVid,gAz;vec3 gEm,gInc;
   float cv(float d){float w=clamp(fwidth(d),.004,.6);return 1.-smoothstep(-w,w,d);}`,
  f: {
    '#include <map_fragment>': `{
     float L=vA.x,H=vA.y,sd=vA.z,fl=vA.w;bool cega=mod(fl,2.)>.5,sac=mod(floor(fl/2.),2.)>.5,loja=mod(floor(fl/4.),2.)>.5,arcada=mod(floor(fl/8.),2.)>.5;
     float u=vF.x,v=vF.y,gh=vB.z,fh=vB.y,mt=vC.w;float dist=length(vViewPosition),px=fwidth(v)+fwidth(u);
     float n=max(1.,floor(L/vB.x+.5)),bw=L/n,bi=clamp(floor(u/bw),0.,n-1.),x=u-(bi+.5)*bw;bool gr=v<gh;float k=gr?0.:floor((v-gh)/fh)+1.,y=gr?v:v-gh-(k-1.)*fh;
     vec2 nz=vF*.45+sd*17.;float suj=vn(nz)*.6+vn(nz*4.3)*.4,esc=vn(vec2(u*1.3+sd*9.,v*.12));
     vec3 rb=texture2D(tRb,vF/2.6).rgb*1.25,gr_=mix(texture2D(tGr,vF/3.).rgb,texture2D(tGr,vF/3.,6.).rgb,.5);vec3 base=vD.rgb;gAz=0.;
     if(mt>.5&&mt<1.5&&!cega){vec2 q=fract(vF/.32);float id=floor(vD.a+.5);vec3 a=textureGrad(tAz,vec2(q.x,(q.y*.984+.008+4.-id)/5.),dFdx(vF/.32)*vec2(1.,.2),dFdy(vF/.32)*vec2(1.,.2)).rgb;base=a*(.82+.24*suj);gAz=1.;}
     else if(mt>1.5&&mt<2.5)base*=gr_*1.08*(.72+.5*suj);else base*=rb*(.72+.36*suj)*(1.-.16*smoothstep(.5,.95,esc));
     vec3 pedra=gr_*vec3(1.02,.98,.92)*(.8+.3*suj);
     if(cega){base=mix(vec3(.42,.40,.37)*rb,vec3(.30,.31,.33),step(.62,sd))*(.78+.24*esc);}
     else{
      if(mt<1.5){float cant=max(cv(u-.34),cv(L-u-.34));base=mix(base,pedra,cant*step(3.2,L));base=mix(base,pedra,cv(abs(v-gh)-.13));if(fract(sd*7.7)>.42&&gr)base=pedra;}
      float ww=vB.w,wh=vC.x,ps=vC.y,ar=vC.z;if(gr){if(arcada){ww=min(bw*.36,1.7)*2.;wh=gh-.7;ps=0.;ar=1.;}else if(loja){ww=min(bw*.78,2.6);wh=min(2.9,gh-.8);ps=0.;ar=0.;}else if(mt<1.5&&ar<.5){float pt=step(.5,h1(vec2(bi,sd)));ps=mix(1.,0.,pt);wh=mix(1.7,2.7,pt);}}
      else if(sac&&k<2.5&&k>.5){ps=.06;wh+=.45;}
      if(!gr&&ps+wh>fh-.25)wh=fh-.25-ps;
      float yy=y-ps,d;float hw=ww*.5;if(ar>.5&&yy>wh-hw)d=length(vec2(x,yy-wh+hw))-hw;else d=max(abs(x)-hw,max(yy-wh,-yy));
      bool vale=v<H-.25&&L>1.6;if(vale){
       float mold=cv(d-.17)*(mt>2.5?0.:1.);base=mix(base,pedra*1.12,mold);base*=1.-.45*cv(abs(d-.18)-.018)*mold;
       float vid=cv(d+.02);
       float ax=abs(x),pn=ww>2.2?ww/4.:hw*.5,cx_=max(max(cv(hw-.06-ax),cv(ax-.035)),max(cv(abs(mod(ax,pn*2.)-pn)-.012),cv(abs(fract(yy/.64+.5)-.5)*.64-.016)));
       float cai=vid*cx_*(arcada&&gr?0.:1.);vec3 caix=mt>2.5?vD.rgb*.8:mix(vec3(.78,.77,.72),vec3(.09,.20,.13),step(.7,fract(sd*3.3)));
       float r=h1(vec2(bi*3.1+k*7.7,sd*91.));float ac=step(1.-(gr&&arcada?.62:gr&&loja?.85:mt>2.5?.95:.36),r);if(gr&&arcada){caix=vec3(.10,.20,.15)*(.7+.3*step(.12,fract(x*4.)));cai=vid*(1.-ac);if(ac>.5)cai=vid*(1.-smoothstep(.02,.05,abs(abs(x)-hw+.06)));}
       vec3 q=mix(vec3(1.,.47,.15),vec3(1.,.68,.34),fract(r*13.));float corti=.55+.45*smoothstep(.0,.35,abs(x)/hw)*step(.5,fract(r*5.));float pisoL=gr?smoothstep(-.3,1.6,yy)*.8+.35:mix(.5,1.1,yy/max(wh,.1));
       float inter=.75+.5*vn(vec2(x*2.3+r*40.,yy*1.9));gEm=q*ac*corti*pisoL*inter*vid*(1.-cai*.85)*(gr&&(loja||arcada)?.95:.8)*(.3+.8*fract(r*29.));if(gr&&(loja||arcada))gEm*=.35+.9*smoothstep(.62,.0,abs(fract(yy/1.1+.2)-.5))*vn(vec2(x*5.,yy*3.+r*9.))+.35*vn(vec2(x*1.4+r*70.,3.));
       base=mix(base,vec3(.018,.022,.03),vid);base=mix(base,caix,cai);base*=1.-.6*vid*smoothstep(.22,.0,wh-yy)*step(ar,.5);gVid=vid*(1.-cai);
      }
      float corn=cv(H-v-.42);base=mix(base,pedra*1.1,corn);base*=1.-.55*cv(abs(H-v-.47)-.07);
     }
     base*=mix(.5,1.,smoothstep(0.,1.5,v))*mix(.86,1.,smoothstep(0.,5.,v));diffuseColor.rgb=base;}`,
    '#include <roughnessmap_fragment>': 'float roughnessFactor=mix(mix(.92,.28,gAz),.07,gVid);',
    '#include <normal_fragment_maps>': 'if(gVid<.5){vec2 g=(vec2(vn(vF*9.),vn(vF*9.+31.))-.5)*.10*(1.-gAz*.7);normal=normalize(normal+vec3(g,0.));}else{normal=normalize(normal+(vec3(h1(floor(vF*1.1)+vA.z),h1(floor(vF*1.1)+3.3),.5)-.5)*.03);}',
    '#include <emissivemap_fragment>': 'totalEmissiveRadiance+=gEm*1.25;'
  }
};
/* Telhados de telha, com a inclinação calculada por triângulo */
/* cores de telha medidas nas vistas aéreas: laranja vivo, laranja gasto, castanho e acinzentado */
const TELHAS = [[3, 2.95, 2.2], [2.8, 2.8, 2.2], [2.4, 2.5, 2.1], [1.75, 1.95, 1.9], [2.1, 2.2, 1.9], [2.6, 2.7, 2.2]];
const TELH = { chave: 'telhado', vp: 'flat varying vec3 vNo;', vm: 'vNo=normal;', fp: 'uniform sampler2D tT;flat varying vec3 vNo;', f: { '#include <map_fragment>': `{vec3 gn=normalize(vNo);if(gn.y<0.)gn=-gn;vec2 g=length(gn.xz)<.02?vec2(0,1):normalize(gn.xz);vec2 q=vec2(dot(vWP.xz,vec2(-g.y,g.x)),-dot(vWP.xz,g))/2.2;float pl=step(length(gn.xz),.02);vec3 t=mix(texture2D(tT,q).rgb,texture2D(tT,q,6.).rgb,.55);diffuseColor.rgb*=mix(t*(.82+.36*vn(vWP.xz*.35)),vec3(.30,.295,.285)*(.75+.45*vn(vWP.xz*.6)),pl);}` } };

export function edificios(S) {
  const g = new T.Group(); g.name = 'edificios'; const bins = {}, tb = {}, jan = [], sacs = [], toldos = [], cornijas = [];
  const cam = S.corredor, Fa = new Fachadas(S), real = {}, alto = d => d.faixas ? Math.max(...d.faixas.map(q => alto(q[2]))) : (d.y ?? 0) + d.pisos.reduce((a, p) => a + p.h, 0);
  for (const [x, z, h] of BAIXOS) for (const e of S.D.ed) { const a = e[6][0]; for (let k = 0; k < a.length; k += 2) { const j = (k + 2) % a.length; if (Math.hypot((a[k] + a[j]) / 20 - x, (a[k + 1] + a[j + 1]) / 20 - z) < .8) { e[3] = e[2] + h * 10; e[8] = 0; e[7] = [] } } }
  /* cada casa identificada nas fotografias prende-se à fachada mais próxima da planta */
  for (const [x, z, d] of CASAS) { let m = 1, q; S.D.ed.forEach((e, i) => { if (e[0] === 6) return; let ie = 0; for (const an of e[6]) for (let k = 0; k < an.length; k += 2, ie++) { const j = (k + 2) % an.length, D = Math.hypot((an[k] + an[j]) / 20 - x, (an[k + 1] + an[j + 1]) / 20 - z); if (D < m && Math.hypot(an[k] - an[j], an[k + 1] - an[j + 1]) > 18) { m = D; q = [i, ie] } } }); if (q) (real[q[0]] ??= {})[q[1]] = d; else console.warn('casa sem planta', x, z) }
  const ocultas = plantasOcultas(S), semTelha = plantaEm(S, SEMTELHA); let ied = -1;
  for (const [est, nv, b0, top, sem, cega, aneis, ins, rec] of S.D.ed) {
    if (ocultas.has(++ied)) continue; const rl = real[ied], pri = rl && (d => d.faixas ? d.faixas[0][2] : d)(Object.values(rl)[0]);
    const R = sorte(sem * 7919 + aneis[0][0]), y0 = b0 / 10, E = ESTILO[est], s = R(), cor = E ? E[8] : CORES[R() * CORES.length | 0].map(c => c * (.88 + R() * .2)), azul = !E && R() < .42, pat = R() * 5 | 0, cx = aneis[0][0] / 10, cz = aneis[0][1] / 10; let y1 = top / 10; const yc = rl && Math.max(...Object.entries(rl).map(([k, d]) => { const an = aneis[0], i = k * 2, j = (i + 2) % an.length; const h = alto(d); if (d.y !== undefined || d.faixas) return h; const X = (an[i] + an[j]) / 20, Z = (an[i + 1] + an[j + 1]) / 20, l = Math.hypot(an[j] - an[i], an[j + 1] - an[i + 1]); d.y = S.alt(X - (an[j + 1] - an[i + 1]) / l * .6, Z + (an[j] - an[i]) / l * .6); return h + d.y })); if (rl) y1 = yc;
    const chv = Math.floor((cx + 1200) / 420) + '_' + (cz > 260 + Math.max(0, -cx) * -.15 && S.gaia(cx, cz) ? 'g' : 'p'), o = bins[chv] ??= { p: [], n: [], f: [], a: [], b: [], c: [], d: [], i: [] }; let ie = 0;
    for (const an of aneis) for (let i = 0; i < an.length; i += 2, ie++) {
      const j = (i + 2) % an.length, X = an[i] / 10, Z = an[i + 1] / 10, X2 = an[j] / 10, Z2 = an[j + 1] / 10, L = Math.hypot(X2 - X, Z2 - Z); if (L < .15) continue; const dx = (X2 - X) / L, dz = (Z2 - Z) / L, nx = -dz, nz = dx, mx = (X + X2) / 2, mz = (Z + Z2) / 2;
      const gm = Math.max(y0, S.alt(mx + nx * .6, mz + nz * .6)), H = y1 - gm, blind = cega[ie] === '1' || (!E && L < 1.7), k = o.p.length / 3; if (H < .5) continue;
      if (est === 6 && !blind && nz > .5 && L > 3) { const h = y1 - gm, n = Math.max(1, Math.round(L / 4.6)); let v = ''; for (let i = 0; i < n; i++) v += 'xxPxLxP'[(i * 5 + ie) % 7]; const w = 2 + fract(L * 7.3) * .6; Fa.casa([X, Z], [X2, Z2], gm, { n, gran: '#8f8672', cun: 0, beiral: 0, tubo: 0, fd: 2, g: .26, ge: .025, cx: 0x3a423f, luz: .7, pisos: [{ h: h - .9, v: v.length > 1 ? v : 'x', w, wh: Math.min(3.1, h - 1.6), a: 1, r: .7, gr: 1 }, { h: .9, v: '-', gr: 1, corn: .5 }] }); continue }
      if (rl || (!E && !blind && nv < 2 && L > 1.9 && H > 5.5 && cam(mx, mz) < S.q.relevo)) {
        const a = [X, Z], b = [X2, Z2], d = rl?.[ie], base = pri?.y ?? gm; if (d?.faixas) d.faixas.forEach(([s, t, q]) => Fa.casa([mix(X, X2, s), mix(Z, Z2, s)], [mix(X, X2, t), mix(Z, Z2, t)], q.y, q)); else if (d) Fa.casa(a, b, d.y ?? gm, d);
        else if (rl) { const cl = blind || L < 1.9 || pri.emp && !pri.lado, em = pri.emp || [pri.cor || pri.gran, pri.m === 1 ? 0 : pri.m || 0], q = pri.lado || pri; if (cl || !q.pisos) { const f = Fa.ref(a, b, y0 - 2); Fa.frente(f, 0, L, 0, y1 - y0 + 2, 0, hex(em[0] || '#a79f90'), [em[1]]) } else Fa.casa(a, b, base, { ...q, faixas: 0, letras: 0, toldos: 0, trap: 0, capela: 0, igreja: 0, meia: 0, fd: pri.fd ?? 4, n: Math.max(1, Math.round(L / (q.nb || 2.5))), pisos: q.pisos.map(p => ({ ...p, v: /^-*$/.test(p.v) ? '-' : p.v.length > 1 ? p.v.replace(/-/g, '')[0] : p.v, b: pri.ladoIgual ? p.b : p.b && L > 5 ? 'i' : 0 })) }) }
        else { const f = Math.min(H, 24); Fa.casa(a, b, y1 - f, { ...tipica(sorte(sem * 7919 + aneis[0][0]), L, f, X < -100 && Z < 0 ? 'miragaia' : ''), fd: y1 - f - y0 + 2 }) }
        continue;
      }
      let [bay, fh, gh, ww, wh, ps, ar, mt] = E || [2.25 + s * .5, 3.2, 3.7, 1.12, 1.95, .55, 0, azul ? 1 : R() < .12 ? 2 : 0]; if (H < gh + 2.4) { gh = Math.max(2.6, H - .5); fh = 99 } else { const nf = Math.max(1, Math.round((H - gh - .5) / fh)); fh = (H - gh - .5) / nf }
      const di = nv < 2 && !blind ? cam(mx, mz) : 999, frente = di < 60; const sac = !E && !blind && fract(s * 5.3) < .72, loja = !E && !blind && frente && fract(s * 11.7) < .75, arco = est === 6 || (!E && !blind && S.arcada(mx, mz, nx, nz));
      const fl = (blind ? 1 : 0) + (sac ? 2 : 0) + (loja ? 4 : 0) + (arco ? 8 : 0), A = [L, H, s, fl], Bv = [bay, fh, gh, ww], C = [wh, ps, ar, mt], Dv = [...cor, pat], yb = y0 - 1.5;
      for (const [x, y, z, u] of [[X, yb, Z, 0], [X2, yb, Z2, L], [X2, y1, Z2, L], [X, y1, Z, 0]]) { o.p.push(x, y, z); o.n.push(nx, 0, nz); o.f.push(u, y - gm); o.a.push(...A); o.b.push(...Bv); o.c.push(...C); o.d.push(...Dv) } o.i.push(k, k + 1, k + 2, k, k + 2, k + 3);
      /* Pormenor em relevo junto ao percurso */
      if (!blind && di < S.q.relevo && L > 1.7 && fh < 90) {
        const nb = Math.max(1, Math.floor(L / bay + .5)), bw = L / nb, nf = Math.round((H - gh - .5) / fh), ang = Math.atan2(nx, nz);
        for (let f = 1; f <= nf; f++) for (let b = 0; b < nb; b++) { const u = (b + .5) * bw, x = X + dx * u, z = Z + dz * u, y = gm + gh + (f - 1) * fh, sc = sac && f < 3; let pp = sc ? .06 : ps, h = sc ? wh + .45 : wh; if (pp + h > fh - .25) h = fh - .25 - pp; if (ar < .5) jan.push([x + nx * .05, y + pp, z + nz * .05, ang, ww, h]); if (sc && !E) sacs.push([x, y, z, ang, Math.min(bw - .12, ww + .75)]) }
        cornijas.push([mx + nx * .16, y1 - .2, mz + nz * .16, ang, L + .3]);
        if (loja && di < 32) for (let b = 0; b < nb; b++) if (fract(s * 31 + b * .37) < .5) { const u = (b + .5) * bw; toldos.push([X + dx * u, gm + Math.min(3.05, gh - .5), Z + dz * u, ang, Math.min(bw - .2, 2.9), s]) }
      }
    }
    if (semTelha.has(ied)) continue;
    /* Telhado: quatro águas nas casas, terraço nos edifícios largos e modernos */
    const t = tb[chv] ??= { p: [], c: [], i: [] }, V = a => { const r = []; for (let i = 0; i < a.length; i += 2) r.push([a[i] / 10, a[i + 1] / 10]); return r }, w = sorte(sem + 77), ct = TELHAS[w() * TELHAS.length | 0].map(c => c * (.86 + w() * .26));
    if (ins.length >= 6) { const fs = convexos(V(aneis[0])).flatMap(q => aguas(q, .47)), alt = Math.max(0, ...fs.map(q => Math.max(...q.map(v => v[1])))), bx = alt > 6 ? 6 / alt : 1; if (alt < 12.5) { for (const q of fs) { const k = t.p.length / 3; for (const v of q) { t.p.push(v[0], y1 + v[1] * bx, v[2]); t.c.push(...ct) } for (let i = 1; i < q.length - 1; i++) t.i.push(k, k + i + 1, k + i) } continue } }
    try { const an = aneis.map(r => V(r).map(v => new T.Vector2(...v))), tri = T.ShapeUtils.triangulateShape(an[0], an.slice(1)), all = an.flat(), k = t.p.length / 3, yT = y1 - .4; for (const v of all) { t.p.push(v.x, yT, v.y); t.c.push(1, 1, 1) } for (const [a, b, c] of tri) { const A = all[a], B = all[b], C = all[c]; (B.x - A.x) * (C.y - A.y) - (B.y - A.y) * (C.x - A.x) > 0 ? t.i.push(k + a, k + c, k + b) : t.i.push(k + a, k + b, k + c) } } catch (e) { }
  }
  const mF = S.std({ color: 0xffffff, envMapIntensity: 1 }, { ...FACH, uniforms: { tAz: { value: S.t('azulejo_c', { cor: 1 }) }, tRb: { value: S.t('reboco_c', { cor: 1 }) }, tGr: { value: S.t('silhar_c', { cor: 1 }) } } }), mT = S.mTelha = S.std({ color: 0xffffff, roughness: .92, flatShading: true, vertexColors: true, side: T.DoubleSide }, { ...TELH, uniforms: { tT: { value: S.t('telha_c', { cor: 1 }) } } });
  mF.side = T.DoubleSide;
  for (const k in bins) { const o = bins[k], G = new T.BufferGeometry(), F = (a, n) => new T.Float32BufferAttribute(a, n); G.setAttribute('position', F(o.p, 3)); G.setAttribute('normal', F(o.n, 3)); G.setAttribute('aF', F(o.f, 2)); G.setAttribute('aA', F(o.a, 4)); G.setAttribute('aB', F(o.b, 4)); G.setAttribute('aC', F(o.c, 4)); G.setAttribute('aD', F(o.d, 4)); G.setIndex(o.i); g.add(new T.Mesh(G, mF));
    const t = tb[k], Q = new T.BufferGeometry(); Q.setAttribute('position', F(t.p, 3)); Q.setAttribute('color', F(t.c, 3)); Q.setIndex(t.i); Q.computeVertexNormals(); g.add(new T.Mesh(Q, mT)) }
  relevo(S, g, jan, sacs, toldos, cornijas); const aresta = (x, z) => { let m = 1.2, q; for (const e of S.D.ed) for (const an of e[6]) for (let k = 0; k < an.length; k += 2) { const j = (k + 2) % an.length, D = Math.hypot((an[k] + an[j]) / 20 - x, (an[k + 1] + an[j + 1]) / 20 - z); if (D < m) { m = D; q = [[an[k] / 10, an[k + 1] / 10], [an[j] / 10, an[j + 1] / 10]] } } if (!q) throw Error('aresta ' + x + ',' + z); return q };
  g.add(monumentosReais(S, Fa, aresta), marginal(S, Fa, instancia)); chapeus(S, g, instancia); g.add(Fa.fecha()); return g;
}
const fract = x => x - Math.floor(x);
/* Peças repetidas: agrupadas por troço de 90 m para o motor só desenhar o que está à vista */
export function instancia(g, geo, mat, lista, faz, camada = 1, corFn, passo = 90) {
  const gr = {}; lista.forEach(l => (gr[Math.floor(l[0] / passo) + '_' + Math.floor(l[2] / passo)] ??= []).push(l)); const o = new T.Object3D(), c = new T.Color(), R = [];
  for (const k in gr) { const L = gr[k], m = new T.InstancedMesh(geo, mat, L.length); L.forEach((l, i) => { o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); faz(o, l); o.updateMatrix(); m.setMatrixAt(i, o.matrix); if (corFn) m.setColorAt(i, corFn(l, c)) }); m.computeBoundingSphere(); m.layers.set(camada); g.add(m); R.push(m) } return R;
}
function relevo(S, g, jan, sacs, toldos, cornijas) {
  const cxu = (w, h, d, x, y, z) => { const b = new T.BoxGeometry(w, h, d); b.translate(x, y, z); return b }, q = new Obra(); q.cx('m', .15, 1, .12, -.565, .5, 0).cx('m', .15, 1, .12, .565, .5, 0); const lat = q.geo('m');
  const pedra = S.std({ color: 0xa9a294, roughness: .85 }), cor = (o, l) => { o.position.set(l[0], l[1], l[2]); o.rotation.y = l[3] };
  instancia(g, lat, pedra, jan, (o, l) => { cor(o, l); o.scale.set(l[4], l[5], 1) });
  instancia(g, cxu(1.27, .19, .15, 0, .09, .01), pedra, jan, (o, l) => { cor(o, l); o.position.y += l[5]; o.scale.x = l[4] });
  instancia(g, cxu(1.3, .12, .2, 0, -.05, .03), pedra, jan, (o, l) => { cor(o, l); o.scale.x = l[4] });
  const ferro = new T.CanvasTexture(tela(256, 128, (x, w, h) => { x.strokeStyle = '#fff'; x.lineWidth = 5; for (let i = 0; i <= 16; i++) { x.beginPath(); x.moveTo(i * 16, 0); x.lineTo(i * 16, h); x.stroke() } x.lineWidth = 9; for (const y of [4, 26, h - 6]) { x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke() } x.lineWidth = 4; for (let i = 0; i < 8; i++) { x.beginPath(); x.arc(i * 32 + 16, 66, 13, 0, 7); x.stroke() } })); ferro.anisotropy = S.q.aniso; S.ferroT = ferro;
  const mFer = S.std({ color: 0x15201c, alphaMap: ferro, alphaTest: .35, side: T.DoubleSide, roughness: .5, metalness: .4 }), gr = new T.BufferGeometry(), P = [], N = [], U = [], I = [], pl = (a, b, n, u) => { const k = P.length / 3; P.push(a[0], 0, a[1], b[0], 0, b[1], b[0], 1, b[1], a[0], 1, a[1]); for (let i = 0; i < 4; i++) N.push(...n); U.push(0, 0, u, 0, u, 1, 0, 1); I.push(k, k + 1, k + 2, k, k + 2, k + 3) }; pl([-.5, .62], [.5, .62], [0, 0, 1], 1); pl([-.5, 0], [-.5, .62], [-1, 0, 0], .34); pl([.5, 0], [.5, .62], [1, 0, 0], .34); gr.setAttribute('position', new T.Float32BufferAttribute(P, 3)); gr.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); gr.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); gr.setIndex(I);
  instancia(g, gr, mFer, sacs, (o, l) => { cor(o, l); o.scale.set(l[4], 1, 1) });
  const lj = new T.BoxGeometry(1, .14, .7); lj.translate(0, -.06, .33); instancia(g, lj, pedra, sacs, (o, l) => { cor(o, l); o.scale.set(l[4] + .1, 1, 1) });
  const cn = new T.BoxGeometry(1, .34, .34); instancia(g, cn, pedra, cornijas, (o, l) => { cor(o, l); o.scale.x = l[4] });
  const td = new T.BufferGeometry(); td.setAttribute('position', new T.Float32BufferAttribute([-.5, 0, .04, .5, 0, .04, .5, -.62, 1.25, -.5, -.62, 1.25, -.5, -.62, 1.25, .5, -.62, 1.25, .5, -.84, 1.26, -.5, -.84, 1.26], 3)); td.setIndex([0, 3, 2, 0, 2, 1, 4, 7, 6, 4, 6, 5]); td.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1], 2)); td.computeVertexNormals();
  const PT = [0x8c2b24, 0x23564a, 0xc8b48a, 0x27426b, 0x9a6a2c]; instancia(g, td, S.std({ color: 0xffffff, side: T.DoubleSide, roughness: .95 }), toldos, (o, l) => { cor(o, l); o.scale.x = l[4] }, 1, (l, c) => c.setHex(PT[l[5] * 50 % 5 | 0]));
}

/* Candeeiros de ferro com lanterna, à escala de 4,2 m */
export function candeeiros(S) {
  const g = new T.Group(), o = new Obra(); o.cil('f', .09, .14, .7, 0, .35, 0, 8).cil('f', .045, .06, 3, 0, 2.1, 0, 7).cil('f', .1, .1, .06, 0, .75, 0, 8).cil('f', .16, .08, .1, 0, 3.62, 0, 6).cil('f', .03, .26, .2, 0, 4.22, 0, 6).cil('f', .02, .02, .7, 0, 3.4, 0, 5, 0, 0, Math.PI / 2);
  const lu = new T.CylinderGeometry(.2, .13, .46, 6); lu.translate(0, 3.9, 0); const L = S.luzes.filter(l => l[2] === 1).map(([x, z]) => [x, S.alt(x, z), z]), perto = L.filter(l => S.corredor(l[0], l[2]) < 300);
  instancia(g, o.geo('f'), S.std({ color: 0x18211f, roughness: .5, metalness: .5 }), perto, (q, l) => q.position.set(...l), 1, null, 160);
  S.mLamp = new T.MeshBasicMaterial({ color: new T.Color(4.6, 2.9, 1.45) }); instancia(g, lu, S.mLamp, perto, (q, l) => q.position.set(...l), 0, null, 300);
  /* halos: também são o que se vê ao longe e no reflexo do rio */
  const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.Float32BufferAttribute(L.flatMap(l => [l[0], l[1] + 3.95, l[2]]), 3)); const hm = new T.ShaderMaterial({ uniforms: { uE: S.escalaPt, uA: S.acende }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'uniform float uE;varying float d;void main(){vec4 p=modelViewMatrix*vec4(position,1.);d=-p.z;gl_Position=projectionMatrix*p;gl_PointSize=clamp(uE*1.9/d,2.2,90.);gl_Position.z-=.002*gl_Position.w*step(20.,d);}', fragmentShader: 'uniform float uA;varying float d;void main(){float r=length(gl_PointCoord-.5)*2.;float a=pow(max(0.,1.-r),2.6);gl_FragColor=vec4(vec3(1.,.62,.30)*a*uA*mix(.42,1.5,smoothstep(20.,260.,d)),1.);}' }); const pt = new T.Points(pg, hm); pt.frustumCulled = false; g.add(pt); g.name = 'candeeiros'; return g;
}

/* Árvores: tronco e copa de folhas recortadas, viradas em várias direções */
export function arvores(S) {
  const g = new T.Group(), R = sorte(5), L = S.D.arv.map(([x, z, k]) => [x, S.alt(x, z), z, k ? k * (.9 + R() * .2) : .75 + R() * .6, R() * 6.28, 0, k]).filter(l => S.corredor(l[0], l[2]) < S.q.arv && (l[6] || !(l[0] > 428 && l[0] < 474 && l[2] > 62 && l[2] < 98))); const tr = new Obra(); tr.cil('m', .10, .2, 3.4, 0, 1.6, 0, 7); for (let i = 0; i < 4; i++) { const a = i * 1.7; tr.viga('m', [0, 2.7, 0], [Math.cos(a) * 1.2, 4.6 + i * .25, Math.sin(a) * 1.2], .1, .1) }
  for (const l of L) S.paus.push([l[0], l[2], .3 + .12 * l[3]]);
  instancia(g, tr.geo('m'), S.some({ map: S.t('casca_c', { cor: 1 }), color: 0x9a8f80, roughness: .95 }, .75, 1.3), L, (o, l) => { o.position.set(l[0], l[1] - .1, l[2]); o.scale.setScalar(l[3]); o.rotation.y = l[4] }, 0, null, 220);
  const P = [], N = [], U = [], I = []; for (let i = 0; i < S.q.folhas; i++) { const a = R() * 6.283, b = Math.acos(2 * R() - 1), r = 1.9 * Math.cbrt(.35 + R() * .65), c = [Math.sin(b) * Math.cos(a) * r, 5 + Math.cos(b) * r * .85, Math.sin(b) * Math.sin(a) * r], ra = R() * 6.28, rb = R() * 1.2 - .6, s = .75 + R() * .5, u = [Math.cos(ra) * s, Math.sin(rb) * .5 * s, Math.sin(ra) * s], v = [-Math.sin(ra) * Math.sin(rb) * s, Math.cos(rb) * s, Math.cos(ra) * Math.sin(rb) * s], k = P.length / 3; for (const [e, f] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { for (let j = 0; j < 3; j++) P.push(c[j] + u[j] * e + v[j] * f); N.push(c[0] / r, (c[1] - 5) / r + .25, c[2] / r); U.push(e / 2 + .5, f / 2 + .5) } I.push(k, k + 1, k + 2, k, k + 2, k + 3) }
  const LF = L.flatMap(l => { if (l[3] < 1.45) return [l]; const k = l[3], s = Math.min(1.75, k * .66), r = k * 1.45, yc = 5 * k, o = [[l[0], l[1] + yc + k * .75 - 5 * s, l[2], s, l[4]]], n = k > 2.2 ? 8 : 6; for (let i = 0; i < n; i++) { const a = l[4] + i / n * 6.283, d = r * (.85 + R() * .3); o.push([l[0] + Math.cos(a) * d, l[1] + yc + (R() - .6) * k * .9 - 5 * s, l[2] + Math.sin(a) * d, s * (.85 + R() * .3), R() * 6.28]) } return o });
  const mi = new T.IcosahedronGeometry(1.42, 1); mi.scale(1, .82, 1); mi.translate(0, 4.95, 0); instancia(g, mi, S.some({ color: 0x1c2714, roughness: 1, flatShading: true }, 1.3, 2.4), LF, (o, l) => { o.position.set(l[0], l[1], l[2]); o.scale.setScalar(l[3]); o.rotation.y = l[4] }, 0, null, 220);
  const f = new T.BufferGeometry(); f.setAttribute('position', new T.Float32BufferAttribute(P, 3)); f.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); f.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); f.setIndex(I);
  instancia(g, f, S.some({ map: S.t('folha_oak', { cor: 1 }), color: 0xa9c08e, alphaTest: .42, side: T.DoubleSide, roughness: .9 }, 1.3, 2.4), LF, (o, l) => { o.position.set(l[0], l[1], l[2]); o.scale.set(l[3] * 1.15, l[3], l[3] * 1.15); o.rotation.y = l[4] }, 0, null, 220); g.name = 'arvores'; return g;
}
export { mGran };
