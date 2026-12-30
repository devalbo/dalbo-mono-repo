import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { filesOf } from "#src/facts/export/zip.ts";
import { setUpJson } from "#tests/helpers/jsonStoreHeld.ts";
import { dalbo, relayForTests, setUpWorkspace } from "#tests/helpers/realDalbo.ts";
import type { z } from "zod";
import { agentSchema, type FilePath, JSONL_FS, type StoreType } from "dalbo-facts";
import { wsAt } from "dalbo-facts/shared-test";

/** Four spawns to write, three to export. */
const SPAWNS_MS = 120_000;
const viaRelay = relayForTests();
const as = (author: z.input<typeof agentSchema>) => ({ DALBO_AUTHOR: agentSchema.parse(author) });

/** A zip's sliceAdded rows: each one's author, repo, slice and name, the header first. */
const addedIn = (zip: Uint8Array | undefined) => {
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

/** Two authors, and the slice each adds. */
const ADDED = [
  { author: "devalbo", name: "one" },
  { author: "cl-vk7", name: "two" },
];
const adding = (workspace: FilePath, { author, name }: (typeof ADDED)[number]) =>
  dalbo(workspace, ["slice", "add", "--name", name, ...viaRelay()], as(author));

const STORES: readonly StoreType[] = ["sqlite", "evolu", "parity"];
/** `store`'s export, to a zip named for it. */
const exporting = (workspace: FilePath, store: StoreType) =>
  dalbo(workspace, ["facts", "export", `${store}.zip`, ...viaRelay()], {
    ...as("devalbo"),
    DALBO_STORE: store,
  });

describe("facts export, on real stores (slice-003a2d, done-when 1)", () => {
  it(
    "gives the same zip, byte for byte, from SQLite, Evolu and the pair, two authors' rows in it",
    async () => {
      const workspace = await setUpWorkspace("parity");
      for (const each of ADDED) {
        const added = await adding(workspace, each);
        expect(added).toMatchObject({ code: 0 });
      }
      const set = ["slice", "set", "slice-001", "--state", "building", ...viaRelay()];
      await expect(dalbo(workspace, set, as("cl-vk7"))).resolves.toMatchObject({ code: 0 });
      const zips = [];
      for (const store of STORES) {
        const zip = `${store}.zip`;
        const exported = await exporting(workspace, store);
        expect(exported).toMatchObject({ code: 0 });
        // Where it ran, links followed: macOS's temporary folder is under a link.
        expect(exported.stdout).toMatch(
          new RegExp(
            // Each command's own commandRan, kept beside what it wrote (slice-013a, Design 15), and its locks' measures (slice-033a).
            `^dalbo: exported 2 sliceAdded, 1 sliceStateSet, \\d+ commandRan, \\d+ measured, 1 repoNamed to /.+/${zip}\n$`,
            "u",
          ),
        );
        const contents = await readFile(join(workspace, zip));
        zips.push(contents);
      }
      expect(zips[1]).toStrictEqual(zips[0]);
      expect(zips[2]).toStrictEqual(zips[0]);
      // A test's folder has no repo id: its rows are under 000000000000 (slice-003a2a).
      expect(addedIn(zips[0])).toStrictEqual([
        ["author", "repoId", "sliceId", "sliceName"],
        ["devalbo", "000000000000", "slice-001", "one"],
        ["cl-vk7", "000000000000", "slice-002", "two"],
        [],
      ]);
    },
    SPAWNS_MS,
  );
});

describe("facts export, the JSON store among them (slice-003a3, cl-rv1's verification)", () => {
  it(
    "gives the same zip, byte for byte, from each of the trio's three and the trio",
    async () => {
      const workspace = await setUpJson("trio");
      for (const [author, args] of [
        ["devalbo", ["slice", "add", "--name", "one"]],
        ["cl-vk7", ["slice", "add", "--name", "two"]],
        ["cl-vk7", ["slice", "set", "slice-001", "--state", "building"]],
      ] as const) {
        await expect(dalbo(workspace, [...args, ...viaRelay()], as(author))).resolves.toMatchObject(
          {
            code: 0,
          },
        );
      }
      const zips = [];
      for (const store of [JSONL_FS, "sqlite", "evolu", "parity"]) {
        const zip = `${store}.zip`;
        const exported = await dalbo(workspace, ["facts", "export", zip, ...viaRelay()], {
          ...as("devalbo"),
          DALBO_STORE: store,
        });
        expect(exported, `${exported.stdout}${exported.stderr}`).toMatchObject({ code: 0 });
        expect(exported.stdout).toMatch(/^dalbo: exported 2 sliceAdded, 1 sliceStateSet, /u);
        const contents = await readFile(join(workspace, zip));
        zips.push(contents);
      }
      for (const zip of zips.slice(1)) expect(zip).toStrictEqual(zips[0]);
      expect(addedIn(zips[0]).slice(1, 3)).toStrictEqual([
        ["devalbo", "000000000000", "slice-001", "one"],
        ["cl-vk7", "000000000000", "slice-002", "two"],
      ]);
    },
    SPAWNS_MS,
  );
});

describe("facts export of Evolu alone, never synced (slice-003a2d, cl-rv1's finding 1)", () => {
  it(
    "gives every author's rows from Evolu alone, though no author has synced (cl-rv1's finding 1)",
    async () => {
      const workspace = await setUpWorkspace("parity");
      const unsynced = ["--relay", wsAt("localhost:9/")];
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
          const contents = await readFile(join(workspace, zip));
          zips.push(contents);
        }
      }
      for (const zip of zips) expect(zip).toStrictEqual(zips[0]);
    },
    SPAWNS_MS,
  );
});
