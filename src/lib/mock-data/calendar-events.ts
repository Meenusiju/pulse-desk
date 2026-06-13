import type { CalendarEvent } from "@/lib/types";

function todayAt(hour: number, minute = 0): string {
  const d = new Date();
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

// Alex Chen — 2 morning meetings, gap at noon (Push mode demo)
const alexEvents: CalendarEvent[] = [
  {
    employeeId: "emp_001",
    id: "evt_001_1",
    title: "Sprint Planning",
    startTime: todayAt(9, 0),
    endTime: todayAt(10, 0),
    isBlocked: false,
  },
  {
    employeeId: "emp_001",
    id: "evt_001_2",
    title: "Architecture Review",
    startTime: todayAt(10, 30),
    endTime: todayAt(11, 30),
    isBlocked: false,
  },
  {
    employeeId: "emp_001",
    id: "evt_001_3",
    title: "1:1 with Manager",
    startTime: todayAt(14, 0),
    endTime: todayAt(14, 30),
    isBlocked: false,
  },
];

// Priya Nair — back-to-back morning, one afternoon gap (Cruise mode demo)
const priyaEvents: CalendarEvent[] = [
  {
    employeeId: "emp_002",
    id: "evt_002_1",
    title: "Campaign Kickoff",
    startTime: todayAt(9, 0),
    endTime: todayAt(10, 0),
    isBlocked: false,
  },
  {
    employeeId: "emp_002",
    id: "evt_002_2",
    title: "Stakeholder Sync",
    startTime: todayAt(10, 0),
    endTime: todayAt(11, 0),
    isBlocked: false,
  },
  {
    employeeId: "emp_002",
    id: "evt_002_3",
    title: "Creative Review",
    startTime: todayAt(11, 0),
    endTime: todayAt(12, 0),
    isBlocked: false,
  },
  {
    employeeId: "emp_002",
    id: "evt_002_4",
    title: "Budget Meeting",
    startTime: todayAt(15, 0),
    endTime: todayAt(16, 0),
    isBlocked: false,
  },
];

// Sam Okafor — one early meeting, mostly free (Protect mode demo — no gaps missing)
const samEvents: CalendarEvent[] = [
  {
    employeeId: "emp_003",
    id: "evt_003_1",
    title: "HR Leadership Standup",
    startTime: todayAt(9, 0),
    endTime: todayAt(9, 30),
    isBlocked: false,
  },
  {
    employeeId: "emp_003",
    id: "evt_003_2",
    title: "Performance Review Prep",
    startTime: todayAt(14, 0),
    endTime: todayAt(15, 30),
    isBlocked: false,
  },
];

export const allCalendarEvents: CalendarEvent[] = [
  ...alexEvents,
  ...priyaEvents,
  ...samEvents,
];

export function getEventsForEmployee(employeeId: string): CalendarEvent[] {
  return allCalendarEvents
    .filter((e) => e.employeeId === employeeId)
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
}
