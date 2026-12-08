"""Static URL inventory, including URLs passed to file preview components.
Run from any directory; dynamic suffixes are candidates, not proof of method matching.
"""
from pathlib import Path
import re
ROOT = Path(__file__).resolve().parents[2]
controllers = ROOT / 'BE/src/main/java/com/example/demo/controller'
routes = []
for file in sorted(controllers.glob('*.java')):
    s = file.read_text()
    base = re.search(r'@RequestMapping\(\s*"([^"]+)"', s)
    if not base:
        continue
    constants = dict(re.findall(r'\bString\s+(\w+)\s*=\s*"([^"]+)"', s))
    for m in re.finditer(r'@(Get|Post|Put|Delete|Patch)Mapping\b(?:\(([^\n]*)\))?', s):
        path = re.search(r'"([^"]*)"', m.group(2) or '')
        raw = m.group(2) or ''
        constant = re.match(r'(?:value\s*=\s*)?(\w+)', raw)
        prefix = constants.get(constant.group(1), '') if constant else ''
        routes.append((m.group(1).upper(), base.group(1) + prefix + (path.group(1) if path else ''), file.stem))
def normalize(s):
    return re.sub(r'\$\{[^}]*\}|\{[^}]*\}', '*', s.split('?')[0]).rstrip('/')
def compatible(a,b):
    a,b=normalize(a).split('/'),normalize(b).split('/')
    return len(a)==len(b) and all(x==y or '*' in x or '*' in y for x,y in zip(a,b))
urls = set()
for f in (ROOT/'FE/src').rglob('*'):
    if f.suffix not in {'.js','.jsx'}:
        continue
    for m in re.finditer(r"""['"`](/api/[^'"`\n]+)['"`]""", f.read_text()):
        urls.add((str(f.relative_to(ROOT/'FE')),m.group(1)))
print('File | FE URL | Controller candidates (method + route)')
matched=0
for f,url in sorted(urls):
    candidates = [(m,p,c) for m,p,c in routes if compatible(url,p)]
    matched+=bool(candidates)
    print(f'{f} | {url} | '+('; '.join(f'{m} {p} ({c})' for m,p,c in candidates) or 'DYNAMIC/REVIEW'))
print(f'\nURL occurrences: {len(urls)}; matched candidates: {matched}; review: {len(urls)-matched}; BE route annotations: {len(routes)}')
