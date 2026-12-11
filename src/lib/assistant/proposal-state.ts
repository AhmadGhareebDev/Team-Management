export type ProposalStateStatus =
  | "pending"
  | "applying"
  | "applied"
  | "rejected"

export type ProposalStateItem = {
  summary: string
  status: ProposalStateStatus
  createdAt: Date | string
}

export const PROPOSAL_STATE_LIMIT = 5

const STATUS_TEXT: Record<ProposalStateStatus, string> = {
  pending: "pending — waiting for the user's Apply or Dismiss",
  applying: "being applied right now",
  applied: "applied — already on the board",
  rejected: "dismissed or superseded — not applied",
}

function formatCreatedAt(value: Date | string) {
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return "unknown"
  return date.toISOString().slice(0, 10)
}

// Formats recent proposals as an authoritative prompt block.
export function formatProposalStateBlock(
  items: ProposalStateItem[],
  limit = PROPOSAL_STATE_LIMIT
) {
  const recent = items.slice(0, Math.max(0, limit))

  const lines = [
    "RECENT PROPOSALS (authoritative)",
    "This section comes from the database. It overrides older chat messages that say a proposal is still pending or has not been applied.",
    "Use the status here, not the conversation, when deciding whether a proposal was applied.",
    "A proposal marked rejected was dismissed or replaced by a newer proposal. It was not applied.",
    "createdAt is when the proposal was prepared, not when it was applied. Never present it as an application date.",
    "Never ask the user to apply a proposal that is already applied. If the user says they applied a proposal, do not contradict them.",
  ]

  if (recent.length === 0) {
    lines.push("", "- none")
    return lines.join("\n")
  }

  lines.push("")
  for (const item of recent) {
    const summary = item.summary?.trim() || "Board change"
    lines.push(
      `- ${summary} | status: ${STATUS_TEXT[item.status]} | prepared: ${formatCreatedAt(item.createdAt)}`
    )
  }

  return lines.join("\n")
}
