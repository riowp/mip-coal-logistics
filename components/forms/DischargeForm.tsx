'use client'
// components/forms/DischargeForm.tsx

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { createDischarge, updateDischarge } from '@/lib/api'
import { FormGroup, DateTimeInput, CalcBox } from '@/components/ui'
import { FC_LIST, fmtNum, fmtHours, durationHours } from '@/lib/utils'
import type { Barge, Discharge, DischargeFormData } from '@/types'
import { Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'

const EMPTY: DischargeFormData = {
  fc: '', anchorage: 'Banyuasin Anchorage',
  arrive_anchor: '', alongside: '', commenced: '',
  completed: '', castoff: '', return_cargo: '', remark: '',
}

interface Props {
  vesselId: string
  barge: Barge | null
  existingDischarge?: Discharge | null
  onSaved: () => void
  onCancel: () => void
}

export default function DischargeForm({ vesselId, barge, existingDischarge, onSaved, onCancel }: Props) {
  const [form, setForm] = useState<DischargeFormData>(EMPTY)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (existingDischarge) {
      setForm({
        fc: existingDischarge.fc || '',
        anchorage: existingDischarge.anchorage || 'Banyuasin Anchorage',
        arrive_anchor: existingDischarge.arrive_anchor || '',
        alongside: existingDischarge.alongside || '',
        commenced: existingDischarge.commenced || '',
        completed: existingDischarge.completed || '',
        castoff: existingDischarge.castoff || '',
        return_cargo: existingDischarge.return_cargo?.toString() || '',
        remark: existingDischarge.remark || '',
      })
    } else {
      setForm(EMPTY)
    }
  }, [existingDischarge])

  function set(field: keyof DischargeFormData, value: string) {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  // Calculations
  const planCargo = barge?.actual || barge?.plan || 0
  const rc = parseFloat(form.return_cargo) || 0
  const actual = planCargo - rc
  const h = durationHours(form.commenced, form.completed)
  const dr = h && h > 0 ? Math.round(actual / h) : null
  const sailing = barge?.castoff && form.arrive_anchor
    ? durationHours(barge.castoff, form.arrive_anchor)
    : null
  const wt = form.arrive_anchor && form.commenced
    ? durationHours(form.arrive_anchor, form.commenced)
    : null

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!barge) { toast.error('Barge tidak ditemukan'); return }

    setSaving(true)
    try {
      const sb = createClient()
      const { data: { user } } = await sb.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      if (existingDischarge) {
        await updateDischarge(existingDischarge.id, form, planCargo, barge)
      } else {
        await createDischarge(vesselId, barge.id, form, planCargo, barge, user.id)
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
      {/* Trip info */}
      {barge && (
        <div className="bg-slate-900/50 rounded-lg px-3 py-2.5 text-xs text-slate-300">
          <span className="font-semibold">{barge.barge}</span>
          {' · '}{barge.tug}
          {' · Port: '}{barge.port || '–'}
          {' · Cargo: '}{fmtNum(planCargo, 3)} MT
          {barge.castoff && <span className="text-slate-500"> · Cast Off: {new Date(barge.castoff).toLocaleString('id-ID')}</span>}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <FormGroup label="FC / Method">
          <select className="form-input" value={form.fc} onChange={e => set('fc', e.target.value)}>
            <option value="">— Pilih FC —</option>
            {FC_LIST.map(fc => <option key={fc}>{fc}</option>)}
          </select>
        </FormGroup>
        <FormGroup label="Anchorage Point">
          <input className="form-input" value={form.anchorage}
            onChange={e => set('anchorage', e.target.value)} />
        </FormGroup>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <FormGroup label="Tiba Anchorage">
          <DateTimeInput id="d-ar" value={form.arrive_anchor} onChange={v => set('arrive_anchor', v)} />
        </FormGroup>
        <FormGroup label="Alongside MV">
          <DateTimeInput id="d-al" value={form.alongside} onChange={v => set('alongside', v)} />
        </FormGroup>
        <FormGroup label="Commenced">
          <DateTimeInput id="d-cm" value={form.commenced} onChange={v => set('commenced', v)} />
        </FormGroup>
        <FormGroup label="Completed">
          <DateTimeInput id="d-cp" value={form.completed} onChange={v => set('completed', v)} />
        </FormGroup>
        <FormGroup label="Cast Off">
          <DateTimeInput id="d-co" value={form.castoff} onChange={v => set('castoff', v)} />
        </FormGroup>
        <FormGroup label="Return Cargo (MT)" hint="Isi jika ada yang tidak jadi discharge">
          <input className="form-input" type="number" step="0.001" value={form.return_cargo}
            onChange={e => set('return_cargo', e.target.value)} placeholder="0" />
        </FormGroup>
      </div>

      <FormGroup label="Remark">
        <textarea className="form-input min-h-[60px] resize-none" placeholder="Catatan FC, kendala, dsb."
          value={form.remark} onChange={e => set('remark', e.target.value)} />
      </FormGroup>

      {/* Calc */}
      {(sailing || wt || h) && (
        <CalcBox rows={[
          { label: 'Sailing Time (jetty → anchorage)', value: sailing ? fmtHours(sailing) : '–' },
          { label: 'Waiting Discharge (tiba → commenced)', value: wt ? fmtHours(wt) : '–' },
          { label: 'Discharging Time', value: h ? fmtHours(h) : '–' },
          { label: 'Discharging Rate (TPH)', value: dr ? fmtNum(dr) + ' TPH' : '–', highlight: true },
          { label: 'Plan Cargo', value: fmtNum(planCargo, 3) + ' MT' },
          { label: 'Return Cargo', value: rc > 0 ? fmtNum(rc, 3) + ' MT' : '0 MT' },
          { label: 'Actual Discharged', value: fmtNum(actual, 3) + ' MT', highlight: rc === 0 },
        ]} />
      )}

      <div className="flex gap-3 justify-end pt-2">
        <button type="button" onClick={onCancel} className="btn-ghost text-sm">Batal</button>
        <button type="submit" disabled={saving} className="btn-primary text-sm flex items-center gap-2">
          {saving && <Loader2 className="w-4 h-4 animate-spin" />}
          {saving ? 'Menyimpan...' : 'Simpan Discharging'}
        </button>
      </div>
    </form>
  )
}
