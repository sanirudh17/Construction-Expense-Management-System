import React, { useMemo, useState } from 'react';
import { useStore } from '../store';
import { GlassCard, StatCard } from './ui/LayoutComponents';
import { formatCurrency, generateId } from '../utils';
import { TrendingUp, ArrowDownCircle, ArrowUpCircle, Activity, AlertCircle, ChevronRight, Wallet, Users, Zap, FilePlus, Package, Hammer, Truck, FileText, Receipt, Plus } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend, BarChart, Bar } from 'recharts';
import { motion } from 'framer-motion';
import { Toast } from './ui/Toast';

// Linear Style Colors
const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#8b5cf6', '#f43f5e', '#ec4899', '#3b82f6'];

export const Dashboard: React.FC = () => {
  const { expenses, income, subscriptions, setView, notifications, currentProjectId, projects, budgets, vendors, addExpense, showToast } = useStore();
  const [dateRange, setDateRange] = useState<'7d' | '30d'>('30d');

  const currentProject = projects.find(p => p.id === currentProjectId);
  const projectBudget = budgets[currentProjectId];

  const analytics = useMemo(() => {
    // Filter by Project
    const projExpenses = expenses.filter(e => e.projectId === currentProjectId);
    const projIncome = income.filter(i => i.projectId === currentProjectId);
    const projSubs = subscriptions.filter(s => s.projectId === currentProjectId);

    const totalExpenses = projExpenses.reduce((acc, curr) => acc + curr.amount, 0);
    const totalIncome = projIncome.reduce((acc, curr) => acc + curr.amount, 0);
    const profit = totalIncome - totalExpenses;
    
    // Subscriptions
    const monthlySubs = projSubs.reduce((acc, sub) => {
      if (!sub.active) return acc;
      return acc + (sub.monthlyEquiv || 0);
    }, 0);

    const grossSubsYearly = projSubs.reduce((acc, sub) => {
      if (!sub.active) return acc;
      return acc + (sub.billingCycle === 'Yearly' ? sub.amount : sub.amount * 12);
    }, 0);

    const ghostSubsCount = projSubs.filter(s => !s.active && new Date(s.nextRenewal) < new Date()).length;
    const activeSubsCount = projSubs.filter(s => s.active).length;

    // Categories
    const expensesByCategory = projExpenses.reduce((acc, curr) => {
        const key = curr.category;
        acc[key] = (acc[key] || 0) + curr.amount;
        return acc;
    }, {} as Record<string, number>);

    const pieData = Object.entries(expensesByCategory).map(([name, value]) => ({
      name,
      value: Number(value)
    })).sort((a, b) => b.value - a.value);

    // Vendors
    const expensesByVendor = projExpenses.reduce((acc, curr) => {
        const vendorName = vendors.find(v => v.id === curr.vendorId)?.name || 'Unknown';
        acc[vendorName] = (acc[vendorName] || 0) + curr.amount;
        return acc;
    }, {} as Record<string, number>);

    const vendorData = Object.entries(expensesByVendor)
        .map(([name, value]) => ({ name, value: value as number }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 5); // Top 5

    // Trend Data Logic (Aggregated by Date)
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - (dateRange === '7d' ? 7 : 30));

    const dailyStats: Record<string, { income: number; expenses: number }> = {};
    
    // Initialize dates
    for (let i = 0; i <= (dateRange === '7d' ? 7 : 30); i++) {
        const d = new Date(cutoffDate);
        d.setDate(d.getDate() + i);
        const dateStr = d.toISOString().split('T')[0]; // YYYY-MM-DD
        dailyStats[dateStr] = { income: 0, expenses: 0 };
    }

    projExpenses.forEach(e => {
       if (new Date(e.date) >= cutoffDate) {
          if (dailyStats[e.date]) dailyStats[e.date].expenses += e.amount;
       }
    });

    projIncome.forEach(i => {
       if (new Date(i.date) >= cutoffDate) {
          if (dailyStats[i.date]) dailyStats[i.date].income += i.amount;
       }
    });

    const trendData = Object.entries(dailyStats)
        .sort((a, b) => a[0].localeCompare(b[0]))
        .map(([date, stats]) => ({
            name: new Date(date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
            income: stats.income,
            expenses: stats.expenses
        }));

    // Current Week
    const currentWeekExpenses = projExpenses.filter(e => {
       const d = new Date(e.date);
       const now = new Date();
       return d.getTime() > now.getTime() - 7 * 24 * 60 * 60 * 1000;
    }).reduce((acc, curr) => acc + curr.amount, 0);

    return { totalExpenses, totalIncome, profit, monthlySubs, pieData, trendData, ghostSubsCount, grossSubsYearly, activeSubsCount, currentWeekExpenses, expensesByCategory, vendorData };
  }, [expenses, income, subscriptions, currentProjectId, vendors, dateRange]);

  const profitMargin = analytics.totalIncome > 0 
    ? ((analytics.profit / analytics.totalIncome) * 100).toFixed(1) 
    : '0';

  return (
    <div className="space-y-6 animate-fade-in pb-20 text-slate-900 relative">
      <Toast />

      {/* Header with Project Badge */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
             <h2 className="text-2xl font-semibold tracking-tight">Dashboard</h2>
             {currentProject && (
               <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-xs font-medium border border-indigo-100">
                 {currentProject.name}
               </span>
             )}
          </div>
          <p className="text-slate-500 text-sm">Financial overview & recent activity</p>
        </div>
      </div>

      {/* Ghost Alert */}
      {notifications.ghostAlerts && analytics.ghostSubsCount > 0 && (
        <div 
          onClick={() => setView('subscriptions')}
          className="bg-white border border-rose-200 shadow-sm rounded-lg p-4 flex items-center justify-between cursor-pointer hover:border-rose-300 transition-colors group"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-rose-50 rounded-md text-rose-600">
               <AlertCircle size={20} />
            </div>
            <div>
              <h3 className="font-medium">Attention Needed</h3>
              <p className="text-slate-500 text-sm">You have {analytics.ghostSubsCount} inactive subscription{analytics.ghostSubsCount > 1 ? 's' : ''} past due.</p>
            </div>
          </div>
          <div className="text-slate-400 group-hover:text-slate-600 transition-colors">
             <ChevronRight size={20} />
          </div>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Expenses" value={formatCurrency(analytics.totalExpenses)} trend="+12% vs last month" trendUp={false} icon={<ArrowDownCircle size={20} />} />
        <StatCard label="Total Revenue" value={formatCurrency(analytics.totalIncome)} trend="+5% vs projected" trendUp={true} icon={<ArrowUpCircle size={20} />} />
        <StatCard label="Monthly Burn" value={formatCurrency(analytics.monthlySubs)} trend="Stable" trendUp={true} icon={<Activity size={20} />} />
        <StatCard label="Profit Margin" value={`${profitMargin}%`} trend={Number(profitMargin) > 15 ? "Healthy" : "Low"} trendUp={Number(profitMargin) > 15} icon={<TrendingUp size={20} />} />
      </div>

      {/* Budget Visualization */}
      {projectBudget && (
         <GlassCard className="border border-white/20 shadow-lg backdrop-blur-xl">
            <div className="flex items-center gap-2 mb-4">
               <Wallet className="text-indigo-600" size={20} />
               <h3 className="font-semibold text-lg">Budget Overview</h3>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
               {/* Total Budget */}
               <div>
                  <div className="flex justify-between text-sm mb-2 font-medium">
                     <span>Total Budget Used</span>
                     <span className="text-slate-500">{formatCurrency(analytics.totalExpenses)} / {formatCurrency(projectBudget.total)}</span>
                  </div>
                  <div className="h-4 w-full bg-slate-100 rounded-full overflow-hidden">
                     <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min((analytics.totalExpenses / projectBudget.total) * 100, 100)}%` }}
                        className={`h-full rounded-full ${analytics.totalExpenses > projectBudget.total ? 'bg-rose-500' : 'bg-gradient-to-r from-indigo-500 to-blue-500'}`}
                     />
                  </div>
                  <div className="mt-1 text-xs text-right text-slate-400">
                     {((analytics.totalExpenses / projectBudget.total) * 100).toFixed(1)}%
                  </div>
               </div>

               {/* Category Budgets */}
               <div className="space-y-3">
                  {Object.entries(projectBudget.categories).map(([cat, rawLimit]) => {
                     const limit = rawLimit as number;
                     const spent = analytics.expensesByCategory[cat] || 0;
                     const pct = Math.min((spent / (limit || 1)) * 100, 100);
                     const isOver = spent > (limit || 0);

                     return (
                        <div key={cat}>
                           <div className="flex justify-between text-xs mb-1">
                              <span>{cat}</span>
                              <span className={`${isOver ? 'text-rose-500 font-bold' : 'text-slate-500'}`}>{formatCurrency(spent)} / {formatCurrency(limit || 0)}</span>
                           </div>
                           <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                              <motion.div 
                                 initial={{ width: 0 }}
                                 animate={{ width: `${pct}%` }}
                                 className={`h-full rounded-full ${isOver ? 'bg-rose-500' : 'bg-emerald-500'}`}
                              />
                           </div>
                        </div>
                     );
                  })}
               </div>
            </div>
         </GlassCard>
      )}

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trend Area Chart */}
        <GlassCard className="lg:col-span-2 min-h-[400px]">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold">Cash Flow</h3>
            <select 
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value as '7d' | '30d')}
              className="text-xs bg-slate-50 border border-slate-200 rounded px-2 py-1 outline-none text-slate-900"
            >
                <option value="7d">Last 7 Days</option>
                <option value="30d">Last 30 Days</option>
            </select>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={analytics.trendData}>
                <defs>
                  <linearGradient id="colorInc" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorExp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" strokeOpacity={0.5} vertical={false} />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} tickMargin={10} />
                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `$${val/1000}k`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', borderColor: '#e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  itemStyle={{ color: '#0f172a', fontSize: '12px', fontWeight: 500 }}
                  labelStyle={{ color: '#64748b', marginBottom: '4px', fontSize: '12px' }}
                />
                <Legend iconType="circle" />
                <Area type="monotone" dataKey="income" name="Income" stroke="#10b981" fillOpacity={1} fill="url(#colorInc)" strokeWidth={2} activeDot={{r: 4, strokeWidth: 0}} />
                <Area type="monotone" dataKey="expenses" name="Expenses" stroke="#f43f5e" fillOpacity={1} fill="url(#colorExp)" strokeWidth={2} activeDot={{r: 4, strokeWidth: 0}} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        {/* Top Vendors Chart */}
        <GlassCard className="min-h-[400px]">
          <div className="flex items-center gap-2 mb-6">
             <Users className="text-slate-400" size={18} />
             <h3 className="font-semibold">Top Vendors</h3>
          </div>
          {analytics.vendorData.length > 0 ? (
             <div className="h-[300px] w-full">
               <ResponsiveContainer width="100%" height="100%">
                 <BarChart layout="vertical" data={analytics.vendorData} margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                   <XAxis type="number" hide />
                   <YAxis type="category" dataKey="name" width={80} tick={{fontSize: 10}} stroke="#94a3b8" />
                   <Tooltip 
                      cursor={{fill: 'transparent'}}
                      contentStyle={{ backgroundColor: '#fff', borderColor: '#e2e8f0', borderRadius: '8px' }}
                      formatter={(val: number) => formatCurrency(val)}
                      itemStyle={{ color: '#0f172a' }}
                   />
                   <Bar dataKey="value" fill="#6366f1" radius={[0, 4, 4, 0]} barSize={20} />
                 </BarChart>
               </ResponsiveContainer>
             </div>
          ) : (
             <div className="h-[300px] flex items-center justify-center text-slate-400 text-sm">No vendor data</div>
          )}
        </GlassCard>
      </div>

      {/* Expense Categories */}
      <GlassCard className="min-h-[300px]">
          <h3 className="font-semibold mb-6">Expense Structure</h3>
          <div className="h-[250px] w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={analytics.pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                  dataKey="value"
                  stroke="none"
                >
                  {analytics.pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                   contentStyle={{ backgroundColor: '#fff', borderColor: '#e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                   formatter={(value: number) => formatCurrency(value)}
                   itemStyle={{ color: '#0f172a' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
              <span className="block text-2xl font-bold">{analytics.pieData.length}</span>
              <span className="text-xs font-medium text-slate-500 uppercase">Categories</span>
            </div>
          </div>
        </GlassCard>
    </div>
  );
};