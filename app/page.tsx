// app/page.tsx
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export default async function RootPage() {
  try {
    const supabase = createClient()
    const { data: { session } } = await supabase.auth.getSession()
    if (session) redirect('/dashboard')
    else redirect('/login')
  } catch {
    redirect('/login')
  }
}
