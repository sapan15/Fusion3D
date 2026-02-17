
export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
}

export interface ExcelData {
  id: string;
  name: string;
  data: any[];
  columns: string[];
  timestamp: number;
  type: 'source' | 'merged';
}

export interface ComparisonResult {
  added: any[];
  removed: any[];
  changed: {
    id: any;
    changes: { column: string; from: any; to: any }[];
  }[];
}

export type TabType = 'upload' | 'merge' | 'compare' | 'visualize' | 'insights';
