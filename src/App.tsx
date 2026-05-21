/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Battery,
  Zap,
  RotateCcw,
  Sliders,
  CheckCircle,
  Info,
  Thermometer,
  ShieldCheck,
  AlertCircle,
  Activity,
  Sparkles,
  RefreshCw,
  Gauge,
  Cpu,
  Tv,
  Eye,
  LogOut,
  SlidersHorizontal
} from 'lucide-react';

import { BatterySetting, ActivityLog } from './types';
import {
  INITIAL_SETTINGS,
  getSettingEfficiency,
  getSettingPowerDraw,
  calculateMetrics
} from './data/initialSettings';

import { EfficiencyGauge } from './components/EfficiencyGauge';
import { LogViewer } from './components/LogViewer';

export default function App() {
  // Application Dynamic State (Pruned of Category Tabs)
  const [settings, setSettings] = useState<BatterySetting[]>(() => {
    return JSON.parse(JSON.stringify(INITIAL_SETTINGS)); // deep copy
  });
  const [batteryLevel, setBatteryLevel] = useState<number>(74); // start at average laptop level
  const [isCharging, setIsCharging] = useState<boolean>(false);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [showResetCelebration, setShowResetCelebration] = useState<boolean>(false);
  const [savingsSummary, setSavingsSummary] = useState<string>('');

  // Setup initial logs on boot
  useEffect(() => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs([
      {
        id: 'boot',
        timestamp,
        type: 'system',
        message: 'Battery Optimization Hub is initialized. Tap "Reset to System Default Values" to optimize.'
      }
    ]);
  }, []);

  // Calculate dynamic metrics
  const metrics = calculateMetrics(settings, batteryLevel);

  // Core cooling estimate shifts dynamically with Watt draw!
  const computedTemp = Math.round(23 + metrics.totalPowerDraw * 1.6);

  // Helper code to append interactive log trace
  const addLog = (type: 'system' | 'user' | 'success', message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs((prev) => [
      {
        id: Math.random().toString(36).substring(2, 9),
        timestamp,
        type,
        message
      },
      ...prev
    ]);
  };

  // Modify individual setting option
  const handleSettingChange = (id: string, newValue: any) => {
    setSettings((prev) =>
      prev.map((s) => {
        if (s.id === id) {
          const oldVal = s.currentValue;
          const updated = { ...s, currentValue: newValue };
          
          // Calculate the exact power delta
          const oldDraw = getSettingPowerDraw(s);
          const newDraw = getSettingPowerDraw(updated);
          const deltaDraw = Number((newDraw - oldDraw).toFixed(2));
          const direction = deltaDraw >= 0 ? 'increased' : 'reduced';
          const effDelta = getSettingEfficiency(updated) - getSettingEfficiency(s);
          const effDirection = effDelta >= 0 ? '+' : '';

          // Add clean diagnostic logs
          const optText = s.options?.find(opt => opt.value === newValue)?.label || `${newValue}${s.unit}`;
          addLog(
            'user',
            `Adjusted ${s.name} from "${oldVal}${s.unit}" to "${optText}". Power draw changed by ${deltaDraw > 0 ? '+' : ''}${deltaDraw}W.`
          );
          
          return updated;
        }
        return s;
      })
    );
  };

  // Reset all settings to default values for improved efficiency
  const handleResetToDefaults = () => {
    const modifiedCount = metrics.deviantSettingsCount;
    if (modifiedCount === 0) {
      addLog('system', 'All settings already align with optimal system defaults.');
      return;
    }

    // Set all settings back to their default values
    setSettings((prev) =>
      prev.map((s) => ({
        ...s,
        currentValue: s.defaultValue
      }))
    );

    const addedHours = metrics.potentialDefaultSavingsHours;
    setSavingsSummary(`Re-established 105% efficient defaults, resetting ${modifiedCount} channels. Added approximately +${addedHours}h to operational endurance.`);
    setShowResetCelebration(true);

    addLog(
      'success',
      `CORE RESET: Restored ${modifiedCount} channels to 100% efficient manufacturer defaults.`
    );

    setTimeout(() => {
      setShowResetCelebration(false);
    }, 5000);
  };

  // Trigger Extreme Gaming/High Performance simulation preset
  const applyPresetExtreme = () => {
    setSettings((prev) =>
      prev.map((s) => {
        let maxVal = s.currentValue;
        if (s.id === 'brightness') maxVal = 100;
        if (s.id === 'refreshRate') maxVal = '120';
        if (s.id === 'powerProfile') maxVal = 'performance';
        if (s.id === 'cpuState') maxVal = 100;
        if (s.id === 'screenTimeout') maxVal = 'never';
        if (s.id === 'bgSync') maxVal = true;
        if (s.id === 'usbSuspend') maxVal = false;
        
        return { ...s, currentValue: maxVal };
      })
    );
    addLog('system', 'Preset Applied: "Heavy Load Mode" — Clocks and display locked to maximum performance attributes.');
  };

  // Trigger Eco Battery Saver simulation preset
  const applyPresetEco = () => {
    setSettings((prev) =>
      prev.map((s) => {
        let ecoVal = s.currentValue;
        if (s.id === 'brightness') ecoVal = 20;
        if (s.id === 'refreshRate') ecoVal = '60';
        if (s.id === 'powerProfile') ecoVal = 'saver';
        if (s.id === 'cpuState') ecoVal = 50;
        if (s.id === 'screenTimeout') ecoVal = '0.5';
        if (s.id === 'bgSync') ecoVal = false;
        if (s.id === 'usbSuspend') ecoVal = true;
        
        return { ...s, currentValue: ecoVal };
      })
    );
    addLog('system', 'Preset Applied: "Ultra Eco Mode" — Power limits engaged, background radios sleeping.');
  };

  const handleClearLogs = () => {
    setLogs([]);
  };

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden bg-zinc-50 text-zinc-900 font-sans selection:bg-emerald-100 selection:text-emerald-900 flex flex-col" id="root-app-viewport">
      
      {/* Toast Notification for Reset Confirmation */}
      <AnimatePresence>
        {showResetCelebration && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-4 left-4 right-4 md:left-1/2 md:right-auto md:-translate-x-1/2 md:w-[500px] bg-zinc-900 text-white rounded-xl p-4 shadow-xl border border-zinc-800 z-50 flex gap-3 items-start"
            id="success-toast-banner"
          >
            <div className="bg-emerald-500/10 p-1.5 rounded-lg text-emerald-400 flex-shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="flex-1">
              <h4 className="font-bold text-xs text-zinc-100">
                Optimization Completed Successfully
              </h4>
              <p className="text-[11px] text-zinc-400 mt-1 leading-normal">
                {savingsSummary} Total system cooling initialized.
              </p>
            </div>
            <button
              onClick={() => setShowResetCelebration(false)}
              className="cursor-pointer text-zinc-500 hover:text-white transition-colors text-[10px] uppercase font-bold tracking-wider"
              id="close-toast-btn"
            >
              Dismiss
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Single Screen Layout Container with internal scrolls */}
      <div className="flex-1 flex flex-col p-4 max-w-[1400px] w-full mx-auto gap-4 overflow-hidden" id="main-content-layout">
        
        {/* Compact, Beautiful Top Header bar */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-white rounded-2xl border border-zinc-150 p-3.5 shadow-3xs flex-shrink-0" id="app-header">
          <div className="flex items-center gap-3">
            <div className="bg-emerald-500 text-white p-2 rounded-xl flex items-center justify-center">
              <Battery className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-bold text-zinc-950 font-sans leading-tight">
                Battery Settings Optimizer
              </h1>
              <p className="text-[11px] text-zinc-400 font-medium">
                Core efficiency and power draw simulation environment
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2" id="preset-selector-row">
            <button
              onClick={applyPresetExtreme}
              className="cursor-pointer text-[10px] font-bold px-2.5 py-1.5 bg-rose-50 text-rose-700 border border-rose-100/50 hover:bg-rose-100 rounded-lg transition-colors"
              title="Activate full screen load simulation"
            >
              🔴 Heavy Load
            </button>
            <button
              onClick={applyPresetEco}
              className="cursor-pointer text-[10px] font-bold px-2.5 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-100/50 hover:bg-emerald-100 rounded-lg transition-colors"
              title="Activate minimum power simulation"
            >
              🟢 Ultra Eco
            </button>
          </div>
        </header>

        {/* Master Cockpit Division */}
        <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-0 overflow-y-auto lg:overflow-hidden" id="primary-grid">
          
          {/* LEFT TELEMETRY COLUMN (4 cols) */}
          <section className="lg:col-span-4 flex flex-col gap-4 min-h-0 lg:overflow-y-auto pr-0 lg:pr-1" id="left-telemetry-column">
            
            {/* 1. Dynamic Circular Efficiency Metric gauge */}
            <EfficiencyGauge
              score={metrics.score}
              totalPower={isCharging ? 0 : metrics.totalPowerDraw}
              hours={isCharging ? 0 : metrics.estimatedHours}
              minutes={isCharging ? 0 : metrics.estimatedMinutes}
              savings={metrics.potentialDefaultSavingsHours}
            />

            {/* 2. Embedded Master Reset to System Default values */}
            <div className="bg-white rounded-2xl border border-zinc-100 p-4 flex flex-col justify-between" id="restore-command-center">
              <div>
                <div className="flex items-center justify-between text-xs font-bold text-zinc-400 mb-1 tracking-wider uppercase">
                  <span>SYSTEM ALIGNMENT</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] ${
                    metrics.deviantSettingsCount > 0
                      ? 'bg-amber-50 text-amber-700 border border-amber-100'
                      : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                  }`}>
                    {metrics.deviantSettingsCount === 0 ? 'Optimal' : `${metrics.deviantSettingsCount} Modified`}
                  </span>
                </div>
                <p className="text-[11px] text-zinc-500 leading-normal">
                  Resetting all custom power options restores dynamic firmware clock scaling, and lowers core temperatures immediately.
                </p>
              </div>

              <div className="mt-4">
                <button
                  onClick={handleResetToDefaults}
                  disabled={metrics.deviantSettingsCount === 0}
                  className={`cursor-pointer w-full py-3 px-4 rounded-xl font-bold text-xs tracking-tight flex items-center justify-center gap-2 shadow-xs transition-transform focus:outline-hidden ${
                    metrics.deviantSettingsCount > 0
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white hover:scale-[1.01] active:scale-98'
                      : 'bg-zinc-100 text-zinc-400 border border-zinc-200/50 cursor-not-allowed'
                  }`}
                  id="main-reset-settings-button"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Restore Factory Defaults</span>
                </button>
              </div>
            </div>

            {/* 3. Combined Hardware Status Panel */}
            <div className="bg-white rounded-2xl border border-zinc-100 p-4 space-y-4" id="combined-status-panel">
              <h3 className="text-[11px] font-bold text-zinc-400 tracking-wider uppercase flex items-center gap-1">
                <Sliders className="w-3.5 h-3.5 text-zinc-400" />
                <span>Simulated Cell Diagnostics</span>
              </h3>

              <div className="grid grid-cols-2 gap-3">
                {/* Temp */}
                <div className="bg-zinc-50/50 rounded-xl p-2.5 border border-zinc-100/50">
                  <span className="text-[9px] font-bold text-zinc-400 uppercase block">Core Temperature</span>
                  <div className="flex items-center gap-1 mt-1 justify-between">
                    <span className="text-base font-extrabold text-zinc-950 font-mono">{computedTemp}°C</span>
                    <Thermometer className={`w-3.5 h-3.5 ${computedTemp > 38 ? 'text-amber-500' : 'text-emerald-500'}`} />
                  </div>
                </div>

                {/* Battery Health */}
                <div className="bg-zinc-50/50 rounded-xl p-2.5 border border-zinc-100/50">
                  <span className="text-[9px] font-bold text-zinc-400 uppercase block">Anode Integrity</span>
                  <div className="flex items-center gap-1 mt-1 justify-between">
                    <span className="text-base font-extrabold text-zinc-950 font-mono">96%</span>
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                  </div>
                </div>
              </div>

              {/* simulated power input */}
              <div className="bg-zinc-50/50 rounded-xl p-3 border border-zinc-100/50 space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[9px] font-bold text-zinc-400 uppercase block">Power Supply status</span>
                    <span className="text-xs font-bold text-zinc-800">
                      {isCharging ? 'AC Adapter Tied' : 'DC Battery Power'}
                    </span>
                  </div>
                  <button
                    onClick={() => setIsCharging(!isCharging)}
                    className={`cursor-pointer w-9 h-5 flex items-center rounded-full p-0.5 transition-colors duration-200 focus:outline-hidden ${
                      isCharging ? 'bg-emerald-500' : 'bg-zinc-200'
                    }`}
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

              {/* battery discharge control slider */}
              <div className="bg-zinc-50/50 rounded-xl p-3 border border-zinc-100/50 space-y-1.5">
                <div className="flex items-baseline justify-between">
                  <span className="text-[9px] font-bold text-zinc-400 uppercase">Simulated Cell Charge</span>
                  <span className="text-xs font-bold font-mono text-zinc-900">{batteryLevel}%</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="100"
                  value={batteryLevel}
                  onChange={(e) => setBatteryLevel(Number(e.target.value))}
                  className="w-full h-1.5 bg-zinc-200 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                  id="simulation-level-slider"
                />
              </div>
            </div>

          </section>

          {/* RIGHT SETTINGS LIST (8 cols) - NO NAVIGATION TABS */}
          <section className="lg:col-span-8 flex flex-col gap-4 min-h-0" id="right-settings-column">
            
            {/* Header detail */}
            <div className="flex items-center justify-between bg-zinc-900 text-zinc-100 p-3 rounded-2xl border border-zinc-800 flex-shrink-0" id="controls-header">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-emerald-400" />
                <span className="text-[11px] font-bold uppercase tracking-wider">
                  Hardware Registry Parameters ({settings.length} Interactive Tuning Controls)
                </span>
              </div>
              <span className="text-[10px] text-zinc-450 font-medium">All settings below apply in real-time</span>
            </div>

            {/* Scrollable grid containing all 7 settings directly */}
            <div className="flex-1 overflow-y-auto pr-1 space-y-3" id="interactive-settings-list">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {settings.map((setting) => {
                  const isDefault = String(setting.currentValue) === String(setting.defaultValue);
                  const activeEff = getSettingEfficiency(setting);
                  const optimalEff = 100;
                  const effDelta = activeEff - optimalEff;

                  return (
                    <div
                      key={setting.id}
                      className={`bg-white rounded-xl border p-3.5 shadow-3xs transition-all relative overflow-hidden flex flex-col justify-between min-h-[140px] ${
                        isDefault ? 'border-zinc-100' : 'border-amber-200/80 bg-amber-50/5'
                      }`}
                      id={`setting-card-${setting.id}`}
                    >
                      {/* Left warning notch */}
                      {!isDefault && (
                        <div className="absolute top-0 bottom-0 left-0 w-1 bg-amber-500" />
                      )}

                      {/* Heading element & watt label */}
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="min-w-0">
                          <h4 className="text-xs font-bold text-zinc-900 tracking-tight flex items-center gap-1.5 truncate">
                            {setting.name}
                            {!isDefault && (
                              <span className="w-1.5 h-1.5 bg-amber-500 rounded-full flex-shrink-0 animate-ping" />
                            )}
                          </h4>
                          <p className="text-[10px] text-zinc-400 mt-0.5 leading-normal max-w-[260px] line-clamp-2">
                            {setting.description}
                          </p>
                        </div>

                        {/* Watt and Efficiency Diff labels */}
                        <div className="flex flex-col items-end flex-shrink-0 text-right">
                          <span className="text-[10px] font-mono font-bold text-zinc-800 bg-zinc-100 px-1.5 py-0.5 rounded-sm">
                            {getSettingPowerDraw(setting).toFixed(2)}W
                          </span>
                          {effDelta !== 0 && (
                            <span className={`text-[9px] font-semibold mt-1 font-mono ${
                              effDelta > 0 ? 'text-emerald-600' : 'text-amber-600'
                            }`}>
                              {effDelta > 0 ? '+' : ''}{Math.round(effDelta)}% eff
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Config selector inputs */}
                      <div className="mt-3.5 pt-2.5 border-t border-zinc-100/60" id={`setting-control-box-${setting.id}`}>
                        
                        {/* 1. SLIDER */}
                        {setting.type === 'slider' && (
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between text-[10px]">
                              <span className="text-zinc-500">Live Level: <strong className="font-mono text-zinc-800 font-bold">{setting.currentValue}{setting.unit}</strong></span>
                              <span className="text-[9px] text-emerald-700 font-mono font-bold">Standard Def: {setting.defaultValue}{setting.unit}</span>
                            </div>
                            <input
                              type="range"
                              min={setting.min}
                              max={setting.max}
                              value={setting.currentValue}
                              onChange={(e) => handleSettingChange(setting.id, Number(e.target.value))}
                              className="w-full h-1.5 bg-zinc-150 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                              id={`input-slider-${setting.id}`}
                            />
                          </div>
                        )}

                        {/* 2. SELECT */}
                        {setting.type === 'select' && setting.options && (
                          <div className="flex items-center justify-between gap-2">
                            <label className="text-[10px] text-zinc-500" htmlFor={`select-input-${setting.id}`}>Config Option:</label>
                            <select
                              id={`select-input-${setting.id}`}
                              value={setting.currentValue}
                              onChange={(e) => handleSettingChange(setting.id, e.target.value)}
                              className="cursor-pointer bg-white border border-zinc-250 rounded-lg py-1 px-2 text-[10px] font-medium text-zinc-800 shadow-3xs max-w-[190px] truncate"
                            >
                              {setting.options.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                  {opt.label}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}

                        {/* 3. HORIZONTAL RADIO BUTTONS (Reduced padding) */}
                        {setting.type === 'radio' && setting.options && (
                          <div className="grid grid-cols-3 gap-1.5">
                            {setting.options.map((opt) => {
                              const isOptionSelected = setting.currentValue === opt.value;
                              return (
                                <button
                                  key={opt.value}
                                  onClick={() => handleSettingChange(setting.id, opt.value)}
                                  className={`cursor-pointer py-1.5 px-0.5 rounded-lg text-center transition-colors text-[9px] font-semibold tracking-tight border truncate ${
                                    isOptionSelected
                                      ? 'bg-zinc-900 border-zinc-950 text-white'
                                      : 'bg-zinc-50/50 hover:bg-zinc-50 border-zinc-200 text-zinc-600'
                                  }`}
                                  id={`radio-option-${setting.id}-${opt.value}`}
                                >
                                  {opt.label.split(' ')[0]} {/* Grab first abbreviation token */}
                                </button>
                              );
                            })}
                          </div>
                        )}

                        {/* 4. TOGGLE / TOGGLED OPTION */}
                        {setting.type === 'toggle' && (
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] text-zinc-500">
                              {setting.currentValue ? 'Allow full radio permissions' : 'Engine safe optimized sync'}
                            </span>
                            <button
                              onClick={() => handleSettingChange(setting.id, !setting.currentValue)}
                              className={`cursor-pointer w-8 h-4.5 flex items-center rounded-full p-0.5 transition-colors duration-200 focus:outline-hidden ${
                                setting.currentValue ? 'bg-emerald-500' : 'bg-zinc-200'
                              }`}
                              aria-label={`Toggle ${setting.name}`}
                              id={`input-toggle-${setting.id}`}
                            >
                              <div
                                className={`bg-white w-3.5 h-3.5 rounded-full shadow-md transform transition-transform duration-200 ${
                                  setting.currentValue ? 'translate-x-3.5' : 'translate-x-0'
                                }`}
                              />
                            </button>
                          </div>
                        )}

                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Micro-scaled Diagnostics Logs tracing (fixed height for single view) */}
            <div className="h-32 flex-shrink-0" id="logs-panel-parent">
              <LogViewer
                logs={logs}
                onClear={handleClearLogs}
              />
            </div>

          </section>

        </main>

      </div>
    </div>
  );
}
