"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Habit,
  UserStats,
  EcosystemState,
  HabitCategory,
  PlantType,
  MicroGoal,
  PLANT_COLORS,
  DEFAULT_MICRO_GOALS,
  calculateXP,
  getLevelFromXP,
  LEVEL_TITLES,
  getPlantStage,
} from "@/components/habits/types";
import { format, parseISO, differenceInDays, isToday, isYesterday } from "date-fns";

const STORAGE_KEY = "habitat_habits_v2";
const STATS_KEY = "habitat_stats_v2";

function generateId(): string {
  return Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
}

function today(): string {
  return format(new Date(), "yyyy-MM-dd");
}

function calculateStreak(completions: Habit["completions"]): number {
  const sorted = [...completions]
    .filter((c) => c.completed)
    .sort((a, b) => b.date.localeCompare(a.date));

  if (!sorted.length) return 0;

  const mostRecent = sorted[0];
  const mostRecentDate = parseISO(mostRecent.date);
  if (!isToday(mostRecentDate) && !isYesterday(mostRecentDate)) return 0;

  let streak = 1;
  for (let i = 1; i < sorted.length; i++) {
    const prev = parseISO(sorted[i - 1].date);
    const curr = parseISO(sorted[i].date);
    const diff = differenceInDays(prev, curr);
    if (diff === 1) {
      streak++;
    } else {
      break;
    }
  }
  return streak;
}

const ECOSYSTEM_POSITIONS = [
  { x: 15, y: 65 }, { x: 30, y: 70 }, { x: 50, y: 68 }, { x: 70, y: 65 },
  { x: 85, y: 70 }, { x: 22, y: 72 }, { x: 60, y: 72 }, { x: 40, y: 65 },
  { x: 75, y: 68 }, { x: 10, y: 68 },
];

