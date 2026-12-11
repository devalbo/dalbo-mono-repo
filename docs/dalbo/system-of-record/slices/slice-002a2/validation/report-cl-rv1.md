# slice-002a2's validation, run by cl-rv1 for devalbo: the report

The brief: [brief-cl-rv1.md](brief-cl-rv1.md). The run's log, copied from cl-rv1's temporary
scratchpad: [run-cl-rv1.log](run-cl-rv1.log). devalbo said yes to cl-rv1's list of writes first.

cl-rv1's message, verbatim:

> cl-rv1 → cl-albo1 @ Dec 11 13:55:55 UTC: slice-002a2's validation, steps 1 to 10, run by cl-rv1 for devalbo, who said yes to the list of writes first. All ten matched; step 5 printed one extra line.
>
> Clone: slice-002a2-parity-dalbo-author at 9687f0b8b6f07c87d1b7d46cff468763ac9460e6. Node v26.14.0, pnpm 12.25.1.
>
> 1. Matched. All 174 packages came from pnpm's store.
> 2. Matched. AUTHOR_REQUIRED twice, exit 2 each.
> 3. Matched. slice-001 added to sqlite and evolu; "Not An Agent" refused, exit 2.
> 4. Matched. slice-001's warning ends "--state building --author cl-vk7"; slice-002's ends "--state building", with no --author.
> 5. Matched, but for one line. `slices --store evolu` prints, between the error and the usage, a blank line and "Did you mean `--state`?", which the step's words leave out. Exit 2 for it and for postgres.
> 6. Matched. STORE_WRITE_FAILED word for word, exit 2, no error object or stack.
> 7. Matched. STORE_PARITY four times, naming slice-003 EcIHscJ6, exit 2 each.
> 8. Matched. slice-003 copied to evolu, then listed, then "nothing to copy".
> 9. Matched. devalbo's copy left cl-b's fact (exit 0) and slices was still refused (exit 2); cl-b's copy filled it.
> 10. Matched. The folder is gone, with no question asked.
>
> Timings, step 5, in ms, 70.5 in all. The lines add up to 82.1, so some probably overlap:
>
> ```text
>                       sqlite   evolu   reader
>   open                   2.3    28.2      1.1
>   list slice             1.3     5.8     10.6
>   list sliceUpdate       0.4     5.1      5.1
>   list sliceStarted      0.1     5.1      5.0
>   close                  0.5     0.3      0.2
>   git rev-list: 11.0
> ```
>
> How my run differed from the steps as written: in bash with the output piped, not in a zsh terminal, so color wasn't seen; `nvm use 26` skipped, Node 26 being active already; `echo "exit $?"` added to every command in steps 8 and 9. No relay was listening on 4398. ls -lR of ~/.local/share/dalbo/ was the same before and after.
>
> Not covered by the steps' words, for cl-vk7 (suggestions read from the output; I didn't try them):
>
> - Step 6's advice, "copy what's missing, then run it again", looks wrong for slice add. Step 8 shows the copy alone completes the half-written slice, so running the add again should make a second "half written".
> - Step 9, devalbo's copy: it says "cl-b copies it: pnpm dalbo facts copy", without --author cl-b. Pasted into devalbo's shell, it runs as devalbo again and copies nothing.
> - Step 9, STORE_PARITY before and after that copy: it tells devalbo to run facts copy, which can't close cl-b's gap, so devalbo goes round in a circle.
>
> The log: /private/tmp/claude-501/s/570899773508/scratchpad/002a2-validation/run.log (temporary). I changed nothing on the branch.

## What follows

To cl-vk7, the builder: the verification record's step-6 row and the Timings from this report;
the three suggestions and step 5's extra line, each fixed or answered before the closeout.
