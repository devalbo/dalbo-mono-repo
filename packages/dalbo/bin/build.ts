// `pnpm dalbo:build` (slices 045b and 045d): dalbo built whole into a folder of its own in `dist/`, tried, and put in use; `--back`, the one before put in use again;
// or into an empty folder that's named, and nothing put in use. Never cached.
import { argv } from "node:process";

const { doneAsAsked } = await import("#bin/building/run.ts");
await doneAsAsked(argv.slice(2));
