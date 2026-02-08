import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { X, Save, FilePlus, Edit2 } from 'lucide-react';
import { useStore } from '../store';
import { glassButtonClass, glassInputClass } from '../utils';
import { QuickActionTemplate } from '../types';
import { InputCurrency } from './ui/InputCurrency';

const templateSchema = z.object({
  name: z.string().min(1, "Name is required"),
  category: z.enum(['Materials', 'Labor', 'Equipment', 'Permits', 'Transportation', 'Utilities', 'Others']),
  amount: z.number().min(0),
  description: z.string().optional(),
});

type TemplateFormValues = z.infer<typeof templateSchema>;

interface TemplateModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: QuickActionTemplate | null;
}

export const TemplateModal: React.FC<TemplateModalProps> = ({ isOpen, onClose, initialData }) => {
  const { addQuickTemplate, updateQuickTemplate, showToast } = useStore();
  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<TemplateFormValues>({
    resolver: zodResolver(templateSchema),
    defaultValues: {
      name: '',
      category: 'Materials',
      amount: 0,
      description: '',
    }
  });

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setValue('name', initialData.name);
        setValue('category', initialData.category);
        setValue('amount', initialData.amount);
        setValue('description', initialData.description);
      } else {
        reset({
          name: '',
          category: 'Materials',
          amount: 0,
          description: '',
        });
      }
    }
  }, [isOpen, initialData, reset, setValue]);

  const onSubmit = (data: TemplateFormValues) => {
    if (initialData) {
      updateQuickTemplate(initialData.id, {
        name: data.name,
        category: data.category,
        amount: data.amount,
        description: data.description || ''
      });
      showToast(`${data.name} Updated!`, 'success');
    } else {
      addQuickTemplate({
        name: data.name,
        category: data.category,
        amount: data.amount,
        description: data.description || '',
        vendorId: null
      });
      showToast(`${data.name} Saved!`, 'success');
    }
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/20 backdrop-blur-sm" onClick={onClose} />
      
      <div className="relative w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-2xl p-6 animate-fade-in">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-thin text-slate-900 flex items-center gap-3">
             {initialData ? <Edit2 size={24} className="text-blue-500" /> : <FilePlus size={24} className="text-blue-500" />}
             {initialData ? 'Edit Template' : 'New Template'}
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="text-xs font-medium text-slate-500 mb-1 block">Template Name</label>
            <input 
              {...register('name')}
              placeholder="e.g. Concrete Pour" 
              className={`${glassInputClass} text-lg py-3`}
              autoFocus
            />
            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
          </div>

          <div className="flex gap-4">
            <div className="flex-1">
               <label className="text-xs font-medium text-slate-500 mb-1 block">Category</label>
               <select {...register('category')} className={`${glassInputClass} bg-white`}>
                  <option value="Materials">Materials</option>
                  <option value="Labor">Labor</option>
                  <option value="Equipment">Equipment</option>
                  <option value="Permits">Permits</option>
                  <option value="Transportation">Transportation</option>
                  <option value="Utilities">Utilities</option>
                  <option value="Others">Others</option>
               </select>
            </div>
            <div className="relative w-1/3">
               <label className="text-xs font-medium text-slate-500 mb-1 block">Amount</label>
               <InputCurrency 
                  type="number" 
                  step="0.01"
                  {...register('amount', { valueAsNumber: true })}
                  placeholder="0.00"
               />
            </div>
          </div>

          <div>
             <label className="text-xs font-medium text-slate-500 mb-1 block">Default Notes</label>
             <textarea 
                {...register('description')}
                placeholder="Optional description..."
                className={`${glassInputClass} h-24 resize-none`}
             />
          </div>

          <div className="flex gap-3 pt-2">
             <button type="submit" className={`${glassButtonClass} bg-blue-600 hover:bg-blue-700 text-white flex-1 py-3 shadow-md`}>
                {initialData ? 'Update Template' : 'Save Template'}
             </button>
             <button type="button" onClick={onClose} className={`${glassButtonClass} hover:bg-slate-50 flex-1`}>
                Cancel
             </button>
          </div>
        </form>
      </div>
    </div>
  );
};