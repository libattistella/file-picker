"use client";

import { useConnections, usePrefetchResources, useResources } from "@/hooks";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import type { Resource } from "@/types";
import {
  ResourceItem,
  ResourcesActions,
  ResourcesBreadcrumb,
  type BreadcrumbSegment,
} from "./components";
import { useResourceSelection } from "./useResourceSelection";
import { getDisplayName } from "./helpers";
import { ResourcesEmptyState } from "./EmptyState";

export const ResourcesExplorer = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentPath = searchParams.get("path") ?? "";
  const connectionIdParam = searchParams.get("connection") ?? null;

  const { data: connectionsData } = useConnections();
  const connections = connectionsData?.data ?? [];

  const connectionId =
    connectionIdParam ?? connections[0]?.connectionId ?? null;

  const resourceId = currentPath || null;

  const {
    data: resourcePages,
    isLoading,
    isPending,
  } = useResources({
    connectionId,
    resourceId,
  });

  const prefetch = usePrefetchResources();

  const trail = useMemo((): BreadcrumbSegment[] => {
    const raw = searchParams.get("trail");
    if (!raw) return [];
    try {
      return JSON.parse(raw) as BreadcrumbSegment[];
    } catch {
      return [];
    }
  }, [searchParams]);

  const allResources = useMemo(
    () => resourcePages?.pages.flatMap((page) => page.data) ?? [],
    [resourcePages],
  );

  const selection = useResourceSelection(allResources);

  const handlePrefetch = useCallback(
    (resource: Resource) => {
      if (resource.inodeType === "directory" && connectionId) {
        prefetch(connectionId, resource.resourceId);
      }
    },
    [connectionId, prefetch],
  );

  const navigateToFolder = useCallback(
    (folder: Resource) => {
      const label = getDisplayName(folder);
      const nextTrail: BreadcrumbSegment[] = [
        ...trail,
        { id: folder.resourceId, label },
      ];
      const params = new URLSearchParams(searchParams.toString());
      params.set("path", folder.resourceId);
      params.set("trail", JSON.stringify(nextTrail));
      router.push(`?${params.toString()}`);
      selection.clear();
    },
    [router, searchParams, selection, trail],
  );

  const navigateBreadcrumb = useCallback(
    (index: number | null) => {
      const params = new URLSearchParams(searchParams.toString());
      if (index === null) {
        params.delete("path");
        params.delete("trail");
      } else {
        const segment = trail[index];
        const trimmedTrail = trail.slice(0, index + 1);
        params.set("path", segment.id);
        params.set("trail", JSON.stringify(trimmedTrail));
      }
      router.push(`?${params.toString()}`);
      selection.clear();
    },
    [router, searchParams, selection, trail],
  );

  const handleAdd = useCallback((resource: Resource) => {
    console.log("Add resource:", resource.resourceId);
  }, []);

  const handleRemove = useCallback((resource: Resource) => {
    console.log("Remove resource:", resource.resourceId);
  }, []);

  const handleBatchAdd = useCallback(() => {
    const selected = allResources.filter((r) =>
      selection.selectedIds.has(r.resourceId),
    );
    console.log(
      "Batch add:",
      selected.map((r) => r.resourceId),
    ); // TODO: replace with actual add logic
    selection.clear();
  }, [allResources, selection]);

  const handleBatchRemove = useCallback(() => {
    const selected = allResources.filter((r) =>
      selection.selectedIds.has(r.resourceId),
    );
    console.log(
      "Batch remove:",
      selected.map((r) => r.resourceId),
    ); // TODO: replace with actual remove logic
    selection.clear();
  }, [allResources, selection]);

  return (
    <div className="flex flex-col flex-1 h-full overflow-hidden">
      <div className="px-4 py-3 border-b shrink-0">
        <ResourcesBreadcrumb trail={trail} onNavigate={navigateBreadcrumb} />
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {isLoading || isPending ? (
          <div className="flex flex-col gap-1">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3 px-3 py-2">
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
          <div className="flex flex-col gap-1">
            {allResources.map((resource) => (
              <ResourceItem
                key={resource.resourceId}
                resource={resource}
                isSelected={selection.isSelected(resource.resourceId)}
                isDisabled={selection.isChildOfSelected(resource)}
                onToggleSelect={selection.toggle}
                onNavigate={navigateToFolder}
                onPrefetch={handlePrefetch}
                onAdd={handleAdd}
                onRemove={handleRemove}
              />
            ))}

            {allResources.length === 0 && (
              <ResourcesEmptyState message="No resources found in this folder." />
            )}
          </div>
        )}
      </div>

      <ResourcesActions
        batchStatus={selection.batchStatus}
        selectedCount={selection.selectedCount}
        onBatchAdd={handleBatchAdd}
        onBatchRemove={handleBatchRemove}
      />
    </div>
  );
};
