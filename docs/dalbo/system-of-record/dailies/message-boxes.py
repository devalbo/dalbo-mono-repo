# What each clanker has still to answer, a row a day (devalbo, 2026-12-30T22:58:24.526Z: "as part of dailies, let's keep an
# eye on message box sizes per clanker"; then "i think i meant "unanswered items"... basically, the backlog the clankers had
# to work through"). The daily's part 42, cl-ops1's. It only reads what dalbo answers, and marks nothing seen.
#
# usage: python3 -I message-boxes.py <date> <main checkout> [--write]
#   --write  puts the day's rows in message-boxes.md, in place of any the day has already
import datetime, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

date, checkout = sys.argv[1], os.path.abspath(sys.argv[2])
here = os.path.dirname(os.path.abspath(__file__))
BOXES = os.path.join(here, '..', 'sliks', 'messages')
PAGE = os.path.join(here, 'message-boxes.md')
now = datetime.datetime.now(datetime.timezone.utc)


def dalbo(*words):
    p = subprocess.run(['pnpm', '--silent', 'dalbo', *words], cwd=checkout, capture_output=True, text=True)
    if p.returncode != 0:
        sys.exit(f"message-boxes: `dalbo {' '.join(words)}` ended {p.returncode}: {p.stderr.strip()[:300]}")
    return p.stdout


def age(when):
    at = datetime.datetime.strptime(f'{now.year} {when}', '%Y %b %d %H:%M:%S').replace(tzinfo=datetime.timezone.utc)
    if at > now:
        at = at.replace(year=now.year - 1)
    return (now - at).total_seconds() / 86400


who = sorted(d[3:] for d in os.listdir(BOXES) if d.startswith('by-cl-'))
with ThreadPoolExecutor(3) as pool:
    unread = pool.submit(dalbo, 'inbox', '--unread')
    owed = dict(zip(who, pool.map(lambda w: dalbo('sliks', 'owed', w), who)))
unseen = {m[0]: int(m[1]) for m in re.findall(r'^\s*(\S+): (\d+) unseen', unread.result(), re.M)}

page = open(PAGE).read() if os.path.exists(PAGE) else ''
rows = [[c.strip() for c in l.strip('|').split('|')] for l in page.splitlines() if re.match(r'\| 20\d\d-', l)]
before = {r[1]: r for r in rows if r[0] < date}
HEAD = ['Day', 'Clanker', 'Unanswered', 'Since the day before', 'Not read yet', 'Read, no reply', 'Accepted, not done', 'Over a day old', 'Oldest, days']
today = []
for w in who:
    asked = re.findall(r'^\s*\S+/\d+ @ (\w{3} \d+ [\d:]{8}) UTC: (.*)$', owed[w], re.M)
    ages = [age(t) for t, _ in asked]
    accepted = sum(said.endswith('; accepted') for _, said in asked)
    new, total = unseen.get(w, 0), len(asked)
    change = f'{total - int(before[w][2]):+d}' if w in before else '-'
    today.append([date, w, total, change, new, total - accepted, accepted, sum(a > 1 for a in ages), f'{max(ages):.1f}' if ages else '-'])
line = lambda cells: '| ' + ' | '.join(str(c) for c in cells) + ' |'
print(line(HEAD))
for r in today:
    print(line(r))
if '--write' in sys.argv:
    kept = [r for r in rows if r[0] != date] + today
    kept.sort(key=lambda r: (r[0], r[1]))
    open(PAGE, 'w').write('\n'.join([
        '# What each clanker has still to answer, by day', '',
        'Written by `message-boxes.py`, the daily\'s part 42, and never by hand (devalbo, 2026-12-30T22:58:24.526Z).', '',
        '- **Unanswered:** requests made of the clanker that no message of its own has answered, by `dalbo sliks owed`. It\'s the next two put together.',
        '- **Read, no reply:** it hasn\'t accepted or answered. **Accepted, not done:** it has said yes, and hasn\'t said that it\'s finished. Some of these are done and were never closed.',
        '- **Not read yet:** messages that no poll has shown it, whether or not they ask for something. They\'re counted apart, so one can be in both.',
        '- **Before the first rows,** on 2026-12-30, the builders had closed some 225 old requests that day, by the count of their closing messages: cl-rp1 79, cl-vk7 74 and cl-rv1 72. cl-ops1 closed 158 of its 163 at 22:32Z.', '',
        line(HEAD), line(['---'] * len(HEAD)), *[line(r) for r in kept], '']))
