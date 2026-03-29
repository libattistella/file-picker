import { Resource } from "@/types";
import { SelectionState } from "../../types";

export interface ResourceItemProps {
  resource: Resource;
  depth?: number;
  isSelected: boolean;
  isDisabled: boolean;
  isExpanded?: boolean;
  onToggleSelect: (resourceId: string) => void;
  onToggleExpand?: (resourceId: string) => void;
  onRemove: (resource: Resource) => void;
  onMouseEnter?: () => void;
}

export interface ResourceTreeNodeProps {
  resource: Resource;
  depth: number;
  connectionId: string;
  selection: SelectionState;
  isAncestorSelected?: boolean;
  onRemove: (resource: Resource) => void;
}
