import { delimiter } from "node:path";
import { type DataTable, Given } from "quickpickle";
import {
  branchNameSchema,
  type Commit,
  commitSchema,
  type FilePath,
  filePathSchema,
  sliceIdSchema,
} from "dalbo-facts";
import { z } from "zod";
import { MAINTAINER, type Scenario } from "#tests/helpers/featureWorld.ts";
import {
  branchAt,
  commitAt,
  MAIN,
  type Merges,
  readMerges,
  standInMerges,
  writeMerges,
} from "#tests/helpers/git/standIn/merges.ts";

/** The steps of `view-conflicts.feature` (slice-048): a repo's branches, and what `main` conflicts with, in a stand-in for git. */

const held = new WeakMap<Scenario, FilePath>();

/** What the scenario's git holds, changed by `change`. */
const inGit = (world: Scenario, change: (merges: Merges) => Merges): void => {
  const folder = held.get(world);
  if (folder === undefined) throw new Error("say where main is first");
  writeMerges(folder, change(readMerges(folder)));
};

/** A commit said by its first eight digits, whole. */
const saidCommitSchema = z
  .string()
  .regex(/^[0-9a-f]{8}$/u)
  .transform((said): Commit => commitSchema.parse(said.padEnd(40, "0")));

/** Files as a table's cell has them; `nothing` for none. */
const saidFilesSchema = z
  .string()
  .transform((said) =>
    said === "nothing" ? [] : said.split(", ").map((file) => filePathSchema.parse(file)),
  );

const rowSchema = z.object({
  slice: sliceIdSchema,
  branch: branchNameSchema,
  head: z.union([z.literal("no such branch").transform(() => null), saidCommitSchema]),
  "conflicts with main in": saidFilesSchema,
});
type Row = z.infer<typeof rowSchema>;

Given(/^main is at (\S+)$/u, async (world: Scenario, said: z.input<typeof saidCommitSchema>) => {
  const folder = await standInMerges();
  held.set(world, folder);
  world.setForCommands("PATH", `${folder}${delimiter}${process.env["PATH"] ?? ""}`);
  inGit(world, (merges) => branchAt(merges, MAIN, saidCommitSchema.parse(said)));
});

/** `merges` with a slice's branch made, and what `main` conflicts with it in. */
const withBranch = (merges: Merges, { branch, head, ...row }: Row): Merges => {
  const onto = commitAt(merges, MAIN);
  if (head === null || onto === null) return merges;
  const files = row["conflicts with main in"];
  return {
    ...branchAt(merges, branch, head),
    conflicts: [...merges.conflicts, { onto, head, files }],
  };
};

// Each started and marked by dalbo's own commands, in the table's order; its branch made after, as a person makes it.
Given(
  "these slices are being built, each on its branch, started in this order:",
  async (world: Scenario, table: DataTable) => {
    for (const each of table.hashes()) {
      const row = rowSchema.parse(each);
      const short = row.branch.slice(row.slice.length + 1);
      await world.setUp(
        `pnpm dalbo slice start ${row.slice} --title ${short} --short ${short} --author ${MAINTAINER}`,
      );
      await world.setUp(
        `pnpm dalbo slice set ${row.slice} --state building --author ${MAINTAINER}`,
      );
      inGit(world, (merges) => withBranch(merges, row));
    }
  },
);

const movedSchema = z.tuple([saidCommitSchema, branchNameSchema, saidFilesSchema]);

Given(
  /^main has moved on to (\S+), which (\S+) conflicts with in (.+)$/u,
  (world: Scenario, ...said: z.input<typeof movedSchema>) => {
    const [onto, branch, files] = movedSchema.parse(said);
    inGit(world, (merges) => {
      const head = commitAt(merges, branch);
      if (head === null) throw new Error(`no branch ${branch}`);
      return {
        ...branchAt(merges, MAIN, onto),
        conflicts: [...merges.conflicts, { onto, head, files }],
      };
    });
  },
);
