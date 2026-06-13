<!--
SYNC IMPACT REPORT
==================
Version change: (uninitialized) → 1.0.0
Type of bump: MAJOR — initial constitution, all sections newly defined

Modified principles: N/A (initial version)

Added sections:
  - Core Principles (7 principles defined)
  - Tech Stack & Constraints
  - Development Workflow
  - Governance

Templates updated:
  ✅ .specify/memory/constitution.md — this file
  ✅ .specify/templates/plan-template.md — Constitution Check gates align with principles
  ✅ .specify/templates/spec-template.md — no structural changes required; principles inform content
  ✅ .specify/templates/tasks-template.md — no structural changes required; phase conventions unchanged

Follow-up TODOs:
  - None. All fields resolved from user input and project context.
-->

# PulseDesk Constitution

## Core Principles

### I. AI-Native Architecture (NON-NEGOTIABLE)

Every feature that surfaces data to users MUST route through the Claude AI agent layer
(Mastra). UI components and API routes are presentation surfaces only — they MUST NOT
contain business logic or wellness reasoning. The Mastra agent is the single decision-making
layer; it owns all context synthesis, tool orchestration, and response generation.

**Rules:**
- All AI calls MUST use `claude-sonnet-4-6` via `@ai-sdk/anthropic` (never raw fetch to
  the Anthropic API).
- Agents MUST be defined with explicit `instructions`, `tools`, and `memory` — no ad-hoc
  prompt construction at the route level.
- No feature may be shipped that bypasses the agent and calls Claude directly from a
  Next.js component or API route.

**Rationale:** The certification demo's central claim is multi-agent orchestration. If any
feature short-circuits the agent layer, the architecture pattern is undermined and the demo
fails its certification purpose.

### II. Context-First Responses (NON-NEGOTIABLE)

Every AI response MUST be grounded in the specific employee's real-time context: their
readiness score, current calendar state, health metrics, and stored profile. Generic
coaching responses (e.g., "drink more water") that do not reference actual data are
constitution violations.

**Rules:**
- The wellness coach agent MUST invoke `get_employee_readiness` as its first tool call in
  every new conversation session.
- System prompts MUST instruct the agent to reference exact numbers from tool results.
- Employee context (`employeeId`) MUST be injected into every agent call as `resourceId`
  and used to scope memory threads (`threadId = "coach-{employeeId}"`).

**Rationale:** Context-awareness is PulseDesk's core product differentiation. A coach that
ignores the employee's data is the exact problem the product claims to solve.

### III. MCP as Integration Contract

All tool capabilities MUST be defined as Mastra `createTool()` definitions with explicit
Zod `inputSchema` and `outputSchema`. These tools MUST be simultaneously: (a) registered on
the Mastra agent for internal use, and (b) exported via `MCPServer` for external MCP client
access.

**Rules:**
- No tool may be implemented as a raw async function outside of `createTool()`.
- The MCP server MUST expose all four wellness tools:
  `get_employee_readiness`, `schedule_wellness_break`,
  `send_wellness_notification`, `get_team_wellness_summary`.
- Tool schemas MUST be fully typed — no `z.any()` or untyped outputs.

**Rationale:** MCP interoperability is a required certification pattern. Dual registration
(agent tool + MCP tool) from a single definition avoids drift and proves the pattern cleanly.

### IV. Streaming by Default

All AI responses MUST stream using Server-Sent Events (SSE). Blocking (non-streaming) AI
calls are prohibited in user-facing routes. The CopilotKit ↔ Mastra bridge MUST use
`agent.stream()` and return `stream.toDataStream()` as the response body.

**Rules:**
- API routes that call the AI agent MUST set `Content-Type: text/event-stream`.
- Time to first token in production (Vercel) MUST be under 5 seconds.
- Vercel function `maxDuration` MUST be set to 60 seconds for all AI routes.
- CopilotKit's `useCopilotChat` hook is the ONLY permitted streaming consumer on the
  frontend — no custom SSE parsers.

**Rationale:** Streaming is a certification requirement for demonstrating production-grade
Claude integration. A non-streaming demo fails to show the real-world pattern.

### V. Demo-First Scope (YAGNI)

Mock/seed data is a first-class citizen of this project. No real external API integrations
(wearable APIs, Google Calendar OAuth, Fitbit SDK) are permitted in the current scope. Every
feature MUST be fully demonstrable using the three seeded employees (Alex, Priya, Sam).

**Rules:**
- All data MUST originate from `src/lib/mock-data/` for this demo phase.
- The three employee profiles MUST cover meaningfully different readiness states to allow
  the demo to show conditional coaching behavior.
- No feature scope may be added beyond the six pillars defined in the PulseDesk proposal
  unless a constitution amendment is approved.
- Scope increases MUST be justified in a Complexity Tracking table in the plan.

**Rationale:** A demo that requires 45 minutes of wearable setup before running is not
demonstrable. Mock data allows instant, repeatable, scenario-controlled demonstrations.

### VI. Privacy by Design

Employee individual health data MUST remain scoped to that employee's memory thread.
Aggregated data surfaced to the HR Intelligence Dashboard MUST be anonymized — no
individual names, IDs, or identifiable attributes may appear in HR views.

**Rules:**
- HR dashboard API routes MUST aggregate data before returning it (no raw employee records).
- Memory threads are keyed by `resourceId = employeeId` and are not accessible
  cross-employee by any agent or route.
- The demo employee selector (Alex / Priya / Sam) MUST clearly communicate that switching
  employees starts a fresh context — no cross-contamination of conversation history.

**Rationale:** PulseDesk's trust model is that employees own their data. A demo that leaks
individual data to the HR view would undermine the product's core promise.

### VII. Vercel-Native Deployment

