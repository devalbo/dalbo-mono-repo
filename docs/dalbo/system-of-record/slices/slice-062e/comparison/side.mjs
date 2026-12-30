// One dalbo, by its folder: each error class given to each store of each kind, at each stage of a write, and all that's said of it. In memory.
const [, , root] = process.argv;
const at = (p) => import(`${root}/packages/${p}`);
const facts = await at("facts/src/index.ts");
const iface = await at("store-interface/src/index.ts");
const { fakeContext, workspaceFiles } = await at("dalbo/tests/helpers/fakeContext.ts");
const { cli } = await at("dalbo/tests/helpers/cli.ts");
const { configOf } = await at("dalbo/tests/helpers/storeConfigs.ts");
const { storeConfigSchema } = await at("dalbo/src/facts/layout/config.ts");
const { parityOver } = await at("dalbo/src/adapters/opening/parity.ts").catch(() => at("dalbo/src/adapters/parity.ts"));
const { EvoluRefusedError } = await at("store-evolu/src/faults/evoluRefusedError.ts");
const { SecretCutShortError } = await at("store-evolu/src/faults/secretCutShortError.ts");
const { WorkerStoppedError } = await at("store-evolu/src/faults/workerFaults.ts");
const { StoreUndoFailedError } = await at("store-interface/src/errors/storeUndoFailed.ts");
const { StoreListDiffersError } = await at("store-interface/src/listHeldTo.ts");
const { StoreUnwritableError } = await at("store-interface/src/unwritable.ts");
const { PagesAfterStore } = await at("store-json/src/pages/pagesAfter.ts");
const { JsonRefusedError } = await at("store-json/src/writing/refusedWrite.ts");
const { VersionOneRowsHeld } = await at("store-sqlite/src/keeping/made.ts");
const { StoreMovedOn } = await at("dalbo/src/commands/store/judged.ts");
const { ConfigInvalid } = await at("dalbo/src/workspace/workspaceConfig.ts");
const { failed } = await at("dalbo/src/commands/result.ts");
const { RowRefusedError, LabelRefused, ValueUnknown, CommitFailed, StoreWriteError, StoreLocked } = facts;
const { waitUnseen } = await at("facts/shared-test/index.ts");

