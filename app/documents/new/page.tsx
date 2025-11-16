"use client";
import { useEffect, useState } from "react";

interface DocumentType { id: string; type: string }

export default function NewDocumentPage() {
  const [types, setTypes] = useState<DocumentType[]>([]);
  const [form, setForm] = useState({
    title: "",
    number: "",
    version: "1.0",
    dateCreated: new Date().toISOString().slice(0,10),
    createdByUserId: "admin", // simplified; in a real app, use session
    dateOfIssue: "",
    issuedByUserId: "",
    issuerRole: "Approver",
    effectiveFromDate: "",
    dateOfNextIssue: "",
    documentTypeId: "",
    documentCategory: "",
    documentSecurity: "internal",
    kind: "procedure",
  } as any);

  useEffect(() => {
    fetch("/api/document-types").then(r => r.json()).then(setTypes);
  }, []);

  function set<K extends string>(key: K, value: any) {
    setForm((prev: any) => ({ ...prev, [key]: value }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/documents", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    if (res.ok) {
      const d = await res.json();
      window.location.href = `/documents/${d.id}`;
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Create Document</h1>
      <form onSubmit={submit} className="card grid grid-cols-1 gap-3 md:grid-cols-2">
        <div>
          <label className="label">Title</label>
          <input className="input" value={form.title} onChange={(e) => set("title", e.target.value)} required />
        </div>
        <div>
          <label className="label">Document Number</label>
          <input className="input" value={form.number} onChange={(e) => set("number", e.target.value)} required />
        </div>
        <div>
          <label className="label">Version</label>
          <input className="input" value={form.version} onChange={(e) => set("version", e.target.value)} required />
        </div>
        <div>
          <label className="label">Date Created</label>
          <input type="date" className="input" value={form.dateCreated} onChange={(e) => set("dateCreated", e.target.value)} required />
        </div>
        <div>
          <label className="label">Document Type</label>
          <select className="input" value={form.documentTypeId} onChange={(e) => set("documentTypeId", e.target.value)} required>
            <option value="">Select type</option>
            {types.map(t => <option key={t.id} value={t.id}>{t.type}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Category</label>
          <input className="input" value={form.documentCategory} onChange={(e) => set("documentCategory", e.target.value)} />
        </div>
        <div>
          <label className="label">Security</label>
          <select className="input" value={form.documentSecurity} onChange={(e) => set("documentSecurity", e.target.value)}>
            <option value="confidential">confidential</option>
            <option value="internal">internal</option>
            <option value="restricted">restricted</option>
            <option value="public">public</option>
          </select>
        </div>
        <div>
          <label className="label">Kind</label>
          <select className="input" value={form.kind} onChange={(e) => set("kind", e.target.value)}>
            {[
              "manual","procedure","process","work instruction","policy","checklist","format","template","masters"
            ].map(k => <option key={k} value={k}>{k}</option>)}
          </select>
        </div>
        <div className="md:col-span-2">
          <button className="btn" type="submit">Create</button>
        </div>
      </form>
    </div>
  );
}
