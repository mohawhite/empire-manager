export type ColumnType = 'text' | 'phone' | 'multiselect' | 'number' | 'date';

export type NumberFormat = 'number' | 'euro';

export type EuroType = 'vente' | 'achat';

export interface MultiSelectOption {
  id: string;
  label: string;
}

export interface ColumnConfig {
  id: string;
  name: string;
  type: ColumnType;
  numberFormat?: NumberFormat;
  euroType?: EuroType;
  options?: MultiSelectOption[];
}

export interface CellData {
  columnId: string;
  value: string | number | string[] | Date | null;
}

export interface TableRow {
  id: string;
  cells: CellData[];
  createdAt: Date;
  updatedAt: Date;
}

export interface BusinessTable {
  id: string;
  name: string;
  columns: ColumnConfig[];
  rows: TableRow[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Business {
  id: string;
  name: string;
  description?: string;
  tables: BusinessTable[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Empire {
  id: string;
  name: string;
  initialCapital: number;
  currentCapital: number;
  businesses: Business[];
  createdAt: Date;
  updatedAt: Date;
}

export interface AppState {
  empire: Empire | null;
  isLoading: boolean;
}
