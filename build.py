# Inlines js/*.js into src.html and writes the single-file app as index.html (the site's front page)
import re, pathlib
root = pathlib.Path(__file__).parent
html = (root / 'src.html').read_text(encoding='utf-8')
def inline(m):
    return '<script>\n' + (root / m.group(1)).read_text(encoding='utf-8') + '\n</script>'
html = re.sub(r'<script src="([^"]+)"></script>', inline, html)
import datetime
html = html.replace('{{BUILD}}', datetime.datetime.now().strftime('%Y-%m-%d %H:%M'))
# Version v1.N: N = commits since the v1.0.0 release tag, counting the commit this build goes into
# (build, then commit), so every pushed update goes up by one
import subprocess
try:
    n = int(subprocess.check_output(['git', 'rev-list', '--count', 'v1.0.0..HEAD'], cwd=root, text=True).strip()) + 1
    version = f'v1.{n}'
except Exception:
    version = 'v1'
html = html.replace('{{VERSION}}', version)
(root / 'index.html').write_text(html, encoding='utf-8')
print('wrote', len(html), 'bytes,', version)
