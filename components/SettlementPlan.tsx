import React from 'react';
import { Settlement } from '../types';
import { ArrowLeft } from 'lucide-react';

interface SettlementPlanProps {
  settlements: Settlement[];
}

export const SettlementPlan: React.FC<SettlementPlanProps> = ({ settlements }) => {
  if (settlements.length === 0) {
    return (
      <div className="text-center py-8 text-gray-400 bg-orange-50/50 rounded-xl border border-dashed border-orange-200">
        <p>لا توجد ديون لتسويتها، الأمور طيبة! 🎉</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {settlements.map((s, idx) => (
        <div key={idx} className="flex flex-col sm:flex-row items-center justify-between bg-white p-4 rounded-xl shadow-sm border border-orange-100 hover:border-orange-300 transition-colors">
          <div className="flex items-center gap-3 w-full sm:w-auto mb-2 sm:mb-0 justify-between sm:justify-start">
            <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-rose-100 flex items-center justify-center text-rose-600 font-bold text-xs shadow-sm">
                    {s.from.charAt(0)}
                </div>
                <span className="font-bold text-slate-700">{s.from}</span>
            </div>
            
            <div className="flex flex-col items-center px-2">
                <span className="text-[10px] text-slate-400">يدفع لـ</span>
                <ArrowLeft size={16} className="text-orange-300" />
            </div>

            <div className="flex items-center gap-2">
                <span className="font-bold text-slate-700">{s.to}</span>
                <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 font-bold text-xs shadow-sm">
                    {s.to.charAt(0)}
                </div>
            </div>
          </div>
          
          <div className="flex items-center gap-1 font-mono font-bold text-lg text-orange-600 bg-orange-50 px-4 py-2 rounded-lg w-full sm:w-auto justify-center">
            {s.amount.toLocaleString()}
            <span className="text-xs font-sans text-orange-500">ج.م</span>
          </div>
        </div>
      ))}
    </div>
  );
};