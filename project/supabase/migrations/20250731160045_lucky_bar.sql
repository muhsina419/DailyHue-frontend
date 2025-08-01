/*
  # Create reflections table

  1. New Tables
    - `reflections`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `type` (text, reflection type: daily, weekly, monthly, yearly)
      - `period` (text, specific period identifier)
      - `prompts` (jsonb, array of reflection prompts)
      - `responses` (jsonb, array of user responses)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on `reflections` table
    - Add policies for authenticated users to manage their own reflections
*/

CREATE TYPE reflection_type AS ENUM ('daily', 'weekly', 'monthly', 'yearly');

CREATE TABLE IF NOT EXISTS reflections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  type reflection_type NOT NULL,
  period text NOT NULL,
  prompts jsonb DEFAULT '[]'::jsonb,
  responses jsonb DEFAULT '[]'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create unique constraint for user_id, type, and period combination
CREATE UNIQUE INDEX IF NOT EXISTS reflections_user_type_period_idx ON reflections(user_id, type, period);

-- Create index for efficient queries
CREATE INDEX IF NOT EXISTS reflections_user_type_idx ON reflections(user_id, type);

-- Enable RLS
ALTER TABLE reflections ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view their own reflections"
  ON reflections
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own reflections"
  ON reflections
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own reflections"
  ON reflections
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own reflections"
  ON reflections
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);