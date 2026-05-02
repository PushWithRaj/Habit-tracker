import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

export const HABITS = [
  "Early wake up",
  "Meditation",
  "Newsp/Magz",
  "Gov.prep/compt.",
  "College prep",
  "Gym/exercise",
  "English/commu.",
  "Journal day/info",
  "Healthy diet",
  "Scr. time < 2hr",
  "Rd Mon. goals",
  "Check diary",
  "Comp. to-do list",
  "Avoid Distract.",
  "Sleep/teeth",
  "Follow time ta.",
  "Night glycine",
];

export const WEEKLY_GOALS = [
  "Find earn ways",
  "Read Books",
  "Soft skills",
  "Test myself",
  "Tech/gov site",
];

const DAYS = 30;

type HabitGrid = boolean[][];
type WeeklyGrid = boolean[][];

interface HabitContextType {
  habitGrid: HabitGrid;
  weeklyGrid: WeeklyGrid;
  achievements: string;
  monthlyGoals: string;
  currentMonth: string;
  toggleHabit: (habitIdx: number, dayIdx: number) => void;
  toggleWeekly: (goalIdx: number, weekIdx: number) => void;
  setAchievements: (text: string) => void;
  setMonthlyGoals: (text: string) => void;
  getDailyScore: (dayIdx: number) => number;
  getTotalCompleted: () => number;
}

const HabitContext = createContext<HabitContextType | null>(null);

const STORAGE_KEY = "habittracker_v1";

function getInitialGrid(rows: number, cols: number): boolean[][] {
  return Array.from({ length: rows }, () => Array(cols).fill(false));
}

function getMonthLabel(): string {
  const now = new Date();
  return now.toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

export function HabitProvider({ children }: { children: React.ReactNode }) {
  const [habitGrid, setHabitGrid] = useState<HabitGrid>(
    getInitialGrid(HABITS.length, DAYS)
  );
  const [weeklyGrid, setWeeklyGrid] = useState<WeeklyGrid>(
    getInitialGrid(WEEKLY_GOALS.length, 4)
  );
  const [achievements, setAchievementsState] = useState<string>("");
  const [monthlyGoals, setMonthlyGoalsState] = useState<string>("");
  const [currentMonth] = useState<string>(getMonthLabel());

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const data = JSON.parse(raw);
          if (data.habitGrid) setHabitGrid(data.habitGrid);
          if (data.weeklyGrid) setWeeklyGrid(data.weeklyGrid);
          if (data.achievements) setAchievementsState(data.achievements);
          if (data.monthlyGoals) setMonthlyGoalsState(data.monthlyGoals);
        }
      } catch {}
    })();
  }, []);

  const save = useCallback(
    async (
      hg: HabitGrid,
      wg: WeeklyGrid,
      ach: string,
      mgoals: string
    ) => {
      try {
        await AsyncStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ habitGrid: hg, weeklyGrid: wg, achievements: ach, monthlyGoals: mgoals })
        );
      } catch {}
    },
    []
  );

  const toggleHabit = useCallback(
    (habitIdx: number, dayIdx: number) => {
      setHabitGrid((prev) => {
        const next = prev.map((row) => [...row]);
        next[habitIdx][dayIdx] = !next[habitIdx][dayIdx];
        save(next, weeklyGrid, achievements, monthlyGoals);
        return next;
      });
    },
    [weeklyGrid, achievements, monthlyGoals, save]
  );

  const toggleWeekly = useCallback(
    (goalIdx: number, weekIdx: number) => {
      setWeeklyGrid((prev) => {
        const next = prev.map((row) => [...row]);
        next[goalIdx][weekIdx] = !next[goalIdx][weekIdx];
        save(habitGrid, next, achievements, monthlyGoals);
        return next;
      });
    },
    [habitGrid, achievements, monthlyGoals, save]
  );

  const setAchievements = useCallback(
    (text: string) => {
      setAchievementsState(text);
      save(habitGrid, weeklyGrid, text, monthlyGoals);
    },
    [habitGrid, weeklyGrid, monthlyGoals, save]
  );

  const setMonthlyGoals = useCallback(
    (text: string) => {
      setMonthlyGoalsState(text);
      save(habitGrid, weeklyGrid, achievements, text);
    },
    [habitGrid, weeklyGrid, achievements, save]
  );

  const getDailyScore = useCallback(
    (dayIdx: number): number => {
      const completed = habitGrid.reduce(
        (acc, row) => acc + (row[dayIdx] ? 1 : 0),
        0
      );
      return Math.round((completed / HABITS.length) * 100);
    },
    [habitGrid]
  );

  const getTotalCompleted = useCallback(() => {
    return habitGrid.reduce(
      (acc, row) => acc + row.reduce((a, v) => a + (v ? 1 : 0), 0),
      0
    );
  }, [habitGrid]);

  return (
    <HabitContext.Provider
      value={{
        habitGrid,
        weeklyGrid,
        achievements,
        monthlyGoals,
        currentMonth,
        toggleHabit,
        toggleWeekly,
        setAchievements,
        setMonthlyGoals,
        getDailyScore,
        getTotalCompleted,
      }}
    >
      {children}
    </HabitContext.Provider>
  );
}

export function useHabits(): HabitContextType {
  const ctx = useContext(HabitContext);
  if (!ctx) throw new Error("useHabits must be used within HabitProvider");
  return ctx;
}
