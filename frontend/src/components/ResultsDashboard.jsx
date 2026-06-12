import React from 'react';
import { ArrowLeft, ShieldCheck, HelpCircle, DollarSign, Percent, Clock, Briefcase, TrendingUp } from 'lucide-react';
import ComparableSalesTable from './ComparableSalesTable';

export default function ResultsDashboard({ result, inputData, onBack, onSave }) {
  if (!result) return null;

  const getTimingBadgeColor = (timing) => {
    if (timing.toLowerCase().includes('sell now')) return 'bg-orange-100 text-orange-800 border-orange-200';
    if (timing.toLowerCase().includes('hold') || timing.toLowerCase().includes('wait')) return 'bg-green-100 text-green-800 border-green-200';
    return 'bg-brand-100 text-brand-800 border-brand-200';
  };

  return (
    <div className="space-y-6 animate-fade-in py-6">
      
      {/* Top action bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 hover:bg-slate-100 px-3 py-1.5 rounded-full border border-slate-200 transition-colors bg-white shadow-sm"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Enter Different Property</span>
        </button>

        {/* Buttons removed */}
      </div>

      {/* Main Results Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Main metrics & Breakdown */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Main price card */}
          <div className="rounded-2xl border border-brand-100/50 bg-gradient-to-br from-brand-600 via-brand-700 to-brand-800 p-6 text-white shadow-premium relative overflow-hidden">
            {/* Soft decorative glow background */}
            <div className="absolute right-0 top-0 h-48 w-48 rounded-full bg-white/5 blur-3xl pointer-events-none"></div>
            
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-brand-100">
                  Predicted Resale Value
                </span>
                <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight mt-1">
                  AED {result.predicted_resale_price_aed.toLocaleString()}
                </h2>
                <p className="text-xs text-brand-100 mt-1.5 font-medium">
                  Projected PSF: AED {result.predicted_resale_psf} / sqft
                </p>
              </div>

              <div className="text-right">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/20 px-3 py-1 text-xs font-bold">
                  <TrendingUp className="h-3.5 w-3.5" />
                  <span>+{result.appreciation_percentage}% Appreciation</span>
                </span>
                <p className="text-[10px] text-brand-200 mt-2">vs. AED {inputData.original_price_aed.toLocaleString()} launch price</p>
              </div>
            </div>

            <div className="mt-8 pt-5 border-t border-white/10 flex items-center justify-between text-xs text-brand-100">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4" />
                <span>Confidence Score: <span className="font-bold text-white">{Math.round(result.confidence_score * 100)}%</span></span>
              </div>
              <p>Based on DLD Transaction Algorithm</p>
            </div>
          </div>

          {/* Financial Breakdown Card */}
          <div className="rounded-2xl border border-slate-150 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900 border-b border-slate-50 pb-4">💰 Financial Exit Breakdown</h3>
            
            <div className="mt-4 space-y-3.5">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500 font-medium flex items-center gap-1.5">
                  <DollarSign className="h-4 w-4 text-slate-400" />
                  Original Price
                </span>
                <span className="font-semibold text-slate-700">AED {inputData.original_price_aed.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500 font-medium flex items-center gap-1.5">
                  <Percent className="h-4 w-4 text-slate-400" />
                  Total Paid So Far ({inputData.payment_stage_percent}%)
                </span>
                <span className="font-semibold text-slate-700">AED {inputData.total_paid_aed.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500 font-medium flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-slate-400" />
                  Projected Resale Value
                </span>
                <span className="font-semibold text-slate-700">AED {result.predicted_resale_price_aed.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500 font-medium flex items-center gap-1.5">
                  <Briefcase className="h-4 w-4 text-slate-400" />
                  Estimated Transaction Fees
                </span>
                <span className="font-semibold text-red-500">- AED {result.transaction_fees_aed.toLocaleString()}</span>
              </div>
              
              {/* Fee footnote */}
              <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 text-[10px] text-slate-400 flex flex-col gap-1">
                <p>Fee Breakdown:</p>
                <div className="grid grid-cols-3 gap-2">
                  <p>• DLD Transfer (4%): AED {(result.predicted_resale_price_aed * 0.04).toLocaleString()}</p>
                  <p>• Brokerage (2%): AED {(result.predicted_resale_price_aed * 0.02).toLocaleString()}</p>
                  <p>• Developer NOC: AED 5,000</p>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-4 mt-2 flex justify-between items-center">
                <div>
                  <span className="text-sm font-bold text-slate-800">PROJECTED NET PROFIT</span>
                  <p className="text-[10px] text-slate-400">Exit Cash Inflow - Total Paid - Fees</p>
                </div>
                <span className="text-2xl font-extrabold text-green-600">AED {result.net_profit_aed.toLocaleString()}</span>
              </div>

              <div className="flex justify-between items-center text-sm pt-2">
                <span className="text-slate-500 font-semibold">Net ROI on Capital Paid</span>
                <span className="inline-flex items-center gap-0.5 rounded-full bg-green-50 px-2.5 py-1 text-xs font-bold text-green-700 border border-green-150">
                  +{result.roi_percentage}%
                </span>
              </div>
            </div>
          </div>

        </div>

        {/* Right 1 Col: Timing & Agent Connect */}
        <div className="space-y-6">
          
          {/* Market Sentiment Card */}
          {result.market_sentiment && (
            <div className="rounded-2xl border border-slate-150 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-bold text-slate-900 pb-4 border-b border-slate-50">📰 Market Sentiment</h3>
              <div className="mt-4 space-y-3.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500 font-medium">Internet Sentiment Score:</span>
                  <span className={`px-2 py-0.5 rounded-full font-bold ${result.sentiment_score >= 0.3 ? 'bg-green-50 text-green-700' : (result.sentiment_score < 0.0 ? 'bg-red-50 text-red-700' : 'bg-slate-100 text-slate-700')}`}>
                    {result.sentiment_score >= 0.3 ? '🟢 Positive' : (result.sentiment_score < 0.0 ? '🔴 Cautionary' : '🟡 Neutral')} ({result.sentiment_score})
                  </span>
                </div>
                <p className="text-xs text-slate-600 font-medium leading-relaxed bg-slate-50 border border-slate-100 rounded-xl p-3">
                  {result.market_sentiment}
                </p>
              </div>
            </div>
          )}

          {/* Timing recommendation */}
          <div className="rounded-2xl border border-slate-150 bg-white p-6 shadow-sm flex flex-col justify-between">
            <div>
              <h3 className="text-lg font-bold text-slate-900 pb-4 border-b border-slate-50">⏰ Optimal Selling Timing</h3>
              
              <div className="mt-4">
                <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-bold ${getTimingBadgeColor(result.optimal_resale_timing)}`}>
                  RECOMMENDATION: {result.optimal_resale_timing.toUpperCase()}
                </span>
                <p className="text-xs text-slate-600 mt-3 font-medium leading-relaxed bg-slate-50 border border-slate-100 rounded-xl p-3.5">
                  {result.timing_reason}
                </p>
              </div>

              {/* Timing timeline list */}
              <div className="mt-5 space-y-3 text-xs">
                <p className="font-bold text-slate-500 uppercase tracking-wider text-[10px]">Timeline Benchmarks:</p>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 font-medium">Original Launch (Year 1)</span>
                  <span className="font-semibold text-slate-600">~6% Appreciation</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 font-medium">Visible Construction (Year 2)</span>
                  <span className="font-semibold text-slate-600">10-25% Appreciation</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 font-medium">6-12 Months Pre-Handover</span>
                  <span className="font-bold text-brand-600">Peak Pre-Handover</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 font-medium">6-12 Months Post-Handover</span>
                  <span className="font-bold text-green-600">True Exit Peak (+35-50%)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Connect with agent card removed */}

        </div>

      </div>

      {/* Comparable sales row */}
      <div className="mt-6">
        <ComparableSalesTable sales={result.comparable_recent_sales} />
      </div>

    </div>
  );
}
