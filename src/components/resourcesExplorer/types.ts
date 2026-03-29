export interface SelectionState {
  selectedIds: Set<string>;
  selectedCount: number;
  toggle: (resourceId: string) => void;
  clear: () => void;
  isSelected: (resourceId: string) => boolean;
}
