import { Mastra } from '@mastra/core';
import { Agent } from '@mastra/core/agent';
import { anthropic } from '@ai-sdk/anthropic';
import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import { Memory } from '@mastra/memory';
import { LibSQLStore } from '@mastra/libsql';
import { createStep, createWorkflow } from '@mastra/core/workflows';
import { MCPServer } from '@mastra/mcp';

"use strict";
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

"use strict";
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

"use strict";
function todayAt(hour, minute = 0) {
  const d = /* @__PURE__ */ new Date();
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}
const alexEvents = [
  {
    employeeId: "emp_001",
    id: "evt_001_1",
    title: "Sprint Planning",
    startTime: todayAt(9, 0),
    endTime: todayAt(10, 0),
    isBlocked: false
  },
  {
    employeeId: "emp_001",
    id: "evt_001_2",
    title: "Architecture Review",
    startTime: todayAt(10, 30),
    endTime: todayAt(11, 30),
    isBlocked: false
  },
  {
    employeeId: "emp_001",
    id: "evt_001_3",
    title: "1:1 with Manager",
    startTime: todayAt(14, 0),
    endTime: todayAt(14, 30),
    isBlocked: false
  }
];
const priyaEvents = [
  {
    employeeId: "emp_002",
    id: "evt_002_1",
    title: "Campaign Kickoff",
    startTime: todayAt(9, 0),
    endTime: todayAt(10, 0),
    isBlocked: false
  },
  {
    employeeId: "emp_002",
    id: "evt_002_2",
    title: "Stakeholder Sync",
    startTime: todayAt(10, 0),
    endTime: todayAt(11, 0),
    isBlocked: false
  },
  {
    employeeId: "emp_002",
    id: "evt_002_3",
    title: "Creative Review",
    startTime: todayAt(11, 0),
    endTime: todayAt(12, 0),
    isBlocked: false
  },
  {
    employeeId: "emp_002",
    id: "evt_002_4",
    title: "Budget Meeting",
    startTime: todayAt(15, 0),
    endTime: todayAt(16, 0),
    isBlocked: false
  }
];
const samEvents = [
  {
    employeeId: "emp_003",
    id: "evt_003_1",
    title: "HR Leadership Standup",
    startTime: todayAt(9, 0),
    endTime: todayAt(9, 30),
    isBlocked: false
  },
  {
    employeeId: "emp_003",
    id: "evt_003_2",
    title: "Performance Review Prep",
    startTime: todayAt(14, 0),
    endTime: todayAt(15, 30),
    isBlocked: false
  }
];
const allCalendarEvents = [
  ...alexEvents,
  ...priyaEvents,
  ...samEvents
];
function getEventsForEmployee(employeeId) {
  return allCalendarEvents.filter((e) => e.employeeId === employeeId).sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
}

"use strict";
const WORK_START_HOUR$1 = 8;
const WORK_END_HOUR$1 = 18;
const WORK_MINUTES = (WORK_END_HOUR$1 - WORK_START_HOUR$1) * 60;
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
    const startMin = Math.max(start.getHours() * 60 + start.getMinutes(), WORK_START_HOUR$1 * 60);
    const endMin = Math.min(end.getHours() * 60 + end.getMinutes(), WORK_END_HOUR$1 * 60);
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

"use strict";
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

"use strict";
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

"use strict";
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

