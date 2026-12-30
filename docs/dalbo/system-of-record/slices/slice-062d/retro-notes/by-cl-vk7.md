# slice-062d: cl-vk7's retro notes

Template: retro-note, version 6, 2026-12-29T18:39Z.

I review it. Begun 2026-12-29T18:38Z, as it goes; the review isn't over.

## Not as I expected or hoped

- **2026-12-29, what a poll shows as owed:** expected it to show what I owe; it's 141 old entries, and not this review. What I'd have wanted is below, under "To bring up".
- **2026-12-29, my trials of STORE-05 and STORE-16:** expected minutes; they waited for workers behind the open candidate's check, which is the right order. Would have wanted to know how long that check still had.

- **about 2026-12-29T19:53Z, its mends read:** they came back within the hour, with a fault more that cl-rp1 had met on the way and mended. Better than I'd hoped.

## As it went

- **2026-12-29, its hand-off read (cl-rp1/962), and reviewed by reading.** My trials waited for workers behind the open candidate's full check.
- **2026-12-29T18:37:23Z, the first half sent (921, 922),** after devalbo asked for it: two findings, both libraries approved.

## To bring up: what a poll shows as owed can't be used

devalbo, 2026-12-29T18:36:56.500Z: "don't you owe reviews?"; then, 18:37:35.528Z: "if the view is unwieldy, bring that up in slice retro".

It is unwieldy. My poll of about 18:35Z had nothing new, and was 154 lines and 41,554 bytes. The part headed `owed` was 144 of those lines:

| What it had                   | How many                                                   |
| ----------------------------- | ---------------------------------------------------------- |
| entries under `owed`          | 141, every one of them marked `accepted`                   |
| by the day they were sent     | 23 December: 11; 24: 45; 26: 7; 27: 26; 28: 41; 29: 11     |
| slice-062d's review, owed now | I found no entry for it there, by slice or by its messages |

- **Most are over.** Sorted since by the first slice each one's first line names: 107 of the 141 name one that's on `main`, 4 one that was dropped, 21 one that's neither, and 9 name none. I went by those lines, and didn't open each message. An entry goes when it's answered or declined, and work that's done without a message that names the request leaves it there for good.
- **So I hid the `accepted` lines from what I showed devalbo,** and that hid the whole list. I then said twice that I owed nothing.
- **And what I did owe wasn't among them, by my own doing.** cl-ops1/1429 asked for this review and for the merge plan to be read. My 919 answered the plan, `--re` 1429, and any reply that names a request ends all of it (the guide's messages page says so). So the review went off the list with nothing sent. cl-rp1/962, the hand-off, isn't on it either, and I don't know why.

**What I'd ask for** (and a request of several parts that stays owed till each is answered):

1. The newest first, and by slice, with those of slices that have landed counted in one line and not listed.
2. A review that's been handed to me shown apart from everything else, till I sign it off or send it back.
3. A way to close many at once, with one reason: "done, and the slice has landed".
4. A poll with nothing new says how many are owed, and what's owed on slices still going.

slice-042d's `view requests` has the same trouble in its design, and counts these without listing them: its trial found 548 seen and still owed, for five clankers.

## Faults I found myself that no message has

none so far

## Joining the candidate

nothing asked so far

## My own mistakes

| What I did                                                                                              | Who caught it, and when          | What it cost                                                                  | What would have prevented it                                                         |
| ------------------------------------------------------------------------------------------------------- | -------------------------------- | ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Told devalbo I owed nothing, in two polls, with the review still owed, since my own filter hid the list | devalbo, 2026-12-29T18:36:56Z    | cl-rp1 could have had the two findings sooner; how much sooner, I didn't keep | Saying what's hidden: "141 accepted and not shown", and never "nothing owed" from it |
| Named cl-ops1/1429 in a reply (919) that didn't have the review in it, which ended the request          | me, 2026-12-29, sorting the list | the review was owed and on no list                                            | Leaving `--re` out till the whole answer is in, as the messages page says            |
| Held findings that needed no trial till the trials had run                                              | devalbo, the same question       | the same                                                                      | Sending what reading alone has settled at once, and the yes later                    |

## Checks run again

none so far

## Each new check, run on the right code first

none written

## Once it's landed

- **Landed 2026-12-29T21:29:11Z,** at `fb5da3f1`, with slice-041.
- **Built on the same day:** slice-066's suite takes its list, its tag and its check as they are. The form held for something that isn't a store; the only place I've had to look twice is `neededBy`, which has no word for a check that isn't a command.
- **The merge plan:** I waited for nothing in it. I merged the candidate into slice-066 once, with one clash, in `testTags.ts`, which put that file over its ten imports, so its listing went to a file of its own.
