import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import {
  INITIAL_INVENTORY,
  INITIAL_LAB_ITEMS,
  INITIAL_NOTIFICATIONS,
  INITIAL_SENSORS,
  INITIAL_SETTINGS,
  WAREHOUSE_ZONES,
} from '../data/mockData';
import { foodGuardService } from '../services/foodGuardService';
import type {
  AppNotification,
  FIFODispatchStatus,
  FIFORecommendation,
  InventoryItem,
  LabItem,
  OCRScanResult,
  SensorReading,
  SystemSettings,
  ToastMessage,
  WarehouseZone,
} from '../types';

interface FoodGuardContextValue {
  inventory: InventoryItem[];
  labInventory: LabItem[];
  zones: WarehouseZone[];
  sensors: SensorReading[];
  notifications: AppNotification[];
  unreadCount: number;
  settings: SystemSettings;
  fifoRecommendations: FIFORecommendation[];
  ocrHistory: OCRScanResult[];
  globalSearch: string;
  toasts: ToastMessage[];
  setGlobalSearch: (query: string) => void;
  addInventoryItem: (item: Omit<InventoryItem, 'id'>) => void;
  updateInventoryItem: (item: InventoryItem) => void;
  deleteInventoryItem: (id: string) => void;
  addLabItem: (item: Omit<LabItem, 'id'>) => void;
  updateLabItem: (item: LabItem) => void;
  deleteLabItem: (id: string) => void;
  markNotificationRead: (id: string, read?: boolean) => void;
  markAllNotificationsRead: () => void;
  deleteNotification: (id: string) => void;
  addNotification: (notification: Omit<AppNotification, 'id' | 'timestamp' | 'read'>) => void;
  updateFifoStatus: (inventoryId: string, status: FIFODispatchStatus) => void;
  recordOcrScan: (result: OCRScanResult) => void;
  refreshSensors: () => void;
  updateSettings: (next: SystemSettings) => void;
  resetSettings: () => void;
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
}

const FoodGuardContext = createContext<FoodGuardContextValue | undefined>(undefined);

