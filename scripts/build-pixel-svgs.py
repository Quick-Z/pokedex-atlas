#!/usr/bin/env python3
from pathlib import Path
from PIL import Image, ImageOps
import json, html, math, time

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'public/pokemon-pixel'
BASE=ROOT/'public/pokemon'
OUT.mkdir(parents=True, exist_ok=True)

def esc(v): return html.escape(str(v), quote=True)

def palette_color(rgb, alpha=1.0):
    r,g,b=rgb
    # Keep the GBA palette warm and reduce tiny photographic color noise.
    r=round(r/8)*8; g=round(g/8)*8; b=round(b/8)*8
    return f'#{max(0,min(255,r)):02x}{max(0,min(255,g)):02x}{max(0,min(255,b)):02x}'

def make_svg(source: Path, dest: Path, title: str, link: str, shiny: bool):
    im=Image.open(source).convert('RGBA')
    alpha=im.getchannel('A')
    bbox=alpha.getbbox()
    if bbox:
        im=im.crop(bbox)
    # Preserve a small transparent breathing room around each sprite.
    side=max(im.width, im.height)
    pad=max(4, int(side*.06))
    canvas=Image.new('RGBA',(side+pad*2,side+pad*2),(0,0,0,0))
    canvas.alpha_composite(im,((canvas.width-im.width)//2,(canvas.height-im.height)//2))
    canvas.thumbnail((56,56),Image.Resampling.LANCZOS)
    px=Image.new('RGBA',(64,64),(0,0,0,0))
    px.alpha_composite(canvas,((64-canvas.width)//2,(64-canvas.height)//2))
    # Quantize RGB while retaining alpha to make the sprite feel like a GBA tile.
    rgb=Image.new('RGB',px.size,(0,0,0)); rgb.paste(px,mask=px.getchannel('A'))
    quant=rgb.quantize(colors=24,method=Image.Quantize.MEDIANCUT).convert('RGB')
    rgba=px.load(); q=quant.load()
    runs={}
    for y in range(64):
        x=0
        while x<64:
            a=rgba[x,y][3]
            if a<32:
                x+=1; continue
            edge=False
            for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)):
                xx,yy=x+dx,y+dy
                if xx<0 or yy<0 or xx>=64 or yy>=64 or rgba[xx,yy][3]<32:
                    edge=True; break
            color=q[x,y]
            if edge: color=tuple(max(0,int(c*.62)) for c in color)
            opacity=round(a/255,2)
            key=(palette_color(color),opacity)
            endrun=x+1
            while endrun<64:
                aa=rgba[endrun,y][3]
                if aa<32: break
                edge2=False
                for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)):
                    xx,yy=endrun+dx,y+dy
                    if xx<0 or yy<0 or xx>=64 or yy>=64 or rgba[xx,yy][3]<32:
                        edge2=True; break
                c2=q[endrun,y]
                if edge2: c2=tuple(max(0,int(c*.62)) for c in c2)
                k2=(palette_color(c2),round(aa/255,2))
                if k2!=key: break
                endrun+=1
            runs.setdefault(key,[]).append(f'M{x} {y}h{endrun-x}v1H{x}z')
            x=endrun
    paths=[]
    for (color,opacity),ds in runs.items():
        extra=f' fill-opacity="{opacity}"' if opacity<.99 else ''
        paths.append(f'<path fill="{color}"{extra} d="{"".join(ds)}"/>')
    rects=''.join(paths)
    title=esc(title); link=esc(link)
    svg=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-labelledby="title desc" shape-rendering="crispEdges" data-pokemon-link="{link}" data-shiny="{'true' if shiny else 'false'}">
<title id="title">{title}</title><desc id="desc">GBA 像素风宝可梦图像，点击查看图鉴档案。</desc>
<style>
:root{{--sprite-shadow:#17213d}}
.sprite{{transform-box:fill-box;transform-origin:center;animation:gba-bob 1.35s steps(2,end) infinite}}
svg:hover .sprite{{animation:gba-pop .42s steps(3,end) infinite;cursor:pointer}}
@keyframes gba-bob{{0%,100%{{transform:translateY(0)}}50%{{transform:translateY(-1px)}}}}
@keyframes gba-pop{{0%,100%{{transform:scale(1)}}50%{{transform:scale(1.045)}}}}
@media (prefers-reduced-motion:reduce){{.sprite,svg:hover .sprite{{animation:none}}}}
</style><g class="sprite">{''.join(rects)}</g></svg>'''
    dest.parent.mkdir(parents=True,exist_ok=True)
    dest.write_text(svg,encoding='utf-8')

pokemon=json.loads((ROOT/'src/data/pokemon.json').read_text())
variants=json.loads((ROOT/'src/data/variants.json').read_text())
jobs=[]
for item in pokemon:
    jobs.append((BASE/f'{item["id"]}.webp',OUT/f'{item["id"]}.svg',f'{item["zhName"]} {item["name"]}',f'/pokemon/{item["slug"]}/',False))
for item in variants:
    for shiny,suffix in ((False,''),(True,'-shiny')):
        jobs.append((BASE/'forms'/f'{item["id"]}{suffix}.webp',OUT/'forms'/f'{item["id"]}{suffix}.svg',f'{item["zhName"]} {item["name"]}'+(' 异色' if shiny else ''),f'/variants/form/{item["slug"]}/',shiny))
start=time.time(); failed=[]
for n,(source,dest,title,link,shiny) in enumerate(jobs,1):
    try:
        if not source.exists(): raise FileNotFoundError(source)
        make_svg(source,dest,title,link,shiny)
    except Exception as e:
        failed.append((str(source),str(e)))
    if n%200==0: print(f'{n}/{len(jobs)} elapsed={time.time()-start:.1f}s failed={len(failed)}',flush=True)
print('generated',len(jobs),'failed',failed[:5],'svg_files',len(list(OUT.rglob('*.svg'))),'bytes',sum(x.stat().st_size for x in OUT.rglob('*.svg')))
if failed: raise SystemExit(1)
