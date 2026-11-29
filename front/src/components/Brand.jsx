import { Flower2 } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Brand({ light = false }) {
  return (
    <Link className={`brand${light ? ' brand-light' : ''}`} to="/" aria-label="Pabst Nails — início">
      <Flower2 className="brand-symbol" size={27} strokeWidth={1.35} aria-hidden="true" />
      <span className="brand-name">Pabst Nails</span>
    </Link>
  )
}
