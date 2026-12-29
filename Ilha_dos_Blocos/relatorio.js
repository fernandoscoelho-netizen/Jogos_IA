/* Relatório da avaliação em PDF.
   relatorioPDF(dados) devolve {nome, blob}; entrega(ficheiro) guarda-o no computador do aluno. */
const num=x=>String(x).replace('.',',');
const EST={1:'À primeira',2:'À segunda',0:'Falhou as duas'};
const data=t=>t?new Date(t).toLocaleString('pt-PT',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}):'sem registo';
/* A letra incluída no PDF só tem os caracteres da Europa ocidental */
const limpa=t=>String(t).normalize('NFC').replace(/[\u2018\u2019]/g,"'").replace(/[\u201c\u201d]/g,'"').replace(/[\u2013\u2014]/g,'-').replace(/\u2026/g,'...').replace(/\s+/g,' ').replace(/[^\x20-\x7e\u00a1-\u00ff]/g,'?').trim();

let lib=null;
const carrega=()=>lib||=new Promise((ok,ko)=>{if(window.jspdf)return ok(window.jspdf.jsPDF);const s=document.createElement('script');s.src='lib/jspdf.umd.min.js';s.onload=()=>ok(window.jspdf.jsPDF);s.onerror=()=>{lib=null;ko(new Error('jsPDF não carregou'))};document.head.append(s)});

export async function relatorioPDF(d){
  const PDF=await carrega(),p=new PDF({unit:'mm',format:'a4'}),E=18,L=210-2*E,AZUL=[18,68,92],CINZA=[90,102,110];let y=20;
  const letra=(t,peso='normal',cor=[25,35,42])=>{p.setFont('helvetica',peso);p.setFontSize(t);p.setTextColor(...cor)};
  const cabe=h=>{if(y+h>280){p.addPage();y=20;return true}};
  const titulo=(t,alto=22)=>{cabe(alto);y+=4;letra(13,'bold',AZUL);p.text(t,E,y);y+=6};
  p.setProperties({title:'Ilha dos Blocos: relatório de avaliação',author:limpa(d.nome)});
  letra(20,'bold',AZUL);p.text('Ilha dos Blocos',E,y);letra(12,'normal',CINZA);p.text('Relatório de avaliação',E,y+7);
  // Nota
  p.setFillColor(...AZUL);p.roundedRect(210-E-52,12,52,25,3,3,'F');letra(26,'bold',[255,255,255]);p.text(num(d.nota),210-E-26,25,{align:'center'});letra(10,'normal',[255,255,255]);p.text('em 20 pontos',210-E-26,32,{align:'center'});
  y=46;letra(11);
  const par=(a,b)=>{letra(11,'bold');p.text(a,E,y);letra(11);const l=p.splitTextToSize(limpa(b),L-48);p.text(l,E+48,y);y+=5.5*l.length};
  par('Aluno',d.nome);if(d.turma)par('Turma',d.turma);par('Início',data(d.inicio));par('Fim',data(d.fim));par('Jogo neste navegador','n.º '+d.jogo);
  const q=e=>d.linhas.filter(x=>x.e===e).length;
  par('Resultados',`${q(1)} à primeira, ${q(2)} à segunda, ${q(0)} ${q(0)===1?'falhado':'falhados'}`);par('Obras concluídas',`${d.obras} de 20 (a revisão não altera a nota)`);
  // Zonas
  titulo('Por zona');
  const tab=(cols,linhas,alt=6)=>{
    const cab=()=>{p.setFillColor(226,236,241);p.rect(E,y-4.2,L,alt,'F');letra(9.5,'bold');cols.forEach(c=>p.text(c.t,E+(c.dir?c.x+c.l-2:c.x+2),y,c.dir?{align:'right'}:{}));y+=alt};cab();
    linhas.forEach(r=>{letra(9.5);const t=cols.map((c,i)=>p.splitTextToSize(limpa(r[i]),c.l-4)),h=alt+(Math.max(...t.map(x=>x.length))-1)*4.3;if(cabe(h))cab();letra(9.5);cols.forEach((c,i)=>p.text(t[i],E+(c.dir?c.x+c.l-2:c.x+2),y,c.dir?{align:'right'}:{}));p.setDrawColor(215,222,226);p.line(E,y+h-4.2,E+L,y+h-4.2);y+=h})};
  const n=(z,e)=>String(z.e.filter(x=>x===e).length);
  tab([{t:'Zona',x:0,l:54},{t:'À primeira',x:54,l:30,dir:1},{t:'À segunda',x:84,l:30,dir:1},{t:'Falhados',x:114,l:30,dir:1},{t:'Pontos',x:144,l:30,dir:1}],d.zonas.map(z=>[`${z.nome} (${z.lugar})`,n(z,1),n(z,2),n(z,0),num(z.pts)+' de 5']));
  // Desafios
  titulo('Desafio a desafio');
  tab([{t:'N.º',x:0,l:12},{t:'Zona',x:12,l:26},{t:'Tema',x:38,l:62},{t:'Resultado',x:100,l:54},{t:'Pontos',x:154,l:20,dir:1}],d.linhas.map(r=>[r.n,r.zona,r.tema,EST[r.e]+(r.e===0&&r.rev?', revisto depois':''),num(r.pts)]));
  const j=d.linhas.filter(r=>r.j.trim());
  if(j.length){titulo('Explicações do aluno');j.forEach(r=>{letra(10);const l=p.splitTextToSize(limpa(r.j),L);cabe(6+l.length*5);letra(10,'bold');p.text(`${r.n}. ${limpa(r.tema)}`,E,y);y+=5;letra(10);p.text(l,E,y);y+=l.length*5+2})}
  if(d.antes.length){titulo('Jogos anteriores neste navegador');d.antes.forEach(t=>{letra(10);const l=p.splitTextToSize(limpa(t),L);cabe(l.length*5);letra(10);p.text(l,E,y);y+=l.length*5})}
  titulo('Pontuação',18);letra(10);p.text(p.splitTextToSize('Certo à primeira tentativa: 1 ponto. Certo à segunda: 0,25 pontos (menos 0,75). Falhar as duas: 0 pontos. A nota fecha com a 20.ª resposta.',L),E,y);
  const N=p.getNumberOfPages();for(let i=1;i<=N;i++){p.setPage(i);letra(8.5,'normal',CINZA);p.text(limpa(d.nome+(d.turma?', '+d.turma:'')),E,290);p.text(`Página ${i} de ${N}`,210-E,290,{align:'right'})}
  const quem=limpa(d.nome).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\w-]+/g,'-').replace(/^-+|-+$/g,'').slice(0,40)||'aluno';
  return{nome:`ilha-dos-blocos-${quem}.pdf`,blob:p.output('blob')}}

/* No claude.ai o ficheiro é guardado pela própria aplicação; num site normal, pelo navegador */
export async function entrega(f){
  if(window.claude?.use){
    const d=await Promise.race([window.claude.use('downloads'),new Promise(r=>setTimeout(r,8000,null))]);if(!d)return'sem';
    try{await d.save({filename:f.nome,data:f.blob});return'guardado'}catch(e){if(e?.code==='declined'||e?.code==='rate_limited')return'recusado';return'sem'}}
  const a=document.createElement('a'),u=URL.createObjectURL(f.blob);a.href=u;a.download=f.nome;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4);return'guardado'}
