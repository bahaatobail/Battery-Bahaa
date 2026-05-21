/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BatterySetting, SettingCategory } from '../types';

export const INITIAL_SETTINGS: BatterySetting[] = [
  {
    id: 'brightness',
    name: 'Screen Brightness',
    category: 'display',
    description: 'Intensity of LCD backlighting. Adaptive hardware default is 45% for perfect visual balance.',
    currentValue: 85,
    defaultValue: 45,
    unit: '%',
    type: 'slider',
    min: 10,
    max: 100,
    efficiencyWeight: 0.25
  },
  {
    id: 'refreshRate',
    name: 'Screen Refresh Rate',
    category: 'display',
    description: 'High fixed frequency increases fluid motion, but adaptive throttling halves processor loading.',
    currentValue: '120',
    defaultValue: 'dynamic',
    unit: 'Hz',
    type: 'select',
    options: [
      { label: 'Dynamic Adaptive (60-120Hz)', value: 'dynamic', efficiency: 100, powerDraw: 0.50 },
      { label: 'Standard Locked (60Hz)', value: '60', efficiency: 90, powerDraw: 0.70 },
      { label: 'High Frame Locked (120Hz)', value: '120', efficiency: 45, powerDraw: 1.80 }
    ],
    efficiencyWeight: 0.18
  },
  {
    id: 'powerProfile',
    name: 'Power Strategy Profile',
    category: 'performance',
    description: 'Selects the dynamic scheduler strategy for clock speed ramping and system voltage limits.',
    currentValue: 'performance',
    defaultValue: 'balanced',
    unit: '',
    type: 'radio',
    options: [
      { label: 'Optimal Balanced', value: 'balanced', efficiency: 100, powerDraw: 1.00 },
      { label: 'Full Power Saver', value: 'saver', efficiency: 115, powerDraw: 0.40 },
      { label: 'Extreme Performance', value: 'performance', efficiency: 35, powerDraw: 2.80 }
    ],
    efficiencyWeight: 0.22
  },
  {
    id: 'cpuState',
    name: 'Peak CPU Core Clock Limit',
    category: 'performance',
    description: 'Limits hyper-threading thermal states, significantly reducing cooling fan power draws.',
    currentValue: 100,
    defaultValue: 85,
    unit: '%',
    type: 'slider',
    min: 50,
    max: 100,
    efficiencyWeight: 0.10
  },
  {
    id: 'screenTimeout',
    name: 'Screen Standby Timer',
    category: 'system',
    description: 'The maximum duration of inactivity permitted globally before shutting down the display.',
    currentValue: 'never',
    defaultValue: '5',
    unit: ' min',
    type: 'select',
    options: [
      { label: 'Aggressive (30 Seconds)', value: '0.5', efficiency: 110, powerDraw: 0.02 },
      { label: 'Standard (5 Minutes)', value: '5', efficiency: 100, powerDraw: 0.15 },
      { label: 'Slow (15 Minutes)', value: '15', efficiency: 70, powerDraw: 0.45 },
      { label: 'Never Suspend Screen', value: 'never', efficiency: 15, powerDraw: 1.60 }
    ],
    efficiencyWeight: 0.15
  },
  {
    id: 'bgSync',
    name: 'Background Apps Auto-Sync',
    category: 'background',
    description: 'Permits non-focused apps to wake high-power cellular/Wi-Fi radios during lock screens.',
    currentValue: true,
    defaultValue: false,
    unit: '',
    type: 'toggle',
    efficiencyWeight: 0.10
  },
  {
    id: 'usbSuspend',
    name: 'USB Selective Suspend',
    category: 'system',
    description: 'Puts passive PCIe/USB adapter controllers into immediate low-voltage sleep modes.',
    currentValue: false,
    defaultValue: true,
    unit: '',
    type: 'toggle',
    efficiencyWeight: 0.05
  }
];

export const BASELINE_POWER_DRAW = 1.20; // Watts (constant system overhead)
export const BATTERY_CAPACITY_WH = 55; // Standard laptop capacity

