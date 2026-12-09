"""Fase 01 + Fase 02 (Q1): autopsia numérica de Wilson (may16/jun01/jun16.pt) y Orográfico (pred_val_orografico.npz).

No entrena ningún modelo. Solo lee predicciones guardadas y train.npz.
Uso (desde la raíz):  .venv/Scripts/python.exe tools/auditoria_forense.py
Salida: texto por consola + docs/bitacora_fases/auditoria_numeros.json
"""
import json
import sys
from pathlib import Path

import numpy as np
import torch
import torch.nn.functional as F

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "train" / "gpu_estudio"))
import ridge  # noqa: E402  (solo para la rejilla de interpolación bilineal oficial del equipo)

REF = np.array([25.360, 2.0652, 2.6776, 2.0876])
VARS = ["RH", "T", "U", "V"]
CUTS = ["may16", "jun01", "jun16"]
HOURS3 = [0, 3, 6, 9, 12, 15, 18, 21]
OUT = {}


def section(t):
    print("\n" + "=" * 100 + f"\n{t}\n" + "=" * 100)


def rmse(e, axis):
    return np.sqrt((e ** 2).mean(axis=axis))


def score_from_rmse(r):
    return float(1 - (r / REF).mean())


def ranks(a):
    o = np.argsort(a, kind="stable")
    r = np.empty_like(o, dtype=float)
    r[o] = np.arange(len(a))
    return r


def spearman(a, b):
    return float(np.corrcoef(ranks(a), ranks(b))[0, 1])


# ------------------------------------------------------------------ carga
tr = np.load(ROOT / "data" / "train.npz")
X, Y, times = tr["X"], tr["Y"], tr["times"].astype(str)
hours_all = np.array([int(t[-2:]) for t in times])
st = np.load(ROOT / "data" / "static.npz")
dem = st["dem"].astype(np.float64)
wlat, wlon, glat, glon = st["wrf_lats"], st["wrf_lons"], st["gfs_lats"], st["gfs_lons"]

grid = {k: torch.from_numpy(st[k]).float() for k in ("gfs_lats", "gfs_lons", "wrf_lats", "wrf_lons")}
igrid = ridge.interpolation_grid(grid)


def bilinear(field):  # field (N,17,13,C) -> (N,70,35,C)
    out = ridge.interpolate(torch.from_numpy(np.ascontiguousarray(field)).float(), igrid)
    return out.numpy().reshape(len(field), 70, 35, field.shape[-1])


GFS_BIL = bilinear(X).astype(np.float64)  # (2935,70,35,4)

# ------------------------------------------------------------------ topografía
# DEM_gfs proxy: media del DEM WRF dentro de la caja 0.25° de cada nodo GFS, luego bilineal.
dem_g = np.full((len(glat), len(glon)), np.nan)
LA, LO = np.meshgrid(wlat, wlon, indexing="ij")
for i, la in enumerate(glat):
    for j, lo in enumerate(glon):
        m = (np.abs(LA - la) <= 0.125) & (np.abs(LO - lo) <= 0.125)
        if m.sum() >= 4:
            dem_g[i, j] = dem[m].mean()
gi, gj = np.where(np.isfinite(dem_g))
for i in range(len(glat)):
    for j in range(len(glon)):
        if not np.isfinite(dem_g[i, j]):
            k = np.argmin((gi - i) ** 2 + (gj - j) ** 2)
            dem_g[i, j] = dem_g[gi[k], gj[k]]
dem_gfs = bilinear(dem_g[None, :, :, None])[0, :, :, 0].astype(np.float64)
dz = dem - dem_gfs  # >0: celda WRF más alta que el "terreno GFS"

dy = np.abs(np.diff(wlat).mean()) * 111_000
dx = np.abs(np.diff(wlon).mean()) * 111_000 * np.cos(np.deg2rad(wlat.mean()))
gy, gx = np.gradient(dem, dy, dx)
slope = np.hypot(gx, gy)  # m/m
d_t = torch.from_numpy(dem)[None, None]
tpi = (d_t - F.avg_pool2d(F.pad(d_t, (4, 4, 4, 4), mode="reflect"), 9, 1))[0, 0].numpy()  # m

