"use client";

import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search } from "lucide-react";
import { TableToolbarProps } from "./types";

export const TableToolbar = ({
  search,
  statusFilter,
  onSearchChange,
  onStatusFilterChange,
}: TableToolbarProps) => (
  <div className="flex items-center gap-2 px-3 py-2 border-b shrink-0">
    <Select value={statusFilter} onValueChange={onStatusFilterChange}>
      <SelectTrigger className="h-8 w-[150px] text-xs">
        <SelectValue placeholder="All Statuses" />
      </SelectTrigger>
      <SelectContent position="popper">
        <SelectItem value="all">All Statuses</SelectItem>
        <SelectItem value="pending">Pending</SelectItem>
        <SelectItem value="indexed">Indexed</SelectItem>
        <SelectItem value="error">Error</SelectItem>
      </SelectContent>
    </Select>
    <div className="flex-1" />
    <div className="relative w-[200px]">
      <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground pointer-events-none" />
      <Input
        placeholder="Search files..."
        className="h-8 pl-8 text-xs"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
      />
    </div>
  </div>
);
