"use client";

import {
  useConnections,
  useResources,
  useKBStatusMap,
  useKnowledgeBase,
  useRemoveKBResource,
} from "@/hooks";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import type { Resource } from "@/types";
import {
  ResourceTreeNode,
  ResourcesActions,
  KnowledgeBaseStatus,
  CreateKBDialog,
} from "./components";
import { TableToolbar, TableHeader, TableFooter } from "./components/table";
import { useResourceSelection, useTableControls, useTreeFilter } from "./hooks";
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

  const { isPaired, isCreating, createKBAndSync, knowledgeBaseId, syncStatus } =
    useResourcesContext();

  const { data: kbData } = useKnowledgeBase(isPaired ? knowledgeBaseId : null);

  const removeKBResource = useRemoveKBResource();
  const removingPath = removeKBResource.isPending
    ? removeKBResource.variables?.resourcePath
    : undefined;

  const { map: rootKbStatusMap, isLoading: rootKbLoading } = useKBStatusMap(
    knowledgeBaseId,
    "/",
    isPaired,
    syncStatus,
  );

  const tableControls = useTableControls();
  const { sortResources } = tableControls;

  const treeFilter = useTreeFilter({
    connectionId,
    search: tableControls.search,
    statusFilter: tableControls.statusFilter,
    isPaired,
    knowledgeBaseId,
  });

  const filtered = useMemo(
    () => sortResources(allResources.filter(treeFilter.shouldShow)),
    [allResources, treeFilter.shouldShow, sortResources],
  );

  const queryClient = useQueryClient();
  useEffect(() => {
    if (!knowledgeBaseId || !isPaired) return;
    setTimeout(() => {
      queryClient.refetchQueries({
        queryKey: ["knowledge-base", knowledgeBaseId],
      });
    }, 2_000);
  }, [rootKbStatusMap, knowledgeBaseId, isPaired, queryClient]);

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

      // Build the list of selected resource objects for optimistic updates
      const selectedResourceList = selection.selectAll
        ? allResources
        : Array.from(selection.selectedResources.values());

      try {
        await createKBAndSync({
          name,
          connectionId,
          connectionSourceIds: sourceIds,
          selectedResources: selectedResourceList,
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

  const footerStats = useMemo(() => {
    if (isPaired && kbData) {
      return {
        totalSize: kbData.totalSize,
        totalFiles: kbData.totalFiles,
        totalIndexedFiles: kbData.totalIndexedFiles,
        totalErrorFiles: kbData.totalErrorFiles,
      };
    }
    return {
      totalSize: 0,
      totalFiles: 0,
      totalIndexedFiles: 0,
      totalErrorFiles: 0,
    };
  }, [isPaired, kbData]);

  return (
    <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
      <KnowledgeBaseStatus />
      <div className="flex flex-col flex-1 min-h-0 overflow-hidden m-3 rounded-md border">
        <TableToolbar
          search={tableControls.search}
          onSearchChange={tableControls.setSearch}
          statusFilter={tableControls.statusFilter}
          onStatusFilterChange={tableControls.setStatusFilter}
        />
        <TableHeader
          sortField={tableControls.sortField}
          sortDirection={tableControls.sortDirection}
          onSort={tableControls.toggleSort}
          showSelectAll={!isPaired && allResources.length > 0}
          selectAll={selection.selectAll}
          onSelectAll={selection.toggleSelectAll}
          isPaired={isPaired}
        />
        <div className="flex-1 min-h-0 overflow-y-auto">
          {isLoading || isPending ? (
            <div className="flex flex-col gap-0.5 p-1">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3 px-3 py-2">
                  <Skeleton className="h-4 w-4 rounded-sm shrink-0" />
                  <Skeleton className="h-4 w-4 rounded-sm shrink-0" />
                  <Skeleton className="h-4 w-4 rounded-sm shrink-0" />
                  <Skeleton className="h-4 rounded-md flex-1" />
                  <Skeleton className="hidden md:block h-4 w-[110px] rounded-md shrink-0" />
                  <Skeleton className="hidden md:block h-4 w-[110px] rounded-md shrink-0" />
                  <Skeleton className="h-4 w-[55px] rounded-md shrink-0" />
                  <Skeleton className="h-5 w-[70px] rounded-full shrink-0" />
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col gap-0.5 p-1">
              {connectionId &&
                filtered.map((resource) => (
                  <ResourceTreeNode
                    key={resource.resourceId}
                    resource={resource}
                    depth={0}
                    connectionId={connectionId}
                    selection={selection}
                    treeFilter={treeFilter}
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
              {filtered.length === 0 && (
                <ResourcesEmptyState
                  message={
                    tableControls.search || tableControls.statusFilter !== "all"
                      ? "No resources match your filters."
                      : "No resources found."
                  }
                />
              )}
            </div>
          )}
        </div>
        {isPaired && (
          <TableFooter
            totalSize={footerStats.totalSize}
            totalFiles={footerStats.totalFiles}
            totalIndexedFiles={footerStats.totalIndexedFiles}
            totalErrorFiles={footerStats.totalErrorFiles}
          />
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