# Regiones (dominio = Áncash; no hay vertiente amazónica: el este es la cuenca del Marañón)
region = np.full(dem.shape, "laderas_andinas", dtype=object)
region[(dem >= 4300)] = "alta_montana_>=4300"
region[(tpi < -150) & (dem >= 1500) & (dem < 4300)] = "valle_interandino"
region[(dem < 2500) & (LO < -77.60)] = "costa_vertiente_occ"
region[(dem < 2800) & (LO > -77.45)] = "vertiente_or_maranon"
REGIONS = ["costa_vertiente_occ", "valle_interandino", "laderas_andinas", "alta_montana_>=4300",
           "vertiente_or_maranon"]
BANDS = [(0, 1500), (1500, 3000), (3000, 4000), (4000, 4600), (4600, 9000)]
band_of = np.digitize(dem, [b[1] for b in BANDS[:-1]])

section("TOPOGRAFÍA")
print(f"DEM WRF {dem.min():.0f}-{dem.max():.0f} m | DEM_gfs proxy {dem_gfs.min():.0f}-{dem_gfs.max():.0f} m")
print(f"Δz: media {dz.mean():+.0f}, p5 {np.percentile(dz, 5):+.0f}, p95 {np.percentile(dz, 95):+.0f} m")
print("celdas por región:", {r: int((region == r).sum()) for r in REGIONS})
OUT["region_counts"] = {r: int((region == r).sum()) for r in REGIONS}


# ------------------------------------------------------------------ predicciones
def load_cut(c):
    r = torch.load(ROOT / f"{c}.pt", weights_only=True)
    idx = r["indices"].numpy()
    return idx, r["pred"].numpy().astype(np.float64)


CUT_START = {"may16": "2024051600", "jun01": "2024060100", "jun16": "2024061600"}
W = {}
for c in CUTS:
    idx, p = load_cut(c)
    h = hours_all[idx]
    m3 = (h % 3) == 0
    assert min(times[idx]) >= CUT_START[c], c
    W[c] = dict(idx=idx[m3], pred=p[m3], y=Y[idx[m3]].astype(np.float64), h=h[m3],
                gfs=GFS_BIL[idx[m3]], all_idx=idx)
    # climatología horaria con datos estrictamente previos al corte
    prev = times < CUT_START[c]
    clim = np.stack([Y[prev & (hours_all == hh)].mean(0, dtype=np.float64) for hh in range(24)])
    W[c]["clim"] = clim[W[c]["h"]]
    # MOS ligero: GFS bilineal + residuo medio por celda×hora (pre-corte)
    resid = np.stack([(Y[prev & (hours_all == hh)] - GFS_BIL[prev & (hours_all == hh)]).mean(0) for hh in range(24)])
    W[c]["mos"] = W[c]["gfs"] + resid[W[c]["h"]]
    W[c]["resid_hour_cell"] = resid

oro = np.load(ROOT / "pred_val_orografico.npz")
ot = oro["times"].astype(str)
assert np.array_equal(ot, times[W["jun16"]["all_idx"]]), "orográfico no alineado con jun16"
ho = np.array([int(t[-2:]) for t in ot])
ORO = oro["pred"].astype(np.float64)[(ho % 3) == 0]

# ------------------------------------------------------------------ 1. por variable
section("1. DESCOMPOSICIÓN POR VARIABLE (horas 3h, REF oficial)")
OUT["by_var"] = {}
hdr = f"{'modelo':22s}{'corte':7s}{'score':>8s} " + " ".join(f"{'RMSE_' + v:>8s}" for v in VARS) + "  " + " ".join(
    f"{'%' + v:>6s}" for v in VARS)
