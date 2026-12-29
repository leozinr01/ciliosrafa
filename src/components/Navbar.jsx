import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/AuthContext.jsx'

export default function Navbar() {
  const { user, isAdmin, signOut } = useAuth()
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()

  const close = () => setOpen(false)
  const handleOut = async () => { await signOut(); close(); navigate('/') }

  return (
    <header className="nav">
      <Link to="/" className="nav__brand" onClick={close}>
        <span className="nav__logo">RF</span>
        <span className="nav__name">Rafaella Fagundes<small>cílios & sobrancelhas</small></span>
      </Link>

      <button className="nav__burger" onClick={() => setOpen(o => !o)} aria-label="Menu">
        <span /><span /><span />
      </button>

      <nav className={`nav__links ${open ? 'is-open' : ''}`}>
        <NavLink to="/" end onClick={close}>Início</NavLink>
        <a href="/#galeria" onClick={close}>Trabalhos</a>
        <a href="/#servicos" onClick={close}>Serviços</a>
        {user && <NavLink to="/meus-agendamentos" onClick={close}>Meus horários</NavLink>}
        {isAdmin && <NavLink to="/painel" onClick={close}>Painel</NavLink>}
        {user
          ? <>
              <Link to="/agendar" className="btn btn--sm" onClick={close}>Agendar</Link>
              <button className="nav__out" onClick={handleOut}>Sair</button>
            </>
          : <Link to="/entrar" className="btn btn--sm" onClick={close}>Entrar / Agendar</Link>}
      </nav>
    </header>
  )
}
