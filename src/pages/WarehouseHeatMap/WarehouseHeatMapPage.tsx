import React, { useMemo, useState } from 'react';
import { AlertTriangle, Boxes, Droplets, MapPin, Thermometer } from 'lucide-react';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useFoodGuard } from '../../context/FoodGuardContext';
import type { WarehouseZoneId } from '../../types';
import {
  computeFreshnessStatus,
  convertTemp,
  formatDisplayDate,
  getDaysRemaining,
} from '../../utils/dateAndFormat';

type HeatMetric = 'temperature' | 'humidity' | 'density' | 'expirationRisk';

export const WarehouseHeatMapPage: React.FC = () => {
  const { zones, sensors, inventory, labInventory, notifications, settings } = useFoodGuard();
  const [selectedZoneId, setSelectedZoneId] = useState<WarehouseZoneId>('Zone A');
  const [metric, setMetric] = useState<HeatMetric>('expirationRisk');

  const zoneStats = useMemo(() => {
    return zones.map((zone) => {
      const sensor = sensors.find((s) => s.zoneId === zone.id);
      const items = inventory.filter((i) => i.storageLocation === zone.id);
      const labCount =
        zone.id === 'Laboratory Storage' ? labInventory.length : 0;
      const productCount = items.length + labCount;
      const totalUnits = items.reduce((sum, i) => sum + i.quantity, 0);
      const densityPct =
        zone.id === 'Laboratory Storage'
          ? Math.min(100, Math.round((labInventory.length / 12) * 100))
          : Math.min(100, Math.round((totalUnits / zone.capacityUnits) * 100));

      const atRiskItems = items.filter((i) => {
        const f = computeFreshnessStatus(i.expiryDate, settings.inventoryPreferences);
        return f === 'Warning' || f === 'Critical' || f === 'Expired';
      });
      const zoneAlerts = notifications.filter((n) => n.zoneId === zone.id && !n.read);

      // Compute intensity level for selected metric: 'normal' | 'elevated' | 'critical'
      let heatLevel: 'normal' | 'elevated' | 'critical' = 'normal';
      if (metric === 'temperature' || metric === 'humidity') {
        if (sensor?.status === 'Critical') heatLevel = 'critical';
        else if (sensor?.status === 'Warning') heatLevel = 'elevated';
      } else if (metric === 'density') {
        if (densityPct >= 80) heatLevel = 'critical';
        else if (densityPct >= 50) heatLevel = 'elevated';
      } else if (metric === 'expirationRisk') {
        const hasExpiredOrCritical = items.some((i) => getDaysRemaining(i.expiryDate) <= 2);
        if (hasExpiredOrCritical) heatLevel = 'critical';
        else if (atRiskItems.length > 0) heatLevel = 'elevated';
      }

      return {
        zone,
        sensor,
        items,
        productCount,
        totalUnits,
        densityPct,
        atRiskItems,
        zoneAlerts,
        heatLevel,
      };
    });
  }, [zones, sensors, inventory, labInventory, notifications, settings.inventoryPreferences, metric]);

  const activeZoneDetail =
    zoneStats.find((z) => z.zone.id === selectedZoneId) ?? zoneStats[0];

  const getCellStyle = (level: 'normal' | 'elevated' | 'critical', isSelected: boolean) => {
    const base =
      level === 'critical'
        ? 'bg-[#FBF0F0] border-[#DDA8A8]'
        : level === 'elevated'
        ? 'bg-[#FDF6EA] border-[#E7C68D]'
        : 'bg-[#F2F7F4] border-[#C1D8C9]';
    const ring = isSelected ? 'ring-2 ring-[#1B1F24] border-[#1B1F24]' : '';
    return `${base} ${ring}`;
  };

  return (
    <div className="space-y-5">
      {/* Controls & Legend */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E4E7EC] bg-white px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-[#5C6470]">Heat Map Layer:</span>
          {(
            [
              { id: 'expirationRisk', label: 'Expiration Risk' },
              { id: 'temperature', label: 'Temperature' },
              { id: 'humidity', label: 'Humidity' },
              { id: 'density', label: 'Inventory Density' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMetric(tab.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                metric === tab.id
                  ? 'bg-[#1B1F24] text-white'
                  : 'border border-[#E4E7EC] bg-[#F9FAFB] text-[#343B46] hover:bg-[#F2F4F7]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4 text-[11px] text-[#5C6470]">
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded border border-[#C1D8C9] bg-[#F2F7F4]" />
            Optimal
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded border border-[#E7C68D] bg-[#FDF6EA]" />
            Elevated
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded border border-[#DDA8A8] bg-[#FBF0F0]" />
            Critical
          </span>
        </div>
      </div>

      {/* Floor Plan Grid + Side Inspector */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Interactive Spatial Grid */}
        <div className="xl:col-span-7 rounded-lg border border-[#E4E7EC] bg-white p-4">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-[#181B20]">
                Facility Floor Plan — {settings.general.facilityCode}
              </h2>
              <p className="text-xs text-[#5C6470]">
                Click any storage zone tile to inspect telemetry, batches, and active alerts
              </p>
            </div>
            <span className="font-mono text-[11px] text-[#8B95A5]">6 ACTIVE ZONES</span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {zoneStats.map((stat) => {
              const isSelected = stat.zone.id === selectedZoneId;
              return (
                <button
                  key={stat.zone.id}
                  type="button"
                  onClick={() => setSelectedZoneId(stat.zone.id)}
                  className={`flex flex-col justify-between rounded-lg border p-3.5 text-left transition-all ${getCellStyle(
                    stat.heatLevel,
                    isSelected
                  )}`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-mono text-[10px] font-semibold text-[#5C6470]">
                          {stat.zone.gridArea}
                        </span>
                        <h3 className="text-sm font-semibold text-[#181B20]">{stat.zone.id}</h3>
                      </div>
                      <StatusBadge label={stat.sensor?.status ?? 'Normal'} />
                    </div>
                    <p className="mt-0.5 text-[11px] text-[#5C6470]">{stat.zone.type} Storage</p>
                  </div>

                  <div className="mt-4 space-y-1.5 border-t border-black/10 pt-2.5 text-xs">
                    <div className="flex items-center justify-between tabular-nums">
                      <span className="text-[#5C6470]">Temp / RH</span>
                      <span className="font-medium text-[#181B20]">
                        {stat.sensor
                          ? `${convertTemp(
                              stat.sensor.temperature,
                              settings.general.temperatureUnit
                            )} · ${stat.sensor.humidity}%`
                          : '—'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between tabular-nums">
                      <span className="text-[#5C6470]">Inventory</span>
                      <span className="font-medium text-[#181B20]">
                        {stat.productCount} items ({stat.densityPct}%)
                      </span>
                    </div>
                    <div className="flex items-center justify-between tabular-nums">
                      <span className="text-[#5C6470]">At-Risk Batches</span>
                      <span
                        className={`font-semibold ${
                          stat.atRiskItems.length > 0 ? 'text-[#A62B2B]' : 'text-[#245C3E]'
                        }`}
                      >
                        {stat.atRiskItems.length}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Zone Inspector */}
        <div className="xl:col-span-5 rounded-lg border border-[#E4E7EC] bg-white p-4 space-y-4">
          <div className="flex items-start justify-between gap-3 border-b border-[#F2F4F7] pb-3">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-medium text-[#245C3E]">
                <MapPin className="h-3.5 w-3.5" />
                {activeZoneDetail.zone.gridArea} · Supervisor {activeZoneDetail.zone.manager}
              </div>
              <h2 className="mt-0.5 text-base font-semibold text-[#181B20]">
                {activeZoneDetail.zone.name}
              </h2>
            </div>
            <StatusBadge label={activeZoneDetail.sensor?.status ?? 'Normal'} />
          </div>

          {/* Environmental Readings */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-md border border-[#E4E7EC] bg-[#F9FAFB] p-2.5">
              <p className="flex items-center gap-1 text-[11px] text-[#5C6470]">
                <Thermometer className="h-3.5 w-3.5" />
                Temperature
              </p>
              <p className="mt-1 text-sm font-semibold text-[#181B20] tabular-nums">
                {activeZoneDetail.sensor
                  ? convertTemp(
                      activeZoneDetail.sensor.temperature,
                      settings.general.temperatureUnit
                    )
                  : '—'}
              </p>
              <p className="text-[10px] text-[#8B95A5]">
                Target: {activeZoneDetail.zone.targetTemp}
              </p>
            </div>

            <div className="rounded-md border border-[#E4E7EC] bg-[#F9FAFB] p-2.5">
              <p className="flex items-center gap-1 text-[11px] text-[#5C6470]">
                <Droplets className="h-3.5 w-3.5" />
                Humidity
              </p>
              <p className="mt-1 text-sm font-semibold text-[#181B20] tabular-nums">
                {activeZoneDetail.sensor?.humidity ?? 0}%
              </p>
              <p className="text-[10px] text-[#8B95A5]">
                Target: {activeZoneDetail.zone.targetHumidity}
              </p>
            </div>

            <div className="rounded-md border border-[#E4E7EC] bg-[#F9FAFB] p-2.5">
              <p className="flex items-center gap-1 text-[11px] text-[#5C6470]">
                <Boxes className="h-3.5 w-3.5" />
                Occupancy
              </p>
              <p className="mt-1 text-sm font-semibold text-[#181B20] tabular-nums">
                {activeZoneDetail.densityPct}%
              </p>
              <p className="text-[10px] text-[#8B95A5]">
                {activeZoneDetail.productCount} tracked records
              </p>
            </div>
          </div>

          {/* Active Alerts in Zone */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#5C6470]">
              Active Zone Alerts ({activeZoneDetail.zoneAlerts.length})
            </h3>
            {activeZoneDetail.zoneAlerts.length === 0 ? (
              <p className="mt-2 rounded border border-[#E4E7EC] bg-[#F9FAFB] px-3 py-2 text-xs text-[#5C6470]">
                No unread alerts in {activeZoneDetail.zone.id}.
              </p>
            ) : (
              <div className="mt-2 space-y-2">
                {activeZoneDetail.zoneAlerts.map((alert) => (
                  <div
                    key={alert.id}
                    className="rounded-md border border-[#EAC6C6] bg-[#FBF0F0] px-3 py-2 text-xs"
                  >
                    <div className="flex items-center gap-1.5 font-semibold text-[#9E2A2A]">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      {alert.title}
                    </div>
                    <p className="mt-0.5 text-[11px] text-[#5C6470]">{alert.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Batches in Selected Zone */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#5C6470]">
              Stored Inventory Condition ({activeZoneDetail.items.length} batches)
            </h3>
            {activeZoneDetail.items.length === 0 ? (
              <p className="mt-2 rounded border border-[#E4E7EC] bg-[#F9FAFB] px-3 py-2 text-xs text-[#5C6470]">
                {activeZoneDetail.zone.id === 'Laboratory Storage'
                  ? `Dedicated QA laboratory facility holding ${labInventory.length} reagents, media, and instruments.`
                  : 'No food batches currently staged in this zone.'}
              </p>
            ) : (
              <div className="mt-2 max-h-56 divide-y divide-[#F2F4F7] overflow-y-auto rounded-md border border-[#E4E7EC]">
                {activeZoneDetail.items.map((item) => {
                  const freshness = computeFreshnessStatus(
                    item.expiryDate,
                    settings.inventoryPreferences
                  );
                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between px-3 py-2 text-xs"
                    >
                      <div>
                        <p className="font-medium text-[#181B20]">{item.productName}</p>
                        <p className="font-mono text-[10px] text-[#5C6470]">
                          {item.batchId} · {item.shelfCode} · Exp {formatDisplayDate(item.expiryDate)}
                        </p>
                      </div>
                      <StatusBadge label={freshness} />
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
