import React from 'react';
import { AlertCircle, Inbox } from 'lucide-react';
import { Button } from './Button';
import { Pagination } from './Pagination';

export interface Column<T> {
  header: string;
  accessorKey?: keyof T;
  accessor?: (row: T) => React.ReactNode;
  cell?: (row: T) => React.ReactNode;
  className?: string;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  isLoading?: boolean;
  emptyMessage?: string;
  /** When set, shown instead of the rows. */
  errorMessage?: string;
  onRetry?: () => void;
  page?: number;
  totalPages?: number;
  keyExtractor?: (row: T) => string;
  onPageChange?: (page: number) => void;
  onRowClick?: (row: T) => void;
}

export function DataTable<T>({
  columns,
  data,
  isLoading = false,
  emptyMessage = 'No records found.',
  errorMessage,
  onRetry,
  page = 1,
  totalPages = 1,
  keyExtractor,
  onPageChange,
  onRowClick,
}: DataTableProps<T>) {
  if (isLoading) {
    return (
      <div className="overflow-hidden panel">
        <div data-testid="data-table-skeleton" className="p-5 space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-14 rounded-2xl bg-mist-100 motion-safe:animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (errorMessage) {
    return (
      <div className="bg-red-50 p-8 rounded-[1.75rem] text-center space-y-3" role="alert">
        <AlertCircle className="w-8 h-8 mx-auto text-red-500" />
        <p className="text-red-700 font-medium">{errorMessage}</p>
        {onRetry && (
          <Button variant="secondary" size="sm" onClick={onRetry}>
            Retry
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="overflow-hidden panel">
      <div className="overflow-x-auto">
        <table className="block w-full text-left xl:table">
          <thead className="hidden border-b border-mist-200 text-[15px] text-brand-500 xl:table-header-group">
            <tr>
              {columns.map((col, idx) => (
                <th key={idx} className={`whitespace-nowrap px-4 py-4 font-medium ${col.header === 'Actions' ? 'text-right' : ''} first:pl-7 last:pr-7 ${col.className || ''}`}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="block divide-y divide-mist-200 xl:table-row-group">
            {data.length === 0 ? (
              <tr className="block xl:table-row">
                <td colSpan={columns.length} className="block px-6 py-16 text-center text-brand-500 xl:table-cell">
                  <Inbox className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p className="text-lg">{emptyMessage}</p>
                </td>
              </tr>
            ) : (
              data.map((row, rowIdx) => {
                const rowKey = keyExtractor ? keyExtractor(row) : rowIdx;
                return (
                  <tr
                    key={rowKey}
                    onClick={() => onRowClick && onRowClick(row)}
                    className={`block px-5 py-4 transition-colors sm:max-xl:grid sm:max-xl:grid-cols-2 sm:max-xl:gap-x-12 hover:bg-mist-50 xl:table-row ${
                      onRowClick ? 'cursor-pointer' : ''
                    }`}
                  >
                    {columns.map((col, colIdx) => (
                      // On phones each row is a card: the first cell is its title, the others show their column name
                      <td
                        key={colIdx}
                        data-label={col.header}
                        className={`flex items-center justify-between gap-4 py-1.5 text-[15px] before:shrink-0 before:text-brand-500 before:content-[attr(data-label)] first:before:hidden last:before:hidden sm:max-xl:last:col-span-2 xl:table-cell xl:px-4 xl:py-4 xl:before:hidden xl:first:pl-7 xl:last:pr-7 ${col.className || ''}`}
                      >
                        {col.cell
                          ? col.cell(row)
                          : col.accessor
                          ? col.accessor(row)
                          : col.accessorKey
                          ? (row[col.accessorKey] as React.ReactNode)
                          : null}
                      </td>
                    ))}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {onPageChange && (
        <Pagination page={page} totalPages={totalPages} onPageChange={onPageChange} />
      )}
    </div>
  );
}
