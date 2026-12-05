import React, { useMemo, useState } from 'react';
import {
  Activity,
  BatteryCharging,
  Droplets,
  RefreshCw,
  Thermometer,
  Wind,
} from 'lucide-react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useFoodGuard } from '../../context/FoodGuardContext';
import { generateSensorHistory } from '../../data/mockData';
import type { WarehouseZoneId } from '../../types';
import { convertTemp, formatRelativeTime } from '../../utils/dateAndFormat';

export const SensorMonitoringPage: React.FC = () => {
  const { sensors, settings, refreshSensors } = useFoodGuard();

  const [selectedZone, setSelectedZone] = useState<'All' | WarehouseZoneId>('All');
  const [timeRange, setTimeRange] = useState<'24h' | '7d' | '30d'>('24h');
  const [activeChartZone, setActiveChartZone] = useState<WarehouseZoneId>('Zone A');

  const filteredSensors = useMemo(() => {
    if (selectedZone === 'All') return sensors;
    return sensors.filter((s) => s.zoneId === selectedZone);
  }, [sensors, selectedZone]);

  const effectiveChartZone: WarehouseZoneId =
    selectedZone === 'All' ? activeChartZone : selectedZone;

  const historyData = useMemo(
    () => generateSensorHistory(effectiveChartZone, timeRange),
    [effectiveChartZone, timeRange]
  );

  const activeSensor = useMemo(
    () => sensors.find((s) => s.zoneId === effectiveChartZone) ?? sensors[0],
    [sensors, effectiveChartZone]
  );

  const healthCounts = useMemo(() => {
    return {
      normal: sensors.filter((s) => s.status === 'Normal').length,
      warning: sensors.filter((s) => s.status === 'Warning').length,
      critical: sensors.filter((s) => s.status === 'Critical' || s.status === 'Offline').length,
    };
  }, [sensors]);

  return (
    <div className="space-y-5">
      {/* Controls & Health Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E4E7EC] bg-white px-4 py-3">
        <div className="flex flex-wrap items-center gap-4 text-xs">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#2E6F4E]" />
            <span className="text-[#5C6470]">
              Normal: <strong className="text-[#181B20]">{healthCounts.normal}</strong>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#C47619]" />
            <span className="text-[#5C6470]">
              Warning: <strong className="text-[#181B20]">{healthCounts.warning}</strong>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#C13737]" />
            <span className="text-[#5C6470]">
              Critical / Offline: <strong className="text-[#181B20]">{healthCounts.critical}</strong>
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedZone}
            onChange={(e) => {
              const val = e.target.value as 'All' | WarehouseZoneId;
              setSelectedZone(val);
              if (val !== 'All') setActiveChartZone(val);
            }}
            className="h-8 rounded-md border border-[#E4E7EC] bg-white px-2.5 text-xs text-[#343B46] focus:border-[#245C3E] focus:outline-none"
          >
            <option value="All">All Warehouse Zones</option>
            {sensors.map((s) => (
              <option key={s.id} value={s.zoneId}>
                {s.zoneId}
              </option>
            ))}
          </select>

          <div className="inline-flex rounded-md border border-[#E4E7EC] bg-[#F9FAFB] p-0.5">
            {(['24h', '7d', '30d'] as const).map((range) => (
              <button
                key={range}
                type="button"
                onClick={() => setTimeRange(range)}
                className={`rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                  timeRange === range
                    ? 'bg-[#1B1F24] text-white'
                    : 'text-[#5C6470] hover:text-[#181B20]'
                }`}
              >
                {range}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={refreshSensors}
            className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#245C3E] px-3 text-xs font-medium text-white hover:bg-[#1D4B32]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Poll Sensors
          </button>
        </div>
      </div>

      {/* Live Zone Sensor Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filteredSensors.map((sensor) => {
          const isChartTarget = sensor.zoneId === effectiveChartZone;
          return (
            <div
              key={sensor.id}
              onClick={() => setActiveChartZone(sensor.zoneId)}
              className={`cursor-pointer rounded-lg border bg-white p-4 transition-colors ${
                isChartTarget
                  ? 'border-[#245C3E] ring-1 ring-[#245C3E]/20'
                  : 'border-[#E4E7EC] hover:border-[#C8CFD9]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold text-[#181B20]">{sensor.zoneId}</h3>
                    <span className="font-mono text-[11px] text-[#8B95A5]">
                      {sensor.sensorCode}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-[#5C6470]">
                    Updated {formatRelativeTime(sensor.lastUpdated)}
                  </p>
                </div>
                <StatusBadge label={sensor.status} />
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2.5">
                <div className="rounded-md border border-[#F2F4F7] bg-[#F9FAFB] p-2.5">
                  <div className="flex items-center gap-1 text-[11px] text-[#5C6470]">
                    <Thermometer className="h-3.5 w-3.5" />
                    Temp
                  </div>
                  <p className="mt-1 text-sm font-semibold text-[#181B20] tabular-nums">
                    {convertTemp(sensor.temperature, settings.general.temperatureUnit)}
                  </p>
                  <p className="mt-0.5 text-[10px] text-[#8B95A5] tabular-nums">
                    {sensor.targetTempMin}°..{sensor.targetTempMax}°C
                  </p>
                </div>

                <div className="rounded-md border border-[#F2F4F7] bg-[#F9FAFB] p-2.5">
                  <div className="flex items-center gap-1 text-[11px] text-[#5C6470]">
                    <Droplets className="h-3.5 w-3.5" />
                    Humidity
                  </div>
                  <p className="mt-1 text-sm font-semibold text-[#181B20] tabular-nums">
                    {sensor.humidity}%
                  </p>
                  <p className="mt-0.5 text-[10px] text-[#8B95A5] tabular-nums">
                    {sensor.targetHumidityMin}–{sensor.targetHumidityMax}%
                  </p>
                </div>

                <div className="rounded-md border border-[#F2F4F7] bg-[#F9FAFB] p-2.5">
                  <div className="flex items-center gap-1 text-[11px] text-[#5C6470]">
                    <Wind className="h-3.5 w-3.5" />
                    CO2
                  </div>
                  <p className="mt-1 text-sm font-semibold text-[#181B20] tabular-nums">
                    {sensor.co2} ppm
                  </p>
                  <p className="mt-0.5 text-[10px] text-[#8B95A5] tabular-nums">
                    Max {sensor.targetCo2Max}
                  </p>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-[#F2F4F7] pt-2.5 text-[11px] text-[#5C6470]">
                <span className="flex items-center gap-1 tabular-nums">
                  <BatteryCharging className="h-3.5 w-3.5 text-[#245C3E]" />
                  Battery {sensor.batteryPct}%
                </span>
                <span className="font-medium text-[#245C3E]">
                  {isChartTarget ? 'Showing History' : 'Click to inspect trend'}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Historical Line Charts */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-lg border border-[#E4E7EC] bg-white p-4">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-[#181B20]">
                Temperature & Humidity Trend — {effectiveChartZone}
              </h2>
              <p className="text-xs text-[#5C6470]">
                Simulated {timeRange} environmental telemetry · Warning temp threshold:{' '}
                {activeSensor.targetTempMax}°C
              </p>
            </div>
            <Activity className="h-4 w-4 text-[#245C3E]" />
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={historyData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EAECF0" />
                <XAxis dataKey="time" tick={{ fontSize: 11, fill: '#5C6470' }} />
                <YAxis yAxisId="left" tick={{ fontSize: 11, fill: '#5C6470' }} />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  tick={{ fontSize: 11, fill: '#5C6470' }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E4E7EC',
                    borderRadius: '6px',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="temperature"
                  name="Temp (°C)"
                  stroke="#245C3E"
                  strokeWidth={2}
                  dot={{ r: 2.5 }}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="humidity"
                  name="Humidity (%)"
                  stroke="#C88228"
                  strokeWidth={2}
                  dot={{ r: 2.5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-lg border border-[#E4E7EC] bg-white p-4">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-[#181B20]">
                CO2 Concentration — {effectiveChartZone}
              </h2>
              <p className="text-xs text-[#5C6470]">
                Warning: {settings.sensorThresholds.co2WarningPpm} ppm · Critical:{' '}
                {settings.sensorThresholds.co2CriticalPpm} ppm
              </p>
            </div>
            <Wind className="h-4 w-4 text-[#5C6470]" />
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={historyData} margin={{ top: 8, right: 12, left: -8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EAECF0" />
                <XAxis dataKey="time" tick={{ fontSize: 11, fill: '#5C6470' }} />
                <YAxis tick={{ fontSize: 11, fill: '#5C6470' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E4E7EC',
                    borderRadius: '6px',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line
                  type="monotone"
                  dataKey="co2"
                  name="CO2 (ppm)"
                  stroke="#343B46"
                  strokeWidth={2}
                  dot={{ r: 2.5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Sensor Threshold Reference Table */}
      <div className="rounded-lg border border-[#E4E7EC] bg-white">
        <div className="border-b border-[#E4E7EC] px-4 py-3">
          <h2 className="text-sm font-semibold text-[#181B20]">
            Sensor Health & Threshold Matrix
          </h2>
          <p className="text-xs text-[#5C6470]">
            Active thresholds applied from System Settings
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E4E7EC] bg-[#F9FAFB] text-[11px] font-semibold uppercase tracking-wider text-[#5C6470]">
              <tr>
                <th className="px-4 py-2.5">Sensor ID</th>
                <th className="px-3 py-2.5">Zone</th>
                <th className="px-3 py-2.5">Current Temp</th>
                <th className="px-3 py-2.5">Humidity</th>
                <th className="px-3 py-2.5">CO2</th>
                <th className="px-3 py-2.5">Normal Temp Range</th>
                <th className="px-3 py-2.5">Battery</th>
                <th className="px-4 py-2.5">Health</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2F4F7]">
              {sensors.map((s) => (
                <tr key={s.id} className="hover:bg-[#F9FAFB]">
                  <td className="px-4 py-2.5 font-mono text-[11px] text-[#181B20]">
                    {s.sensorCode}
                  </td>
                  <td className="px-3 py-2.5 font-medium text-[#181B20]">{s.zoneId}</td>
                  <td className="px-3 py-2.5 tabular-nums text-[#181B20]">
                    {convertTemp(s.temperature, settings.general.temperatureUnit)}
                  </td>
                  <td className="px-3 py-2.5 tabular-nums text-[#343B46]">{s.humidity}%</td>
                  <td className="px-3 py-2.5 tabular-nums text-[#343B46]">{s.co2} ppm</td>
                  <td className="px-3 py-2.5 tabular-nums text-[#5C6470]">
                    {s.targetTempMin}°C – {s.targetTempMax}°C
                  </td>
                  <td className="px-3 py-2.5 tabular-nums text-[#343B46]">{s.batteryPct}%</td>
                  <td className="px-4 py-2.5">
                    <StatusBadge label={s.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
