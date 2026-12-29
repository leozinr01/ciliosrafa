import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './lib/AuthContext.jsx'
import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
import Home from './pages/Home.jsx'
import Auth from './pages/Auth.jsx'
import Booking from './pages/Booking.jsx'
import MyBookings from './pages/MyBookings.jsx'
import Dashboard from './pages/Dashboard.jsx'

function Protected({ children, admin = false }) {
  const { user, isAdmin, loading } = useAuth()
  if (loading) return <div className="page-loading">Carregando…</div>
  if (!user) return <Navigate to="/entrar" replace />
  if (admin && !isAdmin) return <Navigate to="/" replace />
  return children
}

export default function App() {
  return (
    <>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/entrar" element={<Auth />} />
          <Route path="/agendar" element={<Protected><Booking /></Protected>} />
          <Route path="/meus-agendamentos" element={<Protected><MyBookings /></Protected>} />
          <Route path="/painel" element={<Protected admin><Dashboard /></Protected>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </>
  )
}
