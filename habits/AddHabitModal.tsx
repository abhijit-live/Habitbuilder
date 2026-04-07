"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Sparkles, Leaf, TreePine, Flower2, Shrub } from "lucide-react";
import {
  HabitCategory,
  PlantType,
  CATEGORY_COLORS,
  PLANT_COLORS,
  DEFAULT_MICRO_GOALS,
} from "@/components/habits/types";

interface AddHabitModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (data: {
    name: string;
    description: string;
    category: HabitCategory;
    plantType: PlantType;
    microGoal?: { label: string; atomicVersion: string };
  }) => void;
}

const CATEGORIES: { id: HabitCategory; label: string; emoji: string }[] = [
  { id: "health", label: "Health", emoji: "💪" },
  { id: "mind", label: "Mind", emoji: "🧠" },
  { id: "creativity", label: "Create", emoji: "🎨" },
  { id: "social", label: "Social", emoji: "🤝" },
  { id: "growth", label: "Growth", emoji: "🌱" },
  { id: "custom", label: "Custom", emoji: "✨" },
];

const PLANT_TYPES: { id: PlantType; label: string }[] = [
  { id: "fern", label: "Fern" },
  { id: "oak", label: "Oak" },
  { id: "flower", label: "Flower" },
  { id: "bamboo", label: "Bamboo" },
  { id: "willow", label: "Willow" },
  { id: "cherry", label: "Cherry" },
];

export default function AddHabitModal({ isOpen, onClose, onAdd }: AddHabitModalProps) {
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<HabitCategory>("growth");
  const [plantType, setPlantType] = useState<PlantType>("oak");
  const [microLabel, setMicroLabel] = useState("");
  const [atomicVersion, setAtomicVersion] = useState("");

  const defaultMG = DEFAULT_MICRO_GOALS[category];

  const handleSubmit = () => {
    if (!name.trim()) return;
    onAdd({
      name: name.trim(),
      description: description.trim(),
      category,
      plantType,
      microGoal: {
        label: microLabel || defaultMG.label,
        atomicVersion: atomicVersion || defaultMG.atomicVersion,
      },
    });
    // Reset
    setStep(1);
    setName("");
    setDescription("");
    setCategory("growth");
    setPlantType("oak");
    setMicroLabel("");
    setAtomicVersion("");
    onClose();
  };

  const handleCategoryChange = (cat: HabitCategory) => {
    setCategory(cat);
    const mg = DEFAULT_MICRO_GOALS[cat];
    setMicroLabel(mg.label);
    setAtomicVersion(mg.atomicVersion);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 modal-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="glass-strong rounded-3xl p-6 w-full max-w-md max-h-[85vh] overflow-y-auto"
            initial={{ opacity: 0, y: 60, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 60, scale: 0.95 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="font-display text-xl text-white">Plant a New Seed</h2>
                <p className="text-white/40 text-sm mt-0.5 font-body">
                  Step {step} of 2
                </p>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-xl hover:bg-white/10 transition-colors text-white/50"
              >
                <X size={18} />
              </button>
            </div>

            {/* Step indicator */}
            <div className="flex gap-2 mb-6">
              {[1, 2].map((s) => (
                <div
                  key={s}
                  className="h-1 flex-1 rounded-full transition-all duration-300"
                  style={{
                    background: s <= step ? "#22c55e" : "rgba(255,255,255,0.1)",
                  }}
                />
              ))}
            </div>

            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-4"
                >
                  <div>
                    <label className="text-white/60 text-xs font-mono uppercase tracking-wider mb-2 block">
                      Habit Name *
                    </label>
                    <input
                      className="input-glass"
                      placeholder="e.g. Morning meditation"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      autoFocus
                    />
                  </div>

                  <div>
                    <label className="text-white/60 text-xs font-mono uppercase tracking-wider mb-2 block">
                      Why this habit?
                    </label>
                    <textarea
                      className="input-glass resize-none"
                      placeholder="Your reason... (optional)"
                      rows={2}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="text-white/60 text-xs font-mono uppercase tracking-wider mb-2 block">
                      Category
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {CATEGORIES.map((cat) => (
                        <button
                          key={cat.id}
                          onClick={() => handleCategoryChange(cat.id)}
                          className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border transition-all duration-200 ${
                            category === cat.id
                              ? "border-forest-400/50 bg-forest-500/15"
                              : "border-white/10 bg-white/5 hover:bg-white/8"
                          }`}
                        >
                          <span className="text-xl">{cat.emoji}</span>
                          <span className="text-xs text-white/70 font-body">{cat.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-white/60 text-xs font-mono uppercase tracking-wider mb-2 block">
                      Your Plant
                    </label>
                    <div className="flex gap-2 flex-wrap">
                      {PLANT_TYPES.map((pt) => (
                        <button
                          key={pt.id}
                          onClick={() => setPlantType(pt.id)}
                          className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-sm transition-all ${
                            plantType === pt.id
                              ? "border-forest-400/50 bg-forest-500/15 text-white"
                              : "border-white/10 bg-white/5 text-white/60 hover:text-white"
                          }`}
                        >
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{ background: PLANT_COLORS[pt.id] }}
                          />
                          {pt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    className="btn-primary w-full mt-2"
                    onClick={() => setStep(2)}
                    disabled={!name.trim()}
                  >
                    Next: Set Micro-Goal →
                  </button>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-4"
                >
                  {/* Micro-goal explainer */}
                  <div className="glass rounded-2xl p-4 border border-forest-500/20">
                    <div className="flex items-center gap-2 mb-2">
                      <Sparkles size={16} className="text-forest-400" />
                      <span className="text-forest-400 text-sm font-body font-medium">
                        Atomic Habits Principle
                      </span>
                    </div>
                    <p className="text-white/50 text-xs font-body leading-relaxed">
                      Set a tiny micro-goal so low it's impossible to fail. 
                      The goal is to never miss — even on hard days.
                    </p>
                  </div>

                  <div>
                    <label className="text-white/60 text-xs font-mono uppercase tracking-wider mb-2 block">
                      Micro-Goal Label
                    </label>
                    <input
                      className="input-glass"
                      placeholder={defaultMG.label}
                      value={microLabel}
                      onChange={(e) => setMicroLabel(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="text-white/60 text-xs font-mono uppercase tracking-wider mb-2 block">
                      The Atomic Version (2-minute rule)
                    </label>
                    <input
                      className="input-glass"
                      placeholder={defaultMG.atomicVersion}
                      value={atomicVersion}
                      onChange={(e) => setAtomicVersion(e.target.value)}
                    />
                    <p className="text-white/30 text-xs mt-1.5 font-body">
                      The tiniest possible action to get started
                    </p>
                  </div>

                  <div className="glass rounded-2xl p-4">
                    <p className="text-white/40 text-xs font-mono mb-1">PREVIEW</p>
                    <p className="text-white text-sm font-display italic">"{name}"</p>
                    <p className="text-white/50 text-xs mt-1">
                      Micro-goal: {microLabel || defaultMG.label}
                    </p>
                    <p className="text-white/30 text-xs mt-0.5">
                      Atomic: {atomicVersion || defaultMG.atomicVersion}
                    </p>
                  </div>

                  <div className="flex gap-3">
                    <button
                      className="btn-ghost flex-1"
                      onClick={() => setStep(1)}
                    >
                      ← Back
                    </button>
                    <button className="btn-primary flex-1" onClick={handleSubmit}>
                      🌱 Plant It
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
