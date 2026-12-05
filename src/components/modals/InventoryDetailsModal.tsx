import React from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { useFoodGuard } from '../../context/FoodGuardContext';
import type { InventoryItem } from '../../types';
import {
  computeFreshnessStatus,
  computeStockStatus,
  formatDisplayDate,
  getDaysRemaining,
} from '../../utils/dateAndFormat';
import { Modal } from '../common/Modal';
import { StatusBadge } from '../common/StatusBadge';

interface InventoryDetailsModalProps {
  item: InventoryItem | null;
  onClose: () => void;
  onEdit?: (item: InventoryItem) => void;
  onDelete?: (id: string) => void;
}

export const InventoryDetailsModal: React.FC<InventoryDetailsModalProps> = ({
  item,
  onClose,
  onEdit,
  onDelete,
}) => {
  const { settings } = useFoodGuard();

  if (!item) return null;

  const freshness = computeFreshnessStatus(item.expiryDate, settings.inventoryPreferences);
  const stockStatus = computeStockStatus(
    item.quantity,
    item.minThreshold,
    settings.inventoryPreferences
  );
  const daysRemaining = getDaysRemaining(item.expiryDate);

  const rows: { label: string; value: string; mono?: boolean }[] = [
    { label: 'SKU', value: item.sku, mono: true },
    { label: 'Category', value: item.category },
    { label: 'Batch ID', value: item.batchId, mono: true },
    { label: 'Lot Number', value: item.lotNumber, mono: true },
    { label: 'Quantity On Hand', value: `${item.quantity} ${item.unit}` },
    { label: 'Min Threshold', value: `${item.minThreshold} ${item.unit}` },
    { label: 'Storage Location', value: `${item.storageLocation} · ${item.shelfCode}` },
    { label: 'Target Temperature', value: item.storageTempRange },
    { label: 'Manufacturing Date', value: formatDisplayDate(item.manufacturingDate) },
    { label: 'Expiry Date', value: formatDisplayDate(item.expiryDate) },
    {
      label: 'Remaining Shelf Life',
      value: daysRemaining < 0 ? `Expired ${Math.abs(daysRemaining)}d ago` : `${daysRemaining} days`,
    },
    { label: 'Supplier', value: item.supplier },
    { label: 'Barcode', value: item.barcode, mono: true },
  ];

  return (
    <Modal
      open={Boolean(item)}
      onClose={onClose}
      title={item.productName}
      subtitle={`Batch ${item.batchId} · ${item.storageLocation}`}
      size="lg"
      footer={
        <div className="flex w-full items-center justify-between gap-2">
          <div>
            {onDelete && (
              <button
                type="button"
                onClick={() => {
                  onDelete(item.id);
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#EAC6C6] bg-[#FBF0F0] px-3 py-1.5 text-xs font-medium text-[#9E2A2A] hover:bg-[#F7E0E0]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete Batch
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            {onEdit && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEdit(item);
                }}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#D0D5DD] bg-white px-3 py-1.5 text-xs font-medium text-[#343B46] hover:bg-[#F9FAFB]"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit Record
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-md bg-[#1B1F24] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#2B3139]"
            >
              Close
            </button>
          </div>
        </div>
      }
    >
      <div className="mb-4 flex flex-wrap items-center gap-2 rounded-md border border-[#E4E7EC] bg-[#F9FAFB] px-3.5 py-2.5">
        <span className="text-xs font-medium text-[#5C6470]">Classification:</span>
        <StatusBadge label={freshness} />
        <StatusBadge label={stockStatus} />
      </div>

      <dl className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
        {rows.map((row) => (
          <div key={row.label} className="border-b border-[#F2F4F7] pb-2">
            <dt className="text-[11px] font-medium uppercase tracking-wider text-[#8B95A5]">
              {row.label}
            </dt>
            <dd
              className={`mt-0.5 text-xs font-medium text-[#181B20] ${
                row.mono ? 'font-mono' : ''
              }`}
            >
              {row.value}
            </dd>
          </div>
        ))}
      </dl>

      {item.notes && (
        <div className="mt-4 rounded-md border border-[#E4E7EC] bg-[#F9FAFB] p-3">
          <p className="text-[11px] font-medium uppercase tracking-wider text-[#8B95A5]">
            QA / Handling Notes
          </p>
          <p className="mt-1 text-xs text-[#343B46]">{item.notes}</p>
        </div>
      )}
    </Modal>
  );
};
