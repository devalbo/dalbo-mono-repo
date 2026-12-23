import { mkdir, symlink, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { tempFolder } from "dalbo-vitest-preset";
import { Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import { z } from "zod";
import { filePathSchema, fileTextSchema } from "../../../../src/facts/basics/paths.ts";
import { matchesIn } from "../../../../src/secrets/scan/matches.ts";
import type { Scenario } from "../../../helpers/featureWorld.ts";
import { standInList } from "../../../helpers/realDalbo.ts";
import { joined, wsAt } from "../../../helpers/parts.ts";

/**
 * The steps of the secrets scan, `--repo` and `--row` (docs/dalbo/features/secrets-scan-*.feature;
 * slice-024, Design 5 and A2). A value the scan stops on is named in the feature and built here from
 * its parts, so neither file holds one (slice-022c, Design 2).
 */

/** The values a scenario names, each what the scan would stop on. */
const VALUES = {
  "a relay's address": wsAt("localhost:4000/"),
  "another relay's address": wsAt("localhost:5000/"),
  "a private key's first line": joined("-----BEGIN ", "PRIVATE KEY-----"),
  "nothing secret": "plain words",
} as const;
const valueSchema = z.enum([
  "a relay's address",
  "another relay's address",
  "a private key's first line",
  "nothing secret",
]);

const ACCEPTED = "secrets-scan-allowed.approved.json";

/** The values `words` names, joined by "and" there. */
const valuesOf = (words: string): readonly string[] =>
  words.split(" and ").map((word) => VALUES[valueSchema.parse(word)]);

Given(/^(\S+)'s line 2 holds (.+)$/u, async (world: Scenario, path: string, what: string) => {
  const file = world.path(path);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, `A first line.\n${valuesOf(what).join(" ")}\n`);
});

// The list as devalbo's acceptances leave it: a row for each match the words hold, or none.
Given(/^devalbo has accepted (nothing|.+ in \S+)$/u, async (world: Scenario, accepted: string) => {
  const [what = "", file = ""] = accepted.split(" in ");
  const matches =
    accepted === "nothing"
      ? []
      : await matchesIn(filePathSchema.parse(file), fileTextSchema.parse(valuesOf(what).join(" ")));
  const rows = matches.map(({ file: at, sha256 }) => ({
    file: at,
    sha256,
    why: "a local address",
    approved: "devalbo, 2026-12-20",
  }));
  await writeFile(world.path(ACCEPTED), JSON.stringify(rows));
});

// Git's list, by a stand-in `git` on the check's PATH, never real git (A2, 1).
Given(/^git lists (\S+(?: and \S+)*)$/u, async (world: Scenario, names: string) => {
  const list = standInList(world.folder);
  await mkdir(dirname(list), { recursive: true });
  await writeFile(
    list,
    names
      .split(" and ")
      .map((name) => `${name}\0`)
      .join(""),
  );
});

Given(/^(\S+) is an empty file$/u, async (world: Scenario, path: string) => {
  await writeFile(world.path(path), "");
});

// A link, as an install leaves one (A4): to a folder in the scenario's own.
Given(/^(\S+) is a link to a folder$/u, async (world: Scenario, path: string) => {
  await mkdir(world.path("a-folder"), { recursive: true });
  await symlink("a-folder", world.path(path));
});

// To a file in a folder of its own, outside the scenario's, holding what the scan would stop on.
Given(
  /^(\S+) is a link to a file outside the repo holding a relay's address$/u,
  async (world: Scenario, path: string) => {
    const outside = join(tempFolder("dalbo-outside-"), "secrets.md");
    await writeFile(outside, `${VALUES["a relay's address"]}\n`);
    await symlink(outside, world.path(path));
  },
);

// A folder outside the scenario's, its file holding what the scan would stop on, linked to where a
// tracked folder was (cl-rp1's landing review, 1).
Given(
  /^(\S+) is a link to a folder outside the repo whose (\S+) holds a relay's address$/u,
  async (world: Scenario, path: string, file: string) => {
    const outside = tempFolder("dalbo-outside-");
    await writeFile(join(outside, file), `${VALUES["a relay's address"]}\n`);
    await symlink(outside, world.path(path));
  },
);

// Its target is the text git commits, here a value the scan stops on, and nothing is there.
Given(
  /^(\S+) is a link whose target is a relay's address$/u,
  async (world: Scenario, path: string) => {
    await symlink(VALUES["a relay's address"], world.path(path));
  },
);

// Named apart from the verification's `scrubCheck runs with`, its own stand-in `git` (the reconciliation, round 1).
When(/^scrubCheck is run with (.+)$/u, async (world: Scenario, args: string) => {
  await world.runCheck(args.split(" "));
});

Then("what it says holds no address", (world: Scenario) => {
  expect(`${world.ran.stdout}${world.ran.stderr}`).not.toContain("localhost");
});
