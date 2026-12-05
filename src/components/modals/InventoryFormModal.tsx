import React, { useState } from 'react';
import type { FoodCategory, InventoryItem, WarehouseZoneId } from '../../types';
import { addDays, formatISODate } from '../../utils/dateAndFormat';
import { Modal } from '../common/Modal';

interface InventoryFormModalProps {
  open: boolean;
  onClose: () => void;
  initialItem?: InventoryItem | null;
  defaultZone?: WarehouseZoneId;
  onSave: (data: Omit<InventoryItem, 'id'>, existingId?: string) => void;
}

const CATEGORIES: FoodCategory[] = ['Dairy', 'Produce', 'Protein', 'Frozen', 'Beverages'];
const ZONES: WarehouseZoneId[] = [
  'Zone A',
  'Zone B',
  'Zone C',
  'Cold Storage',
  'Dry Storage',
  'Laboratory Storage',
];
const UNITS: InventoryItem['unit'][] = ['kg', 'L', 'units', 'crates'];

interface FormFieldsProps {
  initialItem?: InventoryItem | null;
  defaultZone: WarehouseZoneId;
  onSave: (data: Omit<InventoryItem, 'id'>, existingId?: string) => void;
  onClose: () => void;
}

const InventoryFormFields: React.FC<FormFieldsProps> = ({
  initialItem,
  defaultZone,
  onSave,
  onClose,
}) => {
  const [defaults] = useState(() => {
    const now = new Date();
    const code = Math.floor(1000 + Math.random() * 9000);
    return {
      todayStr: formatISODate(now),
      expiryStr: addDays(now, 10),
      code,
    };
  });

  const [productName, setProductName] = useState(initialItem?.productName ?? '');
  const [sku, setSku] = useState(initialItem?.sku ?? `FG-PRD-${defaults.code}`);
  const [category, setCategory] = useState<FoodCategory>(initialItem?.category ?? 'Dairy');
  const [batchId, setBatchId] = useState(initialItem?.batchId ?? `BCH-NEW-${defaults.code}`);
  const [lotNumber, setLotNumber] = useState(initialItem?.lotNumber ?? `LOT-${defaults.code}A`);
  const [quantity, setQuantity] = useState(initialItem ? String(initialItem.quantity) : '100');
  const [unit, setUnit] = useState<InventoryItem['unit']>(initialItem?.unit ?? 'kg');
  const [minThreshold, setMinThreshold] = useState(
    initialItem ? String(initialItem.minThreshold) : '50'
  );
  const [storageLocation, setStorageLocation] = useState<WarehouseZoneId>(
    initialItem?.storageLocation ?? defaultZone
  );
  const [shelfCode, setShelfCode] = useState(initialItem?.shelfCode ?? 'A1-R05');
  const [manufacturingDate, setManufacturingDate] = useState(
    initialItem?.manufacturingDate ?? defaults.todayStr
  );
  const [expiryDate, setExpiryDate] = useState(initialItem?.expiryDate ?? defaults.expiryStr);
  const [storageTempRange, setStorageTempRange] = useState(
    initialItem?.storageTempRange ?? '2°C - 4°C'
  );
  const [supplier, setSupplier] = useState(initialItem?.supplier ?? 'Sahyadri Dairy Co-op');
  const [barcode, setBarcode] = useState(initialItem?.barcode ?? `890142500${defaults.code}`);
  const [notes, setNotes] = useState(initialItem?.notes ?? '');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const nextErrors: Record<string, string> = {};
    if (!productName.trim()) nextErrors.productName = 'Product name is required.';
    if (!batchId.trim()) nextErrors.batchId = 'Batch ID is required.';
    if (!shelfCode.trim()) nextErrors.shelfCode = 'Shelf code is required.';
    if (!supplier.trim()) nextErrors.supplier = 'Supplier is required.';
    const qtyNum = Number(quantity);
    if (Number.isNaN(qtyNum) || qtyNum < 0) nextErrors.quantity = 'Enter a valid quantity >= 0.';
    const minNum = Number(minThreshold);
    if (Number.isNaN(minNum) || minNum <= 0) {
      nextErrors.minThreshold = 'Threshold must be greater than 0.';
    }
    if (!manufacturingDate) nextErrors.manufacturingDate = 'Manufacturing date is required.';
    if (!expiryDate) nextErrors.expiryDate = 'Expiry date is required.';
    if (manufacturingDate && expiryDate && expiryDate < manufacturingDate) {
      nextErrors.expiryDate = 'Expiry date cannot precede manufacturing date.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    onSave(
      {
        productName: productName.trim(),
        sku: sku.trim() || `FG-SKU-${Date.now().toString().slice(-4)}`,
        category,
        batchId: batchId.trim(),
        lotNumber: lotNumber.trim() || 'LOT-001',
        quantity: Number(quantity),
        unit,
        minThreshold: Number(minThreshold),
        storageLocation,
        shelfCode: shelfCode.trim(),
        manufacturingDate,
        expiryDate,
        storageTempRange: storageTempRange.trim() || '2°C - 5°C',
        supplier: supplier.trim(),
        barcode: barcode.trim() || '8901425000000',
        notes: notes.trim() || undefined,
      },
      initialItem?.id
    );
    onClose();
  };

  return (
    <form
      id="inventory-batch-form"
      onSubmit={handleSubmit}
      className="grid grid-cols-1 gap-4 sm:grid-cols-2"
    >
      <div>
        <label className="block text-xs font-medium text-[#343B46]">Product Name *</label>
        <input
          type="text"
          value={productName}
          onChange={(e) => setProductName(e.target.value)}
          placeholder="e.g. Fresh Milk"
          className="mt-1 h-9 w-full rounded-md border border-[#D0D5DD] px-3 text-xs text-[#181B20] focus:border-[#245C3E] focus:outline-none"
        />
        {errors.productName && (
          <p className="mt-1 text-[11px] text-[#A62B2B]">{errors.productName}</p>
        )}
      </div>

      <div>
        <label className="block text-xs font-medium text-[#343B46]">Category *</label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as FoodCategory)}
          className="mt-1 h-9 w-full rounded-md border border-[#D0D5DD] bg-white px-3 text-xs text-[#181B20] focus:border-[#245C3E] focus:outline-none"
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-medium text-[#343B46]">Batch ID *</label>
        <input
          type="text"
          value={batchId}
          onChange={(e) => setBatchId(e.target.value)}
          className="mt-1 h-9 w-full rounded-md border border-[#D0D5DD] px-3 font-mono text-xs text-[#181B20] focus:border-[#245C3E] focus:outline-none"
        />
        {errors.batchId && <p className="mt-1 text-[11px] text-[#A62B2B]">{errors.batchId}</p>}
      </div>

      <div>
        <label className="block text-xs font-medium text-[#343B46]">Lot Number</label>
        <input
          type="text"
          value={lotNumber}
          onChange={(e) => setLotNumber(e.target.value)}
          className="mt-1 h-9 w-full rounded-md border border-[#D0D5DD] px-3 font-mono text-xs text-[#181B20] focus:border-[#245C3E] focus:outline-none"
        />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-xs font-medium text-[#343B46]">Quantity *</label>
          <input
            type="number"
            min="0"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            className="mt-1 h-9 w-full rounded-md border border-[#D0D5DD] px-3 text-xs text-[#181B20] tabular-nums focus:border-[#245C3E] focus:outline-none"
          />
          {errors.quantity && (
            <p className="mt-1 text-[11px] text-[#A62B2B]">{errors.quantity}</p>
          )}
        </div>
        <div>
          <label className="block text-xs font-medium text-[#343B46]">Unit</label>
          <select
            value={unit}
            onChange={(e) => setUnit(e.target.value as InventoryItem['unit'])}
            className="mt-1 h-9 w-full rounded-md border border-[#D0D5DD] bg-white px-2.5 text-xs text-[#181B20] focus:border-[#245C3E] focus:outline-none"
          >
            {UNITS.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-[#343B46]">Min Stock Threshold *</label>
        <input
          type="number"
          min="1"
          value={minThreshold}
          onChange={(e) => setMinThreshold(e.target.value)}
          className="mt-1 h-9 w-full rounded-md border border-[#D0D5DD] px-3 text-xs text-[#181B20] tabular-nums focus:border-[#245C3E] focus:outline-none"
        />
        {errors.minThreshold && (
          <p className="mt-1 text-[11px] text-[#A62B2B]">{errors.minThreshold}</p>
        )}
      </div>

      <div>
        <label className="block text-xs font-medium text-[#343B46]">Warehouse Zone *</label>
        <select
          value={storageLocation}
          onChange={(e) => setStorageLocation(e.target.value as WarehouseZoneId)}
          className="mt-1 h-9 w-full rounded-md border border-[#D0D5DD] bg-white px-3 text-xs text-[#181B20] focus:border-[#245C3E] focus:outline-none"
        >
          {ZONES.map((z) => (
            <option key={z} value={z}>
              {z}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-medium text-[#343B46]">Shelf / Rack Code *</label>
        <input
          type="text"
          value={shelfCode}
          onChange={(e) => setShelfCode(e.target.value)}
          className="mt-1 h-9 w-full rounded-md border border-[#D0D5DD] px-3 font-mono text-xs text-[#181B20] focus:border-[#245C3E] focus:outline-none"
        />
        {errors.shelfCode && (
          <p className="mt-1 text-[11px] text-[#A62B2B]">{errors.shelfCode}</p>
        )}
      </div>

      <div>
        <label className="block text-xs font-medium text-[#343B46]">Manufacturing Date *</label>
        <input
          type="date"
          value={manufacturingDate}
          onChange={(e) => setManufacturingDate(e.target.value)}
          className="mt-1 h-9 w-full rounded-md border border-[#D0D5DD] px-3 text-xs text-[#181B20] focus:border-[#245C3E] focus:outline-none"
        />
        {errors.manufacturingDate && (
          <p className="mt-1 text-[11px] text-[#A62B2B]">{errors.manufacturingDate}</p>
        )}
      </div>

      <div>
        <label className="block text-xs font-medium text-[#343B46]">Expiry Date *</label>
        <input
          type="date"
          value={expiryDate}
          onChange={(e) => setExpiryDate(e.target.value)}
          className="mt-1 h-9 w-full rounded-md border border-[#D0D5DD] px-3 text-xs text-[#181B20] focus:border-[#245C3E] focus:outline-none"
        />
        {errors.expiryDate && (
          <p className="mt-1 text-[11px] text-[#A62B2B]">{errors.expiryDate}</p>
        )}
      </div>

      <div>
        <label className="block text-xs font-medium text-[#343B46]">Supplier *</label>
        <input
          type="text"
          value={supplier}
          onChange={(e) => setSupplier(e.target.value)}
          className="mt-1 h-9 w-full rounded-md border border-[#D0D5DD] px-3 text-xs text-[#181B20] focus:border-[#245C3E] focus:outline-none"
        />
        {errors.supplier && (
          <p className="mt-1 text-[11px] text-[#A62B2B]">{errors.supplier}</p>
        )}
      </div>

      <div>
        <label className="block text-xs font-medium text-[#343B46]">Required Temp Range</label>
        <input
          type="text"
          value={storageTempRange}
          onChange={(e) => setStorageTempRange(e.target.value)}
          className="mt-1 h-9 w-full rounded-md border border-[#D0D5DD] px-3 text-xs text-[#181B20] focus:border-[#245C3E] focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-[#343B46]">SKU</label>
        <input
          type="text"
          value={sku}
          onChange={(e) => setSku(e.target.value)}
          className="mt-1 h-9 w-full rounded-md border border-[#D0D5DD] px-3 font-mono text-xs text-[#181B20] focus:border-[#245C3E] focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-[#343B46]">Barcode (EAN-13)</label>
        <input
          type="text"
          value={barcode}
          onChange={(e) => setBarcode(e.target.value)}
          className="mt-1 h-9 w-full rounded-md border border-[#D0D5DD] px-3 font-mono text-xs text-[#181B20] focus:border-[#245C3E] focus:outline-none"
        />
      </div>

      <div className="sm:col-span-2">
        <label className="block text-xs font-medium text-[#343B46]">Handling / QA Notes</label>
        <textarea
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Optional inspection or dispatch remarks"
          className="mt-1 w-full rounded-md border border-[#D0D5DD] px-3 py-2 text-xs text-[#181B20] focus:border-[#245C3E] focus:outline-none"
        />
      </div>
    </form>
  );
};

export const InventoryFormModal: React.FC<InventoryFormModalProps> = ({
  open,
  onClose,
  initialItem,
  defaultZone = 'Zone A',
  onSave,
}) => {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initialItem ? `Edit Batch · ${initialItem.batchId}` : 'Register Inventory Batch'}
      subtitle="Enter batch traceability, storage zone, and shelf-life parameters."
      size="lg"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-[#D0D5DD] bg-white px-3.5 py-2 text-xs font-medium text-[#343B46] hover:bg-[#F9FAFB]"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="inventory-batch-form"
            className="rounded-md bg-[#245C3E] px-4 py-2 text-xs font-medium text-white hover:bg-[#1D4B32]"
          >
            {initialItem ? 'Save Changes' : 'Add Product Batch'}
          </button>
        </>
      }
    >
      {open && (
        <InventoryFormFields
          key={initialItem?.id ?? 'new'}
          initialItem={initialItem}
          defaultZone={defaultZone}
          onSave={onSave}
          onClose={onClose}
        />
      )}
    </Modal>
  );
};
