import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer__grid">
        <div>
          <span className="nav__logo">RF</span>
          <h4>Rafaella Fagundes</h4>
          <p>Lash Designer &amp; Designer de Sobrancelhas<br />Campo Grande · Rio de Janeiro</p>
        </div>
        <div>
          <h5>Navegação</h5>
          <Link to="/">Início</Link>
          <a href="/#galeria">Trabalhos</a>
          <a href="/#servicos">Serviços</a>
          <Link to="/agendar">Agendar horário</Link>
        </div>
        <div>
          <h5>Contato</h5>
          <a href="https://wa.me/message/6MHZQ7QSK6ILC1" target="_blank" rel="noreferrer">WhatsApp</a>
          <a href="https://www.instagram.com/rafaellafagundes.beauty/" target="_blank" rel="noreferrer">Instagram</a>
        </div>
      </div>
      <p className="footer__copy">© {new Date().getFullYear()} Rafaella Fagundes · Todos os direitos reservados</p>
    </footer>
  )
}
