import type { Timestamp, FieldValue } from 'firebase/firestore';

export interface UserProfile {
  uid: string;
  email: string;
  displayName?: string | null;
  createdAt: Timestamp | FieldValue | Date;
}

export interface Expense {
  id: string;
  title: string;
  amount: number;
  category: string;
  date: Timestamp | Date;
  note?: string;
  receiptUrl?: string;
  createdAt?: Timestamp | FieldValue | Date;
}

export interface Deadline {
  id: string;
  title: string;
  amount?: number;
  dueDate: Timestamp | Date;
  description?: string;
  isPaid: boolean;
  createdAt?: Timestamp | FieldValue | Date;
}

export interface Budget {
    id: string;
    month: Timestamp;
    monthlyLimit: number;
    weeklyLimit: number;
    dailyLimit: number;
    categoryBudgets: { [key: string]: number };
}
