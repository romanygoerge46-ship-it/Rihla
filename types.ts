export interface Friend {
  id: string;
  name: string;
}

export interface Expense {
  id: string;
  description: string;
  amount: number;
  payerId: string;
  date: string;
  // In a complex app, we'd have split details. 
  // For this MVP, we assume equal split among all current friends.
  splitWithIds?: string[]; 
}

export interface Settlement {
  from: string; // Payer Name
  to: string;   // Receiver Name
  amount: number;
}

export interface AIExpenseParseResult {
  description: string;
  amount: number;
  payerName: string; // The AI tries to match this to existing friends or returns a new name
}

export interface ChecklistItem {
  id: string;
  text: string;
  isCompleted: boolean;
  category?: 'essentials' | 'clothes' | 'gadgets' | 'other';
}

export interface ItineraryItem {
  id: string;
  time: string; // e.g. "09:00 AM" or "الصباح"
  activity: string;
  location?: string;
  type?: 'food' | 'activity' | 'rest' | 'transport';
}
