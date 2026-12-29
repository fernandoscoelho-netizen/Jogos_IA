# Linha 20: São João no Porto

Jogo educativo em 3D com 20 missões de HTML, CSS, Flexbox e JavaScript.

## Abrir

- **Pasta completa:** abre `index.html` no navegador. Não precisa de instalação nem de Internet.
- **Um só ficheiro:** `Linha20-autonoma.html` (13 MB) tem tudo e pode ser copiado sozinho.

Usa um navegador atual. Sem WebGL 2, o jogo passa a uma versão sem a cidade em 3D, com as mesmas missões e regras. Também a podes escolher no Menu.

## Para o professor

- **Treino livre** não pede nome nem dá nota. **Avaliação** pede nome ou número, dá nota em 20 e cria um relatório em PDF.
- **Endereço direto da avaliação:** acrescenta `#avaliacao` ao endereço do jogo (`index.html#avaliacao`). Abre a janela da avaliação, com as regras, o nome e a turma (opcional). O treino guardado não se perde: fica à parte.
- Cada missão tem duas tentativas, com versões diferentes: 1 ponto à primeira, 0,25 à segunda, 0 se falhar as duas. Cada zona vale 5 pontos.
- Entre Massarelos, Alfândega e Infante, a mudança de zona faz-se a bordo do elétrico (cerca de 25 segundos). O botão **Chegar já** salta a viagem. O modo calmo dispensa-a.
- A nota fecha com a 20.ª resposta. Recuperar painéis depois acende a festa, mas não altera a nota.
- O progresso fica só no navegador daquele computador. Para trocar de aluno a meio de uma avaliação, vai ao Menu e escreve APAGAR.
- O jogo não tem servidor. As respostas e a nota podem ser vistas ou alteradas por quem abrir as ferramentas do navegador. Confirma a autoria com observação direta ou uma breve defesa oral.

## Editar

As missões estão em `fonte/banco.js`. Depois de alterar, dentro de `fonte/`:

```
npm install
npm run construir
npm test
```

Os testes usam o Playwright. O registo do que foi testado está em `TESTES.md` e a origem dos recursos em `CREDITOS.md`.

As casas estão descritas uma a uma em `fonte/mundo/casas.js` e os monumentos em `fonte/mundo/monumentos.js`. O percurso de Massarelos ao Infante está em `fonte/mundo/marginal_dados.js` e `fonte/mundo/infante.js`. A ficha de modelação, com medidas e cores, está em `fonte/modelacao.md`.
