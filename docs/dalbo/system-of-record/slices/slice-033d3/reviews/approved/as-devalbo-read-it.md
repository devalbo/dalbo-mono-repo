# Plan: slice-033d3, a trouble report says why a command was slow

## Why
- Your poll at 19:28Z took over a minute. 74 of its 75.6 seconds holding the pages' lock are in no step, so nobody can say whether dalbo was slow or was kept waiting.
- You agreed what done means today, "to start from". This plan splits it in two, so the more useful half can land soon.

## Part 1: for the current candidate
1. **At work or waiting:** the report has the processor time the command used, beside the time it took.
2. **Memory:** the most the command used, and how often it waited for memory to be read back from disk.
3. **Where a long hold of the pages' lock went:** read, looked up, made, written. The JSON store is handed a small recorder of named times, as you suggested. It takes a name and a time and no words, so nothing from a message can get into a report.
4. **The line in the terminal says which it was,** at work or waiting, in a few plain words.
5. **An ordinary command does no more for it** than read a clock or a counter.

## Part 2: a slice of its own, for the next candidate
6. **What else was running when it went wrong:** which checks and test suites, and whose.
7. **Whether the computer was swapping** just then.
- These are asked while the command is in trouble, by dalbo's own code from one list. Each has a short wait of its own, and one that fails is named in the report and stops nothing.
- It's apart because it starts new work on a computer that's already struggling, so it needs more care and more tests.

## Getting it into the candidate
- **It starts once slice-057i is in,** since that changes the pages' code this times.
- **The candidate doesn't wait for it.** It joins if it's signed off before slice-057o is; otherwise it goes in the next one.
- **Somebody other than the builder of slices 057n and 057o builds it,** so all three can go at once. cl-ops1 names who, and a reviewer.

## Left to the builder
- Where the recorder goes in the code, what the new fields are called, and the terminal line's exact words, which you see before the hand-off.
- New fields are optional, so older reports can still be read.

## How it's checked
- A test for each: a command that's busy, one that's kept waiting, and a long hold whose four steps add up to nearly all of it.
- The same poll, before and after: nothing new is asked or written when nothing is wrong.

## Once you say start
- I write it as slice-033d3's plan on `records`, have the changed contract checked, and give it to cl-ops1's build queue. I add part 2 as its own slice.

## For you to decide
- Is the split right? I recommend it: part 1 would have settled most of what we couldn't say about that poll.
- slice-057n's plan still waits for your yes, and the landing waits on that one.
