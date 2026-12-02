# Metodologia — Radar Climático (Arboris)

Documento de referência para citar os números do painel. Revisado na auditoria de 02/12/2026; dados do notebook executado em 02/12/2026.
Sempre que um valor não tiver base de cálculo no repositório, a interface mostra um selo
(`dado ilustrativo`, `estimativa`, `pendente de validação`, `proposta inicial` ou
`sensores em implantação`). A lista completa está em [AUDITORIA.md](AUDITORIA.md).

## 1. Fontes de dados

| Fonte | Uso no painel | Ano / período | Resolução | Acesso |
|---|---|---|---|---|
| MapBiomas Brasil, **Coleção 11** (`projects/mapbiomas-public/assets/brazil/lulc/collection11/mapbiomas_brazil_collection11_coverage_v3`, banda `classification_2021`) | cobertura verde ampla e vegetação nativa | 2021 | 30 m | https://brasil.mapbiomas.org |
| Landsat 8 e 9, **Collection 2 Level 2** (`LANDSAT/LC08/C02/T1_L2`, `LANDSAT/LC09/C02/T1_L2`), banda `ST_B10` | temperatura de superfície (LST) | 01/01/2021 a 31/12/2021 (44 cenas; lista em `data/notebook_2021/arboris_cenas_landsat_2021.csv`) | 30 m (banda térmica reamostrada) | https://developers.google.com/earth-engine/datasets/catalog/LANDSAT_LC08_C02_T1_L2 |
| FAO GAUL 2015 nível 2 (`FAO/GAUL/2015/level2`) | limites municipais de Recife e da RMR | 2015 | vetorial | https://developers.google.com/earth-engine/datasets/catalog/FAO_GAUL_2015_level2 |
| Open-Meteo Forecast API | temperatura, umidade e sensação térmica ao vivo; previsão horária de 72 h; máximas diárias dos últimos 7 dias (`past_days=7`) | tempo real | grade do modelo (~1–11 km, conforme o modelo escolhido pela API) | https://open-meteo.com/en/docs |
| NASA POWER | séries climáticas na tela NASA | conforme a consulta | 0,5° × 0,625° | https://power.larc.nasa.gov |

**Ano de referência das estatísticas: 2021** (MapBiomas e Landsat). As "Composições Térmicas
Sazonais (2025)" não têm arquivo de origem no repositório e estão marcadas como ilustrativas.

**Os valores do Open-Meteo são de modelo meteorológico, não de estação nem de sensor.**
Os sensores IoT do projeto estão **em implantação**: nenhum número do painel vem deles.

## 2. Processamento no notebook (fonte oficial)

As estatísticas de vegetação × LST vêm do notebook de referência
**Arboris_analise_vegetacao_LST_2021.ipynb**, executado no Google Colab com o Google Earth
Engine em **02/12/2026** (`geradoEm` = 2026-12-02T13:22:43; `data_execucao` do resumo =
2026-12-02T13:21:40). Bibliotecas registradas no resumo: Python 3.13.18, earthengine-api
1.7.39, geemap 0.38.9, numpy 2.4.6, pandas 2.2.3, scipy 1.16.3, libpysal 4.14.1, esda 2.9.0.

Arquivos desta execução no repositório (copiados sem alteração):

| Arquivo | Conteúdo | Uso no app |
|---|---|---|
| `src/data/arboris-colab.json` | células, regressões, Pearson e IC por área; cobertura do município | lido por todas as telas |
| `src/data/arboris-resumo-estatistico-2021.json` | parâmetros, versões, Spearman, I de Moran, nº de cenas | Moran, Spearman e nº de cenas (só se as correlações baterem com o JSON acima) |
| `public/data/arboris_grade_recife_verde_temperatura_2021.csv` | grade de Recife (172 células) | botão "Grade Recife (.CSV)" |
| `public/data/arboris_correlacoes_2021.csv` | correlações de Recife e da RMR | botão "Correlações (.CSV)" |
| `data/arboris_regressao_espacial_2021.csv` | OLS, testes LM, modelo de erro espacial e de defasagem espacial | card de mitigação e nota do modelo espacial |
| `data/notebook_2021/` | grade da RMR, regressões, Moran e lista das cenas Landsat | arquivo de procedência (não lido pelo app) |

