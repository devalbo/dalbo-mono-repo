// `pnpm dalbo:use` (slice-045d, Design 11): who runs the built dalbo, and who the source. `node:` alone, so it works whatever state the build is in.
import { mkdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import type { BuiltFor } from "#src/workspace/shipped/builtHere.contract.ts";
import { known } from "#src/workspace/shipped/launcher/fits.ts";
import { builtForIn } from "#src/workspace/shipped/launcher/flag.ts";
import { inUseThere, mainCheckoutOf, within } from "#src/workspace/shipped/launcher/here.ts";
import { onForSaid, switchAsked, USE_USAGE } from "#src/workspace/shipped/launcher/switching.ts";
import { FILES, THIS_FOLDER } from "./launching.ts";

type Main = NonNullable<ReturnType<typeof mainCheckoutOf>>;
const flagAt = (main: Main) => within(main, "packages/dalbo/dist/built-for.json");

/** Written beside itself and renamed over, so whoever reads it has the one before or this one. */
const write = (main: Main, builtFor: BuiltFor) => {
  const writing = `${flagAt(main)}.${String(process.pid)}.writing`;
  mkdirSync(within(main, "packages/dalbo/dist"), { recursive: true });
  writeFileSync(writing, `${JSON.stringify(builtFor)}\n`);
  renameSync(writing, flagAt(main));
};

/** Nothing is changed, and `why` is what to put right. */
const refuse = (why: ReturnType<typeof onForSaid>) => {
  process.stderr.write(`${why}\n`);
  process.exitCode = 2;
};

/** Switched as asked, then who it's on for now, and the build that is. */
const switched = (main: Main, asked: NonNullable<ReturnType<typeof switchAsked>>) => {
  const build = inUseThere(main, FILES);
  if (asked.is === "source") rmSync(flagAt(main), { force: true });
  if (asked.is === "everyone" || asked.is === "these") {
    if (build === null) {
      refuse(
        `dalbo: no build in use in ${main}, so nothing to switch on: pnpm dalbo:build makes one`,
      );
      return;
    }
    write(main, asked);
  }
  const now = builtForIn(FILES.textOf(flagAt(main)));
  process.stdout.write(`${onForSaid(now)}\n`);
  process.stdout.write(`dalbo: the build in use is ${build ?? "none"}\n`);
};

const [typed] = known("text", process.argv.slice(2).join(" "));
const asked = typed === undefined ? null : switchAsked(typed);
const main = mainCheckoutOf(THIS_FOLDER, FILES);
if (asked === null) refuse(USE_USAGE);
else if (main === null)
  refuse(`dalbo: git's files in ${THIS_FOLDER} lead to no main checkout: git worktree repair`);
else switched(main, asked);
