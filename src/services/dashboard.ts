import { createClient } from '@supabase/supabase-js'
import { parseDashboardRows } from '../utils/dashboard'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in .env.local.')
}

export const dashboardClient = createClient(supabaseUrl, supabaseKey, {
  auth: { storageKey: 'olivia-dashboard-auth' },
})

export async function loadDashboard() {
  const { data, error } = await dashboardClient.rpc('attendee_dashboard')
  if (error) throw error
  return parseDashboardRows(data)
}
