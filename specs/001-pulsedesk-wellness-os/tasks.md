---
description: "Task list for PulseDesk Corporate Wellness OS"
---

# Tasks: PulseDesk Corporate Wellness OS

**Input**: Design documents from `specs/001-pulsedesk-wellness-os/`

**Prerequisites**: plan.md ✅ | spec.md ✅ | research.md ✅ | data-model.md ✅

**Tests**: No automated test suite in demo scope. End-to-end validation via quickstart.md.

**Organization**: Tasks grouped by user story for independent implementation and testing.

## Format: `[ID] [P?] [Story?] Description`

- **[P]**: Can run in parallel (different files, no shared dependencies)
- **[Story]**: Which user story this task belongs to (US1–US5)
- Exact file paths included in every task description

## Path Conventions

- All source under `src/` at repository root
- API routes: `src/app/api/`
- Pages: `src/app/(dashboard)/`
- Components: `src/components/`
- Mastra layer: `src/mastra/`
- Mock data: `src/lib/mock-data/`
- Hooks: `src/hooks/`

---

## Phase 1: Setup

**Purpose**: Bootstrap the Next.js project and install all dependencies so every subsequent
task has a working foundation.

- [ ] T001 Scaffold Next.js 15 project: `npx create-next-app@latest . --typescript --tailwind --app --src-dir --import-alias "@/*"` in repo root
- [ ] T002 [P] Install AI and agent packages: `npm install mastra @mastra/core @mastra/memory @mastra/mcp @mastra/libsql @ai-sdk/anthropic ai`
- [ ] T003 [P] Install CopilotKit packages: `npm install @copilotkit/react-core @copilotkit/react-ui @copilotkit/runtime`
- [ ] T004 [P] Install UI and utility packages: `npm install recharts date-fns zod swr lucide-react class-variance-authority clsx tailwind-merge`
- [ ] T005 [P] Init shadcn/ui with Slate theme: `npx shadcn@latest init` then add card, button, badge, progress, tabs, dialog, avatar, select, tooltip components
- [ ] T006 Configure `next.config.ts` with `serverComponentsExternalPackages: ["mastra", "@mastra/core", "@mastra/mcp", "@mastra/memory", "@mastra/libsql"]` and `webpack` externals for `better-sqlite3`
- [ ] T007 [P] Create `.env.local` with `ANTHROPIC_API_KEY`, `MASTRA_DB_URL=":memory:"`, and `NEXT_PUBLIC_COPILOTKIT_RUNTIME_URL=/api/copilotkit`; create `.env.example` with the same keys (values redacted)
- [ ] T008 [P] Create `vercel.json` setting `maxDuration: 60` for `src/app/api/copilotkit/route.ts` and `src/app/api/mastra/[...path]/route.ts`
- [ ] T009 [P] Add PulseDesk dark green CSS custom properties to `src/app/globals.css` (bg `#09100B`, green `#4ECB71`, surface `#1B2B1E`, text `#E8F2E9`)
- [ ] T010 [P] Add `"mastra:dev": "mastra dev"` script to `package.json` scripts

**Checkpoint**: `npm run dev` starts without errors on localhost:3000.

---

## Phase 2: Foundational

**Purpose**: Shared data layer and Mastra tool infrastructure that ALL user stories depend on.

⚠️ **CRITICAL**: No user story implementation can begin until this phase is complete.

