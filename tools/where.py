#!/usr/bin/env python3
"""Where is a function defined, and which later code wraps or replaces it?

  python tools/where.py datasetEditor
  python tools/where.py --redefined        list every name defined or wrapped more than once

FieldClass grew in layers: a later file may replace a function (a new `function name(...)`)
or wrap it (`const _x = name; window.name = function(...) { ... _x(...) ... }`). The browser
runs the files in the order of tools/manifest.txt, so the LAST entry printed is the one in use,
and wrappers call the entry before them.
"""
import os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
paths = [l.strip() for l in open(os.path.join(ROOT, 'tools', 'manifest.txt'), encoding='utf-8')
         if l.strip() and not l.startswith('#') and l.strip().endswith('.js')]
def entries(name=None):
    pat = re.compile(r'(?:^|[;}\s])(?:async\s+)?function\s*\*?\s*(' + (re.escape(name) if name else r'[A-Za-z_$][\w$]*') + r')\s*\(|'
                     r'window\.(' + (re.escape(name) if name else r'[A-Za-z_$][\w$]*') + r')\s*=\s*(?:async\s+)?(?:function\b|\()')
    for p in paths:
        text = open(os.path.join(ROOT, p), encoding='utf-8').read()
        depth_line = None
        for m in pat.finditer(text):
            line = text.count('\n', 0, m.start()) + 1
            nm = m.group(1) or m.group(2)
            yield nm, p, line, 'replaces' if m.group(1) else 'wraps or replaces (window.' + nm + ' = …)'
if __name__ == '__main__':
    if len(sys.argv) < 2: sys.exit(__doc__)
    if sys.argv[1] == '--redefined':
        from collections import Counter
        c = Counter(n for n, *_ in entries())
        for n, k in sorted(c.items(), key=lambda x: (-x[1], x[0])):
            if k > 1: print(f'{k:3d}  {n}')
    else:
        found = list(entries(sys.argv[1]))
        if not found: sys.exit(f'No definition of {sys.argv[1]} found in the source files.')
        for i, (n, p, line, kind) in enumerate(found):
            print(f"{'→ in use' if i == len(found) - 1 else '        '}  {p}:{line}  {'defines' if i == 0 else kind}")
