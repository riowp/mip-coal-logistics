'use client'
// app/vessels/new/page.tsx

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { createVessel, createBarge } from '@/lib/api'
import { FormGroup, DateTimeInput } from '@/components/ui'
import { FC_LIST } from '@/lib/utils'
import toast from 'react-hot-toast'
import { Loader2, ChevronLeft } from 'lucide-react'
import Link from 'next/link'
import type { VesselFormData } from '@/types'

const EMPTY: VesselFormData = {
  name: '', buyer: '', laycan: '', domeks: 'EKSPORT',
  stowage: '', lr: '', fc: '', surveyor: 'SUCOFINDO',
  agent: '', nor: '', comm_load: '', laytime: '',
  rc_from: '', rc_amount: '',
}

export default function NewVesselPage() {
  const router = useRouter()
  const [form, setForm] = useState<VesselFormData>(EMPTY)
  const [saving, setSaving] = useState(false)

  function set(field: keyof VesselFormData, value: string) {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name) { toast.error('Nama MV wajib diisi'); return }
    if (!form.buyer) { toast.error('Buyer wajib diisi'); return }
    if (!form.stowage) { toast.error('Stowage plan wajib diisi'); return }

    setSaving(true)
    try {
      const sb = createClient()
      const { data: { user } } = await sb.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const mvId = await createVessel(form, user.id)

      // Tambah Return Cargo jika ada
      if (form.rc_amount && parseFloat(form.rc_amount) > 0) {
        await createBarge(mvId, {
          type: 'rc',
          tug: form.rc_from || '–',
          barge: 'Return Cargo',
          port: '',
          laycan: '',
          plan: form.rc_amount,
          gandus: '', alongside: '', commenced: '',
          completed: '', castoff: '', actual: '',
          rc_from: form.rc_from,
        }, 0, user.id)
      }

      toast.success('MV berhasil dibuat!')
      router.push(`/vessels/${mvId}`)
    } catch (err: any) {
      toast.error('Gagal: ' + err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-2xl space-y-5">
      <div className="flex items-center gap-3">
        <Link href="/vessels" className="text-slate-400 hover:text-white transition-colors">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-lg font-bold">Buat MV Baru</h1>
          <p className="text-xs text-slate-400 mt-0.5">Isi data vessel dan commercial info</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Identitas */}
        <div className="card p-5 space-y-4">
          <p className="section-label">📋 Identitas Vessel</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormGroup label="Nama MV" required>
              <input className="form-input" placeholder="MV. BULK MANARA"
                value={form.name} onChange={e => set('name', e.target.value)} />
            </FormGroup>
            <FormGroup label="Buyer" required>
              <input className="form-input" placeholder="GBP, GNP, SHL..."
                value={form.buyer} onChange={e => set('buyer', e.target.value)} />
            </FormGroup>
            <FormGroup label="Dom / Eks">
              <select className="form-input" value={form.domeks}
                onChange={e => set('domeks', e.target.value as any)}>
                <option value="EKSPORT">EKSPORT</option>
                <option value="DOMESTIK">DOMESTIK</option>
              </select>
            </FormGroup>
            <FormGroup label="Surveyor">
              <select className="form-input" value={form.surveyor}
                onChange={e => set('surveyor', e.target.value)}>
                <option>SUCOFINDO</option>
                <option>GEOSERVICES</option>
                <option>INTERTEK</option>
              </select>
            </FormGroup>
            <FormGroup label="FC / Method Discharge">
              <select className="form-input" value={form.fc}
                onChange={e => set('fc', e.target.value)}>
                <option value="">— Pilih FC —</option>
                {FC_LIST.map(fc => <option key={fc}>{fc}</option>)}
              </select>
            </FormGroup>
            <FormGroup label="Agent">
              <input className="form-input" placeholder="Nama agent"
                value={form.agent} onChange={e => set('agent', e.target.value)} />
            </FormGroup>
          </div>
        </div>

        {/* Commercial */}
        <div className="card p-5 space-y-4">
          <p className="section-label">📦 Commercial & Laytime</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormGroup label="Stowage Plan (MT)" required>
              <input className="form-input" type="number" placeholder="53700"
                value={form.stowage} onChange={e => set('stowage', e.target.value)} />
            </FormGroup>
            <FormGroup label="Loading Rate (TPH)">
              <input className="form-input" type="number" placeholder="10000"
                value={form.lr} onChange={e => set('lr', e.target.value)} />
            </FormGroup>
            <FormGroup label="Laycan">
              <input className="form-input" placeholder="9 - 18 APR 2026"
                value={form.laycan} onChange={e => set('laycan', e.target.value)} />
            </FormGroup>
          </div>
        </div>

        {/* Timeline */}
        <div className="card p-5 space-y-4">
          <p className="section-label">⏱ Timeline</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormGroup label="ETA / NOR">
              <DateTimeInput id="nor" value={form.nor} onChange={v => set('nor', v)} />
            </FormGroup>
            <FormGroup label="Commence Loading">
              <DateTimeInput id="comm_load" value={form.comm_load} onChange={v => set('comm_load', v)} />
            </FormGroup>
            <FormGroup label="Laytime Expired">
              <DateTimeInput id="laytime" value={form.laytime} onChange={v => set('laytime', v)} />
            </FormGroup>
          </div>
        </div>

        {/* Return Cargo */}
        <div className="card p-5 space-y-4">
          <p className="section-label">↩ Return Cargo (opsional)</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormGroup label="RC dari MV">
              <input className="form-input" placeholder="Nama MV asal RC"
                value={form.rc_from} onChange={e => set('rc_from', e.target.value)} />
            </FormGroup>
            <FormGroup label="Jumlah RC (MT)">
              <input className="form-input" type="number" placeholder="0"
                value={form.rc_amount} onChange={e => set('rc_amount', e.target.value)} />
            </FormGroup>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 justify-end pb-10">
          <Link href="/vessels" className="btn-ghost">Batal</Link>
          <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            {saving ? 'Menyimpan...' : 'Buat MV & Buka Form'}
          </button>
        </div>
      </form>
    </div>
  )
}
