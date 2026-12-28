// The launcher (slice-045d, Design 4): `pnpm dalbo` and the poll hook run the dalbo it picks, `node packages/dalbo/bin/here.ts <bin> …`.
// It loads `node:` alone and asks git nothing, so nothing that's wrong with a build or an install stops it.
import { pathToFileURL } from "node:url";
import { binOf, hereOf, whichDalbo } from "#src/workspace/shipped/launcher/here.ts";
import { FILES, RUNNER, THIS_FOLDER } from "./launching.ts";

const [node = "", , asked, ...words] = process.argv;
const bin = asked === "pollHook" ? "pollHook" : "dalbo";
const here = hereOf(THIS_FOLDER, RUNNER, FILES);
const which = whichDalbo(here);
// The hook says nothing of it: what it prints is Claude Code's to read.
if (here.on && which.run === "source" && bin === "dalbo")
  process.stderr.write(
    `dalbo: no build in use, so this is ${which.in}'s source: pnpm dalbo:build makes one\n`,
  );
const file = binOf(which, bin);
// As if it had been run by its own path: it reads its words from the third on.
process.argv = [node, file, ...words];
await import(pathToFileURL(file).href);
