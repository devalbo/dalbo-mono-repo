// One process a core that only counts, for 45 s, then ends by itself.
import { spawn } from "node:child_process"; import { availableParallelism } from "node:os";
if (process.argv[2] === "count") { const end = Date.now() + 45000; let n = 0; while (Date.now() < end) n++; }
else for (let i = 0; i < availableParallelism(); i++) spawn(process.execPath, [import.meta.filename, "count"], { stdio: "ignore" });
