import type {
  AppNotification,
  FIFODispatchStatus,
  FIFORecommendation,
  InventoryItem,
  LabItem,
  OCRScanResult,
  OCRSamplePreset,
  SensorReading,
  SystemSettings,
  WarehouseZoneId,
} from '../types';
import {
  computeExpirationRisk,
  computeFreshnessStatus,
  getDaysRemaining,
} from '../utils/dateAndFormat';
import { API_CONFIG, apiRequest } from './api';

/**
 * Service abstraction layer for Food Guard AI.
 * Mirrors planned REST endpoints (/inventory, /lab-items, /sensors, /notifications, /fifo, /settings)
 * so migrating from local simulation to Express + PostgreSQL requires changing only this service.
 */
export const foodGuardService = {
  async fetchInventorySnapshot(fallback: InventoryItem[]): Promise<InventoryItem[]> {
    if (API_CONFIG.useLiveApi) {
      const res = await apiRequest<InventoryItem[]>('/inventory');
      return res.data;
    }
    return fallback;
  },

  async createInventoryItem(item: InventoryItem): Promise<InventoryItem> {
    if (API_CONFIG.useLiveApi) {
      const res = await apiRequest<InventoryItem>('/inventory', {
        method: 'POST',
        body: JSON.stringify(item),
      });
      return res.data;
    }
    return item;
  },

  async updateInventoryItem(item: InventoryItem): Promise<InventoryItem> {
    if (API_CONFIG.useLiveApi) {
      const res = await apiRequest<InventoryItem>(`/inventory/${item.id}`, {
        method: 'PUT',
        body: JSON.stringify(item),
      });
      return res.data;
    }
    return item;
  },

  async deleteInventoryItem(id: string): Promise<{ deletedId: string }> {
    if (API_CONFIG.useLiveApi) {
      await apiRequest(`/inventory/${id}`, { method: 'DELETE' });
    }
    return { deletedId: id };
  },

  async fetchLabInventory(fallback: LabItem[]): Promise<LabItem[]> {
    if (API_CONFIG.useLiveApi) {
      const res = await apiRequest<LabItem[]>('/lab-inventory');
      return res.data;
    }
    return fallback;
  },

  async fetchSensorReadings(fallback: SensorReading[]): Promise<SensorReading[]> {
    if (API_CONFIG.useLiveApi) {
      const res = await apiRequest<SensorReading[]>('/sensors/latest');
      return res.data;
    }
    return fallback;
  },

  async fetchNotifications(fallback: AppNotification[]): Promise<AppNotification[]> {
    if (API_CONFIG.useLiveApi) {
      const res = await apiRequest<AppNotification[]>('/notifications');
      return res.data;
    }
    return fallback;
  },

  async updateSettings(settings: SystemSettings): Promise<SystemSettings> {
    if (API_CONFIG.useLiveApi) {
      const res = await apiRequest<SystemSettings>('/settings', {
        method: 'PUT',
        body: JSON.stringify(settings),
      });
      return res.data;
    }
    return settings;
  },

  simulateOcrScan(
    preset: OCRSamplePreset,
    fileName: string,
    prefs: SystemSettings['inventoryPreferences']
  ): OCRScanResult {
    const daysRemaining = getDaysRemaining(preset.expiryDate);
    const freshnessStatus = computeFreshnessStatus(preset.expiryDate, prefs);
    const expirationRisk = computeExpirationRisk(daysRemaining);

    let recommendedAction = 'Route to standard cold-chain storage and monitor telemetry.';
    if (daysRemaining < 0) {
      recommendedAction = 'Reject intake immediately and quarantine batch for disposal.';
    } else if (daysRemaining <= prefs.criticalExpiryDays) {
      recommendedAction = `Assign Urgent FIFO Priority #1 in ${preset.suggestedZone}; dispatch within 24h.`;
    } else if (daysRemaining <= prefs.expiringSoonDays) {
      recommendedAction = `Stage in front rack of ${preset.suggestedZone} for accelerated FIFO dispatch.`;
    }

    return {
      id: `ocr-${Date.now()}`,
      fileName,
      scannedAt: new Date().toISOString(),
      productName: preset.productName,
      category: preset.category,
      manufacturingDate: preset.manufacturingDate,
      expiryDate: preset.expiryDate,
      batchNumber: preset.batchNumber,
      lotNumber: preset.lotNumber,
      barcode: preset.barcode,
      storageInstructions: preset.storageInstructions,
      suggestedZone: preset.suggestedZone,
      freshnessStatus,
      remainingShelfLifeDays: daysRemaining,
      expirationRisk,
      recommendedAction,
      confidence: preset.confidence,
    };
  },

  buildFifoRecommendations(
    inventory: InventoryItem[],
    statusOverrides: Record<string, FIFODispatchStatus>,
    prefs: SystemSettings['inventoryPreferences']
  ): FIFORecommendation[] {
    const sorted = [...inventory].sort((a, b) => {
      const daysA = getDaysRemaining(a.expiryDate);
      const daysB = getDaysRemaining(b.expiryDate);
      if (daysA !== daysB) return daysA - daysB;
      return a.manufacturingDate.localeCompare(b.manufacturingDate);
    });

    return sorted.map((item, idx) => {
      const daysRemaining = getDaysRemaining(item.expiryDate);
      const dispatchStatus = statusOverrides[item.id] ?? 'Pending';

      let priorityTier: FIFORecommendation['priorityTier'] = 'Standard';
      let recommendedAction = `Hold in ${item.storageLocation} (${item.shelfCode}); follow standard queue.`;

      if (daysRemaining < 0) {
        priorityTier = 'Hold';
        recommendedAction = 'Expired batch — quarantine from dispatch dock and log QA disposal.';
      } else if (daysRemaining <= prefs.criticalExpiryDays) {
        priorityTier = 'Urgent';
        recommendedAction = `Dispatch immediately (<= ${prefs.criticalExpiryDays}d remaining). Place at front loading bay.`;
      } else if (daysRemaining <= prefs.expiringSoonDays) {
        priorityTier = 'High';
        recommendedAction = `Prioritize next outbound shipment ahead of newer ${item.productName} batches.`;
      }

      return {
        id: `fifo-${item.id}`,
        inventoryId: item.id,
        productName: item.productName,
        category: item.category,
        batchId: item.batchId,
        quantity: item.quantity,
        unit: item.unit,
        manufacturingDate: item.manufacturingDate,
        expiryDate: item.expiryDate,
        storageLocation: item.storageLocation,
        daysRemaining,
        fifoPriority: idx + 1,
        priorityTier,
        recommendedAction,
        dispatchStatus,
      };
    });
  },

  evaluateSensorStatus(
    reading: SensorReading,
    thresholds: SystemSettings['sensorThresholds'],
    zoneId: WarehouseZoneId
  ): SensorReading['status'] {
    if (reading.status === 'Offline') return 'Offline';
    const maxTemp =
      zoneId === 'Cold Storage'
        ? reading.targetTempMax
        : zoneId === 'Zone A' || zoneId === 'Zone C'
        ? thresholds.coldTempMaxC
        : zoneId === 'Zone B' || zoneId === 'Laboratory Storage'
        ? thresholds.chilledTempMaxC
        : reading.targetTempMax;

    if (
      reading.temperature > maxTemp + 1.5 ||
      reading.co2 >= thresholds.co2CriticalPpm ||
      reading.humidity > thresholds.humidityMaxPct + 6
    ) {
      return 'Critical';
    }
    if (
      reading.temperature > maxTemp ||
      reading.humidity > thresholds.humidityMaxPct ||
      reading.humidity < thresholds.humidityMinPct ||
      reading.co2 >= thresholds.co2WarningPpm
    ) {
      return 'Warning';
    }
    return 'Normal';
  },
};
