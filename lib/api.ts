// lib/api.ts
// Semua query ke Supabase ada di sini — single source of truth

import { createClient } from '@/lib/supabase/client'
import type {
  Vessel, Barge, Discharge, DomesticTrip,
  VesselFormData, BargeFormData, DischargeFormData, DomesticFormData
} from '@/types'
import { calcLR, durationHours } from '@/lib/utils'

const sb = () => createClient()

// ── VESSELS ──────────────────────────────────────────────────

export async function fetchVessels(): Promise<Vessel[]> {
  const { data, error } = await sb()
    .from('vessels')
    .select(`
      *,
      barges ( * ),
      discharges ( * )
    `)
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)

  return (data || []).map((v: any) => ({
    ...v,
    barges: (v.barges || []).sort((a: Barge, b: Barge) => a.sort_order - b.sort_order),
    discharges: v.discharges || [],
  }))
}

export async function createVessel(form: VesselFormData, userId: string): Promise<string> {
  const { data, error } = await sb()
    .from('vessels')
    .insert({
      name: form.name,
      buyer: form.buyer,
      laycan: form.laycan || null,
      domeks: form.domeks,
      stowage: form.stowage ? parseFloat(form.stowage) : null,
      lr: form.lr ? parseFloat(form.lr) : null,
      fc: form.fc || null,
      surveyor: form.surveyor || null,
      agent: form.agent || null,
      nor: form.nor || null,
      comm_load: form.comm_load || null,
      laytime: form.laytime || null,
      rc_from: form.rc_from || null,
      status: 'planned',
      created_by: userId,
    })
    .select('id')
    .single()

  if (error) throw new Error(error.message)
  return data.id
}

export async function updateVessel(id: string, form: Partial<VesselFormData>): Promise<void> {
  const payload: Record<string, any> = {}
  if (form.name !== undefined)      payload.name = form.name
  if (form.buyer !== undefined)     payload.buyer = form.buyer
  if (form.laycan !== undefined)    payload.laycan = form.laycan || null
  if (form.domeks !== undefined)    payload.domeks = form.domeks
  if (form.stowage !== undefined)   payload.stowage = form.stowage ? parseFloat(form.stowage) : null
  if (form.lr !== undefined)        payload.lr = form.lr ? parseFloat(form.lr) : null
  if (form.fc !== undefined)        payload.fc = form.fc || null
  if (form.surveyor !== undefined)  payload.surveyor = form.surveyor || null
  if (form.agent !== undefined)     payload.agent = form.agent || null
  if (form.nor !== undefined)       payload.nor = form.nor || null
  if (form.comm_load !== undefined) payload.comm_load = form.comm_load || null
  if (form.laytime !== undefined)   payload.laytime = form.laytime || null
  if (form.rc_from !== undefined)   payload.rc_from = form.rc_from || null

  const { error } = await sb().from('vessels').update(payload).eq('id', id)
  if (error) throw new Error(error.message)
}

export async function updateVesselStatus(id: string, status: string): Promise<void> {
  const { error } = await sb().from('vessels').update({ status }).eq('id', id)
  if (error) throw new Error(error.message)
}

