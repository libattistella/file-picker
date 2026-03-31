import { KnowledgeBase, PaginatedResponse, Resource } from "@/types";

// Derive the immediate parent path from an inode path.
const getParentPath = (path: string): string => {
  if (!path || path === "/") return "/";
  const lastSlash = path.lastIndexOf("/");
  return lastSlash <= 0 ? "/" : path.substring(0, lastSlash);
};

// Group directly-selected resources by their parent path so each
// KB-children cache entry gets exactly the right set of pending items.
export const groupByParent = (
  selectedResources: Resource[],
): Map<string, Resource[]> => {
  const byParentGroup = new Map<string, Resource[]>();
  for (const r of selectedResources) {
    const parent = getParentPath(r.inodePath.path);
    if (!byParentGroup.has(parent)) byParentGroup.set(parent, []);
    byParentGroup.get(parent)!.push(r);
  }
  return byParentGroup;
};

export const getSyncStatusFiles = (
  selectedResources: Resource[],
): Resource[] => {
  const rootFiles = selectedResources.filter(
    (r) =>
      getParentPath(r.inodePath.path) === "/" && r.inodeType !== "directory",
  );
  const syncStatusFiles =
    rootFiles.length > 0
      ? rootFiles
      : selectedResources.filter((r) => r.inodeType !== "directory");
  return syncStatusFiles;
};

export const makeOptimisticUpdate = (
  resources: Resource[],
  newKB: KnowledgeBase,
): PaginatedResponse<Resource> => ({
  data: resources.map((r) => ({
    ...r,
    knowledgeBaseId: newKB.knowledgeBaseId,
    status: "pending",
  })),
  nextCursor: null,
  currentCursor: null,
});
