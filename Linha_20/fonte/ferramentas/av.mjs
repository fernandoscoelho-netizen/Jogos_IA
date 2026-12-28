import * as T from 'three';import{FBXLoader}from'three/examples/jsm/loaders/FBXLoader.js';import fs from'fs';import{MeshoptSimplifier as MS}from'meshoptimizer';
import*as BU from'three/examples/jsm/utils/BufferGeometryUtils.js';
globalThis.window=globalThis;globalThis.document={createElementNS:()=>({addEventListener(){},removeEventListener(){},set src(v){}})};
await MS.ready;const [,,dir,out,alvo]=process.argv;
const b=fs.readFileSync(dir);const g=new FBXLoader().parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'');
let m;g.traverse(o=>{if(o.isSkinnedMesh&&(!m||o.geometry.attributes.position.count>m.geometry.attributes.position.count))m=o});
if(process.env.V){console.log(m.name,m.geometry.attributes.position.count,(Array.isArray(m.material)?m.material:[m.material]).map(x=>x.name),m.skeleton.bones.length,m.skeleton.bones.slice(0,4).map(x=>[x.name,...x.position.toArray().map(v=>+v.toFixed(2)),...x.quaternion.toArray().map(v=>+v.toFixed(3))].join()));}
const ref=JSON.parse(fs.readFileSync('/home/user/jogos_ia/Ilha_dos_Blocos/pessoas/'+(/Female/.test(dir)?'vizinha':'rapaz')+'.json')).ossos.map(o=>o[0]);
const nm=s=>s.replace(/^Bip0?1[_ ]?/i,'').replace(/ /g,'_')||'Raiz';
if(process.env.V){const ns=m.skeleton.bones.map(x=>nm(x.name));console.log('faltam',ref.filter(r=>!ns.includes(r)).join(),'| extra',ns.filter(r=>!ref.includes(r)).join())}
g.updateMatrixWorld(true);
const bones=m.skeleton.bones,use=bones.filter(x=>ref.includes(nm(x.name)));use.sort((a,b)=>ref.indexOf(nm(a.name))-ref.indexOf(nm(b.name)));
const pai=x=>{let p=x.parent;while(p&&!use.includes(p))p=p.parent;return p?use.indexOf(p):-1};
// pose de ligação: matrizes a partir das inversas
const W=use.map(x=>m.skeleton.boneInverses[bones.indexOf(x)].clone().invert());
const bm=m.bindMatrix.clone();
let geo=m.geometry.clone();geo.applyMatrix4(bm);
geo.computeBoundingBox();const h=geo.boundingBox;if(process.env.V)console.log('caixa',h.min.toArray().map(v=>v.toFixed(1)),h.max.toArray().map(v=>v.toFixed(1)));
const R=new T.Matrix4();const s=h.max.clone().sub(h.min);if(s.z>s.y)R.makeRotationX(-Math.PI/2);geo.applyMatrix4(R);W.forEach(w=>w.premultiply(R));
const esc=(geo.computeBoundingBox(),geo.boundingBox.max.y-geo.boundingBox.min.y)<10?100:1;const E=new T.Matrix4().makeScale(esc,esc,esc);geo.applyMatrix4(E);W.forEach(w=>{w.elements[12]*=esc;w.elements[13]*=esc;w.elements[14]*=esc});
const ossos=use.map((x,i)=>{const p=pai(x),l=(p<0?W[i].clone():W[p].clone().invert().multiply(W[i])),a=new T.Vector3,q=new T.Quaternion,c=new T.Vector3;l.decompose(a,q,c);return[nm(x.name),p,...a.toArray().map(v=>+v.toFixed(4)),...q.toArray().map(v=>+v.toFixed(6))]});
{const q=new T.Quaternion(-.5000003427,-.4999996573,-.4999996573,.5000003427),p=new T.Vector3().setFromMatrixPosition(W[0]),r=new T.Matrix4().compose(p,q,new T.Vector3(1,1,1)),a=new T.Vector3,c=new T.Quaternion;r.clone().invert().multiply(W[0]).decompose(a,c,new T.Vector3);
ossos.forEach(o=>o[1]++);ossos[0][1]=0;ossos[0].splice(2,7,0,0,0,...c.toArray());ossos.unshift(['Raiz',-1,p.x,p.y,p.z,...q.toArray()])}
const mats=(Array.isArray(m.material)?m.material:[m.material]).map(x=>/head/i.test(x.name)?'head':/opac/i.test(x.name)?'opacity':'body');
const map=bones.map(x=>{let p=x;while(p&&!use.includes(p))p=p.parent;return Math.max(0,use.indexOf(p))});
if(geo.index)geo=geo.toNonIndexed();const gs=geo.groups.length?geo.groups:[{start:0,count:geo.attributes.position.count,materialIndex:0}];
const por={};for(const q of gs){(por[mats[q.materialIndex]]??=[]).push([q.start,q.count])}
const P=[],N=[],U=[],SI=[],SW=[],I=[],M=[];const total=geo.attributes.position.count/3;
for(const k of['body','head','opacity']){if(!por[k])continue;const n=por[k].reduce((a,b)=>a+b[1],0),sg=new T.BufferGeometry();
 for(const[a,z]of[['position',3],['normal',3],['uv',2],['skinIndex',4],['skinWeight',4]]){const A=geo.attributes[a],f=new Float32Array(n*z);let o=0;for(const[s,c]of por[k])for(let i=s;i<s+c;i++)for(let j=0;j<z;j++)f[o++]=A.getComponent(i,j);sg.setAttribute(a,new T.BufferAttribute(f,z))}
 const w=BU.mergeVertices(sg,1e-4);let idx=new Uint32Array(w.index.array);const t=k==='opacity'?.9:Math.min(1,alvo/total);
 const at=new Float32Array(w.attributes.position.count*5);for(let i=0;i<w.attributes.position.count;i++){at[i*5]=w.attributes.normal.getX(i);at[i*5+1]=w.attributes.normal.getY(i);at[i*5+2]=w.attributes.normal.getZ(i);at[i*5+3]=w.attributes.uv.getX(i);at[i*5+4]=w.attributes.uv.getY(i)}
 if(t<1){const[r,e]=MS.simplifyWithAttributes(idx,new Float32Array(w.attributes.position.array),3,at,5,[.4,.4,.4,1.2,1.2],null,Math.floor(idx.length*t/3)*3,.02,[]);idx=r}
 const re=new Map();for(const v of idx){if(!re.has(v)){re.set(v,P.length/3);const a=w.attributes;P.push(a.position.getX(v)*100,a.position.getY(v)*100,a.position.getZ(v)*100);const q=new T.Vector3().fromBufferAttribute(a.normal,v).normalize();N.push(q.x*127,q.y*127,q.z*127);U.push(a.uv.getX(v),a.uv.getY(v));const ws=[0,1,2,3].map(j=>a.skinWeight.getComponent(v,j)),sm=ws.reduce((a,b)=>a+b,0)||1;let z=ws.map(x=>Math.round(x/sm*255));z[0]+=255-z.reduce((a,b)=>a+b,0);for(let j=0;j<4;j++){SI.push(map[a.skinIndex.getComponent(v,j)]+1);SW.push(z[j])}}I.push(re.get(v))}
 M.push([k,idx.length])}
const b64=(A,v)=>Buffer.from(new A(v.map?A===Float32Array?v:v.map(Math.round):v).buffer).toString('base64');
fs.writeFileSync(out,JSON.stringify({ossos,mats:M,p:b64(Int16Array,P),n:b64(Int8Array,N),u:b64(Float32Array,U),si:b64(Uint8Array,SI),sw:b64(Uint8Array,SW),i:b64(Uint16Array,I)}));
console.log(out,P.length/3,I.length/3,M.join(' '),ossos.length,ossos[0].join());
