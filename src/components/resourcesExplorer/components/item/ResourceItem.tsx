"use client";

import { memo } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronRight, File, Folder, FolderOpen, Trash } from "lucide-react";
import { ResourceItemProps } from "./types";
import { getDisplayName } from "../../helpers";
import { useResourcesContext } from "../../context";
import { Separator } from "@/components/ui/separator";

export const ResourceItem = memo(
  ({
    resource,
    depth = 0,
    isSelected,
    isDisabled,
    isExpanded,
    kbStatus,
    isKbLoading,
    isRemoving,
    onToggleSelect,
    onToggleExpand,
    onRemove,
    onMouseEnter,
  }: ResourceItemProps) => {
    const { isPaired } = useResourcesContext();
    const isFolder = resource.inodeType === "directory";
    const displayName = getDisplayName(resource);

    const handleRowClick = (e: React.MouseEvent) => {
      const target = e.target as HTMLElement;
      if (
        !isFolder ||
        target.closest("[data-slot='checkbox']") ||
        target.closest("[data-slot='button']")
      ) {
        return;
      }
      onToggleExpand?.(resource.resourceId);
    };

    return (
      <div
        className={`flex items-center gap-3 pr-3 py-2 rounded-md text-sm transition-colors ${
          isFolder ? "hover:bg-muted cursor-pointer" : "hover:bg-muted"
        } ${isSelected ? "bg-muted/60" : ""}`}
        style={{ paddingLeft: `${12 + depth * 16}px` }}
        onClick={handleRowClick}
        onMouseEnter={onMouseEnter}
      >
        {isFolder ? (
          <ChevronRight
            className={`size-4 shrink-0 text-muted-foreground transition-transform duration-150 ${
              isExpanded ? "rotate-90" : ""
            }`}
          />
        ) : (
          <span className="size-4 shrink-0" />
        )}
        {!isPaired && (
          <Checkbox
            checked={isSelected || isDisabled}
            disabled={isDisabled}
            onCheckedChange={() => onToggleSelect(resource)}
            onClick={(e) => e.stopPropagation()}
          />
        )}
        {isFolder ? (
          isExpanded ? (
            <FolderOpen className="size-4 shrink-0 text-blue-500" />
          ) : (
            <Folder className="size-4 shrink-0 text-blue-500" />
          )
        ) : (
          <File className="size-4 shrink-0 text-muted-foreground" />
        )}
        <span
          className={`flex-1 pt-0.5 truncate ${isSelected ? "text-primary" : ""} ${isFolder ? "font-semibold" : "font-medium"}`}
        >
          {displayName}
        </span>
        <div className="flex items-center gap-2 shrink-0">
          {!isFolder && (
            <>
              {isPaired && isKbLoading ? (
                <Skeleton className="h-5 w-14 rounded-full" />
              ) : kbStatus === "pending" ? (
                <Badge
                  variant="outline"
                  className="text-yellow-600/80 border-yellow-400/80"
                >
                  Pending
                </Badge>
              ) : kbStatus === "indexed" ? (
                <Badge
                  variant="outline"
                  className="text-primary/80 border-primary/80"
                >
                  Indexed
                </Badge>
              ) : null}
            </>
          )}
          {isPaired && !isKbLoading && kbStatus === "indexed" && (
            <>
              <Separator orientation="vertical" className="my-1" />
              <Button
                className="px-2"
                variant="destructive"
                size="xs"
                disabled={isSelected || isDisabled || isRemoving}
                onClick={(e) => {
                  e.stopPropagation();
                  onRemove(resource);
                }}
              >
                <Trash className="size-3.5" />
              </Button>
            </>
          )}
        </div>
      </div>
    );
  },
);

ResourceItem.displayName = "ResourceItem";
