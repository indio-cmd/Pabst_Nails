import { ArrowUpRight, MessageCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import Brand from './Brand.jsx'

const whatsappUrl = `https://wa.me/5547997927023?text=${encodeURIComponent('Olá! Gostaria de conhecer os serviços do Pabst Nails e saber mais sobre os agendamentos.')}`

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-main">
        <div>
          <Brand />
          <p>Seu momento de cuidado começa nos detalhes.</p>
          <p>Rua dos Holandeses, 295 - Pirabeiraba, Joinville - SC, Brasil</p>
        </div>
        <div className="footer-links">
          <Link to="/servicos">Conheça os serviços</Link>
          <Link to="/localizacao">Localização <ArrowUpRight size={14} /></Link>
          <Link to="/agendar">Agendar um horário <ArrowUpRight size={14} /></Link>
          <a href={whatsappUrl} target="_blank" rel="noreferrer">
            <MessageCircle size={14} /> WhatsApp (47) 99792-7023
          </a>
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