export async function deleteVessel(id: string): Promise<void> {
  const { error } = await sb().from('vessels').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

// ── BARGES ───────────────────────────────────────────────────

export async function createBarge(
  vesselId: string,
  form: BargeFormData,
  sortOrder: number,
  userId: string
): Promise<string> {
  const commenced = form.commenced || null
  const completed = form.completed || null
  const actual = form.actual ? parseFloat(form.actual) : null
  const plan = form.plan ? parseFloat(form.plan) : null
  const lr = calcLR(actual ?? plan, commenced, completed)

  let status: string = 'planned'
  if (completed && actual) status = 'done'
  else if (commenced) status = 'loading'

  const { data, error } = await sb()
    .from('barges')
    .insert({
      vessel_id: vesselId,
      type: form.type,
      tug: form.tug,
      barge: form.barge,
      port: form.port || null,
      laycan: form.laycan || null,
      plan,
      actual,
      lr,
      gandus: form.gandus || null,
      alongside: form.alongside || null,
      commenced,
      completed,
      castoff: form.castoff || null,
      rc_from: form.rc_from || null,
      status,
      sort_order: sortOrder,
      created_by: userId,
    })
    .select('id')
    .single()

  if (error) throw new Error(error.message)
  return data.id
}

export async function updateBarge(id: string, form: BargeFormData): Promise<void> {
  const commenced = form.commenced || null
  const completed = form.completed || null
  const actual = form.actual ? parseFloat(form.actual) : null
  const plan = form.plan ? parseFloat(form.plan) : null
  const lr = calcLR(actual ?? plan, commenced, completed)

  let status: string = 'planned'
  if (completed && actual) status = 'done'
  else if (commenced) status = 'loading'

  const { error } = await sb()
    .from('barges')
    .update({
      tug: form.tug,
      barge: form.barge,
      port: form.port || null,
      laycan: form.laycan || null,
      plan,
      actual,
      lr,
      gandus: form.gandus || null,
      alongside: form.alongside || null,
      commenced,
      completed,
      castoff: form.castoff || null,
      rc_from: form.rc_from || null,
      status,
    })
    .eq('id', id)

  if (error) throw new Error(error.message)
}

// ── DISCHARGES ───────────────────────────────────────────────

export async function createDischarge(
  vesselId: string,
  bargeId: string,
  form: DischargeFormData,
  planCargo: number,
  barge: Barge,
  userId: string
): Promise<string> {
  const commenced = form.commenced || null
  const completed = form.completed || null
  const returnCargo = form.return_cargo ? parseFloat(form.return_cargo) : 0
  const actual = planCargo - returnCargo
  const h = durationHours(commenced, completed)
  const dr = h && h > 0 ? Math.round(actual / h) : null
  const sailing = barge.castoff && form.arrive_anchor
    ? durationHours(barge.castoff, form.arrive_anchor)
    : null

  const { data, error } = await sb()
    .from('discharges')
    .insert({
      vessel_id: vesselId,
      barge_id: bargeId,
      fc: form.fc || null,
      anchorage: form.anchorage || 'Banyuasin Anchorage',
      arrive_anchor: form.arrive_anchor || null,
      alongside: form.alongside || null,
      commenced,
      completed,
      castoff: form.castoff || null,
      plan_cargo: planCargo,
      return_cargo: returnCargo,
      actual,
      sailing_time: sailing,
      dr,
      remark: form.remark || null,
      created_by: userId,
    })
    .select('id')
    .single()

  if (error) throw new Error(error.message)
  return data.id
}

export async function updateDischarge(
  id: string,
  form: DischargeFormData,
  planCargo: number,
  barge: Barge
): Promise<void> {
  const commenced = form.commenced || null
  const completed = form.completed || null
  const returnCargo = form.return_cargo ? parseFloat(form.return_cargo) : 0
  const actual = planCargo - returnCargo
  const h = durationHours(commenced, completed)
  const dr = h && h > 0 ? Math.round(actual / h) : null
  const sailing = barge.castoff && form.arrive_anchor
    ? durationHours(barge.castoff, form.arrive_anchor)
    : null

  const { error } = await sb()
    .from('discharges')
    .update({
      fc: form.fc || null,
      anchorage: form.anchorage || null,
      arrive_anchor: form.arrive_anchor || null,
      alongside: form.alongside || null,
      commenced,
      completed,
      castoff: form.castoff || null,
      return_cargo: returnCargo,
      actual,
      sailing_time: sailing,
      dr,
      remark: form.remark || null,
    })
    .eq('id', id)

  if (error) throw new Error(error.message)
}

// ── DOMESTIC ─────────────────────────────────────────────────

export async function fetchDomesticTrips(): Promise<DomesticTrip[]> {
  const { data, error } = await sb()
    .from('domestic_trips')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100)

  if (error) throw new Error(error.message)
  return data || []
}

export async function createDomesticTrip(
  form: DomesticFormData,
  userId: string
): Promise<string> {
  const commenced = form.commenced || null
  const completed = form.completed || null
  const actual = form.actual ? parseFloat(form.actual) : null
  const h = durationHours(commenced, completed)
  const lr = h && h > 0 && actual ? Math.round(actual / h) : null

  const { data, error } = await sb()
    .from('domestic_trips')
    .insert({
      tug: form.tug,
      barge: form.barge,
      port: form.port || null,
      commenced,
      completed,
      castoff: form.castoff || null,
      plan: form.plan ? parseFloat(form.plan) : null,
      actual,
      lr,
      destination: form.destination || null,
      si_no: form.si_no || null,
      created_by: userId,
    })
    .select('id')
    .single()

  if (error) throw new Error(error.message)
  return data.id
}
