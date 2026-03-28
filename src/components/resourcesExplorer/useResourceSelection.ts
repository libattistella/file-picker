import { useCallback, useMemo, useState } from "react";
import type { Resource } from "@/types";
import { SelectionState } from "./types";
import { isResourceIndexed } from "./helpers";

export const useResourceSelection = (
  allResources: Resource[],
): SelectionState => {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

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
  }, []);

  const isSelected = useCallback(
    (resourceId: string) => selectedIds.has(resourceId),
    [selectedIds],
  );

  const selectedFolderPaths = useMemo(() => {
    return allResources
      .filter(
        (r) => r.inodeType === "directory" && selectedIds.has(r.resourceId),
      )
      .map((r) => r.resourceId);
  }, [allResources, selectedIds]);

  const isChildOfSelected = useCallback(
    (resource: Resource) => {
      return selectedFolderPaths.some(
        (folderResourceId) =>
          folderResourceId !== resource.resourceId &&
          resource.resourceId.startsWith(folderResourceId),
      );
    },
    [selectedFolderPaths],
  );

  const batchStatus = useMemo((): SelectionState["batchStatus"] => {
    if (selectedIds.size === 0) return "none";

    const selectedResources = allResources.filter((r) =>
      selectedIds.has(r.resourceId),
    );
    if (selectedResources.length === 0) return "none";

    const allIndexed = selectedResources.every(isResourceIndexed);
    const allDeindexed = selectedResources.every((r) => !isResourceIndexed(r));

    if (allIndexed) return "all-indexed";
    if (allDeindexed) return "all-deindexed";
    return "mixed";
  }, [selectedIds, allResources]);

  return {
    selectedIds,
    toggle,
    clear,
    isSelected,
    isChildOfSelected,
    batchStatus,
    selectedCount: selectedIds.size,
  };
};
