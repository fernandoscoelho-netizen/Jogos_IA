# Créditos e inventário de recursos

Pacote criado em 28 de dezembro de 2026. Todos os recursos vão dentro da pasta; o jogo não faz pedidos à Internet.

## Dados geográficos

| Recurso | Origem e autor | Licença | Data | Transformações |
|---|---|---|---|---|
| Edifícios, ruas, carris, árvores, candeeiros, muros, margens | Overture Maps Foundation, a partir de OpenStreetMap (© contribuidores do OpenStreetMap) e Microsoft ML Buildings | ODbL 1.0 | edição 2026-12-16.0 | Recorte da zona, projeção para ETRS89 / Portugal TM06 (EPSG:3763), simplificação, alturas estimadas quando não havia registo |
| Relevo | Terrain Tiles (Mapzen, alojado na AWS). Inclui dados Copernicus/EU-DEM, SRTM e ETOPO1 | Uso livre com atribuição | consulta em dezembro de 2026 | Alisamento, correção manual das cotas dos cais e da margem |

`recursos/mundo.json`, `chao1.webp` e `chao2.webp` são uma base de dados derivada do OpenStreetMap e ficam sob a ODbL 1.0 (https://opendatacommons.org/licenses/odbl/1-0/). Origem local: M = -40 900, P = 163 800; uma unidade vale um metro.

## Modelos, texturas, letras e bibliotecas

| Recurso | Autor | Licença | Transformações |
|---|---|---|---|
| 12 pessoas e os seus movimentos | Microsoft Rocketbox | MIT | Redução de malha e texturas, conversão para JSON |
| Relva e rocha (Ground037, Rock023) | ambientCG | CC0 1.0 | Redimensionadas |
| Folhas e casca de árvore | EZ-Tree, Daniel Greenheck | MIT | Redimensionadas |
| Reboco, madeira e metal | Reutilizados da Ilha dos Blocos, cujo inventário não lhes atribui autor externo | Do projeto | Nenhuma |
| Ondas da água | three.js | MIT | Nenhuma |
| Paralelo, lajeado, silhar, telha e azulejos | Criados para este jogo (`fonte/ferramentas/tex.py`) | Do projeto | Padrões geométricos originais |
| Elétrico, autocarro, rabelos, ponte, painéis e enfeites | Criados para este jogo, em código | Do projeto | Não usam modelos de terceiros |
| Som e música | Sintetizados em código (`fonte/som.js`) | Do projeto | Sem gravações |
| three.js 0.188.0 | three.js authors | MIT | Incluído em `jogo.js` |
| Bootstrap 5.3.9 | The Bootstrap Authors | MIT | Nenhuma |
| jsPDF 4.2.1 | James Hall, yWorks e outros | MIT | Nenhuma |
| Barlow e Barlow Condensed | Jeremy Tribby | SIL OFL 1.1 | Só caracteres latinos |
| IBM Plex Mono | IBM | SIL OFL 1.1 | Só caracteres latinos |

Os textos das licenças estão em `licencas/`.

## O que é aproximação ou invenção

Isto não é um levantamento topográfico.

- «Linha 20», os horários, os painéis, os bilhetes e todos os textos do guia são fictícios.
- O traçado dos edifícios e dos carris é real. Fachadas, cores, azulejos e janelas são gerados por regras. Só os lugares principais têm regras próprias: antiga central de Massarelos, Alfândega, Bolsa, São Francisco, Mercado Ferreira Borges, Sé, Muro da Ribeira e ponte Luís I.
- O relevo tem cerca de 30 m de resolução. Os cais foram corrigidos à mão. O viaduto do Cais das Pedras não está modelado.
- O elétrico segue as medidas publicadas dos carros de tipo Brill 28 do Porto (9,92 m por 2,40 m). O autocarro é genérico, com 12 m. Não são réplicas de um veículo da frota.
- A ponte usa medidas publicadas: arco de 172 m, dois tabuleiros. As treliças são simplificadas.
- As colinas ao longe, a silhueta da ponte da Arrábida e o segundo troço do rio são inventados.
- Não se encurtaram distâncias. A viagem de elétrico é mais rápida do que a real.
- Os modelos da Direção-Geral do Território não foram usados.
