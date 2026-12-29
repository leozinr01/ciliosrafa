import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/AuthContext.jsx'
import { HERO_VIDEOS, HERO_IMAGE, HERO_POSTER, GALLERY as LOCAL_GALLERY } from '../lib/localMedia'

const BRL = (n) => Number(n).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

// Mostrados enquanto o banco não tem dados (antes de rodar o schema.sql).
const DEFAULT_SERVICES = [
  { id: 'd1', name: 'Volume Brasileiro', description: 'Técnica fio a fio com leques leves e naturais.', duration_min: 120, price: 150, category: 'cilios' },
  { id: 'd2', name: 'Mega Volume Egípcio', description: 'Volume marcante e preenchido para olhar dramático.', duration_min: 150, price: 180, category: 'cilios' },
  { id: 'd3', name: 'Capping · retenção +30 dias', description: 'Técnica de capping para máxima retenção e durabilidade.', duration_min: 120, price: 170, category: 'cilios' },
  { id: 'd4', name: 'Design de Sobrancelhas', description: 'Design personalizado com mapeamento facial.', duration_min: 45, price: 50, category: 'brow' },
  { id: 'd5', name: 'Design + Henna', description: 'Design de sobrancelhas com aplicação de henna.', duration_min: 60, price: 70, category: 'brow' },
  { id: 'd6', name: 'Curso de Extensão de Cílios', description: 'Formação completa para se tornar Lash Designer.', duration_min: 480, price: 1200, category: 'curso' },
]

// Ilustração de olho + cílios (decorativa)
function LashArt() {
  return (
    <svg viewBox="0 0 200 150" className="lashart" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
        <path d="M30 95 Q100 135 170 95" />
        <path d="M30 95 Q100 70 170 95" opacity=".55" />
        <path d="M44 86 Q40 66 34 54" />
        <path d="M62 78 Q60 54 56 40" />
        <path d="M82 73 Q82 48 80 32" />
        <path d="M100 71 Q100 46 100 28" />
        <path d="M118 73 Q120 48 122 32" />
        <path d="M138 78 Q142 54 146 40" />
        <path d="M156 86 Q162 66 168 54" />
      </g>
      <circle cx="100" cy="98" r="15" fill="currentColor" opacity=".35" />
    </svg>
  )
}

