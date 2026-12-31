import { type ChildProcess, spawn } from "node:child_process";
import { join } from "node:path";
import type { Writable } from "node:stream";
import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";

/**
 * A program a test starts that would run on by itself, ended when its suite goes, killed or not (slice-031h2, Design 7). A killed
 * suite can end nothing, so one program for each of its processes, `bin/endsLeft.ts`, is told of each as it starts and ends, and
 * ends what's left once nobody is there to tell it more.
 */

type Pid = NonNullable<ChildProcess["pid"]>;
const lineSchema = defaultBranded("ToldLine", z.string()).schema();
const toldSchema = z.tuple([
  z.enum(["started", "ended"]),
  defaultBranded("ToldPid", z.coerce.number().int().positive()).schema(),
]);

/** What the program does: reads each line it's told till there are no more, then ends each that's still going. */
export const endLeft = async (
  told: AsyncIterable<z.input<typeof lineSchema>>,
  end: (pid: Pid) => void,
): Promise<void> => {
  const going = new Set<Pid>();
  for await (const line of told) {
    const [what, pid] = toldSchema.parse(lineSchema.parse(line).split(" "));
    if (what === "started") going.add(pid);
    else going.delete(pid);
  }
  for (const pid of going) {
    try {
      end(pid);
    } catch {
      // It has gone by itself since.
    }
  }
};

const ENDS_LEFT = join(import.meta.dirname, "..", "..", "bin", "endsLeft.ts");
const its = new Map<"told", Writable>();
/** Started once for a process. Detached, or a signal to the whole group would end it before what it's to end. */
const told = (): Writable => {
  const had = its.get("told");
  if (had !== undefined) return had;
  const program = spawn(process.execPath, [ENDS_LEFT], {
    stdio: ["pipe", "ignore", "ignore"],
    detached: true,
  });
  program.unref();
  its.set("told", program.stdin);
  return program.stdin;
};

/** One line, to the program that ends what's left. */
type Tell = (line: Inferred<typeof lineSchema>) => void;
const tellIt: Tell = (line) => {
  told().write(`${line}\n`);
};

type Started = Pick<ChildProcess, "pid" | "once">;
/** `child`, `tell` told of it as it starts and as it ends. One that never started is as it was. */
export const toldOf = <Child extends Started>(child: Child, tell: Tell): Child => {
  const { pid } = child;
  if (pid === undefined) return child;
  tell(lineSchema.parse(`started ${pid}`));
  child.once("exit", () => {
    tell(lineSchema.parse(`ended ${pid}`));
  });
  return child;
};

/** `child`, which is ended if this process goes before it does. */
export const endsWithSuite = <Child extends Started>(child: Child): Child => toldOf(child, tellIt);
