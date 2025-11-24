/*
  # Full Database Setup Script
  
  This script combines:
  1. The complete database schema (tables, policies, indexes).
  2. The auth trigger setup for automatic profile creation.
  
  Run this entire script in your Supabase SQL Editor to initialize the project.
*/

/* ==========================================
   PART 1: Database Schema
   ========================================== */

/*
  # 3D Design Marketplace Database Schema
  ... (Schema details omitted for brevity)
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  full_name text,
  user_role text NOT NULL CHECK (user_role IN ('customer', 'manufacturer')),
  company_name text,
  avatar_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Profiles are viewable by everyone"
  ON profiles FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Create designs table
CREATE TABLE IF NOT EXISTS designs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  file_url text NOT NULL,
  file_type text,
  file_size bigint,
  category text,
  material_preference text,
  quantity integer DEFAULT 1,
  deadline date,
  budget_range text,
  status text DEFAULT 'open' CHECK (status IN ('open', 'quoted', 'in-progress', 'completed', 'cancelled')),
  view_count integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE designs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Designs are viewable by everyone"
  ON designs FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can create own designs"
  ON designs FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own designs"
  ON designs FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own designs"
  ON designs FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create quotes table
CREATE TABLE IF NOT EXISTS quotes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  design_id uuid NOT NULL REFERENCES designs(id) ON DELETE CASCADE,
  manufacturer_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  price decimal(10,2) NOT NULL,
  currency text DEFAULT 'USD',
  delivery_days integer NOT NULL,
  message text,
  feasibility text CHECK (feasibility IN ('feasible', 'challenging', 'not-feasible')),
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE quotes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Design owners can view quotes"
  ON quotes FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM designs
      WHERE designs.id = quotes.design_id
      AND designs.user_id = auth.uid()
    )
  );

CREATE POLICY "Manufacturers can view own quotes"
  ON quotes FOR SELECT
  TO authenticated
  USING (auth.uid() = manufacturer_id);

CREATE POLICY "Manufacturers can create quotes"
  ON quotes FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = manufacturer_id
    AND EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.user_role = 'manufacturer'
    )
  );

CREATE POLICY "Manufacturers can update own quotes"
  ON quotes FOR UPDATE
  TO authenticated
  USING (auth.uid() = manufacturer_id)
  WITH CHECK (auth.uid() = manufacturer_id);

-- Create notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  type text NOT NULL,
  title text NOT NULL,
  message text NOT NULL,
  related_id uuid,
  read boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own notifications"
  ON notifications FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own notifications"
  ON notifications FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Create design_views table
CREATE TABLE IF NOT EXISTS design_views (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  design_id uuid NOT NULL REFERENCES designs(id) ON DELETE CASCADE,
  manufacturer_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  viewed_at timestamptz DEFAULT now(),
  UNIQUE(design_id, manufacturer_id)
);

ALTER TABLE design_views ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Manufacturers can create view records"
  ON design_views FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = manufacturer_id
    AND EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.user_role = 'manufacturer'
    )
  );

CREATE POLICY "Design owners can view their design views"
  ON design_views FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM designs
      WHERE designs.id = design_views.design_id
      AND designs.user_id = auth.uid()
    )
  );

CREATE POLICY "Manufacturers can view own views"
  ON design_views FOR SELECT
  TO authenticated
  USING (auth.uid() = manufacturer_id);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_designs_user_id ON designs(user_id);
CREATE INDEX IF NOT EXISTS idx_designs_status ON designs(status);
CREATE INDEX IF NOT EXISTS idx_designs_created_at ON designs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_quotes_design_id ON quotes(design_id);
CREATE INDEX IF NOT EXISTS idx_quotes_manufacturer_id ON quotes(manufacturer_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(read);
CREATE INDEX IF NOT EXISTS idx_design_views_design_id ON design_views(design_id);
CREATE INDEX IF NOT EXISTS idx_profiles_user_role ON profiles(user_role);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
DROP TRIGGER IF EXISTS update_profiles_updated_at ON profiles;
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_designs_updated_at ON designs;
CREATE TRIGGER update_designs_updated_at
  BEFORE UPDATE ON designs
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_quotes_updated_at ON quotes;
CREATE TRIGGER update_quotes_updated_at
  BEFORE UPDATE ON quotes
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();


/* ==========================================
   PART 2: Auth Trigger Setup
   ========================================== */

-- Create the function to handle new user creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, user_role)
  VALUES (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name',
    COALESCE(new.raw_user_meta_data->>'user_role', 'customer') -- Default to customer if not provided
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create the trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
