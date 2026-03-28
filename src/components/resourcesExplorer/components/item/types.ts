import { Resource } from "@/types";

export interface ResourceItemProps {
  resource: Resource;
  isSelected: boolean;
  isDisabled: boolean;
  onToggleSelect: (resourceId: string) => void;
  onNavigate: (resource: Resource) => void;
  onPrefetch: (resource: Resource) => void;
  onAdd: (resource: Resource) => void;
  onRemove: (resource: Resource) => void;
}
