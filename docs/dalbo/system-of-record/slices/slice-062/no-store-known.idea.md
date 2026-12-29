# No code but the stores' knows which store it has

An idea, by cl-albo1, 2026-12-29 (UTC). Not designed. Backlog item 390; **slice-062e,** `cIUIy2C3`, and **slice-062f,** `14a-evJl`, on `main` before slice-049's second step starts.

**Asked for by devalbo, 2026-12-29T13:23:09.636Z,** to cl-ops1: "from the app/command/non-store logic perspective, non-store code should not be aware if they're talking to the single store or 3 store or any combination of pairs store, so they should be using the "store interface" and if we're not doing that somewhere, that needs to be cleaned up before 49 can happen".

## What's there

slice-063's check stops an import of a store's package outside `adapters`. It doesn't see a store's **name** compared, or the JSON store asked for by its own port. By reading `main` at `a3ebef87`, outside what makes, moves and compares stores:

| Where                                        | What it asks                                             | What it wants to know                             |
| -------------------------------------------- | -------------------------------------------------------- | ------------------------------------------------- |
| `sliks/txCli.ts`                             | did the write go into the JSON store                     | is there a page to point to                       |
| `pages/render.ts`, `pages/pagesLeft.ts`      | for the JSON store, opened alone                         | the store that keeps pages                        |
| `commits/checkpoint.ts`                      | the JSON store's root                                    | which files are the store's, and where            |
| `workspace/configPlace.ts`, `configPorts.ts` | the JSON store's root                                    | where this workspace's settings are               |
| `sliks/reads/boxes.ts`                       | the JSON store's root                                    | goes with slice-049's second step, or here        |
| `commands/signing.ts`                        | is it parity                                             | which stores a write reached                      |
| `recording/pending.ts`, `recording/run.ts`   | which stores a run's row still lacks                     | is the row kept everywhere: the stores' own to do |
| `commands/signed/`, five of its files        | is it SQLite, Evolu or the JSON store, to word a refusal | the store's own words for what went wrong         |

## Two slices, both before any more of slice-049

devalbo, 2026-12-29T13:35:10.052Z: "i approve to the split, but both should be completed before we get back to 49 work" (ask 256). The first is what ordinary commands ask; the second is the stores together looking after themselves.

## What done means: slice-062e, agreed

devalbo, 2026-12-29T13:36:55.886Z: "yes, business/app logic should ask for store features (which is a bit of a smell, but i can't see a way around it for pages for now) if it needs them"

1. **No ordinary command, page, message or setting asks which store it has, or how many:** the same code runs on one, on any two and on all three.
2. **What it needs, it asks of any store,** as "do you keep pages, and where?", and a store that doesn't says so.
3. **A check fails anywhere that asks.** Till the second slice, it lets by the commands that make, upgrade and copy stores, by name, and nothing else.
4. **What people see is the same as before.** A refusal, a trouble report and a write's own line still name the stores, in words the store gives.

## What done means: slice-062f, agreed

devalbo, 2026-12-29T13:49:31.450Z: "yes".

1. **The stores together are a store's package of their own,** beside `store-sqlite`, `store-evolu` and `store-json`, and do all that one store does: they're made, brought up to a newer dalbo and copied through the same interface.
2. **`init`, `facts migrate`, `facts copy`, export and import handle "the store",** and name one only where a person did.
3. **A write killed between two stores is finished by the stores themselves,** before the next write, and a line says so (item 392). A store that's lost, or a fact that two of them hold differently, is still a person's to look at. **Where only an author's own dalbo may finish it,** in their Evolu database, everybody else's commands go on meanwhile, with a line that says so.
4. **What slice-062d holds each store to as it's made, brought up and copied, the stores together are held to as well.**
5. **The check of the first slice lets no command by.**
6. **A store there is today is opened, and brought up, with every fact it had.**

## For the design

- **The stores together get a package,** devalbo, 2026-12-29T13:36:18.979Z: "if we need to compensate for the 3 store parity somehow, it can live in a "combined store" type of store package". There's none on `main` at `a3ebef87`: the code is in `packages/dalbo`, `facts/devParityStore.ts`, `facts/parity/` and `adapters/parity.ts`, 646 lines. It uses `dalbo-facts` and `dalbo-store-interface`, and two things of `dalbo`'s own, `ConfigInvalid` and `facts/storeHolding.contract.ts`, which have to be cut first. **It's given its stores through the interface, and imports none of their packages.** `packages/store-combined` is cl-albo1's suggestion for its name. The move is the second slice's first step, changing nothing it does.

- **Asking for a feature is a bit of a smell too,** by the same words, let be for pages for now. So the design keeps the features that can be asked for to one short list, each with why the store can't just do it by itself; pages are the one that's agreed, and any other is brought to devalbo.
- **A name passed along isn't a name asked about:** a write's line may print where it went. What's refused is comparing one, `"sqlite"` or `JSONL_FS`, or opening one by its own port.
- **Two of slice-062c's contracts have most of the answers:** `KeepsPages`, and `PagesStaged`. What's missing is one way to ask for them of whatever store there is, the stores together among them.
- **By a search for names,** so the design looks for what it misses: a function that takes `HeldStore` and switches on it, and a test's helper.
- **slice-062d holds the stores together to what each store owes,** which is what lets a command not care.

## Found by reading slice-062d's fourth draft, for slice-062f

By cl-rp1, 2026-12-29 (`../slice-062d/reviews/design/by-cl-rp1.md`):

- **SQLite with Evolu takes SQLite's lock, and not the folder's,** so a dalbo with Evolu alone open, by `DALBO_STORE=evolu` or as `facts copy` fills it, isn't waited for: tried, the pair wrote straight past it. It's backlog item 205. The combined store takes one lock that whoever opens any of its stores by itself takes too, and slice-062d's ninth row of `waits-then-says` is then asked of it.
- **Evolu refuses to keep another author's row, on purpose,** where SQLite and the JSON store take one. So whoever copies facts into a store has to give each to its author's own. The combined store does that inside, and no command knows of it.
- **A command that writes and then fails leaves the stores apart, as a kill does:** SQLite's write is undone and the others keep theirs. What finishes a killed write finishes that one too.
