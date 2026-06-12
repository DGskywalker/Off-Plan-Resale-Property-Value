import React from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

export default function MetricCard({ title, value, trend, isPositive, icon: Icon, iconBg = "bg-brand-50 text-brand-600" }) {
  return (
    <div className="rounded-2xl border border-slate-150 bg-white p-6 shadow-sm card-transition hover:shadow-premium">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          {title}
        </span>
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${iconBg}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      
      <div className="mt-4">
        <h3 
          className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 truncate"
          title={value}
        >
          {value}
        </h3>
        
        {trend && (
          <div className="mt-2.5 flex items-center gap-1.5 text-xs font-medium">
            <span className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 ${
              isPositive 
                ? 'bg-green-50 text-green-700' 
                : 'bg-orange-50 text-orange-700'
            }`}>
              {isPositive ? (
                <ArrowUpRight className="h-3 w-3" />
              ) : (
                <ArrowDownRight className="h-3 w-3" />
              )}
              {trend}
            </span>
            <span className="text-slate-400">vs last month</span>
          </div>
        )}
      </div>
    </div>
  );
}
