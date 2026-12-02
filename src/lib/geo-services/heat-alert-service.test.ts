import { describe, expect, test } from "vitest";
import { HEAT_LEVELS, heatIndexC, heatIndexF, levelFor } from "./heat-alert-service";
import niveis from "../../../config/niveis_alerta.json";

/**
 * Valores de referência: tabela de Índice de Calor da NOAA/NWS (°F, arredondados ao inteiro).
 * A própria NWS informa que a regressão de Rothfusz tem erro de ±1,3 °F em relação à
 * tabela de Steadman, então a tolerância dos casos da tabela é 1,3 °F.
 * https://www.wpc.ncep.noaa.gov/html/heatindex_equation.shtml
 */
const TABELA_NOAA: { T: number; RH: number; HI: number }[] = [
  { T: 80, RH: 40, HI: 80 },
  { T: 86, RH: 90, HI: 105 },
  { T: 90, RH: 40, HI: 91 },
  { T: 90, RH: 70, HI: 106 },
  { T: 96, RH: 65, HI: 121 },
  { T: 100, RH: 40, HI: 109 },
  { T: 104, RH: 40, HI: 119 },
  { T: 110, RH: 40, HI: 136 },
];

/** Regressão de Rothfusz sem ajustes, escrita aqui de forma independente para os testes. */
function rothfusz(T: number, RH: number) {
  return (
    -42.379 +
    2.04901523 * T +
    10.14333127 * RH -
    0.22475541 * T * RH -
    0.00683783 * T * T -
    0.05481717 * RH * RH +
    0.00122874 * T * T * RH +
    0.00085282 * T * RH * RH -
    0.00000199 * T * T * RH * RH
  );
}

describe("heatIndexF — tabela NOAA/NWS", () => {
  test.each(TABELA_NOAA)("T=$T °F, RH=$RH% → ~$HI °F", ({ T, RH, HI }) => {
    expect(Math.abs(heatIndexF(T, RH) - HI)).toBeLessThanOrEqual(1.3);
  });
});

describe("heatIndexF — ramos da equação", () => {
  test("abaixo de 80 °F usa a fórmula simples de Steadman", () => {
    // 0,5·[70 + 61 + (70−68)·1,2 + 0,094·50] = 69,05
    expect(heatIndexF(70, 50)).toBeCloseTo(69.05, 6);
  });

  test("a escolha do ramo usa a média (HI_simples + T)/2 ≥ 80", () => {
    // T=79, RH=100: simples = 0,5·(79+61+13,2+9,4) = 81,3; média = 80,15 → Rothfusz
    expect(heatIndexF(79, 100)).toBeCloseTo(rothfusz(79, 100), 6);
    // T=78, RH=40: simples = 0,5·(78+61+12+3,76) = 77,38; média < 80 → simples
    expect(heatIndexF(78, 40)).toBeCloseTo(77.38, 6);
  });

  test("ajuste de baixa umidade (RH < 13%, 80–112 °F)", () => {
    const esperado = rothfusz(100, 10) - ((13 - 10) / 4) * Math.sqrt((17 - Math.abs(100 - 95)) / 17);
    expect(heatIndexF(100, 10)).toBeCloseTo(esperado, 6);
  });

  test("sem ajuste de baixa umidade fora de 80–112 °F", () => {
    expect(heatIndexF(115, 10)).toBeCloseTo(rothfusz(115, 10), 6);
  });

  test("ajuste de alta umidade (RH > 85%, 80–87 °F)", () => {
    const esperado = rothfusz(80, 100) + ((100 - 85) / 10) * ((87 - 80) / 5);
    expect(heatIndexF(80, 100)).toBeCloseTo(esperado, 6);
  });

  test("sem ajuste de alta umidade acima de 87 °F", () => {
    expect(heatIndexF(90, 90)).toBeCloseTo(rothfusz(90, 90), 6);
  });
});

describe("heatIndexC — conversão", () => {
  test("90 °F (32,2 °C) e 70% → ~106 °F (~41,1 °C)", () => {
    expect(Math.abs(heatIndexC(32.2222, 70) - 41.1)).toBeLessThanOrEqual(0.75);
  });
});

describe("níveis de alerta (config/niveis_alerta.json)", () => {
  test("HEAT_LEVELS vem do arquivo de configuração e está em ordem crescente", () => {
    expect(HEAT_LEVELS.map((l) => l.min)).toEqual(niveis.niveis.map((n) => n.min_c));
    for (let i = 1; i < HEAT_LEVELS.length; i++) {
      expect(HEAT_LEVELS[i]!.min).toBeGreaterThan(HEAT_LEVELS[i - 1]!.min);
    }
  });

  test("faixas: limite inferior inclusivo", () => {
    expect(levelFor(31.9).id).toBe("normal");
    expect(levelFor(32).id).toBe("atencao");
    expect(levelFor(37).id).toBe("alerta");
    expect(levelFor(41).id).toBe("perigo");
    expect(levelFor(46).id).toBe("emergencia");
  });

  test("configuração marcada como proposta inicial, sem fonte", () => {
    expect(niveis.status).toBe("proposta_inicial");
    expect(niveis.fonte).toBeNull();
  });
});
