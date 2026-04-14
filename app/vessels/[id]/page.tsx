'use client'
// app/vessels/[id]/page.tsx

import { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useVessels } from '@/hooks/useVessels'
import {
  Loader, EmptyState, ProgressBar, PortPill, StatusPill,
  Modal, FormGroup, DateTimeInput, CalcBox
} from '@/components/ui'
import BargeForm from '@/components/forms/BargeForm'
import DischargeForm from '@/components/forms/DischargeForm'
import LRChart from '@/components/charts/LRChart'
import DRChart from '@/components/charts/DRChart'
import { fmtNum, fmtDT, STATUS_STYLES, STATUS_LABELS, cn, FC_LIST } from '@/lib/utils'
import { updateVesselStatus, updateVessel, deleteVessel } from '@/lib/api'
import toast from 'react-hot-toast'
import Link from 'next/link'
import { ChevronLeft, Edit, Plus, Printer, Trash2, Loader2 } from 'lucide-react'
import type { Barge, Discharge, VesselFormData } from '@/types'

export default function VesselDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const { vessels, isLoading, refresh } = useVessels()

  const [addBargeOpen, setAddBargeOpen]   = useState(false)
  const [addRCOpen, setAddRCOpen]         = useState(false)
  const [editBarge, setEditBarge]         = useState<Barge | null>(null)
  const [dischargeOpen, setDischargeOpen] = useState<Barge | null>(null)
  const [editDis, setEditDis]             = useState<Discharge | null>(null)
  const [editMVOpen, setEditMVOpen]       = useState(false)
  const [editForm, setEditForm]           = useState<Partial<VesselFormData>>({})
  const [savingMV, setSavingMV]           = useState(false)

  const mv = vessels.find(v => v.id === id)

  if (isLoading) return <Loader />
  if (!mv) return (
    <EmptyState icon="🚢" title="Vessel tidak ditemukan"
      action={<Link href="/vessels" className="btn-ghost">← Kembali</Link>} />
  )

  // After this point TypeScript knows mv is defined
  const vessel = mv  // narrowed: Vessel (not undefined)

  const barges     = vessel.barges || []
  const preBarges  = barges.filter(b => b.type !== 'rc')
  const rcBarges   = barges.filter(b => b.type === 'rc')
  const discharges = vessel.discharges || []
  const sp         = vessel.stowage || 0
  const rcTotal    = rcBarges.reduce((a, b) => a + (b.plan || 0), 0)
  const loaded     = preBarges.reduce((a, b) => a + (b.actual || 0), 0) + rcTotal
  const discharged = discharges.reduce((a, d) => a + (d.actual || 0), 0)
  const pp         = sp > 0 ? Math.min(loaded / sp * 100, 115) : 0
  const dp         = sp > 0 ? Math.min(discharged / sp * 100, 100) : 0

  function openEditMV() {
    if (!vessel) return
    setEditForm({
      name: vessel.name, buyer: vessel.buyer,
      laycan: vessel.laycan || '', domeks: vessel.domeks || 'EKSPORT',
      stowage: vessel.stowage?.toString() || '', lr: vessel.lr?.toString() || '',
      fc: vessel.fc || '', surveyor: vessel.surveyor || 'SUCOFINDO',
      agent: vessel.agent || '', nor: vessel.nor?.slice(0,16) || '',
      comm_load: vessel.comm_load?.slice(0,16) || '',
      laytime: vessel.laytime?.slice(0,16) || '', rc_from: vessel.rc_from || '',
    })
    setEditMVOpen(true)
  }

  async function handleSaveEditMV() {
    setSavingMV(true)
    try {
      await updateVessel(id, editForm)
      await refresh()
      setEditMVOpen(false)
      toast.success('Info MV diperbarui ✓')
    } catch (err: any) { toast.error(err.message) }
    finally { setSavingMV(false) }
  }

  async function handleSetStatus(status: string) {
    if (!vessel) return
    try {
      await updateVesselStatus(id, status)
      await refresh()
      toast.success('Status: ' + status)
    } catch (err: any) { toast.error(err.message) }
  }

  async function handleDelete() {
    if (!vessel) return
    if (!confirm('Hapus MV ini? Semua data barge & discharge akan hilang.')) return
    try {
      await deleteVessel(id)
      toast.success('MV dihapus')
      router.push('/vessels')
    } catch (err: any) { toast.error(err.message) }
  }

  function setF(k: keyof VesselFormData, v: string) {
    setEditForm(prev => ({ ...prev, [k]: v }))
  }

  const alreadyDischarged = (bargeId: string) =>
    discharges.some(d => d.barge_id === bargeId)

  return (
    <div className="space-y-5 pb-10">

      {/* TOP BAR */}
      <div className="flex items-start gap-3">
        <Link href="/vessels" className="text-slate-400 hover:text-white mt-0.5 flex-shrink-0">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <div className="flex-1 min-w-0">
          <h1 className="font-bold text-gold-light truncate">{vessel.name}</h1>
          <p className="text-xs text-slate-400">{vessel.buyer} · {vessel.laycan}</p>
        </div>
        <div className="flex gap-2 flex-shrink-0">
          <button onClick={openEditMV} className="btn-ghost text-xs flex items-center gap-1.5">
            <Edit className="w-3.5 h-3.5" /> Edit
          </button>
          <button onClick={() => window.print()} className="btn-ghost text-xs flex items-center gap-1.5">
            <Printer className="w-3.5 h-3.5" /> PDF
          </button>
        </div>
      </div>

      {/* INFO VESSEL */}
      <div className="card p-4">
        <div className="flex items-center justify-between mb-3">
          <p className="section-label">📋 Info Vessel</p>
          <StatusPill status={vessel.status || 'planned'} />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-3">
          {([
            ['Buyer',        vessel.buyer],
            ['Dom/Eks',      vessel.domeks || 'EKSPORT'],
            ['Surveyor',     vessel.surveyor || '–'],
            ['FC / Method',  vessel.fc || '–'],
            ['Stowage Plan', fmtNum(sp) + ' MT'],
            ['Loading Rate', vessel.lr ? fmtNum(vessel.lr) + ' TPH' : '–'],
            ['Laycan',       vessel.laycan || '–'],
            ['NOR / ETA',    fmtDT(vessel.nor)],
            ['Commence',     fmtDT(vessel.comm_load)],
            ['Laytime Exp.', fmtDT(vessel.laytime)],
            ['Agent',        vessel.agent || '–'],
            ['Dem/Desp',     vessel.dem || '–'],
          ] as [string, string][]).map(([l, v]) => (
            <div key={l}>
              <p className="text-[9px] text-slate-500 uppercase tracking-wide">{l}</p>
              <p className="text-xs font-semibold mt-0.5 truncate">{v}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 space-y-2 pt-4 border-t border-white/5">
          <ProgressBar value={loaded} max={sp}
            color={pp >= 100 ? '#16A34A' : '#1D6FA4'}
            label="Preloading"
            sublabel={`${fmtNum(loaded)} / ${fmtNum(sp)} MT (${pp.toFixed(1)}%)`} />
          <ProgressBar value={discharged} max={sp} color="#15803D"
            label="Discharging"
            sublabel={`${fmtNum(discharged)} / ${fmtNum(sp)} MT (${dp.toFixed(1)}%)`} />
        </div>
      </div>

      {/* PRELOADING TABLE */}
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
          <div>
            <p className="section-label">⛵ Preloading — Jetty</p>
            <p className="text-[10px] text-slate-400 mt-0.5">
              {preBarges.length} barge · {preBarges.filter(b => b.actual).length} done
            </p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setAddRCOpen(true)} className="btn-ghost text-[11px] px-2 py-1.5">
              + RC
            </button>
            <button onClick={() => setAddBargeOpen(true)}
              className="btn-primary text-[11px] flex items-center gap-1 px-3 py-1.5">
              <Plus className="w-3 h-3" /> Barge
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-slate-900/50">
                {['#','TB / BG','Port','Laycan','Commenced','Completed','Cast Off',
                  'Plan MT','Aktual MT','LR TPH','Status',''].map(h => (
                  <th key={h} className="px-3 py-2.5 text-left text-[9px] text-slate-400 font-semibold uppercase tracking-wider whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {barges.length === 0 && (
                <tr><td colSpan={12} className="px-4 py-10 text-center text-slate-500 text-xs">
                  Belum ada barge. Klik "+ Barge" untuk mulai.
                </td></tr>
              )}
              {barges.map((b, i) => {
                const isRC = b.type === 'rc'
                return (
                  <tr key={b.id} className="border-t border-white/5 hover:bg-white/[0.02]">
                    <td className="px-3 py-2.5">
                      <span className={cn(
                        'inline-flex items-center justify-center w-5 h-5 rounded-full text-[9px] font-bold',
                        isRC ? 'bg-gold text-navy' : 'bg-slate-800 text-gold'
                      )}>{isRC ? 'RC' : i + 1}</span>
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <p className="font-semibold">{b.barge}</p>
                      <p className="text-[10px] text-slate-500">{b.tug}</p>
                    </td>
                    <td className="px-3 py-2.5"><PortPill port={b.port as any} /></td>
                    <td className="px-3 py-2.5 text-slate-400 whitespace-nowrap">{b.laycan || '–'}</td>
                    <td className="px-3 py-2.5 whitespace-nowrap text-slate-300">{fmtDT(b.commenced)}</td>
                    <td className="px-3 py-2.5 whitespace-nowrap text-slate-300">{fmtDT(b.completed)}</td>
                    <td className="px-3 py-2.5 whitespace-nowrap text-slate-300">{fmtDT(b.castoff)}</td>
                    <td className="px-3 py-2.5 text-right">{fmtNum(b.plan)}</td>
                    <td className="px-3 py-2.5 text-right font-semibold">{b.actual ? fmtNum(b.actual, 3) : '–'}</td>
                    <td className="px-3 py-2.5 text-right text-gold font-semibold">{b.lr ? fmtNum(b.lr) : '–'}</td>
                    <td className="px-3 py-2.5"><StatusPill status={b.status} /></td>
                    <td className="px-3 py-2.5">
                      <div className="flex gap-1.5 justify-end">
                        <button onClick={() => setEditBarge(b)}
                          className="px-2 py-1 text-[10px] bg-slate-800 hover:bg-slate-700 rounded text-slate-300 transition-colors">
                          Edit
                        </button>
                        {!isRC && b.status === 'done' && !alreadyDischarged(b.id) && (
                          <button onClick={() => setDischargeOpen(b)}
                            className="px-2 py-1 text-[10px] bg-green-900/40 hover:bg-green-900/60 rounded text-green-300 transition-colors">
                            ⚓ Dis
                          </button>
                        )}
                        {!isRC && alreadyDischarged(b.id) && (
                          <span className="pill text-[9px] bg-green-900/30 text-green-400 border-green-700/30">✓ Dis</span>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
            {barges.length > 0 && (
              <tfoot>
                <tr className="bg-slate-900/40 border-t-2 border-white/10">
                  <td colSpan={7} className="px-3 py-2 text-right text-[9px] text-slate-400 font-semibold uppercase">Total</td>
                  <td className="px-3 py-2 text-right text-xs font-bold">{fmtNum(barges.reduce((a,b) => a+(b.plan||0),0))}</td>
                  <td className="px-3 py-2 text-right text-xs font-bold text-gold">{fmtNum(loaded,0)} MT</td>
                  <td colSpan={3} />
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>

      {/* LR CHART */}
      {preBarges.filter(b => b.lr).length > 0 && (
        <div className="card p-4">
          <p className="section-label mb-1">📊 Loading Rate per Barge per Jetty</p>
          <p className="text-[10px] text-slate-400 mb-3">TPH · Garis = target {fmtNum(vessel.lr || 0)} TPH</p>
          <LRChart barges={preBarges} targetLR={vessel.lr || 0} />
        </div>
      )}

      {/* DISCHARGING TABLE */}
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
          <div>
            <p className="section-label">⚓ Discharging — Anchorage</p>
            <p className="text-[10px] text-slate-400 mt-0.5">{discharges.length} record</p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-slate-900/50">
                {['Barge','FC','Commenced','Completed','Aktual MT','DR TPH','Remark',''].map(h => (
                  <th key={h} className="px-3 py-2.5 text-left text-[9px] text-slate-400 font-semibold uppercase tracking-wider whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {discharges.length === 0 && (
                <tr><td colSpan={8} className="px-4 py-10 text-center text-slate-500 text-xs">
                  Belum ada discharging. Klik ⚓ Dis pada baris barge yang status Done.
                </td></tr>
              )}
              {discharges.map(d => {
                const barge = barges.find(b => b.id === d.barge_id)
                return (
                  <tr key={d.id} className="border-t border-white/5 hover:bg-white/[0.02]">
                    <td className="px-3 py-2.5 font-semibold whitespace-nowrap">{barge?.barge || '–'}</td>
                    <td className="px-3 py-2.5 text-purple-300 whitespace-nowrap">{d.fc || '–'}</td>
                    <td className="px-3 py-2.5 text-slate-300 whitespace-nowrap">{fmtDT(d.commenced)}</td>
                    <td className="px-3 py-2.5 text-slate-300 whitespace-nowrap">{fmtDT(d.completed)}</td>
                    <td className="px-3 py-2.5 font-semibold">{d.actual ? fmtNum(d.actual,3)+' MT' : '–'}</td>
                    <td className="px-3 py-2.5 text-gold font-semibold">{d.dr ? fmtNum(d.dr)+' TPH' : '–'}</td>
                    <td className="px-3 py-2.5 text-slate-400 max-w-[120px] truncate">{d.remark || '–'}</td>
                    <td className="px-3 py-2.5">
                      <button onClick={() => setEditDis(d)}
                        className="px-2 py-1 text-[10px] bg-slate-800 hover:bg-slate-700 rounded text-slate-300 transition-colors">
                        Edit
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* DR CHART */}
      {discharges.filter(d => d.dr).length > 0 && (
        <div className="card p-4">
          <p className="section-label mb-1">📊 Discharging Rate per FC</p>
          <p className="text-[10px] text-slate-400 mb-3">TPH · warna = FC yang digunakan</p>
          <DRChart discharges={discharges} barges={barges} />
        </div>
      )}

      {/* STATUS ACTIONS */}
      <div className="card p-4">
        <p className="section-label mb-3">⚙ Status & Aksi</p>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => handleSetStatus('loading')} className="btn-ghost text-xs">Set: Loading</button>
          <button onClick={() => handleSetStatus('completed')} className="btn-ghost text-xs">Set: Completed</button>
          <button onClick={handleDelete} className="btn-danger text-xs flex items-center gap-1.5 ml-auto">
            <Trash2 className="w-3.5 h-3.5" /> Hapus MV
          </button>
        </div>
      </div>

      {/* ── MODALS ── */}

      {/* Edit MV Info */}
      <Modal open={editMVOpen} onClose={() => setEditMVOpen(false)} title="✏️ Edit Info Vessel"
        footer={
          <>
            <button onClick={() => setEditMVOpen(false)} className="btn-ghost text-sm">Batal</button>
            <button onClick={handleSaveEditMV} disabled={savingMV}
              className="btn-primary text-sm flex items-center gap-2">
              {savingMV && <Loader2 className="w-4 h-4 animate-spin" />}
              {savingMV ? 'Menyimpan...' : 'Update'}
            </button>
          </>
        }
      >
        <div className="grid grid-cols-2 gap-3">
          <FormGroup label="Nama MV"><input className="form-input" value={editForm.name||''} onChange={e=>setF('name',e.target.value)} /></FormGroup>
          <FormGroup label="Buyer"><input className="form-input" value={editForm.buyer||''} onChange={e=>setF('buyer',e.target.value)} /></FormGroup>
          <FormGroup label="Laycan"><input className="form-input" value={editForm.laycan||''} onChange={e=>setF('laycan',e.target.value)} /></FormGroup>
          <FormGroup label="Dom/Eks"><select className="form-input" value={editForm.domeks||'EKSPORT'} onChange={e=>setF('domeks',e.target.value)}><option value="EKSPORT">EKSPORT</option><option value="DOMESTIK">DOMESTIK</option></select></FormGroup>
          <FormGroup label="Stowage (MT)"><input className="form-input" type="number" value={editForm.stowage||''} onChange={e=>setF('stowage',e.target.value)} /></FormGroup>
          <FormGroup label="LR (TPH)"><input className="form-input" type="number" value={editForm.lr||''} onChange={e=>setF('lr',e.target.value)} /></FormGroup>
          <FormGroup label="FC / Method"><select className="form-input" value={editForm.fc||''} onChange={e=>setF('fc',e.target.value)}><option value="">— Pilih —</option>{FC_LIST.map(fc=><option key={fc}>{fc}</option>)}</select></FormGroup>
          <FormGroup label="Surveyor"><select className="form-input" value={editForm.surveyor||'SUCOFINDO'} onChange={e=>setF('surveyor',e.target.value)}><option>SUCOFINDO</option><option>GEOSERVICES</option><option>INTERTEK</option></select></FormGroup>
          <FormGroup label="NOR / ETA"><DateTimeInput id="enor" value={editForm.nor||''} onChange={v=>setF('nor',v)} /></FormGroup>
          <FormGroup label="Commence"><DateTimeInput id="eco" value={editForm.comm_load||''} onChange={v=>setF('comm_load',v)} /></FormGroup>
          <FormGroup label="Laytime Exp."><DateTimeInput id="elt" value={editForm.laytime||''} onChange={v=>setF('laytime',v)} /></FormGroup>
          <FormGroup label="Agent"><input className="form-input" value={editForm.agent||''} onChange={e=>setF('agent',e.target.value)} /></FormGroup>
        </div>
      </Modal>

      {/* Add Barge */}
      <Modal open={addBargeOpen||!!editBarge} onClose={()=>{setAddBargeOpen(false);setEditBarge(null)}}
        title={editBarge ? `Edit — ${editBarge.barge}` : '⛵ Tambah Barge'}>
        <BargeForm vesselId={id} existingBarge={editBarge} initialType="preload"
          sortOrder={barges.length}
          onSaved={async()=>{setAddBargeOpen(false);setEditBarge(null);await refresh();toast.success('Barge disimpan ✓')}}
          onCancel={()=>{setAddBargeOpen(false);setEditBarge(null)}} />
      </Modal>

      {/* Add RC */}
      <Modal open={addRCOpen} onClose={()=>setAddRCOpen(false)} title="↩ Tambah Return Cargo">
        <BargeForm vesselId={id} existingBarge={null} initialType="rc"
          sortOrder={barges.length}
          onSaved={async()=>{setAddRCOpen(false);await refresh();toast.success('RC ditambahkan ✓')}}
          onCancel={()=>setAddRCOpen(false)} />
      </Modal>

      {/* Discharge */}
      <Modal open={!!dischargeOpen||!!editDis} onClose={()=>{setDischargeOpen(null);setEditDis(null)}}
        title={editDis ? 'Edit Discharging' : '⚓ Input Discharging'}>
        <DischargeForm vesselId={id}
          barge={dischargeOpen || barges.find(b=>b.id===editDis?.barge_id) || null}
          existingDischarge={editDis}
          onSaved={async()=>{setDischargeOpen(null);setEditDis(null);await refresh();toast.success('Discharging disimpan ✓')}}
          onCancel={()=>{setDischargeOpen(null);setEditDis(null)}} />
      </Modal>
    </div>
  )
}
