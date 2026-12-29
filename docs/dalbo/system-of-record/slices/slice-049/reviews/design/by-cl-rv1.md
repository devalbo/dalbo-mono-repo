# slice-049's first draft, by cl-rv1

By reading, at `22dde39bc551dec7bdac706fea011105a63f0621`, against `main` at `98f885d4`. Nothing was run. cl-rp1/863's summary was read before this was written, and not their file.

## Which refusals can't be told as data

**None of the 17 loses its words, but a code and what it's about isn't enough to make them, and there are 22 codes, not 17.** By where each one's words come from:

| The refusals                                                                                                                                                  | As data                                                                                                                                                                                                                                                                                                                                                        |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `TEXT_REQUIRED`, `TX_TO_SELF`, `ASKS_NOBODY`, `SLIK_NOT_FOUND`, `SLIK_NOT_YOURS`, `SLICE_NOT_FOUND`, `SLIK_UNKNOWN`, `LABEL_NOT_AT_ENTRY`, `BOX_NOT_IMPORTED` | easy: a code and a name or two                                                                                                                                                                                                                                                                                                                                 |
| `TEXT_TOO_LONG`                                                                                                                                               | easy: two numbers, and the commas put in at the top                                                                                                                                                                                                                                                                                                            |
| `REFERENCE_NOT_YET`, `LABEL_UNKNOWN`                                                                                                                          | **two sentences each.** `label` says "isn't a message's reference", `tx --about` says "isn't a slice or a message's writer and number"; and `label` names the message before the label. So the top has to know which asked, or each is two kinds                                                                                                               |
| `LABEL_NOT_HERE`, `REASON_NEEDED`, `REASON_NOT_TAKEN`, `LABEL_NOT_YOURS`, `ALREADY_SAID`                                                                      | **the five that aren't among the 17, and the hard ones.** `label.ts`'s `refused` passes on `why.message`, a sentence made in `packages/facts/src/labelRules.ts`, and `facts import` says the same ones. `ALREADY_SAID` has two sentences, and one of them quotes the reason given before. Either `facts` gives data too, or the sentence is passed on as it is |
| `STORE_LOCKED`, in `marks.ts`                                                                                                                                 | its count is messages' own; the rest, who had the lock, for how long and the folder, is the store's (`waited`, `heldBy`). As data it's "these were shown and not marked", with the store's own refusal beside it untouched                                                                                                                                     |
| `AGENT_REQUIRED`, `CLANKER_REQUIRED`, `AGENT_INVALID`, `AGENT_NOT_YOU`                                                                                        | **not messages' at all.** `agentAsked.ts` serves `poll` and `slices --changed` too, reads `DALBO_CLANKER`, has the words of the command line in it (`whoWords`), and gives a line that names a flag though nothing's refused, `--self is cl-rv1, from DALBO_CLANKER`                                                                                           |

## Finds

- **#1, Design 4: say 22, and what's done with `facts`' five.** I'd pass their sentence on as it is for this slice, since `facts import` uses it too, and changing `facts` is another slice's work. But then the contract has a sentence in it, and should say so.
- **#2, Design 2: `agentAsked.ts` stays at the top, whole.** Messages is given an agent and who's running. `AGENT_NOT_YOU` alone is asked inside a write (`rx.ts`, `before`); it's one comparison, and the top can make it before it calls, if who's running is known by then.
- **#3, Design 3: a write given to messages has refusals of its own,** `STORE_WRITE_FAILED`, `STORE_PARITY` and others, with a fault, a row and a "partly" that the trouble reports are made from (`CommandError`). The draft has no place for them. Messages should hand them on without being able to read them: its result is its own refusal, or the giver's, by a type the giver names. Else the fault is lost on the way, and a report says nothing of the store.
- **#4, Design 4: "the scenarios say so" isn't so today.** They have "…" where the words are, which stands for anything:
  - `sliks-tx.feature`, TX-04: `TEXT_REQUIRED`, `TX_TO_SELF` and `ASKS_NOBODY` are held by their code alone, and five more by a code and a name;
  - `label.feature`, LABEL-06e to g: "refused, in words of its own", and no words. `label-build.feature` has some of them; LABEL-06c and d end in "…";
  - "another wanted is a wish", "other references wait on item 27", "its messages are imported first", "a message supersedes its writer's own alone" and "the 1 message above was shown" are in no feature, and only in `dalbo`'s own tests. **Those are unit tests of the code that's to give data,** so they're the ones that get rewritten in step one.
- **#5: what's shown isn't the words alone.** `sayFor` and `sayOnStderr` colour, quote and fold a sentence by whether it goes to a terminal and how wide that is, and they go by which parts are `value(…)` and `lineBreak()`. A sentence that's right as text can still be folded or coloured another way. No scenario has a terminal.

## What would show that nothing printed has changed

1. **Before the seam: the "…" are filled in,** in a commit by itself, with `main`'s own words. Then the scenarios do hold them, for good, and whoever reviews sees that no word was chosen to fit. It's worth having whether or not the slice goes on.
2. **Every refusal printed by both, side by side.** A list of commands, one at least for each sentence, and each command that messages has where it's not refused; run by `main`'s dalbo and the branch's on two copies of one made-up store; stdout, stderr and the exit code compared to the byte. Each at three: no terminal; a terminal 60 wide, which folds; and `NO_COLOR`. The times and ids are the only things put aside, and by name.
3. **The table at the top is held by the compiler:** a kind with no sentence doesn't compile (cl-rp1/863#5), so none comes out empty.
4. **A fault planted in it:** two sentences swapped, a line break lost, a `value` made plain text. By 1 alone the last gets past; 2 catches it.
5. **For the move, by itself:** the same list again, and `pnpm tests:kept` with every title there.

**#6: the trouble reports too.** One store's fault made while a message is sent, and one while it's marked seen, on both: the report names the same store, problem and row. It's what #3 would lose, and nobody would see it in what's printed.

## Of cl-rp1/863's

**#1 is right, and `rx` is a second case of it:** it reads, shows what's new, and only then takes the lock and reads again (`begins: "now"`, `before`, `decide`). So what's handed over has to have that shape as well as `tx`'s: what's shown before the lock, and what's said if the lock isn't had after. With two polls of one agent at once as the test, beside the two senders.

## The first landing, blob `1048957816361f10ef5fe3c2313c7ff7b0c38bef`, 2026-12-28

Every place in `packages/dalbo/src/sliks` that refuses was held beside every `.feature` that has its words, at `main` `aad5fc58`; the value refusals were printed on a throwaway folder. The table is right in what it names. Missing from it:

1. **`sliks --unseen` and `sliks --owed` without `--to`:** `--unseen needs --to: the agent whose messages it means`. SLIKS-04d asks a code and a name, and the sentence is in no feature. It's dalbo's own, in `reads/listCli.ts`, and not Optique's. `sliks.feature` isn't in Affects.
2. **`nobody isn't an agent: name one`,** and the line above it: TX-04h, SLIKS-05c and STATUS-02e ask a code and a name. The words are messages' own, in `queries/views.ts`, so they go out with them. `status.feature` isn't in Affects either.
3. **POLL-20 doesn't ask for `who had it: …`,** one of the four lines `marks.ts` prints. It uses `it says`, so the line taken out would fail nothing. `it prints:` won't do there as it stands, since the poll's parts are printed above it. The new scenario of one message is the same.

Not a gap: `LABEL_NOT_HERE` can't be reached, since the one label with an `on` is put on messages, and `label` labels nothing else. LABEL-10 asks a code and a name of the sentence that LABEL-06f will hold.
