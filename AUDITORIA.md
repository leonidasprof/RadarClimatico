# Auditoria de números — Radar Climático (Arboris)

Data: 02/12/2026 · Branch `auditoria-numeros` (a partir da tag `mvp-antes-auditoria` = `b42bf64`).
Regra seguida: nenhum valor foi inventado, estimado ou ajustado à mão. Todo número exibido
vem de um arquivo do repositório ou de uma API, tem fonte citada, ou está marcado com um selo
na interface.

**Status:** recalculado · corrigido (passou a ser derivado de arquivo/API) · ilustrativo
(selo na tela) · estimativa (selo na tela) · pendente (selo "pendente de validação") · removido.

## Resumo

| Status | Itens (linhas das tabelas abaixo) |
|---|---|
| Recalculado (lido dos arquivos do notebook de 02/12/2026) | 12 |
| Corrigido (derivado de arquivo/API, ou texto corrigido) | 21 |
| Removido e substituído por leitura do JSON | 2 |
| Ilustrativo (selo na tela, inclui a proposta de faixas) | 9 |
| Estimativa (selo na tela) | 2 |
| Removido | 5 |
| Pendente | 0 |
| **Total** | **51** |

**Dados do notebook:** execução de **02/12/2026** do notebook de referência
`Arboris_analise_vegetacao_LST_2021.ipynb` (arquivos copiados sem alteração; ver
METODOLOGIA.md §2). A conferência independente (`scripts/estatisticas_vegetacao_lst.py`)
reproduz r e inclinações com diferença ≤ 3×10⁻⁵. O I de Moran recalculado fica próximo
(0,324 contra 0,331), por causa do arredondamento do export.

Testes automáticos (`npm test`, 35 casos) garantem que o JSON é o export real, que o resumo é
da mesma execução, que a grade tem o mesmo n da regressão e que os valores fixos antigos
(−0,638; 40,7%; 36,52; 26,85; −2,1 °C; n = 284; 13,2 °C) não voltaram ao código.

## 1. Vegetação × Calor (estatísticas)

