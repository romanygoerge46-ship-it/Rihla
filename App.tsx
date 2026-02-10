import React, { useState, useEffect, useMemo } from 'react';
import { 
  Plus, 
  Trash2, 
  Users, 
  Wallet, 
  Receipt, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle,
  Banknote,
  History,
  Calculator,
  ArrowDownLeft,
  ArrowUpRight,
  Copy,
  Briefcase,
  CheckSquare,
  Plane,
  CalendarDays,
  MapPin,
  Clock,
  Compass,
  User,
  Pencil,
  Save,
  X,
  Palmtree,
  Sun
} from 'lucide-react';
import { Friend, Expense, Settlement, ChecklistItem, ItineraryItem } from './types';
import { parseExpenseWithAI, getSpendingAdvice, getPackingListSuggestions, getItinerarySuggestions } from './services/geminiService';
import { SettlementPlan } from './components/SettlementPlan';

// --- Helper Functions for Logic ---

const calculateSettlements = (friends: Friend[], expenses: Expense[]): Settlement[] => {
  if (friends.length < 2) return [];

  const balances: Record<string, number> = {};
  friends.forEach(f => balances[f.id] = 0);

  // 1. Calculate Balances
  expenses.forEach(expense => {
    const payer = expense.payerId;
    const amount = expense.amount;
    const splitCount = friends.length; 
    const share = amount / splitCount;

    friends.forEach(friend => {
      if (friend.id === payer) {
        balances[friend.id] += amount - share;
      } else {
        balances[friend.id] -= share;
      }
    });
  });

  // 2. Separate Debtors and Creditors
  let debtors = friends
    .map(f => ({ id: f.id, name: f.name, amount: balances[f.id] }))
    .filter(b => b.amount < -0.01)
    .sort((a, b) => a.amount - b.amount);

  let creditors = friends
    .map(f => ({ id: f.id, name: f.name, amount: balances[f.id] }))
    .filter(b => b.amount > 0.01)
    .sort((a, b) => b.amount - a.amount);

  const settlements: Settlement[] = [];

  let i = 0; 
  let j = 0; 

  // 3. Match debts
  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i];
    const creditor = creditors[j];
    const amount = Math.min(Math.abs(debtor.amount), creditor.amount);

    settlements.push({
      from: debtor.name,
      to: creditor.name,
      amount: Number(amount.toFixed(2))
    });

    debtor.amount += amount;
    creditor.amount -= amount;

    if (Math.abs(debtor.amount) < 0.01) i++;
    if (creditor.amount < 0.01) j++;
  }

  return settlements;
};

// --- Main Component ---

