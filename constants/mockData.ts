export interface PickItem {
  id: string;
  sku: string;
  name: string;
  bin: string;
  batch: string;
  expiry: string;
  qtyRequired: number;
  qtyPicked: number;
  isPicked: boolean;
  isFefo: boolean;
}

export interface PickList {
  id: string;
  avatarCode: string;
  avatarBg: string;
  avatarText: string;
  customer: string;
  customerName: string;
  lines: number;
  zone: string;
  isPriority: boolean;
  isFefo: boolean;
  status: 'assigned' | 'in_progress' | 'completed';
  tags: string[];
  items: PickItem[];
}

export interface ProductInventory {
  id: string;
  name: string;
  sku: string;
  batch: string;
  expiry: string;
  bin: string;
  quantity: number;
  quantityFormatted: string;
  numericQty: number;
  status: 'OK' | 'LOW' | 'OUT';
}

export type InventoryItem = ProductInventory;

export interface ReturnRecord {
  id: string;
  code: string;
  name: string;
  quantity: number;
  tag: 'NEAR-EXPIRY' | 'DAMAGED' | 'EXCESS' | 'DAMAGED_ROUTED';
  tagType?: 'warning' | 'danger';
  actionType: 'putaway' | 'virtual_wh';
  actionLabel: string;
  status: 'pending' | 'completed';
  completed?: boolean;
}

export type InwardReturn = ReturnRecord;

export interface RecentScan {
  id: string;
  name: string;
  productName: string;
  sku: string;
  batch: string;
  matched: boolean;
  status: 'match' | 'mismatch';
  scannedAt: string;
  timestamp: string;
}

export interface UserProfile {
  id: string;
  name: string;
  role: string;
  initials: string;
  avatar: string;
  location: string;
  picksToday: number;
  accuracy: string;
  openLists: number;
  linesToPick: number;
  shift: string;
  nearExpiryCount: number;
  damagedUnits: string;
  isLoggedIn?: boolean;
}

export const MOCK_PICKER: UserProfile = {
  id: 'WP-22',
  name: 'Sunil Fernando',
  role: 'Warehouse Picker · DC-Central',
  initials: 'WP',
  avatar: 'WP',
  location: 'Distributor DC · Shift 1',
  picksToday: 42,
  accuracy: '98%',
  openLists: 3,
  linesToPick: 28,
  shift: 'Shift 1 (06:00 - 14:00)',
  nearExpiryCount: 7,
  damagedUnits: '23 u',
  isLoggedIn: true,
};

export const INITIAL_USER_PROFILE = MOCK_PICKER;

export const INITIAL_PICK_LISTS: PickList[] = [
  {
    id: 'PL-7741',
    avatarCode: 'A',
    avatarBg: '#FEE2E2',
    avatarText: '#E11D48',
    customer: 'Central City Pharmacy',
    customerName: 'Central City Pharmacy',
    lines: 14,
    zone: 'zone A',
    isPriority: true,
    isFefo: true,
    status: 'assigned',
    tags: ['Priority', 'FEFO'],
    items: [
      {
        id: 'item-1',
        sku: 'DOM2405',
        name: 'Domperidone 10mg',
        bin: 'A-01-02',
        batch: 'DOM2405',
        expiry: '08/26',
        qtyRequired: 100,
        qtyPicked: 0,
        isPicked: false,
        isFefo: true,
      },
      {
        id: 'item-2',
        sku: 'AMX2312',
        name: 'Amoxicillin 500mg',
        bin: 'A-02-04',
        batch: 'AMX2312',
        expiry: '03/26',
        qtyRequired: 50,
        qtyPicked: 0,
        isPicked: false,
        isFefo: true,
      },
      {
        id: 'item-3',
        sku: 'PAR2406',
        name: 'Paracetamol 500mg',
        bin: 'A-01-09',
        batch: 'PAR2406',
        expiry: '11/26',
        qtyRequired: 200,
        qtyPicked: 0,
        isPicked: false,
        isFefo: false,
      },
    ],
  },
  {
    id: 'PL-7742',
    avatarCode: 'B',
    avatarBg: '#FEF3C7',
    avatarText: '#D97706',
    customer: 'Riverside Medical',
    customerName: 'Riverside Medical',
    lines: 8,
    zone: 'zone B',
    isPriority: false,
    isFefo: true,
    status: 'assigned',
    tags: ['FEFO'],
    items: [
      {
        id: 'item-4',
        sku: 'DVA2403',
        name: 'DVA Syrup 200ml',
        bin: 'B-03-01',
        batch: 'DVA2403',
        expiry: '07/26',
        qtyRequired: 20,
        qtyPicked: 0,
        isPicked: false,
        isFefo: true,
      },
      {
        id: 'item-5',
        sku: 'PAR2406',
        name: 'Paracetamol 500mg',
        bin: 'B-01-04',
        batch: 'PAR2406',
        expiry: '11/26',
        qtyRequired: 80,
        qtyPicked: 0,
        isPicked: false,
        isFefo: false,
      },
    ],
  },
  {
    id: 'PL-7743',
    avatarCode: 'A',
    avatarBg: '#FEF3C7',
    avatarText: '#D97706',
    customer: 'New Hope Pharmacy',
    customerName: 'New Hope Pharmacy',
    lines: 6,
    zone: 'zone A',
    isPriority: false,
    isFefo: false,
    status: 'assigned',
    tags: [],
    items: [
      {
        id: 'item-6',
        sku: 'CET1001',
        name: 'Cetrizine 10mg',
        bin: 'A-04-02',
        batch: 'CET1001',
        expiry: '12/26',
        qtyRequired: 15,
        qtyPicked: 0,
        isPicked: false,
        isFefo: false,
      },
    ],
  },
];

