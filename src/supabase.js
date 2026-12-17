import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

export const isSupabaseConfigured = Boolean(url && key)

// Placeholder values keep the app rendering a helpful message instead of crashing.
export const supabase = createClient(url || 'http://localhost.invalid', key || 'missing-anon-key')
