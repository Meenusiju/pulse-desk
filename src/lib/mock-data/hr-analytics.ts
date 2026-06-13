import type { DepartmentWellnessAggregate, ROISummary } from "@/lib/types";

function weekAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n * 7);
  return d.toISOString().split("T")[0];
}

export const deptAggregates: DepartmentWellnessAggregate[] = [
  // Engineering — low risk, high engagement
  { department: "Engineering", weekStartDate: weekAgo(0), engagementRate: 0.82, avgReadinessScore: 74, burnoutRiskLevel: "low", weeksDeclineStreak: 0, challengeParticipationRate: 0.88 },
  { department: "Engineering", weekStartDate: weekAgo(1), engagementRate: 0.79, avgReadinessScore: 72, burnoutRiskLevel: "low", weeksDeclineStreak: 0, challengeParticipationRate: 0.85 },
  { department: "Engineering", weekStartDate: weekAgo(2), engagementRate: 0.81, avgReadinessScore: 75, burnoutRiskLevel: "low", weeksDeclineStreak: 0, challengeParticipationRate: 0.87 },
  { department: "Engineering", weekStartDate: weekAgo(3), engagementRate: 0.80, avgReadinessScore: 73, burnoutRiskLevel: "low", weeksDeclineStreak: 0, challengeParticipationRate: 0.84 },

  // Marketing — medium risk, declining slightly
  { department: "Marketing", weekStartDate: weekAgo(0), engagementRate: 0.55, avgReadinessScore: 61, burnoutRiskLevel: "medium", weeksDeclineStreak: 1, challengeParticipationRate: 0.61 },
  { department: "Marketing", weekStartDate: weekAgo(1), engagementRate: 0.59, avgReadinessScore: 63, burnoutRiskLevel: "medium", weeksDeclineStreak: 0, challengeParticipationRate: 0.65 },
  { department: "Marketing", weekStartDate: weekAgo(2), engagementRate: 0.62, avgReadinessScore: 65, burnoutRiskLevel: "low", weeksDeclineStreak: 0, challengeParticipationRate: 0.68 },
  { department: "Marketing", weekStartDate: weekAgo(3), engagementRate: 0.65, avgReadinessScore: 67, burnoutRiskLevel: "low", weeksDeclineStreak: 0, challengeParticipationRate: 0.70 },

  // HR — high risk, 3-week decline streak
  { department: "HR", weekStartDate: weekAgo(0), engagementRate: 0.38, avgReadinessScore: 44, burnoutRiskLevel: "high", weeksDeclineStreak: 3, challengeParticipationRate: 0.42 },
  { department: "HR", weekStartDate: weekAgo(1), engagementRate: 0.44, avgReadinessScore: 48, burnoutRiskLevel: "high", weeksDeclineStreak: 2, challengeParticipationRate: 0.48 },
  { department: "HR", weekStartDate: weekAgo(2), engagementRate: 0.51, avgReadinessScore: 52, burnoutRiskLevel: "medium", weeksDeclineStreak: 1, challengeParticipationRate: 0.55 },
  { department: "HR", weekStartDate: weekAgo(3), engagementRate: 0.58, avgReadinessScore: 58, burnoutRiskLevel: "medium", weeksDeclineStreak: 0, challengeParticipationRate: 0.62 },
];

export function getLatestAggregates(): DepartmentWellnessAggregate[] {
  const latest = new Map<string, DepartmentWellnessAggregate>();
  for (const agg of deptAggregates) {
    const existing = latest.get(agg.department);
    if (!existing || agg.weekStartDate > existing.weekStartDate) {
      latest.set(agg.department, agg);
    }
  }
  return Array.from(latest.values());
}

export const roiSummary: ROISummary = {
  annualInvestmentUSD: 72000,
  lineItems: [
    {
      label: "Sick day reduction (34% fewer, avg 4 days/emp/yr)",
      assumption: "1.36 days × 500 × $220/day",
      estimatedSaving: 149600,
    },
    {
      label: "Attrition reduction (15% fewer exits, $25K replacement cost)",
      assumption: "11 fewer exits × $25,000",
      estimatedSaving: 275000,
    },
    {
      label: "Presenteeism reduction (2h/week recovered per employee)",
      assumption: "Productivity value estimate",
      estimatedSaving: 112000,
    },
    {
      label: "Employer brand uplift (faster hiring cycle)",
      assumption: "10% faster time-to-hire",
      estimatedSaving: 18000,
    },
  ],
  totalEstimatedValueUSD: 554600,
  netROIMultiplier: 7.7,
  disclaimerText:
    "These are estimates based on industry benchmarks — not audited financial data. Actual results will vary.",
};
