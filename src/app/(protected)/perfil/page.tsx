"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";

type ConsentState = {
  essential: boolean;
  analytics: boolean;
  marketing: boolean;
  functional: boolean;
};

export default function PerfilPage() {
  const { data: session } = useSession();
  const [consent, setConsent] = useState<ConsentState>({
    essential: true, analytics: false, marketing: false, functional: false,
  });
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/consent")
      .then((r) => r.json())
      .then((data) => { setConsent(data); setLoading(false); });
  }, []);

  async function saveConsent(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/consent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(consent),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  if (!session) return null;

  return (
    <div className="max-w-2xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Perfil & Consentimento</h1>
        <p className="text-gray-500 text-sm mt-1">Gerir dados pessoais e preferências de privacidade</p>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6">
        <h2 className="font-semibold text-gray-900 mb-4">Dados Pessoais</h2>
        <dl className="space-y-3">
          <div className="flex gap-4">
            <dt className="text-sm text-gray-500 w-24 shrink-0">Nome</dt>
            <dd className="text-sm font-medium text-gray-900">{session.user.name}</dd>
          </div>
          <div className="flex gap-4">
            <dt className="text-sm text-gray-500 w-24 shrink-0">Email</dt>
            <dd className="text-sm text-gray-900">{session.user.email}</dd>
          </div>
          <div className="flex gap-4">
            <dt className="text-sm text-gray-500 w-24 shrink-0">Papel</dt>
            <dd className="text-sm text-gray-900">{session.user.role}</dd>
          </div>
          <div className="flex gap-4">
            <dt className="text-sm text-gray-500 w-24 shrink-0">ID</dt>
            <dd className="text-xs font-mono text-gray-400">{session.user.id}</dd>
          </div>
        </dl>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <div className="flex items-center gap-2 mb-1">
          <h2 className="font-semibold text-gray-900">Gestão de Consentimento</h2>
          <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full">RGPD Art. 7.º</span>
        </div>
        <p className="text-xs text-gray-500 mb-6">
          Em conformidade com o RGPD, pode retirar ou ajustar o seu consentimento a qualquer momento.
          O consentimento essencial é sempre necessário para o funcionamento da plataforma.
        </p>

        {loading ? <p className="text-sm text-gray-400">A carregar preferências...</p> : (
          <form onSubmit={saveConsent} className="space-y-4">
            <ConsentToggle
              label="Cookies Essenciais"
              description="Necessários para o funcionamento da plataforma (sessão, autenticação). Não podem ser desactivados."
              checked={true}
              disabled={true}
              onChange={() => {}}
            />
            <ConsentToggle
              label="Cookies Analíticos"
              description="Permitem medir o tráfego e melhorar a experiência do utilizador (ex.: Google Analytics)."
              checked={consent.analytics}
              onChange={(v) => setConsent({ ...consent, analytics: v })}
            />
            <ConsentToggle
              label="Cookies Funcionais"
              description="Permitem funcionalidades avançadas como preferências de idioma e personalização."
              checked={consent.functional}
              onChange={(v) => setConsent({ ...consent, functional: v })}
            />
            <ConsentToggle
              label="Cookies de Marketing"
              description="Utilizados para apresentar publicidade relevante e rastrear campanhas."
              checked={consent.marketing}
              onChange={(v) => setConsent({ ...consent, marketing: v })}
            />

            {saved && (
              <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm">
                Preferências de consentimento guardadas com sucesso.
              </div>
            )}

            <button type="submit"
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg text-sm transition-colors">
              Guardar Preferências
            </button>
          </form>
        )}

        <div className="mt-6 pt-4 border-t border-gray-100">
          <p className="text-xs text-gray-400">
            Versão do consentimento: 1.0 · O histórico de consentimentos é registado com timestamp e IP
            para cumprimento do Art. 5.º(f) do RGPD.
          </p>
        </div>
      </div>

      <div className="mt-6 bg-white border border-gray-200 rounded-xl p-6">
        <h2 className="font-semibold text-gray-900 mb-3">Direitos do Titular (RGPD)</h2>
        <div className="grid grid-cols-2 gap-3">
          {[
            { right: "Direito de Acesso", desc: "Art. 15.º — Pode solicitar cópia dos seus dados" },
            { right: "Direito de Rectificação", desc: "Art. 16.º — Pode corrigir dados incorrectos" },
            { right: "Direito ao Apagamento", desc: "Art. 17.º — Direito a ser esquecido" },
            { right: "Direito de Portabilidade", desc: "Art. 20.º — Receber dados em formato legível" },
          ].map((r) => (
            <div key={r.right} className="p-3 bg-gray-50 rounded-lg">
              <p className="text-xs font-semibold text-gray-700">{r.right}</p>
              <p className="text-xs text-gray-500 mt-0.5">{r.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ConsentToggle({ label, description, checked, disabled, onChange }: {
  label: string; description: string; checked: boolean;
  disabled?: boolean; onChange: (v: boolean) => void;
}) {
  return (
    <div className={`flex items-start gap-4 p-4 rounded-xl border ${disabled ? "bg-gray-50 border-gray-100" : "border-gray-200 hover:border-gray-300"}`}>
      <div className="mt-0.5">
        <button
          type="button"
          disabled={disabled}
          onClick={() => !disabled && onChange(!checked)}
          className={`relative w-10 h-6 rounded-full transition-colors ${checked ? "bg-indigo-600" : "bg-gray-200"} ${disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}`}
        >
          <span className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${checked ? "translate-x-4" : "translate-x-0"}`} />
        </button>
      </div>
      <div>
        <p className="text-sm font-medium text-gray-900">{label}</p>
        <p className="text-xs text-gray-500 mt-0.5">{description}</p>
      </div>
    </div>
  );
}
