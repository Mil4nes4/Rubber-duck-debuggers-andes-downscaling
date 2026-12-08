"""Validación cruzada en los 3 cortes oficiales (may16, jun01, jun16) y optimización por variable."""
import sys
import time
from pathlib import Path
import numpy as np
import pandas as pd
import torch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "train"))
sys.path.insert(0, str(ROOT / "train" / "gpu_estudio"))

import ridge  # noqa: E402
import modelo_orografico as mo  # noqa: E402

REF = np.array([25.360, 2.0652, 2.6776, 2.0876], dtype=np.float64)
CORTES = ["may16", "jun01", "jun16"]


def score_3h(pred: np.ndarray, y_true: np.ndarray, hours: np.ndarray) -> tuple[float, np.ndarray]:
    mask = (hours % 3) == 0
    rmse = np.sqrt(((pred[mask] - y_true[mask]) ** 2).mean(axis=(0, 1)))
    return float(1.0 - (rmse / REF).mean()), rmse


def optimizar_pesos_simplex(preds_w: list[np.ndarray], preds_p: list[np.ndarray],
                            ys: list[np.ndarray], hours_list: list[np.ndarray]) -> np.ndarray:
    """Encuentra el peso óptimo w_piero en [0, 1] por variable (RH, T, U, V) sobre horas cada 3h."""
    pw = np.concatenate([p[(h % 3) == 0] for p, h in zip(preds_w, hours_list)], axis=0)
    pp = np.concatenate([p[(h % 3) == 0] for p, h in zip(preds_p, hours_list)], axis=0)
    yt = np.concatenate([y[(h % 3) == 0] for y, h in zip(ys, hours_list)], axis=0)

    pesos_p = np.zeros(4, dtype=np.float64)
    for k in range(4):
        mejor_w, mejor_rmse = 0.0, 9e9
        for w in np.linspace(0.0, 1.0, 101):
            blend_k = (1.0 - w) * pw[..., k] + w * pp[..., k]
            if k == 0:
                blend_k = np.clip(blend_k, 0.0, 100.0)
            rmse_k = np.sqrt(((blend_k - yt[..., k]) ** 2).mean())
            if rmse_k < mejor_rmse:
                mejor_rmse, mejor_w = rmse_k, float(w)
        pesos_p[k] = mejor_w
    return pesos_p


def predecir_piero_en_corte(data: ridge.Dataset, static_dict: dict, cut: str, device: torch.device) -> np.ndarray:
    train_idx, dev_idx, inner_idx, val_idx = ridge.split(data, cut)

    # Si ya existe pred_val_orografico.npz para jun16, reutilizarlo para ahorrar tiempo
    if cut == "jun16" and (ROOT / "pred_val_orografico.npz").exists():
        z = np.load(ROOT / "pred_val_orografico.npz")
        if z["pred"].shape[0] == len(val_idx):
            print(f"   [{cut}] Reutilizando pred_val_orografico.npz existente...")
            return z["pred"].astype(np.float64)

    print(f"   [{cut}] Entrenando OrographicUNet + Ridge solo con fechas anteriores a {cut}...")
    m_val, sc_val, clim_val, _ = mo.train_orographic(data, dev_idx, inner_idx, seed=0)
    x_val_norm = (mo.build_features(data, val_idx, static_dict) - sc_val["mean"]) / sc_val["sd"]
    pred_oro = mo.predict_orographic(m_val, x_val_norm, data.hours[val_idx], clim_val, device)

    m_ridge = ridge.fit(data, train_idx)
    pred_rid = ridge.predict(data, m_ridge, val_idx)
    pred_rid[..., 0].clamp_(0, 100)

    blend = 0.35 * pred_oro + 0.65 * pred_rid
    blend[..., 0].clamp_(0, 100)
    return blend.reshape(len(val_idx), 70, 35, 4).numpy().astype(np.float64)


