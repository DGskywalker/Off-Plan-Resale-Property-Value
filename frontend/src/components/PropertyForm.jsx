import React, { useState, useEffect, useRef } from 'react';
import { X, Search, Check, AlertCircle, Loader } from 'lucide-react';
import client from '../api/client';

export default function PropertyForm({ isOpen, onClose, onPredict }) {
  const [formData, setFormData] = useState({
    property_type: 'Apartment',
    bedrooms: 2,
    area_sqft: 1200,
    floor_number: 15,
    project_name: '',
    developer_name: '',
    community_name: '',
    original_price_aed: 900000,
    purchase_date: '2023-06-15',
    payment_plan_type: '1%/month',
    total_paid_aed: 450000,
    payment_stage_percent: 50,
    completion_date: '2027-12-31',
    construction_stage: '50%',
    view_type: 'Garden',
    furnishing: 'Unfurnished',
    special_features: ['balcony', 'parking']
  });

  const [errors, setErrors] = useState({});
  const [isFetchingDetails, setIsFetchingDetails] = useState(false);
  const [fetchedSentiment, setFetchedSentiment] = useState(null);

  // Auto-calculate payment percentage when price or paid amount changes
  useEffect(() => {
    const price = parseFloat(formData.original_price_aed) || 0;
    const paid = parseFloat(formData.total_paid_aed) || 0;
    if (price > 0) {
      const pct = Math.round((paid / price) * 100);
      setFormData(prev => ({ ...prev, payment_stage_percent: pct }));
    }
  }, [formData.original_price_aed, formData.total_paid_aed]);

  const handleFetchProjectDetails = async () => {
    if (!formData.project_name) return;
    setIsFetchingDetails(true);
    setErrors(prev => ({ ...prev, project_name: null }));
    try {
      const response = await client.get(`/fetch_project_details?project_name=${encodeURIComponent(formData.project_name)}`);
      const data = response.data;
      
      setFormData(prev => ({
        ...prev,
        developer_name: data.developer_name,
        community_name: data.community_name,
        completion_date: data.completion_date
      }));
      setFetchedSentiment(data.market_sentiment);
    } catch (err) {
      console.error('Error fetching project details:', err);
      setErrors(prev => ({ ...prev, project_name: 'Could not fetch details. Please enter manually.' }));
    } finally {
      setIsFetchingDetails(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear validation error when editing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  };

  const handleCheckboxChange = (feature) => {
    setFormData(prev => {
      const current = prev.special_features;
      const updated = current.includes(feature)
        ? current.filter(f => f !== feature)
        : [...current, feature];
      return { ...prev, special_features: updated };
    });
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.project_name) {
      newErrors.project_name = 'Project name is required';
    } else if (!formData.developer_name || !formData.community_name) {
      newErrors.project_name = 'Please click "Fetch Details" to search developer & community on the internet, or fill them below.';
    }
    if (!formData.area_sqft || formData.area_sqft < 500 || formData.area_sqft > 5000) {
      newErrors.area_sqft = 'Area must be between 500 and 5000 sq.ft.';
    }
    if (!formData.original_price_aed || formData.original_price_aed < 500000 || formData.original_price_aed > 10000000) {
      newErrors.original_price_aed = 'Price must be between AED 500,000 and AED 10,000,000';
    }
    if (formData.total_paid_aed > formData.original_price_aed) {
      newErrors.total_paid_aed = 'Amount paid cannot exceed the purchase price';
    }
    if (formData.payment_stage_percent < 30) {
      newErrors.total_paid_aed = 'Developer requires minimum 30% paid before permitting resale assignment';
    }
    
    const pDate = new Date(formData.purchase_date);
    const cDate = new Date(formData.completion_date);
    if (pDate >= cDate) {
      newErrors.purchase_date = 'Purchase date must be prior to completion date';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) {
      onPredict(formData);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/60 backdrop-blur-sm transition-opacity duration-300">
      <div className="h-full w-full max-w-lg bg-white shadow-2xl flex flex-col overflow-hidden animate-slide-in">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 p-5 bg-gradient-to-r from-brand-600 to-brand-700 text-white">
          <div>
            <h2 className="text-lg font-bold">Add Property to Resale Tracker</h2>
            <p className="text-xs text-brand-100 mt-0.5">Input details for machine learning resale prediction</p>
          </div>
          <button onClick={onClose} className="rounded-lg p-1 text-brand-100 hover:text-white hover:bg-white/10 transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Content */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* Section 1: Basics */}
          <div className="bg-slate-50/50 rounded-2xl p-4 border border-slate-100 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">📝 Property Basics</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">Property Type</label>
                <select
                  name="property_type"
                  value={formData.property_type}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                >
                  <option>Apartment</option>
                  <option>Villa</option>
                  <option>Townhouse</option>
                  <option>Penthouse</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">Bedrooms</label>
                <select
                  name="bedrooms"
                  value={formData.bedrooms}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                >
                  <option value={1}>1 Bed</option>
                  <option value={2}>2 Beds</option>
                  <option value={3}>3 Beds</option>
                  <option value={4}>4 Beds</option>
                  <option value={5}>5+ Beds</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">Area (sq.ft)</label>
                <input
                  type="number"
                  name="area_sqft"
                  value={formData.area_sqft}
                  onChange={handleChange}
                  className={`w-full rounded-xl border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 ${errors.area_sqft ? 'border-red-300 bg-red-50/25' : 'border-slate-200 bg-white'}`}
                />
                {errors.area_sqft && <p className="text-[10px] text-red-500 mt-1 font-semibold">{errors.area_sqft}</p>}
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">Floor Number</label>
                <input
                  type="number"
                  name="floor_number"
                  value={formData.floor_number}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Project Details */}
          <div className="bg-slate-50/50 rounded-2xl p-4 border border-slate-100 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">🏗️ Project Details</h3>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">Project Name</label>
              <div className="relative flex gap-2">
                <input
                  type="text"
                  name="project_name"
                  placeholder="Enter any Dubai project (e.g. Binghatti Crest)..."
                  value={formData.project_name}
                  onChange={(e) => {
                    setFormData(prev => ({ ...prev, project_name: e.target.value }));
                    if (errors.project_name) setErrors(prev => ({ ...prev, project_name: null }));
                  }}
                  className={`w-full rounded-xl border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 ${errors.project_name ? 'border-red-300 bg-red-50/25' : 'border-slate-200 bg-white'}`}
                />
                <button
                  type="button"
                  onClick={handleFetchProjectDetails}
                  disabled={isFetchingDetails || !formData.project_name}
                  className="px-4 py-2 text-xs font-bold text-white bg-brand-600 rounded-xl hover:bg-brand-700 disabled:bg-slate-200 disabled:text-slate-400 flex items-center gap-1.5 transition-colors shrink-0"
                >
                  {isFetchingDetails ? (
                    <>
                      <Loader className="h-3.5 w-3.5 animate-spin" />
                      <span>Searching...</span>
                    </>
                  ) : (
                    <span>Fetch Details</span>
                  )}
                </button>
              </div>
              {errors.project_name && <p className="text-[10px] text-red-500 mt-1 font-semibold">{errors.project_name}</p>}
            </div>

            {formData.developer_name && (
              <div className="bg-white rounded-xl p-4 border border-slate-150 text-xs space-y-3.5">
                <div className="flex items-center justify-between text-green-700 font-bold bg-green-50 px-2.5 py-1.5 rounded-lg border border-green-100">
                  <span>✨ Internet Details Fetched Successfully</span>
                </div>
                {fetchedSentiment && (
                  <div className="text-slate-600 bg-slate-50 border border-slate-100 rounded-lg p-2.5">
                    <span className="font-bold text-slate-700 block mb-0.5">Market Sentiment:</span>
                    {fetchedSentiment}
                  </div>
                )}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Developer</label>
                    <input
                      type="text"
                      name="developer_name"
                      value={formData.developer_name}
                      onChange={handleChange}
                      className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-brand-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Community</label>
                    <input
                      type="text"
                      name="community_name"
                      value={formData.community_name}
                      onChange={handleChange}
                      className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-brand-500"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Section 3: Purchase Details */}
          <div className="bg-slate-50/50 rounded-2xl p-4 border border-slate-100 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">💰 Purchase Details</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">Original Price (AED)</label>
                <input
                  type="number"
                  name="original_price_aed"
                  value={formData.original_price_aed}
                  onChange={handleChange}
                  className={`w-full rounded-xl border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 ${errors.original_price_aed ? 'border-red-300 bg-red-50/25' : 'border-slate-200 bg-white'}`}
                />
                {errors.original_price_aed && <p className="text-[10px] text-red-500 mt-1 font-semibold">{errors.original_price_aed}</p>}
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">Purchase Date</label>
                <input
                  type="date"
                  name="purchase_date"
                  value={formData.purchase_date}
                  onChange={handleChange}
                  className={`w-full rounded-xl border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 ${errors.purchase_date ? 'border-red-300 bg-red-50/25' : 'border-slate-200 bg-white'}`}
                />
                {errors.purchase_date && <p className="text-[10px] text-red-500 mt-1 font-semibold">{errors.purchase_date}</p>}
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">Total Paid So Far (AED)</label>
                <input
                  type="number"
                  name="total_paid_aed"
                  value={formData.total_paid_aed}
                  onChange={handleChange}
                  className={`w-full rounded-xl border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 ${errors.total_paid_aed ? 'border-red-300 bg-red-50/25' : 'border-slate-200 bg-white'}`}
                />
                {errors.total_paid_aed && <p className="text-[10px] text-red-500 mt-1 font-semibold">{errors.total_paid_aed}</p>}
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">Payment Plan Type</label>
                <select
                  name="payment_plan_type"
                  value={formData.payment_plan_type}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                >
                  <option>1%/month</option>
                  <option>60/40 Plan</option>
                  <option>50/50 Plan</option>
                  <option>70/30 Plan</option>
                  <option>80/20 Plan</option>
                </select>
              </div>
            </div>
            
            <div className="bg-white rounded-xl p-3 border border-slate-150 flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-500">Auto-Calculated Paid %:</span>
              <span className={`font-bold px-2 py-0.5 rounded-full ${formData.payment_stage_percent >= 40 ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                {formData.payment_stage_percent}%
              </span>
            </div>
            {formData.payment_stage_percent < 40 && (
              <div className="flex items-start gap-1.5 text-[10px] text-orange-600 bg-orange-50/50 border border-orange-100 p-2.5 rounded-xl">
                <AlertCircle className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                <span>Note: Most top developers require 30% to 40% paid before assigning and selling.</span>
              </div>
            )}
          </div>

          {/* Section 4: Timeline & Status */}
          <div className="bg-slate-50/50 rounded-2xl p-4 border border-slate-100 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">⏰ Timeline & Construction Status</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">Completion Date</label>
                <input
                  type="date"
                  name="completion_date"
                  value={formData.completion_date}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">Construction Stage</label>
                <select
                  name="construction_stage"
                  value={formData.construction_stage}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                >
                  <option>Launched</option>
                  <option>25%</option>
                  <option>50%</option>
                  <option>75%</option>
                  <option>Near Handover</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 5: Optional Details */}
          <div className="bg-slate-50/50 rounded-2xl p-4 border border-slate-100 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">🌟 Optional Details (For Better Accuracy)</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">View Type</label>
                <select
                  name="view_type"
                  value={formData.view_type}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                >
                  <option>Standard</option>
                  <option>Garden</option>
                  <option>Pool</option>
                  <option>Waterfront</option>
                  <option>City</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">Furnishing</label>
                <select
                  name="furnishing"
                  value={formData.furnishing}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                >
                  <option>Unfurnished</option>
                  <option>Semi-furnished</option>
                  <option>Fully furnished</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-2">Special Features</label>
              <div className="flex flex-wrap gap-2 text-xs">
                {['balcony', 'parking', 'storage', 'smart_home', 'gym_access'].map(f => {
                  const isChecked = formData.special_features.includes(f);
                  return (
                    <button
                      key={f}
                      type="button"
                      onClick={() => handleCheckboxChange(f)}
                      className={`px-3 py-1.5 rounded-full border font-medium transition-colors ${isChecked ? 'bg-brand-600 border-brand-600 text-white shadow-sm' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                    >
                      {f.replace('_', ' ')}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full rounded-xl bg-gradient-to-r from-brand-600 to-brand-700 py-3 text-sm font-bold text-white shadow-premium hover:shadow-premium-hover active:scale-[0.99] transition-all"
          >
            Predict Resale Value
          </button>
        </form>
      </div>
    </div>
  );
}
