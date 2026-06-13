import type { HealthMetrics } from "@/lib/types";

function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().split("T")[0];
}

// Deterministic pseudo-random — same values on server and client
function seeded(seed: number): number {
  const x = Math.sin(seed + 1) * 10000;
  return x - Math.floor(x);
}

function sr(seed: number, min: number, max: number): number {
  return min + seeded(seed) * (max - min);
}

// Alex Chen — high readiness (~82, Push mode): good sleep 7.5–8.3h, HRV 58–68
const alexMetrics: HealthMetrics[] = Array.from({ length: 30 }, (_, i) => ({
  employeeId: "emp_001",
  date: daysAgo(i),
  sleepHours: Math.round(sr(i * 3 + 1, 7.5, 8.3) * 10) / 10,
  sleepQualityScore: Math.round(sr(i * 3 + 2, 78, 90)),
  hrv: Math.round(sr(i * 3 + 3, 58, 68)),
  hrvBaseline: 60,
  steps: Math.round(sr(i * 3 + 4, 9500, 11000)),
  activeMinutes: Math.round(sr(i * 3 + 5, 45, 65)),
  restingHeartRate: Math.round(sr(i * 3 + 6, 58, 63)),
}));

// Priya Nair — medium readiness (~61, Cruise mode): moderate sleep 6.2–6.8h, HRV 42–50
const priyaMetrics: HealthMetrics[] = Array.from({ length: 30 }, (_, i) => ({
  employeeId: "emp_002",
  date: daysAgo(i),
  sleepHours: Math.round(sr(i * 3 + 7, 6.2, 6.8) * 10) / 10,
  sleepQualityScore: Math.round(sr(i * 3 + 8, 62, 72)),
  hrv: Math.round(sr(i * 3 + 9, 42, 50)),
  hrvBaseline: 46,
  steps: Math.round(sr(i * 3 + 10, 6000, 8000)),
  activeMinutes: Math.round(sr(i * 3 + 11, 28, 43)),
  restingHeartRate: Math.round(sr(i * 3 + 12, 68, 74)),
}));

// Sam Okafor — low readiness (~38, Protect mode): poor sleep 5.2–6.0h, HRV 28–34
const samMetrics: HealthMetrics[] = Array.from({ length: 30 }, (_, i) => ({
  employeeId: "emp_003",
  date: daysAgo(i),
  sleepHours: Math.round(sr(i * 3 + 13, 5.2, 6.0) * 10) / 10,
  sleepQualityScore: Math.round(sr(i * 3 + 14, 48, 60)),
  hrv: Math.round(sr(i * 3 + 15, 28, 34)),
  hrvBaseline: 38,
  steps: Math.round(sr(i * 3 + 16, 3500, 5000)),
  activeMinutes: Math.round(sr(i * 3 + 17, 12, 22)),
  restingHeartRate: Math.round(sr(i * 3 + 18, 76, 84)),
}));

export const allHealthMetrics: HealthMetrics[] = [
  ...alexMetrics,
  ...priyaMetrics,
  ...samMetrics,
];

export function getTodayMetrics(employeeId: string): HealthMetrics | undefined {
  const today = new Date().toISOString().split("T")[0];
  return (
    allHealthMetrics.find((m) => m.employeeId === employeeId && m.date === today) ??
    allHealthMetrics.find((m) => m.employeeId === employeeId)
  );
}
