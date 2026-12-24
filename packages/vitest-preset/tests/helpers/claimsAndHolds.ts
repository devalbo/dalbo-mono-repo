import { poolTaskSchema, poolWorkspaceSchema } from "../../src/pool/workerPool.contract.ts";
import { POOL_FILES } from "../../src/pool/poolFiles.ts";
import { waitingLine } from "../../src/pool/said.ts";
import { claimWorkers } from "../../src/pool/workerPool.ts";

/** A suite's process: claims from the pool given, all of it or its least, holds them, and prints how many, from when to when. */
const [folder = "", size, least, holds] = process.argv.slice(2);
const { workers, giveBack } = claimWorkers([{ folder, size: Number(size) }], POOL_FILES, {
  want: Number(size),
  least: Number(least),
  patience: 0,
  who: {
    pid: process.pid,
    workspace: poolWorkspaceSchema.parse("a-repo"),
    task: poolTaskSchema.parse("a-folder dalbo:unit"),
  },
  say: (line) => {
    process.stderr.write(`${line}\n`);
  },
  waitingLine,
});
const from = Date.now();
POOL_FILES.pause(Number(holds));
process.stdout.write(`${workers} ${from} ${Date.now()}\n`);
giveBack();
