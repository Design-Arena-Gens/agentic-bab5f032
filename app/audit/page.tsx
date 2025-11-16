import { listAudit } from "../../lib/storage";

export default function AuditPage() {
  const entries = listAudit(500);
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Audit Log</h1>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left">
              <th className="p-2">Timestamp</th>
              <th className="p-2">User</th>
              <th className="p-2">Action</th>
              <th className="p-2">Entity</th>
              <th className="p-2">Signature</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((e) => (
              <tr key={e.id} className="border-t">
                <td className="p-2">{new Date(e.timestamp).toLocaleString()}</td>
                <td className="p-2">{e.userId}</td>
                <td className="p-2">{e.action}</td>
                <td className="p-2">{e.entity} {e.entityId ? `(${e.entityId})` : ""}</td>
                <td className="p-2">{e.electronicSignature ? `${e.electronicSignature.username} @ ${new Date(e.electronicSignature.signedAt).toLocaleString()} - ${e.electronicSignature.meaning}` : ""}</td>
              </tr>
            ))}
            {entries.length === 0 && <tr><td colSpan={5} className="p-2 text-gray-500">No audit entries.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
