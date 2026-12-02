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
| Corrigido (derivado de arquivo/API, ou texto corrigido) | 21 |
| Removido e substituído por leitura do JSON | 2 |
| Pendente (aguarda o JSON do notebook) | 9 |
| Ilustrativo (selo na tela, inclui a proposta de faixas) | 9 |
| Estimativa (selo na tela) | 2 |
| Removido | 5 |
| Recalculado | 0 (não há base de dados no repositório) |
| **Total** | **48** |

**Bloqueio principal:** `src/data/arboris-colab.json` (export oficial do notebook) **não existe
no repositório**. Foi criado um arquivo provisório (`"disponivel": false`, sem números). É
preciso **rodar de novo a célula de exportação no Colab e substituir o arquivo** (ver
ATUALIZAR_DADOS.md). Assim que o arquivo for copiado, os itens "pendente" passam a mostrar os
valores do notebook sem nenhuma mudança de código.

## 1. Vegetação × Calor (estatísticas)

| Tela | Valor antigo | Valor novo | Fonte | Status |
|---|---|---|---|---|
| Vegetação × Calor · card Pearson | r = −0,638 | `recife.regressao.verdeAmpla.r` (notebook: −0,936) | arboris-colab.json | pendente |
| Vegetação × Calor · card Pearson | R² = 40,7% | `…r2` (notebook: 87,7%) | arboris-colab.json | pendente |
| Vegetação × Calor · card / tabela | n = 284 | `…n` (notebook: 172) | arboris-colab.json | pendente |
| Vegetação × Calor · card / tabela | IC 95% [−0,718; −0,543] | `…icInf/icSup` (notebook: [−0,953; −0,915]) | arboris-colab.json | pendente |
| Vegetação × Calor · tabela | p "< 0,0001" (fixo 0,00001) | `…p` | arboris-colab.json | pendente |
| Vegetação × Calor · tabela | nativa r = −0,584, R² 34,1%, IC [−0,672; −0,481], Spearman −0,562 | `recife.regressao.nativa` (notebook: r = −0,898) | arboris-colab.json | pendente |
| Vegetação × Calor · tabela | só Recife | + linhas RMR (notebook: r = −0,460, n = 545) | arboris-colab.json | pendente |
| Vegetação × Calor · tabela | Spearman −0,619 (fixo) | Spearman do script, só se gerado do mesmo export | data/estatisticas.json | pendente |
| Vegetação × Calor · dispersão | equação LST = −0,118 × verde + 36,52 (de 18 células escritas à mão; r dessas 18 = −0,959) | equação do notebook (`slope`, `intercept`; notebook: −0,083) | arboris-colab.json | corrigido |
| Vegetação × Calor · dispersão | 18 pontos "amostra representativa" | todas as células de Recife do export | arboris-colab.json | removido → corrigido |
| Vegetação × Calor · legenda | "−0.11 °C por +1% verde" | `slope` do JSON | arboris-colab.json | corrigido |
| Vegetação × Calor · card Referência | "Calculado Arboris: 26,85% (+1,72 pp)" e nativa 19,41% | `recife.pctVerdeAmpla` / `pctNativa` (última execução, informada pela equipe: 39,80% / 24,09%) | arboris-colab.json | removido → corrigido |
| Vegetação × Calor · card Referência | 25,13% (fixo no componente) | `recife.referenciaPct` | arboris-colab.json (parâmetro do notebook) | corrigido |
| Vegetação × Calor · I de Moran | inexistente | resíduos, vizinhança rainha | scripts/estatisticas_vegetacao_lst.py | pendente |
| Botão "Grade Recife (.CSV)" | 18 células, arquivo `_2023` | exatamente as células do cálculo, `arboris_grade_recife_2021.csv` | arboris-colab.json | corrigido |
| Botão "Correlações (.CSV)" | `arboris_correlacoes_2023.csv` | `arboris_correlacoes_2021.csv`, + RMR e inclinação | arboris-colab.json | corrigido |
| `calculateSpatialLinearRegression` (n < 2) | retornava −0,11 / 36,8 / r −0,64 fixos | NaN | — | removido |

## 2. Números entre telas

| Tela | Valor antigo | Valor novo | Fonte | Status |
|---|---|---|---|---|
| Vegetação × Calor · "Mitigação Linear Estimada" | −2,1 °C a cada +10% de copas | 10 × `slope` (notebook: −0,8 °C a cada +10 p.p.), "de temperatura de superfície" | arboris-colab.json | corrigido |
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

1. **Onde está o `arboris-colab.json` da última execução?** O notebook registra a exportação
   (59 KB, Recife 172 células, RMR 545), mas o arquivo não está no repositório nem no computador
   usado nesta auditoria. É preciso rodar a célula de exportação de novo e copiar o arquivo.
2. De onde vieram r = −0,638, n = 284 e as 18 células? Foram de uma execução antiga do notebook
   (outro ano ou outra grade)?
3. A máscara `QA_PIXEL` do notebook remove os bits **1, 2, 3 e 4**, e não só os bits 3 e 4. Qual
   versão deve constar no artigo?
4. O notebook ainda grava os CSVs de Recife como `arboris_grade_verde_temperatura_2023.csv` e
   `arboris_correlacoes_2023.csv` (e uma célula antiga usa `ANO = 2023`). Corrigir os nomes no
   notebook para `_2021`?
5. Ilha de Itamaracá ficou fora da RMR (não encontrada no FAO GAUL). Corrigir a grafia ou usar
   a malha municipal do IBGE?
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
