# slice-049's second step: for the third draft

Kept here while the second is with its readers, so its blob holds still. By the guide's new lines of 2026-12-29 (`planning.md`, section 1).

- **"Every refusal" gets its search.** Of the lines that name our own numbers, it was run on `main` at `9232221b`: `git grep -nE "(item [0-9]+|slice-[0-9]{3}[a-z0-9]*)" main -- 'packages/*/src'`, less the comments. Of messages' own it finds Design 9's three refusals and `label`'s help line, and nothing else.
- **The advice of `BOX_NOT_IMPORTED` was followed,** on a throwaway JSON store with `main`'s dalbo: a file put in a box by hand, `sliks tx` refused; the file moved out, and sent with `--file`. It took the next number, the reader got it whole, and the box had only dalbo's files. **Not tried:** a file that dalbo wrote and whose row is gone, which the sentence says nothing of.
- **The three new sentences were read by somebody who hadn't seen them** (cl-rp1/913). The two of `REFERENCE_NOT_YET` were clear, though cl-rp1 had read today's words for them an hour before. **`BOX_NOT_IMPORTED`'s wasn't:** it didn't say whose move it is, had no next step for a file that wasn't written by hand, and didn't say that the command did nothing. Design 9's words for it become:

  ```text
  dalbo: BOX_NOT_IMPORTED: cl-vk7's box holds msg-7.md, and the store has no row for it
    nothing was sent or marked as seen
    cl-vk7 moves it out of the box, and sends its text with dalbo sliks tx --file
    if cl-vk7 had sent it already, the store has lost a row: tell whoever keeps the store first
  ```

  The case has the writer and the number already, so the contract stays as it is. **Read again by somebody new** before it's agreed: cl-vk7 or cl-ops1, neither having opened Design 9's words since.
