/**
 * ARBORIS GEODATA — Base de Dados Reais Geoespaciais
 * Fonte: Projeto Arboris (MapBiomas Coleção 11 + Landsat 8/9 + GEE)
 * Recorte: Recife/PE e Região Metropolitana do Recife (RMR - 14 municípios)
 */
import { ESTATISTICAS, AMOSTRA_CELULAS, type StatusDado } from "@/lib/estatisticas";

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
    vegetacaoNativaPct: 19.41,
    coberturaVerdeAmplaPct: 26.85,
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
 * Parâmetros de Referência Oficial do MapBiomas (Coleção 11) para Recife
 */
export const MAPBIOMAS_REFERENCE = {
  anoReferencia: 2021,
  anoRecente: 2025,
  recifeReferenciaPct: 25.13, // Referência oficial MapBiomas divulgada
  recifeNativaCalculadaPct: 19.41,
  recifeVerdeAmplaCalculadaPct: 26.85,
  diferencaPp: 1.72,
  resolucaoEspacialMetros: 30,
  classesNativas: [3, 4, 5, 6, 7, 10, 11, 12, 13, 49, 50],
  classesVerdeAmplo: [3, 4, 5, 6, 7, 10, 11, 12, 13, 49, 50, 9, 15, 21],
  classeUrbana: 24,
  classeAgua: 33,
  projetoGCP: "arboris-511518",
  satelites: ["LANDSAT/LC08/C02/T1_L2", "LANDSAT/LC09/C02/T1_L2"],
  bandaTermica: "ST_B10",
  // Fórmula de Conversão Física do Landsat 8/9 ST_B10 para Celsius
  conversaoFormula: "LST (°C) = (ST_B10 * 0.00341802) + 149.0 - 273.15",
  notaMetodologica:
    "O MapBiomas em 30m de resolução não detecta individualmente árvores de calçadas, praças e quintais (arborização urbana). Essa variável é classificada como Dado Ausente e não é considerada como zero, evitando distorções estatísticas.",
};

/**
 * Correlações Vegetação × LST.
 * AUDITORIA 2026-12: os valores deixaram de ser escritos aqui. Agora vêm de
 * data/estatisticas.json (scripts/estatisticas_vegetacao_lst.py). Enquanto a base
 * completa de células não estiver no repositório, o status é "pendente_de_validacao".
 */
export interface CorrelationMetric {
  indicador: string;
  status: StatusDado;
  nCelulas: number;
  pearsonR: number;
  r2: number;
  pValor: number;
  ic95Inf: number;
  ic95Sup: number;
  spearmanRho: number;
}

export const ARBORIS_STATISTICAL_CORRELATIONS: CorrelationMetric[] = ESTATISTICAS.correlacoes.map((c) => ({
  indicador: c.indicador,
  status: c.status,
  nCelulas: c.n,
  pearsonR: c.pearson_r ?? Number.NaN,
  r2: c.r2 ?? Number.NaN,
  pValor: c.p_valor ?? Number.NaN,
  ic95Inf: c.ic95_inf ?? Number.NaN,
  ic95Sup: c.ic95_sup ?? Number.NaN,
  spearmanRho: c.spearman_rho ?? Number.NaN,
}));

/**
 * Amostra ILUSTRATIVA de 18 células de 1 km² (origem não verificada).
 * AUDITORIA 2026-12: os dados foram movidos para data/grade_recife_amostra.json.
 * Não é a base de 284 células citada na tabela de correlações.
 */
export interface SpatialGridCell {
  cellId: string;
  lat: number;
  lon: number;
  bairroReferencia: string;
  coberturaVerdeAmplaPct: number;
  vegetacaoNativaPct: number;
  temperaturaSuperficieC: number;
  fracaoValida: number;
}

export const RECIFE_SPATIAL_GRID: SpatialGridCell[] = AMOSTRA_CELULAS.map((c) => ({
  cellId: c.cell_id,
  lat: c.lat,
  lon: c.lon,
  bairroReferencia: c.bairro_referencia,
  coberturaVerdeAmplaPct: c.cobertura_verde_ampla_pct,
  vegetacaoNativaPct: c.vegetacao_nativa_pct,
  temperaturaSuperficieC: c.temperatura_superficie_c,
  fracaoValida: c.fracao_valida,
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
