import { describe, expect, it } from "vitest"
import { canTransitionProposal } from "@/lib/assistant/proposal-status"

describe("canTransitionProposal", () => {
  it("allows applying a pending proposal", () => {
    expect(canTransitionProposal("pending", "apply")).toBe(true)
  })

  it("allows dismissing a pending proposal", () => {
    expect(canTransitionProposal("pending", "dismiss")).toBe(true)
  })

  it("blocks applying an already applied proposal", () => {
    expect(canTransitionProposal("applied", "apply")).toBe(false)
  })

  it("blocks applying while another apply is in progress", () => {
    expect(canTransitionProposal("applying", "apply")).toBe(false)
  })

  it("blocks applying a dismissed proposal", () => {
    expect(canTransitionProposal("rejected", "apply")).toBe(false)
  })

  it("blocks dismissing a non-pending proposal", () => {
    expect(canTransitionProposal("applied", "dismiss")).toBe(false)
    expect(canTransitionProposal("applying", "dismiss")).toBe(false)
    expect(canTransitionProposal("rejected", "dismiss")).toBe(false)
  })
})
