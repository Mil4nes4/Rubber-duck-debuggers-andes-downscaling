"""Ridge por celda con otra penalidad. Elige lambda solo en el tramo 30 abr - 15 may."""
import torch

import ridge
import starter
import unet_residual as u

ROOT = starter.RESULTS.parent / "ridge_lambda"
CANDIDATAS = (0.01, 0.02, 0.05, 0.1, 0.2)


def predictions(data, cut, lam):
    path = ROOT / f"{cut}_{lam}.pt"
    if path.exists():
        return starter.read(path)
    ROOT.mkdir(parents=True, exist_ok=True)
    train, val = u.split(data, cut)
    old, ridge.LAM = ridge.LAM, lam
    try:
        model = ridge.fit(data, train)
        result = {"indices": torch.from_numpy(val)}
        for name, prepared in (("normal", None), ("desfase", ridge.shifted(data, val))):
            p = ridge.predict(data, model, val, prepared).reshape(len(val), 70, 35, 4).clone()
            p[..., 0].clamp_(0, 100)
            result[name] = p
    finally:
        ridge.LAM = old
    starter.save(result, path)
    return result


def main():
    torch.set_num_threads(6)
    data = ridge.Dataset(starter.DATA)
    scores = {}
    for lam in CANDIDATAS:
        r = predictions(data, u.INNER, lam)
        rows = r["indices"].numpy()
        target = data.y[rows].reshape(len(rows), 70, 35, 4)
        scores[lam] = starter.measures(r["normal"], target, data.hours[rows])["cada3h"]["score"]
        print(f"interno lambda={lam} score={scores[lam]:.4f}", flush=True)
    best = max(scores, key=scores.get)
    out = {"elegida": best, "tramo_eleccion": u.INNER_RANGE, "scores_internos": scores, "cortes": {}}
    for cut in ridge.CUTS:
        r = predictions(data, cut, best)
        rows = r["indices"].numpy()
        target = data.y[rows].reshape(len(rows), 70, 35, 4)
        m = {k: starter.measures(r[k], target, data.hours[rows]) for k in ("normal", "desfase")}
        out["cortes"][cut] = m
        print(f"{cut} lambda={best} score={m['normal']['cada3h']['score']:.4f} "
              f"desfase={m['desfase']['cada3h']['score']:.4f}", flush=True)
    starter.write_json(out, ROOT / "resumen.json")


if __name__ == "__main__":
    main()