| Tela | Valor antigo | Valor novo | Fonte | Status |
|---|---|---|---|---|
| Vegetação × Calor · card Pearson | r = −0,638 | r = −0,936 (`recife.regressao.verdeAmpla.r`) | arboris-colab.json (execução 02/12/2026) | recalculado |
| Vegetação × Calor · card Pearson | R² = 40,7% | R² = 87,7% | arboris-colab.json (execução 02/12/2026) | recalculado |
| Vegetação × Calor · card / tabela | n = 284 | n = 172 | arboris-colab.json (execução 02/12/2026) | recalculado |
| Vegetação × Calor · card / tabela | IC 95% [−0,718; −0,543] | IC 95% [−0,953; −0,915] (Fisher) | arboris-colab.json (execução 02/12/2026) | recalculado |
| Vegetação × Calor · tabela | p "< 0,0001" (fixo 0,00001) | p = 3,5×10⁻⁷⁹ (exibido "< 0,0001") | arboris-colab.json (execução 02/12/2026) | recalculado |
| Vegetação × Calor · tabela | nativa r = −0,584, R² 34,1%, IC [−0,672; −0,481], Spearman −0,562 | r = −0,898, R² 80,6%, IC [−0,923; −0,864] | arboris-colab.json (execução 02/12/2026) | recalculado |
| Vegetação × Calor · tabela | só Recife | + RMR: verde ampla r = −0,460 (n = 545); nativa r = −0,491 | arboris-colab.json (execução 02/12/2026) | recalculado |
| Vegetação × Calor · CSV de correlações | Spearman −0,619 (fixo) | Spearman do notebook: −0,870 (verde ampla), −0,894 (nativa) | arboris-resumo-estatistico-2021.json (02/12/2026) | recalculado |
| Vegetação × Calor · dispersão | equação LST = −0,118 × verde + 36,52 (de 18 células escritas à mão; r dessas 18 = −0,959) | equação do notebook (`slope`, `intercept`; notebook: −0,083) | arboris-colab.json | corrigido |
| Vegetação × Calor · dispersão | 18 pontos "amostra representativa" | todas as células de Recife do export | arboris-colab.json | removido → corrigido |
| Vegetação × Calor · legenda | "−0.11 °C por +1% verde" | `slope` do JSON | arboris-colab.json | corrigido |
| Vegetação × Calor · card Referência | "Calculado Arboris: 26,85% (+1,72 pp)" e nativa 19,41% | `recife.pctVerdeAmpla` / `pctNativa` (última execução, informada pela equipe: 39,80% / 24,09%) | arboris-colab.json | removido → corrigido |
| Vegetação × Calor · card Referência | 25,13% (fixo no componente) | `recife.referenciaPct` | arboris-colab.json (parâmetro do notebook) | corrigido |
| Vegetação × Calor · nota abaixo da tabela | inexistente | "Associação estatística … (I de Moran dos resíduos = 0,33) …"; detalhe: Recife 0,33, RMR 0,70 (KNN k = 8, p = 0,001) | arboris-resumo-estatistico-2021.json (02/12/2026) | recalculado |
| Vegetação × Calor · lista RMR, linha Recife | verde ampla 26,85%, nativa 19,41% | 39,80% e 24,09% (`recife.pctVerdeAmpla` / `pctNativa`) | arboris-colab.json (execução 02/12/2026) | recalculado |
| Vegetação × Calor · fonte da tabela | sem data | "execução de 02/12/2026 · 44 cenas" | arboris-colab.json (execução 02/12/2026) + arboris-resumo-estatistico-2021.json (02/12/2026) | corrigido |
| Vegetação × Calor · nota do modelo espacial | inexistente | inclinação SEM −0,0757 (EP 0,0042), λ = 0,79, Moran dos resíduos do SEM = 0,04 (p = 0,119) | data/arboris_regressao_espacial_2021.csv | recalculado |
| Botão "Grade Recife (.CSV)" | 18 células, arquivo `_2023` | arquivo do notebook sem alteração, `arboris_grade_recife_verde_temperatura_2021.csv` (172 células = n do cálculo) | public/data/ (notebook 02/12/2026) | corrigido |
| Botão "Correlações (.CSV)" | `arboris_correlacoes_2023.csv` gerado no navegador | arquivo do notebook sem alteração, `arboris_correlacoes_2021.csv` | public/data/ (notebook 02/12/2026) | corrigido |
| `calculateSpatialLinearRegression` (n < 2) | retornava −0,11 / 36,8 / r −0,64 fixos | NaN | — | removido |

## 2. Números entre telas

| Tela | Valor antigo | Valor novo | Fonte | Status |
|---|---|---|---|---|
| Vegetação × Calor · "Mitigação Linear Estimada" | −2,1 °C a cada +10% de copas | "cerca de −0,8 °C de temperatura de superfície a cada +10 p.p. de cobertura verde ampla (modelo de erro espacial: −0,76 °C; IC 95%: −0,84 a −0,67)"; OLS −0,83 °C como referência | data/arboris_regressao_espacial_2021.csv (02/12/2026) | recalculado |
| Início · insight "Eficiência arbórea" (métrica) | −2,1 °C a cada +10% de árvores | 10 × `slope` | arboris-colab.json | corrigido |
| Vegetação × Calor · card | "Diferencial máximo medido em campo: 9,3 °C" (amplitude das 18 células) | "amplitude de LST entre células" = máx − mín das células de Recife | arboris-colab.json | corrigido (removido "medido em campo") |
| Início · insight título | "Disparidade de 13,2 °C entre bairros" (sem origem) | "Disparidade de X °C de temperatura de superfície entre células" (mesmo valor do card) | arboris-colab.json | corrigido |
| Início · insight descrição | "copa em Dois Irmãos (64%) arrefece o microclima em 13,2 °C" | descrição da grade Landsat, "temperatura de superfície, não do ar" | — | removido |
| Tour do CLIMA (passo insights) | "cada 10% a mais de copas arrefece o bairro em até 2,1 °C" | texto sem número | — | removido |
| Tour do CLIMA (passo Vegetação) | "cada 10% a mais de copas derruba a temperatura em 0,7 °C"; "25,13% de vegetação na RMR" (é de Recife) | texto sem número | — | removido |
| Vegetação × Calor · selo | "MapBiomas 11 + Landsat 8/9" | "MapBiomas Col. 11 (2021) + Landsat 8/9 (2021)" (ano lido do JSON) | arboris-colab.json | corrigido |
| Vegetação × Calor · "Composições Térmicas Sazonais (2025)" | 34,2 / 30,8 / 29,4 / 33,5 °C e anomalias | mantidos + selo | sem arquivo de origem | ilustrativo |
| Classes nativas (`MAPBIOMAS_REFERENCE`) | incluía a classe 7 | 3, 4, 5, 6, 10, 11, 12, 13, 49, 50 (como no notebook) | notebook | corrigido |

