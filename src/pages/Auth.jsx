import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/AuthContext.jsx'

export default function Auth() {
  const [mode, setMode] = useState('login') // 'login' | 'signup'
  const [form, setForm] = useState({ name: '', phone: '', email: '', password: '' })
  const [msg, setMsg] = useState(null)
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()
  const { refreshProfile } = useAuth()

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true); setMsg(null)
    try {
      if (mode === 'signup') {
        const { error } = await supabase.auth.signUp({
          email: form.email,
          password: form.password,
          options: { data: { full_name: form.name, phone: form.phone } },
        })
        if (error) throw error
        await refreshProfile()
        setMsg({ type: 'ok', text: 'Conta criada! Entrando…' })
        navigate('/agendar')
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: form.email, password: form.password,
        })
        if (error) throw error
        await refreshProfile()
        navigate('/agendar')
      }
    } catch (err) {
      setMsg({ type: 'err', text: traduz(err.message) })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth">
      <div className="auth__card">
        <div className="auth__tabs">
          <button className={mode === 'login' ? 'is-on' : ''} onClick={() => setMode('login')}>Entrar</button>
          <button className={mode === 'signup' ? 'is-on' : ''} onClick={() => setMode('signup')}>Criar conta</button>
        </div>

        <h1 className="auth__title">
          {mode === 'login' ? 'Bem-vinda de volta' : 'Vamos criar sua conta'}
        </h1>
        <p className="auth__sub">
          {mode === 'login' ? 'Entre para agendar e ver seus horários.' : 'Rápido — e você já pode agendar.'}
        </p>

        <form onSubmit={submit} className="form">
          {mode === 'signup' && (
            <>
              <label>Nome completo
                <input value={form.name} onChange={set('name')} required placeholder="Seu nome" />
              </label>
              <label>WhatsApp
                <input value={form.phone} onChange={set('phone')} placeholder="(21) 9....." />
              </label>
            </>
          )}
          <label>E-mail
            <input type="email" value={form.email} onChange={set('email')} required placeholder="voce@email.com" />
          </label>
          <label>Senha
            <input type="password" value={form.password} onChange={set('password')} required minLength={6} placeholder="mínimo 6 caracteres" />
          </label>

          {msg && <div className={`alert alert--${msg.type}`}>{msg.text}</div>}

          <button className="btn btn--block btn--lg" disabled={busy}>
            {busy ? 'Aguarde…' : mode === 'login' ? 'Entrar' : 'Criar conta e agendar'}
          </button>
        </form>
      </div>
    </div>
  )
}

function traduz(m = '') {
  if (/Invalid login credentials/i.test(m)) return 'E-mail ou senha incorretos.'
  if (/already registered/i.test(m)) return 'Este e-mail já tem conta. Faça login.'
  if (/Password should be/i.test(m)) return 'A senha deve ter ao menos 6 caracteres.'
  return m
}