- [ ] T011 Define all shared TypeScript types in `src/lib/types.ts`: `Employee`, `HealthMetrics`, `ReadinessScore`, `ReadinessMode`, `CalendarEvent`, `CalendarGap`, `ActivityMetrics`, `MoodLevel`, `TeamChallenge`, `ChallengeParticipant`, `RewardCatalogueItem`, `DepartmentWellnessAggregate`, `BurnoutRiskLevel`, `ROISummary`, `ROILineItem`, `WellnessNotification`, `NotificationChannel`, `NotificationType` (types from data-model.md)
- [ ] T012 [P] Create seeded employee data in `src/lib/mock-data/employees.ts`: emp_001 Alex Chen (Engineering, readiness ~82), emp_002 Priya Nair (Marketing, readiness ~61), emp_003 Sam Okafor (HR, readiness ~38)
- [ ] T013 [P] Create seeded health metrics in `src/lib/mock-data/health-metrics.ts`: 30 days of sleep, HRV, steps per employee with values that produce Push/Cruise/Protect scores respectively
- [ ] T014 [P] Create seeded calendar events in `src/lib/mock-data/calendar-events.ts`: today's meetings per employee using `new Date()` arithmetic; Alex has 2 morning meetings with a noon gap; Priya has back-to-back all morning; Sam has one early meeting then free
- [ ] T015 [P] Create seeded team challenges in `src/lib/mock-data/team-challenges.ts`: "Engineering vs Marketing Step Sprint" (dept race) and "Company Hydration Month" (company-wide) with leaderboard data
- [ ] T016 [P] Create seeded HR analytics in `src/lib/mock-data/hr-analytics.ts`: dept aggregates for Engineering (low risk), Marketing (medium risk), HR (high risk, 3-week decline streak); ROI summary with line items
- [ ] T017 Implement pure readiness calculator in `src/lib/readiness-calculator.ts`: accepts `HealthMetrics` + `CalendarEvent[]`, returns `ReadinessScore` using formula: `score = (sleepScore×0.40) + (hrvScore×0.35) + (calendarLoadScore×0.25)`; tie at 50 → Protect; step targets: Push×1.0, Cruise×0.85, Protect×0.65
- [ ] T018 [P] Implement calendar gap finder in `src/lib/calendar-gap-finder.ts`: accepts `CalendarEvent[]`, returns `CalendarGap[]` for free slots ≥ 15 min; suggest activity by duration (≤20 min → hydration break, 20–30 min → walk + stretch, >30 min → outdoor walk); return empty array when no gaps
- [ ] T019 Create Mastra tool `get_employee_readiness` in `src/mastra/tools/get-employee-readiness.ts` using `createTool()` with Zod inputSchema `{ employeeId: z.string(), date: z.string().optional() }` and outputSchema matching `ReadinessScore`; execute calls `readiness-calculator.ts` with mock data
- [ ] T020 [P] Create Mastra tool `schedule_wellness_break` in `src/mastra/tools/schedule-wellness-break.ts`: inputSchema `{ employeeId: z.string(), startTime: z.string(), durationMinutes: z.number(), activity: z.string() }`; execute simulates scheduling by returning a `CalendarEvent` with `isBlocked: true` and logs to console
- [ ] T021 [P] Create Mastra tool `send_wellness_notification` in `src/mastra/tools/send-wellness-notification.ts`: inputSchema `{ employeeId: z.string(), type: z.string(), message: z.string(), channel: z.string() }`; execute returns a `WellnessNotification` with `deliveryStatus: "simulated"` and logs the message
- [ ] T022 [P] Create Mastra tool `get_team_wellness_summary` in `src/mastra/tools/get-team-wellness-summary.ts`: inputSchema `{ department: z.string().optional() }`; outputSchema array of `DepartmentWellnessAggregate`; execute returns mock HR analytics data
- [ ] T023 Create Mastra singleton in `src/mastra/index.ts`: import and register all three agents, the MCP server, and the daily-briefing workflow; export `mastra` instance (created after agents are defined in later tasks — use lazy import pattern or index.ts is updated in US1 phase)

**Checkpoint**: TypeScript compiles (`tsc --noEmit`) with no errors on mock data and types.

---

## Phase 3: User Story 1 — AI Wellness Coach Conversation (Priority: P1) 🎯 MVP

**Goal**: A streaming, memory-enabled AI wellness coach that retrieves real employee data
via tools and delivers personalised coaching responses through a CopilotKit chat panel.

**Independent Test**: Open `/coach` for Alex Chen, type "How am I doing today?" — receive
a streaming response citing Alex's actual readiness score (≈82, Push mode). Switch to Sam
Okafor, ask the same question — receive a different response citing Sam's score (≈38,
Protect mode). Verify tool call payloads visible in Network → EventStream tab.

### Implementation for User Story 1

