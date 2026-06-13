import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import { g as getEventsForEmployee } from '../calendar-events.mjs';

const WORK_START_HOUR = 8;
const WORK_END_HOUR = 18;
const MIN_GAP_MINUTES = 15;
function activityForDuration(minutes) {
  if (minutes >= 60) return "Take a proper lunch break and a short walk outside";
  if (minutes >= 30) return "Go for a 20-minute walk to reset your focus";
  if (minutes >= 20) return "Do a quick stretch or mindfulness exercise";
  return "Drink a glass of water and take 10 deep breaths";
}
function findCalendarGaps(employeeId, events) {
  const today = /* @__PURE__ */ new Date();
  const todayStr = today.toDateString();
  const todayEvents = events.filter((e) => e.employeeId === employeeId && new Date(e.startTime).toDateString() === todayStr).sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
  const workStart = WORK_START_HOUR * 60;
  const workEnd = WORK_END_HOUR * 60;
  const busyWindows = [];
  for (const evt of todayEvents) {
    const s = new Date(evt.startTime);
    const e = new Date(evt.endTime);
    const startMin = Math.max(s.getHours() * 60 + s.getMinutes(), workStart);
    const endMin = Math.min(e.getHours() * 60 + e.getMinutes(), workEnd);
    if (endMin <= startMin) continue;
    if (busyWindows.length > 0 && startMin <= busyWindows[busyWindows.length - 1].end) {
      busyWindows[busyWindows.length - 1].end = Math.max(busyWindows[busyWindows.length - 1].end, endMin);
    } else {
      busyWindows.push({ start: startMin, end: endMin });
    }
  }
  const boundaries = [workStart, ...busyWindows.flatMap((w) => [w.start, w.end]), workEnd];
  const gaps = [];
  for (let i = 0; i < boundaries.length - 1; i += 2) {
    const gapStart = boundaries[i];
    const gapEnd = boundaries[i + 1];
    const duration = gapEnd - gapStart;
    if (duration < MIN_GAP_MINUTES) continue;
    const baseDate = new Date(today);
    baseDate.setHours(0, 0, 0, 0);
    const startTime = new Date(baseDate.getTime() + gapStart * 6e4).toISOString();
    const endTime = new Date(baseDate.getTime() + gapEnd * 6e4).toISOString();
    gaps.push({
      employeeId,
      startTime,
      endTime,
      durationMinutes: duration,
      suggestedActivity: activityForDuration(duration)
    });
  }
  return gaps;
}

const scheduleWellnessBreak = createTool({
  id: "schedule_wellness_break",
  description: "Find the best available calendar gap and schedule a wellness break for an employee. Returns the scheduled time window and a suggested activity.",
  inputSchema: z.object({
    employeeId: z.string().describe("The employee ID, e.g. emp_001"),
    preferredDurationMinutes: z.number().optional().describe("Preferred break length in minutes (default: 15)")
  }),
  outputSchema: z.object({
    scheduled: z.boolean(),
    startTime: z.string().optional(),
    endTime: z.string().optional(),
    durationMinutes: z.number().optional(),
    suggestedActivity: z.string().optional(),
    message: z.string()
  }),
  execute: async (inputData) => {
    const { employeeId, preferredDurationMinutes = 15 } = inputData;
    const events = getEventsForEmployee(employeeId);
    const gaps = findCalendarGaps(employeeId, events);
    if (gaps.length === 0) {
      return {
        scheduled: false,
        message: "No free windows found in today's calendar. Consider blocking time tomorrow morning."
      };
    }
    const best = gaps.find((g) => g.durationMinutes >= preferredDurationMinutes) ?? gaps[0];
    const start = new Date(best.startTime);
    const label = start.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    return {
      scheduled: true,
      startTime: best.startTime,
      endTime: best.endTime,
      durationMinutes: Math.min(best.durationMinutes, preferredDurationMinutes),
      suggestedActivity: best.suggestedActivity,
      message: `Break scheduled at ${label} (${Math.min(best.durationMinutes, preferredDurationMinutes)} min). ${best.suggestedActivity}`
    };
  }
});

export { scheduleWellnessBreak };
