import type { FreshnessStatus, RiskLevel, StockStatus, SystemSettings } from '../types';

export function formatISODate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDays(baseDate: Date, days: number): string {
  const next = new Date(baseDate);
  next.setDate(next.getDate() + days);
  return formatISODate(next);
}

export function getDaysRemaining(expiryDateStr: string, now: Date = new Date()): number {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const [y, m, d] = expiryDateStr.split('-').map(Number);
  if (!y || !m || !d) return 0;
  const expiry = new Date(y, m - 1, d);
  const diffMs = expiry.getTime() - today.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

export function formatDisplayDate(dateStr: string): string {
  if (!dateStr) return '—';
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}

export function formatRelativeTime(isoTimestamp: string): string {
  const date = new Date(isoTimestamp);
  const diffSec = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay}d ago`;
}

export function computeFreshnessStatus(
  expiryDate: string,
  prefs?: SystemSettings['inventoryPreferences']
): FreshnessStatus {
  const days = getDaysRemaining(expiryDate);
  const criticalDays = prefs?.criticalExpiryDays ?? 2;
  const warningDays = prefs?.expiringSoonDays ?? 5;

  if (days < 0) return 'Expired';
  if (days <= criticalDays) return 'Critical';
  if (days <= warningDays) return 'Warning';
  if (days <= warningDays + 7) return 'Good';
  return 'Fresh';
}

export function computeStockStatus(
  quantity: number,
  minThreshold: number,
  prefs?: SystemSettings['inventoryPreferences']
): StockStatus {
  if (quantity <= 0) return 'Out of Stock';
  const veryLowRatio = prefs?.veryLowStockRatio ?? 0.5;
  if (quantity <= minThreshold * veryLowRatio) return 'Very Low';
  if (quantity <= minThreshold) return 'Low';
  return 'In Stock';
}

export function computeExpirationRisk(daysRemaining: number): RiskLevel {
  if (daysRemaining <= 1) return 'Critical';
  if (daysRemaining <= 4) return 'High';
  if (daysRemaining <= 10) return 'Medium';
  return 'Low';
}

export function convertTemp(tempC: number, unit: 'C' | 'F'): string {
  if (unit === 'F') {
    return `${((tempC * 9) / 5 + 32).toFixed(1)} °F`;
  }
  return `${tempC.toFixed(1)} °C`;
}
