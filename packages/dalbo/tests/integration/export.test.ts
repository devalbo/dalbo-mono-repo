import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { filesOf } from "../../src/facts/export/zip.ts";
import { dalbo, relayForTests, setUpWorkspace } from "../helpers/realDalbo.ts";

/** Four spawns to write, three to export. */
const SPAWNS_MS = 120_000;
const viaRelay = relayForTests();
const as = (author: string) => ({ DALBO_AUTHOR: author });

/** A zip's sliceAdded rows: each one's author, repo, slice and name, the header first. */
const addedIn = (zip: Uint8Array | undefined): readonly (readonly string[])[] => {
  const read = filesOf(new Uint8Array(zip ?? []));
  const added =
    read.is === "read" ? read.files.find(({ name }) => name === "sliceAdded.csv") : null;
  return new TextDecoder()
    .decode(added?.bytes)
    .split("\r\n")
    .map((line) =>
      line === "" ? [] : [...line.split(",").slice(1, 3), ...line.split(",").slice(4, 6)],
    );
};

describe("facts export, on real stores (slice-003a2d, done-when 1)", () => {
  it(
    "gives the same zip, byte for byte, from SQLite, Evolu and the pair, two authors' rows in it",
    async () => {
      const workspace = await setUpWorkspace();
      for (const { author, name } of [
        { author: "devalbo", name: "one" },
        { author: "cl-vk7", name: "two" },
      ]) {
        const added = await dalbo(
          workspace,
          ["slice", "add", "--name", name, ...viaRelay()],
          as(author),
        );
        expect(added).toMatchObject({ code: 0 });
      }
      const set = ["slice", "set", "slice-001", "--state", "building", ...viaRelay()];
      expect(await dalbo(workspace, set, as("cl-vk7"))).toMatchObject({ code: 0 });
      const zips = [];
      for (const store of ["sqlite", "evolu", "parity"]) {
        const zip = `${store}.zip`;
        const exported = await dalbo(workspace, ["facts", "export", zip, ...viaRelay()], {
          ...as("devalbo"),
          DALBO_STORE: store,
        });
        expect(exported).toMatchObject({ code: 0 });
        // Where it ran, links followed: macOS's temporary folder is under a link.
        expect(exported.stdout).toMatch(
          new RegExp(
            // Each command's own commandRan, kept beside what it wrote (slice-013a, Design 15).
            `^dalbo: exported 2 sliceAdded, 1 sliceStateSet, \\d+ commandRan, 1 repoNamed to /.+/${zip}\n$`,
            "u",
          ),
        );
        zips.push(await readFile(join(workspace, zip)));
      }
      expect(zips[1]).toEqual(zips[0]);
      expect(zips[2]).toEqual(zips[0]);
      // A test's folder has no repo id: its rows are under 000000000000 (slice-003a2a).
      expect(addedIn(zips[0])).toEqual([
        ["author", "repoId", "sliceId", "sliceName"],
        ["devalbo", "000000000000", "slice-001", "one"],
        ["cl-vk7", "000000000000", "slice-002", "two"],
        [],
      ]);
    },
    SPAWNS_MS,
  );
});

describe("facts export of Evolu alone, never synced (slice-003a2d, cl-rv1's finding 1)", () => {
  it(
    "gives every author's rows from Evolu alone, though no author has synced (cl-rv1's finding 1)",
    async () => {
      const workspace = await setUpWorkspace();
      const unsynced = ["--relay", "ws://localhost:9/"];
      for (const { author, name } of [
        { author: "devalbo", name: "one" },
        { author: "cl-x", name: "two" },
      ]) {
        const added = await dalbo(
          workspace,
          ["slice", "add", "--name", name, ...unsynced],
          as(author),
        );
        expect(added).toMatchObject({ code: 0 });
      }
      const zips = [];
      for (const store of ["sqlite", "evolu"]) {
        for (const author of ["devalbo", "cl-x"]) {
          const zip = `${store}-${author}.zip`;
          const exported = await dalbo(workspace, ["facts", "export", zip, ...unsynced], {
            ...as(author),
            DALBO_STORE: store,
          });
          expect(exported.stdout).toMatch(/^dalbo: exported 2 sliceAdded, /u);
          zips.push(await readFile(join(workspace, zip)));
        }
      }
      for (const zip of zips) expect(zip).toEqual(zips[0]);
    },
    SPAWNS_MS,
  );
});
