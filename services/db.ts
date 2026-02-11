import { User, Friend, Expense, ChecklistItem, ItineraryItem, AppSettings, EmailConfig } from '../types';

// Keys
const USERS_KEY = 'rihla_users_db';
const SESSION_KEY = 'rihla_session_user';
const EMAIL_CONFIG_KEY = 'rihla_email_config';

// --- Auth Helpers ---

export const getCurrentUser = (): User | null => {
  try {
    const stored = localStorage.getItem(SESSION_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch (e) {
    return null;
  }
};

export const logoutUser = () => {
  localStorage.removeItem(SESSION_KEY);
};

// --- Migration Helper ---
const migrateUsers = (users: User[]): User[] => {
    return users.map(u => ({
        ...u,
        isAdmin: u.isAdmin || false,
        isPremium: u.isPremium || false,
        paymentStatus: u.paymentStatus || (u.isPremium ? 'premium' : 'none'),
        isVerified: true // All users are now verified by default
    }));
};

// --- AUTH FUNCTIONS (SIMPLIFIED) ---

export const registerUser = (name: string, email: string, pass: string): { user?: User, error?: string } => {
  let users: User[] = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
  users = migrateUsers(users); 
  
  if (users.find(u => u.email === email)) {
    return { error: 'البريد الإلكتروني مسجل بالفعل' };
  }

  const newUser: User = {
    id: crypto.randomUUID(),
    name,
    email,
    password: pass, 
    joinedAt: new Date().toISOString(),
    isPremium: false,
    paymentStatus: 'none',
    isVerified: true, // Auto verified
  };

  users.push(newUser);
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  
  // Auto Login
  localStorage.setItem(SESSION_KEY, JSON.stringify(newUser));
  
  return { user: newUser };
};

export const loginUser = (email: string, pass: string): User | { error: string } => {
  let users: User[] = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
  users = migrateUsers(users); 
  
  // --- Admin Account (R / 0000) ---
  if (email === 'R' && pass === '0000') {
    let adminUser = users.find(u => u.email === 'R');
    
    if (!adminUser) {
        const newAdmin: User = {
            id: 'admin-master-id',
            name: 'المطور (R)',
            email: 'R',
            password: '0000',
            joinedAt: new Date().toISOString(),
            isAdmin: true,
            isPremium: true,
            paymentStatus: 'premium',
            isVerified: true
        };
        users.push(newAdmin);
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
        localStorage.setItem(SESSION_KEY, JSON.stringify(newAdmin));
        return newAdmin;
    } else {
        localStorage.setItem(SESSION_KEY, JSON.stringify(adminUser));
        return adminUser;
    }
  }
  // -------------------------------------------------------------

  const user = users.find(u => u.email === email && u.password === pass);
  
  if (!user) return { error: 'بيانات الدخول غير صحيحة' };
  
  // Login success
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  return user;
};

// --- Data Helpers (Per User) ---

const getDataKey = (userId: string, type: string) => `rihla_data_${userId}_${type}`;

export const saveUserData = (userId: string, type: 'friends' | 'expenses' | 'checklist' | 'itinerary' | 'settings', data: any) => {
  localStorage.setItem(getDataKey(userId, type), JSON.stringify(data));
};

export const loadUserData = <T>(userId: string, type: 'friends' | 'expenses' | 'checklist' | 'itinerary' | 'settings', fallback: T): T => {
  try {
    const stored = localStorage.getItem(getDataKey(userId, type));
    return stored ? JSON.parse(stored) : fallback;
  } catch (e) {
    return fallback;
  }
};

// --- EMAIL CONFIG HELPERS ---

export const saveEmailConfig = (config: EmailConfig) => {
    localStorage.setItem(EMAIL_CONFIG_KEY, JSON.stringify(config));
};

export const loadEmailConfig = (): EmailConfig | null => {
    try {
        const stored = localStorage.getItem(EMAIL_CONFIG_KEY);
        return stored ? JSON.parse(stored) : null;
    } catch (e) {
        return null;
    }
};

// --- ADMIN & STATUS FUNCTIONS ---

export const getAllUsers = (): User[] => {
    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    return migrateUsers(users);
};

export const setUserPending = (userId: string) => {
    const users: User[] = getAllUsers();
    const updatedUsers = users.map(u => u.id === userId ? { ...u, paymentStatus: 'pending' } : u);
    localStorage.setItem(USERS_KEY, JSON.stringify(updatedUsers));
    
    // Update session if it matches
    const session = getCurrentUser();
    if(session && session.id === userId) {
        localStorage.setItem(SESSION_KEY, JSON.stringify({ ...session, paymentStatus: 'pending' }));
    }
};

export const toggleUserPremium = (targetUserId: string, status: boolean) => {
    // 1. Update in Main User List (For Admin View)
    const users: User[] = getAllUsers();
    const updatedUsers = users.map(u => u.id === targetUserId ? { 
        ...u, 
        isPremium: status,
        paymentStatus: status ? 'premium' : 'none'
    } : u);
    localStorage.setItem(USERS_KEY, JSON.stringify(updatedUsers));

    // 2. Update in User's Settings (For the User's App)
    const userSettings = loadUserData<AppSettings>(targetUserId, 'settings', { 
        language: 'ar', currency: 'EGP', exchangeRate: 1, tripDate: null, isPremium: false 
    });
    userSettings.isPremium = status;
    saveUserData(targetUserId, 'settings', userSettings);
};

// --- BACKUP SYSTEM ---

export const exportFullBackup = (userId: string) => {
  const backup = {
    version: 1,
    date: new Date().toISOString(),
    settings: loadUserData(userId, 'settings', {}),
    friends: loadUserData(userId, 'friends', []),
    expenses: loadUserData(userId, 'expenses', []),
    checklist: loadUserData(userId, 'checklist', []),
    itinerary: loadUserData(userId, 'itinerary', [])
  };
  
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `rihla_backup_${new Date().toISOString().slice(0,10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

export const importFullBackup = async (userId: string, file: File): Promise<boolean> => {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target?.result as string);
        if (json.version && json.settings) {
          saveUserData(userId, 'settings', json.settings);
          saveUserData(userId, 'friends', json.friends || []);
          saveUserData(userId, 'expenses', json.expenses || []);
          saveUserData(userId, 'checklist', json.checklist || []);
          saveUserData(userId, 'itinerary', json.itinerary || []);
          resolve(true);
        } else {
          resolve(false);
        }
      } catch (err) {
        resolve(false);
      }
    };
    reader.readAsText(file);
  });
};