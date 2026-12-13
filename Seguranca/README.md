# Duelo de Firewalls

Jogo de cartas educativo sobre **segurança de redes**, para o browser. Cada jogador defende a sala técnica da sua empresa (router, switch, servidor e dois PCs) e tenta deixar sem vida o servidor do adversário. As defesas só funcionam no equipamento certo, e cada ataque, travado ou não, vem com uma explicação.

![Tabuleiro: a tua rede à esquerda, a do adversário à direita e a Internet ao centro](captura.jpg)

## Como abrir

- **Online:** com o GitHub Pages ativo no repositório (Settings → Pages → ramo `main`), o jogo fica em <https://fernandoscoelho-netizen.github.io/Jogos_IA/Seguranca/>
- **No computador:** descarregar o [`index.html`](index.html) e abri-lo com duplo clique. Funciona sem Internet.

É para **PC ou portátil**, com um ecrã a partir de 1024 px de largura e um browser recente (Chrome, Edge, Firefox ou Safari). Não há versão para telemóvel.

## O que tem

- Demonstração automática na primeira abertura, que pode ser vista de novo no menu.
- 21 cartas: 10 defesas, 10 ataques e 1 ação.
- Três modos de jogo:
  - contra o computador, em três níveis;
  - contra um colega no mesmo computador;
  - torneio da turma, com classificação para projetar no quadro e códigos de resultado para jogos feitos noutros computadores.
- No fim de cada duelo: a defesa que salvou o aluno, o ataque que o derrubou e um glossário dos conceitos usados.

## Ficheiros

| Ficheiro | Conteúdo |
|---|---|
| `index.html` | O jogo completo num só ficheiro (com o three.js r187 incluído) |
| `Manual-Duelo-de-Firewalls.pdf` | Regras, catálogo de cartas, matriz ataque × defesa, guia do professor e documentação técnica |
| `captura.jpg` | Captura do tabuleiro |

## Alterar as cartas

Abre o `index.html` num editor de texto e procura `const CARDS = [`. O manual explica cada campo e dá um exemplo de uma carta nova.

## Créditos

Inspirado no conceito de *Cartas de Rede*, do professor Ricardo Carvalho (AE José Estêvão). Construído com [three.js](https://threejs.org) r187 (licença MIT).
