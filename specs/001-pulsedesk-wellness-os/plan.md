# Implementation Plan: PulseDesk Corporate Wellness OS

**Branch**: `001-pulsedesk-wellness-os` | **Date**: 2026-06-13 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/001-pulsedesk-wellness-os/spec.md`

## Summary

PulseDesk is a Corporate Wellness OS demo that connects employee health data with calendar
context to deliver personalised AI coaching and HR analytics. The primary technical
requirement is a multi-agent architecture where a Claude AI wellness coach orchestrates
four MCP-compatible tools (readiness scoring, break scheduling, notification dispatch, team
summary) — with all responses streamed via SSE and conversation memory scoped per employee.
All six platform pillars (calendar-aware dashboard, activity tracker, team challenges, AI
coach, HR intelligence, notifications) are driven from pre-seeded mock data and deployed
as a single Next.js application on Vercel.

## Technical Context

**Language/Version**: TypeScript 5.7+ (strict mode)

**Primary Dependencies**:
- `next` 15.3 (App Router, Server Components)
- `mastra` + `@mastra/core` 1.13/1.42 — agent orchestration, tool registry, workflow engine
- `@mastra/mcp` 1.10 — MCPServer for tool exposure
- `@mastra/memory` + `@mastra/libsql` — per-employee conversation memory (LibSQL/Turso)
- `@ai-sdk/anthropic` 1.2 + `ai` 4.3 (Vercel AI SDK) — Claude claude-sonnet-4-6 streaming
- `@copilotkit/react-core` + `@copilotkit/react-ui` + `@copilotkit/runtime` 1.60 — chat UI
- `tailwindcss` 3.4 + `shadcn/ui` — component library
- `recharts` 2.15 — analytics charts
- `zod` 3.24 — schema validation on all tool inputs/outputs

**Storage**:
- Mock data files in `src/lib/mock-data/` (no database for demo)
- Mastra memory: `@mastra/libsql` with `:memory:` URL locally, Turso `libsql://` on Vercel

**Testing**: TypeScript compiler (`tsc --noEmit`) + manual end-to-end testing with
all three demo employees. No automated test suite in demo scope.

**Target Platform**: Vercel (serverless functions, Edge-compatible API routes)

**Project Type**: Full-stack web application (Next.js App Router)

**Performance Goals**:
- Time to first streaming token: < 5 seconds (from message send to first character rendered)
- Dashboard initial load: < 2 seconds
- Vercel function cold start: acceptable for demo (warm instances used during live demo)

**Constraints**:
- All AI routes MUST set `maxDuration: 60` in `vercel.json`
- No Docker, no custom server, no long-running processes
- `serverComponentsExternalPackages` MUST include all Mastra packages in `next.config.ts`
- No real wearable APIs or calendar OAuth — mock data only
- Turso free tier sufficient for demo memory persistence

**Scale/Scope**: 3 demo employees, 6 UI sections, 4 MCP tools, 3 Mastra agents,
1 multi-agent workflow, 1 Vercel deployment.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Gate | Principle | Status |
|---|---|---|
| Feature routes through Mastra agent (not raw Claude API) | I. AI-Native Architecture | ✅ |
| AI response references employee-specific data from tools | II. Context-First Responses | ✅ |
| All tools defined via `createTool()` and registered on MCPServer | III. MCP as Integration Contract | ✅ |
| Route streams via SSE (`agent.stream()` → `toDataStream()`) | IV. Streaming by Default | ✅ |
| Feature demonstrable with seeded mock data only | V. Demo-First Scope | ✅ |
| HR-facing views expose only anonymized aggregates | VI. Privacy by Design | ✅ |
| Deployable to Vercel with no custom server or Docker | VII. Vercel-Native Deployment | ✅ |

All gates pass. No complexity justification required.

## Project Structure

### Documentation (this feature)

