import React from 'react';
import { Calendar, Plus } from 'lucide-react';

export default function DashboardHeader({ onAddProperty, savedCount }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between py-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Welcome Back, Divyansh!
        </h1>
        <p className="mt-1.5 text-sm text-slate-500">
          Track your off-plan property investments, resale values, and exit timings in Dubai.
        </p>
      </div>

      <div className="flex items-center gap-3 self-start sm:self-center">
        {/* Calendar Badge */}
        <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 shadow-sm">
          <Calendar className="h-3.5 w-3.5 text-slate-400" />
          <span>June 2026</span>
        </div>

        <button
          onClick={onAddProperty}
          className="sm:hidden inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white rounded-full bg-gradient-to-r from-brand-600 to-brand-700 shadow-premium active:scale-95 transition-all"
        >
          <Plus className="h-4 w-4" />
          <span>Add Property</span>
        </button>
      </div>
    </div>
  );
}
