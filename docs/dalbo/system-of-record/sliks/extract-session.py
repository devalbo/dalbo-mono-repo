# Makes a session's transcript, as it read on screen, from Claude Code's raw session data (jsonl).
# Kept: devalbo's prompts (and those sent while the agent was working), the agent's questions and
# devalbo's answers to them, and the agent's replies. Left out: tool calls and their output,
# system context, thinking. Personal details replaced. Not cleaned up or formatted.
import json, sys, re, subprocess

src, out = sys.argv[1], sys.argv[2]

def machine_names():
    # The machine's real names, by scutil. `hostname` gives the network's word for it, which may be just "Mac" (2026-12-24).
    # With no real name read, nothing is written: a transcript could have it in.
    names = set()
    for key in ('ComputerName', 'LocalHostName'):
        try:
            name = subprocess.run(['scutil', '--get', key], capture_output=True, text=True).stdout.strip()
        except OSError:
            name = ''
        if name.lower() in ('', 'mac', 'localhost'):
            sys.exit(f"extract-session: the machine's {key} can't be read, so no transcript is written")
        names.add(name)
    return sorted(names, key=len, reverse=True)

RED = [
    (re.compile(r'ajboehmler@gmail\.com'), '<email withheld>'),
    (re.compile(r'Albert Boehmler'), 'devalbo'),
    (re.compile(r'3629fb37-32a1-4d33-bab9-95aaa93fd6d7|781b1dce-815f-4116-abc7-ac6bf5137525'), '<id withheld>'),
    (re.compile(r'/Users/ajb\b'), '~'),
    # A pasted shell prompt, `user@machine folder %` (or `$`, `#`): user and machine withheld (cl-ops1 msg 159).
    (re.compile(r'\b[A-Za-z0-9._-]+@[A-Za-z0-9._-]+(?= \S+ [%$#](?:\s|$))'), '<user>@<host>'),
    # The machine's own name wherever else it shows, read from the machine, never written here.
    *((re.compile(r'(?<!\w)' + re.escape(n) + r'(?:\.local)?(?!\w)', re.I), '<host>') for n in machine_names()),
]

def red(t):
    for r, s in RED:
        t = r.sub(s, t)
    return t

def strip(t):
    t = re.sub(r'<system-reminder>.*?</system-reminder>', '', t, flags=re.S)
    t = re.sub(r'<pasted_content id="[^"]*">', '<pasted>', t)
    t = re.sub(r'</pasted_content id="[^"]*">', '</pasted>', t)
    return t.strip()

events = []  # (timestamp, who, text)
typed = set()
queued = []
for l in open(src):
    try:
        e = json.loads(l)
    except Exception:
        continue
    t = e.get('type')
    ts = (e.get('timestamp') or '')[:19].replace('T', ' ')
    if t == 'queue-operation' and e.get('operation') == 'enqueue' and isinstance(e.get('content'), str):
        queued.append((ts, 'devalbo (while cl-albo1 worked)', strip(e['content'])))
        continue
    if t not in ('user', 'assistant') or e.get('isSidechain'):
        continue
    c = (e.get('message') or {}).get('content')
    if t == 'user':
        if isinstance(c, str):
            txt = strip(c)
            if not txt or e.get('isMeta') or txt.startswith(('<command-', '<local-command', '[Request interrupted')) or 'This session is being continued' in txt[:80]:
                continue
            typed.add(txt)
            events.append((ts, 'devalbo', txt))
        elif isinstance(c, list):
            for b in c:
                if isinstance(b, dict) and b.get('type') == 'tool_result':
                    rc = b.get('content')
                    rt = rc if isinstance(rc, str) else ' '.join(x.get('text', '') for x in rc or [] if isinstance(x, dict))
                    if rt.startswith(('The user answered:', 'Your questions have been answered:', "User has answered your questions:")):
                        events.append((ts, 'devalbo (answering)', strip(rt)))
                elif isinstance(b, dict) and b.get('type') == 'text':
                    txt = strip(b.get('text', ''))
                    if txt and not e.get('isMeta') and not txt.startswith(('<command-', '[Request interrupted')) and 'This session is being continued' not in txt[:80]:
                        typed.add(txt)
                        events.append((ts, 'devalbo', txt))
    else:
        parts = []
        for b in c if isinstance(c, list) else []:
            if not isinstance(b, dict):
                continue
            if b.get('type') == 'text':
                parts.append(b.get('text', ''))
            elif b.get('type') == 'tool_use' and b.get('name') == 'AskUserQuestion':
                qs = (b.get('input') or {}).get('questions') or []
                for q in qs:
                    opts = '\n'.join(f"  - {o.get('label')}: {o.get('description')}" for o in q.get('options', []))
                    parts.append(f"**Asked:** {q.get('question')}\n{opts}")
        txt = strip('\n\n'.join(p for p in parts if p))
        if txt:
            events.append((ts, 'cl-albo1', txt))

for q in queued:
    if q[2] and q[2] not in typed:
        events.append(q)
events.sort(key=lambda x: x[0])

lines = ['# The transcript, as read on screen', '',
         "devalbo's prompts (and those sent while cl-albo1 worked), cl-albo1's questions and devalbo's answers, and cl-albo1's replies, in order, from the raw session data (withheld); tool calls, their output, system context and thinking left out. Personal details replaced: see the README.", '']
for ts, who, txt in events:
    lines += [f'## {who} @ {ts} UTC', '', red(txt), '']
open(out, 'w').write('\n'.join(lines))
print(len(events), 'turns')
