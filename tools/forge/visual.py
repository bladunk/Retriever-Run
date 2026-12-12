"""Rank horizontal repeats and abrupt scanline changes in matched trail crops."""
import json
import sys

import numpy as np
from PIL import Image


def probe(path):
    with Image.open(path) as im:
        a = np.asarray(im.convert('L'), dtype=float)
    h, w = a.shape
    if min(h, w) < 32:
        raise ValueError("crop must be at least 32x32")
    # Remove slow vertical illumination changes before horizontal correlation.
    residual = a - a.mean(axis=1, keepdims=True)
    peaks = []
    for lag in range(8, min(w//2, 256)+1):
        x, y = residual[:, :-lag], residual[:, lag:]
        denom = np.sqrt((x*x).sum() * (y*y).sum())
        if denom:
            peaks.append((float((x*y).sum()/denom), lag))
    edge = np.abs(np.diff(a, axis=0)).mean(axis=1)
    return dict(file=str(path), correlation_and_lag_px=sorted(peaks, reverse=True)[:3],
                strongest_boundary_y=int(edge.argmax())+1 if edge.max() else None,
                boundary_strength=float(edge.max()), median_strength=float(np.median(edge)))


if __name__ == '__main__':
    print(json.dumps([probe(p) for p in sys.argv[1:]], indent=2))
