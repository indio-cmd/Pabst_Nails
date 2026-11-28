import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getServices } from '../api/publicApi.js'
import { getApiError } from '../api/client.js'
import LoadingState from '../components/LoadingState.jsx'
import ServiceCard from '../components/ServiceCard.jsx'
import StatusMessage from '../components/StatusMessage.jsx'

export default function ServicesPage() {
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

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
  }, [reloadKey])

  function retryLoadingServices() {
    setLoading(true)
    setError('')
    setReloadKey((key) => key + 1)
  }

  return (
    <div className="services-page">
      <section className="page-hero">
        <div className="container">
          <Link className="back-link" to="/"><ArrowLeft size={15} /> Início</Link>
          <p className="eyebrow"><Sparkles size={14} /> O seu momento de cuidado</p>
          <h1>Pequenos rituais,<br /><em>grandes respiros.</em></h1>
          <p className="page-lead">Descubra os serviços disponíveis e escolha o cuidado que combina com você.</p>
        </div>
      </section>
      <section className="container services-list section-pad" aria-labelledby="services-heading">
        <div className="services-list-heading">
          <div>
            <p className="eyebrow">Cuidado feito para você</p>
            <h2 id="services-heading">Escolha seu <em>serviço.</em></h2>
          </div>
          {!loading && !error && services.length > 0 && (
            <span className="services-count">
              {services.length} {services.length === 1 ? 'serviço disponível' : 'serviços disponíveis'}
            </span>
          )}
        </div>
        {loading && <LoadingState label="Buscando serviços..." />}
        {!loading && error && (
          <div className="services-error">
            <StatusMessage>{error}</StatusMessage>
            <button className="button button-outline" type="button" onClick={retryLoadingServices}>
              Tentar novamente <ArrowRight size={15} />
            </button>
          </div>
        )}
        {!loading && !error && services.length === 0 && (
          <div className="empty-state">
            <span aria-hidden="true">✳</span>
            <h2>Nenhum serviço disponível agora</h2>
            <p>Volte em breve para conferir as opções.</p>
          </div>
        )}
        {!loading && !error && services.length > 0 && (
          <div className="service-grid service-grid-full">
            {services.map((service, index) => (
              <ServiceCard key={service.id} service={service} index={index} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
