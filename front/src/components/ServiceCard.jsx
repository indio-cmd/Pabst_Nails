import { useState } from 'react'
import { ArrowRight, Clock3 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getServicePhotos } from '../utils/servicePhotoCatalog.js'
import ServiceGallery from './ServiceGallery.jsx'

const currency = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

export default function ServiceCard({ service, index = 0 }) {
  const [galleryOpen, setGalleryOpen] = useState(false)
  const gallery = getServicePhotos(service.nome)
  const coverIndex = gallery.coverIndex || 0
  const coverPhoto = gallery.images[coverIndex]

  return (
    <>
      <article
        className="service-card"
        style={{ '--card-index': index, '--reveal-delay': `${(index % 3) * 65}ms` }}
      >
        {coverPhoto ? (
          <button
            className="service-card-photo"
            type="button"
            onClick={() => setGalleryOpen(true)}
            aria-label={`Ver galeria de ${service.nome}, ${gallery.images.length} fotos`}
          >
            <img src={coverPhoto.src} alt={coverPhoto.alt} loading="lazy" decoding="async" />
            <span className="service-photo-overlay">
              <span>Ver fotos</span>
              {gallery.images.length > 1 && <span className="service-photo-count">{gallery.images.length} fotos</span>}
            </span>
            {coverPhoto.phase && <span className="service-photo-phase">{coverPhoto.phase}</span>}
          </button>
        ) : (
          <div className="service-card-photo service-card-placeholder" aria-label={`Foto indisponível para ${service.nome}`}>
            <span className="placeholder-flower" aria-hidden="true">✳</span>
            <span>Um cuidado especial<br />em cada detalhe</span>
          </div>
        )}

        <div className="service-card-content">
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
        </div>
      </article>
      {galleryOpen && (
        <ServiceGallery
          serviceName={service.nome}
          images={gallery.images}
          initialIndex={coverIndex}
          onClose={() => setGalleryOpen(false)}
        />
      )}
    </>
  )
}
