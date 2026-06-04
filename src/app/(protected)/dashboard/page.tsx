import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import Link from "next/link";

const roleConfig: Record<string, { label: string; color: string; bg: string }> = {
  ADMIN: { label: "Administrador", color: "text-red-700", bg: "bg-red-50 border-red-200" },
  EDITOR: { label: "Editor", color: "text-amber-700", bg: "bg-amber-50 border-amber-200" },
  USER: { label: "Utilizador", color: "text-sky-700", bg: "bg-sky-50 border-sky-200" },
};

const actionMeta: Record<string, { label: string; dot: string }> = {
  LOGIN_SUCCESS: { label: "Login bem-sucedido", dot: "bg-green-500" },
  LOGIN_FAILED: { label: "Tentativa de login falhada", dot: "bg-red-500" },
  LOGOUT: { label: "Sessão terminada", dot: "bg-slate-400" },
  CONSENT_UPDATED: { label: "Consentimento actualizado", dot: "bg-blue-500" },
  ACCOUNT_CREATED: { label: "Conta criada", dot: "bg-violet-500" },
  DATA_VIEW: { label: "Dados consultados", dot: "bg-amber-500" },
  DATA_EDIT: { label: "Dados editados", dot: "bg-orange-500" },
  ACCESS_DENIED: { label: "Acesso negado", dot: "bg-red-500" },
};

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user) return null;

  const role = session.user.role;
  const rc = roleConfig[role] ?? roleConfig["USER"];

  const [totalUsers, totalLogs, myLogs] = await Promise.all([
    role === "ADMIN" ? db.user.count() : Promise.resolve(null),
    role === "ADMIN" ? db.auditLog.count() : Promise.resolve(null),
    db.auditLog.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
  ]);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Bom dia";
    if (h < 18) return "Boa tarde";
    return "Boa noite";
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {greeting()}, {session.user.name?.split(" ")[0]} 👋
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Aqui está um resumo da sua actividade na plataforma
          </p>
        </div>
        <span className={`hidden sm:inline-flex text-xs font-semibold px-3 py-1.5 rounded-full border ${rc.bg} ${rc.color}`}>
          {rc.label}
        </span>
      </div>

      {/* Stats row (admin only) */}
      {role === "ADMIN" && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Utilizadores" value={String(totalUsers)} icon="👥" trend="+2 esta semana" color="indigo" />
          <StatCard label="Eventos de Auditoria" value={String(totalLogs)} icon="📋" trend="últimas 24h" color="violet" />
          <StatCard label="Sessões Activas" value="—" icon="🔐" trend="por sessão JWT" color="sky" />
          <StatCard label="Versão Consentimento" value="1.0" icon="✅" trend="RGPD Art. 7.º" color="green" />
        </div>
      )}

      {/* Quick access cards */}
      <div>
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3">Acesso Rápido</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <QuickCard
            href="/perfil"
            title="Perfil & Consentimento"
            desc="Gerir dados pessoais e preferências RGPD"
            icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>}
            gradient="from-violet-500 to-purple-600"
          />
          {(role === "ADMIN" || role === "EDITOR") && (
            <QuickCard
              href="/editor"
              title="Gestão de Conteúdo"
              desc="Criar e editar documentos e políticas"
              icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>}
              gradient="from-amber-500 to-orange-500"
            />
          )}
          {role === "ADMIN" && (
            <>
              <QuickCard
                href="/admin/users"
                title="Utilizadores"
                desc={`${totalUsers} utilizadores registados`}
                icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/></svg>}
                gradient="from-sky-500 to-cyan-500"
              />
              <QuickCard
                href="/admin/logs"
                title="Logs de Auditoria"
                desc={`${totalLogs} eventos registados`}
                icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/></svg>}
                gradient="from-rose-500 to-pink-600"
              />
            </>
          )}
        </div>
      </div>

      {/* Activity feed */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="font-semibold text-slate-900 text-sm">Actividade Recente</h2>
          <span className="text-xs text-slate-400">{myLogs.length} eventos</span>
        </div>
        {myLogs.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center mx-auto mb-3">
              <svg className="w-6 h-6 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/></svg>
            </div>
            <p className="text-sm text-slate-400">Sem registos ainda</p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-50">
            {myLogs.map((log) => {
              const meta = actionMeta[log.action] ?? { label: log.action, dot: "bg-slate-300" };
              return (
                <li key={log.id} className="flex items-center gap-4 px-6 py-3.5 hover:bg-slate-50 transition-colors">
                  <div className={`w-2 h-2 rounded-full shrink-0 ${meta.dot}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-800">{meta.label}</p>
                    {(log.details ?? log.resource) && (
                      <p className="text-xs text-slate-400 truncate mt-0.5">{log.details ?? log.resource}</p>
                    )}
                  </div>
                  <time className="text-xs text-slate-400 shrink-0 tabular-nums">
                    {new Date(log.createdAt).toLocaleString("pt-PT", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}
                  </time>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Info banner */}
      <div className="bg-gradient-to-r from-indigo-50 to-violet-50 border border-indigo-100 rounded-2xl p-5">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center shrink-0 mt-0.5">
            <svg className="w-4 h-4 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
          </div>
          <div>
            <p className="text-sm font-semibold text-indigo-900 mb-1">Sobre este Protótipo — TP2 PDD</p>
            <p className="text-xs text-indigo-700 leading-relaxed">
              Demonstra os conceitos do TP1 numa aplicação funcional: autenticação bcrypt, controlo RBAC,
              sessões JWT com cookies HttpOnly+Secure+SameSite, logs de auditoria e gestão de consentimento
              conforme o RGPD (Art. 7.º, 25.º, 32.º). Stack: Next.js 16 · NextAuth v5 · Prisma 7 · SQLite.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon, trend, color }: { label: string; value: string; icon: string; trend: string; color: string }) {
  const colors: Record<string, string> = {
    indigo: "bg-indigo-50 text-indigo-600",
    violet: "bg-violet-50 text-violet-600",
    sky: "bg-sky-50 text-sky-600",
    green: "bg-green-50 text-green-600",
  };
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4">
      <div className="flex items-center gap-3 mb-3">
        <span className={`text-xl w-9 h-9 flex items-center justify-center rounded-xl ${colors[color]}`}>{icon}</span>
        <span className="text-xs text-slate-400 font-medium">{label}</span>
      </div>
      <p className="text-2xl font-bold text-slate-900 tabular-nums">{value}</p>
      <p className="text-xs text-slate-400 mt-1">{trend}</p>
    </div>
  );
}

function QuickCard({ href, title, desc, icon, gradient }: { href: string; title: string; desc: string; icon: React.ReactNode; gradient: string }) {
  return (
    <Link href={href}
      className="group bg-white rounded-2xl border border-slate-200 p-5 hover:border-slate-300 hover:shadow-md transition-all">
      <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center text-white mb-4 shadow-sm group-hover:scale-105 transition-transform`}>
        {icon}
      </div>
      <h3 className="font-semibold text-slate-900 text-sm mb-1">{title}</h3>
      <p className="text-xs text-slate-500">{desc}</p>
      <div className="flex items-center gap-1 mt-3 text-xs text-slate-400 group-hover:text-indigo-600 transition-colors">
        <span>Abrir</span>
        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7"/></svg>
      </div>
    </Link>
  );
}
