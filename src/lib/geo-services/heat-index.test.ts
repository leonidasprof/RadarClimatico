import { describe, expect, test } from "vitest";
import { alertLevelFromHeatLevel, classifyHeat, levelFor, ratingFromLevel } from "./heat-index";
import { countCriticalZones } from "./realtime-weather-service";
import { evaluateWeatherAlerts, zones, type Zone } from "@/lib/radar-data";

describe("regra única de classificação (painel inicial e Alerta de Calor)", () => {
  test("classe A a E derivada do nível de Índice de Calor", () => {
    expect(ratingFromLevel(levelFor(30), 40)).toBe("A");
    expect(ratingFromLevel(levelFor(30), 10)).toBe("B");
    expect(ratingFromLevel(levelFor(33), 10)).toBe("C");
    expect(ratingFromLevel(levelFor(38), 10)).toBe("D");
    expect(ratingFromLevel(levelFor(42), 10)).toBe("E");
    expect(ratingFromLevel(levelFor(47), 10)).toBe("E");
  });

  test("alerta do dia: Alerta → alto; Perigo e Emergência → critico; abaixo, nenhum", () => {
    expect(alertLevelFromHeatLevel(levelFor(33))).toBeNull();
    expect(alertLevelFromHeatLevel(levelFor(38))).toBe("alto");
    expect(alertLevelFromHeatLevel(levelFor(42))).toBe("critico");
  });

  test("contador de criticidade e alertas do dia saem da mesma regra", () => {
    // cenários de temperatura e umidade que cobrem do Normal ao Perigo
    const cenarios: [number, number][] = [
      [27, 70],
      [31, 60],
      [32, 70],
      [33, 65],
      [35, 60],
    ];
    for (const [t, rh] of cenarios) {
      const lista: Zone[] = zones.map((z) => {
        const c = classifyHeat(t, rh, z.canopy);
        return { ...z, temp: t, humidity: rh, rating: c.rating, heatIndex: c.heatIndex, heatLevel: c.level.id };
      });
      const alertas = evaluateWeatherAlerts(lista, []).filter((a) => !a.notified);
      expect(alertas.length).toBe(countCriticalZones(lista));
      // classe D ou E ⇔ zona em criticidade
      expect(lista.filter((z) => z.rating === "D" || z.rating === "E").length).toBe(
        countCriticalZones(lista),
      );
    }
  });
});

describe("ordem do Alerta de Calor", () => {
  test("nível primeiro, depois índice de calor máximo; vulneráveis não contam", async () => {
    const { compareHeatRows } = await import("./heat-alert-service");
    const row = (hi: number) => ({ day: { level: levelFor(hi), maxHeatIndex: hi } });
    const linhas = [row(33.1), row(38.2), row(35.9), row(37.4), row(31)];
    const ordem = [...linhas].sort(compareHeatRows).map((r) => r.day.maxHeatIndex);
    expect(ordem).toEqual([38.2, 37.4, 35.9, 33.1, 31]);
  });
});