O processo de atualização está em [ATUALIZAR_DADOS.md](ATUALIZAR_DADOS.md).

Parâmetros (conferidos no código do notebook e no bloco `parametros` do resumo):

| Parâmetro | Valor |
|---|---|
| Coleção MapBiomas | 11 |
| Ano MapBiomas / Landsat | 2021 / 2021 |
| Satélites | Landsat 8 e 9, Collection 2, Tier 1, Level 2 (**44 cenas** de 2021 sobre a área) |
| Máscara de nuvens (`QA_PIXEL`) | remove pixels com os bits **1 (dilated cloud), 2 (cirrus), 3 (cloud) e 4 (cloud shadow)** ligados |
| Composição anual | mediana de `ST_B10` de todas as cenas mascaradas de 2021 (L8 + L9) |
| Conversão para °C | `LST = ST_B10 × 0,00341802 + 149,0 − 273,15` |
| Máscara de superfície | exclui água (classe MapBiomas 33) e pixels sem classe (0) |
| Classes nativas | 3, 4, 5, 6, 10, 11, 12, 13, 49, 50 |
| Classes de cobertura verde ampla | nativas + 9, 15, 21 |
| Grade | caixa envolvente da área, células de **0,01°** (Recife, ~1,1 km) e **0,02°** (RMR, ~2,2 km); mantidas as células que tocam a área |
| Agregação por célula | média dos pixels de 30 m (`reduceRegions`, `Reducer.mean`, `scale=30`) |
| Fração mínima de pixels válidos | **0,5** (média da máscara de LST na célula) |
| Filtro de plausibilidade | 0 °C ≤ LST ≤ 70 °C |
| Percentual da área | média da máscara de cada indicador sobre a área inteira (30 m) |
| Referência externa | cobertura vegetal de Recife = 25,13% (MapBiomas), parâmetro `REFERENCIA_RECIFE_PCT` |
| I de Moran | KNN com k = 8 vizinhos sobre (lon, lat), pesos padronizados por linha, 999 permutações |
| Arborização urbana | dado ausente: o MapBiomas (30 m) não detecta copas isoladas; nunca é preenchido com zero |

**RMR.** O notebook procura os 14 municípios da RMR (IBGE) no FAO GAUL. Numa execução anterior
(notebook ProjetoArborisAV1i), **Ilha de Itamaracá não foi encontrada** ("13 de 14"). O notebook
de referência foi entregue sem as saídas das células, então não é possível confirmar quantos
municípios entraram nesta execução.

## 3. Estatísticas

Para cada área (Recife, RMR) e indicador (cobertura verde ampla, vegetação nativa), contra a LST
(todas calculadas no notebook):

- **Pearson r, p-valor e regressão linear** (`scipy.stats.linregress`; LST = a × %cobertura + b,
  a em °C por ponto percentual). R² = r².
- **IC 95% de r**: transformação z de Fisher, z = atanh(r) ± 1,96 / √(n − 3).
- **Spearman** (rho, p).
- **I de Moran** da LST e dos resíduos da regressão LST ~ verde ampla. Serve para verificar
  autocorrelação espacial: se for significativo, os p-valores de Pearson e da regressão, que
  supõem independência entre células, ficam otimistas.

No painel:

- **Efeito por +10 p.p. (card de mitigação)**: vem do modelo de erro espacial (ver abaixo):
  "cerca de −0,8 °C de temperatura de superfície a cada +10 p.p. de cobertura verde ampla
  (modelo de erro espacial: −0,76 °C; IC 95%: −0,84 a −0,67)". O OLS (10 × a = −0,83 °C;
  vegetação nativa: −1,07 °C) aparece como referência secundária.
