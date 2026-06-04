"use client";

import { useEffect, useState } from "react";

type Log = {
  id: string;
  action: string;
  resource: string | null;
  ipAddress: string | null;
  details: string | null;
  createdAt: string;
  user: { name: string; email: string } | null;
};

type LogsResponse = { logs: Log[]; total: number; page: number; pages: number };

const actionColors: Record<string, string> = {
  LOGIN_SUCCESS: "bg-green-100 text-green-700",
  LOGIN_FAILED: "bg-red-100 text-red-700",
  LOGOUT: "bg-gray-100 text-gray-600",
  ACCESS_DENIED: "bg-red-100 text-red-700",
  CONSENT_UPDATED: "bg-blue-100 text-blue-700",
  DATA_VIEW: "bg-yellow-100 text-yellow-700",
  DATA_EDIT: "bg-orange-100 text-orange-700",
  ACCOUNT_CREATED: "bg-purple-100 text-purple-700",
  USER_CREATED: "bg-purple-100 text-purple-700",
  USER_DELETED: "bg-red-100 text-red-700",
};

export default function AdminLogsPage() {
  const [data, setData] = useState<LogsResponse | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/logs?page=${page}`)
      .then((r) => r.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, [page]);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Logs de Auditoria</h1>
        <p className="text-gray-500 text-sm mt-1">
          {data ? `${data.total} eventos no total` : "A carregar..."}
        </p>
      </div>

      <div className="mb-4 bg-amber-50 border border-amber-200 rounded-xl p-4">
        <p className="text-xs text-amber-800">
          <strong>Conformidade RGPD:</strong> Todos os acessos e operações são registados com timestamp,
          endereço IP, utilizador e tipo de acção. Estes logs são essenciais para auditoria e
          demonstração de conformidade conforme o Art. 5.º(f) e Art. 32.º do RGPD.
        </p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acção</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Utilizador</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Recurso / Detalhe</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">IP</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Data/Hora</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading && (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-400 text-sm">A carregar...</td></tr>
            )}
            {!loading && data?.logs.map((log) => (
              <tr key={log.id} className="hover:bg-gray-50">
                <td className="px-4 py-3">
                  <span className={`text-xs font-medium px-2 py-1 rounded ${actionColors[log.action] ?? "bg-gray-100 text-gray-600"}`}>
                    {log.action.replace(/_/g, " ")}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {log.user ? (
                    <div>
                      <div className="font-medium text-gray-900 text-xs">{log.user.name}</div>
                      <div className="text-gray-400 text-xs">{log.user.email}</div>
                    </div>
                  ) : (
                    <span className="text-gray-400 text-xs">Anónimo</span>
                  )}
                </td>
                <td className="px-4 py-3 text-gray-600 text-xs max-w-xs truncate">
                  {log.details ?? log.resource ?? "—"}
                </td>
                <td className="px-4 py-3 text-gray-400 text-xs font-mono">{log.ipAddress ?? "—"}</td>
                <td className="px-4 py-3 text-gray-400 text-xs">
                  {new Date(log.createdAt).toLocaleString("pt-PT")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {data && data.pages > 1 && (
        <div className="flex items-center justify-between mt-4">
          <p className="text-xs text-gray-500">Página {data.page} de {data.pages}</p>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-gray-50"
            >
              Anterior
            </button>
            <button
              onClick={() => setPage((p) => Math.min(data.pages, p + 1))}
              disabled={page === data.pages}
              className="px-3 py-1.5 text-sm border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-gray-50"
            >
              Seguinte
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
