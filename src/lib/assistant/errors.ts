const INTERNAL_ID_PATTERN =
  /\b(?:tsk|pj|ws|ta|dep|acc|usr|act|wmm|pm|inv|ntf|msg|thr)_[A-Za-z0-9_-]+/g
const UUID_PATTERN =
  /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi

export const genericPrepareError =
  "I couldn't prepare those changes. Please try describing the request differently."
export const genericApplyError = "The changes weren't applied. Please try again."

export type ProposalErrorAction = "prepare" | "apply" | "dismiss"

// Removes real database identifiers from text meant for the user.
export function stripInternalIds(text: string) {
  return text
    .replace(UUID_PATTERN, "a task")
    .replace(INTERNAL_ID_PATTERN, "a task")
}

// Maps internal proposal errors to short, safe user-facing copy.
export function toPublicProposalError(
  message: string,
  action: ProposalErrorAction = "prepare"
) {
  const generic = action === "prepare" ? genericPrepareError : genericApplyError
  const text = stripInternalIds(message ?? "").toLowerCase().trim()

  if (!text) return generic

  if (text.includes("not valid json")) return generic

  if (text.includes("proposal not found") || text.includes("no longer available")) {
    return "This proposal is no longer available. Refresh the chat."
  }

  if (
    text.includes("no longer pending") ||
    text.includes("already being handled") ||
    text.includes("already been handled")
  ) {
    return "This proposal has already been handled or is being processed. Refresh the chat."
  }

  if (
    text.includes("no longer valid") ||
    text.includes("conflicts with the current board")
  ) {
    return "This proposal is outdated. Ask the assistant to prepare an updated version."
  }

  if (text.includes("only project owners and admins")) {
    return "Only project owners and admins can do this."
  }

  if (text.includes("project not found") || text.includes("don't have access")) {
    return "You don't have access to this project."
  }

  if (text.includes("needs a title")) return "Each task needs a title."

  if (text.includes("due date") && (text.includes("invalid") || text.includes("valid"))) {
    return "Please provide a valid due date."
  }

  if (text.includes("at most") && text.includes("task")) {
    return "A plan can create at most 20 tasks."
  }

  if (
    text.includes("cycle") ||
    text.includes("would create a loop") ||
    text.includes("depend on itself") ||
    text.includes("cannot depend on itself")
  ) {
    return "That dependency would create a loop. Choose a different order."
  }

  if (text.includes("already exists")) return "That dependency already exists."

  if (text.includes("does not exist") || text.includes("doesn't exist")) {
    return "That dependency isn't on the board anymore."
  }

  if (
    text.includes("unknown task") ||
    text.includes("not in this project") ||
    text.includes("could not resolve")
  ) {
    return "I couldn't match one of the tasks. Please try again."
  }

  return generic
}
