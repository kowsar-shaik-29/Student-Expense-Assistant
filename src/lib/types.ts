import type { Timestamp, FieldValue } from 'firebase/firestore';

export interface UserProfile {
  uid: string;
  email: string;
  displayName?: string | null;
  hasOnboarded: boolean;
  createdAt: Timestamp | FieldValue;
}

export interface Expense {
  id?: string;
  amount: number;
  category: string;
  paymentMethod: string;
  note?: string;
  createdAt: Timestamp | FieldValue;
}

export interface Deadline {
  id?: string;
  title: string;
  amount?: number;
  dueDate: Timestamp | FieldValue;
  description?: string;
  isPaid: boolean;
  createdAt: Timestamp | FieldValue;
}
