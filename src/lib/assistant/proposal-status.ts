export type AssistantProposalStatusValue =
  | "pending"
  | "applying"
  | "applied"
  | "rejected"

export type AssistantProposalAction = "apply" | "dismiss"

// Only a pending proposal may be applied or dismissed.
export function canTransitionProposal(
  status: AssistantProposalStatusValue,
  action: AssistantProposalAction
) {
  if (action === "apply" || action === "dismiss") return status === "pending"
  return false
}
