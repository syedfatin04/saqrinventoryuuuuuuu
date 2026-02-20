// Sales Order Types
export interface SalesOrder {
  id: string;
  orderNumber: string;
  customerId: string;
  orderDate: Date;
  expectedDeliveryDate: Date;
  status: 'Draft' | 'Confirmed' | 'Partially Invoiced' | 'Fully Invoiced' | 'Cancelled';
  warehouseId: string;
  subtotal: number;
  vat: number;
  grandTotal: number;
  notes?: string;
  attachments?: string[];
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
}

export interface SalesOrderItem {
  id: string;
  salesOrderId: string;
  itemId: string;
  quantity: number;
  rate: number;
  discount: number;
  tax: number;
  lineTotal: number;
  createdAt: Date;
}

// GRN (Goods Received Note) Types
export interface GRN {
  id: string;
  grnNumber: string;
  purchaseOrderId: string;
  vendorId: string;
  warehouseId: string;
  receiveDate: Date;
  status: 'Draft' | 'Partially Received' | 'Fully Received';
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
}

export interface GRNItem {
  id: string;
  grnId: string;
  itemId: string;
  orderedQuantity: number;
  receivedQuantity: number;
  remainingQuantity: number;
  rate: number;
  createdAt: Date;
}

// Inventory Adjustment Types
export interface InventoryAdjustment {
  id: string;
  adjustmentNumber: string;
  date: Date;
  warehouseId: string;
  itemId: string;
  quantity: number; // Positive for increase, negative for decrease
  reason: 'Damaged' | 'Lost' | 'Expired' | 'Manual Correction';
  notes?: string;
  createdAt: Date;
  createdBy: string;
}

// Audit Log Types
export interface AuditLog {
  id: string;
  userId: string;
  action: string;
  module: string;
  referenceNumber: string;
  timestamp: Date;
  details?: string;
  ipAddress?: string;
}

// Stock Lot Types (for FIFO)
export interface StockLot {
  id: string;
  itemId: string;
  warehouseId: string;
  quantity: number;
  cost: number;
  purchaseDate: Date;
  expiryDate?: Date;
  lotNumber: string;
  createdAt: Date;
}

// Committed Stock Types
export interface CommittedStock {
  id: string;
  itemId: string;
  warehouseId: string;
  committedQuantity: number;
  salesOrderId?: string;
  createdAt: Date;
  updatedAt: Date;
}

// VAT Report Types
export interface VATReport {
  id: string;
  period: string;
  startDate: Date;
  endDate: Date;
  box1StandardRated: number;
  box2ZeroRated: number;
  box3Exempt: number;
  box4OutputVAT: number;
  box5InputVAT: number;
  box6NetVATPayable: number;
  createdAt: Date;
  createdBy: string;
}

// Inventory Intelligence Types
export interface InventoryValuation {
  itemId: string;
  warehouseId: string;
  quantity: number;
  fifoValue: number;
  weightedAverageValue: number;
  lastUpdated: Date;
}

export interface InventoryAging {
  itemId: string;
  warehouseId: string;
  days0to30: number;
  days31to60: number;
  days61to90: number;
  days90plus: number;
  totalValue: number;
  lastUpdated: Date;
}

export interface ItemMovementAnalysis {
  itemId: string;
  warehouseId: string;
  salesFrequency: number;
  quantitySold: number;
  lastSoldDate: Date;
  category: 'Fast Moving' | 'Slow Moving' | 'Dead Stock';
  lastUpdated: Date;
}

// Role & Permission Types
export interface Role {
  id: string;
  name: string;
  description: string;
  permissions: Permission[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Permission {
  module: string;
  actions: ('view' | 'create' | 'edit' | 'delete' | 'approve')[];
}

export interface UserRole {
  id: string;
  userId: string;
  roleId: string;
  assignedAt: Date;
  assignedBy: string;
}

// Stock Transfer Types
export interface StockTransfer {
  id: string;
  transferNumber: string;
  fromWarehouseId: string;
  toWarehouseId: string;
  status: 'Draft' | 'In Transit' | 'Completed' | 'Cancelled';
  transferDate: Date;
  notes?: string;
  createdAt: Date;
  createdBy: string;
}

export interface StockTransferItem {
  id: string;
  transferId: string;
  itemId: string;
  quantity: number;
  createdAt: Date;
}

// Enhanced Item Types
export interface EnhancedItem {
  id: string;
  code: string;
  name: string;
  description?: string;
  categoryId: string;
  unit: string;
  cost: number;
  price: number;
  reorderLevel: number;
  preferredVendorId?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Warehouse Types
export interface Warehouse {
  id: string;
  code: string;
  name: string;
  address?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Stock Summary Types
export interface StockSummary {
  itemId: string;
  warehouseId: string;
  onHand: number;
  committed: number;
  available: number;
  reorderLevel: number;
  lastUpdated: Date;
}
