/** What each schema of the contract beside this takes and refuses. */
export const EXAMPLES = {
  waitedSoFarSchema: {
    takes: [
      { waitedMs: 0, patienceMs: 0 },
      { waitedMs: 180_000, patienceMs: 1_096_200 },
    ],
    refuses: [{ waitedMs: -1, patienceMs: 0 }, { waitedMs: 0.5, patienceMs: 0 }, { waitedMs: 0 }],
  },
  asksNowSchema: {
    takes: [
      { most: 9, need: 9 },
      { most: 9, need: 7 },
      { most: 1, need: 1 },
    ],
    refuses: [{ most: 9, need: 0 }, { most: 9 }],
  },
};
