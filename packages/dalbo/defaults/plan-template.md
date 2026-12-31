# slice-NNN: <title>

Branch `slice-NNN-<short>`. Built by <who>. Decided by <who>.

Affects: <the packages and layers this slice changes, its lowest first>

How to use this template: copy it, fill in the title, and write each section;
or give only the title, `dalbo slice start <slice> --title "<title>"`, and dalbo drafts it from here,
leaving this note out and the date filled in.
Leave `slice-NNN` and `<short>` as they are: `dalbo slice start <slice> --plan-from <file>` fills them in.
Every `##` heading stays, in this order. To have your own headings, keep a template of your own at
`docs/dalbo/plans/TEMPLATE.md`, and dalbo reads that one instead.

**State: drafted <date>, not approved yet.**

## Why this slice

What's wrong or missing without it, and what it gives.

## Interview

What was asked and answered before the work, in the words of whoever decides, with dates.

| When | Asked | Answered, in their words | Leads to |
| ---- | ----- | ------------------------ | -------- |

## Goal

What it does when it's done, in a few lines, as someone using it would see it.

## Done when

- [ ] <something that can be checked>: <what shows it>

## Design and contracts

What's agreed: the interfaces, the commands and what they print, the data. Numbered, so steps can name it.

## Implementation steps

Numbered, in order, each committed by itself.

## Validation

What's run, and what a person tries.

## Timings

Only where the work is about time.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

Filled in as the work goes. The plan itself isn't rewritten.

## Closeout

Written once it has landed, or was stopped: each "Done when" against what shows it, and what's left.

## Retro

What went well, what didn't, and what would be done differently.

## Review

What each reviewer found, and what was done about it.

## The story so far

Dated entries, newest last.

- **<date>:** Drafted.
- **Next:** the plan approved.