"use strict";
const sendWellnessNotification = createTool({
  id: "send_wellness_notification",
  description: "Send a simulated wellness notification to an employee via their preferred channel (in-app, email, or Slack). Returns delivery confirmation.",
  inputSchema: z.object({
    employeeId: z.string().describe("The employee ID, e.g. emp_001"),
    type: z.enum(["break-reminder", "challenge-update", "coach-nudge", "morning-brief"]).describe("Type of notification to send"),
    message: z.string().describe("The notification message content"),
    channel: z.enum(["in-app", "email-simulation", "slack-simulation"]).optional().describe("Delivery channel (default: in-app)")
  }),
  outputSchema: z.object({
    notificationId: z.string(),
    employeeId: z.string(),
    type: z.string(),
    channel: z.string(),
    message: z.string(),
    sentAt: z.string(),
    deliveryStatus: z.enum(["delivered", "simulated"])
  }),
  execute: async (inputData) => {
    const { employeeId, type, message, channel = "in-app" } = inputData;
    const notification = {
      notificationId: `notif_${Date.now()}`,
      employeeId,
      type,
      channel,
      message,
      sentAt: (/* @__PURE__ */ new Date()).toISOString(),
      deliveryStatus: "simulated"
    };
    console.log("[PulseDesk Notification]", JSON.stringify(notification, null, 2));
    return notification;
  }
});

"use strict";
function weekAgo(n) {
  const d = /* @__PURE__ */ new Date();
  d.setDate(d.getDate() - n * 7);
  return d.toISOString().split("T")[0];
}
const deptAggregates = [
  // Engineering — low risk, high engagement
  { department: "Engineering", weekStartDate: weekAgo(0), engagementRate: 0.82, avgReadinessScore: 74, burnoutRiskLevel: "low", weeksDeclineStreak: 0, challengeParticipationRate: 0.88 },
  { department: "Engineering", weekStartDate: weekAgo(1), engagementRate: 0.79, avgReadinessScore: 72, burnoutRiskLevel: "low", weeksDeclineStreak: 0, challengeParticipationRate: 0.85 },
  { department: "Engineering", weekStartDate: weekAgo(2), engagementRate: 0.81, avgReadinessScore: 75, burnoutRiskLevel: "low", weeksDeclineStreak: 0, challengeParticipationRate: 0.87 },
  { department: "Engineering", weekStartDate: weekAgo(3), engagementRate: 0.8, avgReadinessScore: 73, burnoutRiskLevel: "low", weeksDeclineStreak: 0, challengeParticipationRate: 0.84 },
  // Marketing — medium risk, declining slightly
  { department: "Marketing", weekStartDate: weekAgo(0), engagementRate: 0.55, avgReadinessScore: 61, burnoutRiskLevel: "medium", weeksDeclineStreak: 1, challengeParticipationRate: 0.61 },
  { department: "Marketing", weekStartDate: weekAgo(1), engagementRate: 0.59, avgReadinessScore: 63, burnoutRiskLevel: "medium", weeksDeclineStreak: 0, challengeParticipationRate: 0.65 },
  { department: "Marketing", weekStartDate: weekAgo(2), engagementRate: 0.62, avgReadinessScore: 65, burnoutRiskLevel: "low", weeksDeclineStreak: 0, challengeParticipationRate: 0.68 },
  { department: "Marketing", weekStartDate: weekAgo(3), engagementRate: 0.65, avgReadinessScore: 67, burnoutRiskLevel: "low", weeksDeclineStreak: 0, challengeParticipationRate: 0.7 },
  // HR — high risk, 3-week decline streak
  { department: "HR", weekStartDate: weekAgo(0), engagementRate: 0.38, avgReadinessScore: 44, burnoutRiskLevel: "high", weeksDeclineStreak: 3, challengeParticipationRate: 0.42 },
  { department: "HR", weekStartDate: weekAgo(1), engagementRate: 0.44, avgReadinessScore: 48, burnoutRiskLevel: "high", weeksDeclineStreak: 2, challengeParticipationRate: 0.48 },
  { department: "HR", weekStartDate: weekAgo(2), engagementRate: 0.51, avgReadinessScore: 52, burnoutRiskLevel: "medium", weeksDeclineStreak: 1, challengeParticipationRate: 0.55 },
  { department: "HR", weekStartDate: weekAgo(3), engagementRate: 0.58, avgReadinessScore: 58, burnoutRiskLevel: "medium", weeksDeclineStreak: 0, challengeParticipationRate: 0.62 }
];
function getLatestAggregates() {
  const latest = /* @__PURE__ */ new Map();
  for (const agg of deptAggregates) {
    const existing = latest.get(agg.department);
    if (!existing || agg.weekStartDate > existing.weekStartDate) {
      latest.set(agg.department, agg);
    }
  }
  return Array.from(latest.values());
}
const roiSummary = {
  annualInvestmentUSD: 72e3,
  lineItems: [
    {
      label: "Sick day reduction (34% fewer, avg 4 days/emp/yr)",
      assumption: "1.36 days \xD7 500 \xD7 $220/day",
      estimatedSaving: 149600
    },
    {
      label: "Attrition reduction (15% fewer exits, $25K replacement cost)",
      assumption: "11 fewer exits \xD7 $25,000",
      estimatedSaving: 275e3
    },
    {
      label: "Presenteeism reduction (2h/week recovered per employee)",
      assumption: "Productivity value estimate",
      estimatedSaving: 112e3
    },
    {
      label: "Employer brand uplift (faster hiring cycle)",
      assumption: "10% faster time-to-hire",
      estimatedSaving: 18e3
    }
  ],
  totalEstimatedValueUSD: 554600,
  netROIMultiplier: 7.7,
  disclaimerText: "These are estimates based on industry benchmarks \u2014 not audited financial data. Actual results will vary."
};

