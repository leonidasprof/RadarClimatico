import { describe, expect, test } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import colab from "../data/arboris-colab.json";
import {
  DADOS_DISPONIVEIS,
  RESUMO_CONFERE,
  REG_VERDE_RECIFE,
  CELULAS_RECIFE,
  efeitoPor10pp,
  textoMitigacao,
  notaAutocorrelacao,
  moranResiduos,
  MODELO_ESPACIAL_RECIFE_VERDE,
  textoMitigacaoEspacial,
} from "./estatisticas";
import { ARBORIS_STATISTICAL_CORRELATIONS, RECIFE_SPATIAL_GRID } from "./geo-services/arboris-geodata";

describe("dados do notebook (src/data/arboris-colab.json)", () => {
  test("o arquivo é o export real, não o provisório", () => {
    expect(colab.disponivel).toBe(true);
    expect(DADOS_DISPONIVEIS).toBe(true);
  });

  test("o resumo estatístico é da mesma execução (correlações iguais)", () => {
    expect(RESUMO_CONFERE).toBe(true);
  });

  test("a grade do app é exatamente a do cálculo (mesmo n da regressão)", () => {
    expect(RECIFE_SPATIAL_GRID.length).toBe(CELULAS_RECIFE.length);
    expect(RECIFE_SPATIAL_GRID.length).toBe(REG_VERDE_RECIFE!.n);
  });

  test("textos derivados da inclinação do JSON", () => {
    const esperado = (REG_VERDE_RECIFE!.slope * 10).toFixed(1).replace(".", ",");
    expect(efeitoPor10pp()).toBe(`${esperado} °C`);
    expect(textoMitigacao("verdeAmpla")).toContain("cobertura verde ampla");
    expect(textoMitigacao("nativa")).toContain("vegetação nativa");
  });

  test("modelo de erro espacial lido do CSV e conferido contra o JSON", () => {
    const m = MODELO_ESPACIAL_RECIFE_VERDE!;
    expect(m).not.toBeNull();
    expect(m.n).toBe(REG_VERDE_RECIFE!.n);
    const t = textoMitigacaoEspacial()!;
    // valores derivados do arquivo (inclinação × 10 e ± 1,96 × EP), não digitados
    expect(`${t.valor} ${t.resto}`).toBe(
      "cerca de -0,8 °C de temperatura de superfície a cada +10 p.p. de cobertura verde ampla " +
        // IC = (-0,0757 ± 1,96 × 0,004234) × 10 = [-0,840; -0,674] → "-0,84 a -0,67"
        "(modelo de erro espacial: -0,76 °C; IC 95%: -0,84 a -0,67)",
    );
    // referência do notebook (Wald, EP = err.std_err[1] do ML_Error): -0,757; [-0,840; -0,674]; n = 172
    expect(m.n).toBe(172);
    expect(m.efeito10pp).toBeCloseTo(-0.757, 3);
    expect(m.ic10pp[0]).toBeCloseTo(-0.84, 3);
    expect(m.ic10pp[1]).toBeCloseTo(-0.674, 3);
    expect(t.resto).not.toContain("-0,68");
  });

  test("nota de autocorrelação usa o I de Moran do notebook", () => {
    const m = moranResiduos("recife")!;
    expect(notaAutocorrelacao()).toContain(m.I.toFixed(2).replace(".", ","));
    expect(notaAutocorrelacao()).toContain("não temperatura do ar");
  });

  test("tabela de correlações vem do JSON", () => {
    const recifeVerde = ARBORIS_STATISTICAL_CORRELATIONS[0]!;
    expect(recifeVerde.pearsonR).toBe(REG_VERDE_RECIFE!.r);
    expect(recifeVerde.nCelulas).toBe(REG_VERDE_RECIFE!.n);
  });
});

describe("valores fixos removidos na auditoria não voltaram ao código", () => {
  const PROIBIDOS = ["-0.638", "-0,638", "40,7%", "36.52", "36,52", "26.85", "26,85", "-2,1 °C", "nCelulas: 284", "13,2 °C"];
  const arquivos: string[] = [];
  const varrer = (dir: string) => {
    for (const nome of readdirSync(dir)) {
      const p = join(dir, nome);
      if (statSync(p).isDirectory()) varrer(p);
      else if (/\.(ts|tsx)$/.test(nome) && !nome.endsWith(".test.ts")) arquivos.push(p);
    }
  };
  varrer(join(__dirname, ".."));

  test.each(PROIBIDOS)("%s não aparece em src/", (valor) => {
    const achados = arquivos.filter((f) => readFileSync(f, "utf8").includes(valor));
    expect(achados).toEqual([]);
  });
});
