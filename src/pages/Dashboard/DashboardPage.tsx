import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowDownUp,
  ArrowRight,
  Boxes,
  CheckCircle2,
  Clock,
  Eye,
  PackageX,
  RefreshCw,
  Search,
  Thermometer,
  TrendingDown,
} from 'lucide-react';
import { FreshnessDonutChart, type FreshnessSlice } from '../../components/charts/FreshnessDonutChart';
import { KpiCard } from '../../components/common/KpiCard';
import { Pagination } from '../../components/common/Pagination';
import { StatusBadge } from '../../components/common/StatusBadge';
import { InventoryDetailsModal } from '../../components/modals/InventoryDetailsModal';
import { InventoryFormModal } from '../../components/modals/InventoryFormModal';
import { useFoodGuard } from '../../context/FoodGuardContext';
import type { FreshnessStatus, InventoryItem } from '../../types';
import {
  computeExpirationRisk,
  computeFreshnessStatus,
  computeStockStatus,
  convertTemp,
  formatDisplayDate,
  formatRelativeTime,
  getDaysRemaining,
} from '../../utils/dateAndFormat';

type SortKey = 'productName' | 'category' | 'quantity' | 'expiryDate' | 'storageLocation';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    inventory,
    sensors,
    zones,
    notifications,
    settings,
    updateInventoryItem,
    deleteInventoryItem,
    markNotificationRead,
    refreshSensors,
  } = useFoodGuard();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [freshnessFilter, setFreshnessFilter] = useState<string>('All');
  const [sortKey, setSortKey] = useState<SortKey>('expiryDate');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(1);
  const pageSize = 6;

  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);

  const prefs = settings.inventoryPreferences;

  const kpis = useMemo(() => {
    let freshCount = 0;
    let expiringSoonCount = 0;
    let expiredCount = 0;
    let lowStockCount = 0;
    let shelfSum = 0;
    let activeCount = 0;

    inventory.forEach((item) => {
      const f = computeFreshnessStatus(item.expiryDate, prefs);
      const s = computeStockStatus(item.quantity, item.minThreshold, prefs);
      const days = getDaysRemaining(item.expiryDate);

      if (f === 'Fresh' || f === 'Good') freshCount += 1;
      if (f === 'Warning' || f === 'Critical') expiringSoonCount += 1;
      if (f === 'Expired') expiredCount += 1;
      if (s === 'Low' || s === 'Very Low' || s === 'Out of Stock') lowStockCount += 1;
      if (days >= 0) {
        shelfSum += days;
        activeCount += 1;
      }
    });

    const avgShelfLife = activeCount > 0 ? Math.round(shelfSum / activeCount) : 0;

    return {
      totalItems: inventory.length,
      freshCount,
      expiringSoonCount,
      expiredCount,
      lowStockCount,
      avgShelfLife,
    };
  }, [inventory, prefs]);

  const freshnessDistribution: FreshnessSlice[] = useMemo(() => {
    const counts: Record<FreshnessStatus, number> = {
      Fresh: 0,
      Good: 0,
      Warning: 0,
      Critical: 0,
      Expired: 0,
    };
    inventory.forEach((item) => {
      counts[computeFreshnessStatus(item.expiryDate, prefs)] += 1;
    });
    return (Object.keys(counts) as FreshnessStatus[]).map((name) => ({
      name,
      value: counts[name],
    }));
  }, [inventory, prefs]);

  const approachingExpiration = useMemo(() => {
    return [...inventory]
      .map((item) => ({
        item,
        days: getDaysRemaining(item.expiryDate),
      }))
      .filter(({ days }) => days <= 10)
      .sort((a, b) => a.days - b.days)
      .slice(0, 5);
  }, [inventory]);

  const filteredInventory = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = inventory.filter((item) => {
      const f = computeFreshnessStatus(item.expiryDate, prefs);
      const matchesSearch =
        !q ||
        item.productName.toLowerCase().includes(q) ||
        item.batchId.toLowerCase().includes(q) ||
        item.storageLocation.toLowerCase().includes(q);
      const matchesCategory = categoryFilter === 'All' || item.category === categoryFilter;
      const matchesFreshness = freshnessFilter === 'All' || f === freshnessFilter;
      return matchesSearch && matchesCategory && matchesFreshness;
    });

    list.sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'quantity') {
        cmp = a.quantity - b.quantity;
      } else {
        cmp = String(a[sortKey]).localeCompare(String(b[sortKey]));
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });

    return list;
  }, [inventory, search, categoryFilter, freshnessFilter, sortKey, sortDir, prefs]);

  const pagedInventory = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredInventory.slice(start, start + pageSize);
  }, [filteredInventory, page]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
    setPage(1);
  };

  return (
    <div className="space-y-5">
      {/* KPI Grid */}
      <section aria-label="Key Performance Indicators" className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <KpiCard
          title="Total Inventory"
          value={kpis.totalItems}
          subtitle="Active tracked batches"
          icon={Boxes}
          tone="neutral"
          onClick={() => navigate('/inventory')}
        />
        <KpiCard
          title="Fresh Products"
          value={kpis.freshCount}
          subtitle="Fresh & Good condition"
          icon={CheckCircle2}
          tone="success"
          onClick={() => navigate('/inventory')}
        />
        <KpiCard
          title="Expiring Soon"
          value={kpis.expiringSoonCount}
          subtitle={`Within ${prefs.expiringSoonDays} days`}
          icon={AlertTriangle}
          tone="warning"
          onClick={() => navigate('/fifo')}
        />
        <KpiCard
          title="Expired Products"
          value={kpis.expiredCount}
          subtitle="Requires quarantine"
          icon={PackageX}
          tone="critical"
          onClick={() => navigate('/fifo')}
        />
        <KpiCard
          title="Low Stock Items"
          value={kpis.lowStockCount}
          subtitle="Below min threshold"
          icon={TrendingDown}
          tone="warning"
          onClick={() => navigate('/inventory')}
        />
        <KpiCard
          title="Avg Shelf Life"
          value={`${kpis.avgShelfLife}d`}
          subtitle="Remaining active stock"
          icon={Clock}
          tone="success"
          onClick={() => navigate('/shelf-life')}
        />
      </section>

      {/* Main Middle Row: Inventory Table + Freshness Donut */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        {/* Inventory Overview Table */}
        <div className="xl:col-span-2 rounded-lg border border-[#E4E7EC] bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E7EC] px-4 py-3.5">
            <div>
              <h2 className="text-sm font-semibold text-[#181B20]">Inventory Overview</h2>
              <p className="text-xs text-[#5C6470]">
                Live cold-chain stock across warehouse bays
              </p>
            </div>
            <Link
              to="/inventory"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#245C3E] hover:underline"
            >
              Manage all
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 border-b border-[#F2F4F7] px-4 py-2.5">
            <div className="relative flex-1 min-w-[180px]">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8B95A5]" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Filter product, batch, zone..."
                className="h-8 w-full rounded-md border border-[#E4E7EC] bg-[#F9FAFB] pl-8 pr-2.5 text-xs text-[#181B20] focus:border-[#245C3E] focus:bg-white focus:outline-none"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setPage(1);
              }}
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
              value={freshnessFilter}
              onChange={(e) => {
                setFreshnessFilter(e.target.value);
                setPage(1);
              }}
              className="h-8 rounded-md border border-[#E4E7EC] bg-white px-2.5 text-xs text-[#343B46] focus:border-[#245C3E] focus:outline-none"
            >
              <option value="All">All Freshness</option>
              <option value="Fresh">Fresh</option>
              <option value="Good">Good</option>
              <option value="Warning">Warning</option>
              <option value="Critical">Critical</option>
              <option value="Expired">Expired</option>
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E4E7EC] bg-[#F9FAFB] text-[11px] font-semibold uppercase tracking-wider text-[#5C6470]">
                <tr>
                  <th className="px-4 py-2.5">
                    <button
                      type="button"
                      onClick={() => toggleSort('productName')}
                      className="inline-flex items-center gap-1 hover:text-[#181B20]"
                    >
                      Product <ArrowDownUp className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-3 py-2.5">Category</th>
                  <th className="px-3 py-2.5">Batch ID</th>
                  <th className="px-3 py-2.5">
                    <button
                      type="button"
                      onClick={() => toggleSort('quantity')}
                      className="inline-flex items-center gap-1 hover:text-[#181B20]"
                    >
                      Qty <ArrowDownUp className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-3 py-2.5">Location</th>
                  <th className="px-3 py-2.5">
                    <button
                      type="button"
                      onClick={() => toggleSort('expiryDate')}
                      className="inline-flex items-center gap-1 hover:text-[#181B20]"
                    >
                      Expiry <ArrowDownUp className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="px-3 py-2.5">Freshness</th>
                  <th className="px-4 py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2F4F7]">
                {pagedInventory.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-xs text-[#5C6470]">
                      No inventory records match the current filters.
                    </td>
                  </tr>
                ) : (
                  pagedInventory.map((item) => {
                    const freshness = computeFreshnessStatus(item.expiryDate, prefs);
                    return (
                      <tr key={item.id} className="hover:bg-[#F9FAFB]">
                        <td className="px-4 py-2.5 font-medium text-[#181B20]">
                          {item.productName}
                        </td>
                        <td className="px-3 py-2.5 text-[#5C6470]">{item.category}</td>
                        <td className="px-3 py-2.5 font-mono text-[11px] text-[#343B46]">
                          {item.batchId}
                        </td>
                        <td className="px-3 py-2.5 tabular-nums text-[#181B20]">
                          {item.quantity} {item.unit}
                        </td>
                        <td className="px-3 py-2.5 text-[#5C6470]">{item.storageLocation}</td>
                        <td className="px-3 py-2.5 tabular-nums text-[#343B46]">
                          {formatDisplayDate(item.expiryDate)}
                        </td>
                        <td className="px-3 py-2.5">
                          <StatusBadge label={freshness} />
                        </td>
                        <td className="px-4 py-2.5 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedItem(item)}
                            className="inline-flex items-center gap-1 rounded border border-[#E4E7EC] bg-white px-2 py-1 text-[11px] font-medium text-[#343B46] hover:bg-[#F2F4F7]"
                          >
                            <Eye className="h-3 w-3" />
                            Details
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <Pagination
            currentPage={page}
            totalItems={filteredInventory.length}
            pageSize={pageSize}
            onPageChange={setPage}
          />
        </div>

        {/* Right Column: Freshness Distribution + Shelf Life Watchlist */}
        <div className="flex flex-col gap-5">
          <div className="rounded-lg border border-[#E4E7EC] bg-white p-4">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-[#181B20]">Freshness Distribution</h2>
                <p className="text-xs text-[#5C6470]">Batch breakdown by condition tier</p>
              </div>
              <Link
                to="/analytics"
                className="text-xs font-medium text-[#245C3E] hover:underline"
              >
                Analytics
              </Link>
            </div>
            <FreshnessDonutChart data={freshnessDistribution} height={195} />
          </div>

          <div className="flex-1 rounded-lg border border-[#E4E7EC] bg-white">
            <div className="flex items-center justify-between border-b border-[#E4E7EC] px-4 py-3">
              <div>
                <h2 className="text-sm font-semibold text-[#181B20]">Shelf Life Overview</h2>
                <p className="text-xs text-[#5C6470]">Batches approaching expiration</p>
              </div>
              <Link
                to="/shelf-life"
                className="text-xs font-medium text-[#245C3E] hover:underline"
              >
                Forecast
              </Link>
            </div>
            <div className="divide-y divide-[#F2F4F7]">
              {approachingExpiration.map(({ item, days }) => {
                const risk = computeExpirationRisk(days);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedItem(item)}
                    className="flex w-full items-center justify-between gap-2 px-4 py-2.5 text-left hover:bg-[#F9FAFB]"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-[#181B20]">
                        {item.productName}
                      </p>
                      <p className="truncate text-[11px] text-[#5C6470]">
                        <span className="font-mono">{item.batchId}</span> ·{' '}
                        {formatDisplayDate(item.expiryDate)}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span
                        className={`text-xs font-semibold tabular-nums ${
                          days < 0
                            ? 'text-[#A62B2B]'
                            : days <= 2
                            ? 'text-[#9A5B13]'
                            : 'text-[#343B46]'
                        }`}
                      >
                        {days < 0 ? `${Math.abs(days)}d past` : `${days}d left`}
                      </span>
                      <StatusBadge label={risk} withDot={false} />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Row: Sensor Overview + Recent Alerts + Warehouse Status */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Sensor Overview */}
        <div className="rounded-lg border border-[#E4E7EC] bg-white">
          <div className="flex items-center justify-between border-b border-[#E4E7EC] px-4 py-3">
            <div>
              <h2 className="text-sm font-semibold text-[#181B20]">Sensor Overview</h2>
              <p className="text-xs text-[#5C6470]">Temp, Humidity & CO2 telemetry</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={refreshSensors}
                className="rounded border border-[#E4E7EC] p-1 text-[#5C6470] hover:bg-[#F7F8F9] hover:text-[#181B20]"
                title="Refresh telemetry"
                aria-label="Refresh telemetry"
              >
                <RefreshCw className="h-3.5 w-3.5" />
              </button>
              <Link
                to="/sensors"
                className="text-xs font-medium text-[#245C3E] hover:underline"
              >
                Details
              </Link>
            </div>
          </div>
          <div className="divide-y divide-[#F2F4F7]">
            {sensors.map((sensor) => (
              <div key={sensor.id} className="flex items-center justify-between px-4 py-2.5 text-xs">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <Thermometer className="h-3.5 w-3.5 text-[#5C6470]" />
                    <span className="font-medium text-[#181B20]">{sensor.zoneId}</span>
                  </div>
                  <p className="mt-0.5 font-mono text-[11px] text-[#5C6470] tabular-nums">
                    {convertTemp(sensor.temperature, settings.general.temperatureUnit)} ·{' '}
                    {sensor.humidity}% RH · {sensor.co2} ppm
                  </p>
                </div>
                <StatusBadge label={sensor.status} />
              </div>
            ))}
          </div>
        </div>

        {/* Recent Alerts */}
        <div className="rounded-lg border border-[#E4E7EC] bg-white">
          <div className="flex items-center justify-between border-b border-[#E4E7EC] px-4 py-3">
            <div>
              <h2 className="text-sm font-semibold text-[#181B20]">Recent Alerts</h2>
              <p className="text-xs text-[#5C6470]">Operational & safety events</p>
            </div>
            <Link
              to="/notifications"
              className="text-xs font-medium text-[#245C3E] hover:underline"
            >
              Alert Center
            </Link>
          </div>
          <div className="divide-y divide-[#F2F4F7]">
            {notifications.slice(0, 5).map((alert) => (
              <div
                key={alert.id}
                className={`px-4 py-2.5 ${!alert.read ? 'bg-[#FAFCFB]' : ''}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <AlertCircle
                      className={`h-3.5 w-3.5 shrink-0 ${
                        alert.priority === 'Critical'
                          ? 'text-[#A62B2B]'
                          : alert.priority === 'High'
                          ? 'text-[#9A5B13]'
                          : 'text-[#245C3E]'
                      }`}
                    />
                    <span className="text-[11px] font-medium text-[#5C6470]">
                      {alert.category}
                    </span>
                  </div>
                  <span className="text-[10px] text-[#8B95A5]">
                    {formatRelativeTime(alert.timestamp)}
                  </span>
                </div>
                <p className="mt-1 text-xs font-medium text-[#181B20] line-clamp-1">
                  {alert.title}
                </p>
                <div className="mt-1 flex items-center justify-between">
                  <StatusBadge label={alert.priority} withDot={false} />
                  {!alert.read && (
                    <button
                      type="button"
                      onClick={() => markNotificationRead(alert.id, true)}
                      className="text-[11px] font-medium text-[#245C3E] hover:underline"
                    >
                      Mark read
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Warehouse Status */}
        <div className="rounded-lg border border-[#E4E7EC] bg-white">
          <div className="flex items-center justify-between border-b border-[#E4E7EC] px-4 py-3">
            <div>
              <h2 className="text-sm font-semibold text-[#181B20]">Warehouse Status</h2>
              <p className="text-xs text-[#5C6470]">Zone capacity & operational health</p>
            </div>
            <Link
              to="/warehouse-heatmap"
              className="text-xs font-medium text-[#245C3E] hover:underline"
            >
              Heat Map
            </Link>
          </div>
          <div className="divide-y divide-[#F2F4F7]">
            {zones.map((zone) => {
              const zoneSensor = sensors.find((s) => s.zoneId === zone.id);
              const zoneItems = inventory.filter((i) => i.storageLocation === zone.id);
              const totalUnits = zoneItems.reduce((sum, i) => sum + i.quantity, 0);
              const occupancyPct = Math.min(
                100,
                Math.round((totalUnits / zone.capacityUnits) * 100)
              );

              return (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => navigate('/warehouse-heatmap')}
                  className="block w-full px-4 py-2.5 text-left hover:bg-[#F9FAFB]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <Activity className="h-3.5 w-3.5 text-[#5C6470]" />
                      <span className="text-xs font-medium text-[#181B20]">{zone.id}</span>
                      <span className="text-[11px] text-[#8B95A5]">({zone.type})</span>
                    </div>
                    <StatusBadge label={zoneSensor?.status ?? 'Normal'} />
                  </div>
                  <div className="mt-1.5 flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#EAECF0]">
                      <div
                        className="h-full rounded-full bg-[#245C3E]"
                        style={{ width: `${occupancyPct}%` }}
                      />
                    </div>
                    <span className="w-20 text-right text-[11px] text-[#5C6470] tabular-nums">
                      {zoneItems.length} batches · {occupancyPct}%
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <InventoryDetailsModal
        item={selectedItem}
        onClose={() => setSelectedItem(null)}
        onEdit={(item) => setEditingItem(item)}
        onDelete={deleteInventoryItem}
      />

      <InventoryFormModal
        open={Boolean(editingItem)}
        onClose={() => setEditingItem(null)}
        initialItem={editingItem}
        onSave={(data, existingId) => {
          if (existingId) {
            updateInventoryItem({ ...data, id: existingId });
          }
        }}
      />
    </div>
  );
};
