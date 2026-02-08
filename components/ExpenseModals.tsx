import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { X, Save, AlertCircle } from 'lucide-react';
import { useStore } from '../store';
import { glassButtonClass, glassClass, glassInputClass, generateId } from '../utils';
import { InputCurrency } from './ui/InputCurrency';

// Schema
const expenseSchema = z.object({
  amount: z.number().min(0.01, "Amount is required"),
  category: z.enum(['Materials', 'Labor', 'Equipment', 'Permits', 'Transportation', 'Utilities', 'Others']),
  subCategory: z.string().optional(),
  date: z.string().min(1, "Date is required"),
  description: z.string().optional(),
  vendorId: z.string().optional(),
}).refine((data) => {
  if (data.category === 'Others' && (!data.subCategory || data.subCategory.length < 2)) {
    return false;
  }
  return true;
}, {
  message: "Please specify what this 'Other' expense is",
  path: ["subCategory"],
});

type ExpenseFormValues = z.infer<typeof expenseSchema>;

interface ExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  editId?: string | null;
}

export const ExpenseModal: React.FC<ExpenseModalProps> = ({ isOpen, onClose, editId }) => {
  const { expenses, addExpense, updateExpense, vendors } = useStore();
  const [isAnimating, setIsAnimating] = useState(false);

  const { register, handleSubmit, watch, setValue, reset, formState: { errors } } = useForm<ExpenseFormValues>({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      amount: 0,
      category: 'Materials',
      date: new Date().toISOString().split('T')[0],
      description: '',
      vendorId: '',
    }
  });

  const selectedCategory = watch('category');
  const watchedAmount = watch('amount');

  useEffect(() => {
    if (isOpen) {
      setIsAnimating(true);
      if (editId) {
        const expense = expenses.find(e => e.id === editId);
        if (expense) {
          setValue('amount', expense.amount);
          setValue('category', expense.category);
          setValue('subCategory', expense.subCategory);
          setValue('date', expense.date);
          setValue('description', expense.description);
          setValue('vendorId', expense.vendorId || '');
        }
      } else {
        reset({
          amount: 0,
          category: 'Materials',
          date: new Date().toISOString().split('T')[0],
          description: '',
          subCategory: '',
          vendorId: '',
        });
      }
    } else {
      setTimeout(() => setIsAnimating(false), 300);
    }
  }, [isOpen, editId, expenses, setValue, reset]);

  const onSubmit = (data: ExpenseFormValues) => {
    if (editId) {
      updateExpense(editId, data);
    } else {
      addExpense({
        id: generateId(),
        ...data,
      });
    }
    onClose();
  };

  if (!isOpen && !isAnimating) return null;

  return (
    <div className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-all duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
      {/* Backdrop */}
      <div className="absolute inset-0 bg-slate-900/20 backdrop-blur-sm" onClick={onClose} />
      
      {/* Modal Content */}
      <div className={`relative w-full max-w-md bg-white border border-slate-200 rounded-xl shadow-xl transform transition-all duration-300 ${isOpen ? 'translate-y-0 scale-100' : 'translate-y-12 scale-95'}`}>
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold text-slate-900">
              {editId ? 'Edit Expense' : 'New Expense'}
            </h3>
            <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Amount Field */}
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700">Amount</label>
              <InputCurrency
                type="number"
                step="0.01"
                {...register('amount', { valueAsNumber: true })}
                placeholder="0.00"
                autoFocus
              />
              {errors.amount && <span className="text-red-500 text-xs flex items-center mt-1"><AlertCircle size={12} className="mr-1"/> {errors.amount.message}</span>}
            </div>

            {/* Category Field */}
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700">Category</label>
              <select {...register('category')} className={`${glassInputClass} appearance-none cursor-pointer bg-white`}>
                <option value="Materials">Materials</option>
                <option value="Labor">Labor</option>
                <option value="Equipment">Equipment</option>
                <option value="Permits">Permits</option>
                <option value="Transportation">Transportation</option>
                <option value="Utilities">Utilities</option>
                <option value="Others">Others</option>
              </select>
            </div>
            
            {/* Vendor Field (New) */}
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700">Vendor (Optional)</label>
              <select {...register('vendorId')} className={`${glassInputClass} appearance-none cursor-pointer bg-white`}>
                <option value="">-- Select Vendor --</option>
                {vendors.map(v => (
                  <option key={v.id} value={v.id}>{v.name}</option>
                ))}
              </select>
            </div>

            {/* CONDITIONAL SUB-INPUT FOR 'OTHERS' */}
            {selectedCategory === 'Others' && (
               <div className="space-y-1.5 animate-fade-in">
                 <label className="text-sm font-medium text-slate-700">Specify Other</label>
                 <textarea
                   {...register('subCategory')}
                   placeholder="e.g., Custom Vendor Fee"
                   className={`${glassInputClass} resize-none h-20`}
                   maxLength={140}
                 />
                 <div className="flex justify-end">
                    <span className="text-[10px] text-slate-400">Required for 'Others'</span>
                 </div>
                 {errors.subCategory && <span className="text-red-500 text-xs flex items-center"><AlertCircle size={12} className="mr-1"/> {errors.subCategory.message}</span>}
               </div>
            )}

            {/* Date Field */}
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700">Date</label>
              <input
                type="date"
                {...register('date')}
                className={`${glassInputClass}`}
              />
              {errors.date && <span className="text-red-500 text-xs">{errors.date.message}</span>}
            </div>

            {/* Description */}
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700">Notes (Optional)</label>
              <textarea
                {...register('description')}
                className={`${glassInputClass} resize-none h-24`}
                placeholder="Details about this expense..."
              />
            </div>

            {/* Footer Preview */}
            <div className="pt-5 mt-2 border-t border-slate-100 flex items-center justify-between">
              <div className="text-sm text-slate-500">
                Adding: <span className="text-slate-900 font-semibold">${watchedAmount || 0}</span>
              </div>
              <button
                type="submit"
                className={`${glassButtonClass} bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm flex items-center gap-2`}
              >
                <Save size={16} />
                {editId ? 'Update' : 'Save Expense'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};