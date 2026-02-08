import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../../store';
import { CheckCircle, AlertCircle, X } from 'lucide-react';

export const Toast: React.FC = () => {
  const { toast, hideToast } = useStore();

  return (
    <AnimatePresence>
      {toast.message && (
        <motion.div
          initial={{ opacity: 0, y: -20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.95 }}
          className="fixed top-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-2xl bg-white/90 backdrop-blur-xl border border-white/50 shadow-2xl min-w-[300px]"
        >
          {toast.type === 'success' ? (
            <div className="p-1.5 rounded-full bg-emerald-100 text-emerald-600">
              <CheckCircle size={18} />
            </div>
          ) : (
            <div className="p-1.5 rounded-full bg-rose-100 text-rose-600">
              <AlertCircle size={18} />
            </div>
          )}
          
          <div className="flex-1">
             <p className="text-sm font-medium text-slate-800">{toast.message}</p>
          </div>

          <button onClick={hideToast} className="text-slate-400 hover:text-slate-600">
             <X size={16} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};