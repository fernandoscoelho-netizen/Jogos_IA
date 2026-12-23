# Duelo de Firewalls

Jogo de cartas educativo sobre **segurança de redes**, para o browser. Cada jogador defende a sala técnica da sua empresa (router, switch, servidor e dois PCs) e tenta deixar sem vida o servidor do adversário. As defesas só funcionam no equipamento certo, e cada ataque, travado ou não, vem com uma explicação.

![Tabuleiro: a tua rede à esquerda, a do adversário à direita e a Internet ao centro](captura.jpg)

## Como abrir

- **Online:** com o GitHub Pages ativo no repositório (Settings → Pages → ramo `main`), o jogo fica em <https://fernandoscoelho-netizen.github.io/Jogos_IA/Seguranca/>
- **No computador:** descarregar o [`index.html`](index.html) e abri-lo com duplo clique. Funciona sem Internet.

É para **PC ou portátil**, com um ecrã a partir de 1024 px de largura e um browser recente (Chrome, Edge, Firefox ou Safari). Não há versão para telemóvel.

## O que tem

- Demonstração automática na primeira abertura, que pode ser vista de novo no menu.
- 22 cartas: 10 defesas, 11 ataques e 1 ação. As cartas arrastam-se até ao equipamento.
- **Desafios:** oito missões curtas, com mão fixa e até 3 estrelas cada.
- Dois formatos de duelo: **Normal** (8 rondas, cerca de 15 minutos) e **Aula** (5 rondas, cerca de 7 minutos, para torneios numa aula).
- Três modos de jogo:
  - contra o computador, em três níveis;
  - contra um colega no mesmo computador;
  - torneio da turma, **livre** (cada par joga quando está livre) ou **todos contra todos**, com classificação para projetar no quadro.
- No fim de cada duelo: a defesa que salvou o aluno, o ataque que o derrubou, um glossário dos conceitos usados e uma reflexão de 1 minuto.

## Dados da aula (sem servidor)

Cada computador guarda os seus duelos: todas as jogadas, as defesas instaladas e em que equipamento, e as tentativas recusadas (por exemplo, uma firewall no servidor).

1. No início da aula, em **Dados da aula**, dá-se um nome a cada computador (ex.: "PC 07"). Os alunos escrevem o nome ou alcunha antes de jogar.
2. No fim da aula, cada computador carrega em **Exportar ficheiro** e entrega o `duelos-….json` ao professor (Moodle, Teams, pasta partilhada ou pen).
3. O professor arrasta todos os ficheiros para **Dados da aula**. Os duelos repetidos são ignorados e, se houver um torneio criado, os resultados entram na classificação.

O painel mostra:
- os ataques que mais servidores derrubaram e as defesas que mais travaram;
- a evolução ao longo da aula, por terços (por exemplo, a percentagem de duelos com os dois servidores de pé);
- as defesas-chave de cada aluno, da primeira para a segunda metade dos seus duelos;
- os erros de conceito e um foco sugerido para a aula seguinte.

## Resultados

- **Desafio da turma:** uma meta comum (por exemplo, 60 estrelas), com barra de progresso.
- **Relatório da aula:** para imprimir, guardar em PDF ou em HTML. Abre com os nomes ocultos.
- **Pódio:** para projetar na sala, com os três primeiros e os prémios.

Este repositório é público: não coloquem aqui ficheiros com dados de alunos.

Tudo pode ser exportado em CSV para o Excel. Nada é enviado para a Internet. Usem alcunhas ou números de aluno.

## Ficheiros

| Ficheiro | Conteúdo |
|---|---|
| `index.html` | O jogo completo num só ficheiro (com o three.js r187 incluído) |
| `Manual-Duelo-de-Firewalls.pdf` | Regras, catálogo de cartas, matriz ataque × defesa, guia do professor e documentação técnica |
| `Kit-de-apoio.pdf` | Guias rápidos do aluno e do professor, fichas das missões, soluções, folha de estrelas, matriz e cartas para recortar |
| `captura.jpg` | Captura do tabuleiro |

## Alterar as cartas

Abre o `index.html` num editor de texto e procura `const CARDS = [`. O manual explica cada campo e dá um exemplo de uma carta nova.

## Créditos

Inspirado no conceito de *Cartas de Rede*, do professor Ricardo Carvalho (AE José Estêvão). Construído com [three.js](https://threejs.org) r187 (licença MIT).
