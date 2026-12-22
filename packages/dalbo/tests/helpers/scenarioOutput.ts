/**
 * Output with each command's own `commandRan`, and its locks' `measured` (slice-033a), left out: its lines, with the lines indented under
 * them, and its count in a list. A row's id comes from its times, so no scenario can say it; the
 * rows are held by their own checks (slice-013a, Design 15; `commandsRecorded.test.ts`; LOCKS-09).
 */
export const withoutCommandsRan = (output: string): string => {
  const kept: string[] = [];
  let dropping = false;
  for (const line of output.split("\n")) {
    if (/^dalbo: (?:copied )?(?:commandRan|measured) /u.test(line)) {
      dropping = true;
    } else if (!(dropping && line.startsWith("  "))) {
      dropping = false;
      kept.push(line.replaceAll(/ \d+ (?:commandRan|measured),/gu, ""));
    }
  }
  return kept.join("\n");
};
