import { Resource } from "@/types";
import { SelectionState } from "../../types";

export interface ResourceTreeNodeProps {
  resource: Resource;
  depth: number;
  connectionId: string;
  selection: SelectionState;
  isAncestorSelected?: boolean;
  kbStatus?: string | null;
  isKbLoading?: boolean;
  onRemove: (resource: Resource) => void;
}