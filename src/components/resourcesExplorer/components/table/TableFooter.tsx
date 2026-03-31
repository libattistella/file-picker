"use client";

import { formatFileSize } from "../../helpers";
import { TableFooterProps } from "./types";

export const TableFooter = ({
  totalSize,
  totalFiles,
  totalIndexedFiles,
  totalErrorFiles,
}: TableFooterProps) => (
  <div className="flex items-center justify-between px-3 py-2 border-t bg-muted/20 text-xs text-muted-foreground shrink-0">
    <span className="font-medium">Size: {formatFileSize(totalSize)}</span>
    <div className="flex items-center gap-4">
      <span>Files: {totalFiles}</span>
      <span>Indexed: {totalIndexedFiles}</span>
      <span
        className={totalErrorFiles > 0 ? "text-destructive font-medium" : ""}
      >
        Errors: {totalErrorFiles}
      </span>
    </div>
  </div>
);
