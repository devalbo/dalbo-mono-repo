#!/bin/bash
# one planted copy: its stores' unit tests, the stores' shared tests, dalbo's seams and its unit tests of facts
P=/private/tmp/claude-501/s/887509805237/scratchpad/031d/faults; n=$1; O=$P/out/$n; mkdir -p $O
one() { local label=$1 dir=$2; shift 2; (cd $P/copies/$n/packages/$dir && npx vitest run "$@" --coverage.enabled=false > $O/$label.log 2>&1); }
for s in facts store-sqlite store-json store-evolu; do one unit-$s $s; done
one unit-dalbo dalbo tests/unit/facts tests/unit/rebuild tests/unit/commands
one store-tests store-tests --config vitest.integration.config.ts
one seams dalbo --config vitest.seams.config.ts
echo "$n: $(cd $O; for f in *.log; do c=$(grep -cE '^ FAIL ' $f); t=$(grep -E ' Tests ' $f | grep -oE '[0-9]+ failed' ); [ -n "$t" ] || [ "$c" != 0 ] && echo -n "${f%.log} ${t:-$c files}; "; grep -qE ' Tests ' $f || echo -n "${f%.log} NO RESULT; "; done)"
