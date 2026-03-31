"use client";

import { memo, useCallback, useState, useMemo } from "react";
import { useResources, usePrefetchResources, useKBStatusMap } from "@/hooks";
import { Skeleton } from "@/components/ui/skeleton";
import { ResourceItem } from "../item";
import { ResourceTreeNodeProps } from "./types";
import { useResourcesContext } from "../../context";

export const ResourceTreeNode = memo(
  ({
    resource,
    depth,
    connectionId,
    selection,
    treeFilter,
    isAncestorSelected = false,
    kbStatus,
    isKbLoading,
    removingPath,
    onRemove,
  }: ResourceTreeNodeProps) => {
    const { isPaired, knowledgeBaseId } = useResourcesContext();

    const [isUserOpen, setIsUserOpen] = useState<boolean>(false);

    const prefetch = usePrefetchResources();

    const isFolder = resource.inodeType === "directory";
    const isSelfSelected = selection.isSelected(resource.resourceId);
    const disableChildren = isAncestorSelected || (isFolder && isSelfSelected);

    // Auto-expand folders whose cached descendants match the active filter
    const shouldAutoExpand =
      treeFilter.isFilterActive &&
      isFolder &&
      treeFilter.hasMatchingDescendant(resource);

    const effectivelyOpen = isUserOpen || shouldAutoExpand;

    const { data, isLoading } = useResources({
      connectionId,
      resourceId: resource.resourceId,
      enabled: isFolder && effectivelyOpen,
    });

    // Lazy loading KB children only when paired and this folder is open
    const { map: childKbStatusMap, isLoading: childKbLoading } = useKBStatusMap(
      knowledgeBaseId,
      resource.inodePath.path,
      isPaired && isFolder && effectivelyOpen,
    );

    const allChildren = useMemo(
      () => data?.pages.flatMap((p) => p.data) ?? [],
      [data],
    );

    // Apply tree filter to children when a search/status filter is active
    const visibleChildren = useMemo(() => {
      if (!treeFilter.isFilterActive) return allChildren;
      return allChildren.filter(treeFilter.shouldShow);
    }, [allChildren, treeFilter]);

    const handleToggleExpand = useCallback(() => {
      setIsUserOpen((prev) => !prev);
    }, []);

    const handleMouseEnter = useCallback(() => {
      if (isFolder && !effectivelyOpen) {
        prefetch(connectionId, resource.resourceId);
      }
    }, [isFolder, effectivelyOpen, prefetch, connectionId, resource.resourceId]);

    return (
      <>
        <ResourceItem
          resource={resource}
          depth={depth}
          isExpanded={effectivelyOpen}
          isSelected={isSelfSelected}
          isDisabled={isAncestorSelected}
          onToggleSelect={selection.toggle}
          onToggleExpand={handleToggleExpand}
          onRemove={onRemove}
          onMouseEnter={handleMouseEnter}
          kbStatus={kbStatus}
          isKbLoading={isKbLoading}
          isRemoving={removingPath === resource.inodePath.path}
        />

        {isFolder && effectivelyOpen && (
          <>
            {isLoading ? (
              <div className="flex flex-col gap-1">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 py-2"
                    style={{ paddingLeft: `${12 + (depth + 1) * 16}px` }}
                  >
                    <Skeleton className="h-4 w-4 rounded-sm shrink-0" />
                    <Skeleton className="h-4 w-4 rounded-sm shrink-0" />
                    <Skeleton className="h-4 w-4 rounded-sm shrink-0" />
                    <Skeleton
                      className="h-4 rounded-md"
                      style={{ width: `${50 + ((i * 17) % 30)}%` }}
                    />
                  </div>
                ))}
              </div>
            ) : visibleChildren.length === 0 ? (
              <p
                className="py-2 text-xs text-muted-foreground"
                style={{ paddingLeft: `${12 + (depth + 1) * 16 + 48}px` }}
              >
                {treeFilter.isFilterActive
                  ? "No matching resources in this folder"
                  : "This folder is empty"}
              </p>
            ) : (
              visibleChildren.map((child) => (
                <ResourceTreeNode
                  key={child.resourceId}
                  resource={child}
                  depth={depth + 1}
                  connectionId={connectionId}
                  selection={selection}
                  treeFilter={treeFilter}
                  isAncestorSelected={disableChildren}
                  onRemove={onRemove}
                  kbStatus={
                    isPaired
                      ? childKbStatusMap.get(child.inodePath.path)
                      : undefined
                  }
                  isKbLoading={isPaired && childKbLoading}
                  removingPath={removingPath}
                />
              ))
            )}
          </>
        )}
      </>
    );
  },
);

ResourceTreeNode.displayName = "ResourceTreeNode";
