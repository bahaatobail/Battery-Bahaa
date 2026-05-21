/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type SettingCategory = 'display' | 'system' | 'performance' | 'background';

export interface BatterySetting {
  id: string;
  name: string;
  category: SettingCategory;
  description: string;
  currentValue: any;
  defaultValue: any;
  unit: string;
  type: 'slider' | 'toggle' | 'select' | 'radio';
  options?: { label: string; value: any; efficiency: number; powerDraw: number }[]; // For select/radio
  min?: number; // For slider
  max?: number; // For slider
  efficiencyWeight: number; // Normalized weight (0 to 1) representing how much it affects the overall score
}

export interface ActivityLog {
  id: string;
  timestamp: string; // HH:MM:SS
  type: 'system' | 'user' | 'success';
  message: string;
}

export interface BatteryStatus {
  health: number; // percent, e.g. 96
  currentLevel: number; // percent, e.g. 74
  temp: number; // celsius, e.g. 33
  isCharging: boolean;
}
