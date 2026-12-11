# `dalbo facts copy`

```text
dalbo facts copy [--author <agent>] [--relay <ws url>]
```

Refills a lost or short store from the other (slice-002a2, Design 5; devalbo, 2026-12-07: "i
wouldn't be surprised if we occasionally delete our working DB files for this repo... we should
make backups or think about how to recover from this"). It writes every fact one side holds and
the other doesn't, each as it is, by its content id:

- **SQLite takes what the Evolu databases hold**, every author's, each fact written as its own
  author, so it keeps who wrote it.
- **The running author's own Evolu database takes their facts from SQLite**, and never another
  author's (devalbo: "facts copy should only write to its author's DB... shared groups are for
  multi-user writes"). Another author's fact missing from every Evolu database is listed, for
  that author to copy.

Nothing else is written or changed: it copies, and never patches. It's what `STORE_PARITY` and
`STORE_WRITE_FAILED` say to run (ALL-09, ALL-14). It ignores `DALBO_STORE`: it always works across
both. [Every command](common.md) holds too.

| Id      | Given                                                        | Comes back                                                                                                                                                   | Exit | Test                               |
| ------- | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---- | ---------------------------------- |
| COPY-01 | The stores agree                                             | `dalbo: nothing to copy`                                                                                                                                     | 0    | `factsCopy.test.ts`, `bin.test.ts` |
| COPY-02 | A fact in an Evolu database (any author's) and not in SQLite | `dalbo: copied slice slice-001 … to sqlite`, written as its own author                                                                                       | 0    | `factsCopy.test.ts`, `bin.test.ts` |
| COPY-03 | The running author's fact in SQLite and in no Evolu database | `dalbo: copied slice slice-001 … to evolu`, into their own database                                                                                          | 0    | `factsCopy.test.ts`, `bin.test.ts` |
| COPY-04 | Another author's fact in SQLite and in no Evolu database     | `dalbo: sliceUpdate slice-001 … isn't in evolu, and it's cl-albo1's` / `cl-albo1 copies it: pnpm dalbo facts copy --author cl-albo1`; nothing written for it | 0    | `factsCopy.test.ts`                |
| COPY-05 | A fact with no author in SQLite and in no Evolu database     | `dalbo: slice slice-009 … isn't in evolu, and has no author, so no Evolu database takes it` / `start the stores again, as a store gone wrong is`             | 0    | `factsCopy.test.ts`                |
| COPY-06 | After a copy                                                 | Every command runs again (no `STORE_PARITY`); each store alone lists the same                                                                                | 0    | `factsCopy.test.ts`, `bin.test.ts` |
| COPY-07 | No author                                                    | ALL-01                                                                                                                                                       | 2    | `factsCopy.test.ts`                |
