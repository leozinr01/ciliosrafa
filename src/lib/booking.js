// Utilidades de agendamento: gera horários livres a partir da disponibilidade.
import { supabase } from './supabase'
import { DEFAULT_AVAILABILITY } from './defaults'

export const WEEKDAYS = ['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado']

export function ymd(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

// Monta um Date local a partir de 'YYYY-MM-DD' + 'HH:MM'
function localDateTime(dateStr, timeStr) {
  const [y, m, d] = dateStr.split('-').map(Number)
  const [hh, mm] = timeStr.split(':').map(Number)
  return new Date(y, m - 1, d, hh, mm, 0, 0)
}

function toMinutes(t) {
  const [h, m] = t.split(':').map(Number)
  return h * 60 + m
}
function minutesToHHMM(mins) {
  const h = String(Math.floor(mins / 60)).padStart(2, '0')
  const m = String(mins % 60).padStart(2, '0')
  return `${h}:${m}`
}

// Retorna lista de horários livres { time:'HH:MM', iso } para uma data.
export async function getFreeSlots(dateStr, serviceDuration = 60) {
  const date = localDateTime(dateStr, '00:00')
  const weekday = date.getDay()

  // bloqueios (ignora se a tabela ainda não existir)
  const { data: blocked } = await supabase
    .from('blocked_dates').select('date').eq('date', dateStr)
  if (blocked && blocked.length) return []

  // janelas do dia — usa o banco; se vazio/sem tabela, usa o padrão
  const { data: windowsDb } = await supabase
    .from('availability').select('*')
    .eq('weekday', weekday).eq('active', true)
  const windows = (windowsDb && windowsDb.length)
    ? windowsDb
    : DEFAULT_AVAILABILITY.filter(w => w.weekday === weekday && w.active)
  if (!windows.length) return []

  // agendamentos existentes do dia (vazio se a tabela não existir)
  const dayStart = localDateTime(dateStr, '00:00').toISOString()
  const dayEnd = new Date(localDateTime(dateStr, '00:00').getTime() + 24 * 3600 * 1000).toISOString()
  const { data: appts } = await supabase
    .from('appointments')
    .select('starts_at,ends_at,status')
    .gte('starts_at', dayStart).lt('starts_at', dayEnd)
    .neq('status', 'cancelado')
  const taken = new Set((appts || []).map(a => new Date(a.starts_at).getTime()))

  const now = Date.now()
  const slots = []
  for (const w of windows) {
    const step = w.slot_min || 30
    const start = toMinutes(w.start_time.slice(0, 5))
    const end = toMinutes(w.end_time.slice(0, 5))
    for (let t = start; t + serviceDuration <= end; t += step) {
      const time = minutesToHHMM(t)
      const dt = localDateTime(dateStr, time)
      if (dt.getTime() <= now) continue          // não mostra passado
      if (taken.has(dt.getTime())) continue       // já ocupado
      slots.push({ time, iso: dt.toISOString() })
    }
  }
  return slots.sort((a, b) => a.time.localeCompare(b.time))
}