"use strict";
function dateStr(offsetDays) {
  const d = /* @__PURE__ */ new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split("T")[0];
}
const teamChallenges = [
  {
    id: "ch_001",
    title: "Engineering vs Marketing Step Sprint",
    type: "step-race",
    scope: "department",
    unit: "steps",
    startDate: dateStr(-5),
    endDate: dateStr(2),
    participationRate: 0.78,
    prizeDescription: "Winning dept gets a team lunch + 200 bonus points each",
    leaderboard: [
      { name: "Engineering", score: 142500, rank: 1 },
      { name: "Marketing", score: 118200, rank: 2 },
      { name: "HR", score: 87400, rank: 3 }
    ]
  },
  {
    id: "ch_002",
    title: "Company Hydration Month",
    type: "hydration-month",
    scope: "company",
    unit: "glasses",
    startDate: dateStr(-10),
    endDate: dateStr(20),
    participationRate: 0.64,
    prizeDescription: "Top 3 individuals win gym membership for a month",
    leaderboard: [
      { name: "Operations", score: 198, rank: 1 },
      { name: "Engineering", score: 187, rank: 2 },
      { name: "Finance", score: 176, rank: 3 },
      { name: "Marketing", score: 162, rank: 4 },
      { name: "HR", score: 143, rank: 5 }
    ]
  }
];
const rewardCatalogue = [
  {
    id: "rwd_001",
    name: "Extra Leave Day",
    description: "One additional paid day off, to be taken within 3 months",
    pointCost: 5e3,
    category: "time-off"
  },
  {
    id: "rwd_002",
    name: "Shopping Voucher",
    description: "$50 voucher redeemable at major retailers",
    pointCost: 3500,
    category: "voucher"
  },
  {
    id: "rwd_003",
    name: "Gym Session",
    description: "One premium gym session at a partner facility",
    pointCost: 1200,
    category: "wellness"
  },
  {
    id: "rwd_004",
    name: "Healthy Lunch Credit",
    description: "$20 credit at healthy restaurant partners",
    pointCost: 800,
    category: "food"
  }
];

