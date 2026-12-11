# Brings a session's skein up to date: copies the raw session data (withheld, never committed),
# makes transcript.md from it with extract-session.py, and adds a row to the skein's README with
# the time, the raw data's lines and SHA-256, and the transcript's SHA-256.
# usage: python3 -I refresh-session.py <raw session .jsonl> <skein folder>
import hashlib, os, re, shutil, subprocess, sys, tempfile, time

raw, skein = sys.argv[1], sys.argv[2]
here = os.path.dirname(os.path.abspath(__file__))
with tempfile.TemporaryDirectory() as tmp:
    copy = os.path.join(tmp, 'raw.jsonl')
    shutil.copyfile(raw, copy)
    data = open(copy, 'rb').read()
    lines = data.count(b'\n')
    raw_sha = hashlib.sha256(data).hexdigest()
    transcript = os.path.join(skein, 'transcript.md')
    out = subprocess.run([sys.executable, '-I', os.path.join(here, 'extract-session.py'), copy, transcript],
                         check=True, capture_output=True, text=True).stdout.strip()
t_sha = hashlib.sha256(open(transcript, 'rb').read()).hexdigest()
now = time.strftime('%Y-%m-%d %H:%M', time.gmtime())
readme = os.path.join(skein, 'README.md')
s = open(readme).read()
rows = re.findall(r'^\| \d{4}-\d\d-\d\d.*\|$', s, re.M)
row = f'| {now} | {lines}, `{raw_sha}` | `{t_sha}` |'
s = s.replace(rows[-1], rows[-1] + '\n' + row) if rows else s.rstrip('\n') + '\n' + row + '\n'
open(readme, 'w').write(s)
print(f'{out}; row added: {now}, {lines} lines')