print(hdr)
for c in CUTS:
    d = W[c]
    for name, p in [("Wilson final_r6d12", d["pred"]), ("GFS bilineal", d["gfs"]), ("Climatología", d["clim"]),
                    ("MOS celda×hora", d["mos"])] + ([("Orográfico(v1)+ridge", ORO)] if c == "jun16" else []):
        r = rmse(p - d["y"], (0, 1, 2))
        ratio = r / REF
        share = ratio / ratio.sum() * 100
        s = score_from_rmse(r)
        OUT["by_var"][f"{name}|{c}"] = dict(score=s, rmse=r.tolist(), ratio=ratio.tolist(), share=share.tolist())
        print(f"{name:22s}{c:7s}{s:8.5f} " + " ".join(f"{x:8.3f}" for x in r) + "  " + " ".join(
            f"{x:6.1f}" for x in share))
sw = [OUT["by_var"][f"Wilson final_r6d12|{c}"]["score"] for c in CUTS]
print(f"\nWilson media 3 cortes = {np.mean(sw):.5f}  ({' / '.join(f'{x:.5f}' for x in sw)})")
OUT["wilson_mean"] = float(np.mean(sw))

print("\nDeriva may16→jun16 (Δ ratio RMSE/REF; +=peor) y skill frente a climatología del corte:")
for k, v in enumerate(VARS):
    a = OUT["by_var"]["Wilson final_r6d12|may16"]["ratio"][k]
    b = OUT["by_var"]["Wilson final_r6d12|jun01"]["ratio"][k]
    cc = OUT["by_var"]["Wilson final_r6d12|jun16"]["ratio"][k]
    sk = [1 - OUT["by_var"][f"Wilson final_r6d12|{c}"]["rmse"][k] / OUT["by_var"][f"Climatología|{c}"]["rmse"][k]
          for c in CUTS]
    print(f"  {v}: ratio {a:.4f} → {b:.4f} → {cc:.4f} (Δ {cc - a:+.4f} ⇒ {-(cc - a) / 4:+.5f} score) | "
          f"skill vs clim {sk[0]:.3f} / {sk[1]:.3f} / {sk[2]:.3f}")
OUT["drift"] = {v: [OUT["by_var"][f"Wilson final_r6d12|{c}"]["ratio"][k] for c in CUTS] for k, v in enumerate(VARS)}

# ------------------------------------------------------------------ 2. horas
section("2. DESCOMPOSICIÓN HORARIA (Wilson; RMSE y sesgo pred−real)")
OUT["hourly"] = {}
for c in CUTS:
    d = W[c]
    print(f"\n[{c}]  hora: " + " ".join(f"{h:>7d}" for h in HOURS3))
    OUT["hourly"][c] = {}
    for k, v in enumerate(VARS):
        rr = [rmse(d["pred"][d["h"] == h, ..., k] - d["y"][d["h"] == h, ..., k], None) for h in HOURS3]
        bb = [(d["pred"][d["h"] == h, ..., k] - d["y"][d["h"] == h, ..., k]).mean() for h in HOURS3]
        OUT["hourly"][c][v] = dict(rmse=[float(x) for x in rr], bias=[float(x) for x in bb])
        print(f"  {v} RMSE " + " ".join(f"{x:7.3f}" for x in rr))
        print(f"  {v} bias " + " ".join(f"{x:+7.3f}" for x in bb))
print("\nTop-3 horas por RMSE (media de los 3 cortes):")
OUT["top_hours"] = {}
for v in VARS:
    m = np.mean([OUT["hourly"][c][v]["rmse"] for c in CUTS], 0)
    top = np.argsort(-m)[:3]
    OUT["top_hours"][v] = [(HOURS3[i], float(m[i])) for i in top]
    print(f"  {v}: " + ", ".join(f"{HOURS3[i]:02d}UTC ({m[i]:.3f})" for i in top) +
          f" | mín {HOURS3[int(np.argmin(m))]:02d}UTC ({m.min():.3f})")
