/**
 * Output with each command's own `commandRan` left out: its lines, with the lines indented under
 * them, and its count in a list. A row's id comes from its times, so no scenario can say it; the
 * rows are held by their own checks (slice-013a, Design 15; `commandsRecorded.test.ts`).
 */
export const withoutCommandsRan = (output: string): string => {
  const kept: string[] = [];
  let dropping = false;
  for (const line of output.split("\n")) {
    if (/^dalbo: (?:copied )?commandRan /u.test(line)) {
      dropping = true;
    } else if (!(dropping && line.startsWith("  "))) {
      dropping = false;
      kept.push(line.replace(/ \d+ commandRan,/u, ""));
    }
  }
  return kept.join("\n");
};
