import React from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

export default function DonutChartCard({ properties = [] }) {
  // Aggregate timings from properties list
  const counts = {
    'Sell Now': 0,
    'Hold & Wait': 0,
    'Post-Handover': 0
  };

  if (properties.length === 0) {
    // Default mock distribution
    counts['Sell Now'] = 3;
    counts['Hold & Wait'] = 4;
    counts['Post-Handover'] = 2;
  } else {
    properties.forEach(p => {
      const t = p.optimal_resale_timing || '';
      if (t.toLowerCase().includes('sell now')) {
        counts['Sell Now'] += 1;
      } else if (t.toLowerCase().includes('wait') || t.toLowerCase().includes('hold')) {
        counts['Hold & Wait'] += 1;
      } else {
        counts['Post-Handover'] += 1;
      }
    });
  }

  const chartData = [
    { name: 'Sell Now', value: counts['Sell Now'], color: '#8b5cf6' },      // Brand Purple
    { name: 'Hold & Wait', value: counts['Hold & Wait'], color: '#3b82f6' },  // Blue
    { name: 'Post-Handover', value: counts['Post-Handover'], color: '#10b981' } // Green
  ].filter(item => item.value > 0);

  const total = chartData.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="rounded-2xl border border-slate-150 bg-white p-6 shadow-sm flex flex-col justify-between">
      <div>
        <h3 className="text-lg font-bold text-slate-900">Resale Portfolio Mix</h3>
        <p className="text-xs text-slate-500 mt-0.5">Properties grouped by optimal resale timeline</p>
      </div>

      <div className="relative h-48 w-full flex items-center justify-center my-4">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={75}
              paddingAngle={4}
              dataKey="value"
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        
        {/* Central Label */}
        <div className="absolute flex flex-col items-center justify-center">
          <span className="text-2xl font-extrabold text-slate-800">{total}</span>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Properties</span>
        </div>
      </div>

      {/* Legend list */}
      <div className="flex flex-col gap-2 pt-2 border-t border-slate-50">
        {chartData.map((item, index) => (
          <div key={index} className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }}></span>
              <span className="font-medium text-slate-600">{item.name}</span>
            </div>
            <span className="font-bold text-slate-900">
              {item.value} ({roundPercent(item.value / total * 100)}%)
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function roundPercent(v) {
  return Math.round(v * 10) / 10;
}