def main():
    t0 = time.time()
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    data = ridge.Dataset(ROOT / "data")
    static_dict = mo.build_static_features(data.grid)

    wilson_preds, piero_preds, y_trues, hours_cuts = {}, {}, {}, {}
    scores_w, scores_p = [], []

    print("=== 1. EVALUACIÓN POR CORTE (SIN FUGA TEMPORAL) ===")
    for cut in CORTES:
        ruta_pt = ROOT / f"{cut}.pt"
        assert ruta_pt.exists(), f"No se encontró {ruta_pt} en la raíz."
        rw = torch.load(ruta_pt, weights_only=True)
        idx = rw["indices"].numpy()
        pw = rw["pred"].numpy().astype(np.float64)
        yt = data.y[idx].reshape(len(idx), 70, 35, 4).numpy().astype(np.float64)
        hrs = data.hours[idx].numpy()

        pp = predecir_piero_en_corte(data, static_dict, cut, device)
        assert pp.shape == pw.shape, f"Shape mismatch en {cut}: {pp.shape} vs {pw.shape}"

        sw, rmw = score_3h(pw, yt, hrs)
        sp, rmp = score_3h(pp, yt, hrs)
        scores_w.append(sw)
        scores_p.append(sp)

        wilson_preds[cut] = pw
        piero_preds[cut] = pp
        y_trues[cut] = yt
        hours_cuts[cut] = hrs
        print(f"Corte {cut:5s} -> Wilson: {sw:.5f} (RMSE {rmw.round(3)}) | Piero Oro: {sp:.5f} (RMSE {rmp.round(3)})")

    media_w = float(np.mean(scores_w))
    media_p = float(np.mean(scores_p))
    print(f"\nMEDIA 3 CORTES -> Wilson: {media_w:.5f} | Piero Oro: {media_p:.5f}")

    print("\n=== 2. VALIDACIÓN CRUZADA DE PESOS (LEAVE-ONE-CUT-OUT) ===")
    scores_oof_blend = []
    for target_cut in CORTES:
        train_cuts = [c for c in CORTES if c != target_cut]
        w_p = optimizar_pesos_simplex(
            [wilson_preds[c] for c in train_cuts],
            [piero_preds[c] for c in train_cuts],
            [y_trues[c] for c in train_cuts],
            [hours_cuts[c] for c in train_cuts],
        )
        blend_target = np.empty_like(wilson_preds[target_cut])
        for k in range(4):
            blend_target[..., k] = (1.0 - w_p[k]) * wilson_preds[target_cut][..., k] + w_p[k] * piero_preds[target_cut][..., k]
        blend_target[..., 0] = np.clip(blend_target[..., 0], 0.0, 100.0)
        sc_b, rm_b = score_3h(blend_target, y_trues[target_cut], hours_cuts[target_cut])
        scores_oof_blend.append(sc_b)
        print(f"Validando en {target_cut:5s} (pesos Piero={w_p.round(2)}): "
              f"Wilson={score_3h(wilson_preds[target_cut], y_trues[target_cut], hours_cuts[target_cut])[0]:.5f} "
              f"-> Mezcla={sc_b:.5f} | RMSE={rm_b.round(3)}")

    media_oof = float(np.mean(scores_oof_blend))
    delta_oof = media_oof - media_w
    print(f"\n>>> RESULTADO FINAL FUERA DE MUESTRA (3 CORTES): Wilson={media_w:.5f} -> Mezcla={media_oof:.5f} (Δ = {delta_oof:+.5f})")

    # Pesos finales ajustados sobre los 3 cortes completos
    pesos_finales = optimizar_pesos_simplex(
        [wilson_preds[c] for c in CORTES],
        [piero_preds[c] for c in CORTES],
        [y_trues[c] for c in CORTES],
        [hours_cuts[c] for c in CORTES],
    )
    print("\n=== 3. PESOS ÓPTIMOS POR VARIABLE (RH, T, U, V) ===")
    for k, var in enumerate(["RH", "T", "U", "V"]):
        print(f"  {var}: {1.0 - pesos_finales[k]:.2f} Wilson + {pesos_finales[k]:.2f} OrographicUNet")

    if delta_oof > 0.0002:
        ruta_w = ROOT / "submission_final_r6d12.csv"
        ruta_p = ROOT / "submission_orografico.csv"
        assert ruta_w.exists() and ruta_p.exists(), "Faltan los CSVs en la raíz."
        sub_w = pd.read_csv(ruta_w)
        sub_p = pd.read_csv(ruta_p)
        sub_out = sub_w.copy()
        for k, var in enumerate(["RH", "T", "U", "V"]):
            sub_out[var] = ((1.0 - pesos_finales[k]) * sub_w[var] + pesos_finales[k] * sub_p[var]).round(3)
        sub_out["RH"] = sub_out["RH"].clip(1.0, 100.0)
        ruta_out = ROOT / "submission_super_ensamble_validado.csv"
        sub_out.to_csv(ruta_out, index=False)
        print(f"\n>>> ¡MEJORA REAL CONFIRMADA! Archivo listo para Kaggle: {ruta_out} ({time.time() - t0:.1f}s)")
    else:
        print("\n>>> La mezcla no superó a Wilson en validación cruzada. No gastes envío con esta combinación aún.")


if __name__ == "__main__":
    main()