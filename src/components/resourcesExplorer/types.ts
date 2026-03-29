export interface SelectionState {
  selectedIds: Set<string>;
  selectedCount: number;
  selectAll: boolean;
  toggle: (resourceId: string) => void;
  clear: () => void;
  isSelected: (resourceId: string) => boolean;
  toggleSelectAll: () => void;
}
