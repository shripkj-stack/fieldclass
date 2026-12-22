#!/usr/bin/env python3
"""The statistical method registry (validation/methods.json): one card per method.

  python tools/methods.py           write validation/methods/<id>.md and validation/METHODS.md from the registry
  python tools/methods.py --check   fail if the registry is incomplete or the cards are out of date (GitHub Actions)

Each method has a mathematical specification, its R reference implementation, the FieldClass functions that compute it,
its assumptions, its reference cases (numerical validation), its coverage of the hard cases (edge kinds), the design
scenarios that should lead to it (methodological validation), the plausibility checks on its results (scientific
validation) and a review record. The check fails if any of these is missing, if a reference case belongs to no method,
or if an edge kind is neither covered by a case, declared not applicable (with a reason) nor declared open.
"""
import json, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = lambda *a: os.path.join(ROOT, *a)

def load():
    reg = json.load(open(P('validation/methods.json'), encoding='utf-8'))
    cases = json.load(open(P('src/data/r-reference.json'), encoding='utf-8'))['cases']
    scen = json.load(open(P('validation/scenarios.json'), encoding='utf-8')) if os.path.exists(P('validation/scenarios.json')) else {'scenarios': []}
    plaus = json.load(open(P('validation/plausibility.json'), encoding='utf-8')) if os.path.exists(P('validation/plausibility.json')) else {'rules': []}
    src = ''
    for line in open(P('tools/manifest.txt'), encoding='utf-8'):
        f = line.strip()
        if f.endswith('.js'): src += open(P(f), encoding='utf-8').read() + '\n'
    fns = set(re.findall(r'(?:^|[;}\s])(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(', src)) | set(re.findall(r'window\.([A-Za-z_$][\w$]*)\s*=\s*(?:async\s+)?function', src))
    # v1.63: methods on the engine contract (FC_ENGINES in src/js/platform/engine/1120-engine-contract.js)
    csrc = open(P('src/js/platform/engine/1120-engine-contract.js'), encoding='utf-8').read()
    reg['_contract'] = {m.group(1): {'fn': re.findall(r"'([^']+)'", m.group(2)), 'cases': m.group(3)} for m in re.finditer(r"'([a-z0-9-]+)':\{fn:\[([^\]]*)\],cases:/(.+?)/,", csrc)}
    return reg, cases, scen, plaus, fns

CI_KEY = re.compile(r'(^|_)(lo|hi|df\d?|lower|upper)($|_)|[a-z0-9](Lo|Hi)$|^(lo|hi)[A-Z]|^(conf|ci)($|_)')

# v1.67: signed reviews. Each is a JSON file in validation/reviews/ (see validation/reviews/README.md), written from a
# review packet (tools/review_packet.py). A method's review status comes from its newest review, never from editing
# methods.json by hand: 'reviewed' only for the verdict "approved".
REVIEW_VERDICTS = {'approved': 'reviewed', 'approved with changes': 'reviewed with changes requested', 'not approved': 'review: not approved'}
REVIEW_CHECKLIST = ['specification', 'reference_implementation', 'reference_cases', 'hard_cases', 'assumptions', 'plausibility', 'design', 'simulations', 'page_output', 'limitations']
def load_reviews(d=None):
    d = d or os.environ.get('FC_REVIEWS_DIR') or P('validation/reviews'); out, probs = [], []
    if not os.path.isdir(d): return out, probs
    for f in sorted(os.listdir(d)):
        if not f.endswith('.json'): continue
        try: r = json.load(open(os.path.join(d, f), encoding='utf-8'))
        except Exception as e: probs.append(f'review {f}: not valid JSON ({e})'); continue
        miss = [k for k in ('method', 'fieldclass_version', 'packet_sha256', 'reviewer', 'date', 'checklist', 'verdict', 'statement') if not r.get(k)]
        if miss: probs.append(f"review {f}: missing {', '.join(miss)}"); continue
        rv = r['reviewer']
        if not (isinstance(rv, dict) and rv.get('name') and rv.get('affiliation')): probs.append(f'review {f}: the reviewer needs a name and an affiliation'); continue
        if r['verdict'] not in REVIEW_VERDICTS: probs.append(f"review {f}: verdict must be one of {', '.join(REVIEW_VERDICTS)}"); continue
        if not re.fullmatch(r'\d{4}-\d{2}-\d{2}', str(r['date'])): probs.append(f'review {f}: date must be YYYY-MM-DD'); continue
        if not re.fullmatch(r'[0-9a-f]{64}', str(r['packet_sha256'])): probs.append(f'review {f}: packet_sha256 must be the SHA-256 of the packet reviewed'); continue
        gaps = [k for k in REVIEW_CHECKLIST if k not in r['checklist'] or r['checklist'][k].get('answer') not in ('yes', 'no', 'not applicable')]
        if gaps: probs.append(f"review {f}: checklist items without an answer (yes, no, not applicable): {', '.join(gaps)}"); continue
        if r['verdict'] == 'approved' and any(r['checklist'][k]['answer'] == 'no' for k in REVIEW_CHECKLIST): probs.append(f'review {f}: "approved" with a checklist item answered no'); continue
        if rv['name'].strip().lower() not in r['statement'].lower(): probs.append(f'review {f}: the statement must carry the reviewer\'s name'); continue
        r['_file'] = f; out.append(r)
    return out, probs
