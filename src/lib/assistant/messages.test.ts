import { describe, expect, it } from "vitest"
import { buildChatMessages } from "@/lib/assistant/messages"

describe("buildChatMessages", () => {
  it("puts the system prompt first", () => {
    const messages = buildChatMessages("SYSTEM", [], "hello")
    expect(messages[0]).toEqual({ role: "system", content: "SYSTEM" })
  })

  it("appends the new user turn last", () => {
    const messages = buildChatMessages(
      "SYSTEM",
      [{ role: "assistant", content: "hi" }],
      "what changed?"
    )
    expect(messages.at(-1)).toEqual({ role: "user", content: "what changed?" })
  })

  it("keeps stale history so the authoritative prompt can override it", () => {
    const messages = buildChatMessages(
      "SYSTEM\nRECENT PROPOSALS: applied",
      [
        {
          role: "assistant",
          content: "I prepared a proposal. Nothing has been applied yet.",
        },
      ],
      "I already applied it"
    )

    expect(messages).toHaveLength(3)
    expect(messages[1].content).toContain("Nothing has been applied yet")
    expect(messages[0].content).toContain("applied")
  })
})
