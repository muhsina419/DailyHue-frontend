/*
  # Create daily entries table

  1. New Tables
    - `daily_entries`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `date` (date, for the specific day)
      - `todos` (jsonb, array of todo items)
      - `notes` (text, daily notes)
      - `appointments` (jsonb, array of appointments)
      - `mood` (integer, 1-5 scale)
      - `gratitude` (text, gratitude journal entry)
      - `workout` (text, workout notes)
      - `meals` (text, meal tracking)
      - `water_intake` (integer, glasses of water)
      - `finance_notes` (text, financial notes)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on `daily_entries` table
    - Add policies for authenticated users to manage their own entries
*/

CREATE TABLE IF NOT EXISTS daily_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  date date NOT NULL,
  todos jsonb DEFAULT '[]'::jsonb,
  notes text DEFAULT '',
  appointments jsonb DEFAULT '[]'::jsonb,
  mood integer DEFAULT 3 CHECK (mood >= 1 AND mood <= 5),
  gratitude text DEFAULT '',
  workout text DEFAULT '',
  meals text DEFAULT '',
  water_intake integer DEFAULT 0 CHECK (water_intake >= 0),
  finance_notes text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create unique constraint for user_id and date combination
CREATE UNIQUE INDEX IF NOT EXISTS daily_entries_user_date_idx ON daily_entries(user_id, date);

-- Enable RLS
ALTER TABLE daily_entries ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view their own daily entries"
  ON daily_entries
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own daily entries"
  ON daily_entries
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own daily entries"
  ON daily_entries
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own daily entries"
  ON daily_entries
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);