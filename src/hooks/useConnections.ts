import { useQuery } from "@tanstack/react-query";
import { clientFetch } from "@/lib/api";
import type { PaginatedResponse, Connection } from "@/types";

export const useConnections = () => {
  return useQuery({
    queryKey: ["connections"],
    queryFn: () =>
      clientFetch<PaginatedResponse<Connection>>("/api/connections"),
    staleTime: 1_000 * 60 * 5,
  });
};
