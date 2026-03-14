import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { auth, db } from '../firebase';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  addDoc, 
  deleteDoc, 
  doc, 
  updateDoc,
  setDoc,
  getDoc,
  orderBy,
  limit
} from 'firebase/firestore';

export type Transaction = {
  id: string;
  title: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  date: string;
  note?: string;
  receipt?: string; // Base64 or URL
};

export type SavingsGoal = {
  id: string;
  title: string;
  target: number;
  saved: number;
  desc: string;
  status: string;
  imgUrl: string;
};

export type SavingsHistoryItem = {
  id: string;
  goalId: string;
  goalTitle: string;
  amount: number;
  date: string;
};

export type Asset = {
  id: string;
  name: string;
  ticker: string;
  type: 'Stock' | 'Crypto' | 'Bond' | 'ETF';
  shares: number;
  avgPrice: number;
  currentPrice: number;
  change: number;
  changePercent: number;
};

export type PastSuggestion = {
  id: string;
  text: string;
  date: string;
};

export type User = {
  name: string;
  email: string;
  avatar: string;
  bio: string;
  memberSince: string;
};

interface DataContextType {
  balance: number;
  setBalance: (b: number) => void;
  transactions: Transaction[];
  addTransaction: (t: Omit<Transaction, 'id'>) => void;
  deleteTransaction: (id: string) => void;
  savingsGoals: SavingsGoal[];
  addSavingsGoal: (g: Omit<SavingsGoal, 'id'>) => void;
  deleteSavingsGoal: (id: string) => void;
  updateSavingsGoal: (id: string, updates: Partial<SavingsGoal>) => void;
  savingsHistory: SavingsHistoryItem[];
  addSavingsHistory: (h: Omit<SavingsHistoryItem, 'id'>) => void;
  assets: Asset[];
  addAsset: (a: Omit<Asset, 'id'>) => void;
  updateAsset: (id: string, updates: Partial<Asset>) => void;
  buyAsset: (assetId: string, shares: number, price: number) => void;
  sellAsset: (assetId: string, shares: number, price: number) => void;
  clearAssets: () => void;
  pastSuggestions: PastSuggestion[];
  addPastSuggestions: (suggestions: string[]) => void;
  clearPastSuggestions: () => void;
  user: User;
  updateUser: (updates: Partial<User>) => void;
  currentUser: FirebaseUser | null;
  authLoading: boolean;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

const defaultTransactions: Transaction[] = [
  {
    id: '1',
    title: 'Apple Store',
    amount: 129.00,
    type: 'expense',
    category: 'Shopping',
    date: new Date().toISOString(),
  },
  {
    id: '2',
    title: 'Salary Deposit',
    amount: 4200.00,
    type: 'income',
    category: 'Income',
    date: new Date(Date.now() - 86400000).toISOString(),
  }
];

const defaultSavingsGoals: SavingsGoal[] = [
  {
    id: '1',
    title: 'New Car',
    target: 25000,
    saved: 15000,
    desc: 'Targeting a Tesla Model 3 by December',
    status: 'Next auto-deposit in 3 days',
    imgUrl: 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: '2',
    title: 'Emergency Fund',
    target: 10000,
    saved: 8500,
    desc: '6 months of essential living expenses',
    status: 'Almost there! Keep going.',
    imgUrl: 'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: '3',
    title: 'Summer Trip',
    target: 5000,
    saved: 2000,
    desc: 'Family vacation to Bali in July',
    status: 'Target date: June 15th',
    imgUrl: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&q=80&w=800'
  }
];

const defaultAssets: Asset[] = [];

const defaultAvatar = "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ccircle cx='50' cy='50' r='50' fill='%23333333' /%3E%3Cpolygon points='50,30 65,55 35,55' fill='%23f4f4f4' stroke='%23f4f4f4' stroke-width='6' stroke-linejoin='round' /%3E%3Cpath d='M 22 75 Q 50 55 78 75' fill='none' stroke='%23f4f4f4' stroke-width='5' stroke-linecap='round' /%3E%3C/svg%3E";

const defaultUser: User = {
  name: 'New User',
  email: '',
  avatar: defaultAvatar,
  bio: 'Financial enthusiast and tech lover.',
  memberSince: new Date().toISOString()
};

export const DataProvider = ({ children }: { children: ReactNode }) => {
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  
  const [balance, setBalanceState] = useState(0);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [savingsGoals, setSavingsGoals] = useState<SavingsGoal[]>([]);
  const [savingsHistory, setSavingsHistory] = useState<SavingsHistoryItem[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [pastSuggestions, setPastSuggestions] = useState<PastSuggestion[]>([]);
  const [user, setUser] = useState<User>(defaultUser);

  // Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Firestore Sync
  useEffect(() => {
    if (!currentUser) {
      setTransactions([]);
      setSavingsGoals([]);
      setSavingsHistory([]);
      setAssets([]);
      setBalanceState(0);
      return;
    }

    // Sync Transactions
    const qTx = query(
      collection(db, 'transactions'), 
      where('uid', '==', currentUser.uid),
      orderBy('date', 'desc')
    );
    const unsubTx = onSnapshot(qTx, (snapshot) => {
      const txs = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Transaction));
      setTransactions(txs);
      
      const newBalance = txs.reduce((acc, tx) => {
        return tx.type === 'income' ? acc + tx.amount : acc - tx.amount;
      }, 0);
      setBalanceState(newBalance);
    });

    // Sync Savings Goals
    const qGoals = query(
      collection(db, 'savingsGoals'), 
      where('uid', '==', currentUser.uid)
    );
    const unsubGoals = onSnapshot(qGoals, (snapshot) => {
      setSavingsGoals(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as SavingsGoal)));
    });

