import type { SortField, SortDirection } from "../../hooks/useTableControls";

export interface TableHeaderSortIconProps {
  field: SortField;
  sortField: SortField;
  sortDirection: SortDirection;
}

export interface TableHeaderSortButtonProps {
  className?: string;
  field: SortField;
  label: string;
  sortField: SortField;
  sortDirection: SortDirection;
  onSort: (field: SortField) => void;
}

export interface TableHeaderProps {
  sortField: SortField;
  sortDirection: SortDirection;
  showSelectAll?: boolean;
  selectAll?: boolean;
  isPaired?: boolean;
  onSelectAll?: () => void;
  onSort: (field: SortField) => void;
}

export interface TableFooterProps {
  totalSize: number;
  totalFiles: number;
  totalIndexedFiles: number;
  totalErrorFiles: number;
}

export interface TableToolbarProps {
  search: string;
  statusFilter: string;
  onSearchChange: (value: string) => void;
  onStatusFilterChange: (value: string) => void;
}
