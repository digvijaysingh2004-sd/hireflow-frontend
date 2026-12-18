import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

const buttonClass =
  'grid h-11 w-11 place-items-center rounded-full bg-mist-100 hover:bg-brand-950 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer';

export const Pagination: React.FC<PaginationProps> = ({ page, totalPages, onPageChange }) => {
  // Stay visible past the last page (e.g. its only row was deleted) so the user can go back.
  if (totalPages <= 1 && page <= 1) return null;

  return (
    <div className="flex items-center justify-between border-t border-mist-200 px-7 py-3 text-[15px] text-brand-500">
      <span>
        Page <strong className="font-semibold text-brand-950">{page}</strong> of{' '}
        <strong className="font-semibold text-brand-950">{Math.max(totalPages, 1)}</strong>
      </span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label="Previous page"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className={buttonClass}
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button
          type="button"
          aria-label="Next page"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          className={buttonClass}
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
