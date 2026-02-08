import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { X, Save, AlertCircle, RefreshCcw } from 'lucide-react';
import { useStore } from '../store';
import { glassButtonClass, glassClass, glassInputClass, generateId, formatCurrency } from '../utils';
import { InputCurrency } from './ui/InputCurrency';

const subSchema = z.object({
  name: z.string().min(1, "Name is required"),
  amount: z.number().min(0.01, "Amount is required"),
  billingCycle: z.enum(['Monthly', 'Yearly']),
  nextRenewal: z.string().min(1, "Renewal date is required"),
  description: z.string().optional(),
  tag: z.string().optional(),
  active: z.boolean(),
});

type SubFormValues = z.infer<typeof subSchema>;

interface SubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  editId?: string | null;
}

export const SubscriptionModal: React.FC<SubscriptionModalProps> = ({ isOpen, onClose, editId }) => {
  const { subscriptions, addSubscription, updateSubscription } = useStore();
  const [isAnimating, setIsAnimating] = useState(false);

  // Default next renewal to 1 month from now
  const defaultDate = new Date();
  defaultDate.setMonth(defaultDate.getMonth() + 1);

  const { register, handleSubmit, watch, setValue, reset, formState: { errors } } = useForm<SubFormValues>({
    resolver: zodResolver(subSchema),
    defaultValues: {
      name: '',
      amount: 0,
      billingCycle: 'Monthly',
      nextRenewal: defaultDate.toISOString().split('T')[0],
      description: '',
      tag: '',
      active: true,
    }
  });

  const watchedAmount = watch('amount');
  const watchedCycle = watch('billingCycle');

  useEffect(() => {
    if (isOpen) {
      setIsAnimating(true);
      if (editId) {
        const sub = subscriptions.find(s => s.id === editId);
        if (sub) {
          setValue('name', sub.name);
          setValue('amount', sub.amount);
          setValue('billingCycle', sub.billingCycle);
          setValue('nextRenewal', sub.nextRenewal);
          setValue('description', sub.description);
          setValue('tag', sub.tag);
          setValue('active', sub.active);
        }
      } else {
        const nextMonth = new Date();
        nextMonth.setMonth(nextMonth.getMonth() + 1);
        reset({
          name: '',
          amount: 0,
          billingCycle: 'Monthly',
          nextRenewal: nextMonth.toISOString().split('T')[0],
          description: '',
          tag: '',
          active: true,
        });
      }
    } else {
      setTimeout(() => setIsAnimating(false), 300);
    }
  }, [isOpen, editId, subscriptions, setValue, reset]);

  const onSubmit = (data: SubFormValues) => {
    // monthlyEquiv is handled by the store
    if (editId) {
      updateSubscription(editId, data);
    } else {
      addSubscription({
        id: generateId(),
        ...data,
        monthlyEquiv: 0, // Placeholder, calculated in store
      });
    }
    onClose();
  };

  const monthlyEquiv = watchedCycle === 'Monthly' ? watchedAmount : (watchedAmount / 12);

  if (!isOpen && !isAnimating) return null;

  return (
    <div className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-all duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
      <div className="absolute inset-0 bg-slate-900/20 backdrop-blur-sm" onClick={onClose} />
      
      <div className={`relative w-full max-w-md bg-white border border-slate-200 rounded-xl shadow-xl transform transition-all duration-300 ${isOpen ? 'translate-y-0 scale-100' : 'translate-y-12 scale-95'}`}>
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
              <RefreshCcw size={20} className="text-indigo-600" />
              {editId ? 'Edit Subscription' : 'New Subscription'}
            </h3>
            <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Name */}
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700">Service Name</label>
              <input
                {...register('name')}
                className={`${glassInputClass}`}
                placeholder="e.g. Procore"
                autoFocus
              />
              {errors.name && <span className="text-red-500 text-xs">{errors.name.message}</span>}
            </div>

            {/* Amount & Cycle Row */}
            <div className="flex gap-4">
              <div className="space-y-1.5 flex-1">
                <label className="text-sm font-medium text-slate-700">Cost</label>
                <InputCurrency
                  type="number"
                  step="0.01"
                  {...register('amount', { valueAsNumber: true })}
                  placeholder="0.00"
                />
              </div>
              <div className="space-y-1.5 w-1/3">
                 <label className="text-sm font-medium text-slate-700">Cycle</label>
                 <select {...register('billingCycle')} className={`${glassInputClass} appearance-none bg-white`}>
                   <option value="Monthly">Monthly</option>
                   <option value="Yearly">Yearly</option>
                 </select>
              </div>
            </div>
            {errors.amount && <span className="text-red-500 text-xs flex items-center"><AlertCircle size={12} className="mr-1"/> {errors.amount.message}</span>}

            {/* Renewal & Tag */}
            <div className="flex gap-4">
               <div className="space-y-1.5 flex-1">
                 <label className="text-sm font-medium text-slate-700">Next Renewal</label>
                 <input type="date" {...register('nextRenewal')} className={`${glassInputClass}`} />
                 {errors.nextRenewal && <span className="text-red-500 text-xs">{errors.nextRenewal.message}</span>}
               </div>
               <div className="space-y-1.5 flex-1">
                 <label className="text-sm font-medium text-slate-700">Tag (Group)</label>
                 <input {...register('tag')} className={`${glassInputClass}`} placeholder="e.g. Project A" />
               </div>
            </div>

            {/* Active Toggle */}
            <div className="flex items-center justify-between p-3 rounded-lg border border-slate-200 bg-slate-50">
               <span className="text-sm font-medium text-slate-700">Active Subscription</span>
               <label className="relative inline-flex items-center cursor-pointer">
                 <input type="checkbox" {...register('active')} className="sr-only peer" />
                 <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
               </label>
            </div>

            {/* Description */}
            <textarea
              {...register('description')}
              className={`${glassInputClass} resize-none h-20`}
              placeholder="Notes..."
            />

            {/* Footer */}
            <div className="pt-5 mt-2 border-t border-slate-100 flex items-center justify-between">
              <div className="flex flex-col">
                <span className="text-xs text-slate-500">Monthly Impact</span>
                <span className="text-slate-900 font-semibold">{formatCurrency(monthlyEquiv || 0)}/mo</span>
              </div>
              <button
                type="submit"
                className={`${glassButtonClass} bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm flex items-center gap-2`}
              >
                <Save size={16} />
                {editId ? 'Update' : 'Add Subscription'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};