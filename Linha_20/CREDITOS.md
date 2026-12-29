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
- O traçado dos edifícios e dos carris é real (OpenStreetMap). As casas da Ribeira, da Praça da Ribeira, da Estiva, do lado sul da Praça do Infante e os monumentos foram modelados um a um a partir das fotografias da lista abaixo: número de pisos e de vãos, varandas, cantarias, azulejos, cores e letreiros. As medidas em altura foram estimadas pelas fotografias.
- Fora dessas zonas não havia fotografia de cada casa. Essas fachadas são inventadas, dentro dos tipos, cores e azulejos vistos nas fotografias da mesma rua. É o caso de grande parte de Miragaia, de Massarelos, da Rua de São João e das ruas interiores.
- As casas do Porto são pintadas e recuperadas com frequência. Quando as fotografias não concordavam entre si, seguiu-se em regra a mais recente ou a mais nítida.
- Esculturas, brasões e talha estão simplificados.
- O relevo tem cerca de 30 m de resolução. Os cais foram corrigidos à mão. O viaduto do Cais das Pedras não está modelado.
- O elétrico segue as medidas publicadas dos carros de tipo Brill 28 do Porto (9,92 m por 2,40 m). A pintura creme e branca, as portas de madeira, as sete janelas e a régua do tejadilho seguem fotografias. Os desenhos de São João nos painéis são inventados. O autocarro é genérico, com 12 m.
- A ponte usa medidas publicadas: arco de 172 m, dois tabuleiros. As treliças são simplificadas.
- As colinas ao longe, a silhueta da ponte da Arrábida e o segundo troço do rio são inventados.
- Não se encurtaram distâncias. A viagem de elétrico é mais rápida do que a real.
- Os modelos da Direção-Geral do Território não foram usados.

## Fotografias consultadas na modelação

Todas do Wikimedia Commons. Serviram para observar e contar. Nenhuma está incluída no jogo, nem como textura.

