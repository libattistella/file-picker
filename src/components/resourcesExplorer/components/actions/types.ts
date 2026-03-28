import { SelectionState } from "../../types";

export interface ResourcesActionsProps {
  batchStatus: SelectionState["batchStatus"];
  selectedCount: number;
  onBatchAdd: () => void;
  onBatchRemove: () => void;
}
