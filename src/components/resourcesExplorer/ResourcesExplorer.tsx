"use client";

import { useConnections, useResources } from "@/hooks";
import { useCallback, useMemo } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Checkbox } from "@/components/ui/checkbox";
import type { Resource } from "@/types";
import { ResourceTreeNode, ResourcesActions } from "./components";
import { useResourceSelection } from "./useResourceSelection";
import { ResourcesEmptyState } from "./EmptyState";

export const ResourcesExplorer = () => {
  const { data: connectionsData } = useConnections();
  const connections = connectionsData?.data ?? [];
  const connectionId = connections[0]?.connectionId ?? null;

  const {
    data: resourcePages,
    isLoading,
    isPending,
  } = useResources({
    connectionId,
    resourceId: null,
  });

  const allResources = useMemo(
    () => resourcePages?.pages.flatMap((page) => page.data) ?? [],
    [resourcePages],
  );

  const selection = useResourceSelection();

  const handleRemove = useCallback((resource: Resource) => {
    console.log("Remove resource:", resource.resourceId);
  }, []);

  const handleBatchAdd = useCallback(() => {
    console.log("Batch add:", Array.from(selection.selectedIds));
    selection.clear();
  }, [selection]);

  return (
    <div className="flex flex-col flex-1 h-full overflow-hidden">
      <div className="flex-1 overflow-y-auto p-4">
        {allResources.length > 0 && (
          <div className="flex items-center gap-3 px-2 sm:px-3 pb-3 mb-1 border-b">
            <Checkbox
              checked={selection.selectAll}
              onCheckedChange={selection.toggleSelectAll}
            />
            <span className="text-sm font-medium text-muted-foreground">
              Select all
            </span>
          </div>
        )}
        {isLoading || isPending ? (
          <div className="flex flex-col gap-1">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3 px-3 py-2">
                <Skeleton className="h-4 w-4 rounded-sm shrink-0" />
                <Skeleton className="h-4 w-4 rounded-sm shrink-0" />
                <Skeleton className="h-4 w-4 rounded-sm shrink-0" />
                <Skeleton
                  className="h-4 rounded-md"
                  style={{ width: `${55 + ((i * 17) % 35)}%` }}
                />
                <Skeleton className="h-5 w-16 rounded-full shrink-0 ml-auto" />
                <Skeleton className="h-6 w-16 rounded-md shrink-0" />
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-1 h-full">
            {connectionId &&
              allResources.map((resource) => (
                <ResourceTreeNode
                  key={resource.resourceId}
                  resource={resource}
                  depth={0}
                  connectionId={connectionId}
                  selection={selection}
                  isAncestorSelected={selection.selectAll}
                  onRemove={handleRemove}
                />
              ))}

            {allResources.length === 0 && (
              <ResourcesEmptyState message="No resources found." />
            )}
          </div>
        )}
      </div>

      <ResourcesActions
        selectedCount={selection.selectedCount}
        selectAll={selection.selectAll}
        onBatchAdd={handleBatchAdd}
      />
    </div>
  );
};
