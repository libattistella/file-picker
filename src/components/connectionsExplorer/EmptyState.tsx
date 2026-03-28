import { cn } from "@/lib/utils";

export const ConnectionsEmptyState = ({
  className,
}: {
  className?: string;
}) => {
  return (
    <div
      className={cn(
        `flex items-center justify-center py-12 text-sm text-muted-foreground`,
        className,
      )}
    >
      No connections available
    </div>
  );
};