export function FoodGuardProvider({ children }: { children: React.ReactNode }) {
  const [inventory, setInventory] = useState<InventoryItem[]>(INITIAL_INVENTORY);
  const [labInventory, setLabInventory] = useState<LabItem[]>(INITIAL_LAB_ITEMS);
  const [sensors, setSensors] = useState<SensorReading[]>(INITIAL_SENSORS);
  const [notifications, setNotifications] = useState<AppNotification[]>(INITIAL_NOTIFICATIONS);
  const [settings, setSettings] = useState<SystemSettings>(INITIAL_SETTINGS);
  const [fifoStatusMap, setFifoStatusMap] = useState<Record<string, FIFODispatchStatus>>({});
  const [ocrHistory, setOcrHistory] = useState<OCRScanResult[]>([]);
  const [globalSearch, setGlobalSearch] = useState('');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastMessage, 'id'>) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
      setTimeout(() => {
        dismissToast(id);
      }, 3600);
    },
    [dismissToast]
  );

  const addInventoryItem = useCallback(
    (item: Omit<InventoryItem, 'id'>) => {
      const created: InventoryItem = {
        ...item,
        id: `inv-${Date.now()}`,
      };
      void foodGuardService.createInventoryItem(created);
      setInventory((prev) => [created, ...prev]);
      pushToast({
        type: 'success',
        title: 'Product batch added',
        description: `${created.productName} (${created.batchId}) added to ${created.storageLocation}.`,
      });
    },
    [pushToast]
  );

  const updateInventoryItem = useCallback(
    (updated: InventoryItem) => {
      void foodGuardService.updateInventoryItem(updated);
      setInventory((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      pushToast({
        type: 'success',
        title: 'Inventory record updated',
        description: `${updated.productName} (${updated.batchId}) saved.`,
      });
    },
    [pushToast]
  );

  const deleteInventoryItem = useCallback(
    (id: string) => {
      void foodGuardService.deleteInventoryItem(id);
      setInventory((prev) => {
        const target = prev.find((i) => i.id === id);
        if (target) {
          pushToast({
            type: 'info',
            title: 'Inventory batch removed',
            description: `${target.productName} (${target.batchId}) deleted.`,
          });
        }
        return prev.filter((item) => item.id !== id);
      });
    },
    [pushToast]
  );

  const addLabItem = useCallback(
    (item: Omit<LabItem, 'id'>) => {
      const created: LabItem = {
        ...item,
        id: `lab-${Date.now()}`,
      };
      setLabInventory((prev) => [created, ...prev]);
      pushToast({
        type: 'success',
        title: 'Lab item added',
        description: `${created.itemName} (${created.code}) registered.`,
      });
    },
    [pushToast]
  );

  const updateLabItem = useCallback(
    (updated: LabItem) => {
      setLabInventory((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      pushToast({
        type: 'success',
        title: 'Lab record updated',
        description: `${updated.itemName} saved.`,
      });
    },
    [pushToast]
  );

  const deleteLabItem = useCallback(
    (id: string) => {
      setLabInventory((prev) => {
        const target = prev.find((i) => i.id === id);
        if (target) {
          pushToast({
            type: 'info',
            title: 'Lab item removed',
            description: `${target.itemName} deleted from registry.`,
          });
        }
        return prev.filter((item) => item.id !== id);
      });
    },
    [pushToast]
  );

  const markNotificationRead = useCallback((id: string, read = true) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read } : n)));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    pushToast({
      type: 'success',
      title: 'All notifications marked as read',
    });
  }, [pushToast]);

  const deleteNotification = useCallback(
    (id: string) => {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
      pushToast({
        type: 'info',
        title: 'Notification dismissed',
      });
    },
    [pushToast]
  );

  const addNotification = useCallback(
    (notification: Omit<AppNotification, 'id' | 'timestamp' | 'read'>) => {
      const created: AppNotification = {
        ...notification,
        id: `ntf-${Date.now()}`,
        timestamp: new Date().toISOString(),
        read: false,
      };
      setNotifications((prev) => [created, ...prev]);
    },
    []
  );

  const updateFifoStatus = useCallback(
    (inventoryId: string, status: FIFODispatchStatus) => {
      setFifoStatusMap((prev) => ({ ...prev, [inventoryId]: status }));
      const target = inventory.find((i) => i.id === inventoryId);
      if (target) {
        pushToast({
          type: status === 'Quarantined' ? 'warning' : 'success',
          title: `FIFO status: ${status}`,
          description: `${target.productName} (${target.batchId}) updated.`,
        });
      }
    },
    [inventory, pushToast]
  );

  const recordOcrScan = useCallback((result: OCRScanResult) => {
    setOcrHistory((prev) => [result, ...prev.slice(0, 9)]);
  }, []);

  const refreshSensors = useCallback(() => {
    const now = new Date().toISOString();
    setSensors((prev) =>
      prev.map((sensor) => {
        const tempDelta = Number(((Math.random() - 0.5) * 0.4).toFixed(1));
        const humidityDelta = Math.round((Math.random() - 0.5) * 2);
        const co2Delta = Math.round((Math.random() - 0.5) * 25);
        const nextReading: SensorReading = {
          ...sensor,
          temperature: Number((sensor.temperature + tempDelta).toFixed(1)),
          humidity: Math.min(98, Math.max(25, sensor.humidity + humidityDelta)),
          co2: Math.max(350, sensor.co2 + co2Delta),
          lastUpdated: now,
        };
        return {
          ...nextReading,
          status: foodGuardService.evaluateSensorStatus(
            nextReading,
            settings.sensorThresholds,
            nextReading.zoneId
          ),
        };
      })
    );
    pushToast({
      type: 'info',
      title: 'Telemetry polled',
      description: 'Live readings refreshed across all 6 warehouse zones.',
    });
  }, [pushToast, settings.sensorThresholds]);

  const updateSettings = useCallback(
    (next: SystemSettings) => {
      void foodGuardService.updateSettings(next);
      setSettings(next);
      setSensors((prev) =>
        prev.map((s) => ({
          ...s,
          status: foodGuardService.evaluateSensorStatus(s, next.sensorThresholds, s.zoneId),
        }))
      );
      pushToast({
        type: 'success',
        title: 'System settings saved',
        description: 'Thresholds and preferences applied across active modules.',
      });
    },
    [pushToast]
  );

  const resetSettings = useCallback(() => {
    setSettings(INITIAL_SETTINGS);
    setSensors(INITIAL_SENSORS);
    pushToast({
      type: 'info',
      title: 'Settings restored to defaults',
    });
  }, [pushToast]);

  const evaluatedSensors = useMemo(
    () =>
      sensors.map((s) => ({
        ...s,
        status: foodGuardService.evaluateSensorStatus(s, settings.sensorThresholds, s.zoneId),
      })),
    [sensors, settings.sensorThresholds]
  );

  const fifoRecommendations = useMemo(
    () =>
      foodGuardService.buildFifoRecommendations(
        inventory,
        fifoStatusMap,
        settings.inventoryPreferences
      ),
    [inventory, fifoStatusMap, settings.inventoryPreferences]
  );

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const value: FoodGuardContextValue = {
    inventory,
    labInventory,
    zones: WAREHOUSE_ZONES,
    sensors: evaluatedSensors,
    notifications,
    unreadCount,
    settings,
    fifoRecommendations,
    ocrHistory,
    globalSearch,
    toasts,
    setGlobalSearch,
    addInventoryItem,
    updateInventoryItem,
    deleteInventoryItem,
    addLabItem,
    updateLabItem,
    deleteLabItem,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification,
    addNotification,
    updateFifoStatus,
    recordOcrScan,
    refreshSensors,
    updateSettings,
    resetSettings,
    pushToast,
    dismissToast,
  };

  return <FoodGuardContext.Provider value={value}>{children}</FoodGuardContext.Provider>;
}

export function useFoodGuard(): FoodGuardContextValue {
  const ctx = useContext(FoodGuardContext);
  if (!ctx) {
    throw new Error('useFoodGuard must be used within FoodGuardProvider');
  }
  return ctx;
}
