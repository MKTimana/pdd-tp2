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

const actionMeta: Record<string, { label: string; dot: string; badge: string }> = {
  LOGIN_SUCCESS: { label: "Login bem-sucedido", dot: "bg-green-500", badge: "bg-green-100 text-green-700" },
  LOGIN_FAILED: { label: "Login falhado", dot: "bg-red-500", badge: "bg-red-100 text-red-700" },
  LOGOUT: { label: "Logout", dot: "bg-slate-400", badge: "bg-slate-100 text-slate-600" },
  ACCESS_DENIED: { label: "Acesso negado", dot: "bg-red-500", badge: "bg-red-100 text-red-700" },
  CONSENT_UPDATED: { label: "Consentimento actualizado", dot: "bg-blue-500", badge: "bg-blue-100 text-blue-700" },
  DATA_VIEW: { label: "Dados consultados", dot: "bg-amber-500", badge: "bg-amber-100 text-amber-700" },
  DATA_EDIT: { label: "Dados editados", dot: "bg-orange-500", badge: "bg-orange-100 text-orange-700" },
  ACCOUNT_CREATED: { label: "Conta criada", dot: "bg-violet-500", badge: "bg-violet-100 text-violet-700" },
  MFA_ISSUED: { label: "Código MFA emitido", dot: "bg-indigo-500", badge: "bg-indigo-100 text-indigo-700" },
  MFA_SUCCESS: { label: "MFA verificado", dot: "bg-green-500", badge: "bg-green-100 text-green-700" },
  MFA_FAILED: { label: "MFA falhado", dot: "bg-red-500", badge: "bg-red-100 text-red-700" },
  USER_CREATED: { label: "Utilizador criado", dot: "bg-violet-500", badge: "bg-violet-100 text-violet-700" },
  USER_DELETED: { label: "Utilizador eliminado", dot: "bg-red-500", badge: "bg-red-100 text-red-700" },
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
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Logs de Auditoria</h1>
        <p className="text-slate-500 text-sm mt-1">
          {data ? `${data.total} eventos registados` : "A carregar…"}
        </p>
      </div>

      {/* RGPD notice */}
      <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-2xl p-4">
        <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center shrink-0">
          <svg className="w-4 h-4 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
        </div>
        <div>
          <p className="text-sm font-semibold text-amber-900">Conformidade RGPD</p>
          <p className="text-xs text-amber-700 mt-0.5">
            Todos os acessos e operações são registados com timestamp, IP, utilizador e tipo de acção —
            conforme Art. 5.º(f) e Art. 32.º do RGPD.
          </p>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60">
                <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Evento</th>
                <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Utilizador</th>
                <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Detalhe</th>
                <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">IP</th>
                <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Data / Hora</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading && (
                <tr><td colSpan={5} className="px-5 py-12 text-center text-slate-400 text-sm">A carregar…</td></tr>
              )}
              {!loading && data?.logs.map((log) => {
                const meta = actionMeta[log.action] ?? { label: log.action, dot: "bg-slate-300", badge: "bg-slate-100 text-slate-600" };
                return (
                  <tr key={log.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full shrink-0 ${meta.dot}`} />
                        <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${meta.badge}`}>
                          {meta.label}
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      {log.user ? (
                        <div>
                          <p className="text-sm font-medium text-slate-800">{log.user.name}</p>
                          <p className="text-xs text-slate-400">{log.user.email}</p>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400 italic">Anónimo</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 max-w-[200px]">
                      <p className="text-xs text-slate-500 truncate">{log.details ?? log.resource ?? "—"}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <code className="text-xs text-slate-500 font-mono bg-slate-50 px-1.5 py-0.5 rounded">
                        {log.ipAddress ?? "—"}
                      </code>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-400 tabular-nums whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleString("pt-PT")}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {data && data.pages > 1 && (
          <div className="flex items-center justify-between px-5 py-3.5 border-t border-slate-100 bg-slate-50/50">
            <p className="text-xs text-slate-500">Página {data.page} de {data.pages}</p>
            <div className="flex gap-2">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}
                className="px-3 py-1.5 text-xs font-medium border border-slate-200 rounded-lg disabled:opacity-40 hover:bg-white transition-colors">
                ← Anterior
              </button>
              <button onClick={() => setPage((p) => Math.min(data.pages, p + 1))} disabled={page === data.pages}
                className="px-3 py-1.5 text-xs font-medium border border-slate-200 rounded-lg disabled:opacity-40 hover:bg-white transition-colors">
                Seguinte →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
