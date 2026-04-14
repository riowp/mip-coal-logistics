'use client'
// components/forms/BargeForm.tsx

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { createBarge, updateBarge } from '@/lib/api'
import { FormGroup, DateTimeInput, PortSelector, CalcBox } from '@/components/ui'
import { BARGE_DB, FC_LIST, fmtNum, fmtHours, durationHours, calcLR } from '@/lib/utils'
import type { Barge, BargeFormData } from '@/types'
import { Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'

const EMPTY: BargeFormData = {
  type: 'preload', tug: '', barge: '', port: '',
  laycan: '', plan: '', gandus: '', alongside: '',
  commenced: '', completed: '', castoff: '', actual: '', rc_from: '',
}


interface Props {
  vesselId: string
  existingBarge?: Barge | null
  initialType?: 'preload' | 'rc'
  sortOrder: number
  onSaved: () => void
  onCancel: () => void
}

export default function BargeForm({ vesselId, existingBarge, initialType = 'preload', sortOrder, onSaved, onCancel }: Props) {
  const [form, setForm] = useState<BargeFormData>(EMPTY)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (existingBarge) {
      setForm({
        type: existingBarge.type,
        tug: existingBarge.tug || '',
        barge: existingBarge.barge || '',
        port: existingBarge.port || '',
        laycan: existingBarge.laycan || '',
        plan: existingBarge.plan?.toString() || '',
        gandus: existingBarge.gandus || '',
        alongside: existingBarge.alongside || '',
        commenced: existingBarge.commenced || '',
        completed: existingBarge.completed || '',
        castoff: existingBarge.castoff || '',
        actual: existingBarge.actual?.toString() || '',
        rc_from: existingBarge.rc_from || '',
      })
    } else {
      setForm({ ...EMPTY, type: initialType })
    }
  }, [existingBarge])

  function set(field: keyof BargeFormData, value: string) {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  // Auto-fill capacity from barge name
  function onBargeChange(name: string) {
    set('barge', name)
    const found = BARGE_DB.find(b => b.barge.toLowerCase() === name.toLowerCase())
    if (found && !form.plan) {
      set('tug', found.tug)
      set('plan', found.ton.toString())
    }
  }

  // Calculations
  const cm = form.commenced ? new Date(form.commenced) : null
  const cp = form.completed ? new Date(form.completed) : null
  const ac = parseFloat(form.actual) || 0
  const pl = parseFloat(form.plan) || 0
  const h = durationHours(form.commenced, form.completed)
  const lr = calcLR(ac || pl, form.commenced, form.completed)
  const dev = ac > 0 && pl > 0 ? ((ac - pl) / pl * 100) : null

  const isRC = form.type === 'rc'

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.tug) { toast.error('Nama tug wajib'); return }
    if (!form.barge) { toast.error('Nama barge wajib'); return }
    if (!form.plan) { toast.error('Cargo plan wajib'); return }
    if (!isRC && !form.port) { toast.error('Pilih loading port'); return }

    setSaving(true)
    try {
      const sb = createClient()
      const { data: { user } } = await sb.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      if (existingBarge) {
        await updateBarge(existingBarge.id, form)
      } else {
        await createBarge(vesselId, form, sortOrder, user.id)
      }
      onSaved()
    } catch (err: any) {
      toast.error('Gagal: ' + err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Jenis */}
      <FormGroup label="Jenis">
        <select className="form-input" value={form.type}
          onChange={e => set('type', e.target.value as any)}>
          <option value="preload">Preloading (Jetty)</option>
          <option value="rc">Return Cargo</option>
        </select>
      </FormGroup>

      <div className="grid grid-cols-2 gap-3">
        <FormGroup label="Tug Boat" required>
          <input className="form-input" placeholder="TB TAJAM" list="tug-opts"
            value={form.tug} onChange={e => set('tug', e.target.value)} />
          <datalist id="tug-opts">
            {BARGE_DB.map(b => <option key={b.tug} value={b.tug} />)}
          </datalist>
        </FormGroup>
        <FormGroup label="Barge" required>
          <input className="form-input" placeholder="BG MBP 8001" list="barge-opts"
            value={form.barge} onChange={e => onBargeChange(e.target.value)} />
          <datalist id="barge-opts">
            {BARGE_DB.map(b => <option key={b.barge} value={b.barge} />)}
          </datalist>
        </FormGroup>
      </div>

      {/* Port — only for preload */}
      {!isRC && (
        <FormGroup label="Loading Port" required>
          <PortSelector value={form.port} onChange={v => set('port', v)} />
        </FormGroup>
      )}

      {isRC && (
        <FormGroup label="RC dari MV">
          <input className="form-input" placeholder="Nama MV asal"
            value={form.rc_from} onChange={e => set('rc_from', e.target.value)} />
        </FormGroup>
      )}

      <div className="grid grid-cols-2 gap-3">
        <FormGroup label="Laycan BG">
          <input className="form-input" placeholder="9 – 10 APR"
            value={form.laycan} onChange={e => set('laycan', e.target.value)} />
        </FormGroup>
        <FormGroup label="Cargo Plan (MT)" required hint={
          BARGE_DB.find(b => b.barge === form.barge)
            ? `Kapasitas: ${fmtNum(BARGE_DB.find(b => b.barge === form.barge)!.ton)} MT`
            : undefined
        }>
          <input className="form-input" type="number" step="0.001" placeholder="9600"
            value={form.plan} onChange={e => set('plan', e.target.value)} />
        </FormGroup>
      </div>

      {/* Timeline — only for preload */}
      {!isRC && (
        <>
          <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold mt-2">
            ⏱ Timeline (isi saat ada update)
          </p>
          <div className="grid grid-cols-2 gap-3">
            <FormGroup label="Tiba Gandus">
              <DateTimeInput id="gandus" value={form.gandus} onChange={v => set('gandus', v)} />
            </FormGroup>
            <FormGroup label="Alongside Jetty">
              <DateTimeInput id="alongside" value={form.alongside} onChange={v => set('alongside', v)} />
            </FormGroup>
            <FormGroup label="Commenced">
              <DateTimeInput id="commenced" value={form.commenced} onChange={v => set('commenced', v)} />
            </FormGroup>
            <FormGroup label="Completed">
              <DateTimeInput id="completed" value={form.completed} onChange={v => set('completed', v)} />
            </FormGroup>
            <FormGroup label="Cast Off">
              <DateTimeInput id="castoff" value={form.castoff} onChange={v => set('castoff', v)} />
            </FormGroup>
            <FormGroup label="Cargo Aktual (MT)" hint="Kosongkan jika belum selesai muat">
              <input className="form-input" type="number" step="0.001" placeholder="Draft survey"
                value={form.actual} onChange={e => set('actual', e.target.value)} />
            </FormGroup>
          </div>

          {/* Calc */}
          {(h || lr) && (
            <CalcBox rows={[
              { label: 'Loading Time', value: h ? fmtHours(h) : '–' },
              { label: 'Loading Rate (TPH)', value: lr ? fmtNum(lr) + ' TPH' : '–', highlight: true },
              ...(dev !== null ? [{ label: 'Dev. Aktual vs Plan', value: (dev >= 0 ? '+' : '') + dev.toFixed(3) + '%' }] : []),
            ]} />
          )}
        </>
      )}

      <div className="flex gap-3 justify-end pt-2">
        <button type="button" onClick={onCancel} className="btn-ghost text-sm">Batal</button>
        <button type="submit" disabled={saving} className="btn-primary text-sm flex items-center gap-2">
          {saving && <Loader2 className="w-4 h-4 animate-spin" />}
          {saving ? 'Menyimpan...' : 'Simpan Barge'}
        </button>
      </div>
    </form>
  )
}
