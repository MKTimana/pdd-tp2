"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";

type ConsentState = { essential: boolean; analytics: boolean; marketing: boolean; functional: boolean };

const rights = [
  { right: "Direito de Acesso", art: "Art. 15.º", desc: "Solicitar cópia dos seus dados pessoais" },
  { right: "Direito de Rectificação", art: "Art. 16.º", desc: "Corrigir dados inexactos ou incompletos" },
  { right: "Direito ao Apagamento", art: "Art. 17.º", desc: "Ser esquecido — apagar os seus dados" },
  { right: "Direito de Portabilidade", art: "Art. 20.º", desc: "Receber dados em formato estruturado" },
];

export default function PerfilPage() {
  const { data: session } = useSession();
  const [consent, setConsent] = useState<ConsentState>({ essential: true, analytics: false, marketing: false, functional: false });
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
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Perfil & Consentimento</h1>
        <p className="text-slate-500 text-sm mt-1">Gerir os seus dados pessoais e preferências de privacidade</p>
      </div>

      {/* Profile card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <div className="flex items-center gap-4 mb-5">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-400 to-violet-500 flex items-center justify-center text-white text-xl font-bold shadow-sm">
            {session.user.name?.[0]?.toUpperCase()}
          </div>
          <div>
            <h2 className="font-bold text-slate-900 text-base">{session.user.name}</h2>
            <p className="text-sm text-slate-500">{session.user.email}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <InfoRow label="Papel" value={session.user.role} />
          <InfoRow label="ID da Conta" value={session.user.id?.slice(0, 12) + "…"} mono />
        </div>
      </div>

      {/* Consent card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <div className="flex items-start justify-between mb-1">
          <h2 className="font-bold text-slate-900">Gestão de Consentimento</h2>
          <span className="text-xs bg-indigo-100 text-indigo-700 font-semibold px-2.5 py-1 rounded-full">RGPD Art. 7.º</span>
        </div>
        <p className="text-xs text-slate-500 mb-5">
          Pode retirar ou ajustar o seu consentimento a qualquer momento.
          O consentimento é registado com timestamp e IP para fins de auditoria.
        </p>

        {loading ? (
          <div className="py-8 text-center text-slate-400 text-sm">A carregar preferências…</div>
        ) : (
          <form onSubmit={saveConsent} className="space-y-3">
            <ConsentRow
              label="Cookies Essenciais"
              desc="Necessários para autenticação e sessão. Não podem ser desactivados."
              checked={true}
              disabled
              onChange={() => {}}
            />
            <ConsentRow
              label="Cookies Analíticos"
              desc="Permitem medir o uso da plataforma e melhorar a experiência."
              checked={consent.analytics}
              onChange={(v) => setConsent({ ...consent, analytics: v })}
            />
            <ConsentRow
              label="Cookies Funcionais"
              desc="Preferências de idioma, personalização e funcionalidades avançadas."
              checked={consent.functional}
              onChange={(v) => setConsent({ ...consent, functional: v })}
            />
            <ConsentRow
              label="Cookies de Marketing"
              desc="Publicidade relevante e rastreamento de campanhas."
              checked={consent.marketing}
              onChange={(v) => setConsent({ ...consent, marketing: v })}
            />

            {saved && (
              <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-xl text-green-700 text-sm">
                <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/></svg>
                Preferências guardadas com sucesso.
              </div>
            )}

            <button type="submit"
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-sm transition-colors shadow-sm mt-2">
              Guardar Preferências
            </button>
          </form>
        )}

        <p className="text-xs text-slate-400 mt-4 pt-4 border-t border-slate-100">
          Versão do consentimento: 1.0 · O histórico é registado para cumprimento do RGPD
        </p>
      </div>

      {/* Rights */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <h2 className="font-bold text-slate-900 mb-4">Os Seus Direitos (RGPD)</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {rights.map((r) => (
            <div key={r.right} className="flex items-start gap-3 p-3 bg-slate-50 rounded-xl">
              <div className="w-6 h-6 rounded-lg bg-indigo-100 flex items-center justify-center shrink-0 mt-0.5">
                <svg className="w-3 h-3 text-indigo-600" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-800">{r.right} <span className="text-slate-400 font-normal">· {r.art}</span></p>
                <p className="text-xs text-slate-500 mt-0.5">{r.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function InfoRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="bg-slate-50 rounded-xl px-3 py-2.5">
      <p className="text-xs text-slate-400 mb-0.5">{label}</p>
      <p className={`text-sm font-medium text-slate-800 ${mono ? "font-mono text-xs" : ""}`}>{value}</p>
    </div>
  );
}

function ConsentRow({ label, desc, checked, disabled, onChange }: {
  label: string; desc: string; checked: boolean; disabled?: boolean; onChange: (v: boolean) => void;
}) {
  return (
    <div className={`flex items-start gap-4 p-4 rounded-xl border transition-colors ${disabled ? "bg-slate-50 border-slate-100" : checked ? "bg-indigo-50/50 border-indigo-100" : "bg-white border-slate-200"}`}>
      <button type="button" disabled={disabled} onClick={() => !disabled && onChange(!checked)}
        className={`relative mt-0.5 w-10 h-6 rounded-full transition-colors shrink-0 ${checked ? "bg-indigo-600" : "bg-slate-200"} ${disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}`}>
        <span className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-all ${checked ? "left-5" : "left-1"}`} />
      </button>
      <div>
        <p className="text-sm font-semibold text-slate-800">{label}</p>
        <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{desc}</p>
      </div>
    </div>
  );
}
