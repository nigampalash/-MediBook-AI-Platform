import React from 'react';
import { TrendingUp, Award, Calendar, DollarSign } from 'lucide-react';

export const Analytics: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold tracking-tight">Clinical Insights & Analytics</h2>
        <p className="text-xs text-text-mutedLight dark:text-text-mutedDark">Overview of consultation trends, department logs, and billing cycles</p>
      </div>

      {/* Grid of charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Appointments booking trends */}
        <div className="p-5 bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm space-y-4">
          <div>
            <h3 className="font-bold text-sm">Monthly Bookings Trend</h3>
            <p className="text-[10px] text-slate-400">Total appointments booked over the last 6 months</p>
          </div>
          <div className="w-full h-52">
            <svg viewBox="0 0 500 120" className="w-full h-full">
              {/* Grid lines */}
              <line x1="0" y1="20" x2="500" y2="20" stroke="#f1f5f9" strokeWidth="0.5" className="dark:stroke-slate-800" />
              <line x1="0" y1="50" x2="500" y2="50" stroke="#f1f5f9" strokeWidth="0.5" className="dark:stroke-slate-800" />
              <line x1="0" y1="80" x2="500" y2="80" stroke="#f1f5f9" strokeWidth="0.5" className="dark:stroke-slate-800" />
              <line x1="0" y1="110" x2="500" y2="110" stroke="#f1f5f9" strokeWidth="0.5" className="dark:stroke-slate-800" />

              {/* Area path */}
              <path
                d="M 0 110 L 80 80 L 160 90 L 240 50 L 320 30 L 400 45 L 480 20 L 480 110 Z"
                fill="url(#areaGlow)"
                className="opacity-20"
              />
              <defs>
                <linearGradient id="areaGlow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2563EB" />
                  <stop offset="100%" stopColor="#2563EB" stopOpacity="0" />
                </linearGradient>
              </defs>

              {/* Line path */}
              <path
                d="M 0 110 L 80 80 L 160 90 L 240 50 L 320 30 L 400 45 L 480 20"
                fill="none"
                stroke="#2563EB"
                strokeWidth="3"
                strokeLinecap="round"
              />

              {/* Data nodes */}
              <circle cx="80" cy="80" r="4" fill="#2563EB" stroke="#ffffff" strokeWidth="1.5" />
              <circle cx="160" cy="90" r="4" fill="#2563EB" stroke="#ffffff" strokeWidth="1.5" />
              <circle cx="240" cy="50" r="4" fill="#2563EB" stroke="#ffffff" strokeWidth="1.5" />
              <circle cx="320" cy="30" r="4" fill="#2563EB" stroke="#ffffff" strokeWidth="1.5" />
              <circle cx="400" cy="45" r="4" fill="#2563EB" stroke="#ffffff" strokeWidth="1.5" />
              <circle cx="480" cy="20" r="4" fill="#06B6D4" stroke="#ffffff" strokeWidth="1.5" />

              {/* X Labels */}
              <text x="70" y="120" fill="#94a3b8" fontSize="7" fontWeight="bold">Feb</text>
              <text x="150" y="120" fill="#94a3b8" fontSize="7" fontWeight="bold">Mar</text>
              <text x="230" y="120" fill="#94a3b8" fontSize="7" fontWeight="bold">Apr</text>
              <text x="310" y="120" fill="#94a3b8" fontSize="7" fontWeight="bold">May</text>
              <text x="390" y="120" fill="#94a3b8" fontSize="7" fontWeight="bold">Jun</text>
              <text x="470" y="120" fill="#94a3b8" fontSize="7" fontWeight="bold">Jul</text>
            </svg>
          </div>
        </div>

        {/* Chart 2: Department breakdown */}
        <div className="p-5 bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm space-y-4">
          <div>
            <h3 className="font-bold text-sm">Consultations by Specialty</h3>
            <p className="text-[10px] text-slate-400">Distribution across hospital departments</p>
          </div>
          <div className="w-full h-52 flex flex-col md:flex-row items-center gap-6 justify-center">
            {/* Donut Chart SVG */}
            <div className="w-32 h-32 relative flex items-center justify-center">
              <svg viewBox="0 0 36 36" className="w-full h-full animate-spin-slow">
                {/* Background circle */}
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#f1f5f9" strokeWidth="3" className="dark:stroke-slate-850" />
                {/* Segments */}
                {/* Cardiology: 45% */}
                <circle
                  cx="18"
                  cy="18"
                  r="15.915"
                  fill="none"
                  stroke="#2563EB"
                  strokeWidth="3.2"
                  strokeDasharray="45 55"
                  strokeDashoffset="25"
                />
                {/* Pediatrics: 30% */}
                <circle
                  cx="18"
                  cy="18"
                  r="15.915"
                  fill="none"
                  stroke="#06B6D4"
                  strokeWidth="3.2"
                  strokeDasharray="30 70"
                  strokeDashoffset="-20"
                />
                {/* General care: 25% */}
                <circle
                  cx="18"
                  cy="18"
                  r="15.915"
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="3.2"
                  strokeDasharray="25 75"
                  strokeDashoffset="-50"
                />
              </svg>
              {/* Inner content */}
              <div className="absolute text-center">
                <span className="text-xs font-black">128</span>
                <p className="text-[7px] text-slate-400 uppercase font-bold">Total Sessions</p>
              </div>
            </div>

            {/* Labels */}
            <div className="space-y-2 text-xs font-semibold">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-primary" />
                <span>Cardiology (45%)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-accent" />
                <span>Pediatrics (30%)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-success" />
                <span>General Medicine (25%)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Chart 3: Clinic Revenue generation */}
        <div className="p-5 bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm space-y-4 lg:col-span-2">
          <div>
            <h3 className="font-bold text-sm">Monthly Revenue Log</h3>
            <p className="text-[10px] text-slate-400">Total processed consultation payouts ($ USD)</p>
          </div>
          <div className="w-full h-44">
            <svg viewBox="0 0 500 100" className="w-full h-full">
              {/* Bars chart */}
              {/* Grid lines */}
              <line x1="0" y1="20" x2="500" y2="20" stroke="#f1f5f9" strokeWidth="0.5" className="dark:stroke-slate-800" />
              <line x1="0" y1="50" x2="500" y2="50" stroke="#f1f5f9" strokeWidth="0.5" className="dark:stroke-slate-800" />
              <line x1="0" y1="80" x2="500" y2="80" stroke="#f1f5f9" strokeWidth="0.5" className="dark:stroke-slate-800" />

              {/* Feb Bar */}
              <rect x="50" y="40" width="24" height="40" rx="3" fill="#3b82f6" className="opacity-80" />
              <text x="50" y="92" fill="#94a3b8" fontSize="7" fontWeight="bold">Feb</text>

              {/* Mar Bar */}
              <rect x="130" y="30" width="24" height="50" rx="3" fill="#3b82f6" className="opacity-80" />
              <text x="130" y="92" fill="#94a3b8" fontSize="7" fontWeight="bold">Mar</text>

              {/* Apr Bar */}
              <rect x="210" y="55" width="24" height="25" rx="3" fill="#3b82f6" className="opacity-80" />
              <text x="210" y="92" fill="#94a3b8" fontSize="7" fontWeight="bold">Apr</text>

              {/* May Bar */}
              <rect x="290" y="25" width="24" height="55" rx="3" fill="#3b82f6" className="opacity-80" />
              <text x="290" y="92" fill="#94a3b8" fontSize="7" fontWeight="bold">May</text>

              {/* Jun Bar */}
              <rect x="370" y="20" width="24" height="60" rx="3" fill="#3b82f6" className="opacity-80" />
              <text x="370" y="92" fill="#94a3b8" fontSize="7" fontWeight="bold">Jun</text>

              {/* Jul Bar */}
              <rect x="450" y="10" width="24" height="70" rx="3" fill="url(#successGradient)" />
              <text x="450" y="92" fill="#94a3b8" fontSize="7" fontWeight="bold">Jul</text>

              <defs>
                <linearGradient id="successGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10B981" />
                  <stop offset="100%" stopColor="#059669" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