- [ ] T024 [US1] Define wellness coach agent in `src/mastra/agents/wellness-coach.agent.ts`: `name: "wellnessCoach"`, model `anthropic("claude-sonnet-4-6")`, instructions persona (Alex the coach, call `get_employee_readiness` first, reference exact numbers, proactively schedule break if score < 60), all 4 tools registered, Mastra Memory with LibSQL storage using `MASTRA_DB_URL` env var
- [ ] T025 [P] [US1] Define readiness analyzer agent in `src/mastra/agents/readiness-analyzer.agent.ts`: `name: "readinessAnalyzer"`, model `anthropic("claude-sonnet-4-6")`, instructions to compute and explain readiness, `get_employee_readiness` tool only
- [ ] T026 [P] [US1] Define HR intelligence agent in `src/mastra/agents/hr-intelligence.agent.ts`: `name: "hrIntelligence"`, model `anthropic("claude-sonnet-4-6")`, instructions to analyse team wellness trends, `get_team_wellness_summary` tool only
- [ ] T027 [US1] Create MCP server in `src/mastra/mcp/wellness-mcp-server.ts`: `new MCPServer({ name: "PulseDesk Wellness Server", version: "1.0.0", tools: { get_employee_readiness, schedule_wellness_break, send_wellness_notification, get_team_wellness_summary } })`
- [ ] T028 [US1] Create daily briefing workflow in `src/mastra/workflows/daily-briefing.workflow.ts`: three sequential steps — Step 1 calls readinessAnalyzer agent, Step 2 calls wellnessCoach agent with readiness context, Step 3 calls `send_wellness_notification` tool; triggerSchema `{ employeeId: z.string() }`
- [ ] T029 [US1] Update `src/mastra/index.ts`: register `wellnessCoachAgent`, `readinessAnalyzerAgent`, `hrIntelligenceAgent`, `wellnessMCPServer`, and `dailyBriefingWorkflow` on the Mastra instance
- [ ] T030 [US1] Implement `/api/copilotkit` streaming route in `src/app/api/copilotkit/route.ts`: POST handler extracts `employeeId` from request body (default `"emp_001"`), calls `mastra.getAgent("wellnessCoach").stream(messages, { resourceId: employeeId, threadId: \`coach-\${employeeId}\` })`, returns `new Response(stream.toDataStream(), { headers: { "Content-Type": "text/event-stream" } })`
- [ ] T031 [P] [US1] Build `CopilotKitChatPanel` component in `src/components/coach/copilotkit-chat-panel.tsx`: wrap `useCopilotChat` hook pointing to the runtime URL; render message list with streaming support and markdown; include input field; show tool-call indicators while agent is thinking
- [ ] T032 [P] [US1] Build `ContextSummarySidebar` component in `src/components/coach/context-summary-sidebar.tsx`: displays current employee's name, readiness score badge (colour-coded Push/Cruise/Protect), today's calendar summary, and a label "What your coach knows about you today"
- [ ] T033 [US1] Build `/coach` page in `src/app/(dashboard)/coach/page.tsx`: two-column layout — `ContextSummarySidebar` (left 1/3) + `CopilotKitChatPanel` (right 2/3); page title "AI Wellness Coach"
- [ ] T034 [US1] Implement dashboard shell in `src/app/(dashboard)/layout.tsx`: wrap children in `<CopilotKit runtimeUrl="/api/copilotkit">`; include `Sidebar` (nav links to all 5 pages), `Topbar` with `EmployeeSelector` dropdown; apply dark green theme

**Checkpoint**: `/coach` page loads, chat streams a response citing the selected employee's
readiness score, tool call events visible in Network tab, switching employees changes the
coaching response.

---

## Phase 4: User Story 2 — Daily Readiness Dashboard (Priority: P2)

**Goal**: A dashboard showing the employee's readiness score, Push/Cruise/Protect mode,
calendar gaps, and suggested breaks — all from seeded data, no AI interaction required.

**Independent Test**: Load `/dashboard` for Priya Nair — see readiness score ~61, mode
"Cruise", recommended step target ~6800. Verify at least one calendar gap is shown with
a break suggestion. Switch to Sam — see score ~38, mode "Protect".

### Implementation for User Story 2

