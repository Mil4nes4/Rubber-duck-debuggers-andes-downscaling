"""Entrenamiento final: Validación comparativa + Ensamble óptimo (Ridge + 5x ResUNet Física)."""
import sys
import time
from pathlib import Path
import numpy as np
import pandas as pd
import torch

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
sys.path.insert(0, str(HERE / "gpu_estudio"))

import ridge  # noqa: E402
import cnn    # noqa: E402

SEEDS = [0, 17, 37, 73, 101]


def score_3h(pred_flat: torch.Tensor, true_flat: torch.Tensor, hours: torch.Tensor) -> tuple[float, np.ndarray]:
    mask = (hours.numpy() % 3) == 0
    rmse = np.sqrt(((pred_flat[mask].numpy() - true_flat[mask].numpy()) ** 2).mean(axis=(0, 1)))
    return float(1.0 - (rmse / ridge.REF.numpy()).mean()), rmse


def buscar_peso_optimo(pred_nn: torch.Tensor, base_ridge: torch.Tensor, true_y: torch.Tensor, hours: torch.Tensor) -> float:
    mejor_w, mejor_sc = 0.5, -9e9
    for w in np.linspace(0.0, 1.0, 21):
        mezcla = cnn.clip_rh(float(w) * pred_nn + (1.0 - float(w)) * base_ridge)
        sc, _ = score_3h(mezcla, true_y, hours)
        if sc > mejor_sc:
            mejor_sc, mejor_w = sc, float(w)
    return mejor_w


def evaluar_validacion(data: ridge.Dataset):
    print("\n=== FASE 1: VALIDACIÓN TEMPORAL (CORTE 16 JUNIO 2024) ===")
    train_idx, dev_idx, inner_idx, val_idx = ridge.split(data, "jun16")

    t0 = time.time()
    print("1. Ajustando Ridge por celda y predicciones fuera de muestra...")
    modelo_ridge_val = ridge.fit(data, train_idx)
    dev_base = ridge.blocked_predictions(data, dev_idx, lambda: None, lambda msg: None)
    inner_base = ridge.predict(data, ridge.fit(data, dev_idx), inner_idx)
    inner_base[..., 0].clamp_(0, 100)
    val_base = ridge.predict(data, modelo_ridge_val, val_idx)
    val_base[..., 0].clamp_(0, 100)

    sc_ridge, rm_ridge = score_3h(val_base, data.y[val_idx], data.hours[val_idx])
    print(f"   [Baseline Ridge puro en Val] Score 3h: {sc_ridge:.5f} | RMSE: {rm_ridge.round(3)}")

    print("2. Entrenando ResUNet Física (semilla 0) sin fuga de entrada...")
    net_val, scales_val, info = cnn.train(
        data, dev_idx, inner_idx, dev_base, inner_base,
        loss_name="rmse", recent=True, seed=0,
        deadline=lambda: None,
        record=lambda ep, loss, sc, bep, lr: (
            print(f"   Época {ep:02d} | Loss: {loss:.4f} | Score interno: {sc:.4f} (mejor ep {bep})")
            if ep % 3 == 0 or ep == 1 else None
        )
    )

    # Calibrar peso óptimo en inner_idx
    x_in = cnn.normalize(cnn.maps(data, inner_idx), scales_val)
    pred_nn_in = cnn.clip_rh(inner_base + cnn.correction(net_val, x_in, data.hours[inner_idx]))
    w_opt = buscar_peso_optimo(pred_nn_in, inner_base, data.y[inner_idx], data.hours[inner_idx])

    # Evaluar en val_idx
    x_val = cnn.normalize(cnn.maps(data, val_idx), scales_val)
    pred_nn_val = cnn.clip_rh(val_base + cnn.correction(net_val, x_val, data.hours[val_idx]))
    pred_ens_val = cnn.clip_rh(w_opt * pred_nn_val + (1.0 - w_opt) * val_base)

    sc_nn, _ = score_3h(pred_nn_val, data.y[val_idx], data.hours[val_idx])
    sc_ens, rm_ens = score_3h(pred_ens_val, data.y[val_idx], data.hours[val_idx])

    P_val = pred_ens_val.reshape((len(val_idx), 70, 35, 4)).numpy().astype(np.float32)
    ruta_val = ROOT / "pred_val_resunet.npz"
    np.savez_compressed(ruta_val, pred=P_val, times=data.times[val_idx])

    print(f"\n>>> RESUMEN VALIDACIÓN (cada 3h, ref oficial) [{time.time() - t0:.1f}s]:")
    print(f"    - Ridge puro:             {sc_ridge:.5f}")
    print(f"    - Ridge + ResUNet (100%): {sc_nn:.5f}")
    print(f"    - Ensamble (w={w_opt:.2f}):      {sc_ens:.5f} | RMSE: RH={rm_ens[0]:.3f}, T={rm_ens[1]:.3f}, U={rm_ens[2]:.3f}, V={rm_ens[3]:.3f}")
    return w_opt


