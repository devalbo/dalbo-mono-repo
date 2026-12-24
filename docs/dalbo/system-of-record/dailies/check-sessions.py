# The dailies' part 14, its scan: each kept session's transcript counted, by pattern, for a personal detail that must
# not be committed (AGENTS.md: never the user's email, name, home path or machine name in what's published). By
# cl-ops1, 2026-12-16 (devalbo: "make scripts/tools for the recurring parts"), after a pasted shell prompt's user and
# machine name passed `extract-session.py` (cl-ops1 msg 159). Reads only; prints counts, never a transcript's text.
#
# usage: python3 -I check-sessions.py <sliks folder>
#
# What's looked for comes from the machine at run time, never written here: git's `user.name` (each word of it) and
# `user.email`, the home folder, the machine's own name (`scutil --get ComputerName`, `hostname`), and the general
# forms: an email address, `<user>@<host>` before a prompt's `%` or `$`, a `.local` host.
import glob, os, re, subprocess, sys

def run(*cmd):
    try:
        return subprocess.run(cmd, capture_output=True, text=True).stdout.strip()
    except OSError:
        return ''

words = [w for w in re.split(r'\s+', run('git', 'config', 'user.name')) if len(w) > 2]
email = run('git', 'config', 'user.email')
home = os.path.expanduser('~')
# On some networks a Mac calls itself `Mac`, which is in every "machine" and names nobody: left out (2026-12-24).
hosts = {h for h in (run('scutil', '--get', 'ComputerName'), run('scutil', '--get', 'LocalHostName'), run('hostname'), run('hostname', '-s'))
         if h and h.lower() not in ('mac', 'localhost')}
patterns = {
    'name': [re.compile(re.escape(w), re.I) for w in words],
    'email': [re.compile(re.escape(email), re.I)] if email else [],
    'any email': [re.compile(r'(?<![\w.+-])(?!git@github\.com|noreply@)[\w.+-]+@[\w-]+\.(?:com|net|org|io|dev|me)\b', re.I)],  # git's own and no-reply addresses are public
    'home path': [re.compile(re.escape(home))],
    'machine': [re.compile(re.escape(h), re.I) for h in hosts] + [re.compile(r'\b(?!settings\.local)[\w-]+\.local\b')],  # `settings.local.json` is Claude Code's
    'prompt': [re.compile(r'\b[a-z0-9._-]+@[A-Za-z0-9._-]+ [^\n]{0,80}[%$] ')],
}
folder = os.path.abspath(sys.argv[1])
total = 0
for t in sorted(glob.glob(os.path.join(folder, '*-session-*', 'transcript.md'))):
    text = open(t, encoding='utf-8', errors='replace').read()
    counts = {k: sum(len(p.findall(text)) for p in ps) for k, ps in patterns.items()}
    total += sum(v for k, v in counts.items() if k != 'any email')
    print(os.path.basename(os.path.dirname(t)), text.count('\n'), 'lines', counts)
print('to look at:', total, '(an email in any form is counted apart: a public address in a quote may be fine)')
