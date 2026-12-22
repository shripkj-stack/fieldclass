#!/usr/bin/env python3
"""Build fieldclass.html from the files in src/, in the order listed in tools/manifest.txt.

  python tools/build.py            write fieldclass.html
  python tools/build.py --check    fail if fieldclass.html differs from what src/ builds,
                                   or if the embedded R reference files differ from validation/
  python tools/build.py --sync     copy validation/fieldclass_reference{,_edge}.{R,json} into src/data/ first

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
    unlisted = [p for p in unlisted if p not in listed and not p.endswith('README.md') and p not in (EMB_JSON, EMB_R)]  # READMEs explain folders; they are not built
    if unlisted: sys.exit('Files in src/ that are not in tools/manifest.txt:\n  ' + '\n  '.join(sorted(unlisted)))
    out = []
    for p in paths:
        with open(os.path.join(ROOT, p), encoding='utf-8', newline='') as f: out.append(f.read())
    return ''.join(out).encode('utf-8'), len(paths)
# The app embeds the R reference values and the R scripts that compute them. The main cases and the edge cases
# (v1.61) are kept in separate files in validation/ and joined here, in that order.
REF_JSON = ('validation/fieldclass_reference.json', 'validation/fieldclass_reference_edge.json')
REF_R = ('validation/fieldclass_reference.R', 'validation/fieldclass_reference_edge.R')
EMB_PACK = 'src/data/r-reference-pack.js'  # what goes into fieldclass.html: both, compressed
EMB_JSON, EMB_R = 'src/data/r-reference.json', 'src/data/r-reference-script.json'
def _joined():
    import json
    parts = [json.load(open(os.path.join(ROOT, p), encoding='utf-8')) for p in REF_JSON]
    a = dict(parts[0]); a['cases'] = [c for part in parts for c in part['cases']]
    a['edge_generated'] = parts[1].get('generated')
    r = ''.join(open(os.path.join(ROOT, p), encoding='utf-8', newline='').read() + '\n' for p in REF_R)
    return a, r
def write_pack(a, r):
    """The compressed copy is written here only, not at every build: other versions of zlib give other bytes."""
    import json, gzip, base64
    raw = json.dumps({'reference': a, 'script': r}, ensure_ascii=False, separators=(',', ':')).encode('utf-8')
    meta = {k: v for k, v in a.items() if k != 'cases'}; meta['n'] = len(a['cases'])
    try:
        if read_pack() == {'reference': a, 'script': r}: return
    except Exception: pass
    with open(os.path.join(ROOT, EMB_PACK), 'w', encoding='utf-8', newline='') as f:
        f.write('const BRTD_REF_PACK={"meta":' + json.dumps(meta, ensure_ascii=False, separators=(',', ':')) + ',"gz":"' + base64.b64encode(gzip.compress(raw, 9, mtime=0)).decode() + '"};\n')
def read_pack():
    import json, gzip, base64
    s = open(os.path.join(ROOT, EMB_PACK), encoding='utf-8').read()
    return json.loads(gzip.decompress(base64.b64decode(json.loads(s[s.index('=') + 1:].strip().rstrip(';'))['gz'])).decode('utf-8'))
def ref_problems():
    """The embedded reference values and R scripts must equal validation/."""
    import json
    out = []; a, r = _joined()
    if json.load(open(os.path.join(ROOT, EMB_JSON), encoding='utf-8')) != a: out.append(EMB_JSON + ' differs from validation/')
    if json.load(open(os.path.join(ROOT, EMB_R), encoding='utf-8')) != r: out.append(EMB_R + ' differs from validation/')
    if read_pack() != {'reference': a, 'script': r}: out.append(EMB_PACK + ' differs from validation/')
    ids = [c['id'] for c in a['cases']]
    if len(ids) != len(set(ids)): out.append('duplicate case ids: ' + ', '.join(sorted({i for i in ids if ids.count(i) > 1})))
    return out
def sync():
    import json
    a, r = _joined()
    with open(os.path.join(ROOT, EMB_JSON), 'w', encoding='utf-8', newline='') as f: f.write(json.dumps(a, ensure_ascii=False, separators=(',', ':')))
    with open(os.path.join(ROOT, EMB_R), 'w', encoding='utf-8', newline='') as f: f.write(json.dumps(r, ensure_ascii=False))
    write_pack(a, r)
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
