'use client'
// components/charts/LRChart.tsx
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine, Cell
} from 'recharts'
import type { Barge } from '@/types'
import { PORT_COLORS, fmtNum } from '@/lib/utils'

interface Props {
  barges: Barge[]
  targetLR: number
}

export default function LRChart({ barges, targetLR }: Props) {
  const data = barges
    .filter(b => b.lr)
    .map(b => ({
      name: b.barge.replace('BG ', '').slice(0, 12),
      port: b.port || '',
      lr: b.lr || 0,
      actual: b.actual || b.plan || 0,
    }))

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
              `${fmtNum(val)} TPH · ${props.payload.port}`, 'Loading Rate'
            ]}
          />
          {targetLR > 0 && (
            <ReferenceLine y={targetLR} stroke="rgba(201,144,42,0.8)"
              strokeDasharray="5 3" label={{ value: `Target ${fmtNum(targetLR)} TPH`, fill: '#C9902A', fontSize: 9, position: 'insideTopRight' }} />
          )}
          <Bar dataKey="lr" radius={[4, 4, 0, 0]} maxBarSize={48}>
            {data.map((d, i) => (
              <Cell key={i} fill={PORT_COLORS[d.port] || '#6B89A8'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
