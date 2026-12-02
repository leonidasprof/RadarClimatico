/**
 * Histórico real dos últimos 7 dias completos (máxima diária) via Open-Meteo.
 *
 * Endpoint: https://api.open-meteo.com/v1/forecast com past_days=7 e forecast_days=0.
 * São valores de modelo meteorológico (não estação nem sensor) na célula de grade
 * mais próxima da coordenada do bairro, SEM ajuste de ilha de calor.
 */
export type DailyHistoryPoint = { date: string; label: string; temp: number; feels: number };

export type DailyHistoryResult =
  | { ok: true; points: DailyHistoryPoint[]; gridLat: number; gridLon: number }
  | { ok: false; error: string };

const cache = new Map<string, { at: number; value: DailyHistoryResult }>();
const TTL_MS = 1000 * 60 * 60;

export async function fetchDailyHistory(lat: number, lon: number): Promise<DailyHistoryResult> {
  const key = `${lat.toFixed(3)},${lon.toFixed(3)}`;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.value;

  const url =
    "https://api.open-meteo.com/v1/forecast" +
    `?latitude=${lat.toFixed(4)}&longitude=${lon.toFixed(4)}` +
    "&daily=temperature_2m_max,apparent_temperature_max&past_days=7&forecast_days=0&timezone=America%2FRecife";
  try {
    const controller = new AbortController();
    const t = setTimeout(() => controller.abort(), 10000);
    const res = await fetch(url, { signal: controller.signal, headers: { Accept: "application/json" } });
    clearTimeout(t);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    const d = json?.daily;
    if (!d || !Array.isArray(d.time)) throw new Error("resposta sem série diária");
    const points: DailyHistoryPoint[] = (d.time as string[])
      .map((date, i) => ({
        date,
        label: `${date.slice(8, 10)}/${date.slice(5, 7)}`,
        temp: Number(d.temperature_2m_max[i]),
        feels: Number(d.apparent_temperature_max[i]),
      }))
      .filter((p) => Number.isFinite(p.temp) && Number.isFinite(p.feels));
    if (points.length < 2) throw new Error("série com menos de 2 dias válidos");
    const value: DailyHistoryResult = { ok: true, points, gridLat: json.latitude, gridLon: json.longitude };
    cache.set(key, { at: Date.now(), value });
    return value;
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}
