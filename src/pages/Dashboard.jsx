import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase'
import { WEEKDAYS, ymd } from '../lib/booking'

const BRL = (n) => Number(n || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
const hhmm = (iso) => new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })

function startOfWeek(d) {
  const x = new Date(d); x.setHours(0, 0, 0, 0)
  x.setDate(x.getDate() - x.getDay()) // domingo
  return x
}

export default function Dashboard() {
  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date()))
  const [appts, setAppts] = useState([])
  const [loading, setLoading] = useState(true)

  const weekDays = useMemo(
    () => Array.from({ length: 7 }, (_, i) => new Date(weekStart.getTime() + i * 86400000)),
    [weekStart]
  )

  const load = async () => {
    setLoading(true)
    const from = weekStart.toISOString()
    const to = new Date(weekStart.getTime() + 7 * 86400000).toISOString()
    const { data } = await supabase
      .from('appointments')
      .select('*, services(name, price, duration_min), profiles(full_name, phone)')
      .gte('starts_at', from).lt('starts_at', to)
      .order('starts_at')
    setAppts(data || [])
    setLoading(false)
  }
  useEffect(() => { load() }, [weekStart])

  const setStatus = async (id, status) => {
    await supabase.from('appointments').update({ status }).eq('id', id)
    load()
  }

  const active = appts.filter(a => a.status !== 'cancelado')
  const revenue = active
    .filter(a => a.status !== 'cancelado')
    .reduce((sum, a) => sum + Number(a.services?.price || 0), 0)

  const byDay = (d) => appts
    .filter(a => ymd(new Date(a.starts_at)) === ymd(d))
    .sort((a, b) => new Date(a.starts_at) - new Date(b.starts_at))

  const label = `${weekStart.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })} – ${new Date(weekStart.getTime() + 6 * 86400000).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}`

  return (
    <div className="dash">
      <div className="dash__head">
        <div>
          <h1>Painel da semana</h1>
          <p className="muted">Seus atendimentos, organizados por dia.</p>
        </div>
        <div className="weeknav">
          <button onClick={() => setWeekStart(new Date(weekStart.getTime() - 7 * 86400000))}>←</button>
          <b>{label}</b>
          <button onClick={() => setWeekStart(new Date(weekStart.getTime() + 7 * 86400000))}>→</button>
          <button className="btn btn--sm" onClick={() => setWeekStart(startOfWeek(new Date()))}>Hoje</button>
        </div>
      </div>

      <div className="kpis">
        <div className="kpi"><b>{active.length}</b><span>atendimentos</span></div>
        <div className="kpi"><b>{active.filter(a => a.status === 'pendente').length}</b><span>pendentes</span></div>
        <div className="kpi"><b>{active.filter(a => a.status === 'confirmado').length}</b><span>confirmados</span></div>
        <div className="kpi kpi--accent"><b>{BRL(revenue)}</b><span>previsto</span></div>
      </div>

      {loading ? <p className="muted">Carregando…</p> : (
        <div className="week">
          {weekDays.map(d => {
            const list = byDay(d)
            const isToday = ymd(d) === ymd(new Date())
            return (
              <div key={ymd(d)} className={`wcol ${isToday ? 'is-today' : ''}`}>
                <header className="wcol__head">
                  <b>{WEEKDAYS[d.getDay()]}</b>
                  <span>{d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}</span>
                </header>
                {list.length === 0 && <p className="wcol__empty">—</p>}
                {list.map(a => (
                  <article key={a.id} className={`appt-card status-border--${a.status}`}>
                    <div className="appt-card__time">{hhmm(a.starts_at)}</div>
                    <b>{a.profiles?.full_name || 'Cliente'}</b>
                    <span className="appt-card__svc">{a.services?.name}</span>
                    {a.profiles?.phone && (
                      <a className="appt-card__wa"
                         href={`https://wa.me/55${(a.profiles.phone || '').replace(/\D/g, '')}`}
                         target="_blank" rel="noreferrer">📱 {a.profiles.phone}</a>
                    )}
                    {a.notes && <span className="appt-card__notes">“{a.notes}”</span>}
                    <div className="appt-card__actions">
                      {a.status === 'pendente' &&
                        <button onClick={() => setStatus(a.id, 'confirmado')}>Confirmar</button>}
                      {a.status === 'confirmado' &&
                        <button onClick={() => setStatus(a.id, 'concluido')}>Concluir</button>}
                      {a.status !== 'cancelado' && a.status !== 'concluido' &&
                        <button className="danger" onClick={() => setStatus(a.id, 'cancelado')}>Cancelar</button>}
                      <span className={`status status--${a.status}`}>{a.status}</span>
                    </div>
                  </article>
                ))}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