```text
specs/001-pulsedesk-wellness-os/
├── plan.md              # This file
├── research.md          # Phase 0 — dependency decisions and patterns
├── data-model.md        # Phase 1 — entity definitions
├── quickstart.md        # Phase 1 — end-to-end validation guide
├── contracts/
│   ├── mcp-tools.md     # MCP tool schemas (4 tools)
│   ├── api-routes.md    # Next.js API route contracts
│   └── agent-config.md  # Agent system prompts + tool bindings
└── tasks.md             # Phase 2 output (created by /speckit-tasks)
```

### Source Code (repository root)

```text
src/
├── app/                              # Next.js App Router
│   ├── layout.tsx                    # Root layout
│   ├── globals.css
│   ├── (dashboard)/                  # Route group — all app pages
│   │   ├── layout.tsx                # Dashboard shell + CopilotKit provider
│   │   ├── dashboard/page.tsx        # Pillar 1+2: Readiness + Calendar
│   │   ├── activity/page.tsx         # Pillar 3: Activity tracker
│   │   ├── challenges/page.tsx       # Pillar 4: Team challenges
│   │   ├── coach/page.tsx            # Pillar 5: AI Wellness Coach
│   │   └── hr-intelligence/page.tsx  # Pillar 6: HR Dashboard
│   └── api/
│       ├── copilotkit/route.ts       # AI coach streaming endpoint
│       ├── mastra/[...path]/route.ts # Mastra API passthrough
│       └── wellness/
│           ├── readiness/route.ts
│           ├── activity/route.ts
│           ├── team-challenges/route.ts
│           └── hr-analytics/route.ts
├── mastra/
│   ├── index.ts                      # Mastra singleton
│   ├── agents/
│   │   ├── wellness-coach.agent.ts   # PRIMARY: Claude + 4 tools + memory
│   │   ├── readiness-analyzer.agent.ts
│   │   └── hr-intelligence.agent.ts
│   ├── tools/
│   │   ├── get-employee-readiness.ts
│   │   ├── schedule-wellness-break.ts
│   │   ├── send-wellness-notification.ts
│   │   └── get-team-wellness-summary.ts
│   ├── mcp/
│   │   └── wellness-mcp-server.ts    # MCPServer wrapping all 4 tools
│   └── workflows/
│       └── daily-briefing.workflow.ts # 3-agent pipeline
├── lib/
│   ├── types.ts                      # All shared TypeScript types
│   ├── readiness-calculator.ts       # Pure fn: metrics → 0-100 score
│   ├── calendar-gap-finder.ts        # Pure fn: events[] → gaps[]
│   └── mock-data/
│       ├── employees.ts              # 3 seeded employees
│       ├── health-metrics.ts         # 30 days steps/sleep/HRV
│       ├── calendar-events.ts        # Today's meetings per employee
│       ├── team-challenges.ts        # Active challenges + leaderboard
│       └── hr-analytics.ts           # Dept aggregates
├── components/
│   ├── ui/                           # shadcn/ui primitives
│   ├── layout/                       # Sidebar, Topbar, EmployeeSelector
│   ├── dashboard/                    # ReadinessCard, CalendarGapsPanel
│   ├── activity/                     # ActivityMetricsGrid, ActivityChart
│   ├── challenges/                   # LeaderboardTable, ChallengeCard
│   ├── coach/                        # CopilotKitChatPanel, ContextSidebar
│   └── hr/                           # BurnoutHeatmap, DeptChart, ROISummary
└── hooks/
    ├── use-employee-context.ts        # Global employee switcher state
    ├── use-readiness.ts
    └── use-activity.ts

vercel.json
next.config.ts
.env.local / .env.example
```

**Structure Decision**: Next.js App Router with a `(dashboard)` route group wraps all
employee-facing and HR pages in a shared shell that includes the CopilotKit provider.
The Mastra layer is isolated under `src/mastra/` and accessed only via API routes —
never imported directly by React components, maintaining clean separation.

## Complexity Tracking

*No constitution violations — all gates pass. This section intentionally empty.*
