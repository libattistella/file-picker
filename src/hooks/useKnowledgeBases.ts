import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { clientFetch } from "@/lib/api";
import type { KnowledgeBase, PaginatedResponse, Resource } from "@/types";
import { useCallback, useSyncExternalStore } from "react";

// Key used in localStorage to persist the current knowledge base ID
const KB_STORAGE_KEY = "current_kb_id";

export type KBSyncStatus = "syncing" | "indexed" | "idle";

interface CreateKBParams {
  name: string;
  connectionId: string;
  connectionSourceIds: string[];
}

// Simple subscribe/snapshot for useSyncExternalStore
let listeners: Array<() => void> = [];

const subscribe = (listener: () => void) => {
  listeners = [...listeners, listener];
  return () => {
    listeners = listeners.filter((l) => l !== listener);
  };
};

const emitChange = () => {
  for (const listener of listeners) {
    listener();
  }
};

const getStoredKbId = (): string | null => {
  return localStorage.getItem(KB_STORAGE_KEY);
};

const getStoredKbIdServer = (): string | null => null;

const setStoredKbId = (id: string): void => {
  localStorage.setItem(KB_STORAGE_KEY, id);
};

const removeStoredKbId = (): void => {
  localStorage.removeItem(KB_STORAGE_KEY);
};

export const useKnowledgeBases = () => {
  return useQuery({
    queryKey: ["knowledge-bases"],
    queryFn: () =>
      clientFetch<PaginatedResponse<KnowledgeBase>>("/api/knowledge-bases"),
    staleTime: 1_000 * 60 * 5,
  });
};

export const useKnowledgeBase = (knowledgeBaseId: string | null) => {
  return useQuery({
    queryKey: ["knowledge-base", knowledgeBaseId],
    queryFn: () =>
      clientFetch<KnowledgeBase>(`/api/knowledge-bases/${knowledgeBaseId}`),
    enabled: !!knowledgeBaseId,
    staleTime: 1_000 * 60 * 5,
  });
};

export const useCurrentKnowledgeBase = () => {
  const knowledgeBaseId = useSyncExternalStore(
    subscribe,
    getStoredKbId,
    getStoredKbIdServer,
  );
  const queryClient = useQueryClient();

  const setCurrentKb = useCallback((id: string) => {
    setStoredKbId(id);
    emitChange();
  }, []);

  const clearCurrentKb = useCallback(() => {
    removeStoredKbId();
    queryClient.removeQueries({ queryKey: ["kb-resources"] });
    emitChange();
  }, [queryClient]);

  return {
    knowledgeBaseId,
    isPaired: knowledgeBaseId !== null,
    setCurrentKb,
    clearCurrentKb,
  };
};

export const useCreateKnowledgeBase = () => {
  return useMutation({
    mutationFn: ({ name, connectionId, connectionSourceIds }: CreateKBParams) =>
      clientFetch<KnowledgeBase>("/api/knowledge-bases", {
        method: "POST",
        body: JSON.stringify({ name, connectionId, connectionSourceIds }),
      }),
  });
};

export const useSyncKnowledgeBase = () => {
  return useMutation({
    mutationFn: (knowledgeBaseId: string) =>
      clientFetch<{ message: string; status: string }>(
        `/api/knowledge-bases/${knowledgeBaseId}/sync`,
        { method: "POST" },
      ),
  });
};

export const useKBResources = (knowledgeBaseId: string | null) => {
  return useQuery({
    queryKey: ["kb-resources", knowledgeBaseId],
    queryFn: () =>
      clientFetch<PaginatedResponse<Resource>>(
        `/api/knowledge-bases/${knowledgeBaseId}/resources/children?resource_path=/`,
      ),
    enabled: !!knowledgeBaseId,
    refetchInterval: (query) => {
      const resources = query.state.data?.data;
      if (!resources || resources.length === 0) return 5_000;
      const allIndexed = resources.every(
        (r) => r.status === "indexed" || r.inodeType === "directory",
      );
      return allIndexed ? false : 5_000;
    },
    staleTime: 5000,
  });
};

export const useKBSyncStatus = (
  knowledgeBaseId: string | null,
): KBSyncStatus => {
  const { data } = useKBResources(knowledgeBaseId);

  if (!knowledgeBaseId) return "idle";
  if (!data || data.data.length === 0) return "syncing";

  const allIndexed = data.data.every(
    (r) => r.status === "indexed" || r.inodeType === "directory",
  );
  return allIndexed ? "indexed" : "syncing";
};
