'use client'
// app/dashboard/page.tsx

import { useVessels } from '@/hooks/useVessels'
import { KpiCard, ProgressBar, Loader, EmptyState } from '@/components/ui'
import { fmtNum, fmtDT, PORT_BG, STATUS_STYLES, STATUS_LABELS } from '@/lib/utils'
import Link from 'next/link'
import { Plus, Ship } from 'lucide-react'
import { cn } from '@/lib/utils'

export default function DashboardPage() {
  const { vessels, domesticTrips, isLoading } = useVessels()

  // KPI calculations
  const allBarges = vessels.flatMap(v => (v.barges || []).filter(b => b.type !== 'rc'))
  const totalLoaded = vessels.reduce((acc, v) => {
    const preload = (v.barges || []).filter(b => b.type !== 'rc').reduce((a, b) => a + (b.actual || 0), 0)
    const rc = (v.barges || []).filter(b => b.type === 'rc').reduce((a, b) => a + (b.plan || 0), 0)
    return acc + preload + rc
  }, 0)
  const totalDom = domesticTrips.reduce((a, d) => a + (d.actual || 0), 0)
  const activeVessels = vessels.filter(v => v.status !== 'completed')

  if (isLoading) return <Loader />

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold">Barging Dashboard</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            YTD 2026 · {new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
        </div>
        <Link href="/vessels/new" className="btn-primary flex items-center gap-1.5 text-xs">
          <Plus className="w-3.5 h-3.5" />
          MV Baru
        </Link>
      </div>

      {/* KPI */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KpiCard label="MV Aktif" value={activeVessels.length} unit="vessel" color="blue" />
        <KpiCard label="Total Loaded" value={fmtNum(totalLoaded)} unit="MT" color="gold" />
        <KpiCard label="Total Trip" value={allBarges.length} unit="trip" color="green" />
        <KpiCard label="Domestic (DMO)" value={fmtNum(totalDom)} unit="MT" color="amber" />
      </div>

      {/* Vessel cards */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold">Transhipment Aktif</h2>
          <Link href="/vessels" className="text-xs text-gold hover:text-gold-light">
            Lihat semua →
          </Link>
        </div>

        {vessels.length === 0 ? (
          <EmptyState
            icon="🚢"
            title="Belum ada MV"
            description="Buat MV pertama untuk mulai input data barging"
            action={
              <Link href="/vessels/new" className="btn-primary inline-flex items-center gap-1.5 text-sm">
                <Plus className="w-4 h-4" /> Tambah MV
              </Link>
            }
          />
        ) : (
          <div className="space-y-3">
            {vessels.map(mv => {
              const barges = (mv.barges || []).filter(b => b.type !== 'rc')
              const rcTotal = (mv.barges || []).filter(b => b.type === 'rc').reduce((a, b) => a + (b.plan || 0), 0)
              const loaded = barges.reduce((a, b) => a + (b.actual || 0), 0) + rcTotal
              const discharged = (mv.discharges || []).reduce((a, d) => a + (d.actual || 0), 0)
              const sp = mv.stowage || 0
              const pp = sp > 0 ? Math.min(loaded / sp * 100, 115) : 0
              const dp = sp > 0 ? Math.min(discharged / sp * 100, 100) : 0

              return (
                <Link key={mv.id} href={`/vessels/${mv.id}`}>
                  <div className="card p-4 hover:border-gold/30 transition-colors cursor-pointer">
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div>
                        <h3 className="font-semibold text-gold-light text-sm">{mv.name}</h3>
                        <p className="text-[10px] text-slate-400 mt-0.5">
                          {mv.buyer} · {mv.laycan} · FC: {mv.fc || '–'}
                        </p>
                      </div>
                      <span className={cn('pill text-[9px]', STATUS_STYLES[mv.status || 'planned'])}>
                        {STATUS_LABELS[mv.status || 'planned']}
                      </span>
                    </div>

                    <ProgressBar
                      value={loaded} max={sp}
                      color={pp >= 100 ? '#16A34A' : '#1D6FA4'}
                      label="Preloading"
                      sublabel={`${fmtNum(loaded)} / ${fmtNum(sp)} MT (${pp.toFixed(1)}%)`}
                    />
                    <ProgressBar
                      value={discharged} max={sp}
                      color="#15803D"
                      label="Discharging"
                      sublabel={`${fmtNum(discharged)} / ${fmtNum(sp)} MT (${dp.toFixed(1)}%)`}
                    />

                    <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-white/5">
                      <div className="text-center">
                        <p className="text-xs font-semibold">
                          {barges.filter(b => b.actual).length}/{barges.length}
                        </p>
                        <p className="text-[9px] text-slate-500">Barge Done</p>
                      </div>
                      <div className="text-center">
                        <p className="text-xs font-semibold">{fmtNum(sp)}</p>
                        <p className="text-[9px] text-slate-500">Stowage MT</p>
                      </div>
                      <div className="text-center">
                        <p className="text-xs font-semibold">{mv.lr ? fmtNum(mv.lr) : '–'}</p>
                        <p className="text-[9px] text-slate-500">LR (TPH)</p>
                      </div>
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </div>

      {/* Domestic table */}
      {domesticTrips.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold">Domestic (DMO) Terbaru</h2>
            <Link href="/domestic" className="text-xs text-gold hover:text-gold-light">
              Lihat semua →
            </Link>
          </div>
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-slate-900/50">
                    <th className="text-left px-4 py-2.5 text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Barge</th>
                    <th className="text-left px-4 py-2.5 text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Port</th>
                    <th className="text-left px-4 py-2.5 text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Selesai</th>
                    <th className="text-right px-4 py-2.5 text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Cargo</th>
                    <th className="text-right px-4 py-2.5 text-[10px] text-slate-400 font-semibold uppercase tracking-wider">LR</th>
                  </tr>
                </thead>
                <tbody>
                  {domesticTrips.slice(0, 8).map(d => (
                    <tr key={d.id} className="border-t border-white/5 hover:bg-white/2">
                      <td className="px-4 py-2.5">
                        <p className="font-semibold">{d.barge}</p>
                        <p className="text-[10px] text-slate-500">{d.tug}</p>
                      </td>
                      <td className="px-4 py-2.5">
                        {d.port && (
                          <span className={cn('pill', PORT_BG[d.port] || '')}>
                            {d.port}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-2.5 text-slate-300">{fmtDT(d.completed)}</td>
                      <td className="px-4 py-2.5 text-right font-semibold">{fmtNum(d.actual, 3)} MT</td>
                      <td className="px-4 py-2.5 text-right text-gold">{d.lr ? fmtNum(d.lr) + ' TPH' : '–'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
