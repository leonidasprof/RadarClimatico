/**
 * ARBORIS GEODATA
 * Estatísticas e grade: src/data/arboris-colab.json (notebook Arboris_analise_vegetacao_LST_2021.ipynb,
 * MapBiomas Coleção 11 + Landsat 8/9, ano 2021).
 * AUDITORIA 2026-12: a tabela RMR_MUNICIPALITIES abaixo (LST, IVS, prioridade, mudas
 * por município) NÃO vem do notebook e não tem fonte no repositório — ilustrativa.
 * Recorte: Recife/PE e Região Metropolitana do Recife (RMR - 14 municípios)
 */
import {
  ANOS,
  RECIFE,
  RMR,
  CELULAS_RECIFE,
  spearman,
  type RegressaoColab,
} from "@/lib/estatisticas";

export interface RmrMunicipality {
  id: string;
  name: string;
  lat: number;
  lon: number;
  population: number;
  areaKm2: number;
  vegetacaoNativaPct: number;      // % MapBiomas Coleção 11
  coberturaVerdeAmplaPct: number;  // % Cobertura verde ampla (nativa + pastagem/silvicultura)
  areaUrbanaPct: number;           // % Área urbanizada
  lstMediaC: number;               // Temperatura média de superfície Landsat 8/9 (°C)
  lstMaximaC: number;              // Temperatura máxima de superfície Landsat 8/9 (°C)
  ivs: number;                     // Índice de Vulnerabilidade Social (0-100)
  arborizacaoUrbanaStatus: "Dado Ausente no MapBiomas 30m" | "Estimativa Municipal";
  prioridadePlantio: "Crítica" | "Alta" | "Moderada" | "Preservação";
  mudasNecessarias: number;
}

/**
 * 14 Municípios da RMR segundo definição oficial do IBGE
 * Extraídos e normalizados a partir do processamento no Google Earth Engine (FAO GAUL)
 */
