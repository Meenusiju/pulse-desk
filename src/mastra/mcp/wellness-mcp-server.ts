import { MCPServer } from "@mastra/mcp";
import { getEmployeeReadiness } from "@/mastra/tools/get-employee-readiness";
import { scheduleWellnessBreak } from "@/mastra/tools/schedule-wellness-break";
import { sendWellnessNotification } from "@/mastra/tools/send-wellness-notification";
import { getTeamWellnessSummary } from "@/mastra/tools/get-team-wellness-summary";

export const wellnessMCPServer = new MCPServer({
  name: "PulseDesk Wellness Server",
  version: "1.0.0",
  tools: {
    get_employee_readiness: getEmployeeReadiness,
    schedule_wellness_break: scheduleWellnessBreak,
    send_wellness_notification: sendWellnessNotification,
    get_team_wellness_summary: getTeamWellnessSummary,
  },
});