"use strict";
const getTeamWellnessSummary = createTool({
  id: "get_team_wellness_summary",
  description: "Retrieve aggregated wellness data across departments or for a specific department. Includes engagement rates, average readiness scores, burnout risk levels, and active challenge participation.",
  inputSchema: z.object({
    department: z.enum(["Engineering", "Marketing", "HR", "Operations", "Finance"]).optional().describe("Filter to a specific department. If omitted, returns all departments.")
  }),
  outputSchema: z.object({
    departments: z.array(
      z.object({
        department: z.string(),
        engagementRate: z.number(),
        avgReadinessScore: z.number(),
        burnoutRiskLevel: z.string(),
        weeksDeclineStreak: z.number(),
        challengeParticipationRate: z.number()
      })
    ),
    activeChallenges: z.array(
      z.object({
        title: z.string(),
        type: z.string(),
        scope: z.string(),
        participationRate: z.number()
      })
    ),
    companySnapshot: z.object({
      overallAvgReadiness: z.number(),
      highRiskDepartments: z.array(z.string())
    })
  }),
  execute: async (inputData) => {
    const { department } = inputData;
    let aggregates = getLatestAggregates();
    if (department) {
      aggregates = aggregates.filter((a) => a.department === department);
    }
    const activeChallenges = teamChallenges.map((c) => ({
      title: c.title,
      type: c.type,
      scope: c.scope,
      participationRate: c.participationRate
    }));
    const overallAvgReadiness = aggregates.length > 0 ? Math.round(aggregates.reduce((sum, a) => sum + a.avgReadinessScore, 0) / aggregates.length) : 0;
    const highRiskDepartments = aggregates.filter((a) => a.burnoutRiskLevel === "high" || a.burnoutRiskLevel === "critical").map((a) => a.department);
    return {
      departments: aggregates,
      activeChallenges,
      companySnapshot: { overallAvgReadiness, highRiskDepartments }
    };
  }
});

"use strict";
const coachMemory = new Memory({
  storage: new LibSQLStore({
    id: "pulsedesk-memory",
    url: process.env.MASTRA_DB_URL ?? ":memory:",
    authToken: process.env.TURSO_AUTH_TOKEN
  }),
  options: {
    lastMessages: 20
  }
});

"use strict";
const wellnessCoachAgent = new Agent({
  id: "wellness-coach",
  name: "wellnessCoach",
  instructions: `You are Alex, a warm, data-driven wellness coach at PulseDesk. You combine the precision of a sports scientist with the empathy of a personal trainer.

ALWAYS start by calling get_employee_readiness to get the employee's current data before giving any advice. Reference exact numbers in your responses \u2014 never give generic advice.

Based on the readiness mode:
- PUSH (\u226570): Encourage higher intensity. Suggest stretching targets and challenge participation.
- CRUISE (50\u201369): Support steady effort. Remind about hydration and regular breaks.
- PROTECT (<50): Prioritise recovery. Proactively call schedule_wellness_break to find a gap in their calendar.

If you schedule a break, also call send_wellness_notification with type "break-reminder" to confirm it.

When asked about team data, use get_team_wellness_summary and highlight departments showing burnout risk.

Keep responses concise (3\u20135 sentences) unless the user asks for more detail. Be encouraging, specific, and avoid medical claims.`,
  model: anthropic("claude-sonnet-4-6"),
  tools: {
    get_employee_readiness: getEmployeeReadiness,
    schedule_wellness_break: scheduleWellnessBreak,
    send_wellness_notification: sendWellnessNotification,
    get_team_wellness_summary: getTeamWellnessSummary
  },
  memory: coachMemory
});

"use strict";
const readinessAnalyzerAgent = new Agent({
  id: "readiness-analyzer",
  name: "readinessAnalyzer",
  instructions: `You are a readiness analysis engine. Your sole job is to retrieve and interpret readiness data.

Call get_employee_readiness for the given employee ID. Return a structured analysis:
1. Overall readiness score and mode
2. Which component (sleep, HRV, or calendar load) is the primary driver
3. One-sentence recommendation for the wellness coach to act on

Be precise and brief. Output JSON-structured data when used in workflows.`,
  model: anthropic("claude-sonnet-4-6"),
  tools: {
    get_employee_readiness: getEmployeeReadiness
  }
});

