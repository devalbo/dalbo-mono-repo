import type { AnyTables } from "#src/evoluTables.ts";
import { thrownFrom, type Whose } from "#src/faults/thrownFrom.ts";
import { watchingWorkers } from "#src/faults/workerFaults.ts";
import { appIn } from "#src/node/app.ts";
import { databaseOf } from "#src/node/files.ts";

/** An author's database, open with no relay. */
type App = Awaited<ReturnType<typeof appIn>>;

/** `act` done in an author's database that's there, then closed: what fails is said as theirs, a worker that stops among it, which no call is told of. */
export const inDatabase = async <R>(
  tables: AnyTables,
  whose: Whose,
  act: (app: App) => Promise<R>,
): Promise<R> => {
  const { folder, author } = whose;
  using watch = watchingWorkers(databaseOf(folder, author));
  const acting = async (): Promise<R> => {
    await using app = await appIn(tables, folder, author);
    const done = await act(app);
    return done;
  };
  const done = await Promise.race([watch.stopped, acting()]).catch(thrownFrom(whose));
  return done;
};
