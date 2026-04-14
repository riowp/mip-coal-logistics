'use client'
// components/layout/Sidebar.tsx

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import {
  LayoutDashboard, Ship, BarChart3, Truck,
  Settings, LogOut, Anchor, Menu, X
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useState } from 'react'

const NAV = [
  { label: 'Overview', items: [
    { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { href: '/resume',    icon: BarChart3,       label: 'Resume Report' },
  ]},
  { label: 'Input Data', items: [
    { href: '/vessels',   icon: Ship,     label: 'Vessel / MV' },
    { href: '/domestic',  icon: Truck,    label: 'Domestic (DMO)' },
  ]},
]

export default function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const [open, setOpen] = useState(false)

  async function handleLogout() {
    const sb = createClient()
    await sb.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-4 py-5 border-b border-white/10">
        <p className="text-[9px] text-gold font-bold tracking-widest uppercase">PT Mustika Indah Permai</p>
        <p className="text-sm font-bold mt-0.5">Coal Logistics</p>
        <p className="text-[10px] text-slate-400 mt-0.5">Barging & Transhipment</p>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-4">
        {NAV.map(section => (
          <div key={section.label}>
            <p className="px-2 text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-1">
              {section.label}
            </p>
            {section.items.map(item => {
              const active = pathname === item.href ||
                (item.href !== '/dashboard' && pathname.startsWith(item.href))
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all',
                    active
                      ? 'bg-gold/10 text-gold border-l-2 border-gold pl-[10px]'
                      : 'text-slate-400 hover:bg-white/5 hover:text-white border-l-2 border-transparent'
                  )}
                >
                  <item.icon className="w-4 h-4 flex-shrink-0" />
                  {item.label}
                </Link>
              )
            })}
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-3 border-t border-white/10">
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 w-full px-3 py-2 rounded-lg
                     text-slate-400 hover:text-red-400 hover:bg-red-900/20
                     text-sm transition-all"
        >
          <LogOut className="w-4 h-4" />
          Keluar
        </button>
      </div>
    </div>
  )

  return (
    <>
      {/* Mobile hamburger */}
      <button
        className="lg:hidden fixed top-3 left-3 z-50 p-2 rounded-lg bg-navy-mid border border-white/10"
        onClick={() => setOpen(!open)}
      >
        {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {/* Mobile overlay */}
      {open && (
        <div
          className="lg:hidden fixed inset-0 bg-black/60 z-40"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Sidebar desktop */}
      <aside className="hidden lg:flex flex-col fixed left-0 top-0 h-full w-56
                        bg-navy-mid border-r border-white/10 z-30">
        <SidebarContent />
      </aside>

      {/* Sidebar mobile */}
      <aside className={cn(
        'lg:hidden fixed left-0 top-0 h-full w-64 z-50',
        'bg-navy-mid border-r border-white/10',
        'transition-transform duration-300',
        open ? 'translate-x-0' : '-translate-x-full'
      )}>
        <SidebarContent />
      </aside>
    </>
  )
}
