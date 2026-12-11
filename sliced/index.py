"""Index the contour files and name each structure from the SMP TA98 tables.

The exporter walked the rows of jos_sliced_api.csv, mostly in descending row id,
and numbered one <g><title> per slice from x_min to x_max, whether or not that
slice has a contour. So titles in order form runs of rising slices, and each run
is one row, several adjoining rows, or (with a skipped slice) part of one row.
A dynamic programme aligns runs with rows, preferring the exporter's row order.
"""
import collections, csv, json, pathlib, re

ROOT = pathlib.Path(__file__).parent
DATA, OUT = ROOT / 'data', ROOT / 'out'
OUT.mkdir(exist_ok=True)
csv.field_size_limit(10 ** 9)
PIXEL_MM = 0.2          # contour pixel (2468 x 1407)
SLICE_MM = 0.2          # one slice number
CENTRE_U = 1234.0

entries = []                              # (title, slice, [(is_hole, d)])
for file in sorted((DATA / 'vectors').glob('*.svg')):
    z = int(file.stem)
    for group in file.read_text().split('<g')[1:]:
        title = re.search(r'<title>(\d+)</title>', group)
        if title:
            paths = [(opacity == '0.25', d) for opacity, d in
                     re.findall(r'<path[^>]*?opacity="([^"]*)"[^>]*?\sd="([^"]*)"', group)]
            entries.append((int(title.group(1)), z, paths))
entries.sort(key=lambda e: e[0])
runs = [[entries[0]]]
for previous, entry in zip(entries, entries[1:]):
    if entry[0] == previous[0] + 1 and entry[1] == previous[1] + 5:
        runs[-1].append(entry)
    else:
        runs.append([entry])

terms = collections.defaultdict(dict)
for row in csv.DictReader(open(DATA / 'smp' / 'term.csv', encoding='utf-8')):
    terms[row['term_id']].setdefault(row['lang'], row['term'])
rows = {int(r['id']): r for r in csv.DictReader(open(DATA / 'smp' / 'jos_sliced_api.csv'))}
low = {i: int(r['x_min']) for i, r in rows.items()}
high = {i: int(r['x_max']) for i, r in rows.items()}
starting = collections.defaultdict(list)
for i in rows:
    starting[low[i]].append(i)


def candidates(first, last, slack):
    """Row chains (descending ids, adjoining ranges) covering slices first..last."""
    found = []
    for offset in ([0] if not slack else [5, -5]):
        for i in starting.get(first + offset, []):
            chain = [i]
            while high[chain[-1]] < last and chain[-1] - 1 in rows and low[chain[-1] - 1] == high[chain[-1]] + 5:
                chain.append(chain[-1] - 1)
            if high[chain[-1]] == last:
                found.append(tuple(chain))
    return found


# state per run boundary: last row id -> (score, rows used, [(first run, end run, chain)])
states = [{} for _ in range(len(runs) + 1)]
states[0][None] = (0, frozenset(), [])


def offer(position, key, value):
    if key not in states[position] or value[0] > states[position][key][0]:
        states[position][key] = value


for i in range(len(runs)):
    for last_id, (score, used, path) in states[i].items():
        offer(i + 1, last_id, (score - 8, used, path))                      # leave unnamed
        end = runs[i][-1][1]
        for j in range(i + 1, min(i + 7, len(runs) + 1)):
            if j > i + 1:                       # same row continued past skipped slices
                a, b = runs[j - 2][-1], runs[j - 1][0]
                if not (b[0] == a[0] + 1 and b[1] > a[1]):
                    break
            first, end = runs[i][0][1], runs[j - 1][-1][1]
            for slack, bonus in ((False, 6), (True, -2)):
                for chain in candidates(first, end, slack):
                    if used & set(chain):
                        continue
                    step = 0 if last_id is None else last_id - chain[0]
                    link = 10 if step == 1 else 4 if 1 < step <= 4 else 1 if -60 <= step < 0 else -2
                    offer(j, chain[-1], (score + bonus + link - (j - i - 1), used | set(chain),
                                         path + [(i, j, chain)]))
matched = max(states[-1].values(), key=lambda v: v[0])[2]

blocks, assigned = {}, {}                  # row id -> {slice: paths}, row
for i, j, chain in matched:
    members = [e for run in runs[i:j] for e in run]
    for row_id in chain:
        # Rows sharing a run split it exactly at their own ranges; a row that has
        # the run to itself keeps all of it (a range can be off by one slice).
        found = {z: p for _, z, p in members
                 if p and (len(chain) == 1 or low[row_id] <= z <= high[row_id])}
        if found:
            blocks[row_id], assigned[row_id] = found, rows[row_id]
