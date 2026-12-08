"""Reproject Natural Earth's physical relief into the expedition's portrait atlas."""
from pathlib import Path
import math
import sys
import zipfile

import numpy as np
from PIL import Image, ImageFilter
from scipy.ndimage import map_coordinates

W, H = 1080, 1920
CENTER_LONGITUDE = -103.5
PHI0 = math.radians(41)
P1, P2 = map(math.radians, (30, 52))
CONE = math.log(math.cos(P1) / math.cos(P2)) / math.log(
    math.tan(math.pi / 4 + P2 / 2) / math.tan(math.pi / 4 + P1 / 2))
FACTOR = math.cos(P1) * math.tan(math.pi / 4 + P1 / 2) ** CONE / CONE
ORIGIN_RADIUS = FACTOR / math.tan(math.pi / 4 + PHI0 / 2) ** CONE
SCALE, ORIGIN_X, ORIGIN_Y = 1570, 480, 1080

# Broad waypoints are editorial approximations in the canonical territory order.
POINTS = [
    (-91.4,29.2), (-91.2,30.5), (-90.4,33.0), (-91.4,34.7), (-93.1,36.6),
    (-94.6,40.6), (-99.0,41.3), (-101.6,42.4), (-100.7,44.9), (-99.7,47.1),
    (-99.1,49.8), (-104.6,51.6), (-108.1,54.0), (-114.4,52.0), (-117.1,52.2),
]


def project(longitude, latitude):
    rho = FACTOR / math.tan(math.pi / 4 + math.radians(latitude) / 2) ** CONE
    theta = CONE * math.radians(longitude - CENTER_LONGITUDE)
    return ORIGIN_X + SCALE * rho * math.sin(theta), ORIGIN_Y - SCALE * (ORIGIN_RADIUS - rho * math.cos(theta))


def create_atlas(archive, destination):
    with zipfile.ZipFile(archive) as product:
        raster = next(name for name in product.namelist() if name.endswith('.tif'))
        with product.open(raster) as source:
            relief = Image.open(source).convert('RGB')
    # Take the North American portion once and project numerically per output pixel.
    width, height = relief.size
    x0, x1 = round(width * 35 / 360), round(width * 128 / 360)
    y0, y1 = round(height * 2 / 180), round(height * 103 / 180)
    rgb = np.asarray(relief.crop((x0, y0, x1, y1)))
    yi, xi = np.mgrid[:H, :W].astype(np.float32)
    x = (xi - ORIGIN_X) / SCALE
    y = ORIGIN_RADIUS + (yi - ORIGIN_Y) / SCALE
    rho = np.hypot(x, y)
    longitude = np.rad2deg(np.arctan2(x, y) / CONE) + CENTER_LONGITUDE
    latitude = np.rad2deg(2 * np.arctan((FACTOR / rho) ** (1 / CONE)) - math.pi / 2)
    coords = ((90 - latitude) / 180 * height - .5 - y0, (longitude + 180) / 360 * width - .5 - x0)
    raw = np.stack([map_coordinates(rgb[:,:,channel], coords, order=1, mode='nearest') for channel in range(3)], -1)
    raw = raw.astype(np.float32) / 255
    r, g, b = np.moveaxis(raw, -1, 0)
    ocean = np.clip((b - r - .024) * 10, 0, 1)
    intensity = .24*r + .58*g + .18*b
    terrain = np.array([113,125,97]) + intensity[:,:,None] * np.array([115,111,104])
    water = np.array([158,178,166]) + intensity[:,:,None] * np.array([56,53,50])
    pixels = terrain * (1-ocean[:,:,None]) + water * ocean[:,:,None]
    # Low-frequency paper variation and fine fibres are deterministic.
    rng = np.random.default_rng(20231)
    grain = rng.normal(0, 1.15, (H,W))
    cloud = Image.fromarray(rng.integers(75,175,(35,23),dtype=np.uint8)).resize((W,H), Image.Resampling.BICUBIC).filter(ImageFilter.GaussianBlur(14))
    paper = (np.asarray(cloud).astype(np.float32) - 124) * .16
    pixels += (grain + paper)[:,:,None]
    Image.fromarray(np.uint8(np.clip(pixels,0,255))).save(destination, quality=95, subsampling=0)


if __name__ == '__main__':
    create_atlas(Path(sys.argv[1]), Path(sys.argv[2]))
