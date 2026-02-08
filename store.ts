import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Expense, Subscription, Income, View, Project, Budget, Vendor, ExpenseCategory, QuickActionTemplate } from './types';
import { generateId } from './utils';

interface NotificationsState {
  ghostAlerts: boolean;
  weeklyReports: boolean;
  highSpend: boolean;
}

interface ToastState {
  message: string | null;
  type: 'success' | 'error' | null;
}

interface AppState {
  // Global View State
  currentView: View;
  notifications: NotificationsState;
  toast: ToastState;
  
  // Multi-Project State
  projects: Project[];
  currentProjectId: string;
  
  // Data State
  expenses: Expense[];
  subscriptions: Subscription[];
  income: Income[];
  budgets: Record<string, Budget>; // Keyed by projectId
  vendors: Vendor[];
  quickTemplates: QuickActionTemplate[];

  // Actions
  setView: (view: View) => void;
  setNotification: (key: keyof NotificationsState, value: boolean) => void;
  showToast: (message: string, type?: 'success' | 'error') => void;
  hideToast: () => void;

  // Project Actions
  addProject: (name: string) => void;
  switchProject: (id: string) => void;
  deleteProject: (id: string) => void;

  // Budget Actions
  setBudget: (projectId: string, budget: Budget) => void;

  // Vendor Actions
  addVendor: (vendor: Omit<Vendor, 'id' | 'projectId'>) => void;
  deleteVendor: (id: string) => void;

  // Template Actions
  addQuickTemplate: (template: Omit<QuickActionTemplate, 'id'>) => void;
  updateQuickTemplate: (id: string, template: Partial<QuickActionTemplate>) => void;
  deleteQuickTemplate: (id: string) => void;

  // Data Actions (Scoped to Current Project)
  addExpense: (expense: Omit<Expense, 'projectId'>) => void;
  updateExpense: (id: string, expense: Partial<Expense>) => void;
  deleteExpense: (id: string) => void;

  addSubscription: (sub: Omit<Subscription, 'projectId'>) => void;
  updateSubscription: (id: string, sub: Partial<Subscription>) => void;
  deleteSubscription: (id: string) => void;

  addIncome: (inc: Omit<Income, 'projectId'>) => void;
  updateIncome: (id: string, inc: Partial<Income>) => void;
  deleteIncome: (id: string) => void;

  clearAllData: () => void;
  getExportData: () => { expenses: Expense[]; subscriptions: Subscription[]; income: Income[] };
}

// --- Mock Data Initialization ---

const defaultProjectId = 'proj_1';

const initialProjects: Project[] = [
  { id: defaultProjectId, name: 'Main Construction Site', created: new Date().toISOString() },
  { id: 'proj_2', name: 'Downtown Renovation', created: new Date().toISOString() }
];

const initialVendors: Vendor[] = [
  { id: 'v1', projectId: defaultProjectId, name: 'ABC Concrete', contact: 'sales@abc.com', category: 'Materials' },
  { id: 'v2', projectId: defaultProjectId, name: 'City Equipment Rentals', contact: '555-0123', category: 'Equipment' },
  { id: 'v3', projectId: defaultProjectId, name: 'ProStaffing', contact: 'hr@prostaff.com', category: 'Labor' },
];

const initialBudgets: Record<string, Budget> = {
  [defaultProjectId]: {
    projectId: defaultProjectId,
    total: 10000,
    categories: {
      'Materials': 5000,
      'Labor': 3000,
      'Equipment': 1500
    }
  }
};

const initialExpenses: Expense[] = [
  { id: '1', projectId: defaultProjectId, amount: 4500.00, category: 'Materials', date: '2023-10-15', description: 'Concrete foundation mix', vendorId: 'v1' },
  { id: '2', projectId: defaultProjectId, amount: 3200.00, category: 'Labor', date: '2023-10-18', description: 'Framing crew - Week 1', vendorId: 'v3' },
  { id: '3', projectId: defaultProjectId, amount: 150.00, category: 'Others', subCategory: 'Fuel Haul', date: '2023-10-20', description: 'Diesel for generator' },
  { id: '4', projectId: defaultProjectId, amount: 800.00, category: 'Equipment', date: '2023-10-22', description: 'Excavator rental', vendorId: 'v2' },
  { id: '5', projectId: 'proj_2', amount: 300.00, category: 'Others', subCategory: 'Site Cleanup', date: '2023-10-25', description: 'Debris removal fee' },
];

const initialSubs: Subscription[] = [
  { id: '1', projectId: defaultProjectId, name: 'Procore', amount: 499.00, billingCycle: 'Monthly', nextRenewal: '2023-11-01', active: true, tag: 'Project A', monthlyEquiv: 499.00 },
  { id: '2', projectId: defaultProjectId, name: 'AutoCAD', amount: 1800.00, billingCycle: 'Yearly', nextRenewal: '2024-05-15', active: true, tag: 'Design', monthlyEquiv: 150.00 },
];

const initialIncome: Income[] = [
  { id: '1', projectId: defaultProjectId, amount: 15000.00, source: 'Milestones', date: '2023-10-01', description: 'Phase 1 Completion' },
  { id: '2', projectId: 'proj_2', amount: 5000.00, source: 'Client Payments', date: '2023-10-15', description: 'Retainer fee' },
];

