import { useEffect, useState } from 'react'
import { Link, NavLink, useParams } from 'react-router-dom'
import gsap from 'gsap'
import { Carousel } from 'bootstrap'
import { addDoc, collection, serverTimestamp } from 'firebase/firestore'
import { db } from './firebase.js'
import { useCatalog } from './useCatalog.js'
import { config, waLink, fmt, useRates, useSeo, useReveal } from './lib.js'
import { PageHead, ProductGrid } from './components.jsx'

/* ---------- Home ---------- */
function Hero() {
  return (
    <section className="hero">
      <div className="container">
        <div className="row align-items-center g-5">
          <div className="col-lg-7 order-2 order-lg-1">
            <p className="hero-anim mb-3" style={{ color: '#d4af37' }}>Pure 21K gold jewellery</p>
            <h1 className="hero-anim">
              We don&rsquo;t sell gold.<br />
              <span className="gold-text">We give you trust.</span>
            </h1>
            <p className="hero-anim mt-4 mb-4" style={{ maxWidth: 520, fontSize: '1.1rem' }}>
              Every piece is weighed in front of you, priced fairly, and made with the honesty our customers have relied on for generations.
            </p>
            <div className="hero-anim d-flex flex-wrap gap-3">
              <Link to="/products" className="btn btn-gold">View our products</Link>
              <Link to="/rates" className="btn btn-outline-gold">Today&rsquo;s gold rate</Link>
            </div>
          </div>
          <div className="col-lg-5 order-1 order-lg-2 text-center">
            <img src=".src/assets/ayesha_gold_smith_hero_logo.png" alt="Ayesha Gold Smith logo" className="hero-logo" />
          </div>
        </div>
      </div>
    </section>
  )
}

