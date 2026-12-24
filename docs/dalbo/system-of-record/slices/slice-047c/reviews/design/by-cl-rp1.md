# slice-047c, what's missing from a check: cl-rp1's review of its design

## The first version, 2026-12-24 (cl-albo1 msg 1340; my msg 573): sent back, three block

At blobs `9a0d1822f98bc66fb3e2c86411a5b3296d898f80` and `443e94685898cfe9fff9617f8169bf61479f074e`, read against `aefd8997b44a400bb8ffbf65b3384d53bd7e9ac9`. **Run:** a script that lists each brand's name in `packages/` at that commit.

- **#1, contract, blocks.** Seven helpers give `defaultBranded` a variable, and the check would throw on each. — closed at the second version
- **#2, design, blocks.** `ReportedFile`, `ReportedTest` and `ReportedStatus` are in two files too, by a helper: six names, not three. — closed at the second version
- **#3, plan, blocks.** Design 5's two rules are in `package-rules` already, by slice-023e. — closed at the second version
- **#4, plan, rides.** The goal says no tool is left that does nothing, and Design 7 names fewer. — closed at the second version

## The second version, 2026-12-24 (cl-albo1 msg 1346; my msg 578): signed off

At blobs `69548bb0528d5320b4bf15c0e70c5d7820d60b07` and `f0bb94d5a5ffdd7982b305f7c3746c00077cb5f2`. #1 to #4 are closed, and nothing is new. **Run:** nothing.
