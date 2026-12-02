/**
 * Fonte única das estatísticas Vegetação × Temperatura de Superfície (LST).
 *
 * Fonte oficial: src/data/arboris-colab.json, gerado pela célula de exportação do
 * notebook ProjetoArborisAV1i.ipynb (ver ATUALIZAR_DADOS.md). Complemento opcional:
 * data/estatisticas.json (Spearman e I de Moran), gerado por
 * scripts/estatisticas_vegetacao_lst.py a partir do mesmo arquivo.
 *
 * Nenhum número estatístico deve ser escrito à mão nos componentes.
 * Enquanto o arquivo do notebook for o provisório (disponivel = false), os valores
 * aparecem como "—" com o selo "pendente de validação".
 */
import colabJson from "../data/arboris-colab.json";
import complementoJson from "../../data/estatisticas.json";

export type RegressaoColab = {
  slope: number;
  intercept: number;
  r: number;
  r2: number;
  p: number;
  n: number;
  icInf: number;
  icSup: number;
  xMin: number;
  xMax: number;
};

export type CelulaColab = {
  lon: number | null;
  lat: number | null;
  nativa: number;
  verdeAmpla: number;
  temp: number;
};

export type AreaColab = {
  nome: string;
  pctNativa: number | null;
  pctVerdeAmpla: number | null;
  referenciaPct: number | null;
  celulas: CelulaColab[];
  regressao: { verdeAmpla: RegressaoColab | null; nativa: RegressaoColab | null };
};

export type BairroColab = { temp: number; verdeAmpla: number; nativa: number; nCelulas: number; areaKm2: number };

export type ArboriscColab = {
  disponivel: boolean;
  geradoEm: string | null;
  fonte: string;
  anoMapbiomas: number;
  anoLandsat: number;
  recife: AreaColab | null;
  rmr: AreaColab | null;
  bairros: Record<string, BairroColab>;
  clima: { mes: string; t2m: number }[] | null;
};

export const COLAB = colabJson as unknown as ArboriscColab;
export const DADOS_DISPONIVEIS = COLAB.disponivel === true && COLAB.recife != null;
export const ANOS = { mapbiomas: COLAB.anoMapbiomas, landsat: COLAB.anoLandsat };

export const RECIFE = COLAB.recife;
export const RMR = COLAB.rmr;
export const REG_VERDE_RECIFE = RECIFE?.regressao.verdeAmpla ?? null;
export const CELULAS_RECIFE: CelulaColab[] = RECIFE?.celulas ?? [];

/** Amplitude (máx − mín) da temperatura de superfície entre as células de Recife. */
export const AMPLITUDE_LST_RECIFE: number | null = (() => {
  if (CELULAS_RECIFE.length < 2) return null;
  const t = CELULAS_RECIFE.map((c) => c.temp);
  return Math.max(...t) - Math.min(...t);
})();

/** Bairros do app com média real vinda do notebook (export por bairro). */
export const BAIRROS_REAIS = COLAB.bairros ?? {};
export const N_BAIRROS_REAIS = Object.keys(BAIRROS_REAIS).length;

// --- Complemento (Spearman / Moran), válido só se gerado a partir do mesmo export ---
type ComplementoIndicador = {
  n: number;
  spearman_rho?: number;
  spearman_p?: number;
  moran_residuos?: { calculado: boolean; I?: number; p_permutacao?: number };
  conferencia_notebook?: { confere: boolean };
};
type Complemento = {
  status: string;
  fonte_gerado_em: string | null;
  areas: Record<string, Record<string, ComplementoIndicador>>;
};
const COMPLEMENTO = complementoJson as unknown as Complemento;
export const COMPLEMENTO_VALIDO =
  DADOS_DISPONIVEIS && COMPLEMENTO.status === "calculado" && COMPLEMENTO.fonte_gerado_em === COLAB.geradoEm;

export function complemento(area: "recife" | "rmr", indicador: "verdeAmpla" | "nativa"): ComplementoIndicador | null {
  return COMPLEMENTO_VALIDO ? (COMPLEMENTO.areas[area]?.[indicador] ?? null) : null;
}

// --- Formatação ---
export const fmtBR = (n: number | null | undefined, casas = 1) =>
  n == null || !Number.isFinite(n) ? "—" : n.toFixed(casas).replace(".", ",");

/** Efeito da regressão em °C para +10 pontos percentuais de cobertura (ex.: "-0,8 °C"). */
export function efeitoPor10pp(reg: RegressaoColab | null = REG_VERDE_RECIFE): string {
  return reg ? `${fmtBR(reg.slope * 10)} °C` : "— °C";
}

export const AVISO_SEM_DADOS =
  "Aguardando o arquivo exportado pelo notebook (src/data/arboris-colab.json). O arquivo atual é provisório e não contém dados.";
