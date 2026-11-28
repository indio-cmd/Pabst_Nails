import { useEffect, useState } from 'react'
import { ArrowDown, ArrowRight, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getServices } from '../api/publicApi.js'
import { getApiError } from '../api/client.js'
import LoadingState from '../components/LoadingState.jsx'
import ServiceCard from '../components/ServiceCard.jsx'
import StatusMessage from '../components/StatusMessage.jsx'

export default function HomePage() {
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    getServices()
      .then((result) => {
        if (active) setServices(result)
      })
      .catch((requestError) => {
        if (active) setError(getApiError(requestError, 'Não foi possível carregar os serviços.'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  return (
    <>
      <section className="hero-section">
        <div className="hero-orbit hero-orbit-one" />
        <div className="hero-orbit hero-orbit-two" />
        <div className="container hero-content">
          <div className="hero-copy">
            <span className="eyebrow"><Sparkles size={14} /> Um instante para você</span>
            <h1>Beleza em cada <em>detalhe.</em></h1>
            <p className="hero-description">
              Um espaço para desacelerar, cuidar de você e sair com as mãos que contam a sua história.
            </p>
            <div className="hero-actions">
              <Link className="button button-dark" to="/agendar">Encontre seu horário <ArrowRight size={17} /></Link>
              <Link className="text-link" to="/servicos">Explorar serviços <ArrowDown size={15} /></Link>
            </div>
            <div className="hero-note"><span className="note-line" /> Cuidado delicado, beleza autêntica</div>
          </div>
          <div className="hero-art" aria-label="Composição artística em tons rosados">
            <div className="art-sun" />
            <div className="art-arch">
              <div className="art-inner">
                <span className="art-flower">✳</span>
                <span className="art-caption">a little<br />self love</span>
              </div>
            </div>
            <div className="art-disc art-disc-one" />
            <div className="art-disc art-disc-two" />
            <span className="art-label">PABST · NAILS</span>
          </div>
          <a className="scroll-cue" href="#essencia"><span /> role para descobrir</a>
        </div>
      </section>

      <section className="intro-section section-pad" id="essencia">
        <div className="container intro-grid">
          <div className="section-index">01 <span>—</span> NOSSA ESSÊNCIA</div>
          <div className="intro-copy">
            <p className="eyebrow">Mais do que unhas bonitas</p>
            <h2>Um cuidado que faz você se sentir <em>bem.</em></h2>
            <p className="body-copy">
              Na Pabst Nails, cada atendimento é pensado para ser leve, acolhedor e só seu.
              Escolha o serviço que combina com você e reserve seu momento.
            </p>
            <Link className="text-link" to="/servicos">Conheça nossos serviços <ArrowRight size={16} /></Link>
          </div>
          <div className="intro-stamp"><span>feito com</span><strong>carinho</strong><span>em cada detalhe</span></div>
        </div>
      </section>

      <section className="home-services section-pad">
        <div className="container">
          <div className="section-heading">
            <div>
              <p className="eyebrow">02 — CUIDADO PARA VOCÊ</p>
              <h2>Encontre seu <em>ritual.</em></h2>
            </div>
            <Link className="text-link" to="/servicos">Ver todos os serviços <ArrowRight size={16} /></Link>
          </div>
          {loading && <LoadingState label="Buscando serviços..." />}
          {!loading && error && <StatusMessage>{error}</StatusMessage>}
          {!loading && !error && services.length === 0 && (
            <p className="empty-note">Nenhum serviço disponível no momento.</p>
          )}
          {!loading && !error && services.length > 0 && (
            <div className="service-grid">
              {services.slice(0, 3).map((service, index) => (
                <ServiceCard key={service.id} service={service} index={index} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="home-cta-section">
        <div className="container home-cta">
          <div>
            <p className="eyebrow">O seu momento está aqui</p>
            <h2>Pronta para se cuidar?</h2>
          </div>
          <Link className="button button-light" to="/agendar">Agendar agora <ArrowRight size={17} /></Link>
          <span className="cta-flower" aria-hidden="true">✳</span>
        </div>
      </section>
    </>
  )
}
