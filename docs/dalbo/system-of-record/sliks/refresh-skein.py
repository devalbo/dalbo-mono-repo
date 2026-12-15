# Brings any clanker's skein up to date, as refresh-session.py does cl-albo1's: extract-session.py
# run as it is, with the agent's name in place of cl-albo1's, every email address but git@github.com
# and noreply@anthropic.com, the home folder's
# hyphenated form (in Claude's project folder names) and the shell prompt's user and machine replaced,
# then a row added to the skein's README. A stopgap by cl-ops1 (2026-12-14) until extract-session.py
# takes the agent as an argument; nothing else of it changed.
# usage: python3 -I refresh-skein.py <agent> <raw session .jsonl> <skein folder>
import hashlib, os, re, shutil, sys, tempfile, time

agent, raw, skein = sys.argv[1], sys.argv[2], sys.argv[3]
here = os.path.dirname(os.path.abspath(__file__))
code = open(os.path.join(here, 'extract-session.py')).read()
code = code.replace("'cl-albo1'", repr(agent)).replace('cl-albo1', agent)
code = code.replace("RED = [", "RED = [\n    (re.compile(r'\\b(?!git@github\\.com|noreply@anthropic\\.com)[\\w.+-]+@[\\w-]+\\.[\\w.-]+'), '<email withheld>'),\n    (re.compile(r'-Users-ajb-'), '-Users-~-'),\n    (re.compile(r'\\bajb@[\\w.-]+'), '<prompt withheld>'),", 1)
with tempfile.TemporaryDirectory() as tmp:
    copy = os.path.join(tmp, 'raw.jsonl')
    shutil.copyfile(raw, copy)
    data = open(copy, 'rb').read()
    lines = data.count(b'\n')
    raw_sha = hashlib.sha256(data).hexdigest()
    transcript = os.path.join(skein, 'transcript.md')
    sys.argv = ['extract-session.py', copy, transcript]
    exec(compile(code, 'extract-session.py', 'exec'), {'__name__': '__main__'})
t_sha = hashlib.sha256(open(transcript, 'rb').read()).hexdigest()
now = time.strftime('%Y-%m-%d %H:%M', time.gmtime())
readme = os.path.join(skein, 'README.md')
if os.path.exists(readme):
    s = open(readme).read()
    rows = re.findall(r'^\| \d{4}-\d\d-\d\d.*\|$', s, re.M)
    row = f'| {now} | {lines}, `{raw_sha}` | `{t_sha}` |'
    s = s.replace(rows[-1], rows[-1] + '\n' + row) if rows else s.rstrip('\n') + '\n' + row + '\n'
    open(readme, 'w').write(s)
print(f'row: {now}, {lines} lines, `{raw_sha}`, `{t_sha}`')
