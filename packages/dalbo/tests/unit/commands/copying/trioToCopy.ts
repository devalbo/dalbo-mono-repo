import { type ShownWords, shownWords } from "dalbo-brands";
import { withStoreAdded } from "#tests/helpers/across/storeAdded.ts";
import { readConfig } from "#src/facts/layout/configRead.ts";
import {
  type HeldStore,
  JSON_STORE_FILES,
  JSONL_FS,
  storeFolderSchema,
  type DalboFacts,
  type FactId,
  type FactOf,
  type Agent,
  agentSchema,
} from "dalbo-facts";
import { cli } from "#tests/helpers/cli.ts";
import {
  type Fake,
  fakeContext,
  type FakeOptions,
  workspaceFiles,
} from "#tests/helpers/fakeContext.ts";
import { FAKE_REPO, SET_UP } from "#tests/helpers/fakeLayout.ts";
import { idOf, sliceAddedFact } from "dalbo-facts/shared-test";
import { JSON_ROOT } from "dalbo-store-json/shared-test";
import { configOf, newest } from "#tests/helpers/storeConfigs.ts";

/** Three stores to copy between, the JSON store's added by hand or not, and what's put in each. */

export const ME = agentSchema.parse("devalbo");
export const OTHER = agentSchema.parse("cl-albo1");
export const STORE = `${JSON_ROOT}/${JSON_STORE_FILES.store}`;
export const LOCK_FOLDER = storeFolderSchema.parse("/home/me/.local/share/dalbo/0123456789ab");

export type StoreSeen = NonNullable<FakeOptions["seen"]>;

/** The pair's config with the JSON store's entry added, as Design 6's words have a person do it. */
export const added = (to: "sqlite" | "evolu" | "parity"): StoreSeen["config"] => {
  const [entry] = configOf(JSONL_FS, FAKE_REPO, newest).stores;
  if (entry === undefined) throw new Error("a config of the JSON store has its entry");
  const config = withStoreAdded(configOf(to, FAKE_REPO, newest), entry);
  return readConfig(JSON.stringify(config));
};
export const TRIO: StoreSeen = { ...SET_UP, config: added("parity"), [JSONL_FS]: "there" };
export const JUST_ADDED: StoreSeen = { ...TRIO, [JSONL_FS]: "absent" };

export const trioWith = (seen: StoreSeen, more: FakeOptions): Fake =>
  fakeContext({ files: workspaceFiles("dalbo-mono-repo"), author: ME, seen, ...more });
export const trio = (seen: StoreSeen): Fake => trioWith(seen, {});

export const copy = (fake: Fake): ReturnType<typeof cli> => cli(fake, "facts", "copy");

/** A fact put in the stores named, as each holds it. */
export const putIn = async (
  fake: Fake,
  stores: readonly HeldStore[],
  fact: FactOf<DalboFacts>,
  author: Agent,
): Promise<ShownWords> => {
  const id = idOf(fact, author);
  for (const store of stores) {
    if (store !== JSONL_FS) fake.rows[store].set(id, { fact, author });
  }
  if (stores.includes(JSONL_FS)) {
    const json = await fake.json.open(author);
    await json.keep([{ id, author, fact }]);
  }
  return shownWords(id.slice(0, 8));
};

/** A row's id, and whose it is. */
interface Whose {
  readonly id: FactId;
  readonly author: Agent | null;
}
/** Every row the JSON store holds of a type: each with whose it is. */
export const inJson = async (
  fake: Fake,
  type: "sliceAdded" | "sliceStateSet",
): Promise<readonly Whose[]> => {
  const opened = await fake.json.open(ME);
  const rows = await opened.list(type);
  return rows.map(({ id, author }) => ({ id, author }));
};

export const FIRST = sliceAddedFact({});
export const SECOND = sliceAddedFact({ sliceId: "slice-002" });
