# Metodologia — Radar Climático (Arboris)

Documento de referência para citar os números do painel. Revisado na auditoria de 02/12/2026.
Sempre que um valor não tiver base de cálculo no repositório, a interface mostra um selo
(`dado ilustrativo`, `estimativa`, `pendente de validação`, `proposta inicial` ou
`sensores em implantação`). A lista completa está em [AUDITORIA.md](AUDITORIA.md).

## 1. Fontes de dados

| Fonte | Uso no painel | Ano / período | Resolução | Acesso |
|---|---|---|---|---|
| MapBiomas Brasil, **Coleção 11** (`projects/mapbiomas-public/assets/brazil/lulc/collection11/mapbiomas_brazil_collection11_coverage_v3`, banda `classification_2021`) | cobertura verde ampla e vegetação nativa | 2021 | 30 m | https://brasil.mapbiomas.org |
| Landsat 8 e 9, **Collection 2 Level 2** (`LANDSAT/LC08/C02/T1_L2`, `LANDSAT/LC09/C02/T1_L2`), banda `ST_B10` | temperatura de superfície (LST) | 01/01/2021 a 31/12/2021 (44 cenas na última execução) | 30 m (banda térmica reamostrada) | https://developers.google.com/earth-engine/datasets/catalog/LANDSAT_LC08_C02_T1_L2 |
| FAO GAUL 2015 nível 2 (`FAO/GAUL/2015/level2`) | limites municipais de Recife e da RMR | 2015 | vetorial | https://developers.google.com/earth-engine/datasets/catalog/FAO_GAUL_2015_level2 |
| Open-Meteo Forecast API | temperatura, umidade e sensação térmica ao vivo; previsão horária de 72 h; máximas diárias dos últimos 7 dias (`past_days=7`) | tempo real | grade do modelo (~1–11 km, conforme o modelo escolhido pela API) | https://open-meteo.com/en/docs |
| NASA POWER | séries climáticas na tela NASA | conforme a consulta | 0,5° × 0,625° | https://power.larc.nasa.gov |

**Ano de referência das estatísticas: 2021** (MapBiomas e Landsat). As "Composições Térmicas
Sazonais (2025)" não têm arquivo de origem no repositório e estão marcadas como ilustrativas.

**Os valores do Open-Meteo são de modelo meteorológico, não de estação nem de sensor.**
Os sensores IoT do projeto estão **em implantação**: nenhum número do painel vem deles.

## 2. Processamento no notebook (fonte oficial)

As estatísticas de vegetação × LST vêm do notebook **ProjetoArborisAV1i.ipynb**, executado
no Google Colab com o Google Earth Engine. A célula de exportação grava
`src/data/arboris-colab.json`, que é o único arquivo de estatísticas lido pelo app.
O processo de atualização está em [ATUALIZAR_DADOS.md](ATUALIZAR_DADOS.md).

Parâmetros (conferidos na célula de análise do notebook):

| Parâmetro | Valor |
|---|---|
| Coleção MapBiomas | 11 |
| Ano MapBiomas / Landsat | 2021 / 2021 |
| Satélites | Landsat 8 e 9, Collection 2, Tier 1, Level 2 |
| Máscara de nuvens (`QA_PIXEL`) | remove pixels com os bits **1 (dilated cloud), 2 (cirrus), 3 (cloud) e 4 (cloud shadow)** ligados |
| Composição anual | mediana de `ST_B10` de todas as cenas mascaradas de 2021 (L8 + L9) |
| Conversão para °C | `LST = ST_B10 × 0,00341802 + 149,0 − 273,15` |
| Máscara de superfície | exclui água (classe MapBiomas 33) e pixels sem classe (0) |
| Classes nativas | 3, 4, 5, 6, 10, 11, 12, 13, 49, 50 |
| Classes de cobertura verde ampla | nativas + 9, 15, 21 |
| Classe urbana (só para o mapa) | 24 |
| Grade | caixa envolvente da área, células de **0,01°** (Recife, ~1,1 km) e **0,02°** (RMR, ~2,2 km); mantidas as células que tocam a área |
| Agregação por célula | média dos pixels de 30 m (`reduceRegions`, `Reducer.mean`, `scale=30`) |
| Fração mínima de pixels válidos | **0,5** (média da máscara de LST na célula) |
| Filtro de plausibilidade | 0 °C ≤ LST ≤ 70 °C |
| Percentual da área | média da máscara de cada indicador sobre a área inteira (30 m) |
| Referência externa | cobertura vegetal de Recife = 25,13% (MapBiomas), parâmetro `REFERENCIA_RECIFE_PCT` |
| Arborização urbana | dado ausente: o MapBiomas (30 m) não detecta copas isoladas; nunca é preenchido com zero |

