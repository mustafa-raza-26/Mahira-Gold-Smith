import { useEffect, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "./firebase";

export default function useCol(name) {
  const [rows, setRows] = useState([]);
  useEffect(
    () => onSnapshot(collection(db, name), (s) => setRows(s.docs.map((d) => ({ id: d.id, ...d.data() })))),
    [name]
  );
  return rows;
}
