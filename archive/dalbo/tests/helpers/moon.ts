import type { ProcessCall, ProcessScript } from "./fakeContext.ts";
import { exitWith, ok } from "./fakeContext.ts";

export const RUN_REPORT = "/repo/.moon/cache/runReport.json";

export interface FakeAction {
  readonly target?: string;
  readonly action?: string;
  readonly status: string;
  readonly ms?: number | null;
  readonly finishedAt?: string | null;
  readonly startedAt?: string;
}

/** moon's run report holding these actions. */
export const runReport = (actions: readonly FakeAction[]): string =>
  JSON.stringify({
    actions: actions.map((a) => ({
      node: {
        action: a.action ?? "run-task",
        params: a.target === undefined ? {} : { target: a.target },
      },
      status: a.status,
      duration:
        a.ms === null
          ? null
          : { secs: Math.floor((a.ms ?? 0) / 1000), nanos: ((a.ms ?? 0) % 1000) * 1e6 },
      finishedAt: a.finishedAt === undefined ? "2026-12-02T10:00:00" : a.finishedAt,
      ...(a.startedAt === undefined ? {} : { startedAt: a.startedAt }),
    })),
    duration: { secs: 1, nanos: 0 },
  });

/** A script answering `moon query projects` with these projects (id → root). */
export const moonProjects =
  (
    projects: Readonly<Record<string, string>>,
    otherwise: ProcessScript = () => ok(),
  ): ProcessScript =>
  (call: ProcessCall) =>
    call.tool === "moon" && call.args[0] === "query"
      ? ok(
          JSON.stringify({
            projects: Object.entries(projects).map(([id, root]) => ({ id, root, extra: 1 })),
          }),
        )
      : otherwise(call);

export const moonQueryFails: ProcessScript = () => exitWith(1, "", "moon exploded");
