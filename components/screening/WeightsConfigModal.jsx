"use client";

import React, { useState, useEffect } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Sliders, RotateCcw } from "lucide-react";
import { DEFAULT_WEIGHTS } from "@/lib/seedData";

export function WeightsConfigModal({ isOpen, onClose, currentWeights, onSave }) {
  const [weights, setWeights] = useState(currentWeights || DEFAULT_WEIGHTS);

  useEffect(() => {
    if (currentWeights) setWeights(currentWeights);
  }, [currentWeights, isOpen]);

  const total =
    Number(weights.skillsWeight) +
    Number(weights.experienceWeight) +
    Number(weights.domainWeight) +
    Number(weights.educationWeight);

  const isValidTotal = total === 100;

  const handleReset = () => {
    setWeights(DEFAULT_WEIGHTS);
  };

  const handleSave = () => {
    onSave(weights);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Configurable Weighted Scoring Engine"
      description="Adjust the relative importance of competencies and thresholds for automated screening."
      maxWidth="max-w-md"
    >
      <div className="space-y-4">
        {/* Sliders */}
        <div className="space-y-3">
          {/* Skills */}
          <div>
            <div className="flex justify-between text-xs font-medium text-charcoal-800 mb-1">
              <span>Core Skills Matching</span>
              <span className="font-mono">{weights.skillsWeight}%</span>
            </div>
            <input
              type="range"
              min="10"
              max="70"
              step="5"
              value={weights.skillsWeight}
              onChange={(e) =>
                setWeights((w) => ({ ...w, skillsWeight: Number(e.target.value) }))
              }
              className="w-full accent-sage-700 cursor-pointer"
            />
          </div>

          {/* Experience */}
          <div>
            <div className="flex justify-between text-xs font-medium text-charcoal-800 mb-1">
              <span>Experience & Tenure Alignment</span>
              <span className="font-mono">{weights.experienceWeight}%</span>
            </div>
            <input
              type="range"
              min="10"
              max="50"
              step="5"
              value={weights.experienceWeight}
              onChange={(e) =>
                setWeights((w) => ({
                  ...w,
                  experienceWeight: Number(e.target.value),
                }))
              }
              className="w-full accent-sage-700 cursor-pointer"
            />
          </div>

          {/* Domain Relevance */}
          <div>
            <div className="flex justify-between text-xs font-medium text-charcoal-800 mb-1">
              <span>Role / Domain Contextual Relevance</span>
              <span className="font-mono">{weights.domainWeight}%</span>
            </div>
            <input
              type="range"
              min="5"
              max="40"
              step="5"
              value={weights.domainWeight}
              onChange={(e) =>
                setWeights((w) => ({ ...w, domainWeight: Number(e.target.value) }))
              }
              className="w-full accent-sage-700 cursor-pointer"
            />
          </div>

          {/* Education */}
          <div>
            <div className="flex justify-between text-xs font-medium text-charcoal-800 mb-1">
              <span>Education & Institution Tier</span>
              <span className="font-mono">{weights.educationWeight}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="30"
              step="5"
              value={weights.educationWeight}
              onChange={(e) =>
                setWeights((w) => ({
                  ...w,
                  educationWeight: Number(e.target.value),
                }))
              }
              className="w-full accent-sage-700 cursor-pointer"
            />
          </div>
        </div>

        {/* Total Verification */}
        <div
          className={`p-2.5 rounded text-xs flex items-center justify-between border ${
            isValidTotal
              ? "bg-sage-50 text-sage-900 border-sage-200"
              : "bg-rose-subtle text-rose-DEFAULT border-rose-border"
          }`}
        >
          <span className="font-medium">Total Weight Sum:</span>
          <span className="font-mono font-bold">
            {total}% {isValidTotal ? "(Balanced)" : "(Must equal 100%)"}
          </span>
        </div>

        {/* Passing Threshold */}
        <div className="pt-2 border-t border-surface-border">
          <div className="flex justify-between text-xs font-medium text-charcoal-800 mb-1">
            <span>Minimum Passing Shortlist Score</span>
            <span className="font-mono font-bold text-sage-800">
              {weights.minPassingScore}%
            </span>
          </div>
          <input
            type="range"
            min="50"
            max="90"
            step="5"
            value={weights.minPassingScore}
            onChange={(e) =>
              setWeights((w) => ({
                ...w,
                minPassingScore: Number(e.target.value),
              }))
            }
            className="w-full accent-sage-700 cursor-pointer"
          />
          <p className="text-[11px] text-charcoal-400 mt-1">
            Candidates scoring at or above this score are automatically flagged as Shortlist recommendations.
          </p>
        </div>

        {/* Footer actions */}
        <div className="flex items-center justify-between pt-3 border-t border-surface-border">
          <button
            onClick={handleReset}
            className="text-xs text-charcoal-500 hover:text-charcoal-800 flex items-center gap-1 transition-colors"
          >
            <RotateCcw className="w-3 h-3" />
            Reset Defaults
          </button>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              disabled={!isValidTotal}
              onClick={handleSave}
            >
              Apply & Re-rank
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

