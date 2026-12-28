import { expect } from "vitest";
import { cli } from "#tests/helpers/cli.ts";
import { ZIP } from "#tests/helpers/exportZips.ts";
import { NOTHING } from "#tests/helpers/fakeLayout.ts";
import { CLANKER, DEVALBO, workspace } from "#tests/helpers/sliceCommands.ts";
import { sliceAddedFact, sliceStartedOnBranchFact, stateSetFact } from "dalbo-facts/shared-test";

const FACTS = [
  { fact: sliceAddedFact(), author: DEVALBO },
  {
    fact: sliceAddedFact({ sliceId: "slice-002", atTime: "2026-12-06T00:00:00.000Z" }),
    author: CLANKER,
  },
  { fact: stateSetFact({ note: 'a note, "quoted"\nover two lines' }), author: CLANKER },
  { fact: sliceStartedOnBranchFact(), author: DEVALBO },
];

/** A fake with no store in its folder, the zip given at `ZIP`, Evolu's authors as the zip's. */
const intoWith = (
  zip: Uint8Array,
  options: Parameters<typeof workspace>[0],
): ReturnType<typeof workspace> => {
  const fake = workspace({ seen: NOTHING, authors: [DEVALBO, CLANKER], ...options });
  fake.bytes.set(ZIP, zip);
  return fake;
};

const into = (zip: Uint8Array): ReturnType<typeof workspace> => intoWith(zip, {});

const joined = ({ printed }: Awaited<ReturnType<typeof cli>>) => printed.join("\n");

/** A refusal: exit 2, no config written, and what it printed. */
const refusal = async (fake: ReturnType<typeof into>): Promise<ReturnType<typeof joined>> => {
  const done = await cli(fake, "facts", "import", "facts.zip");
  expect(done.code).toBe(2);
  expect(fake.layout.written).toEqual([]);
  return joined(done);
};

export { FACTS, intoWith, refusal, into };
