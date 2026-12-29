import { wholeReport } from "#src/recording/trouble/inWords.ts";
import { reportLine } from "#src/recording/trouble/reportLine.ts";
import type { Kept, Report, Trouble } from "#src/recording/trouble/trouble.contract.ts";
import type { WentThrough } from "./cameTo.ts";
import { kept as keptOf, reportOf, reportsOf, type Watched } from "./ending.ts";

/** A run told of: as its timer's due, and as it ends (slice-033d, Designs 6 and 7). */

/** A report its timer told, while it ran. */
interface Told {
  readonly report: Report;
  readonly kept: Kept;
}

/** How a run ended: done, or not, and what was wrong that only its end shows. */
export interface AsItEnds extends Pick<Report, "ended"> {
  readonly more: readonly Trouble[];
}

/** An end, after what its timer told of it, if it did. */
interface Ending extends AsItEnds {
  readonly early: Told | undefined;
}

/** Said as it's due, since whatever's stuck may never end. */
export const toldEarly = async (watched: Watched, went: WentThrough): Promise<Told> => {
  const { ctx, ports } = watched;
  const at = ports.now();
  const found = await reportOf(watched, {
    at,
    firstToldAt: at,
    ended: false,
    went,
    troubles: went.troubles,
  });
  const report = wholeReport(found);
  const kept = await keptOf(watched, report);
  ctx.printError(reportLine(report, kept));
  return { report, kept };
};

/** The same file, whole, with how it ended, and no second line. */
const toldOver = async (watched: Watched, { report, kept }: Told, now: Report): Promise<void> => {
  if (kept.is !== "kept") return;
  const troubles = now.troubles.length === 0 ? report.troubles : now.troubles;
  const reports = await reportsOf(watched);
  const whole = wholeReport({ ...now, firstToldAt: report.firstToldAt, troubles });
  await reports.again(kept.file, whole);
};

/** As it ends: over what its timer told, if it did; or by a last line, where there's something wrong. */
export const toldLast = async (
  watched: Watched,
  went: WentThrough,
  { ended, more, early }: Ending,
): Promise<void> => {
  const { ports } = watched;
  const troubles = [...went.troubles, ...more];
  if (troubles.length === 0 && early === undefined) return;
  const found = await reportOf(watched, {
    at: ports.now(),
    firstToldAt: null,
    ended,
    went,
    troubles,
  });
  if (early !== undefined) {
    await toldOver(watched, early, found);
    return;
  }
  const report = wholeReport(found);
  const kept = await keptOf(watched, report);
  ports.sayLast(reportLine(report, kept));
};
