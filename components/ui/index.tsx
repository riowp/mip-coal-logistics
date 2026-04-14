'use client'
// components/ui/index.tsx — Reusable components

import { cn, PORT_BG, STATUS_STYLES, STATUS_LABELS } from '@/lib/utils'
import type { Port, BargeStatus } from '@/types'
import { Loader2 } from 'lucide-react'

// ── KPI Card ──
export function KpiCard({
  label, value, unit, sub, color = 'gold'
}: {
  label: string
  value: string | number
  unit?: string
  sub?: string
  color?: 'gold' | 'blue' | 'green' | 'amber' | 'purple'
}) {
  const borderColor = {
    gold: 'border-t-gold',
    blue: 'border-t-blue-500',
    green: 'border-t-green-500',
    amber: 'border-t-amber-500',
    purple: 'border-t-purple-500',
  }[color]

  return (
    <div className={cn('card p-4 border-t-2', borderColor)}>
      <p className="text-[10px] text-slate-400 uppercase tracking-wide mb-1">{label}</p>
      <p className="text-2xl font-bold leading-none">
        {value}
        {unit && <span className="text-sm font-normal text-slate-400 ml-1">{unit}</span>}
      </p>
      {sub && <p className="text-[10px] text-slate-500 mt-1.5">{sub}</p>}
    </div>
  )
}

// ── Section Header ──
export function SectionHeader({
  title, subtitle, action
}: {
  title: string
  subtitle?: string
  action?: React.ReactNode
}) {
  return (
    <div className="flex items-start justify-between gap-3 mb-3">
      <div>
        <h2 className="text-sm font-semibold">{title}</h2>
        {subtitle && <p className="text-[10px] text-slate-400 mt-0.5">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

// ── Port Pill ──
export function PortPill({ port }: { port: Port | null | undefined }) {
  if (!port) return <span className="text-slate-500">–</span>
  return (
    <span className={cn('pill', PORT_BG[port] || 'bg-slate-800 text-slate-400 border-slate-600')}>
      {port}
    </span>
  )
}

// ── Status Pill ──
export function StatusPill({ status }: { status: string }) {
  return (
    <span className={cn('pill', STATUS_STYLES[status] || STATUS_STYLES.planned)}>
      {STATUS_LABELS[status] || status}
    </span>
  )
}

// ── Progress Bar ──
export function ProgressBar({
  value, max, color = '#2E86DE', label, sublabel
}: {
  value: number
  max: number
  color?: string
  label?: string
  sublabel?: string
}) {
  const pct = max > 0 ? Math.min((value / max) * 100, 100) : 0

  return (
    <div className="mb-2">
      {(label || sublabel) && (
        <div className="flex justify-between text-[10px] mb-1">
          {label && <span className="text-slate-400">{label}</span>}
          {sublabel && <span className="font-semibold" style={{ color }}>{sublabel}</span>}
        </div>
      )}
      <div className="progress-bar">
        <div
          className="progress-fill"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
    </div>
  )
}

// ── Modal ──
export function Modal({
  open, onClose, title, children, footer
}: {
  open: boolean
  onClose: () => void
  title: string
  children: React.ReactNode
  footer?: React.ReactNode
}) {
  if (!open) return null

  return (
    <div
      className="fixed inset-0 bg-black/70 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="bg-[#182D48] border border-white/10 rounded-t-2xl sm:rounded-2xl
                      w-full sm:max-w-lg max-h-[92vh] flex flex-col animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10 flex-shrink-0">
          <h3 className="font-semibold text-sm">{title}</h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white text-xl leading-none px-1"
          >
            ×
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {children}
        </div>

        {/* Footer */}
        {footer && (
          <div className="flex gap-3 justify-end px-5 py-4 border-t border-white/10 flex-shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  )
}

// ── Form Group ──
export function FormGroup({
  label, required, hint, children
}: {
  label: string
  required?: boolean
  hint?: string
  children: React.ReactNode
}) {
  return (
    <div>
      <label className="form-label">
        {label}
        {required && <span className="text-red-400 ml-0.5">*</span>}
      </label>
      {children}
      {hint && <p className="text-[10px] text-slate-500 mt-1">{hint}</p>}
    </div>
  )
}

// ── DateTime Input with Now button ──
export function DateTimeInput({
  id, value, onChange, className
}: {
  id: string
  value: string
  onChange: (v: string) => void
  className?: string
}) {
  function setNow() {
    const now = new Date()
    now.setSeconds(0, 0)
    onChange(now.toISOString().slice(0, 16))
  }

  return (
    <div className="flex gap-2">
      <input
        type="datetime-local"
        id={id}
        value={value}
        onChange={e => onChange(e.target.value)}
        className={cn('form-input flex-1 min-w-0', className)}
      />
      <button
        type="button"
        onClick={setNow}
        className="flex-shrink-0 px-3 py-2 text-[10px] font-bold text-blue-300
                   bg-blue-900/30 border border-blue-700/30 rounded-lg
                   hover:bg-blue-900/50 transition-colors whitespace-nowrap"
      >
        Skrg
      </button>
    </div>
  )
}

// ── Port Selector ──
export function PortSelector({
  value, onChange
}: {
  value: string
  onChange: (port: string) => void
}) {
  const ports = [
    { code: 'SDJ', color: 'bg-blue-600' },
    { code: 'RMK', color: 'bg-purple-600' },
    { code: 'WBS', color: 'bg-green-600' },
    { code: 'FMS', color: 'bg-amber-600' },
  ]

  return (
    <div className="grid grid-cols-4 gap-2">
      {ports.map(p => (
        <button
          key={p.code}
          type="button"
          onClick={() => onChange(p.code)}
          className={cn(
            'py-2 rounded-lg text-xs font-bold border transition-all',
            value === p.code
              ? cn(p.color, 'text-white border-transparent')
              : 'bg-slate-800 text-slate-400 border-white/10 hover:border-white/20'
          )}
        >
          {p.code}
        </button>
      ))}
    </div>
  )
}

// ── Loader ──
export function Loader({ text = 'Memuat...' }: { text?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3">
      <Loader2 className="w-8 h-8 text-gold animate-spin" />
      <p className="text-sm text-slate-400">{text}</p>
    </div>
  )
}

// ── Empty State ──
export function EmptyState({
  icon, title, description, action
}: {
  icon?: React.ReactNode
  title: string
  description?: string
  action?: React.ReactNode
}) {
  return (
    <div className="text-center py-16 space-y-3">
      {icon && <div className="text-4xl mb-2">{icon}</div>}
      <p className="font-semibold text-slate-300">{title}</p>
      {description && <p className="text-sm text-slate-500">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

// ── Calc Box ──
export function CalcBox({ rows }: {
  rows: { label: string; value: string; highlight?: boolean }[]
}) {
  return (
    <div className="bg-[#0F1829] border border-gold/20 rounded-lg p-3 space-y-1.5">
      {rows.map((r, i) => (
        <div key={i} className="flex justify-between items-center">
          <span className="text-[10px] text-slate-400">{r.label}</span>
          <span className={cn('text-xs font-bold', r.highlight ? 'text-gold text-sm' : 'text-slate-200')}>
            {r.value}
          </span>
        </div>
      ))}
    </div>
  )
}
