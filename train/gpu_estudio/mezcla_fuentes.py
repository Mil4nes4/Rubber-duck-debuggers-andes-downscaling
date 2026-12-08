"""Mezcla por variable de: mezcla base (predicciones_wilson/<corte>.pt) + orografico V2 + udv_e45 + fuentes extra.
Pesos no negativos por variable, ajustados dejando un corte fuera. Metrica oficial, horas cada 3 h.
Uso: python mezcla_fuentes.py [carpeta_de_results/ablaciones ...]   p. ej. udv_oro"""
import numpy as np, torch, sys, glob
from pathlib import Path
from scipy.optimize import nnls
T = Path(__file__).resolve().parents[1]; sys.path.insert(0, str(T / "gpu_estudio"))
import starter, unet_residual as u
data = starter.Data(T.parent / "data"); REF = np.array([25.360, 2.0652, 2.6776, 2.0876]); C = ["may16", "jun01", "jun16"]
def sc(p, y): return 1 - (np.sqrt(((p - y) ** 2).mean((0, 1, 2))) / REF).mean()
S, Y = {}, {}
for c in C:
    r = torch.load(T.parent / "predicciones_wilson" / f"{c}.pt", weights_only=True); i = r["indices"].numpy(); m = data.hours[i] % 3 == 0
    P = np.mean([np.load(f) for f in sorted((T / "orografico_replica_out").glob(f"{c}_*.npy"))], 0)
    ds = []
    EX = sys.argv[1:]
    for f in sorted(glob.glob(str(u.RESULTS / "udv_e45" / f"{c}_*" / "predicciones.pt"))):
        d = torch.load(f, weights_only=False); assert (d["indices"].numpy() == i).all(); ds.append(d["normal"].numpy())
    D = np.mean(ds, 0)
    X = [np.mean([torch.load(f, weights_only=False)["normal"].numpy() for f in sorted(glob.glob(str(u.RESULTS / e / f"{c}_*" / "predicciones.pt")))], 0) for e in EX]
    S[c] = [a[m].astype(np.float64) for a in (r["pred"].numpy(), P, D, *X)]; Y[c] = data.y[i][m].astype(np.float64)
    print(c, "Wilson %.5f orografico %.5f veldir(%d semillas) %.5f" % (sc(S[c][0], Y[c]), sc(S[c][1], Y[c]), len(ds), sc(S[c][2], Y[c])))
N = 3 + len(EX)
for e, x in zip(EX, range(3, N)): print(e, [round(sc(S[c][x], Y[c]), 5) for c in C])
def pesos(cs, usar):
    W = np.zeros((4, N))
    for k in range(4):
        A = np.stack([np.concatenate([S[c][j][..., k].ravel() for c in cs]) for j in usar], 1); y = np.concatenate([Y[c][..., k].ravel() for c in cs])
        w, _ = nnls(A.T @ A, A.T @ y); W[k, usar] = w / w.sum()
    return W
base = [sc(S[c][0], Y[c]) for c in C]
for nombre, usar in [("W+oro+veldir", [0, 1, 2])] + [("+" + e, [0, 1, 2, x]) for e, x in zip(EX, range(3, N))] + [("todas", list(range(N)))]:
    tot = []
    for c in C:
        W = pesos([x for x in C if x != c], usar); b = sum(S[c][j] * W[:, j] for j in range(N)); b[..., 0] = b[..., 0].clip(0, 100); tot.append(sc(b, Y[c]))
    print(f"{nombre}: por corte {np.round(tot, 5)} MEDIA {np.mean(tot):.5f} ({np.mean(tot) - np.mean(base):+.5f})"); print("   pesos:", pesos(C, usar).round(2).tolist())
