import { useEffect, useState } from 'react'
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, Legend } from 'recharts'
import { LayoutDashboard, Camera, Repeat, Trash2, TrendingUp, Info } from 'lucide-react'
import Scanner from './Scanner'
import { items, Bin } from './data'

type Log = { date: string; name: string; footprint: number; saved: number; bin: Bin; correct: boolean }
const colors: Record<Bin, string> = { Recyclable: '#2563eb', Compost: '#65a30d', 'E-Waste': '#d97706', Landfill: '#52525b' }
const pages = [['Dashboard', LayoutDashboard], ['Live AI Scanner', Camera], ['Footprint & Swap', Repeat], ['Smart Disposal', Trash2], ['Impact Forecast', TrendingUp], ['About EcoLens AI', Info]] as const
const day = (d: Date) => d.toLocaleDateString('en-CA')
const sample: Log[] = [3, 2, 1, 0].map((ago, n) => {
  const it = items[[0, 3, 6, 10][n]]
  return { date: day(new Date(Date.now() - ago * 864e5)), name: it.name, footprint: it.footprint, saved: it.recovery, bin: it.bin, correct: true }
})
const load = (): Log[] => { try { return JSON.parse(localStorage.getItem('ecolens') || '[]') } catch { return [] } }
const kg = (n: number) => `${n.toFixed(2)} kg CO₂e`

