"use client";
import { useEffect, useState } from "react";

export default function DocumentDetail({ params }: { params: { id: string } }) {
  const { id } = params;
  const [doc, setDoc] = useState<any | null>(null);
  const [showSign, setShowSign] = useState(false);
  const [sign, setSign] = useState({ username: "", password: "", meaning: "Approval", userId: "admin" });
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const res = await fetch(`/api/documents/${id}`);
    if (res.ok) setDoc(await res.json());
  }

  useEffect(() => { load(); }, [id]);

  async function transition(next: string) {
    if (next === "Approved") { setShowSign(true); return; }
    await fetch(`/api/documents/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ statusTransition: { next, userId: "admin" } }) });
    await load();
  }

  async function approveWithSignature(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const s = await fetch("/api/esign", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(sign) });
    if (!s.ok) { setError("Invalid credentials"); return; }
    await fetch(`/api/documents/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ statusTransition: { next: "Approved", userId: sign.userId, signature: { username: sign.username, meaning: sign.meaning } } }) });
    setShowSign(false);
    await load();
  }

  if (!doc) return <div>Loading...</div>;

  const transitions: Record<string, string[]> = {
    Draft: ["In Review"],
    "In Review": ["Approved"],
    Approved: ["Effective", "Obsolete"],
    Effective: ["Obsolete"],
    Obsolete: [],
  };

  return (
    <div className="space-y-4">
      <div className="card">
        <div className="mb-2 flex items-center justify-between">
          <h1 className="text-xl font-semibold">{doc.title}</h1>
          <span className="rounded bg-gray-100 px-2 py-1 text-sm">{doc.status}</span>
        </div>
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div><b>Number:</b> {doc.number}</div>
          <div><b>Version:</b> {doc.version}</div>
          <div><b>Created:</b> {doc.dateCreated}</div>
          <div><b>Category:</b> {doc.documentCategory}</div>
          <div><b>Security:</b> {doc.documentSecurity}</div>
          <div><b>Kind:</b> {doc.kind}</div>
        </div>
      </div>

      <div className="card flex gap-2">
        {transitions[doc.status].map((n) => (
          <button key={n} className="btn" onClick={() => transition(n)}>{n}</button>
        ))}
        {transitions[doc.status].length === 0 && <div className="text-sm text-gray-600">No further transitions.</div>}
      </div>

      {showSign && (
        <div className="card max-w-md">
          <h3 className="mb-2 text-base font-semibold">Electronic Signature Required</h3>
          <form className="space-y-2" onSubmit={approveWithSignature}>
            <div>
              <label className="label">Username</label>
              <input className="input" value={sign.username} onChange={(e) => setSign({ ...sign, username: e.target.value })} required />
            </div>
            <div>
              <label className="label">Password</label>
              <input type="password" className="input" value={sign.password} onChange={(e) => setSign({ ...sign, password: e.target.value })} required />
            </div>
            <div>
              <label className="label">Meaning</label>
              <input className="input" value={sign.meaning} onChange={(e) => setSign({ ...sign, meaning: e.target.value })} required />
            </div>
            {error && <div className="text-sm text-red-600">{error}</div>}
            <div className="flex gap-2">
              <button className="btn" type="submit">Sign & Approve</button>
              <button className="btn bg-gray-500 hover:bg-gray-600" type="button" onClick={() => setShowSign(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
