/**
 * Fonte única das estatísticas Vegetação × Temperatura de Superfície (LST).
 *
 * Fonte oficial: src/data/arboris-colab.json, gerado pela célula de exportação do
 * notebook de referência (Arboris_analise_vegetacao_LST_2021.ipynb; ver ATUALIZAR_DADOS.md),
 * e src/data/arboris-resumo-estatistico-2021.json (Spearman, I de Moran, cenas), da mesma
 * execução. scripts/estatisticas_vegetacao_lst.py faz a conferência independente
 * (data/estatisticas.json), que a interface não usa.
 *
 * Nenhum número estatístico deve ser escrito à mão nos componentes.
 * Enquanto o arquivo do notebook for o provisório (disponivel = false), os valores
 * aparecem como "—" com o selo "pendente de validação".
 */
import colabJson from "../data/arboris-colab.json";
import resumoJson from "../data/arboris-resumo-estatistico-2021.json";
import regressaoEspacialCsv from "../../data/arboris_regressao_espacial_2021.csv?raw";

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

// --- Resumo estatístico do notebook (Spearman, I de Moran, cenas, versões) ---
// src/data/arboris-resumo-estatistico-2021.json = arboris_resumo_estatistico_2021.json
// exportado pelo mesmo notebook. Só é usado se as correlações dele baterem com as do
// arboris-colab.json (mesma execução).
type ResumoNotebook = {
  versoes: Record<string, string>;
  parametros: Record<string, unknown>;
  correlacoes: { area: string; indicador: string; n_celulas: number; pearson_r: number | null }[];
  regressoes: { area: string; indicador: string; spearman_rho: number; spearman_p: number }[];
  moran: { area: string; variavel: string; moran_I: number; p_permutacao: number; k_vizinhos: number }[];
  n_cenas_landsat: Record<string, number>;
};
export const RESUMO = resumoJson as unknown as ResumoNotebook;

const NOME_AREA = { recife: "Recife", rmr: "Região Metropolitana do Recife (RMR)" } as const;
const NOME_IND = { verdeAmpla: "Cobertura verde ampla", nativa: "Vegetação nativa" } as const;

/** true se o resumo é da mesma execução do arboris-colab.json (r iguais até 1e-4). */
export const RESUMO_CONFERE: boolean = (() => {
  if (!DADOS_DISPONIVEIS) return false;
  const pares: [AreaColab | null, "recife" | "rmr"][] = [
    [RECIFE, "recife"],
    [RMR, "rmr"],
  ];
  for (const [area, chave] of pares) {
    for (const ind of ["verdeAmpla", "nativa"] as const) {
      const r = area?.regressao[ind]?.r;
      const linha = RESUMO.correlacoes.find(
        (c) => c.area === NOME_AREA[chave] && c.indicador === `${NOME_IND[ind]} x temperatura`,
      );
      if (r == null || linha?.pearson_r == null || Math.abs(r - linha.pearson_r) > 1e-4) return false;
    }
  }
  return true;
})();

/** I de Moran dos resíduos (LST ~ verde ampla) calculado no notebook. */
export function moranResiduos(area: "recife" | "rmr"): { I: number; p: number; k: number } | null {
  if (!RESUMO_CONFERE) return null;
  const m = RESUMO.moran.find((x) => x.area === NOME_AREA[area] && x.variavel.startsWith("Res"));
  return m ? { I: m.moran_I, p: m.p_permutacao, k: m.k_vizinhos } : null;
}

/** Spearman calculado no notebook. */
export function spearman(area: "recife" | "rmr", ind: "verdeAmpla" | "nativa"): number | null {
  if (!RESUMO_CONFERE) return null;
  return RESUMO.regressoes.find((x) => x.area === NOME_AREA[area] && x.indicador === NOME_IND[ind])?.spearman_rho ?? null;
}

export const N_CENAS_LANDSAT: number | null = RESUMO_CONFERE ? (RESUMO.n_cenas_landsat["Recife"] ?? null) : null;
export const DATA_EXECUCAO_NOTEBOOK: string | null = COLAB.geradoEm;

// --- Regressão espacial do notebook (resultado definitivo do efeito) ---
// data/arboris_regressao_espacial_2021.csv, gerado pelo notebook na mesma execução:
// OLS, testes LM, modelo de erro espacial (SEM) e de defasagem espacial (SAR).
// Só é usado se n e a inclinação OLS baterem com o arboris-colab.json.
export type RegressaoEspacial = {
  area: string;
  indicador: string;
  n: number;
  olsInclinacao: number;
  erroInclinacao: number;
  erroEP: number;
  erroP: number;
  erroLambda: number;
  erroMoranResiduos: number;
  erroMoranP: number;
  lagInclinacao: number;
  lagRho: number;
};

