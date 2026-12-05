/** Expected failures a command reports; a programming error throws instead (COMMAND_LAYER.md). */
export type ErrorCode =
  | "MANIFEST_INVALID"
  | "ROOT_NOT_FOUND"
  | "REPORT_INVALID"
  | "REPORT_MISSING"
  | "HISTORY_EMPTY"
  | "MESSAGE_NOT_ONE_LINE"
  | "BRANCH_NOT_FOUND"
  | "MERGE_CONFLICT"
  | "WORKTREE_UNUSABLE"
  | "INSTALL_FAILED"
  | "CHECK_FAILED"
  | "NO_CANDIDATE"
  | "CANDIDATE_UNCHECKED"
  | "NOT_HANDED_OFF"
  | "MAIN_MOVED"
  | "NOT_ON_MAIN"
  | "TREE_DIRTY"
  | "STORE_UNKNOWN"
  | "AUTHOR_REQUIRED"
  | "AUTHOR_INVALID"
  | "FACT_INVALID"
  | "FACT_TYPE_UNKNOWN"
  | "PORT_INVALID"
  | "ID_NOT_FOUND"
  | "ID_AMBIGUOUS"
  | "NOTHING_TO_SET"
  | "TIMEOUT_INVALID"
  | "SLOT_BUSY"
  | "REPORT_UNKNOWN"
  | "SINCE_INVALID"
  | "NOT_LEASED"
  | "BELIEF_INVALID"
  | "BELIEF_NOT_HELD"
  | "PROFILE_REQUIRED"
  | "AREA_INVALID"
  | "AREA_NOT_FOUND"
  | "NOT_CHECKED"
  | "SLICE_NOT_FOUND"
  | "SLICE_INVALID"
  | "SLICE_CYCLE";

export interface CommandError {
  readonly code: ErrorCode;
  readonly message: string;
}

export type CommandResult<T> =
  | { readonly success: true; readonly data: T }
  | { readonly success: false; readonly error: CommandError };

export const succeeded = <T>(data: T): CommandResult<T> => ({ success: true, data });

export const failed = <T>(code: ErrorCode, message: string): CommandResult<T> => ({
  success: false,
  error: { code, message },
});
