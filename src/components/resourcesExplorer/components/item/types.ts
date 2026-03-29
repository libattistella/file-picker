import { Resource } from "@/types";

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
