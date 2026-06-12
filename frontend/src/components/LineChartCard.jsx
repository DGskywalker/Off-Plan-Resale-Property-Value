import React, { useState } from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Calendar } from 'lucide-react';

export default function LineChartCard({ data }) {
  const [metric, setMetric] = useState('appreciation'); // 'appreciation' or 'psf'
  
  // Format data for chart
  const chartData = data.map(item => ({
    name: item.year.toString(),
    appreciation: item.resale_premium,
    psf: item.avg_psf,
  }));

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const isAppr = metric === 'appreciation';
      const val = payload[0].value;
      return (
        <div className="rounded-xl border border-slate-100 bg-white p-3 shadow-lg">
          <p className="text-xs font-semibold text-slate-500">{payload[0].payload.name}</p>
          <p className="text-sm font-bold text-brand-700 mt-1">
            {isAppr ? `+${val}% Premium` : `AED ${val.toLocaleString()}/sq.ft`}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="rounded-2xl border border-slate-150 bg-white p-6 shadow-sm col-span-1 lg:col-span-2">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Market Performance Trend</h3>
          <p className="text-xs text-slate-500 mt-0.5">Historical and projected premium and PSF rates</p>
        </div>
        
        <div className="flex items-center gap-2 self-end sm:self-center">
          <select
            value={metric}
            onChange={(e) => setMetric(e.target.value)}
            className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 focus:outline-none focus:ring-2 focus:ring-brand-500 shadow-sm"
          >
            <option value="appreciation">Resale Premium (%)</option>
            <option value="psf">Price Per Sqft (AED)</option>
          </select>
        </div>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.25}/>
                <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.00}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
            <XAxis 
              dataKey="name" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 500 }} 
            />
            <YAxis 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 500 }}
              tickFormatter={(v) => metric === 'appreciation' ? `+${v}%` : `${v}`} 
            />
            <Tooltip content={<CustomTooltip />} />
            <Area 
              type="monotone" 
              dataKey={metric} 
              stroke="#7c3aed" 
              strokeWidth={2.5} 
              fillOpacity={1} 
              fill="url(#chartGradient)" 
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
