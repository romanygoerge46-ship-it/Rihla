import React from 'react';
import { Settlement } from '../types';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';

interface SettlementPlanProps {
  settlements: Settlement[];
}

export const SettlementPlan: React.FC<SettlementPlanProps> = ({ settlements }) => {
  if (settlements.length === 0) {
    return (
      <div className="text-center py-10 text-slate-400 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
        <div className="bg-white p-3 rounded-full w-fit mx-auto mb-3 shadow-sm">
            <CheckCircle2 size={24} className="text-emerald-500" />
        </div>
        <p className="font-medium">الحساب خالص، كله تمام! 🎉</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {settlements.map((s, idx) => (
        <div key={idx} className="flex flex-col sm:flex-row items-center justify-between bg-white p-5 rounded-2xl shadow-sm border border-slate-100 hover:border-teal-100 transition-all">
          <div className="flex items-center gap-4 w-full sm:w-auto mb-3 sm:mb-0 justify-between sm:justify-start">
            <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold text-sm">
                    {s.from.charAt(0)}
                </div>
                <span className="font-bold text-slate-800">{s.from}</span>
            </div>
            
            <div className="flex flex-col items-center px-4">
                <span className="text-[10px] text-slate-400 font-medium mb-1">تحويل إلى</span>
                <ArrowLeft size={16} className="text-teal-500" />
            </div>

            <div className="flex items-center gap-2.5">
                <span className="font-bold text-slate-800">{s.to}</span>
                <div className="w-9 h-9 rounded-full bg-teal-50 flex items-center justify-center text-teal-700 font-bold text-sm">
                    {s.to.charAt(0)}
                </div>
            </div>
          </div>
          
          <div className="flex items-center gap-1.5 font-mono font-bold text-xl text-teal-700 bg-teal-50/50 px-5 py-2.5 rounded-xl w-full sm:w-auto justify-center border border-teal-100/50">
            {s.amount.toLocaleString()}
            <span className="text-xs font-sans text-teal-600 font-semibold">ج.م</span>
          </div>
        </div>
      ))}
    </div>
  );
};