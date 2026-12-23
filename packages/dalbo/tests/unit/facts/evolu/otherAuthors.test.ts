import { join } from "node:path";
import { tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import { evoluFolderSchema } from "../../../../src/facts/evolu/files.ts";
import { otherAuthorsIn } from "../../../../src/facts/evolu/otherAuthors.ts";
import { everyEvoluStore } from "../../../../src/facts/evoluReader.ts";
import { DALBO_EVOLU, openEvoluStore } from "../../../../src/facts/evoluStore.ts";
import { relayAddressSchema } from "../../../../src/facts/relayAddress.ts";
import { type DalboFacts, type FactId, FACTS } from "../../../../src/facts/schema.ts";
import { type Agent, agentSchema } from "../../../../src/facts/sliceSchema.ts";
import type { FactStore } from "../../../../src/facts/store.ts";
import type { OtherAuthors } from "../../../../src/facts/storeHolding.contract.ts";
import { STORE_FILES } from "../../../../src/facts/storeWhere.ts";
import { memoryStore, type Row } from "../../../helpers/memoryStore.ts";
import { wsAt } from "../../../helpers/parts.ts";
import { sliceAddedFact } from "../../../helpers/sliceFacts.ts";
import { realClock } from "../../../../src/facts/basics/clock.ts";

/** The other authors' databases, looked for at each list (slice-033, Design 4; cases 4, 5 and 15). */

const VK7 = agentSchema.parse("cl-vk7");
const RV1 = agentSchema.parse("cl-rv1");
const databaseOf = (author: Agent): FactStore<DalboFacts> =>
  memoryStore(FACTS, new Map<FactId, Row<DalboFacts>>(), author);

/** Another author, there once told, whose open can be made to fail; what was opened and closed, kept. */
const arriving = () => {
  const theirs = databaseOf(RV1);
  const log: string[] = [];
  const is = { there: false, fails: false };
  const others: OtherAuthors = {
    now: () => Promise.resolve(is.there ? [RV1] : []),
    opened: (author) => {
      log.push(`opened ${author}`);
      if (is.fails) return Promise.reject(new Error("a database that can't be read"));
      const closed = () => {
        log.push(`closed ${author}`);
        return Promise.resolve();
      };
      return Promise.resolve({ ...theirs, [Symbol.asyncDispose]: closed });
    },
  };
  return { theirs, log, is, others };
};

describe("an author who first writes while a store is open", () => {
  it("is read by the next list, opened once by two at once, and closed once with the store", async () => {
    const { theirs, log, is, others } = arriving();
    const store = everyEvoluStore(databaseOf(VK7), others);
    expect(await store.list("sliceAdded")).toEqual([]);
    await theirs.write([sliceAddedFact()]);
    is.there = true;
    const lists = await Promise.all([store.list("sliceAdded"), store.list("sliceAdded")]);
    expect(lists.map((rows) => rows.length)).toEqual([1, 1]);
    expect(await store.list("sliceStateSet")).toEqual([]);
    await store[Symbol.asyncDispose]();
    expect(log).toEqual(["opened cl-rv1", "closed cl-rv1"]);
  });

  it("is said when their database can't be opened, and tried again by the next list", async () => {
    const { theirs, log, is, others } = arriving();
    await theirs.write([sliceAddedFact()]);
    Object.assign(is, { there: true, fails: true });
    const store = everyEvoluStore(databaseOf(VK7), others);
    await expect(store.list("sliceAdded")).rejects.toThrow("can't be read");
    is.fails = false;
    expect(await store.list("sliceAdded")).toHaveLength(1);
    await store[Symbol.asyncDispose]();
    expect(log).toEqual(["opened cl-rv1", "opened cl-rv1", "closed cl-rv1"]);
  });
});

describe("the other authors in a real folder (C15)", () => {
  it("are those with a database there now, never the runner, each opened to read", async () => {
    const folder = evoluFolderSchema.parse(join(tempFolder("dalbo-others-"), STORE_FILES.evolu));
    const as = (author: Agent) =>
      openEvoluStore(DALBO_EVOLU, {
        folder,
        author,
        relay: relayAddressSchema.parse(wsAt("localhost:9/")),
        clock: realClock,
        running: () => Promise.resolve(true),
      });
    const own = await as(VK7);
    const others = otherAuthorsIn(folder, VK7);
    expect(await others.now()).toEqual([]);
    const store = everyEvoluStore(own, others);
    const theirs = await as(RV1);
    await theirs.write([sliceAddedFact()]);
    await theirs[Symbol.asyncDispose]();
    expect(await others.now()).toEqual([RV1]);
    expect((await store.list("sliceAdded")).map(({ author }) => author)).toEqual([RV1]);
    await store[Symbol.asyncDispose]();
  });
});
