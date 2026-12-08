"""Agrega contexto regional al encoder de la CNN con una conexión tipo U-Net."""

from functools import partial

import torch
from torch import nn
import torch.nn.functional as F

import starter
from prueba_hora_peso import run_experiment


class RegionalContext(nn.Module):
    def __init__(self, width):
        super().__init__()
        self.down = nn.Sequential(
            nn.Conv2d(width, width, 3, stride=2, padding=1), nn.GELU(),
            nn.Conv2d(width, width, 3, padding=1), nn.GELU(),
            nn.Conv2d(width, width, 3, padding=1),
        )

    def forward(self, local):
        regional = F.interpolate(self.down(local), size=local.shape[-2:],
                                 mode="bilinear", align_corners=False)
        return F.gelu(local + regional)


def build(grid, stats, options, fallback):
    model = fallback(grid, stats, options)
    if options.get("regional_context"):
        model.enc.append(RegionalContext(model.enc[0].out_channels))
    return model.to(memory_format=torch.channels_last)


if __name__ == "__main__":
    starter.build = partial(build, fallback=starter.build)
    run_experiment("contexto_multiescala",
                   {"onehot": True, "recent": True, "regional_context": True}, epochs=25)
