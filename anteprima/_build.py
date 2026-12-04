"""Rigenera le anteprime in /anteprima dai blocchi in /wordpress.
Uso: python3 anteprima/_build.py   (dalla cartella del repo)
Ogni anteprima = CSS globale + blocco HTML + JS globale + editor (_editor.js)."""
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import _cf7mock
repo = pathlib.Path(__file__).resolve().parent.parent
wp = repo / 'wordpress'
css = (wp / '00-ip-global.css').read_text()
js = (wp / '00-ip-global.js').read_text()
editor = (repo / 'anteprima' / '_editor.js').read_text()
PAGES = {  # blocco WordPress -> (file anteprima, titolo)
    '01-homepage.html': ('index.html', 'Alessandro Piccione — Racconto il Salento di chi accoglie'),
    '02-cosa-faccio.html': ('cosa-faccio.html', 'Cosa faccio — Alessandro Piccione'),
    '03-chi-sono.html': ('chi-sono.html', 'Chi sono — Alessandro Piccione'),
    '04-scrivimi.html': ('scrivimi.html', 'Scrivimi — Alessandro Piccione'),
    '05-link.html': ('link.html', 'IoSonoPici — Link'),
}
CF7 = {'04-scrivimi.html': '04-scrivimi-cf7.txt'}  # pagine con un modulo Contact Form 7
for src, (dst, title) in PAGES.items():
    body = (wp / src).read_text()
    extra = ''
    if src in CF7:  # al posto dello shortcode, un modulo finto che si comporta come quello vero
        import re
        mock = _cf7mock.from_file(wp / CF7[src])
        body = re.sub(r'\[contact-form-7[^\]]*\]',
                      lambda m: '<div data-ip-shortcode="' + m.group(0).replace('"', '&quot;') + '">' + mock + '</div>', body)
        extra = '<script>' + _cf7mock.MOCK_JS + '</script>'
    # nell'anteprima i link interni puntano alle altre anteprime
    body = body.replace('https://alessandropiccione.net/wp-content/uploads/2026/12/alessandro-piccione.jpg', 'alessandro-piccione.jpg')  # foto: nell'anteprima è un file accanto
    for a, b in (('href="/scrivimi/"', 'href="scrivimi.html"'), ('href="/cosa-faccio/', 'href="cosa-faccio.html'), ('href="/chi-sono/"', 'href="chi-sono.html"'), ('href="/"', 'href="index.html"')):
        body = body.replace(a, b)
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
{extra}
</body></html>'''
    (repo / 'anteprima' / dst).write_text(html)
    print('ok', dst)


# ---- file pronti da incollare in WordPress: blocco della pagina + JS in fondo ----
OUT = wp / 'da-incollare'
OUT.mkdir(exist_ok=True)
NAMES = {'01-homepage.html': '1-home.html', '02-cosa-faccio.html': '2-cosa-faccio.html',
         '03-chi-sono.html': '3-chi-sono.html', '04-scrivimi.html': '4-scrivimi.html',
         '05-link.html': '5-link.html'}
for src, dst in NAMES.items():
    body = (wp / src).read_text().rstrip()
    (OUT / dst).write_text(body + '\n\n<!-- JS del sito: non toccare -->\n<script>\n' + js.strip() + '\n</script>\n')
    print('ok da-incollare/' + dst)
