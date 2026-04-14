// app/dashboard/layout.tsx  (shared by /dashboard, /vessels, /resume, /domestic)
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Sidebar from '@/components/layout/Sidebar'

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = createClient()
  const { data: { session } } = await supabase.auth.getSession()

  if (!session) redirect('/login')

  return (
    <div className="min-h-screen">
      <Sidebar />
      <main className="lg:ml-56 min-h-screen">
        <div className="max-w-5xl mx-auto px-4 py-6 lg:px-6">
          {children}
        </div>
      </main>
    </div>
  )
}