# Contribución horaria al (1-score) — cuánto aporta cada hora al error total
print("\nContribución de cada hora al MSE normalizado total (Wilson, 3 cortes):")
tot = np.zeros(8)
for c in CUTS:
    d = W[c]
    for i, h in enumerate(HOURS3):
        tot[i] += sum(((d["pred"][d["h"] == h, ..., k] - d["y"][d["h"] == h, ..., k]) ** 2).mean() / REF[k] ** 2
                      for k in range(4))
print("  " + " ".join(f"{h:02d}:{x / tot.sum() * 100:5.1f}%" for h, x in zip(HOURS3, tot)))
OUT["hour_share"] = (tot / tot.sum()).tolist()

# ------------------------------------------------------------------ 3. espacial
section("3. DESCOMPOSICIÓN ESPACIAL / TOPOGRÁFICA (Wilson, 3 cortes juntos)")
P = np.concatenate([W[c]["pred"] for c in CUTS])
Yc = np.concatenate([W[c]["y"] for c in CUTS])
G = np.concatenate([W[c]["gfs"] for c in CUTS])
cell_r = rmse(P - Yc, 0)  # (70,35,4)
cell_ratio = cell_r / REF
cell_idx = cell_ratio.mean(-1)  # índice de error por celda (contribución a 1-score)
gfs_cell_idx = (rmse(G - Yc, 0) / REF).mean(-1)
# Δz efectivo (de los datos): T_gfs_bil − T_wrf en medias de pre-may16 → / 6.5 K/km
prev = times < "2024051600"
dz_eff = (GFS_BIL[prev, ..., 1].mean(0) - Y[prev, ..., 1].mean(0)) / 0.0065
print(f"corr(Δz proxy, Δz efectivo desde T) = {np.corrcoef(dz.ravel(), dz_eff.ravel())[0, 1]:.3f} "
      f"(pendiente {np.polyfit(dz.ravel(), dz_eff.ravel(), 1)[0]:.2f})")
covs = {"dem": dem, "dz": dz, "|dz|": np.abs(dz), "dz_eff": dz_eff, "|dz_eff|": np.abs(dz_eff), "pendiente": slope,
        "tpi": tpi, "lat": LA, "lon": LO}
OUT["spearman"] = {}
print(f"\nSpearman(RMSE/REF por celda, covariable) — n=2450")
print(f"{'cov':10s}" + " ".join(f"{v:>7s}" for v in VARS + ['índice', 'GFSidx']))
for nm, cv in covs.items():
    row = [spearman(cell_ratio[..., k].ravel(), cv.ravel()) for k in range(4)]
    row += [spearman(cell_idx.ravel(), cv.ravel()), spearman(gfs_cell_idx.ravel(), cv.ravel())]
    OUT["spearman"][nm] = row
    print(f"{nm:10s}" + " ".join(f"{x:+7.3f}" for x in row))

top = cell_idx >= np.percentile(cell_idx, 80)
OUT["top20"] = {}
print(f"\nTop 20% celdas ({top.sum()}) vs resto:")
for nm, cv in [("dem", dem), ("dz", dz), ("|dz|", np.abs(dz)), ("pendiente", slope), ("tpi", tpi)]:
    print(f"  {nm:10s} top {cv[top].mean():9.3f} | resto {cv[~top].mean():9.3f}")
    OUT["top20"][nm] = [float(cv[top].mean()), float(cv[~top].mean())]
share_top = (cell_idx[top] ** 2).sum() / (cell_idx ** 2).sum()
print(f"  el top 20% concentra {share_top * 100:.1f}% del error cuadrático normalizado")
print("  composición por región (top20 / dominio):")
for r in REGIONS:
    a, b = (region[top] == r).mean() * 100, (region == r).mean() * 100
    print(f"    {r:22s} {a:5.1f}% / {b:5.1f}%  (lift {a / max(b, 1e-9):.2f})")
    OUT["top20"][r] = [float(a), float(b)]

