import { beforeEach, describe, expect, it, vi } from "vitest"
import { getAssistantAccess } from "@/lib/assistant/access"
import { buildSystemPrompt } from "@/lib/assistant/context"
import type { ProposalStateItem } from "@/lib/assistant/proposal-state"

type ProjectAccess = Parameters<typeof getAssistantAccess>[0]

const queries = vi.hoisted(() => ({
  getProjectById: vi.fn(),
  getProjectTasks: vi.fn(),
}))

vi.mock("@/db/queries/project", () => ({
  getProjectById: queries.getProjectById,
}))
vi.mock("@/db/queries/task", () => ({
  getProjectTasks: queries.getProjectTasks,
}))

const PROJECT = {
  id: "pj_demo_website",
  workspaceId: "ws_demo_northwind",
  name: "Website Redesign",
  description: "Rebuild the marketing site.",
  members: [
    { user: { id: "usr_demo_dana", name: "Dana Ellis", username: "dana" } },
    { user: { id: "usr_demo_marco", name: "Marco Silva", username: "marco" } },
  ],
}

const TASKS = [
  {
    id: "tsk_demo_wireframes",
    title: "Wireframe the main flows",
    description: "Low fidelity frames.",
    status: "done",
    priority: "high",
    dueDate: new Date("2026-12-01T00:00:00.000Z"),
    positionX: 0,
    positionY: 0,
    updatedAt: new Date("2026-11-20T00:00:00.000Z"),
    assignees: [
      {
        user: {
          id: "usr_demo_priya",
          name: "Priya Nair",
          username: "priya",
          avatar_url: null,
        },
      },
    ],
    blockedBy: [
      {
        id: "dep_1",
        dependsOn: {
          id: "tsk_demo_contract",
          title: "Agree the API contract",
          status: "done",
          dueDate: null,
        },
      },
    ],
  },
]

const USER = { id: "usr_demo_dana", name: "Dana Ellis", username: "dana" }
const OWNER = {
  workspaceId: "ws_demo_northwind",
  role: "owner" as const,
  isProjectMember: true,
}
const MEMBER = {
  workspaceId: "ws_demo_northwind",
  role: "member" as const,
  isProjectMember: true,
}

function promptFor(
  access: ProjectAccess = OWNER,
  recentProposals: ProposalStateItem[] = []
) {
  return buildSystemPrompt(
    PROJECT.id,
    USER,
    "openai/gpt-oss-120b",
    getAssistantAccess(access),
    recentProposals
  )
}

describe("buildSystemPrompt", () => {
  beforeEach(() => {
    queries.getProjectById.mockResolvedValue(PROJECT)
    queries.getProjectTasks.mockResolvedValue(TASKS)
  })

  it("returns null when the project is missing", async () => {
    queries.getProjectById.mockResolvedValue(null)
    expect(await promptFor()).toBeNull()
  })

  it("keeps the assistant domain-independent", async () => {
    const prompt = await promptFor()
    expect(prompt).toContain("Support any kind of project and team")
    expect(prompt).toContain("Never assume a software or technical project")
  })

  it("supports planning for members who have not joined yet", async () => {
    const prompt = await promptFor()
    expect(prompt).toContain("have not joined yet")
    expect(prompt).toContain("never claim that work was assigned")
  })

  it("asks for parallel workstreams and consistent due dates", async () => {
    const prompt = await promptFor()
    expect(prompt).toContain("parallel workstreams")
    expect(prompt).toContain("realistic due date for each task")
  })

  it("keeps replies natural and short", async () => {
    const prompt = await promptFor()
    expect(prompt).toContain("Respond naturally and briefly")
    expect(prompt).toContain("Answer a simple thanks with a short reply")
  })

  it("gives owners and admins the proposal tool rules", async () => {
    const prompt = await promptFor()
    expect(prompt).toContain("propose_board_changes")
    expect(prompt).toContain("Nothing changes until the user explicitly applies")
  })

  it("refuses board changes for members", async () => {
    const prompt = await promptFor(MEMBER)
    expect(prompt).toContain("You cannot propose")
    expect(prompt).not.toContain("You may propose board changes")
  })

  it("injects authoritative proposal state", async () => {
    const prompt = await promptFor(OWNER, [
      {
        summary: "Create 9 tasks",
        status: "applied",
        createdAt: new Date("2026-12-11T10:00:00.000Z"),
      },
      {
        summary: "Old plan",
        status: "rejected",
        createdAt: new Date("2026-12-10T10:00:00.000Z"),
      },
    ])

    expect(prompt).toContain("RECENT PROPOSALS (authoritative)")
    expect(prompt).toContain("Create 9 tasks | status: applied")
    expect(prompt).toContain("dismissed or superseded")
  })

  it("reports no proposals when the thread is empty", async () => {
    const prompt = await promptFor(OWNER, [])
    expect(prompt).toContain("RECENT PROPOSALS (authoritative)")
    expect(prompt).toContain("- none")
  })

  it("lists only the five most recent proposals", async () => {
    const recent = Array.from({ length: 6 }, (_, index) => ({
      summary: `Plan ${index + 1}`,
      status: "pending" as const,
      createdAt: new Date("2026-12-11T10:00:00.000Z"),
    }))
    const prompt = await promptFor(OWNER, recent)

    expect(prompt).toContain("Plan 5")
    expect(prompt).not.toContain("Plan 6")
  })
})
