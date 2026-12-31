#!/bin/sh
# Every static check `pnpm check` and `check:all` run, by the same names, on the worktree it's run in: `sh static-checks.sh`. For a join, and before
# each commit that's handed over. By cl-ops1, 2026-12-28, after typing nine of them by hand and leaving one out.
# The names are read from the worktree's own `dev-checks.json`, which each new check's builder has to write (slice-038a), less the kinds of
# test: named by hand here till 2026-12-31, and a new check was missed three times (slice-064b's retro). A kind of test that's new
# goes in the list below; one that's forgotten is run here, which is slow and never silent.
# What is typed after goes to moon: the daily gives --force, for from no cache (its part 35).
# It goes on past a check that fails, so each that would fail is named: moon stops at the first unless told (cl-vk7/779).
NAMES=$(node -e '
const tests = new Set(["coverage", "integration", "property", "scenarios", "scenarios-whole", "scenarios-quick", "quick-unit", "stress", "end-to-end"]);
const names = Object.keys(JSON.parse(require("fs").readFileSync("dev-checks.json", "utf8"))).filter((name) => !tests.has(name));
if (names.length < 20) throw new Error(`only ${names.length} static checks are in dev-checks.json: read it`);
console.log(names.map((name) => ":" + name).join(" "));
') || exit 2
exec npx moon exec --on-failure continue "$@" $NAMES
