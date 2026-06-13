# Data Model: PulseDesk Corporate Wellness OS

**Phase 1 — Entity Definitions**
**Date**: 2026-06-13
**Source**: `specs/001-pulsedesk-wellness-os/spec.md` — Key Entities section

All types are defined in `src/lib/types.ts` and imported by mock data files, API routes,
Mastra tools, and React components. No type may be duplicated across files.

---

## Core Types

### Employee

The primary identity entity. Represents one demo user.

```typescript
type ChronoType = "early-bird" | "night-owl" | "neutral";
type DietaryPreference = "omnivore" | "vegetarian" | "vegan" | "gluten-free";
type Department = "Engineering" | "Marketing" | "HR" | "Operations" | "Finance";
type Role = string; // job title

interface Employee {
  id: string;                         // "emp_001", "emp_002", "emp_003"
  name: string;
  department: Department;
  role: Role;
  chronotype: ChronoType;
  dietaryPreference: DietaryPreference;
  baselineStepGoal: number;           // daily step target at full readiness
  avatarInitials: string;             // "AC", "PN", "SO"
}
```

**Seeded employees**:
- `emp_001`: Alex Chen, Engineering, Senior Engineer, early-bird, omnivore, goal 10000
- `emp_002`: Priya Nair, Marketing, Campaign Manager, neutral, vegetarian, goal 8000
- `emp_003`: Sam Okafor, HR, HR Business Partner, night-owl, vegan, goal 7500

---

### HealthMetrics

Daily health data for one employee. Source: wearable (simulated via mock data).

```typescript
interface HealthMetrics {
  employeeId: string;
  date: string;                       // ISO date "YYYY-MM-DD"
  sleepHours: number;                 // 0–12
  sleepQualityScore: number;          // 0–100
  hrv: number;                        // ms, typical 20–80
  hrvBaseline: number;                // employee's rolling 30-day average HRV
  steps: number;                      // steps taken that day
  activeMinutes: number;
  restingHeartRate: number;           // bpm
}
```

---

### ReadinessScore

Computed daily from `HealthMetrics` + `CalendarEvent[]`. Produced by `readiness-calculator.ts`.

```typescript
type ReadinessMode = "Push" | "Cruise" | "Protect";

interface ReadinessScore {
  employeeId: string;
  date: string;
  score: number;                      // 0–100
  mode: ReadinessMode;                // Push ≥70, Protect <50, else Cruise
  components: {
    sleepScore: number;               // 0–100 component contribution
    hrvScore: number;                 // 0–100 component contribution
    calendarLoadScore: number;        // 0–100 (100 = light load)
  };
  recommendedStepTarget: number;      // baselineStepGoal × mode multiplier
  summary: string;                    // short plain-text rationale
}
```

**Readiness score formula**:
```
score = (sleepScore × 0.40) + (hrvScore × 0.35) + (calendarLoadScore × 0.25)

sleepScore    = min(sleepHours / 8, 1) × 100
               + bonus if sleepQualityScore > 75
hrvScore      = min(hrv / hrvBaseline, 1.5) × 67
               (clamped: if hrv > 1.5× baseline, score = 100)
calendarScore = 100 - (meetingCountToday × 10), minimum 0

mode          = score ≥ 70 → Push
                score ≥ 50 → Cruise
                score <  50 → Protect

stepTarget    = baselineStepGoal × (Push: 1.0, Cruise: 0.85, Protect: 0.65)
```

**Boundary rule (from edge cases)**: At tie (score exactly 50), mode = Protect.

---

### CalendarEvent

A scheduled meeting or block for one employee.

```typescript
interface CalendarEvent {
  employeeId: string;
  id: string;
  title: string;
  startTime: Date;
  endTime: Date;
  isBlocked: boolean;                 // wellness break (set by system) vs real meeting
}
```

---

### CalendarGap

A free slot between CalendarEvents. Produced by `calendar-gap-finder.ts`.

```typescript
interface CalendarGap {
  employeeId: string;
  startTime: Date;
  endTime: Date;
  durationMinutes: number;            // must be ≥ 15 to qualify
  suggestedActivity: string;          // "12-min walk", "hydration break", etc.
}
```

**Gap-finding rules** (from spec):
- Minimum duration: 15 minutes
- Suggestions: ≤ 20 min → "hydration break"; 20–30 min → "walk + stretch";
  > 30 min → "outdoor walk"
- If no gap ≥ 15 minutes exists: return empty array (UI shows "No suitable gaps today")

---

### ActivityMetrics

One employee's daily activity totals.

