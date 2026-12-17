import { Routes, Route, Navigate } from 'react-router-dom'
import { Navbar, Marquee, Footer, WhatsAppFab, ScrollManager } from './components.jsx'
import { Home, Products, Rates, Contact } from './pages.jsx'

export default function App() {
  return (
    <>
      <Navbar />
      <div style={{ paddingTop: 88 }}><Marquee /></div>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products/:slug?" element={<Products />} />
          <Route path="/rates" element={<Rates />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
      <WhatsAppFab />
      <ScrollManager />
    </>
  )
}