def apply_reviews(reg, reviews):
    for m in reg['methods']:
        mine = sorted([r for r in reviews if r['method'] == m['id']], key=lambda r: r['date'])
        if mine:
            r = mine[-1]; m['review'] = {'status': REVIEW_VERDICTS[r['verdict']], 'by': f"{r['reviewer']['name']} ({r['reviewer']['affiliation']})", 'date': r['date'], 'version': r['fieldclass_version'], 'file': r['_file'], 'count': len(mine)}
        else: m['review'] = {'status': 'awaiting review', 'by': None, 'date': None, 'version': None}

def analyse(reg, cases, scen, plaus, fns):
    problems, kinds = [], list(reg['edge_kinds'])
    owner = {}
    for m in reg['methods']:
        m['_cases'] = [c for c in cases if any(re.search(p, c['id']) for p in m['cases'])]
        for c in m['_cases']: owner.setdefault(c['id'], []).append(m['id'])
    for c in cases:
        o = owner.get(c['id'], [])
        if len(o) == 0: problems.append(f"reference case {c['id']} belongs to no method in validation/methods.json")
        if len(o) > 1: problems.append(f"reference case {c['id']} belongs to more than one method: {', '.join(o)}")
    # v1.63: an engine on the contract answers for exactly its method's reference cases
    ids = {m['id'] for m in reg['methods']}
    for cid, E in reg['_contract'].items():
        if cid not in ids: problems.append(f"FC_ENGINES has '{cid}', which is not a method in validation/methods.json"); continue
        rx = re.compile(E['cases'])
        for c in cases:
            mine, hit = cid in owner.get(c['id'], []), bool(rx.search(c['id']))
            if mine and not hit: problems.append(f"{cid}: the engine contract does not answer for its reference case {c['id']} (cases: /{E['cases']}/)")
            if hit and not mine: problems.append(f"{cid}: the engine contract claims reference case {c['id']}, which belongs to {', '.join(owner.get(c['id'], ['no method']))}")
    for m in reg['methods']: m['_run'] = m['id'] in reg['_contract']
    sids = {s['id']: s for s in scen['scenarios']}; rids = {r['id']: r for r in plaus['rules']}
    for m in reg['methods']:
        tag = f"method {m['id']}"
        for k in ('name', 'page', 'reference'):
            if not m.get(k): problems.append(f'{tag}: no {k}')
        sp = m.get('specification') or {}
        if not sp.get('summary') or not sp.get('references'): problems.append(f'{tag}: the specification needs a summary and references')
        if not m.get('assumptions'): problems.append(f'{tag}: no assumptions listed')
        miss = [f for f in m.get('app', []) if f not in fns]
        if not m.get('app'): problems.append(f'{tag}: no FieldClass functions named')
        if miss: problems.append(f"{tag}: functions not found in the source: {', '.join(miss)}")
        if not m['_cases'] and not m.get('no_reference'): problems.append(f'{tag}: no reference case (give the reason in no_reference if none is possible)')
        rv = m.get('review') or {}
        if rv.get('status') not in ('awaiting review', 'reviewed', 'changes requested'): problems.append(f'{tag}: review status must be awaiting review, reviewed or changes requested')
        if rv.get('status') == 'reviewed' and not (rv.get('by') and rv.get('date') and rv.get('version')): problems.append(f'{tag}: a review needs by, date and version')
        for s in m.get('scenarios') or []:
            if s not in sids: problems.append(f'{tag}: unknown scenario {s}')
        for r in m.get('plausibility') or []:
            if r not in rids: problems.append(f'{tag}: unknown plausibility rule {r}')
        cov = {}
        for k in kinds:
            ids = [c['id'] for c in m['_cases'] if k in (c.get('edge') or []) or k in reg.get('case_edges', {}).get(c['id'], [])]
            if k == 'ci_df' and not ids: ids = [c['id'] for c in m['_cases'] if any(CI_KEY.search(x) for x in c['ref'])]
            na, op = m['edges_not_applicable'].get(k), m['edges_open'].get(k)
            if ids and (na or op): problems.append(f"{tag}: {k} is covered by {ids[0]} but also declared {'not applicable' if na else 'open'}")
            if not ids and not na and op is None: problems.append(f'{tag}: edge kind {k} has no case and is not declared not applicable or open')
            cov[k] = ('covered', ids) if ids else ('n/a', na) if na else ('open', op)
        m['_cov'] = cov
    for x in SIMS:
        if x['method'] not in {m['id'] for m in reg['methods']}: problems.append(f"simulation {x['id']}: unknown method {x['method']}")
        elif not x['pass']: problems.append(f"simulation {x['id']}: outside its band")
    # v1.66: the status ladder. A level counts only if every level below it is reached too.
    for m in reg['methods']:
        prs = [rids[r] for r in (m.get('plausibility') or []) if r in rids]
        steps = [(bool(m.get('_run')), 'it does not run through the engine contract yet'),
                 (any(c.get('expect') != 'error' for c in m['_cases']), 'no R reference case yet' + (f" ({m['no_reference']})" if m.get('no_reference') else '')),
                 (all(st != 'open' for st, _ in m['_cov'].values()), 'some hard cases are still open'),
                 (bool(m.get('scenarios')) and all(r.get('where') == 'engine' and r.get('examples') for r in prs), 'no design scenario in the test guide yet' if not m.get('scenarios') else 'a plausibility rule is untested'),
                 ((m.get('review') or {}).get('status') == 'reviewed', 'awaiting independent review')]
        lv = 0
        for ok, why in steps:
            if not ok: break
            lv += 1
        m['_level'] = lv; m['_next'] = steps[lv][1] if lv < 5 else ''
    for s in scen['scenarios']:
        if s.get('method') not in {m['id'] for m in reg['methods']}: problems.append(f"scenario {s['id']}: unknown method {s.get('method')}")
    for r in plaus['rules']:
        if not any(r['id'] in (m.get('plausibility') or []) for m in reg['methods']): problems.append(f"plausibility rule {r['id']} is not attached to a method")
    return problems

