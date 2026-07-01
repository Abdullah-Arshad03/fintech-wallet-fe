export interface User {
  id: string;
  email: string;
  name: string;
}

export interface AuthResponse {
  accessToken: string;
  user: User;
}

export interface Account {
  id: string;
  balanceMinor: number;
  currency: string;
  createdAt: string;
  updatedAt: string;
}

export interface Transaction {
  id: string;
  type: 'DEPOSIT' | 'CREDIT' | 'DEBIT';
  amountMinor: number;
  category: string | null;
  description: string | null;
  createdAt: string;
}

export interface TransactionList {
  items: Transaction[];
  total: number;
}

export interface TransferResult {
  transferId: string;
  status: string;
  amountMinor: number;
  senderBalanceMinor: number;
  description: string | null;
  createdAt: string;
}

export interface Insights {
  currency: string;
  balanceMinor: number;
  month: {
    incomeMinor: number;
    spendingMinor: number;
    netMinor: number;
    transactionCount: number;
  };
  topSpendingCategories: { category: string; totalMinor: number; count: number }[];
  trend: { month: string; spendingMinor: number; incomeMinor: number }[];
  unusual: {
    id: string;
    category: string;
    amountMinor: number;
    categoryAverageMinor: number;
    description: string | null;
    createdAt: string;
  }[];
  observations: string[];
}
