import { createTool } from '@mastra/core/tools';
import { z } from 'zod';

function weekAgo(n) {
  const d = /* @__PURE__ */ new Date();
  d.setDate(d.getDate() - n * 7);
  return d.toISOString().split("T")[0];
}
const deptAggregates = [
  // Engineering — low risk, high engagement
  { department: "Engineering", weekStartDate: weekAgo(0), engagementRate: 0.82, avgReadinessScore: 74, burnoutRiskLevel: "low", weeksDeclineStreak: 0, challengeParticipationRate: 0.88 },
  { department: "Engineering", weekStartDate: weekAgo(1), engagementRate: 0.79, avgReadinessScore: 72, burnoutRiskLevel: "low", weeksDeclineStreak: 0, challengeParticipationRate: 0.85 },
  { department: "Engineering", weekStartDate: weekAgo(2), engagementRate: 0.81, avgReadinessScore: 75, burnoutRiskLevel: "low", weeksDeclineStreak: 0, challengeParticipationRate: 0.87 },
  { department: "Engineering", weekStartDate: weekAgo(3), engagementRate: 0.8, avgReadinessScore: 73, burnoutRiskLevel: "low", weeksDeclineStreak: 0, challengeParticipationRate: 0.84 },
  // Marketing — medium risk, declining slightly
  { department: "Marketing", weekStartDate: weekAgo(0), engagementRate: 0.55, avgReadinessScore: 61, burnoutRiskLevel: "medium", weeksDeclineStreak: 1, challengeParticipationRate: 0.61 },
  { department: "Marketing", weekStartDate: weekAgo(1), engagementRate: 0.59, avgReadinessScore: 63, burnoutRiskLevel: "medium", weeksDeclineStreak: 0, challengeParticipationRate: 0.65 },
  { department: "Marketing", weekStartDate: weekAgo(2), engagementRate: 0.62, avgReadinessScore: 65, burnoutRiskLevel: "low", weeksDeclineStreak: 0, challengeParticipationRate: 0.68 },
  { department: "Marketing", weekStartDate: weekAgo(3), engagementRate: 0.65, avgReadinessScore: 67, burnoutRiskLevel: "low", weeksDeclineStreak: 0, challengeParticipationRate: 0.7 },
  // HR — high risk, 3-week decline streak
  { department: "HR", weekStartDate: weekAgo(0), engagementRate: 0.38, avgReadinessScore: 44, burnoutRiskLevel: "high", weeksDeclineStreak: 3, challengeParticipationRate: 0.42 },
  { department: "HR", weekStartDate: weekAgo(1), engagementRate: 0.44, avgReadinessScore: 48, burnoutRiskLevel: "high", weeksDeclineStreak: 2, challengeParticipationRate: 0.48 },
  { department: "HR", weekStartDate: weekAgo(2), engagementRate: 0.51, avgReadinessScore: 52, burnoutRiskLevel: "medium", weeksDeclineStreak: 1, challengeParticipationRate: 0.55 },
  { department: "HR", weekStartDate: weekAgo(3), engagementRate: 0.58, avgReadinessScore: 58, burnoutRiskLevel: "medium", weeksDeclineStreak: 0, challengeParticipationRate: 0.62 }
];
function getLatestAggregates() {
  const latest = /* @__PURE__ */ new Map();
  for (const agg of deptAggregates) {
    const existing = latest.get(agg.department);
    if (!existing || agg.weekStartDate > existing.weekStartDate) {
      latest.set(agg.department, agg);
    }
  }
  return Array.from(latest.values());
}

function dateStr(offsetDays) {
  const d = /* @__PURE__ */ new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split("T")[0];
}
const teamChallenges = [
  {
    id: "ch_001",
    title: "Engineering vs Marketing Step Sprint",
    type: "step-race",
    scope: "department",
    unit: "steps",
    startDate: dateStr(-5),
    endDate: dateStr(2),
    participationRate: 0.78,
    prizeDescription: "Winning dept gets a team lunch + 200 bonus points each",
    leaderboard: [
      { name: "Engineering", score: 142500, rank: 1 },
      { name: "Marketing", score: 118200, rank: 2 },
      { name: "HR", score: 87400, rank: 3 }
    ]
  },
  {
    id: "ch_002",
    title: "Company Hydration Month",
    type: "hydration-month",
    scope: "company",
    unit: "glasses",
    startDate: dateStr(-10),
    endDate: dateStr(20),
    participationRate: 0.64,
    prizeDescription: "Top 3 individuals win gym membership for a month",
    leaderboard: [
      { name: "Operations", score: 198, rank: 1 },
      { name: "Engineering", score: 187, rank: 2 },
      { name: "Finance", score: 176, rank: 3 },
      { name: "Marketing", score: 162, rank: 4 },
      { name: "HR", score: 143, rank: 5 }
    ]
  }
];

const getTeamWellnessSummary = createTool({
  id: "get_team_wellness_summary",
  description: "Retrieve aggregated wellness data across departments or for a specific department. Includes engagement rates, average readiness scores, burnout risk levels, and active challenge participation.",
  inputSchema: z.object({
    department: z.enum(["Engineering", "Marketing", "HR", "Operations", "Finance"]).optional().describe("Filter to a specific department. If omitted, returns all departments.")
  }),
  outputSchema: z.object({
    departments: z.array(
      z.object({
        department: z.string(),
        engagementRate: z.number(),
        avgReadinessScore: z.number(),
        burnoutRiskLevel: z.string(),
        weeksDeclineStreak: z.number(),
        challengeParticipationRate: z.number()
      })
    ),
    activeChallenges: z.array(
      z.object({
        title: z.string(),
        type: z.string(),
        scope: z.string(),
        participationRate: z.number()
      })
    ),
    companySnapshot: z.object({
      overallAvgReadiness: z.number(),
      highRiskDepartments: z.array(z.string())
    })
  }),
  execute: async (inputData) => {
    const { department } = inputData;
    let aggregates = getLatestAggregates();
    if (department) {
      aggregates = aggregates.filter((a) => a.department === department);
    }
    const activeChallenges = teamChallenges.map((c) => ({
      title: c.title,
      type: c.type,
      scope: c.scope,
      participationRate: c.participationRate
    }));
    const overallAvgReadiness = aggregates.length > 0 ? Math.round(aggregates.reduce((sum, a) => sum + a.avgReadinessScore, 0) / aggregates.length) : 0;
    const highRiskDepartments = aggregates.filter((a) => a.burnoutRiskLevel === "high" || a.burnoutRiskLevel === "critical").map((a) => a.department);
    return {
      departments: aggregates,
      activeChallenges,
      companySnapshot: { overallAvgReadiness, highRiskDepartments }
    };
  }
});

export { getTeamWellnessSummary };
