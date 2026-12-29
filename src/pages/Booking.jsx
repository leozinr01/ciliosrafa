import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/AuthContext.jsx'
import { getFreeSlots, ymd, WEEKDAYS } from '../lib/booking'
import { DEFAULT_SERVICES } from '../lib/defaults'

const BRL = (n) => Number(n).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

export default function Booking() {
  const { user, profile } = useAuth()
  const navigate = useNavigate()

  const [services, setServices] = useState(DEFAULT_SERVICES)
  const [serviceId, setServiceId] = useState(DEFAULT_SERVICES[0].id)
  const [date, setDate] = useState('')
  const [slots, setSlots] = useState([])
  const [slot, setSlot] = useState(null)
  const [notes, setNotes] = useState('')
  const [loadingSlots, setLoadingSlots] = useState(false)
  const [msg, setMsg] = useState(null)
  const [busy, setBusy] = useState(false)

  const service = useMemo(() => services.find(s => s.id === serviceId), [services, serviceId])

  // próximos 30 dias
  const days = useMemo(() => {
    const arr = []
    const today = new Date(); today.setHours(0, 0, 0, 0)
    for (let i = 0; i < 30; i++) {
      const d = new Date(today.getTime() + i * 86400000)
      arr.push(d)
    }
    return arr
  }, [])

  useEffect(() => {
    supabase.from('services').select('*').eq('active', true).order('sort_order')
      .then(({ data }) => { if (data && data.length) { setServices(data); setServiceId(data[0].id) } })
  }, [])

  useEffect(() => {
    if (!date) { setSlots([]); return }
    setLoadingSlots(true); setSlot(null)
    getFreeSlots(date, service?.duration_min || 60)
      .then(setSlots)
      .finally(() => setLoadingSlots(false))
  }, [date, serviceId, service?.duration_min])

  const confirm = async () => {
    if (!slot || !service) return
    setBusy(true); setMsg(null)
    const ends = new Date(new Date(slot.iso).getTime() + service.duration_min * 60000)
    const { error } = await supabase.from('appointments').insert({
      client_id: user.id,
      service_id: service.id,
      starts_at: slot.iso,
      ends_at: ends.toISOString(),
      notes: notes || null,
    })
    setBusy(false)
    if (error) {
      const m = error.message || ''
      let text = m
      if (/uniq_appointment_slot|duplicate/i.test(m)) text = 'Ops! Esse horário acabou de ser reservado. Escolha outro.'
      else if (/Could not find the table|schema cache|does not exist|relation .* does not exist/i.test(m))
        text = 'O banco ainda não foi configurado (falta rodar o schema.sql no Supabase). Veja o README.'
      setMsg({ type: 'err', text })
      // recarrega slots
      getFreeSlots(date, service.duration_min).then(setSlots)
      return
    }
    navigate('/meus-agendamentos', { state: { justBooked: true } })
  }

  return (
    <div className="booking">
      <div className="booking__head">
        <h1>Agendar horário</h1>
        <p>Olá{profile?.full_name ? `, ${profile.full_name.split(' ')[0]}` : ''}! Escolha o serviço, o dia e o horário.</p>
      </div>

      <div className="booking__grid">
        {/* passo 1 serviço */}
        <section className="step">
          <h2><span>1</span> Serviço</h2>
          <div className="svc-list">
            {services.map(s => (
              <button key={s.id}
                className={`svc ${serviceId === s.id ? 'is-on' : ''}`}
                onClick={() => setServiceId(s.id)}>
                <b>{s.name}</b>
                <small>{s.duration_min} min · {BRL(s.price)}</small>
              </button>
            ))}
          </div>
        </section>

        {/* passo 2 data */}
        <section className="step">
          <h2><span>2</span> Dia</h2>
          <div className="daygrid">
            {days.map(d => {
              const key = ymd(d)
              const on = date === key
              return (
                <button key={key}
                  className={`day ${on ? 'is-on' : ''}`}
                  onClick={() => setDate(key)}>
                  <small>{WEEKDAYS[d.getDay()].slice(0, 3)}</small>
                  <b>{d.getDate()}</b>
                  <small>{d.toLocaleDateString('pt-BR', { month: 'short' })}</small>
                </button>
              )
            })}
          </div>
        </section>

        {/* passo 3 horário */}
        <section className="step">
          <h2><span>3</span> Horário</h2>
          {!date && <p className="muted">Selecione um dia primeiro.</p>}
          {date && loadingSlots && <p className="muted">Buscando horários…</p>}
          {date && !loadingSlots && slots.length === 0 &&
            <p className="muted">Sem horários livres neste dia. Tente outro. 🗓️</p>}
          <div className="slots">
            {slots.map(s => (
              <button key={s.iso}
                className={`slot ${slot?.iso === s.iso ? 'is-on' : ''}`}
                onClick={() => setSlot(s)}>{s.time}</button>
            ))}
          </div>
        </section>
      </div>

      {/* resumo */}
      <aside className="summary">
        <h3>Resumo</h3>
        <ul>
          <li><span>Serviço</span><b>{service?.name || '—'}</b></li>
          <li><span>Duração</span><b>{service ? `${service.duration_min} min` : '—'}</b></li>
          <li><span>Valor</span><b>{service ? BRL(service.price) : '—'}</b></li>
          <li><span>Dia</span><b>{date ? new Date(date + 'T00:00').toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' }) : '—'}</b></li>
          <li><span>Hora</span><b>{slot?.time || '—'}</b></li>
        </ul>
        <label className="notes">Observações (opcional)
          <textarea value={notes} onChange={e => setNotes(e.target.value)}
            placeholder="Ex.: primeira vez, alergia, referência de estilo…" />
        </label>
        {msg && <div className={`alert alert--${msg.type}`}>{msg.text}</div>}
        <button className="btn btn--block btn--lg" disabled={!slot || busy} onClick={confirm}>
          {busy ? 'Confirmando…' : 'Confirmar agendamento'}
        </button>
      </aside>
    </div>
  )
}