**RMR.** O notebook procura os 14 municípios da RMR (IBGE) no FAO GAUL. Na última execução
registrada, **Ilha de Itamaracá não foi encontrada** ("13 de 14"), então a análise da RMR
cobre 13 municípios.

## 3. Estatísticas

Para cada área (Recife, RMR) e indicador (cobertura verde ampla, vegetação nativa), contra a LST:

- **Pearson r, p-valor e regressão linear** (`scipy.stats.linregress`; LST = a × %cobertura + b,
  a em °C por ponto percentual). R² = r².
- **IC 95% de r**: transformação z de Fisher, z = atanh(r) ± 1,96 / √(n − 3).
- **Efeito por +10 p.p.** exibido no painel = 10 × a (calculado na interface a partir do JSON).
- **Amplitude de LST** exibida = máximo − mínimo da LST entre as células de Recife do JSON.

Complemento, em `scripts/estatisticas_vegetacao_lst.py` (lê as células do JSON do notebook):

- recalcula r, R², IC e regressão e confere com os valores do notebook
  (campo `conferencia_notebook`; diferenças pequenas são esperadas porque o export arredonda
  as células a 2 casas decimais);
- **Spearman** (rho, p);
- **I de Moran dos resíduos** (esda/libpysal), com vizinhança tipo rainha na grade
  (distância ≤ 1,5 × passo), pesos padronizados por linha e 999 permutações. Serve para
  verificar autocorrelação espacial: se for significativo, os p-valores de Pearson e da
  regressão (que supõem independência entre células) ficam otimistas.

Saída: `data/estatisticas.json`. O app só usa esse complemento se `fonte_gerado_em` for igual
ao `geradoEm` do JSON do notebook em uso.

Última execução registrada no notebook (saída da célula, **ainda não presente no repositório**):

| Área | Indicador | n | r | R² | IC 95% | Inclinação |
|---|---|---|---|---|---|---|
| Recife (0,01°) | Cobertura verde ampla | 172 | −0,936 | 0,877 | [−0,953; −0,915] | −0,083 °C/p.p. |
| Recife (0,01°) | Vegetação nativa | 172 | −0,898 | 0,806 | [−0,923; −0,864] | — |
| RMR (0,02°) | Cobertura verde ampla | 545 | −0,460 | 0,212 | [−0,524; −0,392] | −0,040 °C/p.p. |
| RMR (0,02°) | Vegetação nativa | 545 | −0,491 | 0,242 | [−0,553; −0,425] | — |

Estes valores estão aqui só como registro e **não** são lidos pelo app, que mostra "—" até o
arquivo `src/data/arboris-colab.json` real ser copiado do Colab.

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

Implementação: `heatIndexF` / `heatIndexC` em `src/lib/geo-services/heat-alert-service.ts`,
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

1. O `src/data/arboris-colab.json` do repositório é provisório. Até ele ser substituído, as
   estatísticas aparecem como "—".
2. LST é temperatura da superfície (satélite, ~10h30 local), não temperatura do ar. Os efeitos
   "°C por p.p. de verde" são de superfície.
3. Composição anual por mediana: mistura estações seca e chuvosa. A nebulosidade de abril a
   julho reduz a amostra nesse período.
4. Correlação espacial não implica causalidade. Células vizinhas são dependentes: confira o
   I de Moran antes de interpretar os p-valores.
5. A grade de 0,01° (Recife) e a de 0,02° (RMR) dão resultados muito diferentes (r = −0,94 contra
   −0,46). O efeito depende da escala (MAUP).
6. Na RMR, Ilha de Itamaracá ficou fora da análise (não encontrada no FAO GAUL 2015).
7. FAO GAUL 2015 não é o limite oficial do IBGE.
8. Ajustes por bairro, cobertura por bairro, população exposta (318 mil, +12%, 62%), efeito da
   brisa (−3,4 °C), metas de mudas, tabela municipal da RMR (LST, IVS, prioridade), séries da
   tela Comparação & Histórico e a série de saúde das UPAs são ilustrativos, sem fonte.
9. Open-Meteo é saída de modelo em grade, não captura a variação dentro dos bairros.
