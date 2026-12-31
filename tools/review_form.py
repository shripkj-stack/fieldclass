#!/usr/bin/env python3
"""Review forms that a reviewer can open in any browser: one HTML file for each method, with the whole review packet,
the ten questions, the verdict and a button that saves the finished review as the JSON file described in
validation/reviews/README.md. Works without internet; nothing is sent anywhere.

  python tools/review_form.py OUTDIR                 forms for all packets in validation/review-packets/
  python tools/review_form.py OUTDIR glm lmm         forms for these methods
  python tools/review_form.py --check                every packet can be turned into a form

The packet is put into the form as it is, with its SHA-256, so the form stays right when a later version of FieldClass
gets a new packet. No answer is filled in or suggested."""
import hashlib, html, json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import methods as M
from review_packet import CHECKLIST

TITLES = {'specification': 'Specification', 'reference_implementation': 'Reference in R', 'reference_cases': 'Reference cases', 'hard_cases': 'Hard cases', 'assumptions': 'Assumptions',
          'plausibility': 'Plausibility checks', 'design': 'Choice of the method', 'simulations': 'Simulations', 'page_output': 'The page in the app', 'limitations': 'Limitations'}

def inline(t):
    keep = []
    def code(m): keep.append('<code>' + html.escape(m.group(1)) + '</code>'); return f'\x00{len(keep) - 1}\x00'
    t = html.escape(re.sub(r'`([^`]+)`', code, t), quote=False)
    t = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', t); t = re.sub(r'(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])', r'<i>\1</i>', t)
    t = re.sub(r'\[([^\]]+)\]\((https?://[^)\s]+)\)', r'<a href="\2" target="_blank" rel="noopener">\1</a>', t)
    return re.sub('\x00(\\d+)\x00', lambda m: keep[int(m.group(1))], t)

def val(v): return ', '.join(val(x) if not isinstance(x, list) else '[' + val(x) + ']' for x in v) if isinstance(v, list) else ('; '.join(f'{k}: {val(x)}' for k, x in v.items()) if isinstance(v, dict) else ('NA' if v is None else str(v)))

def case(js):
    d = json.loads(js); rows = lambda o, b: ''.join(f'<tr><th>{html.escape(str(k))}</th><td>{html.escape(val(v))}</td>' + ('<td class="cp"><button type="button" class="copy">Copy</button></td>' if b else '') + '</tr>' for k, v in o.items())
    r = d['R']; right = f'<p>{html.escape(r)}</p>' if isinstance(r, str) else f'<table>{rows(r, False)}</table>' if isinstance(r, dict) else f'<p>{html.escape(val(r))}</p>'
    i = d['inputs']; left = f'<table>{rows(i, True)}</table>' if isinstance(i, dict) else f'<p>{html.escape(val(i))}</p>'
    return f'<div class="case"><div><h5>What FieldClass receives</h5>{left}</div><div><h5>What R gives</h5>{right}</div></div>'

def md(lines):
    out, i, ul, op = [], 0, False, False
    def close():
        nonlocal ul
        if ul: out.append('</ul>'); ul = False
    while i < len(lines):
        s = lines[i]
        if s.startswith('```json'):
            close(); j = i + 1; b = []
            while not lines[j].startswith('```'): b.append(lines[j]); j += 1
            out.append(case('\n'.join(b))); i = j + 1; continue
        if s.startswith('|'):
            close(); T = []
            while i < len(lines) and lines[i].startswith('|'): T.append([c.strip().replace('\\|', '|') for c in re.split(r'(?<!\\)\|', lines[i])[1:-1]]); i += 1
            out.append('<div class="tw"><table class="t"><thead><tr>' + ''.join(f'<th>{inline(c)}</th>' for c in T[0]) + '</tr></thead><tbody>' + ''.join('<tr>' + ''.join(f'<td>{inline(c)}</td>' for c in r) + '</tr>' for r in T[2:]) + '</tbody></table></div>'); continue
        h = re.match(r'(#{2,4}) (.+)', s)
        if h:
            close(); n = len(h.group(1))
            if n == 3 and op == 'case': out.append('</details>')
            if n == 3 and lines is not None and h.group(2).startswith('`'): out.append(f'<details class="cs"><summary>{inline(h.group(2))}</summary>'); op = 'case'
            else: out.append(f'<h{n + 1}>{inline(h.group(2))}</h{n + 1}>')
        elif s.startswith('- '):
            if not ul: out.append('<ul>'); ul = True
            out.append(f'<li>{inline(s[2:])}</li>')
        elif s.strip(): close(); out.append(f'<p>{inline(s.strip())}</p>')
        i += 1
    close()
    if op == 'case': out.append('</details>')
    return '\n'.join(out)

