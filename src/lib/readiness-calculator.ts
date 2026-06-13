import type { HealthMetrics, CalendarEvent, ReadinessScore, ReadinessMode } from "@/lib/types";

const WORK_START_HOUR = 8;
const WORK_END_HOUR = 18;
const WORK_MINUTES = (WORK_END_HOUR - WORK_START_HOUR) * 60;

function clamp(val: number, min: number, max: number) {
  return Math.max(min, Math.min(max, val));
}

function computeSleepScore(metrics: HealthMetrics): number {
  // Normalize sleep hours: 7h = 80, 8h = 100, 5h = 20, scale linearly
  const hoursScore = clamp(((metrics.sleepHours - 5) / 3) * 100, 0, 100);
  // Weight hours 60%, quality score 40%
  return hoursScore * 0.6 + metrics.sleepQualityScore * 0.4;
}

function computeHrvScore(metrics: HealthMetrics): number {
  if (metrics.hrvBaseline === 0) return 50;
  // ratio > 1 = above baseline (good), < 1 = suppressed (bad)
  const ratio = metrics.hrv / metrics.hrvBaseline;
  // Map [0.5, 1.5] → [0, 100]
  return clamp(((ratio - 0.5) / 1.0) * 100, 0, 100);
}

function computeCalendarLoadScore(events: CalendarEvent[]): number {
  // Measure busy minutes within work hours today
  const today = new Date().toDateString();
  let busyMinutes = 0;

  for (const evt of events) {
    const start = new Date(evt.startTime);
    const end = new Date(evt.endTime);
    if (start.toDateString() !== today) continue;

    const startMin = Math.max(start.getHours() * 60 + start.getMinutes(), WORK_START_HOUR * 60);
    const endMin = Math.min(end.getHours() * 60 + end.getMinutes(), WORK_END_HOUR * 60);
    if (endMin > startMin) busyMinutes += endMin - startMin;
  }

  // loadFraction: 0 = free day (score 100), 1 = fully packed (score 0)
  const loadFraction = clamp(busyMinutes / WORK_MINUTES, 0, 1);
  return (1 - loadFraction) * 100;
}

function deriveMode(score: number): ReadinessMode {
  if (score >= 70) return "Push";
  if (score < 50) return "Protect";
  return "Cruise";
}

function recommendedSteps(mode: ReadinessMode, baselineGoal: number): number {
  switch (mode) {
    case "Push": return Math.round(baselineGoal * 1.2);
    case "Cruise": return baselineGoal;
    case "Protect": return Math.round(baselineGoal * 0.6);
  }
}

function summarize(score: number, mode: ReadinessMode): string {
  if (mode === "Push") return `Great recovery (${score}/100) — you're primed to push today.`;
  if (mode === "Cruise") return `Moderate readiness (${score}/100) — maintain your usual pace.`;
  return `Low readiness (${score}/100) — protect your energy and rest more today.`;
}

export function calculateReadiness(
  metrics: HealthMetrics,
  events: CalendarEvent[],
  baselineStepGoal: number
): ReadinessScore {
  const sleepScore = Math.round(computeSleepScore(metrics));
  const hrvScore = Math.round(computeHrvScore(metrics));
  const calendarLoadScore = Math.round(computeCalendarLoadScore(events));

  const score = Math.round(
    sleepScore * 0.4 + hrvScore * 0.35 + calendarLoadScore * 0.25
  );

  const mode = deriveMode(score);

  return {
    employeeId: metrics.employeeId,
    date: metrics.date,
    score,
    mode,
    components: { sleepScore, hrvScore, calendarLoadScore },
    recommendedStepTarget: recommendedSteps(mode, baselineStepGoal),
    summary: summarize(score, mode),
  };
}
