import { useEffect, useState } from "react";
import { addDoc, collection, doc, onSnapshot, serverTimestamp } from "firebase/firestore";
import { FaWhatsapp, FaFacebookF, FaInstagram } from "react-icons/fa";
import { db } from "../firebase";
import { SHOP } from "../config";
import useCol from "../useCol";

const wa = (t = "") => `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(t)}`;

const FAQ = [
  ["Is your gold hallmarked?", "Yes. Every piece is tested and its purity is written on your receipt."],
  ["Do you show the weight before I pay?", "Always. Your piece is weighed in front of you and the weight is recorded on the receipt."],
  ["Can I exchange or sell my jewellery back?", "Yes. Bring your receipt and we will value it at the day's rate, openly."],
  ["Do you make custom designs?", "We do. Send us a photo or a sketch on WhatsApp and we will quote you."],
];

function Card({ p }) {
  return (
    <article className="card">
      <div className="card-img">{p.image ? <img src={p.image} alt={p.name} loading="lazy" /> : <span>No photo</span>}</div>
      <h3>{p.name}</h3>
      <p className="muted">{[p.karat, p.weight && `${p.weight} g`].filter(Boolean).join(", ")}</p>
      <p className="price">{p.price || "Price on request"}</p>
      <a className="link" href={wa(`Assalam o Alaikum, I am interested in: ${p.name}`)} target="_blank" rel="noreferrer">
        Ask on WhatsApp
      </a>
    </article>
  );
}

export default function Home() {
  const products = useCol("products");
  const categories = useCol("categories");
  const [cat, setCat] = useState("All");
  const [form, setForm] = useState({ name: "", phone: "", message: "" });
  const [status, setStatus] = useState("");
  const [rates, setRates] = useState(null);
  useEffect(() => onSnapshot(doc(db, "settings", "rates"), (d) => setRates(d.exists() ? d.data() : null)), []);
  const rs = (n) => "Rs " + Number(n).toLocaleString("en-PK");

  const shown = cat === "All" ? products : products.filter((p) => p.category === cat);
  const best = products.filter((p) => p.bestSelling);

  async function send(e) {
    e.preventDefault();
    setStatus("sending");
    try {
      await addDoc(collection(db, "messages"), { ...form, createdAt: serverTimestamp(), read: false });
      setForm({ name: "", phone: "", message: "" });
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  return (
    <>
      <header className="nav">
        <strong className="logo">{SHOP.name}</strong>
        <nav>
          <a href="#about">About</a>
          <a href="#collection">Collection</a>
          <a href="#best">Best sellers</a>
          <a href="#faq">Questions</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>

      {rates && (
        <div className="rates">
          <span>Today's gold rate per tola</span>
          <span>24K: <b>{rs(rates.gold24)}</b></span>
          <span>22K: <b>{rs(rates.gold22)}</b></span>
          {rates.updatedAt && <small>Updated {rates.updatedAt.toDate().toLocaleDateString("en-GB")}</small>}
        </div>
      )}

      <section className="hero">
        <div>
          <p className="hero-kicker">Hallmarked gold jewellery</p>
          <h1>
            We don't sell gold.
            <br />
            <span>We give you trust</span>
          </h1>
          <p className="hero-sub">Every piece is tested, weighed in front of you, and backed by a written receipt.</p>
          <div className="row">
            <a className="btn" href="#collection">See the collection</a>
            <a className="btn ghost" href={wa("Assalam o Alaikum")} target="_blank" rel="noreferrer">Chat on WhatsApp</a>
          </div>
        </div>
        <div className="seal" aria-hidden="true"><b>22K</b><i>916</i><small>Verified</small></div>
      </section>

      <section id="about" className="sec narrow">
        <h2>Gold you can check with your own eyes</h2>
        <p>
          At {SHOP.name}, nothing is hidden. You see the purity test, you see the weight on the scale, and you leave with a
          receipt that says exactly what you bought. That is how we have earned families who come back for every occasion.
        </p>
        <ul className="pillars">
          <li><b>Tested purity</b>Karat and hallmark written on every receipt.</li>
          <li><b>Honest weight</b>Weighed in front of you, no rounding in our favour.</li>
          <li><b>Fair buy-back</b>Exchange or sell back at the day's rate.</li>
        </ul>
      </section>

      <section id="collection" className="sec dark">
        <h2>Our collection</h2>
        <div className="tabs">
          {["All", ...categories.map((c) => c.name)].map((c) => (
            <button key={c} className={c === cat ? "on" : ""} onClick={() => setCat(c)}>{c}</button>
          ))}
        </div>
        <div className="grid">{shown.map((p) => <Card key={p.id} p={p} />)}</div>
        {!shown.length && <p className="muted">New pieces are being added. Message us on WhatsApp to see what is in the shop.</p>}
      </section>

      <section id="best" className="sec">
        <h2>Best selling</h2>
        <div className="grid">{best.map((p) => <Card key={p.id} p={p} />)}</div>
        {!best.length && <p className="muted">Our most requested pieces will appear here.</p>}
      </section>

      <section id="faq" className="sec narrow">
        <h2>Questions</h2>
        {FAQ.map(([q, a]) => (
          <details key={q}><summary>{q}</summary><p>{a}</p></details>
        ))}
      </section>

      <section id="contact" className="sec dark">
        <div className="contact">
          <div>
            <h2>Visit or message us</h2>
            <p>{SHOP.address}</p>
            <p>{SHOP.hours}</p>
            <p>{SHOP.phone}</p>
            <div className="row social">
              <a href={SHOP.facebook} target="_blank" rel="noreferrer" aria-label="Facebook"><FaFacebookF /></a>
              <a href={SHOP.instagram} target="_blank" rel="noreferrer" aria-label="Instagram"><FaInstagram /></a>
              <a href={wa()} target="_blank" rel="noreferrer" aria-label="WhatsApp"><FaWhatsapp /></a>
            </div>
          </div>
          <form onSubmit={send}>
            <input required placeholder="Your name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <input required placeholder="Phone number" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <textarea required rows="4" placeholder="What are you looking for?" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
            <button className="btn" disabled={status === "sending"}>{status === "sending" ? "Sending" : "Send message"}</button>
            {status === "sent" && <p>Message sent. We will contact you soon.</p>}
            {status === "error" && <p>Could not send. Please message us on WhatsApp instead.</p>}
          </form>
        </div>
      </section>

      <footer className="py-6 text-center text-sm text-gray-500 border-t border-gray-200">
        <p>
          &copy; {new Date().getFullYear()} <span className="font-semibold text-gray-800">{SHOP.name}</span>. All rights reserved.
          <span className="mx-2"> &bull;</span>
          Developed by{" "}
          <a
            href="https://mustafa-raza-portfolio.netlify.app"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-blue-600 hover:underline"
          >
            Mustafa Raza
          </a>
        </p>
      </footer>


      <a className="wa-float" href={wa("Assalam o Alaikum")} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp"><FaWhatsapp /></a>
    </>
  );
}
