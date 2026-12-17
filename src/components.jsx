import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { config, waLink, useRates, fmt } from './lib.js'

const links = [['/', 'Home'], ['/#about', 'About'], ['/products', 'Products'], ['/rates', 'Rates'], ['/contact', 'Contact']]
const closeMenu = () => document.getElementById('nav')?.classList.remove('show')

export function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return (
    <nav className={`navbar navbar-expand-lg fixed-top site-nav ${scrolled ? 'scrolled' : ''}`}>
      <div className="container">
        <Link className="navbar-brand d-flex align-items-center gap-2" to="/">
          <img src="/logo.svg" alt="" width="42" height="42" />
          <span className="font-display text-2xl gold-text">{config.name}</span>
        </Link>
        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#nav" aria-controls="nav" aria-label="Toggle menu">
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="nav">
          <ul className="navbar-nav ms-auto align-items-lg-center gap-lg-3">
            {links.map(([to, label]) => (
              <li className="nav-item" key={label}>
                {label === 'About'
                  ? <Link className="nav-link" to={to} onClick={closeMenu}>{label}</Link>
                  : <NavLink end={to === '/'} to={to} onClick={closeMenu} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>{label}</NavLink>}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </nav>
  )
}

export function Marquee() {
  const { rates } = useRates()
  const items = [
    'We don\u2019t sell gold. We give you trust.',
    'Pure 21K gold jewellery',
    rates?.k21 ? `21K gold today: Rs ${fmt(rates.k21)} per tola` : null,
    'Honest weight. Fair price.',
  ].filter(Boolean)
  const group = (hidden) => (
    <div className="marquee-group" aria-hidden={hidden || undefined}>
      {items.map((t) => <span key={t}>{t}<b className="mx-4">✦</b></span>)}
    </div>
  )
  return (
    <div className="marquee" role="marquee" aria-label="Shop announcements">
      <div className="marquee-track">{group(false)}{group(true)}</div>
    </div>
  )
}

export function WhatsAppFab() {
  return (
    <a className="wa-fab" href={waLink()} target="_blank" rel="noreferrer" aria-label="Chat with us on WhatsApp">
      <svg width="30" height="30" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <path d="M13.601 2.326A7.85 7.85 0 0 0 7.994 0C3.627 0 .068 3.558.064 7.926c0 1.399.366 2.76 1.057 3.965L0 16l4.204-1.102a7.9 7.9 0 0 0 3.79.965h.004c4.368 0 7.926-3.558 7.93-7.93A7.9 7.9 0 0 0 13.6 2.326zM7.994 14.521a6.6 6.6 0 0 1-3.356-.92l-.24-.144-2.494.654.666-2.433-.156-.251a6.56 6.56 0 0 1-1.007-3.505c0-3.626 2.957-6.584 6.591-6.584a6.56 6.56 0 0 1 4.66 1.931 6.56 6.56 0 0 1 1.928 4.66c-.004 3.639-2.961 6.592-6.592 6.592m3.615-4.934c-.197-.099-1.17-.578-1.353-.646-.182-.065-.315-.099-.445.099-.133.197-.513.646-.627.775-.114.133-.232.148-.43.05-.197-.1-.836-.308-1.592-.985-.59-.525-.985-1.175-1.103-1.372-.114-.198-.011-.304.088-.403.087-.088.197-.232.296-.346.1-.114.133-.198.198-.33.065-.134.034-.248-.015-.347-.05-.099-.445-1.076-.612-1.47-.16-.389-.323-.335-.445-.34-.114-.007-.247-.007-.38-.007a.73.73 0 0 0-.529.247c-.182.198-.691.677-.691 1.654s.71 1.916.81 2.049c.098.133 1.394 2.132 3.383 2.992.47.205.84.326 1.129.418.475.152.904.129 1.246.08.38-.058 1.171-.48 1.338-.943.164-.464.164-.86.114-.943-.049-.084-.182-.133-.38-.232" />
      </svg>
    </a>
  )
}

export function ScrollManager() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }), 80)
    else window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname, hash])
  return null
}

export function PageHead({ title, text }) {
  return (
    <div className="text-center mb-4 reveal">
      <h1 className="section-title">{title}</h1>
      <div className="divider mx-auto"></div>
      {text && <p style={{ maxWidth: 620, margin: '0 auto' }}>{text}</p>}
    </div>
  )
}

export function ProductCard({ item, tag }) {
  return (
    <div className="product-card reveal position-relative">
      {tag && <span className="tag">{tag}</span>}
      <div className="product-img">
        {item.image ? <img src={item.image} alt={`${item.name}, 21K gold jewellery`} loading="lazy" /> : <span>✦</span>}
      </div>
      <div className="p-4">
        <div className="d-flex justify-content-between align-items-start gap-2">
          <h3 className="h4 mb-2">{item.name}</h3>
          <span className="karat">21K</span>
        </div>
        <p className="mb-3" style={{ color: '#b9b29c' }}>{item.desc}</p>
        <a href={waLink(`Hello, I am interested in the ${item.name}.`)} target="_blank" rel="noreferrer" className="text-decoration-none" style={{ color: '#d4af37' }}>
          Ask about this piece on WhatsApp
        </a>
      </div>
    </div>
  )
}

export function ProductGrid({ items, tag, cols = 'col-12 col-md-6 col-lg-4' }) {
  return (
    <div className="row g-4">
      {items.map((p) => <div className={cols} key={p.id}><ProductCard item={p} tag={tag} /></div>)}
    </div>
  )
}

export function Footer() {
  return (
    <footer className="py-5">
      <div className="container">
        <div className="row g-4">
          <div className="col-md-5">
            <div className="d-flex align-items-center gap-2 mb-3">
              <img src="/logo.svg" alt="" width="46" height="46" />
              <span className="font-display text-2xl gold-text">{config.name}</span>
            </div>
            <p style={{ color: '#b9b29c', maxWidth: 360 }}>We don&rsquo;t sell gold. We give you trust. Pure 21K gold jewellery.</p>
          </div>
          <div className="col-6 col-md-3">
            <h2 className="h5 gold-text">Explore</h2>
            <ul className="list-unstyled">
              {links.map(([to, label]) => <li key={label}><Link to={to}>{label}</Link></li>)}
            </ul>
          </div>
          <div className="col-6 col-md-4">
            <h2 className="h5 gold-text">Contact</h2>
            <ul className="list-unstyled" style={{ color: '#b9b29c' }}>
              <li><a href={`tel:${config.phone.replace(/\s/g, '')}`}>{config.phone}</a></li>
              <li>{config.email}</li>
              <li>{config.hours}</li>
            </ul>
          </div>
        </div>
        <hr style={{ borderColor: 'rgba(212,175,55,.25)' }} />
        <p className="text-center mb-0" style={{ color: '#8d8672', fontSize: '.9rem' }}>
          &copy; {new Date().getFullYear()} {config.name}. All rights reserved.
        </p>
      </div>
    </footer>
  )
}
