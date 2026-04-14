'use client'
// app/resume/page.tsx

import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend, Cell
} from 'recharts'

// Static YTD data (akan diganti dengan data live dari Supabase nanti)
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr']
const MONTHLY = [
  { m: 'Jan', SDJ: 51057, RMK: 0, WBS: 39832, FMS: 23692, sdj_lr: 2058, wbs_lr: 1028, fms_lr: 540, mbp: 54087, bas: 15470, fc_mbp: 69556, fc_leo: 0, fc_sg: 0 },
  { m: 'Feb', SDJ: 0,     RMK: 0, WBS: 170258, FMS: 6012,  sdj_lr: 0,    wbs_lr: 1245, fms_lr: 304, mbp: 121492, bas: 33929, fc_mbp: 120729, fc_leo: 12017, fc_sg: 0 },
  { m: 'Mar', SDJ: 82142, RMK: 0, WBS: 366733, FMS: 63986, sdj_lr: 2061, wbs_lr: 1261, fms_lr: 696, mbp: 261386, bas: 85051, fc_mbp: 205970, fc_leo: 67736, fc_sg: 53498 },
  { m: 'Apr', SDJ: 15804, RMK: 0, WBS: 70837,  FMS: 40119, sdj_lr: 2716, wbs_lr: 1079, fms_lr: 489, mbp: 53525,  bas: 16609, fc_mbp: 795,    fc_leo: 0,     fc_sg: 0 },
]
const YTD = {
  SDJ: { set: 19, ts: 91060,  dmo: 57944,  tot: 149004, lr: 2129, pct: 16.0 },
  RMK: { set: 0,  ts: 0,      dmo: 0,      tot: 0,      lr: 0,    pct: 0 },
  WBS: { set: 77, ts: 525085, dmo: 122573, tot: 647660, lr: 1220, pct: 69.6 },
  FMS: { set: 19, ts: 25404,  dmo: 108406, tot: 133809, lr: 575,  pct: 14.4 },
  total: { set: 115, ts: 641549, dmo: 288923, tot: 930473 },
}

const CHART_STYLE = {
  tooltip: { background: '#182D48', border: '1px solid rgba(201,144,42,0.2)', borderRadius: 8, fontSize: 11 },
  grid: 'rgba(255,255,255,0.05)',
  tick: { fill: '#6B89A8', fontSize: 9 },
}

function fmt(n: number) { return Math.round(n).toLocaleString('id-ID') }

