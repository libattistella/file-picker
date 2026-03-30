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
    isAncestorSelected = false,
    kbStatus,
    isKbLoading,
    removingPath,
    onRemove,
  }: ResourceTreeNodeProps) => {
    const { isPaired, knowledgeBaseId } = useResourcesContext();

    const [isOpen, setIsOpen] = useState<boolean>(false);

    const prefetch = usePrefetchResources();

    const isFolder = resource.inodeType === "directory";
    const isSelfSelected = selection.isSelected(resource.resourceId);
    const disableChildren = isAncestorSelected || (isFolder && isSelfSelected);

    const { data, isLoading } = useResources({
      connectionId,
      resourceId: resource.resourceId,
      enabled: isFolder && isOpen,
    });

    // Lazy loading KB children only when paired and this folder is open
    const { map: childKbStatusMap, isLoading: childKbLoading } = useKBStatusMap(
      knowledgeBaseId,
      resource.inodePath.path,
      isPaired && isFolder && isOpen,
    );

    const children = useMemo(
      () => data?.pages.flatMap((p) => p.data) ?? [],
      [data],
    );

    const handleToggleExpand = useCallback(() => {
      setIsOpen((prev) => !prev);
    }, []);

    const handleMouseEnter = useCallback(() => {
      if (isFolder && !isOpen) {
        prefetch(connectionId, resource.resourceId);
      }
    }, [isFolder, isOpen, prefetch, connectionId, resource.resourceId]);

    return (
      <>
        <ResourceItem
          resource={resource}
          depth={depth}
          isExpanded={isOpen}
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

        {isFolder && isOpen && (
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
            ) : children.length === 0 ? (
              <p
                className="py-2 text-xs text-muted-foreground"
                style={{ paddingLeft: `${12 + (depth + 1) * 16 + 48}px` }}
              >
                This folder is empty
              </p>
            ) : (
              children.map((child) => (
                <ResourceTreeNode
                  key={child.resourceId}
                  resource={child}
                  depth={depth + 1}
                  connectionId={connectionId}
                  selection={selection}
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
