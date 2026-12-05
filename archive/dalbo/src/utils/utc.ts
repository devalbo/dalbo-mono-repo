/**
 * A time as dalbo stores it: ISO, in UTC, with its `Z`. moon writes its action times in UTC but
 * without a zone (`2026-12-03T21:18:10.001099`), which JavaScript would read as local time, hours
 * off on any machine not on UTC; so a time with no zone is taken as UTC. Undefined when there's no
 * time, or it isn't one.
 */
export const utcOf = (text: string | null | undefined): string | undefined => {
  if (text === null || text === undefined) {
    return undefined;
  }
  const zoned = /(?:z|[+-]\d\d:?\d\d)$/iu.test(text) ? text : `${text}Z`;
  const ms = Date.parse(zoned);
  return Number.isNaN(ms) ? undefined : new Date(ms).toISOString();
};
