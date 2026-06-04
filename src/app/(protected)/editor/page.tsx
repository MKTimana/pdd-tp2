"use client";

import { useState } from "react";

const sampleContent = [
  { id: 1, title: "Política de Privacidade v1.0", type: "Documento", status: "Publicado", updated: "2026-04-10" },
  { id: 2, title: "Aviso de Cookies", type: "Banner", status: "Publicado", updated: "2026-04-12" },
  { id: 3, title: "Formulário de Consentimento", type: "Formulário", status: "Rascunho", updated: "2026-05-01" },
  { id: 4, title: "Termos e Condições", type: "Documento", status: "Em revisão", updated: "2026-05-20" },
];

const statusColors: Record<string, string> = {
  "Publicado": "bg-green-100 text-green-700",
  "Rascunho": "bg-gray-100 text-gray-600",
  "Em revisão": "bg-yellow-100 text-yellow-700",
};

export default function EditorPage() {
  const [showEdit, setShowEdit] = useState<number | null>(null);
  const [msg, setMsg] = useState("");

  function handleSave() {
    setShowEdit(null);
    setMsg("Conteúdo guardado com sucesso.");
    setTimeout(() => setMsg(""), 3000);
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Gestão de Conteúdo</h1>
        <p className="text-gray-500 text-sm mt-1">Editor e Administrador podem gerir estes recursos</p>
      </div>

      {msg && (
        <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm">
          {msg}
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Título</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tipo</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actualizado</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acções</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {sampleContent.map((item) => (
              <tr key={item.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-900">{item.title}</td>
                <td className="px-4 py-3 text-gray-500">{item.type}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs font-medium px-2 py-1 rounded ${statusColors[item.status]}`}>
                    {item.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-400 text-xs">{item.updated}</td>
                <td className="px-4 py-3">
                  <button onClick={() => setShowEdit(item.id)}
                    className="text-xs text-indigo-600 hover:underline">
                    Editar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showEdit !== null && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-lg">
            <h2 className="font-bold text-gray-900 mb-4">
              Editar: {sampleContent.find((c) => c.id === showEdit)?.title}
            </h2>
            <textarea
              className="w-full border border-gray-300 rounded-lg p-3 text-sm h-32 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500"
              defaultValue="Conteúdo do documento aqui..."
            />
            <p className="text-xs text-gray-400 mt-2 mb-4">
              Esta acção será registada nos logs de auditoria com o seu utilizador e timestamp.
            </p>
            <div className="flex gap-2 justify-end">
              <button onClick={() => setShowEdit(null)}
                className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50">
                Cancelar
              </button>
              <button onClick={handleSave}
                className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
                Guardar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
