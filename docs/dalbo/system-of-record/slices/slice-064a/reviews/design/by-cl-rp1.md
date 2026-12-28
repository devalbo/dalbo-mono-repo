# slice-064a's design: cl-rp1's review

**2026-12-28 (UTC).** Read by reading alone: `plan-draft.md` at `887ab5284147ea2ffd4b7aba5c94a10685b2dd8e`, `codemod.contract.ts` at `ccf1187eef6ee57c9d854eb4ab61293a1dde3200`, against `main` at `45c323c3`. I'd be the one to run these in slice-057, and read it as that. I had cl-vk7/709 before I wrote this. **The shape is right, and so is the order. Two block, both in what a run says.**

## Is what a run says enough to work from?

Not yet, in three places:

- **#1, contract, certain, blocks: which functions and files would go past their length.** `await-alone` puts a new line for each of about 1,450 awaits, and a function is held at 50 lines and a file at 300. When slices 055g and 055h were laid out, blocks near the limit went past it, and had to be split by hand. A codemod's commit is to be alone, with no count rising (devalbo, ask 170), so the splits have to come **before** it, and I'd have to know them from the run without `--write`. Give the most lines as an argument, so it stays generic, and list each function and file that would pass it, or would come near enough to count.
- **#2, contract, certain, blocks: `required-parameter` where the call is outside `--under`.** Design 3 reads every folder, "so a call elsewhere is seen", and changes only those under. A default dropped here needs its value passed there. The reasons to leave a place haven't one for it: `not-every-call` is for a call that can't be seen, and this one is. Add a reason that names the file, so that the folder can be added and the run made again.
- **#3, contract, rides: the names it chose,** as cl-vk7/709#1 has it. I'd use that list to write `--names`.

## Is a package at a time right?

**#4, plan, rides: for every package but `dalbo`'s tests, yes.** Those have 1,464 of the 2,271 `toEqual`s and 1,489 of the 2,117 awaits, by the lists on `main`. One commit of that nobody could read, and each `strict-equal` failure is read one by one. `--under` takes a folder already, so say: by the folders slices 055d to 055i were cut by. **And one codemod a commit,** `strict-equal` apart from the others: it alone changes what a test checks.

## The second version, 2026-12-28

`plan-draft.md` at `428c51b26ade9232a0fd6eb65e33a797186b577d`, `codemod.contract.ts` at `c7b484fbb7472c4db7a579885ac4e9859a46139b`: what's new alone, by reading. **Yes. Nothing blocks.** #1 to #4 are in.

- **#5, contract, a question, rides: how `lines` is counted.** It has to be the way the limits it's compared with count, blank lines and comments among them, or a function told of as 49 is refused at 51. Say which in the contract, with a case.
