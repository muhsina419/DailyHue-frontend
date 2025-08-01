/*
  # Create yearly plans table

  1. New Tables
    - `yearly_plans`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `year` (integer, year)
      - `milestones` (jsonb, array of yearly milestones)
      - `countdowns` (jsonb, array of countdown events)
      - `progress_summary` (text, yearly progress notes)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on `yearly_plans` table
    - Add policies for authenticated users to manage their own plans
*/

CREATE TABLE IF NOT EXISTS yearly_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  year integer NOT NULL,
  milestones jsonb DEFAULT '[]'::jsonb,
  countdowns jsonb DEFAULT '[]'::jsonb,
  progress_summary text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create unique constraint for user_id and year combination
CREATE UNIQUE INDEX IF NOT EXISTS yearly_plans_user_year_idx ON yearly_plans(user_id, year);

-- Enable RLS
ALTER TABLE yearly_plans ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view their own yearly plans"
  ON yearly_plans
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own yearly plans"
  ON yearly_plans
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own yearly plans"
  ON yearly_plans
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own yearly plans"
  ON yearly_plans
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);