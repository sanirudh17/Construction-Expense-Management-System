export type View = 'dashboard' | 'expenses' | 'subscriptions' | 'income' | 'settings';

export type ExpenseCategory = 
  | 'Materials' 
  | 'Labor' 
  | 'Equipment' 
  | 'Permits' 
  | 'Transportation' 
  | 'Utilities' 
  | 'Others';

export type IncomeSource = 
  | 'Milestones' 
  | 'Invoices' 
  | 'Client Payments' 
  | 'Others';

export type BillingCycle = 'Monthly' | 'Yearly';

export interface Project {
  id: string;
  name: string;
  created: string; // ISO String
}

export interface Budget {
  projectId: string;
  total: number;
  categories: Partial<Record<ExpenseCategory, number>>;
}

export interface Vendor {
  id: string;
  projectId: string; // Linked Project
  name: string;
  contact: string;
  category: string;
}

export interface Expense {
  id: string;
  projectId: string; // Linked Project
  amount: number;
  category: ExpenseCategory;
  subCategory?: string;
  vendorId?: string; // Linked Vendor
  date: string;
  description?: string;
}

export interface Subscription {
  id: string;
  projectId: string; // Linked Project
  name: string;
  amount: number;
  billingCycle: BillingCycle;
  nextRenewal: string;
  description?: string;
  tag?: string;
  active: boolean;
  monthlyEquiv: number;
}

export interface Income {
  id: string;
  projectId: string; // Linked Project
  amount: number;
  source: IncomeSource;
  subSource?: string;
  date: string;
  description?: string;
}

export interface QuickActionTemplate {
  id: string;
  name: string;
  category: ExpenseCategory;
  amount: number;
  description: string;
  vendorId?: string | null;
}

// Chart Data Types
export interface MonthlyTrendData {
  name: string;
  expenses: number;
  income: number;
  others: number;
}

export interface CategoryPieData {
  name: string;
  value: number;
  fill: string;
  details?: string[];
}