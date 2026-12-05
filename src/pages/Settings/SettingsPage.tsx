import React, { useState } from 'react';
import { RotateCcw, Save } from 'lucide-react';
import { useFoodGuard } from '../../context/FoodGuardContext';
import { INITIAL_SETTINGS } from '../../data/mockData';
import type { SystemSettings, WarehouseZoneId } from '../../types';

type SettingsSection =
  | 'general'
  | 'warehouse'
  | 'sensorThresholds'
  | 'notifications'
  | 'inventoryPreferences';

const SECTIONS: { id: SettingsSection; label: string; description: string }[] = [
  { id: 'general', label: 'General Settings', description: 'Facility identity, timezone, and display units' },
  { id: 'warehouse', label: 'Warehouse Configuration', description: 'Zone defaults and FIFO enforcement rules' },
  { id: 'sensorThresholds', label: 'Sensor Thresholds', description: 'Temperature, humidity, and CO2 warning bounds' },
  { id: 'notifications', label: 'Notification Preferences', description: 'Operational alert triggers and escalation email' },
  { id: 'inventoryPreferences', label: 'Inventory Preferences', description: 'Freshness windows and low-stock multipliers' },
];

export const SettingsPage: React.FC = () => {
  const { settings, updateSettings, resetSettings } = useFoodGuard();
  const [activeTab, setActiveTab] = useState<SettingsSection>('general');
  const [draft, setDraft] = useState<SystemSettings>(settings);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(draft);
  };

  const handleReset = () => {
    resetSettings();
    setDraft(INITIAL_SETTINGS);
  };

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Section Tabs */}
      <aside className="lg:col-span-3 rounded-lg border border-[#E4E7EC] bg-white p-2 h-fit">
        <nav className="space-y-1">
          {SECTIONS.map((sec) => (
            <button
              key={sec.id}
              type="button"
              onClick={() => setActiveTab(sec.id)}
              className={`w-full rounded-md px-3 py-2.5 text-left transition-colors ${
                activeTab === sec.id
                  ? 'bg-[#1B1F24] text-white'
                  : 'text-[#343B46] hover:bg-[#F7F8F9]'
              }`}
            >
              <p className="text-xs font-semibold">{sec.label}</p>
              <p
                className={`mt-0.5 text-[11px] ${
                  activeTab === sec.id ? 'text-[#B4BDC8]' : 'text-[#8B95A5]'
                }`}
              >
                {sec.description}
              </p>
            </button>
          ))}
        </nav>
      </aside>

      {/* Active Settings Form */}
      <form
        onSubmit={handleSave}
        className="lg:col-span-9 rounded-lg border border-[#E4E7EC] bg-white"
      >
        <div className="border-b border-[#E4E7EC] px-5 py-4">
          <h2 className="text-sm font-semibold text-[#181B20]">
            {SECTIONS.find((s) => s.id === activeTab)?.label}
          </h2>
          <p className="text-xs text-[#5C6470]">
            {SECTIONS.find((s) => s.id === activeTab)?.description}
          </p>
        </div>

        <div className="p-5 space-y-4">
          {activeTab === 'general' && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#343B46]">
                  Organization Name
                </label>
                <input
                  type="text"
                  value={draft.general.organizationName}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      general: { ...draft.general, organizationName: e.target.value },
                    })
                  }
                  className="mt-1 h-9 w-full rounded-md border border-[#D0D5DD] px-3 text-xs focus:border-[#245C3E] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#343B46]">Facility Code</label>
                <input
                  type="text"
                  value={draft.general.facilityCode}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      general: { ...draft.general, facilityCode: e.target.value },
                    })
                  }
                  className="mt-1 h-9 w-full rounded-md border border-[#D0D5DD] px-3 font-mono text-xs focus:border-[#245C3E] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#343B46]">Timezone</label>
                <select
                  value={draft.general.timezone}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      general: { ...draft.general, timezone: e.target.value },
                    })
                  }
                  className="mt-1 h-9 w-full rounded-md border border-[#D0D5DD] bg-white px-3 text-xs focus:border-[#245C3E] focus:outline-none"
                >
                  <option value="Asia/Kolkata (IST)">Asia/Kolkata (IST)</option>
                  <option value="UTC">UTC</option>
                  <option value="America/New_York (EST)">America/New_York (EST)</option>
                  <option value="Europe/London (GMT)">Europe/London (GMT)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#343B46]">
                  Temperature Display Unit
                </label>
                <select
                  value={draft.general.temperatureUnit}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      general: {
                        ...draft.general,
                        temperatureUnit: e.target.value as 'C' | 'F',
                      },
                    })
                  }
                  className="mt-1 h-9 w-full rounded-md border border-[#D0D5DD] bg-white px-3 text-xs focus:border-[#245C3E] focus:outline-none"
                >
                  <option value="C">Celsius (°C)</option>
                  <option value="F">Fahrenheit (°F)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#343B46]">
                  Sensor Poll Interval (seconds)
                </label>
                <input
                  type="number"
                  min="5"
                  max="300"
                  value={draft.general.autoRefreshIntervalSec}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      general: {
                        ...draft.general,
                        autoRefreshIntervalSec: Number(e.target.value) || 30,
                      },
                    })
                  }
                  className="mt-1 h-9 w-full rounded-md border border-[#D0D5DD] px-3 text-xs tabular-nums focus:border-[#245C3E] focus:outline-none"
                />
              </div>
            </div>
          )}

          {activeTab === 'warehouse' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#343B46]">
                    Default Intake Storage Zone
                  </label>
                  <select
                    value={draft.warehouse.defaultZone}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        warehouse: {
                          ...draft.warehouse,
                          defaultZone: e.target.value as WarehouseZoneId,
                        },
                      })
                    }
                    className="mt-1 h-9 w-full rounded-md border border-[#D0D5DD] bg-white px-3 text-xs focus:border-[#245C3E] focus:outline-none"
                  >
                    <option value="Zone A">Zone A</option>
                    <option value="Zone B">Zone B</option>
                    <option value="Zone C">Zone C</option>
                    <option value="Cold Storage">Cold Storage</option>
                    <option value="Dry Storage">Dry Storage</option>
                    <option value="Laboratory Storage">Laboratory Storage</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#343B46]">
                    Zone Occupancy Alert Threshold (%)
                  </label>
                  <input
                    type="number"
                    min="50"
                    max="100"
                    value={draft.warehouse.maxZoneCapacityAlertPct}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        warehouse: {
                          ...draft.warehouse,
                          maxZoneCapacityAlertPct: Number(e.target.value) || 85,
                        },
                      })
                    }
                    className="mt-1 h-9 w-full rounded-md border border-[#D0D5DD] px-3 text-xs tabular-nums focus:border-[#245C3E] focus:outline-none"
                  />
                </div>
              </div>

              <label className="flex items-center justify-between rounded-md border border-[#E4E7EC] bg-[#F9FAFB] px-3.5 py-2.5 text-xs">
                <div>
                  <p className="font-medium text-[#181B20]">Strict FIFO Dispatch Enforcement</p>
                  <p className="text-[11px] text-[#5C6470]">
                    Require oldest non-expired batch dispatch before newer lots
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={draft.warehouse.fifoStrictEnforcement}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      warehouse: {
                        ...draft.warehouse,
                        fifoStrictEnforcement: e.target.checked,
                      },
                    })
                  }
                  className="h-4 w-4 accent-[#245C3E]"
                />
              </label>

              <label className="flex items-center justify-between rounded-md border border-[#E4E7EC] bg-[#F9FAFB] px-3.5 py-2.5 text-xs">
                <div>
                  <p className="font-medium text-[#181B20]">Flag Zone Hold on Critical Sensor</p>
                  <p className="text-[11px] text-[#5C6470]">
                    Highlight impacted zones on Heat Map when thermal breach occurs
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={draft.warehouse.enableZoneLockOnAlert}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      warehouse: {
                        ...draft.warehouse,
                        enableZoneLockOnAlert: e.target.checked,
                      },
                    })
                  }
                  className="h-4 w-4 accent-[#245C3E]"
                />
              </label>
            </div>
          )}

          {activeTab === 'sensorThresholds' && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#343B46]">
                  Dairy / Poultry Max Temp (°C)
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={draft.sensorThresholds.coldTempMaxC}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      sensorThresholds: {
                        ...draft.sensorThresholds,
                        coldTempMaxC: Number(e.target.value),
                      },
                    })
                  }
                  className="mt-1 h-9 w-full rounded-md border border-[#D0D5DD] px-3 text-xs tabular-nums focus:border-[#245C3E] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#343B46]">
                  Produce / Lab Chilled Max Temp (°C)
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={draft.sensorThresholds.chilledTempMaxC}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      sensorThresholds: {
                        ...draft.sensorThresholds,
                        chilledTempMaxC: Number(e.target.value),
                      },
                    })
                  }
                  className="mt-1 h-9 w-full rounded-md border border-[#D0D5DD] px-3 text-xs tabular-nums focus:border-[#245C3E] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#343B46]">
                  Min Relative Humidity (%)
                </label>
                <input
                  type="number"
                  value={draft.sensorThresholds.humidityMinPct}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      sensorThresholds: {
                        ...draft.sensorThresholds,
                        humidityMinPct: Number(e.target.value),
                      },
                    })
                  }
                  className="mt-1 h-9 w-full rounded-md border border-[#D0D5DD] px-3 text-xs tabular-nums focus:border-[#245C3E] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#343B46]">
                  Max Relative Humidity (%)
                </label>
                <input
                  type="number"
                  value={draft.sensorThresholds.humidityMaxPct}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      sensorThresholds: {
                        ...draft.sensorThresholds,
                        humidityMaxPct: Number(e.target.value),
                      },
                    })
                  }
                  className="mt-1 h-9 w-full rounded-md border border-[#D0D5DD] px-3 text-xs tabular-nums focus:border-[#245C3E] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#343B46]">
                  CO2 Warning Threshold (ppm)
                </label>
                <input
                  type="number"
                  step="50"
                  value={draft.sensorThresholds.co2WarningPpm}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      sensorThresholds: {
                        ...draft.sensorThresholds,
                        co2WarningPpm: Number(e.target.value),
                      },
                    })
                  }
                  className="mt-1 h-9 w-full rounded-md border border-[#D0D5DD] px-3 text-xs tabular-nums focus:border-[#245C3E] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#343B46]">
                  CO2 Critical Threshold (ppm)
                </label>
                <input
                  type="number"
                  step="50"
                  value={draft.sensorThresholds.co2CriticalPpm}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      sensorThresholds: {
                        ...draft.sensorThresholds,
                        co2CriticalPpm: Number(e.target.value),
                      },
                    })
                  }
                  className="mt-1 h-9 w-full rounded-md border border-[#D0D5DD] px-3 text-xs tabular-nums focus:border-[#245C3E] focus:outline-none"
                />
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-[#343B46]">
                  Critical Escalation Email
                </label>
                <input
                  type="email"
                  value={draft.notifications.criticalEscalationEmail}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      notifications: {
                        ...draft.notifications,
                        criticalEscalationEmail: e.target.value,
                      },
                    })
                  }
                  className="mt-1 h-9 w-full rounded-md border border-[#D0D5DD] px-3 text-xs focus:border-[#245C3E] focus:outline-none"
                />
              </div>

              {(
                [
                  {
                    key: 'enableExpirationAlerts',
                    title: 'Expiration & Critical Shelf-Life Alerts',
                  },
                  {
                    key: 'enableSensorAlerts',
                    title: 'Environmental Telemetry Breach Alerts',
                  },
                  {
                    key: 'enableLowStockAlerts',
                    title: 'Low & Very Low Stock Threshold Alerts',
                  },
                  {
                    key: 'enableFifoDigests',
                    title: 'Daily FIFO Dispatch Queue Digests',
                  },
                ] as const
              ).map((pref) => (
                <label
                  key={pref.key}
                  className="flex items-center justify-between rounded-md border border-[#E4E7EC] bg-[#F9FAFB] px-3.5 py-2.5 text-xs"
                >
                  <span className="font-medium text-[#181B20]">{pref.title}</span>
                  <input
                    type="checkbox"
                    checked={draft.notifications[pref.key]}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        notifications: {
                          ...draft.notifications,
                          [pref.key]: e.target.checked,
                        },
                      })
                    }
                    className="h-4 w-4 accent-[#245C3E]"
                  />
                </label>
              ))}
            </div>
          )}

          {activeTab === 'inventoryPreferences' && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#343B46]">
                  Expiring Soon Window (days)
                </label>
                <input
                  type="number"
                  min="1"
                  max="30"
                  value={draft.inventoryPreferences.expiringSoonDays}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      inventoryPreferences: {
                        ...draft.inventoryPreferences,
                        expiringSoonDays: Number(e.target.value) || 5,
                      },
                    })
                  }
                  className="mt-1 h-9 w-full rounded-md border border-[#D0D5DD] px-3 text-xs tabular-nums focus:border-[#245C3E] focus:outline-none"
                />
                <p className="mt-1 text-[11px] text-[#8B95A5]">
                  Batches within this window receive Warning status.
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#343B46]">
                  Critical Expiry Window (days)
                </label>
                <input
                  type="number"
                  min="0"
                  max="14"
                  value={draft.inventoryPreferences.criticalExpiryDays}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      inventoryPreferences: {
                        ...draft.inventoryPreferences,
                        criticalExpiryDays: Number(e.target.value) || 2,
                      },
                    })
                  }
                  className="mt-1 h-9 w-full rounded-md border border-[#D0D5DD] px-3 text-xs tabular-nums focus:border-[#245C3E] focus:outline-none"
                />
                <p className="mt-1 text-[11px] text-[#8B95A5]">
                  Batches at or below this window trigger Critical urgency.
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#343B46]">
                  Very Low Stock Ratio (of Min Threshold)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  max="0.9"
                  value={draft.inventoryPreferences.veryLowStockRatio}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      inventoryPreferences: {
                        ...draft.inventoryPreferences,
                        veryLowStockRatio: Number(e.target.value) || 0.5,
                      },
                    })
                  }
                  className="mt-1 h-9 w-full rounded-md border border-[#D0D5DD] px-3 text-xs tabular-nums focus:border-[#245C3E] focus:outline-none"
                />
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E4E7EC] bg-[#F9FAFB] px-5 py-3.5 rounded-b-lg">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#D0D5DD] bg-white px-3 text-xs font-medium text-[#343B46] hover:bg-[#F2F4F7]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Defaults
          </button>
          <button
            type="submit"
            className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#245C3E] px-4 text-xs font-medium text-white hover:bg-[#1D4B32]"
          >
            <Save className="h-3.5 w-3.5" />
            Save Settings
          </button>
        </div>
      </form>
    </div>
  );
};
