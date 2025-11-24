/*
  # 3D Design Marketplace Database Schema

  ## Overview
  Complete database schema for a 3D design marketplace platform connecting customers with manufacturers.

  ## 1. New Tables

  ### `profiles`
  Extended user profile information linked to auth.users
  - `id` (uuid, primary key, references auth.users)
  - `email` (text, not null)
  - `full_name` (text)
  - `user_role` (text, either 'customer' or 'manufacturer')
  - `company_name` (text, optional for manufacturers)
  - `avatar_url` (text)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### `designs`
  3D design files uploaded by customers
  - `id` (uuid, primary key)
  - `user_id` (uuid, references profiles)
  - `title` (text, not null)
  - `description` (text)
  - `file_url` (text, not null)
  - `file_type` (text, STL/OBJ/ZIP)
  - `file_size` (bigint)
  - `category` (text)
  - `material_preference` (text)
  - `quantity` (integer)
  - `deadline` (date)
  - `budget_range` (text)
  - `status` (text, default 'open')
  - `view_count` (integer, default 0)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### `quotes`
  Price quotes and proposals from manufacturers
  - `id` (uuid, primary key)
  - `design_id` (uuid, references designs)
  - `manufacturer_id` (uuid, references profiles)
  - `price` (decimal)
  - `currency` (text, default 'USD')
  - `delivery_days` (integer)
  - `message` (text)
  - `feasibility` (text, 'feasible'/'challenging'/'not-feasible')
  - `status` (text, default 'pending')
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### `notifications`
  Real-time notifications for users
  - `id` (uuid, primary key)
  - `user_id` (uuid, references profiles)
  - `type` (text, notification type)
  - `title` (text)
  - `message` (text)
  - `related_id` (uuid, nullable, references designs or quotes)
  - `read` (boolean, default false)
  - `created_at` (timestamptz)

  ### `design_views`
  Track when manufacturers view designs
  - `id` (uuid, primary key)
  - `design_id` (uuid, references designs)
  - `manufacturer_id` (uuid, references profiles)
  - `viewed_at` (timestamptz)

  ## 2. Security

  All tables have Row Level Security (RLS) enabled with policies:
  
  ### Profiles
  - Users can read all profiles (for public listings)
  - Users can update only their own profile
  - Users can insert their own profile on signup

  ### Designs
  - Anyone can view designs (public marketplace)
  - Only design owners can update/delete their designs
  - Authenticated customers can create designs

  ### Quotes
  - Design owners can view quotes for their designs
  - Manufacturers can view their own quotes
  - Only manufacturers can create quotes
  - Quote creators can update their own quotes

  ### Notifications
  - Users can only view their own notifications
  - Users can update their own notifications (mark as read)

  ### Design Views
  - Manufacturers can create view records
  - Design owners can see who viewed their designs

  ## 3. Indexes
  - Indexed foreign keys for performance
  - Indexed commonly queried fields (status, user_role, created_at)

  ## 4. Important Notes
  - All timestamps use timestamptz for timezone awareness
  - UUID generation uses gen_random_uuid()
  - Cascading deletes protect referential integrity
  - Default values prevent null issues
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
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_designs_updated_at
  BEFORE UPDATE ON designs
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_quotes_updated_at
  BEFORE UPDATE ON quotes
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();