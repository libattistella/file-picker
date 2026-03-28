export interface BreadcrumbSegment {
  id: string;
  label: string;
}

export interface ResourcesBreadcrumbProps {
  /**
   * Ordered list of segments from root to current folder (inclusive).
   */
  trail: BreadcrumbSegment[];
  onNavigate: (index: number | null) => void;
}
