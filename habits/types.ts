export type PlantType = "fern" | "oak" | "flower" | "bamboo" | "willow" | "cactus" | "cherry";
export type PlantStage = "seed" | "sprout" | "sapling" | "young" | "mature" | "flourishing";
export type HabitCategory = "health" | "mind" | "creativity" | "social" | "growth" | "custom";

export interface MicroGoal {
  id: string;
  label: string;
  description: string;
  atomicVersion: string; // The tiny, atomic version
}

export interface HabitCompletion {
  date: string; // YYYY-MM-DD
  completed: boolean;
  timestamp?: number;
  microGoalCompleted?: boolean;
}

export interface Habit {
  id: string;
  name: string;
  description: string;
  category: HabitCategory;
  plantType: PlantType;
  color: string;
  microGoal: MicroGoal;
  completions: HabitCompletion[];
  createdAt: string;
  currentStreak: number;
  longestStreak: number;
  totalCompletions: number;
  lastCompleted?: string;
  position: { x: number; y: number }; // Position in the ecosystem
}

export interface UserStats {
  level: number;
  xp: number;
  xpToNextLevel: number;
  totalDaysTracked: number;
  perfectDays: number; // Days where all habits completed
  longestOverallStreak: number;
  title: string;
}

export interface EcosystemState {
  health: number; // 0-100
  timeOfDay: "dawn" | "day" | "dusk" | "night";
  weather: "clear" | "cloudy" | "rain" | "fog";
  season: "spring" | "summer" | "autumn" | "winter";
}

export const PLANT_COLORS: Record<PlantType, string> = {
  fern: "#4ade80",
  oak: "#22c55e",
  flower: "#f472b6",
  bamboo: "#86efac",
  willow: "#6ee7b7",
  cactus: "#a3e635",
  cherry: "#fb7185",
};

export const CATEGORY_COLORS: Record<HabitCategory, string> = {
  health: "#4ade80",
  mind: "#818cf8",
  creativity: "#f472b6",
  social: "#fb923c",
  growth: "#facc15",
  custom: "#94a3b8",
};

export const LEVEL_TITLES = [
  "Seedling",
  "Sprout",
  "Sapling",
  "Gardener",
  "Cultivator",
  "Grove Keeper",
  "Forest Tender",
  "Nature Sage",
  "Ecosystem Master",
  "Living Legend",
];

export const PLANT_STAGE_THRESHOLDS: Record<PlantStage, number> = {
  seed: 0,
  sprout: 3,
  sapling: 7,
  young: 14,
  mature: 30,
  flourishing: 60,
};

export function getPlantStage(streak: number, totalCompletions: number): PlantStage {
  const score = Math.max(streak * 2, totalCompletions);
  if (score >= 60) return "flourishing";
  if (score >= 30) return "mature";
  if (score >= 14) return "young";
  if (score >= 7) return "sapling";
  if (score >= 3) return "sprout";
  return "seed";
}

export function getLevelFromXP(xp: number): { level: number; progress: number; xpToNext: number } {
  // XP needed per level increases: 100, 200, 350, 550, 800...
  let level = 0;
  let totalNeeded = 0;
  const xpPerLevel = (l: number) => Math.floor(100 * Math.pow(1.4, l));

  while (totalNeeded + xpPerLevel(level) <= xp) {
    totalNeeded += xpPerLevel(level);
    level++;
  }

  const xpInLevel = xp - totalNeeded;
  const xpToNext = xpPerLevel(level);
  return {
    level: Math.min(level, 9),
    progress: Math.min((xpInLevel / xpToNext) * 100, 100),
    xpToNext,
  };
}

export function calculateXP(habits: Habit[]): number {
  return habits.reduce((total, habit) => {
    return (
      total +
      habit.totalCompletions * 10 +
      habit.longestStreak * 5 +
      habit.currentStreak * 3
    );
  }, 0);
}

export const DEFAULT_MICRO_GOALS: Record<HabitCategory, MicroGoal> = {
  health: {
    id: "mg-health",
    label: "Just 5 minutes",
    description: "Do at least 5 minutes of movement",
    atomicVersion: "Put on your workout clothes",
  },
  mind: {
    id: "mg-mind",
    label: "One page",
    description: "Read at least one page",
    atomicVersion: "Open the book",
  },
  creativity: {
    id: "mg-creativity",
    label: "One stroke",
    description: "Create anything, even just a doodle",
    atomicVersion: "Pick up the pen",
  },
  social: {
    id: "mg-social",
    label: "One message",
    description: "Send one meaningful message",
    atomicVersion: "Open the contact",
  },
  growth: {
    id: "mg-growth",
    label: "One insight",
    description: "Learn or reflect on one thing",
    atomicVersion: "Open your journal",
  },
  custom: {
    id: "mg-custom",
    label: "Just start",
    description: "Take the first tiny step",
    atomicVersion: "Show up",
  },
};