## 3. Dados sem fonte comprovada

| Tela | Valor antigo | Valor novo | Fonte | Status |
|---|---|---|---|---|
| Alerta de Calor · "Calor × saúde no Recife" | "+9 atendimentos por desidratação/insolação a cada +1 °C (r = 0,98)" | texto: calibração com dados de saúde é etapa futura, depende dos registros da Secretaria de Saúde | série de 7 dias fixa em radar-data.ts, sem ano nem fonte | removido |
| Vulnerabilidade Social · "Correlação Epidemiológica" | gráfico de 7 dias (18–24/08) | mantido + selo + "série simulada" | radar-data.ts | ilustrativo |
| Início · "População exposta" | 318 mil ↑ +12% · 62% em alta vulnerabilidade · "Cruzamento Censo IBGE 2022" | mantidos + selo; rodapé "Cálculo com Censo IBGE 2022 pendente" | fixo no código | ilustrativo |
| Início · insight "Sobrecarga humana" | 318 mil pessoas, 13h–16h30, umidade 58% | mantido + selo | fixo no código | ilustrativo |
| Início · insight "Resiliência marítima" | −3,4 °C na faixa costeira | mantido + selo | fixo no código | ilustrativo |
| Vegetação × Calor · "Meta de Mudas na RMR" | 314.300 "para atingir o padrão OMS" | 314.300 = soma de `mudasNecessarias` + "critério não documentado" + selo | arboris-geodata.ts | ilustrativo |
| Vegetação × Calor · "Mudas alvo" e demais valores municipais (verde, LST máx., IVS, prioridade) | 78,5k (Recife) etc. | mantidos + selo | arboris-geodata.ts (não vêm do notebook) | ilustrativo |
| Arborização (Painel Verde, Cobertura Vegetal, mapa) | "padrão/meta OMS (30%)", "0.30 (OMS)" no NDVI | "meta de 30% de copa (regra 3-30-300, Konijnendijk 2023)"; "0.30" | Konijnendijk (2023), J. For. Res. 34:821–830, doi:10.1007/s11676-022-01523-z | corrigido |
| Painel Verde · déficit | "Déficit de 10,2%" (fixo) | 30 − média de cobertura dos bairros | radar-data.ts | corrigido (base é estimativa) |
| Início · "Histórico de temperatura" | 18/06–24/06 = temperatura atual ± deslocamentos fixos; "Variação ↑ 2,3 °C"; "Tendência: Estável" | máximas diárias dos últimos 7 dias completos (Open-Meteo `past_days=7`); variação calculada; "Tendência" → "Mínima" calculada | Open-Meteo | corrigido |
| Comparação & Histórico (séries mensal, anual, diária) | geradas por fórmula a partir da temperatura atual | mantidas + selo | radar-data.ts | ilustrativo |
| Temperaturas por bairro (ex.: Santo Amaro) | "fator biofísico Landsat + MapBiomas" (sem cálculo) | Open-Meteo + ajuste fixo em `config/ajuste_ilha_calor.json`; selo no Índice Térmico por bairro | config/ajuste_ilha_calor.json | estimativa |
| Cobertura por bairro (`canopy`) | valores fixos | `bairros[id].verdeAmpla` do notebook quando houver; senão selo | arboris-colab.json (0 de 8 bairros) | estimativa |
| Início · card "Maior temperatura do dia" | rodapé "Estação Termométrica Urbana" (não há estação) | "Estimativa: Open-Meteo + ajuste do bairro (sem estação)" | — | corrigido |
| Início · legenda do mapa térmico | "Temperatura de superfície (°C)" (o mapa mostra temperatura do ar estimada) | "Temperatura do ar estimada (°C)" | — | corrigido |
| Rodapé / metadados | "Dados reais: …" | "Fontes: Open-Meteo (previsão), Landsat 8/9 e MapBiomas Coleção 11 (2021), NASA POWER" | — | corrigido |

