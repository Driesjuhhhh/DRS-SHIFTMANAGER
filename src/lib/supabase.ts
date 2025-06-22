import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || ''
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || ''

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export interface User {
  id: string
  unique_code: string
  name: string
  email: string
  role: 'admin' | 'board' | 'volunteer'
  points: number
  last_login: string
  created_at: string
  is_active: boolean
}

export interface Shift {
  id: string
  title: string
  description?: string
  date: string
  start_time: string
  end_time: string
  created_by: string
  created_at: string
  shift_assignments?: ShiftAssignment[]
}

export interface ShiftAssignment {
  id: string
  shift_id: string
  user_id: string
  points_earned: number
  created_at: string
  user?: User
  shift?: Shift
}