const initialQuickTemplates: QuickActionTemplate[] = [
  { id: 't1', name: 'Labor Day', category: 'Labor', amount: 250, description: '8hr skilled worker', vendorId: null },
  { id: 't2', name: 'Concrete Load', category: 'Materials', amount: 1200, description: '10m³ ready-mix', vendorId: 'v1' },
  { id: 't3', name: 'Equipment Rental', category: 'Equipment', amount: 450, description: 'Excavator daily', vendorId: 'v2' },
  { id: 't4', name: 'Permit Fee', category: 'Permits', amount: 150, description: 'Local approval', vendorId: null },
  { id: 't5', name: 'Fuel Run', category: 'Transportation', amount: 80, description: 'Diesel refill', vendorId: null },
];

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      currentView: 'dashboard',
      expenses: initialExpenses,
      subscriptions: initialSubs,
      income: initialIncome,
      projects: initialProjects,
      currentProjectId: defaultProjectId,
      budgets: initialBudgets,
      vendors: initialVendors,
      quickTemplates: initialQuickTemplates,
      notifications: {
        ghostAlerts: true,
        weeklyReports: true,
        highSpend: true,
      },
      toast: { message: null, type: null },

      setView: (view) => set({ currentView: view }),
      setNotification: (key, value) => set((state) => ({ 
        notifications: { ...state.notifications, [key]: value } 
      })),

      showToast: (message, type = 'success') => {
        set({ toast: { message, type } });
        setTimeout(() => {
            set({ toast: { message: null, type: null } });
        }, 3000);
      },
      hideToast: () => set({ toast: { message: null, type: null } }),

      // Project Actions
      addProject: (name) => set((state) => {
        const id = generateId();
        return {
          projects: [...state.projects, { id, name, created: new Date().toISOString() }],
          currentProjectId: id // Auto-switch
        };
      }),
      switchProject: (id) => set({ currentProjectId: id }),
      deleteProject: (id) => set((state) => {
        const newProjects = state.projects.filter(p => p.id !== id);
        const newCurrent = state.currentProjectId === id ? (newProjects[0]?.id || '') : state.currentProjectId;
        
        // Remove related data
        const newBudgets = { ...state.budgets };
        delete newBudgets[id];

        return {
          projects: newProjects,
          currentProjectId: newCurrent,
          expenses: state.expenses.filter(e => e.projectId !== id),
          income: state.income.filter(i => i.projectId !== id),
          subscriptions: state.subscriptions.filter(s => s.projectId !== id),
          vendors: state.vendors.filter(v => v.projectId !== id),
          budgets: newBudgets,
        };
      }),

      // Budget Actions
      setBudget: (projectId, budget) => set((state) => ({
        budgets: { ...state.budgets, [projectId]: budget }
      })),

      // Vendor Actions
      addVendor: (vendor) => set((state) => ({
        vendors: [...state.vendors, { ...vendor, id: generateId(), projectId: state.currentProjectId }]
      })),
      deleteVendor: (id) => set((state) => ({
        vendors: state.vendors.filter(v => v.id !== id),
        expenses: state.expenses.map(e => e.vendorId === id ? { ...e, vendorId: undefined } : e)
      })),

      // Template Actions
      addQuickTemplate: (template) => set((state) => ({
        quickTemplates: [...state.quickTemplates, { ...template, id: generateId() }]
      })),
      updateQuickTemplate: (id, template) => set((state) => ({
        quickTemplates: state.quickTemplates.map(t => t.id === id ? { ...t, ...template } : t)
      })),
      deleteQuickTemplate: (id) => set((state) => ({
        quickTemplates: state.quickTemplates.filter(t => t.id !== id)
      })),

      // Data Actions (Scoped to Current Project)
      addExpense: (expense) => set((state) => ({ 
        expenses: [...state.expenses, { ...expense, projectId: state.currentProjectId }] 
      })),
      updateExpense: (id, expense) => set((state) => ({
        expenses: state.expenses.map((e) => (e.id === id ? { ...e, ...expense } : e)),
      })),
      deleteExpense: (id) => set((state) => ({ expenses: state.expenses.filter((e) => e.id !== id) })),

      addSubscription: (sub) => set((state) => {
        const monthlyEquiv = sub.billingCycle === 'Monthly' ? sub.amount : sub.amount / 12;
        return { 
          subscriptions: [...state.subscriptions, { ...sub, projectId: state.currentProjectId, monthlyEquiv }] 
        };
      }),
      updateSubscription: (id, sub) => set((state) => ({
        subscriptions: state.subscriptions.map((s) => {
          if (s.id === id) {
            const merged = { ...s, ...sub };
            merged.monthlyEquiv = merged.billingCycle === 'Monthly' ? merged.amount : merged.amount / 12;
            return merged;
          }
          return s;
        }),
      })),
      deleteSubscription: (id) => set((state) => ({ subscriptions: state.subscriptions.filter((s) => s.id !== id) })),

      addIncome: (inc) => set((state) => ({ 
        income: [...state.income, { ...inc, projectId: state.currentProjectId }] 
      })),
      updateIncome: (id, inc) => set((state) => ({
        income: state.income.map((i) => (i.id === id ? { ...i, ...inc } : i)),
      })),
      deleteIncome: (id) => set((state) => ({ income: state.income.filter((i) => i.id !== id) })),

      clearAllData: () => set({ expenses: [], subscriptions: [], income: [], projects: [], vendors: [], budgets: {} }),
      getExportData: () => {
        const s = get();
        return { 
          expenses: s.expenses.filter(e => e.projectId === s.currentProjectId), 
          subscriptions: s.subscriptions.filter(s => s.projectId === s.currentProjectId), 
          income: s.income.filter(i => i.projectId === s.currentProjectId) 
        };
      }
    }),
    {
      name: 'prismflow-storage',
    }
  )
);