export function getSettingEfficiency(setting: BatterySetting): number {
  const { id, type, currentValue, defaultValue, options } = setting;

  if (type === 'select' || type === 'radio') {
    const activeOption = options?.find(opt => opt.value === currentValue);
    return activeOption ? activeOption.efficiency : 100;
  }

  if (id === 'brightness') {
    const val = Number(currentValue);
    if (val <= defaultValue) {
      // Very efficient
      return Math.min(115, 100 + (defaultValue - val) * 0.4);
    } else {
      // Dropping efficiency
      return Math.max(20, 100 - (val - defaultValue) * 1.3);
    }
  }

  if (id === 'cpuState') {
    const val = Number(currentValue);
    if (val <= defaultValue) {
      return Math.min(115, 100 + (defaultValue - val) * 0.5);
    } else {
      return Math.max(30, 100 - (val - defaultValue) * 4.3);
    }
  }

  if (id === 'bgSync') {
    // currentValue is boolean (true = allowed, false = optimized check)
    return currentValue ? 50 : 100;
  }

  if (id === 'usbSuspend') {
    // true = suspended (efficient), false = unoptimized
    return currentValue ? 100 : 40;
  }

  return 100;
}

export function getSettingPowerDraw(setting: BatterySetting): number {
  const { id, type, currentValue, options } = setting;

  if (type === 'select' || type === 'radio') {
    const activeOption = options?.find(opt => opt.value === currentValue);
    return activeOption ? activeOption.powerDraw : 0.2;
  }

  if (id === 'brightness') {
    const val = Number(currentValue);
    return 0.3 + (val / 100) * 1.8;
  }

  if (id === 'cpuState') {
    const val = Number(currentValue);
    return 0.2 + (val / 100) * 1.3;
  }

  if (id === 'bgSync') {
    return currentValue ? 1.20 : 0.05;
  }

  if (id === 'usbSuspend') {
    return currentValue ? 0.02 : 0.45;
  }

  return 0.1;
}

export interface CalculatedMetrics {
  score: number;
  totalPowerDraw: number;
  estimatedHours: number;
  estimatedMinutes: number;
  deviantSettingsCount: number;
  potentialDefaultSavingsHours: number;
}

export function calculateMetrics(settings: BatterySetting[], batteryLevel: number): CalculatedMetrics {
  let weightedSum = 0;
  let totalWeight = 0;
  let currentPowerDraw = BASELINE_POWER_DRAW;
  let deviantSettingsCount = 0;

  // Let's also calculate default power draw to show relative benefit!
  let defaultPowerDraw = BASELINE_POWER_DRAW;

  settings.forEach(s => {
    const efficiency = getSettingEfficiency(s);
    weightedSum += efficiency * s.efficiencyWeight;
    totalWeight += s.efficiencyWeight;

    currentPowerDraw += getSettingPowerDraw(s);

    // Check if the setting is non-default
    // Handle slider comparison or loose equality
    const isDefault = String(s.currentValue) === String(s.defaultValue);
    if (!isDefault) {
      deviantSettingsCount++;
    }

    // Default calculations for reference info
    const defaultSettingObj = { ...s, currentValue: s.defaultValue };
    defaultPowerDraw += getSettingPowerDraw(defaultSettingObj);
  });

  const score = Math.min(100, Math.max(0, Math.round(weightedSum / totalWeight)));

  // Available fuel in Wh
  const currentCapacityWh = (batteryLevel / 100) * BATTERY_CAPACITY_WH;

  const currentHrs = currentCapacityWh / currentPowerDraw;
  const estimatedHours = Math.floor(currentHrs);
  const estimatedMinutes = Math.round((currentHrs - estimatedHours) * 60);

  const defaultHrs = currentCapacityWh / defaultPowerDraw;
  const potentialDefaultSavingsHours = Math.max(0, defaultHrs - currentHrs);

  return {
    score,
    totalPowerDraw: Number(currentPowerDraw.toFixed(2)),
    estimatedHours,
    estimatedMinutes,
    deviantSettingsCount,
    potentialDefaultSavingsHours: Number(potentialDefaultSavingsHours.toFixed(1))
  };
}