export default function App() {
  const [page, setPage] = useState('Dashboard')
  const [logs, setLogs] = useState<Log[]>(load)
  const [name, setName] = useState('')
  const [choice, setChoice] = useState<Bin | ''>('')
  const [msg, setMsg] = useState('')
  useEffect(() => { try { localStorage.setItem('ecolens', JSON.stringify(logs)) } catch {} }, [logs])

  const item = items.find(i => i.name === name)
  const demo = !logs.length, data = demo ? sample : logs
  const sum = (f: (l: Log) => number) => data.reduce((a, l) => a + f(l), 0)
  const saved = sum(l => l.saved)
  const first = data.reduce((a, l) => l.date < a ? l.date : a, data[0].date)
  const days = Math.round((Date.parse(day(new Date())) - Date.parse(first)) / 864e5) + 1
  const daily = saved / days
  const byDay = Array.from(new Set(data.map(l => l.date))).sort().map(date => ({ date, saved: +data.filter(l => l.date === date).reduce((a, l) => a + l.saved, 0).toFixed(3) }))
  const bins = (Object.keys(colors) as Bin[]).map(b => ({ name: b, value: data.filter(l => l.bin === b).length }))

  const pick = (n: string) => { setName(n); setChoice(''); setMsg(`Selected: ${n}`) }
  const record = () => {
    if (!item || !choice) return
    const correct = choice === item.bin
    setLogs([...logs, { date: day(new Date()), name: item.name, footprint: item.footprint, saved: correct ? item.recovery : 0, bin: item.bin, correct }])
    setMsg(correct ? 'Correct. Added to your activity.' : `Not quite: the suggested bin is ${item.bin}. Recorded with no saving.`)
    setChoice('')
  }
  const stats = (list: [string, string | number][]) => <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">{list.map(([k, v]) => <div key={k} className="card"><div className="text-sm text-zinc-500">{k}</div><div className="text-2xl font-semibold text-emerald-900">{v}</div></div>)}</div>
  const trend = <div className="card"><h2 className="font-semibold">Potential savings by day (kg CO₂e)</h2><ResponsiveContainer height={240}><AreaChart data={byDay}><XAxis dataKey="date" /><YAxis /><Tooltip /><Area dataKey="saved" stroke="#047857" fill="#a7f3d0" /></AreaChart></ResponsiveContainer></div>
  const need = <div className="card">No object selected. <button className="btn" onClick={() => setPage('Live AI Scanner')}>Open scanner</button></div>

  return (
    <div className="min-h-screen md:flex">
      <nav className="bg-emerald-950 text-emerald-50 p-4 md:w-60 flex md:flex-col gap-1 flex-wrap md:flex-nowrap">
        <div className="text-xl font-bold w-full mb-3">EcoLens AI</div>
        {pages.map(([p, Icon]) => <button key={p} onClick={() => { setPage(p); setMsg('') }} className={`flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer ${page === p ? 'bg-emerald-700' : 'hover:bg-emerald-900'}`}><Icon size={18} />{p}</button>)}
      </nav>
      <main className="flex-1 p-4 md:p-8 space-y-4 max-w-5xl">
        <h1 className="text-3xl font-bold text-emerald-950">{page}</h1>
        {demo && <p className="text-amber-800">Showing sample demo data until you record your first item.</p>}
        {msg && <p role="status" className="card">{msg}</p>}

        {page === 'Dashboard' && <>
          <div className="card"><b>How it works:</b> scan or choose an object, see its footprint and a swap, then pick a bin to record it.</div>
          {stats([['Objects recorded', data.length], ['Estimated footprint', kg(sum(l => l.footprint))], ['Potential savings', kg(saved)], ['Correctly sorted', sum(l => +l.correct)]])}
          <div className="card">Environmental impact: {saved.toFixed(2)} kg CO₂e of potential savings across {data.length} items (estimates).</div>
          {trend}
          <div className="card"><h2 className="font-semibold">Recent activity</h2>{data.slice(-6).reverse().map((l, n) => <p key={n} className="border-t py-1">{l.date}: {l.name}, {l.bin}, {kg(l.footprint)}, {l.correct ? 'sorted correctly' : 'sorted incorrectly'}</p>)}</div>
        </>}

        {page === 'Live AI Scanner' && <>
          <Scanner onPick={pick} />
          <div className="flex gap-2 flex-wrap"><button className="btn" disabled={!item} onClick={() => setPage('Footprint & Swap')}>See footprint</button><button className="btn" disabled={!item} onClick={() => setPage('Smart Disposal')}>Dispose of it</button></div>
        </>}

        {page === 'Footprint & Swap' && (item ? <div className="card space-y-2">
          <h2 className="text-xl font-semibold">{item.name}</h2>
          <p className="text-3xl text-emerald-800">{kg(item.footprint)}</p>
          <p>Illustrative estimate for making and transporting one item. It is not a measurement and excludes how you use it.</p>
          <p><b>Try instead:</b> {item.swap}</p><p>{item.why}</p>
        </div> : need)}

        {page === 'Smart Disposal' && (item ? <div className="card space-y-3">
          <h2 className="text-xl font-semibold">{item.name}</h2>
          <p>Which bin would you use?</p>
          <div className="flex gap-2 flex-wrap">{(Object.keys(colors) as Bin[]).map(b => <button key={b} onClick={() => setChoice(b)} style={{ borderColor: colors[b], background: choice === b ? colors[b] : '', color: choice === b ? 'white' : colors[b] }} className="border-2 rounded-lg px-3 py-2 cursor-pointer">{b}</button>)}</div>
          {choice && <p>Suggested: <b style={{ color: colors[item.bin] }}>{item.bin}</b>. {item.how} Potential saving: {kg(item.recovery)}. Local rules may differ.</p>}
          <button className="btn" disabled={!choice} onClick={record}>Record disposal</button>
        </div> : need)}

        {page === 'Impact Forecast' && <>
          {stats([['Daily average', kg(daily)], ['Weekly projection', kg(daily * 7)], ['Monthly projection', kg(daily * 30)], ['Annual projection', kg(daily * 365)]])}
          <div className="card">Formula: daily average = total savings ({saved.toFixed(2)}) ÷ days since first record ({days}). Week = ×7, month = ×30, year = ×365. Objects recorded: {data.length}. A short history makes this very rough.</div>
          {trend}
          <div className="card"><h2 className="font-semibold">Waste categories</h2><ResponsiveContainer height={260}><PieChart><Pie data={bins} dataKey="value">{bins.map(b => <Cell key={b.name} fill={colors[b.name]} />)}</Pie><Tooltip /><Legend /></PieChart></ResponsiveContainer></div>
          <button className="btn" disabled={demo} onClick={() => { setLogs([]); setMsg('Data reset.') }}>Reset my data</button>
        </>}

        {page === 'About EcoLens AI' && <div className="card space-y-2">
          <p>EcoLens AI is an AI-powered sustainability assistant that makes the environmental impact of everyday objects visible. It combines computer vision, lifecycle carbon estimation, waste classification and predictive analytics to encourage more sustainable decisions.</p>
          <p><b>Theme:</b> Green AI, waste reduction and carbon-footprint prediction.</p>
          <p><b>Limits:</b> COCO-SSD knows only 80 object types and cannot tell material or contamination. Carbon values are illustrative. The forecast is a simple extrapolation.</p>
        </div>}
      </main>
    </div>
  )
}
