import { describe, expect, it } from "vitest"
import { getAssistantAccess } from "@/lib/assistant/access"

describe("getAssistantAccess", () => {
  it("lets owners manage proposals", () => {
    expect(
      getAssistantAccess({
        workspaceId: "ws_1",
        role: "owner",
        isProjectMember: true,
      })
    ).toEqual({
      role: "owner",
      isProjectMember: true,
      canView: true,
      canManage: true,
    })
  })

  it("lets admins manage proposals", () => {
    const access = getAssistantAccess({
      workspaceId: "ws_1",
      role: "admin",
      isProjectMember: false,
    })
    expect(access.canManage).toBe(true)
    expect(access.canView).toBe(true)
  })

  it("gives members read-only chat access", () => {
    const access = getAssistantAccess({
      workspaceId: "ws_1",
      role: "member",
      isProjectMember: true,
    })
    expect(access.canManage).toBe(false)
    expect(access.canView).toBe(true)
  })

  it("denies access when the user has no project access", () => {
    const access = getAssistantAccess(null)
    expect(access.role).toBeNull()
    expect(access.canView).toBe(false)
    expect(access.canManage).toBe(false)
  })
})