export default function App() {
  // Navigation
  const [activeTab, setActiveTab] = useState<'expenses' | 'friends' | 'settlement' | 'checklist' | 'itinerary'>('friends');
  
  // Data State
  const [friends, setFriends] = useState<Friend[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [checklist, setChecklist] = useState<ChecklistItem[]>([]);
  const [itinerary, setItinerary] = useState<ItineraryItem[]>([]);
  
  // Input State
  const [newFriendName, setNewFriendName] = useState('');
  const [desc, setDesc] = useState('');
  const [amount, setAmount] = useState('');
  const [payerId, setPayerId] = useState('');
  const [newItemText, setNewItemText] = useState('');
  
  // Itinerary Input & Edit State
  const [itinTime, setItinTime] = useState('');
  const [itinActivity, setItinActivity] = useState('');
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editTime, setEditTime] = useState('');
  const [editActivity, setEditActivity] = useState('');
  
  // AI State
  const [aiInput, setAiInput] = useState(''); // For expenses
  const [aiTripInput, setAiTripInput] = useState(''); // For packing list
  const [aiItinInput, setAiItinInput] = useState(''); // For itinerary
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [isAiListLoading, setIsAiListLoading] = useState(false);
  const [isAiItinLoading, setIsAiItinLoading] = useState(false);
  const [aiTip, setAiTip] = useState('');

  // Derived State
  const totalSpent = useMemo(() => expenses.reduce((sum, e) => sum + e.amount, 0), [expenses]);
  const settlements = useMemo(() => calculateSettlements(friends, expenses), [friends, expenses]);
  
  const completedItems = checklist.filter(i => i.isCompleted).length;
  const progress = checklist.length > 0 ? (completedItems / checklist.length) * 100 : 0;
  const isSoloMode = friends.length === 1 && friends[0].name === 'أنا';

  // Detailed Breakdown Calculation
  const financialBreakdown = useMemo(() => {
    const sharePerPerson = friends.length > 0 ? totalSpent / friends.length : 0;
    
    return friends.map(friend => {
      const paid = expenses
        .filter(e => e.payerId === friend.id)
        .reduce((sum, e) => sum + e.amount, 0);
      const balance = paid - sharePerPerson;
      return { ...friend, paid, share: sharePerPerson, balance };
    }).sort((a, b) => b.balance - a.balance);
  }, [friends, expenses, totalSpent]);

  // Effects
  useEffect(() => {
    if (totalSpent > 0 && Math.random() > 0.8) {
        getSpendingAdvice(totalSpent, 'جنية').then(setAiTip);
    }
  }, [totalSpent]);

  // --- Handlers ---

  const addFriend = () => {
    if (!newFriendName.trim()) return;
    const newFriend: Friend = { id: crypto.randomUUID(), name: newFriendName.trim() };
    setFriends([...friends, newFriend]);
    setNewFriendName('');
    if (!payerId) setPayerId(newFriend.id);
  };

  const handleGoSolo = () => {
    if (friends.length > 0 && !confirm('سيتم حذف القائمة الحالية والبدء بوضع "أنا" فقط. هل أنت متأكد؟')) {
      return;
    }
    const myId = crypto.randomUUID();
    setFriends([{ id: myId, name: 'أنا' }]);
    setExpenses([]); // Clear expenses as logic changes
    setPayerId(myId);
    setChecklist([]);
    setItinerary([]);
  };

  const removeFriend = (id: string) => {
    setFriends(friends.filter(f => f.id !== id));
    setExpenses(expenses.filter(e => e.payerId !== id)); 
  };

  const addExpense = () => {
    if (!desc || !amount || !payerId) return;
    const newExpense: Expense = {
      id: crypto.randomUUID(),
      description: desc,
      amount: parseFloat(amount),
      payerId: payerId,
      date: new Date().toISOString(),
      splitWithIds: friends.map(f => f.id)
    };
    setExpenses([newExpense, ...expenses]);
    setDesc('');
    setAmount('');
    setActiveTab('expenses');
  };

  const handleAiParse = async () => {
    if (!aiInput.trim()) return;
    setIsAiLoading(true);
    
    const result = await parseExpenseWithAI(aiInput, friends.map(f => f.name));
    
    if (result.error) {
      alert(result.error);
    } else {
      setDesc(result.description);
      setAmount(result.amount.toString());
      if (result.payerName) {
        const friend = friends.find(f => f.name.toLowerCase() === result.payerName?.toLowerCase());
        if (friend) {
          setPayerId(friend.id);
        } else {
           // AI handling logic for names
           // For solo mode, force payerId to be the only user
           if (friends.length === 1) {
             setPayerId(friends[0].id);
           } else {
             if (confirm(`الاسم "${result.payerName}" غير موجود، هل تريد إضافته للقائمة؟`)) {
                 const newId = crypto.randomUUID();
                 const newF = { id: newId, name: result.payerName };
                 setFriends(prev => [...prev, newF]);
                 setPayerId(newId);
             }
           }
        }
      } else if (friends.length === 1) {
         // Default to the only friend if exists
         setPayerId(friends[0].id);
      }
    }
    setAiInput('');
    setIsAiLoading(false);
  };

  const copySettlement = () => {
    let text = `🏝️ *تقرير المصاريف - رحلة*\n\n`;
    text += `💰 الإجمالي: ${totalSpent.toLocaleString()} ج.م\n`;
    
    if (friends.length > 1) {
        text += `👤 نصيب الفرد: ${(totalSpent / (friends.length || 1)).toLocaleString(undefined, {maximumFractionDigits: 1})} ج.م\n\n`;
        text += `🔄 *التسوية المطلوبة:*\n`;
        if (settlements.length === 0) text += "الكل خالص! ✅\n";
        settlements.forEach(s => {
        text += `▪️ ${s.from} يدفع لـ ${s.to}: ${s.amount} ج.م\n`;
        });
    } else {
        text += `\nمصاريف شخصية ✅\n`;
    }
    
    navigator.clipboard.writeText(text);
    alert('تم نسخ التقرير للحافظة! 📋');
  };

  // Checklist Handlers
  const addChecklistItem = () => {
    if (!newItemText.trim()) return;
    setChecklist([...checklist, { id: crypto.randomUUID(), text: newItemText, isCompleted: false }]);
    setNewItemText('');
  };

  const toggleChecklistItem = (id: string) => {
    setChecklist(checklist.map(item => item.id === id ? { ...item, isCompleted: !item.isCompleted } : item));
  };

  const deleteChecklistItem = (id: string) => {
    setChecklist(checklist.filter(item => item.id !== id));
  };

  const handleAiChecklist = async () => {
    if (!aiTripInput.trim()) return;
    setIsAiListLoading(true);
    const suggestions = await getPackingListSuggestions(aiTripInput);
    if (suggestions.length > 0) {
      const newItems = suggestions.map(text => ({
        id: crypto.randomUUID(),
        text: text,
        isCompleted: false
      }));
      setChecklist([...checklist, ...newItems]);
    }
    setAiTripInput('');
    setIsAiListLoading(false);
  };

  // Itinerary Handlers
  const addItineraryItem = () => {
    if (!itinActivity.trim() || !itinTime.trim()) return;
    setItinerary([...itinerary, { 
      id: crypto.randomUUID(), 
      time: itinTime, 
      activity: itinActivity 
    }].sort((a, b) => a.time.localeCompare(b.time)));
    setItinActivity('');
    setItinTime('');
  };
  
  const removeItineraryItem = (id: string) => {
    setItinerary(itinerary.filter(i => i.id !== id));
  };

  const handleAiItinerary = async () => {
    if (!aiItinInput.trim()) return;
    setIsAiItinLoading(true);
    const suggestions = await getItinerarySuggestions(aiItinInput);
    if (suggestions.length > 0) {
      const newItems = suggestions.map(item => ({
        id: crypto.randomUUID(),
        time: item.time,
        activity: item.activity,
        location: item.location
      }));
      setItinerary(newItems); 
    }
    setAiItinInput('');
    setIsAiItinLoading(false);
  };

  // Itinerary Editing Handlers
  const startEditingItinerary = (item: ItineraryItem) => {
    setEditingItemId(item.id);
    setEditTime(item.time);
    setEditActivity(item.activity);
  };

  const cancelEditingItinerary = () => {
    setEditingItemId(null);
    setEditTime('');
    setEditActivity('');
  };

  const saveEditingItinerary = () => {
    if (!editingItemId || !editActivity.trim() || !editTime.trim()) return;
    
    setItinerary(prev => prev.map(item => {
      if (item.id === editingItemId) {
        return { ...item, time: editTime, activity: editActivity };
      }
      return item;
    }).sort((a, b) => a.time.localeCompare(b.time)));
    
    cancelEditingItinerary();
  };


  const getPayerName = (id: string) => friends.find(f => f.id === id)?.name || 'غير معروف';

  return (
    <div className="min-h-screen bg-orange-50 pb-32 text-slate-800 font-sans">
      
      {/* Header */}
      <header className="bg-gradient-to-br from-orange-400 via-pink-500 to-purple-600 text-white p-6 shadow-xl rounded-b-[2.5rem] relative z-10 overflow-hidden">
        {/* Decorative Circles */}
        <div className="absolute top-[-20%] left-[-10%] w-40 h-40 bg-white/20 rounded-full blur-2xl"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-32 h-32 bg-yellow-300/30 rounded-full blur-xl"></div>
        <div className="absolute top-[20%] right-[10%] opacity-20"><Sun size={40} /></div>

        <div className="relative z-10">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h1 className="text-3xl font-bold mb-1 flex items-center gap-2 tracking-tight">
                <Palmtree className="w-8 h-8 text-yellow-300" />
                رحلة
              </h1>
              <p className="text-orange-100 text-sm opacity-90 font-medium">خطط، سافر، وانبسط!</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 text-center min-w-[100px] border border-white/20 shadow-lg">
              <span className="block text-[10px] uppercase tracking-wider text-orange-200 mb-1">إجمالي الصرف</span>
              <span className="block text-2xl font-bold text-white drop-shadow-sm">{totalSpent.toLocaleString()}</span>
              <span className="text-[10px] text-orange-100">جنية مصري</span>
            </div>
          </div>

          {/* AI Quick Expense Add (Only visible on Expense-related tabs) */}
          {(activeTab === 'expenses' || activeTab === 'friends') && (
            <div className="bg-white/95 backdrop-blur-sm p-2 rounded-2xl shadow-xl flex gap-2 items-center border border-white/50 transition-all hover:shadow-2xl hover:scale-[1.01]">
              <div className="bg-orange-50 p-2.5 rounded-xl">
                <Sparkles className="w-5 h-5 text-orange-500" />
              </div>
              <input 
                type="text" 
                placeholder="أحمد دفع ٥٠٠ مطعم..." 
                className="flex-1 bg-transparent outline-none text-slate-700 text-sm placeholder:text-slate-400 min-w-0"
                value={aiInput}
                onChange={(e) => setAiInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAiParse()}
                disabled={friends.length === 0}
              />
              <button 
                onClick={handleAiParse}
                disabled={isAiLoading || !aiInput || friends.length === 0}
                className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed font-medium text-sm shadow-md shadow-orange-200"
              >
                {isAiLoading ? <span className="animate-spin block w-4 h-4 border-2 border-white/30 border-t-white rounded-full"></span> : 'تحليل'}
              </button>
            </div>
          )}
          
          {friends.length === 0 && (activeTab === 'expenses' || activeTab === 'friends') && <p className="text-xs text-orange-100 mt-2 px-1 flex items-center gap-1 font-medium"><AlertCircle size={12}/> أضف أصدقاء أولاً لاستخدام الذكاء الاصطناعي</p>}
          {aiTip && (activeTab === 'expenses' || activeTab === 'friends') && <p className="text-xs text-yellow-100 mt-3 italic text-center animate-fade-in">💡 {aiTip}</p>}
        </div>
      </header>

      <main className="px-4 -mt-8 relative z-20 space-y-6 max-w-lg mx-auto">
        
        {/* Navigation Tabs */}
        <div className="bg-white rounded-2xl shadow-lg p-1.5 flex justify-between items-center border border-orange-100 overflow-x-auto">
          {[
            { id: 'friends', icon: Users, label: 'الصحبة' },
            { id: 'expenses', icon: Receipt, label: 'المصاريف' },
            { id: 'itinerary', icon: CalendarDays, label: 'البرنامج' },
            { id: 'checklist', icon: Briefcase, label: 'الشنطة' },
            { id: 'settlement', icon: Wallet, label: 'الحساب' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 min-w-[60px] flex flex-col items-center justify-center gap-1 py-2 rounded-xl text-[10px] font-bold transition-all duration-300 ${
                activeTab === tab.id 
                  ? 'bg-orange-50 text-orange-600 scale-105 shadow-sm ring-1 ring-orange-100' 
                  : 'text-slate-400 hover:bg-slate-50 hover:text-slate-600'
              }`}
            >
              <tab.icon size={20} strokeWidth={activeTab === tab.id ? 2.5 : 2} />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* --- FRIENDS TAB --- */}
        {activeTab === 'friends' && (
          <div className="space-y-4 animate-fade-in">
            <div className="bg-white p-5 rounded-3xl shadow-sm border border-orange-100">
              <h2 className="text-lg font-bold mb-4 flex items-center justify-between text-slate-700">
                <span className="flex items-center gap-2"><Users className="text-orange-500 fill-orange-100" size={24}/> مين طالع؟</span>
                <button 
                  onClick={handleGoSolo}
                  className="text-xs bg-purple-50 text-purple-600 px-3 py-1.5 rounded-lg hover:bg-purple-100 transition-colors flex items-center gap-1 font-bold"
                  title="تحويل لمصاريف شخصية فقط"
                >
                  <User size={14} />
                  خارج مع نفسي
                </button>
              </h2>
              
              <div className="flex gap-2 mb-6">
                <input
                  type="text"
                  value={newFriendName}
                  onChange={(e) => setNewFriendName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addFriend()}
                  placeholder="اسم المسافر..."
                  className="flex-1 bg-orange-50 border border-orange-200 rounded-2xl px-5 py-3 focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all text-sm"
                />
                <button 
                  onClick={addFriend}
                  className="bg-orange-500 hover:bg-orange-600 text-white px-5 rounded-2xl shadow-lg shadow-orange-500/20 transition-all active:scale-95"
                >
                  <Plus size={24} />
                </button>
              </div>

              <div className="space-y-3">
                {friends.length === 0 ? (
                  <div className="text-center py-10 text-slate-400 bg-orange-50/50 rounded-2xl border border-dashed border-orange-200">
                    <Users size={40} className="mx-auto mb-3 opacity-30" />
                    <p className="font-medium">القائمة فاضية، جمع الشلة!</p>
                  </div>
                ) : (
                  friends.map(friend => (
                    <div key={friend.id} className="flex items-center justify-between p-3 pl-4 bg-white border border-orange-50 rounded-2xl shadow-sm hover:shadow-md transition-all group">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-gradient-to-br from-orange-100 to-rose-100 text-rose-600 rounded-full flex items-center justify-center font-bold text-lg shadow-inner">
                          {friend.name.charAt(0)}
                        </div>
                        <span className="font-bold text-slate-700">{friend.name}</span>
                      </div>
                      <button 
                        onClick={() => removeFriend(friend.id)}
                        className="text-slate-300 hover:text-red-500 p-2 opacity-0 group-hover:opacity-100 transition-all bg-red-50 rounded-xl"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* --- EXPENSES TAB --- */}
        {activeTab === 'expenses' && (
          <div className="space-y-4 animate-fade-in">
             {/* Add Expense Form */}
             <div className="bg-white p-5 rounded-3xl shadow-sm border border-orange-100">
               <h2 className="text-lg font-bold mb-4 flex items-center gap-2 text-slate-700">
                <Plus className="text-orange-500" size={24}/>
                مصروف جديد
              </h2>
              <div className="space-y-4">
                 <div>
                   <label className="text-xs font-bold text-slate-400 mb-1.5 block uppercase tracking-wide">في إيه؟</label>
                   <input
                    type="text"
                    value={desc}
                    onChange={(e) => setDesc(e.target.value)}
                    placeholder="مثال: عشاء، تذاكر، بنزين..."
                    className="w-full bg-orange-50 border border-orange-200 rounded-2xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all"
                  />
                 </div>
                 <div className="flex gap-4">
                    <div className="flex-1">
                      <label className="text-xs font-bold text-slate-400 mb-1.5 block uppercase tracking-wide">بكام؟</label>
                      <input
                        type="number"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        placeholder="0.00"
                        className="w-full bg-orange-50 border border-orange-200 rounded-2xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-orange-500 font-mono font-medium"
                      />
                    </div>
                    <div className="flex-1">
                       <label className="text-xs font-bold text-slate-400 mb-1.5 block uppercase tracking-wide">مين البرنس؟</label>
                       <div className="relative">
                         <select
                          value={payerId}
                          onChange={(e) => setPayerId(e.target.value)}
                          className="w-full bg-orange-50 border border-orange-200 rounded-2xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-orange-500 appearance-none font-medium text-slate-700"
                          disabled={friends.length === 0}
                         >
                           {friends.length === 0 && <option>أضف أصدقاء</option>}
                           {friends.map(f => (
                             <option key={f.id} value={f.id}>{f.name}</option>
                           ))}
                         </select>
                         <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                           <ArrowDownLeft size={16} />
                         </div>
                       </div>
                    </div>
                 </div>
                 <button 
                  onClick={addExpense}
                  disabled={friends.length === 0}
                  className="w-full bg-slate-800 hover:bg-slate-900 text-white py-3.5 rounded-2xl font-bold shadow-lg shadow-slate-300 mt-2 disabled:opacity-50 transition-all active:scale-[0.98]"
                 >
                   سجل المصروف
                 </button>
              </div>
             </div>

             {/* Expense List */}
             <div className="bg-white rounded-3xl shadow-sm border border-orange-100 overflow-hidden">
                <div className="p-5 border-b border-orange-50 flex items-center justify-between">
                   <h3 className="font-bold text-slate-700 flex items-center gap-2">
                     <History size={20} className="text-slate-400"/> سجل الصرفية
                   </h3>
                   <span className="text-xs font-bold text-orange-600 bg-orange-100 px-3 py-1 rounded-full">{expenses.length} عملية</span>
                </div>
                <div className="divide-y divide-orange-50">
                   {expenses.length === 0 ? (
                      <div className="text-center py-12 text-slate-400">
                        <Receipt size={48} className="mx-auto mb-3 opacity-20" />
                        <p>لسة مفيش صرف...</p>
                      </div>
                   ) : (
                     expenses.map(expense => (
                       <div key={expense.id} className="p-4 hover:bg-orange-50 transition-colors flex justify-between items-center group">
                          <div className="flex items-center gap-4">
                             <div className="bg-yellow-50 p-3 rounded-2xl text-yellow-600 group-hover:bg-yellow-100 transition-colors">
                               <Banknote size={24} />
                             </div>
                             <div>
                               <p className="font-bold text-slate-800 text-base">{expense.description}</p>
                               <p className="text-xs text-slate-500 mt-0.5">
                                 دفع <span className="font-bold text-orange-600">{getPayerName(expense.payerId)}</span>
                               </p>
                             </div>
                          </div>
                          <div className="text-left">
                             <p className="font-mono font-bold text-slate-700 text-lg">{expense.amount.toLocaleString()}</p>
                             <p className="text-[10px] text-slate-400 uppercase tracking-wide">ج.م</p>
                          </div>
                       </div>
                     ))
                   )}
                </div>
             </div>
          </div>
        )}

        {/* --- ITINERARY TAB --- */}
        {activeTab === 'itinerary' && (
          <div className="space-y-6 animate-fade-in">
             
             {/* AI Itinerary Generator */}
             <div className="bg-white p-5 rounded-3xl shadow-sm border border-orange-100 text-center">
                 <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Compass size={24} />
                 </div>
                 <h2 className="text-lg font-bold text-slate-700 mb-1">جدول الرحلة</h2>
                 <p className="text-slate-400 text-sm mb-4">اكتب اسم المكان، وسأقترح عليك يوماً مثالياً!</p>
                 
                 <div className="flex gap-2 items-center bg-orange-50 p-2 rounded-2xl border border-orange-200">
                   <input 
                     type="text" 
                     value={aiItinInput}
                     onChange={(e) => setAiItinInput(e.target.value)}
                     onKeyDown={(e) => e.key === 'Enter' && handleAiItinerary()}
                     placeholder="رايحين فين؟ (دهب، سيوة، أسوان)..."
                     className="flex-1 bg-transparent outline-none text-slate-700 px-2 py-1 text-sm font-medium placeholder:text-slate-400"
                   />
                   <button 
                     onClick={handleAiItinerary}
                     disabled={isAiItinLoading || !aiItinInput}
                     className="bg-purple-500 hover:bg-purple-600 text-white px-4 py-2 rounded-xl font-medium text-sm transition-all disabled:opacity-50 shadow-md shadow-purple-200"
                   >
                     {isAiItinLoading ? <span className="animate-spin block w-4 h-4 border-2 border-white/30 border-t-white rounded-full"></span> : 'اقترح'}
                   </button>
                 </div>
             </div>

             {/* Manual Add Item */}
             <div className="bg-white p-4 rounded-3xl shadow-sm border border-orange-100">
               <h3 className="text-sm font-bold text-slate-500 mb-3 uppercase flex items-center gap-2">
                 <Plus size={16} /> إضافة نشاط
               </h3>
               <div className="flex gap-3">
                 <div className="w-1/3">
                   <input
                    type="time"
                    value={itinTime}
                    onChange={(e) => setItinTime(e.target.value)}
                    className="w-full bg-orange-50 border border-orange-200 rounded-xl px-3 py-3 focus:outline-none focus:ring-2 focus:ring-orange-500 text-center text-sm font-bold text-slate-600"
                   />
                 </div>
                 <div className="flex-1 flex gap-2">
                   <input
                    type="text"
                    value={itinActivity}
                    onChange={(e) => setItinActivity(e.target.value)}
                    placeholder="النشاط..."
                    className="flex-1 bg-orange-50 border border-orange-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-orange-500 text-sm"
                   />
                   <button 
                    onClick={addItineraryItem}
                    className="bg-slate-800 hover:bg-slate-900 text-white w-12 rounded-xl flex items-center justify-center transition-all active:scale-95"
                   >
                     <Plus size={20} />
                   </button>
                 </div>
               </div>
             </div>

             {/* Timeline View */}
             <div className="bg-white rounded-3xl shadow-sm border border-orange-100 p-6 min-h-[300px]">
                <h3 className="text-lg font-bold text-slate-700 mb-6 flex items-center gap-2">
                  <CalendarDays size={20} className="text-orange-500"/>
                  أحداث اليوم
                </h3>

                {itinerary.length === 0 ? (
                  <div className="text-center py-12 text-slate-400 border-2 border-dashed border-orange-100 rounded-2xl">
                     <MapPin size={40} className="mx-auto mb-3 opacity-20" />
                     <p>لسة مفيش خطة!</p>
                  </div>
                ) : (
                  <div className="relative border-r-2 border-orange-200 mr-3 pr-8 space-y-8">
                    {itinerary.map((item, index) => (
                      <div key={item.id} className="relative animate-fade-in" style={{ animationDelay: `${index * 100}ms` }}>
                        {/* Timeline Dot */}
                        <div className="absolute -right-[41px] top-1.5 w-5 h-5 bg-white border-4 border-orange-500 rounded-full z-10 shadow-sm shadow-orange-200"></div>
                        
                        {/* Card */}
                        <div className={`bg-orange-50 rounded-2xl p-4 transition-colors group relative border border-orange-100/50 ${editingItemId === item.id ? 'ring-2 ring-orange-400 shadow-md bg-white' : 'hover:bg-orange-100'}`}>
                           
                           {editingItemId === item.id ? (
                             // Editing Mode
                             <div className="space-y-3">
                               <div className="flex gap-2">
                                  <input 
                                    type="time" 
                                    value={editTime} 
                                    onChange={(e) => setEditTime(e.target.value)}
                                    className="bg-slate-100 border border-slate-200 rounded-lg p-2 text-sm font-bold w-1/3"
                                  />
                                  <input 
                                    type="text" 
                                    value={editActivity} 
                                    onChange={(e) => setEditActivity(e.target.value)}
                                    className="bg-slate-100 border border-slate-200 rounded-lg p-2 text-sm flex-1"
                                  />
                               </div>
                               <div className="flex gap-2 justify-end">
                                 <button onClick={cancelEditingItinerary} className="p-2 text-slate-500 hover:bg-slate-200 rounded-lg">
                                   <X size={16} />
                                 </button>
                                 <button onClick={saveEditingItinerary} className="p-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 flex items-center gap-1 text-xs">
                                   <Save size={16} /> حفظ
                                 </button>
                               </div>
                             </div>
                           ) : (
                             // View Mode
                             <>
                              <div className="absolute left-3 top-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                                <button 
                                  onClick={() => startEditingItinerary(item)}
                                  className="text-slate-400 hover:text-purple-600 p-1 hover:bg-purple-100 rounded-lg transition-colors"
                                >
                                  <Pencil size={16} />
                                </button>
                                <button 
                                  onClick={() => removeItineraryItem(item.id)}
                                  className="text-slate-400 hover:text-red-500 p-1 hover:bg-red-100 rounded-lg transition-colors"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>
                              
                              <div className="flex items-center gap-2 mb-1 text-orange-600 font-bold text-sm bg-white/60 w-fit px-2 py-0.5 rounded-lg backdrop-blur-sm border border-white/40">
                                <Clock size={14} />
                                {item.time}
                              </div>
                              <h4 className="font-bold text-slate-800 text-lg leading-tight">{item.activity}</h4>
                              {item.location && (
                                <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                                  <MapPin size={12} /> {item.location}
                                </p>
                              )}
                             </>
                           )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
             </div>
          </div>
        )}

        {/* --- CHECKLIST TAB --- */}
        {activeTab === 'checklist' && (
          <div className="space-y-5 animate-fade-in">
             
             {/* Progress Card */}
             <div className="bg-gradient-to-r from-sky-400 to-blue-500 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden shadow-blue-200">
                <div className="absolute right-[-20px] bottom-[-20px] opacity-10 rotate-12">
                   <Plane size={140} />
                </div>
                <div className="flex justify-between items-end mb-4 relative z-10">
                   <div>
                     <h2 className="text-2xl font-bold flex items-center gap-2">
                        <Briefcase className="text-blue-100" />
                        الشنطة
                     </h2>
                     <p className="text-blue-50 text-sm opacity-90 mt-1">متنساش حاجة!</p>
                   </div>
                   <div className="text-right">
                      <span className="text-3xl font-bold">{Math.round(progress)}%</span>
                      <span className="text-xs block text-blue-100">جاهز</span>
                   </div>
                </div>
                {/* Progress Bar */}
                <div className="h-3 bg-black/20 rounded-full overflow-hidden relative z-10">
                   <div 
                     className="h-full bg-yellow-300 rounded-full transition-all duration-700 ease-out shadow-[0_0_10px_rgba(253,224,71,0.5)]"
                     style={{ width: `${progress}%` }}
                   ></div>
                </div>
             </div>

             {/* AI Suggestion Generator */}
             <div className="bg-white p-2 rounded-2xl shadow-sm border border-orange-100 flex gap-2 items-center">
                 <div className="bg-yellow-50 p-3 rounded-xl">
                    <Sparkles className="w-5 h-5 text-yellow-500" />
                 </div>
                 <input 
                   type="text" 
                   value={aiTripInput}
                   onChange={(e) => setAiTripInput(e.target.value)}
                   onKeyDown={(e) => e.key === 'Enter' && handleAiChecklist()}
                   placeholder="مسافرين فين؟ (مثلاً: دهب، تخييم، الساحل)..."
                   className="flex-1 bg-transparent outline-none text-slate-700 text-sm font-medium placeholder:text-slate-400"
                 />
                 <button 
                   onClick={handleAiChecklist}
                   disabled={isAiListLoading || !aiTripInput}
                   className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2.5 rounded-xl font-medium text-sm transition-all disabled:opacity-50 shadow-md shadow-yellow-200"
                 >
                   {isAiListLoading ? <span className="animate-spin block w-4 h-4 border-2 border-white/30 border-t-white rounded-full"></span> : 'اقترح'}
                 </button>
             </div>

             {/* Add Item Manually */}
             <div className="flex gap-2">
                <input
                  type="text"
                  value={newItemText}
                  onChange={(e) => setNewItemText(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addChecklistItem()}
                  placeholder="أضف غرض يدوياً..."
                  className="flex-1 bg-white border border-orange-200 rounded-2xl px-5 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
                />
                <button 
                  onClick={addChecklistItem}
                  className="bg-slate-800 hover:bg-slate-900 text-white px-5 rounded-2xl shadow-lg transition-all"
                >
                  <Plus size={24} />
                </button>
             </div>

             {/* The List */}
             <div className="bg-white rounded-3xl shadow-sm border border-orange-100 overflow-hidden min-h-[200px]">
                {checklist.length === 0 ? (
                  <div className="text-center py-16 text-slate-400">
                     <CheckSquare size={48} className="mx-auto mb-3 opacity-20" />
                     <p>القائمة فاضية، ابدأ التحضير!</p>
                  </div>
                ) : (
                  <div className="divide-y divide-orange-50">
                    {checklist.map(item => (
                      <div 
                        key={item.id} 
                        className={`p-4 flex items-center justify-between transition-all duration-300 ${item.isCompleted ? 'bg-slate-50' : 'bg-white'}`}
                      >
                         <div 
                           className="flex items-center gap-4 flex-1 cursor-pointer select-none"
                           onClick={() => toggleChecklistItem(item.id)}
                         >
                            <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${
                               item.isCompleted ? 'bg-blue-500 border-blue-500' : 'border-slate-300 hover:border-blue-400'
                            }`}>
                               {item.isCompleted && <CheckCircle2 size={16} className="text-white" />}
                            </div>
                            <span className={`text-base font-medium transition-all ${
                               item.isCompleted ? 'text-slate-400 line-through decoration-slate-300' : 'text-slate-700'
                            }`}>
                              {item.text}
                            </span>
                         </div>
                         <button 
                           onClick={() => deleteChecklistItem(item.id)}
                           className="text-slate-300 hover:text-red-500 p-2 rounded-xl hover:bg-red-50 transition-colors"
                         >
                           <Trash2 size={18} />
                         </button>
                      </div>
                    ))}
                  </div>
                )}
             </div>
          </div>
        )}

        {/* --- SETTLEMENT TAB --- */}
        {activeTab === 'settlement' && (
           <div className="space-y-6 animate-fade-in">
             <div className="bg-gradient-to-br from-violet-600 to-indigo-600 rounded-3xl p-6 text-white shadow-xl shadow-indigo-200">
                <div className="flex items-center gap-3 mb-4">
                   <div className="bg-white/20 p-2 rounded-xl">
                     <Calculator className="text-white" size={24}/>
                   </div>
                   <h2 className="text-xl font-bold">ملخص الحساب</h2>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/10">
                       <span className="text-xs text-purple-200 block mb-1 uppercase tracking-wider">إجمالي الرحلة</span>
                       <span className="text-2xl font-bold">{totalSpent.toLocaleString()}</span>
                    </div>
                    {isSoloMode ? (
                        <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/10">
                           <span className="text-xs text-purple-200 block mb-1 uppercase tracking-wider">الحالة</span>
                           <span className="text-2xl font-bold">مصاريف شخصية</span>
                        </div>
                    ) : (
                        <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/10">
                           <span className="text-xs text-purple-200 block mb-1 uppercase tracking-wider">على كل واحد</span>
                           <span className="text-2xl font-bold">{(friends.length > 0 ? totalSpent / friends.length : 0).toLocaleString(undefined, { maximumFractionDigits: 1 })}</span>
                        </div>
                    )}
                </div>
             </div>

             {/* Detailed Breakdown Table - Hide if solo */}
             {!isSoloMode && (
                 <div className="bg-white p-5 rounded-3xl shadow-sm border border-orange-100">
                    <h3 className="text-lg font-bold text-slate-700 mb-4 flex items-center gap-2 border-b border-orange-50 pb-2">
                      <Receipt size={20} className="text-orange-500"/>
                      التفاصيل
                    </h3>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm text-right">
                        <thead className="bg-orange-50 text-slate-600 font-bold">
                          <tr>
                            <th className="px-3 py-3 rounded-r-lg">الاسم</th>
                            <th className="px-3 py-3">دفع</th>
                            <th className="px-3 py-3">عليه</th>
                            <th className="px-3 py-3 rounded-l-lg">الصافي</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-orange-50">
                          {financialBreakdown.map((person) => {
                             const isCreditor = person.balance > 0.1;
                             const isDebtor = person.balance < -0.1;
                             const isBalanced = !isCreditor && !isDebtor;
                             
                             return (
                              <tr key={person.id}>
                                <td className="px-3 py-4 font-bold text-slate-700">{person.name}</td>
                                <td className="px-3 py-4 text-slate-600 font-mono">{person.paid.toLocaleString()}</td>
                                <td className="px-3 py-4 text-slate-400 font-mono">{person.share.toFixed(1)}</td>
                                <td className="px-3 py-4">
                                   {isBalanced ? (
                                     <span className="inline-flex items-center text-slate-400 bg-slate-100 px-3 py-1 rounded-full text-xs font-medium">
                                       خالص ✅
                                     </span>
                                   ) : (
                                     <span className={`inline-flex items-center gap-1 font-bold ${isCreditor ? 'text-emerald-700 bg-emerald-100' : 'text-rose-700 bg-rose-100'} px-3 py-1 rounded-full text-xs`}>
                                       {isCreditor ? <ArrowDownLeft size={14}/> : <ArrowUpRight size={14}/>}
                                       {isCreditor ? 'له ' : 'عليه '}
                                       {Math.abs(person.balance).toFixed(1)}
                                     </span>
                                   )}
                                </td>
                              </tr>
                             );
                          })}
                        </tbody>
                      </table>
                    </div>
                 </div>
             )}

             <div className="bg-white p-5 rounded-3xl shadow-sm border border-orange-100 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b from-orange-400 to-rose-500"></div>
                <div className="flex justify-between items-center mb-4 pl-3">
                  <h3 className="text-lg font-bold text-slate-700">مين هيدفع لمين؟</h3>
                  <button onClick={copySettlement} className="text-orange-600 hover:bg-orange-50 p-2 rounded-xl transition-colors flex gap-2 items-center text-xs font-bold" title="نسخ التقرير">
                    <Copy size={16} />
                    نسخ
                  </button>
                </div>
                {!isSoloMode ? <SettlementPlan settlements={settlements} /> : (
                    <div className="text-center py-6 text-slate-400 bg-orange-50 rounded-xl">
                        <User size={32} className="mx-auto mb-2 opacity-50" />
                        <p>مصاريفك الشخصية محفوظة ✅</p>
                    </div>
                )}
             </div>
           </div>
        )}

      </main>
    </div>
  );
}