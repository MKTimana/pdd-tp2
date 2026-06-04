"use client";

import { useState } from "react";

const docs = [
  { id: 1, title: "Política de Privacidade", type: "Documento", status: "Publicado", updated: "10 Abr 2026", icon: "📄" },
  { id: 2, title: "Aviso de Cookies", type: "Banner", status: "Publicado", updated: "12 Abr 2026", icon: "🍪" },
  { id: 3, title: "Formulário de Consentimento", type: "Formulário", status: "Rascunho", updated: "01 Mai 2026", icon: "📝" },
  { id: 4, title: "Termos e Condições", type: "Documento", status: "Em revisão", updated: "20 Mai 2026", icon: "⚖️" },
  { id: 5, title: "Política de Retenção de Dados", type: "Documento", status: "Rascunho", updated: "01 Jun 2026", icon: "🗂️" },
];

const statusStyle: Record<string, string> = {
  "Publicado": "bg-green-100 text-green-700",
  "Rascunho": "bg-slate-100 text-slate-600",
  "Em revisão": "bg-amber-100 text-amber-700",
};

const statusDot: Record<string, string> = {
  "Publicado": "bg-green-500",
  "Rascunho": "bg-slate-400",
  "Em revisão": "bg-amber-500",
};

export default function EditorPage() {
  const [editing, setEditing] = useState<(typeof docs)[0] | null>(null);
  const [toast, setToast] = useState("");

  function handleSave() {
    setEditing(null);
    setToast("Documento guardado com sucesso.");
    setTimeout(() => setToast(""), 3000);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Gestão de Conteúdo</h1>
          <p className="text-slate-500 text-sm mt-1">Documentos e políticas de privacidade da plataforma</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl shadow-sm transition-colors">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4"/></svg>
          Novo documento
        </button>
      </div>

      {toast && (
        <div className="flex items-center gap-2 p-3.5 bg-green-50 border border-green-200 rounded-xl text-green-700 text-sm">
          <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/></svg>
          {toast}
        </div>
      )}

      <div className="grid grid-cols-1 gap-3">
        {docs.map((doc) => (
          <div key={doc.id}
            className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-4 hover:border-slate-300 transition-colors group">
            <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-xl shrink-0">
              {doc.icon}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="font-semibold text-slate-900 text-sm">{doc.title}</p>
                <span className="text-xs text-slate-400">{doc.type}</span>
              </div>
              <div className="flex items-center gap-3 mt-1">
                <div className="flex items-center gap-1.5">
                  <div className={`w-1.5 h-1.5 rounded-full ${statusDot[doc.status]}`} />
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${statusStyle[doc.status]}`}>{doc.status}</span>
                </div>
                <span className="text-xs text-slate-400">Actualizado em {doc.updated}</span>
              </div>
            </div>
            <button onClick={() => setEditing(doc)}
              className="flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-indigo-600 px-3 py-1.5 rounded-lg hover:bg-indigo-50 transition-colors opacity-0 group-hover:opacity-100">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
              Editar
            </button>
          </div>
        ))}
      </div>

      {/* Edit modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{editing.icon}</span>
                <div>
                  <h2 className="font-bold text-slate-900 text-sm">{editing.title}</h2>
                  <p className="text-xs text-slate-400">{editing.type}</p>
                </div>
              </div>
              <button onClick={() => setEditing(null)} className="text-slate-400 hover:text-slate-600">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/></svg>
              </button>
            </div>
            <textarea
              className="w-full border border-slate-200 rounded-xl p-3.5 text-sm h-36 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-700"
              defaultValue="Conteúdo do documento de privacidade aqui. Edite conforme necessário…"
            />
            <p className="text-xs text-slate-400 mt-2 mb-4">
              Esta acção será registada nos logs de auditoria com timestamp e utilizador.
            </p>
            <div className="flex gap-2">
              <button onClick={() => setEditing(null)}
                className="flex-1 py-2.5 text-sm text-slate-600 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors">
                Cancelar
              </button>
              <button onClick={handleSave}
                className="flex-1 py-2.5 text-sm bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors font-semibold">
                Guardar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
