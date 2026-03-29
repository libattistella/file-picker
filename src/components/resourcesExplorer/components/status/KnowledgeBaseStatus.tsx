"use client";

import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { useResourcesContext } from "../../context";
import { NewKBDialog } from "./NewKBDialog";
import { Database } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useIsMobile } from "@/hooks/utils";

export const KnowledgeBaseStatus = () => {
  const isMobile = useIsMobile();
  const { isPaired, knowledgeBaseId, name, syncStatus, clearCurrentKb } =
    useResourcesContext();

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
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="h-auto py-1 px-2">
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
              </Button>
            </PopoverTrigger>
            <PopoverContent
              align={isMobile ? "start" : "center"}
              className="w-fit"
            >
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
        </div>
        <Button
          variant="default"
          size="sm"
          onClick={() => setConfirmOpen(true)}
        >
          <Database className="h-4 w-4" />
          Create new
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
