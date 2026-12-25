/* Pessoas realistas: modelos e movimentos captados da biblioteca Microsoft Rocketbox (licença MIT, ver licencas.txt) */
import * as T from 'three';
const B=(s,A)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new A(u.buffer)},P=new URL('pessoas/',import.meta.url).href,json=u=>fetch(P+u).then(r=>{if(!r.ok)throw Error(u);return r.json()}),mix=(a,b,k)=>a+(b-a)*k,lim=x=>Math.max(0,Math.min(1,x));
const guarda={},uma=(k,f)=>guarda[k]??=f();
const tl=new T.TextureLoader(),tex=(u,cor)=>uma(u,()=>new Promise((ok,mal)=>tl.load(P+u,t=>{if(cor)t.colorSpace=T.SRGBColorSpace;t.flipY=true;t.anisotropy=8;ok(t)},undefined,mal)));
/* Movimentos guardados em inteiros de 16 bits; as posições ajustam-se ao comprimento das pernas */
const movs=s=>uma('mov'+s,()=>json(`mov_${s}.json`));
function clipes(M,perna,nomes){const r={};for(const[k,c]of Object.entries(M)){const tr=[],n=c.n,te=Float32Array.from({length:n+1},(_,i)=>i/n*c.dur),e=perna/c.perna;
    for(const[o,s]of Object.entries(c.o)){if(!nomes.has(o))continue;const a=B(s,Int16Array),m=a.length/4,v=new Float32Array((m>1?n+1:1)*4);for(let i=0;i<v.length;i++)v[i]=a[i%a.length]/32767;if(m>1){let d=0;for(let j=0;j<4;j++)d+=v[(n-1)*4+j]*v[n*4+j];if(d<0)for(let j=0;j<4;j++)v[n*4+j]*=-1}tr.push(new T.QuaternionKeyframeTrack(o+'.quaternion',m>1?te:[0],v))}
    const p=B(c.p,Int16Array),v=new Float32Array((n+1)*3);for(let i=0;i<v.length;i++)v[i]=p[i%p.length]/100*e;tr.push(new T.VectorKeyframeTrack('Raiz.position',te,v));r[k]={c:new T.AnimationClip(k,c.dur,tr),dur:c.dur,passo:c.vel*c.dur*e}}return r}
