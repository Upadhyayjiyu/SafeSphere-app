import React from 'react';
import { Cpu, MapPin, Navigation, Database, CheckCircle2, ShieldAlert } from 'lucide-react';

export default function HowItWorksPage() {
  const steps = [
    {
      num: '01',
      title: 'Location & Time Features',
      desc: 'The platform captures user latitude, longitude, current hour, day of week, and time period.',
      icon: MapPin
    },
    {
      num: '02',
      title: 'BallTree Spatial Querying',
      desc: 'Queries nearby historical incidents within 500m and 1km radii using Haversine distance metrics.',
      icon: Database
    },
    {
      num: '03',
      title: 'Gradient Boosting Prediction',
      desc: 'Feeds engineered spatial-temporal feature vectors into trained Gradient Boosting model to generate Risk Score (0-100).',
      icon: Cpu
    },
    {
      num: '04',
      title: 'DBSCAN Hotspot Clustering',
      desc: 'Runs density-based spatial clustering to group incident clusters into risk zones.',
      icon: ShieldAlert
    },
    {
      num: '05',
      title: 'Safety-Aware Route Scoring',
      desc: 'Evaluates candidate travel paths using formula: Safety Score (60%) + Distance Ratio (20%) + Duration Ratio (20%).',
      icon: Navigation
    }
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 space-y-12">
      <div>
        <h1 className="text-3xl font-extrabold text-white">How SafeSphere Works</h1>
        <p className="text-sm text-slate-400 mt-2">Step-by-Step AI Risk Prediction & Route Recommendation Workflow</p>
      </div>

      <div className="space-y-6">
        {steps.map((step, idx) => {
          const Icon = step.icon;
          return (
            <div key={idx} className="glass-panel p-6 rounded-2xl border border-slate-800 flex items-start gap-5">
              <div className="w-12 h-12 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 font-extrabold text-lg shrink-0">
                {step.num}
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Icon className="w-5 h-5 text-indigo-400" />
                  <h3 className="text-lg font-bold text-white">{step.title}</h3>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{step.desc}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
