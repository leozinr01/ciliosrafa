import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/AuthContext.jsx'

const fmt = (iso) => new Date(iso).toLocaleString('pt-BR', {
  weekday: 'short', day: '2-digit', month: 'long', hour: '2-digit', minute: '2-digit',
})

export default function MyBookings() {
  const { user } = useAuth()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const location = useLocation()
  const justBooked = location.state?.justBooked

  const load = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('appointments')
      .select('*, services(name, price, duration_min)')
      .eq('client_id', user.id)
      .order('starts_at', { ascending: true })
    setItems(data || [])
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  const cancel = async (id) => {
    if (!confirm('Deseja cancelar este agendamento?')) return
    await supabase.from('appointments').update({ status: 'cancelado' }).eq('id', id)
    load()
  }

  const now = Date.now()
  const upcoming = items.filter(i => new Date(i.starts_at).getTime() >= now && i.status !== 'cancelado')
  const past = items.filter(i => new Date(i.starts_at).getTime() < now || i.status === 'cancelado')

  return (
    <div className="mybookings">
      <h1>Meus horários</h1>
      {justBooked && <div className="alert alert--ok">✅ Agendamento confirmado! Te esperamos. 💕</div>}

      {loading ? <p className="muted">Carregando…</p> : (
        <>
          <h2 className="mb-sub">Próximos</h2>
          {upcoming.length === 0
            ? <p className="muted">Você não tem horários marcados. <Link to="/agendar">Agendar agora →</Link></p>
            : <div className="appt-list">
                {upcoming.map(a => (
                  <div key={a.id} className="appt">
                    <div>
                      <b>{a.services?.name || 'Serviço'}</b>
                      <span className="appt__when">{fmt(a.starts_at)}</span>
                      {a.notes && <span className="appt__notes">“{a.notes}”</span>}
                    </div>
                    <div className="appt__right">
                      <span className={`status status--${a.status}`}>{a.status}</span>
                      <button className="link-danger" onClick={() => cancel(a.id)}>Cancelar</button>
                    </div>
                  </div>
                ))}
              </div>}

          {past.length > 0 && <>
            <h2 className="mb-sub">Histórico</h2>
            <div className="appt-list appt-list--past">
              {past.map(a => (
                <div key={a.id} className="appt">
                  <div>
                    <b>{a.services?.name || 'Serviço'}</b>
                    <span className="appt__when">{fmt(a.starts_at)}</span>
                  </div>
                  <span className={`status status--${a.status}`}>{a.status}</span>
                </div>
              ))}
            </div>
          </>}
        </>
      )}
    </div>
  )
}