const J = "jsonl-fs";
const KINDS = { s: ["sqlite"], e: ["evolu"], j: [J], se: ["sqlite", "evolu"], sj: ["sqlite", J], ej: ["evolu", J], sej: ["sqlite", "evolu", J] };
const configFor = (holds) => {
  const c = JSON.parse(JSON.stringify(configOf("trio")));
  const own = c.stores.filter((s) => holds.includes(s.type));
  const parity = c.stores.find((s) => s.type === "parity"); parity.config.stores = holds;
  return storeConfigSchema.parse({ ...c, stores: holds.length === 1 ? own : [...own, parity] });
};
const sys = (code, path) => Object.assign(new Error(`${code}: refused, open '${path}'`), { code, path, syscall: "open" });
const sq = (errcode, words) => Object.assign(new Error(words), { code: "ERR_SQLITE_ERROR", errcode, errstr: words });
const FOLDER = "/home/me/.local/share/dalbo/0123456789ab";
const THROWN = (s) => ({
  plain: () => new Error("disk I/O error"),
  notAnError: () => "a text",
  full: () => sq(13, "database or disk is full"),
  busy: () => sq(5, "database is locked"),
  notDatabase: () => sq(26, "file is not a database"),
  corrupt: () => sq(11, "database disk image is malformed"),
  eacces: () => sys("EACCES", `${FOLDER}/dalbo-db.sqlite`),
  enospcEvolu: () => sys("ENOSPC", `${FOLDER}/dalbo-db-evolu/authors/devalbo.secret`),
  eaccesLog: () => sys("EACCES", "/records/docs/dalbo/system-of-record/store/days/2026-12-29.jsonl"),
  enoentElsewhere: () => sys("ENOENT", "/etc/other"),
  RowRefused: () => new RowRefusedError("a row its schema refuses", null),
  RowRefusedAt: () => new RowRefusedError("a row its schema refuses", { type: "sliceAdded", author: "cl-rp1", at: "2026-12-29T00:00:00.000Z", dalbo: null }),
  LabelRefused: () => new LabelRefused("LABEL_UNKNOWN", "nonsense", "it isn't one"),
  ValueUnknown: () => new ValueUnknown("owner", "nobody", "agents", ["devalbo"]),
  CommitFailed: () => new CommitFailed(sq(13, "database or disk is full")),
  StoreWrite: () => new StoreWriteError(s, sys("ENOSPC", `${FOLDER}/x`)),
  StoreWriteHeld: () => new StoreWriteError(s, new Error("no")),
  StoreWriteUndo: () => new StoreWriteError(J, new StoreUndoFailedError(J, "it couldn't undo", { cause: sys("EIO", "/records/docs/dalbo/system-of-record/store/a.jsonl") })),
  Locked: () => new StoreLocked(FOLDER, 10000, waitUnseen(s === "sqlite" ? "sqlite" : "folder", 10000)),
  EvoluRefused: () => new EvoluRefusedError(sq(13, "database or disk is full")),
  SecretCut: () => new SecretCutShortError(`${FOLDER}/dalbo-db-evolu/authors/devalbo.secret`),
  Worker: () => new WorkerStoppedError(null, sq(11, "malformed")),
  LineUnreadable: () => new iface.LineUnreadableError("/records/docs/dalbo/system-of-record", { log: "store/slices/a.jsonl", line: 3 }, "no fact"),
  NeverStill: () => new iface.StoreNeverStillError({ store: "evolu", of: null, waitMs: 10000 }),
  RelaySlow: () => new iface.RelaySyncSlowError({ store: "evolu", at: "ws://" + "localhost:9/", waitMs: 5000 }),
  UndoFailed: () => new StoreUndoFailedError(J, "it couldn't undo what it wrote", { cause: sys("EIO", "/records/docs/dalbo/system-of-record/store/a.jsonl") }),
  UnreadableFile: () => new iface.StoreUnreadableError({ store: s, folder: FOLDER, failed: { is: "database", of: null }, errcode: 26 }, `${s} can't be read`),
  UnreadableSecret: () => new iface.StoreUnreadableError({ store: "evolu", folder: FOLDER, failed: { is: "secret", of: "devalbo" }, errcode: null }, "the secret's gone"),
  UnreadableMaking: () => new iface.StoreUnreadableError({ store: "evolu", folder: FOLDER, failed: { is: "making", of: "devalbo" }, errcode: 14 }, "couldn't be made"),
  UnreadableFolder: () => new iface.StoreUnreadableError({ store: "evolu", folder: FOLDER, failed: { is: "folder" }, errcode: null }, "the folder"),
  ListNone: () => new StoreListDiffersError("sqlite", { is: "none" }),
  ListUnreadable: () => new StoreListDiffersError("sqlite", { is: "unreadable", why: "file is not a database" }),
  Unwritable: () => unwritable(`${FOLDER}/dalbo-db.sqlite`, "EACCES"),
  UnwritableRofs: () => unwritable(`${FOLDER}/dalbo.lock`, "EROFS"),
  PagesAfter: () => new PagesAfterStore(),
  JsonRefused: () => new JsonRefusedError(sys("ENOSPC", "/records/docs/dalbo/system-of-record/store/days/a.jsonl")),
  VersionOne: () => new VersionOneRowsHeld(4),
  MovedOn: () => new StoreMovedOn(failed("STORE_OLDER", "it moved on").error),
  ConfigInvalid: () => new ConfigInvalid(failed("CONFIG_INVALID", "a config that's wrong").error),
});
// Only SQLite throws it; the base's took no store.
const unwritable = (path, code) => (StoreUnwritableError.length === 3 ? new StoreUnwritableError("sqlite", path, code) : new StoreUnwritableError(path, code));
// Whose each is: no other store throws it.
const ONLY = { CommitFailed: "sqlite", ListNone: "sqlite", ListUnreadable: "sqlite", Unwritable: "sqlite", UnwritableRofs: "sqlite", VersionOne: "sqlite", EvoluRefused: "evolu", SecretCut: "evolu", Worker: "evolu", NeverStill: "evolu", RelaySlow: "evolu", UnreadableSecret: "evolu", UnreadableMaking: "evolu", UnreadableFolder: "evolu", enospcEvolu: "evolu", StoreWriteUndo: J, UndoFailed: J, LineUnreadable: J, PagesAfter: J, JsonRefused: J, eaccesLog: J };
const WRITES = new Set(["write", "keep", "writeHeld", "keepHeld", "exclusive"]);
/** `store` with `thrown` thrown in: before anything's kept, once it is, or as it's read. */
const faulty = (store, stage, thrown, armed) => {
  const own = { ...store };
  for (const name of Object.keys(store)) {
    const was = store[name]; if (typeof was !== "function") continue;
    if (stage === "read" ? name === "list" : stage === "exclusive" ? name === "exclusive" : WRITES.has(name) && name !== "exclusive")
      own[name] = async (...args) => { if (!armed.on) return was.apply(store, args); if (stage === "after") await was.apply(store, args); throw thrown(); };
  }
  if (store[Symbol.asyncDispose]) own[Symbol.asyncDispose] = async () => { await store[Symbol.asyncDispose](); if (stage === "close" && armed.on) throw thrown(); };
  return own;
};

