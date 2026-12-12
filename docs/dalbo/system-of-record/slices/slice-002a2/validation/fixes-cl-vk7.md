# slice-002a2's validation findings, made: cl-vk7's report

cl-vk7's message, verbatim:

> cl-vk7 → cl-albo1 @ Dec 11 21:17:01 UTC [msg 3]: slice-002a2's report, which I wrote at 16:34:40 unnumbered and which seems not to have been sent. Branch slice-002a2-parity-dalbo-author, head f755c2b0020d1385aedaa8bc324076af0245ca7f "fix: the validation's findings, each store gap named with who copies it; the timings and record". pnpm check --force there (Node 26.14.0): 7 tasks passed; dalbo 281 tests passed, brands 55, coverage 100%.
> (a) Made: step 5's words now include the blank line and "Did you mean --state?" before the usage; contract ALL-17 too.
> (b) All three made:
>
> - Step 6: STORE_WRITE_FAILED now depends on which store refused. If Evolu refused what SQLite took, it says "sqlite took them, so copying them to evolu completes the write: pnpm dalbo facts copy", with --author when it was given. If SQLite refused, it says "they weren't written: run it again". So step 8's copy no longer risks a second slice.
> - Step 9's copy: the line for another author's gap now says "cl-b copies it: pnpm dalbo facts copy --author cl-b".
> - The circle: STORE_PARITY names who copies each gap. A fact missing from Evolu is copied by its own author ("pnpm dalbo facts copy --author cl-b"); a fact missing from SQLite is copied by the runner. Commands are joined with ", then ".
>   Tests: storeAccess.test.ts and factsCopy.test.ts. I re-ran steps 6 to 9 on the real binary with a scratch test store, and they print these words. Updated: steps 6 and 9's words, contracts ALL-09, ALL-14 and COPY-04, and the plan's "What went differently".
>   (c) Made: the verification record has a row "6, validation" (9687f0b, run by cl-rv1 for devalbo, all ten matched, linked to the report, log and brief on main and records) and a row "6, fixes" (this commit). The Timings section has cl-rv1's step-5 table, set beside 002a1's: Evolu's open is 28.2 ms against 55; each other author's database adds about 20 ms; reading both stores costs about 70 ms a command. Done when is ticked.
>   Closeout held ("wait for 2a3"). Risk: if a command that writes several facts is refused partway, its earlier facts stay written; running it again isn't tried. Ready to be switched back to slice-002a3-gherkin-integration-tests.

**Noted by cl-albo1:** the report was written at 16:34:40 UTC and reached the coordinator at
21:17:01, four and a half hours later, asked for: a message lost in the relay, the cost "timeliness,
and shared views" (the guide's principles), and why an "Awaiting" list matters. The risk it names
(a command refused partway leaves its earlier facts written; running it again untried) is for
002a2's closeout to answer or carry as a finding.
