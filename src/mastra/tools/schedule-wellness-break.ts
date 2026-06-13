import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import { getEventsForEmployee } from "@/lib/mock-data/calendar-events";
import { findCalendarGaps } from "@/lib/calendar-gap-finder";

export const scheduleWellnessBreak = createTool({
  id: "schedule_wellness_break",
  description:
    "Find the best available calendar gap and schedule a wellness break for an employee. Returns the scheduled time window and a suggested activity.",
  inputSchema: z.object({
    employeeId: z.string().describe("The employee ID, e.g. emp_001"),
    preferredDurationMinutes: z
      .number()
      .optional()
      .describe("Preferred break length in minutes (default: 15)"),
  }),
  outputSchema: z.object({
    scheduled: z.boolean(),
    startTime: z.string().optional(),
    endTime: z.string().optional(),
    durationMinutes: z.number().optional(),
    suggestedActivity: z.string().optional(),
    message: z.string(),
  }),
  execute: async (inputData) => {
    const { employeeId, preferredDurationMinutes = 15 } = inputData;
    const events = getEventsForEmployee(employeeId);
    const gaps = findCalendarGaps(employeeId, events);

    if (gaps.length === 0) {
      return {
        scheduled: false,
        message: "No free windows found in today's calendar. Consider blocking time tomorrow morning.",
      };
    }

    const best =
      gaps.find((g) => g.durationMinutes >= preferredDurationMinutes) ?? gaps[0];

    const start = new Date(best.startTime);
    const label = start.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    return {
      scheduled: true,
      startTime: best.startTime,
      endTime: best.endTime,
      durationMinutes: Math.min(best.durationMinutes, preferredDurationMinutes),
      suggestedActivity: best.suggestedActivity,
      message: `Break scheduled at ${label} (${Math.min(best.durationMinutes, preferredDurationMinutes)} min). ${best.suggestedActivity}`,
    };
  },
});