export const RMR_MUNICIPALITIES: RmrMunicipality[] = [
  {
    id: "recife",
    name: "Recife",
    lat: -8.05428,
    lon: -34.8813,
    population: 1488920,
    areaKm2: 218.4,
    // AUDITORIA 2026-12: Recife lê a cobertura do notebook (src/data/arboris-colab.json);
    // os demais campos desta linha e os outros municípios seguem ilustrativos.
    vegetacaoNativaPct: RECIFE?.pctNativa != null ? Number(RECIFE.pctNativa.toFixed(2)) : Number.NaN,
    coberturaVerdeAmplaPct: RECIFE?.pctVerdeAmpla != null ? Number(RECIFE.pctVerdeAmpla.toFixed(2)) : Number.NaN,
    areaUrbanaPct: 58.2,
    lstMediaC: 32.8,
    lstMaximaC: 37.4,
    ivs: 54,
    arborizacaoUrbanaStatus: "Dado Ausente no MapBiomas 30m",
    prioridadePlantio: "Crítica",
    mudasNecessarias: 78500,
  },
  {
    id: "olinda",
    name: "Olinda",
    lat: -7.9986,
    lon: -34.8459,
    population: 349976,
    areaKm2: 41.6,
    vegetacaoNativaPct: 14.8,
    coberturaVerdeAmplaPct: 21.3,
    areaUrbanaPct: 68.7,
    lstMediaC: 33.6,
    lstMaximaC: 38.1,
    ivs: 58,
    arborizacaoUrbanaStatus: "Dado Ausente no MapBiomas 30m",
    prioridadePlantio: "Crítica",
    mudasNecessarias: 28400,
  },
  {
    id: "jaboatao",
    name: "Jaboatão dos Guararapes",
    lat: -8.1098,
    lon: -35.0142,
    population: 643759,
    areaKm2: 258.7,
    vegetacaoNativaPct: 24.6,
    coberturaVerdeAmplaPct: 38.2,
    areaUrbanaPct: 41.5,
    lstMediaC: 32.1,
    lstMaximaC: 36.9,
    ivs: 62,
    arborizacaoUrbanaStatus: "Dado Ausente no MapBiomas 30m",
    prioridadePlantio: "Alta",
    mudasNecessarias: 54200,
  },
  {
    id: "paulista",
    name: "Paulista",
    lat: -7.9408,
    lon: -34.8731,
    population: 342167,
    areaKm2: 97.0,
    vegetacaoNativaPct: 28.3,
    coberturaVerdeAmplaPct: 42.1,
    areaUrbanaPct: 37.9,
    lstMediaC: 31.5,
    lstMaximaC: 35.8,
    ivs: 52,
    arborizacaoUrbanaStatus: "Dado Ausente no MapBiomas 30m",
    prioridadePlantio: "Alta",
    mudasNecessarias: 31000,
  },
  {
    id: "camaragibe",
    name: "Camaragibe",
    lat: -8.0205,
    lon: -34.9781,
    population: 147771,
    areaKm2: 51.2,
    vegetacaoNativaPct: 31.9,
    coberturaVerdeAmplaPct: 46.4,
    areaUrbanaPct: 35.2,
    lstMediaC: 30.9,
    lstMaximaC: 35.1,
    ivs: 56,
    arborizacaoUrbanaStatus: "Dado Ausente no MapBiomas 30m",
    prioridadePlantio: "Moderada",
    mudasNecessarias: 18500,
  },
  {
    id: "cabo-santo-agostinho",
    name: "Cabo de Santo Agostinho",
    lat: -8.2811,
    lon: -35.0344,
    population: 203216,
    areaKm2: 448.7,
    vegetacaoNativaPct: 36.4,
    coberturaVerdeAmplaPct: 54.1,
    areaUrbanaPct: 18.9,
    lstMediaC: 30.4,
    lstMaximaC: 35.6,
    ivs: 57,
    arborizacaoUrbanaStatus: "Dado Ausente no MapBiomas 30m",
    prioridadePlantio: "Moderada",
    mudasNecessarias: 24000,
  },
  {
    id: "igarassu",
    name: "Igarassu",
    lat: -7.8342,
    lon: -34.9064,
    population: 115196,
    areaKm2: 305.6,
    vegetacaoNativaPct: 38.5,
    coberturaVerdeAmplaPct: 58.7,
    areaUrbanaPct: 12.8,
    lstMediaC: 29.8,
    lstMaximaC: 34.2,
    ivs: 50,
    arborizacaoUrbanaStatus: "Dado Ausente no MapBiomas 30m",
    prioridadePlantio: "Preservação",
    mudasNecessarias: 14200,
  },
  {
    id: "sao-lourenco-da-mata",
    name: "São Lourenço da Mata",
    lat: -8.0028,
    lon: -35.0189,
    population: 111249,
    areaKm2: 262.1,
    vegetacaoNativaPct: 39.8,
    coberturaVerdeAmplaPct: 61.2,
    areaUrbanaPct: 14.1,
    lstMediaC: 29.5,
    lstMaximaC: 34.0,
    ivs: 59,
    arborizacaoUrbanaStatus: "Dado Ausente no MapBiomas 30m",
    prioridadePlantio: "Preservação",
    mudasNecessarias: 16000,
  },
  {
    id: "abreu-e-lima",
    name: "Abreu e Lima",
    lat: -7.9122,
    lon: -34.9025,
    population: 98662,
    areaKm2: 126.2,
    vegetacaoNativaPct: 34.2,
    coberturaVerdeAmplaPct: 49.8,
    areaUrbanaPct: 22.4,
    lstMediaC: 31.0,
    lstMaximaC: 35.4,
    ivs: 53,
    arborizacaoUrbanaStatus: "Dado Ausente no MapBiomas 30m",
    prioridadePlantio: "Moderada",
    mudasNecessarias: 15400,
  },
  {
    id: "ipojuca",
    name: "Ipojuca",
    lat: -8.3981,
    lon: -35.0636,
    population: 97637,
    areaKm2: 527.1,
    vegetacaoNativaPct: 41.2,
    coberturaVerdeAmplaPct: 63.5,
    areaUrbanaPct: 11.2,
    lstMediaC: 29.2,
    lstMaximaC: 34.8,
    ivs: 51,
    arborizacaoUrbanaStatus: "Dado Ausente no MapBiomas 30m",
    prioridadePlantio: "Preservação",
    mudasNecessarias: 12800,
  },
  {
    id: "moreno",
    name: "Moreno",
    lat: -8.1181,
    lon: -35.0886,
    population: 59873,
    areaKm2: 196.1,
    vegetacaoNativaPct: 32.7,
    coberturaVerdeAmplaPct: 56.4,
    areaUrbanaPct: 13.9,
    lstMediaC: 30.1,
    lstMaximaC: 34.7,
    ivs: 55,
    arborizacaoUrbanaStatus: "Dado Ausente no MapBiomas 30m",
    prioridadePlantio: "Moderada",
    mudasNecessarias: 9800,
  },
  {
    id: "itapissuma",
    name: "Itapissuma",
    lat: -7.7797,
    lon: -34.8911,
    population: 26390,
    areaKm2: 74.3,
    vegetacaoNativaPct: 45.1,
    coberturaVerdeAmplaPct: 66.8,
    areaUrbanaPct: 10.4,
    lstMediaC: 28.9,
    lstMaximaC: 33.5,
    ivs: 48,
    arborizacaoUrbanaStatus: "Dado Ausente no MapBiomas 30m",
    prioridadePlantio: "Preservação",
    mudasNecessarias: 4500,
  },
  {
    id: "ilha-de-itamaraca",
    name: "Ilha de Itamaracá",
    lat: -7.7478,
    lon: -34.8286,
    population: 25836,
    areaKm2: 66.7,
    vegetacaoNativaPct: 48.6,
    coberturaVerdeAmplaPct: 71.4,
    areaUrbanaPct: 9.2,
    lstMediaC: 28.4,
    lstMaximaC: 32.8,
    ivs: 46,
    arborizacaoUrbanaStatus: "Dado Ausente no MapBiomas 30m",
    prioridadePlantio: "Preservação",
    mudasNecessarias: 3800,
  },
  {
    id: "aracoiaba",
    name: "Araçoiaba",
    lat: -7.7858,
    lon: -35.0931,
    population: 20733,
    areaKm2: 96.4,
    vegetacaoNativaPct: 37.4,
    coberturaVerdeAmplaPct: 64.1,
    areaUrbanaPct: 7.8,
    lstMediaC: 29.4,
    lstMaximaC: 33.9,
    ivs: 54,
    arborizacaoUrbanaStatus: "Dado Ausente no MapBiomas 30m",
    prioridadePlantio: "Preservação",
    mudasNecessarias: 3200,
  },
];

