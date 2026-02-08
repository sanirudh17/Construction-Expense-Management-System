import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, Bell, ShieldAlert, Cloud, Wallet, Users, Plus, Trash2, Zap, FilePlus, Edit, Receipt, Package, Hammer, Truck, FileText, CheckCircle2 } from 'lucide-react';
import { useStore } from '../store';
import { glassClass, glassInputClass, glassButtonClass, formatCurrency, generateId } from '../utils';
import { ExpenseCategory, QuickActionTemplate } from '../types';
import Papa from 'papaparse';
import { TemplateModal } from './TemplateModal';
import { Toast } from './ui/Toast';
import { InputCurrency } from './ui/InputCurrency';
import { useConfirmDelete } from '../hooks';

const Tabs = ({ activeTab, onChange, tabs }: { activeTab: string, onChange: (t: string) => void, tabs: string[] }) => (
  <div className="flex gap-2 p-1 bg-slate-100 rounded-lg mb-6 self-start">
    {tabs.map(tab => (
      <button
        key={tab}
        onClick={() => onChange(tab)}
        className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${
          activeTab === tab 
          ? 'bg-white text-slate-900 shadow-sm' 
          : 'text-slate-500 hover:text-slate-700'
        }`}
      >
        {tab}
      </button>
    ))}
  </div>
);

// Helper to get icon for category
const getCategoryIcon = (cat: string) => {
  switch (cat) {
    case 'Materials': return Package;
    case 'Labor': return Hammer;
    case 'Equipment': return Truck;
    case 'Permits': return FileText;
    default: return Receipt;
  }
};

export const Settings: React.FC = () => {
  const { 
    notifications, setNotification,
    clearAllData, getExportData,
    currentProjectId, projects, budgets, setBudget,
    vendors, addVendor, deleteVendor,
    quickTemplates, addExpense, deleteQuickTemplate, showToast
  } = useStore();

  const [activeTab, setActiveTab] = useState('General');
  
  // Template Modal State
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<QuickActionTemplate | null>(null);

  // Get current project info
  const currentProject = projects.find(p => p.id === currentProjectId);
  
  // Scoped Data
  const projectVendors = vendors.filter(v => v.projectId === currentProjectId);
  const currentBudget = budgets[currentProjectId] || { projectId: currentProjectId, total: 0, categories: {} };

  // Local state for Budget form - syncs with currentBudget on mount/change
  const [budgetTotal, setBudgetTotal] = useState(currentBudget.total);
  const [catBudgets, setCatBudgets] = useState<Partial<Record<ExpenseCategory, number>>>(currentBudget.categories);
  const [isSavingBudget, setIsSavingBudget] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);

  // Sync state when project changes
  useEffect(() => {
    const b = budgets[currentProjectId] || { projectId: currentProjectId, total: 0, categories: {} };
    setBudgetTotal(b.total);
    setCatBudgets(b.categories);
    setLastSavedAt(null);
  }, [currentProjectId, budgets]);

  // Vendor State
  const [newVendor, setNewVendor] = useState({ name: '', contact: '' });
  const [vendorCategory, setVendorCategory] = useState('General');
  const [customVendorCategory, setCustomVendorCategory] = useState('');

  // Delete Handlers
  const confirmDeleteTemplate = useConfirmDelete('Template', deleteQuickTemplate);
  const confirmDeleteVendor = useConfirmDelete('Vendor', deleteVendor);

  const exportData = (format: 'csv' | 'json') => {
    const data = getExportData();
    let content = '';
    let mime = '';
    let filename = `prismflow-export-${new Date().toISOString().split('T')[0]}`;

    if (format === 'csv') {
      const expensesCsv = Papa.unparse(data.expenses.map(e => ({...e, type: 'Expense'})));
      const incomeCsv = Papa.unparse(data.income.map(i => ({...i, type: 'Income'})));
      const subsCsv = Papa.unparse(data.subscriptions.map(s => ({...s, type: 'Subscription'})));
      content = `EXPENSES\n${expensesCsv}\n\nINCOME\n${incomeCsv}\n\nSUBSCRIPTIONS\n${subsCsv}`;
      mime = 'text/csv';
      filename += '.csv';
    } else {
      content = JSON.stringify(data, null, 2);
      mime = 'application/json';
      filename += '.json';
    }

    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleSaveBudget = () => {
    setIsSavingBudget(true);
    // Simulate API delay
    setTimeout(() => {
        setBudget(currentProjectId, {
          projectId: currentProjectId,
          total: budgetTotal,
          categories: catBudgets
        });
        setIsSavingBudget(false);
        setLastSavedAt(new Date());
        showToast('Budget updated successfully', 'success');
    }, 600);
  };

  const handleAddVendor = (e: React.FormEvent) => {
    e.preventDefault();
    if(newVendor.name) {
      addVendor({
        name: newVendor.name,
        contact: newVendor.contact,
        category: vendorCategory === 'Others' ? customVendorCategory : vendorCategory
      });
      setNewVendor({ name: '', contact: '' });
      setVendorCategory('General');
      setCustomVendorCategory('');
      showToast('Vendor added', 'success');
    }
  };

  const handleApplyTemplate = (tpl: QuickActionTemplate) => {
     addExpense({
       id: generateId(),
       amount: tpl.amount,
       category: tpl.category,
       description: tpl.description,
       date: new Date().toISOString().split('T')[0],
       vendorId: tpl.vendorId || undefined
     });
     showToast(`${tpl.name} Applied!`, 'success');
  };

  const handleEditTemplate = (tpl: QuickActionTemplate, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingTemplate(tpl);
    setShowTemplateModal(true);
  };

  const handleDeleteTemplateClick = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    confirmDeleteTemplate(id);
  };

  const handleAddTemplate = () => {
    setEditingTemplate(null);
    setShowTemplateModal(true);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20 animate-fade-in text-slate-900 relative">
      <Toast />
      <TemplateModal 
        isOpen={showTemplateModal} 
        onClose={() => setShowTemplateModal(false)} 
        initialData={editingTemplate}
      />

      <div className="mb-4 flex items-center justify-between">
        <div>
            <h2 className="text-2xl font-semibold tracking-tight">Settings</h2>
            <p className="text-slate-500 text-sm">Manage preferences, budgets, and vendors</p>
        </div>
        {currentProject && (
            <div className="hidden sm:block px-3 py-1 bg-indigo-50 text-indigo-700 text-xs font-medium rounded-full border border-indigo-100">
                {currentProject.name}
            </div>
        )}
      </div>

      <Tabs activeTab={activeTab} onChange={setActiveTab} tabs={['General', 'Budgets', 'Vendors']} />

      {activeTab === 'General' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          
          {/* Quick Actions Management Hub */}
          <motion.section 
            className={`${glassClass} p-8 border-blue-100 bg-white/70`}
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="flex items-center justify-between mb-8">
               <h2 className="text-xl font-thin flex items-center gap-3 text-slate-800">
                  <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><Zap className="w-5 h-5" /></div>
                  Quick Actions
               </h2>
               <button 
                  onClick={handleAddTemplate}
                  className="px-4 py-2 rounded-xl bg-white border border-blue-200 text-blue-600 hover:bg-blue-50 hover:border-blue-300 transition-colors shadow-sm flex items-center gap-2 text-sm font-medium"
               >
                  <Plus size={16} /> New Template
               </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
               {quickTemplates.map((tpl) => {
                  const Icon = getCategoryIcon(tpl.category);
                  return (
                    <motion.div
                       key={tpl.id}
                       className="group relative bg-white p-5 rounded-2xl border border-slate-100 hover:border-blue-300 hover:shadow-lg transition-all cursor-pointer flex flex-col items-center gap-3"
                       whileHover={{ y: -4 }}
                       onClick={() => handleApplyTemplate(tpl)}
                       title="Click to Apply"
                    >
                       {/* Action Overlay */}
                       <div className="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button 
                             onClick={(e) => handleEditTemplate(tpl, e)}
                             className="p-1.5 rounded-lg bg-slate-100 text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                             title="Edit"
                          >
                             <Edit size={14} />
                          </button>
                          <button 
                             onClick={(e) => handleDeleteTemplateClick(tpl.id, e)}
                             className="p-1.5 rounded-lg bg-slate-100 text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                             title="Delete"
                          >
                             <Trash2 size={14} />
                          </button>
                       </div>

                       <div className="w-12 h-12 bg-gradient-to-br from-blue-500/10 to-indigo-500/10 rounded-2xl flex items-center justify-center border border-blue-100 group-hover:border-blue-200 transition-colors">
                          <Icon size={24} className="text-blue-500" />
                       </div>
                       
                       <div className="text-center">
                          <div className="font-semibold text-sm text-slate-800">{tpl.name}</div>
                          <div className="text-xs text-slate-400 group-hover:text-blue-500 transition-colors font-medium">
                             ${tpl.amount} • {tpl.category}
                          </div>
                       </div>
                    </motion.div>
                  );
               })}
               
               {/* Empty State Add Button */}
               {quickTemplates.length === 0 && (
                 <button 
                    onClick={handleAddTemplate}
                    className="col-span-full py-12 border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center gap-3 text-slate-400 hover:text-blue-500 hover:border-blue-300 hover:bg-blue-50/30 transition-all"
                 >
                    <FilePlus size={32} />
                    <span className="font-medium">Create your first template</span>
                 </button>
               )}
            </div>
          </motion.section>

          {/* Notifications */}
          <section className={`${glassClass} p-8`}>
            <h3 className="text-lg font-medium mb-6 flex items-center gap-2">
              <Bell size={20} className="text-indigo-600" /> Notifications
            </h3>
            <div className="space-y-4">
                <label className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer">
                    <span className="text-sm font-medium">Ghost Subscription Alerts</span>
                    <input type="checkbox" checked={notifications.ghostAlerts} onChange={(e) => setNotification('ghostAlerts', e.target.checked)} className="w-4 h-4 text-indigo-600 rounded" />
                </label>
                <div className="h-px bg-slate-100" />
                <label className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer">
                    <span className="text-sm font-medium">Weekly Budget Reports</span>
                    <input type="checkbox" checked={notifications.weeklyReports} onChange={(e) => setNotification('weeklyReports', e.target.checked)} className="w-4 h-4 text-indigo-600 rounded" />
                </label>
                <div className="h-px bg-slate-100" />
                <label className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer">
                    <span className="text-sm font-medium">High Spend Warnings</span>
                    <input type="checkbox" checked={notifications.highSpend} onChange={(e) => setNotification('highSpend', e.target.checked)} className="w-4 h-4 text-indigo-600 rounded" />
                </label>
            </div>
          </section>

          {/* Data & Danger */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <section className={`${glassClass} p-8`}>
              <h3 className="text-lg font-medium mb-6 flex items-center gap-2">
                <Cloud size={20} className="text-indigo-600" /> Exports
              </h3>
              <div className="space-y-3">
                 <button onClick={() => exportData('csv')} className="w-full flex items-center justify-between p-3 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
                    <span className="text-sm font-medium">Export CSV</span>
                    <Download size={16} />
                 </button>
                 <button onClick={() => exportData('json')} className="w-full flex items-center justify-between p-3 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
                    <span className="text-sm font-medium">Export JSON</span>
                    <Download size={16} />
                 </button>
              </div>
            </section>

            <section className={`${glassClass} p-8 border-rose-100 bg-rose-50/10`}>
              <h3 className="text-lg font-medium text-rose-600 mb-6 flex items-center gap-2">
                <ShieldAlert size={20} /> Danger Zone
              </h3>
              <button onClick={() => window.confirm("Clear all data?") && clearAllData()} className="w-full bg-white border border-rose-200 text-rose-600 hover:bg-rose-600 hover:text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm">
                  Clear All Data
              </button>
            </section>
          </div>
        </motion.div>
      )}

      {activeTab === 'Budgets' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={`${glassClass} p-8`}>
          <div className="flex items-center justify-between mb-6">
             <h3 className="text-lg font-medium flex items-center gap-2">
               <Wallet size={20} className="text-indigo-600" /> Project Budget
             </h3>
             
             <div className="flex items-center gap-3">
               <AnimatePresence>
                 {lastSavedAt && (
                   <motion.div
                     initial={{ opacity: 0, x: 10 }}
                     animate={{ opacity: 1, x: 0 }}
                     exit={{ opacity: 0 }}
                     className="flex items-center gap-1.5 text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full"
                   >
                     <CheckCircle2 size={12} />
                     Saved {lastSavedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                   </motion.div>
                 )}
               </AnimatePresence>
               <button 
                 onClick={handleSaveBudget} 
                 disabled={isSavingBudget}
                 className={`${glassButtonClass} bg-indigo-600 text-white hover:bg-indigo-700 shadow-md min-w-[120px] flex justify-center`}
               >
                 {isSavingBudget ? <span className="animate-pulse">Saving...</span> : 'Save Changes'}
               </button>
             </div>
          </div>
          
          <div className="space-y-6">
             <div>
                <label className="text-sm font-medium text-slate-700 block mb-2">Total Budget Limit</label>
                <InputCurrency 
                  type="number" 
                  value={budgetTotal} 
                  onChange={(e) => setBudgetTotal(Number(e.target.value))}
                />
             </div>

             <div className="h-px bg-slate-100" />

             <div className="space-y-4">
                <h4 className="text-sm font-semibold text-slate-900">Category Allocations</h4>
                {['Materials', 'Labor', 'Equipment', 'Permits', 'Transportation', 'Utilities', 'Others'].map((cat) => (
                   <div key={cat} className="flex items-center gap-4">
                      <label className="w-32 text-sm text-slate-600">{cat}</label>
                      <InputCurrency 
                           type="number"
                           placeholder="0.00"
                           value={catBudgets[cat as ExpenseCategory] || ''}
                           onChange={(e) => setCatBudgets({...catBudgets, [cat]: Number(e.target.value)})}
                         />
                   </div>
                ))}
             </div>
          </div>
        </motion.div>
      )}

      {activeTab === 'Vendors' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={`${glassClass} p-8`}>
           <h3 className="text-lg font-medium mb-6 flex items-center gap-2">
             <Users size={20} className="text-indigo-600" /> Vendor Management
           </h3>

           {/* Add Vendor Form */}
           <form onSubmit={handleAddVendor} className="mb-8 bg-slate-50 p-4 rounded-xl border border-slate-100 flex flex-col sm:flex-row gap-4 items-end">
              <div className="flex-1 space-y-1 w-full">
                 <label className="text-xs font-medium text-slate-500">Company Name</label>
                 <input required value={newVendor.name} onChange={e => setNewVendor({...newVendor, name: e.target.value})} className={glassInputClass} placeholder="e.g. Acme Supplies" />
              </div>
              <div className="flex-1 space-y-1 w-full">
                 <label className="text-xs font-medium text-slate-500">Contact / Email</label>
                 <input value={newVendor.contact} onChange={e => setNewVendor({...newVendor, contact: e.target.value})} className={glassInputClass} placeholder="sales@acme.com" />
              </div>
              <div className="w-full sm:w-auto space-y-1 flex-1">
                 <label className="text-xs font-medium text-slate-500">Category</label>
                 <div className="flex gap-2">
                    <select value={vendorCategory} onChange={e => setVendorCategory(e.target.value)} className={`${glassInputClass} bg-white flex-1`}>
                        <option value="General">General</option>
                        <option value="Materials">Materials</option>
                        <option value="Labor">Labor</option>
                        <option value="Equipment">Equipment</option>
                        <option value="Others">Others (Custom)</option>
                    </select>
                    {vendorCategory === 'Others' && (
                      <input 
                        value={customVendorCategory}
                        onChange={(e) => setCustomVendorCategory(e.target.value)}
                        placeholder="e.g. Consultant"
                        className={`${glassInputClass} flex-1`}
                        required
                      />
                    )}
                 </div>
              </div>
              <button type="submit" className={`${glassButtonClass} bg-indigo-600 text-white hover:bg-indigo-700 h-10 flex items-center justify-center`}>
                 <Plus size={16} /> Add
              </button>
           </form>

           {/* Vendor List */}
           <div className="space-y-2">
              {projectVendors.length === 0 && <div className="text-center text-slate-400 text-sm py-4">No vendors added for this project.</div>}
              {projectVendors.map(vendor => (
                 <div key={vendor.id} className="flex items-center justify-between p-3 border border-slate-100 rounded-lg bg-white hover:shadow-sm transition-shadow">
                    <div className="flex items-center gap-3">
                       <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 text-xs font-bold">
                          {vendor.name.substring(0,1)}
                       </div>
                       <div>
                          <div className="text-sm font-medium text-slate-900">{vendor.name}</div>
                          <div className="text-xs text-slate-500">{vendor.contact} • {vendor.category}</div>
                       </div>
                    </div>
                    <button onClick={() => confirmDeleteVendor(vendor.id)} className="p-2 text-slate-400 hover:text-rose-500 transition-colors">
                       <Trash2 size={16} />
                    </button>
                 </div>
              ))}
           </div>
        </motion.div>
      )}
    </div>
  );
};