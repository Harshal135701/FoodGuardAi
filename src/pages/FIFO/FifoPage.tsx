import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpDown,
  CheckCircle2,
  Eye,
  Search,
  ShieldAlert,
} from 'lucide-react';
import { Modal } from '../../components/common/Modal';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useFoodGuard } from '../../context/FoodGuardContext';
import type { FIFORecommendation } from '../../types';
import { formatDisplayDate } from '../../utils/dateAndFormat';

export const FifoPage: React.FC = () => {
  const { fifoRecommendations, updateFifoStatus } = useFoodGuard();

  const [search, setSearch] = useState('');
  const [tierFilter, setTierFilter] = useState<string>('All');
  const [zoneFilter, setZoneFilter] = useState<string>('All');
  const [selectedRec, setSelectedRec] = useState<FIFORecommendation | null>(null);

  const summary = useMemo(() => {
    return {
      urgent: fifoRecommendations.filter((r) => r.priorityTier === 'Urgent').length,
      high: fifoRecommendations.filter((r) => r.priorityTier === 'High').length,
      hold: fifoRecommendations.filter((r) => r.priorityTier === 'Hold').length,
      dispatched: fifoRecommendations.filter((r) => r.dispatchStatus === 'Dispatched').length,
    };
  }, [fifoRecommendations]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return fifoRecommendations.filter((rec) => {
      const matchQuery =
        !q ||
        rec.productName.toLowerCase().includes(q) ||
        rec.batchId.toLowerCase().includes(q) ||
        rec.storageLocation.toLowerCase().includes(q);
      const matchTier = tierFilter === 'All' || rec.priorityTier === tierFilter;
      const matchZone = zoneFilter === 'All' || rec.storageLocation === zoneFilter;
      return matchQuery && matchTier && matchZone;
    });
  }, [fifoRecommendations, search, tierFilter, zoneFilter]);

  return (
    <div className="space-y-5">
      {/* Top KPI Cards */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <div className="rounded-lg border border-[#E4E7EC] bg-white px-4 py-3.5">
          <p className="text-[11px] font-medium uppercase tracking-wider text-[#5C6470]">
            Urgent Dispatch Queue
          </p>
          <p className="mt-1 text-xl font-semibold text-[#A62B2B] tabular-nums">
            {summary.urgent}
          </p>
        </div>
        <div className="rounded-lg border border-[#E4E7EC] bg-white px-4 py-3.5">
          <p className="text-[11px] font-medium uppercase tracking-wider text-[#5C6470]">
            High Priority Batches
          </p>
          <p className="mt-1 text-xl font-semibold text-[#9A5B13] tabular-nums">
            {summary.high}
          </p>
        </div>
        <div className="rounded-lg border border-[#E4E7EC] bg-white px-4 py-3.5">
          <p className="text-[11px] font-medium uppercase tracking-wider text-[#5C6470]">
            Quarantine / Hold
          </p>
          <p className="mt-1 text-xl font-semibold text-[#181B20] tabular-nums">
            {summary.hold}
          </p>
        </div>
        <div className="rounded-lg border border-[#E4E7EC] bg-white px-4 py-3.5">
          <p className="text-[11px] font-medium uppercase tracking-wider text-[#5C6470]">
            Dispatched This Session
          </p>
          <p className="mt-1 text-xl font-semibold text-[#245C3E] tabular-nums">
            {summary.dispatched}
          </p>
        </div>
      </div>

      {/* Top 3 Priority Dispatch Strip */}
      <div className="rounded-lg border border-[#E4E7EC] bg-white p-4">
        <div className="flex items-center justify-between border-b border-[#F2F4F7] pb-3">
          <div>
            <h2 className="text-sm font-semibold text-[#181B20]">
              Recommended Outbound Dispatch Sequence
            </h2>
            <p className="text-xs text-[#5C6470]">
              Simulated First-In, First-Out ranking sorted by earliest expiration and manufacturing date
            </p>
          </div>
          <ArrowUpDown className="h-4 w-4 text-[#245C3E]" />
        </div>

        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
          {fifoRecommendations
            .filter((r) => r.daysRemaining >= 0)
            .slice(0, 3)
            .map((rec, index) => (
              <div
                key={rec.id}
                className="rounded-md border border-[#E4E7EC] bg-[#F9FAFB] p-3.5"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded bg-[#1B1F24] px-2 py-0.5 font-mono text-[11px] font-semibold text-white">
                    Sequence #{index + 1}
                  </span>
                  <StatusBadge label={rec.priorityTier} />
                </div>
                <p className="mt-2 text-sm font-semibold text-[#181B20]">{rec.productName}</p>
                <p className="font-mono text-[11px] text-[#5C6470]">
                  {rec.batchId} · {rec.storageLocation}
                </p>
                <p className="mt-2 text-xs text-[#343B46]">{rec.recommendedAction}</p>
                <div className="mt-3 flex items-center justify-between border-t border-[#E4E7EC] pt-2.5 text-xs">
                  <span className="font-semibold text-[#9A5B13] tabular-nums">
                    {rec.daysRemaining}d remaining
                  </span>
                  <button
                    type="button"
                    onClick={() => updateFifoStatus(rec.inventoryId, 'Dispatched')}
                    disabled={rec.dispatchStatus === 'Dispatched'}
                    className="rounded bg-[#245C3E] px-2.5 py-1 text-[11px] font-medium text-white hover:bg-[#1D4B32] disabled:bg-[#D0D5DD] disabled:text-[#5C6470]"
                  >
                    {rec.dispatchStatus === 'Dispatched' ? 'Dispatched' : 'Dispatch Now'}
                  </button>
                </div>
              </div>
            ))}
        </div>
      </div>

      {/* Full Queue Table */}
      <div className="rounded-lg border border-[#E4E7EC] bg-white">
        <div className="flex flex-wrap items-center gap-2.5 border-b border-[#E4E7EC] px-4 py-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8B95A5]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter product, batch ID, or warehouse zone..."
              className="h-8 w-full rounded-md border border-[#E4E7EC] bg-[#F9FAFB] pl-8 pr-3 text-xs text-[#181B20] focus:border-[#245C3E] focus:bg-white focus:outline-none"
            />
          </div>

          <select
            value={tierFilter}
            onChange={(e) => setTierFilter(e.target.value)}
            className="h-8 rounded-md border border-[#E4E7EC] bg-white px-2.5 text-xs text-[#343B46] focus:border-[#245C3E] focus:outline-none"
          >
            <option value="All">All Priority Tiers</option>
            <option value="Urgent">Urgent</option>
            <option value="High">High</option>
            <option value="Standard">Standard</option>
            <option value="Hold">Hold (Expired)</option>
          </select>

          <select
            value={zoneFilter}
            onChange={(e) => setZoneFilter(e.target.value)}
            className="h-8 rounded-md border border-[#E4E7EC] bg-white px-2.5 text-xs text-[#343B46] focus:border-[#245C3E] focus:outline-none"
          >
            <option value="All">All Zones</option>
            <option value="Zone A">Zone A</option>
            <option value="Zone B">Zone B</option>
            <option value="Zone C">Zone C</option>
            <option value="Cold Storage">Cold Storage</option>
            <option value="Dry Storage">Dry Storage</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E4E7EC] bg-[#F9FAFB] text-[11px] font-semibold uppercase tracking-wider text-[#5C6470]">
              <tr>
                <th className="px-4 py-2.5">Rank</th>
                <th className="px-3 py-2.5">Product</th>
                <th className="px-3 py-2.5">Batch ID</th>
                <th className="px-3 py-2.5">Qty</th>
                <th className="px-3 py-2.5">Mfg Date</th>
                <th className="px-3 py-2.5">Expiry Date</th>
                <th className="px-3 py-2.5">Zone</th>
                <th className="px-3 py-2.5">Days Left</th>
                <th className="px-3 py-2.5">FIFO Priority</th>
                <th className="px-3 py-2.5">Status</th>
                <th className="px-4 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2F4F7]">
              {filtered.map((rec) => (
                <tr key={rec.id} className="hover:bg-[#F9FAFB]">
                  <td className="px-4 py-2.5 font-mono font-semibold text-[#181B20] tabular-nums">
                    #{rec.fifoPriority}
                  </td>
                  <td className="px-3 py-2.5 font-medium text-[#181B20]">{rec.productName}</td>
                  <td className="px-3 py-2.5 font-mono text-[11px] text-[#343B46]">
                    {rec.batchId}
                  </td>
                  <td className="px-3 py-2.5 tabular-nums text-[#343B46]">
                    {rec.quantity} {rec.unit}
                  </td>
                  <td className="px-3 py-2.5 tabular-nums text-[#5C6470]">
                    {formatDisplayDate(rec.manufacturingDate)}
                  </td>
                  <td className="px-3 py-2.5 tabular-nums text-[#343B46]">
                    {formatDisplayDate(rec.expiryDate)}
                  </td>
                  <td className="px-3 py-2.5 text-[#5C6470]">{rec.storageLocation}</td>
                  <td className="px-3 py-2.5 font-semibold tabular-nums">
                    <span
                      className={
                        rec.daysRemaining < 0
                          ? 'text-[#A62B2B]'
                          : rec.daysRemaining <= 2
                          ? 'text-[#9A5B13]'
                          : 'text-[#181B20]'
                      }
                    >
                      {rec.daysRemaining < 0
                        ? `${Math.abs(rec.daysRemaining)}d past`
                        : `${rec.daysRemaining}d`}
                    </span>
                  </td>
                  <td className="px-3 py-2.5">
                    <StatusBadge label={rec.priorityTier} />
                  </td>
                  <td className="px-3 py-2.5">
                    <StatusBadge label={rec.dispatchStatus} />
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setSelectedRec(rec)}
                        className="rounded border border-[#E4E7EC] bg-white px-2 py-1 text-[11px] font-medium text-[#343B46] hover:bg-[#F2F4F7]"
                      >
                        <Eye className="inline h-3 w-3 mr-1" />
                        Inspect
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detailed Recommendation Modal */}
      <Modal
        open={Boolean(selectedRec)}
        onClose={() => setSelectedRec(null)}
        title={
          selectedRec
            ? `FIFO #${selectedRec.fifoPriority} · ${selectedRec.productName}`
            : ''
        }
        subtitle={selectedRec ? `Batch ${selectedRec.batchId} · ${selectedRec.storageLocation}` : ''}
        size="md"
        footer={
          selectedRec && (
            <div className="flex w-full flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {selectedRec.daysRemaining < 0 ? (
                  <button
                    type="button"
                    onClick={() => {
                      updateFifoStatus(selectedRec.inventoryId, 'Quarantined');
                      setSelectedRec(null);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#EAC6C6] bg-[#FBF0F0] px-3 py-1.5 text-xs font-medium text-[#9E2A2A] hover:bg-[#F7E0E0]"
                  >
                    <ShieldAlert className="h-3.5 w-3.5" />
                    Quarantine Batch
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        updateFifoStatus(selectedRec.inventoryId, 'Prioritized');
                        setSelectedRec(null);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-md border border-[#D0D5DD] bg-white px-3 py-1.5 text-xs font-medium text-[#343B46] hover:bg-[#F9FAFB]"
                    >
                      <AlertTriangle className="h-3.5 w-3.5 text-[#9A5B13]" />
                      Prioritize Bay
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        updateFifoStatus(selectedRec.inventoryId, 'Dispatched');
                        setSelectedRec(null);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-md bg-[#245C3E] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#1D4B32]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Mark Dispatched
                    </button>
                  </>
                )}
              </div>
              <button
                type="button"
                onClick={() => setSelectedRec(null)}
                className="rounded-md bg-[#1B1F24] px-3.5 py-1.5 text-xs font-medium text-white"
              >
                Close
              </button>
            </div>
          )
        }
      >
        {selectedRec && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center gap-2">
              <StatusBadge label={selectedRec.priorityTier} />
              <StatusBadge label={selectedRec.dispatchStatus} />
            </div>

            <dl className="grid grid-cols-2 gap-3 rounded-md border border-[#E4E7EC] bg-[#F9FAFB] p-3">
              <div>
                <dt className="text-[#8B95A5]">Quantity</dt>
                <dd className="font-semibold text-[#181B20]">
                  {selectedRec.quantity} {selectedRec.unit}
                </dd>
              </div>
              <div>
                <dt className="text-[#8B95A5]">Storage Zone</dt>
                <dd className="font-semibold text-[#181B20]">
                  {selectedRec.storageLocation}
                </dd>
              </div>
              <div>
                <dt className="text-[#8B95A5]">Manufacturing Date</dt>
                <dd className="text-[#181B20]">
                  {formatDisplayDate(selectedRec.manufacturingDate)}
                </dd>
              </div>
              <div>
                <dt className="text-[#8B95A5]">Expiry Date</dt>
                <dd className="font-semibold text-[#181B20]">
                  {formatDisplayDate(selectedRec.expiryDate)}
                </dd>
              </div>
            </dl>

            <div className="rounded-md border border-[#C4DFCE] bg-[#F4F9F6] p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#245C3E]">
                FIFO Engine Recommendation
              </p>
              <p className="mt-1 text-[#181B20]">{selectedRec.recommendedAction}</p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
