"use client";

import { Topbar } from "@/components/layout/topbar";
import { useEmployeeContext } from "@/hooks/use-employee-context";
import { getTodayMetrics } from "@/lib/mock-data/health-metrics";
import { getEventsForEmployee } from "@/lib/mock-data/calendar-events";
import { calculateReadiness } from "@/lib/readiness-calculator";
import { findCalendarGaps } from "@/lib/calendar-gap-finder";
import { employees } from "@/lib/mock-data/employees";

const modeConfig = {
  Push: { color: "var(--green)", bg: "rgba(78,203,113,0.12)", emoji: "⚡" },
  Cruise: { color: "var(--amber)", bg: "rgba(232,184,75,0.12)", emoji: "🚀" },
  Protect: { color: "var(--coral)", bg: "rgba(232,101,74,0.12)", emoji: "🛡️" },
};

function ScoreRing({ score, mode }: { score: number; mode: string }) {
  const cfg = modeConfig[mode as keyof typeof modeConfig];
  const circumference = 2 * Math.PI * 54;
  const offset = circumference - (score / 100) * circumference;
  return (
    <div style={{ position: "relative", width: 140, height: 140 }}>
      <svg width="140" height="140" style={{ transform: "rotate(-90deg)" }}>
        <circle cx="70" cy="70" r="54" fill="none" stroke="var(--surface2)" strokeWidth="12" />
        <circle
          cx="70"
          cy="70"
          r="54"
          fill="none"
          stroke={cfg.color}
          strokeWidth="12"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <span style={{ fontSize: 30, fontWeight: 700, color: cfg.color }}>{score}</span>
        <span style={{ fontSize: 11, color: "var(--text2)" }}>/100</span>
      </div>
    </div>
  );
}

function MetricBar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4, fontSize: 12 }}>
        <span style={{ color: "var(--text2)" }}>{label}</span>
        <span style={{ color: "var(--text)", fontWeight: 600 }}>{value}</span>
      </div>
      <div style={{ height: 6, background: "var(--surface2)", borderRadius: 3, overflow: "hidden" }}>
        <div style={{ width: `${value}%`, height: "100%", background: color, borderRadius: 3 }} />
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { employee } = useEmployeeContext();
  const metrics = getTodayMetrics(employee.id);
  const events = getEventsForEmployee(employee.id);

  if (!metrics) return null;

  const readiness = calculateReadiness(metrics, events, employee.baselineStepGoal);
  const gaps = findCalendarGaps(employee.id, events);
  const cfg = modeConfig[readiness.mode];

  const now = new Date();
  const fmt = (iso: string) =>
    new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  return (
    <div style={{ flex: 1, overflow: "auto", display: "flex", flexDirection: "column" }}>
      <Topbar title="Readiness Dashboard" />
      <div style={{ padding: 24, flex: 1 }}>
        {/* Hero — Readiness */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "auto 1fr",
            gap: 32,
            background: "var(--surface)",
            borderRadius: 16,
            padding: 28,
            border: "1px solid var(--border)",
            marginBottom: 24,
            alignItems: "center",
          }}
        >
          <ScoreRing score={readiness.score} mode={readiness.mode} />
          <div>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                background: cfg.bg,
                color: cfg.color,
                borderRadius: 20,
                padding: "4px 14px",
                fontSize: 13,
                fontWeight: 700,
                marginBottom: 12,
              }}
            >
              {cfg.emoji} {readiness.mode} Mode
            </div>
            <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 8 }}>
              {employee.name}&apos;s Readiness
            </div>
            <p style={{ color: "var(--text2)", fontSize: 14, lineHeight: 1.6, maxWidth: 480 }}>
              {readiness.summary}
            </p>
            <div style={{ marginTop: 20 }}>
              <MetricBar label="Sleep Score" value={readiness.components.sleepScore} color="var(--blue)" />
              <MetricBar label="HRV Score" value={readiness.components.hrvScore} color="var(--purple)" />
              <MetricBar label="Calendar Load" value={readiness.components.calendarLoadScore} color="var(--teal)" />
            </div>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
          {/* Today's Calendar */}
          <div style={{ background: "var(--surface)", borderRadius: 12, padding: 20, border: "1px solid var(--border)" }}>
            <h2 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16 }}>Today&apos;s Calendar</h2>
            {events.length === 0 ? (
              <p style={{ color: "var(--text2)", fontSize: 13 }}>No meetings today — a great day to move!</p>
            ) : (
              events.map((evt) => (
                <div
                  key={evt.id}
                  style={{
                    display: "flex",
                    gap: 10,
                    marginBottom: 10,
                    padding: "8px 0",
                    borderBottom: "1px solid var(--border)",
                  }}
                >
                  <div
                    style={{
                      width: 3,
                      borderRadius: 2,
                      background: "var(--green-dim)",
                      flexShrink: 0,
                    }}
                  />
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{evt.title}</div>
                    <div style={{ fontSize: 11, color: "var(--text2)", marginTop: 2 }}>
                      {fmt(evt.startTime)} – {fmt(evt.endTime)}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Wellness Windows */}
          <div style={{ background: "var(--surface)", borderRadius: 12, padding: 20, border: "1px solid var(--border)" }}>
            <h2 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16 }}>Wellness Windows</h2>
            {gaps.length === 0 ? (
              <p style={{ color: "var(--text2)", fontSize: 13 }}>No free windows detected — your day is packed.</p>
            ) : (
              gaps.map((gap, i) => (
                <div
                  key={i}
                  style={{
                    background: "var(--green-glow)",
                    border: "1px solid var(--border2)",
                    borderRadius: 8,
                    padding: "10px 12px",
                    marginBottom: 8,
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 13, fontWeight: 500, color: "var(--green)" }}>
                      {fmt(gap.startTime)} — {fmt(gap.endTime)}
                    </span>
                    <span style={{ fontSize: 11, color: "var(--text2)" }}>{gap.durationMinutes} min</span>
                  </div>
                  <p style={{ fontSize: 12, color: "var(--text2)", marginTop: 4 }}>{gap.suggestedActivity}</p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Raw metrics */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: 16,
            marginTop: 20,
          }}
        >
          {[
            { label: "Sleep", value: `${metrics.sleepHours.toFixed(1)}h`, unit: "" },
            { label: "HRV", value: metrics.hrv, unit: "ms" },
            { label: "Resting HR", value: metrics.restingHeartRate, unit: "bpm" },
            { label: "Step Target", value: readiness.recommendedStepTarget.toLocaleString(), unit: "steps" },
          ].map((stat) => (
            <div
              key={stat.label}
              style={{
                background: "var(--surface)",
                borderRadius: 10,
                padding: "16px 18px",
                border: "1px solid var(--border)",
              }}
            >
              <div style={{ fontSize: 11, color: "var(--text2)", marginBottom: 4 }}>{stat.label}</div>
              <div style={{ fontSize: 22, fontWeight: 700, color: "var(--text)" }}>
                {stat.value}
                <span style={{ fontSize: 12, color: "var(--text2)", marginLeft: 4 }}>{stat.unit}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
