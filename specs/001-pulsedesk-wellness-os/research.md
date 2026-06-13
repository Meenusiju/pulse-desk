# Research: PulseDesk Corporate Wellness OS

**Phase 0 — Dependency Decisions & Architectural Patterns**
**Date**: 2026-06-13

---

## Decision 1: AI Agent Framework — Mastra vs LangChain vs raw SDK

**Decision**: Mastra (`mastra` + `@mastra/core`)

**Rationale**:
- TypeScript-native — no Python bridge, no Docker sidecar, deploys cleanly to Vercel
- First-class MCP support via `@mastra/mcp` — `MCPServer` class wraps any `createTool()`
  definition; same tool registration is used by both agent (internal) and external clients
- Built-in memory (`@mastra/memory`) with pluggable storage; `@mastra/libsql` works with
  Turso free tier for Vercel persistence
- Workflow primitives (`createWorkflow`, `createStep`) enable the multi-agent chaining
  pattern (readiness analyzer → wellness coach → notification) required for certification
- Mastra dev server at port 4111 provides a built-in playground for MCP tool testing — no
  additional tooling required for demo verification

**Alternatives considered**:
- LangChain/LangGraph — Python-first, requires a separate service for Next.js integration;
  MCP support is less native; heavier dependency footprint
- Vercel AI SDK alone (`ai` package) — no built-in agent orchestration, MCP, or memory;
  would require building all of these from scratch, defeating the demo's purpose
- Raw Anthropic SDK — bypasses the agent layer entirely, violating Principle I

---

## Decision 2: Chat UI — CopilotKit vs custom vs Vercel AI Chat

**Decision**: CopilotKit (`@copilotkit/react-core`, `@copilotkit/react-ui`, `@copilotkit/runtime`)

**Rationale**:
- Production-quality chat UI out of the box (floating panel, sidebar, full-page modes)
- Handles SSE stream rendering, markdown formatting, and message history display without
  custom implementation
- Loosely coupled to the AI backend — points to `/api/copilotkit` route, which proxies
  through Mastra's `agent.stream()`; UI and intelligence layers are independently changeable
- `CopilotKit` React context provider can wrap the entire dashboard layout, making the
  chat assistant available on all pages — a strong demo talking point

**Alternatives considered**:
- Vercel AI SDK `useChat` hook + custom UI — would work but requires building all UI
  elements (message list, input, streaming indicator) from scratch, consuming demo build time
- Custom WebSocket — over-engineered for Vercel serverless; SSE is sufficient and simpler

---

## Decision 3: Streaming Pattern — CopilotKit Runtime Adapter vs Direct Stream

**Decision**: Direct Mastra stream proxied through a minimal CopilotKit-compatible route

**Rationale**:
- `agent.stream(messages, { resourceId, threadId })` from Mastra returns a stream with
  `.toDataStream()` method compatible with the Vercel AI SDK streaming format
- CopilotKit's frontend hooks (`useCopilotChat`) consume the Vercel AI SDK data stream
  format natively when the endpoint is registered as `runtimeUrl`
- This approach gives full control over context injection (employee ID, profile data) at
  the route level before passing to the agent — cleaner than CopilotKit's service adapter
  abstraction
- Tool calls and their results are visible in the stream as delta events — directly
  observable in browser DevTools, which is a certification demo requirement

**Pattern**:
```
POST /api/copilotkit
  → extract employeeId from request body
  → mastra.getAgent("wellnessCoach").stream(messages, { resourceId: employeeId, threadId: `coach-${employeeId}` })
  → return new Response(stream.toDataStream(), { headers: { "Content-Type": "text/event-stream" }})
```

---

## Decision 4: Memory Backend — LibSQL vs Upstash vs In-memory

**Decision**: `@mastra/libsql` with `:memory:` URL locally, Turso `libsql://` URL on Vercel

**Rationale**:
- `:memory:` SQLite is sufficient for local development — memory persists within a Node.js
  process lifetime, which covers a full local demo session
- Turso provides a free tier `libsql://` URL that persists memory across Vercel cold starts
  and deploys — essential for the certification demo's memory verification scenario
  (switching employees shows different histories)
- `@mastra/libsql` is the standard Mastra storage adapter; no custom adapter code needed
- Total Turso free tier: 500MB storage, 1B row reads/month — far exceeds demo needs

