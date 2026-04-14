// types/index.ts

export type VesselStatus = 'planned' | 'loading' | 'completed'
export type BargeType = 'preload' | 'rc'
export type BargeStatus = 'planned' | 'loading' | 'done' | 'wait'
export type Port = 'SDJ' | 'RMK' | 'WBS' | 'FMS'
export type CargoType = 'transhipment' | 'domestic'

export interface Vessel {
  id: string
  name: string
  buyer: string
  laycan: string | null
  domeks: 'EKSPORT' | 'DOMESTIK'
  stowage: number | null
  lr: number | null
  fc: string | null
  surveyor: string | null
  agent: string | null
  nor: string | null
  comm_load: string | null
  laytime: string | null
  dem: string | null
  rc_from: string | null
  status: VesselStatus
  created_by: string | null
  created_at: string
  updated_at: string
  // Relations (joined)
  barges?: Barge[]
  discharges?: Discharge[]
}

export interface Barge {
  id: string
  vessel_id: string
  type: BargeType
  tug: string
  barge: string
  port: Port | null
  laycan: string | null
  plan: number | null
  actual: number | null
  lr: number | null
  gandus: string | null
  alongside: string | null
  commenced: string | null
  completed: string | null
  castoff: string | null
  rc_from: string | null
  status: BargeStatus
  sort_order: number
  created_by: string | null
  created_at: string
  updated_at: string
}

export interface Discharge {
  id: string
  vessel_id: string
  barge_id: string
  fc: string | null
  anchorage: string | null
  arrive_anchor: string | null
  alongside: string | null
  commenced: string | null
  completed: string | null
  castoff: string | null
  plan_cargo: number | null
  return_cargo: number | null
  actual: number | null
  sailing_time: number | null
  dr: number | null
  remark: string | null
  created_by: string | null
  created_at: string
  updated_at: string
}

export interface DomesticTrip {
  id: string
  tug: string
  barge: string
  port: Port | null
  commenced: string | null
  completed: string | null
  castoff: string | null
  plan: number | null
  actual: number | null
  lr: number | null
  destination: string | null
  si_no: string | null
  created_by: string | null
  created_at: string
}

// Form types
export interface VesselFormData {
  name: string
  buyer: string
  laycan: string
  domeks: 'EKSPORT' | 'DOMESTIK'
  stowage: string
  lr: string
  fc: string
  surveyor: string
  agent: string
  nor: string
  comm_load: string
  laytime: string
  rc_from: string
  rc_amount: string
}

export interface BargeFormData {
  type: BargeType
  tug: string
  barge: string
  port: Port | ''
  laycan: string
  plan: string
  gandus: string
  alongside: string
  commenced: string
  completed: string
  castoff: string
  actual: string
  rc_from: string
}

export interface DischargeFormData {
  fc: string
  anchorage: string
  arrive_anchor: string
  alongside: string
  commenced: string
  completed: string
  castoff: string
  return_cargo: string
  remark: string
}

export interface DomesticFormData {
  tug: string
  barge: string
  port: Port | ''
  commenced: string
  completed: string
  castoff: string
  plan: string
  actual: string
  destination: string
  si_no: string
}

// Master barge data
export interface MasterBarge {
  tug: string
  barge: string
  owner: 'MBP' | 'BAS' | 'BBS'
  ton: number
}
