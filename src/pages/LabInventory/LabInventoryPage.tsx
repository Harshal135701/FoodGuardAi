import React, { useMemo, useState } from 'react';
import {
  Eye,
  FlaskConical,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { Modal } from '../../components/common/Modal';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useFoodGuard } from '../../context/FoodGuardContext';
import type { LabItem } from '../../types';
import { addDays, formatDisplayDate, getDaysRemaining } from '../../utils/dateAndFormat';

const LAB_CATEGORIES: LabItem['category'][] = [
  'Equipment',
  'Consumables',
  'Reagents',
  'Culture Media',
  'Standards',
];

function computeLabStatus(
  item: Pick<LabItem, 'quantity' | 'minThreshold' | 'expiryDate' | 'status'>
): LabItem['status'] {
  if (item.status === 'Maintenance') return 'Maintenance';
  const days = getDaysRemaining(item.expiryDate);
  if (days <= 7) return 'Expiring';
  if (item.quantity <= item.minThreshold) return 'Low Stock';
  return 'Available';
}

interface LabFormFieldsProps {
  editingItem: LabItem | null;
  onSave: (payload: Omit<LabItem, 'id'>, existingId?: string) => void;
  onClose: () => void;
}

const LabFormFields: React.FC<LabFormFieldsProps> = ({ editingItem, onSave, onClose }) => {
  const [defaults] = useState(() => ({
    rand: Math.floor(100 + Math.random() * 900),
    expiry: addDays(new Date(), 90),
  }));

  const [itemName, setItemName] = useState(editingItem?.itemName ?? '');
  const [code, setCode] = useState(editingItem?.code ?? `LAB-MAT-${defaults.rand}`);
  const [category, setCategory] = useState<LabItem['category']>(
    editingItem?.category ?? 'Consumables'
  );
  const [batchId, setBatchId] = useState(editingItem?.batchId ?? `LB-BCH-${defaults.rand}`);
  const [quantity, setQuantity] = useState(editingItem ? String(editingItem.quantity) : '10');
  const [unit, setUnit] = useState(editingItem?.unit ?? 'packs');
  const [minThreshold, setMinThreshold] = useState(
    editingItem ? String(editingItem.minThreshold) : '5'
  );
  const [storageCondition, setStorageCondition] = useState(
    editingItem?.storageCondition ?? '2°C - 8°C'
  );
  const [location, setLocation] = useState(
    editingItem?.location ?? 'Laboratory Storage · Rack L2'
  );
  const [expiryDate, setExpiryDate] = useState(editingItem?.expiryDate ?? defaults.expiry);
  const [notes, setNotes] = useState(editingItem?.notes ?? '');
  const [formError, setFormError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemName.trim() || !code.trim() || !batchId.trim()) {
      setFormError('Item name, code, and batch ID are required.');
      return;
    }
    const qty = Number(quantity);
    const min = Number(minThreshold);
    if (Number.isNaN(qty) || qty < 0 || Number.isNaN(min) || min <= 0) {
      setFormError('Enter valid numeric quantity and threshold.');
      return;
    }

    const nextStatus = computeLabStatus({
      quantity: qty,
      minThreshold: min,
      expiryDate,
      status: editingItem?.status ?? 'Available',
    });

    onSave(
      {
        itemName: itemName.trim(),
        code: code.trim(),
        category,
        batchId: batchId.trim(),
        quantity: qty,
        unit: unit.trim() || 'units',
        minThreshold: min,
        storageCondition: storageCondition.trim(),
        location: location.trim(),
        expiryDate,
        status: nextStatus,
        notes: notes.trim() || undefined,
      },
      editingItem?.id
    );
    onClose();
  };

  return (
    <form id="lab-item-form" onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {formError && (
        <p className="sm:col-span-2 rounded border border-[#EAC6C6] bg-[#FBF0F0] px-3 py-2 text-xs text-[#9E2A2A]">
          {formError}
        </p>
      )}
      <div className="sm:col-span-2">
        <label className="block text-xs font-medium text-[#343B46]">Item Name *</label>
        <input
          type="text"
          value={itemName}
          onChange={(e) => setItemName(e.target.value)}
          className="mt-1 h-9 w-full rounded-md border border-[#D0D5DD] px-3 text-xs focus:border-[#245C3E] focus:outline-none"
        />
      </div>
      <div>
        <label className="block text-xs font-medium text-[#343B46]">Item Code *</label>
        <input
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className="mt-1 h-9 w-full rounded-md border border-[#D0D5DD] px-3 font-mono text-xs focus:border-[#245C3E] focus:outline-none"
        />
      </div>
      <div>
        <label className="block text-xs font-medium text-[#343B46]">Category</label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as LabItem['category'])}
          className="mt-1 h-9 w-full rounded-md border border-[#D0D5DD] bg-white px-3 text-xs focus:border-[#245C3E] focus:outline-none"
        >
          {LAB_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-xs font-medium text-[#343B46]">Batch / Asset ID *</label>
        <input
          type="text"
          value={batchId}
          onChange={(e) => setBatchId(e.target.value)}
          className="mt-1 h-9 w-full rounded-md border border-[#D0D5DD] px-3 font-mono text-xs focus:border-[#245C3E] focus:outline-none"
        />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-xs font-medium text-[#343B46]">Quantity</label>
          <input
            type="number"
            min="0"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            className="mt-1 h-9 w-full rounded-md border border-[#D0D5DD] px-3 text-xs focus:border-[#245C3E] focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#343B46]">Unit</label>
          <input
            type="text"
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            className="mt-1 h-9 w-full rounded-md border border-[#D0D5DD] px-3 text-xs focus:border-[#245C3E] focus:outline-none"
          />
        </div>
      </div>
      <div>
        <label className="block text-xs font-medium text-[#343B46]">Min Threshold</label>
        <input
          type="number"
          min="1"
          value={minThreshold}
          onChange={(e) => setMinThreshold(e.target.value)}
          className="mt-1 h-9 w-full rounded-md border border-[#D0D5DD] px-3 text-xs focus:border-[#245C3E] focus:outline-none"
        />
      </div>
      <div>
        <label className="block text-xs font-medium text-[#343B46]">Expiry Date</label>
        <input
          type="date"
          value={expiryDate}
          onChange={(e) => setExpiryDate(e.target.value)}
          className="mt-1 h-9 w-full rounded-md border border-[#D0D5DD] px-3 text-xs focus:border-[#245C3E] focus:outline-none"
        />
      </div>
      <div>
        <label className="block text-xs font-medium text-[#343B46]">Storage Condition</label>
        <input
          type="text"
          value={storageCondition}
          onChange={(e) => setStorageCondition(e.target.value)}
          className="mt-1 h-9 w-full rounded-md border border-[#D0D5DD] px-3 text-xs focus:border-[#245C3E] focus:outline-none"
        />
      </div>
      <div>
        <label className="block text-xs font-medium text-[#343B46]">Bench / Rack Location</label>
        <input
          type="text"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="mt-1 h-9 w-full rounded-md border border-[#D0D5DD] px-3 text-xs focus:border-[#245C3E] focus:outline-none"
        />
      </div>
      <div className="sm:col-span-2">
        <label className="block text-xs font-medium text-[#343B46]">Notes</label>
        <textarea
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="mt-1 w-full rounded-md border border-[#D0D5DD] px-3 py-2 text-xs focus:border-[#245C3E] focus:outline-none"
        />
      </div>
    </form>
  );
};

export const LabInventoryPage: React.FC = () => {
  const { labInventory, addLabItem, updateLabItem, deleteLabItem } = useFoodGuard();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [stockFilter, setStockFilter] = useState('All');

  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<LabItem | null>(null);
  const [detailItem, setDetailItem] = useState<LabItem | null>(null);

  const summary = useMemo(() => {
    let available = 0;
    let lowStock = 0;
    let expiring = 0;
    labInventory.forEach((item) => {
      const st = computeLabStatus(item);
      if (st === 'Available') available += 1;
      if (st === 'Low Stock') lowStock += 1;
      if (st === 'Expiring') expiring += 1;
    });
    return {
      total: labInventory.length,
      available,
      lowStock,
      expiring,
    };
  }, [labInventory]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return labInventory.filter((item) => {
      const status = computeLabStatus(item);
      const matchQuery =
        !q ||
        item.itemName.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.batchId.toLowerCase().includes(q);
      const matchCat = categoryFilter === 'All' || item.category === categoryFilter;
      const matchStock = stockFilter === 'All' || status === stockFilter;
      return matchQuery && matchCat && matchStock;
    });
  }, [labInventory, search, categoryFilter, stockFilter]);

  return (
    <div className="space-y-5">
      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <div className="rounded-lg border border-[#E4E7EC] bg-white px-4 py-3.5">
          <p className="text-[11px] font-medium uppercase tracking-wider text-[#5C6470]">
            Total Lab Inventory
          </p>
          <p className="mt-1 text-xl font-semibold text-[#181B20] tabular-nums">
            {summary.total}
          </p>
        </div>
        <div className="rounded-lg border border-[#E4E7EC] bg-white px-4 py-3.5">
          <p className="text-[11px] font-medium uppercase tracking-wider text-[#5C6470]">
            Available Items
          </p>
          <p className="mt-1 text-xl font-semibold text-[#245C3E] tabular-nums">
            {summary.available}
          </p>
        </div>
        <div className="rounded-lg border border-[#E4E7EC] bg-white px-4 py-3.5">
          <p className="text-[11px] font-medium uppercase tracking-wider text-[#5C6470]">
            Low Stock Items
          </p>
          <p className="mt-1 text-xl font-semibold text-[#9A5B13] tabular-nums">
            {summary.lowStock}
          </p>
        </div>
        <div className="rounded-lg border border-[#E4E7EC] bg-white px-4 py-3.5">
          <p className="text-[11px] font-medium uppercase tracking-wider text-[#5C6470]">
            Expiring Materials
          </p>
          <p className="mt-1 text-xl font-semibold text-[#A62B2B] tabular-nums">
            {summary.expiring}
          </p>
        </div>
      </div>

      {/* Main Registry Table */}
      <div className="rounded-lg border border-[#E4E7EC] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E7EC] px-4 py-3.5">
          <div className="flex items-center gap-2">
            <FlaskConical className="h-4 w-4 text-[#245C3E]" />
            <div>
              <h2 className="text-sm font-semibold text-[#181B20]">
                QA Laboratory Reagents, Media & Equipment
              </h2>
              <p className="text-xs text-[#5C6470]">
                Track testing consumables, calibration standards, and microbiological media
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setEditingItem(null);
              setFormOpen(true);
            }}
            className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#245C3E] px-3.5 text-xs font-medium text-white hover:bg-[#1D4B32]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Lab Item
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 border-b border-[#F2F4F7] px-4 py-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8B95A5]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search item name, code, batch ID..."
              className="h-8 w-full rounded-md border border-[#E4E7EC] bg-[#F9FAFB] pl-8 pr-3 text-xs text-[#181B20] focus:border-[#245C3E] focus:bg-white focus:outline-none"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="h-8 rounded-md border border-[#E4E7EC] bg-white px-2.5 text-xs text-[#343B46] focus:border-[#245C3E] focus:outline-none"
          >
            <option value="All">All Categories</option>
            {LAB_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={stockFilter}
            onChange={(e) => setStockFilter(e.target.value)}
            className="h-8 rounded-md border border-[#E4E7EC] bg-white px-2.5 text-xs text-[#343B46] focus:border-[#245C3E] focus:outline-none"
          >
            <option value="All">All Statuses</option>
            <option value="Available">Available</option>
            <option value="Low Stock">Low Stock</option>
            <option value="Expiring">Expiring</option>
            <option value="Maintenance">Maintenance</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E4E7EC] bg-[#F9FAFB] text-[11px] font-semibold uppercase tracking-wider text-[#5C6470]">
              <tr>
                <th className="px-4 py-2.5">Item / Material</th>
                <th className="px-3 py-2.5">Category</th>
                <th className="px-3 py-2.5">Batch / Asset</th>
                <th className="px-3 py-2.5">Quantity</th>
                <th className="px-3 py-2.5">Storage Condition</th>
                <th className="px-3 py-2.5">Expiry</th>
                <th className="px-3 py-2.5">Status</th>
                <th className="px-4 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2F4F7]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-xs text-[#5C6470]">
                    No laboratory materials match your filters.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => {
                  const status = computeLabStatus(item);
                  return (
                    <tr key={item.id} className="hover:bg-[#F9FAFB]">
                      <td className="px-4 py-2.5">
                        <p className="font-medium text-[#181B20]">{item.itemName}</p>
                        <p className="font-mono text-[10px] text-[#8B95A5]">{item.code}</p>
                      </td>
                      <td className="px-3 py-2.5 text-[#5C6470]">{item.category}</td>
                      <td className="px-3 py-2.5 font-mono text-[11px] text-[#343B46]">
                        {item.batchId}
                      </td>
                      <td className="px-3 py-2.5 tabular-nums text-[#181B20]">
                        {item.quantity} {item.unit}
                      </td>
                      <td className="px-3 py-2.5 text-[#5C6470]">{item.storageCondition}</td>
                      <td className="px-3 py-2.5 tabular-nums text-[#343B46]">
                        {formatDisplayDate(item.expiryDate)}
                      </td>
                      <td className="px-3 py-2.5">
                        <StatusBadge label={status} />
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setDetailItem(item)}
                            className="rounded p-1.5 text-[#5C6470] hover:bg-[#F2F4F7] hover:text-[#181B20]"
                            aria-label="View lab item details"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingItem(item);
                              setFormOpen(true);
                            }}
                            className="rounded p-1.5 text-[#5C6470] hover:bg-[#F2F4F7] hover:text-[#245C3E]"
                            aria-label="Edit lab item"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteLabItem(item.id)}
                            className="rounded p-1.5 text-[#5C6470] hover:bg-[#FBF0F0] hover:text-[#A62B2B]"
                            aria-label="Delete lab item"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      <Modal
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingItem(null);
        }}
        title={editingItem ? `Edit Lab Item · ${editingItem.code}` : 'Register Laboratory Item'}
        size="lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-md border border-[#D0D5DD] bg-white px-3.5 py-1.5 text-xs font-medium text-[#343B46]"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="lab-item-form"
              className="rounded-md bg-[#245C3E] px-4 py-1.5 text-xs font-medium text-white hover:bg-[#1D4B32]"
            >
              {editingItem ? 'Save Changes' : 'Add Lab Item'}
            </button>
          </>
        }
      >
        {formOpen && (
          <LabFormFields
            key={editingItem?.id ?? 'new'}
            editingItem={editingItem}
            onClose={() => {
              setFormOpen(false);
              setEditingItem(null);
            }}
            onSave={(payload, existingId) => {
              if (existingId) {
                updateLabItem({ ...payload, id: existingId });
              } else {
                addLabItem(payload);
              }
            }}
          />
        )}
      </Modal>

      {/* Details Modal */}
      <Modal
        open={Boolean(detailItem)}
        onClose={() => setDetailItem(null)}
        title={detailItem?.itemName ?? ''}
        subtitle={detailItem ? `${detailItem.code} · ${detailItem.category}` : ''}
        size="md"
        footer={
          <button
            type="button"
            onClick={() => setDetailItem(null)}
            className="rounded-md bg-[#1B1F24] px-3.5 py-1.5 text-xs font-medium text-white"
          >
            Close
          </button>
        }
      >
        {detailItem && (
          <dl className="grid grid-cols-2 gap-3 text-xs">
            <div className="border-b border-[#F2F4F7] pb-2">
              <dt className="text-[#8B95A5]">Batch / Asset</dt>
              <dd className="font-mono font-medium text-[#181B20]">{detailItem.batchId}</dd>
            </div>
            <div className="border-b border-[#F2F4F7] pb-2">
              <dt className="text-[#8B95A5]">Status</dt>
              <dd className="mt-0.5">
                <StatusBadge label={computeLabStatus(detailItem)} />
              </dd>
            </div>
            <div className="border-b border-[#F2F4F7] pb-2">
              <dt className="text-[#8B95A5]">Quantity</dt>
              <dd className="font-medium text-[#181B20]">
                {detailItem.quantity} {detailItem.unit} (min {detailItem.minThreshold})
              </dd>
            </div>
            <div className="border-b border-[#F2F4F7] pb-2">
              <dt className="text-[#8B95A5]">Expiry Date</dt>
              <dd className="font-medium text-[#181B20]">
                {formatDisplayDate(detailItem.expiryDate)}
              </dd>
            </div>
            <div className="col-span-2 border-b border-[#F2F4F7] pb-2">
              <dt className="text-[#8B95A5]">Storage Condition</dt>
              <dd className="text-[#181B20]">{detailItem.storageCondition}</dd>
            </div>
            <div className="col-span-2">
              <dt className="text-[#8B95A5]">Location</dt>
              <dd className="text-[#181B20]">{detailItem.location}</dd>
            </div>
            {detailItem.notes && (
              <div className="col-span-2 rounded bg-[#F9FAFB] p-2.5 text-[#343B46]">
                {detailItem.notes}
              </div>
            )}
          </dl>
        )}
      </Modal>
    </div>
  );
};
