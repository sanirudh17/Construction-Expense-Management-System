export const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
};

export const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

export const generateId = () => Math.random().toString(36).substr(2, 9);

// Light Mode Only Glass Utilities
export const glassClass = "bg-white/60 backdrop-blur-xl border border-white/50 shadow-lg rounded-2xl text-slate-900";
export const glassInputClass = "w-full bg-white/50 border border-slate-200 rounded-lg px-3 py-2 text-slate-900 text-sm placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all duration-200";
export const glassButtonClass = "px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 active:scale-95 border border-transparent";

export const getBadgeColor = (category: string) => {
  switch (category) {
    case 'Materials': return 'bg-blue-50 text-blue-700 border-blue-100';
    case 'Labor': return 'bg-emerald-50 text-emerald-700 border-emerald-100';
    case 'Equipment': return 'bg-orange-50 text-orange-700 border-orange-100';
    case 'Others': return 'bg-purple-50 text-purple-700 border-purple-100';
    case 'Utilities': return 'bg-yellow-50 text-yellow-700 border-yellow-100';
    default: return 'bg-slate-100 text-slate-600 border-slate-200';
  }
};