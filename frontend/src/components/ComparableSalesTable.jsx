import React from 'react';
import { Landmark, ArrowUpRight } from 'lucide-react';

export default function ComparableSalesTable({ sales = [] }) {
  return (
    <div className="rounded-2xl border border-slate-150 bg-white p-6 shadow-sm">
      <div className="flex items-center gap-2 pb-4 border-b border-slate-50">
        <div className="h-8 w-8 bg-brand-50 rounded-lg flex items-center justify-center text-brand-600">
          <Landmark className="h-4.5 w-4.5" />
        </div>
        <div>
          <h3 className="text-base font-bold text-slate-900">Similar Recent Resales (Same Project)</h3>
          <p className="text-xs text-slate-500 mt-0.5">Recently executed assignment transactions for comparable units</p>
        </div>
      </div>

      <div className="overflow-x-auto mt-4">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="text-xs font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-100">
              <th className="py-2.5 px-3">Unit Specs</th>
              <th className="py-2.5 px-3 text-right">Built Area</th>
              <th className="py-2.5 px-3 text-right">Resale Price</th>
              <th className="py-2.5 px-3 text-right">Price per Sqft</th>
              <th className="py-2.5 px-3 text-center">Execution Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50 text-sm">
            {sales.length === 0 ? (
              <tr>
                <td colSpan="5" className="py-6 text-center text-slate-400">
                  No comparable transactions found.
                </td>
              </tr>
            ) : (
              sales.map((sale, idx) => {
                const psf = Math.round(sale.resale_price_aed / sale.area_sqft);
                return (
                  <tr key={idx} className="hover:bg-slate-50/25 transition-colors">
                    <td className="py-3 px-3 font-semibold text-slate-800">
                      {sale.bedrooms}BR {sale.property_type}
                    </td>
                    <td className="py-3 px-3 text-right text-slate-600">
                      {sale.area_sqft.toLocaleString()} sq.ft
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-slate-900">
                      AED {sale.resale_price_aed.toLocaleString()}
                    </td>
                    <td className="py-3 px-3 text-right text-brand-600 font-medium">
                      AED {psf.toLocaleString()} / sqft
                    </td>
                    <td className="py-3 px-3 text-center text-slate-500 font-medium">
                      {sale.resale_date}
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