SYM = {'covered': '✅', 'n/a': '—', 'open': '⬜'}
LEVELS = ['Not yet implemented', 'Implemented', 'Benchmarked', 'Hard cases complete', 'Design checked', 'Independently reviewed']
def level_line(m): return f"**Status:** level {m['_level']} of 5 — {LEVELS[m['_level']]}" + (f" (next: {m['_next']})" if m['_next'] else '') + '.  '
SIMS = json.load(open(P('validation/simulations.json'), encoding='utf-8'))['scenarios'] if os.path.exists(P('validation/simulations.json')) else []
RATE = {'typeI': 'Type I error', 'power': 'Power', 'coverage': '95% CI coverage', 'coverageNormal': 'Coverage, normal interval', 'bias': 'Bias', 'relBias': 'Relative bias', 'convergence': 'Convergence', 'meanCoverage': 'Mean coverage over p', 'minCoverage': 'Minimum coverage over p'}
def sim_lines(m):
    ss = [x for x in SIMS if x['method'] == m['id']]
    if not ss: return []
    L = ['', '## Simulation studies', '', f"Data drawn from a known truth with a fixed seed and analysed through `fcRun` (`tests/simulations.mjs`; results in `validation/simulations.json`, checked in CI).", '',
         '| Scenario | Runs | Rate | Value | Band | |', '|---|---|---|---|---|---|']
    for x in ss:
        for i, c in enumerate(x['checks']):
            L.append(f"| {x['label'] if i == 0 else ''} | {x['runs'] if i == 0 else ''} | {RATE.get(c['rate'], c['rate'])} | {c['value']:.3f} | {c['band'][0]}–{c['band'][1]} | {'✅' if c['pass'] else '❌'} |")
    L += [''] + [f"- *{x['label']}:* {x['note']}" for x in ss]
    return L
