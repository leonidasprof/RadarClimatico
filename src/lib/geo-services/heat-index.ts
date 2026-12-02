/**
 * Regra única de classificação de calor do Radar Climático.
 *
 * Usada pelo painel inicial (condição atual) e pelo Alerta de Calor (previsão de 72h):
 *  1. Índice de Calor NOAA/NWS (Steadman/Rothfusz) a partir de temperatura do ar e umidade.
 *  2. Nível pelas faixas de config/niveis_alerta.json (proposta inicial, a calibrar).
 *  3. Classe A a E do painel e alertas do dia derivados desse nível.
 *
 * A sensação térmica do Open-Meteo (apparent_temperature) continua exibida no painel inicial
 * apenas como informação; ela não entra na classificação.
 *
 * Este módulo não importa radar-data nem os serviços, para evitar dependência circular.
 */
import niveisAlerta from "../../../config/niveis_alerta.json";

export type HeatLevelId = "normal" | "atencao" | "alerta" | "perigo" | "emergencia";

export type HeatLevel = {
  id: HeatLevelId;
  rank: number; // 0..4
  label: string;
  min: number; // índice de calor mínimo (°C) para entrar no nível
  color: string;
  softBg: string;
  meaning: string;
};

/**
 * Limiares (°C de Índice de Calor) lidos de config/niveis_alerta.json.
 * AUDITORIA 2026-12: PROPOSTA INICIAL sem fonte publicada; não são as faixas da NOAA
 * (ver comparacao_noaa_nws no JSON). Devem ser calibrados com dados locais de saúde.
 */
export const HEAT_LEVELS_CONFIG = niveisAlerta;

export const HEAT_LEVELS: HeatLevel[] = niveisAlerta.niveis.map((n, rank) => ({
  id: n.id as HeatLevelId,
  rank,
  label: n.label,
  min: n.min_c,
  color: n.color,
  softBg: n.softBg,
  meaning: n.meaning,
}));

/** Rank a partir do qual um bairro conta como "em criticidade" e gera alerta do dia (Alerta). */
export const CRITICAL_RANK = 2;

export function levelFor(heatIndex: number): HeatLevel {
  let found = HEAT_LEVELS[0]!;
  for (const l of HEAT_LEVELS) if (heatIndex >= l.min) found = l;
  return found;
}

/**
 * Índice de Calor (Heat Index) — NOAA / National Weather Service, em °F.
 * https://www.wpc.ncep.noaa.gov/html/heatindex_equation.shtml
 *  1. Calcula a fórmula simples de Steadman: HI = 0,5·[T + 61 + (T−68)·1,2 + 0,094·RH].
 *  2. Se a média (HI + T)/2 ≥ 80 °F, usa a regressão de Rothfusz.
 *  3. Ajuste para RH < 13% e 80 ≤ T ≤ 112 °F: subtrai [(13−RH)/4]·√{[17−|T−95|]/17}.
 *  4. Ajuste para RH > 85% e 80 ≤ T ≤ 87 °F: soma [(RH−85)/10]·[(87−T)/5].
 */
export function heatIndexF(T: number, rh: number): number {
  const simple = 0.5 * (T + 61 + (T - 68) * 1.2 + rh * 0.094);
  if ((simple + T) / 2 < 80) return simple;
  let hi =
    -42.379 +
    2.04901523 * T +
    10.14333127 * rh -
    0.22475541 * T * rh -
    0.00683783 * T * T -
    0.05481717 * rh * rh +
    0.00122874 * T * T * rh +
    0.00085282 * T * rh * rh -
    0.00000199 * T * T * rh * rh;
  if (rh < 13 && T >= 80 && T <= 112) {
    hi -= ((13 - rh) / 4) * Math.sqrt((17 - Math.abs(T - 95)) / 17);
  } else if (rh > 85 && T >= 80 && T <= 87) {
    hi += ((rh - 85) / 10) * ((87 - T) / 5);
  }
  return hi;
}

/** Índice de Calor com entrada em °C e % de umidade relativa; saída em °C (1 casa). */
export function heatIndexC(tempC: number, rh: number): number {
  const hi = heatIndexF((tempC * 9) / 5 + 32, rh);
  return Number((((hi - 32) * 5) / 9).toFixed(1));
}

/** Umidade do bairro após o ajuste fixo, limitada ao mesmo intervalo nos dois módulos. */
export function clampHumidity(rh: number): number {
  return Math.max(25, Math.min(100, rh));
}

export type Rating = "A" | "B" | "C" | "D" | "E";

/**
 * Classe A a E derivada do nível de calor (mesma regra do Alerta de Calor):
 * Normal → A (cobertura vegetal ≥ 35%) ou B; Atenção → C; Alerta → D; Perigo ou Emergência → E.
 */
export function ratingFromLevel(level: HeatLevel, canopy: number): Rating {
  if (level.rank === 0) return canopy >= 35 ? "A" : "B";
  if (level.rank === 1) return "C";
  if (level.rank === 2) return "D";
  return "E";
}

/** Classifica a condição de um bairro (temperatura do ar e umidade já ajustadas). */
export function classifyHeat(tempC: number, rh: number, canopy: number) {
  const heatIndex = heatIndexC(tempC, rh);
  const level = levelFor(heatIndex);
  return { heatIndex, level, rating: ratingFromLevel(level, canopy) };
}

/** Nível do alerta do dia: Alerta → "alto"; Perigo ou Emergência → "critico"; abaixo, nenhum. */
export function alertLevelFromHeatLevel(level: HeatLevel): "alto" | "critico" | null {
  if (level.rank >= 3) return "critico";
  if (level.rank === CRITICAL_RANK) return "alto";
  return null;
}

export const NOTA_INDICES =
  "Classificação pelo Índice de Calor NOAA (temperatura e umidade) com as faixas de config/niveis_alerta.json. " +
  "A sensação térmica do Open-Meteo (apparent_temperature) é outro índice e aparece só como informação.";
