import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import Link from "next/link";

const roleLabel: Record<string, string> = {
  ADMIN: "Administrador",
  EDITOR: "Editor",
  USER: "Utilizador",
};

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user) return null;

  const role = session.user.role;

  const [totalUsers, totalLogs, myLogs] = await Promise.all([
    role === "ADMIN" ? db.user.count() : Promise.resolve(null),
    role === "ADMIN" ? db.auditLog.count() : Promise.resolve(null),
    db.auditLog.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          Bem-vindo, {session.user.name}
        </h1>
        <p className="text-gray-500 mt-1">
          Papel: <span className="font-medium text-indigo-600">{roleLabel[role] ?? role}</span>
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <InfoCard
          title="O Meu Perfil"
          description="Gerir dados pessoais e preferências de consentimento (RGPD)"
          href="/perfil"
          icon="👤"
          color="indigo"
        />

        {(role === "ADMIN" || role === "EDITOR") && (
          <InfoCard
            title="Gestão de Conteúdo"
            description="Criar e editar conteúdo da plataforma"
            href="/editor"
            icon="✏️"
            color="yellow"
          />
        )}

        {role === "ADMIN" && (
          <>
            <InfoCard
              title="Gestão de Utilizadores"
              description={`${totalUsers} utilizadores registados`}
              href="/admin/users"
              icon="👥"
              color="green"
            />
            <InfoCard
              title="Logs de Auditoria"
              description={`${totalLogs} eventos registados`}
              href="/admin/logs"
              icon="📋"
              color="red"
            />
          </>
        )}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-base font-semibold text-gray-900 mb-4">Meus Últimos Acessos</h2>
        {myLogs.length === 0 ? (
          <p className="text-sm text-gray-400">Sem registos ainda.</p>
        ) : (
          <div className="space-y-2">
            {myLogs.map((log) => (
              <div key={log.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                <div className="flex items-center gap-3">
                  <ActionBadge action={log.action} />
                  <span className="text-sm text-gray-600">{log.details ?? log.resource ?? "—"}</span>
                </div>
                <span className="text-xs text-gray-400">
                  {new Date(log.createdAt).toLocaleString("pt-PT")}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mt-6 bg-blue-50 border border-blue-200 rounded-xl p-5">
        <h3 className="font-semibold text-blue-900 text-sm mb-2">Sobre este Protótipo (TP2 — PDD)</h3>
        <p className="text-xs text-blue-800 leading-relaxed">
          Esta aplicação demonstra os conceitos estudados no TP1: autenticação segura com hashing bcrypt,
          controlo de acesso baseado em papéis (RBAC), gestão de sessões com JWT, cookies HttpOnly+Secure+SameSite,
          logs de auditoria completos e gestão de consentimento em conformidade com o RGPD (Art. 25.º).
        </p>
      </div>
    </div>
  );
}

function InfoCard({ title, description, href, icon, color }: {
  title: string; description: string; href: string; icon: string;
  color: "indigo" | "yellow" | "green" | "red";
}) {
  const colors = {
    indigo: "bg-indigo-50 border-indigo-200 hover:border-indigo-400",
    yellow: "bg-yellow-50 border-yellow-200 hover:border-yellow-400",
    green: "bg-green-50 border-green-200 hover:border-green-400",
    red: "bg-red-50 border-red-200 hover:border-red-400",
  };

  return (
    <Link href={href} className={`block rounded-xl border p-5 transition-colors ${colors[color]}`}>
      <div className="text-2xl mb-2">{icon}</div>
      <h3 className="font-semibold text-gray-900 text-sm">{title}</h3>
      <p className="text-xs text-gray-500 mt-1">{description}</p>
    </Link>
  );
}

function ActionBadge({ action }: { action: string }) {
  const colors: Record<string, string> = {
    LOGIN_SUCCESS: "bg-green-100 text-green-700",
    LOGIN_FAILED: "bg-red-100 text-red-700",
    LOGOUT: "bg-gray-100 text-gray-600",
    CONSENT_UPDATED: "bg-blue-100 text-blue-700",
    ACCOUNT_CREATED: "bg-purple-100 text-purple-700",
    DATA_VIEW: "bg-yellow-100 text-yellow-700",
    DATA_EDIT: "bg-orange-100 text-orange-700",
    ACCESS_DENIED: "bg-red-100 text-red-700",
  };

  return (
    <span className={`text-xs font-medium px-2 py-0.5 rounded ${colors[action] ?? "bg-gray-100 text-gray-600"}`}>
      {action.replace(/_/g, " ")}
    </span>
  );
}
