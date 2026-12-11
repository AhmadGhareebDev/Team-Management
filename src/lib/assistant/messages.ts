export type AssistantChatRole = "system" | "user" | "assistant"

export type AssistantChatMessage = {
  role: AssistantChatRole
  content: string
}

export type StoredAssistantMessage = {
  role: "user" | "assistant"
  content: string
}

// Builds the Groq message list: system prompt, trimmed history, then the new turn.
export function buildChatMessages(
  systemPrompt: string,
  history: StoredAssistantMessage[],
  userMessage: string
): AssistantChatMessage[] {
  return [
    { role: "system", content: systemPrompt },
    ...history
      .filter((item) => item.role === "user" || item.role === "assistant")
      .map((item) => ({ role: item.role, content: item.content })),
    { role: "user", content: userMessage },
  ]
}
