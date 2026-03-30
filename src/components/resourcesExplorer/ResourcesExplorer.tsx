"use client";

import {
  useConnections,
  useResources,
  useKBStatusMap,
  useRemoveKBResource,
} from "@/hooks";
import { useCallback, useMemo, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Checkbox } from "@/components/ui/checkbox";
import type { Resource } from "@/types";
import {
  ResourceTreeNode,
  ResourcesActions,
  KnowledgeBaseStatus,
  CreateKBDialog,
} from "./components";
import { useResourceSelection } from "./useResourceSelection";
import { ResourcesEmptyState } from "./EmptyState";
import { useResourcesContext } from "./context";
import { filterConnectionSourceIds } from "./helpers";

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

  const { isPaired, isCreating, createKBAndSync, knowledgeBaseId } =
    useResourcesContext();

  const removeKBResource = useRemoveKBResource();
  const removingPath = removeKBResource.isPending
    ? removeKBResource.variables?.resourcePath
    : undefined;

  const { map: rootKbStatusMap, isLoading: rootKbLoading } = useKBStatusMap(
    knowledgeBaseId,
    "/",
    isPaired,
  );

  const [modalOpen, setModalOpen] = useState<boolean>(false);

  const handleRemove = useCallback(
    (resource: Resource) => {
      if (!knowledgeBaseId) return;
      removeKBResource.mutate({
        knowledgeBaseId,
        resourcePath: resource.inodePath.path,
      });
    },
    [knowledgeBaseId, removeKBResource],
  );

  const handleBatchAdd = useCallback(() => {
    setModalOpen(true);
  }, []);

  const handleModalConfirm = useCallback(
    async (name: string) => {
      if (!connectionId) return;

      const sourceIds = filterConnectionSourceIds(
        selection.selectedResources,
        allResources,
        selection.selectAll,
      );

      try {
        await createKBAndSync({
          name,
          connectionId,
          connectionSourceIds: sourceIds,
        });

        selection.clear();
        setModalOpen(false);
      } catch (err) {
        console.error("Failed to create/sync KB:", err);
      }
    },
    [connectionId, selection, allResources, createKBAndSync],
  );

  const handleModalCancel = useCallback(() => {
    setModalOpen(false);
  }, []);

  return (
    <div className="flex flex-col flex-1 h-full overflow-hidden">
      <KnowledgeBaseStatus />
      {allResources.length > 0 && !isPaired && (
        <div className="flex items-center gap-3 px-3 py-3 mb-1 border-b">
          <Checkbox
            checked={selection.selectAll}
            onCheckedChange={selection.toggleSelectAll}
          />
          <span className="text-sm font-medium text-muted-foreground">
            Select all
          </span>
        </div>
      )}
      <div className="flex-1 overflow-y-auto p-4">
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
                  kbStatus={
                    isPaired
                      ? rootKbStatusMap.get(resource.inodePath.path)
                      : undefined
                  }
                  isKbLoading={isPaired && rootKbLoading}
                  removingPath={removingPath}
                />
              ))}

            {allResources.length === 0 && (
              <ResourcesEmptyState message="No resources found." />
            )}
          </div>
        )}
      </div>
      {!isPaired && (
        <>
          <ResourcesActions
            selectedCount={selection.selectedCount}
            selectAll={selection.selectAll}
            onBatchAdd={handleBatchAdd}
          />
          <CreateKBDialog
            open={modalOpen}
            loading={isCreating}
            onConfirm={handleModalConfirm}
            onCancel={handleModalCancel}
          />
        </>
      )}
    </div>
  );
};
