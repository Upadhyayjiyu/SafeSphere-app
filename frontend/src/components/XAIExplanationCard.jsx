import React from 'react';
import { Cpu, PlusCircle, MinusCircle, Info, Sparkles } from 'lucide-react';

export default function XAIExplanationCard({ explanations = [], modelVersion = '1.0.0' }) {
  if (!explanations || explanations.length === 0) {
    return null;
  }

  return (
    <div className="glass-panel p-6 rounded-2xl border border-indigo-500/20">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
            <Cpu className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
              <span>Explainable AI (XAI) Diagnosis</span>
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            </h3>
            <p className="text-[11px] text-slate-400">Transparent Feature Contribution Breakdown</p>
          </div>
        </div>

        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-400">
          v{modelVersion} GradientBoosting
        </span>
      </div>

      <div className="space-y-3">
        {explanations.map((item, idx) => {
          const isIncrease = item.impact === '+';
          return (
            <div
              key={idx}
              className={`p-3.5 rounded-xl border transition-all ${
                isIncrease
                  ? 'bg-rose-500/5 border-rose-500/20 text-rose-300'
                  : 'bg-emerald-500/5 border-emerald-500/20 text-emerald-300'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  {isIncrease ? (
                    <PlusCircle className="w-4 h-4 text-rose-400 shrink-0" />
                  ) : (
                    <MinusCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                  )}
                  <span className="text-xs font-bold text-white">{item.factor}</span>
                </div>

                <span
                  className={`text-[11px] font-bold px-2 py-0.5 rounded ${
                    isIncrease ? 'bg-rose-500/20 text-rose-400' : 'bg-emerald-500/20 text-emerald-400'
                  }`}
                >
                  {item.impact}
                  {item.weight_pct}% Risk
                </span>
              </div>
              <p className="text-[11px] text-slate-400 pl-6 leading-relaxed">
                {item.description}
              </p>
            </div>
          );
        })}
      </div>

      <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center gap-2 text-[10px] text-slate-400">
        <Info className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
        <span>Contributions calculated from trained Gradient Boosting decision tree path weights.</span>
      </div>
    </div>
  );
}
