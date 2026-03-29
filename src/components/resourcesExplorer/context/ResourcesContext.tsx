"use client";

import {
  createContext,
  useContext,
  useCallback,
  useMemo,
  PropsWithChildren,
} from "react";
import {
  useCurrentKnowledgeBase,
  useKnowledgeBase,
  useCreateKnowledgeBase,
  useSyncKnowledgeBase,
  useKBSyncStatus,
} from "@/hooks";
import type { KBSyncStatus } from "@/hooks";

interface ResourcesContextValue {
  knowledgeBaseId: string | null;
  isPaired: boolean;
  connectionSourceIds: string[];
  syncStatus: KBSyncStatus;
  isCreating: boolean;
  setCurrentKb: (id: string) => void;
  clearCurrentKb: () => void;
  createKBAndSync: (params: {
    name: string;
    connectionId: string;
    connectionSourceIds: string[];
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
  const kb = useCurrentKnowledgeBase();
  const { data: knowledgeBaseData } = useKnowledgeBase(
    kb.isPaired ? kb.knowledgeBaseId : null,
  );
  const syncStatus = useKBSyncStatus(kb.knowledgeBaseId);
  const createKB = useCreateKnowledgeBase();
  const syncKB = useSyncKnowledgeBase();

  const createKBAndSync = useCallback(
    async (params: {
      name: string;
      connectionId: string;
      connectionSourceIds: string[];
    }) => {
      const newKB = await createKB.mutateAsync(params);
      kb.setCurrentKb(newKB.knowledgeBaseId);
      await syncKB.mutateAsync(newKB.knowledgeBaseId);
    },
    [createKB, kb, syncKB],
  );

  const value = useMemo<ResourcesContextValue>(
    () => ({
      knowledgeBaseId: kb.knowledgeBaseId,
      isPaired: kb.isPaired,
      connectionSourceIds: knowledgeBaseData?.connectionSourceIds ?? [],
      syncStatus,
      isCreating: createKB.isPending || syncKB.isPending,
      setCurrentKb: kb.setCurrentKb,
      clearCurrentKb: kb.clearCurrentKb,
      createKBAndSync,
    }),
    [kb, knowledgeBaseData, syncStatus, createKB.isPending, syncKB.isPending, createKBAndSync],
  );

  return (
    <ResourcesContext.Provider value={value}>
      {children}
    </ResourcesContext.Provider>
  );
};
