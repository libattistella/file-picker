"use client";

import { useMemo, useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import type { Resource, PaginatedResponse } from "@/types";
import { getDisplayName } from "../helpers";

interface UseTreeFilterParams {
  connectionId: string | null;
  search: string;
  statusFilter: string;
  isPaired: boolean;
  knowledgeBaseId: string | null;
}

export interface TreeFilter {
  isFilterActive: boolean;
  /**
   * Returns true when the resource itself matches or leads to a matching descendant.
   */
  shouldShow: (resource: Resource) => boolean;
  /**
   * Returns true when a cached descendant of this resource matches the filter.
   */
  hasMatchingDescendant: (resource: Resource) => boolean;
}

/**
 * Determines whether a single resource is a direct match for the current search + status criteria.
 * Folders are exempt from the status filter since they're only shown when a descendant matches.
 */
const isLeafMatch = (
  resource: Resource,
  search: string,
  statusFilter: string,
  kbStatusByPath: Map<string, string | null> | null,
  isPaired: boolean,
): boolean => {
  const isFolder = resource.inodeType === "directory";

  if (isFolder && statusFilter !== "all") return false;

  if (search) {
    if (!getDisplayName(resource).toLowerCase().includes(search)) {
      return false;
    }
  }

  // Status check — applies to files only
  if (statusFilter !== "all") {
    const status = isPaired
      ? (kbStatusByPath?.get(resource.inodePath.path) ?? null)
      : resource.status;
    if (status !== statusFilter) return false;
  }

  return true;
};

/**
 * Provides a deep, cache-aware filter for the resource tree.
 *
 * When search or status filters are active the hook scans every resource
 * currently held in the React Query cache (connection + KB resource queries)
 * and builds two sets:
 *
 * - matchingIds – resources that directly satisfy the filter.
 * - ancestorIds – folder-resources that are ancestors of a match and
 *   therefore must remain visible so the user can navigate to the match.
 */
export function useTreeFilter({
  connectionId,
  search,
  statusFilter,
  isPaired,
  knowledgeBaseId,
}: UseTreeFilterParams): TreeFilter {
  const queryClient = useQueryClient();

  const normalizedSearch = search.trim().toLowerCase();
  const isFilterActive = normalizedSearch !== "" || statusFilter !== "all";

  const { matchingIds, ancestorIds } = useMemo(() => {
    const empty = {
      matchingIds: new Set<string>(),
      ancestorIds: new Set<string>(),
    };

    if (!isFilterActive || !connectionId) return empty;

    const parentOf = new Map<string, string>();

    const connectionQueries = queryClient.getQueriesData<{
      pages: Array<{ data: Resource[] }>;
    }>({
      queryKey: ["connections", connectionId, "resources"],
    });

    const allCachedResources: Resource[] = [];

    for (const [key, data] of connectionQueries) {
      const parentId = key[3] as string; // "root" or resourceId
      const pages = data?.pages;
      if (!pages) continue;
      const children = pages.flatMap((p) => p.data);
      for (const child of children) {
        allCachedResources.push(child);
        parentOf.set(child.resourceId, parentId);
      }
    }

    let kbStatusByPath: Map<string, string | null> | null = null;

    if (isPaired && knowledgeBaseId) {
      kbStatusByPath = new Map<string, string | null>();
      const kbQueries = queryClient.getQueriesData<PaginatedResponse<Resource>>(
        {
          queryKey: ["kb-resources", knowledgeBaseId],
        },
      );
      for (const [, data] of kbQueries) {
        if (data?.data) {
          for (const r of data.data) {
            kbStatusByPath.set(r.inodePath.path, r.status);
          }
        }
      }
    }

    // Find matches and trace ancestor
    const matching = new Set<string>();
    const ancestors = new Set<string>();

    for (const resource of allCachedResources) {
      if (
        isLeafMatch(
          resource,
          normalizedSearch,
          statusFilter,
          kbStatusByPath,
          isPaired,
        )
      ) {
        matching.add(resource.resourceId);

        // Make every ancestor folder stays visible
        let currentId = resource.resourceId;
        while (parentOf.has(currentId)) {
          const pid = parentOf.get(currentId)!;
          if (pid === "root") break;
          if (ancestors.has(pid)) break;
          ancestors.add(pid);
          currentId = pid;
        }
      }
    }

    return { matchingIds: matching, ancestorIds: ancestors };
  }, [
    isFilterActive,
    connectionId,
    normalizedSearch,
    statusFilter,
    isPaired,
    knowledgeBaseId,
    queryClient,
  ]);

  const shouldShow = useCallback(
    (resource: Resource): boolean => {
      if (!isFilterActive) return true;
      return (
        matchingIds.has(resource.resourceId) ||
        ancestorIds.has(resource.resourceId)
      );
    },
    [isFilterActive, matchingIds, ancestorIds],
  );

  const hasMatchingDescendant = useCallback(
    (resource: Resource): boolean => {
      return ancestorIds.has(resource.resourceId);
    },
    [ancestorIds],
  );

  return { shouldShow, hasMatchingDescendant, isFilterActive };
}
