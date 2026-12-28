import { counted, type Inferred } from "dalbo-brands";
import { z } from "zod";
import { formatMessage, type Message } from "@optique/core/message";
import { agentSchema } from "dalbo-facts";
import { sliceAddedFact } from "dalbo-facts/shared-test";
import { JSON_ROOT, type JsonStorage, jsonStorageOf } from "../../shared-test/index.ts";
import { type JsonPath, jsonPathSchema } from "#src/fileOps.ts";
import type { PagePath } from "#src/pages/pagesOfRows.ts";
import type { PageOf } from "#src/pages/pagesWritten.ts";
import { MADE_UP, madeUp } from "#tests/helpers/madeUp.ts";

/** What a write leaves to be put on pages, and what's there after it (slice-033c, Design 13a). */

const AUTHOR = agentSchema.parse("cl-vk7");
const ONE = sliceAddedFact();
const TWO = sliceAddedFact({ sliceId: "slice-002" });
const LEFT = `${JSON_ROOT}/store/pages-to-write/`;
/** The name a write would give its own. */
const SOME_LEFT = jsonPathSchema.parse(`${LEFT}00000000-0000-4000-8000-000000000000.json`);
const at = (page: PagePath): JsonPath => jsonPathSchema.parse(`${JSON_ROOT}/${page}`);

/** What of a storage these look at. */
interface Files {
  readonly files: ReadonlyMap<JsonPath, PropertyKey>;
}
interface Spoken {
  readonly said: readonly Message[];
}
type Opening = Readonly<Pick<JsonStorage, "open">>;

const leftIn = ({ files }: Files): readonly JsonPath[] =>
  [...files.keys()].filter((path) => path.startsWith(LEFT));
/** What's been said, as it's printed. */
const plain = ({ said }: Spoken): readonly ReturnType<typeof formatMessage>[] =>
  said.map((words: Message) => formatMessage(words, { quotes: false }));

/** Every page there that isn't as the rows there are now make it. */
const pagesNotRight = async (storage: Opening): Promise<readonly PageOf[]> => {
  const store = await storage.open(AUTHOR);
  const { pages } = await store.everyPage(true);
  return pages.filter(({ found }) => found !== "current");
};

const holdersSchema = counted("dalbos that have a lock", z.int().nonnegative());
type Holders = Inferred<typeof holdersSchema>;
/** A storage that keeps each making of its pages, by who had the store's lock and the pages' as they were made. */
interface Counting {
  readonly storage: JsonStorage;
  readonly made: readonly (readonly Holders[])[];
}
const counting = (): Counting => {
  const made: (readonly Holders[])[] = [];
  const storage: JsonStorage = jsonStorageOf({
    ...madeUp(),
    pages: {
      ...MADE_UP,
      of: (rows) => {
        made.push([storage.lock.held.size, storage.pagesLock.held.size]);
        return MADE_UP.of(rows);
      },
    },
  });
  return { storage, made };
};

export { AUTHOR, ONE, TWO, SOME_LEFT, at, leftIn, plain, pagesNotRight, type Holders, counting };