function lerRegressaoEspacial(csv: string): RegressaoEspacial[] {
  const linhas = csv.replace(/^\uFEFF/, "").trim().split(/\r?\n/);
  const cab = linhas[0]!.split(",");
  return linhas.slice(1).map((l) => {
    const v = l.split(",");
    const col = (nome: string) => v[cab.indexOf(nome)] ?? "";
    const num = (nome: string) => Number(col(nome));
    return {
      area: col("area"),
      indicador: col("indicador"),
      n: num("n_celulas"),
      olsInclinacao: num("ols_inclinacao"),
      erroInclinacao: num("erro_inclinacao"),
      erroEP: num("erro_ep"),
      erroP: num("erro_p"),
      erroLambda: num("erro_lambda"),
      erroMoranResiduos: num("erro_moran_residuos"),
      erroMoranP: num("erro_moran_p"),
      lagInclinacao: num("lag_inclinacao"),
      lagRho: num("lag_rho"),
    };
  });
}

export const REGRESSOES_ESPACIAIS = lerRegressaoEspacial(regressaoEspacialCsv);

/** Modelo de erro espacial — Recife, cobertura verde ampla (conferido contra o JSON). */
export const MODELO_ESPACIAL_RECIFE_VERDE: (RegressaoEspacial & { efeito10pp: number; ic10pp: [number, number] }) | null =
  (() => {
    const m = REGRESSOES_ESPACIAIS.find((x) => x.area === "Recife" && x.indicador === "Cobertura verde ampla");
    const ols = REG_VERDE_RECIFE;
    if (!m || !ols || m.n !== ols.n || Math.abs(m.olsInclinacao - ols.slope) > 1e-6) return null;
    // IC 95% normal assintótico do coeficiente (± 1,96 × erro-padrão), multiplicado por 10 p.p.
    return {
      ...m,
      efeito10pp: m.erroInclinacao * 10,
      ic10pp: [(m.erroInclinacao - 1.96 * m.erroEP) * 10, (m.erroInclinacao + 1.96 * m.erroEP) * 10],
    };
  })();

// --- Formatação ---
export const fmtBR = (n: number | null | undefined, casas = 1) =>
  n == null || !Number.isFinite(n) ? "—" : n.toFixed(casas).replace(".", ",");

/** Efeito da regressão em °C para +10 pontos percentuais de cobertura (ex.: "-0,8 °C"). */
export function efeitoPor10pp(reg: RegressaoColab | null = REG_VERDE_RECIFE): string {
  return reg ? `${fmtBR(reg.slope * 10)} °C` : "— °C";
}

/** Ex.: "-0,8 °C de temperatura de superfície a cada +10 p.p. de cobertura verde ampla" (OLS). */
export function textoMitigacao(ind: "verdeAmpla" | "nativa" = "verdeAmpla", area: AreaColab | null = RECIFE): string {
  const nome = ind === "verdeAmpla" ? "cobertura verde ampla" : "vegetação nativa";
  return `${efeitoPor10pp(area?.regressao[ind] ?? null)} de temperatura de superfície a cada +10 p.p. de ${nome}`;
}

/**
 * Texto do card de mitigação a partir do modelo de erro espacial (resultado definitivo):
 * "cerca de -0,8 °C de temperatura de superfície a cada +10 p.p. de cobertura verde ampla
 *  (modelo de erro espacial: -0,76 °C; IC 95%: -0,84 a -0,67)".
 * IC de Wald, como no notebook: 10 × (coeficiente ± 1,96 × err.std_err[1] do ML_Error do spreg)
 * = 10 × (-0,0757 ± 1,96 × 0,00423) = [-0,840; -0,674], n = 172. Calculado do arquivo, nunca fixo.
 */
export function textoMitigacaoEspacial(): { valor: string; resto: string } | null {
  const m = MODELO_ESPACIAL_RECIFE_VERDE;
  if (!m) return null;
  return {
    valor: `cerca de ${fmtBR(m.efeito10pp, 1)} °C`,
    resto:
      "de temperatura de superfície a cada +10 p.p. de cobertura verde ampla " +
      `(modelo de erro espacial: ${fmtBR(m.efeito10pp, 2)} °C; IC 95%: ${fmtBR(m.ic10pp[0], 2)} a ${fmtBR(m.ic10pp[1], 2)})`,
  };
}

/** Nota obrigatória abaixo das estatísticas (valor de Moran lido do resumo do notebook). */
export function notaAutocorrelacao(): string {
  const m = moranResiduos("recife");
  return (
    "Associação estatística entre cobertura vegetal e temperatura de superfície (Landsat), não temperatura do ar. " +
    `Há autocorrelação espacial nos dados (I de Moran dos resíduos = ${m ? fmtBR(m.I, 2) : "—"}), o que torna os p-valores otimistas.`
  );
}

export const AVISO_SEM_DADOS =
  "Aguardando o arquivo exportado pelo notebook (src/data/arboris-colab.json). O arquivo atual é provisório e não contém dados.";
