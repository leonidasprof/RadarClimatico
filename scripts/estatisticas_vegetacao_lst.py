#!/usr/bin/env python3
"""
Estatísticas Vegetação × Temperatura de Superfície (LST) — Radar Climático / Arboris

Gera o arquivo único data/estatisticas.json lido pela interface.

Entradas
--------
--base     CSV com a grade completa de células de 1 km² (MapBiomas + Landsat).
           Colunas obrigatórias:
             cell_id, lat, lon, cobertura_verde_ampla_pct, vegetacao_nativa_pct,
             temperatura_superficie_c
           Coluna opcional: fracao_valida (0–1) — usada com --min-fracao-valida.
--amostra  JSON com a amostra ilustrativa de 18 células (data/grade_recife_amostra.json).

Comportamento
-------------
* Se a base completa EXISTIR: recalcula, para cada indicador (cobertura verde ampla
  e vegetação nativa contra LST): Pearson r e p-valor, Spearman rho e p-valor, R²,
  IC 95% de r pela transformação de Fisher, regressão linear (inclinação, intercepto,
  erros-padrão) e o I de Moran dos resíduos (esda/libpysal, vizinhança KNN) para
  verificar autocorrelação espacial. status = "recalculado".
* Se a base completa NÃO existir: não recalcula nada. Mantém os valores que estavam
  fixos no código apenas como registro ("valores_declarados") e marca
  status = "pendente_de_validacao".
* Em ambos os casos descreve a amostra ilustrativa (regressão e amplitude), sempre
  com status = "ilustrativo".

Uso
---
  python scripts/estatisticas_vegetacao_lst.py
  python scripts/estatisticas_vegetacao_lst.py --base data/grade_recife_1km.csv

Dependências: numpy, scipy (sempre); pandas, esda, libpysal (apenas com a base completa).
"""
from __future__ import annotations

import argparse
import json
import math
from datetime import datetime, timezone
from pathlib import Path

import numpy as np
from scipy import stats

RAIZ = Path(__file__).resolve().parent.parent

INDICADORES = [
    ("cobertura_verde_ampla", "Cobertura verde ampla x Temperatura de superfície", "cobertura_verde_ampla_pct"),
    ("vegetacao_nativa", "Vegetação nativa x Temperatura de superfície", "vegetacao_nativa_pct"),
]

# Valores que estavam escritos à mão em src/lib/geo-services/arboris-geodata.ts
# (ARBORIS_STATISTICAL_CORRELATIONS) antes da auditoria de 2026-12-02. Mantidos aqui
# SOMENTE como registro histórico; não foram verificados contra nenhuma base de dados.
VALORES_DECLARADOS = [
    {
        "id": "cobertura_verde_ampla",
        "indicador": "Cobertura verde ampla x Temperatura de superfície",
        "n": 284,
        "pearson_r": -0.638,
        "r2": 0.407,
        "p_valor": 0.00001,
        "ic95_inf": -0.718,
        "ic95_sup": -0.543,
        "spearman_rho": -0.619,
    },
    {
        "id": "vegetacao_nativa",
        "indicador": "Vegetação nativa x Temperatura de superfície",
        "n": 284,
        "pearson_r": -0.584,
        "r2": 0.341,
        "p_valor": 0.00001,
        "ic95_inf": -0.672,
        "ic95_sup": -0.481,
        "spearman_rho": -0.562,
    },
]

INDICADOR_AUSENTE = {
    "id": "arborizacao_urbana",
    "indicador": "Arborização urbana x Temperatura de superfície",
    "status": "dado_ausente",
    "n": 0,
    "motivo": "MapBiomas (30 m) não detecta copas isoladas de arborização viária. Requer inventário municipal.",
}