export async function pessoa(nome,sexo,q={}){
  const[d,M]=await Promise.all([json(nome+'.json'),movs(sexo)]),g=new T.BufferGeometry(),i16=B(d.p,Int16Array);
  g.setAttribute('position',new T.BufferAttribute(Float32Array.from(i16,x=>x/100),3));g.setAttribute('normal',new T.BufferAttribute(B(d.n,Int8Array),3,true));g.setAttribute('uv',new T.BufferAttribute(B(d.u,Float32Array),2));g.setAttribute('skinIndex',new T.BufferAttribute(B(d.si,Uint8Array),4));g.setAttribute('skinWeight',new T.BufferAttribute(B(d.sw,Uint8Array),4,true));g.setIndex(new T.BufferAttribute(B(d.i,Uint16Array),1));
  let i0=0;d.mats.forEach(([,n],i)=>{g.addGroup(i0,n,i);i0+=n});
  const mats=await Promise.all(d.mats.map(async([m])=>{if(m==='opacity')return new T.MeshStandardMaterial({map:await tex(nome+'_opacity.webp',1),roughness:.72,alphaTest:.38,side:T.DoubleSide,envMapIntensity:.6});
    if(m==='helmet')return new T.MeshPhysicalMaterial({map:await tex(nome+'_helmet_c.jpg',1),roughness:.34,clearcoat:.5,clearcoatRoughness:.25});
    const[c,n,s]=await Promise.all([tex(`${nome}_${m}_c.jpg`,1),tex(`${nome}_${m}_n.jpg`),tex(`${nome}_${m}_s.jpg`)]),pele=m==='head',x=new T.MeshStandardMaterial({map:c,normalMap:n,roughness:1,envMapIntensity:.8});x.normalScale.set(1,q.ny??1);
    // O mapa de brilho original passa a rugosidade; na cara, a luz entra um pouco na pele
    x.onBeforeCompile=h=>{h.uniforms.tS={value:s};h.fragmentShader=h.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D tS;').replace('#include <roughnessmap_fragment>',`float roughnessFactor=clamp(${pele?'.68':'.94'}-texture2D(tS,vMapUv).r*${pele?'.55':'.75'},.28,1.);`);
      if(pele)h.fragmentShader=h.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
#if NUM_DIR_LIGHTS>0
{float w=dot(normal,directionalLights[0].direction),z=smoothstep(-.45,.15,w)*(1.-smoothstep(.0,.55,w));reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(.34,.09,.05)*directionalLights[0].color*z*RECIPROCAL_PI*.55;}
#endif`)};x.customProgramCacheKey=()=>m==='head'?'pele':'roupa';return x}));
  // A luz do sol é lida um pouco acima da pele: as casas fazem sombra nas pessoas, mas o corpo não se mancha a si próprio
  if(q.sol)mats.forEach(x=>{const f=x.onBeforeCompile;x.onBeforeCompile=(h,r)=>{f.call(x,h,r);h.uniforms.uSol=q.sol;h.vertexShader=h.vertexShader.replace('#include <common>','#include <common>\nuniform vec3 uSol;').replace('#include <shadowmap_vertex>',`#include <shadowmap_vertex>
#if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0
vDirectionalShadowCoord[0]=directionalShadowMatrix[0]*(worldPosition+vec4(uSol*.75,0.));
#endif`)};const k=x.customProgramCacheKey;x.customProgramCacheKey=()=>'sol'+x.type+(k?k.call(x):'')});
  const os=d.ossos.map(([n,,x,y,z,a,b,c,w])=>{const o=new T.Bone();o.name=n;o.position.set(x,y,z);o.quaternion.set(a,b,c,w);return o}),R=new T.Group();let raiz;d.ossos.forEach(([,p],i)=>{if(p<0)raiz=os[i];else os[p].add(os[i])});
  const c=new T.Group();c.scale.setScalar(.01*(q.alt||1));c.add(raiz);const m=new T.SkinnedMesh(g,mats);c.add(m);raiz.updateMatrixWorld(true);
  // Inversas calculadas na pose de origem, em centímetros
  const inv=os.map(o=>{const a=new T.Matrix4();for(let x=o;x&&x!==c;x=x.parent){x.updateMatrix();a.premultiply(x.matrix)}return a.invert()});m.bind(new T.Skeleton(os,inv),new T.Matrix4());m.frustumCulled=false;m.castShadow=m.receiveShadow=true;R.add(c);
  const o=Object.fromEntries(os.map(x=>[x.name,x])),perna=o.L_Calf.position.length()+o.L_Foot.position.length(),K=clipes(M,perna,new Set(os.map(x=>x.name))),mx=new T.AnimationMixer(c),A={};for(const k in K){A[k]=mx.clipAction(K[k].c);A[k].play();A[k].weight=k==='parado'?1:0}
  const rep=Object.fromEntries(['LEyeBlinkTop','REyeBlinkTop','LEyeBlinkBottom','REyeBlinkBottom','MJaw','Head','Neck'].map(k=>[k,o[k].quaternion.clone()]));
  const palp=['LEyeBlinkTop','REyeBlinkTop','LEyeBlinkBottom','REyeBlinkBottom'],pos=Object.fromEntries(palp.map(k=>[k,o[k].position.clone()]));
  return{g:R,m,o,K,A,mx,rep,palp,pos,des:0,passo:[K.andar.passo*(q.alt||1),K.correr.passo*(q.alt||1)]}}

/* Leva as duas mãos a dois pontos do mundo, dobrando ombro e cotovelo (depois de aplicado o movimento) */
const vA=new T.Vector3(),vC=new T.Vector3(),vD=new T.Vector3(),q1=new T.Quaternion(),q2=new T.Quaternion(),q3=new T.Quaternion();
export function agarra(h,esq,dir){h.g.parent.updateMatrixWorld(true);for(const[l,alvo]of[['L',esq],['R',dir]]){const br=h.o[l+'_UpperArm'],an=h.o[l+'_Forearm'],p=h.o[l+'_Finger2'];
  for(let k=0;k<9;k++)for(const b of[an,br]){b.getWorldPosition(vA);p.getWorldPosition(vC).sub(vA).normalize();vD.copy(alvo).sub(vA).normalize();q1.setFromUnitVectors(vC,vD);b.getWorldQuaternion(q2);b.parent.getWorldQuaternion(q3).invert();b.quaternion.copy(q3.multiply(q1.multiply(q2)));b.updateMatrixWorld(true)}
  for(const f of['Finger1','Finger2','Finger3','Finger4'])for(const n of['','1','2']){const d=h.o[l+'_'+f+n];d&&d.quaternion.multiply(q1.setFromAxisAngle(vA.set(0,0,1),n?-.75:-.55))}}}
