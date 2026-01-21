import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function generateId(): string {
  return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
}

export function formatDate(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export const EQUIPMENT_CATEGORIES = {
  heavy_machinery: 'Heavy Machinery',
  compaction: 'Compaction Tools',
  concrete: 'Concrete Equipment',
  generator: 'Generators',
  light_tower: 'Light Towers',
  pump: 'Pumps',
  air_compressor: 'Air Compressors',
  power_tool: 'Power Tools',
} as const;

export const MAINTENANCE_TYPES = {
  oil_change: 'Oil Change',
  repair: 'Repair',
  inspection: 'Inspection',
  tire_rotation: 'Tire Rotation',
  filter_change: 'Filter Change',
  battery_replacement: 'Battery Replacement',
  other: 'Other',
} as const;

export const EXPENSE_TYPES = {
  repair: 'Repair',
  parts: 'Parts',
  fuel: 'Fuel',
  maintenance: 'Maintenance',
  other: 'Other',
} as const;
