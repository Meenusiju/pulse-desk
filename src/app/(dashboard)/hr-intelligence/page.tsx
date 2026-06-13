"use client";

import { Topbar } from "@/components/layout/topbar";
import { getLatestAggregates } from "@/lib/mock-data/hr-analytics";
import { roiSummary } from "@/lib/mock-data/hr-analytics";
import type { BurnoutRiskLevel } from "@/lib/types";

const riskConfig: Record<BurnoutRiskLevel, { color: string; label: string; bg: string }> = {
  low: { color: "var(--green)", label: "Low Risk", bg: "rgba(78,203,113,0.1)" },
  medium: { color: "var(--amber)", label: "Medium Risk", bg: "rgba(232,184,75,0.1)" },
  high: { color: "var(--coral)", label: "High Risk", bg: "rgba(232,101,74,0.12)" },
  critical: { color: "#FF4444", label: "Critical", bg: "rgba(255,68,68,0.12)" },
};

function BurnoutMeter({ score, level }: { score: number; level: BurnoutRiskLevel }) {
  const cfg = riskConfig[level];
  return (
    <div style={{ marginBottom: 4 }}>
      <div style={{ height: 8, background: "var(--surface2)", borderRadius: 4, overflow: "hidden" }}>
        <div
          style={{
            width: `${score}%`,
            height: "100%",
            background: cfg.color,
            borderRadius: 4,
          }}
        />
      </div>
    </div>
  );
}

export default function HRIntelligencePage() {
  const aggregates = getLatestAggregates();

  return (
    <div style={{ flex: 1, overflow: "auto", display: "flex", flexDirection: "column" }}>
      <Topbar title="HR Intelligence" />
      <div style={{ padding: 24 }}>
        {/* Department health grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 28 }}>
          {aggregates.map((agg) => {
            const cfg = riskConfig[agg.burnoutRiskLevel];
            return (
              <div
                key={agg.department}
                style={{
                  background: "var(--surface)",
                  borderRadius: 12,
                  padding: 20,
                  border: `1px solid ${agg.burnoutRiskLevel === "high" ? "var(--coral)" : "var(--border)"}`,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 600 }}>{agg.department}</div>
                    {agg.weeksDeclineStreak > 0 && (
                      <div style={{ fontSize: 11, color: "var(--coral)", marginTop: 2 }}>
                        ↘ {agg.weeksDeclineStreak}-week decline
                      </div>
                    )}
                  </div>
                  <span
                    style={{
                      background: cfg.bg,
                      color: cfg.color,
                      padding: "3px 10px",
                      borderRadius: 12,
                      fontSize: 11,
                      fontWeight: 600,
                    }}
                  >
                    {cfg.label}
                  </span>
                </div>

                <BurnoutMeter score={agg.avgReadinessScore} level={agg.burnoutRiskLevel} />

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 12 }}>
                  <div>
                    <div style={{ fontSize: 11, color: "var(--text2)" }}>Avg Readiness</div>
                    <div style={{ fontSize: 18, fontWeight: 700 }}>{agg.avgReadinessScore}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 11, color: "var(--text2)" }}>Engagement</div>
                    <div style={{ fontSize: 18, fontWeight: 700 }}>{(agg.engagementRate * 100).toFixed(0)}%</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 11, color: "var(--text2)" }}>Challenge Part.</div>
                    <div style={{ fontSize: 18, fontWeight: 700 }}>{(agg.challengeParticipationRate * 100).toFixed(0)}%</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* ROI Summary */}
        <div style={{ background: "var(--surface)", borderRadius: 12, padding: 24, border: "1px solid var(--border)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
            <div>
              <h2 style={{ fontSize: 16, fontWeight: 700 }}>Wellness ROI Summary</h2>
              <p style={{ fontSize: 12, color: "var(--text2)", marginTop: 4 }}>
                Annual investment: ${roiSummary.annualInvestmentUSD.toLocaleString()} · Estimated return value
              </p>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 32, fontWeight: 700, color: "var(--green)" }}>
                {roiSummary.netROIMultiplier}×
              </div>
              <div style={{ fontSize: 11, color: "var(--text2)" }}>ROI multiplier</div>
            </div>
          </div>

          <div style={{ display: "grid", gap: 10, marginBottom: 16 }}>
            {roiSummary.lineItems.map((item) => (
              <div
                key={item.label}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "10px 0",
                  borderBottom: "1px solid var(--border)",
                }}
              >
                <div>
                  <div style={{ fontSize: 13 }}>{item.label}</div>
                  <div style={{ fontSize: 11, color: "var(--text2)", marginTop: 2 }}>{item.assumption}</div>
                </div>
                <div style={{ fontSize: 15, fontWeight: 700, color: "var(--green)", flexShrink: 0, marginLeft: 16 }}>
                  +${item.estimatedSaving.toLocaleString()}
                </div>
              </div>
            ))}
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              padding: "14px 16px",
              background: "var(--green-glow)",
              borderRadius: 8,
              border: "1px solid var(--border2)",
            }}
          >
            <span style={{ fontWeight: 700 }}>Total Estimated Annual Value</span>
            <span style={{ fontSize: 18, fontWeight: 700, color: "var(--green)" }}>
              ${roiSummary.totalEstimatedValueUSD.toLocaleString()}
            </span>
          </div>

          <p style={{ fontSize: 11, color: "var(--text3)", marginTop: 12 }}>{roiSummary.disclaimerText}</p>
        </div>
      </div>
    </div>
  );
}
