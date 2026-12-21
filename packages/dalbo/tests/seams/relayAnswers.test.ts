import { join } from "node:path";
import { tempFolder } from "dalbo-vitest-preset";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { nodeContext } from "../../src/adapters/node.ts";
import { startRelay } from "../../src/facts/evoluRelay.ts";
import { type RelayAddress, relayFolderSchema } from "../../src/facts/relayAddress.ts";
import { STORE_FILES } from "../../src/facts/storeWhere.ts";
import { fakeContext } from "../helpers/fakeContext.ts";
import { NO_RELAY } from "../helpers/realDalbo.ts";

/**
 * slice-012f's S3 (its contract, answers 57, 58 and 60): `ctx.facts.relayAnswers(address)`, what the guard asks before a
 * run, held to one set of cases over Node's facts and over the fake's. A relay served at the tests' address answers;
 * an address nothing serves doesn't. The fake answers only for the addresses its test names in `relaysAnswering`.
 */

const served: { address?: RelayAddress; stop?: () => Promise<void> } = {};

beforeAll(async () => {
  const running = await startRelay(
    relayFolderSchema.parse(join(tempFolder("dalbo-seams-relay-"), STORE_FILES.relay)),
    0,
  );
  served.address = running.address;
  served.stop = () => running.stop();
});

afterAll(async () => {
  await served.stop?.();
});

const tests = (): RelayAddress => {
  if (served.address === undefined) throw new Error("the tests' relay hasn't started");
  return served.address;
};

type Answers = (address: RelayAddress) => Promise<boolean>;

const WAYS: readonly (readonly [string, () => Answers])[] = [
  [
    "Node's facts",
    () => {
      const { facts } = nodeContext({
        HOME: tempFolder("dalbo-seams-home-"),
        TEST_DALBO_STORE_DIR: tempFolder("dalbo-seams-store-"),
      });
      return (address) => facts.relayAnswers(address);
    },
  ],
  [
    "the fake's facts, the tests' relay named as answering",
    () => {
      const { facts } = fakeContext({ relaysAnswering: [tests()] }).ctx;
      return (address) => facts.relayAnswers(address);
    },
  ],
];

describe.each(WAYS)("relayAnswers, over %s", (_way, make) => {
  it("answers for a relay served at the address", async () => {
    expect(await make()(tests())).toBe(true);
  });

  it("doesn't for an address nothing serves", async () => {
    expect(await make()(NO_RELAY)).toBe(false);
  });
});

describe("relayAnswers, over the fake with no relay named", () => {
  it("doesn't, even for the tests' running relay", async () => {
    expect(await fakeContext().ctx.facts.relayAnswers(tests())).toBe(false);
  });
});