print("\nRMSE por región (Wilson, 3 cortes) y ratio vs GFS bilineal:")
OUT["by_region"] = {}
for r in REGIONS:
    m = region == r
    rr = rmse(P[:, m] - Yc[:, m], (0, 1))
    rg = rmse(G[:, m] - Yc[:, m], (0, 1))
    OUT["by_region"][r] = dict(rmse=rr.tolist(), score_local=score_from_rmse(rr), gfs=rg.tolist())
    print(f"  {r:22s} score_eq {score_from_rmse(rr):.4f} | RMSE " + " ".join(f"{x:6.3f}" for x in rr) +
          " | GFS " + " ".join(f"{x:6.3f}" for x in rg))

print("\nRMSE por banda de altitud (Wilson, 3 cortes) y sesgo por corte:")
OUT["by_band"] = {}
for b, (lo, hi) in enumerate(BANDS):
    m = band_of == b
    rr = rmse(P[:, m] - Yc[:, m], (0, 1))
    bias = {c: (W[c]["pred"][:, m] - W[c]["y"][:, m]).mean((0, 1)).tolist() for c in CUTS}
    OUT["by_band"][f"{lo}-{hi}"] = dict(n=int(m.sum()), rmse=rr.tolist(), bias=bias)
    print(f"  {lo:4d}-{hi:4d} m (n={m.sum():4d}) RMSE " + " ".join(f"{x:6.3f}" for x in rr) +
          " | bias may/jun01/jun16 " + "; ".join(
              ",".join(f"{x:+.2f}" for x in bias[c]) for c in CUTS))

# ------------------------------------------------------------------ 4. sesgo
section("4. SESGO SISTEMÁTICO (pred − real)")
OUT["bias"] = {}
for c in CUTS:
    d = W[c]
    e = d["pred"] - d["y"]
    b = e.mean((0, 1, 2))
    r = rmse(e, (0, 1, 2))
    bias2_share = b ** 2 / r ** 2
    # MSE = sesgo global² + sesgo por celda (var. espacial del sesgo) + sesgo por hora×celda + resto
    bc = e.mean(0)  # (70,35,4)
    bhc = np.stack([e[d["h"] == h].mean(0) for h in HOURS3])
    frac_cell = (bc ** 2).mean((0, 1)) / r ** 2
    frac_hc = np.array([(bhc[i] ** 2).mean((0, 1)) for i in range(8)]).mean(0) / r ** 2
    OUT["bias"][c] = dict(global_bias=b.tolist(), frac_global=bias2_share.tolist(), frac_cell=frac_cell.tolist(),
                          frac_hour_cell=frac_hc.tolist())
    print(f"[{c}] bias " + " ".join(f"{v}={x:+.3f}" for v, x in zip(VARS, b)) +
          " | %MSE sesgo global " + " ".join(f"{x * 100:4.1f}" for x in bias2_share) +
          " | %MSE sesgo celda " + " ".join(f"{x * 100:4.1f}" for x in frac_cell) +
          " | %MSE sesgo hora×celda " + " ".join(f"{x * 100:4.1f}" for x in frac_hc))


def apply_corr(d, corr):  # corr: dict(kind -> array) restado
    p = d["pred"] - corr
    p[..., 0] = np.clip(p[..., 0], 0, 100)
    return score_from_rmse(rmse(p - d["y"], (0, 1, 2)))


print("\nGanancia ORÁCULO (sesgo medido en el mismo corte; cota superior, NO alcanzable):")
OUT["bias_gain_oracle"] = {}
for c in CUTS:
    d = W[c]
    e = d["pred"] - d["y"]
    base = score_from_rmse(rmse(e, (0, 1, 2)))
    g = apply_corr(d, e.mean((0, 1, 2)))
    hh = np.stack([e[d["h"] == h].mean((0, 1, 2)) for h in HOURS3])
    gh = apply_corr(d, hh[np.searchsorted(HOURS3, d["h"])][:, None, None, :])
    bands = np.zeros((70, 35, 4))
    for b in range(len(BANDS)):
        bands[band_of == b] = e[:, band_of == b].mean((0, 1))
    gb = apply_corr(d, bands[None])
    hcell = np.stack([e[d["h"] == h].mean(0) for h in HOURS3])
    ghc = apply_corr(d, hcell[np.searchsorted(HOURS3, d["h"])])
    OUT["bias_gain_oracle"][c] = dict(base=base, glob=g - base, hora=gh - base, banda=gb - base, hora_celda=ghc - base)
    print(f"  {c}: base {base:.5f} | global {g - base:+.5f} | por hora {gh - base:+.5f} | por banda "
          f"{gb - base:+.5f} | por hora×celda {ghc - base:+.5f}")

