export type FreshnessStatus = 'Fresh' | 'Good' | 'Warning' | 'Critical' | 'Expired';

export type StockStatus = 'In Stock' | 'Low' | 'Very Low' | 'Out of Stock';

export type FoodCategory =
  | 'Dairy'
  | 'Produce'
  | 'Protein'
  | 'Frozen'
  | 'Beverages';

export type WarehouseZoneId =
  | 'Zone A'
  | 'Zone B'
  | 'Zone C'
  | 'Cold Storage'
  | 'Dry Storage'
  | 'Laboratory Storage';

export type ConditionHealth = 'Normal' | 'Warning' | 'Critical' | 'Offline';

export type RiskLevel = 'Low' | 'Medium' | 'High' | 'Critical';

export interface InventoryItem {
  id: string;
  productName: string;
  sku: string;
  category: FoodCategory;
  batchId: string;
  lotNumber: string;
  quantity: number;
  unit: 'kg' | 'L' | 'units' | 'crates';
  minThreshold: number;
  storageLocation: WarehouseZoneId;
  shelfCode: string;
  manufacturingDate: string; // ISO YYYY-MM-DD
  expiryDate: string; // ISO YYYY-MM-DD
  storageTempRange: string;
  supplier: string;
  barcode: string;
  notes?: string;
}

export interface LabItem {
  id: string;
  itemName: string;
  code: string;
  category: 'Equipment' | 'Consumables' | 'Reagents' | 'Culture Media' | 'Standards';
  batchId: string;
  quantity: number;
  unit: string;
  minThreshold: number;
  storageCondition: string;
  location: string;
  expiryDate: string;
  calibrationDue?: string;
  status: 'Available' | 'Low Stock' | 'Expiring' | 'Maintenance';
  notes?: string;
}

export interface SensorReading {
  id: string;
  sensorCode: string;
  zoneId: WarehouseZoneId;
  temperature: number; // °C
  humidity: number; // %
  co2: number; // ppm
  status: ConditionHealth;
  batteryPct: number;
  lastUpdated: string; // ISO timestamp
  targetTempMin: number;
  targetTempMax: number;
  targetHumidityMin: number;
  targetHumidityMax: number;
  targetCo2Max: number;
}

export interface SensorHistoryPoint {
  time: string;
  temperature: number;
  humidity: number;
  co2: number;
}

export interface WarehouseZone {
  id: WarehouseZoneId;
  name: string;
  type: 'Chilled' | 'Frozen' | 'Ambient' | 'Controlled' | 'Laboratory';
  capacityUnits: number;
  targetTemp: string;
  targetHumidity: string;
  manager: string;
  gridArea: string;
}

export type NotificationCategory =
  | 'Expiration Alerts'
  | 'Temperature Alerts'
  | 'Humidity Alerts'
  | 'Low Stock Alerts'
  | 'Critical Inventory Alerts'
  | 'Sensor Offline Alerts'
  | 'FIFO Recommendations';

export type NotificationPriority = 'Critical' | 'High' | 'Medium' | 'Low';

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  category: NotificationCategory;
  priority: NotificationPriority;
  timestamp: string;
  read: boolean;
  zoneId?: WarehouseZoneId;
  relatedBatchId?: string;
  recommendedAction?: string;
}

export interface OCRSamplePreset {
  id: string;
  label: string;
  productName: string;
  category: FoodCategory;
  manufacturingDate: string;
  expiryDate: string;
  batchNumber: string;
  lotNumber: string;
  barcode: string;
  storageInstructions: string;
  suggestedZone: WarehouseZoneId;
  confidence: number;
  imageBgLabel: string;
}

export interface OCRScanResult {
  id: string;
  fileName: string;
  scannedAt: string;
  productName: string;
  category: FoodCategory;
  manufacturingDate: string;
  expiryDate: string;
  batchNumber: string;
  lotNumber: string;
  barcode: string;
  storageInstructions: string;
  suggestedZone: WarehouseZoneId;
  freshnessStatus: FreshnessStatus;
  remainingShelfLifeDays: number;
  expirationRisk: RiskLevel;
  recommendedAction: string;
  confidence: number;
}

export type FIFODispatchStatus = 'Pending' | 'Prioritized' | 'Dispatched' | 'Quarantined';

export interface FIFORecommendation {
  id: string;
  inventoryId: string;
  productName: string;
  category: FoodCategory;
  batchId: string;
  quantity: number;
  unit: string;
  manufacturingDate: string;
  expiryDate: string;
  storageLocation: WarehouseZoneId;
  daysRemaining: number;
  fifoPriority: number; // 1 = highest urgency
  priorityTier: 'Urgent' | 'High' | 'Standard' | 'Hold';
  recommendedAction: string;
  dispatchStatus: FIFODispatchStatus;
}

export interface SystemSettings {
  general: {
    organizationName: string;
    facilityCode: string;
    timezone: string;
    temperatureUnit: 'C' | 'F';
    autoRefreshIntervalSec: number;
  };
  warehouse: {
    defaultZone: WarehouseZoneId;
    enableZoneLockOnAlert: boolean;
    fifoStrictEnforcement: boolean;
    maxZoneCapacityAlertPct: number;
  };
  sensorThresholds: {
    coldTempMaxC: number;
    chilledTempMaxC: number;
    humidityMaxPct: number;
    humidityMinPct: number;
    co2WarningPpm: number;
    co2CriticalPpm: number;
  };
  notifications: {
    enableExpirationAlerts: boolean;
    enableSensorAlerts: boolean;
    enableLowStockAlerts: boolean;
    enableFifoDigests: boolean;
    criticalEscalationEmail: string;
  };
  inventoryPreferences: {
    expiringSoonDays: number;
    criticalExpiryDays: number;
    lowStockMultiplier: number;
    veryLowStockRatio: number;
  };
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  title: string;
  description?: string;
}
