import React, { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { Button } from './ui/primitives';
import type { UserProfileData } from '../types/app';

interface OnboardingModalProps {
  user: UserProfileData;
  onComplete: (updates: {
    codingExperience: string;
    preferredLanguage: string;
    engineeringLevel: string;
    learningGoals: string[];
    focusAreas: string[];
    onboardingCompleted: boolean;
  }) => Promise<void>;
  onSkip: () => void;
}

const EXPERIENCE_OPTIONS = ['< 1 year', '1–2 years', '2–4 years', '4+ years'];
const LANGUAGE_OPTIONS = ['TypeScript', 'JavaScript', 'Python', 'Java', 'C++', 'Go'];
const LEVEL_OPTIONS = ['CS Freshman / Sophomore', 'Final-Year CS Student', 'New Grad / Junior', 'Mid-Level Engineer'];
const GOAL_OPTIONS = [
  'Crack FAANG / Top-Tier Interviews',
  'Master System Design & Scale',
  'Write Secure Production APIs',
  'Build Daily Engineering Consistency',
  'Sharpen Debugging & Code Review',
];
const FOCUS_OPTIONS = ['DSA', 'System Design', 'Cybersecurity', 'Problem Solving', 'CS Fundamentals', 'Debugging'];

export function OnboardingModal({ user, onComplete, onSkip }: OnboardingModalProps) {
  const [codingExperience, setCodingExperience] = useState(user.codingExperience || '1–2 years');
  const [preferredLanguage, setPreferredLanguage] = useState(user.preferredLanguage || 'TypeScript');
  const [engineeringLevel, setEngineeringLevel] = useState(user.engineeringLevel || 'Final-Year CS Student');
  const [learningGoals, setLearningGoals] = useState<string[]>(
    user.learningGoals?.length ? user.learningGoals : ['Crack FAANG / Top-Tier Interviews', 'Master System Design & Scale'],
  );
  const [focusAreas, setFocusAreas] = useState<string[]>(
    user.focusAreas?.length ? user.focusAreas : ['DSA', 'System Design', 'Cybersecurity'],
  );
  const [saving, setSaving] = useState(false);

  const toggleItem = (list: string[], item: string, setter: (v: string[]) => void) => {
    if (list.includes(item)) {
      if (list.length > 1) setter(list.filter((i) => i !== item));
    } else {
      setter([...list, item]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onComplete({
        codingExperience,
        preferredLanguage,
        engineeringLevel,
        learningGoals,
        focusAreas,
        onboardingCompleted: true,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0F172A]/50 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-2xl bg-white border border-slate-200 rounded-2xl p-6 lg:p-8 my-8"
      >
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-slate-100">
          <div>
            <p className="text-xs font-medium text-[#2563EB]">Personalized Engineering Roadmap</p>
            <h2 className="text-xl font-bold text-[#0F172A] mt-1">
              Calibrate your DevForge training track
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Your answers tailor your starting roadmap, recommended arenas, and AI interview difficulty.
            </p>
          </div>
          <button
            type="button"
            onClick={onSkip}
            className="text-xs text-slate-500 hover:text-[#0F172A] cursor-pointer"
          >
            Skip for now
          </button>
        </div>

        <div className="mt-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-2">
                Current Coding Experience
              </label>
              <div className="grid grid-cols-2 gap-2">
                {EXPERIENCE_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setCodingExperience(opt)}
                    className={`px-3 py-2 rounded-lg text-xs font-medium border text-left transition-colors cursor-pointer ${
                      codingExperience === opt
                        ? 'border-[#2563EB] bg-blue-50/70 text-[#2563EB]'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-2">
                Preferred Programming Language
              </label>
              <div className="grid grid-cols-3 gap-2">
                {LANGUAGE_OPTIONS.map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setPreferredLanguage(lang)}
                    className={`px-2.5 py-2 rounded-lg text-xs font-medium border text-center transition-colors cursor-pointer ${
                      preferredLanguage === lang
                        ? 'border-[#2563EB] bg-blue-50/70 text-[#2563EB]'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-2">
              Current Engineering Level
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {LEVEL_OPTIONS.map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setEngineeringLevel(lvl)}
                  className={`px-3 py-2 rounded-lg text-xs font-medium border text-left transition-colors cursor-pointer ${
                    engineeringLevel === lvl
                      ? 'border-[#2563EB] bg-blue-50/70 text-[#2563EB]'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-2">
              Learning Goals
            </label>
            <div className="flex flex-wrap gap-2">
              {GOAL_OPTIONS.map((goal) => {
                const active = learningGoals.includes(goal);
                return (
                  <button
                    key={goal}
                    type="button"
                    onClick={() => toggleItem(learningGoals, goal, setLearningGoals)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                      active
                        ? 'border-[#0F172A] bg-[#0F172A] text-white'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {active && <Check className="w-3 h-3" />}
                    {goal}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-2">
              Areas You Want to Improve Most
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {FOCUS_OPTIONS.map((area) => {
                const active = focusAreas.includes(area);
                return (
                  <button
                    key={area}
                    type="button"
                    onClick={() => toggleItem(focusAreas, area, setFocusAreas)}
                    className={`px-3 py-2 rounded-lg text-xs font-medium border inline-flex items-center justify-between transition-colors cursor-pointer ${
                      active
                        ? 'border-[#6D28D9] bg-violet-50/70 text-[#6D28D9]'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>{area}</span>
                    {active && <Check className="w-3.5 h-3.5" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-8 pt-5 border-t border-slate-100 flex items-center justify-end gap-3">
          <Button type="submit" variant="accent" disabled={saving}>
            {saving ? 'Generating Roadmap...' : 'Generate My Roadmap'}
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </form>
    </div>
  );
}
