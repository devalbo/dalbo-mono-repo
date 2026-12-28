#!/bin/sh
# Every static check `pnpm check` and `check:all` run, by the same names, on the worktree it's run in: `sh static-checks.sh`. For a join, before it's
# handed over: on 2026-12-28 cl-ops1 typed nine of them by hand, left out `sizes`, and a candidate failed on it. By cl-ops1. The names are
# those `check:all` printed that day; a check added to the static stage goes here too.
# What is typed after goes to moon: the daily gives --force, for from no cache (its part 35).
# It goes on past a check that fails, so each that would fail is named: moon stops at the first unless told (cl-vk7/779, 2026-12-28).
exec npx moon exec --on-failure continue "$@" :brand-names :closed-sets-spelled-once :code-smells :commit-messages :config-by-convention :doc-links :exclusions :format :limits :lint :lint-counts :naked-types :one-way-to-home :package-rules :secrets-scan :sizes :switched-off-checks :test-tags :tests-load :typecheck :vitest-configs-by-preset
