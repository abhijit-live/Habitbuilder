"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { format, parseISO, startOfWeek, getDay } from "date-fns";

interface HeatmapProps {
  data: Array<{
    date: string;
    completed: boolean;
    microGoal: boolean;
  }>;
  color: string;
  habitName: string;
}

export default function HabitHeatmap({ data, color, habitName }: HeatmapProps) {
  const [tooltip, setTooltip] = useState<{ date: string; x: number; y: number } | null>(null);

  // Group data into weeks
  const weeks: typeof data[] = [];
  let currentWeek: typeof data = new Array(7).fill(null).map((_, i) => ({
    date: "",
    completed: false,
    microGoal: false,
  }));

  // Pad from start of first week
  if (data.length > 0) {
    const firstDate = parseISO(data[0].date);
    const dayOfWeek = getDay(firstDate); // 0=Sun
    for (let i = 0; i < dayOfWeek; i++) {
      currentWeek[i] = { date: "", completed: false, microGoal: false };
    }

    let dayIdx = dayOfWeek;
    for (const entry of data) {
      currentWeek[dayIdx] = entry;
      dayIdx++;
      if (dayIdx === 7) {
        weeks.push([...currentWeek]);
        currentWeek = new Array(7).fill({ date: "", completed: false, microGoal: false });
        dayIdx = 0;
      }
    }
    if (dayIdx > 0) {
      weeks.push([...currentWeek]);
    }
  }

  const colorToRgb = (hex: string) => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return { r, g, b };
  };

  const getCellColor = (entry: { date: string; completed: boolean; microGoal: boolean }) => {
    if (!entry.date) return "transparent";
    if (entry.completed) return color;
    if (entry.microGoal) {
      const { r, g, b } = colorToRgb(color);
      return `rgba(${r},${g},${b},0.35)`;
    }
    return "rgba(255,255,255,0.05)";
  };

  const dayLabels = ["S", "M", "T", "W", "T", "F", "S"];

  // Show last 26 weeks only (compact view)
  const displayWeeks = weeks.slice(-26);

  // Month labels
  const monthLabels: { label: string; col: number }[] = [];
  let lastMonth = "";
  displayWeeks.forEach((week, weekIdx) => {
    const firstValidEntry = week.find((d) => d.date);
    if (firstValidEntry) {
      const month = format(parseISO(firstValidEntry.date), "MMM");
      if (month !== lastMonth) {
        monthLabels.push({ label: month, col: weekIdx });
        lastMonth = month;
      }
    }
  });

  const completedCount = data.filter((d) => d.completed).length;
  const recentStreak = (() => {
    let streak = 0;
    for (let i = data.length - 1; i >= 0; i--) {
      if (data[i].completed) streak++;
      else break;
    }
    return streak;
  })();

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs text-white/40 font-mono">{completedCount} completions</span>
        <div className="flex items-center gap-3">
          <span className="text-xs text-white/40">Less</span>
          <div className="flex gap-1">
            {[0.05, 0.25, 0.5, 0.75, 1].map((opacity, i) => (
              <div
                key={i}
                className="w-2.5 h-2.5 rounded-sm"
                style={{
                  background:
                    opacity < 0.2
                      ? "rgba(255,255,255,0.05)"
                      : `${color}${Math.round(opacity * 255).toString(16).padStart(2, "0")}`,
                }}
              />
            ))}
          </div>
          <span className="text-xs text-white/40">More</span>
        </div>
      </div>

      <div className="relative overflow-x-auto">
        <div className="flex gap-0.5">
          {/* Day labels */}
          <div className="flex flex-col gap-0.5 mr-1">
            <div className="w-4 h-3" /> {/* Month label spacer */}
            {dayLabels.map((d, i) => (
              <div
                key={i}
                className="w-4 h-2.5 flex items-center text-white/25 font-mono"
                style={{ fontSize: "8px" }}
              >
                {i % 2 === 0 ? d : ""}
              </div>
            ))}
          </div>

          {/* Heatmap grid */}
          <div className="flex gap-0.5">
            {displayWeeks.map((week, weekIdx) => (
              <div key={weekIdx} className="flex flex-col gap-0.5">
                {/* Month label */}
                <div className="h-3 flex items-center" style={{ minWidth: "10px" }}>
                  {monthLabels.find((m) => m.col === weekIdx) && (
                    <span className="text-white/30 font-mono" style={{ fontSize: "8px" }}>
                      {monthLabels.find((m) => m.col === weekIdx)?.label}
                    </span>
                  )}
                </div>

                {/* Day cells */}
                {week.map((entry, dayIdx) => (
                  <motion.div
                    key={dayIdx}
                    className="w-2.5 h-2.5 rounded-sm cursor-pointer relative"
                    style={{ background: getCellColor(entry) }}
                    whileHover={{ scale: 1.5, zIndex: 10 }}
                    onMouseEnter={(e) => {
                      if (entry.date) {
                        const rect = e.currentTarget.getBoundingClientRect();
                        setTooltip({ date: entry.date, x: rect.left, y: rect.top });
                      }
                    }}
                    onMouseLeave={() => setTooltip(null)}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: weekIdx * 0.01 }}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tooltip */}
      {tooltip && (
        <div
          className="fixed z-50 glass px-2 py-1 rounded-lg text-xs pointer-events-none"
          style={{ left: tooltip.x, top: tooltip.y - 32 }}
        >
          <span className="text-white/80 font-mono">
            {format(parseISO(tooltip.date), "MMM d, yyyy")}
          </span>
        </div>
      )}
    </div>
  );
}