export default function ResumePage() {
  const target = 3_100_000
  const pctTarget = (YTD.total.tot / target * 100).toFixed(1)

  return (
    <div className="space-y-5 pb-10">
      <div>
        <h1 className="text-lg font-bold">Resume Barging Report 2026</h1>
        <p className="text-xs text-slate-400 mt-0.5">Update per 08 April 2026 · YTD</p>
      </div>

      {/* KPI */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { l: 'Total Loaded', v: fmt(YTD.total.tot), u: 'MT', c: 'border-t-gold' },
          { l: 'Transhipment', v: fmt(YTD.total.ts),  u: 'MT · 68.9%', c: 'border-t-purple-500' },
          { l: 'Domestic (DMO)', v: fmt(YTD.total.dmo), u: 'MT · 31.1%', c: 'border-t-green-500' },
          { l: 'Total Trip', v: YTD.total.set.toString(), u: 'trip', c: 'border-t-blue-500' },
        ].map(k => (
          <div key={k.l} className={`card p-4 border-t-2 ${k.c}`}>
            <p className="text-[10px] text-slate-400 uppercase tracking-wide mb-1">{k.l}</p>
            <p className="text-2xl font-bold">{k.v} <span className="text-sm font-normal text-slate-400">{k.u}</span></p>
          </div>
        ))}
      </div>

      {/* Target Progress */}
      <div className="card p-4">
        <div className="flex justify-between mb-2">
          <span className="text-sm font-semibold">Progress Target Tahunan 2026</span>
          <span className="text-gold font-bold text-sm">{pctTarget}%</span>
        </div>
        <div className="h-3 bg-slate-800 rounded-full overflow-hidden">
          <div className="h-full rounded-full bg-gradient-to-r from-gold to-gold-light transition-all duration-700"
            style={{ width: `${pctTarget}%` }} />
        </div>
        <div className="flex justify-between text-[10px] text-slate-500 mt-1.5">
          <span>{fmt(YTD.total.tot)} MT tercapai</span>
          <span>Target: 3.100.000 MT</span>
        </div>
      </div>

      {/* Monthly Table */}
      <div className="card overflow-hidden">
        <div className="px-4 py-3 border-b border-white/10">
          <p className="section-label">📋 Tonnage per Bulan per Port</p>
          <p className="text-[10px] text-slate-400 mt-0.5">Set Barge · Total MT · Avg LR (TPH)</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-slate-900/50">
                <th className="px-3 py-2 text-left text-[9px] text-slate-400 uppercase">Bulan</th>
                {[
                  { code: 'SDJ', color: 'text-blue-400' },
                  { code: 'RMK', color: 'text-purple-400' },
                  { code: 'WBS', color: 'text-green-400' },
                  { code: 'FMS', color: 'text-amber-400' },
                ].map(p => (
                  <th key={p.code} colSpan={2} className={`px-3 py-2 text-center text-[9px] uppercase font-bold ${p.color}`}>
                    {p.code}
                  </th>
                ))}
                <th colSpan={2} className="px-3 py-2 text-center text-[9px] text-gold uppercase font-bold">TOTAL</th>
              </tr>
              <tr className="bg-slate-900/30">
                <th className="px-3 py-1.5" />
                {['SDJ','RMK','WBS','FMS'].map(p => (
                  <>
                    <th key={p+'t'} className="px-3 py-1.5 text-[9px] text-slate-500 font-normal">MT</th>
                    <th key={p+'l'} className="px-3 py-1.5 text-[9px] text-slate-500 font-normal">LR</th>
                  </>
                ))}
                <th className="px-3 py-1.5 text-[9px] text-slate-500 font-normal">MT</th>
                <th className="px-3 py-1.5 text-[9px] text-slate-500 font-normal">TS</th>
              </tr>
            </thead>
            <tbody>
              {MONTHLY.map(row => {
                const tot = row.SDJ + row.WBS + row.FMS
                const ts = row.SDJ + row.WBS + row.FMS // simplified
                return (
                  <tr key={row.m} className="border-t border-white/5 hover:bg-white/2">
                    <td className="px-3 py-2 font-semibold">{row.m}</td>
                    <td className="px-3 py-2 text-blue-300">{row.SDJ > 0 ? fmt(row.SDJ) : '–'}</td>
                    <td className="px-3 py-2 text-blue-400 font-semibold">{row.sdj_lr > 0 ? fmt(row.sdj_lr) : '–'}</td>
                    <td className="px-3 py-2 text-slate-500">–</td>
                    <td className="px-3 py-2 text-slate-500">–</td>
                    <td className="px-3 py-2 text-green-300">{row.WBS > 0 ? fmt(row.WBS) : '–'}</td>
                    <td className="px-3 py-2 text-green-400 font-semibold">{row.wbs_lr > 0 ? fmt(row.wbs_lr) : '–'}</td>
                    <td className="px-3 py-2 text-amber-300">{row.FMS > 0 ? fmt(row.FMS) : '–'}</td>
                    <td className="px-3 py-2 text-amber-400 font-semibold">{row.fms_lr > 0 ? fmt(row.fms_lr) : '–'}</td>
                    <td className="px-3 py-2 text-gold font-bold">{fmt(tot)}</td>
                    <td className="px-3 py-2">{fmt(ts)}</td>
                  </tr>
                )
              })}
              <tr className="border-t-2 border-white/15 bg-slate-900/40 font-bold">
                <td className="px-3 py-2">YTD</td>
                <td className="px-3 py-2 text-blue-300">{fmt(YTD.SDJ.tot)}</td>
                <td className="px-3 py-2 text-blue-400">{fmt(YTD.SDJ.lr)}</td>
                <td className="px-3 py-2 text-slate-500">–</td>
                <td className="px-3 py-2 text-slate-500">–</td>
                <td className="px-3 py-2 text-green-300">{fmt(YTD.WBS.tot)}</td>
                <td className="px-3 py-2 text-green-400">{fmt(YTD.WBS.lr)}</td>
                <td className="px-3 py-2 text-amber-300">{fmt(YTD.FMS.tot)}</td>
                <td className="px-3 py-2 text-amber-400">{fmt(YTD.FMS.lr)}</td>
                <td className="px-3 py-2 text-gold">{fmt(YTD.total.tot)}</td>
                <td className="px-3 py-2">{fmt(YTD.total.ts)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Jetty Achievement */}
      <div className="card p-4">
        <p className="section-label mb-3">🏭 Jetty Achievement — YTD</p>
        {[
          { code: 'SDJ', color: '#1D6FA4', label: 'Swarnadwipa Dermaga Jaya' },
          { code: 'WBS', color: '#15803D', label: 'Wahana Bara Sentosa' },
          { code: 'FMS', color: '#B45309', label: 'Fortuna Marina Sejahtera' },
          { code: 'RMK', color: '#6D28D9', label: 'Rantai Mulia Kencana' },
        ].map(p => {
          const d = YTD[p.code as keyof typeof YTD] as any
          return (
            <div key={p.code} className="flex items-center gap-3 mb-3">
              <span className="text-xs font-bold w-10 text-right" style={{ color: p.color }}>{p.code}</span>
              <div className="flex-1 h-5 bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full rounded-full flex items-center justify-end pr-2 transition-all duration-700"
                  style={{ width: `${d.pct || 0}%`, background: p.color, minWidth: d.pct > 0 ? 8 : 0 }}>
                  {d.pct >= 8 && <span className="text-white text-[9px] font-bold">{d.pct}%</span>}
                </div>
              </div>
              <span className="text-xs font-semibold w-24 text-right" style={{ color: p.color }}>
                {d.tot > 0 ? fmt(d.tot) + ' MT' : 'Belum aktif'}
              </span>
            </div>
          )
        })}
      </div>

      {/* Charts 2x2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Tonnage */}
        <div className="card p-4">
          <p className="section-label mb-1">Tonnage per Port</p>
          <p className="text-[10px] text-slate-400 mb-3">MT per bulan · Jan–Apr 2026</p>
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MONTHLY} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={CHART_STYLE.grid} />
                <XAxis dataKey="m" tick={CHART_STYLE.tick} />
                <YAxis tick={CHART_STYLE.tick} tickFormatter={v => v >= 1000 ? Math.round(v / 1000) + 'k' : v} />
                <Tooltip contentStyle={CHART_STYLE.tooltip} />
                <Bar dataKey="SDJ" fill="#1D6FA4" radius={[2,2,0,0]} />
                <Bar dataKey="WBS" fill="#15803D" radius={[2,2,0,0]} />
                <Bar dataKey="FMS" fill="#B45309" radius={[2,2,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* LR per Port */}
        <div className="card p-4">
          <p className="section-label mb-1">Avg Loading Rate per Port</p>
          <p className="text-[10px] text-slate-400 mb-3">TPH per bulan</p>
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={MONTHLY} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={CHART_STYLE.grid} />
                <XAxis dataKey="m" tick={CHART_STYLE.tick} />
                <YAxis tick={CHART_STYLE.tick} tickFormatter={v => v >= 1000 ? Math.round(v / 1000) + 'k' : v} />
                <Tooltip contentStyle={CHART_STYLE.tooltip} />
                <Line dataKey="sdj_lr" name="SDJ" stroke="#1D6FA4" dot={{ r: 3 }} strokeWidth={2} connectNulls />
                <Line dataKey="wbs_lr" name="WBS" stroke="#15803D" dot={{ r: 3 }} strokeWidth={2} connectNulls />
                <Line dataKey="fms_lr" name="FMS" stroke="#B45309" dot={{ r: 3 }} strokeWidth={2} connectNulls />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Barge Perf */}
        <div className="card p-4">
          <p className="section-label mb-1">Barge Performance</p>
          <p className="text-[10px] text-slate-400 mb-3">MBP vs BAS/BBS (MT)</p>
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MONTHLY} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={CHART_STYLE.grid} />
                <XAxis dataKey="m" tick={CHART_STYLE.tick} />
                <YAxis tick={CHART_STYLE.tick} tickFormatter={v => v >= 1000 ? Math.round(v / 1000) + 'k' : v} />
                <Tooltip contentStyle={CHART_STYLE.tooltip} />
                <Bar dataKey="mbp" name="MBP" fill="#1D6FA4" radius={[2,2,0,0]} />
                <Bar dataKey="bas" name="BAS/BBS" fill="#15803D" radius={[2,2,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* FC Perf */}
        <div className="card p-4">
          <p className="section-label mb-1">FC Performance — Discharge</p>
          <p className="text-[10px] text-slate-400 mb-3">MBP (Ibu Anna+Simson) · Leo Trans · Self Gear</p>
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MONTHLY} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={CHART_STYLE.grid} />
                <XAxis dataKey="m" tick={CHART_STYLE.tick} />
                <YAxis tick={CHART_STYLE.tick} tickFormatter={v => v >= 1000 ? Math.round(v / 1000) + 'k' : v} />
                <Tooltip contentStyle={CHART_STYLE.tooltip} />
                <Bar dataKey="fc_mbp" name="MBP"      fill="#A78BFA" radius={[2,2,0,0]} />
                <Bar dataKey="fc_leo" name="Leo Trans" fill="#34D399" radius={[2,2,0,0]} />
                <Bar dataKey="fc_sg"  name="Self Gear" fill="#9CA3AF" radius={[2,2,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* FC Performance Table */}
      <div className="card overflow-hidden">
        <div className="px-4 py-3 border-b border-white/10">
          <p className="section-label">🏗 FC Performance — Discharge per FC</p>
          <p className="text-[10px] text-slate-400 mt-0.5">MBP = Ibu Anna + Simson 001 · Leo Trans = semua unit · Self Gear = crane kapal</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-slate-900/50">
                {['Bulan', 'MBP (MT)', 'Leo Trans (MT)', 'Self Gear (MT)', 'Total FC (MT)', '% MBP', '% Leo'].map(h => (
                  <th key={h} className="px-3 py-2 text-left text-[9px] text-slate-400 uppercase font-semibold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {MONTHLY.map(row => {
                const tot = row.fc_mbp + row.fc_leo + row.fc_sg
                return (
                  <tr key={row.m} className="border-t border-white/5 hover:bg-white/2">
                    <td className="px-3 py-2 font-semibold">{row.m}</td>
                    <td className="px-3 py-2 text-purple-300 font-semibold">{row.fc_mbp ? fmt(row.fc_mbp) : '–'}</td>
                    <td className="px-3 py-2 text-green-300">{row.fc_leo ? fmt(row.fc_leo) : '–'}</td>
                    <td className="px-3 py-2 text-slate-400">{row.fc_sg ? fmt(row.fc_sg) : '–'}</td>
                    <td className="px-3 py-2 font-semibold">{tot ? fmt(tot) : '–'}</td>
                    <td className="px-3 py-2">{tot ? (row.fc_mbp / tot * 100).toFixed(1) + '%' : '–'}</td>
                    <td className="px-3 py-2">{tot ? (row.fc_leo / tot * 100).toFixed(1) + '%' : '–'}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
