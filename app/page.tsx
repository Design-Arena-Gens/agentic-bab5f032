import { listDocuments, listDocumentTypes } from "../lib/storage";
import Link from "next/link";

export default function Dashboard() {
  const docs = listDocuments();
  const types = listDocumentTypes();
  return (
    <div className="space-y-6">
      <div className="card">
        <h2 className="mb-2 text-lg font-semibold">Overview</h2>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="rounded-md bg-gray-50 p-3">Documents: <b>{docs.length}</b></div>
          <div className="rounded-md bg-gray-50 p-3">Document Types: <b>{types.length}</b></div>
        </div>
      </div>

      <div className="card">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-base font-semibold">Recent Documents</h3>
          <Link href="/documents/new" className="btn">New Document</Link>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left">
              <th className="p-2">Title</th>
              <th className="p-2">Number</th>
              <th className="p-2">Version</th>
              <th className="p-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {docs.slice(0, 10).map((d) => (
              <tr key={d.id} className="border-t">
                <td className="p-2"><Link href={`/documents/${d.id}`}>{d.title}</Link></td>
                <td className="p-2">{d.number}</td>
                <td className="p-2">{d.version}</td>
                <td className="p-2">{d.status}</td>
              </tr>
            ))}
            {docs.length === 0 && (
              <tr><td colSpan={4} className="p-2 text-gray-500">No documents yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
