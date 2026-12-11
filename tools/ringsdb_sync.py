#!/usr/bin/env python3
"""Copy the published decklists of RingsDB into this repository (data/decklists/).

Runs every day on GitHub Actions. It continues from the last day it copied, so the first
run copies the whole history and later runs only add the new days. Card codes are turned
into the card ids the game uses (the OCTGN ids, the same ids as DragnCards).
"""
import json, os, sys, time, unicodedata, re, datetime, urllib.request, urllib.error

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'data', 'decklists')
API = 'https://ringsdb.com/api/public/'
START = datetime.date(2014, 4, 1)
BUDGET = float(os.environ.get('SYNC_SECONDS', 5 * 3600))  # stop before the Actions time limit
T0 = time.time()

def get(url, tries=4):
    for k in range(tries):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': 'mirkwood-lcg deck archive (github.com/brunorosa1440/mirkwood-lcg)'})
            with urllib.request.urlopen(req, timeout=60) as r:
                return json.loads(r.read().decode('utf-8') or 'null')
        except urllib.error.HTTPError as e:
            if e.code == 404: return None
            if k == tries - 1: raise
        except Exception:
            if k == tries - 1: raise
        time.sleep(3 * (k + 1))

def norm(x):
    x = unicodedata.normalize('NFD', str(x or ''))
    return re.sub(r'[^a-z0-9]', '', ''.join(c for c in x if not unicodedata.combining(c)).lower())

def load(path, default):
    try:
        with open(path, encoding='utf-8') as f: return json.load(f)
    except FileNotFoundError: return default

def save(path, data):
    tmp = path + '.tmp'
    with open(tmp, 'w', encoding='utf-8') as f: json.dump(data, f, ensure_ascii=False, separators=(',', ':'))
    os.replace(tmp, path)

def main():
    os.makedirs(OUT, exist_ok=True)
    ours = load(os.path.join(ROOT, 'data', 'cards.json'), {})
    by_np = {}
    for cid, v in ours.items():
        d = v[0]
        if d.get('back') == 'player': by_np.setdefault(norm(d['name']) + '|' + norm(d.get('pack')), cid)
    cards = get(API + 'cards/') or []
    code2id, unknown, coreq = {}, 0, {}
    for c in cards:
        oid = (c.get('octgnid') or '').lower()
        cid = oid if oid in ours else by_np.get(norm(c.get('name')) + '|' + norm(c.get('pack_name')))
        code2id[c['code']] = cid or ('r:' + c['code'])
        if c.get('pack_code') == 'Core' and cid: coreq[cid] = c.get('quantity') or 0
        if not cid: unknown += 1
    # keep RingsDB's own card list too, so the archive still makes sense without RingsDB
    save(os.path.join(OUT, 'cards_ringsdb.json'), {c['code']: [c.get('name'), c.get('pack_name'), c.get('type_name'), c.get('sphere_name'), c.get('octgnid')] for c in cards})

    state = load(os.path.join(OUT, 'state.json'), {})
    # version 2 also keeps the deck descriptions: an older archive is read again from the start once
    day = datetime.date.fromisoformat(state['next']) if state.get('next') and state.get('v') == 2 else START
    os.makedirs(os.path.join(OUT, 'desc'), exist_ok=True)
    descs = {}
    def desc(y):
        if y not in descs: descs[y] = load(os.path.join(OUT, 'desc', f'{y}.json'), {})
        return descs[y]
    last = datetime.date.today()  # today too: it is read again on the next run, so decks published later today are not missed
    years, added = {}, 0

    def year(y):
        if y not in years: years[y] = {d['i']: d for d in load(os.path.join(OUT, f'{y}.json'), [])}
        return years[y]

    while day <= last and time.time() - T0 < BUDGET:
        lists = get(API + f'decklists/by_date/{day.isoformat()}.json') or []
        for x in lists:
            heroes = [code2id.get(k, 'r:' + k) for k in (x.get('heroes') or {})]
            slots = [[code2id.get(k, 'r:' + k), n] for k, n in (x.get('slots') or {}).items() if k not in (x.get('heroes') or {})]
            side = [[code2id.get(k, 'r:' + k), n] for k, n in (x.get('sideslots') or {}).items()]
            d = (x.get('date_creation') or day.isoformat())[:10]
            year(int(d[:4]))[x['id']] = {'i': x['id'], 'n': x.get('name') or 'Deck', 'u': x.get('username') or x.get('user_name') or '',
                'd': d, 'v': x.get('nb_votes') or x.get('nb_likes') or 0, 'f': x.get('nb_favorites') or 0,
                'h': heroes, 's': slots, **({'x': side} if side else {}), 't': x.get('starting_threat'),
                **({'ds': 1} if (x.get('description_md') or '').strip() else {})}
            md = (x.get('description_md') or '').strip()
            if md: desc(int(d[:4]))[str(x['id'])] = md
            else: desc(int(d[:4])).pop(str(x['id']), None)
            added += 1
        day += datetime.timedelta(days=1)
        time.sleep(0.25)

    for y, m in descs.items():
        save(os.path.join(OUT, 'desc', f'{y}.json'), m)
    for y, m in years.items():
        save(os.path.join(OUT, f'{y}.json'), sorted(m.values(), key=lambda d: d['i']))
    # a light index for the app (searched only when you press Search) and a small file with the newest decks
    alld = []
    for fn in sorted(os.listdir(OUT)):
        if re.fullmatch(r'\d{4}\.json', fn): alld += load(os.path.join(OUT, fn), [])
    alld.sort(key=lambda d: (d['d'], d['i']), reverse=True)
    total = len(alld)
    stamp = datetime.datetime.utcnow().strftime('%Y-%m-%d %H:%M UTC')
    def make(decks):
        allh, hix, allc, cix, rows = [], {}, [], {}, []
        def ix(tab, m, c):
            if c not in m: m[c] = len(tab); tab.append(c)
            return m[c]
        for d in decks:
            hs = [ix(allh, hix, h) for h in d['h']]
            cs = [ix(allc, cix, c) * 8 + max(0, min(7, n - 1)) for c, n in d['s']]  # card number * 8 + copies - 1
            rows.append([d['i'], d['n'], d['u'], d['d'], d['v'], hs, d.get('t') or 0, d.get('ds', 0), cs])
        return {'updated': stamp, 'total': total, 'heroes': allh, 'cards': allc, 'coreq': [coreq.get(c, 0) for c in allc], 'decks': rows}
    save(os.path.join(OUT, 'index.json'), make(alld))
    save(os.path.join(OUT, 'recent.json'), make(alld[:48]))
    day = min(day, datetime.date.today())  # start the next run from today again
    save(os.path.join(OUT, 'state.json'), {'next': day.isoformat(), 'total': total, 'v': 2})
    print(f'added/updated {added} decklists, archive now {total}, next day {day}, cards without a match {unknown}')

if __name__ == '__main__':
    main()
