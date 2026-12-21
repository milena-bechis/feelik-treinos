"""Junta index.html e js/*.js num único arquivo (dist/index.html), para publicar como uma página só."""
import re,pathlib
raiz=pathlib.Path(__file__).parent
html=(raiz/'index.html').read_text()
def inl(m):
    js=(raiz/m.group(1)).read_text().replace('</script','<\\/script')
    return '<script>\n'+js+'\n</script>'
out=re.sub(r'<script src="([^"]+)"></script>',inl,html)
(raiz/'dist').mkdir(exist_ok=True);(raiz/'dist'/'index.html').write_text(out)
print('dist/index.html',len(out)//1024,'KB')
