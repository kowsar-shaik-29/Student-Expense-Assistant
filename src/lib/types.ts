import type { Timestamp, FieldValue } from 'firebase/firestore';

export interface UserProfile {
  uid: string;
  email: string;
  displayName?: string | null;
  createdAt: Timestamp | FieldValue | Date;
}

export interface Expense {
  id: string;
  amount: number;
  category: string;
  date: Timestamp | Date;
  note?: string;
  createdAt?: Timestamp | FieldValue | Date;
}
