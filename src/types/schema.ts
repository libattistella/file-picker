export interface Organization {
  /**
   * The ID of the organization.
   */
  orgId: string;
  /**
   * The name of the organization. This is an optional field.
   */
  name: string;
}

export interface Connection {
  /**
   * The ID of the connection.
   */
  connectionId: string;
  /**
   * The ID of the provider for this connection.
   */
  providerId: string;
  /**
   * The organization ID that this connection belongs to.
   */
  orgId: string;
  /**
   * The name of the connection.
   */
  name: string;
  /**
   * The date and time when the connection was created.
   */
  createdAt: string;
  /**
   * The date and time when the connection was last updated.
   */
  updatedAt: string;
}

export type InodeType = "directory" | "file";

export interface Resource {
  /**
   * The ID of the resource.
   */
  resourceId: string;
  /**
   * The ID of the knowledge base that this resource belongs to.
   */
  knowledgeBaseId: string;
  /**
   * The type of the inode, which can be either "directory" or "file".
   */
  inodeType: InodeType;
  /**
   * The path of the inode.
   */
  inodePath: {
    path: string;
  };
  /**
   * The status of the resource (e.g., "pending", "indexed").
   */
  status: string | null;
  /**
   * The date and time when the resource was indexed.
   */
  indexedAt: string;
  /**
   * The date and time when the resource was created.
   */
  createdAt: string;
  /**
   * The date and time when the resource was last modified.
   */
  modifiedAt: string;
  /**
   * The size of the resource in bytes.
   */
  size: number;
  /**
   * The MIME type of the resource content.
   */
  contentMime: string;
}

export interface KnowledgeBase {
  /**
   * The ID of the knowledge base.
   */
  knowledgeBaseId: string;
  /**
   * The name of the knowledge base.
   */
  name: string;
  /**
   * The ID of the connection associated with this knowledge base.
   */
  connectionId: string;
  /**
   * The organization ID that this knowledge base belongs to.
   */
  orgId: string;
  /**
   * The IDs of the sources indexed in this knowledge base.
   */
  connectionSourceIds: string[];
  /**
   * The total size of the knowledge base in bytes.
   */
  totalSize: number;
  /**
   * The total number of files in this knowledge base.
   */
  totalFiles: number;
  /**
   * The total number of files currently indexed in this knowledge base.
   */
  totalIndexedFiles: number;
  /**
   * The total number of files that encountered errors during indexing in this knowledge base.
   */
  totalErrorFiles: number;
  /**
   * The date and time when the knowledge base was created.
   */
  createdAt: string;
  /**
   * The date and time when the knowledge base was last updated.
   */
  updatedAt: string;
  /**
   * The date and time when the knowledge base was last synced.
   */
  lastSyncedAt: string | null;
}
