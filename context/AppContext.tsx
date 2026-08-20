import React, { createContext, useContext, useState, ReactNode } from 'react';
import {
  MOCK_PICKER,
  INITIAL_PICK_LISTS,
  INITIAL_PRODUCTS,
  INITIAL_RETURNS,
  INITIAL_RECENT_SCANS,
  PickList,
  ProductInventory,
  ReturnRecord,
  RecentScan,
} from '@/constants/mockData';

export interface PickerUser {
  id: string;
  name: string;
  role: string;
  avatar: string;
  initials: string;
  location: string;
  shift: string;
  picksToday: number;
  accuracy: string;
  openLists: number;
  linesToPick: number;
  nearExpiryCount: number;
  damagedUnits: string;
  isLoggedIn: boolean;
}

interface AppContextType {
  picker: PickerUser;
  pickLists: PickList[];
  products: ProductInventory[];
  returnsList: ReturnRecord[];
  recentScans: RecentScan[];
  signIn: (pickerId: string, otp: string) => boolean;
  signUp: (name: string, pickerId: string, phone: string) => boolean;
  signOut: () => void;
  togglePickItem: (listId: string, itemId: string) => void;
  completePickList: (listId: string) => void;
  adjustProductStock: (productId: string, qtyNum: number, isDamaged: boolean) => void;
  processReturnAction: (returnId: string) => void;
  createReturnRecord: (record: Omit<ReturnRecord, 'id'>) => void;
  recordScan: (skuInput: string) => { found: ProductInventory | null; scan: RecentScan };
}

const defaultContextValue: AppContextType = {
  picker: {
    ...MOCK_PICKER,
    isLoggedIn: true,
  },
  pickLists: INITIAL_PICK_LISTS,
  products: INITIAL_PRODUCTS,
  returnsList: INITIAL_RETURNS,
  recentScans: INITIAL_RECENT_SCANS,
  signIn: () => true,
  signUp: () => true,
  signOut: () => {},
  togglePickItem: () => {},
  completePickList: () => {},
  adjustProductStock: () => {},
  processReturnAction: () => {},
  createReturnRecord: () => {},
  recordScan: (skuInput: string) => {
    const found =
      INITIAL_PRODUCTS.find(
        (p) =>
          p.sku.toLowerCase() === skuInput.trim().toLowerCase() ||
          p.name.toLowerCase().includes(skuInput.trim().toLowerCase())
      ) || null;
    const newScan: RecentScan = {
      id: `scan-${Date.now()}`,
      name: found ? found.name : `SKU ${skuInput.toUpperCase()}`,
      productName: found ? found.name : `SKU ${skuInput.toUpperCase()}`,
      sku: found ? found.sku : skuInput.toUpperCase(),
      batch: found ? found.batch : skuInput.toUpperCase(),
      matched: !!found,
      status: found ? 'match' : 'mismatch',
      scannedAt: 'Just now',
      timestamp: 'Just now',
    };
    return { found, scan: newScan };
  },
};

const AppContext = createContext<AppContextType>(defaultContextValue);

