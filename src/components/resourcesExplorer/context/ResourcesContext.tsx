"use client";

import {
  createContext,
  useContext,
  useCallback,
  useMemo,
  useState,
  PropsWithChildren,
} from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useCurrentKnowledgeBase,
  useKnowledgeBase,
  useCreateKnowledgeBase,
  useSyncKnowledgeBase,
  useKBSyncStatus,
} from "@/hooks";
import type { KBSyncStatus } from "@/hooks";
import type { Resource } from "@/types";
import {
  getSyncStatusFiles,
  groupByParent,
  makeOptimisticUpdate,
} from "./helpers";

interface ResourcesContextValue {
  knowledgeBaseId: string | null;
  name: string | null;
  isPaired: boolean;
  connectionSourceIds: string[];
  syncStatus: KBSyncStatus;
  isCreating: boolean;
  pendingSelectionPaths: Set<string>;
  setCurrentKb: (id: string) => void;
  clearCurrentKb: () => void;
  createKBAndSync: (params: {
    name: string;
    connectionId: string;
    connectionSourceIds: string[];
    selectedResources: Resource[];
  }) => Promise<void>;
}

const ResourcesContext = createContext<ResourcesContextValue | null>(null);

export function useResourcesContext(): ResourcesContextValue {
  const ctx = useContext(ResourcesContext);
  if (!ctx) {
    throw new Error(
      "useResourcesContext must be used within a ResourcesProvider",
    );
  }
  return ctx;
}

export const ResourcesProvider: React.FC<PropsWithChildren> = ({
  children,
}) => {
  const currentKB = useCurrentKnowledgeBase();
  const { data: kb } = useKnowledgeBase(
    currentKB.isPaired ? currentKB.knowledgeBaseId : null,
  );
  const syncStatus = useKBSyncStatus(currentKB.knowledgeBaseId);
  const createKB = useCreateKnowledgeBase();
  const syncKB = useSyncKnowledgeBase();
  const queryClient = useQueryClient();

  // Raw set of paths written at KB creation time.
  // Gated by syncStatus so consumers automatically see an empty Set once
  // indexing finishes — no effect or ref-during-render required.
  const [rawPendingPaths, setRawPendingPaths] = useState<Set<string>>(new Set());
  const pendingSelectionPaths = useMemo<Set<string>>(
    () =>
      currentKB.isPaired && syncStatus === "syncing" ? rawPendingPaths : new Set(),
    [currentKB.isPaired, syncStatus, rawPendingPaths],
  );

  const createKBAndSync = useCallback(
    async (params: {
      name: string;
      connectionId: string;
      connectionSourceIds: string[];
      selectedResources: Resource[];
    }) => {
      setRawPendingPaths(
        new Set(params.selectedResources.map((r) => r.inodePath.path)),
      );

      const newKB = await createKB.mutateAsync(params);
      currentKB.setCurrentKb(newKB.knowledgeBaseId);
      const byParentGroup = groupByParent(params.selectedResources);

      for (const [parentPath, resources] of byParentGroup) {
        queryClient.setQueryData(
          ["kb-resources", newKB.knowledgeBaseId, parentPath],
          makeOptimisticUpdate(resources, newKB),
        );
      }

      // Seed the root-level SyncStatus key with non-directory root entries
      const syncStatusSeed = getSyncStatusFiles(params.selectedResources);
      if (syncStatusSeed.length > 0) {
        queryClient.setQueryData(
          ["kb-resources", newKB.knowledgeBaseId],
          makeOptimisticUpdate(syncStatusSeed, newKB),
        );
      }

      // For each selected folder, also seed its cached connection children
      // so files inside open folders get the badge instantly.
      const seedFolderChildren = (folder: Resource) => {
        const cached = queryClient.getQueryData<{
          pages: Array<{ data: Resource[] }>;
        }>([
          "connections",
          params.connectionId,
          "resources",
          folder.resourceId,
        ]);
        if (!cached) return;
        const children = cached.pages?.flatMap((p) => p.data) ?? [];
        if (children.length === 0) return;
        queryClient.setQueryData(
          ["kb-resources", newKB.knowledgeBaseId, folder.inodePath.path],
          makeOptimisticUpdate(children, newKB),
        );
        for (const child of children) {
          if (child.inodeType === "directory") {
            seedFolderChildren(child);
          }
        }
      };

      for (const resource of params.selectedResources) {
        if (resource.inodeType === "directory") {
          seedFolderChildren(resource);
        }
      }
      await syncKB.mutateAsync(newKB.knowledgeBaseId);
    },
    [createKB, currentKB, syncKB, queryClient],
  );

  const value = useMemo<ResourcesContextValue>(
    () => ({
      knowledgeBaseId: currentKB.knowledgeBaseId,
      name: kb?.name ?? null,
      isPaired: currentKB.isPaired,
      connectionSourceIds: kb?.connectionSourceIds ?? [],
      syncStatus,
      isCreating: createKB.isPending || syncKB.isPending,
      pendingSelectionPaths,
      setCurrentKb: currentKB.setCurrentKb,
      clearCurrentKb: currentKB.clearCurrentKb,
      createKBAndSync,
    }),
    [
      currentKB,
      kb,
      syncStatus,
      createKB.isPending,
      syncKB.isPending,
      pendingSelectionPaths,
      createKBAndSync,
    ],
  );

  return (
    <ResourcesContext.Provider value={value}>
      {children}
    </ResourcesContext.Provider>
  );
};
