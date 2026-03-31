import { Resource } from "@/types";

export const isResourceIndexed = (resource: Resource): boolean => {
  return !!resource.indexedAt;
};

export const getDisplayName = (resource: Resource): string => {
  const path = resource.inodePath.path;
  const parts = path.split("/").filter(Boolean);
  return parts[parts.length - 1] || path;
};

export const formatFileSize = (bytes: number): string => {
  if (!bytes || bytes === 0) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export const formatDate = (dateStr: string): string => {
  if (!dateStr) return "—";
  try {
    return new Date(dateStr).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return "—";
  }
};

/**
 * Returns only the IDs that should be sent to the backend.
 * If a folder is selected, all of its children are excluded since
 * the backend indexes folder children automatically.
 */
export const filterConnectionSourceIds = (
  selectedResources: Map<string, Resource>,
  allResources: Resource[],
  selectAll: boolean,
): string[] => {
  if (selectAll) {
    return allResources.map((r) => r.resourceId);
  }

  const selectedFolderPaths = Array.from(selectedResources.values())
    .filter((r) => r.inodeType === "directory")
    .map((r) => r.inodePath.path);

  return Array.from(selectedResources.keys()).filter((id) => {
    const resource = selectedResources.get(id)!;
    return !selectedFolderPaths.some((folderPath) =>
      resource.inodePath.path.startsWith(folderPath + "/"),
    );
  });
};
