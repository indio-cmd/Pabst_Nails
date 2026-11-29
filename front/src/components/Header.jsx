import { useEffect, useState } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import Brand from './Brand.jsx'

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const isHome = useLocation().pathname === '/'
  const closeMenu = () => setMenuOpen(false)

  useEffect(() => {
    function updateScrollState() {
      const nextState = window.scrollY > 24
      setIsScrolled((currentState) => currentState === nextState ? currentState : nextState)
    }

    updateScrollState()
    window.addEventListener('scroll', updateScrollState, { passive: true })
    return () => window.removeEventListener('scroll', updateScrollState)
  }, [])

  return (
    <header className={`site-header${isHome ? ' site-header-overlay' : ''}${isScrolled ? ' is-scrolled' : ''}`}>
      <div className="container header-inner">
        <Brand light={isHome} />
        <button
          className="icon-button mobile-menu-toggle"
          type="button"
          aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
        <nav className={`main-nav${menuOpen ? ' is-open' : ''}`} aria-label="Navegação principal">
          <NavLink to="/" end onClick={closeMenu}>Início</NavLink>
          <NavLink to="/servicos" onClick={closeMenu}>Serviços</NavLink>
          <NavLink to="/localizacao" onClick={closeMenu}>Localização</NavLink>
          <Link className="button button-dark button-small" to="/agendar" onClick={closeMenu}>
            Agendar <ArrowUpRight size={15} />
          </Link>
        </nav>
      </div>
    </header>
  )
}
