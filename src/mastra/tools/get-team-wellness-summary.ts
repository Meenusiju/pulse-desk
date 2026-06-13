import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import { getLatestAggregates } from "@/lib/mock-data/hr-analytics";
import { teamChallenges } from "@/lib/mock-data/team-challenges";
import type { Department } from "@/lib/types";

export const getTeamWellnessSummary = createTool({
  id: "get_team_wellness_summary",
  description:
    "Retrieve aggregated wellness data across departments or for a specific department. Includes engagement rates, average readiness scores, burnout risk levels, and active challenge participation.",
  inputSchema: z.object({
    department: z
      .enum(["Engineering", "Marketing", "HR", "Operations", "Finance"])
      .optional()
      .describe("Filter to a specific department. If omitted, returns all departments."),
  }),
  outputSchema: z.object({
    departments: z.array(
      z.object({
        department: z.string(),
        engagementRate: z.number(),
        avgReadinessScore: z.number(),
        burnoutRiskLevel: z.string(),
        weeksDeclineStreak: z.number(),
        challengeParticipationRate: z.number(),
      })
    ),
    activeChallenges: z.array(
      z.object({
        title: z.string(),
        type: z.string(),
        scope: z.string(),
        participationRate: z.number(),
      })
    ),
    companySnapshot: z.object({
      overallAvgReadiness: z.number(),
      highRiskDepartments: z.array(z.string()),
    }),
  }),
  execute: async (inputData) => {
    const { department } = inputData;
    let aggregates = getLatestAggregates();

    if (department) {
      aggregates = aggregates.filter((a) => a.department === (department as Department));
    }

    const activeChallenges = teamChallenges.map((c) => ({
      title: c.title,
      type: c.type,
      scope: c.scope,
      participationRate: c.participationRate,
    }));

    const overallAvgReadiness =
      aggregates.length > 0
        ? Math.round(aggregates.reduce((sum, a) => sum + a.avgReadinessScore, 0) / aggregates.length)
        : 0;

    const highRiskDepartments = aggregates
      .filter((a) => a.burnoutRiskLevel === "high" || a.burnoutRiskLevel === "critical")
      .map((a) => a.department);

    return {
      departments: aggregates,
      activeChallenges,
      companySnapshot: { overallAvgReadiness, highRiskDepartments },
    };
  },
});
