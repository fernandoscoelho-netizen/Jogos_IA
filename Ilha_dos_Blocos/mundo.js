/* Mundo realista: terreno, mar, céu, vegetação, luz e câmara.
   criaMundo(caixa, {aoTocar, progresso, etiqueta}) devolve uma promessa com { atualiza, festa, vai, qualidade, passo } */
import * as T from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {Obra,FAZ,TELAS,cais,bote,drone,lancha,iate,golfinho,tecnico,sorte} from './obras.js';
import {pessoa as humano,agarra} from './gente.js';

// Lugar de cada construção: x, z, rotação
export const OBJ=[[-15.4,1.6,-.2],[-24,.4,.22],[-17,9.6,.12],[-28,7,0],[-22.4,10.8,0],[-9.4,-7.6,.28],[-3.4,-.6,0],[-1.8,-10.8,0],[4.2,.2,-.1],[5.6,-9.4,-.22],[7.4,18.4,1.5],[6.2,8,.25],[16.8,7,-.35],[16.9,17.6,1.72],[12,22.2,0],[21,-3.6,.12],[27.8,-4.6,-.2],[16.6,-9.2,.25],[29.6,-11.6,0],[23.2,-12.6,0]];
const ZN=[{x:-22,z:5,r:8.8,h:1},{x:-2.5,z:-5,r:10,h:3},{x:12,z:7,r:8,h:1},{x:23.2,z:-8.4,r:8.6,h:7}];
const TRI=[[-18,6],[-11,-1],[-3,-4],[4.4,-3.6],[9,4],[12,9]],TR2=[[3,-4.4],[12,-5.6],[17,-6.4],[23,-7]];
const lim=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,suave=(a,b,x)=>{x=lim((x-a)/(b-a));return x*x*(3-2*x)};
const ruido=(x,z)=>{const i=Math.floor(x),j=Math.floor(z),u=suave(0,1,x-i),v=suave(0,1,z-j);return mix(mix(sorte(i,j),sorte(i+1,j),u),mix(sorte(i,j+1),sorte(i+1,j+1),u),v)};
const fbm=(x,z)=>ruido(x,z)*.5+ruido(x*2.1+7,z*2.1)*.27+ruido(x*4.3,z*4.3+3)*.15+ruido(x*8.7,z*8.7)*.08;
const dTr=(x,z)=>Math.min(...[TRI,TR2].flatMap(t=>t.slice(1).map((b,i)=>{const a=t[i],dx=b[0]-a[0],dz=b[1]-a[1],u=lim(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz));return Math.hypot(x-a[0]-u*dx,z-a[1]-u*dz)})));
export function altura(x,z){
  if(x>2.6&&x<21.4&&z>3.5&&z<12.6)return .9;
  const n=ruido(x*.17+9,z*.17+4),ds=ZN.map(q=>Math.hypot(x-q.x,z-q.z));if(ds[3]>6&&ds[3]<16)ds[3]+=((fbm(x*.21+3,z*.21)-.42)*6.5+(ruido(x*.8,z*.8)-.5)*1.4)*suave(6.6,9,ds[3])*suave(16,12,ds[3]);let m=1.05-Math.hypot(x/30,z/16.5)+(n-.5)*.4;ZN.forEach((q,i)=>m=Math.max(m,(q.r+3.4+(n-.5)*4-ds[i])/6));
  if(x>1.6&&x<22.4&&z>=12.6)m=Math.min(m,-.5-(z-12.6)*.05);
  const f=fbm(x*.33,z*.33);if(m<=0)return Math.max(-7,m*5.5-.02)+(f-.5)*.5*lim(-m*2);
  let h=Math.min(m*5,1.5)*lim(m*3+.25)+(f-.35)*lim(m*2.4)*3.2,livre=1;
  ZN.forEach((q,i)=>{const w=suave(q.r+(i===3?4:5),q.r-.4,ds[i])*lim(m*4);h=mix(h,q.h+(f-.5)*(i===0?.35:.22),w);livre*=1-w});
  const c=suave(2.6,.8,dTr(x,z));h+=c*(-.08);return Math.max(h,m*1.2)}

const TEX='relva_c relva_n rocha_c rocha_n areia_c areia_n terra_c madeira_c madeira_n reboco_c reboco_n pedra_c pedra_n metal_c metal_n barro_c barro_n casca_c casca_n agua_n navio_hull_c navio_hull_n navio_hull_o navio_rigging_c navio_rigging_n navio_rigging_o navio_sails_c navio_sails_n navio_sails_o'.split(' ').map(n=>n+'.jpg').concat('folha_pine.png','folha_oak.png','folha_ash.png');

export async function criaMundo(caixa,{figura:figIni='m',aoTocar,progresso=()=>{},etiqueta,aoPasso,evento=()=>{},cinema=()=>{},rotulo,legenda=()=>{}}={}){
const calma=matchMedia('(prefers-reduced-motion:reduce)').matches;
const ren=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
ren.toneMapping=T.ACESFilmicToneMapping;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.shadowMap.autoUpdate=false;ren.info.autoReset=false;
const cena=new T.Scene(),cam=new T.PerspectiveCamera(30,1,1,6000);

/* Carregar texturas e geometrias */
let feitos=0;const total=TEX.length+4,mais=x=>{progresso(++feitos/total);return x},ld=new T.TextureLoader(),X={};
const des=b=>{const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u.buffer};
const geo=j=>{const g=new T.BufferGeometry(),q=new Uint16Array(des(j.p)),P=new Float32Array(q.length);for(let i=0;i<q.length;i++)P[i]=j.mi[i%3]+q[i]/65535*(j.mx[i%3]-j.mi[i%3]);g.setAttribute('position',new T.BufferAttribute(P,3));
  const n=new Int8Array(des(j.n)),N=new Float32Array(n.length);for(let i=0;i<n.length;i++)N[i]=n[i]/127;g.setAttribute('normal',new T.BufferAttribute(N,3));const u=new Int16Array(des(j.u)),U=new Float32Array(u.length);for(let i=0;i<u.length;i++)U[i]=u[i]/2048;g.setAttribute('uv',new T.BufferAttribute(U,2));g.setIndex(new T.BufferAttribute(j.g?new Uint32Array(des(j.i)):new Uint16Array(des(j.i)),1));return g};
const json=async n=>{const r=await fetch('geo/'+n+'.json');if(!r.ok)throw Error(n);return mais(await r.json())};
const[jN,jA]=await Promise.all([json('navio'),json('arvores'),...TEX.map(async f=>{const t=await ld.loadAsync('tex/'+f),n=f.split('.')[0];t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=Math.min(8,ren.capabilities.getMaxAnisotropy());if(n.endsWith('_c')||n.startsWith('folha'))t.colorSpace=T.SRGBColorSpace;if(n.startsWith('navio'))t.flipY=false;X[n]=t;mais()})]);
for(const n of Object.keys(X))if(n.startsWith('navio'))X[n].needsUpdate=true;
const modelos={navio:Object.fromEntries(Object.entries(jN).map(([k,v])=>[k,geo(v)]))};
await document.fonts?.load('800 40px "Recursive"').catch(()=>{});

/* ---------- Materiais ---------- */
const pbr=(n,o={})=>new T.MeshStandardMaterial({map:X[n+'_c'],normalMap:X[n+'_n'],vertexColors:true,roughness:.9,...o}),S=(o)=>new T.MeshStandardMaterial({vertexColors:true,...o});
const brilho={v:{value:0}};
const MAT={reboco:pbr('reboco',{normalScale:new T.Vector2(.7,.7),roughness:.92}),pedra:pbr('pedra',{normalScale:new T.Vector2(1.1,1.1)}),madeira:pbr('madeira',{roughness:.78}),metal:pbr('metal',{roughness:.42,normalScale:new T.Vector2(.5,.5)}),
 aco:pbr('metal',{roughness:.38,metalness:.85,normalScale:new T.Vector2(.5,.5)}),ferro:S({roughness:.5,metalness:.4}),barro:pbr('barro',{roughness:.85}),cal:pbr('reboco',{roughness:.95}),terra:S({map:X.terra_c,roughness:1}),rocha:pbr('rocha'),casca:pbr('casca',{roughness:.95}),
 liso:S({roughness:.72}),planta:S({roughness:.62,side:T.DoubleSide,emissive:'#0a0e04'}),pano:S({roughness:.95,side:T.DoubleSide}),vidro:S({color:'#1a262c',roughness:.06,metalness:.1,envMapIntensity:1.5,emissive:'#ffab52'}),lente:new T.MeshPhysicalMaterial({color:'#dff1f5',roughness:.04,transparent:true,opacity:.22,side:T.DoubleSide,depthWrite:false,envMapIntensity:2}),
 agua:S({roughness:.05,envMapIntensity:1.4}),luz:S({color:'#fff3d8',roughness:.3,emissive:'#ffc676'}),led:S({emissive:'#39d07a',emissiveIntensity:1.6}),verm:S({color:'#ff5a48',emissive:'#ff2a14',emissiveIntensity:1.2})};
for(const n of['hull','rigging','sails'])MAT['navio_'+n]=new T.MeshStandardMaterial({map:X[`navio_${n}_c`],normalMap:X[`navio_${n}_n`],roughnessMap:X[`navio_${n}_o`],metalnessMap:X[`navio_${n}_o`],metalness:1,roughness:1,side:T.DoubleSide,color:n==='sails'?'#fff1da':'#ffffff'});
MAT.navio_sails.color.multiplyScalar(1.7);MAT.navio_hull.color.multiplyScalar(1.6);
for(const k in TELAS)MAT['t_'+k]=S({map:TELAS[k](),roughness:k==='solar'?.12:.6,metalness:k==='solar'?.2:0});
MAT.t_solar.envMapIntensity=1.3;
const band=(()=>{const c=document.createElement('canvas');c.width=300;c.height=190;const g=c.getContext('2d');[['#1d6fa5',0],['#f4f2ea',100],['#d98a1f',200]].forEach(([k,x])=>{g.fillStyle=k;g.fillRect(x,0,100,190)});const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t})();
MAT.bandeira=S({map:band,roughness:.9,side:T.DoubleSide});
const tempo={value:0};
/* Montagem no processador gráfico: cada peça cai no lugar ou voa com o temporal */
const VERT=`#include <begin_vertex>
{float q=clamp((uT-aP.w)/.2,0.,1.),e=1.-pow(1.-q,3.),r=1.-e;vec3 c=aP.xyz;float a=fract(sin(dot(c,vec3(12.9,78.2,37.7)))*43758.5)*6.283;
vec3 l=(transformed-c)*step(.0005,q)*(uV>.5?mix(.55,1.,e):1.);float g=r*(uV>.5?7.:.7),s=sin(g),k=cos(g);if(r>0.){l=vec3(l.x*k-l.z*s,l.y,l.x*s+l.z*k);float s2=sin(g*.6),k2=cos(g*.6);l=vec3(l.x,l.y*k2-l.z*s2,l.y*s2+l.z*k2);}
transformed=c+l+(uV>.5?vec3(1.+.7*cos(a),.75+.5*sin(a*3.),.35*sin(a))*r*r*20.:vec3(cos(a)*.5,5.5,sin(a)*.5)*r);}`;
const ONDA='transformed.z+=sin(position.x*2.3-uH*5.+position.y*.6)*.16*position.x*.55;transformed.y-=position.x*.035;';
function monta(m,u,onda){const c=m.clone();c.onBeforeCompile=s=>{Object.assign(s.uniforms,{uT:u.t,uV:u.v,uH:tempo});s.vertexShader='attribute vec4 aP;uniform float uT,uV,uH;\n'+s.vertexShader.replace('#include <begin_vertex>',VERT+(onda?ONDA:''))};c.customProgramCacheKey=()=>'monta'+(onda?1:0);return c}
const mProf=u=>{const d=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});d.onBeforeCompile=s=>{Object.assign(s.uniforms,{uT:u.t,uV:u.v,uH:tempo});s.vertexShader='attribute vec4 aP;uniform float uT,uV,uH;\n'+s.vertexShader.replace('#include <begin_vertex>',VERT)};return d};
const vivos=[]; // materiais cuja luz muda com a hora
function constroi(o,u,topo,g=new T.Group(),geos=[]){
  topo??=Math.max(...o.p.map(p=>p.c.y));const por={};o.p.forEach(p=>(por[p.mat]??=[]).push(p));
  for(const k in por){const L=por[k].map(p=>{const n=p.g.attributes.position.count,a=new Float32Array(n*4),d=lim(p.c.y/topo)*.66+sorte(p.s,7)*.12;for(let i=0;i<n;i++){a[i*4]=p.c.x;a[i*4+1]=p.c.y;a[i*4+2]=p.c.z;a[i*4+3]=d}p.g.setAttribute('aP',new T.BufferAttribute(a,4));return p.g});
    const G=L.length>1?mergeGeometries(L):L[0],m=new T.Mesh(G,u?monta(MAT[k],u,k==='bandeira'):MAT[k]);m.castShadow=!['lente','agua','bandeira'].includes(k);m.receiveShadow=true;m.frustumCulled=!u;if(u&&m.castShadow)m.customDepthMaterial=u.d??=mProf(u);if(k==='vidro'||k==='luz')vivos.push([m.material,k]);g.add(m);geos.push([G,g])}
  const partes=o.subs.map(s=>{const h=new T.Group();h.position.set(s.x,s.y,s.z);g.add(h);const f=constroi(s.o,u,topo,h,geos);return{g:h,tipo:s.tipo,partes:f.partes}});return{g,partes,topo,geos}}

/* ---------- Terreno ---------- */
const NX=240,NZ=170,LX=104,LZ=74,CZ=1;const gt=new T.PlaneGeometry(LX,LZ,NX,NZ);gt.rotateX(-Math.PI/2);gt.translate(0,0,CZ);
{const p=gt.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,altura(p.getX(i),p.getZ(i)));gt.computeVertexNormals();
 const N=gt.attributes.normal,s=new Float32Array(p.count*4);for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),d=j=>Math.hypot(x-ZN[j].x,z-ZN[j].z),n=(fbm(x*.5,z*.5)-.5)*2;
   const praia=suave(ZN[0].r+4.2,ZN[0].r+1,d(0)+n*2);const areia=Math.max(suave(.95,.45,y+n*.35),praia),rocha=Math.max(suave(.80,.62,N.getY(i)+n*.05),y<-1.2?.5:0,suave(6.2,7.4,y)*suave(.45,.75,n+.35)*.7),terra=Math.max(suave(1.35,.75,dTr(x,z)+n*.4),...OBJ.map((o,j)=>j>4&&j<10||j>14?suave(4.1,2.6,Math.hypot(x-o[0],z-o[1])+n*.7)*.8:0));
   s.set([areia,rocha,terra*(1-praia*.8),0],i*4)}gt.setAttribute('aS',new T.BufferAttribute(s,4))}
