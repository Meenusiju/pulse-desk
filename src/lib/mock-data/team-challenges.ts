import type { TeamChallenge, RewardCatalogueItem } from "@/lib/types";

function dateStr(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split("T")[0];
}

export const teamChallenges: TeamChallenge[] = [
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
      { name: "HR", score: 87400, rank: 3 },
    ],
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
      { name: "HR", score: 143, rank: 5 },
    ],
  },
];

export const rewardCatalogue: RewardCatalogueItem[] = [
  {
    id: "rwd_001",
    name: "Extra Leave Day",
    description: "One additional paid day off, to be taken within 3 months",
    pointCost: 5000,
    category: "time-off",
  },
  {
    id: "rwd_002",
    name: "Shopping Voucher",
    description: "$50 voucher redeemable at major retailers",
    pointCost: 3500,
    category: "voucher",
  },
  {
    id: "rwd_003",
    name: "Gym Session",
    description: "One premium gym session at a partner facility",
    pointCost: 1200,
    category: "wellness",
  },
  {
    id: "rwd_004",
    name: "Healthy Lunch Credit",
    description: "$20 credit at healthy restaurant partners",
    pointCost: 800,
    category: "food",
  },
];
