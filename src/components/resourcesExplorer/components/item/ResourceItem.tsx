"use client";

import { memo, useMemo } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronRight, File, Folder, FolderOpen, Trash } from "lucide-react";
import { ResourceItemProps } from "./types";
import { formatDate, formatFileSize, getDisplayName } from "../../helpers";
import { useResourcesContext } from "../../context";
import { isPending } from "./helpers";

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
    const { isPaired, syncStatus, pendingSelectionPaths } =
      useResourcesContext();
    const isFolder = resource.inodeType === "directory";
    const displayName = getDisplayName(resource);

    const isEffectivelyPending = useMemo(
      () =>
        isPending({ kbStatus, syncStatus, pendingSelectionPaths, resource }),
      [kbStatus, syncStatus, pendingSelectionPaths, resource],
    );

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
        className={`flex items-center pr-3 py-2 rounded-sm text-sm transition-colors ${
          isFolder ? "hover:bg-muted cursor-pointer" : "hover:bg-muted"
        } ${isSelected ? "bg-muted/60" : ""}`}
        style={{ paddingLeft: `${12 + depth * 16}px` }}
        onClick={handleRowClick}
        onMouseEnter={onMouseEnter}
      >
        <div className="flex items-center gap-3 flex-1 min-w-0">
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
            className={`flex-1 pt-0.5 truncate min-w-0 ${isSelected ? "text-primary" : ""} ${isFolder ? "font-semibold" : "font-medium"}`}
          >
            {displayName}
          </span>
        </div>
        <span className="hidden lg:block w-[130px] shrink-0 text-xs text-muted-foreground">
          {formatDate(resource.createdAt)}
        </span>
        <span className="hidden lg:block w-[130px] shrink-0 text-xs text-muted-foreground">
          {formatDate(resource.modifiedAt)}
        </span>
        <span className="hidden md:block w-[72px] shrink-0 text-xs text-muted-foreground text-left pr-3">
          {!isFolder ? formatFileSize(resource.size) : ""}
        </span>
        <div className="w-[88px] shrink-0 flex justify-center">
          {!isFolder && (
            <>
              {isPaired && isKbLoading ? (
                <Skeleton className="h-5 w-14 rounded-full" />
              ) : kbStatus === "indexed" ? (
                <Badge
                  variant="outline"
                  className="text-primary/80 border-primary/80"
                >
                  Indexed
                </Badge>
              ) : isEffectivelyPending ? (
                <Badge
                  variant="outline"
                  className="text-yellow-600/80 border-yellow-400/80"
                >
                  Pending
                </Badge>
              ) : null}
            </>
          )}
        </div>
        {isPaired && (
          <div className="w-[36px] shrink-0 flex justify-end">
            {!isKbLoading && kbStatus === "indexed" && (
              <Button
                variant="destructive"
                size="icon-xs"
                disabled={isSelected || isDisabled || isRemoving}
                onClick={(e) => {
                  e.stopPropagation();
                  onRemove(resource);
                }}
              >
                <Trash className="size-3" />
              </Button>
            )}
          </div>
        )}
      </div>
    );
  },
);

ResourceItem.displayName = "ResourceItem";