export default function Home() {
  const { user } = useAuth()
  const [services, setServices] = useState(DEFAULT_SERVICES)
  const [gallery, setGallery] = useState([])
  const [videoOk, setVideoOk] = useState(false)
  const videoRef = useRef(null)

  useEffect(() => {
    supabase.from('services').select('*').eq('active', true)
      .order('sort_order').then(({ data }) => { if (data && data.length) setServices(data) })

    supabase.from('gallery').select('*').eq('active', true).order('sort_order')
      .then(({ data }) => {
        if (data && data.length) {
          setGallery(data.map(g => ({ type: g.media_type, src: g.media_url, title: g.title, poster: g.poster_url })))
        } else if (LOCAL_GALLERY.length) {
          setGallery(LOCAL_GALLERY)
        }
      })
  }, [])

  const cta = user ? '/agendar' : '/entrar'

  return (
    <div className="home">
      {/* HERO com vídeo de fundo */}
      <section className="hero">
        <div className="hero__media">
          {/* base: imagem (ou gradiente se não houver imagem) */}
          {HERO_IMAGE
            ? <img src={HERO_IMAGE} alt="" className="hero__img" />
            : <div className="hero__fallback" />}
          {/* vídeo por cima, aparece só quando carregar de verdade */}
          {HERO_VIDEOS.length > 0 && (
            <video
              ref={videoRef}
              autoPlay muted loop playsInline
              poster={HERO_POSTER}
              onLoadedData={() => setVideoOk(true)}
              onError={() => setVideoOk(false)}
              className="hero__video"
              style={{ opacity: videoOk ? 1 : 0 }}
            >
              {HERO_VIDEOS.map(src => <source key={src} src={src} type="video/mp4" />)}
            </video>
          )}
        </div>
        <div className="hero__scrim" />
        <div className="hero__inner">
          <p className="hero__eyebrow">Campo Grande · Rio de Janeiro</p>
          <h1 className="hero__title">Seu olhar <em>perfeito</em><br />por mais de 30 dias</h1>
          <p className="hero__sub">
            Especialista em <strong>Capping</strong> com retenção máxima.
            Lash Designer &amp; Designer de Sobrancelhas.
          </p>
          <div className="hero__actions">
            <Link to={cta} className="btn btn--lg">Agendar meu horário</Link>
            <a href="#galeria" className="btn btn--ghost btn--lg">Ver trabalhos</a>
          </div>
          <div className="hero__stats">
            <div><b>+30</b><span>dias de retenção</span></div>
            <div><b>1.1k+</b><span>clientes</span></div>
            <div><b>100%</b><span>personalizado</span></div>
          </div>
        </div>
      </section>

      {/* GALERIA */}
      <section id="galeria" className="section">
        <div className="section__head">
          <span className="kicker">Portfólio</span>
          <h2>Trabalhos que falam por si</h2>
          <p>Antes e depois, processos e resultados reais do estúdio.</p>
        </div>

        {gallery.length === 0 ? (
          <div className="gallery">
            {['Cílios', 'Sobrancelhas', 'Antes & Depois'].map((label, i) => (
              <div key={i} className="gcard gcard--art">
                <LashArt />
                <span className="gcard__soon">{label}<small>em breve</small></span>
              </div>
            ))}
          </div>
        ) : (
          <div className="gallery">
            {gallery.map((item, i) => (
              <figure key={i} className="gcard">
                {item.type === 'video' ? (
                  <>
                    <video src={item.src} poster={item.poster || undefined}
                      muted loop playsInline preload="metadata"
                      onMouseEnter={e => e.currentTarget.play()}
                      onMouseLeave={e => { e.currentTarget.pause(); e.currentTarget.currentTime = 0 }} />
                    <span className="gcard__play">▶</span>
                  </>
                ) : (
                  <img src={item.src} alt={item.title || 'Trabalho'} loading="lazy" />
                )}
                {item.title && <figcaption>{item.title}</figcaption>}
              </figure>
            ))}
          </div>
        )}
      </section>

      {/* SERVIÇOS */}
      <section id="servicos" className="section section--alt">
        <div className="section__head">
          <span className="kicker">Serviços</span>
          <h2>Escolha o seu ritual de beleza</h2>
          <p>Cada técnica é adaptada ao seu formato de olhos e estilo.</p>
        </div>
        <div className="services">
          {services.map(s => (
            <article key={s.id} className="scard">
              <div className="scard__top">
                <h3>{s.name}</h3>
                <span className={`tag tag--${s.category}`}>{s.category}</span>
              </div>
              <p className="scard__desc">{s.description}</p>
              <div className="scard__meta">
                <span>⏱ {s.duration_min} min</span>
                <strong>{BRL(s.price)}</strong>
              </div>
              <Link to={cta} className="btn btn--block">Agendar</Link>
            </article>
          ))}
        </div>
      </section>

      {/* CTA FINAL */}
      <section className="cta-final">
        <div className="cta-final__box">
          <h2>Pronta para o seu olhar dos sonhos?</h2>
          <p>Agende online em poucos cliques e garanta seu horário.</p>
          <div className="hero__actions">
            <Link to={cta} className="btn btn--lg">Agendar agora</Link>
            <a href="https://wa.me/message/6MHZQ7QSK6ILC1" target="_blank" rel="noreferrer"
               className="btn btn--ghost btn--lg">Falar no WhatsApp</a>
          </div>
        </div>
      </section>
    </div>
  )
}
