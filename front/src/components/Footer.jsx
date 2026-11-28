import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import Brand from './Brand.jsx'

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-main">
        <div>
          <Brand />
          <p>Seu momento de cuidado começa nos detalhes.</p>
        </div>
        <div className="footer-links">
          <Link to="/servicos">Conheça os serviços</Link>
          <Link to="/agendar">Agendar um horário <ArrowUpRight size={14} /></Link>
          <Link to="/admin/login">Acesso administrativo</Link>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} Pabst Nails</span>
        <span>Beleza em cada detalhe</span>
      </div>
    </footer>
  )
}
