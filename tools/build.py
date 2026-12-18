#!/usr/bin/env python3
"""Build fieldclass.html from the files in src/, in the order listed in tools/manifest.txt.

  python tools/build.py            write fieldclass.html
  python tools/build.py --check    fail if fieldclass.html differs from what src/ builds,
                                   or if the embedded R reference files differ from validation/
  python tools/build.py --sync     copy validation/fieldclass_reference.{R,json} into src/data/ first

The pieces are concatenated byte for byte: nothing is minified or transformed, so the
built file is exactly the sum of the sources and every line can be traced to its file.
"""
import hashlib, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def build():
    paths = [l.strip() for l in open(os.path.join(ROOT, 'tools', 'manifest.txt'), encoding='utf-8') if l.strip() and not l.startswith('#')]
    missing = [p for p in paths if not os.path.isfile(os.path.join(ROOT, p))]
    if missing: sys.exit('Missing source files:\n  ' + '\n  '.join(missing))
    listed = set(paths)
    unlisted = [os.path.relpath(os.path.join(d, f), ROOT).replace(os.sep, '/') for d, _, fs in os.walk(os.path.join(ROOT, 'src')) for f in fs]
    unlisted = [p for p in unlisted if p not in listed and not p.endswith('README.md')]  # READMEs explain folders; they are not built
    if unlisted: sys.exit('Files in src/ that are not in tools/manifest.txt:\n  ' + '\n  '.join(sorted(unlisted)))
    out = []
    for p in paths:
        with open(os.path.join(ROOT, p), encoding='utf-8', newline='') as f: out.append(f.read())
    return ''.join(out).encode('utf-8'), len(paths)
REF_PAIRS = (('validation/fieldclass_reference.json', 'src/data/r-reference.json'),
             ('validation/fieldclass_reference.R', 'src/data/r-reference-script.json'))
def ref_problems():
    """The app embeds the R reference values and the R script that computes them; both must equal validation/."""
    import json
    out = []
    a = json.load(open(os.path.join(ROOT, REF_PAIRS[0][0]), encoding='utf-8'))
    b = json.load(open(os.path.join(ROOT, REF_PAIRS[0][1]), encoding='utf-8'))
    if a != b: out.append('src/data/r-reference.json differs from validation/fieldclass_reference.json')
    r = open(os.path.join(ROOT, REF_PAIRS[1][0]), encoding='utf-8', newline='').read()
    if json.load(open(os.path.join(ROOT, REF_PAIRS[1][1]), encoding='utf-8')) != r:
        out.append('src/data/r-reference-script.json differs from validation/fieldclass_reference.R')
    return out
def sync():
    import json
    a = json.load(open(os.path.join(ROOT, REF_PAIRS[0][0]), encoding='utf-8'))
    with open(os.path.join(ROOT, REF_PAIRS[0][1]), 'w', encoding='utf-8', newline='') as f:
        f.write(json.dumps(a, ensure_ascii=False, separators=(',', ':')))
    r = open(os.path.join(ROOT, REF_PAIRS[1][0]), encoding='utf-8', newline='').read()
    with open(os.path.join(ROOT, REF_PAIRS[1][1]), 'w', encoding='utf-8', newline='') as f:
        f.write(json.dumps(r, ensure_ascii=False))
    print(f"Synced src/data/ from validation/ ({len(a['cases'])} reference cases)")
if __name__ == '__main__':
    if '--sync' in sys.argv: sync()
    data, n = build()
    target = os.path.join(ROOT, 'fieldclass.html')
    if '--check' in sys.argv:
        probs = ref_problems()
        if probs: sys.exit('Embedded R reference out of date: ' + '; '.join(probs) + '. Run: python tools/build.py --sync')
        cur = open(target, 'rb').read() if os.path.exists(target) else b''
        if cur != data:
            sys.exit(f'fieldclass.html is not up to date with src/ (built {len(data)} bytes, file {len(cur)} bytes). Run: python tools/build.py')
        print(f'fieldclass.html matches src/ ({n} files, {len(data)} bytes, sha256 {hashlib.sha256(data).hexdigest()[:16]})')
    else:
        with open(target, 'wb') as f: f.write(data)
        print(f'Built fieldclass.html from {n} files: {len(data)} bytes, sha256 {hashlib.sha256(data).hexdigest()[:16]}')
