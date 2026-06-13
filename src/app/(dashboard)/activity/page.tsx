"use client";

import { Topbar } from "@/components/layout/topbar";
import { useEmployeeContext } from "@/hooks/use-employee-context";
import { getTodayMetrics } from "@/lib/mock-data/health-metrics";
import { calculateReadiness } from "@/lib/readiness-calculator";
import { getEventsForEmployee } from "@/lib/mock-data/calendar-events";

function StatCard({
  label,
  value,
  unit,
  target,
  color,
}: {
  label: string;
  value: number | string;
  unit: string;
  target?: string;
  color: string;
}) {
  return (
    <div
      style={{
        background: "var(--surface)",
        borderRadius: 12,
        padding: "20px 22px",
        border: "1px solid var(--border)",
      }}
    >
      <div style={{ fontSize: 12, color: "var(--text2)", marginBottom: 8 }}>{label}</div>
      <div style={{ fontSize: 28, fontWeight: 700, color }}>
        {value}
        <span style={{ fontSize: 13, color: "var(--text2)", marginLeft: 4 }}>{unit}</span>
      </div>
      {target && <div style={{ fontSize: 11, color: "var(--text3)", marginTop: 4 }}>Target: {target}</div>}
    </div>
  );
}

function ProgressBar({ value, max, color, label }: { value: number; max: number; color: string; label: string }) {
  const pct = Math.min(100, (value / max) * 100);
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 6 }}>
        <span style={{ color: "var(--text2)" }}>{label}</span>
        <span style={{ color: "var(--text)", fontWeight: 600 }}>
          {value.toLocaleString()} / {max.toLocaleString()}
        </span>
      </div>
      <div style={{ height: 8, background: "var(--surface2)", borderRadius: 4, overflow: "hidden" }}>
        <div
          style={{
            width: `${pct}%`,
            height: "100%",
            background: color,
            borderRadius: 4,
            transition: "width 0.6s ease",
          }}
        />
      </div>
      <div style={{ fontSize: 11, color: "var(--text3)", marginTop: 4 }}>{pct.toFixed(0)}% complete</div>
    </div>
  );
}

export default function ActivityPage() {
  const { employee } = useEmployeeContext();
  const metrics = getTodayMetrics(employee.id);
  const events = getEventsForEmployee(employee.id);

  if (!metrics) return null;

  const readiness = calculateReadiness(metrics, events, employee.baselineStepGoal);

  // Simulate hydration/screen time from metrics (demo values)
  const hydrationUnits = Math.floor(6 + readiness.score / 20);
  const hydrationGoal = 8;
  const screenTimeMin = Math.floor(240 + (100 - readiness.score) * 2);
  const lastBreakMin = readiness.mode === "Protect" ? 95 : readiness.mode === "Cruise" ? 45 : 22;

  return (
    <div style={{ flex: 1, overflow: "auto", display: "flex", flexDirection: "column" }}>
      <Topbar title="Activity Tracker" />
      <div style={{ padding: 24 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 24 }}>
          <StatCard
            label="Steps Today"
            value={metrics.steps.toLocaleString()}
            unit="steps"
            target={readiness.recommendedStepTarget.toLocaleString()}
            color="var(--green)"
          />
          <StatCard
            label="Active Minutes"
            value={metrics.activeMinutes}
            unit="min"
            target="30 min"
            color="var(--teal)"
          />
          <StatCard
            label="Last Break"
            value={lastBreakMin}
            unit="min ago"
            color={lastBreakMin > 60 ? "var(--coral)" : "var(--amber)"}
          />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
          <div style={{ background: "var(--surface)", borderRadius: 12, padding: 20, border: "1px solid var(--border)" }}>
            <h2 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16 }}>Today&apos;s Progress</h2>
            <ProgressBar
              label="Steps"
              value={metrics.steps}
              max={readiness.recommendedStepTarget}
              color="var(--green)"
            />
            <ProgressBar
              label="Active Minutes"
              value={metrics.activeMinutes}
              max={30}
              color="var(--teal)"
            />
            <ProgressBar
              label="Hydration"
              value={hydrationUnits}
              max={hydrationGoal}
              color="var(--blue)"
            />
          </div>

          <div style={{ background: "var(--surface)", borderRadius: 12, padding: 20, border: "1px solid var(--border)" }}>
            <h2 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16 }}>Screen & Recovery</h2>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "12px 0",
                borderBottom: "1px solid var(--border)",
              }}
            >
              <span style={{ color: "var(--text2)", fontSize: 13 }}>Screen Time</span>
              <span style={{ fontSize: 13, fontWeight: 600, color: screenTimeMin > 300 ? "var(--coral)" : "var(--text)" }}>
                {Math.floor(screenTimeMin / 60)}h {screenTimeMin % 60}m
              </span>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "12px 0",
                borderBottom: "1px solid var(--border)",
              }}
            >
              <span style={{ color: "var(--text2)", fontSize: 13 }}>Sleep Duration</span>
              <span style={{ fontSize: 13, fontWeight: 600 }}>{metrics.sleepHours.toFixed(1)}h</span>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "12px 0",
                borderBottom: "1px solid var(--border)",
              }}
            >
              <span style={{ color: "var(--text2)", fontSize: 13 }}>Resting Heart Rate</span>
              <span style={{ fontSize: 13, fontWeight: 600 }}>{metrics.restingHeartRate} bpm</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", padding: "12px 0" }}>
              <span style={{ color: "var(--text2)", fontSize: 13 }}>HRV</span>
              <span
                style={{
                  fontSize: 13,
                  fontWeight: 600,
                  color: metrics.hrv >= metrics.hrvBaseline ? "var(--green)" : "var(--coral)",
                }}
              >
                {metrics.hrv} ms{" "}
                <span style={{ fontSize: 11, color: "var(--text3)" }}>(baseline {metrics.hrvBaseline})</span>
              </span>
            </div>

            <div
              style={{
                marginTop: 12,
                padding: 12,
                background:
                  lastBreakMin > 60 ? "rgba(232,101,74,0.1)" : "var(--green-glow)",
                borderRadius: 8,
                fontSize: 12,
                color: lastBreakMin > 60 ? "var(--coral)" : "var(--green)",
              }}
            >
              {lastBreakMin > 60
                ? `⚠️ No break in ${lastBreakMin} minutes. Time to step away from your screen.`
                : `✓ Last break ${lastBreakMin} min ago. Good rhythm!`}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
