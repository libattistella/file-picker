export interface ResourcesActionsProps {
  selectedCount: number;
  selectAll: boolean;
  onBatchAdd: () => void;
}

export interface CreateKBDialogProps {
  open: boolean;
  loading: boolean;
  onConfirm: (name: string) => void;
  onCancel: () => void;
}
