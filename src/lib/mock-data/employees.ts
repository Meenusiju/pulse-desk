import type { Employee } from "@/lib/types";

export const employees: Employee[] = [
  {
    id: "emp_001",
    name: "Alex Chen",
    department: "Engineering",
    role: "Senior Engineer",
    chronotype: "early-bird",
    dietaryPreference: "omnivore",
    baselineStepGoal: 10000,
    avatarInitials: "AC",
    pointBalance: 4200,
  },
  {
    id: "emp_002",
    name: "Priya Nair",
    department: "Marketing",
    role: "Campaign Manager",
    chronotype: "neutral",
    dietaryPreference: "vegetarian",
    baselineStepGoal: 8000,
    avatarInitials: "PN",
    pointBalance: 2800,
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
    pointBalance: 1100,
  },
];

export function getEmployee(id: string): Employee | undefined {
  return employees.find((e) => e.id === id);
}
