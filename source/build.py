import pathlib, re, shutil, hashlib
src = pathlib.Path('src'); out = pathlib.Path('dist'); out.mkdir(exist_ok=True)
js = '\n'.join(p.read_text() for p in sorted(src.glob('[0-9]*.js')))
css = (src/'app.css').read_text()
html = (src/'index.tpl.html').read_text().replace('/*CSS*/', css).replace('/*JS*/', js.replace('</script', '<\\/script'))
(out/'index.html').write_text(html)
ver = hashlib.sha1(html.encode()).hexdigest()[:10]
(out/'sw.js').write_text((src/'sw.js').read_text().replace('__VERSION__', ver))
shutil.copy(src/'manifest.webmanifest', out/'manifest.webmanifest')
print('built', len(html)//1024, 'KB', ver)
