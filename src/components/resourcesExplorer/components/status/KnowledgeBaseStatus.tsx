"use client";

import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { useResourcesContext } from "../../context";
import { NewKBDialog } from "./NewKBDialog";
import { Database } from "lucide-react";

export const KnowledgeBaseStatus = () => {
  const { isPaired, syncStatus, clearCurrentKb } = useResourcesContext();

  const [confirmOpen, setConfirmOpen] = useState<boolean>(false);

  const handleConfirm = useCallback(() => {
    clearCurrentKb();
    setConfirmOpen(false);
  }, [clearCurrentKb]);

  if (!isPaired) {
    return (
      <div className="flex items-center justify-between sm:justify-end gap-3 px-4 py-2 border-b shrink-0 bg-background">
        <div className="flex items-center gap-2 my-1.5">
          <span className="inline-block size-2.5 rounded-full bg-red-500" />
          <span className="text-xs font-medium text-muted-foreground">
            No connected knowledge base
          </span>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="flex items-center justify-between sm:justify-end gap-3 px-4 py-2 border-b shrink-0 bg-background">
        <div className="flex items-center gap-2">
          <span
            className={`inline-block size-2.5 rounded-full ${
              syncStatus === "indexed"
                ? "bg-green-500"
                : "bg-yellow-500 animate-pulse"
            }`}
          />
          <span className="text-xs font-medium text-muted-foreground mt-0.5">
            {syncStatus === "indexed"
              ? "Knowledge base synced"
              : "Knowledge base syncing…"}
          </span>
        </div>
        <Button
          variant="default"
          size="sm"
          className="ml-2"
          onClick={() => setConfirmOpen(true)}
        >
          <Database className="h-4 w-4" />
          New KB
        </Button>
      </div>
      <NewKBDialog
        open={confirmOpen}
        onConfirm={handleConfirm}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
};
