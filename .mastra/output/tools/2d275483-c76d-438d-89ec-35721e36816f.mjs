import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import { g as getEventsForEmployee } from '../calendar-events.mjs';

const employees = [
  {
    id: "emp_001",
    name: "Alex Chen",
    department: "Engineering",
    role: "Senior Engineer",
    chronotype: "early-bird",
    dietaryPreference: "omnivore",
    baselineStepGoal: 1e4,
    avatarInitials: "AC",
    pointBalance: 4200
  },
  {
    id: "emp_002",
    name: "Priya Nair",
    department: "Marketing",
    role: "Campaign Manager",
    chronotype: "neutral",
    dietaryPreference: "vegetarian",
    baselineStepGoal: 8e3,
    avatarInitials: "PN",
    pointBalance: 2800
  },
  {
    id: "emp_003",
    name: "Sam Okafor",
    department: "HR",
    role: "HR Business Partner",
    chronotype: "night-owl",
    dietaryPreference: "vegan",
    baselineStepGoal: 7500,
    avatarInitials: "SO",
    pointBalance: 1100
  }
];
function getEmployee(id) {
  return employees.find((e) => e.id === id);
}

function daysAgo(n) {
  const d = /* @__PURE__ */ new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().split("T")[0];
}
function seeded(seed) {
  const x = Math.sin(seed + 1) * 1e4;
  return x - Math.floor(x);
}
function sr(seed, min, max) {
  return min + seeded(seed) * (max - min);
}
const alexMetrics = Array.from({ length: 30 }, (_, i) => ({
  employeeId: "emp_001",
  date: daysAgo(i),
  sleepHours: Math.round(sr(i * 3 + 1, 7.5, 8.3) * 10) / 10,
  sleepQualityScore: Math.round(sr(i * 3 + 2, 78, 90)),
  hrv: Math.round(sr(i * 3 + 3, 58, 68)),
  hrvBaseline: 60,
  steps: Math.round(sr(i * 3 + 4, 9500, 11e3)),
  activeMinutes: Math.round(sr(i * 3 + 5, 45, 65)),
  restingHeartRate: Math.round(sr(i * 3 + 6, 58, 63))
}));
const priyaMetrics = Array.from({ length: 30 }, (_, i) => ({
  employeeId: "emp_002",
  date: daysAgo(i),
  sleepHours: Math.round(sr(i * 3 + 7, 6.2, 6.8) * 10) / 10,
  sleepQualityScore: Math.round(sr(i * 3 + 8, 62, 72)),
  hrv: Math.round(sr(i * 3 + 9, 42, 50)),
  hrvBaseline: 46,
  steps: Math.round(sr(i * 3 + 10, 6e3, 8e3)),
  activeMinutes: Math.round(sr(i * 3 + 11, 28, 43)),
  restingHeartRate: Math.round(sr(i * 3 + 12, 68, 74))
}));
const samMetrics = Array.from({ length: 30 }, (_, i) => ({
  employeeId: "emp_003",
  date: daysAgo(i),
  sleepHours: Math.round(sr(i * 3 + 13, 5.2, 6) * 10) / 10,
  sleepQualityScore: Math.round(sr(i * 3 + 14, 48, 60)),
  hrv: Math.round(sr(i * 3 + 15, 28, 34)),
  hrvBaseline: 38,
  steps: Math.round(sr(i * 3 + 16, 3500, 5e3)),
  activeMinutes: Math.round(sr(i * 3 + 17, 12, 22)),
  restingHeartRate: Math.round(sr(i * 3 + 18, 76, 84))
}));
const allHealthMetrics = [
  ...alexMetrics,
  ...priyaMetrics,
  ...samMetrics
];
function getTodayMetrics(employeeId) {
  const today = (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
  return allHealthMetrics.find((m) => m.employeeId === employeeId && m.date === today) ?? allHealthMetrics.find((m) => m.employeeId === employeeId);
}

const WORK_START_HOUR = 8;
const WORK_END_HOUR = 18;
const WORK_MINUTES = (WORK_END_HOUR - WORK_START_HOUR) * 60;
function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}
function computeSleepScore(metrics) {
  const hoursScore = clamp((metrics.sleepHours - 5) / 3 * 100, 0, 100);
  return hoursScore * 0.6 + metrics.sleepQualityScore * 0.4;
}
function computeHrvScore(metrics) {
  if (metrics.hrvBaseline === 0) return 50;
  const ratio = metrics.hrv / metrics.hrvBaseline;
  return clamp((ratio - 0.5) / 1 * 100, 0, 100);
}
function computeCalendarLoadScore(events) {
  const today = (/* @__PURE__ */ new Date()).toDateString();
  let busyMinutes = 0;
  for (const evt of events) {
    const start = new Date(evt.startTime);
    const end = new Date(evt.endTime);
    if (start.toDateString() !== today) continue;
    const startMin = Math.max(start.getHours() * 60 + start.getMinutes(), WORK_START_HOUR * 60);
    const endMin = Math.min(end.getHours() * 60 + end.getMinutes(), WORK_END_HOUR * 60);
    if (endMin > startMin) busyMinutes += endMin - startMin;
  }
  const loadFraction = clamp(busyMinutes / WORK_MINUTES, 0, 1);
  return (1 - loadFraction) * 100;
}
function deriveMode(score) {
  if (score >= 70) return "Push";
  if (score < 50) return "Protect";
  return "Cruise";
}
function recommendedSteps(mode, baselineGoal) {
  switch (mode) {
    case "Push":
      return Math.round(baselineGoal * 1.2);
    case "Cruise":
      return baselineGoal;
    case "Protect":
      return Math.round(baselineGoal * 0.6);
  }
}
function summarize(score, mode) {
  if (mode === "Push") return `Great recovery (${score}/100) \u2014 you're primed to push today.`;
  if (mode === "Cruise") return `Moderate readiness (${score}/100) \u2014 maintain your usual pace.`;
  return `Low readiness (${score}/100) \u2014 protect your energy and rest more today.`;
}
function calculateReadiness(metrics, events, baselineStepGoal) {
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
    summary: summarize(score, mode)
  };
}

const getEmployeeReadiness = createTool({
  id: "get_employee_readiness",
  description: "Retrieve the current readiness score and wellness metrics for an employee. Returns sleep quality, HRV score, calendar load, overall readiness (0-100), and recommended mode (Push/Cruise/Protect).",
  inputSchema: z.object({
    employeeId: z.string().describe("The employee ID, e.g. emp_001")
  }),
  outputSchema: z.object({
    employeeName: z.string(),
    department: z.string(),
    score: z.number(),
    mode: z.enum(["Push", "Cruise", "Protect"]),
    components: z.object({
      sleepScore: z.number(),
      hrvScore: z.number(),
      calendarLoadScore: z.number()
    }),
    recommendedStepTarget: z.number(),
    summary: z.string(),
    rawMetrics: z.object({
      sleepHours: z.number(),
      hrv: z.number(),
      hrvBaseline: z.number(),
      steps: z.number(),
      restingHeartRate: z.number()
    })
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
        restingHeartRate: metrics.restingHeartRate
      }
    };
  }
});

export { getEmployeeReadiness };
