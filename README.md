# ✦ PulseDesk — Corporate Wellness OS

> "Apple Health meets your calendar" — a context-aware platform that gives employees personalised AI wellness coaching and gives HR measurable ROI data.

Built as a demo for the **Claude Certified Architect Foundation** certification, showcasing production-grade AI patterns: tool use, streaming, per-employee memory, multi-agent orchestration, and MCP server exposure — all deployed on Vercel.

---

## Live Demo

> Deploy to Vercel and paste the URL here.

Switch between three demo employees (Alex Chen, Priya Nair, Sam Okafor) to see different readiness modes, coaching styles, and HR risk profiles — no account needed.

---

## What It Does

| Pillar | Description |
|--------|-------------|
| **Daily Readiness** | 0–100 score from sleep + HRV + calendar load. Push / Cruise / Protect mode. |
| **Calendar Gaps** | Auto-finds 15-min+ free slots and suggests wellness breaks. |
| **Activity Tracker** | Adaptive step goals, hydration, screen breaks, mood check-in. |
| **Team Challenges** | Step races, hydration streaks, leaderboard, rewards catalogue. |
| **AI Wellness Coach** | Streaming Claude coach with tool calls and per-employee memory. |
| **HR Intelligence** | Anonymised burnout heatmap, attrition signals, ROI summary. |

---

## AI Architecture

```
Browser (CopilotKit Chat UI)
  │
  ▼  POST /api/copilotkit  (AG-UI protocol)
Next.js API Route  ──  [[...path]] catch-all handler
  │                    hybrid single-route + multi-route dispatch
  ▼
@copilotkit/runtime v2  (BuiltInAgent + CopilotSseRuntime)
  │
  ▼  streams SSE back to browser
Claude claude-sonnet-4-6  via Anthropic API
  │
  ├── Tool: get_employee_readiness   → readiness score + HRV + sleep
  ├── Tool: schedule_wellness_break  → calendar gap finder
  ├── Tool: send_wellness_notification → simulated push/email/Slack
  └── Tool: get_team_wellness_summary → department aggregates

Mastra (separate agent layer)
  ├── WellnessCoach Agent  (Claude + tools + LibSQL memory)
  ├── ReadinessAnalyzer Agent
  ├── HRIntelligence Agent
  ├── MCPServer  →  exposes all 4 tools to external MCP clients
  └── Daily Briefing Workflow  →  3-agent pipeline
```

### Key Patterns Demonstrated

| Pattern | Where |
|---------|-------|
| **Tool use** | Coach calls `get_employee_readiness` before every response |
| **Streaming** | SSE from Claude → CopilotKit UI, first token < 5 s |
| **Memory** | Per-employee `resourceId` + `threadId` via Mastra LibSQL |
| **Multi-agent** | 3-agent daily briefing workflow (readiness → coach → notify) |
| **MCP server** | 4 wellness tools exposed via `@mastra/mcp` MCPServer |
| **Context switching** | Employee selector passes `x-employee-id` header to all API routes |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 15 App Router + TypeScript |
| UI | Tailwind CSS + shadcn/ui (dark green theme) |
| Chat UI | CopilotKit 1.60 (AG-UI protocol) |
| AI agents | Mastra 1.13 + @mastra/core |
| LLM | Claude claude-sonnet-4-6 via @ai-sdk/anthropic |
| MCP | @mastra/mcp MCPServer |
| Memory | @mastra/libsql (`:memory:` local, Turso on Vercel) |
| Charts | Recharts |
| Deployment | Vercel |
| Schema | Zod v4 |

---

## Project Structure

```
pulse-desk/
├── src/
│   ├── app/
│   │   ├── (dashboard)/
│   │   │   ├── dashboard/        # Readiness score + calendar gaps
│   │   │   ├── activity/         # Steps, hydration, mood
│   │   │   ├── challenges/       # Team challenges + leaderboard
│   │   │   ├── coach/            # AI Wellness Coach (CopilotKit)
│   │   │   ├── hr-intelligence/  # Burnout heatmap + ROI
│   │   │   └── docs/             # Project documentation + PDF viewer
│   │   └── api/
│   │       ├── copilotkit/[[...path]]/  # CopilotKit AG-UI handler
│   │       └── mastra/[...path]/        # Mastra REST passthrough
│   ├── mastra/
│   │   ├── agents/               # WellnessCoach, ReadinessAnalyzer, HRIntelligence
│   │   ├── tools/                # 4 wellness tools (MCP-compatible)
│   │   ├── mcp/                  # MCPServer wrapping all tools
│   │   └── workflows/            # Daily briefing 3-agent pipeline
│   ├── lib/
│   │   ├── mock-data/            # Seeded employees, metrics, calendar, HR analytics
│   │   ├── readiness-calculator.ts
│   │   └── calendar-gap-finder.ts
│   └── components/
│       ├── layout/               # Sidebar, Topbar, EmployeeSelector
│       ├── dashboard/            # ReadinessScoreCard, CalendarGapsPanel
│       ├── activity/             # ActivityMetricsGrid
│       ├── challenges/           # LeaderboardTable, ChallengeCard
│       ├── coach/                # CopilotKit chat panel
│       └── hr/                   # BurnoutHeatmap, RoiSummary
└── specs/
    └── 001-pulsedesk-wellness-os/
        ├── spec.md               # Feature specification
        ├── plan.md               # Implementation plan
        ├── data-model.md         # Entity definitions
        └── tasks.md              # Task breakdown
```

