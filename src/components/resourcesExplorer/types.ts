import { Resource } from "@/types";

export interface SelectionState {
  selectedIds: Set<string>;
  selectedResources: Map<string, Resource>;
  selectedCount: number;
  selectAll: boolean;
  toggle: (resource: Resource) => void;
  clear: () => void;
  isSelected: (resourceId: string) => boolean;
  toggleSelectAll: () => void;
}
