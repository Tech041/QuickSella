export interface IProduct {
  category: string;
  generic: string;
  brand: string;
  strength: string;
  form: string;
  purchasePrice: number;
  sellingPrice: number;
  expiryDate: Date;
  quantity: number;
}

export interface InventoryMetrics {
  totalItems: number;
  totalUnits: number;
  lowStock: number;
  outOfStock: number;
}

export type ExpiryStatus =
  | "Expired"
  | "Expiring Soon"
  | "Safe"
  | "No expiry date";

export interface ExpiryReportItem {
  id: string;
  name: string;
  brand: string;
  strength: string;
  quantity: number;
  expiryDate: string | null;
  daysLeft: number | null;
  status: ExpiryStatus;
}

export interface ExpiryReportMetrics {
  expired: number;
  expiringSoon: number;
  safe: number;
}