## 4. Alertas, índice de calor e sensores

| Tela | Valor antigo | Valor novo | Fonte | Status |
|---|---|---|---|---|
| Índice de Calor | Steadman + Rothfusz + ajustes | igual (conferido), separado em °F/°C, 18 testes | NWS/NOAA | corrigido (testado) |
| Faixas 32 / 37 / 41 / 46 °C | fixas no código, "baseados na escala NOAA" | `config/niveis_alerta.json` + aviso na tela "proposta inicial a ser calibrada com dados locais" | sem fonte; diferem da NOAA | ilustrativo (proposta) |
| Alerta de Calor · rodapé | "Quando os sensores fixos chegarem…" | "Fonte: previsão Open-Meteo" + selo "sensores em implantação" | — | corrigido |
| Cabeçalho | "On line", "rede de telemetria", "estações meteorológicas" | "On line" + selo "sensores em implantação"; textos citam Open-Meteo | — | corrigido |
| Metadados / tour / pré-carregador do site | "Sensores IoT", "dados em tempo real via IoT", "sensores de rua", "rede 100% On line", "Carregando sensores IoT…" | menções retiradas ou "em implantação" | — | corrigido |

## Código apagado e por quê

- `RECIFE_SPATIAL_GRID` (18 células) e `data/grade_recife_amostra.json`: não correspondem a
  nenhuma execução do notebook e geravam a equação e o "9,3 °C".
- `ARBORIS_STATISTICAL_CORRELATIONS` com valores fixos: substituído pela leitura do JSON.
- Retorno fixo de `calculateSpatialLinearRegression` quando n < 2: números sem origem.
- Uso de `calibrateWithHealthData(weeklyHealthCorrelation)` no Alerta de Calor: a série é
  simulada. A função foi mantida para uso futuro com dados reais.
- `MAPBIOMAS_REFERENCE.anoRecente: 2025`: sem uso e sem base.

## Perguntas que só a equipe pode responder

1. Resolvida (02/12/2026): **IC 95% do modelo de erro espacial.** O notebook usa o IC assintótico
   de Wald, coeficiente ± 1,96 × erro padrão, com o erro padrão de `err.std_err[1]` do `ML_Error`
   (spreg). Para +10 p.p. de cobertura verde ampla em Recife (n = 172): −0,757 °C, EP 0,00423 por
   p.p., IC 95% de −0,840 a −0,674. Texto: "−0,76 °C (IC 95%: −0,84 a −0,67)". O "−0,68" que
   apareceu antes era arredondamento errado e foi descartado.
2. De onde vieram r = −0,638, n = 284 e as 18 células? Foram de uma execução antiga do notebook
   (outro ano ou outra grade)?
3. A máscara `QA_PIXEL` do notebook remove os bits **1, 2, 3 e 4**, e não só os bits 3 e 4. Qual
   versão deve constar no artigo?
4. Resolvida no notebook de referência: os arquivos agora terminam em `_2021`.
5. Ilha de Itamaracá ficou fora da RMR numa execução anterior (não encontrada no FAO GAUL). O
   notebook de 02/12/2026 veio sem as saídas das células: quantos municípios entraram na RMR
   desta vez? Corrigir a grafia ou usar a malha municipal do IBGE?
6. Qual regra e quais pesos (asfalto, verde, distância do mar) devem gerar os ajustes por bairro
   de `config/ajuste_ilha_calor.json`? Há GeoJSON de bairros para o export por bairro
   (`CAMINHO_BAIRROS`)?
7. Há fonte para as faixas 32/37/41/46 °C? Se não, a calibração será feita com quais dados?
8. Há acordo de acesso aos registros de atendimento da Secretaria de Saúde (período, unidades,
   CID)?
9. Qual é a origem de 318 mil expostos, +12%, 62%, −3,4 °C na orla, metas de mudas e IVS
   municipais? Se houver cálculo com o Censo 2022, ele precisa entrar no repositório.
10. As composições sazonais de 2025 foram calculadas? O notebook define os períodos de 2025, mas
    não há arquivo exportado.
11. A referência de 25,13% (MapBiomas para Recife) tem link ou publicação a citar?
12. O notebook de referência pode ser versionado no repositório (por exemplo, em `notebooks/`)
    para que o artigo cite a versão exata do código que gerou os números?
