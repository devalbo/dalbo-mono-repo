import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { factsOver } from "../../../src/adapters/facts.ts";
import { parityOver } from "../../../src/adapters/parity.ts";
import { storeConfigSchema } from "../../../src/facts/layout/config.ts";
import { judgedStoreOf } from "../../../src/facts/layout/version.ts";
import { relayAddressSchema } from "../../../src/facts/relayAddress.ts";
import { agentSchema } from "../../../src/facts/sliceSchema.ts";
import { JSONL_FS, storeFolderSchema } from "../../../src/facts/storeWhere.ts";
import { waitOf } from "../../helpers/memoryLock.ts";
import { wsAt } from "../../helpers/parts.ts";
import { sliceAddedFact, stateSetFact } from "../../helpers/sliceFacts.ts";
import { configOf } from "../../helpers/storeConfigs.ts";
import { factsGiven } from "../../helpers/storeFiles.ts";

export const [A, B] = ["agent-a", "agent-b"].map((name) => agentSchema.parse(name)) as [
  never,
  never,
];
const relay = relayAddressSchema.parse(wsAt("localhost:9/"));
export const SETS = {
  sqlite: ["sqlite"],
  evolu: ["evolu"],
  json: [JSONL_FS],
  "sqlite+evolu": ["sqlite", "evolu"],
  "sqlite+json": ["sqlite", JSONL_FS],
  "evolu+json": ["evolu", JSONL_FS],
  trio: ["sqlite", "evolu", JSONL_FS],
} as const;

export const openerAt = async (top: string, ids: readonly string[], making: boolean) => {
  const folder = storeFolderSchema.parse(join(top, "store"));
  await mkdir(folder, { recursive: true });
  const trio = configOf("trio");
  const stores = trio.stores
    .filter(({ id }) => ids.includes(id))
    .map((s) => (s.type === JSONL_FS ? { ...s, config: { root: join(top, "root") } } : s));
  const config = storeConfigSchema.parse({
    ...trio,
    stores:
      ids.length === 1
        ? stores
        : [...stores, { id: "parity", type: "parity", config: { stores: ids } }],
  });
  const judged = judgedStoreOf(folder, { is: "current" }, config);
  const over = (ms: number) =>
    parityOver(factsOver(factsGiven({ lockWait: waitOf(ms), syncWaitMs: 200 })));
  const facts = over(10_000);
  if (!making)
    return (author: never, ms = 10_000) =>
      over(ms).open(judged, {
        kind: ids.length === 1 ? ids[0] : "parity",
        author,
        relay,
        held: null,
      } as never);
  if (ids.includes("sqlite")) await facts.make(folder, "sqlite", A);
  if (ids.includes("evolu")) await facts.make(folder, "evolu", A);
  if (ids.includes(JSONL_FS)) await facts.makeJson(judged);
  const kind = ids.length === 1 ? ids[0] : "parity";
  return (author: never, ms = 10_000) =>
    over(ms).open(judged, { kind, author, relay, held: null } as never);
};
export const states = (n: number) =>
  Array.from({ length: n }, (_, k) => stateSetFact({ note: `note ${String(k)}` as never }));
export const slice = (n: number) =>
  sliceAddedFact({ sliceId: `slice-${String(n).padStart(3, "0")}` as never });
export const gate = () => {
  let open = () => {};
  const shut = new Promise<void>((r) => {
    open = r;
  });
  return {
    open: () => {
      open();
    },
    shut,
  };
};
export const outcome = (p: Promise<unknown>) =>
  p.then(
    () => "done",
    (e: unknown) => e,
  );
export const soon = (ms: number) =>
  new Promise((r) => {
    setTimeout(() => {
      r("still waiting");
    }, ms);
  });
