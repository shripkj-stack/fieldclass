#!/usr/bin/env python3
"""Icons for Diagrams & infographics: Lucide line icons (ISC licence) as paths on a 100 x 100 grid, and icons drawn for FieldClass.
Usage: python3 tools/diagram_icons.py <lucide-static>/icons      writes src/js/teaching/engine/1182-diagram-icons.js"""
import re, sys, json, pathlib, xml.etree.ElementTree as ET
from fontTools.svgLib.path import parse_path
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = pathlib.Path(sys.argv[1])
L = {
 'animal': 'bird:Bird (songbird) cat:Cat dog:Dog rabbit:Rabbit rat:Mouse or rat squirrel:Squirrel turtle:Turtle snail:Snail bug:Beetle worm:Worm shrimp:Shrimp fish-symbol:Fish outline shell:Shell egg:Egg feather:Feather paw-print:Footprint bone:Bone panda:Panda',
 'plant': 'sprout:Seedling clover:Clover leafy-green:Leafy vegetable tree-pine:Conifer tree-palm:Palm trees:Forest wheat:Cereal apple:Apple cherry:Cherry citrus:Citrus fruit grape:Grapes banana:Banana carrot:Carrot (root) bean:Bean nut:Nut or seed rose:Rose',
 'body': 'brain:Brain heart:Heart (symbol) heart-pulse:Heartbeat eye:Eye ear:Ear hand:Hand footprints:Footsteps person-standing:Person users:People baby:Baby droplet:Blood or drop',
 'lab': 'test-tubes:Test tubes test-tube-diagonal:Test tube (tilted) flask-round:Round flask syringe:Syringe pill:Medicine tablets:Tablets stethoscope:Stethoscope atom:Atom magnet:Magnet biohazard:Biohazard radiation:Radiation refrigerator:Refrigerator microwave:Oven or incubator weight:Weight battery:Power',
 'nature': 'mountain:Mountain waves:Water body or sea cloud-rain:Rain cloud-sun:Weather snowflake:Cold wind:Wind flame:Fire earth:Earth tent:Field camp map:Map map-pin:Site compass:Direction binoculars:Field observation factory:Industry recycle:Recycling tractor:Farming ship:Boat car:Traffic trash-2:Waste moon:Night zap:Energy umbrella:Shelter',
 'work': 'users-round:Class school:School or college graduation-cap:Education clipboard-list:Checklist notebook-pen:Field notes camera:Photograph calculator:Calculate laptop:Computer database:Data lightbulb:Idea target:Aim calendar:Date ruler:Measure hash:Number circle-question-mark:Question message-circle:Discussion search:Search trophy:Success x:Wrong plus:Add arrow-up:Increase arrow-down:Decrease shield-check:Protection lock:Closed handshake:Cooperation swords:Competition',
}
OWN = {
 'cellpart': {
  'mitochondrion': ('Mitochondrion', '<ellipse cx="50" cy="50" rx="42" ry="24"/><path d="M18 50c4-14 10-14 12 0s8 14 11 0 8-14 11 0 8 14 11 0 8-14 11 0 6 8 8 0"/>'),
  'chloroplast': ('Chloroplast', '<ellipse cx="50" cy="50" rx="42" ry="25"/><path d="M22 42h14M22 49h14M22 56h14M44 38h14M44 45h14M44 52h14M44 59h14M66 44h12M66 51h12M36 49h8M58 48h8" stroke-width="4"/>'),
  'nucleus': ('Nucleus', '<circle cx="50" cy="50" r="38" stroke-dasharray="26 7"/><circle cx="50" cy="50" r="30"/><circle cx="58" cy="44" r="9" fill="currentColor"/>'),
  'chromosome': ('Chromosome', '<path d="M34 12c-4 16 6 26 12 38-6 12-16 22-12 38M66 12c4 16-6 26-12 38 6 12 16 22 12 38" stroke-width="11"/><circle cx="50" cy="50" r="5" fill="currentColor"/>'),
  'golgi': ('Golgi apparatus', '<path d="M16 32c20 14 48 14 68 0M20 45c18 12 42 12 60 0M25 58c16 10 34 10 50 0M31 70c12 7 26 7 38 0"/><circle cx="86" cy="52" r="5"/><circle cx="14" cy="60" r="4"/><circle cx="76" cy="78" r="5"/>'),
  'ribosome': ('Ribosome', '<path d="M24 46c0-18 12-28 27-28s27 10 27 28z"/><path d="M28 54h44c0 14-10 24-22 24S28 68 28 54z"/><path d="M8 50h84" stroke-width="4"/>'),
  'neuron': ('Nerve cell', '<circle cx="26" cy="42" r="13"/><circle cx="26" cy="42" r="4" fill="currentColor"/><path d="M17 32L8 20M26 29V12M15 49L5 58M22 55l-4 16M39 44h10"/><rect x="49" y="39" width="12" height="10" rx="5"/><rect x="65" y="39" width="12" height="10" rx="5"/><path d="M77 44h6l9-10M83 44l9 0M83 44l9 10"/>'),
  'bloodcell': ('Red blood cells', '<ellipse cx="38" cy="38" rx="25" ry="19"/><ellipse cx="38" cy="38" rx="10" ry="6"/><ellipse cx="64" cy="66" rx="25" ry="19"/><ellipse cx="64" cy="66" rx="10" ry="6"/>'),
  'sperm': ('Sperm cell', '<ellipse cx="20" cy="50" rx="12" ry="9" fill="currentColor" fill-opacity=".3"/><path d="M32 50h10c10 0 10-10 20-10s10 18 20 18 8-8 12-8"/>'),
  'antibody': ('Antibody', '<path d="M50 90V52L26 24M50 52l24-28M42 88V56L19 30M58 88V56l23-26"/><circle cx="22" cy="16" r="6"/><circle cx="78" cy="16" r="6"/>'),
  'enzyme': ('Enzyme and substrate', '<path d="M82 34A38 38 0 1 0 82 74L62 64V44z"/><path d="M92 46v16L74 60V48z" fill="currentColor" fill-opacity=".35"/>'),
  'amoeba': ('Amoeba', '<path d="M20 34c8-14 18 2 28-8s26-14 30 2-6 14 4 22 6 24-8 22-10 8-22 14-20-2-24-12-16-4-20-16 6-14 12-24z"/><circle cx="52" cy="50" r="9" fill="currentColor" fill-opacity=".35"/><circle cx="34" cy="56" r="4"/><circle cx="66" cy="38" r="4"/>')},
 'animal': {
  'butterfly': ('Butterfly', '<path d="M50 28v46" stroke-width="6"/><path d="M49 36C40 14 12 10 12 28c0 14 16 22 36 20M49 50c-18 2-28 12-22 24 6 10 20 0 22-14M51 36c9-22 37-26 37-8 0 14-16 22-36 20M51 50c18 2 28 12 22 24-6 10-20 0-22-14M49 28l-8-14M51 28l8-14"/>'),
  'frog': ('Frog', '<path d="M22 60c0-20 12-30 28-30s28 10 28 30c0 12-12 20-28 20S22 72 22 60z"/><circle cx="34" cy="28" r="9"/><circle cx="66" cy="28" r="9"/><circle cx="34" cy="28" r="3" fill="currentColor"/><circle cx="66" cy="28" r="3" fill="currentColor"/><path d="M34 56c10 8 22 8 32 0M24 66L8 78l14 8M76 66l16 12-14 8"/>'),
  'snake': ('Snake', '<path d="M12 80c14 8 24-2 18-14S22 44 38 40s30 12 40 2 2-24-10-22" stroke-width="9"/><path d="M68 20l-12-4M56 16l-7-4M56 16l-8 2" stroke-width="3"/>'),
  'cow': ('Cattle', '<path d="M30 34h40l-4 34c-2 14-30 14-32 0z"/><path d="M30 34c-10-2-16-10-14-20 4 8 12 10 20 12M70 34c10-2 16-10 14-20-4 8-12 10-20 12M30 40L14 46l14 6M70 40l16 6-14 6"/><ellipse cx="50" cy="70" rx="17" ry="11"/><circle cx="41" cy="48" r="3" fill="currentColor"/><circle cx="59" cy="48" r="3" fill="currentColor"/><path d="M44 70h1M55 70h1" stroke-width="6"/>'),
  'mosquito': ('Mosquito', '<path d="M34 34l34 22" stroke-width="7"/><circle cx="29" cy="31" r="7"/><path d="M23 34L10 46M44 38c10-20 30-26 40-20-6 10-22 18-38 22M42 42L30 60v22M50 48l-4 18 6 20M58 52l6 14v20"/>'),
  'starfish': ('Starfish', '<path d="M50 10l10 28 30 2-23 19 8 30-25-17-25 17 8-30L10 40l30-2z"/><path d="M50 30v20M50 50l17-6M50 50l12 16M50 50L38 66M50 50l-17-6" stroke-width="3"/>'),
  'jellyfish': ('Jellyfish', '<path d="M16 46c0-22 14-34 34-34s34 12 34 34c-8 6-14-2-22 2s-16 4-24 0-14 4-22-2z"/><path d="M28 52c-4 12 6 18 0 34M42 54c-4 12 4 18 0 36M58 54c4 12-4 18 0 36M72 52c4 12-6 18 0 34"/>')},
 'plant': {
  'mushroom': ('Mushroom (fungus)', '<path d="M12 50c0-22 16-36 38-36s38 14 38 36z"/><path d="M40 50c2 14 0 26-6 36h32c-6-10-8-22-6-36"/><circle cx="38" cy="32" r="4"/><circle cx="60" cy="28" r="5"/><circle cx="70" cy="42" r="3"/>'),
  'root': ('Root', '<path d="M50 8v80M50 26L28 44l-8 18M50 26l22 18 8 18M50 46L34 62l-4 18M50 46l16 16 4 18" /><path d="M50 8L38 2M50 8l12-6"/>'),
  'seaweed': ('Seaweed', '<path d="M34 92c-10-14 8-22 0-36s8-22 0-36M54 92c-8-12 8-22 0-34s8-18 2-28M72 92c-8-10 6-18 0-30s6-16 2-24"/><path d="M14 92h74"/>'),
  'grass': ('Grass', '<path d="M50 90C50 60 48 36 40 14M50 90c-2-26-12-44-30-54M50 90c2-30 10-50 26-68M50 90c4-20 16-32 34-38M50 90c-4-14-16-22-32-24"/>'),
  'cactus': ('Desert plant', '<path d="M42 90V24a8 8 0 0 1 16 0v66M42 60h-8a10 10 0 0 1-10-10V38M58 52h8a10 10 0 0 0 10-10V32M26 90h48"/><path d="M50 32v4M50 46v4M50 60v4M50 74v4" stroke-width="3"/>'),
  'seed': ('Germinating seed', '<path d="M30 58c0-12 10-18 22-18s20 8 20 18-10 16-22 16-20-6-20-16z"/><path d="M50 40c0-14 4-22 14-28M58 24c-8-2-12-8-12-14 8 0 14 4 12 14zM50 74c-2 8 2 12-2 20M42 72l-8 10"/>')},
 'body': {
  'lungs': ('Lungs', '<path d="M50 10v30M50 40l-12 10M50 40l12 10M40 32C26 36 14 56 14 76c0 12 12 12 24 4 4-4 4-20 2-48zM60 32c14 4 26 24 26 44 0 12-12 12-24 4-4-4-4-20-2-48z"/>'),
  'kidney': ('Kidney', '<path d="M58 14C34 6 18 26 18 50s16 44 40 36c14-4 10-18 2-24-8-6-8-18 0-24 8-6 12-20-2-24z"/><path d="M56 50h20v38"/><path d="M34 34l10 8M28 50h12M34 66l10-8" stroke-width="3"/>'),
  'stomach': ('Stomach', '<path d="M36 8v18c0 10-16 14-16 34 0 18 14 30 32 30 14 0 24-8 24-18h14V58H76c-6 0-6 4-12 4-8 0-6-10-2-20 4-12 0-24-12-22V8"/>'),
  'muscle': ('Muscle', '<path d="M8 50h12c10-22 50-22 60 0h12M20 50c10 22 50 22 60 0"/><path d="M28 50c10-10 34-10 44 0M28 50c10 10 34 10 44 0M30 50h40" stroke-width="3"/>'),
  'tooth': ('Tooth', '<path d="M26 20c8-8 16-2 24-2s16-6 24 2c10 12 2 26-2 36s-4 32-12 32-4-22-10-22-2 22-10 22-8-22-12-32-12-24-2-36z"/>')},
 'lab': {
  'gel': ('Gel electrophoresis', '<rect x="14" y="10" width="72" height="80" rx="4"/><path d="M24 20h10M45 20h10M66 20h10" stroke-width="7"/><path d="M24 38h10M24 58h10M24 70h10M45 46h10M45 64h10M66 34h10M66 54h10M66 76h10" stroke-width="4"/>'),
  'centrifuge': ('Centrifuge', '<path d="M12 46c0-20 16-32 38-32s38 12 38 32v32a8 8 0 0 1-8 8H20a8 8 0 0 1-8-8z"/><circle cx="50" cy="46" r="20"/><path d="M50 32v8M50 52v8M36 46h8M56 46h8M26 76h20"/><circle cx="72" cy="76" r="3" fill="currentColor"/>'),
  'burner': ('Bunsen burner', '<path d="M50 10c10 12 12 18 12 24a12 12 0 0 1-24 0c0-6 2-12 12-24z"/><path d="M44 48h12v32H44zM26 90h48M34 90c0-6 4-10 10-10h12c6 0 10 4 10 10M56 68h22"/>'),
  'funnel': ('Filter or funnel', '<path d="M12 14h76L58 52v26l-16 12V52z"/><path d="M28 28h44" stroke-width="3"/>'),
  'net': ('Hand net', '<circle cx="36" cy="32" r="22"/><path d="M52 48l38 42M22 20l28 24M18 34l22 18M34 12l22 18M50 18L22 44M56 28L32 52" stroke-width="3"/>'),
  'quadrat': ('Quadrat', '<path d="M12 12h76v76H12zM37 12v76M63 12v76M12 37h76M12 63h76"/><circle cx="25" cy="26" r="4" fill="currentColor"/><circle cx="74" cy="50" r="4" fill="currentColor"/><circle cx="49" cy="76" r="4" fill="currentColor"/>')}}
