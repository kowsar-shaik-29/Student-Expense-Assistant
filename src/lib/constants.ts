import { GraduationCap, Bus, Utensils, BookOpen, Film, Building, Wallet } from 'lucide-react';

export const EXPENSE_CATEGORIES = [
  { value: 'Fees', label: 'School / College Fees', icon: GraduationCap },
  { value: 'Hostel', label: 'Hostel Fees', icon: Building },
  { value: 'Food', label: 'Food', icon: Utensils },
  { value: 'Travel', label: 'Travel', icon: Bus },
  { value: 'Books', label: 'Books & Supplies', icon: BookOpen },
  { value: 'Entertainment', label: 'Entertainment', icon: Film },
  { value: 'Other', label: 'Other', icon: Wallet },
];

export const DEADLINE_TITLES = [
    'Admission Fees',
    'Exam Fees',
    'Hostel Fees',
    'Transport Fees',
    'Library Fees',
    'Semester Fees',
    'Other',
];

export const PAYMENT_METHODS = [
  { value: 'Cash', label: 'Cash' },
  { value: 'Credit Card', label: 'Credit Card' },
  { value: 'Debit Card', label: 'Debit Card' },
  { value: 'UPI', label: 'UPI' },
  { value: 'Net Banking', label: 'Net Banking' },
];
