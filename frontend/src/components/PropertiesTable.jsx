import React from 'react';
import { Eye, Trash2, ArrowUpRight, TrendingUp } from 'lucide-react';

export default function PropertiesTable({ properties, onViewDetails, onDeleteProperty }) {
  const getStatusBadge = (timing) => {
    if (!timing) return <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-800">Under Review</span>;
    
    if (timing.toLowerCase().includes('sell now')) {
      return (
        <span className="inline-flex items-center rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-bold text-orange-800 shadow-sm animate-pulse">
          Sell Now
        </span>
      );
    } else if (timing.toLowerCase().includes('hold') || timing.toLowerCase().includes('wait')) {
      return (
        <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-semibold text-green-800 shadow-sm">
          Hold & Wait
        </span>
      );
    } else {
      return (
        <span className="inline-flex items-center rounded-full bg-brand-100 px-2.5 py-0.5 text-xs font-semibold text-brand-800 shadow-sm">
          Ready Sale
        </span>
      );
    }
  };

  return (
    <div className="rounded-2xl border border-slate-150 bg-white p-6 shadow-sm col-span-1 lg:col-span-3">
      <div className="flex items-center justify-between pb-6">
        <div>
          <h3 className="text-lg font-bold text-slate-900">Tracked Properties</h3>
          <p className="text-xs text-slate-500 mt-0.5">Your saved off-plan property predictions</p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 text-xs font-semibold uppercase tracking-wider text-slate-400">
              <th className="py-3 px-4">Property / Project</th>
              <th className="py-3 px-4">Type & Beds</th>
              <th className="py-3 px-4 text-right">Purchase Price</th>
              <th className="py-3 px-4 text-right">Predicted Resale</th>
              <th className="py-3 px-4 text-right">Proj. ROI</th>
              <th className="py-3 px-4 text-center">Timing Status</th>
              <th className="py-3 px-4 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50 text-sm">
            {properties.length === 0 ? (
              <tr>
                <td colSpan="7" className="py-10 text-center text-slate-400">
                  <div className="flex flex-col items-center gap-2">
                    <TrendingUp className="h-8 w-8 text-slate-300" />
                    <span>No properties tracked yet. Add your first property to begin.</span>
                  </div>
                </td>
              </tr>
            ) : (
              properties.map((prop, index) => {
                const appreciation = ((prop.predicted_resale_price_aed - prop.original_price_aed) / prop.original_price_aed) * 100;
                
                return (
                  <tr key={prop.id || index} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3.5 px-4 font-semibold text-slate-800">
                      <div>
                        <p>{prop.project_name}</p>
                        <p className="text-xs text-slate-400 font-normal">by {prop.developer_name} • {prop.community_name}</p>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">
                      {prop.bedrooms}BR {prop.property_type}
                      <p className="text-xs text-slate-400">{prop.area_sqft} sq.ft</p>
                    </td>
                    <td className="py-3.5 px-4 text-right font-medium text-slate-700">
                      AED {prop.original_price_aed.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 text-right font-semibold text-brand-600">
                      AED {prop.predicted_resale_price_aed.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <span className="inline-flex items-center gap-0.5 font-bold text-green-600">
                        {prop.roi_percentage ? `+${prop.roi_percentage}%` : `+${appreciation.toFixed(1)}%`}
                        <ArrowUpRight className="h-3 w-3" />
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      {getStatusBadge(prop.optimal_resale_timing)}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => onViewDetails(prop)}
                          className="p-1.5 text-brand-600 hover:bg-brand-50 rounded-lg transition-colors"
                          title="View Details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => onDeleteProperty(prop.id || index)}
                          className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
