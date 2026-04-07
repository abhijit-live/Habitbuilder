"use client";

import React from "react";
import { motion } from "framer-motion";
import { Trophy, Flame, Star, Zap } from "lucide-react";
import { UserStats, LEVEL_TITLES } from "@/components/habits/types";
import { getLevelFromXP } from "@/components/habits/types";

interface StatsPanelProps {
  stats: UserStats;
  habitCount: number;
  completedToday: number;
}

export default function StatsPanel({ stats, habitCount, completedToday }: StatsPanelProps) {
  const { level, progress } = getLevelFromXP(stats.xp);
  const nextTitle = LEVEL_TITLES[Math.min(level + 1, 9)];
  const allDoneToday = habitCount > 0 && completedToday === habitCount;

  return (
    <div className="glass-card p-4 space-y-4">
      {/* Level header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-base"
            style={{
              background: "linear-gradient(135deg, rgba(34,197,94,0.2), rgba(34,197,94,0.05))",
              border: "1px solid rgba(34,197,94,0.3)",
            }}
          >
            {level < 3 ? "🌱" : level < 6 ? "🌿" : level < 9 ? "🌳" : "🌲"}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-white font-body font-medium text-sm">
                {stats.title}
              </span>
              <span className="text-xs text-white/30 font-mono">Lv.{level + 1}</span>
            </div>
            <div className="text-xs text-white/40 font-mono mt-0.5">
              {stats.xp.toLocaleString()} XP • Next: {nextTitle}
            </div>
          </div>
        </div>

        {allDoneToday && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="flex items-center gap-1 px-2 py-1 rounded-lg"
            style={{
              background: "rgba(34,197,94,0.15)",
              border: "1px solid rgba(34,197,94,0.3)",
            }}
          >
            <Star size={11} className="text-forest-400" fill="currentColor" />
            <span className="text-xs text-forest-400 font-mono">Perfect</span>
          </motion.div>
        )}
      </div>

      {/* XP Progress bar */}
      <div>
        <div className="flex justify-between mb-1.5">
          <span className="text-xs text-white/30 font-mono">
            Progress to Lv.{level + 2}
          </span>
          <span className="text-xs text-forest-400 font-mono">
            {Math.round(progress)}%
          </span>
        </div>
        <div className="level-bar">
          <motion.div
            className="level-bar-fill"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 1.5, delay: 0.3, ease: "easeOut" }}
          />
        </div>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-3 gap-2">
        {[
          {
            icon: "🎯",
            value: `${completedToday}/${habitCount}`,
            label: "Today",
            highlight: allDoneToday,
          },
          {
            icon: "🔥",
            value: stats.longestOverallStreak,
            label: "Best Streak",
            highlight: false,
          },
          {
            icon: "✅",
            value: stats.totalDaysTracked,
            label: "Completions",
            highlight: false,
          },
        ].map((stat, i) => (
          <motion.div
            key={i}
            className="glass rounded-xl p-2.5 text-center"
            style={{
              border: stat.highlight
                ? "1px solid rgba(34,197,94,0.3)"
                : "1px solid rgba(255,255,255,0.06)",
            }}
          >
            <div className="text-lg mb-0.5">{stat.icon}</div>
            <div
              className={`text-sm font-mono font-medium ${
                stat.highlight ? "text-forest-400" : "text-white"
              }`}
            >
              {stat.value}
            </div>
            <div className="text-xs text-white/30 font-body">{stat.label}</div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
