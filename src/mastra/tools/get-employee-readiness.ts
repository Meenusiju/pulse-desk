import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import { getEmployee } from "@/lib/mock-data/employees";
import { getTodayMetrics } from "@/lib/mock-data/health-metrics";
import { getEventsForEmployee } from "@/lib/mock-data/calendar-events";
import { calculateReadiness } from "@/lib/readiness-calculator";

export const getEmployeeReadiness = createTool({
  id: "get_employee_readiness",
  description:
    "Retrieve the current readiness score and wellness metrics for an employee. Returns sleep quality, HRV score, calendar load, overall readiness (0-100), and recommended mode (Push/Cruise/Protect).",
  inputSchema: z.object({
    employeeId: z.string().describe("The employee ID, e.g. emp_001"),
  }),
  outputSchema: z.object({
    employeeName: z.string(),
    department: z.string(),
    score: z.number(),
    mode: z.enum(["Push", "Cruise", "Protect"]),
    components: z.object({
      sleepScore: z.number(),
      hrvScore: z.number(),
      calendarLoadScore: z.number(),
    }),
    recommendedStepTarget: z.number(),
    summary: z.string(),
    rawMetrics: z.object({
      sleepHours: z.number(),
      hrv: z.number(),
      hrvBaseline: z.number(),
      steps: z.number(),
      restingHeartRate: z.number(),
    }),
  }),
  execute: async (inputData) => {
    const { employeeId } = inputData;
    const employee = getEmployee(employeeId);
    if (!employee) throw new Error(`Employee ${employeeId} not found`);

    const metrics = getTodayMetrics(employeeId);
    if (!metrics) throw new Error(`No health metrics for ${employeeId}`);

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
  },
});
