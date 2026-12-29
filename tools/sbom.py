#!/usr/bin/env python3
"""The libraries inside fieldclass.html as a CycloneDX 1.6 list (SBOM), made from tools/vendor.json.
Use: python3 tools/sbom.py fieldclass.cdx.json     or  python3 tools/sbom.py --check"""
import hashlib, json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def sbom():
    version = re.search(r"APP_VERSION='([^']+)'", (ROOT / 'src/js/platform/engine/000-start.js').read_text(encoding='utf-8')).group(1)
    app = hashlib.sha256((ROOT / 'fieldclass.html').read_bytes()).hexdigest()
    parts = []
    for v in json.loads((ROOT / 'tools/vendor.json').read_text(encoding='utf-8')):
        c = {'type': 'library', 'bom-ref': v['file'], 'name': v['name'], 'version': str(v['version']), 'description': v['used_for'],
             'licenses': [{'license': {'name': v['licence']}}],
             'hashes': [{'alg': 'SHA-256', 'content': v['sha256']}], 'properties': [{'name': 'fieldclass:file', 'value': v['file']}]}
        npm = re.match(r'(@?[\w.-]+(?:/[\w.-]+)?)', v.get('npm') or '')
        if npm and re.match(r'\d+\.\d+', str(v['version'])):
            c['purl'] = f"pkg:npm/{npm.group(1).replace('@', '%40')}@{v['version']}"
        parts.append(c)
    return {'bomFormat': 'CycloneDX', 'specVersion': '1.6', 'version': 1,
            'metadata': {'component': {'type': 'application', 'bom-ref': 'fieldclass', 'name': 'FieldClass', 'version': version,
                                       'licenses': [{'license': {'id': 'MIT'}}], 'hashes': [{'alg': 'SHA-256', 'content': app}],
                                       'externalReferences': [{'type': 'vcs', 'url': 'https://github.com/shripkj-stack/fieldclass'}]}},
            'components': parts, 'dependencies': [{'ref': 'fieldclass', 'dependsOn': [c['bom-ref'] for c in parts]}]}


if __name__ == '__main__':
    B = sbom()
    refs = [c['bom-ref'] for c in B['components']]
    if len(set(refs)) != len(refs) or not all(re.fullmatch(r'[0-9a-f]{64}', c['hashes'][0]['content']) for c in B['components']):
        sys.exit('tools/vendor.json: a file is listed twice, or a SHA-256 is not complete')
    if sys.argv[1:] == ['--check']:
        print(f'SBOM: {len(refs)} library files, {sum("purl" in c for c in B["components"])} of them from npm.')
    elif len(sys.argv) == 2:
        Path(sys.argv[1]).write_text(json.dumps(B, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')
    else:
        sys.exit(__doc__)
