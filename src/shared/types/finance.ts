export interface Category {
  id: string;
  name: string;
  slug: string;
}

export interface Transaction {
  id: string;
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  counterparty: string;
  description: string;
  avatarUrl: string | null;
  amount: string;
  date: string;
  isRecurring: boolean;
}

export interface Pagination {
  items: Transaction[];
  total: number;
  page: number;
  pageSize: number;
}

export interface Budget {
  id: string;
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  maximum: string;
  spent: string;
  remaining: string;
  themeColor: string;
}

export interface Pot {
  id: string;
  name: string;
  target: string;
  total: string;
  themeColor: string;
}

export type BillStatus = 'paid' | 'upcoming' | 'due-soon' | 'overdue';

export interface RecurringBill {
  id: string;
  categoryId: string;
  categoryName: string;
  counterparty: string;
  avatarUrl: string | null;
  amount: string;
  dayOfMonth: number;
  nextDueAt: string;
  status: BillStatus;
  lastPaidAt: string | null;
}

export interface Overview {
  balance: string;
  income: string;
  expenses: string;
  recentTransactions: Array<{
    id: string;
    counterparty: string;
    categoryName: string;
    amount: string;
    date: string;
    avatarUrl: string | null;
  }>;
}
