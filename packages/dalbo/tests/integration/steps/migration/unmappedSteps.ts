import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { Given, Then } from "quickpickle";
import { expect } from "vitest";
import type { Scenario } from "../../../helpers/featureWorld.ts";
import { rootOf } from "../../../helpers/jsonStoreHeld.ts";
import { lastRunOf, MESSAGES, servedAt, stateOf } from "./migrationWorld.ts";

/**
 * What can't be mapped is kept whole (answer 67, devalbo's): an `unmapped` line in the report, its text byte for byte
 * as the box has it, nothing guessed from it; and accepted by name, `sliks/migration/accepted.json` in the JSON root,
 * which devalbo writes and the gate's seventh condition, `unmapped-accepted`, reads.
 */

const unmappedOf = async (
  world: Scenario,
  author: string,
): Promise<readonly { readonly path: string; readonly line: number; readonly text: string }[]> =>
  (await lastRunOf(world, author)).flatMap((each) =>
    each.kind === "unmapped"
      ? [{ path: String(each.path), line: Number(each.line), text: String(each.text) }]
      : [],
  );

// The last run of the box's owner kept `path` whole: its text, as written, is in the file at the run's commit.
Then(
  /^(\S+)'s last run kept (by-\S+) unmapped$/u,
  async (world: Scenario, author: string, path: string) => {
    const commit = stateOf(world).commit ?? "";
    const file = servedAt(world, commit).get(path);
    if (file === undefined) throw new Error(`no file ${path} at ${commit}`);
    const kept = (await unmappedOf(world, author)).filter(
      (each) => each.path === `${MESSAGES}/${path}`,
    );
    expect(kept.length, `${path}'s unmapped lines`).toBeGreaterThan(0);
    for (const each of kept) {
      expect(each.text, "the text as written").not.toBe("");
      expect(file, "the text as written, byte for byte").toContain(each.text);
    }
  },
);

Then(/^(\S+)'s last run kept nothing unmapped$/u, async (world: Scenario, author: string) => {
  expect(await unmappedOf(world, author)).toEqual([]);
});

// devalbo's acceptance, by name: each unmapped line of the author's last run, its path and line as the report has them.
Given(
  /^devalbo accepts every unmapped line of (\S+)'s last run, because "(.+)"$/u,
  async (world: Scenario, author: string, because: string) => {
    const accepted = (await unmappedOf(world, author)).map(({ path, line }) => ({
      path,
      line,
      because,
    }));
    expect(accepted.length, `${author}'s unmapped lines to accept`).toBeGreaterThan(0);
    const file = join(rootOf(world.folder), "sliks", "migration", "accepted.json");
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, `${JSON.stringify(accepted, null, 2)}\n`);
  },
);
