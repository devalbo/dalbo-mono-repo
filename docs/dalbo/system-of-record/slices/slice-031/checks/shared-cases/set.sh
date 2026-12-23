#!/bin/zsh
B=$1; n=${2%%:*}; s=${2#*:}; cd $B/m/$n/packages/dalbo
S31A_SET=$s nice -n 10 npx vitest run --config vitest.config.ts --coverage.enabled=false --maxWorkers=1 --reporter=json --outputFile.json=$B/t-$n:$s.json tests/unit/facts/together.test.ts > $B/to-$n:$s.txt 2>&1
