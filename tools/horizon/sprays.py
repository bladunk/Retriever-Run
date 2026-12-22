"""Original, cutout branchlets. Each cell points up from bottom centre."""
from math import sin, cos, pi
from random import Random

from PIL import Image, ImageDraw

rng = Random(135)
r = rng.uniform
atlas = Image.new('RGBA', (2048, 2048))
for cell in range(4):
    tile = Image.new('RGBA', (2048, 2048))
    draw = ImageDraw.Draw(tile)

    def stroke(x, y, a, length, width, tint, blade=False):
        dx, dy = sin(a), -cos(a)
        points = [(x + dx * length * h + dy * width * w, y + dy * length * h - dx * width * w)
                  for h, w in [(0, 0), (.38, -.9), (.7, -.65), (1, 0), (.55, .9)]]
        c = round(tint)
        draw.polygon(points, fill=(c, c, c))
        end = x + length * dx, y + length * dy
        if blade:
            draw.line([(x, y), end], fill=(c + 18,) * 3, width=3)
        return end

    def stem(x, y, a, length, depth):
        n = [10, 11, 6, 12][cell] if depth else 9
        for i in range(n):
            a += r(-.14, .14)
            dx, dy = sin(a), -cos(a)
            ex, ey = x + dx * length/n, y + dy * length/n
            draw.line([(x, y), (ex, ey)], (94, 82, 64), width=int((1.2 - i/n)*(4 + 5*depth)))
            x, y = ex, ey
            side = (-1)**i
            if depth:
                b = side*r(.65, 1.24)
                stem(x, y, a+b, length*r(.41,.65)*(1-.58*i/n), depth-1)
            elif cell == 0:
                tint = r(126,235)
                for j in [-1,0,1]:
                    stroke(x,y,a+j*r(.45,1.15), r(92,170),r(24,57),tint+r(-12,12),True)
            else:
                for j in range(9):
                    stroke(x+r(-17,17),y+r(-16,16),a+r(-1.35,1.35),
                           r(70,142),r(4,15),r(106,239))

    if cell < 2:
        stem(1024,2024,0,1500,2)
    elif cell == 2:
        for i in range(120):
            x = r(420,1628)
            y = 2040
            for j in range(rng.randrange(5,32)):
                x,y = stroke(x,y,r(-.43,.43),r(47,65),r(4,13),r(137,240))
    else:
        for i in range(105):
            a = r(-.95,.95)
            x,y = r(478,1570),2040
            size = r(480,1840)
            tint = r(130,239)
            for j in range(10):
                x,y = stroke(x,y,a*j*.16,size/10+6, r(9,20)*(1-j*.085),tint*(.5+.05*j))
    atlas.paste(tile.resize((1024,1024),Image.Resampling.LANCZOS),(cell%2*1024,cell//2*1024))
atlas.save('maps/sprays.webp',quality=90)