- **Amplitude de LST** = máximo − mínimo da LST entre as células de Recife do JSON.
- Nota fixa abaixo da tabela: "Associação estatística entre cobertura vegetal e temperatura de
  superfície (Landsat), não temperatura do ar. Há autocorrelação espacial nos dados (I de Moran
  dos resíduos = 0,33), o que torna os p-valores otimistas." O valor de Moran é lido do resumo.

Resultados da execução de 02/12/2026:

| Área | Indicador | n | r | R² | IC 95% | Inclinação (°C/p.p.) | Intercepto (°C) | Spearman |
|---|---|---|---|---|---|---|---|---|
| Recife (0,01°) | Cobertura verde ampla | 172 | −0,936 | 0,877 | [−0,953; −0,915] | −0,0832 | 37,94 | −0,870 |
| Recife (0,01°) | Vegetação nativa | 172 | −0,898 | 0,806 | [−0,923; −0,864] | −0,1070 | 37,23 | −0,894 |
| RMR (0,02°) | Cobertura verde ampla | 545 | −0,460 | 0,212 | [−0,524; −0,392] | −0,0402 | 33,88 | −0,400 |
| RMR (0,02°) | Vegetação nativa | 545 | −0,491 | 0,242 | [−0,553; −0,425] | −0,0544 | 33,13 | −0,504 |

| Área | I de Moran da LST | I de Moran dos resíduos (LST ~ verde ampla) | p (999 permutações) |
|---|---|---|---|
| Recife | 0,790 | **0,331** | 0,001 |
| RMR | 0,638 | **0,703** | 0,001 |

Cobertura no município de Recife (2021): vegetação nativa 24,09%, cobertura verde ampla 39,80%,
referência MapBiomas 25,13%. RMR: nativa 24,64%, verde ampla 52,28%.

### Modelo espacial (resultado definitivo do efeito)

Arquivo: [`data/arboris_regressao_espacial_2021.csv`](data/arboris_regressao_espacial_2021.csv),
gerado pelo notebook na execução de 02/12/2026. Para cada área e indicador, ele traz a regressão
OLS, os testes do multiplicador de Lagrange (LM erro e LM defasagem), o **modelo de erro
espacial** (SEM: inclinação, erro-padrão, p, λ, AIC e I de Moran dos resíduos do modelo) e o
modelo de defasagem espacial (SAR: inclinação, p, ρ, AIC).

| Área | Indicador | OLS (°C/p.p.) | SEM (°C/p.p.) | EP (SEM) | λ | AIC OLS → SEM | Moran resíduos SEM (p) | SAR (°C/p.p.), ρ |
|---|---|---|---|---|---|---|---|---|
| Recife | Cobertura verde ampla | −0,0832 | **−0,0757** | 0,0042 | 0,79 | 578,7 → 521,1 | 0,037 (0,119) | −0,0580; 0,36 |
| Recife | Vegetação nativa | −0,1070 | −0,0688 | 0,0050 | 0,90 | 656,4 → 556,7 | −0,005 (0,479) | −0,0595; 0,57 |
| RMR | Cobertura verde ampla | −0,0402 | −0,0474 | 0,0028 | 0,90 | 2428,3 → 1826,8 | −0,013 (0,265) | −0,0231; 0,85 |
| RMR | Vegetação nativa | −0,0544 | −0,0573 | 0,0031 | 0,90 | 2407,5 → 1787,6 | −0,020 (0,212) | −0,0338; 0,85 |

Os testes LM rejeitam a independência em todas as linhas (p < 10⁻⁸). No modelo de erro
espacial, a autocorrelação dos resíduos deixa de ser significativa (p ≥ 0,119).

**Card "Mitigação Linear Estimada"**: o valor vem da linha Recife × cobertura verde ampla do
modelo de erro espacial, conferida contra o JSON (mesmo n e mesma inclinação OLS):

