"use client";

import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { useResourcesContext } from "../../context";
import { NewKBDialog } from "./NewKBDialog";
import { Database, Plus, RefreshCw } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useIsMobile } from "@/hooks/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { useQueryClient } from "@tanstack/react-query";

export const KnowledgeBaseStatus = () => {
  const isMobile = useIsMobile();
  const { isPaired, knowledgeBaseId, name, syncStatus, clearCurrentKb } =
    useResourcesContext();
  const queryClient = useQueryClient();

  const [confirmOpen, setConfirmOpen] = useState<boolean>(false);

  const handleConfirm = useCallback(() => {
    clearCurrentKb();
    setConfirmOpen(false);
  }, [clearCurrentKb]);

  const handleSync = useCallback(() => {
    if (!knowledgeBaseId) return;
    // Refetch footer stats
    queryClient.refetchQueries({
      queryKey: ["knowledge-base", knowledgeBaseId],
    });
    // Refetch all cached KB resource queries so they reload on next open
    queryClient.refetchQueries({
      queryKey: ["kb-resources", knowledgeBaseId],
    });
  }, [queryClient, knowledgeBaseId]);

  if (!isPaired) {
    return (
      <div className="flex items-center justify-between sm:justify-end gap-3 px-4 py-2 border-b shrink-0 bg-background">
        <div className="flex items-center gap-2 my-1.5">
          <span className="inline-block size-2.5 rounded-full bg-red-500" />
          <span className="text-xs font-medium text-muted-foreground">
            No connected Knowledge Base
          </span>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="flex items-center justify-between sm:justify-end gap-3 px-4 py-2 border-b shrink-0 bg-background">
        <div className="flex items-center gap-2">
          {name ? (
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className="h-auto py-1 px-2 bg-secondary/30"
                >
                  <span
                    className={`inline-block size-2.5 rounded-full ${
                      syncStatus === "indexed"
                        ? "bg-green-500"
                        : "bg-yellow-500 animate-pulse"
                    }`}
                  />
                  <span className="text-xs font-medium text-muted-foreground mt-0.5">
                    {syncStatus === "indexed"
                      ? `${name} synced`
                      : `${name} syncing…`}
                  </span>
                  <Database className="h-3 w-3 text-muted-foreground" />
                </Button>
              </PopoverTrigger>
              <PopoverContent align="start" className="w-fit bg-background">
                <PopoverHeader>
                  <PopoverTitle>
                    <span className="text-xs font-medium text-muted-foreground mt-0.5">
                      {name}
                    </span>
                  </PopoverTitle>
                  <PopoverDescription>
                    <span className="text-[12px] font-base text-muted-foreground/70">
                      {knowledgeBaseId}
                    </span>
                  </PopoverDescription>
                </PopoverHeader>
              </PopoverContent>
            </Popover>
          ) : (
            <Skeleton className="h-6 w-40 rounded-sm shrink-0" />
          )}
        </div>
        <Button
          className="mr-auto"
          variant="outline"
          size="sm"
          onClick={handleSync}
          title="Refresh knowledge base"
        >
          <RefreshCw className="h-4 w-4" />
          {!isMobile && <span className="ml-1">Refresh</span>}
        </Button>
        <Button
          variant="default"
          size="sm"
          onClick={() => setConfirmOpen(true)}
        >
          <Plus className="h-4 w-4" />
          {!isMobile && <span className="ml-1">New Knowledge Base</span>}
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
