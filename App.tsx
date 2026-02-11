import React, { useState, useEffect, useMemo } from 'react';
import { 
  Plus, Trash2, Users, Wallet, Receipt, Sparkles, CheckCircle2, 
  CalendarDays, MapPin, Compass,
  Save, X, RotateCcw, Settings, Share2,
  Crown, Star, ChevronLeft, ChevronRight, CreditCard, Check, Loader2, Lock,
  Smartphone, QrCode, LogOut, User as UserIcon, Mail, Key, ArrowRight,
  Image as ImageIcon, Heart, Download, Upload, MessageCircle, Clock, AlertCircle, Luggage, ShieldCheck
} from 'lucide-react';
import { Friend, Expense, Settlement, ChecklistItem, ItineraryItem, AppSettings, User } from './types';
import { parseExpenseWithAI, getPackingListSuggestions, getItinerarySuggestions } from './services/geminiService';
import { SettlementPlan } from './components/SettlementPlan';
import { AdminDashboard } from './components/AdminDashboard'; // Import Dashboard
import { getCurrentUser, loginUser, registerUser, logoutUser, loadUserData, saveUserData, exportFullBackup, importFullBackup, setUserPending } from './services/db';

// --- Translations ---
const translations = {
  ar: {
    appTitle: "رحلة",
    tagline: "رفيق السفر الذكي",
    loginTitle: "تسجيل الدخول",
    signupTitle: "إنشاء حساب جديد",
    email: "البريد الإلكتروني",
    password: "كلمة المرور",
    name: "الاسم بالكامل",
    loginBtn: "دخول",
    signupBtn: "إنشاء حساب",
    noAccount: "ليس لديك حساب؟",
    haveAccount: "لديك حساب بالفعل؟",
    forgotPass: "نسيت كلمة المرور؟",
    welcome: "مرحباً،",
    totalSpent: "المصروفات",
    tripDate: "تاريخ الرحلة",
    friends: "الصحبة",
    expenses: "المصاريف",
    itinerary: "البرنامج",
    checklist: "الشنطة",
    settlement: "الحساب",
    profile: "الإعدادات",
    addFriend: "أضف صديق...",
    descPlaceholder: "وصف المصروف (مطعم، تذاكر...)",
    save: "إضافة",
    aiBtn: "تحليل ذكي",
    aiPlaceholder: "مثال: غداء بـ ٥٠٠ دفعه أحمد",
    settlements: "التسويات المالية",
    proFeature: "PRO",
    upgrade: "ترقية",
    pending: "قيد المراجعة",
    currency: "العملة",
    language: "اللغة",
    reset: "تهيئة البيانات",
    share: "مشاركة الرحلة",
    yearly: "سنوي (وفر ٤٠٪)",
    monthly: "شهري",
    subscribe: "تأكيد الاشتراك",
    settings: "الإعدادات العامة",
    exchangeRate: "سعر الصرف",
    paymentTitle: "إتمام عملية الدفع",
    cardNumber: "رقم البطاقة",
    cardHolder: "اسم حامل البطاقة",
    expiry: "انتهاء",
    cvc: "CVC",
    processing: "جاري المعالجة...",
    success: "تمت العملية بنجاح!",
    planSelect: "اختر خطة الاشتراك",
    monthNames: ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"],
    instapay: "انستا باي",
    wallet: "محفظة إلكترونية",
    walletNumber: "رقم المحفظة",
    instaUser: "عنوان الدفع (IPA)",
    transId: "رقم العملية (المرجع)",
    sendTo: "حولي على",
    logout: "خروج",
    memories: "ذكريات الرحلات",
    viewGallery: "عرض الألبوم",
    soloTrip: "رحلة فردية (أنا فقط)",
    itinTime: "الوقت",
    itinActivity: "النشاط",
    emptyItin: "لا يوجد برنامج لهذا الشهر. ابدأ التخطيط!",
    emptyExpenses: "لسه ماصرفناش حاجة الشهر ده 💸",
    backup: "نسخ احتياطي للبيانات",
    restore: "استعادة بيانات سابقة",
    importFail: "الملف غير صالح",
    backupDesc: "حمل نسخة من بياناتك عشان متضعش",
    restoreDesc: "استرجع بياناتك من ملف محفوظ",
    paymentSent: "تم تسجيل الطلب",
    paymentInstruction: "الاشتراك معلق حتى المراجعة. يرجى إرسال إيصال الدفع للمطور لتفعيل حسابك فوراً.",
    contactDev: "إرسال الإيصال واتساب",
    close: "إغلاق",
    progress: "مستوى التجهيز",
    itemsCompleted: "أغراض جاهزة",
    allReady: "شنطتك جاهزة! رحلة سعيدة ✈️"
  },
  en: {
    appTitle: "Rihla",
    tagline: "Smart Travel Companion",
    loginTitle: "Login",
    signupTitle: "Create Account",
    email: "Email Address",
    password: "Password",
    name: "Full Name",
    loginBtn: "Sign In",
    signupBtn: "Sign Up",
    noAccount: "No account?",
    haveAccount: "Already have an account?",
    forgotPass: "Forgot Password?",
    welcome: "Welcome,",
    totalSpent: "Expenses",
    tripDate: "Trip Date",
    friends: "Friends",
    expenses: "Expenses",
    itinerary: "Itinerary",
    checklist: "Packing",
    settlement: "Split",
    profile: "Settings",
    addFriend: "Add Friend...",
    descPlaceholder: "Description (Dinner, Ticket...)",
    save: "Add",
    aiBtn: "AI Analyze",
    aiPlaceholder: "e.g., Lunch for 500 paid by Ahmed",
    settlements: "Settlements",
    proFeature: "PRO",
    upgrade: "Upgrade",
    pending: "Pending Verification",
    currency: "Currency",
    language: "Language",
    reset: "Reset Data",
    share: "Share Trip",
    yearly: "Yearly (Save 40%)",
    monthly: "Monthly",
    subscribe: "Confirm",
    settings: "Settings",
    exchangeRate: "Exchange Rate",
    paymentTitle: "Secure Payment",
    cardNumber: "Card Number",
    cardHolder: "Cardholder",
    expiry: "Expiry",
    cvc: "CVC",
    processing: "Processing...",
    success: "Success!",
    planSelect: "Select Plan",
    monthNames: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    instapay: "Instapay",
    wallet: "E-Wallet",
    walletNumber: "Wallet Number",
    instaUser: "Payment Address (IPA)",
    transId: "Transaction ID",
    sendTo: "Send to",
    logout: "Logout",
    memories: "Trip Memories",
    viewGallery: "View Gallery",
    soloTrip: "Solo Trip (Just Me)",
    itinTime: "Time",
    itinActivity: "Activity",
    emptyItin: "No itinerary for this month. Start planning!",
    emptyExpenses: "No expenses yet this month 💸",
    backup: "Backup Data",
    restore: "Restore Data",
    importFail: "Invalid File",
    backupDesc: "Download a copy of your data",
    restoreDesc: "Upload a backup file",
    paymentSent: "Request Received",
    paymentInstruction: "Subscription pending review. Please send the payment receipt to the developer to activate your account immediately.",
    contactDev: "Send Receipt via WhatsApp",
    close: "Close",
    progress: "Packing Progress",
    itemsCompleted: "Items Ready",
    allReady: "All set! Safe travels ✈️"
  }
};

