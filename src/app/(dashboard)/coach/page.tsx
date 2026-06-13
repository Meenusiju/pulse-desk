"use client";

import { Topbar } from "@/components/layout/topbar";
import { useEmployeeContext } from "@/hooks/use-employee-context";
import { CopilotChat } from "@copilotkit/react-ui";
import "@copilotkit/react-ui/styles.css";

export default function CoachPage() {
  const { employee } = useEmployeeContext();

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
      <Topbar title="AI Wellness Coach" />
      <div style={{ flex: 1, display: "flex", overflow: "hidden", gap: 0 }}>
        {/* Info sidebar */}
        <div
          style={{
            width: 260,
            padding: 20,
            borderRight: "1px solid var(--border)",
            display: "flex",
            flexDirection: "column",
            gap: 16,
            flexShrink: 0,
            overflowY: "auto",
          }}
        >
          <div>
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: "50%",
                background: "var(--green-glow)",
                border: "2px solid var(--green-dim)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 20,
                fontWeight: 700,
                color: "var(--green)",
                marginBottom: 10,
              }}
            >
              {employee.avatarInitials}
            </div>
            <div style={{ fontSize: 16, fontWeight: 600 }}>{employee.name}</div>
            <div style={{ fontSize: 12, color: "var(--text2)" }}>{employee.role}</div>
            <div style={{ fontSize: 12, color: "var(--text2)" }}>{employee.department}</div>
          </div>

          <div style={{ background: "var(--surface)", borderRadius: 10, padding: 14, border: "1px solid var(--border)" }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: "var(--text2)", marginBottom: 8 }}>Quick Prompts</div>
            {[
              "How's my readiness today?",
              "Find me a break window",
              "Give me a 5-minute wellness tip",
              "How's the team doing this week?",
            ].map((prompt) => (
              <button
                key={prompt}
                style={{
                  display: "block",
                  width: "100%",
                  textAlign: "left",
                  background: "var(--surface2)",
                  border: "1px solid var(--border)",
                  borderRadius: 6,
                  padding: "7px 10px",
                  fontSize: 12,
                  color: "var(--text)",
                  cursor: "pointer",
                  marginBottom: 6,
                }}
                onClick={() => {
                  // Programmatically inject into chat via CopilotKit
                  const input = document.querySelector<HTMLTextAreaElement>(".copilotkit-textarea");
                  if (input) {
                    const nativeInputSetter = Object.getOwnPropertyDescriptor(
                      window.HTMLTextAreaElement.prototype,
                      "value"
                    )?.set;
                    nativeInputSetter?.call(input, prompt);
                    input.dispatchEvent(new Event("input", { bubbles: true }));
                    input.focus();
                  }
                }}
              >
                {prompt}
              </button>
            ))}
          </div>

          <div style={{ fontSize: 11, color: "var(--text3)", lineHeight: 1.5 }}>
            Your coach Alex has access to your readiness score, calendar gaps, and team wellness data. Responses are streamed in real-time via Claude claude-sonnet-4-6.
          </div>
        </div>

        {/* Chat panel */}
        <div style={{ flex: 1, overflow: "hidden", display: "flex", flexDirection: "column" }}>
          <CopilotChat
            className="h-full"
            labels={{
              title: `Coach Alex`,
              initial: `Hi ${employee.name}! I'm Alex, your PulseDesk wellness coach. Let me pull up your readiness data and see how I can support you today. What's on your mind?`,
              placeholder: "Ask about your wellness, schedule breaks, or check on your team...",
            }}
          />
        </div>
      </div>
    </div>
  );
}
