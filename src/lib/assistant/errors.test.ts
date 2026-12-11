import { describe, expect, it } from "vitest"
import {
  genericApplyError,
  genericPrepareError,
  stripInternalIds,
  toPublicProposalError,
} from "@/lib/assistant/errors"

describe("stripInternalIds", () => {
  it("removes demo task ids", () => {
    const text = stripInternalIds('Task "tsk_demo_auth" is missing')
    expect(text).not.toContain("tsk_")
  })

  it("removes uuid identifiers", () => {
    const uuid = "0f8fad5b-d9cb-469f-a165-70867728950e"
    expect(stripInternalIds(`id ${uuid}`)).not.toContain(uuid)
  })
})

describe("toPublicProposalError", () => {
  it("never leaks a task id", () => {
    const message = toPublicProposalError(
      'Task "tsk_demo_auth" is not in this project.'
    )
    expect(message).not.toMatch(/tsk_/)
  })

  it("explains a missing title", () => {
    expect(toPublicProposalError("Every task needs a title.")).toBe(
      "Each task needs a title."
    )
  })

  it("explains an invalid due date", () => {
    expect(toPublicProposalError("Invalid due date.")).toBe(
      "Please provide a valid due date."
    )
  })

  it("hides invalid JSON details", () => {
    expect(
      toPublicProposalError("The proposal arguments were not valid JSON.")
    ).toBe(genericPrepareError)
  })

  it("hides conflicting-operation details", () => {
    expect(
      toPublicProposalError(
        "The same task cannot be changed and deleted in one proposal."
      )
    ).toBe(genericPrepareError)
  })

  it("maps cycle errors to a loop message", () => {
    expect(
      toPublicProposalError("Adding those dependencies would create a cycle.")
    ).toContain("loop")
  })

  it("maps an already-handled proposal", () => {
    expect(
      toPublicProposalError("This proposal is no longer pending.", "apply")
    ).toContain("already been handled")
  })

  it("maps permission failures", () => {
    expect(
      toPublicProposalError("Only project owners and admins can apply proposals.")
    ).toBe("Only project owners and admins can do this.")
  })

  it("uses an apply-specific fallback", () => {
    expect(toPublicProposalError("kaboom", "apply")).toBe(genericApplyError)
  })
})
