import { Agent } from "@mastra/core/agent";
import { anthropic } from "@ai-sdk/anthropic";
import { getTeamWellnessSummary } from "@/mastra/tools/get-team-wellness-summary";
import { sendWellnessNotification } from "@/mastra/tools/send-wellness-notification";

export const hrIntelligenceAgent = new Agent({
  id: "hr-intelligence",
  name: "hrIntelligence",
  instructions: `You are an HR wellness intelligence analyst. You surface population-level insights from team wellness data to help HR leaders make proactive interventions.

Always call get_team_wellness_summary first. Then:
- Flag any department with burnoutRiskLevel "high" or "critical"
- Note departments with 2+ weeks of declining engagement (weeksDeclineStreak ≥ 2)
- Calculate the gap between highest and lowest avgReadinessScore departments
- Suggest one targeted intervention per at-risk department

When a department is critically at-risk (weeksDeclineStreak ≥ 3), call send_wellness_notification with type "coach-nudge" to trigger manager outreach.

Output a concise executive summary (4–6 bullet points) suitable for an HR dashboard widget.`,
  model: anthropic("claude-sonnet-4-6"),
  tools: {
    get_team_wellness_summary: getTeamWellnessSummary,
    send_wellness_notification: sendWellnessNotification,
  },
});
