import { Resource } from "@/types";

export const isResourceIndexed = (resource: Resource): boolean => {
  return !!resource.indexedAt;
};

export const getDisplayName = (resource: Resource): string => {
  const path = resource.inodePath.path;
  const parts = path.split("/").filter(Boolean);
  return parts[parts.length - 1] || path;
};
