"use client";

import { useState } from "react";

const PDF_URL = process.env.NEXT_PUBLIC_DOCS_PDF_URL ?? "";

const sections = [
  {
    title: "What is PulseDesk?",
    content:
      "PulseDesk is a Corporate Wellness OS — \"Apple Health meets your calendar\". It connects employee body data (sleep, HRV, steps) with calendar context to deliver personalised AI wellness coaching and give HR teams measurable ROI data. Built as a demo for the Claude Certified Architect Foundation certification.",
  },
  {
    title: "Six Pillars",
    items: [
      { label: "Daily Readiness", desc: "0–100 score from sleep + HRV + calendar load. Push / Cruise / Protect mode." },
      { label: "Calendar Gaps", desc: "Auto-finds 15-min+ free slots between meetings and suggests wellness breaks." },
      { label: "Activity Tracker", desc: "Adaptive step goals, hydration tracking, screen-break compliance, mood check-in." },
      { label: "Team Challenges", desc: "Department step races, hydration streaks, leaderboard, and rewards catalogue." },
      { label: "AI Wellness Coach", desc: "Streaming Claude coach with real tool calls and per-employee conversation memory." },
      { label: "HR Intelligence", desc: "Anonymised burnout heatmap, attrition early-warning, ROI summary." },
    ],
  },
  {
    title: "AI Architecture",
    content: null,
    code: `Browser (CopilotKit Chat UI)
  │
  ▼  POST /api/copilotkit  (AG-UI protocol)
Next.js [[...path]] catch-all handler
  │  hybrid single-route + multi-route dispatch
  ▼
@copilotkit/runtime v2  (BuiltInAgent + CopilotSseRuntime)
  │
  ▼  streams SSE
Claude claude-sonnet-4-6  via Anthropic API
  │
  ├── Tool: get_employee_readiness
  ├── Tool: schedule_wellness_break
  ├── Tool: send_wellness_notification
  └── Tool: get_team_wellness_summary

Mastra (backend agent layer)
  ├── WellnessCoach Agent  (Claude + tools + LibSQL memory)
  ├── ReadinessAnalyzer + HRIntelligence Agents
  ├── MCPServer  →  exposes tools to external MCP clients
  └── Daily Briefing Workflow  →  3-agent pipeline`,
  },
  {
    title: "Tech Stack",
    items: [
      { label: "Framework", desc: "Next.js 15 App Router + TypeScript" },
      { label: "Chat UI", desc: "CopilotKit 1.60 — AG-UI streaming protocol" },
      { label: "AI Agents", desc: "Mastra 1.13 + @mastra/core" },
      { label: "LLM", desc: "Claude claude-sonnet-4-6 via @ai-sdk/anthropic" },
      { label: "MCP", desc: "@mastra/mcp MCPServer — 4 wellness tools" },
      { label: "Memory", desc: "@mastra/libsql (in-process local, Turso on Vercel)" },
      { label: "Deployment", desc: "Vercel — maxDuration: 60 on AI routes" },
    ],
  },
  {
    title: "Demo Employees",
    items: [
      { label: "Alex Chen · Engineering", desc: "Readiness ~82 · Push mode — high sleep quality, strong HRV, active calendar" },
      { label: "Priya Nair · Marketing", desc: "Readiness ~61 · Cruise mode — moderate sleep, average HRV, moderate load" },
      { label: "Sam Okafor · HR", desc: "Readiness ~38 · Protect mode — poor sleep, low HRV, burnout indicators" },
    ],
  },
  {
    title: "How to Run",
    content: null,
    code: `# 1. Clone & install
git clone https://github.com/your-username/pulse-desk.git
cd pulse-desk && npm install

# 2. Add API key
echo "ANTHROPIC_API_KEY=sk-ant-..." > .env.local

# 3. Start dev server
npm run dev          # → localhost:3000

# 4. Mastra playground (optional)
npm run mastra:dev   # → localhost:4111`,
  },
  {
    title: "Certification Patterns",
    items: [
      { label: "Tool Use", desc: "Coach calls get_employee_readiness before every response" },
      { label: "Streaming", desc: "SSE from Claude → CopilotKit UI, first token < 5 s" },
      { label: "Memory", desc: "Per-employee resourceId + threadId via Mastra LibSQL" },
      { label: "Multi-agent", desc: "3-agent daily briefing workflow: readiness → coach → notify" },
      { label: "MCP Server", desc: "@mastra/mcp MCPServer exposes 4 tools to external clients" },
      { label: "Production Deploy", desc: "Vercel with maxDuration: 60 on all AI routes" },
    ],
  },
];

