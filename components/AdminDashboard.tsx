import React, { useState, useEffect } from 'react';
import { User, EmailConfig } from '../types';
import { getAllUsers, toggleUserPremium, logoutUser, saveEmailConfig, loadEmailConfig } from '../services/db';
import { 
  Users, Search, ShieldCheck, ShieldAlert, LogOut, 
  TrendingUp, DollarSign, Calendar, Crown, AlertCircle, Mail, Save
} from 'lucide-react';

interface AdminDashboardProps {
  adminUser: User;
  onLogout: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ adminUser, onLogout }) => {
  const [users, setUsers] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Email Config State
  const [emailConfig, setEmailConfig] = useState<EmailConfig>({ serviceId: '', templateId: '', publicKey: '' });

  useEffect(() => {
    loadUsers();
    const savedConfig = loadEmailConfig();
    if (savedConfig) setEmailConfig(savedConfig);
  }, []);

  const loadUsers = () => {
    setUsers(getAllUsers().filter(u => u.id !== adminUser.id)); // Don't show admin in list
  };

  const handleTogglePremium = (userId: string, currentStatus: boolean | undefined) => {
    const newStatus = !currentStatus;
    toggleUserPremium(userId, newStatus);
    loadUsers(); // Refresh list
    alert(newStatus ? 'تم تفعيل الاشتراك بنجاح ✅' : 'تم إلغاء الاشتراك ❌');
  };

  const handleSaveEmailConfig = () => {
      saveEmailConfig(emailConfig);
      alert('تم حفظ إعدادات الإيميل بنجاح ✅');
  };

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const premiumCount = users.filter(u => u.isPremium).length;
  const pendingCount = users.filter(u => u.paymentStatus === 'pending').length;
  // Simulated revenue calculation (e.g. 300 EGP per premium user)
  const revenue = premiumCount * 300; 

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans" dir="rtl">
      {/* Sidebar / Header */}
      <header className="bg-slate-800 border-b border-slate-700 p-6 flex justify-between items-center sticky top-0 z-50">
        <div className="flex items-center gap-3">
           <div className="bg-emerald-500 p-2 rounded-lg">
             <ShieldCheck className="text-white" size={24}/>
           </div>
           <div>
             <h1 className="font-bold text-xl">لوحة التحكم</h1>
             <p className="text-xs text-slate-400">إدارة تطبيق رحلة</p>
           </div>
        </div>
        <div className="flex items-center gap-4">
            <div className="text-left hidden sm:block">
                <p className="font-bold text-sm">{adminUser.name}</p>
                <p className="text-[10px] text-emerald-400 font-mono">ADMINISTRATOR</p>
            </div>
            <button onClick={onLogout} className="bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white p-2 rounded-lg transition-all">
                <LogOut size={20}/>
            </button>
        </div>
      </header>

      <main className="p-6 max-w-7xl mx-auto space-y-8">
        
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 shadow-lg">
                <div className="flex justify-between items-start mb-4">
                    <div className="p-3 bg-blue-500/20 rounded-xl"><Users className="text-blue-400"/></div>
                    <span className="text-xs font-bold text-slate-500">إجمالي المستخدمين</span>
                </div>
                <h3 className="text-3xl font-bold text-white">{users.length}</h3>
            </div>
            <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 shadow-lg">
                <div className="flex justify-between items-start mb-4">
                    <div className="p-3 bg-emerald-500/20 rounded-xl"><Crown className="text-emerald-400"/></div>
                    <span className="text-xs font-bold text-slate-500">مشتركين PRO</span>
                </div>
                <h3 className="text-3xl font-bold text-white">{premiumCount}</h3>
            </div>
            <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 shadow-lg">
                <div className="flex justify-between items-start mb-4">
                    <div className="p-3 bg-amber-500/20 rounded-xl"><AlertCircle className="text-amber-400"/></div>
                    <span className="text-xs font-bold text-slate-500">طلبات معلقة</span>
                </div>
                <h3 className="text-3xl font-bold text-white">{pendingCount}</h3>
            </div>
            <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 shadow-lg">
                <div className="flex justify-between items-start mb-4">
                    <div className="p-3 bg-purple-500/20 rounded-xl"><DollarSign className="text-purple-400"/></div>
                    <span className="text-xs font-bold text-slate-500">الإيرادات المقدرة</span>
                </div>
                <h3 className="text-3xl font-bold text-white">{revenue.toLocaleString()} <span className="text-lg text-slate-500">ج.م</span></h3>
            </div>
        </div>

        {/* Email Settings Section */}
        <div className="bg-slate-800 rounded-2xl border border-slate-700 shadow-lg overflow-hidden p-6">
            <div className="flex items-center gap-3 mb-4 pb-4 border-b border-slate-700">
                <div className="p-2 bg-orange-500/20 rounded-lg"><Mail className="text-orange-400" size={20}/></div>
                <div>
                    <h2 className="font-bold text-lg text-white">إعدادات سيرفر الإيميل (EmailJS)</h2>
                    <p className="text-xs text-slate-400">لإرسال كود التحقق الحقيقي، قم بإنشاء حساب على <a href="https://www.emailjs.com/" target="_blank" className="text-blue-400 underline">EmailJS.com</a> واملأ البيانات.</p>
                </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div>
                    <label className="block text-xs font-bold text-slate-400 mb-1">Service ID</label>
                    <input value={emailConfig.serviceId} onChange={e => setEmailConfig({...emailConfig, serviceId: e.target.value})} className="w-full bg-slate-900 border border-slate-600 rounded-lg p-2.5 text-sm text-white" placeholder="service_xxxx" />
                </div>
                <div>
                    <label className="block text-xs font-bold text-slate-400 mb-1">Template ID</label>
                    <input value={emailConfig.templateId} onChange={e => setEmailConfig({...emailConfig, templateId: e.target.value})} className="w-full bg-slate-900 border border-slate-600 rounded-lg p-2.5 text-sm text-white" placeholder="template_xxxx" />
                </div>
                <div>
                    <label className="block text-xs font-bold text-slate-400 mb-1">Public Key</label>
                    <input value={emailConfig.publicKey} onChange={e => setEmailConfig({...emailConfig, publicKey: e.target.value})} className="w-full bg-slate-900 border border-slate-600 rounded-lg p-2.5 text-sm text-white" placeholder="Run from Account > API Keys" />
                </div>
            </div>
            <button onClick={handleSaveEmailConfig} className="bg-orange-600 text-white px-4 py-2 rounded-lg font-bold text-sm flex items-center gap-2 hover:bg-orange-700">
                <Save size={16}/> حفظ الإعدادات
            </button>
        </div>

        {/* User Management */}
        <div className="bg-slate-800 rounded-2xl border border-slate-700 shadow-lg overflow-hidden">
            <div className="p-6 border-b border-slate-700 flex flex-col sm:flex-row justify-between items-center gap-4">
                <h2 className="font-bold text-lg flex items-center gap-2"><Users size={20}/> المشتركين</h2>
                <div className="relative w-full sm:w-72">
                    <Search className="absolute right-3 top-3 text-slate-400" size={18}/>
                    <input 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="بحث بالاسم أو الإيميل..." 
                        className="w-full bg-slate-900 border border-slate-600 rounded-xl py-2.5 pr-10 pl-4 text-sm text-white focus:border-emerald-500 outline-none"
                    />
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-sm text-right">
                    <thead className="bg-slate-900/50 text-slate-400 font-bold uppercase text-xs">
                        <tr>
                            <th className="px-6 py-4">المستخدم</th>
                            <th className="px-6 py-4">تاريخ الانضمام</th>
                            <th className="px-6 py-4">الحالة</th>
                            <th className="px-6 py-4">الإجراء</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-700">
                        {filteredUsers.length === 0 ? (
                            <tr><td colSpan={4} className="text-center py-8 text-slate-500">لا يوجد نتائج</td></tr>
                        ) : (
                            filteredUsers.map(u => (
                                <tr key={u.id} className="hover:bg-slate-700/50 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center font-bold text-white border border-slate-600">
                                                {u.name.charAt(0)}
                                            </div>
                                            <div>
                                                <div className="font-bold text-white">{u.name}</div>
                                                <div className="text-slate-400 text-xs">{u.email}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 font-mono text-slate-400">
                                        {new Date(u.joinedAt).toLocaleDateString('ar-EG')}
                                    </td>
                                    <td className="px-6 py-4">
                                        {u.isPremium ? (
                                            <span className="bg-emerald-500/20 text-emerald-400 px-3 py-1 rounded-full text-xs font-bold border border-emerald-500/30 flex w-fit items-center gap-1">
                                                <Crown size={12}/> PRO Active
                                            </span>
                                        ) : u.paymentStatus === 'pending' ? (
                                            <span className="bg-amber-500/20 text-amber-400 px-3 py-1 rounded-full text-xs font-bold border border-amber-500/30 flex w-fit items-center gap-1 animate-pulse">
                                                <AlertCircle size={12}/> Verification Pending
                                            </span>
                                        ) : (
                                            <span className="bg-slate-700 text-slate-400 px-3 py-1 rounded-full text-xs font-bold border border-slate-600 flex w-fit items-center gap-1">
                                                FREE Plan
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4">
                                        <button 
                                            onClick={() => handleTogglePremium(u.id, u.isPremium)}
                                            className={`px-4 py-2 rounded-lg font-bold text-xs transition-all shadow-lg ${
                                                u.isPremium 
                                                ? 'bg-slate-700 text-slate-300 hover:bg-red-500/20 hover:text-red-400 hover:border-red-500/50 border border-transparent' 
                                                : u.paymentStatus === 'pending'
                                                    ? 'bg-amber-500 text-white hover:bg-amber-600 animate-pulse'
                                                    : 'bg-emerald-600 text-white hover:bg-emerald-500 hover:scale-105'
                                            }`}
                                        >
                                            {u.isPremium ? 'إلغاء التفعيل' : u.paymentStatus === 'pending' ? 'تأكيد الدفع 🔔' : 'تفعيل الاشتراك ✅'}
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
      </main>
    </div>
  );
};