print("\nGanancia REALISTA (sesgo del corte ANTERIOR, factor α):")
OUT["bias_gain_real"] = {}
for prev_c, c in [("may16", "jun01"), ("jun01", "jun16")]:
    ep = W[prev_c]["pred"] - W[prev_c]["y"]
    d = W[c]
    base = score_from_rmse(rmse(d["pred"] - d["y"], (0, 1, 2)))
    res = {}
    for a in (0.5, 1.0):
        res[f"glob_a{a}"] = apply_corr(d, a * ep.mean((0, 1, 2))) - base
        hh = np.stack([ep[W[prev_c]["h"] == h].mean((0, 1, 2)) for h in HOURS3])
        res[f"hora_a{a}"] = apply_corr(d, a * hh[np.searchsorted(HOURS3, d["h"])][:, None, None, :]) - base
        bands = np.zeros((70, 35, 4))
        for b in range(len(BANDS)):
            bands[band_of == b] = ep[:, band_of == b].mean((0, 1))
        res[f"banda_a{a}"] = apply_corr(d, a * bands[None]) - base
        hc = np.stack([ep[W[prev_c]["h"] == h].mean(0) for h in HOURS3])
        res[f"hcelda_a{a}"] = apply_corr(d, a * hc[np.searchsorted(HOURS3, d["h"])]) - base
    OUT["bias_gain_real"][c] = res
    print(f"  {prev_c}→{c}: " + " | ".join(f"{k} {v:+.5f}" for k, v in res.items()))
# Deriva solo en T (¿el sesgo de T crece?) — corrección por variable aislada
print("\nSesgo global por variable y corte (Wilson):")
for k, v in enumerate(VARS):
    print(f"  {v}: " + " → ".join(f"{OUT['bias'][c]['global_bias'][k]:+.3f}" for c in CUTS))

# ------------------------------------------------------------------ 5. Orográfico vs Wilson (jun16)
section("5. OROGRÁFICO(v1)+RIDGE vs WILSON en jun16 (diversidad)")
d = W["jun16"]
ew, eo = d["pred"] - d["y"], ORO - d["y"]
OUT["oro"] = {}
for k, v in enumerate(VARS):
    cr = np.corrcoef(ew[..., k].ravel(), eo[..., k].ravel())[0, 1]
    best = min(((w, rmse((1 - w) * ew[..., k] + w * eo[..., k], None)) for w in np.linspace(0, 1, 21)),
               key=lambda t: t[1])
    OUT["oro"][v] = dict(corr=float(cr), w_in_sample=float(best[0]), rmse_best=float(best[1]),
                         rmse_w=float(rmse(ew[..., k], None)), rmse_o=float(rmse(eo[..., k], None)))
    print(f"  {v}: corr residuos {cr:.3f} | RMSE W {rmse(ew[..., k], None):.3f} O {rmse(eo[..., k], None):.3f} | "
          f"mejor w_oro in-sample {best[0]:.2f} → {best[1]:.3f}")
rb = np.array([OUT["oro"][v]["rmse_best"] for v in VARS])
print(f"  score mezcla in-sample (OPTIMISTA, pesos elegidos en jun16): {score_from_rmse(rb):.5f} vs Wilson "
      f"{OUT['by_var']['Wilson final_r6d12|jun16']['score']:.5f}")
OUT["oro_blend_in_sample"] = score_from_rmse(rb)

