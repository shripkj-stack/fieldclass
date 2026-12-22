"""v1.68: FieldClass exports checked by other people's software and the official schemas.
Usage: python3 tests/interop_external.py DIR SCHEMAS   (DIR from `node tests/interop.mjs --write DIR`)
SCHEMAS holds checkouts of gbif/rs.gbif.org, gbif/eml-profile, tdwg/dwc and oat-sa/qti-sdk (see tests/interop_schemas.sh).
Needs: pip install frictionless python-dwca-reader rocrate jsonschema lxml"""
import json, pathlib, re, shutil, sys, tempfile, zipfile
from lxml import etree
D, X = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
bad, done = [], []


class Local(etree.Resolver):
    """schemas import others by web address: serve them from the checkouts"""
    def resolve(self, url, pubid, ctx):
        name = url.split('/')[-1]
        for start, base in (('https://raw.githubusercontent.com/tdwg/dwc/master/', X / 'dwc'), ('http://rs.gbif.org/', X / 'rs.gbif.org'), ('https://rs.gbif.org/', X / 'rs.gbif.org')):
            if url.startswith(start) and (base / url[len(start):]).exists():
                return self.resolve_filename(str(base / url[len(start):]), ctx)
        if url.startswith('http'):
            hit = next((p for p in X.rglob(name)), None)
            if hit:
                return self.resolve_filename(str(hit), ctx)


def xsd(schema, files, what, drop=None):
    p = etree.XMLParser(no_network=True); p.resolvers.add(Local())
    t = etree.parse(str(schema), p)
    for i in t.getroot().findall('{http://www.w3.org/2001/XMLSchema}import'):
        if drop and i.get('namespace') == drop:
            t.getroot().remove(i)
    s = etree.XMLSchema(t)
    for f in files:
        if not s.validate(etree.parse(str(f))):
            bad.append(f'{what}: {f.name}: ' + '; '.join(f'line {e.line}: {e.message}' for e in list(s.error_log)[:6]))
    done.append(what)


# Frictionless Data Package
from frictionless import Package, system
system.trusted = True
r = Package(str(D / 'package/datapackage.json')).validate()
if not r.valid:
    bad.append('Data Package: ' + str(r.flatten(['title', 'message'])[:6]))
done.append('Data Package (frictionless)')
# Darwin Core Archive
from dwca.read import DwCAReader
z = pathlib.Path(tempfile.mkdtemp()) / 'a.zip'
with zipfile.ZipFile(z, 'w') as f:
    for p in (D / 'dwca').iterdir():
        f.write(p, p.name)
with DwCAReader(str(z)) as a:
    rows = list(a)
    ns = 'http://rs.tdwg.org/dwc/terms/'
    if len(rows) != 3 or rows[0].data[ns + 'scientificName'] != 'Onychargia atrocyana' or rows[2].data[ns + 'locality'] != 'Line\nbreak':
        bad.append('Darwin Core Archive: read back differently: ' + str([x.data for x in rows])[:600])
done.append('Darwin Core Archive (python-dwca-reader)')
# the text schema imports TDWG's terms schema without using it, and that schema (2026) refers to a namespace it does not
# import, so no validator can load it: the terms are checked against its list of names instead
xsd(X / 'dwc/docs/text/tdwg_dwc_text.xsd', [D / 'dwca/meta.xml'], 'meta.xml (TDWG schema)', drop=ns)
known = set(re.findall(r'<xs:element name="(\w+)"', (X / 'dwc/docs/xml/tdwg_dwcterms.xsd').read_text()))
used = json.loads((D / 'dwc_terms.json').read_text())
if set(used) - known:
    bad.append('Darwin Core terms that do not exist: ' + ', '.join(sorted(set(used) - known)))
done.append(f'Darwin Core term names ({len(used)})')
xsd(X / 'eml-profile/eml.xsd', [D / 'dwca/eml.xml'], 'eml.xml (GBIF profile 1.3)')
# QTI
q = X / 'qti-sdk/src/qtism/data/storage/xml/schemes'
xsd(q / 'qtiv2p1/imsqti_v2p1.xsd', sorted((D / 'qti/items').glob('*.xml')), 'QTI 2.1 items (1EdTech schema)')
xsd(q / 'imscp_v1p1.xsd', [D / 'qti/imsmanifest.xml'], 'QTI manifest (IMS Content Packaging schema)')
# RO-Crate
from rocrate.rocrate import ROCrate
c = ROCrate(str(D / 'crate'))
if c.name != 'Review' or len(list(c.data_entities)) != 2:
    bad.append('RO-Crate: read back differently')
done.append('RO-Crate (ro-crate-py)')
# JSON Schema: valid itself, accepts a workspace, refuses a broken one
import jsonschema
S = json.loads((D / 'workspace.schema.json').read_text()); jsonschema.Draft202012Validator.check_schema(S)
V = jsonschema.Draft202012Validator(S); good = {'app': 'FieldClass', 'version': '1.68', 'state': {'projects': [{'id': 1, 'title': 'x', 'later': 1}], 'questions': []}}
if list(V.iter_errors(good)) or not list(V.iter_errors({**good, 'state': {'projects': [{'title': 'no id'}]}})):
    bad.append('JSON Schema does not tell a good workspace from a bad one')
for f in sys.argv[3:]:
    e = list(V.iter_errors(json.loads(pathlib.Path(f).read_text())))
    if e:
        bad.append(f'JSON Schema: {f}: ' + '; '.join('/'.join(map(str, x.path)) + ': ' + x.message[:120] for x in e[:8]))
done.append('JSON Schema (jsonschema)')
# CSL-JSON: Pandoc formats it
if shutil.which('pandoc'):
    import subprocess
    t = subprocess.run(['pandoc', '-f', 'csljson', '-t', 'plain', '--citeproc', str(D / 'refs.json')], capture_output=True, text=True)
    if t.returncode or 'Jana' not in t.stdout or not re.search(r'2024', t.stdout):
        bad.append('CSL-JSON: Pandoc: ' + (t.stderr or t.stdout)[:300])
    done.append('CSL-JSON (Pandoc)')
if bad:
    print('Exports that other software does not accept:\n - ' + '\n - '.join(bad)); sys.exit(1)
print('Exports accepted by: ' + ', '.join(done) + '.')
