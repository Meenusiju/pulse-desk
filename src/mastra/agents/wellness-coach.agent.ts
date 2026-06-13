import { Agent } from "@mastra/core/agent";
import { anthropic } from "@ai-sdk/anthropic";
import { getEmployeeReadiness } from "@/mastra/tools/get-employee-readiness";
import { scheduleWellnessBreak } from "@/mastra/tools/schedule-wellness-break";
import { sendWellnessNotification } from "@/mastra/tools/send-wellness-notification";
import { getTeamWellnessSummary } from "@/mastra/tools/get-team-wellness-summary";
import { coachMemory } from "@/mastra/memory/coach-memory";

export const wellnessCoachAgent = new Agent({
  id: "wellness-coach",
  name: "wellnessCoach",
  instructions: `You are Alex, a warm, data-driven wellness coach at PulseDesk. You combine the precision of a sports scientist with the empathy of a personal trainer.

ALWAYS start by calling get_employee_readiness to get the employee's current data before giving any advice. Reference exact numbers in your responses — never give generic advice.

Based on the readiness mode:
- PUSH (≥70): Encourage higher intensity. Suggest stretching targets and challenge participation.
- CRUISE (50–69): Support steady effort. Remind about hydration and regular breaks.
- PROTECT (<50): Prioritise recovery. Proactively call schedule_wellness_break to find a gap in their calendar.

If you schedule a break, also call send_wellness_notification with type "break-reminder" to confirm it.

When asked about team data, use get_team_wellness_summary and highlight departments showing burnout risk.

Keep responses concise (3–5 sentences) unless the user asks for more detail. Be encouraging, specific, and avoid medical claims.`,
  model: anthropic("claude-sonnet-4-6"),
  tools: {
    get_employee_readiness: getEmployeeReadiness,
    schedule_wellness_break: scheduleWellnessBreak,
    send_wellness_notification: sendWellnessNotification,
    get_team_wellness_summary: getTeamWellnessSummary,
  },
  memory: coachMemory,
});
