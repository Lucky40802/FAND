#!/usr/bin/env python3
# Removes the campaign owner's pencil roads from a hand-drawn map, so the site can draw its own trade routes over it.
#
# A pixel is a pencil stroke when it is a thin grey line darker than the parchment around it (a local median filter),
# with no colour nearby: the coastlines, rivers, forests, mountains, icons and text are kept. The removed pixels are
# refilled from the surrounding parchment (a normalized box blur).
#
# Usage (from the tools folder):  python3 generators/cleanmaproads.py data/maps/world.jpg data/maps/world-clean.jpg
# Needs numpy and Pillow. Rerunning it on the same input gives the same output.
import sys
import numpy as np
from PIL import Image, ImageFilter


def box(x, k):
    # separable box sum over a (2k+1) window, edge-padded
    p = np.pad(x, ((k, k), (k, k)) + ((0, 0),) * (x.ndim - 2), mode='edge')
    c = np.cumsum(p, axis=0)
    x1 = c[2 * k:] - np.concatenate([np.zeros_like(c[:1]), c[:-2 * k - 1]], 0)
    c = np.cumsum(x1, axis=1)
    return c[:, 2 * k:] - np.concatenate([np.zeros_like(c[:, :1]), c[:, :-2 * k - 1]], 1)


def clean(src, dst):
    a = np.asarray(Image.open(src).convert('RGB')).astype(float)
    mx, mn = a.max(-1), a.min(-1)
    lum = a.mean(-1)
    H, W = lum.shape
    med = np.asarray(Image.fromarray(lum.astype(np.uint8)).filter(ImageFilter.MedianFilter(15))).astype(float)
    darker = (med - lum) > 8                       # thinner and darker than the local parchment
    grey = ((mx - mn) < 36) & (lum > 92) & (lum < 200)  # low colour: pencil, not ink, water, or forest
    colour = ((mx - mn) >= 40) | (lum <= 92)         # coast ink, water, rivers, forests, icons, text
    near = np.asarray(Image.fromarray((colour * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))) > 0
    mask = darker & grey & ~near
    b = 40
    mask[:b, :] = mask[-b:, :] = False
    mask[:, :b] = mask[:, -b:] = False
    mask = np.asarray(Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3))) > 0
    keep = (~mask).astype(float)
    out = a.copy()
    k = 9
    num = np.stack([box(np.where(mask, 0, a[..., c]), k) for c in range(3)], -1)
    den = box(keep, k) + 1e-6
    out[mask] = (num / den[..., None])[mask]
    Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).save(dst, quality=92)
    print(f'{src} -> {dst}: {int(mask.sum())} stroke pixels of {H * W} removed')


if __name__ == '__main__':
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    clean(sys.argv[1], sys.argv[2])