// --- Logic Helpers ---
const calculateSettlements = (friends: Friend[], expenses: Expense[]): Settlement[] => {
  if (friends.length < 2) return [];
  const balances: Record<string, number> = {};
  friends.forEach(f => balances[f.id] = 0);
  expenses.forEach(expense => {
    const share = expense.amount / friends.length;
    friends.forEach(friend => {
      if (friend.id === expense.payerId) balances[friend.id] += expense.amount - share;
      else balances[friend.id] -= share;
    });
  });
  let debtors = friends.map(f => ({ ...f, amount: balances[f.id] })).filter(b => b.amount < -0.01).sort((a, b) => a.amount - b.amount);
  let creditors = friends.map(f => ({ ...f, amount: balances[f.id] })).filter(b => b.amount > 0.01).sort((a, b) => b.amount - a.amount);
  const settlements: Settlement[] = [];
  let i = 0, j = 0;
  while (i < debtors.length && j < creditors.length) {
    const amount = Math.min(Math.abs(debtors[i].amount), creditors[j].amount);
    settlements.push({ from: debtors[i].name, to: creditors[j].name, amount: Number(amount.toFixed(2)) });
    debtors[i].amount += amount;
    creditors[j].amount -= amount;
    if (Math.abs(debtors[i].amount) < 0.01) i++;
    if (creditors[j].amount < 0.01) j++;
  }
  return settlements;
};

