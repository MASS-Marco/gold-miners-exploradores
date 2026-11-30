"""Gera as páginas de leitura e ícones locais. Requer mistune e Pillow somente aqui."""
from pathlib import Path
import re
import unicodedata
import mistune
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
markdown = mistune.create_markdown(escape=False, plugins=['table'])
for slug, title in [('manual', 'Manual de exploração'), ('analise', 'Gold Miners em outras tecnologias'), ('apresentacao', 'Roteiro de demonstração e discussão')]:
    body = markdown((ROOT / 'docs' / f'{slug}.md').read_text(encoding='utf-8'))
    def heading(match):
        label = re.sub('<[^>]+>', '', match.group(2))
        anchor = unicodedata.normalize('NFKD', label).encode('ascii', 'ignore').decode().lower()
        anchor = re.sub(r'[^a-z0-9]+', '-', anchor).strip('-')
        return f'<h{match.group(1)} id="{anchor}">{match.group(2)}</h{match.group(1)}>'
    body = re.sub(r'<h([1-6])>(.*?)</h\1>', heading, body)
    page = f'''<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#164e43"><title>{title} · Exploradores</title><link rel="stylesheet" href="./style.css"><link rel="manifest" href="./manifest.webmanifest"><link rel="icon" href="./icons/icon.svg"></head><body class="document"><header class="site-header"><a class="brand" href="./"><span class="brand-mark">◆</span><span>Gold Miners<small>EXPLORADORES</small></span></a><nav><a href="./manual.html">Manual</a><a href="./analise.html">Análise</a><a class="button primary" href="./">Jogar →</a></nav></header><main><p class="eyebrow">LABORATÓRIO INDEPENDENTE · REVISÃO 30 NOV 2026</p><article>{body}</article></main><footer><span>Gold Miners · Exploradores · v0.1</span><a href="./">Voltar ao jogo</a></footer></body></html>'''
    page = page.replace('v0.1', 'v0.2.1')
    page = page.replace('href="normas-e-aprendizado.md"', 'href="https://github.com/MASS-Marco/gold-miners-exploradores/blob/main/docs/normas-e-aprendizado.md"')
    (ROOT / 'dist' / f'{slug}.html').write_text(page, encoding='utf-8')

# Ícone geométrico próprio, correspondente ao SVG; nenhuma imagem externa.
for name, size, maskable in [('icon-192.png', 192, False), ('icon-512.png', 512, False), ('maskable-512.png', 512, True)]:
    im = Image.new('RGB', (1024, 1024), '#19594b')
    draw = ImageDraw.Draw(im)
    scale = .72 if maskable else 1
    def points(vertices):
        return [(512 + (x * 2 - 512) * scale, 512 + (y * 2 - 512) * scale) for x, y in vertices]
    draw.polygon(points([(256,96),(377,221),(324,399),(188,399),(135,221)]), fill='#e8b64e')
    draw.polygon(points([(256,96),(256,399),(135,221)]), fill='#ffe5a0')
    draw.polygon(points([(256,96),(377,221),(256,221)]), fill='#f7cf72')
    im.resize((size,size), Image.Resampling.LANCZOS).save(ROOT / 'dist' / 'icons' / name)
print('Gerados manual, analise, apresentacao e tres icones PNG.')