export function useHabits() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as Habit[];
        // Recalculate streaks on load
        const updated = parsed.map((h) => ({
          ...h,
          currentStreak: calculateStreak(h.completions),
        }));
        setHabits(updated);
      }
    } catch (e) {
      console.error("Failed to load habits:", e);
    }
    setIsLoaded(true);
  }, []);

  // Save to localStorage
  useEffect(() => {
    if (isLoaded) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
      } catch (e) {
        console.error("Failed to save habits:", e);
      }
    }
  }, [habits, isLoaded]);

  const addHabit = useCallback(
    (data: {
      name: string;
      description: string;
      category: HabitCategory;
      plantType: PlantType;
      microGoal?: Partial<MicroGoal>;
    }) => {
      const posIdx = habits.length % ECOSYSTEM_POSITIONS.length;
      const defaultMG = DEFAULT_MICRO_GOALS[data.category];

      const newHabit: Habit = {
        id: generateId(),
        name: data.name,
        description: data.description,
        category: data.category,
        plantType: data.plantType,
        color: PLANT_COLORS[data.plantType],
        microGoal: {
          ...defaultMG,
          ...data.microGoal,
          id: generateId(),
        },
        completions: [],
        createdAt: today(),
        currentStreak: 0,
        longestStreak: 0,
        totalCompletions: 0,
        position: ECOSYSTEM_POSITIONS[posIdx],
      };

      setHabits((prev) => [...prev, newHabit]);
      return newHabit;
    },
    [habits.length]
  );

  const completeHabit = useCallback((habitId: string, microGoalOnly = false) => {
    setHabits((prev) =>
      prev.map((h) => {
        if (h.id !== habitId) return h;

        const todayStr = today();
        const existingIdx = h.completions.findIndex((c) => c.date === todayStr);

        let newCompletions = [...h.completions];
        if (existingIdx >= 0) {
          // Toggle
          const existing = newCompletions[existingIdx];
          if (microGoalOnly) {
            newCompletions[existingIdx] = {
              ...existing,
              microGoalCompleted: !existing.microGoalCompleted,
              completed: existing.completed,
            };
          } else {
            newCompletions[existingIdx] = {
              ...existing,
              completed: !existing.completed,
              timestamp: Date.now(),
            };
          }
        } else {
          newCompletions.push({
            date: todayStr,
            completed: !microGoalOnly,
            microGoalCompleted: microGoalOnly,
            timestamp: Date.now(),
          });
        }

        const newStreak = calculateStreak(newCompletions);
        const totalDone = newCompletions.filter((c) => c.completed).length;

        return {
          ...h,
          completions: newCompletions,
          currentStreak: newStreak,
          longestStreak: Math.max(h.longestStreak, newStreak),
          totalCompletions: totalDone,
          lastCompleted: newCompletions.find(
            (c) => c.date === todayStr && c.completed
          )
            ? todayStr
            : h.lastCompleted,
        };
      })
    );
  }, []);

  const deleteHabit = useCallback((habitId: string) => {
    setHabits((prev) => prev.filter((h) => h.id !== habitId));
  }, []);

  const updateHabit = useCallback((habitId: string, updates: Partial<Habit>) => {
    setHabits((prev) =>
      prev.map((h) => (h.id === habitId ? { ...h, ...updates } : h))
    );
  }, []);

  const isCompletedToday = useCallback(
    (habitId: string): boolean => {
      const habit = habits.find((h) => h.id === habitId);
      if (!habit) return false;
      const todayStr = today();
      return habit.completions.some((c) => c.date === todayStr && c.completed);
    },
    [habits]
  );

  const isMicroGoalDoneToday = useCallback(
    (habitId: string): boolean => {
      const habit = habits.find((h) => h.id === habitId);
      if (!habit) return false;
      const todayStr = today();
      return habit.completions.some(
        (c) => c.date === todayStr && (c.microGoalCompleted || c.completed)
      );
    },
    [habits]
  );

  const getUserStats = useCallback((): UserStats => {
    const xp = calculateXP(habits);
    const { level, progress, xpToNext } = getLevelFromXP(xp);
    const longestStreak = Math.max(...habits.map((h) => h.longestStreak), 0);

    return {
      level,
      xp,
      xpToNextLevel: xpToNext,
      totalDaysTracked: Math.max(
        ...habits.map((h) => h.totalCompletions),
        0
      ),
      perfectDays: 0, // TODO: calculate
      longestOverallStreak: longestStreak,
      title: LEVEL_TITLES[level] || "Master",
    };
  }, [habits]);

  const getEcosystemHealth = useCallback((): number => {
    if (!habits.length) return 0;
    const todayStr = today();
    const completedToday = habits.filter((h) =>
      h.completions.some((c) => c.date === todayStr && c.completed)
    ).length;

    const baseHealth = (completedToday / habits.length) * 100;
    const streakBonus = Math.min(
      habits.reduce((sum, h) => sum + h.currentStreak, 0) * 2,
      20
    );

    return Math.min(Math.round(baseHealth + streakBonus), 100);
  }, [habits]);

  const getEcosystemState = useCallback((): EcosystemState => {
    const health = getEcosystemHealth();
    const hour = new Date().getHours();
    const month = new Date().getMonth();

    const timeOfDay =
      hour < 6
        ? "night"
        : hour < 10
        ? "dawn"
        : hour < 18
        ? "day"
        : hour < 21
        ? "dusk"
        : "night";

    const season =
      month >= 2 && month <= 4
        ? "spring"
        : month >= 5 && month <= 7
        ? "summer"
        : month >= 8 && month <= 10
        ? "autumn"
        : "winter";

    const weather =
      health < 20
        ? "rain"
        : health < 40
        ? "fog"
        : health < 70
        ? "cloudy"
        : "clear";

    return { health, timeOfDay, weather, season };
  }, [getEcosystemHealth]);

  const getHeatmapData = useCallback(
    (habitId: string, days = 365) => {
      const habit = habits.find((h) => h.id === habitId);
      if (!habit) return [];

      const result = [];
      for (let i = days - 1; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = format(date, "yyyy-MM-dd");
        const completion = habit.completions.find((c) => c.date === dateStr);
        result.push({
          date: dateStr,
          completed: completion?.completed || false,
          microGoal: completion?.microGoalCompleted || false,
        });
      }
      return result;
    },
    [habits]
  );

  return {
    habits,
    isLoaded,
    addHabit,
    completeHabit,
    deleteHabit,
    updateHabit,
    isCompletedToday,
    isMicroGoalDoneToday,
    getUserStats,
    getEcosystemHealth,
    getEcosystemState,
    getHeatmapData,
  };
}