- efeito = 10 × inclinação SEM = **−0,76 °C** a cada +10 p.p. ("cerca de −0,8 °C");
- IC 95% = 10 × (inclinação ± 1,96 × EP) = **−0,84 a −0,67 °C** (−0,840 a −0,674; n = 172).

O IC é o assintótico de Wald, o mesmo do notebook: coeficiente ± 1,96 × erro padrão, com o erro
padrão de `err.std_err[1]` do `ML_Error` (spreg); EP = 0,00423 por p.p. O limite superior −0,674
arredonda para −0,67; o "−0,68" de versões anteriores era arredondamento errado e foi descartado.
O painel calcula o IC a partir do arquivo, sem valor fixo. No texto: "−0,76 °C (IC 95%: −0,84 a −0,67)".

No modelo SAR, o coeficiente não é o efeito marginal: o efeito total depende de ρ (impactos
diretos e indiretos). Por isso ele não é usado no painel.

**Conferência independente** (`scripts/estatisticas_vegetacao_lst.py`, saída em
`data/estatisticas.json`, não usada pelo app). O script recalcula a partir das células do JSON:
r e inclinações batem com o notebook (diferença máxima de 3×10⁻⁵ em r). O I de Moran dos
resíduos recalculado dá 0,324 (Recife) e 0,697 (RMR), contra 0,331 e 0,703 no notebook. A
diferença é esperada: o export arredonda LST e cobertura a 2 casas e as coordenadas a 5 casas,
o que muda resíduos e empates entre vizinhos no KNN. Para o artigo, vale o valor do notebook.

## 4. Temperatura por bairro (estimativa)

O export do notebook não traz nenhum bairro ("bairros com dados reais: 0 de 8"). Por isso
**toda temperatura e toda cobertura por bairro do painel são estimativas**, marcadas com o selo
`estimativa`.

**Temperatura e sensação por bairro (painel ao vivo)**, em `realtime-weather-service.ts`:

```
temp_bairro      = temperature_2m(Open-Meteo, ponto −8,05; −34,90)     + ajuste_temp_c[bairro]
sensacao_bairro  = apparent_temperature(Open-Meteo, mesmo ponto)        + ajuste_sensacao_c[bairro]
umidade_bairro   = relative_humidity_2m(Open-Meteo, mesmo ponto)        + ajuste_umidade_pp[bairro], limitada a 30–95%
```

**Alerta de calor**, em `heat-alert-service.ts`: mesma regra, mas com a previsão horária do
Open-Meteo na coordenada de cada bairro, umidade limitada a 25–100% e sem `ajuste_sensacao_c`.

Os ajustes estão em `config/ajuste_ilha_calor.json` (Santo Amaro: +2,4 °C, +4,2 °C de sensação
e −6 p.p. de umidade; Dois Irmãos: −3,2 °C; etc.). **Não há no repositório a regra nem os pesos
que geraram esses ajustes** (asfalto, cobertura vegetal, distância do mar). São constantes
ilustrativas até a equipe calibrá-las, por exemplo regredindo a anomalia de LST por bairro
contra impermeabilização, verde e distância do mar, e registrar os pesos no próprio JSON.

Exemplo da regra: um valor como "Santo Amaro 30,1 °C" é a temperatura do Open-Meteo no ponto
central naquele momento somada ao ajuste fixo de +2,4 °C. Isso não é uma medição no bairro.

**Cobertura vegetal por bairro** (`zones[].canopy` em `radar-data.ts`): valor fixo sem fonte.
Se o export do notebook trouxer `bairros[id].verdeAmpla` (média ponderada pela área das células
de 0,01° que cruzam o bairro), o app usa esse valor no lugar e retira o selo.
A LST por bairro do notebook **não** substitui a temperatura do ar, porque são grandezas
diferentes.

**Histórico de 7 dias**: máximas diárias do Open-Meteo (`past_days=7`, `forecast_days=0`) na
coordenada do bairro, sem ajuste de ilha de calor. Se a API falhar, nenhum valor é exibido.