- [ ] T035 [US2] Implement `GET /api/wellness/readiness` in `src/app/api/wellness/readiness/route.ts`: read `employeeId` from query params, call `readiness-calculator.ts` with mock health metrics and calendar events, return `ReadinessScore` JSON
- [ ] T036 [P] [US2] Create `useReadiness` hook in `src/hooks/use-readiness.ts`: SWR fetch from `/api/wellness/readiness?employeeId={id}`, re-fetches when `employeeId` changes
- [ ] T037 [P] [US2] Build `ReadinessScoreCard` in `src/components/dashboard/readiness-score-card.tsx`: circular progress ring (0–100), large score number, Push/Cruise/Protect badge with colour (green/amber/coral), component breakdown bars (sleep, HRV, calendar load), recommended step target
- [ ] T038 [P] [US2] Build `CalendarGapsPanel` in `src/components/dashboard/calendar-gaps-panel.tsx`: renders `CalendarGap[]` as time-slot cards; shows "No suitable gaps today" when array is empty (edge case from spec)
- [ ] T039 [P] [US2] Build `BreakSuggestionCard` in `src/components/dashboard/break-suggestion-card.tsx`: time, duration, suggested activity, "Add to Calendar" button (calls `schedule_wellness_break` tool simulation via `/api/mastra`)
- [ ] T040 [US2] Build `/dashboard` page in `src/app/(dashboard)/dashboard/page.tsx`: top row `ReadinessScoreCard` + `CalendarGapsPanel`; below `BreakSuggestionCard` list; "Trigger Morning Briefing" button that POSTs to workflow trigger endpoint with current `employeeId`
- [ ] T041 [US2] Add root redirect in `src/app/page.tsx`: `redirect("/dashboard")`

**Checkpoint**: `/dashboard` renders for all three employees with different scores and calendar
gaps; "Trigger Morning Briefing" button fires without error.

---

## Phase 5: User Story 3 — Activity & Health Tracking (Priority: P3)

**Goal**: Activity metrics page showing adaptive step goal, hydration, screen breaks, and
mood check-in — with step target visibly reduced for low-readiness employees.

**Independent Test**: Load `/activity` for Sam (Protect mode) — step target shows lower
than baseline (≈4875 vs 7500 baseline). Tap mood check-in, select level 4 — mood updates
immediately in the UI.

### Implementation for User Story 3

- [ ] T042 [US3] Implement `GET /api/wellness/activity` and `POST /api/wellness/activity/mood` in `src/app/api/wellness/activity/route.ts`: GET returns `ActivityMetrics` for `employeeId`; POST accepts `{ employeeId, mood: 1-5 }`, updates in-memory mood state, returns updated metrics
- [ ] T043 [P] [US3] Create `useActivity` hook in `src/hooks/use-activity.ts`: SWR fetch from `/api/wellness/activity?employeeId={id}`; expose `logMood(level)` mutation function
- [ ] T044 [P] [US3] Build `ActivityMetricsGrid` in `src/components/activity/activity-metrics-grid.tsx`: four metric cards — Steps (progress bar, target, adjustment indicator if reduced), Hydration (glasses/8), Screen Time (minutes, break-overdue alert if > 90 min), Mood (current value or "Not logged")
- [ ] T045 [P] [US3] Build `ActivityChart` in `src/components/activity/activity-chart.tsx`: Recharts `LineChart` showing 7-day step trend for current employee, with reference line at step target
- [ ] T046 [P] [US3] Build `MoodCheckIn` in `src/components/activity/mood-check-in.tsx`: 5-button row (😞😐🙂😊😁), highlights selected mood, calls `logMood()` on tap, shows confirmation toast on success
- [ ] T047 [US3] Build `/activity` page in `src/app/(dashboard)/activity/page.tsx`: `ActivityMetricsGrid` top section; `ActivityChart` weekly trend; `MoodCheckIn` at bottom; page title "Activity & Health"

**Checkpoint**: `/activity` shows Sam's step target as ≈4875 (Protect: 7500 × 0.65); mood
check-in updates immediately; screen-break alert shows for overdue status.

---

## Phase 6: User Story 4 — Team Challenges & Leaderboard (Priority: P4)

**Goal**: Challenges page showing active team competitions with ranked leaderboard and a
rewards catalogue that shows which rewards are redeemable at the employee's point balance.

**Independent Test**: Load `/challenges` — two active challenges visible with leaderboards.
Verify that a reward costing more points than the current employee's balance shows as
locked with the point gap displayed.

### Implementation for User Story 4

