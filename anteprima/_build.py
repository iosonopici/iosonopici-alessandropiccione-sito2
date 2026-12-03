"""Rigenera le anteprime in /anteprima dai blocchi in /wordpress.
Uso: python3 anteprima/_build.py   (dalla cartella del repo)
Ogni anteprima = CSS globale + blocco HTML + JS globale + editor (_editor.js)."""
import pathlib
repo = pathlib.Path(__file__).resolve().parent.parent
wp = repo / 'wordpress'
css = (wp / '00-ip-global.css').read_text()
js = (wp / '00-ip-global.js').read_text()
editor = (repo / 'anteprima' / '_editor.js').read_text()
PAGES = {  # blocco WordPress -> (file anteprima, titolo)
    '01-homepage.html': ('index.html', 'Alessandro Piccione — Racconto il Salento di chi accoglie'),
}
for src, (dst, title) in PAGES.items():
    body = (wp / src).read_text()
    html = f'''<!DOCTYPE html>
<html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="Video con il drone, virtual tour, social ed esperienze per hotel, masserie, agenzie immobiliari e associazioni sportive e culturali in Salento.">
<style>html,body{{margin:0;background:#111111}}</style>
<style>{css}</style></head>
<body>
{body}
<script>{js}</script>
<script>{editor}</script>
</body></html>'''
    (repo / 'anteprima' / dst).write_text(html)
    print('ok', dst)
