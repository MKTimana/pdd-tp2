"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useState } from "react";

const roleLabel: Record<string, { label: string; color: string }> = {
  ADMIN: { label: "Administrador", color: "bg-red-100 text-red-700" },
  EDITOR: { label: "Editor", color: "bg-yellow-100 text-yellow-700" },
  USER: { label: "Utilizador", color: "bg-blue-100 text-blue-700" },
};

export default function Navbar() {
  const { data: session } = useSession();
  const [menuOpen, setMenuOpen] = useState(false);

  if (!session) return null;

  const role = session.user.role ?? "USER";
  const roleInfo = roleLabel[role] ?? roleLabel["USER"];

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-8">
            <Link href="/dashboard" className="font-bold text-indigo-700 text-lg">
              PDD-TP2
            </Link>
            <div className="hidden md:flex items-center gap-1">
              <NavLink href="/dashboard">Dashboard</NavLink>
              {(role === "ADMIN" || role === "EDITOR") && (
                <NavLink href="/editor">Conteúdo</NavLink>
              )}
              {role === "ADMIN" && (
                <>
                  <NavLink href="/admin/users">Utilizadores</NavLink>
                  <NavLink href="/admin/logs">Logs de Auditoria</NavLink>
                </>
              )}
              <NavLink href="/perfil">Perfil & Consentimento</NavLink>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className={`hidden sm:inline-block text-xs font-medium px-2 py-1 rounded-full ${roleInfo.color}`}>
              {roleInfo.label}
            </span>
            <span className="text-sm text-gray-600 hidden sm:block">{session.user.name}</span>
            <button
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="text-sm text-gray-500 hover:text-red-600 transition-colors px-3 py-1.5 rounded-lg hover:bg-red-50"
            >
              Sair
            </button>
            <button
              className="md:hidden p-2 text-gray-500"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="md:hidden pb-3 space-y-1">
            <MobileLink href="/dashboard" onClick={() => setMenuOpen(false)}>Dashboard</MobileLink>
            {(role === "ADMIN" || role === "EDITOR") && (
              <MobileLink href="/editor" onClick={() => setMenuOpen(false)}>Conteúdo</MobileLink>
            )}
            {role === "ADMIN" && (
              <>
                <MobileLink href="/admin/users" onClick={() => setMenuOpen(false)}>Utilizadores</MobileLink>
                <MobileLink href="/admin/logs" onClick={() => setMenuOpen(false)}>Logs de Auditoria</MobileLink>
              </>
            )}
            <MobileLink href="/perfil" onClick={() => setMenuOpen(false)}>Perfil & Consentimento</MobileLink>
          </div>
        )}
      </div>
    </nav>
  );
}

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="text-sm text-gray-600 hover:text-indigo-600 px-3 py-2 rounded-lg hover:bg-indigo-50 transition-colors">
      {children}
    </Link>
  );
}

function MobileLink({ href, children, onClick }: { href: string; children: React.ReactNode; onClick: () => void }) {
  return (
    <Link href={href} onClick={onClick} className="block text-sm text-gray-700 px-3 py-2 rounded-lg hover:bg-gray-100">
      {children}
    </Link>
  );
}
