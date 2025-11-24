/*
  # Setup Auth Trigger for User Profiles

  1. New Functions
    - `handle_new_user`: Function to automatically create a profile when a new user signs up.
      - Extracts `full_name` and `user_role` from `raw_user_meta_data`.
      - Inserts a new row into `public.profiles`.

  2. New Triggers
    - `on_auth_user_created`: Trigger that fires after INSERT on `auth.users`.
      - Calls `handle_new_user`.
*/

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
