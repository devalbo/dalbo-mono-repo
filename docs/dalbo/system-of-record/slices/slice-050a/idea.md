# slice-050a: the questions page is whole and right, so devalbo can work from it alone

Owner: devalbo. Kept by: cl-albo1. State: agreed, 2026-12-29 (ask 269); to be designed. Backlog item 312's part a. Beside slice-042a, after slice-049 (cl-ops1/1403).

## In devalbo's words

- 2026-12-29, right after asking for `dalbo monitor`: "then, i can focus on the questions for devalbo page".
- 2026-12-26: "shouldn't the asker decide if the question was answered?".

## Why

With clankers waking each other, nobody is there to say what the page missed. It went wrong on 2026-12-29: two open asks of cl-ops1's, 18 and 24, weren't on it, since a word in their text was taken for an answer, and nothing said so. `view questions` closes an ask with no mark by a line that begins `Answer`.

## Definition of done

1. **What can devalbo do then that they can't now?** Open one page and see everything that waits for them, and answer it from there.
   - **An ask is closed by its asker's mark alone,** and never by its words. With no mark, or one that can't be read, it's shown, and says so.
   - **Everything that waits for them is an ask:** a plan to approve and commands that need their go, as well as questions.
   - **Those that hold up work come first,** and each says what waits for it.
2. **How would we see that it's so?** The two that were missed are there; and an ask of each sort with its mark wrong is shown.
3. **What isn't part of it?** Asks as rows in the store, and replies kept as threads: slices 050b and 050c.

## Agreed

devalbo, 2026-12-29T16:37:23.188Z: "yes".

## For the design

- **Answering from the page** (cl-ops1/1407): each ask is printed with the line that answers it, a message from devalbo to its asker that asks, naming the ask. So a waiting clanker is woken by it, and devalbo's words and their time are kept by dalbo and not copied by hand. The asker still closes the ask.

- That everything is filed as an ask is a rule for clankers, and no code can hold it: the page can't show what nobody wrote.
- `asksRead.ts`: `CLOSING` goes. Each asker's old asks were all marked by 2026-12-26; count again those that would open.
