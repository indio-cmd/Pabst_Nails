import { useState } from 'react'
import { Sparkles } from 'lucide-react'

const polishColors = [
  { name: 'Nude', value: '#c49a83' },
  { name: 'Rosa bebê', value: '#e9a6b5' },
  { name: 'Vermelho', value: '#bd4750' },
  { name: 'Vinho', value: '#762e43' },
  { name: 'Branco', value: '#f4eee8' },
  { name: 'Lilás', value: '#b8a4cc' },
  { name: 'Marrom', value: '#79594e' },
]

export default function NailPolishSelector() {
  const [selectedColor, setSelectedColor] = useState(polishColors[0])

  return (
    <section className="nail-polish-section section-pad" aria-labelledby="nail-polish-title">
      <div className="container">
        <div className="polish-heading">
          <p className="eyebrow"><Sparkles size={14} /> Sua paleta, seu momento</p>
          <h2 id="nail-polish-title">Encontre seu tom <em>perfeito.</em></h2>
          <p>Explore as cores e veja uma prévia delicada em uma unha.</p>
        </div>

        <div className="polish-experience">
          <div className="polish-stage" aria-label={`Ilustração de esmalte e prévia de unha na cor ${selectedColor.name}`}>
            <div className="polish-bottle-wrap" aria-hidden="true">
              <span className="polish-bottle-cap" />
              <span className="polish-bottle-neck" />
              <span className="polish-bottle-body">
                <span className="polish-bottle-fill" style={{ backgroundColor: selectedColor.value }} />
                <span className="polish-bottle-wordmark">P</span>
              </span>
            </div>
            <div className="nail-preview-wrap">
              <span className="nail-preview-label">Prévia ilustrativa</span>
              <div className="nail-preview-finger" aria-hidden="true">
                <span className="nail-preview-nail" style={{ backgroundColor: selectedColor.value }} />
              </div>
            </div>
          </div>

          <div className="polish-controls">
            <p className="polish-selected-label">Tom selecionado</p>
            <h3 aria-live="polite">{selectedColor.name}</h3>
            <p className="polish-instruction">Toque em uma cor para experimentar.</p>
            <div className="polish-swatches" role="group" aria-label="Selecione uma cor demonstrativa">
              {polishColors.map((color) => (
                <button
                  key={color.name}
                  className={`polish-swatch${selectedColor.name === color.name ? ' selected' : ''}`}
                  type="button"
                  aria-label={`Selecionar ${color.name}`}
                  aria-pressed={selectedColor.name === color.name}
                  title={color.name}
                  style={{ '--swatch-color': color.value }}
                  onClick={() => setSelectedColor(color)}
                />
              ))}
            </div>
            <p className="polish-disclaimer">Cores apenas demonstrativas, sem indicação de disponibilidade no salão.</p>
          </div>
        </div>
      </div>
    </section>
  )
}