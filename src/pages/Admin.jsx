import { useEffect, useState } from "react";
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { addDoc, collection, deleteDoc, doc, getDoc, getDocs, query, serverTimestamp, setDoc, updateDoc, where, writeBatch } from "firebase/firestore";
import { uploadImage } from "../cloudinary";
import { auth, db } from "../firebase";
import useCol from "../useCol";

const EMPTY = { name: "", category: "", karat: "22K", weight: "", price: "", image: "", bestSelling: false };

function Login() {
  const [f, setF] = useState({ email: "", password: "" });
  const [err, setErr] = useState("");
  const go = async (e) => {
    e.preventDefault();
    try { await signInWithEmailAndPassword(auth, f.email, f.password); }
    catch { setErr("Wrong email or password."); }
  };
  return (
    <form className="login" onSubmit={go}>
      <h2>Admin login</h2>
      <input type="email" required placeholder="Email" onChange={(e) => setF({ ...f, email: e.target.value })} />
      <input type="password" required placeholder="Password" onChange={(e) => setF({ ...f, password: e.target.value })} />
      <button className="btn">Log in</button>
      {err && <p>{err}</p>}
    </form>
  );
}

function Products({ categories }) {
  const products = useCol("products");
  const [f, setF] = useState(EMPTY);
  const [id, setId] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });
  async function pick(e) {
    const file = e.target.files[0];
    if (!file) return;
    setBusy(true);
    try { setF((cur) => ({ ...cur, image: "" })); const url = await uploadImage(file); setF((cur) => ({ ...cur, image: url })); }
    catch { window.alert("Image upload failed. Check your Cloudinary settings in .env."); }
    setBusy(false);
  }

  async function save(e) {
    e.preventDefault();
    if (id) await updateDoc(doc(db, "products", id), f);
    else await addDoc(collection(db, "products"), f);
    setF(EMPTY); setId(null);
  }
  return (
    <>
      <form className="panel" onSubmit={save}>
        <h3>{id ? "Edit product" : "Add product"}</h3>
        <input required placeholder="Product name" value={f.name} onChange={set("name")} />
        <select required value={f.category} onChange={set("category")}>
          <option value="">Choose category</option>
          {categories.map((c) => <option key={c.id}>{c.name}</option>)}
        </select>
        <div className="row">
          <input placeholder="Karat (22K)" value={f.karat} onChange={set("karat")} />
          <input placeholder="Weight in grams" value={f.weight} onChange={set("weight")} />
          <input placeholder="Price (or leave empty)" value={f.price} onChange={set("price")} />
        </div>
        <label className="muted">Product photo</label>
        <input type="file" accept="image/*" onChange={pick} />
        {busy && <p className="muted">Uploading photo...</p>}
        {f.image && <img className="preview" src={f.image} alt="Preview" />}
        <label className="check"><input type="checkbox" checked={f.bestSelling} onChange={set("bestSelling")} /> Show in best selling</label>
        <div className="row">
          <button className="btn" disabled={busy}>{id ? "Save changes" : "Add product"}</button>
          {id && <button type="button" className="btn ghost" onClick={() => { setF(EMPTY); setId(null); }}>Cancel</button>}
        </div>
      </form>
      <ul className="list">
        {products.map((p) => (
          <li key={p.id}>
            {p.image && <img src={p.image} alt="" />}
            <span><b>{p.name}</b><br /><small>{p.category}{p.bestSelling && ", best selling"}</small></span>
            <button onClick={() => { setF({ ...EMPTY, ...p }); setId(p.id); window.scrollTo(0, 0); }}>Edit</button>
            <button onClick={() => window.confirm(`Delete ${p.name}?`) && deleteDoc(doc(db, "products", p.id))}>Delete</button>
          </li>
        ))}
      </ul>
    </>
  );
}

