# Writes places/lymingtonmap.js from OpenStreetMap: the banks, buildings, pontoons and railway bridge at Lymington. (C) OpenStreetMap contributors, ODbL.
# python3 -I tools/build_lymington.py out.js a.osm b.osm ... , each from https://api.openstreetmap.org/api/0.6/map?bbox=west,south,east,north
# In metres from 50.7588 N 1.5360 W, east and north
import sys, math, json, xml.etree.ElementTree as E
LA, LO, K = 50.7588, -1.5360, 111320; C = K * math.cos(math.radians(LA)); nodes = {}; ways = {}
for f in sys.argv[2:]:
    r = E.parse(f).getroot()
    for n in r.iter('node'): nodes[n.get('id')] = ((float(n.get('lon')) - LO) * C, (float(n.get('lat')) - LA) * K)
    for w in r.iter('way'): ways[w.get('id')] = ({t.get('k'): t.get('v') for t in w.iter('tag')}, [x.get('ref') for x in w.iter('nd')])
pts = lambda ids: [nodes[i] for i in ids if i in nodes]
def thin(p, tol):
    if len(p) < 3: return p
    (x0, y0), (x1, y1) = p[0], p[-1]; L = math.hypot(x1 - x0, y1 - y0); far, at = 0, 0
    for i in range(1, len(p) - 1):
        x, y = p[i]; d = abs((x1 - x0) * (y0 - y) - (x0 - x) * (y1 - y0)) / L if L > .01 else math.hypot(x - x0, y - y0)
        if d > far: far, at = d, i
    return thin(p[:at + 1], tol)[:-1] + thin(p[at:], tol) if far > tol else [p[0], p[-1]]
# the coastline, end to end: up the west bank, round the head of the harbour, down the east
coast = [i for t, i in ways.values() if t.get('natural') == 'coastline']; chain = coast.pop(next(k for k, i in enumerate(coast) if '2944501' in ways and i == ways['2944501'][1]))
while True:
    k = next((k for k, i in enumerate(coast) if i[0] == chain[-1]), None)
    if k is None: break
    chain = chain + coast.pop(k)[1:]
water = [p for p in thin(pts(chain), .8) if p[1] > -900]
def box(p):        # the smallest rectangle round a building: middle, half its length and breadth, and which way it runs
    best = None
    for (ax, ay), (bx, by) in zip(p, p[1:]):
        a = math.atan2(by - ay, bx - ax); c, s = math.cos(a), math.sin(a); u = [x * c + y * s for x, y in p]; v = [y * c - x * s for x, y in p]; area = (max(u) - min(u)) * (max(v) - min(v))
        if best is None or area < best[0]: m, n = (max(u) + min(u)) / 2, (max(v) + min(v)) / 2; best = (area, m * c - n * s, m * s + n * c, (max(u) - min(u)) / 2, (max(v) - min(v)) / 2, a)
    _, x, y, l, w, a = best
    if w > l: l, w, a = w, l, a + math.pi / 2
    size = abs(sum(x0 * y1 - x1 * y0 for (x0, y0), (x1, y1) in zip(p, p[1:]))) / 2; return [round(x, 1), round(y, 1), round(l, 1), round(w, 1), round(a % math.pi, 2), round(size / (4 * l * w), 2)]
homes = sorted((box(pts(i)) for t, i in ways.values() if 'building' in t and len(pts(i)) > 3 and t['building'] not in ('shed', 'garage', 'garages', 'greenhouse')), key=lambda b: b[1]); homes = [b for b in homes if b[2] > 2.2 and -420 < b[0] < 240 and -160 < b[1] < 620]
flat = lambda l: [[round(x, 1), round(y, 1)] for x, y in l]
piers = [flat(pts(i)) for t, i in ways.values() if t.get('man_made') == 'pier' and pts(i)]
rails = [(t, i) for t, i in ways.values() if t.get('railway') == 'rail' and 'Branch' in t.get('name', '')]; over = next(i for t, i in rails if t.get('bridge')); line = list(over); rest = [i for t, i in rails if i != over]
while True:
    k = next((k for k, i in enumerate(rest) if i[0] == line[-1] or i[-1] == line[-1] or i[0] == line[0] or i[-1] == line[0]), None)
    if k is None: break
    i = rest.pop(k); line = line + i[1:] if i[0] == line[-1] else line + i[::-1][1:] if i[-1] == line[-1] else i[:-1] + line if i[-1] == line[0] else i[::-1][:-1] + line
rail = flat(pts(line)); span = [line.index(over[0]), line.index(over[-1])]
open(sys.argv[1], 'w').write('// Written by tools/build_lymington.py from OpenStreetMap (C) OpenStreetMap contributors, ODbL. Metres east and north of Town Quay. Don\'t open or edit.\n' + '\n'.join('export const %s = %s;' % (n, json.dumps(v, separators=(',', ':'))) for n, v in (('WATER', flat(water)), ('HOMES', homes), ('PIERS', piers), ('RAIL', rail), ('SPAN', span))) + '\n')
print(len(water), 'bank points,', len(homes), 'buildings,', len(piers), 'pontoons; first', flat(water[:2]), 'last', flat(water[-2:]))
