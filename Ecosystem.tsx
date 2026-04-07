"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Habit, PlantStage, getPlantStage, EcosystemState } from "@/components/habits/types";

interface EcosystemProps {
  habits: Habit[];
  ecosystemState: EcosystemState;
  completedToday: Set<string>;
  onHabitClick?: (habit: Habit) => void;
}

// SVG plant components for each type
function SeedPlant({ color, scale = 1 }: { color: string; scale?: number }) {
  return (
    <g transform={`scale(${scale})`}>
      <ellipse cx="0" cy="0" rx="6" ry="4" fill={color} opacity="0.8" />
      <ellipse cx="0" cy="-2" rx="4" ry="3" fill={color} opacity="0.6" />
    </g>
  );
}

function SproutPlant({ color, scale = 1 }: { color: string; scale?: number }) {
  return (
    <g transform={`scale(${scale})`}>
      <line x1="0" y1="0" x2="0" y2="-18" stroke="#5d4037" strokeWidth="2" strokeLinecap="round" />
      <path d={`M0,-12 Q-8,-18 -12,-10`} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
      <path d={`M0,-8 Q10,-14 14,-6`} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
    </g>
  );
}

function SaplingPlant({ color, scale = 1 }: { color: string; scale?: number }) {
  return (
    <g transform={`scale(${scale})`}>
      <line x1="0" y1="0" x2="0" y2="-30" stroke="#5d4037" strokeWidth="3" strokeLinecap="round" />
      <line x1="0" y1="-15" x2="-12" y2="-22" stroke="#5d4037" strokeWidth="2" strokeLinecap="round" />
      <line x1="0" y1="-18" x2="12" y2="-25" stroke="#5d4037" strokeWidth="2" strokeLinecap="round" />
      <ellipse cx="-14" cy="-24" rx="7" ry="5" fill={color} opacity="0.9" />
      <ellipse cx="14" cy="-27" rx="7" ry="5" fill={color} opacity="0.9" />
      <ellipse cx="0" cy="-33" rx="8" ry="6" fill={color} opacity="0.95" />
    </g>
  );
}

function YoungTree({ color, scale = 1 }: { color: string; scale?: number }) {
  return (
    <g transform={`scale(${scale})`}>
      <rect x="-4" y="-40" width="8" height="40" rx="2" fill="#6d4c41" />
      <ellipse cx="0" cy="-42" rx="18" ry="14" fill={color} opacity="0.85" />
      <ellipse cx="-10" cy="-36" rx="12" ry="10" fill={color} opacity="0.8" />
      <ellipse cx="12" cy="-38" rx="12" ry="10" fill={color} opacity="0.8" />
      <ellipse cx="0" cy="-50" rx="14" ry="10" fill={color} opacity="0.9" />
    </g>
  );
}

function MatureTree({ color, scale = 1 }: { color: string; scale?: number }) {
  const lighterColor = color + "cc";
  return (
    <g transform={`scale(${scale})`}>
      <rect x="-5" y="-55" width="10" height="55" rx="3" fill="#5d4037" />
      <line x1="-5" y1="-25" x2="-20" y2="-35" stroke="#5d4037" strokeWidth="3" strokeLinecap="round" />
      <line x1="5" y1="-30" x2="20" y2="-40" stroke="#5d4037" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="0" cy="-58" rx="24" ry="18" fill={color} opacity="0.8" />
      <ellipse cx="-16" cy="-50" rx="16" ry="12" fill={lighterColor} opacity="0.85" />
      <ellipse cx="16" cy="-52" rx="16" ry="12" fill={lighterColor} opacity="0.85" />
      <ellipse cx="0" cy="-68" rx="18" ry="14" fill={color} opacity="0.9" />
      <ellipse cx="-8" cy="-62" rx="12" ry="9" fill={color} opacity="0.7" />
      <ellipse cx="10" cy="-64" rx="13" ry="9" fill={color} opacity="0.7" />
    </g>
  );
}

