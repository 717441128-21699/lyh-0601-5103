import { ReactNode, useState, useMemo, forwardRef, HTMLAttributes, TdHTMLAttributes, ThHTMLAttributes } from 'react';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from './Button';

export interface TableColumn<T> {
  key: string;
  title: string;
  dataIndex?: keyof T;
  width?: string | number;
  align?: 'left' | 'center' | 'right';
  render?: (record: T, index: number) => ReactNode;
  sorter?: (a: T, b: T) => number;
}

interface TableProps<T> {
  columns: TableColumn<T>[];
  data: T[];
  rowKey?: keyof T | ((record: T) => string);
  loading?: boolean;
  pagination?: boolean;
  pageSize?: number;
  showSizeChanger?: boolean;
  pageSizeOptions?: number[];
  emptyText?: ReactNode;
  className?: string;
  onRowClick?: (record: T, index: number) => void;
}

export const TableHeader = forwardRef<HTMLTableSectionElement, HTMLAttributes<HTMLTableSectionElement>>(
  ({ className, ...props }, ref) => (
    <thead ref={ref} className={cn(className)} {...props} />
  ),
);
TableHeader.displayName = 'TableHeader';

export const TableBody = forwardRef<HTMLTableSectionElement, HTMLAttributes<HTMLTableSectionElement>>(
  ({ className, ...props }, ref) => (
    <tbody ref={ref} className={cn(className)} {...props} />
  ),
);
TableBody.displayName = 'TableBody';

export const TableRow = forwardRef<HTMLTableRowElement, HTMLAttributes<HTMLTableRowElement>>(
  ({ className, ...props }, ref) => (
    <tr ref={ref} className={cn(className)} {...props} />
  ),
);
TableRow.displayName = 'TableRow';

export const TableHead = forwardRef<HTMLTableCellElement, ThHTMLAttributes<HTMLTableCellElement>>(
  ({ className, ...props }, ref) => (
    <th ref={ref} className={cn(className)} {...props} />
  ),
);
TableHead.displayName = 'TableHead';

export const TableCell = forwardRef<HTMLTableCellElement, TdHTMLAttributes<HTMLTableCellElement>>(
  ({ className, ...props }, ref) => (
    <td ref={ref} className={cn(className)} {...props} />
  ),
);
TableCell.displayName = 'TableCell';

function DataTable<T extends Record<string, unknown>>({
  columns,
  data,
  rowKey = 'id' as keyof T,
  loading = false,
  pagination = true,
  pageSize: initialPageSize = 10,
  showSizeChanger = false,
  pageSizeOptions = [10, 20, 50, 100],
  emptyText = '暂无数据',
  className,
  onRowClick,
}: TableProps<T>) {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc' | null>(null);

  const sortedData = useMemo(() => {
    if (!sortKey || !sortOrder) return data;
    const column = columns.find((c) => c.key === sortKey);
    if (!column?.sorter) return data;
    const sorted = [...data].sort(column.sorter);
    return sortOrder === 'asc' ? sorted : sorted.reverse();
  }, [data, sortKey, sortOrder, columns]);

  const pagedData = useMemo(() => {
    if (!pagination) return sortedData;
    const start = (currentPage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, currentPage, pageSize, pagination]);

  const totalPages = Math.ceil(sortedData.length / pageSize);

  const handleSort = (column: TableColumn<T>) => {
    if (!column.sorter) return;
    if (sortKey !== column.key) {
      setSortKey(column.key);
      setSortOrder('asc');
    } else if (sortOrder === 'asc') {
      setSortOrder('desc');
    } else {
      setSortKey(null);
      setSortOrder(null);
    }
  };

  const getRowKey = (record: T, index: number): string => {
    if (typeof rowKey === 'function') {
      return rowKey(record);
    }
    return String(record[rowKey] ?? index);
  };

  const handlePageSizeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setPageSize(Number(e.target.value));
    setCurrentPage(1);
  };

  const renderPagination = () => {
    if (!pagination) return null;
    if (sortedData.length === 0) return null;

    return (
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-4 py-3 border-t border-gray-100 dark:border-primary-700">
        <div className="text-sm text-gray-500 dark:text-gray-400">
          共 <span className="font-medium text-primary-700 dark:text-white">{sortedData.length}</span> 条
        </div>
        <div className="flex items-center gap-2">
          {showSizeChanger && (
            <select
              value={pageSize}
              onChange={handlePageSizeChange}
              className="input !py-1.5 !w-auto !px-2 text-xs"
            >
              {pageSizeOptions.map((size) => (
                <option key={size} value={size}>
                  {size} 条/页
                </option>
              ))}
            </select>
          )}
          <div className="flex items-center gap-1">
            <Button
              variant="secondary"
              size="sm"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(1)}
              className="!p-1.5"
            >
              <ChevronsLeft className="w-4 h-4" />
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="!p-1.5"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <span className="px-3 text-sm text-gray-600 dark:text-gray-300">
              {currentPage} / {totalPages || 1}
            </span>
            <Button
              variant="secondary"
              size="sm"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="!p-1.5"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage(totalPages)}
              className="!p-1.5"
            >
              <ChevronsRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    );
  };

  const alignClasses = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right',
  };

  return (
    <div className={cn('overflow-hidden card', className)}>
      <div className="overflow-x-auto">
        <table className="table">
          <thead>
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  style={{ width: column.width }}
                  className={cn(
                    alignClasses[column.align || 'left'],
                    column.sorter && 'cursor-pointer select-none hover:bg-primary-100/50 dark:hover:bg-primary-600/50'
                  )}
                  onClick={() => handleSort(column)}
                >
                  <div className="flex items-center gap-1" style={{ justifyContent: column.align === 'center' ? 'center' : column.align === 'right' ? 'flex-end' : 'flex-start' }}>
                    {column.title}
                    {column.sorter && sortKey === column.key && (
                      <span className="text-xs">
                        {sortOrder === 'asc' ? '↑' : sortOrder === 'desc' ? '↓' : '↕'}
                      </span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={columns.length} className="text-center py-12">
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                    <span className="text-sm text-gray-500 dark:text-gray-400">加载中...</span>
                  </div>
                </td>
              </tr>
            )}
            {!loading && pagedData.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="text-center py-12">
                  <div className="text-sm text-gray-500 dark:text-gray-400">{emptyText}</div>
                </td>
              </tr>
            )}
            {!loading &&
              pagedData.map((record, index) => {
                const actualIndex = (currentPage - 1) * pageSize + index;
                return (
                  <tr
                    key={getRowKey(record, actualIndex)}
                    className={cn(onRowClick && 'cursor-pointer')}
                    onClick={() => onRowClick?.(record, actualIndex)}
                  >
                    {columns.map((column) => (
                      <td
                        key={column.key}
                        className={alignClasses[column.align || 'left']}
                      >
                        {column.render
                          ? column.render(record, actualIndex)
                          : column.dataIndex
                          ? String(record[column.dataIndex] ?? '')
                          : null}
                      </td>
                    ))}
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>
      {renderPagination()}
    </div>
  );
}

export const Table = Object.assign(DataTable, {
  Header: TableHeader,
  Body: TableBody,
  Row: TableRow,
  Head: TableHead,
  Cell: TableCell,
});

export default Table;
