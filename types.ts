export type Language = 'ar' | 'en';
export type CurrencyCode = 'EGP' | 'USD' | 'SAR' | 'EUR';

export interface User {
  id: string;
  email: string;
  name: string;
  password?: string; // Stored locally for simulation
  joinedAt: string;
  isAdmin?: boolean; 
  isPremium?: boolean; 
  paymentStatus?: 'none' | 'pending' | 'premium'; 
  isVerified?: boolean; // New: Checks if email is verified
  otp?: string; // New: Temporary OTP code
}

export interface AppSettings {
  language: Language;
  currency: CurrencyCode;
  exchangeRate: number; 
  tripDate: string | null;
  isPremium: boolean;
  premiumPlan?: 'monthly' | 'yearly';
}

export interface EmailConfig {
  serviceId: string;
  templateId: string;
  publicKey: string;
}

export interface Friend {
  id: string;
  name: string;
}

export interface Expense {
  id: string;
  description: string;
  amount: number; 
  payerId: string;
  date: string; // ISO String
  splitWithIds?: string[]; 
}

export interface Settlement {
  from: string; 
  to: string;   
  amount: number;
}

export interface ChecklistItem {
  id: string;
  text: string;
  isCompleted: boolean;
  date?: string; 
}

export interface ItineraryItem {
  id: string;
  time: string; 
  activity: string;
  location?: string;
  date?: string; 
}