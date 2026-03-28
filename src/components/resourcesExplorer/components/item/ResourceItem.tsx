"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { File, Folder, Plus, Trash } from "lucide-react";
import { ResourceItemProps } from "./types";
import { getDisplayName, isResourceIndexed } from "../../helpers";
import { useIsMobile } from "@/hooks/utils";

export const ResourceItem = ({
  resource,
  isSelected,
  isDisabled,
  onToggleSelect,
  onNavigate,
  onPrefetch,
  onAdd,
  onRemove,
}: ResourceItemProps) => {
  const isMobile = useIsMobile();
  const indexed = isResourceIndexed(resource);
  const isFolder = resource.inodeType === "directory";
  const displayName = getDisplayName(resource);

  const handleRowClick = (e: React.MouseEvent) => {
    // Avoid navigation if clicking on checkbox, button, or disabled
    const target = e.target as HTMLElement;
    if (
      !isFolder ||
      target.closest("[data-slot='checkbox']") ||
      target.closest("[data-slot='button']") ||
      isDisabled
    ) {
      return;
    }
    onNavigate(resource);
  };

  return (
    <div
      className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${
        isDisabled
          ? "opacity-50 cursor-not-allowed"
          : isFolder
            ? "hover:bg-muted cursor-pointer"
            : "hover:bg-muted"
      } ${isSelected ? "bg-muted/60" : ""}`}
      onClick={handleRowClick}
      onMouseEnter={() => {
        if (!isDisabled) onPrefetch(resource);
      }}
    >
      <Checkbox
        checked={isSelected}
        disabled={isDisabled}
        onCheckedChange={() => onToggleSelect(resource.resourceId)}
        onClick={(e) => e.stopPropagation()}
      />

      {isFolder ? (
        <Folder className="size-4 shrink-0 text-blue-500" />
      ) : (
        <File className="size-4 shrink-0 text-muted-foreground" />
      )}

      <span
        className={`flex-1 pt-0.5 truncate ${isSelected ? "text-primary" : ""} ${isFolder ? "font-semibold" : "font-medium"}`}
      >
        {displayName}
      </span>

      <div className="flex items-center gap-2 shrink-0">
        <Badge variant={indexed ? "secondary" : "outline"}>
          {indexed ? "Indexed" : "Not indexed"}
        </Badge>

        {indexed ? (
          <Button
            className="sm:min-w-[64px]"
            variant="destructive"
            size="xs"
            disabled={isSelected || isDisabled}
            onClick={(e) => {
              e.stopPropagation();
              onRemove(resource);
            }}
          >
            {isMobile ? <Trash className="size-3.5" /> : "Remove"}
          </Button>
        ) : (
          <Button
            className="sm:min-w-[64px]"
            variant="default"
            size="xs"
            disabled={isSelected || isDisabled}
            onClick={(e) => {
              e.stopPropagation();
              onAdd(resource);
            }}
          >
            {isMobile ? <Plus className="size-3.5" /> : "Add"}
          </Button>
        )}
      </div>
    </div>
  );
};
