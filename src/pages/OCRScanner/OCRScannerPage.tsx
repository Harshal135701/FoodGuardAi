import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  FileImage,
  PlusCircle,
  RotateCcw,
  ScanLine,
  Upload,
} from 'lucide-react';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useFoodGuard } from '../../context/FoodGuardContext';
import { OCR_SAMPLE_PRESETS } from '../../data/mockData';
import { foodGuardService } from '../../services/foodGuardService';
import type { OCRSamplePreset, OCRScanResult } from '../../types';
import { formatDisplayDate } from '../../utils/dateAndFormat';

export const OCRScannerPage: React.FC = () => {
  const { settings, ocrHistory, recordOcrScan, addInventoryItem, pushToast } = useFoodGuard();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedPreset, setSelectedPreset] = useState<OCRSamplePreset>(OCR_SAMPLE_PRESETS[0]);
  const [uploadedPreviewUrl, setUploadedPreviewUrl] = useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string>('sample-dairy-label.png');
  const [isDragging, setIsDragging] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<OCRScanResult | null>(null);
  const [addedToInventory, setAddedToInventory] = useState(false);

  const handleFileSelected = (file: File) => {
    if (!file.type.startsWith('image/')) {
      pushToast({
        type: 'warning',
        title: 'Unsupported file type',
        description: 'Please select a PNG, JPG, or WebP packaging label image.',
      });
      return;
    }
    const url = URL.createObjectURL(file);
    setUploadedPreviewUrl(url);
    setUploadedFileName(file.name);
    setScanResult(null);
    setAddedToInventory(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFileSelected(file);
  };

  const handleScan = () => {
    setIsScanning(true);
    setAddedToInventory(false);
    setTimeout(() => {
      const result = foodGuardService.simulateOcrScan(
        selectedPreset,
        uploadedFileName,
        settings.inventoryPreferences
      );
      setScanResult(result);
      recordOcrScan(result);
      setIsScanning(false);
      pushToast({
        type: 'success',
        title: 'Label extracted',
        description: `${result.productName} (${result.batchNumber}) parsed at ${result.confidence}% confidence.`,
      });
    }, 550);
  };

  const handleReset = () => {
    setUploadedPreviewUrl(null);
    setUploadedFileName('sample-dairy-label.png');
    setScanResult(null);
    setAddedToInventory(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleCommitToInventory = () => {
    if (!scanResult || addedToInventory) return;
    addInventoryItem({
      productName: scanResult.productName,
      sku: `FG-OCR-${scanResult.batchNumber.slice(-4)}`,
      category: scanResult.category,
      batchId: scanResult.batchNumber,
      lotNumber: scanResult.lotNumber,
      quantity: 80,
      unit: scanResult.category === 'Dairy' || scanResult.category === 'Beverages' ? 'L' : 'kg',
      minThreshold: 40,
      storageLocation: scanResult.suggestedZone,
      shelfCode: 'IN-OCR-01',
      manufacturingDate: scanResult.manufacturingDate,
      expiryDate: scanResult.expiryDate,
      storageTempRange: scanResult.suggestedZone === 'Cold Storage' ? '-18°C - -15°C' : '2°C - 4°C',
      supplier: 'OCR Verified Intake',
      barcode: scanResult.barcode,
      notes: `Added via OCR Scanner (${scanResult.fileName}).`,
    });
    setAddedToInventory(true);
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Upload & Label Preview */}
        <div className="lg:col-span-5 rounded-lg border border-[#E4E7EC] bg-white p-4 space-y-4">
          <div className="flex items-center justify-between border-b border-[#F2F4F7] pb-3">
            <div>
              <h2 className="text-sm font-semibold text-[#181B20]">Label Image Capture</h2>
              <p className="text-xs text-[#5C6470]">
                Upload a packaging label or test with a verified sample preset
              </p>
            </div>
          </div>

          {/* Preset selector for simulated extraction */}
          <div>
            <label className="block text-xs font-medium text-[#343B46]">
              Simulation Label Profile
            </label>
            <select
              value={selectedPreset.id}
              onChange={(e) => {
                const found = OCR_SAMPLE_PRESETS.find((p) => p.id === e.target.value);
                if (found) {
                  setSelectedPreset(found);
                  setUploadedFileName(`${found.id}-label.png`);
                  setScanResult(null);
                  setAddedToInventory(false);
                }
              }}
              className="mt-1 h-9 w-full rounded-md border border-[#D0D5DD] bg-white px-3 text-xs text-[#181B20] focus:border-[#245C3E] focus:outline-none"
            >
              {OCR_SAMPLE_PRESETS.map((preset) => (
                <option key={preset.id} value={preset.id}>
                  {preset.label}
                </option>
              ))}
            </select>
          </div>

          {/* Drag & Drop zone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed px-4 py-6 text-center transition-colors ${
              isDragging
                ? 'border-[#245C3E] bg-[#F4F9F6]'
                : 'border-[#D0D5DD] bg-[#F9FAFB] hover:border-[#98A2B3]'
            }`}
          >
            <Upload className="h-6 w-6 text-[#5C6470]" />
            <p className="mt-2 text-xs font-medium text-[#181B20]">
              Drop packaging label image here, or <span className="text-[#245C3E]">browse</span>
            </p>
            <p className="mt-0.5 text-[11px] text-[#8B95A5]">
              PNG, JPG, WebP up to 10 MB · Active file: {uploadedFileName}
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileSelected(file);
              }}
            />
          </div>

          {/* Image / Label Preview Box */}
          <div className="overflow-hidden rounded-lg border border-[#E4E7EC] bg-[#F7F8F9]">
            <div className="flex items-center justify-between border-b border-[#E4E7EC] bg-white px-3 py-2 text-[11px] text-[#5C6470]">
              <span className="flex items-center gap-1.5 font-medium text-[#181B20]">
                <FileImage className="h-3.5 w-3.5 text-[#245C3E]" />
                Label Preview
              </span>
              <span className="font-mono">{uploadedFileName}</span>
            </div>

            {uploadedPreviewUrl ? (
              <div className="flex h-52 items-center justify-center bg-[#181B20]/5 p-3">
                <img
                  src={uploadedPreviewUrl}
                  alt="Uploaded label preview"
                  className="max-h-full max-w-full rounded object-contain"
                />
              </div>
            ) : (
              <div className="p-4">
                <div className="rounded border border-[#D0D5DD] bg-white p-4 font-mono text-xs text-[#181B20]">
                  <div className="flex items-center justify-between border-b border-[#E4E7EC] pb-2">
                    <span className="font-bold tracking-tight">
                      {selectedPreset.imageBgLabel}
                    </span>
                    <span className="rounded bg-[#1B1F24] px-1.5 py-0.5 text-[10px] text-white">
                      QA LABEL
                    </span>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
                    <div>
                      <span className="text-[#8B95A5]">MFG:</span>{' '}
                      <span>{selectedPreset.manufacturingDate}</span>
                    </div>
                    <div>
                      <span className="text-[#8B95A5]">EXP:</span>{' '}
                      <span className="font-semibold">{selectedPreset.expiryDate}</span>
                    </div>
                    <div>
                      <span className="text-[#8B95A5]">BATCH:</span>{' '}
                      <span>{selectedPreset.batchNumber}</span>
                    </div>
                    <div>
                      <span className="text-[#8B95A5]">LOT:</span>{' '}
                      <span>{selectedPreset.lotNumber}</span>
                    </div>
                  </div>
                  <p className="mt-3 border-t border-dashed border-[#D0D5DD] pt-2 text-[10px] text-[#5C6470]">
                    {selectedPreset.storageInstructions}
                  </p>
                  <p className="mt-2 text-center tracking-[0.25em] text-[11px] text-[#343B46]">
                    ||| || ||| |||| {selectedPreset.barcode} |||
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleScan}
              disabled={isScanning}
              className="inline-flex h-9 flex-1 items-center justify-center gap-2 rounded-md bg-[#245C3E] px-4 text-xs font-medium text-white hover:bg-[#1D4B32] disabled:opacity-60"
            >
              <ScanLine className="h-4 w-4" />
              {isScanning ? 'Extracting Label Data...' : 'Scan Label'}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#D0D5DD] bg-white px-3.5 text-xs font-medium text-[#343B46] hover:bg-[#F9FAFB]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </div>

        {/* Right: Extracted Results & Freshness Assessment */}
        <div className="lg:col-span-7 space-y-5">
          <div className="rounded-lg border border-[#E4E7EC] bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F2F4F7] pb-3">
              <div>
                <h2 className="text-sm font-semibold text-[#181B20]">
                  Extracted Packaging Information
                </h2>
                <p className="text-xs text-[#5C6470]">
                  Simulated OCR parsing & freshness classification output
                </p>
              </div>
              {scanResult && (
                <span className="rounded border border-[#C4DFCE] bg-[#EDF5F0] px-2.5 py-1 text-[11px] font-medium text-[#21543A] tabular-nums">
                  Match Confidence: {scanResult.confidence}%
                </span>
              )}
            </div>

            {!scanResult ? (
              <div className="flex flex-col items-center justify-center py-14 text-center">
                <ScanLine className="h-8 w-8 text-[#98A2B3]" />
                <p className="mt-3 text-sm font-medium text-[#181B20]">
                  Ready to Scan Packaging Label
                </p>
                <p className="mt-1 max-w-sm text-xs text-[#5C6470]">
                  Upload an image or choose a sample label profile on the left, then click{' '}
                  <strong>Scan Label</strong> to extract batch dates and evaluate freshness.
                </p>
              </div>
            ) : (
              <div className="mt-4 space-y-5">
                <dl className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
                  <div className="border-b border-[#F2F4F7] pb-2">
                    <dt className="text-[11px] font-medium uppercase tracking-wider text-[#8B95A5]">
                      Product Name
                    </dt>
                    <dd className="mt-0.5 text-xs font-semibold text-[#181B20]">
                      {scanResult.productName} ({scanResult.category})
                    </dd>
                  </div>
                  <div className="border-b border-[#F2F4F7] pb-2">
                    <dt className="text-[11px] font-medium uppercase tracking-wider text-[#8B95A5]">
                      Barcode (EAN-13)
                    </dt>
                    <dd className="mt-0.5 font-mono text-xs text-[#181B20]">
                      {scanResult.barcode}
                    </dd>
                  </div>
                  <div className="border-b border-[#F2F4F7] pb-2">
                    <dt className="text-[11px] font-medium uppercase tracking-wider text-[#8B95A5]">
                      Manufacturing Date
                    </dt>
                    <dd className="mt-0.5 text-xs text-[#181B20]">
                      {formatDisplayDate(scanResult.manufacturingDate)}
                    </dd>
                  </div>
                  <div className="border-b border-[#F2F4F7] pb-2">
                    <dt className="text-[11px] font-medium uppercase tracking-wider text-[#8B95A5]">
                      Expiry Date
                    </dt>
                    <dd className="mt-0.5 text-xs font-semibold text-[#181B20]">
                      {formatDisplayDate(scanResult.expiryDate)}
                    </dd>
                  </div>
                  <div className="border-b border-[#F2F4F7] pb-2">
                    <dt className="text-[11px] font-medium uppercase tracking-wider text-[#8B95A5]">
                      Batch Number
                    </dt>
                    <dd className="mt-0.5 font-mono text-xs text-[#181B20]">
                      {scanResult.batchNumber}
                    </dd>
                  </div>
                  <div className="border-b border-[#F2F4F7] pb-2">
                    <dt className="text-[11px] font-medium uppercase tracking-wider text-[#8B95A5]">
                      Lot Number
                    </dt>
                    <dd className="mt-0.5 font-mono text-xs text-[#181B20]">
                      {scanResult.lotNumber}
                    </dd>
                  </div>
                  <div className="sm:col-span-2 border-b border-[#F2F4F7] pb-2">
                    <dt className="text-[11px] font-medium uppercase tracking-wider text-[#8B95A5]">
                      Storage Instructions
                    </dt>
                    <dd className="mt-0.5 text-xs text-[#343B46]">
                      {scanResult.storageInstructions}
                    </dd>
                  </div>
                </dl>

                {/* Freshness Assessment Box */}
                <div className="rounded-lg border border-[#E4E7EC] bg-[#F9FAFB] p-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#343B46]">
                    Freshness & Safety Assessment
                  </h3>
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div>
                      <p className="text-[11px] text-[#5C6470]">Freshness Status</p>
                      <div className="mt-1">
                        <StatusBadge label={scanResult.freshnessStatus} />
                      </div>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#5C6470]">Remaining Shelf Life</p>
                      <p className="mt-1 text-sm font-semibold text-[#181B20] tabular-nums">
                        {scanResult.remainingShelfLifeDays < 0
                          ? `Expired (${Math.abs(scanResult.remainingShelfLifeDays)}d)`
                          : `${scanResult.remainingShelfLifeDays} days`}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#5C6470]">Expiration Risk</p>
                      <div className="mt-1">
                        <StatusBadge label={scanResult.expirationRisk} />
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 border-t border-[#E4E7EC] pt-3">
                    <p className="text-[11px] font-medium text-[#5C6470]">Recommended Action</p>
                    <p className="mt-0.5 text-xs font-medium text-[#181B20]">
                      {scanResult.recommendedAction}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={handleCommitToInventory}
                    disabled={addedToInventory}
                    className={`inline-flex h-9 items-center gap-1.5 rounded-md px-4 text-xs font-medium transition-colors ${
                      addedToInventory
                        ? 'border border-[#C4DFCE] bg-[#EDF5F0] text-[#21543A]'
                        : 'bg-[#1B1F24] text-white hover:bg-[#2B3139]'
                    }`}
                  >
                    {addedToInventory ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Added to {scanResult.suggestedZone}
                      </>
                    ) : (
                      <>
                        <PlusCircle className="h-3.5 w-3.5" />
                        Register Batch to Inventory
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Scan History */}
          {ocrHistory.length > 0 && (
            <div className="rounded-lg border border-[#E4E7EC] bg-white p-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#5C6470]">
                Recent Session Scans ({ocrHistory.length})
              </h3>
              <div className="mt-2.5 divide-y divide-[#F2F4F7]">
                {ocrHistory.slice(0, 4).map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-center justify-between py-2 text-xs"
                  >
                    <div>
                      <span className="font-medium text-[#181B20]">{entry.productName}</span>
                      <span className="ml-2 font-mono text-[11px] text-[#5C6470]">
                        {entry.batchNumber}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-[#5C6470] tabular-nums">
                        {entry.remainingShelfLifeDays}d left
                      </span>
                      <StatusBadge label={entry.freshnessStatus} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
