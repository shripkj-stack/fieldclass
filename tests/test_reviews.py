# v1.67: signed reviews set a method's review status, and incomplete ones are refused (tools/methods.py).
import json, os, sys, tempfile
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tools'))
import methods as M
fail = []
def ok(c, m):
    if not c: fail.append(m)
def review(**kw):
    r = {'method': 'anova-one-way', 'fieldclass_version': '1.67', 'packet_sha256': 'a' * 64, 'reviewer': {'name': 'Test Reviewer', 'affiliation': 'Test University'},
         'date': '2027-01-10', 'checklist': {k: {'answer': 'yes'} for k in M.REVIEW_CHECKLIST}, 'verdict': 'approved',
         'statement': 'I, Test Reviewer, reviewed the method and the answers are my own.'}
    r.update(kw); return r
with tempfile.TemporaryDirectory() as d:
    w = lambda name, r: json.dump(r, open(os.path.join(d, name), 'w'))
    w('a.json', review())
    w('b.json', review(method='glm', verdict='approved', checklist={**{k: {'answer': 'yes'} for k in M.REVIEW_CHECKLIST}, 'simulations': {'answer': 'no'}}))
    w('c.json', review(method='lmm', statement='Reviewed.'))
    w('d.json', review(method='t-test-two-sample', checklist={'specification': {'answer': 'yes'}}))
    w('e.json', review(method='chi-square-independence', verdict='approved with changes', checklist={**{k: {'answer': 'yes'} for k in M.REVIEW_CHECKLIST}, 'limitations': {'answer': 'no'}}))
    w('f.json', review(method='anova-one-way', date='2027-02-01', verdict='not approved'))
    rv, probs = M.load_reviews(d)
    ok(len(rv) == 3, f'three valid reviews, got {len(rv)}')
    ok(any('"approved" with a checklist item answered no' in p for p in probs), 'approved with a "no" is refused')
    ok(any("statement must carry the reviewer's name" in p for p in probs), 'a statement without the name is refused')
    ok(any('checklist items without an answer' in p for p in probs), 'an incomplete checklist is refused')
    reg, cases, scen, plaus, fns = M.load(); M.apply_reviews(reg, rv); M.analyse(reg, cases, scen, plaus, fns); B = {m['id']: m for m in reg['methods']}
    ok(B['anova-one-way']['review']['status'] == 'review: not approved', 'the newest review decides')
    ok(B['anova-one-way']['_level'] < 5, 'a method not approved stays below level 5')
    ok(B['chi-square-independence']['review']['status'] == 'reviewed with changes requested' and B['chi-square-independence']['_level'] < 5, 'changes requested is not level 5')
    rv2 = [r for r in rv if r['method'] != 'anova-one-way' or r['date'] == '2027-01-10']; reg, cases, scen, plaus, fns = M.load(); M.apply_reviews(reg, rv2); M.analyse(reg, cases, scen, plaus, fns); B = {m['id']: m for m in reg['methods']}
    a = B['anova-one-way']
    ok(a['review']['status'] == 'reviewed' and 'Test Reviewer' in a['review']['by'], 'an approved review gives the status reviewed with the name')
    ok(a['_level'] == (5 if a['_level'] >= 4 else a['_level']), 'level 5 only on top of level 4')
    ok(B['glm']['review']['status'] == 'awaiting review', 'a refused review changes nothing')
if fail: print('\n'.join(fail)); sys.exit(1)
print('Signed reviews: valid reviews set the status, the newest decides, incomplete ones are refused; none committed by the author.')