function Categories({ categories }) {
  const [name, setName] = useState("");
  const add = async (e) => { e.preventDefault(); await addDoc(collection(db, "categories"), { name: name.trim() }); setName(""); };
  const rename = async (c) => {
    const n = (window.prompt("New category name", c.name) || "").trim();
    if (!n || n === c.name) return;
    const b = writeBatch(db);
    b.update(doc(db, "categories", c.id), { name: n });
    const used = await getDocs(query(collection(db, "products"), where("category", "==", c.name)));
    used.forEach((d) => b.update(d.ref, { category: n }));
    await b.commit();
  };
  const remove = async (c) => {
    const used = await getDocs(query(collection(db, "products"), where("category", "==", c.name)));
    if (used.size) return window.alert(`${used.size} product(s) use "${c.name}". Move them to another category first.`);
    if (window.confirm(`Delete ${c.name}?`)) await deleteDoc(doc(db, "categories", c.id));
  };
  return (
    <>
      <form className="panel row" onSubmit={add}>
        <input required placeholder="New category (Rings, Necklace Sets...)" value={name} onChange={(e) => setName(e.target.value)} />
        <button className="btn">Add category</button>
      </form>
      <ul className="list">
        {categories.map((c) => (
          <li key={c.id}>
            <span><b>{c.name}</b></span>
            <button onClick={() => rename(c)}>Edit</button>
            <button onClick={() => remove(c)}>Delete</button>
          </li>
        ))}
      </ul>
    </>
  );
}

function Rates() {
  const [r, setR] = useState({ gold24: "", gold22: "" });
  const [saved, setSaved] = useState(false);
  useEffect(() => { getDoc(doc(db, "settings", "rates")).then((d) => d.exists() && setR(d.data())); }, []);
  const save = async (e) => {
    e.preventDefault();
    await setDoc(doc(db, "settings", "rates"), { gold24: r.gold24, gold22: r.gold22, updatedAt: serverTimestamp() });
    setSaved(true);
  };
  return (
    <form className="panel" onSubmit={save}>
      <h3>Today's gold rate (per tola, in Rs)</h3>
      <input required placeholder="24K per tola, e.g. 325000" value={r.gold24} onChange={(e) => { setSaved(false); setR({ ...r, gold24: e.target.value }); }} />
      <input required placeholder="22K per tola, e.g. 298000" value={r.gold22} onChange={(e) => { setSaved(false); setR({ ...r, gold22: e.target.value }); }} />
      <button className="btn">Update rate</button>
      {saved && <p className="muted">Rate updated on the website.</p>}
    </form>
  );
}

function Inbox() {
  const msgs = useCol("messages").sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
  return (
    <ul className="list inbox">
      {msgs.map((m) => (
        <li key={m.id} className={m.read ? "" : "unread"}>
          <span>
            <b>{m.name}</b> <small>{m.phone} {m.createdAt && `, ${m.createdAt.toDate().toLocaleString()}`}</small>
            <br />{m.message}
          </span>
          <a href={`https://wa.me/${m.phone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer">Reply</a>
          <button onClick={() => updateDoc(doc(db, "messages", m.id), { read: !m.read })}>{m.read ? "Mark unread" : "Mark read"}</button>
          <button onClick={() => window.confirm("Delete message?") && deleteDoc(doc(db, "messages", m.id))}>Delete</button>
        </li>
      ))}
      {!msgs.length && <p className="muted">No messages yet. Customer messages from the contact form show up here.</p>}
    </ul>
  );
}

export default function Admin() {
  const [user, setUser] = useState(undefined);
  const [tab, setTab] = useState("products");
  const categories = useCol("categories");
  useEffect(() => onAuthStateChanged(auth, setUser), []);
  useEffect(() => {
    const m = document.createElement("meta");
    m.name = "robots"; m.content = "noindex, nofollow";
    document.head.appendChild(m);
    return () => m.remove();
  }, []);

  if (user === undefined) return null;
  if (!user) return <div className="admin"><Login /></div>;
  return (
    <div className="admin">
      <div className="admin-bar">
        <strong>Mahira Gold Smith admin</strong>
        <button onClick={() => signOut(auth)}>Log out</button>
      </div>
      <div className="tabs">
        {["products", "categories", "rates", "inbox"].map((t) => (
          <button key={t} className={t === tab ? "on" : ""} onClick={() => setTab(t)}>{t[0].toUpperCase() + t.slice(1)}</button>
        ))}
      </div>
      {tab === "products" && <Products categories={categories} />}
      {tab === "categories" && <Categories categories={categories} />}
      {tab === "rates" && <Rates />}
      {tab === "inbox" && <Inbox />}
    </div>
  );
}
