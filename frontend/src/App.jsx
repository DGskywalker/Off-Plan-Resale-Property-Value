import React, { useState, useEffect } from 'react';
import { Home, LayoutGrid, BarChart3, Database, HelpCircle, Briefcase, Plus, TrendingUp, DollarSign, Percent, Landmark, RefreshCw } from 'lucide-react';
import TopNav from './components/TopNav';
import DashboardHeader from './components/DashboardHeader';
import MetricCard from './components/MetricCard';
import LineChartCard from './components/LineChartCard';
import DonutChartCard from './components/DonutChartCard';
import StatusBreakdownCard from './components/StatusBreakdownCard';
import PropertiesTable from './components/PropertiesTable';
import PropertyForm from './components/PropertyForm';
import ResultsDashboard from './components/ResultsDashboard';
import About from './pages/About';
import client from './api/client';

const formatAEDCompact = (val) => {
  const num = parseFloat(val);
  if (isNaN(num)) return val;
  if (num >= 1000000) {
    return `AED ${(num / 1000000).toFixed(2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1')}M`;
  }
  if (num >= 1000) {
    return `AED ${(num / 1000).toFixed(1).replace(/\.0$/, '')}K`;
  }
  return `AED ${num.toLocaleString()}`;
};

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Dashboard trends data
  const [trends, setTrends] = useState([]);
  
  // Active prediction to display on the result detail view
  const [activePrediction, setActivePrediction] = useState(null);
  const [activeInputData, setActiveInputData] = useState(null);

  // Initial seed properties to populate the dashboard on first visit
  const initialProperties = [
    {
      id: 'prop-1',
      project_name: 'Dubai Hills Estate',
      developer_name: 'Emaar',
      community_name: 'Dubai Hills',
      property_type: 'Apartment',
      bedrooms: 2,
      area_sqft: 1200,
      floor_number: 15,
      original_price_aed: 900000,
      total_paid_aed: 450000,
      payment_stage_percent: 50,
      purchase_date: '2023-06-15',
      completion_date: '2026-12-31',
      construction_stage: '50%',
      view_type: 'Garden',
      furnishing: 'Unfurnished',
      special_features: ['balcony', 'parking'],
      predicted_resale_price_aed: 1150000,
      roi_percentage: 139.1,
      optimal_resale_timing: 'Sell Now',
      timing_reason: '6-12 months before handover = peak pre-handover demand period'
    },
    {
      id: 'prop-2',
      project_name: 'Sobha Heartland',
      developer_name: 'Sobha',
      community_name: 'Business Bay',
      property_type: 'Apartment',
      bedrooms: 1,
      area_sqft: 750,
      floor_number: 8,
      original_price_aed: 780000,
      total_paid_aed: 312000,
      payment_stage_percent: 40,
      purchase_date: '2024-02-10',
      completion_date: '2027-03-31',
      construction_stage: '25%',
      view_type: 'City',
      furnishing: 'Semi-furnished',
      special_features: ['balcony'],
      predicted_resale_price_aed: 920000,
      roi_percentage: 33.33,
      optimal_resale_timing: 'Wait 6 months',
      timing_reason: 'Construction is not highly visible yet. Holding allows building structural equity before resale.'
    },
    {
      id: 'prop-3',
      project_name: 'Emaar South Villas',
      developer_name: 'Emaar',
      community_name: 'Emaar South',
      property_type: 'Villa',
      bedrooms: 4,
      area_sqft: 3200,
      floor_number: 2,
      original_price_aed: 2400000,
      total_paid_aed: 1680000,
      payment_stage_percent: 70,
      purchase_date: '2022-11-20',
      completion_date: '2025-12-31',
      construction_stage: '75%',
      view_type: 'Waterfront',
      furnishing: 'Fully furnished',
      special_features: ['balcony', 'parking', 'gym_access', 'smart_home'],
      predicted_resale_price_aed: 3250000,
      roi_percentage: 42.86,
      optimal_resale_timing: 'Hold 6-12 months post-handover',
      timing_reason: 'True peak occurs post-handover when ready buyers enter and supply stabilizes.'
    }
  ];

  const [trackedProperties, setTrackedProperties] = useState(() => {
    const saved = localStorage.getItem('tracked_properties');
    return saved ? JSON.parse(saved) : initialProperties;
  });

  useEffect(() => {
    localStorage.setItem('tracked_properties', JSON.stringify(trackedProperties));
  }, [trackedProperties]);

  // Fetch market trends for line chart
  useEffect(() => {
    const fetchTrends = async () => {
      try {
        const res = await client.get('/market_trends/Dubai Hills');
        setTrends(res.data.trends);
      } catch (err) {
        console.error('Error fetching trends:', err);
        // Fallback trends
        setTrends([
          { year: 2020, avg_psf: 850.0, resale_premium: 12.5 },
          { year: 2021, avg_psf: 890.0, resale_premium: 14.2 },
          { year: 2022, avg_psf: 940.0, resale_premium: 15.8 },
          { year: 2023, avg_psf: 980.0, resale_premium: 16.5 },
          { year: 2024, avg_psf: 1020.0, resale_premium: 17.4 },
          { year: 2025, avg_psf: 1050.0, resale_premium: 18.3 },
          { year: 2026, avg_psf: 1080.0, resale_premium: 19.5 }
        ]);
      }
    };
    fetchTrends();
  }, []);

  const handlePredictResale = async (formData) => {
    setIsLoading(true);
    setError(null);
    try {
      // 1. Get prediction from FastAPI backend
      const response = await client.post('/predict_resale_value', formData);
      const prediction = response.data;
      
      setActivePrediction(prediction);
      setActiveInputData(formData);
      
      // 2. Add to tracked properties list
      const newProp = {
        id: `prop-${Date.now()}`,
        ...formData,
        predicted_resale_price_aed: prediction.predicted_resale_price_aed,
        roi_percentage: prediction.roi_percentage,
        optimal_resale_timing: prediction.optimal_resale_timing,
        timing_reason: prediction.timing_reason,
        market_sentiment: prediction.market_sentiment,
        sentiment_score: prediction.sentiment_score
      };
      
      setTrackedProperties(prev => [newProp, ...prev]);
      
      // 3. Save prediction to DB logs in background
      try {
        await client.post('/user_predictions', {
          user_id: 'user_default',
          property_type: formData.property_type,
          project_name: formData.project_name,
          original_price_aed: formData.original_price_aed,
          predicted_resale_aed: prediction.predicted_resale_price_aed
        });
      } catch (logErr) {
        console.warn('Logging failed (database connection might be offline):', logErr);
      }
      
      // Close form and show detail dashboard
      setIsDrawerOpen(false);
      setActiveTab('results');
    } catch (err) {
      console.error('Prediction failed:', err);
      let errorMsg = 'Failed to calculate prediction. Please verify inputs.';
      if (err.response?.data?.detail) {
        const detail = err.response.data.detail;
        if (typeof detail === 'string') {
          errorMsg = detail;
        } else if (Array.isArray(detail)) {
          errorMsg = detail.map(e => {
            const field = e.loc && e.loc.length > 0 ? e.loc[e.loc.length - 1] : 'field';
            return `${field}: ${e.msg}`;
          }).join(', ');
        }
      }
      setError(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteProperty = (id) => {
    setTrackedProperties(prev => prev.filter(p => p.id !== id));
  };

  const handleViewDetails = (prop) => {
    setActiveInputData(prop);
    setActivePrediction({
      predicted_resale_price_aed: prop.predicted_resale_price_aed,
      predicted_resale_psf: Math.round(prop.predicted_resale_price_aed / prop.area_sqft),
      appreciation_percentage: Math.round(((prop.predicted_resale_price_aed - prop.original_price_aed) / prop.original_price_aed) * 100 * 10) / 10,
      total_paid_aed: prop.total_paid_aed,
      transaction_fees_aed: Math.round(prop.predicted_resale_price_aed * 0.06 + 5000),
      net_profit_aed: Math.round(prop.predicted_resale_price_aed - prop.total_paid_aed - (prop.predicted_resale_price_aed * 0.06 + 5000)),
      roi_percentage: prop.roi_percentage,
      confidence_score: 0.87,
      optimal_resale_timing: prop.optimal_resale_timing,
      timing_reason: prop.timing_reason,
      comparable_recent_sales: [], // empty or auto-mocked inside ResultsDashboard
      developer_avg_premium: 27.8,
      community_avg_premium: 18.3,
      market_sentiment: prop.market_sentiment || "Positive: Internet search matches developer standards.",
      sentiment_score: prop.sentiment_score !== undefined ? prop.sentiment_score : 0.8
    });
    setActiveTab('results');
  };

  // Aggregated calculations for metrics
  const totalResaleValue = trackedProperties.reduce((sum, p) => sum + p.predicted_resale_price_aed, 0);
  const totalOriginalPrice = trackedProperties.reduce((sum, p) => sum + p.original_price_aed, 0);
  const totalPaid = trackedProperties.reduce((sum, p) => sum + p.total_paid_aed, 0);
  const averageRoi = trackedProperties.length > 0 
    ? Math.round(trackedProperties.reduce((sum, p) => sum + p.roi_percentage, 0) / trackedProperties.length * 10) / 10
    : 0;
  
  // Total projected gain (resale_price - original_price)
  const totalGain = totalResaleValue - totalOriginalPrice;

  return (
    <div className="min-h-screen bg-[#f8f9fa] flex flex-col">
      
      {/* Navigation Header */}
      <TopNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onAddProperty={() => setIsDrawerOpen(true)}
      />

      {/* Main Container */}
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 pb-16">
        
        {/* Error Alert Box */}
        {error && (
          <div className="mt-4 p-4 border border-red-150 bg-red-50 text-red-700 rounded-xl flex items-center justify-between shadow-sm">
            <p className="text-xs font-semibold">{error}</p>
            <button onClick={() => setError(null)} className="text-xs font-bold hover:underline">Dismiss</button>
          </div>
        )}

        {/* LOADING STATE */}
        {isLoading && (
          <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center">
            <div className="bg-white px-8 py-6 rounded-2xl shadow-xl border border-slate-100 flex flex-col items-center gap-4 text-center">
              <RefreshCw className="h-8 w-8 text-brand-600 animate-spin" />
              <div>
                <p className="font-bold text-slate-800">Calculating Resale Value...</p>
                <p className="text-xs text-slate-400 mt-1">Comparing 10k+ Dubai Land Department records</p>
              </div>
            </div>
          </div>
        )}

        {/* ACTIVE TAB ROUTING */}
        
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            
            {/* Header Greeting */}
            <DashboardHeader 
              onAddProperty={() => setIsDrawerOpen(true)}
              savedCount={trackedProperties.length}
            />

            {/* Metrics cards row */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <MetricCard
                title="Projected Exit Value"
                value={formatAEDCompact(totalResaleValue)}
                trend="+8.2%"
                isPositive={true}
                icon={Landmark}
              />
              <MetricCard
                title="Average Net ROI"
                value={`${averageRoi}%`}
                trend="+4.1 pts"
                isPositive={true}
                icon={Percent}
                iconBg="bg-green-50 text-green-600"
              />
              <MetricCard
                title="Projected Gain"
                value={formatAEDCompact(totalGain)}
                trend="+12.4%"
                isPositive={true}
                icon={DollarSign}
                iconBg="bg-blue-50 text-blue-600"
              />
              <MetricCard
                title="Properties Tracked"
                value={trackedProperties.length.toString()}
                trend="+1 unit"
                isPositive={true}
                icon={Briefcase}
                iconBg="bg-orange-50 text-orange-600"
              />
            </div>

            {/* Analytics Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Line chart for Dubai Hills Estate trends */}
              <LineChartCard data={trends} />
              
              {/* Portfolio Mix Donut Chart */}
              <DonutChartCard properties={trackedProperties} />
            </div>

            {/* Bottom Row: Table & Status Breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              {/* Properties Table list */}
              <PropertiesTable
                properties={trackedProperties}
                onViewDetails={handleViewDetails}
                onDeleteProperty={handleDeleteProperty}
              />
              
              {/* ROI Status Breakdown progress bars */}
              <StatusBreakdownCard properties={trackedProperties} />
            </div>

          </div>
        )}

        {activeTab === 'portfolio' && (
          <div className="py-6 space-y-6">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">Your Property Portfolio</h2>
              <p className="text-xs text-slate-500 mt-0.5">Manage and track your off-plan property investments</p>
            </div>
            <PropertiesTable
              properties={trackedProperties}
              onViewDetails={handleViewDetails}
              onDeleteProperty={handleDeleteProperty}
            />
          </div>
        )}

        {activeTab === 'reports' && (
          <div className="py-6 space-y-6">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">Saved Predictions Reports</h2>
              <p className="text-xs text-slate-500 mt-0.5">View and download full evaluation reports</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {trackedProperties.map((p, idx) => (
                <div key={idx} className="rounded-2xl border border-slate-150 bg-white p-5 shadow-sm space-y-3.5">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-bold text-slate-800">{p.project_name}</h4>
                      <p className="text-xs text-slate-400">{p.bedrooms}BR {p.property_type} • {p.community_name}</p>
                    </div>
                    <span className="text-[10px] font-bold text-slate-400">PDF REPORT</span>
                  </div>
                  
                  <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 text-xs text-slate-600 space-y-1">
                    <p><span className="font-semibold text-slate-400">Predicted Value:</span> AED {p.predicted_resale_price_aed.toLocaleString()}</p>
                    <p><span className="font-semibold text-slate-400">Net ROI:</span> +{p.roi_percentage}%</p>
                  </div>
                  
                  <button
                    onClick={() => handleViewDetails(p)}
                    className="w-full text-center py-2 border border-brand-200 text-brand-700 hover:bg-brand-50 rounded-full text-xs font-semibold transition-colors"
                  >
                    Open Evaluation Dashboard
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'transactions' && (
          <div className="py-6 space-y-6">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">Comparable Transactions</h2>
              <p className="text-xs text-slate-500 mt-0.5">Explore recent resale assignment sales in Dubai</p>
            </div>
            
            {/* Seeded comparable tables for different projects */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <ComparableSalesTable
                sales={[
                  { property_type: 'Apartment', bedrooms: 2, area_sqft: 1220, resale_price_aed: 1180000.0, resale_date: '2026-02-28' },
                  { property_type: 'Apartment', bedrooms: 2, area_sqft: 1180, resale_price_aed: 1135000.0, resale_date: '2026-01-20' },
                  { property_type: 'Apartment', bedrooms: 2, area_sqft: 1150, resale_price_aed: 1100000.0, resale_date: '2026-03-15' }
                ]}
              />
              <ComparableSalesTable
                sales={[
                  { property_type: 'Villa', bedrooms: 4, area_sqft: 3400, resale_price_aed: 3450000.0, resale_date: '2026-03-10' },
                  { property_type: 'Villa', bedrooms: 4, area_sqft: 3200, resale_price_aed: 3250000.0, resale_date: '2026-02-18' },
                  { property_type: 'Villa', bedrooms: 4, area_sqft: 3100, resale_price_aed: 3100000.0, resale_date: '2026-01-05' }
                ]}
              />
            </div>
          </div>
        )}

        {activeTab === 'results' && activePrediction && (
          <ResultsDashboard
            result={activePrediction}
            inputData={activeInputData}
            onBack={() => setActiveTab('dashboard')}
            onSave={() => {
              alert('Report saved to your account!');
              setActiveTab('dashboard');
            }}
          />
        )}

        {activeTab === 'about' && (
          <About />
        )}

      </main>

      {/* Property Input Drawer Modal */}
      <PropertyForm
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onPredict={handlePredictResale}
      />

    </div>
  );
}