def fisher_ic95(r: float, n: int) -> tuple[float, float]:
    """IC 95% de r de Pearson pela transformação z de Fisher."""
    if n <= 3 or abs(r) >= 1:
        return (float("nan"), float("nan"))
    z = math.atanh(r)
    se = 1.0 / math.sqrt(n - 3)
    zc = stats.norm.ppf(0.975)
    return (math.tanh(z - zc * se), math.tanh(z + zc * se))


def moran_residuos(lat: np.ndarray, lon: np.ndarray, residuos: np.ndarray, k: int, permutacoes: int) -> dict:
    """I de Moran dos resíduos com pesos KNN (row-standardized) em coordenadas planas aproximadas (km)."""
    from esda.moran import Moran  # importados só aqui: dependem da base completa
    from libpysal.weights import KNN

    lat0 = float(np.mean(lat))
    x = lon * 111.32 * math.cos(math.radians(lat0))
    y = lat * 110.57
    w = KNN.from_array(np.column_stack([x, y]), k=k)
    w.transform = "r"
    mi = Moran(residuos, w, permutations=permutacoes)
    return {
        "I": round(float(mi.I), 4),
        "esperado": round(float(mi.EI), 4),
        "z_normal": round(float(mi.z_norm), 3),
        "p_normal": float(mi.p_norm),
        "p_permutacao": float(mi.p_sim),
        "permutacoes": permutacoes,
        "pesos": f"KNN k={k}, padronização por linha, coordenadas em km (aprox. equiretangular)",
    }


def analisar(x: np.ndarray, y: np.ndarray) -> dict:
    n = int(len(x))
    pr = stats.pearsonr(x, y)
    sr = stats.spearmanr(x, y)
    lr = stats.linregress(x, y)
    r = float(pr.statistic)
    lo, hi = fisher_ic95(r, n)
    return {
        "n": n,
        "pearson_r": round(r, 4),
        "r2": round(r * r, 4),
        "p_valor": float(pr.pvalue),
        "ic95_inf": round(lo, 4),
        "ic95_sup": round(hi, 4),
        "ic95_metodo": "transformação z de Fisher",
        "spearman_rho": round(float(sr.statistic), 4),
        "spearman_p": float(sr.pvalue),
        "regressao": {
            "inclinacao_c_por_pp": round(float(lr.slope), 4),
            "intercepto_c": round(float(lr.intercept), 2),
            "erro_padrao_inclinacao": round(float(lr.stderr), 4),
            "erro_padrao_intercepto": round(float(lr.intercept_stderr), 4),
            "efeito_c_por_10pp": round(float(lr.slope) * 10, 2),
        },
    }


def calcular_base(caminho: Path, min_fracao: float, k: int, permutacoes: int) -> dict:
    import pandas as pd

    df = pd.read_csv(caminho)
    obrig = {"cell_id", "lat", "lon", "temperatura_superficie_c"} | {c for _, _, c in INDICADORES}
    faltando = obrig - set(df.columns)
    if faltando:
        raise SystemExit(f"Base {caminho} sem colunas obrigatórias: {sorted(faltando)}")
    n_bruto = len(df)
    if "fracao_valida" in df.columns and min_fracao > 0:
        df = df[df["fracao_valida"] >= min_fracao]

    correlacoes = []
    for ind_id, nome, col in INDICADORES:
        sub = df[["lat", "lon", col, "temperatura_superficie_c"]].dropna()
        x = sub[col].to_numpy(float)
        y = sub["temperatura_superficie_c"].to_numpy(float)
        res = analisar(x, y)
        reg = res["regressao"]
        residuos = y - (reg["inclinacao_c_por_pp"] * x + reg["intercepto_c"])
        res["moran_residuos"] = moran_residuos(sub["lat"].to_numpy(float), sub["lon"].to_numpy(float), residuos, k, permutacoes)
        correlacoes.append({"id": ind_id, "indicador": nome, "status": "recalculado", **res})

    lst = df["temperatura_superficie_c"].dropna()
    return {
        "n_linhas_arquivo": int(n_bruto),
        "n_celulas_usadas": int(len(df)),
        "filtro": f"fracao_valida >= {min_fracao}" if min_fracao > 0 else "nenhum",
        "amplitude_lst_c": round(float(lst.max() - lst.min()), 1),
        "correlacoes": correlacoes,
    }


