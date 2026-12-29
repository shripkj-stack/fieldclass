#!/usr/bin/env python3
"""Puts the npm package of a release together (used by .github/workflows/publish-npm.yml).
Use: python3 tools/package.py FOLDER v1.97      The folder must be new or empty."""
import json, re, shutil, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def main(out, tag):
    version = re.search(r"APP_VERSION='([^']+)'", (ROOT / 'src/js/platform/engine/000-start.js').read_text(encoding='utf-8')).group(1)
    if tag != 'v' + version:
        sys.exit(f'The tag is {tag}, but the source is version {version}')
    out = Path(out)
    out.mkdir(parents=True, exist_ok=True)
    if any(out.iterdir()):
        sys.exit(f'{out} is not empty')
    for f in ('fieldclass.html', 'README.md', 'LICENSE', 'CITATION.cff', 'docs/FieldClass_user_guide.pdf'):
        shutil.copy(ROOT / f, out)
    subprocess.run([sys.executable, str(ROOT / 'tools/sbom.py'), str(out / 'fieldclass.cdx.json')], check=True)
    n = version.split('.')
    (out / 'package.json').write_text(json.dumps({
        'name': 'fieldclass', 'version': '.'.join((n + ['0'])[:3]),
        'description': 'FieldClass: Biology Research & Teaching. An offline app in one HTML file; open fieldclass.html in a browser.',
        'license': 'MIT', 'author': 'Pathik Kr Jana', 'homepage': 'https://github.com/shripkj-stack/fieldclass',
        'repository': {'type': 'git', 'url': 'git+https://github.com/shripkj-stack/fieldclass.git'},
        'files': sorted(p.name for p in out.iterdir()),
        'publishConfig': {'registry': 'https://registry.npmjs.org', 'access': 'public'}}, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')


if __name__ == '__main__':
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(*sys.argv[1:])
