import { UtensilsCrossed, Car, GraduationCap, ShoppingBag, Home, Landmark, CreditCard, Smartphone, Wallet } from 'lucide-react';

export const EXPENSE_CATEGORIES = [
  { value: 'Food', label: 'Food', icon: UtensilsCrossed },
  { value: 'Travel', label: 'Travel', icon: Car },
  { value: 'Fees', label: 'Fees', icon: GraduationCap },
  { value: 'Shopping', label: 'Shopping', icon: ShoppingBag },
  { value: 'Housing', label: 'Housing', icon: Home },
  { value: 'Other', label: 'Other', icon: Wallet },
];

export const PAYMENT_METHODS = [
  { value: 'Card', label: 'Card', icon: CreditCard },
  { value: 'UPI', label: 'UPI', icon: Smartphone },
  { value: 'Bank Transfer', label: 'Bank Transfer', icon: Landmark },
  { value: 'Cash', label: 'Cash', icon: Wallet },
];

export const DEADLINE_TITLES = [
  'Exam Fee',
  'Admission Fee',
  'Book Payment',
  'Hostel Fee',
  'Mess Fee',
  'Tuition Fee',
  'Utilities Bill',
  'Other',
];
