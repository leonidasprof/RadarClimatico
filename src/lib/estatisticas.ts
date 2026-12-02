/**
 * Fonte única das estatísticas Vegetação × Temperatura de Superfície (LST).
 *
 * Tudo aqui vem de data/estatisticas.json, gerado por
 * scripts/estatisticas_vegetacao_lst.py. Nenhum número estatístico deve ser
 * escrito à mão nos componentes — leia sempre deste módulo.
 */
import estatisticasJson from "../../data/estatisticas.json";
import amostraJson from "../../data/grade_recife_amostra.json";

export type StatusDado = "recalculado" | "pendente_de_validacao" | "ilustrativo" | "dado_ausente";

export type Regressao = {
  inclinacao_c_por_pp: number;
  intercepto_c: number;
  efeito_c_por_10pp: number;
};

export type Correlacao = {
  id: string;
  indicador: string;
  status: StatusDado;
  n: number;
  pearson_r?: number;
  r2?: number;
  p_valor?: number;
  ic95_inf?: number;
  ic95_sup?: number;
  spearman_rho?: number;
  regressao?: Regressao | null;
  moran_residuos?: { I: number; p_permutacao: number } | null;
  motivo?: string;
};

export type AmostraIlustrativa = {
  status: "ilustrativo";
  arquivo: string;
  n: number;
  aviso: string;
  pearson_r: number;
  regressao: Regressao;
  lst_max_c: number;
  lst_max_celula: string;
  lst_min_c: number;
  lst_min_celula: string;
  amplitude_lst_c: number;
};

export type Estatisticas = {
  gerado_em: string;
  status: "recalculado" | "pendente_de_validacao";
  motivo_status?: string;
  anos: { mapbiomas: number; landsat: number };
  base_completa: { arquivo_esperado: string; disponivel: boolean; n_celulas_usadas?: number; amplitude_lst_c?: number };
  correlacoes: Correlacao[];
  amostra_ilustrativa: AmostraIlustrativa;
};

export const ESTATISTICAS = estatisticasJson as unknown as Estatisticas;

export type CelulaAmostra = {
  cell_id: string;
  lat: number;
  lon: number;
  bairro_referencia: string;
  cobertura_verde_ampla_pct: number;
  vegetacao_nativa_pct: number;
  temperatura_superficie_c: number;
  fracao_valida: number;
};

export const AMOSTRA_CELULAS = (amostraJson as { celulas: CelulaAmostra[] }).celulas;

export const CORRELACAO_VERDE = ESTATISTICAS.correlacoes.find((c) => c.id === "cobertura_verde_ampla")!;

/**
 * Regressão usada nos textos de "efeito por +10%". Usa a da base completa quando
 * recalculada; caso contrário, a da amostra ilustrativa (e a interface avisa isso).
 */
export const REGRESSAO_EXIBIDA: { regressao: Regressao; origem: "base_completa" | "amostra_ilustrativa"; n: number } =
  CORRELACAO_VERDE.regressao
    ? { regressao: CORRELACAO_VERDE.regressao, origem: "base_completa", n: CORRELACAO_VERDE.n }
    : {
        regressao: ESTATISTICAS.amostra_ilustrativa.regressao,
        origem: "amostra_ilustrativa",
        n: ESTATISTICAS.amostra_ilustrativa.n,
      };

/** Amplitude de LST (máx − mín) entre células, da base completa quando houver. */
export const AMPLITUDE_LST =
  ESTATISTICAS.status === "recalculado" && ESTATISTICAS.base_completa.amplitude_lst_c != null
    ? { valor: ESTATISTICAS.base_completa.amplitude_lst_c, origem: "base_completa" as const }
    : { valor: ESTATISTICAS.amostra_ilustrativa.amplitude_lst_c, origem: "amostra_ilustrativa" as const };

export const fmtBR = (n: number, casas = 1) => n.toFixed(casas).replace(".", ",");

/** Ex.: "-1,2 °C a cada +10 p.p. de cobertura verde" */
export function textoEfeitoPor10pp(): string {
  return `${fmtBR(REGRESSAO_EXIBIDA.regressao.efeito_c_por_10pp)} °C`;
}