function FlourishingTree({ color, scale = 1 }: { color: string; scale?: number }) {
  const lighterColor = color;
  return (
    <g transform={`scale(${scale})`}>
      <rect x="-6" y="-70" width="12" height="70" rx="4" fill="#4e342e" />
      <line x1="-6" y1="-30" x2="-26" y2="-45" stroke="#4e342e" strokeWidth="3.5" strokeLinecap="round" />
      <line x1="6" y1="-35" x2="26" y2="-50" stroke="#4e342e" strokeWidth="3.5" strokeLinecap="round" />
      <line x1="-4" y1="-50" x2="-18" y2="-60" stroke="#4e342e" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="4" y1="-52" x2="18" y2="-62" stroke="#4e342e" strokeWidth="2.5" strokeLinecap="round" />
      {/* Main canopy layers */}
      <ellipse cx="0" cy="-78" rx="30" ry="22" fill={lighterColor} opacity="0.75" />
      <ellipse cx="-20" cy="-65" rx="20" ry="15" fill={lighterColor} opacity="0.8" />
      <ellipse cx="20" cy="-68" rx="20" ry="15" fill={lighterColor} opacity="0.8" />
      <ellipse cx="0" cy="-88" rx="22" ry="17" fill={lighterColor} opacity="0.85" />
      <ellipse cx="-12" cy="-80" rx="16" ry="12" fill={lighterColor} opacity="0.7" />
      <ellipse cx="14" cy="-82" rx="16" ry="12" fill={lighterColor} opacity="0.7" />
      {/* Sparkle dots */}
      <circle cx="-8" cy="-92" r="2" fill="white" opacity="0.6" />
      <circle cx="12" cy="-85" r="1.5" fill="white" opacity="0.5" />
      <circle cx="-18" cy="-78" r="1.5" fill="white" opacity="0.4" />
    </g>
  );
}