    // Sync Savings History
    const qHistory = query(
      collection(db, 'savingsHistory'), 
      where('uid', '==', currentUser.uid),
      orderBy('date', 'desc')
    );
    const unsubHistory = onSnapshot(qHistory, (snapshot) => {
      setSavingsHistory(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as SavingsHistoryItem)));
    });

    // Sync Assets
    const qAssets = query(
      collection(db, 'assets'), 
      where('uid', '==', currentUser.uid)
    );
    const unsubAssets = onSnapshot(qAssets, (snapshot) => {
      setAssets(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Asset)));
    });

    // Sync User Profile
    const unsubUser = onSnapshot(doc(db, 'users', currentUser.uid), (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setUser(prev => ({ 
          ...prev, 
          name: data.name || data.displayName || prev.name,
          email: data.email || data.phoneNumber || prev.email,
          avatar: data.avatar || prev.avatar,
          bio: data.bio || prev.bio,
        }));
        if (data.pastSuggestions) {
          setPastSuggestions(data.pastSuggestions);
        }
      } else {
        // Initialize default profile
        setDoc(doc(db, 'users', currentUser.uid), {
          uid: currentUser.uid,
          name: currentUser.displayName || 'New User',
          email: currentUser.email || currentUser.phoneNumber || '',
          avatar: currentUser.photoURL || defaultAvatar,
          bio: 'Financial enthusiast and tech lover.',
          memberSince: new Date().toISOString()
        }, { merge: true });
      }
    });

    return () => {
      unsubTx();
      unsubGoals();
      unsubHistory();
      unsubAssets();
      unsubUser();
    };
  }, [currentUser]);

  const setBalance = (b: number) => {
    // In a real app, balance is derived from transactions
    setBalanceState(b);
  };

  const addTransaction = async (t: Omit<Transaction, 'id'>) => {
    if (!currentUser) return;
    try {
      const dataToSave: any = {
        ...t,
        uid: currentUser.uid,
        date: t.date || new Date().toISOString()
      };
      if (dataToSave.note === undefined) delete dataToSave.note;
      if (dataToSave.receipt === undefined) delete dataToSave.receipt;
      
      await addDoc(collection(db, 'transactions'), dataToSave);
    } catch (err) {
      console.error('Error adding transaction:', err);
    }
  };

  const deleteTransaction = async (id: string) => {
    if (!currentUser) return;
    try {
      await deleteDoc(doc(db, 'transactions', id));
    } catch (err) {
      console.error('Error deleting transaction:', err);
    }
  };

  const addSavingsGoal = async (g: Omit<SavingsGoal, 'id'>) => {
    if (!currentUser) return;
    try {
      const dataToSave = Object.fromEntries(Object.entries({ ...g, uid: currentUser.uid }).filter(([_, v]) => v !== undefined));
      await addDoc(collection(db, 'savingsGoals'), dataToSave);
    } catch (err) {
      console.error('Error adding savings goal:', err);
    }
  };

  const deleteSavingsGoal = async (id: string) => {
    if (!currentUser) return;
    try {
      const goal = savingsGoals.find(g => g.id === id);
      if (goal && goal.saved > 0) {
        await addTransaction({
          title: `Refund from ${goal.title}`,
          amount: goal.saved,
          type: 'income',
          category: 'Savings',
          date: new Date().toISOString(),
          note: `Goal deleted, returning saved funds`
        });
      }
      await deleteDoc(doc(db, 'savingsGoals', id));
    } catch (err) {
      console.error('Error deleting savings goal:', err);
    }
  };

  const updateSavingsGoal = async (id: string, updates: Partial<SavingsGoal>) => {
    if (!currentUser) return;
    try {
      const cleanUpdates = Object.fromEntries(Object.entries(updates).filter(([_, v]) => v !== undefined));
      await updateDoc(doc(db, 'savingsGoals', id), cleanUpdates);
    } catch (err) {
      console.error('Error updating savings goal:', err);
    }
  };

  const addSavingsHistory = async (h: Omit<SavingsHistoryItem, 'id'>) => {
    if (!currentUser) return;
    try {
      const dataToSave = Object.fromEntries(Object.entries({ ...h, uid: currentUser.uid }).filter(([_, v]) => v !== undefined));
      await addDoc(collection(db, 'savingsHistory'), dataToSave);
    } catch (err) {
      console.error('Error adding savings history:', err);
    }
  };

  const addAsset = async (a: Omit<Asset, 'id'>) => {
    if (!currentUser) return;
    try {
      const dataToSave = { ...a, uid: currentUser.uid };
      await addDoc(collection(db, 'assets'), dataToSave);
    } catch (err) {
      console.error('Error adding asset:', err);
    }
  };

  const updateAsset = async (id: string, updates: Partial<Asset>) => {
    if (!currentUser) return;
    try {
      await updateDoc(doc(db, 'assets', id), updates);
    } catch (err) {
      console.error('Error updating asset:', err);
    }
  };

  const buyAsset = (assetId: string, shares: number, price: number) => {
    const asset = assets.find(a => a.id === assetId);
    if (!asset) return;
    const totalCost = (asset.shares * asset.avgPrice) + (shares * price);
    const newShares = asset.shares + shares;
    updateAsset(assetId, {
      shares: newShares,
      avgPrice: totalCost / newShares,
      currentPrice: price,
    });
    addTransaction({
      title: `Bought ${shares} shares of ${asset.ticker}`,
      amount: shares * price,
      type: 'expense',
      category: 'Investment',
      date: new Date().toISOString()
    });
  };

  const sellAsset = (assetId: string, shares: number, price: number) => {
    const asset = assets.find(a => a.id === assetId);
    if (!asset) return;
    updateAsset(assetId, {
      shares: Math.max(0, asset.shares - shares),
      currentPrice: price,
    });
    addTransaction({
      title: `Sold ${shares} shares of ${asset.ticker}`,
      amount: shares * price,
      type: 'income',
      category: 'Investment',
      date: new Date().toISOString()
    });
  };

  const clearAssets = async () => {
    if (!currentUser) return;
    try {
      for (const asset of assets) {
        await deleteDoc(doc(db, 'assets', asset.id));
      }
    } catch (err) {
      console.error('Error clearing assets:', err);
    }
  };

  const addPastSuggestions = async (suggestions: string[]) => {
    if (!currentUser) return;
    const newSuggestions = suggestions.map(s => ({
      id: Math.random().toString(36).substr(2, 9),
      text: s,
      date: new Date().toISOString()
    }));
    const updatedSuggestions = [...newSuggestions, ...pastSuggestions];
    setPastSuggestions(updatedSuggestions);
    try {
      await updateDoc(doc(db, 'users', currentUser.uid), {
        pastSuggestions: updatedSuggestions
      });
    } catch (err) {
      console.error('Error saving past suggestions:', err);
    }
  };

  const clearPastSuggestions = async () => {
    if (!currentUser) return;
    setPastSuggestions([]);
    try {
      await updateDoc(doc(db, 'users', currentUser.uid), {
        pastSuggestions: []
      });
    } catch (err) {
      console.error('Error clearing past suggestions:', err);
    }
  };

  const updateUser = async (updates: Partial<User>) => {
    if (!currentUser) return;
    try {
      const cleanUpdates = Object.fromEntries(Object.entries(updates).filter(([_, v]) => v !== undefined));
      await setDoc(doc(db, 'users', currentUser.uid), { ...cleanUpdates, uid: currentUser.uid }, { merge: true });
    } catch (err) {
      console.error('Error updating user:', err);
    }
  };

  return (
    <DataContext.Provider value={{ 
      balance, 
      setBalance, 
      transactions, 
      addTransaction, 
      deleteTransaction, 
      savingsGoals, 
      addSavingsGoal, 
      deleteSavingsGoal, 
      updateSavingsGoal, 
      savingsHistory, 
      addSavingsHistory, 
      assets, 
      addAsset,
      updateAsset,
      buyAsset, 
      sellAsset, 
      clearAssets,
      pastSuggestions, 
      addPastSuggestions, 
      clearPastSuggestions, 
      user, 
      updateUser,
      currentUser,
      authLoading
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) throw new Error('useData must be used within DataProvider');
  return context;
};
