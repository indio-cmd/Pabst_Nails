import { ArrowLeft, MapPin, Navigation } from 'lucide-react'
import { Link } from 'react-router-dom'

const address = 'Rua dos Holandeses, 295 – Pirabeiraba, Joinville – SC'
const addressQuery = 'Rua dos Holandeses, 295, Pirabeiraba, Joinville, SC, Brasil'
const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addressQuery)}`
const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(addressQuery)}`
const embedUrl = `https://www.google.com/maps?q=${encodeURIComponent(addressQuery)}&output=embed`

export default function LocationPage() {
  return (
    <div className="location-page">
      <section className="location-banner" aria-labelledby="location-banner-title">
        <img
          className="location-banner-image"
          src="/images/localizacao/local.png"
          alt="Interior do espaço Pabst Nails"
        />
        <div className="container location-banner-content">
          <Link className="back-link" to="/"><ArrowLeft size={15} /> Início</Link>
          <p className="eyebrow"><MapPin size={14} /> Estamos em Joinville</p>
          <h1 id="location-banner-title">Conheça nosso espaço</h1>
          <p className="location-banner-lead">Um ambiente preparado com carinho para cuidar de você.</p>
        </div>
      </section>
      <section className="container location-content section-pad" aria-labelledby="location-name">
        <div className="location-details">
          <p className="eyebrow">Visite o salão</p>
          <h2 id="location-name">Pabst Nails</h2>
          <address>{address}</address>
          <div className="location-actions">
            <a className="button button-dark" href={mapUrl} target="_blank" rel="noopener noreferrer">
              <MapPin size={16} /> Abrir no Google Maps
            </a>
            <a className="button button-outline" href={directionsUrl} target="_blank" rel="noopener noreferrer">
              <Navigation size={16} /> Como chegar
            </a>
          </div>
        </div>
        <div className="location-map">
          <iframe
            src={embedUrl}
            title="Mapa do Pabst Nails em Pirabeiraba, Joinville"
            loading="lazy"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </section>
    </div>
  )
}