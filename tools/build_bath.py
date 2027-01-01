# Writes places/bathmap.js from OpenStreetMap: the buildings round Bath Road, Lymington, the marsh across the river, the beacons and the ferry's way. (C) OpenStreetMap contributors, ODbL.
# python3 -I tools/build_bath.py out.js a.osm b.osm ... , each from https://api.openstreetmap.org/api/0.6/map?bbox=west,south,east,north . Metres from 50.7588 N 1.5360 W, east and north, as in build_lymington.py
import sys, math, json, xml.etree.ElementTree as E
LA, LO, K = 50.7588, -1.5360, 111320; C = K * math.cos(math.radians(LA)); nodes = {}; ways = {}; tags = {}
for f in sys.argv[2:]:
    r = E.parse(f).getroot()
    for n in r.iter('node'): nodes[n.get('id')] = ((float(n.get('lon')) - LO) * C, (float(n.get('lat')) - LA) * K); tags[n.get('id')] = {t.get('k'): t.get('v') for t in n.iter('tag')}
    for w in r.iter('way'): ways[w.get('id')] = ({t.get('k'): t.get('v') for t in w.iter('tag')}, [x.get('ref') for x in w.iter('nd')])
pts = lambda ids: [nodes[i] for i in ids if i in nodes]
def box(p):        # the smallest rectangle round a building: middle, half its length and breadth, which way it runs, how much of it is filled
    best = None
    for (ax, ay), (bx, by) in zip(p, p[1:]):
        a = math.atan2(by - ay, bx - ax); c, s = math.cos(a), math.sin(a); u = [x * c + y * s for x, y in p]; v = [y * c - x * s for x, y in p]; area = (max(u) - min(u)) * (max(v) - min(v))
        if best is None or area < best[0]: m, n = (max(u) + min(u)) / 2, (max(v) + min(v)) / 2; best = (area, m * c - n * s, m * s + n * c, (max(u) - min(u)) / 2, (max(v) - min(v)) / 2, a)
    _, x, y, l, w, a = best
    if w > l: l, w, a = w, l, a + math.pi / 2
    size = abs(sum(x0 * y1 - x1 * y0 for (x0, y0), (x1, y1) in zip(p, p[1:]))) / 2; return [round(x, 1), round(y, 1), round(l, 1), round(w, 1), round(a % math.pi, 2), round(size / (4 * l * w), 2)]
flat = lambda l: [[round(x, 1), round(y, 1)] for x, y in l]; OWN = ('Royal Lymington Yacht Club', 'Lymington Harbour Commissioners')       # built by hand, in bathroad.js
homes = [box(pts(i)) for t, i in ways.values() if 'building' in t and len(pts(i)) > 3 and t['building'] not in ('shed', 'garage', 'garages', 'greenhouse') and t.get('name') not in OWN]; homes = sorted((b for b in homes if b[2] > 2.2 and math.hypot(b[0] - 524, b[1] + 452) < 420), key=lambda b: b[1])
marsh = [flat(pts(i)) for t, i in ways.values() if t.get('natural') == 'wetland' and t.get('tidal') == 'yes' and min(math.hypot(x - 524, y + 452) for x, y in pts(i)) < 600]
ferry = flat(next(pts(i) for t, i in ways.values() if t.get('route') == 'ferry' and 'Wightlink' in t.get('name', '')))[::-1]; ferry = [p for p in ferry if p[1] > -1300]
posts = [[*flat([nodes[k]])[0], 1 if 'port' in str(t) else 0] for k, t in tags.items() if t.get('seamark:type') == 'beacon_lateral' and math.hypot(nodes[k][0] - 524, nodes[k][1] + 452) < 600]
open(sys.argv[1], 'w').write('// Written by tools/build_bath.py from OpenStreetMap (C) OpenStreetMap contributors, ODbL. Metres east and north of Town Quay. Don\'t open or edit.\n' + '\n'.join('export const %s = %s;' % (n, json.dumps(v, separators=(',', ':'))) for n, v in (('HOMES', homes), ('MARSH', marsh), ('FERRY', ferry), ('POSTS', posts))) + '\n')
print(len(homes), 'buildings,', [len(m) for m in marsh], 'marsh points,', len(ferry), 'ferry', ferry[:3], posts)
