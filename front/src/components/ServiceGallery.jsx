import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'

export default function ServiceGallery({ serviceName, images, initialIndex = 0, onClose }) {
  const [activeIndex, setActiveIndex] = useState(initialIndex)
  const activeImage = images[activeIndex]

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') onClose()
      if (event.key === 'ArrowLeft') {
        setActiveIndex((index) => (index - 1 + images.length) % images.length)
      }
      if (event.key === 'ArrowRight') {
        setActiveIndex((index) => (index + 1) % images.length)
      }
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [images.length, onClose])

  function showPrevious() {
    setActiveIndex((index) => (index - 1 + images.length) % images.length)
  }

  function showNext() {
    setActiveIndex((index) => (index + 1) % images.length)
  }

  return (
    <div
      className="gallery-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        className="service-gallery"
        role="dialog"
        aria-modal="true"
        aria-labelledby="gallery-title"
      >
        <header className="gallery-header">
          <div>
            <p className="eyebrow">Galeria de procedimentos</p>
            <h2 id="gallery-title">{serviceName}</h2>
          </div>
          <button className="gallery-close" type="button" aria-label="Fechar galeria" onClick={onClose}>
            <X size={20} />
          </button>
        </header>

        <div className="gallery-main">
          <img key={activeImage.src} src={activeImage.src} alt={activeImage.alt} decoding="async" />
          {images.length > 1 && (
            <>
              <button className="gallery-arrow gallery-previous" type="button" aria-label="Foto anterior" onClick={showPrevious}>
                <ChevronLeft size={22} />
              </button>
              <button className="gallery-arrow gallery-next" type="button" aria-label="Próxima foto" onClick={showNext}>
                <ChevronRight size={22} />
              </button>
            </>
          )}
          {activeImage.phase && <span className="gallery-phase">{activeImage.phase}</span>}
          <span className="gallery-counter">{activeIndex + 1} / {images.length}</span>
        </div>

        {images.length > 1 && (
          <div className="gallery-thumbnails" aria-label="Fotos do procedimento">
            {images.map((image, index) => (
              <button
                className={`gallery-thumbnail${activeIndex === index ? ' active' : ''}`}
                key={image.src}
                type="button"
                style={{ '--reveal-delay': `${(index % 4) * 45}ms` }}
                aria-label={`Ver foto ${index + 1}${image.phase ? `, ${image.phase.toLowerCase()}` : ''}`}
                aria-pressed={activeIndex === index}
                onClick={() => setActiveIndex(index)}
              >
                <img src={image.src} alt="" />
                {image.phase && <span>{image.phase}</span>}
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
