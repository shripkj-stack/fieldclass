"""Compare reference values regenerated in R with the committed ones (validation/*.json).
Usage: python3 tools/compare_refs.py <committed folder> <regenerated folder>
Inputs must be identical. Numbers that agree to 1e-6 relative are reproduced exactly; numbers that agree to 1e-4 are
listed as close (an iterative fit can end a little differently with a newer package version) but do not fail; larger
differences fail and are named, so the references can be examined and regenerated deliberately."""
import json, math, sys
from pathlib import Path

TOL, LOOSE = 1e-6, 1e-4
def walk(a, b, path, out, tol=TOL):
    if isinstance(a, dict) and isinstance(b, dict):
        for k in set(a) | set(b):
            if k not in a or k not in b: out.append(f'{path}.{k}: only in the {"committed" if k in a else "regenerated"} file')
            else: walk(a[k], b[k], f'{path}.{k}', out, tol)
    elif isinstance(a, list) and isinstance(b, list):
        if len(a) != len(b): out.append(f'{path}: {len(a)} values committed, {len(b)} regenerated')
        else:
            for i, (x, y) in enumerate(zip(a, b)): walk(x, y, f'{path}[{i}]', out, tol)
    elif isinstance(a, (int, float)) and isinstance(b, (int, float)) and not isinstance(a, bool):
        if not (math.isclose(a, b, rel_tol=tol, abs_tol=tol) or (a != a and b != b)): out.append(f'{path}: committed {a!r}, regenerated {b!r}')
    elif a != b: out.append(f'{path}: committed {str(a)[:60]!r}, regenerated {str(b)[:60]!r}')

bad = 0
for name in ['fieldclass_reference.json', 'fieldclass_reference_edge.json']:
    A = {c['id']: c for c in json.loads((Path(sys.argv[1]) / name).read_text())['cases']}
    B = {c['id']: c for c in json.loads((Path(sys.argv[2]) / name).read_text())['cases']}
    diff = {}
    for i in sorted(set(A) | set(B)):
        if i not in A or i not in B: diff[i] = (['only in the ' + ('committed' if i in A else 'regenerated') + ' file'], []); continue
        out = []
        walk(A[i]['inputs'], B[i]['inputs'], 'inputs', out); walk(A[i]['ref'], B[i]['ref'], 'ref', out)
        if out:
            far = []; walk(A[i]['inputs'], B[i]['inputs'], 'inputs', far); walk(A[i]['ref'], B[i]['ref'], 'ref', far, LOOSE)
            diff[i] = (far, out)
    nfar = sum(1 for f, _ in diff.values() if f)
    print(f'{name}: {len(A)} cases; {len(A) - len(diff)} reproduced exactly (to {TOL:g}); {len(diff) - nfar} close (to {LOOSE:g}); {nfar} differ')
    for i, (far, out) in diff.items():
        o = far or out
        print(f'  {i} ({"DIFFERS" if far else "close"}): ' + '; '.join(o[:3]) + (f' … ({len(o)} differences)' if len(o) > 3 else ''))
    diff = {i: v for i, v in diff.items() if v[0]}
    bad += len(diff)
sys.exit(1 if bad else 0)
