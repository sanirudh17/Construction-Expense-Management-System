import React from 'react';
import { glassInputClass } from '../../utils';

interface InputCurrencyProps extends React.InputHTMLAttributes<HTMLInputElement> {}

export const InputCurrency: React.FC<InputCurrencyProps> = (props) => (
  <div className="relative w-full">
    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm pointer-events-none">$</span>
    <input
      {...props}
      className={`${glassInputClass} pl-8`} 
    />
  </div>
);