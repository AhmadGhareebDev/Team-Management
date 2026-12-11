import { describe, expect, it } from "vitest"
import {
  formatProposalStateBlock,
  PROPOSAL_STATE_LIMIT,
} from "@/lib/assistant/proposal-state"

const item = (
  summary: string,
  status: "pending" | "applying" | "applied" | "rejected",
  createdAt = "2026-12-11T10:00:00.000Z"
) => ({ summary, status, createdAt })

describe("formatProposalStateBlock", () => {
  it("states that the block overrides older conversation messages", () => {
    const block = formatProposalStateBlock([item("Plan", "pending")])
    expect(block).toContain("RECENT PROPOSALS (authoritative)")
    expect(block).toContain("overrides older chat messages")
  })

  it("never presents createdAt as the application date", () => {
    const block = formatProposalStateBlock([item("Plan", "applied")])
    expect(block).toContain("not when it was applied")
    expect(block).toContain("prepared: 2026-12-11")
  })

  it("describes rejected as dismissed or superseded", () => {
    const block = formatProposalStateBlock([item("Old plan", "rejected")])
    expect(block).toContain("dismissed or superseded")
    expect(block).toContain("not applied")
  })

  it("describes applied as already on the board", () => {
    const block = formatProposalStateBlock([item("Plan", "applied")])
    expect(block).toContain("applied — already on the board")
  })

  it("lists at most the configured number of proposals", () => {
    const items = Array.from({ length: PROPOSAL_STATE_LIMIT + 1 }, (_, index) =>
      item(`Plan ${index + 1}`, "pending")
    )
    const block = formatProposalStateBlock(items)
    expect(block).toContain("Plan 1")
    expect(block).toContain(`Plan ${PROPOSAL_STATE_LIMIT}`)
    expect(block).not.toContain(`Plan ${PROPOSAL_STATE_LIMIT + 1}`)
  })

  it("reports none when there are no proposals", () => {
    expect(formatProposalStateBlock([])).toContain("- none")
  })

  it("falls back to a label for a blank summary", () => {
    expect(formatProposalStateBlock([item("   ", "pending")])).toContain(
      "Board change"
    )
  })
})
