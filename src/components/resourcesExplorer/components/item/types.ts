import { Resource } from "@/types";

export interface ResourceItemProps {
  resource: Resource;
  depth?: number;
  isSelected: boolean;
  isDisabled: boolean;
  isExpanded?: boolean;
  kbStatus?: string | null;
  isKbLoading?: boolean;
  isRemoving?: boolean;
  onToggleSelect: (resource: Resource) => void;
  onToggleExpand?: (resourceId: string) => void;
  onRemove: (resource: Resource) => void;
  onMouseEnter?: () => void;
}
