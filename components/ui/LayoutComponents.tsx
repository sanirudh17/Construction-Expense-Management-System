import React from 'react';
import { glassClass, glassButtonClass } from '../../utils';

export const GlassCard: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={`${glassClass} p-6 ${className}`}>
    {children}
  </div>
);

export const ActionButton: React.FC<{ onClick?: () => void; variant?: 'primary' | 'secondary' | 'danger'; children: React.ReactNode; type?: 'button' | 'submit' }> = ({ onClick, variant = 'primary', children, type = 'button' }) => {
  let colors = '';
  // Linear/Attio style buttons - Light Mode Only
  if (variant === 'primary') colors = 'bg-slate-900 hover:bg-slate-800 text-white shadow-md hover:shadow-lg';
  if (variant === 'secondary') colors = 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200 shadow-sm';
  if (variant === 'danger') colors = 'bg-white hover:bg-red-50 text-red-600 border-red-200 shadow-sm';
  
  return (
    <button type={type} onClick={onClick} className={`${glassButtonClass} ${colors}`}>
      {children}
    </button>
  );
};

export const StatCard: React.FC<{ label: string; value: string; trend?: string; trendUp?: boolean; icon?: React.ReactNode }> = ({ label, value, trend, trendUp, icon }) => (
  <GlassCard className="flex flex-col justify-between h-32 relative overflow-hidden group hover:shadow-xl transition-shadow duration-300 border-white/60">
    <div className="absolute top-4 right-4 text-slate-300 group-hover:text-slate-400 transition-colors">
        {icon}
    </div>
    <div className="text-slate-500 text-sm font-medium z-10">{label}</div>
    <div className="z-10 mt-auto">
      <div className="text-2xl font-semibold text-slate-900 tracking-tight">{value}</div>
      {trend && (
        <div className={`text-xs mt-1 font-medium ${trendUp ? 'text-emerald-600' : 'text-red-600'}`}>
          {trend}
        </div>
      )}
    </div>
  </GlassCard>
);