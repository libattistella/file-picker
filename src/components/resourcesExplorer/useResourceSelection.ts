import { useCallback, useMemo, useState } from "react";
import { SelectionState } from "./types";

export const useResourceSelection = (): SelectionState => {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [selectAll, setSelectAll] = useState<boolean>(false);

  const toggle = useCallback((resourceId: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(resourceId)) {
        next.delete(resourceId);
      } else {
        next.add(resourceId);
      }
      return next;
    });
  }, []);

  const clear = useCallback(() => {
    setSelectedIds(new Set());
    setSelectAll(false);
  }, []);

  const toggleSelectAll = useCallback(() => {
    setSelectAll((prev) => !prev);
  }, []);

  const isSelected = useCallback(
    (resourceId: string) => selectedIds.has(resourceId),
    [selectedIds],
  );

  return useMemo(
    () => ({
      selectedIds,
      selectAll,
      toggle,
      clear,
      isSelected,
      toggleSelectAll,
      selectedCount: selectedIds.size,
    }),
    [selectedIds, selectAll, toggle, clear, isSelected, toggleSelectAll],
  );
};
