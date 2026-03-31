import { useCallback, useMemo, useState } from "react";
import { Resource } from "@/types";
import { SelectionState } from "../types";

export const useResourceSelection = (): SelectionState => {
  const [selectedResources, setSelectedResources] = useState<
    Map<string, Resource>
  >(new Map());
  const [selectAll, setSelectAll] = useState<boolean>(false);

  const toggle = useCallback((resource: Resource) => {
    setSelectedResources((prev) => {
      const next = new Map(prev);
      if (next.has(resource.resourceId)) {
        next.delete(resource.resourceId);
      } else {
        next.set(resource.resourceId, resource);
      }
      return next;
    });
  }, []);

  const clear = useCallback(() => {
    setSelectedResources(new Map());
    setSelectAll(false);
  }, []);

  const toggleSelectAll = useCallback(() => {
    setSelectAll((prev) => !prev);
  }, []);

  const isSelected = useCallback(
    (resourceId: string) => selectedResources.has(resourceId),
    [selectedResources],
  );

  const selectedIds = useMemo(
    () => new Set(selectedResources.keys()),
    [selectedResources],
  );

  return useMemo(
    () => ({
      selectedIds,
      selectedResources,
      selectAll,
      toggle,
      clear,
      isSelected,
      toggleSelectAll,
      selectedCount: selectedResources.size,
    }),
    [
      selectedIds,
      selectedResources,
      selectAll,
      toggle,
      clear,
      isSelected,
      toggleSelectAll,
    ],
  );
};
