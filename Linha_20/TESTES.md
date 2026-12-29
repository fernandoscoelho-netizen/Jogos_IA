# Registo dos testes

Feitos em 28 de dezembro de 2026 e repetidos no dia 29, depois de refeito o percurso de Massarelos ao Infante, no Chromium, com os ficheiros abertos diretamente do disco (`file://`). Os guiões estão em `fonte/testes/`.

| Teste | Resultado |
|---|---|
| 20 certas à primeira | 20,00 |
| 20 certas à segunda | 5,00 |
| 20 duplas falhas | 0,00 |
| 15 à primeira, 3 à segunda, 2 falhas | 15,75 |
| 19 à primeira, 1 dupla falha | 20 respostas, 19 painéis, 19,00. Depois da recuperação: 20 painéis, festa, 19,00 e a mesma hora de fim |
| 88 versões, 434 respostas certas, erradas e equivalentes | Todas avaliadas como previsto |
| Treino completo com a cidade em 3D, por outra ordem | Certo, sem nota nem relatório |
| Nome em branco | Recusado, com mensagem |
| Resposta em branco, triplo clique, dois separadores | Não gastam nem dão tentativas |
| Recarregar depois de falhar, a meio da segunda tentativa e no fim | Mantém tentativas, versões, ordem, rascunho e nota |
| Só com o teclado, um exemplo de cada tipo de missão | Certo |
| Introdução completa | 33,6 s, seis cenas, sem saltos de velocidade; «Seguinte» e «Saltar» funcionam |
| Movimento reduzido | Planos fixos e avanço manual |
| Perda da placa gráfica a meio | Continua sem 3D, com o progresso guardado |
| Gravação impedida pelo navegador | Aviso visível, o jogo continua |
| 1366, 390 e 320 px de largura | Nada sai do ecrã nas 20 missões (dia 28; a interface não mudou) |
| PDF com «João», «Conceição», «ação», «avaliação» e texto longo | Dia 28; o relatório não mudou. Aberto: 20 linhas, quatro subtotais, três páginas, sem cortes |
| Versão num só ficheiro | Abre e joga |
| Pedidos externos | Nenhum |
| Página publicada no GitHub Pages | Abre sem erros, com a cidade em 3D |

## Peso da imagem

| Qualidade | Chamadas de desenho | Triângulos |
|---|---|---|
| Alta | 199 a 1332 | 1,3 a 4,4 milhões |
| Média | 187 a 1211 | 1,1 a 3,4 milhões |
| Baixa | 97 a 1035 | 0,6 a 2,7 milhões |

Quando a imagem fica lenta, o jogo poupa primeiro no reflexo do rio e nas pessoas ao longe, e só depois na resolução. Diante de um painel usa sempre a resolução completa. O Menu mostra as imagens por segundo.

## Por validar

- **Fluidez.** O objetivo são 60 imagens por segundo, mas os testes correram num computador sem placa gráfica. Falta medir num computador e num telemóvel reais.
- **Safari e iPhone físico, Firefox.** Não foram testados.
- **Comparação com fotografias.** Feita lado a lado, a olho. De Massarelos ao Infante, com a câmara do jogo colocada no ponto de 12 das 14 vistas aéreas fornecidas. Na Ribeira, na Estiva e nos monumentos, com fotografias ao nível da rua. Não houve acesso ao Street View. As casas sem fotografia estão identificadas em `CREDITOS.md`.
- **Leitor de ecrã.** A estrutura e o foco foram verificados, mas não com um leitor real.
- **Som.** Foi verificado que não dá erros, não foi avaliado de ouvido.
