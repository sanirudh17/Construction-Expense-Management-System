import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { X, Save, AlertCircle, TrendingUp } from 'lucide-react';
import { useStore } from '../store';
import { glassButtonClass, glassClass, glassInputClass, generateId } from '../utils';
import { InputCurrency } from './ui/InputCurrency';

const incomeSchema = z.object({
  amount: z.number().min(0.01, "Amount is required"),
  source: z.enum(['Milestones', 'Invoices', 'Client Payments', 'Others']),
  subSource: z.string().optional(),
  date: z.string().min(1, "Date is required"),
  description: z.string().optional(),
}).refine((data) => {
  if (data.source === 'Others' && (!data.subSource || data.subSource.length < 2)) {
    return false;
  }
  return true;
}, {
  message: "Please specify the source",
  path: ["subSource"],
});

type IncomeFormValues = z.infer<typeof incomeSchema>;

interface IncomeModalProps {
  isOpen: boolean;
  onClose: () => void;
  editId?: string | null;
}

export const IncomeModal: React.FC<IncomeModalProps> = ({ isOpen, onClose, editId }) => {
  const { income, addIncome, updateIncome } = useStore();
  const [isAnimating, setIsAnimating] = useState(false);

  const { register, handleSubmit, watch, setValue, reset, formState: { errors } } = useForm<IncomeFormValues>({
    resolver: zodResolver(incomeSchema),
    defaultValues: {
      amount: 0,
      source: 'Milestones',
      date: new Date().toISOString().split('T')[0],
      description: '',
      subSource: '',
    }
  });

  const selectedSource = watch('source');
  const watchedAmount = watch('amount');

  useEffect(() => {
    if (isOpen) {
      setIsAnimating(true);
      if (editId) {
        const inc = income.find(i => i.id === editId);
        if (inc) {
          setValue('amount', inc.amount);
          setValue('source', inc.source);
          setValue('subSource', inc.subSource);
          setValue('date', inc.date);
          setValue('description', inc.description);
        }
      } else {
        reset({
          amount: 0,
          source: 'Milestones',
          date: new Date().toISOString().split('T')[0],
          description: '',
          subSource: '',
        });
      }
    } else {
      setTimeout(() => setIsAnimating(false), 300);
    }
  }, [isOpen, editId, income, setValue, reset]);

  const onSubmit = (data: IncomeFormValues) => {
    if (editId) {
      updateIncome(editId, data);
    } else {
      addIncome({
        id: generateId(),
        ...data,
      });
    }
    onClose();
  };

  if (!isOpen && !isAnimating) return null;

  return (
    <div className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-all duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
      <div className="absolute inset-0 bg-slate-900/20 backdrop-blur-sm" onClick={onClose} />
      
      <div className={`relative w-full max-w-md bg-white border border-slate-200 rounded-xl shadow-xl transform transition-all duration-300 ${isOpen ? 'translate-y-0 scale-100' : 'translate-y-12 scale-95'}`}>
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
              <TrendingUp size={20} className="text-emerald-600" />
              {editId ? 'Edit Income' : 'New Income'}
            </h3>
            <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Amount */}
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

            {/* Source */}
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700">Source</label>
              <select {...register('source')} className={`${glassInputClass} appearance-none cursor-pointer bg-white`}>
                <option value="Milestones">Milestones</option>
                <option value="Invoices">Invoices</option>
                <option value="Client Payments">Client Payments</option>
                <option value="Others">Others</option>
              </select>
            </div>

            {/* Others Sub-Input */}
            {selectedSource === 'Others' && (
               <div className="space-y-1.5 animate-fade-in">
                 <label className="text-sm font-medium text-emerald-700">Specify Source</label>
                 <textarea
                   {...register('subSource')}
                   placeholder="e.g., Bonus Payment"
                   className={`${glassInputClass} resize-none h-20`}
                   maxLength={140}
                 />
                 {errors.subSource && <span className="text-red-500 text-xs flex items-center"><AlertCircle size={12} className="mr-1"/> {errors.subSource.message}</span>}
               </div>
            )}

            {/* Date */}
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700">Date received</label>
              <input type="date" {...register('date')} className={`${glassInputClass}`} />
              {errors.date && <span className="text-red-500 text-xs">{errors.date.message}</span>}
            </div>

            {/* Description */}
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700">Notes</label>
              <textarea
                {...register('description')}
                className={`${glassInputClass} resize-none h-20`}
                placeholder="Details..."
              />
            </div>

            {/* Footer */}
            <div className="pt-5 mt-2 border-t border-slate-100 flex items-center justify-between">
              <div className="text-sm text-slate-500">
                Adding: <span className="text-slate-900 font-semibold">${watchedAmount || 0}</span>
              </div>
              <button
                type="submit"
                className={`${glassButtonClass} bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm flex items-center gap-2`}
              >
                <Save size={16} />
                {editId ? 'Update' : 'Save Income'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};