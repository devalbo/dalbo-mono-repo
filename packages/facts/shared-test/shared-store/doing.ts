import type { Agent } from "#src/sliceSchema.ts";
import { measureValueSchema } from "#src/kinds/brands.ts";
import type { DalboFacts } from "#src/schema.ts";
import type { DisposableStore } from "#src/stores/store.ts";
import { idOf } from "#shared-test/rows/idOf.ts";
import { sliceAddedFact } from "#shared-test/rows/sliceFacts.ts";
import { Counter } from "#shared-test/locks/counter.ts";
import type { ToOther } from "./otherMessages.ts";
import { errorNameSchema, type OtherEnded } from "./sharedStore.contract.ts";

/** What another dalbo does when it's told to (slice-031a), whether it's a process of its own or a store beside. */

/** What's done for each thing it's told, over a store opened by `author`. */
export const doingOver = (
  opened: DisposableStore<DalboFacts>,
  author: Agent,
): Readonly<Record<Exclude<ToOther, "close">, () => Promise<OtherEnded>>> => {
  const put = new Counter();
  /** A slice of its own, never one it has put before. */
  const another = () =>
    sliceAddedFact({ sliceName: `put by ${String(author)}, ${String(put.next())}` });
  return {
    write: async () => {
      await opened.write([another()]);
      return { is: "done" };
    },
    keep: async () => {
      const fact = another();
      await opened.keep([{ id: idOf(fact, author), author, fact }]);
      return { is: "done" };
    },
    list: async () => {
      const rows = await opened.list("sliceAdded");
      return {
        is: "listed",
        count: measureValueSchema.parse(rows.length),
      };
    },
  };
};

/** How what was begun ended when it threw: by its error's name, which is all that crosses to another process. */
export const refusedBy = (error: Error): OtherEnded => ({
  is: "refused",
  error: errorNameSchema.parse(error.constructor.name),
});
