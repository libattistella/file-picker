import { useCallback } from "react";
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { clientFetch } from "@/lib/api";
import type { PaginatedResponse, Resource } from "@/types";

interface UseResourcesOptions {
  connectionId: string | null;
  resourceId?: string | null;
  enabled?: boolean;
}

export const useResources = ({
  connectionId,
  resourceId,
  enabled,
}: UseResourcesOptions) => {
  return useInfiniteQuery({
    queryKey: ["connections", connectionId, "resources", resourceId ?? "root"],
    queryFn: ({ pageParam }) => {
      if (!connectionId) throw new Error("No connection");

      const params = new URLSearchParams();
      if (resourceId) params.set("resource_id", resourceId);
      if (pageParam) params.set("cursor", pageParam as string);
      const qs = params.toString();
      return clientFetch<PaginatedResponse<Resource>>(
        `/api/connections/${connectionId}/resources/children${qs ? `?${qs}` : ""}`,
      );
    },
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? null,
    enabled: !!connectionId && (enabled ?? true),
    staleTime: 1_000 * 30,
  });
};

/**
 * Prefetch children of a resource on hover so navigation feels smooth.
 */
export const usePrefetchResources = () => {
  const queryClient = useQueryClient();

  return useCallback(
    (connectionId: string, resourceId: string) => {
      queryClient.prefetchInfiniteQuery({
        queryKey: ["connections", connectionId, "resources", resourceId],
        queryFn: () => {
          const params = new URLSearchParams({ resource_id: resourceId });
          return clientFetch<PaginatedResponse<Resource>>(
            `/api/connections/${connectionId}/resources/children?${params}`,
          );
        },
        initialPageParam: null as string | null,
        getNextPageParam: (lastPage: PaginatedResponse<Resource>) =>
          lastPage.nextCursor ?? null,
        pages: 1,
      });
    },
    [queryClient],
  );
};