def sections(txt):
    S = []; cur = None
    for l in txt.split('\n')[1:]:
        if l.startswith('## '): cur = [l[3:], []]; S.append(cur)
        elif cur: cur[1].append(l)
    return S

def page(mid):
    d = M.P('validation/review-packets'); raw = open(os.path.join(d, mid + '.md'), encoding='utf-8').read(); f = json.load(open(os.path.join(d, mid + '.review-form.json'), encoding='utf-8'))
    sha = hashlib.sha256(raw.encode('utf-8')).hexdigest()
    if sha != f['packet_sha256']: sys.exit(f'{mid}: the form does not belong to this packet; run python tools/review_packet.py')
    S = sections(raw); head = [l for l in S[0][1] if l.startswith('**')]; where = next((l.split('**')[2].strip() for l in head if l.startswith('**In FieldClass')), '')
    skip = ('What you are asked to do', 'Review', 'Checklist', 'Verdict'); body = [(t, b) for t, b in S if t not in skip]
    ids = {t: 's' + str(i) for i, (t, b) in enumerate(body)}
    pick = lambda *w: next((ids[t] for t in ids if t.startswith(w)), '')
    look = {'specification': pick('Specification'), 'reference_implementation': pick('Numerical'), 'reference_cases': pick('Reference cases'), 'hard_cases': pick('Hard'), 'assumptions': pick('Assumptions'),
            'plausibility': pick('Scientific'), 'design': pick('Methodological'), 'simulations': pick('Simulation')}
    name = {v: k for k, v in ids.items()}
    packet = ''.join(f'<section class="card" id="{ids[t]}"><h3>{inline(t)}</h3>{md(b)}</section>' for t, b in body)
    qs = ''.join(f'<fieldset class="q" id="q-{k}"><legend><span class="n">{i}</span>{TITLES[k]}</legend><p>{html.escape(t)}</p>' + (f'<p class="look">Look at: <a href="#{look[k]}">{inline(name[look[k]])}</a></p>' if look.get(k) else (f'<p class="look">Look at: <b>{inline(where)}</b> in FieldClass</p>' if k == 'page_output' else '')) + '<div class="opt">' + ''.join(f'<label><input type="radio" name="{k}" value="{v}"><span>{v[0].upper() + v[1:]}</span></label>' for v in ('yes', 'no', 'not applicable')) + f'</div><label class="cm">Comment<textarea name="c-{k}" rows="2"></textarea></label></fieldset>' for i, (k, t) in enumerate(CHECKLIST, 1))
    T = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'review_form.html'), encoding='utf-8').read()
    data = json.dumps({'form': f, 'titles': TITLES}, ensure_ascii=False).replace('<', '\\u003c')
    for a, b in {'@@NAME@@': html.escape(f['method_name']), '@@VER@@': html.escape(f['fieldclass_version']), '@@WHERE@@': inline(where), '@@SHA@@': sha[:16], '@@PACKET@@': packet, '@@QUESTIONS@@': qs, '@@DATA@@': data}.items(): T = T.replace(a, b)
    return T

def main():
    a = [x for x in sys.argv[1:] if not x.startswith('--')]; have = sorted(x[:-3] for x in os.listdir(M.P('validation/review-packets')) if x.endswith('.md'))
    if '--check' in sys.argv:
        for i in have:
            t = page(i)
            if '@@' in t or len(re.findall(r'<fieldset class="q"', t)) != len(CHECKLIST): sys.exit(f'{i}: the review form is not complete')
        print(f'Review forms: {len(have)} packets can be turned into a form.'); return
    if not a: sys.exit(__doc__)
    os.makedirs(a[0], exist_ok=True)
    for i in a[1:] or have:
        if i not in have: sys.exit(f'no packet for {i}: run python tools/review_packet.py {i}')
        open(os.path.join(a[0], f'FieldClass review - {i}.html'), 'w', encoding='utf-8').write(page(i))
    print(f'Wrote {len(a[1:] or have)} review forms.')
if __name__ == '__main__': main()