## 5. Índice de calor

Implementação: `heatIndexF` / `heatIndexC` em `src/lib/geo-services/heat-index.ts`,
seguindo a NWS/NOAA (https://www.wpc.ncep.noaa.gov/html/heatindex_equation.shtml), com T em °F
e RH em %:

1. Fórmula simples de Steadman: `HI = 0,5 × [T + 61,0 + (T − 68,0) × 1,2 + RH × 0,094]`.
2. Se `(HI + T) / 2 ≥ 80 °F`, usa a regressão de Rothfusz:
   `HI = −42,379 + 2,04901523T + 10,14333127RH − 0,22475541T·RH − 0,00683783T² − 0,05481717RH² + 0,00122874T²·RH + 0,00085282T·RH² − 0,00000199T²·RH²`.
3. Se RH < 13% e 80 ≤ T ≤ 112 °F: subtrai `[(13 − RH)/4] × √{[17 − |T − 95|]/17}`.
4. Se RH > 85% e 80 ≤ T ≤ 87 °F: soma `[(RH − 85)/10] × [(87 − T)/5]`.

Testes: `npm test` (`heat-alert-service.test.ts`). São 18 casos: valores da tabela NOAA, com
tolerância de ±1,3 °F (erro da regressão informado pela NWS), cada ramo da equação e as faixas
de nível.

## 6. Faixas de alerta

Arquivo: `config/niveis_alerta.json`. Índice de calor em °C:

| Nível | Faixa |
|---|---|
| Normal | < 32 |
| Atenção | 32 a < 37 |
| Alerta | 37 a < 41 |
| Perigo | 41 a < 46 |
| Emergência | ≥ 46 |

**Proposta inicial a ser calibrada com dados locais.** Não foi encontrada fonte para estas
faixas, e elas **não** são as da NOAA/NWS (Cuidado 27–32 °C, Cuidado extremo 32–39 °C,
Perigo 39–51 °C, Perigo extremo ≥ 52 °C; https://www.weather.gov/ama/heatindex). O nível do
dia é o da pior hora.

**Mesma regra no painel inicial e no Alerta de Calor** (`src/lib/geo-services/heat-index.ts`):

- Índice de Calor NOAA a partir da temperatura do ar e da umidade do bairro (Open-Meteo mais o
  ajuste fixo de `config/ajuste_ilha_calor.json`, umidade limitada a 25–100%).
- Nível pelas faixas acima.
- Classe A a E do painel: Normal = A (cobertura vegetal ≥ 35%) ou B; Atenção = C; Alerta = D;
  Perigo ou Emergência = E.
- Zonas em criticidade = bairros em nível Alerta ou acima (classe D ou E).
- Alertas do dia gerados pela regra: Alerta = alerta Alto; Perigo ou Emergência = alerta Crítico.
  O número de alertas gerados é igual ao de zonas em criticidade (teste em `heat-index.test.ts`).

A diferença entre os dois módulos é só o momento: o painel inicial classifica a condição atual;
o Alerta de Calor classifica a pior hora prevista de cada dia (72h). A sensação térmica do
Open-Meteo (`apparent_temperature`) é outro índice: aparece no painel apenas como informação e
não entra em nenhuma classificação.

A calibração com dados de saúde (atendimentos por desidratação e insolação) é uma etapa
futura e depende de acesso aos registros da Secretaria de Saúde do Recife.
`calibrateWithHealthData` está pronta, mas não há série real no sistema.

## 7. Meta de cobertura

A meta de 30% de copa usada nas telas de arborização é a da regra 3-30-300:
Konijnendijk, C. C. (2023). *Evidence-based guidelines for greener, healthier, more resilient
neighbourhoods: Introducing the 3–30–300 rule*. Journal of Forestry Research, 34, 821–830.
https://doi.org/10.1007/s11676-022-01523-z

**Não existe uma recomendação oficial da OMS de área verde por habitante ou de percentual de
copa.** O "padrão OMS" foi retirado do painel.

## 8. Limitações conhecidas

1. Os p-valores do OLS são otimistas: há autocorrelação espacial significativa nos resíduos
   (I de Moran = 0,33 em Recife e 0,70 na RMR). Por isso o efeito citado vem do modelo de erro
   espacial, cujos resíduos não têm autocorrelação significativa.
2. LST é temperatura da superfície (satélite, ~10h30 local), não temperatura do ar. Os efeitos
   "°C por p.p. de verde" são de superfície.
3. Composição anual por mediana: mistura estações seca e chuvosa. A nebulosidade de abril a
   julho reduz a amostra nesse período.
4. Correlação espacial não implica causalidade. Células vizinhas são dependentes: confira o
   I de Moran antes de interpretar os p-valores.
5. A grade de 0,01° (Recife) e a de 0,02° (RMR) dão resultados muito diferentes (r = −0,94 contra
   −0,46). O efeito depende da escala (MAUP).
6. Na RMR, Ilha de Itamaracá ficou fora de uma execução anterior (não encontrada no FAO GAUL
   2015). Não é possível confirmar se isso se repetiu na execução de 02/12/2026.
7. FAO GAUL 2015 não é o limite oficial do IBGE.
8. Ajustes por bairro, cobertura por bairro, população exposta (318 mil, +12%, 62%), efeito da
   brisa (−3,4 °C), metas de mudas, tabela municipal da RMR (LST, IVS, prioridade; oculta no
   painel desde os ajustes pós auditoria), séries da
   tela Comparação & Histórico e a série de saúde das UPAs são ilustrativos, sem fonte.
   As pessoas vulneráveis por bairro (ex.: 7.400 em Santo Amaro) não têm cálculo com o Censo
   IBGE 2022: aparecem com selo de dado ilustrativo, fora do boletim e do SMS, e não ordenam os
   bairros. O card com a soma das mudas da RMR foi ocultado; mudas por bairro têm selo e não são
   somadas.
9. Open-Meteo é saída de modelo em grade, não captura a variação dentro dos bairros.

## 9. Unidades de saúde de referência

Arquivo: `config/unidades_saude_referencia.json`. Fonte: base **Rede de atenção à saúde do
Recife**, Secretaria de Saúde do Recife, Dados Abertos Recife
(https://dados.recife.pe.gov.br/dataset/rede-de-atencao-a-saude-no-recife), arquivo atualizado
no portal em 04/03/2026 e consultado em 02/12/2026 (SHA-256 do CSV registrado no arquivo).

Cada unidade citada antes no painel foi procurada pelo nome na base:

| Bairro | Unidades mantidas (nome oficial, bairro da unidade) | Retiradas |
|---|---|---|
| Boa Viagem | UPA Imbiribeira (Imbiribeira); Policlínica do Pina (Pina) | |
| Santo Amaro | Policlínica Prof Waldemar de Oliveira (Santo Amaro) | UPA Olinda/Recife: não existe na base municipal |
| Boa Vista | UPA Torrões (Torrões) | Hospital da Restauração: não consta na base municipal |
| Afogados | Policlínica Agamenon Magalhães (Afogados); UPA Torrões (Torrões) | |
| Imbiribeira | UPA Imbiribeira (Imbiribeira) | |
| Casa Forte | UPA Nova Descoberta (Brejo da Guabiraba) | |
| Dois Irmãos | UPA Caxangá (Iputinga); Policlínica Lessa de Andrade (Madalena) | |
| Ibura | UPA Ibura (Ibura) | complemento "UR-1 / Zumbi do Pacheco" |

Um bairro sem unidade confirmada mostraria "Unidade de referência a confirmar com a Secretaria
de Saúde". **Limite:** a base confirma que a unidade existe, com nome, bairro e endereço, mas não
diz qual unidade é a referência de cada bairro. Esse vínculo continua a confirmar com a
Secretaria de Saúde.
