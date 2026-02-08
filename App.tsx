import React, { useState } from 'react';
import { useStore } from './store';
import { Dashboard } from './components/Dashboard';
import { ExpensesView, SubscriptionsView, IncomeView } from './components/Features';
import { Settings } from './components/Settings';
import { Sidebar } from './components/Sidebar';
import { Menu } from 'lucide-react';
import { motion } from 'framer-motion';

const App: React.FC = () => {
  const { currentView } = useStore();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const renderContent = () => {
    switch (currentView) {
      case 'dashboard': return <Dashboard />;
      case 'expenses': return <ExpensesView />;
      case 'subscriptions': return <SubscriptionsView />;
      case 'income': return <IncomeView />;
      case 'settings': return <Settings />;
      default: return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900 overflow-hidden relative">
      
      {/* Desktop Sidebar (Framer Motion) */}
      <div className="hidden lg:block z-40">
        <Sidebar isOpen={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} />
      </div>

      {/* Mobile Sidebar (Fixed Overlay) */}
      <div className={`fixed inset-0 z-50 lg:hidden transition-opacity duration-300 ${mobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
        <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)} />
        <div className={`absolute top-0 bottom-0 left-0 w-64 bg-white transition-transform duration-300 ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
           <Sidebar isOpen={true} onToggle={() => setMobileMenuOpen(false)} />
        </div>
      </div>

      {/* Main Content */}
      <motion.main 
        className="flex-1 h-screen overflow-y-auto relative bg-slate-50/50"
        animate={{ marginLeft: sidebarOpen ? 256 : 72 }} // Sync with sidebar width
        transition={{ duration: 0.3, ease: [0.25, 1, 0.5, 1] }}
        style={{ marginLeft: 0 }} // Reset for mobile via media query overrides if needed, but framer motion handles inline style
      >
        {/* Mobile Header */}
        <div className="lg:hidden p-4 flex items-center justify-between sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-slate-200">
           <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-indigo-600"></div>
            <span className="font-medium text-slate-900">PrismFlow</span>
           </div>
           <button onClick={() => setMobileMenuOpen(true)} className="p-2 text-slate-500">
             <Menu />
           </button>
        </div>

        <div className="p-6 lg:p-12 max-w-7xl mx-auto">
          {renderContent()}
        </div>
      </motion.main>
      
      {/* Mobile Margin Override */}
      <style>{`
        @media (max-width: 1024px) {
          main { margin-left: 0 !important; }
        }
      `}</style>
    </div>
  );
};

export default App;