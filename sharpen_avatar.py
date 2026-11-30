from collections import deque

import numpy as np
from PIL import Image, ImageEnhance, ImageFilter, ImageOps


source = Image.open("avata-original.jpg").convert("RGB")
source = ImageOps.autocontrast(source, cutoff=0.3)
source = ImageEnhance.Contrast(source).enhance(1.08)
source = ImageEnhance.Sharpness(source).enhance(1.45)
source = source.filter(ImageFilter.UnsharpMask(radius=1.2, percent=180, threshold=2))

rgb = np.asarray(source)
maximum = rgb.max(axis=2)
minimum = rgb.min(axis=2)
is_black = (maximum < 48) & ((maximum - minimum) < 35)

height, width = is_black.shape
transparent = np.zeros((height, width), dtype=bool)
queue = deque()


def add_edge(y, x):
    if is_black[y, x] and not transparent[y, x]:
        transparent[y, x] = True
        queue.append((y, x))


for x in range(width):
    add_edge(0, x)
    add_edge(height - 1, x)

for y in range(height):
    add_edge(y, 0)
    add_edge(y, width - 1)

while queue:
    y, x = queue.popleft()
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            yy = y + dy
            xx = x + dx
            if 0 <= yy < height and 0 <= xx < width:
                if is_black[yy, xx] and not transparent[yy, xx]:
                    transparent[yy, xx] = True
                    queue.append((yy, xx))

alpha = (~transparent).astype(np.uint8) * 255
alpha = Image.fromarray(alpha, "L").filter(ImageFilter.GaussianBlur(0.35))

result = Image.merge(
    "RGBA",
    (
        source.getchannel("R"),
        source.getchannel("G"),
        source.getchannel("B"),
        alpha,
    ),
)
result.save("avata.png", compress_level=3)