export default function DocsPage() {
  const [pdfUrl, setPdfUrl] = useState(PDF_URL);
  const [inputUrl, setInputUrl] = useState(PDF_URL);

  return (
    <div style={{ height: "100%", overflow: "auto", padding: "32px 40px", background: "var(--bg)" }}>
      <div style={{ maxWidth: 900, margin: "0 auto" }}>

        {/* Header */}
        <div style={{ marginBottom: 40 }}>
          <div style={{ color: "var(--green)", fontSize: 12, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 8 }}>
            Project Documentation
          </div>
          <h1 style={{ fontSize: 28, fontWeight: 700, color: "var(--text)", margin: 0 }}>✦ PulseDesk</h1>
          <p style={{ color: "var(--text2)", marginTop: 8, fontSize: 15 }}>
            Corporate Wellness OS · Claude Certified Architect Foundation demo
          </p>
        </div>

        {/* Content sections */}
        {sections.map((section) => (
          <div key={section.title} style={{ marginBottom: 36 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700, color: "var(--green)", marginBottom: 14, paddingBottom: 8, borderBottom: "1px solid var(--border)" }}>
              {section.title}
            </h2>

            {section.content && (
              <p style={{ color: "var(--text2)", lineHeight: 1.7, fontSize: 14 }}>{section.content}</p>
            )}

            {"items" in section && section.items && (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 12 }}>
                {section.items.map((item) => (
                  <div key={item.label} style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: 8, padding: "14px 16px" }}>
                    <div style={{ color: "var(--text)", fontWeight: 600, fontSize: 13, marginBottom: 4 }}>{item.label}</div>
                    <div style={{ color: "var(--text2)", fontSize: 12, lineHeight: 1.5 }}>{item.desc}</div>
                  </div>
                ))}
              </div>
            )}

            {"code" in section && section.code && (
              <pre style={{
                background: "var(--bg2)",
                border: "1px solid var(--border)",
                borderRadius: 8,
                padding: "16px 20px",
                fontSize: 12,
                lineHeight: 1.7,
                color: "var(--text2)",
                overflowX: "auto",
                whiteSpace: "pre",
                fontFamily: "monospace",
              }}>
                {section.code}
              </pre>
            )}
          </div>
        ))}

        {/* PDF Viewer */}
        <div style={{ marginBottom: 36 }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, color: "var(--green)", marginBottom: 14, paddingBottom: 8, borderBottom: "1px solid var(--border)" }}>
            Project Document (PDF)
          </h2>

          {/* URL input */}
          <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
            <input
              type="text"
              value={inputUrl}
              onChange={(e) => setInputUrl(e.target.value)}
              placeholder="Paste your PDF URL here (Google Drive, Dropbox, etc.)"
              style={{
                flex: 1,
                background: "var(--bg2)",
                border: "1px solid var(--border)",
                borderRadius: 8,
                padding: "10px 14px",
                color: "var(--text)",
                fontSize: 13,
                outline: "none",
              }}
            />
            <button
              onClick={() => setPdfUrl(inputUrl)}
              style={{
                background: "var(--green)",
                color: "#000",
                border: "none",
                borderRadius: 8,
                padding: "10px 20px",
                fontWeight: 700,
                fontSize: 13,
                cursor: "pointer",
              }}
            >
              Load PDF
            </button>
          </div>

          {/* PDF iframe */}
          {pdfUrl ? (
            <div style={{ border: "1px solid var(--border)", borderRadius: 8, overflow: "hidden" }}>
              <iframe
                src={pdfUrl}
                style={{ width: "100%", height: 700, border: "none", display: "block" }}
                title="Project Document"
              />
            </div>
          ) : (
            <div style={{
              border: "1px dashed var(--border)",
              borderRadius: 8,
              height: 200,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              color: "var(--text3)",
              gap: 8,
            }}>
              <div style={{ fontSize: 32 }}>📄</div>
              <div style={{ fontSize: 13 }}>Paste a PDF URL above and click Load PDF</div>
              <div style={{ fontSize: 11 }}>
                Tip: for Google Drive, use the preview embed link ending in <code style={{ background: "var(--bg2)", padding: "2px 6px", borderRadius: 4 }}>/preview</code>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
