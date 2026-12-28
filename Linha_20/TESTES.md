# Registo dos testes

Feitos em 28 de dezembro de 2026, no Chromium, com os ficheiros abertos diretamente do disco (`file://`). Os guiões estão em `fonte/testes/`.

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
| 1366, 390 e 320 px de largura | Nada sai do ecrã nas 20 missões |
| PDF com «João», «Conceição», «ação», «avaliação» e texto longo | Aberto: 20 linhas, quatro subtotais, três páginas, sem cortes |
| Versão num só ficheiro | Abre e joga |
| Pedidos externos | Nenhum |
| Página publicada no GitHub Pages | Abre sem erros, com a cidade em 3D |

## Peso da imagem

| Qualidade | Chamadas de desenho | Triângulos |
|---|---|---|
| Alta | 272 a 844 | 0,9 a 2,2 milhões |
| Média | 243 a 752 | 0,8 a 1,7 milhões |
| Baixa | 145 a 595 | 0,4 a 1,4 milhões |

O jogo baixa sozinho a resolução quando a imagem fica lenta. O Menu mostra as imagens por segundo.

## Por validar

- **Fluidez.** O objetivo são 60 imagens por segundo, mas os testes correram num computador sem placa gráfica. Falta medir num computador e num telemóvel reais.
- **Safari e iPhone físico, Firefox.** Não foram testados.
- **Comparação com fotografias.** Não foi feita lado a lado: a Wikimedia Commons recusou os pedidos por excesso de tráfego.
- **Leitor de ecrã.** A estrutura e o foco foram verificados, mas não com um leitor real.
- **Som.** Foi verificado que não dá erros, não foi avaliado de ouvido.
