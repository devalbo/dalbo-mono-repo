#!/bin/zsh
B=$1; n=$2; cd $B/m/$n/packages/dalbo; mkdir -p tests/helpers/s31a; cp $B/shared.ts $B/other.ts tests/helpers/s31a/; sed -i '' -e 's#"../../helpers/#"../#' tests/helpers/s31a/shared.ts; cp $B/together.test.ts tests/unit/facts/together.test.ts
