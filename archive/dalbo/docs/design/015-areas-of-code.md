# 015: Areas of code: named parts of the repo, each with one principal clanker

**Status:** Phase 1 built; phase 2 planned · **Date:** 2026-12-03 · **Code:**
`src/facts/coordSchema.ts` (`area`), `src/facts/teamTables.ts`, `src/commands/areas.ts`,
`src/reports/areas.ts`, `src/cli/areaCli.ts` · **Builds
on:** 005, 013, 014

The reviewer, 2026-12-03: "i like the idea of having 'areas of code' that map to packages or
folders and agents have principle areas of code responsibility - these can be foreign keys to runs,
agent areas, etc". The interview's answers:

| Question | Answer |
| -------- | ------ |
| What is an area made of? | **Packages and folders.** A file belongs to the most specific area that covers it. |
| How do clankers relate to areas? | **One principal per area**, responsible for it; other clankers may be concerned with it. |
| What points to areas? | **Runs and task runs, smells, slices and hand-offs.** |
| Stored, or worked out? | **Worked out on read**: redrawing an area re-maps history; no old fact changes. |

## An area

```mermaid
erDiagram
  area ||--o| profile : "principal (one clanker)"
  area {
    text repo
    text area "dalbo, site, docs"
    text projects "moon projects: dalbo lab-wordle-options"
    text paths "folders: docs/ .moon/"
    text principal "the clanker responsible; null: none yet"
    text note "what it is"
  }
  taskRun }o--|| area : "project → area (on read)"
  smell }o--|| area : "file → area (on read)"
  sliceLink }o--o| area : "affects (checked)"
  handOff }o--o{ area : "changed files → areas (phase 2)"
```

- **`dalbo area set <name> [--project p]... [--path dir/]... [--principal clanker] [--note "…"]`**
  defines or redraws one; the latest stands. Its name is lowercase letters, digits and dashes.
- **A file's area is the most specific match**: the area whose project folder or path is the
  longest prefix of the file's path. A file under no area has none (`(no area)` in reports).
- **Projects are looked up when reading**, from moon (`moon query projects`), so a package that
  moves stays in its area.
- **One principal per area.** It must be a clanker with a profile (014). A clanker is *concerned*
  with an area when its profile names it among its areas; that link isn't checked.

## What points to areas, worked out on read

| Fact | Its area |
| ---- | -------- |
| `taskRun` | Its project's area. |
| `smell` | Its file, under its task run's project folder. |
| `sliceLink` (`affects`) | The area it names: **checked** at `slice link`, which refuses an area not defined. |
| `handOff` (phase 2) | Each file changed between `main` and its head (read from git, without changing it). |

## What it gives

- **`dalbo areas`**: each area, its projects and paths, its principal, and the clankers concerned.
- **`dalbo report areas`** (phase 1): per area, its principal; open slices affecting it; task runs
  in the window (how many, failed, median time) and its latest smells count. Phase 2 adds hand-offs
  and merges touching it.

## Phases

1. **Areas, ownership, and runs, smells and slices by area** (built 2026-12-03).
2. **Hand-offs and merges by area**: a read-only git port for the files changed between two
   commits, and the areas report's hand-offs and merge attempts per area.

## Costs and limits

- **Reading needs moon** for project folders. A report on a machine without moon names areas by
  their paths only.
- **Redrawing an area re-maps history.** That's the point, but last month's report changes when
  an area does; the area facts' history says how it was drawn then.
