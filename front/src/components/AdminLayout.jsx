import { CalendarDays, Clock3, LogOut, Scissors, ShieldCheck } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import Brand from './Brand.jsx'

const sections = [
  { id: 'appointments', label: 'Agendamentos', icon: CalendarDays },
  { id: 'availability', label: 'Funcionamento', icon: Clock3 },
  { id: 'blocks', label: 'Bloqueios', icon: Scissors },
]

export default function AdminLayout({ activeSection, onSectionChange, children }) {
  const { logout } = useAuth()

  return (
    <div className="admin-shell">
      <header className="admin-header">
        <Brand />
        <div className="admin-header-right">
          <span className="admin-secure"><ShieldCheck size={15} /> Área segura</span>
          <button className="admin-logout" type="button" onClick={logout}><LogOut size={15} /> Sair</button>
        </div>
      </header>
      <div className="admin-body">
        <aside className="admin-sidebar">
          <p className="eyebrow">Painel</p>
          <nav aria-label="Seções administrativas">
            {sections.map(({ id, label, icon: Icon }) => (
              <button
                className={`admin-nav-link${activeSection === id ? ' active' : ''}`}
                key={id}
                type="button"
                aria-current={activeSection === id ? 'page' : undefined}
                onClick={() => onSectionChange(id)}
              >
                <Icon size={17} /> {label}
              </button>
            ))}
          </nav>
          <div className="admin-sidebar-note"><span>✳</span> Cuidado em cada detalhe</div>
        </aside>
        <main className="admin-content">{children}</main>
      </div>
    </div>
  )
}
