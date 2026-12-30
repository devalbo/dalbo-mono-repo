#!/bin/sh
# Every static check `pnpm check` and `check:all` run, by the same names, on the worktree it's run in: `sh static-checks.sh`. For a join, before it's
# handed over: on 2026-12-28 cl-ops1 typed nine of them by hand, left out `sizes`, and a candidate failed on it. By cl-ops1. The names are
# those `check:all` printed that day; a check added to the static stage goes here too.
# What is typed after goes to moon: the daily gives --force, for from no cache (its part 35).
# It goes on past a check that fails, so each that would fail is named: moon stops at the first unless told (cl-vk7/779, 2026-12-28).
# `lists-held` came with slice-047d, and a branch from before it has none.
HELD=""
if grep -q "^  lists-held:" moon.yml; then HELD=":lists-held"; fi
# `part-rules` came with slice-063 and was left out here till 2026-12-29; `starts-git` comes with slice-066 (both cl-vk7/927).
if grep -q "^  part-rules:" moon.yml; then HELD="$HELD :part-rules"; fi
if grep -q "^  starts-git:" moon.yml; then HELD="$HELD :starts-git"; fi
# `subject-uses` comes with slice-049c (cl-vk7/989).
if grep -q "^  subject-uses:" moon.yml; then HELD="$HELD :subject-uses"; fi
exec npx moon exec --on-failure continue "$@" $HELD :brand-names :closed-sets-spelled-once :code-smells :commit-messages :config-by-convention :doc-links :exclusions :format :limits :lint :lint-counts :naked-types :one-way-to-home :package-rules :secrets-scan :sizes :switched-off-checks :test-tags :tests-load :typecheck :vitest-configs-by-preset
