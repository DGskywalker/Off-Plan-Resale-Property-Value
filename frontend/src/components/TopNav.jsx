import React from 'react';
import { Building2, Plus } from 'lucide-react';

export default function TopNav({ activeTab, setActiveTab, onAddProperty }) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'portfolio', label: 'Portfolio' },
    { id: 'reports', label: 'Reports' },
    { id: 'about', label: 'About & FAQ' }
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#e2e8f0] bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Left Side: Logo */}
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-premium">
            <Building2 className="h-5 w-5" />
          </div>
          <span className="text-lg font-bold tracking-tight bg-gradient-to-r from-brand-700 to-brand-900 bg-clip-text text-transparent">
            Off-Plan ROI Tracker
          </span>
        </div>

        {/* Center: Navigation Links */}
        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`px-4 py-2 text-sm font-medium rounded-full transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-brand-600 to-brand-700 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right Side: Tools & Profile */}
        <div className="flex items-center gap-4">
          {/* Add Property Button */}
          <button
            onClick={onAddProperty}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white rounded-full bg-gradient-to-r from-brand-600 to-brand-700 hover:from-brand-500 hover:to-brand-600 shadow-premium hover:shadow-premium-hover active:scale-95 transition-all duration-200"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Add Property</span>
          </button>

          {/* User Profile */}
          <div className="flex items-center gap-2 cursor-pointer">
            <div className="h-9 w-9 rounded-full bg-gradient-to-tr from-brand-300 to-brand-500 flex items-center justify-center text-white font-bold ring-2 ring-brand-100">
              DG
            </div>
          </div>
        </div>

      </div>
    </header>
  );
}
