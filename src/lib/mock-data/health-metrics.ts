import type { HealthMetrics } from "@/lib/types";

function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().split("T")[0];
}

// Alex Chen — high readiness (~82, Push mode)
const alexMetrics: HealthMetrics[] = Array.from({ length: 30 }, (_, i) => ({
  employeeId: "emp_001",
  date: daysAgo(i),
  sleepHours: 7.5 + Math.random() * 0.8,
  sleepQualityScore: 78 + Math.floor(Math.random() * 12),
  hrv: 58 + Math.floor(Math.random() * 10),
  hrvBaseline: 60,
  steps: 9500 + Math.floor(Math.random() * 1500),
  activeMinutes: 45 + Math.floor(Math.random() * 20),
  restingHeartRate: 58 + Math.floor(Math.random() * 5),
}));

// Priya Nair — medium readiness (~61, Cruise mode)
const priyaMetrics: HealthMetrics[] = Array.from({ length: 30 }, (_, i) => ({
  employeeId: "emp_002",
  date: daysAgo(i),
  sleepHours: 6.2 + Math.random() * 0.6,
  sleepQualityScore: 62 + Math.floor(Math.random() * 10),
  hrv: 42 + Math.floor(Math.random() * 8),
  hrvBaseline: 46,
  steps: 6000 + Math.floor(Math.random() * 2000),
  activeMinutes: 28 + Math.floor(Math.random() * 15),
  restingHeartRate: 68 + Math.floor(Math.random() * 6),
}));

// Sam Okafor — low readiness (~38, Protect mode)
const samMetrics: HealthMetrics[] = Array.from({ length: 30 }, (_, i) => ({
  employeeId: "emp_003",
  date: daysAgo(i),
  sleepHours: 5.2 + Math.random() * 0.8,
  sleepQualityScore: 48 + Math.floor(Math.random() * 12),
  hrv: 28 + Math.floor(Math.random() * 6),
  hrvBaseline: 38,
  steps: 3500 + Math.floor(Math.random() * 1500),
  activeMinutes: 12 + Math.floor(Math.random() * 10),
  restingHeartRate: 76 + Math.floor(Math.random() * 8),
}));

export const allHealthMetrics: HealthMetrics[] = [
  ...alexMetrics,
  ...priyaMetrics,
  ...samMetrics,
];

export function getTodayMetrics(employeeId: string): HealthMetrics | undefined {
  const today = new Date().toISOString().split("T")[0];
  return allHealthMetrics.find(
    (m) => m.employeeId === employeeId && m.date === today
  ) ?? allHealthMetrics.find((m) => m.employeeId === employeeId);
}
