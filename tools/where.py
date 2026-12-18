#!/usr/bin/env python3
"""Where is a function defined, and which later code wraps or replaces it?

  python tools/where.py datasetEditor
  python tools/where.py --redefined        list every name defined or wrapped more than once
  python tools/where.py --check            fail if any name is (used by GitHub Actions)

Until v1.58 FieldClass grew in layers: a later file could replace a function (a new
`function name(...)`) or wrap it (`window.name = function(...) { ... }`). Version 1.59 folded
every such layer into one definition. When a later feature needs to add to an earlier function,
write the addition as its own function in the feature's file and call it from the earlier
function with fcStep('name', ...args) — see docs/DEVELOPING.md. --check keeps it that way.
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
    if sys.argv[1] == '--check':
        from collections import Counter
        c = Counter(n for n, *_ in entries())
        bad = sorted(n for n, k in c.items() if k > 1)
        if bad:
            for n in bad:
                print(f'{n} is defined or wrapped more than once:')
                for _, p, line, kind in entries(n): print(f'    {p}:{line}')
            sys.exit('Fold these into one definition (see docs/DEVELOPING.md, "Adding to an existing function").')
        print('Every function is defined once.')
    elif sys.argv[1] == '--redefined':
        from collections import Counter
        c = Counter(n for n, *_ in entries())
        for n, k in sorted(c.items(), key=lambda x: (-x[1], x[0])):
            if k > 1: print(f'{k:3d}  {n}')
    else:
        found = list(entries(sys.argv[1]))
        if not found: sys.exit(f'No definition of {sys.argv[1]} found in the source files.')
        for i, (n, p, line, kind) in enumerate(found):
            print(f"{'→ in use' if i == len(found) - 1 else '        '}  {p}:{line}  {'defines' if i == 0 else kind}")
