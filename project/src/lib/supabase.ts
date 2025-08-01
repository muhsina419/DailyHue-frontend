import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Database = {
  public: {
    Tables: {
      daily_entries: {
        Row: {
          id: string
          user_id: string
          date: string
          todos: any[]
          notes: string
          appointments: any[]
          mood: number
          gratitude: string
          workout: string
          meals: string
          water_intake: number
          finance_notes: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          date: string
          todos?: any[]
          notes?: string
          appointments?: any[]
          mood?: number
          gratitude?: string
          workout?: string
          meals?: string
          water_intake?: number
          finance_notes?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          date?: string
          todos?: any[]
          notes?: string
          appointments?: any[]
          mood?: number
          gratitude?: string
          workout?: string
          meals?: string
          water_intake?: number
          finance_notes?: string
          created_at?: string
          updated_at?: string
        }
      }
      weekly_plans: {
        Row: {
          id: string
          user_id: string
          week_start: string
          goals: string[]
          notes: string
          daily_layout: any
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          week_start: string
          goals?: string[]
          notes?: string
          daily_layout?: any
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          week_start?: string
          goals?: string[]
          notes?: string
          daily_layout?: any
          created_at?: string
          updated_at?: string
        }
      }
      monthly_plans: {
        Row: {
          id: string
          user_id: string
          month: string
          year: number
          goals: string[]
          habit_tracker: any
          important_dates: any[]
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          month: string
          year: number
          goals?: string[]
          habit_tracker?: any
          important_dates?: any[]
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          month?: string
          year?: number
          goals?: string[]
          habit_tracker?: any
          important_dates?: any[]
          created_at?: string
          updated_at?: string
        }
      }
      yearly_plans: {
        Row: {
          id: string
          user_id: string
          year: number
          milestones: any[]
          countdowns: any[]
          progress_summary: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          year: number
          milestones?: any[]
          countdowns?: any[]
          progress_summary?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          year?: number
          milestones?: any[]
          countdowns?: any[]
          progress_summary?: string
          created_at?: string
          updated_at?: string
        }
      }
      diary_entries: {
        Row: {
          id: string
          user_id: string
          date: string
          title: string
          content: string
          images: string[]
          feeling_tags: string[]
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          date: string
          title: string
          content: string
          images?: string[]
          feeling_tags?: string[]
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          date?: string
          title?: string
          content?: string
          images?: string[]
          feeling_tags?: string[]
          created_at?: string
          updated_at?: string
        }
      }
      reflections: {
        Row: {
          id: string
          user_id: string
          type: 'daily' | 'weekly' | 'monthly' | 'yearly'
          period: string
          prompts: any[]
          responses: any[]
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          type: 'daily' | 'weekly' | 'monthly' | 'yearly'
          period: string
          prompts?: any[]
          responses?: any[]
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          type?: 'daily' | 'weekly' | 'monthly' | 'yearly'
          period?: string
          prompts?: any[]
          responses?: any[]
          created_at?: string
          updated_at?: string
        }
      }
    }
  }
}