def entrenar_completo_y_generar_submission(data: ridge.Dataset, w_opt: float):
    print("\n=== FASE 2: ENTRENAMIENTO FINAL (100% TRAIN + ENSAMBLE 5 SEMILLAS) ===")
    t0 = time.time()
    all_idx = np.arange(len(data.times))

    cutoff_inner = np.datetime64("2024-06-22T00", "h")
    dev_idx = all_idx[data.clock < cutoff_inner]
    inner_idx = all_idx[data.clock >= cutoff_inner]

    print("1. Ajustando Ridge global con el 100% de train.npz...")
    modelo_ridge_full = ridge.fit(data, all_idx)
    dev_base = ridge.blocked_predictions(data, dev_idx, lambda: None, lambda msg: None)
    inner_base = ridge.predict(data, ridge.fit(data, dev_idx), inner_idx)
    inner_base[..., 0].clamp_(0, 100)

    modelos_nn = []
    pesos_inner = []
    for s in SEEDS:
        ts = time.time()
        print(f"2. Entrenando ResUNet Física · Semilla {s}...")
        net, scales, info = cnn.train(
            data, dev_idx, inner_idx, dev_base, inner_base,
            loss_name="rmse", recent=True, seed=s,
            deadline=lambda: None,
            record=lambda ep, loss, sc, bep, lr: None
        )
        x_in = cnn.normalize(cnn.maps(data, inner_idx), scales)
        pred_in = cnn.clip_rh(inner_base + cnn.correction(net, x_in, data.hours[inner_idx]))
        w_s = buscar_peso_optimo(pred_in, inner_base, data.y[inner_idx], data.hours[inner_idx])
        pesos_inner.append(w_s)

        print(f"   -> Semilla {s} lista | Mejor ep: {info['best_epoch']} | "
              f"Score interno: {info['internal_score']:.4f} | Peso óptimo: {w_s:.2f} ({time.time() - ts:.1f}s)")
        modelos_nn.append({
            "seed": s,
            "state_dict": net.state_dict(),
            "scales": scales,
            "info": info,
        })

    peso_final = float(np.clip(np.mean([w_opt, *pesos_inner]), 0.25, 0.90))
    print(f">>> Peso final del ensamble calibrado: {peso_final:.3f} ResUNet + {1 - peso_final:.3f} Ridge")

    models_dir = ROOT / "models"
    models_dir.mkdir(exist_ok=True)
    ruta_ckpt = models_dir / "modelo_resunet_final.pt"
    torch.save({
        "schema": 2,
        "arquitectura": "ResUNet_Fisica_24ch_pura",
        "peso_resunet": peso_final,
        "ridge": modelo_ridge_full,
        "modelos_nn": modelos_nn,
        "grilla": data.grid,
    }, ruta_ckpt)
    print(f">>> Pesos guardados en {ruta_ckpt} ({ruta_ckpt.stat().st_size / 1e6:.2f} MB)")

    print("\n=== FASE 3: INFERENCIA EN TEST Y GENERACIÓN DE SUBMISSION.CSV ===")
    with np.load(ROOT / "data" / "test.npz") as te:
        x_te = torch.from_numpy(te["X"]).float()
        t_te = te["times"].astype(str)

    class TestWrapper:
        pass

    tw = TestWrapper()
    tw.x = x_te
    tw.times = t_te
    tw.grid = data.grid
    tw.y = torch.empty(len(t_te), data.y.shape[1])
    dates_te = [pd.to_datetime(stamp, format="%Y%m%d%H").to_pydatetime() for stamp in t_te]
    tw.hours = torch.tensor([d.hour for d in dates_te])
    pos_te = {d: i for i, d in enumerate(dates_te)}
    first_te = [pos_te.get(d - pd.Timedelta(hours=1), i) for i, d in enumerate(dates_te)]
    second_te = [pos_te.get(d - pd.Timedelta(hours=2), first_te[i]) for i, d in enumerate(dates_te)]
    tw.lags = torch.tensor(np.column_stack([np.arange(len(dates_te)), first_te, second_te]))
    tw.prepared = ridge.Dataset.prepare(tw, x_te)

    rows_te = np.arange(len(t_te))
    test_base = ridge.predict(tw, modelo_ridge_full, rows_te)
    test_base[..., 0].clamp_(0, 100)

    suma_nn = torch.zeros_like(test_base)
    for item in modelos_nn:
        net = cnn.Correction(cnn.ARCH["width"], cnn.ARCH["groups"])
        net.load_state_dict(item["state_dict"])
        net.eval()
        x_in = cnn.normalize(cnn.maps(tw, rows_te), item["scales"])
        corr = cnn.correction(net, x_in, tw.hours)
        suma_nn += cnn.clip_rh(test_base + corr)

    pred_nn_mean = suma_nn / len(modelos_nn)
    pred_final = cnn.clip_rh(peso_final * pred_nn_mean + (1.0 - peso_final) * test_base)
    P_test = pred_final.reshape(len(t_te), 70, 35, 4).numpy()

    sample = pd.read_csv(ROOT / "data" / "sample_submission.csv")
    pos_map = {k: i for i, k in enumerate(t_te)}
    parts = sample["id"].str.split("_", expand=True)
    ti = parts[0].map(pos_map).values
    r = parts[1].astype(int).values
    c = parts[2].astype(int).values

    sub = pd.DataFrame({"id": sample["id"]})
    for k, var in enumerate(["RH", "T", "U", "V"]):
        sub[var] = np.round(P_test[ti, r, c, k], 3)

    assert len(sub) == len(sample), f"Filas esperadas: {len(sample)}, obtenidas: {len(sub)}"
    assert not sub.isna().any().any(), "ERROR: Hay valores NaN en submission.csv"

    ruta_sub = ROOT / "submission.csv"
    sub.to_csv(ruta_sub, index=False)
    print(f">>> ¡ÉXITO! {ruta_sub} generado correctamente ({len(sub)} filas) en {time.time() - t0:.1f}s.")


if __name__ == "__main__":
    dataset = ridge.Dataset(ROOT / "data")
    peso_validado = evaluar_validacion(dataset)
    entrenar_completo_y_generar_submission(dataset, peso_validado)