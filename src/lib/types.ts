// All shared TypeScript types for PulseDesk

export type ChronoType = "early-bird" | "night-owl" | "neutral";
export type DietaryPreference = "omnivore" | "vegetarian" | "vegan" | "gluten-free";
export type Department = "Engineering" | "Marketing" | "HR" | "Operations" | "Finance";
export type ReadinessMode = "Push" | "Cruise" | "Protect";
export type MoodLevel = 1 | 2 | 3 | 4 | 5;
export type BurnoutRiskLevel = "low" | "medium" | "high" | "critical";
export type NotificationChannel = "in-app" | "email-simulation" | "slack-simulation";
export type NotificationType = "break-reminder" | "challenge-update" | "coach-nudge" | "morning-brief";
export type ChallengeType = "step-race" | "hydration-month" | "break-streak" | "custom";
export type ChallengeScope = "company" | "department";

export interface Employee {
  id: string;
  name: string;
  department: Department;
  role: string;
  chronotype: ChronoType;
  dietaryPreference: DietaryPreference;
  baselineStepGoal: number;
  avatarInitials: string;
  pointBalance: number;
}

export interface HealthMetrics {
  employeeId: string;
  date: string;
  sleepHours: number;
  sleepQualityScore: number;
  hrv: number;
  hrvBaseline: number;
  steps: number;
  activeMinutes: number;
  restingHeartRate: number;
}

export interface ReadinessScore {
  employeeId: string;
  date: string;
  score: number;
  mode: ReadinessMode;
  components: {
    sleepScore: number;
    hrvScore: number;
    calendarLoadScore: number;
  };
  recommendedStepTarget: number;
  summary: string;
}

export interface CalendarEvent {
  employeeId: string;
  id: string;
  title: string;
  startTime: string;
  endTime: string;
  isBlocked: boolean;
}

export interface CalendarGap {
  employeeId: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  suggestedActivity: string;
}

export interface ActivityMetrics {
  employeeId: string;
  date: string;
  steps: number;
  stepTarget: number;
  hydrationUnits: number;
  hydrationGoal: number;
  screenTimeMinutes: number;
  lastBreakMinutesAgo: number;
  breakCompliant: boolean;
  mood: MoodLevel | null;
}

export interface ChallengeParticipant {
  name: string;
  score: number;
  rank: number;
}

export interface TeamChallenge {
  id: string;
  title: string;
  type: ChallengeType;
  scope: ChallengeScope;
  unit: string;
  startDate: string;
  endDate: string;
  leaderboard: ChallengeParticipant[];
  participationRate: number;
  prizeDescription: string;
}

export interface RewardCatalogueItem {
  id: string;
  name: string;
  description: string;
  pointCost: number;
  category: "time-off" | "voucher" | "wellness" | "food";
}

export interface DepartmentWellnessAggregate {
  department: Department;
  weekStartDate: string;
  engagementRate: number;
  avgReadinessScore: number;
  burnoutRiskLevel: BurnoutRiskLevel;
  weeksDeclineStreak: number;
  challengeParticipationRate: number;
}

export interface ROILineItem {
  label: string;
  assumption: string;
  estimatedSaving: number;
}

export interface ROISummary {
  annualInvestmentUSD: number;
  lineItems: ROILineItem[];
  totalEstimatedValueUSD: number;
  netROIMultiplier: number;
  disclaimerText: string;
}

export interface WellnessNotification {
  id: string;
  employeeId: string;
  type: NotificationType;
  channel: NotificationChannel;
  message: string;
  sentAt: string;
  deliveryStatus: "delivered" | "simulated";
}
