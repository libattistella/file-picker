import { Resource } from "@/types";

export interface SelectionState {
  selectedIds: Set<string>;
  batchStatus: "none" | "all-indexed" | "all-deindexed" | "mixed";
  selectedCount: number;
  toggle: (resourceId: string) => void;
  clear: () => void;
  isSelected: (resourceId: string) => boolean;
  isChildOfSelected: (resource: Resource) => boolean;
}
