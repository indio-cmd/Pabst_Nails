import { Flower2 } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Brand() {
  return (
    <Link className="brand" to="/" aria-label="Pabst Nails — início">
      <span className="brand-mark"><Flower2 size={21} strokeWidth={1.5} /></span>
      <span className="brand-name">Pabst <i>Nails</i></span>
    </Link>
  )
}