const mTer=new T.MeshStandardMaterial({roughness:1});
mTer.onBeforeCompile=s=>{for(const[k,n]of Object.entries({tR:'relva_c',tRn:'relva_n',tP:'rocha_c',tPn:'rocha_n',tA:'areia_c',tAn:'areia_n',tT:'terra_c'}))s.uniforms[k]={value:X[n]};s.uniforms.uH=tempo;
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aS;varying vec4 vS;varying vec3 vW,vG;').replace('#include <begin_vertex>','#include <begin_vertex>\nvS=aS;vW=position;vG=normal;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec4 vS;varying vec3 vW,vG;uniform sampler2D tR,tRn,tP,tPn,tA,tAn,tT;uniform float uH;vec3 gN;float gR;`)
 .replace('#include <map_fragment>',`{vec2 p=vW.xz;vec3 n=normalize(vG),w=pow(abs(n),vec3(4.));w/=w.x+w.y+w.z;
 vec3 r1=texture2D(tR,p*.21).rgb,r2=texture2D(tR,p*.047+.3).rgb;vec3 relva=mix(r1,r2,.38);relva=mix(vec3(dot(relva,vec3(.3,.6,.1))),relva,.82)*vec3(.86,.98,.62);
 float macro=texture2D(tR,p*.011).g+texture2D(tT,p*.023).g;relva*=.55+.75*macro;
 vec3 roc=texture2D(tP,vW.zy*.17).rgb*w.x+texture2D(tP,p*.17).rgb*w.y+texture2D(tP,vW.xy*.17).rgb*w.z;roc=roc*vec3(1.22,1.1,.93)*(.72+.5*macro);
 vec3 are=texture2D(tA,p*.27).rgb*vec3(1.,.93,.78)*(.66+.42*macro);vec3 ter=texture2D(tT,p*.33).rgb*vec3(2.5,2.05,1.55);
 float d=texture2D(tP,p*.09).r-.5;float a=smoothstep(.35,.65,vS.x+d*.5),ro=smoothstep(.32,.62,vS.y+d*.7),te=smoothstep(.3,.7,vS.z+(r1.g-.4)*-.6);
 vec3 c=mix(relva,ter,te);c=mix(c,are,a);c=mix(c,roc,ro);
 c*=mix(.74,1.06,smoothstep(.30,.62,texture2D(tT,p*.0065+vec2(uH*.0016,uH*.0007)).g+texture2D(tR,p*.004-uH*.0005).g*.4));
 float mol=smoothstep(.42,.02,vW.y+sin(p.x*1.3+p.y)*.04+sin(uH*.55)*.05)*step(-.6,vW.y);c*=mix(1.,.52,mol);if(vW.y<0.)c*=vec3(.8,.93,.95);
 diffuseColor.rgb=c;gR=mix(mix(.95,.85,ro),.28,mol);
 vec2 k=mix((texture2D(tRn,p*.21).rg*2.-1.)*1.1,(texture2D(tAn,p*.27).rg*2.-1.)*.9,a);k=mix(k,k*.6,te);vec3 g=normalize(vec3(n.x+k.x,n.y,n.z-k.y));
 vec2 kx=texture2D(tPn,vW.zy*.17).rg*2.-1.,ky=texture2D(tPn,p*.17).rg*2.-1.,kz=texture2D(tPn,vW.xy*.17).rg*2.-1.;vec3 gr=normalize(vec3(n.x+ky.x*w.y+kz.x*w.z,n.y+kx.y*w.x+kz.y*w.z,n.z+kx.x*w.x-ky.y*w.y));
 gN=normalize(mix(g,gr,ro));}`).replace('#include <roughnessmap_fragment>','float roughnessFactor=gR;').replace('#include <normal_fragment_maps>','normal=normalize((viewMatrix*vec4(gN,0.)).xyz);')};
const ter=new T.Mesh(gt,mTer);ter.receiveShadow=ter.castShadow=true;cena.add(ter);
{const o=new Obra();cais(o);cena.add(constroi(o,null,1).g)}

/* ---------- Construções ---------- */
const naAgua=i=>i===10||i===13,nomes=Object.keys(FAZ),voz=[];
const chao=(x,z)=>x>10.4&&x<13.6&&z>12.4&&z<23?1.01:x>2.7&&x<21.3&&z>3.55&&z<12.7?1.02:altura(x,z);
nomes.forEach((n,i)=>{const[x,z,ry]=OBJ[i],o=new Obra();FAZ[n](o,modelos);const u={t:{value:0},v:{value:0}},c=constroi(o,u),y=naAgua(i)?(i===10?-.05:-.12):chao(x,z)+.02;c.g.position.set(x,y,z);c.g.rotation.y=ry;cena.add(c.g);
  // Estaleiro: estacas e fio a marcar o terreno
  const bx=new T.Box3();c.geos.forEach(([g,h])=>{g.computeBoundingBox();if(h===c.g)bx.union(g.boundingBox)});const a=Math.min(3.9,Math.max(-bx.min.x,bx.max.x)),b=Math.min(3.6,Math.max(-bx.min.z,bx.max.z)),e=new Obra();let lote=null;
  if(naAgua(i)){for(const p of[-1,1])for(const q of[-1,1]){e.bola('liso',p*3.6,.05,q*1.5,.24,'#d9532b',{det:2});e.cil('liso',p*3.6,.2,q*1.5,.035,.035,.5,'#f3efe4')}}
  else if(i!==14){const P=[[-a,-b],[a,-b],[a,b],[-a,b]];P.forEach(([p,q],k)=>{e.cx('madeira',p,-.2,q,.09,.95,.09,'#d9b98c');const r=P[(k+1)%4];e.barra('liso',[p,.6,q],[r[0],.6,r[1]],.012,'#e2532f')});if(i>14||i>4&&i<10){for(let k=0;k<3;k++)e.cx('madeira',a*.45,.02+k*.13,b*.3,1.5,.11,.7-(k%2)*.1,'#c79a68',{ry:.3})}}
  if(e.p.length){lote=constroi(e,null).g;lote.position.copy(c.g.position);lote.rotation.y=ry;cena.add(lote)}
  voz.push({...c,u,lote,a,b,x,y,z,ry,alvo:0,t:-1,alt:bx.max.y,larg:Math.max(bx.max.x-bx.min.x,(bx.max.z-bx.min.z)*.9)})});

/* Fantasma técnico da construção em falta */
const mF0=new T.MeshBasicMaterial({colorWrite:false}),mF=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:tempo},vertexShader:'varying vec3 n,v;varying float y;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;y=(modelMatrix*vec4(position,1.)).y;gl_Position=projectionMatrix*p;}',
 fragmentShader:'varying vec3 n,v;varying float y;uniform float t;void main(){float f=1.-abs(dot(normalize(n),normalize(v)));float l=smoothstep(.93,1.,fract(y*1.6-t*.35));gl_FragColor=vec4(vec3(.75,.9,1.)*1.1,.10+.42*f*f+l*.18);}'});
mF0.side=mF.side=T.DoubleSide;let fan=new T.Group(),fanI=-1;cena.add(fan);
function fantasma(i){if(i===fanI)return;fan.clear();fanI=i;if(i<0)return;const o=voz[i];o.g.updateMatrixWorld(true);o.geos.forEach(([g,h])=>[[mF0,8],[mF,9]].forEach(([m,r])=>{const q=new T.Mesh(g,m);q.matrixAutoUpdate=false;q.matrix.copy(h.matrixWorld);q.renderOrder=r;q.userData.sem=1;fan.add(q)}))}

