import { useInfiniteQuery } from "@tanstack/react-query";
import { clientFetch } from "@/lib/api";
import type { PaginatedResponse, Resource } from "@/types";

interface UseResourcesOptions {
  connectionId: string | null;
  resourceId?: string | null;
}

export const useResources = ({
  connectionId,
  resourceId,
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
    enabled: !!connectionId,
    staleTime: 1_000 * 30,
  });
};
