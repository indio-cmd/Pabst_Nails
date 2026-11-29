import { useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import Footer from './Footer.jsx'
import Header from './Header.jsx'

export default function SiteLayout() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return

    const selector = 'main section:not(.hero-section), .service-card, .service-card-photo > img, .gallery-main > img, .gallery-thumbnail'
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        entry.target.dataset.reveal = 'visible'
        observer.unobserve(entry.target)
      })
    }, { threshold: 0.12, rootMargin: '0px 0px -24px 0px' })

    function observeMatches(node) {
      if (node.nodeType !== 1) return
      if (node.matches(selector)) {
        node.dataset.reveal = 'pending'
        observer.observe(node)
      }
      node.querySelectorAll(selector).forEach((element) => {
        element.dataset.reveal = 'pending'
        observer.observe(element)
      })
    }

    observeMatches(document.body)
    const mutations = new MutationObserver((records) => {
      records.forEach((record) => record.addedNodes.forEach(observeMatches))
    })
    mutations.observe(document.body, { childList: true, subtree: true })

    return () => {
      mutations.disconnect()
      observer.disconnect()
    }
  }, [])

  return (
    <div className="site-shell">
      <Header />
      <main><Outlet /></main>
      <Footer />
    </div>
  )
}
