"use client";

import { useConnections, useResources } from "@/hooks";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";

export const ResourcesExplorer = () => {
  const searchParams = useSearchParams();

  const currentPath = searchParams.get("path") ?? "";
  const connectionIdParam = searchParams.get("connection") ?? null;

  const { data: connectionsData } = useConnections();
  const connections = connectionsData?.data ?? [];

  const connectionId =
    connectionIdParam ?? connections[0]?.connectionId ?? null;

  const resourceId = currentPath || null;

  const { data: resourcePages, isLoading } = useResources({
    connectionId,
    resourceId,
  });

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  return (
    <main className="flex-1 overflow-y-auto p-4">
      {isLoading ? (
        <ul className="flex flex-col gap-1">
          {Array.from({ length: 8 }).map((_, i) => (
            <li key={i} className="flex items-center gap-2 px-3 py-2">
              <Skeleton className="h-4 w-4 rounded-sm shrink-0" />
              <Skeleton
                className="h-4 rounded-md"
                style={{ width: `${55 + ((i * 17) % 35)}%` }}
              />
            </li>
          ))}
        </ul>
      ) : (
        <ul className="flex flex-col gap-1">
          {resourcePages?.pages.map((page) =>
            page.data.map((resource) => (
              <li key={resource.resourceId}>
                <label className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-muted cursor-pointer text-sm">
                  <input
                    type="checkbox"
                    checked={selectedIds.has(resource.resourceId)}
                    onChange={(e) => {
                      const next = new Set(selectedIds);
                      if (e.target.checked) {
                        next.add(resource.resourceId);
                      } else {
                        next.delete(resource.resourceId);
                      }
                      setSelectedIds(next);
                    }}
                  />
                  {resource.inodePath.path}
                </label>
              </li>
            )),
          )}
        </ul>
      )}
    </main>
  );
};
