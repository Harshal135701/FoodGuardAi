import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
}) => {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const start = totalItems === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const end = Math.min(totalItems, currentPage * pageSize);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E4E7EC] px-4 py-3 text-xs text-[#5C6470]">
      <span className="tabular-nums">
        Showing <strong className="font-medium text-[#181B20]">{start}</strong>–
        <strong className="font-medium text-[#181B20]">{end}</strong> of{' '}
        <strong className="font-medium text-[#181B20]">{totalItems}</strong> records
      </span>

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          disabled={currentPage <= 1}
          className="inline-flex h-7 items-center gap-1 rounded border border-[#E4E7EC] bg-white px-2 font-medium text-[#343B46] transition-colors hover:bg-[#F9FAFB] disabled:cursor-not-allowed disabled:opacity-45"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          Prev
        </button>

        {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((page) => (
          <button
            key={page}
            type="button"
            onClick={() => onPageChange(page)}
            className={`inline-flex h-7 w-7 items-center justify-center rounded border text-xs font-medium tabular-nums transition-colors ${
              page === currentPage
                ? 'border-[#245C3E] bg-[#245C3E] text-white'
                : 'border-[#E4E7EC] bg-white text-[#343B46] hover:bg-[#F9FAFB]'
            }`}
          >
            {page}
          </button>
        ))}

        <button
          type="button"
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage >= totalPages}
          className="inline-flex h-7 items-center gap-1 rounded border border-[#E4E7EC] bg-white px-2 font-medium text-[#343B46] transition-colors hover:bg-[#F9FAFB] disabled:cursor-not-allowed disabled:opacity-45"
        >
          Next
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};