f = lambda v: ('%.1f' % v).rstrip('0').rstrip('.').replace('-0', '0') if abs(v) < .05 else ('%.1f' % v).rstrip('0').rstrip('.')
K = 100 / 24


def lucide(name):
    parts, dots = [], ''
    for el in ET.parse(SRC / (name + '.svg')).getroot().iter():
        t, a = el.tag.split('}')[-1], el.attrib; g = lambda k, d=0: float(a.get(k, d))
        if t == 'path': d = a['d']
        elif t in ('circle', 'ellipse'):
            rx, ry = (g('r'), g('r')) if t == 'circle' else (g('rx'), g('ry')); d = f"M{g('cx')-rx} {g('cy')}a{rx} {ry} 0 1 0 {2*rx} 0a{rx} {ry} 0 1 0 {-2*rx} 0Z"
        elif t == 'line': d = f"M{g('x1')} {g('y1')}L{g('x2')} {g('y2')}"
        elif t in ('polyline', 'polygon'): p = re.findall(r'-?[\d.]+', a['points']); d = 'M' + 'L'.join(' '.join(p[i:i+2]) for i in range(0, len(p), 2)) + ('Z' if t == 'polygon' else '')
        elif t == 'rect':
            x, y, w, h = g('x'), g('y'), g('width'), g('height'); r = min(float(a.get('rx', a.get('ry', 0))), w/2, h/2)
            d = f"M{x+r} {y}H{x+w-r}a{r} {r} 0 0 1 {r} {r}V{y+h-r}a{r} {r} 0 0 1 {-r} {r}H{x+r}a{r} {r} 0 0 1 {-r} {-r}V{y+r}a{r} {r} 0 0 1 {r} {-r}Z" if r else f"M{x} {y}H{x+w}V{y+h}H{x}Z"
        else: continue
        s = SVGPathPen(None, ntos=f); parse_path(d, TransformPen(s, (K, 0, 0, K, 0, 0))); parts.append(s.getCommands())
    return '<path d="' + ''.join(parts) + '"/>'


out, groups, n = {}, {}, 0
for g, s in L.items():
    for name, label in re.findall(r'([a-z0-9-]+):(.+?)(?= [a-z0-9-]+:|$)', s):
        if not (SRC / (name + '.svg')).exists(): print('not in Lucide:', name); continue
        k = 'l_' + name.replace('-', '_'); out[k] = [label, lucide(name)]; groups.setdefault(g, []).append(k)
for g, d in OWN.items():
    for k, v in d.items(): out[k] = list(v); groups.setdefault(g, []).append(k)
J = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
p = ROOT / 'src/js/teaching/engine/1182-diagram-icons.js'
p.write_text('/*fc-engine:begin*/\n/* v1.81 More icons for diagrams, made by tools/diagram_icons.py. Keys that start with l_: Lucide (https://lucide.dev, ISC licence, © Lucide contributors); the others were drawn for FieldClass. */\nconst GR_ICONS2={\n' + ',\n'.join(f' {k}:{J(v)}' for k, v in out.items()) + '};\nconst GR_ICON_GROUPS=' + J(groups) + ';\n/*fc-engine:end*/\n', encoding='utf8')
print(len(out), 'icons', p.stat().st_size, 'bytes')