- [ ] T048 [US4] Implement `GET /api/wellness/team-challenges` in `src/app/api/wellness/team-challenges/route.ts`: returns `TeamChallenge[]` from mock data, includes employee's current point balance derived from seeded data
- [ ] T049 [P] [US4] Build `ChallengeCard` in `src/components/challenges/challenge-card.tsx`: challenge title, type badge, date range, participation rate progress bar, "View Leaderboard" expand toggle
- [ ] T050 [P] [US4] Build `LeaderboardTable` in `src/components/challenges/leaderboard-table.tsx`: ranked rows with department name, score, rank badge (gold/silver/bronze for top 3); highlights current employee's department
- [ ] T051 [P] [US4] Build `RewardsCatalogue` in `src/components/challenges/rewards-catalogue.tsx`: grid of `RewardCatalogueItem` cards; redeemable items shown in full colour with "Redeem" button; locked items greyed with point gap label (e.g. "1,500 more pts needed")
- [ ] T052 [US4] Build `/challenges` page in `src/app/(dashboard)/challenges/page.tsx`: employee point balance banner at top; `ChallengeCard` list with embedded `LeaderboardTable`; `RewardsCatalogue` section below; page title "Team Challenges"

**Checkpoint**: Two challenges render with leaderboards; "Shopping Voucher" (3500 pts) shows
as locked for Sam if his balance is seeded below 3500; top-ranked department highlighted.

---

## Phase 7: User Story 5 — HR Intelligence Dashboard (Priority: P5)

**Goal**: HR analytics page showing anonymised department-level wellness data, burnout risk
heatmap, attrition warnings, and ROI summary — with zero individual identifiers visible.

**Independent Test**: Load `/hr-intelligence` — verify no employee names appear anywhere
on the page. HR dept shows as "high" burnout risk. ROI summary shows net multiplier ≥ 7×
labelled as "estimated".

### Implementation for User Story 5

- [ ] T053 [US5] Implement `GET /api/wellness/hr-analytics` in `src/app/api/wellness/hr-analytics/route.ts`: returns `DepartmentWellnessAggregate[]` and `ROISummary` from mock data; validate that no individual `Employee` fields are included in the response
- [ ] T054 [P] [US5] Build `BurnoutHeatmap` in `src/components/hr/burnout-heatmap.tsx`: grid of department tiles coloured by `BurnoutRiskLevel` (low=green, medium=amber, high=coral, critical=red); shows engagement rate % and decline streak weeks; no employee names
- [ ] T055 [P] [US5] Build `DeptWellnessChart` in `src/components/hr/dept-wellness-chart.tsx`: Recharts `BarChart` showing avg readiness score and engagement rate per department for past 4 weeks
- [ ] T056 [P] [US5] Build `ROISummary` in `src/components/hr/roi-summary.tsx`: line-item table (saving source, assumption, estimated saving); total row with net multiplier; prominent disclaimer: "These are estimates based on industry benchmarks — not audited financial data"
- [ ] T057 [P] [US5] Build `AttritionWarning` in `src/components/hr/attrition-warning.tsx`: banner shown only when `weeksDeclineStreak ≥ 4`; lists at-risk departments with no individual names; "6–8 weeks early warning" label
- [ ] T058 [US5] Build `/hr-intelligence` page in `src/app/(dashboard)/hr-intelligence/page.tsx`: `BurnoutHeatmap` full-width; two-column `DeptWellnessChart` + `AttritionWarning`; `ROISummary` at bottom; page title "HR Intelligence"

**Checkpoint**: Page renders with three departments coloured correctly; HR dept shows high
risk; ROI multiplier ≥ 7× visible; inspector confirms no `employeeId` in API response.

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Mastra API passthrough, Vercel deployment, and end-to-end smoke testing.

