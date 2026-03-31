import { Resource } from "@/types";
import { SelectionState } from "../../types";
import type { TreeFilter } from "../../hooks/useTreeFilter";

export interface ResourceTreeNodeProps {
  resource: Resource;
  depth: number;
  connectionId: string;
  selection: SelectionState;
  treeFilter: TreeFilter;
  isAncestorSelected?: boolean;
  kbStatus?: string | null;
  isKbLoading?: boolean;
  removingPath?: string;
  onRemove: (resource: Resource) => void;
}