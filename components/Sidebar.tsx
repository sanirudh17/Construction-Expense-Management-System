import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LayoutDashboard, Receipt, CreditCard, TrendingUp, Settings, ChevronLeft, FolderKanban, Building2, Plus, Check, X, Trash2 } from 'lucide-react';
import { useStore } from '../store';
import { View } from '../types';
import { glassInputClass } from '../utils';
import { useConfirmDelete } from '../hooks';

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onToggle }) => {
  const { currentView, setView, projects, currentProjectId, switchProject, addProject, deleteProject, showToast } = useStore();
  const [isAddingProject, setIsAddingProject] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  
  const confirmDeleteProject = useConfirmDelete('Project', deleteProject);

  const menuItems: { icon: any; label: string; view: View }[] = [
    { icon: LayoutDashboard, label: 'Dashboard', view: 'dashboard' },
    { icon: Receipt, label: 'Expenses', view: 'expenses' },
    { icon: CreditCard, label: 'Subscriptions', view: 'subscriptions' },
    { icon: TrendingUp, label: 'Income', view: 'income' },
    { icon: Settings, label: 'Settings', view: 'settings' },
  ];

  const handleAddProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (newProjectName.trim()) {
      addProject(newProjectName);
      setNewProjectName('');
      setIsAddingProject(false);
    }
  };

  const handleDeleteProject = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (projects.length <= 1) {
        showToast("You must have at least one project.", "error");
        return;
    }
    confirmDeleteProject(id);
  };

  // Close modal on escape key
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
        if (e.key === 'Escape' && isAddingProject) {
            setIsAddingProject(false);
        }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isAddingProject]);

  return (
    <>
    <motion.aside
      initial={false}
      animate={{ width: isOpen ? 256 : 72 }}
      className="fixed inset-y-0 left-0 z-40 bg-white border-r border-slate-200 shadow-xl flex flex-col transition-all duration-300"
      transition={{ duration: 0.3, ease: [0.25, 1, 0.5, 1] }}
    >
      {/* Header */}
      <div className="h-20 flex items-center px-5 border-b border-slate-100 overflow-hidden">
        <motion.div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center shrink-0 shadow-sm shadow-indigo-200">
            <FolderKanban className="text-white" size={18} />
          </div>
          <AnimatePresence>
            {isOpen && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
              >
                <h1 className="font-semibold text-slate-900 text-lg tracking-tight whitespace-nowrap">PrismFlow</h1>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Project Switcher */}
      <div className="px-3 py-4">
        <AnimatePresence>
          {isOpen ? (
             <motion.div 
               initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
               className="bg-slate-50 rounded-xl p-3 border border-slate-200"
             >
                <div className="flex items-center justify-between mb-2">
                   <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Projects</h3>
                   <button 
                     onClick={() => setIsAddingProject(true)} 
                     className="text-slate-400 hover:text-indigo-600 transition-colors"
                     title="Add New Project"
                   >
                      <Plus size={14} />
                   </button>
                </div>
                
                <div className="max-h-32 overflow-y-auto space-y-1 pr-1 custom-scrollbar">
                   {projects.map(p => (
                     <div key={p.id} className="group relative">
                        <button
                          onClick={() => switchProject(p.id)}
                          className={`w-full text-left px-2 py-1.5 rounded-lg text-xs flex items-center gap-2 transition-colors ${
                            currentProjectId === p.id 
                              ? 'bg-indigo-50 text-indigo-700 font-medium' 
                              : 'text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                           <Building2 size={12} />
                           <span className="truncate flex-1">{p.name}</span>
                        </button>
                        {projects.length > 1 && (
                          <button
                            onClick={(e) => handleDeleteProject(p.id, e)}
                            className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-rose-500 transition-all z-10"
                            title="Delete Project"
                          >
                             <Trash2 size={12} />
                          </button>
                        )}
                     </div>
                   ))}
                </div>
             </motion.div>
          ) : (
            <div className="flex flex-col items-center gap-2">
               <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 relative group cursor-pointer" title={projects.find(p=>p.id===currentProjectId)?.name}>
                  <Building2 size={16} />
                  <div className="absolute right-0 top-0 w-2.5 h-2.5 bg-indigo-500 rounded-full border-2 border-white"></div>
               </div>
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Nav Items */}
      <nav className="flex-1 px-3 space-y-1">
        {menuItems.map(({ icon: Icon, label, view }) => {
            const isActive = currentView === view;
            return (
                <button
                    key={view}
                    onClick={() => setView(view)}
                    className={`relative group flex items-center w-full h-11 px-3 rounded-lg transition-all duration-200 overflow-hidden ${
                        isActive 
                        ? 'bg-indigo-50 text-indigo-700' 
                        : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                >
                    <div className={`shrink-0 flex items-center justify-center w-6 h-6`}>
                        <Icon size={20} className={isActive ? "text-indigo-600" : "text-slate-400 group-hover:text-indigo-600 transition-colors"} />
                    </div>
                    <AnimatePresence>
                        {isOpen && (
                            <motion.span
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -10 }}
                                transition={{ delay: 0.05 }}
                                className="ml-3 text-sm font-medium whitespace-nowrap"
                            >
                                {label}
                            </motion.span>
                        )}
                    </AnimatePresence>
                    
                    {/* Active Indicator Line */}
                    {!isOpen && isActive && (
                        <motion.div 
                            layoutId="active-pill" 
                            className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-indigo-600 rounded-r-full" 
                        />
                    )}
                </button>
            )
        })}
      </nav>

      {/* Toggle Button */}
      <div className="p-4 border-t border-slate-100">
        <button
          onClick={onToggle}
          className="flex items-center justify-center w-full p-2 rounded-lg text-slate-400 hover:bg-slate-50 hover:text-slate-600 transition-colors"
        >
          <ChevronLeft className={`w-5 h-5 transition-transform duration-300 ${!isOpen ? 'rotate-180' : ''}`} />
        </button>
      </div>
    </motion.aside>

    {/* New Project Modal */}
    <AnimatePresence>
        {isAddingProject && (
            <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm"
                onClick={(e) => e.target === e.currentTarget && setIsAddingProject(false)}
            >
                <motion.div 
                    initial={{ scale: 0.95, y: 20 }} 
                    animate={{ scale: 1, y: 0 }} 
                    exit={{ scale: 0.95, y: 20 }}
                    className="w-full max-w-sm bg-white rounded-2xl p-6 shadow-2xl border border-slate-200"
                >
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-lg font-semibold text-slate-900">New Project</h2>
                        <button onClick={() => setIsAddingProject(false)} className="text-slate-400 hover:text-slate-600">
                            <X size={20} />
                        </button>
                    </div>
                    <form onSubmit={handleAddProject}>
                        <div className="mb-6">
                            <label className="block text-sm font-medium text-slate-700 mb-2">Project Name</label>
                            <input 
                                autoFocus
                                type="text" 
                                value={newProjectName}
                                onChange={(e) => setNewProjectName(e.target.value)}
                                placeholder="e.g. Site A - Mall Extension"
                                className={glassInputClass}
                            />
                        </div>
                        <div className="flex gap-3">
                            <button 
                                type="button" 
                                onClick={() => setIsAddingProject(false)}
                                className="flex-1 px-4 py-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors font-medium text-sm"
                            >
                                Cancel
                            </button>
                            <button 
                                type="submit" 
                                disabled={!newProjectName.trim()}
                                className="flex-1 px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium text-sm"
                            >
                                Create Project
                            </button>
                        </div>
                    </form>
                </motion.div>
            </motion.div>
        )}
    </AnimatePresence>
    </>
  );
};