- [ ] T059 Implement Mastra API passthrough in `src/app/api/mastra/[...path]/route.ts`: import `mastra` from `src/mastra/index.ts`, export `{ GET, POST }` from `createNextHandler(mastra)` (from `@mastra/deployer-vercel`)
- [ ] T060 [P] Build `Sidebar` component in `src/components/layout/sidebar.tsx`: nav links to `/dashboard`, `/activity`, `/challenges`, `/coach`, `/hr-intelligence` with icons and active-state highlighting; PulseDesk logo at top
- [ ] T061 [P] Build `Topbar` component with `EmployeeSelector` in `src/components/layout/topbar.tsx` and `src/components/layout/employee-selector.tsx`: dropdown showing 3 employees by name + dept; updates `useEmployeeContext` global state on change
- [ ] T062 [P] Implement `useEmployeeContext` hook in `src/hooks/use-employee-context.ts`: React context providing `selectedEmployee`, `setEmployee`; default to `emp_001`; used by all API hooks and the copilotkit route
- [ ] T063 [P] Run `npx tsc --noEmit` and fix any TypeScript errors before deployment
- [ ] T064 Deploy to Vercel: set env vars `ANTHROPIC_API_KEY`, `MASTRA_DB_URL` (Turso libsql:// URL), `TURSO_AUTH_TOKEN` in Vercel project settings; run `vercel --prod`
- [ ] T065 Smoke test production URL: load all 6 sections for all 3 employees; verify coach streams a response citing the employee's name and readiness score; verify HR page shows no individual data
- [ ] T066 [P] Verify MCP tools accessible: `GET {VERCEL_URL}/api/mastra` returns Mastra API listing; confirm `wellness-mcp-server` tools appear in the response

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Requires Phase 1 completion — BLOCKS all user stories
- **US1 / Phase 3**: Requires Phase 2 — this phase is MVP; complete before others
- **US2 / Phase 4**: Requires Phase 2 — can start in parallel with US1 after Phase 2
- **US3 / Phase 5**: Requires Phase 2 — independent of US1 and US2
- **US4 / Phase 6**: Requires Phase 2 — independent
- **US5 / Phase 7**: Requires Phase 2 — independent
- **Polish (Phase 8)**: Requires all user story phases to be complete

### User Story Dependencies

- **US1 (P1)**: No dependencies on other stories — start first after Foundational
- **US2 (P2)**: No dependency on US1 — can start in parallel
- **US3 (P3)**: No dependency on US1/US2
- **US4 (P4)**: No dependency on US1/US2/US3
- **US5 (P5)**: No dependency on other stories

### Within Each User Story

- Tool / agent definitions → index.ts registration → API route → component → page
- Hooks after API routes (hooks depend on route being defined)
- Parallel [P] tasks within a story can start together

### Parallel Opportunities

All [P]-marked tasks can run simultaneously if working solo (context switching) or in
parallel with a team.

```bash
# Phase 2 — launch all mock data tasks together:
T012 employees.ts  |  T013 health-metrics.ts  |  T014 calendar-events.ts
T015 team-challenges.ts  |  T016 hr-analytics.ts

# Phase 3 — after T024 (coach agent):
T025 readiness-analyzer.agent.ts  |  T026 hr-intelligence.agent.ts
T031 CopilotKitChatPanel  |  T032 ContextSummarySidebar

# Phase 4 — after T035 (readiness route):
T036 useReadiness  |  T037 ReadinessScoreCard  |  T038 CalendarGapsPanel  |  T039 BreakSuggestionCard
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (types + mock data + tools)
3. Complete Phase 3: US1 (agents + MCP server + /api/copilotkit + /coach page + shell layout)
4. **STOP and VALIDATE**: open `/coach`, type "How am I doing today?", verify streaming response with tool call
5. Demo the core certification pattern — tool use, streaming, memory, MCP

### Incremental Delivery

1. Setup + Foundational → scaffold ready
2. US1 complete → MVP demo: streaming AI coach (Principles I–IV proven)
3. US2 complete → readiness dashboard; MCP workflow trigger button (Principle III proven)
4. US3 complete → activity tracker; mood log mutation
5. US4 complete → challenges + rewards
6. US5 complete → HR analytics; full 6-page demo
7. Polish complete → Vercel deploy; certification-ready

### Solo Developer Order

With a single developer, recommended sequence by task ID:

```
T001–T010 → T011–T023 → T024 → T025,T026 → T027 → T028 → T029 → T030 →
T031 → T032,T033,T034 → [VALIDATE US1] →
T035 → T036,T037,T038,T039 → T040,T041 → [VALIDATE US2] →
T042 → T043,T044,T045,T046 → T047 → [VALIDATE US3] →
T048 → T049,T050,T051 → T052 → [VALIDATE US4] →
T053 → T054,T055,T056,T057 → T058 → [VALIDATE US5] →
T059,T060,T061,T062,T063 → T064 → T065,T066
```

---

## Notes

- [P] tasks = different files, no shared incomplete dependencies
- [USn] label maps each task to its user story for traceability
- Each user story is independently completable and testable before the next
- `tsc --noEmit` MUST pass before Vercel deployment (T063)
- Commit after each phase checkpoint at minimum
- Never import Mastra agents/tools directly in React components — always via API routes
- The `useEmployeeContext` hook (T062) is consumed by all SWR hooks and the `/api/copilotkit` body — build it before any hook that needs employee ID
