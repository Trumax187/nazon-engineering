"""Works out the DC side again, written separately from the app: node ws-test-solar.js && python3 ws-test-solar-check.py"""
import json, math
C = json.load(open('/tmp/ws-solar-cases.json'))
table = {6: (57, 3.39), 10: (79, 1.95), 16: (107, 1.24)}      # EN 50618, two touching on a surface, 60 °C; ohm per km at 20 °C
limit = {450: 20, 550: 25, 100: 10}                            # usual largest series fuse of the panel
wrong = 0
def first(sizes, need):
    return next((s for s in sizes if s >= need - 1e-9), sizes[-1])
for c in C:
    p, o = c['pv'], c['out']
    longest, shortest = max(c['per']), min(c['per'])
    volt = longest * p['Voc'] * (1 + p['cVoc'] / 100 * (c['cold'] - 25))
    amp = p['Isc'] * 1.25
    joined = max(c['grp'].count(g) for g in set(c['grp']))
    back = (joined - 1) * p['Isc']
    need = back > limit[p['Pmax']]
    fuse = next((f for f in (10, 12, 15, 16, 20, 25, 30, 32) if 1.5 * p['Isc'] - 1e-9 <= f <= min(2.4 * p['Isc'], limit[p['Pmax']]) + 1e-9), 0) if need else 0
    loss = lambda z: 100 * (2 * c['L'] * table[z][1] / 1000 * 1.2 * p['Imp']) / (shortest * p['Vmp'])
    size = next((z for z in table if table[z][0] * .92 >= amp and loss(z) <= 3), 16)
    low = int(c['iv']['MPPT'].replace('–', '-').split('-')[0])
    good = all(k * p['Voc'] * (1 + p['cVoc'] / 100 * (c['cold'] - 25)) <= c['iv']['Voc'] + 1e-6 and k * p['Vmp'] * (1 + p['cP'] / 100 * 45) >= low - 1e-6 for k in c['per']) \
        and all(len({k for k, h in zip(c['per'], c['grp']) if h == g}) == 1 for g in set(c['grp'])) and loss(size) <= 3 + 1e-9 and volt <= 1000 and not (need and not fuse)
    mine = dict(U=volt, I=amp, u=first((550, 800, 1000), volt), i=first((32, 40, 50, 63), amp / .8), sp=first((600, 800, 1000, 1500), max(volt, 1.2 * longest * p['Voc'])), need=need, fu=fuse, z=size, pct=loss(size))
    bad = [k for k, v in mine.items() if abs(float(v) - float(o[k])) > 1e-6]
    if good == c['bad']:
        bad.append('verdict')
    if bad:
        wrong += 1
        if wrong < 10:
            print(c['q'], bad, {k: (mine.get(k), o.get(k)) for k in bad if k != 'verdict'}, c['per'])
print(len(C), 'solar designs worked out again,', wrong, 'mismatches')
raise SystemExit(1 if wrong else 0)
