export interface Dataset {
  id: string;
  name: string;
  description: string;
  format: string;
  sizeBytes: number;
  rowCount: number;
  tags: string[];
  columns: string[];
  createdAt: string;
  owner: string;
  shelbyRef: string;
  previewRows?: any[]; // Real parsed rows (first 100)
}