def card(m, reg, scen, plaus):
    sp = m['specification']; L = [f"# {m['name']}", '', f"*Method card `{m['id']}` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*", '',
         level_line(m), f"**In FieldClass:** {m['page']}  ",  f"**Computed by:** {', '.join('`'+f+'`' for f in m['app'])}  ",
         (f"**Engine contract:** `fcRun('{m['id']}', …)` — the page, its R script and the R validation all use this one path.  " if m.get('_run') else "**Engine contract:** not yet (planned for v1.64).  "),
         f"**Reference implementation:** {m['reference']}", '',
         '## Specification', '', sp['summary'], '']
    if sp.get('details'): L += [sp['details'], '']
    L += ['**References:** ' + '; '.join(sp['references']), '', '## Assumptions', '', '| Assumption | How FieldClass handles it |', '|---|---|']
    L += [f"| {a[0]} | {a[1] if len(a) > 1 else 'see the specification'} |" for a in m['assumptions']]
    L += ['', '## Numerical validation (reference cases)', '']
    if m['_cases']:
        L += ['| Case | What it tests | Values | Source |', '|---|---|---|---|']
        for c in m['_cases']:
            nval = 'refuses (no result)' if c.get('expect') == 'error' else sum(len(v) if isinstance(v, list) else 1 for v in c['ref'].values())
            L.append(f"| `{c['id']}` | {c['label']} | {nval} | {c['source']} |")
    else: L.append('No R reference: ' + (m.get('no_reference') or ''))
    L += ['', '## Hard cases', '', '| Kind | Status | Case or reason |', '|---|---|---|']
    for k, (st, v) in m['_cov'].items():
        L.append(f"| {reg['edge_kinds'][k]} | {SYM[st]} {st} | {', '.join('`'+i+'`' for i in v) if st == 'covered' else v} |")
    sc = [s for s in scen['scenarios'] if s.get('method') == m['id']]
    L += ['', '## Methodological validation (design scenarios)', '']
    L += [f"- `{s['id']}`: {s['design']} → **{s['expect_label']}**. {s['rationale']}" for s in sc] or ['None yet.']
    L += sim_lines(m)
    pr = [r for r in plaus['rules'] if r['id'] in (m.get('plausibility') or [])]
    L += ['', '## Scientific validation (plausibility checks)', '']
    L += [f"- `{r['id']}` ({'refuses' if r.get('kind') == 'refusal' else 'warns'} when {r['condition']}): {r['rationale']} *{r['reference']}*" for r in pr] or ['None yet.']
    rv = m['review']; L += ['', '## Review', '', f"Status: **{rv['status']}**" + (f" — by {rv['by']}, {rv['date']}, FieldClass {rv['version']} (signed review: `validation/reviews/{rv['file']}`)" if rv.get('by') else '') + '.',
          '', f"To review this method, generate its packet with `python tools/review_packet.py {m['id']}` (see `validation/reviews/README.md`).", '']
    if m.get('notes'): L += ['## Notes', '', m['notes'], '']
    return '\n'.join(L)

def index(reg, cases):
    ms = reg['methods']; kinds = list(reg['edge_kinds'])
    nc = sum(len(m['_cases']) for m in ms); cov = sum(1 for m in ms for k in kinds if m['_cov'][k][0] == 'covered'); opn = sum(1 for m in ms for k in kinds if m['_cov'][k][0] == 'open')
    rev = sum(1 for m in ms if m['review']['status'] == 'reviewed'); nrun = sum(1 for m in ms if m.get('_run'))
    L = ['# Statistical methods in FieldClass', '', '*Generated from `validation/methods.json` by `python tools/methods.py`; checked on every change.*', '',
         f"{len(ms)} methods · {nc} R reference cases · {nrun} on the engine contract · hard cases: {cov} covered, {opn} open · {rev} of {len(ms)} reviewed.", '',
         'Status ladder: ' + ' · '.join(f"{i} = {LEVELS[i]} ({sum(1 for m in ms if m['_level'] == i)})" for i in range(1, 6)) + '. A level counts only when every level below it is reached; nothing is marked as checked below level 4.', '',
         'Each method has a card with its mathematical specification, R reference implementation, assumptions, reference cases, hard cases, design scenarios, plausibility checks and review status.', '',
         'Hard cases: ' + ' · '.join(f"{i+1} = {reg['edge_kinds'][k]}" for i, k in enumerate(kinds)) + '. ✅ covered by a case, — not applicable, ⬜ open.', '',
         'fcRun: ✅ the method runs through the engine contract (one path for page, R script and validation).', '',
         '| Method | Level | Cases | fcRun | ' + ' | '.join(str(i+1) for i in range(len(kinds))) + ' | Review |', '|---|---|---|---|' + '---|' * len(kinds) + '---|']
    for m in ms:
        L.append(f"| [{m['name']}](methods/{m['id']}.md) | {m['_level']} | {len(m['_cases'])} | {'✅' if m.get('_run') else '⬜'} | " + ' | '.join(SYM[m['_cov'][k][0]] for k in kinds) + f" | {m['review']['status']} |")
    return '\n'.join(L) + '\n'

