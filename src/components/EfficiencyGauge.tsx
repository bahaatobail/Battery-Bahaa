/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { Zap, ShieldAlert, CheckCircle, Info } from 'lucide-react';

interface EfficiencyGaugeProps {
  score: number;
  totalPower: number;
  hours: number;
  minutes: number;
  savings: number;
}

export function EfficiencyGauge({ score, totalPower, hours, minutes, savings }: EfficiencyGaugeProps) {
  // SVG calculation
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  // Rating color map
  const getRatingInfo = (s: number) => {
    if (s >= 95) return { text: 'OPTIMAL', color: 'text-emerald-600', fill: 'stroke-emerald-500', bg: 'bg-emerald-50 border-emerald-200 text-emerald-800' };
    if (s >= 80) return { text: 'EXCELLENT', color: 'text-teal-600', fill: 'stroke-teal-500', bg: 'bg-teal-50 border-teal-200 text-teal-800' };
    if (s >= 60) return { text: 'MODERATE', color: 'text-amber-600', fill: 'stroke-amber-500', bg: 'bg-amber-50 border-amber-200 text-amber-800' };
    return { text: 'INEFFICIENT', color: 'text-red-500', fill: 'stroke-red-500', bg: 'bg-rose-50 border-rose-200 text-rose-800' };
  };

  const rating = getRatingInfo(score);

  return (
    <div className="bg-white rounded-2xl border border-zinc-100 p-4.5 shadow-2xs flex flex-col sm:flex-row items-center gap-5 relative overflow-hidden" id="gauge-container">
      {/* Decorative gradient radial accent */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-radial from-emerald-50/15 via-transparent to-transparent pointer-events-none" />

      {/* Doughnut SVG Gauge Container */}
      <div className="relative flex items-center justify-center flex-shrink-0" id="svg-ring-container">
        <svg className="w-36 h-36 transform -rotate-90">
          {/* Track Ring */}
          <circle
            cx="72"
            cy="72"
            r={radius}
            className="stroke-zinc-100 fill-none"
            strokeWidth="10"
          />
          {/* Active Gradient/Solid Fill Ring */}
          <motion.circle
            cx="72"
            cy="72"
            r={radius}
            className={`fill-none ${rating.fill}`}
            strokeWidth="10"
            strokeLinecap="round"
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            style={{ strokeDasharray: circumference }}
          />
        </svg>

        {/* Center Content */}
        <div className="absolute text-center flex flex-col items-center">
          <motion.span 
            className="text-3xl font-extrabold font-sans tracking-tight text-zinc-900"
            key={score}
            initial={{ scale: 0.85, opacity: 0.5 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          >
            {score}%
          </motion.span>
          <span className="text-[9px] font-semibold tracking-wider text-zinc-400 mt-0.5 uppercase">
            EFFICIENCY
          </span>
          <div className={`mt-1 px-1.5 py-0.2 rounded-full text-[9px] font-bold tracking-wider border ${rating.bg}`}>
            {rating.text}
          </div>
        </div>
      </div>

      {/* Numerical Telemetry */}
      <div className="flex-1 flex flex-col justify-between h-auto w-full">
        <div>
          <div className="flex items-center gap-1 text-xs font-semibold text-zinc-400 tracking-wider uppercase mb-0.5" id="telemetry-header">
            <Zap className="w-3 h-3 text-amber-500" />
            <span>Power Output Metrics</span>
          </div>
          <h2 className="text-xl font-bold text-zinc-950 font-sans tracking-tight leading-tight">
            {hours}h {minutes}m remaining
          </h2>
          <p className="text-zinc-500 text-[11px] mt-0.5 leading-normal">
            Continuous cell discharge cycle estimation.
          </p>
        </div>

        {/* Metrics Pill Grid */}
        <div className="grid grid-cols-2 gap-2 mt-3.5" id="gauges-summary-pills">
          <div className="bg-zinc-50/70 border border-zinc-100/50 rounded-xl p-2.5">
            <span className="text-[9px] font-semibold text-zinc-400 uppercase tracking-wide block">
              Active Draw
            </span>
            <div className="flex items-baseline gap-0.5 mt-0.5">
              <span className="text-sm font-bold text-zinc-900 font-mono tracking-tight">{totalPower}</span>
              <span className="text-[10px] font-medium text-zinc-500">Watts</span>
            </div>
          </div>

          <div className="bg-zinc-50/70 border border-zinc-100/50 rounded-xl p-2.5">
            <span className="text-[9px] font-semibold text-zinc-400 uppercase tracking-wide block">
              Reserve Opportunity
            </span>
            {savings > 0 ? (
              <div className="flex items-baseline gap-0.5 mt-0.5 text-emerald-600">
                <span className="text-sm font-extrabold font-mono tracking-tight">+{savings}</span>
                <span className="text-[10px] font-medium">hrs</span>
              </div>
            ) : (
              <div className="flex items-baseline gap-0.5 mt-0.5 text-zinc-400">
                <span className="text-sm font-bold font-mono tracking-tight">0.0</span>
                <span className="text-[10px] font-medium">hrs</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