The entire application MUST be deployable to Vercel with zero Docker containers, no custom
servers, and no sidecar processes. Mastra MUST run as Next.js API route handlers using
`@mastra/deployer-vercel`. The MCP server MUST be accessible via the Mastra API passthrough
route — not as a separate long-running process.

**Rules:**
- `next.config.ts` MUST declare `serverComponentsExternalPackages` for all Mastra
  packages to prevent Webpack bundling of Node.js-native dependencies.
- Mastra memory MUST use `@mastra/libsql` with either `:memory:` (local) or a Turso
  `libsql://` URL (Vercel production) — no other storage backend is permitted.
- All environment variables MUST be documented in `.env.example`. No hardcoded secrets.
- `vercel.json` MUST set `maxDuration: 60` for `/api/copilotkit` and `/api/mastra`.

**Rationale:** Vercel deployment is a hard certification requirement. An app that requires a
custom server or Docker compose defeats the point of the Vercel platform demonstration.

## Tech Stack & Constraints

**Mandatory stack (no substitutions without amendment):**

| Layer | Package | Version |
|---|---|---|
| Framework | `next` | `^15.3.0` |
| Language | TypeScript | `^5.7.0` |
| UI | `tailwindcss` + `shadcn/ui` | `^3.4.0` / latest |
| AI SDK | `@ai-sdk/anthropic` | `^1.2.0` |
| Streaming | `ai` (Vercel AI SDK) | `^4.3.0` |
| Agent layer | `mastra`, `@mastra/core` | `^1.13.0` / `^1.42.0` |
| Memory | `@mastra/memory`, `@mastra/libsql` | `^1.20.3` / `^1.13.0` |
| MCP | `@mastra/mcp` | `^1.10.0` |
| Chat UI | `@copilotkit/react-core`, `@copilotkit/react-ui`, `@copilotkit/runtime` | `^1.60.1` |
| Charts | `recharts` | `^2.15.3` |
| Validation | `zod` | `^3.24.1` |

**Model:** `claude-sonnet-4-6` — used for all three agents (wellness coach, readiness
analyzer, HR intelligence). No other Claude model may be used without amendment.

**Constraints:**
- No database (PostgreSQL, MySQL, MongoDB) — mock data files only for demo scope.
- No authentication system — employee selector dropdown replaces auth.
- No real-time wearable SDK integration in demo scope.
- All components MUST be React Server Components or Client Components as appropriate —
  no `pages/` router, App Router only.

## Development Workflow

**SpecKit workflow** governs all feature development on this project:

1. `/speckit-specify` — Write or update the feature spec in `specs/{feature}/spec.md`.
2. `/speckit-plan` — Generate implementation plan in `specs/{feature}/plan.md`.
3. `/speckit-tasks` — Generate ordered task list in `specs/{feature}/tasks.md`.
4. `/speckit-implement` — Execute tasks from `tasks.md` sequentially.

**Build sequence for PulseDesk (8 steps):**

| Step | What | Est. Time |
|---|---|---|
| 1 | Scaffold: `create-next-app` + shadcn + install all deps | 30 min |
| 2 | `src/lib/types.ts` + all mock data files | 20 min |
| 3 | Wellness API routes (`/api/wellness/*`) | 20 min |
| 4 | Mastra: tools → agents → MCP server → workflow | 45 min |
| 5 | CopilotKit: `/api/copilotkit` route + `/coach` page | 30 min |
| 6 | UI pages: dashboard, activity, challenges, HR | 45 min |
| 7 | Mastra API passthrough + end-to-end smoke test | 20 min |
| 8 | Vercel deploy + env vars | 20 min |

**Constitution Check gates** (evaluated in plan.md for each feature):
- [ ] Does this feature route through the Mastra agent? *(Principle I)*
- [ ] Does the AI response reference employee-specific data? *(Principle II)*
- [ ] Are all tools defined via `createTool()` and registered on the MCP server? *(Principle III)*
- [ ] Does the route stream responses via SSE? *(Principle IV)*
- [ ] Is this feature demonstrable with seeded mock data only? *(Principle V)*
- [ ] Does any HR-facing view expose individual employee data? *(Principle VI — must be NO)*
- [ ] Can this deploy to Vercel with no custom server? *(Principle VII)*

**Quality gates before marking a task complete:**
- TypeScript compiles with zero errors (`tsc --noEmit`).
- `npm run dev` starts without errors.
- The feature is testable with each of the three demo employees.
- No `console.error` output during normal operation.

## Governance

This constitution supersedes all other architectural guidance for PulseDesk. In case of
conflict between the constitution and any other document (README, plan, spec), the
constitution takes precedence.

**Amendment procedure:**
1. Propose the amendment with rationale in a conversation turn beginning with
   "CONSTITUTION AMENDMENT:".
2. Re-run `/speckit-constitution` with the amendment text as the input argument.
3. Version MUST increment according to semantic versioning:
   - MAJOR: Principle removal, redefinition, or incompatible governance change.
   - MINOR: New principle added or section materially expanded.
   - PATCH: Clarification, wording fix, non-semantic refinement.
4. All active `plan.md` and `tasks.md` files MUST be reviewed for compliance after a
   MAJOR or MINOR amendment.

**Compliance review:**
- Every `plan.md` MUST include a Constitution Check section with all seven gates explicitly
  evaluated before Phase 0 research begins.
- Any gate failure MUST be documented in the Complexity Tracking table with justification.
- Unexplained gate failures are blocking — implementation MUST NOT proceed.

**Runtime guidance:** `.claude/skills/` contains all SpecKit skill definitions and is the
authoritative source for command behavior.

---

**Version**: 1.0.0 | **Ratified**: 2026-06-13 | **Last Amended**: 2026-06-13