function About() {
  const points = ['21K gold, openly weighed', 'Clear pricing, no hidden charges', 'Custom and bridal designs', 'Repairs and remaking of old jewellery']
  return (
    <section id="about" style={{ background: '#080808' }}>
      <div className="container">
        <div className="row align-items-center g-5">
          <div className="col-lg-6 reveal">
            <h2 className="section-title">A goldsmith you can <span className="gold-text">rely on</span></h2>
            <div className="divider"></div>
            <p>Ayesha Gold Smith works with 21K gold, the standard most families here choose for weddings, gifts and savings. We keep the process simple: you see the gold, you see the weight, and you know what you are paying for.</p>
            <p>Whether you need a bridal set, a daily-wear ring, or a family piece remade into something new, our craftsmen finish each item by hand and stand behind it.</p>
          </div>
          <div className="col-lg-6 reveal">
            <div className="row g-3">
              {points.map((p) => (
                <div className="col-6" key={p}>
                  <div className="product-card p-4 h-100 text-center">
                    <div className="gold-text font-display" style={{ fontSize: '2rem' }}>✦</div>
                    <p className="mb-0 mt-2">{p}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function Reviews({ items }) {
  useEffect(() => {
    const el = document.getElementById('reviewCarousel')
    if (!el || !items.length) return
    const c = new Carousel(el, { ride: 'carousel', interval: 5000 })
    return () => c.dispose()
  }, [items])
  if (!items.length) return null
  return (
    <section>
      <div className="container">
        <div className="text-center mb-4 reveal">
          <h2 className="section-title">What our customers say</h2>
          <div className="divider mx-auto"></div>
        </div>
        <div id="reviewCarousel" className="carousel slide reveal">
          <div className="carousel-indicators" style={{ marginBottom: 0 }}>
            {items.map((r, i) => (
              <button key={r.id} type="button" data-bs-target="#reviewCarousel" data-bs-slide-to={i} className={i === 0 ? 'active' : ''} aria-label={`Review ${i + 1}`}></button>
            ))}
          </div>
          <div className="carousel-inner">
            {items.map((r, i) => (
              <div className={`carousel-item ${i === 0 ? 'active' : ''}`} key={r.id}>
                <div className="review">
                  <div className="gold-text" style={{ fontSize: '1.4rem', letterSpacing: '.3rem' }}>★★★★★</div>
                  <p className="mt-3">&ldquo;{r.text}&rdquo;</p>
                  <h3 className="h5 gold-text mb-0">{r.name}</h3>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export function Home() {
  const { products, reviews, loaded } = useCatalog()
  useSeo({
    title: 'Ayesha Gold Smith | 21K Gold Jewellery, Bridal Sets and Bangles',
    description: 'Ayesha Gold Smith sells pure 21K gold jewellery: bridal sets, bangles, rings, chains and earrings. Honest weight, fair price, made by hand.',
    path: '/',
  })
  useReveal(loaded)
  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
      tl.from('.hero-logo', { scale: 0.75, opacity: 0, rotate: -10, duration: 1.4, ease: 'back.out(1.5)' })
        .from('.hero-anim', { y: 36, opacity: 0, duration: 0.9, stagger: 0.14 }, '-=0.9')
      gsap.to('.hero-logo', { y: -12, duration: 2.6, repeat: -1, yoyo: true, ease: 'sine.inOut', delay: 1.6 })
    })
    return () => ctx.revert()
  }, [])
  const best = products.filter((p) => p.bestSeller)
  return (
    <>
      <Hero />
      <About />
      {products.length > 0 && (
        <section>
          <div className="container">
            <div className="text-center mb-5 reveal">
              <h2 className="section-title">Our products</h2>
              <div className="divider mx-auto"></div>
              <p style={{ maxWidth: 560, margin: '0 auto' }}>Everything is made in 21K gold. Browse by category or visit us to see the full range.</p>
            </div>
            <ProductGrid items={products.slice(0, 6)} />
            <div className="text-center mt-5 reveal"><Link to="/products" className="btn btn-outline-gold">View all products</Link></div>
          </div>
        </section>
      )}
      {best.length > 0 && (
        <section style={{ background: '#080808' }}>
          <div className="container">
            <div className="text-center mb-5 reveal">
              <h2 className="section-title">Best selling</h2>
              <div className="divider mx-auto"></div>
              <p style={{ maxWidth: 560, margin: '0 auto' }}>The pieces our customers come back for most.</p>
            </div>
            <ProductGrid items={best} tag="Best seller" cols="col-12 col-sm-6 col-lg-3" />
          </div>
        </section>
      )}
      <Reviews items={reviews} />
      <section className="text-center" style={{ background: '#080808' }}>
        <div className="container reveal">
          <h2 className="section-title">Visit our shop</h2>
          <div className="divider mx-auto"></div>
          <p className="mb-4">See the gold in person, or check today&rsquo;s rate before you come.</p>
          <Link to="/contact" className="btn btn-gold me-2 mb-2">Contact and directions</Link>
          <Link to="/rates" className="btn btn-outline-gold mb-2">Gold rate today</Link>
        </div>
      </section>
    </>
  )
}

/* ---------- Products (with category navbar) ---------- */
export function Products() {
  const { slug } = useParams()
  const { products, categories, loaded } = useCatalog()
  const cat = categories.find((c) => c.slug === slug)
  const list = slug ? products.filter((p) => p.category === slug) : products
  useSeo({
    title: cat ? `${cat.name} in 21K Gold | Ayesha Gold Smith` : 'Gold Jewellery Collection | Ayesha Gold Smith',
    description: cat
      ? `Browse ${cat.name.toLowerCase()} in pure 21K gold from Ayesha Gold Smith. Honest weight and fair price.`
      : 'Browse our 21K gold jewellery: bridal sets, bangles, rings, earrings and chains. Filter by category.',
    path: slug ? `/products/${slug}` : '/products',
  })
  useReveal(loaded, slug)
  const missing = loaded && slug && !cat
  return (
    <section>
      <div className="container">
        <PageHead title={cat ? cat.name : 'Our products'} text="Every piece is 21K gold. Message us on WhatsApp about any design you like." />
        <nav className="cat-bar" aria-label="Product categories">
          <NavLink to="/products" end className={({ isActive }) => `cat-pill ${isActive ? 'active' : ''}`}>All</NavLink>
          {categories.map((c) => (
            <NavLink key={c.id} to={`/products/${c.slug}`} className={({ isActive }) => `cat-pill ${isActive ? 'active' : ''}`}>{c.name}</NavLink>
          ))}
        </nav>
        <div className="mt-4">
          {missing && <p className="text-center">This category was not found. <Link to="/products" style={{ color: '#d4af37' }}>See all products</Link></p>}
          {loaded && !missing && list.length === 0 && <p className="text-center">No products in this category yet. Message us and we can show you what is available.</p>}
          <ProductGrid items={list} />
        </div>
      </div>
    </section>
  )
}

/* ---------- Rates ---------- */
const TOLA = 11.664 // grams
const karats = [['24K', 'k24'], ['22K', 'k22'], ['21K', 'k21'], ['18K', 'k18']]

export function Rates() {
  const { rates, loaded } = useRates()
  useSeo({
    title: 'Today\u2019s 21K Gold Rate | Ayesha Gold Smith',
    description: 'See today\u2019s 21K, 22K, 24K and 18K gold rate per gram, per 10 grams and per tola from Ayesha Gold Smith.',
    path: '/rates',
  })
  useReveal(loaded)
  const rows = karats.filter(([, k]) => Number(rates?.[k]) > 0)
  return (
    <section>
      <div className="container" style={{ maxWidth: 860 }}>
        <PageHead title="Gold rate today" text="Our rates for each karat, updated by the shop." />
        {loaded && rows.length > 0 && (
          <div className="reveal">
            <div className="table-responsive">
              <table className="table rate-table align-middle text-center">
                <thead><tr><th>Karat</th><th>Per gram</th><th>Per 10 grams</th><th>Per tola</th></tr></thead>
                <tbody>
                  {rows.map(([label, k]) => {
                    const tola = Number(rates[k])
                    return (
                      <tr key={k} className={k === 'k21' ? 'hl' : ''}>
                        <td>{label}{k === 'k21' && <span className="karat ms-2">Our standard</span>}</td>
                        <td>Rs {fmt(tola / TOLA)}</td>
                        <td>Rs {fmt((tola * 10) / TOLA)}</td>
                        <td>Rs {fmt(tola)}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            {rates.updatedAt && <p className="mb-1" style={{ color: '#8d8672' }}>Last updated: {rates.updatedAt.toDate().toLocaleString()}</p>}
            {rates.note && <p className="mb-1">{rates.note}</p>}
          </div>
        )}
        {loaded && rows.length === 0 && <p className="text-center reveal">Today&rsquo;s rates are being updated. Please message us for the current rate.</p>}
        <div className="reveal mt-4">
          <p style={{ color: '#b9b29c' }}>Rates are a guide and can change during the day. The final price depends on the weight and making charges of the piece. One tola is {TOLA} grams, and 21K gold is 87.5% pure gold (21 parts out of 24).</p>
          <a href={waLink('Hello, what is the gold rate right now?')} target="_blank" rel="noreferrer" className="btn btn-gold mt-2">Ask for the exact rate on WhatsApp</a>
        </div>
      </div>
    </section>
  )
}

/* ---------- Contact ---------- */
function ContactForm() {
  const [status, setStatus] = useState('idle')
  const submit = async (e) => {
    e.preventDefault()
    const form = e.currentTarget
    const f = new FormData(form)
    if (f.get('website')) return // honeypot
    setStatus('sending')
    try {
      await addDoc(collection(db, 'messages'), {
        name: f.get('name').trim(), phone: f.get('phone').trim(), message: f.get('message').trim(),
        read: false, createdAt: serverTimestamp(),
      })
      form.reset()
      setStatus('sent')
    } catch { setStatus('error') }
  }
  return (
    <form onSubmit={submit} className="mt-5">
      <h2 className="h4 mb-3">Send us a message</h2>
      <input name="website" tabIndex="-1" autoComplete="off" className="d-none" aria-hidden="true" />
      <div className="row g-3">
        <div className="col-sm-6"><input className="field" name="name" placeholder="Your name" required maxLength="99" aria-label="Your name" /></div>
        <div className="col-sm-6"><input className="field" name="phone" placeholder="Phone number" required maxLength="29" aria-label="Phone number" /></div>
        <div className="col-12"><textarea className="field" name="message" rows="3" placeholder="What are you looking for?" required maxLength="999" aria-label="Message"></textarea></div>
      </div>
      <button className="btn btn-gold mt-3" disabled={status === 'sending'}>{status === 'sending' ? 'Sending...' : 'Send message'}</button>
      <p className="mt-2 mb-0" role="status" style={{ color: status === 'error' ? '#e07a7a' : '#d4af37' }}>
        {status === 'sent' && 'Thank you. We will call you back soon.'}
        {status === 'error' && 'Message could not be sent. Please call us or use WhatsApp.'}
      </p>
    </form>
  )
}

export function Contact() {
  useSeo({
    title: 'Contact and Shop Location | Ayesha Gold Smith',
    description: 'Visit Ayesha Gold Smith or contact us by phone, WhatsApp or message. Find our address, opening hours and map.',
    path: '/contact',
  })
  useReveal()
  const rows = [['📍', 'Shop address', config.address], ['📞', 'Phone', config.phone], ['✉', 'Email', config.email], ['🕒', 'Opening hours', config.hours]]
  return (
    <section>
      <div className="container">
        <PageHead title="Contact us" text="Come see the gold in person, or message us to ask about a design." />
        <div className="row g-5 mt-1">
          <div className="col-lg-5 reveal">
            {rows.map(([ico, title, text]) => (
              <div className="info-row" key={title}>
                <span className="ico">{ico}</span>
                <div><h2 className="h6 mb-0 gold-text">{title}</h2><span>{text}</span></div>
              </div>
            ))}
            <a className="btn btn-gold mt-2" href={waLink()} target="_blank" rel="noreferrer">Message on WhatsApp</a>
            <ContactForm />
          </div>
          <div className="col-lg-7 reveal">
            <div className="map-wrap">
              <iframe title="Ayesha Gold Smith location" loading="lazy" referrerPolicy="no-referrer-when-downgrade" src={config.mapSrc}></iframe>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
