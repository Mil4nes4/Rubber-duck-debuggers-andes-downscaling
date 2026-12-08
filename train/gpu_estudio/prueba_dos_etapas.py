"""Corrección del GFS grueso seguida de refinamiento condicionado al terreno."""

from functools import partial

import torch
from torch import nn
from torch.nn import functional as F

import starter
from prueba_hora_peso import run_experiment


class TwoStage(nn.Module):
    def __init__(self, grid, stats, lags):
        super().__init__()
        self.register_buffer("grid", grid["interpolation"], persistent=False)
        for key in ("mu_x", "sd_x", "clim", "anomaly_sd"):
            self.register_buffer(key, stats[key], persistent=False)
        dem = grid["dem"]
        north, east = torch.gradient(dem, spacing=(3000.0, 3000.0))
        slope = torch.hypot(north, east)
        bearing_scale = slope.clamp_min(1e-5)
        terrain = torch.stack(((dem - stats["dem_mean"]) / stats["dem_sd"],
                               slope, north / bearing_scale, east / bearing_scale))
        self.register_buffer("terrain", terrain[None], persistent=False)

        inputs = 5 * len(lags) + 24
        self.enc = nn.Sequential(nn.Conv2d(inputs, 48, 3, padding=1), nn.GELU(),
                                 nn.Conv2d(48, 48, 3, padding=1), nn.GELU(),
                                 nn.Conv2d(48, 24, 3, padding=1), nn.GELU())
        self.coarse_delta = nn.Conv2d(24, 4, 1)
        self.fine = nn.Sequential(nn.Conv2d(56, 48, 3, padding=1), nn.GELU(),
                                  nn.Conv2d(48, 32, 3, padding=1), nn.GELU())
        self.wind = nn.Conv2d(32, 2, 1)
        self.thermo = nn.Conv2d(32, 2, 1)
        for head in (self.coarse_delta, self.wind, self.thermo):
            nn.init.zeros_(head.weight)
            nn.init.zeros_(head.bias)

    def forward(self, x, hour, extra=None):
        batch, lags, height, width, _ = x.shape
        # The current field always exists. Missing lags are zero and carry a mask.
        if extra is None:
            extra = x.new_ones((batch, lags, height, width))
        fields = x.permute(0, 1, 4, 2, 3).reshape(batch, 4 * lags, height, width)
        clock = F.one_hot(hour, 24).to(x.dtype)[:, :, None, None].expand(-1, -1, height, width)
        regional = self.enc(torch.cat((fields, extra, clock), dim=1))
        corrected = x[:, -1].permute(0, 3, 1, 2) + self.coarse_delta(regional)
        fine = F.grid_sample(torch.cat((corrected, regional, clock), dim=1),
                             self.grid.expand(batch, -1, -1, -1),
                             padding_mode="border", align_corners=True)
        base = fine[:, :4].permute(0, 2, 3, 1) * self.sd_x + self.mu_x
        # El decodificador solo corrige el detalle que falta en la base interpolada.
        local = self.fine(torch.cat((fine, self.terrain.expand(batch, -1, -1, -1)), dim=1))
        delta = torch.cat((self.thermo(local), self.wind(local)), dim=1).permute(0, 2, 3, 1)
        return (base - self.clim[hour]) / self.anomaly_sd + delta


def build(grid, stats, options, fallback):
    if not options.get("two_stage"):
        return fallback(grid, stats, options)
    return TwoStage(grid, stats, options.get("lags", (2, 1, 0)))


class MaskedData(starter.Data):
    def inputs(self, normalization, rows, options, shifted=False):
        x, hours, extra = super().inputs(normalization, rows, options, shifted)
        if not options.get("two_stage"):
            return x, hours, extra
        lags = options.get("lags", (2, 1, 0))
        valid = torch.stack([torch.from_numpy(self.lags[lag][rows] != rows)
                             if lag else torch.ones(len(rows), dtype=torch.bool)
                             for lag in lags], dim=1)
        mask = valid[:, :, None, None]
        return x.masked_fill(~mask[..., None], 0), hours, mask.to(x.dtype).expand(-1, -1, *x.shape[2:4])


def run_variant(name, **options):
    starter.build = partial(build, fallback=starter.build)
    starter.Data = MaskedData
    run_experiment(name, {"two_stage": True, "onehot": True, **options}, epochs=25)


if __name__ == "__main__":
    run_variant("dos_etapas", recent=True)
