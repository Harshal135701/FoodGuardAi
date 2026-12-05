import React, { useMemo, useState } from 'react';
import {
  ArrowDownUp,
  Download,
  Eye,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { Pagination } from '../../components/common/Pagination';
import { StatusBadge } from '../../components/common/StatusBadge';
import { InventoryDetailsModal } from '../../components/modals/InventoryDetailsModal';
import { InventoryFormModal } from '../../components/modals/InventoryFormModal';
import { useFoodGuard } from '../../context/FoodGuardContext';
import type { InventoryItem } from '../../types';
import { exportToCsv } from '../../utils/csvExport';
import {
  computeFreshnessStatus,
  computeStockStatus,
  formatDisplayDate,
} from '../../utils/dateAndFormat';

type SortField =
  | 'productName'
  | 'category'
  | 'batchId'
  | 'quantity'
  | 'storageLocation'
  | 'expiryDate';

export const InventoryPage: React.FC = () => {
  const {
    inventory,
    settings,
    globalSearch,
    addInventoryItem,
    updateInventoryItem,
    deleteInventoryItem,
    pushToast,
  } = useFoodGuard();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [freshnessFilter, setFreshnessFilter] = useState('All');
  const [stockFilter, setStockFilter] = useState('All');
  const [sortField, setSortField] = useState<SortField>('expiryDate');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [detailItem, setDetailItem] = useState<InventoryItem | null>(null);

  const prefs = settings.inventoryPreferences;
  const effectiveSearch = (search || globalSearch).trim().toLowerCase();

  const summary = useMemo(() => {
    let lowOrVeryLow = 0;
    let expiringOrExpired = 0;
    let totalUnits = 0;

    inventory.forEach((item) => {
      totalUnits += item.quantity;
      const f = computeFreshnessStatus(item.expiryDate, prefs);
      const s = computeStockStatus(item.quantity, item.minThreshold, prefs);
      if (s === 'Low' || s === 'Very Low' || s === 'Out of Stock') lowOrVeryLow += 1;
      if (f === 'Warning' || f === 'Critical' || f === 'Expired') expiringOrExpired += 1;
    });

    return {
      batches: inventory.length,
      totalUnits,
      lowOrVeryLow,
      expiringOrExpired,
    };
  }, [inventory, prefs]);

  const filtered = useMemo(() => {
    const list = inventory.filter((item) => {
      const f = computeFreshnessStatus(item.expiryDate, prefs);
      const s = computeStockStatus(item.quantity, item.minThreshold, prefs);
      const matchQuery =
        !effectiveSearch ||
        item.productName.toLowerCase().includes(effectiveSearch) ||
        item.batchId.toLowerCase().includes(effectiveSearch) ||
        item.supplier.toLowerCase().includes(effectiveSearch) ||
        item.storageLocation.toLowerCase().includes(effectiveSearch);
      const matchCat = categoryFilter === 'All' || item.category === categoryFilter;
      const matchFresh = freshnessFilter === 'All' || f === freshnessFilter;
      const matchStock = stockFilter === 'All' || s === stockFilter;
      return matchQuery && matchCat && matchFresh && matchStock;
    });

    list.sort((a, b) => {
      const cmp =
        sortField === 'quantity'
          ? a.quantity - b.quantity
          : String(a[sortField]).localeCompare(String(b[sortField]));
      return sortDir === 'asc' ? cmp : -cmp;
    });

    return list;
  }, [
    inventory,
    effectiveSearch,
    categoryFilter,
    freshnessFilter,
    stockFilter,
    sortField,
    sortDir,
    prefs,
  ]);

  const paged = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page]);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('asc');
    }
    setPage(1);
  };

  const handleExportCsv = () => {
    exportToCsv(
      'foodguard-inventory',
      [
        'Product Name',
        'SKU',
        'Category',
        'Batch ID',
        'Lot Number',
        'Quantity',
        'Unit',
        'Storage Zone',
        'Shelf',
        'Manufacturing Date',
        'Expiry Date',
        'Freshness Status',
        'Stock Status',
        'Supplier',
      ],
      filtered.map((item) => [
        item.productName,
        item.sku,
        item.category,
        item.batchId,
        item.lotNumber,
        item.quantity,
        item.unit,
        item.storageLocation,
        item.shelfCode,
        item.manufacturingDate,
        item.expiryDate,
        computeFreshnessStatus(item.expiryDate, prefs),
        computeStockStatus(item.quantity, item.minThreshold, prefs),
        item.supplier,
      ])
    );
    pushToast({
      type: 'success',
      title: 'Inventory CSV exported',
      description: `${filtered.length} batch records downloaded.`,
    });
  };

  return (
    <div className="space-y-5">
      {/* Summary Strip */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <div className="rounded-lg border border-[#E4E7EC] bg-white px-4 py-3.5">
          <p className="text-[11px] font-medium uppercase tracking-wider text-[#5C6470]">
            Active Batches
          </p>
          <p className="mt-1 text-xl font-semibold text-[#181B20] tabular-nums">
            {summary.batches}
          </p>
        </div>
        <div className="rounded-lg border border-[#E4E7EC] bg-white px-4 py-3.5">
          <p className="text-[11px] font-medium uppercase tracking-wider text-[#5C6470]">
            Total Stock Volume
          </p>
          <p className="mt-1 text-xl font-semibold text-[#181B20] tabular-nums">
            {summary.totalUnits.toLocaleString()} units
          </p>
        </div>
        <div className="rounded-lg border border-[#E4E7EC] bg-white px-4 py-3.5">
          <p className="text-[11px] font-medium uppercase tracking-wider text-[#5C6470]">
            Low / Very Low Stock
          </p>
          <p className="mt-1 text-xl font-semibold text-[#9A5B13] tabular-nums">
            {summary.lowOrVeryLow}
          </p>
        </div>
        <div className="rounded-lg border border-[#E4E7EC] bg-white px-4 py-3.5">
          <p className="text-[11px] font-medium uppercase tracking-wider text-[#5C6470]">
            Expiring / Expired
          </p>
          <p className="mt-1 text-xl font-semibold text-[#A62B2B] tabular-nums">
            {summary.expiringOrExpired}
          </p>
        </div>
      </div>

      {/* Main Table Card */}
      <div className="rounded-lg border border-[#E4E7EC] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E7EC] px-4 py-3.5">
          <div>
            <h2 className="text-sm font-semibold text-[#181B20]">Inventory Batch Registry</h2>
            <p className="text-xs text-[#5C6470]">
              Add, inspect, update, and filter food batches across all warehouse zones
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#D0D5DD] bg-white px-3 text-xs font-medium text-[#343B46] hover:bg-[#F9FAFB]"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingItem(null);
                setFormOpen(true);
              }}
              className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#245C3E] px-3.5 text-xs font-medium text-white hover:bg-[#1D4B32]"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Product
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2.5 border-b border-[#F2F4F7] px-4 py-3">
          <div className="relative flex-1 min-w-[210px]">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8B95A5]" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by product, batch ID, supplier, or zone..."
              className="h-8 w-full rounded-md border border-[#E4E7EC] bg-[#F9FAFB] pl-8 pr-3 text-xs text-[#181B20] focus:border-[#245C3E] focus:bg-white focus:outline-none"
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

          <select
            value={stockFilter}
            onChange={(e) => {
              setStockFilter(e.target.value);
              setPage(1);
            }}
            className="h-8 rounded-md border border-[#E4E7EC] bg-white px-2.5 text-xs text-[#343B46] focus:border-[#245C3E] focus:outline-none"
          >
            <option value="All">All Stock Levels</option>
            <option value="In Stock">In Stock</option>
            <option value="Low">Low</option>
            <option value="Very Low">Very Low</option>
            <option value="Out of Stock">Out of Stock</option>
          </select>

          {(search || categoryFilter !== 'All' || freshnessFilter !== 'All' || stockFilter !== 'All') && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setCategoryFilter('All');
                setFreshnessFilter('All');
                setStockFilter('All');
                setPage(1);
              }}
              className="text-xs font-medium text-[#245C3E] hover:underline"
            >
              Reset
            </button>
          )}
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
                <th className="px-3 py-2.5">Batch / Lot</th>
                <th className="px-3 py-2.5">
                  <button
                    type="button"
                    onClick={() => toggleSort('quantity')}
                    className="inline-flex items-center gap-1 hover:text-[#181B20]"
                  >
                    Quantity <ArrowDownUp className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3 py-2.5">
                  <button
                    type="button"
                    onClick={() => toggleSort('storageLocation')}
                    className="inline-flex items-center gap-1 hover:text-[#181B20]"
                  >
                    Location <ArrowDownUp className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3 py-2.5">
                  <button
                    type="button"
                    onClick={() => toggleSort('expiryDate')}
                    className="inline-flex items-center gap-1 hover:text-[#181B20]"
                  >
                    Expiry Date <ArrowDownUp className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3 py-2.5">Freshness</th>
                <th className="px-3 py-2.5">Stock</th>
                <th className="px-4 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2F4F7]">
              {paged.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-10 text-center text-xs text-[#5C6470]">
                    No inventory batches match your search or filters.
                  </td>
                </tr>
              ) : (
                paged.map((item) => {
                  const freshness = computeFreshnessStatus(item.expiryDate, prefs);
                  const stock = computeStockStatus(item.quantity, item.minThreshold, prefs);
                  return (
                    <tr key={item.id} className="hover:bg-[#F9FAFB]">
                      <td className="px-4 py-2.5">
                        <p className="font-medium text-[#181B20]">{item.productName}</p>
                        <p className="text-[11px] text-[#8B95A5]">{item.supplier}</p>
                      </td>
                      <td className="px-3 py-2.5 text-[#5C6470]">{item.category}</td>
                      <td className="px-3 py-2.5">
                        <p className="font-mono text-[11px] font-medium text-[#181B20]">
                          {item.batchId}
                        </p>
                        <p className="font-mono text-[10px] text-[#8B95A5]">{item.lotNumber}</p>
                      </td>
                      <td className="px-3 py-2.5 tabular-nums">
                        <span className="font-medium text-[#181B20]">
                          {item.quantity} {item.unit}
                        </span>
                        <span className="block text-[10px] text-[#8B95A5]">
                          Min {item.minThreshold} {item.unit}
                        </span>
                      </td>
                      <td className="px-3 py-2.5">
                        <p className="text-[#181B20]">{item.storageLocation}</p>
                        <p className="font-mono text-[10px] text-[#8B95A5]">{item.shelfCode}</p>
                      </td>
                      <td className="px-3 py-2.5 tabular-nums text-[#343B46]">
                        {formatDisplayDate(item.expiryDate)}
                      </td>
                      <td className="px-3 py-2.5">
                        <StatusBadge label={freshness} />
                      </td>
                      <td className="px-3 py-2.5">
                        <StatusBadge label={stock} />
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setDetailItem(item)}
                            className="rounded p-1.5 text-[#5C6470] hover:bg-[#F2F4F7] hover:text-[#181B20]"
                            title="View details"
                            aria-label="View details"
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
                            title="Edit product"
                            aria-label="Edit product"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteInventoryItem(item.id)}
                            className="rounded p-1.5 text-[#5C6470] hover:bg-[#FBF0F0] hover:text-[#A62B2B]"
                            title="Delete product"
                            aria-label="Delete product"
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

        <Pagination
          currentPage={page}
          totalItems={filtered.length}
          pageSize={pageSize}
          onPageChange={setPage}
        />
      </div>

      <InventoryFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingItem(null);
        }}
        initialItem={editingItem}
        defaultZone={settings.warehouse.defaultZone}
        onSave={(data, existingId) => {
          if (existingId) {
            updateInventoryItem({ ...data, id: existingId });
          } else {
            addInventoryItem(data);
          }
        }}
      />

      <InventoryDetailsModal
        item={detailItem}
        onClose={() => setDetailItem(null)}
        onEdit={(item) => {
          setEditingItem(item);
          setFormOpen(true);
        }}
        onDelete={deleteInventoryItem}
      />
    </div>
  );
};
