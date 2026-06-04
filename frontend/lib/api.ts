export interface Dataset {
  id: string;
  name: string;
  description: string;
  format: string;
  sizeBytes: number;
  rowCount?: number;
  tags: string[];
  columns?: string[];
  createdAt: string;
  owner: string;
}
