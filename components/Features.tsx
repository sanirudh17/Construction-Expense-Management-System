import React, { useState } from 'react';
import { useStore } from '../store';
import { Expense, Subscription, Income } from '../types';
import { formatCurrency, formatDate, getBadgeColor, glassInputClass } from '../utils';
import { Edit2, Trash2, Search, Plus, Calendar, RotateCw, BellRing, MoreHorizontal } from 'lucide-react';
import { ActionButton, GlassCard } from './ui/LayoutComponents';
import { ExpenseModal } from './ExpenseModals';
import { SubscriptionModal } from './SubscriptionModal';
import { IncomeModal } from './IncomeModal';
import { useConfirmDelete } from '../hooks';

// --- Shared Components ---

const EmptyState = ({ label }: { label: string }) => (
  <div className="flex flex-col items-center justify-center py-24 text-slate-400 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50/50">
    <div className="w-12 h-12 rounded-full bg-white border border-slate-200 flex items-center justify-center mb-3 shadow-sm">
      <Search size={20} className="text-slate-300" />
    </div>
    <p className="font-medium text-slate-500">No {label} found</p>
    <p className="text-sm text-slate-400">Get started by adding a new item</p>
  </div>
);

// --- Expenses List View ---

export const ExpensesView: React.FC = () => {
  const { expenses, deleteExpense, currentProjectId } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  
  const confirmDelete = useConfirmDelete('Expense', deleteExpense);

  const projectExpenses = expenses.filter(e => e.projectId === currentProjectId);

  const filtered = projectExpenses.filter(e => 
    e.category.toLowerCase().includes(searchTerm.toLowerCase()) || 
    e.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    e.subCategory?.toLowerCase().includes(searchTerm.toLowerCase())
  ).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const handleEdit = (id: string) => {
    setEditId(id);
    setModalOpen(true);
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    confirmDelete(id);
  };

  const handleAdd = () => {
    setEditId(null);
    setModalOpen(true);
  }

  return (
    <div className="pb-24 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-slate-900 tracking-tight">Expenses</h2>
          <p className="text-slate-500 text-sm">Track and manage project costs</p>
        </div>
        <ActionButton onClick={handleAdd}>
          <div className="flex items-center gap-2"><Plus size={16} /> Add Expense</div>
        </ActionButton>
      </div>

      <div className="mb-6">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
          <input 
            type="text" 
            placeholder="Search expenses..." 
            className={`${glassInputClass} pl-9`}
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-3">
        {filtered.length === 0 ? <EmptyState label="expenses" /> : filtered.map((expense) => (
          <GlassCard key={expense.id} className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between group hover:border-indigo-200 transition-all cursor-default">
            <div className="flex items-center gap-4 mb-3 sm:mb-0">
               {/* Icon Box */}
              <div className="w-10 h-10 rounded-md bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 shrink-0">
                  <span className="font-semibold text-xs text-slate-500">{expense.category.substring(0,2).toUpperCase()}</span>
              </div>
              
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="font-semibold text-slate-900 text-base">{formatCurrency(expense.amount)}</span>
                  <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded border ${getBadgeColor(expense.category)}`}>
                    {expense.category === 'Others' && expense.subCategory ? `Other: ${expense.subCategory}` : expense.category}
                  </span>
                </div>
                <div className="text-sm text-slate-500 mt-0.5 flex items-center gap-2">
                  <Calendar size={12} className="text-slate-400" /> {formatDate(expense.date)} 
                  {expense.description && <span className="text-slate-400">• {expense.description}</span>}
                </div>
              </div>
            </div>
            
            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity self-end sm:self-center">
              <button onClick={() => handleEdit(expense.id)} className="p-2 hover:bg-slate-100 rounded text-slate-500 hover:text-indigo-600 transition-colors"><Edit2 size={16} /></button>
              <button onClick={(e) => handleDelete(expense.id, e)} className="p-2 hover:bg-slate-100 rounded text-slate-500 hover:text-red-600 transition-colors"><Trash2 size={16} /></button>
            </div>
          </GlassCard>
        ))}
      </div>
      
      <ExpenseModal isOpen={isModalOpen} onClose={() => setModalOpen(false)} editId={editId} />
    </div>
  );
};

// --- Subscriptions View ---

export const SubscriptionsView: React.FC = () => {
  const { subscriptions, deleteSubscription, currentProjectId } = useStore();
  const [isModalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  
  const confirmDelete = useConfirmDelete('Subscription', deleteSubscription);

  const projectSubs = subscriptions.filter(s => s.projectId === currentProjectId);

  const handleAdd = () => {
    setEditId(null);
    setModalOpen(true);
  };

  const handleEdit = (id: string) => {
    setEditId(id);
    setModalOpen(true);
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    confirmDelete(id);
  };

  const isGhost = (sub: Subscription) => !sub.active && new Date(sub.nextRenewal) < new Date();

  return (
    <div className="pb-24 animate-fade-in">
      <div className="flex justify-between items-center mb-6">
        <div>
           <h2 className="text-2xl font-semibold text-slate-900 tracking-tight">Subscriptions</h2>
           <p className="text-slate-500 text-sm">Recurring payments & services</p>
        </div>
        <ActionButton onClick={handleAdd}>
           <div className="flex items-center gap-2"><Plus size={16} /> New Sub</div>
        </ActionButton>
      </div>

      {projectSubs.length === 0 ? <EmptyState label="subscriptions" /> : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projectSubs.map(sub => {
            const ghost = isGhost(sub);
            return (
              <GlassCard key={sub.id} className={`relative flex flex-col justify-between group hover:shadow-md transition-shadow ${ghost ? 'border-rose-200 bg-rose-50/30' : ''}`}>
                 <div className="flex justify-between items-start mb-4">
                    <div className="w-10 h-10 rounded-md bg-white border border-slate-200 shadow-sm flex items-center justify-center text-indigo-600 font-bold text-sm">
                        {sub.name.substring(0,1)}
                    </div>
                    <button className="text-slate-300 hover:text-slate-500">
                        <MoreHorizontal size={16} />
                    </button>
                 </div>

                 <div className="mb-4">
                    <h3 className="font-semibold text-slate-900">{sub.name}</h3>
                    <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-600">{sub.tag || 'General'}</span>
                        {ghost && <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-100 text-rose-600 flex items-center gap-1"><BellRing size={10}/> Ghost</span>}
                    </div>
                 </div>

                 <div className="pt-4 border-t border-slate-100 flex items-end justify-between">
                     <div>
                         <p className="text-slate-400 text-xs font-medium uppercase tracking-wide">Cost</p>
                         <div className="flex items-baseline gap-1">
                             <span className="text-lg font-semibold text-slate-900">{formatCurrency(sub.amount)}</span>
                             <span className="text-xs text-slate-500">/{sub.billingCycle === 'Monthly' ? 'mo' : 'yr'}</span>
                         </div>
                     </div>
                     <div className="text-right">
                         <div className={`text-xs flex items-center gap-1 ${sub.active ? 'text-emerald-600' : ghost ? 'text-rose-600' : 'text-slate-400'}`}>
                             <RotateCw size={12} />
                             {sub.active ? 'Active' : 'Inactive'}
                         </div>
                         <div className="text-[10px] text-slate-400 mt-1">
                            Due: {formatDate(sub.nextRenewal)}
                         </div>
                     </div>
                 </div>

                 {/* Edit/Delete Overlay */}
                 <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity bg-white/80 backdrop-blur rounded p-1">
                    <button onClick={() => handleEdit(sub.id)} className="p-1.5 hover:bg-slate-100 rounded text-slate-500 hover:text-indigo-600"><Edit2 size={14} /></button>
                    <button onClick={(e) => handleDelete(sub.id, e)} className="p-1.5 hover:bg-slate-100 rounded text-slate-500 hover:text-rose-600"><Trash2 size={14} /></button>
                 </div>
              </GlassCard>
            );
          })}
        </div>
      )}
      <SubscriptionModal isOpen={isModalOpen} onClose={() => setModalOpen(false)} editId={editId} />
    </div>
  );
};

// --- Income View ---

export const IncomeView: React.FC = () => {
    const { income, deleteIncome, currentProjectId } = useStore();
    const [isModalOpen, setModalOpen] = useState(false);
    const [editId, setEditId] = useState<string | null>(null);
    
    const confirmDelete = useConfirmDelete('Income', deleteIncome);

    const projectIncome = income.filter(i => i.projectId === currentProjectId);

    const handleAdd = () => {
      setEditId(null);
      setModalOpen(true);
    };

    const handleEdit = (id: string) => {
      setEditId(id);
      setModalOpen(true);
    };

    const handleDelete = (id: string, e: React.MouseEvent) => {
      e.stopPropagation();
      confirmDelete(id);
    };

    const sortedIncome = [...projectIncome].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return (
        <div className="pb-24 animate-fade-in">
            <div className="flex justify-between items-center mb-6">
                <div>
                   <h2 className="text-2xl font-semibold text-slate-900 tracking-tight">Income</h2>
                   <p className="text-slate-500 text-sm">Revenue streams and payments</p>
                </div>
                <ActionButton onClick={handleAdd}>
                    <div className="flex items-center gap-2"><Plus size={16} /> Add Income</div>
                </ActionButton>
            </div>
            
            {sortedIncome.length === 0 ? <EmptyState label="income" /> : (
               <div className="space-y-3">
                 {sortedIncome.map(inc => (
                    <GlassCard key={inc.id} className="p-4 flex flex-col sm:flex-row items-center justify-between group hover:border-emerald-200 transition-all">
                         <div className="flex items-center gap-4 w-full sm:w-auto mb-3 sm:mb-0">
                            <div className="w-10 h-10 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
                                <span className="font-bold">$</span>
                            </div>
                            <div>
                                <div className="font-medium text-slate-900 flex items-center gap-2">
                                  {inc.source}
                                  {inc.source === 'Others' && inc.subSource && <span className="text-xs bg-emerald-50 text-emerald-700 px-2 rounded border border-emerald-100">{inc.subSource}</span>}
                                </div>
                                <div className="text-sm text-slate-500">{formatDate(inc.date)} {inc.description && `• ${inc.description}`}</div>
                            </div>
                         </div>
                         <div className="flex items-center gap-6 w-full sm:w-auto justify-between sm:justify-end">
                             <div className="text-lg font-semibold text-emerald-600">+{formatCurrency(inc.amount)}</div>
                             <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button onClick={() => handleEdit(inc.id)} className="p-2 hover:bg-slate-100 rounded text-slate-500 hover:text-indigo-600 transition-colors"><Edit2 size={16} /></button>
                                <button onClick={(e) => handleDelete(inc.id, e)} className="p-2 hover:bg-slate-100 rounded text-slate-500 hover:text-rose-600 transition-colors"><Trash2 size={16} /></button>
                             </div>
                         </div>
                    </GlassCard>
                 ))}
               </div>
            )}
            <IncomeModal isOpen={isModalOpen} onClose={() => setModalOpen(false)} editId={editId} />
        </div>
    );
};