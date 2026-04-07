"use client";

import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Leaf, BarChart2, Settings, Sprout, Wind } from "lucide-react";
import { useHabits } from "@/hooks/useHabits";
import Ecosystem from "@/components/ecosystem/Ecosystem";
import HabitCard from "@/components/habits/HabitCard";
import AddHabitModal from "@/components/habits/AddHabitModal";
import StatsPanel from "@/components/ui/StatsPanel";
import InstallPWA from "@/components/ui/InstallPWA";

type Tab = "today" | "stats" | "all";

export default function Dashboard() {
  const {
    habits,
    isLoaded,
    addHabit,
    completeHabit,
    deleteHabit,
    isCompletedToday,
    isMicroGoalDoneToday,
    getUserStats,
    getEcosystemState,
    getHeatmapData,
  } = useHabits();

  const [activeTab, setActiveTab] = useState<Tab>("today");
  const [showAddModal, setShowAddModal] = useState(false);
  const [celebrateId, setCelebrateId] = useState<string | null>(null);

  const completedTodaySet = useMemo(
    () => new Set(habits.filter((h) => isCompletedToday(h.id)).map((h) => h.id)),
    [habits, isCompletedToday]
  );

  const ecosystemState = useMemo(() => getEcosystemState(), [getEcosystemState]);
  const userStats = useMemo(() => getUserStats(), [getUserStats]);

  const completedCount = completedTodaySet.size;
  const totalCount = habits.length;

  const handleComplete = (id: string) => {
    const wasCompleted = isCompletedToday(id);
    completeHabit(id);
    if (!wasCompleted) {
      setCelebrateId(id);
      setTimeout(() => setCelebrateId(null), 1000);
    }
  };

  const todayHabits = habits;
  const incompleteHabits = habits.filter((h) => !isCompletedToday(h.id));
  const completedHabits = habits.filter((h) => isCompletedToday(h.id));

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  const weatherEmoji = {
    clear: "☀️",
    cloudy: "⛅",
    rain: "🌧️",
    fog: "🌫️",
  }[ecosystemState.weather];

  if (!isLoaded) {
    return (
      <div className="min-h-screen gradient-mesh flex items-center justify-center">
        <motion.div
          animate={{ opacity: [0.3, 1, 0.3], scale: [0.95, 1, 0.95] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="text-4xl"
        >
          🌱
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen gradient-mesh noise-overlay">
      {/* Background ambient glow based on ecosystem health */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(ellipse at 50% 60%, rgba(34,197,94,${
            ecosystemState.health / 1200
          }) 0%, transparent 70%)`,
          transition: "background 2s ease",
        }}
      />

      <div className="relative z-10 max-w-md mx-auto px-4 pt-12 pb-24">
        {/* Header */}
        <motion.div
          className="mb-6"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-white/40 text-sm font-body mb-1">
                {greeting()} {weatherEmoji}
              </p>
              <h1 className="font-display text-3xl text-white font-semibold leading-tight">
                Your
                <span
                  className="ml-2 text-glow-green"
                  style={{ color: "#86efac" }}
                >
                  Habitat
                </span>
              </h1>
            </div>

            {/* Completion ring */}
            {totalCount > 0 && (
              <div className="relative w-14 h-14">
                <svg viewBox="0 0 56 56" className="w-full h-full -rotate-90">
                  <circle
                    cx="28" cy="28" r="22"
                    fill="none"
                    stroke="rgba(255,255,255,0.08)"
                    strokeWidth="4"
                  />
                  <motion.circle
                    cx="28" cy="28" r="22"
                    fill="none"
                    stroke="#22c55e"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 22}`}
                    initial={{ strokeDashoffset: 2 * Math.PI * 22 }}
                    animate={{
                      strokeDashoffset:
                        2 * Math.PI * 22 * (1 - completedCount / Math.max(totalCount, 1)),
                    }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    style={{ filter: "drop-shadow(0 0 4px rgba(34,197,94,0.5))" }}
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-xs font-mono text-white font-medium">
                    {completedCount}/{totalCount}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Ecosystem health bar */}
          {totalCount > 0 && (
            <div className="mt-3 flex items-center gap-2">
              <Leaf size={12} className="text-forest-500" />
              <div className="flex-1 h-1 rounded-full bg-white/10">
                <motion.div
                  className="h-full rounded-full"
                  style={{
                    background: `linear-gradient(90deg, ${
                      ecosystemState.health > 70
                        ? "#22c55e"
                        : ecosystemState.health > 40
                        ? "#facc15"
                        : "#ef4444"
                    }, ${
                      ecosystemState.health > 70
                        ? "#86efac"
                        : ecosystemState.health > 40
                        ? "#fbbf24"
                        : "#f87171"
                    })`,
                    boxShadow: `0 0 8px rgba(34,197,94,0.3)`,
                  }}
                  animate={{ width: `${ecosystemState.health}%` }}
                  transition={{ duration: 1.5, ease: "easeOut" }}
                />
              </div>
              <span className="text-xs text-white/30 font-mono">
                {ecosystemState.health}%
              </span>
            </div>
          )}
        </motion.div>

        {/* Ecosystem visualization */}
        <motion.div
          className="mb-6"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          <Ecosystem
            habits={habits}
            ecosystemState={ecosystemState}
            completedToday={completedTodaySet}
          />
        </motion.div>

        {/* Tab navigation */}
        <div className="flex gap-1 p-1 glass rounded-2xl mb-5">
          {([
            { id: "today", label: "Today", icon: Sprout },
            { id: "stats", label: "Stats", icon: BarChart2 },
            { id: "all", label: "All Habits", icon: Wind },
          ] as const).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-body font-medium transition-all duration-200 ${
                activeTab === tab.id ? "tab-active" : "text-white/40 hover:text-white/60"
              }`}
            >
              <tab.icon size={13} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <AnimatePresence mode="wait">
          {activeTab === "today" && (
            <motion.div
              key="today"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-3"
            >
              {habits.length === 0 ? (
                <motion.div
                  className="glass-card p-8 text-center"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                >
                  <div className="text-5xl mb-4">🌰</div>
                  <h3 className="font-display text-lg text-white mb-2">
                    Your ecosystem awaits
                  </h3>
                  <p className="text-white/40 text-sm font-body leading-relaxed mb-5">
                    Plant your first habit seed and watch it grow into a living digital forest.
                  </p>
                  <button
                    className="btn-primary mx-auto flex items-center gap-2"
                    onClick={() => setShowAddModal(true)}
                  >
                    <Plus size={16} />
                    Plant First Seed
                  </button>
                </motion.div>
              ) : (
                <>
                  {incompleteHabits.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-xs text-white/30 font-mono uppercase tracking-wider px-1">
                        To Do · {incompleteHabits.length}
                      </p>
                      <AnimatePresence>
                        {incompleteHabits.map((habit) => (
                          <HabitCard
                            key={habit.id}
                            habit={habit}
                            isCompleted={false}
                            isMicroGoalDone={isMicroGoalDoneToday(habit.id)}
                            heatmapData={getHeatmapData(habit.id, 90)}
                            onComplete={handleComplete}
                            onMicroGoal={(id) => completeHabit(id, true)}
                            onDelete={deleteHabit}
                          />
                        ))}
                      </AnimatePresence>
                    </div>
                  )}

                  {completedHabits.length > 0 && (
                    <div className="space-y-2 mt-4">
                      <p className="text-xs text-white/30 font-mono uppercase tracking-wider px-1">
                        Done · {completedHabits.length}
                      </p>
                      <AnimatePresence>
                        {completedHabits.map((habit) => (
                          <HabitCard
                            key={habit.id}
                            habit={habit}
                            isCompleted={true}
                            isMicroGoalDone={true}
                            heatmapData={getHeatmapData(habit.id, 90)}
                            onComplete={handleComplete}
                            onMicroGoal={(id) => completeHabit(id, true)}
                            onDelete={deleteHabit}
                          />
                        ))}
                      </AnimatePresence>
                    </div>
                  )}

                  {completedCount === totalCount && totalCount > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="glass-card p-5 text-center"
                      style={{ border: "1px solid rgba(34,197,94,0.3)" }}
                    >
                      <div className="text-3xl mb-2">🌟</div>
                      <p className="font-display text-white text-lg">
                        Perfect day!
                      </p>
                      <p className="text-white/40 text-sm mt-1 font-body">
                        Your ecosystem is thriving
                      </p>
                    </motion.div>
                  )}
                </>
              )}
            </motion.div>
          )}

          {activeTab === "stats" && (
            <motion.div
              key="stats"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <StatsPanel
                stats={userStats}
                habitCount={totalCount}
                completedToday={completedCount}
              />
            </motion.div>
          )}

          {activeTab === "all" && (
            <motion.div
              key="all"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-2"
            >
              {habits.length === 0 ? (
                <div className="glass-card p-6 text-center text-white/40 font-body text-sm">
                  No habits yet. Add some below!
                </div>
              ) : (
                habits.map((habit) => (
                  <HabitCard
                    key={habit.id}
                    habit={habit}
                    isCompleted={isCompletedToday(habit.id)}
                    isMicroGoalDone={isMicroGoalDoneToday(habit.id)}
                    heatmapData={getHeatmapData(habit.id, 365)}
                    onComplete={handleComplete}
                    onMicroGoal={(id) => completeHabit(id, true)}
                    onDelete={deleteHabit}
                  />
                ))
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Floating Add button */}
      <motion.button
        className="fixed bottom-8 right-6 w-14 h-14 rounded-2xl btn-primary flex items-center justify-center shadow-glow z-40"
        onClick={() => setShowAddModal(true)}
        whileTap={{ scale: 0.92 }}
        whileHover={{ scale: 1.05 }}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", damping: 15, delay: 0.5 }}
      >
        <Plus size={22} />
      </motion.button>

      {/* Add habit modal */}
      <AddHabitModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={addHabit}
      />

      {/* PWA install banner */}
      <InstallPWA />

      {/* Celebration particles */}
      <AnimatePresence>
        {celebrateId && (
          <motion.div
            key={celebrateId}
            className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {Array.from({ length: 12 }).map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-2 h-2 rounded-full"
                style={{
                  background: ["#22c55e", "#86efac", "#facc15", "#fb7185"][i % 4],
                  top: "50%",
                  left: "50%",
                }}
                initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                animate={{
                  x: Math.cos((i / 12) * Math.PI * 2) * (60 + Math.random() * 40),
                  y: Math.sin((i / 12) * Math.PI * 2) * (60 + Math.random() * 40),
                  scale: 0,
                  opacity: 0,
                }}
                transition={{ duration: 0.8, ease: "easeOut" }}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
