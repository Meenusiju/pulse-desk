import type { CalendarEvent, CalendarGap } from "@/lib/types";

const WORK_START_HOUR = 8;
const WORK_END_HOUR = 18;
const MIN_GAP_MINUTES = 15;

function activityForDuration(minutes: number): string {
  if (minutes >= 60) return "Take a proper lunch break and a short walk outside";
  if (minutes >= 30) return "Go for a 20-minute walk to reset your focus";
  if (minutes >= 20) return "Do a quick stretch or mindfulness exercise";
  return "Drink a glass of water and take 10 deep breaths";
}

export function findCalendarGaps(
  employeeId: string,
  events: CalendarEvent[]
): CalendarGap[] {
  const today = new Date();
  const todayStr = today.toDateString();

  // Filter to today's events and sort by start time
  const todayEvents = events
    .filter((e) => e.employeeId === employeeId && new Date(e.startTime).toDateString() === todayStr)
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());

  // Build timeline as minutes-since-midnight boundaries
  const workStart = WORK_START_HOUR * 60;
  const workEnd = WORK_END_HOUR * 60;

  // Merge overlapping events into busy windows
  const busyWindows: Array<{ start: number; end: number }> = [];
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

  // Collect free windows between busy blocks and at day boundaries
  const boundaries = [workStart, ...busyWindows.flatMap((w) => [w.start, w.end]), workEnd];
  const gaps: CalendarGap[] = [];

  for (let i = 0; i < boundaries.length - 1; i += 2) {
    const gapStart = boundaries[i];
    const gapEnd = boundaries[i + 1];
    const duration = gapEnd - gapStart;
    if (duration < MIN_GAP_MINUTES) continue;

    const baseDate = new Date(today);
    baseDate.setHours(0, 0, 0, 0);

    const startTime = new Date(baseDate.getTime() + gapStart * 60000).toISOString();
    const endTime = new Date(baseDate.getTime() + gapEnd * 60000).toISOString();

    gaps.push({
      employeeId,
      startTime,
      endTime,
      durationMinutes: duration,
      suggestedActivity: activityForDuration(duration),
    });
  }

  return gaps;
}
