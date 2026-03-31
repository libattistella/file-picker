import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { clientFetch } from "@/lib/api";
import type { KnowledgeBase, PaginatedResponse, Resource } from "@/types";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";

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
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (knowledgeBaseId: string) =>
      clientFetch<{ message: string; status: string }>(
        `/api/knowledge-bases/${knowledgeBaseId}/sync`,
        { method: "POST" },
      ),
    onSuccess: (_, knowledgeBaseId) => {
      setTimeout(() => {
        queryClient.refetchQueries({
          queryKey: ["knowledge-base", knowledgeBaseId],
        });
      }, 1_000);
    },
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

/**
 * Fetches KB children for a single directory path.
 * Polling logic:
 * - While the KB is still syncing: poll every 5s until all are indexed.
 * - If the KB is fully indexed but some children still pending:
 *   poll for up to 1 minute then stop.
 * - Once all children are indexed (or directories): stop polling.
 */
export const useKBChildren = (
  knowledgeBaseId: string | null,
  parentPath: string,
  enabled: boolean = true,
  syncStatus: KBSyncStatus = "idle",
) => {
  // Track when data first arrived so we can cap polling at 1 minute
  const dataTimestampRef = React.useRef<number | null>(null);

  const query = useQuery({
    queryKey: ["kb-resources", knowledgeBaseId, parentPath],
    queryFn: () =>
      clientFetch<PaginatedResponse<Resource>>(
        `/api/knowledge-bases/${knowledgeBaseId}/resources/children?resource_path=${encodeURIComponent(parentPath)}`,
      ),
    enabled: !!knowledgeBaseId && enabled,
    refetchInterval: (q) => {
      const resources = q.state.data?.data;
      if (!resources || resources.length === 0) {
        return syncStatus === "syncing" ? 5_000 : false;
      }
      const allDone = resources.every(
        (r) => r.status === "indexed" || r.inodeType === "directory",
      );
      if (allDone) return false;
      if (syncStatus === "syncing") return 5_000;
      // KB indexed but children not yet — respect 1-minute cap
      if (dataTimestampRef.current === null) {
        dataTimestampRef.current = Date.now();
      }
      const elapsed = Date.now() - dataTimestampRef.current;
      return elapsed < 60_000 ? 5_000 : false;
    },
    staleTime: 5_000,
  });

  // Reset the timestamp when all resources become indexed
  const allIndexed = query.data?.data?.every(
    (r) => r.status === "indexed" || r.inodeType === "directory",
  );
  useEffect(() => {
    if (allIndexed) {
      dataTimestampRef.current = null;
    }
  }, [allIndexed]);

  return query;
};

// Returns a map of resourcePath => KB status for all children under the given parentPath.
export const useKBStatusMap = (
  knowledgeBaseId: string | null,
  parentPath: string,
  enabled: boolean = true,
  syncStatus: KBSyncStatus = "idle",
): { map: Map<string, string | null>; isLoading: boolean } => {
  const { data, isLoading } = useKBChildren(
    knowledgeBaseId,
    parentPath,
    enabled,
    syncStatus,
  );
  const map = useMemo(() => {
    const m = new Map<string, string | null>();
    if (data?.data) {
      for (const r of data.data) {
        m.set(r.inodePath.path, r.status);
      }
    }
    return m;
  }, [data]);
  return { map, isLoading };
};

export const useRemoveKBResource = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      knowledgeBaseId,
      resourcePath,
    }: {
      knowledgeBaseId: string;
      resourcePath: string;
    }) =>
      clientFetch(
        `/api/knowledge-bases/${knowledgeBaseId}/resources?resource_path=${encodeURIComponent(resourcePath)}`,
        { method: "DELETE" },
      ),
    onSuccess: (_, { knowledgeBaseId, resourcePath }) => {
      const parentPath = resourcePath.includes("/")
        ? resourcePath.substring(0, resourcePath.lastIndexOf("/"))
        : "/";
      queryClient.invalidateQueries({
        queryKey: ["kb-resources", knowledgeBaseId, parentPath],
      });
      // Debounce the metadata refetch: the backend may not have updated
      setTimeout(() => {
        queryClient.refetchQueries({
          queryKey: ["knowledge-base", knowledgeBaseId],
        });
      }, 1_000);
    },
  });
};

export const useKBSyncStatus = (
  knowledgeBaseId: string | null,
): KBSyncStatus => {
  const { data: resources } = useKBResources(knowledgeBaseId);
  const { data: kb } = useKnowledgeBase(knowledgeBaseId);

  if (!knowledgeBaseId) return "idle";

  if (kb?.totalIndexedFiles === 0 && kb?.lastSyncedAt !== null)
    return "indexed";

  if (!resources || resources.data.length === 0) return "syncing";

  const allIndexed = resources.data.every(
    (r) => r.status === "indexed" || r.inodeType === "directory",
  );
  return allIndexed ? "indexed" : "syncing";
};
