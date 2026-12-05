import React, { useMemo, useState } from 'react';
import { Clock, ShieldAlert, Thermometer } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useFoodGuard } from '../../context/FoodGuardContext';
import type { RiskLevel } from '../../types';
import {
  computeExpirationRisk,
  computeFreshnessStatus,
  convertTemp,
  formatDisplayDate,
  getDaysRemaining,
} from '../../utils/dateAndFormat';

const RISK_BAR_COLORS: Record<RiskLevel, string> = {
  Low: '#245C3E',
  Medium: '#4F8A6B',
  High: '#C88228',
  Critical: '#C13737',
};

export const ShelfLifePage: React.FC = () => {
  const { inventory, sensors, settings } = useFoodGuard();

  const productNames = useMemo(
    () => Array.from(new Set(inventory.map((i) => i.productName))),
    [inventory]
  );

  const [selectedProduct, setSelectedProduct] = useState<string>(productNames[0] ?? 'Fresh Milk');
  const [riskFilter, setRiskFilter] = useState<string>('All');

  const batchesForProduct = useMemo(
    () => inventory.filter((i) => i.productName === selectedProduct),
    [inventory, selectedProduct]
  );

  const [selectedBatchId, setSelectedBatchId] = useState<string>('');

  const activeBatch = useMemo(() => {
    const found = batchesForProduct.find((b) => b.batchId === selectedBatchId);
    return found ?? batchesForProduct[0] ?? inventory[0];
  }, [batchesForProduct, selectedBatchId, inventory]);

  const predictions = useMemo(() => {
    return inventory
      .map((item) => {
        const zoneSensor = sensors.find((s) => s.zoneId === item.storageLocation);
        const nominalDays = getDaysRemaining(item.expiryDate);
        // Simulate environmental adjustment if zone sensor is Warning or Critical
        const envPenalty =
          zoneSensor?.status === 'Critical' ? -2 : zoneSensor?.status === 'Warning' ? -1 : 0;
        const predictedDays = nominalDays < 0 ? nominalDays : Math.max(0, nominalDays + envPenalty);
        const freshness = computeFreshnessStatus(
          item.expiryDate,
          settings.inventoryPreferences
        );
        const risk = computeExpirationRisk(predictedDays);

        return {
          item,
          zoneSensor,
          nominalDays,
          predictedDays,
          envPenalty,
          freshness,
          risk,
        };
      })
      .sort((a, b) => a.predictedDays - b.predictedDays);
  }, [inventory, sensors, settings.inventoryPreferences]);

  const activePrediction = useMemo(
    () => predictions.find((p) => p.item.id === activeBatch?.id) ?? predictions[0],
    [predictions, activeBatch]
  );

  const chartRemainingData = useMemo(
    () =>
      predictions
        .filter((p) => p.predictedDays <= 45)
        .slice(0, 10)
        .map((p) => ({
          label: `${p.item.productName} (${p.item.batchId.slice(-4)})`,
          days: Math.max(0, p.predictedDays),
          risk: p.risk,
        })),
    [predictions]
  );

  const riskDistribution = useMemo(() => {
    const counts: Record<RiskLevel, number> = { Critical: 0, High: 0, Medium: 0, Low: 0 };
    predictions.forEach((p) => {
      counts[p.risk] += 1;
    });
    return (Object.keys(counts) as RiskLevel[]).map((risk) => ({
      risk,
      count: counts[risk],
    }));
  }, [predictions]);

  const filteredTable = useMemo(() => {
    if (riskFilter === 'All') return predictions;
    return predictions.filter((p) => p.risk === riskFilter);
  }, [predictions, riskFilter]);

  return (
    <div className="space-y-5">
      {/* Top Interactive Selector + Simulation Result */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-5 rounded-lg border border-[#E4E7EC] bg-white p-4 space-y-4">
          <div className="border-b border-[#F2F4F7] pb-3">
            <h2 className="text-sm font-semibold text-[#181B20]">
              Batch Shelf-Life Simulator
            </h2>
            <p className="text-xs text-[#5C6470]">
              Simulated shelf-life projection combining expiry baseline and zone conditions
            </p>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-[#343B46]">Select Product</label>
              <select
                value={selectedProduct}
                onChange={(e) => {
                  setSelectedProduct(e.target.value);
                  setSelectedBatchId('');
                }}
                className="mt-1 h-9 w-full rounded-md border border-[#D0D5DD] bg-white px-3 text-xs text-[#181B20] focus:border-[#245C3E] focus:outline-none"
              >
                {productNames.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#343B46]">Select Batch</label>
              <select
                value={activeBatch?.batchId ?? ''}
                onChange={(e) => setSelectedBatchId(e.target.value)}
                className="mt-1 h-9 w-full rounded-md border border-[#D0D5DD] bg-white px-3 font-mono text-xs text-[#181B20] focus:border-[#245C3E] focus:outline-none"
              >
                {batchesForProduct.map((b) => (
                  <option key={b.id} value={b.batchId}>
                    {b.batchId} · {b.storageLocation} ({b.quantity} {b.unit})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {activePrediction && (
            <div className="rounded-lg border border-[#E4E7EC] bg-[#F9FAFB] p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-wider text-[#5C6470]">
                    Predicted Remaining Shelf Life
                  </p>
                  <p className="mt-1 text-2xl font-semibold text-[#181B20] tabular-nums">
                    {activePrediction.predictedDays < 0
                      ? `Expired (${Math.abs(activePrediction.predictedDays)}d ago)`
                      : `${activePrediction.predictedDays} days`}
                  </p>
                </div>
                <StatusBadge label={activePrediction.risk} />
              </div>

              <div className="grid grid-cols-2 gap-3 border-t border-[#E4E7EC] pt-3 text-xs">
                <div>
                  <span className="text-[#8B95A5]">Label Expiry</span>
                  <p className="font-medium text-[#181B20]">
                    {formatDisplayDate(activePrediction.item.expiryDate)}
                  </p>
                </div>
                <div>
                  <span className="text-[#8B95A5]">Freshness Tier</span>
                  <div className="mt-0.5">
                    <StatusBadge label={activePrediction.freshness} />
                  </div>
                </div>
              </div>

              <div className="rounded border border-[#E4E7EC] bg-white p-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 font-medium text-[#343B46]">
                    <Thermometer className="h-3.5 w-3.5 text-[#245C3E]" />
                    {activePrediction.item.storageLocation} Conditions
                  </span>
                  {activePrediction.zoneSensor && (
                    <StatusBadge label={activePrediction.zoneSensor.status} />
                  )}
                </div>
                {activePrediction.zoneSensor && (
                  <p className="mt-1 font-mono text-[11px] text-[#5C6470]">
                    {convertTemp(
                      activePrediction.zoneSensor.temperature,
                      settings.general.temperatureUnit
                    )}{' '}
                    · {activePrediction.zoneSensor.humidity}% RH ·{' '}
                    {activePrediction.zoneSensor.co2} ppm CO2
                  </p>
                )}
                {activePrediction.envPenalty < 0 && (
                  <p className="mt-1 text-[11px] text-[#9A5B13]">
                    Simulated thermal/humidity drift reduced effective window by{' '}
                    {Math.abs(activePrediction.envPenalty)} day(s).
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Visualizations */}
        <div className="lg:col-span-7 grid grid-cols-1 gap-5">
          <div className="rounded-lg border border-[#E4E7EC] bg-white p-4">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-[#181B20]">
                  Remaining Shelf Life by Batch (Next 45 Days)
                </h2>
                <p className="text-xs text-[#5C6470]">
                  Simulated days remaining color-coded by risk classification
                </p>
              </div>
              <Clock className="h-4 w-4 text-[#5C6470]" />
            </div>

            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartRemainingData}
                  margin={{ top: 8, right: 12, left: -12, bottom: 20 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#EAECF0" />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 10, fill: '#5C6470' }}
                    angle={-15}
                    textAnchor="end"
                    interval={0}
                  />
                  <YAxis tick={{ fontSize: 11, fill: '#5C6470' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderColor: '#E4E7EC',
                      borderRadius: '6px',
                      fontSize: '12px',
                    }}
                    formatter={(value) => [`${value} days`, 'Projected Remaining']}
                  />
                  <Bar dataKey="days" radius={[4, 4, 0, 0]}>
                    {chartRemainingData.map((entry, idx) => (
                      <Cell key={idx} fill={RISK_BAR_COLORS[entry.risk]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-lg border border-[#E4E7EC] bg-white p-4">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-[#181B20]">
                  Risk Distribution & Expiration Timeline
                </h2>
                <p className="text-xs text-[#5C6470]">
                  Aggregate batch risk across facility
                </p>
              </div>
              <ShieldAlert className="h-4 w-4 text-[#9A5B13]" />
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {riskDistribution.map((item) => (
                <div
                  key={item.risk}
                  className="rounded-md border border-[#E4E7EC] bg-[#F9FAFB] p-3"
                >
                  <StatusBadge label={item.risk} />
                  <p className="mt-2 text-xl font-semibold text-[#181B20] tabular-nums">
                    {item.count}
                  </p>
                  <p className="text-[11px] text-[#5C6470]">batches</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Prediction Table */}
      <div className="rounded-lg border border-[#E4E7EC] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E7EC] px-4 py-3.5">
          <div>
            <h2 className="text-sm font-semibold text-[#181B20]">
              Batch Expiration Forecast Registry
            </h2>
            <p className="text-xs text-[#5C6470]">
              Ordered by shortest projected remaining shelf life
            </p>
          </div>
          <select
            value={riskFilter}
            onChange={(e) => setRiskFilter(e.target.value)}
            className="h-8 rounded-md border border-[#E4E7EC] bg-white px-2.5 text-xs text-[#343B46] focus:border-[#245C3E] focus:outline-none"
          >
            <option value="All">All Risk Levels</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E4E7EC] bg-[#F9FAFB] text-[11px] font-semibold uppercase tracking-wider text-[#5C6470]">
              <tr>
                <th className="px-4 py-2.5">Product</th>
                <th className="px-3 py-2.5">Batch ID</th>
                <th className="px-3 py-2.5">Zone</th>
                <th className="px-3 py-2.5">Expiry Date</th>
                <th className="px-3 py-2.5">Predicted Remaining</th>
                <th className="px-3 py-2.5">Freshness</th>
                <th className="px-4 py-2.5">Risk Tier</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2F4F7]">
              {filteredTable.map((row) => (
                <tr key={row.item.id} className="hover:bg-[#F9FAFB]">
                  <td className="px-4 py-2.5 font-medium text-[#181B20]">
                    {row.item.productName}
                  </td>
                  <td className="px-3 py-2.5 font-mono text-[11px] text-[#343B46]">
                    {row.item.batchId}
                  </td>
                  <td className="px-3 py-2.5 text-[#5C6470]">{row.item.storageLocation}</td>
                  <td className="px-3 py-2.5 tabular-nums text-[#343B46]">
                    {formatDisplayDate(row.item.expiryDate)}
                  </td>
                  <td className="px-3 py-2.5 font-semibold tabular-nums text-[#181B20]">
                    {row.predictedDays < 0
                      ? `Expired (${Math.abs(row.predictedDays)}d)`
                      : `${row.predictedDays} days`}
                  </td>
                  <td className="px-3 py-2.5">
                    <StatusBadge label={row.freshness} />
                  </td>
                  <td className="px-4 py-2.5">
                    <StatusBadge label={row.risk} />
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
