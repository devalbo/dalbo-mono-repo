// the relay relay-pairs.mjs starts (cl-vk7, 2026-12-22)
import { join } from "node:path";
const [pkg, folder] = process.argv.slice(2);
const { startRelay } = await import(join(pkg, "src/facts/evolu/evoluRelay.ts"));
const r = await startRelay(folder, 0);
console.log(r.address);
