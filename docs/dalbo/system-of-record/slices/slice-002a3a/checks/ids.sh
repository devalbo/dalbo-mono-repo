#!/bin/sh
# The contract ids at 0a6abfe against the features now: a lettered id counts as its base.
cd "$(git rev-parse --show-toplevel)"
old() { for f in $(git ls-tree --name-only 0a6abfe docs/dalbo/features/ | grep '\.feature$'); do git show "0a6abfe:$f"; done; }
before=$(old | grep -oE '@[A-Z]+-[0-9]+[a-z]?\b' | sed 's/^@//' | sort)
# A tag names a scenario; an Outline's rows name themselves in its id column, so its own tag is left out.
rows=$(grep -hoE '^ *\| [A-Z]+-[0-9]+[a-z]? ' docs/dalbo/features/*.feature | grep -oE '[A-Z]+-[0-9]+[a-z]?')
outlined=$(echo "$rows" | grep -E '[a-z]$' | sed -E 's/[a-z]$//' | sort -u)
tags=$(grep -hoE '@[A-Z]+-[0-9]+[a-z]?\b' docs/dalbo/features/*.feature | sed 's/^@//' | grep -vxF "$outlined")
after=$(printf '%s\n%s\n' "$tags" "$rows" | grep . | sort)
echo "ids before: $(echo "$before" | wc -l | tr -d ' ')  scenarios after: $(echo "$after" | wc -l | tr -d ' ')"
echo "bases after: $(echo "$after" | sed -E 's/[a-z]$//' | sort -u | wc -l | tr -d ' ')"
if [ "$before" = "$(echo "$after" | sed -E 's/[a-z]$//' | sort -u)" ]; then echo "same 69 ids: yes"; else echo "same ids: NO"; fi
echo "tagged twice: $(echo "$after" | uniq -d | wc -l | tr -d ' ')"
echo "split: $(echo "$after" | grep -E '[a-z]$' | sed -E 's/[a-z]$//' | sort | uniq -c | awk '{printf "%s(%s) ", $2, $1}')"
echo "a split id also unlettered: $(for b in $(echo "$after" | grep -E '[a-z]$' | sed -E 's/[a-z]$//' | sort -u); do echo "$after" | grep -qx "$b" && echo "$b"; done | wc -l | tr -d ' ')"
e2e_before=$(old | grep -E '@e2e' | grep -oE '@[A-Z]+-[0-9]+' | sort)
e2e_after=$(grep -hE '@e2e' docs/dalbo/features/*.feature | grep -oE '@[A-Z]+-[0-9]+[a-z]?' | sort)
echo "e2e before: $(echo "$e2e_before" | wc -l | tr -d ' ')  after: $(echo "$e2e_after" | wc -l | tr -d ' ')  same: $([ "$e2e_before" = "$e2e_after" ] && echo yes || echo NO)"
echo "outline rows: $(echo "$rows" | tr '\n' ' ')"
echo "scenarios with no id or two (an Outline's rows carry theirs): $(awk '/^ *@/{t=$0} /^ *Scenario:/{n=gsub(/@[A-Z]+-[0-9]+[a-z]?/,"",t); if(n!=1) c++; t=""} END{print c+0}' docs/dalbo/features/*.feature)"
echo "outlines: $(grep -c 'Scenario Outline' docs/dalbo/features/*.feature | awk -F: '{s+=$2} END{print s}'), each one Examples table: $(awk '/Scenario Outline/{o++} /Examples:/{e++} END{print (o==e)?"yes":"NO"}' docs/dalbo/features/*.feature)"
