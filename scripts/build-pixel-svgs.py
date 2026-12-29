#!/usr/bin/env python3
"""Build crisp, low-cost GBA-style SVG sprites from the retained WebP art."""

from pathlib import Path
from PIL import Image
import html
import json
import time

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public/pokemon-pixel"
BASE = ROOT / "public/pokemon"
GRID = 192
VIEW = 192
SPRITE_SIZE = 144
PALETTE_SIZE = 16
GSC_OUTLINE = (16, 16, 16)


def esc(value):
    return html.escape(str(value), quote=True)


def hex_color(rgb):
    # Keep the saturated, limited palette used by the homepage banner sprites.
    return "#" + "".join(f"{max(0, min(255, round(channel / 8) * 8)):02x}" for channel in rgb)


def darken(rgb):
    return GSC_OUTLINE


def nearest_palette(image, mask):
    """Quantize only visible pixels so transparent black cannot consume the palette."""
    visible = [image.getpixel((x, y)) for y in range(VIEW) for x in range(VIEW) if mask.getpixel((x, y))]
    if not visible:
        return image
    sample = Image.new("RGB", (len(visible), 1))
    sample.putdata(visible)
    palette = sample.quantize(colors=PALETTE_SIZE, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    return image.quantize(palette=palette, dither=Image.Dither.NONE).convert("RGB")


def is_edge(mask, x, y):
    return any(
        xx < 0 or yy < 0 or xx >= VIEW or yy >= VIEW or not mask[xx, yy]
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))
        for xx, yy in [(x + dx, y + dy)]
    )


def make_svg(source: Path, dest: Path, title: str, link: str, shiny: bool):
    source_image = Image.open(source).convert("RGBA")
    alpha = source_image.getchannel("A")
    bbox = alpha.getbbox()
    if bbox:
        source_image = source_image.crop(bbox)

    scale = min(SPRITE_SIZE / source_image.width, SPRITE_SIZE / source_image.height)
    size = (max(1, round(source_image.width * scale)), max(1, round(source_image.height * scale)))
    # Nearest-neighbor is intentional. It produces hard pixel boundaries without blur.
    sprite = source_image.resize(size, Image.Resampling.NEAREST)
    canvas = Image.new("RGBA", (GRID, GRID), (0, 0, 0, 0))
    canvas.alpha_composite(sprite, ((GRID - size[0]) // 2, (GRID - size[1]) // 2))
    px = Image.new("RGBA", (VIEW, VIEW), (0, 0, 0, 0))
    px.alpha_composite(canvas, ((VIEW - GRID) // 2, (VIEW - GRID) // 2))

    # Remove anti-aliased edge pixels. Every visible SVG tile is fully opaque.
    visible = Image.eval(px.getchannel("A"), lambda value: 255 if value >= 128 else 0)
    rgb = Image.new("RGB", (VIEW, VIEW), (0, 0, 0))
    rgb.paste(px, mask=visible)
    quantized = nearest_palette(rgb, visible)
    mask = visible.load()
    pixels = quantized.load()

    runs = {}
    for y in range(VIEW):
        x = 0
        while x < VIEW:
            if not mask[x, y]:
                x += 1
                continue
            color = darken(pixels[x, y]) if is_edge(mask, x, y) else pixels[x, y]
            key = hex_color(color)
            end = x + 1
            while end < VIEW and mask[end, y]:
                next_color = darken(pixels[end, y]) if is_edge(mask, end, y) else pixels[end, y]
                if hex_color(next_color) != key:
                    break
                end += 1
            runs.setdefault(key, []).append(f"M{x} {y}h{end - x}v1H{x}z")
            x = end

    paths = "".join(f'<path fill="{color}" d="{"".join(data)}"/>' for color, data in runs.items())
    title = esc(title)
    link = esc(link)
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192" role="img" aria-labelledby="title desc" shape-rendering="crispEdges" data-pokemon-link="{link}" data-shiny="{'true' if shiny else 'false'}" data-pixel-style="gsc-hd">
<title id="title">{title}</title><desc id="desc">GBA 像素风宝可梦图像，点击查看图鉴档案。</desc>
<style>
.sprite{{transform-box:fill-box;transform-origin:center}}
svg:hover .sprite{{animation:gba-pop .34s steps(2,end) infinite;cursor:pointer}}
@keyframes gba-pop{{0%,100%{{transform:scale(1)}}50%{{transform:scale(1.045)}}}}
@media (prefers-reduced-motion:reduce){{svg:hover .sprite{{animation:none}}}}
</style><g class="sprite">{paths}</g></svg>'''
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(svg, encoding="utf-8")


pokemon = json.loads((ROOT / "src/data/pokemon.json").read_text())
variants = json.loads((ROOT / "src/data/variants.json").read_text())
jobs = []
for item in pokemon:
    jobs.append((BASE / f'{item["id"]}.webp', OUT / f'{item["id"]}.svg', f'{item["zhName"]} {item["name"]}', f'/pokemon/{item["slug"]}/', False))
for item in variants:
    for shiny, suffix in ((False, ""), (True, "-shiny")):
        jobs.append((BASE / "forms" / f'{item["id"]}{suffix}.webp', OUT / "forms" / f'{item["id"]}{suffix}.svg', f'{item["zhName"]} {item["name"]}' + (" 异色" if shiny else ""), f'/variants/form/{item["slug"]}/', shiny))

start = time.time()
failed = []
for number, (source, dest, title, link, shiny) in enumerate(jobs, 1):
    try:
        if not source.exists():
            raise FileNotFoundError(source)
        make_svg(source, dest, title, link, shiny)
    except Exception as error:
        failed.append((str(source), str(error)))
    if number % 200 == 0:
        print(f'{number}/{len(jobs)} elapsed={time.time() - start:.1f}s failed={len(failed)}', flush=True)

files = list(OUT.rglob("*.svg"))
print("generated", len(jobs), "failed", failed[:5], "svg_files", len(files), "bytes", sum(path.stat().st_size for path in files))
if failed:
    raise SystemExit(1)
