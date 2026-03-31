import { Resource } from "@/types";

/**
 * Determines if a resource is pending based on its KB status, sync status, and pending selection paths.
 */
export const isPending = ({
  kbStatus,
  syncStatus,
  pendingSelectionPaths,
  resource,
}: {
  kbStatus?: string | null;
  syncStatus: string | null;
  pendingSelectionPaths: Set<string>;
  resource: Resource;
}) => {
  if (kbStatus === "pending") return true;
  if (kbStatus === "indexed" || kbStatus === "error") return false;
  if (syncStatus !== "syncing" || pendingSelectionPaths.size === 0)
    return false;
  const path = resource.inodePath.path;
  if (pendingSelectionPaths.has(path)) return true;
  // Check if a parent folder was selected
  const segments = path.split("/").filter(Boolean);
  for (let i = 1; i < segments.length; i++) {
    if (pendingSelectionPaths.has("/" + segments.slice(0, i).join("/")))
      return true;
  }
  return false;
};
