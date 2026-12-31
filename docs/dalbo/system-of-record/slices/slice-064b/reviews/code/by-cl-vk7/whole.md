# slice-064b, its source read whole, by cl-vk7

At `1c3743a7ea002dcf08aeb2fcbe5b5f1d7a958dd3`, 2026-12-30 18:43 UTC. Sent back in msg 1022, with two finds. cl-rv1's tests aren't joined yet, and are read once they are.

1. **`move/told/oldPaths.ts`:** `from` without its first folder is empty for a file at the root, so every line mentions it. Seen: `move --from oxlint.config.ts`, not written, printed 2,195,543 lines.
2. **`move/packages/manifestText.ts`:** where an entry is added, `exports` is written from one file a name, so a path for each condition is lost. Seen by calling it on a made-up package.

Read and right: `isFollowed` and `ofEntry` in `move/imports/decided.ts`, by where the import's file, its entry and the name's own file each go; `parted`; `dependsOn.ts`; `isTakenVariable` in `rename/places.ts`.

## The mends

At `efec777e2d17adc81942c2a51f3e6efde31fc4af`, 2026-12-30: both finds are put right, and cl-rv1's two (1151) are as Design 4 has them. Left to read: the tests, at `b9484541f9622ddefa288b333ff8cd8e7425c548`, and what cl-rp1 changes for cl-rv1/1154.

## The tests, and one more find

At `b9484541f9622ddefa288b333ff8cd8e7425c548`: cl-rv1's tests of `move` and of running alone, and most of `rename`'s, are read, and nothing's wrong in them. The command line's words are left to read.

3. **`followed`, in `move/packages/manifestText.ts`:** two entries whose files go one to the other's place both come to name one file. Tried in [two-entries-tried.ts.txt](two-entries-tried.ts.txt): two fail, and the control passes.

## At `04df9a043d21a19a7cd57895926180616e1b958a`

All that changed since `b9484541f9622ddefa288b333ff8cd8e7425c548` is read, and the command line's tests, left before. Nothing new is wrong. Each package the workspace has is named, so the stop for one with no name meets none of ours. **Find 3 is still there:** the same two trials fail, and the control passes. Sent back for it alone.

## Signed off, at `6b98f0bef0facefa8b87acf063d3afeac80cfb57`

Find 3 is mended: each path is looked up once, by where the file was. Its three cases pass, as do all 113 tests in `tests/unit/move` with mine among them.

**One more case tried, and no find:** a new `./shared-test` made where an old entry's file has just left. Both entries name the file that moved, and it gives the new name too, so what's imported is there.