def appdata(reg, scen, plaus):
    """The registry as the app shows it on its Validation page (src/js/validation/1101-method-registry-data.js)."""
    S = {x['id']: x for x in scen['scenarios']}; R = {x['id']: x for x in plaus['rules']}
    ms = [{'id': m['id'], 'name': m['name'], 'page': m['page'], 'ref': m['reference'], 'summary': m['specification']['summary'],
           'refs': m['specification']['references'], 'assume': m['assumptions'], 'cases': [c['id'] for c in m['_cases']],
           'noref': m.get('no_reference') or '',
           'edges': {k: [st[0], v if st != 'covered' else v[:3]] for k, (st, v) in m['_cov'].items()},
           'scen': [[S[i]['design'], S[i]['expect_label']] for i in m.get('scenarios') or []],
           'plaus': [[R[i]['condition'], R[i].get('kind', 'warning')] for i in m.get('plausibility') or []],
           'run': bool(m.get('_run')), 'review': m['review']['status'], 'level': m['_level'], 'next': m['_next'],
           'sims': [[x['label'], x['runs'], [[RATE.get(c['rate'], c['rate']), round(c['value'], 4), c['band'][0], c['band'][1], c['pass']] for c in x['checks']], x['note']] for x in SIMS if x['method'] == m['id']]} for m in reg['methods']]
    data = {'kinds': reg['edge_kinds'], 'levels': LEVELS, 'methods': ms}
    return ('/* v1.61 — the method registry, generated from validation/methods.json by tools/methods.py: do not edit by hand. */\n'
            'const FC_METHODS=' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n')

if __name__ == '__main__':
    reg, cases, scen, plaus, fns = load()
    reviews, rprobs = load_reviews(); apply_reviews(reg, reviews)
    problems = analyse(reg, cases, scen, plaus, fns) + rprobs + [f"review {r['_file']}: unknown method {r['method']}" for r in reviews if r['method'] not in {m['id'] for m in reg['methods']}]
    files = {P('validation/methods', m['id'] + '.md'): card(m, reg, scen, plaus) + '\n' for m in reg['methods']}
    files[P('validation/METHODS.md')] = index(reg, cases)
    files[P('src/js/validation/1101-method-registry-data.js')] = appdata(reg, scen, plaus)
    if '--check' in sys.argv:
        for f, t in files.items():
            if not os.path.exists(f) or open(f, encoding='utf-8').read() != t: problems.append(f'{os.path.relpath(f, ROOT)} is out of date: run python tools/methods.py')
        known = {os.path.basename(f) for f in files}; extra = [f for f in os.listdir(P('validation/methods')) if f not in known and f.endswith('.md')] if os.path.isdir(P('validation/methods')) else []
        problems += [f'validation/methods/{f} belongs to no method' for f in extra]
        if problems: print('\n'.join(problems)); sys.exit(f'\n{len(problems)} problem(s) in the method registry.')
        print(f"Method registry complete: {len(reg['methods'])} methods, every reference case assigned, every hard case covered or declared, cards up to date.")
    else:
        if problems: print('\n'.join(problems)); print(f'\n{len(problems)} problem(s); the cards are written anyway.')
        os.makedirs(P('validation/methods'), exist_ok=True)
        for f, t in files.items(): open(f, 'w', encoding='utf-8').write(t)
        print(f"Wrote {len(files)} files.")