| Fotografia | Autor | Licença |
|---|---|---|
| 2025-08-07 Porto, Cais da Estiva.jpg | Alexkom000 | CC BY 4.0 |
| 87318-Porto (49052473947).jpg | xiquinhosilva from Cacau | CC BY 2.0 |
| Alfandega (Porto).JPG | Manuel de Sousa | Public domain |
| Alfandega 2 (Porto).JPG | Manuel de Sousa | CC BY 2.5 |
| Alfândega Nova do Porto (2).JPG | Béria Lima de Rodríguez | CC BY-SA 3.0 |
| Alfândega Nova do Porto - Portugal (33698447136).jpg | Vitor Oliveira from Torres Vedras, PORTUGAL | CC BY-SA 2.0 |
| Alfândega Nova do Porto.JPG | Béria Lima de Rodríguez | CC BY-SA 3.0 |
| Alfândega do Porto.jpg | Alfandega | CC BY-SA 4.0 |
| Cais da Ribeira from Ponte Luís I - Porto.JPG | José Luiz | CC BY-SA 3.0 |
| Cais da Ribeira in Porto (10).jpg | Krzysztof Golik | CC BY-SA 4.0 |
| Cais da Ribeira in Porto (9).jpg | Krzysztof Golik | CC BY-SA 4.0 |
| Cais da Ribeira, Oporto, Portugal, 2012-05-09, DD 06.JPG | Diego Delso | CC BY-SA 3.0 |
| Cais da Ribeira, Oporto, Portugal, 2012-05-09, DD 21.JPG | Diego Delso | CC BY-SA 3.0 |
| Cais da Ribeira, Oporto, Portugal, 2012-05-09, DD 25.JPG | Diego Delso | CC BY-SA 3.0 |
| Cais da Ribeira, Oporto, Portugal, 2012-05-09, DD 28.JPG | Diego Delso | CC BY-SA 3.0 |
| Cais da Ribeira, porto.jpg | Brenda Lucena from rio de janeiro, brasil | CC BY-SA 2.0 |
| Estátua inserida na malha urbana da praça.jpg | Senhormario | CC BY-SA 4.0 |
| Exterior of Palácio da Bolsa no Porto 22.jpg | Kent Wang | CC BY 4.0 |
| Fonte da Praça da Ribeira, Porto.jpg | Mentxuwiki | CC BY-SA 4.0 |
| Former Massarelos Power Station building, now part of the Museu do Carro Eléctrico in Porto, Portugal. The historic power station supplied electricity for Porto's tramway system.jpg | Novoklimov | CC0 |
| Instituto-Do-Vinho-Do-Porto--Portugal.JPG | KGGucwa | CC BY-SA 3.0 |
| Mercado Ferreira Borges - Porto - Portugal (31580981781).jpg | Vitor Oliveira from Torres Vedras, PORTUGAL | CC BY-SA 2.0 |
| Mercado Ferreira Borges in Porto.jpg | Krzysztof Golik | CC BY-SA 4.0 |
| Miragaia, Porto (25247908509).jpg | Renata Martins | CC BY-SA 2.0 |
| Monumento ao Infante Dom Henrique - Porto - Portugal (31580978041).jpg | Vitor Oliveira from Torres Vedras, PORTUGAL | CC BY-SA 2.0 |
| Muro dos Bacalhoeiros no Porto.jpg | Turismoenportugal | CC BY-SA 4.0 |
| Museu Carro Electrico (Porto).JPG | Manuel de Sousa | Public domain |
| Museu Carro Electrico.JPG | Joseolgon | Public domain |
| Museu do Carro Electrico.jpg | Andreas Nagel | CC BY 3.0 |
| Oporto - Palácio da Bolsa no Porto - 20110425 112016.jpg | Barcex | CC BY-SA 3.0 |
| Oporto Miragaia (52626237026).jpg | Jorge Franganillo | CC BY 2.0 |
| Palacio da Bolsa, Porto, Portugal.JPG | User: (WT-shared) Shoestring at wts wikivoyage | CC BY-SA 4.0 |
| Palacio da Bolsa, Porto.jpg | Hugo Cadavez from Viseu, Portugal | CC BY 2.0 |
| Porto - Igreja da Ordem de São Francisco1536.jpg | João Carvalho | CC BY-SA 3.0 |
| Porto Praça do Infante Dom Henrique (51334579028).jpg | Jorge Franganillo | CC BY 2.0 |
| Porto view from Vila Nova de Gaia (27078365799).jpg | prilfish from Vienna, Austria | CC BY 2.0 |
| Porto, Igreja Monumento de São Francisco.jpg | Palickap | CC BY-SA 4.0 |
| Porto, Igreja do Corpo Santo de Massarelos (4).jpg | JP Bennett from Yamato, Japan | CC BY 2.0 |
| Porto, Igreja do Corpo Santo de Massarelos (7).jpg | Georges Jansoone | CC BY 2.5 |
| Porto, Praça D. Filipa de Lencastre, tram (1).jpg | Palickap | CC BY-SA 4.0 |
| Porto, Praça da Ribeira (23).jpg | Luis Miguel Bugallo Sánchez (Lmbuga Commons)(Lmbuga Galipedia) | CC BY-SA 3.0 |
| Porto, vista da Gaia (26).jpg | Feliciano Guimarães from Guimarães, Portugal | CC BY 2.0 |
| Porto- Praça da Ribeira (14477357618).jpg | Pedro Paulo Palazzo | CC BY-SA 2.0 |
| Porto-Panorama de Ribeira-20120910.jpg | Daniel VILLAFRUELA. | CC BY-SA 4.0 |
| Postigo do Carvao in Porto.jpg | Krzysztof Golik | CC BY-SA 4.0 |
| Pr Infante D Henrique 2 (Porto).JPG | Manuel de Sousa | CC BY 2.5 |
| Praca do Infante Dom Henrique, Porto.jpg | Hugo Cadavez from Viseu, Portugal | CC BY 2.0 |
| Praça da Ribeira - Porto.jpg | Ruialbuquerque | CC BY-SA 3.0 |
| Praça da Ribeira - fontes.jpg | Dafema | CC BY-SA 3.0 |
| Rio Douro - Rua Nova Alfândega, Miragaia, Porto.JPG | HombreDHojalata | CC BY-SA 4.0 |
| Rua de São João, Oporto, Portugal, 2012-05-09, DD 04.JPG | Diego Delso | CC BY-SA 3.0 |
| St. Francis Monument Church, Porto, Portugal.JPG | User: (WT-shared) Shoestring at wts wikivoyage | CC BY-SA 4.0 |
| São Nicolau-Mercado Ferreira Borges.jpg | António Amen | CC BY-SA 3.0 |
| Tramway-Porto-Portugal-1.JPG | KGGucwa | CC BY-SA 3.0 |
| Tunel da Ribeira (Porto).JPG | Manuel de Sousa | Public domain |