// --- Main App Component ---
export default function App() {
  // Auth State
  const [user, setUser] = useState<User | null>(getCurrentUser());
  const [authMode, setAuthMode] = useState<'login' | 'signup' | 'forgot'>('login');
  const [authInput, setAuthInput] = useState({ name: '', email: '', password: '' });
  const [authError, setAuthError] = useState('');

  // App Data State (Only loaded if user exists)
  const [settings, setSettings] = useState<AppSettings>({ language: 'ar', currency: 'EGP', exchangeRate: 1, tripDate: null, isPremium: false });
  const [friends, setFriends] = useState<Friend[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [checklist, setChecklist] = useState<ChecklistItem[]>([]);
  const [itinerary, setItinerary] = useState<ItineraryItem[]>([]);

  // UI State
  const [activeTab, setActiveTab] = useState<'expenses' | 'friends' | 'settlement' | 'checklist' | 'itinerary' | 'profile'>('friends');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [showPremiumModal, setShowPremiumModal] = useState(false);
  const [inputState, setInputState] = useState({ 
    friendName: '', desc: '', amount: '', payerId: '', 
    checkItem: '', itinTime: '', itinActivity: '', aiInput: '',
    aiCheckInput: '', aiItinInput: '' 
  });
  const [loading, setLoading] = useState({ ai: false, aiList: false, aiItin: false });

  // --- Initialization & Sync ---
  useEffect(() => {
    if (user) {
      setSettings(loadUserData(user.id, 'settings', { language: 'ar', currency: 'EGP', exchangeRate: 1, tripDate: null, isPremium: false }));
      setFriends(loadUserData(user.id, 'friends', []));
      setExpenses(loadUserData(user.id, 'expenses', []));
      setChecklist(loadUserData(user.id, 'checklist', []));
      setItinerary(loadUserData(user.id, 'itinerary', []));
    }
  }, [user]);

  // Persist on Change
  useEffect(() => { if (user) saveUserData(user.id, 'settings', settings); }, [settings, user]);
  useEffect(() => { if (user) saveUserData(user.id, 'friends', friends); }, [friends, user]);
  useEffect(() => { if (user) saveUserData(user.id, 'expenses', expenses); }, [expenses, user]);
  useEffect(() => { if (user) saveUserData(user.id, 'checklist', checklist); }, [checklist, user]);
  useEffect(() => { if (user) saveUserData(user.id, 'itinerary', itinerary); }, [itinerary, user]);

  useEffect(() => {
    document.documentElement.lang = settings.language;
    document.documentElement.dir = settings.language === 'ar' ? 'rtl' : 'ltr';
    document.body.classList.toggle('lang-en', settings.language === 'en');
  }, [settings.language]);

  // --- Helper Functions ---
  const t = (key: Exclude<keyof typeof translations['ar'], 'monthNames'>) => translations[settings.language][key];
  const getMonthName = (idx: number) => translations[settings.language].monthNames[idx];
  const formatMoney = (val: number) => (val / settings.exchangeRate).toLocaleString(undefined, { maximumFractionDigits: 1 });
  const currentMonthKey = currentDate.toISOString().slice(0, 7);
  
  const monthlyExpenses = useMemo(() => expenses.filter(e => e.date.startsWith(currentMonthKey)), [expenses, currentMonthKey]);
  const monthlyChecklist = useMemo(() => checklist.filter(i => !i.date || i.date.startsWith(currentMonthKey)), [checklist, currentMonthKey]);
  const monthlyItinerary = useMemo(() => itinerary.filter(i => !i.date || i.date.startsWith(currentMonthKey)), [itinerary, currentMonthKey]);
  const totalSpent = useMemo(() => monthlyExpenses.reduce((sum, e) => sum + e.amount, 0), [monthlyExpenses]);
  const settlements = useMemo(() => calculateSettlements(friends, monthlyExpenses), [friends, monthlyExpenses]);

  // Checklist Statistics
  const checklistTotal = monthlyChecklist.length;
  const checklistCompleted = monthlyChecklist.filter(i => i.isCompleted).length;
  const checklistProgress = checklistTotal === 0 ? 0 : Math.round((checklistCompleted / checklistTotal) * 100);

  // --- Handlers ---
  const handleAuth = async () => {
    setAuthError('');
    
    if (authMode === 'login') {
      const res = loginUser(authInput.email, authInput.password);
      if ('error' in res) {
          setAuthError(res.error);
      } else {
          setUser(res);
      }
    } 
    else if (authMode === 'signup') {
      if (!authInput.name) { setAuthError('الاسم مطلوب'); return; }
      const res = registerUser(authInput.name, authInput.email, authInput.password);
      if (res.error) {
          setAuthError(res.error);
      } else if (res.user) {
          // Success signup & auto login
          setUser(res.user);
      }
    } 
    else {
        alert('تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك الإلكتروني');
        setAuthMode('login');
    }
  };

  const handleLogout = () => {
    logoutUser();
    setUser(null);
    setAuthMode('login');
    setAuthInput({ name: '', email: '', password: '' });
  };

  // --- ADMIN VIEW CHECK ---
  if (user && user.isAdmin) {
      return <AdminDashboard adminUser={user} onLogout={handleLogout} />;
  }

  const handleAddExpense = () => {
    if (!inputState.desc || !inputState.amount) return;
    
    let finalPayerId = inputState.payerId;
    if (!finalPayerId && friends.length > 0) finalPayerId = friends[0].id;
    if (!finalPayerId) return;

    const amountInBase = parseFloat(inputState.amount) * settings.exchangeRate;
    setExpenses([...expenses, {
      id: crypto.randomUUID(), description: inputState.desc, amount: amountInBase,
      payerId: finalPayerId, date: currentDate.toISOString()
    }]);
    setInputState({ ...inputState, desc: '', amount: '' });
  };

  const handleSoloTrip = () => {
      const me: Friend = { id: crypto.randomUUID(), name: settings.language === 'ar' ? 'أنا' : 'Me' };
      setFriends([me]);
      alert(settings.language === 'ar' ? 'تم تفعيل الوضع الفردي' : 'Solo mode activated');
  };

  const handleAiParse = async () => {
    if (!settings.isPremium && Math.random() > 0.5) { setShowPremiumModal(true); return; }
    if (!inputState.aiInput) return;
    setLoading({...loading, ai: true});
    const res = await parseExpenseWithAI(inputState.aiInput, friends.map(f => f.name));
    if (res.payerName) {
        const match = friends.find(f => f.name.toLowerCase() === res.payerName?.toLowerCase());
        if (match) setInputState(prev => ({ ...prev, payerId: match.id }));
    }
    setInputState(prev => ({ ...prev, desc: res.description, amount: res.amount.toString(), aiInput: '' }));
    setLoading({...loading, ai: false});
  };

  const handleAiChecklist = async () => {
    if (!settings.isPremium && Math.random() > 0.5) { setShowPremiumModal(true); return; }
    if (!inputState.aiCheckInput) return;
    setLoading({...loading, aiList: true});
    const items = await getPackingListSuggestions(inputState.aiCheckInput);
    setChecklist([...checklist, ...items.map(text => ({ id: crypto.randomUUID(), text, isCompleted: false, date: currentMonthKey }))]);
    setInputState(prev => ({ ...prev, aiCheckInput: '' }));
    setLoading({...loading, aiList: false});
  };

  const handleAiItinerary = async () => {
    if (!settings.isPremium && Math.random() > 0.5) { setShowPremiumModal(true); return; }
    if (!inputState.aiItinInput) return;
    setLoading({...loading, aiItin: true});
    const items = await getItinerarySuggestions(inputState.aiItinInput);
    setItinerary([...itinerary, ...items.map(i => ({ id: crypto.randomUUID(), ...i, date: currentMonthKey }))]);
    setInputState(prev => ({ ...prev, aiItinInput: '' }));
    setLoading({...loading, aiItin: false});
  };

  const handleBackup = () => { if(user) exportFullBackup(user.id); };
  const handleRestore = (e: React.ChangeEvent<HTMLInputElement>) => {
    if(user && e.target.files?.[0]) {
      importFullBackup(user.id, e.target.files[0]).then(success => {
        if(success) window.location.reload();
        else alert(t('importFail'));
      });
    }
  };

  // --- Auth Screen Render ---
  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="bg-white w-full max-w-sm rounded-[2rem] shadow-xl overflow-hidden animate-pop border border-slate-100">
           <div className="bg-slate-900 p-8 text-center relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
              <Compass size={48} className="text-emerald-400 mx-auto mb-4 relative z-10" />
              <h1 className="text-2xl font-bold text-white relative z-10">{translations.ar.appTitle}</h1>
              <p className="text-slate-400 text-sm relative z-10">{translations.ar.tagline}</p>
           </div>
           
           <div className="p-8 space-y-4">
              <h2 className="text-xl font-bold text-slate-900 text-center mb-6">
                {authMode === 'login' ? translations.ar.loginTitle : authMode === 'signup' ? translations.ar.signupTitle : 'استعادة الحساب'}
              </h2>

              {authError && <div className="bg-red-50 text-red-600 p-3 rounded-xl text-xs font-bold text-center border border-red-100">{authError}</div>}

              {/* --- Normal Login/Signup UI --- */}
              <>
                {authMode === 'signup' && (
                    <div>
                    <label className="block text-xs font-bold text-slate-900 mb-1">{translations.ar.name}</label>
                    <div className="flex items-center bg-white border border-slate-300 rounded-xl p-3 focus-within:ring-2 focus-within:ring-emerald-500">
                        <UserIcon size={18} className="text-slate-400 ml-2" />
                        <input type="text" value={authInput.name} onChange={e => setAuthInput({...authInput, name: e.target.value})} className="w-full outline-none text-slate-900 bg-transparent font-bold" />
                    </div>
                    </div>
                )}

                <div>
                    <label className="block text-xs font-bold text-slate-900 mb-1">{translations.ar.email}</label>
                    <div className="flex items-center bg-white border border-slate-300 rounded-xl p-3 focus-within:ring-2 focus-within:ring-emerald-500">
                        <Mail size={18} className="text-slate-400 ml-2" />
                        <input type="email" value={authInput.email} onChange={e => setAuthInput({...authInput, email: e.target.value})} className="w-full outline-none text-slate-900 bg-transparent font-bold" />
                    </div>
                </div>

                {authMode !== 'forgot' && (
                    <div>
                    <label className="block text-xs font-bold text-slate-900 mb-1">{translations.ar.password}</label>
                    <div className="flex items-center bg-white border border-slate-300 rounded-xl p-3 focus-within:ring-2 focus-within:ring-emerald-500">
                        <Key size={18} className="text-slate-400 ml-2" />
                        <input type="password" value={authInput.password} onChange={e => setAuthInput({...authInput, password: e.target.value})} className="w-full outline-none text-slate-900 bg-transparent font-bold" />
                    </div>
                    {authMode === 'login' && (
                        <button onClick={() => setAuthMode('forgot')} className="text-xs text-slate-500 font-bold mt-2 hover:text-emerald-600">{translations.ar.forgotPass}</button>
                    )}
                    </div>
                )}

                <button onClick={handleAuth} className="w-full bg-slate-900 text-white py-4 rounded-xl font-bold shadow-lg hover:bg-black transition-all flex items-center justify-center gap-2">
                    {authMode === 'login' ? translations.ar.loginBtn : authMode === 'signup' ? translations.ar.signupBtn : 'إرسال الرابط'} <ArrowRight size={18} />
                </button>

                <div className="text-center mt-4">
                    <button 
                        onClick={() => { setAuthMode(authMode === 'login' ? 'signup' : 'login'); setAuthError(''); }} 
                        className="text-sm font-bold text-slate-500 hover:text-slate-800"
                    >
                        {authMode === 'login' ? translations.ar.noAccount : translations.ar.haveAccount}
                    </button>
                </div>
              </>
           </div>
        </div>
      </div>
    );
  }

  // --- Payment Modal ---
  const PaymentModal = () => {
    const [step, setStep] = useState(1);
    const [method, setMethod] = useState<'card' | 'instapay' | 'wallet'>('card');
    const [plan, setPlan] = useState<'monthly' | 'yearly'>('yearly');

    const handleProcess = () => {
        setStep(3);
        setTimeout(() => {
            setStep(4);
            // Mark user as pending verification in DB
            if(user) {
              setUserPending(user.id);
              // Update local user state immediately for UI response
              setUser({...user, paymentStatus: 'pending'});
            }
        }, 3000);
    };

    if (!showPremiumModal) return null;

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/90 backdrop-blur-md">
        <div className="bg-white w-full max-w-md rounded-3xl overflow-hidden shadow-2xl animate-pop">
           <div className="bg-slate-900 p-5 flex justify-between items-center text-white">
              <h3 className="font-bold flex items-center gap-2"><Lock size={18} className="text-emerald-400"/> {t('paymentTitle')}</h3>
              <button onClick={() => setShowPremiumModal(false)}><X size={20}/></button>
           </div>
           
           <div className="p-6">
              {step === 1 && (
                  <div className="space-y-4">
                      <p className="font-bold text-slate-900 mb-2">{t('planSelect')}</p>
                      <div onClick={() => setPlan('yearly')} className={`p-4 border-2 rounded-2xl cursor-pointer flex justify-between items-center ${plan === 'yearly' ? 'border-emerald-500 bg-emerald-50' : 'border-slate-200'}`}>
                          <div><p className="font-bold text-slate-900">{t('yearly')}</p><p className="text-xs text-slate-500">300 EGP / Year</p></div>
                          {plan === 'yearly' && <CheckCircle2 className="text-emerald-500"/>}
                      </div>
                      <div onClick={() => setPlan('monthly')} className={`p-4 border-2 rounded-2xl cursor-pointer flex justify-between items-center ${plan === 'monthly' ? 'border-emerald-500 bg-emerald-50' : 'border-slate-200'}`}>
                          <div><p className="font-bold text-slate-900">{t('monthly')}</p><p className="text-xs text-slate-500">50 EGP / Month</p></div>
                          {plan === 'monthly' && <CheckCircle2 className="text-emerald-500"/>}
                      </div>
                      <button onClick={() => setStep(2)} className="w-full bg-slate-900 text-white py-4 rounded-xl font-bold mt-2">{t('subscribe')}</button>
                  </div>
              )}

              {step === 2 && (
                  <div className="space-y-4">
                      {/* Payment Method Tabs */}
                      <div className="flex bg-slate-100 p-1 rounded-xl">
                          <button onClick={() => setMethod('card')} className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${method === 'card' ? 'bg-white shadow text-slate-900' : 'text-slate-400'}`}>{t('cardNumber')}</button>
                          <button onClick={() => setMethod('instapay')} className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${method === 'instapay' ? 'bg-white shadow text-purple-600' : 'text-slate-400'}`}>{t('instapay')}</button>
                          <button onClick={() => setMethod('wallet')} className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${method === 'wallet' ? 'bg-white shadow text-red-600' : 'text-slate-400'}`}>{t('wallet')}</button>
                      </div>

                      {method === 'card' && (
                          <div className="space-y-3 animate-pop">
                              <input placeholder={t('cardNumber')} className="w-full bg-white border border-slate-300 p-3 rounded-xl font-bold text-slate-900 outline-none focus:border-emerald-500 placeholder:text-slate-400" />
                              <div className="flex gap-3">
                                  <input placeholder={t('expiry')} className="flex-1 bg-white border border-slate-300 p-3 rounded-xl font-bold text-slate-900 outline-none focus:border-emerald-500 placeholder:text-slate-400" />
                                  <input placeholder={t('cvc')} className="flex-1 bg-white border border-slate-300 p-3 rounded-xl font-bold text-slate-900 outline-none focus:border-emerald-500 placeholder:text-slate-400" />
                              </div>
                          </div>
                      )}

                      {(method === 'instapay' || method === 'wallet') && (
                          <div className="space-y-4 animate-pop bg-slate-50 p-4 rounded-xl border border-slate-200">
                               <div className="flex justify-between items-center">
                                   <span className="text-xs font-bold text-slate-500">{t('sendTo')}</span>
                                   <span className="font-mono font-bold text-slate-900 text-lg select-all bg-white px-2 rounded border border-slate-200">01012345678</span>
                               </div>
                               {method === 'instapay' && <div className="flex justify-between items-center"><span className="text-xs font-bold text-purple-500">IPA:</span><span className="font-mono font-bold text-slate-900 text-sm">rihla@instapay</span></div>}
                               <hr className="border-slate-200"/>
                               <div>
                                   <label className="text-xs font-bold text-slate-900 mb-1 block">{method === 'instapay' ? t('instaUser') : t('walletNumber')}</label>
                                   <input className="w-full bg-white border border-slate-300 p-3 rounded-xl font-bold text-slate-900 outline-none" placeholder="01xxxxxxxxx" />
                               </div>
                               <div>
                                   <label className="text-xs font-bold text-slate-900 mb-1 block">{t('transId')}</label>
                                   <input className="w-full bg-white border border-slate-300 p-3 rounded-xl font-bold text-slate-900 outline-none" placeholder="Transaction Reference ID" />
                               </div>
                          </div>
                      )}

                      <button onClick={handleProcess} className="w-full bg-emerald-600 text-white py-4 rounded-xl font-bold shadow-lg hover:bg-emerald-700">{t('subscribe')}</button>
                  </div>
              )}

              {step === 3 && <div className="text-center py-10"><Loader2 size={40} className="text-emerald-500 animate-spin mx-auto mb-4"/><p className="font-bold text-slate-900">{t('processing')}</p></div>}
              {step === 4 && (
                <div className="text-center py-6 animate-pop">
                    <div className="w-20 h-20 bg-amber-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-amber-100">
                      <Clock size={40} className="text-amber-500" />
                    </div>
                    <h3 className="font-bold text-slate-900 text-xl mb-2">{t('paymentSent')}</h3>
                    <p className="text-slate-500 text-sm mb-6 leading-relaxed px-4">{t('paymentInstruction')}</p>
                    
                    <a 
                      href="https://wa.me/201000000000"
                      target="_blank"
                      rel="noreferrer"
                      className="w-full bg-[#25D366] text-white py-3.5 rounded-xl font-bold shadow-lg hover:bg-[#128C7E] flex items-center justify-center gap-2 mb-3"
                    >
                      <MessageCircle size={20} /> {t('contactDev')}
                    </a>
                    
                    <button onClick={() => setShowPremiumModal(false)} className="text-slate-400 font-bold text-sm hover:text-slate-600 p-2">
                      {t('close')}
                    </button>
                </div>
              )}
           </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen pb-24 font-sans bg-slate-50 text-slate-900">
      <PaymentModal />

      {/* --- App Header --- */}
      <header className="bg-slate-900 text-white rounded-b-[2.5rem] shadow-2xl pt-6 pb-8 px-6 relative overflow-hidden">
        <div className="max-w-xl mx-auto relative z-10">
          <div className="flex justify-between items-center mb-6">
             <div className="flex items-center gap-3">
                <div className="bg-emerald-500/20 p-2 rounded-full backdrop-blur"><Compass className="text-emerald-400" size={24}/></div>
                <div>
                    <h1 className="text-xl font-bold">{t('appTitle')}</h1>
                    <p className="text-[10px] text-slate-400">{t('welcome')} {user.name}</p>
                </div>
             </div>
             <div className="flex gap-2">
                {user.isPremium ? (
                   <span className="bg-emerald-500/20 text-emerald-300 px-3 py-1 rounded-full text-xs font-bold border border-emerald-500/30 flex items-center gap-1"><Star size={12} fill="currentColor"/> PRO</span>
                ) : user.paymentStatus === 'pending' ? (
                   <span className="bg-amber-500/20 text-amber-300 px-3 py-1 rounded-full text-xs font-bold border border-amber-500/30 flex items-center gap-1 animate-pulse"><AlertCircle size={12}/> {t('pending')}</span>
                ) : (
                   <button onClick={() => setShowPremiumModal(true)} className="bg-gradient-to-r from-amber-400 to-orange-500 text-white px-3 py-1.5 rounded-full flex items-center gap-1 text-xs font-bold shadow-lg">
                      <Crown size={14} className="fill-white" /> {t('upgrade')}
                   </button>
                )}
             </div>
          </div>

          {/* Memories Banner */}
          <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-2xl p-4 mb-6 flex justify-between items-center shadow-lg relative overflow-hidden">
              <div className="absolute right-0 top-0 h-full w-1/2 bg-white/10 skew-x-12 transform translate-x-4"></div>
              <div className="relative z-10">
                  <p className="text-[10px] text-purple-200 font-bold uppercase tracking-widest mb-1">{t('memories')}</p>
                  <h3 className="font-bold text-white text-lg flex items-center gap-2"><ImageIcon size={18}/> 2024 Recap</h3>
              </div>
              <button className="relative z-10 bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-lg text-xs font-bold transition-all">{t('viewGallery')}</button>
          </div>

          <div className="flex items-center justify-between bg-white/5 border border-white/10 rounded-2xl p-2 mb-6 backdrop-blur-sm">
             <button onClick={() => { const d = new Date(currentDate); d.setMonth(d.getMonth()-1); setCurrentDate(d); }} className="p-2 hover:bg-white/10 rounded-xl transition"><ChevronLeft className="rtl:rotate-180"/></button>
             <div className="text-center">
                <span className="block text-[10px] text-slate-400 uppercase tracking-widest">{currentDate.getFullYear()}</span>
                <span className="block text-lg font-bold">{getMonthName(currentDate.getMonth())}</span>
             </div>
             <button onClick={() => { const d = new Date(currentDate); d.setMonth(d.getMonth()+1); setCurrentDate(d); }} className="p-2 hover:bg-white/10 rounded-xl transition"><ChevronRight className="rtl:rotate-180"/></button>
          </div>

          <div className="bg-white rounded-2xl p-4 text-center shadow-lg transform scale-100 hover:scale-[1.02] transition-transform">
              <span className="text-slate-400 text-xs font-bold uppercase tracking-wider block mb-1">{t('totalSpent')}</span>
              <span className="text-3xl font-extrabold text-slate-900">
                {formatMoney(totalSpent)} <span className="text-sm text-emerald-600">{settings.currency}</span>
              </span>
          </div>
        </div>
      </header>

      {/* --- Main Area --- */}
      <main className="max-w-xl mx-auto px-5 -mt-4 relative z-20 space-y-6">
        
        {/* Navigation Bar (Classic Horizontal Scroll) */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-1.5 flex justify-between overflow-x-auto no-scrollbar">
          {[
            { id: 'friends', icon: Users, l: t('friends') },
            { id: 'expenses', icon: Receipt, l: t('expenses') },
            { id: 'itinerary', icon: CalendarDays, l: t('itinerary') },
            { id: 'checklist', icon: Luggage, l: t('checklist') },
            { id: 'settlement', icon: Wallet, l: t('settlement') },
            { id: 'profile', icon: Settings, l: t('profile') },
          ].map(tab => (
            <button 
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 min-w-[60px] flex flex-col items-center gap-1.5 py-3 rounded-xl text-[10px] font-bold transition-all ${activeTab === tab.id ? 'bg-slate-900 text-white shadow-md' : 'text-slate-400 hover:bg-slate-50 hover:text-slate-600'}`}
            >
              <tab.icon size={20} strokeWidth={activeTab === tab.id ? 2.5 : 2} />
              {tab.l}
            </button>
          ))}
        </div>

        {/* --- FRIENDS TAB (Default) --- */}
        {activeTab === 'friends' && (
          <div className="animate-pop bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
             <div className="flex gap-3 mb-4">
                <input value={inputState.friendName} onChange={(e) => setInputState({...inputState, friendName: e.target.value})} placeholder={t('addFriend')} className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 outline-none focus:border-slate-900 font-bold text-slate-900" />
                <button onClick={() => {
                   if (!settings.isPremium && friends.length >= 3) { setShowPremiumModal(true); return; }
                   if (inputState.friendName.trim()) {
                     setFriends([...friends, { id: crypto.randomUUID(), name: inputState.friendName }]);
                     setInputState({...inputState, friendName: ''});
                   }
                }} className="bg-emerald-500 text-white p-3.5 rounded-xl shadow-lg hover:bg-emerald-600"><Plus strokeWidth={3} /></button>
             </div>
             
             {friends.length === 0 && (
                 <button onClick={handleSoloTrip} className="w-full py-3 rounded-xl border-2 border-dashed border-slate-300 text-slate-400 font-bold hover:border-emerald-500 hover:text-emerald-600 transition-colors mb-4 flex items-center justify-center gap-2">
                     <UserIcon size={18}/> {t('soloTrip')}
                 </button>
             )}

             <div className="space-y-3">
                {friends.map(f => (
                  <div key={f.id} className="flex justify-between items-center p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center font-bold text-slate-900 shadow-sm border border-slate-200">{f.name.charAt(0)}</div>
                        <span className="font-bold text-slate-900">{f.name}</span>
                    </div>
                    <button onClick={() => setFriends(friends.filter(x => x.id !== f.id))}><Trash2 size={18} className="text-slate-300 hover:text-red-500 transition-colors"/></button>
                  </div>
                ))}
             </div>
          </div>
        )}

        {/* --- EXPENSES TAB (Fixed UI) --- */}
        {activeTab === 'expenses' && (
          <div className="animate-pop space-y-4">
             <div className="bg-slate-900 p-1 rounded-2xl shadow-lg">
                <div className="bg-white rounded-xl flex items-center p-1.5 gap-2">
                   <div className="p-2 bg-slate-100 rounded-lg"><Sparkles className="text-purple-600" size={18}/></div>
                   <input value={inputState.aiInput} onChange={(e) => setInputState({...inputState, aiInput: e.target.value})} placeholder={t('aiPlaceholder')} className="flex-1 outline-none text-sm font-bold text-slate-900 placeholder:text-slate-400 bg-transparent" />
                   <button onClick={handleAiParse} disabled={loading.ai} className="bg-purple-600 text-white px-3 py-2 rounded-lg text-xs font-bold whitespace-nowrap">{loading.ai ? '...' : t('aiBtn')}</button>
                </div>
             </div>

             <div className="bg-white p-5 rounded-3xl shadow-sm border border-slate-200 space-y-3">
                <input value={inputState.desc} onChange={(e) => setInputState({...inputState, desc: e.target.value})} placeholder={t('descPlaceholder')} className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-sm font-bold text-slate-900 outline-none focus:border-slate-900 placeholder:text-slate-400 transition-colors" />
                <div className="flex gap-3">
                   <div className="relative flex-1">
                      {/* FIXED: Dynamic padding and positioning for Currency Symbol */}
                      <input 
                         type="number" 
                         value={inputState.amount} 
                         onChange={(e) => setInputState({...inputState, amount: e.target.value})} 
                         placeholder="0.00" 
                         className={`w-full bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-sm font-bold text-slate-900 outline-none focus:border-slate-900 ${settings.language === 'ar' ? 'pl-12' : 'pr-12'}`} 
                      />
                      <span className={`absolute top-3.5 text-xs text-slate-400 font-bold pointer-events-none ${settings.language === 'ar' ? 'left-3' : 'right-3'}`}>
                         {settings.currency}
                      </span>
                   </div>
                   <select value={inputState.payerId} onChange={(e) => setInputState({...inputState, payerId: e.target.value})} className="flex-1 bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-sm font-bold text-slate-900 outline-none focus:border-slate-900">
                      <option value="">{t('addFriend')}</option>
                      {friends.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
                   </select>
                </div>
                <button onClick={handleAddExpense} className="w-full bg-slate-900 hover:bg-black text-white py-3.5 rounded-xl font-bold shadow-lg transition-all">{t('save')}</button>
             </div>

             <div className="bg-white rounded-3xl p-4 shadow-sm min-h-[200px] border border-slate-200">
                {monthlyExpenses.length === 0 ? <div className="text-center text-slate-400 py-10 font-bold opacity-50">{t('emptyExpenses')}</div> : (
                   monthlyExpenses.map(e => (
                      <div key={e.id} className="flex justify-between items-center gap-4 py-3.5 border-b border-slate-50 last:border-0 hover:bg-slate-50 transition-colors px-2 rounded-lg">
                         <div className="flex-1 min-w-0">
                            <p className="font-bold text-slate-900 text-sm truncate">{e.description}</p>
                            <p className="text-[10px] text-slate-500 font-bold truncate">{friends.find(f => f.id === e.payerId)?.name}</p>
                         </div>
                         <div className="text-right whitespace-nowrap shrink-0">
                            <p className="font-bold text-slate-900">{formatMoney(e.amount)}</p>
                            <p className="text-[10px] text-slate-400 font-bold">{settings.currency}</p>
                         </div>
                      </div>
                   ))
                )}
             </div>
          </div>
        )}
        
        {/* --- ITINERARY TAB --- */}
        {activeTab === 'itinerary' && (
           <div className="animate-pop space-y-4">
              <div className="bg-white p-3 rounded-2xl shadow-sm border border-slate-200 flex gap-2 items-center">
                  <div className="p-2 bg-blue-50 rounded-lg"><Sparkles className="text-blue-600" size={18}/></div>
                  <input value={inputState.aiItinInput} onChange={(e) => setInputState({...inputState, aiItinInput: e.target.value})} placeholder="جدول لدهب، باريس..." className="flex-1 bg-transparent text-sm font-bold text-slate-900 outline-none placeholder:text-slate-400" />
                  <button onClick={handleAiItinerary} disabled={loading.aiItin} className="text-xs bg-blue-100 text-blue-800 px-3 py-2 rounded-lg font-bold hover:bg-blue-200">{loading.aiItin ? '...' : 'اقتراح'}</button>
              </div>

              <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
                 <div className="flex flex-col gap-3 mb-6">
                    <div className="flex gap-3">
                        <div className="flex-1">
                            <label className="text-[10px] font-bold text-slate-400 mb-1 block">{t('itinTime')}</label>
                            <input type="time" value={inputState.itinTime} onChange={e => setInputState({...inputState, itinTime: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 outline-none font-bold text-slate-900"/>
                        </div>
                        <div className="flex-[2]">
                            <label className="text-[10px] font-bold text-slate-400 mb-1 block">{t('itinActivity')}</label>
                            <input value={inputState.itinActivity} onChange={e => setInputState({...inputState, itinActivity: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 outline-none font-bold text-slate-900" placeholder="زيارة الأهرامات..."/>
                        </div>
                    </div>
                    <button onClick={() => {
                       if(!inputState.itinActivity || !inputState.itinTime) return;
                       setItinerary([...itinerary, {id: crypto.randomUUID(), time: inputState.itinTime, activity: inputState.itinActivity, date: currentMonthKey}]);
                       setInputState({...inputState, itinActivity: '', itinTime: ''});
                    }} className="bg-blue-600 text-white p-3 rounded-xl font-bold shadow-lg hover:bg-blue-700">{t('save')}</button>
                 </div>
                 
                 <div className="space-y-6 relative pl-4 border-l-2 border-slate-100 ltr:border-l-2 ltr:pl-4 rtl:border-r-2 rtl:pr-4 rtl:border-l-0 rtl:pl-0">
                    {monthlyItinerary.length === 0 && <p className="text-center text-slate-400 text-sm font-bold py-4 opacity-50">{t('emptyItin')}</p>}
                    {monthlyItinerary.sort((a,b) => a.time.localeCompare(b.time)).map(i => (
                       <div key={i.id} className="relative group">
                          <div className="absolute top-1.5 -left-[21px] w-3 h-3 bg-blue-500 rounded-full ring-4 ring-white ltr:-left-[21px] rtl:-right-[21px] group-hover:scale-110 transition-transform"></div>
                          <span className="text-xs font-bold text-blue-600 block mb-1 bg-blue-50 w-fit px-2 py-0.5 rounded-md">{i.time}</span>
                          <p className="font-bold text-slate-900 text-lg">{i.activity}</p>
                          <div className="absolute top-0 right-0 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button onClick={() => setItinerary(itinerary.filter(x => x.id !== i.id))} className="text-slate-300 hover:text-red-500"><Trash2 size={16}/></button>
                          </div>
                       </div>
                    ))}
                 </div>
              </div>
           </div>
        )}

        {/* --- SETTLEMENT TAB --- */}
        {activeTab === 'settlement' && (
           <div className="animate-pop bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
              <h3 className="font-bold text-slate-900 mb-6 text-lg">{t('settlements')}</h3>
              <SettlementPlan settlements={settlements} />
           </div>
        )}

        {/* --- CHECKLIST TAB --- */}
        {activeTab === 'checklist' && (
           <div className="animate-pop space-y-4">
              
              {/* Progress Bar Component */}
              <div className="bg-white p-5 rounded-3xl shadow-sm border border-slate-200 relative overflow-hidden">
                <div className="flex justify-between items-end mb-3 relative z-10">
                    <div>
                        <span className="font-bold text-slate-900 block">{t('progress')}</span>
                        <span className="text-xs text-slate-400 font-bold">{t('itemsCompleted')}: {checklistCompleted}/{checklistTotal}</span>
                    </div>
                    <span className="font-black text-2xl text-emerald-600">{checklistProgress}%</span>
                </div>
                <div className="h-4 w-full bg-slate-100 rounded-full overflow-hidden relative z-10">
                    <div 
                        className={`h-full transition-all duration-700 ease-out rounded-full ${checklistProgress === 100 ? 'bg-gradient-to-r from-emerald-400 to-teal-500' : 'bg-emerald-500'}`} 
                        style={{ width: `${checklistProgress}%` }}
                    ></div>
                </div>
                {checklistProgress === 100 && checklistTotal > 0 && (
                     <div className="mt-3 bg-emerald-50 text-emerald-700 p-2 rounded-xl text-center text-xs font-bold animate-pop flex items-center justify-center gap-2">
                         <CheckCircle2 size={16}/> {t('allReady')}
                     </div>
                )}
              </div>

              <div className="bg-white p-3 rounded-2xl shadow-sm border border-slate-200 flex gap-2 items-center">
                  <div className="p-2 bg-emerald-50 rounded-lg"><Sparkles className="text-emerald-500" size={18}/></div>
                  <input value={inputState.aiCheckInput} onChange={(e) => setInputState({...inputState, aiCheckInput: e.target.value})} placeholder="ملابس بحر، تخييم..." className="flex-1 bg-transparent text-sm font-bold text-slate-900 outline-none placeholder:text-slate-400" />
                  <button onClick={handleAiChecklist} disabled={loading.aiList} className="text-xs bg-emerald-100 text-emerald-800 px-3 py-2 rounded-lg font-bold hover:bg-emerald-200">{loading.aiList ? '...' : 'اقتراح'}</button>
              </div>
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
                 <div className="flex gap-2 mb-4">
                    <input value={inputState.checkItem} onChange={(e) => setInputState({...inputState, checkItem: e.target.value})} className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none font-bold text-slate-900" placeholder={t('checklist')} />
                    <button onClick={() => {
                       if(!inputState.checkItem) return;
                       setChecklist([...checklist, {id: crypto.randomUUID(), text: inputState.checkItem, isCompleted: false, date: currentMonthKey}]);
                       setInputState({...inputState, checkItem: ''});
                    }} className="bg-slate-900 text-white px-4 rounded-xl"><Plus/></button>
                 </div>
                 <div className="space-y-2">
                    {monthlyChecklist.map(i => (
                        <div key={i.id} onClick={() => setChecklist(checklist.map(c => c.id === i.id ? {...c, isCompleted: !c.isCompleted} : c))} className={`flex items-center gap-3 p-3.5 rounded-xl cursor-pointer border transition-all ${i.isCompleted ? 'bg-slate-50 border-transparent opacity-60' : 'bg-white border-slate-100 hover:border-emerald-200'}`}>
                           <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${i.isCompleted ? 'bg-emerald-500 border-emerald-500' : 'border-slate-300'}`}>{i.isCompleted && <Check size={14} className="text-white" strokeWidth={3}/>}</div>
                           <span className={`font-bold ${i.isCompleted ? 'line-through text-slate-400' : 'text-slate-900'}`}>{i.text}</span>
                           <button onClick={(e) => { e.stopPropagation(); setChecklist(checklist.filter(c => c.id !== i.id)); }} className="mr-auto text-slate-300 hover:text-red-500 p-1"><Trash2 size={16}/></button>
                        </div>
                    ))}
                 </div>
              </div>
           </div>
        )}

        {/* --- PROFILE / SETTINGS TAB (Includes Backup) --- */}
        {activeTab === 'profile' && (
          <div className="animate-pop space-y-4">
             <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
                <div className="flex items-center gap-4 mb-6 pb-6 border-b border-slate-100">
                    <div className="w-16 h-16 bg-slate-900 text-white rounded-full flex items-center justify-center text-2xl font-bold">{user.name.charAt(0)}</div>
                    <div>
                        <h3 className="font-bold text-slate-900 text-lg">{user.name}</h3>
                        <p className="text-slate-400 text-xs font-bold">{user.email}</p>
                    </div>
                </div>

                <div className="space-y-4">
                    <div className="flex justify-between items-center bg-slate-50 p-4 rounded-2xl border border-slate-100">
                        <span className="font-bold text-slate-700 text-sm">{t('language')}</span>
                        <div className="flex gap-2">
                            {['ar', 'en'].map(l => (
                              <button key={l} onClick={() => setSettings({...settings, language: l as any})} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${settings.language === l ? 'bg-slate-900 text-white' : 'text-slate-400 bg-white border border-slate-200'}`}>{l === 'ar' ? 'عربي' : 'EN'}</button>
                            ))}
                        </div>
                    </div>

                    {/* BACKUP SECTION */}
                    <div className="grid grid-cols-2 gap-3">
                        <button onClick={handleBackup} className="p-4 bg-blue-50 hover:bg-blue-100 rounded-2xl flex flex-col items-center justify-center gap-2 text-blue-700 border border-blue-100 transition-colors">
                            <Download size={24}/>
                            <span className="text-xs font-bold">{t('backup')}</span>
                        </button>
                        <label className="p-4 bg-emerald-50 hover:bg-emerald-100 rounded-2xl flex flex-col items-center justify-center gap-2 text-emerald-700 border border-emerald-100 transition-colors cursor-pointer relative">
                            <Upload size={24}/>
                            <span className="text-xs font-bold">{t('restore')}</span>
                            <input type="file" accept=".json" onChange={handleRestore} className="absolute inset-0 opacity-0 cursor-pointer"/>
                        </label>
                    </div>
                    
                    <button onClick={() => {
                        const payload = btoa(JSON.stringify({ friends, expenses }));
                        navigator.clipboard.writeText(`${window.location.origin}?sync=${payload}`);
                        alert('Link Copied');
                    }} className="w-full p-4 bg-purple-50 hover:bg-purple-100 rounded-2xl flex items-center justify-between text-purple-700 font-bold transition-colors border border-purple-100">
                       <div className="flex items-center gap-3"><Share2 size={20}/> {t('share')}</div>
                    </button>

                    <button onClick={handleLogout} className="w-full p-4 bg-red-50 hover:bg-red-100 rounded-2xl flex items-center justify-between text-red-600 font-bold transition-colors border border-red-100 mt-4">
                       <div className="flex items-center gap-3"><LogOut size={20}/> {t('logout')}</div>
                    </button>
                </div>
             </div>
          </div>
        )}

      </main>
    </div>
  );
}