export const INITIAL_PRODUCTS: ProductInventory[] = [
  {
    id: 'prod-1',
    name: 'Domperidone 10mg',
    sku: 'DOM2405',
    batch: 'DOM2405',
    expiry: '08/26',
    bin: 'A-01-02',
    quantity: 2450,
    quantityFormatted: '2, 450',
    numericQty: 2450,
    status: 'OK',
  },
  {
    id: 'prod-2',
    name: 'Amoxicillin 500mg',
    sku: 'AMX2312',
    batch: 'AMX2312',
    expiry: '03/26',
    bin: 'A-02-04',
    quantity: 180,
    quantityFormatted: '180',
    numericQty: 180,
    status: 'LOW',
  },
  {
    id: 'prod-3',
    name: 'Cetrizine 10mg',
    sku: 'CET1001',
    batch: '—',
    expiry: '—',
    bin: 'A-04-02',
    quantity: 0,
    quantityFormatted: '0',
    numericQty: 0,
    status: 'OUT',
  },
  {
    id: 'prod-4',
    name: 'Paracetamol 500mg',
    sku: 'PAR2406',
    batch: 'PAR2406',
    expiry: '11/26',
    bin: 'A-01-09',
    quantity: 5200,
    quantityFormatted: '5, 200',
    numericQty: 5200,
    status: 'OK',
  },
  {
    id: 'prod-5',
    name: 'DVA Syrup 200ml',
    sku: 'DVA2403',
    batch: 'DVA2403',
    expiry: '07/26',
    bin: 'B-03-01',
    quantity: 86,
    quantityFormatted: '86',
    numericQty: 86,
    status: 'LOW',
  },
];

export const INITIAL_INVENTORY = INITIAL_PRODUCTS;

export const INITIAL_RETURNS: ReturnRecord[] = [
  {
    id: 'ret-1',
    code: 'CRA-441',
    name: 'DVA Syrup ×2',
    quantity: 2,
    tag: 'NEAR-EXPIRY',
    tagType: 'warning',
    actionType: 'putaway',
    actionLabel: 'Putaway to stock',
    status: 'pending',
    completed: false,
  },
  {
    id: 'ret-2',
    code: 'CRA-440',
    name: 'Domperidone ×1',
    quantity: 1,
    tag: 'DAMAGED',
    tagType: 'danger',
    actionType: 'virtual_wh',
    actionLabel: 'Route to virtual WH',
    status: 'pending',
    completed: false,
  },
];

export const INITIAL_RECENT_SCANS: RecentScan[] = [
  {
    id: 'scan-1',
    name: 'Domperidone 10mg',
    productName: 'Domperidone 10mg',
    sku: 'DOM2405',
    batch: 'DOM2405',
    matched: true,
    status: 'match',
    scannedAt: '10:52 AM',
    timestamp: '10:52 AM',
  },
  {
    id: 'scan-2',
    name: 'Amoxicillin 500mg',
    productName: 'Amoxicillin 500mg',
    sku: 'AMX2312',
    batch: 'AMX2312',
    matched: true,
    status: 'match',
    scannedAt: '10:48 AM',
    timestamp: '10:48 AM',
  },
];

export const AI_SUGGESTED_QUESTIONS = [
  'What should I pick first for Shift 1?',
  'Which batches are flagged near-expiry?',
  'Where is SKU DOM2405 stored?',
  'How do I route damaged stock to Virtual WH?',
];