**Alternatives considered**:
- Upstash Redis (`@mastra/upstash`) — works but adds another free-tier account to manage;
  LibSQL is more ergonomic with Mastra
- In-process Map (pure in-memory) — loses history on Vercel cold start; unacceptable for
  the "memory verification" certification scenario

---

## Decision 5: MCP Server Exposure — Mastra API Passthrough vs Dedicated Route

**Decision**: Mastra API passthrough via `createNextHandler(mastra)` at `src/app/api/mastra/[...path]/route.ts`

**Rationale**:
- Mastra ships `@mastra/deployer-vercel` which exposes the full Mastra REST API (agent
  endpoints, workflow triggers, MCP introspection) through a single catch-all route handler
- The MCP server registered on the Mastra instance becomes accessible at
  `/api/mastra/mcp/wellness-mcp-server` — discoverable by any MCP-compatible client
- The Mastra playground at `localhost:4111` (via `npm run mastra:dev`) uses this same API,
  so local and deployed MCP surfaces are identical
- No separate Express or Fastify server required — aligns with Principle VII

**Alternatives considered**:
- Dedicated MCP HTTP server on a separate port — requires a sidecar process, violates
  Principle VII
- Stdio-only MCP server — not accessible via HTTP; cannot be demonstrated in browser or
  to remote evaluators

---

## Decision 6: Mock Data Strategy — Seeded Files vs SQLite vs JSON API

**Decision**: TypeScript module files in `src/lib/mock-data/` exporting typed arrays

**Rationale**:
- Zero-setup: no database seed scripts, no migration commands; `npm run dev` starts immediately
- Type-safe: mock data is defined as `const employees: Employee[] = [...]` with the same
  `Employee` type used throughout the application — no runtime shape mismatches
- Scenario-controlled: all three demo employees have deliberately different readiness states
  (high: 82, medium: 61, low: 38) enabling demonstration of all three coaching modes
- Reference date: calendar events are defined relative to "today" using `new Date()` arithmetic
  so the demo works identically regardless of run date

**Mock employee profiles**:
| Employee | Dept | Role | Readiness | Mode |
|---|---|---|---|---|
| Alex Chen | Engineering | Senior Engineer | 82 | Push |
| Priya Nair | Marketing | Campaign Manager | 61 | Cruise |
| Sam Okafor | HR | HR Business Partner | 38 | Protect |

---

## Decision 7: CopilotKit ↔ Mastra Integration Pattern

**Decision**: Mastra agent called directly from the `/api/copilotkit` route; CopilotKit
frontend hooks point to that route as `runtimeUrl`.

**Key integration steps**:
1. `src/app/(dashboard)/layout.tsx` wraps the app in `<CopilotKit runtimeUrl="/api/copilotkit">`
2. `/coach/page.tsx` uses `<CopilotKitChatPanel />` which internally uses `useCopilotChat`
3. `POST /api/copilotkit` extracts `employeeId` from request, calls `agent.stream()`,
   returns the SSE stream
4. The wellness coach agent's tool calls appear as structured delta events in the stream —
   visible in Network tab → EventStream

**Memory threading**:
- `resourceId = employeeId` — Mastra uses this to namespace all memory records
- `threadId = "coach-{employeeId}"` — the specific conversation thread within that namespace
- Switching employees in the UI sends a new `employeeId`, resulting in a different thread
  with its own history

---

## Decision 8: Multi-Agent Workflow Pattern

**Decision**: Mastra `createWorkflow` with sequential steps, each step invoking a different agent

**Workflow**: `daily-briefing.workflow.ts`
```
Step 1: readiness-analyzer agent → compute readiness score + recommendation
Step 2: wellness-coach agent → generate morning briefing message
Step 3: send-wellness-notification tool → dispatch (simulated) notification
```

**Demonstration**: A "Trigger Morning Briefing" button on the dashboard calls
`POST /api/mastra/workflows/daily-briefing/trigger` with `{ employeeId }` — triggering
all three agents in sequence. This is the multi-agent orchestration certification pattern.

---

## All NEEDS CLARIFICATION items: None

All technical decisions resolved from existing project context (approved plan, constitution,
PulseDesk proposal documents). No unknowns remain.