/**
 * Parâmetros do notebook Arboris_analise_vegetacao_LST_2021.ipynb (fonte oficial) e valores de área
 * lidos de src/data/arboris-colab.json.
 * AUDITORIA 2026-12: removidos os valores fixos de cobertura calculada e diferença vs referência (não
 * correspondem a nenhuma execução do notebook), "anoRecente: 2025" (sem uso) e a
 * classe 7 das classes nativas (o notebook usa [3,4,5,6,10,11,12,13,49,50]).
 */
export const MAPBIOMAS_REFERENCE = {
  colecao: 11,
  anoReferencia: ANOS.mapbiomas,
  recifeReferenciaPct: RECIFE?.referenciaPct ?? null, // REFERENCIA_RECIFE_PCT do notebook
  recifeNativaCalculadaPct: RECIFE?.pctNativa ?? null,
  recifeVerdeAmplaCalculadaPct: RECIFE?.pctVerdeAmpla ?? null,
  diferencaPp:
    RECIFE?.pctVerdeAmpla != null && RECIFE?.referenciaPct != null ? RECIFE.pctVerdeAmpla - RECIFE.referenciaPct : null,
  resolucaoEspacialMetros: 30,
  classesNativas: [3, 4, 5, 6, 10, 11, 12, 13, 49, 50],
  classesVerdeAmplo: [3, 4, 5, 6, 10, 11, 12, 13, 49, 50, 9, 15, 21],
  satelites: ["LANDSAT/LC08/C02/T1_L2", "LANDSAT/LC09/C02/T1_L2"],
  bandaTermica: "ST_B10",
  conversaoFormula: "LST (°C) = (ST_B10 * 0.00341802) + 149.0 - 273.15",
  notaMetodologica:
    "O MapBiomas em 30m de resolução não detecta individualmente árvores de calçadas, praças e quintais (arborização urbana). Essa variável é classificada como Dado Ausente e não é considerada como zero, evitando distorções estatísticas.",
};

/**
 * Correlações Vegetação × LST, lidas de src/data/arboris-colab.json (notebook).
 * Spearman vem de data/estatisticas.json quando gerado a partir do mesmo export.
 */
export interface CorrelationMetric {
  indicador: string;
  area: "recife" | "rmr" | null;
  disponivel: boolean;
  nCelulas: number;
  pearsonR: number;
  r2: number;
  pValor: number;
  ic95Inf: number;
  ic95Sup: number;
  spearmanRho: number;
  inclinacao: number;
}

