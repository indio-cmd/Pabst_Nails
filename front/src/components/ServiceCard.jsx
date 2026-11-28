import { ArrowRight, Clock3 } from 'lucide-react'
import { Link } from 'react-router-dom'

const currency = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

export default function ServiceCard({ service, index = 0 }) {
  return (
    <article className="service-card" style={{ '--card-index': index }}>
      <div className="service-card-top">
        <span className="service-number">{String(index + 1).padStart(2, '0')}</span>
        <span className="service-flower" aria-hidden="true">✳</span>
      </div>
      <h3>{service.nome}</h3>
      {service.descricao && <p className="service-description">{service.descricao}</p>}
      <div className="service-card-bottom">
        <div>
          <strong>{currency.format(Number(service.preco))}</strong>
          <span><Clock3 size={13} /> {service.duracao_minutos} min</span>
        </div>
        <Link
          className="button button-dark service-book-button"
          to={`/agendar?servico_id=${encodeURIComponent(service.id)}`}
        >
          Agendar <ArrowRight size={15} />
        </Link>
      </div>
    </article>
  )
}
