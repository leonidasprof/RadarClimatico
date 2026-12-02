#!/usr/bin/env python3
"""
Estatísticas Vegetação × Temperatura de Superfície (LST) — Radar Climático / Arboris

Fonte oficial dos dados: o notebook ProjetoArborisAV1i.ipynb. A célula de exportação
gera src/data/arboris-colab.json (ver ATUALIZAR_DADOS.md), que já traz, por área
(Recife e RMR), as células da grade e a regressão/Pearson/IC calculados no notebook.

Este script NÃO substitui o notebook. Ele lê as células desse JSON e:
  1. recalcula Pearson, R², p-valor, IC 95% (Fisher) e a regressão linear, e confere
     com os valores do notebook (campo "conferencia_notebook");
  2. acrescenta o que o notebook não exporta: Spearman (rho, p) e o I de Moran dos
     resíduos da regressão (esda/libpysal), para verificar autocorrelação espacial.

Saída: data/estatisticas.json (complementar; a interface usa os valores do notebook e
mostra Spearman/Moran deste arquivo apenas se "fonte_gerado_em" for igual ao
"geradoEm" do arboris-colab.json em uso).

Se o arboris-colab.json estiver com "disponivel": false (arquivo provisório), nada é
calculado e o status fica "aguardando_notebook".

Uso:
  python scripts/estatisticas_vegetacao_lst.py
Dependências: numpy, scipy (sempre); esda, libpysal (para o I de Moran).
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

# Tamanho da célula (graus) usado no notebook para cada área (PASSO_RECIFE / PASSO_RMR).
PASSO_GRAUS = {"recife": 0.01, "rmr": 0.02}
INDICADORES = {"verdeAmpla": "Cobertura verde ampla x LST", "nativa": "Vegetação nativa x LST"}


def fisher_ic95(r: float, n: int) -> tuple[float, float]:
    if n <= 3 or abs(r) >= 1:
        return (float("nan"), float("nan"))
    z, se = math.atanh(r), 1.0 / math.sqrt(n - 3)
    zc = stats.norm.ppf(0.975)
    return (math.tanh(z - zc * se), math.tanh(z + zc * se))


def moran_residuos(lat, lon, residuos, passo: float, permutacoes: int) -> dict:
    """I de Moran com vizinhança tipo 'rainha' na grade regular (distância ≤ 1,5 × passo, em graus)."""
    try:
        from esda.moran import Moran
        from libpysal.weights import DistanceBand
    except ImportError:
        return {"calculado": False, "motivo": "esda/libpysal não instalados (pip install -r scripts/requirements.txt)"}
    coords = np.column_stack([lon, lat])
    w = DistanceBand(coords, threshold=1.5 * passo, binary=True, silence_warnings=True)
    ilhas = len(w.islands)
    w.transform = "r"
    mi = Moran(residuos, w, permutations=permutacoes)
    return {
        "calculado": True,
        "I": round(float(mi.I), 4),
        "esperado": round(float(mi.EI), 4),
        "z_normal": round(float(mi.z_norm), 3),
        "p_normal": float(mi.p_norm),
        "p_permutacao": float(mi.p_sim),
        "permutacoes": permutacoes,
        "pesos": f"vizinhança rainha na grade de {passo}° (distância ≤ {1.5 * passo:.3f}°), padronizada por linha",
        "celulas_sem_vizinho": ilhas,
    }


def analisar(celulas: list[dict], campo_x: str, passo: float, reg_notebook: dict | None, permutacoes: int) -> dict:
    validas = [c for c in celulas if c.get(campo_x) is not None and c.get("temp") is not None]
    x = np.array([c[campo_x] for c in validas], float)
    y = np.array([c["temp"] for c in validas], float)
    n = len(x)
    if n < 4:
        return {"n": n, "calculado": False, "motivo": "menos de 4 células válidas"}
    lr = stats.linregress(x, y)
    sp = stats.spearmanr(x, y)
    r = float(lr.rvalue)
    lo, hi = fisher_ic95(r, n)
    out = {
        "n": n,
        "pearson_r": round(r, 4),
        "r2": round(r * r, 4),
        "p_valor": float(lr.pvalue),
        "ic95_inf": round(lo, 4),
        "ic95_sup": round(hi, 4),
        "spearman_rho": round(float(sp.statistic), 4),
        "spearman_p": float(sp.pvalue),
        "regressao": {
            "inclinacao_c_por_pp": round(float(lr.slope), 4),
            "intercepto_c": round(float(lr.intercept), 2),
            "erro_padrao_inclinacao": round(float(lr.stderr), 4),
        },
    }
    if all(c.get("lat") is not None and c.get("lon") is not None for c in validas):
        res = y - (lr.slope * x + lr.intercept)
        out["moran_residuos"] = moran_residuos(
            np.array([c["lat"] for c in validas]), np.array([c["lon"] for c in validas]), res, passo, permutacoes
        )
    else:
        out["moran_residuos"] = {"calculado": False, "motivo": "células sem lat/lon"}
    if reg_notebook:
        # O notebook arredonda as células a 2 casas no export, então pequenas diferenças são esperadas.
        dr = abs(r - float(reg_notebook["r"]))
        ds = abs(float(lr.slope) - float(reg_notebook["slope"]))
        out["conferencia_notebook"] = {
            "r_notebook": reg_notebook["r"],
            "inclinacao_notebook": reg_notebook["slope"],
            "n_notebook": reg_notebook["n"],
            "diferenca_r": round(dr, 5),
            "diferenca_inclinacao": round(ds, 5),
            "confere": bool(dr < 0.005 and ds < 0.002 and int(reg_notebook["n"]) == n),
        }
    return out


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--colab", default=str(RAIZ / "src" / "data" / "arboris-colab.json"))
    ap.add_argument("--saida", default=str(RAIZ / "data" / "estatisticas.json"))
    ap.add_argument("--permutacoes", type=int, default=999)
    a = ap.parse_args()

    colab = json.loads(Path(a.colab).read_text(encoding="utf-8"))
    saida: dict = {
        "_descricao": "Gerado por scripts/estatisticas_vegetacao_lst.py a partir de src/data/arboris-colab.json. Não editar à mão.",
        "gerado_em": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "fonte": "src/data/arboris-colab.json",
        "fonte_gerado_em": colab.get("geradoEm"),
        "anos": {"mapbiomas": colab.get("anoMapbiomas"), "landsat": colab.get("anoLandsat")},
    }
    if not colab.get("disponivel"):
        saida["status"] = "aguardando_notebook"
        saida["motivo_status"] = (
            "src/data/arboris-colab.json é provisório (disponivel = false). Rode a célula de exportação "
            "do notebook no Colab, substitua o arquivo e execute este script de novo."
        )
        saida["areas"] = {}
    else:
        saida["status"] = "calculado"
        saida["areas"] = {}
        for chave in ("recife", "rmr"):
            area = colab.get(chave)
            if not area:
                continue
            saida["areas"][chave] = {
                ind: {"indicador": nome, **analisar(area["celulas"], ind, PASSO_GRAUS[chave],
                                                    (area.get("regressao") or {}).get(ind), a.permutacoes)}
                for ind, nome in INDICADORES.items()
            }

    Path(a.saida).write_text(json.dumps(saida, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"[ok] {a.saida} — status: {saida['status']}")
    for chave, inds in saida["areas"].items():
        for ind, r in inds.items():
            conf = r.get("conferencia_notebook", {})
            print(f"  {chave}/{ind}: n={r['n']} r={r.get('pearson_r')} confere_notebook={conf.get('confere')}")


if __name__ == "__main__":
    main()