taken = {k for i, j, _ in matched for k in range(i, j)}
unnamed = [{'title': r[0][0], 'slices': [r[0][1], r[-1][1]]} for k, r in enumerate(runs)
           if k not in taken and any(e[2] for e in r)]
# Seen on the photographs: on the right foot the tracing runs on from metatarsal
# II, III and V, across the joint, into the base of the toe's proximal phalanx.
# Those pieces are dropped, and the three phalanges use traces.json instead of
# their few source fragments.
for source in (1849, 1851, 1856):
    for z in [z for z in blocks[source] if z >= 8240]:
        del blocks[source][z]
for row_id, levels in json.load(open(OUT.parent / 'traces.json'))['rows'].items():
    blocks[int(row_id)] = {int(z): [(False, 'M' + 'L'.join(f'{x * 5:.1f},{y * 5:.1f}' for x, y in points) + 'z')]
                           for z, points in levels.items()}
order = sorted(blocks)
span = {k: (min(blocks[k]), max(blocks[k])) for k in order}
CENTRE_U = 1234.0


def mean_point(slices):
    values = [float(x) for paths in slices.values() for hole, d in paths if not hole
              for x in re.findall(r'[-\d.]+', d)]
    return sum(values[0::2]) / (len(values) // 2), sum(values[1::2]) / (len(values) // 2)


# Independent check: terms that state a relative position must agree with it.
OPPOSITES = (('Right ', 'Left ', lambda u, v: u),               # smaller = patient's right
             ('Medial ', 'Lateral ', lambda u, v: abs(u - CENTRE_U)),
             ('Anterior ', 'Posterior ', lambda u, v: v))
for first, second, key in OPPOSITES:
    for a in order:
        for b in order:
            x, y = (terms[assigned[k]['term_id']].get('en', '') for k in (a, b))
            if span[a] == span[b] and x.startswith(first) and y.startswith(second) \
                    and x[len(first):][:12] == y[len(second):][:12]:
                print('position check', 'agrees' if key(*mean_point(blocks[a])) < key(*mean_point(blocks[b]))
                      else 'DISAGREES', ':', x, '/', y)

structures = []
for k in order:
    row = assigned[k]
    structures.append({'block': k, 'row': int(row['id']), 'ta': row['taid'],
                       'term': ' '.join(terms[row['term_id']].get('en', '').split()),
                       'latin': ' '.join(terms[row['term_id']].get('la', '').split()),
                       'slices': span[k], 'count': len(blocks[k]),
                       'x_mm': round((mean_point(blocks[k])[0] - CENTRE_U) * PIXEL_MM, 1)})

# Side from position: image right is the body's left (the liver lies image-left).
groups = collections.defaultdict(list)
for s in structures:
    groups[s['ta']].append(s)
for ta, members in groups.items():
    xs = [m['x_mm'] for m in members]
    pair = len(members) == 2 and abs(xs[0] - xs[1]) > 12
    spread = min(xs) < -6 and max(xs) > 6
    # close to the midline but split evenly across it (teeth, genioglossus)
    mirrored = all(abs(x) >= 1.5 for x in xs) and sum(x > 0 for x in xs) * 2 == len(xs)
    for s in members:
        if pair:                                 # the two flank each other
            s['side'] = 'left' if s['x_mm'] == max(xs) else 'right'
        elif mirrored:
            s['side'] = 'left' if s['x_mm'] > 0 else 'right'
        elif spread and abs(s['x_mm']) >= 6:     # within 6 mm: midline, no side
            s['side'] = 'left' if s['x_mm'] > 0 else 'right'
        else:
            s['side'] = None
    for s in members:
        name = s['term']
        if s['side']:
            name = s['side'].title() + ' ' + name[0].lower() + name[1:]
        same = [m for m in members if m['side'] == s['side']]
        s['name'] = name
        s['id'] = ta + {'left': '-L', 'right': '-R', None: ''}[s['side']] + (f'-{same.index(s) + 1}' if len(same) > 1 else '')

json.dump({'structures': structures, 'unnamed': unnamed}, open(OUT / 'structures.json', 'w'), indent=1)
json.dump({str(k): {str(z): p for z, p in v.items()} for k, v in blocks.items()}, open(OUT / 'contours.json', 'w'))
print(len(runs), 'runs;', len(structures), 'named structures;', len(unnamed), 'unnamed runs;',
      len(rows) - len(structures), 'rows without contours')
