import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type UserRole = 'customer' | 'manufacturer';

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  user_role: UserRole;
  company_name: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Design {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  file_url: string;
  file_type: string | null;
  file_size: number | null;
  category: string | null;
  material_preference: string | null;
  quantity: number;
  deadline: string | null;
  budget_range: string | null;
  status: 'open' | 'quoted' | 'in-progress' | 'completed' | 'cancelled';
  view_count: number;
  created_at: string;
  updated_at: string;
  profiles?: Profile;
}

export interface Quote {
  id: string;
  design_id: string;
  manufacturer_id: string;
  price: number;
  currency: string;
  delivery_days: number;
  message: string | null;
  feasibility: 'feasible' | 'challenging' | 'not-feasible' | null;
  status: 'pending' | 'accepted' | 'rejected';
  created_at: string;
  updated_at: string;
  profiles?: Profile;
  designs?: Design;
}

export interface Notification {
  id: string;
  user_id: string;
  type: string;
  title: string;
  message: string;
  related_id: string | null;
  read: boolean;
  created_at: string;
}