function PlantComponent({
  habit,
  stage,
  isCompleted,
  wilting,
  onClick,
}: {
  habit: Habit;
  stage: PlantStage;
  isCompleted: boolean;
  wilting: boolean;
  onClick: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  const color = isCompleted ? habit.color : wilting ? "#4a5568" : habit.color + "88";
  const baseScale = stage === "seed" ? 0.8 : stage === "sprout" ? 0.9 : stage === "sapling" ? 1 : stage === "young" ? 1.1 : stage === "mature" ? 1.2 : 1.4;

  const PlantMap = {
    seed: SeedPlant,
    sprout: SproutPlant,
    sapling: SaplingPlant,
    young: YoungTree,
    mature: MatureTree,
    flourishing: FlourishingTree,
  };

  const Plant = PlantMap[stage];

  return (
    <g
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{ cursor: "pointer" }}
      className={wilting ? "wilting" : ""}
    >
      <motion.g
        animate={{
          rotate: wilting ? [-2, 2, -1] : hovered ? [-1, 1, -1] : [0],
          scaleX: wilting ? [1, 0.97, 0.99] : 1,
        }}
        transition={{
          duration: wilting ? 3 : 4,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        style={{ transformOrigin: "0 0" }}
      >
        <Plant color={color} scale={baseScale * (hovered ? 1.05 : 1)} />
      </motion.g>

      {/* Glow when completed */}
      {isCompleted && (
        <motion.circle
          r="20"
          fill={habit.color}
          opacity="0"
          animate={{ opacity: [0, 0.15, 0], scale: [0.8, 1.2, 0.8] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        />
      )}

      {/* Hover tooltip */}
      <AnimatePresence>
        {hovered && (
          <motion.g
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: -10 }}
            exit={{ opacity: 0, y: -5 }}
          >
            <rect
              x="-40"
              y="-90"
              width="80"
              height="24"
              rx="6"
              fill="rgba(10,22,40,0.9)"
              stroke="rgba(255,255,255,0.1)"
              strokeWidth="1"
            />
            <text
              y="-74"
              textAnchor="middle"
              fill="white"
              fontSize="10"
              fontFamily="DM Sans, sans-serif"
              fontWeight="500"
            >
              {habit.name}
            </text>
          </motion.g>
        )}
      </AnimatePresence>
    </g>
  );
}

function Stars() {
  const stars = Array.from({ length: 40 }, (_, i) => ({
    x: Math.random() * 100,
    y: Math.random() * 40,
    size: Math.random() * 1.5 + 0.5,
    delay: Math.random() * 4,
    duration: Math.random() * 3 + 2,
  }));

  return (
    <>
      {stars.map((star, i) => (
        <motion.circle
          key={i}
          cx={`${star.x}%`}
          cy={`${star.y}%`}
          r={star.size}
          fill="white"
          animate={{ opacity: [0.2, 1, 0.2] }}
          transition={{
            duration: star.duration,
            delay: star.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
    </>
  );
}

function RainDrops() {
  const drops = Array.from({ length: 20 }, (_, i) => ({
    x: Math.random() * 100,
    delay: Math.random() * 1.5,
  }));

  return (
    <>
      {drops.map((drop, i) => (
        <motion.line
          key={i}
          x1={`${drop.x}%`}
          y1="-5%"
          x2={`${drop.x + 0.5}%`}
          y2="0%"
          stroke="rgba(147, 197, 253, 0.4)"
          strokeWidth="1.5"
          animate={{ y: ["0%", "110%"] }}
          transition={{
            duration: 1,
            delay: drop.delay,
            repeat: Infinity,
            ease: "linear",
          }}
        />
      ))}
    </>
  );
}

function FogLayer() {
  return (
    <>
      {[0, 1, 2].map((i) => (
        <motion.ellipse
          key={i}
          cx={`${20 + i * 30}%`}
          cy="72%"
          rx="25%"
          ry="8%"
          fill="rgba(148, 163, 184, 0.08)"
          animate={{ x: ["0%", "10%", "0%"], opacity: [0.3, 0.6, 0.3] }}
          transition={{
            duration: 8 + i * 2,
            delay: i * 2,
            repeat: Infinity,
            ease: "linear",
          }}
        />
      ))}
    </>
  );
}

export default function Ecosystem({
  habits,
  ecosystemState,
  completedToday,
  onHabitClick,
}: EcosystemProps) {
  const { health, timeOfDay, weather, season } = ecosystemState;

  // Sky gradient based on time of day
  const skyColors = {
    dawn: ["#1a0a2e", "#3d1c52", "#7b3f7f", "#e8834a"],
    day: ["#0a1628", "#0f2042", "#1a3a6e", "#2d6a4f"],
    dusk: ["#0d0d1a", "#2d1b3d", "#6b2d3e", "#c26444"],
    night: ["#020408", "#050d1a", "#0a1628", "#0f2042"],
  };

  const skyGrads = skyColors[timeOfDay];

  // Ground color based on health
  const groundColor =
    health > 70
      ? "#1a472a"
      : health > 40
      ? "#2d5a3d"
      : health > 20
      ? "#3d4a30"
      : "#2a2a2a";

  const grassColor =
    health > 70 ? "#22c55e" : health > 40 ? "#4ade80" : health > 20 ? "#86efac" : "#4a5568";

  return (
    <div className="relative w-full rounded-2xl overflow-hidden" style={{ height: "320px" }}>
      <svg
        viewBox="0 0 800 320"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full"
        style={{ display: "block" }}
      >
        <defs>
          <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={skyGrads[0]} />
            <stop offset="40%" stopColor={skyGrads[1]} />
            <stop offset="75%" stopColor={skyGrads[2]} />
            <stop offset="100%" stopColor={skyGrads[3]} />
          </linearGradient>
          <linearGradient id="groundGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={groundColor} />
            <stop offset="100%" stopColor="#1a1a1a" />
          </linearGradient>
          <radialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(255,255,240,0.3)" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
          <filter id="plantGlow">
            <feGaussianBlur in="SourceGraphic" stdDeviation="2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="softGlow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Sky */}
        <rect width="800" height="320" fill="url(#skyGrad)" />

        {/* Stars (night/dawn) */}
        {(timeOfDay === "night" || timeOfDay === "dawn") && <Stars />}

        {/* Moon or Sun */}
        {timeOfDay === "night" && (
          <g>
            <circle cx="680" cy="60" r="30" fill="url(#moonGlow)" />
            <circle cx="680" cy="60" r="18" fill="rgba(255,255,240,0.9)" />
            <circle cx="672" cy="54" r="13" fill={skyGrads[1]} />
          </g>
        )}
        {(timeOfDay === "day" || timeOfDay === "dawn") && (
          <motion.g
            animate={{ scale: [1, 1.03, 1] }}
            transition={{ duration: 4, repeat: Infinity }}
          >
            <circle cx="680" cy="50" r="40" fill="rgba(255,200,50,0.08)" />
            <circle cx="680" cy="50" r="25" fill="rgba(255,220,80,0.15)" />
            <circle
              cx="680"
              cy="50"
              r="18"
              fill={timeOfDay === "dawn" ? "#f97316" : "#fef3c7"}
            />
          </motion.g>
        )}

        {/* Distant mountains */}
        <path
          d="M0,220 L80,160 L160,195 L240,145 L320,180 L400,140 L480,170 L560,135 L640,165 L720,145 L800,160 L800,220 Z"
          fill={`rgba(${health > 50 ? "10,40,20" : "20,20,30"},0.6)`}
        />
        <path
          d="M0,230 L100,175 L200,205 L300,165 L400,195 L500,160 L600,185 L700,165 L800,175 L800,230 Z"
          fill={`rgba(${health > 50 ? "15,50,25" : "25,25,35"},0.7)`}
        />

        {/* Weather effects */}
        {weather === "rain" && <RainDrops />}
        {weather === "fog" && <FogLayer />}

        {/* Ground */}
        <ellipse cx="400" cy="250" rx="500" ry="60" fill="url(#groundGrad)" />
        <rect x="0" y="245" width="800" height="75" fill="url(#groundGrad)" />

        {/* Grass blades */}
        {Array.from({ length: 30 }).map((_, i) => {
          const x = (i / 30) * 800 + Math.random() * 20;
          const h = 8 + Math.random() * 12;
          return (
            <motion.path
              key={i}
              d={`M${x},248 Q${x + 3},${248 - h} ${x + 1},${248 - h * 1.2}`}
              stroke={grassColor}
              strokeWidth="1.5"
              fill="none"
              opacity={health > 40 ? 0.7 : 0.3}
              animate={{ rotate: [-2, 2, -2] }}
              transition={{
                duration: 2 + Math.random() * 2,
                delay: Math.random() * 2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              style={{ transformOrigin: `${x}px 248px` }}
            />
          );
        })}

        {/* Plants */}
        {habits.map((habit) => {
          const stage = getPlantStage(habit.currentStreak, habit.totalCompletions);
          const isCompleted = completedToday.has(habit.id);
          const wilting = habit.currentStreak === 0 && habit.totalCompletions > 3;

          const x = (habit.position.x / 100) * 800;
          const y = (habit.position.y / 100) * 320;

          return (
            <motion.g
              key={habit.id}
              transform={`translate(${x}, ${y})`}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, type: "spring" }}
              filter="url(#plantGlow)"
            >
              <PlantComponent
                habit={habit}
                stage={stage}
                isCompleted={isCompleted}
                wilting={wilting}
                onClick={() => onHabitClick?.(habit)}
              />
            </motion.g>
          );
        })}

        {/* Empty state message */}
        {habits.length === 0 && (
          <g>
            <text
              x="400"
              y="200"
              textAnchor="middle"
              fill="rgba(255,255,255,0.3)"
              fontSize="14"
              fontFamily="DM Sans, sans-serif"
            >
              Plant your first habit seed below ↓
            </text>
          </g>
        )}

        {/* Health bar overlay */}
        <rect x="16" y="16" width="120" height="20" rx="10" fill="rgba(0,0,0,0.4)" />
        <rect
          x="16"
          y="16"
          width={Math.max(120 * (health / 100), 20)}
          height="20"
          rx="10"
          fill={health > 70 ? "#22c55e" : health > 40 ? "#facc15" : "#ef4444"}
          opacity="0.8"
        />
        <text x="24" y="30" fill="white" fontSize="9" fontFamily="DM Mono, monospace" fontWeight="500">
          ECOSYSTEM {health}%
        </text>
      </svg>

      {/* Glassmorphism overlay at bottom for blend */}
      <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-sky-deep/60 to-transparent pointer-events-none" />
    </div>
  );
}
