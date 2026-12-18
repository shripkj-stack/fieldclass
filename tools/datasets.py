"""Writes the reproducible test datasets in validation/datasets/ from the validation files:
  scenarios/<id>.csv  the data of each design scenario (validation/scenarios.json)
  edge_cases.csv      the inputs of every hard (edge) case (validation/fieldclass_reference_edge.json), one value per row
and checks that README.md lists every file. --check: fail if a file is missing or out of date (used in CI)."""
import csv, io, json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
D = ROOT / 'validation' / 'datasets'

def to_csv(rows):
    b = io.StringIO(); csv.writer(b, lineterminator='\n').writerows(rows); return b.getvalue()
def nums(t): return [x.strip() for x in re.split(r'[,;\s]+', t.strip()) if x.strip()]

def scenario_rows(inp):
    if 'groups' in inp:
        rows = [['group', 'value']]
        for line in inp['groups'].strip().split('\n'):
            lab, vals = line.split(':', 1); rows += [[lab.strip(), v] for v in nums(vals)]
        return rows
    if 'p1' in inp:
        a, b = nums(inp['p1']), nums(inp['p2']); return [['individual', 'first', 'second']] + [[i + 1, x, y] for i, (x, y) in enumerate(zip(a, b))]
    if 'wide' in inp: return [[c.strip() for c in l.split(',')] for l in inp['wide'].strip().split('\n')]
    if 'x' in inp:
        return [['x', 'y']] + [list(p) for p in zip(nums(inp['x']), nums(inp['y']))]
    if 'tab' in inp:
        rows = [r.strip() for r in inp['tab'].split(';')]; out = []
        for i, r in enumerate(rows):
            lab, vals = (r.split(':', 1) if ':' in r else (f'row{i + 1}', r)); v = nums(vals)
            if not out: out.append(['row'] + [f'column{j + 1}' for j in range(len(v))])
            out.append([lab.strip()] + v)
        return out
    if 'gof' in inp: return [['category', 'observed', 'expected_ratio']] + [[c.strip() for c in l.split(',')] for l in inp['gof'].strip().split('\n')]
    return None

def build():
    files = {}
    for s in json.loads((ROOT / 'validation/scenarios.json').read_text())['scenarios']:
        rows = scenario_rows(s['inputs'])
        if rows: files[f'scenarios/{s["id"]}.csv'] = to_csv(rows)
    rows = [['case', 'input', 'index', 'value']]
    for c in json.loads((ROOT / 'validation/fieldclass_reference_edge.json').read_text())['cases']:
        def put(k, v, idx=''):
            if isinstance(v, list):
                for i, x in enumerate(v): put(k, x, f'{idx}{"." if idx else ""}{i + 1}')
            elif isinstance(v, dict):
                for kk, x in v.items(): put(f'{k}.{kk}', x, idx)
            else: rows.append([c['id'], k, idx, '' if v is None else v])
        for k, v in c['inputs'].items(): put(k, v)
    files['edge_cases.csv'] = to_csv(rows)
    return files

def main():
    check = '--check' in sys.argv; files = build(); problems = []
    readme = (D / 'README.md').read_text() if (D / 'README.md').exists() else ''
    for name, text in files.items():
        p = D / name
        if check:
            if not p.exists() or p.read_text() != text: problems.append(f'{name} is missing or out of date: run python3 tools/datasets.py')
        else: p.parent.mkdir(parents=True, exist_ok=True); p.write_text(text)
    for p in sorted((D / 'scenarios').glob('*.csv')) if (D / 'scenarios').exists() else []:
        if f'scenarios/{p.name}' not in files: problems.append(f'scenarios/{p.name}: no longer a scenario')
    for p in sorted((D / 'r').glob('*.csv')):
        if f'`{p.stem}`' not in readme: problems.append(f'r/{p.name} is not described in validation/datasets/README.md')
    if problems: print('\n'.join(problems)); sys.exit(1)
    print(f'{len(files)} generated data files' + (' are up to date' if check else ' written') + f'; {len(list((D / "r").glob("*.csv")))} published R datasets described.')

if __name__ == '__main__': main()
