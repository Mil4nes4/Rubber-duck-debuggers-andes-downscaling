"""CNN que corrige el pronóstico GFS interpolado en la grilla WRF."""

from functools import partial

import torch.nn.functional as F

import starter
from prueba_hora_peso import run_experiment


class ResidualNet(starter.Net):
    def __init__(self, grid, dem, stats):
        super().__init__(grid, dem, inputs=36, onehot=True)
        for key in ("mu_x", "sd_x", "clim", "anomaly_sd"):
            self.register_buffer(key, stats[key], persistent=False)

    def forward(self, x, hour, extra=None):
        current = x[:, -1] * self.sd_x + self.mu_x
        local = F.grid_sample(
            current.permute(0, 3, 1, 2), self.grid.expand(len(x), -1, -1, -1),
            align_corners=True, padding_mode="border",
        ).permute(0, 2, 3, 1)
        baseline = (local - self.clim[hour]) / self.anomaly_sd
        return baseline + super().forward(x, hour, extra)


def build(grid, stats, options, fallback):
    if not options.get("residual_gfs"):
        return fallback(grid, stats, options)
    dem = ((grid["dem"] - stats["dem_mean"]) / stats["dem_sd"])[None, None]
    return ResidualNet(grid["interpolation"], dem, stats)


if __name__ == "__main__":
    starter.build = partial(build, fallback=starter.build)
    run_experiment("residuo_gfs_hora_peso",
                   {"onehot": True, "recent": True, "residual_gfs": True}, epochs=25)
