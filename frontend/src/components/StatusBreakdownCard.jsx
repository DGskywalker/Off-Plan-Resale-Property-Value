import React from 'react';
import { Percent, TrendingUp, TrendingDown, RefreshCw } from 'lucide-react';

export default function StatusBreakdownCard({ properties = [] }) {
  // Aggregate stats
  let positive = 0;
  let breakeven = 0;
  let negative = 0;
  let underReview = 0;

  if (properties.length === 0) {
    // Mock data defaults
    positive = 5;
    breakeven = 2;
    negative = 0;
    underReview = 1;
  } else {
    properties.forEach(p => {
      const roi = p.roi_percentage;
      if (roi === undefined || roi === null) {
        underReview += 1;
      } else if (roi > 10.0) {
        positive += 1;
      } else if (roi >= 0.0) {
        breakeven += 1;
      } else {
        negative += 1;
      }
    });
  }

  const total = positive + breakeven + negative + underReview;
  const getPct = (val) => total > 0 ? Math.round((val / total) * 100) : 0;

  const statuses = [
    { label: 'Positive ROI (>10%)', count: positive, pct: getPct(positive), color: 'bg-green-500', text: 'text-green-700', icon: TrendingUp },
    { label: 'Break-even (0-10%)', count: breakeven, pct: getPct(breakeven), color: 'bg-amber-500', text: 'text-amber-700', icon: Percent },
    { label: 'Negative ROI (<0%)', count: negative, pct: getPct(negative), color: 'bg-red-500', text: 'text-red-700', icon: TrendingDown },
    { label: 'Under Evaluation', count: underReview, pct: getPct(underReview), color: 'bg-brand-500', text: 'text-brand-700', icon: RefreshCw }
  ];

  return (
    <div className="rounded-2xl border border-slate-150 bg-white p-6 shadow-sm flex flex-col justify-between">
      <div>
        <h3 className="text-lg font-bold text-slate-900">ROI Status Breakdown</h3>
        <p className="text-xs text-slate-500 mt-0.5">Distribution of projected returns across all tracked properties</p>
      </div>

      <div className="flex flex-col gap-5 my-6">
        {statuses.map((item, index) => {
          const Icon = item.icon;
          return (
            <div key={index} className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-xs font-semibold">
                <div className="flex items-center gap-1.5 text-slate-600">
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                </div>
                <span className="text-slate-800">{item.count} units ({item.pct}%)</span>
              </div>
              
              {/* Progress Bar Container */}
              <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className={`h-full rounded-full ${item.color} transition-all duration-500`}
                  style={{ width: `${item.pct}%` }}
                ></div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-brand-50/50 rounded-xl p-3 border border-brand-100/50 text-center">
        <p className="text-[11px] font-medium text-brand-800">
          🎯 Top Performer: <span className="font-bold">Emaar South (+35% average premium)</span>
        </p>
      </div>
    </div>
  );
}
