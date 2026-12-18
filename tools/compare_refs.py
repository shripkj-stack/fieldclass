"""Compare reference values regenerated in R with the committed ones (validation/*.json).
Usage: python3 tools/compare_refs.py <committed folder> <regenerated folder>
Inputs must be identical; numbers must agree to 1e-6 relative (newer R packages can change the last digits:
the report then names the cases, so the references can be regenerated deliberately)."""
import json, math, sys
from pathlib import Path

TOL = 1e-6
def walk(a, b, path, out):
    if isinstance(a, dict) and isinstance(b, dict):
        for k in set(a) | set(b):
            if k not in a or k not in b: out.append(f'{path}.{k}: only in the {"committed" if k in a else "regenerated"} file')
            else: walk(a[k], b[k], f'{path}.{k}', out)
    elif isinstance(a, list) and isinstance(b, list):
        if len(a) != len(b): out.append(f'{path}: {len(a)} values committed, {len(b)} regenerated')
        else:
            for i, (x, y) in enumerate(zip(a, b)): walk(x, y, f'{path}[{i}]', out)
    elif isinstance(a, (int, float)) and isinstance(b, (int, float)) and not isinstance(a, bool):
        if not (math.isclose(a, b, rel_tol=TOL, abs_tol=TOL) or (a != a and b != b)): out.append(f'{path}: committed {a!r}, regenerated {b!r}')
    elif a != b: out.append(f'{path}: committed {str(a)[:60]!r}, regenerated {str(b)[:60]!r}')

bad = 0
for name in ['fieldclass_reference.json', 'fieldclass_reference_edge.json']:
    A = {c['id']: c for c in json.loads((Path(sys.argv[1]) / name).read_text())['cases']}
    B = {c['id']: c for c in json.loads((Path(sys.argv[2]) / name).read_text())['cases']}
    diff = {}
    for i in sorted(set(A) | set(B)):
        if i not in A or i not in B: diff[i] = ['only in the ' + ('committed' if i in A else 'regenerated') + ' file']; continue
        out = []
        walk(A[i]['inputs'], B[i]['inputs'], 'inputs', out); walk(A[i]['ref'], B[i]['ref'], 'ref', out)
        if out: diff[i] = out
    print(f'{name}: {len(A)} cases; {len(A) - len(diff)} reproduced exactly (to {TOL:g}); {len(diff)} differ')
    for i, out in diff.items():
        print(f'  {i}: ' + '; '.join(out[:3]) + (f' … ({len(out)} differences)' if len(out) > 3 else ''))
    bad += len(diff)
sys.exit(1 if bad else 0)
