import pathlib, re, shutil, hashlib
src = pathlib.Path('src'); out = pathlib.Path('dist'); out.mkdir(exist_ok=True)
js = '\n'.join(p.read_text() for p in sorted(src.glob('[0-9]*.js')))
import base64
fonts = ''
for fam, w, f in [('Lilita One', 400, 'lilita-one-latin-400-normal.woff2'), ('Nunito', 400, 'nunito-latin-400-normal.woff2'), ('Nunito', 700, 'nunito-latin-700-normal.woff2'), ('Nunito', 900, 'nunito-latin-900-normal.woff2')]:
    b = base64.b64encode((src/'fonts'/f).read_bytes()).decode()
    fonts += "@font-face{font-family:'%s';font-weight:%d;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}\n" % (fam, w, b)
css = (src/'app.css').read_text().replace('/*FONTS*/', fonts)
html = (src/'index.tpl.html').read_text().replace('/*CSS*/', css).replace('/*JS*/', js.replace('</script', '<\\/script'))
(out/'index.html').write_text(html)
ver = hashlib.sha1(html.encode()).hexdigest()[:10]
(out/'sw.js').write_text((src/'sw.js').read_text().replace('__VERSION__', ver))
shutil.copy(src/'manifest.webmanifest', out/'manifest.webmanifest')
print('built', len(html)//1024, 'KB', ver)
