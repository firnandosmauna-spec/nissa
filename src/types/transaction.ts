export type TransactionType = 'cash-in' | 'cash-out';

export type TransactionCategory = 
  | 'Food'
  | 'Transport'
  | 'Salary'
  | 'Sales'
  | 'Utilities'
  | 'Entertainment'
  | 'Healthcare'
  | 'Shopping'
  | 'Other';

export interface Transaction {
  id: string;
  amount: number;
  type: TransactionType;
  category: TransactionCategory;
  notes?: string;
  date: Date;
  createdAt: Date;
}

export const CATEGORIES: TransactionCategory[] = [
  'Food',
  'Transport',
  'Salary',
  'Sales',
  'Utilities',
  'Entertainment',
  'Healthcare',
  'Shopping',
  'Other',
];

export const CATEGORY_COLORS: Record<TransactionCategory, string> = {
  Food: '#f59e0b',
  Transport: '#3b82f6',
  Salary: '#10b981',
  Sales: '#10b981',
  Utilities: '#8b5cf6',
  Entertainment: '#ec4899',
  Healthcare: '#ef4444',
  Shopping: '#06b6d4',
  Other: '#64748b',
};
