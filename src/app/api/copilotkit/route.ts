import {
  CopilotRuntime,
  AnthropicAdapter,
  copilotRuntimeNextJSAppRouterEndpoint,
} from "@copilotkit/runtime";
import Anthropic from "@anthropic-ai/sdk";
import { getEmployee } from "@/lib/mock-data/employees";
import { getTodayMetrics } from "@/lib/mock-data/health-metrics";
import { getEventsForEmployee } from "@/lib/mock-data/calendar-events";
import { calculateReadiness } from "@/lib/readiness-calculator";
import { findCalendarGaps } from "@/lib/calendar-gap-finder";
import { sendWellnessNotification as sendNotifTool } from "@/mastra/tools/send-wellness-notification";
import { getLatestAggregates } from "@/lib/mock-data/hr-analytics";
import { teamChallenges } from "@/lib/mock-data/team-challenges";
import { employees } from "@/lib/mock-data/employees";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// Direct implementations to avoid Mastra tool execute() signature complexity
async function doGetReadiness(employeeId: string) {
  const employee = getEmployee(employeeId);
  if (!employee) return { error: `Employee ${employeeId} not found` };
  const metrics = getTodayMetrics(employeeId);
  if (!metrics) return { error: "No health metrics" };
  const events = getEventsForEmployee(employeeId);
  const readiness = calculateReadiness(metrics, events, employee.baselineStepGoal);
  return {
    employeeName: employee.name,
    department: employee.department,
    score: readiness.score,
    mode: readiness.mode,
    components: readiness.components,
    recommendedStepTarget: readiness.recommendedStepTarget,
    summary: readiness.summary,
    rawMetrics: {
      sleepHours: Math.round(metrics.sleepHours * 10) / 10,
      hrv: metrics.hrv,
      hrvBaseline: metrics.hrvBaseline,
      steps: metrics.steps,
      restingHeartRate: metrics.restingHeartRate,
    },
  };
}

async function doScheduleBreak(employeeId: string, preferredDurationMinutes = 15) {
  const events = getEventsForEmployee(employeeId);
  const gaps = findCalendarGaps(employeeId, events);
  if (gaps.length === 0) {
    return { scheduled: false, message: "No free windows found in today's calendar." };
  }
  const best = gaps.find((g) => g.durationMinutes >= preferredDurationMinutes) ?? gaps[0];
  const label = new Date(best.startTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  return {
    scheduled: true,
    startTime: best.startTime,
    endTime: best.endTime,
    durationMinutes: Math.min(best.durationMinutes, preferredDurationMinutes),
    suggestedActivity: best.suggestedActivity,
    message: `Break at ${label} (${Math.min(best.durationMinutes, preferredDurationMinutes)} min). ${best.suggestedActivity}`,
  };
}

async function doSendNotification(
  employeeId: string,
  type: "break-reminder" | "challenge-update" | "coach-nudge" | "morning-brief",
  message: string,
  channel: "in-app" | "email-simulation" | "slack-simulation" = "in-app"
) {
  const notif = {
    notificationId: `notif_${Date.now()}`,
    employeeId,
    type,
    channel,
    message,
    sentAt: new Date().toISOString(),
    deliveryStatus: "simulated" as const,
  };
  console.log("[PulseDesk]", JSON.stringify(notif));
  return notif;
}

async function doTeamSummary(department?: string) {
  let aggregates = getLatestAggregates();
  if (department) aggregates = aggregates.filter((a) => a.department === department);
  const activeChallenges = teamChallenges.map((c) => ({ title: c.title, type: c.type, scope: c.scope, participationRate: c.participationRate }));
  const overallAvgReadiness = aggregates.length > 0 ? Math.round(aggregates.reduce((s, a) => s + a.avgReadinessScore, 0) / aggregates.length) : 0;
  const highRiskDepartments = aggregates.filter((a) => a.burnoutRiskLevel === "high" || a.burnoutRiskLevel === "critical").map((a) => a.department);
  return { departments: aggregates, activeChallenges, companySnapshot: { overallAvgReadiness, highRiskDepartments } };
}

function makeRuntime(employeeId: string) {
  return new CopilotRuntime({
    actions: [
      {
        name: "get_employee_readiness",
        description: `Get the current readiness score and wellness metrics for an employee. ALWAYS call this first for employee ${employeeId}.`,
        parameters: [
          { name: "employeeId", type: "string", description: "The employee ID, e.g. emp_001", required: true },
        ],
        handler: async (args: Record<string, unknown>) => doGetReadiness(args.employeeId as string),
      },
      {
        name: "schedule_wellness_break",
        description: "Find the best available calendar gap and schedule a wellness break.",
        parameters: [
          { name: "employeeId", type: "string", description: "The employee ID", required: true },
          { name: "preferredDurationMinutes", type: "number", description: "Preferred break length in minutes", required: false },
        ],
        handler: async (args: Record<string, unknown>) =>
          doScheduleBreak(args.employeeId as string, args.preferredDurationMinutes as number | undefined),
      },
      {
        name: "send_wellness_notification",
        description: "Send a simulated wellness notification to the employee.",
        parameters: [
          { name: "employeeId", type: "string", description: "Employee ID", required: true },
          { name: "type", type: "string", description: "Type: break-reminder | challenge-update | coach-nudge | morning-brief", required: true },
          { name: "message", type: "string", description: "Notification message", required: true },
          { name: "channel", type: "string", description: "Channel: in-app | email-simulation | slack-simulation", required: false },
        ],
        handler: async (args: Record<string, unknown>) =>
          doSendNotification(
            args.employeeId as string,
            args.type as "break-reminder" | "challenge-update" | "coach-nudge" | "morning-brief",
            args.message as string,
            args.channel as "in-app" | "email-simulation" | "slack-simulation" | undefined
          ),
      },
      {
        name: "get_team_wellness_summary",
        description: "Get aggregated wellness data across departments.",
        parameters: [
          { name: "department", type: "string", description: "Optional: Engineering | Marketing | HR | Operations | Finance", required: false },
        ],
        handler: async (args: Record<string, unknown>) => doTeamSummary(args.department as string | undefined),
      },
    ],
  });
}

const COACH_SYSTEM = (employeeId: string) =>
  `You are Alex, a warm wellness coach at PulseDesk. The current employee is ${employeeId} (${employees.find((e) => e.id === employeeId)?.name ?? "unknown"}).

ALWAYS call get_employee_readiness with employeeId="${employeeId}" at the start of each conversation. Reference exact numbers.

Based on readiness mode:
- PUSH (≥70): Encourage higher intensity and challenge participation.
- CRUISE (50–69): Support steady effort; remind about hydration and breaks.
- PROTECT (<50): Prioritise recovery; proactively call schedule_wellness_break.

If you schedule a break, also call send_wellness_notification with type "break-reminder".
Keep responses concise (3–5 sentences) and encouraging.`;

export const POST = async (req: Request) => {
  const employeeId = req.headers.get("x-employee-id") ?? "emp_001";

  const { handleRequest } = copilotRuntimeNextJSAppRouterEndpoint({
    runtime: makeRuntime(employeeId),
    serviceAdapter: new AnthropicAdapter({
      anthropic,
      model: "claude-sonnet-4-6-20251001",
    }),
    endpoint: "/api/copilotkit",
  });

  // Inject system message via middleware (handled by CopilotKit internally)
  const clonedReq = new Request(req, {});
  return handleRequest(clonedReq);
};
