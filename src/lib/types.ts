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
  status: 'upcoming' | 'paid' | 'overdue';
  lastAlertSent?: number; // Stores remaining days when last alert was sent
  pointsDeducted?: boolean; // True if penalty has been applied for the current day
  lastPenaltyDate?: Timestamp;
  rewardApplied?: boolean;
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

export interface RewardState {
    id: 'userPoints';
    points: number;
    badge?: 'Bronze' | 'Silver' | 'Gold';
}
