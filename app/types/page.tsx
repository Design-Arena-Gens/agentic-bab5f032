"use client";
import { useEffect, useState } from "react";

interface DocumentType { id: string; type: string; description: string }

export default function TypesPage() {
  const [types, setTypes] = useState<DocumentType[]>([]);
  const [type, setType] = useState("");
  const [description, setDescription] = useState("");

  useEffect(() => {
    fetch("/api/document-types").then(r => r.json()).then(setTypes);
  }, []);

  async function addType(e: React.FormEvent) {
    e.preventDefault();
    const body = { type, description };
    const res = await fetch("/api/document-types", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (res.ok) {
      const created = await res.json();
      setTypes([created, ...types]);
      setType("");
      setDescription("");
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Document Types</h1>
      <form onSubmit={addType} className="card grid grid-cols-1 gap-3 md:grid-cols-3">
        <div className="md:col-span-1">
          <label className="label">Type</label>
          <input className="input" value={type} onChange={(e) => setType(e.target.value)} required />
        </div>
        <div className="md:col-span-2">
          <label className="label">Description</label>
          <input className="input" value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
        <div className="md:col-span-3">
          <button className="btn" type="submit">Add Type</button>
        </div>
      </form>

      <div className="card">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left">
              <th className="p-2">Type</th>
              <th className="p-2">Description</th>
            </tr>
          </thead>
          <tbody>
            {types.map(t => (
              <tr key={t.id} className="border-t">
                <td className="p-2">{t.type}</td>
                <td className="p-2">{t.description}</td>
              </tr>
            ))}
            {types.length === 0 && <tr><td className="p-2 text-gray-500" colSpan={2}>No types yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
