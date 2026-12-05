import React, { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  FreshnessDonutChart,
  type FreshnessSlice,
} from '../../components/charts/FreshnessDonutChart';
import { useFoodGuard } from '../../context/FoodGuardContext';
import {
  ANALYTICS_CONSUMPTION_BY_CATEGORY,
  ANALYTICS_MONTHLY_DATA,
  generateSensorHistory,
} from '../../data/mockData';
import type { FreshnessStatus, WarehouseZoneId } from '../../types';
import { exportToCsv } from '../../utils/csvExport';
import { computeFreshnessStatus, convertTemp } from '../../utils/dateAndFormat';

export const AnalyticsPage: React.FC = () => {
  const { inventory, sensors, settings, pushToast } = useFoodGuard();

  const [dateRange, setDateRange] = useState<'3M' | '6M' | '12M'>('6M');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [zoneFilter, setZoneFilter] = useState<'All' | WarehouseZoneId>('All');

  const filteredInventory = useMemo(() => {
    return inventory.filter((item) => {
      const matchCat = categoryFilter === 'All' || item.category === categoryFilter;
      const matchZone = zoneFilter === 'All' || item.storageLocation === zoneFilter;
      return matchCat && matchZone;
    });
  }, [inventory, categoryFilter, zoneFilter]);

  const freshnessData: FreshnessSlice[] = useMemo(() => {
    const counts: Record<FreshnessStatus, number> = {
      Fresh: 0,
      Good: 0,
      Warning: 0,
      Critical: 0,
      Expired: 0,
    };
    filteredInventory.forEach((item) => {
      counts[computeFreshnessStatus(item.expiryDate, settings.inventoryPreferences)] += 1;
    });
    return (Object.keys(counts) as FreshnessStatus[]).map((name) => ({
      name,
      value: counts[name],
    }));
  }, [filteredInventory, settings.inventoryPreferences]);

  const monthlySeries = useMemo(() => {
    if (dateRange === '3M') return ANALYTICS_MONTHLY_DATA.slice(-3);
    if (dateRange === '12M') {
      return [
        { month: 'Jan', stockUnits: 2150, wasteKg: 102, fifoCompliance: 82, expiredBatches: 8 },
        { month: 'Feb', stockUnits: 2210, wasteKg: 98, fifoCompliance: 84, expiredBatches: 7 },
        { month: 'Mar', stockUnits: 2290, wasteKg: 94, fifoCompliance: 85, expiredBatches: 6 },
        { month: 'Apr', stockUnits: 2340, wasteKg: 90, fifoCompliance: 86, expiredBatches: 6 },
        { month: 'May', stockUnits: 2390, wasteKg: 88, fifoCompliance: 87, expiredBatches: 5 },
        { month: 'Jun', stockUnits: 2430, wasteKg: 85, fifoCompliance: 88, expiredBatches: 5 },
        ...ANALYTICS_MONTHLY_DATA,
      ];
    }
    return ANALYTICS_MONTHLY_DATA;
  }, [dateRange]);

  const consumptionData = useMemo(() => {
    if (categoryFilter === 'All') return ANALYTICS_CONSUMPTION_BY_CATEGORY;
    return ANALYTICS_CONSUMPTION_BY_CATEGORY.filter((c) => c.category === categoryFilter);
  }, [categoryFilter]);

  const sensorHistory = useMemo(
    () =>
      generateSensorHistory(zoneFilter === 'All' ? 'Zone A' : zoneFilter, '7d'),
    [zoneFilter]
  );

  const handleExportReport = () => {
    exportToCsv(
      `foodguard-analytics-${dateRange.toLowerCase()}`,
      ['Month', 'Stock Units', 'Food Waste (kg)', 'FIFO Compliance (%)', 'Expired Batches'],
      monthlySeries.map((m) => [
        m.month,
        m.stockUnits,
        m.wasteKg,
        m.fifoCompliance,
        m.expiredBatches,
      ])
    );
    pushToast({
      type: 'success',
      title: 'Analytics report exported',
      description: `${monthlySeries.length} monthly periods exported to CSV.`,
    });
  };

  return (
    <div className="space-y-5">
      {/* Filter & Export Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E4E7EC] bg-white px-4 py-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-md border border-[#E4E7EC] bg-[#F9FAFB] p-0.5">
            {(['3M', '6M', '12M'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setDateRange(r)}
                className={`rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                  dateRange === r
                    ? 'bg-[#1B1F24] text-white'
                    : 'text-[#5C6470] hover:text-[#181B20]'
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="h-8 rounded-md border border-[#E4E7EC] bg-white px-2.5 text-xs text-[#343B46] focus:border-[#245C3E] focus:outline-none"
          >
            <option value="All">All Categories</option>
            <option value="Dairy">Dairy</option>
            <option value="Produce">Produce</option>
            <option value="Protein">Protein</option>
            <option value="Frozen">Frozen</option>
            <option value="Beverages">Beverages</option>
          </select>

          <select
            value={zoneFilter}
            onChange={(e) => setZoneFilter(e.target.value as 'All' | WarehouseZoneId)}
            className="h-8 rounded-md border border-[#E4E7EC] bg-white px-2.5 text-xs text-[#343B46] focus:border-[#245C3E] focus:outline-none"
          >
            <option value="All">All Warehouse Zones</option>
            <option value="Zone A">Zone A</option>
            <option value="Zone B">Zone B</option>
            <option value="Zone C">Zone C</option>
            <option value="Cold Storage">Cold Storage</option>
            <option value="Dry Storage">Dry Storage</option>
          </select>
        </div>

        <button
          type="button"
          onClick={handleExportReport}
          className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#245C3E] px-3.5 text-xs font-medium text-white hover:bg-[#1D4B32]"
        >
          <Download className="h-3.5 w-3.5" />
          Export Report (CSV)
        </button>
      </div>

      {/* Row 1: Inventory & FIFO Performance + Freshness Distribution */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-lg border border-[#E4E7EC] bg-white p-4">
          <div className="mb-3">
            <h2 className="text-sm font-semibold text-[#181B20]">
              Inventory Volume & FIFO Compliance Trend
            </h2>
            <p className="text-xs text-[#5C6470]">
              Monthly stock throughput paired with FIFO dispatch adherence (%)
            </p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlySeries} margin={{ top: 8, right: 12, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EAECF0" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#5C6470' }} />
                <YAxis yAxisId="left" tick={{ fontSize: 11, fill: '#5C6470' }} />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  domain={[70, 100]}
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
                  dataKey="stockUnits"
                  name="Stock Volume (units)"
                  stroke="#1B1F24"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="fifoCompliance"
                  name="FIFO Compliance (%)"
                  stroke="#245C3E"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-lg border border-[#E4E7EC] bg-white p-4">
          <div className="mb-3">
            <h2 className="text-sm font-semibold text-[#181B20]">
              Filtered Freshness Distribution
            </h2>
            <p className="text-xs text-[#5C6470]">
              Live status across {filteredInventory.length} matching batches
            </p>
          </div>
          <FreshnessDonutChart data={freshnessData} height={225} />
        </div>
      </div>

      {/* Row 2: Food Waste & Expiration Trends + Category Consumption */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-lg border border-[#E4E7EC] bg-white p-4">
          <div className="mb-3">
            <h2 className="text-sm font-semibold text-[#181B20]">
              Food Waste & Product Expiration Trends
            </h2>
            <p className="text-xs text-[#5C6470]">
              Monthly spoilage volume (kg) vs expired batch incidents
            </p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlySeries} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EAECF0" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#5C6470' }} />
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
                <Area
                  type="monotone"
                  dataKey="wasteKg"
                  name="Food Waste (kg)"
                  stroke="#C88228"
                  fill="#FDF6EA"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="expiredBatches"
                  name="Expired Batches"
                  stroke="#C13737"
                  fill="#FBF0F0"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-lg border border-[#E4E7EC] bg-white p-4">
          <div className="mb-3">
            <h2 className="text-sm font-semibold text-[#181B20]">
              Inventory Consumption vs Waste by Category
            </h2>
            <p className="text-xs text-[#5C6470]">
              Dispatched units compared against spoilage losses
            </p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={consumptionData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EAECF0" />
                <XAxis dataKey="category" tick={{ fontSize: 11, fill: '#5C6470' }} />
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
                <Bar dataKey="dispatched" name="Dispatched (kg/L)" fill="#245C3E" radius={[3, 3, 0, 0]} />
                <Bar dataKey="wasted" name="Wasted (kg/L)" fill="#C94A4A" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Row 3: Warehouse Conditions & Sensor History */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-lg border border-[#E4E7EC] bg-white p-4">
          <div className="mb-3">
            <h2 className="text-sm font-semibold text-[#181B20]">
              7-Day Sensor History ({zoneFilter === 'All' ? 'Zone A Baseline' : zoneFilter})
            </h2>
            <p className="text-xs text-[#5C6470]">
              Historical temperature & humidity stability
            </p>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={sensorHistory} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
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
                  dataKey="temperature"
                  name="Temp (°C)"
                  stroke="#245C3E"
                  strokeWidth={2}
                />
                <Line
                  type="monotone"
                  dataKey="humidity"
                  name="Humidity (%)"
                  stroke="#343B46"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-lg border border-[#E4E7EC] bg-white p-4">
          <div className="mb-3">
            <h2 className="text-sm font-semibold text-[#181B20]">
              Current Warehouse Conditions Snapshot
            </h2>
            <p className="text-xs text-[#5C6470]">Live environmental compliance summary</p>
          </div>
          <div className="divide-y divide-[#F2F4F7]">
            {sensors.map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between py-2.5 text-xs"
              >
                <div>
                  <p className="font-medium text-[#181B20]">{s.zoneId}</p>
                  <p className="font-mono text-[11px] text-[#5C6470]">
                    {convertTemp(s.temperature, settings.general.temperatureUnit)} · {s.humidity}% RH ·{' '}
                    {s.co2} ppm
                  </p>
                </div>
                <span
                  className={`rounded px-2 py-0.5 text-[11px] font-medium ${
                    s.status === 'Normal'
                      ? 'bg-[#EDF5F0] text-[#21543A]'
                      : s.status === 'Warning'
                      ? 'bg-[#FDF6EA] text-[#965910]'
                      : 'bg-[#FBF0F0] text-[#9E2A2A]'
                  }`}
                >
                  {s.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
