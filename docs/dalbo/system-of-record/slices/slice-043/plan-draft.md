# slice-043: every setting in one place, and a way to see them

Branch `slice-043-config`. Decided by devalbo.

Affects: `packages/dalbo`: `src/workspace/`, `Context`, the catalog; the guide's `concepts.md` and `commands.md`; the README

**State: drafted** 2026-12-23 by cl-albo1; to be read by all four, then devalbo's yes. **slice-043** (`MU9hzQHk`), the first part of backlog item 185. **Not on the short list** (devalbo, 2026-12-23). Just before slice-042 when they come up, whose `monitor` section is its first new one.

## Why this slice

What dalbo can be set to do is spread over files, and the one way to know what there is is to read the code. A slice that wants a setting makes its own way to keep and read it.

## Interview

- devalbo, 2026-12-21: "we should also have the concept of a general "config" interface, where feature flags, workflow state machines, etc, can all be loaded from".
- devalbo, 2026-12-23, of the monitor's wakes: "should also be configurable via workspace config... feel like we need a workspace config section or subsection of code area with corresponding interface to examine what knobs/dials are available for customization".

## Goal

```text
$ dalbo config
SETTING           NOW   SHIPPED  FROM     WHAT IT DOES
flags.sliksPages  true  true     file     each message has a page of its own
$ dalbo config flags.sliksPages
flags.sliksPages: each message has a page of its own
  now:      true, from config/feature-flags.json
  shipped:  true
  may be:   true or false
```

## Done when

- [ ] `dalbo config` lists every setting declared, its value now, what's shipped and where it's from (CONFIG-01).
- [ ] A setting that isn't described doesn't compile, so the list can't miss one (CONFIG-04).
- [ ] A wrong value, a name there isn't, and a file that isn't JSON are each said by file and name, with the rest still shown (CONFIG-02).
- [ ] A command that reads a wrong section is refused, and one that doesn't isn't (CONFIG-03).
- [ ] The feature flags are read through it, and nothing else about them changes.
- [ ] The guide says how a slice adds a setting.

## Design and contracts

**The contract, as code:** [config.contract.ts](config.contract.ts), with [examples](config.examples.ts).

1. **A file of code a section, in `src/workspace/`,** each a `ConfigSection`: its shape, its file, what's shipped, and each setting's two lines. One list has the sections, and `dalbo config` prints from it.
2. **`ctx.workspaceConfig.read(section)`** gives a section's settings: the file's over what's shipped. A setting left out of the file is as shipped, so a file says only what's been changed.
3. **Where they're kept:** as the flags are, `config/<section>.json` under the JSON store's root, on `records`. A repo with no JSON store has what's shipped, and `dalbo config` says there's nowhere to set one yet.
4. **`dalbo config` is a read.** With a problem it still prints all it can, then the problems, and exits 1. Plain lines for a clanker, as every view; `--show-grid` for a person comes with slice-039's.
5. **To change one is by hand,** the file edited on `records`. A command for it, `dalbo config set`, is left till someone wants it: it would be a write, with a row to say who and why.
6. **The flags keep their file, their name for a fault, `FLAGS_INVALID`, and their reader in the JSON store.** They gain two lines of description, and are shown as `flags.sliksPages`.
7. **Not in it yet, each to move later** (item 185): the workflows, the branches' kinds, where the stores are, the agents' names; and the `DALBO_…` variables of a session, which are a session's and not the workspace's.

### The cases

| Case      | How      | Shows                                                                                                                                                              |
| --------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| CONFIG-01 | scenario | no file: all as shipped; a file with one setting: that one from it and the rest shipped; one asked by name; one there isn't: `SETTING_NOT_FOUND`, with the nearest |
| CONFIG-02 | scenario | a wrong value, a name there isn't, a file that isn't JSON: each said, the rest still listed, exit 1                                                                |
| CONFIG-03 | scenario | a command that reads the wrong section, refused; one that doesn't, run                                                                                             |
| CONFIG-04 | unit     | a section with a setting not described doesn't compile; every section's shipped values pass its own schema; no two have one name or one file                       |

Whoever isn't its builder writes them first. CONFIG-03 needs a command outside the store that reads a section: slice-042's `monitor` is the first, so till then it's held by the flags' own.

## Implementation steps

1. The sections, their one list and `read`, with their unit tests; the flags moved in.
2. The command, from its catalog entry, then its scenarios; the guide and the README; the hand-off.

### Risks

- **A setting for everything:** each is one more thing to explain and to test. A slice adds one only where somebody has asked to change it.

## Validation

`pnpm check:whole`. This repo's own `dalbo config`, read by devalbo.

## Timings

`dalbo config`, which opens no store, beside `slices`.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-23:** asked for by devalbo as slice-042 was designed, made slice-043, and drafted by cl-albo1.
- **Next:** read by all four, with slice-042.