```typescript
type MoodLevel = 1 | 2 | 3 | 4 | 5;  // 1=very low, 5=very high

interface ActivityMetrics {
  employeeId: string;
  date: string;
  steps: number;
  stepTarget: number;                  // = readinessScore.recommendedStepTarget
  hydrationUnits: number;              // glasses consumed (goal: 8)
  hydrationGoal: number;               // always 8 for demo
  screenTimeMinutes: number;           // cumulative screen time today
  lastBreakMinutesAgo: number;         // minutes since last 20-20-20 break
  breakCompliant: boolean;             // true if lastBreakMinutesAgo < 90
  mood: MoodLevel | null;              // null if not yet logged today
}
```

---

### TeamChallenge

A time-bounded wellness competition.

```typescript
type ChallengeType = "step-race" | "hydration-month" | "break-streak" | "custom";
type ChallengeScope = "company" | "department";

interface ChallengeParticipant {
  name: string;                        // department name (anonymized in display)
  score: number;                       // steps, units, or streak days
  rank: number;
}

interface TeamChallenge {
  id: string;
  title: string;
  type: ChallengeType;
  scope: ChallengeScope;
  unit: string;                        // "steps", "glasses", "days"
  startDate: string;
  endDate: string;
  leaderboard: ChallengeParticipant[];
  participationRate: number;           // 0–1, company-wide participation %
  prizeDescription: string;
}
```

**Seeded challenges** (two active):
1. "Engineering vs Marketing Step Sprint" — dept step race, week-long
2. "Company Hydration Month" — company-wide, month-long

---

### RewardCatalogueItem

A redeemable wellness reward.

```typescript
interface RewardCatalogueItem {
  id: string;
  name: string;
  description: string;
  pointCost: number;
  category: "time-off" | "voucher" | "wellness" | "food";
}
```

**Seeded rewards**:
| Name | Cost | Category |
|---|---|---|
| Extra Leave Day | 5000 | time-off |
| Shopping Voucher | 3500 | voucher |
| Gym Session | 1200 | wellness |
| Healthy Lunch Credit | 800 | food |

---

### DepartmentWellnessAggregate

Anonymised weekly rollup for HR dashboard. No individual identifiers.

```typescript
type BurnoutRiskLevel = "low" | "medium" | "high" | "critical";

interface DepartmentWellnessAggregate {
  department: Department;
  weekStartDate: string;
  engagementRate: number;             // 0–1, % of dept actively using PulseDesk
  avgReadinessScore: number;          // 0–100 anonymised average
  burnoutRiskLevel: BurnoutRiskLevel;
  weeksDeclineStreak: number;         // consecutive weeks of declining engagement
  challengeParticipationRate: number; // 0–1
}
```

**Burnout risk thresholds**:
- `low`: engagementRate ≥ 0.7
- `medium`: engagementRate ≥ 0.5
- `high`: engagementRate < 0.5 AND weeksDeclineStreak ≥ 2
- `critical`: weeksDeclineStreak ≥ 4 (triggers attrition warning in HR view)

---

### ROISummary

Estimated financial value of the wellness programme. Clearly labelled as estimates.

```typescript
interface ROILineItem {
  label: string;
  assumption: string;
  estimatedSaving: number;            // USD
}

interface ROISummary {
  annualInvestmentUSD: number;        // 500 employees × $12/mo × 12
  lineItems: ROILineItem[];
  totalEstimatedValueUSD: number;
  netROIMultiplier: number;           // totalEstimatedValue / annualInvestment
  disclaimerText: string;             // "These are estimates based on industry benchmarks"
}
```

---

### WellnessNotification

A message sent (or simulated-sent) to an employee.

```typescript
type NotificationChannel = "in-app" | "email-simulation" | "slack-simulation";
type NotificationType = "break-reminder" | "challenge-update" | "coach-nudge" | "morning-brief";

interface WellnessNotification {
  id: string;
  employeeId: string;
  type: NotificationType;
  channel: NotificationChannel;
  message: string;
  sentAt: Date;
  deliveryStatus: "delivered" | "simulated";
}
```

---

## State Transitions

### ReadinessMode transitions (daily)

```
HealthMetrics (yesterday) + CalendarEvents (today)
    → readiness-calculator.ts
    → ReadinessScore.score
    → ReadinessScore.mode (Push | Cruise | Protect)
    → ActivityMetrics.stepTarget (adjusted)
    → WellnessCoach system context (injected per session)
```

### MoodLevel update (one per day)

```
null (not logged)
    → user taps mood check-in on activity page
    → POST /api/wellness/activity/mood { employeeId, mood: 1-5 }
    → ActivityMetrics.mood updated in mock state
    → UI re-renders immediately
```

### CalendarGap creation (derived, read-only)

```
CalendarEvents[]
    → calendar-gap-finder.ts (on each dashboard load)
    → CalendarGap[] (sorted by startTime)
    → rendered as break suggestions on dashboard
    → passed to wellness coach agent as context
```
