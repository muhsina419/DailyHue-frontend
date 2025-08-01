/*
  # Create weekly plans table

  1. New Tables
    - `weekly_plans`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `week_start` (date, start of the week)
      - `goals` (text array, weekly goals)
      - `notes` (text, weekly notes)
      - `daily_layout` (jsonb, layout for each day of the week)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on `weekly_plans` table
    - Add policies for authenticated users to manage their own plans
*/

CREATE TABLE IF NOT EXISTS weekly_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  week_start date NOT NULL,
  goals text[] DEFAULT '{}',
  notes text DEFAULT '',
  daily_layout jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create unique constraint for user_id and week_start combination
CREATE UNIQUE INDEX IF NOT EXISTS weekly_plans_user_week_idx ON weekly_plans(user_id, week_start);

-- Enable RLS
ALTER TABLE weekly_plans ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view their own weekly plans"
  ON weekly_plans
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own weekly plans"
  ON weekly_plans
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own weekly plans"
  ON weekly_plans
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own weekly plans"
  ON weekly_plans
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);