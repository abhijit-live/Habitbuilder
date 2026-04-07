"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Flame,
  Check,
  ChevronDown,
  ChevronUp,
  Trash2,
  Zap,
  TrendingUp,
  Calendar,
} from "lucide-react";
import { Habit, CATEGORY_COLORS, getPlantStage } from "@/components/habits/types";
import HabitHeatmap from "./HeatmapChart";

interface HabitCardProps {
  habit: Habit;
  isCompleted: boolean;
  isMicroGoalDone: boolean;
  heatmapData: Array<{ date: string; completed: boolean; microGoal: boolean }>;
  onComplete: (id: string) => void;
  onMicroGoal: (id: string) => void;
  onDelete: (id: string) => void;
}

export default function HabitCard({
  habit,
  isCompleted,
  isMicroGoalDone,
  heatmapData,
  onComplete,
  onMicroGoal,
  onDelete,
}: HabitCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [showDelete, setShowDelete] = useState(false);

  const stage = getPlantStage(habit.currentStreak, habit.totalCompletions);
  const categoryColor = CATEGORY_COLORS[habit.category];

  const stageEmoji = {
    seed: "🌰",
    sprout: "🌱",
    sapling: "🪴",
    young: "🌿",
    mature: "🌳",
    flourishing: "🌲",
  }[stage];

  return (
    <motion.div
      layout
      className="glass-card overflow-hidden"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20, scale: 0.95 }}
      transition={{ duration: 0.3 }}
    >
      {/* Colored accent line */}
      <div
        className="h-0.5 w-full"
        style={{
          background: `linear-gradient(90deg, ${habit.color}80, transparent)`,
        }}
      />

      <div className="p-4">
        {/* Main row */}
        <div className="flex items-center gap-3">
          {/* Complete button */}
          <motion.button
            className={`relative flex-shrink-0 w-10 h-10 rounded-xl border-2 flex items-center justify-center transition-all duration-200 ${
              isCompleted
                ? "border-transparent"
                : "border-white/20 hover:border-white/40"
            }`}
            style={{
              background: isCompleted
                ? `linear-gradient(135deg, ${habit.color}, ${habit.color}88)`
                : "rgba(255,255,255,0.05)",
              boxShadow: isCompleted ? `0 0 16px ${habit.color}50` : "none",
            }}
            onClick={() => onComplete(habit.id)}
            whileTap={{ scale: 0.9 }}
          >
            <AnimatePresence mode="wait">
              {isCompleted ? (
                <motion.div
                  key="check"
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  exit={{ scale: 0 }}
                  transition={{ type: "spring", damping: 15 }}
                >
                  <Check size={16} className="text-white" />
                </motion.div>
              ) : (
                <motion.span key="stage" className="text-base">
                  {stageEmoji}
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h3
                className={`font-body font-medium text-sm truncate transition-all duration-200 ${
                  isCompleted ? "line-through text-white/40" : "text-white"
                }`}
              >
                {habit.name}
              </h3>
              <span
                className="text-xs px-2 py-0.5 rounded-full flex-shrink-0"
                style={{
                  background: `${categoryColor}20`,
                  color: categoryColor,
                  border: `1px solid ${categoryColor}40`,
                }}
              >
                {habit.category}
              </span>
            </div>

            <div className="flex items-center gap-3 mt-1">
              {/* Streak */}
              {habit.currentStreak > 0 && (
                <div className="flex items-center gap-1">
                  <Flame size={11} className="text-amber-400" />
                  <span className="text-xs text-amber-400 font-mono">
                    {habit.currentStreak}d
                  </span>
                </div>
              )}

              {/* Stage */}
              <span className="text-xs text-white/30 font-mono capitalize">
                {stage}
              </span>

              {/* Total */}
              <span className="text-xs text-white/25 font-mono">
                {habit.totalCompletions}× done
              </span>
            </div>
          </div>

          {/* Expand button */}
          <button
            onClick={() => setExpanded(!expanded)}
            className="p-1.5 rounded-lg hover:bg-white/10 text-white/30 hover:text-white/60 transition-colors"
          >
            {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
        </div>

        {/* Micro-goal section */}
        {!isCompleted && (
          <motion.div
            className="mt-3 pt-3 border-t border-white/5"
            initial={false}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Zap size={12} className="text-amber-400/70" />
                <span className="text-xs text-white/40 font-body">
                  Atomic: <span className="text-white/60">{habit.microGoal.atomicVersion}</span>
                </span>
              </div>

              <button
                onClick={() => onMicroGoal(habit.id)}
                className={`text-xs px-2.5 py-1 rounded-lg transition-all duration-200 font-body ${
                  isMicroGoalDone
                    ? "bg-amber-400/20 text-amber-400 border border-amber-400/30"
                    : "bg-white/5 text-white/40 border border-white/10 hover:bg-white/10 hover:text-white/60"
                }`}
              >
                {isMicroGoalDone ? "✓ Started" : habit.microGoal.label}
              </button>
            </div>
          </motion.div>
        )}

        {/* Expanded section */}
        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden"
            >
              <div className="pt-4 space-y-4">
                {/* Stats row */}
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { icon: Flame, label: "Best Streak", value: `${habit.longestStreak}d`, color: "#f59e0b" },
                    { icon: TrendingUp, label: "Total Done", value: habit.totalCompletions, color: habit.color },
                    { icon: Calendar, label: "Stage", value: stage, color: "#818cf8" },
                  ].map((stat, i) => (
                    <div
                      key={i}
                      className="glass rounded-xl p-2.5 text-center"
                    >
                      <stat.icon size={14} style={{ color: stat.color }} className="mx-auto mb-1" />
                      <div className="text-xs font-mono font-medium text-white capitalize">
                        {stat.value}
                      </div>
                      <div className="text-xs text-white/30 mt-0.5">{stat.label}</div>
                    </div>
                  ))}
                </div>

                {/* Heatmap */}
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <div
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ background: habit.color }}
                    />
                    <span className="text-xs text-white/40 font-mono uppercase tracking-wider">
                      Completion History
                    </span>
                  </div>
                  <HabitHeatmap
                    data={heatmapData}
                    color={habit.color}
                    habitName={habit.name}
                  />
                </div>

                {/* Delete */}
                <div className="flex justify-end">
                  {showDelete ? (
                    <div className="flex gap-2">
                      <button
                        onClick={() => setShowDelete(false)}
                        className="text-xs px-3 py-1.5 rounded-lg bg-white/5 text-white/50 hover:bg-white/10 transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => onDelete(habit.id)}
                        className="text-xs px-3 py-1.5 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 border border-red-500/30 transition-colors"
                      >
                        Delete
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setShowDelete(true)}
                      className="flex items-center gap-1.5 text-xs text-white/20 hover:text-red-400/70 transition-colors"
                    >
                      <Trash2 size={12} />
                      Remove habit
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
