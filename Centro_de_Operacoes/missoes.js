// As 20 missões. Cada teste corre dentro da moldura isolada (ver moldura() em jogo.js)
// e devolve true, ou o texto que explica ao jogador o que falhou.
// Ajudas disponíveis nos testes: $, $$, css(el, prop), caixa(el), limpo(texto), CODIGO.
const MISSOES = [
/* ---------- HTML ---------- */
{ id: 'html-1', lang: 'html', nivel: 'Completar', titulo: 'Painel de comando sem título', parte: 'comando', ficheiro: 'comando.html',
  pedido: 'O ecrã do módulo de comando perdeu o título e a tripulação não sabe em que painel está. Tem de se ler <b>Módulo de Comando</b> em destaque, como título principal, acima do texto que já lá está.',
  inicio: '<p>Turno da noite. Sistemas em vigilância.</p>\n',
  sol: '<h1>Módulo de Comando</h1>\n<p>Turno da noite. Sistemas em vigilância.</p>\n',
  pistas: ['O texto tem de ficar dentro de um elemento, tal como o parágrafo que já existe. Que elemento diz ao browser que aquilo é um título?', 'No manual há seis níveis de título. Para o mais importante da página, usa o primeiro.', 'Repara no parágrafo: uma etiqueta abre, vem o texto e a mesma etiqueta fecha, com uma barra. Faz igual para o título, na linha de cima.'],
  testes: [
    ['Existe um título principal', () => $$('h1').length === 1 || ($('h1') ? 'Há mais do que um título principal. Deixa só um.' : 'O browser não encontrou nenhum título principal.')],
    ['O título diz Módulo de Comando', () => limpo($('h1')?.textContent) === 'modulo de comando' || 'O título não diz "Módulo de Comando".'],
    ['O título está por cima do parágrafo', () => !$('p') ? 'O parágrafo original desapareceu.' : !!($('h1') && $('h1').compareDocumentPosition($('p')) & 4) || 'O título está depois do parágrafo.']],
  feito: 'Painel de comando identificado. A tripulação já sabe onde está.' },

{ id: 'html-2', lang: 'html', nivel: 'Completar', titulo: 'Falta um nome na lista de tripulação', parte: 'habitacao', ficheiro: 'tripulacao.html',
  pedido: 'O módulo de habitação só abre a porta a quem está registado e deixou <b>Tomás Reis</b> do lado de fora. Junta-o ao fim da lista de tripulação.',
  inicio: '<h1>Tripulação a bordo</h1>\n<ul>\n  <li>Inês Duarte</li>\n  <li>Marta Vale</li>\n</ul>\n',
  sol: '<h1>Tripulação a bordo</h1>\n<ul>\n  <li>Inês Duarte</li>\n  <li>Marta Vale</li>\n  <li>Tomás Reis</li>\n</ul>\n',
  pistas: ['Observa como estão escritos os dois nomes que já lá estão. O que têm em comum?', 'Cada nome é um elemento à parte, dentro da lista. Se escreveres o nome solto, não conta como entrada.', 'O novo nome fica depois de Marta Vale e antes de a lista fechar.'],
  testes: [
    ['A lista tem três elementos', () => { const n = $$('ul > li').length; return n === 3 || `A lista tem ${n} entradas e devia ter 3.`; }],
    ['Tomás Reis é o terceiro', () => limpo($$('ul > li')[2]?.textContent) === 'tomas reis' || 'A terceira entrada da lista não é Tomás Reis.'],
    ['Os outros nomes continuam lá', () => (limpo($$('ul > li')[0]?.textContent) === 'ines duarte' && limpo($$('ul > li')[1]?.textContent) === 'marta vale') || 'Inês Duarte e Marta Vale têm de continuar nos dois primeiros lugares.']],
  feito: 'Porta da habitação aberta a Tomás Reis.' },

{ id: 'html-3', lang: 'html', nivel: 'Completar', titulo: 'O manual de acoplagem não abre', parte: 'doca', ficheiro: 'doca.html',
  pedido: 'Chega um cargueiro dentro de minutos. A tripulação carrega em <b>Abrir manual de acoplagem</b> e não acontece nada. O manual existe e está no ficheiro manual.html.',
  inicio: '<h1>Doca norte</h1>\n<p>Cargueiro em aproximação.</p>\n<a>Abrir manual de acoplagem</a>\n',
  sol: '<h1>Doca norte</h1>\n<p>Cargueiro em aproximação.</p>\n<a href="manual.html">Abrir manual de acoplagem</a>\n',
  pistas: ['O texto já está num elemento de ligação. O que lhe falta para saber aonde ir?', 'As etiquetas podem levar informação extra. Procura no manual a parte dos atributos.', 'O atributo que indica o destino escreve-se dentro da etiqueta que abre, com o nome do ficheiro entre aspas.'],
  testes: [
    ['A ligação tem um destino', () => !!$('a[href]') || 'A ligação continua sem destino.'],
    ['A ligação abre o manual', () => $('a')?.getAttribute('href')?.trim() === 'manual.html' || 'A ligação não vai dar ao ficheiro do manual.'],
    ['O texto da ligação mantém-se', () => limpo($('a')?.textContent) === 'abrir manual de acoplagem' || 'O texto da ligação devia ser "Abrir manual de acoplagem".']],
  feito: 'Manual aberto. Cargueiro acoplado sem incidentes.' },

{ id: 'html-4', lang: 'html', nivel: 'Corrigir', titulo: 'Câmara do observatório sem imagem', parte: 'observatorio', ficheiro: 'observatorio.html',
  pedido: 'O observatório devia mostrar a Terra, mas só aparece um quadrado vazio. O ficheiro da fotografia chama-se terra.jpg. Aproveita para resolver outra queixa: quem usa leitor de ecrã não sabe o que está na imagem.',
  inicio: '<h1>Observatório</h1>\n<img src="tera.jpg">\n',
  sol: '<h1>Observatório</h1>\n<img src="terra.jpg" alt="A Terra vista da estação">\n',
  pistas: ['São dois problemas: um impede a imagem de aparecer, o outro é informação que nunca foi escrita.', 'Lê o nome do ficheiro no código, letra a letra. Depois procura no manual como se descreve uma imagem.', 'A descrição é um segundo atributo, na mesma etiqueta da imagem. Escreve uma frase curta sobre o que se vê.'],
  testes: [
    ['A fotografia aparece', () => $('img')?.dataset.original === 'terra.jpg' || 'O ficheiro que o código pede não existe.'],
    ['A imagem tem uma descrição', () => !$('img')?.hasAttribute('alt') ? 'A imagem ainda não tem descrição.' : $('img').alt.trim().length >= 5 || 'A descrição está vazia ou é demasiado curta.']],
  feito: 'Imagem da Terra recebida no observatório.' },

{ id: 'html-5', lang: 'html', nivel: 'Corrigir', titulo: 'Tabela do laboratório baralhada', parte: 'laboratorio', ficheiro: 'amostras.html',
  pedido: 'O laboratório tem duas amostras, a A a 4 °C e a B a -18 °C. No ecrã aparece tudo seguido e ninguém percebe que temperatura pertence a cada uma. Arruma a tabela para se ler sem dúvidas.',
  inicio: '<h1>Amostras</h1>\n<table>\n  <tr>\n    <th>Amostra</th>\n    <th>Temperatura</th>\n  </tr>\n  <tr>\n    <td>Amostra A</td>\n    <td>4 °C</td>\n    <td>Amostra B</td>\n    <td>-18 °C</td>\n  </tr>\n</table>\n',
  sol: '<h1>Amostras</h1>\n<table>\n  <tr>\n    <th>Amostra</th>\n    <th>Temperatura</th>\n  </tr>\n  <tr>\n    <td>Amostra A</td>\n    <td>4 °C</td>\n  </tr>\n  <tr>\n    <td>Amostra B</td>\n    <td>-18 °C</td>\n  </tr>\n</table>\n',
  pistas: ['Compara com a vista Objetivo. Quantas linhas tem a tabela e quantas devia ter?', 'Conta as células de cada linha no código. Uma das linhas tem células a mais.', 'A segunda linha tem de terminar depois da primeira temperatura. A Amostra B precisa de uma linha só dela.'],
  testes: [
    ['A tabela tem três linhas', () => { const n = $$('tr').length; return n === 3 || `A tabela tem ${n} linhas e devia ter 3, contando com o cabeçalho.`; }],
    ['Cada linha tem duas células', () => $$('tr').every(l => l.cells.length === 2) || 'Há pelo menos uma linha que não tem exatamente duas células.'],
    ['As temperaturas estão certas', () => { const l = $$('tr').map(x => limpo(x.textContent).replace(/\s/g, '')); return (l[1] === 'amostraa4°c' && l[2] === 'amostrab-18°c') || 'A Amostra A tem 4 °C e a Amostra B tem -18 °C.'; }]],
  feito: 'Amostras identificadas. O laboratório retomou as experiências.' },

{ id: 'html-6', lang: 'html', nivel: 'Escrever', titulo: 'Registo da câmara de ar em falta', parte: 'camaradear', ficheiro: 'entrada.html',
  pedido: 'Ninguém pode sair para o exterior sem se registar, e o formulário está vazio. Quem chega tem de poder escrever o seu <b>Nome</b> e carregar em <b>Registar</b>. Ao carregar na palavra Nome, o campo tem de ficar pronto a escrever.',
  inicio: '<h1>Saída para o exterior</h1>\n<form>\n\n</form>\n',
  sol: '<h1>Saída para o exterior</h1>\n<form>\n  <label for="nome">Nome</label>\n  <input id="nome" type="text">\n  <button>Registar</button>\n</form>\n',
  pistas: ['São três elementos: o texto que identifica o campo, o próprio campo e o botão. Procura-os no manual, na parte dos formulários.', 'Não basta pôr a palavra Nome ao lado do campo. O manual explica como se ligam os dois.', 'A ligação faz-se com um nome à tua escolha, escrito nos dois elementos: num é o identificador do campo, no outro diz a que campo pertence.'],
  testes: [
    ['É possível escrever no formulário', () => { const i = $('form input'); return !i ? 'Não há onde escrever dentro do formulário.' : i.type === 'text' || 'O campo não aceita texto normal.'; }],
    ['Carregar em Nome ativa o campo', () => { const l = $('form label'); return !l ? 'O campo ainda não tem uma identificação própria.' : !limpo(l.textContent).startsWith('nome') ? 'A identificação do campo não diz "Nome".' : l.control === $('form input') || 'Carreguei em Nome e o campo não ficou ativo.'; }],
    ['Existe um botão Registar', () => limpo($('form button')?.textContent) === 'registar' || 'Não há um botão Registar no formulário.']],
  feito: 'Registo ativo. A câmara de ar pode ser despressurizada.' },

{ id: 'html-7', lang: 'html', nivel: 'Escrever', titulo: 'O nó central perdeu a estrutura', parte: 'no', ficheiro: 'no-central.html',
  pedido: 'O leitor de ecrã da estação lê o nó central como um bloco único. Escreve a página de raiz para que se distingam três zonas: o cabeçalho, com o título <b>Nó central</b>, o conteúdo principal e o rodapé. As duas últimas levam um parágrafo com texto à tua escolha.',
  inicio: '',
  sol: '<header>\n  <h1>Nó central</h1>\n</header>\n<main>\n  <p>Todos os módulos ligados.</p>\n</main>\n<footer>\n  <p>Última inspeção às 14:00.</p>\n</footer>\n',
  pistas: ['Há elementos que não mudam o aspeto, mas dizem que zona da página é aquela. Estão no manual.', 'Precisas de três zonas, uma a seguir à outra, sem ficarem umas dentro das outras.', 'Começa pelas três zonas vazias, abertas e fechadas. Só depois põe o título e os parágrafos lá dentro.'],
  testes: [
    ['O cabeçalho tem o título', () => !$('header') ? 'O leitor de ecrã não encontra o cabeçalho.' : limpo($('header h1')?.textContent) === 'no central' || 'O cabeçalho não tem o título principal "Nó central".'],
    ['A zona principal tem um parágrafo', () => !$('main') ? 'O leitor de ecrã não encontra o conteúdo principal.' : !!$('main p')?.textContent.trim() || 'O conteúdo principal não tem nenhum parágrafo com texto.'],
    ['O rodapé tem um parágrafo', () => !$('footer') ? 'O leitor de ecrã não encontra o rodapé.' : !!$('footer p')?.textContent.trim() || 'O rodapé não tem nenhum parágrafo com texto.'],
    ['As zonas estão lado a lado e por ordem', () => $$('body > header, body > main, body > footer').map(e => e.localName).join() === 'header,main,footer' || 'As zonas têm de estar por ordem e nenhuma pode estar dentro de outra.']],
  feito: 'Nó central legível para toda a tripulação.' },

{ id: 'html-8', lang: 'html', nivel: 'Exame', titulo: 'Emergência: fuga no módulo de culturas', parte: 'culturas', ficheiro: 'evacuacao.html',
  pedido: 'O módulo de culturas está a perder ar e o plano de evacuação foi apagado. Escreve a página de raiz:<ul><li>no cabeçalho, o título <b>Plano de evacuação</b>;</li><li>no conteúdo principal, uma lista com três passos ou mais;</li><li>um caminho para a página do abrigo, que está em abrigo.html;</li><li>um formulário onde se escreve o <b>Código</b>, com o campo identificado como na câmara de ar, e se carrega em <b>Confirmar</b>.</li></ul>',
  inicio: '',
  sol: '<header>\n  <h1>Plano de evacuação</h1>\n</header>\n<main>\n  <ul>\n    <li>Vestir o fato</li>\n    <li>Fechar a escotilha</li>\n    <li>Seguir para o abrigo</li>\n  </ul>\n  <a href="abrigo.html">Caminho para o abrigo</a>\n  <form>\n    <label for="codigo">Código</label>\n    <input id="codigo" type="text">\n    <button>Confirmar</button>\n  </form>\n</main>\n',
  pistas: [],
  testes: [
    ['O cabeçalho tem o título', () => limpo($('header h1')?.textContent) === 'plano de evacuacao' || 'O cabeçalho não tem o título principal "Plano de evacuação".'],
    ['A zona principal tem três passos ou mais', () => $$('main ul > li, main ol > li').filter(l => l.textContent.trim()).length >= 3 || 'A lista da zona principal tem menos de três passos com texto.'],
    ['Há uma ligação para o abrigo', () => { const a = $$('a').find(x => x.getAttribute('href')?.trim() === 'abrigo.html'); return !a ? 'Nenhuma ligação leva à página do abrigo.' : !!a.textContent.trim() || 'A ligação não tem texto.'; }],
    ['Carregar em Código ativa o campo', () => { const l = $('form label'), i = $('form input'); return !i ? 'O formulário não tem campo.' : i.type !== 'text' ? 'O campo tem de ser de texto.' : (l && limpo(l.textContent).startsWith('codigo') && l.control === i) || 'Carreguei em Código e o campo não ficou ativo.'; }],
    ['Existe o botão Confirmar', () => limpo($('form button')?.textContent) === 'confirmar' || 'Falta o botão "Confirmar" no formulário.']],
  feito: 'Evacuação concluída e fuga isolada. Módulo de HTML dominado.' },

/* ---------- CSS ---------- */
{ id: 'css-1', lang: 'css', nivel: 'Completar', titulo: 'Alarme invisível na asa solar 1', parte: 'asa1', ficheiro: 'alarme.css',
  pedido: 'O painel da asa 1 tem um aviso de curto-circuito e ninguém reparou nele, porque está igual ao resto do texto. Põe só o aviso a laranja (orange).',
  html: '<h1>Asa solar 1</h1>\n<p>Produção normal na ala norte.</p>\n<p class="alerta">Curto-circuito na célula 14.</p>\n',
  inicio: '.alerta {\n  \n}\n', sol: '.alerta {\n  color: orange;\n}\n',
  pistas: ['A regra já aponta para o aviso, mas está vazia. O que queres mudar: o texto, o fundo ou o espaço?', 'Procura no manual a propriedade que trata da cor do texto.', 'Uma linha de CSS tem quatro partes: a propriedade, dois pontos, o valor e ponto e vírgula.'],
  testes: [
    ['O aviso está a laranja', () => css($('.alerta'), 'color') === 'rgb(255, 165, 0)' || 'O texto do aviso ainda não está a laranja.'],
    ['O resto do texto não mudou', () => css($('p'), 'color') === 'rgb(230, 232, 229)' || 'Só o aviso devia mudar de cor.']],
  feito: 'Aviso visto. Célula 14 isolada e asa 1 a produzir.' },

{ id: 'css-2', lang: 'css', nivel: 'Completar', titulo: 'Leitura encostada à margem', parte: 'asa2', ficheiro: 'leitura.css',
  pedido: 'O valor da asa 2 está colado aos limites do mostrador e lê-se mal. O mostrador precisa de 24px de folga à volta do texto, em todos os lados, sem perder a cor de fundo.',
  html: '<h1>Asa solar 2</h1>\n<div class="leitura">Produção: 31 kW</div>\n',
  inicio: '.leitura {\n  background-color: #26343d;\n  \n}\n', sol: '.leitura {\n  background-color: #26343d;\n  padding: 24px;\n}\n',
  pistas: ['Queres afastar o texto do limite da caixa ou afastar a caixa do que está à volta? São coisas diferentes.', 'O manual tem duas propriedades para espaço. Uma atua por dentro da caixa e a outra por fora.', 'Precisas da que atua por dentro. Um só valor chega para os quatro lados.'],
  testes: [
    ['Há 24px de folga à volta do texto', () => ['top', 'right', 'bottom', 'left'].every(l => css($('.leitura'), 'padding-' + l) === '24px') || `A folga entre o texto e o cimo da caixa é de ${css($('.leitura'), 'padding-top')}. Deviam ser 24px nos quatro lados.`],
    ['O fundo mantém-se', () => css($('.leitura'), 'background-color') === 'rgb(38, 52, 61)' || 'A cor de fundo original tem de continuar lá.']],
  feito: 'Leitura da asa 2 nítida: 31 kW.' },

{ id: 'css-3', lang: 'css', nivel: 'Corrigir', titulo: 'Estilos ignorados na asa solar 3', parte: 'asa3', ficheiro: 'temperatura.css',
  pedido: 'A temperatura da asa 3 devia ver-se em grande e a branco, a partir de toda a sala. Alguém já escreveu as duas linhas, mas o browser ignora-as. Descobre porquê.',
  html: '<h1>Asa solar 3</h1>\n<p class="temperatura">68 °C</p>\n',
  inicio: '.temperatura {\n  font-size 40px;\n  colr: white;\n}\n', sol: '.temperatura {\n  font-size: 40px;\n  color: white;\n}\n',
  pistas: ['O browser salta uma linha inteira se houver nela um só sinal errado. Lê as duas com calma.', 'Compara cada linha com as do manual: o nome da propriedade, os sinais e a ordem.', 'Numa das linhas falta um sinal. Na outra, o nome da propriedade está mal escrito.'],
  testes: [
    ['O texto tem 40px', () => css($('.temperatura'), 'font-size') === '40px' || `O tamanho do texto é ${css($('.temperatura'), 'font-size')} e devia ser 40px.`],
    ['O texto está a branco', () => css($('.temperatura'), 'color') === 'rgb(255, 255, 255)' || 'O texto ainda não está a branco.']],
  feito: 'Temperatura da asa 3 legível a partir de toda a sala.' },

{ id: 'css-4', lang: 'css', nivel: 'Corrigir', titulo: 'Regras que não acertam no alvo', parte: 'asa4', ficheiro: 'sensores.css',
  pedido: 'No painel da asa 4 todos os sensores parecem iguais, mas um deles está em sobrecarga. Os três estáveis deviam estar a verde e o que está em sobrecarga a laranja. As cores no código estão certas. O que falha é outra coisa.',
  html: '<h1>Asa solar 4</h1>\n<p class="normal">Sensor 1: estável</p>\n<p class="normal">Sensor 2: estável</p>\n<p class="normal">Sensor 3: estável</p>\n<p id="sensor-4">Sensor 4: sobrecarga</p>\n',
  inicio: 'normal {\n  color: lightgreen;\n}\n\n.sensor-4 {\n  color: orange;\n}\n', sol: '.normal {\n  color: lightgreen;\n}\n\n#sensor-4 {\n  color: orange;\n}\n',
  pistas: ['Se as cores estão certas, resta a parte que diz a que elementos se aplicam.', 'Abre o separador painel.html e vê como estão identificados os sensores. Não estão todos da mesma maneira.', 'O manual mostra três formas de escolher elementos. O sinal antes do nome é diferente para cada uma.'],
  testes: [
    ['Os três sensores normais estão verdes', () => $$('.normal').every(e => css(e, 'color') === 'rgb(144, 238, 144)') || 'Há sensores estáveis que ainda não estão a verde.'],
    ['O sensor 4 está laranja', () => css($('#sensor-4'), 'color') === 'rgb(255, 165, 0)' || 'O sensor em sobrecarga ainda não está a laranja.'],
    ['O título não mudou', () => css($('h1'), 'color') === 'rgb(230, 232, 229)' || 'O título não devia mudar de cor.']],
  feito: 'Sobrecarga localizada no sensor 4. Asa 4 estabilizada.' },

{ id: 'css-5', lang: 'css', nivel: 'Escrever', titulo: 'Sensores empilhados no radiador 1', parte: 'rad1', ficheiro: 'radiador.css',
  pedido: 'Os três mostradores do radiador 1 estão uns por cima dos outros e não cabem no ecrã da consola. Têm de ficar lado a lado, com 16px entre eles.',
  html: '<h1>Radiador 1</h1>\n<div class="sensores">\n  <div class="sensor">Entrada 12 °C</div>\n  <div class="sensor">Meio 7 °C</div>\n  <div class="sensor">Saída 3 °C</div>\n</div>\n',
  inicio: '', sol: '.sensores {\n  display: flex;\n  gap: 16px;\n}\n',
  pistas: ['Abre o separador painel.html. Os mostradores estão todos dentro de outro elemento, e é esse que manda na disposição.', 'Procura no manual como pôr elementos em linha e como definir o intervalo.', 'A regra é para o elemento que contém os mostradores, não para cada um deles. Leva duas linhas.'],
  testes: [
    ['Os mostradores estão lado a lado', () => { const c = $$('.sensor').map(caixa); return (c.every(x => Math.abs(x.top - c[0].top) < 2) && c[1].left > c[0].left && c[2].left > c[1].left) || 'Os mostradores ainda não estão na mesma linha.'; }],
    ['O intervalo é de 16px', () => { const c = $$('.sensor').map(caixa), d = Math.round(c[1].left - c[0].right); return Math.abs(c[1].top - c[0].top) > 2 ? 'Primeiro, coloca os mostradores na mesma linha.' : (d === 16 && Math.round(c[2].left - c[1].right) === 16) || `O intervalo é de ${d}px e devia ser de 16px.`; }]],
  feito: 'Radiador 1 a dissipar calor. Leituras visíveis num só olhar.' },

{ id: 'css-6', lang: 'css', nivel: 'Escrever', titulo: 'Seis válvulas numa só coluna', parte: 'rad2', ficheiro: 'valvulas.css',
  pedido: 'O radiador 2 tem seis válvulas, em duas filas de três. O painel mostra-as numa só coluna, e já houve quem fechasse a errada. Reproduz a disposição real, com colunas iguais e 12px entre válvulas.',
  html: '<h1>Radiador 2</h1>\n<div class="valvulas">\n  <div class="valvula">V1</div>\n  <div class="valvula">V2</div>\n  <div class="valvula">V3</div>\n  <div class="valvula">V4</div>\n  <div class="valvula">V5</div>\n  <div class="valvula">V6</div>\n</div>\n',
  inicio: '', sol: '.valvulas {\n  display: grid;\n  grid-template-columns: 1fr 1fr 1fr;\n  gap: 12px;\n}\n',
  pistas: ['Pôr tudo em linha não chega: precisas de colunas e de filas. O manual tem uma disposição própria para isso.', 'Tens de dizer quantas colunas queres. Escreve-se uma medida por cada coluna.', 'O exemplo do manual tem duas colunas iguais. Quantas medidas são precisas para o teu caso?'],
  testes: [
    ['Há três válvulas por fila', () => { const t = $$('.valvula').map(e => Math.round(caixa(e).top)); const n = t.filter(x => x === t[0]).length; return (n === 3 && t[3] === t[5] && t[3] > t[0]) || `A primeira fila tem ${n} ${n === 1 ? 'válvula' : 'válvulas'} e devia ter 3.`; }],
    ['As colunas têm a mesma largura', () => { const w = $$('.valvula').map(e => caixa(e).width); return $$('.valvula').some(e => caixa(e).top !== caixa($('.valvula')).top) && caixa($$('.valvula')[1]).left > caixa($('.valvula')).left && Math.max(...w) - Math.min(...w) < 1.5 || 'As três colunas deviam ter larguras iguais.'; }],
    ['O intervalo é de 12px', () => { const v = $$('.valvula').map(caixa); return (Math.round(v[1].left - v[0].right) === 12 && Math.round(v[3].top - v[0].bottom) === 12) || 'O intervalo entre válvulas, na horizontal e na vertical, devia ser de 12px.'; }]],
  feito: 'Válvulas identificadas e abertas. Radiador 2 em funcionamento.' },

{ id: 'css-7', lang: 'css', nivel: 'Escrever', titulo: 'Cabeçalho desalinhado no radiador 3', parte: 'rad3', ficheiro: 'cabecalho.css',
  pedido: 'No topo do painel do radiador 3, o nome e o estado estão colados um ao outro. O nome devia ficar encostado à esquerda e o estado à direita, os dois centrados na mesma linha.',
  html: '<div class="cabecalho">\n  <h1>Radiador 3</h1>\n  <span class="estado">Pressão baixa</span>\n</div>\n<p>Líquido de arrefecimento a 61%.</p>\n',
  inicio: '', sol: '.cabecalho {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n}\n',
  pistas: ['Primeiro põe os dois elementos em linha, como fizeste com os sensores. Depois trata das posições.', 'O manual tem uma propriedade para distribuir na horizontal e outra para alinhar na vertical.', 'Na horizontal queres todo o espaço livre entre os dois. Na vertical, os dois ao centro.'],
  testes: [
    ['O nome e o estado estão nas pontas', () => { const c = caixa($('.cabecalho')), a = caixa($('h1')), b = caixa($('.estado')); return (Math.abs(a.left - c.left) < 2 && Math.abs(b.right - c.right) < 2 && b.left - a.right > 20) || 'O nome devia estar encostado à esquerda e o estado à direita.'; }],
    ['Estão alinhados pelo centro', () => { const a = caixa($('h1')), b = caixa($('.estado')); return Math.abs((a.top + a.bottom) / 2 - (b.top + b.bottom) / 2) < 2 && b.height < a.height - 2 || 'O nome e o estado ainda não estão centrados na vertical.'; }]],
  feito: 'Pressão reposta no radiador 3.' },

{ id: 'css-8', lang: 'css', nivel: 'Exame', titulo: 'Emergência: sobreaquecimento geral', parte: 'rad4', ficheiro: 'emergencia.css',
  pedido: 'A temperatura sobe em toda a estação e o painel de emergência não tem estilos. Consulta o painel.html e escreve o CSS de raiz:<ul><li>no topo, o título à esquerda e o relógio à direita, centrados na mesma linha;</li><li>os módulos em duas colunas iguais, com 16px entre eles;</li><li>20px de folga dentro de cada módulo;</li><li>só o módulo em estado crítico com o texto a laranja (orange).</li></ul>',
  html: '<div class="topo">\n  <h1>Emergência térmica</h1>\n  <span class="relogio">04:12</span>\n</div>\n<div class="modulos">\n  <div class="modulo">Comando 29 °C</div>\n  <div class="modulo" id="critico">Laboratório 47 °C</div>\n  <div class="modulo">Habitação 31 °C</div>\n  <div class="modulo">Culturas 33 °C</div>\n</div>\n',
  inicio: '', sol: '.topo {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n}\n\n.modulos {\n  display: grid;\n  grid-template-columns: 1fr 1fr;\n  gap: 16px;\n}\n\n.modulo {\n  padding: 20px;\n}\n\n#critico {\n  color: orange;\n}\n',
  pistas: [],
  testes: [
    ['Título e relógio nas pontas, centrados', () => { const c = caixa($('.topo')), a = caixa($('h1')), b = caixa($('.relogio')); return Math.abs(a.left - c.left) > 2 || Math.abs(b.right - c.right) > 2 || b.left < a.right ? 'O título devia estar à esquerda e o relógio encostado à direita.' : Math.abs((a.top + a.bottom) / 2 - (b.top + b.bottom) / 2) < 2 && b.height < a.height - 2 || 'O título e o relógio não estão centrados na vertical.'; }],
    ['Módulos em duas colunas iguais', () => { const m = $$('.modulo').map(caixa); return (Math.abs(m[0].top - m[1].top) < 2 && m[2].top > m[0].top + 5 && Math.abs(m[2].top - m[3].top) < 2 && Math.abs(m[0].width - m[1].width) < 1.5) || 'Os quatro módulos deviam formar duas colunas com a mesma largura.'; }],
    ['Intervalo de 16px', () => { const m = $$('.modulo').map(caixa); return (Math.round(m[1].left - m[0].right) === 16 && Math.round(m[2].top - m[0].bottom) === 16) || 'O intervalo entre módulos devia ser de 16px nos dois sentidos.'; }],
    ['20px de folga dentro de cada módulo', () => $$('.modulo').every(e => ['top', 'right', 'bottom', 'left'].every(l => css(e, 'padding-' + l) === '20px')) || 'Há módulos sem 20px de folga nos quatro lados.'],
    ['Só o módulo crítico está laranja', () => css($('#critico'), 'color') !== 'rgb(255, 165, 0)' ? 'O módulo em estado crítico ainda não está a laranja.' : $$('.modulo').filter(e => css(e, 'color') === 'rgb(255, 165, 0)').length === 1 || 'Os outros módulos não deviam estar a laranja.']],
  feito: 'Temperatura controlada em toda a estação. Módulo de CSS dominado.' },

/* ---------- JavaScript ---------- */
{ id: 'js-1', lang: 'js', nivel: 'Completar', titulo: 'Total de água por calcular', parte: 'logistica', ficheiro: 'agua.js',
  pedido: 'O ecrã da logística devia mostrar quanta água resta ao todo, mas só tem dois traços. O total tem de continuar certo se alguém mudar o valor de um dos tanques.',
  html: '<h1>Reservas de água</h1>\n<p>Tanque A: 120 litros</p>\n<p>Tanque B: 80 litros</p>\n<p class="valor">Total: <strong id="total">--</strong> litros</p>\n',
  inicio: 'const tanqueA = 120;\nconst tanqueB = 80;\nconst ecra = document.querySelector("#total");\n\necra.textContent = "--";\n',
  sol: 'const tanqueA = 120;\nconst tanqueB = 80;\nconst ecra = document.querySelector("#total");\n\n// Substitui "--" pela soma dos dois tanques\necra.textContent = tanqueA + tanqueB;\n',
  pistas: ['O programa já sabe os dois valores e já encontrou o ecrã. Que linha decide o que lá aparece?', 'Se escreveres o número à mão, deixa de estar certo quando um tanque mudar. Usa os nomes dos valores.', 'Os nomes escrevem-se sem aspas, porque com aspas são só texto. Entre eles vai o sinal da conta que queres fazer.'],
  testes: [
    ['O ecrã mostra 200', () => { const t = $('#total')?.textContent.trim(); return t === '200' || (t === '120' + '80' ? 'Os dois valores foram colados um ao outro, em vez de somados.' : `O ecrã mostra "${t}" e devia mostrar 200.`); }],
    ['O total acompanha os tanques', () => { const c = CODIGO.replace(/\/\/.*/g, '').replace(/(["'`])(?:(?!\1).)*\1/g, ''); return ((c.match(/\btanqueA\b/g) || []).length > 1 && (c.match(/\btanqueB\b/g) || []).length > 1) || 'Se um tanque mudar, o total fica errado. O programa tem de fazer a conta.'; }]],
  feito: 'Reservas confirmadas: 200 litros.' },

{ id: 'js-2', lang: 'js', nivel: 'Corrigir', titulo: 'O braço robótico para ao contrário', parte: 'braco', ficheiro: 'braco.js',
  pedido: 'O braço robótico avança quando está quase a bater e para quando tem o caminho livre. Tem de parar a menos de 2 metros e avançar em todas as outras distâncias.',
  html: '<h1>Braço robótico</h1>\n<table>\n  <tr><th>Distância</th><th>Ordem</th></tr>\n  <tr><td>1 metro</td><td id="d1"></td></tr>\n  <tr><td>2 metros</td><td id="d2"></td></tr>\n  <tr><td>8 metros</td><td id="d8"></td></tr>\n</table>\n',
  depois: 'for (const n of [1, 2, 8]) document.querySelector("#d" + n).textContent = avaliarDistancia(n);',
  inicio: 'function avaliarDistancia(metros) {\n  if (metros > 2) {\n    return "Parar";\n  } else {\n    return "Avançar";\n  }\n}\n',
  sol: 'function avaliarDistancia(metros) {\n  if (metros < 2) {\n    return "Parar";\n  } else {\n    return "Avançar";\n  }\n}\n',
  pistas: ['Segue o código com um número. Se a distância for 1, que caminho segue o programa?', 'Lê em voz alta a linha que decide e compara-a com o pedido. Dizem a mesma coisa?', 'O número 2 está certo e as palavras também. Falta ver o sinal que os compara.'],
  testes: [
    ['A 1 metro, para', () => avaliarDistancia(1) === 'Parar' || `A 1 metro, a ordem foi "${avaliarDistancia(1)}". O braço ia bater.`],
    ['A 8 metros, avança', () => avaliarDistancia(8) === 'Avançar' || `A 8 metros, a ordem foi "${avaliarDistancia(8)}", mas o caminho está livre.`],
    ['A 2 metros certos, avança', () => avaliarDistancia(2) === 'Avançar' || 'A 2 metros certos ainda pode avançar: só para a menos de 2.']],
  feito: 'Braço robótico recolhido em segurança.' },

{ id: 'js-3', lang: 'js', nivel: 'Escrever', titulo: 'Antena principal sem sinal', parte: 'antena', ficheiro: 'antena.js',
  pedido: 'A tripulação carrega em <b>Ligar antena</b> e nada acontece. O código que liga o sinal já está escrito e funciona, mas ninguém lhe diz quando deve correr.',
  html: '<h1>Antena principal</h1>\n<p id="estado">Sem sinal</p>\n<button id="ligar">Ligar antena</button>\n',
  inicio: 'const botao = document.querySelector("#ligar");\nconst estado = document.querySelector("#estado");\n\nfunction ligarSinal() {\n  estado.textContent = "Sinal adquirido";\n  estado.classList.add("ligada");\n}\n',
  sol: 'const botao = document.querySelector("#ligar");\nconst estado = document.querySelector("#estado");\n\nfunction ligarSinal() {\n  estado.textContent = "Sinal adquirido";\n  estado.classList.add("ligada");\n}\n\n// Associa a função ao clique no botão\nbotao.addEventListener("click", ligarSinal);\n',
  pistas: ['A função existe, mas falta quem a chame no momento certo. Que momento é esse?', 'Procura no manual como se fica à espera de um acontecimento.', 'Quem recebe o clique já está guardado num nome. Precisas dele, do acontecimento e da função, que se indica só pelo nome.'],
  testes: [
    ['A antena espera pelo clique', () => !$('#estado').classList.contains('ligada') || 'A antena ligou-se logo ao abrir a página, antes de alguém carregar no botão.'],
    ['O clique liga a antena', () => { if ($('#estado').classList.contains('ligada')) return 'A antena já estava ligada antes do clique.'; $('#ligar').click(); return $('#estado').classList.contains('ligada') || 'Carreguei no botão e nada aconteceu.'; }]],
  feito: 'Sinal adquirido. Comunicações com a Terra repostas.' },

{ id: 'js-4', lang: 'js', nivel: 'Exame', titulo: 'Emergência: oxigénio a baixar', parte: 'servico', ficheiro: 'oxigenio.js',
  pedido: 'O suporte de vida deixou de avisar quando falta oxigénio. A função <b>lerSensor()</b> já existe e devolve a percentagem do momento. O resto é contigo:<ul><li>cada vez que alguém carrega em Ler sensor, o ecrã mostra uma leitura nova;</li><li>abaixo de 19, o número fica em alarme, com a classe alarme;</li><li>quando o valor volta ao normal, o alarme desaparece.</li></ul>',
  html: '<h1>Oxigénio na cabina</h1>\n<p class="valor"><span id="valor">--</span> %</p>\n<button id="ler">Ler sensor</button>\n',
  antes: 'var lerSensor = (() => { const leituras = [17, 21, 18, 20]; let i = -1; document.addEventListener("click", e => { if (e.target.id === "ler") i++; }, true); return () => leituras[Math.max(i, 0) % 4]; })();',
  inicio: '', sol: 'const botao = document.querySelector("#ler");\nconst valor = document.querySelector("#valor");\n\nfunction verificar() {\n  const oxigenio = lerSensor();\n  valor.textContent = oxigenio;\n  if (oxigenio < 19) {\n    valor.classList.add("alarme");\n  } else {\n    valor.classList.remove("alarme");\n  }\n}\n\nbotao.addEventListener("click", verificar);\n',
  pistas: [],
  testes: [
    ['Nada acontece antes do clique', () => $('#valor').textContent.trim() === '--' && !$('#valor').classList.contains('alarme') || 'O ecrã mudou antes de alguém carregar no botão.'],
    ['A primeira leitura aparece no ecrã', () => { $('#ler').click(); const t = $('#valor').textContent.trim(); return parseFloat(t) === 17 || `O sensor leu 17, mas o ecrã mostra "${t}".`; }],
    ['Com 17%, o alarme liga', () => $('#valor').classList.contains('alarme') || 'O sensor marca 17% e o alarme não ligou.'],
    ['A segunda leitura substitui a primeira', () => { $('#ler').click(); const t = $('#valor').textContent.trim(); return parseFloat(t) === 21 || `O sensor passou a ler 21, mas o ecrã mostra "${t}".`; }],
    ['Com 21%, o alarme desliga', () => parseFloat($('#valor').textContent) !== 21 ? 'Ainda não é possível verificar: falta a leitura de 21%.' : !$('#valor').classList.contains('alarme') || 'O sensor marca 21% e o alarme continua ligado.']],
  feito: 'Oxigénio estável. Turno concluído, todos os sistemas nominais.' }
];

// Manual de consulta, igual em todas as missões da linguagem. Os exemplos nunca são os das missões.
const MANUAL = {
  html: { intro: 'Um elemento tem uma etiqueta que abre, o conteúdo e a mesma etiqueta a fechar, com uma barra. Os elementos podem ficar uns dentro dos outros.', partes: [
    ['Texto', [['<h2>Ementa</h2>', 'Título. Vai de h1, o principal da página, a h6, o menos importante.'], ['<p>Aberto até às 22h.</p>', 'Parágrafo.']]],
    ['Listas', [['<ul>\n  <li>Pão</li>\n</ul>', 'ul é a lista e li é cada entrada. Com ol em vez de ul, a lista é numerada.']]],
    ['Atributos, ligações e imagens', [['nome="valor"', 'Um atributo dá informação extra. Fica dentro da etiqueta que abre, depois do nome do elemento.'], ['<a href="horario.html">Horário</a>', 'Ligação. O href é o destino.'], ['<img src="gato.jpg" alt="Gato a dormir">', 'Imagem. Não tem fecho. O src é o ficheiro e o alt é a descrição para quem não vê.']]],
    ['Tabelas', [['<table>\n  <tr>\n    <th>Fruta</th>\n    <th>Preço</th>\n  </tr>\n</table>', 'tr é uma linha, th é uma célula de cabeçalho e td é uma célula normal.']]],
    ['Formulários', [['<form> </form>', 'Agrupa os campos.'], ['<input id="idade" type="number">', 'Campo. Não tem fecho. O type diz o que aceita: text, number, date.'], ['<label for="idade">Idade</label>', 'Identificação do campo. O for repete o id do campo a que pertence.'], ['<button>Pagar</button>', 'Botão.']]],
    ['Zonas da página', [['<header> </header>', 'Cabeçalho.'], ['<nav> </nav>', 'Menu de navegação.'], ['<main> </main>', 'Conteúdo principal.'], ['<footer> </footer>', 'Rodapé.']]]] },
  css: { intro: 'Uma regra diz a que elementos se aplica e, entre chavetas, o que muda. Cada linha tem a propriedade, dois pontos, o valor e ponto e vírgula. O browser salta sem avisar as linhas que não percebe.', partes: [
    ['Escolher elementos', [['h2 { }', 'Todos os elementos desse tipo.'], ['.preco { }', 'Os que têm class="preco". Podem ser vários.'], ['#menu { }', 'O que tem id="menu". É único na página.']]],
    ['Texto e cor', [['color: teal;', 'Cor do texto.'], ['background-color: navy;', 'Cor de fundo.'], ['font-size: 18px;', 'Tamanho do texto.'], ['text-align: right;', 'Alinhamento do texto.']]],
    ['Espaço', [['margin: 10px;', 'Por fora da caixa, até às outras.'], ['padding: 10px;', 'Por dentro da caixa, até ao conteúdo.']]],
    ['Dispor em linha', [['display: flex;', 'Põe em linha tudo o que está diretamente dentro do elemento.'], ['gap: 8px;', 'Intervalo entre esses elementos. Também funciona em grelha.'], ['justify-content: center;', 'Distribui na horizontal: flex-start, center, flex-end ou space-between, que afasta até às pontas.'], ['align-items: flex-end;', 'Alinha na vertical: flex-start, center ou flex-end.']]],
    ['Dispor em grelha', [['display: grid;\ngrid-template-columns: 1fr 1fr;', 'Colunas e filas. Escreve-se uma medida por coluna. 1fr é uma parte do espaço livre, por isso aqui são duas colunas iguais.']]]] },
  js: { intro: 'O programa corre de cima para baixo, linha a linha. O texto leva aspas. Os nomes e os números não.', partes: [
    ['Guardar valores', [['const preco = 5;', 'Dá um nome a um valor.'], ['preco * 2', 'Contas: + soma, - subtrai, * multiplica, / divide.']]],
    ['Mexer na página', [['const aviso = document.querySelector("#aviso");', 'Encontra um elemento, com os seletores do CSS.'], ['aviso.textContent = "Fechado";', 'Muda o texto do elemento.'], ['aviso.classList.add("visivel");', 'Põe uma classe. Com remove em vez de add, tira-a.']]],
    ['Funções', [['function dobro(n) {\n  return n * 2;\n}', 'Instruções com nome. Recebem valores e devolvem um resultado com return.'], ['dobro(4)', 'Com parênteses, a função corre nesse momento. Sem eles, é só o nome dela.']]],
    ['Decidir', [['if (idade >= 18) {\n  // sim\n} else {\n  // não\n}', 'Segue um caminho ou o outro. Comparações: > maior, < menor, >= maior ou igual, <= menor ou igual, === igual.']]],
    ['Esperar por algo', [['porta.addEventListener("mouseover", acender);', 'Quando o acontecimento se dá naquele elemento, corre a função. Outros acontecimentos: click, input, keydown.']]]] }
};
