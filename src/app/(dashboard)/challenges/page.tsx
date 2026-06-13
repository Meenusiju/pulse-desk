"use client";

import { Topbar } from "@/components/layout/topbar";
import { useEmployeeContext } from "@/hooks/use-employee-context";
import { teamChallenges, rewardCatalogue } from "@/lib/mock-data/team-challenges";

function ChallengeCard({ challenge }: { challenge: (typeof teamChallenges)[0] }) {
  const end = new Date(challenge.endDate);
  const today = new Date();
  const daysLeft = Math.ceil((end.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  return (
    <div
      style={{
        background: "var(--surface)",
        borderRadius: 12,
        padding: 20,
        border: "1px solid var(--border)",
        marginBottom: 16,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
        <div>
          <h3 style={{ fontSize: 15, fontWeight: 600 }}>{challenge.title}</h3>
          <span
            style={{
              display: "inline-block",
              marginTop: 4,
              padding: "2px 10px",
              borderRadius: 12,
              fontSize: 11,
              background: "var(--green-glow)",
              color: "var(--green)",
              fontWeight: 600,
            }}
          >
            {challenge.scope === "company" ? "🏢 Company-Wide" : "🏆 Department Race"}
          </span>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 20, fontWeight: 700, color: "var(--amber)" }}>
            {daysLeft > 0 ? `${daysLeft}d` : "Ended"}
          </div>
          <div style={{ fontSize: 11, color: "var(--text2)" }}>remaining</div>
        </div>
      </div>

      <div style={{ marginBottom: 12 }}>
        <div style={{ fontSize: 12, color: "var(--text2)", marginBottom: 8 }}>Leaderboard</div>
        {challenge.leaderboard.map((entry) => (
          <div
            key={entry.name}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "6px 0",
              borderBottom: "1px solid var(--border)",
            }}
          >
            <span
              style={{
                width: 22,
                height: 22,
                borderRadius: "50%",
                background: entry.rank === 1 ? "var(--amber)" : "var(--surface2)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 11,
                fontWeight: 700,
                color: entry.rank === 1 ? "#000" : "var(--text2)",
                flexShrink: 0,
              }}
            >
              {entry.rank}
            </span>
            <span style={{ flex: 1, fontSize: 13 }}>{entry.name}</span>
            <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text2)" }}>
              {entry.score.toLocaleString()} {challenge.unit}
            </span>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
        <span style={{ color: "var(--text2)" }}>
          Participation: <strong style={{ color: "var(--text)" }}>{(challenge.participationRate * 100).toFixed(0)}%</strong>
        </span>
        <span style={{ color: "var(--text2)" }}>🎁 {challenge.prizeDescription}</span>
      </div>
    </div>
  );
}

export default function ChallengesPage() {
  const { employee } = useEmployeeContext();

  return (
    <div style={{ flex: 1, overflow: "auto", display: "flex", flexDirection: "column" }}>
      <Topbar title="Team Challenges" />
      <div style={{ padding: 24 }}>
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 24 }}>
          <div>
            <h2 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16, color: "var(--text2)" }}>
              ACTIVE CHALLENGES
            </h2>
            {teamChallenges.map((c) => (
              <ChallengeCard key={c.id} challenge={c} />
            ))}
          </div>

          <div>
            <h2 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16, color: "var(--text2)" }}>
              REWARDS CATALOGUE
            </h2>
            <div
              style={{
                background: "var(--surface)",
                borderRadius: 10,
                padding: 16,
                border: "1px solid var(--border)",
                marginBottom: 16,
              }}
            >
              <div style={{ fontSize: 12, color: "var(--text2)", marginBottom: 4 }}>Your Balance</div>
              <div style={{ fontSize: 28, fontWeight: 700, color: "var(--green)" }}>
                {employee.pointBalance.toLocaleString()}
                <span style={{ fontSize: 13, color: "var(--text2)", marginLeft: 6 }}>pts</span>
              </div>
            </div>

            {rewardCatalogue.map((reward) => {
              const canAfford = employee.pointBalance >= reward.pointCost;
              return (
                <div
                  key={reward.id}
                  style={{
                    background: "var(--surface)",
                    borderRadius: 10,
                    padding: 14,
                    border: "1px solid var(--border)",
                    marginBottom: 10,
                    opacity: canAfford ? 1 : 0.6,
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>{reward.name}</div>
                      <div style={{ fontSize: 11, color: "var(--text2)", marginTop: 2 }}>{reward.description}</div>
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: canAfford ? "var(--green)" : "var(--text2)", flexShrink: 0, marginLeft: 8 }}>
                      {reward.pointCost.toLocaleString()} pts
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
