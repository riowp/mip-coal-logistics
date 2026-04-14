'use client'
// app/vessels/page.tsx

import { useVessels } from '@/hooks/useVessels'
import { KpiCard, Loader, EmptyState, StatusPill, ProgressBar } from '@/components/ui'
import { fmtNum, STATUS_STYLES, STATUS_LABELS, cn } from '@/lib/utils'
import Link from 'next/link'
import { Plus, Filter } from 'lucide-react'
import { useState } from 'react'

export default function VesselsPage() {
  const { vessels, isLoading } = useVessels()
  const [filter, setFilter] = useState<string>('all')

  const filtered = filter === 'all'
    ? vessels
    : vessels.filter(v => v.status === filter)

  if (isLoading) return <Loader />

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold">Vessel / MV</h1>
          <p className="text-xs text-slate-400 mt-0.5">{vessels.length} vessel terdaftar</p>
        </div>
        <Link href="/vessels/new" className="btn-primary flex items-center gap-1.5 text-xs">
          <Plus className="w-3.5 h-3.5" /> MV Baru
        </Link>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        {['all', 'planned', 'loading', 'completed'].map(s => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={cn(
              'px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap border transition-all',
              filter === s
                ? 'bg-gold/10 text-gold border-gold/40'
                : 'bg-transparent text-slate-400 border-white/10 hover:text-white'
            )}
          >
            {s === 'all' ? 'Semua' : STATUS_LABELS[s]}
            <span className="ml-1.5 text-[10px] opacity-60">
              {s === 'all' ? vessels.length : vessels.filter(v => v.status === s).length}
            </span>
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon="🚢"
          title="Belum ada vessel"
          action={
            <Link href="/vessels/new" className="btn-primary inline-flex items-center gap-2 text-sm">
              <Plus className="w-4 h-4" /> Tambah MV Baru
            </Link>
          }
        />
      ) : (
        <div className="space-y-3">
          {filtered.map(mv => {
            const barges = (mv.barges || []).filter(b => b.type !== 'rc')
            const rc = (mv.barges || []).filter(b => b.type === 'rc').reduce((a, b) => a + (b.plan || 0), 0)
            const loaded = barges.reduce((a, b) => a + (b.actual || 0), 0) + rc
            const sp = mv.stowage || 0
            const pp = sp > 0 ? Math.min(loaded / sp * 100, 115) : 0

            return (
              <Link key={mv.id} href={`/vessels/${mv.id}`}>
                <div className="card p-4 hover:border-gold/30 transition-all cursor-pointer">
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="min-w-0">
                      <h3 className="font-bold text-gold-light truncate">{mv.name}</h3>
                      <p className="text-[10px] text-slate-400 mt-0.5">
                        {mv.buyer} · {mv.laycan || '–'} · {mv.fc || 'FC belum set'}
                      </p>
                    </div>
                    <StatusPill status={mv.status || 'planned'} />
                  </div>
                  <ProgressBar
                    value={loaded} max={sp}
                    color={pp >= 100 ? '#16A34A' : '#1D6FA4'}
                    label="Preloading"
                    sublabel={`${fmtNum(loaded)} / ${fmtNum(sp)} MT · ${pp.toFixed(1)}%`}
                  />
                  <div className="grid grid-cols-3 gap-3 mt-3 pt-3 border-t border-white/5 text-center">
                    <div>
                      <p className="text-xs font-bold">{barges.filter(b => b.actual).length}/{barges.length}</p>
                      <p className="text-[9px] text-slate-500">Trip Done</p>
                    </div>
                    <div>
                      <p className="text-xs font-bold">{fmtNum(sp)}</p>
                      <p className="text-[9px] text-slate-500">Stowage MT</p>
                    </div>
                    <div>
                      <p className="text-xs font-bold">{mv.lr ? fmtNum(mv.lr) + ' TPH' : '–'}</p>
                      <p className="text-[9px] text-slate-500">Target LR</p>
                    </div>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
