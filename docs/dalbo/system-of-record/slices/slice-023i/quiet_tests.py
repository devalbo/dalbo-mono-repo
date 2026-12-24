"""python3 -I quiet_tests.py <worktree> [<day, 2026-12-24>]: each test there that took 30 s or more, longest first, from the reports its last runs left.
By cl-albo1, 2026-12-24, by hand till the slice is built. No test tells of its parts yet, so how long it took is how long it was quiet.
Reads that day's reports alone, by UTC, today's where none is given, and names those it leaves out (cl-ops1/647).
Reads packages/*/.check/numbers/*-tests.json alone; runs no test. A report that can't be read is said, and so is having none."""
import glob, json, os, sys, time

QUIET_S = 30
day = sys.argv[2] if len(sys.argv) > 2 else time.strftime("%Y-%m-%d", time.gmtime())
found, read = [], 0
for path in sorted(glob.glob(os.path.join(sys.argv[1], "packages/*/.check/numbers/*-tests.json"))):
    package, kind = path.split("/")[-4], os.path.basename(path)[: -len("-tests.json")]
    try:
        report = json.load(open(path))
        tests = [(a["duration"] / 1000, a["fullName"]) for f in report["testResults"] for a in f["assertionResults"] if a.get("duration") and a["status"] in ("passed", "failed")]
        when = time.strftime("%Y-%m-%d %H:%M UTC", time.gmtime(report["startTime"] / 1000))
    except (ValueError, KeyError, TypeError) as wrong:
        print(f"can't be read: {package} {kind}: {wrong!r}")
        continue
    if not when.startswith(day):
        print(f"left out, not {day}'s: {package} {kind}, run {when}")
        continue
    read += 1
    print(f"read: {package} {kind}, {len(tests)} tests timed, run {when}")
    found += [(took, package, kind, name) for took, name in tests if took >= QUIET_S]
if not read:
    sys.exit(f"no report of {day} read, so nothing is known: run the tests there first")
for took, package, kind, name in sorted(found, reverse=True):
    print(f"{took:7.0f} s  {package} {kind}  {name}")
print(f"{len(found)} tests quiet for {QUIET_S} s or more; {sum(t >= 120 for t, *_ in found)} for 2 minutes or more")
