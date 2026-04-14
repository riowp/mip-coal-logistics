'use client'
// app/domestic/page.tsx

import { useState } from 'react'
import { useVessels } from '@/hooks/useVessels'
import { Modal, FormGroup, DateTimeInput, PortSelector, Loader, EmptyState } from '@/components/ui'
import { fmtNum, fmtDT, PORT_BG, cn } from '@/lib/utils'
import { createDomesticTrip } from '@/lib/api'
import { createClient } from '@/lib/supabase/client'
import { BARGE_DB } from '@/lib/utils'
import type { DomesticFormData } from '@/types'
import toast from 'react-hot-toast'
import { Plus, Loader2 } from 'lucide-react'

const EMPTY: DomesticFormData = {
  tug: '', barge: '', port: '', commenced: '', completed: '',
  castoff: '', plan: '', actual: '', destination: '', si_no: '',
}

export default function DomesticPage() {
  const { domesticTrips, isLoading, refresh } = useVessels()
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState<DomesticFormData>(EMPTY)
  const [saving, setSaving] = useState(false)

  function set(field: keyof DomesticFormData, value: string) {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  const totalDom = domesticTrips.reduce((a, d) => a + (d.actual || 0), 0)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.tug || !form.barge) { toast.error('Nama TB dan BG wajib'); return }
    if (!form.port) { toast.error('Pilih loading port'); return }
    if (!form.actual) { toast.error('Cargo aktual wajib'); return }

    setSaving(true)
    try {
      const sb = createClient()
      const { data: { user } } = await sb.auth.getUser()
      if (!user) throw new Error('Not authenticated')
      await createDomesticTrip(form, user.id)
      await refresh()
      toast.success('Data domestic disimpan ✓')
      setOpen(false)
      setForm(EMPTY)
    } catch (err: any) {
      toast.error('Gagal: ' + err.message)
    } finally {
      setSaving(false)
    }
  }

  if (isLoading) return <Loader />

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold">Domestic (DMO)</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            {domesticTrips.length} trip · Total {fmtNum(totalDom)} MT
          </p>
        </div>
        <button onClick={() => setOpen(true)} className="btn-primary flex items-center gap-1.5 text-xs">
          <Plus className="w-3.5 h-3.5" /> Input Domestic
        </button>
      </div>

      {domesticTrips.length === 0 ? (
        <EmptyState icon="🏭" title="Belum ada data domestic"
          description="Klik Input Domestic untuk menambahkan"
          action={
            <button onClick={() => setOpen(true)} className="btn-primary text-sm inline-flex items-center gap-2">
              <Plus className="w-4 h-4" /> Input Domestic
            </button>
          }
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-slate-900/50">
                  {['Tug Boat', 'Barge', 'Port', 'Commenced', 'Completed', 'Plan MT', 'Aktual MT', 'LR TPH', 'Destination'].map(h => (
                    <th key={h} className="px-3 py-2.5 text-left text-[9px] text-slate-400 font-semibold uppercase tracking-wider whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {domesticTrips.map(d => (
                  <tr key={d.id} className="border-t border-white/5 hover:bg-white/2">
                    <td className="px-3 py-2.5 text-slate-300">{d.tug}</td>
                    <td className="px-3 py-2.5 font-semibold">{d.barge}</td>
                    <td className="px-3 py-2.5">
                      {d.port && (
                        <span className={cn('pill', PORT_BG[d.port] || '')}>
                          {d.port}
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap text-slate-300">{fmtDT(d.commenced)}</td>
                    <td className="px-3 py-2.5 whitespace-nowrap text-slate-300">{fmtDT(d.completed)}</td>
                    <td className="px-3 py-2.5">{d.plan ? fmtNum(d.plan, 3) : '–'}</td>
                    <td className="px-3 py-2.5 font-semibold">{d.actual ? fmtNum(d.actual, 3) : '–'}</td>
                    <td className="px-3 py-2.5 text-gold font-semibold">{d.lr ? fmtNum(d.lr) + ' TPH' : '–'}</td>
                    <td className="px-3 py-2.5 text-slate-400">{d.destination || '–'}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-slate-900/40 border-t-2 border-white/10">
                  <td colSpan={5} className="px-3 py-2 text-right text-[10px] text-slate-400 font-semibold">TOTAL</td>
                  <td className="px-3 py-2 text-xs font-bold">{fmtNum(domesticTrips.reduce((a, d) => a + (d.plan || 0), 0), 0)}</td>
                  <td className="px-3 py-2 text-xs font-bold text-gold">{fmtNum(totalDom, 0)} MT</td>
                  <td colSpan={2} />
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}

      {/* Form Modal */}
      <Modal open={open} onClose={() => { setOpen(false); setForm(EMPTY) }}
        title="🏭 Input Domestic (DMO)"
        footer={
          <>
            <button type="button" onClick={() => { setOpen(false); setForm(EMPTY) }} className="btn-ghost text-sm">Batal</button>
            <button onClick={handleSubmit} disabled={saving} className="btn-primary text-sm flex items-center gap-2">
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              {saving ? 'Menyimpan...' : 'Simpan'}
            </button>
          </>
        }
      >
        <div className="grid grid-cols-2 gap-3">
          <FormGroup label="Tug Boat" required>
            <input className="form-input" placeholder="TB ..." list="tug-dom"
              value={form.tug} onChange={e => set('tug', e.target.value)} />
            <datalist id="tug-dom">
              {BARGE_DB.map(b => <option key={b.tug} value={b.tug} />)}
            </datalist>
          </FormGroup>
          <FormGroup label="Barge" required>
            <input className="form-input" placeholder="BG ..." list="barge-dom"
              value={form.barge} onChange={e => set('barge', e.target.value)} />
            <datalist id="barge-dom">
              {BARGE_DB.map(b => <option key={b.barge} value={b.barge} />)}
            </datalist>
          </FormGroup>
        </div>
        <FormGroup label="Loading Port" required>
          <PortSelector value={form.port} onChange={v => set('port', v)} />
        </FormGroup>
        <div className="grid grid-cols-2 gap-3">
          <FormGroup label="Commenced">
            <DateTimeInput id="dom-cm" value={form.commenced} onChange={v => set('commenced', v)} />
          </FormGroup>
          <FormGroup label="Completed" required>
            <DateTimeInput id="dom-cp" value={form.completed} onChange={v => set('completed', v)} />
          </FormGroup>
          <FormGroup label="Cast Off">
            <DateTimeInput id="dom-co" value={form.castoff} onChange={v => set('castoff', v)} />
          </FormGroup>
          <FormGroup label="Cargo Plan (MT)">
            <input className="form-input" type="number" step="0.001" placeholder="7500"
              value={form.plan} onChange={e => set('plan', e.target.value)} />
          </FormGroup>
          <FormGroup label="Cargo Aktual (MT)" required>
            <input className="form-input" type="number" step="0.001" placeholder="Draft survey"
              value={form.actual} onChange={e => set('actual', e.target.value)} />
          </FormGroup>
          <FormGroup label="Destination">
            <input className="form-input" placeholder="Nama PLTU / tujuan"
              value={form.destination} onChange={e => set('destination', e.target.value)} />
          </FormGroup>
        </div>
        <FormGroup label="No. SI">
          <input className="form-input" placeholder="SI..."
            value={form.si_no} onChange={e => set('si_no', e.target.value)} />
        </FormGroup>
      </Modal>
    </div>
  )
}
