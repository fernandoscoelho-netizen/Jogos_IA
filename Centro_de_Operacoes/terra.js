'use strict';
/* A Terra e o céu tal como se veem a 408 km.
   - Superfície e nuvens: satélite GOES-19 (NOAA), 23 de dezembro de 2026, 19:30 UTC. Fora do seu alcance, NASA Blue Marble
     com as nuvens do mosaico mundial de infravermelhos da NOAA da mesma hora. De noite, NASA Black Marble.
   - Órbita circular com inclinação de 51,6°. O Sol, as estrelas e a rotação da Terra correspondem a essa data e hora.
   - Atmosfera: dispersão de Rayleigh e Mie e absorção do ozono, calculadas ao longo de cada raio. */
const Terra = (() => {
const G = Math.PI / 180, RT = 6371, INC = 51.6 * G, NODO = -238 * G, GMST0 = 26.1156 * G, SOL_LON = -113.958 * G, SOL_DEC = -23.421 * G;
const PERIODO = 92.68 * 60, MOV = 2 * Math.PI / PERIODO, ROT = 7.2921159e-5;
const FRAG = `precision highp float;
uniform mat3 mundo;uniform mat4 invp;uniform vec3 olho,sol,e1,e2,en;uniform float expo,luzes,pixel,N;uniform sampler2D f1,f2,glob,noite;varying vec2 v;
const float R=6371.,AT=6471.,PI=3.14159265;const vec3 BR=vec3(5.8e-3,13.5e-3,27.e-3);const float BM=3.2e-3;const vec3 BO=vec3(.4e-3,.8e-3,.05e-3);
vec2 esf(vec3 o,vec3 d,float r){float b=dot(o,d);vec3 q=o-b*d;float h=r*r-dot(q,q);if(h<0.)return vec2(1.,-1.);h=sqrt(h);return vec2(-b-h,-b+h);}
float chap(float x,float m){float c=sqrt(1.5707963*x);if(m>=0.)return c/((c-1.)*m+1.);float s=sqrt(max(0.,1.-m*m)),x0=x*s;return min(1e6,2.*sqrt(1.5707963*x0)*exp(min(x-x0,30.))-c/((c-1.)*-m+1.));}
vec3 ext(float h,float m){float r=R+h;float o=exp(-h/8.)*8.*chap(r/8.,m),a=exp(-h/1.2)*1.2*chap(r/1.2,m);float z=15.*chap(r/15.,abs(m))*exp(-max(h-25.,0.)/9.);return BR*o+BM*1.1*a+BO*z;}
vec3 superficie(vec3 p){float u=atan(dot(p,e2),dot(p,e1)),la=asin(clamp(dot(p,en),-1.,1.));u=u<0.?u+6.2831853:u;vec2 c=vec2((u-2.0943951)/1.5707963,.5+la/.7363108);
vec2 g=vec2(atan(p.y,p.x)/6.2831853+.5,.5+asin(clamp(p.z,-1.,1.))/PI);vec2 dx=dFdx(g),dy=dFdy(g);dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);vec3 b=textureGrad(glob,g,dx,dy).rgb;
vec2 t=vec2(c.x*2.,c.y),ax=dFdx(t),ay=dFdy(t);vec2 e=smoothstep(vec2(0.),vec2(.03,.03),min(c,1.-c));float k=e.x*e.y;if(k>0.){vec3 a=t.x<1.?textureGrad(f1,t,ax,ay).rgb:textureGrad(f2,t-vec2(1.,0.),ax,ay).rgb;b=mix(b,a,k);}return b;}
void main(){vec4 q=invp*vec4(v,1.,1.);vec3 d=normalize(mundo*(q.xyz/q.w)),o=olho*R;vec3 L=vec3(0.),T=vec3(1.);
vec2 ea=esf(o,d,AT),es=esf(o,d,R);bool chao=es.y>es.x&&es.x>0.;float a=max(ea.x,0.),b=chao?es.x:ea.y;float cs=dot(d,sol);
if(ea.y>0.&&b>a){float pr=.0596831*(1.+cs*cs),gg=.76,pm=.1193662*(1.-gg*gg)*(1.+cs*cs)/((2.+gg*gg)*pow(1.+gg*gg-2.*gg*cs,1.5));vec3 od=vec3(0.);float ant=a;
for(float i=0.;i<N;i++){float x=(i+1.)/N;float s=chao?a+(b-a)*(1.-pow(1.-x,1.8)):a+(b-a)*x;float ds=s-ant,m=ant+ds*.5;ant=s;vec3 p=o+d*m;float r=length(p),h=max(r-R,0.);float dr=exp(-h/8.)*ds,dm=exp(-h/1.2)*ds,dz=max(0.,1.-abs(h-25.)/15.)*ds;vec3 de=BR*dr+BM*1.1*dm+BO*dz;vec3 tl=exp(-ext(h,dot(p,sol)/r));vec3 tv=exp(-(od+de*.5));L+=tv*tl*(BR*dr*pr+BM*dm*pm);od+=de;
float ag=exp(-pow((h-95.)/5.,2.))*ds*step(0.,.08-dot(p,sol)/r);L+=vec3(.42,.8,.34)*ag*2.4e-8+vec3(.5,.12,.1)*exp(-pow((h-88.)/4.,2.))*ds*6e-9;}
// segunda dispersão, aproximada: preenche as sombras da atmosfera
L*=1.12;L*=PI*2.;T=exp(-od);}
if(chao){vec3 p=normalize(o+d*es.x);float m=dot(p,sol);vec3 al=superficie(p);vec3 tl=exp(-ext(0.,m));float lz=smoothstep(-.012,.02,m)*max(m,.004);vec3 ceu=vec3(.055,.085,.14)*smoothstep(-.14,.35,m);
vec3 c=al*(tl*lz*2.1+ceu);
// reflexo do Sol no mar (estatística de ondas de Cox e Munk)
float cl=max(al.r,al.g),mar=smoothstep(.0,.03,al.b-al.r)*smoothstep(.16,.07,cl);vec3 hv=normalize(sol-d);float cb=max(dot(hv,p),1e-3),tg=(1.-cb*cb)/(cb*cb),nv=max(-dot(d,p),.03),fr=.02+.98*pow(1.-max(dot(hv,sol),0.),5.);c+=tl*mar*step(0.,m)*2.1*fr*exp(-tg/.036)/(.036*4.*nv*cb*cb*cb*cb);
vec2 g=vec2(atan(p.y,p.x)/6.2831853+.5,.5+asin(clamp(p.z,-1.,1.))/PI);vec2 dx=dFdx(g),dy=dFdy(g);dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);vec3 nt=textureGrad(noite,g,dx,dy).rgb;float nl=max(0.,max(nt.r,nt.g)-.09);float nb=smoothstep(.32,.62,min(al.r,min(al.g,al.b)));c+=vec3(1.,.76,.46)*pow(nl,1.6)*luzes*(1.-.8*nb)*smoothstep(.02,-.1,m);c+=al*vec3(.8,.9,1.1)*1.1e-4;
L+=T*c;}
else{float an=acos(clamp(cs,-1.,1.));L+=T*vec3(1.,.97,.93)*60.*smoothstep(.00465+pixel,.00465-pixel*.2,an);}
// Curva de filme por canal: mantém o azul da atmosfera sem o puxar para roxo.
vec3 x=L*expo*.72*vec3(.96,1.,1.09);x=clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);gl_FragColor=vec4(x,1.);
#include <colorspace_fragment>
gl_FragColor.rgb+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;}`;

function criar(T, R, brilho, luzEcra) {
  const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), s = new T.Scene(), cam = new T.PerspectiveCamera(40, 1, .01, 10);
  const um = c => { const x = new T.DataTexture(new Uint8Array(c), 1, 1); x.colorSpace = T.SRGBColorSpace; x.needsUpdate = true; return x; };
  const e1 = V(Math.cos(NODO), Math.sin(NODO), 0), en = V(Math.sin(INC) * Math.sin(NODO), -Math.sin(INC) * Math.cos(NODO), Math.cos(INC)), e2 = en.clone().cross(e1);
  const mar = um([38, 58, 84, 255]), u = { mundo: { value: new T.Matrix3() }, invp: { value: new T.Matrix4() }, olho: { value: V() }, sol: { value: V() }, e1: { value: e1 }, e2: { value: e2 }, en: { value: en }, expo: { value: 1 }, luzes: { value: 0 }, pixel: { value: .001 }, N: { value: 16 }, f1: { value: mar }, f2: { value: mar }, glob: { value: mar }, noite: { value: um([0, 0, 0, 255]) } };
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const ceu = new T.Mesh(g, new T.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: FRAG })); ceu.frustumCulled = false; ceu.renderOrder = -10; s.add(ceu);
  // Estrelas do catálogo, na posição real. Só se veem com a exposição da noite, como numa câmara.
  const n = ESTRELAS.length / 4, pos = new Float32Array(n * 3), cor = new Float32Array(n * 3), mag = new Float32Array(n);
  for (let i = 0; i < n; i++) { const [a, d, m, b] = ESTRELAS.slice(i * 4, i * 4 + 4); pos.set([Math.cos(d * G) * Math.cos(a * G), Math.cos(d * G) * Math.sin(a * G), Math.sin(d * G)], i * 3); mag[i] = m; const k = Math.min(1, Math.max(0, (b + .3) / 2)); cor.set([.72 + .28 * Math.min(1, k * 2.2), .8 + .16 * (1 - Math.abs(k - .3) * 1.6), 1 - .55 * Math.max(0, k - .22)], i * 3); }
  const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.BufferAttribute(pos, 3)); ge.setAttribute('cor', new T.BufferAttribute(cor, 3)); ge.setAttribute('mag', new T.BufferAttribute(mag, 1));
  const ue = { cena: { value: new T.Matrix3() }, cima: { value: V(0, 1, 0) }, alt: { value: 1.064 }, f: { value: 0 }, pr: { value: 1 } };
  const est = new T.Points(ge, new T.ShaderMaterial({ uniforms: ue, transparent: true, blending: T.AdditiveBlending, depthTest: false, depthWrite: false, vertexShader: 'attribute vec3 cor;attribute float mag;uniform mat3 cena;uniform float alt,f,pr;varying vec3 c;void main(){vec3 d=cena*position;float m=d.y,h=m<0.?(alt*sqrt(1.-m*m)-1.)*6371.:999.;float b=pow(10.,-.4*(mag-2.4))*f*smoothstep(8.,45.,h);c=cor*min(b,1.6);gl_PointSize=pr*clamp(1.1+1.1*sqrt(b),1.1,4.2);gl_Position=projectionMatrix*mat4(mat3(viewMatrix))*vec4(d*5.,1.);if(b<.012)gl_Position=vec4(9.,9.,9.,1.);}', fragmentShader: 'varying vec3 c;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c*smoothstep(1.,.15,r),1.);}' })); est.frustumCulled = false; est.renderOrder = -5; s.add(est);
  const b1 = brilho('#fff4e2', 1.5), b2 = brilho('#fff0dc', 5, .3); s.add(b1, b2);
  const est0 = { u: 0, lat: 0, lon: 0, sol: V(0, 1, 0), direto: V(1, 1, 1), mu: 1, expo: 1, alt: 408 };
  const r = V(), vel = V(), dir = V(), S = V(), B = new T.Matrix4(), I = new T.Matrix4();
  // fase: posição na órbita em graus, contada do nodo ascendente. alt em km.
  function por(fase, alt) {
    const uu = fase * G, tau = (uu - Math.PI) / MOV, A = 1 + alt / RT, gira = -ROT * tau;
    r.copy(e1).multiplyScalar(Math.cos(uu)).addScaledVector(e2, Math.sin(uu)); vel.copy(e1).multiplyScalar(-Math.sin(uu)).addScaledVector(e2, Math.cos(uu)); const z = V(0, 0, 1); r.applyAxisAngle(z, gira); vel.applyAxisAngle(z, gira); dir.crossVectors(vel, r);
    const lo = SOL_LON - ROT * tau * (1 - 1 / 365.24); S.set(Math.cos(SOL_DEC) * Math.cos(lo), Math.cos(SOL_DEC) * Math.sin(lo), Math.sin(SOL_DEC));
    u.mundo.value.set(dir.x, r.x, -vel.x, dir.y, r.y, -vel.y, dir.z, r.z, -vel.z); u.olho.value.copy(r).multiplyScalar(A); u.sol.value.copy(S);
    est0.sol.set(S.dot(dir), S.dot(r), -S.dot(vel)); est0.u = fase; est0.alt = alt; est0.lat = Math.asin(r.z) / G; est0.lon = Math.atan2(r.y, r.x) / G;
    const mu = est0.mu = S.dot(r), noite = Math.min(1, Math.max(0, (.02 - mu) / .3)); est0.expo = Math.pow(10, noite * noite * (3 - 2 * noite) * 1.35); u.expo.value = est0.expo; u.luzes.value = 1.1 * noite; ue.f.value = Math.max(0, noite - .25) / .75 * 2.6;
    // Luz do Sol que chega à estação depois de rasar a atmosfera
    const h = mu < 0 ? (A * Math.sqrt(1 - mu * mu) - 1) * RT : 999, t = (b, H) => h > 150 ? 1 : h < 0 ? 0 : Math.exp(-b * H * Math.exp(-h / H) * 2 * Math.sqrt(Math.PI * RT / (2 * H)) * .5 * 2); const mie = t(3.5e-3, 1.2), oz = k => h > 45 ? 1 : Math.exp(-k * 700 * Math.min(1, (45 - h) / 25));
    est0.direto.set(t(5.8e-3, 8) * oz(.4e-3), t(13.5e-3, 8) * oz(.8e-3), t(27e-3, 8) * oz(.05e-3)).multiplyScalar(mie);
    B.set(dir.x, dir.y, dir.z, 0, r.x, r.y, r.z, 0, -vel.x, -vel.y, -vel.z, 0, 0, 0, 0, 1); I.makeRotationZ(-(GMST0 + ROT * tau)); ue.cena.value.setFromMatrix4(B.multiply(I)); ue.alt.value = A;
    return est0;
  }
  function desenhar(c, pr, passos = 16) { u.N.value = passos;
    cam.quaternion.copy(c.quaternion); cam.fov = c.fov; cam.aspect = c.aspect; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); u.invp.value.makeRotationFromQuaternion(cam.quaternion).multiply(cam.projectionMatrixInverse); u.pixel.value = c.fov * G / R.domElement.height; ue.pr.value = pr;
    const d = est0.direto, lum = (d.x + d.y + d.z) / 3; for (const [b, o] of [[b1, 1], [b2, .3]]) { b.position.copy(est0.sol).multiplyScalar(4); b.material.color.setRGB(d.x, d.y, d.z); b.material.opacity = o * Math.min(1, lum * 1.6); b.visible = lum > .004; b.material.depthTest = false; }
    R.render(s, cam);
  }
  const carregar = async (k, f, cinza) => { const q = await fetch(`texturas/${f}.jpg`); if (!q.ok) throw new Error(f); const url = URL.createObjectURL(await q.blob()), i = new Image(); i.src = url; await i.decode(); const x = new T.Texture(i); x.colorSpace = T.SRGBColorSpace; if (k === 'glob' || k === 'noite') x.wrapS = T.RepeatWrapping; x.anisotropy = Math.min(8, R.capabilities.getMaxAnisotropy()); x.needsUpdate = true; R.initTexture(x); u[k].value = x; URL.revokeObjectURL(url); };
  const pronto = Promise.all([['glob', 'mundo'], ['f1', 'faixa1'], ['f2', 'faixa2'], ['noite', 'noite']].map(x => carregar(...x))).catch(e => console.warn('Imagens da Terra:', e));
  por(140, 408);
  return { por, desenhar, pronto, estado: est0, porSegundo: MOV / G };
}
return { criar };
})();