# ------------------------------------------------------------------ 6. Fase 02 Q1: termodinámica
section("6. FASE 02 – Q1: ¿T_adiab y q conservada bajan el error base?")


def esat(Tk):  # hPa, Tetens sobre agua
    Tc = Tk - 273.15
    return 6.112 * np.exp(17.67 * Tc / (Tc + 243.5))


def p_of_z(z):
    return 1013.25 * np.exp(-z / 8000.0)


OUT["thermo"] = {}
for c in CUTS:
    prev = times < CUT_START[c]
    d = W[c]
    Tg, RHg = d["gfs"][..., 1], d["gfs"][..., 0]
    # Γ por hora ajustado pre-corte por MCO: (T_wrf − T_gfs_bil) = a_h − Γ_h·Δz
    gam = {}
    for h in HOURS3:
        sel = prev & (hours_all == h)
        diff = (Y[sel, ..., 1] - GFS_BIL[sel, ..., 1]).mean(0)
        A = np.column_stack([np.ones(dz.size), -dz.ravel()])
        gam[h] = np.linalg.lstsq(A, diff.ravel(), rcond=None)[0]
    gh = np.array([gam[h][1] for h in d["h"]])[:, None, None]
    ah = np.array([gam[h][0] for h in d["h"]])[:, None, None]
    variants = {
        "T bilineal": Tg,
        "T − 6.5K/km·Δz": Tg - 0.0065 * dz,
        "T − Γ_h·Δz (+a_h)": Tg + ah - gh * dz,
        "T MOS celda×hora": d["mos"][..., 1],
        "T MOS + Γ6.5 (idéntico si Γ fijo)": None,
    }
    # MOS con Γ fijo = MOS (el intercepto por celda absorbe Γ·Δz): se verifica numéricamente
    res_adi = np.stack([(Y[prev & (hours_all == hh)][..., 1] -
                         (GFS_BIL[prev & (hours_all == hh)][..., 1] - 0.0065 * dz)).mean(0) for hh in range(24)])
    variants["T MOS + Γ6.5 (idéntico si Γ fijo)"] = Tg - 0.0065 * dz + res_adi[d["h"]]
    # RH por conservación de q (p por altura)
    def rh_q(RH, T):
        e_g = RH / 100 * esat(T)
        q_g = 0.622 * e_g / (p_of_z(dem_gfs) - 0.378 * e_g)
        pw = p_of_z(dem)
        e_new = q_g * pw / (0.622 + 0.378 * q_g)
        return np.clip(100 * e_new / esat(T - 0.0065 * dz), 0, 100)

    RH_q = rh_q(RHg, Tg)
    res_q = np.stack([(Y[sel, ..., 0] - rh_q(GFS_BIL[sel, ..., 0], GFS_BIL[sel, ..., 1])).mean(0)
                      for sel in (prev & (hours_all == hh) for hh in range(24))])
    rv = {
        "RH bilineal": RHg,
        "RH q-conservada": RH_q,
        "RH MOS celda×hora": d["mos"][..., 0],
        "RH q + MOS celda×hora": np.clip(RH_q + res_q[d["h"]], 0, 100),
    }
    OUT["thermo"][c] = {}
    print(f"[{c}]  Γ_h (K/km): " + " ".join(f"{h:02d}:{gam[h][1] * 1000:5.2f}" for h in HOURS3))
    for nm, v in {**variants, **rv}.items():
        k = 1 if nm.startswith("T") else 0
        r = rmse(v - d["y"][..., k], None)
        OUT["thermo"][c][nm] = float(r)
        print(f"     {nm:36s} RMSE {r:7.3f}")
    OUT["thermo"][c]["gamma_h"] = {h: float(gam[h][1] * 1000) for h in HOURS3}

json.dump(OUT, open(ROOT / "docs" / "bitacora_fases" / "auditoria_numeros.json", "w"), indent=1, default=float)
print("\nOK -> docs/bitacora_fases/auditoria_numeros.json")