---

## Getting Started

### Prerequisites

- Node.js 20+
- An Anthropic API key ([get one here](https://console.anthropic.com))

### Local Development

```bash
# 1. Clone the repository
git clone https://github.com/your-username/pulse-desk.git
cd pulse-desk

# 2. Install dependencies
npm install

# 3. Set environment variables
cp .env.local.example .env.local
# Edit .env.local and add your ANTHROPIC_API_KEY

# 4. Start the development server
npm run dev
# → http://localhost:3000
```

### Environment Variables

Create a `.env.local` file in the project root:

```env
# Required
ANTHROPIC_API_KEY=sk-ant-...

# Optional — Turso for persistent memory on Vercel
# If not set, uses :memory: (in-process, resets on cold start)
MASTRA_DB_URL=libsql://your-db.turso.io
TURSO_AUTH_TOKEN=your-turso-token
```

### Running the Mastra Agent Playground

```bash
npm run mastra:dev
# → http://localhost:4111
# All 4 wellness tools are callable directly from the playground UI
```

---

## Deployment (Vercel)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

Set these environment variables in the Vercel dashboard:

| Variable | Value |
|----------|-------|
| `ANTHROPIC_API_KEY` | Your Anthropic API key |
| `MASTRA_DB_URL` | Turso `libsql://` URL (optional) |
| `TURSO_AUTH_TOKEN` | Turso auth token (optional) |

The `vercel.json` already sets `maxDuration: 60` for AI routes.

---

## Demo Walkthrough

### 1. Switch Employees
Use the top-right selector to switch between:
- **Alex Chen** (Engineering) — Readiness ~82, Push mode
- **Priya Nair** (Marketing) — Readiness ~61, Cruise mode
- **Sam Okafor** (HR) — Readiness ~38, Protect mode

### 2. Dashboard
Each employee shows a different readiness score, component breakdown, and calendar gap suggestions — all computed from seeded health + calendar data.

### 3. AI Coach
Open the Coach page and type **"How am I doing today?"**. Watch:
- Tool call: `get_employee_readiness` fires before the first response
- Streaming response references the exact score and today's calendar
- Switch employees → completely different context and different advice

### 4. Mastra Playground
Go to `localhost:4111` and call any of the 4 tools directly — this demonstrates MCP tool exposure to external clients.

### 5. HR Intelligence
Open HR Intel — all data is anonymised (no names, no IDs, department aggregates only).

---

## Mastra Integration

[Mastra](https://mastra.ai) is the TypeScript-native AI agent framework powering the backend.

### Why Mastra?

- **First-class MCP support** — `@mastra/mcp` wraps any tool as an MCP server with zero boilerplate
- **Built-in memory** — `@mastra/libsql` gives per-employee conversation history with a single config line
- **Workflow engine** — multi-step agent chains with typed inputs/outputs
- **Agent playground** — `mastra dev` gives an instant UI to test tools and agents

### How It's Used Here

```typescript
// src/mastra/agents/wellness-coach.agent.ts
export const wellnessCoachAgent = new Agent({
  name: "wellnessCoach",
  instructions: `You are Alex, a proactive wellness coach...`,
  model: anthropic("claude-sonnet-4-6"),
  tools: {
    get_employee_readiness,
    schedule_wellness_break,
    send_wellness_notification,
    get_team_wellness_summary,
  },
  memory,  // per-employee LibSQL thread
});

// src/mastra/mcp/wellness-mcp-server.ts
export const wellnessMCPServer = new MCPServer({
  name: "PulseDesk Wellness Server",
  version: "1.0.0",
  tools: { get_employee_readiness, schedule_wellness_break, ... },
});
```

### Mastra + CopilotKit

CopilotKit handles the chat UI and AG-UI streaming protocol. The `/api/copilotkit/[[...path]]` route bridges them using `@copilotkit/runtime/v2` — a hybrid handler that dispatches single-route POST envelopes (agent runs) and multi-route REST sub-paths (thread management) to the correct handler mode.

---

## Certification Context

This project demonstrates the following Claude AI patterns required for the **Claude Certified Architect Foundation**:

| Requirement | Implementation |
|-------------|---------------|
| Tool use | 4 wellness tools called by the coach |
| Streaming | SSE via CopilotKit, first token < 5 s |
| Memory | Per-employee LibSQL threads via Mastra |
| Multi-agent | 3-agent daily briefing workflow |
| MCP server | `@mastra/mcp` MCPServer with 4 tools |
| Production deployment | Vercel with `maxDuration: 60` on AI routes |

---

## License

MIT
