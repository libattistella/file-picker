"use client";

import { useState, useMemo } from "react";
import { Resource } from "@/types";
import { getDisplayName } from "../helpers";

export type SortField = "name" | "createdAt" | "modifiedAt";
export type SortDirection = "asc" | "desc";

interface UseTableControlsParams {
  resources: Resource[];
  kbStatusMap: Map<string, string | null | undefined>;
  isPaired: boolean;
}

export interface TableControls {
  search: string;
  statusFilter: string;
  sortField: SortField;
  sortDirection: SortDirection;
  filtered: Resource[];
  setSearch: (v: string) => void;
  setStatusFilter: (v: string) => void;
  toggleSort: (field: SortField) => void;
}

export const useTableControls = ({
  resources,
  kbStatusMap,
  isPaired,
}: UseTableControlsParams): TableControls => {
  const [search, setSearch] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [sortField, setSortField] = useState<SortField>("name");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const filtered = useMemo(() => {
    let result = [...resources];

    if (search.trim()) {
      const lower = search.toLowerCase();
      result = result.filter((r) =>
        getDisplayName(r).toLowerCase().includes(lower),
      );
    }

    if (statusFilter !== "all") {
      result = result.filter((r) => {
        const status = isPaired ? kbStatusMap.get(r.inodePath.path) : r.status;
        return status === statusFilter;
      });
    }

    result.sort((a, b) => {
      let cmp = 0;
      if (sortField === "name") {
        cmp = getDisplayName(a).localeCompare(getDisplayName(b));
      } else if (sortField === "createdAt") {
        cmp = a.createdAt.localeCompare(b.createdAt);
      } else {
        cmp = a.modifiedAt.localeCompare(b.modifiedAt);
      }
      return sortDirection === "asc" ? cmp : -cmp;
    });

    return result;
  }, [
    resources,
    search,
    statusFilter,
    sortField,
    sortDirection,
    kbStatusMap,
    isPaired,
  ]);

  return {
    search,
    statusFilter,
    sortField,
    sortDirection,
    filtered,
    setSearch,
    setStatusFilter,
    toggleSort,
  };
};
