"use client";

import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import {
  TableHeaderProps,
  TableHeaderSortButtonProps,
  TableHeaderSortIconProps,
} from "./types";

const SortIcon = ({
  field,
  sortField,
  sortDirection,
}: TableHeaderSortIconProps) => {
  if (sortField !== field) {
    return <ArrowUpDown className="size-3 ml-1 opacity-40 shrink-0" />;
  }
  return sortDirection === "asc" ? (
    <ArrowUp className="size-3 ml-1 shrink-0" />
  ) : (
    <ArrowDown className="size-3 ml-1 shrink-0" />
  );
};

const SortButton = ({
  field,
  label,
  sortField,
  sortDirection,
  onSort,
  className,
}: TableHeaderSortButtonProps) => (
  <Button
    variant="ghost"
    size="xs"
    className={cn(
      "h-auto py-0 px-1 font-medium text-xs text-muted-foreground hover:text-foreground",
      className,
    )}
    onClick={() => onSort(field)}
  >
    {label}
    <SortIcon
      field={field}
      sortField={sortField}
      sortDirection={sortDirection}
    />
  </Button>
);

export const TableHeader = ({
  sortField,
  sortDirection,
  showSelectAll = false,
  selectAll = false,
  isPaired = false,
  onSelectAll,
  onSort,
}: TableHeaderProps) => (
  <div className="flex items-center pl-3 pr-3 py-1.5 border-b bg-muted/40 text-xs font-medium text-muted-foreground select-none shrink-0">
    {showSelectAll && (
      <Checkbox
        className="mr-3 shrink-0"
        checked={selectAll}
        onCheckedChange={() => onSelectAll?.()}
      />
    )}
    <SortButton
      field="name"
      label="Name"
      sortField={sortField}
      sortDirection={sortDirection}
      onSort={onSort}
      className="flex-1 justify-start"
    />
    <SortButton
      field="createdAt"
      label="Created"
      sortField={sortField}
      sortDirection={sortDirection}
      onSort={onSort}
      className="hidden lg:flex w-[130px] justify-start shrink-0"
    />
    <SortButton
      field="modifiedAt"
      label="Modified"
      sortField={sortField}
      sortDirection={sortDirection}
      onSort={onSort}
      className="hidden lg:flex w-[130px] justify-start shrink-0"
    />
    <span className="hidden md:flex w-[72px] shrink-0 text-right">Size</span>
    <span className="w-[88px] shrink-0 text-center">Status</span>
    {isPaired && <span className="w-[36px] shrink-0" />}
  </div>
);
