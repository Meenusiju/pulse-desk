import {
  BuiltInAgent,
  CopilotSseRuntime,
  createCopilotRuntimeHandler,
  defineTool,
} from "@copilotkit/runtime/v2";
import { z } from "zod";
import { employees, getEmployee } from "@/lib/mock-data/employees";
import { getTodayMetrics } from "@/lib/mock-data/health-metrics";
import { getEventsForEmployee } from "@/lib/mock-data/calendar-events";
import { calculateReadiness } from "@/lib/readiness-calculator";
import { findCalendarGaps } from "@/lib/calendar-gap-finder";
import { getLatestAggregates } from "@/lib/mock-data/hr-analytics";
import { teamChallenges } from "@/lib/mock-data/team-challenges";

// ─── inline implementations (no Mastra tool.execute() type complexity) ───────

async function doGetReadiness(employeeId: string) {
  const employee = getEmployee(employeeId);
  if (!employee) return { error: `Employee ${employeeId} not found` };
  const metrics = getTodayMetrics(employeeId);
  if (!metrics) return { error: "No health metrics available" };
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
  const activeChallenges = teamChallenges.map((c) => ({
    title: c.title,
    type: c.type,
    scope: c.scope,
    participationRate: c.participationRate,
  }));
  const overallAvgReadiness =
    aggregates.length > 0
      ? Math.round(aggregates.reduce((s, a) => s + a.avgReadinessScore, 0) / aggregates.length)
      : 0;
  const highRiskDepartments = aggregates
    .filter((a) => a.burnoutRiskLevel === "high" || a.burnoutRiskLevel === "critical")
    .map((a) => a.department);
  return { departments: aggregates, activeChallenges, companySnapshot: { overallAvgReadiness, highRiskDepartments } };
}

// ─── per-request agent factory ────────────────────────────────────────────────

function makeAgent(employeeId: string) {
  const empName = employees.find((e) => e.id === employeeId)?.name ?? "the employee";

  return new BuiltInAgent({
    model: "anthropic/claude-sonnet-4-6",
    prompt: `You are Alex, a warm wellness coach at PulseDesk. You are currently helping ${empName} (${employeeId}).

ALWAYS call get_employee_readiness first when starting a conversation. Reference the exact score and metrics.

Coach based on readiness mode:
- PUSH (score ≥ 70): Encourage intensity, challenge participation, performance goals.
- CRUISE (50–69): Support steady effort; remind about hydration and scheduled breaks.
- PROTECT (score < 50): Prioritise recovery; proactively call schedule_wellness_break.

If you schedule a break, follow up with send_wellness_notification (type: "break-reminder").
Keep every response to 3–5 sentences. Be warm, specific, and actionable.`,
    tools: [
      defineTool({
        name: "get_employee_readiness",
        description: `Get the current readiness score, mode, and wellness metrics for ${empName}. ALWAYS call this first.`,
        parameters: z.object({
          employeeId: z.string().describe("The employee ID, e.g. emp_001"),
        }),
        execute: async ({ employeeId: eid }) => doGetReadiness(eid),
      }),
      defineTool({
        name: "schedule_wellness_break",
        description: "Find the best available calendar gap today and schedule a wellness break.",
        parameters: z.object({
          employeeId: z.string().describe("The employee ID"),
          preferredDurationMinutes: z
            .number()
            .optional()
            .describe("Preferred break length in minutes (default 15)"),
        }),
        execute: async ({ employeeId: eid, preferredDurationMinutes }) =>
          doScheduleBreak(eid, preferredDurationMinutes),
      }),
      defineTool({
        name: "send_wellness_notification",
        description: "Send a simulated wellness notification to the employee via their preferred channel.",
        parameters: z.object({
          employeeId: z.string(),
          type: z.enum(["break-reminder", "challenge-update", "coach-nudge", "morning-brief"]),
          message: z.string(),
          channel: z.enum(["in-app", "email-simulation", "slack-simulation"]).optional(),
        }),
        execute: async ({ employeeId: eid, type, message, channel }) =>
          doSendNotification(eid, type, message, channel),
      }),
      defineTool({
        name: "get_team_wellness_summary",
        description: "Get aggregated wellness data across departments (burnout risk, avg readiness, active challenges).",
        parameters: z.object({
          department: z
            .string()
            .optional()
            .describe("Optional department filter: Engineering | Marketing | HR | Operations | Finance"),
        }),
        execute: async ({ department }) => doTeamSummary(department),
      }),
    ],
    maxSteps: 5,
  });
}

// ─── runtime (created once per module load; agents resolved per request) ──────

const runtime = new CopilotSseRuntime({
  agents: ({ request }: { request: Request }) => {
    const employeeId = request.headers.get("x-employee-id") ?? "emp_001";
    return { default: makeAgent(employeeId) };
  },
});

// Single-route: handles POST to base URL with JSON envelope { method, params, body }
// (used by CopilotKit when auto-detect resolves transport = "single")
const singleHandler = createCopilotRuntimeHandler({
  runtime,
  basePath: "/api/copilotkit",
  mode: "single-route",
});

// Multi-route: handles sub-path REST requests (GET /threads, GET /info, etc.)
const multiHandler = createCopilotRuntimeHandler({
  runtime,
  basePath: "/api/copilotkit",
  mode: "multi-route",
});

function handler(request: Request) {
  const pathname = new URL(request.url, "http://localhost").pathname;
  const isBaseUrl =
    pathname === "/api/copilotkit" || pathname === "/api/copilotkit/";
  // POST to exact base path → single-route envelope handler
  // Everything else (GET /threads, GET /info, POST /agent/:id/run) → multi-route
  if (request.method === "POST" && isBaseUrl) {
    return singleHandler(request);
  }
  return multiHandler(request);
}

export const GET = handler;
export const POST = handler;
