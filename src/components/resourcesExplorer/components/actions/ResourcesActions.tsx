"use client";

import { Button } from "@/components/ui/button";
import { Plus, Trash } from "lucide-react";
import { ResourcesActionsProps } from "./types";

export const ResourcesActions = ({
  batchStatus,
  selectedCount,
  onBatchAdd,
  onBatchRemove,
}: ResourcesActionsProps) => {
  const hasSelection = selectedCount > 0;

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between border-t px-4 py-3 shrink-0 bg-background">
      <span className="text-sm text-muted-foreground">
        {hasSelection
          ? `${selectedCount} item${selectedCount > 1 ? "s" : ""} selected`
          : "No items selected"}
      </span>

      <div className="flex items-center gap-2 w-full sm:w-auto mt-3 sm:mt-0">
        <Button
          className="flex-1"
          variant="default"
          size="sm"
          disabled={!hasSelection || batchStatus === "all-indexed"}
          onClick={onBatchAdd}
        >
          <Plus className="size-3.5" />
          Add selected
        </Button>
        <Button
          className="flex-1"
          variant="destructive"
          size="sm"
          disabled={!hasSelection || batchStatus === "all-deindexed"}
          onClick={onBatchRemove}
        >
          <Trash className="size-3.5" />
          Remove selected
        </Button>
      </div>
    </div>
  );
};
