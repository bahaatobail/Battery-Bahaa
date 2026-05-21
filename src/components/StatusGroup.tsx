/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Battery, BatteryCharging, Thermometer, ShieldCheck } from 'lucide-react';

interface StatusGroupProps {
  batteryLevel: number;
  setBatteryLevel: (lvl: number) => void;
  isCharging: boolean;
  setIsCharging: (charging: boolean) => void;
  batteryHealth: number;
  temp: number;
}

export function StatusGroup({
  batteryLevel,
  setBatteryLevel,
  isCharging,
  setIsCharging,
  batteryHealth,
  temp
}: StatusGroupProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="status-group-grid">
      {/* Dynamic Battery Level Modifier */}
      <div className="bg-white rounded-2xl border border-zinc-100 p-4 shadow-2xs flex flex-col justify-between" id="status-card-level">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Simulated Level</span>
          {isCharging ? (
            <BatteryCharging className="w-5 h-5 text-emerald-500 animate-pulse" />
          ) : (
            <Battery className="w-5 h-5 text-zinc-500" />
          )}
        </div>
        <div className="mt-2.5">
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold text-zinc-900 font-sans tracking-tight">
              {batteryLevel}%
            </span>
            <span className="text-xs text-zinc-500 font-medium">
              {isCharging ? 'Charging' : 'Discharging'}
            </span>
          </div>
          <input
            type="range"
            min="5"
            max="100"
            value={batteryLevel}
            onChange={(e) => setBatteryLevel(Number(e.target.value))}
            className="w-full h-1.5 bg-zinc-100 rounded-lg appearance-none cursor-pointer accent-emerald-500 mt-2"
            id="simulation-level-slider"
          />
        </div>
      </div>

      {/* AC Power Supply Switch */}
      <div className="bg-white rounded-2xl border border-zinc-100 p-4 shadow-2xs flex flex-col justify-between" id="status-card-source">
        <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider block">Power Supply Source</span>
        <div className="mt-3 flex items-center justify-between">
          <div>
            <span className="text-sm font-bold text-zinc-800 block">
              {isCharging ? 'AC Wall Charger connected' : 'Battery (DC Discharging)'}
            </span>
            <span className="text-[11px] text-zinc-400 block mt-0.5">
              {isCharging ? 'Bypassing cell cycles' : 'Using internal electrolyte cells'}
            </span>
          </div>
          <button
            onClick={() => setIsCharging(!isCharging)}
            className={`cursor-pointer w-10 h-6 flex items-center rounded-full p-1 transition-colors duration-200 focus:outline-hidden ${
              isCharging ? 'bg-emerald-500' : 'bg-zinc-200'
            }`}
            aria-label="Toggle Power Supply Source"
            id="simulation-charging-toggle"
          >
            <div
              className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                isCharging ? 'translate-x-4' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Thermals / Core Cooling sensor */}
      <div className="bg-white rounded-2xl border border-zinc-100 p-4 shadow-2xs flex flex-col justify-between" id="status-card-temp">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Estimated Core Temp</span>
          <Thermometer className="w-5 h-5 text-orange-400" />
        </div>
        <div className="mt-2.5">
          <span className="text-2xl font-bold text-zinc-900 font-sans tracking-tight">
            {temp}°C
          </span>
          <span className={`text-[11px] font-medium block mt-1 ${
            temp > 38 ? 'text-amber-500' : 'text-emerald-600'
          }`}>
            {temp > 38 ? 'Active thermal load (High)' : 'Core cooling stable (Optimal)'}
          </span>
        </div>
      </div>

      {/* Battery Cell Health Degradation */}
      <div className="bg-white rounded-2xl border border-zinc-100 p-4 shadow-2xs flex flex-col justify-between" id="status-card-health">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Silicon Cell Health</span>
          <ShieldCheck className="w-5 h-5 text-emerald-500" />
        </div>
        <div className="mt-2.5">
          <span className="text-2xl font-bold text-zinc-900 font-sans tracking-tight">
            {batteryHealth}%
          </span>
          <span className="text-[11px] text-zinc-400 font-medium block mt-1">
            Excellent anode integrity, zero swelling.
          </span>
        </div>
      </div>
    </div>
  );
}
