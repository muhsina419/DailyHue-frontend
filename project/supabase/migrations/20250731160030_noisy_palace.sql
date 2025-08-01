/*
  # Create monthly plans table

  1. New Tables
    - `monthly_plans`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `month` (text, month name)
      - `year` (integer, year)
      - `goals` (text array, monthly goals)
      - `habit_tracker` (jsonb, habit tracking data)
      - `important_dates` (jsonb, array of important dates)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on `monthly_plans` table
    - Add policies for authenticated users to manage their own plans
*/

CREATE TABLE IF NOT EXISTS monthly_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  month text NOT NULL,
  year integer NOT NULL,
  goals text[] DEFAULT '{}',
  habit_tracker jsonb DEFAULT '{}'::jsonb,
  important_dates jsonb DEFAULT '[]'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create unique constraint for user_id, month, and year combination
CREATE UNIQUE INDEX IF NOT EXISTS monthly_plans_user_month_year_idx ON monthly_plans(user_id, month, year);

-- Enable RLS
ALTER TABLE monthly_plans ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view their own monthly plans"
  ON monthly_plans
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own monthly plans"
  ON monthly_plans
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own monthly plans"
  ON monthly_plans
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own monthly plans"
  ON monthly_plans
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);