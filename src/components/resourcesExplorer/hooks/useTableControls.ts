"use client";

import { useState, useCallback } from "react";
import { Resource } from "@/types";
import { getDisplayName } from "../helpers";

export type SortField = "name" | "createdAt" | "modifiedAt";
export type SortDirection = "asc" | "desc";

export interface TableControls {
  search: string;
  statusFilter: string;
  sortField: SortField;
  sortDirection: SortDirection;
  setSearch: (v: string) => void;
  setStatusFilter: (v: string) => void;
  toggleSort: (field: SortField) => void;
  sortResources: (resources: Resource[]) => Resource[];
}

export const useTableControls = (): TableControls => {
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

  const sortResources = useCallback(
    (resources: Resource[]): Resource[] => {
      return [...resources].sort((a, b) => {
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
    },
    [sortField, sortDirection],
  );

  return {
    search,
    statusFilter,
    sortField,
    sortDirection,
    setSearch,
    setStatusFilter,
    toggleSort,
    sortResources,
  };
};