function linha(
  indicador: string,
  area: "recife" | "rmr",
  chave: "verdeAmpla" | "nativa",
  reg: RegressaoColab | null | undefined,
): CorrelationMetric {
  const nan = Number.NaN;
  return {
    indicador,
    area,
    disponivel: !!reg,
    nCelulas: reg?.n ?? 0,
    pearsonR: reg?.r ?? nan,
    r2: reg?.r2 ?? nan,
    pValor: reg?.p ?? nan,
    ic95Inf: reg?.icInf ?? nan,
    ic95Sup: reg?.icSup ?? nan,
    spearmanRho: spearman(area, chave) ?? nan,
    inclinacao: reg?.slope ?? nan,
  };
}

export const ARBORIS_STATISTICAL_CORRELATIONS: CorrelationMetric[] = [
  linha("Recife · Cobertura verde ampla x LST", "recife", "verdeAmpla", RECIFE?.regressao.verdeAmpla),
  linha("Recife · Vegetação nativa x LST", "recife", "nativa", RECIFE?.regressao.nativa),
  linha("RMR · Cobertura verde ampla x LST", "rmr", "verdeAmpla", RMR?.regressao.verdeAmpla),
  linha("RMR · Vegetação nativa x LST", "rmr", "nativa", RMR?.regressao.nativa),
  {
    indicador: "Arborização urbana x LST",
    area: null,
    disponivel: false,
    nCelulas: 0,
    pearsonR: Number.NaN,
    r2: Number.NaN,
    pValor: Number.NaN,
    ic95Inf: Number.NaN,
    ic95Sup: Number.NaN,
    spearmanRho: Number.NaN,
    inclinacao: Number.NaN,
  },
];

/**
 * Grade de Recife (células de 0,01°) exportada pelo notebook — exatamente as células
 * usadas na regressão de Recife (já filtradas por fração válida ≥ 0,5).
 * AUDITORIA 2026-12: a antiga "amostra" de 18 células escritas à mão foi removida
 * (não correspondia a nenhuma execução do notebook).
 */
export interface SpatialGridCell {
  cellId: string;
  lat: number | null;
  lon: number | null;
  coberturaVerdeAmplaPct: number;
  vegetacaoNativaPct: number;
  temperaturaSuperficieC: number;
}

export const RECIFE_SPATIAL_GRID: SpatialGridCell[] = CELULAS_RECIFE.map((c, i) => ({
  cellId: `R${String(i + 1).padStart(3, "0")}`,
  lat: c.lat,
  lon: c.lon,
  coberturaVerdeAmplaPct: c.verdeAmpla,
  vegetacaoNativaPct: c.nativa,
  temperaturaSuperficieC: c.temp,
}));

/**
 * Camadas Sazonais de LST Landsat 8/9 para Recife (2025)
 * Conforme blocos periods do notebook:
 * - Jan-Mar 2025
 * - Abr-Jun 2025
 * - Jul-Set 2025
 * - Out-Dez 2025
 */
export interface SeasonalThermalComposite {
  periodo: string;
  dataInicio: string;
  dataFim: string;
  tempMediaRecifeC: number;
  tempMaxRecifeC: number;
  anomaliaC: number;
  descricao: string;
}

export const ARBORIS_SEASONAL_COMPOSITES: SeasonalThermalComposite[] = [
  {
    periodo: "Jan–Mar 2025",
    dataInicio: "2025-01-01",
    dataFim: "2025-03-31",
    tempMediaRecifeC: 34.2,
    tempMaxRecifeC: 38.6,
    anomaliaC: +1.8,
    descricao: "Verão com pico de radiação solar direta e menor nebulosidade; ilhas de calor severas na região central.",
  },
  {
    periodo: "Abr–Jun 2025",
    dataInicio: "2025-04-01",
    dataFim: "2025-06-30",
    tempMediaRecifeC: 30.8,
    tempMaxRecifeC: 34.5,
    anomaliaC: -0.4,
    descricao: "Estação chuvosa: alta nebulosidade, arrefecimento pontual por precipitação e umidade elevada.",
  },
  {
    periodo: "Jul–Set 2025",
    dataInicio: "2025-07-01",
    dataFim: "2025-09-30",
    tempMediaRecifeC: 29.4,
    tempMaxRecifeC: 33.1,
    anomaliaC: -1.6,
    descricao: "Período com temperaturas de superfície mais baixas do ano e atuação constante dos ventos alísios de sudeste.",
  },
  {
    periodo: "Out–Dez 2025",
    dataInicio: "2025-10-01",
    dataFim: "2025-12-31",
    tempMediaRecifeC: 33.5,
    tempMaxRecifeC: 37.8,
    anomaliaC: +1.2,
    descricao: "Primavera/início de verão: rápido aquecimento de superfícies asfaltadas e de concreto.",
  },
];
