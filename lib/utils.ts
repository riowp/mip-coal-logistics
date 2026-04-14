// lib/utils.ts
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format, parseISO, differenceInMinutes } from 'date-fns'
import { id } from 'date-fns/locale'

// Tailwind class merger
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Format number Indonesian style
export function fmtNum(n: number | null | undefined, decimals = 0): string {
  if (n === null || n === undefined) return '–'
  return Number(n).toLocaleString('id-ID', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
}

// Format MT tonnage
export function fmtMT(n: number | null | undefined, decimals = 0): string {
  if (n === null || n === undefined) return '–'
  return fmtNum(n, decimals) + ' MT'
}

// Format datetime
export function fmtDT(dt: string | null | undefined): string {
  if (!dt) return '–'
  try {
    return format(parseISO(dt), 'dd MMM HH:mm', { locale: id })
  } catch {
    return '–'
  }
}

// Format date only
export function fmtDate(dt: string | null | undefined): string {
  if (!dt) return '–'
  try {
    return format(parseISO(dt), 'dd MMM yyyy', { locale: id })
  } catch {
    return '–'
  }
}

// Format hours
export function fmtHours(h: number | null | undefined): string {
  if (!h || h <= 0) return '–'
  const hours = Math.floor(h)
  const mins = Math.round((h - hours) * 60)
  return `${hours}j${mins ? ` ${mins}m` : ''}`
}

// Calculate loading rate
export function calcLR(
  cargo: number | null,
  commenced: string | null,
  completed: string | null
): number | null {
  if (!cargo || !commenced || !completed) return null
  const hours = differenceInMinutes(parseISO(completed), parseISO(commenced)) / 60
  if (hours <= 0) return null
  return Math.round(cargo / hours)
}

// Calculate duration in hours
export function durationHours(
  from: string | null,
  to: string | null
): number | null {
  if (!from || !to) return null
  const mins = differenceInMinutes(parseISO(to), parseISO(from))
  if (mins <= 0) return null
  return mins / 60
}

// Port color mapping
export const PORT_COLORS: Record<string, string> = {
  SDJ: '#1D6FA4',
  RMK: '#6D28D9',
  WBS: '#15803D',
  FMS: '#B45309',
}

export const PORT_BG: Record<string, string> = {
  SDJ: 'bg-blue-900/30 text-blue-300 border-blue-700/40',
  RMK: 'bg-purple-900/30 text-purple-300 border-purple-700/40',
  WBS: 'bg-green-900/30 text-green-300 border-green-700/40',
  FMS: 'bg-amber-900/30 text-amber-300 border-amber-700/40',
}

export const PORT_NAMES: Record<string, string> = {
  SDJ: 'Swarnadwipa Dermaga Jaya',
  RMK: 'Rantai Mulia Kencana',
  WBS: 'Wahana Bara Sentosa',
  FMS: 'Fortuna Marina Sejahtera',
}

// Status badge styles
export const STATUS_STYLES: Record<string, string> = {
  planned: 'bg-slate-800 text-slate-400 border-slate-600',
  loading: 'bg-blue-900/40 text-blue-300 border-blue-700/40',
  done: 'bg-green-900/40 text-green-300 border-green-700/40',
  wait: 'bg-amber-900/40 text-amber-300 border-amber-700/40',
  completed: 'bg-green-900/40 text-green-300 border-green-700/40',
  rc: 'bg-yellow-900/40 text-yellow-300 border-yellow-700/40',
}

export const STATUS_LABELS: Record<string, string> = {
  planned: 'Planned',
  loading: 'Loading',
  done: 'Done',
  wait: 'Waiting',
  completed: 'Completed',
  rc: 'Return Cargo',
}

// Master barge data
export const BARGE_DB = [
  { tug: 'TB TAJAM',          barge: 'BG MBP 8001',          owner: 'MBP', ton: 7600 },
  { tug: 'TB MBP 2201',       barge: 'BG MBP 9003',           owner: 'MBP', ton: 9600 },
  { tug: 'TB MBP 2202',       barge: 'BG MBP 9002',           owner: 'MBP', ton: 9600 },
  { tug: 'TB MBP 2203',       barge: 'BG MBP 9001',           owner: 'MBP', ton: 9600 },
  { tug: 'TB MBP 2205',       barge: 'BG MBP 9005',           owner: 'MBP', ton: 9600 },
  { tug: 'TB MBP 2206',       barge: 'BG MBP 9006',           owner: 'MBP', ton: 9600 },
  { tug: 'TB KSA 48',         barge: 'BG RMN 389',            owner: 'MBP', ton: 7600 },
  { tug: 'TB KSA 56',         barge: 'BG RMN 361',            owner: 'MBP', ton: 7500 },
  { tug: 'TB MARINA 2210',    barge: 'BG MARINE POWER 3058',  owner: 'BAS', ton: 8800 },
  { tug: 'TB MARINA 2220',    barge: 'BG MARINE POWER 3060',  owner: 'BAS', ton: 8300 },
  { tug: 'TB MARINA 2250',    barge: 'BG MARINE POWER 3071',  owner: 'BAS', ton: 9000 },
  { tug: 'TB LEO POWER 2216', barge: 'BG LEO MARINE 3016',   owner: 'BAS', ton: 8300 },
  { tug: 'TB LEO POWER 2220', barge: 'BG LEO MARINE 3020',   owner: 'BAS', ton: 8300 },
  { tug: 'TB LEO POWER 2223', barge: 'BG LEO MARINE 9001',   owner: 'BAS', ton: 9000 },
  { tug: 'TB WAHANA 2008',    barge: 'BG PSB 3017',           owner: 'BBS', ton: 8300 },
  { tug: 'TB WAHANA 2009',    barge: 'BG ISM 3021',           owner: 'BBS', ton: 8300 },
  { tug: 'TB MICHELLE XI',    barge: 'BG BENAMI XI',          owner: 'BAS', ton: 7500 },
  { tug: 'TB MICHELLE XII',   barge: 'BG BENAMI XII',         owner: 'MBP', ton: 7500 },
  { tug: 'TB LEGASEA 1',      barge: 'BG LEGASEA 3001',       owner: 'BBS', ton: 8800 },
  { tug: 'TB HAMA 001',       barge: 'BG HAMA 8001',          owner: 'BBS', ton: 8000 },
]

export const FC_LIST = [
  'IBU ANNA', 'SIMSON 001',
  'LEO TRANS 1', 'LEO TRANS 2', 'LEO TRANS 3', 'LEO TRANS 7',
  'SELF GEAR',
]
