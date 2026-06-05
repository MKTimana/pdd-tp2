"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") ?? "/dashboard";
  const registered = searchParams.get("registered");

  // Passo do fluxo: "credentials" (email+password) ou "mfa" (código de 6 dígitos)
  const [step, setStep] = useState<"credentials" | "mfa">("credentials");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);

  const [code, setCode] = useState("");
  const [demoCode, setDemoCode] = useState("");
  const [expiresAt, setExpiresAt] = useState<number | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(0);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const codeInputRef = useRef<HTMLInputElement>(null);

  // Contagem decrescente até à expiração do código.
  useEffect(() => {
    if (!expiresAt) return;
    const tick = () => setSecondsLeft(Math.max(0, Math.round((expiresAt - Date.now()) / 1000)));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [expiresAt]);

  // Foca o campo do código ao entrar no passo MFA.
  useEffect(() => {
    if (step === "mfa") codeInputRef.current?.focus();
  }, [step]);

  const expired = step === "mfa" && secondsLeft <= 0;

  // Passo 1 — valida credenciais e solicita a emissão do código MFA.
  async function handleCredentials(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/mfa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Não foi possível iniciar a autenticação.");
        return;
      }

      setDemoCode(data.demoCode ?? "");
      setExpiresAt(new Date(data.expiresAt).getTime());
      setCode("");
      setStep("mfa");
    } catch {
      setError("Erro de ligação. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  // Passo 2 — verifica o código MFA e cria a sessão via signIn.
  async function handleMfa(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!/^\d{6}$/.test(code)) {
      setError("Introduza o código de 6 dígitos.");
      return;
    }
    if (expired) {
      setError("O código expirou. Reenvie um novo código.");
      return;
    }

    setLoading(true);
    const res = await signIn("credentials", {
      email,
      password,
      mfaCode: code,
      userAgent: navigator.userAgent,
      redirect: false,
    });
    setLoading(false);

    if (res?.error) {
      setError("Código inválido ou expirado. Verifique e tente novamente.");
      setCode("");
      codeInputRef.current?.focus();
    } else {
      router.push(callbackUrl);
      router.refresh();
    }
  }

  // Reenvia um novo código (reutiliza o passo 1 com as credenciais já fornecidas).
  async function resendCode() {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/mfa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Não foi possível reenviar o código.");
        return;
      }
      setDemoCode(data.demoCode ?? "");
      setExpiresAt(new Date(data.expiresAt).getTime());
      setCode("");
      codeInputRef.current?.focus();
    } finally {
      setLoading(false);
    }
  }

  function backToCredentials() {
    setStep("credentials");
    setError("");
    setCode("");
    setDemoCode("");
    setExpiresAt(null);
  }

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 flex-col items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 w-64 h-64 rounded-full bg-white blur-3xl" />
          <div className="absolute bottom-20 right-10 w-80 h-80 rounded-full bg-white blur-3xl" />
        </div>
        <div className="relative z-10 text-center text-white max-w-md">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-white/20 backdrop-blur mb-8 shadow-xl">
            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
            </svg>
          </div>
          <h1 className="text-4xl font-bold mb-4">PDD · TP2</h1>
          <p className="text-xl text-white/80 mb-8">Protecção de Dados em Aplicações Web</p>
          <div className="space-y-3 text-left">
            {[
              "Autenticação segura com bcrypt",
              "Autenticação multifactor (MFA)",
              "Controlo de acesso por papéis (RBAC)",
              "Logs de auditoria completos",
            ].map((f) => (
              <div key={f} className="flex items-center gap-3 bg-white/10 rounded-xl px-4 py-3">
                <svg className="w-4 h-4 text-green-300 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                <span className="text-sm text-white/90">{f}</span>
              </div>
            ))}
          </div>
          <p className="text-white/50 text-xs mt-8">ISUTC · Maputo, 2026</p>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-6 bg-slate-50">
        <div className="w-full max-w-sm">
          <div className="mb-8">
            <div className="lg:hidden inline-flex items-center gap-2 mb-6 text-indigo-600 font-bold text-lg">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              PDD-TP2
            </div>
            <h2 className="text-2xl font-bold text-slate-900">
              {step === "credentials" ? "Bem-vindo de volta" : "Verificação em duas etapas"}
            </h2>
            <p className="text-slate-500 text-sm mt-1">
              {step === "credentials"
                ? "Introduza as suas credenciais para entrar"
                : "Introduza o código de 6 dígitos para concluir o login"}
            </p>
          </div>

          {registered && step === "credentials" && (
            <div className="mb-5 flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-xl text-green-700 text-sm">
              <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/></svg>
              Conta criada com sucesso. Pode entrar agora.
            </div>
          )}

          {error && (
            <div className="mb-5 flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
              <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd"/></svg>
              {error}
            </div>
          )}

          {step === "credentials" ? (
            <form onSubmit={handleCredentials} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
                  placeholder="utilizador@exemplo.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Password</label>
                <div className="relative">
                  <input
                    type={showPass ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition pr-10"
                    placeholder="••••••••"
                  />
                  <button type="button" onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                    {showPass
                      ? <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
                      : <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                    }
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 disabled:opacity-60 text-white font-semibold rounded-xl text-sm transition-colors shadow-sm shadow-indigo-200 mt-2"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg>
                    A validar…
                  </span>
                ) : "Continuar"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleMfa} className="space-y-4">
              {/* Caixa de demonstração com o código mock */}
              {demoCode && (
                <div className="flex items-start gap-3 p-3 bg-indigo-50 border border-indigo-200 rounded-xl">
                  <svg className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                  <div className="text-xs text-indigo-800">
                    <p className="font-semibold mb-0.5">Modo demonstração</p>
                    <p>O seu código de verificação é{" "}
                      <span className="font-mono font-bold tracking-widest text-indigo-900">{demoCode}</span>.
                    </p>
                    <p className="text-indigo-500 mt-0.5">(Num sistema real seria enviado por SMS ou app autenticadora.)</p>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Código de verificação</label>
                <input
                  ref={codeInputRef}
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-center text-2xl font-mono tracking-[0.5em] text-slate-900 placeholder:tracking-normal placeholder:text-base placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
                  placeholder="000000"
                />
                <div className="flex items-center justify-between mt-2">
                  <span className={`text-xs ${expired ? "text-red-500" : "text-slate-400"}`}>
                    {expired
                      ? "Código expirado"
                      : `Expira em ${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2, "0")}`}
                  </span>
                  <button type="button" onClick={resendCode} disabled={loading}
                    className="text-xs font-medium text-indigo-600 hover:text-indigo-700 disabled:opacity-50">
                    Reenviar código
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || expired || code.length !== 6}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 disabled:opacity-60 text-white font-semibold rounded-xl text-sm transition-colors shadow-sm shadow-indigo-200"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg>
                    A verificar…
                  </span>
                ) : "Verificar e entrar"}
              </button>

              <button type="button" onClick={backToCredentials}
                className="w-full text-center text-sm text-slate-500 hover:text-slate-700 transition-colors">
                ← Voltar
              </button>
            </form>
          )}

          {step === "credentials" && (
            <p className="text-center text-sm text-slate-500 mt-6">
              Não tem conta?{" "}
              <Link href="/register" className="text-indigo-600 hover:text-indigo-700 font-medium">
                Registar-se
              </Link>
            </p>
          )}

          <p className="text-center text-xs text-slate-400 mt-8">
            Todos os acessos são registados nos logs de auditoria
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return <Suspense><LoginForm /></Suspense>;
}