/* ---------- Vegetação ---------- */
const VISTA=[-.02,-.1,-.16,.1],semFace=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')},vento=(m,k,f=1)=>{m.onBeforeCompile=s=>{if(f)semFace(s);s.uniforms.uH=tempo;s.vertexShader='uniform float uH;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
{vec3 o=vec3(instanceMatrix[3]);float h=max(position.y,0.)*${k};float w=sin(uH*1.1+o.x*.4+o.z*.3)*.6+sin(uH*2.7+o.x+position.x*.5)*.25;transformed.x+=w*h;transformed.z+=w*h*.5;}`)};return m};
const tapa=(x,z,r)=>OBJ.some((o,i)=>{const g=VISTA[Math.floor(i/5)]-.0,dx=x-o[0],dz=z-o[1],s=dx*Math.sin(g)+dz*Math.cos(g),l=Math.abs(dx*Math.cos(g)-dz*Math.sin(g));return Math.hypot(dx,dz)<4.6||s>-1&&s<27&&l<r+.3+s*.05});
const arv=[],arb=[];for(let i=0,k=0;i<5200;i++){const x=(sorte(i,11)-.5)*76,z=(sorte(i,12)-.5)*46-1,y=altura(x,z);if(y<1.05||dTr(x,z)<1.7)continue;if(x>1&&x<23&&z>1.5)continue;
  const f=arv.every(a=>Math.hypot(a[0]-x,a[2]-z)>2.5),baixo=tapa(x,z,3.6);if(!baixo&&f&&arv.length<86&&ZN.every((q,j)=>Math.hypot(x-q.x,z-q.z)>q.r-(j===1?1:0)))arv.push([x,y,z,sorte(i,13)]);else if(!OBJ.some(o=>Math.hypot(x-o[0],z-o[1])<4.4)&&arb.length<95&&Math.abs(altura(x+.6,z)-y)+Math.abs(altura(x,z+.6)-y)<.7&&arb.every(a=>Math.hypot(a[0]-x,a[2]-z)>1.3))arb.push([x,y,z,sorte(i,14)])}
const ESP=[(_,i)=>i%5<2,(_,i)=>i%5===2||i%5===3,(_,i)=>i%5===4];
const M4=new T.Matrix4(),Q=new T.Quaternion(),P3=new T.Vector3(),E3=new T.Vector3(),UP=new T.Vector3(0,1,0),cor=new T.Color(),veg=[];
const mCas=vento(new T.MeshStandardMaterial({map:X.casca_c,normalMap:X.casca_n,roughness:.95,color:'#d8c8b4'}),.006,0),foll=(n,c)=>vento(new T.MeshStandardMaterial({map:X['folha_'+n],emissiveMap:X['folha_'+n],emissive:'#1c2008',alphaTest:.42,side:T.DoubleSide,roughness:.7,color:c,envMapIntensity:.7}),.006);
function planta(j,mat,L,esc,tons){const R=geo(j.ramo),F=geo(j.folha);F.computeBoundingBox();const c=F.boundingBox.getCenter(new T.Vector3()),s=F.boundingBox.getSize(new T.Vector3()),p=F.attributes.position,n=F.attributes.normal,C=new Float32Array(p.count*3);
  // Normais a partir do centro da copa: a luz envolve a árvore em vez de cintilar folha a folha
  for(let i=0;i<p.count;i++){P3.set((p.getX(i)-c.x)/s.x,(p.getY(i)-c.y)/s.y+.25,(p.getZ(i)-c.z)/s.z);const o=lim(P3.length()*1.7,.0,1);P3.normalize();n.setXYZ(i,P3.x,P3.y,P3.z);const k=.42+.58*o*lim(.65+P3.y*.5);C[i*3]=C[i*3+1]=C[i*3+2]=k}F.setAttribute('color',new T.BufferAttribute(C,3));mat.vertexColors=true;
  for(const[g,m]of[[R,mCas],[F,mat]]){const I=new T.InstancedMesh(g,m,L.length);L.forEach(([x,y,z,r],i)=>{const e=esc*(.78+r*.5);M4.compose(P3.set(x,y-.12,z),Q.setFromAxisAngle(UP,r*37),E3.set(e,e*(.94+((r*7)%1)*.16),e));I.setMatrixAt(i,M4);if(m===mat)I.setColorAt(i,cor.set(tons[i%tons.length]))});I.castShadow=I.receiveShadow=true;I.computeBoundingSphere();cena.add(I);I.userData.n=L.length;veg.push(I)}}
const mPin=foll('pine','#ffffff'),mOak=foll('oak','#f4e9a8'),mAsh=foll('ash','#efe6a2');
planta(jA.manso1,mPin,arv.filter((_,i)=>i%5<2),.158,['#ffffff','#e6ecd0','#f2edc9']);planta(jA.manso2,mPin,arv.filter((_,i)=>i%5===2||i%5===3),.165,['#f4f4dd','#dfe8cc','#ffffff']);planta(jA.folhosa,mOak,arv.filter((_,i)=>i%5===4),.15,['#ffffff','#f1e6b8','#dbe6bd']);planta(jA.arbusto,mAsh,arb,.105,['#ffffff','#dfe7b6','#f3e2b0','#cfdcae']);
// Erva: tufos de lâminas, só onde há relva
{const G=[];for(let i=0;i<7;i++){const a=i*2.4,h=.26+sorte(i,1)*.2,w=.022,q=.09+sorte(i,2)*.12,g=new T.BufferGeometry(),r=.07*sorte(i,4),c=Math.cos(a),s=Math.sin(a),p=(u,k,l)=>[c*(r+q*k*k)-s*u,h*l,s*(r+q*k*k)+c*u];
   g.setAttribute('position',new T.Float32BufferAttribute([...p(-w,0,0),...p(w,0,0),...p(-w*.7,.55,.6),...p(w,0,0),...p(w*.7,.55,.6),...p(-w*.7,.55,.6),...p(-w*.7,.55,.6),...p(w*.7,.55,.6),...p(0,1,1)],3));g.setAttribute('normal',new T.Float32BufferAttribute(Array(9).fill([c*.25,.95,s*.25]).flat(),3));g.setAttribute('color',new T.Float32BufferAttribute([.35,.35,.62,.35,.62,.62,.62,.62,1].flatMap(k=>[k,k,k*.8]),3));G.push(g)}
 const L=[];for(let i=0;i<60000&&L.length<15000;i++){const x=(sorte(i,21)-.5)*78,z=(sorte(i,22)-.5)*48-1,y=altura(x,z);if(y<1.25||dTr(x,z)<1.15||x>2&&x<22&&z>2.6||Math.hypot(x-ZN[0].x,z-ZN[0].z)<12)continue;if(OBJ.some((o,j)=>j>4&&Math.hypot(x-o[0],z-o[1])<(j===3?1:3.2)))continue;if(Math.abs(altura(x+.4,z)-y)+Math.abs(altura(x,z+.4)-y)>.42)continue;if(fbm(x*.6,z*.6)<.36)continue;L.push([x,y,z,sorte(i,23)])}
 const m=vento(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.8,envMapIntensity:.6}),.1),I=new T.InstancedMesh(mergeGeometries(G),m,L.length);L.forEach(([x,y,z,r],i)=>{const e=.7+r*.8;M4.compose(P3.set(x,y-.03,z),Q.setFromAxisAngle(UP,r*90),E3.set(e,e,e));I.setMatrixAt(i,M4);I.setColorAt(i,cor.set(['#8fa04a','#a3a855','#7a9443','#b5ab66'][i%4]))});I.receiveShadow=true;I.userData.n=L.length;I.userData.erva=1;I.computeBoundingSphere();cena.add(I);veg.push(I)}
// Rochas na costa
const ROCHAS=[];
{const o=new Obra();const pedra=(x,y,z,r,s)=>{if(r>.24)ROCHAS.push([x,z,r]);const g=new T.IcosahedronGeometry(r,5),p=g.attributes.position;for(let i=0;i<p.count;i++){P3.fromBufferAttribute(p,i);const n=P3.clone().normalize(),k=1+(fbm(n.x*1.7+s,n.z*1.7+n.y*2)-.5)*.9+(ruido(n.x*7+s,n.y*7+n.z*5)-.5)*.14;p.setXYZ(i,P3.x*k*1.25,P3.y*k*.72,P3.z*k)}g.computeVertexNormals();o.add('rocha',g,x,y,z,['#d8cdb8','#c4b9a6','#e2d8c4'][s%3],{ry:s})};
 [[-37,15,2],[-34,18.5,1.1],[31,14,1.8],[34.5,10.5,1.1],[-13,20.6,1.3],[38,-18,2.6],[-35,-13,1.8],[27,16.5,.9],[-9.5,18.8,.8],[35.5,-3,1.5],[-38.5,11.5,.9]].forEach(([x,z,r],i)=>pedra(x,Math.min(.1,altura(x,z)+r*.4),z,r,i));for(let i=0;i<150;i++){const x=(sorte(i,31)-.5)*80,z=(sorte(i,32)-.5)*52,y=altura(x,z);if(y>-.5&&y<6&&!OBJ.some(q=>Math.hypot(x-q[0],z-q[1])<4)&&dTr(x,z)>1.4&&!(x>1&&x<23&&z>2))pedra(x,y,z,.16+sorte(i,33)**3*.75,i)}
 const g=constroi(o,null).g;cena.add(g)}

/* ---------- Céu: calculado uma vez por hora do dia, serve de fundo, reflexo e luz ambiente ---------- */
const U={zen:{value:new T.Color()},hor:{value:new T.Color()},sol:{value:new T.Vector3()},cSol:{value:new T.Color()},noite:{value:0},nub:{value:.5},chao:{value:new T.Color()}};
const rtCeu=new T.WebGLRenderTarget(2048,1024,{type:T.HalfFloatType,minFilter:T.LinearFilter,generateMipmaps:false,depthBuffer:false});rtCeu.texture.mapping=T.EquirectangularReflectionMapping;rtCeu.texture.wrapS=T.RepeatWrapping;
const cC=new T.OrthographicCamera(-1,1,1,-1,0,1),mCeu=new T.ShaderMaterial({uniforms:U,depthTest:false,depthWrite:false,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`
varying vec2 u;uniform vec3 zen,hor,sol,cSol,chao;uniform float noite,nub;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<7;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
float nu(vec2 p){float b=fb(p*.55);return fb(p+vec2(b*1.3,b))*.72+b*.34;}
void main(){float a=(u.x-.5)*6.2831853,e=(u.y-.5)*3.14159265;vec3 d=vec3(cos(a)*cos(e),sin(e),sin(a)*cos(e));float y=max(d.y,0.);
vec3 c=mix(hor,zen,1.-exp(-y*5.2));float s=max(dot(d,sol),0.);c+=cSol*(.10*pow(s,5.)+.35*pow(s,60.)+1.4*pow(s,900.));
vec2 g=vec2(a*150.*max(cos(e),.3),e*150.);vec2 gi=floor(g);float st=step(.988,h(gi+7.));c+=noite*noite*noite*st*vec3(.8,.9,1.)*smoothstep(.5,.1,length(fract(g)-.5))*(.25+1.1*h(gi+2.))*step(.02,d.y);
if(d.y>0.){vec2 p=d.xz/(d.y+.09)*.95+vec2(4.,1.7);float f=nu(p),co=smoothstep(nub,nub+.3,f);vec2 l=normalize(sol.xz+.0001)*.16;float f2=nu(p+l);float som=clamp(.55+(f-f2)*3.2,0.,1.);
vec3 cl=mix(mix(hor,zen,.55)*.62+.04*(1.-noite),cSol*.62+hor*.42,som);cl+=cSol*pow(s,10.)*.5*(1.-co);c=mix(c,cl,co*smoothstep(.012,.10,d.y)*(1.-noite*.35)*.93);}
c=mix(c,hor*.96,smoothstep(.045,0.,abs(d.y))*.6);if(d.y<0.)c=mix(hor*.96,chao,smoothstep(-.03,-.3,d.y));gl_FragColor=vec4(c,1.);}`});
const cCeu=new T.Scene();cCeu.add(new T.Mesh(new T.PlaneGeometry(2,2),mCeu));const cupula=new T.Mesh(new T.SphereGeometry(3000,48,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:false,uniforms:{c:{value:rtCeu.texture},t:tempo},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 d;uniform sampler2D c;uniform float t;void main(){vec3 n=normalize(d);float a=atan(n.z,n.x)*.15915494+.5+t*.00016;gl_FragColor=vec4(textureLod(c,vec2(a,asin(n.y)*.31830989+.5),0.).rgb,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));cupula.renderOrder=-10;cupula.frustumCulled=false;cupula.userData.sem=1;cena.add(cupula);const pm=new T.PMREMGenerator(ren);let env=null;
function ceu(){const a=ren.getRenderTarget(),s=ren.shadowMap.needsUpdate;ren.shadowMap.needsUpdate=false;ren.setRenderTarget(rtCeu);ren.render(cCeu,cC);ren.setRenderTarget(a);const v=env;env=pm.fromEquirectangular(rtCeu.texture);cena.environment=env.texture;v?.dispose();ren.shadowMap.needsUpdate=s}

/* ---------- Mar ---------- */
const HW=208,HH=148,tH=(()=>{const D=new Float32Array(HW*HH);for(let j=0;j<HH;j++)for(let i=0;i<HW;i++)D[j*HW+i]=altura((i+.5)/HW*LX-LX/2,(j+.5)/HH*LZ-LZ/2+CZ);const u=new Uint16Array(D.length);for(let i=0;i<D.length;i++)u[i]=T.DataUtils.toHalfFloat(D[i]);const t=new T.DataTexture(u,HW,HH,T.RedFormat,T.HalfFloatType);t.minFilter=t.magFilter=T.LinearFilter;t.unpackAlignment=1;t.needsUpdate=true;return t})();
const rtR=new T.WebGLRenderTarget(1024,1024,{type:T.HalfFloatType,samples:0}),cR=new T.PerspectiveCamera(),mR=new T.Matrix4();
const UM={tN:{value:X.agua_n},tH:{value:tH},ceu:{value:rtCeu.texture},ref:{value:rtR.texture},mR:{value:mR},temR:{value:0},t:tempo,sol:U.sol,cSol:U.cSol,hor:U.hor,raso:{value:new T.Color()},fundo:{value:new T.Color()},amb:{value:1},noite:U.noite,cen:{value:new T.Vector2()},ag:{value:1},bo:{value:[0,1,2,3].map(()=>new T.Vector4(0,-9999,1,0))},bd:{value:[0,1,2,3].map(()=>new T.Vector4(1,1,0,0))}};
/* Ondulação: sete ondas de Gerstner. O mesmo cálculo corre na placa gráfica (superfície) e aqui (barcos e câmara).
   [comprimento, amplitude, direção] em metros e radianos; a direção média é a do vento */
const ONDAS=[[34,.17,2.25],[24.5,.135,1.86],[17.3,.105,2.62],[11.6,.075,1.55],[7.7,.052,2.4],[5.2,.034,1.98],[3.5,.021,2.85]].map(([l,a,g])=>{const k=6.28319/l;return[Math.cos(g),Math.sin(g),k,a,Math.sqrt(9.81*k)*.86]});
const oGL=ONDAS.map(o=>`O(${o.map(x=>x.toFixed(5)).join(',')})`).join(' '),PROFGL=`float pr(vec2 q){vec2 uvH=(q-vec2(${(-LX/2).toFixed(1)},${(CZ-LZ/2).toFixed(1)}))/vec2(${LX}.,${LZ}.);vec2 bo=smoothstep(vec2(0.),vec2(.04),uvH)*smoothstep(vec2(0.),vec2(.04),1.-uvH);return mix(8.,-texture2D(tH,clamp(uvH,.002,.998)).r,bo.x*bo.y);}
float am(vec2 q,float d){return ag*mix(.17,1.,smoothstep(.2,5.5,d))*(.82+.38*sin(dot(q,vec2(.043,.027))+t*.13)*sin(dot(q,vec2(-.025,.039))-t*.09));}
float qz(){return min(1.7,3.1/ag);}
`;
/* Altura da água num ponto do mundo */
const onda=(x,z)=>{const ag=UM.ag.value,h=tempo.value,sm=(a,b,v)=>{v=lim((v-a)/(b-a));return v*v*(3-2*v)},d=Math.abs(x)<LX/2-3&&Math.abs(z-CZ)<LZ/2-3?-altura(x,z):8,A=ag*mix(.17,1,sm(.2,5.5,d))*(.82+.38*Math.sin(x*.043+z*.027+h*.13)*Math.sin(-x*.025+z*.039-h*.09)),Q=Math.min(1.7,3.1/ag);let a=x,b=z,y=0;
  for(let i=0;i<3;i++){let dx=0,dz=0;y=0;for(const[u,v,k,m,w]of ONDAS){const f=k*(u*a+v*b)-w*h,c=Math.cos(f)*Q*m*A;dx+=u*c;dz+=v*c;y+=m*A*Math.sin(f)}a=x-dx;b=z-dz}return y};
/* Um barco assenta em quatro pontos do casco e segue a onda com alguma inércia. n: lugar no mar para espuma e rasto */
const flutua=(g,n,x,z,ry,L,B,y0,vel,dt,dentro=1)=>{const c=Math.cos(ry),s=Math.sin(ry),p=onda(x+c*L*.7,z-s*L*.7),q=onda(x-c*L*.7,z+s*L*.7),e=onda(x+s*B,z+c*B),d=onda(x-s*B,z-c*B),u=g.userData,k=u.mar?1-Math.exp(-dt*3.2):1;u.mar??=[0,0,0];u.mar[0]=mix(u.mar[0],(p+q+e+d)/4,1-Math.exp(-dt*9)*(k<1));u.mar[1]=mix(u.mar[1],Math.atan2(p-q,L*1.4)*.7+vel*.012,k);u.mar[2]=mix(u.mar[2],-Math.atan2(e-d,B*2)*.55,k);
  g.position.set(x,y0+u.mar[0]*dentro,z);g.rotation.order='YXZ';g.rotation.set(u.mar[2],ry,u.mar[1]);UM.bo.value[n].set(x,z,c,s);UM.bd.value[n].set(L,B,vel,1)};
/* Malha polar centrada na câmara: fina ao perto, larga ao longe */
const malhaMar=e=>{const R=[0];for(let r=.5;r<4600;r+=Math.max(.34,r*e))R.push(r);const n=Math.round(6.28319/e),P=new Float32Array(R.length*(n+1)*3),I=[];R.forEach((r,i)=>{for(let j=0;j<=n;j++){const a=j/n*6.28318531;P.set([Math.cos(a)*r,Math.max(.34,r*e),Math.sin(a)*r],(i*(n+1)+j)*3)}});for(let i=0;i<R.length-1;i++)for(let j=0;j<n;j++){const a=i*(n+1)+j,b=a+n+1;I.push(a,a+1,b,b,a+1,b+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setIndex(I);return g};
const mar=new T.Mesh(malhaMar(.027),new T.ShaderMaterial({uniforms:UM,transparent:true,side:T.DoubleSide,vertexShader:`varying vec3 p;varying vec2 q0;varying vec4 r;uniform mat4 mR;uniform vec2 cen;uniform float t,ag;uniform sampler2D tH;
${PROFGL}
void main(){vec2 q=position.xz+cen;q0=q;float s=position.y,A=am(q,pr(q)),Q=qz();vec3 d=vec3(0.);
#define O(u,v,k,m,w) {float f=k*(u*q.x+v*q.y)-w*t,e=m*A*(1.-smoothstep(1.25/k,2.4/k,s));d+=vec3(u*Q*cos(f),sin(f),v*Q*cos(f))*e;}
${oGL}
p=vec3(q.x,0.,q.y)+d;r=mR*vec4(p.x,0.,p.z,1.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,fragmentShader:`
varying vec3 p;varying vec2 q0;varying vec4 r;uniform sampler2D tN,tH,ceu,ref;uniform vec3 sol,cSol,hor,raso,fundo;uniform float t,temR,amb,noite,ag;uniform vec4 bo[4],bd[4];
${PROFGL}
vec3 sk(vec3 d){return textureLod(ceu,vec2(atan(d.z,d.x)*.15915494+.5+t*.00016,asin(clamp(d.y,-1.,1.))*.31830989+.5),1.).rgb;}
void main(){vec3 v=cameraPosition-p;float dist=length(v);v/=dist;vec2 q=p.xz;float prof=pr(q)+p.y,A=am(q0,pr(q0)),Q=qz();
// Inclinação das ondas grandes, calculada por ponto; as curtas apagam-se com a distância
vec2 g=vec2(0.);float J=1.;
#define O(u,v,k,m,w) {float f=k*(u*q0.x+v*q0.y)-w*t,e=m*A*k*(1.-smoothstep(70./k,330./k,dist));g+=vec2(u,v)*e*cos(f);J-=Q*e*sin(f);}
${oGL}
// Ondulação miúda do vento, em quatro escalas que se cruzam
vec2 w1=texture2D(tN,q*.071+vec2(t*.021,-t*.017)).rg+texture2D(tN,q.yx*.083-vec2(t*.016,t*.02)).gr-1.,w2=texture2D(tN,q*.23+vec2(-t*.034,-t*.041)).rg+texture2D(tN,q.yx*.31+vec2(t*.05,-t*.036)).gr-1.,w3=texture2D(tN,q*.83+vec2(t*.09,-t*.11)).rg-.5,w4=texture2D(tN,q.yx*2.1+vec2(-t*.17,t*.13)).gr-.5;
float cal=mix(1.,.45,smoothstep(3.,.2,prof))*mix(.8,1.25,clamp(ag-1.,0.,1.)),lo1=1.-smoothstep(120.,900.,dist)*.75,lo2=1.-smoothstep(40.,420.,dist)*.8;
vec2 de=(w1*.20*lo1+w2*.34*lo2+(w3*.34+w4*.26)*(1.-smoothstep(10.,90.,dist)))*cal;vec3 n=normalize(vec3(-g.x/max(J,.35)-de.x,1.,-g.y/max(J,.35)-de.y));
float nv=max(dot(n,v),.0),f=.02+.98*pow(1.-nv,5.);f*=mix(1.,.72,smoothstep(20.,200.,dist));vec3 R=reflect(-v,n);R.y=abs(R.y)+.015;vec3 re=sk(normalize(R));
if(temR>.5){vec2 s=r.xy/r.w+n.xz*.13;vec4 m=(texture2D(ref,s)+texture2D(ref,s+vec2(.004,.012))+texture2D(ref,s-vec2(.003,.016)))/3.;re=mix(re,m.rgb,m.a*.85);}else re*=mix(vec3(1.),vec3(.50,.63,.74),smoothstep(.08,.5,f)*(1.-smoothstep(120.,800.,dist)));
float ab=1.-exp(-max(prof,0.)*.62);vec3 co=mix(raso,fundo,ab)*amb;float cr=max(p.y,0.)/(.2+.35*ag);co+=raso*amb*cr*(.30+.9*pow(max(dot(-v,sol),0.),3.))*(.35+.65*ab);co+=raso*amb*max(0.,(w1.x+w1.y)*.10);
float ru=texture2D(tN,q*.17+t*.012).r*.55+texture2D(tN,q*.47-t*.02).g*.45,nf=clamp((ru-.5)*2.9+.5,0.,1.),ne=clamp((texture2D(tN,q*.62+t*.01).r*.5+texture2D(tN,q*1.7-t*.015).g*.5-.5)*2.7+.5,0.,1.);
// Espuma: rebentação na margem, cristas que se fecham e barcos
float on=sin(prof*5.2+t*.95+ru*3.),es=smoothstep(.62,1.,on)*smoothstep(1.15,.12,prof)*smoothstep(.40,.62,ru)+smoothstep(.17,.02,prof+(ru-.5)*.22);es*=step(-.6,prof);
float ca=smoothstep(.80,.50,J)*(1.-smoothstep(150.,420.,dist));es+=smoothstep(1.02-ca*.95,1.25-ca*.8,nf*.55+ne*.45+ca*.18)*ca*1.3;
float oc=1.;for(int i=0;i<4;i++){if(bd[i].w<.5)continue;vec2 l=q-bo[i].xy;float lx=l.x*bo[i].z-l.y*bo[i].w,lz=abs(l.x*bo[i].w+l.y*bo[i].z),L=bd[i].x,B=bd[i].y,ve=bd[i].z;if(abs(lx)>L+46.||lz>26.)continue;
float hw=B*pow(clamp((.5-lx/(2.*L))*2.3,0.,1.),.62)*.93,d=max(lz-hw,abs(lx)-L*.97);if(max(lz-hw*.72,abs(lx)-L*.8)<0.)discard;oc*=mix(.38,1.,smoothstep(-.1,1.5,d));
float fr=max(0.,L-lx),at=max(0.,-L-lx);es+=smoothstep(.42+.5*ve,.0,d+(1.-nf)*.35)*step(-.35,d)*(.13+.87*ve);
es+=ve*smoothstep(B*.75+at*.10,B*.2,lz+(nf-.5)*1.1)*step(.001,at)*exp(-at/17.)*smoothstep(.75-.6*exp(-at/6.),1.05-.4*exp(-at/6.),ne*.6+nf*.4+.28);
float ar=abs(lz-(B*.55+fr*.33));es+=ve*smoothstep(.45+fr*.045,0.,ar+(1.-ne)*.5)*exp(-fr/12.)*step(lx,L*.8)*1.1;}
es=clamp(es,0.,1.)*mix(.62,1.,smoothstep(.2,.8,ne));co*=oc;re*=mix(.55,1.,oc);
vec3 H=normalize(sol+v);float nh=max(dot(n,H),0.),sp=pow(nh,520.)*9.+pow(nh,90.)*.16;vec3 c=mix(co,re,f)+cSol*sp*(1.-noite*.6)*oc;
c=mix(c,(cSol*.30*(.55+.45*max(dot(n,sol),0.))+hor*.52+.04)*mix(1.,.8,noite),es*.86);
float al=clamp(1.-exp(-max(prof,0.)*1.5)+f+es,0.,1.);al=mix(al,1.,smoothstep(60.,120.,dist));
vec3 lo=normalize(vec3(-v.x,.012,-v.z));c=mix(c,sk(lo),smoothstep(90.,1300.,dist)*.95);gl_FragColor=vec4(c,al);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));mar.frustumCulled=false;mar.renderOrder=3;cena.add(mar);
function espelho(){const c=new T.Vector3().setFromMatrixPosition(cam.matrixWorld),rot=new T.Matrix4().extractRotation(cam.matrixWorld),n=new T.Vector3(0,1,0),alvo=new T.Vector3(0,0,-1).applyMatrix4(rot).add(c);cR.position.set(c.x,-c.y,c.z);cR.up.set(0,1,0).applyMatrix4(rot).reflect(n);cR.lookAt(alvo.x,-alvo.y,alvo.z);cR.near=cam.near;cR.far=cam.far;cR.updateMatrixWorld();cR.projectionMatrix.copy(cam.projectionMatrix);
  mR.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(cR.projectionMatrix).multiply(cR.matrixWorldInverse);
  const pl=new T.Plane(new T.Vector3(0,1,0),.02).applyMatrix4(cR.matrixWorldInverse),k=new T.Vector4(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant),e=cR.projectionMatrix.elements,q=new T.Vector4((Math.sign(k.x)+e[8])/e[0],(Math.sign(k.y)+e[9])/e[5],-1,(1+e[10])/e[14]);k.multiplyScalar(2/k.dot(q));e[2]=k.x;e[6]=k.y;e[10]=k.z+1;e[14]=k.w;
  const vis=[mar,fan,feixe,cupula].map(o=>[o,o.visible]);vis.forEach(([o])=>o.visible=false);veg.forEach(v=>{if(v.userData.erva)v.visible=false});const s=ren.shadowMap.needsUpdate;ren.shadowMap.needsUpdate=false;ren.setRenderTarget(rtR);ren.setClearColor(0,0);ren.clear();ren.render(cena,cR);ren.setRenderTarget(null);vis.forEach(([o,v])=>o.visible=v);veg.forEach(v=>v.visible=true);ren.shadowMap.needsUpdate=s}

/* ---------- Luzes, drone, gaivotas, chuva, fogo de artifício ---------- */
const sol=new T.DirectionalLight();sol.castShadow=true;sol.shadow.mapSize.set(2048,2048);Object.assign(sol.shadow.camera,{left:-44,right:44,top:34,bottom:-34,near:10,far:200});sol.shadow.bias=-.0004;sol.shadow.normalBias=.05;sol.shadow.radius=2.2;cena.add(sol,sol.target);
const focos=[[-8.6,2.6,-3.6,5,'#ffb768'],[-2,3,-6.6,7,'#ffb768'],[12,3.1,22.2,14,'#ffd08a'],[16.8,2.4,-5.6,17,'#ffb768'],[-23,3,5.2,1,'#ffb768']].map(([x,y,z,i,c])=>{const l=new T.PointLight(c,0,17,1.7);l.position.set(x,chao(x,z)+y,z);l.userData.i=i;cena.add(l);return l});
const feixe=new T.Group();{const g=new T.CylinderGeometry(.35,4.2,70,28,1,true);g.translate(0,-35,0);g.rotateZ(Math.PI/2);const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{k:{value:0}},vertexShader:'varying float x;varying vec3 n,v;void main(){x=abs(position.x)/70.;vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}',fragmentShader:'varying float x;varying vec3 n,v;uniform float k;void main(){float f=pow(abs(dot(normalize(n),normalize(v))),1.6);gl_FragColor=vec4(vec3(1.,.9,.66)*k*f*pow(1.-x,2.),1.);}'});const a=new T.Mesh(g,m),b=new T.Mesh(g,m);b.rotation.y=Math.PI;feixe.add(a,b);feixe.userData.m=m;a.renderOrder=b.renderOrder=5;feixe.position.set(OBJ[19][0],voz[19].y+14.6,OBJ[19][1]);cena.add(feixe)}
const dr=(()=>{const o=new Obra();drone(o);const c=constroi(o,null);c.g.scale.setScalar(.6);c.g.position.set(-10,9,8);cena.add(c.g);return c})();
const gaiv=[];{const m=new T.MeshStandardMaterial({color:'#f2f2ee',roughness:.8,side:T.DoubleSide}),asa=(()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,0,-.12,0,0,.14,.5,.09,.05, 0,0,-.12,.5,.09,.05,.5,.09,-.14, .5,.09,-.14,.5,.09,.05,1.15,.0,.1],3));g.computeVertexNormals();return g})();for(let i=0;i<6;i++){const g=new T.Group(),c=new T.Mesh(new T.SphereGeometry(.12,10,8).scale(.8,.8,3),m),a=new T.Mesh(asa,m),b=new T.Mesh(asa,m);b.scale.x=-1;g.add(c,a,b);g.scale.setScalar(.8);g.userData={a,b};cena.add(g);gaiv.push(g)}}
const barco=(f,e)=>{const o=new Obra();f(o);const c=constroi(o,null);c.g.scale.setScalar(e);c.g.visible=false;cena.add(c.g);return c.g},gLan=barco(lancha,1),gIate=barco(iate,1.15),golf=[0,1,2].map(()=>barco(golfinho,1));gIate.visible=true;
/* Fumo das chaminés, poeira das obras e salpicos: partículas suaves */
const NP=260,part=(()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(NP*3),3));g.setAttribute('d',new T.BufferAttribute(new Float32Array(NP*3),3));const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{luz:{value:new T.Color()},esc:{value:800}},vertexShader:'attribute vec3 d;varying vec2 v;uniform float esc;void main(){v=d.yz;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=d.x*esc/-p.z;gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec2 v;uniform vec3 luz;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(luz*mix(vec3(.62,.62,.64),vec3(.95,.86,.70),v.y),v.x*smoothstep(.5,.0,r));}'});const p=new T.Points(g,m);p.frustumCulled=false;p.renderOrder=7;cena.add(p);p.userData.l=Array.from({length:NP},()=>({v:0}));return p})();
let iPart=0;const solta=(x,y,z,vx,vy,vz,dur,s0,s1,a,k)=>{Object.assign(part.userData.l[iPart=(iPart+1)%NP],{x,y,z,vx,vy,vz,v:dur,dur,s0,s1,a,k})};
function particulas(dt){const P=part.geometry.attributes.position,Dd=part.geometry.attributes.d;part.userData.l.forEach((q,i)=>{if(q.v>0){q.v-=dt;const u=1-q.v/q.dur;q.x+=q.vx*dt+dt*.18*u;q.y+=q.vy*dt;q.z+=q.vz*dt;if(q.k>2)q.vy-=6*dt;P.setXYZ(i,q.x,q.y,q.z);Dd.setXYZ(i,mix(q.s0,q.s1,u),q.a*Math.min(1,u*6)*(1-u),q.k%2)}else Dd.setXYZ(i,0,0,0)});P.needsUpdate=Dd.needsUpdate=true;part.material.uniforms.luz.value.copy(U.hor.value).multiplyScalar(.85);part.material.uniforms.luz.value.lerp(sol.color,.35);part.material.uniforms.esc.value=H*dpr*1.9}
/* ---------- Mapa de obstáculos ----------
   Grelha de 20 cm tirada da geometria real: paredes, placas, bancos, vedações, rochas e troncos.
   Cada construção tem dois contornos: o da obra marcada com estacas e o da construção pronta. */
const NV=(()=>{const c=.2,nx=440,nz=300,x0=-44,z0=-30,N=nx*nz,st=new Uint8Array(N),tr=new Uint8Array(N),mB=new Uint32Array(N),mU=new Uint32Array(N),mA=new Uint32Array(N),hB=new Float32Array(N).fill(-9),alc=new Uint8Array(N),RAIO=.27;let S=0;
  const id=(x,z)=>{const i=Math.floor((x-x0)/c),j=Math.floor((z-z0)/c);return i<0||j<0||i>=nx||j>=nz?-1:j*nx+i},cx=k=>x0+(k%nx+.5)*c,cz=k=>z0+(Math.floor(k/nx)+.5)*c;
  const disco=(x,z,r,f)=>{const a=Math.floor((x-r-x0)/c),b=Math.floor((x+r-x0)/c),d=Math.floor((z-r-z0)/c),e=Math.floor((z+r-z0)/c),q=(r+c*.35)**2;for(let j=Math.max(0,d);j<=Math.min(nz-1,e);j++)for(let i=Math.max(0,a);i<=Math.min(nx-1,b);i++)if((x0+(i+.5)*c-x)**2+(z0+(j+.5)*c-z)**2<=q)f(j*nx+i)};
  // Terreno: água e encostas demasiado íngremes
  const mx=222,mz=152,H=new Float32Array(mx*mz);for(let j=0;j<mz;j++)for(let i=0;i<mx;i++)H[j*mx+i]=altura(x0+i*.4,z0+j*.4);
  const cais=(x,z)=>x>10.4&&x<13.6&&z>12.4&&z<23||x>2.7&&x<21.3&&z>3.55&&z<12.7;
  for(let k=0;k<N;k++){const x=cx(k),z=cz(k);if(cais(x,z)){if(x<10.75&&z>12.75||x>13.25&&z>12.75||z>22.6||z>12.35&&(x<10.75||x>13.25))st[k]=1;continue}
    const u=(x-x0)/.4,v=(z-z0)/.4,i=Math.floor(u),j=Math.floor(v),q=j*mx+i,a=H[q],b=H[q+1],d=H[q+mx],e=H[q+mx+1],y=mix(mix(a,b,u-i),mix(d,e,u-i),v-j);if(y<.16||Math.hypot(b+e-a-d,d+e-a-b)/.8>1.05&&dTr(x,z)>1.35)st[k]=1}
  ROCHAS.forEach(([x,z,r])=>disco(x,z,r*1.12+RAIO*.8,k=>st[k]=1));for(const x of[4.6,8.6,15.4,19.4])disco(x,12.35,.3+RAIO,k=>st[k]=1);
  // Construções
  const A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3();
  voz.forEach((o,i)=>{const bit=1<<i,cru=new Set();
    if(!naAgua(i)&&i!==14){const ch=Math.cos(o.ry),sh=Math.sin(o.ry),a=o.a+.1+RAIO,b=o.b+.1+RAIO,R=Math.hypot(a,b);disco(o.x,o.z,R,k=>{const X=cx(k)-o.x,Z=cz(k)-o.z;if(Math.abs(X*ch-Z*sh)<a&&Math.abs(X*sh+Z*ch)<b)mU[k]|=bit})}
    if(naAgua(i))return;o.g.updateMatrixWorld(true);const moveis=new Set(o.partes.map(p=>p.g));
    o.geos.forEach(([g,h])=>{const mov=moveis.has(h),P=g.attributes.position.array,M=h.matrixWorld;for(let t=0;t<P.length;t+=9){A.fromArray(P,t).applyMatrix4(M);B.fromArray(P,t+3).applyMatrix4(M);C.fromArray(P,t+6).applyMatrix4(M);const y1=Math.max(A.y,B.y,C.y)-o.y;if(y1<.3)continue;const n=Math.min(60,Math.ceil(Math.max(A.distanceTo(B),B.distanceTo(C),C.distanceTo(A))/.17));
      for(let p=0;p<=n;p++)for(let q=0;q<=n-p;q++){const u=p/n,v=q/n,w=1-u-v,y=A.y*w+B.y*u+C.y*v-o.y;if(y<.3)continue;const k=id(A.x*w+B.x*u+C.x*v,A.z*w+B.z*u+C.z*v);if(k<0)continue;if(!mov){mA[k]|=bit;hB[k]=Math.max(hB[k],y+o.y);if(y<1.8)cru.add(k)}}}});
    cru.forEach(k=>disco(cx(k),cz(k),RAIO,q=>mB[q]|=bit))});
  const preso=(k,s=S)=>k<0||st[k]||tr[k]||mB[k]&s||mU[k]&~s,livre=(x,z)=>!preso(id(x,z));
  // Zona a que se chega sempre, com qualquer combinação de obras feitas
  function alcance(){alc.fill(0);const f=[id(-11,-1)];alc[f[0]]=1;while(f.length){const k=f.pop();for(const d of[1,-1,nx,-nx]){const q=k+d;if(q>=0&&q<N&&!alc[q]&&!st[q]&&!tr[q]&&!mB[q]&&!mU[q]){alc[q]=1;f.push(q)}}}}
  const perto=(x,z,ok=(k)=>!preso(k),R=8)=>{for(let r=0;r<R;r+=c*.9){let m=1e9,s=null;const n=Math.max(1,Math.ceil(r*6.283/c));for(let i=0;i<n;i++){const a=i/n*6.283,X=x+Math.sin(a)*r,Z=z+Math.cos(a)*r,k=id(X,Z);if(k>=0&&ok(k)){const d=Math.abs(Math.sin(a/2));if(d<m){m=d;s=[cx(k),cz(k)]}}}if(s)return s}return null};
  /* Caminho mais curto que contorna obstáculos e prefere os trilhos */
  const custo=new Float32Array(N);for(let k=0;k<N;k++)custo[k]=st[k]?1:(dTr(cx(k),cz(k))<1.1||cais(cx(k),cz(k))?.6:1);
  function caminho(a,b){const s=perto(...a),e=perto(...b);if(!s||!e)return[];const K=id(...s),L=id(...e),g=new Map([[K,0]]),de=new Map(),heap=[[0,K]],hz=k=>Math.hypot(cx(k)-e[0],cz(k)-e[1])*.6;
    const poe=v=>{heap.push(v);let i=heap.length-1;while(i&&heap[(i-1)>>1][0]>heap[i][0]){const p=(i-1)>>1;[heap[p],heap[i]]=[heap[i],heap[p]];i=p}},tira=()=>{const t=heap[0],u=heap.pop();if(heap.length){heap[0]=u;let i=0;for(;;){let m=i;for(const q of[2*i+1,2*i+2])if(q<heap.length&&heap[q][0]<heap[m][0])m=q;if(m===i)break;[heap[m],heap[i]]=[heap[i],heap[m]];i=m}}return t},fim=new Set();
    while(heap.length){const[,k]=tira();if(k===L)break;if(fim.has(k))continue;fim.add(k);for(const[d,w]of[[1,1],[-1,1],[nx,1],[-nx,1],[nx+1,1.414],[nx-1,1.414],[1-nx,1.414],[-1-nx,1.414]]){const q=k+d;if(q<0||q>=N||preso(q))continue;const v=g.get(k)+w*c*custo[q];if(v<(g.get(q)??1e9)){g.set(q,v);de.set(q,k);poe([v+hz(q),q])}}}
    if(!de.has(L)&&K!==L)return[];const r=[];for(let k=L;k!==undefined;k=de.get(k))r.unshift([cx(k),cz(k)]);
    const vista=(p,q)=>{const D=Math.hypot(p[0]-q[0],p[1]-q[1]),n=Math.ceil(D/.12);for(let i=1;i<n;i++)if(!livre(mix(p[0],q[0],i/n),mix(p[1],q[1],i/n)))return false;return true};
    const o=[r[0]];for(let i=0;i<r.length-1;){let j=Math.min(r.length-1,i+24);while(j>i+1&&!vista(r[i],r[j]))j--;o.push(r[j]);i=j}return o}
  return{livre,perto,caminho,alcance,alc,id,estado(f){S=0;f.forEach((v,i)=>{if(v)S|=1<<i})},tapado:(x,y,z)=>{const k=id(x,z);return k>=0&&mA[k]&S&&y<hB[k]+.15},
    arvores(av){tr.fill(0);ESP.forEach(f=>{const l=arv.filter(f);l.slice(0,Math.round(l.length*av)).forEach(([x,,z])=>disco(x,z,.2+RAIO,k=>tr[k]=1))});alcance()}}})();
NV.arvores(1);

/* ---------- Pessoas ---------- */
let montado=false;
/* Figura simples: só serve se um modelo não carregar */
const boneco=(p,op)=>{const o=new Obra();tecnico(o,op);const c=constroi(o,null,2),j={},v=q=>q.forEach(k=>{let n=k.tipo;if(j[n])n+='2';j[n]=k.g;v(k.partes)});v(c.partes);p.g.add(c.g);c.g.traverse(m=>m.frustumCulled=false);p.j=j};
const veste=async(p,nome,sexo,op,q)=>{const n=p.quer=(p.quer||0)+1;try{const h=await humano(nome,sexo,{sol:U.sol,...q});if(p.quer!==n)return;p.g.clear();p.j=null;p.hum=h;p.piscar=1+Math.random()*4;p.g.add(h.g);if(p===eu)comando(h)}catch(e){console.warn('Modelo em falta:',nome);if(!p.hum&&!p.j)boneco(p,op)}if(montado){sujo=30;ren.shadowMap.needsUpdate=true}};
const pessoa=()=>{const g=new T.Group();cena.add(g);return{g,j:null,hum:null,x:0,z:0,dir:0,vel:0,fase:Math.random()*6,rota:[]}};
/* Comando do drone, preso à mão */
const comando=h=>{const g=new T.Group(),b=new T.Mesh(new T.BoxGeometry(15,8.5,2.2),new T.MeshStandardMaterial({color:'#23282c',roughness:.5})),e=new T.Mesh(new T.BoxGeometry(9.5,6,.3),new T.MeshStandardMaterial({color:'#0b1a22',emissive:'#7fd0ff',emissiveIntensity:.55,roughness:.2}));e.position.z=1.2;g.add(b,e);for(const x of[-6,6]){const a=new T.Mesh(new T.CylinderGeometry(.35,.35,7,8),b.material);a.position.set(x,7,0);g.add(a);const k=new T.Mesh(new T.CylinderGeometry(.8,.6,1.4,10).rotateX(Math.PI/2),b.material);k.position.set(x,-1,1.6);g.add(k)}g.traverse(m=>{m.castShadow=true});h.com=g;h.o.R_Hand.add(g);g.position.set(9,3.5,0);g.rotation.set(0,0,0);g.visible=false};
const eu=Object.assign(pessoa(),{x:-14,z:4,dir:.4,explora:false,mov:{x:0,y:0,corre:false},yaw:.2,pit:.2});
const graca=pessoa(),povo=[0,1,2].map(pessoa);
const figura=k=>veste(eu,k==='f'?'tecnica':'tecnico',k==='f'?'f':'m',{});
await Promise.all([figura(figIni).then(()=>mais()),veste(graca,'graca','f',{Y:'#2a4a63',calca:'#4a4038',bota:'#3b2f28',capacete:false,mochila:false,cabelo:'#77706a',pele:'#cfa084',puxo:true,lenco:'#b03a2e',faixa:false}).then(()=>mais())]);
[['pescador','m',{Y:'#8f3b32',cabelo:'#2a1f1a'}],['vizinha','f',{Y:'#4d6b45',cabelo:'#6b4a2c',puxo:true}],['rapaz','m',{Y:'#c9b48a',cabelo:'#1f1a18'}]].forEach(([n,x,o],i)=>veste(povo[i],n,x,{capacete:false,mochila:false,faixa:false,bota:'#3a2f28',...o}));
[graca,...povo].forEach(p=>p.g.visible=false);
const posto=(()=>{const m={};return i=>m[i]??=(()=>{if(i===10)return[11.2,17.4];if(i===13)return[12.8,16.6];if(i===14)return NV.perto(12,20.4,k=>NV.alc[k]);const o=voz[i],g=VISTA[Math.floor(i/5)]+.25,R=Math.min(o.larg*.5,3.6)+1.3;return NV.perto(o.x+Math.sin(g)*R,o.z+Math.cos(g)*R,k=>NV.alc[k])||[o.x,o.z+4]})()})();
const roda=(p,q,k)=>{let d=(q-p.dir)%6.2832;if(d>Math.PI)d-=6.2832;if(d<-Math.PI)d+=6.2832;p.dir+=d*k};
const zonaPiso=(x,z)=>x>10.4&&x<13.6&&z>12.4?'madeira':x>2.7&&x<21.3&&z>3.55&&z<12.7?'pedra':Math.hypot(x-ZN[0].x,z-ZN[0].z)<11?'areia':'terra';
/* Movimento do corpo: mistura os movimentos captados conforme a velocidade. ob: a usar o comando do drone; aceno: a dizer adeus */
const Zb=new T.Vector3(0,0,1),qB=new T.Quaternion();
function corpo(p,dt,ob=false,aceno=false,yF){const y=yF??chao(p.x,p.z);p.y=p.y===undefined||yF!==undefined?y:mix(p.y,y,1-Math.exp(-dt*14));p.g.position.set(p.x,p.y,p.z);p.g.rotation.y=p.dir;if(p.vel>.2)eu.sombra=1;const h=p.hum;
  if(!h){const f=p.fase+=p.vel*dt*2.2,j=p.j;if(j){const a=Math.sin(f)*.45*lim(p.vel/1.4);j.pernaE.rotation.x=j.bracoD.rotation.x=-a;j.pernaD.rotation.x=j.bracoE.rotation.x=a;if(aceno)j.bracoD.rotation.x=-2.7}return}
  const A=h.A,K=h.K,mv=suave(.05,.7,p.vel),c=suave(1.55,2.7,p.vel),L=mix(h.passo[0],h.passo[1],c);p.fase+=Math.min(p.vel/L,mix(1.35,1.85,c))*dt*6.2832;
  const olha=!hist&&(t+p.g.id*3.7)%19<4.4,fala=p.fala>t,al={andar:mv*(1-c),correr:mv*c},r=1-mv;al.acenar=aceno?r:0;al.falar=!aceno&&fala?r:0;al.comando=!aceno&&!fala&&ob?r:0;const q=r-al.acenar-al.falar-al.comando;al.olhar=olha?q:0;al.parado=olha?0:q;
  const k=1-Math.exp(-dt*(mv>.5?10:5.5));let s=0;for(const n in A){const a=A[n];if(a.weight<.01&&al[n]>0&&n!=='parado')a.time=0;a.weight=mix(a.weight,al[n],k);if(a.weight<.004&&!al[n])a.weight=0;s+=a.weight}
  for(const n of['andar','correr']){const u=((p.fase/6.2832+(n==='correr'?h.des:0))%1+1)%1;A[n].timeScale=0;A[n].time=u*K[n].dur}if(s>0)for(const n in A)A[n].weight/=s;h.mx.update(dt);
  // Pálpebras e boca
  p.piscar-=dt;if(p.piscar<-.16)p.piscar=1.6+Math.random()*4.2;const b=p.piscar<0?Math.sin(Math.min(1,-p.piscar/.16)*Math.PI):0,o=h.o;for(const n of h.palp){o[n].position.copy(h.pos[n]);o[n].position.x+=(n.endsWith('Top')?-1:.2)*b*1.02}
  p.boca=mix(p.boca||0,fala?Math.max(0,Math.sin(t*13+Math.sin(t*5.3)*2.2)*.5+Math.sin(t*7.7)*.35)*.1:0,1-Math.exp(-dt*22));o.MJaw.quaternion.copy(h.rep.MJaw).multiply(qB.setFromAxisAngle(Zb,p.boca));
  if(h.com)h.com.visible=A.comando.weight>.35}
/* Segue uma lista de pontos sem cortar por dentro dos objetos */
function segue(p,dt,max){if(!p.rota.length){p.vel=mix(p.vel,0,1-Math.exp(-dt*9));return false}const[tx,tz]=p.rota[0],dx=tx-p.x,dz=tz-p.z,D=Math.hypot(dx,dz),ult=p.rota.length===1;if(D<(ult?.08:.16)){p.rota.shift();return segue(p,dt,max)}
  p.vel=mix(p.vel,ult?Math.min(max,D*3+.4):max,1-Math.exp(-dt*7));const q=Math.min(D,p.vel*dt);p.x+=dx/D*q;p.z+=dz/D*q;roda(p,Math.atan2(dx,dz),1-Math.exp(-dt*9));return true}
function anda(dt){
  if(eu.explora&&!hist){const m=eu.mov,L=Math.min(1,Math.hypot(m.x,m.y)),mexe=L>.08&&!planos.length;eu.vel=mix(eu.vel,mexe?(m.corre?5:2.9)*L:0,1-Math.exp(-dt*9));
    if(!NV.livre(eu.x,eu.z)){const q=NV.perto(eu.x,eu.z);if(q){eu.x=mix(eu.x,q[0],.25);eu.z=mix(eu.z,q[1],.25)}}
    else if(mexe){const a=Math.atan2(m.x,-m.y)+eu.yaw;roda(eu,a,1-Math.exp(-dt*10));let resto=eu.vel*dt;while(resto>.0001){const q=Math.min(.08,resto);resto-=q;
        // Encosta e desliza ao longo do obstáculo
        let ok=false;for(const g of[0,.45,-.45,.9,-.9,1.35,-1.35]){const x=eu.x+Math.sin(a+g)*q*Math.cos(g),z=eu.z+Math.cos(a+g)*q*Math.cos(g);if(NV.livre(x,z)){eu.x=x;eu.z=z;ok=true;break}}if(!ok){eu.vel*=.5;break}}}}
  else if(!hist&&temporal<.15){let tot=0,a=[eu.x,eu.z];for(const p of eu.rota){tot+=Math.hypot(p[0]-a[0],p[1]-a[1]);a=p}if(calma&&eu.rota.length){[eu.x,eu.z]=eu.rota.at(-1);eu.rota=[]}
    const andava=eu.rota.length>0;if(!segue(eu,dt,Math.min(6,Math.max(1.7,tot/4)))&&est.ini&&!todos()){if(andava)evento('chegou');const o=voz[est.at];roda(eu,Math.atan2(o.x-eu.x,o.z-eu.z),1-Math.exp(-dt*3))}}
  const f0=eu.fase,ob=est.ini&&!hist&&!eu.explora&&eu.vel<.2&&!todos();corpo(eu,dt,ob);if(Math.floor(f0/Math.PI)!==Math.floor(eu.fase/Math.PI)&&eu.vel>.4)evento('passo',zonaPiso(eu.x,eu.z));
  // Graça espera junto ao farol; no final, os habitantes desembarcam
  if(!hist){graca.g.visible=est.ini;if(est.ini){const q=graca.casa??=NV.perto(20.6,-7.2,k=>NV.alc[k])||[20.6,-7.2];graca.x=q[0];graca.z=q[1];graca.vel=0;const D=Math.hypot(eu.x-q[0],eu.z-q[1]);roda(graca,D<9?Math.atan2(eu.x-q[0],eu.z-q[1]):.1,.05);corpo(graca,dt,false,D<6&&t%9<2.4)}
    const fim=tLan>0;povo.forEach((p,i)=>{p.g.visible=fim;if(!fim)return;if(tLan<.97)abordo(p,i,dt);else{if(!p.saiu){p.saiu=1;[p.x,p.z]=[12.9,21.4-i*.7];p.y=undefined;p.rota=[[12.3,18+i*.9],[11.6+i*.45,14.6-i*.7]]}segue(p,dt,1.5);if(!p.rota.length)roda(p,Math.atan2(eu.x-p.x,eu.z-p.z),.06);corpo(p,dt,false,!p.rota.length&&(t+i*1.7)%6<3)}});if(!fim)povo.forEach(p=>p.saiu=0)}
  // Obra mais próxima, para propor o desafio
  if(eu.explora&&!hist){let m=1.9,q=-1;voz.forEach((o,i)=>{if(est.feitos[i])return;const p=posto(i);let D=Math.hypot(p[0]-eu.x,p[1]-eu.z)-.4;if(!naAgua(i)&&i!==14){const X=eu.x-o.x,Z=eu.z-o.z,c=Math.cos(o.ry),s=Math.sin(o.ry);D=Math.min(D,Math.hypot(Math.max(0,Math.abs(X*c-Z*s)-o.a),Math.max(0,Math.abs(X*s+Z*c)-o.b)))}if(D<m){m=D;q=i}});if(q!==eu.perto){eu.perto=q;evento('perto',q)}}}
/* A bordo: o timoneiro vai de pé na casa do leme, com as mãos na roda; os outros dois vão à proa.
   O convés sobe para a proa, por isso a altura dos pés depende do lugar */
const LUG=[[-.62,0,0],[1.2,-.76,-.3],[1.3,.74,.3]],conves=x=>{const u=x/8.4+.5;return 2*(.8+.32*u*u+.06*(1-u)**3)-.84};
const vB=new T.Vector3(),mE=new T.Vector3(),mD=new T.Vector3(),abordo=(p,i,dt)=>{const[lx,lz,g]=LUG[i];gLan.updateMatrixWorld();gLan.localToWorld(vB.set(lx,i?conves(lx):.89,lz));p.x=vB.x;p.z=vB.z;p.vel=0;p.dir=gLan.rotation.y+Math.PI/2-g;corpo(p,dt,false,i>0&&(t+i*2.3)%7<2.6,vB.y);
  if(!i&&p.hum){const a=Math.sin(t*.9)*.22,h=(s,v)=>gLan.localToWorld(v.set(-.2,1.92+Math.sin(a)*s*.235+.03,s*-.235*Math.cos(a)));agarra(p.hum,h(1,mE),h(-1,mD))}};
const chuva=(()=>{const n=2600,p=new Float32Array(n*6);for(let i=0;i<n;i++){const x=(sorte(i,41)-.5)*90,y=sorte(i,42)*40,z=(sorte(i,43)-.5)*80+14;p.set([x,y,z,x+.16,y-1.1,z],i*6)}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));const m=new T.LineSegments(g,new T.LineBasicMaterial({color:'#c9d6de',transparent:true,opacity:0,depthWrite:false}));m.visible=false;m.frustumCulled=false;m.renderOrder=6;cena.add(m);return m})();
const NF=720,fogo=(()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(NF*3),3));g.setAttribute('color',new T.BufferAttribute(new Float32Array(NF*3),3));const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),q=x.createRadialGradient(16,16,0,16,16,16);q.addColorStop(0,'#fff');q.addColorStop(.3,'#ffffffaa');q.addColorStop(1,'#fff0');x.fillStyle=q;x.fillRect(0,0,32,32);const p=new T.Points(g,new T.PointsMaterial({size:.55,map:new T.CanvasTexture(c),vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));p.frustumCulled=false;p.visible=false;p.renderOrder=6;cena.add(p);return p})();let tFogo=-1;

/* Horas: [t, zénite, horizonte, sol, força, azimute, altura, nebulosidade, raso, fundo, exposição, noite] */
const HORAS=[[0,[.16,.33,.62],[.86,.80,.74],[1,.80,.60],3.3,1.15,.42,.50,[.10,.30,.31],[.012,.075,.12],.80,0],
[.4,[.12,.30,.68],[.66,.80,.93],[1,.95,.86],3.9,.45,.88,.52,[.10,.36,.37],[.010,.085,.15],.74,0],
[.7,[.12,.26,.58],[1.05,.70,.42],[1,.70,.42],4.3,-1.12,.36,.43,[.11,.27,.27],[.014,.065,.105],.84,0],
[.86,[.13,.17,.38],[1.0,.45,.24],[1,.44,.20],3.4,-1.5,.15,.45,[.12,.17,.19],[.015,.04,.075],.98,.12],
[1,[.010,.018,.045],[.045,.075,.13],[.50,.66,1],1.0,.75,.70,.56,[.012,.035,.045],[.002,.008,.018],1.5,1]];
let hora=-1,horaAlvo=.7,noite=0,tCeu=0,horaCeu=-9,temporal=0,expo=1,raio=0;
function poeHora(h){hora=h;let i=0;while(i<HORAS.length-2&&h>HORAS[i+1][0])i++;const a=HORAS[i],b=HORAS[i+1],q=lim((h-a[0])/(b[0]-a[0])),n=k=>mix(a[k],b[k],q),c=(o,k,f=1)=>o.setRGB(...a[k].map((v,j)=>mix(v,b[k][j],q)*f));
  c(U.zen.value,1);c(U.hor.value,2);c(sol.color,3);sol.intensity=n(4);c(U.cSol.value,3,n(4)/3.4);const az=n(5),el=n(6);U.sol.value.set(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el));sol.position.copy(U.sol.value).multiplyScalar(100);U.nub.value=n(7);c(UM.raso.value,8);c(UM.fundo.value,9);expo=n(10);noite=U.noite.value=n(11);U.chao.value.copy(UM.fundo.value).lerp(U.hor.value,.18);
  const l=suave(0,1,lim((h-.72)/.24));vivos.forEach(([m,k])=>m.emissiveIntensity=m.userData.e=k==='vidro'?l*1.5:.25+l*5);MAT.luz.emissiveIntensity=2;ren.shadowMap.needsUpdate=true}

/* ---------- Qualidade e saída de imagem ---------- */
let pwA=0,phA=0,pw0=1,W=1,H=1,pw=0,ph=0,dpr=1,nivel='media',comp=null,gtao,bloom,dof,cor35,sujo=4;
const Qd={alta:{d:1.6,ao:1,re:1,bl:1,sm:4096,er:1,av:1,aa:4},media:{d:1.15,ao:0,re:0,bl:1,sm:2048,er:.5,av:1,aa:4},baixa:{d:.75,ao:0,re:0,bl:0,sm:1024,er:0,av:.55,aa:0}};
function compositor(){comp?.dispose?.();comp=null;const q=Qd[nivel];if(!q.bl)return;const r=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,samples:q.aa,depthTexture:new T.DepthTexture(1,1)});comp=new EffectComposer(ren,r);const rp=new RenderPass(cena,cam),rr=rp.render.bind(rp);let prof=null;rp.render=(a,b,c,d,e)=>{prof=c.depthTexture;rr(a,b,c,d,e)};comp.addPass(rp);if(q.ao){gtao=new GTAOPass(cena,cam,2,2);gtao.updateGtaoMaterial({radius:.9,distanceExponent:1.4,thickness:1.2,scale:1.15,samples:12});gtao.updatePdMaterial({lumaPhi:10,depthPhi:2,normalPhi:3,radius:4,rings:2,samples:12});gtao.blendIntensity=.85;const ov=gtao._overrideVisibility.bind(gtao);gtao._overrideVisibility=function(){ov();cena.traverse(o=>{if((o===mar||o.userData.sem||o.userData.erva||o===feixe)&&o.visible){this._visibilityCache.push(o);o.visible=false}})};comp.addPass(gtao)}dof=new ShaderPass({uniforms:{tDiffuse:{value:null},tD:{value:null},px:{value:new T.Vector2()},foco:{value:20},ab:{value:0},n:{value:1},f:{value:6000}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 u;uniform sampler2D tDiffuse,tD;uniform vec2 px;uniform float foco,ab,n,f;
float z(vec2 q){float d=texture2D(tD,q).r;return n*f/(f-d*(f-n));}float coc(float d){float c=(d-foco)/d*(d<foco?1.3:1.);return sign(c)*smoothstep(.10,1.05,abs(c))*ab;}
void main(){float c0=coc(z(u)),r0=abs(c0);vec3 s=texture2D(tDiffuse,u).rgb;float w=1.;for(int i=1;i<30;i++){float r=sqrt(float(i)/30.)*ab,a=float(i)*2.39996;vec2 q=u+vec2(cos(a),sin(a))*r*px;float c=abs(coc(z(q)));float k=smoothstep(r-1.5,r+1.5,min(max(c,r0),coc(z(q))>c0+2.?r0:99.));vec3 h=min(texture2D(tDiffuse,q).rgb,vec3(8.));s+=h*k;w+=k;}gl_FragColor=vec4(s/w,1.);}`});{const rd=dof.render.bind(dof);dof.render=(a,b,c,d,e)=>{dof.uniforms.tD.value=prof;rd(a,b,c,d,e)}}comp.addPass(dof);bloom=new UnrealBloomPass(new T.Vector2(2,2),.16,.55,1);comp.addPass(bloom);comp.addPass(new OutputPass());cor35=new ShaderPass({uniforms:{tDiffuse:{value:null},t:{value:0},k:{value:0},noite:U.noite,asp:{value:1.6}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 u;uniform sampler2D tDiffuse;uniform float t,k,noite;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){vec2 d=u-.5;float r=dot(d,d);vec3 c=vec3(texture2D(tDiffuse,u+d*r*.006).r,texture2D(tDiffuse,u).g,texture2D(tDiffuse,u-d*r*.006).b);float l=dot(c,vec3(.25,.65,.1));
c=mix(c,c*c*(3.-2.*c),.32);c+=mix(vec3(-.012,.004,.018),vec3(.022,.006,-.020),smoothstep(.15,.8,l))*(1.-noite*.6);c=mix(vec3(l),c,1.07);c*=1.-smoothstep(.12,.62,r)*(.34+.16*k);c+=(h(u*vec2(913.,777.)+fract(t)*7.)-.5)*(.011+.010*k);gl_FragColor=vec4(c,1.);}`});comp.addPass(cor35)}
const malhas={};
function qualidade(n){nivel=n;const q=Qd[n],em=n==='baixa'?.045:.027;mar.geometry=malhas[em]??=(em===.027?mar.geometry:malhaMar(em));dpr=Math.min(devicePixelRatio||1,q.d);if(n==='baixa')dpr=q.d;if(sol.shadow.mapSize.x!==q.sm){sol.shadow.mapSize.set(q.sm,q.sm);sol.shadow.map?.dispose();sol.shadow.map=null}UM.temR.value=q.re;veg.forEach(v=>v.count=Math.round(v.userData.n*(v.userData.erva?q.er:q.av)));NV.arvores(q.av);compositor();mede();ren.shadowMap.needsUpdate=true;evento('nivel',n)}
function mede(){W=caixa.clientWidth||1;H=caixa.clientHeight||1;ren.setPixelRatio(dpr);ren.setSize(W,H,false);comp?.setPixelRatio(dpr);comp?.setSize(W,H);rtR.setSize(Math.round(W*dpr*.6),Math.round(H*dpr*.6));cam.aspect=W/H;if(pw0){pw=pwA;ph=phA;pw0=0}cam.setViewOffset(W,H,pw/2,ph/2,W,H);cam.updateProjectionMatrix();sujo=4}

/* ---------- Câmara ---------- */
const A={x:0,y:3,z:0,g:.1,p:.2,d:80,u:6};let giro=0,incl=0,zoom=1,modo='auto',planos=[],uPl=0,laco=false,corta=true;let est={ini:false,at:0,feitos:Array(20).fill(true),vista:'jogo'};
const cP=new T.Vector3(0,20,80),cL=new T.Vector3(),pP=new T.Vector3(),pL=new T.Vector3(),FAR=new T.Vector3(OBJ[19][0],voz[19].y+14.4,OBJ[19][1]);let fov=30,pF=30;
const todos=()=>!est.ini||est.vista==='rel'||est.feitos.every(Boolean);
function alvoCam(){const u=(W-pw)/(H-ph);if(todos()){Object.assign(A,{x:-1.6,y:3.4,z:1,g:-.05,p:.17,d:75*Math.max(1,1.62/u)*Math.min(1.7,H/(H-ph)),u:5.2*Math.max(1,1.1/u)});return}
  const o=voz[est.at],k=Math.floor(est.at/5),a=Math.min(o.alt,est.at===19?17:14);Object.assign(A,{x:o.x,y:o.y+a*.42,z:o.z,g:VISTA[k],p:est.at===8||naAgua(est.at)?.27:.2,d:Math.max(13,a*2.6,o.larg*3.1*Math.max(.72,1.05/u))*Math.min(2.1,H/(H-ph)),u:a*.06+.5})}
const esf=(x,y,z,g,p,d,u,f=30)=>{pP.set(x+Math.sin(g)*Math.cos(p)*d,y+Math.sin(p)*d,z+Math.cos(g)*Math.cos(p)*d);pL.set(x,y+u,z);pF=f};
/* Sete pontos de vista; o rato ou o dedo roda qualquer um deles */
const VIS={
 auto(){const G=todos();esf(A.x,A.y,A.z,A.g+giro+(calma?0:G?Math.sin(t*.07)*.3:Math.sin(t*.16)*.05),lim(A.p+incl,.05,1.2),A.d*zoom,A.u)},
 orbita(){esf(A.x,A.y,A.z,A.g+giro+(calma?.6:t*.11),lim(A.p*.8+incl,.05,1.2),A.d*.95*zoom,A.u)},
 drone(){const D=dr.g.position,o=voz[est.at],a=(calma?0:t*.1)+giro;pL.set(todos()?0:o.x,todos()?4:o.y+o.alt*.4,todos()?0:o.z);pP.set(D.x+Math.sin(a)*3.4*zoom,D.y+1.5+incl*3,D.z+Math.cos(a)*3.4*zoom+4.6);pF=46},
 aerea(){esf(A.x,A.y,A.z,A.g+giro,lim(1.32+incl,.8,1.45),A.d*(todos()?1.05:1.5)*zoom,0,30)},
 chao(){const o=voz[todos()?5:est.at],g=VISTA[Math.floor((todos()?5:est.at)/5)]+.32+giro,d=Math.max(7.5,o.alt*1.05,o.larg*1.5)*zoom;pP.set(o.x+Math.sin(g)*d,0,o.z+Math.cos(g)*d);pP.y=Math.max(chao(pP.x,pP.z),.25)+1.65+incl*3;pL.set(o.x,o.y+Math.min(o.alt*.5,8),o.z);pF=46},
 mar(){const o=voz[todos()?12:est.at],g=giro+(o.x>18?.55:o.x<-14?-.5:.12),R=(o.x>18?34:38)*zoom;pP.set(o.x*.72+Math.sin(g)*R,1.5+incl*6+(calma?0:Math.sin(t*.8)*.12),o.z*.3+Math.cos(g)*R);pL.set(o.x,o.y+Math.min(o.alt*.5,7),o.z);pF=24},
 farol(){const o=voz[est.at],q=todos()||est.at===19?new T.Vector3(-6,2,6):new T.Vector3(o.x,o.y+o.alt*.4,o.z);const g=Math.atan2(q.x-FAR.x,q.z-FAR.z)+giro;pP.set(FAR.x+Math.sin(g)*2.7,FAR.y+.7,FAR.z+Math.cos(g)*2.7);pL.copy(q).sub(FAR).applyAxisAngle(UP,giro).add(FAR);pL.y+=incl*-10;pF=40*zoom}};
/* Planos: [duração, função(u)] ; corte seco por defeito */
const P=(x,y,z,a,b,c,f=30)=>{pP.set(x,y,z);pL.set(a,b,c);pF=f},su=u=>u*u*(3-2*u);
/* Passagem entre planos: a última imagem fica por cima e dissolve-se na seguinte.
   A opacidade é animada pelo navegador, por isso não soluça enquanto a cena nova se prepara. */
const veu=document.createElement('canvas');veu.setAttribute('aria-hidden','true');veu.style.cssText='opacity:0;pointer-events:none;z-index:1';let veuA=null;
function funde(ms=1300){if(calma||!montado||document.hidden)return;try{ren.info.reset();if(comp)comp.render();else ren.render(cena,cam);const c=ren.domElement;if(veu.width!==c.width||veu.height!==c.height){veu.width=c.width;veu.height=c.height}veu.getContext('2d').drawImage(c,0,0);veuA?.cancel();veuA=veu.animate([{opacity:1},{opacity:0}],{duration:ms,easing:'cubic-bezier(.45,.05,.4,1)',fill:'both'})}catch(e){}}
/* Ritmo da câmara: anda sempre à mesma velocidade e abranda só antes de uma passagem */
const abranda=u=>u<.8?u/.9:(u-(u-.8)**2/.4)/.9;
const ABERTURA=[[9,u=>P(50-u*17,1.5+u*1.2,40-u*9,15,6,0,26)],[8,u=>P(-33+u*9,3.2+u*.6,19-u*3,-20,3,0,34)],[9,u=>{const g=-.7+u*1.2;P(FAR.x+Math.sin(g)*17,FAR.y+4-u*4,FAR.z+Math.cos(g)*17,FAR.x-1,FAR.y-2,FAR.z,34)}],[8,u=>P(-9+u*9,5.6+u*.5,9-u*2.5,1,4.6,-9,34)],[8,u=>P(9+u*3,2.3,31-u*5,11.5,3.2,8,32)],[12,u=>{const g=.5-u*.75;P(Math.sin(g)*82,17+u*6,Math.cos(g)*82,-1,8,0,30)}]];
/* ---------- Introdução: a história da ilha em dez cenas ----------
   d: segundos; hora: luz do dia; te: força do temporal; f(u): câmara; cod: código que aparece junto a uma construção */
let hist=null;const V3=(x,y,z)=>new T.Vector3(x,y,z),noTopo=i=>V3(voz[i].x,voz[i].y+voz[i].alt+.5,voz[i].z);
const vai2=(p,a,b)=>{const q=NV.perto(...a);[p.x,p.z]=q;p.y=undefined;p.rota=b?NV.caminho(q,b):[];p.g.visible=true};
const HIST=[
 {d:7.5,hora:.03,t:'A Ilha dos Blocos fica no meio do Atlântico. É pequena, mas tem um segredo.',f:u=>P(48-u*15,1.7+u*1.4,46-u*9,9,6.5,0,30)},
 {d:7,hora:.14,t:'Aqui, tudo é feito de código. O HTML diz o que é cada coisa.',cod:['<h1>Praia dos Blocos</h1>',()=>V3(-15.4,5,1.6)],a(){vai2(povo[2],[-12.4,4.6],[-17.6,6])},f:u=>P(-12.6-u*1.6,2.7,9.8-u*1.8,-15.5,3,1.6,38)},
 {d:7.5,liga:2.6,hora:.30,t:'Com CSS, a ilha ganha forma, cor e espaço. É por isso que a aldeia é tão bonita.',cod:['.casa { background-color: white; }',()=>noTopo(5)],a(){vai2(povo[0],[-5.4,-2.4],[-10,-3.2]);vai2(povo[1],[-6.4,-4.4],[-1.6,-6.4])},f:u=>P(-12+u*6,5,4-u*1.6,-7,5,-8.4,38)},
 {d:7,hora:.42,t:'O Flexbox alinha os barcos no cais, para caberem todos.',cod:['.cais { display: flex; gap: 16px; }',()=>V3(12,4.6,17)],a(){vai2(povo[0],[12,13.4],[12,19.4]);povo[1].g.visible=povo[2].g.visible=false},f:u=>P(1.5+u*5,3.4+u*.6,30-u*2.5,11.6,2.6,13,36)},
 {d:7,hora:.95,t:'O JavaScript dá vida ao farol. Quando anoitece, acende a luz e guia quem anda no mar.',cod:["farol.classList.add('aceso');",()=>V3(FAR.x+2.4,FAR.y+3.4,FAR.z)],f:u=>{const g=-.75+su(u)*.8;P(FAR.x+Math.sin(g)*21,FAR.y-9+u*4,FAR.z+Math.cos(g)*21,FAR.x,FAR.y-3.4,FAR.z,40)}},
 {d:6.5,hora:.95,te:u=>suave(0,.6,u),t:'Até que, uma noite, um temporal abateu-se sobre a ilha.',a(){vai2(povo[0],[12,20],[9,10]);povo[0].corre=1},f:u=>P(9+u*1.5,2,31-u*2,12,8,2,44)},
 {d:7.5,liga:2.6,hora:.95,te:()=>1,apaga:1,desfaz:1,t:'Perdeu-se todo o código. E a ilha desmontou-se, peça a peça.',a(){povo[1].g.visible=povo[2].g.visible=false;povo[0].rota=NV.caminho([povo[0].x,povo[0].z],[-5,-2.6]);povo[0].corre=1},f:u=>P(9.5-u*3,5.2+u*.6,23-u*2.5,0,6.6,-6,48)},
 {d:7.5,hora:.90,te:u=>.75-u*.25,apaga:1,lancha:1,t:'Toda a gente teve de fugir para o continente, na última lancha.',f:u=>P(35.5-u*1.5,2.1,54+u*1.5,mix(15.8,31.6,u),mix(3.2,1.9,u),mix(27.2,49,u),34)},
 {d:8,hora:.02,apaga:1,t:'Na manhã seguinte, só restavam dois. A Graça, a faroleira. E tu, com o teu drone de obra.',a(){vai2(eu,[11.3,9.7]);vai2(graca,[12.7,9.5]);eu.dir=.95;graca.dir=-.55},f:u=>{const g=.62-u*.95,d=4.1-su(u)*.9;P(12+Math.sin(g)*d,2.5+u*.2,9.6+Math.cos(g)*d,12+u*.12,2.42,9.6,36)}},
 {d:8.5,liga:3,hora:.06,apaga:1,holo:19,t:'Cada resposta certa levanta uma construção. Quando o farol acender, todos podem regressar. Contamos contigo.',a(){eu.rota=NV.caminho([eu.x,eu.z],[4.4,-3.4])},f:u=>{const k=su(u);P(mix(9,3,k),mix(3.4,15,k),mix(19,43,k),mix(12,15,k),mix(2.4,9,k),mix(6,-6,k),40)}}];
function cenaHist(i,segue){const c=HIST[i],lig=!!(segue&&c.liga&&!calma);if(!lig)funde(i?1300:900);if(hist.pend){const f=hist.pend;hist.pend=null;f()}hist.de=lig?{f:HIST[hist.i].f,d:hist.d,h:hora}:null;hist.i=i;hist.u=0;corta=true;if(!lig)hist.te=c.te?.(0)||0;hist.d=calma?6:Math.max(c.d,c.t.length/13.5);eu.g.visible=i>7;graca.g.visible=i>7;horaAlvo=c.hora;if(!lig){poeHora(c.hora);horaCeu=-9;tCeu=9}povo.forEach(p=>p.corre=0);if(!c.desfaz){const v=c.apaga?0:1;voz.forEach(o=>{o.alvo=v;o.t=v?.999:.001})}else voz.forEach(o=>o.alvo=0);fantasma(c.holo??-1);c.a?.();if(!lig)c.f(calma?.5:0);legenda(c.t,i,HIST.length);
  if(rotulo){rotulo.hidden=!c.cod;if(c.cod){evento('codigo',c.cod[0]);hist.pos=c.cod[1]()}}}
const qP=new T.Vector3(),qL=new T.Vector3();
function passoHist(dt){const c=HIST[hist.i],liga=HIST[hist.i+1]?.liga;hist.u=Math.min(1,hist.u+dt/hist.d);const seg=hist.u*hist.d,ritmo=u=>liga?u/1.02:abranda(u);
  // Cenas ligadas: a câmara voa de uma para a outra sem corte, a continuar o movimento anterior
  if(hist.de&&seg<c.liga){const k=su(seg/c.liga);hist.de.f((1+seg/hist.de.d)/1.02);qP.copy(pP);qL.copy(pL);const f0=pF;c.f(ritmo(hist.u));pP.lerpVectors(qP,pP,k);pL.lerpVectors(qL,pL,k);pF=mix(f0,pF,k);poeHora(mix(hist.de.h,c.hora,k))}else{if(hist.de){hist.de=null;poeHora(c.hora)}c.f(calma?.5:ritmo(hist.u))}
  hist.te=mix(hist.te||0,c.te?.(hist.u)||0,1-Math.exp(-dt*1.8));
  povo.concat(eu,graca).forEach(p=>{if(!p.g.visible||c.lancha&&povo.includes(p))return;if(p===graca)p.fala=hist.i===8&&hist.u>.62||hist.i===9&&hist.u<.8?t+.2:0;segue(p,dt,p.corre?4.6:1.35);if(p!==eu)corpo(p,dt,false,hist.i===8&&p===graca&&hist.u>.26&&hist.u<.58)});
  if(c.lancha){const u=hist.u;gLan.visible=true;const X=mix(15.5,32,u),Z=mix(27,49.6,u),ry=Math.atan2(-22.6,16.5);flutua(gLan,0,X,Z,ry,4.2,1.4,-.5,1,dt);if(!calma)for(let k=0;k<2;k++){const l=k?1:-1,cx=Math.cos(ry),sx=Math.sin(ry);solta(X+cx*3.5+sx*l*.6,gLan.position.y+.35,Z-sx*3.5+cx*l*.6,cx*1.2+sx*l*(1+Math.random()),.9+Math.random()*1.1,-sx*1.2+cx*l*(1+Math.random()),.75,.12,.75,.42,4)}povo.forEach((p,i)=>{p.g.visible=true;abordo(p,i,dt)})}
  if(rotulo&&c.cod){tmp.copy(hist.pos).project(cam);rotulo.style.transform=`translate(${lim((tmp.x+1)/2*W,W<700?W*.5:190,W<700?W*.5:W-190)}px,${lim((1-tmp.y)/2*H,H*.17,H*.62)}px) translate(-50%,-100%)`;rotulo.style.opacity=calma?1:su(lim((seg-(c.liga?1.6:.8))/.7))*su(lim((hist.d-seg-.1)/.6))}
  if(hist.u>=1)hist.i<HIST.length-1?cenaHist(hist.i+1,true):fimHist()}
function fimHist(){if(!hist)return;funde(1300);const f=hist.fim,pend=hist.pend;hist=null;pend?.();eu.g.visible=true;gLan.visible=false;povo.forEach(p=>p.g.visible=false);if(rotulo)rotulo.hidden=true;corta=true;voz.forEach(o=>{o.t=.001;o.alvo=0});eu.rota=[];vivos.forEach(([m])=>m.emissiveIntensity=m.userData.e);legenda(null);cinema(false);f?.()}
const FINAL=[[7,u=>{const g=-.9+su(u)*1.9;P(FAR.x+Math.sin(g)*15,FAR.y-6+su(u)*8,FAR.z+Math.cos(g)*15,FAR.x,FAR.y-.5,FAR.z,36)}],[7,u=>P(-13+u*8,5.4,10-u*3,-3,4.2,-8,32)],[10,u=>P(26-u*4,1.7+u*.8,41-u*7,17,4,6,27)],[7,u=>P(16-u*3,3,31-u*3,12,3,14,34)],[14,u=>{const g=.35-u*.5;P(Math.sin(g)*78,12+u*9,Math.cos(g)*78,-1,10,0,30)}]];
const obra=i=>{const o=voz[i],a=Math.min(o.alt,15),k=Math.floor(i/5),d=Math.max(12,a*2.2,o.larg*2.5)*Math.max(1,1.1/((W-pw)/(H-ph)))*Math.min(2.1,H/(H-ph));return[[3.6,u=>esf(o.x,o.y+a*.4,o.z,VISTA[k]-.5+su(u)*.85,.07+su(u)*.24,d*(1.05-su(u)*.12),a*.08+.4,34),0]]};
function toca(l,rep=false){if(calma)return;planos=l.slice();laco=rep?l:null;uPl=0;if(l[0]?.[2]!==0){funde();corta=true}cinema(planos.length>0,rep?'abertura':l===FINAL?'final':'obra')}
function paraPlanos(){if(!planos.length)return;planos=[];laco=null;cinema(false)}

// Focagem automática: a construção mais próxima do centro da imagem
function foca(){const L=cP.distanceTo(cL),f=pL.copy(cL).sub(cP).normalize().clone();let m=L;voz.forEach(o=>{if(o.t<.5)return;tmp.set(o.x,o.y+Math.min(o.alt*.4,5),o.z).sub(cP);const d=tmp.length(),c=tmp.dot(f)/d;if(c>.965&&d>4&&d<m)m=d});return m}

/* ---------- Ciclo ---------- */
const tmp=new T.Vector3();let dCam=5,nSom=false,tFum=0,tLan=0,api,ant=0,soma=0,nq=0,auto=true,t=0;
function passo(dt){
  t+=calma?0:dt;tempo.value=t;alvoCam();
  if(temporal>0)temporal=Math.max(0,temporal-dt/5);const te=hist?hist.te||0:suave(0,.35,temporal)*suave(1.02,.95,temporal),tr=te*.045;UM.ag.value=mix(UM.ag.value,1+te*1.55,1-Math.exp(-dt*1.2));
  let ab=nivel==='alta'&&!eu.explora?2.2:0,escuro=0;
  if(hist){passoHist(dt);ab=nivel==='alta'?6:4}
  else if(planos.length){const[d,f,c]=planos[0];uPl+=dt/d;f(Math.min(1,uPl));ab=c===0?(nivel==='alta'?4:0):nivel==='alta'?7:5;if(uPl>=1){if(planos.length>1||laco)funde();planos.shift();uPl=0;if(!planos.length&&laco)planos=laco.slice();if(planos.length){corta=true;planos[0][1](0);if(planos[0]===FINAL[0])cinema(true,'final')}else cinema(false)}}
  else if(eu.explora&&modo==='auto'){const y=(eu.y||0)+1.5,cp=Math.cos(eu.pit),sx=Math.sin(eu.yaw)*cp,sy=Math.sin(eu.pit),sz=Math.cos(eu.yaw)*cp;let D=5.4*zoom;for(let q=.5;q<D;q+=.18)if(NV.tapado(eu.x+sx*q,y+sy*q,eu.z+sz*q)){D=Math.max(.9,q-.35);break}dCam=D<dCam?D:mix(dCam,D,1-Math.exp(-dt*3));pP.set(eu.x+sx*dCam,y+sy*dCam-.05,eu.z+sz*dCam);pL.set(eu.x,y+.02,eu.z);pF=46+lim((eu.vel-3)/3)*5}else VIS[modo]();
  {const X=planos.length&&planos[0][2]!==0||hist?0:pwA,Y=planos.length&&planos[0][2]!==0||hist?0:phA;if(Math.abs(pw-X)+Math.abs(ph-Y)>.5){const k=calma||corta?1:1-Math.exp(-dt*5);pw=mix(pw,X,k);ph=mix(ph,Y,k);cam.setViewOffset(W,H,pw/2,ph/2,W,H)}}
  const kc=corta||calma||hist?1:1-Math.exp(-dt*(planos.length?2.6:eu.explora?7:2));corta=false;cP.lerp(pP,kc);cL.lerp(pL,kc);fov=mix(fov,pF,kc);if(Math.abs(cam.fov-fov)>.01){cam.fov=fov;cam.updateProjectionMatrix()}
  cam.position.copy(cP);const cz=Math.max(altura(cP.x,cP.z)+1.1,onda(cP.x,cP.z)+.85);UM.cen.value.set(cP.x,cP.z);UM.bd.value[0].w=gLan.visible?1:0;if(cP.y<cz){cam.position.y=cz;cP.y=mix(cP.y,cz,.2)}
  // Câmara à mão: respiração quase impercetível, mais forte no temporal
  const mao=calma?0:.012+tr;cam.lookAt(cL.x+(Math.sin(t*.9)+Math.sin(t*2.3)*.4)*mao*(tr>.01?1:cP.distanceTo(cL)*.06)+Math.sin(t*6.1)*tr,cL.y+Math.sin(t*1.3)*mao+Math.sin(t*7.7)*tr,cL.z);cam.updateMatrixWorld();anda(dt);cupula.position.copy(cam.position);
  if(!hist?.de&&Math.abs(hora-horaAlvo)>.0008)poeHora(calma||hora<0?horaAlvo:Math.abs(horaAlvo-hora)<.004?horaAlvo:mix(hora,horaAlvo,1-Math.exp(-dt*.9)));
  tCeu+=dt;if(Math.abs(hora-horaCeu)>.002&&(tCeu>.35||horaCeu<0||calma)){horaCeu=hora;tCeu=0;ceu()}
  raio=Math.max(0,raio-dt*3.4);if(te>.3&&raio<=0&&sorte(Math.floor(t*4),9)>.86){raio=1;evento('trovao')}ren.toneMappingExposure=expo*(1-te*.46)*(1+raio*(raio>.75||raio<.55?2.6:.4))*(1-escuro);chuva.visible=te>.01;if(chuva.visible){chuva.material.opacity=te*.4;chuva.position.set(-(t*9%8),-(t*34%14),0)}
  voz.forEach((o,i)=>{const fim=o.alvo?1:0;if(o.t!==fim){o.t=calma||o.t<0?fim:o.alvo?Math.min(1,o.t+dt/3.1):Math.max(0,o.t-dt/3.2);o.u.t.value=o.t;o.u.v.value=o.alvo?0:1;o.g.visible=o.t>0;if(o.lote)o.lote.visible=o.t<.4;ren.shadowMap.needsUpdate=true}
    if(naAgua(i)){flutua(o.g,i===10?2:3,o.x,o.z,o.ry,i===10?4.6:4,i===10?1.35:1.45,o.y,0,dt,.9);UM.bd.value[i===10?2:3].w=o.t>.6?1:0}
    o.partes.forEach(q=>{if(q.tipo==='roda')q.g.rotation.z=-t*.42;else if(q.tipo==='pano')q.g.rotation.y=.25+Math.sin(t*.5)*.2;else if(q.tipo==='gancho'){q.g.rotation.z=Math.sin(t*.8)*.03;q.g.position.x=-5.2+Math.sin(t*.17)*1.7}})});
  const meio=est.feitos;if(!calma){
    voz.forEach((q,i)=>{if(q.alvo&&q.t>0&&q.t<1&&sorte(Math.floor(t*50),i)>.45){const a=Math.random()*6.283,R=q.larg*.42;solta(q.x+Math.cos(a)*R,q.y+.15,q.z+Math.sin(a)*R,Math.cos(a)*.7,.25,Math.sin(a)*.7,1.6,.5,2.2,naAgua(i)?.5:.34,naAgua(i)?0:1)}});
    if((tFum+=dt)>.16){tFum=0;const n=(i,x,y,z)=>{const q=voz[i];if(q.t<1)return;const c=Math.cos(q.ry),e=Math.sin(q.ry);solta(q.x+x*c+z*e,q.y+y,q.z-x*e+z*c,.25,.55,-.08,5.5,.25,1.9,.30,0)};n(5,1.9,6.8,-1);n(17,-1.7,5.7,-.9);if(sorte(Math.floor(t*6),3)>.5)n(13,-1.7,2.7,0)}
    // Golfinhos: um salto de vez em quando ao largo do porto
    const gt=(t+6)%17;golf.forEach((g,i)=>{const u=(gt-i*.42)/1.7,v=u>0&&u<1&&!(hist&&hist.i>4),b=Math.floor((t+6)/17),X=mix(-8,26,sorte(b,4)),Z=30+i*1.5+sorte(b,6)*4;g.visible=v;if(v){g.position.set(X+u*5.2,-.7+Math.sin(u*Math.PI)*2.3,Z);g.rotation.z=Math.cos(u*Math.PI)*.95}if(v!==g.userData.v&&Math.abs(cP.x)<70){g.userData.v=v;for(let k=0;k<9;k++)solta(X+(v?0:5.2),.1,Z,(Math.random()-.5)*2,1.6+Math.random()*1.8,(Math.random()-.5)*2,.8,.18,.7,.7,4);if(i===0)evento('salpico')}})}
  {const a=t*.012+2.4;flutua(gIate,1,Math.cos(a)*95,Math.sin(a)*70-6,-a-Math.PI/2+.18,4,1.15,-.22,.45,dt);gIate.rotation.x+=.10}
  if(!hist){const f=est.ini&&est.feitos.every(Boolean);tLan=f?Math.min(1,tLan+dt/27):0;gLan.visible=f&&tLan>.01;if(gLan.visible){const u=1-(1-tLan)**2,x=mix(46,15.2,u),z=mix(74,25.4,u)-Math.sin(u*Math.PI)*5;const dx=x-gLan.position.x,dz=z-gLan.position.z;if(dx*dx+dz*dz>1e-7&&tLan<.985)gLan.userData.ry=Math.atan2(-dz,dx);flutua(gLan,0,x,z,gLan.userData.ry||0,4.2,1.4,-.46,lim(Math.hypot(dx,dz)/Math.max(dt,.001)/4),dt);if(tLan<.96&&!calma&&Math.random()<.5)solta(x-dx*30,.1,z-dz*30,(Math.random()-.5)*.5,.15,(Math.random()-.5)*.5,2.2,.5,1.9,.35,0)}}
  particulas(calma?0:dt);MAT.led.emissiveIntensity=1.2+Math.sin(t*2)*.5;MAT.verm.emissiveIntensity=(t%1.6)<.25?5:.35;
  const o=voz[est.at],ob=hist?(hist.i>7?tmp.set(eu.x+1.9,eu.y+2.7,eu.z-.8):tmp.set(-30,30,-30)):est.ini&&est.vista!=='rel'?tmp.set(o.x+2.6,o.y+o.alt+1.3,o.z-1):tmp.set(Math.sin(t*.13)*15,15+Math.sin(t*.4),9+Math.cos(t*.13)*9);const D=dr.g.position,dx=ob.x-D.x,dz=ob.z-D.z;D.lerp(ob,1-Math.exp(-dt*1.2));D.y+=Math.sin(t*2)*.004;dr.g.rotation.set(lim(dz*.05,-.3,.3),dr.g.rotation.y+dt*.1,lim(-dx*.05,-.3,.3));dr.partes.forEach((q,i)=>q.g.rotation.y=t*(i%2?46:-46));
  gaiv.forEach((g,i)=>{const a=t*.13+i*1.13,r=20+i*3.5;g.position.set(Math.cos(a)*r+4,11+i*1.3+Math.sin(t*.5+i),Math.sin(a)*r*.65+2);g.rotation.set(0,-a,-.22);const w=Math.sin(t*4.5+i*2)*.35*(.4+.6*Math.max(0,Math.sin(t*.35+i)));g.userData.a.rotation.z=w;g.userData.b.rotation.z=-w});
  const apagado=hist&&(HIST[hist.i].apaga||te>.55&&t%1.1<.5);if(hist)vivos.forEach(([m])=>m.emissiveIntensity=apagado?0:m.userData.e);focos.forEach(l=>l.intensity=!apagado&&(hist||est.feitos[l.userData.i])?noite*26:0);feixe.visible=!apagado&&(modo!=='farol'||planos.length>0||eu.explora||hist)&&(hist||est.feitos[19])&&voz[19].t>=1&&noite>.05;feixe.rotation.y=t*.4;feixe.userData.m.uniforms.k.value=noite*1.5;
  if(tFogo<-1.5)tFogo=Math.min(-1.5,tFogo+dt);if(tFogo===-1.5)tFogo=0;if(tFogo>=0){tFogo+=dt;fogo.visible=tFogo<18;const p=fogo.geometry.attributes.position,q=fogo.geometry.attributes.color;for(let i=0;i<NF;i++){const b=Math.floor(i/120),x=tFogo*.34+b*.21,c=x%1,n=Math.floor(x),a=sorte(i,n)*6.283,e=Math.acos(2*sorte(n+2,i)-1),R=(9+sorte(b,n)*4)*(1-(1-c)**4)*(.75+sorte(i,5)*.25);p.setXYZ(i,(sorte(n,b)-.5)*64+Math.sin(e)*Math.cos(a)*R,24+sorte(b,n)*8+Math.cos(e)*R-c*c*8,-24+Math.sin(e)*Math.sin(a)*R);cor.set(['#ffd9a0','#ff8d66','#a9d8ff','#ffc6d6','#fff2c8','#9fe0c0'][(b+n)%6]).multiplyScalar(2.6*(1-c)**1.6);q.setXYZ(i,cor.r,cor.g,cor.b)}p.needsUpdate=q.needsUpdate=true;if(tFogo>18){tFogo=-1;fogo.visible=false}}
  // Etiqueta da obra em curso
  if(etiqueta){const v=est.ini&&est.vista!=='rel'&&!est.feitos[est.at]&&temporal<=0&&!planos.length&&!hist;if(v)tmp.set(o.x,o.y+o.alt+.7,o.z).project(cam);if(v&&tmp.z>1){tmp.x=-Math.sign(tmp.x)*2;tmp.y=0}etiqueta.hidden=!v;if(v){const D=Math.round(Math.hypot(o.x-eu.x,o.z-eu.z));etiqueta.textContent=eu.explora&&D>5?`${est.nome}, ${D} m`:est.nome;etiqueta.style.transform=`translate(${lim((tmp.x+1)/2*W,130,W-pw-130)}px,${lim((1-tmp.y)/2*H,104,H-ph-60)}px) translate(-50%,-100%)`}}
  if(eu.sombra){eu.sombra=0;if((nSom=!nSom))ren.shadowMap.needsUpdate=true}ren.info.reset();cena.updateMatrixWorld();if(UM.temR.value)espelho();if(bloom)bloom.strength=.12+noite*.4;if(comp){dof.enabled=ab>0&&!calma;if(dof.enabled){const q=dof.uniforms;q.foco.value=mix(q.foco.value,foca(),planos.length&&uPl<.02?1:.12);q.ab.value=mix(q.ab.value,ab*dpr*(H/900),.08);q.px.value.set(1/(W*dpr),1/(H*dpr))}cor35.uniforms.t.value=t%10;cor35.uniforms.k.value=mix(cor35.uniforms.k.value,planos.length&&planos[0][2]!==0?1:0,.05);comp.render()}else ren.render(cena,cam);ren.shadowMap.needsUpdate=false;aoPasso?.({dt,temporal:te,noite,cam:cP,drone:cP.distanceTo(dr.g.position),t,obra:voz.some(q=>q.alvo&&q.t>0&&q.t<1)})}
let dtH=.016;function ciclo(a){if(api.parado)return;requestAnimationFrame(ciclo);if(document.hidden)return;const real=a-ant,dt=Math.min(.05,real/1000||.016);ant=a;if(calma&&!sujo)return;sujo=Math.max(0,sujo-1);dtH=mix(dtH,dt,.15);passo(hist?dtH:dt);
  // Modo automático: ajusta-se ao computador
  const muda=f=>{if(hist)hist.pend=f;else f()};if(auto&&real<900){soma+=real;if(++nq===70){const m=soma/nq;soma=nq=0;if(m>42){if(dpr>.72&&nivel!=='baixa')muda(()=>{dpr=Math.max(.7,dpr*.8);mede()});else if(nivel==='alta')muda(()=>qualidade('media'));else if(nivel==='media')muda(()=>qualidade('baixa'));else if(dpr>.5)muda(()=>{dpr*=.85;mede()})}else if(m<13&&nivel==='media'&&!api.subiu&&W>899&&!hist){api.subiu=1;qualidade('alta')}}}}

/* Rodar, aproximar e tocar */
const cv=ren.domElement;cv.setAttribute('aria-hidden','true');caixa.prepend(cv);cv.after(veu);let pt=null;cv.style.touchAction='none';
cv.addEventListener('pointerdown',e=>{if(hist)return;paraPlanos();pt={x:e.clientX,y:e.clientY,m:0};cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(!pt)return;const dx=e.clientX-pt.x,dy=e.clientY-pt.y;pt.m+=Math.abs(dx)+Math.abs(dy);giro-=dx*.005;eu.yaw-=dx*.005;if(eu.explora)eu.pit=lim(eu.pit+dy*.003,-.12,1.1);if(e.pointerType==='mouse')incl=lim(incl+dy*.003,-.2,.8);pt.x=e.clientX;pt.y=e.clientY;sujo=2});
cv.addEventListener('pointerup',e=>{if(pt&&pt.m<8){const r=cv.getBoundingClientRect();let m=80,q=-1;voz.forEach((o,i)=>{tmp.set(o.x,o.y+Math.min(3,o.alt/2),o.z).project(cam);const d=Math.hypot((tmp.x+1)/2*r.width-(e.clientX-r.left),(1-tmp.y)/2*r.height-(e.clientY-r.top));if(tmp.z<1&&d<m){m=d;q=i}});if(q>=0)aoTocar?.(q)}pt=null});cv.addEventListener('pointercancel',()=>pt=null);
cv.addEventListener('wheel',e=>{e.preventDefault();zoom=lim(zoom*(1+e.deltaY*.0007),.5,1.6);sujo=2},{passive:false});
new ResizeObserver(mede).observe(caixa);

api={parado:false,passo,ren,cam,A,cP,
  qualidade(n){auto=n==='auto';soma=nq=0;qualidade(n==='auto'?'media':n)},
  explora(v){eu.explora=v;eu.rota=[];eu.perto=undefined;modo='auto';giro=incl=0;zoom=1;if(v){eu.yaw=eu.dir+Math.PI;eu.pit=.2;paraPlanos()}sujo=30},mover(x,y,c){eu.mov.x=x;eu.mov.y=y;eu.mov.corre=c;sujo=30},eu,graca,povo,
  painel(l,b){pwA=l;phA=b;sujo=30},salta(){if(hist)return fimHist();paraPlanos();temporal=0;corta=true},seguinte(){if(hist)hist.i<HIST.length-1?cenaHist(hist.i+1):fimHist()},voz,caminha:()=>eu.rota.length>0,historia(f){paraPlanos();hist={fim:f};tFogo=-1;fogo.visible=false;cinema(true,'historia');cenaHist(0)},NV,posto,HIST,
  figura,fala(s){graca.fala=t+s},
  camara(m){modo=VIS[m]?m:'auto';giro=incl=0;zoom=1;paraPlanos();sujo=9},abertura(){toca(ABERTURA,true)},
  atualiza(e){const comeca=e.ini&&!est.ini,nova=est.ini&&e.ini?e.feitos.findIndex((f,i)=>f&&!est.feitos[i]):-1;if(e.at!==est.at||e.ini!==est.ini){giro=incl=0;zoom=1;if(planos.length)paraPlanos()}
    est=e;voz.forEach((o,i)=>o.alvo=+(!e.ini||e.feitos[i]));const n=e.feitos.filter(Boolean).length;if(e.ini)voz.forEach((o,i)=>{if(!e.feitos[i]&&comeca)o.t=0.001});NV.estado(e.ini?e.feitos:Array(20).fill(true));horaAlvo=!e.ini?.7:n===20?1:n/19*.86;
    if(comeca){paraPlanos();[eu.x,eu.z]=NV.perto(-13,3.4);eu.y=undefined;corta=true}
    if(nova>=0){evento('obra',nova);toca(n===20?obra(nova).concat(FINAL):obra(nova))}
    fantasma(e.ini&&e.vista!=='rel'&&!e.feitos[e.at]?e.at:-1);sujo=9;if(e.ini&&!eu.explora&&!e.feitos.every(Boolean)){const p=posto(e.at);if(Math.hypot(p[0]-eu.x,p[1]-eu.z)>.5)eu.rota=NV.caminho([eu.x,eu.z],p)}},
  festa(){tFogo=-5},vai(){alvoCam();corta=true;poeHora(horaAlvo);temporal=0},
  /* Fotografia de um bote visto de cima, com fundo transparente */
  ceu,bote(){const s=new T.Scene(),o=new Obra();bote(o);const g=constroi(o,null).g;g.rotation.y=Math.PI/2;s.add(g);s.environment=cena.environment;const l=new T.DirectionalLight('#fff4e0',3.4);l.position.set(-3,5,2);s.add(l);const w=132,h=300,c=new T.OrthographicCamera(-.8,.8,1.82,-1.82,.1,20);c.position.set(0,8,0);c.up.set(0,0,-1);c.lookAt(0,0,0);const r=new T.WebGLRenderTarget(w,h,{samples:4}),b=new Uint8Array(w*h*4),cv2=document.createElement('canvas');cv2.width=w;cv2.height=h;ren.setRenderTarget(r);ren.setClearColor(0,0);ren.clear();ren.render(s,c);ren.readRenderTargetPixels(r,0,0,w,h,b);ren.setRenderTarget(null);const x=cv2.getContext('2d'),d=x.createImageData(w,h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const a=((h-1-j)*w+i)*4,q=(j*w+i)*4;for(let k=0;k<3;k++)d.data[q+k]=255*Math.pow(b[a+k]/255,1/2.2);d.data[q+3]=b[a+3]}x.putImageData(d,0,0);r.dispose();return cv2.toDataURL()}};
/* Prepara de antemão tudo o que a história mostra (chuva, lancha, pessoas, luz do farol),
   para nada ser compilado a meio de uma cena */
function aquece(){const L=[];cena.traverse(o=>{L.push([o,o.visible,o.frustumCulled]);o.visible=true;o.frustumCulled=false});try{ren.shadowMap.needsUpdate=true;if(comp)comp.render();else ren.render(cena,cam)}catch(e){console.warn(e)}L.forEach(([o,v,f])=>{o.visible=v;o.frustumCulled=f});ren.shadowMap.needsUpdate=true}
qualidade('media');poeHora(.7);aquece();montado=true;requestAnimationFrame(ciclo);return api}
