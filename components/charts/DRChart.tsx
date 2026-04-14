'use client'
// components/charts/DRChart.tsx
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell
} from 'recharts'
import type { Barge, Discharge } from '@/types'
import { fmtNum } from '@/lib/utils'

const FC_COLORS: Record<string, string> = {
  'IBU ANNA':   '#A78BFA',
  'SIMSON 001': '#F97316',
  'LEO TRANS 1': '#34D399',
  'LEO TRANS 2': '#10B981',
  'LEO TRANS 3': '#FBBF24',
  'LEO TRANS 7': '#60A5FA',
  'SELF GEAR':  '#9CA3AF',
}

interface Props {
  discharges: Discharge[]
  barges: Barge[]
}

export default function DRChart({ discharges, barges }: Props) {
  const data = discharges
    .filter(d => d.dr)
    .map(d => {
      const barge = barges.find(b => b.id === d.barge_id)
      return {
        name: (barge?.barge || '–').replace('BG ', '').slice(0, 12),
        fc: d.fc || '–',
        dr: d.dr || 0,
        actual: d.actual || 0,
      }
    })

  if (!data.length) return null

  return (
    <div className="h-52">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 36 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
          <XAxis
            dataKey="name"
            tick={{ fill: '#6B89A8', fontSize: 9 }}
            angle={-35}
            textAnchor="end"
            interval={0}
          />
          <YAxis tick={{ fill: '#6B89A8', fontSize: 9 }}
            tickFormatter={v => v >= 1000 ? Math.round(v / 1000) + 'k' : v} />
          <Tooltip
            contentStyle={{ background: '#182D48', border: '1px solid rgba(201,144,42,0.2)', borderRadius: 8, fontSize: 11 }}
            labelStyle={{ color: '#E2EAF8' }}
            formatter={(val: any, _: any, props: any) => [
              `${fmtNum(val)} TPH · FC: ${props.payload.fc}`, 'Discharge Rate'
            ]}
          />
          <Bar dataKey="dr" radius={[4, 4, 0, 0]} maxBarSize={48}>
            {data.map((d, i) => (
              <Cell key={i} fill={FC_COLORS[d.fc] || '#6B89A8'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