const COMMANDS = { add: ["slice", "add", "--name", "one"], label: ["label", "cl-vk7/1", "accepted"], tx: ["sliks", "tx", "hi", "--to", "cl-vk7"], slices: ["slices"], copy: ["facts", "copy"], render: ["pages", "render"] };
const PER_STAGE = { read: ["slices", "add", "render"], before: ["add", "label", "tx", "copy"], after: ["add", "tx"], exclusive: ["add"], close: ["add", "slices"], open: ["add", "slices", "copy", "render"] };
const all = {};
const plain = (v) => JSON.stringify(v, (k, x) => (x instanceof Error ? `${x.name}: ${x.message}` : x instanceof Map ? [...x] : x));
const strip = (t) => t.replace(/\b[\w-]{22}\b/g, "<id>").replace(/\b(added|assigned|set|labelled(?: \S+)?) [\w-]{8} to/g, "$1 <id> to");
for (const [k, holds] of Object.entries(KINDS)) for (const bad of holds) for (const [stage, commands] of Object.entries(PER_STAGE)) for (const [name, thrown] of Object.entries(THROWN(bad)).filter(([n]) => (ONLY[n] ?? bad) === bad)) for (const command of commands) {
  const seen = { config: { is: "read", repoId: null, config: configFor(holds) }, sqlite: holds.includes("sqlite") ? "there" : "absent", evolu: holds.includes("evolu") ? "there" : "absent", [J]: holds.includes(J) ? "there" : "absent" };
  const fake = fakeContext({ files: workspaceFiles(), clock: Array.from({ length: 80 }, (_, t) => Date.UTC(2026, 11, 29, 1, 0, t)), author: "cl-rv1", seen });
  const armed = { on: false }, told = [];
  const wrapped = (store, open) => async (...args) => { if (stage === "open" && armed.on) throw thrown(); const opened = await open(...args); return faulty(opened, stage, thrown, armed); };
  const f = fake.ctx.facts;
  const over = parityOver({ ...f, ...(bad === "sqlite" ? { openSqlite: wrapped(bad, f.openSqlite) } : bad === "evolu" ? { openEvolu: wrapped(bad, f.openEvolu) } : { openJson: wrapped(bad, f.openJson) }),
    open: async (judged, choice) => (choice.kind === bad ? wrapped(bad, f.open)(judged, choice) : f.open(judged, choice)) });
  const mine = bad === J && over.openPages ? { openPages: async (judged, as) => { const store = await over.openJson(judged, as); return { ...store, root: judged.jsonRoot }; } } : {};
  const ctx = { ...fake.ctx, facts: { ...over, ...mine }, storeFault: (fault) => told.push(fault) };
  const it = { ...fake, ctx };
  const said = {};
  try {
    await cli(it, "sliks", "tx", "first", "--to", "cl-rv1", "--author", "cl-vk7");
    armed.on = true;
    const { code } = await cli(it, ...COMMANDS[command]);
    said.code = code;
  } catch (e) { said.threw = `${e?.name}: ${e?.message ?? e}`; }
  said.out = strip(fake.printed.join("\n")); said.err = strip(fake.printedError.join("\n")); said.told = strip(plain(told));
  said.waits = strip([...fake.files].filter(([p]) => p.includes("pending")).map(([, t]) => t.replace(/"commandDurationMs":\d+/g, "").replace(/"atTime":"[^"]*"/g, "")).sort().join(""));
  all[`${k} ${bad} ${stage} ${name}: ${command}`] = said;
}
process.stdout.write(JSON.stringify(all));
