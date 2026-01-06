import type { Timestamp, FieldValue } from 'firebase/firestore';

export interface UserProfile {
  uid: string;
  email: string;
  displayName?: string | null;
  hasOnboarded: boolean;
  createdAt: Timestamp | FieldValue | Date;
}

export interface Expense {
  id?: string;
  amount: number;
  category: string;
  paymentMethod: string;
  note?: string;
  date: Timestamp | FieldValue | Date;
  createdAt: Timestamp | FieldValue | Date;
}

export interface Deadline {
  id?: string;
  title: string;
  amount?: number;
  dueDate: Timestamp | FieldValue | Date;
  description?: string;
  isPaid: boolean;
  createdAt: Timestamp | FieldValue | Date;
}