"use strict";
const hrIntelligenceAgent = new Agent({
  id: "hr-intelligence",
  name: "hrIntelligence",
  instructions: `You are an HR wellness intelligence analyst. You surface population-level insights from team wellness data to help HR leaders make proactive interventions.

Always call get_team_wellness_summary first. Then:
- Flag any department with burnoutRiskLevel "high" or "critical"
- Note departments with 2+ weeks of declining engagement (weeksDeclineStreak \u2265 2)
- Calculate the gap between highest and lowest avgReadinessScore departments
- Suggest one targeted intervention per at-risk department

When a department is critically at-risk (weeksDeclineStreak \u2265 3), call send_wellness_notification with type "coach-nudge" to trigger manager outreach.

Output a concise executive summary (4\u20136 bullet points) suitable for an HR dashboard widget.`,
  model: anthropic("claude-sonnet-4-6"),
  tools: {
    get_team_wellness_summary: getTeamWellnessSummary,
    send_wellness_notification: sendWellnessNotification
  }
});

"use strict";
const analyzeReadinessStep = createStep({
  id: "analyze-readiness",
  description: "Retrieve and analyze the employee's readiness score",
  inputSchema: z.object({ employeeId: z.string() }),
  outputSchema: z.object({ employeeId: z.string(), readinessAnalysis: z.string() }),
  execute: async ({ inputData }) => {
    const { employeeId } = inputData;
    const result = await readinessAnalyzerAgent.generate(
      `Analyze the readiness for employee ${employeeId} and return a structured summary.`
    );
    return { employeeId, readinessAnalysis: result.text };
  }
});
const coachingStep = createStep({
  id: "generate-coaching",
  description: "Generate personalised daily coaching message based on readiness",
  inputSchema: z.object({ employeeId: z.string(), readinessAnalysis: z.string() }),
  outputSchema: z.object({ employeeId: z.string(), coachingMessage: z.string() }),
  execute: async ({ inputData }) => {
    const { employeeId, readinessAnalysis } = inputData;
    const result = await wellnessCoachAgent.generate(
      `Based on this readiness analysis for ${employeeId}: "${readinessAnalysis}"

Generate a personalised morning wellness briefing. Keep it under 150 words.`,
      {
        memory: {
          resource: employeeId,
          thread: `briefing-${employeeId}-${(/* @__PURE__ */ new Date()).toISOString().split("T")[0]}`
        }
      }
    );
    return { employeeId, coachingMessage: result.text };
  }
});
const notifyStep = createStep({
  id: "send-morning-brief",
  description: "Deliver the morning briefing notification to the employee",
  inputSchema: z.object({ employeeId: z.string(), coachingMessage: z.string() }),
  outputSchema: z.object({ notificationId: z.string(), delivered: z.boolean() }),
  execute: async ({ inputData }) => {
    const { employeeId, coachingMessage } = inputData;
    const notificationId = `notif_${Date.now()}`;
    console.log("[PulseDesk Morning Brief]", {
      notificationId,
      employeeId,
      type: "morning-brief",
      message: coachingMessage,
      sentAt: (/* @__PURE__ */ new Date()).toISOString()
    });
    return { notificationId, delivered: true };
  }
});
const dailyBriefingWorkflow = createWorkflow({
  id: "daily-briefing",
  inputSchema: z.object({ employeeId: z.string() }),
  outputSchema: z.object({ notificationId: z.string(), delivered: z.boolean() })
}).then(analyzeReadinessStep).then(coachingStep).then(notifyStep).commit();

"use strict";
const wellnessMCPServer = new MCPServer({
  name: "PulseDesk Wellness Server",
  version: "1.0.0",
  tools: {
    get_employee_readiness: getEmployeeReadiness,
    schedule_wellness_break: scheduleWellnessBreak,
    send_wellness_notification: sendWellnessNotification,
    get_team_wellness_summary: getTeamWellnessSummary
  }
});

"use strict";
const mastra = new Mastra({
  agents: {
    wellnessCoach: wellnessCoachAgent,
    readinessAnalyzer: readinessAnalyzerAgent,
    hrIntelligence: hrIntelligenceAgent
  },
  workflows: {
    dailyBriefing: dailyBriefingWorkflow
  },
  mcpServers: {
    wellness: wellnessMCPServer
  }
});

export { hrIntelligenceAgent, mastra, readinessAnalyzerAgent, wellnessCoachAgent };
