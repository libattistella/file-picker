import { FolderOpen } from "lucide-react";

export const ResourcesEmptyState = ({ message }: { message: string }) => {
  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-3 py-12 text-muted-foreground">
      <FolderOpen className="h-10 w-10 opacity-40" />
      <p className="text-sm">{message}</p>
    </div>
  );
};