export function AppProvider({ children }: { children: ReactNode }) {
  const [picker, setPicker] = useState<PickerUser>({
    ...MOCK_PICKER,
    isLoggedIn: true,
  });

  const [pickLists, setPickLists] = useState<PickList[]>(INITIAL_PICK_LISTS);
  const [products, setProducts] = useState<ProductInventory[]>(INITIAL_PRODUCTS);
  const [returnsList, setReturnsList] = useState<ReturnRecord[]>(INITIAL_RETURNS);
  const [recentScans, setRecentScans] = useState<RecentScan[]>(INITIAL_RECENT_SCANS);

  // Recalculate derived picker stats (lines to pick, open lists)
  const recalculateStats = (lists: PickList[], currentPicksCount: number) => {
    let unpickedLines = 0;
    let openCount = 0;

    lists.forEach((l) => {
      const hasUnpicked = l.items.some((i) => !i.isPicked);
      if (hasUnpicked) {
        openCount++;
      }
      l.items.forEach((i) => {
        if (!i.isPicked) unpickedLines++;
      });
    });

    setPicker((prev) => ({
      ...prev,
      openLists: openCount,
      linesToPick: unpickedLines,
      picksToday: currentPicksCount,
    }));
  };

  const signIn = (pickerId: string, _otp: string) => {
    setPicker((prev) => ({
      ...prev,
      id: pickerId || 'WP-22',
      isLoggedIn: true,
    }));
    return true;
  };

  const signUp = (name: string, pickerId: string, _phone: string) => {
    const initials = name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

    setPicker((prev) => ({
      ...prev,
      name: name || 'Sunil Fernando',
      id: pickerId || 'WP-22',
      avatar: initials || 'WP',
      isLoggedIn: true,
    }));
    return true;
  };

  const signOut = () => {
    setPicker((prev) => ({ ...prev, isLoggedIn: false }));
  };

  const togglePickItem = (listId: string, itemId: string) => {
    let incrementPick = false;

    const updatedLists = pickLists.map((list) => {
      if (list.id === listId) {
        const updatedItems = list.items.map((item) => {
          if (item.id === itemId) {
            if (!item.isPicked) incrementPick = true;
            return { ...item, isPicked: !item.isPicked };
          }
          return item;
        });
        return { ...list, items: updatedItems };
      }
      return list;
    });

    setPickLists(updatedLists);

    const newPicksToday = incrementPick
      ? picker.picksToday + 1
      : Math.max(0, picker.picksToday - 1);

    recalculateStats(updatedLists, newPicksToday);
  };

  const completePickList = (listId: string) => {
    const updatedLists = pickLists.map((list) => {
      if (list.id === listId) {
        const allPicked = list.items.map((i) => ({ ...i, isPicked: true }));
        return { ...list, items: allPicked };
      }
      return list;
    });

    setPickLists(updatedLists);
    recalculateStats(updatedLists, picker.picksToday);
  };

  const adjustProductStock = (productId: string, qtyNum: number, isDamaged: boolean) => {
    const updatedProds = products.map((p) => {
      if (p.id === productId || p.sku.toLowerCase() === productId.toLowerCase()) {
        const newQty = Math.max(0, p.quantity + qtyNum);
        return {
          ...p,
          quantity: newQty,
          quantityFormatted: newQty.toLocaleString(),
          numericQty: newQty,
          status: newQty > 500 ? ('OK' as const) : newQty > 0 ? ('LOW' as const) : ('OUT' as const),
        };
      }
      return p;
    });

    setProducts(updatedProds);

    if (isDamaged) {
      const currentDamaged = parseInt(picker.damagedUnits) || 23;
      setPicker((prev) => ({
        ...prev,
        damagedUnits: `${currentDamaged + qtyNum} u`,
      }));
    }
  };

  const processReturnAction = (returnId: string) => {
    const targetReturn = returnsList.find((r) => r.id === returnId);
    if (!targetReturn) return;

    // Update return status to completed
    setReturnsList((prev) =>
      prev.map((r) => (r.id === returnId ? { ...r, completed: true, status: 'completed' as const } : r))
    );

    // Dynamic stock restock / adjustment
    if (targetReturn.tag === 'NEAR-EXPIRY') {
      adjustProductStock('prod-5', 2, false); // DVA Syrup
    } else if (targetReturn.tag === 'DAMAGED') {
      const currentDamaged = parseInt(picker.damagedUnits) || 23;
      setPicker((prev) => ({
        ...prev,
        damagedUnits: `${currentDamaged + 1} u`,
      }));
    } else {
      adjustProductStock('prod-4', 8, false); // Paracetamol
    }
  };

  const createReturnRecord = (recordData: Omit<ReturnRecord, 'id'>) => {
    const newRecord: ReturnRecord = {
      ...recordData,
      id: `ret-${Date.now()}`,
    };

    setReturnsList([newRecord, ...returnsList]);
  };

  const recordScan = (skuInput: string) => {
    const found =
      products.find(
        (p) =>
          p.sku.toLowerCase() === skuInput.trim().toLowerCase() ||
          p.name.toLowerCase().includes(skuInput.trim().toLowerCase())
      ) || null;

    const newScan: RecentScan = {
      id: `scan-${Date.now()}`,
      name: found ? found.name : `SKU ${skuInput.toUpperCase()}`,
      productName: found ? found.name : `SKU ${skuInput.toUpperCase()}`,
      sku: found ? found.sku : skuInput.toUpperCase(),
      batch: found ? found.batch : skuInput.toUpperCase(),
      matched: !!found,
      status: found ? 'match' : 'mismatch',
      scannedAt: 'Just now',
      timestamp: 'Just now',
    };

    setRecentScans([newScan, ...recentScans]);
    return { found, scan: newScan };
  };

  return (
    <AppContext.Provider
      value={{
        picker,
        pickLists,
        products,
        returnsList,
        recentScans,
        signIn,
        signUp,
        signOut,
        togglePickItem,
        completePickList,
        adjustProductStock,
        processReturnAction,
        createReturnRecord,
        recordScan,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextType {
  const context = useContext(AppContext);
  return context || defaultContextValue;
}