def descrever_amostra(caminho: Path) -> dict:
    dados = json.loads(caminho.read_text(encoding="utf-8"))
    cel = dados["celulas"]
    x = np.array([c["cobertura_verde_ampla_pct"] for c in cel], float)
    y = np.array([c["temperatura_superficie_c"] for c in cel], float)
    lr = stats.linregress(x, y)
    i_max, i_min = int(np.argmax(y)), int(np.argmin(y))
    return {
        "status": "ilustrativo",
        "arquivo": caminho.relative_to(RAIZ).as_posix(),
        "n": len(cel),
        "aviso": "Amostra escrita à mão no código, origem não verificada. Não usar para inferência.",
        "pearson_r": round(float(lr.rvalue), 4),
        "regressao": {
            "inclinacao_c_por_pp": round(float(lr.slope), 4),
            "intercepto_c": round(float(lr.intercept), 2),
            "efeito_c_por_10pp": round(float(lr.slope) * 10, 2),
        },
        "lst_max_c": float(y[i_max]),
        "lst_max_celula": cel[i_max]["bairro_referencia"],
        "lst_min_c": float(y[i_min]),
        "lst_min_celula": cel[i_min]["bairro_referencia"],
        "amplitude_lst_c": round(float(y[i_max] - y[i_min]), 1),
    }


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--base", default=str(RAIZ / "data" / "grade_recife_1km.csv"))
    ap.add_argument("--amostra", default=str(RAIZ / "data" / "grade_recife_amostra.json"))
    ap.add_argument("--saida", default=str(RAIZ / "data" / "estatisticas.json"))
    ap.add_argument("--ano-mapbiomas", type=int, default=2021)
    ap.add_argument("--ano-landsat", type=int, default=2021)
    ap.add_argument("--min-fracao-valida", type=float, default=0.0)
    ap.add_argument("--knn", type=int, default=8)
    ap.add_argument("--permutacoes", type=int, default=999)
    a = ap.parse_args()

    base = Path(a.base).resolve()
    saida: dict = {
        "_descricao": "Arquivo gerado por scripts/estatisticas_vegetacao_lst.py. Não editar à mão.",
        "gerado_em": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "anos": {"mapbiomas": a.ano_mapbiomas, "landsat": a.ano_landsat},
        "base_completa": {"arquivo_esperado": base.relative_to(RAIZ).as_posix() if base.is_relative_to(RAIZ) else str(base), "disponivel": base.exists()},
    }

    if base.exists():
        r = calcular_base(base, a.min_fracao_valida, a.knn, a.permutacoes)
        saida["status"] = "recalculado"
        saida["base_completa"].update({k: r[k] for k in ("n_linhas_arquivo", "n_celulas_usadas", "filtro", "amplitude_lst_c")})
        saida["correlacoes"] = r["correlacoes"] + [INDICADOR_AUSENTE]
    else:
        saida["status"] = "pendente_de_validacao"
        saida["motivo_status"] = (
            "A base completa de células (MapBiomas + Landsat) não está no repositório. "
            "Os valores abaixo são os que estavam fixos no código e NÃO foram recalculados."
        )
        saida["correlacoes"] = [
            {**v, "status": "pendente_de_validacao", "regressao": None, "moran_residuos": None} for v in VALORES_DECLARADOS
        ] + [INDICADOR_AUSENTE]

    saida["valores_declarados_antes_da_auditoria"] = VALORES_DECLARADOS
    saida["amostra_ilustrativa"] = descrever_amostra(Path(a.amostra).resolve())

    Path(a.saida).write_text(json.dumps(saida, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"[ok] {a.saida} — status: {saida['status']}")


if __name__ == "__main__":
    main()
